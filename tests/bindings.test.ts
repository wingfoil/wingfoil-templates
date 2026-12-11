// The bindings of spec-004 §3 (spec-001 §7.9, §18; task-123): a token's name, an anchored
// pattern, the rules a fragment and the project map share, and their merge into
// `.wingfoil/workflows/bindings.yaml`. Units only; the lint and the composer have their own tests.
import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';

import {
  bindingsShapeMessages, isAnchored, mergeBindings, tokenName,
} from '../src/bindings';
import type { BindingsSource, MergedBindings } from '../src/bindings';
import { CompositionError } from '../src/composition-error';

const SLUG = '^[A-Za-z0-9._/-]+$';
const OPEN = { run: ['gh', 'pr', 'create', '--head', '{from}'], args: { from: SLUG } };
const MERGE = { manual: true };

/** A fragment of `owner` with these actions and checks. */
function source(owner: string, actions: Record<string, unknown> = {},
  checks: Record<string, unknown> = {}): BindingsSource {
  return { owner, data: { format: 1, actions, checks } };
}

/** The messages of a fragment holding one entry, under `actions` or `checks`. */
function entryMessages(entry: unknown, under: 'actions' | 'checks' = 'actions',
  token = 'forge.open_pr'): string[] {
  return bindingsShapeMessages({ owner: 'governance/f',
    data: { format: 1, actions: {}, checks: {}, [under]: { [token]: entry } } });
}

/** The shape rules refuse it, at least one message naming `needle`. */
function refused(messages: string[], needle: string): void {
  assert.ok(messages.length > 0, 'refused');
  assert.ok(messages.some((message) => message.includes(needle)), messages.join('\n'));
}

describe('tokenName: the text before the first ( or : (spec-004 §2)', () => {
  for (const [token, name] of [
    ['forge.open_pr', 'forge.open_pr'],
    ['forge.open_pr(to: main)', 'forge.open_pr'],
    ['memory.add(type: decision-log, tags: [retrospective])', 'memory.add'],
    ['ci.green: strict', 'ci.green'],
    ['a.b:c(d)', 'a.b'],
    ['a.b(c: d)', 'a.b'],
  ] as const) {
    it(`${JSON.stringify(token)} is named ${name}`, () => {
      assert.equal(tokenName(token), name);
    });
  }
});

describe('isAnchored: ^ first and an unescaped $ last (spec-004 §3.4)', () => {
  for (const [pattern, anchored] of [
    ['^[a-z]+$', true],
    [SLUG, true],
    ['^[^\\n]+$', true],
    ['[a-z]+$', false],
    ['^[a-z]+', false],
    ['[a-z]+', false],
    ['', false],
    // An escaped final $ is a literal dollar, which anchors nothing (task-122's debt).
    ['^[a-z]+\\$', false],
    // An escaped backslash, then the anchor.
    ['^[a-z]+\\\\$', true],
  ] as const) {
    it(`${JSON.stringify(pattern)} ${anchored ? 'anchors' : 'does not anchor'} both ends`, () => {
      assert.equal(isAnchored(pattern), anchored);
    });
  }
});

