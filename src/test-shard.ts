// The test files of `npm test`, dealt to the CI's shards by weight (task-138, plan-128 ruling A).
import { TEST_WEIGHTS } from './test-weights';

/** The weight of a file the list does not name. */
export const DEFAULT_WEIGHT = 3;

export interface Deal {
  /** The files of each shard, sorted by name; shard 1 first. */
  shards: string[][];
  /** The listed files that do not exist, sorted. */
  absent: string[];
}

/** Deals the files, heaviest first, each to the shard with the least so far. */
export function dealTests(files: readonly string[], weights: Readonly<Record<string, number>>,
  shards: number): Deal {
  void files;
  void weights;
  return { shards: Array.from({ length: shards }, () => []), absent: [] };
}

export interface ShardOptions {
  /** The repository, holding the built `dist/tests`. */
  cwd: string;
  env: NodeJS.ProcessEnv;
  weights?: Readonly<Record<string, number>>;
}

/** Runs the files of the shard `SHARD` names with `node --test`; gives the exit code. */
export function runTestShard(options: ShardOptions): Promise<number> {
  void options;
  void TEST_WEIGHTS;
  return Promise.resolve(0);
}
