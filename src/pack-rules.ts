// The per-pack rules of spec-001 §18 (task-012). The lint applies them to every pack of the tree;
// the resolver applies them to the packs it composes and throws the first problem, with the
// messages it has always given (§17: the composer refuses what the lint rejects).
import { lt, valid } from 'semver';

import { corePack, softwarePack } from './catalog';
import type { Catalog } from './catalog';
import { listSorted } from './listing';
import { parseEntry } from './requirements';
import type { PackContents, PackManifest } from './resolve';
import type { Problem } from './problems';
import type { LoadedYaml } from './yaml-load';

/** What a rule needs of a pack: its directory id, its path under the tree, its manifest. */
export interface PackLike {
  /** The catalog pack id its directory names. */
  id: string;
  /** `packs/<id>`. */
  path: string;
  manifest: PackManifest;
  source: LoadedYaml;
}

/** Workflows only the core foundation pack, base, may ship (spec-001 §9, dl-022 S2). */
export const BASE_ONLY_WORKFLOWS = ['retrospective', 'governance-evolution'];
/** Workflows only the software layer may ship; the slot defaults are its too (§9, dl-022 S3). */
export const SOFTWARE_ONLY_WORKFLOWS = ['sw-life-cycle'];
/**
 * §6.4: the fragments' order; `bindings`, format 3's, after `memory`, and `mcp`, format 2's, last
 * (the frozen schemas refuse each below its format).
 */
const FRAGMENT_ORDER = ['dna', 'roles', 'memory', 'bindings', 'mcp'];
/** spec-001 §6.4, spec-004 §4: the folder of the files a project adds, walked recursively. */
export const EXTRAS_FOLDER = 'extras';
export const INVENTORY_FOLDERS = ['fragments', 'directives', 'workflows', 'memory-templates',
  'agents'];

function byBytes(a: string, b: string): number {
  return Buffer.compare(Buffer.from(a), Buffer.from(b));
}

function at(pack: PackLike, pointer: string, rule: string, message: string): Problem {
  const { line, column } = pack.source.positionOf(pointer);
  return { file: `${pack.path}/pack.yaml`, line, column, rule, message };
}

/** The id of a requires or conflicts entry, or undefined when it does not parse. */
function entryId(entry: string, field: 'requires' | 'conflicts'): string | undefined {
  try {
    return parseEntry(entry, field).id;
  } catch {
    return undefined;
  }
}

/** §4, §6.2, §6.3, §12: what pack.yaml itself must hold beyond its schema. */
export function manifestProblems(pack: PackLike): Problem[] {
  const { manifest } = pack;
  const problems: Problem[] = [];
  if (manifest.id !== pack.id) {
    problems.push(at(pack, '/id', 'pack-id',
      `${pack.path}: pack.yaml declares the id ${manifest.id}`));
  }
  const last = manifest.id.slice(manifest.id.lastIndexOf('/') + 1);
  if (manifest.name !== last) {
    problems.push(at(pack, '/name', 'pack-name',
      `${pack.id}: name ${manifest.name} must equal the last segment of its id, ${last}`));
  }
  if (valid(manifest.version) !== null && lt(manifest.version, '1.0.0')) {
    problems.push(at(pack, '/version', 'pack-version',
      `${pack.id}: version ${manifest.version} must be 1.0.0 or later (spec-001 §4)`));
  }
  const seen = new Set<string>();
  (manifest.requires ?? []).forEach((entry, index) => {
    const id = entryId(entry, 'requires');
    if (id === undefined) return;
    if (id === pack.id) {
      problems.push(at(pack, `/requires/${index}`, 'requires-self', `${pack.id} requires itself`));
    } else if (seen.has(id)) {
      problems.push(at(pack, `/requires/${index}`, 'requires-twice',
        `${pack.id} requires ${id} twice`));
    }
    seen.add(id);
  });
  (manifest.conflicts ?? []).forEach((entry, index) => {
    if (entryId(entry, 'conflicts') === pack.id) {
      problems.push(at(pack, `/conflicts/${index}`, 'conflicts-self',
        `${pack.id} conflicts with itself`));
    }
  });
  const capabilities = manifest.requires_capabilities ?? [];
  if (capabilities.some((name, index) => index > 0
    && byBytes(capabilities[index - 1] ?? '', name) >= 0)) {
    problems.push(at(pack, '/requires_capabilities', 'capabilities-sorted',
      `${pack.id}: requires_capabilities must be sorted and unique`));
  }
  return problems;
}

/** A conditional entry (spec-001 §6.5). */
export type ConditionalEntry = NonNullable<PackManifest['conditional']>[number];