describe('bindingsShapeMessages: the rules a fragment and the map share (spec-001 §18)', () => {
  it('passes a valid fragment: a run with anchored args, a manual entry, a check\'s severity',
    () => {
      assert.deepEqual(bindingsShapeMessages(source('governance/f',
        { 'forge.open_pr': OPEN, 'forge.merge_pr': MERGE },
        { 'ci.green': { run: ['npm', 'test'], severity: 'reject' }, 'review.done': MERGE })), []);
      assert.deepEqual(bindingsShapeMessages(source('project map')), []);
    });

  it('keys: no version, no collections, no other key', () => {
    for (const key of ['version', 'collections', 'servers']) {
      refused(bindingsShapeMessages({ owner: 'governance/f',
        data: { format: 1, actions: {}, checks: {}, [key]: 1 } }), key);
    }
  });

  it('keys: the file is a mapping, actions and checks are mappings', () => {
    assert.ok(bindingsShapeMessages({ owner: 'governance/f', data: ['format', 1] }).length > 0);
    refused(bindingsShapeMessages({ owner: 'governance/f',
      data: { format: 1, actions: ['forge.open_pr'], checks: {} } }), 'actions');
    refused(bindingsShapeMessages({ owner: 'governance/f',
      data: { format: 1, actions: {}, checks: 'none' } }), 'checks');
  });

  it('format: 1, written', () => {
    refused(bindingsShapeMessages({ owner: 'governance/f',
      data: { format: 2, actions: {}, checks: {} } }), 'format');
    refused(bindingsShapeMessages({ owner: 'governance/f',
      data: { actions: {}, checks: {} } }), 'format');
  });

  it('entry form: exactly one of run or manual: true', () => {
    refused(entryMessages({}), 'forge.open_pr');
    refused(entryMessages({ ...OPEN, manual: true }), 'forge.open_pr');
    refused(entryMessages({ manual: false }), 'forge.open_pr');
    refused(entryMessages({ manual: 'yes' }), 'forge.open_pr');
    refused(entryMessages('gh pr create'), 'forge.open_pr');
  });

  it('entry form: run is a non-empty list of strings', () => {
    refused(entryMessages({ run: [] }), 'forge.open_pr');
    refused(entryMessages({ run: 'gh pr create' }), 'forge.open_pr');
    refused(entryMessages({ run: ['gh', 3] }), 'forge.open_pr');
  });

  it('entry form: manual: true takes neither args nor severity', () => {
    refused(entryMessages({ manual: true, args: { from: SLUG } }), 'forge.open_pr');
    refused(entryMessages({ manual: true, severity: 'reject' }, 'checks', 'ci.green'), 'ci.green');
  });

  it('args: a pattern for each placeholder, and no key naming none', () => {
    refused(entryMessages({ run: ['gh', '{from}'] }), 'from');
    refused(entryMessages({ run: ['gh', '{from}', '{to}'], args: { from: SLUG } }), 'to');
    refused(entryMessages({ run: ['gh', '{from}'], args: { from: SLUG, to: SLUG } }), 'to');
    refused(entryMessages({ run: ['gh'], args: { to: SLUG } }), 'to');
    refused(entryMessages({ run: ['gh', '{from}'], args: [SLUG] }), 'forge.open_pr');
    refused(entryMessages({ run: ['gh', '{from}'], args: { from: 3 } }), 'from');
  });

  it('severity: only on a check', () => {
    refused(entryMessages({ ...OPEN, severity: 'reject' }), 'severity');
    assert.deepEqual(entryMessages({ run: ['npm', 'test'], severity: 'reject' }, 'checks',
      'ci.green'), []);
  });

  it('no built-in token, under actions or checks (spec-004 §3.1)', () => {
    for (const token of ['memory.add', 'memory.submit', 'memory.approve', 'memory.reject',
      'memory.deprecate', 'task.set_state', 'feedback.sync_state', 'element.set_release',
      'config.init', 'agent.execute', 'agent.anything']) {
      refused(entryMessages(MERGE, 'actions', token), token);
      refused(entryMessages(MERGE, 'checks', token), token);
    }
    assert.deepEqual(entryMessages(MERGE, 'actions', 'memory.archive_note'), []);
    assert.deepEqual(entryMessages(MERGE, 'actions', 'agents.call'), []);
  });

  it('every placeholder a whole run element (E_BINDING_PARTIAL_INTERPOLATION)', () => {
    refused(entryMessages({ run: ['gh', '--head={from}'], args: { from: SLUG } }), 'from');
    refused(entryMessages({ run: ['gh', '{from}-x'], args: { from: SLUG } }), 'from');
    refused(entryMessages({ run: ['gh', '{from}{to}'], args: { from: SLUG, to: SLUG } }),
      'forge.open_pr');
  });

  // WingFoil 0.3.2's grammar (task-123's review, dl-058 T3): a placeholder is any {…} with no
  // inner brace, /\{[^{}]*\}/; a whole element is /^\{[^{}]+\}$/; args is keyed by the content.
  it('placeholders as WingFoil reads them: any {…} with no inner brace, not only a name', () => {
    // An empty placeholder is a placeholder, and never a whole one.
    refused(entryMessages({ run: ['gh', '{}'] }), 'forge.open_pr');
    // A non-identifier content inside an element is a partial interpolation.
    refused(entryMessages({ run: ['gh', 'pre{a-b}'] }), 'E_BINDING_PARTIAL_INTERPOLATION');
    // A gh Go template holds the placeholder {.url} other than as the whole element.
    refused(entryMessages({ run: ['gh', '--template', '{{.url}}'] }),
      'E_BINDING_PARTIAL_INTERPOLATION');
  });

  it('a whole placeholder of any content needs its args pattern, keyed by the content', () => {
    refused(entryMessages({ run: ['gh', '{.url}'] }), '.url');
    assert.deepEqual(entryMessages({ run: ['gh', '{.url}'], args: { '.url': '^[^\\s]+$' } }), []);
  });

  it('anchors: every args pattern anchors both ends, an escaped final $ not counting', () => {
    for (const pattern of ['[a-z]+$', '^[a-z]+', '^[a-z]+\\$']) {
      refused(entryMessages({ run: ['gh', '{from}'], args: { from: pattern } }), 'from');
    }
  });

  it('compiles: an anchored pattern that is no regular expression is refused, never thrown',
    () => {
      for (const pattern of ['^[a-z$', '^(a$', '^a{2,1}$']) {
        let messages: string[] = [];
        assert.doesNotThrow(() => {
          messages = entryMessages({ run: ['gh', '{from}'], args: { from: pattern } });
        });
        refused(messages, 'from');
      }
    });

  it('the project map is held to the same rules', () => {
    refused(bindingsShapeMessages({ owner: 'project map',
      data: { format: 1, version: 1, actions: {}, checks: {} } }), 'version');
    refused(bindingsShapeMessages(source('project map', { 'memory.submit': MERGE })),
      'memory.submit');
    refused(bindingsShapeMessages(source('project map',
      { 'forge.open_pr': { run: ['gh', '{from}'], args: { from: '[a-z]+' } } })), 'from');
  });
});

