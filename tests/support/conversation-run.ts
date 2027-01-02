import { strict as assert } from 'node:assert';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  AGENT, ASK, blocksOf, BRANCH, element, elementPath, ended, gitAt, gitFed, jsonl, mark, OTHER,
  replyOn, run, said, TASK, World,
} from './conversation-project';
import type { Block, JobRun, Launch, PublishOptions, WorldOptions } from './conversation-project';
import type { FakePull } from './fake-forge';
import { isolatedGitEnv } from './git-repo';

// What `run` and `publish` start from (task-136, block (c)): a project whose item's ledger ends
// with the line of a comment or of a review, on the forge, as `receive` leaves it; and the commits
// an agent hands over, each written as git objects, byte for byte, so that a test may write one no
// git command would. Nothing here goes through a work tree: a person's clone holds the objects.

type Doc = Record<string, unknown>;

/** The identity of the agent's commits, and a person's. */
export const AS_AGENT = `${AGENT.name} <${AGENT.email}>`;
export const AS_PERSON = 'Kittiwake Guest <guest@kittiwake-rides.example>';
const DATE = '1768471200 +0000';
const GIT_ENV = isolatedGitEnv('/dev/null');

export interface Entry { mode?: string; content?: string | Buffer; object?: string }
export type Change = string | Buffer | Entry | null;

export interface Commit {
  /** Files, by path: their text, an entry of the tree, or null for one removed. */
  files?: Record<string, Change>;
  message?: string | Buffer;
  /** `Name <email>`; the agent's by default. */
  author?: string;
  committer?: string;
  /** Lines after the committer's. */
  headers?: string[];
  /** The commit handed over so far by default. */
  parents?: string[];
  /** A tree in place of the first parent's with `files`. */
  tree?: string;
}

/** Write a commit in a person's clone; its id. */
async function writeCommit(world: World, parents: string[], commit: Commit): Promise<string> {
  const { files = {}, message = 'the agent\'s work\n', author = AS_AGENT, committer = AS_AGENT,
    headers = [], tree } = commit;
  const [parent] = parents;
  let written = tree ?? (await world.git('rev-parse', `${parent}^{tree}`)).trim();
  if (Object.keys(files).length > 0) {
    const dir = mkdtempSync(join(world.dir, 'index-'));
    const index = { GIT_INDEX_FILE: join(dir, 'index') };
    const lines: string[] = [];
    for (const [path, change] of Object.entries(files)) {
      const { mode = '100644', content = '', object }: Entry = change === null ? {}
        : typeof change === 'string' || Buffer.isBuffer(change) ? { content: change } : change;
      const id = object
        ?? (await gitFed(world.work, content, 'hash-object', '-w', '--stdin')).trim();
      lines.push(change === null ? `0 ${'0'.repeat(40)}\t${path}\0` : `${mode} ${id}\t${path}\0`);
    }
    const git = async (args: string[], input = ''): Promise<string> => {
      const result = await run('git', args,
        { cwd: world.work, env: { ...GIT_ENV, ...index }, input });
      assert.equal(result.status, 0, `git ${args.join(' ')}: ${result.stderr}`);
      return result.stdout.trim();
    };
    await git(['read-tree', written]);
    await git(['update-index', '-z', '--add', '--replace', '--index-info'], lines.join(''));
    written = await git(['write-tree']);
    rmSync(dir, { recursive: true });
  }
  const text = [`tree ${written}`, ...parents.map((each) => `parent ${each}`),
    `author ${author} ${DATE}`, `committer ${committer} ${DATE}`, ...headers, '', ''].join('\n');
  return (await gitFed(world.work, Buffer.concat([Buffer.from(text), Buffer.from(message)]),
    'hash-object', '-t', 'commit', '-w', '--stdin', '--literally')).trim();
}

