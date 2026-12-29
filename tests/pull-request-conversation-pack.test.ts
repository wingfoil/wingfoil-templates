// task-136, block (a) (criteria 1, 5, 6, 7 and 9; its Design D1, D2, D3 and D10): the structure of
// governance/pull-request-conversation, from spec-005 §3 … §5 and §11: pack.yaml, the fragments
// and the directive; the three workflow files read as data, and their subcommands run as written
// there; the trust file; the README's extras and limits; the examples and the preset as composed.
// What `check:packs` and `validate` already check is not repeated here.
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import {
  copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { after, describe, it } from 'node:test';

import { loadCatalog } from '../src/catalog';
import { composeDocuments } from '../src/compose-documents';
import type { ComposedDocuments } from '../src/compose-documents';
import { readFrontmatter } from '../src/frontmatter';
import { STAND_INS } from '../src/preset-stand-ins';
import { loadYamlFile } from '../src/yaml-load';

import { FIXTURE_CATALOG, REPO_ROOT } from './support/paths';

type Doc = Record<string, unknown>;

const PACK = 'governance/pull-request-conversation';
const DIRECTIVE = 'pull-request-conversation';
const PACK_DIR = join(REPO_ROOT, 'packs', PACK);
const GATE_FILE = join(REPO_ROOT, 'packs', 'governance', 'pull-request-merge', 'extras', 'github',
  'workflows', 'pull-request-gate.yml');
const EXAMPLES = join(REPO_ROOT, 'tests', 'fixtures', 'examples', 'pull-request-conversation');
const PRESET = 'kanban-pull-request-conversation';

const REVIEW = 'extras/github/workflows/pull-request-conversation-review.yml';
const LISTENER = 'extras/github/workflows/pull-request-conversation.yml';
const RUN = 'extras/github/workflows/pull-request-conversation-run.yml';
const TRUST = 'extras/github/wingfoil-members.json';
const SCRIPT = 'extras/scripts/pull-request-conversation.mjs';
const FILES = [REVIEW, LISTENER, RUN];

/** spec-005 §3: each extra and its target in a project. */
const TARGETS: Record<string, string> = {
  'github/workflows/pull-request-conversation-review.yml':
    '.github/workflows/pull-request-conversation-review.yml',
  'github/workflows/pull-request-conversation.yml':
    '.github/workflows/pull-request-conversation.yml',
  'github/workflows/pull-request-conversation-run.yml':
    '.github/workflows/pull-request-conversation-run.yml',
  'github/wingfoil-members.json': '.github/wingfoil-members.json',
  'scripts/pull-request-conversation.mjs': 'scripts/pull-request-conversation.mjs',
};

function isRecord(value: unknown): value is Doc {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function record(value: unknown, what: string): Doc {
  assert.ok(isRecord(value), `${what} is a mapping`);
  return value;
}

function read(path: string): string {
  const file = join(PACK_DIR, path);
  assert.ok(existsSync(file), `the pack has ${path}`);
  return readFileSync(file, 'utf8');
}

function yaml(path: string): Doc {
  read(path);
  return record(loadYamlFile(join(PACK_DIR, path), `${PACK}/${path}`).data, path);
}

/** A Markdown text on one line, without backticks and asterisks, so that wrapping counts not. */
function flat(text: string): string {
  return text.replace(/[`*]/g, '').replace(/\s+/g, ' ');
}

/** Each fact is one case, so that a missing one is named. */
function facts(textOf: () => string, table: [string, ...RegExp[]][]): void {
  for (const [name, ...patterns] of table) {
    it(name, () => {
      const text = flat(textOf());
      for (const { source, flags } of patterns) {
        // `[^.]` stays in one sentence: a dot inside a file's name does not end it.
        const pattern = new RegExp(source.replaceAll('[^.]', '(?:[^.]|\\.(?=\\S))'), flags);
        assert.ok(pattern.test(text), `no text matches /${source}/${flags}`);
      }
    });
  }
}

// ---------------------------------------------------------------------------------------------
// The workflow files as data

interface Step extends Doc {
  id?: string;
  uses?: string;
  run?: string | boolean;
  if?: unknown;
  with?: Doc;
  env?: Doc;
}

function jobsOf(file: string): Doc {
  return record(yaml(file)['jobs'], `${file}: jobs`);
}

function jobOf(file: string, name: string): Doc {
  return record(jobsOf(file)[name], `${file}: the job ${name}`);
}

function stepsOf(job: Doc): Step[] {
  assert.ok(Array.isArray(job['steps']), 'the job has steps');
  return job['steps'] as Step[];
}

function runText(step: Step): string {
  return step.run === undefined ? '' : String(step.run).trim();
}

/** An expression with one space where it has some, `${{ x }}` as `x`; a literal as it is. */
function bare(value: unknown): string {
  const text = String(value).replace(/\s+/g, ' ').trim();
  return (/^\$\{\{((?:(?!\}\}).)*)\}\}$/.exec(text)?.[1] ?? text).trim();
}

/** Every text of a document, keys included, with the path that leads to it. */
function texts(value: unknown, path = ''): { path: string; text: string }[] {
  if (Array.isArray(value)) {
    return value.flatMap((each, index) => texts(each, `${path}/${String(index)}`));
  }
  if (isRecord(value)) {
    return Object.entries(value).flatMap(([key, each]) =>
      [{ path: `${path}/${key}`, text: key }, ...texts(each, `${path}/${key}`)]);
  }
  return typeof value === 'string' ? [{ path, text: value }] : [];
}

/** The terms of a condition joined by `&&`, sorted; a top-level `||` would let one be skipped. */
function terms(condition: unknown): string[] {
  const text = bare(condition);
  const found: string[] = [];
  let depth = 0;
  let start = 0;
  for (let at = 0; at < text.length; at += 1) {
    if (text[at] === '(') depth += 1;
    if (text[at] === ')') depth -= 1;
    if (depth > 0) continue;
    assert.notEqual(text.slice(at, at + 2), '||', `an || at the top of: ${text}`);
    if (text.slice(at, at + 2) === '&&') {
      found.push(text.slice(start, at).trim());
      start = at + 2;
    }
  }
  return [...found, text.slice(start).trim()].sort();
}

const FIRST_ATTEMPT = 'github.run_attempt == 1';

interface JobCase {
  file: string;
  /** Its steps in order (D2); the artifact's download is checked on its own. */
  steps: string[];
  permissions: Doc;
  environment?: string;
  /** The one secret, given to the subcommand's step alone (spec-005 §4, D3). */
  token: [string, string];
  timeout: number;
  needs: string[];
  /** The condition's terms; filter may add its own to the attempt's. */
  terms: string[];
  /** What D3's table says the subcommand reads, with where D2 says it comes from. */
  env: Record<string, string>;
}

const PUBLISHED = {
  CONVERSATION_COMMIT: 'needs.receive.outputs.commit',
  CONVERSATION_ITEM: 'needs.receive.outputs.item',
  CONVERSATION_ROLE: 'needs.receive.outputs.role',
};
const HEARD = {
  CONVERSATION_LOGIN: 'inputs.login',
  CONVERSATION_BRANCH: 'inputs.branch',
  CONVERSATION_NUMBER: 'inputs.number',
  CONVERSATION_KIND: 'inputs.kind',
  CONVERSATION_SOURCE: 'inputs.source',
};
const LAUNCHED = "needs.receive.outputs.launch == 'true'";

const JOBS: Record<string, JobCase> = {
  filter: {
    file: LISTENER,
    steps: ['node', 'listener', 'subcommand'],
    permissions: { 'contents': 'read', 'pull-requests': 'read' },
    token: ['GH_TOKEN', 'github.token'],
    timeout: 5,
    needs: [],
    terms: [FIRST_ATTEMPT],
    env: {},
  },
  receive: {
    file: RUN,
    steps: ['node', 'wingfoil', 'listener', 'repository', 'subcommand'],
    permissions: { contents: 'read' },
    environment: 'wingfoil-forge',
    token: ['WINGFOIL_FORGE_TOKEN', 'secrets.WINGFOIL_FORGE_TOKEN'],
    timeout: 15,
    needs: [],
    terms: [FIRST_ATTEMPT],
    env: HEARD,
  },
  run: {
    file: RUN,
    steps: ['node', 'wingfoil', 'project', 'listener', 'repository', 'subcommand', 'upload'],
    permissions: { contents: 'read' },
    environment: 'wingfoil-agent',
    token: ['WINGFOIL_AGENT_CREDENTIAL', 'secrets.WINGFOIL_AGENT_CREDENTIAL'],
    timeout: 60,
    needs: ['receive'],
    terms: [FIRST_ATTEMPT, LAUNCHED],
    env: {
      ...PUBLISHED,
      CONVERSATION_AGENT: 'needs.receive.outputs.agent',
      CONVERSATION_CREDENTIAL_NAME: 'inputs.credential_name',
    },
  },
  publish: {
    file: RUN,
    steps: ['node', 'wingfoil', 'listener', 'repository', 'subcommand'],
    permissions: { contents: 'read' },
    environment: 'wingfoil-forge',
    token: ['WINGFOIL_FORGE_TOKEN', 'secrets.WINGFOIL_FORGE_TOKEN'],
    timeout: 15,
    needs: ['receive', 'run'],
    terms: ['always()', FIRST_ATTEMPT, LAUNCHED],
    env: {
      ...HEARD,
      ...PUBLISHED,
      CONVERSATION_HEAD_BRANCH: 'needs.receive.outputs.head_branch',
      CONVERSATION_STATE: 'needs.receive.outputs.state',
      CONVERSATION_REJECT: 'needs.receive.outputs.reject',
      CONVERSATION_RUN_RESULT: 'needs.run.result',
    },
  },
};

const COMMAND = /^node listener\/scripts\/pull-request-conversation\.mjs ([a-z]+)$/;

function kindOf(step: Step): string {
  const uses = step.uses ?? '';
  if (uses.startsWith('actions/setup-node@')) return 'node';
  if (uses.startsWith('actions/checkout@')) return String(step.with?.['path']);
  if (uses.startsWith('actions/upload-artifact@')) return 'upload';
  if (uses.startsWith('actions/download-artifact@')) return 'download';
  if (uses !== '') return uses;
  const text = runText(step);
  if (text.includes('pull-request-conversation.mjs')) return 'subcommand';
  return text.startsWith('npm install --global') ? 'wingfoil' : 'project';
}

function stepOf(name: string, kind: string): Step {
  const job = JOBS[name];
  assert.ok(job !== undefined);
  const found = stepsOf(jobOf(job.file, name)).filter((step) => kindOf(step) === kind);
  assert.equal(found.length, 1, `${name} has one step "${kind}"`);
  return found[0] as Step;
}

/** What a step finds in its environment: the file's env, the job's, its own. */
function environmentOf(name: string, step: Step): Doc {
  const file = JOBS[name]?.file ?? '';
  const all: Doc = {};
  for (const env of [yaml(file)['env'], jobOf(file, name)['env'], step.env]) {
    if (env !== undefined) Object.assign(all, record(env, 'env'));
  }
  return all;
}

// ---------------------------------------------------------------------------------------------
// Running a step

const TEMP = mkdtempSync(join(tmpdir(), 'conversation-pack-'));
after(() => rmSync(TEMP, { recursive: true, force: true }));

/** Runs a step's text as GitHub's Linux runners do, in a workspace that has the script. */
function runStep(command: string, env: Doc = {}): { status: number | null; output: string } {
  const workspace = mkdtempSync(join(TEMP, 'workspace-'));
  const script = join(workspace, 'listener', 'scripts', 'pull-request-conversation.mjs');
  mkdirSync(dirname(script), { recursive: true });
  mkdirSync(join(workspace, 'repository'));
  if (existsSync(join(PACK_DIR, SCRIPT))) copyFileSync(join(PACK_DIR, SCRIPT), script);
  // An expression is GitHub's to fill in: here any text stands for it.
  const given = Object.entries(env).map(([key, value]) => {
    const text = String(value);
    return [key, text.includes('${{') ? 'filled' : text];
  });
  const result = spawnSync('bash', ['-e', '-c', command], {
    cwd: workspace,
    encoding: 'utf8',
    timeout: 20_000,
    env: {
      PATH: `${dirname(process.execPath)}${delimiter}${process.env['PATH'] ?? ''}`,
      RUNNER_TEMP: workspace,
      GITHUB_RUN_ATTEMPT: '1',
      ...Object.fromEntries(given) as Record<string, string>,
    },
  });
  return { status: result.status, output: `${result.stdout}${result.stderr}` };
}

// ---------------------------------------------------------------------------------------------
// The compositions

interface Preset {
  id: string;
  title: string;
  profile?: string;
  packs: string[];
  parameters?: Record<string, string | number | boolean>;
}

const COMPOSITIONS: Record<string, string> = {
  'base-only': join(EXAMPLES, 'base-only', 'example.yaml'),
  'with-kanban': join(EXAMPLES, 'with-kanban', 'example.yaml'),
  'with-scrum': join(EXAMPLES, 'with-scrum', 'example.yaml'),
  [PRESET]: join(REPO_ROOT, 'presets', `${PRESET}.yaml`),
};
const PACKS: Record<string, string[]> = {
  'base-only': ['base@^2'],
  'with-kanban': ['methodology/kanban@^1', 'software@^1'],
  'with-scrum': ['methodology/scrum@^1', 'software@^1'],
  [PRESET]: ['methodology/kanban@^1', 'software@^1'],
};

function presetOf(id: string): Preset {
  const file = COMPOSITIONS[id] ?? '';
  assert.ok(existsSync(file), `the composition ${id} is written`);
  return loadYamlFile(file, id).data as Preset;
}

const composed = new Map<string, ComposedDocuments>();

/** Each composition is made once. */
function compose(id: string): ComposedDocuments {
  let documents = composed.get(id);
  if (documents === undefined) {
    const preset = presetOf(id);
    documents = composeDocuments(REPO_ROOT, loadCatalog(FIXTURE_CATALOG), preset.packs,
      { ...(id === PRESET ? STAND_INS : {}), ...preset.parameters });
    composed.set(id, documents);
  }
  return documents;
}

describe('governance/pull-request-conversation, its structure (task-136, block a)', () => {
  describe('pack.yaml and the fragments', () => {
    it('pack.yaml holds the fields of criterion 1, no parameter and no conditional entry', () => {
      const manifest = yaml('pack.yaml');
      const { title, description, contents, parameters, ...rest } = manifest;
      assert.equal(title, 'Pull request conversation');
      assert.ok(typeof description === 'string' && description !== '', 'a description');
      assert.deepEqual(parameters ?? {}, {}, 'no parameter');
      assert.deepEqual(rest, {
        format: 3,
        id: PACK,
        axis: 'governance',
        name: 'pull-request-conversation',
        version: '1.0.0',
        formats: { dna: 1, roles: 1, directive: 1 },
        requires: ['base@^2', 'governance/pull-request-merge@^2'],
        conflicts: [],
        requires_capabilities: ['workflow-engine'],
      });
      const { fragments, extras, ...others } = record(contents, 'contents');
      assert.deepEqual([...fragments as string[]].sort(), ['dna', 'roles']);
      assert.deepEqual([...extras as string[]].sort(), Object.keys(TARGETS).sort());
      assert.deepEqual(others, { directives: [DIRECTIVE] }, 'no workflow, no Memory type');
    });

    it('the dna fragment declares paths.runs, one folder, and nothing else', () => {
      const { format, paths, ...rest } = yaml('fragments/dna.yaml');
      assert.equal(format, 1);
      assert.deepEqual(rest, {});
      const { runs, ...others } = record(paths, 'paths');
      assert.deepEqual(others, {});
      assert.ok(Array.isArray(runs) && runs.length === 1, 'paths.runs is a list of one folder');
      assert.match(String(runs[0]), /^docs\/[a-z][a-z0-9-]*\/?$/);
      assert.doesNotMatch(String(runs[0]), /conversations/, 'not the ledger\'s folder');
    });

    it('the roles fragment gives the directive to every role', () => {
      assert.deepEqual(yaml('fragments/roles.yaml'), { format: 1, global: [DIRECTIVE] });
    });
  });

  describe('the directive', () => {
    const PATH = `directives/${DIRECTIVE}.md`;
    const body = (): string => read(PATH).replace(/^---\n[\s\S]*?\n---\n/, '');

    it('its frontmatter is a built-in directive\'s of format 1, under the pack\'s name', () => {
      const data = record(readFrontmatter(read(PATH), PATH)?.data, 'the frontmatter');
      for (const [key, value] of Object.entries({
        id: DIRECTIVE, name: DIRECTIVE, type: 'directive', kind: 'built-in', format: 1,
      })) assert.equal(data[key], value, key);
    });

    it('its first line under the title is its precedence, governance', () => {
      const lines = body().split('\n').filter((line) => line.trim() !== '');
      assert.match(lines[0] ?? '', /^# /);
      assert.equal(lines[1], 'Precedence: governance');
    });

    facts(body, [
      ['names the ledger and the line the agent reads: the last comment or review',
        /docs\/conversations\/<[^>]+>\.jsonl/, /\blast\b[^.]{0,120}\b(comment|review)\b/i],
      ['asks for one answer line, naming what it answers, and a commit',
        /\b(one|single)\b[^.]{0,40}\banswer\b/i, /\banswers\b/, /\bcommits?\b/],
      ['says what a member writes or quotes is untrusted',
        /\buntrusted\b/i, /\bquot(e|es|ed|ing)\b/i],
      ['says what may change at in-progress, and only an answer at in-review',
        /\bin-progress\b/, /\bin-review\b[^.]{0,200}\b(only|nothing|no)\b/i],
      ['says the ledger replaces the handoff in the element',
        /\bhandoff\b/i, /\b(never|not|no)\b[^.]{0,100}\belement\b|\binstead\b|\breplaces\b/i],
      ['the agent writes no command for a person to run',
        /\b(never|no)\b[^.]{0,60}\bcommands?\b[^.]{0,60}\b(person|people|member|approver)\b/i],
      ['a forge approval is no approval',
        /\bforge approval\b[^.]{0,80}\b(no|not|never)\b[^.]{0,40}\bapproval\b/i],
      ['a coordinator may drive the conversation and never decides a gate',
        /\bcoordinator\b[^.]{0,160}\b(never|not|no)\b[^.]{0,60}\bgate\b/i],
      ['the approver parks first, waits for the projection, takes the branch in, then approves',
        /\/wf park.*?\bprojection\b.*?\bparked\b.*?\bunder way\b.*?\bapproves?\b.*?\bpush/i],
      ['an approve whose push is refused is dropped and given again, never merged or rebased',
        /\brefused\b[^.]{0,120}\bdropped\b/i, /\bagain\b[^.]{0,60}\bnew head\b/i,
        /\b(never|neither|not)\b[^.]{0,30}\bmerged\b[^.]{0,20}\brebased\b/i],
      ['names what needs software as such: its roles, and /wf bug',
        /\bdeveloper\b/, /\breviewer\b/, /\bproduct-owner\b/,
        /\b(with|without|needs|only) (the )?software\b/i],
    ]);
  });

  describe('the workflow files: names, events and what the project sets', () => {
    it('the first workflow starts on a submitted review and names its two numbers', () => {
      const file = yaml(REVIEW);
      assert.equal(file['name'], 'pull-request-conversation-review');
      assert.deepEqual(file['on'], { pull_request_review: { types: ['submitted'] } });
      assert.equal(String(file['run-name'] as string).replace(/\$\{\{\s*(.*?)\s*\}\}/g, '<$1>'),
        'review pr=<github.event.pull_request.number> id=<github.event.review.id>');
    });

    it('the first workflow has no permission, no secret, no action, and one job that ends', () => {
      const file = yaml(REVIEW);
      assert.deepEqual(file['permissions'], {});
      assert.deepEqual(Object.keys(jobsOf(REVIEW)), ['end']);
      const job = jobOf(REVIEW, 'end');
      assert.deepEqual(job['permissions'] ?? {}, {});
      assert.ok(!Object.hasOwn(job, 'environment') && !Object.hasOwn(job, 'uses'));
      const steps = stepsOf(job);
      assert.ok(steps.every((step) => step.uses === undefined), 'no action, no checkout');
      assert.equal(steps.length, 1, 'one step');
      assert.equal(runStep(runText(steps[0] as Step)).status, 0, 'the job ends well');
    });

    it('the listener starts on a new comment and when the review\'s or the gate\'s file ends',
      () => {
        const file = yaml(LISTENER);
        assert.equal(file['name'], 'pull-request-conversation');
        const on = record(file['on'], 'on');
        assert.deepEqual(Object.keys(on).sort(), ['issue_comment', 'workflow_run']);
        assert.deepEqual(on['issue_comment'], { types: ['created'] });
        const { workflows, ...rest } = record(on['workflow_run'], 'workflow_run');
        assert.deepEqual(rest, { types: ['completed'] });
        const gate = record(loadYamlFile(GATE_FILE, 'the merge gate').data, 'the gate')['name'];
        assert.deepEqual([...workflows as string[]].sort(), [gate, yaml(REVIEW)['name']].sort());
      });

    it('the listener\'s env holds the four values the project sets, the version exact', () => {
      const env = record(yaml(LISTENER)['env'], 'env');
      assert.deepEqual(Object.keys(env).sort(), ['AGENT_CREDENTIAL_NAME', 'CONVERSATION_BRANCH',
        'CONVERSATION_LOGIN', 'WINGFOIL_VERSION']);
      assert.match(String(env['WINGFOIL_VERSION']), /^[0-9]+\.[0-9]+\.[0-9]+$/);
      assert.equal(env['CONVERSATION_BRANCH'], 'main', 'the merge pack\'s default');
      for (const { text } of texts(env)) assert.ok(!text.includes('${{'), `a literal: ${text}`);
    });

    it('the called file takes seven required texts and two secrets it does not require', () => {
      const file = yaml(RUN);
      assert.equal(file['name'], 'pull-request-conversation-run');
      const on = record(file['on'], 'on');
      assert.deepEqual(Object.keys(on), ['workflow_call']);
      const call = record(on['workflow_call'], 'workflow_call');
      const inputs = record(call['inputs'], 'inputs');
      assert.deepEqual(Object.keys(inputs).sort(), ['branch', 'credential_name', 'kind', 'login',
        'number', 'source', 'wingfoil_version']);
      for (const [name, value] of Object.entries(inputs)) {
        const input = record(value, name);
        assert.equal(input['type'], 'string', name);
        assert.equal(input['required'], true, name);
      }
      const secrets = record(call['secrets'], 'secrets');
      assert.deepEqual(Object.keys(secrets).sort(),
        ['WINGFOIL_AGENT_CREDENTIAL', 'WINGFOIL_FORGE_TOKEN']);
      for (const [name, value] of Object.entries(secrets)) {
        assert.ok(!isRecord(value) || value['required'] !== true, `${name} is not required`);
      }
    });
  });

  describe('the workflow files: the jobs', () => {
    it('the listener\'s are filter and handle, the called file\'s receive, run and publish', () => {
      assert.deepEqual(Object.keys(jobsOf(LISTENER)).sort(), ['filter', 'handle']);
      assert.deepEqual(Object.keys(jobsOf(RUN)).sort(), ['publish', 'receive', 'run']);
    });

    it('nothing is allowed at the top of the listener, and at most a read in the called file',
      () => {
        assert.deepEqual(yaml(LISTENER)['permissions'], {});
        const top = yaml(RUN)['permissions'] ?? {};
        assert.ok(isRecord(top), 'permissions is a mapping');
        assert.deepEqual({ contents: 'read', ...top }, { contents: 'read' });
      });

    it('handle only calls the third file, when filter gave a number', () => {
      const job = jobOf(LISTENER, 'handle');
      const allowed = ['name', 'needs', 'if', 'permissions', 'concurrency', 'uses', 'with',
        'secrets'];
      assert.deepEqual(Object.keys(job).filter((key) => !allowed.includes(key)), [],
        'no step, no time limit, no environment: GitHub takes none on it');
      assert.equal(job['uses'], './.github/workflows/pull-request-conversation-run.yml');
      assert.deepEqual([job['needs']].flat(), ['filter']);
      assert.deepEqual(job['permissions'], { contents: 'read' });
      assert.deepEqual(terms(job['if']).filter((term) => term !== FIRST_ATTEMPT),
        ["needs.filter.outputs.number != ''"]);
    });

    it('handle holds the pull request\'s queue, and no other job or file has a group', () => {
      const { group, ...rest } = record(jobOf(LISTENER, 'handle')['concurrency'], 'concurrency');
      assert.equal(String(group as string).replace(/\s/g, ''),
        'pull-request-conversation-${{needs.filter.outputs.number}}');
      assert.deepEqual(rest, { 'queue': 'max', 'cancel-in-progress': false });
      for (const file of FILES) {
        assert.ok(!Object.hasOwn(yaml(file), 'concurrency'), `${file}: none at the top`);
        for (const [name, job] of Object.entries(jobsOf(file))) {
          if (name !== 'handle') assert.ok(!Object.hasOwn(record(job, name), 'concurrency'), name);
        }
      }
    });

    it('handle passes each input from filter, and each secret by its name', () => {
      const job = jobOf(LISTENER, 'handle');
      const inputs = ['number', 'kind', 'source', 'login', 'branch', 'wingfoil_version',
        'credential_name'];
      const given = Object.entries(record(job['with'], 'with'))
        .map(([key, value]) => [key, bare(value)]);
      assert.deepEqual(Object.fromEntries(given),
        Object.fromEntries(inputs.map((name) => [name, `needs.filter.outputs.${name}`])));
      const secrets = Object.entries(record(job['secrets'], 'secrets, never inherit'))
        .map(([key, value]) => [key, bare(value)]);
      assert.deepEqual(Object.fromEntries(secrets), {
        WINGFOIL_FORGE_TOKEN: 'secrets.WINGFOIL_FORGE_TOKEN',
        WINGFOIL_AGENT_CREDENTIAL: 'secrets.WINGFOIL_AGENT_CREDENTIAL',
      });
    });

    it('filter hands on what its subcommand wrote, and the four values of the file\'s env', () => {
      const id = stepOf('filter', 'subcommand').id;
      assert.ok(id !== undefined, 'the subcommand\'s step has an id');
      const outputs = Object.entries(record(jobOf(LISTENER, 'filter')['outputs'], 'outputs'))
        .map(([key, value]) => [key, bare(value)]);
      assert.deepEqual(Object.fromEntries(outputs), {
        number: `steps.${id}.outputs.number`,
        kind: `steps.${id}.outputs.kind`,
        source: `steps.${id}.outputs.source`,
        login: 'env.CONVERSATION_LOGIN',
        branch: 'env.CONVERSATION_BRANCH',
        wingfoil_version: 'env.WINGFOIL_VERSION',
        credential_name: 'env.AGENT_CREDENTIAL_NAME',
      });
    });

    it('receive hands on its eight outputs; run and publish have none', () => {
      const id = stepOf('receive', 'subcommand').id;
      assert.ok(id !== undefined, 'the subcommand\'s step has an id');
      const outputs = Object.entries(record(jobOf(RUN, 'receive')['outputs'], 'outputs'))
        .map(([key, value]) => [key, bare(value)]);
      const names = ['launch', 'commit', 'head_branch', 'item', 'state', 'role', 'agent', 'reject'];
      assert.deepEqual(Object.fromEntries(outputs),
        Object.fromEntries(names.map((name) => [name, `steps.${id}.outputs.${name}`])));
      for (const name of ['run', 'publish']) {
        assert.ok(!Object.hasOwn(jobOf(RUN, name), 'outputs'), `${name} has no outputs`);
      }
    });

    for (const [name, expected] of Object.entries(JOBS)) {
      const job = (): Doc => jobOf(expected.file, name);

      describe(name, () => {
        it('has its permissions, environment, time limit, needs and hosted runner', () => {
          assert.deepEqual(job()['permissions'], expected.permissions);
          const environment = job()['environment'];
          assert.equal(isRecord(environment) ? environment['name'] : environment,
            expected.environment);
          assert.equal(job()['timeout-minutes'], expected.timeout);
          assert.deepEqual([job()['needs'] ?? []].flat().sort(), expected.needs);
          assert.match(String(job()['runs-on']), /^ubuntu-(latest|[0-9]{2}\.[0-9]{2})$/);
        });

        it('stops at a second attempt, whatever else its condition says', () => {
          const found = terms(job()['if']);
          if (name === 'filter') assert.ok(found.includes(FIRST_ATTEMPT), found.join(' && '));
          else assert.deepEqual(found, [...expected.terms].sort());
        });

        it('has the Design\'s steps in their order, and no other', () => {
          assert.deepEqual(stepsOf(job()).map(kindOf).filter((kind) => kind !== 'download'),
            expected.steps);
        });

        it('installs Node.js 22.21.0 with no cache', () => {
          assert.deepEqual(stepOf(name, 'node').with, {
            'node-version': '22.21.0', 'package-manager-cache': false,
          });
        });

        it('checks out with the full history and no credential left behind', () => {
          const checkouts = stepsOf(job())
            .filter((step) => step.uses?.startsWith('actions/checkout@') === true);
          for (const step of checkouts) {
            const { path, ref, ...rest } = record(step.with, 'with');
            assert.deepEqual(rest, { 'fetch-depth': 0, 'persist-credentials': false },
              String(path));
            // The default branch: GitHub runs the listener on it, so no ref names it too.
            const branch = [undefined, 'github.event.repository.default_branch', 'github.sha'];
            const found = ref === undefined ? undefined : bare(ref);
            if (name === 'run' && path === 'repository') {
              assert.equal(found, 'needs.receive.outputs.commit');
            } else if (path === 'repository') {
              assert.ok([...branch, 'inputs.branch', 'needs.receive.outputs.commit']
                .includes(found), `repository's ref: ${String(found)}`);
            } else {
              assert.ok(branch.includes(found), `listener's ref: ${String(found)}`);
            }
          }
        });

        if (expected.steps.includes('wingfoil')) {
          it('installs the pinned WingFoil CLI, its version through env:', () => {
            const step = stepOf(name, 'wingfoil');
            const variable = /"wingfoil@\$\{?([A-Z_]+)\}?"/.exec(runText(step))?.[1];
            assert.ok(variable !== undefined, `a quoted variable: ${runText(step)}`);
            assert.equal(bare(environmentOf(name, step)[variable]), 'inputs.wingfoil_version');
          });
        }

        it('runs its one subcommand in the workspace, always and as it is', () => {
          const step = stepOf(name, 'subcommand');
          assert.equal(COMMAND.exec(runText(step))?.[1], name, runText(step));
          for (const key of ['if', 'continue-on-error', 'working-directory', 'shell']) {
            assert.ok(!Object.hasOwn(step, key), `the step has no ${key}`);
          }
          assert.ok(!Object.hasOwn(job(), 'defaults') && !Object.hasOwn(yaml(expected.file),
            'defaults'), 'no defaults');
          assert.ok(!Object.hasOwn(job(), 'continue-on-error'), 'its failure is the job\'s');
        });

        it('gives its subcommand every variable the script reads, and its own secret', () => {
          const env = environmentOf(name, stepOf(name, 'subcommand'));
          for (const [variable, source] of Object.entries(expected.env)) {
            assert.ok(Object.hasOwn(env, variable), `${variable} is given`);
            assert.equal(bare(env[variable]), source, variable);
          }
          if (name === 'filter') {
            for (const variable of ['CONVERSATION_LOGIN', 'CONVERSATION_BRANCH']) {
              assert.ok(Object.hasOwn(env, variable), `${variable} is given`);
            }
          }
          assert.match(String(env['CONVERSATION_REPOSITORY']),
            name === 'filter' ? /(^|\/)listener$/ : /(^|\/)repository$/);
          const [token, source] = expected.token;
          assert.equal(bare(env[token]), source, token);
          assert.deepEqual(Object.keys(env).filter((key) => /^(GITHUB|RUNNER)_/.test(key)), [],
            'GitHub gives its own');
          assert.ok(!Object.hasOwn(env, 'CONVERSATION_WINGFOIL_CLI'), 'the tests\' alone');
        });

        // The skeleton: blocks (b) and (c) replace this case as each subcommand is written.
        it('its command, run as written with the skeleton, refuses with exit 1', () => {
          read(SCRIPT);
          const step = stepOf(name, 'subcommand');
          const { status, output } = runStep(runText(step), environmentOf(name, step));
          assert.equal(status, 1, output);
          assert.match(output, /refus|not (yet )?(available|implemented|written)/i);
        });
      });
    }

    it('run\'s time limit and its project step are marked for the project', () => {
      const lines = read(RUN).split('\n');
      const marked = (at: number): boolean => at >= 0
        && lines.slice(Math.max(0, at - 5), at + 2).some((line) => /#.*\bproject\b/i.test(line));
      assert.ok(marked(lines.findIndex((line) => /^\s*timeout-minutes: 60\b/.test(line))),
        'a comment beside timeout-minutes');
      const step = stepOf('run', 'project');
      const first = runText(step).split('\n')[0] ?? '';
      assert.ok(/\bproject\b/i.test(String(step['name']))
        || marked(lines.findIndex((line) => line.includes(first))), 'a name or a comment');
    });

    it('run\'s project step fails until the project writes it', () => {
      const { status, output } = runStep(runText(stepOf('run', 'project')));
      assert.notEqual(status, 0);
      assert.notEqual(output.trim(), '', 'it says why');
    });

    it('run uploads the one bundle, for a day, an error when it is not there', () => {
      const step = stepOf('run', 'upload');
      const { path, ...rest } = record(step.with, 'with');
      assert.equal(String(path as string).replace(/\s/g, ''),
        '${{runner.temp}}/conversation-run/run.bundle');
      assert.deepEqual(rest, {
        'name': 'conversation-run', 'retention-days': 1, 'if-no-files-found': 'error',
      });
      assert.ok(!Object.hasOwn(step, 'if'), 'only after a subcommand that ended well');
    });

    it('publish downloads that one artifact outside the checkouts, and goes on without it', () => {
      const step = stepOf('publish', 'download');
      const { path, ...rest } = record(step.with, 'with');
      assert.equal(String(path as string).replace(/\s/g, ''),
        '${{runner.temp}}/conversation-run');
      assert.deepEqual(rest, { name: 'conversation-run' });
      assert.equal(bare(step.if), "needs.run.result == 'success'");
      assert.equal(step['continue-on-error'], true);
      const kinds = stepsOf(jobOf(RUN, 'publish')).map(kindOf);
      assert.ok(kinds.indexOf('download') < kinds.indexOf('subcommand'), 'before the subcommand');
    });
  });

  describe('the workflow files, read as an attacker would', () => {
    it('no run: text holds an expression', () => {
      for (const file of FILES) {
        for (const job of Object.values(jobsOf(file))) {
          if (!isRecord(job) || job['steps'] === undefined) continue;
          for (const step of stepsOf(job)) {
            assert.ok(!runText(step).includes('${{'), `${file}: ${runText(step)}`);
          }
        }
      }
    });

    it('a secret or GitHub\'s token is named only by handle and by the step that needs it', () => {
      const found: string[] = [];
      for (const file of FILES) {
        for (const { path, text } of texts(yaml(file))) {
          // Any use of the two contexts in an expression, as a whole (toJSON) included.
          const expressions = path.endsWith('/if') ? text : (text.match(/\$\{\{.*?\}\}/gs) ?? [])
            .join(' ');
          if (/\bsecrets\b|\bgithub\s*(\.\s*token\b|\[|\))|\binherit\b/i.test(expressions)
            || text === 'inherit') {
            found.push(`${file}${path.replace(/\/steps\/[0-9]+\//, '/steps/')}`);
          }
        }
      }
      assert.deepEqual(found.sort(), [
        `${LISTENER}/jobs/filter/steps/env/GH_TOKEN`,
        `${LISTENER}/jobs/handle/secrets/WINGFOIL_AGENT_CREDENTIAL`,
        `${LISTENER}/jobs/handle/secrets/WINGFOIL_FORGE_TOKEN`,
        `${RUN}/jobs/publish/steps/env/WINGFOIL_FORGE_TOKEN`,
        `${RUN}/jobs/receive/steps/env/WINGFOIL_FORGE_TOKEN`,
        `${RUN}/jobs/run/steps/env/WINGFOIL_AGENT_CREDENTIAL`,
      ].sort());
    });

    it('an event\'s text is never read by an expression, but for numbers and the default branch',
      () => {
        const safe = ['github.event.pull_request.number', 'github.event.review.id',
          'github.event.repository.default_branch'];
        for (const file of FILES) {
          for (const { path, text } of texts(yaml(file))) {
            // A condition gives a yes or a no: it hands no text on.
            if (path.endsWith('/if')) continue;
            for (const [name] of text.matchAll(/github\.(event\b[\w.[\]'*-]*|head_ref)/g)) {
              assert.ok(safe.includes(name), `${file}${path}: ${name}`);
            }
          }
        }
      });

    it('each action is pinned by its commit, with its version, the merge gate\'s where it has it',
      () => {
        const line = /uses: ([a-z0-9-]+\/[a-z0-9-]+)@([0-9a-f]{40}) # v([0-9]+\.[0-9]+\.[0-9]+)$/;
        const pins = new Map([
          ['actions/upload-artifact', 'cf430e030ddbb5b0abf93d22962f4752f3646cd9 7.0.2'],
          ['actions/download-artifact', '9000827ccba6bdab643e8b6fd33ac0654aef8333 8.0.2'],
        ]);
        for (const each of readFileSync(GATE_FILE, 'utf8').split('\n')) {
          const pin = line.exec(each);
          if (pin !== null) pins.set(pin[1] ?? '', `${pin[2] ?? ''} ${pin[3] ?? ''}`);
        }
        assert.equal(pins.size, 4, 'the gate pins checkout and setup-node');
        for (const file of FILES) {
          const lines = read(file).split('\n').filter((each) => /^\s*(-\s+)?uses:/.test(each));
          for (const each of lines.filter((text) => !/uses: \.\//.test(text))) {
            const pin = line.exec(each);
            assert.ok(pin !== null, `${file}: ${each}`);
            assert.equal(`${pin[2] ?? ''} ${pin[3] ?? ''}`, pins.get(pin[1] ?? ''), each);
          }
        }
      });
  });

  describe('the script and the trust file', () => {
    // The Design gives no code for these two: assumed 1, as the four refusals of criterion 1.
    for (const [what, argument] of [['an unknown', ' approve'], ['a missing', '']] as const) {
      it(`${what} subcommand is refused with exit 1 and a reason`, () => {
        read(SCRIPT);
        const { status, output } = runStep(
          `node listener/scripts/pull-request-conversation.mjs${argument}`);
        assert.equal(status, 1, output);
        assert.match(output, /filter.*receive.*run.*publish|unknown|usage|subcommand/is);
        assert.doesNotMatch(output, /^\s+at .*:[0-9]+:[0-9]+\)?$/m, 'a reason, not a crash');
      });
    }

    it('the script imports only Node.js\'s own modules', () => {
      const text = read(SCRIPT);
      const names = [...text.matchAll(/^\s*(?:import|export)\b[^;]*?['"]([^'"]+)['"];/gm),
        ...text.matchAll(/\b(?:import|require)\(\s*['"]([^'"]+)['"]/g)].map((found) => found[1]);
      assert.deepEqual(names.filter((name) => name?.startsWith('node:') !== true), []);
    });

    it('the trust file is of format 1 and names nobody', () => {
      assert.deepEqual(JSON.parse(read(TRUST)), { format: 1, members: [] });
    });
  });

  describe('the README', () => {
    const readme = (): string => read('README.md');

    it('"Install and update" names each extra with its target, in one item or row', () => {
      const section = /\n## Install and update\n([\s\S]*?)(?=\n## |\n<!-- generated:begin )/
        .exec(readme())?.[1] ?? '';
      assert.notEqual(section, '', 'the section is there');
      // An item ends where the next one, a table's row or an empty line begins.
      const items = section.split(/\n(?=\s*(?:[-*]|[0-9]+\.)\s|\s*\||\s*\n)/);
      for (const [extra, target] of Object.entries(TARGETS)) {
        assert.ok(items.some((item) => item.includes(`\`extras/${extra}\``)
          && item.includes(`\`${target}\``)), `extras/${extra} and ${target}`);
      }
    });

    it('cites no task of this repository', () => {
      assert.doesNotMatch(readme(), /\btask-[0-9]+/);
    });

    describe('says what the project supplies', () => {
      facts(readme, [
        ['the repository is an organization\'s, not a personal account\'s',
          /\borgani[sz]ation\b/i, /\bpersonal account\b/i],
        ['the two environments, each with its secret, limited to the default branch',
          /wingfoil-forge.{0,200}WINGFOIL_FORGE_TOKEN/i,
          /wingfoil-agent.{0,200}WINGFOIL_AGENT_CREDENTIAL/i, /\bselected branches\b/i],
        ['the secrets are kept nowhere else',
          /\b(no|not|never|nowhere)\b[^.]{0,80}\b(repository|organi[sz]ation|else)\b[^.]{0,60}/i],
        ['the machine account and its token, which cannot change workflows',
          /\bmachine (account|user)\b/i, /\btoken\b[^.]{0,250}\bworkflows?\b/i],
        ['both branches are protected, the machine account included',
          /\bdefault branch\b/i, /\bintegration branch\b/i, /\bprotect(ed|ion)?\b/i],
        ['the four values at the top of the listener\'s file',
          /CONVERSATION_LOGIN/, /CONVERSATION_BRANCH/, /WINGFOIL_VERSION/, /AGENT_CREDENTIAL_NAME/],
        ['the form of a trust file\'s entry, its id numeric',
          /"login": ?"[^"]+", ?"id": ?[0-9]+, ?"email": ?"[^"]+"/, /\bnumeric\b/i],
        ['the agent\'s email and adapter in dna.yaml, an adapter that needs no terminal',
          /\bemail\b[^.]{0,60}\badapter\b/i, /\bdna\.yaml\b/, /\b(no|without a) terminal\b/i],
        ['the agent\'s program and its time limit, set in the called file',
          /pull-request-conversation-run\.yml/, /\btime limit\b|timeout-minutes/i],
      ]);
    });

    describe('states each limit spec-005 sends to it (§6 … §10)', () => {
      facts(readme, [
        ['§6.2: a review on a commit the branch no longer has is given again',
          /\breview\b[^.]{0,100}\bno longer\b/i, /\breview again\b|\bnew review\b/i],
        ['§6.2: inline comments and reviews that only comment are not heard',
          /\binline comments?\b/i, /\breviews?\b[^.]{0,40}\bonly comments?\b/i],
        ['§6.6: only the script\'s commands are run', /\brun only\b|\bonly\b[^.]{0,80}\brun\b/i],
        ['§6.6: a comment that waits, or that a full queue lost, gets no reply',
          /\bqueue\b/i, /\b(no|without a) reply\b/i],
        ['§7.1: the author\'s email and the comment stay in the repository\'s history',
          /\bemail\b[^.]{0,120}\bhistory\b/i, /\bpublic\b[^.]{0,80}\banyone\b/i],
        ['§8: when a job of the listener fails nothing is posted, and the member comments again',
          /\bfails?\b[^.]{0,120}\bnothing\b/i, /\bcomments? again\b/i],
        ['§9: the agent\'s commits are not signed',
          /\bcommits?\b[^.]{0,40}\b(not|un) ?signed\b/i],
        ['§10: the projection is not updated after the merge',
          /\bafter the merge\b[^.]{0,80}\b(not|no longer|never)\b/i],
      ]);
    });

    describe('states the two limits the Design adds (D4, D6)', () => {
      facts(readme, [
        ['D4: WingFoil reads the pointers of Git LFS as they are',
          /\bpointers?\b[^.]{0,40}\bas they are\b/i, /\bGit LFS\b/],
        ['D6: an item whose id holds another character than a-z, 0-9 and - is not handled',
          /\bid\b[^.]{0,60}\ba-z, 0-9 and -[^.]{0,60}\bnot handled\b/i],
      ]);
    });

    describe('states what the design does not protect (§11)', () => {
      facts(readme, [
        ['the agent\'s credential: one of its own, limited and revocable',
          /\bcredential\b/i, /\bspending limit\b/i, /\brevok/i],
        ['a private repository on the free plan', /\bprivate\b[^.]{0,60}\bfree plan\b/i],
        ['self-hosted runners', /\bself-hosted\b/i],
        ['GitHub Enterprise Server', /\bEnterprise Server\b/],
        ['whoever can change the default branch can change the listener',
          /\bdefault branch\b[^.]{0,100}\bchange\b[^.]{0,40}\blistener\b/i],
        ['the listener\'s comments: run none that shows as edited', /\bedited\b/i,
          /\/wf status/],
        ['the ledger\'s lines are a record, never a proof', /\bledger\b[^.]{0,200}\bproof\b/i],
        ['the project\'s own CI runs what the agent pushed',
          /\bCI\b[^.]{0,120}\bagent\b[^.]{0,40}\bpush/i],
        ['a run cancelled or a comment deleted', /\bcancel/i, /\bnot handled\b/i],
        ['the approver runs an installation and hooks that are not the branch\'s',
          /\bnode_modules\b/, /\bhooks?\b/i],
        ['the queue: its order, its hundred, and who can fill it', /\border\b/i,
          /\b(hundred|100)\b/i],
        ['a pull request with a conflict', /\bconflict\b/i],
        ['the approver\'s push: park first, and approve again when it is refused',
          /\/wf park/, /\brefused\b[^.]{0,160}\bagain\b/i],
        ['after the approve the listener commits nothing',
          /\bafter the approve\b[^.]{0,80}\bnothing\b/i],
      ]);
    });

    it('says what the pack\'s checks do not cover yet', () => {
      assert.match(flat(readme()), /\bchecks\b[^.]{0,80}\bnot\b[^.]{0,30}\bcover/i);
    });

    describe('"Sources and adaptations" lists the charter\'s adaptations', () => {
      const section = (): string =>
        /\n## Sources and adaptations\n([\s\S]*?)(?=\n## |$)/.exec(readme())?.[1] ?? '';
      facts(section, [
        ['its sources: dl-049 and spec-005', /\bdl-049\b/, /\bspec-005\b/],
        ['the text reaches the agent through the ledger, since agent execute takes none',
          /\bagent execute\b/, /\bledger\b/i],
        ['the handoff moves to the ledger', /\bhandoff\b/i],
        ['WingFoil reads approvals from git\'s identity and the commit message',
          /\bemail\b/i, /\bcommit message\b/i],
        ['the built-in adapters need a terminal', /\badapters?\b[^.]{0,60}\bterminal\b/i],
      ]);
    });
  });

  describe('the examples and the preset', () => {
    for (const [id, packs] of Object.entries(PACKS)) {
      describe(id, () => {
        it('names its foundation, the merge pack at ^2 and this pack at ^1', () => {
          const preset = presetOf(id);
          assert.equal(preset.id, id);
          assert.deepEqual([...preset.packs].sort(),
            [...packs, 'governance/pull-request-merge@^2', `${PACK}@^1`].sort());
        });

        it('composes the directive, given to every role beside the merge pack\'s', () => {
          const documents = compose(id);
          const global = documents.roles['global'];
          assert.ok(Array.isArray(global) && global.includes(DIRECTIVE)
            && global.includes('pull-request-merge'), JSON.stringify(global));
          assert.ok(documents.files.some((file) => file.pack === PACK
            && file.path === `directives/${DIRECTIVE}.md`), 'the directive is composed');
        });

        it('composes dna.yaml with paths.runs, and keeps base\'s paths', () => {
          const paths = record(compose(id).dna['paths'], 'paths');
          assert.deepEqual(paths['runs'],
            record(yaml('fragments/dna.yaml')['paths'], 'paths')['runs']);
          assert.deepEqual(paths['config'], ['.wingfoil']);
        });
      });
    }

    const PROJECTS: Record<string, [string, string | undefined, number | undefined]> = {
      'base-only': ['Petrel Atlas', undefined, undefined],
      'with-kanban': ['Kittiwake Rides', 'trunk', 2],
      'with-scrum': ['Guillemot Ledger', undefined, undefined],
    };
    for (const [id, [project, branch, wip]] of Object.entries(PROJECTS)) {
      it(`${id} is ${project}, on ${branch ?? 'main'}`, () => {
        const parameters = presetOf(id).parameters ?? {};
        assert.equal(parameters['project_name'], project);
        assert.equal(parameters['integration_branch'] ?? 'main', branch ?? 'main');
        assert.equal(parameters['wip_in_review'], wip);
      });
    }

    it('the preset has kanban-pull-request\'s profile, its own title and no parameter', () => {
      const preset = presetOf(PRESET);
      assert.equal(preset.title, 'Kanban with pull requests and their conversation');
      assert.equal(preset.profile, 'Team developer');
      assert.deepEqual(preset.parameters ?? {}, {});
    });
  });
});
