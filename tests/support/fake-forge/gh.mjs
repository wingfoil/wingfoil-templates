// The fake forge's `gh` (task-127): the subset of GitHub's CLI the pack
// governance/pull-request-merge uses, run through the shim tests/support/fake-forge.ts writes.
// - `gh pr create --base <b> --head <h> --title <t> --body-file <f>`;
// - `gh pr view <n> --json <fields>`;
// - `gh pr merge <n> --merge` (`--squash` and `--rebase` refused: the repository disallows them);
// - `gh api repos/{owner}/{repo}/commits/<sha>/pulls [--jq '.[].number']`.
// It reads its environment: FAKE_FORGE_STATE (the store, one <n>.json per pull request),
// FAKE_FORGE_REPOSITORY (the repository it acts on, GitHub's remote), GH_REPO (`owner/repo`) and
// FAKE_FORGE_AUTHOR (`Name <email>`, the merge's author). Its git calls run in the repository with
// the caller's GIT_* variables dropped. Each refusal: exit 1, a message on stderr, nothing written.
// Anything else fails naming the unsupported command.
import { spawnSync } from 'node:child_process';
import console from 'node:console';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import process from 'node:process';

import { MERGE_DATE, restPull } from './rest.mjs';

/** The merge commit's committer: GitHub's, no team member's (dl-049 D4). */
const COMMITTER = { name: 'GitHub', email: 'noreply@github.example' };
const FIELDS = ['baseRefName', 'body', 'headRefName', 'headRefOid', 'isDraft', 'mergeCommit',
  'mergedAt', 'number', 'state', 'title', 'url'];
// The lookup's path: `{owner}` and `{repo}` both or neither, names compared case-sensitively,
// the commit a SHA (full or abbreviated), not a ref.
const PULLS_PATH = /^\/?repos\/([^/]+)\/([^/]+)\/commits\/([^/]+)\/pulls$/;
const BUFFER = 64 * 1024 * 1024;

/** A refusal: its message goes to stderr, the exit is 1. */
class Refusal extends Error {}

const argv = process.argv.slice(2);

function unsupported() {
  return new Refusal(`fake forge: unsupported: gh ${argv.join(' ')}`);
}

function required(name) {
  const value = process.env[name];
  if (value === undefined || value === '') throw new Refusal(`${name} is not set`);
  return value;
}

/** `--name value` options, each named once, all of `names` and no other; else unsupported. */
function options(args, names) {
  const found = {};
  for (let index = 0; index < args.length; index += 2) {
    const name = args[index];
    const value = args[index + 1];
    if (!names.includes(name) || value === undefined || name in found) throw unsupported();
    found[name] = value;
  }
  if (names.some((name) => !(name in found))) throw unsupported();
  return found;
}

// --- git, in the repository the fake acts on

/** The caller's environment without its GIT_* variables (task-045), plus `extra`. */
function gitEnv(extra = {}) {
  const env = Object.fromEntries(Object.entries(process.env)
    .filter(([key]) => !key.startsWith('GIT_')));
  return { ...env, ...extra };
}

function gitRun(args, extra) {
  const result = spawnSync('git', args, { cwd: required('FAKE_FORGE_REPOSITORY'),
    env: gitEnv(extra), encoding: 'utf8', maxBuffer: BUFFER });
  if (result.error !== undefined) throw new Refusal(`fake forge: git: ${result.error.message}`);
  return result;
}

/** A git command that must exit 0; its stdout. */
function git(args, extra) {
  const result = gitRun(args, extra);
  if (result.status !== 0) {
    throw new Refusal(`fake forge: git ${args[0]}: ${result.stderr.trim()}`);
  }
  return result.stdout;
}

/** The branch's tip, or null when the repository has no such branch. */
function tip(branch) {
  const result = gitRun(['rev-parse', '--verify', '--quiet', `refs/heads/${branch}^{commit}`]);
  return result.status === 0 ? result.stdout.trim() : null;
}

/** The commits `head` brings beyond `base`, oldest first. */
function brought(base, head) {
  return git(['rev-list', '--reverse', `${base}..${head}`]).split('\n').filter(Boolean);
}

// --- the store

function state() {
  const dir = required('FAKE_FORGE_STATE');
  if (!existsSync(dir)) throw new Refusal(`FAKE_FORGE_STATE: no such directory: ${dir}`);
  return dir;
}

function storedPulls() {
  return readdirSync(state()).filter((name) => /^\d+\.json$/.test(name))
    .map((name) => Number(name.slice(0, -'.json'.length))).sort((a, b) => a - b)
    .map((number) => JSON.parse(readFileSync(join(state(), `${number}.json`), 'utf8')));
}

/** The pull requests to write, by number: written only once the command succeeds. */
const staged = new Map();

