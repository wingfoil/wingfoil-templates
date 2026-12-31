// task-136 (plan-125), block (d): the projection (spec-005 §10; the task's Design, D9): what it
// says at each state, `/wf status` and `/wf next`, the comment it is kept in and its labels. When
// it is written, and the merge gate's completion, are in
// pull-request-conversation-projection-when.test.ts. The open runs are WingFoil's own, started in
// the fixture; the shapes it refuses to have are given by a stand-in, named where it is used.
import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';

import {
  blocksOf, BUG, CONCURRENCY, DEV, element, elementPath, ended, FORGE_TOKEN, gitAt, LEAD, LISTENER,
  mark, member, OTHER, replyOn, REPOSITORY, said, SERVER, source, STRANGER, TASK,
  TRUNK, trust, withWorld,
} from './support/conversation-project';
import type { JobOptions, World, WorldOptions } from './support/conversation-project';
import {
  at, bodyOf, built, each, FLOW, IDLE, KEPT_LABELS, labelsOf, MERGE_NEXT, NO_STEP, OLD_LABELS,
  OWED, PARKED, phase, projected, projectionMark, reading, shownIn, started, step, theProjection,
} from './support/conversation-projection';
import type { Shown } from './support/conversation-projection';

const BUILD = step('work-item', 'build', 'developer');
const OPEN = step('pull-request-integration', 'open', 'product-owner');
const FIXED = '2026-01-15T10:00:00Z';

/** A text without the time it was read at. */
const timeless = (text: string): string => text.replace(/^Read on \S+\.$/m, `Read on ${FIXED}.`);

/** `/wf status` asked: the reply, and the projection beside it. */
async function status(world: World, options?: JobOptions): Promise<{ reply: string;
  shown: Shown }> {
  const before = Date.now();
  const comment = world.comment('/wf status', DEV);
  const job = await world.onComment(comment, options);
  ended(job);
  assert.equal(job.output('launch'), '');
  const shown = await projected(world);
  assert.ok(shown.time >= before - 1000 && shown.time <= Date.now(), 'the time of the reading');
  return { reply: replyOn(world, source(comment)), shown };
}

interface Case {
  name: string;
  options: WorldOptions;
  /** Lines that change what WingFoil gives, a stand-in's. */
  change?: string[];
  said: string[];
  lines?: string[];
  labels?: string[];
}

