import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import {
  cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { describe, it } from 'node:test';

import { BASE_COMPOSABLE, writePack } from './support/pack-tree';
import { FIXTURES, FIXTURE_CATALOG, REPO_ROOT } from './support/paths';

const CLI = join(REPO_ROOT, 'dist', 'src', 'compose-cli.js');
const TREE = join(FIXTURES, 'compose', 'tree');
const EXPECTED = join(FIXTURES, 'compose', 'expected');
const ENTRIES = ['methodology/kanban', 'phase/inception/lean', 'blueprint/web-service',
  'team-mode/agent-first', 'stage/production'];
const PARAMS = ['--param', 'project_name=Golden', '--param', 'wip_limit=2'];

function run(args: string[]): { status: number | null; stderr: string } {
  const result = spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8' });
  return { status: result.status, stderr: result.stderr };
}

/** Every file under a directory, relative to it, in byte order. */
function filesUnder(root: string, dir = root): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory()
    ? filesUnder(root, join(dir, entry.name))
    : [relative(root, join(dir, entry.name))]))
    .sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)));
}

function withTemp(body: (dir: string) => void): void {
  const dir = mkdtempSync(join(tmpdir(), 'compose-cli-'));
  try {
    body(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe('npm run compose', () => {
  it('composes the golden tree into exactly the expected files, byte for byte', () => {
    withTemp((dir) => {
      const out = join(dir, 'out');
      const result = run(['--tree', TREE, '--out', out, ...PARAMS, ...ENTRIES]);
      assert.equal(result.status, 0, result.stderr);
      assert.equal(statSync(out).mode & 0o777, 0o777 & ~process.umask(), 'ordinary mode');
      const files = filesUnder(out);
      assert.deepEqual(files, filesUnder(EXPECTED));
      for (const file of files) {
        assert.ok(readFileSync(join(out, file)).equals(readFileSync(join(EXPECTED, file))), file);
      }
    });
  });

  it('composes base alone, the example base/core-only, into expected-base (spec-001 §3)', () => {
    withTemp((dir) => {
      const out = join(dir, 'out');
      const result = run(['--tree', TREE, '--out', out, '--param', 'project_name=Golden', 'base']);
      assert.equal(result.status, 0, result.stderr);
      const expected = join(FIXTURES, 'compose', 'expected-base');
      const files = filesUnder(out);
      assert.deepEqual(files, filesUnder(expected));
      for (const file of files) {
        assert.ok(readFileSync(join(out, file)).equals(readFileSync(join(expected, file))), file);
      }
    });
  });

  for (const [label, entries, dir] of [
    ['flow without software, the example flow/core-team', ['methodology/flow'], 'expected-flow'],
    ['flow with software, the example flow/delivery-team', ['software', 'methodology/flow'],
      'expected-flow-software'],
  ] as [string, string[], string][]) {
    it(`composes ${label} into ${dir} (spec-001 §6.5)`, () => {
      withTemp((tmp) => {
        const out = join(tmp, 'out');
        const result = run(['--tree', TREE, '--out', out, '--param', 'project_name=Golden',
          ...entries]);
        assert.equal(result.status, 0, result.stderr);
        const expected = join(FIXTURES, 'compose', dir);
        const files = filesUnder(out);
        assert.deepEqual(files, filesUnder(expected));
        for (const file of files) {
          assert.ok(readFileSync(join(out, file)).equals(readFileSync(join(expected, file))), file);
        }
      });
    });
  }

  it('exits 1 on a resolution error and on an undeclared parameter', () => {
    withTemp((dir) => {
      assert.equal(run(['--tree', TREE, '--out', join(dir, 'a'), ...PARAMS, 'blueprint/nope'])
        .status, 1);
      assert.equal(run(['--tree', TREE, '--out', join(dir, 'b'), ...PARAMS, '--param', 'nope=1',
        ...ENTRIES]).status, 1);
    });
  });

  it('exits 1 on a catalog that breaks its schema', () => {
    withTemp((dir) => {
      const tree = join(dir, 'tree');
      cpSync(TREE, tree, { recursive: true });
      const catalog = join(tree, 'catalog.yaml');
      writeFileSync(catalog, readFileSync(catalog, 'utf8').replace('format: 1', 'format: 4'));
      const result = run(['--tree', tree, '--out', join(dir, 'out'), ...PARAMS, ...ENTRIES]);
      assert.equal(result.status, 1);
      assert.match(result.stderr, /not a valid catalog/);
      assert.doesNotMatch(result.stderr, /\n {4}at /, 'a handled error, not a crash');
    });
  });

  it('exits 1 on a pack whose README breaks the README rules (task-018)', () => {
    withTemp((dir) => {
      const tree = join(dir, 'tree');
      cpSync(TREE, tree, { recursive: true });
      const readme = join(tree, 'packs', 'methodology', 'kanban', 'README.md');
      writeFileSync(readme, readFileSync(readme, 'utf8').replace('## Examples', '## Samples'));
      const result = run(['--tree', tree, '--out', join(dir, 'out'), ...PARAMS, ...ENTRIES]);
      assert.equal(result.status, 1);
      assert.match(result.stderr, /methodology\/kanban: README\.md:.*## Samples/);
    });
  });

  it('exits 2 on a tree without catalog.yaml, and on an --out that is a file', () => {
    withTemp((dir) => {
      const noCatalog = run(['--tree', dir, '--out', join(dir, 'out'), ...PARAMS, ...ENTRIES]);
      assert.equal(noCatalog.status, 2);
      const file = join(dir, 'file');
      writeFileSync(file, 'x\n');
      assert.equal(run(['--tree', TREE, '--out', file, ...PARAMS, ...ENTRIES]).status, 2);
    });
  });

  it('exits 2 when --out exists and is not empty', () => {
    withTemp((dir) => {
      writeFileSync(join(dir, 'keep.txt'), 'project file\n');
      assert.equal(run(['--tree', TREE, '--out', dir, ...PARAMS, ...ENTRIES]).status, 2);
      assert.equal(readFileSync(join(dir, 'keep.txt'), 'utf8'), 'project file\n');
    });
  });

  it('exits 3 on bad usage', () => {
    withTemp((dir) => {
      const out = join(dir, 'out');
      assert.equal(run(['--tree', TREE, ...PARAMS, ...ENTRIES]).status, 3);
      assert.equal(run(['--tree', TREE, '--out', out, ...PARAMS]).status, 3);
      assert.equal(run(['--tree', TREE, '--out', out, '--param', 'novalue', ...ENTRIES]).status, 3);
      assert.equal(run(['--tree', TREE, '--out', out, '--param', '=x', ...ENTRIES]).status, 3);
      assert.equal(run(['--tree', TREE, '--out', out, ...PARAMS, '--param', 'wip_limit=4',
        ...ENTRIES]).status, 3);
      assert.equal(run(['--tree', TREE, '--out', out, '--unknown', ...ENTRIES]).status, 3);
    });
  });

  it('reads a value by its declared type', () => {
    withTemp((dir) => {
      const result = run(['--tree', TREE, '--out', join(dir, 'out'), '--param', 'project_name=007',
        '--param', 'wip_limit=two', ...ENTRIES]);
      assert.equal(result.status, 1);
      assert.match(result.stderr, /wip_limit.*integer/);
    });
  });
});

describe('npm run compose: the tensions\' notices (spec-001 §17 step 8, task-084)', () => {
  it('prints one notice line per tension held on stderr, and exits 0', () => {
    withTemp((dir) => {
      const tree = join(dir, 'tree');
      for (const spec of [BASE_COMPOSABLE, { id: 'team-mode/t', directives: ['t'] },
        { id: 'governance/h', format: 2, directives: ['h'],
          tensions: [{ pack: 'team-mode/t', resolution: 'Pair on every change.' }] }]) {
        writePack(tree, spec);
      }
      cpSync(FIXTURE_CATALOG, join(tree, 'catalog.yaml'));
      const held = run(['--tree', tree, '--out', join(dir, 'held'), 'governance/h', 'team-mode/t']);
      assert.equal(held.status, 0, held.stderr);
      assert.equal(held.stderr, 'notice: governance/h and team-mode/t: Pair on every change.\n');
      const alone = run(['--tree', tree, '--out', join(dir, 'alone'), 'governance/h']);
      assert.equal(alone.status, 0, alone.stderr);
      assert.equal(alone.stderr, '');
    });
  });
});

// task-123: bindings.yaml written, the project map given with --bindings-map, its exit codes and
// notices, and a parameter's match (spec-001 §7.9, §8.1; spec-004 §3.2 … §3.4).
describe('npm run compose: the bindings and --bindings-map (task-123)', () => {
  const SLUG = '^[A-Za-z0-9._/-]+$';
  const FORGE = {
    id: 'governance/forge', format: 3, fragments: ['bindings'], workflows: ['forge-flow'],
    manifest: { parameters: { branch: { type: 'string', default: 'main', match: SLUG,
      description: 'The branch.' } } },
    extraFiles: {
      'fragments/bindings.yaml': 'format: 1\nactions:\n  forge.open_pr:\n'
        + '    run: [gh, pr, create, --base, "{{branch}}", --head, "{from}"]\n'
        + `    args: { from: "${SLUG}" }\n  forge.merge_pr:\n    manual: true\n`
        + 'checks:\n  ci.green:\n    run: [npm, test]\n',
      'workflows/forge-flow.yaml': 'format: 1\nname: forge-flow\nkind: sub\nphases:\n'
        + '  - name: open\n    actions:\n      - "forge.open_pr(to: {{branch}})"\n'
        + '    checks:\n      - ci.green\n'
        + '  - name: merge\n    actions:\n      - forge.merge_pr\n',
    },
  };
  const TENSION = { id: 'governance/h', format: 2, directives: ['h'],
    tensions: [{ pack: 'governance/forge', resolution: 'Merge by hand.' }] };
  const BINDINGS = join('.wingfoil', 'workflows', 'bindings.yaml');
  const EXPECTED = (branch: string): string => 'format: 1\nversion: 1\nactions:\n'
    + '  forge.open_pr:\n    run:\n      - gh\n      - pr\n      - create\n      - --base\n'
    + `      - ${branch}\n      - --head\n      - "{from}"\n    args:\n      from: ${SLUG}\n`
    + '  forge.merge_pr:\n    manual: true\nchecks:\n  ci.green:\n    run:\n      - npm\n'
    + '      - test\n';

  /** A tree holding base, governance/forge and governance/h, and the fixture catalog. */
  function withTree(body: (dir: string, tree: string) => void): void {
    withTemp((dir) => {
      const tree = join(dir, 'tree');
      for (const spec of [BASE_COMPOSABLE, FORGE, TENSION]) writePack(tree, spec);
      cpSync(FIXTURE_CATALOG, join(tree, 'catalog.yaml'));
      body(dir, tree);
    });
  }

  /** compose into a fresh --out, with a map written as `map` when given. */
  function composeForge(dir: string, tree: string, extra: string[], map?: string):
  { status: number | null; stderr: string; out: string } {
    const out = join(dir, `out-${String(readdirSync(dir).length)}`);
    const args = ['--tree', tree, '--out', out];
    if (map !== undefined) {
      const path = join(dir, `map-${String(readdirSync(dir).length)}.yaml`);
      writeFileSync(path, map);
      args.push('--bindings-map', path);
    }
    return { ...run([...args, ...extra]), out };
  }

  it('writes .wingfoil/workflows/bindings.yaml, its bytes, with --param substituted', () => {
    withTree((dir, tree) => {
      const result = composeForge(dir, tree, ['--param', 'branch=trunk', 'governance/forge']);
      assert.equal(result.status, 0, result.stderr);
      assert.equal(result.stderr, '');
      assert.equal(readFileSync(join(result.out, BINDINGS), 'utf8'), EXPECTED('trunk'));
    });
  });

  it('exits 1 on a --param value that fails the match, naming the parameter and the value',
    () => {
      withTree((dir, tree) => {
        for (const value of ['Bad!', 'a b']) {
          const result = composeForge(dir, tree, ['--param', `branch=${value}`,
            'governance/forge']);
          assert.equal(result.status, 1, result.stderr);
          assert.match(result.stderr, /branch/);
          assert.ok(result.stderr.includes(value), result.stderr);
        }
      });
    });

  it('prints the map\'s notices on stderr after the tensions\', and exits 0', () => {
    withTree((dir, tree) => {
      const result = composeForge(dir, tree, ['governance/forge', 'governance/h'],
        'format: 1\nactions:\n  forge.open_pr:\n    run: [glab, mr, create]\n  deploy.preview:\n'
        + '    manual: true\nchecks: {}\n');
      assert.equal(result.status, 0, result.stderr);
      assert.equal(result.stderr, 'notice: governance/h and governance/forge: Merge by hand.\n'
        + 'notice: forge.open_pr: the project map replaces governance/forge\'s binding\n');
      const written = readFileSync(join(result.out, BINDINGS), 'utf8');
      assert.match(written, /forge\.open_pr:\n {4}run:\n {6}- glab\n/);
      assert.match(written, /deploy\.preview:\n {4}manual: true\n/);
    });
  });

  it('exits 2 on a map that is missing or unreadable', () => {
    withTree((dir, tree) => {
      const missing = run(['--tree', tree, '--out', join(dir, 'out'), '--bindings-map',
        join(dir, 'no-such-map.yaml'), 'governance/forge']);
      assert.equal(missing.status, 2, missing.stderr);
      const directory = run(['--tree', tree, '--out', join(dir, 'out2'), '--bindings-map', tree,
        'governance/forge']);
      assert.equal(directory.status, 2, directory.stderr);
    });
  });

  it('exits 1 on a map with a YAML syntax error', () => {
    withTree((dir, tree) => {
      const result = composeForge(dir, tree, ['governance/forge'],
        'format: 1\nactions: {forge.open_pr: [\nchecks: {}\n');
      assert.equal(result.status, 1, result.stderr);
    });
  });

  it('exits 1 on a map that breaks its shape or a rule, naming what', () => {
    withTree((dir, tree) => {
      for (const [map, needle] of [
        ['format: 1\nversion: 1\nactions: {}\nchecks: {}\n', 'version'],
        ['format: 1\ncollections: {}\nactions: {}\nchecks: {}\n', 'collections'],
        ['format: 1\nactions:\n  memory.submit:\n    manual: true\nchecks: {}\n', 'memory.submit'],
        ['format: 1\nactions:\n  deploy.preview:\n    run: [x, "{env}"]\nchecks: {}\n', 'env'],
        ['format: 1\nactions:\n  deploy.preview:\n    run: [x, "--env={env}"]\n'
          + '    args: { env: "^[a-z]+$" }\nchecks: {}\n', 'env'],
        ['format: 1\nactions: {}\nchecks:\n  ci.green:\n    run: [npm, test]\n', 'ci.green'],
      ] as const) {
        const result = composeForge(dir, tree, ['governance/forge'], map);
        assert.equal(result.status, 1, `${map}\n${result.stderr}`);
        assert.ok(result.stderr.includes(needle), result.stderr);
      }
    });
  });

  it('exits 1 on a pattern that does not compile, in the map or a fragment, never a crash', () => {
    withTree((dir, tree) => {
      const map = composeForge(dir, tree, ['governance/forge'], 'format: 1\nactions:\n'
        + '  deploy.preview:\n    run: [x, "{env}"]\n    args: { env: "^[a-z$" }\nchecks: {}\n');
      assert.equal(map.status, 1, map.stderr);
      assert.doesNotMatch(map.stderr, /^\s+at /m);
      writePack(tree, { ...FORGE, extraFiles: { ...FORGE.extraFiles,
        'fragments/bindings.yaml': FORGE.extraFiles['fragments/bindings.yaml']
          .replace(`"${SLUG}"`, '"^[a-z$"') } });
      const fragment = composeForge(dir, tree, ['governance/forge']);
      assert.equal(fragment.status, 1, fragment.stderr);
      assert.doesNotMatch(fragment.stderr, /^\s+at /m);
    });
  });

  it('names --bindings-map in the usage text and in compose-cli\'s header comment', () => {
    const usage = run(['--unknown']);
    assert.equal(usage.status, 3);
    assert.match(usage.stderr, /--bindings-map <path>/);
    const header = readFileSync(join(REPO_ROOT, 'src', 'compose-cli.ts'), 'utf8').split('\n')
      .filter((line) => line.startsWith('//')).join('\n');
    assert.match(header, /--bindings-map/);
  });
});