function stage(pull) {
  staged.set(pull.number, pull);
}

/** Write the staged pull requests: the command succeeded. */
function commitStore() {
  for (const pull of staged.values()) {
    writeFileSync(join(state(), `${pull.number}.json`), `${JSON.stringify(pull, null, 2)}\n`);
  }
}

/**
 * Every pull request, its open ones' head and brought commits read again from their branches, in
 * memory: those that changed are staged, written only if the command succeeds.
 */
function refreshed() {
  return storedPulls().map((pull) => {
    if (pull.state !== 'OPEN') return pull;
    const head = tip(pull.headRefName);
    const base = tip(pull.baseRefName);
    if (head === null || base === null) return pull;
    const next = { ...pull, headRefOid: head, commits: brought(base, head) };
    if (JSON.stringify(next) !== JSON.stringify(pull)) stage(next);
    return next;
  });
}

function pullNumbered(pulls, text) {
  const number = /^[1-9]\d*$/.test(text) ? Number(text) : NaN;
  const pull = pulls.find((entry) => entry.number === number);
  if (pull === undefined) {
    throw new Refusal(`GraphQL: Could not resolve to a PullRequest with the number of ${text}. `
      + '(repository.pullRequest)');
  }
  return pull;
}

/** `GH_REPO`'s owner and name. */
function repository() {
  const value = required('GH_REPO');
  const [owner, name, ...rest] = value.split('/');
  if (!owner || !name || rest.length > 0) {
    throw new Refusal(`GH_REPO: not <owner>/<repo>: ${value}`);
  }
  return { owner, name, fullName: `${owner}/${name}` };
}

// --- the commands

function create(args) {
  const found = options(args, ['--base', '--head', '--title', '--body-file']);
  const base = found['--base'];
  const head = found['--head'];
  const { fullName } = repository();
  const bodyFile = resolve(found['--body-file']);
  if (!existsSync(bodyFile)) {
    throw new Refusal(`failed to read file ${found['--body-file']}: no such file or directory`);
  }
  const body = readFileSync(bodyFile, 'utf8');
  const baseTip = tip(base);
  const headTip = tip(head);
  if (baseTip === null) {
    throw new Refusal('pull request create failed: GraphQL: Base ref must be a branch '
      + '(createPullRequest)');
  }
  if (headTip === null) {
    throw new Refusal('pull request create failed: GraphQL: Head ref must be a branch '
      + '(createPullRequest)');
  }
  const pulls = storedPulls();
  // One open pull request per head whatever its base: stricter than GitHub, as criterion 1 asks.
  const open = pulls.find((pull) => pull.state === 'OPEN' && pull.headRefName === head);
  if (open !== undefined) {
    throw new Refusal(`a pull request for branch "${head}" into branch "${open.baseRefName}" `
      + `already exists:\n${open.url}`);
  }
  const commits = brought(base, head);
  if (commits.length === 0) {
    throw new Refusal(`pull request create failed: GraphQL: No commits between ${base} and ${head} `
      + '(createPullRequest)');
  }
  const number = pulls.reduce((last, pull) => Math.max(last, pull.number), 0) + 1;
  const pull = {
    number, title: found['--title'], body, state: 'OPEN', baseRefName: base, headRefName: head,
    headRefOid: headTip, url: `https://github.example/${fullName}/pull/${number}`,
    mergeCommit: null, mergedAt: null, commits,
  };
  stage(pull);
  process.stdout.write(`${pull.url}\n`);
}

function view(args) {
  const [number, ...rest] = args;
  if (number === undefined || number.startsWith('-')) throw unsupported();
  const fields = options(rest, ['--json'])['--json'].split(',');
  const unknown = fields.find((field) => !FIELDS.includes(field));
  if (unknown !== undefined) {
    throw new Refusal(`Unknown JSON field: "${unknown}"\nAvailable fields:\n  `
      + FIELDS.join('\n  '));
  }
  const pull = pullNumbered(refreshed(), number);
  const all = {
    baseRefName: pull.baseRefName, body: pull.body, headRefName: pull.headRefName,
    headRefOid: pull.headRefOid, isDraft: false,
    mergeCommit: pull.mergeCommit === null ? null : { oid: pull.mergeCommit },
    mergedAt: pull.mergedAt, number: pull.number, state: pull.state, title: pull.title,
    url: pull.url,
  };
  const output = Object.fromEntries([...new Set(fields)].sort()
    .map((field) => [field, all[field]]));
  process.stdout.write(`${JSON.stringify(output)}\n`);
}

/** `Name <email>`, the account `gh` is signed in with. */
function author() {
  const value = required('FAKE_FORGE_AUTHOR');
  const match = /^(.+?)\s*<([^<>]+)>$/.exec(value);
  if (match === null) throw new Refusal(`FAKE_FORGE_AUTHOR: not "Name <email>": ${value}`);
  return { name: match[1], email: match[2] };
}

