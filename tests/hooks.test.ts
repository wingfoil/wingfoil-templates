// task-120 (plan-101, dl-061 R1, R2): the staged check run by git's hooks. Part one runs the built
// CLI from a real pre-commit hook of a throw-away repository, under each way of committing; part
// two runs this repository's `.githooks/check.sh` on a stub layout (a stub CLI, stub sources, a
// stub `npm`), its refusals by the files' times. This file is exempt from the path rule by its
// path; its sample path is still built from pieces.
//
// How this test reads the sources' list of `check.sh`: one line `SOURCES="<path> <path> …"`, the
// paths relative to the top of the working tree, separated by spaces, the TypeScript sources of the
// check only (`tsconfig.json` and `package-lock.json` have checks of their own). It equals the
// import closure of `src/check-texts-cli.ts` (its relative imports, followed through `src/`).
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync,
  utimesSync, writeFileSync } from 'node:fs';
import { devNull } from 'node:os';
import { delimiter, join, posix } from 'node:path';
import { describe, it } from 'node:test';

import { TestRepo, isolatedGitEnv, withRepo } from './support/git-repo';
import { REPO_ROOT } from './support/paths';

const CLI = join(REPO_ROOT, 'dist', 'src', 'check-texts-cli.js');
const HOOKS = join(REPO_ROOT, '.githooks');
const HOME = ['', 'home', 'zq-user', ''].join('/');

function long(n: number): string {
  return 'a'.repeat(n);
}

function breach(path: string, line: number, length: number): string {
  return `${path}:${line}: ${length} characters (at most 100, dl-046)`;
}

interface Run { status: number | null; output: string }

function run(command: string, args: string[], cwd: string, env: NodeJS.ProcessEnv): Run {
  const result = spawnSync(command, args, { cwd, env, encoding: 'utf8' });
  return { status: result.status, output: `${result.stdout}${result.stderr}` };
}

/** A repository whose pre-commit hook runs the built CLI, as `check.sh` will. */
function withHookedRepo(body: (repo: TestRepo, git: (args: string[], cwd?: string) => Run) =>
void): void {
  withRepo((repo) => {
    repo.write('.git/hooks/pre-commit',
      `#!/bin/sh\nexec "${process.execPath}" "${CLI}"\n`, 0o755);
    repo.write('a.md', 'x\n');
    repo.write('b.md', 'x\n');
    repo.commitAll('base');
    body(repo, (args, cwd = repo.dir) => run('git', args, cwd, repo.env));
  });
}

