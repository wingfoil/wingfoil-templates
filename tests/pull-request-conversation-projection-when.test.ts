// task-136 (plan-125), block (d): when the projection is written (spec-005 §10; the task's Design,
// D9): at a launch, at each ending of `receive` that launches none, at each of `publish`, and at
// the merge gate's completion, which `filter` hears for it alone; what a projection that cannot be
// written changes; a pull request that changes a protected file. What the projection says is in
// pull-request-conversation-projection.test.ts.
import { strict as assert } from 'node:assert';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import {
  ASK, BRANCH, BUG, CLI, CONCURRENCY, DEFAULT_TOKEN, DEV, element, elementPath, ended, FORGE_TOKEN,
  gitAt, launched, LEAD, LISTENER, mark, OTHER, replyOn, said, source, TASK, TRUNK,
  withWorld,
} from './support/conversation-project';
import type { JobOptions, JobRun, World, WorldOptions } from './support/conversation-project';
import {
  at, brought, FLOW, IDLE, isWorking, KEPT_LABELS, labelsOf, PARKED,
  projected, projectionMark, PROTECTED_CHANGED, seeded, started, theProjection, bodyOf,
  unchanged,
} from './support/conversation-projection';
import {
  AS_PERSON, DISCARDED, MOVED, pushed, shallow, withAsked,
} from './support/conversation-run';
import type { Asked } from './support/conversation-run';
import type { EventPayload } from './support/fake-forge-events';
import type { FakePull } from './support/fake-forge';

const NEW_LABEL = { state: 'in-progress', workflows: FLOW, ...started('item-flow') };
const NOT_RUN = 'The agent\'s run did not finish well, so nothing of it was pushed.';

describe('receive, launching a run (§10)', { concurrency: CONCURRENCY }, () => {
  it('after the line is pushed: the run under way, its link and its start', () => withWorld(
    NEW_LABEL, async (world) => {
      const before = Date.now();
      const parent = await world.head();
      const job = await world.onComment(world.comment(ASK));
      await launched(world, job, parent, 'developer');
      const shown = await projected(world);
      assert.equal(shown.commit, job.output('commit'), 'read at the commit it pushed');
      assert.equal(shown.item, TASK);
      assert.ok(shown.said.includes(at('in-progress')));
      isWorking(shown, before);
      assert.deepEqual(labelsOf(world), ['wf:build']);
    }));

  it('another pull request of the same branch does not show that run', () => withWorld(NEW_LABEL,
    async (world) => {
      const parent = await world.head();
      await launched(world, await world.onComment(world.comment(ASK)), parent, 'developer');
      const first = theProjection(world);
      const other = world.forge.addPull({ title: `${TASK}: the same`, body: '', base: 'main',
        head: BRANCH, author: DEV }).number;
      const head = await world.head();
      ended(await world.receive('workflow_run', world.gate(),
        { number: other, kind: 'gate', source: head }));
      const bodies = (world.forge.readPull(other).comments ?? []).map(({ body }) => body);
      assert.equal(bodies.length, 1);
      assert.ok(bodies[0]?.includes(`Read at ${head}, for ${TASK}.`), bodies[0]);
      assert.ok(bodies[0]?.includes(IDLE), bodies[0]);
      assert.equal(theProjection(world).body, first.body, 'the first says it still');
    }));

  it('a review\'s run too, the comment changed in place', () => withWorld({}, async (world) => {
    const comment = seeded(world);
    const before = Date.now();
    const parent = await world.head();
    await launched(world, await world.onReview(world.review('CHANGES_REQUESTED', 'Not yet.')),
      parent, 'reviewer');
    assert.equal(theProjection(world).id, comment.id);
    isWorking(await projected(world), before);
    assert.deepEqual(labelsOf(world), KEPT_LABELS);
  }));

  const failures: [string, (world: World) => void][] = [
    ['its comment is refused', (world) => { world.forge.fail('comment.create', 'always'); }],
    ['a label is refused', (world) => {
      world.forge.fail('label.create', 'always');
      world.forge.fail('label.add', 'always');
    }],
  ];
  for (const [name, fail] of failures) {
    it(`a projection that cannot be written stops no launch, and the log says so: ${name}`, () =>
      withWorld(NEW_LABEL, async (world) => {
        const parent = await world.head();
        fail(world);
        const job = await world.onComment(world.comment(ASK));
        await launched(world, job, parent, 'developer');
        const log = (job.stdout + job.stderr).split('\n')
          .filter((line) => line !== '' && !line.includes('recorded comment'));
        assert.ok(log.length > 0, 'the log says so');
        assert.deepEqual(world.projections().length, name === 'a label is refused' ? 1 : 0,
          'the comment is written before the labels');
      }));
  }
});