function merge(args) {
  const [number, ...flags] = args;
  if (number === undefined || number.startsWith('-')) throw unsupported();
  const methods = ['--merge', '--squash', '--rebase'];
  if (flags.some((flag) => !methods.includes(flag)) || new Set(flags).size !== flags.length) {
    throw unsupported();
  }
  if (flags.length === 0) {
    throw new Refusal('--merge, --rebase, or --squash required when not running interactively');
  }
  if (flags.length > 1) {
    throw new Refusal('only one of --merge, --rebase, or --squash can be enabled');
  }
  const pull = pullNumbered(refreshed(), number);
  if (pull.state === 'MERGED') {
    // As `gh` outside a terminal (the approver's ruling): a warning, exit 0, nothing written.
    staged.clear();
    console.error(`! Pull request #${pull.number} was already merged`);
    return;
  }
  if (flags[0] === '--squash') {
    throw new Refusal('GraphQL: Squash merges are not allowed on this repository. '
      + '(mergePullRequest)');
  }
  if (flags[0] === '--rebase') {
    throw new Refusal('GraphQL: Rebase merges are not allowed on this repository. '
      + '(mergePullRequest)');
  }
  if (pull.state !== 'OPEN') throw new Refusal(`Pull request #${pull.number} is closed`);
  const identity = author();
  const unmergeable = new Refusal(`Pull request #${pull.number} is not mergeable: the merge `
    + 'commit cannot be cleanly created.');
  const base = tip(pull.baseRefName);
  const head = tip(pull.headRefName);
  if (base === null || head === null) throw unmergeable;
  const tree = gitRun(['merge-tree', '--write-tree', base, head]);
  if (tree.status === 1) throw unmergeable;
  if (tree.status !== 0) throw new Refusal(`fake forge: git merge-tree: ${tree.stderr.trim()}`);
  const { owner } = repository();
  const commit = git(['commit-tree', tree.stdout.split('\n')[0], '-p', base, '-p', head,
    '-m', `Merge pull request #${pull.number} from ${owner}/${pull.headRefName}`,
    '-m', pull.title], {
    GIT_AUTHOR_NAME: identity.name, GIT_AUTHOR_EMAIL: identity.email,
    GIT_AUTHOR_DATE: MERGE_DATE,
    GIT_COMMITTER_NAME: COMMITTER.name, GIT_COMMITTER_EMAIL: COMMITTER.email,
    GIT_COMMITTER_DATE: MERGE_DATE,
  }).trim();
  git(['update-ref', `refs/heads/${pull.baseRefName}`, commit, base]);
  stage({ ...pull, state: 'MERGED', headRefOid: head, mergeCommit: commit,
    mergedAt: MERGE_DATE, commits: brought(base, head) });
}

function api(args) {
  const [path, ...rest] = args;
  if (path === undefined || path.startsWith('-')) throw unsupported();
  const match = PULLS_PATH.exec(path);
  if (match === null) throw unsupported();
  let jq;
  if (rest.length > 0) {
    jq = options(rest, ['--jq'])['--jq'];
    if (jq !== '.[].number') throw unsupported();
  }
  const { owner, name, fullName } = repository();
  const literal = match[1] === '{owner}' && match[2] === '{repo}';
  if (!literal && (match[1] !== owner || match[2] !== name)) {
    throw new Refusal('gh: Not Found (HTTP 404)');
  }
  const missing = new Refusal(`gh: No commit found for SHA: ${match[3]} (HTTP 422)`);
  if (!/^[0-9a-f]{4,40}$/.test(match[3])) throw missing;
  const resolved = gitRun(['rev-parse', '--verify', '--quiet', `${match[3]}^{commit}`]);
  if (resolved.status !== 0) throw missing;
  const sha = resolved.stdout.trim();
  const pulls = refreshed()
    .filter((pull) => pull.mergeCommit === sha || pull.commits.includes(sha));
  if (jq !== undefined) {
    process.stdout.write(pulls.map((pull) => `${pull.number}\n`).join(''));
    return;
  }
  process.stdout.write(JSON.stringify(pulls.map((pull) =>
    restPull(pull, fullName, tip(pull.baseRefName) ?? ''))));
}

function main() {
  const [group, command, ...args] = argv;
  if (group === 'pr' && command === 'create') return create(args);
  if (group === 'pr' && command === 'view') return view(args);
  if (group === 'pr' && command === 'merge') return merge(args);
  if (group === 'api' && command !== undefined) return api([command, ...args]);
  throw unsupported();
}

try {
  main();
  commitStore();
} catch (error) {
  if (!(error instanceof Refusal)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
