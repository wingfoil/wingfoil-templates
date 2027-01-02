import { strict as assert } from 'node:assert';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  copyFileSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { parse, stringify } from 'yaml';

import { runCheckPacks } from '../src/check-packs';
import { loadCatalog } from '../src/catalog';
import { composeDocuments } from '../src/compose-documents';
import type { CheckPacksResult } from '../src/check-packs';
import { extrasProblems } from '../src/pack-rules';
import type { PackLike } from '../src/pack-rules';
import { formatProblem } from '../src/problems';
import type { Problem } from '../src/problems';
import type { PackManifest } from '../src/resolve';
import { parseYaml } from '../src/yaml-load';
import { FIXTURES, FIXTURE_CATALOG, REPO_ROOT } from './support/paths';
import { FROZEN_COMPAT } from './support/published-repo';
import {
  BASE_COMPOSABLE as BASE, DELIVERY, FOUNDATION_COMPOSABLE as FOUNDATION, KANBAN, RELEASE_TYPE,
    SOFTWARE_COMPOSABLE, manifestFor, subWorkflow,
  withPackTree,
} from './support/pack-tree';
import type { PackSpec } from './support/pack-tree';
import { ACCEPTED, PLACEMENT_PARAMETERS, REFUSED } from './support/placement-cases';
import type { PlacementCase } from './support/placement-cases';
import { conformingReadme } from './support/readme';
import { runCompose } from '../src/compose-cli';

const KANBAN_README = conformingReadme({ id: 'methodology/kanban', title: 'kanban',
  description: 'Kanban.' });

/** A tree with the given packs, the fixture catalog and FROZEN_COMPAT (task-040, task-045). */
function lint(specs: PackSpec[], edit: (root: string) => void = () => undefined):
CheckPacksResult {
  let result: CheckPacksResult | undefined;
  withPackTree(specs, (root) => {
    copyFileSync(FIXTURE_CATALOG, join(root, 'catalog.yaml'));
    writeFileSync(join(root, 'compat.yaml'), FROZEN_COMPAT);
    edit(root);
    result = runCheckPacks(root);
  });
  assert.ok(result !== undefined);
  return result;
}

/**
 * The rules reported, without `catalog-tag`: these trees are not git repositories, so a catalog
 * with published versions always gets it (task-014); the tag rules have tests of their own. Nor
 * the example rules: a pack broken on purpose here (its id, name or README) breaks its example
 * too, and the example rules have their own suite (tests/example-rules.test.ts, task-022).
 */
function rules(result: CheckPacksResult): string[] {
  return [...new Set(result.problems.map((problem) => problem.rule))]
    .filter((rule) => rule !== 'catalog-tag' && !rule.startsWith('example-')).sort();
}

/** The lint fails the tree with exactly these rules (one, or a sorted list). */
function failsWith(rule: string | string[], specs: PackSpec[], edit?: (root: string) => void):
void {
  const result = lint(specs, edit);
  assert.equal(result.code, 1, result.lines.join('\n'));
  assert.deepEqual(rules(result), typeof rule === 'string' ? [rule] : rule,
    result.lines.join('\n'));
}

const CLEAN = [...FOUNDATION, KANBAN];

describe('npm run check:packs', () => {
  it('passes a clean tree, counting every file it covers', () => {
    const result = lint(CLEAN);
    assert.equal(result.code, 0, result.lines.join('\n'));
    // catalog, compat, each pack's pack.yaml, README.md, CHANGELOG.md, workflows, fragments, and
    // each pack's example.yaml (task-022), software's included (task-031).
    assert.equal(result.lines[0], 'lint: checked 22 files, 0 problems');
  });

  it('passes this repository: catalog.yaml, compat.yaml, base, software, methodology/scrum, '
    + 'methodology/kanban, governance/feedback, governance/wingfoil-dogfood, '
    + 'governance/pull-request-merge and governance/pull-request-conversation, their twenty '
    + 'examples and the five presets (acceptance 13, task-047, task-055, task-067, task-090, '
    + 'task-096, task-104, task-125, task-136)',
  () => {
    const result = runCheckPacks(REPO_ROOT);
    assert.deepEqual(result.lines, ['lint: checked 134 files, 0 problems']);
    assert.equal(result.code, 0);
  });

  it('passes the golden tree', () => {
    const result = runCheckPacks(join(FIXTURES, 'compose', 'tree'));
    assert.equal(result.code, 0, result.lines.join('\n'));
  });

  it('reports one sorted line per problem, with the rule id', () => {
    const result = lint([...FOUNDATION, { ...KANBAN, version: '0.9.0',
      manifest: { requires_capabilities: ['workflow-engine', 'pack-install'] } }]);
    assert.equal(result.code, 1);
    assert.equal(result.lines[0], 'lint: checked 22 files, 2 problems');
    assert.deepEqual(result.lines.slice(1).map((line) => line.replace(/:\d+:\d+:/, ':L:C:')), [
      'packs/methodology/kanban/pack.yaml:L:C: capabilities-sorted: methodology/kanban: '
        + 'requires_capabilities must be sorted and unique',
      'packs/methodology/kanban/pack.yaml:L:C: pack-version: methodology/kanban: version 0.9.0 '
        + 'must be 1.0.0 or later (spec-001 §4)',
    ]);
  });

  it('reports a file that fails its schema once, and lints nothing else of its pack', () => {
    const result = lint([...FOUNDATION, { ...KANBAN, manifest: { version: 'one',
      name: 'other' } }]);
    assert.equal(result.code, 1, result.lines.join('\n'));
    assert.deepEqual(rules(result), ['schema'], 'pack-name is not reported for a broken pack');
  });

  it('a directory where a listed file should be is a problem, not an I/O error', () => {
    failsWith(['contents', 'layout'], CLEAN, (root) => {
      const file = join(root, 'packs', 'methodology', 'kanban', 'workflows', 'delivery.yaml');
      rmSync(file);
      mkdirSync(file);
    });
  });

  it('exits 2 on a tree that does not exist', () => {
    assert.equal(runCheckPacks(join(REPO_ROOT, 'no-such-tree')).code, 2);
  });

  it('exits 3 on bad usage, from the command line', () => {
    let status = 0;
    try {
      execFileSync(process.execPath, [join(REPO_ROOT, 'dist', 'src', 'check-packs-cli.js'),
        '--unknown'], { stdio: 'pipe' });
    } catch (error) {
      status = (error as { status: number }).status;
    }
    assert.equal(status, 3);
  });
});

describe('an unquoted parameter in a pack\'s YAML (task-066, plan-057)', () => {
  it('the lint\'s command prints nothing on stderr for an integer parameter used as a limit', () => {
    const base: PackSpec = {
      ...BASE,
      manifest: { parameters: { wip: { type: 'integer', default: 2, description: 'A limit' } } },
      extraFiles: {
        ...BASE.extraFiles,
        'fragments/memory.yaml': 'format: 1\ndefaults:\n  states:\n    sequence: [draft, done]\n'
          + '    limits:\n      draft: {{wip}}\n',
      },
    };
    // Not lint(): the case needs the spawned command's stderr.
    withPackTree([base, SOFTWARE_COMPOSABLE, KANBAN], (root) => {
      copyFileSync(FIXTURE_CATALOG, join(root, 'catalog.yaml'));
      writeFileSync(join(root, 'compat.yaml'), FROZEN_COMPAT);
      const result = spawnSync(process.execPath,
        [join(REPO_ROOT, 'dist', 'src', 'check-packs-cli.js'), '--tree', root], { encoding: 'utf8' });
      assert.equal(result.stderr, '');
      assert.equal(result.status, 0, result.stdout);
    });
  });
});

describe('pack.yaml rules', () => {
  it('pack-id: the directory names another id (and so repeats a name)', () => {
    failsWith(['pack-id', 'pack-name-unique'], CLEAN, (root) => {
      mkdirSync(join(root, 'packs', 'methodology', 'scrum'), { recursive: true });
      for (const file of ['pack.yaml', 'CHANGELOG.md']) {
        copyFileSync(join(root, 'packs', 'methodology', 'kanban', file),
          join(root, 'packs', 'methodology', 'scrum', file));
      }
      writeFileSync(join(root, 'packs', 'methodology', 'scrum', 'README.md'),
        conformingReadme({ id: 'methodology/scrum', title: 'scrum', description: 'Scrum.' }));
      mkdirSync(join(root, 'packs', 'methodology', 'scrum', 'workflows'));
      copyFileSync(join(root, 'packs', 'methodology', 'kanban', 'workflows', 'delivery.yaml'),
        join(root, 'packs', 'methodology', 'scrum', 'workflows', 'delivery.yaml'));
    });
  });

  it('pack-name: a name other than the id\'s last segment', () => {
    failsWith('pack-name', [...FOUNDATION, { ...KANBAN, manifest: { name: 'scrum' } }]);
  });

  it('pack-version: below 1.0.0', () => {
    failsWith('pack-version', [...FOUNDATION, { ...KANBAN, version: '0.3.0' }]);
  });

  it('requires-self and requires-twice', () => {
    failsWith('requires-self', [...FOUNDATION, { ...KANBAN, requires: ['base@^1', 'software@^1',
      'methodology/kanban@^1'] }]);
    failsWith('requires-twice', [...FOUNDATION, { id: 'blueprint/api' }, { ...KANBAN,
      requires: ['base@^1', 'software@^1', 'blueprint/api@^1', 'blueprint/api@^1.2'] }]);
  });

  it('conflicts-self', () => {
    failsWith('conflicts-self', [...FOUNDATION, { ...KANBAN, conflicts: ['methodology/kanban'] }]);
  });

  it('capabilities-sorted', () => {
    failsWith('capabilities-sorted', [...FOUNDATION, { ...KANBAN,
      manifest: { requires_capabilities: ['workflow-engine', 'pack-install'] } }]);
    assert.equal(lint([...FOUNDATION, { ...KANBAN,
      manifest: { requires_capabilities: ['pack-install', 'workflow-engine'] } }]).code, 0);
  });
});

describe('inventory and formats rules', () => {
  it('fragment-order', () => {
    failsWith('fragment-order', [...FOUNDATION, { ...KANBAN, fragments: ['memory', 'roles'] }]);
  });

  it('contents: a listed file missing, a present file unlisted', () => {
    failsWith('contents', [...FOUNDATION, { ...KANBAN, omitFiles: ['workflows/delivery.yaml'] }]);
    failsWith('contents', [...FOUNDATION, { ...KANBAN,
      extraFiles: { 'workflows/extra.yaml': 'format: 1\nname: extra\nkind: sub\n' } }]);
  });

  it('formats: a declared kind the pack does not ship, a file of another format', () => {
    failsWith('formats', [...FOUNDATION, { ...KANBAN, manifest: { formats: { workflow: 1,
      dna: 1 } } }]);
    failsWith('formats', [...FOUNDATION, { ...KANBAN,
      extraFiles: { 'workflows/delivery.yaml': DELIVERY.replace('format: 1', 'format: 2') } }]);
    failsWith(['formats', 'integer'], [...FOUNDATION, { ...KANBAN,
      extraFiles: { 'workflows/delivery.yaml': DELIVERY.replace('format: 1', 'format: 1.0') } }]);
  });

  it('asset-id: an identifier other than the file stem', () => {
    failsWith('asset-id', [...FOUNDATION, { ...KANBAN, directives: ['wip'],
      extraFiles: { 'directives/wip.md': '---\nid: limits\nformat: 1\n---\n# wip\n' } }]);
  });

  it('parse: a file that is not YAML', () => {
    failsWith('parse', [...FOUNDATION, { ...KANBAN,
      extraFiles: { 'workflows/delivery.yaml': 'format: 1\nname: [delivery\n' } }]);
  });
});

/** software with a Memory type, a directive and a parameter of its own. */
const SOFTWARE_FULL: PackSpec = { ...SOFTWARE_COMPOSABLE, fragments: ['memory'],
  directives: ['determinism'], memoryTemplates: ['adr', 'release'],
  manifest: { parameters: { adr_path: { type: 'path', default: 'docs/adr/{id}.md',
    description: 'x' } } },
  extraFiles: { ...SOFTWARE_COMPOSABLE.extraFiles, 'fragments/memory.yaml': 'format: 1\n'
    + 'types:\n  adr:\n    path: "{{adr_path}}"\n    id_pattern: "adr-{n}-{slug}"\n'
    + '    template: { file: memory/templates/built-in/adr.md,\n'
    + '      frontmatter: { required: [] } }\n'
    + RELEASE_TYPE.slice('format: 1\ntypes:\n'.length) } };

