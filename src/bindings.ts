// The bindings of spec-004 §3 (spec-001 §7.9, §18): a pack's `fragments/bindings.yaml` and the
// project map, their shape and rules, and their merge into `.wingfoil/workflows/bindings.yaml`.
// The shape rules hold for a fragment and the map alike; the pack-scoped rules (its tokens, its
// parameters and their `match`) read the pack's files as written, before substitution, as
// readme-generate and index-data do, and are shared by the lint and the resolver.
import { existsSync, lstatSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LineCounter, parseDocument } from 'yaml';

import { CompositionError } from './composition-error';
import { conditionalEntries } from './pack-rules';
import type { PackLike } from './pack-rules';
import { matchProblem, referencesIn } from './parameters';
import type { ParameterValue } from './parameters';
import type { Problem } from './problems';
import { parseEntry } from './requirements';
import type { ParameterDeclaration, ResolvedPack } from './resolve';
import { YamlError, loadYamlFile, parseYaml } from './yaml-load';
import type { LoadedYaml } from './yaml-load';

/** One binding: exactly one of `run` (with `args`, and a check's `severity`) or `manual: true`. */
export interface BindingEntry {
  run?: string[];
  args?: Record<string, string>;
  severity?: string;
  manual?: boolean;
}

/** A fragment or the project map, as read: `format: 1`, `actions` and `checks`. */
export interface BindingsSource {
  /** The pack id, or `project map`, for messages and notices. */
  owner: string;
  data: unknown;
}

/** The composed file's content and the notices of the project map's replacements. */
export interface MergedBindings {
  /** `format`, `version`, `actions`, `checks`; undefined when no token is bound (no file). */
  doc: Record<string, unknown> | undefined;
  notices: string[];
}

/** What the pack-scoped rules need of a pack: the lint's and the resolver's packs alike. */
export type BindingsPack = PackLike & Pick<ResolvedPack, 'requiredIds'>;

type Doc = Record<string, unknown>;
type Section = 'actions' | 'checks';

const SECTIONS: readonly Section[] = ['actions', 'checks'];
const FILE_KEYS = ['format', ...SECTIONS];
const FRAGMENT = 'fragments/bindings.yaml';
/** spec-004 §3.1: the tokens WingFoil reserves (`E_BINDING_BUILTIN_TOKEN`), by name. */
const BUILTIN_TOKENS = ['memory.add', 'memory.submit', 'memory.approve', 'memory.reject',
  'memory.deprecate', 'element.set_release', 'config.init'];
const BUILTIN_SUFFIXES = ['.set_state', '.sync_state'];
const BUILTIN_PREFIX = 'agent.';
/** A check's severities, as WingFoil 0.3.2 reads them. */
const SEVERITIES = ['warn', 'reject'];
/** A `run` element that is one placeholder, and any placeholder inside an element (spec-004 §2). */
const WHOLE_PLACEHOLDER = /^\{([A-Za-z_][A-Za-z0-9_]*)\}$/;
const PLACEHOLDER = /\{([A-Za-z_][A-Za-z0-9_]*)\}/g;
/** A run element or a pattern that is one parameter reference, whole (spec-004 §3.4). */
const WHOLE_REFERENCE = /^\{\{([a-z][a-z0-9_]*)\}\}$/;
const RULE = 'bindings';