describe('receive, launching none (§10)', { concurrency: CONCURRENCY }, () => {
  const parked = said('pause', 11, 'A reason.');
  type Ending = [string, WorldOptions, (world: World) => Promise<JobRun>, string[]?];
  const comments = (body: string, by = LEAD) => (world: World): Promise<JobRun> =>
    world.onComment(world.comment(body, by));
  const endings: Ending[] = [
    ['a state where no agent answers', { state: 'backlog' }, comments(ASK), [at('backlog')]],
    ['parked', { ledger: [parked] }, comments(ASK), [PARKED]],
    ['an unknown command', {}, comments('/wf dance')],
    ['/wf dl', {}, comments('/wf dl A decision')],
    ['/wf park, its line pushed', {}, comments('/wf park Wait.', DEV), [PARKED]],
    ['/wf resume, its line pushed', { ledger: [parked] }, comments('/wf resume')],
    ['the approver\'s approval', {}, (world) => world.onReview(world.review('APPROVED', 'Good.'))],
    ['an edited comment', {}, (world) => {
      const { id } = world.comment(ASK);
      return world.onComment(world.forge.editComment(id, { body: `${ASK}!`, editor: LEAD }));
    }],
    ['no agent for the role', { dna: (dna) => { dna.team.agents = []; } }, comments(ASK)],
    ['a review that says nothing', {},
      (world) => world.onReview(world.review('CHANGES_REQUESTED'))],
    ['its push refused, three times', {}, (world) => {
      world.declinePushes();
      return world.onComment(world.comment(ASK));
    }],
  ];
  for (const [name, options, act, words = []] of endings) {
    it(`after its reply, no agent at work: ${name}`, () => withWorld(options, async (world) => {
      const comment = seeded(world);
      const job = await act(world);
      ended(job);
      assert.equal(job.output('launch'), '');
      assert.equal(world.posted().length, 1, 'its reply');
      const shown = await brought(world, comment);
      for (const word of words) assert.ok(shown.said.includes(word), shown.said.join('\n'));
      if (!words.includes(PARKED)) assert.ok(!shown.said.includes(PARKED));
    }));
  }

  it('the reply is there before the projection', () => withWorld({ state: 'backlog' },
    async (world) => {
      ended(await world.onComment(world.comment(ASK)));
      assert.ok((world.posted()[0]?.id ?? Infinity) < theProjection(world).id);
    }));

  const drops: Ending[] = [
    ['a comment handled before', {}, (world) => {
      const comment = world.comment(ASK);
      world.comment(`${mark('reply', source(comment))}\n\nDone.`, LISTENER);
      return world.onComment(comment);
    }],
    ['an approval that is not the approver\'s', {}, (world) =>
      world.onReview(world.review('APPROVED', '', DEV))],
    ['a pull request closed meanwhile', {}, (world) => {
      const comment = world.comment(ASK);
      world.forge.closePull(world.pull);
      return world.onComment(comment);
    }],
    ['a second attempt', {}, (world) => world.onComment(world.comment(ASK), { attempt: 2 })],
  ];
  for (const [name, options, act] of drops) {
    it(`a dropped event changes nothing: ${name}`, () => withWorld(options, async (world) => {
      const comment = seeded(world);
      ended(await act(world));
      unchanged(world, comment);
    }));
  }

  const failures: [string, (world: World) => void, boolean][] = [
    ['a label is refused', (world) => { world.forge.fail('label.remove', 'always'); }, true],
    ['its comment is refused', (world) => {
      world.forge.fail('comment.update', 'always');
    }, false],
  ];
  for (const [name, fail, isWritten] of failures) {
    it(`a projection that cannot be written: the reply stays, the job fails: ${name}`, () =>
      withWorld({ state: 'backlog' }, async (world) => {
        const comment = seeded(world);
        const asked = world.comment(ASK);
        fail(world);
        const job = await world.onComment(asked);
        assert.ok([1, 2].includes(job.status ?? 0), `exit ${job.status}: ${job.stderr}`);
        assert.ok(replyOn(world, source(asked)).includes(at('backlog').slice(0, -1)));
        assert.equal(theProjection(world).body !== comment.body, isWritten,
          'the comment is written before the labels');
      }));
  }
});

