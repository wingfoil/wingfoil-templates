// The fake forge's store and git (task-127, task-135), shared by its `gh` commands (gh.mjs), its
// API calls (api.mjs) and its GraphQL (graphql.mjs). The store is FAKE_FORGE_STATE: one <n>.json
// per pull request, and labels.json, the repository's labels. Beside it FAKE_FORGE_CONTROL holds
// what is not the forge's state: the tokens it accepts, the failures a test asked for, the log of
// its calls. A command stages what it writes; it is written only when the command succeeds.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  appendFileSync, existsSync, linkSync, mkdirSync, readdirSync, readFileSync, rmdirSync, rmSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';

const BUFFER = 64 * 1024 * 1024;
/** The first number of a comment or a review is the one after this, as large as GitHub's are. */
const FIRST_ID = 3000000000;

/** A refusal: its message goes to stderr, `stdout` to stdout, and the command exits `exit`. */
export class Refusal extends Error {
  constructor(message, { stdout = '', exit = 1 } = {}) {
    super(message);
    this.stdout = stdout;
    this.exit = exit;
  }
}

export function unsupported() {
  return new Refusal(`fake forge: unsupported: gh ${process.argv.slice(2).join(' ')}`);
}

export function required(name) {
  const value = process.env[name];
  if (value === undefined || value === '') throw new Refusal(`${name} is not set`);
  return value;
}

// --- git, in the repository the fake acts on

/** The caller's environment, without its GIT_* variables (task-045) and git config; `extra` too. */
function gitEnv(extra = {}) {
  const env = Object.fromEntries(Object.entries(process.env)
    .filter(([key]) => !key.startsWith('GIT_')));
  return { ...env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null', ...extra };
}

export function gitRun(args, extra) {
  const result = spawnSync('git', args, { cwd: required('FAKE_FORGE_REPOSITORY'),
    env: gitEnv(extra), encoding: 'utf8', maxBuffer: BUFFER });
  if (result.error !== undefined) throw new Refusal(`fake forge: git: ${result.error.message}`);
  return result;
}

/** A git command that must exit 0; its stdout. */
export function git(args, extra) {
  const result = gitRun(args, extra);
  if (result.status !== 0) {
    throw new Refusal(`fake forge: git ${args[0]}: ${result.stderr.trim()}`);
  }
  return result.stdout;
}

/** The branch's tip, or null when the repository has no such branch. */
export function tip(branch) {
  const result = gitRun(['rev-parse', '--verify', '--quiet', `refs/heads/${branch}^{commit}`]);
  return result.status === 0 ? result.stdout.trim() : null;
}

/** The commit a full or abbreviated SHA names, or null. */
export function commitOf(sha) {
  if (!/^[0-9a-f]{4,40}$/.test(sha)) return null;
  const result = gitRun(['rev-parse', '--verify', '--quiet', `${sha}^{commit}`]);
  return result.status === 0 ? result.stdout.trim() : null;
}

/** The commits `head` brings beyond `base`, oldest first. */
export function brought(base, head) {
  return git(['rev-list', '--reverse', `${base}..${head}`]).split('\n').filter(Boolean);
}

// --- the store

function state() {
  const dir = required('FAKE_FORGE_STATE');
  if (!existsSync(dir)) throw new Refusal(`FAKE_FORGE_STATE: no such directory: ${dir}`);
  return dir;
}

function readJson(path, absent) {
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : absent;
}

export function storedPulls() {
  return readdirSync(state()).filter((name) => /^\d+\.json$/.test(name))
    .map((name) => Number(name.slice(0, -'.json'.length))).sort((a, b) => a - b)
    .map((number) => readJson(join(state(), `${number}.json`)));
}

/** What to write, by file name: written only once the command succeeds. */
const staged = new Map();

export function stage(pull) {
  staged.set(`${pull.number}.json`, pull);
}

export function stageLabels(labels) {
  staged.set('labels.json', labels);
}

export function unstage() {
  staged.clear();
}

/** Write what is staged: the command succeeded. */
export function commitStore() {
  for (const [name, value] of staged) {
    writeFileSync(join(state(), name), `${JSON.stringify(value, null, 2)}\n`);
  }
}

/** Whether the pull request's head is in another repository, one since deleted included. */
export function isFork(pull) {
  return pull.headRepository !== undefined && pull.headRepository !== repository().fullName;
}

/** The commit at the pull request's head: its branch's tip; a fork's is the one stored. */
export function headOf(pull) {
  return isFork(pull) ? pull.headRefOid : tip(pull.headRefName);
}

/**
 * Every pull request, its open ones' head and brought commits read again from their branches, in
 * memory: those that changed are staged, written only if the command succeeds. One whose branch, or
 * base, was deleted is closed, as GitHub does.
 */
export function refreshed() {
  return storedPulls().map((pull) => {
    if (pull.state !== 'OPEN') return pull;
    const head = headOf(pull);
    const base = tip(pull.baseRefName);
    const next = head === null || base === null ? { ...pull, state: 'CLOSED' }
      : { ...pull, headRefOid: head, commits: brought(base, head) };
    if (JSON.stringify(next) !== JSON.stringify(pull)) stage(next);
    return next;
  });
}

/** The owner and name the variable `from` holds. */
function named(from) {
  const value = required(from);
  const [owner, name, ...rest] = value.split('/');
  if (!owner || !name || rest.length > 0) {
    throw new Refusal(`${from}: not <owner>/<repo>: ${value}`);
  }
  return { owner, name, fullName: `${owner}/${name}` };
}

/** The repository the caller asks for: `GH_REPO`'s owner and name. */
export const asked = () => named('GH_REPO');

/** The forge's one repository: FAKE_FORGE_NAME's, or the caller's when the fake is given none. */
export function repository() {
  const caller = asked();
  return process.env['FAKE_FORGE_NAME'] ? named('FAKE_FORGE_NAME') : caller;
}

/** The repository's labels. */
export function labels() {
  return readJson(join(state(), 'labels.json'), []);
}

export function sameLabel(one, other) {
  return one.toLowerCase() === other.toLowerCase();
}

/** A pull request's comments that were not deleted. */
export function comments(pull) {
  return (pull.comments ?? []).filter((comment) => !comment.deleted);
}

/** The number of the next comment: a deleted one's is not used again. */
export function nextCommentId() {
  return storedPulls().flatMap((pull) => pull.comments ?? [])
    .reduce((last, comment) => Math.max(last, comment.id), FIRST_ID) + 1;
}

// --- the control directory: a fake started without one has no token, failure or log

function control(name) {
  const dir = process.env['FAKE_FORGE_CONTROL'];
  return dir === undefined || dir === '' ? null : join(dir, name);
}

let held = null;

/** Run `make`: false when what it makes is already there. */
function made(make) {
  try {
    make();
    return true;
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    return false;
  }
}

/**
 * Remove the lock of a call that was killed: its process is gone. One waiting call at a time; one
 * killed right here leaves its guard, and the calls after it say which lock they waited for.
 */
function dropDead(path) {
  const guard = `${path}.dead`;
  if (!made(() => mkdirSync(guard))) return;
  try {
    process.kill(Number(readFileSync(path, 'utf8')), 0);
  } catch (error) {
    if (error.code === 'ESRCH') rmSync(path);
    else if (error.code !== 'ENOENT' && error.code !== 'EPERM') throw error;
  } finally {
    rmdirSync(guard);
  }
}

/**
 * Wait for the calls made at the same time: one reads and writes the store at once. The lock is a
 * file with its holder's process id, linked into place so that it is never there without it.
 */
export function lock() {
  const path = control('lock');
  if (path === null) return;
  const own = `${path}.${process.pid}`;
  const until = Date.now() + 30000;
  writeFileSync(own, String(process.pid));
  try {
    while (!made(() => linkSync(own, path))) {
      if (Date.now() > until) throw new Refusal(`fake forge: another call still holds ${path}`);
      dropDead(path);
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20);
    }
    held = path;
  } finally {
    rmSync(own);
  }
}

