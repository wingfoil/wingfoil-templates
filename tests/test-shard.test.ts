// The test files dealt to the CI's shards by weight, and the command that runs one shard
// (task-138, criteria 4 and 5). Every run here is a process of its own, over a small tree in a
// temporary directory, never the repository's suite.
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import {
  existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, sep } from 'node:path';
import { describe, it } from 'node:test';

import { DEFAULT_WEIGHT, dealTests } from '../src/test-shard';
import { TEST_WEIGHTS } from '../src/test-weights';
import { REPO_ROOT } from './support/paths';

const MODULE = join(REPO_ROOT, 'dist', 'src', 'test-shard.js');
const CLI = join(REPO_ROOT, 'dist', 'src', 'test-shard-cli.js');
const SHARD_NAMES = ['1', '2', '3'];

/** The names in order of code unit, the order of `sort` with no function given. */
function byCodeUnit(names: readonly string[]): string[] {
  return [...names].sort();
}

describe('the deal of the test files (task-138)', () => {
  it('gives the heaviest file first to the shard with the least, ties to the lower shard', () => {
    // 10, 9, 8 open the shards; 7 and 6 and 5 bring each to 15; 4 goes to shard 1, the lowest of
    // three equal; i and j, not listed, to 2 and 3; k to 2, the lower of two equal.
    const weights = { 'z.js': 10, 'y.js': 9, 'x.js': 8, 'w.js': 7, 'v.js': 6, 'u.js': 5,
      't.js': 4, 'k.js': 1 };
    const files = ['i.js', 'j.js', 'k.js', 't.js', 'u.js', 'v.js', 'w.js', 'x.js', 'y.js', 'z.js'];
    assert.deepEqual(dealTests(files, weights, 3), {
      shards: [['t.js', 'u.js', 'z.js'], ['i.js', 'k.js', 'v.js', 'y.js'],
        ['j.js', 'w.js', 'x.js']],
      absent: [],
    });
  });

  it('gives a file not listed the weight 3, as if it were listed with it', () => {
    assert.equal(DEFAULT_WEIGHT, 3); // already green: the stub has the constant
    const files = ['a.js', 'b.js', 'c.js', 'd.js', 'e.js'];
    const expected = [['b.js', 'e.js'], ['a.js', 'c.js', 'd.js']];
    assert.deepEqual(dealTests(files, { 'b.js': 7, 'd.js': 2, 'e.js': 1 }, 2).shards, expected);
    assert.deepEqual(dealTests(files, { 'a.js': 3, 'b.js': 7, 'c.js': 3, 'd.js': 2, 'e.js': 1 },
      2).shards, expected);
  });

  it('settles equal weights by name, compared by code unit and never by locale', () => {
    // A locale puts `a` before `B`; by code point the full-width tilde comes before the emoji.
    assert.deepEqual(dealTests(['a.js', 'c.js', 'B.js'], {}, 3).shards,
      [['B.js'], ['a.js'], ['c.js']]);
    assert.deepEqual(dealTests(['\uff5e.js', '\u{1f600}.js'], {}, 2).shards,
      [['\u{1f600}.js'], ['\uff5e.js']]);
  });

  it('sorts each shard\'s files and the absent ones by name, by code unit', () => {
    const { shards, absent } = dealTests(['b.js', 'a/z.js', 'a.js', 'C.js'],
      { 'b.js': 9, 'y.js': 5, 'Z.js': 90, 'x/y.js': 1 }, 1);
    assert.deepEqual(shards, [['C.js', 'a.js', 'a/z.js', 'b.js']]);
    assert.deepEqual(absent, ['Z.js', 'x/y.js', 'y.js']);
  });

  it('ignores a listed file that does not exist: the deal is the one without it', () => {
    const files = ['a.js', 'b.js', 'c.js', 'd.js'];
    const weights = { 'd.js': 9, 'c.js': 4 };
    const expected = [['d.js'], ['a.js', 'b.js', 'c.js']];
    assert.deepEqual(dealTests(files, weights, 2), { shards: expected, absent: [] });
    assert.deepEqual(dealTests(files, { 'gone.js': 50, ...weights }, 2),
      { shards: expected, absent: ['gone.js'] });
  });

  it('gives the same deal whatever the order of the files and of the list', () => {
    const files = ['a.js', 'b.js', 'c.js', 'd.js', 'e.js', 'f.js'];
    const entries: [string, number][] = [['a.js', 5], ['c.js', 5], ['d.js', 12], ['f.js', 4]];
    const deal = dealTests(files, Object.fromEntries(entries), 3);
    assert.deepEqual(deal.shards, [['d.js'], ['a.js', 'f.js'], ['b.js', 'c.js', 'e.js']]);
    const given = Object.freeze([...files].reverse());
    assert.deepEqual(dealTests(given, Object.fromEntries([...entries].reverse()), 3), deal);
    assert.deepEqual(given, [...files].reverse(), 'the list given is not changed');
  });

  it('puts every file in exactly one shard, whatever the list says', () => {
    const files = Array.from({ length: 40 }, (_, at) => `f${String(at)}.js`);
    const lists: Record<string, number>[] = [{}, { 'f7.js': 100_000 },
      Object.fromEntries(files.map((name, at) => [name, 1 + (at * 7) % 11])),
      { 'gone.js': 1, 'f0.js': 2, 'f39.js': 900 }];
    for (const weights of lists) {
      for (const shards of [1, 2, 3, 7]) {
        const deal = dealTests(files, weights, shards);
        assert.equal(deal.shards.length, shards);
        assert.ok(deal.shards.every((one) => one.length > 0), 'no empty shard');
        assert.deepEqual(byCodeUnit(deal.shards.flat()), byCodeUnit(files));
      }
    }
  });

  it('refuses no file, a shard with none, and a file given twice', () => {
    assert.throws(() => dealTests([], {}, 3), /\S/);
    assert.throws(() => dealTests([], { 'a.js': 4 }, 1), /\S/);
    assert.throws(() => dealTests(['a.js', 'b.js'], {}, 3), /\S/);
    assert.throws(() => dealTests(['a.js', 'b.js', 'c.js', 'a.js'], {}, 3), /a\.js/);
  });

  it('refuses a weight that is not a positive whole number, its file present or not', () => {
    const files = ['a.js', 'b.js', 'c.js'];
    for (const weight of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      for (const name of ['b.js', 'gone.js']) {
        assert.throws(() => dealTests(files, { [name]: weight }, 3),
          (error) => error instanceof Error && error.message.includes(name),
          `${name}: ${String(weight)}`);
      }
    }
  });
});

