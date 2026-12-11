// The composer per conditional entry at format 2 (spec-001 §6.5, §7.1, §7.7, §8.1, §17; task-084):
// the active entries, their order and parameter scopes, the rules the composer applies per entry,
// the tensions' notices and the mcp refusal. Fixture packs only (plan-066 ruling 2).
import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';

import { loadCatalog } from '../src/catalog';
import { composeDocuments } from '../src/compose-documents';
import type { ComposedDocuments } from '../src/compose-documents';
import { CompositionError } from '../src/composition-error';
import { planOutput } from '../src/output';
import { ResolveError, resolve } from '../src/resolve';
import {
  BASE_COMPOSABLE, DELIVERY, KANBAN, SOFTWARE_COMPOSABLE, withPackTree,
} from './support/pack-tree';
import type { PackSpec } from './support/pack-tree';
import { FIXTURE_CATALOG } from './support/paths';

const CATALOG = loadCatalog(FIXTURE_CATALOG);

function workflow(name: string, extra = ''): string {
  return `format: 1\nname: ${name}\nkind: sub\n${extra}`;
}

/** software with a parameter of its own. */
const SW: PackSpec = { ...SOFTWARE_COMPOSABLE, manifest: { parameters: {
  sw_param: { type: 'string', default: 'swx', description: 'software parameter' } } } };

/** A governance pack with a role, a directive and a parameter, unrelated to software. */
const GOV: PackSpec = {
  id: 'governance/g', fragments: ['dna'], directives: ['g-rule'],
  manifest: { parameters: { g_param: { type: 'string', default: 'gx', description: 'g' } } },
  extraFiles: { 'fragments/dna.yaml':
    'format: 1\nteam:\n  roles:\n    - { name: auditor, description: "Audits." }\n' },
};

/** A format-2 stage: an entry with software, then one with governance/g. */
function stage(files: Record<string, string> = {}, extra: Partial<PackSpec> = {}): PackSpec {
  return {
    id: 'stage/s', format: 2, workflows: ['s-board'],
    conditional: [
      { with: 'software@^1', workflows: ['s-sw-flow'], directives: ['s-sw'] },
      { with: 'governance/g@^1', workflows: ['s-gov'] },
    ],
    ...extra,
    extraFiles: {
      'workflows/s-sw-flow.yaml': workflow('s-sw-flow', 'description: "{{sw_param}}"\n'),
      'workflows/s-gov.yaml': workflow('s-gov',
        'phases:\n  - { name: a, role: auditor, actions: [memory.submit] }\n'),
      ...files, ...extra.extraFiles,
    },
  };
}

const PACKS = (s: PackSpec = stage(), gov: PackSpec = GOV): PackSpec[] =>
  [BASE_COMPOSABLE, SW, KANBAN, gov, s];

function plan(specs: PackSpec[], request: string[]): Map<string, string> {
  let files = new Map<string, string>();
  withPackTree(specs, (root) => {
    const composed = composeDocuments(root, CATALOG, request, {});
    files = new Map(planOutput(composed, CATALOG).map((file) => [file.path, file.text]));
  });
  return files;
}

function fails(specs: PackSpec[], request: string[], pattern: RegExp): void {
  withPackTree(specs, (root) => {
    assert.throws(() => planOutput(composeDocuments(root, CATALOG, request, {}), CATALOG),
      (error: unknown) => {
        assert.ok(error instanceof Error, String(error));
        assert.match(error.message, pattern);
        return true;
      });
  });
}

function resolveFails(specs: PackSpec[], request: string[], pattern: RegExp): void {
  withPackTree(specs, (root) => {
    assert.throws(() => resolve(root, CATALOG, request), (error: unknown) => {
      assert.ok(error instanceof ResolveError, String(error));
      assert.match(error.message, pattern);
      return true;
    });
  });
}