export function unlock() {
  if (held !== null) rmSync(held);
  held = null;
}

function token() {
  return process.env['GH_TOKEN'] || process.env['GITHUB_TOKEN'] || null;
}

/** One line per call: its arguments, and whether the environment held a token. */
export function logCall(args) {
  const path = control('calls.jsonl');
  if (path !== null) {
    appendFileSync(path, `${JSON.stringify({ args, token: token() !== null })}\n`);
  }
}

function noToken() {
  return process.env['GITHUB_ACTIONS'] === 'true'
    ? new Refusal('gh: To use GitHub CLI in a GitHub Actions workflow, set the GH_TOKEN '
      + 'environment variable. Example:\n  env:\n    GH_TOKEN: ${{ github.token }}', { exit: 4 })
    : new Refusal('To get started with GitHub CLI, please run:  gh auth login\nAlternatively, '
      + 'populate the GH_TOKEN environment variable with a GitHub API authentication token.',
    { exit: 4 });
}

/**
 * The account the call's token stands for; null when no token is named, so that every call but a
 * new write works as before. `api` says which command words the refusal.
 */
export function signedIn(api) {
  const path = control('tokens.json');
  const known = path === null ? {} : readJson(path, {});
  if (Object.keys(known).length === 0) return null;
  const value = token();
  if (value === null) throw noToken();
  const account = known[createHash('sha256').update(value).digest('hex')];
  if (account !== undefined) return account;
  if (!api) {
    throw new Refusal('HTTP 401: Bad credentials (https://api.github.example/graphql)\n'
      + 'Try authenticating with:  gh auth login');
  }
  throw new Refusal('gh: Bad credentials (HTTP 401)', { stdout: JSON.stringify({
    message: 'Bad credentials', documentation_url: 'https://docs.github.example/rest',
    status: '401' }, null, 2) });
}

/** The account a write is made by: with no token named there is none. */
export function writer(account) {
  if (account === null) throw noToken();
  return account;
}

/** Fail as the test asked for `operation`, once or at each call. */
export function failWhenAsked(operation) {
  const path = control('failures.json');
  const failures = path === null ? {} : readJson(path, {});
  const asked = failures[operation];
  if (asked === undefined) return;
  if (asked === 'once') {
    delete failures[operation];
    writeFileSync(path, `${JSON.stringify(failures)}\n`);
  }
  if (operation.startsWith('pull.') && operation !== 'pull.read') {
    throw new Refusal('HTTP 502: Server Error (https://api.github.example/graphql)');
  }
  throw new Refusal('gh: Server Error (HTTP 502)', { stdout: '{"message":"Server Error"}' });
}
