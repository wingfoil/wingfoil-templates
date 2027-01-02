// task-135 (plan-125, criteria 1, 2, 5 and 6): the fake forge's conversation. Every new call of its
// `gh` is compared with the recorded reads (tests/fixtures/fake-forge/conversation/) by the shape
// rule, each refusal whole, and the writes and the events with the files written by hand under
// by-hand/; its behaviour is driven on fixture repositories built here. The members the helper
// gains are declared here, from the task's Design (D3 to D5).
import { strict as assert } from 'node:assert';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync,
  writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';

import { FakeForge, MERGE_DATE } from './support/fake-forge';
import type { FakePull } from './support/fake-forge';
import { TestRepo } from './support/git-repo';
import { shapeErrors } from './support/json-shape';
import type { Json, JsonObject } from './support/json-shape';
import { FIXTURES } from './support/paths';

// --- the helper's members as the Design gives them (D4, D5): the compiler holds the class to them

interface FakeAccount {
  login: string;
  id: number;
  type: 'User' | 'Bot';
}

interface FakeComment {
  id: number;
  nodeId: string;
  author: FakeAccount | null;
  body: string;
  createdAt: string;
  lastEditedAt: string | null;
  editor: FakeAccount | null;
  deleted: boolean;
}

type ReviewState = 'APPROVED' | 'CHANGES_REQUESTED' | 'COMMENTED' | 'DISMISSED';

interface FakeReview extends FakeComment {
  commit: string;
  state: ReviewState;
  submittedAt?: string;
}

interface FakeThread {
  nodeId: string;
  path: string;
  line: number | null;
  originalLine: number;
  resolved: boolean;
  outdated: boolean;
  comments: FakeComment[];
}

interface Edit {
  body: string;
  editor: FakeAccount;
  at?: string;
}

const OPERATIONS = ['pull.create', 'pull.view', 'pull.merge', 'pull.read', 'commit.pulls',
  'compare', 'labels.read', 'label.create', 'label.add', 'label.remove', 'comment.create',
  'comment.update', 'graphql'] as const;
type Operation = (typeof OPERATIONS)[number];

interface Conversation {
  addComment(pull: number, comment: { author: FakeAccount | null; body: string;
    createdAt?: string }): FakeComment;
  editComment(id: number, edit: Edit): FakeComment;
  deleteComment(id: number): FakeComment;
  addReview(pull: number, review: { author: FakeAccount | null; state: ReviewState;
    body?: string; commit?: string; createdAt?: string; submittedAt?: string }): FakeReview;
  editReview(id: number, edit: Edit): FakeReview;
  dismissReview(id: number): FakeReview;
  addThread(pull: number, thread: { author: FakeAccount | null; path: string; line: number;
    body: string; outdated?: boolean }): FakeThread;
  replyToThread(nodeId: string, reply: { author: FakeAccount | null; body: string }): unknown;
  editThread(nodeId: string, edit: Edit): FakeThread;
  resolveThread(nodeId: string): FakeThread;
  addPull(pull: { title: string; body: string; base: string; head: string;
    author?: FakeAccount }): FakePull;
  addForkPull(pull: { title: string; body: string; base: string; headRepository: string | null;
    headBranch: string; commit: string; author?: FakeAccount }): FakePull;
  closePull(pull: number): FakePull;
  retargetPull(pull: number, base: string): FakePull;
  editPull(pull: number, edit: { title?: string; body?: string }): FakePull;
  labelPull(pull: number, names: string[]): FakePull;
  allowToken(token: string, account: FakeAccount): void;
  fail(operation: Operation, when: 'once' | 'always' | 'never'): void;
  calls(): { args: string[]; token: boolean }[];
}

interface Events {
  issueCommentEvent: (forge: FakeForge, commentId: number) => JsonObject;
  plainIssueCommentEvent: (forge: FakeForge, issue: { number: number; author: FakeAccount;
    body: string }) => JsonObject;
  reviewEvent: (forge: FakeForge, reviewId: number) => JsonObject;
  reviewRunEvent: (forge: FakeForge, reviewId: number) => JsonObject;
  gateRunEvent: (forge: FakeForge, pull: number) => JsonObject;
  writeEvent: (dir: string, name: string, payload: JsonObject, attempt?: number) =>
    Record<string, string>;
}

const load = createRequire(__filename);
const events = (): Events => load('./support/fake-forge-events') as Events;

// --- the recorded files

interface Run {
  status: number | null;
  stdout: string;
  stderr: string;
}

interface Refusal {
  stdout: string;
  stderr: string;
  exit: number;
}

const DIR = join(FIXTURES, 'fake-forge', 'conversation');
const API = 'repos/{owner}/{repo}';
const REPO = 'repository(owner:"example-owner",name:"example-repo")';
/** The fake's one date, and an edit's: five minutes after (D4). */
const EDIT_DATE = '2026-01-15T10:05:00Z';
const NO_COMMIT = '0123456789'.repeat(4);
const FIRST_ID = 3000000001;
const LIMIT = 65536;

const MEMBER: FakeAccount = { login: 'kittiwake-lead', id: 501, type: 'User' };
const OTHER: FakeAccount = { login: 'kittiwake-guest', id: 502, type: 'User' };
const LISTENER: FakeAccount = { login: 'kittiwake-listener', id: 503, type: 'Bot' };
const FORK = 'kittiwake-guest/example-repo';

function recorded(path: string): Json {
  return JSON.parse(readFileSync(join(DIR, path), 'utf8')) as Json;
}

function refusals(path: string): Record<string, Refusal> {
  return recorded(path) as unknown as Record<string, Refusal>;
}

function asObject(value: Json | undefined, what: string): JsonObject {
  assert.ok(value !== null && typeof value === 'object' && !Array.isArray(value),
    `${what}: not an object: ${JSON.stringify(value)}`);
  return value;
}

function asArray(value: Json | undefined, what: string): Json[] {
  assert.ok(Array.isArray(value), `${what}: not an array: ${JSON.stringify(value)}`);
  return value;
}

/** The value at a dotted path of objects and arrays (`comments.nodes.0.id`). */
function at(value: Json, path: string): Json {
  return path.split('.').reduce<Json>((each, key) => {
    const next = Array.isArray(each) ? each[Number(key)] : asObject(each, path)[key];
    assert.ok(next !== undefined, `${path}: no ${key}`);
    return next;
  }, value);
}

/** The value at a path as a text: a string or a number, nothing else. */
function text(value: Json, path: string): string {
  const found = at(value, path);
  assert.ok(typeof found === 'string' || typeof found === 'number', `${path}: not a text`);
  return String(found);
}

function sameShape(actual: Json, files: Json[], what: string): void {
  assert.deepEqual(shapeErrors(actual, files, what, true), []);
}

/** A refusal compared whole: the exit, stderr, stdout parsed. */
function sameRefusal(actual: Run, expected: Refusal | undefined, what: string): void {
  assert.ok(expected !== undefined, `${what}: recorded`);
  assert.equal(actual.stderr, expected.stderr, `${what}: stderr`);
  assert.equal(actual.status, expected.exit, `${what}: exit`);
  if (expected.stdout === '') {
    assert.equal(actual.stdout, '', `${what}: stdout`);
  } else {
    assert.deepEqual(JSON.parse(actual.stdout), JSON.parse(expected.stdout), `${what}: stdout`);
  }
}

// --- a query with the places a refusal names marked in it

const MARK = '\u00a6';
/** Where `pullRequest` stands in the recorded queries, whose repository has a shorter name. */
const RECORDED_AT = 43;
/** What a recorded pull request's number, of five digits, takes more than 7 does. */
const LONGER = 4;

/** The query, and each marked place as its column here and in the recording's query. */
function marked(query: string): { query: string; places: { here: number; there: number }[] } {
  const [first = '', ...rest] = query.split(MARK);
  let before = first;
  const places: { here: number; there: number }[] = [];
  for (const part of rest) {
    const opened = before.indexOf(REPO);
    const numbers = before.split('number:7').length - 1;
    const here = before.length + 1;
    places.push({ here, there: opened < 0 ? here
      : here - `{${REPO}{`.length - 1 + RECORDED_AT + LONGER * numbers });
    before += part;
  }
  return { query: before, places };
}

/** The columns a recorded refusal names, all in the query's one line. */
function columns(refusal: Refusal | undefined): number[] {
  assert.ok(refusal !== undefined, 'recorded');
  return asArray(at(JSON.parse(refusal.stdout) as Json, 'errors.0.locations'), 'locations')
    .map((place) => {
      assert.equal(at(place, 'line'), 1);
      return Number(text(place, 'column'));
    });
}

/** The refusal with the columns `places` in place of the recorded ones. */
function placed(refusal: Refusal, places: number[]): Refusal {
  const stdout = JSON.parse(refusal.stdout) as Json;
  asObject(at(stdout, 'errors.0'), 'the error')['locations'] =
    places.map((column) => ({ line: 1, column }));
  return { ...refusal, stdout: JSON.stringify(stdout) };
}

// --- a repository, its clone and the fake forge

type Variables = Record<string, string | number>;

class World {
  readonly repo = new TestRepo();
  readonly origin = join(this.repo.home, 'origin.git');
  readonly forge: FakeForge;
  readonly talk: Conversation;
  /** The token every call has in GH_TOKEN; none by default. */
  token: string | undefined;

  constructor() {
    execFileSync('git', ['init', '--quiet', '--bare', '--initial-branch=main', this.origin],
      { env: this.repo.env });
    this.repo.write('README.md', 'one\ntwo\nthree\n');
    this.repo.commitAll('base');
    this.repo.git(['remote', 'add', 'origin', this.origin]);
    this.repo.git(['push', '--quiet', 'origin', 'main']);
    this.forge = new FakeForge({ repository: this.origin });
    this.talk = this.forge;
  }

