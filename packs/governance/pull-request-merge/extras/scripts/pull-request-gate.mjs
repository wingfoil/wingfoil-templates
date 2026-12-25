// The merge gate's script (spec-004 §6.4), copied by a project to scripts/pull-request-gate.mjs and
// run by .github/workflows/pull-request-gate.yml as `node scripts/pull-request-gate.mjs` in the
// repository's top folder. It reads only its environment:
// - GATE_EVENT: `pull_request` or `push`;
// - on a pull request: GATE_TITLE and GATE_BODY, the head being the checkout's HEAD; GATE_BRANCH,
//   when set, names the integration branch, read at refs/remotes/origin/<GATE_BRANCH>, which must
//   then exist: it bounds the commits the pull request brings and is what the approved content may
//   be merged with; unset, the head's whole history is read and its content is the approve's own;
// - on a push: GATE_BEFORE, GATE_AFTER and GATE_BRANCH (the integration branch), whose
//   refs/remotes/origin/<GATE_BRANCH> must exist for a new branch's push (a zero GATE_BEFORE);
// - GATE_WINGFOIL_CLI (optional): the WingFoil CLI's JavaScript entry, run with this Node.js;
//   unset, `wingfoil` on PATH;
// - GH_TOKEN and GH_REPO for `gh`, called only for a push's first-parent commit that is not a
//   merge.
// Exit codes: 0 every check passed; 1 a check failed, one stderr line per failed check; 2 the
// environment (a variable missing, an unknown event, a program that cannot run, a git error).
// It calls only the WingFoil CLI, git (2.38 or later) and gh, and needs no dependency. It writes no
// ref and no file in the repository, but for git's own objects that nothing refers to.
import { spawnSync } from 'node:child_process';
import console from 'node:console';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';

const PREFIX = 'pull-request-gate: ';
const ITEM = /\b(task|bug)-[0-9]+(?:-[a-z0-9]+)*/;
const ZERO = /^0{40}$/;
const GATE_PHASE = /^(pull-request-integration|pull-request-bug-integration)\.gate completed$/;
const BUFFER = 64 * 1024 * 1024;
/** The identity and the date of the commits the script writes, which no ref names. */
const WRITER = {
  GIT_AUTHOR_NAME: 'pull-request-gate', GIT_AUTHOR_EMAIL: 'pull-request-gate@invalid',
  GIT_COMMITTER_NAME: 'pull-request-gate', GIT_COMMITTER_EMAIL: 'pull-request-gate@invalid',
  GIT_AUTHOR_DATE: '2000-01-01T00:00:00Z', GIT_COMMITTER_DATE: '2000-01-01T00:00:00Z',
};

/** Each item type: its approved state and the sub whose gate records it. */
const TYPES = {
  task: { state: 'approved', sub: 'pull-request-integration' },
  bug: { state: 'resolved', sub: 'pull-request-bug-integration' },
};

/** A fault of the environment, not of the pull request: exit 2. */
class EnvironmentError extends Error {}

const failures = [];

function fail(line) {
  failures.push(line);
}

function short(sha) {
  return String(sha ?? '').slice(0, 7);
}

function required(name) {
  const value = process.env[name];
  if (value === undefined || value === '') {
    throw new EnvironmentError(`${name} is not set`);
  }
  return value;
}

/** A program run to its end; its output, or an environment error when it cannot run. */
function run(program, args, cwd, options = {}) {
  const result = spawnSync(program, args, { cwd, encoding: 'utf8', maxBuffer: BUFFER,
    ...options });
  if (result.error !== undefined) {
    throw new EnvironmentError(`${program} cannot run: ${result.error.message}`);
  }
  return result;
}

/** A git command that must exit 0; its standard output. */
function git(args, cwd = '.', options = {}) {
  const result = run('git', args, cwd, options);
  if (result.status !== 0) {
    throw new EnvironmentError(`git ${args[0]}: ${result.stderr.trim()}`);
  }
  return result.stdout;
}

function isAncestor(ancestor, descendant, cwd) {
  const result = run('git', ['merge-base', '--is-ancestor', ancestor, descendant], cwd);
  if (result.status === 0) return true;
  if (result.status === 1) return false;
  throw new EnvironmentError(`git merge-base: ${result.stderr.trim()}`);
}

function refExists(ref, cwd = '.') {
  return run('git', ['rev-parse', '--verify', '--quiet', ref], cwd).status === 0;
}

/** The lines of a git command's output. */
function gitLines(args, cwd) {
  return git(args, cwd).split('\n').filter((line) => line !== '');
}