function include(files: Map<string, string>): string[] {
  return (files.get('.wingfoil/workflows.yaml') ?? '').split('\n')
    .filter((line) => line.startsWith('  - '))
    .map((line) => line.slice('  - workflows/built-in/'.length, -'.yaml'.length));
}

const WITH_SOFTWARE = ['software', 'methodology/kanban'];

describe('compose per entry: the active entries (spec-001 §6.5, §17 step 1)', () => {
  it('composes each entry only with its pack, in written order after the pack\'s own', () => {
    const both = plan(PACKS(), [...WITH_SOFTWARE, 'governance/g', 'stage/s']);
    assert.deepEqual(include(both), ['retrospective', 'sw-life-cycle', 'delivery', 's-board',
      's-sw-flow', 's-gov']);
    assert.ok(both.has('.wingfoil/directives/built-in/s-sw.md'));
    const software = plan(PACKS(), [...WITH_SOFTWARE, 'stage/s']);
    assert.deepEqual(include(software), ['retrospective', 'sw-life-cycle', 'delivery', 's-board',
      's-sw-flow']);
    const governance = plan(PACKS(), ['governance/g', 'stage/s']);
    assert.deepEqual(include(governance), ['retrospective', 's-board', 's-gov']);
    assert.ok(!governance.has('.wingfoil/directives/built-in/s-sw.md'));
    assert.ok(!governance.has('.wingfoil/workflows/built-in/s-sw-flow.yaml'));
    const neither = plan(PACKS(), ['stage/s']);
    assert.deepEqual(include(neither), ['retrospective', 's-board']);
    assert.ok(!neither.has('.wingfoil/workflows/built-in/s-gov.yaml'));
  });

  it('composes each entry\'s directives in written order after the pack\'s own', () => {
    const s = stage({}, { directives: ['s-own'], conditional: [
      { with: 'software@^1', workflows: ['s-sw-flow'], directives: ['s-sw-b', 's-sw-a'] },
      { with: 'governance/g@^1', workflows: ['s-gov'], directives: ['s-gov-b', 's-gov-a'] }] });
    withPackTree(PACKS(s), (root) => {
      const composed = composeDocuments(root, CATALOG,
        [...WITH_SOFTWARE, 'governance/g', 'stage/s'], {});
      assert.deepEqual(composed.files.filter((file) => file.pack === 'stage/s'
        && file.path.startsWith('directives/')).map((file) => file.path),
      ['directives/s-own.md', 'directives/s-sw-b.md', 'directives/s-sw-a.md',
        'directives/s-gov-b.md', 'directives/s-gov-a.md']);
    });
  });

  it('never adds the pack an entry names', () => {
    withPackTree(PACKS(), (root) => {
      assert.deepEqual(resolve(root, CATALOG, ['stage/s']).map((pack) => pack.id),
        ['base', 'stage/s']);
    });
  });

  it('fails on an entry\'s pack present outside its range, naming the entry', () => {
    const later = { ...GOV, version: '2.0.0' };
    resolveFails(PACKS(stage(), later), ['governance/g', 'stage/s'],
      new RegExp('governance/g 2\\.0\\.0 does not satisfy \\^1, asked by stage/s for its '
        + 'conditional entry with governance/g@\\^1'));
    withPackTree(PACKS(stage(), later), (root) => {
      assert.ok(resolve(root, CATALOG, ['stage/s']).length > 0);
    });
  });
});

describe('compose per entry: parameter scopes (spec-001 §8.1, §6.5)', () => {
  it('lets an entry use its own with pack\'s parameters, and no other entry\'s', () => {
    const files = plan(PACKS(), [...WITH_SOFTWARE, 'governance/g', 'stage/s']);
    assert.match(files.get('.wingfoil/workflows/built-in/s-sw-flow.yaml') ?? '', /swx/);
    const using = workflow('s-gov', 'description: "{{sw_param}}"\n');
    fails(PACKS(stage({ 'workflows/s-gov.yaml': using })),
      [...WITH_SOFTWARE, 'governance/g', 'stage/s'], /s-gov\.yaml.*sw_param/);
  });
});