describe('publish (§10)', { concurrency: CONCURRENCY }, () => {
  /** The good answer, handed over. */
  async function good(asked: Asked, options: JobOptions = {}): Promise<{ job: JobRun;
    head: string }> {
    const hands = asked.hands();
    await hands.answer();
    return { job: await hands.published(options), head: hands.head };
  }

  it('an answer pushed: read at the run\'s last commit', () => withAsked(NEW_LABEL,
    async (asked) => {
      const comment = seeded(asked.world);
      const { job, head } = await good(asked);
      await pushed(asked, job, head);
      const shown = await brought(asked.world, comment, ['wf:build']);
      assert.equal(shown.commit, head);
    }));

  it('a discarded run: at the commit the run started from', () => withAsked({}, async (asked) => {
    const comment = seeded(asked.world);
    const hands = asked.hands();
    await hands.answer({ 'src/work.txt': 'A.\n' });
    ended(await hands.published());
    assert.ok(replyOn(asked.world, asked.source).includes(DISCARDED));
    assert.equal((await brought(asked.world, comment)).commit, asked.base);
  }));

  it('the branch moved during the run: at the person\'s commit', () => withAsked({},
    async (asked) => {
      const comment = seeded(asked.world);
      const person = await asked.hands().commit({ files: { 'src/person.txt': 'A.\n' },
        author: AS_PERSON });
      await asked.world.push(`${person}:refs/heads/${BRANCH}`);
      ended((await good(asked)).job);
      assert.ok(replyOn(asked.world, asked.source).includes(MOVED));
      assert.equal((await brought(asked.world, comment)).commit, person);
    }));

  it('a run that failed', () => withAsked({}, async (asked) => {
    const comment = seeded(asked.world);
    ended(await asked.publish({ result: 'failure' }));
    assert.ok(replyOn(asked.world, asked.source).includes(NOT_RUN));
    await brought(asked.world, comment);
  }));

  const own: [string, (asked: Asked) => Promise<JobRun>, number, boolean][] = [
    ['the forge refuses the push, no reply', async (asked) => {
      asked.world.declinePushes();
      return (await good(asked)).job;
    }, 2, false],
    ['the same, a reject due', async (asked) => {
      asked.world.declinePushes();
      const hands = asked.hands();
      await hands.answer();
      return hands.published({}, { reject: `wingfoil memory reject ${TASK} --reason='No.'` });
    }, 2, true],
    ['the ledger ends with another review, no reply', async (asked) => {
      const { id } = asked.world.review('CHANGES_REQUESTED', 'Another.');
      return asked.publish({ result: 'failure' }, { source: String(id) });
    }, 1, false],
  ];
  for (const [name, act, status, isReplied] of own) {
    const options = status === 1 ? { kind: 'review', text: 'Not yet.' } as const : {};
    it(`a failure of its own, exit ${status}: ${name}`, () => withAsked(options, async (asked) => {
      const comment = seeded(asked.world);
      ended(await act(asked), status);
      assert.equal(asked.world.posted().length, isReplied ? 1 : 0);
      assert.equal((await brought(asked.world, comment)).commit, asked.base);
    }));

    it(`and a projection that cannot be written does not hide it: exit ${status}, ${name}`, () =>
      withAsked(options, async (asked) => {
        const comment = seeded(asked.world);
        // Exit 2 where the first is 1, and 1 or 2 where it is 2: the first one's is kept.
        asked.world.forge.fail('comment.update', 'always');
        const job = await act(asked);
        ended(job, status);
        unchanged(asked.world, comment);
      }));
  }

  it('the reply cannot be posted: the projection is written, exit 2', () => withAsked({},
    async (asked) => {
      const comment = seeded(asked.world);
      asked.world.forge.fail('comment.create', 'always');
      const { job, head } = await good(asked);
      ended(job, 2);
      assert.equal((await brought(asked.world, comment)).commit, head);
    }));

  it('a projection that cannot be written: the answer and what was pushed stay, the job fails',
    () => withAsked({}, async (asked) => {
      const comment = seeded(asked.world);
      asked.world.forge.fail('comment.update', 'always');
      const { job, head } = await good(asked);
      assert.ok([1, 2].includes(job.status ?? 0), `exit ${job.status}: ${job.stderr}`);
      await pushed(asked, { ...job, status: 0 }, head);
      unchanged(asked.world, comment);
    }));

  it('a branch that is gone changes nothing, and is no failure', () => withAsked({},
    async (asked) => {
      const comment = seeded(asked.world);
      await asked.world.at('update-ref', '-d', `refs/heads/${BRANCH}`);
      ended(await asked.publish({ result: 'failure' }));
      assert.ok(replyOn(asked.world, asked.source).includes(NOT_RUN));
      unchanged(asked.world, comment);
    }));

  it('gone after the pull request is read: the same', () => withAsked({}, async (asked) => {
    const comment = seeded(asked.world);
    const gone = `"$real" -C '${asked.world.origin}' update-ref -d refs/heads/${BRANCH}`;
    ended(await asked.publish({ result: 'failure', git: 'case " $* " in '
      + `*' ls-remote '*|*' fetch '*) ${gone};; esac` }));
    await assert.rejects(asked.world.head(), 'it is gone');
    unchanged(asked.world, comment);
  }));

  it('a pull request merged during the run is left as it is (§10)', () => withAsked({},
    async (asked) => {
      const comment = seeded(asked.world);
      const { forge, pull } = asked.world;
      const merged: FakePull = { ...forge.readPull(pull), state: 'MERGED',
        mergedAt: '2026-01-15T10:00:00Z', mergeCommit: asked.base };
      forge.writePull(merged);
      ended(await asked.publish({ result: 'failure' }));
      unchanged(asked.world, comment);
    }));

  it('a shallow clone: exit 2, WingFoil never asked, nothing written', () => withAsked({},
    async (asked) => {
      const comment = seeded(asked.world);
      const { job } = await good(asked, { prepare: shallow(asked.world) });
      ended(job, 2);
      assert.ok(!job.calls.some(({ program, args }) => program === 'wingfoil'
        && args[0] === 'workflow'));
      unchanged(asked.world, comment);
    }));

  it('a second attempt changes nothing', () => withAsked({}, async (asked) => {
    const comment = seeded(asked.world);
    ended(await asked.publish({ result: 'failure', attempt: 2 }));
    unchanged(asked.world, comment);
  }));

  it('its WingFoil never has the token, and reads the open runs at the branch\'s commit', () =>
    withAsked({}, async (asked) => {
      const { job, head } = await good(asked, { env: { GITHUB_TOKEN: FORGE_TOKEN,
        GH_TOKEN: FORGE_TOKEN } });
      await pushed(asked, job, head);
      const calls = job.calls.filter(({ program }) => program === 'wingfoil');
      for (const { env, args } of calls) {
        assert.ok(!Object.values(env).some((value) => value.includes(FORGE_TOKEN)), args.join(' '));
      }
      const read = calls.filter(({ args }) => args.join(' ').startsWith('workflow status'));
      assert.ok(read.length > 0, 'it was asked');
      for (const { cwd } of read) {
        assert.equal((await gitAt(cwd, 'rev-parse', 'HEAD')).trim(), head);
      }
    }));
});

