// task-127 (plan-108, criterion 3): the fake forge's contract test. The recordings of `gh` and the
// live run's outputs (tests/fixtures/fake-forge/, task-130) are checked first; then the fake's are
// compared with them by shape, and its behaviour is driven on fixture repositories built here: a
// bare origin, the repository the fake acts on, and a clone the commands run in.
import { strict as assert } from 'node:assert';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import {
  DEFAULT_AUTHOR, FakeForge, GITHUB_COMMITTER, MERGE_DATE,
} from './support/fake-forge';
import type { FakeIdentity, FakePull } from './support/fake-forge';
import { TestRepo } from './support/git-repo';
import { FIXTURES } from './support/paths';

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
type JsonObject = { [key: string]: Json };

/** One command's recorded output (`recorded/live-outputs.json`). */
interface Output {
  stdout: string;
  stderr: string;
  exit: number;
}

/** The live run's commands, the keys of `recorded/live-outputs.json`. */
const LIVE_KEYS = ['pr create', 'pr merge --merge', 'pr merge --merge (merged)',
  'pr merge --squash', 'api pulls --jq (pull request)', 'api pulls --jq (direct)'] as const;
type Outputs = Record<(typeof LIVE_KEYS)[number], Output>;

interface Run {
  status: number | null;
  stdout: string;
  stderr: string;
}

const DIR = join(FIXTURES, 'fake-forge');
/** criterion 1's `pr view` fields. */
const FIELDS = ['baseRefName', 'body', 'headRefName', 'headRefOid', 'isDraft', 'mergeCommit',
  'mergedAt', 'number', 'state', 'title', 'url'];
/** The bindings' body file (spec-004 §6.1). */
const TEMPLATE = '.github/pull_request_template.md';
const TEMPLATE_TEXT = 'The pull request template.\n';
const URL_FORM = /^https:\/\/[^/\s]+\/[^/\s]+\/[^/\s]+\/pull\/\d+$/;
const MERGE_EPOCH = String(Date.parse(MERGE_DATE) / 1000);

function readJson(path: string): Json {
  return JSON.parse(readFileSync(join(DIR, path), 'utf8')) as Json;
}

function asObject(value: Json | undefined, what: string): JsonObject {
  assert.ok(value !== null && typeof value === 'object' && !Array.isArray(value),
    `${what}: not an object`);
  return value;
}

const MERGED = asObject(readJson('recorded/pr-view-merged.json'), 'pr-view-merged.json');
const OPEN = asObject(readJson('recorded/pr-view-open.json'), 'pr-view-open.json');
const PULLS = readJson('recorded/commit-pulls.json');
/** The pulls recording's elements, the shapes the fake's are compared with. */
const LIVE_PULLS = readJson('recorded/live-commit-pulls.json');
/**
 * The two pulls recordings' elements together, the shapes the fake's are compared with: a field
 * one recording holds as null and the other not (the live run's repository `description`,
 * `homepage`, `license`) accepts both.
 */
const PULL_ELEMENTS: Json[] = [PULLS, LIVE_PULLS]
  .flatMap((recording) => Array.isArray(recording) ? recording : []);

/**
 * The live run's outputs, read when a test asks for them: until the run records them, only the
 * tests that use them fail.
 */
function liveOutputs(): Outputs {
  return readJson('recorded/live-outputs.json') as unknown as Outputs;
}

function kind(value: Json): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

/**
 * Where `actual`'s shape differs from the recorded values `recorded` (the values one key holds in
 * each recording, or the elements of a recorded array), compared recursively: a recorded null
 * matches any type only where another recorded value has the value; an array by its elements'
 * shape; an object with every recorded key, and no other one when `exact`.
 */
function shapeErrors(actual: Json, recorded: Json[], path: string, exact: boolean): string[] {
  const values = recorded.filter((value) => value !== null);
  if (actual === null) {
    return recorded.some((value) => value === null) ? [] : [`${path}: null, recorded non-null`];
  }
  const first = values[0];
  if (first === undefined) return [`${path}: ${kind(actual)}, recorded only as null`];
  if (kind(actual) !== kind(first)) return [`${path}: ${kind(actual)}, recorded ${kind(first)}`];
  if (Array.isArray(actual)) {
    const elements = values.flatMap((value) => value as Json[]);
    if (elements.length === 0 && actual.length > 0) {
      return [`${path}: elements, recorded only empty`];
    }
    return actual.flatMap((element, index) =>
      shapeErrors(element, elements, `${path}[${index}]`, exact));
  }
  if (typeof actual !== 'object') return [];
  const objects = values as JsonObject[];
  const keys = [...new Set(objects.flatMap((value) => Object.keys(value)))].sort();
  const errors: string[] = [];
  for (const key of keys) {
    const value = actual[key];
    if (value === undefined) {
      errors.push(`${path}.${key}: missing`);
      continue;
    }
    const recordedValues = objects.map((object) => object[key])
      .filter((entry): entry is Json => entry !== undefined);
    errors.push(...shapeErrors(value, recordedValues, `${path}.${key}`, exact));
  }
  if (exact) {
    for (const key of Object.keys(actual)) {
      if (!keys.includes(key)) errors.push(`${path}.${key}: not recorded`);
    }
  }
  return errors;
}

