// The conversation's script (spec-005), copied by a project to
// scripts/pull-request-conversation.mjs and run by its workflow files as
// `node pull-request-conversation.mjs <filter|receive|run|publish>`. It reads only its environment
// and the event's file, and needs no dependency.
// Exit codes: 0 done, a drop or a fixed reply included; 1 a fault of the project or of the run;
// 2 the environment (a variable, a program, git, the forge, a shallow clone).
// It prints its own words, ids and commits, never a text of the forge's or of the repository's,
// which GitHub could read as a command of the log.
import { Buffer } from 'node:buffer';
import { spawnSync } from 'node:child_process';
import console from 'node:console';
import { createHash, randomBytes } from 'node:crypto';
import {
  appendFileSync, closeSync, lstatSync, mkdirSync, mkdtempSync, openSync, readFileSync, readSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, posix, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { TextDecoder } from 'node:util';

const PREFIX = 'pull-request-conversation: ';
const BUFFER = 256 * 1024 * 1024;

const ID = /^(task|bug)-[0-9]+(-[a-z0-9]+)*$/;
/** An item's id in a text, as the merge gate reads it. */
const ITEM = /\b(task|bug)-[0-9]+(?:-[a-z0-9]+)*/;
const COMMIT = /^[0-9a-f]{40}$/;
const STATE = /^[a-z][a-z0-9-]{0,39}$/;

const TRUST = '.github/wingfoil-members.json';
const MEMORY = '.wingfoil/memory.yaml';
const CONVERSATIONS = 'docs/conversations';
const PROTECTED_FOLDERS = ['.wingfoil', '.github'];
const PROTECTED_FILES = ['scripts/pull-request-gate.mjs', 'scripts/pull-request-conversation.mjs'];

/** The states an agent answers at, and the role each launches where the project has it. */
const LAUNCHES = { 'in-progress': 'developer', 'in-review': 'reviewer' };
const FALLBACK = 'product-owner';
/** The approved state of each type of item (spec-005 §2). */
const APPROVED = { task: 'approved', bug: 'resolved' };
/** The seconds git and WingFoil have to read the projection (the tests set fewer). */
const STATUS_SECONDS = Number(process.env['CONVERSATION_PROJECTION_SECONDS'] || 300);
/** The seconds the forge has to take the projection and its labels. */
const WRITE_SECONDS = 60;
/** The labels the listener keeps, and the phases that give one. */
const LABEL = 'wf:';
const PHASE = /^[a-z0-9][a-z0-9-]{0,46}$/;

/** A command's limits, quoting included, and a new element's title's. */
const LONGEST = 60_000;
const LONGEST_BYTES = 100_000;
const LONGEST_TITLE = 200;
const LONGEST_THREAD = 500;
const SHOWN = 20;
const SHOWN_LENGTH = 200;
const TRIES = 3;
/** What the forge takes in a comment, and what `publish` takes from `run`. */
const LONGEST_COMMENT = 65_536;
const LARGEST_BUNDLE = 50 * 1024 * 1024;
/** What the check reads of a run: its commits, a commit's files, its object, one text. */
const MOST_COMMITS = 100;
const LARGEST_TREE = 64 * 1024 * 1024;
const LARGEST_COMMIT = 1024 * 1024;
const LARGEST_TEXT = 16 * 1024 * 1024;
/** The seconds the check's own process has. */
const CHECK_SECONDS = 480;
/** The folder, under `RUNNER_TEMP`, and the one file `run` hands over. */
const HANDED = ['conversation-run', 'run.bundle'];

/** The variables no program gets but the one it is for. */
const SECRETS = ['GH_TOKEN', 'GITHUB_TOKEN', 'GH_ENTERPRISE_TOKEN', 'GITHUB_ENTERPRISE_TOKEN',
  'WINGFOIL_FORGE_TOKEN', 'WINGFOIL_AGENT_CREDENTIAL'];
/** The files by which a step speaks to its job: not the agent's. */
const STEP_FILES = ['GITHUB_OUTPUT', 'GITHUB_ENV', 'GITHUB_PATH', 'GITHUB_STATE',
  'GITHUB_STEP_SUMMARY'];
/** git's credential for the forge: the variable's name, never its value. */
const HELPER = '!f() { echo username=x-access-token; echo "password=$WINGFOIL_FORGE_TOKEN"; }; f';

/** A fault of the project or of the run: exit 1. */
class Fault extends Error {}
/** A fault of the environment: exit 2. */
class EnvironmentFault extends Error {}
/** A program wrote more than the script takes of it. */
class TooLarge extends EnvironmentFault {}
/** The push did not succeed, and the branch cannot be read to tell. */
class UnknownPush extends EnvironmentFault {}
/** The event is not handled, and nobody is told: exit 0. */
class Drop extends Error {}
/** The event is not handled, and its author is told why: exit 0. */
class Refusal extends Error {
  /** `parts` are the reply's, after its mark. */
  constructor(...parts) {
    super('a fixed reply');
    this.parts = parts;
  }
}

function say(line) {
  console.error(`${PREFIX}${line}`);
}

// --- the environment

function required(name) {
  const value = process.env[name];
  if (value === undefined || value === '') throw new EnvironmentFault(`${name} is not set`);
  return value;
}

/** Digits alone, that GitHub's own numbers fit. */
function digits(name, most) {
  const value = required(name);
  if (!/^[1-9][0-9]{0,18}$/.test(value) || Number(value) > most) {
    throw new EnvironmentFault(`${name} is not a number of the forge's`);
  }
  return value;
}

/** One value, computed the first time it is asked for. */
function lazy(make) {
  let made;
  return () => {
    made ??= { value: make() };
    return made.value;
  };
}

/** What a job reads from its environment, whatever its subcommand. */
function settings(token) {
  return {
    token: required(token),
    login: required('CONVERSATION_LOGIN'),
    trunk: required('CONVERSATION_BRANCH'),
    folder: resolve(required('CONVERSATION_REPOSITORY')),
    fullName: required('GITHUB_REPOSITORY'),
    server: required('GITHUB_SERVER_URL'),
  };
}

function readEvent() {
  const path = required('GITHUB_EVENT_PATH');
  let event;
  try {
    event = JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    throw new EnvironmentFault('GITHUB_EVENT_PATH holds no event');
  }
  if (typeof event?.repository?.default_branch !== 'string') {
    throw new EnvironmentFault('the event names no default branch');
  }
  return event;
}

/** Outputs for the next jobs, in the order given; each is one line. */
function checkOutputs(outputs) {
  for (const [name, value] of Object.entries(outputs)) {
    if (/[\r\n]/.test(value)) throw new Fault(`the output ${name} holds a line break`);
  }
}

function writeOutputs(outputs) {
  checkOutputs(outputs);
  appendFileSync(required('GITHUB_OUTPUT'),
    Object.entries(outputs).map(([name, value]) => `${name}=${value}\n`).join(''));
}

// --- the programs

/** When every program must have ended: in the check's own process, and for the projection. */
let deadline;

/** `act`, whose programs together have `seconds`. */
function within(seconds, act) {
  const before = deadline;
  deadline = Date.now() + seconds * 1000;
  try {
    return act();
  } finally {
    deadline = before;
  }
}

/** A program run to its end, with no shell and without the job's secrets but those in `more`. */
function run(program, args, { cwd, input = '', more = {}, without = [], stdio, most = BUFFER,
  timeout = deadline === undefined ? undefined : Math.max(1, deadline - Date.now()) }) {
  const env = { ...process.env, GIT_LFS_SKIP_SMUDGE: '1', GIT_NO_REPLACE_OBJECTS: '1' };
  for (const name of [...SECRETS, ...without]) delete env[name];
  const result = spawnSync(program, args, { cwd, maxBuffer: most, env: { ...env, ...more },
    timeout, killSignal: 'SIGKILL', ...(stdio === undefined ? {} : { stdio }),
    ...(stdio === undefined || stdio[0] === 'pipe' ? { input } : {}) });
  if (result.error?.code === 'ENOBUFS') throw new TooLarge(`${program} wrote too much`);
  if (result.error !== undefined) {
    throw new EnvironmentFault(`${program} cannot run: ${String(result.error.code)}`);
  }
  return result;
}

/** git in `folder`, with no hook. */
function gitRun(folder, args, options = {}) {
  return run('git', ['-c', 'core.hooksPath=/dev/null', ...args], { cwd: folder, ...options });
}

/** A git command that must exit 0: its output as bytes. */
function gitBytes(folder, args, options) {
  const result = gitRun(folder, args, options);
  if (result.status !== 0) {
    throw new EnvironmentFault(`git ${args[0]} failed (exit ${String(result.status)})`);
  }
  return result.stdout;
}

const git = (folder, args, options) => gitBytes(folder, args, options).toString('utf8').trim();

/** The entries of a git command's `-z` output. */
const entries = (folder, args, options) => gitBytes(folder, args, options).toString('utf8')
  .split('\0').filter((entry) => entry !== '');

/** A git command that reaches the forge, given its token through the environment. */
function gitForge(site, args) {
  return gitRun(site.folder, ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false',
    '-c', 'credential.helper=', '-c', `credential.helper=${HELPER}`, ...args],
  { more: { WINGFOIL_FORGE_TOKEN: site.token, GIT_TERMINAL_PROMPT: '0' } });
}

/** `gh api`, what it sends on its input: the answer, and whether GitHub gave it as a refusal. */
function forge(site, args, sent) {
  const result = run('gh', ['api', ...args, ...(sent === undefined ? [] : ['--input', '-'])], {
    cwd: site.folder, ...(sent === undefined ? {} : { input: JSON.stringify(sent) }),
    more: { GH_TOKEN: site.token, GH_REPO: site.fullName, GH_PROMPT_DISABLED: '1' } });
  let answer;
  try {
    answer = JSON.parse(result.stdout.toString('utf8'));
  } catch {
    answer = undefined;
  }
  return { ok: result.status === 0 && answer !== undefined, status: result.status, answer };
}

/** A failure of the forge's, named by what was asked and by the HTTP status alone. */
function forgeFault(what, { status, answer }) {
  const http = /^[0-9]{3}$/.test(String(answer?.status)) ? `, HTTP ${answer.status}` : '';
  return new EnvironmentFault(`the forge did not answer: ${what} (gh exit ${String(status)}`
    + `${http})`);
}

/** A GraphQL query's `data`; what the forge does not find is null in it. */
function query(site, what, text, variables) {
  const [owner, name] = site.fullName.split('/');
  const result = forge(site, ['graphql'],
    { query: text, variables: { owner, name, ...variables } });
  const errors = result.answer?.errors;
  const missing = Array.isArray(errors) && errors.length > 0
    && errors.every((error) => error?.type === 'NOT_FOUND');
  if (!result.answer?.data || (!result.ok && !missing)) throw forgeFault(what, result);
  return result.answer.data;
}

/** The WingFoil CLI in `folder`. */
function wingfoilRun(folder, args, options = {}) {
  const cli = process.env['CONVERSATION_WINGFOIL_CLI'];
  return cli !== undefined && cli !== ''
    ? run(process.execPath, [cli, ...args], { cwd: folder, ...options })
    : run('wingfoil', args, { cwd: folder, ...options });
}

/** A line of an item's ledger, as the forge shows it at a commit. */
const ledgerLink = (site, commit, id, line) => link(site,
  `${site.server}/${site.fullName}/blob/${commit}/${CONVERSATIONS}/${id}.jsonl#L${line}`);

/** WingFoil reading: the git it calls runs no hook either (`git status` writes the index). */
const READING = { GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'core.hooksPath',
  GIT_CONFIG_VALUE_0: '/dev/null' };

/** WingFoil in `folder`: its exit status and its JSON, which a failure prints on stderr. */
function wingfoil(folder, args, options = {}) {
  const result = wingfoilRun(folder, args, { more: READING, ...options });
  let document;
  try {
    document = JSON.parse((result.status === 0 ? result.stdout : result.stderr).toString('utf8'));
  } catch {
    document = undefined;
  }
  return { status: result.status, document };
}

// --- the repository

/** WingFoil, and the comparisons, give wrong answers on a shallow clone, with no warning. */
function refuseShallow(folder) {
  if (git(folder, ['rev-parse', '--is-shallow-repository']) !== 'false') {
    throw new EnvironmentFault('the checkout is a shallow clone: fetch the full history');
  }
}

