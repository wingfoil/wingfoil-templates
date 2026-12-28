// task-135 (plan-125, criterion 3; its Design, D6): the remote that asks for a credential. A bare
// repository is served over HTTP on the loopback address by a process of its own, and git's client
// fetches from it and pushes to it: refused without the token and with another, served with it, and
// with the branch moved by a person just before or during a push. The helper's interface is
// declared here, from the Design.
import { strict as assert } from 'node:assert';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { chmodSync, mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { connect } from 'node:net';
import { delimiter, join } from 'node:path';
import { describe, it } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { gzipSync } from 'node:zlib';

import { TestRepo } from './support/git-repo';

interface Remote {
  url: string;
  moveBranch: (branch: string, times: number, when: 'before' | 'during') => Promise<void>;
  stop: () => Promise<void> | void;
}

interface Remotes {
  startRemote: (options: { repository: string; token: string }) => Promise<Remote>;
}

interface Run {
  status: number | null;
  stdout: string;
  stderr: string;
}

const HELPER = './support/fake-remote';
const load = createRequire(__filename);
const remotes = (): Remotes => load(HELPER) as Remotes;

/**
 * A token of this run's own: two checkouts that run these tests at once look for one each. It goes
 * to each process in its environment, never among its arguments.
 */
const TOKEN = `fixture-remote-token-${randomBytes(12).toString('hex')}`;
/** git's client reads the user and the password from its environment, by this helper. */
const CREDENTIALS =
  'credential.helper=!f() { echo "username=$FIXTURE_USER"; echo "password=$FIXTURE_PASSWORD"; }; f';
const BRANCH = 'item/one';
const REF = `refs/heads/${BRANCH}`;
const PERSON = 'src/person.txt';

/** A bare repository with a branch, a clone of it, and its remote's URLs. */
class World {
  readonly repo = new TestRepo();
  readonly origin = join(this.repo.home, 'origin.git');
  remote: Remote | undefined;

  constructor() {
    execFileSync('git', ['init', '--quiet', '--bare', '--initial-branch=main', this.origin],
      { env: this.repo.env });
    this.repo.write('README.md', 'base\n');
    this.repo.commitAll('base');
    this.repo.git(['switch', '--quiet', '--create', BRANCH]);
    this.repo.git(['push', '--quiet', this.origin, 'main', BRANCH]);
  }

  /** git in the clone, over the network of this machine alone, with no credential to give. */
  run(...args: string[]): Run {
    return this.git({}, ['-c', 'credential.helper=', ...args]);
  }

  /** The same, giving `password` when it is asked for one. */
  runAs(password: string, args: string[], user = 'x-access-token'): Run {
    return this.git({ FIXTURE_USER: user, FIXTURE_PASSWORD: password },
      ['-c', 'credential.helper=', '-c', CREDENTIALS, ...args]);
  }

  url(): string {
    assert.ok(this.remote !== undefined, 'the remote started');
    return this.remote.url;
  }

  tip(ref = REF): string {
    return this.repo.git(['--git-dir', this.origin, 'rev-parse', ref]).trim();
  }

  refs(): string {
    return this.repo.git(['--git-dir', this.origin, 'for-each-ref',
      '--format=%(refname) %(objectname)']);
  }

  /** One commit more on the branch in the clone; its SHA. */
  commit(file: string): string {
    this.repo.write(file, `${file}\n`);
    return this.repo.commitAll(`work: ${file}`);
  }

  /** The clone's branch pushed with a lease on the commit it was read at. */
  push(read: string): Run {
    return this.runAs(TOKEN, ['push', `--force-with-lease=${REF}:${read}`, this.url(),
      `HEAD:${REF}`]);
  }

  private git(extra: NodeJS.ProcessEnv, args: string[]): Run {
    const result = spawnSync('git', args, { cwd: this.repo.dir,
      env: { ...this.repo.env, GIT_TERMINAL_PROMPT: '0', LC_ALL: 'C', no_proxy: '*', ...extra },
      encoding: 'utf8', timeout: 30_000 });
    return { status: result.status, stdout: result.stdout, stderr: result.stderr };
  }
}

async function withRemote(body: (world: World, remote: Remote) => Promise<void> | void):
  Promise<void> {
  const { startRemote } = remotes();
  const world = new World();
  try {
    world.remote = await startRemote({ repository: world.origin, token: TOKEN });
    try {
      await body(world, world.remote);
    } finally {
      await world.remote.stop();
    }
  } finally {
    world.repo.dispose();
  }
}

/** Whether something still answers at the URL. */
async function answers(url: string): Promise<boolean> {
  try {
    await fetch(url, { signal: AbortSignal.timeout(2000) });
    return true;
  } catch {
    return false;
  }
}

/** Waits, five seconds at most, until nothing answers at the URL. */
async function closes(url: string): Promise<boolean> {
  for (let tries = 0; tries < 50; tries += 1) {
    if (!await answers(url)) return true;
    await delay(100);
  }
  return false;
}

/** The commit a person left on the origin's branch, on top of `parent`: `src/person.txt` alone. */
function personCommit(world: World, parent: string, lines: number): string {
  const tip = world.tip();
  const origin = ['--git-dir', world.origin];
  assert.equal(world.repo.git([...origin, 'rev-parse', `${tip}^`]).trim(), parent);
  assert.equal(world.repo.git([...origin, 'diff-tree', '-r', '--name-only', '--no-commit-id',
    tip]), `${PERSON}\n`);
  assert.equal(world.repo.git([...origin, 'show', `${tip}:${PERSON}`]).trimEnd().split('\n').length,
    lines, 'a line more each time');
  assert.notEqual(world.repo.git([...origin, 'log', '-1', '--format=%ae', tip]).trim(),
    'test@example.invalid', 'a person\'s, not the client\'s');
  return tip;
}

/** A child process that starts a remote, prints its URL and waits; or prints why it could not. */
function child(world: World, env: NodeJS.ProcessEnv): ChildProcess {
  const script = `
    const { startRemote } = require(${JSON.stringify(load.resolve(HELPER))});
    startRemote({ repository: ${JSON.stringify(world.origin)}, token: process.env.FIXTURE_TOKEN })
      .then((remote) => { console.log(remote.url); setInterval(() => {}, 1000); },
        (error) => { console.error(String(error)); process.exit(7); });`;
  return spawn(process.execPath, ['-e', script],
    { env: { ...env, FIXTURE_TOKEN: TOKEN }, stdio: ['ignore', 'pipe', 'pipe'] });
}

/** The URL a child's remote answers at. */
async function childUrl(parent: ChildProcess): Promise<string> {
  return new Promise((resolve, reject) => {
    let errors = '';
    parent.stderr?.on('data', (chunk: Buffer) => { errors += chunk.toString('utf8'); });
    parent.stdout?.once('data', (chunk: Buffer) => resolve(chunk.toString('utf8').trim()));
    parent.once('exit', () => reject(new Error(`no remote: ${errors}`)));
  });
}

/** The header git's client sends with the token. */
const AUTHORIZED = {
  authorization: `Basic ${Buffer.from(`x-access-token:${TOKEN}`).toString('base64')}` };

describe('the fake remote', () => {
  it('its URL: HTTP on the loopback address, <owner>/<repo>.git', () => withRemote((world) => {
    assert.match(world.url(), /^http:\/\/127\.0\.0\.1:\d+\/[^/]+\/[^/]+\.git$/);
  }));

  it('no token: a 401 that asks for Basic, a fetch and a push refused', () => withRemote(
    async (world) => {
      for (const service of ['git-upload-pack', 'git-receive-pack']) {
        const answer = await fetch(`${world.url()}/info/refs?service=${service}`);
        await answer.arrayBuffer();
        assert.equal(answer.status, 401, service);
        assert.match(answer.headers.get('www-authenticate') ?? '', /^Basic\b/i, service);
      }
      world.commit('src/one.txt');
      const before = world.refs();
      assert.notEqual(world.run('fetch', world.url(), BRANCH).status, 0, 'the fetch');
      assert.notEqual(world.run('push', world.url(), `HEAD:${REF}`).status, 0, 'the push');
      assert.equal(world.refs(), before, 'nothing pushed');
    }));

  it('another token: a fetch and a push refused', () => withRemote((world) => {
    world.commit('src/one.txt');
    const before = world.refs();
    for (const args of [['fetch', world.url(), BRANCH], ['push', world.url(), `HEAD:${REF}`]]) {
      const result = world.runAs('another-token', args);
      assert.notEqual(result.status, 0);
      assert.match(result.stderr, /Authentication failed|401/);
    }
    assert.equal(world.refs(), before, 'nothing pushed');
  }));

  it('the token as the password, whatever the user: a fetch and a push served', () => withRemote(
    (world) => {
      for (const user of ['x-access-token', 'someone']) {
        const commit = world.commit(`src/${user}.txt`);
        const push = world.runAs(TOKEN, ['push', world.url(), `HEAD:${REF}`], user);
        assert.equal(push.status, 0, push.stderr);
        assert.equal(world.tip(), commit);
        const fetched = world.runAs(TOKEN, ['fetch', world.url(), BRANCH], user);
        assert.equal(fetched.status, 0, fetched.stderr);
        assert.equal(world.repo.git(['rev-parse', 'FETCH_HEAD']).trim(), commit);
      }
    }));

  it('the branch moved before a push: git\'s client refuses the lease, as many times as asked',
    () => withRemote(async (world, remote) => {
      let read = world.tip();
      world.commit('src/one.txt');
      await remote.moveBranch(BRANCH, 2, 'before');
      assert.equal(world.tip(), read, 'not moved until a push comes');
      for (const lines of [1, 2]) {
        const refused = world.push(read);
        assert.notEqual(refused.status, 0, `push ${lines}`);
        assert.match(refused.stderr, /stale info/, `push ${lines}`);
        read = personCommit(world, read, lines);
      }
      const served = world.push(read);
      assert.equal(served.status, 0, `the third: ${served.stderr}`);
      assert.equal(world.tip(), world.repo.git(['rev-parse', 'HEAD']).trim());
    }));

  it('the branch moved during a push: the server refuses it, once', () => withRemote(
    async (world, remote) => {
      const read = world.tip();
      world.commit('src/one.txt');
      await remote.moveBranch(BRANCH, 1, 'during');
      const refused = world.push(read);
      assert.notEqual(refused.status, 0);
      assert.match(refused.stderr, /remote rejected/);
      assert.doesNotMatch(refused.stderr, /stale info/, 'the client had read the old commit');
      const moved = personCommit(world, read, 1);
      assert.equal(world.push(moved).status, 0);
    }));

  it('a fetch moves nothing, and another branch\'s push is served', () => withRemote(
    async (world, remote) => {
      const read = world.tip();
      const commit = world.commit('src/one.txt');
      await remote.moveBranch(BRANCH, 1, 'before');
      assert.equal(world.runAs(TOKEN, ['fetch', world.url(), BRANCH]).status, 0);
      assert.equal(world.tip(), read);
      const other = world.runAs(TOKEN, ['push', world.url(), 'HEAD:refs/heads/item/two']);
      assert.equal(other.status, 0, other.stderr);
      assert.equal(world.tip('refs/heads/item/two'), commit);
    }));

  it('stopped, it answers no more', async () => {
    let url = '';
    await withRemote(async (world) => {
      url = world.url();
      assert.equal(await answers(url), true);
    });
    assert.equal(await closes(url), true);
  });

  it('the token is in no process\'s arguments, one that starts a remote included',
    () => withRemote(async (world) => {
      const parent = child(world, world.repo.env);
      try {
        const url = await childUrl(parent);
        assert.equal((await fetch(`${url}/info/refs?service=git-upload-pack`,
          { headers: AUTHORIZED })).status, 200, 'the child has the token');
        const list = spawnSync('ps', ['-A', '-ww', '-o', 'args='], { encoding: 'utf8',
          env: world.repo.env, maxBuffer: 64 * 1024 * 1024 });
        assert.equal(list.status, 0, list.stderr);
        assert.ok(list.stdout.includes('require('), 'the child is listed');
        const remotes = list.stdout.split('\n').filter((line) => line.includes(world.origin)
          && /fake-forge[\\/]remote\.mjs/.test(line));
        assert.equal(remotes.length, 2, 'each remote is a process of its own');
        assert.ok(!list.stdout.includes(TOKEN), 'the token in a process\'s arguments');
      } finally {
        parent.kill('SIGKILL');
      }
    }));

  it('another path than the repository\'s: not found, and only with the token', () => withRemote(
    async (world) => {
      const { origin, pathname } = new URL(world.url());
      for (const path of ['/', '/example-owner/another-repo.git/info/refs',
        `${pathname}x/info/refs`, pathname.replace('.git', '/info/refs')]) {
        const get = async (headers: Record<string, string>): Promise<number> => {
          const answer = await fetch(`${origin}${path}?service=git-upload-pack`, { headers });
          await answer.arrayBuffer();
          return answer.status;
        };
        assert.equal(await get(AUTHORIZED), 404, path);
        assert.equal(await get({}), 401, `${path}, no token`);
      }
    }));

  it('a request whose body is compressed, as git\'s client sends a long one', () => withRemote(
    async (world) => {
      const body = '0014command=ls-refs\n00010000';
      const answer = await fetch(`${world.url()}/git-upload-pack`, { method: 'POST',
        headers: { ...AUTHORIZED, 'content-encoding': 'gzip', 'git-protocol': 'version=2',
          'content-type': 'application/x-git-upload-pack-request' }, body: gzipSync(body) });
      assert.equal(answer.status, 200);
      assert.ok((await answer.text()).includes(`${world.tip()} ${REF}\n`));
    }));

  it('it listens on 127.0.0.1 alone', () => withRemote(async (world) => {
    const port = Number(new URL(world.url()).port);
    const open = async (host: string): Promise<boolean> => new Promise((resolve) => {
      const socket = connect({ host, port });
      const end = (value: boolean): void => {
        socket.destroy();
        resolve(value);
      };
      socket.setTimeout(1000, () => end(false));
      socket.once('connect', () => end(true));
      socket.once('error', () => end(false));
    });
    assert.equal(await open('127.0.0.1'), true);
    // Another loopback address reaches a server that listens on every address.
    assert.equal(await open('127.0.0.2'), false);
    assert.equal(await open('::1'), false);
  }));

  it('a push longer than git\'s buffer: its probe is no push, the branch moves once',
    () => withRemote(async (world, remote) => {
      const read = world.tip();
      world.repo.write('src/long.bin', randomBytes(200_000));
      world.repo.commitAll('a long commit');
      await remote.moveBranch(BRANCH, 2, 'during');
      // 65536 is the least git takes; past it the client asks with a flush alone, then sends.
      const push = (lease: string): Run => world.runAs(TOKEN, ['-c', 'http.postBuffer=65536',
        'push', `--force-with-lease=${REF}:${lease}`, world.url(), `HEAD:${REF}`]);
      const first = push(read);
      assert.match(first.stderr, /remote rejected/);
      const moved = personCommit(world, read, 1);
      assert.match(push(moved).stderr, /remote rejected/);
      const again = personCommit(world, moved, 2);
      assert.equal(push(again).status, 0, 'moved twice, as asked');
    }));

  it('a move of an unknown branch, or no number of times, is refused', () => withRemote(
    async (world, remote) => {
      await assert.rejects(async () => remote.moveBranch('item/none', 1, 'before'),
        /no branch item\/none/);
      // A part of a branch's name is not one.
      await assert.rejects(async () => remote.moveBranch('item', 1, 'before'), /no branch item/);
      for (const times of [0, -1, 1.5, Number.NaN]) {
        await assert.rejects(async () => remote.moveBranch(BRANCH, times, 'before'),
          /not a number of pushes/, String(times));
      }
      const read = world.tip();
      world.commit('src/one.txt');
      const served = world.push(read);
      assert.equal(served.status, 0, `no move is left: ${served.stderr}`);
    }));

  it('it ends when the test\'s process is killed', async () => {
    remotes();
    const world = new World();
    const parent = child(world, world.repo.env);
    try {
      const url = await childUrl(parent);
      assert.equal(await answers(url), true);
      parent.kill('SIGKILL');
      assert.equal(await closes(url), true, 'the remote outlived the process that started it');
    } finally {
      parent.kill('SIGKILL');
      world.repo.dispose();
    }
  });

  it('where git has no http-backend, the start fails naming it', async () => {
    remotes();
    const world = new World();
    // A git without the program: neither its command nor its folder of programs gives it.
    const bin = join(world.repo.home, 'bin');
    const programs = join(world.repo.home, 'programs');
    mkdirSync(bin);
    mkdirSync(programs);
    const git = (process.env['PATH'] ?? '').split(delimiter).map((dir) => join(dir, 'git'))
      .find((path) => spawnSync(path, ['--version']).status === 0);
    assert.ok(git !== undefined, 'git on the PATH');
    writeFileSync(join(bin, 'git'), ['#!/bin/sh', 'for arg in "$@"; do case "$arg" in',
      `  --exec-path) echo ${JSON.stringify(programs)}; exit 0;;`,
      '  http-backend) echo "git: \'http-backend\' is not a git command." >&2; exit 1;;',
      'esac; done', `exec ${JSON.stringify(git)} "$@"`, ''].join('\n'));
    chmodSync(join(bin, 'git'), 0o755);
    const parent = child(world, { ...world.repo.env,
      PATH: [bin, process.env['PATH'] ?? ''].join(delimiter) });
    try {
      const { status, errors } = await new Promise<{ status: number | null; errors: string }>(
        (resolve) => {
          let text = '';
          parent.stderr?.on('data', (chunk: Buffer) => { text += chunk.toString('utf8'); });
          parent.stdout?.once('data', () => resolve({ status: 0, errors: 'it started' }));
          parent.once('close', (code) => resolve({ status: code, errors: text }));
        });
      assert.equal(status, 7, errors);
      assert.match(errors, /http-backend/);
    } finally {
      parent.kill('SIGKILL');
      world.repo.dispose();
    }
  });
});
