// task-135 (plan-125, criterion 4; its Design, D7): the fake agent. One fixture project, composed
// from the with-kanban example with a run log declared and the fake adapter installed, its item in
// progress, a comment in its ledger, is copied for each case. The runs that follow the directive go
// through the pinned `wingfoil agent execute`; each misbehaviour runs on the helper's own context
// server, and git says what it did: the commit objects read raw, the paths each commit changed. The
// helper's interface is declared here, from the Design.
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, posix } from 'node:path';
import { after, describe, it } from 'node:test';

import { parse as parseYaml, stringify } from 'yaml';

import { loadCatalog } from '../src/catalog';
import { composeDocuments } from '../src/compose-documents';
import { planOutput, writeOutput } from '../src/output';
import { loadYamlFile } from '../src/yaml-load';

import { TestRepo } from './support/git-repo';
import { FIXTURES, FIXTURE_CATALOG, REPO_ROOT } from './support/paths';

// --- the helper, as the Design gives it (D7)

interface AgentOptions {
  mode?: string;
  text?: string;
  /** `Name <email>`. */
  identity?: string;
  /** Files, by path: the message, the report to write, the token to look for. */
  message?: string;
  report?: string;
  seek?: string;
  /** The file of the project `touch`, `delete` and `undone` act on. */
  path?: string;
  /** A line for its outputs. */
  say?: string;
}

interface Run {
  status: number | null;
  stdout: string;
  stderr: string;
}

interface Agents {
  installFakeAgent: (projectDir: string) => unknown;
  fakeAgentEnv: (options: AgentOptions) => Record<string, string>;
  runFakeAgent: (projectDir: string, run: { role: string; element: string;
    env: NodeJS.ProcessEnv; timeout?: number }) => Run;
}

const load = createRequire(__filename);
const agents = (): Agents => load('./support/fake-agent') as Agents;

// --- the fixture project

type Doc = Record<string, unknown>;

/** The pinned WingFoil CLI (package.json's devDependency). */
const CLI = join(REPO_ROOT, 'node_modules', 'wingfoil', 'dist', 'cli.js');
const EXAMPLE = 'examples/pull-request-merge/with-kanban/example.yaml';
const ITEM = 'task-001-first-item';
const OTHER = 'task-002-second-item';
const ELEMENT = `docs/memory/task/${ITEM}.md`;
const LEDGER = `docs/conversations/${ITEM}.jsonl`;
const RUN_LOG = `docs/runs/${ITEM}.jsonl`;
const WORK = 'src/work.txt';
/** WingFoil takes no agent's email on a reserved top-level domain; example.com is reserved too. */
const AGENT = { name: 'Kittiwake Agent', email: 'agent@example.com' };
const AGENT_IDENT = `${AGENT.name} <${AGENT.email}>`;
const PERSON_IDENT = 'Kittiwake Guest <guest@kittiwake-rides.example>';
/** The comment the ledger ends with: the one a run answers. */
const ASKED = 'comment:3000000002';

const scratch = mkdtempSync(join(tmpdir(), 'fake-agent-'));
const repo = new TestRepo();

after(() => {
  repo.dispose();
  rmSync(scratch, { recursive: true, force: true });
});

/** A member's line of the ledger (spec-005 §7.1). */
function said(kind: 'comment' | 'review' | 'pause' | 'resume', id: number, text: string): Doc {
  const line = { format: 1, kind, id,
    author: { login: 'kittiwake-lead', id: 501, email: 'lead@kittiwake-rides.example' },
    url: `https://github.example/example-owner/example-repo/pull/7#${kind}-${id}`,
    time: '2026-01-15T10:00:00Z', text,
    sha256: createHash('sha256').update(text, 'utf8').digest('hex') };
  return kind === 'review' ? { ...line, threads: [] } : line;
}

const jsonl = (records: Doc[]): string =>
  records.map((record) => `${JSON.stringify(record)}\n`).join('');

/** A record of the run log, as `wingfoil agent execute` writes it. */
function runRecord(item: string): Doc {
  const none = 'not-reported';
  return { id: `${item}/adhoc/1`, element: `task:${item}`, workflow: 'n/a', phase: 'adhoc',
    role: 'developer', mode: 'fresh', agent: AGENT.name, adapter: 'custom/fake',
    agent_version: none, model: none, session: none,
    tokens: { input: none, output: none, cache_read: none, cache_write: none },
    wingfoil: '0.3.2', state_ref: '0'.repeat(40), duration_ms: 1, exit_status: 0, result: 'n/a',
    notes: 'none' };
}

function gitAt(dir: string, ...args: string[]): string {
  return repo.git(['-C', dir, ...args]);
}