/** A `pr view --json <fields>` output against the two recordings. */
function assertViewShape(output: JsonObject, fields: string[]): void {
  assert.deepEqual(Object.keys(output).sort(), [...fields].sort(), 'the keys asked, exactly');
  const errors = fields.flatMap((field) => {
    const value = output[field];
    const recorded = [MERGED[field], OPEN[field]]
      .filter((entry): entry is Json => entry !== undefined);
    return value === undefined ? [] : shapeErrors(value, recorded, field, true);
  });
  assert.deepEqual(errors, []);
  if ('state' in output) {
    assert.ok([MERGED['state'], OPEN['state']].includes(output['state'] ?? null),
      `state ${JSON.stringify(output['state'])} not among the recorded values`);
  }
  const url = output['url'];
  if (url !== undefined) {
    assert.ok(typeof url === 'string', 'url: not a string');
    assert.match(url, URL_FORM);
  }
}

/** A pull request's URL, whatever its host, names and number. */
function urlForm(text: string): string {
  return text.replace(/https:\/\/[^/\s]+\/[^/\s]+\/[^/\s]+\/pull\/\d+/g, '<url>/pull/<n>');
}

/** Every number replaced: a pull request's number in a warning, the numbers of a lookup. */
function numbersAside(text: string): string {
  return text.replace(/\d+/g, '<n>');
}

/**
 * GitHub's message in a refusal's stderr: from `GraphQL:` to its line's end, trimmed; what `gh`
 * prints around it (a prefix, the lines before or after) is not compared.
 */
function graphqlMessage(stderr: string): string | undefined {
  return /GraphQL:[^\n]*/.exec(stderr)?.[0].trim();
}

/** A bare origin the fake acts on, a clone the commands run in, and the fake forge. */
class World {
  readonly repo = new TestRepo();
  readonly origin = join(this.repo.home, 'origin.git');
  readonly forge: FakeForge;

  constructor(author?: FakeIdentity | null) {
    execFileSync('git', ['init', '--quiet', '--bare', '--initial-branch=main', this.origin],
      { env: this.repo.env });
    this.repo.write('README.md', 'base\n');
    this.repo.write(TEMPLATE, TEMPLATE_TEXT);
    this.repo.commitAll('base');
    this.repo.git(['remote', 'add', 'origin', this.origin]);
    this.repo.git(['push', '--quiet', 'origin', 'main']);
    this.forge = new FakeForge(author === undefined ? { repository: this.origin }
      : { repository: this.origin, author });
  }

  /** `gh <args>` in the clone, against the fake. */
  gh(...args: string[]): Run {
    return this.ghWith({}, ...args);
  }

  /** `gh <args>` in the clone, against the fake, with `extra` added to its environment. */
  ghWith(extra: NodeJS.ProcessEnv, ...args: string[]): Run {
    const result = spawnSync('gh', args, { cwd: this.repo.dir,
      env: { ...this.forge.env(this.repo.env), ...extra }, encoding: 'utf8' });
    return { status: result.status, stdout: result.stdout, stderr: result.stderr };
  }

  /** `gh <args>`; it must exit 0. */
  ok(...args: string[]): string {
    const result = this.gh(...args);
    assert.equal(result.status, 0, `gh ${args.join(' ')}: ${result.stderr}`);
    return result.stdout;
  }

  /** A branch from `from` with one commit writing `file`, pushed; its tip. */
  branch(name: string, file: string, content: string, from = 'main'): string {
    this.repo.git(['switch', '--quiet', '--create', name, from]);
    const tip = this.commit(name, file, content);
    this.repo.git(['switch', '--quiet', 'main']);
    return tip;
  }

  /** One more commit on `branch`, pushed; its SHA. */
  push(branch: string, file: string, content: string): string {
    this.repo.git(['switch', '--quiet', branch]);
    const tip = this.commit(branch, file, content);
    this.repo.git(['switch', '--quiet', 'main']);
    return tip;
  }

  /** `branch`'s tip in the origin. */
  tip(branch: string): string {
    return this.originGit('rev-parse', '--verify', `refs/heads/${branch}`).trim();
  }

  originGit(...args: string[]): string {
    return execFileSync('git', ['--git-dir', this.origin, ...args], { env: this.repo.env })
      .toString('utf8');
  }

  /** The origin's refs and the fake's store. */
  snapshot(): { refs: string; store: FakePull[] } {
    return { refs: this.originGit('for-each-ref', '--format=%(refname) %(objectname)'),
      store: this.forge.pulls() };
  }