/** The body of a test file, after the line that records its run. */
type Tree = Record<string, string>;
const PASSES = '';
const FAILS = 'require("node:test").it("is red", () => { throw new Error("red"); });';
/** Ends the `node --test` that runs the file. */
const KILLS = 'process.kill(process.ppid, "SIGKILL");';

interface Run { code: number | null; stdout: string; stderr: string; ran: string[] }

/** Makes the tree's files under `dist/tests`, each recording its own run, for `use` alone. */
function withTree(tree: Tree, use: (dir: string) => void): void {
  const dir = mkdtempSync(join(tmpdir(), 'test-shard-'));
  try {
    for (const [name, body] of Object.entries(tree)) {
      const file = join(dir, 'dist', 'tests', name);
      mkdirSync(dirname(file), { recursive: true });
      const record = `require("node:fs").appendFileSync(${JSON.stringify(join(dir, 'ran'))}, `
        + `${JSON.stringify(`${name}\n`)});`;
      writeFileSync(file, `${record}\n${body}\n`);
    }
    use(dir);
  } finally {
    // Retried: a test whose `node --test` was killed may still be writing.
    rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
  }
}

/**
 * The environment a run starts with. This file's own process holds NODE_TEST_CONTEXT, and the
 * CI's job SHARD: both are taken out, then set only as the case says.
 */
function environment(shard: string | undefined, context: boolean): NodeJS.ProcessEnv {
  const env = { ...process.env };
  delete env['NODE_TEST_CONTEXT'];
  delete env['SHARD'];
  if (shard !== undefined) env['SHARD'] = shard;
  if (context) env['NODE_TEST_CONTEXT'] = 'child-v8';
  return env;
}

/** Starts Node.js in `from`; `ran` is the tree's files that ran in this start, sorted. */
function start(dir: string, args: string[], env: NodeJS.ProcessEnv, from = dir): Run {
  const log = join(dir, 'ran');
  rmSync(log, { force: true });
  const { status, stdout, stderr } = spawnSync(process.execPath, args,
    { cwd: from, env, encoding: 'utf8', timeout: 60_000 });
  const ran = existsSync(log) ? readFileSync(log, 'utf8').trim().split('\n') : [];
  return { code: status, stdout, stderr, ran: byCodeUnit(ran) };
}

interface Options {
  weights?: Record<string, number>;
  /** NODE_TEST_CONTEXT set in the environment the command starts with. */
  context?: boolean;
  /** Added to the `env` given to runTestShard, not to the process that calls it. */
  env?: Record<string, string>;
  /** In place of the calling process's `process.execPath`. */
  execPath?: string;
  /** The directory of the calling process, when not the tree. */
  from?: string;
  /** The length of one more variable of the `env` given, made by the calling process. */
  huge?: number;
}

