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
import { createHash } from 'node:crypto';
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import process from 'node:process';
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

/** A command's limits, quoting included, and a new element's title's. */
const LONGEST = 60_000;
const LONGEST_BYTES = 100_000;
const LONGEST_TITLE = 200;
const LONGEST_THREAD = 500;
const SHOWN = 20;
const SHOWN_LENGTH = 200;
const TRIES = 3;

/** The variables no program gets but the one it is for. */
const SECRETS = ['GH_TOKEN', 'GITHUB_TOKEN', 'GH_ENTERPRISE_TOKEN', 'GITHUB_ENTERPRISE_TOKEN',
  'WINGFOIL_FORGE_TOKEN', 'WINGFOIL_AGENT_CREDENTIAL'];
/** git's credential for the forge: the variable's name, never its value. */
const HELPER = '!f() { echo username=x-access-token; echo "password=$WINGFOIL_FORGE_TOKEN"; }; f';

/** A fault of the project or of the run: exit 1. */
class Fault extends Error {}
/** A fault of the environment: exit 2. */
class EnvironmentFault extends Error {}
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

/** A program run to its end, with no shell and without the job's secrets but those in `more`. */
function run(program, args, { cwd, input, more = {} }) {
  const env = { ...process.env, GIT_LFS_SKIP_SMUDGE: '1' };
  for (const name of SECRETS) delete env[name];
  const result = spawnSync(program, args, { cwd, input: input ?? '', maxBuffer: BUFFER,
    env: { ...env, ...more } });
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
const entries = (folder, args) => gitBytes(folder, args).toString('utf8').split('\0')
  .filter((entry) => entry !== '');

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

/** WingFoil in `folder`: its exit status and its JSON, which a failure prints on stderr. */
function wingfoil(folder, args) {
  const cli = process.env['CONVERSATION_WINGFOIL_CLI'];
  const result = cli !== undefined && cli !== ''
    ? run(process.execPath, [cli, ...args], { cwd: folder })
    : run('wingfoil', args, { cwd: folder });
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
function fetchBranches(site, branches) {
  const own = (index) => `refs/conversation/${index}`;
  const refs = branches.map((name, index) => `+refs/heads/${name}:${own(index)}`);
  // No `refmap`: the remote's own would write under `refs/remotes/origin/` as well.
  const result = gitForge(site, ['fetch', '--quiet', '--no-tags', '--no-recurse-submodules',
    '--refmap=', 'origin', ...refs]);
  if (result.status !== 0) {
    throw new EnvironmentFault(`git fetch failed (exit ${String(result.status)})`);
  }
  return branches.map((_, index) => commitAt(site.folder, own(index)));
}

/** The entry at `path` in a commit, or undefined: its mode, its type and its object. */
function entryAt(folder, commit, path) {
  const [entry] = entries(folder, ['ls-tree', '-z', commit, '--', path]);
  if (entry === undefined) return undefined;
  const [mode, type, object] = entry.slice(0, entry.indexOf('\t')).split(' ');
  return { mode, type, object, path: entry.slice(entry.indexOf('\t') + 1) };
}

const isPlain = (entry) => entry.mode === '100644' || entry.mode === '100755';
const blobAt = (folder, object) => gitBytes(folder, ['cat-file', 'blob', object]);

/** The files two commits differ in. */
function differing(folder, from, to) {
  return entries(folder, ['diff-tree', '-r', '--name-only', '--no-renames',
    '--ignore-submodules=none', '-z', from, to, '--']);
}

/**
 * A commit's files in a folder of their own, for WingFoil to read: their bytes as git holds them,
 * whatever the commit's own `.gitattributes` asks.
 */
function worktree(site, commit) {
  const attributes = resolve(site.folder,
    git(site.folder, ['rev-parse', '--git-path', 'info/attributes']));
  mkdirSync(dirname(attributes), { recursive: true });
  writeFileSync(attributes, '* !filter !working-tree-encoding !ident !text !eol !crlf\n');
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

/** Whether the listener has marked an event as handled (spec-005 §6.6). */
function isMarked(site, comments, source) {
  const marks = ['reply', 'answer'].map((kind) => markOf(kind, source));
  return comments.some((comment) => byAccount(site, comment.author)
    && (comment.lastEditedAt === null || byAccount(site, comment.editor))
    && marks.includes(comment.body.split(/\r?\n/, 1)[0]));
}

const markOf = (kind, source) => `<!-- wingfoil-conversation: ${kind} ${source} -->`;

/** A comment of the listener's on the pull request, in reply to an event. */
function post(site, number, kind, source, parts) {
  const body = [markOf(kind, source), ...parts].join('\n\n');
  const result = forge(site, ['--method', 'POST', `repos/{owner}/{repo}/issues/${number}/comments`],
    { body });
  if (!result.ok) throw forgeFault('a reply was not posted', result);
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
  const bytes = blobAt(folder, entry.object);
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

/** Push `commit` over `parent`: false when the branch has moved. */
function pushOver(site, branch, parent, commit) {
  const result = gitForge(site, ['push', '--porcelain', '--no-recurse-submodules',
    `--force-with-lease=refs/heads/${branch}:${parent}`, 'origin',
    `${commit}:refs/heads/${branch}`]);
  if (result.status === 0) return true;
  if (/^!\t/m.test(result.stdout.toString('utf8'))) return false;
  throw new EnvironmentFault(`git push failed (exit ${String(result.status)})`);
}

// --- filter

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

/** Checks 9 and 10: the role the state launches, and the first agent that can execute it. */
function agentFor(state, dna) {
  if (!Object.hasOwn(LAUNCHES, String(state))) {
    throw new Refusal(`The item is at ${stateName(state)}, where no agent answers.`);
  }
  const role = dna.roles.includes(LAUNCHES[state]) ? LAUNCHES[state] : FALLBACK;
  const agent = dna.agents.find((each) => isText(each.name) && isText(each.email)
    && isText(each.adapter) && hasRole(each.executes_as, role));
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
    ...runs.map((folder) => `${folder.replace(/^\.\/|\/+$/g, '')}/${id}.jsonl`)];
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
    return { reply: answerApproval(site, { review, url, id, state, head, runs: dna().runs }) };
  }
  const parked = isParked(ledger.lines);
  let recording = isReview ? 'review' : 'comment';
  let text = isReview ? review.body : event.comment.body;
  if (asked?.command !== undefined) {
    const { command } = asked;
    if (command === 'status' || command === 'next') {
      throw new Refusal(`/wf ${command} is not available yet.`);
    }
    if (command === 'bug' || command === 'dl') {
      return { reply: addCommand(command, command === 'bug' ? 'bug' : 'decision-log',
        { text: asked.text, url, types }) };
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
    : { reply: [recording === 'pause' ? 'Parked.' : 'Resumed.'] };
}

/** The threads left out, by their links: the first ones, then how many more. */
function leftOut(links) {
  const shown = links.slice(0, SHOWN)
    .map((url) => `Left out, edited by someone other than its author: ${url}`);
  return links.length > SHOWN ? [...shown, `and ${links.length - SHOWN} more`] : shown;
}

function receive() {
  const site = settings('WINGFOIL_FORGE_TOKEN');
  const kind = required('CONVERSATION_KIND');
  const number = digits('CONVERSATION_NUMBER', 2 ** 31 - 1);
  if (kind === 'gate') throw new Drop('the projection is not written yet');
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
    done ??= { reply: ['The line could not be pushed, three times: the branch moved, or the forge '
      + 'refuses the listener\'s push. Nothing was run.'] };
  } catch (error) {
    if (!(error instanceof Refusal)) throw error;
    done = { reply: error.parts };
  }
  if (done.outputs !== undefined) return done.outputs;
  post(site, number, 'reply', `${kind}:${source}`, done.reply);
  say(`replied to ${kind} ${source}`);
  return {};
}

// --- the start

/** The subcommands, one for each job: each gives its outputs. */
const SUBCOMMANDS = { filter, receive, run: undefined, publish: undefined };

function main() {
  const [subcommand] = process.argv.slice(2);
  if (subcommand === undefined || !Object.hasOwn(SUBCOMMANDS, subcommand)) {
    throw new Fault(`usage: pull-request-conversation.mjs <${Object.keys(SUBCOMMANDS).join('|')}>`);
  }
  if (required('GITHUB_RUN_ATTEMPT') !== '1') {
    say('a second attempt does nothing: comment again');
    return;
  }
  const work = SUBCOMMANDS[subcommand];
  if (work === undefined) throw new Fault(`${subcommand} is not written yet: it refuses`);
  writeOutputs(work());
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