  /** `gh pr create` with the bindings' arguments; the pull request's number. */
  create(head: string, title = 'A change', base = 'main'): number {
    const stdout = this.ok('pr', 'create', '--base', base, '--head', head, '--title', title,
      '--body-file', TEMPLATE);
    const match = /\/pull\/(\d+)\n$/.exec(stdout);
    assert.ok(match?.[1] !== undefined, `pr create's stdout: ${JSON.stringify(stdout)}`);
    return Number(match[1]);
  }

  view(number: number, fields: string[] = FIELDS): JsonObject {
    const stdout = this.ok('pr', 'view', String(number), '--json', fields.join(','));
    return asObject(JSON.parse(stdout) as Json, 'pr view');
  }

  /** The pull requests' numbers `commits/<sha>/pulls --jq '.[].number'` gives. */
  lookup(sha: string, path = 'repos/{owner}/{repo}'): string {
    return this.ok('api', `${path}/commits/${sha}/pulls`, '--jq', '.[].number');
  }

  /** The store's files, byte for byte, by name. */
  storeFiles(): Record<string, string> {
    return Object.fromEntries(readdirSync(this.forge.state).sort()
      .map((name) => [name, readFileSync(join(this.forge.state, name), 'utf8')]));
  }

  /** `gh <args>` refused: a non-zero exit, `message` on stderr, nothing written. */
  refused(message: string, ...args: string[]): void {
    const before = this.snapshot();
    const result = this.gh(...args);
    assert.notEqual(result.status, 0, `gh ${args.join(' ')} exited 0`);
    assert.ok(result.stderr.includes(message),
      `gh ${args.join(' ')}: stderr ${JSON.stringify(result.stderr)}, expected ${message}`);
    assert.deepEqual(this.snapshot(), before, 'nothing written');
  }

  dispose(): void {
    this.forge.dispose();
    this.repo.dispose();
  }

  private commit(branch: string, file: string, content: string): string {
    this.repo.write(file, content);
    const sha = this.repo.commitAll(`${branch}: ${file}`);
    this.repo.git(['push', '--quiet', 'origin', branch]);
    return sha;
  }
}

function withWorld(body: (world: World) => void, author?: FakeIdentity | null): void {
  const world = new World(author);
  try {
    body(world);
  } finally {
    world.dispose();
  }
}

/** The merge commit's fields, read from the clone after a fetch. */
function mergeCommit(world: World, ref: string): Record<string, string> {
  world.repo.git(['fetch', '--quiet', 'origin']);
  const [parents = '', authorName = '', authorEmail = '', authorDate = '', committerName = '',
    committerEmail = '', committerDate = ''] = world.repo.git(['log', '-1',
    '--format=%P%n%an%n%ae%n%at%n%cn%n%ce%n%ct', ref]).trim().split('\n');
  return { parents, authorName, authorEmail, authorDate, committerName, committerEmail,
    committerDate, message: world.repo.git(['log', '-1', '--format=%B', ref]).trim() };
}

