import { strict as assert } from 'node:assert';
import {
  copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { parse, stringify } from 'yaml';
import { loadCatalog } from '../../src/catalog';
import { composeDocuments } from '../../src/compose-documents';
import { planOutput, writeOutput } from '../../src/output';
import { loadYamlFile } from '../../src/yaml-load';
import {
  CREDENTIAL, CREDENTIAL_NAME, DEFAULT_TOKEN, FORGE_TOKEN, REPOSITORY, SERVER, callsIn, mark, run,
  wrapper, type Call, type Run,
} from './conversation-project';
import { fakeAgentEnv, installFakeAgent, type FakeAgentOptions } from './fake-agent';
import {
  FakeForge, type FakeAccount, type FakeComment, type FakePull, type FakeReview,
} from './fake-forge';
import {
  gateRunEvent, issueCommentEvent, reviewRunEvent, writeEvent, type EventPayload,
} from './fake-forge-events';
import { startRemote, type FakeRemote } from './fake-remote';
import { isolatedGitEnv } from './git-repo';
import { FIXTURES, FIXTURE_CATALOG, REPO_ROOT } from './paths';

// The whole project of the end-to-end script (task-139): an example composed, the two packs' files
// at the targets their READMEs give, on the integration branch and on the default one; a clone for
// each person; the fake forge, its remote and the fake agent. An event runs the listener's jobs as
// the files on the default branch write them: their order, conditions, environment and secrets.

type Doc = Record<string, unknown>;

/** The WingFoil under test: the pinned one, or the entry (`dist/cli.js`) this variable names. */
export const E2E_CLI = process.env['E2E_WINGFOIL_CLI']
  || join(REPO_ROOT, 'node_modules', 'wingfoil', 'dist', 'cli.js');

/** The default branch of each project; `base-only` integrates on it too. */
export const DEFAULT_BRANCH = 'main';
export const LISTENER: FakeAccount = { login: 'fixture-listener', id: 601, type: 'User' };

const MERGE = join(REPO_ROOT, 'packs', 'governance', 'pull-request-merge', 'extras');
const TALK = join(REPO_ROOT, 'packs', 'governance', 'pull-request-conversation', 'extras');
const WORKFLOWS = '.github/workflows';
const GATE_FILE = `${WORKFLOWS}/pull-request-gate.yml`;
const LISTENER_FILE = `${WORKFLOWS}/pull-request-conversation.yml`;
const RUN_FILE = `${WORKFLOWS}/pull-request-conversation-run.yml`;
const TRUST_FILE = '.github/wingfoil-members.json';
/** The extras and their targets, as the two READMEs' install steps give them. */
export const EXTRAS: readonly (readonly [string, string])[] = [
  [join(MERGE, 'github/workflows/pull-request-gate.yml'), GATE_FILE],
  [join(MERGE, 'scripts/pull-request-gate.mjs'), 'scripts/pull-request-gate.mjs'],
  [join(MERGE, 'github/pull_request_template.md'), '.github/pull_request_template.md'],
  [join(TALK, 'github/workflows/pull-request-conversation-review.yml'),
    `${WORKFLOWS}/pull-request-conversation-review.yml`],
  [join(TALK, 'github/workflows/pull-request-conversation.yml'), LISTENER_FILE],
  [join(TALK, 'github/workflows/pull-request-conversation-run.yml'), RUN_FILE],
  [join(TALK, 'scripts/pull-request-conversation.mjs'), 'scripts/pull-request-conversation.mjs'],
  [join(TALK, 'github/wingfoil-members.json'), TRUST_FILE],
];

/** A person of the project: a git identity and an account on the forge. */
export interface Person { name: string; email: string; account: FakeAccount }

/** An item's type with its approved and closed states, its main and that main's sub. */
export interface Kind {
  type: 'task' | 'bug'; approved: string; closed: string; loop: string; sub: string;
}
export const TASKS: Kind = { type: 'task', approved: 'approved', closed: 'done',
  loop: 'pull-request-loop', sub: 'pull-request-integration' };
export const BUGS: Kind = { type: 'bug', approved: 'resolved', closed: 'closed',
  loop: 'pull-request-bug-loop', sub: 'pull-request-bug-integration' };

export interface Item {
  kind: Kind; id: string; title: string; branch: string;
  /** The element's path, and the ledger's and the run log's. */
  path: string; ledger: string; runLog: string;
  /** Its pull request's number, 0 before `open`. */
  pull: number;
}

/** A job of the listener's, ended. */
export interface Job extends Run { outputs: Record<string, string>; calls: Call[] }
/** What one event started; a job its condition left out is absent. */
export interface Handled { filter: Job; receive?: Job; run?: Job; publish?: Job }

/** The readings compared at a merge commit, its own SHA written `<merge>`. */
export interface Readings { history: unknown; state: unknown; status: unknown; next: unknown }

const write = (dir: string, path: string, content: string): void => {
  mkdirSync(dirname(join(dir, path)), { recursive: true });
  writeFileSync(join(dir, path), content);
};

/** `text` with `from`, which it must hold, replaced everywhere. */
function replaced(text: string, from: string, to: string): string {
  assert.ok(text.includes(from), `the file holds: ${from}`);
  return text.replaceAll(from, to);
}

/** A person's clone of the repository. */
export class Clone {
  private readonly env: NodeJS.ProcessEnv;

  constructor(readonly dir: string, readonly who: Person, bin: string) {
    this.env = { ...isolatedGitEnv('/dev/null'),
      PATH: [bin, dirname(process.execPath), process.env['PATH'] ?? ''].join(delimiter),
      GIT_AUTHOR_NAME: who.name, GIT_AUTHOR_EMAIL: who.email,
      GIT_COMMITTER_NAME: who.name, GIT_COMMITTER_EMAIL: who.email };
  }

  /** A program that may refuse. */
  attempt(program: string, args: string[], env: NodeJS.ProcessEnv = {}): Promise<Run> {
    return run(program, args, { cwd: this.dir, env: { ...this.env, ...env } });
  }

  private async must(program: string, args: string[]): Promise<string> {
    const { status, stdout, stderr } = await this.attempt(program, args);
    assert.equal(status, 0, `${this.who.name}: ${program} ${args.join(' ')}: ${stderr}${stdout}`);
    return stdout;
  }

  git(...args: string[]): Promise<string> {
    return this.must('git', args);
  }

  wingfoil(...args: string[]): Promise<string> {
    return this.must('wingfoil', args);
  }

  /** A command a comment gives, run as its reader runs it: in a shell, in this clone. */
  shell(command: string): Promise<Run> {
    return this.attempt('bash', ['-c', command]);
  }

  async head(): Promise<string> {
    return (await this.git('rev-parse', 'HEAD')).trim();
  }

  /** The branch as the forge has it, what this clone had of it dropped. */
  async take(branch: string): Promise<string> {
    await this.git('fetch', '--quiet', '--prune', 'origin');
    await this.git('switch', '--quiet', '--force-create', branch, `origin/${branch}`);
    return this.head();
  }

  async commit(files: Record<string, string>, message: string): Promise<string> {
    for (const [path, content] of Object.entries(files)) write(this.dir, path, content);
    await this.git('add', '-A');
    await this.git('commit', '--quiet', '-m', message);
    return this.head();
  }

  /** Push the current branch; refused, it throws. */
  async push(...options: string[]): Promise<void> {
    await this.git('push', '--quiet', ...options, 'origin', 'HEAD');
  }
}

/** An expression's value, from the contexts a workflow file reads. */
type Values = Record<string, string>;

const filled = (text: string, values: Values): string =>
  text.replace(/\$\{\{\s*(.*?)\s*\}\}/g, (_, name: string) => {
    const value = values[name];
    assert.ok(value !== undefined, `the expression ${name} has a value`);
    return value;
  });

/** A job's `if`, of the forms the listener's files use: terms joined by `&&`. */
function holds(condition: string, values: Values): boolean {
  return condition.split('&&').map((term) => term.trim()).every((term) => {
    if (term === 'always()') return true;
    const [, name = '', operator, , text, number] =
      /^([\w.]+) (==|!=) ('([^']*)'|(\d+))$/.exec(term) ?? [];
    const value = values[name];
    assert.ok(operator !== undefined && value !== undefined, `a condition it reads: ${term}`);
    return (value === (text ?? number)) === (operator === '==');
  });
}

