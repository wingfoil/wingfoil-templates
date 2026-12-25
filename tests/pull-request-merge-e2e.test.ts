// task-128 (plan-108, criterion 1): the offline end-to-end script of governance/pull-request-merge.
// On each preset's variant (the base-only and with-kanban examples) a fixture project is composed
// and committed, the pack's extras copied to their README targets, and pushed to a bare origin a
// fake forge (task-127) acts on. Its items are driven with the pinned WingFoil CLI by the agent's
// identity and approved by the approver's; the forge's commands are the composed bindings', their
// tokens filled; the gate script is the copied one, run as a process as the CI file runs it, on a
// pull request's event and on a push's. A second clone of the same origin merges the same branch
// with `git merge --no-ff`, so that WingFoil's readings after the forge's merge are compared with
// a local merge's. Each main is started once on the integration branch before any item's branch
// forks from it; the items are taken one after the other, so that their ids do not collide.
// task-134 (bug-021, criterion 4): the three ways back to a passing gate, each on an item of the
// flow: a later commit reverted, a task's branch taken back to before its approve, and a bug
// rejected after its gate, whose gate a second run of its main records.
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';

import { parse as parseYaml } from 'yaml';

import { loadCatalog } from '../src/catalog';
import { composeDocuments } from '../src/compose-documents';
import { planOutput, writeOutput } from '../src/output';
import { loadYamlFile } from '../src/yaml-load';

import { FakeForge, MERGE_DATE } from './support/fake-forge';
import { TestRepo } from './support/git-repo';
import { FIXTURES, FIXTURE_CATALOG, REPO_ROOT } from './support/paths';

/** The pinned WingFoil CLI (package.json's devDependency). */
const CLI = join(REPO_ROOT, 'node_modules', 'wingfoil', 'dist', 'cli.js');
const PACK = join(REPO_ROOT, 'packs', 'governance', 'pull-request-merge');
const PREFIX = 'pull-request-gate: ';
/** The extras and their targets, as the README's install step 4 says. */
const EXTRAS: [string, string][] = [
  ['extras/github/workflows/pull-request-gate.yml', '.github/workflows/pull-request-gate.yml'],
  ['extras/scripts/pull-request-gate.mjs', 'scripts/pull-request-gate.mjs'],
  ['extras/github/pull_request_template.md', '.github/pull_request_template.md'],
];
const TEMPLATE = '.github/pull_request_template.md';
const SCRIPT = 'scripts/pull-request-gate.mjs';
const BINDINGS = '.wingfoil/workflows/bindings.yaml';

interface Identity {
  name: string;
  email: string;
}

interface Example {
  packs: string[];
  parameters: Record<string, string | number | boolean>;
}

interface Gate {
  code: number | null;
  stdout: string[];
  stderr: string[];
}

interface Command {
  argv: string[];
  code: number | null;
  stdout: string;
  stderr: string;
}

interface Binding {
  run: string[];
  args: Record<string, string>;
}

/** An item type: its Memory type, its approved state, its sub, its main. */
interface Kind {
  type: 'task' | 'bug';
  approved: string;
  sub: string;
  loop: string;
}

const TASK: Kind = { type: 'task', approved: 'approved', sub: 'pull-request-integration',
  loop: 'pull-request-loop' };
const BUG: Kind = { type: 'bug', approved: 'resolved', sub: 'pull-request-bug-integration',
  loop: 'pull-request-bug-loop' };

/** The readings compared at the merge commit (criterion 1, "the merge"). */
interface Readings {
  history: unknown;
  state: unknown;
  status: unknown;
  next: unknown;
}

/** An entry of `memory history --format json`. */
interface Entry {
  sha: string;
  operation: string | null;
  from: string | null;
  to: string;
}

/** A step as `workflow next` and `workflow status` give it, the fields the cases read. */
interface Step {
  key: string;
  actions: { token: string; binding: { kind: string } }[];
}

/** The open runs as `workflow status` gives them: the active one, each one's steps on offer. */
interface Runs {
  active: string | null;
  open: Map<string, { complete: boolean; offers: string[] }>;
}

/** What one item's flow leaves for the cases to read. */
interface Item {
  id: string;
  title: string;
  kind: Kind;
  branch: string;
  number: number;
  /** The forge's open command, as run. */
  open?: Command;
  /** `workflow next`'s key before the open. */
  nextKey?: string | undefined;
  /** The step `workflow next` gives once the open is recorded. */
  gateStep?: Step | null;
  /** The commit that adds work after the approve. */
  later?: string;
  approve?: string;
  gateFinalize?: string;
  /** The integration branch's tips before and after the forge's merge. */
  before?: string;
  after?: string;
  /** The merge commit's parents, read after a fetch. */
  parents?: string[];
  /** The item branch's tip on origin when merged. */
  head?: string;
  mergeRun?: Command;
  forge?: Readings;
  local?: Readings;
  mergeFinalize?: string;
  closing?: string;
  /** The history after the item's done or closed, read on the integration branch. */
  closedHistory?: Entry[];
  /** The integration branch's tip after the direct push of the records. */
  recordsTip?: string;
  gates: Map<string, Gate>;
}

const exampleOf = (id: string): Example => {
  const path = `examples/pull-request-merge/${id}/example.yaml`;
  return loadYamlFile(join(FIXTURES, path), path).data as Example;
};

/** A step's key for an item. */
const stepOf = (item: Item, step: 'open' | 'gate' | 'merge'): string =>
  `${item.kind.sub}.${step}@${item.kind.type}:${item.id}`;

const lines = (text: string): string[] => text.split('\n').filter((line) => line !== '');

/** One variant's fixture: a working clone, its bare origin, a second clone and the fake forge. */
class Project {
  readonly example: Example;
  readonly integration: string;
  readonly agent: Identity;
  readonly approver: Identity;
  readonly software: boolean;
  readonly kanban: boolean;
  readonly repo = new TestRepo();
  readonly scratch = mkdtempSync(join(tmpdir(), 'pull-request-merge-e2e-'));
  readonly origin = join(this.scratch, 'origin.git');
  readonly second = join(this.scratch, 'second');
  readonly forge: FakeForge;
  readonly instances = new Map<string, string>();
  readonly items = new Map<string, Item>();
  /** The copied CI file, after the README's step 5. */
  ci = '';

