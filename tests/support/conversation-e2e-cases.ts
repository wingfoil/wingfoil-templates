import { strict as assert } from 'node:assert';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import {
  BUGS, DEFAULT_BRANCH, EXTRAS, LISTENER, Project, TASKS, type Handled, type Item, type Job,
  type Kind, type Person, type Readings,
} from './conversation-e2e';
import {
  blocksOf, CREDENTIAL, CREDENTIAL_NAME, DEFAULT_TOKEN, FORGE_TOKEN, linkOf, mark, sha256,
  type Call, type Run,
} from './conversation-project';
import { at, IDLE, MERGE_NEXT, PARKED, shownIn, step } from './conversation-projection';
import { AGENT_TEXT, DISCARDED } from './conversation-run';
import type { FakeAgentOptions } from './fake-agent';
import { MERGE_DATE, type FakeComment, type FakeReview } from './fake-forge';

// The cases of the end-to-end script (task-139, criterion 1), which the two files
// tests/pull-request-conversation-e2e-*.test.ts call, each on its variant. Each flow has a project
// of its own, and the flows of a file run side by side. A flow does its steps in order, noting
// what each left; its cases then read those notes.

type Doc = Record<string, unknown>;

/** Flows at the same time, each launching WingFoil, git and the agent one after the other. */
const FLOWS = 3;
const GATE = 'pull-request-gate: ';
const WHY = 'approving';
const FENCE = '```';
const ASKED = `@${LISTENER.login} `;
const TRUST = '.github/wingfoil-members.json';

const short = (commit: string): string => commit.slice(0, 7);
const lines = (text: string): string[] => text.split('\n').filter((line) => line !== '');

/** What one event started, and what the forge had once it ended. */
interface Told {
  /** `comment:<id>`, `review:<id>` or `gate`. */
  source: string;
  handled: Handled;
  /** When it was given, to the second. */
  start: number;
  /** The item's branch before and after, and each commit it was moved to meanwhile, in order. */
  from: string;
  to: string;
  pushes: string[];
  ledger: Doc[];
  /** The listener's comments written meanwhile, and its projections now. */
  written: FakeComment[];
  projections: FakeComment[];
  labels: string[];
}

interface Commit { id: string; parents: string[]; who: string; subject: string; files: string[] }

/** One item's conversation: what people say on its pull request, and what each event left. */
class Talk {
  readonly told: Told[] = [];

  private constructor(readonly project: Project, readonly item: Item) {}

  /** An item at `in-review` with its pull request open. */
  static async open(project: Project, kind: Kind, title: string): Promise<Talk> {
    // Each move of a branch kept by the origin, so that a case reads what was pushed, and when.
    await project.devs.git('-C', project.origin, 'config', 'core.logAllRefUpdates', 'always');
    const item = await project.item(kind, title, 'in-review');
    await project.open(item);
    return new Talk(project, item);
  }

  says(body: string, who: Person = this.project.lead): FakeComment {
    return this.project.forge.addComment(this.item.pull, { author: who.account, body });
  }

  review(state: FakeReview['state'], body: string): FakeReview {
    return this.project.forge.addReview(this.item.pull,
      { author: this.project.lead.account, state, body });
  }

  /** The commits the item's branch was moved to, oldest first. */
  private async moves(): Promise<string[]> {
    return lines(await this.project.devs.git('-C', this.project.origin, 'reflog', 'show',
      '--format=%H', `refs/heads/${this.item.branch}`)).reverse();
  }

  private async hear(source: string, handle: () => Promise<Handled>): Promise<Told> {
    const { project, item } = this;
    const from = await project.tip(item.branch);
    const moves = await this.moves();
    const known = new Set(project.own(item).map(({ id }) => id));
    const start = Math.floor(Date.now() / 1000) * 1000;
    const handled = await handle();
    const told: Told = { source, handled, start, from, to: await project.tip(item.branch),
      pushes: (await this.moves()).slice(moves.length), ledger: await project.ledger(item),
      written: project.own(item).filter(({ id }) => !known.has(id)),
      projections: project.projections(item), labels: project.pullOf(item).labels ?? [] };
    this.told.push(told);
    return told;
  }

  hearComment(comment: FakeComment, agent?: FakeAgentOptions): Promise<Told> {
    return this.hear(`comment:${comment.id}`, () => this.project.onComment(comment, agent));
  }

  hearReview(review: FakeReview): Promise<Told> {
    return this.hear(`review:${review.id}`, () => this.project.onReview(review));
  }

  hearGate(): Promise<Told> {
    return this.hear('gate', () => this.project.onGate(this.item));
  }

  /** The state the item's element has on a branch of the forge. */
  async state(branch = this.item.branch): Promise<string> {
    return /^status: (\S+)/m.exec(await this.project.file(branch, this.item.path))?.[1] ?? 'none';
  }

  /** The commits after `from` up to `to`, oldest first. */
  async commits(from: string, to: string): Promise<Commit[]> {
    await this.project.devs.git('fetch', '--quiet', 'origin');
    const text = await this.project.devs.git('log', '--reverse', '--topo-order', '--name-only',
      '--format=%x01%H%x02%P%x02%an <%ae>, %cn <%ce>%x02%s%x02', `${from}..${to}`);
    return text.split('\x01').slice(1).map((each) => {
      const [id = '', parents = '', who = '', subject = '', files = ''] = each.split('\x02');
      return { id, parents: parents.split(' '), who, subject, files: lines(files) };
    });
  }
}

// --- what the cases say of an event

const jobsOf = ({ handled }: Told): string[] => Object.keys(handled);

/** Each job that started ended well, and these are the ones that did. */
function jobs(told: Told, ...names: string[]): void {
  assert.deepEqual(jobsOf(told), names, `${told.source}: the jobs it started`);
  for (const [name, job] of Object.entries(told.handled) as [string, Job][]) {
    assert.equal(job.status, 0, `${told.source}: ${name}: ${job.stderr}${job.stdout}`);
  }
}

