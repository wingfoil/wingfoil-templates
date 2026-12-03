// task-115 (plan-094, dl-055 Q4): `npm run migrate:states`, the Memory elements moved to the packs'
// machines. Each test builds a throw-away git repository under the system's temporary directory.
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { chmodSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import { BUG_TARGETS, runMigrateStates } from '../src/migrate-states';
import { TestRepo, withRepo } from './support/git-repo';
import { REPO_ROOT } from './support/paths';

const CLI = join(REPO_ROOT, 'dist', 'src', 'migrate-states-cli.js');

const MEMORY = [
  'types:',
  '  adr:',
  '    path: docs/memory/adr/{id}.md',
  '  bug:',
  '    path: docs/memory/bug/{id}.md',
  '  decision-log:',
  '    path: docs/memory/decision-log/{id}.md',
  '  task:',
  '    path: docs/memory/task/{id}.md',
  '',
].join('\n');

const DIR: Record<string, string> = {
  dl: 'docs/memory/decision-log', adr: 'docs/memory/adr', bug: 'docs/memory/bug',
};

/** The path of an element named `<prefix>-<n>-a`. */
function pathOf(id: string): string {
  const prefix = id.split('-')[0] ?? '';
  return `${DIR[prefix] ?? ''}/${id}-a.md`;
}

function element(id: string, status: string): string {
  const type = id.startsWith('dl-') ? 'decision-log' : id.split('-')[0] ?? '';
  return [
    '---', `id: ${id}-a`, `type: ${type}`, 'title: "x"', `status: ${status}`, '---', '',
    '## Context', '', 'status: approved, a body line that stays', '',
  ].join('\n');
}

/** A repository with memory.yaml and the elements `{ id: status }`, committed. */
function setup(repo: TestRepo, states: Record<string, string>, memory = MEMORY): void {
  repo.write('.wingfoil/memory.yaml', memory);
  for (const [id, status] of Object.entries(states)) repo.write(pathOf(id), element(id, status));
  repo.commitAll('setup');
}

function run(repo: TestRepo, argv: string[] = []): { code: number; lines: string[] } {
  return runMigrateStates(argv, { cwd: repo.dir });
}

function read(repo: TestRepo, path: string): string {
  return readFileSync(join(repo.dir, path), 'utf8');
}

function snapshot(repo: TestRepo): string {
  return repo.git(['status', '--porcelain', '--untracked-files=all'])
    + repo.git(['diff', 'HEAD']);
}

const SUMMARY = (n: number): string => `migrate:states: ${n} refusal(s), nothing written`;

describe('migrate:states usage', () => {
  for (const argv of [['--bogus'], ['--type', 'task'], ['--type', 'adr', '--type', 'bug'],
    ['extra'], ['--type'], ['--apply', '--apply']]) {
    it(`exits 3 on ${argv.join(' ')}`, () => {
      withRepo((repo) => {
        setup(repo, {});
        const result = run(repo, argv);
        assert.equal(result.code, 3);
        assert.equal(result.lines.length, 1);
        assert.match(result.lines[0] ?? '', /^migrate:states: /);
      });
    });
  }

  it('runs as npm run migrate:states does: stdout on 0 and 1, stderr on 2 and 3', () => {
    withRepo((repo) => {
      setup(repo, { 'dl-001': 'approved' });
      const spawn = (args: string[]) => spawnSync(process.execPath, [CLI, ...args],
        { cwd: repo.dir, encoding: 'utf8', env: repo.env });
      const dry = spawn([]);
      assert.equal(dry.status, 0, dry.stderr);
      assert.match(dry.stdout, /dl-001-a\.md: approved → ready\n/);
      assert.equal(dry.stderr, '');
      const usage = spawn(['--bogus']);
      assert.equal(usage.status, 3);
      assert.equal(usage.stdout, '');
      assert.equal(usage.stderr.trim().split('\n').length, 1);
      repo.write(pathOf('dl-002'), element('dl-002', 'done'));
      repo.commitAll('a refusal');
      const refused = spawn([]);
      assert.equal(refused.status, 1);
      assert.equal(refused.stderr, '');
      assert.match(refused.stdout, /done has no target/);
    });
  });
});

describe('migrate:states dry run', () => {
  it('maps each type and lists the changes, then a count per type', () => {
    withRepo((repo) => {
      setup(repo, {
        'dl-001': 'approved', 'dl-002': 'pending', 'adr-001': 'approved', 'bug-001': 'approved',
      });
      assert.deepEqual(run(repo), {
        code: 0,
        lines: [
          'docs/memory/decision-log/dl-001-a.md: approved → ready',
          'docs/memory/decision-log/dl-002-a.md: pending → in-discussion',
          'docs/memory/adr/adr-001-a.md: approved → accepted',
          'docs/memory/bug/bug-001-a.md: approved → closed',
          'decision-log: 2 to change, 0 left',
          'adr: 1 to change, 0 left',
          'bug: 1 to change, 0 left',
        ],
      });
    });
  });

  it('leaves and counts the elements already in a state of the new machine', () => {
    withRepo((repo) => {
      setup(repo, {
        'dl-001': 'ready', 'dl-002': 'draft', 'dl-003': 'in-discussion',
        'adr-001': 'pending', 'adr-002': 'superseded', 'adr-003': 'draft', 'adr-004': 'accepted',
        'bug-001': 'closed', 'bug-002': 'draft', 'bug-003': 'open',
      });
      assert.deepEqual(run(repo), {
        code: 0,
        lines: ['decision-log: 0 to change, 3 left', 'adr: 0 to change, 4 left',
          'bug: 0 to change, 3 left'],
      });
    });
  });

  it('limits the output to the type --type names', () => {
    withRepo((repo) => {
      setup(repo, { 'dl-001': 'approved', 'adr-001': 'approved', 'bug-001': 'approved' });
      assert.deepEqual(run(repo, ['--type', 'adr']), {
        code: 0,
        lines: ['docs/memory/adr/adr-001-a.md: approved → accepted', 'adr: 1 to change, 0 left'],
      });
    });
  });

  it('leaves the tree unchanged', () => {
    withRepo((repo) => {
      setup(repo, { 'dl-001': 'approved', 'adr-001': 'approved', 'bug-001': 'approved' });
      const before = snapshot(repo);
      assert.equal(run(repo).code, 0);
      assert.equal(snapshot(repo), before);
      assert.equal(before, '');
    });
  });
});

describe('migrate:states refusals', () => {
  it('refuses a state with no target, sorted, before anything is written', () => {
    withRepo((repo) => {
      setup(repo, { 'dl-001': 'done', 'adr-001': 'deprecated', 'bug-001': 'approved' });
      assert.deepEqual(run(repo, ['--apply']), {
        code: 1,
        lines: [
          "docs/memory/adr/adr-001-a.md: deprecated has no target in adr's machine",
          "docs/memory/decision-log/dl-001-a.md: done has no target in decision-log's machine",
          SUMMARY(2),
        ],
      });
      assert.equal(snapshot(repo), '');
    });
  });

  it('refuses a bug not in the list, whatever its state', () => {
    withRepo((repo) => {
      setup(repo, { 'bug-018': 'approved', 'bug-019': 'draft' });
      assert.deepEqual(run(repo), {
        code: 1,
        lines: [
          'docs/memory/bug/bug-018-a.md: bug-018 is not in the bug list',
          'docs/memory/bug/bug-019-a.md: bug-019 is not in the bug list',
          SUMMARY(2),
        ],
      });
    });
  });

  it('refuses a file with no status line, two, or one only in the body', () => {
    withRepo((repo) => {
      setup(repo, {});
      repo.write(pathOf('dl-001'), '---\nid: dl-001-a\ntitle: x\n---\n\nstatus: approved\n');
      repo.write(pathOf('dl-002'), '---\nid: dl-002-a\nstatus: approved\nstatus: ready\n---\n');
      repo.write(pathOf('dl-003'), 'status: approved\n');
      repo.write(pathOf('dl-004'), '---\nid: dl-004-a\nstatus: [approved]\n---\n');
      repo.commitAll('shapes');
      const result = run(repo);
      assert.equal(result.code, 1);
      assert.deepEqual(result.lines, [
        ...['dl-001', 'dl-002', 'dl-003', 'dl-004'].map((id) =>
          `${pathOf(id)}: no single plain status line`),
        SUMMARY(4),
      ]);
    });
  });

  it('refuses a file that is not valid UTF-8, nothing written', () => {
    withRepo((repo) => {
      setup(repo, { 'dl-002': 'approved' });
      repo.write(pathOf('dl-001'), Buffer.concat([Buffer.from('---\nstatus: approved\n---\ncaf'),
        Buffer.from([0xe9]), Buffer.from('\n')]));
      repo.commitAll('latin-1');
      assert.deepEqual(run(repo, ['--apply']), {
        code: 1, lines: [`${pathOf('dl-001')}: not valid UTF-8`, SUMMARY(1)],
      });
      assert.equal(snapshot(repo), '');
    });
  });

  it('ignores the refusals of a type --type does not name', () => {
    withRepo((repo) => {
      setup(repo, { 'dl-001': 'done', 'adr-001': 'approved' });
      assert.equal(run(repo, ['--type', 'adr']).code, 0);
      assert.equal(run(repo, ['--type', 'decision-log']).code, 1);
    });
  });
});

describe('migrate:states --apply', () => {
  it('changes only the status value: quotes, a comment, CRLF, the body kept', () => {
    withRepo((repo) => {
      setup(repo, {});
      const crlf = '---\r\nid: dl-001-a\r\nstatus: "approved"  # the old machine\r\n---\r\n\r\n'
        + 'status: approved\r\n';
      const bare = "---\nid: adr-001-a\nstatus: 'approved'\n---\nstatus: approved";
      repo.write(pathOf('dl-001'), crlf);
      repo.write(pathOf('adr-001'), bare);
      repo.write(pathOf('bug-001'), element('bug-001', 'approved'));
      repo.commitAll('shapes');
      assert.deepEqual(run(repo, ['--apply']), {
        code: 0,
        lines: [
          'docs/memory/decision-log/dl-001-a.md: approved → ready',
          'docs/memory/adr/adr-001-a.md: approved → accepted',
          'docs/memory/bug/bug-001-a.md: approved → closed',
          'decision-log: 1 to change, 0 left',
          'adr: 1 to change, 0 left',
          'bug: 1 to change, 0 left',
          'migrate:states: 3 written',
        ],
      });
      assert.equal(read(repo, pathOf('dl-001')), crlf.replace('"approved"', '"ready"'));
      assert.equal(read(repo, pathOf('adr-001')), bare.replace("'approved'", "'accepted'"));
      assert.equal(read(repo, pathOf('bug-001')),
        element('bug-001', 'approved').replace('status: approved\n---', 'status: closed\n---'));
    });
  });

  it('writes only the type --type names', () => {
    withRepo((repo) => {
      setup(repo, { 'dl-001': 'approved', 'bug-001': 'approved' });
      assert.equal(run(repo, ['--apply', '--type', 'bug']).code, 0);
      assert.equal(read(repo, pathOf('dl-001')), element('dl-001', 'approved'));
      assert.match(read(repo, pathOf('bug-001')), /^status: closed$/m);
    });
  });

  it('refuses a dirty working tree, nothing written', () => {
    withRepo((repo) => {
      setup(repo, { 'dl-001': 'approved' });
      repo.write('stray.txt', 'x\n');
      const result = run(repo, ['--apply']);
      assert.equal(result.code, 1);
      assert.equal(result.lines.at(-1), 'migrate:states: the working tree is not clean');
      assert.ok(result.lines.includes('?? stray.txt'));
      assert.equal(read(repo, pathOf('dl-001')), element('dl-001', 'approved'));
    });
  });

  it('exits 2 on a write error, naming the path', {
    skip: process.getuid?.() === 0 ? 'root writes a read-only file' : false,
  }, () => {
    withRepo((repo) => {
      setup(repo, { 'dl-001': 'approved' });
      chmodSync(join(repo.dir, pathOf('dl-001')), 0o444);
      const result = run(repo, ['--apply']);
      assert.equal(result.code, 2);
      assert.equal(result.lines.length, 1);
      assert.match(result.lines[0] ?? '', /dl-001-a\.md/);
    });
  });

  it('changes nothing on a second run', () => {
    withRepo((repo) => {
      setup(repo, { 'dl-001': 'approved', 'adr-001': 'approved', 'bug-001': 'approved' });
      assert.equal(run(repo, ['--apply']).code, 0);
      repo.commitAll('migrated');
      assert.deepEqual(run(repo, ['--apply']), {
        code: 0,
        lines: ['decision-log: 0 to change, 1 left', 'adr: 0 to change, 1 left',
          'bug: 0 to change, 1 left', 'migrate:states: 0 written'],
      });
    });
  });
});

describe('migrate:states and memory.yaml', () => {
  it('refuses a path of another shape, unless its type is not selected', () => {
    withRepo((repo) => {
      setup(repo, { 'bug-001': 'approved' },
        MEMORY.replace('docs/memory/adr/{id}.md', 'docs/memory/adr/{id}/index.md'));
      assert.deepEqual(run(repo), {
        code: 1,
        lines: ['memory.yaml: types.adr.path docs/memory/adr/{id}/index.md is not <dir>/{id}.md',
          SUMMARY(1)],
      });
      assert.equal(run(repo, ['--type', 'bug']).code, 0);
    });
  });

  it('refuses a type memory.yaml does not declare', () => {
    withRepo((repo) => {
      setup(repo, {}, MEMORY.replace('  adr:\n    path: docs/memory/adr/{id}.md\n', ''));
      assert.deepEqual(run(repo, ['--type', 'adr']), {
        code: 1, lines: ['memory.yaml: types.adr.path missing', SUMMARY(1)],
      });
    });
  });

  it('counts nothing in a missing directory', () => {
    withRepo((repo) => {
      setup(repo, { 'dl-001': 'ready' });
      assert.deepEqual(run(repo), {
        code: 0,
        lines: ['decision-log: 0 to change, 1 left', 'adr: 0 to change, 0 left',
          'bug: 0 to change, 0 left'],
      });
    });
  });

  it('exits 2 without memory.yaml', () => {
    withRepo((repo) => {
      repo.write('README.md', 'x\n');
      repo.commitAll('no memory.yaml');
      const result = run(repo);
      assert.equal(result.code, 2);
      assert.equal(result.lines.length, 1);
      assert.match(result.lines[0] ?? '', /memory\.yaml/);
    });
  });

  it('refuses a path climbing out of its folder', () => {
    withRepo((repo) => {
      setup(repo, {}, MEMORY.replace('docs/memory/adr/{id}.md', 'docs/../../x/{id}.md'));
      assert.deepEqual(run(repo, ['--type', 'adr']), {
        code: 1,
        lines: ['memory.yaml: types.adr.path docs/../../x/{id}.md is not <dir>/{id}.md',
          SUMMARY(1)],
      });
    });
  });

  it('refuses an id differing from the file name, accepts a missing one', () => {
    withRepo((repo) => {
      setup(repo, {});
      repo.write(pathOf('dl-001'), '---\nid: dl-009-b\nstatus: approved\n---\n');
      repo.write(pathOf('dl-002'), '---\nstatus: approved\n---\n');
      repo.write(pathOf('dl-003'), '---\nid: dl-003-a\nid: dl-003-a\nstatus: approved\n---\n');
      repo.commitAll('ids');
      assert.deepEqual(run(repo), {
        code: 1,
        lines: [`${pathOf('dl-001')}: id dl-009-b differs from the file name`,
          `${pathOf('dl-003')}: more than one id line`, SUMMARY(2)],
      });
    });
  });
});

describe('migrate:states bug list', () => {
  it('names a closed target and its fixer for each of bug-001 … bug-017, each a file', () => {
    const files = readdirSync(join(REPO_ROOT, 'docs', 'memory', 'bug'))
      .filter((name) => name.endsWith('.md'));
    const firstSeventeen = Array.from({ length: 17 },
      (_, i) => `bug-${String(i + 1).padStart(3, '0')}`);
    assert.deepEqual(Object.keys(BUG_TARGETS).sort(), firstSeventeen);
    for (const [bug, entry] of Object.entries(BUG_TARGETS)) {
      assert.ok(files.some((name) => name.startsWith(`${bug}-`)), `${bug} has no file`);
      assert.equal(entry.target, 'closed', bug);
    }
    // task-115 criterion 2, as ruled by the approver.
    assert.deepEqual(Object.fromEntries(Object.entries(BUG_TARGETS)
      .map(([bug, entry]) => [bug, entry.fixer])), {
      'bug-001': 'plan-018 (67b1b78, no task)', 'bug-002': 'task-026', 'bug-003': 'task-042',
      'bug-004': 'task-043', 'bug-005': 'task-054', 'bug-006': 'task-054',
      'bug-007': 'task-061, task-062', 'bug-008': 'task-061, task-062', 'bug-009': 'task-071',
      'bug-010': 'task-075', 'bug-011': 'task-108', 'bug-012': 'task-109',
      'bug-013': 'task-110', 'bug-014': 'task-108', 'bug-015': 'task-110',
      'bug-016': 'task-091', 'bug-017': 'task-113',
    });
  });
});
