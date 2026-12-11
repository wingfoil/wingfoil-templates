// The catalog index of spec-002 §3.3 (task-019): built from catalog.yaml, compat.yaml and the
// presets of a view of the tree (the working tree, or main's commit for an N-1 publication), and
// from each published version's tag. Every object is built key by key in the order §3.3 gives,
// so that the JSON is written as it is built.
import { compare as semverCompare, rcompare } from 'semver';

import { CompatError, compatFrom } from './compat';
import {
  byBytes, IndexInputError, isDoc, list, packYamlAt, sorted, strings, yamlAt, yamlIn,
} from './index-data';
import type { Doc } from './index-data';
import { atTag, checkRepositoryTop, IndexError, workingTree } from './index-source';
import type { TreeSource } from './index-source';
import { REPOSITORY, rawAtTag, rawMain } from './index-urls';
import { readmeOutline, sectionNumber } from './readme';
import { repositorySchemas } from './schemas';

export interface IndexParameter {
  name: string;
  type: string;
  default?: unknown;
  description: string;
}

export interface IndexVersion {
  version: string;
  tag: string;
  wingfoil: string;
  formats: Record<string, number>;
  requires_capabilities: string[];
  requires: string[];
  conflicts: string[];
  /** Copied as the catalog version entry does, its `with` only (plan-039 R3). */
  conditional?: { with: string }[];
  /** The tagged pack.yaml's format, 1 when it has none (spec-002 §3.3, task-088 ruling 1). */
  pack_format: number;
  readme_url: string;
  manifest_url: string;
}

export interface IndexPack {
  id: string;
  catalog: string;
  status: string;
  axis: string | null;
  slot: string | null;
  latest: string;
  versions: IndexVersion[];
  title: string;
  description: string;
  workflows: string[];
  /** The workflows of every conditional entry, composed only with its pack (R3, §3.3). */
  conditional_workflows: string[];
  memory_types: string[];
  directives: string[];
  conditional_directives: string[];
  /** One object per conditional entry, in written order (spec-002 §3.3). */
  conditional_parts: IndexConditionalPart[];
  /** One object per `tensions` entry, in written order (spec-002 §3.3). */
  tensions: IndexTension[];
  parameters: IndexParameter[];
  excerpt: string;
  profiles: string[];
}

export interface IndexConditionalPart {
  with: string;
  workflows: string[];
  directives: string[];
}

export interface IndexTension {
  pack: string;
  resolution: string;
}

export interface IndexPreset {
  id: string;
  title: string;
  description: string;
  profile: string | null;
  packs: string[];
  url: string;
}

export interface IndexTransition {
  id: string;
  from: string;
  to: string;
  formats: Record<string, number>;
  requires_capabilities: string[];
  url: string;
}

export interface CatalogIndex {
  format: 2 | 3;
  repository: string;
  install: string[];
  packs: IndexPack[];
  presets: IndexPreset[];
  transitions: IndexTransition[];
}

/** The longest excerpt, in Unicode code points (spec-002 §3.3). */
export const EXCERPT_LIMIT = 500;

/** File kinds → formats, in ascending byte order of the kinds, so that YAML order never shows. */
function formatsOf(value: unknown): Record<string, number> {
  const formats = isDoc(value) ? value : {};
  return Object.fromEntries(Object.keys(formats).sort(byBytes)
    .map((kind) => [kind, Number(formats[kind])]));
}

/** The pack id before `@` of a §6.3 entry. */
export function entryId(entry: string): string {
  const at = entry.indexOf('@');
  return at < 0 ? entry : entry.slice(0, at);
}

/** `axis` and `slot` from a catalog pack id: both null for a foundation pack (spec-001 §4). */
export function axisAndSlot(id: string, foundation: string[]):
{ axis: string | null; slot: string | null } {
  if (foundation.includes(id)) return { axis: null, slot: null };
  const segments = id.split('/');
  return { axis: segments[0] ?? null, slot: segments[0] === 'phase' ? segments[1] ?? null : null };
}

/** The first paragraph of section 2, joined and cut (task-019 acceptance 7). */
export function excerptOf(readme: string | undefined): string {
  if (readme === undefined) return '';
  const outline = readmeOutline(readme);
  const section = outline.sections.find((entry) => sectionNumber(entry.heading) === 2);
  if (section === undefined) return '';
  const headingLines = new Set(outline.scan.headings.flatMap((heading) =>
    Array.from({ length: heading.endLine - heading.line + 1 }, (_, i) => heading.line + i)));
  // Paragraph text only: no heading, thematic break or table line.
  const qualifies = (line: { line: number; raw: string; kind: string; container: string }):
  boolean => line.kind === 'text' && line.container === 'top' && !headingLines.has(line.line)
    && !/^ {0,3}([-*_])(?: *\1){2,} *$/.test(line.raw) && !line.raw.trimStart().startsWith('|');
  const lines = outline.scan.lines.filter((line) => line.line > section.heading.endLine
    && line.line <= section.last);
  const start = lines.findIndex(qualifies);
  if (start < 0) return '';
  const end = lines.findIndex((line, index) => index > start && !qualifies(line));
  const paragraph = lines.slice(start, end < 0 ? undefined : end)
    .map((line) => line.raw.trim()).join(' ');
  return cut(paragraph);
}