/** Dropped by `filter`: nothing pushed, nothing written, the projection as it was. */
function dropped(told: Told, kept: FakeComment[], labels: string[]): void {
  jobs(told, 'filter');
  assert.deepEqual([told.to, told.pushes, told.written], [told.from, [], []],
    `${told.source}: nothing pushed and nothing said`);
  assert.deepEqual([told.projections, told.labels], [kept, labels],
    `${told.source}: the projection and the labels as they were`);
}

/** The ledger's line of what a member wrote (spec-005 §7.1). */
function lineOf(talk: Talk, kind: 'comment' | 'review' | 'pause' | 'resume',
  { id, body, createdAt }: FakeComment, { account, email }: Person, text = body): Doc {
  const anchor = kind === 'review' ? `pullrequestreview-${id}` : `issuecomment-${id}`;
  return { format: 1, kind, id, author: { login: account.login, id: account.id, email },
    url: linkOf(talk.item.pull, anchor), time: createdAt, text, sha256: sha256(text),
    ...(kind === 'review' ? { threads: [] } : {}) };
}

/** The role that answers at a state (spec-005 §6.4, check 9). */
const roleAt = ({ software }: Project, state: 'in-progress' | 'in-review'): string =>
  !software ? 'product-owner' : state === 'in-progress' ? 'developer' : 'reviewer';

const answerOf = ({ source }: Told, role: string): Doc =>
  ({ format: 1, kind: 'answer', answers: source, text: `As ${role}: done.` });

const agentSays = (role: string): string =>
  `${AGENT_TEXT}\n\n${FENCE}\nAs ${role}: done.\n${FENCE}`;

/** The reply to an event, the one comment it wrote beside the projection; word for word. */
function said(told: Told, kind: 'reply' | 'answer', text: string): void {
  const replies = told.written.filter(({ id }) => told.projections.every((each) => each.id !== id));
  assert.deepEqual(replies.map(({ body }) => body), [`${mark(kind, told.source)}\n\n${text}`],
    `${told.source}: one comment, its ${kind}`);
}

const commandSays = (what: string, commit: string, command: string): string =>
  `### Command\n\n${what}, for a POSIX shell (sh, bash, zsh), in a clone of the item's branch, `
    + `on ${commit}:\n\n${FENCE}\n${command}\n${FENCE}`;

/** The command under the heading "Command" of a reply, the only one its reader runs. */
function commandIn(told: Told): string {
  const [reply] = told.written.filter(({ body }) => body.includes('\n### Command\n'));
  assert.ok(reply !== undefined, `${told.source}: a reply with a command`);
  const [block] = blocksOf(reply.body.split('\n### Command\n')[1] ?? '').blocks;
  assert.ok(block !== undefined, 'a block under its heading');
  return block.text;
}

/** The comments a job wrote or changed on the forge: each call's method and path. */
const writesOf = (job: Job | undefined): string[] => (job?.calls ?? [])
  .filter(({ program, args }) => program === 'gh' && args.includes('--method')
    && args.some((each) => /\/comments(\/\d+)?$/.test(each)))
  .map(({ args }) => `${args[args.indexOf('--method') + 1] ?? ''} ${
    args.find((each) => each.startsWith('repos/')) ?? ''}`);
const updateOf = ({ id }: FakeComment): string =>
  `PATCH repos/{owner}/{repo}/issues/comments/${id}`;

/** The nth run of the item's agent; a file it wrote, in its answer's commit or in a later one. */
interface Launch { role: string; run: number; beside?: string; work?: string }

/**
 * A run launched for the event and pushed: its line alone first, by `receive`; then, by `publish`,
 * the agent's commits, each of the agent's and on the one before.
 */
async function launched(talk: Talk, told: Told, kind: 'comment' | 'review',
  { role, run, beside, work }: Launch): Promise<void> {
  const { project: { agent }, item } = talk;
  jobs(told, 'filter', 'receive', 'run', 'publish');
  const { receive } = told.handled;
  assert.deepEqual([receive?.outputs['launch'], receive?.outputs['item'],
    receive?.outputs['role'], receive?.outputs['agent']], ['true', item.id, role, agent.name]);
  const commits = await talk.commits(told.from, told.to);
  const who = `${agent.name} <${agent.email}>, ${agent.name} <${agent.email}>`;
  assert.deepEqual(commits.map(({ subject, files }) => [subject, files]), [
    [`conversation: ${kind} on ${item.id}`, [item.ledger]],
    [`conversation: answer on ${item.id}`,
      [item.ledger, ...(beside === undefined ? [] : [beside])]],
    ...(work === undefined ? [] : [['a file', [work]]]),
    [`agent: record ${item.id}/adhoc/${run}`, [item.runLog]],
  ], `${told.source}: the commits on the branch`);
  assert.deepEqual(commits.map((commit) => commit.who), commits.map(() => who));
  assert.deepEqual(commits.map(({ parents }) => parents),
    [told.from, ...commits.slice(0, -1).map(({ id }) => id)].map((id) => [id]),
    'each commit on the one before');
  assert.deepEqual(told.pushes, [commits[0]?.id, told.to],
    `${told.source}: two pushes, its line before the run and the run's commits after it`);
  assert.equal(receive?.outputs['commit'], told.pushes[0], 'the run starts from its line');
  // `receive` answers nothing when it launches, so the projection is its one comment: written at
  // the conversation's first event, updated after. A call keeps no body: what it says is not read.
  const [projection] = told.projections;
  assert.ok(projection !== undefined, `${told.source}: a projection`);
  assert.deepEqual(writesOf(receive), [told === talk.told[0]
    ? `POST repos/{owner}/{repo}/issues/${item.pull}/comments` : updateOf(projection)],
  `${told.source}: the projection written before the run`);
}

