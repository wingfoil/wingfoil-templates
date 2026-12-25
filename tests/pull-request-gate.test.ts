// task-125 (plan-108, criteria 5 and 10; its Design's red step 2): the merge gate's script run as
// a process on one fixture repository, composed from the with-kanban example and committed, its
// items driven with the pinned WingFoil CLI by the agent's identity and approved by the approver's,
// the gate's finalizes recorded by `workflow finalize`. Each case is a branch of its own; the
// script runs at that branch with no forge. Case 16 (two items) follows the approver's rulings on
// the Design's open readings 1 and 2; the non-merge commit of a push is in
// tests/pull-request-merge-e2e.test.ts (task-128). task-134 (bug-021): both loops start on the
// integration branch, before the items' branches; the cases of its criteria 2 and 3, on the content
// approved, run on a pull request with its integration point set and on the push of its merge.
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import {
  cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { after, before, describe, it } from 'node:test';

import { loadCatalog } from '../src/catalog';
import { composeDocuments } from '../src/compose-documents';
import { planOutput, writeOutput } from '../src/output';
import { loadYamlFile } from '../src/yaml-load';

import { DatedRepo } from './support/dated-repo';
import { FIXTURES, FIXTURE_CATALOG, REPO_ROOT } from './support/paths';

const SCRIPT = join(REPO_ROOT, 'packs', 'governance', 'pull-request-merge', 'extras', 'scripts',
  'pull-request-gate.mjs');
/** The pinned WingFoil CLI (package.json's devDependency). */
const CLI = join(REPO_ROOT, 'node_modules', 'wingfoil', 'dist', 'cli.js');
const EXAMPLE = 'examples/pull-request-merge/with-kanban/example.yaml';
const PREFIX = 'pull-request-gate: ';
const TASK = 'task-001-first-item';
const BUG = 'bug-001-a-bug';
const TASK_SUB = 'pull-request-integration';
const BUG_SUB = 'pull-request-bug-integration';
/** A pull request's body naming no item. */
const BODY = 'A pull request.';

interface Example {
  packs: string[];
  parameters: Record<string, string | number | boolean>;
}

interface Identity {
  name: string;
  email: string;
}

interface Gate {
  code: number | null;
  stdout: string[];
  stderr: string[];
}

const example = loadYamlFile(join(FIXTURES, EXAMPLE), EXAMPLE).data as Example;
const INTEGRATION = String(example.parameters['integration_branch']);
const AGENT: Identity = { name: String(example.parameters['agent_name']),
  email: 'agent@kittiwake-rides.example' };
const APPROVER: Identity = { name: String(example.parameters['approver_name']),
  email: String(example.parameters['approver_email']) };

const scratch = mkdtempSync(join(tmpdir(), 'pull-request-gate-'));
const repo = new DatedRepo();
/** The commits the cases name, by label. */
const sha = new Map<string, string>();
/** The run of each loop, started on the integration branch. */
const runs = new Map<string, string>();
/** The clones of the review's findings 2 and 4, by name. */
const clones = new Map<string, string>();
/** The gate's PATH: git, and a gh that fails, so that no case reaches a forge. */
const BIN = join(scratch, 'bin');
const ZERO = '0'.repeat(40);
/** The integration branch's ref a pull request's check reads. */
const ORIGIN = `refs/remotes/origin/${INTEGRATION}`;
/** The task's file. */
const TASK_FILE = `docs/memory/task/${TASK}.md`;
/** A source file of the project, which the task's own work changes. */
const FARES = 'src/fares.txt';
/** The run log `wingfoil agent execute` commits for the task. */
const RUN_LOG = `docs/runs/${TASK}.jsonl`;

/** The source file's text: its first and last lines far enough apart for git to merge both. */
function fares(first: string, last: string): string {
  return [first, 'a', 'b', 'c', 'd', 'e', 'f', last, ''].join('\n');
}

after(() => {
  repo.dispose();
  rmSync(scratch, { recursive: true, force: true });
});

function as(who: Identity): void {
  repo.git(['config', 'user.name', who.name]);
  repo.git(['config', 'user.email', who.email]);
}

function head(): string {
  return repo.git(['rev-parse', 'HEAD']).trim();
}

/** A WingFoil command in the fixture repository; it must exit 0. */
function wingfoil(...args: string[]): string {
  const result = spawnSync(process.execPath, [CLI, ...args], { cwd: repo.dir, env: repo.env,
    encoding: 'utf8' });
  assert.equal(result.status, 0, `wingfoil ${args.join(' ')}: ${result.stderr}`);
  return result.stdout;
}

/** The approver's command, then the agent's identity back; the commit it writes. */
function byApprover(...args: string[]): string {
  as(APPROVER);
  try {
    wingfoil(...args, '--reason', 'the fixture\'s approval');
  } finally {
    as(AGENT);
  }
  return head();
}

function branch(name: string, from: string): void {
  repo.git(['switch', '--quiet', '--create', name, from]);
}

/** A loop's one run, started at the integration branch's first commits. */
function startLoop(loop: string): void {
  const started = JSON.parse(wingfoil('workflow', 'start', loop, '--format', 'json')) as
    { instance: { id: string } };
  runs.set(loop, started.instance.id);
}

/** The pull request's open and gate steps, recorded by `workflow finalize`; the gate's commit. */
function finalizeGate(loop: string, sub: string, element: string): string {
  const instance = runs.get(loop);
  assert.ok(instance !== undefined, `a run of ${loop}`);
  wingfoil('workflow', 'finalize', instance, '--step', `${sub}.open@${element}`);
  wingfoil('workflow', 'finalize', instance, '--step', `${sub}.gate@${element}`);
  return head();
}

/** A merge commit with no fast-forward, its message as GitHub writes a pull request's. */
function merge(from: string, number: number, title: string): string {
  repo.git(['merge', '--quiet', '--no-ff', '--no-edit', '-m',
    `Merge pull request #${number} from kittiwake/item-${number}`, '-m', title, from]);
  return head();
}

function realGit(): string {
  const git = (process.env['PATH'] ?? '').split(delimiter).map((each) => join(each, 'git'))
    .find((each) => existsSync(each));
  assert.ok(git !== undefined, 'git on the PATH');
  return git;
}

/** The fixture: one composed repository, a branch per state the cases read. */
function build(): void {
  mkdirSync(BIN);
  symlinkSync(realGit(), join(BIN, 'git'));
  writeFileSync(join(BIN, 'gh'), '#!/bin/sh\necho "gh: not in this test" >&2\nexit 3\n',
    { mode: 0o755 });
  const catalog = loadCatalog(FIXTURE_CATALOG);
  const out = join(scratch, 'composed');
  writeOutput(out, planOutput(composeDocuments(REPO_ROOT, catalog, example.packs,
    example.parameters), catalog));
  repo.git(['symbolic-ref', 'HEAD', `refs/heads/${INTEGRATION}`]);
  cpSync(out, repo.dir, { recursive: true });
  as(AGENT);
  repo.write(FARES, fares('one', 'two'));
  repo.commitAll('the composed with-kanban project');
  startLoop('pull-request-loop');
  startLoop('pull-request-bug-loop');
  sha.set('base', head());

  // The task: in review, then approved, then its gate finalized.
  branch('task-review', commit('base'));
  wingfoil('memory', 'add', '--type', 'task', '--title', 'First item');
  const text = repo.git(['show', `HEAD:${TASK_FILE}`]);
  // Kanban's submit needs a task's release field (`n/a — <reason>` until it is planned).
  repo.write(TASK_FILE, text.replace('\nstatus: draft\n',
    '\nstatus: draft\nrelease: "n/a — fixture"\n'));
  repo.commitAll(`${TASK}: its release field`);
  wingfoil('memory', 'submit', TASK);
  byApprover('memory', 'approve', TASK);
  wingfoil('memory', 'submit', TASK);
  wingfoil('memory', 'submit', TASK);
  sha.set('task-submit', head());
  branch('task-approved', 'task-review');
  sha.set('task-approve', byApprover('memory', 'approve', TASK));
  branch('task-final', 'task-approved');
  sha.set('task-finalize', finalizeGate('pull-request-loop', TASK_SUB, `task:${TASK}`));

  // Case 7: the gate finalized in review, then the approve.
  branch('task-early', 'task-review');
  sha.set('early-finalize', finalizeGate('pull-request-loop', TASK_SUB, `task:${TASK}`));
  sha.set('early-approve', byApprover('memory', 'approve', TASK));

  // Case 8: the gate finalized in review, then the reject.
  branch('task-rejected', 'task-review');
  finalizeGate('pull-request-loop', TASK_SUB, `task:${TASK}`);
  sha.set('task-reject', byApprover('memory', 'reject', TASK));

  // Case 9: past approved, to done.
  branch('task-done', 'task-final');
  wingfoil('memory', 'submit', TASK);

  // The bug: resolved, then its gate finalized.
  branch('bug-resolved', commit('base'));
  wingfoil('memory', 'add', '--type', 'bug', '--title', 'A bug');
  wingfoil('memory', 'submit', BUG);
  for (let gate = 0; gate < 3; gate += 1) byApprover('memory', 'approve', BUG);
  wingfoil('memory', 'submit', BUG);
  sha.set('bug-approve', byApprover('memory', 'approve', BUG));
  branch('bug-final', 'bug-resolved');
  sha.set('bug-finalize', finalizeGate('pull-request-bug-loop', BUG_SUB, `bug:${BUG}`));

  // Case 11: the task sub's trailer on a bug, as no engine writes it.
  branch('bug-task-trailer', 'bug-resolved');
  repo.git(['commit', '--quiet', '--allow-empty', '-m',
    `workflow: finalize pull-request-loop-1-plan ${TASK_SUB}.gate@bug:${BUG}`, '-m',
    [`WingFoil-Phase: ${TASK_SUB}.gate completed`, 'WingFoil-Instance: pull-request-loop-1-plan',
      `WingFoil-Element: bug:${BUG}`].join('\n')]);

  // Case 12: the bug rejected from resolved after its approve.
  branch('bug-rejected', 'bug-final');
  sha.set('bug-reject', byApprover('memory', 'reject', BUG));

  // The pushes to the integration branch, each a merge commit of a pull request.
  branch('push-passes', commit('base'));
  sha.set('merge-passes', merge('task-final', 1, `${TASK}: First item`));
  branch('push-fails', commit('base'));
  sha.set('merge-fails', merge('task-approved', 2, `${TASK}: First item`));
  branch('push-other', commit('base'));
  sha.set('merge-bug', merge('bug-final', 3, `${BUG}: A bug`));
  sha.set('merge-other', merge('task-final', 4, `${BUG}: A bug`));

  // Case 16: one pull request bringing two items' gate finalizes, and a merge of three parents.
  branch('two-items', 'task-final');
  repo.git(['merge', '--quiet', '--no-ff', '--no-edit', '-m', 'both items', 'bug-final']);
  branch('push-two', commit('base'));
  sha.set('merge-two', merge('two-items', 5, `${TASK}: First item`));
  branch('push-octopus', commit('base'));
  repo.git(['merge', '--quiet', '--no-ff', '--no-edit', '-m', 'Merge two pull requests at once',
    'task-final', 'bug-final']);
  sha.set('merge-octopus', head());
  assert.equal(repo.git(['rev-list', '--parents', '-n', '1', 'HEAD']).trim().split(' ').length,
    4, 'the octopus merge has three parents');

  // The review's finding 3: the bug's finalized branch merged into the approved task's branch.
  branch('task-borrowed', 'task-approved');
  repo.git(['merge', '--quiet', '--no-ff', '--no-edit', '-m', 'the bug\'s branch', 'bug-final']);
  // The review's finding 4: the task's finalized branch updated from a trunk where the bug is
  // already merged.
  branch('task-updated', 'task-final');
  repo.git(['merge', '--quiet', '--no-ff', '--no-edit', '-m', 'trunk into the branch',
    commit('merge-bug')]);

  // The origins of the review's findings 2 and 4: each a bare repository, its HEAD on trunk,
  // and a clone, so that refs/remotes/origin/HEAD names the integration branch. `seed` holds the
  // composed project, so that a zero before's range reads only what trunk adds to it.
  clones.set('origin-fails', clone('origin-fails', { trunk: 'merge-fails', seed: 'base' }));
  clones.set('origin-passes', clone('origin-passes', { trunk: 'merge-passes', seed: 'base' }));
  clones.set('origin-merged', clone('origin-merged', { trunk: 'merge-bug' }, ['task-updated']));
}

/** A bare origin holding these branches at these commits, and a clone of it with `fetched`. */
function clone(name: string, branches: Record<string, string>, fetched: string[] = []): string {
  const bare = join(scratch, `${name}.git`);
  const dir = join(scratch, name);
  repo.git(['init', '--quiet', '--bare', '--initial-branch', INTEGRATION, bare]);
  for (const [each, label] of Object.entries(branches)) {
    repo.git(['push', '--quiet', bare, `${commit(label)}:refs/heads/${each}`]);
  }
  repo.git(['clone', '--quiet', bare, dir]);
  for (const each of fetched) {
    repo.git(['-C', dir, 'fetch', '--quiet', repo.dir, `${each}:${each}`]);
  }
  assert.equal(repo.git(['-C', dir, 'symbolic-ref', 'refs/remotes/origin/HEAD']).trim(),
    `refs/remotes/origin/${INTEGRATION}`, `${name}: origin/HEAD names ${INTEGRATION}`);
  return dir;
}

function commit(label: string): string {
  const found = sha.get(label);
  assert.ok(found !== undefined, `a commit ${label}`);
  return found;
}

function short(label: string): string {
  return commit(label).slice(0, 7);
}

/** The script at a branch, with only the environment the Design names. */
function gate(at: string, variables: Record<string, string>, dir = repo.dir): Gate {
  repo.git(['-C', dir, 'switch', '--quiet', at]);
  const env = Object.fromEntries(Object.entries(repo.env)
    .filter(([key]) => !key.startsWith('GATE_') && !key.startsWith('GH_')));
  const result = spawnSync(process.execPath, [SCRIPT], { cwd: dir, encoding: 'utf8',
    env: { ...env, PATH: [BIN, dirname(process.execPath)].join(delimiter),
      GATE_WINGFOIL_CLI: CLI, ...variables } });
  const lines = (text: string): string[] => text.split('\n').filter((line) => line !== '');
  return { code: result.status, stdout: lines(result.stdout), stderr: lines(result.stderr) };
}

function pullRequest(at: string, title: string, body: string): Gate {
  return gate(at, { GATE_EVENT: 'pull_request', GATE_TITLE: title, GATE_BODY: body });
}

function push(at: string, before: string, after: string): Gate {
  return gate(at, { GATE_EVENT: 'push', GATE_BEFORE: commit(before), GATE_AFTER: commit(after),
    GATE_BRANCH: INTEGRATION });
}

/** A push of a new branch (a zero before) in a clone, or in the fixture repository. */
function pushNew(at: string, after: string, dir = repo.dir): Gate {
  return gate(at, { GATE_EVENT: 'push', GATE_BEFORE: ZERO, GATE_AFTER: commit(after),
    GATE_BRANCH: INTEGRATION }, dir);
}

function cloneDir(name: string): string {
  const dir = clones.get(name);
  assert.ok(dir !== undefined, `a clone ${name}`);
  return dir;
}

/** An environment fault: exit 2, a line naming what is missing. */
function refuses(result: Gate, line: RegExp): void {
  assert.equal(result.code, 2, `exit 2; stdout: ${result.stdout.join(' | ')}; stderr: `
    + result.stderr.join(' | '));
  assert.ok(result.stderr.some((each) => line.test(each)), `stderr holds ${String(line)}: `
    + JSON.stringify(result.stderr));
}

function passes(result: Gate, line: string): void {
  assert.equal(result.code, 0, `exit 0; stderr: ${result.stderr.join(' | ')}`);
  assert.ok(result.stdout.includes(line), `stdout holds ${JSON.stringify(line)}: `
    + JSON.stringify(result.stdout));
}

function fails(result: Gate, line: string | RegExp): void {
  assert.equal(result.code, 1, `exit 1; stderr: ${result.stderr.join(' | ')}`);
  const found = typeof line === 'string' ? result.stderr.includes(`${PREFIX}${line}`)
    : result.stderr.some((each) => line.test(each));
  assert.ok(found, `stderr holds ${typeof line === 'string' ? JSON.stringify(PREFIX + line)
    : String(line)}: ${JSON.stringify(result.stderr)}`);
}

function lastChange(id: string, change: string, at: string, state: string): string {
  return `${id}: the last state change is ${change} at ${short(at)}, not the approve to ${state}`;
}

function approvedLine(element: string, approve: string, finalize: string): string {
  return `${element} approved at ${short(approve)}, its gate finalized at ${short(finalize)}`;
}

// The cases of task-134's criteria 2 and 3. The commits git makes after an approve carry dates of
// their own, a minute apart and later than every commit WingFoil writes, so that no case rests on
// the clock and a child is never older than its parent.

/** A case's pull request: its branch, the integration point it is read against, its approve. */
interface Case {
  branch: string;
  point: string;
  approve: string;
  id: string;
}

/** What a line on the content names: files, and the commits or, with none, the merges. */
interface Cause {
  says: 'differ' | 'in conflict';
  files: string[];
  changedBy?: string[];
  merges?: string[];
}

const cases = new Map<string, Case>();
/** The folder the script's temporary files go to in these cases. */
const TEMPORARY = join(scratch, 'tmp');
/** A PATH's folder with a git older than 2.38. */
const OLD_GIT = join(scratch, 'old-git');
const OLD_GIT_USAGE = 'usage: git merge-tree <base-tree> <branch1> <branch2>';
let ticks = 0;

function tick(): number {
  ticks += 1;
  return Number(repo.git(['log', '-1', '--format=%ct', commit('base')])) + 86_400 + 60 * ticks;
}

/** A source file written and committed on the current branch; the commit's label is `label`. */
function change(label: string, path: string, text = `${label}\n`): void {
  repo.write(path, text);
  sha.set(label, repo.commitAt(tick(), `the change ${label}`));
}

/** A merge by git alone, never a fast-forward. */
function mergeIn(label: string, from: string, ...options: string[]): void {
  repo.gitAt(tick(), ['merge', '--quiet', '--no-ff', '--no-edit', ...options, '-m',
    `the merge ${label}`, commit(from)]);
  sha.set(label, head());
}

/** A merge whose content a hand writes: `files` over what git merged. */
function mergeByHand(label: string, from: string, files: Record<string, string>): void {
  sha.set(label, repo.mergeAt(tick(), commit(from), `the merge ${label}`, files));
}

/** A gate's finalize, an empty commit with the message of one WingFoil wrote. */
function finalizeAgain(label: string, from = 'work-finalize'): void {
  const message = repo.git(['log', '-1', '--format=%B', commit(from)]);
  sha.set(label, repo.commitAt(tick(), message));
}

/** The approve at HEAD rewritten with what the index adds, `later` seconds after its own date. */
function amend(label: string, later: number): void {
  const date = (): number => Number(repo.git(['log', '-1', '--format=%at']));
  const authored = date();
  repo.gitAt(authored + later, ['commit', '--quiet', '--amend', '--no-edit']);
  assert.equal(date(), authored, 'the rewrite keeps the author date');
  assert.equal(Number(repo.git(['log', '-1', '--format=%ct'])), authored + later,
    'the rewrite\'s committer date is the one the test sets');
  sha.set(label, head());
}

/** The approver's identity writes an approve with no WingFoil command. */
function approveByHand(label: string, trailers: string[]): void {
  const text = repo.git(['show', `HEAD:${TASK_FILE}`]);
  repo.write(TASK_FILE, text.replace('\nstatus: in-review\n', '\nstatus: approved\n'));
  repo.git(['add', TASK_FILE]);
  as(APPROVER);
  try {
    repo.git(['commit', '--quiet', '-m', `wf(task): approve ${TASK} [in-review → approved]`,
      ...(trailers.length === 0 ? [] : ['-m', trailers.join('\n')])]);
  } finally {
    as(AGENT);
  }
  sha.set(label, head());
}

/**
 * The current branch as a pull request against the integration branch at `point`, and that pull
 * request merged there by git alone, on the branch `push/<its name>`.
 */
function bring(point: string, approve: string, id = TASK): void {
  const name = repo.git(['branch', '--show-current']).trim();
  cases.set(name, { branch: name, point, approve, id });
  branch(`push/${name}`, commit(point));
  repo.gitAt(tick(), ['merge', '--quiet', '--no-ff', '--no-edit', '-m',
    'Merge pull request #7 from kittiwake/item-7', '-m', `${id}: an item`, name]);
  sha.set(`push/${name}`, head());
}

function caseOf(name: string): Case {
  const found = cases.get(name);
  assert.ok(found !== undefined, `a case ${name}`);
  return found;
}

/** The check of a case's pull request, the integration branch's ref written for it alone. */
function pullAt(name: string, variables: Record<string, string> = {}): Gate {
  const { branch: at, point, id } = caseOf(name);
  repo.git(['update-ref', ORIGIN, commit(point)]);
  try {
    return gate(at, { GATE_EVENT: 'pull_request', GATE_TITLE: `${id}: an item`, GATE_BODY: BODY,
      GATE_BRANCH: INTEGRATION, TMPDIR: TEMPORARY, ...variables });
  } finally {
    repo.git(['update-ref', '-d', ORIGIN]);
  }
}

/** The check of a push that adds one merge commit, the branch `push/<name>`'s, to `point`. */
function pushAt(name: string, point: string, variables: Record<string, string> = {}): Gate {
  return gate(`push/${name}`, { GATE_EVENT: 'push', GATE_BEFORE: commit(point),
    GATE_AFTER: commit(`push/${name}`), GATE_BRANCH: INTEGRATION, TMPDIR: TEMPORARY,
    ...variables });
}

/** A case on its pull request and on the push of its merge, whose lines the merge prefixes. */
function onBoth(name: string, check: (result: Gate, prefix: string) => void): void {
  check(pullAt(name), '');
  check(pushAt(name, caseOf(name).point), `${short(`push/${name}`)}: `);
}

function passesOnBoth(name: string, finalize: string): void {
  const { approve, id, point } = caseOf(name);
  passes(pullAt(name), approvedLine(`${id.startsWith('bug-') ? 'bug' : 'task'}:${id}`, approve,
    finalize));
  passes(pushAt(name, point), 'push: 1 first-parent commits checked');
}

function failsOnBoth(name: string, line: string): void {
  onBoth(name, (result, prefix) => fails(result, `${prefix}${line}`));
}

function escaped(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** A list as the messages write it, in no order: spec-004 §6.4 fixes none. */
function sorted(list: string): string[] {
  return list.split(', ').sort();
}

/** Exit 1, and one line on the content that names these files and commits and no other. */
function failsOnContent(result: Gate, prefix: string, name: string, cause: Cause): void {
  const { approve, id } = caseOf(name);
  assert.equal(result.code, 1, `exit 1; stderr: ${result.stderr.join(' | ')}`);
  const start = `${PREFIX}${prefix}${id}: ${cause.says === 'differ'
    ? `the content is not the one approved at ${short(approve)}: `
    : `the integration branch does not merge by itself into the approve ${short(approve)}: `}`;
  const line = result.stderr.find((each) => each.startsWith(start));
  assert.ok(line !== undefined, `stderr holds ${JSON.stringify(start)}: `
    + JSON.stringify(result.stderr));
  const read = new RegExp(`^(.+) ${cause.says}(?:; changed by (.+)|; no commit changes them, `
    + 'see the merges (.+))?$').exec(line.slice(start.length));
  assert.ok(read !== null, `the line ends as the contract says: ${line}`);
  const shas = (labels?: string[]): string[] => (labels ?? []).map(short).sort();
  assert.deepEqual(sorted(read[1] ?? ''), [...cause.files].sort(), `the files: ${line}`);
  assert.deepEqual(read[2] === undefined ? [] : sorted(read[2]), shas(cause.changedBy),
    `the commits that change them: ${line}`);
  assert.deepEqual(read[3] === undefined ? [] : sorted(read[3]), shas(cause.merges),
    `the merges: ${line}`);
}

function contentFailsOnBoth(name: string, cause: Cause): void {
  onBoth(name, (result, prefix) => failsOnContent(result, prefix, name, cause));
}

/** The merge bases of a case's branch and its point, as git prints them. */
function mergeBases(name: string): string[] {
  return repo.git(['merge-base', '--all', name, commit(caseOf(name).point)]).trim().split('\n');
}

/** What the script must leave as it was: the refs, the worktrees, the files. */
function kept(): Record<string, string> {
  return {
    refs: repo.git(['for-each-ref', '--format=%(refname) %(objectname)']),
    worktrees: repo.git(['worktree', 'list', '--porcelain']).split('\n')
      .filter((line) => line.startsWith('worktree ')).join('\n'),
    files: repo.git(['status', '--porcelain', '--ignored', '--untracked-files=all']),
    temporary: readdirSync(TEMPORARY).join('\n'),
  };
}

/** The task with its own work, approved, its steps recorded; the integration branch's points. */
function buildWork(): void {
  mkdirSync(TEMPORARY);
  branch('work-review', commit('task-submit'));
  repo.write(FARES, fares('one, the task\'s', 'two'));
  sha.set('work', repo.commitAll(`${TASK}: its work`));
  branch('work-approved', 'work-review');
  sha.set('work-approve', byApprover('memory', 'approve', TASK));
  branch('work-final', 'work-approved');
  sha.set('work-finalize', finalizeGate('pull-request-loop', TASK_SUB, `task:${TASK}`));
  bring('base', 'work-approve');

  // The integration branch, moved on: another line of the task's file, then a file of its own.
  branch('trunk-next', commit('base'));
  change('trunk-next', FARES, fares('one', 'two, trunk\'s'));
  branch('trunk-later', 'trunk-next');
  change('trunk-later', 'src/zones.txt');
  // The integration branch, moved on over the line the task changed.
  branch('trunk-conflict', commit('base'));
  change('trunk-conflict', FARES, fares('one, trunk\'s', 'two'));
}

/** Criterion 2's cases. */
function buildBugCases(): void {
  branch('added-before', 'work-approved');
  change('added-before', 'src/added.txt');
  finalizeAgain('added-before-finalize');
  bring('base', 'work-approve');

  branch('added-after', 'work-final');
  change('added-after', 'src/added.txt');
  bring('base', 'work-approve');

  // The rewrite within the approve's own second, so that only the file tells.
  branch('approve-carries', 'work-approved');
  repo.write('src/added.txt', 'carried\n');
  repo.git(['add', 'src/added.txt']);
  amend('approve-carries', 0);
  finalizeAgain('approve-carries-finalize');
  bring('base', 'approve-carries');

  // The trailers copied from the real approve, all but one of the two the check reads.
  const written = repo.git(['log', '-1', '--format=%B', commit('work-approve')]).split('\n');
  const trailers = (...keys: string[]): string[] => written
    .filter((line) => keys.some((key) => line.startsWith(`${key}: `)));
  for (const [name, copied] of Object.entries({ 'by-hand': [],
    'by-hand-approver': trailers('Approver', 'Reason'),
    'by-hand-version': trailers('WingFoil-Version') })) {
    branch(name, 'work-review');
    approveByHand(name, copied);
    finalizeAgain(`${name}-finalize`);
    bring('base', name);
  }

  branch('second-pull', 'push/work-final');
  change('second-pull', 'src/second.txt');
  finalizeAgain('second-pull-finalize');
  bring('push/work-final', 'work-approve');
}

/** Criterion 3's cases that pass. */
function buildPassingCases(): void {
  branch('trunk-merged', 'work-approved');
  mergeIn('trunk-merged', 'trunk-next');
  finalizeAgain('trunk-merged-finalize');
  bring('trunk-later', 'work-approve');

  branch('reverted', 'work-approved');
  change('added-then-reverted', 'src/added.txt');
  repo.revertAt(tick(), commit('added-then-reverted'));
  finalizeAgain('reverted-finalize');
  bring('trunk-next', 'work-approve');

  // Cut from another item's branch, which reaches the integration branch last.
  branch('other', commit('base'));
  repo.write('src/other.txt', 'another item\'s work\n');
  sha.set('other', repo.commitAll('another item\'s work'));
  branch('stacked', 'other');
  repo.git(['cherry-pick', `${commit('base')}..work-review`]);
  sha.set('stacked-approve', byApprover('memory', 'approve', TASK));
  mergeIn('stacked-merge', 'trunk-next');
  finalizeAgain('stacked-finalize');
  branch('trunk-stacked', 'trunk-next');
  mergeIn('trunk-stacked', 'other');
  repo.git(['switch', '--quiet', 'stacked']);
  bring('trunk-stacked', 'stacked-approve');

  // The bug merged, then rejected, fixed and approved again on a branch of its own.
  branch('bug-again', commit('merge-bug'));
  byApprover('memory', 'reject', BUG);
  repo.write('src/fix.txt', 'the bug\'s second fix\n');
  repo.commitAll(`${BUG}: its second fix`);
  wingfoil('memory', 'submit', BUG);
  sha.set('bug-again-approve', byApprover('memory', 'approve', BUG));
  finalizeAgain('bug-again-finalize', 'bug-finalize');
  bring('merge-bug', 'bug-again-approve', BUG);
}

/** Criterion 3's cases that fail on the approve commit. */
function buildApproveCases(): void {
  branch('second-line', 'work-approved');
  const text = repo.git(['show', `HEAD:${TASK_FILE}`]);
  repo.write(TASK_FILE, text.replace('First item', 'First item, and more'));
  repo.git(['add', TASK_FILE]);
  amend('second-line', 0);
  finalizeAgain('second-line-finalize');
  bring('base', 'second-line');

  branch('mode', 'work-approved');
  repo.write(TASK_FILE, repo.git(['show', `HEAD:${TASK_FILE}`]), 0o755);
  repo.git(['add', TASK_FILE]);
  amend('mode', 0);
  finalizeAgain('mode-finalize');
  bring('base', 'mode');

  branch('amended', 'work-approved');
  amend('amended', 60);
  finalizeAgain('amended-finalize');
  bring('base', 'amended');

  branch('rebased', 'work-approved');
  repo.gitAt(tick(), ['rebase', '--quiet', commit('trunk-next')]);
  sha.set('rebased', head());
  const [authored, committed] = repo.git(['log', '-1', '--format=%at %ct']).trim().split(' ');
  assert.equal(authored, repo.git(['log', '-1', '--format=%at', commit('work-approve')]).trim(),
    'the rebase keeps the approve\'s author date');
  assert.notEqual(authored, committed, 'the rebase\'s committer date is the one the test sets');
  finalizeAgain('rebased-finalize');
  bring('trunk-next', 'rebased');
}

/**
 * Another item's branch taken in with `-s ours`, the integration branch merged in by git, that item
 * then merged into the integration branch: its work is dropped. git prints first the newer base.
 */
function buildDropped(name: string, newer: 'item' | 'trunk'): void {
  const make = { item: (): void => {
    branch(`${name}-item`, commit('base'));
    change(`${name}-item`, 'src/other.txt', 'another item\'s work\n');
  }, trunk: (): void => {
    branch(`${name}-trunk`, commit('base'));
    change(`${name}-trunk`, 'src/zones.txt');
  } };
  make[newer === 'item' ? 'trunk' : 'item']();
  make[newer]();
  branch(name, 'work-approved');
  mergeIn(`${name}-ours`, `${name}-item`, '-s', 'ours');
  mergeIn(`${name}-merge`, `${name}-trunk`);
  finalizeAgain(`${name}-finalize`);
  repo.git(['switch', '--quiet', `${name}-trunk`]);
  mergeIn(`${name}-point`, `${name}-item`);
  repo.git(['switch', '--quiet', name]);
  bring(`${name}-point`, 'work-approve');
}

/** Criterion 3's cases that fail on the content. */
function buildContentCases(): void {
  branch('solved', 'work-approved');
  mergeByHand('solved', 'trunk-conflict', { [FARES]: fares('one, both', 'two') });
  finalizeAgain('solved-finalize');
  bring('trunk-conflict', 'work-approve');

  branch('solved-ours', 'work-approved');
  mergeByHand('solved-ours', 'trunk-conflict', { [FARES]: fares('one, the task\'s', 'two') });
  finalizeAgain('solved-ours-finalize');
  bring('trunk-conflict', 'work-approve');

  buildDropped('dropped-item-first', 'item');
  buildDropped('dropped-trunk-first', 'trunk');

  branch('trunk-dropped', 'work-approved');
  mergeIn('trunk-dropped', 'trunk-later', '-s', 'ours');
  finalizeAgain('trunk-dropped-finalize');
  bring('trunk-later', 'work-approve');

  branch('added-later', 'work-final');
  change('added-later', 'src/added.txt');
  bring('base', 'work-approve');

  branch('run-log', 'work-final');
  change('run-log', RUN_LOG, '{"id":"a run"}\n');
  bring('base', 'work-approve');

  branch('finalize-carries', 'work-approved');
  repo.write('src/added.txt', 'carried by the finalize\n');
  finalizeAgain('finalize-carries');
  bring('base', 'work-approve');

  branch('several', 'work-approved');
  change('several-one', 'src/one.txt');
  change('several-two', 'src/two.txt');
  change('several-again', 'src/one.txt');
  change('several-dropped', 'src/three.txt');
  repo.revertAt(tick(), commit('several-dropped'));
  finalizeAgain('several-finalize');
  bring('trunk-next', 'work-approve');

  // The integration branch makes the task's own change, then changes it again: each merge into
  // the task's branch is automatic, git's single merge of the last state is not.
  branch('trunk-same', commit('base'));
  change('trunk-same', FARES, fares('one, the task\'s', 'two'));
  branch('trunk-again', 'trunk-same');
  change('trunk-again', FARES, fares('one, once more', 'two'));
  branch('automatic', 'work-approved');
  mergeIn('automatic-same', 'trunk-same');
  mergeIn('automatic-again', 'trunk-again');
  finalizeAgain('automatic-finalize');
  bring('trunk-again', 'work-approve');
}

/** The merge commits of a push whose own content a hand wrote. */
function buildMergeCases(): void {
  branch('push/merge-adds', commit('trunk-next'));
  mergeByHand('push/merge-adds', 'work-finalize', { 'src/added.txt': 'added in the merge\n' });
  branch('push/merge-adds-unrecorded', commit('trunk-next'));
  mergeByHand('push/merge-adds-unrecorded', 'work-approve',
    { 'src/added.txt': 'added in the merge\n' });
  branch('push/merge-solves', commit('trunk-conflict'));
  mergeByHand('push/merge-solves', 'work-finalize', { [FARES]: fares('one, both', 'two') });

  mkdirSync(OLD_GIT);
  writeFileSync(join(OLD_GIT, 'git'), ['#!/bin/sh', 'for each in "$@"; do',
    '  if [ "$each" = merge-tree ]; then', `    echo "${OLD_GIT_USAGE}" >&2`, '    exit 129',
    '  fi', 'done', `exec "${realGit()}" "$@"`, ''].join('\n'), { mode: 0o755 });
}

/** A gitlink and the commit it names, before and after it moves: no submodule is checked out. */
const LIB = 'lib';
const LIB_BEFORE = '1'.repeat(40);
const LIB_AFTER = '2'.repeat(40);
/** Git configurations of the script's caller: signatures shown, and no identity. */
const SHOWS_SIGNATURES = join(scratch, 'signatures.gitconfig');
const NO_IDENTITY = join(scratch, 'no-identity.gitconfig');
/** A file name with control characters, and as the messages show it. */
const ODD_NAME = 'src/two\nlines\u001b.txt';
const ODD_SHOWN = 'src/two?lines?.txt';

function gitlinkOf(at: string): string {
  return repo.git(['rev-parse', `${at}:${LIB}`]).trim();
}

/** The approve amended, within its own second, by a change of the item's file. */
function approveWith(name: string, edit: (text: string) => string): void {
  branch(name, 'work-approved');
  const text = repo.git(['show', `HEAD:${TASK_FILE}`]);
  assert.notEqual(edit(text), text, `${name} changes the item's file`);
  repo.write(TASK_FILE, edit(text));
  repo.git(['add', TASK_FILE]);
  amend(name, 0);
  finalizeAgain(`${name}-finalize`);
  bring('base', name);
}

/** A submodule whose changes `.gitmodules` tells git to ignore, in the approved content. */
function buildGitlinkCases(): void {
  branch('lib-review', 'work-review');
  repo.write('.gitmodules', `[submodule "${LIB}"]\n\tpath = ${LIB}\n\turl = ./${LIB}\n`
    + '\tignore = all\n');
  repo.git(['add', '.gitmodules']);
  repo.addGitlink(LIB, LIB_BEFORE);
  mkdirSync(join(repo.dir, LIB));
  repo.commitIndex(`${TASK}: its submodule`);
  branch('lib-approved', 'lib-review');
  sha.set('lib-approve', byApprover('memory', 'approve', TASK));
  branch('lib-final', 'lib-approved');
  finalizeAgain('lib-finalize');
  bring('base', 'lib-approve');

  branch('lib-moved', 'lib-final');
  repo.addGitlink(LIB, LIB_AFTER);
  repo.gitAt(tick(), ['commit', '--quiet', '-m', 'the submodule moved']);
  sha.set('lib-moved', head());
  bring('base', 'lib-approve');

  branch('lib-carried', 'lib-approved');
  repo.addGitlink(LIB, LIB_AFTER);
  amend('lib-carried', 0);
  finalizeAgain('lib-carried-finalize');
  bring('base', 'lib-carried');

  branch('push/lib-merge', commit('base'));
  repo.gitAt(tick(), ['merge', '--quiet', '--no-ff', '--no-commit', 'lib-final']);
  repo.addGitlink(LIB, LIB_AFTER);
  repo.gitAt(tick(), ['commit', '--quiet', '-m', 'the merge that moves the submodule']);
  sha.set('push/lib-merge', head());
}

/** A commit written again with a signature's header, all else kept; its label is `label`. */
function sign(label: string, from: string): void {
  const signed = repo.git(['cat-file', 'commit', from]).replace(/^committer .*$/m, (line) => [line,
    'gpgsig -----BEGIN PGP SIGNATURE-----', ' ', ' AAAA', ' -----END PGP SIGNATURE-----']
    .join('\n'));
  sha.set(label, repo.git(['hash-object', '-t', 'commit', '-w', '--stdin'],
    Buffer.from(signed, 'utf8')).trim());
}

/** The approve, the gate's finalize and the merge commit signed; a gpg that says each is good. */
function buildSigned(): void {
  const gpg = join(scratch, 'gpg');
  writeFileSync(gpg, '#!/bin/sh\necho "[GNUPG:] GOODSIG 0 signer"\necho "Good signature" >&2\n',
    { mode: 0o755 });
  writeFileSync(SHOWS_SIGNATURES, `[log]\n\tshowSignature = true\n[gpg]\n\tprogram = ${gpg}\n`);
  sign('signed', commit('work-approve'));
  branch('signed', commit('signed'));
  finalizeAgain('signed-finalize');
  sign('signed-finalize', head());
  repo.git(['update-ref', 'HEAD', commit('signed-finalize')]);
  bring('base', 'signed');
  sign('push/signed', head());
  repo.git(['update-ref', 'HEAD', commit('push/signed')]);
}

/** The cases of the build review's findings. */
function buildReviewCases(): void {
  buildGitlinkCases();
  buildSigned();

  branch('odd-name', 'work-final');
  change('odd-name', ODD_NAME);
  bring('base', 'work-approve');

  approveWith('after-status', (text) => text.replace('n/a — fixture', 'n/a — another'));
  // The last line removed, the file then ending with a newline or with none, so that what is left
  // is the start of the old text for a script that reads lines either way.
  const last = (text: string): number => text.lastIndexOf('\n', text.length - 2);
  approveWith('last-line', (text) => text.slice(0, last(text) + 1));
  approveWith('last-line-bare', (text) => text.slice(0, last(text)));

  // Two merge bases that both hold `trunk-next`, which the approve does not: another item's branch
  // cut from it, and the integration branch, which changes the same line of the same file again.
  branch('shared-item', commit('trunk-next'));
  change('shared-item', 'src/other.txt');
  branch('shared-trunk', commit('trunk-next'));
  change('shared-trunk', FARES, fares('one', 'two, trunk\'s again'));
  branch('shared', 'work-approved');
  mergeIn('shared-merge-item', 'shared-item');
  mergeIn('shared-merge-trunk', 'shared-trunk');
  finalizeAgain('shared-finalize');
  repo.git(['switch', '--quiet', 'shared-trunk']);
  mergeIn('shared-point', 'shared-item');
  repo.git(['switch', '--quiet', 'shared']);
  bring('shared-point', 'work-approve');

  writeFileSync(NO_IDENTITY, '[user]\n\tuseConfigOnly = true\n');

  // An approve with no parent: WingFoil's message and content on a history of its own, which git
  // merges into no other, so that it has no push.
  const approve = commit('work-approve');
  const message = repo.git(['log', '-1', '--format=%B', approve]);
  as(APPROVER);
  try {
    sha.set('root', repo.gitAt(Number(repo.git(['log', '-1', '--format=%at', approve])),
      ['commit-tree', `${approve}^{tree}`, '-m', message]).trim());
  } finally {
    as(AGENT);
  }
  branch('root', commit('root'));
  finalizeAgain('root-finalize');
  cases.set('root', { branch: 'root', point: 'base', approve: 'root', id: TASK });
}

/** What the script prints for an approve commit that changes a file beside the item's. */
function carriesLine(prefix: string, approve: string, file: string): RegExp {
  return new RegExp(`^${PREFIX}${prefix}${TASK}: the approve ${short(approve)} changes `
    + `(.+, )?${escaped(file)}(, .+)?, not ${escaped(TASK_FILE)} alone$`);
}

/** A PATH whose git is older than 2.38, and the line that says so. */
function oldGit(): { variables: Record<string, string>; line: RegExp } {
  return { variables: { PATH: [OLD_GIT, BIN, dirname(process.execPath)].join(delimiter) },
    line: new RegExp(`^${PREFIX}([0-9a-f]{7}: )?git merge-tree: ${escaped(OLD_GIT_USAGE)}; `
      + 'git 2\\.38 or later is needed$') };
}

describe('the merge gate\'s script on a fixture repository (task-125, criterion 10)', () => {
  before(build);

  it('1. a title naming an approved and finalized task passes', () => {
    passes(pullRequest('task-final', `${TASK}: First item`, BODY),
      approvedLine(`task:${TASK}`, 'task-approve', 'task-finalize'));
  });

  it('2. an Implements: line naming it, a title naming none, passes', () => {
    passes(pullRequest('task-final', 'First item', `Implements: ${TASK}\n\n- [x] approved\n`),
      approvedLine(`task:${TASK}`, 'task-approve', 'task-finalize'));
  });

  it('3. a pull request naming no item fails, the message naming the missing id', () => {
    fails(pullRequest('task-final', 'Tidy the docs', 'No line names an item.'),
      'no item: neither the title nor an Implements: line names a task-… or bug-… id');
  });

  it('4. a task before the approve (in-review) fails on its last state change', () => {
    fails(pullRequest('task-review', `${TASK}: First item`, BODY),
      lastChange(TASK, 'submit in-progress → in-review', 'task-submit', 'approved'));
  });

  it('5. after the approve with no finalize fails', () => {
    fails(pullRequest('task-approved', `${TASK}: First item`, BODY),
      `${TASK}: no commit records ${TASK_SUB}.gate completed for task:${TASK}`);
  });

  it('6. after the approve and the finalize passes', () => {
    passes(pullRequest('task-final', `${TASK}: First item`, BODY),
      approvedLine(`task:${TASK}`, 'task-approve', 'task-finalize'));
  });

  it('7. a finalize recorded before the approve fails: it does not descend from it', () => {
    fails(pullRequest('task-early', `${TASK}: First item`, BODY),
      `${TASK}: the gate's finalize ${short('early-finalize')} does not descend from the approve `
      + short('early-approve'));
  });

  it('8. a task rejected from in-review to in-progress, finalized before, fails', () => {
    fails(pullRequest('task-rejected', `${TASK}: First item`, BODY),
      lastChange(TASK, 'reject in-review → in-progress', 'task-reject', 'approved'));
  });

  it('9. a task moved past approved to done fails: not at its approved state', () => {
    fails(pullRequest('task-done', `${TASK}: First item`, BODY),
      `${TASK}: at done, not at approved`);
  });

  it('10. a bug at resolved with the bug sub\'s trailer passes', () => {
    passes(pullRequest('bug-final', `${BUG}: A bug`, BODY),
      approvedLine(`bug:${BUG}`, 'bug-approve', 'bug-finalize'));
  });

  it('11. a bug with the task sub\'s trailer fails', () => {
    fails(pullRequest('bug-task-trailer', `${BUG}: A bug`, BODY),
      `${BUG}: no commit records ${BUG_SUB}.gate completed for bug:${BUG}`);
  });

  it('12. a bug rejected from resolved to in-progress after its approve fails', () => {
    fails(pullRequest('bug-rejected', `${BUG}: A bug`, BODY),
      lastChange(BUG, 'reject resolved → in-progress', 'bug-reject', 'resolved'));
  });

  it('13. a push whose merge commit\'s second parent passes passes', () => {
    const result = push('push-passes', 'base', 'merge-passes');
    passes(result, 'push: 1 first-parent commits checked');
  });

  it('14. a push whose merge commit\'s second parent fails fails, prefixed by its SHA', () => {
    fails(push('push-fails', 'base', 'merge-fails'),
      `${short('merge-fails')}: no gate finalize among the commits the pull request brings`);
  });

  it('15. a push whose message names an approved item the second parent did not bring fails',
    () => {
      fails(push('push-other', 'merge-bug', 'merge-other'), new RegExp(`^${PREFIX}`
        + `${short('merge-other')}: the message names ${BUG}, the gate's finalize `
        + `(task:)?${TASK}$`));
    });

  // Case 16, after the approver's rulings on the Design's open readings 1 and 2 (2026-12-14).
  describe('16. two items', () => {
    it('a title and an Implements: line naming two different items fail', () => {
      fails(pullRequest('task-final', `${TASK}: First item`, `Implements: ${BUG}\n`),
        `the title names ${TASK}, the Implements: line ${BUG}`);
    });

    it('a pull request whose commits carry two items\' gate finalizes fails', () => {
      // The Design fixes this line for a push only: here the prefix, the exit code and a line
      // naming both items, so that the stub's line does not pass it.
      fails(pullRequest('two-items', `${TASK}: First item`, BODY),
        new RegExp(`^${PREFIX}(?=.*${TASK})(?=.*${BUG})`));
    });

    it('a push whose merge brings two items\' gate finalizes fails, naming both', () => {
      const items = `(task:)?${TASK} and (bug:)?${BUG}|(bug:)?${BUG} and (task:)?${TASK}`;
      fails(push('push-two', 'base', 'merge-two'), new RegExp(`^${PREFIX}${short('merge-two')}: `
        + `the gate's finalizes name (${items})$`));
    });

    it('a push whose merge commit has three parents fails', () => {
      fails(push('push-octopus', 'base', 'merge-octopus'),
        `${short('merge-octopus')}: 3 parents, not one pull request's merge`);
    });
  });

  // The build review's findings (task-125, dl-058 T3, T5).
  describe('the review\'s findings', () => {
    const MISSING = new RegExp(`^${PREFIX}.*refs/remotes/origin/${INTEGRATION}`);

    it('1. GATE_BRANCH set, its origin ref missing: a pull request exits 2 naming the ref', () => {
      refuses(gate('task-final', { GATE_EVENT: 'pull_request', GATE_TITLE: `${TASK}: First item`,
        GATE_BODY: BODY, GATE_BRANCH: INTEGRATION }), MISSING);
    });

    it('1. GATE_BRANCH set, its origin ref missing: a zero before\'s push exits 2 naming it',
      () => {
        refuses(pushNew('push-passes', 'merge-passes'), MISSING);
      });

    it('2. a zero before reads origin/HEAD as no integration ref: a failing merge fails', () => {
      fails(pushNew(INTEGRATION, 'merge-fails', cloneDir('origin-fails')),
        `${short('merge-fails')}: no gate finalize among the commits the pull request brings`);
    });

    it('3. another item\'s gate finalize on the branch does not stand for the item\'s', () => {
      fails(pullRequest('task-borrowed', `${TASK}: First item`, BODY),
        `${TASK}: no commit records ${TASK_SUB}.gate completed for task:${TASK}`);
    });

    it('4. a pull request bounded by origin/trunk: an earlier item\'s finalize there passes',
      () => {
        passes(gate('task-updated', { GATE_EVENT: 'pull_request',
          GATE_TITLE: `${TASK}: First item`, GATE_BODY: BODY, GATE_BRANCH: INTEGRATION },
        cloneDir('origin-merged')), approvedLine(`task:${TASK}`, 'task-approve',
          'task-finalize'));
      });

    it('4. a zero before\'s push reads only the pushed commits', () => {
      passes(pushNew(INTEGRATION, 'merge-passes', cloneDir('origin-passes')),
        'push: 1 first-parent commits checked');
    });
  });

  describe('the approved content (task-134, criteria 2 and 3)', () => {
    before(buildWork);

    describe('criterion 2: bug-021\'s cases', () => {
      let atStart: Record<string, string> = {};

      before(() => {
        buildBugCases();
        atStart = kept();
      });

      it('a source file added after the approve, before the gate\'s finalize, fails', () => {
        contentFailsOnBoth('added-before', { says: 'differ', files: ['src/added.txt'],
          changedBy: ['added-before'] });
      });

      it('a source file added after the gate\'s finalize fails', () => {
        contentFailsOnBoth('added-after', { says: 'differ', files: ['src/added.txt'],
          changedBy: ['added-after'] });
      });

      it('an approve amended to carry a source file fails, its dates kept equal', () => {
        onBoth('approve-carries', (result, prefix) => fails(result,
          carriesLine(prefix, 'approve-carries', 'src/added.txt')));
      });

      it('an approve written by hand, without WingFoil\'s trailers, fails', () => {
        failsOnBoth('by-hand', `${TASK}: the approve ${short('by-hand')} is not WingFoil's: `
          + 'no approver and no WingFoil version in memory history');
      });

      it('an approve written by hand with one of the two trailers fails, the other named', () => {
        failsOnBoth('by-hand-approver', `${TASK}: the approve ${short('by-hand-approver')} is `
          + 'not WingFoil\'s: no WingFoil version in memory history');
        failsOnBoth('by-hand-version', `${TASK}: the approve ${short('by-hand-version')} is `
          + 'not WingFoil\'s: no approver in memory history');
      });

      it('a second pull request resting on an approve already merged fails', () => {
        failsOnBoth('second-pull', `${TASK}: the approve ${short('work-approve')} is already on `
          + 'the integration branch: an approve merges once');
      });

      it('the checks left no ref, worktree or file', () => {
        assert.deepEqual(kept(), atStart);
      });
    });

    describe('criterion 3: the rule\'s clauses', () => {
      let atStart: Record<string, string> = {};

      before(() => {
        buildPassingCases();
        buildApproveCases();
        buildContentCases();
        buildMergeCases();
        atStart = kept();
      });

      it('the integration branch merged in after the approve by git alone passes', () => {
        passesOnBoth('trunk-merged', 'trunk-merged-finalize');
      });

      it('a later commit and its revert pass', () => {
        passesOnBoth('reverted', 'reverted-finalize');
      });

      it('open\'s and gate\'s finalizes after the approve pass', () => {
        assert.equal(repo.git(['rev-list', '--count',
          `${commit('work-approve')}..work-final`]).trim(), '2', 'two commits after the approve');
        passesOnBoth('work-final', 'work-finalize');
      });

      it('a branch cut from an item merged last, the integration branch merged in, passes', () => {
        assert.deepEqual(mergeBases('stacked').sort(),
          [commit('other'), commit('trunk-next')].sort(), 'two merge bases');
        passesOnBoth('stacked', 'stacked-finalize');
      });

      it('a bug rejected after its merge, fixed and approved again, passes', () => {
        passesOnBoth('bug-again', 'bug-again-finalize');
      });

      it('a conflict with the integration branch solved by hand fails, its merge named', () => {
        contentFailsOnBoth('solved', { says: 'in conflict', files: [FARES],
          changedBy: ['solved'] });
      });

      it('a conflict solved with the branch\'s own side fails, no commit changing the file',
        () => {
          contentFailsOnBoth('solved-ours', { says: 'in conflict', files: [FARES],
            merges: ['solved-ours'] });
        });

      for (const newer of ['item', 'trunk']) {
        it(`another item's work dropped by -s ours fails, git printing the ${newer}'s base first`,
          () => {
            const name = `dropped-${newer}-first`;
            const other = newer === 'item' ? 'trunk' : 'item';
            assert.deepEqual(mergeBases(name),
              [commit(`${name}-${newer}`), commit(`${name}-${other}`)], 'two merge bases');
            contentFailsOnBoth(name, { says: 'differ', files: ['src/other.txt'],
              merges: [`${name}-ours`, `${name}-merge`] });
          });
      }

      it('the integration branch\'s work dropped by a merge fails, the merge named', () => {
        contentFailsOnBoth('trunk-dropped', { says: 'differ', files: [FARES, 'src/zones.txt'],
          merges: ['trunk-dropped'] });
      });

      it('an approve that changes a second line of the item\'s file fails', () => {
        failsOnBoth('second-line', `${TASK}: the approve ${short('second-line')} changes more `
          + `than the status line of ${TASK_FILE}`);
      });

      it('an approve that changes the mode of the item\'s file fails', () => {
        failsOnBoth('mode', `${TASK}: the approve ${short('mode')} changes the mode of `
          + TASK_FILE);
      });

      for (const rewrite of ['amended', 'rebased']) {
        it(`an approve ${rewrite} with its content unchanged fails`, () => {
          failsOnBoth(rewrite, `${TASK}: the approve ${short(rewrite)} was rewritten, its author `
            + 'and committer dates differ: a new approve is needed');
        });
      }

      it('a run log committed after the approve fails, the message naming the file', () => {
        contentFailsOnBoth('run-log', { says: 'differ', files: [RUN_LOG],
          changedBy: ['run-log'] });
      });

      it('a finalize written by hand that carries a file fails', () => {
        contentFailsOnBoth('finalize-carries', { says: 'differ', files: ['src/added.txt'],
          changedBy: ['finalize-carries'] });
      });

      it('the message names each later commit that touches the files, and no other', () => {
        contentFailsOnBoth('several', { says: 'differ', files: ['src/one.txt', 'src/two.txt'],
          changedBy: ['several-one', 'several-two', 'several-again'] });
      });

      it('the stated limit: automatic merges of the item\'s own change changed again fail', () => {
        contentFailsOnBoth('automatic', { says: 'in conflict', files: [FARES],
          changedBy: ['automatic-again'] });
      });

      it('a file added in the merge commit fails on the push', () => {
        fails(pushAt('merge-adds', 'trunk-next'), `${short('push/merge-adds')}: the merge `
          + 'commit\'s content is not git\'s own merge of its parents: src/added.txt differ');
      });

      it('a file added in the merge of an item with no finalize fails with both lines', () => {
        const result = pushAt('merge-adds-unrecorded', 'trunk-next');
        const merged = short('push/merge-adds-unrecorded');
        fails(result, `${merged}: no gate finalize among the commits the pull request brings`);
        fails(result, `${merged}: the merge commit's content is not git's own merge of its `
          + 'parents: src/added.txt differ');
      });

      it('a conflict solved in the merge commit fails on the push', () => {
        fails(pushAt('merge-solves', 'trunk-conflict'), `${short('push/merge-solves')}: git does `
          + `not merge its parents by itself: ${FARES} in conflict`);
      });

      it('GATE_BRANCH unset: a file added after the approve fails', () => {
        failsOnContent(pullRequest('added-later', `${TASK}: First item`, BODY), '',
          'added-later', { says: 'differ', files: ['src/added.txt'],
            changedBy: ['added-later'] });
      });

      it('GATE_BRANCH unset: the integration branch merged in is not the approve\'s tree', () => {
        failsOnContent(pullRequest('trunk-merged', `${TASK}: First item`, BODY), '',
          'trunk-merged', { says: 'differ', files: [FARES],
            changedBy: ['trunk-next', 'trunk-merged'] });
      });

      it('a git with no merge-tree --write-tree exits 2, its message and the version named', () => {
        const { variables, line } = oldGit();
        refuses(pullAt('trunk-merged', variables), line);
        refuses(pushAt('trunk-merged', 'trunk-later', variables), line);
      });

      it('the checks left no ref, worktree or file', () => {
        assert.deepEqual(kept(), atStart);
      });
    });

    describe('the build review\'s findings', () => {
      let atStart: Record<string, string> = {};

      before(() => {
        buildReviewCases();
        atStart = kept();
      });

      it('a submodule .gitmodules says to ignore, unchanged since the approve, passes', () => {
        assert.equal(gitlinkOf('lib-final'), gitlinkOf(commit('lib-approve')));
        passesOnBoth('lib-final', 'lib-finalize');
      });

      it('that submodule moved after the approve fails', () => {
        assert.notEqual(gitlinkOf('lib-moved'), gitlinkOf(commit('lib-approve')), 'it moved');
        contentFailsOnBoth('lib-moved', { says: 'differ', files: [LIB],
          changedBy: ['lib-moved'] });
      });

      it('that submodule moved in the merge commit fails on the push', () => {
        assert.notEqual(gitlinkOf('push/lib-merge'), gitlinkOf('lib-final'), 'it moved');
        fails(pushAt('lib-merge', 'base'), `${short('push/lib-merge')}: the merge commit's `
          + `content is not git's own merge of its parents: ${LIB} differ`);
      });

      it('an approve that carries that submodule moved fails', () => {
        assert.notEqual(gitlinkOf(commit('lib-carried')), gitlinkOf(`${commit('lib-carried')}^`),
          'it moved');
        onBoth('lib-carried', (result, prefix) => fails(result,
          carriesLine(prefix, 'lib-carried', LIB)));
      });

      it('a git with no merge-tree --write-tree exits 2 with no merge base left to merge', () => {
        const { variables, line } = oldGit();
        refuses(pullAt('work-final', variables), line);
      });

      it('a git with no merge-tree --write-tree exits 2 with GATE_BRANCH unset', () => {
        const { variables, line } = oldGit();
        refuses(gate('work-final', { GATE_EVENT: 'pull_request', GATE_TITLE: `${TASK}: an item`,
          GATE_BODY: BODY, ...variables }), line);
      });

      it('a signed approve, finalize and merge pass where git log shows signatures', () => {
        const shows = { GIT_CONFIG_GLOBAL: SHOWS_SIGNATURES };
        for (const label of ['signed', 'signed-finalize', 'push/signed']) {
          const read = spawnSync('git', ['log', '-1', '--format=%H', commit(label)],
            { cwd: repo.dir, env: { ...repo.env, ...shows }, encoding: 'utf8' });
          assert.notEqual(read.stdout.trim(), commit(label), `git log prints ${label}'s signature`);
        }
        passes(pullAt('signed', shows), approvedLine(`task:${TASK}`, 'signed',
          'signed-finalize'));
        passes(pushAt('signed', 'base', shows), 'push: 1 first-parent commits checked');
      });

      it('a file name\'s control characters are shown as ?, each line with its prefix', () => {
        onBoth('odd-name', (result, prefix) => {
          assert.ok(result.stderr.every((line) => line.startsWith(PREFIX)),
            JSON.stringify(result.stderr));
          failsOnContent(result, prefix, 'odd-name', { says: 'differ', files: [ODD_SHOWN],
            changedBy: ['odd-name'] });
        });
      });

      for (const [name, what] of [['after-status', 'changes a line after it'],
        ['last-line', 'removes its last line'],
        ['last-line-bare', 'removes its last line and the newline before it']] as const) {
        it(`an approve that changes the item's status and also ${what} fails`, () => {
          failsOnBoth(name, `${TASK}: the approve ${short(name)} changes more than the status `
            + `line of ${TASK_FILE}`);
        });
      }

      it('two merge bases that share a commit the approve does not hold pass', () => {
        assert.deepEqual(mergeBases('shared').sort(),
          [commit('shared-item'), commit('shared-trunk')].sort(), 'two merge bases');
        passesOnBoth('shared', 'shared-finalize');
      });

      it('the integration branch merged in passes with no git identity to use', () => {
        const none = { GIT_CONFIG_GLOBAL: NO_IDENTITY, EMAIL: '' };
        for (const key of ['user.name', 'user.email']) repo.git(['config', '--unset', key]);
        try {
          const identity = spawnSync('git', ['var', 'GIT_COMMITTER_IDENT'],
            { cwd: repo.dir, env: { ...repo.env, ...none } });
          assert.notEqual(identity.status, 0, 'git has no identity');
          passes(pullAt('trunk-merged', none), approvedLine(`task:${TASK}`, 'work-approve',
            'trunk-merged-finalize'));
          passes(pushAt('trunk-merged', 'trunk-later', none),
            'push: 1 first-parent commits checked');
        } finally {
          as(AGENT);
        }
      });

      it('an approve that is a root commit fails', () => {
        fails(pullAt('root'), `${TASK}: the approve ${short('root')} has 0 parents, not one`);
      });

      it('the checks left no ref, worktree or file', () => {
        assert.deepEqual(kept(), atStart);
      });
    });
  });
});