describe('the pre-commit hook reads what the commit records (task-120 criterion 2)', () => {
  it('commit --only -- a.md with an unrelated long line staged passes: only a.md read', () => {
    withHookedRepo((repo, git) => {
      repo.write('b.md', `x\n${long(101)}\n`);
      repo.git(['add', 'b.md']);
      repo.write('a.md', 'x\nshort\n');
      const passed = git(['commit', '--quiet', '--only', '-m', 'change', '--', 'a.md']);
      assert.equal(passed.status, 0, passed.output);
      repo.write('a.md', `x\nshort\n${long(102)}\n`);
      const refused = git(['commit', '--quiet', '--only', '-m', 'change', '--', 'a.md']);
      assert.notEqual(refused.status, 0, refused.output);
      assert.ok(refused.output.includes(breach('a.md', 3, 102)), refused.output);
      assert.ok(!refused.output.includes('b.md'), refused.output);
    });
  });

  it('commit -- a.md with a long line not added first is refused', () => {
    withHookedRepo((repo, git) => {
      const head = repo.git(['rev-parse', 'HEAD']);
      repo.write('a.md', `x\n${long(101)}\n`);
      const refused = git(['commit', '--quiet', '-m', 'change', '--', 'a.md']);
      assert.notEqual(refused.status, 0, refused.output);
      assert.ok(refused.output.includes(breach('a.md', 2, 101)), refused.output);
      assert.equal(repo.git(['rev-parse', 'HEAD']), head, 'nothing committed');
    });
  });

  it('commit -a with a long line is refused', () => {
    withHookedRepo((repo, git) => {
      repo.write('a.md', `x\n${long(101)}\n`);
      const refused = git(['commit', '--quiet', '-a', '-m', 'change']);
      assert.notEqual(refused.status, 0, refused.output);
      assert.ok(refused.output.includes(breach('a.md', 2, 101)), refused.output);
    });
  });

  it('commit -a with a local path is refused, the path not echoed', () => {
    withHookedRepo((repo, git) => {
      repo.write('a.md', `x\n${HOME}\n`);
      const refused = git(['commit', '--quiet', '-a', '-m', 'change']);
      assert.notEqual(refused.status, 0, refused.output);
      assert.ok(refused.output.includes('a.md:2:1: a local path (home-unix, dl-061)'),
        refused.output);
      assert.ok(!refused.output.includes(HOME), refused.output);
    });
  });

  it('commit --allow-empty passes', () => {
    withHookedRepo((_repo, git) => {
      const passed = git(['commit', '--quiet', '--allow-empty', '-m', 'empty']);
      assert.equal(passed.status, 0, passed.output);
      const only = git(['commit', '--quiet', '--only', '--allow-empty', '-m', 'empty']);
      assert.equal(only.status, 0, only.output);
    });
  });

  it('reads the index of a linked worktree', () => {
    withHookedRepo((repo, git) => {
      const tree = join(repo.home, 'linked');
      repo.git(['worktree', 'add', '--quiet', '-b', 'side', tree]);
      writeFileSync(join(tree, 'a.md'), `x\n${long(101)}\n`);
      git(['add', 'a.md'], tree);
      const added = git(['commit', '--quiet', '-m', 'change'], tree);
      assert.notEqual(added.status, 0, added.output);
      assert.ok(added.output.includes(breach('a.md', 2, 101)), added.output);
      git(['reset', '--quiet', 'a.md'], tree);
      const paths = git(['commit', '--quiet', '-m', 'change', '--', 'a.md'], tree);
      assert.notEqual(paths.status, 0, paths.output);
      assert.ok(paths.output.includes(breach('a.md', 2, 101)), paths.output);
      writeFileSync(join(tree, 'a.md'), 'x\nshort\n');
      writeFileSync(join(tree, 'b.md'), `x\n${long(103)}\n`);
      git(['add', 'b.md'], tree);
      const only = git(['commit', '--quiet', '--only', '-m', 'change', '--', 'a.md'], tree);
      assert.equal(only.status, 0, only.output);
    });
  });
});

/** The sources' list of `check.sh` (see the header). */
function sourcesOf(script: string): string[] {
  const line = /^SOURCES="([^"]*)"$/m.exec(script);
  assert.ok(line !== null, 'check.sh holds one SOURCES="…" line');
  return (line[1] ?? '').split(/\s+/).filter((path) => path !== '');
}

/** The relative imports of `src/check-texts-cli.ts`, followed: the files, relative to the root. */
function importClosure(): string[] {
  const seen = new Set<string>();
  const queue = ['src/check-texts-cli.ts'];
  while (queue.length > 0) {
    const file = queue.shift() ?? '';
    if (seen.has(file)) continue;
    seen.add(file);
    const text = readFileSync(join(REPO_ROOT, file), 'utf8');
    for (const match of text.matchAll(/(?:from|import)\s+'(\.{1,2}\/[^']+)'/g)) {
      queue.push(`${posix.normalize(posix.join(posix.dirname(file), match[1] ?? ''))}.ts`);
    }
  }
  return [...seen].sort();
}

const STUB_CLI = [
  'const fs = require(\'node:fs\');',
  'const args = process.argv.slice(2);',
  'const log = process.env.STUB_LOG;',
  'if (log) fs.appendFileSync(log, JSON.stringify(args) + \'\\n\');',
  'process.stdout.write(\'stub-out \' + args.join(\' \') + \'\\n\');',
  'process.stderr.write(\'stub-err\\n\');',
  'process.exitCode = Number(process.env.STUB_EXIT || \'0\');',
  '',
].join('\n');

const OLD = 1_700_000_000;
const BUILT = OLD + 100;
const NEWER = OLD + 200;

interface Layout {
  repo: TestRepo;
  sources: string[];
  npmLog: string;
  stubLog: string;
  /** Runs `.githooks/check.sh` of the layout from its `src/` folder. */
  check(args?: string[], env?: NodeJS.ProcessEnv): Run;
  touch(path: string, time: number): void;
  env(extra?: NodeJS.ProcessEnv): NodeJS.ProcessEnv;
}

/**
 * A scratch repository holding a copy of `check.sh` and the hooks, a stub CLI built after its stub
 * sources, `node_modules/`, `tsconfig.json` and `package-lock.json`; a stub `npm` first on the PATH
 * logs any call.
 */