describe('a pull request that changes a protected file (§10)', { concurrency: CONCURRENCY }, () => {
  const PLACE = '.wingfoil/marked.txt';

  /** The true WingFoil, which first notes that it runs where the protected file is. */
  function watched(world: World): { cli: string; hasRun: () => boolean } {
    const [cli, log] = [join(world.dir, 'watched.cjs'), join(world.dir, 'watched.log')];
    writeFileSync(cli, ['const { existsSync, writeFileSync } = require("node:fs");',
      'const { spawnSync } = require("node:child_process");',
      `if (existsSync(${JSON.stringify(PLACE)})) writeFileSync(${JSON.stringify(log)}, "");`,
      `const ran = spawnSync(process.execPath, [${JSON.stringify(CLI)}, ...process.argv.slice(2)],`,
      '  { stdio: "inherit" });', 'process.exitCode = ran.status;', ''].join('\n'));
    return { cli, hasRun: () => existsSync(log) };
  }

  /** The first line, that sentence, the last: no file, no step, no state. */
  async function isRefused(world: World, item: string, sentence = PROTECTED_CHANGED):
  Promise<void> {
    const shown = await projected(world);
    assert.equal(shown.item, item);
    assert.deepEqual([shown.said, shown.lines], [[sentence], []]);
    assert.ok(!bodyOf(world).includes('marked'), 'no file is named');
    assert.deepEqual(labelsOf(world), KEPT_LABELS);
  }

  it('receive: a comment on it, its id as the pull request gives it', () => withWorld(
    { files: { [PLACE]: 'A.\n' }, title: 'task-001: the first item', body: '' }, async (world) => {
      const comment = seeded(world);
      const { cli, hasRun } = watched(world);
      const asked = world.comment('/wf status');
      ended(await world.onComment(asked, { env: { CONVERSATION_WINGFOIL_CLI: cli } }));
      assert.ok(replyOn(world, source(asked)).includes(PROTECTED_CHANGED));
      assert.equal(theProjection(world).id, comment.id);
      await isRefused(world, 'task-001');
      assert.ok(!hasRun(), 'WingFoil never runs on it');
    }));

  it('receive: the merge gate\'s completion on it', () => withWorld(
    { files: { [PLACE]: 'A.\n' } }, async (world) => {
      seeded(world);
      const { cli, hasRun } = watched(world);
      ended(await world.onGate({ env: { CONVERSATION_WINGFOIL_CLI: cli } }));
      await isRefused(world, TASK);
      assert.deepEqual(world.posted(), []);
      assert.ok(!hasRun(), 'WingFoil never runs on it');
    }));

  it('receive: no history shared with the integration branch, the sentence that says so', () =>
    withWorld({ branch: async (world) => {
      await world.git('switch', '--quiet', '--orphan', 'alone');
      await world.commit({ [elementPath(TASK)]: element(TASK, 'in-review') });
      await world.git('branch', '--force', BRANCH, 'alone');
      await world.git('switch', '--quiet', BRANCH);
    } }, async (world) => {
      seeded(world);
      ended(await world.onGate());
      await isRefused(world, TASK, 'This branch shares no history with the integration branch, so '
        + 'nothing is handled on it.');
    }));

  for (const result of ['success', 'failure']) {
    it(`publish: a person's push of one during a run, whose result is ${result}`, () => withAsked(
      {}, async (asked) => {
        const { world } = asked;
        seeded(world);
        const { cli, hasRun } = watched(world);
        const person = await asked.hands().commit({ files: { [PLACE]: 'A.\n' },
          author: AS_PERSON });
        await world.push(`${person}:refs/heads/${BRANCH}`);
        const hands = asked.hands();
        await hands.answer();
        ended(await hands.published({ result, env: { CONVERSATION_WINGFOIL_CLI: cli } }));
        assert.ok(replyOn(world, asked.source).includes(result === 'success' ? MOVED : NOT_RUN));
        await isRefused(world, TASK);
        assert.ok(!hasRun(), 'WingFoil never runs on it');
      }));
  }
});

