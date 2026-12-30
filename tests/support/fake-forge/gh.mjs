// The fake forge's `gh` (task-127): the subset of GitHub's CLI the pack
// governance/pull-request-merge uses, run through the shim tests/support/fake-forge.ts writes.
// - `gh pr create --base <b> --head <h> --title <t> --body-file <f>`;
// - `gh pr view <n> --json <fields>`;
// - `gh pr merge <n> --merge` (`--squash` and `--rebase` refused: the repository disallows them);
// - `gh api repos/{owner}/{repo}/commits/<sha>/pulls[?per_page=<n>&page=<n>] [--jq '.[].number']`;
// and, for governance/pull-request-conversation (task-135), the calls of `gh api` api.mjs serves.
// It reads its environment: FAKE_FORGE_STATE and FAKE_FORGE_CONTROL (store.mjs),
// FAKE_FORGE_REPOSITORY (the repository it acts on, GitHub's remote), GH_REPO (`owner/repo`,
// the one asked for), FAKE_FORGE_NAME (the forge's own, GH_REPO's when absent),
// FAKE_FORGE_AUTHOR (`Name <email>`, the merge's author), and GH_TOKEN or GITHUB_TOKEN. Its git
// calls run in the repository with the caller's GIT_* variables dropped. Each refusal: a message on
// stderr, exit 1 (4 with no token), nothing written. Anything else fails naming the unsupported
// command.
import console from 'node:console';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { URLSearchParams } from 'node:url';

import { callApi, checkPages, paged, readInputs } from './api.mjs';
import { MERGE_DATE, restPull } from './rest.mjs';
import {
  asked, brought, commitOf, commitStore, failWhenAsked, git, gitRun, headOf, isFork, labels, lock, logCall,
  refreshed, Refusal, repository, required, signedIn, stage, tip, unlock, unstage,
  unsupported,
} from './store.mjs';

/** The merge commit's committer: GitHub's, no team member's (dl-049 D4). */
const COMMITTER = { name: 'GitHub', email: 'noreply@github.example' };
const FIELDS = ['baseRefName', 'body', 'headRefName', 'headRefOid', 'isDraft', 'mergeCommit',
  'mergedAt', 'number', 'state', 'title', 'url'];
// The lookup's path: `{owner}` and `{repo}` both or neither, names compared case-sensitively,
// the commit a SHA (full or abbreviated), not a ref.
const PULLS_PATH = /^\/?repos\/([^/]+)\/([^/]+)\/commits\/([^/]+)\/pulls$/;

const argv = process.argv.slice(2);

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

function pullNumbered(pulls, text) {
  const number = /^[1-9]\d*$/.test(text) ? Number(text) : NaN;
  const pull = pulls.find((entry) => entry.number === number);
  if (pull === undefined) {
    throw new Refusal(`GraphQL: Could not resolve to a PullRequest with the number of ${text}. `
      + '(repository.pullRequest)');
  }
  return pull;
}

// --- the commands

function create(args) {
  const found = options(args, ['--base', '--head', '--title', '--body-file']);
  const base = found['--base'];
  const head = found['--head'];
  failWhenAsked('pull.create');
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
  const pulls = refreshed();
  // One open pull request per head whatever its base: stricter than GitHub, as criterion 1 asks.
  const open = pulls.find((pull) => pull.state === 'OPEN' && pull.headRefName === head
    && !isFork(pull));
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
  failWhenAsked('pull.view');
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
  failWhenAsked('pull.merge');
  const pull = pullNumbered(refreshed(), number);
  if (pull.state === 'MERGED') {
    // As `gh` outside a terminal (the approver's ruling): a warning, exit 0, nothing written.
    unstage();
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
  const head = headOf(pull);
  if (base === null || head === null) throw unmergeable;
  const tree = gitRun(['merge-tree', '--write-tree', base, head]);
  if (tree.status === 1) throw unmergeable;
  if (tree.status !== 0) throw new Refusal(`fake forge: git merge-tree: ${tree.stderr.trim()}`);
  const [owner] = (pull.headRepository ?? repository().fullName).split('/');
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

/** A commit's pull requests, the merge gate's lookup; any other path is api.mjs's. */
function api(args, account) {
  const [path, ...rest] = args;
  const [route = '', search = ''] = (path ?? '').split('?');
  const match = PULLS_PATH.exec(route);
  if (match === null) return callApi(args, account);
  let jq;
  if (rest.length > 0) {
    jq = options(rest, ['--jq'])['--jq'];
    if (jq !== '.[].number') throw unsupported();
  }
  const query = new URLSearchParams(search);
  checkPages(query, path);
  failWhenAsked('commit.pulls');
  const { owner, name, fullName } = repository();
  const literal = match[1] === '{owner}' && match[2] === '{repo}';
  const wanted = literal ? asked() : { owner: match[1], name: match[2] };
  if (wanted.owner !== owner || wanted.name !== name) {
    throw new Refusal('gh: Not Found (HTTP 404)');
  }
  const missing = new Refusal(`gh: No commit found for SHA: ${match[3]} (HTTP 422)`);
  const sha = commitOf(match[3]);
  if (sha === null) throw missing;
  // GitHub does not name a fork's open pull request here (task-135's recording).
  const pulls = paged(refreshed()
    .filter((pull) => (pull.mergeCommit === sha || pull.commits.includes(sha))
      && !(pull.state === 'OPEN' && isFork(pull))), query);
  if (jq !== undefined) {
    process.stdout.write(pulls.map((pull) => `${pull.number}\n`).join(''));
    return;
  }
  process.stdout.write(JSON.stringify(pulls.map((pull) =>
    restPull(pull, fullName, tip(pull.baseRefName) ?? '', labels()))));
}

function main() {
  const [group, command, ...args] = argv;
  const account = signedIn(group === 'api');
  if (group === 'pr' && asked().fullName !== repository().fullName) {
    throw new Refusal('GraphQL: Could not resolve to a Repository with the name '
      + `'${asked().fullName}'. (repository)`);
  }
  if (group === 'pr' && command === 'create') return create(args);
  if (group === 'pr' && command === 'view') return view(args);
  if (group === 'pr' && command === 'merge') return merge(args);
  if (group === 'api' && command !== undefined) return api([command, ...args], account);
  throw unsupported();
}

logCall(argv);
// Before the lock: what writes to stdin may be another call of the fake.
if (argv[0] === 'api') await readInputs(argv);
try {
  lock();
  main();
  commitStore();
} catch (error) {
  if (!(error instanceof Refusal)) throw error;
  process.stdout.write(error.stdout);
  console.error(error.message);
  process.exitCode = error.exit;
} finally {
  unlock();
}
