import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { isolatedGitEnv } from './git-repo';
import { REPO_ROOT } from './paths';

// The fake forge (task-127, task-135): a stand-in for the subset of GitHub's CLI the packs
// governance/pull-request-merge and governance/pull-request-conversation use. Its logic is
// tests/support/fake-forge/gh.mjs and the modules beside it; this helper writes a `gh` shim running
// it into a temporary directory and gives a test the environment that puts the shim first on PATH,
// as stub-wingfoil.ts does for WingFoil. It also writes what people do on the forge (comments,
// reviews, a fork's pull request), names the tokens the fake accepts and makes a call fail.

/** A git identity: the author of a merge, standing for the account `gh` is signed in with. */
export interface FakeIdentity {
  name: string;
  email: string;
}

/** An account on the forge. */
export interface FakeAccount {
  /** As GraphQL gives it: a bot's without the `[bot]` REST and the events add. */
  login: string;
  id: number;
  type: 'User' | 'Bot';
}

/** A comment as the fake stores it: a pull request's, or a thread's. */
export interface FakeComment {
  id: number;
  nodeId: string;
  /** null for an account since deleted. */
  author: FakeAccount | null;
  body: string;
  createdAt: string;
  /** null until the text is edited. */
  lastEditedAt: string | null;
  editor: FakeAccount | null;
  deleted: boolean;
}

export interface FakeReview extends FakeComment {
  /** The commit the review was given on. */
  commit: string;
  state: 'APPROVED' | 'CHANGES_REQUESTED' | 'COMMENTED' | 'DISMISSED';
  /** When it was submitted; its creation when absent. */
  submittedAt?: string;
}

export interface FakeThread {
  nodeId: string;
  path: string;
  /** null once the thread is outdated. */
  line: number | null;
  originalLine: number;
  resolved: boolean;
  outdated: boolean;
  comments: FakeComment[];
}

/** One of the repository's labels. */
export interface FakeLabel {
  id: number;
  name: string;
  color: string;
  description: string | null;
}

/** One call of the fake: `token` says whether its environment held one, never which. */
export interface FakeCall {
  args: string[];
  token: boolean;
}

/** The calls a test can make fail with a server error. */
export type FakeOperation = 'pull.create' | 'pull.view' | 'pull.merge' | 'pull.read'
  | 'commit.pulls' | 'compare' | 'labels.read' | 'label.create' | 'label.add' | 'label.remove'
  | 'comment.create' | 'comment.update' | 'graphql';

/** A text written on the forge. */
interface Written {
  author: FakeAccount | null;
  body: string;
  createdAt?: string;
}

/** An edit of one: its editor may be another account. */
interface Edit {
  body: string;
  editor: FakeAccount | null;
  at?: string;
}

/** A pull request as the fake stores it, one JSON file per pull request. */
export interface FakePull {
  number: number;
  title: string;
  body: string;
  state: 'OPEN' | 'MERGED' | 'CLOSED';
  baseRefName: string;
  headRefName: string;
  /** The head branch's tip, read again while the pull request is open. */
  headRefOid: string;
  url: string;
  /** The merge commit's SHA; null until merged. */
  mergeCommit: string | null;
  mergedAt: string | null;
  /** The commits the pull request brought, oldest first: updated while open, fixed at merge. */
  commits: string[];
  /** The account that opened it: the repository's owner when absent, null for one deleted. */
  author?: FakeAccount | null;
  /** `owner/repo` of the head: this repository when absent, null for a fork since deleted. */
  headRepository?: string | null;
  /** The names of its labels. */
  labels?: string[];
  comments?: FakeComment[];
  reviews?: FakeReview[];
  threads?: FakeThread[];
}

export interface FakeForgeOptions {
  /** The git repository the fake writes in: the project's origin, bare or not. */
  repository: string;
  /** The forge's one repository, `<owner>/<repo>`; `example-owner/example-repo` by default. */
  repo?: string;
  /** The merge's author; a fictional developer by default, none with null. */
  author?: FakeIdentity | null;
}

/** The merge commit's committer: GitHub's, no team member's (dl-049 D4). */
export const GITHUB_COMMITTER: FakeIdentity = { name: 'GitHub', email: 'noreply@github.example' };
/** The merge commit's author and committer date, and `mergedAt`, so the fixtures reproduce. */
export const MERGE_DATE = '2026-01-15T10:00:00Z';
/** An edit's date, five minutes after the fake's one date. */
export const EDIT_DATE = '2026-01-15T10:05:00Z';
/** The number before the first comment, the first review and a thread's first comment. */
const FIRST_ID = 3000000000;
export const DEFAULT_AUTHOR: FakeIdentity = {
  name: 'Kittiwake Developer', email: 'developer@kittiwake.example',
};
export const FAKE_GH = join(REPO_ROOT, 'tests', 'support', 'fake-forge', 'gh.mjs');

