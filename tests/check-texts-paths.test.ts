// task-120 (plan-101, dl-061 R2): the path rule of `check:texts`, a local or scratch path in a line
// a diff adds to any text file and in a commit message. Each test builds a throw-away git
// repository under the system's temporary directory. This file is exempt from the rule by its path;
// its sample paths are still built from pieces, so that no whole sample is written in it.
import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync, writeFileSync } from 'node:fs';
import { devNull } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import { checkTexts } from '../src/check-texts';
import { PATH_PATTERNS, messageText, pathFindings } from '../src/check-texts-paths';
import { TestRepo, isolatedGitEnv, withRepo } from './support/git-repo';
import { REPO_ROOT } from './support/paths';

/** Builds a sample from its pieces (see the header). */
function p(...pieces: string[]): string {
  return pieces.join('');
}

const USER = p('zq', '-user');
const SLASH = '/';
const BACKSLASH = '\\';

/** One sample per pattern, the names in the Design's order. */
const SAMPLES: [string, string][] = [
  ['home-unix', p(SLASH, 'home', SLASH, USER, SLASH)],
  ['home-macos', p(SLASH, 'Users', SLASH, USER, SLASH)],
  ['home-windows', p('C:', BACKSLASH, 'Users', BACKSLASH, USER)],
  ['scratch-agent', p(SLASH, 'tmp', SLASH, 'claude-', '1000')],
  ['scratch-macos', p(SLASH, 'var', SLASH, 'folders', SLASH, 'zq', SLASH)],
  ['runtime-user', p(SLASH, 'run', SLASH, 'user', SLASH, '1000', SLASH)],
];

/** More matches, each with its pattern's name. */
const MORE: [string, string][] = [
  ['home-windows', p('C:', SLASH, 'Users', SLASH, USER)],
  ['home-windows', p('D:', BACKSLASH, 'Users', BACKSLASH, USER, BACKSLASH, 'x')],
  ['home-unix', p(SLASH, 'home', SLASH, 'a.b_c-1', SLASH, 'x')],
  ['scratch-agent', p(SLASH, 'tmp', SLASH, 'claude-', '0', SLASH, 'x')],
  ['runtime-user', p(SLASH, 'run', SLASH, 'user', SLASH, '0', SLASH)],
  // No pattern asks for a slash after the user's segment (the build review).
  ['home-unix', p(SLASH, 'home', SLASH, USER)],
  ['home-macos', p(SLASH, 'Users', SLASH, USER)],
  ['runtime-user', p(SLASH, 'run', SLASH, 'user', SLASH, '1000')],
];

/** Matches ended by punctuation or a quote: the line, the match's column and its pattern. */
const ENDED: [string, number, string][] = [
  [p('cd ', SLASH, 'home', SLASH, USER), 4, 'home-unix'],
  [p('"', SLASH, 'home', SLASH, USER, '"'), 2, 'home-unix'],
  [p('see ', SLASH, 'home', SLASH, USER, '.'), 5, 'home-unix'],
  [p('HOME=', SLASH, 'home', SLASH, USER), 6, 'home-unix'],
  [p('`', SLASH, 'home', SLASH, USER, '`'), 2, 'home-unix'],
  [p("'", SLASH, 'Users', SLASH, USER, "',"), 2, 'home-macos'],
  [p('(', SLASH, 'run', SLASH, 'user', SLASH, '1000', ')'), 2, 'runtime-user'],
];

/** Lines that name a pattern or hold the repository's redaction: none is a finding. */
const PASSING: string[] = [
  p('a bare `', SLASH, 'home', SLASH, '` in backticks'),
  p('`', SLASH, 'home', SLASH, '<name>', SLASH, '`'),
  p(SLASH, 'home', SLASH, '[^/]+', SLASH),
  p(SLASH, 'Users', SLASH, '<name>', SLASH),
  p('C:', BACKSLASH, 'Users', BACKSLASH, '<name>'),
  p(SLASH, 'var', SLASH, 'folders', SLASH, '[^/]+', SLASH),
  p(SLASH, 'run', SLASH, 'user', SLASH, '<uid>', SLASH),
  p(SLASH, 'run', SLASH, 'user', SLASH, 'abc', SLASH),
  p(SLASH, 'tmp', SLASH, 'claude-', 'x'),
  p(SLASH, 'tmp', SLASH, 'x'),
  p(SLASH, 'tmp', SLASH, 'm', SLASH, 'tree'),
  p('`', SLASH, 'home', '`'),
];