describe('filter, on the merge gate\'s completion (§6.1)', { concurrency: CONCURRENCY }, () => {
  const OUTPUTS = ['number', 'kind', 'source'];
  const filtered = (world: World, payload = world.gate(), options?: JobOptions): Promise<JobRun> =>
    world.filter('workflow_run', payload, options);

  /** Heard, for the pull request `number` at `commit`. */
  function heard(job: JobRun, number: number, commit: string): void {
    ended(job);
    assert.deepEqual(OUTPUTS.map(job.output), [`${number}`, 'gate', commit]);
  }
  function dropped(job: JobRun): void {
    ended(job);
    assert.deepEqual(OUTPUTS.map(job.output), ['', '', '']);
  }

  /** The gate's event with its run changed. */
  const changed = (world: World, run: Record<string, unknown>): EventPayload => {
    const payload = world.gate();
    return { ...payload, workflow_run: { ...payload['workflow_run'] as object, ...run } };
  };

  it('heard: the kind `gate` and the run\'s commit, whatever its conclusion', () => withWorld({},
    async (world) => {
      const head = await world.head();
      for (const conclusion of ['success', 'failure']) {
        const job = await filtered(world, changed(world, { conclusion }));
        heard(job, world.pull, head);
        assert.ok(job.calls.every(({ program }) => program !== 'wingfoil'));
        for (const { program, env } of job.calls) {
          assert.equal(Object.values(env).some((value) => value.includes(DEFAULT_TOKEN)),
            program === 'gh', program);
        }
      }
    }));

  const runs: [string, Record<string, unknown>][] = [
    ['another workflow\'s run', { name: 'another-gate' }],
    ['a run that is not of a pull request', { event: 'push' }],
    ['a run of `pull_request_target`', { event: 'pull_request_target' }],
    ['a run of another repository\'s head', { head_repository: { id: 7,
      full_name: 'another-owner/example-repo' } }],
    ['a run whose head repository is gone', { head_repository: null }],
  ];
  for (const [name, run] of runs) {
    it(`dropped: ${name}`, () => withWorld({}, async (world) => {
      dropped(await filtered(world, changed(world, run)));
    }));
  }

  it('dropped, and the forge never asked: a run that starts, one at no commit', () => withWorld({},
    async (world) => {
      const inBranch = changed(world, { head_sha: `refs/heads/${BRANCH}` });
      for (const payload of [{ ...world.gate(), action: 'requested' }, inBranch]) {
        const job = await filtered(world, payload);
        dropped(job);
        assert.ok(job.calls.every(({ program }) => program !== 'gh'));
      }
    }));

  it('dropped: no open pull request at its commit', () => withWorld({}, async (world) => {
    const payload = world.gate();
    await world.commit({ 'src/more.txt': 'A.\n' });
    await world.push();
    dropped(await filtered(world, payload));
    const now = world.gate();
    world.forge.closePull(world.pull);
    dropped(await filtered(world, now));
  }));

  it('dropped: a fork\'s pull request alone at that commit', () => withWorld({}, async (world) => {
    await world.commit({ 'src/fork.txt': 'A.\n' });
    await world.push('HEAD:refs/heads/kept');
    const commit = await world.head('kept');
    world.forge.addForkPull({ title: `${TASK}: a fork's`, body: '', base: TRUNK,
      headRepository: 'another-owner/example-repo', headBranch: BRANCH, commit });
    dropped(await filtered(world, changed(world, { head_sha: commit })));
  }));

  it('dropped: a pull request that names no item, or two', () => withWorld({}, async (world) => {
    world.forge.editPull(world.pull, { title: 'A title', body: '' });
    dropped(await filtered(world));
    world.forge.editPull(world.pull, { title: `${TASK}: one`, body: `Implements: ${OTHER}` });
    dropped(await filtered(world));
  }));

  /** The listener's projection of that commit and item, as the script writes its first line. */
  const projection = (world: World, commit: string, item: string, by = LISTENER): number =>
    world.comment(`${projectionMark(world)}\n\nRead at ${commit}, for ${item}.\n\n${IDLE}`, by).id;

  it('dropped: the projection names that commit and that item, as `receive` wrote it', () =>
    withWorld({}, async (world) => {
      ended(await world.onGate());
      dropped(await filtered(world));
      world.forge.editPull(world.pull, { title: 'task-001: the first item', body: '' });
      dropped(await filtered(world));
    }));

  const shown: [string, (world: World, head: string) => void][] = [
    ['another commit', (world) => projection(world, '1'.repeat(40), TASK)],
    ['another item', (world, head) => projection(world, head, OTHER)],
    ['an item whose number starts as this one\'s', (world, head) =>
      projection(world, head, 'task-0011-first-item')],
    ['the item, in a comment another account edited', (world, head) => {
      const id = projection(world, head, TASK);
      const { body } = theProjection(world);
      world.forge.editComment(id, { body, editor: LEAD });
    }],
    ['the item, in a member\'s comment', (world, head) => projection(world, head, TASK, DEV)],
  ];
  for (const [name, write] of shown) {
    it(`heard: the projection names ${name}`, () => withWorld({}, async (world) => {
      const head = await world.head();
      write(world, head);
      heard(await filtered(world), world.pull, head);
    }));
  }

  it('of several at that commit: the one into the integration branch, then the lowest', () =>
    withWorld({ base: 'main' }, async (world) => {
      const head = await world.head();
      const add = (branch: string, base: string): number => world.forge.addPull({
        title: `${BUG}: another`, body: '', base, head: branch, author: DEV }).number;
      for (const branch of ['item/second', 'item/third']) {
        await world.at('update-ref', `refs/heads/${branch}`, head);
      }
      heard(await filtered(world), world.pull, head);
      const second = add('item/second', TRUNK);
      const third = add('item/third', TRUNK);
      heard(await filtered(world), second, head);
      world.forge.closePull(second);
      heard(await filtered(world), third, head);
      world.forge.closePull(third);
      world.forge.closePull(world.pull);
      const one = add('item/second', 'main');
      add('item/third', 'main');
      heard(await filtered(world, changed(world, { head_sha: head })), one, head);
    }));

  it('the lowest of several, wherever the forge lists it', () => withWorld({}, async (world) => {
    const head = await world.head();
    await world.at('update-ref', 'refs/heads/item/second', head);
    const higher = world.forge.addPull({ title: `${BUG}: another`, body: '', base: TRUNK,
      head: 'item/second', author: DEV }).number;
    assert.ok(higher > world.pull);
    world.aroundForge('const { status, stdout } = whole();',
      'if (status !== 0 || !args.some((each) => /[/]commits[/].*[/]pulls/.test(each))) {',
      '  return { status, stdout };', '}',
      'const pulls = JSON.parse(stdout).sort((one, other) => other.number - one.number);',
      'return { status: pulls.length === 2 ? 0 : 1, stdout: JSON.stringify(pulls) };');
    heard(await filtered(world), world.pull, head);
  }));

  it('exit 2: the forge does not give the commit\'s pull requests', () => withWorld({},
    async (world) => {
      const payload = world.gate();
      world.forge.fail('commit.pulls', 'always');
      world.forge.fail('graphql', 'always');
      ended(await filtered(world, payload), 2);
    }));

  it('a second attempt gives nothing', () => withWorld({}, async (world) => {
    dropped(await filtered(world, world.gate(), { attempt: 2 }));
  }));
});