function withLayout(body: (layout: Layout) => void): void {
  withRepo((repo) => {
    const sources = sourcesOf(readFileSync(join(HOOKS, 'check.sh'), 'utf8'));
    for (const name of ['check.sh', 'pre-commit', 'commit-msg']) {
      repo.write(`.githooks/${name}`, readFileSync(join(HOOKS, name)), 0o755);
    }
    for (const path of sources) repo.write(path, '// stub\n');
    repo.write('tsconfig.json', '{}\n');
    repo.write('package-lock.json', '{}\n');
    repo.write('node_modules/.keep', '');
    repo.write('dist/src/check-texts-cli.js', STUB_CLI);
    const touch = (path: string, time: number): void => {
      utimesSync(join(repo.dir, path), time, time);
    };
    for (const path of [...sources, 'tsconfig.json', 'package-lock.json']) touch(path, OLD);
    touch('dist/src/check-texts-cli.js', BUILT);
    const bin = join(repo.home, 'bin');
    mkdirSync(bin);
    const npmLog = join(repo.home, 'npm.log');
    const stubLog = join(repo.home, 'stub.log');
    writeFileSync(join(bin, 'npm'), '#!/bin/sh\necho "$@" >> "$NPM_LOG"\n', { mode: 0o755 });
    const env = (extra: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv => ({ ...repo.env,
      PATH: `${bin}${delimiter}${process.env['PATH'] ?? ''}`, NPM_LOG: npmLog, STUB_LOG: stubLog,
      ...extra });
    const check = (args: string[] = [], extra: NodeJS.ProcessEnv = {}): Run =>
      run(join(repo.dir, '.githooks', 'check.sh'), args, join(repo.dir, 'src'), env(extra));
    body({ repo, sources, npmLog, stubLog, check, touch, env });
    assert.ok(!existsSync(npmLog), 'check.sh never runs npm');
  });
}

/** A refusal: a non-zero exit naming `what`, the CLI not run. */
function assertRefused(layout: Layout, result: Run, what: string, not?: string): void {
  assert.notEqual(result.status, 0, result.output);
  assert.ok(result.output.includes(what), `names ${what}: ${result.output}`);
  if (not !== undefined) assert.ok(!result.output.includes(not), `not ${not}: ${result.output}`);
  assert.ok(!existsSync(layout.stubLog), 'the CLI not run');
}

/** A PATH holding every program of the current one but `node`, through symbolic links. */
function pathWithoutNode(home: string): string {
  const farm = join(home, 'no-node');
  mkdirSync(farm);
  for (const dir of (process.env['PATH'] ?? '').split(delimiter)) {
    if (dir === '') continue;
    let names: string[];
    try {
      names = readdirSync(dir);
    } catch {
      continue;
    }
    for (const name of names) {
      if (name === 'node' || name === 'nodejs' || existsSync(join(farm, name))) continue;
      try {
        symlinkSync(join(dir, name), join(farm, name));
      } catch {
        // a name already linked through a dangling entry: skipped
      }
    }
  }
  return farm;
}

describe('.githooks/check.sh (task-120 criterion 5)', () => {
  it('runs the CLI from the top of the working tree, its output and arguments passed on', () => {
    withLayout((layout) => {
      const passed = layout.check(['--message', 'm.txt']);
      assert.equal(passed.status, 0, passed.output);
      assert.ok(passed.output.includes('stub-out --message m.txt'), passed.output);
      assert.ok(passed.output.includes('stub-err'), passed.output);
      const plain = layout.check();
      assert.equal(plain.status, 0, plain.output);
      assert.deepEqual(readFileSync(layout.stubLog, 'utf8').trim().split('\n')
        .map((line) => JSON.parse(line) as unknown), [['--message', 'm.txt'], []]);
    });
  });

  it('refuses on the CLI\'s exit 1, its output passed on, and on another non-zero exit', () => {
    withLayout((layout) => {
      for (const code of ['1', '2', '3']) {
        const refused = layout.check([], { STUB_EXIT: code });
        assert.notEqual(refused.status, 0, `exit ${code}: ${refused.output}`);
        assert.ok(refused.output.includes('stub-out'), refused.output);
      }
    });
  });

  it('refuses naming node when node is not on the PATH', () => {
    withLayout((layout) => {
      const farm = pathWithoutNode(layout.repo.home);
      const refused = run(join(layout.repo.dir, '.githooks', 'check.sh'), [],
        join(layout.repo.dir, 'src'), layout.env({ PATH: farm }));
      assertRefused(layout, refused, 'node');
    });
  });

  it('refuses naming npm ci when node_modules/ is missing', () => {
    withLayout((layout) => {
      rmSync(join(layout.repo.dir, 'node_modules'), { recursive: true });
      assertRefused(layout, layout.check(), 'npm ci');
    });
  });

  it('refuses naming npm run build when the CLI is missing, and does not build it', () => {
    withLayout((layout) => {
      const cli = join(layout.repo.dir, 'dist', 'src', 'check-texts-cli.js');
      rmSync(cli);
      assertRefused(layout, layout.check(), 'npm run build', 'npm ci');
      assert.ok(!existsSync(cli), 'never builds');
    });
  });

  it('refuses naming npm ci && npm run build when package-lock.json is newer', () => {
    withLayout((layout) => {
      layout.touch('package-lock.json', NEWER);
      assertRefused(layout, layout.check(), 'npm ci && npm run build');
    });
  });

  it('refuses naming npm run build when a source or tsconfig.json is newer', () => {
    withLayout((layout) => {
      assert.ok(layout.sources.length > 0);
      for (const path of [...layout.sources, 'tsconfig.json']) {
        layout.touch(path, NEWER);
        assertRefused(layout, layout.check(), 'npm run build', 'npm ci');
        layout.touch(path, OLD);
      }
      const passed = layout.check();
      assert.equal(passed.status, 0, passed.output);
      const cli = join(layout.repo.dir, 'dist', 'src', 'check-texts-cli.js');
      assert.equal(statSync(cli).mtimeMs, BUILT * 1000, 'never builds');
    });
  });

  it('runs from pre-commit with no argument and from commit-msg with the message file', () => {
    withLayout((layout) => {
      const { repo } = layout;
      repo.git(['config', 'core.hooksPath', '.githooks']);
      const passed = run('git', ['commit', '--quiet', '--allow-empty', '-m', 'subject'], repo.dir,
        layout.env());
      assert.equal(passed.status, 0, passed.output);
      const calls = readFileSync(layout.stubLog, 'utf8').trim().split('\n')
        .map((line) => JSON.parse(line) as string[]);
      assert.equal(calls.length, 2, JSON.stringify(calls));
      assert.deepEqual(calls[0], []);
      assert.equal(calls[1]?.[0], '--message');
      assert.match(calls[1]?.[1] ?? '', /COMMIT_EDITMSG$/);
      const head = repo.git(['rev-parse', 'HEAD']);
      for (const code of ['1', '2']) {
        const refused = run('git', ['commit', '--quiet', '--allow-empty', '-m', 'again'], repo.dir,
          layout.env({ STUB_EXIT: code }));
        assert.notEqual(refused.status, 0, refused.output);
        assert.equal(repo.git(['rev-parse', 'HEAD']), head, 'nothing committed');
      }
    });
  });
});

describe('the hooks in this repository (task-120 criterion 5)', () => {
  it('commits .githooks/pre-commit, commit-msg and check.sh with mode 100755', () => {
    const names = ['.githooks/check.sh', '.githooks/commit-msg', '.githooks/pre-commit'];
    const listed = spawnSync('git', ['-C', REPO_ROOT, 'ls-files', '-s', '--', ...names],
      { env: isolatedGitEnv(devNull), encoding: 'utf8' }).stdout.trim().split('\n')
      .filter((line) => line !== '').map((line) => {
        const [meta = '', path = ''] = line.split('\t');
        return `${meta.split(' ')[0] ?? ''} ${path}`;
      }).sort();
    assert.deepEqual(listed, names.map((name) => `100755 ${name}`));
  });

  it('lists in check.sh the import closure of src/check-texts-cli.ts', () => {
    const script = readFileSync(join(HOOKS, 'check.sh'), 'utf8');
    assert.deepEqual([...sourcesOf(script)].sort(), importClosure());
  });

  it('keeps the closure free of the modules the check no longer needs (task-120 design)', () => {
    const closure = importClosure();
    assert.ok(closure.includes('src/region-markers.ts'), closure.join(' '));
    assert.ok(!closure.includes('src/output.ts'), closure.join(' '));
  });
});