describe('compose per entry: §7.1 and the shapes the resolver applies (spec-001 §6.5)', () => {
  const B: PackSpec = { id: 'blueprint/b', format: 2, directives: ['b'],
    conditional: [{ with: 'stage/s@^1', directives: ['b-stage'] }] };

  it('fails on an entry naming a later pack, in a composition holding it', () => {
    resolveFails([...PACKS(), B], ['blueprint/b', 'stage/s'],
      new RegExp('blueprint/b: its entry with stage/s@\\^1 names stage/s, later in the '
        + 'composition order \\(spec-001 §7\\.1\\)'));
    withPackTree([...PACKS(), B], (root) => {
      assert.ok(resolve(root, CATALOG, ['blueprint/b']).length > 0);
    });
  });

  it('composes a format-2 pack requiring software with an entry naming another pack', () => {
    const c: PackSpec = { id: 'team-mode/c', format: 2, requires: ['base@^1', 'software@^1'],
      directives: ['c'], conditional: [{ with: 'governance/g@^1', directives: ['c-g'] }] };
    assert.ok(plan([...PACKS(), c], [...WITH_SOFTWARE, 'governance/g', 'team-mode/c'])
      .has('.wingfoil/directives/built-in/c-g.md'));
  });

  it('refuses a format-2 pack requiring software with an entry naming it', () => {
    const c: PackSpec = { id: 'blueprint/c', format: 2, requires: ['base@^1', 'software@^1'],
      directives: ['c'], conditional: [{ with: 'software@^1', directives: ['c-sw'] }] };
    resolveFails([...PACKS(), c], ['methodology/kanban', 'blueprint/c'],
      /blueprint\/c: requires software, so it carries no conditional entry with software/);
  });

  it('refuses format 1\'s shapes by its schema (already green before task-084)', () => {
    const one = (manifest: Record<string, unknown>): PackSpec => ({ id: 'blueprint/d',
      directives: ['d'], manifest });
    const entry = { with: 'software@^1', contents: { directives: ['d'] } };
    resolveFails([...PACKS(), one({ conditional: [entry, { ...entry, contents: {} }] })],
      ['blueprint/d'],
      /blueprint\/d\/pack\.yaml.*conditional/);
    resolveFails([...PACKS(), one({ tensions: [{ pack: 'stage/s', resolution: 'x' }] })],
      ['blueprint/d'], /blueprint\/d\/pack\.yaml/);
    resolveFails([...PACKS(), one({ conditional: [{ ...entry, with: 'governance/g@^1' }] })],
      ['blueprint/d'], /blueprint\/d\/pack\.yaml.*conditional\/0\/with/);
  });

  it('refuses a file listed in two entries, or in contents and an entry', () => {
    const twice = stage({}, { conditional: [
      { with: 'software@^1', workflows: ['s-sw-flow'], directives: ['s-sw'] },
      { with: 'governance/g@^1', workflows: ['s-gov'], directives: ['s-sw'] }] });
    resolveFails(PACKS(twice), ['stage/s'],
      /stage\/s: directives\/s-sw\.md is listed in two conditional entries/);
    const both = stage({}, { directives: ['s-gov-d'], conditional: [
      { with: 'software@^1', workflows: ['s-sw-flow'], directives: ['s-sw'] },
      { with: 'governance/g@^1', workflows: ['s-gov'], directives: ['s-gov-d'] }] });
    resolveFails(PACKS(both), ['stage/s'],
      /stage\/s: directives\/s-gov-d\.md is listed in contents and in the conditional part/);
  });

  it('counts the second entry\'s files for formats', () => {
    const gov = stage({}, { conditional: [
      { with: 'software@^1', workflows: ['s-sw-flow'] },
      { with: 'governance/g@^1', workflows: ['s-gov'], directives: ['s-g'] }] });
    withPackTree(PACKS(gov), (root) => {
      assert.ok(resolve(root, CATALOG, ['stage/s']).length > 0);
    });
  });
});