describe('foundation rules (spec-001 §3, §6.5, §10, §18)', () => {
  it('requires-software: a phase pack that does not require software', () => {
    failsWith('requires-software', [...CLEAN, { id: 'phase/inception/lean',
      requires: ['base@^1'], workflows: ['inception'] }]);
    assert.equal(lint([...CLEAN, { id: 'phase/inception/lean', workflows: ['inception'] }]).code,
      0);
  });

  it('schema: software requiring a pack besides base', () => {
    // A pack.yaml that fails its schema is not loaded: kanban's delivery then iterates over a
    // release type no loaded pack declares (task-051).
    failsWith(['memory-type', 'schema'], [BASE, { ...SOFTWARE_COMPOSABLE,
      requires: ['base@^1', 'blueprint/api@^1'] }, KANBAN, { id: 'blueprint/api' }]);
  });

  it('compose: software defining defaults, or opening its section at level 1', () => {
    // base defines no defaults here, so software's would be their definition (spec-001 §7.5).
    const files = { ...BASE.extraFiles, 'fragments/memory.yaml': 'format: 1\n' };
    failsWith('compose', [{ ...BASE, extraFiles: files }, { ...SOFTWARE_COMPOSABLE,
      fragments: ['memory'],
      extraFiles: { ...SOFTWARE_COMPOSABLE.extraFiles, 'fragments/memory.yaml':
        'format: 1\ndefaults:\n  states:\n    sequence: [draft, done]\n'
        + RELEASE_TYPE.slice('format: 1\n'.length) } }, KANBAN]);
    failsWith('compose', [BASE, { ...SOFTWARE_COMPOSABLE, agentsSection: true,
      extraFiles: { ...SOFTWARE_COMPOSABLE.extraFiles, 'agents/section.md': '# Software\n' } },
    KANBAN]);
  });


  // Characterizations (dl-018 R2): the existing reference rules apply to software's content once
  // software is a pack of its own, so a pack that uses it must require it.
  const user = (workflow: string, extra: Partial<PackSpec> = {}): PackSpec => ({
    id: 'blueprint/x', workflows: ['x'], ...extra,
    extraFiles: { 'workflows/x.yaml': `format: 1\nname: x\nkind: sub\n${workflow}`,
      ...extra.extraFiles } });
  for (const [rule, spec] of [
    ['memory-type', user('element: adr\nphases:\n  - { name: a, produces: [x.md] }\n')],
    ['include', user('phases:\n  - { name: a, include: sw-life-cycle }\n')],
    ['directive', user('phases:\n  - { name: a, produces: [x.md] }\n', { fragments: ['roles'],
      extraFiles: { 'fragments/roles.yaml': 'format: 1\nglobal: [determinism]\n' } })],
    ['parameter-scope', user('phases:\n  - { name: a, produces: ["{{adr_path}}"] }\n')],
  ] as [string, PackSpec][]) {
    it(`${rule}: a pack that uses software's content without requiring software`, () => {
      failsWith(rule, [BASE, SOFTWARE_FULL, KANBAN, spec]);
      assert.equal(lint([BASE, SOFTWARE_FULL, KANBAN,
        { ...spec, requires: ['base@^1', 'software@^1'] }]).code, 0);
    });
  }
});

/**
 * A methodology that does not require software, its delivery in its conditional part (spec-001
 * §6.5): `entry` is the part's contents, `files` the files written besides those `contents` lists.
 */
function flow(entry: Record<string, string[]> = { workflows: ['delivery'] },
  files: Record<string, string> = { 'workflows/delivery.yaml': DELIVERY },
  extra: Partial<PackSpec> = {}): PackSpec {
  return { id: 'methodology/flow', workflows: ['board'], ...extra,
    manifest: { conditional: [{ with: 'software@^1', contents: entry }], ...extra.manifest },
    extraFiles: { ...files, ...extra.extraFiles } };
}

describe('the conditional part (spec-001 §6.5, §18)', () => {
  const directiveFile = (id: string): string => `---\nid: ${id}\nformat: 1\n---\n# ${id}\n`;
  const BOARD = (phases: string): Record<string, string> => ({
    'workflows/board.yaml': `format: 1\nname: board\nkind: sub\nphases:\n${phases}` });

  it('passes a methodology with its delivery in a conditional part (R1 lifted)', () => {
    const result = lint([...CLEAN, flow()]);
    assert.equal(result.code, 0, result.lines.join('\n'));
  });

  it('conditional: a pack that requires software and carries one', () => {
    failsWith(['conditional', 'slot'], [...CLEAN,
      flow(undefined, undefined, { requires: ['base@^1', 'software@^1'] })]);
  });

  it('conditional: an entry that lists no workflow and no directive (R7)', () => {
    failsWith(['conditional', 'slot'], [...CLEAN, flow({}, {})]);
    failsWith(['conditional', 'slot'], [...CLEAN, flow({ workflows: [], directives: [] }, {})]);
  });

  it('contents: a file listed in both parts, or in neither', () => {
    failsWith('contents', [...CLEAN, flow({ workflows: ['delivery'], directives: ['d'] },
      { 'workflows/delivery.yaml': DELIVERY, 'directives/d.md': directiveFile('d') },
      { directives: ['d'] })]);
    failsWith('contents', [...CLEAN, flow(undefined, { 'workflows/delivery.yaml': DELIVERY,
      'workflows/extra.yaml': 'format: 1\nname: extra\nkind: sub\n' })]);
  });

  it('isolation: an always-composed workflow including a workflow of the entry, or a slot', () => {
    failsWith('isolation', [...CLEAN, flow({ workflows: ['delivery', 'side'] },
      { 'workflows/delivery.yaml': DELIVERY, 'workflows/side.yaml':
        'format: 1\nname: side\nkind: sub\nphases:\n  - { name: a, produces: [x.md] }\n' },
      { extraFiles: BOARD('  - { name: a, include: side }\n') })]);
    for (const slot of ['delivery', 'release']) {
      failsWith('isolation', [...CLEAN, flow(undefined, undefined,
        { extraFiles: BOARD(`  - { name: a, include: ${slot} }\n`) })]);
    }
  });

  it('isolation: a roles fragment assigning a directive of the entry', () => {
    failsWith('isolation', [...CLEAN, flow({ workflows: ['delivery'], directives: ['d'] },
      { 'workflows/delivery.yaml': DELIVERY, 'directives/d.md': directiveFile('d') },
      { fragments: ['roles'], manifest: { formats: { roles: 1, workflow: 1, directive: 1 } },
        extraFiles: { 'fragments/roles.yaml': 'format: 1\nglobal: [d]\n' } })]);
  });

  it('slot: a methodology without software shipping delivery in contents', () => {
    // Its delivery, always composed, also includes the slot release (isolation) and iterates
    // over software's release type, which it cannot see (memory-type).
    failsWith(['isolation', 'memory-type', 'slot'], [...CLEAN, { id: 'methodology/flow',
      workflows: ['delivery'] }]);
  });

  it('slot, software-only, base-only: an entry shipping a reserved name', () => {
    const user = (name: string): PackSpec => ({ id: 'blueprint/x', workflows: ['x'],
      manifest: { conditional: [{ with: 'software@^1', contents: { workflows: [name] } }] },
      extraFiles: { [`workflows/${name}.yaml`]: `format: 1\nname: ${name}\nkind: sub\n` } });
    failsWith('slot', [...CLEAN, user('inception')]);
    failsWith('software-only', [...CLEAN, user('sw-life-cycle')]);
    failsWith('base-only', [...CLEAN, user('governance-evolution')]);
  });

  it('formats: both parts count, a kind only the entry ships included', () => {
    const entry = { workflows: ['delivery'], directives: ['d'] };
    const files = { 'workflows/delivery.yaml': DELIVERY, 'directives/d.md': directiveFile('d') };
    failsWith('formats', [...CLEAN, flow(entry, files)]);
    const declared = flow(entry, files, { manifest: { formats: { workflow: 1, directive: 1 } } });
    assert.equal(lint([...CLEAN, declared]).code, 0, lint([...CLEAN, declared]).lines.join('\n'));
  });

  it('the entry may use software\'s types, workflows and parameters', () => {
    const delivery = DELIVERY.replace('kind: sub\n', 'kind: sub\nelement: adr\n')
      .replace('phases:\n', 'phases:\n  - { name: record, produces: ["{{adr_path}}"] }\n');
    const result = lint([BASE, SOFTWARE_FULL, KANBAN,
      flow(undefined, { 'workflows/delivery.yaml': delivery })]);
    assert.equal(result.code, 0, result.lines.join('\n'));
    failsWith(['memory-type', 'parameter-scope'], [BASE, SOFTWARE_FULL, KANBAN,
      flow(undefined, undefined, { extraFiles: { 'workflows/board.yaml':
        'format: 1\nname: board\nkind: sub\nelement: adr\nphases:\n'
        + '  - { name: a, produces: ["{{adr_path}}"] }\n' } })]);
  });
});

describe('slot rules', () => {
  it('slot: a methodology without delivery, a pack shipping a slot it does not fill', () => {
    failsWith('slot', [...FOUNDATION, { ...KANBAN, workflows: ['flow'] }]);
    failsWith('slot', [...FOUNDATION, KANBAN, { id: 'blueprint/web', workflows: ['release'] }]);
  });

  it('slot: a slot workflow that is not kind: sub', () => {
    failsWith('slot', [...FOUNDATION, { ...KANBAN,
      extraFiles: { 'workflows/delivery.yaml': DELIVERY.replace('kind: sub', 'kind: main') } }]);
  });

  it('base-only: retrospective and governance-evolution, from any pack but base (§9)', () => {
    for (const name of ['retrospective', 'governance-evolution']) {
      failsWith('base-only', [...CLEAN, { id: 'blueprint/web', workflows: [name] }]);
      failsWith('base-only', [BASE, { ...SOFTWARE_COMPOSABLE,
        workflows: ['sw-life-cycle', name] }, KANBAN]);
    }
  });

  it('software-only: sw-life-cycle from any pack but software; a slot default from base (§9)',
    () => {
      // Its sw-life-cycle also includes the slots, without software (isolation).
      failsWith(['isolation', 'software-only'], [...CLEAN, { id: 'blueprint/web',
        workflows: ['sw-life-cycle'] }]);
      failsWith(['isolation', 'software-only'], [{ ...BASE,
        workflows: ['retrospective', 'sw-life-cycle'] }, SOFTWARE_COMPOSABLE, KANBAN]);
      failsWith('slot', [{ ...BASE, workflows: ['retrospective', 'inception'] },
        SOFTWARE_COMPOSABLE, KANBAN]);
    });
});

describe('parameter rules', () => {
  const declares = (parameters: Record<string, unknown>): PackSpec => ({
    ...KANBAN, manifest: { parameters } });

  it('parameter-default: an integer default not written as a base-10 integer', () => {
    // A default of the wrong type is the schema's (pack.schema.json types the defaults).
    failsWith(['integer', 'parameter-default'], [...FOUNDATION, { ...declares({
      wip: { type: 'integer', default: 3, description: 'x' } }) }], (root) => {
      const file = join(root, 'packs', 'methodology', 'kanban', 'pack.yaml');
      execFileSync('sed', ['-i', 's/default: 3/default: 3.0/', file]);
    });
  });

  it('parameter-scope: a reference outside the pack and its requires', () => {
    failsWith('parameter-scope', [...FOUNDATION, { ...KANBAN,
      extraFiles: { 'workflows/delivery.yaml': `${DELIVERY}description: "{{wip}}"\n` } }]);
    const base = { ...BASE, manifest: { parameters: {
      wip: { type: 'integer', default: 2, description: 'x' } } } };
    assert.equal(lint([base, SOFTWARE_COMPOSABLE, { ...KANBAN,
      extraFiles: { 'workflows/delivery.yaml':
      `${DELIVERY}limit: {{wip}}\n` } }]).code, 0,
    'a parameter of a required pack is in scope (spec-001 §8.1)');
  });
});

describe('layout rules', () => {
  const kanban = (root: string, ...path: string[]): string =>
    join(root, 'packs', 'methodology', 'kanban', ...path);

  it('layout: README.md missing, a file outside §6.1, a directory in an inventory folder', () => {
    failsWith('layout', CLEAN, (root) => rmSync(kanban(root, 'README.md')));
    failsWith('layout', CLEAN, (root) => writeFileSync(kanban(root, 'notes.txt'), 'x'));
    failsWith('layout', CLEAN, (root) => mkdirSync(kanban(root, 'workflows', 'old')));
  });

  it('changelog: a first entry for another version; a missing CHANGELOG.md is the layout rule\'s '
    + 'problem alone (task-107)', () => {
    failsWith('changelog', CLEAN, (root) => writeFileSync(kanban(root, 'CHANGELOG.md'),
      '- 9.9.9: another version.\n'));
    const missing = lint(CLEAN, (root) => rmSync(kanban(root, 'CHANGELOG.md')));
    assert.deepEqual(missing.problems.filter((problem) => problem.file.endsWith('CHANGELOG.md'))
      .map((problem) => problem.rule), ['layout'], missing.lines.join('\n'));
  });

  it('layout: a file outside every pack directory, and packs/pack.yaml', () => {
    failsWith('layout', CLEAN, (root) => writeFileSync(join(root, 'packs', 'methodology',
      'README.md'), 'x'));
    failsWith(['layout', 'schema'], CLEAN, (root) =>
      writeFileSync(join(root, 'packs', 'pack.yaml'), 'x'));
  });

  it('layout: a path segment out of the grammar', () => {
    failsWith('layout', CLEAN, (root) => writeFileSync(kanban(root, '.hidden'), 'x'));
  });

  it('symlink: a link anywhere in a pack, never followed', () => {
    failsWith('symlink', CLEAN, (root) => symlinkSync(kanban(root, 'README.md'),
      kanban(root, 'NOTES.md')));
    failsWith('symlink', CLEAN, (root) => symlinkSync(join(root, 'packs', 'methodology'),
      join(root, 'packs', 'mirror')));
  });

  it('submodule: a .git entry inside packs/', () => {
    failsWith('submodule', CLEAN, (root) => writeFileSync(kanban(root, '.git'),
      'gitdir: ../.git/modules/x\n'));
  });
});

type Doc = Record<string, unknown>;

/** Edits the tree's catalog.yaml as data. */
function catalog(root: string, edit: (data: Doc) => void): void {
  const file = join(root, 'catalog.yaml');
  const data = parse(readFileSync(file, 'utf8')) as Doc;
  edit(data);
  writeFileSync(file, stringify(data));
}

const SHA = '0123456789abcdef0123456789abcdef01234567';
const DIGEST = `sha256:${'a'.repeat(64)}`;

function version(v: string, extra: Doc = {}): Doc {
  return { version: v, commit: SHA, digest: DIGEST, formats: {}, requires_capabilities: [],
    requires: [], conflicts: [], wingfoil: '0.2.2', ...extra };
}

function entry(id: string, versions: Doc[], extra: Doc = {}): Doc {
  return { id, path: `packs/${id}`, catalog: 'official', status: 'active', versions, ...extra };
}

function write(root: string, file: string, text: string): void {
  mkdirSync(join(root, file, '..'), { recursive: true });
  writeFileSync(join(root, file), text);
}

const GOLDEN_PRESET = 'format: 1\nid: small\ntitle: "Small"\ndescription: "Kanban."\n'
  + 'packs:\n  - methodology/kanban@^1\n';