/** The commits a commit has as parents. */
function parentsOf(commit, cwd) {
  return git(['rev-list', '--parents', '-n', '1', commit, '--'], cwd).trim().split(' ').slice(1);
}

/** The files two trees or commits differ in, a submodule's commit included whatever it ignores. */
function differing(from, to, cwd) {
  return git(['diff-tree', '-r', '--name-only', '--no-renames', '--ignore-submodules=none', '-z',
    from, to, '--'], cwd).split('\0').filter((path) => path !== '');
}

/** Files as a message names them, on one line whatever their names hold. */
function shown(files) {
  return files.map((file) => file.replace(/\p{Cc}/gu, '?')).join(', ');
}

/** Git's own merge of two commits: its tree, and the files in conflict when it is not clean. */
function mergeOf(ours, theirs, cwd) {
  const result = run('git', ['merge-tree', '--write-tree', '--name-only', '-z', '--no-messages',
    ours, theirs], cwd);
  if (result.status !== 0 && result.status !== 1) {
    const [message] = result.stderr.trim().split('\n');
    throw new EnvironmentError(`git merge-tree: ${message}; git 2.38 or later is needed`);
  }
  const [tree, ...conflicts] = result.stdout.split('\0').filter((part) => part !== '');
  return { tree, conflicts: result.status === 0 ? undefined : conflicts };
}

/** The integration branch's remote ref, which must exist. */
function originRef(branch) {
  const ref = `refs/remotes/origin/${branch}`;
  if (!refExists(ref)) {
    throw new EnvironmentError(`${ref} is missing: fetch the integration branch ${branch}`);
  }
  return ref;
}

/** The first item id in a text, or undefined. */
function itemIn(text) {
  const found = ITEM.exec(text ?? '');
  return found === null ? undefined : found[0];
}

/** Whether two ids name one item: equal, or one the other's prefix up to a `-`. */
function sameItem(a, b) {
  return a === b || a.startsWith(`${b}-`) || b.startsWith(`${a}-`);
}

function typeOf(id) {
  return id.startsWith('bug-') ? 'bug' : 'task';
}

/** `wingfoil memory history <ref> --format json`, in a folder: its document, or its error. */
function history(ref, cwd) {
  const cli = process.env['GATE_WINGFOIL_CLI'];
  const args = ['memory', 'history', ref, '--format', 'json'];
  const result = cli !== undefined && cli !== ''
    ? run(process.execPath, [cli, ...args], cwd) : run('wingfoil', args, cwd);
  let document;
  try {
    document = JSON.parse(result.stdout);
  } catch {
    document = undefined;
  }
  if (result.status !== 0 || document === undefined || document === null
    || typeof document !== 'object' || 'error' in document) {
    const error = document !== undefined && document !== null && typeof document === 'object'
      && typeof document.error === 'string' ? document.error
      : (result.stderr.trim() || result.stdout.trim() || `exit ${String(result.status)}`);
    return { error: error.split('\n')[0] };
  }
  return { id: typeof document.id === 'string' ? document.id : ref,
    path: document.path, entries: Array.isArray(document.entries) ? document.entries : [] };
}

/** The commits of a range, newest first, each with its WingFoil-Phase and -Element trailers. */
function commits(range, cwd) {
  const out = git(['log', '--no-show-signature', '--format=%H%x1f%(trailers:only,unfold)%x1e',
    ...range, '--'], cwd);
  const found = [];
  for (const record of out.split('\x1e')) {
    const [sha, trailers] = record.trim().split('\x1f');
    if (sha === undefined || sha === '') continue;
    const phases = [];
    const elements = [];
    for (const line of (trailers ?? '').split('\n')) {
      const trailer = /^([A-Za-z0-9-]+):\s*(.*?)\s*$/.exec(line);
      if (trailer === null) continue;
      if (trailer[1] === 'WingFoil-Phase') phases.push(trailer[2]);
      if (trailer[1] === 'WingFoil-Element') elements.push(trailer[2]);
    }
    found.push({ sha, phases, elements });
  }
  return found;
}

/** The distinct items whose gate finalizes a range holds, as `<type>:<id>`, in their order. */
function finalizedItems(range, cwd) {
  const items = [];
  for (const commit of commits(range, cwd)) {
    if (!commit.phases.some((phase) => GATE_PHASE.test(phase))) continue;
    for (const element of commit.elements) {
      if (!items.includes(element)) items.push(element);
    }
  }
  return items;
}

function idOf(element) {
  const colon = element.indexOf(':');
  return colon < 0 ? element : element.slice(colon + 1);
}