function isDoc(value: unknown): value is Doc {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

/** A workflow token's name: the text before its first `(` or `:` (spec-004 §2). */
export function tokenName(token: string): string {
  const end = token.search(/[(:]/);
  return (end < 0 ? token : token.slice(0, end)).trim();
}

/** Whether a pattern anchors both ends: `^` first, an unescaped `$` last. */
export function isAnchored(pattern: string): boolean {
  if (!pattern.startsWith('^') || !pattern.endsWith('$') || pattern.length < 2) return false;
  let backslashes = 0;
  for (let at = pattern.length - 2; at >= 0 && pattern[at] === '\\'; at -= 1) backslashes += 1;
  return backslashes % 2 === 0;
}

/** Why a pattern is not one: it does not anchor both ends, or does not compile; else undefined. */
export function patternProblem(pattern: string): string | undefined {
  if (!isAnchored(pattern)) {
    return `${JSON.stringify(pattern)} does not anchor both ends (^ first, an unescaped $ last; `
      + 'spec-004 §3.4)';
  }
  try {
    new RegExp(pattern);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return `${JSON.stringify(pattern)} does not compile as a regular expression: ${reason}`;
  }
  return undefined;
}

/** Whether WingFoil reserves the token (spec-004 §3.1). */
function isBuiltin(token: string): boolean {
  const name = tokenName(token);
  return BUILTIN_TOKENS.includes(name) || name.startsWith(BUILTIN_PREFIX)
    || BUILTIN_SUFFIXES.some((suffix) => name.endsWith(suffix) && name.length > suffix.length);
}

/** The messages of one `run` entry's vector and `args` (spec-004 §3.4). */
function runMessages(at: string, entry: Doc): string[] {
  const run = entry['run'];
  if (!Array.isArray(run) || run.length === 0 || run.some((item) => typeof item !== 'string')) {
    return [`${at}: run must be a non-empty list of strings`];
  }
  const messages: string[] = [];
  const placeholders: string[] = [];
  for (const element of run as string[]) {
    const found = [...element.matchAll(PLACEHOLDER)].map((match) => match[1] ?? '');
    placeholders.push(...found.filter((name) => !placeholders.includes(name)));
    if (found.length > 0 && !WHOLE_PLACEHOLDER.test(element)) {
      messages.push(`${at}: run element ${JSON.stringify(element)} holds `
        + `${found.map((name) => `{${name}}`).join(', ')} other than as the whole element `
        + '(E_BINDING_PARTIAL_INTERPOLATION, spec-004 §3.4)');
    }
  }
  const args = entry['args'];
  if (args !== undefined && !isDoc(args)) {
    return [...messages, `${at}: args must be a mapping of a placeholder to its pattern`];
  }
  const patterns = args ?? {};
  for (const name of placeholders.filter((candidate) => !Object.hasOwn(patterns, candidate))) {
    messages.push(`${at}: placeholder {${name}} has no args pattern (spec-004 §3.4)`);
  }
  for (const [name, pattern] of Object.entries(patterns)) {
    if (!placeholders.includes(name)) {
      messages.push(`${at}: args names ${name}, which is no placeholder of its run`);
    } else if (typeof pattern !== 'string') {
      messages.push(`${at}: args ${name} must be a pattern, a string`);
    } else {
      const problem = patternProblem(pattern);
      if (problem !== undefined) messages.push(`${at}: args ${name}: ${problem}`);
    }
  }
  return messages;
}

/** The messages of one entry: its form, its keys and, for a `run`, its vector and patterns. */
function entryMessages(owner: string, section: Section, token: string, entry: unknown): string[] {
  const at = `${owner}: ${section}.${token}`;
  const messages: string[] = [];
  if (isBuiltin(token)) {
    messages.push(`${at}: ${tokenName(token)} is a token WingFoil reserves, never bound `
      + '(E_BINDING_BUILTIN_TOKEN, spec-004 §3.1)');
  }
  if (!isDoc(entry)) return [...messages, `${at}: a binding is a mapping`];
  const allowed = ['run', 'args', 'manual', ...(section === 'checks' ? ['severity'] : [])];
  for (const key of Object.keys(entry).filter((candidate) => !allowed.includes(candidate))) {
    messages.push(key === 'severity' ? `${at}: severity is a check's, never an action's`
      : `${at}: unknown key ${key}`);
  }
  const hasRun = Object.hasOwn(entry, 'run');
  const hasManual = Object.hasOwn(entry, 'manual');
  if (hasRun === hasManual) {
    messages.push(`${at}: a binding is exactly one of run or manual: true (spec-004 §3.1)`);
  }
  if (hasManual && entry['manual'] !== true) messages.push(`${at}: manual takes only true`);
  if (hasManual && !hasRun) {
    for (const key of ['args', 'severity'].filter((candidate) => Object.hasOwn(entry, candidate))) {
      messages.push(`${at}: manual: true takes no ${key}`);
    }
  }
  if (section === 'checks' && Object.hasOwn(entry, 'severity') && hasRun
    && !SEVERITIES.includes(entry['severity'] as string)) {
    messages.push(`${at}: severity is one of ${SEVERITIES.join(', ')}`);
  }
  if (hasRun) messages.push(...runMessages(at, entry));
  return messages;
}

/**
 * The rules a fragment and the project map share: the keys, each entry's form, no built-in token,
 * whole-element placeholders with anchored `args` patterns that compile. One message per breach.
 */
export function bindingsShapeMessages(source: BindingsSource): string[] {
  const { owner, data } = source;
  if (!isDoc(data)) return [`${owner}: a bindings file is a mapping`];
  const messages: string[] = [];
  for (const key of Object.keys(data).filter((candidate) => !FILE_KEYS.includes(candidate))) {
    messages.push(`${owner}: key ${key} is not allowed; a bindings file holds format, actions and `
      + 'checks only (spec-004 §3.1, §3.3)');
  }
  if (data['format'] !== 1) {
    messages.push(`${owner}: format must be 1, found ${JSON.stringify(data['format'])}`);
  }
  for (const section of SECTIONS) {
    const entries = data[section];
    if (entries === undefined) continue;
    if (!isDoc(entries)) {
      messages.push(`${owner}: ${section} must be a mapping of a token to its binding`);
      continue;
    }
    for (const [token, entry] of Object.entries(entries)) {
      messages.push(...entryMessages(owner, section, token, entry));
    }
  }
  return messages;
}

/** A section of a bindings file, as a mapping; `{}` when it is absent or no mapping. */
function sectionOf(data: unknown, section: Section): Doc {
  const entries = isDoc(data) ? data[section] : undefined;
  return isDoc(entries) ? entries : {};
}

/** spec-004 §3.2, §3.3: the packs' fragments in composition order, then the project map. */
export function mergeBindings(fragments: BindingsSource[], map?: BindingsSource): MergedBindings {
  const merged: Record<Section, Doc> = { actions: {}, checks: {} };
  const owners: Record<Section, Map<string, string>> = { actions: new Map(), checks: new Map() };
  for (const fragment of fragments) {
    for (const section of SECTIONS) {
      for (const [token, entry] of Object.entries(sectionOf(fragment.data, section))) {
        const owner = owners[section].get(token);
        if (owner !== undefined) {
          throw new CompositionError(`${section}.${token} is bound by ${owner} and by `
            + `${fragment.owner}: one owner per token, equal bindings included (spec-004 §3.2)`);
        }
        owners[section].set(token, fragment.owner);
        merged[section][token] = entry;
      }
    }
  }
  const replaced = new Set<string>();
  if (map !== undefined) {
    for (const [token, entry] of Object.entries(sectionOf(map.data, 'checks'))) {
      const owner = owners.checks.get(token);
      if (owner !== undefined) {
        throw new CompositionError(`checks.${token} is bound by ${owner}; the ${map.owner} never `
          + 'replaces a pack\'s check, which would loosen a gate (spec-004 §3.3)');
      }
      merged.checks[token] = entry;
    }
    for (const [token, entry] of Object.entries(sectionOf(map.data, 'actions'))) {
      if (owners.actions.has(token)) replaced.add(token);
      merged.actions[token] = entry;
    }
  }
  const tokens = Object.keys(merged.actions).length + Object.keys(merged.checks).length;
  if (tokens === 0) return { doc: undefined, notices: [] };
  // One notice per replaced token, in the order the tokens are written (spec-004 §3.3).
  const notices = Object.keys(merged.actions).filter((token) => replaced.has(token))
    .map((token) => `notice: ${token}: the project map replaces `
      + `${owners.actions.get(token) ?? ''}'s binding`);
  return { doc: { format: 1, version: 1, ...merged }, notices };
}

/** A pack's file as written, parsed: its data and where a node starts. */
interface RawYaml {
  data: unknown;
  positionOf(pointer: string): { line: number; column: number };
}

/**
 * A pack's file as written, parsed; undefined when it is missing or does not parse, which is the
 * parse or the placement rule's (spec-003 §3.1). An unquoted `{{name}}` parses as a flow map
 * whose key is a flow map, which the `yaml` package warns of: off here, as in index-data.
 */
function readRaw(tree: string, file: string): RawYaml | undefined {
  const path = join(tree, file);
  if (!existsSync(path) || !lstatSync(path).isFile()) return undefined;
  const lineCounter = new LineCounter();
  const document = parseDocument(readFileSync(path, 'utf8'),
    { lineCounter, uniqueKeys: true, prettyErrors: false, logLevel: 'error' });
  if (document.errors.length > 0) return undefined;
  let data: unknown;
  try {
    data = document.toJS({ maxAliasCount: 0 });
  } catch {
    return undefined;
  }
  return { data, positionOf(pointer) {
    const keys = pointer === '' ? [] : pointer.slice(1).split('/')
      .map((part) => part.replace(/~1/g, '/').replace(/~0/g, '~'));
    const node = document.getIn(keys, true) as { range?: [number] } | undefined;
    const { line, col } = lineCounter.linePos(node?.range?.[0] ?? 0);
    return { line, column: col };
  } };
}

/** The action and check tokens of a workflow, as written, by section. */
export function workflowTokens(data: unknown): Record<Section, string[]> {
  const tokens: Record<Section, string[]> = { actions: [], checks: [] };
  for (const phase of list(isDoc(data) ? data['phases'] : undefined)) {
    if (!isDoc(phase)) continue;
    for (const section of SECTIONS) {
      for (const token of list(phase[section])) {
        if (typeof token === 'string') tokens[section].push(token);
      }
    }
  }
  return tokens;
}

/** The parameters a workflow's tokens reference, as written (spec-004 §3.4). */
export function tokenParameters(data: unknown): Set<string> {
  const tokens = workflowTokens(data);
  return new Set([...tokens.actions, ...tokens.checks]
    .flatMap((token) => referencesIn(token).map((reference) => reference.name)));
}

/**
 * The parameters the workflows of the composed packs reference in a token, read as written: the
 * pack's own workflows and those of its active conditional entries (spec-001 §6.5).
 */
export function composedTokenParameters(tree: string, packs: ResolvedPack[]): Set<string> {
  const names = new Set<string>();
  for (const pack of packs) {
    const entries = conditionalEntries(pack.manifest);
    const workflows = [...pack.manifest.contents.workflows ?? [],
      ...pack.activeEntries.flatMap((index) => entries[index]?.contents.workflows ?? [])];
    for (const name of workflows) {
      const raw = readRaw(tree, `${pack.path}/workflows/${name}.yaml`);
      for (const parameter of tokenParameters(raw?.data)) names.add(parameter);
    }
  }
  return names;
}

/** The ids a requires list names, those that parse. */
function requiredOf(requires: unknown): string[] {
  return list(requires).flatMap((entry) => {
    try {
      return [parseEntry(String(entry), 'requires').id];
    } catch {
      return [];
    }
  });
}

/**
 * The parameter declarations a pack's files may reference, read from the tree: its own, those of
 * the packs it requires transitively and of its conditional entries' packs with theirs (§8.1).
 */
function declarationsFor(tree: string, pack: BindingsPack):
Map<string, ParameterDeclaration> {
  const declarations = new Map(Object.entries(pack.manifest.parameters ?? {}));
  const queue = [...pack.requiredIds, ...requiredOf(conditionalEntries(pack.manifest)
    .map((entry) => entry.with))];
  const seen = new Set([pack.id]);
  for (let id = queue.shift(); id !== undefined; id = queue.shift()) {
    if (seen.has(id)) continue;
    seen.add(id);
    const file = `packs/${id}/pack.yaml`;
    if (!existsSync(join(tree, file))) continue;
    let manifest: unknown;
    try {
      manifest = loadYamlFile(join(tree, file), file).data;
    } catch (error) {
      if (error instanceof YamlError) continue;
      throw error;
    }
    if (!isDoc(manifest)) continue;
    const parameters = manifest['parameters'];
    for (const [name, declaration] of Object.entries(isDoc(parameters) ? parameters : {})) {
      if (!declarations.has(name) && isDoc(declaration)) {
        declarations.set(name, declaration as unknown as ParameterDeclaration);
      }
    }
    queue.push(...requiredOf(manifest['requires']));
  }
  return declarations;
}

/** The workflows a pack ships, its conditional entries' included, by name. */
function ownWorkflows(pack: BindingsPack): string[] {
  return [...pack.manifest.contents.workflows ?? [],
    ...conditionalEntries(pack.manifest).flatMap((entry) => entry.contents.workflows ?? [])];
}

/** A problem on the fragment, at a pointer of the file as written. */
function onFragment(pack: BindingsPack, raw: RawYaml | undefined, pointer: string,
  message: string): Problem {
  const { line, column } = raw?.positionOf(pointer) ?? { line: 1, column: 1 };
  return { file: `${pack.path}/${FRAGMENT}`, line, column, rule: RULE, message };
}

function onManifest(pack: BindingsPack, pointer: string, message: string): Problem {
  const { line, column } = pack.source.positionOf(pointer);
  return { file: `${pack.path}/pack.yaml`, line, column, rule: RULE, message };
}

/** The fragment's text with each parameter's default, or a placeholder, as the lint reads it. */
function withDefaults(text: string, declarations: Map<string, ParameterDeclaration>): string {
  return text.replace(/\{\{([a-z][a-z0-9_]*)\}\}/g, (_match, name: string) => {
    // The schema has typed the default: a string, an integer or a boolean.
    const value = declarations.get(name)?.default as ParameterValue | undefined;
    return value === undefined ? 'x' : String(value);
  });
}

/** Where a parameter stands in a fragment's run elements and args patterns, as written. */
interface Placed { name: string; pointer: string; whole: boolean; where: string }

function placedParameters(data: unknown): Placed[] {
  const placed: Placed[] = [];
  const add = (value: unknown, pointer: string, where: string): void => {
    if (typeof value !== 'string') return;
    const whole = WHOLE_REFERENCE.test(value);
    for (const { name } of referencesIn(value)) placed.push({ name, pointer, whole, where });
  };
  for (const section of SECTIONS) {
    for (const [token, entry] of Object.entries(sectionOf(data, section))) {
      if (!isDoc(entry)) continue;
      const base = `/${section}/${token.replace(/~/g, '~0').replace(/\//g, '~1')}`;
      list(entry['run']).forEach((element, index) => {
        add(element, `${base}/run/${index}`, `a run element of ${section}.${token}`);
      });
      const args = entry['args'];
      for (const [name, pattern] of Object.entries(isDoc(args) ? args : {})) {
        add(pattern, `${base}/args/${name}`, `the args pattern ${name} of ${section}.${token}`);
      }
    }
  }
  return placed;
}

/** The rules of the fragment itself: its shape, its tokens used by its pack's workflows. */
function fragmentProblems(tree: string, pack: BindingsPack,
  declarations: Map<string, ParameterDeclaration>, used: Record<Section, Set<string>>,
  raw: RawYaml | undefined): Problem[] {
  const file = `${pack.path}/${FRAGMENT}`;
  const problems: Problem[] = [];
  if (raw === undefined) return problems;
  // The shape on the file as the lint reads it: every parameter its default (spec-004 §3.4).
  let substituted: LoadedYaml | undefined;
  try {
    substituted = parseYaml(withDefaults(readFileSync(join(tree, file), 'utf8'), declarations),
      file);
  } catch (error) {
    if (!(error instanceof YamlError)) throw error;
  }
  for (const message of bindingsShapeMessages({ owner: pack.id, data: substituted?.data })) {
    problems.push(onFragment(pack, raw, '', message));
  }
  for (const section of SECTIONS) {
    for (const token of Object.keys(sectionOf(raw.data, section))) {
      if (used[section].has(tokenName(token))) continue;
      const by = section === 'actions' ? 'an action' : 'a check';
      problems.push(onFragment(pack, raw, `/${section}`, `${pack.id}: ${section}.${token} is used `
        + `by ${by} of none of the pack's own workflows, its conditional entries' included `
        + '(spec-001 §18, spec-004 §3.1)'));
    }
  }
  for (const placed of placedParameters(raw.data)) {
    if (!placed.whole) {
      problems.push(onFragment(pack, raw, placed.pointer, `${pack.id}: {{${placed.name}}} stands `
        + `in ${placed.where} other than as the whole of a double-quoted scalar `
        + '("{{name}}", spec-004 §3.4)'));
    }
  }
  return problems;
}

/** A declaration's match: anchored, compiling, and its default passing it (spec-001 §8.1). */
function matchProblems(pack: BindingsPack, name: string, declaration: ParameterDeclaration,
  inToken: boolean): Problem[] {
  const { match } = declaration;
  if (match === undefined) return [];
  const pointer = `/parameters/${name}/match`;
  const pattern = patternProblem(match);
  if (pattern !== undefined) {
    return [onManifest(pack, pointer, `${pack.id}: parameter ${name}: match ${pattern}`)];
  }
  if (declaration.default === undefined) return [];
  const problem = matchProblem(match, declaration.default, inToken);
  return problem === undefined ? []
    : [onManifest(pack, `/parameters/${name}/default`,
      `${pack.id}: parameter ${name}: default ${problem}`)];
}

/**
 * The pack-scoped rules of a pack's fragment (spec-001 §18): its tokens used by its own workflows
 * (`actions` by actions, `checks` by checks, its conditional entries' included), and its
 * parameters only as whole quoted scalars, declaring a `match` their default passes. Shared by the
 * lint and the composer.
 */
export function bindingsProblems(tree: string, pack: BindingsPack): Problem[] {
  const declarations = declarationsFor(tree, pack);
  const used: Record<Section, Set<string>> = { actions: new Set(), checks: new Set() };
  const inTokens = new Set<string>();
  for (const name of ownWorkflows(pack)) {
    const raw = readRaw(tree, `${pack.path}/workflows/${name}.yaml`);
    const tokens = workflowTokens(raw?.data);
    for (const section of SECTIONS) {
      for (const token of tokens[section]) used[section].add(tokenName(token));
    }
    for (const parameter of tokenParameters(raw?.data)) inTokens.add(parameter);
  }
  const fragment = (pack.manifest.contents.fragments ?? []).includes('bindings')
    ? readRaw(tree, `${pack.path}/${FRAGMENT}`) : undefined;
  const problems = fragmentProblems(tree, pack, declarations, used, fragment);
  // Every parameter standing in a run element, a pattern or a token declares a match (§3.4).
  const needing = new Map<string, string>();
  for (const name of inTokens) needing.set(name, 'a workflow token\'s argument');
  for (const placed of placedParameters(fragment?.data)) {
    if (!needing.has(placed.name)) needing.set(placed.name, placed.where);
  }
  for (const [name, where] of needing) {
    const declaration = declarations.get(name);
    if (declaration === undefined || declaration.match !== undefined) continue;
    problems.push(onManifest(pack, Object.hasOwn(pack.manifest.parameters ?? {}, name)
      ? `/parameters/${name}` : '/parameters', `${pack.id}: parameter ${name} stands in ${where}, `
      + 'so it declares a match (spec-004 §3.4)'));
  }
  for (const [name, declaration] of Object.entries(pack.manifest.parameters ?? {})) {
    problems.push(...matchProblems(pack, name, declaration, inTokens.has(name)));
  }
  // Another pack's parameter in a token: its default holds no , or ) either (§3.4).
  for (const name of inTokens) {
    const declaration = declarations.get(name);
    if (Object.hasOwn(pack.manifest.parameters ?? {}, name) || declaration?.match === undefined
      || declaration.default === undefined || patternProblem(declaration.match) !== undefined) {
      continue;
    }
    const problem = matchProblem(declaration.match, declaration.default, true);
    if (problem !== undefined) {
      problems.push(onManifest(pack, '/parameters', `${pack.id}: parameter ${name} stands in a `
        + `workflow token's argument, and its default ${problem}`));
    }
  }
  return problems;
}

/** The bindings of a composition: each fragment's shape after substitution, then the merge. */
export function composeBindings(fragments: BindingsSource[], map: unknown): MergedBindings {
  const project = map === undefined ? undefined : { owner: 'project map', data: map };
  for (const source of project === undefined ? fragments : [...fragments, project]) {
    const [first] = bindingsShapeMessages(source);
    if (first !== undefined) throw new CompositionError(first);
  }
  return mergeBindings(fragments, project);
}