const TRANSITION = (id: string, from: string, to: string): string => [
  'format: 1', `id: ${id}`, `from: ${from}`, `to: ${to}`, 'formats: {}',
  'requires_capabilities: [stage-transitions]', 'pre_checks: []',
  'actions:', '  - { id: swap-stage-overlay, description: "Swap the stage overlay." }', '']
  .join('\n');

describe('YAML rules, every file', () => {
  it('integer: a value written 2.0 in compat.yaml, a preset, a fragment', () => {
    failsWith('integer', CLEAN, (root) => {
      const file = join(root, 'compat.yaml');
      writeFileSync(file, readFileSync(file, 'utf8').replace('dna: [1]', 'dna: [1.0]'));
    });
    failsWith('integer', [...FOUNDATION, { ...KANBAN, fragments: ['roles'],
      extraFiles: { 'fragments/roles.yaml': 'format: 1\nlimits: { wip: 2.0 }\n' } }]);
  });

  it('integer: leaves non-integer numbers and strings alone', () => {
    assert.equal(lint([...FOUNDATION, { ...KANBAN, fragments: ['roles'],
      extraFiles: { 'fragments/roles.yaml': 'format: 1\nratio: 1.5\nlabel: "2.0"\n' } }]).code,
    0);
  });

  it('nan: .nan or .inf anywhere', () => {
    failsWith('nan', [...FOUNDATION, { ...KANBAN, fragments: ['roles'],
      extraFiles: { 'fragments/roles.yaml': 'format: 1\nlimits: [.nan, .inf]\n' } }]);
  });
});

describe('catalog.yaml rules (no tag)', () => {
  it('catalog-path and catalog-id', () => {
    failsWith('catalog-path', CLEAN, (root) => catalog(root, (data) => {
      data['packs'] = [{ ...entry('methodology/kanban', [version('1.0.0')]),
        path: 'packs/methodology/scrum' }];
    }));
    failsWith('catalog-id', CLEAN, (root) => catalog(root, (data) => {
      data['packs'] = [entry('base', [version('1.0.0')]), entry('base', [version('1.0.0')])];
    }));
  });

  it('catalog-versions: ascending, no repeat', () => {
    failsWith('catalog-versions', CLEAN, (root) => catalog(root, (data) => {
      data['packs'] = [entry('base', [version('1.1.0'), version('1.0.0')])];
    }));
    failsWith('catalog-versions', CLEAN, (root) => catalog(root, (data) => {
      data['packs'] = [entry('base', [version('1.0.0'), version('1.0.0')])];
    }));
  });

  it('catalog-transitions: only on a stage pack\'s versions', () => {
    failsWith('catalog-transitions', CLEAN, (root) => catalog(root, (data) => {
      data['packs'] = [entry('base', [version('1.0.0',
        { transitions: { 'mvp-to-production': DIGEST } })])];
    }));
  });

  it('catalog-index: a preset or transition entry that does not match its file', () => {
    failsWith('catalog-index', CLEAN, (root) => catalog(root, (data) => {
      data['presets'] = [{ id: 'small', path: 'presets/small.yaml' }];
    }));
    failsWith('catalog-index', CLEAN, (root) => {
      write(root, 'presets/small.yaml', GOLDEN_PRESET);
      catalog(root, (data) => { data['presets'] = [{ id: 'small', path: 'presets/tiny.yaml' }]; });
    });
    failsWith('catalog-index', CLEAN, (root) => {
      write(root, 'transitions/mvp-to-production.yaml',
        TRANSITION('mvp-to-production', 'stage/mvp', 'stage/production'));
      catalog(root, (data) => {
        data['packs'] = [entry('stage/mvp', [version('1.0.0')]),
          entry('stage/production', [version('1.0.0')])];
        data['transitions'] = [{ id: 'mvp-to-production',
          path: 'transitions/mvp-to-production.yaml', from: 'stage/mvp', to: 'stage/production',
          formats: {}, requires_capabilities: [] }];
      });
    });
  });
});

describe('compat.yaml rules', () => {
  it('compat: a release out of order, a capability outside the vocabulary', () => {
    failsWith('compat', CLEAN, (root) => {
      const file = join(root, 'compat.yaml');
      writeFileSync(file, readFileSync(file, 'utf8').replace('capabilities: []',
        'capabilities: [time-travel]'));
    });
  });
});

describe('preset rules', () => {
  it('passes a preset that resolves', () => {
    const result = lint(CLEAN, (root) => write(root, 'presets/small.yaml', GOLDEN_PRESET));
    assert.equal(result.code, 0, result.lines.join('\n'));
  });

  it('preset-name: an id other than the file name', () => {
    failsWith('preset-name', CLEAN, (root) => write(root, 'presets/tiny.yaml', GOLDEN_PRESET));
  });

  it('preset-cardinality: two methodologies, or a pack the tree does not hold', () => {
    failsWith('preset-cardinality', [...CLEAN, { id: 'methodology/scrum',
      requires: ['base@^1', 'software@^1'], workflows: ['delivery'] }],
      (root) => write(root, 'presets/small.yaml',
        `${GOLDEN_PRESET}  - methodology/scrum@^1\n`));
    failsWith('preset-cardinality', CLEAN, (root) => write(root, 'presets/small.yaml',
      `${GOLDEN_PRESET}  - blueprint/web@^1\n`));
  });

  it('preset-cardinality: judged on the resolved composition, with or without software', () => {
    const preset = (packs: string[]): string => 'format: 1\nid: small\ntitle: "Small"\n'
      + `description: "A small team."\npacks:\n${packs.map((entry) => `  - ${entry}\n`).join('')}`;
    const api = { id: 'blueprint/api' };
    failsWith('preset-cardinality', [...CLEAN, api],
      (root) => write(root, 'presets/small.yaml', preset(['software@^1', 'blueprint/api@^1'])));
    // Resolution only: methodologies that do not require software (no valid form before task-032).
    const result = lint([...CLEAN, { id: 'methodology/a' }, { id: 'methodology/b' }],
      (root) => write(root, 'presets/small.yaml', preset(['methodology/a@^1', 'methodology/b@^1'])));
    assert.ok(result.problems.some((problem) => problem.rule === 'preset-cardinality'
      && /axis methodology takes one pack/.test(problem.message)), result.lines.join('\n'));
    for (const packs of [['blueprint/api@^1'], ['software@^1', 'methodology/kanban@^1']]) {
      const result = lint([...CLEAN, api],
        (root) => write(root, 'presets/small.yaml', preset(packs)));
      assert.equal(result.code, 0, result.lines.join('\n'));
    }
  });

  it('preset-value: a value of the wrong YAML type, or a parameter nobody declares', () => {
    const declaring = { ...KANBAN, manifest: { parameters: {
      wip: { type: 'integer', default: 2, description: 'x' } } } };
    failsWith('preset-value', [...FOUNDATION, declaring], (root) => write(root,
      'presets/small.yaml',
      `${GOLDEN_PRESET}parameters:\n  wip: "3"\n`));
    failsWith('preset-value', [...FOUNDATION, declaring], (root) => write(root,
      'presets/small.yaml',
      `${GOLDEN_PRESET}parameters:\n  colour: red\n`));
    assert.equal(lint([...FOUNDATION, declaring], (root) => write(root, 'presets/small.yaml',
      `${GOLDEN_PRESET}parameters:\n  wip: 3\n`)).code, 0);
  });

  it('layout: a file other than <id>.yaml in presets/, and presets/ as a file', () => {
    failsWith('layout', CLEAN, (root) => write(root, 'presets/README.md', '# presets\n'));
    failsWith('layout', CLEAN, (root) => writeFileSync(join(root, 'presets'), 'x'));
  });

  it('preset-directory: presets/<x>.yaml as a directory is reported', () => {
    failsWith('preset-directory', CLEAN, (root) => mkdirSync(join(root, 'presets', 'odd.yaml'),
      { recursive: true }));
  });
});

describe('transition rules', () => {
  const stages = (root: string): void => catalog(root, (data) => {
    data['packs'] = [entry('stage/mvp', [version('1.0.0')]),
      entry('stage/production', [version('1.0.0')])];
  });

  it('passes a transition between two stage packs of the catalog', () => {
    const result = lint(CLEAN, (root) => {
      stages(root);
      write(root, 'transitions/mvp-to-production.yaml',
        TRANSITION('mvp-to-production', 'stage/mvp', 'stage/production'));
    });
    assert.deepEqual(rules(result), [], result.lines.join('\n'));
  });

  it('transition-name and transition-id', () => {
    failsWith('transition-name', CLEAN, (root) => {
      stages(root);
      write(root, 'transitions/mvp-to-prod.yaml',
        TRANSITION('mvp-to-production', 'stage/mvp', 'stage/production'));
    });
    failsWith('transition-id', CLEAN, (root) => {
      stages(root);
      write(root, 'transitions/mvp-to-live.yaml',
        TRANSITION('mvp-to-live', 'stage/mvp', 'stage/production'));
    });
  });

  it('transition-stages: from equals to, or a stage the catalog does not list', () => {
    failsWith('transition-stages', CLEAN, (root) => {
      stages(root);
      write(root, 'transitions/mvp-to-mvp.yaml', TRANSITION('mvp-to-mvp', 'stage/mvp',
        'stage/mvp'));
    });
    failsWith('transition-stages', CLEAN, (root) => {
      stages(root);
      write(root, 'transitions/mvp-to-sunset.yaml', TRANSITION('mvp-to-sunset', 'stage/mvp',
        'stage/sunset'));
    });
  });
});

describe('pack-name-unique', () => {
  it('two packs of the tree, or a tree pack and a catalog pack, with one name', () => {
    failsWith('pack-name-unique', [...CLEAN, { id: 'blueprint/kanban' }]);
    failsWith('pack-name-unique', [...CLEAN, { id: 'blueprint/web' }], (root) =>
      catalog(root, (data) => { data['packs'] = [entry('governance/web', [version('1.0.0')])]; }));
    failsWith('pack-name-unique', CLEAN, (root) => catalog(root, (data) => {
      data['packs'] = [entry('blueprint/web', [version('1.0.0')]),
        entry('governance/web', [version('1.0.0')])];
    }));
  });
});

/** BASE whose DNA declares the role approver only. */
const BASE_WITH_APPROVER: PackSpec = { ...BASE, extraFiles: { ...BASE.extraFiles,
  'fragments/dna.yaml': 'format: 1\nproject:\n  name: test\nteam:\n  roles:\n'
    + '    - { name: approver }\n' } };

/** KANBAN with one more workflow, written as given. */
function withWorkflow(name: string, text: string, extra: Partial<PackSpec> = {}): PackSpec {
  return { ...KANBAN, ...extra, workflows: ['delivery', name],
    extraFiles: { [`workflows/${name}.yaml`]: text, ...extra.extraFiles } };
}

const FLOW = (phases: string, head = ''): string =>
  `format: 1\nname: flow\nkind: sub\n${head}phases:\n${phases}`;