describe('compose per entry: the workflow rules the composer applies (spec-001 §6.5, §9)', () => {
  it('lets a workflow of the second entry use a role of its with pack', () => {
    const files = plan(PACKS(), [...WITH_SOFTWARE, 'governance/g', 'stage/s']);
    assert.match(files.get('.wingfoil/workflows/built-in/s-gov.yaml') ?? '', /auditor/);
  });

  it('refuses an always-composed workflow including a workflow of the second entry', () => {
    fails(PACKS(stage({ 'workflows/s-board.yaml': workflow('s-board',
      'phases:\n  - { name: a, include: s-gov }\n') })), ['governance/g', 'stage/s'],
    /s-board\.yaml.*s-gov.*conditional part.*governance\/g/);
  });

  it('refuses a roles fragment assigning a directive of the second entry', () => {
    const s = stage({ 'fragments/roles.yaml': 'format: 1\nglobal: [s-g]\n' }, {
      fragments: ['roles'], conditional: [
        { with: 'software@^1', workflows: ['s-sw-flow'] },
        { with: 'governance/g@^1', workflows: ['s-gov'], directives: ['s-g'] }] });
    fails(PACKS(s), ['governance/g', 'stage/s'], /roles\.yaml.*s-g.*conditional part/);
  });

  it('refuses a workflow of one entry including a workflow of another entry', () => {
    fails(PACKS(stage({ 'workflows/s-gov.yaml': workflow('s-gov',
      'phases:\n  - { name: a, include: s-sw-flow }\n') })),
    [...WITH_SOFTWARE, 'governance/g', 'stage/s'],
    /s-gov\.yaml.*s-sw-flow.*conditional part.*composed only with software/);
  });

  it('refuses a methodology without software shipping delivery in an entry not naming it', () => {
    const flow: PackSpec = { id: 'methodology/flow', format: 2, workflows: ['board'],
      conditional: [{ with: 'base@^1', workflows: ['delivery'] }],
      extraFiles: { 'workflows/delivery.yaml': DELIVERY } };
    resolveFails([BASE_COMPOSABLE, SW, flow], ['methodology/flow'],
      /methodology\/flow: does not require software, so it ships delivery in its conditional part/);
  });

  it('composes a methodology with delivery in its software entry at the second position', () => {
    // An entry naming base is a shape (D)'s lint refuses; only base and software precede a
    // methodology, so it is the one way to put the software entry second (task-084 notes).
    const flow: PackSpec = { id: 'methodology/flow', format: 2, workflows: ['board'],
      conditional: [{ with: 'base@^1', directives: ['f-base'] },
        { with: 'software@^1', workflows: ['delivery'] }],
      extraFiles: { 'workflows/delivery.yaml': DELIVERY } };
    const files = plan([BASE_COMPOSABLE, SW, flow], ['software', 'methodology/flow']);
    assert.deepEqual(include(files), ['retrospective', 'sw-life-cycle', 'board', 'delivery']);
  });
});

describe('compose per entry: the tensions\' notices (spec-001 §6.2, §17 step 8)', () => {
  const tense = (tensions: { pack: string; resolution: string }[]): PackSpec[] => [
    BASE_COMPOSABLE, SW, KANBAN, GOV,
    { id: 'governance/h', format: 2, directives: ['h'], tensions },
    { id: 'team-mode/t', format: 2, directives: ['t'],
      tensions: [{ pack: 'governance/h', resolution: 'Mind h.' }] }, stage(),
  ];
  const notices = (specs: PackSpec[], request: string[]): unknown => {
    let result: unknown;
    withPackTree(specs, (root) => {
      result = (composeDocuments(root, CATALOG, request, {}) as { notices?: unknown }).notices;
    });
    return result;
  };

  it('returns one notice per tension held, in composition then tensions order', () => {
    const specs = tense([
      { pack: 'stage/s@^1', resolution: 'Explore only\nin the exploration scope.' },
      { pack: 'governance/g', resolution: 'Audit first.' },
      { pack: 'team-mode/t@^2', resolution: 'Never shown: outside the range.' },
    ]);
    assert.deepEqual(notices(specs, ['governance/g', 'governance/h', 'team-mode/t', 'stage/s']), [
      'notice: governance/h and stage/s: Explore only in the exploration scope.',
      'notice: governance/h and governance/g: Audit first.',
      'notice: team-mode/t and governance/h: Mind h.',
    ]);
    assert.deepEqual(notices(specs, ['governance/h']), []);
  });
});

