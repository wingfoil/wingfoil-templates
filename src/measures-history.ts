// The status history of every Memory element, read from git (dl-056 E7, task-119): the visits of
// each element to each state, a transition defined by ancestry, the gates of each visit's time.
import { parse } from 'yaml';

import { readFrontmatter } from './frontmatter';
import { GitError, readBlobs, resolveCommit, runGit } from './git';

/** task-115's state migration: statuses relabelled, never transitions (task-119 criterion 2). */
export const MIGRATION_RELABELLINGS: readonly string[] = [
  '4b8cdf14176052ea0693236a3f8a08d54e447e90',
  '8ca6fc86bbf94909df75613b5167c103ebb53c00',
  'ee608a7675d7a1ac515cb538613a027007bdfb27',
];

/** A Memory type as `.wingfoil/memory.yaml` declares it at one commit. */
export interface MemoryType {
  name: string;
  /** The path pattern, `{…}` tokens included (`docs/memory/task/{id}.md`). */
  path: string;
  /** The forward chain, the type's own or `defaults`'. */
  sequence: string[];
  /** The gated states, the type's own or `defaults`'. */
  gates: string[];
}

/** One element's stay in one state. Times are committer times in Unix seconds (UTC). */
export interface Visit {
  /** The element's id: its file name without `.md`. */
  id: string;
  type: string;
  /** The state's last name (after any relabelling). */
  state: string;
  /** The full sha of the commit that enters the state. */
  enter: string;
  enterTime: number;
  /** The full sha of the commit that leaves it, or null while it is held at `until`. */
  leave: string | null;
  leaveTime: number | null;
  /** Whether the state is gated in `memory.yaml` at the entering commit. */
  gated: boolean;
}

const MEMORY_FILE = '.wingfoil/memory.yaml';

interface StateMachine {
  sequence: string[];
  gates: string[];
}

interface MemoryDocument {
  defaults: StateMachine | undefined;
  types: MemoryType[];
}

function record(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown> : undefined;
}

function machine(value: unknown): StateMachine | undefined {
  const states = record(value);
  if (states === undefined) return undefined;
  const sequence = Array.isArray(states['sequence'])
    ? states['sequence'].filter((s): s is string => typeof s === 'string') : [];
  const gates = Object.keys(record(states['gates']) ?? {});
  return { sequence, gates };
}

/** `memory.yaml`'s text, read at `commit`: a file YAML cannot parse is a `GitError` (exit 2). */
function parseMemory(text: string, commit: string): MemoryDocument {
  let data: unknown;
  try {
    data = parse(text);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new GitError(`${MEMORY_FILE} at ${commit} is not valid YAML: ${message}`);
  }
  const root = record(data) ?? {};
  const defaults = machine(record(root['defaults'])?.['states']);
  const types: MemoryType[] = [];
  for (const [name, value] of Object.entries(record(root['types']) ?? {})) {
    const type = record(value) ?? {};
    const path = type['path'];
    if (typeof path !== 'string') continue;
    const own = machine(type['states']);
    const states = own ?? defaults ?? { sequence: [], gates: [] };
    types.push({ name, path, sequence: [...states.sequence], gates: [...states.gates] });
  }
  return { defaults, types };
}

/** The blob sha of `<commit>:<path>` for each commit, or null where the path is missing. */
function blobIds(repo: string, path: string, commits: string[]): (string | null)[] {
  if (commits.length === 0) return [];
  const input = Buffer.from(commits.map((commit) => `${commit}:${path}\n`).join(''));
  const lines = runGit(repo, ['cat-file', '--batch-check=%(objectname) %(objecttype)'], input)
    .toString('utf8').split('\n');
  return commits.map((_, index) => {
    const [sha, kind] = (lines[index] ?? '').split(' ');
    return kind === 'blob' && sha !== undefined ? sha : null;
  });
}