/**
 * A fake forge in a temporary directory; `dispose` removes it. Its calls wait for each other; what
 * people do, below, is written while no call runs.
 */
export class FakeForge {
  readonly dir: string;
  readonly bin: string;
  readonly state: string;
  /** The tokens, the failures and the log: not the forge's state. */
  readonly control: string;
  readonly repository: string;
  readonly repo: string;
  readonly author: FakeIdentity | null;

  constructor(options: FakeForgeOptions) {
    this.dir = mkdtempSync(join(tmpdir(), 'fake-forge-'));
    this.bin = join(this.dir, 'bin');
    this.state = join(this.dir, 'state');
    mkdirSync(this.bin);
    this.control = join(this.dir, 'control');
    mkdirSync(this.state);
    mkdirSync(this.control);
    this.repository = options.repository;
    this.repo = options.repo ?? 'example-owner/example-repo';
    this.author = options.author === undefined ? DEFAULT_AUTHOR : options.author;
    const shim = join(this.bin, 'gh');
    writeFileSync(shim,
      `#!/bin/sh\nexec ${JSON.stringify(process.execPath)} ${JSON.stringify(FAKE_GH)} "$@"\n`);
    chmodSync(shim, 0o755);
  }

  /** The environment of a command run against the fake: `base` (process.env by default). */
  env(base: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv {
    const env: NodeJS.ProcessEnv = {
      ...base,
      PATH: [this.bin, base['PATH'] ?? ''].join(delimiter),
      GH_REPO: this.repo,
      FAKE_FORGE_NAME: this.repo,
      FAKE_FORGE_STATE: this.state,
      FAKE_FORGE_CONTROL: this.control,
      FAKE_FORGE_REPOSITORY: this.repository,
    };
    if (this.author === null) delete env['FAKE_FORGE_AUTHOR'];
    else env['FAKE_FORGE_AUTHOR'] = `${this.author.name} <${this.author.email}>`;
    return env;
  }

  /** The stored pull request `number`. */
  readPull(number: number): FakePull {
    return JSON.parse(readFileSync(this.file(number), 'utf8')) as FakePull;
  }

  /**
   * Store `pull`, as the fake does: task-128 writes a squash's one-parent merge this way. Whole at
   * once, so that a call another case makes meanwhile reads the one before or this one.
   */
  writePull(pull: FakePull): void {
    const file = this.file(pull.number);
    writeFileSync(`${file}.next`, `${JSON.stringify(pull, null, 2)}\n`);
    renameSync(`${file}.next`, file);
  }

  /** Every stored pull request, by number. */
  pulls(): FakePull[] {
    return readdirSync(this.state).filter((name) => /^\d+\.json$/.test(name))
      .map((name) => Number(name.slice(0, -'.json'.length))).sort((a, b) => a - b)
      .map((number) => this.readPull(number));
  }

  dispose(): void {
    rmSync(this.dir, { recursive: true, force: true });
  }

  // --- what people do on the forge

  addComment(pull: number, written: Written): FakeComment {
    const comment = this.written(written, 'IC', (stored) => stored.comments ?? []);
    this.change(pull, (stored) => ({ ...stored, comments: [...stored.comments ?? [], comment] }));
    return comment;
  }

  editComment(id: number, edit: Edit): FakeComment {
    return this.changeComment(id, (comment) => edited(comment, edit));
  }

  deleteComment(id: number): FakeComment {
    return this.changeComment(id, (comment) => ({ ...comment, deleted: true }));
  }

  /** A review, on the pull request's head unless `commit` says otherwise. */
  addReview(pull: number, written: Omit<Written, 'body'>
    & { state: FakeReview['state']; body?: string; commit?: string; submittedAt?: string }):
  FakeReview {
    const { state, commit, body = '', submittedAt } = written;
    const review = { ...this.written({ ...written, body }, 'PRR', (stored) => stored.reviews ?? []),
      commit: commit ?? this.head(this.readPull(pull)), state,
      ...(submittedAt === undefined ? {} : { submittedAt }) };
    this.change(pull, (stored) => ({ ...stored, reviews: [...stored.reviews ?? [], review] }));
    return review;
  }

  editReview(id: number, edit: Edit): FakeReview {
    return this.changeReview(id, (review) => edited(review, edit));
  }

  dismissReview(id: number): FakeReview {
    return this.changeReview(id, (review) => ({ ...review, state: 'DISMISSED' }));
  }

  /** A thread on a file's line, opened by its first comment. */
  addThread(pull: number, written: Written
    & { path: string; line: number; outdated?: boolean }): FakeThread {
    const { path, line, outdated = false } = written;
    const count = this.pulls().flatMap((stored) => stored.threads ?? []).length;
    const thread = { nodeId: `PRRT_fake${count + 1}`, path, line: outdated ? null : line,
      originalLine: line, resolved: false, outdated, comments: [this.threadComment(written)] };
    this.change(pull, (stored) => ({ ...stored, threads: [...stored.threads ?? [], thread] }));
    return thread;
  }

  replyToThread(nodeId: string, written: Written): FakeThread {
    const reply = this.threadComment(written);
    return this.changeThread(nodeId, (thread) =>
      ({ ...thread, comments: [...thread.comments, reply] }));
  }

  /** Edit the thread's first comment. */
  editThread(nodeId: string, edit: Edit): FakeThread {
    return this.changeThread(nodeId, (thread) => ({ ...thread,
      comments: thread.comments.map((comment, index) =>
        index === 0 ? edited(comment, edit) : comment) }));
  }

  resolveThread(nodeId: string): FakeThread {
    return this.changeThread(nodeId, (thread) => ({ ...thread, resolved: true }));
  }

  /** A pull request whose head is a branch of this repository. */
  addPull(pull: { title: string; body: string; base: string; head: string;
    author?: FakeAccount | null }): FakePull {
    const commit = this.git('rev-parse', '--verify', `refs/heads/${pull.head}^{commit}`);
    return this.open(pull, commit, {});
  }

  /**
   * A fork's pull request: its commit is in this repository, as GitHub keeps it, and no branch of
   * this repository follows it. `headRepository` is null for a fork since deleted.
   */
  addForkPull(pull: { title: string; body: string; base: string; headRepository: string | null;
    headBranch: string; commit: string; author?: FakeAccount | null }): FakePull {
    const commit = this.git('rev-parse', '--verify', `${pull.commit}^{commit}`);
    const stored = this.open({ ...pull, head: pull.headBranch }, commit,
      { headRepository: pull.headRepository });
    this.git('update-ref', `refs/pull/${stored.number}/head`, commit);
    return stored;
  }

  /** Close it on the head its branch has now, which it keeps. */
  closePull(pull: number): FakePull {
    return this.change(pull, (stored) => {
      const closed: FakePull = { ...stored, state: 'CLOSED' };
      // Its branch or its base deleted: closed by that, on what it had.
      const gone = (branch: string): boolean =>
        !this.git('for-each-ref', '--format=%(refname)', `refs/heads/${branch}`).split('\n')
          .includes(`refs/heads/${branch}`);
      if (gone(stored.baseRefName)
        || (stored.headRepository === undefined && gone(stored.headRefName))) return closed;
      const head = this.head(stored);
      return { ...closed, headRefOid: head, commits: this.brought(stored.baseRefName, head) };
    });
  }

  retargetPull(pull: number, base: string): FakePull {
    return this.change(pull, (stored) => ({ ...stored, baseRefName: base,
      commits: this.brought(base, this.head(stored)) }));
  }

  editPull(pull: number, edit: { title?: string; body?: string }): FakePull {
    return this.change(pull, (stored) => ({ ...stored, title: edit.title ?? stored.title,
      body: edit.body ?? stored.body }));
  }

  /** Set the pull request's labels, creating those the repository lacks. */
  labelPull(pull: number, names: string[]): FakePull {
    const labels = this.labels();
    for (const name of names) {
      if (!labels.some((label) => label.name.toLowerCase() === name.toLowerCase())) {
        const id = labels.reduce((last, label) => Math.max(last, label.id), 1000) + 1;
        labels.push({ id, name, color: 'ededed', description: null });
      }
    }
    writeJson(join(this.state, 'labels.json'), labels);
    return this.change(pull, (stored) => ({ ...stored, labels: names }));
  }

  /** The repository's labels. */
  labels(): FakeLabel[] {
    return readJson(join(this.state, 'labels.json'), []);
  }

  // --- how the fake answers

  /**
   * Accept `token`, standing for `account`: from then on a call with no token, or another, is
   * refused. The fake keeps its hash, never the token.
   */
  allowToken(token: string, account: FakeAccount): void {
    const path = join(this.control, 'tokens.json');
    const hash = createHash('sha256').update(token).digest('hex');
    writeJson(path, { ...readJson<Record<string, FakeAccount>>(path, {}), [hash]: account });
  }

  /** Make `operation` fail with a server error, once or at each call; `never` ends it. */
  fail(operation: FakeOperation, when: 'once' | 'always' | 'never'): void {
    const path = join(this.control, 'failures.json');
    const failures = readJson<Partial<Record<FakeOperation, string>>>(path, {});
    if (when === 'never') delete failures[operation];
    else failures[operation] = when;
    writeJson(path, failures);
  }

  /** The calls made so far, oldest first. */
  calls(): FakeCall[] {
    const path = join(this.control, 'calls.jsonl');
    if (!existsSync(path)) return [];
    return readFileSync(path, 'utf8').split('\n').filter(Boolean)
      .map((line) => JSON.parse(line) as FakeCall);
  }

  /** The pull request's head: its branch's tip while open; a fork's is the commit stored. */
  head(pull: FakePull): string {
    if (pull.state !== 'OPEN' || pull.headRepository !== undefined) return pull.headRefOid;
    return this.git('rev-parse', '--verify', `refs/heads/${pull.headRefName}^{commit}`);
  }

  // ---

  private git(...args: string[]): string {
    return execFileSync('git', args, { cwd: this.repository, encoding: 'utf8',
      env: isolatedGitEnv('/dev/null') }).trim();
  }

  private brought(base: string, head: string): string[] {
    return this.git('rev-list', '--reverse', `refs/heads/${base}..${head}`).split('\n')
      .filter(Boolean);
  }

  private open(pull: { title: string; body: string; base: string; head: string;
    author?: FakeAccount | null }, commit: string, extra: Partial<FakePull>): FakePull {
    const number = this.pulls().reduce((last, stored) => Math.max(last, stored.number), 0) + 1;
    const stored: FakePull = { number, title: pull.title, body: pull.body, state: 'OPEN',
      baseRefName: pull.base, headRefName: pull.head, headRefOid: commit,
      url: `https://github.example/${this.repo}/pull/${number}`, mergeCommit: null,
      mergedAt: null, commits: this.brought(pull.base, commit), ...extra,
      ...(pull.author === undefined ? {} : { author: pull.author }) };
    this.writePull(stored);
    return stored;
  }

  private change(number: number, change: (pull: FakePull) => FakePull): FakePull {
    const next = change(this.readPull(number));
    this.writePull(next);
    return next;
  }

  /** Change the one entry `change` answers for, wherever it is stored. */
  private changeFirst<T>(change: (pull: FakePull) => { pull: FakePull; entry: T } | undefined,
    what: string): T {
    for (const stored of this.pulls()) {
      const found = change(stored);
      if (found !== undefined) {
        this.writePull(found.pull);
        return found.entry;
      }
    }
    throw new Error(`the fake forge has no ${what}`);
  }

  private changeComment(id: number, change: (comment: FakeComment) => FakeComment): FakeComment {
    return this.changeFirst((pull) => {
      const comments = pull.comments ?? [];
      const found = replaced(comments, (comment) => comment.id === id, change);
      return found && { pull: { ...pull, comments: found.list }, entry: found.entry };
    }, `comment ${id}`);
  }

  private changeReview(id: number, change: (review: FakeReview) => FakeReview): FakeReview {
    return this.changeFirst((pull) => {
      const found = replaced(pull.reviews ?? [], (review) => review.id === id, change);
      return found && { pull: { ...pull, reviews: found.list }, entry: found.entry };
    }, `review ${id}`);
  }

  private changeThread(nodeId: string, change: (thread: FakeThread) => FakeThread): FakeThread {
    return this.changeFirst((pull) => {
      const found = replaced(pull.threads ?? [], (thread) => thread.nodeId === nodeId, change);
      return found && { pull: { ...pull, threads: found.list }, entry: found.entry };
    }, `thread ${nodeId}`);
  }

  private threadComment(written: Written): FakeComment {
    return this.written(written, 'PRRC',
      (stored) => (stored.threads ?? []).flatMap((thread) => thread.comments));
  }

  /** A new text, numbered after those `among` finds. */
  private written({ author, body, createdAt = MERGE_DATE }: Written, prefix: string,
    among: (pull: FakePull) => FakeComment[]): FakeComment {
    const id = this.pulls().flatMap(among)
      .reduce((last, comment) => Math.max(last, comment.id), FIRST_ID) + 1;
    return { id, nodeId: `${prefix}_fake${id}`, author, body, createdAt, lastEditedAt: null,
      editor: null, deleted: false };
  }

  private file(number: number): string {
    return join(this.state, `${number}.json`);
  }
}

function edited<T extends FakeComment>(comment: T, { body, editor, at = EDIT_DATE }: Edit): T {
  return { ...comment, body, editor, lastEditedAt: at };
}

/** `list` with the entry `is` finds changed, and that entry; undefined when there is none. */
function replaced<T>(list: T[], is: (entry: T) => boolean, change: (entry: T) => T):
{ list: T[]; entry: T } | undefined {
  const before = list.find(is);
  if (before === undefined) return undefined;
  const entry = change(before);
  return { list: list.map((other) => other === before ? entry : other), entry };
}

function readJson<T>(path: string, absent: T): T {
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) as T : absent;
}

function writeJson(path: string, value: unknown): void {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
}