describe('mergeBindings: the packs in composition order, then the map (spec-004 §3.2, §3.3)', () => {
  /** The composed document's top-level keys and its token order, per section. */
  function order(merged: MergedBindings): { keys: string[]; actions: string[]; checks: string[] } {
    const doc = merged.doc ?? {};
    return { keys: Object.keys(doc),
      actions: Object.keys(doc['actions'] as Record<string, unknown>),
      checks: Object.keys(doc['checks'] as Record<string, unknown>) };
  }

  /** The merge fails the composition, the message naming each of `needles`. */
  function conflicts(run: () => unknown, needles: string[]): void {
    assert.throws(run, (error: unknown) => {
      assert.ok(error instanceof CompositionError, String(error));
      for (const needle of needles) assert.ok(error.message.includes(needle), error.message);
      return true;
    });
  }

  it('no file when no token is bound: no fragment, fragments with no entry, an empty map', () => {
    assert.deepEqual(mergeBindings([]), { doc: undefined, notices: [] });
    assert.deepEqual(mergeBindings([source('governance/a'), source('governance/b')]),
      { doc: undefined, notices: [] });
    assert.deepEqual(mergeBindings([], source('project map')), { doc: undefined, notices: [] });
    assert.deepEqual(mergeBindings([source('governance/a')], source('project map')),
      { doc: undefined, notices: [] });
  });

  it('writes format, version, actions and checks, in the packs\' order, then each fragment\'s',
    () => {
      const merged = mergeBindings([
        source('governance/a', { 'z.last': MERGE, 'a.first': OPEN }, { 'ci.green': MERGE }),
        source('governance/b', { 'm.middle': MERGE }),
      ]);
      assert.deepEqual(merged.doc, { format: 1, version: 1,
        actions: { 'z.last': MERGE, 'a.first': OPEN, 'm.middle': MERGE },
        checks: { 'ci.green': MERGE } });
      assert.deepEqual(order(merged), { keys: ['format', 'version', 'actions', 'checks'],
        actions: ['z.last', 'a.first', 'm.middle'], checks: ['ci.green'] });
      assert.deepEqual(merged.notices, []);
    });

  it('writes both sections, {} when one is empty', () => {
    assert.deepEqual(mergeBindings([source('governance/a', { 'forge.merge_pr': MERGE })]).doc,
      { format: 1, version: 1, actions: { 'forge.merge_pr': MERGE }, checks: {} });
    assert.deepEqual(mergeBindings([source('governance/a', {}, { 'ci.green': MERGE })]).doc,
      { format: 1, version: 1, actions: {}, checks: { 'ci.green': MERGE } });
  });

  it('one owner per token: two packs binding it fail, equal bindings included', () => {
    conflicts(() => mergeBindings([source('governance/a', { 'forge.open_pr': OPEN }),
      source('governance/b', { 'forge.open_pr': MERGE })]),
    ['forge.open_pr', 'governance/a', 'governance/b']);
    conflicts(() => mergeBindings([source('governance/a', { 'forge.open_pr': OPEN }),
      source('governance/b', { 'forge.open_pr': OPEN })]),
    ['forge.open_pr', 'governance/a', 'governance/b']);
    conflicts(() => mergeBindings([source('governance/a', {}, { 'ci.green': MERGE }),
      source('governance/b', {}, { 'ci.green': MERGE })]),
    ['ci.green', 'governance/a', 'governance/b']);
  });

  it('the map replaces a pack\'s action, equal or not, the token keeping its place', () => {
    const other = { run: ['glab', 'mr', 'create'] };
    const merged = mergeBindings([
      source('governance/a', { 'forge.open_pr': OPEN, 'forge.merge_pr': MERGE }),
      source('governance/b', { 'forge.close_pr': MERGE }),
    ], source('project map', { 'forge.close_pr': MERGE, 'forge.open_pr': other }));
    assert.deepEqual(merged.doc, { format: 1, version: 1, actions: { 'forge.open_pr': other,
      'forge.merge_pr': MERGE, 'forge.close_pr': MERGE }, checks: {} });
    assert.deepEqual(order(merged).actions, ['forge.open_pr', 'forge.merge_pr', 'forge.close_pr']);
    // One notice per replaced token, in the order the tokens are written, equal ones included.
    assert.deepEqual(merged.notices, [
      'notice: forge.open_pr: the project map replaces governance/a\'s binding',
      'notice: forge.close_pr: the project map replaces governance/b\'s binding',
    ]);
  });

  it('the map never replaces a pack\'s check, equal or not', () => {
    conflicts(() => mergeBindings([source('governance/a', {}, { 'ci.green': MERGE })],
      source('project map', {}, { 'ci.green': { run: ['true'] } })), ['ci.green', 'governance/a']);
    conflicts(() => mergeBindings([source('governance/a', {}, { 'ci.green': MERGE })],
      source('project map', {}, { 'ci.green': MERGE })), ['ci.green', 'governance/a']);
  });

  it('the map adds the tokens no pack binds after the packs\', in its own order', () => {
    const merged = mergeBindings([source('governance/a', { 'forge.open_pr': OPEN },
      { 'ci.green': MERGE })], source('project map', { 'z.mine': MERGE, 'a.mine': MERGE },
      { 'lint.clean': { run: ['npm', 'run', 'lint'], severity: 'warn' } }));
    assert.deepEqual(order(merged), { keys: ['format', 'version', 'actions', 'checks'],
      actions: ['forge.open_pr', 'z.mine', 'a.mine'], checks: ['ci.green', 'lint.clean'] });
    assert.deepEqual(merged.notices, []);
  });

  it('a map alone binds its tokens: a file with no pack binding', () => {
    assert.deepEqual(mergeBindings([source('governance/a')],
      source('project map', { 'forge.open_pr': OPEN })),
    { doc: { format: 1, version: 1, actions: { 'forge.open_pr': OPEN }, checks: {} },
      notices: [] });
  });
});