const CALL = `const { dir, module, weights, env, execPath, huge } = JSON.parse(process.argv[1]);
if (huge !== undefined) env.HUGE = 'x'.repeat(huge);
if (execPath !== undefined) process.execPath = execPath;
require(module).runTestShard({ cwd: dir, env: { ...process.env, ...env }, weights })
  .then((code) => { process.exitCode = code; });`;

/** runTestShard in a process of its own, its exit code the one it resolves to. */
function runShard(dir: string, shard: string | undefined, options: Options = {}): Run {
  const { weights = {}, context = false, env = {}, execPath, from, huge } = options;
  const request = JSON.stringify({ dir, module: MODULE, weights, env, execPath, huge });
  return start(dir, ['-e', CALL, request], environment(shard, context), from);
}

/** What a run printed: the lines before the header, the header, and the files it names. */
function printed(run: Run): { before: string[]; header: string; files: string[] } {
  const lines = run.stdout.split('\n');
  const at = lines.findIndex((line) => /^test-shard: shard \d+ of \d+, \d+ files$/.test(line));
  assert.ok(at >= 0, `the header in ${JSON.stringify(run.stdout)}`);
  const header = lines[at] ?? '';
  const count = Number(/(\d+) files$/.exec(header)?.[1]);
  return { before: lines.slice(0, at), header, files: lines.slice(at + 1, at + 1 + count) };
}

/** An error of the command's own: a message, the exit code 1, and no test started. */
function refused(run: Run, what: string): void {
  assert.equal(run.code, 1, `${what}: ${run.stderr}`);
  assert.match(run.stderr, /^test-shard: \S/m, what);
  assert.deepEqual(run.ran, [], `${what}: no test started`);
}

const SIX: Tree = { 'a.test.js': PASSES, 'b.test.js': PASSES, 'c.test.js': PASSES,
  'd.test.js': PASSES, 'nested/deep/e.test.js': PASSES, 'nested/f.test.js': PASSES };