interface JobRead {
  if?: string; needs?: string | string[]; environment?: string; outputs?: Record<string, string>;
  with?: Record<string, string>; secrets?: Record<string, string>; steps: Doc[];
}

const prefixed = (prefix: string, values: Record<string, string>): Values =>
  Object.fromEntries(Object.entries(values).map(([key, value]) => [`${prefix}${key}`, value]));

/** How a job ended, for those that need it. */
interface Ended { result: 'success' | 'failure' | 'skipped'; outputs: Record<string, string> }

/** What a job reads of those it needs, and of no other. */
function needed(read: JobRead, ended: Record<string, Ended>): Values {
  const values: Values = {};
  for (const name of [read.needs ?? []].flat()) {
    const job = ended[name];
    assert.ok(job !== undefined, `a job it needs, ended: ${name}`);
    values[`needs.${name}.result`] = job.result;
    Object.assign(values, prefixed(`needs.${name}.outputs.`, job.outputs));
  }
  return values;
}

/** Whether a job starts: without `always()`, only when each job it needs succeeded. */
function starts(read: JobRead, ended: Record<string, Ended>, values: Values): boolean {
  // The condition first, so that one the helper does not know is never passed over.
  const met = holds(read.if ?? 'always()', { ...values, ...needed(read, ended) });
  return met && (/\balways\(\)/.test(read.if ?? '')
    || [read.needs ?? []].flat().every((name) => ended[name]?.result === 'success'));
}