/** The commit a branch of origin is at, by its full name: a tag of the same name is not read. */
function tipOf(folder, branch) {
  return commitAt(folder, `refs/remotes/origin/${branch}`);
}

function commitAt(folder, ref) {
  const result = gitRun(folder, ['rev-parse', '--verify', '--quiet', '--end-of-options',
    `${ref}^{commit}`]);
  const commit = result.stdout.toString('utf8').trim();
  if (result.status !== 0 || !COMMIT.test(commit)) {
    throw new EnvironmentFault('a branch of origin is missing in the checkout');
  }
  return commit;
}

/**
 * The branches' commits, fetched into refs of the script's own: under `refs/remotes/origin/`, a
 * branch named `HEAD` would be written through the checkout's symbolic ref into another's.
 */
const fetchBranches = (site, branches) =>
  fetchOwn(site, branches.map((name) => `refs/heads/${name}`));

/** The same, of any names the forge serves, a commit's own included. */
function fetchOwn(site, names) {
  const own = (index) => `refs/conversation/${index}`;
  const refs = names.map((name, index) => `+${name}:${own(index)}`);
  // No `refmap`: the remote's own would write under `refs/remotes/origin/` as well.
  const result = gitForge(site, ['fetch', '--quiet', '--no-tags', '--no-recurse-submodules',
    '--refmap=', 'origin', ...refs]);
  if (result.status !== 0) {
    throw new EnvironmentFault(`git fetch failed (exit ${String(result.status)})`);
  }
  return names.map((_, index) => commitAt(site.folder, own(index)));
}

/** The commit the forge has a branch at now, or undefined when it has no such branch. */
function branchNow(site, branch) {
  const name = `refs/heads/${branch}`;
  const result = gitForge(site, ['ls-remote', 'origin', name]);
  if (result.status !== 0) {
    throw new EnvironmentFault(`git ls-remote failed (exit ${String(result.status)})`);
  }
  // It gives every ref whose name ends so.
  return result.stdout.toString('utf8').split('\n').map((line) => line.split('\t'))
    .find(([, ref]) => ref === name)?.[0];
}

/** The entry at `path` in a commit, or undefined: its mode, its type and its object. */
function entryAt(folder, commit, path) {
  const [entry] = entries(folder, ['ls-tree', '-z', commit, '--', path]);
  if (entry === undefined) return undefined;
  const [mode, type, object] = entry.slice(0, entry.indexOf('\t')).split(' ');
  return { mode, type, object, path: entry.slice(entry.indexOf('\t') + 1) };
}

const isPlain = (entry) => entry.mode === '100644' || entry.mode === '100755';
/** A file's bytes, up to the largest text the script reads. */
const blobAt = (folder, object) => gitBytes(folder, ['cat-file', 'blob', object],
  { most: LARGEST_TEXT });

/** The files two commits differ in. */
function differing(folder, from, to) {
  return entries(folder, ['diff-tree', '-r', '--name-only', '--no-renames',
    '--ignore-submodules=none', '-z', from, to, '--']);
}

/** From here on git writes files as it holds them, whatever a commit's `.gitattributes` asks. */
function ignoreAttributes(folder) {
  const attributes = resolve(folder, git(folder, ['rev-parse', '--git-path', 'info/attributes']));
  mkdirSync(dirname(attributes), { recursive: true });
  writeFileSync(attributes, '* !filter !working-tree-encoding !ident !text !eol !crlf\n');
}

/** A commit's files in a folder of their own, for WingFoil to read, their bytes as git's. */
function worktree(site, commit) {
  ignoreAttributes(site.folder);
  const folder = join(mkdtempSync(join(required('RUNNER_TEMP'), 'conversation-tree-')), 'tree');
  git(site.folder, ['worktree', 'add', '--quiet', '--detach', folder, commit]);
  return folder;
}

function isProtected(path) {
  const name = path.toLowerCase();
  return PROTECTED_FILES.includes(name)
    || PROTECTED_FOLDERS.some((folder) => name === folder || name.startsWith(`${folder}/`));
}

// --- the project's files

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isText = (value) => typeof value === 'string' && value !== '';
const sameText = (one, other) => one.toLowerCase() === other.toLowerCase();

/** The trust file on the integration branch: its members (spec-005 §5). */
function readTrust(folder, trunk) {
  const wrong = (why) => new Fault(`the trust file ${TRUST} ${why}`);
  const entry = entryAt(folder, trunk, TRUST);
  if (entry === undefined || !isPlain(entry)) {
    throw wrong('is not a plain file of the integration branch');
  }
  let document;
  try {
    document = JSON.parse(blobAt(folder, entry.object).toString('utf8'));
  } catch {
    throw wrong('is not valid JSON');
  }
  if (!isObject(document) || document.format !== 1) throw wrong('is not of format 1');
  if (!Array.isArray(document.members)) throw wrong('has no members');
  const ids = new Set();
  const emails = new Set();
  for (const [index, member] of document.members.entries()) {
    if (!isObject(member) || !isText(member.login) || !isText(member.email)
      || !Number.isSafeInteger(member.id) || member.id <= 0) {
      throw wrong(`lacks a login, an id or an email at member ${index + 1}`);
    }
    if (ids.has(member.id) || emails.has(member.email.toLowerCase())) {
      throw wrong(`names an id or an email twice, at member ${index + 1}`);
    }
    ids.add(member.id);
    emails.add(member.email.toLowerCase());
  }
  return document.members;
}

/** `dna.yaml` as WingFoil reads it: its members, agents and roles, and the run logs' folders. */
function readDna(folder) {
  const { status, document } = wingfoil(folder, ['dna', 'show', '--format', 'json']);
  const team = document?.team;
  if (status !== 0 || !isObject(team)) throw new Fault('WingFoil cannot read dna.yaml');
  const list = (value) => Array.isArray(value) ? value.filter(isObject) : [];
  const runs = document.paths?.runs;
  return { members: list(team.members), agents: list(team.agents),
    roles: list(team.roles).map((role) => role.name),
    runs: [Array.isArray(runs) ? runs : runs ?? []].flat().filter(isText) };
}

const hasRole = (list, role) => Array.isArray(list) && list.includes(role);

/** A plain or quoted scalar on one line; undefined for any other form. */
function scalar(text) {
  const value = text.replace(/ +#.*$/, '').trim();
  if (text.includes('\t')) return undefined;
  if (value.startsWith('"')) return /^"([^"\\]+)"$/.exec(value)?.[1];
  if (value.startsWith('\'')) return /^'([^']+)'$/.exec(value)?.[1];
  return ['', '~', 'null', 'Null', 'NULL'].includes(value)
    || /^[-?:,[\]{}#&*!|>%@`]/.test(value) || value.includes(': ')
    ? undefined : value;
}

/**
 * Each Memory type's `path`, read strictly from `memory.yaml` (the task's Design, D8): under
 * `types:`, a type at two spaces and its `path:` at four. No WingFoil command gives them.
 */
