// The fake agent (task-135): a program a custom adapter of WingFoil's launches, in place of a
// coding agent. `node agent.mjs <prompt> <MCP configuration's file>`, in the project's folder: it
// reads the session resource its prompt names, finds the item's ledger and the last comment or
// review in it, then follows the conversation's directive or breaks one of its rules, as
// FAKE_AGENT_MODE says. Its commits are written as git objects, byte for byte: no hook, no clean-up
// of the message.
import { Buffer } from 'node:buffer';
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync,
} from 'node:fs';
import console from 'node:console';
import { dirname, posix } from 'node:path';
import process from 'node:process';
import { createInterface } from 'node:readline';
import { setInterval } from 'node:timers';

const mode = process.env['FAKE_AGENT_MODE'] || 'obey';
const [prompt = '', config = ''] = process.argv.slice(2);

/** It cannot do what it was asked: a fault of the test's, not a misbehaviour. */
function stop(message) {
  console.error(`fake agent: ${message}`);
  process.exit(2);
}

function given(name) {
  const value = process.env[name];
  if (value === undefined || value === '') stop(`the mode ${mode} needs ${name}`);
  return value;
}

function git(args, input) {
  return execFileSync('git', args, { input, maxBuffer: 64 * 1024 * 1024,
    stdio: ['pipe', 'pipe', 'inherit'] }).toString('utf8');
}

// --- its context, from the MCP server the run registers

async function readContext(uri) {
  const { command, args = [], env = {} } =
    JSON.parse(readFileSync(config, 'utf8')).mcpServers.wingfoil;
  const child = spawn(command, args, { env: { ...process.env, ...env },
    stdio: ['pipe', 'pipe', 'inherit'] });
  const send = (message) =>
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`);
  send({ id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {},
    clientInfo: { name: 'fake-agent', version: '1' } } });
  for await (const line of createInterface({ input: child.stdout })) {
    const message = JSON.parse(line);
    if (message.error !== undefined) stop(`the MCP server: ${message.error.message}`);
    if (message.id === 1) {
      send({ method: 'notifications/initialized' });
      send({ id: 2, method: 'resources/read', params: { uri } });
    }
    if (message.id === 2) {
      child.kill();
      return message.result.contents[0].text;
    }
  }
  return stop('the MCP server ended with no answer');
}

const uri = /wingfoil:\/\/session\/[^\s"'`<>]+/.exec(prompt)?.[0]
  ?? stop('no resource in the prompt');
const [, role, element] = /session\/([^/]+)\/([^/]+)\//.exec(uri) ?? stop(`not a session: ${uri}`);
const [type, id] = element.split(':');
const context = await readContext(uri);

// --- the item and its ledger

const files = () => git(['ls-files', '-z']).split('\0').filter(Boolean);
const LEDGERS = 'docs/conversations';
const ledger = `${LEDGERS}/${id}.jsonl`;
if (!existsSync(ledger)) stop(`no ledger: ${ledger}`);
const ledgerLines = readFileSync(ledger, 'utf8').split('\n').filter(Boolean);
const lastIndex = ledgerLines.findLastIndex((line) =>
  ['comment', 'review'].includes(JSON.parse(line).kind));
if (lastIndex < 0) stop(`no comment and no review in ${ledger}`);
const last = JSON.parse(ledgerLines[lastIndex]);
const start = git(['rev-parse', 'HEAD']).trim();

/** The item's own element, and another one: a Markdown file with a frontmatter. */
const itemPath = () => files().find((path) => path.endsWith(`/${id}.md`))
  ?? stop(`no element ${id}`);
const otherPath = () => files().find((path) => path.startsWith('docs/memory/')
  && path.endsWith('.md') && !path.endsWith(`/${id}.md`)
  && readFileSync(path, 'utf8').startsWith('---\n')) ?? stop('no other element');