export class Project {
  readonly dir: string;
  readonly origin: string;
  readonly integration: string;
  readonly software: boolean;
  readonly agent: { name: string; email: string };
  /** The approver, and a member who works on the items. */
  readonly lead: Person;
  readonly dev: Person;
  /** Their clones, and one that merges by hand what the forge merged. */
  readonly leads!: Clone;
  readonly devs!: Clone;
  readonly local!: Clone;
  forge!: FakeForge;
  private remote!: FakeRemote;
  private readonly bin: string;
  private readonly instances = new Map<string, string>();
  private readonly packs: string[];
  private readonly parameters: Record<string, string | number | boolean>;
  private count = 0;

  private constructor(readonly example: string) {
    const path = `examples/pull-request-conversation/${example}/example.yaml`;
    const data = loadYamlFile(join(FIXTURES, path), path).data as
      { packs: string[]; parameters: Record<string, string | number | boolean> };
    this.packs = data.packs;
    this.parameters = data.parameters;
    this.integration = String(data.parameters['integration_branch'] ?? 'main');
    this.software = data.packs.some((pack) => pack.startsWith('software@'));
    this.agent = { name: String(data.parameters['agent_name']), email: 'agent@example.com' };
    const email = String(data.parameters['approver_email']);
    this.lead = { name: String(data.parameters['approver_name']), email,
      account: { login: 'fixture-lead', id: 501, type: 'User' } };
    this.dev = { name: 'Fixture Member', email: `member@${email.split('@')[1] ?? ''}`,
      account: { login: 'fixture-member', id: 502, type: 'User' } };
    this.dir = mkdtempSync(join(tmpdir(), 'conversation-e2e-'));
    this.origin = join(this.dir, 'origin.git');
    this.bin = join(this.dir, 'bin');
  }

  static async make(example: string): Promise<Project> {
    const project = new Project(example);
    try {
      await project.build();
    } catch (error) {
      await project.dispose();
      throw error;
    }
    return project;
  }

  async dispose(): Promise<void> {
    await (this.remote as FakeRemote | undefined)?.stop();
    (this.forge as FakeForge | undefined)?.dispose();
    rmSync(this.dir, { recursive: true, force: true });
  }