function names(items) {
  const ids = items.map(idOf);
  return ids.length <= 2 ? ids.join(' and ')
    : `${ids.slice(0, -1).join(', ')} and ${ids[ids.length - 1]}`;
}

function change(entry) {
  if (entry === undefined) return 'none';
  return `${String(entry.operation ?? 'a commit')} ${String(entry.from ?? '∅')} → `
    + `${String(entry.to)} at ${short(entry.sha)}`;
}

/** Whether a line of a file is the `status` of its frontmatter. */
function isStatus(lines, index) {
  const end = lines.findIndex((line, at) => at > 0 && line.trimEnd() === '---');
  return lines[0]?.trimEnd() === '---' && index > 0 && index < end
    && lines[index].startsWith('status:');
}

/** What an approve commit changes, when it is more than the status line of the item's file. */
function approveChange(sha, parent, path, cwd) {
  const files = differing(parent, sha, cwd);
  if (files.length !== 1 || files[0] !== path) {
    return `changes ${files.length === 0 ? 'no file' : shown(files)}, not ${path} alone`;
  }
  const [header] = git(['diff-tree', '-r', '--raw', '--no-renames', '--ignore-submodules=none',
    '--no-abbrev', '-z', parent, sha, '--'], cwd).split('\0');
  const [from, to, before, after, status] = header.slice(1).split(' ');
  if (status !== 'M' && status !== 'T') return `changes more than the status line of ${path}`;
  if (from !== to) return `changes the mode of ${path}`;
  // Read as bytes, one character each, so that no two contents read the same.
  const [old, now] = [before, after].map((blob) =>
    git(['cat-file', 'blob', blob], cwd, { encoding: 'latin1' }).split('\n'));
  const changed = now.flatMap((line, index) => (line === old[index] ? [] : [index]));
  if (old.length !== now.length || changed.length !== 1 || !isStatus(old, changed[0])
    || !isStatus(now, changed[0])) {
    return `changes more than the status line of ${path}`;
  }
  return undefined;
}

/** The approve commit is WingFoil's own, and not yet on the integration branch, `point`. */
function checkApprove(entry, path, point, cwd, failItem) {
  const { sha } = entry;
  const approve = `the approve ${short(sha)}`;
  const missing = [['approver', 'approver'], ['wingfoil', 'WingFoil version']]
    .filter(([key]) => typeof entry[key] !== 'string' || entry[key] === '')
    .map(([, name]) => `no ${name}`);
  if (missing.length > 0) {
    failItem(`${approve} is not WingFoil's: ${missing.join(' and ')} in memory history`);
  }
  const parents = parentsOf(sha, cwd);
  if (parents.length !== 1) {
    failItem(`${approve} has ${parents.length} parents, not one`);
  } else {
    const change = approveChange(sha, parents[0], path, cwd);
    if (change !== undefined) failItem(`${approve} ${change}`);
  }
  const [written, committed] = git(['log', '-1', '--no-show-signature', '--format=%at %ct', sha,
    '--'], cwd).trim().split(' ');
  if (written !== committed) {
    failItem(`${approve} was rewritten, its author and committer dates differ: a new approve is `
      + 'needed');
  }
  if (point !== undefined && isAncestor(sha, point, cwd)) {
    failItem(`${approve} is already on the integration branch: an approve merges once`);
  }
}

/**
 * The commits that explain a content that is not the approved one: those after the approve, not on
 * the integration branch, that change one of the files; when there is none, the merges among them.
 */
function explain(sha, point, files, cwd) {
  const range = [`${sha}..HEAD`, ...(point === undefined ? [] : ['--not', point])];
  const later = gitLines(['rev-list', '--parents', ...range, '--'], cwd)
    .map((line) => line.split(' '));
  const wanted = new Set(files);
  const named = later.filter(([commit, parent]) => parent !== undefined
    && differing(parent, commit, cwd).some((file) => wanted.has(file)));
  const list = (found) => found.map(([commit]) => short(commit)).join(', ');
  if (named.length > 0) return `; changed by ${list(named)}`;
  const merges = later.filter((line) => line.length > 2);
  return merges.length > 0 ? `; no commit changes them, see the merges ${list(merges)}` : '';
}