describe('compose per entry: the mcp refusal (plan-066 ruling 6)', () => {
  it('refuses a pack shipping mcp before the inventory and formats checks', () => {
    const mcp: PackSpec = { id: 'blueprint/m', format: 2, directives: ['m'],
      manifest: { formats: { directive: 1, mcp: 1 },
        contents: { fragments: ['mcp'], directives: ['m'] } } };
    resolveFails([...PACKS(), mcp], ['blueprint/m'],
      /blueprint\/m: ships the mcp kind, which no WingFoil release reads yet \(spec-001 §7\.8\)/);
    const formatsOnly: PackSpec = { id: 'blueprint/m', format: 2, directives: ['m'],
      manifest: { formats: { directive: 1, mcp: 1 } } };
    resolveFails([...PACKS(), formatsOnly], ['blueprint/m'], /blueprint\/m: ships the mcp kind/);
  });
});

// task-122: extras/ (§4) and formats.bindings at format 3; task-123 lifts the resolver's interim
// refusal of the bindings fragment and of a parameter's match (spec-004 §3.5).
describe('compose at format 3: bindings, a match and extras/ (spec-004 §3.5, §4)', () => {
  const GATE = 'github/workflows/pull-request-gate.yml';
  /** A CI file holding a parameter's and the forge's own placeholders, neither substituted. */
  const GATE_TEXT = 'name: gate # EXTRA-ONLY\non: pull_request\njobs:\n  gate:\n'
    + '    runs-on: ubuntu-latest\n    steps:\n      - run: echo "{{x_param}} ${{ github.base_ref }}"\n';

  function pack(extra: Partial<PackSpec> = {}, manifest: Record<string, unknown> = {}): PackSpec {
    return { id: 'blueprint/x', format: 3, directives: ['x'], ...extra,
      manifest: { parameters: { x_param: { type: 'string', default: 'xv', description: 'x' } },
        ...manifest } };
  }

  it('resolves a pack with the bindings fragment and a match, the refusal lifted (task-123)',
    () => {
      const complete = pack({ fragments: ['bindings'],
        extraFiles: { 'fragments/bindings.yaml': 'format: 1\nactions: {}\nchecks: {}\n' } },
      { parameters: { x_param: { type: 'string', default: 'xv', match: '^[a-z]+$',
        description: 'x' } } });
      withPackTree([...PACKS(), complete], (root) => {
        assert.ok(resolve(root, CATALOG, ['blueprint/x']).some((entry) =>
          entry.id === 'blueprint/x'));
      });
    });

  it('refuses a listed bindings fragment that is missing, by the inventory', () => {
    const fragment = pack({ omitFiles: ['fragments/bindings.yaml'] },
      { contents: { fragments: ['bindings'], directives: ['x'] } });
    resolveFails([...PACKS(), fragment], ['blueprint/x'], /fragments\/bindings\.yaml/);
  });

  it('leaves formats.bindings alone to the formats rule', () => {
    const formatsOnly = pack({}, { formats: { directive: 1, bindings: 1 } });
    resolveFails([...PACKS(), formatsOnly], ['blueprint/x'],
      /blueprint\/x: formats\.bindings is declared, but the pack ships no bindings file/);
  });

  /** blueprint/x listing `listed` in contents.extras, with `files` under extras/. */
  function withExtras(listed: string[], files: Record<string, string>): PackSpec {
    return pack({ extraFiles: Object.fromEntries(Object.entries(files)
      .map(([path, text]) => [`extras/${path}`, text])) },
    { contents: { directives: ['x'], extras: listed } });
  }

  it('refuses a file under extras/ that contents.extras does not list, or a listed one missing',
    () => {
      resolveFails([...PACKS(), withExtras([GATE], { [GATE]: GATE_TEXT, 'github/other.yml': 'x\n' })],
        ['blueprint/x'], /github\/other\.yml/);
      resolveFails([...PACKS(), withExtras([GATE, 'github/missing.yml'], { [GATE]: GATE_TEXT })],
        ['blueprint/x'], /github\/missing\.yml/);
    });

  it('resolves a pack whose extras are listed, and writes none of them, unsubstituted or not',
    () => {
      const specs = [...PACKS(), withExtras([GATE], { [GATE]: GATE_TEXT })];
      withPackTree(specs, (root) => {
        assert.ok(resolve(root, CATALOG, ['blueprint/x']).some((entry) =>
          entry.id === 'blueprint/x'));
      });
      const files = plan(specs, ['blueprint/x']);
      assert.ok(files.size > 0);
      for (const [path, text] of files) {
        assert.ok(!path.includes('extras') && !path.includes('pull-request-gate'), path);
        assert.ok(!text.includes('EXTRA-ONLY') && !text.includes('github.base_ref'), path);
      }
    });
});

