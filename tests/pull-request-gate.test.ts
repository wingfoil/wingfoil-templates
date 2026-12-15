// task-125 (plan-108, criteria 5 and 10; its Design's red step 2): the merge gate's script run as
// a process on one fixture repository, composed from the with-kanban example and committed, its
// items driven with the pinned WingFoil CLI by the agent's identity and approved by the approver's,
// the gate's finalizes recorded by `workflow finalize`. Each case is a branch of its own; the
// script runs at that branch with no forge. Case 16 (two items) follows the approver's rulings on
// the Design's open readings 1 and 2; the non-merge commit of a push is in
// tests/pull-request-merge-e2e.test.ts (task-128).
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import {
  cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { after, before, describe, it } from 'node:test';

import { loadCatalog } from '../src/catalog';
import { composeDocuments } from '../src/compose-documents';
import { planOutput, writeOutput } from '../src/output';
import { loadYamlFile } from '../src/yaml-load';

import { TestRepo } from './support/git-repo';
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
const repo = new TestRepo();
/** The commits the cases name, by label. */
const sha = new Map<string, string>();
/** The clones of the review's findings 2 and 4, by name. */
const clones = new Map<string, string>();
/** The gate's PATH: git, and a gh that fails, so that no case reaches a forge. */
const BIN = join(scratch, 'bin');
const ZERO = '0'.repeat(40);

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

/** The pull request's open and gate steps, recorded by `workflow finalize`; the gate's commit. */
function finalizeGate(loop: string, sub: string, element: string): string {
  const started = JSON.parse(wingfoil('workflow', 'start', loop, '--format', 'json')) as
    { instance: { id: string } };
  const instance = started.instance.id;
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

/** The fixture: one composed repository, a branch per state the cases read. */
function build(): void {
  mkdirSync(BIN);
  const git = (process.env['PATH'] ?? '').split(delimiter).map((each) => join(each, 'git'))
    .find((each) => existsSync(each));
  assert.ok(git !== undefined, 'git on the PATH');
  symlinkSync(git, join(BIN, 'git'));
  writeFileSync(join(BIN, 'gh'), '#!/bin/sh\necho "gh: not in this test" >&2\nexit 3\n',
    { mode: 0o755 });
  const catalog = loadCatalog(FIXTURE_CATALOG);
  const out = join(scratch, 'composed');
  writeOutput(out, planOutput(composeDocuments(REPO_ROOT, catalog, example.packs,
    example.parameters), catalog));
  repo.git(['symbolic-ref', 'HEAD', `refs/heads/${INTEGRATION}`]);
  cpSync(out, repo.dir, { recursive: true });
  as(AGENT);
  sha.set('base', repo.commitAll('the composed with-kanban project'));

  // The task: in review, then approved, then its gate finalized.
  branch('task-review', commit('base'));
  wingfoil('memory', 'add', '--type', 'task', '--title', 'First item');
  const path = `docs/memory/task/${TASK}.md`;
  const text = repo.git(['show', `HEAD:${path}`]);
  // Kanban's submit needs a task's release field (`n/a — <reason>` until it is planned).
  repo.write(path, text.replace('\nstatus: draft\n',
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
});