  constructor(readonly id: string, domain: string) {
    this.example = exampleOf(id);
    const parameters = this.example.parameters;
    this.integration = String(parameters['integration_branch'] ?? 'main');
    this.agent = { name: String(parameters['agent_name']), email: `agent@${domain}` };
    this.approver = { name: String(parameters['approver_name']),
      email: String(parameters['approver_email']) };
    this.software = this.example.packs.some((pack) => pack.startsWith('software@'));
    this.kanban = this.example.packs.some((pack) => pack.startsWith('methodology/kanban@'));
    this.forge = new FakeForge({ repository: this.origin, author: this.agent });
  }

  dispose(): void {
    this.forge.dispose();
    this.repo.dispose();
    rmSync(this.scratch, { recursive: true, force: true });
  }

  git(...args: string[]): string {
    return this.repo.git(args);
  }

  at(dir: string, ...args: string[]): string {
    return this.repo.git(['-C', dir, ...args]);
  }

  head(): string {
    return this.git('rev-parse', 'HEAD').trim();
  }

  as(who: Identity, dir = this.repo.dir): void {
    this.at(dir, 'config', 'user.name', who.name);
    this.at(dir, 'config', 'user.email', who.email);
  }

  /** A WingFoil command; it must exit 0. */
  wingfoil(dir: string, ...args: string[]): string {
    const result = spawnSync(process.execPath, [CLI, ...args], { cwd: dir, env: this.repo.env,
      encoding: 'utf8' });
    assert.equal(result.status, 0, `wingfoil ${args.join(' ')} exits 0: ${result.stderr}`);
    return result.stdout;
  }

  wf(...args: string[]): string {
    return this.wingfoil(this.repo.dir, ...args);
  }

  /** A WingFoil command that may refuse: its exit code and its lines on stderr. */
  attempt(...args: string[]): Gate {
    const result = spawnSync(process.execPath, [CLI, ...args], { cwd: this.repo.dir,
      env: this.repo.env, encoding: 'utf8' });
    return { code: result.status, stdout: lines(result.stdout), stderr: lines(result.stderr) };
  }

  /** The approver's command, then the agent's identity back; the commit it writes. */
  byApprover(...args: string[]): string {
    this.as(this.approver);
    try {
      this.wf(...args, '--reason', 'the fixture\'s approval');
    } finally {
      this.as(this.agent);
    }
    return this.head();
  }

  /** A branch pushed to origin; a leading `+` lets the push rewrite it. */
  push(branch: string): void {
    this.git('push', '--quiet', 'origin', `${branch}:${branch.replace(/^\+/, '')}`);
  }

  fetch(): void {
    this.git('fetch', '--quiet', 'origin');
  }

  originTip(): string {
    return this.at(this.origin, 'rev-parse', `refs/heads/${this.integration}`).trim();
  }

  /** The composed binding of a forge token. */
  binding(token: string): Binding {
    const document = parseYaml(readFileSync(join(this.repo.dir, BINDINGS), 'utf8')) as
      { actions: Record<string, Binding> };
    const found = document.actions[token];
    assert.ok(found !== undefined, `the composed bindings hold ${token}`);
    return found;
  }