const [, HOME] = SAMPLES[0] ?? ['', ''];

function finding(path: string, line: number, column: number, name: string): string {
  return `${path}:${line}:${column}: a local path (${name}, dl-061)`;
}

function total(n: number): string {
  return `check:texts: ${n} local paths`;
}

type Result = ReturnType<typeof checkTexts>;

function assertPasses(result: Result): void {
  assert.deepEqual(result, { code: 0, out: [], err: [] });
}

/** Exit 1, the findings in any order, then the total; no sample echoed. */
function assertFindings(result: Result, lines: string[]): void {
  assert.equal(result.code, 1, JSON.stringify(result));
  assert.deepEqual(result.err, []);
  assert.equal(result.out[result.out.length - 1], total(lines.length));
  assert.deepEqual(result.out.slice(0, -1).sort(), [...lines].sort());
  assertNoEcho(result);
}

function assertNoEcho(result: Result): void {
  for (const line of [...result.out, ...result.err]) {
    assert.ok(!line.includes(USER), `no matched text echoed: ${line}`);
    for (const [, sample] of [...SAMPLES, ...MORE]) {
      assert.ok(!line.includes(sample), `no matched text echoed: ${line}`);
    }
  }
}

/** Commits `files` on top of HEAD and returns the commit. */
function commit(repo: TestRepo, files: Record<string, string | Buffer>, message = 'change'):
string {
  for (const [path, content] of Object.entries(files)) repo.write(path, content);
  return repo.commitAll(message);
}

/** The result of the lines one commit adds on top of a base commit, read with `--range`. */
function added(change: Record<string, string | Buffer>): Result {
  let result: Result | undefined;
  withRepo((repo) => {
    const a = commit(repo, { 'base.txt': 'x\n' }, 'base');
    const b = commit(repo, change);
    result = checkTexts(repo.dir, ['--range', `${a}..${b}`]);
  });
  assert.ok(result !== undefined);
  return result;
}

const SCISSORS = '# ------------------------ >8 ------------------------';
const GIT_BLOCK = [SCISSORS, '# Do not modify or remove the line above.',
  '# Everything below it will be ignored.'];

describe('the path rule, its patterns (task-120 criterion 3)', () => {
  it('has the six patterns of the Design, in its order', () => {
    assert.deepEqual(PATH_PATTERNS.map((pattern) => pattern.name), SAMPLES.map(([name]) => name));
    for (const pattern of PATH_PATTERNS) assert.ok(pattern.regex instanceof RegExp, pattern.name);
  });

  [...SAMPLES, ...MORE].forEach(([name, sample], i) => {
    it(`matches ${name} (sample ${i + 1})`, () => {
      assert.deepEqual(pathFindings(`see ${sample} here`), [{ line: 1, column: 5, name }]);
      assert.deepEqual(pathFindings(sample), [{ line: 1, column: 1, name }]);
    });
  });

  ENDED.forEach(([line, column, name], i) => {
    it(`matches ${name} ended by punctuation or a quote (line ${i + 1})`, () => {
      assert.deepEqual(pathFindings(line), [{ line: 1, column, name }]);
    });
  });

  PASSING.forEach((line, i) => {
    it(`does not match a pattern named or the redacted form (passing line ${i + 1})`, () => {
      assert.deepEqual(pathFindings(line), []);
      assert.deepEqual(pathFindings(`text ${line} text`), []);
    });
  });

  it('gives each finding its 1-based line and column', () => {
    const text = ['first', '', `  ab ${HOME}x`, 'none', `${SAMPLES[3]?.[1] ?? ''} end`, ''];
    assert.deepEqual(pathFindings(text.join('\n')), [
      { line: 3, column: 6, name: 'home-unix' },
      { line: 5, column: 1, name: 'scratch-agent' },
    ]);
  });
});