  private async build(): Promise<void> {
    mkdirSync(this.bin);
    writeFileSync(join(this.bin, 'wingfoil'),
      `#!/bin/sh\nexec '${process.execPath}' '${E2E_CLI}' "$@"\n`, { mode: 0o755 });
    const clone = (name: string, who: Person): Clone =>
      new Clone(join(this.dir, name), who, this.bin);
    const devs = clone('member', this.dev);
    Object.assign(this, { devs, leads: clone('approver', this.lead),
      local: clone('local', this.dev) });
    this.install(devs.dir);
    await devs.git('init', '--quiet', `--initial-branch=${this.integration}`);
    await devs.git('add', '-A');
    await devs.git('commit', '--quiet', '-m', 'the composed project and the packs\' files');
    // The same files on the default branch (the conversation's README, step 10), but for the trust
    // file, as shipped: the listener reads the integration branch's, and this one names nobody.
    if (this.integration !== DEFAULT_BRANCH) {
      await devs.git('switch', '--quiet', '--create', DEFAULT_BRANCH);
      await devs.commit({ [TRUST_FILE]: readFileSync(join(TALK, 'github/wingfoil-members.json'),
        'utf8') }, 'the trust file as shipped');
      await devs.git('switch', '--quiet', this.integration);
    }
    for (const { loop } of this.software ? [TASKS, BUGS] : [TASKS]) {
      const { instance } = JSON.parse(await devs.wingfoil('workflow', 'start', loop, '--format',
        'json')) as { instance: { id: string } };
      this.instances.set(loop, instance.id);
    }
    await devs.git('init', '--quiet', '--bare', `--initial-branch=${DEFAULT_BRANCH}`, this.origin);
    await devs.git('remote', 'add', 'origin', this.origin);
    await devs.git('push', '--quiet', 'origin', '--all');
    for (const { dir } of [this.leads, this.local]) {
      await devs.git('clone', '--quiet', this.origin, dir);
    }
    this.forge = new FakeForge({ repository: this.origin, repo: REPOSITORY, author: this.dev });
    this.forge.allowToken(DEFAULT_TOKEN, { login: 'github-actions', id: 41898282, type: 'Bot' });
    this.forge.allowToken(FORGE_TOKEN, LISTENER);
    this.remote = await startRemote({ repository: this.origin, token: FORGE_TOKEN,
      repo: REPOSITORY });
  }

  /** The composition and the packs' files, set as the READMEs' install steps say. */
  private install(dir: string): void {
    const catalog = loadCatalog(FIXTURE_CATALOG);
    const composed = join(this.dir, 'composed');
    writeOutput(composed, planOutput(composeDocuments(REPO_ROOT, catalog, this.packs,
      this.parameters), catalog));
    cpSync(composed, dir, { recursive: true });
    installFakeAgent(dir);
    const path = join(dir, '.wingfoil', 'dna.yaml');
    const dna = parse(readFileSync(path, 'utf8')) as { team: { members: Doc[]; agents: Doc[] } };
    dna.team.members.push({ name: this.dev.name, email: this.dev.email,
      roles: [this.software ? 'developer' : 'product-owner'] });
    dna.team.agents = dna.team.agents.map((agent) =>
      ({ ...agent, email: this.agent.email, adapter: 'fake' }));
    writeFileSync(path, stringify(dna));
    for (const [from, to] of EXTRAS) write(dir, to, readFileSync(from, 'utf8'));
    const edit = (file: string, change: (text: string) => string): void =>
      writeFileSync(join(dir, file), change(readFileSync(join(dir, file), 'utf8')));
    edit(GATE_FILE, (text) => replaced(replaced(text, 'branches: [main]',
      `branches: [${this.integration}]`), 'GATE_BRANCH: main', `GATE_BRANCH: ${this.integration}`));
    edit(LISTENER_FILE, (text) => replaced(replaced(replaced(text, 'set-the-listener-login',
      LISTENER.login), 'CONVERSATION_BRANCH: main', `CONVERSATION_BRANCH: ${this.integration}`),
    'SET_THE_AGENT_CREDENTIAL_NAME', CREDENTIAL_NAME));
    write(dir, TRUST_FILE, JSON.stringify({ format: 1, members: [this.lead, this.dev].map(
      ({ email, account: { login, id } }) => ({ login, id, email })) }));
    write(dir, 'src/work.txt', 'The work.\n');
  }

  // --- the items, moved by the people

