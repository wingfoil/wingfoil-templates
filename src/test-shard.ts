// The test files of `npm test`, dealt to the CI's shards by weight (task-138, plan-128 ruling A).
// The danger here is a test that no shard runs while every job is green: each file is dealt once,
// whatever the list of weights says, and what cannot be read, dealt or run is an error.
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join, sep } from 'node:path';

import { SHARDS } from './intake-report';
import { TEST_WEIGHTS } from './test-weights';

/** The weight of a file the list does not name. */
export const DEFAULT_WEIGHT = 3;
const TESTS = 'dist/tests';
/** `node --test` reads its arguments as globs: another character could match nothing. */
const PLAIN = /^[A-Za-z0-9._/-]+$/;

export interface Deal {
  /** The files of each shard, sorted by name; shard 1 first. */
  shards: string[][];
  /** The listed files that do not exist, sorted. */
  absent: string[];
}

/** By code unit, never by locale: the same deal on every machine. */
function byName(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * Deals the files, the heaviest first and by name on a tie, each to the shard with the least so
 * far, the lower one on a tie. Throws when there is no file, a file is given twice, a weight is not
 * a positive whole number or a shard gets no file.
 */
export function dealTests(files: readonly string[], weights: Readonly<Record<string, number>>,
  shards: number): Deal {
  if (files.length === 0) throw new Error('no test file');
  const listed = new Map(Object.entries(weights));
  for (const [name, weight] of listed) {
    if (!Number.isSafeInteger(weight) || weight <= 0) {
      throw new Error(`the weight of ${name} is not a positive whole number: ${String(weight)}`);
    }
  }
  const present = new Set(files);
  if (present.size !== files.length) {
    const twice = files.find((name, at) => files.indexOf(name) !== at);
    throw new Error(`a test file is given twice: ${String(twice)}`);
  }
  const weigh = (name: string): number => listed.get(name) ?? DEFAULT_WEIGHT;
  const loads = Array.from({ length: shards }, () => ({ total: 0, names: [] as string[] }));
  for (const name of [...files].sort((a, b) => weigh(b) - weigh(a) || byName(a, b))) {
    const least = loads.reduce((one, other) => (other.total < one.total ? other : one));
    least.total += weigh(name);
    least.names.push(name);
  }
  const empty = loads.findIndex((one) => one.names.length === 0);
  if (empty >= 0) throw new Error(`shard ${String(empty + 1)} of ${String(shards)} has no file`);
  return {
    shards: loads.map((one) => one.names.sort(byName)),
    absent: [...listed.keys()].filter((name) => !present.has(name)).sort(byName),
  };
}

/** Every built test file, by its path under `dist/tests`, with `/`. */
function testFiles(cwd: string): string[] {
  const names = readdirSync(join(cwd, TESTS), { recursive: true, encoding: 'utf8' })
    .map((name) => name.split(sep).join('/'))
    .filter((name) => name.endsWith('.test.js'));
  const odd = names.find((name) => !PLAIN.test(name));
  if (odd !== undefined) {
    throw new Error(`a test file's name node --test could read as a pattern: ${odd}`);
  }
  return names;
}

function shardOf(value: string | undefined): number {
  const shard = SHARDS.find((one) => String(one) === value);
  if (shard === undefined) {
    throw new Error(`SHARD is not one of ${SHARDS.join(', ')}: ${value ?? 'not set'}`);
  }
  return shard;
}

/**
 * Refuses a NODE_OPTIONS with an option of the test runner, which could leave tests out of a green
 * run (`--test-only`, `--test-name-pattern`). Node.js reads `_` as `-`, and takes quotes and
 * backslashes away.
 */
function refuseTestOptions(value = ''): void {
  if (/--(experimental[-_])?test/.test(value.replace(/["\\]/g, ''))) {
    throw new Error(`NODE_OPTIONS holds an option of the test runner: ${value}`);
  }
}

export interface ShardOptions {
  /** The repository, holding the built `dist/tests`. */
  cwd: string;
  env: NodeJS.ProcessEnv;
  weights?: Readonly<Record<string, number>>;
}

function complain(error: unknown): number {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`test-shard: ${message}\n`);
  return 1;
}

/** Runs the files of the shard `SHARD` names with `node --test`; gives the exit code. */
export async function runTestShard(options: ShardOptions): Promise<number> {
  const { cwd, env, weights = TEST_WEIGHTS } = options;
  let files: string[];
  try {
    const shard = shardOf(env['SHARD']);
    refuseTestOptions(env['NODE_OPTIONS']);
    const deal = dealTests(testFiles(cwd), weights, SHARDS.length);
    files = (deal.shards[shard - 1] ?? []).map((name) => `${TESTS}/${name}`);
    const lines = [
      ...deal.absent.map((name) => `test-shard: ${name} is listed and does not exist, ignored`),
      `test-shard: shard ${String(shard)} of ${String(SHARDS.length)}, `
        + `${String(files.length)} files`, ...files];
    process.stdout.write(`${lines.join('\n')}\n`);
  } catch (error) {
    return complain(error);
  }
  // With NODE_TEST_CONTEXT set, `node --test` runs no file and exits 0.
  const childEnv = { ...env };
  delete childEnv['NODE_TEST_CONTEXT'];
  try {
    return await new Promise<number>((resolve, reject) => {
      const child = spawn(process.execPath, ['--test', ...files],
        { cwd, env: childEnv, shell: false, stdio: 'inherit' });
      child.once('error', reject);
      child.once('close', (code, signal) => {
        resolve(code ?? complain(`node --test ended by ${signal ?? 'a signal'}`));
      });
    });
  } catch (error) {
    return complain(error); // it could not start: an `error` event, or a throw (E2BIG)
  }
}