describe('the path rule on the lines a diff adds (task-120 criterion 3)', () => {
  it('reports a finding by path, line, column and name, with its total, exit 1, no echo', () => {
    assertFindings(added({ 'a.md': `title\n\n  ${HOME}x\n` }),
      [finding('a.md', 3, 3, 'home-unix')]);
  });

  it('reports each pattern', () => {
    const files = Object.fromEntries(SAMPLES.map(([name, sample]) => [`${name}.txt`,
      `x ${sample}\n`]));
    assertFindings(added(files),
      SAMPLES.map(([name]) => finding(`${name}.txt`, 1, 3, name)));
  });

  it('reads a file of any extension, a name without one too', () => {
    const names = ['a.txt', 'b.yaml', 'c.ts', 'Makefile', 'd.png', '.e', 'f.json'];
    assertFindings(added(Object.fromEntries(names.map((name) => [name, `${HOME}\n`]))),
      names.map((name) => finding(name, 1, 1, 'home-unix')));
  });

  it('reads only the lines the diff adds', () => {
    withRepo((repo) => {
      const a = commit(repo, { 'a.txt': `${HOME}\nshort\n` }, 'base');
      const b = commit(repo, { 'a.txt': `${HOME}\nshort\nmore\n` });
      assertPasses(checkTexts(repo.dir, ['--range', `${a}..${b}`]));
      const c = commit(repo, { 'a.txt': `${HOME}\nshort\nmore\nx ${HOME}\n` });
      assertFindings(checkTexts(repo.dir, ['--range', `${b}..${c}`]),
        [finding('a.txt', 4, 3, 'home-unix')]);
    });
  });

  it('skips a blob that holds a NUL byte', () => {
    assertFindings(added({ 'bin.dat': Buffer.from(`${HOME}\n\0\n`), 'a.txt': `${HOME}\n` }),
      [finding('a.txt', 1, 1, 'home-unix')]);
  });

  it('exempts the rule\'s own source and tests by path, and reads tests/fixtures/', () => {
    assertFindings(added({
      'src/check-texts-paths.ts': `// ${HOME}\n`,
      'tests/check-texts-paths.test.ts': `// ${HOME}\n`,
      'tests/hooks.test.ts': `// ${HOME}\n`,
      'tests/fixtures/x/a.md': `${HOME}\n`,
      'docs/src/check-texts-paths.ts': `${HOME}\n`,
      'tests/hooks.test.ts.orig': `${HOME}\n`,
    }), [finding('tests/fixtures/x/a.md', 1, 1, 'home-unix'),
      finding('docs/src/check-texts-paths.ts', 1, 1, 'home-unix'),
      finding('tests/hooks.test.ts.orig', 1, 1, 'home-unix')]);
  });

  it('passes a line naming a pattern and the redacted form', () => {
    assertPasses(added({ 'a.md': `${PASSING.join('\n')}\n`, 'b.ts': `${PASSING.join('\n')}\n` }));
  });

  it('reads the staged diff', () => {
    withRepo((repo) => {
      commit(repo, { 'a.txt': 'x\n' }, 'base');
      repo.write('a.txt', `x\n${HOME}\n`);
      repo.git(['add', 'a.txt']);
      assertFindings(checkTexts(repo.dir, []), [finding('a.txt', 2, 1, 'home-unix')]);
    });
  });

  it('keeps the 100-character results alongside, each with its own total', () => {
    const result = added({ 'a.md': `${'a'.repeat(101)}\n${HOME}\n` });
    assert.equal(result.code, 1);
    assert.deepEqual(result.err, []);
    assert.deepEqual([...result.out].sort(), [
      'a.md:1: 101 characters (at most 100, dl-046)',
      finding('a.md', 2, 1, 'home-unix'),
      'check:texts: 1 lines over 100 characters',
      total(1),
    ].sort());
    assertNoEcho(result);
  });

  it('keeps the 100-character results unchanged when no path is found', () => {
    assert.deepEqual(added({ 'a.md': `${'a'.repeat(101)}\n` }), { code: 1,
      out: ['a.md:1: 101 characters (at most 100, dl-046)',
        'check:texts: 1 lines over 100 characters'], err: [] });
  });
});

const EXEMPT = new Set(['src/check-texts-paths.ts', 'tests/check-texts-paths.test.ts',
  'tests/hooks.test.ts']);