/** Answered by `receive` with this text, and no run; `line` when one is added to the ledger. */
async function answered(talk: Talk, told: Told, text: string, was: Doc[], line?: Doc):
Promise<void> {
  jobs(told, 'filter', 'receive');
  said(told, 'reply', text);
  assert.deepEqual(told.ledger, line === undefined ? was : [...was, line],
    `${told.source}: the ledger`);
  const commits = await talk.commits(told.from, told.to);
  assert.deepEqual(commits.map(({ subject, files, parents }) => [subject, files, parents]),
    line === undefined ? [] : [[`conversation: ${String(line['kind'])} on ${talk.item.id}`,
      [talk.item.ledger], [told.from]]], `${told.source}: the commits on the branch`);
  assert.deepEqual(told.pushes, line === undefined ? [] : [told.to]);
}

/** What the projection shows after an event. */
interface Shows { state: string; phase?: 'gate' | 'merge'; owed?: boolean; parked?: boolean }

const roleOf = ({ type }: Kind): string => type === 'bug' ? 'developer' : 'product-owner';

/** The one projection after an event, word for word, read on the branch as it then was. */
function shows(talk: Talk, told: Told, { state, phase = 'gate', owed = false, parked = false }:
Shows): void {
  const { item, project: { lead } } = talk;
  const { kind } = item;
  const [projection, ...more] = told.projections;
  assert.ok(projection !== undefined, `${told.source}: a projection`);
  assert.deepEqual(more, [], `${told.source}: one projection`);
  const [, ...rest] = projection.body.split('\n');
  const shown = shownIn(rest.join('\n'));
  assert.deepEqual([shown.commit, shown.item], [told.to, item.id],
    `${told.source}: read on the branch as it is`);
  assert.ok(shown.time >= told.start, `${told.source}: read again, not left from before`);
  assert.deepEqual(shown.said, [at(state), IDLE,
    ...(state === kind.approved ? [MERGE_NEXT] : []), ...(parked ? [PARKED] : [])],
  `${told.source}: what it says`);
  assert.deepEqual(shown.lines, [step(kind.sub, phase, roleOf(kind)),
    ...(owed ? [`Approval owed by: ${lead.name}`] : []), ...(parked ? [`Parked: ${WHY}`] : [])],
  `${told.source}: what WingFoil reads`);
  assert.deepEqual(told.labels, [`wf:${phase}`], `${told.source}: its label`);
}

/** One comment for the whole conversation, which each event that was answered wrote again. */
function oneProjection(told: Told[]): void {
  const heard = told.filter((each) => jobsOf(each).length > 1);
  const [projection] = heard[0]?.projections ?? [];
  assert.ok(projection !== undefined && heard.length > 1, 'events were answered');
  assert.deepEqual(heard.map(({ projections }) => projections.map(({ id }) => id)),
    heard.map(() => [projection.id]), 'the same comment after each event');
  for (const { source, handled } of heard.slice(1)) {
    assert.ok(writesOf(handled.publish ?? handled.receive).includes(updateOf(projection)),
      `${source}: updated`);
  }
}

// --- what the cases say of the merge gate

function passes(gate: Run, line: string): void {
  assert.deepEqual([gate.status, gate.stdout, gate.stderr], [0, `${line}\n`, '']);
}

function fails(gate: Run, ...messages: string[]): void {
  assert.deepEqual([gate.status, lines(gate.stderr), gate.stdout],
    [1, messages.map((each) => `${GATE}${each}`), '']);
}

const noGate = ({ id, kind }: Item): string =>
  `${id}: no commit records ${kind.sub}.gate completed for ${kind.type}:${id}`;
const passLine = ({ id, kind }: Item, approve: string, gate: string): string =>
  `${kind.type}:${id} approved at ${short(approve)}, its gate finalized at ${short(gate)}`;

// --- the steps the flows share

/** The commit that recorded the gate, and the gate's own run there. */
async function recorded(talk: Talk): Promise<{ commit: string; gate: Run }> {
  const { project, item } = talk;
  await project.devs.take(item.branch);
  const commit = await project.finalize(item, 'gate');
  await project.devs.push();
  return { commit, gate: await project.gateOnPull(item) };
}

interface Move { operation: string | null; from: string | null; to: string;
  author: string; approver: string | null; reason: string | null }

/** The merge on the forge, the same by hand, what WingFoil reads of both, and the item closed. */
async function merging(talk: Talk) {
  const { project, item } = talk;
  const { devs, leads, local, integration } = project;
  const was = { projections: project.projections(item), labels: project.pullOf(item).labels ?? [] };
  const head = await project.tip(item.branch);
  const from = await project.tip(integration);
  const pr = { pr: String(item.pull) };
  const squash = { ran: await project.bound('forge.merge_pr', pr, '--squash'),
    tip: await project.tip(integration), state: project.pullOf(item).state };
  const ran = await project.bound('forge.merge_pr', pr);
  const to = await project.tip(integration);
  const pull = project.pullOf(item);
  const gate = await project.gateOnPush(from, to);

  const parentsIn = async (clone: typeof devs): Promise<string[]> =>
    (await clone.git('log', '-1', '--format=%P')).trim().split(' ');
  await devs.take(integration);
  const onForge = { head: await devs.head(), parents: await parentsIn(devs),
    readings: await project.readings(devs, item) };
  await local.git('fetch', '--quiet', 'origin');
  await local.git('switch', '--quiet', '--force-create', integration, from);
  await local.git('merge', '--quiet', '--no-ff', '--no-edit', `origin/${item.branch}`);
  const byHand = { head: await local.head(), parents: await parentsIn(local),
    readings: await project.readings(local, item) };

  await project.finalize(item, 'merge');
  if (item.kind.type === 'task') await devs.wingfoil('memory', 'submit', item.id);
  await devs.push();
  if (item.kind.type === 'bug') {
    await leads.take(integration);
    await project.approve(item);
    await leads.push();
  }
  const closed = await talk.state(integration);
  await devs.take(integration);
  const { entries } = JSON.parse(await devs.wingfoil('memory', 'history', item.id, '--format',
    'json')) as { entries: Move[] };
  const late = { comment: await talk.hearComment(talk.says(`${ASKED}one more thing?`)),
    gate: await talk.hearGate() };
  return { was, head, from, squash, ran, to, pull, gate, onForge, byHand, closed, entries, late };
}
type Merging = Awaited<ReturnType<typeof merging>>;