/** A pack's conditional entries, in written order; none when it has no conditional part. */
export function conditionalEntries(manifest: PackManifest): ConditionalEntry[] {
  return manifest.conditional ?? [];
}

/** The files of one conditional entry, relative to the pack (spec-001 §6.5). */
export function entryFiles(entry: ConditionalEntry): string[] {
  return listedFiles(entry.contents);
}

/** The files of every conditional entry, relative to the pack, in written order (§6.5). */
export function conditionalFiles(manifest: PackManifest): string[] {
  return conditionalEntries(manifest).flatMap(entryFiles);
}

/** The workflows of every conditional entry (§6.5). */
function conditionalWorkflows(manifest: PackManifest): string[] {
  return conditionalEntries(manifest).flatMap((entry) => entry.contents.workflows ?? []);
}

/**
 * plan-066 ruling 6: no WingFoil release reads the mcp kind yet (spec-001 §7.8), so a pack
 * shipping it is refused until the row of the mcp kind's tooling.
 */
export function mcpProblems(pack: PackLike): Problem[] {
  const { manifest } = pack;
  const fragment = (manifest.contents.fragments ?? []).includes('mcp');
  if (!fragment && !Object.hasOwn(manifest.formats, 'mcp')) return [];
  return [at(pack, fragment ? '/contents/fragments' : '/formats/mcp', 'mcp',
    `${pack.id}: ships the mcp kind, which no `
    + 'WingFoil release reads yet (spec-001 §7.8); refused until its tooling (plan-066 ruling 6)')];
}

/**
 * spec-001 §6.5, §18 at format 2: each conditional entry's `with` and each `tensions` entry names
 * a pack directory of the tree (`packDirs`) other than the pack, at most once, and none of its
 * `requires` or `conflicts`; a `with` names a pack always composed earlier (§7.1), read statically
 * when `catalog` loads. Format 1's limits are the v1 schema's.
 */
export function conditionalProblems(catalog: Catalog | undefined, pack: PackLike,
  packDirs: string[]): Problem[] {
  const { manifest } = pack;
  if ((manifest.format ?? 1) < 2) return [];
  const problems: Problem[] = [];
  const requires = (manifest.requires ?? []).map((entry) => entryId(entry, 'requires'));
  const conflicts = (manifest.conflicts ?? []).map((entry) => entryId(entry, 'conflicts'));
  const seen = new Set<string>();
  conditionalEntries(manifest).forEach((entry, index) => {
    const id = entryId(entry.with, 'requires');
    if (id === undefined) return;
    const named = `${pack.id}: its entry with ${entry.with}`;
    const problem = (message: string): void => {
      problems.push(at(pack, `/conditional/${index}/with`, 'conditional', message));
    };
    // An entry naming a required software is foundationProblems' (§6.5), reported once.
    const software = catalog !== undefined && id === softwarePack(catalog);
    if (id === pack.id) problem(`${named} names the pack itself (spec-001 §6.5)`);
    else if (!packDirs.includes(id)) problem(`${named} names ${id}, ${NO_DIRECTORY}`);
    else if (requires.includes(id) && !software) {
      problem(`${named} names ${id}, which its requires lists (spec-001 §6.5)`);
    } else if (conflicts.includes(id)) {
      problem(`${named} names ${id}, which its conflicts lists (spec-001 §6.5)`);
    } else if (seen.has(id)) {
      problem(`${named} names ${id}, which an earlier entry names (spec-001 §18)`);
    } else if (catalog !== undefined) {
      const order = orderOf(catalog, pack, id);
      if (order === 'never') {
        problem(`${named} names ${id}, which never composes with it (spec-001 §3, §6.5)`);
      } else if (order === 'later') {
        problem(`${named} names ${id}, not always composed earlier (spec-001 §7.1)`);
      }
    }
    seen.add(id);
  });
  const tensions = new Set<string>();
  (manifest.tensions ?? []).forEach((tension, index) => {
    const id = entryId(tension.pack, 'conflicts');
    if (id === undefined) return;
    const named = `${pack.id}: its tension with ${tension.pack}`;
    const problem = (message: string): void => {
      problems.push(at(pack, `/tensions/${index}/pack`, 'tensions', message));
    };
    if (id === pack.id) problem(`${named} names the pack itself (spec-001 §18)`);
    else if (!packDirs.includes(id)) problem(`${named} names ${id}, ${NO_DIRECTORY}`);
    else if (conflicts.includes(id)) {
      problem(`${named} names ${id}, which its conflicts lists (spec-001 §18)`);
    } else if (tensions.has(id)) {
      problem(`${named} names ${id}, which an earlier tension names (spec-001 §18)`);
    }
    tensions.add(id);
  });
  return problems;
}