  /** The `to` the composed sub's open action passes to forge.open_pr. */
  openTo(kind: Kind): string {
    const path = join(this.repo.dir, '.wingfoil', 'workflows', 'built-in', `${kind.sub}.yaml`);
    const document = parseYaml(readFileSync(path, 'utf8')) as
      { phases: { name: string; actions?: string[] }[] };
    const action = document.phases.find((phase) => phase.name === 'open')?.actions?.[0] ?? '';
    const to = /^forge\.open_pr\(to: ([^)]+)\)$/.exec(action)?.[1];
    assert.ok(to !== undefined, `${kind.sub}'s open action names forge.open_pr's to: ${action}`);
    return to;
  }

  /**
   * A forge token's command, its tokens filled and checked, run with the fake's environment;
   * `method`, when given, stands in the place of the binding's `--merge`.
   */
  forgeRun(token: string, values: Record<string, string>, method?: string): Command {
    const { run, args } = this.binding(token);
    for (const [name, pattern] of Object.entries(args)) {
      const value = values[name];
      assert.ok(value !== undefined && new RegExp(pattern).test(value),
        `${token}'s ${name} matches its pattern: ${String(value)}`);
    }
    const argv = run.map((part) => (method !== undefined && part === '--merge' ? method
      : part.replace(/\{([a-z]+)\}/g, (whole, name: string) => values[name] ?? whole)));
    const [program, ...rest] = argv;
    const result = spawnSync(program ?? '', rest, { cwd: this.repo.dir,
      env: this.forge.env(this.repo.env), encoding: 'utf8' });
    return { argv, code: result.status, stdout: result.stdout, stderr: result.stderr };
  }

  /** The copied gate script at the working clone's HEAD, with the environment the CI file sets. */
  gate(variables: Record<string, string>): Gate {
    const env = Object.fromEntries(Object.entries(this.forge.env(this.repo.env))
      .filter(([key]) => !key.startsWith('GATE_') && key !== 'GH_TOKEN'));
    const result = spawnSync(process.execPath, [SCRIPT], { cwd: this.repo.dir, encoding: 'utf8',
      env: { ...env, GATE_WINGFOIL_CLI: CLI, GATE_BRANCH: this.integration, ...variables } });
    return { code: result.status, stdout: lines(result.stdout), stderr: lines(result.stderr) };
  }

  /** The pull request's check at `branch`'s tip, its title naming the item. */
  pullCheck(branch: string, item: Item): Gate {
    this.fetch();
    this.git('switch', '--quiet', branch);
    return this.gate({ GATE_EVENT: 'pull_request', GATE_TITLE: `${item.id}: ${item.title}`,
      GATE_BODY: readFileSync(join(this.repo.dir, TEMPLATE), 'utf8') });
  }

  /** The push's check, at `after` checked out, after a fetch. */
  pushCheck(before: string, after: string): Gate {
    this.fetch();
    this.git('switch', '--quiet', '--detach', after);
    try {
      return this.gate({ GATE_EVENT: 'push', GATE_BEFORE: before, GATE_AFTER: after });
    } finally {
      this.git('switch', '--quiet', this.integration);
    }
  }

  /** The fixture's start: composed, the extras copied, committed, the mains started, pushed. */
  build(): void {
    const catalog = loadCatalog(FIXTURE_CATALOG);
    const out = join(this.scratch, 'composed');
    writeOutput(out, planOutput(composeDocuments(REPO_ROOT, catalog, this.example.packs,
      this.example.parameters), catalog));
    this.git('symbolic-ref', 'HEAD', `refs/heads/${this.integration}`);
    cpSync(out, this.repo.dir, { recursive: true });
    for (const [from, to] of EXTRAS) this.repo.write(to, readFileSync(join(PACK, from)));
    // The README's step 5: the CI file's branch filters and GATE_BRANCH set to the branch.
    const ci = join(this.repo.dir, EXTRAS[0]?.[1] ?? '');
    this.ci = readFileSync(ci, 'utf8').replaceAll('branches: [main]',
      `branches: [${this.integration}]`).replace('GATE_BRANCH: main',
      `GATE_BRANCH: ${this.integration}`);
    writeFileSync(ci, this.ci);
    this.as(this.agent);
    this.repo.commitAll(`the composed ${this.id} project and the pack's extras`);
    for (const kind of this.software ? [TASK, BUG] : [TASK]) {
      const started = JSON.parse(this.wf('workflow', 'start', kind.loop, '--format', 'json')) as
        { instance: { id: string } };
      this.instances.set(kind.loop, started.instance.id);
    }
    this.git('init', '--quiet', '--bare', '--initial-branch', this.integration, this.origin);
    this.git('remote', 'add', 'origin', this.origin);
    this.push(this.integration);
    this.git('branch', '--quiet', `--set-upstream-to=origin/${this.integration}`);
    this.git('clone', '--quiet', this.origin, this.second);
    this.as(this.agent, this.second);
  }

  instance(kind: Kind): string {
    const found = this.instances.get(kind.loop);
    assert.ok(found !== undefined, `${kind.loop} started`);
    return found;
  }

  finalize(kind: Kind, step: 'open' | 'gate' | 'merge', item: Item,
    run = this.instance(kind)): string {
    this.wf('workflow', 'finalize', run, '--step', stepOf(item, step));
    return this.head();
  }

  /** The first step a run offers at HEAD. */
  nextStep(run: string): Step | null {
    return (JSON.parse(this.wf('workflow', 'next', run, '--format', 'json')) as
      { next: Step | null }).next;
  }

  /** The open runs at HEAD. */
  runs(): Runs {
    const status = JSON.parse(this.wf('workflow', 'status', '--format', 'json')) as
      { active: string | null;
        open: { instance: { id: string }; complete: boolean; frontier: Step[] }[] };
    return { active: status.active, open: new Map(status.open.map((each) => [each.instance.id,
      { complete: each.complete, offers: each.frontier.map((step) => step.key) }])) };
  }

  /** A source file written and committed on the current branch. */
  work(path: string, message: string): string {
    this.repo.write(path, `${message}\n`);
    return this.repo.commitAll(message);
  }

  /** The integration branch checked out at origin's tip. */
  onIntegration(): void {
    this.fetch();
    this.git('switch', '--quiet', this.integration);
    this.git('merge', '--quiet', '--ff-only', `origin/${this.integration}`);
  }

  /** An item added on its branch from the integration branch and driven to in-review. */
  toReview(kind: Kind, title: string, label: string): Item {
    this.fetch();
    // The item's branch forks from the integration branch's tip on origin; named once added.
    this.git('switch', '--quiet', '--create', 'item/next', `origin/${this.integration}`);
    const added = JSON.parse(this.wf('memory', 'add', '--type', kind.type, '--title', title,
      '--format', 'json')) as { id: string; path: string };
    const branch = `item/${added.id}`;
    this.git('branch', '--quiet', '--move', branch);
    if (kind.type === 'task' && this.kanban) {
      // Kanban's submit needs a task's release field (`n/a — <reason>` until it is planned).
      const text = readFileSync(join(this.repo.dir, added.path), 'utf8');
      this.repo.write(added.path, text.replace('\nstatus: draft\n',
        '\nstatus: draft\nrelease: "n/a — fixture"\n'));
      this.repo.commitAll(`${added.id}: its release field`);
    }
    this.wf('memory', 'submit', added.id);
    if (kind.type === 'task') {
      this.byApprover('memory', 'approve', added.id);
      this.wf('memory', 'submit', added.id);
    } else {
      for (let gate = 0; gate < 3; gate += 1) this.byApprover('memory', 'approve', added.id);
    }
    this.wf('memory', 'submit', added.id);
    const item: Item = { id: added.id, title, kind, branch, number: 0, gates: new Map() };
    this.items.set(label, item);
    return item;
  }

  /** The item's branch pushed, `workflow next` read, its pull request opened, `open` recorded. */
  open(item: Item): void {
    this.push(item.branch);
    const next = JSON.parse(this.wf('workflow', 'next', this.instance(item.kind), '--format',
      'json')) as { next: { key: string } | null };
    item.nextKey = next.next?.key;
    item.open = this.forgeRun('forge.open_pr', { to: this.openTo(item.kind), from: item.branch,
      title: `${item.id}: ${item.title}` });
    assert.equal(item.open.code, 0, `gh pr create exits 0: ${item.open.stderr}`);
    item.number = Number(/\/pull\/(\d+)\s*$/.exec(item.open.stdout)?.[1]);
    this.finalize(item.kind, 'open', item);
    this.push(item.branch);
  }

  /** The approve, then the gate's finalize, each pushed, the check run after each. */
  approveAndGate(item: Item, label: string): void {
    item.approve = this.byApprover('memory', 'approve', item.id);
    this.push(item.branch);
    item.gates.set(`${label}approved`, this.pullCheck(item.branch, item));
    item.gateFinalize = this.finalize(item.kind, 'gate', item);
    this.push(item.branch);
    item.gates.set(`${label}final`, this.pullCheck(item.branch, item));
  }

  /** WingFoil's readings of an item and its main at a clone's HEAD, `merge` written as such. */
  readings(dir: string, item: Item, merge: string): Readings {
    const read = (...args: string[]): unknown =>
      JSON.parse(this.wingfoil(dir, ...args).replaceAll(merge, '<merge>')) as unknown;
    const search = read('memory', 'search', '--type', item.kind.type, '--format', 'json') as
      { matches: { id: string; status: string }[] };
    const instance = this.instance(item.kind);
    return {
      history: read('memory', 'history', item.id, '--format', 'json'),
      state: search.matches.find((match) => match.id === item.id),
      status: read('workflow', 'status', instance, '--format', 'json'),
      next: read('workflow', 'next', instance, '--format', 'json'),
    };
  }

  /** Work committed after the approve and the gate's finalize, pushed, the check run. */
  addLater(item: Item, label: string): void {
    item.later = this.work('src/later.txt', `${item.id}: work after its approve`);
    this.push(item.branch);
    item.gates.set(`${label}later`, this.pullCheck(item.branch, item));
  }

  /** The first way back: the later commit reverted. */
  revertLater(item: Item): void {
    this.git('revert', '--no-edit', item.later ?? '');
    this.push(item.branch);
    item.gates.set('reverted', this.pullCheck(item.branch, item));
  }

  /**
   * The second way back: the task's branch taken back to the commit before its approve, where the
   * task is in review and needs no new submit, and its work completed; the approve and the gate's
   * finalize follow, on the same run.
   */
  takeBack(item: Item): void {
    this.git('switch', '--quiet', '--force-create', item.branch, `${item.approve ?? ''}^`);
    this.work('src/completed.txt', `${item.id}: its work completed`);
    this.push(`+${item.branch}`);
  }

  /** The forge's merge and its push's check. */
  forgeMerge(item: Item): void {
    this.fetch();
    item.before = this.originTip();
    item.head = this.at(this.origin, 'rev-parse', `refs/heads/${item.branch}`).trim();
    item.mergeRun = this.forgeRun('forge.merge_pr', { pr: String(item.number) });
    assert.equal(item.mergeRun.code, 0, `gh pr merge exits 0: ${item.mergeRun.stderr}`);
    this.fetch();
    item.after = this.git('rev-parse', `origin/${this.integration}`).trim();
    item.parents = this.git('rev-list', '--parents', '-n', '1', item.after).trim().split(' ')
      .slice(1);
    item.gates.set('push-merge', this.pushCheck(item.before, item.after));
  }

  /** The forge's merge, the readings compared with a local --no-ff merge. */
  merge(item: Item): void {
    this.forgeMerge(item);
    assert.ok(item.before !== undefined && item.after !== undefined, 'the item was merged');
    // The same branch merged locally with no fast-forward in the second clone.
    this.at(this.second, 'fetch', '--quiet', 'origin');
    this.at(this.second, 'checkout', '--quiet', '-B', this.integration, item.before);
    this.at(this.second, 'merge', '--quiet', '--no-ff', '--no-edit', `origin/${item.branch}`);
    const local = this.at(this.second, 'rev-parse', 'HEAD').trim();
    this.git('switch', '--quiet', '--detach', item.after);
    try {
      item.forge = this.readings(this.repo.dir, item, item.after);
    } finally {
      this.git('switch', '--quiet', this.integration);
    }
    item.local = this.readings(this.second, item, local);
  }

  /**
   * The records after `merge` on the integration branch: its finalize, then the item's done (a
   * bug's closed); a pull request carrying them checked; then pushed directly and the push checked.
   */
  records(item: Item): void {
    this.git('switch', '--quiet', this.integration);
    this.git('merge', '--quiet', '--ff-only', `origin/${this.integration}`);
    item.mergeFinalize = this.finalize(item.kind, 'merge', item);
    if (item.kind.type === 'task') {
      this.wf('memory', 'submit', item.id);
      item.closing = this.head();
    } else {
      item.closing = this.byApprover('memory', 'approve', item.id);
    }
    const history = JSON.parse(this.wf('memory', 'history', item.id, '--format', 'json')) as
      { entries: Entry[] };
    item.closedHistory = history.entries;
    // A local branch checked with the pull request's event, no pull request stored in the fake
    // forge: the gate's pull-request path never calls `gh`, so the result is the same.
    const records = `records/${item.id}`;
    this.git('branch', '--quiet', records);
    item.gates.set('records-pull', this.pullCheck(records, item));
    this.git('switch', '--quiet', this.integration);
    this.push(this.integration);
    item.recordsTip = this.head();
    item.gates.set('push-records', this.pushCheck(item.after ?? '', item.recordsTip));
  }

  isAncestor(ancestor: string, descendant: string): boolean {
    return spawnSync('git', ['merge-base', '--is-ancestor', ancestor, descendant],
      { cwd: this.repo.dir, env: this.repo.env }).status === 0;
  }
}