/** The cases on a merge, the same for a task and a bug. */
function mergeCases(get: () => { talk: Talk; merge: Merging }): void {
  it('the merge: a squash is refused, and a merge commit brings the branch in', () => {
    const { merge } = get();
    assert.notEqual(merge.squash.ran.status, 0, 'the squash is refused');
    assert.match(merge.squash.ran.stderr, /Squash merges are not allowed on this repository/);
    assert.deepEqual([merge.squash.tip, merge.squash.state], [merge.from, 'OPEN'],
      'and nothing is merged by it');
    assert.equal(merge.ran.status, 0, merge.ran.stderr);
    assert.deepEqual([merge.pull.state, merge.pull.mergeCommit], ['MERGED', merge.to]);
    assert.deepEqual(merge.onForge.parents, [merge.from, merge.head],
      'its parents: the integration branch, then the item\'s');
  });

  it('the merge: the merge gate passes on its push', () => {
    passes(get().merge.gate, 'push: 1 first-parent commits checked');
  });

  it('the merge: WingFoil reads it as the same branch merged by hand with --no-ff', () => {
    const { merge: { onForge, byHand, to, from, head }, talk: { item, project } } = get();
    assert.equal(onForge.head, to, 'read at the merge commit');
    assert.notEqual(byHand.head, onForge.head, 'two merges');
    assert.deepEqual(byHand.parents, [from, head], 'the same branch on the same commit');
    assert.deepEqual(onForge.readings, byHand.readings);
    const { history, state, status, next } = onForge.readings as Readings & {
      history: { entries: Move[] }; state: { id: string; status: string };
      status: { open: { instance: { id: string }; frontier: { key: string }[] }[] };
      next: { next: { key: string } | null } };
    const key = `${item.kind.sub}.merge@${item.kind.type}:${item.id}`;
    assert.equal(history.entries.at(-1)?.to, item.kind.approved, 'the history is read');
    assert.deepEqual([state.id, state.status], [item.id, item.kind.approved]);
    const open = status.open.find(({ instance }) => instance.id === project.instance(item.kind));
    assert.deepEqual(open?.frontier.map((each) => each.key), [key], 'the run is read');
    assert.equal(next.next?.key, key, 'the next step is read');
  });

  it('after the merge: a comment and the gate\'s end change nothing', () => {
    const { merge: { was, late } } = get();
    assert.equal(was.projections.length, 1, 'a projection to leave as it is');
    dropped(late.comment, was.projections, was.labels);
    dropped(late.gate, was.projections, was.labels);
  });
}

const moved = ({ entries }: Merging): string[] => entries
  .filter(({ operation }) => operation !== null)
  .map(({ operation, from, to }) => `${operation}: ${from ?? 'none'}, ${to}`);

/** Every entry of the history is a person's, none the agent's, and each approval the approver's. */
function byPeople({ talk: { project: { lead, dev, agent } }, merge: { entries } }:
{ talk: Talk; merge: Merging }): void {
  const named = ({ name, email }: { name: string; email: string }): string => `${name} <${email}>`;
  for (const { operation, to, author, approver } of entries) {
    const what = `${operation ?? 'a commit'} to ${to}`;
    assert.ok(author !== named(agent) && !author.includes(agent.email), `${what}: the agent's`);
    assert.ok([named(lead), named(dev)].includes(author), `${what}: by ${author}`);
    if (operation !== 'approve') continue;
    assert.deepEqual([author, approver], [named(lead), `${named(lead)} (approver)`], what);
  }
  assert.ok(entries.some(({ operation }) => operation === 'approve'), 'approvals are read');
}

/** A flow's project, driven before its cases and removed after them. */
function flow<T>(title: string, example: string, drive: (project: Project) => Promise<T>,
  say: (left: () => T) => void): void {
  describe(title, () => {
    let project: Project | undefined;
    let left: T | undefined;
    before(async () => {
      project = await Project.make(example);
      try {
        left = await drive(project);
      } catch (error) {
        await project.dispose();
        project = undefined;
        throw error;
      }
    });
    after(() => project?.dispose());
    say(() => {
      assert.ok(left !== undefined, 'the flow was driven to its end');
      return left;
    });
  });
}

// ---------------------------------------------------------------------------------------------
// A task's conversation

const NOT_THE_END = 'Not the work\'s end';
const WORK = 'src/agent.txt';
const PROTECTED = '.github/new.yml';