function cut(text: string): string {
  const points = Array.from(text);
  if (points.length <= EXCERPT_LIMIT) return text;
  const head = points.slice(0, EXCERPT_LIMIT - 1);
  let space = -1;
  head.forEach((point, index) => {
    if (/\s/u.test(point)) space = index;
  });
  const kept = space > 0 ? head.slice(0, space).join('').trimEnd() : head.join('');
  return `${kept}…`;
}

function parametersOf(manifest: Doc): IndexParameter[] {
  const raw = isDoc(manifest['parameters']) ? manifest['parameters'] : {};
  return Object.keys(raw).sort(byBytes).map((name) => {
    const spec = isDoc(raw[name]) ? raw[name] : {};
    // Key order of §3.3: default only when there is one, before the description.
    return {
      name,
      type: String(spec['type']),
      ...(Object.hasOwn(spec, 'default') ? { default: spec['default'] } : {}),
      description: String(spec['description']),
    };
  });
}

function memoryTypes(source: TreeSource, packId: string, manifest: Doc): string[] {
  const contents = isDoc(manifest['contents']) ? manifest['contents'] : {};
  if (!strings(contents['fragments']).includes('memory')) return [];
  const fragment = packYamlAt(source, `packs/${packId}/fragments/memory.yaml`);
  return sorted(Object.keys(isDoc(fragment['types']) ? fragment['types'] : {}));
}

/**
 * Every conditional entry of a pack.yaml, in written order (spec-001 §6.5): its `with`, the id
 * that names, and its contents; none without a conditional part.
 */
export function conditionalParts(manifest: Doc):
{ with: string; layer: string; contents: Doc }[] {
  return list(manifest['conditional']).filter(isDoc).map((part) => {
    const entry = String(part['with']);
    return { with: entry, layer: entryId(entry),
      contents: isDoc(part['contents']) ? part['contents'] : {} };
  });
}

/** The union of every entry's `workflows` or `directives`, sorted, a name once (§3.3). */
export function unionOf(parts: { contents: Doc }[], key: 'workflows' | 'directives'): string[] {
  return sorted(parts.flatMap((part) => strings(part.contents[key])));
}

/** A pack.yaml's `tensions` as written (spec-001 §6.2); none without them. */
export function tensionsOf(manifest: Doc): IndexTension[] {
  return list(manifest['tensions']).filter(isDoc)
    .map((tension) => ({
      pack: String(tension['pack']),
      resolution: String(tension['resolution']) }));
}

/** A version's `conditional`, one `{ with }` per entry, when the tagged pack.yaml has one (R3). */
function conditionalOf(manifest: Doc): { conditional?: { with: string }[] } {
  const parts = conditionalParts(manifest);
  return parts.length === 0 ? {} : { conditional: parts.map((part) => ({ with: part.with })) };
}

/** The tagged pack.yaml's format, absent reading as 1 (spec-001 §5; task-088 ruling 1). */
function packFormatOf(manifest: Doc): number {
  return typeof manifest['format'] === 'number' ? manifest['format'] : 1;
}

function versionOf(tree: string, packId: string, entry: Doc): { version: IndexVersion;
  source: TreeSource; manifest: Doc } {
  const version = String(entry['version']);
  const tag = `${packId}@${version}`;
  const source = atTag(tree, tag);
  const manifest = yamlAt(source, `packs/${packId}/pack.yaml`);
  return {
    source,
    manifest,
    version: {
      version,
      tag,
      wingfoil: String(entry['wingfoil']),
      formats: formatsOf(manifest['formats']),
      requires_capabilities: strings(manifest['requires_capabilities']),
      requires: strings(manifest['requires']),
      conflicts: strings(manifest['conflicts']),
      ...conditionalOf(manifest),
      pack_format: packFormatOf(manifest),
      readme_url: rawAtTag(tag, `packs/${packId}/README.md`),
      manifest_url: rawAtTag(tag, `packs/${packId}/pack.yaml`),
    },
  };
}