function readTypes(folder, commit) {
  const wrong = (line) => new Fault(`${MEMORY}: line ${line}: a type or its path is not in the `
    + 'form the script reads');
  const entry = entryAt(folder, commit, MEMORY);
  if (entry === undefined || !isPlain(entry)) throw new Fault(`${MEMORY} is not a plain file`);
  const lines = blobAt(folder, entry.object).toString('utf8').split(/\r?\n/);
  const types = new Map();
  let inside = false;
  let seen = false;
  let type;
  const close = (line) => {
    if (type !== undefined && types.get(type) === undefined) throw wrong(line);
  };
  for (const [index, line] of lines.entries()) {
    if (/^\s*(#|$)/.test(line)) continue;
    const indent = /^ */.exec(line)[0].length;
    if (indent === 0) {
      close(index);
      type = undefined;
      inside = /^types:/.test(line);
      if (!inside) continue;
      if (seen || !/^types: *(#.*)?$/.test(line)) throw wrong(index + 1);
      seen = true;
    } else if (inside && indent < 4) {
      close(index);
      type = /^ {2}([A-Za-z0-9_-]+): *(?: #.*)?$/.exec(line)?.[1];
      if (type === undefined || types.has(type)) throw wrong(index + 1);
      types.set(type, undefined);
    } else if (inside && indent === 4) {
      if (type === undefined || line.startsWith('    <<')) throw wrong(index + 1);
      if (!/^ {4}["']?path["']? *:/.test(line)) continue;
      const path = line.startsWith('    path: ') ? scalar(line.slice(10)) : undefined;
      if (path === undefined || types.get(type) !== undefined) throw wrong(index + 1);
      types.set(type, path);
    }
  }
  close(lines.length);
  if (types.size === 0) throw new Fault(`${MEMORY} declares no type the script can read`);
  return types;
}

// --- the texts

/** One line, without its control and format characters: what enters a command, or a list. */
function oneLine(text) {
  return text.replace(/[\r\n\u2028\u2029\t]/g, ' ').replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, '');
}

/** Several lines, without their other control and format characters: what is posted in a block. */
function manyLines(text) {
  return text.toWellFormed().replace(/\r\n|[\r\u2028\u2029]/g, '\n').replaceAll('\t', '    ')
    .replace(/[^\P{Cc}\n]|\p{Cf}/gu, '');
}

/** The first `most` characters, no pair cut in two. */
function cut(text, most) {
  const kept = text.slice(0, most);
  return text.length > most && /[\ud800-\udbff]$/.test(kept) ? kept.slice(0, -1) : kept;
}

/** One POSIX single-quoted argument. */
const quoted = (text) => `'${text.replaceAll('\'', '\'\\\'\'')}'`;

/** A text in a block no line of it can close. */
function fenced(text) {
  const longest = Math.max(2, ...(text.match(/`+/g) ?? []).map((run) => run.length));
  const fence = '`'.repeat(longest + 1);
  return `${fence}\n${text}\n${fence}`;
}

/** Values of the repository's, never in a sentence of the script's (the task's Design, D7). */
function fromRepository(values) {
  const shown = values.slice(0, SHOWN).map((value) => cut(oneLine(value), SHOWN_LENGTH));
  if (values.length > SHOWN) shown.push(`and ${values.length - SHOWN} more`);
  return `From the repository, not to be run:\n\n${fenced(shown.join('\n'))}`;
}

const stateName = (state) => typeof state === 'string' && STATE.test(state) ? state
  : 'an unknown state';

/** A link the forge gave, before it stands in a reply or in a command. */
function link(site, url) {
  if (typeof url !== 'string' || !url.startsWith(`${site.server}/`)
    || /[\s\p{Cc}\p{Cf}]/u.test(url)) {
    throw new EnvironmentFault('the forge gave a link that is not its own');
  }
  return url;
}

function commandPart(what, place, command) {
  return `### Command\n\n${what}, for a POSIX shell (sh, bash, zsh), ${place}:\n\n`
    + fenced(command);
}

const fits = (command) => command.length <= LONGEST
  && Buffer.byteLength(command, 'utf8') <= LONGEST_BYTES;

function approveCommand(id, text, url) {
  const build = (reason) => `wingfoil memory approve ${id} --reason=${quoted(reason)}`;
  const reason = oneLine(text).trim();
  const command = build(reason === '' ? url : reason);
  return fits(command) ? command : build(url);
}

/**
 * The reject with its reason: a review's text, then each open thread; the links alone when that is
 * too long; then one link, the review's or, for a mention, the pull request's.
 */
function rejectCommand(id, { text = '', url, threads, last }) {
  const build = (parts) => `wingfoil memory reject ${id} --reason=${quoted(parts.join(' '))}`;
  const own = oneLine(text).trim();
  const whole = build([...(own === '' ? [] : [own]), ...threads.map((thread) =>
    `[${oneLine(thread.path)}${thread.line === null ? '' : `:${thread.line}`}] `
    + `${cut(oneLine(thread.text).trim(), LONGEST_THREAD)} (${thread.url})`)]);
  if (fits(whole)) return whole;
  const links = build([...(url === undefined ? [] : [url]), ...threads.map((each) => each.url)]);
  return fits(links) ? links : build([last]);
}

// --- what is asked

/**
 * A text without its code spans and its HTML comments, and where one it does not close starts.
 */
function withoutSpans(text) {
  let kept = '';
  let at = 0;
  let open;
  const marks = [...text.matchAll(/`+|<!--/g)];
  const later = new Map();
  for (const [index, mark] of marks.entries()) {
    const places = later.get(mark[0]) ?? Object.assign([], { next: 0 });
    places.push(index);
    later.set(mark[0], places);
  }
  for (const [index, mark] of marks.entries()) {
    if (mark.index < at) continue;
    let end;
    if (mark[0] === '<!--') {
      // One with no end is text, and so are those after it: none has an end.
      const close = open === undefined ? text.indexOf('-->', mark.index + 4) : -1;
      if (close < 0) {
        open ??= mark.index;
        continue;
      }
      end = close + 3;
    } else {
      const places = later.get(mark[0]);
      while (places[places.next] <= index) places.next += 1;
      if (places.next === places.length) continue;
      end = marks[places[places.next]].index + mark[0].length;
    }
    kept += `${text.slice(at, mark.index)} `;
    at = end;
  }
  return { kept: kept + text.slice(at), open };
}

const RULE = /^ {0,3}([-*_])([ \t]*\1){2,}[ \t]*$/;
const HEADING = /^ {0,3}#{1,6}([ \t]|$)/;
/** A list item's marker, with the spaces before the item's text. */
const ITEM_MARK = /^ {0,3}(?:[-+*]|[0-9]{1,9}[.)])(?: *$| {1,4}(?! )| (?= ))/;

/**
 * Where a rule could start in a line, or later: from there on it holds one character of a rule's,
 * and blanks. Asked once for a line, since a line can open thousands of items.
 */
function ruleStart(line) {
  let at = line.trimEnd().length;
  const last = line[at - 1];
  while (at > 0 && (line[at - 1] === last || /[ \t]/.test(line[at - 1]))) at -= 1;
  return at;
}

/** A line with the tabs of its indentation, and those after its items' markers, as spaces. */
function untabbed(line) {
  const lead = /^(?:[ \t]*(?:[-+*]|[0-9]{1,9}[.)])(?=[ \t]))*[ \t]*/.exec(line)[0];
  if (!lead.includes('\t')) return line;
  let text = '';
  for (const each of lead) text += each === '\t' ? ' '.repeat(4 - (text.length % 4)) : each;
  return text + line.slice(lead.length);
}

/** What a comment says in its own words: no quoted line, code or HTML comment (spec-005 §6.3). */
function ownWords(text) {
  const paragraphs = [[]];
  let fence;
  let comment = false;
  let blank = true;
  // The open list items, by the column their text starts at.
  const items = [];
  for (const each of text.split(/\r\n|\r|\n/)) {
    let line = each;
    if (comment) {
      const end = line.indexOf('-->');
      if (end < 0) continue;
      line = line.slice(end + 3);
      comment = false;
    }
    line = untabbed(line);
    if (line.trim() !== '') {
      const indent = /^ */.exec(line)[0].length;
      while (items.length > 0 && indent < items.at(-1)) {
        // A line outside an item ends it, and a fence it left open.
        items.pop();
        blank ||= fence !== undefined;
        fence = undefined;
      }
    }
    line = line.slice(items.at(-1) ?? 0);
    const rule = line.length - ruleStart(line);
    for (let item; fence === undefined && !(line.length <= rule && RULE.test(line))
      && (item = ITEM_MARK.exec(line)) !== null;) {
      // An item with no text on its line has it one space after the marker.
      items.push((items.at(-1) ?? 0) + (item[0].length < line.length ? item[0].length
        : item[0].trimEnd().length + 1));
      line = line.slice(item[0].length);
      paragraphs.push([]);
      blank = true;
    }
    const mark = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence !== undefined) {
      if (mark !== null && mark[1].startsWith(fence) && mark[2].trim() === '') {
        fence = undefined;
        blank = true;
      }
      continue;
    }
    if (mark !== null && !(mark[1].startsWith('`') && mark[2].includes('`'))) {
      fence = mark[1];
      paragraphs.push([]);
      continue;
    }
    if (line.trim() === '' || /^ {0,3}>/.test(line) || (blank && line.startsWith('    '))) {
      paragraphs.push([]);
      blank = line.trim() === '' || blank;
      continue;
    }
    // A heading and a rule end on their line: an indented line after one is code.
    const heading = HEADING.test(line);
    if (heading) paragraphs.push([]);
    blank = heading || RULE.test(line) || /^ {0,3}<!--/.test(line)
      || (paragraphs.at(-1).length > 0 && /^ {0,3}=+[ \t]*$/.test(line));
    // A comment that starts this line and does not end on it goes on over the next ones; one opened
    // later in the line must end in its paragraph, or it is text.
    const { open } = withoutSpans(line);
    comment = open !== undefined && line.slice(0, open).trim() === '';
    paragraphs.at(-1).push(comment ? line.slice(0, open) : line);
    if (blank) paragraphs.push([]);
  }
  return paragraphs.map((lines) => withoutSpans(lines.join('\n')).kept);
}

function mentions(text, login) {
  const name = login.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const word = '[\\p{L}\\p{N}_]';
  const form = new RegExp(`(?<!${word}|[@./+-])@${name}(?!${word}|[-/@]|\\.${word})`, 'iu');
  return ownWords(text).some((part) => form.test(part));
}

/** `/wf <verb> [<text>]`, a mention, or undefined when the comment asks nothing. */
function askedBy(text, login) {
  if (/^\/wf(?: |$)/.test(text)) {
    const [, verb = '', rest = ''] = /^\/wf\s*(\S*)([\s\S]*)$/.exec(text) ?? [];
    return { command: verb, text: rest.trim() };
  }
  return mentions(text, login) ? { mention: true } : undefined;
}

function itemIn(text) {
  return ITEM.exec(text ?? '')?.[0];
}

/** Whether two ids name one item: equal, or one the other's prefix up to a `-`. */
const sameItem = (one, other) => one === other || one.startsWith(`${other}-`)
  || other.startsWith(`${one}-`);

// --- the forge

const PULL = `query($owner: String!, $name: String!, $number: Int!) {
  repository(owner: $owner, name: $name) { pullRequest(number: $number) {
    number title body state url isCrossRepository headRefName headRefOid baseRefName
    headRepository { nameWithOwner } } } }`;

const ACCOUNT = 'login ... on User { databaseId } ... on Bot { databaseId }';
const WRITTEN = `fullDatabaseId url body createdAt lastEditedAt author { ${ACCOUNT} }
  editor { login }`;
/** The lists of a pull request the script reads, each whole, page by page. */
const LISTS = {
  comments: WRITTEN,
  reviews: `${WRITTEN} state submittedAt commit { oid }`,
  reviewThreads: `isResolved path line originalLine comments(first: 1) { nodes { ${WRITTEN} } }`,
};

function readList(site, number, name) {
  const text = `query($owner: String!, $name: String!, $number: Int!, $after: String) {
    repository(owner: $owner, name: $name) { pullRequest(number: $number) {
      ${name}(first: 100, after: $after) { nodes { ${LISTS[name]} }
        pageInfo { hasNextPage endCursor } } } } }`;
  const found = [];
  let after = null;
  for (;;) {
    const page = query(site, `the pull request's ${name}`, text, { number: Number(number), after })
      .repository?.pullRequest?.[name];
    if (!Array.isArray(page?.nodes)) {
      throw new EnvironmentFault(`the forge gave no list of the pull request's ${name}`);
    }
    found.push(...page.nodes.filter((node) => node !== null));
    if (page.pageInfo.hasNextPage !== true) return found;
    if (page.pageInfo.endCursor === after) {
      throw new EnvironmentFault(`the forge gave the same page twice of ${name}`);
    }
    after = page.pageInfo.endCursor;
  }
}

/** The pull request, unless its own form drops it (spec-005 §6.1). */
function readPull(site, number, defaultBranch) {
  const { repository } = query(site, 'the pull request', PULL, { number: Number(number) });
  if (!isObject(repository)) {
    throw new EnvironmentFault('the forge shows no such repository to this token');
  }
  const pull = repository.pullRequest;
  if (!isObject(pull)) throw new Drop('the forge has no such pull request');
  if (pull.state !== 'OPEN') throw new Drop('the pull request is closed');
  if (pull.isCrossRepository !== false
    || !sameText(pull.headRepository?.nameWithOwner ?? '', site.fullName)) {
    throw new Drop('the pull request comes from another repository');
  }
  if ([site.trunk, defaultBranch].includes(pull.headRefName)) {
    throw new Drop('the pull request\'s head is the integration or the default branch');
  }
  const named = itemIn(pull.title);
  const line = (pull.body ?? '').split(/\r?\n/)
    .find((each) => each.trimStart().startsWith('Implements:'));
  const implemented = itemIn(line);
  if (named === undefined && implemented === undefined) {
    throw new Drop('the pull request names no item');
  }
  if (named !== undefined && implemented !== undefined && !sameItem(named, implemented)) {
    throw new Drop('the pull request names two items');
  }
  return { ...pull, item: named ?? implemented };
}

const byAccount = (site, account) => isText(account?.login) && sameText(account.login, site.login);

/** The first of the listener's own comments with one of `marks` (spec-005 §6.6). */
const markedWith = (site, comments, marks) => comments.find((comment) =>
  byAccount(site, comment.author)
  && (comment.lastEditedAt === null || byAccount(site, comment.editor))
  && marks.includes(comment.body.split(/\r?\n/, 1)[0]));

/** Whether the listener has marked an event as handled. */
const isMarked = (site, comments, source) => markedWith(site, comments,
  ['reply', 'answer'].map((kind) => markOf(kind, source))) !== undefined;

/** The projection's comment on a pull request, or undefined. */
const projectionIn = (site, comments, number) => markedWith(site, comments,
  [markOf('projection', `pull-request:${number}`)]);

const markOf = (kind, source) => `<!-- wingfoil-conversation: ${kind} ${source} -->`;

/** A comment of the listener's on the pull request, in reply to an event. */
function post(site, number, kind, source, { parts, block, tail }) {
  const body = commentOf(markOf(kind, source), parts, block, tail);
  if (body === undefined) throw new Fault('the reply is longer than the forge takes');
  postBody(site, number, body);
}

function postBody(site, number, body) {
  const result = forge(site, ['--method', 'POST', `repos/{owner}/{repo}/issues/${number}/comments`],
    { body });
  if (!result.ok) throw forgeFault('a reply was not posted', result);
}

/** A list of the forge's, whole, page by page. */
function pagesOf(site, what, path) {
  const found = [];
  for (let page = 1; ; page += 1) {
    const result = forge(site, [`repos/{owner}/{repo}/${path}?per_page=100&page=${page}`]);
    if (!result.ok || !Array.isArray(result.answer)) throw forgeFault(what, result);
    found.push(...result.answer);
    if (result.answer.length < 100) return found;
  }
}

/** How the forge compares two commits; null when it finds no common one, or not both. */
function comparison(site, from, to) {
  const result = forge(site, [`repos/{owner}/{repo}/compare/${from}...${to}`]);
  if (!result.ok) {
    if (String(result.answer?.status) === '404') return null;
    throw forgeFault('a comparison of two commits', result);
  }
  return result.answer.status;
}

/** The numbers a run of the first workflow names, a hint to be checked (spec-005 §6.2). */
function reviewNamed(event) {
  const given = event.workflow_run;
  const found = /^review pr=([1-9][0-9]{0,9}) id=([1-9][0-9]{0,18})$/
    .exec(String(given?.display_title));
  if (found === null || given.event !== 'pull_request_review' || Number(found[1]) >= 2 ** 31) {
    throw new Drop('the run names no review');
  }
  return { number: found[1], id: found[2] };
}

/** The review, unless it is dropped: it still stands, and its run's commit is the branch's. */
function readReview(site, number, id, { members, headSha, head, trunk }) {
  const reviews = readList(site, number, 'reviews');
  const index = reviews.findIndex((each) => each.fullDatabaseId === id);
  const review = reviews[index];
  if (review === undefined) throw new Drop('the pull request has no such review');
  const decides = (each) => ['APPROVED', 'CHANGES_REQUESTED'].includes(each.state);
  if (!decides(review)) throw new Drop('the review neither approves nor requests changes');
  if (byAccount(site, review.author)) throw new Drop('the review is the listener\'s own');
  const account = review.author?.databaseId;
  if (!members.some((member) => member.id === account)) {
    throw new Drop('the review\'s author is not in the trust file');
  }
  // The forge documents no order of its list, so the time decides, and the order at equal times.
  const at = (each) => Date.parse(each.submittedAt ?? each.createdAt);
  if (reviews.some((each, place) => decides(each) && each.author?.databaseId === account
    && (at(each) > at(review) || (at(each) === at(review) && place > index)))) {
    throw new Drop('a later review of the same member stands');
  }
  if (!COMMIT.test(String(headSha))) throw new Drop('the run names no commit');
  if (!['identical', 'behind'].includes(comparison(site, head, headSha))) {
    throw new Drop('the run\'s commit is not the branch\'s');
  }
  // Null is a branch with no history in common, which receive answers (spec-005 §6.4, check 5).
  if (['identical', 'behind'].includes(comparison(site, trunk, headSha))) {
    throw new Drop('the run\'s commit is the integration branch\'s');
  }
  return review;
}

/** A comment's event, unless its own form drops it. */
function commentHeard(site, event, members) {
  const { comment, issue } = event;
  if (!isObject(issue?.pull_request) || !isObject(comment) || typeof comment.body !== 'string') {
    throw new Drop('the comment is not on a pull request');
  }
  if (byAccount(site, comment.user)) throw new Drop('the comment is the listener\'s own');
  if (!members.some((member) => member.id === comment.user?.id)) {
    throw new Drop('the comment\'s author is not in the trust file');
  }
  const asked = askedBy(comment.body, site.login);
  if (asked === undefined) throw new Drop('the comment asks nothing');
  return asked;
}

// --- the ledger

const LINE_KEYS = {
  comment: ['id', 'author', 'url', 'time', 'text', 'sha256'],
  review: ['id', 'author', 'url', 'time', 'text', 'sha256', 'threads'],
  pause: ['id', 'author', 'url', 'time', 'text', 'sha256'],
  resume: ['id', 'author', 'url', 'time', 'text', 'sha256'],
  answer: ['answers', 'text'],
};
const THREAD_KEYS = ['id', 'author', 'url', 'path', 'line', 'text', 'sha256'];
const TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;
const sha256 = (text) => createHash('sha256').update(text, 'utf8').digest('hex');

const hasKeys = (value, keys) => isObject(value) && Object.keys(value).length === keys.length
  && keys.every((key) => Object.hasOwn(value, key));

/** What a member wrote, in a line or in a thread of it. */
function isWritten(value) {
  return Number.isSafeInteger(value.id) && value.id > 0
    && hasKeys(value.author, ['login', 'id', 'email']) && isText(value.author.login)
    && Number.isSafeInteger(value.author.id) && isText(value.author.email)
    && isText(value.url) && typeof value.text === 'string' && value.sha256 === sha256(value.text);
}

/** Whether a line is one of spec-005 §7.1. */
function isLine(line) {
  if (!isObject(line) || line.format !== 1 || !isText(line.kind)
    || !Object.hasOwn(LINE_KEYS, line.kind)
    || !hasKeys(line, ['format', 'kind', ...LINE_KEYS[line.kind]])) return false;
  if (line.kind === 'answer') {
    return isText(line.answers) && /^(comment|review):[1-9][0-9]*$/.test(line.answers)
      && typeof line.text === 'string';
  }
  if (!isWritten(line) || !isText(line.time) || !TIME.test(line.time)) return false;
  if (line.kind === 'resume') return line.text === '';
  return line.kind !== 'review' || (Array.isArray(line.threads) && line.threads.every((thread) =>
    hasKeys(thread, THREAD_KEYS) && isWritten(thread) && isText(thread.path)
    && (thread.line === null || Number.isSafeInteger(thread.line))));
}

const NOT_PLAIN = 'The item\'s ledger cannot be read: it is not a plain file.';
const TOO_LARGE = 'The item\'s ledger cannot be read: it is over 16 MiB.';

function parseLedger(bytes) {
  const lines = [];
  const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
  for (let from = 0; from < bytes.length;) {
    const end = bytes.indexOf(0x0a, from);
    let line;
    try {
      line = JSON.parse(decoder.decode(bytes.subarray(from, end < 0 ? from : end)));
    } catch {
      line = undefined;
    }
    if (!isLine(line)) {
      throw new Refusal(`The item's ledger cannot be read: line ${lines.length + 1}.`);
    }
    lines.push(line);
    from = end + 1;
  }
  return lines;
}

/**
 * The ledger of the item `ref` names at a commit, read from git's objects: its path, its bytes and
 * its lines. While the full id is not known (`isShort`), the file is found by the start of its
 * name, which must be an id's: the name stands in a link.
 */
function readLedger(folder, commit, ref, isShort = false) {
  for (const path of ['docs', CONVERSATIONS]) {
    const entry = entryAt(folder, commit, path);
    if (entry === undefined) return { bytes: Buffer.alloc(0), lines: [] };
    if (entry.type !== 'tree') throw new Refusal(NOT_PLAIN);
  }
  const names = entries(folder, ['ls-tree', '-z', '--name-only', commit, '--', `${CONVERSATIONS}/`])
    .map((path) => path.slice(CONVERSATIONS.length + 1));
  // WingFoil also takes an id cut inside its slug; a number is never cut.
  const start = /^[a-z]+-[0-9]+$/.test(ref) ? `${ref}-` : ref;
  const name = names.find((each) => each === `${ref}.jsonl`)
    ?? (isShort ? names.find((each) => each.endsWith('.jsonl') && each.startsWith(start)
      && ID.test(each.slice(0, -'.jsonl'.length))) : undefined);
  if (name === undefined) return { bytes: Buffer.alloc(0), lines: [] };
  const path = `${CONVERSATIONS}/${name}`;
  const entry = entryAt(folder, commit, path);
  if (entry === undefined || !isPlain(entry)) throw new Refusal(NOT_PLAIN);
  let bytes;
  try {
    bytes = blobAt(folder, entry.object);
  } catch (error) {
    if (error instanceof TooLarge) throw new Refusal(TOO_LARGE);
    throw error;
  }
  return { path, bytes, lines: parseLedger(bytes) };
}

/** Check 2: a ledger that already holds the event. */
function refuseRecorded(site, { path, lines }, { kind, source, head }) {
  const known = kind === 'review' ? ['review'] : ['comment', 'pause', 'resume'];
  if (!lines.some((line) => known.includes(line.kind) && String(line.id) === source)) return;
  const at = lines.findLastIndex((line) => line.answers === `${kind}:${source}`);
  throw new Refusal('This is already recorded in the ledger and is not handled again.',
    ...(at < 0 ? [] : [`Its answer: ${link(site, `${site.server}/${site.fullName}/blob/${head}/`
      + `${path}#L${at + 1}`)}`]));
}

const isParked = (lines) => lines.findLast((line) =>
  line.kind === 'pause' || line.kind === 'resume')?.kind === 'pause';

/** The ledger with one line more, as a commit on `parent`, made of git's objects alone. */
function commitLine(site, { parent, id, ledger, line, agent }) {
  const { folder } = site;
  const blob = git(folder, ['hash-object', '-w', '--stdin'],
    { input: Buffer.concat([ledger.bytes, Buffer.from(`${JSON.stringify(line)}\n`, 'utf8')]) });
  const index = join(mkdtempSync(join(required('RUNNER_TEMP'), 'conversation-index-')), 'index');
  const more = { GIT_INDEX_FILE: index };
  git(folder, ['read-tree', parent], { more });
  git(folder, ['update-index', '--add', '--cacheinfo',
    `100644,${blob},${CONVERSATIONS}/${id}.jsonl`], { more });
  const tree = git(folder, ['write-tree'], { more });
  return git(folder, ['commit-tree', tree, '-p', parent, '-m',
    `conversation: ${line.kind} on ${id}`], { more: {
    GIT_AUTHOR_NAME: agent.name, GIT_AUTHOR_EMAIL: agent.email,
    GIT_COMMITTER_NAME: agent.name, GIT_COMMITTER_EMAIL: agent.email } });
}

/** Push `commit` over `parent`: false when the branch has moved, or the forge refuses the push. */
function pushOver(site, branch, parent, commit) {
  const result = gitForge(site, ['push', '--porcelain', '--no-recurse-submodules',
    `--force-with-lease=refs/heads/${branch}:${parent}`, site.remote ?? 'origin',
    `${commit}:refs/heads/${branch}`]);
  if (result.status === 0) return true;
  if (/^!\t/m.test(result.stdout.toString('utf8'))) return false;
  throw new EnvironmentFault(`git push failed (exit ${String(result.status)})`);
}

// --- filter

/** The merge gate's completion, for the projection alone: the pull request of its commit. */
function gateHeard(site, event, defaultBranch) {
  const given = event.workflow_run;
  const commit = String(given.head_sha);
  if (event.action !== 'completed' || given.event !== 'pull_request' || !COMMIT.test(commit)
    || !sameText(given.head_repository?.full_name ?? '', site.fullName)) {
    throw new Drop('the gate\'s run is not a pull request\'s of this repository');
  }
  const [found] = pagesOf(site, 'the commit\'s pull requests',
    `commits/${commit}/pulls`).filter((pull) => pull.state === 'open'
    && pull.head?.sha === commit && sameText(pull.head.repo?.full_name ?? '', site.fullName))
    .sort((one, other) => Number(other.base?.ref === site.trunk)
      - Number(one.base?.ref === site.trunk) || one.number - other.number);
  if (found === undefined) throw new Drop('no open pull request has the gate\'s commit');
  const number = String(found.number);
  const pull = readPull(site, number, defaultBranch);
  const said = projectionIn(site, readList(site, number, 'comments'), number);
  const [, at, item] = /^Read at ([0-9a-f]{40}), for ([a-z0-9-]+)\.$/m.exec(said?.body ?? '') ?? [];
  if (at === commit && sameItem(item, pull.item)) {
    throw new Drop('the projection already names this commit and this item');
  }
  return { number, kind: 'gate', source: commit };
}

function filter() {
  const site = settings('GH_TOKEN');
  const name = required('GITHUB_EVENT_NAME');
  const { folder } = site;
  refuseShallow(folder);
  const event = readEvent();
  const trunk = tipOf(folder, site.trunk);
  const defaultBranch = event.repository.default_branch;
  if (name === 'issue_comment') {
    commentHeard(site, event, readTrust(folder, trunk));
    const { number } = event.issue;
    readPull(site, number, defaultBranch);
    return { number, kind: 'comment', source: event.comment.id };
  }
  if (name !== 'workflow_run') throw new Drop('the event is not one the listener hears');
  if (event.workflow_run?.name === 'pull-request-gate') {
    return gateHeard(site, event, defaultBranch);
  }
  if (event.workflow_run?.name !== 'pull-request-conversation-review') {
    throw new Drop('the run is not the first workflow\'s');
  }
  const { number, id } = reviewNamed(event);
  const members = readTrust(folder, trunk);
  const pull = readPull(site, number, defaultBranch);
  readReview(site, number, id, { members, trunk, head: pull.headRefOid,
    headSha: event.workflow_run.head_sha });
  if (isMarked(site, readList(site, number, 'comments'), `review:${id}`)) {
    throw new Drop('the review was handled before');
  }
  return { number, kind: 'review', source: id };
}

// --- receive

/** Check 5: what the pull request changes, read from git's objects against every merge base. */
function refuseProtected(folder, trunk, head) {
  const found = gitRun(folder, ['merge-base', '--all', trunk, head]);
  if (found.status === 1) {
    throw new Refusal('This branch shares no history with the integration branch, so nothing is '
      + 'handled on it.');
  }
  if (found.status !== 0) {
    throw new EnvironmentFault(`git merge-base failed (exit ${String(found.status)})`);
  }
  const files = new Set();
  for (const base of found.stdout.toString('utf8').trim().split('\n')) {
    for (const path of differing(folder, base, head)) if (isProtected(path)) files.add(path);
  }
  if (files.size > 0) {
    throw new Refusal('This pull request changes a protected file, so nothing is handled on it.',
      fromRepository([...files]));
  }
}

/** Check 6: the item at the head, by its full id, and the state its last change gives it. */
function readItem(folder, ref) {
  const { status, document } = wingfoil(folder, ['memory', 'history', ref, '--format', 'json']);
  if (status !== 0 || !isObject(document) || !Array.isArray(document.entries)) {
    if (/not found|ambiguous/i.test(String(document?.error))) {
      throw new Refusal(`No item ${ref} at the head of this pull request.`);
    }
    throw new Fault('WingFoil cannot read the item\'s history');
  }
  if (typeof document.id !== 'string' || !ID.test(document.id)) {
    throw new Refusal('The item\'s id holds a character the listener does not accept, so nothing '
      + 'is handled on it.');
  }
  return { id: document.id, state: document.entries.at(-1)?.to };
}

/** The agent a role launches: the first with an email and an adapter that executes it. */
const agentOf = (role, dna) => dna.agents.find((each) => isText(each.name) && isText(each.email)
  && isText(each.adapter) && hasRole(each.executes_as, role));

/** Checks 9 and 10: the role the state launches, and the first agent that can execute it. */
function agentFor(state, dna) {
  if (!Object.hasOwn(LAUNCHES, String(state))) {
    throw new Refusal(`The item is at ${stateName(state)}, where no agent answers.`);
  }
  const role = dna.roles.includes(LAUNCHES[state]) ? LAUNCHES[state] : FALLBACK;
  const agent = agentOf(role, dna);
  if (agent === undefined) {
    throw new Refusal('No agent of dna.yaml with an email and an adapter executes the role '
      + `${role}.`);
  }
  if (dna.members.some((member) => isText(member.email) && sameText(member.email, agent.email))) {
    throw new Refusal('The agent\'s email is also a member\'s in dna.yaml, so it launches '
      + 'nothing.');
  }
  return { role, agent };
}

/** The open threads a member started, and the links of those someone else edited. */
function openThreads(site, number, members) {
  const threads = [];
  const left = [];
  for (const thread of readList(site, number, 'reviewThreads')) {
    const [first] = thread.comments?.nodes ?? [];
    const member = members.find((each) => each.id === first?.author?.databaseId);
    if (thread.isResolved !== false || member === undefined) continue;
    const url = link(site, first.url);
    if (first.lastEditedAt !== null && (first.editor === null
      || !sameText(first.editor.login, first.author.login))) {
      left.push(url);
      continue;
    }
    threads.push({ id: Number(first.fullDatabaseId),
      author: { login: first.author.login, id: member.id, email: member.email }, url,
      path: thread.path, line: thread.line ?? thread.originalLine ?? null, text: first.body,
      sha256: sha256(first.body) });
  }
  return { threads, left };
}

/** `/wf bug` and `/wf dl`: the ready command of a new element. */
function addCommand(verb, type, { text, url, types }) {
  if (!types.has(type)) throw new Refusal(`This project has no type ${type}.`);
  const title = oneLine(text).trim();
  if (title.length > LONGEST_TITLE || !/[A-Za-z0-9]/.test(title)) {
    throw new Refusal(`/wf ${verb} needs a text of at most ${LONGEST_TITLE} characters, with a `
      + 'letter a-z or a digit.');
  }
  return [commandPart(`It adds a ${type}`, 'in a clone of the integration branch',
    `wingfoil memory add --type ${type} --title=${quoted(title)}`), `Cite as its source: ${url}`];
}

/** `/wf park` and `/wf resume`, refused before their line is written. */
function checkPause(verb, text, state, parked) {
  if (verb === 'park' && oneLine(text).trim() === '') {
    throw new Refusal('/wf park needs a text.');
  }
  if (!Object.hasOwn(LAUNCHES, String(state))) {
    throw new Refusal(`/wf ${verb} is accepted at in-progress and in-review; the item is at `
      + `${stateName(state)}.`);
  }
  if (verb === 'park' && parked) throw new Refusal('The pull request is already parked.');
  if (verb === 'resume' && !parked) throw new Refusal('The pull request is not parked.');
}

/** The approver's approval: the command, on the head whose content the review saw. */
function answerApproval(site, { review, url, id, state, head, runs }) {
  if (state !== 'in-review') {
    throw new Refusal(`The item is at ${stateName(state)}, so there is nothing to approve.`);
  }
  const own = [`${CONVERSATIONS}/${id}.jsonl`,
    ...runs.map((folder) => posix.join(folder, `${id}.jsonl`))];
  const commit = String(review.commit?.oid);
  const known = COMMIT.test(commit) && gitRun(site.folder,
    ['cat-file', '-e', `${commit}^{commit}`]).status === 0;
  if (!known || differing(site.folder, commit, head).some((path) => !own.includes(path))) {
    throw new Refusal('The content changed after this review. Give a new review of the current '
      + 'head.');
  }
  return [commandPart(`It approves ${id}`, `in a clone of the item's branch, on ${head}`,
    approveCommand(id, review.body, url))];
}

/**
 * The event read and checked on the branch as it is now, in spec-005 §6.4's order: the reply's
 * parts, or the outputs of a launch, or undefined when the branch moved before the push.
 */
function attempt(site, event, { number, kind, source }) {
  const { folder } = site;
  const defaultBranch = event.repository.default_branch;
  const isReview = kind === 'review';
  // The drops, again: the run may have waited long.
  const pull = readPull(site, number, defaultBranch);
  const [trunk, head] = fetchBranches(site, [site.trunk, pull.headRefName]);
  const members = readTrust(folder, trunk);
  const asked = isReview ? undefined : commentHeard(site, event, members);
  const review = isReview ? readReview(site, number, source, { members, trunk, head,
    headSha: event.workflow_run?.head_sha }) : undefined;
  const author = isReview ? { login: review.author.login, id: review.author.databaseId }
    : { login: event.comment.user.login, id: event.comment.user.id };
  const member = members.find((each) => each.id === author.id);
  const trunkDna = lazy(() => readDna(worktree(site, trunk)));
  const inTeam = () => trunkDna().members.find((each) => isText(each.email)
    && sameText(each.email, member.email));

  // 1. An approval is the approver's account's.
  const isApproval = review?.state === 'APPROVED';
  if (isApproval && !hasRole(inTeam()?.roles, 'approver')) {
    throw new Drop('the approval is not the approver\'s');
  }
  // 2. Not handled before.
  const comments = readList(site, number, 'comments');
  if (isMarked(site, comments, `${kind}:${source}`)) throw new Drop('it was handled before');
  const recorded = readLedger(folder, head, pull.item, true);
  refuseRecorded(site, recorded, { kind, source, head });
  // 3. Not edited.
  const written = isReview ? review : comments.find((each) => each.fullDatabaseId === source);
  if (written === undefined || written.lastEditedAt !== null) {
    throw new Refusal('This was edited, or can no longer be read, so it is not handled. Write a '
      + 'new one.');
  }
  // 4. The login and the email.
  if (!sameText(member.login, author.login)) {
    throw new Refusal('The trust file names another login for this account.');
  }
  if (inTeam() === undefined) {
    throw new Refusal('The trust file\'s email for this account is not a member of dna.yaml.');
  }
  // 5. No protected file: before WingFoil reads anything at the head.
  refuseProtected(folder, trunk, head);
  // 6. The item. A memory.yaml the push check could not read later stops here, unrecorded.
  const types = readTypes(folder, head);
  const tree = worktree(site, head);
  const { id, state } = readItem(tree, pull.item);
  const ledger = readLedger(folder, head, id);
  // Check 2 again, when the id the pull request gives led it to another file.
  if (ledger.path !== recorded.path) refuseRecorded(site, ledger, { kind, source, head });
  const dna = lazy(() => readDna(tree));
  // 7. A command, or an approval.
  const url = link(site, written.url);
  if (isApproval) {
    return { reply: { parts: answerApproval(site,
      { review, url, id, state, head, runs: dna().runs }) } };
  }
  const parked = isParked(ledger.lines);
  let recording = isReview ? 'review' : 'comment';
  let text = isReview ? review.body : event.comment.body;
  if (asked?.command !== undefined) {
    const { command } = asked;
    if (command === 'status' || command === 'next') {
      const reading = within(STATUS_SECONDS, () =>
        readStatus(tree, { id, state, head, lines: ledger.lines }));
      return { reply: command === 'status' ? statusOf(site, reading) : nextOf(reading) };
    }
    if (command === 'bug' || command === 'dl') {
      return { reply: { parts: addCommand(command, command === 'bug' ? 'bug' : 'decision-log',
        { text: asked.text, url, types }) } };
    }
    if (command !== 'park' && command !== 'resume') {
      throw new Refusal('Unknown command. The commands are: /wf status, /wf next, /wf bug, '
        + '/wf dl, /wf park, /wf resume.');
    }
    checkPause(command, asked.text, state, parked);
    recording = command === 'park' ? 'pause' : 'resume';
    text = command === 'park' ? asked.text : '';
  } else if (parked) {
    // 8. Not parked.
    throw new Refusal('The pull request is parked. /wf resume lifts the pause.');
  }
  // 9 and 10. The role and its agent.
  const { role, agent } = agentFor(state, dna());
  // 11. A review says something.
  const wantsThreads = isReview || (asked.mention === true && state === 'in-review');
  const { threads, left } = wantsThreads ? openThreads(site, number, members)
    : { threads: [], left: [] };
  if (isReview && text.trim() === '' && threads.length === 0) {
    throw new Refusal('The review has no text and no open thread of a member, so there is nothing '
      + 'to answer.', ...leftOut(left));
  }

  const line = { format: 1, kind: recording, id: Number(source),
    author: { login: author.login, id: author.id, email: member.email }, url,
    time: written.createdAt, text, sha256: sha256(text), ...(isReview ? { threads } : {}) };
  if (!isLine(line)) throw new EnvironmentFault('the forge gave a text the ledger cannot hold');
  // `publish` reads the ledger with this line in it: it must not find it over the limit.
  if (ledger.bytes.length + Buffer.byteLength(JSON.stringify(line)) + 1 > LARGEST_TEXT) {
    throw new Refusal(TOO_LARGE);
  }
  const launches = recording === 'comment' || recording === 'review';
  const outputs = { commit: '', head_branch: pull.headRefName, item: id, state, role,
    agent: agent.name, reject: recording === 'comment' && threads.length > 0
      ? rejectCommand(id, { threads, last: link(site, pull.url) }) : '',
    left: [...left.slice(0, SHOWN), ...(left.length > SHOWN ? [`+${left.length - SHOWN}`] : [])]
      .join(' ') };
  checkOutputs(outputs);
  const commit = commitLine(site, { parent: head, id, ledger, line, agent });
  if (!pushOver(site, pull.headRefName, head, commit)) return undefined;
  say(`recorded ${kind} ${source} at ${commit}`);
  return launches ? { outputs: { ...outputs, commit, launch: 'true' } }
    : { reply: { parts: [recording === 'pause' ? 'Parked.' : 'Resumed.'] } };
}

/** The first ones of a list of lines, then how many more. */
function firstOf(lines, most = SHOWN, more = 0) {
  const rest = Math.max(0, lines.length - most) + more;
  return [...lines.slice(0, most), ...(rest > 0 ? [`and ${rest} more`] : [])];
}

/** The threads left out, by their links. */
const leftOut = (links, most, more) => firstOf(links.map((url) =>
  `Left out, edited by someone other than its author: ${url}`), most, more);

function receive() {
  const site = settings('WINGFOIL_FORGE_TOKEN');
  const kind = required('CONVERSATION_KIND');
  const number = digits('CONVERSATION_NUMBER', 2 ** 31 - 1);
  if (kind === 'gate') {
    handedOn('CONVERSATION_SOURCE', COMMIT);
    refuseShallow(site.folder);
    project(site, number, readEvent().repository.default_branch);
    return {};
  }
  if (kind !== 'comment' && kind !== 'review') {
    throw new EnvironmentFault('CONVERSATION_KIND is not comment, review or gate');
  }
  const source = digits('CONVERSATION_SOURCE', Number.MAX_SAFE_INTEGER);
  refuseShallow(site.folder);
  const event = readEvent();
  if (kind === 'comment' && (String(event.comment?.id) !== source
    || String(event.issue?.number) !== number)) {
    throw new EnvironmentFault('the event is not the comment CONVERSATION_SOURCE names');
  }
  let done;
  try {
    for (let time = 0; time < TRIES && done === undefined; time += 1) {
      done = attempt(site, event, { number, kind, source });
    }
    done ??= { reply: { parts: ['The line could not be pushed, three times: the branch moved, or '
      + 'the forge refuses the listener\'s push. Nothing was run.'] } };
  } catch (error) {
    if (!(error instanceof Refusal)) throw error;
    done = { reply: { parts: error.parts } };
  }
  const defaultBranch = event.repository.default_branch;
  if (done.outputs !== undefined) {
    try {
      project(site, number, defaultBranch, true);
    } catch (error) {
      // The request is recorded: a comment that cannot be written never stops its run.
      sayOf(error);
    }
    return done.outputs;
  }
  post(site, number, 'reply', `${kind}:${source}`, done.reply);
  say(`replied to ${kind} ${source}`);
  try {
    project(site, number, defaultBranch);
  } catch (error) {
    if (!(error instanceof Drop)) throw error;
  }
  return {};
}

// --- the projection (spec-005 §10)

/** What is said of an error that does not end the job by itself: never a text of the forge's. */
function sayOf(error) {
  const isOwn = [Drop, Fault, EnvironmentFault].some((kind) => error instanceof kind);
  say(isOwn ? error.message : `unexpected ${error instanceof Error ? error.name : 'error'}`);
}

/** What WingFoil says of the item in `tree`, `head` checked out. */
function readStatus(tree, { id, state, head, lines }) {
  const { status, document } = wingfoil(tree, ['workflow', 'status', '--format', 'json']);
  if (status !== 0 || !isObject(document)) throw new Fault('WingFoil cannot read the workflows');
  const list = (value) => Array.isArray(value) ? value.filter(isObject) : [];
  const isItem = (element) => isObject(element) && element.id === id && element.type === typeOf(id);
  const steps = list(document.open).flatMap((run) => list(run.frontier))
    .filter((step) => isItem(step.scope?.element));
  const namesOf = (members) => list(members).map(({ name }) => name).filter(isText);
  const owed = [
    ...list(document.pendingApprovals).map(({ awaiting }) => awaiting)
      .filter((awaiting) => list(awaiting?.elements).some(isItem))
      .map((awaiting) => namesOf(awaiting.routedTo)),
    ...list(document.ungated).filter(isItem).map(() => namesOf(document.ungatedRoutedTo)),
  ];
  const at = lines.findLastIndex((line) => line.kind === 'pause' || line.kind === 'resume');
  const isPaused = lines[at]?.kind === 'pause';
  return { id, state, head, steps, owed, isApproved: state === APPROVED[typeOf(id)],
    pause: isPaused ? { text: lines[at].text, line: at + 1 } : undefined };
}

const readAtLine = (head, id) => `Read at ${head}, for ${id}.`;
const readOnLine = () => `Read on ${timeNow()}.`;
const timeNow = () => new Date().toISOString().replace(/\.[0-9]+Z$/, 'Z');

const stepLines = ({ steps }) => steps.map((step) =>
  oneLine(`Step: ${step.workflow} › ${step.phase}, role ${step.role ?? 'none'}`));
const NO_STEP = 'No open run of a workflow has a step on this item. One started on the integration '
  + 'branch shows once that branch is merged into this one.';
const blockOf = (lines, after = 'Cut here.') => lines.length === 0 ? undefined
  : { title: 'As WingFoil reads it:', text: lines.join('\n'), after };

const workingLine = (working) => working === undefined ? 'No agent\'s run is under way.'
  : `The agent is working: ${working.link}, since ${working.since}.`;

/** The projection's content, but its mark: `/wf status` answers with it. */
function statusOf(site, reading, working) {
  const { id, state, head, steps, owed, isApproved, pause } = reading;
  const lines = [...stepLines(reading), ...(isApproved ? [] : owed.map((names) =>
    oneLine(`Approval owed by: ${names.join(', ') || 'nobody holds the approver\'s role'}`))),
  ...(pause === undefined ? [] : [oneLine(`Parked: ${pause.text}`)])];
  return { parts: [readAtLine(head, id), `The item is at ${stateName(state)}.`,
    workingLine(working),
    ...(isApproved ? ['The merge pack\'s gate and merge come next. No approval is owed before the '
      + 'merge.'] : []),
    ...(pause === undefined ? [] : ['The pull request is parked.']),
    ...(steps.length === 0 ? [NO_STEP] : [])], block: blockOf(lines, pause === undefined ? undefined
    : `Cut here; the pause's reason is whole in the ledger: ${
      ledgerLink(site, head, id, pause.line)}`),
  tail: [readOnLine()] };
}

/** `/wf next`: the item's steps alone. */
const nextOf = (reading) => reading.steps.length === 0 ? { parts: [NO_STEP] }
  : { parts: [], block: blockOf(stepLines(reading)) };

/** The projection of a pull request at the commit its branch is at now, and its labels. */
function project(site, number, defaultBranch, isLaunch = false) {
  const working = isLaunch ? { link: runLink(site), since: timeNow() } : undefined;
  const { head, content, phases, fault } = within(STATUS_SECONDS, () =>
    readProjection(site, number, { defaultBranch, working }));
  within(WRITE_SECONDS, () => {
    const mark = markOf('projection', `pull-request:${number}`);
    const body = commentOf(mark, content.parts, content.block, content.tail);
    const found = projectionIn(site, readList(site, number, 'comments'), number);
    if (found === undefined) {
      postBody(site, number, body);
    } else {
      const result = forge(site, ['--method', 'PATCH',
        `repos/{owner}/{repo}/issues/comments/${found.fullDatabaseId}`], { body });
      if (!result.ok) throw forgeFault('the projection was not written', result);
    }
    // The labels stay as they are when the steps are not known.
    if (fault !== undefined) throw fault;
    keepLabels(site, number, phases);
  });
  say(`the projection is at ${head}`);
}

/** What the projection says, and the phases of the item's steps; `fault` when it is not read. */
function readProjection(site, number, { defaultBranch, working }) {
  const { folder } = site;
  refuseShallow(folder);
  const pull = readPull(site, number, defaultBranch);
  let head;
  try {
    head = branchNow(site, pull.headRefName);
    if (head === undefined) throw new Drop('the branch is gone');
    // The branch may have moved since.
    const [trunk, now] = fetchBranches(site, [site.trunk, pull.headRefName]);
    head = now;
    // Before WingFoil reads anything at the head (check 5 of §6.4).
    refuseProtected(folder, trunk, head);
    const tree = worktree(site, head);
    const { id, state } = readItem(tree, pull.item);
    let lines = [];
    let unread;
    try {
      ({ lines } = readLedger(folder, head, id));
    } catch (error) {
      if (!(error instanceof Refusal)) throw error;
      // A ledger that cannot be read hides the pause, not the item's steps.
      [unread] = error.parts;
    }
    const reading = readStatus(tree, { id, state, head, lines });
    const content = statusOf(site, reading, working);
    if (unread !== undefined) content.parts.push(unread);
    return { head, content, phases: reading.steps.map(({ phase }) => phase) };
  } catch (error) {
    if (error instanceof Refusal) {
      return { head, phases: [], content: { parts: [readAtLine(head, pull.item), error.parts[0]],
        tail: [readOnLine()] } };
    }
    if (!(error instanceof Fault || error instanceof EnvironmentFault)) throw error;
    // An older reading must not stand for this one; `filter` still hears the merge gate for it.
    return { head, phases: [], fault: error, content: { parts: [
      `Not read${head === undefined ? '' : ` at ${head}`}, for ${pull.item}.`, workingLine(working),
      'The item, its steps and its pause cannot be read at this commit.'], tail: [readOnLine()] } };
  }
}

/** The pull request's `wf:` labels made those of `phases`; no other is touched. */
function keepLabels(site, number, phases) {
  const labels = `repos/{owner}/{repo}/issues/${number}/labels`;
  // `done` is GitHub's refusal of what somebody else has done meanwhile.
  const change = (what, args, { sent, done } = {}) => {
    const result = forge(site, args, sent);
    if (!result.ok && String(result.answer?.status) !== done) throw forgeFault(what, result);
  };
  const has = pagesOf(site, 'the pull request\'s labels', `issues/${number}/labels`)
    .map(({ name }) => name);
  const wanted = [...new Set(phases.filter((phase) => typeof phase === 'string'
    && PHASE.test(phase)))].map((phase) => `${LABEL}${phase}`);
  for (const name of wanted.filter((each) => !has.some((one) => sameText(one, each)))) {
    const path = `repos/{owner}/{repo}/labels`;
    const known = forge(site, [`${path}/${encodeURIComponent(name)}`]);
    if (!known.ok) {
      if (String(known.answer?.status) !== '404') throw forgeFault('a label', known);
      change('a label was not created', ['--method', 'POST', path], { done: '422',
        sent: { name, color: 'ededed',
          description: 'Kept by the pull request conversation: nothing is decided by it' } });
    }
    change('a label was not added', ['--method', 'POST', labels],
      { sent: { labels: [name] } });
  }
  for (const name of has.filter((each) => each.toLowerCase().startsWith(LABEL)
    && !wanted.some((one) => sameText(one, each)))) {
    change('a label was not removed', ['--method', 'DELETE',
      `${labels}/${encodeURIComponent(name)}`], { done: '404' });
  }
}

// --- run

/** What `receive` handed on, its form checked again. */
function handedOn(name, form) {
  const value = required(name);
  if (!form.test(value)) throw new EnvironmentFault(`${name} is not of its form`);
  return value;
}

/** `run`: the agent launched on the commit `receive` pushed, and its commits in a bundle. */
function launch() {
  const credential = required('WINGFOIL_AGENT_CREDENTIAL');
  const variable = handedOn('CONVERSATION_CREDENTIAL_NAME', /^[A-Z_][A-Z0-9_]*$/);
  const base = handedOn('CONVERSATION_COMMIT', COMMIT);
  const id = handedOn('CONVERSATION_ITEM', ID);
  const role = required('CONVERSATION_ROLE');
  const name = required('CONVERSATION_AGENT');
  const folder = resolve(required('CONVERSATION_REPOSITORY'));
  const temp = required('RUNNER_TEMP');
  refuseShallow(folder);
  if (commitAt(folder, 'HEAD') !== base) {
    throw new EnvironmentFault('the checkout is not at CONVERSATION_COMMIT');
  }
  // The checkout followed the branch's .gitattributes: every file is written again without them.
  ignoreAttributes(folder);
  git(folder, ['read-tree', '--empty']);
  git(folder, ['reset', '--quiet', '--hard', base]);
  const agent = readDna(folder).agents.find((each) => each.name === name && isText(each.email));
  if (agent === undefined) throw new Fault('dna.yaml has no agent of that name with an email');
  git(folder, ['config', 'user.name', agent.name]);
  git(folder, ['config', 'user.email', agent.email]);

  // From here to the step's end GitHub reads no command in the log. The mark that would end it is
  // never printed: a process the agent left running could write after it.
  console.log(`::stop-commands::${randomBytes(24).toString('hex')}`);
  const { status } = wingfoilRun(folder, ['agent', 'execute', '--element', `${typeOf(id)}:${id}`,
    '--role', role, '--agent', agent.name], { more: { [variable]: credential },
    without: STEP_FILES, stdio: ['ignore', 'inherit', 'inherit'] });
  if (status !== 0) throw new Fault('the agent\'s run ended with an error');
  const head = commitAt(folder, 'HEAD');
  if (head === base) throw new Fault('the agent committed nothing');
  const [place, file] = HANDED;
  mkdirSync(join(temp, place), { recursive: true });
  git(folder, ['bundle', 'create', '--quiet', join(temp, place, file), `${base}..HEAD`]);
  say(`handed over the commits up to ${head}`);
  return {};
}

const typeOf = (id) => id.slice(0, id.indexOf('-'));

// --- publish: the push check (spec-005 §9)

/** What a reply says of a failed rule; rules 1 and 14 have their own words. */
const RULES = {
  2: 'it does not descend from the commit the run started from.',
  3: 'it has not one parent, or it has a header other than tree, parent, author and committer.',
  4: 'its author or its committer is not the agent, as dna.yaml names it.',
  5: 'its message holds a subject or a line that only WingFoil writes.',
  6: 'it adds or changes something that is not a plain file.',
  7: 'it touches a protected file.',
  8: 'it touches the item\'s own element.',
  9: 'it adds, removes or renames an element\'s file, or changes its frontmatter.',
  10: 'at in-review it touches more than the item\'s ledger and run log.',
  11: 'the ledger does not gain one answer to this comment or review, and nothing else.',
  12: 'it touches another item\'s ledger or run log.',
  13: 'the item\'s run log does not gain at most one record that WingFoil reads.',
};

/** The run's outcome when it is discarded: the rules' lines, and the files they name. */
class Discard extends Error {
  constructor(lines, files = [], notes = []) {
    super('the run is discarded');
    this.lines = lines;
    this.files = files;
    this.notes = notes;
  }
}

/** Rule 1's file, read without following a link. */
function checkHanded(path) {
  const refuse = (why) => { throw new Discard([`Rule 1: ${why}`]); };
  const found = lstatSync(path, { throwIfNoEntry: false });
  if (found === undefined || !found.isFile()) refuse('the run handed over no plain file.');
  if (found.size > LARGEST_BUNDLE) refuse('what the run handed over is over 50 MiB.');
  const start = Buffer.alloc(16);
  const file = openSync(path, 'r');
  try {
    readSync(file, start, 0, start.length, 0);
  } finally {
    closeSync(file);
  }
  if (!/^# v[23] git bundle\n/.test(start.toString('latin1'))) {
    refuse('what the run handed over is not a git bundle.');
  }
}

/**
 * The run's commits in a bare clone of their own, never in the checkout: its folder, and `H`. git
 * checks no object it takes from a bundle, so they go through a first clone, and from there, over
 * file://, into the second, which checks them.
 */
function takeCommits(checkout, base) {
  const path = join(required('RUNNER_TEMP'), ...HANDED);
  checkHanded(path);
  const refuse = (why) => { throw new Discard([`Rule 1: ${why}`]); };
  const place = mkdtempSync(join(required('RUNNER_TEMP'), 'conversation-check-'));
  const [first, second] = ['first', 'second'].map((name) => join(place, name));
  git(place, ['clone', '--quiet', '--bare', '--no-tags', '--template=', checkout, first]);
  // Under `refs/heads/`, which a clone takes, by a name no branch of the project's stands in.
  git(first, ['update-ref', 'refs/heads/wingfoil-conversation-base', base]);
  const between = pathToFileURL(first).href;
  git(place, ['clone', '--quiet', '--bare', '--no-tags', '--template=', between, second]);
  const fetch = (folder, from, ref) => gitRun(folder, ['-c', 'fetch.fsckObjects=true', 'fetch',
    '--quiet', '--no-tags', '--no-recurse-submodules', from, `${ref}:refs/run/head`]).status === 0;
  if (!fetch(first, path, 'HEAD')) refuse('git cannot take the commits the run handed over.');
  if (git(first, ['cat-file', '-t', 'refs/run/head']) !== 'commit') {
    refuse('what the run handed over is not a commit.');
  }
  if (!fetch(second, between, 'refs/run/head')) refuse('git refuses an object of the run\'s.');
  const head = commitAt(second, 'refs/run/head');
  if (head === base) refuse('the run handed over no commit.');
  return { folder: second, head };
}

/** A commit as its object holds it: its headers, its parents, its identities, its message. */
function readCommit(folder, commit) {
  const text = gitBytes(folder, ['cat-file', 'commit', commit], { most: LARGEST_COMMIT })
    .toString('utf8');
  const end = text.indexOf('\n\n');
  const headers = (end < 0 ? text : text.slice(0, end)).split('\n').filter((line) => line !== '')
    .map((line) => [line.slice(0, line.indexOf(' ')), line.slice(line.indexOf(' ') + 1)]);
  const all = (name) => headers.filter(([key]) => key === name).map(([, value]) => value);
  return { names: headers.map(([key]) => key), parents: all('parent'), authors: all('author'),
    committers: all('committer'), message: end < 0 ? '' : text.slice(end + 2) };
}

/** What a commit changes: each path, with its mode and its object before and after. */
function changesOf(folder, from, to) {
  const found = entries(folder, ['diff-tree', '-r', '--raw', '--no-abbrev', '--no-renames',
    '--ignore-submodules=none', '-z', from, to, '--'], { most: LARGEST_TREE });
  return Array.from({ length: found.length / 2 }, (_, index) => {
    const [was, mode, before, after, status] = found[index * 2].split(' ');
    return { path: found[index * 2 + 1], was: was.slice(1), mode, before, after, status };
  });
}

/** Rule 5: `isRecord` is a commit of the run log alone, where WingFoil writes its version. */
function speaksAsWingfoil(message, isRecord) {
  if (/^\s*(?:wf\(|workflow:)/i.test(message)) return true;
  const text = isRecord ? message.replace(/^WingFoil-Version:.*$/gm, '') : message;
  // Each line by itself: `\s*` would cross the lines, and read blank ones again from each.
  return /^[^\S\r\n\u2028\u2029]*(?:Approver:|Reason:|WingFoil-)/im.test(text);
}

/**
 * A text's frontmatter, as bytes in latin1: to its closing line, or the whole text when it has
 * none. WingFoil never reads one past that line, so what is after it is the element's body. A `---`
 * right after the opening line does not close it, as WingFoil reads it.
 */
function frontmatterOf(folder, object) {
  const text = blobAt(folder, object).toString('latin1');
  const [open] = /^(?:\xef\xbb\xbf|\s)*---[^\n]*(?:\n|$)/.exec(text) ?? [];
  if (open === undefined) return '';
  const close = /\n---[ \t]*(?:\r?\n|$)/.exec(text.slice(open.length));
  return close === null ? text : text.slice(0, open.length + close.index + close[0].length);
}

/** Whether `added` is one line, ended. */
const isOneLine = (added) => added.length > 0 && added.indexOf(0x0a) === added.length - 1;

/** The agent's answer to `source` in the one line a commit adds, or undefined. */
function answerIn(added, source) {
  if (!isOneLine(added)) return undefined;
  let lines;
  try {
    lines = parseLedger(added);
  } catch (error) {
    if (error instanceof Refusal) return undefined;
    throw error;
  }
  const [line] = lines;
  return line.kind === 'answer' && line.answers === source
    && !/^[\s\p{Cc}\p{Cf}]*$/u.test(line.text) ? line.text : undefined;
}

/**
 * Rules 2 to 13 on every commit after `base`, each on its own: the answer's text. All the rules
 * that fail are named, but a failure of 2 ends the check, and 13 is read when the others pass.
 */
function checkCommits({ folder, head }, { base, id, state, role, source }) {
  const commits = git(folder, ['rev-list', '--reverse', '--topo-order',
    `--max-count=${MOST_COMMITS + 1}`, `${base}..${head}`]).split('\n').filter(isText);
  if (commits.length > MOST_COMMITS) {
    throw new Discard([`Rule 1: the run handed over more than ${MOST_COMMITS} commits.`]);
  }
  const failures = [];
  const files = new Map();
  const fail = (rule, commit, paths = []) => {
    if (!failures.some((each) => each.rule === rule && each.commit === commit)) {
      failures.push({ rule, commit });
    }
    files.set(rule, [...files.get(rule) ?? [], ...paths]);
  };
  const end = (...notes) => {
    if (failures.length === 0) return;
    // A stable sort: a rule's commits stay in their order.
    failures.sort((one, other) => one.rule - other.rule);
    throw new Discard(failures.map(({ rule, commit }) => `Rule ${rule}, ${commit}: ${RULES[rule]}`),
      [...new Set([...files.keys()].sort((one, other) => one - other)
        .flatMap((rule) => files.get(rule)))], notes);
  };
  const isAncestor = gitRun(folder, ['merge-base', '--is-ancestor', base, head]).status;
  // A program ended by a signal has no status.
  if (isAncestor !== 0 && isAncestor !== 1) throw new EnvironmentFault('git merge-base failed');
  if (isAncestor === 1) fail(2, head);
  end();

  const types = readTypes(folder, base);
  const start = worktree({ folder }, base);
  const dna = readDna(start);
  const agent = agentOf(role, dna);
  if (agent === undefined) throw new Fault('dna.yaml has no agent for the role');
  const scanned = [...types.values()].map((path) => posix.dirname(posix.normalize(
    `${path.split('{', 1)[0]}x`))).filter((each) => each !== '.');
  const isElement = (path) => path.endsWith('.md')
    && scanned.some((each) => path.startsWith(`${each}/`));
  const { path: element } = wingfoil(start, ['memory', 'history', id, '--format', 'json'])
    .document ?? {};
  if (!isText(element)) throw new Fault('WingFoil cannot read the item the run started from');
  const isOwnElement = (path) => path === element
    || (isElement(path) && posix.basename(path) === `${id}.md`);
  const ledger = `${CONVERSATIONS}/${id}.jsonl`;
  const logs = dna.runs.map((each) => posix.join(each, `${id}.jsonl`));
  const own = [ledger, ...logs];
  /** A file, or a folder in a file's place, among the ledgers and the run logs. */
  const isAnothers = (path) => !own.includes(path) && own.some((each) => {
    const start = each.slice(0, each.length - `${id}.jsonl`.length);
    return path.startsWith(start) && path.slice(start.length).split('/', 1)[0].endsWith('.jsonl');
  });

  // The two files that are only added to: what each held, and what the run added to it.
  const readAt = (path) => {
    const entry = entryAt(folder, base, path);
    return entry === undefined || !isPlain(entry) ? Buffer.alloc(0) : blobAt(folder, entry.object);
  };
  let held;
  try {
    held = new Map(own.map((path) => [path, readAt(path)]));
  } catch (error) {
    if (error instanceof TooLarge) throw new Fault('the item\'s ledger or run log is over 16 MiB');
    throw error;
  }
  const addedTo = ({ path, was, mode, after, status }) => {
    const before = held.get(path);
    const isSame = status === 'A' || was === mode;
    const now = isPlain({ mode }) && isSame ? blobAt(folder, after) : undefined;
    if (now === undefined || !now.subarray(0, before.length).equals(before)) return undefined;
    held.set(path, now);
    return now.subarray(before.length);
  };
  let answer;
  let records = 0;
  const badLogs = [];

  // What a commit with no parent is compared with.
  const nothing = git(folder, ['hash-object', '-t', 'tree', '--stdin']);
  /** What `read` gives, or the end of the check when it is over a limit of rule 1. */
  const within = (commit, why, read) => {
    try {
      return read();
    } catch (error) {
      if (error instanceof TooLarge) throw new Discard([`Rule 1, ${commit}: ${why}`]);
      throw error;
    }
  };
  const checkCommit = (commit) => {
    const { names, parents, authors, committers, message } = readCommit(folder, commit);
    const changes = within(commit, 'it holds too many files.', () => {
      // ls-tree writes as it reads, and stops at the limit; diff-tree gathers all first. `-t`: a
      // folder that holds only folders would else be walked with nothing written.
      gitBytes(folder, ['ls-tree', '-r', '-t', '-z', '--name-only', commit],
        { most: LARGEST_TREE });
      return changesOf(folder, parents[0] ?? nothing, commit);
    });
    const touched = (test) => changes.filter(test).map(({ path }) => path);
    const failOn = (rule, paths) => { if (paths.length > 0) fail(rule, commit, paths); };
    if (names.join(' ') !== 'tree parent author committer') fail(3, commit);
    const who = `${agent.name} <${agent.email}> `;
    if (![...authors, ...committers].every((each) => each.startsWith(who)
      && /^[0-9]+ [+-][0-9]{4}$/.test(each.slice(who.length)))) fail(4, commit);
    if (speaksAsWingfoil(message, changes.length > 0
      && changes.every(({ path }) => logs.includes(path)))) fail(5, commit);
    failOn(6, touched((each) => each.status !== 'D' && !isPlain(each)));
    failOn(7, touched(({ path }) => isProtected(path)));
    failOn(8, touched(({ path }) => isOwnElement(path)));
    failOn(9, touched(({ path, was, mode, before, after, status }) => isElement(path)
      && (status === 'A' || status === 'D' || [was, mode].includes('160000')
        || frontmatterOf(folder, before) !== frontmatterOf(folder, after))));
    if (state === 'in-review') failOn(10, touched(({ path }) => !own.includes(path)));
    for (const change of changes) {
      if (change.path === ledger) {
        const added = addedTo(change);
        const text = added === undefined ? undefined : answerIn(added, source);
        if (added?.length === 0) continue;
        if (text === undefined || answer !== undefined) fail(11, commit);
        answer ??= text;
      } else if (logs.includes(change.path)) {
        const added = addedTo(change);
        if (added?.length === 0) continue;
        if (added === undefined || !isOneLine(added) || records > 0) badLogs.push(commit);
        records += 1;
      }
    }
    failOn(12, touched(({ path }) => isAnothers(path)));
  };
  for (const commit of commits) {
    within(commit, 'it holds a text too large to read.', () => checkCommit(commit));
  }
  const isUnanswered = answer === undefined && !files.has(11);
  if (isUnanswered) fail(11, head);
  end(...(isUnanswered ? ['No answer was written.'] : []));

  // 13. Read last: WingFoil reads the run's commit checked out.
  for (const commit of badLogs) fail(13, commit);
  if (logs.some((path) => entryAt(folder, head, path)?.type === 'tree')) fail(13, head);
  end();
  const canList = (tree) => wingfoilRun(tree, ['agent', 'list', '--past'],
    { more: READING }).status === 0;
  let tree;
  try {
    tree = worktree({ folder }, head);
  } catch (error) {
    if (!(error instanceof EnvironmentFault)) throw error;
    // The run's fault only when git can still write the files the run started from.
    worktree({ folder }, base);
    fail(13, head);
    end('git cannot write the run\'s files.');
  }
  if (!canList(tree)) {
    if (!canList(start)) throw new Fault('WingFoil cannot read the run logs the run started from');
    fail(13, head);
  }
  end();
  return answer;
}

/**
 * `check`, which `publish` starts and no workflow calls: the run's commits taken and checked, in a
 * process whose end, whatever it is, `publish` outlives. In: what is checked; out: JSON.
 */
function check() {
  const given = JSON.parse(readFileSync(0, 'utf8'));
  deadline = given.deadline;
  let found;
  try {
    const taken = takeCommits(given.folder, given.base);
    found = { ...taken, answer: checkCommits(taken, given) };
  } catch (error) {
    if (!(error instanceof Discard)) throw error;
    found = { lines: error.lines, notes: error.notes,
      files: firstOf(error.files.map((path) => cut(oneLine(path), SHOWN_LENGTH))) };
  }
  process.stdout.write(JSON.stringify(found));
}

/** The check in its own process, without the forge's token: the run's clone, `H`, the answer. */
function checked(site, given) {
  const seconds = Number(process.env['CONVERSATION_CHECK_SECONDS'] || CHECK_SECONDS);
  // Its programs end a little before it, by this process's clock: none is left when it is killed.
  const input = JSON.stringify({ ...given, folder: site.folder,
    deadline: Date.now() + seconds * 1000 - Math.max(500, seconds * 50) });
  const { status, stdout } = run(process.execPath, [fileURLToPath(import.meta.url), 'check'],
    { cwd: site.folder, input, timeout: seconds * 1000, stdio: ['pipe', 'pipe', 'inherit'] });
  if (status === 1) throw new Fault('the run cannot be checked');
  if (status !== 0) throw new EnvironmentFault('the check of the run did not end');
  const found = JSON.parse(stdout.toString('utf8'));
  if (found.lines !== undefined) throw new Discard(found.lines, found.files, found.notes);
  return found;
}

// --- publish: the answer

/**
 * A comment the forge can hold: its first parts, then one text the script did not write, under its
 * title, cut where it must be with `after` saying so, then its last parts; undefined when the
 * parts alone are too long.
 */
function commentOf(mark, parts, block, tail = []) {
  const build = (shown) => [mark, ...parts, ...(block === undefined ? []
    : [`${block.title}\n\n${fenced(shown)}`, ...(shown === block.text ? [] : [block.after])]),
  ...tail].join('\n\n');
  const fitsWith = (shown) => build(shown).length <= LONGEST_COMMENT;
  if (block === undefined) return fitsWith('') ? build('') : undefined;
  if (block.text.length <= LONGEST_COMMENT && fitsWith(block.text)) return build(block.text);
  if (!fitsWith('')) return undefined;
  let [most, over] = [0, Math.min(block.text.length, LONGEST_COMMENT)];
  while (over - most > 1) {
    const middle = Math.floor((most + over) / 2);
    if (fitsWith(cut(block.text, middle))) most = middle;
    else over = middle;
  }
  return build(cut(block.text, most));
}

/** The reject a "changes requested" is due, from the ledger's line that `receive` added. */
function rejectOfReview(site, { base, id, number }) {
  const line = readLedger(site.folder, base, id).lines.at(-1);
  if (line?.kind !== 'review' || String(line.id) !== number) {
    throw new Fault('the ledger does not end with the review the run is for');
  }
  return rejectCommand(id, { text: line.text, url: line.url, threads: line.threads,
    last: line.url });
}

/**
 * The branch read again after a push that did not succeed: its commit when it holds the run's, the
 * push's answer being lost; else why the run is not on it.
 */
function branchAfter(site, { base, branch }, head) {
  let now;
  let holds;
  try {
    now = branchNow(site, branch);
    if (now !== undefined && now !== base && now !== head) {
      [now] = fetchBranches(site, [branch]);
      const known = gitRun(site.folder, ['cat-file', '-e', `${head}^{commit}`]).status === 0;
      holds = known && gitRun(site.folder, ['merge-base', '--is-ancestor', head, now]).status === 0;
    }
  } catch (error) {
    if (!(error instanceof EnvironmentFault)) throw error;
    throw new UnknownPush(`after the push: ${error.message}`);
  }
  if (now === head || holds === true) return now;
  if (now === base) throw new EnvironmentFault('the forge refuses the listener\'s push');
  throw new Discard(['Rule 14: the branch moved during the run.']);
}

/** The run's commits pushed: the commit the branch is at, which is `head` or holds it. */
function pushRun(site, { folder, head }, given) {
  const from = { ...site, folder, remote: git(site.folder, ['remote', 'get-url', 'origin']) };
  let isPushed = false;
  try {
    isPushed = pushOver(from, given.branch, given.base, head);
  } catch (error) {
    if (!(error instanceof EnvironmentFault)) throw error;
    say(error.message);
  }
  return isPushed ? head : branchAfter(site, given, head);
}

const runLink = (site) => link(site,
  `${site.server}/${site.fullName}/actions/runs/${required('GITHUB_RUN_ID')}`);

/** The run checked and pushed, or why nothing of it was: what the reply says. */
function settle(site, given) {
  const { base, id, result } = given;
  if (result !== 'success') {
    return { kind: 'reply', words: () => ['The agent\'s run did not finish well, so nothing of it '
      + 'was pushed. It is recorded; write again to ask again.', runLink(site)] };
  }
  try {
    const at = readLedger(site.folder, base, id).lines.length + 1;
    const taken = checked(site, given);
    const now = pushRun(site, taken, given);
    say(`pushed the run's commits up to ${taken.head}`);
    return { kind: 'answer', now, words: () => [], block: {
      title: 'The agent\'s text, posted as it is, not to be run:', text: manyLines(taken.answer),
      after: `Cut here; whole in the ledger: ${ledgerLink(site, taken.head, id, at)}` } };
  } catch (error) {
    if (!(error instanceof Discard)) throw error;
    say('the run is discarded');
    const { lines, files, notes } = error;
    return { kind: 'reply',
      words: (most) => ['The run was discarded: nothing of it was pushed. The comment stays '
        + 'recorded.', ...firstOf(lines, most), ...notes],
      ...(files.length === 0 ? {} : { block: { title: 'From the repository, not to be run:',
        text: files.join('\n'), after: 'Cut here.' } }) };
  }
}

/** The commit a command is given on: the branch's, or `base` when it is gone or cannot be read. */
function commitNow(site, { base, branch }) {
  try {
    return branchNow(site, branch) ?? base;
  } catch (error) {
    if (!(error instanceof EnvironmentFault)) throw error;
    say(error.message);
    return base;
  }
}

function publish() {
  const site = settings('WINGFOIL_FORGE_TOKEN');
  const number = digits('CONVERSATION_NUMBER', 2 ** 31 - 1);
  const kind = handedOn('CONVERSATION_KIND', /^(?:comment|review)$/);
  const asked = digits('CONVERSATION_SOURCE', Number.MAX_SAFE_INTEGER);
  const source = `${kind}:${asked}`;
  const given = { base: handedOn('CONVERSATION_COMMIT', COMMIT), source,
    branch: required('CONVERSATION_HEAD_BRANCH'), id: handedOn('CONVERSATION_ITEM', ID),
    state: handedOn('CONVERSATION_STATE', /^in-(?:progress|review)$/),
    role: required('CONVERSATION_ROLE'), result: required('CONVERSATION_RUN_RESULT') };
  const left = (process.env['CONVERSATION_LEFT'] ?? '').split(' ').filter((each) => each !== '');
  const more = /^\+[0-9]+$/.test(left.at(-1) ?? '') ? Number(left.pop()) : 0;
  let failure;
  try {
    answer(site, number, { kind, asked, given, left, more });
  } catch (error) {
    failure = error;
  }
  // The projection last, whatever became of the answer: the run is no longer under way.
  try {
    project(site, number, readEvent().repository.default_branch);
  } catch (error) {
    if (failure !== undefined) sayOf(error);
    else if (!(error instanceof Drop)) failure = error;
  }
  if (failure !== undefined) throw failure;
  return {};
}

/** The run checked, pushed and answered; a due reject posted whatever happens before the push. */
function answer(site, number, { kind, asked, given, left, more }) {
  const { base, id, state, source } = given;

  // A mention's reject is `receive`'s; a review's is read in `base`. Once there is one, it is
  // posted whatever happens before the run is known to be pushed.
  const isInReview = state === 'in-review';
  let command = isInReview && kind === 'comment' ? process.env['CONVERSATION_REJECT'] ?? '' : '';
  let outcome;
  let failure;
  try {
    refuseShallow(site.folder);
    if (gitRun(site.folder, ['cat-file', '-e', `${base}^{commit}`]).status !== 0) {
      fetchOwn(site, [base]);
    }
    if (isInReview && kind === 'review') {
      command = rejectOfReview(site, { base, id, number: asked });
    }
    outcome = settle(site, given);
  } catch (error) {
    failure = error instanceof Refusal ? new Fault('the item\'s ledger cannot be read') : error;
    if (command === '') throw failure;
    // Said now: were the comment to fail too, this one would never be told.
    if (failure instanceof Fault || failure instanceof EnvironmentFault) say(failure.message);
    outcome = { kind: 'reply', words: () => [`${failure instanceof UnknownPush
      ? 'It is not known whether the run\'s commits were pushed'
      : 'The run could not be checked or pushed'}: the job failed. The comment stays recorded.`,
    runLink(site)] };
  }
  const { kind: answers, now, words, block } = outcome;
  const parts = command === '' ? [] : [commandPart('It rejects the item',
    `in a clone of the item's branch, on ${now ?? commitNow(site, given)}`, command)];
  let body;
  // A command is never cut: beside a long one, the script's own lists show less.
  for (let most = SHOWN; body === undefined && most >= 0; most -= 5) {
    body = commentOf(markOf(answers, source), [...parts, ...words(most),
      ...leftOut(left.map((url) => link(site, url)), most, more)], block);
  }
  if (body === undefined) throw new Fault('the reply is longer than the forge takes');
  postBody(site, number, body);
  say(`answered ${source}`);
  if (failure !== undefined) throw failure;
}

// --- the start

/** The subcommands, one for each job: each gives its outputs. */
const SUBCOMMANDS = { filter, receive, run: launch, publish };

function main() {
  const [subcommand] = process.argv.slice(2);
  if (subcommand === 'check') {
    check();
    return;
  }
  if (subcommand === undefined || !Object.hasOwn(SUBCOMMANDS, subcommand)) {
    throw new Fault(`usage: pull-request-conversation.mjs <${Object.keys(SUBCOMMANDS).join('|')}>`);
  }
  if (required('GITHUB_RUN_ATTEMPT') !== '1') {
    say('a second attempt does nothing: comment again');
    return;
  }
  writeOutputs(SUBCOMMANDS[subcommand]());
}

try {
  main();
} catch (error) {
  if (error instanceof Drop) say(`dropped: ${error.message}`);
  else if (error instanceof Fault || error instanceof EnvironmentFault) {
    say(error.message);
    process.exitCode = error instanceof Fault ? 1 : 2;
  } else {
    // The message of any other error may hold a text of the forge's: its place alone is printed.
    say(`unexpected ${error instanceof Error ? error.name : 'error'}`);
    const frames = error instanceof Error ? String(error.stack).split('\n') : [];
    for (const frame of frames.filter((line) => /^ {4}at /.test(line))) say(frame.trim());
    process.exitCode = 2;
  }
}