  /** An item added on a branch of its own and brought to `state`, with work on it, and pushed. */
  async item(kind: Kind, title: string, state: 'in-progress' | 'in-review'): Promise<Item> {
    const { devs } = this;
    await devs.git('fetch', '--quiet', 'origin');
    await devs.git('switch', '--quiet', '--create', 'item/next', `origin/${this.integration}`);
    const { id, path } = JSON.parse(await devs.wingfoil('memory', 'add', '--type', kind.type,
      '--title', title, '--format', 'json')) as { id: string; path: string };
    const item: Item = { kind, id, title, branch: `item/${id}`, path, pull: 0,
      ledger: `docs/conversations/${id}.jsonl`, runLog: `docs/runs/${id}.jsonl` };
    await devs.git('branch', '--quiet', '--move', item.branch);
    if (kind.type === 'task' && this.software) {
      const text = readFileSync(join(devs.dir, path), 'utf8');
      await devs.commit({ [path]: replaced(text, '\nstatus: draft\n',
        '\nstatus: draft\nrelease: "n/a — fixture"\n') }, `${id}: its release field`);
    }
    const approve = async (): Promise<void> => {
      await devs.push();
      await this.leads.take(item.branch);
      await this.approve(item);
      await this.leads.push();
      await devs.take(item.branch);
    };
    await devs.wingfoil('memory', 'submit', id);
    await approve();
    if (kind.type === 'bug') {
      await approve();
      await approve();
    } else {
      await devs.wingfoil('memory', 'submit', id);
    }
    await devs.commit({ [`src/${id}.txt`]: 'The item\'s work.\n' }, `${id}: its work`);
    if (state === 'in-review') await devs.wingfoil('memory', 'submit', id);
    await devs.push();
    return item;
  }

  /** The approve in the approver's clone as it is, not pushed; its commit. */
  async approve(item: Item): Promise<string> {
    await this.leads.wingfoil('memory', 'approve', item.id, '--reason', 'the fixture\'s approval');
    return this.leads.head();
  }

  /** A step of the merge pack's sub recorded in the member's clone, not pushed; its commit. */
  async finalize(item: Item, step: 'open' | 'gate' | 'merge'): Promise<string> {
    await this.devs.wingfoil('workflow', 'finalize', this.instance(item.kind), '--step',
      `${item.kind.sub}.${step}@${item.kind.type}:${item.id}`);
    return this.devs.head();
  }

  instance(kind: Kind): string {
    const found = this.instances.get(kind.loop);
    assert.ok(found !== undefined, `${kind.loop} started`);
    return found;
  }

  /** A forge's command of the composed bindings, run by the member; `--merge` may be replaced. */
  async bound(token: string, values: Record<string, string>, method = '--merge'): Promise<Run> {
    const { actions } = parse(readFileSync(join(this.devs.dir,
      '.wingfoil/workflows/bindings.yaml'), 'utf8')) as
      { actions: Record<string, { run: string[] }> };
    const [program = '', ...args] = (actions[token]?.run ?? []).map((part) => (
      part === '--merge' ? method
        : part.replace(/\{([a-z]+)\}/g, (whole, name: string) => values[name] ?? whole)));
    return this.devs.attempt(program, args, this.forgeEnv());
  }

  /** The pull request opened with the composed binding, its `open` recorded and pushed. */
  async open(item: Item): Promise<void> {
    await this.devs.take(item.branch);
    const { status, stdout, stderr } = await this.bound('forge.open_pr', { to: this.integration,
      from: item.branch, title: `${item.id}: ${item.title}` });
    assert.equal(status, 0, stderr);
    item.pull = Number(/\/pull\/(\d+)\s*$/.exec(stdout)?.[1]);
    await this.finalize(item, 'open');
    await this.devs.push();
  }

  private forgeEnv(): NodeJS.ProcessEnv {
    const env = this.forge.env({});
    return { ...env, GH_TOKEN: FORGE_TOKEN, PATH: [this.forge.bin, this.bin,
      dirname(process.execPath), process.env['PATH'] ?? ''].join(delimiter) };
  }

  // --- the merge gate

  private read(dir: string, file: string): Doc {
    return parse(readFileSync(join(dir, file), 'utf8')) as Doc;
  }