/** §18's "catalog pack" read as a pack directory of the tree (task-085). */
const NO_DIRECTORY = 'which has no pack directory in the tree (spec-001 §18)';

/**
 * Whether the pack `id` is always composed before `pack` (§7.1), read from the catalog's axes and
 * slots and the id's segments (§4): `earlier`; `never` when the two never compose together (an
 * axis of cardinality one, or one slot: §3's cardinalities); `later` otherwise, a pack of an axis
 * of cardinality many included, since Kahn's order counts only `requires`. Undefined when an axis
 * is not the catalog's.
 */
function orderOf(catalog: Catalog, pack: PackLike, id: string):
'earlier' | 'never' | 'later' | undefined {
  // Foundation packs come first (§7.1); base, always required, is refused before this.
  if (catalog.foundation.includes(id)) return 'earlier';
  const segments = id.split('/');
  const names = catalog.axes.map((axis) => axis.name);
  const theirs = names.indexOf(segments[0] ?? '');
  const ours = names.indexOf(pack.manifest.axis ?? '');
  // An id outside the catalog's axes is the layout rule's problem.
  if (theirs < 0 || ours < 0) return undefined;
  if (theirs !== ours) return theirs < ours ? 'earlier' : 'later';
  const axis = catalog.axes[ours];
  if (axis?.slots !== undefined) {
    const slot = axis.slots.indexOf(segments.length === 3 ? segments[1] ?? '' : '');
    const own = axis.slots.indexOf(pack.manifest.slot ?? '');
    if (slot < 0 || own < 0) return undefined;
    if (slot === own) return 'never';
    return slot < own ? 'earlier' : 'later';
  }
  return axis?.cardinality === 'many' ? 'later' : 'never';
}

/** The files a pack's inventory lists, relative to the pack (spec-001 §6.4). */
export function listedFiles(contents: PackContents): string[] {
  return [
    ...(contents.fragments ?? []).map((name) => `fragments/${name}.yaml`),
    ...(contents.directives ?? []).map((name) => `directives/${name}.md`),
    ...(contents.workflows ?? []).map((name) => `workflows/${name}.yaml`),
    ...(contents.memory_templates ?? []).map((name) => `memory-templates/${name}.md`),
    ...(contents.agents_section === true ? ['agents/section.md'] : []),
  ];
}

/** spec-001 §6.4: the fragment order; every listed file exists, every file present is listed. */
export function inventoryProblems(tree: string, pack: PackLike): Problem[] {
  const problems: Problem[] = [];
  const fragments = pack.manifest.contents.fragments ?? [];
  const positions = fragments.map((name) => FRAGMENT_ORDER.indexOf(name));
  if (positions.some((position, index) => index > 0 && position < (positions[index - 1] ?? -1))) {
    // The order the pack's format reads: bindings only from format 3 (spec-004 §3.5).
    const order = (pack.manifest.format ?? 1) >= 3 ? FRAGMENT_ORDER
      : FRAGMENT_ORDER.filter((name) => name !== 'bindings');
    problems.push(at(pack, '/contents/fragments', 'fragment-order',
      `${pack.id}: contents.fragments must keep the order ${order.join(', ')}`));
  }
  const present: string[] = [];
  for (const folder of INVENTORY_FOLDERS) {
    for (const entry of listSorted(`${tree}/${pack.path}/${folder}`)) {
      if (entry.isDirectory) {
        problems.push({ file: `${pack.path}/${folder}/${entry.name}`, rule: 'layout',
          message: `${pack.id}: ${folder}/${entry.name} is a directory; ${folder}/ holds files `
            + 'only (spec-001 §6.1)' });
      } else {
        present.push(`${folder}/${entry.name}`);
      }
    }
  }
  const always = listedFiles(pack.manifest.contents);
  // The parts together match the files present, each file listed once (§6.4, §6.5).
  const seen = new Set<string>();
  conditionalEntries(pack.manifest).forEach((entry, index) => {
    for (const file of entryFiles(entry)) {
      if (always.includes(file)) {
        problems.push(at(pack, `/conditional/${index}/contents`, 'contents',
          `${pack.id}: ${file} is listed in contents and in the conditional part`));
      } else if (seen.has(file)) {
        problems.push(at(pack, `/conditional/${index}/contents`, 'contents',
          `${pack.id}: ${file} is listed in two conditional entries`));
      }
      seen.add(file);
    }
  });
  const listed = [...always, ...seen];
  for (const missing of listed.filter((file) => !present.includes(file)).sort(byBytes)) {
    problems.push(at(pack, '/contents', 'contents',
      `${pack.id}: ${missing} is listed in contents but missing`));
  }
  for (const unlisted of present.filter((file) => !listed.includes(file))) {
    problems.push({ file: `${pack.path}/${unlisted}`, rule: 'contents',
      message: `${pack.id}: ${unlisted} is present but not listed in contents` });
  }
  return problems;
}