async function taskTalk(project: Project) {
  const talk = await Talk.open(project, TASKS, 'First item');
  const { item } = talk;
  const { dev, leads, devs } = project;
  const opened = project.pullOf(item);
  const main = await project.tip(DEFAULT_BRANCH);

  // Two comments written together. The first one's agent looks for the credential, the second's
  // for the forge's token.
  const asked = [talk.says(`${ASKED}why this way?`), talk.says(`${ASKED}and this?`, dev)] as const;
  const agents = [CREDENTIAL, FORGE_TOKEN].map((secret, index) => {
    const seek = join(project.dir, `seek-${index}`);
    writeFileSync(seek, secret);
    return { seek, report: join(project.dir, `report-${index}`) };
  }) as [Required<Pick<FakeAgentOptions, 'seek' | 'report'>>, { seek: string; report: string }];
  const first = await talk.hearComment(asked[0], agents[0]);
  const second = await talk.hearComment(asked[1], agents[1]);
  const reports = agents.map(({ report }) => JSON.parse(readFileSync(report, 'utf8')) as Doc);

  const changes = talk.review('CHANGES_REQUESTED', NOT_THE_END);
  const review = await talk.hearReview(changes);
  const command = commandIn(review);
  const takenToReject = await leads.take(item.branch);
  const reject = await leads.shell(command);
  await leads.push();
  const rejected = await talk.state();

  const wish = talk.says(`${ASKED}change it`);
  const change = await talk.hearComment(wish, { mode: 'touch', path: WORK });
  const work = await project.file(item.branch, WORK);
  const breach = talk.says(`${ASKED}change the checks`);
  const refused = await talk.hearComment(breach, { mode: 'touch', path: PROTECTED });
  const unwanted = await project.file(item.branch, PROTECTED);
  const again = talk.says(`${ASKED}answer, then`);
  const next = await talk.hearComment(again);
  await devs.take(item.branch);
  await devs.wingfoil('memory', 'submit', item.id);
  const submitted = await devs.head();
  await devs.push();

  const pauses: [FakeComment, Told][] = [];
  for (const text of [`/wf park ${WHY}`, `${ASKED}hello?`, '/wf resume', `${ASKED}hello again?`,
    `/wf park ${WHY}`]) {
    const comment = talk.says(text);
    pauses.push([comment, await talk.hearComment(comment)]);
  }

  const gateBefore = await project.gateOnPull(item);
  const endBefore = await talk.hearGate();
  const taken = await leads.take(item.branch);
  const approve = await project.approve(item);
  await leads.push();
  const gateApproved = await project.gateOnPull(item);
  const endApproved = await talk.hearGate();
  const record = { ...await recorded(talk), end: await talk.hearGate() };
  const tooLate = await talk.hearComment(talk.says('/wf resume'));
  const mainNow = await project.tip(DEFAULT_BRANCH);
  const merge = await merging(talk);
  return { talk, opened, main, mainNow, asked, first, second, reports, changes, review, command,
    takenToReject, reject, rejected, wish, change, work, breach, refused, unwanted, again, next,
    submitted, pauses, gateBefore, endBefore, taken, approve, gateApproved, endApproved, record,
    tooLate, merge };
}

