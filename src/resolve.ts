// Pack resolution, the composer's first stage (spec-001 §17 steps 1, 3 and 4): find the requested
// packs and everything they require, check ranges, conflicts, cardinalities, slots and
// inventories, and put the packs in composition order (§7.1). Packs are read from a directory
// tree, one version per pack, at packs/<catalog pack id>/.
import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { corePack, isFoundation, softwarePack } from './catalog';
import type { AxisSpec, Catalog } from './catalog';
import { bindingsProblems } from './bindings';
import { isCatalogPackId } from './digest';
import { packLayoutProblems } from './layout-rules';
import {
  conditionalEntries, extrasProblems, formatKindsProblems,
  foundationProblems, inventoryProblems, manifestProblems, mcpProblems, slotProblems,
} from './pack-rules';
import type { Problem } from './problems';
import { installListed, readmeProblems } from './readme-rules';
import { parseEntry, reachableIds, satisfies } from './requirements';
import { repositorySchemas } from './schemas';
import type { SchemaSet } from './schemas';
import { YamlError, loadYamlFile } from './yaml-load';
import type { LoadedYaml } from './yaml-load';

export { listedFiles } from './pack-rules';

/** A composition cannot be resolved; the message names the packs involved. */
export class ResolveError extends Error {}

export interface PackContents {
  fragments?: string[];
  directives?: string[];
  workflows?: string[];
  memory_templates?: string[];
  agents_section?: boolean;
  /** Format 3: the files a project adds by hand, relative to `extras/` (spec-001 §6.4). */
  extras?: string[];
}

/** A parameter declaration (spec-001 §8.1). */
export interface ParameterDeclaration {
  type: 'string' | 'integer' | 'boolean' | 'path' | 'pattern';
  default?: unknown;
  description: string;
  /** Format 3: an anchored regular expression every value matches (spec-001 §8.1). */
  match?: string;
}

/** The fields of pack.yaml the composer reads (spec-001 §6.2); the schema has checked them. */
export interface PackManifest {
  /** 1, 2 or 3; a format-1 pack keeps format 1's rules (spec-001 §5). */
  format?: number;
  id: string;
  axis?: string;
  name: string;
  slot?: string;
  version: string;
  formats: Record<string, number>;
  /** What the compatibility matrix needs a release to provide (spec-001 §12). */
  requires_capabilities?: string[];
  requires?: string[];
  conflicts?: string[];
  parameters?: Record<string, ParameterDeclaration>;
  contents: PackContents;
  /** Entries that each count only in a composition holding their `with` pack (spec-001 §6.5). */
  conditional?: { with: string; contents: Pick<PackContents, 'workflows' | 'directives'> }[];
  /** Format 2: the packs to combine with care (spec-001 §6.2). */
  tensions?: { pack: string; resolution: string }[];
}

export interface ResolvedPack {
  id: string;
  version: string;
  /** The pack directory, relative to the tree. */
  path: string;
  manifest: PackManifest;
  /** The ids of `requires`, parsed once (spec-001 §6.3). */
  requiredIds: string[];
  /** pack.yaml as loaded, with the source text of each value (spec-001 §18). */
  source: LoadedYaml;
  /** The indexes of the conditional entries whose pack the composition holds (spec-001 §6.5). */
  activeEntries: number[];
}


interface Constraint {
  id: string;
  range: string;
  /** `the request`, or the id of the pack that requires it. */
  from: string;
}

function byBytes(a: string, b: string): number {
  return Buffer.compare(Buffer.from(a), Buffer.from(b));
}

function attempt<T>(fn: () => T): T {
  try {
    return fn();
  } catch (error) {
    if (error instanceof ResolveError) throw error;
    throw new ResolveError(error instanceof Error ? error.message : String(error));
  }
}

/** The composer refuses what the lint rejects (spec-001 §17, §18): the first problem, as an error. */
function throwFirst(problems: Problem[]): void {
  const [first] = problems;
  if (first !== undefined) throw new ResolveError(first.message);
}

/**
 * Symbolic links and the rest of the layout of spec-001 §6.1 are the lint's (task-012, over the
 * whole tree); here a pack is whatever packs/<id>/pack.yaml leads to.
 */