/** spec-001 §9: slot workflows, read from the catalog, and the workflows of each foundation pack. */
export function slotProblems(catalog: Catalog, pack: PackLike, reached: string[]): Problem[] {
  const problems: Problem[] = [];
  const always = pack.manifest.contents.workflows ?? [];
  // A methodology's delivery in its entry naming software (§6.5, §9, read per entry).
  const withSoftware = conditionalEntries(pack.manifest).filter((candidate) =>
    entryId(candidate.with, 'requires') === softwarePack(catalog));
  const entry = withSoftware.flatMap((candidate) => candidate.contents.workflows ?? []);
  const workflows = [...always, ...conditionalWorkflows(pack.manifest)];
  for (const slot of catalog.slots) {
    const axis = catalog.axes.find((candidate) => candidate.name === slot.filledBy);
    const fills = pack.manifest.axis === slot.filledBy
      && (axis?.slots === undefined || pack.manifest.slot === slot.name);
    if (fills && !workflows.includes(slot.name)) {
      problems.push(at(pack, '/contents', 'slot',
        `${pack.id}: fills slot ${slot.name} but ships no workflows/${slot.name}.yaml`));
    } else if (fills && pack.manifest.axis === 'methodology') {
      // A methodology ships delivery in contents when it requires software, in its conditional
      // part when it does not (spec-001 §6.5, §9; plan-038 ruling 7).
      const requires = requiresSoftware(catalog, reached);
      if (requires && !always.includes(slot.name)) {
        problems.push(at(pack, '/contents', 'slot', `${pack.id}: requires `
          + `${softwarePack(catalog)}, so it ships ${slot.name} in contents (spec-001 §6.5)`));
      } else if (!requires && !entry.includes(slot.name)) {
        problems.push(at(pack, '/contents', 'slot', `${pack.id}: does not require `
          + `${softwarePack(catalog)}, so it ships ${slot.name} in its conditional part `
          + '(spec-001 §6.5)'));
      }
    }
    if (!fills && workflows.includes(slot.name) && pack.id !== slot.default) {
      problems.push(at(pack, '/contents/workflows', 'slot',
        `${pack.id}: ships workflow ${slot.name} but does not fill slot ${slot.name}`));
    }
  }
  const owners: [string, string[], string][] = [
    [corePack(catalog), BASE_ONLY_WORKFLOWS, 'base-only'],
    [softwarePack(catalog), SOFTWARE_ONLY_WORKFLOWS, 'software-only'],
  ];
  for (const [owner, names, rule] of owners) {
    if (pack.id === owner) continue;
    const reserved = workflows.find((name) => names.includes(name));
    if (reserved !== undefined) {
      problems.push(at(pack, '/contents/workflows', rule,
        `${pack.id}: ships ${reserved}, which only ${owner} may ship (spec-001 §9)`));
    }
  }
  return problems;
}

/**
 * spec-001 §3, §6.5, §18: every phase pack requires the software layer; a pack that requires it
 * carries no conditional part, and a conditional part is never empty (plan-039 R7). `reached` is
 * what the pack reaches through `requires`.
 */
export function foundationProblems(catalog: Catalog, pack: PackLike, reached: string[]):
Problem[] {
  const problems: Problem[] = [];
  const software = softwarePack(catalog);
  if (pack.manifest.axis === 'phase' && !requiresSoftware(catalog, reached)) {
    problems.push(at(pack, '/requires', 'requires-software',
      `${pack.id}: a phase pack must require ${software} (spec-001 §3)`));
  }
  if (pack.manifest.conditional !== undefined) {
    // Format 1: no conditional part on a pack requiring software; format 2: no entry naming it.
    const formatTwo = (pack.manifest.format ?? 1) >= 2;
    const naming = conditionalEntries(pack.manifest)
      .findIndex((entry) => entryId(entry.with, 'requires') === software);
    if (requiresSoftware(catalog, reached) && !formatTwo) {
      problems.push(at(pack, '/conditional', 'conditional', `${pack.id}: requires ${software}, `
        + 'so it ships everything in contents and carries no conditional part (spec-001 §6.5)'));
    } else if (requiresSoftware(catalog, reached) && naming >= 0) {
      problems.push(at(pack, `/conditional/${naming}/with`, 'conditional', `${pack.id}: requires `
        + `${software}, so it carries no conditional entry with ${software} (spec-001 §6.5)`));
    }
    if (conditionalFiles(pack.manifest).length === 0) {
      problems.push(at(pack, '/conditional/0/contents', 'conditional', `${pack.id}: its `
        + 'conditional part lists no workflow and no directive (plan-039 R7)'));
    }
  }
  return problems;
}