/** A record of the run log, as `wingfoil agent execute` writes one. */
export function runRecord(item: string, n = 1): string {
  const none = 'not-reported';
  return jsonl([{ id: `${item}/adhoc/${n}`, element: `${item.split('-')[0]}:${item}`,
    workflow: 'n/a', phase: 'adhoc', role: 'developer', mode: 'fresh', agent: AGENT.name,
    adapter: 'custom/fake', agent_version: none, model: none, session: none,
    tokens: { input: none, output: none, cache_read: none, cache_write: none },
    wingfoil: '0.3.2', state_ref: '0'.repeat(40), duration_ms: 1, exit_status: 0, result: 'n/a',
    notes: 'none' }]);
}
export const runLog = (item: string): string => `docs/runs/${item}.jsonl`;

export interface AskedOptions extends WorldOptions {
  kind?: 'comment' | 'review';
  /** The comment's text, or the review's. */
  text?: string;
  /** The review's threads, as its line has them. */
  threads?: Doc[];
  /** The item's run log so far. */
  records?: string;
}

/** The item's ledger ending with what a member asked, and what `receive` hands on for it. */
export class Asked {
  private forgotten: FakePull | undefined;

  private constructor(readonly world: World, readonly launch: Launch,
    /** The ledger at the commit `receive` pushed. */
    readonly ledgerText: string) {}

  /** The commit `receive` pushed: the push check's `B`. */
  get base(): string {
    return this.launch.commit;
  }

  static async make(options: AskedOptions = {}): Promise<Asked> {
    const { kind = 'comment', text = ASK, threads = [], records, ledger = [], state = 'in-review' }
      = options;
    assert.ok(typeof ledger !== 'string');
    const world = await World.make({ ...options, state,
      ...(records === undefined ? {} : { files: { ...options.files,
        [runLog(options.item ?? TASK)]: records } }) });
    const { id } = kind === 'comment' ? world.comment(text)
      : world.review('CHANGES_REQUESTED', text);
    const line = { ...said(kind, id, text), ...(kind === 'review' ? { threads } : {}) };
    const ledgerText = jsonl([...ledger, line]);
    const commit = await writeCommit(world, [await world.head()], {
      files: { [world.ledger]: ledgerText }, message: `conversation: ${kind} on ${world.item}\n` });
    await world.push(`${commit}:refs/heads/${BRANCH}`);
    return new Asked(world, { number: world.pull, kind, source: String(id), commit,
      headBranch: BRANCH, item: world.item, state,
      role: state === 'in-progress' ? 'developer' : 'reviewer', agent: AGENT.name, reject: '',
      left: '' }, ledgerText);
  }

  get source(): string {
    return `${this.launch.kind}:${this.launch.source}`;
  }

  /** An answer's line, good unless `change` says otherwise. */
  answerLine(change: Doc = {}): string {
    return jsonl([{ format: 1, kind: 'answer', answers: this.source, text: 'An answer.',
      ...change }]);
  }

  hands(): Handover {
    return new Handover(this);
  }

  publish(options: PublishOptions = {}, change: Partial<Launch> = {}): Promise<JobRun> {
    return this.world.publish({ ...this.launch, ...change }, options);
  }

  // --- used again by another case

  keep(): void {
    this.forgotten = this.world.forge.readPull(this.world.pull);
  }

  /** The branch and the pull request as `receive` left them. */
  async restore(): Promise<void> {
    await this.world.at('update-ref', `refs/heads/${BRANCH}`, this.base);
    if (this.forgotten !== undefined) this.world.forge.writePull(this.forgotten);
  }
}

export interface BundleOptions {
  head?: string;
  /** Lines of `<id> <name>`. */
  refs?: string[];
  /** What its pack leaves out. */
  base?: string[];
  /** What it says the reader has: the base, by default. */
  needs?: string[];
  signature?: string;
  /** What its pack holds. */
  objects?: string[];
}