function result(item: Item | undefined, label: string): Gate {
  assert.ok(item !== undefined, 'the item was driven');
  const found = item.gates.get(label);
  assert.ok(found !== undefined, `the check ${label} ran`);
  return found;
}

function passes(gate: Gate, line: string | RegExp, what: string): void {
  assert.equal(gate.code, 0, `${what}: exit 0; stderr: ${gate.stderr.join(' | ')}`);
  const found = typeof line === 'string' ? gate.stdout.includes(line)
    : gate.stdout.some((each) => line.test(each));
  assert.ok(found, `${what}: stdout holds ${String(line)}: ${JSON.stringify(gate.stdout)}`);
}

function fails(gate: Gate, wanted: (string | RegExp)[], what: string): void {
  assert.equal(gate.code, 1, `${what}: exit 1; stdout: ${gate.stdout.join(' | ')}; stderr: `
    + gate.stderr.join(' | '));
  for (const line of wanted) {
    const found = typeof line === 'string' ? gate.stderr.includes(`${PREFIX}${line}`)
      : gate.stderr.some((each) => line.test(each));
    assert.ok(found, `${what}: stderr holds ${typeof line === 'string' ? PREFIX + line
      : String(line)}: ${JSON.stringify(gate.stderr)}`);
  }
}

const short = (sha: string | undefined): string => (sha ?? '').slice(0, 7);