// task-123: the bindings fragment composed into .wingfoil/workflows/bindings.yaml, the project map
// (composeDocuments' bindingsMap option, the build's), and a parameter's match checked before
// substitution (spec-001 §7.9, §8.1; spec-004 §3.2 … §3.4).
describe('compose the bindings (spec-001 §7.9, §8.1; task-123)', () => {
  const SLUG = '^[A-Za-z0-9._/-]+$';
  const BRANCH = { type: 'string', default: 'main', match: SLUG, description: 'The branch.' };
  /** forge-flow: `open` (an action with the branch in its argument, and a check), `merge`. */
  const FLOW = (open = '"forge.open_pr(to: {{branch}})"'): string =>
    'format: 1\nname: forge-flow\nkind: sub\nphases:\n'
    + `  - name: open\n    actions:\n      - ${open}\n    checks:\n      - ci.green\n`
    + '  - name: merge\n    actions:\n      - forge.merge_pr\n';
  const FRAGMENT = (from = `"${SLUG}"`): string => 'format: 1\nactions:\n  forge.open_pr:\n'
    + '    run: [gh, pr, create, --base, "{{branch}}", --head, "{from}"]\n'
    + `    args: { from: ${from} }\n  forge.merge_pr:\n    manual: true\n`
    + 'checks:\n  ci.green:\n    run: [npm, test]\n';
  /** The composed file, the branch given as `branch`. */
  const EXPECTED = (branch = 'main'): string => 'format: 1\nversion: 1\nactions:\n'
    + '  forge.open_pr:\n    run:\n      - gh\n      - pr\n      - create\n      - --base\n'
    + `      - ${branch}\n      - --head\n      - "{from}"\n    args:\n      from: ${SLUG}\n`
    + '  forge.merge_pr:\n    manual: true\nchecks:\n  ci.green:\n    run:\n      - npm\n'
    + '      - test\n';

  function forge(edit: { id?: string; flow?: string; fragment?: string;
    branch?: Record<string, unknown> } = {}): PackSpec {
    return { id: edit.id ?? 'governance/forge', format: 3, fragments: ['bindings'],
      workflows: ['forge-flow'], manifest: { parameters: { branch: edit.branch ?? BRANCH } },
      extraFiles: { 'fragments/bindings.yaml': edit.fragment ?? FRAGMENT(),
        'workflows/forge-flow.yaml': edit.flow ?? FLOW() } };
  }

  const FORGE_PACKS = (spec: PackSpec = forge()): PackSpec[] => [BASE_COMPOSABLE, SW, KANBAN, spec];
  const BINDINGS = '.wingfoil/workflows/bindings.yaml';

  /** composeDocuments with the project map given as the build's `bindingsMap` option. */
  function composeAll(root: string, request: string[], given: Record<string, unknown> = {},
    map?: unknown): ComposedDocuments {
    const options: Record<string, unknown> = map === undefined ? {} : { bindingsMap: map };
    return composeDocuments(root, CATALOG, request, given, options);
  }

  /** The composed documents and the planned files of a composition. */
  function composeIn(specs: PackSpec[], request: string[], given: Record<string, unknown> = {},
    map?: unknown): { composed: ComposedDocuments; files: Map<string, string> } {
    let result: { composed: ComposedDocuments; files: Map<string, string> } | undefined;
    withPackTree(specs, (root) => {
      const composed = composeAll(root, request, given, map);
      result = { composed,
        files: new Map(planOutput(composed, CATALOG).map((file) => [file.path, file.text])) };
    });
    assert.ok(result !== undefined);
    return result;
  }

  /** The composition is refused (exit 1: a resolution or a composition error), naming each. */
  function refused(specs: PackSpec[], request: string[], needles: string[],
    given: Record<string, unknown> = {}, map?: unknown): void {
    withPackTree(specs, (root) => {
      assert.throws(() => planOutput(composeAll(root, request, given, map), CATALOG),
        (error: unknown) => {
          assert.ok(error instanceof CompositionError || error instanceof ResolveError,
            String(error));
          for (const needle of needles) assert.ok(error.message.includes(needle), error.message);
          assert.ok(!error.message.includes('refused until'), `task-122's refusal: ${error.message}`);
          return true;
        });
    });
  }

  it('writes bindings.yaml from the fragment, its parameter substituted', () => {
    const { composed, files } = composeIn(FORGE_PACKS(), ['governance/forge']);
    assert.equal(files.get(BINDINGS), EXPECTED());
    assert.deepEqual(Object.keys(composed.bindings ?? {}), ['format', 'version', 'actions',
      'checks']);
    assert.equal(composeIn(FORGE_PACKS(), ['governance/forge'], { branch: 'trunk' })
      .files.get(BINDINGS), EXPECTED('trunk'));
  });

  it('writes no file when no token is bound: no fragment, or a fragment with no entry', () => {
    const none = composeIn(FORGE_PACKS(), ['methodology/kanban']);
    assert.equal(none.composed.bindings, undefined);
    assert.ok(!none.files.has(BINDINGS));
    const empty = composeIn(FORGE_PACKS(forge({ flow: FLOW('forge.open_pr'),
      fragment: 'format: 1\nactions: {}\nchecks: {}\n' })), ['governance/forge']);
    assert.equal(empty.composed.bindings, undefined);
    assert.ok(!empty.files.has(BINDINGS));
    const map = composeIn(FORGE_PACKS(), ['methodology/kanban'], {},
      { format: 1, actions: {}, checks: {} });
    assert.ok(!map.files.has(BINDINGS));
  });

  it('refuses a token bound by two packs, equal bindings included, naming both', () => {
    /** blueprint/forge2, whose own workflow uses `token`, binding it by hand. */
    const other = (token: string): PackSpec => ({ id: 'blueprint/forge2', format: 3,
      fragments: ['bindings'], workflows: ['forge2-flow'], extraFiles: {
        'fragments/bindings.yaml': `format: 1\nactions:\n  ${token}:\n    manual: true\n`
          + 'checks: {}\n',
        'workflows/forge2-flow.yaml': 'format: 1\nname: forge2-flow\nkind: sub\nphases:\n'
          + `  - name: a\n    actions:\n      - ${token}\n` } });
    for (const token of ['forge.open_pr', 'forge.merge_pr']) {
      refused([...FORGE_PACKS(), other(token)], ['governance/forge', 'blueprint/forge2'],
        [token, 'governance/forge', 'blueprint/forge2']);
    }
  });

  it('refuses a bad fragment: a token its workflows do not use, a built-in token', () => {
    refused(FORGE_PACKS(forge({ fragment: FRAGMENT().replace('checks:',
      '  forge.close_pr:\n    manual: true\nchecks:') })), ['governance/forge'],
    ['forge.close_pr']);
    refused(FORGE_PACKS(forge({ fragment: FRAGMENT().replace('checks:',
      '  memory.submit:\n    manual: true\nchecks:') })), ['governance/forge'],
    ['memory.submit']);
  });

  it('refuses an args pattern that does not compile, never a crash', () => {
    refused(FORGE_PACKS(forge({ fragment: FRAGMENT('"^[a-z$"') })), ['governance/forge'],
      ['from']);
  });

  it('match: a default that fails it stops the composition, naming the parameter and value',
    () => {
      refused(FORGE_PACKS(forge({ branch: { ...BRANCH, match: '^[a-z]+$', default: 'Main' } })),
        ['governance/forge'], ['branch', 'Main']);
    });

  it('match: a given value that fails it, or holds whitespace or { } ", stops the composition',
    () => {
      refused(FORGE_PACKS(), ['governance/forge'], ['branch', 'Bad!'], { branch: 'Bad!' });
      const wide = forge({ branch: { ...BRANCH, match: '^.+$' } });
      for (const value of ['ma in', 'm{a', 'm}a']) {
        refused(FORGE_PACKS(wide), ['governance/forge'], ['branch'], { branch: value });
      }
    });

  it('match: , and ) are refused in a workflow token\'s argument, allowed elsewhere', () => {
    const wide = { ...BRANCH, match: '^[a-z,)]+$' };
    for (const value of ['a,b', 'a)b']) {
      refused(FORGE_PACKS(forge({ branch: wide })), ['governance/forge'], ['branch', value],
        { branch: value });
      const runOnly = composeIn(FORGE_PACKS(forge({ branch: wide, flow: FLOW('forge.open_pr') })),
        ['governance/forge'], { branch: value });
      assert.equal(runOnly.files.get(BINDINGS), EXPECTED(value));
    }
  });

  it('the project map replaces an action, notices after the tensions\', adds new tokens', () => {
    const tension: PackSpec = { id: 'governance/h', format: 2, directives: ['h'],
      tensions: [{ pack: 'governance/forge', resolution: 'Merge by hand.' }] };
    const map = { format: 1, actions: { 'forge.open_pr': { run: ['glab', 'mr', 'create'] },
      'deploy.preview': { manual: true } }, checks: {} };
    const { composed } = composeIn([...FORGE_PACKS(), tension],
      ['governance/forge', 'governance/h'], {}, map);
    assert.deepEqual(composed.bindings, { format: 1, version: 1, actions: {
      'forge.open_pr': { run: ['glab', 'mr', 'create'] }, 'forge.merge_pr': { manual: true },
      'deploy.preview': { manual: true } }, checks: { 'ci.green': { run: ['npm', 'test'] } } });
    assert.deepEqual(composed.notices, [
      'notice: governance/h and governance/forge: Merge by hand.',
      'notice: forge.open_pr: the project map replaces governance/forge\'s binding',
    ]);
  });

  it('the project map never replaces a check, and is held to the shared rules', () => {
    refused(FORGE_PACKS(), ['governance/forge'], ['ci.green', 'governance/forge'], {},
      { format: 1, actions: {}, checks: { 'ci.green': { run: ['npm', 'test'] } } });
    refused(FORGE_PACKS(), ['governance/forge'], ['memory.submit'], {},
      { format: 1, actions: { 'memory.submit': { manual: true } }, checks: {} });
    refused(FORGE_PACKS(), ['governance/forge'], ['version'], {},
      { format: 1, version: 1, actions: {}, checks: {} });
  });
});