  private async gate(commit: string, github: Values): Promise<Run> {
    const dir = this.fresh('gate');
    await this.checkout(dir, this.origin, commit);
    const file = this.read(dir, GATE_FILE) as { env: Values; jobs: { gate: JobRead } };
    const step = file.jobs.gate.steps.find((each) => String(each['run']).includes('.mjs'));
    assert.ok(step !== undefined, 'the gate\'s file runs its script');
    const none = { 'github.event.pull_request.title': '', 'github.event.pull_request.body': '',
      'github.event.before': '', 'github.event.after': '' };
    const env = Object.fromEntries(Object.entries(step['env'] as Values).map(([key, text]) =>
      [key, filled(text, { 'github.token': DEFAULT_TOKEN, 'github.repository': REPOSITORY,
        ...none, ...github })]));
    // The forge's token and the repository come from the file alone.
    const base = Object.fromEntries(Object.entries({ ...isolatedGitEnv('/dev/null'),
      ...this.forgeEnv() }).filter(([key]) => !/^(GH_|GITHUB_)/.test(key)));
    return run('bash', ['-e', '-c', String(step['run'])], { cwd: dir,
      env: { ...base, ...file.env, ...env, GATE_WINGFOIL_CLI: E2E_CLI } });
  }

  /** The gate on the pull request, at the head the forge has. */
  async gateOnPull(item: Item): Promise<Run> {
    const { title, body } = this.pullOf(item);
    return this.gate(await this.tip(item.branch), { 'github.event_name': 'pull_request',
      'github.event.pull_request.title': title, 'github.event.pull_request.body': body });
  }

  /** The gate on a push to the integration branch. */
  gateOnPush(before: string, after: string): Promise<Run> {
    return this.gate(after, { 'github.event_name': 'push', 'github.event.before': before,
      'github.event.after': after });
  }

  // --- the listener

  /** What a member's comment starts. */
  onComment(comment: FakeComment, agent?: FakeAgentOptions): Promise<Handled> {
    return this.listener('issue_comment', issueCommentEvent(this.forge, comment.id), agent);
  }

  /** What a member's review starts, once the first workflow has ended. */
  onReview(review: FakeReview, agent?: FakeAgentOptions): Promise<Handled> {
    return this.listener('workflow_run', reviewRunEvent(this.forge, review.id), agent);
  }

  /** What the end of the merge gate on the pull request starts. */
  onGate(item: Item): Promise<Handled> {
    return this.listener('workflow_run', gateRunEvent(this.forge, item.pull));
  }

  private async listener(name: string, payload: EventPayload, agent?: FakeAgentOptions):
  Promise<Handled> {
    await this.devs.git('fetch', '--quiet', 'origin');
    const text = async (file: string): Promise<Doc> =>
      parse(await this.devs.git('show', `origin/${DEFAULT_BRANCH}:${file}`)) as Doc;
    const caller = await text(LISTENER_FILE) as { env: Values; jobs: Record<string, JobRead> };
    const called = await text(RUN_FILE) as { jobs: Record<string, JobRead> };
    // One run of GitHub's: the same id for each of its jobs.
    this.count += 1;
    const id = String(1000 + this.count);
    const event = (): NodeJS.ProcessEnv =>
      ({ ...writeEvent(this.fresh('event'), name, payload), GITHUB_RUN_ID: id });
    const github = { 'github.run_attempt': '1', 'github.token': DEFAULT_TOKEN };
    const job = (jobs: Record<string, JobRead>, key: string): JobRead => {
      const found = jobs[key];
      assert.ok(found !== undefined, `the job ${key}`);
      return found;
    };
    const ended: Record<string, Ended> = {};
    const end = (key: string, done: Job | undefined, whole = true): void => {
      ended[key] = { result: done === undefined ? 'skipped'
        : done.status === 0 && whole ? 'success' : 'failure', outputs: done?.outputs ?? {} };
    };

    const filter = job(caller.jobs, 'filter');
    assert.ok(starts(filter, ended, github), 'filter starts');
    const handled: Handled = { filter: await this.job(filter, 'filter',
      { ...github, ...prefixed('env.', caller.env) }, { ...caller.env, ...event() }) };
    end('filter', handled.filter);
    const handle = job(caller.jobs, 'handle');
    if (!starts(handle, ended, github)) return handled;

    const heard = { ...github, ...needed(handle, ended) };
    const given: Values = { ...github, ...prefixed('inputs.', Object.fromEntries(
      Object.entries(handle.with ?? {}).map(([key, value]) => [key, filled(value, heard)]))) };
    // An environment gives its secret to the jobs that name it alone, and only one passed on.
    const secrets = (each: JobRead): Values => Object.fromEntries(Object.entries(handle.secrets
      ?? {}).map(([key, value]) => {
      assert.equal(value, `\${{ secrets.${key} }}`, 'each secret passed on under its own name');
      return [`secrets.${key}`, each.environment === 'wingfoil-forge'
        && key === 'WINGFOIL_FORGE_TOKEN' ? FORGE_TOKEN : each.environment === 'wingfoil-agent'
        && key === 'WINGFOIL_AGENT_CREDENTIAL' ? CREDENTIAL : ''];
    }));
    const contexts = (each: JobRead): Values =>
      ({ ...given, ...secrets(each), ...needed(each, ended) });

    const receive = job(called.jobs, 'receive');
    assert.ok(starts(receive, {}, given), 'receive starts');
    handled.receive = await this.job(receive, 'receive', contexts(receive), event());
    end('receive', handled.receive);
    const launching = job(called.jobs, 'run');
    let bundle: string | undefined;
    if (starts(launching, ended, given)) {
      const done = await this.job(launching, 'run', contexts(launching),
        { ...event(), ...fakeAgentEnv(agent), FAKE_AGENT_WINGFOIL: E2E_CLI },
        { ref: handled.receive.outputs['commit'] });
      handled.run = done;
      bundle = join(done.temp, 'conversation-run', 'run.bundle');
    }
    // Handing the commits over is a step of the job: with no file it fails.
    end('run', handled.run, bundle !== undefined && existsSync(bundle));
    const publish = job(called.jobs, 'publish');
    if (starts(publish, ended, given)) {
      handled.publish = await this.job(publish, 'publish', contexts(publish), event(),
        ended['run']?.result === 'success' ? { bundle } : {});
    }
    return handled;
  }