describe('the fake forge: the recordings', () => {
  it('the two pr view recordings hold criterion 1\'s fields, each non-null at least once', () => {
    assert.deepEqual(Object.keys(MERGED).sort(), FIELDS);
    assert.deepEqual(Object.keys(OPEN).sort(), FIELDS);
    for (const field of FIELDS) {
      assert.ok([MERGED[field], OPEN[field]].some((value) => value !== null && value !== undefined),
        `${field}: null in both recordings`);
    }
  });

  it('the pulls recording is a non-empty array of pull objects', () => {
    assert.ok(Array.isArray(PULLS) && PULLS.length > 0, 'commit-pulls.json: an empty array');
    for (const element of PULLS) {
      assert.equal(typeof asObject(element, 'commit-pulls.json\'s element')['number'], 'number');
    }
  });

  it('the live outputs: the six commands, each its stdout, stderr and exit code', () => {
    const outputs = asObject(readJson('recorded/live-outputs.json'), 'live-outputs.json');
    assert.deepEqual(Object.keys(outputs).sort(), [...LIVE_KEYS].sort());
    for (const key of LIVE_KEYS) {
      const output = asObject(outputs[key], key);
      assert.deepEqual(Object.keys(output).sort(), ['exit', 'stderr', 'stdout'], key);
      assert.equal(typeof output['stdout'], 'string', `${key}: stdout`);
      assert.equal(typeof output['stderr'], 'string', `${key}: stderr`);
      assert.ok(Number.isInteger(output['exit']), `${key}: exit not an integer`);
    }
  });

  it('the live outputs: create\'s URL line, merge\'s nothing', () => {
    const outputs = liveOutputs();
    assert.match(outputs['pr create'].stdout.replace(/\n$/, ''), URL_FORM);
    assert.ok(outputs['pr create'].stdout.endsWith('\n'));
    assert.equal(outputs['pr create'].exit, 0);
    assert.equal(outputs['pr merge --merge'].stdout, '');
    assert.equal(outputs['pr merge --merge'].exit, 0);
  });

  it('the live lookups: numbers one per line for a pull request\'s commit, none for a direct',
    () => {
      const outputs = liveOutputs();
      assert.match(outputs['api pulls --jq (pull request)'].stdout, /^(\d+\n)+$/);
      assert.equal(outputs['api pulls --jq (pull request)'].exit, 0);
      assert.equal(outputs['api pulls --jq (direct)'].stdout, '');
      assert.equal(outputs['api pulls --jq (direct)'].exit, 0);
    });

  it('the live pulls recordings: a pull request\'s commit by the shape rule, a direct one []',
    () => {
      const pulls = LIVE_PULLS;
      assert.ok(Array.isArray(pulls) && pulls.length > 0, 'live-commit-pulls.json: an empty array');
      for (const element of pulls) {
        assert.equal(typeof asObject(element, 'live-commit-pulls.json\'s element')['number'],
          'number');
      }
      assert.deepEqual(pulls.flatMap((element, index) =>
        shapeErrors(element, PULL_ELEMENTS, `[${index}]`, false)), []);
      assert.deepEqual(readJson('recorded/live-commit-pulls-direct.json'), []);
    });

  it('the shape rule accepts each recording and refuses a changed one', () => {
    assertViewShape(MERGED, FIELDS);
    assertViewShape(OPEN, FIELDS);
    for (const recording of [PULLS, LIVE_PULLS]) {
      assert.ok(Array.isArray(recording));
      assert.deepEqual(recording.flatMap((element, index) =>
        shapeErrors(element, PULL_ELEMENTS, `[${index}]`, false)), []);
    }
    assert.throws(() => assertViewShape({ ...OPEN, number: '7' }, FIELDS));
    assert.throws(() => assertViewShape({ ...OPEN, isDraft: null }, FIELDS));
    assert.throws(() => assertViewShape({ ...OPEN, mergeCommit: { oid: 7 } }, FIELDS));
    assert.throws(() => assertViewShape({ ...OPEN, extra: 1 }, FIELDS));
    assert.throws(() => assertViewShape({ ...OPEN, state: 'DRAFT' }, FIELDS));
    assert.throws(() => assertViewShape({ ...OPEN, url: 'https://github.example/pull/7' }, FIELDS));
    const element = asObject(PULL_ELEMENTS[0], 'the element');
    assert.notDeepEqual(shapeErrors({ ...element, milestone: {} }, PULL_ELEMENTS, '[0]', false),
      []);
    assert.notDeepEqual(shapeErrors({ ...element, labels: [{}] }, PULL_ELEMENTS, '[0]', false),
      []);
    assert.deepEqual(shapeErrors({ ...element, extra: 1 }, PULL_ELEMENTS, '[0]', false), []);
    // A field the two recordings hold once as null, once as a string: either accepted, another
    // type refused.
    const base = asObject(element['base'], 'the element\'s base');
    const repo = asObject(base['repo'], 'the base\'s repo');
    const withDescription = (description: Json): Json =>
      ({ ...element, base: { ...base, repo: { ...repo, description } } });
    for (const description of [null, 'A description']) {
      assert.deepEqual(shapeErrors(withDescription(description), PULL_ELEMENTS, '[0]', false), []);
    }
    assert.notDeepEqual(shapeErrors(withDescription(7), PULL_ELEMENTS, '[0]', false), []);
  });
});