function packOf(tree: string, entry: Doc, presets: IndexPreset[], foundation: string[]):
IndexPack | undefined {
  const id = String(entry['id']);
  const published = list(entry['versions']).filter(isDoc)
    .sort((a, b) => semverCompare(String(a['version']), String(b['version'])));
  if (published.length === 0) return undefined;
  const versions = published.map((version) => versionOf(tree, id, version));
  const latest = [...versions].sort((a, b) => rcompare(a.version.version, b.version.version))[0];
  if (latest === undefined) return undefined;
  const contents = isDoc(latest.manifest['contents']) ? latest.manifest['contents'] : {};
  const { axis, slot } = axisAndSlot(id, foundation);
  const parts = conditionalParts(latest.manifest);
  const union = (key: 'workflows' | 'directives'): string[] => unionOf(parts, key);
  return {
    id,
    catalog: String(entry['catalog']),
    status: String(entry['status']),
    axis,
    slot,
    latest: latest.version.version,
    versions: versions.map((version) => version.version),
    title: String(latest.manifest['title']),
    description: String(latest.manifest['description']),
    workflows: sorted(strings(contents['workflows'])),
    conditional_workflows: union('workflows'),
    memory_types: memoryTypes(latest.source, id, latest.manifest),
    directives: sorted(strings(contents['directives'])),
    conditional_directives: union('directives'),
    conditional_parts: parts.map((part) => ({ with: part.with,
      workflows: sorted(strings(part.contents['workflows'])),
      directives: sorted(strings(part.contents['directives'])) })),
    tensions: tensionsOf(latest.manifest),
    parameters: parametersOf(latest.manifest),
    excerpt: excerptOf(latest.source.read(`packs/${id}/README.md`)),
    profiles: sorted(presets.filter((preset) => preset.profile !== null
      && preset.packs.some((pack) => entryId(pack) === id))
      .map((preset) => preset.profile ?? '')),
  };
}

function presetOf(tree: TreeSource, entry: Doc): IndexPreset {
  const id = String(entry['id']);
  const preset = yamlAt(tree, `presets/${id}.yaml`);
  return {
    id,
    title: String(preset['title']),
    description: String(preset['description']),
    profile: typeof preset['profile'] === 'string' ? preset['profile'] : null,
    packs: strings(preset['packs']),
    url: rawMain(`presets/${id}.yaml`),
  };
}

function transitionOf(entry: Doc): IndexTransition {
  const id = String(entry['id']);
  return {
    id,
    from: String(entry['from']),
    to: String(entry['to']),
    formats: formatsOf(entry['formats']),
    requires_capabilities: strings(entry['requires_capabilities']),
    url: rawMain(`transitions/${id}.yaml`),
  };
}

/** The versions of the compat.yaml releases that provide pack-install, ascending. */
function installReleases(source: TreeSource): string[] {
  try {
    const data = yamlIn(source, 'compat.yaml');
    if (data === undefined) return [];
    return compatFrom(data).releases
      .filter((release) => release.capabilities.includes('pack-install'))
      .map((release) => release.wingfoil).sort(semverCompare);
  } catch (error) {
    // A compat.yaml the index cannot use is the schema check's and the lint's to report.
    if (error instanceof CompatError || error instanceof IndexInputError) return [];
    throw error;
  }
}

function byId<T extends { id: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => byBytes(a.id, b.id));
}

/**
 * The index of a tree (spec-002 §3.3), its catalog.yaml, presets and compat.yaml read through
 * `source` (the working tree by default), its tags from `tree`'s repository; an IndexError when a
 * tag cannot be read, an IndexInputError when a file cannot be used.
 */
export function buildIndex(tree: string, source: TreeSource = workingTree(tree)): CatalogIndex {
  if (source.read('catalog.yaml') === undefined) throw new IndexError(`${tree}: no catalog.yaml`);
  const catalog = yamlAt(source, 'catalog.yaml');
  if (repositorySchemas().validate('catalog', catalog).length > 0) {
    throw new IndexInputError('catalog.yaml fails its schema; npm run check:schemas names the '
      + 'problems');
  }
  const entries = list(catalog['packs']).filter(isDoc);
  if (entries.some((entry) => list(entry['versions']).length > 0)) checkRepositoryTop(tree);
  const presets = byId(list(catalog['presets']).filter(isDoc).map((entry) => presetOf(source,
    entry)));
  const foundation = strings(catalog['foundation']);
  const packs = byId(entries.flatMap((entry) => packOf(tree, entry, presets, foundation) ?? []));
  return {
    format: indexFormat(packs),
    repository: REPOSITORY,
    install: installReleases(source),
    packs,
    presets,
    transitions: byId(list(catalog['transitions']).filter(isDoc).map(transitionOf)),
  };
}

/** The index's format (plan-106 ruling C): 3 once a version's `pack_format` is 3, 2 until then. */
export function indexFormat(packs: IndexPack[]): 2 | 3 {
  return packs.some((pack) => pack.versions.some((version) => version.pack_format === 3)) ? 3 : 2;
}