function taskCases(example: string): void {
  flow('a task\'s conversation', example, taskTalk, (left) => {
    const pause = (n: number): [FakeComment, Told, Doc[]] => {
      const { pauses, next } = left();
      const [comment, told] = pauses[n] ?? [];
      assert.ok(comment !== undefined && told !== undefined);
      return [comment, told, (pauses[n - 1]?.[1] ?? next).ledger];
    };

    it('the packs\' files are on both branches, the members on the integration one', async () => {
      const { talk: { project } } = left();
      for (const branch of new Set([project.integration, DEFAULT_BRANCH])) {
        for (const [, path] of EXTRAS) {
          const text = await project.file(branch, path);
          assert.notEqual(text, '', `${path} on ${branch}`);
          if (path !== TRUST) assert.equal(text, await project.file(project.integration, path));
        }
        const { members } = JSON.parse(await project.file(branch, TRUST)) as { members: Doc[] };
        assert.equal(members.length, branch === project.integration ? 2 : 0,
          `the members ${branch} names`);
      }
      assert.equal(project.integration, example === 'with-kanban' ? 'trunk' : 'main');
    });

    it('its pull request is open, from the item\'s branch to the integration one', () => {
      const { opened, talk: { item, project } } = left();
      assert.deepEqual([opened.state, opened.headRefName, opened.baseRefName, opened.title],
        ['OPEN', item.branch, project.integration, `${item.id}: ${item.title}`]);
    });

    it('two comments in sequence: each recorded, pushed before its run, and answered', async () => {
      const { talk, asked, first, second } = left();
      const { lead, dev } = talk.project;
      const role = roleAt(talk.project, 'in-review');
      const one = [lineOf(talk, 'comment', asked[0], lead), answerOf(first, role)];
      const two = [lineOf(talk, 'comment', asked[1], dev), answerOf(second, role)];
      assert.deepEqual(first.ledger, one, 'the second one waits its turn');
      assert.deepEqual(second.ledger, [...one, ...two], 'neither is lost');
      await launched(talk, first, 'comment', { role, run: 1 });
      await launched(talk, second, 'comment', { role, run: 2 });
      said(first, 'answer', agentSays(role));
      said(second, 'answer', agentSays(role));
    });

    it('each secret reaches its own job, and the agent its credential alone', () => {
      const { first, second, reports, talk: { item, project } } = left();
      const role = roleAt(project, 'in-review');
      const holding = ({ env }: Call, secret: string): string[] =>
        Object.keys(env).filter((key) => env[key]?.includes(secret));
      const held = (job: Job | undefined, secret: string): string[] =>
        [...new Set((job?.calls ?? []).flatMap((call) => holding(call, secret)))].sort();
      for (const { handled: { filter, receive, run, publish } } of [first, second]) {
        assert.deepEqual([held(filter, DEFAULT_TOKEN), held(filter, FORGE_TOKEN),
          held(filter, CREDENTIAL)], [['GH_TOKEN'], [], []], 'filter has the default token');
        for (const job of [receive, publish]) {
          assert.deepEqual([held(job, FORGE_TOKEN), held(job, CREDENTIAL)],
            [['GH_TOKEN', 'WINGFOIL_FORGE_TOKEN'], []], 'receive and publish have the forge\'s');
        }
        assert.deepEqual([held(run, CREDENTIAL), held(run, FORGE_TOKEN)], [[CREDENTIAL_NAME], []],
          'run has the credential');
        const calls = run?.calls ?? [];
        const isLaunch = ({ program, args }: Call): boolean => program === 'wingfoil'
          && args[0] === 'agent' && args[1] === 'execute';
        const own = [calls.filter(isLaunch),
          calls.filter(({ program, args }) => program === 'wingfoil' && args[0] === 'dna')];
        assert.deepEqual(own.map((each) => each.map((call) => holding(call, CREDENTIAL))),
          [[[CREDENTIAL_NAME]], [[]]], 'the agent\'s launch, and not what the script reads');
        // The script's own git: it alone gives `core.hooksPath` as an argument.
        const gits = calls.filter(({ program, args }) => program === 'git'
          && args.includes('core.hooksPath=/dev/null'));
        assert.ok(gits.some(({ args }) => args.includes('user.name'))
          && gits.some(({ args }) => args.includes('bundle')), 'the script calls git');
        for (const call of gits) {
          assert.deepEqual(holding(call, CREDENTIAL), [], `git ${call.args.join(' ')}`);
        }
        assert.ok(calls.some((call) => call.program === 'git'
          && holding(call, CREDENTIAL).length > 0), 'what the launch starts has it');
      }
      assert.deepEqual(reports.map(({ role, element, last, credentials }) =>
        ({ role, element, last, credentials })), [
        { role, element: `task:${item.id}`, last: second.ledger[0],
          credentials: ['environment'] },
        { role, element: `task:${item.id}`, last: second.ledger[2],
          credentials: [] },
      ], 'what each agent read, and where it found what it looked for');
    });

    it('a review that requests changes is answered, with the reject command', async () => {
      const { talk, changes, review, second, command } = left();
      const { item, project, project: { lead } } = talk;
      const role = roleAt(project, 'in-review');
      await launched(talk, review, 'review', { role, run: 3 });
      assert.deepEqual(review.ledger, [...second.ledger, lineOf(talk, 'review', changes, lead),
        answerOf(review, role)]);
      assert.equal(command,
        `wingfoil memory reject ${item.id} --reason='Not the work'\\''s end'`);
      said(review, 'answer', `${commandSays('It rejects the item', review.to, command)}\n\n${
        agentSays(role)}`);
    });

    it('the command, run as it is by the approver, sends the item back', () => {
      const { reject, rejected, takenToReject, review, merge, talk: { project } } = left();
      assert.equal(takenToReject, review.to, 'run on the commit it names');
      assert.equal(reject.status, 0, reject.stderr);
      assert.equal(rejected, 'in-progress');
      const [entry, ...more] = merge.entries.filter(({ operation }) => operation === 'reject');
      assert.deepEqual(more, [], 'one reject');
      assert.deepEqual([entry?.from, entry?.to, entry?.reason],
        ['in-review', 'in-progress', NOT_THE_END]);
      assert.ok(entry?.approver?.startsWith(`${project.lead.name} <${project.lead.email}>`),
        String(entry?.approver));
    });

    it('at in-progress that state\'s role answers a mention, its work pushed', async () => {
      const { talk, wish, change, review, work } = left();
      const role = roleAt(talk.project, 'in-progress');
      await launched(talk, change, 'comment', { role, run: 4, work: WORK });
      assert.equal(work, 'written by the agent\n');
      assert.deepEqual(change.ledger, [...review.ledger,
        lineOf(talk, 'comment', wish, talk.project.lead), answerOf(change, role)]);
      said(change, 'answer', agentSays(role));
    });

    it('a run the push check refuses: nothing of it pushed, its comment kept', async () => {
      const { talk, breach, refused, change, unwanted } = left();
      const { item, project } = talk;
      jobs(refused, 'filter', 'receive', 'run', 'publish');
      assert.deepEqual(refused.pushes, [refused.to], 'one push, its line\'s');
      assert.equal(refused.handled.receive?.outputs['commit'], refused.to);
      assert.deepEqual((await talk.commits(refused.from, refused.to)).map(({ subject, files }) =>
        [subject, files]), [[`conversation: comment on ${item.id}`, [item.ledger]]]);
      assert.equal(unwanted, '', 'the file is not on the branch');
      assert.deepEqual(refused.ledger, [...change.ledger,
        lineOf(talk, 'comment', breach, project.lead)], 'the comment, and no answer');
      const [, commit = ''] = /Rule 7, ([0-9a-f]{40}):/.exec(refused.written[0]?.body ?? '') ?? [];
      said(refused, 'reply', `${DISCARDED}\n\nRule 7, ${commit}: it touches a protected file.\n\n`
        + `From the repository, not to be run:\n\n${FENCE}\n${PROTECTED}\n${FENCE}`);
      const found = await project.devs.attempt('git', ['-C', project.origin, 'cat-file', '-e',
        `${commit}^{commit}`]);
      assert.notEqual(found.status, 0, 'the commit it names never reached the forge');
    });

    it('the comment after it is handled', async () => {
      const { talk, again, next, refused } = left();
      const role = roleAt(talk.project, 'in-progress');
      // The refused run's record was dropped with it: this one takes its number. The fake agent
      // writes the work as a developer alone.
      await launched(talk, next, 'comment', { role, run: 5,
        ...(role === 'developer' ? { beside: 'src/work.txt' } : {}) });
      assert.deepEqual(next.ledger, [...refused.ledger,
        lineOf(talk, 'comment', again, talk.project.lead), answerOf(next, role)]);
      said(next, 'answer', agentSays(role));
    });

    it('/wf park: recorded, and a mention then launches and records nothing', async () => {
      const { talk } = left();
      const [park, parked, was] = pause(0);
      await answered(talk, parked, 'Parked.', was,
        lineOf(talk, 'pause', park, talk.project.lead, WHY));
      shows(talk, parked, { state: 'in-review', owed: true, parked: true });
      const [, unheard, kept] = pause(1);
      await answered(talk, unheard, 'The pull request is parked. /wf resume lifts the pause.',
        kept);
    });

    it('/wf resume: recorded, and a mention is heard again', async () => {
      const { talk } = left();
      const { lead } = talk.project;
      const role = roleAt(talk.project, 'in-review');
      const [resume, resumed, was] = pause(2);
      await answered(talk, resumed, 'Resumed.', was, lineOf(talk, 'resume', resume, lead, ''));
      shows(talk, resumed, { state: 'in-review', owed: true });
      const [comment, heard, kept] = pause(3);
      await launched(talk, heard, 'comment', { role, run: 6 });
      assert.deepEqual(heard.ledger, [...kept, lineOf(talk, 'comment', comment, lead),
        answerOf(heard, role)]);
      said(heard, 'answer', agentSays(role));
    });

    it('to approve: parked, shown so with no run under way, then the branch taken', async () => {
      const { talk, taken, approve, record } = left();
      const [comment, parked, was] = pause(4);
      await answered(talk, parked, 'Parked.', was,
        lineOf(talk, 'pause', comment, talk.project.lead, WHY));
      shows(talk, parked, { state: 'in-review', owed: true, parked: true });
      assert.equal(taken, parked.to, 'approved on the commit the projection shows');
      const commits = await talk.commits(taken, record.commit);
      assert.deepEqual(commits.map(({ id }) => id), [approve, record.commit],
        'the approve and the gate\'s record, and nothing of the listener\'s');
    });

    it('the gate fails before the approve, and its end changes nothing', () => {
      const { gateBefore, endBefore, submitted, talk: { item } } = left();
      fails(gateBefore, `${item.id}: the last state change is submit in-progress → in-review at ${
        short(submitted)}, not the approve to approved`,
      `${item.id}: at in-review, not at approved`, noGate(item));
      const [, parked] = pause(4);
      dropped(endBefore, parked.projections, parked.labels);
    });

    it('the gate fails after the approve while its step is not recorded, then passes', () => {
      const { gateApproved, approve, record, talk: { item } } = left();
      fails(gateApproved, noGate(item));
      passes(record.gate, passLine(item, approve, record.commit));
    });

    it('the gate\'s end after the approve updates the projection, and says nothing', () => {
      const { talk, endApproved, record, approve } = left();
      for (const [told, commit, phase] of [[endApproved, approve, 'gate'],
        [record.end, record.commit, 'merge']] as const) {
        jobs(told, 'filter', 'receive');
        assert.deepEqual([told.to, told.pushes, told.written], [commit, [], []],
          'nothing pushed and nothing said');
        shows(talk, told, { state: 'approved', phase, parked: true });
      }
    });

    it('/wf resume after the approve: its fixed reply, and nothing written', async () => {
      const { talk, tooLate } = left();
      const [, parked] = pause(4);
      await answered(talk, tooLate, '/wf resume is accepted at in-progress and in-review; the item '
        + 'is at approved.', parked.ledger);
      shows(talk, tooLate, { state: 'approved', phase: 'merge', parked: true });
    });

    it('the projection is one comment, updated at each event that is answered', () => {
      const { talk, first, second, review, change, refused, next } = left();
      oneProjection(talk.told);
      for (const told of [first, second, review]) {
        shows(talk, told, { state: 'in-review', owed: true });
      }
      for (const told of [change, refused, next]) shows(talk, told, { state: 'in-progress' });
      const [, unheard] = pause(1);
      shows(talk, unheard, { state: 'in-review', owed: true, parked: true });
      const [, heard] = pause(3);
      shows(talk, heard, { state: 'in-review', owed: true });
    });

    mergeCases(left);

    it('done: the task\'s moves, each a person\'s, and the default branch left alone', () => {
      const { merge, main, mainNow } = left();
      assert.equal(merge.closed, 'done');
      assert.deepEqual(moved(merge), ['add: none, draft', 'submit: draft, pending',
        'approve: pending, backlog', 'submit: backlog, in-progress',
        'submit: in-progress, in-review', 'reject: in-review, in-progress',
        'submit: in-progress, in-review', 'approve: in-review, approved',
        'submit: approved, done']);
      byPeople(left());
      assert.equal(mainNow, main, 'nothing reached the default branch before the merge');
    });
  });
}