/** The head's content is the approve merged with the integration branch by git, nothing else. */
function checkContent(sha, point, cwd, failItem) {
  let expected = sha;
  if (point !== undefined) {
    const found = run('git', ['merge-base', '--all', 'HEAD', point], cwd);
    // Exit 1: no common history, so nothing of the integration branch to merge.
    if (found.status !== 0 && found.status !== 1) {
      throw new EnvironmentError(`git merge-base: ${found.stderr.trim()}`);
    }
    for (const base of found.stdout.split('\n').filter((line) => line !== '')) {
      if (isAncestor(base, sha, cwd)) continue;
      const { tree, conflicts } = mergeOf(expected, base, cwd);
      if (conflicts !== undefined) {
        failItem(`the integration branch does not merge by itself into the approve ${short(sha)}: `
          + `${shown(conflicts)} in conflict${explain(sha, point, conflicts, cwd)}`);
        return;
      }
      expected = git(['commit-tree', tree, '-p', expected, '-p', base, '-m', 'expected'], cwd,
        { env: { ...process.env, ...WRITER } }).trim();
    }
  }
  const files = differing(expected, 'HEAD', cwd);
  if (files.length > 0) {
    failItem(`the content is not the one approved at ${short(sha)}: ${shown(files)} differ`
      + explain(sha, point, files, cwd));
  }
}

/**
 * The approve, the content and the gate's finalize of one item at a checkout (spec-004 §6.4): its
 * success line, or undefined with its failures recorded, each line prefixed. `point` is the
 * integration branch the checkout is to be merged into, undefined when it is not known.
 */
function checkItem(ref, type, cwd, prefix, point) {
  const found = history(ref, cwd);
  if (found.error !== undefined) {
    fail(`${prefix}${ref}: memory history failed: ${found.error}`);
    return undefined;
  }
  const { id, path, entries } = found;
  const failItem = (line) => fail(`${prefix}${id}: ${line}`);
  const { state, sub } = TYPES[type];
  const changes = entries.filter((entry) => entry.from !== entry.to);
  const last = changes[changes.length - 1];
  if (last === undefined || last.operation !== 'approve' || last.to !== state) {
    fail(`${prefix}${id}: the last state change is ${change(last)}, not the approve to ${state}`);
  } else {
    checkApprove(last, path, point, cwd, failItem);
    checkContent(last.sha, point, cwd, failItem);
  }
  const status = entries.length === 0 ? 'no state' : entries[entries.length - 1].to;
  if (status !== state) fail(`${prefix}${id}: at ${String(status)}, not at ${state}`);
  const approve = [...changes].reverse()
    .find((entry) => entry.operation === 'approve' && entry.to === state);
  const element = `${type}:${id}`;
  const finalizes = commits(['HEAD'], cwd).filter((commit) =>
    commit.phases.includes(`${sub}.gate completed`) && commit.elements.includes(element));
  if (finalizes.length === 0) {
    fail(`${prefix}${id}: no commit records ${sub}.gate completed for ${element}`);
    return undefined;
  }
  if (approve === undefined) return undefined;
  const descends = finalizes.find((commit) => commit.sha !== approve.sha
    && isAncestor(approve.sha, commit.sha, cwd));
  if (descends === undefined) {
    fail(`${prefix}${id}: the gate's finalize ${short(finalizes[0].sha)} does not descend from `
      + `the approve ${short(approve.sha)}`);
    return undefined;
  }
  return `${element} approved at ${short(approve.sha)}, its gate finalized at `
    + short(descends.sha);
}

/** A pull request: its item from the title and the Implements: line, at the checkout's HEAD. */
function pullRequest() {
  // The commits the pull request brings: those the integration branch does not hold; with no
  // GATE_BRANCH, the head's whole history.
  const branch = process.env['GATE_BRANCH'];
  const point = branch === undefined || branch === '' ? undefined : originRef(branch);
  const range = point === undefined ? ['HEAD'] : ['HEAD', '--not', point];
  const title = process.env['GATE_TITLE'];
  if (title === undefined) throw new EnvironmentError('GATE_TITLE is not set');
  const body = process.env['GATE_BODY'] ?? '';
  const fromTitle = itemIn(title);
  const line = body.split(/\r?\n/).find((each) => each.trimStart().startsWith('Implements:'));
  const fromBody = line === undefined ? undefined : itemIn(line);
  const ref = fromTitle ?? fromBody;
  if (ref === undefined) {
    fail('no item: neither the title nor an Implements: line names a task-… or bug-… id');
    return undefined;
  }
  if (fromTitle !== undefined && fromBody !== undefined && !sameItem(fromTitle, fromBody)) {
    fail(`the title names ${fromTitle}, the Implements: line ${fromBody}`);
  }
  const success = checkItem(ref, typeOf(ref), '.', '', point);
  const items = finalizedItems(range, '.');
  if (items.length > 1) fail(`the gate's finalizes name ${names(items)}`);
  return failures.length === 0 ? success : undefined;
}