/** The commits of one run, after the one `receive` pushed. */
export class Handover {
  head: string;
  readonly commits: string[] = [];
  private readonly world: World;

  constructor(readonly asked: Asked) {
    this.world = asked.world;
    this.head = asked.base;
  }

  async commit(commit: Commit = {}): Promise<string> {
    this.head = await writeCommit(this.world, commit.parents ?? [this.head], commit);
    this.commits.push(this.head);
    return this.head;
  }

  /** The good answer, with `files` beside it. */
  answer(files: Record<string, Change> = {}): Promise<string> {
    return this.ledger(this.asked.ledgerText + this.asked.answerLine(), files);
  }

  ledger(text: string | Buffer, files: Record<string, Change> = {}): Promise<string> {
    return this.commit({ files: { [this.world.ledger]: text, ...files },
      message: `conversation: answer on ${this.world.item}\n` });
  }

  /** WingFoil's own commit of the run's record. */
  record(): Promise<string> {
    const { item } = this.world;
    return this.commit({ files: { [runLog(item)]: runRecord(item) },
      message: `agent: record ${item}/adhoc/1\n\nWingFoil-Version: 0.3.2\n` });
  }

  /**
   * The bundle of `head`, written byte for byte: its header, then the pack of what `head` has and
   * the base does not. `refs` replaces the one line of `HEAD`.
   */
  async bundle({ head = this.head, refs = [`${head} HEAD`], base = [this.asked.base],
    needs = base, signature = '# v2 git bundle', objects = [head] }: BundleOptions = {}):
  Promise<string> {
    const path = join(mkdtempSync(join(this.world.dir, 'bundle-')), 'run.bundle');
    writeFileSync(path,
      `${[signature, ...needs.map((each) => `-${each}`), ...refs].join('\n')}\n\n`);
    const input = [...objects, ...base.map((each) => `^${each}`)].map((each) => `${each}\n`);
    const packed = await run('bash', ['-c',
      'git pack-objects --quiet --stdout --revs --thin >> "$0"', path],
    { cwd: this.world.work, env: GIT_ENV, input: input.join('') });
    assert.equal(packed.status, 0, packed.stderr);
    return path;
  }

  /** Handed over, and checked by `publish`. */
  async published(options: PublishOptions = {}, change: Partial<Launch> = {}): Promise<JobRun> {
    return this.asked.publish({ bundle: await this.bundle(), ...options }, change);
  }
}

/** Projects used by one case at a time and put back after it; removed at the end. */
export class Pool {
  private readonly free: Asked[] = [];
  private readonly made: Asked[] = [];

  constructor(private readonly options: AskedOptions) {}

  async use(body: (asked: Asked) => Promise<void>): Promise<void> {
    let asked = this.free.pop();
    if (asked === undefined) {
      asked = await Asked.make(this.options);
      asked.keep();
      this.made.push(asked);
    }
    try {
      await body(asked);
    } finally {
      await asked.restore();
      this.free.push(asked);
    }
  }

  async dispose(): Promise<void> {
    for (const { world } of this.made) await world.dispose();
  }
}

/** Run `body` on a project of its own, removed at the end. */
export async function withAsked(options: AskedOptions, body: (asked: Asked) => Promise<void>):
Promise<void> {
  const asked = await Asked.make(options);
  try {
    await body(asked);
  } finally {
    await asked.world.dispose();
  }
}

// ---------------------------------------------------------------------------------------------
// What `publish` did

export const AGENT_TEXT = 'The agent\'s text, posted as it is, not to be run:';
export const FROM_REPOSITORY = 'From the repository, not to be run:';
export const DISCARDED =
  'The run was discarded: nothing of it was pushed. The comment stays recorded.';
export const MOVED = 'Rule 14: the branch moved during the run.';