function lastChange(id: string, change: RegExp | string, state: string): RegExp {
  const text = typeof change === 'string' ? change.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    : change.source;
  return new RegExp(`^${PREFIX}${id}: the last state change is ${text} at [0-9a-f]{7}, `
    + `not the approve to ${state}$`);
}

const noFinalize = (item: Item): string =>
  `${item.id}: no commit records ${item.kind.sub}.gate completed for ${item.kind.type}:${item.id}`;

/** The line on work added after an approve, the file `addLater` writes and its commit named. */
const laterLine = (item: Item, approve: string | undefined): string => `${item.id}: the content is `
  + `not the one approved at ${short(approve)}: src/later.txt differ; changed by `
  + short(item.later);

const approvedLine = (item: Item): string => `${item.kind.type}:${item.id} approved at `
  + `${short(item.approve)}, its gate finalized at ${short(item.gateFinalize)}`;

/** The item's history at the merge: non-empty in both clones, and equal. */
function assertHistory(item: Item): void {
  for (const [clone, readings] of [['the forge\'s', item.forge], ['the local', item.local]] as
    [string, Readings | undefined][]) {
    const entries = (readings?.history as { entries?: unknown[] } | undefined)?.entries ?? [];
    assert.ok(entries.length > 0, `${clone} merge: memory history has entries`);
  }
  assert.deepEqual(item.forge?.history, item.local?.history, 'memory history');
}

/** The bug whose gate a second run records (criterion 4): what the two runs say on the way. */
class SecondRun {
  readonly first: string;
  second = '';
  firstApprove: string | undefined;
  firstFinalize: string | undefined;
  /** The gate's record refused by the first run, then by the second before its own open. */
  firstRefusal: Gate | undefined;
  secondRefusal: Gate | undefined;
  gateStep: Step | null = null;
  /** `workflow end` on the second run with another bug in review, then with that bug closed. */
  endRefusal: Gate | undefined;
  end: Gate | undefined;
  readonly readings = new Map<string, Runs>();

  constructor(readonly project: Project, readonly bug: Item) {
    this.first = project.instance(BUG);
  }

  read(label: string): void {
    this.readings.set(label, this.project.runs());
  }

  /** A run as read at a moment of the flow. */
  at(label: string, run: string): { complete: boolean; offers: string[] } {
    const found = this.readings.get(label)?.open.get(run);
    assert.ok(found !== undefined, `${label}: ${run} is open`);
    return found;
  }

  private gateOn(run: string): Gate {
    return this.project.attempt('workflow', 'finalize', run, '--step', stepOf(this.bug, 'gate'));
  }

  /** The bug approved and gated, rejected, fixed, approved again and gated by a second run. */
  gate(): void {
    const { project, bug } = this;
    project.approveAndGate(bug, 'first-');
    this.firstApprove = bug.approve;
    this.firstFinalize = bug.gateFinalize;
    project.byApprover('memory', 'reject', bug.id);
    project.push(bug.branch);
    bug.gates.set('rejected', project.pullCheck(bug.branch, bug));
    project.work('src/fix.txt', `${bug.id}: its second fix`);
    project.wf('memory', 'submit', bug.id);
    bug.approve = project.byApprover('memory', 'approve', bug.id);
    project.push(bug.branch);
    bug.gates.set('approved-again', project.pullCheck(bug.branch, bug));
    this.firstRefusal = this.gateOn(this.first);
    // The second run, started on the integration branch and merged into the bug's branch.
    project.onIntegration();
    this.second = (JSON.parse(project.wf('workflow', 'start', BUG.loop, '--format', 'json')) as
      { instance: { id: string } }).instance.id;
    project.push(project.integration);
    project.git('switch', '--quiet', bug.branch);
    project.git('merge', '--quiet', '--no-ff', '--no-edit', project.integration);
    this.secondRefusal = this.gateOn(this.second);
    this.read('before the second open');
    project.finalize(BUG, 'open', bug, this.second);
    this.gateStep = project.nextStep(this.second);
    bug.gateFinalize = project.finalize(BUG, 'gate', bug, this.second);
    project.push(bug.branch);
    bug.gates.set('final', project.pullCheck(bug.branch, bug));
    this.read('gated');
  }

  /** The bug merged; `merge` recorded on the second run, the bug closed, then on the first. */
  merge(): void {
    const { project, bug } = this;
    project.forgeMerge(bug);
    project.onIntegration();
    project.finalize(BUG, 'merge', bug, this.second);
    this.read('merge on the second');
    project.byApprover('memory', 'approve', bug.id);
    this.read('closed');
    project.finalize(BUG, 'merge', bug, this.first);
    this.read('merge on both');
    project.push(project.integration);
  }

  /** `workflow end` on the second run at HEAD. */
  tryEnd(): Gate {
    return this.project.attempt('workflow', 'end', this.second);
  }
}

const VARIANTS = [
  { id: 'base-only', domain: 'petrel-atlas.example' },
  { id: 'with-kanban', domain: 'kittiwake-rides.example' },
];