const cases: Case[] = [
  { name: 'a task at in-progress, one open run', options: { state: 'in-progress', workflows: FLOW,
    ...started('item-flow') }, said: [at('in-progress'), IDLE], lines: [BUILD],
  labels: ['wf:build'] },
  { name: 'a task at in-review, no open run: the approval from the ungated', options: {},
    said: [at('in-review'), IDLE, NO_STEP], lines: [OWED] },
  { name: 'a task at in-review, two open runs: the approval from the run\'s own', options: {
    workflows: FLOW, ...built(TASK, 'pull-request-loop') }, said: [at('in-review'), IDLE],
  lines: [step('work-item', 'approve', 'approver'), OPEN, OWED],
  labels: ['wf:approve', 'wf:open'] },
  { name: 'a task at approved: no approval is owed', options: { state: 'approved',
    ...started('pull-request-loop') }, said: [at('approved'), IDLE, MERGE_NEXT], lines: [OPEN],
  labels: ['wf:open'] },
  { name: 'a task at approved, no open run', options: { state: 'approved' },
    said: [at('approved'), IDLE, MERGE_NEXT, NO_STEP] },
  { name: 'a bug at in-review, its own loop', options: { item: BUG,
    ...started('pull-request-bug-loop') }, said: [at('in-review'), IDLE],
  lines: [step('pull-request-bug-integration', 'open', 'developer'), OWED],
  labels: ['wf:open'] },
  { name: 'a bug at resolved: no approval, though WingFoil has it among the ungated', options: {
    item: BUG, state: 'resolved', branch: async (world) => {
      await started('pull-request-bug-loop').branch?.(world);
      const read = JSON.parse(await world.wingfoil('workflow', 'status', '--format', 'json')) as
        { ungated: { id: string }[] };
      assert.ok(read.ungated.some(({ id }) => id === BUG), 'as WingFoil has it');
    } }, said: [at('resolved'), IDLE, MERGE_NEXT],
  lines: [step('pull-request-bug-integration', 'open', 'developer')], labels: ['wf:open'] },
  { name: 'a task at another state: another item\'s step and approval are not its own', options: {
    state: 'draft', files: { [elementPath(OTHER)]: element(OTHER, 'in-review') }, workflows: FLOW,
    ...built(OTHER) }, said: [at('draft'), IDLE, NO_STEP] },
  { name: 'a task at done, whose build nobody recorded: shown as WingFoil gives it', options: {
    state: 'done', workflows: FLOW, ...started('item-flow') }, said: [at('done'), IDLE],
  lines: [BUILD], labels: ['wf:build'] },
  { name: 'a task at in-progress, another\'s approval not in a run', options: {
    state: 'in-progress', files: { [elementPath(OTHER)]: element(OTHER, 'in-review') } },
  said: [at('in-progress'), IDLE, NO_STEP] },
  { name: 'the item second of two an approval of a run awaits (a stand-in)',
  options: { workflows: FLOW, ...built(TASK) },
  change: ['  document.pendingApprovals[0].awaiting.elements.unshift('
    + `{ type: "task", id: ${JSON.stringify(OTHER)} });`], said: [at('in-review'), IDLE],
  lines: [step('work-item', 'approve', 'approver'), OWED], labels: ['wf:approve'] },
  { name: 'a step whose role WingFoil gives as null (a stand-in)', options: { state: 'in-progress',
    workflows: FLOW, ...started('item-flow') },
  change: ['  document.open[0].frontier.forEach((each) => { each.role = null; });'],
  said: [at('in-progress'), IDLE], lines: [step('work-item', 'build', 'none')],
  labels: ['wf:build'] },
  { name: 'parked, with its reason', options: { ledger: [said('pause', 11, 'Waiting for a word.')],
    ...started('pull-request-loop') }, said: [at('in-review'), IDLE, PARKED],
  lines: [OPEN, OWED, 'Parked: Waiting for a word.'], labels: ['wf:open'] },
  { name: 'parked, with no step', options: { state: 'in-progress',
    ledger: [said('pause', 11, 'A first.'), said('resume', 12, ''), said('pause', 13, 'A second.')],
  }, said: [at('in-progress'), IDLE, PARKED, NO_STEP], lines: ['Parked: A second.'] },
  { name: 'no longer parked', options: { state: 'in-progress',
    ledger: [said('pause', 11, 'A first.'), said('resume', 12, '')] },
  said: [at('in-progress'), IDLE, NO_STEP] },
];