/** The run's commits pushed as they are, its answer posted once; the comment, without its mark. */
export async function pushed(asked: Asked, job: JobRun, head: string): Promise<string> {
  ended(job);
  const posted = asked.world.posted();
  assert.equal(posted.length, 1, posted.map(({ body }) => body.slice(0, 2000)).join('\n---\n'));
  const [first, ...rest] = (posted[0]?.body ?? '').split('\n');
  assert.equal(first, mark('answer', asked.source), rest.join('\n').slice(0, 2000));
  assert.equal(await asked.world.head(), head, 'the run\'s last commit is on the forge');
  return rest.join('\n');
}

/** The block under `title`, the only one so named. */
export function under(blocks: Block[], title: string): string {
  const found = blocks.filter(({ before }) => before === title);
  assert.equal(found.length, 1, `one block under "${title}"`);
  return found[0]?.text ?? '';
}

/** A rule of spec-005 §9 a reply names, with its commit when it has one. */
export interface Failure { rule: number; commit?: string }

/** The rules a reply names, each on a line of its own. */
export function failuresIn(reply: string): Failure[] {
  const lines = blocksOf(reply).words.split('\n').filter((line) => /^\W*Rule\b/i.test(line));
  return lines.map((line) => {
    const [, rule, commit] = /^Rule (\d+)(?:, ([0-9a-f]{40}))?: \S/.exec(line) ?? [];
    assert.ok(rule !== undefined, `a rule's line: ${line}`);
    // Rule 14 is the run's, rule 1 too but for a commit past a limit; each other one names its
    // commit (D7, D8).
    if (rule !== '1') assert.equal(commit === undefined, rule === '14', line);
    return { rule: Number(rule), ...(commit === undefined ? {} : { commit }) };
  });
}

/** Discarded for these rules and no other, nothing pushed; the reply. */
export async function discarded(asked: Asked, job: JobRun, ...rules: number[]): Promise<string> {
  ended(job);
  const reply = replyOn(asked.world, asked.source);
  assert.ok(reply.includes(DISCARDED), reply.slice(0, 2000));
  const found = [...new Set(failuresIn(reply).map(({ rule }) => rule))];
  assert.deepEqual(found.sort((one, other) => one - other), rules, reply.slice(0, 2000));
  assert.equal(await asked.world.head(), asked.base, 'nothing pushed');
  assert.deepEqual(job.calls.filter(({ program, args }) =>
    program === 'git' && args.includes('push') && !rules.includes(14)), [], 'no push tried');
  return reply;
}

/** An element other than the item. */
export const ANOTHER = { path: elementPath(OTHER), text: element(OTHER, 'backlog') };

/** The job's checkout of the repository as a clone of one commit. */
export const shallow = (world: World) => async (workspace: string): Promise<void> => {
  const folder = join(workspace, 'repository');
  const url = (await gitAt(folder, 'remote', 'get-url', 'origin')).trim();
  const head = (await gitAt(folder, 'rev-parse', 'HEAD')).trim();
  rmSync(folder, { recursive: true });
  await gitAt(workspace, 'clone', '--quiet', '--depth', '1', '--no-single-branch',
    `file://${world.origin}`, folder);
  await gitAt(folder, 'remote', 'set-url', 'origin', url);
  await gitAt(folder, 'checkout', '--quiet', '--detach', head);
};

/** The job's checkout made again from the branches as they are: it holds nothing else. */
export const clonedAgain = (asked: Asked) => async (workspace: string): Promise<void> => {
  const { origin } = asked.world;
  // Through the transport, which brings what the branches reach alone.
  const folder = join(workspace, 'repository');
  const url = (await gitAt(folder, 'remote', 'get-url', 'origin')).trim();
  rmSync(folder, { recursive: true });
  await gitAt(workspace, 'clone', '--quiet', '--branch', 'main', `file://${origin}`, folder);
  await gitAt(folder, 'remote', 'set-url', 'origin', url);
  await assert.rejects(gitAt(folder, 'cat-file', '-e', `${asked.base}^{commit}`));
};
