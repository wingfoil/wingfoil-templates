import { strict as assert } from 'node:assert';
import { spawn } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import {
  chmodSync, closeSync, copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, openSync,
  readdirSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';

import { parse, stringify } from 'yaml';

import { loadCatalog } from '../../src/catalog';
import { composeDocuments } from '../../src/compose-documents';
import { planOutput, writeOutput } from '../../src/output';
import { loadYamlFile } from '../../src/yaml-load';

import { installFakeAgent } from './fake-agent';
import { FakeForge } from './fake-forge';
import type { FakeAccount, FakeComment, FakeReview } from './fake-forge';
import { gateRunEvent, issueCommentEvent, reviewRunEvent, writeEvent } from './fake-forge-events';
import type { EventPayload } from './fake-forge-events';
import { startRemote } from './fake-remote';
import type { FakeRemote } from './fake-remote';
import { isolatedGitEnv } from './git-repo';
import { FIXTURES, FIXTURE_CATALOG, REPO_ROOT } from './paths';

// The fixture of the conversation's tests (task-136, its Design D1): a project composed once from
// the with-kanban example, copied for each case with its origin, the fake forge, the remote that
// asks for a credential and the two checkouts of a job. A job's step is read from the workflow file
// and run as written there, its programs logged. An item is written at the state a case needs, by a
// commit with a plain message: WingFoil reads the state from the file's own change.

type Doc = Record<string, unknown>;

const PACK_DIR = join(REPO_ROOT, 'packs', 'governance', 'pull-request-conversation');
const WORKFLOWS = join(PACK_DIR, 'extras', 'github', 'workflows');
const SCRIPT = 'scripts/pull-request-conversation.mjs';
const EXAMPLE = 'examples/pull-request-conversation/with-kanban/example.yaml';
/** The pinned WingFoil's own entry. */
export const CLI = join(REPO_ROOT, 'node_modules', 'wingfoil', 'dist', 'cli.js');

/** Cases run at the same time, each with a world of its own. */
export const CONCURRENCY = Math.min(8, availableParallelism());

export const REPOSITORY = 'example-owner/example-repo';
export const SERVER = 'https://github.example';
/** The run each job is of, and its page. */
const RUN_ID = '1001';
export const RUN_LINK = `${SERVER}/${REPOSITORY}/actions/runs/${RUN_ID}`;
/** The integration branch, the default one and the item's. */
export const TRUNK = 'trunk';
export const BRANCH = 'item/first';
export const TASK = 'task-001-first-item';
export const BUG = 'bug-001-first-item';
export const OTHER = 'task-002-second-item';

const user = (login: string, id: number): FakeAccount => ({ login, id, type: 'User' });
export const LISTENER = user('kittiwake-listener', 601);
/** The approver's account, and another member's. */
export const LEAD = user('kittiwake-lead', 501);
export const DEV = user('kittiwake-dev', 502);
/** An account the integration branch's trust file does not name; the default branch's does. */
export const STRANGER = user('kittiwake-stranger', 701);
const EMAILS: Record<string, string> = {
  [LEAD.login]: 'lead@kittiwake-rides.example', [DEV.login]: 'dev@kittiwake-rides.example',
};
/** WingFoil takes no agent's email on a reserved top-level domain. */
export const AGENT = { name: 'Kittiwake Agent', email: 'agent@example.com' };

/** Tokens of this run's own: GitHub's default one, and the listener's account's. */
export const DEFAULT_TOKEN = `fixture-default-${randomBytes(12).toString('hex')}`;
export const FORGE_TOKEN = `fixture-forge-${randomBytes(12).toString('hex')}`;
/** The agent's credential, of this run's own too, and the name the project gives it. */
export const CREDENTIAL = `fixture-agent-${randomBytes(12).toString('hex')}`;
export const CREDENTIAL_NAME = 'FIXTURE_AGENT_KEY';
/** The variable each process `wingfoil agent execute` starts has, the agent's own included. */
export const WITHIN_AGENT = 'FIXTURE_WITHIN_AGENT';

export const member = (account: FakeAccount, more: Doc = {}): Doc =>
  ({ login: account.login, id: account.id, email: EMAILS[account.login], ...more });
export const trust = (...members: Doc[]): Doc => ({ format: 1, members });

export const linkOf = (pull: number, anchor: string): string =>
  `${SERVER}/${REPOSITORY}/pull/${pull}#${anchor}`;
export const sha256 = (text: string): string =>
  createHash('sha256').update(text, 'utf8').digest('hex');

/** A line of the ledger the script writes for a member (spec-005 §7.1). */
export function said(kind: 'comment' | 'review' | 'pause' | 'resume', id: number, text: string,
  author = LEAD): Doc {
  const line = { format: 1, kind, id,
    author: { login: author.login, id: author.id, email: EMAILS[author.login] },
    url: linkOf(1, kind === 'review' ? `pullrequestreview-${id}` : `issuecomment-${id}`),
    time: '2026-01-15T10:00:00Z', text, sha256: sha256(text) };
  return kind === 'review' ? { ...line, threads: [] } : line;
}
export const answered = (answers: string, text = 'An answer.'): Doc =>
  ({ format: 1, kind: 'answer', answers, text });
export const jsonl = (lines: Doc[]): string =>
  lines.map((line) => `${JSON.stringify(line)}\n`).join('');

// ---------------------------------------------------------------------------------------------
// Programs

export interface Run {
  status: number | null;
  stdout: string;
  stderr: string;
}

/** A program run to its end with both its outputs in one file, in the order they were written. */
function runMerged(program: string, args: string[],
  options: { cwd: string; env: NodeJS.ProcessEnv; log: string }): Promise<Run> {
  return new Promise((resolve, reject) => {
    const log = openSync(options.log, 'w');
    const child = spawn(program, args, { cwd: options.cwd, env: options.env, timeout: 120_000,
      stdio: ['ignore', log, log] });
    closeSync(log);
    child.on('error', reject);
    child.on('close', (status) => resolve({ status, stdout: readFileSync(options.log, 'utf8'),
      stderr: '' }));
  });
}

/** A program run to its end without holding the other cases up. */
export function run(program: string, args: string[],
  options: { cwd: string; env: NodeJS.ProcessEnv; input?: string | Buffer }): Promise<Run> {
  return new Promise((resolve, reject) => {
    const child = spawn(program, args, { cwd: options.cwd, env: options.env, timeout: 120_000 });
    const out: Buffer[] = [];
    const err: Buffer[] = [];
    child.stdout.on('data', (chunk: Buffer) => out.push(chunk));
    child.stderr.on('data', (chunk: Buffer) => err.push(chunk));
    child.on('error', reject);
    child.stdin.on('error', () => undefined);
    child.stdin.end(options.input ?? '');
    child.on('close', (status) => resolve({ status, stdout: Buffer.concat(out).toString('utf8'),
      stderr: Buffer.concat(err).toString('utf8') }));
  });
}

/** One program the script, or a program of its own, started. */
export interface Call {
  program: string;
  cwd: string;
  args: string[];
  env: Record<string, string>;
}

const quoted = (path: string): string => `'${path.replaceAll('\'', '\'\\\'\'')}'`;

/** `name` on PATH: what it is started with goes to a file of its own, then `command` runs. */
function wrapper(bin: string, log: string, name: string, command: string): void {
  const file = join(bin, name);
  writeFileSync(file, ['#!/bin/sh',
    `{ printf '%s\\0' ${name} "$PWD" "$#" "$@"; env -0; printf '\\0'; } >> ${quoted(log)}/$$`,
    command, ''].join('\n'));
  chmodSync(file, 0o755);
}

/** A folder with what a step and the wrappers need, and no program the script calls. */
function shellAlone(): string {
  const dir = mkdtempSync(join(scratch, 'shell-'));
  symlinkSync(process.execPath, join(dir, 'node'));
  for (const name of ['bash', 'sh', 'env']) {
    const found = (process.env['PATH'] ?? '').split(delimiter).map((each) => join(each, name))
      .find((each) => existsSync(each));
    assert.ok(found !== undefined, `${name} is on PATH`);
    symlinkSync(found, join(dir, name));
  }
  return dir;
}

function callsIn(log: string): Call[] {
  return readdirSync(log).flatMap((name) => {
    const parts = readFileSync(join(log, name), 'utf8').split('\0');
    const calls: Call[] = [];
    let at = 0;
    while (at < parts.length - 1) {
      const [program = '', cwd = '', count = '0'] = parts.slice(at, at + 3);
      const args = parts.slice(at + 3, at + 3 + Number(count));
      at += 3 + Number(count);
      const env: Record<string, string> = {};
      for (; parts[at] !== ''; at += 1) {
        const [key = '', ...value] = (parts[at] ?? '').split('=');
        env[key] = value.join('=');
      }
      at += 1;
      calls.push({ program, cwd, args, env });
    }
    return calls;
  });
}

// ---------------------------------------------------------------------------------------------
// The composed project, made once

const scratch = mkdtempSync(join(tmpdir(), 'conversation-'));
process.on('exit', () => rmSync(scratch, { recursive: true, force: true }));

/** git with a fixture's configuration alone, as a person of the project. */
const PERSON: NodeJS.ProcessEnv = { ...isolatedGitEnv('/dev/null'),
  GIT_AUTHOR_NAME: 'Kittiwake Developer', GIT_AUTHOR_EMAIL: EMAILS[DEV.login],
  GIT_COMMITTER_NAME: 'Kittiwake Developer', GIT_COMMITTER_EMAIL: EMAILS[DEV.login] };

async function gitIn(cwd: string, args: string[], input?: string | Buffer): Promise<string> {
  const result = await run('git', args,
    { cwd, env: PERSON, ...(input === undefined ? {} : { input }) });
  assert.equal(result.status, 0, `git ${args.join(' ').slice(0, 200)}: ${result.stderr}`);
  return result.stdout;
}

/** An element at a state, as its file says it. */
export function element(id: string, state: string): string {
  const type = id.startsWith('bug-') ? 'bug' : 'task';
  return `---\ntype: ${type}\nformat: 1\ntitle: "An item"\nid: ${id}\nstatus: ${state}\n`
    + `${type === 'task' ? 'release: "n/a — fixture"\n' : ''}---\n\n## Context\n\nAn item.\n`;
}
export const elementPath = (id: string): string =>
  `docs/memory/${id.startsWith('bug-') ? 'bug' : 'task'}/${id}.md`;
export const ledgerPath = (id: string): string => `docs/conversations/${id}.jsonl`;

function write(dir: string, path: string, content: string | Buffer): void {
  mkdirSync(dirname(join(dir, path)), { recursive: true });
  writeFileSync(join(dir, path), content);
}

let template: Promise<string> | undefined;

/** The project on `trunk`, and on `main`, the default branch, whose trust file is another one. */
async function makeTemplate(): Promise<string> {
  const dir = join(scratch, 'template');
  const example = loadYamlFile(join(FIXTURES, EXAMPLE), EXAMPLE).data as
    { packs: string[]; parameters: Record<string, string | number | boolean> };
  const catalog = loadCatalog(FIXTURE_CATALOG);
  const composed = join(scratch, 'composed');
  writeOutput(composed, planOutput(composeDocuments(REPO_ROOT, catalog, example.packs,
    example.parameters), catalog));
  cpSync(composed, dir, { recursive: true });
  installFakeAgent(dir);
  const path = join(dir, '.wingfoil', 'dna.yaml');
  const dna = parse(readFileSync(path, 'utf8')) as { team: { members: Doc[]; agents: Doc[] } };
  dna.team.members.push({ name: 'Kittiwake Developer', email: EMAILS[DEV.login],
    roles: ['developer'] });
  dna.team.agents = dna.team.agents.map((agent) => ({ ...agent, ...AGENT, adapter: 'fake' }));
  writeFileSync(path, stringify(dna));
  mkdirSync(join(dir, 'scripts'));
  copyFileSync(join(PACK_DIR, 'extras', SCRIPT), join(dir, SCRIPT));
  write(dir, '.github/wingfoil-members.json', JSON.stringify(trust(member(LEAD), member(DEV))));
  write(dir, 'src/work.txt', 'The work.\n');
  write(dir, elementPath(TASK), element(TASK, 'backlog'));
  write(dir, elementPath(BUG), element(BUG, 'planned'));
  write(dir, elementPath(OTHER), element(OTHER, 'backlog'));
  await gitIn(dir, ['init', '--quiet', `--initial-branch=${TRUNK}`]);
  await gitIn(dir, ['add', '-A']);
  await gitIn(dir, ['commit', '--quiet', '-m', 'the composed project']);
  await gitIn(dir, ['switch', '--quiet', '--create', 'main']);
  write(dir, '.github/wingfoil-members.json', JSON.stringify(trust({ login: STRANGER.login,
    id: STRANGER.id, email: EMAILS[LEAD.login] })));
  await gitIn(dir, ['commit', '--quiet', '-a', '-m', 'the default branch\'s own trust file']);
  await gitIn(dir, ['switch', '--quiet', TRUNK]);
  return dir;
}

// ---------------------------------------------------------------------------------------------
// A job's step, as the workflow file writes it

interface StepRead { run: string; env: Record<string, string> }

const files = new Map<string, Doc>();

function workflow(name: string): Doc {
  let file = files.get(name);
  if (file === undefined) {
    file = loadYamlFile(join(WORKFLOWS, name), name).data as Doc;
    files.set(name, file);
  }
  return file;
}

/** The step of `job` that runs the script, its expressions filled in from `values`. */
function stepOf(name: string, job: string, values: Record<string, string>): StepRead {
  const jobs = workflow(name)['jobs'] as Record<string, { steps: Doc[] }>;
  const step = jobs[job]?.steps.find((each) =>
    String(each['run']).includes('pull-request-conversation.mjs'));
  assert.ok(step !== undefined, `${name}: ${job} runs the script`);
  const env = Object.entries({ ...step['env'] as Record<string, string> }).map(([key, value]) => {
    const expression = /^\$\{\{\s*(.*?)\s*\}\}$/.exec(value)?.[1];
    if (expression === undefined) return [key, value];
    const filled = values[expression];
    assert.ok(filled !== undefined, `${key}: ${expression}`);
    return [key, filled];
  });
  return { run: step['run'] as string, env: Object.fromEntries(env) as Record<string, string> };
}

/** What `receive` is told to handle, by `filter`'s outputs. */
export interface Heard { number: number; kind: 'comment' | 'review' | 'gate'; source: string }

/** What `receive` hands on: its outputs, beside what it was told to handle. */
export interface Launch extends Heard {
  commit: string;
  headBranch: string;
  item: string;
  state: string;
  role: string;
  agent: string;
  reject: string;
  left: string;
}

/** A job of the workflow, ended. */
export interface JobRun extends Run {
  /** What it wrote for the next jobs; one it did not write is empty, as GitHub gives it. */
  output: (name: string) => string;
  /** The names of those it wrote, an empty one's too, in their order. */
  written: string[];
  calls: Call[];
  /** Its `RUNNER_TEMP`, as it left it. */
  temp: string;
}

export interface WorldOptions {
  item?: string;
  /** The item's state at the head of its branch. */
  state?: string;
  /** Changes of the integration branch before the item's branch leaves it. */
  dna?: (dna: { team: { members: Doc[]; agents: Doc[]; roles: Doc[] }; paths: Doc }) => void;
  memory?: (text: string) => string;
  /** Workflows the project declares beside its own: each one's file, by its name. */
  workflows?: Record<string, string>;
  trust?: Doc | string;
  trunk?: Record<string, string>;
  /** Files of the item's branch, beside the item and its work; null removes one. */
  files?: Record<string, string | null>;
  /** The item's ledger so far. */
  ledger?: Doc[] | string;
  /** Any other change of the item's branch, before the pull request. */
  branch?: (world: World) => Promise<void>;
  title?: string;
  body?: string;
  base?: string;
}

/** A project with one pull request, on the forge and on a remote that asks for a credential. */
export class World {
  readonly dir = mkdtempSync(join(scratch, 'world-'));
  /** A person's clone. */
  readonly work = join(this.dir, 'work');
  readonly origin = join(this.dir, 'origin.git');
  readonly item: string;
  readonly ledger: string;
  /** The pull request's number. */
  pull = 0;
  forge!: FakeForge;
  private remote: FakeRemote | undefined;
  private jobs = 0;

  private constructor(readonly options: WorldOptions) {
    this.item = options.item ?? TASK;
    this.ledger = ledgerPath(this.item);
  }

  static async make(options: WorldOptions = {}): Promise<World> {
    const world = new World(options);
    template ??= makeTemplate();
    cpSync(await template, world.work, { recursive: true });
    await world.build();
    return world;
  }

  private async build(): Promise<void> {
    const { dna, memory, trust: trusted, trunk = {}, files = {}, ledger, branch, workflows = {},
    } = this.options;
    if (dna !== undefined) {
      const path = join(this.work, '.wingfoil', 'dna.yaml');
      const document = parse(readFileSync(path, 'utf8')) as Parameters<typeof dna>[0];
      dna(document);
      writeFileSync(path, stringify(document));
    }
    if (memory !== undefined) {
      const path = join(this.work, '.wingfoil', 'memory.yaml');
      writeFileSync(path, memory(readFileSync(path, 'utf8')));
    }
    const own = { ...trunk, ...this.declared(workflows), ...(trusted === undefined ? {}
      : { '.github/wingfoil-members.json': typeof trusted === 'string' ? trusted
        : JSON.stringify(trusted) }) };
    if (dna !== undefined || memory !== undefined || Object.keys(own).length > 0) {
      await this.commit(own, 'the project\'s own settings');
    }
    await this.git('switch', '--quiet', '--create', BRANCH);
    await this.commit({ [elementPath(this.item)]: element(this.item,
      this.options.state ?? 'in-review'), 'src/work.txt': 'The work.\nMore of it.\n',
    ...(ledger === undefined ? {}
      : { [this.ledger]: typeof ledger === 'string' ? ledger : jsonl(ledger) }), ...files },
    'the item\'s work');
    await branch?.(this);
    await gitIn(this.dir, ['clone', '--quiet', '--bare', this.work, this.origin]);
    await this.git('remote', 'add', 'origin', this.origin);
    this.forge = new FakeForge({ repository: this.origin, repo: REPOSITORY });
    this.forge.allowToken(DEFAULT_TOKEN, { login: 'github-actions', id: 41898282, type: 'Bot' });
    this.forge.allowToken(FORGE_TOKEN, LISTENER);
    this.pull = this.forge.addPull({ title: this.options.title ?? `${this.item}: the first item`,
      body: this.options.body ?? `Implements: ${this.item}\n`, base: this.options.base ?? TRUNK,
      head: BRANCH, author: DEV }).number;
  }

  /** The files that declare `workflows`. */
  private declared(workflows: Record<string, string>): Record<string, string> {
    const names = Object.keys(workflows);
    if (names.length === 0) return {};
    const index = '.wingfoil/workflows.yaml';
    const place = (name: string): string => `workflows/custom/${name}.yaml`;
    return { [index]: readFileSync(join(this.work, index), 'utf8')
      + names.map((name) => `  - ${place(name)}\n`).join(''),
    ...Object.fromEntries(Object.entries(workflows).map(([name, text]) =>
      [`.wingfoil/${place(name)}`, text])) };
  }

  // --- what people do in the repository

  /** WingFoil in the person's clone, on the branch it is on. */
  async wingfoil(...args: string[]): Promise<string> {
    const result = await run(process.execPath, [CLI, ...args], { cwd: this.work, env: PERSON });
    assert.equal(result.status, 0, `wingfoil ${args.join(' ')}: ${result.stderr}`);
    return result.stdout;
  }

  git(...args: string[]): Promise<string> {
    return gitIn(this.work, args);
  }

  /** Commit files on the branch the person's clone is on; null removes one. */
  async commit(files: Record<string, string | null>, message = 'a person\'s change'):
  Promise<string> {
    for (const [path, content] of Object.entries(files)) {
      if (content === null) rmSync(join(this.work, path));
      else write(this.work, path, content);
    }
    await this.git('add', '-A');
    await this.git('commit', '--quiet', '--allow-empty', '-m', message);
    return (await this.git('rev-parse', 'HEAD')).trim();
  }

  async push(...refs: string[]): Promise<void> {
    await this.git('push', '--quiet', '--force', 'origin', ...(refs.length > 0 ? refs : [BRANCH]));
  }

  /** The next `times` pushes find the branch moved by a person. */
  async moveBranch(times: number, when: 'before' | 'during'): Promise<void> {
    await (await this.started()).moveBranch(BRANCH, times, when);
  }

  // --- the origin and the forge, as they are now

  async at(...args: string[]): Promise<string> {
    return gitIn(this.origin, args);
  }

  async head(branch = BRANCH): Promise<string> {
    return (await this.at('rev-parse', `refs/heads/${branch}`)).trim();
  }

  /** The item's ledger at the head on the forge, its lines read. */
  async lines(path = this.ledger): Promise<Doc[]> {
    const text = await this.at('show', `refs/heads/${BRANCH}:${path}`);
    assert.ok(text.endsWith('\n'), 'the ledger\'s last line ends');
    return text.split('\n').slice(0, -1).map((line) => JSON.parse(line) as Doc);
  }

  /** The listener's own comments, oldest first, but for the projection. */
  posted(): FakeComment[] {
    return this.own().filter(({ body }) => !isProjection(body));
  }

  /** Those that start as a projection does, whichever pull request's. */
  projections(): FakeComment[] {
    return this.own().filter(({ body }) => isProjection(body));
  }

  private own(): FakeComment[] {
    return (this.forge.readPull(this.pull).comments ?? [])
      .filter((comment) => comment.author?.id === LISTENER.id && !comment.deleted);
  }

  link(source: string): string {
    const [kind = '', id = ''] = source.split(':');
    return linkOf(this.pull, `${kind === 'review' ? 'pullrequestreview' : 'issuecomment'}-${id}`);
  }

  // --- the jobs

  private async started(): Promise<FakeRemote> {
    this.remote ??= await startRemote({ repository: this.origin, token: FORGE_TOKEN,
      repo: REPOSITORY });
    return this.remote;
  }

  /** A checkout as `actions/checkout` leaves it with the full history: no credential, the tags. */
  private async checkout(path: string, url: string, ref?: string): Promise<void> {
    await gitIn(this.dir, ['clone', '--quiet', '--branch', 'main', this.origin, path]);
    await gitIn(path, ['remote', 'set-url', 'origin', url]);
    if (ref !== undefined) await gitIn(path, ['checkout', '--quiet', '--detach', ref]);
  }

  private async job(step: StepRead, event: NodeJS.ProcessEnv, extra: NodeJS.ProcessEnv,
    { prepare, without, git: instead = '', merged = false }: JobOptions, ref?: string):
  Promise<JobRun> {
    this.jobs += 1;
    const dir = join(this.dir, `job-${this.jobs}`);
    const [workspace, temp, home, bin, log] = ['workspace', 'temp', 'home', 'bin', 'log']
      .map((name) => join(dir, name)) as [string, string, string, string, string];
    for (const each of [workspace, temp, home, bin, log]) mkdirSync(each, { recursive: true });
    const url = `${step.run.trim().endsWith(' filter') ? `${SERVER}/${REPOSITORY}.git`
      : (await this.started()).url}`;
    await this.checkout(join(workspace, 'listener'), url);
    if (!step.run.trim().endsWith(' filter')) {
      await this.checkout(join(workspace, 'repository'), url, ref);
    }
    await prepare?.(workspace, temp);
    const real = process.env['PATH'] ?? '';
    const git = real.split(delimiter).map((each) => join(each, 'git'))
      .find((each) => existsSync(each));
    assert.ok(git !== undefined, 'git is on PATH');
    wrapper(bin, log, 'git', `real=${quoted(git)}\n${instead}\nexec "$real" "$@"`);
    wrapper(bin, log, 'wingfoil',
      `[ "$1 $2" = 'agent execute' ] && export ${WITHIN_AGENT}=yes\n`
      + `exec ${quoted(process.execPath)} ${quoted(CLI)} "$@"`);
    // The forge's own programs are not the script's: they run with the PATH the tests have.
    wrapper(bin, log, 'gh',
      `PATH=${quoted(real)} exec ${quoted(join(this.forge.bin, 'gh'))} "$@"`);
    if (without !== undefined) rmSync(join(bin, without));
    const path = without === undefined ? [bin, dirname(process.execPath), real]
      : [bin, shellAlone()];
    const base = Object.fromEntries(Object.entries(this.forge.env())
      .filter(([key]) => !/^(GIT_|GH_|GITHUB_|CONVERSATION_|WINGFOIL_|HOME$)/.test(key)));
    const output = join(temp, 'output');
    writeFileSync(output, '');
    const env = { ...base, HOME: home, GIT_CONFIG_NOSYSTEM: '1',
      PATH: path.join(delimiter),
      GITHUB_ACTIONS: 'true', GITHUB_OUTPUT: output, GITHUB_SERVER_URL: SERVER,
      GITHUB_RUN_ID: RUN_ID, RUNNER_TEMP: temp, ...event, ...step.env, ...extra };
    const args = ['-e', '-c', step.run];
    const result = merged
      ? await runMerged('bash', args, { cwd: workspace, env, log: join(dir, 'merged') })
      : await run('bash', args, { cwd: workspace, env });
    // Until the block that writes it, the skeleton refuses: no case may take that for its own.
    assert.doesNotMatch(result.stdout + result.stderr, /is not written yet: it refuses/,
      'the subcommand is written');
    const outputs = new Map(readFileSync(output, 'utf8').split('\n').filter(Boolean)
      .map((line) => {
        const at = line.indexOf('=');
        assert.ok(at > 0, `an output of one line: ${line.slice(0, 80)}`);
        return [line.slice(0, at), line.slice(at + 1)] as const;
      }));
    return { ...result, temp, calls: callsIn(log), written: [...outputs.keys()],
      output: (name) => outputs.get(name) ?? '' };
  }

  private event(name: string, payload: EventPayload, attempt: number): NodeJS.ProcessEnv {
    this.jobs += 1;
    return writeEvent(join(this.dir, `event-${this.jobs}`), name, payload, attempt);
  }

  /** `filter`, on an event. */
  filter(name: 'issue_comment' | 'workflow_run', payload: EventPayload,
    options: JobOptions = {}): Promise<JobRun> {
    const { env = {}, attempt = 1 } = options;
    const step = stepOf('pull-request-conversation.yml', 'filter',
      { 'github.token': DEFAULT_TOKEN });
    return this.job(step, this.event(name, payload, attempt),
      { ...workflow('pull-request-conversation.yml')['env'] as Record<string, string>,
        CONVERSATION_LOGIN: LISTENER.login, CONVERSATION_BRANCH: TRUNK, ...env }, options);
  }

  /** `receive`, on the same event, told what `filter` found. */
  receive(name: 'issue_comment' | 'workflow_run', payload: EventPayload, heard: Heard,
    options: JobOptions = {}): Promise<JobRun> {
    const { env = {}, attempt = 1 } = options;
    const step = stepOf('pull-request-conversation-run.yml', 'receive', {
      'inputs.login': LISTENER.login, 'inputs.branch': TRUNK, 'inputs.number': `${heard.number}`,
      'inputs.kind': heard.kind, 'inputs.source': heard.source,
      'secrets.WINGFOIL_FORGE_TOKEN': FORGE_TOKEN });
    return this.job(step, this.event(name, payload, attempt), env, options);
  }

  /** What the jobs after `receive` are given of its outputs and of the listener's inputs. */
  private handed(launch: Launch): Record<string, string> {
    const outputs = { commit: launch.commit, head_branch: launch.headBranch, item: launch.item,
      state: launch.state, role: launch.role, agent: launch.agent, reject: launch.reject,
      left: launch.left };
    return { 'inputs.login': LISTENER.login, 'inputs.branch': TRUNK,
      'inputs.number': `${launch.number}`, 'inputs.kind': launch.kind,
      'inputs.source': launch.source, 'inputs.credential_name': CREDENTIAL_NAME,
      'secrets.WINGFOIL_FORGE_TOKEN': FORGE_TOKEN,
      'secrets.WINGFOIL_AGENT_CREDENTIAL': CREDENTIAL,
      ...Object.fromEntries(Object.entries(outputs).map(([name, value]) =>
        [`needs.receive.outputs.${name}`, value])) };
  }

  /** The caller's event, which GitHub gives the called workflow's jobs too. */
  private called(launch: Launch, attempt: number): NodeJS.ProcessEnv {
    const id = Number(launch.source);
    return launch.kind === 'review'
      ? this.event('workflow_run', reviewRunEvent(this.forge, id), attempt)
      : this.event('issue_comment', issueCommentEvent(this.forge, id), attempt);
  }

  /** `run`, in a checkout of the commit `receive` pushed. */
  run(launch: Launch, options: JobOptions = {}): Promise<JobRun> {
    const step = stepOf('pull-request-conversation-run.yml', 'run', this.handed(launch));
    return this.job(step, this.called(launch, options.attempt ?? 1), options.env ?? {}, options,
      launch.commit);
  }

  /** `publish`, after a `run` that ended with `result`: `bundle` is the artifact's one file. */
  publish(launch: Launch, { bundle, result = 'success', ...options }: PublishOptions = {}):
  Promise<JobRun> {
    const step = stepOf('pull-request-conversation-run.yml', 'publish',
      { ...this.handed(launch), 'needs.run.result': result });
    const prepare = async (workspace: string, temp: string): Promise<void> => {
      if (bundle !== undefined) {
        mkdirSync(join(temp, 'conversation-run'));
        copyFileSync(bundle, join(temp, 'conversation-run', 'run.bundle'));
      }
      await options.prepare?.(workspace, temp);
    };
    return this.job(step, this.called(launch, options.attempt ?? 1), options.env ?? {},
      { ...options, prepare });
  }

  // --- what members write, and the job each starts

  comment(body: string, author = LEAD): FakeComment {
    return this.forge.addComment(this.pull, { author, body });
  }

  /** A review on the head, or on `commit`. */
  review(state: FakeReview['state'], body = '', author = LEAD, commit?: string): FakeReview {
    return this.forge.addReview(this.pull, { author, state, body,
      ...(commit === undefined ? {} : { commit }) });
  }

  filterComment(comment: FakeComment, options?: JobOptions): Promise<JobRun> {
    return this.filter('issue_comment', issueCommentEvent(this.forge, comment.id), options);
  }

  filterReview(review: FakeReview, options?: JobOptions): Promise<JobRun> {
    return this.filter('workflow_run', reviewRunEvent(this.forge, review.id), options);
  }

  onComment(comment: FakeComment, options?: JobOptions, payload?: EventPayload): Promise<JobRun> {
    return this.receive('issue_comment', payload ?? issueCommentEvent(this.forge, comment.id),
      { number: this.pull, kind: 'comment', source: String(comment.id) }, options);
  }

  onReview(review: FakeReview, options?: JobOptions, payload?: EventPayload): Promise<JobRun> {
    return this.receive('workflow_run', payload ?? reviewRunEvent(this.forge, review.id),
      { number: this.pull, kind: 'review', source: String(review.id) }, options);
  }

  /** The merge gate's completion, on the commit its pull request is at. */
  gate(): EventPayload {
    return gateRunEvent(this.forge, this.pull);
  }

  /** `receive`, on the completion of the merge gate at `commit`. */
  async onGate(options?: JobOptions, commit?: string): Promise<JobRun> {
    return this.receive('workflow_run', this.gate(),
      { number: this.pull, kind: 'gate', source: commit ?? await this.head() }, options);
  }

  /** The next push finds the branch moved to `commit`, which the origin already holds. */
  moveOnPush(commit: string): void {
    const hook = join(this.origin, 'hooks', 'pre-receive');
    mkdirSync(dirname(hook), { recursive: true });
    writeFileSync(hook, ['#!/bin/sh', `rm ${quoted(hook)}`, 'unset GIT_QUARANTINE_PATH',
      `git update-ref refs/heads/${BRANCH} ${commit}`, ''].join('\n'));
    chmodSync(hook, 0o755);
  }

  /** From now on the forge refuses every push, as a protected branch's rule does. */
  declinePushes(): void {
    const hook = join(this.origin, 'hooks', 'pre-receive');
    mkdirSync(dirname(hook), { recursive: true });
    writeFileSync(hook, '#!/bin/sh\nexit 1\n');
    chmodSync(hook, 0o755);
  }

  /** From now on each GraphQL answer has its data and `errors` beside it, and `gh` exits 1. */
  answerInPart(errors: Doc[]): void {
    this.aroundForge('const answer = whole();',
      'if (!args.includes("graphql") || answer.status !== 0) return answer;',
      'return { status: 1, stdout: JSON.stringify({ ...JSON.parse(answer.stdout),',
      `  errors: ${JSON.stringify(errors)} }) };`);
  }

  /**
   * From now on `gh` answers with what `lines`, a function's, return: its exit status and what it
   * prints. `args` are its arguments, and `whole()` is the same call made to the true fake.
   */
  aroundForge(...lines: string[]): void {
    const gh = join(this.forge.bin, 'gh');
    renameSync(gh, `${gh}-whole`);
    writeFileSync(gh, `#!${process.execPath}\n${[
      'const { spawnSync } = require("node:child_process");',
      'const { existsSync, readFileSync, writeFileSync } = require("node:fs");',
      'const args = process.argv.slice(2);',
      'const input = args.includes("--input") ? readFileSync(0) : "";',
      `const whole = () => spawnSync(${JSON.stringify(`${gh}-whole`)}, args,`,
      '  { input, stdio: ["pipe", "pipe", "inherit"], maxBuffer: 2 ** 28 });',
      'const { status, stdout } = (() => {', ...lines.map((line) => `  ${line}`), '})();',
      'process.stdout.write(stdout);', 'process.exitCode = status;', ''].join('\n')}`);
    chmodSync(gh, 0o755);
  }

  /**
   * Somebody else makes the first call of `method` on a path that starts so, just before the
   * script does; whether that happened.
   */
  doneJustBefore(method: 'POST' | 'DELETE', path: string): () => boolean {
    const done = join(this.dir, 'done-just-before');
    this.aroundForge(`const done = ${JSON.stringify(done)};`,
      `const isIt = args.includes(${JSON.stringify(method)})`,
      `  && args.some((each) => each.startsWith(${JSON.stringify(path)}));`,
      'if (isIt && !existsSync(done)) writeFileSync(done, String(whole().status));',
      'return whole();');
    return () => existsSync(done) && readFileSync(done, 'utf8') === '0';
  }

  async dispose(): Promise<void> {
    await this.remote?.stop();
    (this.forge as FakeForge | undefined)?.dispose();
    rmSync(this.dir, { recursive: true, force: true });
  }
}

export interface JobOptions {
  /** Variables that replace the step's; one undefined is absent. */
  env?: NodeJS.ProcessEnv;
  attempt?: number;
  /** A change of the checkouts, or of `RUNNER_TEMP`, before the step runs. */
  prepare?: (workspace: string, temp: string) => Promise<void> | void;
  /** A program the job's machine does not have. */
  without?: 'git' | 'gh' | 'wingfoil';
  /**
   * Shell lines `git` starts with on that machine, its arguments in "$@" and the true one in $real:
   * to make one fail, or hang.
   */
  git?: string;
  /** Its two outputs together, as the job's log has them, in `stdout`. */
  merged?: boolean;
}

export interface PublishOptions extends JobOptions {
  bundle?: string;
  result?: string;
}

/** Run `body` on a world of its own, removed at the end. */
export async function withWorld(options: WorldOptions, body: (world: World) => Promise<void>):
Promise<void> {
  const world = await World.make(options);
  try {
    await body(world);
  } finally {
    await world.dispose();
  }
}

/** git in any folder, as a person. */
export const gitAt = (dir: string, ...args: string[]): Promise<string> => gitIn(dir, args);
/** The same, given a text on its input. */
export const gitFed = (dir: string, input: string | Buffer, ...args: string[]):
Promise<string> => gitIn(dir, args, input);

// ---------------------------------------------------------------------------------------------
// What a job did

export const mention = (text: string): string => `@${LISTENER.login} ${text}`;
/** A mention that asks for an answer. */
export const ASK = mention('why this way?');
export const source = (comment: FakeComment): string => `comment:${comment.id}`;

/** The mark a comment of the listener's starts with (spec-005 §6.6). */
export const mark = (kind: string, source: string): string =>
  `<!-- wingfoil-conversation: ${kind} ${source} -->`;

const isProjection = (body: string): boolean =>
  body.startsWith('<!-- wingfoil-conversation: projection ');

/** Its job ended well; what it printed comes with a failure. */
export function ended(job: JobRun, status = 0): void {
  assert.equal(job.status, status, `exit ${job.status}: ${job.stderr}`);
}

/** The one reply posted, on `source`, without its mark. */
export function replyOn(world: World, source: string): string {
  const posted = world.posted();
  assert.equal(posted.length, 1, `one reply: ${posted.map((each) => each.body).join('\n---\n')}`);
  const [first, ...rest] = (posted[0]?.body ?? '').split('\n');
  assert.equal(first, mark('reply', source));
  return rest.join('\n');
}

export interface Block { fence: number; before: string; text: string }

/** The fenced blocks of a comment, as CommonMark closes them, and the text around them. */
export function blocksOf(body: string): { blocks: Block[]; words: string } {
  const blocks: Block[] = [];
  const words: string[] = [];
  let open: { block: Block; lines: string[] } | undefined;
  for (const line of body.split('\n')) {
    const fence = /^(`{3,})([^`]*)$/.exec(line);
    if (open !== undefined) {
      if (fence !== null && fence[2]?.trim() === ''
        && (fence[1] ?? '').length >= open.block.fence) {
        open.block.text = open.lines.join('\n');
        blocks.push(open.block);
        open = undefined;
      } else open.lines.push(line);
    } else if (fence !== null) {
      open = { block: { fence: (fence[1] ?? '').length, text: '',
        before: words.filter((each) => each !== '').at(-1) ?? '' }, lines: [] };
    } else words.push(line);
  }
  assert.equal(open, undefined, 'each block is closed');
  return { blocks, words: words.join('\n') };
}

/** The job launched nothing, and pushed nothing past `head`. */
export async function nothingLaunched(world: World, job: JobRun, head: string): Promise<void> {
  ended(job);
  assert.equal(job.output('launch'), '');
  assert.equal(await world.head(), head, 'nothing pushed');
}

/** Dropped: no reply, no launch, no line, no projection. */
export async function dropped(world: World, job: JobRun, head: string): Promise<void> {
  await nothingLaunched(world, job, head);
  assert.deepEqual([...world.posted(), ...world.projections()], []);
}

/** A fixed reply that holds `text`, and nothing else done. */
export async function refused(world: World, job: JobRun, head: string, source: string,
  text: string): Promise<string> {
  await nothingLaunched(world, job, head);
  const reply = replyOn(world, source);
  assert.ok(reply.includes(text), `${text}\nnot in:\n${reply.slice(0, 2000)}`);
  return reply;
}

/** The run is launched, on a head whose last commit is the script's own. */
export async function launched(world: World, job: JobRun, parent: string, role: string,
  branch = BRANCH): Promise<void> {
  ended(job);
  assert.deepEqual(world.posted().map(({ body }) => body), [], 'the answer is publish\'s to post');
  const head = await world.head(branch);
  assert.equal((await world.at('rev-parse', `${head}^@`)).trim(), parent, 'one parent, the head');
  assert.deepEqual(['launch', 'commit', 'head_branch', 'item', 'role', 'agent']
    .map((name) => job.output(name)), ['true', head, branch, world.item, role, AGENT.name]);
}

/** A comment that must launch nothing and be answered with `text`. */
export async function refusedComment(world: World, text: string, body = ASK, by = LEAD):
Promise<string> {
  const head = await world.head();
  const comment = world.comment(body, by);
  return refused(world, await world.onComment(comment), head, source(comment), text);
}

/** Linux refuses one argument or variable of 128 KiB; none may come near it. */
export function nothingLong(job: JobRun): void {
  for (const { program, args, env } of job.calls) {
    for (const each of [...args, ...Object.entries(env).map((entry) => entry.join('='))]) {
      assert.ok(Buffer.byteLength(each) < 100_100, `${program}: ${each.slice(0, 80)}`);
    }
  }
}

/** Every file under `dir` whose content holds `text`. */
export function filesWith(dir: string, text: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile()).map((entry) => join(entry.parentPath, entry.name))
    .filter((path) => readFileSync(path).includes(text));
}