/** The text of each distinct blob, read by `readBlobs`. */
function blobTexts(repo: string, shas: string[]): Map<string, string> {
  const distinct = [...new Set(shas)];
  const blobs = readBlobs(repo, distinct);
  return new Map(distinct.map((sha, index) => [sha, blobs[index]?.toString('utf8') ?? '']));
}

/** The Memory types of `.wingfoil/memory.yaml` at a commit; a commit without it is a `GitError`. */
export function readMemoryTypes(repo: string, commit: string): MemoryType[] {
  const sha = resolveCommit(repo, commit);
  const [blob] = blobIds(repo, MEMORY_FILE, [sha]);
  if (blob === undefined || blob === null) throw new GitError(`no ${MEMORY_FILE} at ${sha}`);
  return parseMemory(blobTexts(repo, [blob]).get(blob) ?? '', sha).types;
}

/** A status, null when the frontmatter cannot be read or holds none. */
function statusOf(text: string, file: string): string | null {
  try {
    const status = record(readFrontmatter(text, file)?.data)?.['status'];
    return typeof status === 'string' && status !== '' ? status : null;
  } catch {
    return null;
  }
}

function patternOf(path: string): RegExp {
  const parts = path.split(/(\{[^}]+\})/);
  const source = parts.map((part) => {
    if (part === '{id}') return '([^/]+)';
    if (/^\{[^}]+\}$/.test(part)) return '[^/]+';
    return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }).join('');
  return new RegExp(`^${source}$`);
}

/** A visit under construction: its entering state name decides its gate. */
interface Open extends Visit {
  entered: string;
  deleted: boolean;
  merged: boolean;
}

const ABSENT = Symbol('absent');
type Status = string | typeof ABSENT;

interface Node {
  sha: string;
  parents: string[];
  time: number;
}

/** One file's visits over its path-limited history (parents rewritten, merges kept). */
function fileVisits(repo: string, until: string, path: string, id: string, type: string,
  relabellings: ReadonlySet<string>): Open[] {
  const nodes: Node[] = runGit(repo, ['--literal-pathspecs', 'log', '--full-history', '--parents',
    '--topo-order', '--reverse', '--format=%H %ct %P', until, '--', path]).toString('utf8').split('\n')
    .filter((line) => line !== '').map((line) => {
      const [sha = '', time = '0', ...parents] = line.split(' ');
      return { sha, time: Number(time), parents: [...new Set(parents)] };
    });
  const blobs = blobIds(repo, path, nodes.map((node) => node.sha));
  const texts = blobTexts(repo, blobs.filter((blob): blob is string => blob !== null));
  const status = new Map<string, Status>();
  const current = new Map<string, Open>();
  const visits: Open[] = [];
  const leave = (visit: Open | undefined, node: Node, deleted: boolean): void => {
    if (visit === undefined) return;
    if (visit.leaveTime === null || node.time < visit.leaveTime) {
      visit.leave = node.sha;
      visit.leaveTime = node.time;
      visit.deleted = deleted;
    }
  };
  nodes.forEach((node, index) => {
    const blob = blobs[index] ?? null;
    const parents = node.parents.filter((parent) => status.has(parent));
    const parentStatus = (parent: string): Status => status.get(parent) ?? ABSENT;
    let own: Status;
    if (blob === null) own = ABSENT;
    else {
      const read = statusOf(texts.get(blob) ?? '', path);
      // A merge takes its first parent's status among the parents that hold the file.
      const first = parents[0];
      own = read ?? (first === undefined ? ABSENT : parentStatus(first));
    }
    status.set(node.sha, own);
    const same = parents.filter((parent) => parentStatus(parent) === own);
    if (own === ABSENT) {
      for (const parent of parents) leave(current.get(parent), node, true);
      return;
    }
    if (same.length > 0) {
      // Equal to a parent: no transition; two lines in one state make one visit.
      const kept = same.map((parent) => current.get(parent))
        .filter((visit): visit is Open => visit !== undefined)
        .reduce<Open | undefined>((a, b) => (a === undefined || b.enterTime < a.enterTime
          ? b : a), undefined);
      for (const parent of same) {
        const other = current.get(parent);
        if (other !== undefined && kept !== undefined && other !== kept) other.merged = true;
      }
      if (kept !== undefined) current.set(node.sha, kept);
      return;
    }
    const first = parents.find((parent) => parentStatus(parent) !== ABSENT);
    if (relabellings.has(node.sha) && first !== undefined) {
      const visit = current.get(first);
      if (visit !== undefined) {
        visit.state = own;
        current.set(node.sha, visit);
        return;
      }
    }
    for (const parent of parents) leave(current.get(parent), node, false);
    const visit: Open = {
      id, type, state: own, entered: own, enter: node.sha, enterTime: node.time,
      leave: null, leaveTime: null, gated: false, deleted: false, merged: false,
    };
    visits.push(visit);
    current.set(node.sha, visit);
  });
  return visits.filter((visit) => !visit.deleted && !visit.merged);
}