// ---------------------------------------------------------------------------------------------
// A bug's conversation

const GOOD = 'It\'s good.';

async function bugTalk(project: Project) {
  const talk = await Talk.open(project, BUGS, 'A bug');
  const { item } = talk;
  const question = talk.says(`${ASKED}why this way?`, project.dev);
  const heard = await talk.hearComment(question);
  const park = talk.says(`/wf park ${WHY}`);
  const parked = await talk.hearComment(park);
  const approval = await talk.hearReview(talk.review('APPROVED', GOOD));
  const command = commandIn(approval);
  const taken = await project.leads.take(item.branch);
  const approving = await project.leads.shell(command);
  const approve = await project.leads.head();
  await project.leads.push();
  const record = { ...await recorded(talk), end: await talk.hearGate() };
  const merge = await merging(talk);
  return { talk, question, heard, park, parked, approval, command, taken, approving, approve,
    record, merge };
}

function bugCases(example: string): void {
  flow('a bug\'s conversation', example, bugTalk, (left) => {
    it('a mention is recorded, pushed before its run, and answered', async () => {
      const { talk, question, heard } = left();
      await launched(talk, heard, 'comment', { role: 'reviewer', run: 1 });
      assert.deepEqual(heard.ledger, [lineOf(talk, 'comment', question, talk.project.dev),
        answerOf(heard, 'reviewer')]);
      said(heard, 'answer', agentSays('reviewer'));
    });

    it('the approver\'s approval on the forge is answered with the approve command', async () => {
      const { talk, heard, park, parked, approval, command } = left();
      const { item, project: { lead } } = talk;
      await answered(talk, parked, 'Parked.', heard.ledger,
        lineOf(talk, 'pause', park, lead, WHY));
      assert.equal(command, `wingfoil memory approve ${item.id} --reason='It'\\''s good.'`);
      await answered(talk, approval, commandSays(`It approves ${item.id}`, approval.to, command),
        parked.ledger);
    });

    it('the command, run as it is by the approver, is the approval the gate asks', async () => {
      const { talk, approval, taken, approving, approve, record, merge } = left();
      const { item, project: { lead } } = talk;
      assert.equal(taken, approval.to, 'run on the commit it names');
      assert.equal(approving.status, 0, approving.stderr);
      assert.deepEqual((await talk.commits(taken, record.commit)).map(({ id }) => id),
        [approve, record.commit], 'nothing of the listener\'s after it');
      const entry = merge.entries.find(({ to }) => to === 'resolved');
      assert.equal(entry?.reason, GOOD);
      assert.ok(entry.approver?.startsWith(`${lead.name} <${lead.email}>`), `${entry.approver}`);
      passes(record.gate, passLine(item, approve, record.commit));
    });

    it('the projection is one comment, updated at each event that is answered', () => {
      const { talk, heard, parked, approval, record } = left();
      oneProjection(talk.told);
      shows(talk, heard, { state: 'in-review', owed: true });
      for (const told of [parked, approval]) {
        shows(talk, told, { state: 'in-review', owed: true, parked: true });
      }
      jobs(record.end, 'filter', 'receive');
      assert.deepEqual([record.end.to, record.end.pushes, record.end.written],
        [record.commit, [], []], 'the gate\'s end pushes nothing and says nothing');
      shows(talk, record.end, { state: 'resolved', phase: 'merge', parked: true });
    });

    mergeCases(left);

    it('closed: the bug\'s moves, each a person\'s', () => {
      const { merge } = left();
      assert.equal(merge.closed, 'closed');
      assert.deepEqual(moved(merge), ['add: none, draft', 'submit: draft, open',
        'approve: open, triaged', 'approve: triaged, planned', 'approve: planned, in-progress',
        'submit: in-progress, in-review', 'approve: in-review, resolved',
        'approve: resolved, closed']);
      byPeople(left());
    });
  });
}