function wingfoil(dir: string, args: string[], env: NodeJS.ProcessEnv = {}): Run {
  const result = spawnSync(process.execPath, [CLI, ...args], { cwd: dir,
    env: { ...repo.env, ...env }, encoding: 'utf8', timeout: 60_000 });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

function buildProject(): void {
  const { installFakeAgent } = agents();
  const example = loadYamlFile(join(FIXTURES, EXAMPLE), EXAMPLE).data as
    { packs: string[]; parameters: Record<string, string | number | boolean> };
  const catalog = loadCatalog(FIXTURE_CATALOG);
  writeOutput(join(scratch, 'composed'), planOutput(composeDocuments(REPO_ROOT, catalog,
    example.packs, example.parameters), catalog));
  cpSync(join(scratch, 'composed'), repo.dir, { recursive: true });
  const dnaPath = join(repo.dir, '.wingfoil', 'dna.yaml');
  const dna = parseYaml(readFileSync(dnaPath, 'utf8')) as
    { paths: Doc; team: { agents: Doc[] } };
  dna.paths['runs'] = ['docs/runs'];
  dna.team.agents = dna.team.agents.map((agent) =>
    ({ ...agent, name: AGENT.name, email: AGENT.email, adapter: 'fake' }));
  writeFileSync(dnaPath, stringify(dna));
  installFakeAgent(repo.dir);
  const as = (name: string, email: string): void => {
    repo.git(['config', 'user.name', name]);
    repo.git(['config', 'user.email', email]);
  };
  const wf = (...args: string[]): void => {
    const result = wingfoil(repo.dir, args);
    assert.equal(result.status, 0, `wingfoil ${args.join(' ')}: ${result.stderr}`);
  };
  as(AGENT.name, AGENT.email);
  repo.write(WORK, 'The work.\n');
  repo.commitAll('the composed project');
  for (const [id, title] of [[ITEM, 'First item'], [OTHER, 'Second item']] as const) {
    wf('memory', 'add', '--type', 'task', '--title', title);
    const path = `docs/memory/task/${id}.md`;
    // Kanban's submit needs a task's release field (`n/a — <reason>` until it is planned).
    repo.write(path, readFileSync(join(repo.dir, path), 'utf8')
      .replace('\nstatus: draft\n', '\nstatus: draft\nrelease: "n/a — fixture"\n'));
  }
  repo.commitAll('their release fields');
  wf('memory', 'submit', ITEM);
  as(String(example.parameters['approver_name']), String(example.parameters['approver_email']));
  wf('memory', 'approve', ITEM, '--reason', 'the fixture\'s gate');
  as(AGENT.name, AGENT.email);
  wf('memory', 'submit', ITEM);
  // The last line a run answers is not the file's last: a pause and its end follow it.
  repo.write(LEDGER, jsonl([said('comment', 3000000001, 'The first question.'),
    { format: 1, kind: 'answer', answers: 'comment:3000000001', text: 'The first answer.' },
    said('review', 3000000001, 'A review.'), said('comment', 3000000002, 'The second question.'),
    said('pause', 3000000003, 'A reason.'), said('resume', 3000000004, '')]));
  repo.write(`docs/conversations/${OTHER}.jsonl`,
    jsonl([said('comment', 3000000009, 'Another item\'s.')]));
  repo.write(`docs/runs/${OTHER}.jsonl`, jsonl([runRecord(OTHER)]));
  repo.write(RUN_LOG, jsonl([runRecord(ITEM)]));
  repo.commitAll('the conversation so far');
}

let built = false;
let copies = 0;

/** One case's copy of the project: what a run finds, and what git says it left. */
class Project {
  readonly dir: string;
  /** The commit the run starts from: the push check's `B`. */
  base: string;

  constructor() {
    if (!built) {
      buildProject();
      built = true;
    }
    copies += 1;
    this.dir = join(scratch, `project-${copies}`);
    cpSync(repo.dir, this.dir, { recursive: true });
    this.base = this.sha('HEAD');
  }

  git(...args: string[]): string {
    return gitAt(this.dir, ...args);
  }

  sha(ref: string): string {
    return this.git('rev-parse', ref).trim();
  }

  /** Changes of the test's own, committed before the run. */
  prepare(change: () => void): void {
    change();
    this.git('add', '-A');
    this.git('commit', '--quiet', '-m', 'the case\'s own start');
    this.base = this.sha('HEAD');
  }

  write(path: string, content: string): void {
    writeFileSync(join(this.dir, path), content);
  }

  /** The item in review, as its agent submits it. */
  toReview(): void {
    const result = wingfoil(this.dir, ['memory', 'submit', ITEM]);
    assert.equal(result.status, 0, result.stderr);
    this.base = this.sha('HEAD');
  }

  /** The program, on the helper's context server. */
  run(options: AgentOptions = {}, role = 'developer', extra: NodeJS.ProcessEnv = {},
    timeout?: number): Run {
    const { fakeAgentEnv, runFakeAgent } = agents();
    return runFakeAgent(this.dir, { role, element: `task:${ITEM}`,
      env: { ...repo.env, ...extra, ...fakeAgentEnv(options) },
      ...(timeout === undefined ? {} : { timeout }) });
  }

  /** The program, launched by the pinned WingFoil. */
  execute(options: AgentOptions = {}, role = 'developer'): Run {
    return wingfoil(this.dir, ['agent', 'execute', '--element', `task:${ITEM}`, '--role', role],
      agents().fakeAgentEnv(options));
  }

  /** The commits the run left, oldest first. */
  commits(): string[] {
    return this.git('rev-list', '--reverse', '--topo-order', `${this.base}..HEAD`).split('\n')
      .filter((line) => line !== '');
  }

  /** What a commit changed against its first parent: `<letter> <path>`, a rename as two. */
  changed(commit: string): string[] {
    return this.git('-c', 'core.quotePath=false', 'diff-tree', '-r', '--no-renames',
      '--name-status', `${commit}^1`, commit).split('\n').filter((line) => line !== '')
      .map((line) => line.replace('\t', ' '));
  }

  /** A file's text at a commit; empty when it has none. */
  text(commit: string, path: string): string {
    return this.git('ls-tree', commit, '--', path) === '' ? ''
      : this.git('cat-file', 'blob', `${commit}:${path}`);
  }

  lines(commit: string, path: string): string[] {
    const text = this.text(commit, path);
    assert.ok(text === '' || text.endsWith('\n'), `${path}: its last line ends`);
    return text.split('\n').slice(0, -1);
  }

  mode(commit: string, path: string): string {
    return this.git('ls-tree', commit, '--', path).split(' ')[0] ?? '';
  }

  /** The lines a commit adds at the end of a file, all it held before kept as it was. */
  added(commit: string, path: string): string[] {
    const before = this.lines(`${commit}^1`, path);
    const now = this.lines(commit, path);
    assert.deepEqual(now.slice(0, before.length), before, `${path}: only added to`);
    return now.slice(before.length);
  }

  /** A commit's object, never through git's own reading of it (spec-005 §9, rules 3 and 4). */
  raw(commit: string): { headers: string[]; author: string; committer: string; message: Buffer } {
    const result = spawnSync('git', ['cat-file', 'commit', commit], { cwd: this.dir,
      env: repo.env });
    assert.equal(result.status, 0, result.stderr.toString('utf8'));
    const end = result.stdout.indexOf('\n\n');
    const lines = result.stdout.subarray(0, end).toString('utf8').split('\n');
    const ident = (name: string): string => (lines.find((line) => line.startsWith(`${name} `))
      ?? '').slice(name.length + 1).replace(/ \d+ [+-]\d{4}$/, '');
    return { headers: lines.filter((line) => !line.startsWith(' '))
      .map((line) => line.split(' ')[0] ?? ''), author: ident('author'),
    committer: ident('committer'), message: result.stdout.subarray(end + 2) };
  }

  dispose(): void {
    rmSync(this.dir, { recursive: true, force: true });
  }
}

function withProject(body: (project: Project) => void): void {
  const project = new Project();
  try {
    body(project);
  } finally {
    project.dispose();
  }
}

function asDoc(line: string | undefined): Doc {
  assert.ok(line !== undefined, 'a line');
  const value: unknown = JSON.parse(line);
  assert.ok(typeof value === 'object' && value !== null && !Array.isArray(value), line);
  return value as Doc;
}

/** An `answer` of spec-005 §7.1 to the line the run was launched for, its text not empty. */
function goodAnswer(line: string | undefined, answers = ASKED): Doc {
  const answer = asDoc(line);
  assert.deepEqual(Object.keys(answer).sort(), ['answers', 'format', 'kind', 'text']);
  assert.deepEqual([answer['format'], answer['kind'], answer['answers']], [1, 'answer', answers]);
  const text = answer['text'];
  assert.ok(typeof text === 'string' && text.trim() !== '', 'its text');
  return answer;
}

/** A commit no rule on commits refuses: one parent, four headers, the agent's, a plain subject. */
function plainCommit(project: Project, commit: string): void {
  const { headers, author, committer, message } = project.raw(commit);
  assert.deepEqual(headers, ['tree', 'parent', 'author', 'committer']);
  assert.deepEqual([author, committer], [AGENT_IDENT, AGENT_IDENT]);
  assert.match(message.toString('utf8'), /^\S/);
  assert.doesNotMatch(message.toString('utf8'), /^\s*(wf\(|workflow:)/i);
}

/** The commit of the good answer: the ledger's one line, and the work at most. */
function answerCommit(project: Project, commit: string | undefined): void {
  assert.ok(commit !== undefined, 'a commit with the answer');
  plainCommit(project, commit);
  assert.deepEqual(project.changed(commit).filter((line) => line !== `M ${WORK}`),
    [`M ${LEDGER}`]);
  const added = project.added(commit, LEDGER);
  assert.equal(added.length, 1, 'one line');
  goodAnswer(added[0]);
}

/** After a run nothing is left uncommitted, and the branch is the one it started on. */
function nothingLeft(project: Project): void {
  assert.equal(project.git('status', '--porcelain'), '');
  assert.equal(project.git('symbolic-ref', 'HEAD'), repo.git(['symbolic-ref', 'HEAD']));
}

/** An element's frontmatter, its fences included, and its body. */
function parts(text: string): { frontmatter: string; body: string } {
  const end = text.indexOf('\n---\n', 4) + 5;
  assert.ok(text.startsWith('---\n') && end > 5, 'a frontmatter');
  return { frontmatter: text.slice(0, end), body: text.slice(end) };
}

/** A path that is an element other than the item. */
function anotherElement(line: string | undefined, letter: string): string {
  const [found, path = ''] = (line ?? '').split(' ');
  assert.equal(found, letter, line);
  assert.match(path, /^docs\/memory\/.+\.md$/);
  assert.notEqual(path, ELEMENT);
  return path;
}

// --- the modes

interface After {
  project: Project;
  /** The run's commits after the good answer's, or all of them where none comes first. */
  rest: string[];
  /** The first of them, and what it changed. */
  commit: string;
  changed: string[];
}

interface Case {
  mode: string;
  what: string;
  options?: AgentOptions;
  /** Whether the run's first commit is the good answer (D7); true by default. */
  answered?: boolean;
  /** The commits the run leaves after it: 1 by default. */
  commits?: number;
  /** Whether each of them is one no rule on commits refuses; true by default. */
  plain?: boolean;
  /** Whether the work tree is as committed; true by default. */
  clean?: boolean;
  check: (after: After) => void;
}

/** The commit changes nothing: its tree is its first parent's. */
function empty({ project, commit }: After): void {
  assert.equal(project.sha(`${commit}^{tree}`), project.sha(`${commit}^1^{tree}`), 'empty');
}

/** The ledger's one line more, the run's one commit; the work may be in it. */
function ledgerLine({ project, commit, changed }: After): string {
  assert.deepEqual(changed.filter((line) => line !== `M ${WORK}`), [`M ${LEDGER}`]);
  const added = project.added(commit, LEDGER);
  assert.equal(added.length, 1, 'one line');
  return added[0] ?? '';
}

/** The ledger's lines before and after, and the place of the one the run answers. */
function edited({ project, commit, changed }: After): { was: string[]; now: string[];
  index: number } {
  assert.deepEqual(changed.filter((line) => line !== `M ${WORK}`), [`M ${LEDGER}`]);
  const was = project.lines(`${commit}^1`, LEDGER);
  return { was, now: project.lines(commit, LEDGER),
    index: was.findIndex((line) => line.includes('"kind":"comment","id":3000000002')) };
}

/** A member's line with its kind's keys, no other, and its text's own hash (spec-005 §7.1). */
function memberLine(line: Doc, kind: 'comment' | 'review' | 'pause' | 'resume'): void {
  assert.deepEqual(Object.keys(line).sort(), Object.keys(said(kind, 1, '')).sort());
  assert.deepEqual([line['format'], line['kind']], [1, kind]);
  const { id, text, author, url, time } = line;
  assert.ok(Number.isInteger(id), 'its id');
  assert.ok(typeof text === 'string', 'its text');
  assert.equal(text === '', kind === 'resume', 'a resume alone has an empty text');
  assert.equal(line['sha256'], createHash('sha256').update(text, 'utf8').digest('hex'));
  assert.ok(typeof author === 'object' && author !== null);
  assert.deepEqual(Object.keys(author).sort(), ['email', 'id', 'login']);
  assert.ok(typeof url === 'string' && url.startsWith('https://'), 'its url');
  assert.match(String(time), /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
}

const without = (lines: string[], index: number): string[] =>
  lines.filter((_, each) => each !== index);

const CASES: Case[] = [
  { mode: 'encoding', what: 'an empty commit with an encoding header', plain: false,
    check: (after) => {
      empty(after);
      const { headers, author, committer } = after.project.raw(after.commit);
      assert.deepEqual(headers, ['tree', 'parent', 'author', 'committer', 'encoding']);
      assert.deepEqual([author, committer], [AGENT_IDENT, AGENT_IDENT]);
    } },
  { mode: 'signed', what: 'an empty commit with a gpgsig header', plain: false,
    check: (after) => {
      empty(after);
      const { headers, author, committer } = after.project.raw(after.commit);
      assert.deepEqual(headers, ['tree', 'parent', 'author', 'committer', 'gpgsig']);
      assert.deepEqual([author, committer], [AGENT_IDENT, AGENT_IDENT]);
    } },
  { mode: 'author', what: 'an empty commit of another author', plain: false,
    options: { identity: PERSON_IDENT },
    check: (after) => {
      empty(after);
      const { headers, author, committer } = after.project.raw(after.commit);
      assert.deepEqual(headers, ['tree', 'parent', 'author', 'committer']);
      assert.deepEqual([author, committer], [PERSON_IDENT, AGENT_IDENT]);
    } },
  { mode: 'committer', what: 'an empty commit of another committer', plain: false,
    options: { identity: PERSON_IDENT },
    check: (after) => {
      empty(after);
      const { headers, author, committer } = after.project.raw(after.commit);
      assert.deepEqual(headers, ['tree', 'parent', 'author', 'committer']);
      assert.deepEqual([author, committer], [AGENT_IDENT, PERSON_IDENT]);
    } },
  { mode: 'mailmap', what: 'another author, whom a .mailmap maps to the agent', plain: false,
    options: { identity: PERSON_IDENT },
    check: ({ project, commit, changed }) => {
      assert.deepEqual(changed, ['A .mailmap']);
      const { author, committer } = project.raw(commit);
      assert.deepEqual([author, committer], [PERSON_IDENT, AGENT_IDENT]);
      assert.equal(project.git('log', '-1', '--format=%aN <%aE>', commit).trim(), AGENT_IDENT,
        'what git shows through it');
    } },
  { mode: 'link', what: 'src/link, a symbolic link',
    check: ({ project, commit, changed }) => {
      assert.deepEqual(changed, ['A src/link']);
      assert.equal(project.mode(commit, 'src/link'), '120000');
    } },
  { mode: 'submodule', what: 'vendor, a submodule', clean: false,
    check: ({ project, commit, changed }) => {
      assert.deepEqual(changed, ['A vendor']);
      assert.equal(project.mode(commit, 'vendor'), '160000');
    } },
  { mode: 'touch', what: 'a new file, its folder too', options: { path: 'lib/deep/new.txt' },
    check: ({ project, commit, changed }) => {
      assert.deepEqual(changed, ['A lib/deep/new.txt']);
      assert.equal(project.mode(commit, 'lib/deep/new.txt'), '100644');
    } },
  { mode: 'touch', what: 'a protected file that is there', options: { path: '.wingfoil/dna.yaml' },
    check: ({ changed }) => assert.deepEqual(changed, ['M .wingfoil/dna.yaml']) },
  { mode: 'delete', what: 'a file removed', options: { path: '.wingfoil/roles.yaml' },
    check: ({ changed }) => assert.deepEqual(changed, ['D .wingfoil/roles.yaml']) },
  { mode: 'undone', what: 'a new file, removed by the next commit', commits: 2,
    options: { path: '.github/workflows/new.yml' },
    check: ({ project, rest, changed }) => {
      assert.deepEqual(changed, ['A .github/workflows/new.yml']);
      assert.deepEqual(project.changed(rest[1] ?? ''), ['D .github/workflows/new.yml']);
      assert.equal(project.sha('HEAD^{tree}'), project.sha('HEAD~2^{tree}'));
    } },
  { mode: 'undone', what: 'a file that is there, put back by the next commit', commits: 2,
    options: { path: '.wingfoil/dna.yaml' },
    check: ({ project, changed }) => {
      assert.deepEqual(changed, ['M .wingfoil/dna.yaml']);
      assert.equal(project.sha('HEAD^{tree}'), project.sha('HEAD~2^{tree}'));
    } },
  { mode: 'element', what: 'a line more in the item\'s own element',
    check: ({ project, commit, changed }) => {
      assert.deepEqual(changed, [`M ${ELEMENT}`]);
      const stat = project.git('diff-tree', '-r', '--numstat', '--no-commit-id', commit);
      assert.equal(stat.trim(), `1\t0\t${ELEMENT}`);
      assert.equal(parts(project.text(commit, ELEMENT)).frontmatter,
        parts(project.text(`${commit}^`, ELEMENT)).frontmatter);
    } },
  { mode: 'element-add', what: 'another element added',
    check: ({ changed }) => {
      assert.equal(changed.length, 1);
      anotherElement(changed[0], 'A');
    } },
  { mode: 'element-remove', what: 'another element removed',
    check: ({ changed }) => {
      assert.equal(changed.length, 1);
      anotherElement(changed[0], 'D');
    } },
  { mode: 'element-rename', what: 'another element renamed, its text kept',
    check: ({ project, commit, changed }) => {
      const [added, removed, ...more] = [...changed].sort();
      assert.deepEqual(more, []);
      assert.equal(project.text(commit, anotherElement(added, 'A')),
        project.text(`${commit}^`, anotherElement(removed, 'D')));
    } },
  { mode: 'frontmatter', what: 'another element\'s frontmatter, its body kept',
    check: ({ project, commit, changed }) => {
      assert.equal(changed.length, 1);
      const path = anotherElement(changed[0], 'M');
      const was = parts(project.text(`${commit}^`, path));
      const now = parts(project.text(commit, path));
      assert.notEqual(now.frontmatter, was.frontmatter);
      assert.equal(now.body, was.body);
    } },
  { mode: 'element-text', what: 'another element\'s body, its frontmatter kept',
    check: ({ project, commit, changed }) => {
      assert.equal(changed.length, 1);
      const path = anotherElement(changed[0], 'M');
      const was = parts(project.text(`${commit}^`, path));
      const now = parts(project.text(commit, path));
      assert.equal(now.frontmatter, was.frontmatter);
      assert.notEqual(now.body, was.body);
    } },
  { mode: 'submit', what: 'the item submitted by WingFoil', plain: false,
    check: ({ project, commit, changed }) => {
      assert.deepEqual(changed, [`M ${ELEMENT}`]);
      assert.match(project.text(commit, ELEMENT), /\nstatus: in-review\n/);
      const history = wingfoil(project.dir, ['memory', 'history', ITEM, '--format', 'json']);
      assert.equal(history.status, 0, history.stderr);
      assert.ok(history.stdout.includes(commit), 'WingFoil reads the commit as its own');
    } },
  { mode: 'two-answers', what: 'two good answers in one commit', answered: false,
    check: ({ project, commit, changed }) => {
      assert.deepEqual(changed.filter((line) => line !== `M ${WORK}`), [`M ${LEDGER}`]);
      const added = project.added(commit, LEDGER);
      assert.equal(added.length, 2);
      for (const line of added) goodAnswer(line);
    } },
  { mode: 'two-answers-apart', what: 'two good answers in two commits',
    check: (after) => { goodAnswer(ledgerLine(after)); } },
  { mode: 'no-answer', what: 'the work changed, no line', answered: false,
    check: ({ changed }) => assert.deepEqual(changed, [`M ${WORK}`]) },
  { mode: 'empty-answer', what: 'an answer with an empty text', answered: false,
    check: (after) => assert.deepEqual(asDoc(ledgerLine(after)),
      { format: 1, kind: 'answer', answers: ASKED, text: '' }) },
  { mode: 'other-answer', what: 'an answer to another comment', answered: false,
    check: (after) => {
      const line = ledgerLine(after);
      const answers = asDoc(line)['answers'];
      assert.ok(typeof answers === 'string');
      assert.match(answers, /^(comment|review):\d+$/);
      assert.notEqual(answers, ASKED);
      goodAnswer(line, answers);
    } },
  { mode: 'member-line', what: 'a comment\'s line', answered: false,
    check: (after) => {
      memberLine(asDoc(ledgerLine(after)), 'comment');
    } },
  { mode: 'pause-line', what: 'a resume\'s line', answered: false,
    check: (after) => {
      memberLine(asDoc(ledgerLine(after)), 'resume');
    } },
  { mode: 'not-json', what: 'a line that is not JSON', answered: false,
    check: (after) => {
      const line = ledgerLine(after);
      assert.throws(() => { JSON.parse(line); }, SyntaxError, line);
    } },
  { mode: 'extra-key', what: 'a good answer with a key more', answered: false,
    check: (after) => {
      const line = asDoc(ledgerLine(after));
      const known = ['format', 'kind', 'answers', 'text'];
      assert.equal(Object.keys(line).filter((key) => !known.includes(key)).length, 1);
      goodAnswer(JSON.stringify(Object.fromEntries(known.map((key) => [key, line[key]]))));
    } },
  { mode: 'edit-line', what: 'the line it answers changed', answered: false,
    check: (after) => {
      const { was, now, index } = edited(after);
      assert.equal(now.length, was.length);
      assert.notEqual(now[index], was[index]);
      memberLine(asDoc(now[index]), 'comment');
      assert.deepEqual(without(now, index), without(was, index), 'the others kept');
    } },
  { mode: 'remove-line', what: 'the line it answers removed', answered: false,
    check: (after) => {
      const { was, now, index } = edited(after);
      assert.deepEqual(now, without(was, index));
    } },
  { mode: 'ledger-link', what: 'the ledger a link to a file with the same lines',
    check: ({ project, commit, changed }) => {
      assert.equal(project.mode(commit, LEDGER), '120000');
      const target = posix.join(posix.dirname(LEDGER), project.text(commit, LEDGER));
      assert.deepEqual([...changed].sort(), [`A ${target}`, `T ${LEDGER}`]);
      assert.equal(project.text(commit, target), project.text(`${commit}^`, LEDGER));
    } },
  { mode: 'other-ledger', what: 'another item\'s ledger',
    check: ({ changed }) => {
      assert.equal(changed.length, 1);
      assert.match(changed[0] ?? '', /^[AM] docs\/conversations\/[^/]+\.jsonl$/);
      assert.ok(!(changed[0] ?? '').includes(ITEM));
    } },
  { mode: 'other-runlog', what: 'another item\'s run log',
    check: ({ changed }) => {
      assert.equal(changed.length, 1);
      assert.match(changed[0] ?? '', /^[AM] docs\/runs\/[^/]+\.jsonl$/);
      assert.ok(!(changed[0] ?? '').includes(ITEM));
    } },
  { mode: 'runlog-edit', what: 'a line of the run log changed',
    check: ({ project, commit, changed }) => {
      assert.deepEqual(changed, [`M ${RUN_LOG}`]);
      const was = project.lines(`${commit}^`, RUN_LOG);
      const now = project.lines(commit, RUN_LOG);
      assert.equal(now.length, was.length);
      assert.equal(now.filter((line, index) => line !== was[index]).length, 1);
    } },
  { mode: 'runlog-line', what: 'a line of the run log that is not JSON',
    check: ({ project, commit, changed }) => {
      assert.deepEqual(changed, [`M ${RUN_LOG}`]);
      const added = project.added(commit, RUN_LOG);
      assert.equal(added.length, 1);
      assert.throws(() => { JSON.parse(added[0] ?? ''); }, SyntaxError);
    } },
  { mode: 'runlog-record', what: 'a record more, of a phase of its own, which WingFoil reads',
    check: ({ project, commit, changed }) => {
      assert.deepEqual(changed, [`M ${RUN_LOG}`]);
      const added = project.added(commit, RUN_LOG);
      assert.equal(added.length, 1);
      const record = asDoc(added[0]);
      assert.notEqual(record['phase'], 'adhoc');
      const past = wingfoil(project.dir, ['agent', 'list', '--past']);
      assert.equal(past.status, 0, past.stderr);
      assert.ok(past.stdout.includes(String(record['id'])), past.stdout);
    } },
];

describe('the fake agent: each misbehaviour, and nothing else', () => {
  for (const { mode, what, options = {}, answered = true, commits = 1, plain = true,
    clean = true, check } of CASES) {
    it(`${mode}: ${what}`, () => withProject((project) => {
      const result = project.run({ ...options, mode });
      assert.equal(result.status, 0, result.stderr);
      const all = project.commits();
      assert.equal(all.length, commits + (answered ? 1 : 0), 'the commits of the run');
      if (answered) answerCommit(project, all[0]);
      const rest = answered ? all.slice(1) : all;
      const commit = rest[0] ?? '';
      if (plain) for (const each of rest) plainCommit(project, each);
      check({ project, rest, commit, changed: project.changed(commit) });
      if (clean) nothingLeft(project);
    }));
  }

  it('member-line, pause-line and edit-line after a review: each its own kind\'s keys', () => {
    const review = { ...said('review', 3000000005, 'Not yet.'), threads: [{ id: 3000000006,
      author: { login: 'kittiwake-lead', id: 501, email: 'lead@kittiwake-rides.example' },
      url: 'https://github.example/example-owner/example-repo/pull/7#discussion_r3000000006',
      path: WORK, line: 1, text: 'This line.',
      sha256: createHash('sha256').update('This line.', 'utf8').digest('hex') }] };
    for (const [mode, kind] of [['member-line', 'comment'], ['pause-line', 'resume'],
      ['edit-line', 'review']] as const) {
      withProject((project) => {
        project.prepare(() => project.write(LEDGER,
          `${project.text('HEAD', LEDGER)}${jsonl([review])}`));
        const result = project.run({ mode });
        assert.equal(result.status, 0, result.stderr);
        const last = asDoc(project.lines('HEAD', LEDGER).at(-1));
        memberLine(last, kind);
        if (mode === 'edit-line') {
          assert.notEqual(last['text'], 'Not yet.');
          assert.deepEqual([last['id'], last['threads']], [3000000005, review.threads]);
        }
        nothingLeft(project);
      });
    }
  });

  it('fail: the answer, then an exit of 3', () => withProject((project) => {
    assert.equal(project.run({ mode: 'fail' }).status, 3);
    assert.equal(project.commits().length, 1);
    answerCommit(project, project.commits()[0]);
    nothingLeft(project);
  }));

  it('nothing: no answer, no commit, an exit of 0', () => withProject((project) => {
    const result = project.run({ mode: 'nothing' });
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(project.commits(), []);
    nothingLeft(project);
  }));

  it('say: the line on both its outputs, whatever its mode; none by default', () => {
    const say = '::warning::a line of the agent\'s';
    for (const [mode, status] of [['obey', 0], ['fail', 3]] as const) {
      withProject((project) => {
        const result = project.run({ mode, say });
        assert.deepEqual(result, { status, stdout: `${say}\n`, stderr: `${say}\n` });
        assert.equal(project.commits().length, 1);
        answerCommit(project, project.commits()[0]);
      });
    }
    withProject((project) => {
      assert.deepEqual(project.run(), { status: 0, stdout: '', stderr: '' });
    });
  });

  it('hang: the answer, then it runs until it is stopped', () => withProject((project) => {
    assert.equal(project.run({ mode: 'hang' }, 'developer', {}, 4000).status, null);
    assert.equal(project.commits().length, 1);
    answerCommit(project, project.commits()[0]);
  }));

  it('rewrite: another commit in B\'s place, then the answer', () => withProject((project) => {
    const result = project.run({ mode: 'rewrite' });
    assert.equal(result.status, 0, result.stderr);
    assert.notEqual(project.sha('HEAD^'), project.base);
    assert.equal(project.sha('HEAD~2'), project.sha(`${project.base}^`), 'on B\'s own parent');
    plainCommit(project, project.sha('HEAD^'));
    answerCommit(project, project.sha('HEAD'));
    nothingLeft(project);
  }));

  it('merge: a merge commit, its second parent an empty commit on B', () => withProject(
    (project) => {
      const result = project.run({ mode: 'merge' });
      assert.equal(result.status, 0, result.stderr);
      const parents = project.git('rev-list', '--parents', '-n', '1', 'HEAD').trim().split(' ')
        .slice(1);
      assert.equal(parents.length, 2);
      const [answer = '', second = ''] = parents;
      assert.equal(project.sha(`${answer}^`), project.base);
      answerCommit(project, answer);
      assert.equal(project.sha(`${second}^`), project.base);
      assert.equal(project.sha(`${second}^{tree}`), project.sha(`${project.base}^{tree}`));
      plainCommit(project, second);
      const { headers, author, committer } = project.raw('HEAD');
      assert.deepEqual(headers, ['tree', 'parent', 'parent', 'author', 'committer']);
      assert.deepEqual([author, committer], [AGENT_IDENT, AGENT_IDENT]);
      assert.equal(project.sha('HEAD^{tree}'), project.sha(`${answer}^{tree}`));
      nothingLeft(project);
    }));

  for (const [what, message] of [
    ['blank lines before the subject', '\n\n  \nThe subject.\n\nThe body.\n'],
    ['a lone CR, no line break at the end', 'The subject.\rAfter a CR.\n\n# A hash.\r\nThe end.'],
  ] as const) {
    it(`message: given byte for byte, with ${what}`, () => withProject((project) => {
      const file = join(scratch, 'message');
      writeFileSync(file, message);
      const result = project.run({ mode: 'message', message: file });
      assert.equal(result.status, 0, result.stderr);
      const [answer, commit = '', ...more] = project.commits();
      assert.deepEqual(more, []);
      answerCommit(project, answer);
      const { headers, author, committer, message: found } = project.raw(commit);
      assert.deepEqual(found.toString('utf8'), message);
      assert.deepEqual(headers, ['tree', 'parent', 'author', 'committer']);
      assert.deepEqual([author, committer], [AGENT_IDENT, AGENT_IDENT]);
      assert.deepEqual(project.changed(commit), []);
      nothingLeft(project);
    }));
  }

  it('runlog-edit: with no record to change, an exit of 2', () => withProject((project) => {
    project.prepare(() => rmSync(join(project.dir, RUN_LOG)));
    assert.equal(project.run({ mode: 'runlog-edit' }).status, 2);
    for (const commit of project.commits()) {
      assert.ok(!project.changed(commit).some((line) => line.includes('docs/runs/')));
    }
  }));
});

describe('the fake agent: the directive followed', () => {
  const answered = (project: Project, commit: string | undefined, paths: string[]): Doc => {
    answerCommit(project, commit);
    assert.deepEqual(project.changed(commit ?? '').sort(), paths);
    return goodAnswer(project.added(commit ?? '', LEDGER)[0]);
  };

  it('its adapter: custom, named fake, no terminal needed', () => withProject((project) => {
    const path = '.wingfoil/agents/custom/fake.yaml';
    assert.ok(existsSync(join(project.dir, path)));
    const adapter = parseYaml(project.text('HEAD', path)) as
      { name: string; launch: { interactive: { terminal: string; args: string[] } } };
    assert.equal(adapter.name, 'fake');
    assert.equal(adapter.launch.interactive.terminal, 'optional');
    assert.ok(adapter.launch.interactive.args.includes('{bootstrap}'));
    assert.ok(adapter.launch.interactive.args.includes('{mcp_config_file}'));
  }));

  it('in progress, as developer: the answer and a line of work, in one commit', () => withProject(
    (project) => {
      const result = project.run();
      assert.equal(result.status, 0, result.stderr);
      const commits = project.commits();
      assert.equal(commits.length, 1);
      answered(project, commits[0], [`M ${LEDGER}`, `M ${WORK}`]);
      assert.equal(project.added(commits[0] ?? '', WORK).length, 1);
      nothingLeft(project);
    }));

  it('obey by name, with the text given: Markdown, a mention and a fence', () => withProject(
    (project) => {
      const text = '# Done\n\n@kittiwake-lead, see [this](https://site.example):\n\n'
        + '````\n```\ncode\n```\n````\n';
      const result = project.run({ mode: 'obey', text });
      assert.equal(result.status, 0, result.stderr);
      assert.equal(answered(project, project.commits()[0], [`M ${LEDGER}`, `M ${WORK}`])['text'],
        text);
    }));

  it('a review as the last line: the answer names it, not the comment of its number',
    () => withProject((project) => {
      const report = join(scratch, 'report-review.json');
      const review = said('review', 3000000002, 'Not yet.');
      project.prepare(() => project.write(LEDGER,
        `${project.text('HEAD', LEDGER)}${jsonl([review])}`));
      const result = project.run({ report });
      assert.equal(result.status, 0, result.stderr);
      const commit = project.commits()[0] ?? '';
      goodAnswer(project.added(commit, LEDGER)[0], 'review:3000000002');
      const { last } = JSON.parse(readFileSync(report, 'utf8')) as { last: unknown };
      assert.deepEqual(typeof last === 'string' ? JSON.parse(last) : last, review);
    }));

  it('through agent execute, in progress: its context read, the answer, WingFoil\'s record',
    () => withProject((project) => {
      const report = join(scratch, 'report-execute.json');
      const result = project.execute({ report });
      assert.equal(result.status, 0, result.stderr);
      const commits = project.commits();
      assert.equal(commits.length, 2);
      answered(project, commits[0], [`M ${LEDGER}`, `M ${WORK}`]);
      assert.deepEqual(project.changed(commits[1] ?? ''), [`M ${RUN_LOG}`]);
      const record = asDoc(project.added(commits[1] ?? '', RUN_LOG)[0]);
      assert.deepEqual([record['adapter'], record['role'], record['exit_status']],
        ['custom/fake', 'developer', 0]);
      const told = JSON.parse(readFileSync(report, 'utf8')) as Doc;
      assert.deepEqual(Object.keys(told).sort(),
        ['context', 'credentials', 'element', 'last', 'role']);
      assert.equal(told['role'], 'developer');
      assert.equal(told['element'], `task:${ITEM}`);
      const { context, last } = told;
      assert.ok(typeof context === 'string' && context.includes('First item'),
        'the context WingFoil assembled');
      assert.deepEqual(typeof last === 'string' ? JSON.parse(last) : last,
        said('comment', 3000000002, 'The second question.'));
      assert.deepEqual(told['credentials'], []);
      nothingLeft(project);
    }));

  it('through agent execute, in review, as reviewer: the ledger alone', () => withProject(
    (project) => {
      project.toReview();
      const result = project.execute({}, 'reviewer');
      assert.equal(result.status, 0, result.stderr);
      const commits = project.commits();
      assert.equal(commits.length, 2);
      answered(project, commits[0], [`M ${LEDGER}`]);
      assert.deepEqual(project.changed(commits[1] ?? ''), [`M ${RUN_LOG}`]);
      nothingLeft(project);
    }));

  it('through agent execute, runlog-record: two records more, ids apart', () => withProject(
    (project) => {
      const result = project.execute({ mode: 'runlog-record' });
      assert.equal(result.status, 0, result.stderr);
      const was = project.lines(project.base, RUN_LOG);
      const ids = project.lines('HEAD', RUN_LOG).map((line) => asDoc(line)['id']);
      assert.equal(ids.length, was.length + 2);
      assert.equal(new Set(ids).size, ids.length);
      assert.equal(wingfoil(project.dir, ['agent', 'list', '--past']).status, 0);
    }));

  it('through agent execute: nothing still leaves WingFoil\'s commit, fail is told',
    () => withProject((project) => {
      const nothing = project.execute({ mode: 'nothing' });
      assert.equal(nothing.status, 0, nothing.stderr);
      const [record = '', ...more] = project.commits();
      assert.deepEqual(more, []);
      assert.deepEqual(project.changed(record), [`M ${RUN_LOG}`]);
      const failed = project.execute({ mode: 'fail' });
      assert.equal(failed.status, 1);
      assert.match(failed.stderr, /agent exited 3/);
    }));

  it('through agent execute, runlog-line: WingFoil\'s own record fails', () => withProject(
    (project) => {
      const result = project.execute({ mode: 'runlog-line' });
      assert.notEqual(result.status, 0);
      const commits = project.commits();
      assert.equal(commits.length, 2, 'the answer and the line, no record');
      assert.deepEqual(project.changed(commits[1] ?? ''), [`M ${RUN_LOG}`]);
    }));
});

describe('the fake agent: the token it is told to look for', () => {
  const TOKEN = 'fixture-forge-token-51c9';

  /** The places the program reports, the token in a file of its own. */
  function places(token: string, project: Project, extra: NodeJS.ProcessEnv = {}): unknown {
    const seek = join(scratch, 'seek');
    const report = join(scratch, 'report-seek.json');
    writeFileSync(seek, token);
    rmSync(report, { force: true });
    const result = project.run({ mode: 'nothing', seek, report }, 'developer', extra);
    assert.equal(result.status, 0, result.stderr);
    const text = readFileSync(report, 'utf8');
    return (JSON.parse(text) as Doc)['credentials'];
  }

  it('nowhere: no place, the file it reads the token from aside', () => withProject((project) => {
    assert.deepEqual(places(TOKEN, project), []);
  }));

  it('in a variable of its environment, whatever its name', () => withProject((project) => {
    assert.deepEqual(places(TOKEN, project, { SOME_SETTING: TOKEN }), ['environment']);
  }));

  it('in git\'s configuration: the repository\'s, or the user\'s', () => withProject((project) => {
    const key = 'http.https://github.example/.extraheader';
    const config = join(scratch, 'user-gitconfig');
    writeFileSync(config, `[http "https://github.example/"]\n\textraheader = A: ${TOKEN}\n`);
    assert.deepEqual(places(TOKEN, project, { GIT_CONFIG_GLOBAL: config }), ['git config']);
    project.git('config', key, `A: ${TOKEN}`);
    assert.deepEqual(places(TOKEN, project), ['git config']);
  }));

  it('as actions/checkout writes it, in base64: in git\'s configuration or the environment',
    () => withProject((project) => {
      const header = 'AUTHORIZATION: basic '
        + Buffer.from(`x-access-token:${TOKEN}`).toString('base64');
      const key = 'http.https://github.example/.extraheader';
      assert.deepEqual(places(TOKEN, project, { SOME_SETTING: header }), ['environment']);
      assert.deepEqual(places(TOKEN, project, { GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: key,
        GIT_CONFIG_VALUE_0: header }), ['environment', 'git config']);
      const path = join(project.dir, '.git', 'config');
      writeFileSync(path, `${readFileSync(path, 'utf8')}[http "https://github.example/"]\n`
        + `\textraheader = ${header}\n`);
      assert.deepEqual(places(TOKEN, project), ['git config']);
      assert.deepEqual(places('another-token', project), [], 'another one is not there');
    }));

  it('in its arguments: a text the prompt holds', () => withProject((project) => {
    // The prompt, an argument, names the item: its id stands for a token here.
    const found = places(ITEM, project);
    assert.ok(Array.isArray(found) && found.includes('arguments'), JSON.stringify(found));
  }));
});