  /** `gh <args>` with these variables, none of the caller's tokens nor its workflow's mark. */
  ghWith(extra: NodeJS.ProcessEnv, args: string[], input = ''): Run {
    const result = spawnSync('gh', args, { cwd: this.repo.dir, env: this.env(extra), input,
      encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    return { status: result.status, stdout: result.stdout, stderr: result.stderr };
  }

  env(extra: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv {
    const env = Object.fromEntries(Object.entries(this.forge.env(this.repo.env))
      .filter(([key]) => !['GH_TOKEN', 'GITHUB_TOKEN', 'GITHUB_ACTIONS'].includes(key)));
    const token = this.token === undefined ? {} : { GH_TOKEN: this.token };
    return { ...env, ...token, ...extra };
  }

  /** `gh <args>`, started and not waited for. */
  async start(...args: string[]): Promise<Run> {
    const child = spawn('gh', args, { cwd: this.repo.dir, env: this.env(),
      stdio: ['ignore', 'pipe', 'pipe'] });
    const run: Run = { status: null, stdout: '', stderr: '' };
    child.stdout.setEncoding('utf8').on('data', (chunk: string) => { run.stdout += chunk; });
    child.stderr.setEncoding('utf8').on('data', (chunk: string) => { run.stderr += chunk; });
    return new Promise((resolve, reject) => {
      child.once('error', reject);
      child.once('close', (status) => resolve({ ...run, status }));
    });
  }

  gh(...args: string[]): Run {
    return this.ghWith({}, args);
  }

  /** `gh api <args>`, exit 0; its stdout parsed. */
  api(...args: string[]): Json {
    return this.apiWith({}, args);
  }

  apiWith(extra: NodeJS.ProcessEnv, args: string[], input = ''): Json {
    const result = this.ghWith(extra, ['api', ...args], input);
    assert.equal(result.status, 0, `gh api ${args.join(' ').slice(0, 300)}: ${result.stderr}`);
    return JSON.parse(result.stdout) as Json;
  }

  graphqlRun(query: string, variables: Variables = {}): Run {
    return this.gh('api', 'graphql', '-f', `query=${query}`, ...Object.entries(variables)
      .flatMap(([key, value]) => [typeof value === 'number' ? '-F' : '-f', `${key}=${value}`]));
  }

  /** A GraphQL query's `data`. */
  graphql(query: string, variables: Variables = {}): JsonObject {
    const result = this.graphqlRun(query, variables);
    assert.equal(result.status, 0, `${query}: ${result.stderr}`);
    return asObject(asObject(JSON.parse(result.stdout) as Json, 'the answer')['data'], 'data');
  }

  /** The fields `selection` of the pull request `number`. */
  pull(number: number, selection: string): JsonObject {
    return asObject(at(this.graphql(`{${REPO}{pullRequest(number:${number}){${selection}}}}`),
      'repository.pullRequest'), 'the pull request');
  }

  /** One node's fields, on its type. */
  node(id: string, type: string, selection: string): JsonObject {
    return asObject(this.graphql(`{node(id:"${id}"){__typename id ...on ${type}{${selection}}}}`)[
      'node'], 'node');
  }

  /** A branch from `from`, each file a commit of its own, pushed; its commits, oldest first. */
  branch(name: string, files: Record<string, string>, from = 'main'): string[] {
    this.repo.git(['switch', '--quiet', '--create', name, from]);
    const commits = this.commits(name, files);
    this.repo.git(['switch', '--quiet', 'main']);
    return commits;
  }

  /** More commits on a branch, pushed. */
  push(name: string, files: Record<string, string>): string[] {
    this.repo.git(['switch', '--quiet', name]);
    const commits = this.commits(name, files);
    this.repo.git(['switch', '--quiet', 'main']);
    return commits;
  }

  /** A fork's commit: in the origin's objects, on no branch of it. */
  forkCommit(file = 'src/fork.txt', from = 'main'): string {
    this.repo.git(['switch', '--quiet', '--detach', from]);
    this.repo.write(file, 'a fork\'s work\n');
    const commit = this.repo.commitAll('the fork\'s commit');
    this.repo.git(['push', '--quiet', 'origin', `${commit}:refs/fixture/${commit}`]);
    this.repo.git(['switch', '--quiet', 'main']);
    return commit;
  }

  originGit(...args: string[]): string {
    return execFileSync('git', ['--git-dir', this.origin, ...args], { env: this.repo.env })
      .toString('utf8');
  }

  tip(branch: string): string {
    return this.originGit('rev-parse', `refs/heads/${branch}`).trim();
  }

  /** An open pull request of a branch with one commit; its number. */
  open(branch = 'feature/one'): number {
    this.branch(branch, { [`src/${branch.replaceAll('/', '-')}.txt`]: 'one\n' });
    return this.talk.addPull({ title: 'A change', body: 'Its body.', base: 'main', head: branch,
      author: MEMBER }).number;
  }

  /** The store's files, byte for byte, and the origin's refs. */
  snapshot(): { refs: string; store: Record<string, string> } {
    return { refs: this.originGit('for-each-ref', '--format=%(refname) %(objectname)'),
      store: Object.fromEntries(readdirSync(this.forge.state).sort()
        .map((name) => [name, readFileSync(join(this.forge.state, name), 'utf8')])) };
  }

  dispose(): void {
    this.forge.dispose();
    this.repo.dispose();
  }

  private commits(branch: string, files: Record<string, string>): string[] {
    const commits = Object.entries(files).map(([file, content]) => {
      this.repo.write(file, content);
      return this.repo.commitAll(`${branch}: ${file}`);
    });
    this.repo.git(['push', '--quiet', 'origin', branch]);
    return commits;
  }
}

function withWorld(body: (world: World) => void): void {
  const world = new World();
  try {
    body(world);
  } finally {
    world.dispose();
  }
}

/** The world the reads share: nothing writes in it once built. */
interface Shared {
  world: World;
  base: string;
  /** The first pull request's commits, oldest first. */
  commits: string[];
  reviewed: number;
  fork: number;
  forkCommit: string;
  merged: number;
  plain: FakeComment;
  edited: FakeComment;
  blocked: FakeReview;
  resolved: FakeThread;
  open: FakeThread;
}

const LABELS = ['wf:in-review', 'Bug', 'needs a look'];

function buildShared(world: World): Shared {
  const { talk } = world;
  const base = world.tip('main');
  const commits = world.branch('feature/one', { 'src/one.txt': 'one\n',
    'README.md': 'one\ntwo\nthree\nfour\n' });
  const merging = world.branch('feature/merged', { 'src/merged.txt': 'merged\n' });
  assert.equal(merging.length, 1);
  const forkCommit = world.forkCommit();
  const reviewed = talk.addPull({ title: 'A change', body: 'Its body.', base: 'main',
    head: 'feature/one', author: MEMBER }).number;
  const fork = talk.addForkPull({ title: 'A fork\'s change', body: 'Its body.', base: 'main',
    headRepository: FORK, headBranch: 'feature/one', commit: forkCommit, author: OTHER }).number;
  const merged = talk.addPull({ title: 'A merged change', body: 'Its body.', base: 'main',
    head: 'feature/merged', author: MEMBER }).number;
  talk.allowToken('a-setup-token', LISTENER);
  world.token = 'a-setup-token';
  for (const name of LABELS) {
    world.api(`${API}/labels`, '-f', `name=${name}`, '-f', 'color=c0c0c0', '-f',
      'description=A label.');
  }
  talk.labelPull(reviewed, LABELS);
  talk.labelPull(fork, ['Bug']);
  talk.labelPull(merged, ['Bug']);
  const plain = talk.addComment(reviewed, { author: MEMBER, body: 'A comment.' });
  const first = talk.addComment(reviewed, { author: LISTENER, body: 'A reply.' });
  const edited = talk.editComment(first.id, { body: 'A reply, edited.', editor: LISTENER });
  const blocked = talk.addReview(reviewed, { author: OTHER, state: 'CHANGES_REQUESTED',
    body: 'Not yet.' });
  talk.addReview(reviewed, { author: OTHER, state: 'APPROVED' });
  talk.addReview(reviewed, { author: MEMBER, state: 'COMMENTED', body: 'A remark.' });
  talk.dismissReview(talk.addReview(reviewed, { author: MEMBER, state: 'CHANGES_REQUESTED',
    body: 'Withdrawn.' }).id);
  const resolved = talk.addThread(reviewed, { author: OTHER, path: 'src/one.txt', line: 1,
    body: 'This line.', outdated: true });
  talk.resolveThread(resolved.nodeId);
  const open = talk.addThread(reviewed, { author: OTHER, path: 'README.md', line: 4,
    body: 'That line.' });
  talk.replyToThread(open.nodeId, { author: MEMBER, body: 'An answer to it.' });
  // The fork's has one of each, so that no list the shapes are read from is empty.
  talk.addComment(fork, { author: OTHER, body: 'A comment.' });
  talk.addReview(fork, { author: MEMBER, state: 'APPROVED' });
  talk.addThread(fork, { author: MEMBER, path: 'src/fork.txt', line: 1, body: 'This line.' });
  const merge = world.gh('pr', 'merge', String(merged), '--merge');
  assert.equal(merge.status, 0, merge.stderr);
  return { world, base, commits, reviewed, fork, forkCommit, merged, plain, edited, blocked,
    resolved, open };
}

let built: Shared | undefined;

function shared(): Shared {
  if (built === undefined) {
    const world = new World();
    try {
      built = buildShared(world);
    } catch (error) {
      world.dispose();
      throw error;
    }
  }
  return built;
}

/** A world with a token of the listener's account in every call. */
function withListener(body: (world: World) => void): void {
  withWorld((world) => {
    world.talk.allowToken('the-listener-token', LISTENER);
    world.token = 'the-listener-token';
    body(world);
  });
}

after(() => built?.world.dispose());

const numbers = (nodes: Json): Json[] =>
  asArray(nodes, 'nodes').map((node) => asObject(node, 'a node')['databaseId'] ?? null);
const names = (labels: Json): Json[] =>
  asArray(labels, 'labels').map((label) => asObject(label, 'a label')['name'] ?? null);

/** An open pull request's test merge, which the fake has not: null there, a SHA on GitHub. */
function pullShape(actual: Json, files: Json[], what: string): void {
  assert.deepEqual(shapeErrors(actual, files, what, true)
    .filter((error) => error !== `${what}.merge_commit_sha: null, recorded non-null`), []);
}

describe('the fake forge\'s conversation: the recorded reads, by shape', () => {
  it('one pull request, by number: open, merged and a fork\'s', () => {
    const { world, commits, reviewed, fork, forkCommit, merged } = shared();
    const files = [recorded('rest-pull-merged.json'), recorded('rest-pull-fork-open.json')];
    const open = world.api(`${API}/pulls/${reviewed}`);
    pullShape(open, files, 'open');
    assert.equal(at(open, 'number'), reviewed);
    assert.equal(at(open, 'state'), 'open');
    assert.equal(at(open, 'merged'), false);
    assert.equal(at(open, 'title'), 'A change');
    assert.equal(at(open, 'body'), 'Its body.');
    assert.equal(at(open, 'user.login'), MEMBER.login);
    assert.equal(at(open, 'user.id'), MEMBER.id);
    assert.equal(at(open, 'head.ref'), 'feature/one');
    assert.equal(at(open, 'head.sha'), commits[1]);
    assert.equal(at(open, 'head.repo.full_name'), 'example-owner/example-repo');
    assert.equal(at(open, 'base.ref'), 'main');
    assert.equal(at(open, 'base.sha'), world.tip('main'));
    assert.equal(at(open, 'base.repo.full_name'), 'example-owner/example-repo');
    assert.deepEqual(names(at(open, 'labels')).sort(), [...LABELS].sort());
    const forks = world.api(`${API}/pulls/${fork}`);
    pullShape(forks, files, 'fork');
    assert.equal(at(forks, 'head.sha'), forkCommit);
    assert.equal(at(forks, 'head.ref'), 'feature/one');
    assert.equal(at(forks, 'head.repo.full_name'), FORK);
    assert.equal(at(forks, 'base.repo.full_name'), 'example-owner/example-repo');
    const closed = world.api(`${API}/pulls/${merged}`);
    pullShape(closed, files, 'merged');
    assert.equal(at(closed, 'state'), 'closed');
    assert.equal(at(closed, 'merged'), true);
    assert.equal(at(closed, 'merge_commit_sha'), world.tip('main'));
  });

  it('a commit\'s pull requests: none for a fork\'s open one', () => {
    const { world, commits, reviewed, forkCommit } = shared();
    assert.deepEqual(world.api(`${API}/commits/${forkCommit}/pulls`),
      recorded('fork-commit-pulls.json'));
    const own = asArray(world.api(`${API}/commits/${commits[1]}/pulls`), 'its own');
    assert.deepEqual(own.map((each) => at(each, 'number')), [reviewed]);
  });

  it('two commits compared: ahead, behind, identical, diverged, a fork\'s head', () => {
    const { world, base, commits, forkCommit } = shared();
    // Each commit recorded as a base is signed; one of the lists is not, as a fixture's: any
    // commit may stand in either place.
    const unsigned = at(recorded('compare-diverged-fork.json'), 'commits.0');
    const files = ['ahead', 'behind', 'identical', 'diverged-fork']
      .map((name) => asObject(recorded(`compare-${name}.json`), name))
      .flatMap((file) => [file, { ...file, base_commit: unsigned, merge_base_commit: unsigned }]);
    const main = world.tip('main');
    const [first = '', head = ''] = commits;
    const cases = [
      { base, head, status: 'ahead', ahead: 2, behind: 0, mergeBase: base,
        commits: [first, head], files: ['README.md modified', 'src/one.txt added'] },
      { base: head, head: base, status: 'behind', ahead: 0, behind: 2, mergeBase: base,
        commits: [], files: [] },
      { base: 'feature/one', head, status: 'identical', ahead: 0, behind: 0, mergeBase: head,
        commits: [], files: [] },
      // The files are those since the merge base: what `main` gained is not among them.
      { base: 'main', head: 'feature/one', status: 'diverged', ahead: 2, behind: 2,
        mergeBase: base, commits: [first, head],
        files: ['README.md modified', 'src/one.txt added'] },
      { base: 'main', head: forkCommit, status: 'diverged', ahead: 1, behind: 2, mergeBase: base,
        commits: [forkCommit], files: ['src/fork.txt added'] },
    ];
    for (const each of cases) {
      const what = `${each.base}...${each.head}`;
      const answer = world.api(`${API}/compare/${what}`);
      sameShape(answer, files, what);
      assert.deepEqual({ status: at(answer, 'status'), ahead: at(answer, 'ahead_by'),
        behind: at(answer, 'behind_by'), total: at(answer, 'total_commits'),
        base: at(answer, 'base_commit.sha'), mergeBase: at(answer, 'merge_base_commit.sha') },
      { status: each.status, ahead: each.ahead, behind: each.behind, total: each.ahead,
        base: each.base === 'main' ? main : each.base === 'feature/one' ? head : each.base,
        mergeBase: each.mergeBase }, what);
      assert.deepEqual(asArray(at(answer, 'commits'), 'commits').map((commit) =>
        at(commit, 'sha')), each.commits, `${what}: the commits, oldest first`);
      assert.deepEqual(asArray(at(answer, 'files'), 'files').map((file) =>
        `${text(file, 'filename')} ${text(file, 'status')}`).sort(), each.files, what);
    }
  });

  it('the repository\'s labels, one of them and a pull request\'s', () => {
    const { world, reviewed } = shared();
    const files = ['labels.json', 'pull-labels.json']
      .flatMap((name) => asArray(recorded(name), name)).concat([recorded('label.json')]);
    const all = asArray(world.api(`${API}/labels`), 'labels');
    assert.deepEqual(names(all).sort(), [...LABELS].sort());
    const own = asArray(world.api(`${API}/issues/${reviewed}/labels`), 'its labels');
    assert.deepEqual(names(own).sort(), [...LABELS].sort());
    const one = world.api(`${API}/labels/Bug`);
    assert.equal(at(one, 'name'), 'Bug');
    assert.equal(at(one, 'color'), 'c0c0c0');
    assert.equal(at(one, 'description'), 'A label.');
    for (const label of [...all, ...own, one]) sameShape(label, files, 'label');
  });

  it('a comment and a review, each by its node id: the recorded query as given', () => {
    const { world, edited, blocked, reviewed, commits } = shared();
    const answer = world.api('graphql', '-F', `query=@${join(DIR, 'graphql-nodes.graphql')}`,
      '-f', `a=${edited.nodeId}`, '-f', `b=${blocked.nodeId}`);
    // The recorded review was edited; one never edited has no lastEditedAt.
    const file = recorded('graphql-nodes.json');
    const neverEdited = structuredClone(file);
    asObject(at(neverEdited, 'data.review'), 'review')['lastEditedAt'] = null;
    sameShape(answer, [file, neverEdited], 'nodes');
    assert.deepEqual(at(answer, 'data.comment'), { __typename: 'IssueComment', id: edited.nodeId,
      databaseId: edited.id, body: 'A reply, edited.', lastEditedAt: EDIT_DATE,
      editor: { __typename: 'Bot', login: LISTENER.login },
      author: { __typename: 'Bot', login: LISTENER.login, databaseId: LISTENER.id },
      issue: { number: reviewed }, pullRequest: { number: reviewed } });
    assert.deepEqual(at(answer, 'data.review'), { __typename: 'PullRequestReview',
      id: blocked.nodeId, databaseId: blocked.id, body: 'Not yet.', state: 'CHANGES_REQUESTED',
      lastEditedAt: null, author: { login: OTHER.login }, commit: { oid: commits[1] },
      pullRequest: { number: reviewed } });
  });

  it('the whole recorded query of a pull request, run as given', () => {
    const { world, reviewed, fork, forkCommit, commits, plain, edited, resolved, open } = shared();
    const files = [recorded('graphql-pull-reviewed.json'), recorded('graphql-pull-fork.json')];
    const ask = (number: number): Json => {
      const answer = world.api('graphql', '-F', `query=@${join(DIR, 'graphql-pull.graphql')}`,
        '-f', 'owner=example-owner', '-f', 'repo=example-repo', '-F', `number=${number}`);
      sameShape(answer, files, `#${number}`);
      return at(answer, 'data.repository.pullRequest');
    };
    const pull = ask(reviewed);
    assert.equal(at(pull, 'state'), 'OPEN');
    assert.equal(at(pull, 'headRefOid'), commits[1]);
    assert.equal(at(pull, 'isCrossRepository'), false);
    assert.equal(at(pull, 'headRepository.nameWithOwner'), 'example-owner/example-repo');
    assert.equal(at(pull, 'author.databaseId'), MEMBER.id);
    assert.deepEqual(names(at(pull, 'labels.nodes')).sort(), [...LABELS].sort());
    assert.deepEqual(numbers(at(pull, 'comments.nodes')), [plain.id, edited.id]);
    const comment = at(pull, 'comments.nodes.0');
    assert.equal(at(comment, 'id'), plain.nodeId);
    assert.equal(at(comment, 'fullDatabaseId'), String(plain.id), 'a string, as GitHub types it');
    assert.equal(at(comment, 'createdAt'), MERGE_DATE);
    assert.equal(at(comment, 'lastEditedAt'), null);
    assert.equal(at(comment, 'editor'), null);
    assert.equal(at(comment, 'author.__typename'), 'User');
    assert.equal(at(pull, 'comments.nodes.1.author.__typename'), 'Bot');
    assert.equal(at(pull, 'comments.nodes.1.editor.databaseId'), LISTENER.id);
    assert.deepEqual(asArray(at(pull, 'reviews.nodes'), 'reviews').map((each) =>
      at(each, 'state')), ['CHANGES_REQUESTED', 'APPROVED', 'COMMENTED', 'DISMISSED']);
    assert.equal(at(pull, 'reviews.nodes.3.body'), 'Withdrawn.', 'a dismissed review\'s text');
    const threads = at(pull, 'reviewThreads.nodes');
    assert.deepEqual(asArray(threads, 'threads').map((each) => [at(each, 'id'),
      at(each, 'isResolved'), at(each, 'isOutdated'), at(each, 'path'), at(each, 'line'),
      at(each, 'originalLine'), at(each, 'comments.totalCount'),
      at(each, 'comments.nodes.0.body')]),
    [[resolved.nodeId, true, true, 'src/one.txt', null, 1, 1, 'This line.'],
      [open.nodeId, false, false, 'README.md', 4, 4, 2, 'That line.']]);
    assert.equal(at(threads, '1.comments.pageInfo.hasNextPage'), true, 'the reply, not asked for');
    const forks = ask(fork);
    assert.equal(at(forks, 'isCrossRepository'), true);
    assert.equal(at(forks, 'headRepository.nameWithOwner'), FORK);
    assert.equal(at(forks, 'headRefOid'), forkCommit);
  });

  it('the last comments of a pull request that has more', () => {
    const { world, reviewed, edited } = shared();
    const answer = world.api('graphql', '-f', `query={${REPO}{pullRequest(number:${reviewed}){`
      + 'comments(last:1){pageInfo{hasPreviousPage hasNextPage startCursor endCursor} '
      + 'nodes{databaseId fullDatabaseId}}}}}');
    sameShape(answer, [recorded('graphql-last-page.json')], 'last page');
    const comments = at(answer, 'data.repository.pullRequest.comments');
    assert.deepEqual(numbers(at(comments, 'nodes')), [edited.id]);
    assert.equal(at(comments, 'pageInfo.hasPreviousPage'), true);
    assert.equal(at(comments, 'pageInfo.hasNextPage'), false);
  });
});

describe('the fake forge\'s conversation: the recorded refusals, whole', () => {
  const file = refusals('read-refusals.json');
  // Each query has a mark where the recording's answer says the fault is.
  const M = MARK;
  const on = (selection: string, more = ''): string =>
    `{${REPO}{pullRequest(number:7){${selection}}}}${more}`;
  const QUERIES: Record<string, string> = {
    'graphql unknown pull request': `{${REPO}{${M}pullRequest(number:999){id}}}`,
    'graphql unknown node': `{${M}node(id:"IC_example0"){id}}`,
    'graphql unknown repository':
      `{${M}repository(owner:"example-owner",name:"no-such-repo"){pullRequest(number:7){id}}}`,
    'graphql unknown field': on(`author{${M}databaseId}`),
    'graphql selection of a scalar': `{${REPO}{${M}id{x}}}`,
    'graphql no selection': `{${REPO}{${M}pullRequest(number:7)}}`,
    'graphql fragment not used': on('id', ` ${M}fragment f on PullRequest{id}`),
    'graphql fragment not defined': on(`${M}...g`),
    'graphql fragment in a loop': on('...f', ` ${M}fragment f on PullRequest{...f}`),
    'graphql fragment of another type': on(`${M}... on User{login}`),
    'graphql fragment of no type': on(`${M}... on Foo{id}`),
    'graphql fragment named, of another type': on(`${M}...f`, ' fragment f on User{login}'),
    'graphql one key, two fields': on(`${M}x:id ${M}x:number`),
    'graphql one key, two arguments':
      on(`${M}comments(first:1){totalCount} ${M}comments(first:2){totalCount}`),
    'graphql argument twice': `{${REPO}{pullRequest(${M}number:7,${M}number:7){id}}}`,
    'graphql argument missing': `{${REPO}{${M}pullRequest{id}}}`,
    'graphql argument of another type': `{${REPO}{${M}pullRequest(number:"7"){id}}}`,
    'graphql unknown argument': on(`comments(first:1,${M}foo:1){nodes{id}}`),
    'graphql variable not given': `query(${M}$n:Int!){${REPO}{pullRequest(number:$n){id}}}`,
    'graphql variable not declared': `{${REPO}{pullRequest(number:${M}$n){id}}}`,
    'graphql variable not used': `${M}query($n:Int){${REPO}{pullRequest(number:7){id}}}`,
    'graphql variable of another type':
      `query($n:String!){${REPO}{pullRequest(${M}number:$n){id}}}`,
    'graphql variable that may be null': `query($n:Int){${REPO}{pullRequest(${M}number:$n){id}}}`,
    'graphql no first or last': on(`${M}comments{nodes{id}}`),
    'graphql page information, no first or last': on(`${M}comments{pageInfo{hasNextPage}}`),
    'graphql no first or last, inside a list':
      on(`reviewThreads(first:1){nodes{id ${M}comments{nodes{id}}}}`),
    'graphql first over 100': on(`${M}comments(first:101){nodes{id}}`),
    'graphql first below zero': on(`${M}comments(first:-1){nodes{id}}`),
    'graphql first and last': on(`${M}comments(first:1,last:1){nodes{id}}`),
    'graphql cursor not valid': on(`comments(first:1,after:"zzz"){${M}nodes{id}}`),
    'graphql cursor not valid, page information':
      on(`comments(first:1,after:"zzz"){${M}pageInfo{hasNextPage}}`),
    'graphql text not well formed': on(`comments(first:1,after:${M}"\\q"){nodes{id}}`),
    'graphql syntax': `{id${M}{`,
  };
  /** The variables given, for the refusals that are not of their absence. */
  const GIVEN: Record<string, string[]> = {
    'graphql variable of another type': ['-f', 'n=7'],
    'graphql variable that may be null': ['-F', 'n=7'],
  };
  const CALLS: Record<string, string> = {
    'rest unknown pull request': `${API}/pulls/999`,
    'rest unknown commit compared': `${API}/compare/main...${NO_COMMIT}`,
    'rest unknown label': `${API}/labels/no-such-label`,
  };
  const TOKENS: Record<string, { args: string[]; env: NodeJS.ProcessEnv }> = {
    'pr view token refused': { args: ['pr', 'view', '7', '--json', 'number'],
      env: { GH_TOKEN: 'another-token' } },
    'rest token refused': { args: ['api', `${API}/pulls/7`], env: { GH_TOKEN: 'another-token' } },
    'no token': { args: ['api', `${API}/pulls/7`], env: {} },
    'no token, in a workflow': { args: ['api', `${API}/pulls/7`], env: { GITHUB_ACTIONS: 'true' } },
  };
  /** One world with a pull request 7 and a token named, for every refusal of a read. */
  let world: World | undefined;
  const refusing = (): World => {
    if (world === undefined) {
      const fresh = new World();
      try {
        // The earlier pull requests, so that the open one has the recordings' number.
        const number = fresh.open();
        fresh.forge.writePull({ ...fresh.forge.readPull(number), number: 7 });
        fresh.talk.addThread(7, { author: MEMBER, path: 'src/one.txt', line: 1, body: 'It.' });
        fresh.talk.allowToken('the-listener-token', LISTENER);
      } catch (error) {
        fresh.dispose();
        throw error;
      }
      world = fresh;
    }
    return world;
  };
  after(() => world?.dispose());

  it('the cases are the recording\'s', () => {
    assert.deepEqual([QUERIES, CALLS, TOKENS].flatMap((each) => Object.keys(each)).sort(),
      Object.keys(file).sort());
    refusing();
  });

  for (const [name, each] of Object.entries(QUERIES)) {
    it(name, () => {
      const expected = file[name];
      const { query, places } = marked(each);
      // The one recorded on a repository of another name: its columns say nothing here.
      if (name !== 'graphql unknown pull request') {
        assert.deepEqual(places.map(({ there }) => there), columns(expected),
          'marked where the recording says');
      }
      assert.ok(expected !== undefined, 'recorded');
      sameRefusal(refusing().ghWith({ GH_TOKEN: 'the-listener-token' },
        ['api', 'graphql', '-f', `query=${query}`, ...GIVEN[name] ?? []]),
      placed(expected, places.map(({ here }) => here)), name);
    });
  }
  it('one key, two fields: refused where no object is found too', () => {
    // The pull request has no review.
    const { query, places } = marked(on(`reviews(first:1){nodes{${M}x:id ${M}x:body}}`));
    const result = refusing().ghWith({ GH_TOKEN: 'the-listener-token' },
      ['api', 'graphql', '-f', `query=${query}`]);
    assert.equal(result.status, 1);
    assert.equal(result.stderr, 'gh: Field \'x\' has a field conflict: id or body?\n');
    assert.deepEqual(at(JSON.parse(result.stdout) as Json, 'errors.0.locations'),
      places.map(({ here }) => ({ line: 1, column: here })));
  });
  for (const [name, path] of Object.entries(CALLS)) {
    it(name, () => sameRefusal(refusing().ghWith({ GH_TOKEN: 'the-listener-token' },
      ['api', path]), file[name], name));
  }
  for (const [name, { args, env }] of Object.entries(TOKENS)) {
    it(name, () => sameRefusal(refusing().ghWith(env, args), file[name], name));
  }

  it('an unknown number, commit or label elsewhere: a 404; another repository too', () => {
    const calls = [[`${API}/issues/999/labels`], [`${API}/compare/${NO_COMMIT}...main`],
      [`${API}/compare/no-such-branch...main`], ['repos/example-owner/another-repo/pulls/7'],
      ['repos/example-owner/another-repo/labels'],
      [`${API}/issues/999/labels`, '-f', 'labels[]=Bug'],
      ['--method', 'DELETE', `${API}/issues/999/labels/Bug`]];
    for (const args of calls) {
      const result = refusing().ghWith({ GH_TOKEN: 'the-listener-token' }, ['api', ...args]);
      assert.equal(result.stderr, 'gh: Not Found (HTTP 404)\n', args.join(' '));
      assert.equal(result.status, 1, args.join(' '));
      assert.equal(at(JSON.parse(result.stdout) as Json, 'message'), 'Not Found');
    }
  });
});

describe('the fake forge\'s conversation: its one repository', () => {
  it('a caller that asks for another in GH_REPO is refused, whole, and nothing written',
    () => withWorld((world) => {
      const number = world.open();
      const stored = world.forge.readPull(number);
      const before = world.forge.labels();
      const elsewhere = { GH_REPO: 'example-owner/no-such-repo' };
      const recorded = refusals('read-refusals.json')['graphql unknown repository'];
      assert.ok(recorded !== undefined);
      const asked = world.ghWith(elsewhere, ['api', 'graphql', '-f',
        `query={repository(owner:"example-owner",name:"no-such-repo"){pullRequest(number:${number})`
        + '{id}}}']);
      sameRefusal(asked, recorded, 'the query');
      for (const args of [[`${API}/pulls/${number}`], [`${API}/labels`],
        [`${API}/commits/${stored.headRefOid}/pulls`],
        [`${API}/issues/${number}/comments`, '-f', 'body=A text.'],
        [`${API}/labels`, '-f', 'name=new']]) {
        const result = world.ghWith(elsewhere, ['api', ...args]);
        assert.deepEqual([result.status, result.stderr], [1, 'gh: Not Found (HTTP 404)\n'],
          args.join(' '));
      }
      for (const args of [['view', String(number), '--json', 'number'],
        ['merge', String(number), '--merge']]) {
        const result = world.ghWith(elsewhere, ['pr', ...args]);
        assert.deepEqual([result.status, result.stdout, result.stderr], [1, '',
          'GraphQL: Could not resolve to a Repository with the name '
          + '\'example-owner/no-such-repo\'. (repository)\n'], args.join(' '));
      }
      assert.deepEqual(world.forge.readPull(number), stored);
      assert.deepEqual(world.forge.labels(), before);
      assert.equal(at(world.pull(number, 'number'), 'number'), number, 'its own is served');
    }));
});

describe('the fake forge\'s conversation: the writes', () => {
  const writes = asObject(recorded('by-hand/writes.json'), 'writes.json');
  const file = refusals('by-hand/write-refusals.json');
  const written = (key: string): Json[] => [writes[key] ?? null];

  it('a comment created and updated, by the token\'s account', () => withListener((world) => {
    const number = world.open();
    const created = world.api(`${API}/issues/${number}/comments`, '-f', 'body=A reply.');
    sameShape(created, written('comment created'), 'created');
    assert.equal(at(created, 'id'), FIRST_ID);
    assert.equal(at(created, 'body'), 'A reply.');
    assert.equal(at(created, 'user.login'), `${LISTENER.login}[bot]`);
    assert.equal(at(created, 'user.id'), LISTENER.id);
    assert.match(text(created, 'issue_url'), new RegExp(`/issues/${number}$`));
    assert.match(text(created, 'html_url'), new RegExp(`/pull/${number}#issuecomment-`));
    const id = text(created, 'node_id');
    const fields = 'body lastEditedAt author{login} editor{login}';
    assert.deepEqual(world.node(id, 'IssueComment', fields), { __typename: 'IssueComment', id,
      body: 'A reply.', lastEditedAt: null, author: { login: LISTENER.login }, editor: null });

    const path = `${API}/issues/comments/${text(created, 'id')}`;
    const updated = world.api('--method', 'PATCH', path, '-f', 'body=Another reply.');
    sameShape(updated, written('comment updated'), 'updated');
    assert.equal(at(updated, 'id'), at(created, 'id'));
    assert.equal(at(updated, 'body'), 'Another reply.');
    assert.deepEqual(world.node(id, 'IssueComment', fields), { __typename: 'IssueComment', id,
      body: 'Another reply.', lastEditedAt: EDIT_DATE, author: { login: LISTENER.login },
      editor: { login: LISTENER.login } });
  }));

  it('an update of another\'s comment: its author kept, the editor the token\'s account',
    () => withListener((world) => {
      const comment = world.talk.addComment(world.open(), { author: MEMBER, body: 'A comment.' });
      world.api('-X', 'PATCH', `${API}/issues/comments/${comment.id}`, '-f', 'body=Changed.');
      assert.deepEqual(world.node(comment.nodeId, 'IssueComment',
        'body author{login} editor{__typename login ...on Bot{databaseId}}'),
      { __typename: 'IssueComment', id: comment.nodeId, body: 'Changed.',
        author: { login: MEMBER.login },
        editor: { __typename: 'Bot', login: LISTENER.login, databaseId: LISTENER.id } });
    }));

  it('a label created, added and removed', () => withListener((world) => {
    const number = world.open();
    for (const name of ['wf:in-review', 'Bug']) {
      const created = world.api(`${API}/labels`, '-f', `name=${name}`, '-f', 'color=c0c0c0', '-f',
        'description=A label.');
      sameShape(created, written('label created'), 'created');
      assert.equal(at(created, 'name'), name);
      assert.equal(at(created, 'color'), 'c0c0c0');
    }
    const added = world.apiWith({}, [`${API}/issues/${number}/labels`, '--input', '-'],
      JSON.stringify({ labels: ['wf:in-review', 'Bug'] }));
    sameShape(added, written('label added'), 'added');
    assert.deepEqual(names(added).sort(), ['Bug', 'wf:in-review']);
    const left = world.api('--method', 'DELETE', `${API}/issues/${number}/labels/wf:in-review`);
    sameShape(left, written('label removed'), 'removed');
    assert.deepEqual(names(left), ['Bug']);
    assert.deepEqual(world.api('-X', 'DELETE', `${API}/issues/${number}/labels/Bug`), []);
    assert.deepEqual(names(world.api(`${API}/labels`)).sort(), ['Bug', 'wf:in-review'],
      'the repository keeps them');
  }));

  it('each refusal of a write, whole, and nothing written', () => withListener((world) => {
    const number = world.open();
    world.api(`${API}/labels`, '-f', 'name=Bug', '-f', 'color=c0c0c0');
    const cases: Record<string, { args: string[]; input?: string }> = {
      'comment empty': { args: [`${API}/issues/${number}/comments`, '-f', 'body='] },
      'comment too long': { args: [`${API}/issues/${number}/comments`, '--input', '-'],
        input: JSON.stringify({ body: 'a'.repeat(LIMIT + 1) }) },
      'comment on an unknown pull request':
        { args: [`${API}/issues/999/comments`, '-f', 'body=A reply.'] },
      'comment unknown, updated': { args: ['--method', 'PATCH',
        `${API}/issues/comments/3999999999`, '-f', 'body=A reply.'] },
      'label that exists': { args: [`${API}/labels`, '-f', 'name=bug', '-f', 'color=c0c0c0'] },
      'label name too long': { args: [`${API}/labels`, '-f', `name=${'n'.repeat(51)}`] },
      'label description too long': { args: [`${API}/labels`, '-f', 'name=Long', '-f',
        `description=${'d'.repeat(101)}`] },
      'label not on the pull request': { args: ['--method', 'DELETE',
        `${API}/issues/${number}/labels/Bug`] },
      'server error': { args: [`${API}/issues/${number}/comments`, '-f', 'body=A reply.'] },
    };
    assert.deepEqual(Object.keys(cases).sort(), Object.keys(file).sort());
    const before = world.snapshot();
    for (const [name, { args, input }] of Object.entries(cases)) {
      if (name === 'server error') world.talk.fail('comment.create', 'once');
      sameRefusal(world.ghWith({}, ['api', ...args], input), file[name], name);
      assert.deepEqual(world.snapshot(), before, `${name}: nothing written`);
    }
  }));

  it('65536 characters, in code points, pass through --input -; one more is refused',
    () => withListener((world) => {
      const number = world.open();
      const send = (path: string[], body: string): Run => world.ghWith({},
        ['api', ...path, '--input', '-'], JSON.stringify({ body }));
      const create = [`${API}/issues/${number}/comments`];
      // A character outside the Basic Multilingual Plane is one, though two units of UTF-16.
      const longest = `${'a'.repeat(LIMIT - 1)}\u{1D11E}`;
      const result = send(create, longest);
      assert.equal(result.status, 0, result.stderr);
      const created = JSON.parse(result.stdout) as Json;
      assert.equal(at(created, 'body'), longest);
      assert.equal(send(create, '\u{1D11E}'.repeat(LIMIT)).status, 0);
      const update = ['--method', 'PATCH', `${API}/issues/comments/${text(created, 'id')}`];
      for (const [args, body] of [[create, `a${longest}`], [update, `a${longest}`],
        [update, '']] as const) {
        const refused = send(args, body);
        assert.equal(refused.status, 1, `${args[0]}: ${body.length} units`);
        assert.equal(refused.stderr, 'gh: Validation Failed (HTTP 422)\n');
      }
      assert.equal(send(update, longest.replace('a', 'b')).status, 0);
      assert.equal(at(world.pull(number, 'comments(first:9){totalCount}'), 'comments.totalCount'),
        2);
    }));

  it('a text that is only white space is none, created or updated', () => withListener((world) => {
    const number = world.open();
    const comment = world.talk.addComment(number, { author: LISTENER, body: 'One.' });
    const before = world.snapshot();
    for (const body of [' ', '\n\t \r\n']) {
      sameRefusal(world.gh('api', `${API}/issues/${number}/comments`, '-f', `body=${body}`),
        file['comment empty'], 'created');
      const updated = world.gh('api', '-X', 'PATCH', `${API}/issues/comments/${comment.id}`, '-f',
        `body=${body}`);
      assert.equal(updated.status, 1);
      assert.deepEqual(at(JSON.parse(updated.stdout) as Json, 'errors'),
        [{ resource: 'IssueComment', code: 'missing_field', field: 'body' }], 'updated');
    }
    assert.deepEqual(world.snapshot(), before);
  }));

  it('a label\'s colour, and the longest name and description, in code points',
    () => withListener((world) => {
      const number = world.open();
      const create = (...fields: string[]): Run => world.gh('api', `${API}/labels`,
        ...fields.flatMap((field) => ['-f', field]));
      const before = world.snapshot();
      for (const color of ['#c0c0c0', 'c0c0c', 'c0c0c0c', 'grey00', '']) {
        const refused = create('name=Bug', `color=${color}`);
        assert.equal(refused.status, 1, color);
        assert.equal(refused.stderr, 'gh: Validation Failed (HTTP 422)\n', color);
        assert.deepEqual(at(JSON.parse(refused.stdout) as Json, 'errors'),
          [{ resource: 'Label', code: 'invalid', field: 'color' }], color);
      }
      sameRefusal(world.gh('api', `${API}/issues/${number}/labels`, '-f',
        `labels[]=${'n'.repeat(51)}`), file['label name too long'], 'created when added');
      assert.deepEqual(world.snapshot(), before, 'nothing written');
      const name = '\u{1D11E}'.repeat(50);
      const description = '\u{1D11E}'.repeat(100);
      const created = create(`name=${name}`, `description=${description}`, 'color=C0c0C0');
      assert.equal(created.status, 0, created.stderr);
      assert.equal(at(JSON.parse(created.stdout) as Json, 'name'), name);
      assert.equal(at(JSON.parse(created.stdout) as Json, 'description'), description);
    }));

  it('a deleted comment\'s number is not used again by one created here', () => withListener(
    (world) => {
      const number = world.open();
      const create = (): Json =>
        at(world.api(`${API}/issues/${number}/comments`, '-f', 'body=A reply.'), 'id');
      assert.equal(create(), FIRST_ID);
      world.talk.deleteComment(FIRST_ID);
      assert.equal(create(), FIRST_ID + 1);
    }));

  it('a body from a file, by -F body=@<file>', () => withListener((world) => {
    const number = world.open();
    const body = 'Two lines,\nas "written" \\ $HERE.\n';
    world.repo.write('body.md', body);
    const created = world.api(`${API}/issues/${number}/comments`, '-F', 'body=@body.md');
    assert.equal(at(created, 'body'), body);
  }));

  it('a label\'s name: without regard to case, percent-encoded, created when added',
    () => withListener((world) => {
      const number = world.open();
      world.api(`${API}/labels`, '-f', 'name=wf:In Review', '-f', 'color=c0c0c0');
      assert.equal(at(world.api(`${API}/labels/WF%3Ain%20review`), 'name'), 'wf:In Review');
      const added = world.api(`${API}/issues/${number}/labels`, '-f', 'labels[]=wf:in review',
        '-f', 'labels[]=needs/a look');
      assert.deepEqual(names(added).sort(), ['needs/a look', 'wf:In Review']);
      assert.deepEqual(names(world.api(`${API}/labels`)).sort(), ['needs/a look', 'wf:In Review'],
        'the one the repository lacked is created');
      const again = world.api(`${API}/issues/${number}/labels`, '-f', 'labels[]=WF:IN REVIEW');
      assert.equal(names(again).length, 2, 'one it has is not added twice');
      assert.deepEqual(names(world.api('-X', 'DELETE',
        `${API}/issues/${number}/labels/wf:in%20REVIEW`)), ['needs/a look']);
      assert.deepEqual(world.api('-X', 'DELETE',
        `${API}/issues/${number}/labels/needs%2Fa%20look`), []);
    }));

  it('the REST lists\' pages: 30 by default, up to 100', () => withWorld((world) => {
    const number = world.open();
    const all = Array.from({ length: 105 }, (_, index) =>
      `label ${String(index).padStart(3, '0')}`);
    world.talk.labelPull(number, all);
    for (const list of [`${API}/labels`, `${API}/issues/${number}/labels`]) {
      const page = (query: string): Json[] => names(world.api(`${list}${query}`));
      assert.deepEqual(page(''), all.slice(0, 30), list);
      assert.deepEqual(page('?per_page=2&page=3'), all.slice(4, 6), list);
      assert.deepEqual(page('?page=4'), all.slice(90), list);
      assert.deepEqual(page('?per_page=200'), all.slice(0, 100), list);
      assert.deepEqual(page('?per_page=100&page=2'), all.slice(100), list);
      assert.deepEqual(page('?page=9'), [], list);
    }
  }));

  it('a commit\'s pull requests are given in the same pages', () => withWorld((world) => {
    const number = world.open();
    const commit = world.tip('feature/one');
    // One stored as it is, under other numbers: only their count matters here.
    const first = world.forge.readPull(number);
    const all = Array.from({ length: 33 }, (_, index) => number + index);
    for (const each of all.slice(1)) world.forge.writePull({ ...first, number: each });
    const page = (query: string): Json[] =>
      asArray(world.api(`${API}/commits/${commit}/pulls${query}`), query)
        .map((each) => at(each, 'number'));
    assert.deepEqual(page(''), all.slice(0, 30));
    assert.deepEqual(page('?page=2'), all.slice(30));
    assert.deepEqual(page('?per_page=100'), all);
    assert.deepEqual(page('?per_page=2&page=3'), all.slice(4, 6));
    assert.deepEqual(page('?per_page=100&page=2'), []);
  }));

  it('a query\'s parameter it does not serve is refused by name, in every call',
    () => withListener((world) => {
      const number = world.open();
      const head = world.tip('feature/one');
      const { id } = world.talk.addComment(number, { author: LISTENER, body: 'One.' });
      const reads = [`pulls/${number}`, `commits/${head}/pulls`, 'compare/main...feature/one',
        'labels', 'labels/Bug', `issues/${number}/labels`];
      const writes: [string, string[]][] = [
        ['labels', ['-f', 'name=Bug']], [`issues/${number}/labels`, ['-f', 'labels[]=Bug']],
        [`issues/${number}/labels/Bug`, ['-X', 'DELETE']],
        [`issues/${number}/comments`, ['-f', 'body=A reply.']],
        [`issues/comments/${id}`, ['-X', 'PATCH', '-f', 'body=Two.']],
      ];
      const before = world.snapshot();
      const refused = (args: string[]): void => {
        const result = world.gh('api', ...args);
        assert.notEqual(result.status, 0, args.join(' '));
        assert.match(result.stderr, /unsupported:.*\bkittens\b/, args.join(' '));
        assert.equal(result.stdout, '', args.join(' '));
      };
      for (const path of reads) refused([`${API}/${path}?kittens=1`]);
      for (const path of reads) refused(['-X', 'GET', `${API}/${path}`, '-f', 'kittens=1']);
      for (const [path, args] of writes) refused([`${API}/${path}?kittens=1`, ...args]);
      // A page is asked of a list alone.
      const page = world.gh('api', `${API}/pulls/${number}?per_page=2`);
      assert.notEqual(page.status, 0);
      assert.match(page.stderr, /unsupported: the query's per_page/);
      assert.deepEqual(world.snapshot(), before);
    }));

  it('an option or a call it does not serve is refused by name', () => withListener((world) => {
    const number = world.open();
    const cases: [string, string[]][] = [
      ['--paginate', [`${API}/labels`, '--paginate']],
      ['--jq', [`${API}/labels`, '--jq', '.[].name']],
      ['--header', [`${API}/labels`, '--header', 'Accept: text/plain']],
      ['--slurp', [`${API}/labels`, '--slurp']],
      ['PUT', ['--method', 'PUT', `${API}/labels`]],
      ['milestones', [`${API}/milestones`]],
      ['comments', ['-X', 'DELETE', `${API}/issues/comments/${number}`]],
    ];
    const before = world.snapshot();
    for (const [name, args] of cases) {
      const result = world.gh('api', ...args);
      assert.notEqual(result.status, 0, args.join(' '));
      assert.match(result.stderr, /unsupported/i, args.join(' '));
      assert.ok(result.stderr.includes(name), `${args.join(' ')}: ${result.stderr}`);
    }
    assert.deepEqual(world.snapshot(), before);
  }));
});

describe('the fake forge\'s conversation: GraphQL', () => {
  it('aliases, variables with their defaults, inline and named fragments, a named query', () => {
    const { world, reviewed, plain, edited } = shared();
    const query = `query Read($number:Int!,$count:Int=1){${REPO}{
      one:pullRequest(number:$number){...top some:comments(first:$count){nodes{...text}}}
      two:pullRequest(number:$number){__typename number}}}
      fragment top on PullRequest{title ... on PullRequest{state}}
      fragment text on IssueComment{number:databaseId ...{body}}`;
    const nodes = [{ number: plain.id, body: 'A comment.' },
      { number: edited.id, body: 'A reply, edited.' }];
    const expected = (count: number): Json => ({ repository: {
      one: { title: 'A change', state: 'OPEN', some: { nodes: nodes.slice(0, count) } },
      two: { __typename: 'PullRequest', number: reviewed } } });
    assert.deepEqual(world.graphql(query, { number: reviewed }), expected(1));
    assert.deepEqual(world.graphql(query, { number: reviewed, count: 2 }), expected(2));
    assert.deepEqual(world.apiWith({}, ['graphql', '--input', '-'],
      JSON.stringify({ query, variables: { number: reviewed, count: 2 } })),
    { data: expected(2) });
  });

  it('a query of its own words: the repository, the pull request by its node id', () => {
    const { world, reviewed } = shared();
    assert.deepEqual(world.graphql(`{${REPO}{__typename name nameWithOwner owner{login}}}`),
      { repository: { __typename: 'Repository', name: 'example-repo',
        nameWithOwner: 'example-owner/example-repo', owner: { login: 'example-owner' } } });
    const id = text(world.pull(reviewed, 'id'), 'id');
    assert.equal(at(world.node(id, 'PullRequest', 'number'), 'number'), reviewed);
    assert.deepEqual(world.node(id, 'IssueComment', 'body'), { __typename: 'PullRequest', id },
      'a fragment on another type gives nothing');
  });

  it('a thread\'s comment by its node id', () => {
    const { world, open, reviewed } = shared();
    const id = open.comments[0]?.nodeId ?? '';
    assert.deepEqual(world.node(id, 'PullRequestReviewComment',
      'body path line author{login} pullRequest{number}'),
    { __typename: 'PullRequestReviewComment', id, body: 'That line.', path: 'README.md', line: 4,
      author: { login: OTHER.login }, pullRequest: { number: reviewed } });
  });

  it('a thread by its node id', () => {
    const { world, open, reviewed } = shared();
    assert.deepEqual(world.node(open.nodeId, 'PullRequestReviewThread',
      'path line isResolved pullRequest{number} comments(last:1){totalCount nodes{body}}'),
    { __typename: 'PullRequestReviewThread', id: open.nodeId, path: 'README.md', line: 4,
      isResolved: false, pullRequest: { number: reviewed },
      comments: { totalCount: 2, nodes: [{ body: 'An answer to it.' }] } });
  });

  it('a count asked alone needs no first or last', () => {
    const { world, reviewed } = shared();
    const answer = world.api('graphql', '-f',
      `query={${REPO}{pullRequest(number:${reviewed}){comments{totalCount}}}}`);
    sameShape(answer, [recorded('graphql-count.json')], 'count');
    assert.deepEqual(at(answer, 'data.repository.pullRequest'), { comments: { totalCount: 2 } });
  });

  it('a field asked twice: what each asks of it, in one answer', () => {
    const { world, reviewed, plain } = shared();
    const answer = world.graphql(`{${REPO}{pullRequest(number:${reviewed}){number `
      + 'comments(first:1){nodes{body}}}} '
      + `...more ${REPO}{pullRequest(number:${reviewed}){...rest}}} `
      + `fragment more on Query{${REPO}{name}} `
      + 'fragment rest on PullRequest{number comments(first:1){nodes{databaseId author{login}} '
      + 'totalCount} comments(first:1){nodes{author{__typename}}}}');
    assert.deepEqual(answer, { repository: { name: 'example-repo', pullRequest: {
      number: reviewed, comments: { totalCount: 2, nodes: [{ body: 'A comment.',
        databaseId: plain.id, author: { login: MEMBER.login, __typename: 'User' } }] } } } });
  });

  it('one key, the same arguments in another order: no conflict', () => {
    const { world, reviewed, plain, edited } = shared();
    assert.deepEqual(world.pull(reviewed, 'comments(first:9,after:null){nodes{databaseId}} '
      + 'comments(after:null,first:9){totalCount}'),
    { comments: { totalCount: 2, nodes: [{ databaseId: plain.id }, { databaseId: edited.id }] } });
    const other = world.graphqlRun(`{${REPO}{pullRequest(number:${reviewed}){`
      + 'comments(first:9,after:null){totalCount} comments(after:null,first:8){totalCount}}}}');
    assert.equal(other.status, 1);
    assert.match(other.stderr, /Field 'comments' has an argument conflict/, 'another value is one');
  });

  it('the pages: more than a hundred comments, forward and backward', () => withWorld((world) => {
    const number = world.open();
    const ids = Array.from({ length: 205 }, (_, index) =>
      world.talk.addComment(number, { author: MEMBER, body: `Comment ${index}.` }).id);
    const page = (args: string): Json => at(world.pull(number, `comments(${args}){totalCount `
      + 'nodes{databaseId} edges{cursor node{databaseId}} '
      + 'pageInfo{hasNextPage hasPreviousPage startCursor endCursor}}'), 'comments');
    const cursor = (from: Json, name: string): string => JSON.stringify(at(from, name));

    const forward: Json[][] = [];
    let current = page('first:100');
    assert.equal(at(current, 'pageInfo.hasPreviousPage'), false);
    forward.push(numbers(at(current, 'nodes')));
    while (at(current, 'pageInfo.hasNextPage') === true && forward.length < 5) {
      current = page(`first:100,after:${cursor(current, 'pageInfo.endCursor')}`);
      assert.equal(at(current, 'totalCount'), 205);
      forward.push(numbers(at(current, 'nodes')));
    }
    assert.deepEqual(forward, [ids.slice(0, 100), ids.slice(100, 200), ids.slice(200)]);

    const last = page('last:100');
    assert.deepEqual(numbers(at(last, 'nodes')), ids.slice(105), 'the last, oldest first');
    assert.equal(at(last, 'pageInfo.hasPreviousPage'), true);
    assert.equal(at(last, 'pageInfo.hasNextPage'), false);
    const earlier = page(`last:3,before:${cursor(last, 'pageInfo.startCursor')}`);
    assert.deepEqual(numbers(at(earlier, 'nodes')), ids.slice(102, 105));

    const few = page('first:5');
    const edges = asArray(at(few, 'edges'), 'edges');
    assert.deepEqual(edges.map((edge) => at(edge, 'node.databaseId')), ids.slice(0, 5));
    assert.equal(at(edges[0] ?? null, 'cursor'), at(few, 'pageInfo.startCursor'));
    assert.equal(at(edges[4] ?? null, 'cursor'), at(few, 'pageInfo.endCursor'));
    assert.deepEqual(numbers(at(page(`first:2,after:${cursor(edges[2] ?? null, 'cursor')}`),
      'nodes')), ids.slice(3, 5));
  }));

  it('a mutation, a directive and a second operation are refused as unsupported', () => {
    const { world, reviewed, plain } = shared();
    const pull = `{${REPO}{pullRequest(number:${reviewed}){id}}}`;
    const cases: [RegExp, string][] = [
      [/mutation/i, `mutation{deleteIssueComment(input:{id:"${plain.nodeId}"}){clientMutationId}}`],
      [/directive|@include/i,
        `{${REPO}{pullRequest(number:${reviewed}){id title @include(if:true)}}}`],
      [/operation/i, `query A${pull} query B${pull}`],
    ];
    for (const [name, query] of cases) {
      const result = world.graphqlRun(query);
      assert.notEqual(result.status, 0, query);
      assert.match(result.stderr, /unsupported/i, query);
      assert.match(result.stderr, name, query);
    }
  });

  it('a field the fake does not hold is refused, naming it', () => {
    const { world, reviewed } = shared();
    const result = world.graphqlRun(`{${REPO}{pullRequest(number:${reviewed}){`
      + 'comments(first:1){nodes{reactionGroups{content}}}}}}');
    assert.equal(result.status, 1);
    assert.equal(result.stderr,
      'gh: Field \'reactionGroups\' doesn\'t exist on type \'IssueComment\'\n');
    assert.equal(asObject(JSON.parse(result.stdout) as Json, 'the answer')['data'], undefined);
  });
});

describe('the fake forge\'s conversation: what people do on it', () => {
  it('a deleted account\'s comment, review and thread have no author', () => withWorld((world) => {
    const number = world.open();
    const comment = world.talk.addComment(number, { author: null, body: 'Orphan.' });
    const review = world.talk.addReview(number, { author: null, state: 'APPROVED' });
    world.talk.addThread(number, { author: null, path: 'src/one.txt', line: 1, body: 'Orphan.' });
    assert.equal(world.node(comment.nodeId, 'IssueComment', 'author{login}')['author'], null);
    assert.equal(world.node(review.nodeId, 'PullRequestReview', 'author{login}')['author'], null);
    assert.equal(at(world.pull(number, 'reviewThreads(first:1){nodes{comments(first:1){nodes{'
      + 'author{login}}}}}'), 'reviewThreads.nodes.0.comments.nodes.0.author'), null);
  }));

  it('an edit: its time and its editor, on a comment, a review and a thread', () => withWorld(
    (world) => {
      const { talk } = world;
      const number = world.open();
      const comment = talk.addComment(number, { author: MEMBER, body: 'One.',
        createdAt: '2026-01-16T08:00:00Z' });
      const edited = talk.editComment(comment.id, { body: 'Two.', editor: OTHER,
        at: '2026-01-16T08:00:01Z' });
      assert.deepEqual(edited, { ...comment, body: 'Two.', lastEditedAt: '2026-01-16T08:00:01Z',
        editor: OTHER });
      const review = talk.addReview(number, { author: MEMBER, state: 'APPROVED', body: 'One.' });
      talk.editReview(review.id, { body: 'Two.', editor: OTHER });
      const thread = talk.addThread(number, { author: MEMBER, path: 'src/one.txt', line: 1,
        body: 'One.' });
      talk.replyToThread(thread.nodeId, { author: OTHER, body: 'A reply.' });
      talk.editThread(thread.nodeId, { body: 'Two.', editor: OTHER });
      const fields = 'body createdAt lastEditedAt author{login} editor{login}';
      const pull = world.pull(number, `comments(first:9){nodes{${fields}}} `
        + `reviews(first:9){nodes{${fields}}} `
        + `reviewThreads(first:9){nodes{comments(first:9){nodes{${fields}}}}}`);
      const after = { body: 'Two.', createdAt: MERGE_DATE, lastEditedAt: EDIT_DATE,
        author: { login: MEMBER.login }, editor: { login: OTHER.login } };
      assert.deepEqual(at(pull, 'comments.nodes'), [{ ...after, createdAt: '2026-01-16T08:00:00Z',
        lastEditedAt: '2026-01-16T08:00:01Z' }]);
      assert.deepEqual(at(pull, 'reviews.nodes'), [after]);
      assert.deepEqual(at(pull, 'reviewThreads.nodes.0.comments.nodes'), [after,
        { body: 'A reply.', createdAt: MERGE_DATE, lastEditedAt: null,
          author: { login: OTHER.login }, editor: null }], 'the first comment alone is edited');
    }));

  it('a deleted comment is not found, and its number not used again', () => withListener(
    (world) => {
      const number = world.open();
      const gone = world.talk.addComment(number, { author: MEMBER, body: 'Gone.' });
      world.talk.deleteComment(gone.id);
      sameRefusal(world.gh('api', '-X', 'PATCH', `${API}/issues/comments/${gone.id}`, '-f',
        'body=Back.'), refusals('by-hand/write-refusals.json')['comment unknown, updated'],
      'its update');
      const node = world.graphqlRun(`{node(id:"${gone.nodeId}"){id}}`);
      assert.equal(node.status, 1);
      assert.equal(node.stderr,
        `gh: Could not resolve to a node with the global id of '${gone.nodeId}'\n`);
      const next = world.talk.addComment(number, { author: MEMBER, body: 'Next.' });
      assert.notEqual(next.id, gone.id);
      assert.deepEqual(world.pull(number, 'comments(first:9){totalCount nodes{databaseId}}'),
        { comments: { totalCount: 1, nodes: [{ databaseId: next.id }] } });
    }));

  /** Delete the first comment of the pull request's one thread, as its author can on GitHub. */
  const withoutFirst = (world: World, number: number): FakeThread => {
    const stored = world.forge.readPull(number);
    const [thread] = stored.threads ?? [];
    const [first, ...others] = thread?.comments ?? [];
    assert.ok(thread !== undefined && first !== undefined && others.length > 0);
    world.forge.writePull({ ...stored, threads: [{ ...thread,
      comments: [{ ...first, deleted: true }, ...others] }] });
    return thread;
  };
  const threaded = (world: World): number => {
    const number = world.open();
    const { nodeId } = world.talk.addThread(number, { author: MEMBER, path: 'src/one.txt', line: 1,
      body: 'One.' });
    world.talk.replyToThread(nodeId, { author: OTHER, body: 'Two.' });
    world.talk.replyToThread(nodeId, { author: MEMBER, body: 'Three.' });
    return number;
  };

  it('a thread\'s deleted comment is not listed, nor found by its node id', () => withWorld(
    (world) => {
      const number = threaded(world);
      const thread = withoutFirst(world, number);
      assert.deepEqual(world.pull(number,
        'reviewThreads(first:9){totalCount nodes{comments(first:9){totalCount nodes{body}}}}'),
      { reviewThreads: { totalCount: 1, nodes: [{ comments: { totalCount: 2,
        nodes: [{ body: 'Two.' }, { body: 'Three.' }] } }] } });
      const id = thread.comments[0]?.nodeId ?? '';
      const result = world.graphqlRun(`{node(id:"${id}"){id}}`);
      assert.equal(result.status, 1);
      assert.equal(result.stderr,
        `gh: Could not resolve to a node with the global id of '${id}'\n`);
    }));

  it('a pull request\'s count of the comments in its threads', () => withWorld((world) => {
    const number = threaded(world);
    world.talk.addThread(number, { author: OTHER, path: 'README.md', line: 1, body: 'Four.' });
    world.talk.addComment(number, { author: OTHER, body: 'A comment.' });
    const rest = world.api(`${API}/pulls/${number}`);
    assert.equal(at(rest, 'review_comments'), 4);
    assert.equal(at(rest, 'comments'), 1);
  }));

  it('that count is without a deleted one, as GraphQL\'s', () => withWorld((world) => {
    const number = threaded(world);
    withoutFirst(world, number);
    assert.equal(at(world.api(`${API}/pulls/${number}`), 'review_comments'), 2);
  }));

  it('a review keeps its state after a later one, until it is dismissed', () => withWorld(
    (world) => {
      const number = world.open();
      const before = world.tip('feature/one');
      const first = world.talk.addReview(number, { author: MEMBER, state: 'CHANGES_REQUESTED',
        body: 'Not yet.' });
      const [head = ''] = world.push('feature/one', { 'src/more.txt': 'more\n' });
      const second = world.talk.addReview(number, { author: MEMBER, state: 'APPROVED' });
      const older = world.talk.addReview(number, { author: OTHER, state: 'APPROVED',
        commit: before });
      const read = (): Json => at(world.pull(number,
        'reviews(first:9){nodes{databaseId state commit{oid}}}'), 'reviews.nodes');
      const line = (review: FakeReview, state: string, oid: string): Json =>
        ({ databaseId: review.id, state, commit: { oid } });
      assert.deepEqual(read(), [line(first, 'CHANGES_REQUESTED', before),
        line(second, 'APPROVED', head), line(older, 'APPROVED', before)]);
      world.talk.dismissReview(first.id);
      assert.deepEqual(read(), [line(first, 'DISMISSED', before),
        line(second, 'APPROVED', head), line(older, 'APPROVED', before)]);
    }));

  it('a review submitted later than one listed after it; without it, its creation\'s time',
    () => withWorld((world) => {
      const number = world.open();
      const later = '2026-01-15T11:00:00Z';
      const first = world.talk.addReview(number, { author: MEMBER, state: 'APPROVED',
        submittedAt: later });
      const second = world.talk.addReview(number, { author: MEMBER,
        state: 'CHANGES_REQUESTED', body: 'No.' });
      assert.deepEqual(at(world.pull(number,
        'reviews(first:9){nodes{databaseId createdAt submittedAt}}'), 'reviews.nodes'),
      [{ databaseId: first.id, createdAt: MERGE_DATE, submittedAt: later },
        { databaseId: second.id, createdAt: MERGE_DATE, submittedAt: MERGE_DATE }]);
      assert.deepEqual([first, second].map((review) =>
        at(events().reviewEvent(world.forge, review.id), 'review.submitted_at')),
      [later, MERGE_DATE]);
    }));

  it('a comment and a review of the same number are told apart', () => withWorld((world) => {
    const number = world.open();
    const comment = world.talk.addComment(number, { author: MEMBER, body: 'The comment.' });
    const review = world.talk.addReview(number, { author: MEMBER, state: 'COMMENTED',
      body: 'The review.' });
    assert.equal(comment.id, FIRST_ID);
    assert.equal(review.id, FIRST_ID);
    assert.notEqual(comment.nodeId, review.nodeId);
    world.talk.editComment(comment.id, { body: 'The comment, edited.', editor: MEMBER });
    assert.equal(world.node(comment.nodeId, 'IssueComment', 'body')['body'],
      'The comment, edited.');
    assert.equal(world.node(review.nodeId, 'PullRequestReview', 'body')['body'], 'The review.');
  }));

  it('a pull request closed, retargeted, renamed; its head follows its branch', () => withWorld(
    (world) => {
      const number = world.open();
      world.branch('release', { 'src/release.txt': 'release\n' });
      const [head = ''] = world.push('feature/one', { 'src/more.txt': 'more\n' });
      world.talk.retargetPull(number, 'release');
      world.talk.editPull(number, { title: 'Renamed' });
      world.talk.editPull(number, { body: 'Another body.' });
      const fields = 'title body state baseRefName headRefOid';
      const now = { title: 'Renamed', body: 'Another body.', state: 'OPEN',
        baseRefName: 'release', headRefOid: head };
      assert.deepEqual(world.pull(number, fields), now);
      world.talk.closePull(number);
      assert.deepEqual(world.pull(number, fields), { ...now, state: 'CLOSED' });
      const rest = world.api(`${API}/pulls/${number}`);
      assert.equal(at(rest, 'state'), 'closed');
      assert.equal(at(rest, 'merged'), false);
      assert.equal(at(rest, 'base.ref'), 'release');
      assert.equal(at(world.api(`${API}/pulls/${number}`), 'title'), 'Renamed');
    }));

  it('closed after a push: on the new tip, which it keeps', () => withWorld((world) => {
    const number = world.open();
    const first = world.tip('feature/one');
    // No call reads the pull request between the push and its closing.
    const [head = ''] = world.push('feature/one', { 'src/more.txt': 'more\nlines\n' });
    const closed = world.talk.closePull(number);
    assert.deepEqual([closed.state, closed.headRefOid, closed.commits],
      ['CLOSED', head, [first, head]]);
    const [later = ''] = world.push('feature/one', { 'src/later.txt': 'later\n' });
    const rest = world.api(`${API}/pulls/${number}`);
    assert.deepEqual(['state', 'head.sha', 'commits', 'changed_files', 'additions', 'deletions']
      .map((key) => at(rest, key)), ['closed', head, 2, 2, 3, 0]);
    assert.equal(world.pull(number, 'headRefOid')['headRefOid'], head);
    const found = (sha: string): Json[] =>
      asArray(world.api(`${API}/commits/${sha}/pulls`), sha).map((each) => at(each, 'number'));
    assert.deepEqual([found(first), found(head), found(later)], [[number], [number], []]);
  }));

  it('closed by hand once its branch or its base is deleted: on what it had', () => withWorld(
    (world) => {
      for (const [gone, branch] of [['feature/one', 'feature/one'], ['release', 'feature/two']]) {
        assert.ok(gone !== undefined && branch !== undefined);
        if (gone === 'release') world.branch('release', { 'src/release.txt': 'release\n' });
        const number = world.open(branch);
        if (gone === 'release') world.talk.retargetPull(number, 'release');
        const stored = world.forge.readPull(number);
        world.originGit('update-ref', '-d', `refs/heads/${gone}`);
        // No call reads the pull request between the two.
        assert.deepEqual(world.talk.closePull(number), { ...stored, state: 'CLOSED' }, gone);
        assert.deepEqual([stored.headRefOid, stored.commits.length], [
          world.repo.git(['rev-parse', branch]).trim(), 1], gone);
        assert.deepEqual(world.pull(number, 'state headRefOid'),
          { state: 'CLOSED', headRefOid: stored.headRefOid }, gone);
      }
    }));

  it('the same, where a branch under the deleted one\'s name is there', () => withWorld((world) => {
    world.branch('release', { 'src/release.txt': 'release\n' });
    const number = world.open();
    world.talk.retargetPull(number, 'release');
    const stored = world.forge.readPull(number);
    world.originGit('update-ref', '-d', 'refs/heads/release');
    world.originGit('update-ref', 'refs/heads/release/next', 'refs/heads/main');
    assert.deepEqual(world.talk.closePull(number), { ...stored, state: 'CLOSED' });
  }));

  it('its branch deleted, or its base: closed, on the head it had', () => withWorld((world) => {
    const read = (number: number): Json[] => {
      const pull = world.pull(number, 'state headRefOid');
      const [state, headRefOid] = [text(pull, 'state'), text(pull, 'headRefOid')];
      const view = world.gh('pr', 'view', String(number), '--json', 'state,headRefOid');
      assert.equal(view.status, 0, view.stderr);
      assert.deepEqual(JSON.parse(view.stdout), { state, headRefOid }, 'gh pr view');
      assert.equal(at(world.api(`${API}/pulls/${number}`), 'state'), state.toLowerCase());
      return [state, headRefOid];
    };
    const one = world.open();
    const head = world.tip('feature/one');
    assert.deepEqual(read(one), ['OPEN', head]);
    world.branch('release', { 'src/release.txt': 'release\n' });
    const two = world.open('feature/two');
    world.talk.retargetPull(two, 'release');
    const other = world.tip('feature/two');
    world.originGit('update-ref', '-d', 'refs/heads/feature/one');
    assert.deepEqual([read(one), read(two)], [['CLOSED', head], ['OPEN', other]]);
    world.originGit('update-ref', '-d', 'refs/heads/release');
    assert.deepEqual([read(one), read(two)], [['CLOSED', head], ['CLOSED', other]]);
    // The branch pushed again, it stays closed.
    world.repo.git(['push', '--quiet', 'origin', 'feature/one']);
    assert.deepEqual(read(one), ['CLOSED', head]);
    const merge = world.gh('pr', 'merge', String(two), '--merge');
    assert.equal(merge.stderr, `Pull request #${two} is closed\n`);
  }));

  it('a base deleted leaves its branch free for another pull request', () => withWorld((world) => {
    world.branch('release', { 'src/release.txt': 'release\n' });
    const number = world.open();
    world.talk.retargetPull(number, 'release');
    world.originGit('update-ref', '-d', 'refs/heads/release');
    const created = world.gh('pr', 'create', '--base', 'main', '--head', 'feature/one', '--title',
      'Again', '--body-file', 'README.md');
    assert.equal(created.status, 0, created.stderr);
  }));

  it('a fork\'s merged or closed pull request is found by its commit, with its labels',
    () => withWorld((world) => {
      const fork = (branch: string): { number: number; commit: string } => {
        const commit = world.forkCommit(`src/${branch}.txt`);
        const { number } = world.talk.addForkPull({ title: 'A fork\'s change', body: 'Its body.',
          base: 'main', headRepository: FORK, headBranch: branch, commit, author: OTHER });
        world.talk.labelPull(number, ['Bug', branch]);
        return { number, commit };
      };
      const [merged, closed] = [fork('one'), fork('two')];
      const found = (sha: string): Json[] =>
        asArray(world.api(`${API}/commits/${sha}/pulls`), sha).map((each) =>
          [at(each, 'number'), ...names(at(each, 'labels'))]);
      assert.deepEqual([found(merged.commit), found(closed.commit)], [[], []], 'open: neither');
      const merge = world.gh('pr', 'merge', String(merged.number), '--merge');
      assert.equal(merge.status, 0, merge.stderr);
      world.talk.closePull(closed.number);
      assert.deepEqual(found(merged.commit), [[merged.number, 'Bug', 'one']]);
      assert.deepEqual(found(world.tip('main')), [[merged.number, 'Bug', 'one']]);
      assert.deepEqual(found(closed.commit), [[closed.number, 'Bug', 'two']]);
    }));

  it('a fork\'s branch of the same name does not stop gh pr create', () => withWorld((world) => {
    world.talk.addForkPull({ title: 'A fork\'s change', body: 'Its body.', base: 'main',
      headRepository: FORK, headBranch: 'patch', commit: world.forkCommit(), author: OTHER });
    world.branch('patch', { 'src/own.txt': 'own\n' });
    const create = ['pr', 'create', '--base', 'main', '--head', 'patch', '--title', 'Own',
      '--body-file', 'README.md'];
    const created = world.gh(...create);
    assert.equal(created.status, 0, created.stderr);
    assert.match(world.gh(...create).stderr, /already exists/, 'its own does');
  }));

  it('a fork\'s pull request is its stored commit, whatever a branch of its name does',
    () => withWorld((world) => {
      const commit = world.forkCommit();
      const [own = ''] = world.branch('patch', { 'src/own.txt': 'own\n' });
      const pull = world.talk.addForkPull({ title: 'A fork\'s change', body: 'Its body.',
        base: 'main', headRepository: FORK, headBranch: 'patch', commit, author: OTHER });
      const read = (): Json[] => {
        const rest = world.api(`${API}/pulls/${pull.number}`);
        const view = world.gh('pr', 'view', String(pull.number), '--json', 'headRefOid');
        assert.equal(view.status, 0, view.stderr);
        return [at(rest, 'head.sha'), at(world.pull(pull.number, 'headRefOid'), 'headRefOid'),
          at(JSON.parse(view.stdout) as Json, 'headRefOid')];
      };
      assert.deepEqual(read(), [commit, commit, commit]);
      world.push('patch', { 'src/own.txt': 'own, again\n' });
      assert.deepEqual(read(), [commit, commit, commit], 'after a push to the branch here');
      assert.equal(world.originGit('rev-parse', `refs/pull/${pull.number}/head`).trim(), commit);
      for (const each of [commit, own]) {
        assert.deepEqual(world.api(`${API}/commits/${each}/pulls`), [], 'in no answer');
      }
      const merge = world.gh('pr', 'merge', String(pull.number), '--merge');
      assert.equal(merge.status, 0, merge.stderr);
      assert.equal(world.originGit('rev-parse', 'refs/heads/main^2').trim(), commit);
      assert.equal(world.originGit('log', '-1', '--format=%s', 'refs/heads/main').trim(),
        `Merge pull request #${pull.number} from kittiwake-guest/patch`, 'the fork\'s owner');
    }));

  it('a fork\'s commit must be in the repository; a fork since deleted is null', () => withWorld(
    (world) => {
      const pull = { title: 'A fork\'s change', body: 'Its body.', base: 'main',
        headRepository: null, headBranch: 'patch', author: OTHER };
      const commit = world.forkCommit();
      const { number } = world.talk.addForkPull({ ...pull, commit });
      assert.throws(() => world.talk.addForkPull({ ...pull, commit: NO_COMMIT }));
      assert.equal(at(world.api(`${API}/pulls/${number}`), 'head.repo'), null);
      assert.deepEqual(world.pull(number,
        'headRefOid isCrossRepository headRepository{nameWithOwner}'),
      { headRefOid: commit, isCrossRepository: true, headRepository: null });
    }));

  it('a file written before this task has none of the new fields, read as empty', () => withWorld(
    (world) => {
      const [head = ''] = world.branch('feature/old', { 'src/old.txt': 'old\n' });
      const old: FakePull = { number: 4, title: 'An old one', body: '', state: 'OPEN',
        baseRefName: 'main', headRefName: 'feature/old', headRefOid: head,
        url: 'https://github.example/example-owner/example-repo/pull/4', mergeCommit: null,
        mergedAt: null, commits: [head] };
      world.forge.writePull(old);
      const none = { totalCount: 0, nodes: [] };
      assert.deepEqual(world.pull(4, 'isCrossRepository headRepository{nameWithOwner} headRefOid '
        + ['labels', 'comments', 'reviews', 'reviewThreads']
          .map((list) => `${list}(first:9){totalCount nodes{id}}`).join(' ')),
      { isCrossRepository: false, headRepository: { nameWithOwner: 'example-owner/example-repo' },
        headRefOid: head, labels: none, comments: none, reviews: none, reviewThreads: none });
      const rest = world.api(`${API}/pulls/4`);
      assert.deepEqual(at(rest, 'labels'), []);
      assert.equal(at(rest, 'head.repo.full_name'), 'example-owner/example-repo');
      assert.deepEqual(world.api(`${API}/labels`), []);
      assert.deepEqual(readdirSync(world.forge.state), ['4.json'], 'a read writes no other file');
      assert.deepEqual(world.forge.readPull(4), old);
      world.talk.addComment(4, { author: MEMBER, body: 'The first.' });
      assert.equal(at(world.pull(4, 'comments(first:9){totalCount}'), 'comments.totalCount'), 1);
    }));
});

describe('the fake forge\'s conversation: a comparison\'s limits', () => {
  /** What `main...<branch>` answers, and its files by name. */
  const compared = (world: World, branch: string, extra: NodeJS.ProcessEnv = {}):
  { answer: Json; files: JsonObject } => {
    const answer = world.apiWith(extra, [`${API}/compare/main...${branch}`]);
    return { answer, files: Object.fromEntries(asArray(at(answer, 'files'), 'files')
      .map((file) => [text(file, 'filename'), file])) };
  };

  it('more than 250 commits: the first 250, oldest first, and the whole count',
    () => withWorld((world) => {
      const lines = Array.from({ length: 253 }, (_, index) => [
        'commit refs/heads/long',
        `committer Example Person <person@forge.example> ${1768471200 + index} +0000`,
        'data 1', 'x', ...index === 0 ? ['from refs/heads/main^0'] : [],
        'M 100644 inline src/long.txt', `data ${String(index).length}`, String(index), '']);
      execFileSync('git', ['--git-dir', world.origin, 'fast-import', '--quiet'],
        { env: world.repo.env, input: `${lines.flat().join('\n')}\n` });
      const all = world.originGit('rev-list', '--reverse', 'main..long').trim().split('\n');
      assert.equal(all.length, 253);
      const { answer } = compared(world, 'long');
      assert.deepEqual([at(answer, 'ahead_by'), at(answer, 'total_commits')], [253, 253]);
      assert.deepEqual(asArray(at(answer, 'commits'), 'commits').map((each) => at(each, 'sha')),
        all.slice(0, 250));
    }));

  it('a binary file has no patch', () => withWorld((world) => {
    world.branch('feature/binary', { 'src/picture.bin': 'a\0b\n', 'src/words.txt': 'words\n' });
    const { files } = compared(world, 'feature/binary');
    const binary = asObject(files['src/picture.bin'], 'the binary file');
    assert.ok(!('patch' in binary), JSON.stringify(binary['patch']));
    assert.deepEqual([binary['status'], binary['additions'], binary['changes']], ['added', 0, 0]);
    assert.equal(asObject(files['src/words.txt'], 'the other')['patch'], '@@ -0,0 +1 @@\n+words\n');
  }));

  it('the caller\'s git configuration does not change it', () => withWorld((world) => {
    world.branch('feature/one', { 'src/one.txt': 'one\n' });
    const plain = compared(world, 'feature/one');
    assert.equal(asObject(plain.files['src/one.txt'] ?? null, 'the file')['patch'],
      '@@ -0,0 +1 @@\n+one\n');
    // The user's file, a home's own and the variables: each a way in.
    const home = join(world.repo.home, 'home');
    const config = join(home, '.gitconfig');
    mkdirSync(home);
    writeFileSync(config, '[diff]\n\texternal = echo changed\n[color]\n\tui = always\n');
    const ways: NodeJS.ProcessEnv[] = [{ GIT_CONFIG_GLOBAL: config },
      { HOME: home, GIT_CONFIG_GLOBAL: undefined }, { GIT_EXTERNAL_DIFF: 'echo changed' }];
    for (const extra of ways) {
      assert.deepEqual(compared(world, 'feature/one', extra).answer, plain.answer);
    }
  }));
});

describe('the fake forge\'s conversation: calls at the same time', () => {
  /** Whether anything of the calls' lock is there. */
  const lock = (world: World): boolean =>
    readdirSync(world.forge.control).some((name) => name.startsWith('lock'));
  /** The lock as a call holds it: a file with its process id. */
  const holding = (world: World, pid: number): string => {
    const path = join(world.forge.control, 'lock');
    writeFileSync(path, String(pid));
    return path;
  };
  /** The id of a process that has ended: a call killed while it held the lock. */
  const dead = (): number => spawnSync(process.execPath, ['--version']).pid;
  /** Eight comments created at once: all stored, each with its own number, no lock left. */
  const createEight = async (world: World): Promise<void> => {
    const number = world.open();
    world.talk.allowToken('the-listener-token', LISTENER);
    world.token = 'the-listener-token';
    const bodies = Array.from({ length: 8 }, (_, index) => `Reply ${index}.`);
    const runs = await Promise.all(bodies.map((body) =>
      world.start('api', `${API}/issues/${number}/comments`, '-f', `body=${body}`)));
    const ids = runs.map((run) => {
      assert.equal(run.status, 0, run.stderr);
      return at(JSON.parse(run.stdout) as Json, 'id');
    });
    const expected = bodies.map((_, index) => FIRST_ID + index);
    assert.deepEqual([...ids].sort(), expected);
    const stored = world.forge.readPull(number).comments ?? [];
    assert.deepEqual(stored.map(({ body }) => body).sort(), bodies);
    assert.deepEqual(stored.map(({ id }) => id), expected);
    assert.equal(world.talk.calls().length, 8);
    assert.equal(lock(world), false);
  };

  it('eight comments created at once: all stored, each with its own number', async () => {
    const world = new World();
    try {
      await createEight(world);
    } finally {
      world.dispose();
    }
  });

  it('a call killed while it held the lock: the next is served at once', () => withWorld(
    (world) => {
      const number = world.open();
      holding(world, dead());
      const from = Date.now();
      assert.equal(at(world.api(`${API}/pulls/${number}`), 'number'), number);
      assert.ok(Date.now() - from < 15_000, 'well under the wait for a call that runs');
      assert.equal(lock(world), false);
    }));

  it('a killed call\'s lock, eight calls at once: all served, none lost', async () => {
    const world = new World();
    try {
      holding(world, dead());
      const from = Date.now();
      await createEight(world);
      assert.ok(Date.now() - from < 25_000, 'none waited for the killed one');
    } finally {
      world.dispose();
    }
  });

  it('a lock whose holder runs is waited for, never taken over', async () => {
    const world = new World();
    try {
      const number = world.open();
      // This process stands for the call that holds it.
      const path = holding(world, process.pid);
      let ended = false;
      const waiting = world.start('api', `${API}/pulls/${number}`).then((run) => {
        ended = true;
        return run;
      });
      for (let tries = 0; world.talk.calls().length === 0 && tries < 200; tries += 1) {
        await delay(50);
      }
      assert.equal(world.talk.calls().length, 1, 'the call has begun');
      await delay(700);
      assert.equal(ended, false, 'it waits');
      assert.equal(readFileSync(path, 'utf8'), String(process.pid), 'the lock is its holder\'s');
      rmSync(path);
      const run = await waiting;
      assert.equal(run.status, 0, run.stderr);
      assert.equal(lock(world), false);
    } finally {
      world.dispose();
    }
  });

  it('a call that reads another\'s output waits for it before it takes its turn',
    () => withListener((world) => {
      const number = world.open();
      // A pull request's JSON has a `body`, which the second call takes as the comment's.
      const result = spawnSync('sh', ['-c', `gh api '${API}/pulls/${number}' `
        + `| gh api '${API}/issues/${number}/comments' --input -`],
      { cwd: world.repo.dir, env: world.env(), encoding: 'utf8', timeout: 20_000 });
      assert.equal(result.status, 0, result.stderr);
      assert.equal(at(JSON.parse(result.stdout) as Json, 'body'), 'Its body.');
      assert.equal(lock(world), false);
    }));

  it('a refused call leaves no lock', () => withListener((world) => {
    const number = world.open();
    world.talk.fail('comment.create', 'once');
    const refused = [
      ['api', `${API}/issues/${number}/comments`, '-f', 'body=A reply.'],
      ['api', `${API}/issues/${number}/comments`, '-f', 'body='], ['api', `${API}/pulls/999`],
      ['api', `${API}/labels`, '--paginate'], ['api', 'graphql', '-f', 'query={a{'],
      ['pr', 'view', '999', '--json', 'number'], ['pr', 'merge', String(number), '--squash'],
      ['repo', 'list']];
    for (const args of refused) {
      assert.notEqual(world.gh(...args).status, 0, args.join(' '));
      assert.equal(lock(world), false, args.join(' '));
    }
    const other = world.ghWith({ GH_TOKEN: 'another-token' }, ['api', `${API}/labels`]);
    assert.notEqual(other.status, 0);
    assert.equal(lock(world), false, 'a token refused');
  }));
});

describe('the fake forge\'s conversation: the tokens, the log and the failures', () => {
  const file = refusals('read-refusals.json');
  const write = (number: number): string[] =>
    ['api', `${API}/issues/${number}/comments`, '-f', 'body=A reply.'];

  it('with no token named the reads are served, a write is refused as with none',
    () => withWorld((world) => {
      const number = world.open();
      assert.equal(at(world.api(`${API}/pulls/${number}`), 'number'), number);
      assert.equal(world.gh('pr', 'view', String(number), '--json', 'number').status, 0);
      const before = world.snapshot();
      sameRefusal(world.gh(...write(number)), file['no token'], 'a write');
      sameRefusal(world.ghWith({ GITHUB_ACTIONS: 'true' }, write(number)),
        file['no token, in a workflow'], 'a write in a workflow');
      sameRefusal(world.ghWith({ GH_TOKEN: 'another-token' }, write(number)), file['no token'],
        'a write with a token that stands for no account');
      assert.deepEqual(world.snapshot(), before);
    }));

  it('with one named every call needs it, gh pr\'s too', () => withWorld((world) => {
    const number = world.open();
    world.branch('feature/two', { 'src/two.txt': 'two\n' });
    world.talk.allowToken('the-listener-token', LISTENER);
    const calls = [
      ['api', `${API}/pulls/${number}`], ['api', `${API}/labels`],
      ['api', `${API}/commits/main/pulls`], ['api', `${API}/compare/main...feature/one`],
      ['api', 'graphql', '-f', `query={${REPO}{id}}`], write(number),
      ['pr', 'view', String(number), '--json', 'number'],
      ['pr', 'create', '--base', 'main', '--head', 'feature/two', '--title', 'Two', '--body-file',
        'README.md'],
      ['pr', 'merge', String(number), '--merge']];
    const before = world.snapshot();
    for (const args of calls) {
      sameRefusal(world.gh(...args), file['no token'], args.join(' '));
      sameRefusal(world.ghWith({ GITHUB_ACTIONS: 'true' }, args), file['no token, in a workflow'],
        `${args.join(' ')} in a workflow`);
      const refused = world.ghWith({ GH_TOKEN: 'another-token' }, args);
      assert.equal(refused.status, 1, args.join(' '));
      if (args[0] === 'pr') {
        assert.match(refused.stderr, /HTTP 401: Bad credentials/, args.join(' '));
      } else {
        assert.equal(refused.stderr, 'gh: Bad credentials (HTTP 401)\n', args.join(' '));
      }
    }
    assert.deepEqual(world.snapshot(), before);
    world.token = 'the-listener-token';
    for (const args of calls.filter((each) => !each.join(' ').includes('commits/main'))) {
      const result = world.gh(...args);
      assert.equal(result.status, 0, `${args.join(' ')}: ${result.stderr}`);
    }
  }));

  it('GH_TOKEN is read before GITHUB_TOKEN; an empty one is none', () => withWorld((world) => {
    const number = world.open();
    world.talk.allowToken('the-listener-token', LISTENER);
    const read = (env: NodeJS.ProcessEnv): number | null =>
      world.ghWith(env, ['api', `${API}/pulls/${number}`]).status;
    assert.equal(read({ GITHUB_TOKEN: 'the-listener-token' }), 0);
    assert.equal(read({ GH_TOKEN: 'the-listener-token', GITHUB_TOKEN: 'another-token' }), 0);
    assert.equal(read({ GH_TOKEN: 'another-token', GITHUB_TOKEN: 'the-listener-token' }), 1);
    assert.equal(read({ GH_TOKEN: '', GITHUB_TOKEN: 'the-listener-token' }), 0);
    assert.equal(read({ GH_TOKEN: '' }), 4);
  }));

  it('two tokens, two accounts: each write is its own token\'s', () => withWorld((world) => {
    const number = world.open();
    world.talk.allowToken('the-listener-token', LISTENER);
    world.talk.allowToken('the-member-token', MEMBER);
    const created = world.apiWith({ GH_TOKEN: 'the-member-token' }, write(number).slice(1));
    world.apiWith({ GITHUB_TOKEN: 'the-listener-token' }, ['-X', 'PATCH',
      `${API}/issues/comments/${text(created, 'id')}`, '-f', 'body=Changed.']);
    world.token = 'the-member-token';
    assert.deepEqual(world.pull(number, 'comments(first:1){nodes{author{login} editor{login}}}'),
      { comments: { nodes: [{ author: { login: MEMBER.login },
        editor: { login: LISTENER.login } }] } });
  }));

  it('the log: each call\'s arguments and whether a token was there, never its value',
    () => withWorld((world) => {
      const number = world.open();
      assert.deepEqual(world.talk.calls(), []);
      world.talk.allowToken('the-listener-token', LISTENER);
      const view = ['pr', 'view', String(number), '--json', 'number'];
      world.ghWith({}, view);
      world.ghWith({ GITHUB_TOKEN: 'the-listener-token' }, write(number));
      world.ghWith({ GH_TOKEN: 'another-token' }, view);
      assert.deepEqual(world.talk.calls(), [{ args: view, token: false },
        { args: write(number), token: true }, { args: view, token: true }]);
      const files = readdirSync(world.forge.dir, { recursive: true, withFileTypes: true })
        .filter((entry) => entry.isFile()).map((entry) => join(entry.parentPath, entry.name));
      assert.ok(files.length > 2);
      for (const path of files) {
        assert.doesNotMatch(readFileSync(path, 'utf8'), /the-listener-token|another-token/, path);
      }
    }));

  it('each operation made to fail once: a server error, nothing written, then served',
    () => withListener((world) => {
      const number = world.open();
      const head = world.tip('feature/one');
      world.branch('feature/two', { 'src/two.txt': 'two\n' });
      const comment = world.talk.addComment(number, { author: LISTENER, body: 'One.' });
      const label = `${API}/issues/${number}/labels`;
      const calls: Record<Operation, string[]> = {
        'pull.create': ['pr', 'create', '--base', 'main', '--head', 'feature/two', '--title',
          'Two', '--body-file', 'README.md'],
        'pull.view': ['pr', 'view', String(number), '--json', 'number'],
        'pull.read': ['api', `${API}/pulls/${number}`],
        'commit.pulls': ['api', `${API}/commits/${head}/pulls`, '--jq', '.[].number'],
        'compare': ['api', `${API}/compare/main...feature/one`],
        'labels.read': ['api', `${API}/labels`],
        'label.create': ['api', `${API}/labels`, '-f', 'name=Bug', '-f', 'color=c0c0c0'],
        'label.add': ['api', label, '-f', 'labels[]=Bug'],
        'label.remove': ['api', '-X', 'DELETE', `${label}/Bug`],
        'comment.create': write(number),
        'comment.update': ['api', '-X', 'PATCH', `${API}/issues/comments/${comment.id}`, '-f',
          'body=Two.'],
        'graphql': ['api', 'graphql', '-f', `query={${REPO}{id}}`],
        'pull.merge': ['pr', 'merge', String(number), '--merge'],
      };
      for (const [operation, args] of Object.entries(calls) as [Operation, string[]][]) {
        const before = world.snapshot();
        world.talk.fail(operation, 'once');
        const failed = world.gh(...args);
        assert.equal(failed.status, 1, `${operation}: exit`);
        assert.match(failed.stderr, /502/, operation);
        assert.deepEqual(world.snapshot(), before, `${operation}: nothing written`);
        const served = world.gh(...args);
        assert.equal(served.status, 0, `${operation}, again: ${served.stderr}`);
      }
      assert.deepEqual(Object.keys(calls).sort(), [...OPERATIONS].sort());
    }));

  it('an operation made to fail always fails until it is told never; the others are served',
    () => withListener((world) => {
      const number = world.open();
      world.talk.fail('comment.create', 'always');
      const expected = refusals('by-hand/write-refusals.json')['server error'];
      for (const time of ['first', 'second', 'third']) {
        sameRefusal(world.gh(...write(number)), expected, time);
      }
      assert.equal(world.gh('api', `${API}/pulls/${number}`).status, 0);
      world.talk.fail('comment.create', 'never');
      assert.equal(world.gh(...write(number)).status, 0);
    }));
});

describe('the fake forge\'s conversation: a bot\'s login', () => {
  const LOGIN = `${LISTENER.login}[bot]`;
  const isBot = (user: Json, what: string): void => {
    const encoded = `https://api.github.example/users/${LISTENER.login}%5Bbot%5D`;
    assert.deepEqual(['login', 'type', 'id', 'url', 'html_url', 'repos_url'].map((key) =>
      at(user, key)), [LOGIN, 'Bot', LISTENER.id, encoded,
      `https://github.example/apps/${LISTENER.login}`, `${encoded}/repos`], what);
  };

  it('with [bot] in REST, its page under /apps/; without in GraphQL', () => withListener(
    (world) => {
      world.branch('feature/bot', { 'src/bot.txt': 'bot\n' });
      const { number } = world.talk.addPull({ title: 'A change', body: '', base: 'main',
        head: 'feature/bot', author: LISTENER });
      const created = world.api(`${API}/issues/${number}/comments`, '-f', 'body=A reply.');
      sameShape(created, [recorded('comment-bot.json')], 'created');
      isBot(at(created, 'user'), 'the comment\'s');
      const updated = world.api('-X', 'PATCH',
        `${API}/issues/comments/${text(created, 'id')}`, '-f', 'body=Another.');
      isBot(at(updated, 'user'), 'the comment\'s, updated');
      isBot(at(world.api(`${API}/pulls/${number}`), 'user'), 'the pull request\'s');
      isBot(at(world.api(`${API}/commits/${world.tip('feature/bot')}/pulls`), '0.user'),
        'a commit\'s');
      const account = { __typename: 'Bot', login: LISTENER.login,
        url: `https://github.example/apps/${LISTENER.login}` };
      assert.deepEqual(world.pull(number, 'author{__typename login url} comments(first:1){nodes{'
        + 'author{__typename login url} editor{__typename login url}}}'),
      { author: account, comments: { nodes: [{ author: account, editor: account }] } });
    }));

  it('with [bot] in the events', () => withWorld((world) => {
    const { issueCommentEvent, plainIssueCommentEvent, reviewEvent, reviewRunEvent } = events();
    world.branch('feature/bot', { 'src/bot.txt': 'bot\n' });
    const { number } = world.talk.addPull({ title: 'A change', body: '', base: 'main',
      head: 'feature/bot', author: LISTENER });
    const comment = world.talk.addComment(number, { author: LISTENER, body: 'A reply.' });
    const review = world.talk.addReview(number, { author: LISTENER, state: 'COMMENTED',
      body: 'A remark.' });
    const cases: [string, Json, string[]][] = [
      ['a comment', issueCommentEvent(world.forge, comment.id),
        ['comment.user', 'issue.user', 'sender']],
      ['a plain issue\'s', plainIssueCommentEvent(world.forge, { number: 12, author: LISTENER,
        body: 'A reply.' }), ['comment.user', 'sender']],
      ['a review', reviewEvent(world.forge, review.id),
        ['review.user', 'pull_request.user', 'sender']],
      ['its run', reviewRunEvent(world.forge, review.id),
        ['workflow_run.actor', 'workflow_run.triggering_actor', 'sender']],
    ];
    for (const [name, payload, users] of cases) {
      for (const user of users) isBot(at(payload, user), `${name}: ${user}`);
    }
  }));
});

describe('the fake forge\'s events', () => {
  const hand = (name: string): Json => recorded(`by-hand/${name}.json`);
  const people = (payload: Json, path: string, account: FakeAccount): void => {
    assert.equal(at(payload, `${path}.login`), account.login, path);
    assert.equal(at(payload, `${path}.id`), account.id, path);
  };

  it('a comment on a pull request', () => withListener((world) => {
    const { issueCommentEvent } = events();
    const number = world.open();
    world.api(`${API}/labels`, '-f', 'name=Bug', '-f', 'color=c0c0c0', '-f',
      'description=A label.');
    world.talk.labelPull(number, ['Bug']);
    const comment = world.talk.addComment(number, { author: MEMBER, body: 'A question.' });
    const payload = issueCommentEvent(world.forge, comment.id);
    sameShape(payload, [hand('event-issue-comment')], 'event');
    assert.equal(at(payload, 'action'), 'created');
    assert.equal(at(payload, 'issue.number'), number);
    assert.equal(at(payload, 'issue.state'), 'open');
    assert.equal(at(payload, 'issue.title'), 'A change');
    assert.equal(at(payload, 'comment.id'), comment.id);
    assert.equal(at(payload, 'comment.node_id'), comment.nodeId);
    assert.equal(at(payload, 'comment.body'), 'A question.');
    assert.equal(at(payload, 'comment.created_at'), comment.createdAt);
    people(payload, 'comment.user', MEMBER);
    people(payload, 'sender', MEMBER);
    assert.equal(at(payload, 'repository.full_name'), world.forge.repo);
    // Edited after its event: the event keeps the text it was sent with.
    world.talk.editComment(comment.id, { body: 'Another question.', editor: MEMBER });
    assert.equal(at(payload, 'comment.body'), 'A question.');
  }));

  it('a comment on a plain issue: no pull request in it', () => withWorld((world) => {
    const payload = events().plainIssueCommentEvent(world.forge, { number: 12, author: OTHER,
      body: 'A question.' });
    sameShape(payload, [hand('event-issue-comment-plain')], 'event');
    assert.equal(at(payload, 'issue.number'), 12);
    assert.equal(asObject(payload['issue'], 'issue')['pull_request'], undefined);
    assert.equal(at(payload, 'comment.body'), 'A question.');
    people(payload, 'comment.user', OTHER);
  }));

  it('a review submitted', () => withWorld((world) => {
    const { reviewEvent } = events();
    const number = world.open();
    const commit = world.tip('feature/one');
    const review = world.talk.addReview(number, { author: OTHER, state: 'CHANGES_REQUESTED',
      body: 'Not yet.' });
    world.push('feature/one', { 'src/more.txt': 'more\n' });
    const payload = reviewEvent(world.forge, review.id);
    // The file's head is a fork that has no language: any repository may stand there.
    const file = hand('event-review');
    const own = structuredClone(file);
    asObject(at(own, 'pull_request.head'), 'head')['repo'] = at(file, 'pull_request.base.repo');
    pullShape(asObject(payload['pull_request'], 'pull_request'),
      [at(file, 'pull_request'), at(own, 'pull_request')], 'pull_request');
    sameShape({ ...payload, pull_request: {} },
      [{ ...asObject(file, 'the file'), pull_request: {} }], 'event');
    assert.equal(at(payload, 'action'), 'submitted');
    assert.equal(at(payload, 'review.id'), review.id);
    assert.equal(at(payload, 'review.node_id'), review.nodeId);
    assert.equal(at(payload, 'review.state'), 'changes_requested');
    assert.equal(at(payload, 'review.body'), 'Not yet.');
    assert.equal(at(payload, 'review.commit_id'), commit);
    people(payload, 'review.user', OTHER);
    people(payload, 'sender', OTHER);
    assert.equal(at(payload, 'pull_request.number'), number);
    assert.equal(at(payload, 'pull_request.head.sha'), world.tip('feature/one'));
  }));

  it('the count of the pull request\'s comments: those there now', () => withWorld((world) => {
    const number = world.open();
    const [, gone = 0, last = 0] = ['One.', 'Two.', 'Three.'].map((body) =>
      world.talk.addComment(number, { author: MEMBER, body }).id);
    const count = (): Json =>
      at(events().issueCommentEvent(world.forge, last), 'issue.comments');
    assert.equal(count(), 3);
    world.talk.deleteComment(gone);
    assert.equal(count(), 2);
  }));

  it('a review with no text: null in its event, an empty text in GraphQL', () => withWorld(
    (world) => {
      const number = world.open();
      const review = world.talk.addReview(number, { author: OTHER, state: 'APPROVED' });
      assert.equal(at(events().reviewEvent(world.forge, review.id), 'review.body'), null);
      assert.equal(world.node(review.nodeId, 'PullRequestReview', 'body')['body'], '');
    }));

  it('the two workflows\' runs: their values, on a pull request here', () => withWorld((world) => {
    const { reviewRunEvent, gateRunEvent } = events();
    const number = world.open();
    const review = world.talk.addReview(number, { author: OTHER, state: 'APPROVED' });
    const [head = ''] = world.push('feature/one', { 'src/more.txt': 'more\n' });
    const cases = [
      { payload: reviewRunEvent(world.forge, review.id), file: 'event-review-run',
        event: 'pull_request_review' },
      { payload: gateRunEvent(world.forge, number), file: 'event-gate-run',
        event: 'pull_request' },
    ];
    for (const { payload, file, event } of cases) {
      sameShape(payload, [hand(file)], file);
      const run = at(payload, 'workflow_run');
      for (const key of ['name', 'path']) {
        assert.equal(at(run, key), at(hand(file), `workflow_run.${key}`), `${file}: ${key}`);
      }
      assert.deepEqual([at(payload, 'action'), at(run, 'event'), at(run, 'status'),
        at(run, 'conclusion'), at(run, 'head_sha'), at(run, 'head_branch'), at(run, 'run_attempt'),
        at(run, 'head_repository.full_name')],
      ['completed', event, 'completed', 'success', head, 'feature/one', 1, world.forge.repo], file);
    }
    assert.equal(at(cases[0]?.payload ?? null, 'workflow_run.display_title'),
      `review pr=${number} id=${review.id}`);
  }));

  it('the two runs on a closed pull request: the head it kept', () => withWorld((world) => {
    const { reviewRunEvent, gateRunEvent } = events();
    const number = world.open();
    const head = world.tip('feature/one');
    const review = world.talk.addReview(number, { author: OTHER, state: 'APPROVED' });
    world.talk.closePull(number);
    const read = (): Json[] => [reviewRunEvent(world.forge, review.id),
      gateRunEvent(world.forge, number)].map((payload) => at(payload, 'workflow_run.head_sha'));
    world.push('feature/one', { 'src/more.txt': 'more\n' });
    assert.notEqual(world.tip('feature/one'), head);
    assert.deepEqual(read(), [head, head], 'the branch pushed after');
    world.originGit('update-ref', '-d', 'refs/heads/feature/one');
    assert.deepEqual(read(), [head, head], 'the branch deleted');
  }));

  it('a fork\'s: the review\'s run names this repository, the gate\'s the fork', () => withWorld(
    (world) => {
      const { reviewRunEvent, gateRunEvent } = events();
      const commit = world.forkCommit();
      const pull = world.talk.addForkPull({ title: 'A fork\'s change', body: 'Its body.',
        base: 'main', headRepository: FORK, headBranch: 'patch', commit, author: OTHER });
      const review = world.talk.addReview(pull.number, { author: MEMBER, state: 'APPROVED' });
      const read = (payload: Json): Json[] => [at(payload, 'workflow_run.head_sha'),
        at(payload, 'workflow_run.head_branch'),
        at(payload, 'workflow_run.head_repository.full_name')];
      assert.deepEqual(read(reviewRunEvent(world.forge, review.id)),
        [commit, 'patch', world.forge.repo]);
      assert.deepEqual(read(gateRunEvent(world.forge, pull.number)), [commit, 'patch', FORK]);
    }));

  it('the event\'s file and the job\'s environment, with a field the test changed',
    () => withWorld((world) => {
      const { reviewRunEvent, writeEvent } = events();
      const number = world.open();
      const review = world.talk.addReview(number, { author: OTHER, state: 'APPROVED' });
      const payload = reviewRunEvent(world.forge, review.id);
      asObject(payload['workflow_run'], 'workflow_run')['display_title'] = 'review pr=7 id=x';
      const dir = mkdtempSync(join(tmpdir(), 'fake-forge-event-'));
      try {
        for (const attempt of [undefined, 2]) {
          const env = attempt === undefined ? writeEvent(dir, 'workflow_run', payload)
            : writeEvent(dir, 'workflow_run', payload, attempt);
          const { GITHUB_EVENT_PATH: path = '', ...rest } = env;
          assert.deepEqual(rest, { GITHUB_EVENT_NAME: 'workflow_run',
            GITHUB_REPOSITORY: world.forge.repo, GITHUB_RUN_ATTEMPT: String(attempt ?? 1) });
          assert.ok(path.startsWith(dir), path);
          const written = JSON.parse(readFileSync(path, 'utf8')) as Json;
          assert.deepEqual(written, payload);
          assert.equal(at(written, 'workflow_run.run_attempt'), 1, 'the event\'s own attempt');
        }
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    }));
});