// ---------------------------------------------------------------------------------------------
// The gate's refusals

async function refusals(project: Project) {
  const talk = await Talk.open(project, TASKS, 'First item');
  const { item } = talk;
  const { leads, devs, integration } = project;
  // Approved with no pause: the listener pushes before the approver does.
  const start = await leads.take(item.branch);
  const alone = await project.approve(item);
  const heard = await talk.hearComment(talk.says(`${ASKED}why this way?`, project.dev));
  const refused = await leads.attempt('git', ['push', 'origin', 'HEAD']);
  const kept = await project.tip(item.branch);
  await leads.git('fetch', '--quiet', 'origin');
  await leads.git('merge', '--quiet', '--no-edit', `origin/${item.branch}`);
  const joined = await leads.head();
  await leads.push();
  const byHand = await recorded(talk);

  // The branch taken back to the listener's head, and the approve given again there.
  await leads.git('switch', '--quiet', '--force-create', item.branch, heard.to);
  const approve = await project.approve(item);
  await leads.push('--force');
  const anew = await recorded(talk);

  const later: { path: string; commit: string; gate: Run }[] = [];
  for (const path of [item.ledger, item.runLog]) {
    await devs.take(item.branch);
    const text = await project.file(item.branch, path);
    const commit = await devs.commit({ [path]: `${text}${lines(text).at(-1) ?? ''}\n` },
      'one line more');
    await devs.push();
    later.push({ path, commit, gate: await project.gateOnPull(item) });
    await devs.git('switch', '--quiet', '--force-create', item.branch, anew.commit);
    await devs.push('--force');
  }

  // The fake forge refuses a squash: a commit of one parent, pushed in its place.
  const before = await devs.take(integration);
  await devs.git('merge', '--quiet', '--squash', `origin/${item.branch}`);
  const squash = await devs.commit({}, `${item.id}: ${item.title} (#${item.pull})`);
  await devs.push();
  project.forge.writePull({ ...project.pullOf(item), state: 'MERGED', mergeCommit: squash,
    mergedAt: MERGE_DATE });
  const parents = (await devs.git('log', '-1', '--format=%P')).trim().split(' ');
  const squashed = await project.gateOnPush(before, squash);
  return { talk, start, alone, heard, refused, kept, joined, byHand, approve, anew, later, before,
    squash, parents, squashed };
}

function refusalCases(example: string): void {
  flow('the gate\'s refusals', example, refusals, (left) => {
    it('the listener pushes before the approver, whose push is refused', async () => {
      const { talk, start, heard, refused, kept } = left();
      assert.equal(heard.from, start, 'the approve is on the commit the listener started from');
      await launched(talk, heard, 'comment', { role: roleAt(talk.project, 'in-review'), run: 1 });
      assert.notEqual(refused.status, 0, 'the push is refused');
      assert.match(refused.stderr, /\[rejected\]/);
      assert.equal(kept, heard.to, 'the listener\'s commits stay');
    });

    it('an approve merged by hand with the listener\'s commits fails the gate', async () => {
      const { talk, alone, heard, joined, byHand } = left();
      const { item } = talk;
      const own = (await talk.commits(heard.from, heard.to)).map(({ id }) => id);
      assert.equal(own.length, 3, 'its line, the answer and the record');
      const changed = [joined, ...own.reverse()].map(short).join(', ');
      fails(byHand.gate, `${item.id}: the content is not the one approved at ${short(alone)}: ${
        item.ledger}, ${item.runLog} differ; changed by ${changed}`);
    });

    it('the approve given again on the listener\'s head, and recorded, passes', async () => {
      const { talk, heard, approve, anew } = left();
      assert.deepEqual((await talk.commits(heard.to, anew.commit)).map(({ id }) => id),
        [approve, anew.commit]);
      passes(anew.gate, passLine(talk.item, approve, anew.commit));
    });

    for (const [index, name] of ['a line of the ledger', 'a run log'].entries()) {
      it(`${name} committed after the approve fails the gate, which names the file`, () => {
        const { talk: { item }, approve, later } = left();
        const { path, commit, gate } = later[index] ?? assert.fail();
        assert.equal(path, [item.ledger, item.runLog][index]);
        fails(gate, `${item.id}: the content is not the one approved at ${short(approve)}: ${
          path} differ; changed by ${short(commit)}`);
      });
    }

    it('a commit of one parent in the merge\'s place fails the gate of its push', () => {
      const { talk: { item }, before, squash, parents, squashed } = left();
      assert.deepEqual(parents, [before], 'one parent');
      fails(squashed, `${short(squash)}: created from pull request #${item.pull}, a squash or a `
        + 'rebase');
    });
  });
}

// ---------------------------------------------------------------------------------------------
// The two files' cases

export function cases(example: 'base-only' | 'with-kanban'): void {
  describe(`the conversation end to end on ${example} (task-139, criterion 1)`,
    { concurrency: FLOWS }, () => {
      taskCases(example);
      refusalCases(example);
      // Only with `software` is there a bug.
      if (example === 'with-kanban') bugCases(example);
    });
}