function loadPack(tree: string, id: string, schemas: SchemaSet, requiredBy: string): ResolvedPack {
  const path = `packs/${id}`;
  const file = `${path}/pack.yaml`;
  if (!existsSync(join(tree, file))) {
    throw new ResolveError(`${id}: not found at ${file}, ${requiredBy}`);
  }
  let loaded;
  try {
    loaded = loadYamlFile(join(tree, file), file);
  } catch (error) {
    if (error instanceof YamlError) throw new ResolveError(error.message);
    throw error;
  }
  const [schemaError] = schemas.validate('pack', loaded.data);
  if (schemaError !== undefined) {
    const { line, column } = loaded.positionOf(schemaError.instancePath);
    throw new ResolveError(`${file}:${line}:${column}: ${schemaError.instancePath || '/'} `
      + `${schemaError.keyword}: ${schemaError.message}`);
  }
  const manifest = loaded.data as PackManifest;
  const pack: ResolvedPack = { id, version: manifest.version, path, manifest, requiredIds: [],
    source: loaded, activeEntries: [] };
  throwFirst(manifestProblems(pack));
  return pack;
}

function parseRequest(request: string[]): Constraint[] {
  return request.map((entry) => attempt(() => {
    if (entry.includes('@')) {
      const parsed = parseEntry(entry, 'requires');
      return { id: parsed.id, range: parsed.range ?? '', from: 'the request' };
    }
    if (!isCatalogPackId(entry)) {
      throw new ResolveError(`${JSON.stringify(entry)} is not a catalog pack id (spec-001 §4)`);
    }
    return { id: entry, range: '', from: 'the request' };
  }));
}

/** Loads the requested packs and, transitively, the packs they require. */
function collect(tree: string, catalog: Catalog, requested: Constraint[], schemas: SchemaSet): {
  packs: Map<string, ResolvedPack>;
  constraints: Constraint[];
} {
  for (const id of catalog.foundation) {
    if (!isCatalogPackId(id)) {
      throw new ResolveError(`catalog foundation ${JSON.stringify(id)} is not a catalog pack id`);
    }
  }
  const packs = new Map<string, ResolvedPack>();
  const constraints = requested.filter((constraint) => constraint.range !== '');
  // The core is in every composition; the software layer only when asked for or required (§3).
  const queue: { id: string; requiredBy: string }[] = [
    { id: corePack(catalog), requiredBy: 'the foundation of every composition' },
    ...[...new Set(requested.map((constraint) => constraint.id))].sort(byBytes)
      .map((id) => ({ id, requiredBy: 'requested' })),
  ];
  for (let next = queue.shift(); next !== undefined; next = queue.shift()) {
    if (packs.has(next.id)) continue;
    const pack = loadPack(tree, next.id, schemas, next.requiredBy);
    packs.set(pack.id, pack);
    for (const entry of pack.manifest.requires ?? []) {
      // manifestProblems has refused a pack requiring itself or one id twice.
      const required = attempt(() => parseEntry(entry, 'requires'));
      pack.requiredIds.push(required.id);
      constraints.push({ id: required.id, range: required.range ?? '', from: pack.id });
      queue.push({ id: required.id, requiredBy: `required by ${pack.id}` });
    }
  }
  return { packs, constraints };
}

function checkRanges(packs: Map<string, ResolvedPack>, constraints: Constraint[]): void {
  // Sorted, so that the error reported does not depend on the order of the request.
  const sorted = [...constraints].sort((a, b) =>
    byBytes(a.id, b.id) || byBytes(a.from, b.from) || byBytes(a.range, b.range));
  for (const constraint of sorted) {
    const pack = packs.get(constraint.id);
    if (pack !== undefined && !satisfies(pack.version, constraint.range)) {
      throw new ResolveError(`${pack.id} ${pack.version} does not satisfy ${constraint.range}, `
        + `asked by ${constraint.from}`);
    }
  }
}

function checkConflicts(ordered: ResolvedPack[], packs: Map<string, ResolvedPack>): void {
  for (const pack of ordered) {
    for (const entry of pack.manifest.conflicts ?? []) {
      const conflict = attempt(() => parseEntry(entry, 'conflicts'));
      const other = packs.get(conflict.id);
      if (other !== undefined
        && (conflict.range === undefined || satisfies(other.version, conflict.range))) {
        throw new ResolveError(`${pack.id} conflicts with ${entry}, present at ${other.version}`);
      }
    }
  }
}

function membersOf<T extends Pick<ResolvedPack, 'manifest'>>(axis: AxisSpec, ordered: T[]): T[] {
  return ordered.filter((pack) => pack.manifest.axis === axis.name);
}

/**
 * The cardinalities of spec-001 §3, read from the catalog, for the packs of one composition; every
 * breach, as a message. The resolver throws the first; the lint reports each one for a preset.
 */