describe('the fake forge: its outputs\' shape', () => {
  it('pr view of an open pull request, every field', () => withWorld((world) => {
    world.branch('feature/one', 'one.txt', 'one\n');
    const view = world.view(world.create('feature/one'));
    assertViewShape(view, FIELDS);
    assert.equal(view['state'], 'OPEN');
  }));

  it('pr view of a merged pull request, every field', () => withWorld((world) => {
    world.branch('feature/one', 'one.txt', 'one\n');
    const number = world.create('feature/one');
    world.ok('pr', 'merge', String(number), '--merge');
    const view = world.view(number);
    assertViewShape(view, FIELDS);
    assert.equal(view['state'], 'MERGED');
  }));

  it('pr view gives exactly the fields asked', () => withWorld((world) => {
    world.branch('feature/one', 'one.txt', 'one\n');
    const number = world.create('feature/one');
    for (const fields of [['number'], ['state', 'url'], ['mergeCommit', 'headRefOid', 'isDraft']]) {
      assertViewShape(world.view(number, fields), fields);
    }
  }));

  it('pr create\'s and pr merge\'s stdout match the live outputs', () => withWorld(
    (world) => {
      const outputs = liveOutputs();
      world.branch('feature/one', 'one.txt', 'one\n');
      const create = world.gh('pr', 'create', '--base', 'main', '--head', 'feature/one',
        '--title', 'A change', '--body-file', TEMPLATE);
      assert.equal(create.status, outputs['pr create'].exit, `create: ${create.stderr}`);
      assert.equal(urlForm(create.stdout), urlForm(outputs['pr create'].stdout));
      assert.equal(create.stdout, `${world.forge.readPull(1).url}\n`);
      assert.equal(create.stderr, outputs['pr create'].stderr);
      const merge = world.gh('pr', 'merge', '1', '--merge');
      assert.equal(merge.status, outputs['pr merge --merge'].exit, `merge: ${merge.stderr}`);
      assert.equal(merge.stdout, outputs['pr merge --merge'].stdout);
      assert.equal(merge.stderr, outputs['pr merge --merge'].stderr);
    }));

  it('commits/<sha>/pulls: each element has the recorded element\'s keys and shapes',
    () => withWorld((world) => {
      const brought = world.branch('feature/one', 'one.txt', 'one\n');
      const number = world.create('feature/one');
      world.ok('pr', 'merge', String(number), '--merge');
      assert.ok(PULL_ELEMENTS.length > 0);
      for (const sha of [world.tip('main'), brought]) {
        const output = JSON.parse(world.ok('api', `repos/{owner}/{repo}/commits/${sha}/pulls`)) as
          Json;
        assert.ok(Array.isArray(output) && output.length === 1, `${sha}: one pull request`);
        assert.equal(asObject(output[0], 'the element')['number'], number);
        assert.deepEqual(output.flatMap((element, index): string[] =>
          shapeErrors(element, PULL_ELEMENTS, `[${index}]`, false)), []);
      }
    }));
});

describe('the fake forge: against the live run\'s outputs', () => {
  it('merge of a merged pull request: the recorded exit code and warning', () => withWorld(
    (world) => {
      const recorded = liveOutputs()['pr merge --merge (merged)'];
      world.branch('feature/one', 'one.txt', 'one\n');
      world.create('feature/one');
      world.ok('pr', 'merge', '1', '--merge');
      const result = world.gh('pr', 'merge', '1', '--merge');
      assert.equal(result.status, recorded.exit, `exit: ${result.stderr}`);
      assert.equal(result.stdout, recorded.stdout);
      assert.equal(numbersAside(result.stderr), numbersAside(recorded.stderr));
    }));

  it('merge --squash refused with the recorded GitHub message, a non-zero exit', () => withWorld(
    (world) => {
      const recorded = liveOutputs()['pr merge --squash'];
      assert.notEqual(recorded.exit, 0, 'the recorded squash exited 0');
      const message = graphqlMessage(recorded.stderr);
      assert.ok(message !== undefined,
        `no GraphQL message in the recorded stderr ${JSON.stringify(recorded.stderr)}`);
      world.branch('feature/one', 'one.txt', 'one\n');
      world.create('feature/one');
      const result = world.gh('pr', 'merge', '1', '--squash');
      assert.equal(result.status, recorded.exit, 'the fake\'s squash exit code');
      assert.equal(graphqlMessage(result.stderr), message);
      assert.equal(result.stdout, recorded.stdout);
    }));

  it('commits/<sha>/pulls --jq: the recorded lookups\' form', () => withWorld((world) => {
    const outputs = liveOutputs();
    const base = world.tip('main');
    const brought = world.branch('feature/one', 'one.txt', 'one\n');
    world.create('feature/one');
    world.ok('pr', 'merge', '1', '--merge');
    assert.equal(numbersAside(world.lookup(brought)),
      numbersAside(outputs['api pulls --jq (pull request)'].stdout));
    assert.equal(world.lookup(base), outputs['api pulls --jq (direct)'].stdout);
  }));
});