describe('F3.5 workflow rules', () => {
  it('passes phases that declare include, actions or produces', () => {
    const result = lint([...FOUNDATION, withWorkflow('flow',
      FLOW('  - { name: a, actions: [memory.submit] }\n'
      + '  - { name: b, produces: [docs/b.md] }\n  - { name: c, include: retrospective }\n'))]);
    assert.equal(result.code, 0, result.lines.join('\n'));
  });

  it('empty-phase: a phase that declares none of include, actions, produces and approval', () => {
    failsWith('empty-phase', [...FOUNDATION, withWorkflow('flow',
      FLOW('  - { name: a, description: x }\n'))]);
  });

  it('empty-phase: a phase that declares only an approval is a checkpoint, not empty (task-038)',
    () => {
      const result = lint([BASE_WITH_APPROVER, SOFTWARE_COMPOSABLE, withWorkflow('flow',
        FLOW('  - { name: a, role: approver, approval: { by_role: approver } }\n'))]);
      assert.equal(result.code, 0, result.lines.join('\n'));
    });

  it('include: a path, a file name, or a workflow neither shipped nor a slot', () => {
    failsWith('include', [...FOUNDATION, withWorkflow('flow',
      FLOW('  - { name: a, include: workflows/built-in/retrospective.yaml }\n'))]);
    failsWith('include', [...FOUNDATION, withWorkflow('flow',
      FLOW('  - { name: a, include: hotfix }\n'))]);
  });

  it('include: a workflow of a pack that is required only transitively is not enough', () => {
    const api = { id: 'blueprint/api', workflows: ['api-review'] };
    const web = { id: 'blueprint/web', requires: ['base@^1', 'blueprint/api@^1'] };
    const cli = { id: 'blueprint/cli', requires: ['base@^1', 'blueprint/web@^1'],
      workflows: ['ship'], extraFiles: { 'workflows/ship.yaml': 'format: 1\nname: ship\n'
        + 'kind: sub\nphases:\n  - { name: a, include: api-review }\n' } };
    failsWith('include', [...FOUNDATION, KANBAN, api, web, cli]);
  });

  it('life-cycle-includes: software\'s sw-life-cycle and a methodology\'s delivery (§9)', () => {
    failsWith('life-cycle-includes', [BASE, { ...SOFTWARE_COMPOSABLE, extraFiles: {
      ...SOFTWARE_COMPOSABLE.extraFiles, 'workflows/sw-life-cycle.yaml': 'format: 1\nname: sw-life-cycle\nkind: main\nphases:\n'
        + '  - { name: delivery, include: delivery }\n' } }, KANBAN]);
    failsWith('life-cycle-includes', [...FOUNDATION, { ...KANBAN, extraFiles: {
      'workflows/delivery.yaml': DELIVERY.replace(/ {2}- \{ name: retrospective[^\n]*\n/, '') } }]);
  });

  describe('life-cycle-includes after dl-026 and dl-027 (task-051)', () => {
    const SOFTWARE_RELEASE: PackSpec = { ...SOFTWARE_COMPOSABLE, fragments: ['memory'],
      memoryTemplates: ['release'],
      extraFiles: { ...SOFTWARE_COMPOSABLE.extraFiles, 'fragments/memory.yaml': 'format: 1\n'
        + 'types:\n  release:\n    path: "docs/release/{id}.md"\n    id_pattern: "rel-{n}"\n'
        + '    template: { file: memory/templates/built-in/release.md,\n'
        + '      frontmatter: { required: [version] } }\n',
      'memory-templates/release.md': '---\ntype: release\nformat: 1\nversion: ""\n'
        + 'release-line: ""\n---\n' } };
    const WHERE = 'where: { status: [in-development, releasing] }';
    const RELEASE = `{ name: release, iterate_over: release, ${WHERE}, include: release }`;
    const sub = subWorkflow;
    const stemOf = (file: string): string => file.slice('workflows/'.length, -'.yaml'.length);
    /** A methodology requiring software, its delivery and subs as given. */
    const nested = (files: Record<string, string>, extra: Partial<PackSpec> = {}): PackSpec => ({
      ...KANBAN, workflows: Object.keys(files).map(stemOf), ...extra,
      extraFiles: { ...files, ...extra.extraFiles } });
    /** A methodology without software, its delivery in the conditional part (spec-001 §6.5). */
    const flowLike = (files: Record<string, string>, always: string[]): PackSpec => ({
      id: 'methodology/flow', workflows: always,
      manifest: { conditional: [{ with: 'software@^1', contents: { workflows: Object.keys(files)
        .map(stemOf).filter((name) => !always.includes(name)) } }] },
      extraFiles: files });
    const tree = (methodology: PackSpec): PackSpec[] => [BASE, SOFTWARE_RELEASE, methodology];
    const passes = (methodology: PackSpec): void => {
      const result = lint(tree(methodology));
      assert.equal(result.code, 0, result.lines.join('\n'));
    };

    it('passes release and retrospective reached through subs, at any depth, from several '
      + 'phases (dl-026 D1)', () => {
      passes(nested({
        'workflows/delivery.yaml': sub('delivery', ['{ name: one, include: sprint }',
          '{ name: two, include: sprint }']),
        'workflows/sprint.yaml': sub('sprint', ['{ name: work, include: wrap }',
          '{ name: retrospective, include: retrospective }']),
        'workflows/wrap.yaml': sub('wrap', [RELEASE]) }));
    });

    it('passes and terminates on an include cycle among the pack\'s subs', () => {
      passes(nested({
        'workflows/delivery.yaml': sub('delivery', ['{ name: a, include: ping }']),
        'workflows/ping.yaml': sub('ping', ['{ name: b, include: pong }', RELEASE]),
        'workflows/pong.yaml': sub('pong', ['{ name: c, include: ping }',
          '{ name: retrospective, include: retrospective }']) }));
    });

    it('reports a phase including release without iterate_over, with another status, or with a '
      + 'key that is no field of the composed release (dl-027 D1, D3)', () => {
      const delivery = (release: string): Record<string, string> => ({
        'workflows/delivery.yaml': sub('delivery', [release,
          '{ name: retrospective, include: retrospective }']) });
      failsWith('life-cycle-includes', tree(nested(delivery('{ name: r, include: release }'))));
      assert.ok(lint(tree(nested(delivery('{ name: r, include: release }')))).lines.some((line) =>
        line.endsWith('life-cycle-includes: methodology/kanban: workflows/delivery.yaml: phase r '
          + 'includes release, so it iterates over release with where: { status: [in-development, '
          + 'releasing] } (spec-001 §9, dl-027 D1)')));
      failsWith('life-cycle-includes', tree(nested(delivery('{ name: r, iterate_over: release, '
        + 'where: { status: [in-development] }, include: release }'))));
      failsWith('life-cycle-includes', tree(nested(delivery('{ name: r, iterate_over: release, '
        + 'where: { status: [in-development, releasing], sprint: x }, include: release }'))));
      passes(nested(delivery('{ name: r, iterate_over: release, where: { status: [releasing, '
        + 'in-development], version: "1", release-line: v1, type: release }, include: release }')));
    });

    it('characterization (green on main, which checks no where): passes a key the '
      + 'methodology\'s own tightening adds to release (dl-027 D1)', () => {
      passes(nested({ 'workflows/delivery.yaml': sub('delivery', ['{ name: r, iterate_over: '
        + 'release, where: { status: [in-development, releasing], sprint: x }, include: release }',
      '{ name: retrospective, include: retrospective }']) }, { fragments: ['memory'],
        manifest: { formats: { workflow: 1, memory: 1 } },
        extraFiles: { 'fragments/memory.yaml': 'format: 1\ntypes:\n  release:\n    template:\n'
          + '      frontmatter:\n        required: [sprint]\n' } }));
    });

    it('reports a conditional delivery reaching a workflow of contents (spec-001 §18)', () => {
      const methodology = flowLike({
        'workflows/delivery.yaml': sub('delivery', [RELEASE, '{ name: a, include: shared }',
          '{ name: retrospective, include: retrospective }']),
        'workflows/shared.yaml': sub('shared', ['{ name: s, produces: [x.md] }']),
        'workflows/board.yaml': sub('board', ['{ name: b, produces: [y.md] }']) },
      ['board', 'shared']);
      failsWith('life-cycle-includes', [BASE, SOFTWARE_RELEASE, KANBAN, methodology]);
      assert.ok(lint([BASE, SOFTWARE_RELEASE, KANBAN, methodology]).lines.some((line) =>
        line.includes('phase a includes shared, which the pack ships in another part than '
          + 'delivery')));
    });

    it('characterization (green on main, which checks no where): passes a conditional delivery '
      + 'whose where uses a field of software\'s release, software not being required', () => {
      const result = lint([BASE, SOFTWARE_RELEASE, KANBAN, flowLike({
        'workflows/delivery.yaml': sub('delivery', ['{ name: r, iterate_over: release, where: { '
          + 'status: [in-development, releasing], version: "1" }, include: release }',
        '{ name: retrospective, include: retrospective }']),
        'workflows/board.yaml': sub('board', ['{ name: b, produces: [y.md] }']) }, ['board'])]);
      assert.equal(result.code, 0, result.lines.join('\n'));
    });

    it('characterization: release reached by no path is reported; a pack workflow delivery does '
      + 'not reach is not checked', () => {
      failsWith('life-cycle-includes', tree(nested({ 'workflows/delivery.yaml': sub('delivery',
        ['{ name: retrospective, include: retrospective }']) })));
      passes(nested({
        'workflows/delivery.yaml': sub('delivery', [RELEASE,
          '{ name: retrospective, include: retrospective }']),
        'workflows/aside.yaml': sub('aside', ['{ name: r, include: release }']) }));
    });
  });

  it('role: a phase role or approval.by_role not in team.roles', () => {
    const base = BASE_WITH_APPROVER;
    assert.equal(lint([base, SOFTWARE_COMPOSABLE, withWorkflow('flow',
      FLOW('  - { name: a, produces: [x.md], '
      + 'approval: { by_role: approver } }\n'))]).code, 0);
    failsWith('role', [base, SOFTWARE_COMPOSABLE, withWorkflow('flow',
      FLOW('  - { name: a, produces: [x.md], role: developer }\n'))]);
    failsWith('role', [base, SOFTWARE_COMPOSABLE, withWorkflow('flow',
      FLOW('  - { name: a, produces: [x.md], approval: { by_role: owner } }\n'))]);
  });

  it('memory-type: an element or iterate_over that no memory fragment declares', () => {
    failsWith('memory-type', [...FOUNDATION, withWorkflow('flow',
      FLOW('  - { name: a, produces: [x.md] }\n', 'element: ticket\n'))]);
    failsWith('memory-type', [...FOUNDATION, withWorkflow('flow',
      FLOW('  - { name: a, iterate_over: ticket, include: retrospective }\n'))]);
  });

  it('directive: a roles fragment naming a directive nobody ships', () => {
    failsWith('directive', [...FOUNDATION, { ...KANBAN, fragments: ['roles'],
      extraFiles: { 'fragments/roles.yaml': 'format: 1\nassignments:\n  developer: [tdd]\n' } }]);
    assert.equal(lint([...FOUNDATION, { ...KANBAN, fragments: ['roles'], directives: ['tdd'],
      extraFiles: { 'fragments/roles.yaml': 'format: 1\nassignments:\n  developer: [tdd]\n' } }])
      .code, 0);
  });

  it('the composer refuses what these rules reject (spec-001 §17, §18)', () => {
    withPackTree([...FOUNDATION, withWorkflow('flow', FLOW('  - { name: a, description: x }\n'))],
      (root) => {
        copyFileSync(FIXTURE_CATALOG, join(root, 'catalog.yaml'));
        assert.throws(() => composeDocuments(root, loadCatalog(join(root, 'catalog.yaml')),
          ['methodology/kanban'], {}), /declares none of include, actions, produces and approval/);
      });
  });
});

describe('memory-fragment (spec-001 §7.5, §18)', () => {
  /** blueprint/x defining type x with the given frontmatter lines. */
  const defining = (frontmatter: string): PackSpec => ({ id: 'blueprint/x', fragments: ['memory'],
    memoryTemplates: ['x'], extraFiles: { 'fragments/memory.yaml': 'format: 1\ntypes:\n  x:\n'
      + '    path: x/{id}.md\n    id_pattern: "x-{n}"\n    template:\n'
      + `      file: memory/templates/built-in/x.md\n      frontmatter:\n${frontmatter}` } });
  const EXEMPT = '        required: [id]\n        exempt: { id: [x-1] }\n';
  const OUTSIDE = '        required: [id]\n        not_applicable_allowed: [owner]\n';
  const LISTS = '        required: [id]\n        lists: [tags]\n';

  it('passes sets that name fields of the fragment\'s own required', () => {
    const result = lint([...CLEAN, defining('        required: [id, owner]\n'
      + '        not_applicable_allowed: [owner]\n        lists: [owner]\n')]);
    assert.equal(result.code, 0, result.lines.join('\n'));
  });

  it('reports a type defined without template.frontmatter.required, through its compositions '
    + '(task-044)', () => {
    const bare: PackSpec = { id: 'blueprint/x', fragments: ['memory'], memoryTemplates: ['x'],
      extraFiles: { 'fragments/memory.yaml': 'format: 1\ntypes:\n  x:\n'
        + '    path: x/{id}.md\n    id_pattern: "x-{n}"\n'
        + '    template: { file: memory/templates/built-in/x.md }\n' } };
    const result = lint([...CLEAN, bare]);
    assert.deepEqual(rules(result), ['compose'], result.lines.join('\n'));
    assert.match(result.lines.join('\n'),
      /type x.*template\.frontmatter\.required.*spec-001 §7\.5/);
  });

  for (const [label, frontmatter] of [['exempt', EXEMPT],
    ['not_applicable_allowed outside required', OUTSIDE], ['lists outside required', LISTS]]) {
    it(`reports ${label}, and the composer refuses it`, () => {
      const result = lint([...CLEAN, defining(frontmatter ?? '')]);
      assert.deepEqual(rules(result), ['memory-fragment'], result.lines.join('\n'));
      // The line of the offending key in fragments/memory.yaml (its 10th line).
      assert.equal(result.problems.find((problem) => problem.rule === 'memory-fragment')?.line,
        10, result.lines.join('\n'));
      withPackTree([...CLEAN, defining(frontmatter ?? '')], (root) => {
        copyFileSync(FIXTURE_CATALOG, join(root, 'catalog.yaml'));
        assert.throws(() => composeDocuments(root, loadCatalog(join(root, 'catalog.yaml')),
          ['methodology/kanban', 'blueprint/x'], {}), /type x.*(exempt|owner|tags)/);
      });
    });
  }
});

/** The compose and overlay problems: each pack file and the composition named. */
const messages = (result: CheckPacksResult): string[] =>
  result.problems.filter((problem) => problem.rule === 'compose' || problem.rule === 'overlay')
    .map((problem) => `${problem.file}: ${problem.message.slice(0, problem.message.indexOf(':'))}`)
    .sort();

describe('F3.5 overlays and lone packs', () => {
  const directive = (id: string): Partial<PackSpec> => ({ directives: [id],
    extraFiles: { [`directives/${id}.md`]: `---\nid: ${id}\nformat: 1\n---\n# ${id}\n` } });
  const overlay = (id: string, extra: Partial<PackSpec> = {}): PackSpec => ({ id, ...extra });

  it('passes overlays that compose with every methodology', () => {
    const result = lint([...FOUNDATION, KANBAN, overlay('team-mode/solo'), overlay('stage/mvp')]);
    assert.equal(result.code, 0, result.lines.join('\n'));
  });

  it('overlay: a team-mode and a stage that ship one directive (spec-001 §7.6)', () => {
    const result = lint([...FOUNDATION, KANBAN, overlay('team-mode/solo', directive('review')),
      overlay('stage/mvp', directive('review'))]);
    assert.equal(result.code, 1, result.lines.join('\n'));
    assert.deepEqual(rules(result), ['overlay']);
    assert.ok(result.lines.some((line) => line.includes(
      'base + methodology/kanban + team-mode/solo + stage/mvp:')), result.lines.join('\n'));
    assert.deepEqual([...new Set(result.problems.map((problem) => problem.file))].sort(),
      ['packs/stage/mvp/pack.yaml', 'packs/team-mode/solo/pack.yaml'], 'both overlays are named');
  });

  it('compose: a pack that needs software is composed with base and the first methodology', () => {
    const result = lint([...FOUNDATION, KANBAN, { id: 'blueprint/web',
      requires: ['base@^1', 'software@^1'], ...directive('security') }]);
    assert.deepEqual(messages(result),
      ['packs/blueprint/web/pack.yaml: base + methodology/kanban + blueprint/web'],
      result.lines.join('\n'));
  });

  // spec-001 §3: without software, a composition needs no methodology (task-031).

  it('compose: base alone, when the tree holds no methodology', () => {
    const files = { ...BASE.extraFiles, 'fragments/dna.yaml': 'format: 1\nproject:\n  name: x\n'
      + 'team:\n  agents:\n    - { name: a, approval_authority: true }\n' };
    const result = lint([{ ...BASE, extraFiles: files }]);
    assert.deepEqual(messages(result), ['packs/base/pack.yaml: base'], result.lines.join('\n'));
  });

  it('overlay: a team-mode and a stage that ship one directive, with no methodology', () => {
    const result = lint([BASE, overlay('team-mode/solo', directive('review')),
      overlay('stage/mvp', directive('review'))]);
    assert.deepEqual(messages(result), ['packs/stage/mvp/pack.yaml: base + team-mode/solo + '
      + 'stage/mvp', 'packs/team-mode/solo/pack.yaml: base + team-mode/solo + stage/mvp'],
    result.lines.join('\n'));
  });

  it('compose: a pack that does not need software is composed with base alone', () => {
    const result = lint([...FOUNDATION, KANBAN, { id: 'blueprint/web',
      ...directive('security') }]);
    assert.deepEqual(messages(result), ['packs/blueprint/web/pack.yaml: base + blueprint/web'],
      result.lines.join('\n'));
  });

  it('compose: software, reached through the methodology that requires it; base alone clean', () => {
    const result = lint([BASE, { ...SOFTWARE_COMPOSABLE, agentsSection: true,
      extraFiles: { ...SOFTWARE_COMPOSABLE.extraFiles, 'agents/section.md': '# Software\n' } },
    KANBAN]);
    assert.deepEqual(messages(result),
      ['packs/methodology/kanban/pack.yaml: base + methodology/kanban'], result.lines.join('\n'));
  });

  it('compose: nothing needing software is composed when the tree holds no methodology', () => {
    const result = lint([BASE, { ...SOFTWARE_COMPOSABLE, agentsSection: true,
      extraFiles: { ...SOFTWARE_COMPOSABLE.extraFiles, 'agents/section.md': '# Software\n' } }]);
    assert.deepEqual(messages(result), [], result.lines.join('\n'));
  });

  // Both legs of a pack with a conditional part (spec-001 §15, plan-039 R2): its part ships the
  // directive determinism, which software ships too, so only the leg with software is refused.
  const clashing = { workflows: ['delivery'], directives: ['determinism'] };
  const clashFiles = { 'workflows/delivery.yaml': DELIVERY,
    'directives/determinism.md': '---\nid: determinism\nformat: 1\n---\n# determinism\n' };
  const clashFormats = { manifest: { formats: { workflow: 1, directive: 1 } } };

  it('compose: a methodology with a conditional part, with and without software', () => {
    const result = lint([BASE, SOFTWARE_FULL, KANBAN, flow(clashing, clashFiles, clashFormats)]);
    assert.deepEqual(messages(result),
      ['packs/methodology/flow/pack.yaml: base + software + methodology/flow'],
      result.lines.join('\n'));
  });

  it('overlay: a combination holding a conditional part gets its leg with software', () => {
    const result = lint([BASE, SOFTWARE_FULL, KANBAN, flow(clashing, clashFiles, clashFormats),
      overlay('stage/mvp')]);
    assert.deepEqual(messages(result).filter((line) => line.startsWith('packs/stage/')),
      ['packs/stage/mvp/pack.yaml: base + software + methodology/flow + stage/mvp'],
      result.lines.join('\n'));
  });

  it('compose: the methodology\'s own conflicts count too in that choice', () => {
    const blueprint: PackSpec = { id: 'blueprint/x', workflows: ['x'],
      manifest: { formats: { workflow: 1, directive: 1 }, conditional: [{ with: 'software@^1',
        contents: { directives: ['determinism'] } }] },
      extraFiles: { 'directives/determinism.md': clashFiles['directives/determinism.md'] } };
    const result = lint([BASE, SOFTWARE_FULL, KANBAN,
      flow(undefined, undefined, { conflicts: ['blueprint/x'] }), blueprint]);
    assert.deepEqual(messages(result),
      ['packs/blueprint/x/pack.yaml: base + software + methodology/kanban + blueprint/x'],
      result.lines.join('\n'));
  });

  it('compose: another pack\'s leg with software takes the first methodology it allows', () => {
    const blueprint: PackSpec = { id: 'blueprint/x', workflows: ['x'],
      conflicts: ['methodology/flow'],
      manifest: { formats: { workflow: 1, directive: 1 }, conditional: [{ with: 'software@^1',
        contents: { directives: ['determinism'] } }] },
      extraFiles: { 'directives/determinism.md': clashFiles['directives/determinism.md'] } };
    const result = lint([BASE, SOFTWARE_FULL, KANBAN, flow(), blueprint]);
    assert.deepEqual(messages(result),
      ['packs/blueprint/x/pack.yaml: base + software + methodology/kanban + blueprint/x'],
      result.lines.join('\n'));
  });
});

describe('F3.5 secrets', () => {
  it('the composer judges the files as written, never a value given with --param', () => {
    const labelled = { ...KANBAN, manifest: { parameters: {
      label: { type: 'string', description: 'x' } } },
      extraFiles: { 'workflows/delivery.yaml': `${DELIVERY}description: "{{label}}"\n` } };
    withPackTree([...FOUNDATION, labelled], (root) => {
      copyFileSync(FIXTURE_CATALOG, join(root, 'catalog.yaml'));
      const value = ['Zm9vYmFyQmF6', 'cXV4MTIzNDU2', 'Nzg5MEFC'].join('');
      assert.doesNotThrow(() => composeDocuments(root, loadCatalog(join(root, 'catalog.yaml')),
        ['methodology/kanban'], { label: value }));
    });
  });

  it('secret: a private key block in a pack file, and the composer refuses it too', () => {
    const block = ['-----BEGIN ', 'OPENSSH PRIVATE', ' KEY-----'].join('');
    failsWith('secret', [...FOUNDATION, { ...KANBAN,
      extraFiles: { 'README.md': `${KANBAN_README}\n${block}\n` } }]);
    const leaky = withWorkflow('flow', FLOW(`  - { name: a, produces: [x.md], note: "${block}" }\n`));
    withPackTree([...FOUNDATION, leaky], (root) => {
      copyFileSync(FIXTURE_CATALOG, join(root, 'catalog.yaml'));
      assert.throws(() => composeDocuments(root, loadCatalog(join(root, 'catalog.yaml')),
        ['methodology/kanban'], {}), /private key block/);
    });
  });
});

// plan-066 task (D), task-085: the lint per entry at format 2.
describe('format 2: conditional entries, tensions, scopes and mcp (spec-001 §6.5, §18)', () => {
  const directive = (id: string, body = `# ${id}\n`): string =>
    `---\nid: ${id}\nformat: 1\n---\n${body}`;
  const SW: PackSpec = { ...SOFTWARE_COMPOSABLE, manifest: { parameters: {
    sw_param: { type: 'string', default: 'swx', description: 'software parameter' } } } };
  const G: PackSpec = { id: 'governance/g', directives: ['g-rule'], manifest: { parameters: {
    g_param: { type: 'string', default: 'gx', description: 'governance parameter' } } } };
  const I: PackSpec = { id: 'phase/inception/i', workflows: ['inception'] };
  /** A phase pack naming a pack of an earlier slot. */
  const R: PackSpec = { id: 'phase/release/r', format: 2, workflows: ['release'],
    conditional: [{ with: 'phase/inception/i@^1', directives: ['r-i'] }] };
  /** A stage: an entry with software, one with a pack of an earlier axis, a tension. */
  function stage(extra: Partial<PackSpec> = {}): PackSpec {
    return { id: 'stage/s', format: 2, workflows: ['s-board'],
      conditional: [{ with: 'software@^1', directives: ['s-sw'] },
        { with: 'governance/g@^1', directives: ['s-gov'] }],
      tensions: [{ pack: 'methodology/kanban', resolution: 'Keep the board small.' }],
      ...extra,
      extraFiles: { 'directives/s-sw.md': directive('s-sw', '# {{sw_param}}\n'),
        'directives/s-gov.md': directive('s-gov', '# {{g_param}}\n'), ...extra.extraFiles } };
  }
  const TREE = (...more: PackSpec[]): PackSpec[] => [BASE, SW, KANBAN, G, I, R, ...more];
  /** The problems of one rule, as `file: message`. */
  const of = (result: CheckPacksResult, rule: string): string[] => result.problems
    .filter((problem) => problem.rule === rule)
    .map((problem) => `${problem.file}: ${problem.message}`);
  const S_YAML = 'packs/stage/s/pack.yaml';

  it('passes two entries, a phase pack naming an earlier slot, and a tension', () => {
    const result = lint(TREE(stage()));
    assert.equal(result.code, 0, result.lines.join('\n'));
  });

  it('conditional: a with naming no pack directory, the pack itself, or a pack id twice', () => {
    type Entries = NonNullable<PackSpec['conditional']>;
    const one = (entries: Entries, extra: Partial<PackSpec> = {}): string[] => {
      // s-gov plain: only an entry with governance/g sees g_param.
      const result = lint(TREE(stage({ conditional: entries, ...extra, extraFiles: {
        'directives/s-gov.md': directive('s-gov'), ...extra.extraFiles } })));
      assert.deepEqual(rules(result), ['conditional'], result.lines.join('\n'));
      return of(result, 'conditional');
    };
    assert.deepEqual(one([{ with: 'software@^1', directives: ['s-sw'] },
      { with: 'blueprint/none@^1', directives: ['s-gov'] }]), [`${S_YAML}: stage/s: its entry `
      + 'with blueprint/none@^1 names blueprint/none, which has no pack directory in the tree '
      + '(spec-001 §18)']);
    assert.deepEqual(one([{ with: 'software@^1', directives: ['s-sw'] },
      { with: 'stage/s@^1', directives: ['s-gov'] }]),
    [`${S_YAML}: stage/s: its entry with stage/s@^1 names the pack itself (spec-001 §6.5)`]);
    assert.deepEqual(one([{ with: 'governance/g@^1', directives: ['s-sw'] },
      { with: 'governance/g@^1', directives: ['s-gov'] }], { extraFiles: {
      'directives/s-sw.md': directive('s-sw') } }), [`${S_YAML}: stage/s: its entry with `
      + 'governance/g@^1 names governance/g, which an earlier entry names (spec-001 §18)']);
  });

  it('conditional: a with naming a pack of requires or conflicts', () => {
    const requires = lint(TREE(stage({ requires: ['base@^1', 'governance/g@^1'] })));
    assert.deepEqual(of(requires, 'conditional'), [`${S_YAML}: stage/s: its entry with `
      + 'governance/g@^1 names governance/g, which its requires lists (spec-001 §6.5)'],
    requires.lines.join('\n'));
    const conflicts = lint(TREE(stage({ conflicts: ['governance/g'] })));
    assert.deepEqual(of(conflicts, 'conditional'), [`${S_YAML}: stage/s: its entry with `
      + 'governance/g@^1 names governance/g, which its conflicts lists (spec-001 §6.5)'],
    conflicts.lines.join('\n'));
  });

  it('conditional: a with naming a pack never composed with it, or not always earlier', () => {
    const T: PackSpec = { id: 'stage/t', workflows: ['t-board'] };
    const Q: PackSpec = { id: 'phase/release/q', workflows: ['release'] };
    const A: PackSpec = { id: 'blueprint/a', directives: ['a'] };
    const entry = (id: string, withId: string, extra: Partial<PackSpec> = {}): PackSpec => ({
      id, format: 2, ...extra, conditional: [{ with: `${withId}@^1`, directives: ['e'] }] });
    const cases: [PackSpec[], string, string][] = [
      // An axis of cardinality one, or the same slot: the entry is never active (§3, §6.5).
      [[T, entry('stage/s', 'stage/t', { workflows: ['s-board'] })], 'stage/s',
        'stage/t, which never composes with it (spec-001 §3, §6.5)'],
      [[Q, entry('phase/release/p', 'phase/release/q', { workflows: ['release'] })],
        'phase/release/p', 'phase/release/q, which never composes with it (spec-001 §3, §6.5)'],
      // An axis of cardinality many: Kahn's order counts requires only (§7.1).
      [[A, entry('blueprint/b', 'blueprint/a', { directives: ['b'] })], 'blueprint/b',
        'blueprint/a, not always composed earlier (spec-001 §7.1)'],
      // A later axis, a later slot.
      [[T, entry('blueprint/b', 'stage/t', { directives: ['b'] })], 'blueprint/b',
        'stage/t, not always composed earlier (spec-001 §7.1)'],
      [[entry('phase/inception/j', 'phase/release/r', { workflows: ['inception'] })],
        'phase/inception/j', 'phase/release/r, not always composed earlier (spec-001 §7.1)'],
    ];
    for (const [more, pack, tail] of cases) {
      const result = lint(TREE(...more));
      const withId = tail.slice(0, tail.indexOf(','));
      assert.deepEqual(of(result, 'conditional'), [`packs/${pack}/pack.yaml: ${pack}: its entry `
        + `with ${withId}@^1 names ${tail}`], result.lines.join('\n'));
    }
  });

  it('conditional: a with naming base, which every non-foundation pack requires', () => {
    const result = lint(TREE({ id: 'blueprint/b', format: 2, directives: ['b'],
      conditional: [{ with: 'base@^1', directives: ['e'] }] }));
    assert.deepEqual(rules(result), ['conditional'], result.lines.join('\n'));
    assert.deepEqual(of(result, 'conditional'), ['packs/blueprint/b/pack.yaml: blueprint/b: its '
      + 'entry with base@^1 names base, which its requires lists (spec-001 §6.5)']);
  });

  it('conditional: the order rule is skipped when catalog.yaml does not load', () => {
    const late: PackSpec = { id: 'blueprint/b', format: 2, directives: ['b'],
      conditional: [{ with: 'stage/t@^1', directives: ['e'] }] };
    const result = lint(TREE(late, { id: 'stage/t', workflows: ['t-board'] }),
      (root) => rmSync(join(root, 'catalog.yaml')));
    assert.deepEqual(of(result, 'conditional'), [], result.lines.join('\n'));
  });

  it('tensions: the pack itself, a pack twice, a pack of conflicts, no pack directory', () => {
    const tensions = (entries: { pack: string }[], extra: Partial<PackSpec> = {}): string[] => {
      const result = lint(TREE(stage({ ...extra, tensions: entries.map((entry) => ({ ...entry,
        resolution: 'With care.' })) })));
      assert.deepEqual(rules(result), ['tensions'], result.lines.join('\n'));
      return of(result, 'tensions');
    };
    assert.deepEqual(tensions([{ pack: 'stage/s' }]),
      [`${S_YAML}: stage/s: its tension with stage/s names the pack itself (spec-001 §18)`]);
    assert.deepEqual(tensions([{ pack: 'methodology/kanban' }, { pack: 'methodology/kanban@^1' }]),
      [`${S_YAML}: stage/s: its tension with methodology/kanban@^1 names methodology/kanban, `
        + 'which an earlier tension names (spec-001 §18)']);
    assert.deepEqual(tensions([{ pack: 'methodology/kanban' }],
      { conflicts: ['methodology/kanban'] }), [`${S_YAML}: stage/s: its tension with `
      + 'methodology/kanban names methodology/kanban, which its conflicts lists (spec-001 §18)']);
    assert.deepEqual(tensions([{ pack: 'blueprint/none' }]), [`${S_YAML}: stage/s: its tension `
      + 'with blueprint/none names blueprint/none, which has no pack directory in the tree '
      + '(spec-001 §18)']);
  });

  it('tensions: checked when catalog.yaml does not load', () => {
    const result = lint(TREE(stage({ tensions: [{ pack: 'stage/s', resolution: 'x' }] })),
      (root) => rmSync(join(root, 'catalog.yaml')));
    assert.deepEqual(of(result, 'tensions'),
      [`${S_YAML}: stage/s: its tension with stage/s names the pack itself (spec-001 §18)`]);
  });

  it('fragment-order and mcp: mcp last is in order, mcp first is not; mcp is refused', () => {
    const mcp = (fragments: string[]): PackSpec => ({ id: 'blueprint/m', format: 2,
      directives: ['m'], fragments,
      extraFiles: { 'fragments/mcp.yaml': 'format: 1\n', 'fragments/dna.yaml': 'format: 1\n' } });
    const last = lint(TREE(mcp(['dna', 'mcp'])));
    // Exactly mcp: the pack's own rule reported it, so no compose problem follows.
    assert.deepEqual(rules(last), ['mcp'], last.lines.join('\n'));
    assert.deepEqual(of(last, 'mcp'), ['packs/blueprint/m/pack.yaml: blueprint/m: ships the mcp '
      + 'kind, which no WingFoil release reads yet (spec-001 §7.8); refused until its tooling '
      + '(plan-066 ruling 6)']);
    const first = lint(TREE(mcp(['mcp', 'dna'])));
    assert.deepEqual(rules(first), ['fragment-order', 'mcp'], first.lines.join('\n'));
    assert.deepEqual(of(first, 'fragment-order'), ['packs/blueprint/m/pack.yaml: blueprint/m: '
      + 'contents.fragments must keep the order dna, roles, memory, mcp']);
  });

  it('mcp: in formats alone', () => {
    const result = lint(TREE({ id: 'blueprint/m', format: 2, directives: ['m'],
      manifest: { formats: { directive: 1, mcp: 1 } } }));
    assert.deepEqual(rules(result), ['formats', 'mcp'], result.lines.join('\n'));
  });

  it('parameter-scope: each entry its own with pack\'s parameters, no other entry\'s', () => {
    const swInGov = lint(TREE(stage({ extraFiles: {
      'directives/s-gov.md': directive('s-gov', '# {{sw_param}}\n') } })));
    assert.deepEqual(of(swInGov, 'parameter-scope'), ['packs/stage/s/directives/s-gov.md: '
      + 'packs/stage/s/directives/s-gov.md: {{sw_param}} names no parameter in the scope of '
      + 'stage/s\'s entry with governance/g@^1'], swInGov.lines.join('\n'));
    const govInSw = lint(TREE(stage({ extraFiles: {
      'directives/s-sw.md': directive('s-sw', '# {{g_param}}\n') } })));
    assert.deepEqual(of(govInSw, 'parameter-scope'), ['packs/stage/s/directives/s-sw.md: '
      + 'packs/stage/s/directives/s-sw.md: {{g_param}} names no parameter in the scope of '
      + 'stage/s\'s entry with software@^1'], govInSw.lines.join('\n'));
    const always = lint(TREE(stage({ extraFiles: {
      'workflows/s-board.yaml': 'format: 1\nname: s-board\nkind: sub\ndescription: "{{g_param}}"\n',
    } })));
    assert.deepEqual(of(always, 'parameter-scope'), ['packs/stage/s/workflows/s-board.yaml: '
      + 'packs/stage/s/workflows/s-board.yaml: {{g_param}} names no parameter in the scope of '
      + 'stage/s'], always.lines.join('\n'));
  });
});

// task-122: format 3's extras/ and the formats rule of the bindings fragment, both ways (spec-004
// §3.5, §4); its interim refusal is lifted by task-123. The rule ids are the build's: each test
// takes the id from the rule's own function and checks that the lint reports it.
describe('format 3: extras/ and formats.bindings (spec-004 §3.5, §4; task-122)', () => {
  const GATE = 'github/workflows/pull-request-gate.yml';
  const GATE_TEXT = 'name: gate\non: pull_request\njobs:\n  gate:\n    runs-on: ubuntu-latest\n';
  const TEMPLATE = 'github/pull_request_template.md';

  /** methodology/kanban at format 3, listing `listed` in contents.extras, with `files` there. */
  function withExtras(listed: string[], files: Record<string, string>): PackSpec {
    return { ...KANBAN, format: 3, manifest: { contents: { workflows: ['delivery'],
      extras: listed } },
    extraFiles: Object.fromEntries(Object.entries(files)
      .map(([path, text]) => [`extras/${path}`, text])) };
  }

  /** The PackLike the rules read, from the manifest the helper writes. */
  function packLike(spec: PackSpec): PackLike {
    const path = `packs/${spec.id}`;
    const source = parseYaml(stringify(manifestFor(spec)), `${path}/pack.yaml`);
    return { id: spec.id, path, manifest: source.data as PackManifest, source };
  }

  /** extrasProblems on the tree the lint reads, and the lint's result on it. */
  function extras(spec: PackSpec): { unit: Problem[]; result: CheckPacksResult } {
    let unit: Problem[] = [];
    const result = lint([...FOUNDATION, spec], (root) => {
      unit = extrasProblems(root, packLike(spec));
    });
    return { unit, result };
  }

  const text = (problems: Problem[]): string => problems
    .map((problem) => `${problem.file}: ${problem.message}`).join('\n');

  /** The lint fails on extras/ with exactly the rule extrasProblems reports, naming `path`. */
  function extrasFails(spec: PackSpec, path: string): void {
    const { unit, result } = extras(spec);
    assert.ok(unit.length > 0, 'extrasProblems reports it');
    assert.ok(text(unit).includes(path), text(unit));
    assert.equal(result.code, 1, result.lines.join('\n'));
    assert.deepEqual(rules(result), [...new Set(unit.map((problem) => problem.rule))].sort(),
      result.lines.join('\n'));
  }

  it('passes a format-3 pack whose extras, nested, are each listed once', () => {
    const spec = withExtras([GATE, TEMPLATE], { [GATE]: GATE_TEXT, [TEMPLATE]: '## Summary\n' });
    const { unit, result } = extras(spec);
    assert.deepEqual(unit, []);
    assert.equal(result.code, 0, result.lines.join('\n'));
  });

  it('extras: a file under extras/ not listed, at any depth', () => {
    extrasFails(withExtras([GATE], { [GATE]: GATE_TEXT, 'github/other.yml': 'x: 1\n' }),
      'github/other.yml');
    extrasFails(withExtras([GATE], { [GATE]: GATE_TEXT, 'notes.txt': 'x\n' }), 'notes.txt');
  });

  it('extras: a listed path that is missing, or that is a directory', () => {
    extrasFails(withExtras([GATE, 'github/missing.yml'], { [GATE]: GATE_TEXT }),
      'github/missing.yml');
    extrasFails(withExtras([GATE, 'github/workflows'], { [GATE]: GATE_TEXT }),
      'github/workflows');
  });

  it('extras: a path listed twice fails the lint, and extrasProblems names it', () => {
    const { unit, result } = extras(withExtras([GATE, GATE], { [GATE]: GATE_TEXT }));
    assert.ok(text(unit).includes(GATE), text(unit));
    assert.equal(result.code, 1, result.lines.join('\n'));
  });

  it('layout: a segment of extras/ starting with a dot (spec-001 §6.1)', () => {
    const { result } = extras(withExtras([GATE],
      { [GATE]: GATE_TEXT, '.github/workflows/gate.yml': GATE_TEXT }));
    assert.equal(result.code, 1, result.lines.join('\n'));
    assert.ok(rules(result).includes('layout'), result.lines.join('\n'));
    assert.ok(!rules(result).includes('schema'), result.lines.join('\n'));
  });

  it('schema: contents.extras below format 3', () => {
    failsWith('schema', [...FOUNDATION, { ...withExtras([GATE], { [GATE]: GATE_TEXT }),
      format: 2 }]);
  });

  it('secret: a private key block in an extra', () => {
    const block = ['-----BEGIN ', 'OPENSSH PRIVATE', ' KEY-----'].join('');
    failsWith('secret', [...FOUNDATION, withExtras([GATE],
      { [GATE]: `${GATE_TEXT}# ${block}\n` })]);
  });

  it('formats, both ways: the fragment without formats.bindings is formats\' alone', () => {
    const spec: PackSpec = { ...forge(), manifest: { ...forge().manifest,
      formats: { workflow: 1 } } };
    const result = lint([...CLEAN, spec]);
    assert.deepEqual(rules(result), ['formats'], result.lines.join('\n'));
  });

  it('formats, both ways: formats.bindings without the fragment is formats\' alone', () => {
    const spec: PackSpec = { ...KANBAN, format: 3,
      manifest: { formats: { workflow: 1, bindings: 1 } } };
    const result = lint([...FOUNDATION, spec]);
    assert.deepEqual(rules(result), ['formats'], result.lines.join('\n'));
    assert.ok(result.problems.some((problem) => problem.rule === 'formats'
      && problem.message.includes('formats.bindings is declared')), result.lines.join('\n'));
  });
});

// task-123: the bindings fragment and a parameter's match pass the lint (task-122's interim
// refusal lifted), and the pack-scoped rules of spec-001 §18 (bindingsProblems), each failing
// alone on an otherwise valid format-3 pack. The rule ids are the build's: a case checks that
// exactly one rule fails, not its id, and that a message names what it refuses.
const FORGE_SLUG = '^[A-Za-z0-9._/-]+$';
const FORGE_BRANCH = { type: 'string', default: 'main', match: FORGE_SLUG,
  description: 'The integration branch.' };
/** forge-flow: `open` (an action with the branch in its argument, and a check), `merge`. */
const FORGE_FLOW = (open = '"forge.open_pr(to: {{branch}})"', extra = ''): string =>
  'format: 1\nname: forge-flow\nkind: sub\nphases:\n'
  + `  - name: open\n    actions:\n      - ${open}\n    checks:\n      - ci.green\n`
  + `  - name: merge\n    actions:\n      - forge.merge_pr\n${extra}`;
/** The fragment binding forge-flow's tokens: a run with the branch and anchored args, a manual. */
const FORGE_FRAGMENT = (base = '"{{branch}}"', from = `"${FORGE_SLUG}"`, extra = ''): string =>
  'format: 1\nactions:\n  forge.open_pr:\n'
  + `    run: [gh, pr, create, --base, ${base}, --head, "{from}"]\n`
  + `    args: { from: ${from} }\n  forge.merge_pr:\n    manual: true\n${extra}`
  + 'checks:\n  ci.green:\n    run: [npm, test]\n';

/** governance/forge at format 3: forge-flow, its fragment and the branch parameter. */
function forge(edit: { flow?: string; fragment?: string; branch?: Record<string, unknown>;
  format?: number } = {}): PackSpec {
  return { id: 'governance/forge', format: edit.format ?? 3, fragments: ['bindings'],
    workflows: ['forge-flow'], manifest: { parameters: { branch: edit.branch ?? FORGE_BRANCH } },
    extraFiles: { 'fragments/bindings.yaml': edit.fragment ?? FORGE_FRAGMENT(),
      'workflows/forge-flow.yaml': edit.flow ?? FORGE_FLOW() } };
}

describe('format 3: the bindings fragment and a parameter\'s match (spec-001 §18; task-123)', () => {
  /** The lint fails on exactly one rule, not the schema's, a message naming `needle`. */
  function failsAlone(spec: PackSpec, needle: string): void {
    const result = lint([...CLEAN, spec]);
    assert.equal(result.code, 1, result.lines.join('\n'));
    const failed = rules(result);
    assert.equal(failed.length, 1, result.lines.join('\n'));
    assert.notEqual(failed[0], 'schema', result.lines.join('\n'));
    assert.ok(result.problems.some((problem) => problem.message.includes(needle)),
      result.lines.join('\n'));
    // Not task-122's interim refusal, which named every match and fragment (task-123 lifts it).
    assert.ok(result.problems.every((problem) => !problem.message.includes('refused until')),
      result.lines.join('\n'));
  }

  it('passes a format-3 pack with a valid fragment and a match (the refusal lifted)', () => {
    const result = lint([...CLEAN, forge()]);
    assert.equal(result.code, 0, result.lines.join('\n'));
  });

  it('passes a fragment with no entry, and a match on a parameter used nowhere else', () => {
    const result = lint([...CLEAN, forge({ flow: FORGE_FLOW('forge.open_pr'),
      fragment: 'format: 1\nactions: {}\nchecks: {}\n' })]);
    assert.equal(result.code, 0, result.lines.join('\n'));
  });

  it('every token under actions is used by an action of the pack\'s own workflows', () => {
    failsAlone(forge({ fragment: FORGE_FRAGMENT(undefined, undefined,
      '  forge.close_pr:\n    manual: true\n') }), 'forge.close_pr');
  });

  it('a token used by a check is bound under checks, one used by an action under actions', () => {
    // ci.green, a check of forge-flow, under actions; forge.merge_pr, an action, under checks.
    const merge = '  forge.merge_pr:\n    manual: true\n';
    failsAlone(forge({ fragment: `${FORGE_FRAGMENT().replace('checks:\n', '')}checks: {}\n` }),
      'ci.green');
    failsAlone(forge({ fragment: `${FORGE_FRAGMENT().replace(merge, '')}${merge}` }), 'forge.merge_pr');
  });

  it('a token of a conditional entry\'s workflows is the pack\'s own (spec-001 §6.5, O14)', () => {
    const spec = forge({ fragment: FORGE_FRAGMENT(undefined, undefined,
      '  forge.tag_release:\n    manual: true\n') });
    const entry: PackSpec = { ...spec, conditional: [{ with: 'software@^1',
      workflows: ['forge-release'] }],
    extraFiles: { ...spec.extraFiles, 'workflows/forge-release.yaml': 'format: 1\n'
      + 'name: forge-release\nkind: sub\nphases:\n  - name: tag\n    actions:\n'
      + '      - forge.tag_release\n' } };
    const result = lint([...CLEAN, entry]);
    assert.equal(result.code, 0, result.lines.join('\n'));
  });

  it('no built-in token, through the lint', () => {
    failsAlone(forge({ flow: FORGE_FLOW(undefined, '      - memory.submit\n'),
      fragment: FORGE_FRAGMENT(undefined, undefined, '  memory.submit:\n    manual: true\n') }),
    'memory.submit');
  });

  it('a parameter stands in a run element only as the whole of a double-quoted scalar', () => {
    failsAlone(forge({ fragment: FORGE_FRAGMENT('"--base={{branch}}"') }), 'branch');
  });

  it('a parameter stands in an args pattern only as the whole of a double-quoted scalar', () => {
    failsAlone(forge({ fragment: FORGE_FRAGMENT(undefined, '"^{{branch}}-[a-z]+$"') }), 'branch');
  });

  it('a parameter in a run element declares a match', () => {
    failsAlone(forge({ flow: FORGE_FLOW('forge.open_pr'),
      branch: { type: 'string', default: 'main', description: 'The integration branch.' } }),
    'branch');
  });

  it('a parameter in a workflow token\'s argument declares a match, at any format', () => {
    const plain = { type: 'string', default: 'main', description: 'The integration branch.' };
    failsAlone(forge({ fragment: FORGE_FRAGMENT('main'), branch: plain }), 'branch');
    failsAlone({ id: 'governance/forge', format: 2, workflows: ['forge-flow'],
      manifest: { parameters: { branch: plain } },
      extraFiles: { 'workflows/forge-flow.yaml': FORGE_FLOW() } }, 'branch');
  });

  it('match: the default matches the expression', () => {
    failsAlone(forge({ branch: { ...FORGE_BRANCH, match: '^[a-z]+$', default: 'Main' } }), 'Main');
  });

  it('match: the default holds no whitespace, nor { } " \\', () => {
    failsAlone(forge({ branch: { ...FORGE_BRANCH, match: '^.+$', default: 'ma in' } }), 'branch');
    failsAlone(forge({ branch: { ...FORGE_BRANCH, match: '^.+$', default: 'm{a}in' } }), 'branch');
  });

  it('match: anchored at both ends, an escaped final $ not counting (the schema lets it by)',
    () => {
      failsAlone(forge({ branch: { ...FORGE_BRANCH, match: '^[a-z]+\\$' } }), 'branch');
    });

  it('match: an expression that does not compile is a problem, not a crash', () => {
    failsAlone(forge({ branch: { ...FORGE_BRANCH, match: '^[a-z$' } }), 'branch');
  });

  it('preset-value: a preset value fails the match, or holds a character forbidden everywhere',
    () => {
      const preset = (value: string): string => 'format: 1\nid: small\ntitle: "Small"\n'
        + 'description: "Kanban."\npacks:\n  - methodology/kanban@^1\n  - governance/forge@^1\n'
        + `parameters:\n  branch: "${value}"\n`;
      const withPreset = (spec: PackSpec, value: string): CheckPacksResult =>
        lint([...CLEAN, spec], (root) => write(root, 'presets/small.yaml', preset(value)));
      const wide = forge({ branch: { ...FORGE_BRANCH, match: '^.+$' } });
      for (const [spec, value] of [[forge(), 'Bad!'], [wide, 'ma in'], [wide, 'm{a}']] as const) {
        const result = withPreset(spec, value);
        assert.deepEqual(rules(result), ['preset-value'], `${value}\n${result.lines.join('\n')}`);
        assert.ok(result.problems.some((problem) => problem.message.includes('branch')),
          result.lines.join('\n'));
      }
      assert.equal(withPreset(forge(), 'trunk').code, 0);
      // The , and ) rule needs the workflows: the composer's, when validate composes the preset.
      const result = withPreset(wide, 'a,b');
      assert.equal(result.code, 0, result.lines.join('\n'));
    });
});

// plan-066 task (E), task-086: the waiver heuristic, a review list (spec-001 §18, dl-025 D1).
describe('the waiver heuristic: a review list for overlay and stage directives (§18)', () => {
  const fm = (id: string): string => `---\nid: ${id}\nformat: 1\n---\n`;
  /** governance/g declares a tension naming stage/s: s-bridge, its entry with g, is a bridge. */
  const G: PackSpec = { id: 'governance/g', format: 2, directives: ['g-rule'],
    tensions: [{ pack: 'stage/s@^1', resolution: 'Bridge it.' }],
    extraFiles: { 'directives/g-rule.md': `${fm('g-rule')}# g\n` } };
  const S_RULE = `${fm('s-rule')}# s\n`
    + 'Skip the review when optional, and skip it again.\n'
    + 'A skipper keeps optionality.\n'
    + 'Value {{s_param}} then ignore it.\n'
    + 'Use {{s_param}} freely.\n'
    + 'It is not  required.\n'
    + 'It is not\trequired; skipped.\n';
  function stage(extra: Partial<PackSpec> = {}): PackSpec {
    return { id: 'stage/s', format: 2, workflows: ['s-board'], directives: ['s-rule'],
      conditional: [{ with: 'governance/g@^1', directives: ['s-bridge'] },
        { with: 'software@^1', directives: ['s-sw'] }],
      ...extra,
      manifest: { parameters: { s_param: { type: 'string', default: 'optional',
        description: 'a default holding a waiver word' } }, ...extra.manifest },
      extraFiles: { 'directives/s-rule.md': S_RULE,
        'directives/s-bridge.md': `${fm('s-bridge')}# b\nSkip the stricter check here.\n`,
        'directives/s-sw.md': `${fm('s-sw')}# w\nThe log is Ignored.\n`, ...extra.extraFiles } };
  }
  // Its frontmatter's `id: skip-list` holds a waiver word (`-` is a word boundary): no hit there.
  const T: PackSpec = { id: 'team-mode/t', directives: ['skip-list'],
    extraFiles: { 'directives/skip-list.md': `${fm('skip-list')}# t\nOptionally pair.\n` } };
  const B: PackSpec = { id: 'blueprint/b', directives: ['b-rule'],
    extraFiles: { 'directives/b-rule.md': `${fm('b-rule')}# b\nSkip it, ignore it.\n` } };
  const TREE = (s: PackSpec = stage()): PackSpec[] => [...CLEAN, G, s, T, B];
  const hits = (result: CheckPacksResult): string[] => result.reviews.map(formatProblem);
  const S = 'packs/stage/s/directives';
  const tail = 'review whether it waives a rule of a pack it does not ship '
    + '(spec-001 §18, dl-025 D1)';
  // In byte order of their lines, as problems are sorted: line 10 before line 6.
  const EXPECTED = [
    `${S}/s-rule.md:10:7: waiver: stage/s: directives/s-rule.md uses waiver wording `
      + `("not required"): ${tail}`,
    `${S}/s-rule.md:11:7: waiver: stage/s: directives/s-rule.md uses waiver wording `
      + `("not required", "skipped"): ${tail}`,
    `${S}/s-rule.md:6:1: waiver: stage/s: directives/s-rule.md uses waiver wording ("skip", `
      + `"optional"): ${tail}`,
    `${S}/s-rule.md:8:24: waiver: stage/s: directives/s-rule.md uses waiver wording ("ignore"): `
      + tail,
    `${S}/s-sw.md:6:12: waiver: stage/s: directives/s-sw.md uses waiver wording ("ignored"): `
      + tail,
    'packs/team-mode/t/directives/skip-list.md:6:1: waiver: team-mode/t: directives/skip-list.md '
      + `uses waiver wording ("optionally"): ${tail}`,
  ];

  it('lists each hit by file, line, column and message, the exit and problems unchanged', () => {
    const result = lint(TREE());
    assert.equal(result.code, 0, result.lines.join('\n'));
    assert.deepEqual(hits(result), EXPECTED);
    assert.ok(result.lines.every((line) => !line.includes('waiver')), result.lines.join('\n'));
  });

  it('a bridge is exempt; the same directive in a non-bridge entry too is read', () => {
    const both = lint(TREE(stage({ conditional: [
      { with: 'governance/g@^1', directives: ['s-bridge'] },
      { with: 'software@^1', directives: ['s-sw', 's-bridge'] }] })));
    assert.ok(hits(both).includes(`${S}/s-bridge.md:6:1: waiver: stage/s: directives/s-bridge.md `
      + `uses waiver wording ("skip"): ${tail}`), hits(both).join('\n'));
  });

  it('an entry whose with pack is missing exempts nothing', () => {
    const result = lint(TREE(stage({ conditional: [
      { with: 'governance/none@^1', directives: ['s-bridge'] },
      { with: 'software@^1', directives: ['s-sw'] }] })));
    assert.ok(hits(result).some((line) => line.startsWith(`${S}/s-bridge.md:6:1: `)),
      hits(result).join('\n'));
  });

  it('a directive with no frontmatter is read whole', () => {
    const result = lint(TREE(stage({ extraFiles: { 'directives/s-sw.md': 'Skip all.\n' } })));
    assert.ok(hits(result).some((line) => line.startsWith(`${S}/s-sw.md:1:1: waiver: `)),
      hits(result).join('\n'));
  });

  it('without catalog.yaml: a stage/* pack is read, a team-mode/* pack is not', () => {
    const result = lint(TREE(), (root) => rmSync(join(root, 'catalog.yaml')));
    const files = new Set(result.reviews.map((review) => review.file));
    assert.ok(files.has(`${S}/s-rule.md`), hits(result).join('\n'));
    assert.ok(!files.has('packs/team-mode/t/directives/skip-list.md'), hits(result).join('\n'));
  });

  it('npm run check:packs prints the review lines after its report, exit 0', () => {
    withPackTree(TREE(), (root) => {
      copyFileSync(FIXTURE_CATALOG, join(root, 'catalog.yaml'));
      writeFileSync(join(root, 'compat.yaml'), FROZEN_COMPAT);
      const cli = join(REPO_ROOT, 'dist', 'src', 'check-packs-cli.js');
      const result = spawnSync(process.execPath, [cli, '--tree', root], { encoding: 'utf8' });
      assert.equal(result.status, 0, result.stdout);
      const lines = result.stdout.trimEnd().split('\n');
      assert.match(lines[0] ?? '', /^lint: checked \d+ files, 0 problems$/);
      assert.deepEqual(lines.slice(1), EXPECTED.map((line) => `review: ${line}`));
    });
  });
});

describe('D6\'s coverage: the targets per entry and the pairs (spec-001 §15, §18, task-087)',
  () => {
  /** A pack shipping the given directive, a placeholder written by the helper. */
  const shipping = (id: string, directive: string, extra: Partial<PackSpec> = {}): PackSpec =>
    ({ id, format: 2, directives: [directive], ...extra });
  /** The problems of the given rule: their files, and each message's composition. */
  const of = (result: CheckPacksResult, rule: string): string[] => result.problems
    .filter((problem) => problem.rule === rule)
    .map((problem) => `${problem.file}: ${problem.message.slice(0, problem.message.indexOf(':'))}`)
    .sort();

  it('pair: a tensions pair refused, blamed on both, composed once when both name each other',
    () => {
      const result = lint([...CLEAN,
        shipping('governance/t1', 'same', { tensions: [{ pack: 'governance/t2@^1',
          resolution: 'Mind t2.' }] }),
        shipping('governance/t2', 'same', { tensions: [{ pack: 'governance/t1@^1',
          resolution: 'Mind t1.' }] })]);
      assert.deepEqual(rules(result), ['pair'], result.lines.join('\n'));
      assert.deepEqual(of(result, 'pair'), [
        'packs/governance/t1/pack.yaml: base + governance/t1 + governance/t2',
        'packs/governance/t2/pack.yaml: base + governance/t1 + governance/t2'],
      result.lines.join('\n'));
      assert.match(result.lines.join('\n'), /one owner per file \(spec-001 §7\.6\)/);
    });

  it('composes no pair the cardinalities forbid: a tension between two team modes', () => {
    const result = lint([...CLEAN,
      shipping('team-mode/a', 'same', { tensions: [{ pack: 'team-mode/b@^1',
        resolution: 'Pick one.' }] }),
      shipping('team-mode/b', 'same')]);
    assert.equal(result.code, 0, result.lines.join('\n'));
  });

  it('pair: a blueprint and a stage that ship one directive (every pack with each stage)', () => {
    const result = lint([...CLEAN, shipping('blueprint/x', 'same'), shipping('stage/s', 'same')]);
    assert.deepEqual(rules(result), ['pair'], result.lines.join('\n'));
    assert.deepEqual(of(result, 'pair'), [
      'packs/blueprint/x/pack.yaml: base + blueprint/x + stage/s',
      'packs/stage/s/pack.yaml: base + blueprint/x + stage/s'], result.lines.join('\n'));
  });

  it('composes no stage pair a declared conflict forbids', () => {
    const result = lint([...CLEAN, shipping('blueprint/y', 'same', { conflicts: ['stage/s@^1'] }),
      shipping('stage/s', 'same')]);
    assert.equal(result.code, 0, result.lines.join('\n'));
  });

  it('refuses the full target by §7.6\'s one owner: an entry\'s directive another pack ships',
    () => {
      const result = lint([...CLEAN, { id: 'blueprint/a', format: 2, directives: ['a'] },
        shipping('blueprint/b', 'shared'),
        { id: 'stage/s', format: 2, directives: ['s'],
          conditional: [{ with: 'blueprint/a@^1', directives: ['shared'] }] }]);
      assert.deepEqual(rules(result), ['pair'], result.lines.join('\n'));
      const pair = result.problems.filter((problem) => problem.rule === 'pair');
      assert.deepEqual(pair.map((problem) => problem.file).sort(),
        ['packs/blueprint/b/pack.yaml', 'packs/stage/s/pack.yaml'], result.lines.join('\n'));
      for (const problem of pair) {
        assert.match(problem.message, /^base \+ .*blueprint\/a/, problem.message);
        assert.match(problem.message, /blueprint\/b/, problem.message);
        assert.match(problem.message, /one owner per file/, problem.message);
      }
    });

  it('composes the left-out target: a pair\'s target without the entry\'s pack, refused', () => {
    // governance/p ships a directive base ships too, so it is refused wherever it is composed;
    // the pair with blueprint/w comes first, then its target leaving blueprint/w out.
    const result = lint([{ ...BASE, directives: ['shared'] }, SOFTWARE_COMPOSABLE, KANBAN,
      { id: 'blueprint/w', format: 2, directives: ['w'] },
      shipping('governance/p', 'shared', { tensions: [{ pack: 'blueprint/w@^1',
        resolution: 'Mind w.' }],
        conditional: [{ with: 'blueprint/w@^1', directives: ['p-w'] }] })]);
    assert.deepEqual(rules(result), ['pair'], result.lines.join('\n'));
    assert.deepEqual(of(result, 'pair'), [
      'packs/blueprint/w/pack.yaml: base + governance/p',
      'packs/blueprint/w/pack.yaml: base + governance/p + blueprint/w',
      'packs/governance/p/pack.yaml: base + governance/p',
      'packs/governance/p/pack.yaml: base + governance/p + blueprint/w'], result.lines.join('\n'));
  });

  it('composes the left-out target: a pack whose entries all compose passes', () => {
    const result = lint([...CLEAN, { id: 'blueprint/a', format: 2, directives: ['a'] },
      { id: 'team-mode/t', format: 2, directives: ['t'] },
      { id: 'stage/s', format: 2, directives: ['s'],
        conditional: [{ with: 'blueprint/a@^1', directives: ['s-a'] },
          { with: 'team-mode/t@^1', directives: ['s-t'] }] }]);
    assert.equal(result.code, 0, result.lines.join('\n'));
  });
});

// task-093: spec-003's lint checks (§3.1, §3.2, §5.1, §5.2, §7.2, §11).
describe('spec-003: list parameters, placement, entry directives, feedback channels', () => {
  const directive = (id: string, body = `# ${id}\n`, tags?: string[]): string =>
    `---\nid: ${id}\nformat: 1\n${tags === undefined ? '' : `tags: ${JSON.stringify(tags)}\n`}`
    + `---\n${body}`;
  const of = (result: CheckPacksResult, rule: string): string[] => result.problems
    .filter((problem) => problem.rule === rule)
    .map((problem) => `${problem.file}:${problem.line ?? ''} ${problem.message}`);
  const LISTS: PackSpec = { ...KANBAN, manifest: { parameters: {
    outcomes: { type: 'string', default: 'bug, task', description: 'List of outcomes.' } } } };

  it('parameter-default: a list default that fails the item rule, at its line', () => {
    let manifest = '';
    const result = lint([...FOUNDATION, { ...KANBAN, manifest: { parameters: {
      outcomes: { type: 'string', default: 'task, task', description: 'List of outcomes.' } } } }],
    (root) => {
      manifest = readFileSync(join(root, 'packs/methodology/kanban/pack.yaml'), 'utf8');
    });
    assert.deepEqual(rules(result), ['parameter-default'], result.lines.join('\n'));
    const [problem] = result.problems.filter((each) => each.rule === 'parameter-default');
    assert.match(manifest.split('\n')[(problem?.line ?? 0) - 1] ?? '', /default: task, task/);
    assert.equal(lint([...FOUNDATION, LISTS]).code, 0);
  });

  it('preset-value: a preset value of a list parameter that fails the item rule', () => {
    const result = lint([...FOUNDATION, LISTS], (root) => write(root, 'presets/small.yaml',
      `${GOLDEN_PRESET}parameters:\n  outcomes: "null, task"\n`));
    assert.deepEqual(rules(result), ['preset-value'], result.lines.join('\n'));
    assert.deepEqual(of(result, 'preset-value').map((each) => each.split(' ')[0]),
      [`presets/small.yaml:${String(GOLDEN_PRESET.split('\n').length + 1)}`]);
    assert.equal(lint([...FOUNDATION, LISTS], (root) => write(root, 'presets/small.yaml',
      `${GOLDEN_PRESET}parameters:\n  outcomes: "bug, upstream:vendor"\n`)).code, 0);
  });

  it('parameter-placement: every misplaced reference, at its line', () => {
    const flowFiles = (text: string): PackSpec => ({ ...LISTS, manifest: { parameters: {
      ...(LISTS.manifest?.['parameters'] as object),
      s: { type: 'string', default: 'a', description: 'x' } } },
    extraFiles: { 'workflows/delivery.yaml': `${DELIVERY}${text}` } });
    const result = lint([...FOUNDATION, flowFiles('a: {{s}}\nb: [{{outcomes}}]\nc: \'{{s}}\'\n'
      + 'd: "{{s}}"\n')]);
    const line = DELIVERY.split('\n').length;
    assert.deepEqual(rules(result), ['parameter-placement'], result.lines.join('\n'));
    assert.deepEqual(of(result, 'parameter-placement').map((each) => each.split(' ')[0]),
      [`packs/methodology/kanban/workflows/delivery.yaml:${line}`,
        `packs/methodology/kanban/workflows/delivery.yaml:${line + 2}`]);
    // A list parameter as a flow sequence, in a pack that does not declare it.
    failsWith('parameter-placement', [...FOUNDATION, LISTS, { id: 'blueprint/u',
      requires: ['base@^1', 'methodology/kanban@^1'], fragments: ['dna'],
      extraFiles: { 'fragments/dna.yaml': 'format: 1\nx: [{{outcomes}}]\n' } }]);
    // A directive's frontmatter, not its body.
    failsWith('parameter-placement', [...FOUNDATION, { ...LISTS, directives: ['d'], extraFiles: {
      'directives/d.md': '---\nid: d\nformat: 1\ntitle: {{outcomes}}\n---\n# d\n' } }]);
    assert.equal(lint([...FOUNDATION, { ...LISTS, directives: ['d'], extraFiles: {
      'directives/d.md': directive('d', '# d\n\nOne of {{outcomes}}.\n') } }]).code, 0);
  });

  it('parameter-placement: every case of criterion 4, through the lint (review B1)', () => {
    const placed = (each: PlacementCase): PackSpec => ({ ...KANBAN,
      manifest: { parameters: PLACEMENT_PARAMETERS },
      ...each.path === 'directives/d.md' ? { directives: ['d'] } : { fragments: ['dna'] },
      extraFiles: { [each.path]: each.text } });
    for (const each of ACCEPTED) {
      const result = lint([...FOUNDATION, placed(each)]);
      assert.equal(result.code, 0, `${each.text}\n${result.lines.join('\n')}`);
    }
    for (const each of REFUSED) {
      const result = lint([...FOUNDATION, placed(each)]);
      assert.ok(rules(result).includes('parameter-placement'),
        `${each.text}\n${result.lines.join('\n')}`);
      assert.match(of(result, 'parameter-placement').join('\n'),
        new RegExp(`stands ${each.placement ?? ''}`), each.text);
    }
  });

  describe('entry-directive-scope (§7.2)', () => {
    const H: PackSpec = { id: 'governance/h', directives: ['h-rule'] };
    const G2: PackSpec = { id: 'governance/g2', requires: ['base@^1', 'governance/h@^1'],
      directives: ['g2-rule'] };
    const Q: PackSpec = { id: 'governance/q', directives: ['q-rule'] };
    const Z: PackSpec = { id: 'governance/z', directives: ['z-rule'] };
    const route = (actions: string[]): string => 'format: 1\nname: x-route\nkind: sub\nphases:\n'
      + `  - name: a\n    actions:\n${actions.map((action) => `      - '${action}'\n`).join('')}`;
    const X = (actions: string[]): PackSpec => ({ id: 'stage/x', format: 2,
      requires: ['base@^1', 'governance/q@^1'], directives: ['x-own'],
      conditional: [{ with: 'governance/g2@^1', workflows: ['x-route'], directives: ['x-entry'] },
        { with: 'software@^1', directives: ['x-sw'] }],
      extraFiles: { 'workflows/x-route.yaml': route(actions) } });
    const TREE = (x: PackSpec): PackSpec[] => [...CLEAN, H, G2, Q, Z, x];

    it('accepts a directive of each of the five sources, a built-in, and no directive', () => {
      const result = lint(TREE(X(['agent.execute(directive: x-own)',
        'agent.execute(directive: q-rule)', 'agent.execute(directive: x-entry)',
        'agent.execute(directive: g2-rule)', 'agent.execute(directive: h-rule)',
        'agent.execute(directive: code-review)', 'agent.execute', 'agent.execute(mode: fast)',
        'agent.execute(directive: "x-own")'])));
      assert.equal(result.code, 0, result.lines.join('\n'));
    });

    it('refuses another entry\'s directive, a pack outside the scope, an unknown id', () => {
      for (const id of ['x-sw', 'z-rule', 'nope', 'x-own q-rule', '"nope"']) {
        failsWith('entry-directive-scope', TREE(X([`agent.execute(directive: ${id})`])));
      }
      // The composer refuses the same, through checkWorkflows (spec-001 §18; review N2).
      withPackTree(TREE(X(['agent.execute(directive: z-rule)'])), (root) => {
        assert.throws(() => composeDocuments(root, loadCatalog(FIXTURE_CATALOG),
          ['methodology/kanban', 'governance/g2', 'stage/x'], {}),
        /agent\.execute names directive z-rule/);
      });
      const result = lint(TREE(X(['agent.execute(mode: fast, directive: nope)'])));
      assert.deepEqual(of(result, 'entry-directive-scope').map((each) => each.split(' ')[0]),
        ['packs/stage/x/workflows/x-route.yaml:7'], result.lines.join('\n'));
    });
  });

  describe('feedback-channel (§5.1, §5.2)', () => {
    const FB: PackSpec = { id: 'governance/feedback', directives: ['feedback'] };
    const SERVES = 'Serves the target `upstream:vendor`.\n';
    const channel = (id: string, body: string, requires = ['base@^1',
      'governance/feedback@^1']): PackSpec => ({ id: `governance/${id}`, requires,
      directives: [id], extraFiles: {
        [`directives/${id}.md`]: directive(id, `# ${id}\n\n${body}`, ['feedback-channel']) } });

    it('accepts a channel of a pack requiring governance/feedback, with one target line', () => {
      const result = lint([...CLEAN, FB, channel('up-a', SERVES)]);
      assert.equal(result.code, 0, result.lines.join('\n'));
      // A fenced block closes only on its own fence (re-review N-c).
      for (const fenced of ['```\n~~~\n```\n', '~~~\n```\n~~~\n', '````\n```\n````\n',
        '``` a`b\n']) {
        const valid = lint([...CLEAN, FB, channel('up-a', `${fenced}${SERVES}`)]);
        assert.equal(valid.code, 0, `${fenced}${valid.lines.join('\n')}`);
      }
    });

    it('refuses a channel without the requirement, or without exactly one target line', () => {
      for (const spec of [channel('up-a', SERVES, ['base@^1']), channel('up-a', 'No target.\n'),
        channel('up-a', `${SERVES}${SERVES}`),
        channel('up-a', 'Serves the target upstream:vendor.\n'),
        channel('up-a', 'Serves the target `upstream:a/b`.\n'),
        channel('up-a', 'Serves the target `downstream:vendor`.\n'),
        channel('up-a', 'Serves the target `upstream:vendor`. \n'),
        channel('up-a', `\`\`\`\n${SERVES}\`\`\`\n`)]) {
        failsWith('feedback-channel', [...CLEAN, FB, spec]);
      }
    });

    it('feedback-channel-target: two channels serving one target in one composition', () => {
      const b = channel('up-b', SERVES, ['base@^1', 'governance/feedback@^1',
        'governance/up-a@^1']);
      const result = lint([...CLEAN, FB, channel('up-a', SERVES), b]);
      assert.deepEqual(rules(result), ['feedback-channel-target'], result.lines.join('\n'));
      assert.match(of(result, 'feedback-channel-target').join('\n'),
        /upstream:vendor.*up-a.*up-b|upstream:vendor.*up-b.*up-a/);
      // npm run compose composes the same set (spec-003 §5.2; review B2).
      withPackTree([...CLEAN, FB, channel('up-a', SERVES), b], (root) => {
        copyFileSync(FIXTURE_CATALOG, join(root, 'catalog.yaml'));
        const composed = runCompose(['--tree', root, '--out', join(root, 'out'),
          'methodology/kanban', 'governance/up-b']);
        assert.equal(composed.code, 0, composed.message);
      });
      const other = channel('up-b', 'Serves the target `upstream:other`.\n',
        ['base@^1', 'governance/feedback@^1', 'governance/up-a@^1']);
      assert.equal(lint([...CLEAN, FB, channel('up-a', SERVES), other]).code, 0);
    });
  });
});