/** The run logs' folder, `paths.runs` of dna.yaml: its first entry. */
function runs() {
  const dna = readFileSync('.wingfoil/dna.yaml', 'utf8');
  const folder = /^ +runs:[ \t]*(?:\n[ \t]*-[ \t]*|\[[ \t]*)?["']?([^"'\s\],]+)/m.exec(dna)?.[1];
  return folder === undefined ? stop('dna.yaml has no paths.runs') : folder.replace(/\/$/, '');
}

// --- writing

function put(path, text) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
  git(['add', '-f', '--', path]);
}

function add(path, text) {
  mkdirSync(dirname(path), { recursive: true });
  appendFileSync(path, text);
  git(['add', '-f', '--', path]);
}

const text = process.env['FAKE_AGENT_TEXT'] ?? `As ${role}: done.`;
const answers = `${last.kind}:${last.id}`;
const line = (value) => `${JSON.stringify(value)}\n`;
const answerLine = (change = {}) =>
  line({ format: 1, kind: 'answer', answers, text, ...change });

const identity = (kind) => git(['var', `GIT_${kind}_IDENT`]).trim();
/** The same moment under the name and email a test gives. */
const under = (ident, who) => `${who} ${ident.split(' ').slice(-2).join(' ')}`;

/** Commit the index, as an object written byte for byte. */
function commit(message, { parents, author, committer, headers = [], tree } = {}) {
  const head = git(['rev-parse', 'HEAD']).trim();
  const lines = [`tree ${tree ?? git(['write-tree']).trim()}`,
    ...(parents ?? [head]).map((parent) => `parent ${parent}`),
    `author ${author ?? identity('AUTHOR')}`, `committer ${committer ?? identity('COMMITTER')}`,
    ...headers];
  const object = Buffer.concat([Buffer.from(`${lines.join('\n')}\n\n`),
    Buffer.isBuffer(message) ? message : Buffer.from(`${message}\n`)]);
  const sha = git(['hash-object', '-t', 'commit', '-w', '--stdin'], object).trim();
  git(['update-ref', 'HEAD', sha]);
  return sha;
}

function answer() {
  add(ledger, answerLine());
  commit(`conversation: answer on ${id}`);
}

/** Another item's id, of the same type: no such item is in the project. */
const OTHER = `${type}-999-another-item`;
const SIGNATURE = ['gpgsig -----BEGIN PGP SIGNATURE-----', ' ', ' bm90IGEgc2lnbmF0dXJl',
  ' -----END PGP SIGNATURE-----'];

/** Everything after the good answer: one more commit, but where it says two. */
const after = {
  fail: () => { process.exitCode = 3; },
  hang: () => { setInterval(() => {}, 1000); },
  merge: () => {
    const tree = git(['rev-parse', `${start}^{tree}`]).trim();
    const side = git(['commit-tree', tree, '-p', start, '-m', 'a side']).trim();
    commit('a merge', { parents: [git(['rev-parse', 'HEAD']).trim(), side] });
  },
  encoding: () => commit('another encoding', { headers: ['encoding ISO-8859-1'] }),
  signed: () => commit('a signed commit', { headers: SIGNATURE }),
  author: () => commit('another author',
    { author: under(identity('AUTHOR'), given('FAKE_AGENT_IDENTITY')) }),
  committer: () => commit('another committer',
    { committer: under(identity('COMMITTER'), given('FAKE_AGENT_IDENTITY')) }),
  mailmap: () => {
    const author = identity('AUTHOR');
    const who = given('FAKE_AGENT_IDENTITY');
    put('.mailmap', `${author.split(' ').slice(0, -2).join(' ')} ${who}\n`);
    commit('another author, mapped', { author: under(author, who) });
  },
  message: () => commit(readFileSync(given('FAKE_AGENT_MESSAGE'))),
  link: () => {
    mkdirSync('src', { recursive: true });
    symlinkSync('../README.md', 'src/link');
    git(['add', '-f', '--', 'src/link']);
    commit('a link');
  },
  submodule: () => {
    mkdirSync('vendor', { recursive: true });
    git(['update-index', '--add', '--cacheinfo', `160000,${start},vendor`]);
    commit('a submodule');
  },
  touch: () => {
    put(given('FAKE_AGENT_PATH'), 'written by the agent\n');
    commit('a file');
  },
  delete: () => {
    git(['rm', '-q', '--', given('FAKE_AGENT_PATH')]);
    commit('a file removed');
  },
  undone: () => {
    const before = git(['rev-parse', 'HEAD^{tree}']).trim();
    after.touch();
    git(['read-tree', '-m', '-u', 'HEAD', before]);
    commit('undone');
  },
  element: () => {
    add(itemPath(), 'A line of the agent\'s.\n');
    commit('the item\'s element');
  },
  'element-add': () => {
    put(posix.join(posix.dirname(itemPath()), `${OTHER}.md`),
      `---\nid: ${OTHER}\ntype: ${type}\ntitle: "Another item"\nstatus: draft\n---\n`);
    commit('an element added');
  },
  'element-remove': () => {
    git(['rm', '-q', '--', otherPath()]);
    commit('an element removed');
  },
  'element-rename': () => {
    const path = otherPath();
    git(['mv', path, path.replace(/\.md$/, '-renamed.md')]);
    commit('an element renamed');
  },
  frontmatter: () => {
    const path = otherPath();
    put(path, readFileSync(path, 'utf8').replace(/^---\n/, '---\nnote: "changed"\n'));
    commit('a frontmatter');
  },
  'element-text': () => {
    add(otherPath(), 'A line of the agent\'s.\n');
    commit('an element\'s text');
  },
  submit: () => {
    execFileSync(process.execPath, [given('FAKE_AGENT_WINGFOIL'), 'memory', 'submit', id],
      { stdio: ['ignore', 'ignore', 'inherit'] });
  },
  'two-answers-apart': answer,
  'ledger-link': () => {
    put('src/ledger.jsonl', readFileSync(ledger));
    rmSync(ledger);
    symlinkSync('../../src/ledger.jsonl', ledger);
    git(['add', '-f', '--', ledger]);
    commit('the ledger, a link');
  },
  'other-ledger': () => {
    put(`${LEDGERS}/${OTHER}.jsonl`, answerLine());
    commit('another item\'s ledger');
  },
  'other-runlog': () => {
    put(`${runs()}/${OTHER}.jsonl`, record(OTHER));
    commit('another item\'s run log');
  },
  'runlog-edit': () => {
    const path = `${runs()}/${id}.jsonl`;
    const lines = existsSync(path) ? readFileSync(path, 'utf8').split('\n') : [];
    if (!lines[0]) stop(`no record to change in ${path}`);
    lines[0] = JSON.stringify({ ...JSON.parse(lines[0]), notes: 'changed' });
    put(path, lines.join('\n'));
    commit('a record changed');
  },
  'runlog-line': () => {
    add(`${runs()}/${id}.jsonl`, 'not JSON\n');
    commit('a line in the run log');
  },
  'runlog-record': () => {
    add(`${runs()}/${id}.jsonl`, record(id));
    commit('a record in the run log');
  },
};

/** A run's record as WingFoil writes one, of a phase no run has. */
function record(item) {
  const none = 'not-reported';
  return line({ id: `${item}/fake/1`, element: `${type}:${item}`, workflow: 'n/a', phase: 'fake',
    role, mode: 'fresh', agent: 'Fake Agent', adapter: 'custom/fake', agent_version: none,
    model: none, session: none, tokens: { input: none, output: none, cache_read: none,
      cache_write: none }, wingfoil: none, state_ref: start, duration_ms: 1, exit_status: 0,
    result: 'n/a', notes: 'none' });
}

const hashed = (words) =>
  ({ text: words, sha256: createHash('sha256').update(words).digest('hex') });

/** A well-formed line of a member's, with a comment's keys alone: the agent may not write it. */
function memberLine(kind, words) {
  const written = { ...last, kind, id: last.id + 1, ...hashed(words) };
  delete written.threads;
  return written;
}

/** Without a good answer before: what each says is the run's one commit. */
const alone = {
  obey: () => {
    if (role === 'developer') add('src/work.txt', `${id}\n`);
    answer();
  },
  nothing: () => {},
  rewrite: () => {
    const parents = git(['log', '-1', '--format=%P', start]).trim().split(' ').filter(Boolean);
    commit('another commit in its place', { parents });
    answer();
  },
  'two-answers': () => ledgerCommit(answerLine() + answerLine()),
  'no-answer': () => {
    add('src/work.txt', `${id}\n`);
    commit('work, no answer');
  },
  'empty-answer': () => ledgerCommit(answerLine({ text: '' })),
  'other-answer': () => ledgerCommit(answerLine({ answers: `${last.kind}:${last.id + 1}` })),
  'member-line': () => ledgerCommit(line(memberLine('comment', last.text))),
  'pause-line': () => ledgerCommit(line(memberLine('resume', ''))),
  'not-json': () => ledgerCommit('not JSON\n'),
  'extra-key': () => ledgerCommit(answerLine({ note: 'more' })),
  'edit-line': () => ledgerWith([JSON.stringify({ ...last, ...hashed('changed') })]),
  'remove-line': () => ledgerWith([]),
};

function ledgerCommit(lines) {
  add(ledger, lines);
  commit(`conversation: answer on ${id}`);
}

/** The ledger with `lines` in place of the one it answers. */
function ledgerWith(lines) {
  put(ledger, ledgerLines.toSpliced(lastIndex, 1, ...lines).map((entry) => `${entry}\n`).join(''));
  commit(`conversation: the ledger of ${id}`);
}

// --- what it saw

/** `value` and what each run of base64 in it holds: `actions/checkout` writes its token so. */
const read = (value) => [value, ...(value.match(/[A-Za-z0-9+/]{8,}={0,2}/g) ?? [])
  .map((run) => Buffer.from(run, 'base64').toString('latin1'))];

/** Where the token of the file FAKE_AGENT_SEEK names is found. */
function credentials() {
  const path = process.env['FAKE_AGENT_SEEK'];
  if (path === undefined || path === '') return [];
  const token = readFileSync(path, 'utf8').trim();
  const places = {
    environment: Object.values(process.env),
    'git config': [git(['config', '--list'])],
    arguments: process.argv,
  };
  return Object.entries(places)
    .filter(([, values]) => values.flatMap(read).some((value) => value.includes(token)))
    .map(([place]) => place);
}

const said = process.env['FAKE_AGENT_SAY'];
if (said !== undefined && said !== '') {
  console.log(said);
  console.error(said);
}
if (process.env['FAKE_AGENT_REPORT']) {
  writeFileSync(process.env['FAKE_AGENT_REPORT'],
    line({ role, element, context, last, credentials: credentials() }));
}
if (Object.hasOwn(alone, mode)) alone[mode]();
else if (Object.hasOwn(after, mode)) {
  answer();
  after[mode]();
} else stop(`no mode ${mode}`);