describe('the fake forge: its behaviour', () => {
  it('create, view and merge: the store, the merge commit, the base moved', () => withWorld(
    (world) => {
      const brought = world.branch('feature/one', 'one.txt', 'one\n');
      const base = world.tip('main');
      const number = world.create('feature/one', 'A change');
      assert.equal(number, 1);
      const [owner] = world.forge.repo.split('/');
      const url = `https://github.example/${world.forge.repo}/pull/1`;
      assert.deepEqual(world.forge.readPull(1), {
        number: 1, title: 'A change', body: TEMPLATE_TEXT, state: 'OPEN', baseRefName: 'main',
        headRefName: 'feature/one', headRefOid: brought, url, mergeCommit: null, mergedAt: null,
        commits: [brought],
      });
      assert.deepEqual(world.view(1), {
        baseRefName: 'main', body: TEMPLATE_TEXT, headRefName: 'feature/one', headRefOid: brought,
        isDraft: false, mergeCommit: null, mergedAt: null, number: 1, state: 'OPEN',
        title: 'A change', url,
      });

      assert.equal(world.ok('pr', 'merge', '1', '--merge'), '');
      const merge = world.tip('main');
      assert.notEqual(merge, base, 'the base moved');
      assert.equal(world.tip('feature/one'), brought, 'the head unchanged');
      assert.deepEqual(mergeCommit(world, 'origin/main'), {
        parents: `${base} ${brought}`,
        authorName: DEFAULT_AUTHOR.name, authorEmail: DEFAULT_AUTHOR.email,
        authorDate: MERGE_EPOCH,
        committerName: GITHUB_COMMITTER.name, committerEmail: GITHUB_COMMITTER.email,
        committerDate: MERGE_EPOCH,
        message: `Merge pull request #1 from ${owner}/feature/one\n\nA change`,
      });
      assert.equal(world.repo.git(['rev-parse', 'origin/main']).trim(), merge,
        'seen after a fetch');
      assert.deepEqual(world.forge.readPull(1), {
        number: 1, title: 'A change', body: TEMPLATE_TEXT, state: 'MERGED', baseRefName: 'main',
        headRefName: 'feature/one', headRefOid: brought, url, mergeCommit: merge,
        mergedAt: MERGE_DATE, commits: [brought],
      });
      const view = world.view(1, ['state', 'mergeCommit', 'mergedAt']);
      assert.deepEqual(view, { mergeCommit: { oid: merge }, mergedAt: MERGE_DATE,
        state: 'MERGED' });
    }));

  it('a commit pushed to the head after create is shown by view and merged', () => withWorld(
    (world) => {
      const first = world.branch('feature/one', 'one.txt', 'one\n');
      const base = world.tip('main');
      world.create('feature/one');
      const second = world.push('feature/one', 'two.txt', 'two\n');
      assert.equal(world.view(1, ['headRefOid'])['headRefOid'], second);
      assert.deepEqual(world.forge.readPull(1).commits, [first, second]);
      world.ok('pr', 'merge', '1', '--merge');
      assert.equal(mergeCommit(world, 'origin/main').parents, `${base} ${second}`);
      assert.deepEqual(world.forge.readPull(1).commits, [first, second]);
      // Fixed at the merge: a later commit on the head is not the merged pull request's.
      const third = world.push('feature/one', 'three.txt', 'three\n');
      assert.equal(world.lookup(third), '');
      assert.deepEqual(world.forge.readPull(1).commits, [first, second]);
    }));

  it('merge --squash and --rebase refused with GitHub\'s message, nothing written', () => withWorld(
    (world) => {
      world.branch('feature/one', 'one.txt', 'one\n');
      world.create('feature/one');
      world.refused('Squash merges are not allowed on this repository.',
        'pr', 'merge', '1', '--squash');
      world.refused('Rebase merges are not allowed on this repository.',
        'pr', 'merge', '1', '--rebase');
      assert.equal(world.forge.readPull(1).state, 'OPEN');
    }));

  it('merge with no method refused as gh does outside a terminal, nothing written', () =>
    withWorld((world) => {
      world.branch('feature/one', 'one.txt', 'one\n');
      world.create('feature/one');
      world.refused('--merge, --rebase, or --squash required when not running interactively',
        'pr', 'merge', '1');
    }));

  it('create refuses an unknown branch, nothing stored', () => withWorld((world) => {
    world.branch('feature/one', 'one.txt', 'one\n');
    for (const [base, head] of [['main', 'feature/none'], ['none', 'feature/one']]) {
      const before = world.snapshot();
      const result = world.gh('pr', 'create', '--base', String(base), '--head', String(head),
        '--title', 'A change', '--body-file', TEMPLATE);
      assert.notEqual(result.status, 0, `${base} <- ${head} exited 0`);
      assert.deepEqual(world.snapshot(), before);
    }
    assert.equal(world.create('feature/one'), 1, 'numbered from 1: the refusals stored nothing');
  }));

  it('create refuses a head with no commit beyond its base', () => withWorld((world) => {
    world.repo.git(['branch', 'feature/empty']);
    world.repo.git(['push', '--quiet', 'origin', 'feature/empty']);
    world.refused('No commits between main and feature/empty', 'pr', 'create', '--base', 'main',
      '--head', 'feature/empty', '--title', 'Nothing', '--body-file', TEMPLATE);
  }));

  it('create refuses a second open pull request for one head', () => withWorld((world) => {
    world.branch('feature/one', 'one.txt', 'one\n');
    world.create('feature/one');
    world.refused('a pull request for branch "feature/one" into branch "main" already exists',
      'pr', 'create', '--base', 'main', '--head', 'feature/one', '--title', 'Again',
      '--body-file', TEMPLATE);
    assert.equal(world.forge.pulls().length, 1);
  }));

  it('merge of a merged pull request: as gh, exit 0, a warning, nothing written', () => withWorld(
    (world) => {
      world.branch('feature/one', 'one.txt', 'one\n');
      world.create('feature/one');
      world.ok('pr', 'merge', '1', '--merge');
      // A second pull request whose head moved after its create: its refresh is not written.
      world.branch('feature/two', 'two.txt', 'two\n');
      world.create('feature/two');
      world.push('feature/two', 'three.txt', 'three\n');
      // The merged check comes before the method's refusal, as in gh.
      for (const method of ['--merge', '--squash']) {
        const files = world.storeFiles();
        const refs = world.snapshot().refs;
        const result = world.gh('pr', 'merge', '1', method);
        assert.equal(result.status, 0, `${method}: ${result.stderr}`);
        assert.equal(result.stdout, '');
        assert.ok(result.stderr.includes('! Pull request #1 was already merged'),
          `${method}: stderr ${JSON.stringify(result.stderr)}`);
        assert.deepEqual(world.storeFiles(), files, `${method}: the store rewritten`);
        assert.equal(world.snapshot().refs, refs, `${method}: a ref moved`);
      }
    }));

  it('merge refuses a closed pull request not merged, nothing written', () => withWorld(
    (world) => {
      world.branch('feature/one', 'one.txt', 'one\n');
      world.create('feature/one');
      world.forge.writePull({ ...world.forge.readPull(1), state: 'CLOSED' });
      const files = world.storeFiles();
      const refs = world.snapshot().refs;
      const result = world.gh('pr', 'merge', '1', '--merge');
      assert.notEqual(result.status, 0, 'merge of a closed pull request exited 0');
      assert.deepEqual(world.storeFiles(), files, 'the store rewritten');
      assert.equal(world.snapshot().refs, refs, 'a ref moved');
      assert.equal(world.forge.readPull(1).state, 'CLOSED');
    }));

  it('merge refuses a conflicting pull request', () => withWorld((world) => {
    world.branch('feature/one', 'README.md', 'the feature\n');
    world.push('main', 'README.md', 'the base moved\n');
    world.create('feature/one');
    world.refused('Pull request #1 is not mergeable: the merge commit cannot be cleanly created.',
      'pr', 'merge', '1', '--merge');
    assert.equal(world.forge.readPull(1).state, 'OPEN');
  }));

  it('view refuses a field it does not serve', () => withWorld((world) => {
    world.branch('feature/one', 'one.txt', 'one\n');
    world.create('feature/one');
    world.refused('Unknown JSON field: "labels"', 'pr', 'view', '1', '--json', 'number,labels');
  }));

  it('merge with no identity set refused, naming it', () => withWorld((world) => {
    world.branch('feature/one', 'one.txt', 'one\n');
    world.create('feature/one');
    world.refused('FAKE_FORGE_AUTHOR is not set', 'pr', 'merge', '1', '--merge');
    assert.equal(world.forge.readPull(1).state, 'OPEN');
  }, null));

  it('commits/<sha>/pulls: the merge commit, a brought commit, a commit no pull request holds',
    () => withWorld((world) => {
      const base = world.tip('main');
      const brought = world.branch('feature/one', 'one.txt', 'one\n');
      world.create('feature/one');
      assert.equal(world.lookup(brought), '1\n', 'a commit the open head brought');
      world.ok('pr', 'merge', '1', '--merge');
      const merge = world.tip('main');
      for (const path of ['repos/{owner}/{repo}', `repos/${world.forge.repo}`]) {
        assert.equal(world.lookup(merge, path), '1\n', `${path}: the merge commit`);
        assert.equal(world.lookup(brought, path), '1\n', `${path}: a brought commit`);
        assert.equal(world.lookup(base, path), '', `${path}: a commit no pull request holds`);
      }
      const pulls = JSON.parse(world.ok('api', `repos/{owner}/{repo}/commits/${base}/pulls`)) as
        Json;
      assert.deepEqual(pulls, []);
    }));

  it('commits/<sha>/pulls --jq \'.[].number\': one number per line', () => withWorld((world) => {
    const shared = world.branch('feature/one', 'one.txt', 'one\n');
    world.branch('feature/two', 'two.txt', 'two\n', 'feature/one');
    world.create('feature/one');
    world.create('feature/two');
    assert.equal(world.lookup(shared), '1\n2\n');
  }));

  it('commits/<sha>/pulls: another repository and another --jq refused', () => withWorld(
    (world) => {
      const brought = world.branch('feature/one', 'one.txt', 'one\n');
      world.create('feature/one');
      assert.equal(world.lookup(brought), '1\n', 'the gate\'s call answers');
      world.refused('Not Found (HTTP 404)',
        'api', `repos/other-owner/other-repo/commits/${brought}/pulls`, '--jq', '.[].number');
      const result = world.gh('api', `repos/{owner}/{repo}/commits/${brought}/pulls`, '--jq',
        '.[].title');
      assert.notEqual(result.status, 0, 'another --jq expression exited 0');
      assert.equal(result.stdout, '');
    }));

  it('a one-parent merge commit stored through the writer is reported by the lookup', () =>
    withWorld((world) => {
      const brought = world.branch('feature/one', 'one.txt', 'one\n');
      const squash = world.push('main', 'one.txt', 'one\n');
      assert.equal(world.originGit('rev-list', '--parents', '-n', '1', squash).trim().split(' ')
        .length, 2, 'one parent');
      world.forge.writePull({
        number: 1, title: 'A squash', body: TEMPLATE_TEXT, state: 'MERGED', baseRefName: 'main',
        headRefName: 'feature/one', headRefOid: brought,
        url: `https://github.example/${world.forge.repo}/pull/1`, mergeCommit: squash,
        mergedAt: MERGE_DATE, commits: [brought],
      });
      assert.equal(world.lookup(squash), '1\n');
      const pulls = JSON.parse(world.ok('api', `repos/{owner}/{repo}/commits/${squash}/pulls`)) as
        Json;
      assert.ok(Array.isArray(pulls) && pulls.length === 1);
      assert.equal(asObject(pulls[0], 'the element')['number'], 1);
    }));

  it('an unsupported command fails, naming it', () => withWorld((world) => {
    for (const args of [['pr', 'list'], ['repo', 'view'], ['pr', 'close', '1']]) {
      world.refused(`fake forge: unsupported: gh ${args.join(' ')}`, ...args);
    }
  }));
});

