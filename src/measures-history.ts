// The status history of every Memory element, read from git (dl-056 E7, task-119): the visits of
// each element to each state, a transition defined by ancestry, the gates of each visit's time.
import { GitError } from './git';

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

/** The Memory types of `.wingfoil/memory.yaml` at a commit. */
export function readMemoryTypes(repo: string, commit: string): MemoryType[] {
  void repo; void commit;
  throw new GitError('not implemented');
}

/**
 * Every visit of every element file under a type's `path` in `until`'s `memory.yaml`, present at
 * `until` or deleted before it, in the order of task-119 criterion 4 (type, id, entering commit's
 * topological order). A visit ended by a deletion is left out.
 */
export function readVisits(repo: string, until: string,
  relabellings: readonly string[] = MIGRATION_RELABELLINGS): Visit[] {
  void repo; void until; void relabellings;
  throw new GitError('not implemented');
}