describe('what the projection says (D9), and /wf status', { concurrency: CONCURRENCY }, () => {
  for (const { name, options, change, said: words, lines = [], labels = [] } of cases) {
    it(name, () => withWorld(options, async (world) => {
      const head = await world.head();
      const { reply, shown } = await status(world, change === undefined ? {}
        : { env: { CONVERSATION_WINGFOIL_CLI: reading(world, 'changed', ...change) } });
      assert.equal(shown.item, world.item);
      assert.deepEqual(shown.said, words);
      // Which run comes first is WingFoil's to say; the steps come before the rest.
      const steps = lines.filter((line) => line.startsWith('Step: '));
      assert.deepEqual(shown.lines.slice(0, steps.length).sort(), [...steps].sort());
      assert.deepEqual(shown.lines.slice(steps.length), lines.slice(steps.length));
      assert.deepEqual(labelsOf(world), labels);
      assert.equal(timeless(reply).trim(), timeless(bodyOf(world)).trim(),
        'the reply is the same content');
      assert.equal(await world.head(), head, 'nothing written in the ledger');
    }));
  }

  it('a ledger that cannot be read: the reply says so, and the projection', () => withWorld(
    { ledger: '{\n', ...started('pull-request-loop') }, async (world) => {
      const comment = world.comment('/wf status');
      ended(await world.onComment(comment));
      const lost = 'The item\'s ledger cannot be read';
      const reply = replyOn(world, source(comment));
      assert.ok(reply.includes(lost) && !reply.includes('Read at'), reply);
      const shown = await projected(world);
      assert.ok(shown.said.some((line) => line.startsWith(lost)), shown.said.join('\n'));
      assert.ok(!shown.said.includes(PARKED));
      assert.deepEqual(shown.lines, [OPEN, OWED], 'the rest is read');
      assert.deepEqual(labelsOf(world), ['wf:open']);
    }));

  it('the pull request gives the item\'s id cut short: its full one is named', () => withWorld(
    { title: 'task-001: the first item', body: '' }, async (world) => {
      assert.equal((await status(world)).shown.item, TASK);
    }));

  // At a state a gate of memory.yaml waits on, WingFoil has the item among the ungated.
  const others: [string, string, [string, boolean][]][] = [
    ['a task', TASK, [['pending', true], ['backlog', false]]],
    ['a bug', BUG, [['draft', false], ['open', true], ['triaged', true], ['planned', true],
      ['in-progress', false], ['closed', false]]],
  ];
  for (const [name, item, states] of others) {
    it(`${name} at each other state, no open run`, () => withWorld({ item },
      async (world) => {
        for (const [state, isOwed] of states) {
          await world.commit({ [elementPath(item)]: element(item, state) });
          await world.push();
          ended(await world.onGate());
          const shown = await projected(world);
          assert.deepEqual([shown.said, shown.lines],
            [[at(state), IDLE, NO_STEP], isOwed ? [OWED] : []]);
        }
      }));
  }

  it('the ledger is the item\'s, whose id the pull request gives cut short', () => withWorld(
    { title: 'task-001: the first item', body: '', ledger: [said('pause', 11, 'A reason.')] },
    async (world) => {
      ended(await world.onGate());
      assert.ok((await projected(world)).said.includes(PARKED));
    }));

  it('a run started on the integration branch shows once that branch is merged', () => withWorld(
    { state: 'in-review' }, async (world) => {
      ended(await world.onGate());
      assert.ok((await projected(world)).said.includes(NO_STEP));
      await world.git('switch', '--quiet', TRUNK);
      await world.commit({ [elementPath(TASK)]: element(TASK, 'in-review') });
      await world.wingfoil('workflow', 'start', 'pull-request-loop');
      await world.push(TRUNK);
      ended(await world.onGate());
      const before = await projected(world);
      assert.ok(before.said.includes(NO_STEP) && !before.lines.includes(OPEN));
      await world.git('switch', '--quiet', 'item/first');
      await world.git('merge', '--quiet', '--no-ff', '-m', 'the integration branch', TRUNK);
      await world.push();
      ended(await world.onGate());
      const after = await projected(world);
      assert.ok(!after.said.includes(NO_STEP) && after.lines.includes(OPEN));
    }));

  const approvers: [string, NonNullable<WorldOptions['dna']>, RegExp][] = [
    ['two of them, each by name', (dna) => {
      dna.team.members[1] = { ...dna.team.members[1], roles: ['developer', 'approver'] };
    }, /^Approval owed by: (?=.*Kittiwake Lead)(?=.*Kittiwake Developer)/],
    ['nobody', (dna) => {
      dna.team.members[0] = { ...dna.team.members[0], roles: ['developer'] };
    }, /^(?=.*\bowed\b).*nobody holds the approver's role/],
  ];
  for (const [name, dna, line] of approvers) {
    for (const [where, options] of [['the ungated', {}],
      ['a run\'s pending approvals', { workflows: FLOW, ...built(TASK) }]] as const) {
      it(`who holds the approver's role: ${name}, from ${where}`, () => withWorld(
        { ...options, dna }, async (world) => {
          const { shown } = await status(world);
          const owed = shown.lines.filter((each) => !each.startsWith('Step: '));
          assert.equal(owed.length, 1, shown.lines.join('\n'));
          assert.match(owed[0] ?? '', line);
        }));
    }
  }

  it('never an email, and no other name\'s', () => withWorld({ workflows: FLOW, ...built(TASK) },
    async (world) => {
      const { reply } = await status(world);
      assert.doesNotMatch(reply + bodyOf(world), /@/);
      assert.doesNotMatch(reply, /Kittiwake (?:Developer|Agent)/);
    }));

  it('an entry of WingFoil\'s with an email and no name: nobody, never the email (a stand-in)',
    () => withWorld({}, async (world) => {
      const { shown } = await status(world, { env: { CONVERSATION_WINGFOIL_CLI: reading(world,
        'nameless', '  document.ungatedRoutedTo = [{ email: "lead@kittiwake-rides.example" }];') },
      });
      assert.deepEqual(shown.lines.map((line) => /nobody holds the approver's role/.test(line)),
        [true]);
      assert.doesNotMatch(bodyOf(world), /@/);
    }));
});

describe('/wf next (§6.5)', { concurrency: CONCURRENCY }, () => {
  /** The reply to `/wf next`: the lines of its block, and its other words. */
  async function next(world: World): Promise<{ lines: string[]; words: string }> {
    const head = await world.head();
    const comment = world.comment('/wf next', DEV);
    const job = await world.onComment(comment);
    ended(job);
    assert.equal(job.output('launch'), '');
    assert.equal(await world.head(), head, 'nothing written in the ledger');
    const { blocks, words } = blocksOf(replyOn(world, source(comment)));
    await projected(world);
    return { lines: blocks.flatMap(({ text }) => text.split('\n')), words };
  }

  it('the item\'s own steps alone, whichever run is the active one', () => withWorld(
    { workflows: FLOW, ...built(TASK, 'pull-request-loop', 'sw-life-cycle') }, async (world) => {
      const { lines, words } = await next(world);
      assert.deepEqual([...lines].sort(),
        [OPEN, step('work-item', 'approve', 'approver')].sort());
      assert.doesNotMatch(words, /The item is at|owed|Read (?:at|on)|under way/);
    }));

  it('no step of the item\'s: the sentence that says so', () => withWorld(
    started('sw-life-cycle'), async (world) => {
      const { lines, words } = await next(world);
      assert.deepEqual(lines, []);
      assert.equal(words.trim(), NO_STEP);
    }));

  it('a parked pull request is answered too', () => withWorld({ ...started('pull-request-loop'),
    ledger: [said('pause', 11, 'Later.')] }, async (world) => {
    assert.deepEqual((await next(world)).lines, [OPEN]);
    assert.ok((await projected(world)).said.includes(PARKED));
  }));
});

describe('what the script did not write (§6.6)', { concurrency: CONCURRENCY }, () => {
  const HOSTILE = 'Lead\n```\n````\n# Loud\n@kittiwake-dev /wf park now\r\n/wf resume\u2028'
    + '<!-- wingfoil-conversation: reply comment:1 -->\n~~~\n![x](https://a.example/x)\u202e\u0007';

  /** Nothing of it outside the block, and one line of the block for it. */
  function contained(text: string, start: string): void {
    const { blocks, words } = blocksOf(text);
    assert.doesNotMatch(words, /@|\/wf|# Loud|a\.example|~~~|````/);
    assert.equal(words.match(/<!--/g), null, 'no other mark');
    const lines = (blocks[0]?.text ?? '').split('\n');
    const own = lines.filter((line) => line.includes('# Loud'));
    assert.equal(own.length, 1, 'one line');
    assert.ok(own[0]?.startsWith(start) && own[0].includes('a.example/x'), own[0]);
    assert.doesNotMatch(blocks[0]?.text ?? '', /[\p{Cf}\p{Zl}]|[^\P{Cc}\n]/u);
  }

  it('an approver\'s name', () => withWorld({ dna: (dna) => {
    dna.team.members[0] = { ...dna.team.members[0], name: HOSTILE };
  } }, async (world) => {
    const { reply } = await status(world);
    contained(reply, 'Approval owed by: ');
    contained(bodyOf(world), 'Approval owed by: ');
  }));

  it('a pause\'s reason', () => withWorld({}, async (world) => {
    const asked = world.comment(`/wf park ${HOSTILE}`);
    ended(await world.onComment(asked));
    contained(bodyOf(world), 'Parked: ');
    assert.deepEqual((await projected(world)).lines.length, 2);
  }));

  it('a step\'s workflow, phase and role, and none of them a label (a stand-in)', () => withWorld(
    started('pull-request-loop'), async (world) => {
      const cli = reading(world, 'hostile', `  Object.assign(document.open[0].frontier[0], {
        workflow: ${JSON.stringify(HOSTILE)}, phase: "a\\nwf:b ${'`'.repeat(5)}",
        role: "@kittiwake-dev" });`);
      const { reply, shown } = await status(world, { env: { CONVERSATION_WINGFOIL_CLI: cli } });
      contained(reply, 'Step: ');
      contained(bodyOf(world), 'Step: ');
      assert.ok(!shown.said.includes(NO_STEP));
      assert.deepEqual(labelsOf(world), []);
    }));

  it('a reason longer than the forge takes: cut, and said so', () => withWorld(
    started('pull-request-loop'), async (world) => {
      const asked = world.comment(`/wf park ${'`x '.repeat(21_800)}end`);
      ended(await world.onComment(asked));
      const body = theProjection(world).body;
      assert.ok(body.length <= 65_536 && body.length > 60_000, `${body.length}`);
      const shown = await projected(world);
      assert.ok(shown.said.some((line) => line.startsWith('Cut here')), shown.said.join('\n'));
      assert.deepEqual(shown.lines.slice(0, 2), [OPEN, OWED]);
      assert.ok(shown.lines[2]?.startsWith('Parked: `x `x'));
      const again = world.comment('/wf status');
      ended(await world.onComment(again));
      const reply = world.posted().at(-1)?.body ?? '';
      assert.ok(reply.startsWith(`${mark('reply', source(again))}\n`) && reply.length <= 65_536);
      assert.deepEqual(shownIn(reply.slice(reply.indexOf('\n') + 1)).lines.slice(0, 2),
        [OPEN, OWED]);
    }));

  it('a reason cut: the link to its own line of the ledger', () => withWorld({ ledger: [
    said('comment', 10, 'One.'), said('pause', 11, '`x '.repeat(21_800))] }, async (world) => {
    ended(await world.onGate());
    const shown = await projected(world);
    assert.ok(shown.said.includes('Cut here; the pause\'s reason is whole in the ledger: '
      + `${SERVER}/${REPOSITORY}/blob/${shown.commit}/${world.ledger}#L2`), shown.said.join('\n'));
  }));

  it('a state of another form stands in no sentence', () => withWorld({ state: 'in-review',
    memory: (text) => text.replaceAll('in-review', 'In_Review'),
    files: { [elementPath(TASK)]: element(TASK, 'In_Review') } }, async (world) => {
    ended(await world.onGate());
    assert.ok((await projected(world)).said.includes(at('an unknown state')));
  }));
});

describe('the comment it is kept in (§6.6)', { concurrency: CONCURRENCY }, () => {
  const byListener = (world: World, body: string): number =>
    world.comment(body, LISTENER).id;
  const OLD = 'Read at 0000000000000000000000000000000000000000, for task-001-first-item.';
  const old = (world: World): string => `${projectionMark(world)}\n\n${OLD}\n\nRead on ${FIXED}.`;

  it('written once, then changed in place, whole', () => withWorld({ state: 'in-progress' },
    async (world) => {
      ended(await world.onGate());
      const first = theProjection(world);
      assert.ok((await projected(world)).said.includes(at('in-progress')));
      await world.commit({ [elementPath(TASK)]: element(TASK, 'in-review') });
      await world.push();
      for (let time = 0; time < 2; time += 1) {
        ended(await world.onGate());
        const now = theProjection(world);
        assert.equal(now.id, first.id);
        assert.deepEqual((await projected(world)).said, [at('in-review'), IDLE, NO_STEP]);
      }
    }));

  it('one another account edited no longer counts: a new one', () => withWorld({},
    async (world) => {
      const edited = byListener(world, old(world));
      world.forge.editComment(edited, { body: `${old(world)}\n\nMine.`, editor: LEAD });
      ended(await world.onGate());
      const [first, second, ...more] = world.projections();
      assert.deepEqual(more, []);
      assert.equal(first?.id, edited);
      assert.ok(first?.body.endsWith('Mine.'), 'left as it is');
      await projected(world, second);
      ended(await world.onGate());
      assert.equal(world.projections().length, 2, 'the new one is then changed in place');
    }));

  it('a member\'s, a stranger\'s or a deleted account\'s with the mark does not count', () =>
    withWorld({ trust: trust(member(LEAD), member(DEV)) }, async (world) => {
      const authors = [DEV, STRANGER, null];
      const others = authors.map((author) =>
        world.forge.addComment(world.pull, { author, body: old(world) }));
      ended(await world.onGate());
      await projected(world);
      const kept = world.forge.readPull(world.pull).comments ?? [];
      for (const other of others) assert.deepEqual(kept.find(({ id }) => id === other.id), other);
    }));

  it('a login that is not the token\'s account\'s: /wf status twice, two replies and two of them',
    () => withWorld({}, async (world) => {
      const wrong = { env: { CONVERSATION_LOGIN: DEV.login } };
      for (const time of [1, 2]) {
        const asked = world.comment('/wf status');
        const heard = await world.filterComment(asked, wrong);
        ended(heard);
        assert.equal(heard.output('source'), String(asked.id));
        ended(await world.onComment(asked, wrong));
        const reply = world.posted().at(-1)?.body ?? '';
        assert.ok(reply.startsWith(mark('reply', source(asked))), reply);
        assert.ok(reply.includes(at('in-review')), reply);
        assert.deepEqual([world.posted().length, world.projections().length], [time, time]);
      }
    }));

  it('two of them: the first is changed, the second left', () => withWorld({}, async (world) => {
    const [first, second] = [byListener(world, old(world)), byListener(world, old(world))];
    ended(await world.onGate());
    const [one, two, ...more] = world.projections();
    assert.deepEqual([one?.id, two?.id, more], [first, second, []]);
    await projected(world, one);
    assert.equal(two?.body, old(world));
  }));

  it('its mark is this pull request\'s, on the first line', () => withWorld({}, async (world) => {
    const bodies = [`${mark('projection', `pull-request:${world.pull}9`)}\n\n${OLD}`,
      `A word.\n${old(world)}`, `${mark('reply', `pull-request:${world.pull}`)}\n\n${OLD}`];
    for (const body of bodies) byListener(world, body);
    ended(await world.onGate());
    const now = [...world.projections(), ...world.posted()].map(({ body }) => body);
    assert.equal(now.length, 4);
    for (const body of bodies) assert.ok(now.includes(body), body);
    await projected(world, world.projections().at(-1));
  }));

  it('one deleted is written anew', () => withWorld({}, async (world) => {
    const gone = byListener(world, old(world));
    world.forge.deleteComment(gone);
    ended(await world.onGate());
    assert.notEqual(theProjection(world).id, gone);
  }));
});

describe('the labels (§10)', { concurrency: CONCURRENCY }, () => {
  const TWO = { workflows: FLOW, ...built(TASK, 'pull-request-loop') };

  it('those that hold are created with one look; the others of wf: go, no other does', () =>
    withWorld(TWO, async (world) => {
      world.forge.labelPull(world.pull, OLD_LABELS);
      const before = world.forge.labels();
      ended(await world.onGate());
      assert.deepEqual(labelsOf(world), [...KEPT_LABELS, 'wf:approve', 'wf:open'].sort());
      const now = world.forge.labels();
      assert.deepEqual(now.slice(0, before.length), before, 'none deleted, none changed');
      const made = now.slice(before.length);
      assert.deepEqual(made.map(({ name }) => name).sort(), ['wf:approve', 'wf:open']);
      assert.deepEqual([...new Set(made.map(({ color }) => color.toLowerCase()))], ['ededed']);
      assert.equal(new Set(made.map(({ description }) => description)).size, 1);
      assert.ok(made.every(({ description }) => (description ?? '') !== ''), 'a description');
      ended(await world.onGate());
      assert.deepEqual(world.forge.labels(), now, 'none created twice');
      assert.deepEqual(labelsOf(world), [...KEPT_LABELS, 'wf:approve', 'wf:open'].sort());
    }));

  it('names that differ by case are the same', () => withWorld(TWO, async (world) => {
    // The repository has both; the pull request one of them.
    world.forge.labelPull(world.pull, ['wf:Open', 'WF:Approve']);
    world.forge.labelPull(world.pull, ['wf:Open']);
    const before = world.forge.labels();
    ended(await world.onGate());
    assert.deepEqual(labelsOf(world), ['WF:Approve', 'wf:Open']);
    assert.deepEqual(world.forge.labels(), before, 'none created');
  }));

  it('any label that starts so goes, whatever its case and its other characters', () => withWorld(
    {}, async (world) => {
      world.forge.labelPull(world.pull, ['WF:Old', 'wf:a/b', 'wf:100%', 'wf:?x#y', 'area']);
      ended(await world.onGate());
      assert.deepEqual(labelsOf(world), ['area']);
    }));

  it('one the repository has by an account\'s hand, with its own colour, is used', () => withWorld(
    { state: 'in-progress', workflows: FLOW, ...started('item-flow') }, async (world) => {
      world.forge.labelPull(world.pull, ['wf:build']);
      world.forge.labelPull(world.pull, []);
      const before = world.forge.labels();
      world.forge.fail('label.create', 'always');
      ended(await world.onGate());
      assert.deepEqual(labelsOf(world), ['wf:build']);
      assert.deepEqual(world.forge.labels(), before);
    }));

  it('two runs at a phase of one name: two steps, one label', () => withWorld({
    state: 'in-progress', workflows: { ...FLOW,
      'other-flow': each('other-flow', 'task', 'other-item', 'in-progress'),
      'other-item': phase('other-item', 'build') }, ...started('item-flow', 'other-flow') },
  async (world) => {
    ended(await world.onGate());
    assert.deepEqual([...(await projected(world)).lines].sort(),
      [BUILD, step('other-item', 'build', 'developer')].sort());
    assert.deepEqual(labelsOf(world), ['wf:build']);
  }));

  for (const [length, labels] of [[47, [`wf:${'a'.repeat(47)}`]], [48, []]] as const) {
    it(`a phase of ${length} characters: ${labels.length} label, and the step shown`, () =>
      withWorld({ workflows: { 'long-flow': each('long-flow', 'task', 'long-item', 'in-review'),
        'long-item': phase('long-item', 'a'.repeat(length)) }, ...started('long-flow') },
      async (world) => {
        ended(await world.onGate());
        assert.deepEqual(labelsOf(world), labels);
        assert.ok((await projected(world)).lines
          .includes(step('long-item', 'a'.repeat(length), 'developer')));
      }));
  }

  it('more labels than the forge gives in one page', () => withWorld(started('pull-request-loop'),
    async (world) => {
      const many = Array.from({ length: 104 }, (_, index) => `area-${index}`);
      world.forge.labelPull(world.pull, [...many, 'wf:open', 'wf:old']);
      const before = world.forge.labels();
      world.forge.labelPull(world.pull, [...many, 'wf:old']);
      ended(await world.onGate());
      assert.deepEqual(labelsOf(world), [...many, 'wf:open'].sort());
      assert.deepEqual(world.forge.labels(), before, 'the one it has is found');
    }));
});

describe('how WingFoil is asked (§10, D4)', { concurrency: CONCURRENCY }, () => {
  it('`workflow status` in a worktree of the branch\'s commit, and never with the token', () =>
    withWorld(started('pull-request-loop'), async (world) => {
      const job = await world.onComment(world.comment('/wf status'), { env: {
        GITHUB_TOKEN: FORGE_TOKEN, GH_TOKEN: FORGE_TOKEN } });
      ended(job);
      await projected(world);
      const asked = job.calls.filter(({ program }) => program === 'wingfoil');
      for (const { args, env } of asked) {
        assert.ok(!Object.values(env).some((value) => value.includes(FORGE_TOKEN)), args.join(' '));
      }
      const read = asked.filter(({ args }) => args.join(' ').startsWith('workflow status'));
      assert.ok(read.length > 0, 'it was asked');
      for (const { args, cwd } of read) {
        assert.deepEqual(args, ['workflow', 'status', '--format', 'json']);
        assert.equal((await gitAt(cwd, 'rev-parse', 'HEAD')).trim(), await world.head());
      }
      assert.ok(!asked.some(({ args }) => args[1] === 'next'), 'never workflow next');
      for (const { program, args } of job.calls) {
        assert.ok(!args.join(' ').includes(FORGE_TOKEN), `${program}: an argument`);
      }
      assert.ok(!(job.stdout + job.stderr).includes(FORGE_TOKEN));
    }));
});