export function axesMessages(
  catalog: Catalog,
  ordered: Pick<ResolvedPack, 'id' | 'manifest'>[],
): string[] {
  const messages: string[] = [];
  const known = new Set(catalog.axes.map((axis) => axis.name));
  for (const pack of ordered) {
    if (!isFoundation(catalog, pack.id) && !known.has(pack.manifest.axis ?? '')) {
      messages.push(`${pack.id}: axis ${String(pack.manifest.axis)} is not in the catalog`);
    }
  }
  const present = new Set(ordered.map((pack) => pack.id));
  for (const axis of catalog.axes) {
    const members = membersOf(axis, ordered);
    const names = (packs: typeof ordered): string => packs.map((pack) => pack.id).join(', ');
    if (axis.required && members.length === 0) {
      messages.push(`axis ${axis.name} is required, and no pack of it is given`);
    }
    if (axis.requiredWith !== undefined && present.has(axis.requiredWith)
      && members.length === 0) {
      messages.push(`axis ${axis.name} is required with ${axis.requiredWith}, and no pack of it `
        + 'is given');
    }
    if (axis.cardinality === 'one' && members.length > 1) {
      messages.push(`axis ${axis.name} takes one pack: ${names(members)}`);
    }
    if (axis.cardinality === 'one-per-slot') {
      const slots = axis.slots ?? [];
      for (const unknown of members.filter((pack) => !slots.includes(pack.manifest.slot ?? ''))) {
        messages.push(`${unknown.id}: slot ${String(unknown.manifest.slot)} is not a slot `
          + `of axis ${axis.name}`);
      }
      for (const slot of slots) {
        const filling = members.filter((pack) => pack.manifest.slot === slot);
        if (filling.length > 1) messages.push(`slot ${slot} takes one pack: ${names(filling)}`);
      }
    }
  }
  return messages;
}

/**
 * spec-001 §6.5, §17 step 1: a conditional entry counts when the composition holds its `with`
 * pack, whose version must then satisfy the entry's range; it never adds a pack.
 */
function checkConditional(packs: Map<string, ResolvedPack>): void {
  for (const pack of [...packs.values()].sort((a, b) => byBytes(a.id, b.id))) {
    conditionalEntries(pack.manifest).forEach((entry, index) => {
      const parsed = attempt(() => parseEntry(entry.with, 'requires'));
      const other = packs.get(parsed.id);
      if (other === undefined) return;
      const range = parsed.range ?? '';
      if (!satisfies(other.version, range)) {
        throw new ResolveError(`${other.id} ${other.version} does not satisfy ${range}, asked by `
          + `${pack.id} for its conditional entry with ${entry.with} (spec-001 §6.5)`);
      }
      pack.activeEntries.push(index);
    });
  }
}

/** Kahn's algorithm on the requires inside one axis; ties in byte order of the id (§7.1). */
function kahn(members: ResolvedPack[]): ResolvedPack[] {
  const inAxis = new Set(members.map((pack) => pack.id));
  const dependencies = new Map(members.map((pack) => [pack.id, new Set(
    pack.requiredIds.filter((id) => inAxis.has(id)),
  )]));
  const placed: ResolvedPack[] = [];
  let remaining = [...members].sort((a, b) => byBytes(a.id, b.id));
  while (remaining.length > 0) {
    const next = remaining.find((pack) =>
      [...(dependencies.get(pack.id) ?? [])].every((id) => placed.some((done) => done.id === id)));
    if (next === undefined) {
      throw new ResolveError(`requires cycle among ${remaining.map((pack) => pack.id).join(', ')}`);
    }
    placed.push(next);
    remaining = remaining.filter((pack) => pack !== next);
  }
  return placed;
}