describe('receive, on the merge gate\'s completion (§10)', { concurrency: CONCURRENCY }, () => {
  const LEDGER_LOST = 'The item\'s ledger cannot be read';
  const found: [string, WorldOptions, string][] = [
    ['an item an agent would answer for', NEW_LABEL, at('in-progress')],
    ['parked', { ledger: [said('pause', 11, 'A reason.')] }, PARKED],
    ['a ledger that cannot be read', { ledger: '{\n' }, LEDGER_LOST],
    ['a ledger that is not a plain file', { files: {
      [`docs/conversations/${TASK}.jsonl/inside.txt`]: 'A.\n' } }, LEDGER_LOST],
    ['a comment that waits', { state: 'in-review' }, at('in-review')],
  ];
  for (const [name, options, sentence] of found) {
    it(`the projection alone, nothing replied, pushed or launched: ${name}`, () => withWorld(
      options, async (world) => {
        if (name === 'a comment that waits') world.comment(ASK);
        const head = await world.head();
        const comment = seeded(world);
        const job = await world.onGate();
        ended(job);
        assert.deepEqual(world.posted(), []);
        assert.equal(await world.head(), head);
        assert.ok(!job.calls.some(({ args }) => args.includes('push')));
        assert.deepEqual(job.written.filter((each) => job.output(each) !== ''), []);
        const shown = await brought(world, comment, name.startsWith('an item') ? ['wf:build'] : []);
        assert.ok(shown.said.some((line) => line.startsWith(sentence)), shown.said.join('\n'));
        if (sentence === LEDGER_LOST) assert.ok(!shown.said.includes(PARKED));
      }));
  }

  it('exit 2, nothing written: told of something that is no commit', () => withWorld({},
    async (world) => {
      const comment = seeded(world);
      ended(await world.onGate({}, 'x'), 2);
      unchanged(world, comment);
    }));

  it('at the branch\'s head as it is then, not at the run\'s commit', () => withWorld({},
    async (world) => {
      const old = await world.head();
      await world.commit({ 'src/more.txt': 'A.\n' });
      await world.push();
      ended(await world.onGate({}, old));
      assert.notEqual((await projected(world)).commit, old);
    }));

  const drops: [string, (world: World) => void][] = [
    ['closed', (world) => world.forge.closePull(world.pull)],
    ['naming no item', (world) => world.forge.editPull(world.pull, { title: 'A.', body: '' })],
  ];
  for (const [name, change] of drops) {
    it(`a pull request it would drop, ${name} meanwhile: nothing`, () => withWorld({},
      async (world) => {
        const comment = seeded(world);
        const head = await world.head();
        const payload = world.gate();
        change(world);
        const job = await world.receive('workflow_run', payload,
          { number: world.pull, kind: 'gate', source: head });
        ended(job);
        assert.deepEqual(world.posted(), []);
        unchanged(world, comment);
      }));
  }

  it('a projection that cannot be written: the job fails, nothing replied', () => withWorld({},
    async (world) => {
      const comment = seeded(world);
      world.forge.fail('comment.update', 'always');
      const job = await world.onGate();
      assert.ok([1, 2].includes(job.status ?? 0), `exit ${job.status}: ${job.stderr}`);
      assert.deepEqual(world.posted(), []);
      unchanged(world, comment);
    }));

  it('a shallow clone: exit 2, WingFoil never asked, nothing written', () => withWorld({},
    async (world) => {
      const comment = seeded(world);
      const job = await world.onGate({ prepare: shallow(world) });
      ended(job, 2);
      assert.ok(!job.calls.some(({ program }) => program === 'wingfoil'));
      unchanged(world, comment);
    }));

  it('a second attempt changes nothing', () => withWorld({}, async (world) => {
    const comment = seeded(world);
    ended(await world.onGate({ attempt: 2 }));
    unchanged(world, comment);
  }));

  it('what it prints holds no text of the repository\'s or of the forge\'s', () => withWorld(
    { ledger: [said('pause', 11, '::warning::zebra')] }, async (world) => {
      const job = await world.onGate();
      ended(job);
      assert.doesNotMatch(job.stdout + job.stderr, /zebra|::/);
      assert.ok(readFileSync(join(job.temp, 'output'), 'utf8') === '', 'no output');
    }));
});