describe('the run of one shard (task-138)', () => {
  it('runs every test file found, at any depth, in exactly one of the three shards', () => {
    const others = { 'support/helper.js': PASSES, 'g.test.js.map': '', 'g.test.ts': '',
      'test.js': PASSES };
    withTree({ ...SIX, ...others }, (dir) => {
      for (const context of [false, true]) {
        const runs = SHARD_NAMES.map((shard) => runShard(dir, shard,
          { context, weights: { 'a.test.js': 40, 'gone.test.js': 90 } }));
        for (const run of runs) {
          assert.equal(run.code, 0, run.stderr);
          assert.deepEqual(run.ran.map((name) => `dist/tests/${name}`), printed(run).files,
            'the files run are the ones printed');
        }
        assert.deepEqual(byCodeUnit(runs.flatMap((run) => run.ran)), byCodeUnit(Object.keys(SIX)));
      }
    });
  });

  it('deals by the list, a nested file by its path, and prints the shard before its tests', () => {
    const says = (name: string): string => `console.log("the output of ${name}");`;
    withTree({ ...SIX, 'b.test.js': says('b'), 'd.test.js': says('d') }, (dir) => {
      const weights = { 'nested/f.test.js': 50 };
      const shards = [['nested/f.test.js'], ['a.test.js', 'c.test.js', 'nested/deep/e.test.js'],
        ['b.test.js', 'd.test.js']];
      shards.forEach((files, at) => {
        const run = runShard(dir, String(at + 1), { weights });
        assert.equal(run.code, 0, run.stderr);
        assert.deepEqual(printed(run), { before: [],
          header: `test-shard: shard ${String(at + 1)} of 3, ${String(files.length)} files`,
          files: files.map((name) => `dist/tests/${name}`) });
        assert.deepEqual(run.ran, files);
        if (at !== 2) return;
        const output = run.stdout.indexOf('the output of ');
        assert.ok(output > run.stdout.indexOf('dist/tests/d.test.js'),
          'the tests\' output is inherited, after the list');
      });
    });
  });

  it('prints a notice, before the header, for a listed file that does not exist', () => {
    withTree(SIX, (dir) => {
      const run = runShard(dir, '1', { weights: { 'gone.test.js': 70 } });
      assert.equal(run.code, 0, run.stderr);
      const { before, files } = printed(run);
      assert.equal(before.length, 1, before.join('\n'));
      assert.match(before[0] ?? '', /gone\.test\.js/);
      assert.deepEqual(files, ['dist/tests/a.test.js', 'dist/tests/d.test.js']);
    });
  });

  it('gives the tests the directory and the environment it is given', () => {
    const body = 'require("node:fs").writeFileSync("seen", process.env.GIVEN ?? "nothing");';
    withTree({ ...SIX, 'a.test.js': body }, (dir) => {
      assert.equal(runShard(dir, '1', { env: { GIVEN: 'a value' } }).code, 0);
      assert.ok(existsSync(join(dir, 'seen')), 'the file ran in the tree');
      assert.equal(readFileSync(join(dir, 'seen'), 'utf8'), 'a value');
    });
  });

  it('exits non-zero on a failing test file, NODE_TEST_CONTEXT set or not', () => {
    withTree({ ...SIX, 'b.test.js': FAILS }, (dir) => {
      for (const context of [false, true]) {
        const red = runShard(dir, '2', { context });
        assert.deepEqual(red.ran, ['b.test.js', 'nested/deep/e.test.js']);
        assert.equal(red.code, 1, `the variable set: ${String(context)}`);
        const green = runShard(dir, '1', { context });
        assert.deepEqual(green.ran, ['a.test.js', 'd.test.js']);
        assert.equal(green.code, 0, 'another shard is not red');
      }
    });
  });

  it('gives the code `node --test` ends with, and 1 when a signal ends it', () => {
    withTree({ ...SIX, 'a.test.js': KILLS }, (dir) => {
      // Node.js refuses the option before any test, and exits 9.
      const other = runShard(dir, '2', { env: { NODE_OPTIONS: '--no-such-option' } });
      assert.equal(other.code, 9, other.stderr);
      const killed = runShard(dir, '1');
      assert.ok(killed.ran.includes('a.test.js'), 'the file that ends it ran');
      assert.equal(killed.code, 1);
    });
  });

  it('exits 1, with a message, when `node --test` cannot start', () => {
    withTree(SIX, (dir) => {
      refused(runShard(dir, '1', { execPath: join(dir, 'no-such-node') }), 'no such program');
    });
  });

  it('exits 1, with a message and no raw stack, when the spawn itself throws', () => {
    withTree(SIX, (dir) => {
      // A variable of 4 MiB is over the system's bound: E2BIG, which spawn throws, not emits.
      const run = runShard(dir, '1', { huge: 4 * 1024 * 1024 });
      refused(run, 'an environment too long');
      assert.doesNotMatch(run.stderr, /^\s+at /m, 'no stack');
    });
  });

  it('refuses a NODE_OPTIONS holding an option of the test runner', () => {
    // Most of them leave tests out with an exit of 0. Node.js reads `_` as `-`, and quotes.
    withTree({ ...SIX, 'a.test.js': FAILS }, (dir) => {
      for (const option of ['--test-name-pattern=zzz', '--test-skip-pattern=red', '--test-only',
        '--test-shard=1/9', '--experimental-test-coverage', '--test_name_pattern=zzz',
        '--test-name-pattern zzz', '"--test-skip-pattern=red"',
        '--max-old-space-size=512 --test-only']) {
        const run = runShard(dir, '1', { env: { NODE_OPTIONS: option } });
        refused(run, option);
        assert.match(run.stderr, /^test-shard: .*NODE_OPTIONS/m, option);
      }
    });
  });

  // Already green before the refusal of the test runner's options.
  it('runs the files with a NODE_OPTIONS that holds none of them', () => {
    withTree(SIX, (dir) => {
      const run = runShard(dir, '1', { env: { NODE_OPTIONS: '--max-old-space-size=512' } });
      assert.equal(run.code, 0, run.stderr);
      assert.deepEqual(run.ran, ['a.test.js', 'd.test.js']);
    });
  });

  // Already green: the command reads the directory it is given, not its process's.
  it('runs the files of the directory given when it starts in another', () => {
    withTree(SIX, (dir) => {
      withTree({ ...SIX, 'a.test.js': FAILS }, (other) => {
        const run = runShard(dir, '1', { from: other });
        assert.equal(run.code, 0, run.stderr);
        assert.deepEqual(run.ran, ['a.test.js', 'd.test.js']);
        assert.ok(!existsSync(join(other, 'ran')), 'no file of the other directory ran');
      });
    });
  });

  it('refuses a SHARD missing, or not one of the three in digits alone', () => {
    withTree(SIX, (dir) => {
      for (const shard of [undefined, '', '0', '4', '-1', '+1', '1.0', '1e0', ' 1', '1 ', '0x1',
        'two', '1,2']) {
        refused(runShard(dir, shard), `SHARD ${JSON.stringify(shard)}`);
      }
    });
  });

  it('refuses no test file at all, and too few for the shards, whichever shard is run', () => {
    withTree({ 'support/helper.js': PASSES }, (dir) => {
      refused(runShard(dir, '1'), 'no test file');
      rmSync(join(dir, 'dist'), { recursive: true });
      refused(runShard(dir, '1'), 'no dist/tests');
    });
    withTree({ 'a.test.js': PASSES, 'b.test.js': PASSES }, (dir) => {
      for (const shard of SHARD_NAMES) refused(runShard(dir, shard), `shard ${shard} of two files`);
    });
  });

  it('refuses a weight that is not a positive whole number, its file present or not', () => {
    withTree(SIX, (dir) => {
      for (const weights of [{ 'a.test.js': 0 }, { 'a.test.js': 2.5 }, { 'gone.test.js': -3 }]) {
        refused(runShard(dir, '2', { weights }), JSON.stringify(weights));
      }
    });
  });

  it('never skips a file in silence when its name reads as a pattern', () => {
    // `node --test` reads its arguments as globs: `p[1]` matches `p1`, not itself, and the other
    // files of the shard keep the exit at 0. Running the file or refusing it are both right.
    withTree({ ...SIX, 'p[1].test.js': PASSES }, (dir) => {
      const runs = SHARD_NAMES.map((shard) => runShard(dir, shard));
      assert.ok(runs.some((run) => run.ran.includes('p[1].test.js'))
        || runs.some((run) => run.code !== 0), 'the file ran, or a shard is red');
    });
  });

  // Already green: the command refuses every name `node --test` could read as a pattern.
  it('refuses a test file whose name reads as a pattern', () => {
    for (const name of ['p[1].test.js', 'p{1,2}.test.js', 'p*.test.js']) {
      withTree({ ...SIX, [name]: PASSES }, (dir) => {
        const run = runShard(dir, '1');
        refused(run, name);
        assert.ok(run.stderr.includes(name), run.stderr);
      });
    }
  });
});