/** spec-001 §7.1: the foundation packs present, then each catalog axis in order. */
function order(catalog: Catalog, packs: Map<string, ResolvedPack>): ResolvedPack[] {
  const all = [...packs.values()].sort((a, b) => byBytes(a.id, b.id));
  const ordered: ResolvedPack[] = [corePack(catalog), softwarePack(catalog)]
    .map((id) => packs.get(id)).filter((pack) => pack !== undefined);
  for (const axis of catalog.axes) {
    const members = membersOf(axis, all);
    if (axis.cardinality === 'many') {
      ordered.push(...kahn(members));
    } else {
      const slots = axis.slots ?? [];
      ordered.push(...[...members].sort((a, b) =>
        slots.indexOf(a.manifest.slot ?? '') - slots.indexOf(b.manifest.slot ?? '')
        || byBytes(a.id, b.id)));
    }
  }
  const position = new Map(ordered.map((pack, index) => [pack.id, index]));
  const later = (id: string, pack: ResolvedPack): boolean =>
    (position.get(id) ?? -1) > (position.get(pack.id) ?? -1);
  for (const pack of ordered) {
    for (const required of pack.requiredIds.filter((id) => later(id, pack))) {
      throw new ResolveError(`${pack.id} requires ${required}, which comes later in the `
        + 'composition order (spec-001 §7.1)');
    }
    // A conditional entry's `with` counts as a requirement here (§7.1, §6.5); in format 1 it
    // names software, composed second, so it is never later.
    for (const entry of conditionalEntries(pack.manifest)) {
      const id = attempt(() => parseEntry(entry.with, 'requires')).id;
      if (later(id, pack)) {
        throw new ResolveError(`${pack.id}: its entry with ${entry.with} names ${id}, later in `
          + 'the composition order (spec-001 §7.1)');
      }
    }
  }
  return ordered;
}

/** A request's packs, and the breach of the format that forbids composing it (task-087). */
export interface Forbidden {
  /** The ids of the packs the request collects, its requires followed. */
  ids: string[];
  /**
   * `no <axis>` when the axis required with software has no pack and software is held, else the
   * first of §6.3's conflicts and §3's cardinalities (an axis or a slot taking one pack);
   * undefined when the format allows it.
   */
  reason?: string;
}

/**
 * Whether the format forbids a request (spec-001 §3, §6.3; D6's coverage skips it, plan-066
 * task F, ruling 3): read before resolving, after its packs are collected; the `no <axis>` rule
 * before their `requires` ranges are checked, the others after. Any other refusal throws, as
 * resolve does.
 */
export function forbiddenBy(tree: string, catalog: Catalog, request: string[]): Forbidden {
  const { packs, constraints } = collect(tree, catalog, parseRequest(request),
    repositorySchemas());
  const byId = [...packs.values()].sort((a, b) => byBytes(a.id, b.id));
  const ids = byId.map((pack) => pack.id);
  // First, as the leg with software was judged before task-087: no methodology to give it.
  const software = softwarePack(catalog);
  const empty = catalog.axes.find((axis) => axis.requiredWith === software
    && packs.has(software) && membersOf(axis, byId).length === 0);
  if (empty !== undefined) return { ids, reason: `no ${empty.name}` };
  checkRanges(packs, constraints);
  try {
    checkConflicts(byId, packs);
  } catch (error) {
    if (error instanceof ResolveError) return { ids, reason: error.message };
    throw error;
  }
  // §3's cardinalities only (an axis or a slot taking one pack); other breaches are the lint's.
  const [axisProblem] = axesMessages(catalog, byId)
    .filter((message) => message.includes(' takes one pack: '));
  return axisProblem === undefined ? { ids } : { ids, reason: axisProblem };
}

/**
 * The packs of a composition in composition order. `request` holds catalog pack ids or §6.3
 * entries; the core foundation pack is added, and so is every pack required, transitively.
 */
export function resolve(tree: string, catalog: Catalog, request: string[]): ResolvedPack[] {
  const schemas = repositorySchemas();
  const { packs, constraints } = collect(tree, catalog, parseRequest(request), schemas);
  checkRanges(packs, constraints);
  const byId = [...packs.values()].sort((a, b) => byBytes(a.id, b.id));
  checkConflicts(byId, packs);
  const [axisProblem] = axesMessages(catalog, byId);
  if (axisProblem !== undefined) throw new ResolveError(axisProblem);
  for (const pack of byId) {
    const reached = reachableIds([pack.id], (id) => packs.get(id)?.requiredIds);
    throwFirst(foundationProblems(catalog, pack, reached));
    throwFirst(slotProblems(catalog, pack, reached));
  }
  checkConditional(packs);
  const listed = installListed(tree);
  for (const pack of byId) {
    // The mcp kind, in fragments or formats, waits for its tooling's row (plan-066 ruling 6):
    // refused before the inventory and formats checks.
    throwFirst(mcpProblems(pack));
    throwFirst(inventoryProblems(tree, pack));
    throwFirst(extrasProblems(tree, pack));
    // spec-001 §18, spec-004 §3: the bindings fragment's rules and a parameter's match (task-123).
    throwFirst(bindingsProblems(tree, pack));
    throwFirst(formatKindsProblems(pack));
    throwFirst(packLayoutProblems(tree, pack));
    throwFirst(readmeProblems(tree, pack, listed));
  }
  return order(catalog, packs);
}