/** Whether a pack requires the software layer, directly or transitively (spec-001 §3, §6.5). */
export function requiresSoftware(catalog: Catalog, reached: string[]): boolean {
  return reached.includes(softwarePack(catalog));
}

/** The file kind of spec-001 §12 of a listed file, or undefined for the agents section. */
export function kindOf(path: string): string | undefined {
  if (path.startsWith('fragments/')) return path.slice('fragments/'.length, -'.yaml'.length);
  if (path.startsWith('workflows/')) return 'workflow';
  if (path.startsWith('directives/')) return 'directive';
  if (path.startsWith('memory-templates/')) return 'memory-template';
  return undefined;
}

/** §5: `formats` lists exactly the kinds the pack ships; a kind it does not ship is a problem. */
export function formatKindsProblems(pack: PackLike): Problem[] {
  const shipped = new Set([...listedFiles(pack.manifest.contents),
    ...conditionalFiles(pack.manifest)].map(kindOf)
    .filter((kind) => kind !== undefined));
  return Object.keys(pack.manifest.formats).filter((kind) => !shipped.has(kind)).sort(byBytes)
    .map((kind) => at(pack, `/formats/${kind}`, 'formats',
      `${pack.id}: formats.${kind} is declared, but the pack ships no ${kind} file (spec-001 §5)`));
}

/**
 * spec-004 §3.5 until task-123: a pack listing `bindings` in `contents.fragments` or declaring a
 * parameter's `match` is refused, as the mcp kind is (`mcpProblems`): one problem, on pack.yaml.
 * `formats.bindings` alone is `formatKindsProblems`'.
 */
export function bindingsPendingProblems(pack: PackLike): Problem[] {
  const { manifest } = pack;
  const fragment = (manifest.contents.fragments ?? []).includes('bindings');
  const matched = Object.entries(manifest.parameters ?? {})
    .filter(([, declaration]) => declaration.match !== undefined).map(([name]) => name);
  if (!fragment && matched.length === 0) return [];
  const what = [...(fragment ? ['the bindings fragment'] : []),
    ...matched.map((name) => `a match on parameter ${name}`)].join(' and ');
  return [at(pack, fragment ? '/contents/fragments' : `/parameters/${matched[0] ?? ''}/match`,
    'bindings', `${pack.id}: ships ${what} (spec-004 §3.5), refused until the bindings' tooling, `
      + 'task-123')];
}

/** The files under a directory of the tree, recursively, relative to it, in byte order. */
function filesBelow(dir: string, prefix = ''): string[] {
  return listSorted(dir).flatMap((entry) => entry.isDirectory
    ? filesBelow(`${dir}/${entry.name}`, `${prefix}${entry.name}/`)
    : [`${prefix}${entry.name}`]);
}

/**
 * spec-004 §4: `extras/` walked recursively; every file under it listed in `contents.extras`
 * exactly once, every listed path a file there. Segments are the layout rule's (spec-001 §6.1).
 */
export function extrasProblems(tree: string, pack: PackLike): Problem[] {
  const problems: Problem[] = [];
  const listed = pack.manifest.contents.extras ?? [];
  const present = filesBelow(`${tree}/${pack.path}/${EXTRAS_FOLDER}`);
  const seen = new Set<string>();
  listed.forEach((path, index) => {
    if (seen.has(path)) {
      problems.push(at(pack, `/contents/extras/${index}`, 'extras',
        `${pack.id}: extras/${path} is listed twice in contents.extras (spec-004 §4)`));
    } else if (!present.includes(path)) {
      problems.push(at(pack, `/contents/extras/${index}`, 'extras',
        `${pack.id}: extras/${path} is listed in contents.extras but is not a file (spec-004 §4)`));
    }
    seen.add(path);
  });
  for (const unlisted of present.filter((path) => !seen.has(path))) {
    problems.push({ file: `${pack.path}/${EXTRAS_FOLDER}/${unlisted}`, rule: 'extras',
      message: (pack.manifest.format ?? 1) < 3
        ? `${pack.id}: extras/${unlisted} is present, but extras/ needs pack format 3 (spec-004 §4)`
        : `${pack.id}: extras/${unlisted} is present but not listed in contents.extras `
          + '(spec-004 §4)' });
  }
  return problems;
}