describe('the path rule over this repository (task-120 criterion 3)', () => {
  it('finds nothing in any line of the files git ls-files lists, but exempt and binary ones',
    () => {
      assert.equal(PATH_PATTERNS.length, SAMPLES.length, 'the scan runs the patterns');
      const listed = execFileSync('git', ['-C', REPO_ROOT, 'ls-files', '-z'],
        { env: isolatedGitEnv(devNull), maxBuffer: 1 << 28 }).toString('utf8').split('\0')
        .filter((path) => path !== '');
      assert.ok(listed.length > 100, 'the repository\'s files');
      const findings: string[] = [];
      for (const path of listed) {
        if (EXEMPT.has(path)) continue;
        const full = join(REPO_ROOT, path);
        let stat;
        try {
          stat = lstatSync(full);
        } catch {
          continue;
        }
        if (!stat.isFile()) continue;
        const bytes = readFileSync(full);
        if (bytes.includes(0)) continue;
        for (const found of pathFindings(bytes.toString('utf8'))) {
          findings.push(`${path}:${found.line}:${found.column}: ${found.name}`);
        }
      }
      assert.deepEqual(findings, []);
    });
});

/** The result of `--message` on a file holding `text`, written beside the repository. */
function message(text: string): { file: string; result: Result } {
  let out: { file: string; result: Result } | undefined;
  withRepo((repo) => {
    commit(repo, { 'a.txt': 'x\n' }, 'base');
    const file = join(repo.home, 'COMMIT_EDITMSG');
    writeFileSync(file, text);
    out = { file, result: checkTexts(repo.dir, ['--message', file]) };
  });
  assert.ok(out !== undefined);
  return out;
}

describe('messageText, git\'s verbose block cut (task-120 criterion 4)', () => {
  const kept = ['subject', '', `body ${HOME}`, '# a comment kept', ''];

  it('cuts git\'s verbose block from its scissors line on', () => {
    const raw = [...kept, ...GIT_BLOCK, 'diff --git a/x b/x', `+${HOME}`, ''].join('\n');
    assert.deepEqual(messageText(raw).replace(/\n+$/, '').split('\n'),
      kept.join('\n').replace(/\n+$/, '').split('\n'));
  });

  it('keeps a scissors line without git\'s block, and every comment line', () => {
    for (const raw of [
      ['subject', '', SCISSORS, HOME, ''].join('\n'),
      ['subject', ...GIT_BLOCK, HOME, ''].join('\n'),
      ['subject', ...GIT_BLOCK, '', 'diff --git a/x b/x', ''].join('\n'),
      ['subject', `# ${HOME}`, ''].join('\n'),
    ]) {
      assert.equal(messageText(raw).replace(/\n+$/, ''), raw.replace(/\n+$/, ''));
    }
  });
});

describe('check:texts --message (task-120 criterion 4)', () => {
  it('reports a path in the message file by the file, line and column, exit 1', () => {
    const { file, result } = message(`subject\n\nsee ${HOME}\n`);
    assertFindings(result, [finding(file, 3, 5, 'home-unix')]);
  });

  it('reads the path rule only: a long message line passes', () => {
    assertPasses(message(`${'a'.repeat(150)}\n`).result);
  });

  it('ignores git\'s verbose block only, keeping the line numbers above it', () => {
    const block = [...GIT_BLOCK, 'diff --git a/x b/x', 'index 1..2 100644', `+${HOME}`];
    assertPasses(message(['subject', '', 'body', ...block, ''].join('\n')).result);
    const { file, result } = message(['subject', '', `x ${HOME}`, ...block, ''].join('\n'));
    assertFindings(result, [finding(file, 3, 3, 'home-unix')]);
  });

  it('refuses a path below a forged scissors line', () => {
    const forged = message(['subject', '', SCISSORS, HOME, ''].join('\n'));
    assertFindings(forged.result, [finding(forged.file, 4, 1, 'home-unix')]);
    const noDiff = message(['subject', '', ...GIT_BLOCK, HOME, ''].join('\n'));
    assertFindings(noDiff.result, [finding(noDiff.file, 6, 1, 'home-unix')]);
  });

  it('refuses a path in a comment line', () => {
    const { file, result } = message(`subject\n# ${HOME}\n`);
    assertFindings(result, [finding(file, 2, 3, 'home-unix')]);
  });

  it('reads the message git commit -v gives the editor, its diff ignored', () => {
    for (const subject of ['subject', `subject ${HOME}`]) {
      withRepo((repo) => {
        commit(repo, { 'a.txt': 'x\n' }, 'base');
        repo.write('notes.txt', `${HOME}\n`);
        repo.git(['add', 'notes.txt']);
        const captured = join(repo.home, 'captured');
        const editor = join(repo.home, 'editor.sh');
        writeFileSync(editor, ['#!/bin/sh', `{ printf '%s\\n\\nbody\\n' "$SUBJECT"; cat "$1"; } `
          + '> "$1.new" && mv "$1.new" "$1" && cp "$1" "$CAPTURED"', ''].join('\n'));
        execFileSync('git', ['commit', '--quiet', '-v'], { cwd: repo.dir, env: { ...repo.env,
          GIT_EDITOR: `sh ${editor}`, SUBJECT: subject, CAPTURED: captured } });
        const raw = readFileSync(captured, 'utf8');
        assert.ok(raw.includes(SCISSORS) && raw.includes('diff --git'), 'git\'s verbose block');
        const result = checkTexts(repo.dir, ['--message', captured]);
        if (subject === 'subject') assertPasses(result);
        else assertFindings(result, [finding(captured, 1, 9, 'home-unix')]);
      });
    }
  });
});