describe('the command of npm run test:shard (task-138)', () => {
  it('runs the shard of the directory it starts in, NODE_TEST_CONTEXT set or not', () => {
    withTree(SIX, (dir) => {
      for (const context of [false, true]) {
        const runs = SHARD_NAMES.map((shard) => start(dir, [CLI], environment(shard, context)));
        assert.deepEqual(runs.map((run) => run.code), [0, 0, 0]);
        assert.deepEqual(byCodeUnit(runs.flatMap((run) => run.ran)), byCodeUnit(Object.keys(SIX)));
      }
    });
  });

  it('exits non-zero on a failing test file, NODE_TEST_CONTEXT set or not', () => {
    withTree({ ...SIX, 'a.test.js': FAILS }, (dir) => {
      for (const context of [false, true]) {
        const run = start(dir, [CLI], environment('1', context));
        assert.ok(run.ran.includes('a.test.js'), 'the failing file ran');
        assert.equal(run.code, 1, `the variable set: ${String(context)}`);
      }
    });
  });

  it('exits 1 without a SHARD', () => {
    withTree(SIX, (dir) => {
      refused(start(dir, [CLI], environment(undefined, false)), 'no SHARD');
    });
  });
});

describe('the list of weights (task-138)', () => {
  /** The files task-136 brings, not all of them here before its merge. */
  const TO_COME = /^(pull-request-conversation-|fake-agent|fake-forge-conversation)/;

  it('names 31 test files, each with a positive whole number of seconds', () => {
    const entries = Object.entries(TEST_WEIGHTS);
    assert.equal(entries.length, 31);
    for (const [name, seconds] of entries) {
      assert.ok(Number.isSafeInteger(seconds) && seconds > 0, `${name}: ${String(seconds)}`);
      assert.match(name, /^[^\\]+\.test\.js$/, 'a path under dist/tests, with `/`');
      if (TO_COME.test(name)) continue;
      const source = join(REPO_ROOT, 'tests', name.replace(/\.js$/, '.ts'));
      assert.ok(existsSync(source), `tests/${name.replace(/\.js$/, '.ts')} exists`);
    }
  });

  it('deals this repository\'s built test files, each to one of three shards', () => {
    const built = readdirSync(join(REPO_ROOT, 'dist', 'tests'), { recursive: true,
      encoding: 'utf8' }).filter((name) => name.endsWith('.test.js'))
      .map((name) => name.split(sep).join('/'));
    assert.ok(built.includes('test-shard.test.js'), 'this file among them');
    const { shards } = dealTests(built, TEST_WEIGHTS, 3);
    assert.deepEqual(byCodeUnit(shards.flat()), byCodeUnit(built));
  });
});
