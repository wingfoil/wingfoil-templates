// `npm run check:composition [-- [--tree <dir>] [--record <path>]]`: the committed configuration
// checked against its packs' composition (dl-055 A2, task-114). Each pack is composed from its
// tag, checked against `HEAD`'s catalog, never from the working tree's packs/; then `built-in/`,
// the four YAML files and AGENTS.md's region are compared with the composition plus the record's
// additions and overrides. Exit 0; 1 on a difference or a refusal; 2 on an I/O or git error; 3 on
// bad usage.
import { createHash } from 'node:crypto';
import {
  existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { isDeepStrictEqual, parseArgs } from 'node:util';

import { CatalogError, loadCatalog } from './catalog';
import { listTree } from './compare-trees';
import { composeDocuments } from './compose-documents';
import { CompositionError } from './composition-error';
import { GitError, readBlobs, runGit } from './git';
import { REGION_BEGIN, REGION_END, normalizeText, planOutput } from './output';
import { ResolveError } from './resolve';
import { releasesOf, tagRef, versionProblems } from './tag-rules';
import { YamlError, parseYaml } from './yaml-load';

type Doc = Record<string, unknown>;

export interface CheckCompositionResult {
  code: number;
  lines: string[];
}

const USAGE = 'usage: check:composition [--tree <dir>] [--record <path>]';
const BUILT_IN = ['.wingfoil/directives/built-in/', '.wingfoil/workflows/built-in/',
  '.wingfoil/memory/templates/built-in/'];
const YAML_FILES = ['dna.yaml', 'roles.yaml', 'memory.yaml', 'workflows.yaml'];
const DECISION = /^(?:dl|adr|plan|task|bug)-\d{3,}(?:-[a-z0-9.-]+)?$/;
const SEGMENT = /^([A-Za-z0-9_-]+)(?:\[([^[\]]+)\])?$/;
const SHA256 = /^[0-9a-f]{64}$/;

class UsageError extends Error {}

/** A check that fails: its lines, exit 1. */
class Refusal extends Error {
  constructor(readonly lines: string[]) {
    super(lines.join('\n'));
  }
}

function isDoc(value: unknown): value is Doc {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// --- keys -------------------------------------------------------------------------------------

interface Segment {
  name: string;
  /** The `name` (else `id`) of the list item the segment selects. */
  select?: string;
}

function parseKey(key: string): Segment[] | undefined {
  const segments: Segment[] = [];
  for (const part of key.split('.')) {
    const match = SEGMENT.exec(part);
    if (match === null) return undefined;
    const [, name = '', select] = match;
    segments.push(select === undefined ? { name } : { name, select });
  }
  return segments;
}

function keyText(segments: Segment[]): string {
  return segments.map((s) => (s.select === undefined ? s.name : `${s.name}[${s.select}]`))
    .join('.');
}

/** The key of a list item: its `name` when it has one, else its `id`; a string, or none. */
function itemKey(item: unknown): string | undefined {
  if (!isDoc(item)) return undefined;
  if (Object.hasOwn(item, 'name')) {
    return typeof item['name'] === 'string' ? item['name'] : undefined;
  }
  return typeof item['id'] === 'string' ? item['id'] : undefined;
}

/** A list whose items are all mappings with a unique key: compared by key, order aside. */
function isKeyedList(value: unknown): value is Doc[] {
  if (!Array.isArray(value) || value.length === 0) return false;
  const keys = value.map(itemKey);
  return keys.every((key) => key !== undefined) && new Set(keys).size === keys.length;
}

function itemOf(list: unknown, select: string): Doc | undefined {
  if (!isKeyedList(list)) return undefined;
  return list.find((item) => itemKey(item) === select);
}

/** The value at a key, or undefined. */
function valueAt(doc: unknown, segments: Segment[]): unknown {
  let current: unknown = doc;
  for (const segment of segments) {
    if (!isDoc(current) || !Object.hasOwn(current, segment.name)) return undefined;
    current = current[segment.name];
    if (segment.select !== undefined) current = itemOf(current, segment.select);
  }
  return current;
}

/** The container holding the key's last segment, and how to set or delete it there. */
function slot(doc: Doc, segments: Segment[]): { set(value: unknown): void; remove(): void } {
  const parent = valueAt(doc, segments.slice(0, -1));
  const last = segments[segments.length - 1] as Segment;
  if (!isDoc(parent)) throw new Error(`no parent for ${keyText(segments)}`);
  if (last.select === undefined) {
    return {
      set: (value) => { parent[last.name] = value; },
      remove: () => { delete parent[last.name]; },
    };
  }
  const list = parent[last.name] as Doc[];
  const index = list.findIndex((item) => itemKey(item) === last.select);
  if (index < 0) throw new Error(`no item for ${keyText(segments)}`);
  return {
    set: (value) => { list[index] = value as Doc; },
    remove: () => { list.splice(index, 1); },
  };
}

// --- the record -------------------------------------------------------------------------------

interface PackEntry { id: string; version: string }
interface FileAddition { file: string; sha256: string; decision: string }
interface KeyAddition { yaml: string; key: Segment[]; members?: unknown[]; decision: string;
  /** Its position in the record's additions. */
  index: number }
interface Override { yaml: string; key: Segment[]; value?: unknown; remove: boolean;
  decision: string;
  /** Its position in the record's overrides. */
  index: number }

interface CompositionRecord {
  packs: PackEntry[];
  parameters: Record<string, string>;
  files: FileAddition[];
  keys: KeyAddition[];
  overrides: Override[];
}

function fieldsOf(entry: Doc, allowed: string[], where: string, problems: string[]): void {
  for (const field of Object.keys(entry)) {
    if (!allowed.includes(field)) problems.push(`${where}: unknown field ${field}`);
  }
}

function decisionOf(entry: Doc, where: string, problems: string[]): string {
  const decision = entry['decision'];
  if (decision === undefined) {
    problems.push(`${where}: no decision (an element id that allows it)`);
  } else if (typeof decision !== 'string' || !DECISION.test(decision)) {
    problems.push(`${where}: decision ${JSON.stringify(decision)} is not an element id `
      + `(${DECISION.source})`);
  }
  return typeof decision === 'string' ? decision : '';
}

function yamlKeyOf(entry: Doc, where: string, problems: string[]):
{ yaml: string; key: Segment[] } | undefined {
  const yaml = entry['yaml'];
  const key = entry['key'];
  let ok = true;
  if (typeof yaml !== 'string' || !YAML_FILES.includes(yaml)) {
    problems.push(`${where}: yaml ${JSON.stringify(yaml)} is not one of ${YAML_FILES.join(', ')}`);
    ok = false;
  }
  const segments = typeof key === 'string' ? parseKey(key) : undefined;
  if (segments === undefined) {
    problems.push(`${where}: key ${JSON.stringify(key)} is not a key (segments of `
      + `${SEGMENT.source} joined by .)`);
    ok = false;
  }
  return ok ? { yaml: yaml as string, key: segments as Segment[] } : undefined;
}

function listOf(data: Doc, field: string, label: string, problems: string[]): Doc[] {
  const value = data[field];
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || !value.every(isDoc)) {
    problems.push(`${label}: ${field} is not a list of mappings`);
    return [];
  }
  return value;
}

function packsOf(data: Doc, label: string, problems: string[]): PackEntry[] {
  const packs: PackEntry[] = [];
  const raw = listOf(data, 'packs', label, problems);
  if (raw.length === 0) problems.push(`${label}: packs lists no pack`);
  raw.forEach((entry, index) => {
    const where = `${label}: packs[${index}]`;
    fieldsOf(entry, ['id', 'version'], where, problems);
    const { id, version } = entry;
    if (typeof id !== 'string' || typeof version !== 'string') {
      problems.push(`${where}: id and version must be strings`);
    } else if (packs.some((pack) => pack.id === id)) {
      problems.push(`${where}: pack ${id} is given twice`);
    } else {
      packs.push({ id, version });
    }
  });
  return packs;
}

function parametersOf(data: Doc, label: string, problems: string[]): Record<string, string> {
  const raw = data['parameters'] ?? {};
  const parameters: Record<string, string> = {};
  if (!isDoc(raw)) {
    problems.push(`${label}: parameters is not a mapping`);
    return parameters;
  }
  for (const [name, value] of Object.entries(raw)) {
    if (['string', 'number', 'boolean'].includes(typeof value)) {
      parameters[name] = String(value);
    } else {
      problems.push(`${label}: parameters.${name} is not a string, number or boolean`);
    }
  }
  return parameters;
}

/** True when `inner` names a key under `outer` (a strict descendant). */
function isUnder(inner: Segment[], outer: Segment[]): boolean {
  const text = keyText(inner);
  const base = keyText(outer);
  return text.startsWith(`${base}.`) || text.startsWith(`${base}[`);
}

/** An override or an addition under an override: their effect would depend on their order. */
function overlaps(label: string, keys: KeyAddition[], overrides: Override[]): string[] {
  const problems: string[] = [];
  const entries = [...overrides.map((entry) => ({ entry, where: `overrides[${entry.index}]` })),
    ...keys.map((entry) => ({ entry, where: `additions[${entry.index}]` }))];
  for (const { entry, where } of entries) {
    const outer = overrides.find((override) => override.yaml === entry.yaml
      && isUnder(entry.key, override.key));
    if (outer !== undefined) {
      problems.push(`${label}: ${where}: ${entry.yaml} ${keyText(entry.key)} lies under the `
        + `override of ${keyText(outer.key)}`);
    }
  }
  return problems;
}

function loadRecord(path: string, label: string): CompositionRecord {
  if (!existsSync(path)) throw new Refusal([`${label}: missing (the record of dl-055 A2)`]);
  let data: unknown;
  try {
    data = parseYaml(readFileSync(path, 'utf8'), label).data;
  } catch (error) {
    if (error instanceof YamlError && error.reason !== 'io') throw new Refusal([error.message]);
    throw error;
  }
  if (!isDoc(data)) throw new Refusal([`${label}: not a mapping`]);
  const problems: string[] = [];
  fieldsOf(data, ['format', 'packs', 'parameters', 'additions', 'overrides'], label, problems);
  if (data['format'] !== 1) {
    problems.push(`${label}: format ${JSON.stringify(data['format'] ?? null)} is not 1`);
  }
  const packs = packsOf(data, label, problems);
  const parameters = parametersOf(data, label, problems);
  const files: FileAddition[] = [];
  const keys: KeyAddition[] = [];
  listOf(data, 'additions', label, problems).forEach((entry, index) => {
    const where = `${label}: additions[${index}]`;
    const decision = decisionOf(entry, where, problems);
    if (entry['file'] !== undefined) {
      fieldsOf(entry, ['file', 'sha256', 'decision'], where, problems);
      const { file, sha256 } = entry;
      if (typeof file !== 'string' || !BUILT_IN.some((folder) => file.startsWith(folder))
        || file.endsWith('/') || file.split('/').some((part) => part === '..' || part === '')) {
        problems.push(`${where}: file ${JSON.stringify(file)} is not a file under `
          + `${BUILT_IN.join(', ')}`);
      } else if (file.split('/').pop() === '.gitkeep') {
        problems.push(`${where}: ${file}: a .gitkeep file is never compared, not an addition`);
      } else if (typeof sha256 !== 'string' || !SHA256.test(sha256)) {
        problems.push(`${where}: ${file}: sha256 is not 64 lowercase hex digits`);
      } else if (files.some((addition) => addition.file === file)) {
        problems.push(`${where}: ${file} is given twice`);
      } else {
        files.push({ file, sha256, decision });
      }
      return;
    }
    fieldsOf(entry, ['yaml', 'key', 'members', 'decision'], where, problems);
    const located = yamlKeyOf(entry, where, problems);
    const members = entry['members'];
    if (members !== undefined && (!Array.isArray(members) || members.length === 0)) {
      problems.push(`${where}: members is not a non-empty list`);
      return;
    }
    if (located === undefined) return;
    const text = keyText(located.key);
    if (keys.some((addition) => addition.yaml === located.yaml && keyText(addition.key) === text)) {
      problems.push(`${where}: ${located.yaml} ${text} is given twice`);
      return;
    }
    keys.push({ ...located, decision, index, ...(members === undefined ? {} : { members }) });
  });
  const overrides: Override[] = [];
  listOf(data, 'overrides', label, problems).forEach((entry, index) => {
    const where = `${label}: overrides[${index}]`;
    fieldsOf(entry, ['yaml', 'key', 'value', 'remove', 'decision'], where, problems);
    const decision = decisionOf(entry, where, problems);
    const located = yamlKeyOf(entry, where, problems);
    if (located === undefined) return;
    const text = keyText(located.key);
    const hasValue = Object.hasOwn(entry, 'value');
    const remove = entry['remove'] === true;
    if (hasValue === remove || (entry['remove'] !== undefined && entry['remove'] !== true)) {
      problems.push(`${where}: ${located.yaml} ${text}: give exactly one of value and `
        + 'remove: true');
      return;
    }
    if (overrides.some((o) => o.yaml === located.yaml && keyText(o.key) === text)) {
      problems.push(`${where}: ${located.yaml} ${text} is given twice`);
      return;
    }
    if (keys.some((addition) => addition.yaml === located.yaml
      && keyText(addition.key) === text)) {
      problems.push(`${where}: ${located.yaml} ${text} is both added and overridden`);
      return;
    }
    overrides.push({ ...located, remove, decision, index,
      ...(hasValue ? { value: entry['value'] } : {}) });
  });
  problems.push(...overlaps(label, keys, overrides));
  if (problems.length > 0) throw new Refusal(problems);
  return { packs, parameters, files, keys, overrides };
}

// --- the composition --------------------------------------------------------------------------

function showAtHead(tree: string, file: string): string | undefined {
  try {
    return runGit(tree, ['show', `HEAD:${file}`]).toString('utf8');
  } catch (error) {
    if (error instanceof GitError) return undefined;
    throw error;
  }
}

/** Each pack checked against `HEAD`'s catalog entry for its version (spec-001 §18's tag rules). */
function packProblems(tree: string, temporary: string, record: CompositionRecord): string[] {
  const catalogText = showAtHead(tree, 'catalog.yaml');
  if (catalogText === undefined) return ['catalog.yaml: not in HEAD'];
  writeFileSync(join(temporary, 'catalog.yaml'), catalogText);
  const compat = showAtHead(tree, 'compat.yaml');
  if (compat !== undefined) writeFileSync(join(temporary, 'compat.yaml'), compat);
  let catalog: ReturnType<typeof parseYaml>;
  try {
    catalog = parseYaml(catalogText, 'catalog.yaml');
  } catch (error) {
    if (error instanceof YamlError && error.reason !== 'io') throw new Refusal([error.message]);
    throw error;
  }
  const listed = isDoc(catalog.data) && Array.isArray(catalog.data['packs'])
    ? catalog.data['packs'] : [];
  const releases = releasesOf(temporary);
  const problems: string[] = [];
  for (const { id, version } of record.packs) {
    const packIndex = listed.findIndex((pack) => isDoc(pack) && pack['id'] === id);
    const pack: unknown = listed[packIndex];
    const versions = isDoc(pack) && Array.isArray(pack['versions']) ? pack['versions'] : [];
    const versionIndex = versions.findIndex((entry) => isDoc(entry)
      && String(entry['version']) === version);
    const entry: unknown = versions[versionIndex];
    if (!isDoc(entry)) {
      problems.push(`catalog.yaml: ${id}@${version}: not recorded in HEAD's catalog`);
      continue;
    }
    const pointer = `/packs/${packIndex}/versions/${versionIndex}`;
    for (const problem of versionProblems(tree, catalog, id, entry, pointer, releases)) {
      problems.push(`catalog.yaml: ${problem.message}`);
    }
  }
  return problems;
}

/** `packs/<id>/` at the pack's tag, written under the temporary tree. */
function extractPack(tree: string, temporary: string, pack: PackEntry): void {
  const output = runGit(tree, ['ls-tree', '-r', '-z', '--full-tree', tagRef(pack.id, pack.version),
    '--', `packs/${pack.id}/`]);
  const entries = output.toString('utf8').split('\0').filter((entry) => entry !== '')
    .map((entry) => {
      const tab = entry.indexOf('\t');
      const [, type = '', sha = ''] = entry.slice(0, tab).split(' ');
      return { type, sha, path: entry.slice(tab + 1) };
    })
    .filter((entry) => entry.type === 'blob');
  const blobs = readBlobs(tree, entries.map((entry) => entry.sha));
  entries.forEach((entry, index) => {
    const target = join(temporary, entry.path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, blobs[index] ?? Buffer.alloc(0));
  });
}

function compose(temporary: string, record: CompositionRecord): Map<string, string> {
  try {
    const catalog = loadCatalog(join(temporary, 'catalog.yaml'));
    const composed = composeDocuments(temporary, catalog, record.packs.map((pack) => pack.id),
      record.parameters, { givenAsText: true });
    return new Map(planOutput(composed, catalog).map((file) => [file.path, file.text]));
  } catch (error) {
    if (error instanceof CompositionError || error instanceof ResolveError
      || error instanceof CatalogError
      || (error instanceof YamlError && error.reason !== 'io')) {
      throw new Refusal([`compose: ${error.message}`]);
    }
    throw error;
  }
}

function composedYaml(composed: Map<string, string>, file: string): Doc {
  const data = parseYaml(composed.get(`.wingfoil/${file}`) ?? '{}', file).data;
  const doc = isDoc(data) ? { ...data } : {};
  delete doc['version'];
  return doc;
}

/**
 * The key of what holds an addition: its parent mapping, or for an item addition (`a.b[x]`) the
 * list itself (`a.b`).
 */
function containerOf(key: Segment[]): Segment[] {
  const last = key.at(-1) as Segment;
  return last.select === undefined ? key.slice(0, -1) : [...key.slice(0, -1), { name: last.name }];
}

/** The record's rules that need the composition (criterion 2). */
function recordAgainstComposition(record: CompositionRecord, composed: Map<string, string>,
  label: string): void {
  const problems: string[] = [];
  for (const addition of record.files) {
    if (composed.has(addition.file)) {
      problems.push(`${label}: ${addition.file} is composed, not an addition`);
    }
  }
  for (const addition of record.keys) {
    const at = valueAt(composedYaml(composed, addition.yaml), addition.key);
    const text = `${addition.yaml} ${keyText(addition.key)}`;
    if (addition.members === undefined) {
      if (at !== undefined) {
        problems.push(`${label}: ${text} is composed, not an addition`);
        continue;
      }
      const container = containerOf(addition.key);
      const value = container.length === 0 ? composedYaml(composed, addition.yaml)
        : valueAt(composedYaml(composed, addition.yaml), container);
      const keyed = (addition.key.at(-1) as Segment).select !== undefined;
      if (keyed ? !isKeyedList(value) : !isDoc(value)) {
        problems.push(`${label}: ${text}: ${keyText(container)} is not composed as a `
          + `${keyed ? 'keyed list' : 'mapping'}; record the nearest key the composition lacks`);
      }
      continue;
    }
    if (!Array.isArray(at) || isKeyedList(at)) {
      problems.push(`${label}: ${text}: members on a key not composed as a plain list`);
      continue;
    }
    for (const member of addition.members) {
      if (at.some((item) => isDeepStrictEqual(item, member))) {
        problems.push(`${label}: ${text}: member ${JSON.stringify(member)} is already composed`);
      }
    }
  }
  for (const override of record.overrides) {
    if (valueAt(composedYaml(composed, override.yaml), override.key) === undefined) {
      problems.push(`${label}: ${override.yaml} ${keyText(override.key)} is overridden, and the `
        + 'composition does not have it');
    }
  }
  if (problems.length > 0) throw new Refusal(problems);
}

// --- the comparisons --------------------------------------------------------------------------

function sha256(bytes: Buffer): string {
  return createHash('sha256').update(bytes).digest('hex');
}

function builtInDifferences(tree: string, record: CompositionRecord,
  composed: Map<string, string>): string[] {
  const actual = new Set<string>();
  for (const folder of BUILT_IN) {
    const dir = join(tree, folder);
    if (!existsSync(dir) || !statSync(dir).isDirectory()) continue;
    for (const path of listTree(dir)) {
      if (path.split('/').pop() !== '.gitkeep') actual.add(`${folder}${path}`);
    }
  }
  const added = new Map(record.files.map((addition) => [addition.file, addition]));
  const expected = [...composed.keys()].filter((path) => BUILT_IN.some((f) => path.startsWith(f)));
  const all = [...new Set([...actual, ...expected, ...added.keys()])].sort();
  const lines: string[] = [];
  for (const path of all) {
    const text = composed.get(path);
    const addition = added.get(path);
    if (text !== undefined) {
      if (!actual.has(path)) lines.push(`${path}: composed, missing`);
      else if (!readFileSync(join(tree, path)).equals(Buffer.from(text, 'utf8'))) {
        lines.push(`${path}: the bytes differ from the composition`);
      }
    } else if (addition !== undefined) {
      if (!actual.has(path)) lines.push(`${path}: a recorded addition, missing`);
      else if (sha256(readFileSync(join(tree, path))) !== addition.sha256) {
        lines.push(`${path}: the bytes differ from its recorded sha256`);
      }
    } else {
      lines.push(`${path}: not composed and not a recorded addition`);
    }
  }
  return lines;
}

interface WalkContext {
  file: string;
  added: Set<string>;
  members: Map<string, unknown[]>;
  overridden: string[];
  lines: string[];
}

function join2(path: string, name: string): string {
  return path === '' ? name : `${path}.${name}`;
}

function differs(context: WalkContext, path: string): void {
  const byOverride = context.overridden.some((key) => path === key || path.startsWith(`${key}.`)
    || path.startsWith(`${key}[`));
  context.lines.push(`${context.file}: ${path}: differs from `
    + `${byOverride ? 'its override' : 'the composition'}`);
}

function walkEntries(context: WalkContext, expected: Map<string, unknown>,
  actual: Map<string, unknown>, childPath: (key: string) => string): void {
  const keys = [...new Set([...expected.keys(), ...actual.keys()])].sort();
  for (const key of keys) {
    const path = childPath(key);
    if (context.added.has(path)) continue;
    if (!actual.has(key)) context.lines.push(`${context.file}: ${path}: composed, missing`);
    else if (!expected.has(key)) {
      context.lines.push(`${context.file}: ${path}: not composed and not a recorded addition`);
    } else {
      walk(context, expected.get(key), actual.get(key), path);
    }
  }
}

function walk(context: WalkContext, expected: unknown, actual: unknown, path: string): void {
  if (isDoc(expected) && isDoc(actual)) {
    walkEntries(context, new Map(Object.entries(expected)), new Map(Object.entries(actual)),
      (key) => join2(path, key));
    return;
  }
  if (isKeyedList(expected) && isKeyedList(actual)) {
    const byKey = (list: Doc[]): Map<string, unknown> =>
      new Map(list.map((item) => [itemKey(item) as string, item]));
    walkEntries(context, byKey(expected), byKey(actual), (key) => `${path}[${key}]`);
    return;
  }
  const members = context.members.get(path);
  const want = members !== undefined && Array.isArray(expected)
    ? [...(expected as unknown[]), ...members]
    : expected;
  if (!isDeepStrictEqual(want, actual)) differs(context, path);
}

function yamlDifferences(tree: string, record: CompositionRecord,
  composed: Map<string, string>): string[] {
  const lines: string[] = [];
  for (const file of YAML_FILES) {
    const label = `.wingfoil/${file}`;
    const expected = composedYaml(composed, file);
    const overrides = record.overrides.filter((override) => override.yaml === file);
    for (const override of overrides) {
      const target = slot(expected, override.key);
      if (override.remove) target.remove();
      else target.set(override.value);
    }
    const path = join(tree, label);
    if (!existsSync(path)) {
      lines.push(`${label}: missing`);
      continue;
    }
    let data: unknown;
    try {
      data = parseYaml(readFileSync(path, 'utf8'), label).data;
    } catch (error) {
      if (error instanceof YamlError && error.reason !== 'io') {
        lines.push(error.message);
        continue;
      }
      throw error;
    }
    const actual = isDoc(data) ? { ...data } : {};
    delete actual['version'];
    const additions = record.keys.filter((addition) => addition.yaml === file);
    const context: WalkContext = {
      file: label,
      added: new Set(additions.filter((a) => a.members === undefined).map((a) => keyText(a.key))),
      members: new Map(additions.filter((a) => a.members !== undefined)
        .map((a) => [keyText(a.key), a.members as unknown[]])),
      overridden: overrides.map((override) => keyText(override.key)),
      lines: [],
    };
    walk(context, expected, actual, '');
    for (const addition of additions) {
      if (addition.members === undefined && valueAt(actual, addition.key) === undefined) {
        context.lines.push(`${label}: ${keyText(addition.key)}: a recorded addition, missing`);
      }
    }
    lines.push(...context.lines.sort());
  }
  return lines;
}

function agentsDifferences(tree: string, composed: Map<string, string>): string[] {
  const path = join(tree, 'AGENTS.md');
  if (!existsSync(path)) return ['AGENTS.md: missing'];
  const lines = normalizeText(readFileSync(path, 'utf8')).split('\n');
  const begins = lines.flatMap((line, index) => (line === REGION_BEGIN ? [index] : []));
  const ends = lines.flatMap((line, index) => (line === REGION_END ? [index] : []));
  if (begins.length === 0 || ends.length === 0) return ['AGENTS.md: no generated region'];
  if (begins.length > 1 || ends.length > 1) return ['AGENTS.md: more than one generated region'];
  const [begin = 0] = begins;
  const [end = 0] = ends;
  const region = `${lines.slice(begin, end + 1).join('\n')}\n`;
  return region === (composed.get('AGENTS.region.md') ?? '') ? []
    : ['AGENTS.md: the generated region differs from the composition'];
}

// --- the command ------------------------------------------------------------------------------

function parseOptions(argv: string[]) {
  return parseArgs({ args: argv, options: { tree: { type: 'string' }, record: { type: 'string' } },
    tokens: true, strict: true, allowPositionals: false });
}

function parse(argv: string[], cwd: string): { tree: string; record: string } {
  let parsed: ReturnType<typeof parseOptions>;
  try {
    parsed = parseOptions(argv);
  } catch (error) {
    throw new UsageError(error instanceof Error ? error.message : String(error));
  }
  for (const name of ['tree', 'record']) {
    const given = parsed.tokens.filter((token) => token.kind === 'option' && token.name === name);
    if (given.length > 1) {
      throw new UsageError(`--${name} is given twice`);
    }
  }
  const tree = resolve(cwd, parsed.values.tree ?? '.');
  let top: string;
  try {
    top = runGit(tree, ['rev-parse', '--show-toplevel']).toString('utf8').trim();
  } catch (error) {
    if (error instanceof GitError) {
      throw new UsageError(`--tree ${tree} is not in a git repository`);
    }
    throw error;
  }
  if (realpathSync(top) !== realpathSync(tree)) {
    throw new UsageError(`--tree ${tree} is not a repository's top level (${top})`);
  }
  return { tree, record: resolve(tree, parsed.values.record ?? 'composition.yaml') };
}

function check(argv: string[], cwd: string): string[] {
  const { tree, record: recordPath } = parse(argv, cwd);
  const inTree = relative(tree, recordPath).split('\\').join('/');
  const label = inTree === '' || inTree.startsWith('..') || isAbsolute(inTree) ? recordPath
    : inTree;
  const record = loadRecord(recordPath, label);
  const temporary = mkdtempSync(join(tmpdir(), 'check-composition-'));
  try {
    const problems = packProblems(tree, temporary, record);
    if (problems.length > 0) {
      throw new Refusal([...problems, `check:composition: ${problems.length} problem(s) in the `
        + 'packs\' tags']);
    }
    for (const pack of record.packs) extractPack(tree, temporary, pack);
    const composed = compose(temporary, record);
    recordAgainstComposition(record, composed, label);
    const differences = [...builtInDifferences(tree, record, composed),
      ...yamlDifferences(tree, record, composed), ...agentsDifferences(tree, composed)];
    if (differences.length > 0) {
      throw new Refusal([...differences,
        `check:composition: ${differences.length} difference(s)`]);
    }
    return [`check:composition: ${record.packs.length} packs, the configuration matches`];
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}

export function runCheckComposition(argv: string[], options: { cwd?: string } = {}):
CheckCompositionResult {
  try {
    return { code: 0, lines: check(argv, options.cwd ?? process.cwd()) };
  } catch (error) {
    if (error instanceof UsageError) return { code: 3, lines: [error.message, USAGE] };
    if (error instanceof Refusal) {
      const lines = error.lines.length > 1 && !error.lines.at(-1)?.startsWith('check:composition:')
        ? [...error.lines, `check:composition: ${error.lines.length} problem(s)`] : error.lines;
      return { code: 1, lines };
    }
    return { code: 2, lines: [error instanceof Error ? error.message : String(error)] };
  }
}