  private fresh(name: string): string {
    this.count += 1;
    return join(this.dir, `${name}-${this.count}`);
  }

  /** A checkout as `actions/checkout` leaves it with the full history, at `ref`. */
  private async checkout(path: string, url: string, ref = `origin/${DEFAULT_BRANCH}`):
  Promise<void> {
    await this.devs.git('clone', '--quiet', this.origin, path);
    await this.devs.git('-C', path, 'remote', 'set-url', 'origin', url);
    await this.devs.git('-C', path, 'checkout', '--quiet', '--detach', ref);
  }

  /** The job's step that runs the script, on a machine of its own. */
  private async job(read: JobRead, name: string, values: Values, event: NodeJS.ProcessEnv,
    { ref, bundle }: { ref?: string | undefined; bundle?: string | undefined } = {}):
  Promise<Job & { temp: string }> {
    const step = read.steps.find((each) => String(each['run']).includes('.mjs'));
    assert.ok(step !== undefined, `${name} runs the script`);
    const dir = this.fresh(name);
    const [workspace, temp, home, bin, log] = ['workspace', 'temp', 'home', 'bin', 'log']
      .map((each) => join(dir, each)) as [string, string, string, string, string];
    for (const each of [workspace, temp, home, bin, log]) mkdirSync(each, { recursive: true });
    await this.checkout(join(workspace, 'listener'), this.remote.url);
    if (name !== 'filter') await this.checkout(join(workspace, 'repository'), this.remote.url, ref);
    if (bundle !== undefined && existsSync(bundle)) {
      mkdirSync(join(temp, 'conversation-run'));
      copyFileSync(bundle, join(temp, 'conversation-run', 'run.bundle'));
    }
    const real = process.env['PATH'] ?? '';
    const git = real.split(delimiter).map((each) => join(each, 'git')).find(existsSync);
    assert.ok(git !== undefined, 'git is on PATH');
    wrapper(bin, log, 'git', `exec '${git}' "$@"`);
    wrapper(bin, log, 'wingfoil', `exec '${process.execPath}' '${E2E_CLI}' "$@"`);
    wrapper(bin, log, 'gh', `PATH='${real}' exec '${join(this.forge.bin, 'gh')}' "$@"`);
    const notGiven = /^(GIT_|GH_|GITHUB_|CONVERSATION_|WINGFOIL_|HOME$|XDG_CONFIG_HOME$)/;
    const base = Object.fromEntries(Object.entries(this.forge.env())
      .filter(([key]) => !notGiven.test(key)));
    const output = join(temp, 'output');
    writeFileSync(output, '');
    const own = Object.fromEntries(Object.entries({ ...step['env'] as Values })
      .map(([key, text]) => [key, filled(text, values)]));
    const result = await run('bash', ['-e', '-c', String(step['run'])], { cwd: workspace,
      env: { ...base, HOME: home, GIT_CONFIG_NOSYSTEM: '1',
        PATH: [bin, dirname(process.execPath), real].join(delimiter), GITHUB_ACTIONS: 'true',
        GITHUB_OUTPUT: output, GITHUB_SERVER_URL: SERVER, RUNNER_TEMP: temp, ...event, ...own } });
    const written = Object.fromEntries(readFileSync(output, 'utf8').split('\n').filter(Boolean)
      .map((line) => {
        const at = line.indexOf('=');
        assert.ok(at > 0, `an output of one line: ${line.slice(0, 80)}`);
        return [line.slice(0, at), line.slice(at + 1)];
      }));
    // The job's outputs as its file declares them: one this step did not write is empty.
    const outputs = Object.fromEntries(Object.entries(read.outputs ?? {}).map(([key, text]) => {
      const [, id, from = ''] = /^\$\{\{ steps\.(\w+)\.outputs\.(\w+) \}\}$/.exec(text) ?? [];
      return [key, id === undefined ? filled(text, values)
        : id === step['id'] ? written[from] ?? '' : ''];
    }));
    return { ...result, outputs, calls: callsIn(log), temp };
  }