/**
 * Every visit of every element file under a type's `path` in `until`'s `memory.yaml`, present at
 * `until` or deleted before it, in the order of task-119 criterion 4 (type, id, entering commit's
 * topological order). A visit ended by a deletion is left out.
 */
export function readVisits(repo: string, until: string,
  relabellings: readonly string[] = MIGRATION_RELABELLINGS): Visit[] {
  const head = resolveCommit(repo, until);
  const types = readMemoryTypes(repo, head).map((type) => ({ type, pattern: patternOf(type.path) }));
  const files = new Set(runGit(repo, ['log', '-z', '-m', '--no-renames', '--name-only',
    '--format=', head]).toString('utf8').split(/[\0\n]/).filter((line) => line !== ''));
  const relabel = new Set(relabellings);
  const visits: Open[] = [];
  for (const file of [...files].sort()) {
    for (const { type, pattern } of types) {
      const match = pattern.exec(file);
      if (match === null) continue;
      const id = match[1] ?? file.replace(/^.*\//, '').replace(/\.md$/, '');
      visits.push(...fileVisits(repo, head, file, id, type.name, relabel));
      break;
    }
  }
  // Each visit's gate, from memory.yaml at its entering commit.
  const enters = [...new Set(visits.map((visit) => visit.enter))];
  const memoryBlobs = blobIds(repo, MEMORY_FILE, enters);
  const memoryTexts = blobTexts(repo, memoryBlobs.filter((blob): blob is string => blob !== null));
  const documents = new Map<string, MemoryDocument>();
  const documentAt = new Map<string, MemoryDocument | undefined>();
  enters.forEach((enter, index) => {
    const blob = memoryBlobs[index] ?? null;
    if (blob === null) {
      documentAt.set(enter, undefined);
      return;
    }
    let document = documents.get(blob);
    if (document === undefined) {
      document = parseMemory(memoryTexts.get(blob) ?? '', enter);
      documents.set(blob, document);
    }
    documentAt.set(enter, document);
  });
  for (const visit of visits) {
    const document = documentAt.get(visit.enter);
    const gates = document?.types.find((type) => type.name === visit.type)?.gates
      ?? document?.defaults?.gates ?? [];
    visit.gated = gates.includes(visit.entered);
  }
  const topo = new Map(runGit(repo, ['rev-list', '--topo-order', '--reverse', head])
    .toString('utf8').split('\n').filter((line) => line !== '')
    .map((sha, index) => [sha, index] as const));
  const order = (sha: string): number => topo.get(sha) ?? -1;
  const compare = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
  visits.sort((a, b) => compare(a.type, b.type) || compare(a.id, b.id)
    || order(a.enter) - order(b.enter));
  return visits.map(({ id, type, state, enter, enterTime, leave, leaveTime, gated }) =>
    ({ id, type, state, enter, enterTime, leave, leaveTime, gated }));
}