/** A merge commit holds git's own merge of its two parents, and nothing else. */
function checkMergeContent(sha, first, second) {
  const { tree, conflicts } = mergeOf(first, second, '.');
  if (conflicts !== undefined) {
    fail(`${short(sha)}: git does not merge its parents by itself: ${shown(conflicts)} in `
      + 'conflict');
    return;
  }
  const files = differing(tree, sha, '.');
  if (files.length > 0) {
    fail(`${short(sha)}: the merge commit's content is not git's own merge of its parents: `
      + `${shown(files)} differ`);
  }
}

/** A merge commit of a push: one pull request's, its second parent passing the checks. */
function checkMerge(sha, first, second) {
  const prefix = `${short(sha)}: `;
  checkMergeContent(sha, first, second);
  const items = finalizedItems([second, '--not', first], '.');
  if (items.length === 0) {
    fail(`${prefix}no gate finalize among the commits the pull request brings`);
    return;
  }
  if (items.length > 1) {
    fail(`${prefix}the gate's finalizes name ${names(items)}`);
    return;
  }
  const [element] = items;
  const id = idOf(element);
  const type = element.startsWith('bug:') ? 'bug' : element.startsWith('task:') ? 'task'
    : typeOf(id);
  // The pull request's title, where the forge writes it: the paragraphs after the subject.
  const paragraphs = git(['log', '-1', '--no-show-signature', '--format=%B', sha]).trim()
    .split(/\n[ \t]*\n/);
  const named = itemIn(paragraphs.slice(1).join('\n'));
  if (named !== undefined && !sameItem(named, id)) {
    fail(`${prefix}the message names ${named}, the gate's finalize ${id}`);
  }
  const folder = mkdtempSync(join(tmpdir(), 'pull-request-gate-'));
  try {
    git(['worktree', 'add', '--quiet', '--detach', folder, second]);
    try {
      checkItem(id, type, folder, prefix, first);
    } finally {
      git(['worktree', 'remove', '--force', folder]);
    }
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

/** A commit that is not a merge: the forge must not have created it from a pull request. */
function checkCommit(sha) {
  const result = run('gh', ['api', `repos/{owner}/{repo}/commits/${sha}/pulls`, '--jq',
    '.[].number'], '.');
  if (result.status !== 0) {
    throw new EnvironmentError(`gh api: ${result.stderr.trim()}`);
  }
  const [number] = result.stdout.split('\n').map((each) => each.trim())
    .filter((each) => each !== '');
  if (number !== undefined) {
    fail(`${short(sha)}: created from pull request #${number}, a squash or a rebase`);
  }
}

/** A push to the integration branch: each first-parent commit it adds. */
function push() {
  const before = required('GATE_BEFORE');
  const after = required('GATE_AFTER');
  const branch = required('GATE_BRANCH');
  let range = [`${before}..${after}`];
  if (ZERO.test(before)) {
    // A new branch: the pushed commits no other branch of origin holds. --exclude matches the
    // names --remotes lists, without their refs/remotes/ prefix.
    originRef(branch);
    range = [after, '--not', `--exclude=origin/${branch}`, '--exclude=origin/HEAD',
      '--remotes=origin'];
  }
  const list = git(['rev-list', '--first-parent', '--reverse', ...range]).split('\n')
    .map((each) => each.trim()).filter((each) => each !== '');
  for (const sha of list) {
    const parents = parentsOf(sha, '.');
    if (parents.length === 2) checkMerge(sha, parents[0], parents[1]);
    else if (parents.length > 2) {
      fail(`${short(sha)}: ${parents.length} parents, not one pull request's merge`);
    } else checkCommit(sha);
  }
  return `push: ${list.length} first-parent commits checked`;
}

function main() {
  const event = required('GATE_EVENT');
  // A git older than 2.38 stops here, whether or not the checks below need a merge.
  mergeOf('HEAD', 'HEAD', '.');
  let success;
  if (event === 'pull_request') success = pullRequest();
  else if (event === 'push') success = push();
  else throw new EnvironmentError(`GATE_EVENT ${event} is neither pull_request nor push`);
  if (failures.length > 0) {
    for (const line of failures) console.error(`${PREFIX}${line}`);
    process.exitCode = 1;
  } else {
    if (success !== undefined) console.log(success);
    process.exitCode = 0;
  }
}

try {
  main();
} catch (error) {
  for (const line of failures) console.error(`${PREFIX}${line}`);
  console.error(`${PREFIX}${error instanceof EnvironmentError ? error.message
    : `unexpected: ${error instanceof Error ? error.stack ?? error.message : String(error)}`}`);
  process.exitCode = 2;
}
