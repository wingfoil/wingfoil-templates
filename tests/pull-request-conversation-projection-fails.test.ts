// task-136 (plan-125), block (d): a commit the projection cannot read, its time over included, and
// what somebody else does to its labels meanwhile (spec-005 §10; the task's Design, D9 as the
// block's review amended it). What it says, and when, are in the two files named -projection and
// -projection-when. A WingFoil that fails or hangs is a stand-in for the true one.
import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';

import {
  ASK, CONCURRENCY, ended, launched, LISTENER, replyOn, source, TASK, withWorld,
} from './support/conversation-project';
import type { JobOptions, JobRun, World } from './support/conversation-project';
import {
  at, brought, FLOW, HANGS, IDLE, KEPT_LABELS, labelsOf, lateStatus, noHistory, noStatus,
  OLD_LABELS, OLD_TIME, PARKED, projected, projectionMark, seeded, started, theProjection, unread,
} from './support/conversation-projection';
import { pushed, withAsked } from './support/conversation-run';
import { commandOf } from './support/shells';

const NEW_LABEL = { state: 'in-progress', workflows: FLOW, ...started('item-flow') };
const NOT_RUN = 'The agent\'s run did not finish well, so nothing of it was pushed.';
const REJECTS = { kind: 'review', text: 'Not yet.' } as const;
const wingfoil = (cli: string): JobOptions => ({ env: { CONVERSATION_WINGFOIL_CLI: cli } });

/** Ended with a failure of its own, whichever of the two exits it has. */
const failed = (job: JobRun): void => {
  assert.ok([1, 2].includes(job.status ?? 0), `exit ${job.status}: ${job.stderr}`);
};
/** The same comment and no other, its commit said not to be read, the labels as they were. */
async function saysUnread(world: World, id: number,
  how: Parameters<typeof unread>[1] = {}): Promise<void> {
  assert.equal(theProjection(world).id, id);
  await unread(world, how);
  assert.deepEqual(labelsOf(world), [...OLD_LABELS].sort());
}

/** An older reading: the item parked, no run under way. Its comment's id. */
async function parkedBefore(world: World): Promise<number> {
  world.forge.labelPull(world.pull, OLD_LABELS);
  return world.comment(`${projectionMark(world)}\n\nRead at ${await world.head()}, for ${TASK}.`
    + `\n\n${at('in-progress')}\n\n${IDLE}\n\n${PARKED}\n\n${OLD_TIME}`, LISTENER).id;
}

describe('a commit that cannot be read (D9)', { concurrency: CONCURRENCY }, () => {
  const git = (command: string): JobOptions =>
    ({ git: `case " $* " in *' ${command} '*) exit 128;; esac` });
  const causes: [string, (world: World) => JobOptions, boolean?][] = [
    ['WingFoil gives no open run', (world) => wingfoil(noStatus(world))],
    ['WingFoil gives no history', (world) => wingfoil(noHistory(world))],
    ['git cannot fetch it', () => git('fetch')],
    ['git cannot write its files', () => git('worktree add')],
    ['git cannot give the commit', () => git('ls-remote'), false],
  ];
  for (const [name, cause, isKnown = true] of causes) {
    it(`the merge gate's completion: said, the job fails, and it is heard again: ${name}`, () =>
      withWorld({}, async (world) => {
        const { id } = seeded(world);
        failed(await world.onGate(cause(world)));
        assert.deepEqual(world.posted(), []);
        await saysUnread(world, id, { isKnown });
        const again = await world.filter('workflow_run', world.gate());
        ended(again);
        assert.deepEqual(['number', 'kind', 'source'].map(again.output),
          [`${world.pull}`, 'gate', await world.head()]);
        ended(await world.onGate());
        assert.ok((await projected(world)).said.includes(at('in-review')), 'read the next time');
      }));
  }

  it('the item by the id the pull request gives, a short one', () => withWorld(
    { title: 'task-001: the first item', body: '' }, async (world) => {
      const { id } = seeded(world);
      failed(await world.onGate(wingfoil(noStatus(world))));
      await saysUnread(world, id, { item: 'task-001' });
    }));

  it('written anew where there was none', () => withWorld({}, async (world) => {
    failed(await world.onGate(wingfoil(noStatus(world))));
    await unread(world);
    assert.deepEqual(labelsOf(world), []);
  }));

  it('at a launch: the run under way, no older reading left, exit 0', () => withWorld(NEW_LABEL,
    async (world) => {
      const id = await parkedBefore(world);
      const parent = await world.head();
      const since = Date.now();
      const job = await world.onComment(world.comment(ASK), wingfoil(noStatus(world)));
      await launched(world, job, parent, 'developer');
      await saysUnread(world, id, { since });
      const log = (job.stdout + job.stderr).split('\n')
        .filter((line) => line !== '' && !line.includes('recorded comment'));
      assert.ok(log.length > 0, 'the log says so');
    }));

  it('launching none: the reply stays, the job fails', () => withWorld({ state: 'backlog' },
    async (world) => {
      const { id } = seeded(world);
      const asked = world.comment(ASK);
      failed(await world.onComment(asked, wingfoil(noStatus(world))));
      assert.ok(replyOn(world, source(asked)).includes(at('backlog').slice(0, -1)));
      await saysUnread(world, id);
    }));

  it('at the end of a run: the answer and what was pushed stay, the job fails', () => withAsked({},
    async (asked) => {
      const { id } = seeded(asked.world);
      const hands = asked.hands();
      await hands.answer();
      const job = await hands.published(wingfoil(noStatus(asked.world)));
      failed(job);
      await pushed(asked, { ...job, status: 0 }, hands.head);
      await saysUnread(asked.world, id);
    }));
});