for (const variant of VARIANTS) {
  describe(`the pull request merge end to end on ${variant.id} (task-128, criterion 1)`, () => {
    // Built in `before`, so that a variant a test-name pattern skips leaves no folder behind.
    let built: Project | undefined;
    const project = (): Project => {
      assert.ok(built !== undefined, `the ${variant.id} fixture is built`);
      return built;
    };
    const refusals = new Map<string, { run: Command; written: boolean; argv: string[] }>();
    let secondRun: SecondRun | undefined;
    let diagnostics: unknown;
    /** The third task as its first approve and gate left it. */
    let firstRound: Item | undefined;
    const item = (label: string): Item => {
      const found = project().items.get(label);
      assert.ok(found !== undefined, `the item ${label} was driven`);
      return found;
    };

    before(() => {
      built = new Project(variant.id, variant.domain);
      project().build();
      const integration = project().integration;
      diagnostics = (JSON.parse(project().wf('workflow', 'list', '--format', 'json')) as
        { diagnostics: unknown }).diagnostics;

      // The first task: the gate, the merge, the comparison, done after merge.
      const first = project().toReview(TASK, 'First item', 'first');
      project().open(first);
      first.gateStep = project().nextStep(project().instance(TASK));
      first.gates.set('review', project().pullCheck(first.branch, first));
      project().approveAndGate(first, '');
      // A task moved to done before its merge, on a branch of its own: never pushed.
      project().git('switch', '--quiet', '--create', `early-done/${first.id}`, first.branch);
      project().wf('memory', 'submit', first.id);
      first.gates.set('done-early', project().pullCheck(`early-done/${first.id}`, first));
      project().git('switch', '--quiet', integration);
      project().merge(first);
      project().records(first);

      // The second task: rejected from in-review, then resubmitted; squash and rebase refused.
      const second = project().toReview(TASK, 'Second item', 'second');
      project().open(second);
      project().byApprover('memory', 'reject', second.id);
      project().push(second.branch);
      second.gates.set('rejected', project().pullCheck(second.branch, second));
      project().wf('memory', 'submit', second.id);
      project().approveAndGate(second, '');
      // The first way back: work after the approve, then its revert.
      project().addLater(second, '');
      project().revertLater(second);
      for (const method of ['--squash', '--rebase']) {
        const pull = project().forge.readPull(second.number);
        const tip = project().originTip();
        const run = project().forgeRun('forge.merge_pr', { pr: String(second.number) }, method);
        refusals.set(`${variant.id}${method}`, { run, written: JSON.stringify(
          project().forge.readPull(second.number)) !== JSON.stringify(pull)
          || project().originTip() !== tip, argv: run.argv });
      }
      project().merge(second);
      project().records(second);

      if (project().software) {
        // The third way back: a bug rejected after its gate, gated again by a second run.
        const again = project().toReview(BUG, 'Another bug', 'again');
        project().open(again);
        secondRun = new SecondRun(project(), again);
        secondRun.gate();
        secondRun.merge();

        // A bug the same way, taken by pull-request-bug-loop, its steps recorded on the first run
        // while the second is still open.
        const bug = project().toReview(BUG, 'A bug', 'bug');
        secondRun.read('another bug in review');
        secondRun.endRefusal = secondRun.tryEnd();
        project().open(bug);
        bug.gates.set('review', project().pullCheck(bug.branch, bug));
        project().approveAndGate(bug, '');
        project().git('switch', '--quiet', '--create', `rejected/${bug.id}`, bug.branch);
        project().byApprover('memory', 'reject', bug.id);
        bug.gates.set('rejected', project().pullCheck(`rejected/${bug.id}`, bug));
        project().git('switch', '--quiet', integration);
        project().merge(bug);
        project().records(bug);
        secondRun.read('the other bug closed');
        secondRun.end = secondRun.tryEnd();
        secondRun.read('ended');
        project().push(integration);
      }

      // The third task: a one-parent commit standing for its squash.
      const third = project().toReview(TASK, 'Third item', 'third');
      project().open(third);
      // The second way back, before it: work after the approve, the branch taken back.
      project().approveAndGate(third, 'first-');
      project().addLater(third, 'first-');
      firstRound = { ...third };
      project().takeBack(third);
      project().approveAndGate(third, '');
      project().git('switch', '--quiet', integration);
      project().git('merge', '--quiet', '--ff-only', `origin/${integration}`);
      const tip = project().head();
      project().git('merge', '--quiet', '--squash', third.branch);
      project().repo.commitIndex(`${third.id}: ${third.title} (#${third.number})`);
      const squash = project().head();
      project().push(integration);
      const pull = project().forge.readPull(third.number);
      project().forge.writePull({ ...pull, state: 'MERGED', mergeCommit: squash,
        mergedAt: MERGE_DATE, headRefOid: project().at(project().origin, 'rev-parse',
          `refs/heads/${third.branch}`).trim(),
        commits: lines(project().git('rev-list', '--reverse', `${tip}..${third.branch}`)) });
      third.before = tip;
      third.after = squash;
      third.gates.set('push-squash', project().pushCheck(tip, squash));
    });

    after(() => built?.dispose());

    it('copies the extras to their README targets, the CI file set to the branch', () => {
      for (const [, to] of EXTRAS) {
        assert.ok(project().git('ls-files', to).trim() === to, `${to} is committed`);
      }
      assert.ok(project().ci.includes(`branches: [${project().integration}]`)
        && project().ci.includes(`GATE_BRANCH: ${project().integration}`),
      'the CI file\'s branch filters and GATE_BRANCH name the integration branch');
    });

    it('opens the pull request with the composed binding, `to` the integration branch', () => {
      const first = item('first');
      assert.deepEqual(first.open?.argv, ['gh', 'pr', 'create', '--base', project().integration,
        '--head', first.branch, '--title', `${first.id}: ${first.title}`, '--body-file', TEMPLATE],
      'forge.open_pr\'s command, its tokens filled');
      const pull = project().forge.readPull(first.number);
      assert.deepEqual([pull.baseRefName, pull.headRefName, pull.title],
        [project().integration, first.branch, `${first.id}: ${first.title}`],
      'the stored pull request: base, head and title');
    });

    it('takes a task that reaches review after the main\'s start (pull-request-loop)', () => {
      const first = item('first');
      assert.equal(first.nextKey, `${TASK.sub}.open@task:${first.id}`,
        'workflow next gives the open of the task in review');
    });

    it('workflow list gives no diagnostic; next at gate gives forge.check_gate, manual', () => {
      assert.deepEqual(diagnostics, [], 'workflow list\'s diagnostics');
      const { gateStep } = item('first');
      assert.equal(gateStep?.key, stepOf(item('first'), 'gate'), 'the step after open');
      assert.deepEqual(gateStep?.actions.map((each) => [each.token, each.binding.kind]),
        [['forge.check_gate', 'manual']], 'gate\'s action and its binding');
    });

    it('a way back: work after the approve fails, and passes once reverted', () => {
      const second = item('second');
      fails(result(second, 'later'), [laterLine(second, second.approve)], 'work added');
      passes(result(second, 'reverted'), approvedLine(second), 'the work reverted');
    });

    it('a way back: a task\'s branch taken back, approved and gated again passes', () => {
      const third = item('third');
      fails(result(third, 'first-later'), [laterLine(third, firstRound?.approve)], 'work added');
      assert.notEqual(third.approve, firstRound?.approve, 'a new approve');
      assert.notEqual(third.gateFinalize, firstRound?.gateFinalize, 'a new gate\'s finalize');
      assert.equal(project().isAncestor(firstRound?.approve ?? '', third.approve ?? ''), false,
        'the first approve is not on the branch any more');
      fails(result(third, 'approved'), [noFinalize(third)], 'approved again, no finalize');
      passes(result(third, 'final'), approvedLine(third), 'approved and gated again');
    });

    it('the gate: fails before the approve and before the finalize, each line on stderr', () => {
      const first = item('first');
      fails(result(first, 'review'), [
        lastChange(first.id, 'submit in-progress → in-review', 'approved'), noFinalize(first)],
      'in review, no finalize');
    });

    it('the gate: fails after the approve with no finalize', () => {
      const first = item('first');
      const gate = result(first, 'approved');
      fails(gate, [noFinalize(first)], 'approved, no finalize');
      assert.ok(!gate.stderr.some((line) => line.includes('the last state change')),
        `approved: no line on the state change: ${JSON.stringify(gate.stderr)}`);
    });

    it('the gate: passes after the approve and the finalize', () => {
      const first = item('first');
      passes(result(first, 'final'), approvedLine(first), 'approved and finalized');
    });

    it('a task rejected from in-review fails, then passes once resubmitted, approved, gated',
      () => {
        const second = item('second');
        fails(result(second, 'rejected'), [
          lastChange(second.id, 'reject in-review → in-progress', 'approved')], 'rejected');
        passes(result(second, 'final'), approvedLine(second), 'resubmitted, approved, gated');
      });

    it('a task moved to done before its merge fails, its approve and finalize present', () => {
      const first = item('first');
      const gate = result(first, 'done-early');
      fails(gate, [lastChange(first.id, 'submit approved → done', 'approved'),
        `${first.id}: at done, not at approved`], 'done before the merge');
      assert.ok(!gate.stderr.includes(PREFIX + noFinalize(first)),
        `done before the merge: the finalize is found: ${JSON.stringify(gate.stderr)}`);
    });

    it('the merge: through forge.merge_pr, first parent the old tip, second the branch', () => {
      const first = item('first');
      assert.deepEqual(first.mergeRun?.argv, ['gh', 'pr', 'merge', String(first.number),
        '--merge'], 'forge.merge_pr\'s command, its token filled');
      const pull = project().forge.readPull(first.number);
      assert.deepEqual([pull.state, pull.mergeCommit], ['MERGED', first.after],
        'the pull request merged, its merge commit the integration branch\'s new tip');
      assert.deepEqual(first.parents, [first.before, first.head],
        'the merge commit\'s parents: the old tip, then the item\'s branch');
    });

    it('the merge: the push check passes on the merge\'s push', () => {
      passes(result(item('first'), 'push-merge'), 'push: 1 first-parent commits checked',
        'the merge\'s push');
    });

    it('the merge: WingFoil reads the forge\'s merge as a local --no-ff merge', () => {
      const first = item('first');
      assertHistory(first);
      assert.deepEqual(first.forge?.state, first.local?.state, 'the item\'s state');
      assert.deepEqual((first.forge?.state as { status?: string } | undefined)?.status,
        'approved', 'the item at approved at the merge');
      assert.deepEqual(first.forge?.status, first.local?.status, 'workflow status of the main');
      assert.deepEqual(first.forge?.next, first.local?.next, 'workflow next of the main');
    });

    it('done after merge: the task moved approved → done after merge\'s finalize', () => {
      const first = item('first');
      const changes = (first.closedHistory ?? []).filter((entry) => entry.from !== entry.to);
      const last = changes.at(-1);
      assert.deepEqual([last?.operation, last?.from, last?.to], ['submit', 'approved', 'done'],
        'the last state change: the submit approved → done');
      assert.equal(last?.sha, first.closing, 'that change is the done\'s commit');
      assert.ok(first.mergeFinalize !== undefined && first.closing !== undefined
        && first.after !== undefined && project().isAncestor(first.after, first.mergeFinalize)
        && project().isAncestor(first.mergeFinalize, first.closing)
        && first.mergeFinalize !== first.closing,
      'the order: the merge commit, merge\'s finalize, then the done');
    });

    it('the records after merge: a pull request carrying them fails its check', () => {
      const first = item('first');
      fails(result(first, 'records-pull'), [
        lastChange(first.id, 'submit approved → done', 'approved'),
        `${first.id}: at done, not at approved`], 'a pull request of the records');
    });

    it('the records after merge: their direct push passes the push check', () => {
      for (const label of ['first', 'second']) {
        passes(result(item(label), 'push-records'), 'push: 2 first-parent commits checked',
          `${label}: the records' direct push`);
      }
    });

    it('a squash and a rebase: refused by the fake forge, nothing written', () => {
      const second = item('second');
      for (const method of ['--squash', '--rebase']) {
        const refusal = refusals.get(`${variant.id}${method}`);
        assert.ok(refusal !== undefined, `${method} was tried`);
        assert.equal(refusal.run.code, 1, `${method}: exit 1; stderr ${refusal.run.stderr}`);
        assert.deepEqual(refusal.argv, ['gh', 'pr', 'merge', String(second.number), method],
          `${method}: the binding's command with ${method} for --merge`);
        assert.match(refusal.run.stderr, method === '--squash' ? /Squash merges are not allowed/
          : /Rebase merges are not allowed/, `${method}: the refusal's message`);
        assert.equal(refusal.written, false, `${method}: the store and the branch unchanged`);
      }
      passes(result(second, 'push-merge'), 'push: 1 first-parent commits checked',
        'the second task merged with --merge after the refusals');
    });

    it('a one-parent commit standing for a squash fails the push check with its number', () => {
      const third = item('third');
      fails(result(third, 'push-squash'), [`${short(third.after)}: created from pull request `
        + `#${third.number}, a squash or a rebase`], 'the squash\'s push');
    });

    if (variant.id === 'with-kanban') {
      describe('with software, a way back: a bug rejected after its gate (task-134)', () => {
        const flow = (): SecondRun => {
          assert.ok(secondRun !== undefined, 'the second run was driven');
          return secondRun;
        };

        it('rejected, then approved again, the first gate\'s finalize does not stand', () => {
          const bug = item('again');
          fails(result(bug, 'rejected'), [
            lastChange(bug.id, 'reject resolved → in-progress', 'resolved')], 'rejected');
          fails(result(bug, 'approved-again'), [`${bug.id}: the gate's finalize `
            + `${short(flow().firstFinalize)} does not descend from the approve `
            + short(bug.approve)], 'fixed and approved again');
          assert.notEqual(bug.approve, flow().firstApprove, 'a new approve');
        });

        it('the first run refuses the gate again, the second until its own open', () => {
          for (const refusal of [flow().firstRefusal, flow().secondRefusal]) {
            assert.equal(refusal?.code, 1, 'workflow finalize exits 1');
            assert.ok(refusal.stderr.some((line) => line.includes('is not on the frontier')),
              JSON.stringify(refusal.stderr));
          }
          assert.deepEqual(flow().at('before the second open', flow().second).offers,
            [stepOf(item('again'), 'open')], 'the second run offers the bug\'s open');
        });

        it('the second run at gate gives forge.check_gate, manual', () => {
          const step = flow().gateStep;
          assert.equal(step?.key, stepOf(item('again'), 'gate'), 'the step after its open');
          assert.deepEqual(step?.actions.map((each) => [each.token, each.binding.kind]),
            [['forge.check_gate', 'manual']], 'gate\'s action and its binding');
        });

        it('gated by the second run it passes, and so does the push of its merge', () => {
          const bug = item('again');
          passes(result(bug, 'final'), approvedLine(bug), 'gated by the second run');
          passes(result(bug, 'push-merge'), 'push: 1 first-parent commits checked',
            'the bug\'s merge push');
        });

        it('both runs offer merge until each has it recorded, the bug closed included', () => {
          const { first, second } = flow();
          const merge = [stepOf(item('again'), 'merge')];
          for (const run of [first, second]) {
            assert.deepEqual(flow().at('gated', run), { complete: false, offers: merge }, run);
          }
          for (const label of ['merge on the second', 'closed']) {
            assert.deepEqual(flow().at(label, first), { complete: false, offers: merge }, label);
            assert.deepEqual(flow().at(label, second), { complete: true, offers: [] }, label);
          }
          for (const run of [first, second]) {
            assert.deepEqual(flow().at('merge on both', run), { complete: true, offers: [] }, run);
          }
        });

        it('the second run takes another bug in review, and ends once it is closed', () => {
          const { first, second } = flow();
          assert.deepEqual(flow().at('another bug in review', second),
            { complete: false, offers: [stepOf(item('bug'), 'open')] }, 'the other bug\'s open');
          assert.equal(flow().endRefusal?.code, 1, 'workflow end exits 1');
          assert.ok(flow().endRefusal?.stderr.some((line) => line.includes('is not complete')),
            JSON.stringify(flow().endRefusal?.stderr));
          assert.equal(flow().at('the other bug closed', second).complete, true, 'complete again');
          assert.equal(flow().end?.code, 0, `workflow end exits 0: ${flow().end?.stderr.join()}`);
          const ended = flow().readings.get('ended');
          assert.ok(ended?.open.has(second) === false, 'the second run is no longer open');
          assert.equal(ended?.active, first, 'the first run is the active one');
        });
      });

      describe('with software: a bug the same way', () => {
        it('pull-request-bug-loop takes the bug at review, the forge on its binding', () => {
          const bug = item('bug');
          assert.equal(bug.nextKey, `${BUG.sub}.open@bug:${bug.id}`,
            'workflow next gives the bug\'s open');
          assert.deepEqual(bug.open?.argv, ['gh', 'pr', 'create', '--base', project().integration,
            '--head', bug.branch, '--title', `${bug.id}: ${bug.title}`, '--body-file',
            TEMPLATE], 'forge.open_pr\'s command for the bug');
        });

        it('the gate: fails in review, fails resolved with no finalize, passes after both',
          () => {
            const bug = item('bug');
            fails(result(bug, 'review'), [
              lastChange(bug.id, 'submit in-progress → in-review', 'resolved'), noFinalize(bug)],
            'the bug in review');
            fails(result(bug, 'approved'), [noFinalize(bug)], 'the bug resolved, no finalize');
            passes(result(bug, 'final'), approvedLine(bug), 'the bug resolved and finalized');
          });

        it('a bug rejected from resolved after its gate\'s finalize fails', () => {
          const bug = item('bug');
          fails(result(bug, 'rejected'), [
            lastChange(bug.id, 'reject resolved → in-progress', 'resolved'),
            `${bug.id}: at in-progress, not at resolved`], 'the bug rejected');
        });

        it('the merge: parents, push check, and the readings of a local --no-ff merge', () => {
          const bug = item('bug');
          assert.deepEqual(bug.parents, [bug.before, bug.head], 'the merge commit\'s parents');
          passes(result(bug, 'push-merge'), 'push: 1 first-parent commits checked',
            'the bug\'s merge push');
          assertHistory(bug);
          assert.deepEqual(bug.forge?.state, bug.local?.state, 'the bug\'s state');
          assert.deepEqual((bug.forge?.state as { status?: string } | undefined)?.status,
            'resolved', 'the bug at resolved at the merge');
          assert.deepEqual(bug.forge?.status, bug.local?.status, 'workflow status of the main');
          assert.deepEqual(bug.forge?.next, bug.local?.next, 'workflow next of the main');
        });

        it('closed after merge: the approve resolved → closed after merge\'s finalize, pushed',
          () => {
            const bug = item('bug');
            const changes = (bug.closedHistory ?? []).filter((entry) => entry.from !== entry.to);
            const last = changes.at(-1);
            assert.deepEqual([last?.operation, last?.from, last?.to],
              ['approve', 'resolved', 'closed'], 'the last state change: the approve to closed');
            assert.ok(bug.mergeFinalize !== undefined && bug.closing !== undefined
              && project().isAncestor(bug.mergeFinalize, bug.closing)
              && bug.mergeFinalize !== bug.closing, 'merge\'s finalize, then the closed');
            passes(result(bug, 'push-records'), 'push: 2 first-parent commits checked',
              'the bug\'s records pushed directly');
            fails(result(bug, 'records-pull'), [`${bug.id}: at closed, not at resolved`],
              'a pull request of the bug\'s records');
          });
      });
    }
  });
}