describe('the fake forge: the build review\'s cases', () => {
  it('a refusal after the head moved leaves the store\'s files byte-identical', () => withWorld(
    (world) => {
      const brought = world.branch('feature/one', 'one.txt', 'one\n');
      world.create('feature/one');
      world.push('feature/one', 'two.txt', 'two\n');
      for (const args of [['pr', 'merge', '1', '--squash'],
        ['pr', 'view', '1', '--json', 'number,labels'],
        ['api', `repos/other-owner/other-repo/commits/${brought}/pulls`, '--jq', '.[].number']]) {
        const files = world.storeFiles();
        const refs = world.snapshot().refs;
        const result = world.gh(...args);
        assert.notEqual(result.status, 0, `gh ${args.join(' ')} exited 0`);
        assert.deepEqual(world.storeFiles(), files, `gh ${args.join(' ')}: the store rewritten`);
        assert.equal(world.snapshot().refs, refs, `gh ${args.join(' ')}: a ref moved`);
      }
    }));

  it('the caller\'s GIT_* variables are dropped', () => withWorld((world) => {
    world.branch('feature/one', 'one.txt', 'one\n');
    world.create('feature/one');
    const base = world.tip('main');
    const clone = world.repo.git(['for-each-ref', '--format=%(refname) %(objectname)']);
    const scratch = mkdtempSync(join(tmpdir(), 'fake-forge-index-'));
    try {
      const result = world.ghWith({ GIT_DIR: join(world.repo.dir, '.git'),
        GIT_INDEX_FILE: join(scratch, 'index') }, 'pr', 'merge', '1', '--merge');
      assert.equal(result.status, 0, result.stderr);
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
    const merge = world.tip('main');
    assert.notEqual(merge, base, 'the origin\'s main moved');
    assert.equal(world.forge.readPull(1).mergeCommit, merge);
    assert.equal(world.originGit('rev-parse', `${merge}^1`).trim(), base);
    assert.equal(world.repo.git(['for-each-ref', '--format=%(refname) %(objectname)']), clone,
      'the clone\'s refs unchanged');
  }));

  it('view prints the object compact on one line, its keys sorted', () => withWorld((world) => {
    world.branch('feature/one', 'one.txt', 'one\n');
    world.create('feature/one');
    for (const fields of [FIELDS, ['url', 'number', 'state'], [...FIELDS].reverse()]) {
      const stdout = world.ok('pr', 'view', '1', '--json', fields.join(','));
      const object = asObject(JSON.parse(stdout) as Json, 'pr view');
      const sorted = Object.fromEntries(Object.keys(object).sort()
        .map((key) => [key, object[key]]));
      assert.equal(stdout, `${JSON.stringify(sorted)}\n`);
    }
  }));

  it('api without --jq prints one JSON array text', () => withWorld((world) => {
    const brought = world.branch('feature/one', 'one.txt', 'one\n');
    world.create('feature/one');
    const stdout = world.ok('api', `repos/{owner}/{repo}/commits/${brought}/pulls`);
    const parsed = JSON.parse(stdout) as Json;
    assert.ok(Array.isArray(parsed) && parsed.length === 1);
    assert.equal(stdout, JSON.stringify(parsed), 'compact, no trailing newline');
  }));
});