describe('its time over (D9)', { concurrency: CONCURRENCY }, () => {
  /** What `act` does, ended well before what hangs in it. */
  async function inTime(act: () => Promise<JobRun>): Promise<JobRun> {
    const start = performance.now();
    const job = await act();
    const seconds = (performance.now() - start) / 1000;
    assert.ok(seconds < HANGS - 5, `${seconds.toFixed(1)} s`);
    return job;
  }
  const lateGit = { env: { CONVERSATION_PROJECTION_SECONDS: '2' },
    git: `case " $* " in *' ls-remote '*) exec sleep ${HANGS};; esac` };
  // The time to come to WingFoil's reading, on a machine at work, and no more.
  const lateWingfoil = (world: World): JobOptions => ({ env: {
    CONVERSATION_PROJECTION_SECONDS: '10', CONVERSATION_WINGFOIL_CLI: lateStatus(world) } });

  for (const [program, options, isKnown] of [['WingFoil', lateWingfoil, true],
    ['git ls-remote', () => lateGit, false]] as const) {
    it(`${program}, at a launch: the line is pushed, the run launched, exit 0`, () => withWorld(
      { state: 'in-progress' }, async (world) => {
        const id = await parkedBefore(world);
        const parent = await world.head();
        const since = Date.now();
        const job = await inTime(() => world.onComment(world.comment(ASK), options(world)));
        await launched(world, job, parent, 'developer');
        assert.equal((await world.lines()).length, 1);
        await saysUnread(world, id, { since, isKnown });
      }));

    it(`${program}, at the end of a run that failed: its reply is posted, the job fails`, () =>
      withAsked({}, async (asked) => {
        const { id } = seeded(asked.world);
        failed(await inTime(() => asked.publish({ result: 'failure', ...options(asked.world) })));
        assert.ok(replyOn(asked.world, asked.source).includes(NOT_RUN));
        await saysUnread(asked.world, id, { isKnown });
      }));
  }

  it('WingFoil, after a failure of the job\'s own: its reject posted, its exit 1 kept', () =>
    withAsked({ ...REJECTS, records: 'not JSON\n' }, async (asked) => {
      const { id } = seeded(asked.world);
      const hands = asked.hands();
      await hands.answer();
      ended(await inTime(() => hands.published(lateWingfoil(asked.world))), 1);
      commandOf(replyOn(asked.world, asked.source), 'in a clone of the item\'s branch');
      await saysUnread(asked.world, id);
    }));

  it('git ls-remote, after a failure of the job\'s own: its exit 1 kept', () => withAsked(REJECTS,
    async (asked) => {
      const { id } = seeded(asked.world);
      const other = asked.world.review('CHANGES_REQUESTED', 'Another.');
      ended(await inTime(() => asked.publish({ result: 'failure', ...lateGit },
        { source: String(other.id) })), 1);
      assert.deepEqual(asked.world.posted(), []);
      await saysUnread(asked.world, id, { isKnown: false });
    }));
});

describe('the labels, somebody else at them too (D9)', { concurrency: CONCURRENCY }, () => {
  const LABELS = 'repos/{owner}/{repo}/labels';

  it('one created just before: refused with 422, no failure, and added', () => withWorld(NEW_LABEL,
    async (world) => {
      const isDone = world.doneJustBefore('POST', LABELS);
      ended(await world.onGate());
      assert.ok(isDone(), 'somebody else created it');
      assert.deepEqual(labelsOf(world), ['wf:build']);
      assert.equal(world.forge.labels().length, 1);
    }));

  it('one removed just before: 404, no failure, and the others are removed', () => withWorld({},
    async (world) => {
      const comment = seeded(world);
      const isDone = world.doneJustBefore('DELETE',
        `repos/{owner}/{repo}/issues/${world.pull}/labels/`);
      ended(await world.onGate());
      assert.ok(isDone(), 'somebody else removed it');
      await brought(world, comment);
    }));

  it('exit 2, nothing created: the forge fails when asked for the label alone', () => withWorld(
    NEW_LABEL, async (world) => {
      world.forge.labelPull(world.pull, KEPT_LABELS);
      const before = world.forge.labels();
      world.aroundForge(`if (args.some((each) => each.startsWith(${JSON.stringify(`${LABELS}/`)
      }))) {`, '  return { status: 1, stdout: JSON.stringify({ message: "Server Error", '
        + 'status: "500" }) };', '}', 'return whole();');
      ended(await world.onGate(), 2);
      assert.deepEqual(world.forge.labels(), before);
      assert.deepEqual(labelsOf(world), KEPT_LABELS);
    }));

  it('exit 2: a creation refused for any other reason', () => withWorld(NEW_LABEL,
    async (world) => {
      world.aroundForge(`if (args.includes("POST") && args.includes(${JSON.stringify(LABELS)})) {`,
        '  return { status: 1, stdout: JSON.stringify({ message: "Forbidden", status: "403" }) };',
        '}', 'return whole();');
      ended(await world.onGate(), 2);
      assert.deepEqual(labelsOf(world), []);
    }));
});