  // --- the forge and the repository, as they are now

  pullOf(item: Item): FakePull {
    return this.forge.readPull(item.pull);
  }

  /** A branch's commit on the forge. */
  async tip(branch: string): Promise<string> {
    return (await this.devs.git('ls-remote', this.origin, `refs/heads/${branch}`)).split('\t')[0]
      ?? '';
  }

  /** A file of a branch on the forge; empty when it has none. */
  async file(branch: string, path: string): Promise<string> {
    await this.devs.git('fetch', '--quiet', 'origin');
    const { status, stdout } = await this.devs.attempt('git', ['show', `origin/${branch}:${path}`]);
    return status === 0 ? stdout : '';
  }

  /** The item's ledger on the forge, its lines read. */
  async ledger(item: Item): Promise<Doc[]> {
    return (await this.file(item.branch, item.ledger)).split('\n').filter(Boolean)
      .map((line) => JSON.parse(line) as Doc);
  }

  private own(item: Item): FakeComment[] {
    return (this.pullOf(item).comments ?? []).filter((comment) =>
      comment.author?.id === LISTENER.id && !comment.deleted);
  }

  /** The listener's projections on the pull request: one, or none. */
  projections(item: Item): FakeComment[] {
    return this.own(item).filter(({ body }) =>
      body.startsWith(mark('projection', `pull-request:${item.pull}`)));
  }

  /** The listener's comments that answer `source` (`comment:<id>`, `review:<id>`). */
  repliesTo(item: Item, source: string): FakeComment[] {
    return this.own(item).filter(({ body }) => ['reply', 'answer'].some((kind) =>
      body.startsWith(mark(kind, source))));
  }

  /** What WingFoil reads of an item and its main in `clone`, at its HEAD. */
  async readings(clone: Clone, item: Item): Promise<Readings> {
    const merge = await clone.head();
    const read = async (...args: string[]): Promise<unknown> =>
      JSON.parse((await clone.wingfoil(...args, '--format', 'json'))
        .replaceAll(merge, '<merge>')) as unknown;
    const { matches } = await read('memory', 'search', '--type', item.kind.type) as
      { matches: { id: string }[] };
    const state = matches.find(({ id }) => id === item.id);
    assert.ok(state !== undefined, `${item.id} is found`);
    return { history: await read('memory', 'history', item.id), state,
      status: await read('workflow', 'status', this.instance(item.kind)),
      next: await read('workflow', 'next', this.instance(item.kind)) };
  }
}