function commitFinding(sha: string, line: number, column: number, name = 'home-unix'): string {
  return finding(`commit ${sha.slice(0, 12)}`, line, column, name);
}

describe('check:texts, the messages of a range (task-120 criterion 4)', () => {
  it('reads the messages of --range a..b, a and the commits after b not read', () => {
    withRepo((repo) => {
      const a = commit(repo, { 'a.txt': 'x\n' }, `base ${HOME}`);
      const one = commit(repo, { 'a.txt': 'y\n' }, `one\n\nbody ${HOME}`);
      const b = commit(repo, { 'a.txt': 'z\n' }, 'two');
      commit(repo, { 'a.txt': 'w\n' }, `after ${HOME}`);
      assertFindings(checkTexts(repo.dir, ['--range', `${a}..${b}`]), [commitFinding(one, 3, 6)]);
    });
  });

  it('reads the messages of <ref>..HEAD under --base, the two-dot range', () => {
    withRepo((repo) => {
      commit(repo, { 'a.txt': 'x\n' }, 'base');
      repo.git(['checkout', '--quiet', '-b', 'feature']);
      commit(repo, { 'b.txt': 'y\n' }, 'clean');
      const mine = commit(repo, { 'c.txt': 'z\n' }, `mine ${HOME}`);
      repo.git(['checkout', '--quiet', 'main']);
      commit(repo, { 'd.txt': `${HOME}\n` }, `main after the fork ${HOME}`);
      repo.git(['checkout', '--quiet', 'feature']);
      assertFindings(checkTexts(repo.dir, ['--base', 'main']), [commitFinding(mine, 1, 6)]);
    });
  });

  it('reads a # line a commit records under --cleanup=whitespace', () => {
    withRepo((repo) => {
      const a = commit(repo, { 'a.txt': 'x\n' }, 'base');
      repo.write('a.txt', 'y\n');
      repo.git(['add', 'a.txt']);
      repo.git(['commit', '--quiet', '--cleanup=whitespace', '-m', 'subject', '-m',
        `# see ${HOME}`]);
      const b = repo.git(['rev-parse', 'HEAD']).trim();
      assert.ok(repo.git(['log', '-1', '--format=%B']).includes('# see'), 'the line recorded');
      assertFindings(checkTexts(repo.dir, ['--range', `${a}..${b}`]), [commitFinding(b, 3, 7)]);
    });
  });

  it('reports a range\'s lines and messages together', () => {
    withRepo((repo) => {
      const a = commit(repo, { 'a.txt': 'x\n' }, 'base');
      const b = commit(repo, { 'a.txt': `x\n${HOME}\n` }, `subject ${HOME}`);
      assertFindings(checkTexts(repo.dir, ['--range', `${a}..${b}`]),
        [finding('a.txt', 2, 1, 'home-unix'), commitFinding(b, 1, 9)]);
    });
  });

  it('reads no message in the staged mode', () => {
    withRepo((repo) => {
      commit(repo, { 'a.txt': 'x\n' }, `base ${HOME}`);
      repo.write('a.txt', 'x\ny\n');
      repo.git(['add', 'a.txt']);
      assertPasses(checkTexts(repo.dir, []));
    });
  });
});
