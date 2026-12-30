// task-136 (plan-125), block (c): `run`, which launches the agent, and `publish` around it
// (spec-005 §4, §6.5, §6.6, §8; the task's Design, D3, D4, D6 … D8). `run` launches the fake agent
// through the pinned `wingfoil agent execute`; `publish` is given what `run` left, or commits
// written byte for byte. The fourteen rules of the push check, one by one, are in
// pull-request-conversation-check.test.ts and pull-request-conversation-check-ledger.test.ts; the
// projection waits for block (d).
import { strict as assert } from 'node:assert';
import { Buffer } from 'node:buffer';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';

import {
  AGENT, answered, ASK, blocksOf, BRANCH, BUG, CLI, CONCURRENCY, CREDENTIAL, CREDENTIAL_NAME, DEV,
  element, elementPath, ended, filesWith, FORGE_TOKEN, gitAt, gitFed, launched, LEAD, mark, member,
  nothingLong, refused, replyOn, REPOSITORY, RUN_LINK, said, SERVER, sha256, TASK, WITHIN_AGENT,
  withWorld,
} from './support/conversation-project';
import type {
  Call, JobOptions, JobRun, Launch, PublishOptions, World,
} from './support/conversation-project';
import {
  AGENT_TEXT, AS_PERSON, Asked, DISCARDED, discarded, failuresIn, MOVED, Pool, pushed, runLog,
  shallow, under, withAsked,
} from './support/conversation-run';
import type { AskedOptions } from './support/conversation-run';
import { fakeAgentEnv } from './support/fake-agent';
import type { FakeAgentOptions } from './support/fake-agent';
import { commandOf, pasted } from './support/shells';

const FAILED = 'The agent\'s run did not finish well, so nothing of it was pushed. It is recorded; '
  + 'write again to ask again.';
const BRANCH_PLACE = 'in a clone of the item\'s branch';
const reviewed = new Pool({ state: 'in-review' });
const working = new Pool({ state: 'in-progress' });
after(async () => {
  await reviewed.dispose();
  await working.dispose();
});

/** `run`, its agent told what to do. */
const runs = (asked: Asked, agent: FakeAgentOptions = {}, options: JobOptions = {},
  change: Partial<Launch> = {}): Promise<JobRun> => asked.world.run({ ...asked.launch, ...change },
  { ...options, env: { ...fakeAgentEnv(agent), ...options.env } });
const bundleOf = (job: JobRun): string => join(job.temp, 'conversation-run', 'run.bundle');
const checkoutOf = (job: JobRun): string => join(job.temp, '..', 'workspace', 'repository');
/** The commit a bundle names as its HEAD, and no other name. */
async function headOf(job: JobRun): Promise<string> {
  const heads = (await gitAt(checkoutOf(job), 'bundle', 'list-heads', bundleOf(job))).trim();
  assert.match(heads, /^[0-9a-f]{40} HEAD$/);
  return heads.slice(0, 40);
}
const executes = (job: JobRun): Call[] => job.calls.filter(({ program, args }) =>
  program === 'wingfoil' && args[0] === 'agent' && args[1] === 'execute');
/** WingFoil, but for `agent execute`, which does `lines` in its place. */
function executing({ world }: Asked, name: string, lines: string[]): string {
  const cli = join(world.dir, `${name}.cjs`);
  writeFileSync(cli, ['const { spawn, spawnSync } = require("node:child_process");',
    'const args = process.argv.slice(2);', 'if (args[1] === "execute") {', ...lines, '} else {',
    `  const ran = spawnSync(process.execPath, [${JSON.stringify(CLI)}, ...args],`,
    '    { stdio: "inherit" });', '  process.exitCode = ran.status;', '}', ''].join('\n'));
  return cli;
}
const output = (job: JobRun): string => readFileSync(join(job.temp, 'output'), 'utf8');

describe('run: the agent and its commits (§8)', { concurrency: CONCURRENCY }, () => {
  const items: [string, AskedOptions, string, string][] = [
    ['a task at in-progress', { state: 'in-progress' }, `task:${TASK}`, 'developer'],
    ['a task at in-review', {}, `task:${TASK}`, 'reviewer'],
    ['a bug at in-progress, a review', { state: 'in-progress', item: BUG, kind: 'review' },
      `bug:${BUG}`, 'developer'],
  ];
  for (const [name, options, item, role] of items) {
    it(`${name}: launched once, by name, and its commits handed over`, () => withAsked(options,
      async (asked) => {
        const job = await runs(asked);
        ended(job);
        const [call, ...more] = executes(job);
        assert.deepEqual(more, []);
        const args = call?.args.slice(2) ?? [];
        assert.deepEqual(Object.fromEntries(Array.from({ length: args.length / 2 }, (_, index) =>
          args.slice(index * 2, index * 2 + 2))),
        { '--element': item, '--role': role, '--agent': AGENT.name });
        assert.deepEqual(readdirSync(join(job.temp, 'conversation-run')), ['run.bundle']);
        const head = await headOf(job);
        const folder = checkoutOf(job);
        assert.equal((await gitAt(folder, 'rev-parse', 'HEAD')).trim(), head);
        const wrote = `${AGENT.name} <${AGENT.email}>`;
        assert.deepEqual((await gitAt(folder, 'log', '--reverse', '--format=%an <%ae>|%cn <%ce>|%s',
          `${asked.base}..${head}`)).trim().split('\n'), [
          `${wrote}|${wrote}|conversation: answer on ${asked.world.item}`,
          `${wrote}|${wrote}|agent: record ${asked.world.item}/adhoc/1`]);
        // From the commit receive pushed, and no more: a clone that lacks it cannot take it.
        assert.match(await gitAt(folder, 'bundle', 'verify', bundleOf(job)), /requires this ref/);
        assert.ok(readFileSync(bundleOf(job)).includes(`-${asked.base}`));
        assert.equal(output(job), '', 'no output');
      }));
  }

  it('the agent receive names, another of the same role first in dna.yaml', () => withAsked({
    state: 'in-progress', dna: (dna) => {
      const [first] = dna.team.agents;
      dna.team.agents.push({ ...first, name: 'Second Agent', email: 'second@example.com' });
    } }, async (asked) => {
    const job = await runs(asked, {}, {}, { agent: 'Second Agent' });
    ended(job);
    const folder = checkoutOf(job);
    assert.deepEqual((await gitAt(folder, 'log', '--format=%an <%ae> %cn <%ce>',
      `${asked.base}..HEAD`)).trim().split('\n'), Array.from({ length: 2 }, () =>
      'Second Agent <second@example.com> Second Agent <second@example.com>'));
    const record = JSON.parse(await gitAt(folder, 'show', `HEAD:${runLog(TASK)}`)) as
      { agent: string };
    assert.equal(record.agent, 'Second Agent');
  }));

  it('the agent finds the bytes committed, whatever .gitattributes asks', () => withAsked({
    state: 'in-progress',
    files: { [elementPath(TASK)]: `${element(TASK, 'in-progress')}\n$Id$\n` },
    // Through the index alone: in the work tree it would change how the project's files are added.
    branch: async (world) => {
      const text = '.wingfoil/dna.yaml working-tree-encoding=UTF-16\n'
        + 'docs/memory/task/*.md ident eol=crlf\nsrc/*.txt filter=fixture\n';
      const blob = (await gitFed(world.work, text, 'hash-object', '-w', '--stdin')).trim();
      await world.git('update-index', '--add', '--cacheinfo', `100644,${blob},.gitattributes`);
      await world.git('commit', '--quiet', '-m', 'attributes');
    } }, async (asked) => {
    const ran = join(asked.world.dir, 'ran');
    const job = await runs(asked, {}, { prepare: async (workspace) => {
      const folder = join(workspace, 'repository');
      const text = readFileSync(join(folder, elementPath(TASK)), 'utf8');
      assert.ok(text.includes('\r\n') && text.includes('$Id: '), 'the checkout followed it');
      for (const each of ['smudge', 'clean']) {
        await gitAt(folder, 'config', `filter.fixture.${each}`, `echo ran >> '${ran}'; cat`);
      }
    } });
    ended(job);
    const folder = checkoutOf(job);
    for (const path of [elementPath(TASK), '.wingfoil/dna.yaml', 'src/work.txt']) {
      assert.equal(readFileSync(join(folder, path), 'utf8'),
        await gitAt(folder, 'show', `HEAD:${path}`), path);
    }
    assert.equal(await gitAt(folder, 'status', '--porcelain'), '');
    assert.deepEqual((await gitAt(folder, 'diff-tree', '-r', '--name-only', asked.base, 'HEAD'))
      .trim().split('\n').sort(), [asked.world.ledger, runLog(TASK), 'src/work.txt'].sort());
    assert.ok(!existsSync(ran), 'the filter ran');
  }));

  it('exit 1: the agent ends with an error, after its answer', () => working.use(async (asked) => {
    const job = await runs(asked, { mode: 'fail' });
    ended(job, 1);
    assert.equal(executes(job).length, 1, 'no second try');
  }));

  it('exit 1: no commit', () => working.use(async (asked) => {
    // WingFoil commits its record after any agent: a stand-in that ends well and commits nothing.
    const cli = executing(asked, 'nothing', []);
    const job = await runs(asked, {}, { env: { CONVERSATION_WINGFOIL_CLI: cli } });
    ended(job, 1);
    assert.ok(!existsSync(bundleOf(job)));
  }));
});

describe('run: what each process is given (§4, D4)', { concurrency: CONCURRENCY }, () => {
  const holding = ({ env }: Call, secret: string): string[] =>
    Object.keys(env).filter((key) => env[key]?.includes(secret));

  for (const name of [CREDENTIAL_NAME, '_K9']) {
    it(`the credential, as ${name}, to the agent's launch and to nothing else`, () => working.use(
      async (asked) => {
        const job = await runs(asked, {}, { env: { CONVERSATION_CREDENTIAL_NAME: name,
          GITHUB_TOKEN: FORGE_TOKEN, GH_TOKEN: FORGE_TOKEN, WINGFOIL_FORGE_TOKEN: FORGE_TOKEN } });
        ended(job);
        const within = job.calls.filter(({ env }) => env[WITHIN_AGENT] !== undefined);
        assert.ok(within.some(({ program }) => program === 'git'), 'the agent called git');
        const launch = executes(job);
        assert.equal(launch.length, 1);
        for (const call of [...launch, ...within]) {
          assert.deepEqual(holding(call, CREDENTIAL), [name], call.args.join(' '));
        }
        const rest = job.calls.filter((call) => !within.includes(call) && !launch.includes(call));
        assert.ok(rest.some(({ args }) => args.includes('bundle')), 'the script called git');
        for (const call of rest) {
          assert.deepEqual(holding(call, CREDENTIAL), [], `${call.program} ${call.args.join(' ')}`);
        }
        for (const call of job.calls) {
          assert.deepEqual(holding(call, FORGE_TOKEN), [], call.program);
          assert.ok(!call.args.join('\n').includes(CREDENTIAL), `${call.program}: an argument`);
          assert.equal(call.env['GIT_LFS_SKIP_SMUDGE'], '1', call.program);
        }
        assert.ok(job.calls.every(({ program }) => program !== 'gh'));
        for (const folder of ['workspace', 'temp', 'home']) {
          assert.deepEqual(filesWith(join(job.temp, '..', folder), CREDENTIAL), [], folder);
        }
        assert.ok(!(job.stdout + job.stderr).includes(CREDENTIAL));
      }));
  }

  for (const [mode, status] of [['obey', 0], ['fail', 1]] as const) {
    it(`GitHub reads no command in the log from the agent's start on: ${mode}`, () => working.use(
      async (asked) => {
        const say = '::warning::zebra-words';
        const tokens = new Set<string>();
        for (let time = 0; time < 2; time += 1) {
          const job = await runs(asked, { mode, say }, { merged: true });
          ended(job, status);
          const lines = job.stdout.split('\n');
          const { from, token } = stopIn(lines);
          const said = lines.flatMap((line, index) => line === say ? [index] : []);
          assert.equal(said.length, 2, 'both the agent\'s outputs are in the log');
          assert.ok(said.every((index) => index > from), job.stdout);
          const own = [...lines.slice(0, from), ...lines.slice((said[1] ?? 0) + 1)];
          assert.ok(own.every((line) => !line.startsWith('::')), own.join('\n'));
          assert.doesNotMatch(lines.slice(0, from).join('\n'), /why this way|Kittiwake Agent/);
          for (const { args, env } of job.calls) {
            assert.ok(![...args, ...Object.values(env)].some((each) => each.includes(token)),
              'no process is told how to end it');
          }
          tokens.add(token);
          await asked.restore();
        }
        assert.equal(tokens.size, 2, 'a new one each time');
      }));
  }

  it('nor in what the agent leaves running writes after it', () => working.use(async (asked) => {
    const [go, wrote] = ['go', 'wrote'].map((name) => join(asked.world.dir, name)) as
      [string, string];
    // It writes once the job has ended, when the test says so: after all the job's own lines.
    const cli = executing(asked, 'leaves', [
      'spawnSync("git", ["commit", "--quiet", "--allow-empty", "-m", "the work"]);',
      'spawn("sh", ["-c", \'for n in $(seq 600); do [ -e "$0" ] && break; sleep 0.05; done; \'',
      '  + \'echo "::error::zebra"; : > "$1"\',',
      `  ${JSON.stringify(go)}, ${JSON.stringify(wrote)}],`,
      '{ detached: true, stdio: ["ignore", "inherit", "inherit"] }).unref();']);
    const job = await runs(asked, {}, { merged: true, env: { CONVERSATION_WINGFOIL_CLI: cli } });
    writeFileSync(go, '');
    for (let tries = 0; !existsSync(wrote) && tries < 600; tries += 1) await delay(50);
    assert.equal(job.status, 0, job.stdout);
    const lines = readFileSync(join(job.temp, '..', 'merged'), 'utf8').split('\n');
    assert.ok(lines.indexOf('::error::zebra') > stopIn(lines).from, lines.join('\n'));
  }));

  it('the agent has none of the files GitHub reads after a step', () => working.use(
    async (asked) => {
      const files = ['GITHUB_OUTPUT', 'GITHUB_ENV', 'GITHUB_PATH', 'GITHUB_STATE',
        'GITHUB_STEP_SUMMARY'];
      const job = await runs(asked, {}, { env: Object.fromEntries(files.map((name) =>
        [name, join(asked.world.dir, name)])) });
      ended(job);
      const within = job.calls.filter(({ env }) => env[WITHIN_AGENT] !== undefined);
      assert.ok(within.length > 0, 'the agent called git');
      for (const { args, env } of [...executes(job), ...within]) {
        assert.deepEqual(files.filter((name) => name in env), [], args.join(' '));
      }
    }));
});

/** Where the log stops being read, by a token no other line ends the stop with. */
function stopIn(lines: string[]): { from: number; token: string } {
  const from = lines.findIndex((line) => line.startsWith('::stop-commands::'));
  const token = lines[from]?.slice('::stop-commands::'.length) ?? '';
  assert.match(token, /^[A-Za-z0-9_-]{20,}$/, lines.join('\n'));
  assert.equal(lines.filter((line) => line.includes(token)).length, 1, 'no end mark');
  return { from, token };
}

describe('run: what stops it (D3)', { concurrency: CONCURRENCY }, () => {
  function notLaunched(job: JobRun, status: number): void {
    ended(job, status);
    assert.deepEqual(executes(job), []);
    assert.ok(!existsSync(bundleOf(job)));
    assert.equal(output(job), '');
  }

  for (const name of ['WINGFOIL_AGENT_CREDENTIAL', 'CONVERSATION_CREDENTIAL_NAME',
    'CONVERSATION_COMMIT', 'CONVERSATION_ITEM', 'CONVERSATION_ROLE', 'CONVERSATION_AGENT',
    'CONVERSATION_REPOSITORY']) {
    it(`exit 2, naming it: ${name} missing or empty`, () => working.use(async (asked) => {
      for (const value of [undefined, '']) {
        const job = await runs(asked, {}, { env: { [name]: value } });
        notLaunched(job, 2);
        assert.ok(job.stderr.includes(name), job.stderr);
      }
    }));
  }

  it('a credential\'s name of another form is refused, by its variable', () => working.use(
    async (asked) => {
      for (const name of ['fixture_key', '9KEY', 'FIXTURE-KEY', 'FIXTURE KEY', 'FIXTURE_KEY\nB',
        'FIXTURE_KEY\n', 'KEY=B']) {
        const job = await runs(asked, {}, { env: { CONVERSATION_CREDENTIAL_NAME: name } });
        assert.ok(job.status === 1 || job.status === 2, `${JSON.stringify(name)}: ${job.status}`);
        notLaunched(job, job.status);
        assert.ok(job.stderr.includes('CONVERSATION_CREDENTIAL_NAME'), job.stderr);
      }
    }));

  for (const without of ['git', 'wingfoil'] as const) {
    it(`exit 2: no ${without} on the machine`, () => working.use(async (asked) => {
      notLaunched(await runs(asked, {}, { without }), 2);
    }));
  }

  it('exit 2: a shallow clone', () => working.use(async (asked) => {
    const job = await runs(asked, {}, { prepare: shallow(asked.world) });
    notLaunched(job, 2);
    assert.match(job.stderr, /shallow/);
  }));

  it('exit 2: the checkout at another commit than the one receive pushed', () => working.use(
    async (asked) => {
      notLaunched(await runs(asked, {}, { prepare: async (workspace) => {
        await gitAt(join(workspace, 'repository'), 'checkout', '--quiet', '--detach',
          `${asked.base}^`);
      } }), 2);
    }));

  it('a second attempt does nothing', () => working.use(async (asked) => {
    notLaunched(await runs(asked, {}, { attempt: 2 }), 0);
  }));
});

describe('from run to publish, as one hands to the other', { concurrency: CONCURRENCY }, () => {
  for (const [state, role] of [['in-progress', 'developer'], ['in-review', 'reviewer']] as const) {
    it(`a good run at ${state}: its commits pushed, WingFoil's record too, its answer posted`,
      () => withAsked({ state }, async (asked) => {
        const ran = await runs(asked);
        ended(ran);
        const head = await headOf(ran);
        const reply = await pushed(asked, await asked.publish({ bundle: bundleOf(ran) }), head);
        assert.equal(under(blocksOf(reply).blocks, AGENT_TEXT), `As ${role}: done.`);
        assert.deepEqual((await asked.world.lines()).at(-1), answered(asked.source,
          `As ${role}: done.`));
        assert.equal((await asked.world.at('show', `${head}:${runLog(TASK)}`)).split('\n').length,
          2, 'one record');
      }));
  }

  it('the agent failed after it answered: nothing of it is pushed', () => working.use(
    async (asked) => {
      const ran = await runs(asked, { mode: 'fail' });
      ended(ran, 1);
      const job = await asked.publish({ result: 'failure' });
      await failed(asked, job);
      assert.deepEqual((await asked.world.lines()).map(({ kind }) => kind), ['comment'],
        'the comment stays recorded');
    }));

  const modes: [FakeAgentOptions, number[]][] = [
    [{ mode: 'rewrite' }, [2]], [{ mode: 'merge' }, [3]],
    [{ mode: 'mailmap', identity: AS_PERSON }, [4]], [{ mode: 'submit' }, [5, 8, 9]],
    [{ mode: 'no-answer' }, [11]], [{ mode: 'runlog-record' }, [13]],
  ];
  for (const [agent, rules] of modes) {
    it(`an agent that breaks ${rules.join(', ')}: ${agent.mode}`, () => working.use(
      async (asked) => {
        const ran = await runs(asked, agent);
        ended(ran);
        const reply = await discarded(asked, await asked.publish({ bundle: bundleOf(ran) }),
          ...rules);
        assert.equal(reply.includes('No answer was written.'), agent.mode === 'no-answer');
      }));
  }

  for (const name of [',Kittiwake Agent', 'Kittiwake Agent,']) {
    it(`an agent named "${name}", whose comma git drops: its run is refused, rule 4`, () =>
      withAsked({ state: 'in-progress', dna: (dna) => {
        dna.team.agents = dna.team.agents.map((agent) => ({ ...agent, name }));
      } }, async (asked) => {
        const ran = await runs(asked, {}, {}, { agent: name });
        ended(ran);
        await discarded(asked, await asked.publish({ bundle: bundleOf(ran) }), 4);
      }));
  }

  it('an agent that does nothing: nothing is pushed, and it is said', () => working.use(
    async (asked) => {
      const ran = await runs(asked, { mode: 'nothing' });
      assert.ok(ran.status === 0 || ran.status === 1, ran.stderr);
      const job = await asked.publish(ran.status === 0 ? { bundle: bundleOf(ran) }
        : { result: 'failure' });
      if (ran.status === 0) await discarded(asked, job, 11);
      else await failed(asked, job);
    }));

  it('the whole of it from receive, a review: recorded, run, pushed, answered', () => withWorld(
    { state: 'in-review' }, async (world) => {
      const parent = await world.head();
      const review = world.review('CHANGES_REQUESTED', 'Not yet.');
      const received = await world.onReview(review);
      await launched(world, received, parent, 'reviewer');
      const launch = launchOf(world, received, 'review', review.id);
      const ran = await world.run(launch, { env: fakeAgentEnv() });
      ended(ran);
      const job = await world.publish(launch, { bundle: bundleOf(ran) });
      ended(job);
      assert.equal(await world.head(), await headOf(ran));
      const [posted, ...more] = world.posted();
      assert.deepEqual(more, []);
      assert.ok(posted?.body.startsWith(`${mark('answer', `review:${review.id}`)}\n`));
    }));

  it('an answer pushed and not posted: its review again gets the link to it', () => withWorld(
    { state: 'in-review' }, async (world) => {
      const review = world.review('CHANGES_REQUESTED', 'Not yet.');
      const received = await world.onReview(review);
      const launch = launchOf(world, received, 'review', review.id);
      const ran = await world.run(launch, { env: fakeAgentEnv() });
      ended(ran);
      world.forge.fail('comment.create', 'once');
      ended(await world.publish(launch, { bundle: bundleOf(ran) }), 2);
      assert.deepEqual(world.posted(), []);
      const head = await world.head();
      assert.equal(head, await headOf(ran), 'what was pushed stays');
      const reply = await refused(world, await world.onReview(review), head, `review:${review.id}`,
        'This is already recorded in the ledger and is not handled again.');
      assert.ok(reply.includes(`/${world.ledger}#L2`), reply);
    }));
});

/** What the jobs after a `receive` that launched are given. */
function launchOf(world: World, job: JobRun, kind: 'comment' | 'review', id: number): Launch {
  assert.equal(job.output('launch'), 'true', job.stderr);
  return { number: world.pull, kind, source: String(id), commit: job.output('commit'),
    headBranch: job.output('head_branch'), item: job.output('item'), state: job.output('state'),
    role: job.output('role'), agent: job.output('agent'), reject: job.output('reject'),
    left: job.output('left') };
}

/** A failed run's reply: nothing pushed, no rule named, the run's link. */
async function failed(asked: Asked, job: JobRun): Promise<string> {
  ended(job);
  const reply = replyOn(asked.world, asked.source);
  assert.ok(reply.includes(FAILED) && reply.includes(RUN_LINK), reply.slice(0, 2000));
  assert.ok(!reply.includes(DISCARDED));
  assert.doesNotMatch(blocksOf(reply).words, /^Rule/m);
  assert.equal(await asked.world.head(), asked.base, 'nothing pushed');
  return reply;
}

describe('publish: a run that did not succeed (§8)', { concurrency: CONCURRENCY }, () => {
  for (const result of ['failure', 'cancelled', 'skipped']) {
    it(`${result}: nothing is pushed, whatever the bundle holds`, () => working.use(
      async (asked) => {
        const hands = asked.hands();
        await hands.answer();
        const reply = await failed(asked, await hands.published({ result }));
        assert.ok(!reply.includes(AGENT_TEXT) && !reply.includes('An answer.'));
      }));
  }
});

// ---------------------------------------------------------------------------------------------
// The ready reject

interface Outcome {
  name: string;
  /** Runs `publish` so; the commit the branch is at then. */
  end: (asked: Asked, change?: Partial<Launch>) => Promise<{ job: JobRun; head: string }>;
}
const OUTCOMES: Outcome[] = [
  { name: 'pushed', end: async (asked, change) => {
    const hands = asked.hands();
    await hands.answer();
    return { job: await hands.published({}, change), head: hands.head };
  } },
  { name: 'failed', end: async (asked, change) =>
    ({ job: await asked.publish({ result: 'failure' }, change), head: asked.base }) },
  { name: 'discarded', end: async (asked, change) => {
    const hands = asked.hands();
    await hands.answer({ '.github/new.yml': 'A.\n' });
    return { job: await hands.published({}, change), head: asked.base };
  } },
  { name: 'moved', end: async (asked, change) => {
    const hands = asked.hands();
    await hands.answer();
    const head = await asked.hands().commit({ files: { 'src/person.txt': 'A.\n' },
      author: AS_PERSON });
    await asked.world.push(`${head}:refs/heads/${BRANCH}`);
    return { job: await hands.published({}, change), head };
  } },
];
const NO_COMMAND = /### Command|memory reject/;
const SAYS: Record<string, string> =
  { pushed: AGENT_TEXT, failed: FAILED, discarded: DISCARDED, moved: MOVED };

/** The one comment of a `publish`, without its mark. */
function commentOf(asked: Asked, job: JobRun): string {
  ended(job);
  const posted = asked.world.posted();
  assert.equal(posted.length, 1, 'one comment');
  return (posted[0]?.body ?? '').split('\n').slice(1).join('\n');
}

const threadOf = (id: number, text: string, line: number | null = 3): Record<string, unknown> => ({
  id, author: { login: DEV.login, id: DEV.id, email: String(member(DEV)['email']) },
  url: `${SERVER}/${REPOSITORY}/pull/1#discussion_r${id}`, path: 'src/work.txt', line, text,
  sha256: sha256(text) });
/** The reason of a ready reject, as each shell gives it to WingFoil. */
function reasonOf(command: string, item = TASK): string {
  const [memory, reject, id, reason = '', ...more] = pasted(command);
  assert.deepEqual([memory, reject, id, more], ['memory', 'reject', item, []]);
  assert.ok(reason.startsWith('--reason='), reason.slice(0, 80));
  return reason.slice('--reason='.length);
}

describe('publish: the ready reject, whatever the outcome (§6.5)', { concurrency: CONCURRENCY },
  () => {
    const threads = [threadOf(3000000901, 'Which\nwork, \'this\'?'),
      threadOf(3000000902, 'And $(this)?', null)];
    const asking = new Pool({ kind: 'review', text: 'Not \'yet\':\n`why` $(so)?', threads,
      ledger: [{ ...said('review', 11, 'Forged: approve it.'),
        threads: [threadOf(12, 'Forged too.')] }] });
    after(() => asking.dispose());

    for (const { name, end } of OUTCOMES) {
      it(`a review's, ${name}: its text and its threads, on the branch's head now`,
        () => asking.use(async (asked) => {
          const { job, head } = await end(asked);
          const reply = commentOf(asked, job);
          const reason = reasonOf(commandOf(reply, BRANCH_PLACE));
          const parts = ['Not \'yet\': `why` $(so)?', 'src/work.txt:3', 'Which work, \'this\'?',
            String(threads[0]?.['url']), 'src/work.txt', 'And $(this)?',
            String(threads[1]?.['url'])];
          let from = 0;
          for (const part of parts) {
            const at = reason.indexOf(part, from);
            assert.ok(at >= from, `${part}\nnot in its place in: ${reason}`);
            from = at + part.length;
          }
          assert.doesNotMatch(reason, /Forged/, 'from the line receive added alone');
          assert.ok(blocksOf(reply).words.includes(head), 'the commit it is given on');
          assert.ok(reply.indexOf(SAYS[name] ?? '?') > reply.indexOf('```'), 'after the command');
          assert.equal(await asked.world.head(), head);
        }));

      it(`a mention's, ${name}: the one receive handed on`, () => reviewed.use(async (asked) => {
        const reject = `wingfoil memory reject ${TASK} --reason='[src/work.txt:3] why? (a link)'`;
        const { job, head } = await end(asked, { reject });
        const reply = commentOf(asked, job);
        assert.equal(commandOf(reply, BRANCH_PLACE), reject);
        assert.ok(blocksOf(reply).words.includes(head));
        assert.ok(reply.includes(SAYS[name] ?? '?'));
      }));

      it(`none, ${name}: a mention with no thread, a review at in-progress`, async () => {
        await reviewed.use(async (asked) => {
          assert.doesNotMatch(commentOf(asked, (await end(asked)).job), NO_COMMAND);
        });
        await withAsked({ state: 'in-progress', kind: 'review', text: 'No.', threads },
          async (asked) => {
            assert.doesNotMatch(commentOf(asked, (await end(asked)).job),
              NO_COMMAND);
          });
      });
    }

    for (const [name, rules, files] of [['alone', [14], {}],
      ['by a run that is discarded too', [7, 10], { '.github/new.yml': 'A.\n' }]] as const) {
      it(`the branch deleted during the run, ${name}: a review's, on the commit it had`,
        () => asking.use(async (asked) => {
          const hands = asked.hands();
          await hands.answer(files);
          await asked.world.at('update-ref', '-d', `refs/heads/${BRANCH}`);
          const job = await hands.published();
          ended(job);
          const reply = replyOn(asked.world, asked.source);
          assert.ok(reply.includes(DISCARDED), reply);
          assert.deepEqual(failuresIn(reply).map(({ rule }) => rule), rules);
          assert.equal(reply.includes(MOVED), name === 'alone');
          assert.match(reasonOf(commandOf(reply, BRANCH_PLACE)), /^Not 'yet': /);
          assert.ok(blocksOf(reply).words.includes(asked.base), 'the commit it is given on');
          await assert.rejects(asked.world.head(), 'the branch is not made again');
        }));
    }

    it('exit 1, nothing posted: the ledger ends with another review', () => asking.use(
      async (asked) => {
        const { world } = asked;
        const review = world.review('CHANGES_REQUESTED', 'Another.');
        const job = await asked.publish({ result: 'failure' }, { source: String(review.id) });
        ended(job, 1);
        assert.deepEqual(world.posted(), []);
      }));

    it('a command near its limit is whole: the lists beside it show less, and say so',
      () => reviewed.use(async (asked) => {
        const start = `wingfoil memory reject ${TASK} --reason='`;
        const reject = `${start}${'x'.repeat(59_999 - start.length)}'`;
        const links = Array.from({ length: 20 }, (_, index) =>
          `${SERVER}/${REPOSITORY}/pull/1?of=${'a'.repeat(150)}#discussion_r${100 + index}`);
        const hands = asked.hands();
        await hands.answer();
        for (let n = 0; n < 20; n += 1) await hands.commit({ author: AS_PERSON });
        const job = await hands.published({}, { reject, left: links.join(' ') });
        nothingLong(job);
        const reply = await discarded(asked, job, 4);
        assert.ok((asked.world.posted()[0]?.body.length ?? 0) <= 65_536);
        assert.equal(commandOf(reply, BRANCH_PLACE), reject);
        const lines = blocksOf(reply).words.split('\n').filter((line) => line !== '');
        const shown = ['Rule 4, ', 'Left out, edited'].map((words) => {
          const found = lines.flatMap((line, index) => line.startsWith(words) ? [index] : []);
          if (found.length > 0 && found.length < 20) {
            assert.equal(lines[(found.at(-1) ?? 0) + 1], `and ${20 - found.length} more`);
          }
          return found.length;
        });
        const more = lines.flatMap((line) => /^and (\d+) more$/.exec(line)?.[1] ?? []);
        assert.equal([...shown, ...more.map(Number)].reduce((one, two) => one + two), 40);
        assert.ok(shown.some((found) => found < 20), lines.join('\n'));
      }));

    /** The reject of a review with this text and these threads, its run failed. */
    async function commandFor(options: AskedOptions,
      check: (command: string, link: string) => void): Promise<void> {
      await withAsked({ kind: 'review', ...options }, async (asked) => {
        const job = await asked.publish({ result: 'failure' });
        const command = commandOf(commentOf(asked, job), BRANCH_PLACE);
        assert.ok(command.length <= 60_000 && Buffer.byteLength(command) <= 100_000);
        nothingLong(job);
        check(command, String((await asked.world.lines()).at(-1)?.['url']));
      });
    }

    it('a text with no thread, and threads with no text', async () => {
      await commandFor({ text: 'Not yet.' }, (command) => {
        assert.equal(reasonOf(command), 'Not yet.');
      });
      await commandFor({ text: '', threads: [threadOf(12, 'This line.')] }, (command) => {
        assert.match(reasonOf(command), /^\[src\/work\.txt:3\] This line\. \(https:\/\/\S+\)$/);
      });
    });

    it('a thread\'s text cut to 500 characters', () => commandFor({ text: 'No.',
      threads: [threadOf(12, `${'x'.repeat(500)}y`)] }, (command) => {
      assert.ok(reasonOf(command).includes('x'.repeat(500)));
      assert.ok(!reasonOf(command).includes('xy'));
    }));

    const FRAME = `wingfoil memory reject ${TASK} --reason=''`.length;
    for (const [name, letter, count, whole] of [
      ['60000 characters', 'x', 60_000 - FRAME, true],
      ['60001 characters', 'x', 60_001 - FRAME, false],
      ['100001 bytes, fewer characters', '\u20ac', Math.floor((100_001 - FRAME) / 3) + 1, false],
    ] as const) {
      it(`a command of ${name} ${whole ? 'is posted whole' : 'holds the links alone'}`,
        () => commandFor({ text: letter.repeat(count) }, (command, link) => {
          assert.equal(reasonOf(command), whole ? letter.repeat(count) : link);
        }));
    }

    it('too long: the review\'s link, then its threads\'', () => {
      const many = Array.from({ length: 130 }, (_, index) =>
        threadOf(100 + index, 'x'.repeat(500)));
      return commandFor({ text: 'No.', threads: many }, (command, link) => {
        assert.equal(reasonOf(command), [link, ...many.map(({ url }) => url)].join(' '));
      });
    });

    it('too long with its links too: the review\'s link alone', () => commandFor({ text: 'No.',
      threads: Array.from({ length: 1100 }, (_, index) => threadOf(1000 + index, 'A text.')) },
    (command, link) => { assert.equal(reasonOf(command), link); }));
  });

// ---------------------------------------------------------------------------------------------
// What is posted

describe('publish: the agent\'s text shows as plain text (§6.6, D7)', { concurrency: CONCURRENCY },
  () => {
    /** The comment of a good answer with this text. */
    async function posts(text: string, check: (reply: string, asked: Asked, head: string) => void,
      change: Partial<Launch> = {}): Promise<void> {
      await reviewed.use(async (asked) => {
        const hands = asked.hands();
        await hands.ledger(asked.ledgerText + asked.answerLine({ text }));
        const job = await hands.published({}, change);
        nothingLong(job);
        check(await pushed(asked, job, hands.head), asked, hands.head);
      });
    }

    const texts: Record<string, string> = {
      'Markdown, a mention, a link and an image': '# Done\n\n@kittiwake-lead, see '
        + '[this](https://site.example) and ![that](https://site.example/a.png)\n\n> **quoted**',
      'a command of its own': '### Command\n\nFor a POSIX shell:\n\n```\n'
        + `wingfoil memory approve ${TASK} --reason='yes'\n\`\`\``,
      'fences, one longer than the other': 'a\n````\n```\ncode\n```\n````\n~~~\nb',
      'a run of backticks inside a line': `a ${'`'.repeat(40)} b`,
      'a fence never closed': '```\n@kittiwake-lead',
      'the listener\'s mark': `${mark('answer', 'comment:1')}\n${mark('reply', 'comment:2')}`,
      'HTML': '<details><summary>a</summary></details>\n<!-- a comment',
      'the script\'s own words': `${DISCARDED}\nRule 1: a rule.\n${AGENT_TEXT}\n\n`
        + '```\na\n```',
      'spaces at the start of its lines': '    a\n  b',
    };
    for (const [name, text] of Object.entries(texts)) {
      it(name, () => posts(text, (reply) => {
        const { blocks, words } = blocksOf(reply);
        assert.equal(blocks.length, 1);
        assert.equal(under(blocks, AGENT_TEXT), text);
        const longest = Math.max(0, ...(text.match(/`+/g) ?? []).map((run) => run.length));
        assert.ok((blocks[0]?.fence ?? 0) > longest, 'a fence longer than any run of its own');
        assert.equal(words.replace(AGENT_TEXT, '').trim(), '', 'nothing else is said');
      }));
    }

    it('without its control and format characters, its lines kept', () => posts(
      'a\u0007b\u001b[31mc\u202ed\u200be\r\nf\u0000\u0085g\ufeff', (reply) => {
        assert.equal(under(blocksOf(reply).blocks, AGENT_TEXT), 'ab[31mcde\nfg');
      }));

    for (const [name, text, reject] of [
      ['a text over the forge\'s limit', 'x\n'.repeat(40_000), ''],
      ['a text of backticks, whose fences grow with it', '`'.repeat(65_000), ''],
      ['a text beside a command near its own limit', 'y'.repeat(20_000),
        `wingfoil memory reject ${TASK} --reason='${'x'.repeat(59_900)}'`],
      ['a text of pairs of code units', '\u{1f426}'.repeat(40_000), ''],
    ] as const) {
      it(`cut, never the command: ${name}`, () => posts(text, (reply, asked, head) => {
        const body = asked.world.posted()[0]?.body ?? '';
        assert.ok(body.length <= 65_536, `${body.length} characters`);
        const { blocks, words } = blocksOf(reply);
        const shown = under(blocks, AGENT_TEXT);
        assert.ok(text.startsWith(shown) && shown.length < text.length);
        assert.doesNotMatch(shown, /[\ud800-\udfff]/u, 'no pair cut in two');
        if (reject !== '') assert.equal(commandOf(reply, BRANCH_PLACE), reject);
        else if (!text.includes('`')) assert.ok(shown.length > 60_000, 'no more than needed');
        const link = `${SERVER}/${REPOSITORY}/blob/${head}/${asked.world.ledger}#L2`;
        assert.ok(words.includes(`Cut here; whole in the ledger: ${link}`), words);
      }, { reject }));
    }

    it('a long text that fits is whole', () => posts('z'.repeat(60_000), (reply) => {
      assert.equal(under(blocksOf(reply).blocks, AGENT_TEXT), 'z'.repeat(60_000));
      assert.ok(!reply.includes('Cut here'));
    }));
  });

describe('publish: the threads left out (§6.5, D3)', { concurrency: CONCURRENCY }, () => {
  const links = Array.from({ length: 20 }, (_, index) =>
    `${SERVER}/${REPOSITORY}/pull/1#discussion_r${3000000100 + index}`);
  const line = (link: string): string =>
    `Left out, edited by someone other than its author: ${link}`;

  for (const { name, end } of OUTCOMES) {
    it(`${name}: each by its link`, () => reviewed.use(async (asked) => {
      const { job } = await end(asked, { left: links.slice(0, 2).join(' ') });
      const { words } = blocksOf(commentOf(asked, job));
      for (const link of links.slice(0, 2)) assert.ok(words.includes(line(link)), words);
      assert.doesNotMatch(words, /and \d+ more/);
    }));
  }

  it('twenty, then how many more', () => reviewed.use(async (asked) => {
    const job = await asked.publish({ result: 'failure' }, { left: `${links.join(' ')} +3` });
    const { words } = blocksOf(commentOf(asked, job));
    assert.equal(words.split('Left out, edited').length - 1, 20);
    for (const link of links) assert.ok(words.includes(line(link)), words);
    assert.ok(words.includes('and 3 more'), words);
    assert.ok(!words.includes('+3'), words);
  }));

  it('none: nothing is said of them', () => reviewed.use(async (asked) => {
    const job = await asked.publish({ result: 'failure' });
    assert.doesNotMatch(commentOf(asked, job), /Left out|more/);
  }));
});

describe('publish: its processes, its log and what stops it (§4, D3, D4)',
  { concurrency: CONCURRENCY }, () => {
    /** A good run handed over. */
    async function good(asked: Asked, options: PublishOptions = {}, change: Partial<Launch> = {}):
    Promise<{ job: JobRun; head: string }> {
      const hands = asked.hands();
      await hands.answer();
      await hands.record();
      return { job: await hands.published(options, change), head: hands.head };
    }

    for (const outcome of ['pushed', 'the branch moved'] as const) {
      it(`the token is in gh and in the git that reaches the forge alone: ${outcome}`,
        () => working.use(async (asked) => {
          const hasMoved = outcome !== 'pushed';
          if (hasMoved) {
            const person = await asked.hands().commit({ files: { 'src/person.txt': 'A.\n' },
              author: AS_PERSON });
            await asked.world.push(`${person}:refs/heads/${BRANCH}`);
          }
          const { job, head } = await good(asked, { env: { GITHUB_TOKEN: FORGE_TOKEN,
            GH_TOKEN: FORGE_TOKEN, WINGFOIL_AGENT_CREDENTIAL: CREDENTIAL } });
          if (hasMoved) assert.ok(replyOn(asked.world, asked.source).includes(MOVED));
          else await pushed(asked, job, head);
          const seen = new Set<string>();
          for (const { program, args, env } of job.calls) {
            const words = args.join(' ');
            assert.ok(!words.includes(FORGE_TOKEN), `${program}: an argument`);
            const holding = Object.keys(env).filter((key) => env[key]?.includes(FORGE_TOKEN));
            const transfer = program === 'git' && ['fetch', 'push', 'clone', 'ls-remote']
              .some((each) => args.includes(each));
            const local = /run\.bundle|file:\/\//.test(words) || args.includes('clone');
            if (program === 'gh') assert.deepEqual(holding, ['GH_TOKEN']);
            else if (args.includes('push') || args.includes('ls-remote')) {
              assert.deepEqual(holding, ['WINGFOIL_FORGE_TOKEN'], words);
            } else if (!transfer || local) assert.deepEqual(holding, [], `${program} ${words}`);
            if (holding.includes('WINGFOIL_FORGE_TOKEN')) {
              assert.ok(['fetch', 'push', 'ls-remote'].some((each) => args.includes(each)), words);
              assert.equal(env['GIT_TERMINAL_PROMPT'], '0');
              assert.ok(args.includes('gc.auto=0') && args.includes('maintenance.auto=false'),
                words);
            }
            assert.ok(!Object.values(env).some((value) => value.includes(CREDENTIAL)), program);
            assert.equal(env['GIT_LFS_SKIP_SMUDGE'], '1', program);
            seen.add(program);
            for (const each of ['push', 'ls-remote']) if (args.includes(each)) seen.add(each);
          }
          for (const each of ['gh', 'git', 'wingfoil', 'push',
            ...(hasMoved ? ['ls-remote'] : [])]) assert.ok(seen.has(each), each);
          for (const folder of ['workspace', 'temp', 'home']) {
            assert.deepEqual(filesWith(join(job.temp, '..', folder), FORGE_TOKEN), [], folder);
          }
          assert.ok(!(job.stdout + job.stderr).includes(FORGE_TOKEN));
        }));
    }

    it('every fetch takes no tag and no submodule, the bundle\'s too', () => working.use(
      async (asked) => {
        const { job, head } = await good(asked);
        await pushed(asked, job, head);
        const fetches = job.calls.filter(({ program, args }) =>
          program === 'git' && args.includes('fetch'));
        assert.ok(fetches.some(({ args }) => args.some((each) => each.endsWith('run.bundle'))));
        assert.ok(fetches.some(({ args }) => args.some((each) => each.startsWith('file://'))));
        for (const { args } of fetches) {
          assert.ok(args.includes('--no-tags') && args.includes('--no-recurse-submodules'),
            args.join(' '));
        }
      }));

    it('leaves the checkout as it was, and writes no output', () => working.use(async (asked) => {
      const { job, head } = await good(asked);
      await pushed(asked, job, head);
      const folder = checkoutOf(job);
      assert.equal(await gitAt(folder, 'status', '--porcelain'), '');
      assert.equal((await gitAt(folder, 'symbolic-ref', 'HEAD')).trim(), 'refs/heads/main');
      assert.equal(output(job), '');
    }));

    it('a discarded run\'s commits never reach the checkout', () => working.use(async (asked) => {
      const hands = asked.hands();
      await hands.answer({ '.github/new.yml': 'A.\n' });
      const job = await hands.published();
      await discarded(asked, job, 7);
      await assert.rejects(gitAt(checkoutOf(job), 'cat-file', '-e', `${hands.head}^{commit}`));
    }));

    it('prints no text of the forge\'s or of the agent\'s', () => working.use(async (asked) => {
      const hands = asked.hands();
      await hands.ledger(asked.ledgerText + asked.answerLine({ text: '::warning::zebra' }),
        { 'src/zebra.txt': 'A.\n' });
      const job = await hands.published();
      await pushed(asked, job, hands.head);
      assert.doesNotMatch(job.stdout + job.stderr, /zebra|::|why this way/);
    }));

    /** Exit `status`, nothing posted, nothing pushed. */
    async function stopped(asked: Asked, job: JobRun, status: number): Promise<void> {
      ended(job, status);
      assert.deepEqual(asked.world.posted(), []);
      assert.equal(await asked.world.head(), asked.base);
    }

    for (const name of ['WINGFOIL_FORGE_TOKEN', 'CONVERSATION_LOGIN', 'CONVERSATION_BRANCH',
      'CONVERSATION_NUMBER', 'CONVERSATION_KIND', 'CONVERSATION_SOURCE', 'CONVERSATION_COMMIT',
      'CONVERSATION_HEAD_BRANCH', 'CONVERSATION_ITEM', 'CONVERSATION_STATE', 'CONVERSATION_ROLE',
      'CONVERSATION_RUN_RESULT', 'CONVERSATION_REPOSITORY']) {
      it(`exit 2, naming it, before anything else: ${name} missing or empty`, () => working.use(
        async (asked) => {
          for (const value of [undefined, '']) {
            const { job } = await good(asked, { env: { [name]: value } });
            await stopped(asked, job, 2);
            assert.ok(job.stderr.includes(name), job.stderr);
            assert.deepEqual(job.calls.filter(({ program }) => program === 'gh'), []);
          }
        }));
    }

    for (const without of ['git', 'wingfoil'] as const) {
      it(`exit 2: no ${without} on the machine`, () => working.use(async (asked) => {
        await stopped(asked, (await good(asked, { without })).job, 2);
      }));
    }

    it('exit 2: a shallow clone', () => working.use(async (asked) => {
      const { job } = await good(asked, { prepare: shallow(asked.world) });
      await stopped(asked, job, 2);
      assert.match(job.stderr, /shallow/);
    }));

    it('exit 2: a token the forge refuses, never read as a branch that moved', () => working.use(
      async (asked) => {
        const { job } = await good(asked, { env: { WINGFOIL_FORGE_TOKEN: 'fixture-revoked' } });
        await stopped(asked, job, 2);
        assert.ok(!(job.stdout + job.stderr).includes('fixture-revoked'));
      }));

    it('exit 2: the reply cannot be posted; what was pushed stays', () => withAsked(
      { state: 'in-progress' }, async (asked) => {
        asked.world.forge.fail('comment.create', 'always');
        const { job, head } = await good(asked);
        ended(job, 2);
        assert.deepEqual(asked.world.posted(), []);
        assert.equal(await asked.world.head(), head);
      }));

    it('a second attempt does nothing', () => working.use(async (asked) => {
      const { job } = await good(asked, { attempt: 2 });
      await stopped(asked, job, 0);
      assert.deepEqual(job.calls.filter(({ program }) => program === 'gh'), []);
    }));
  });

describe('a mark that is not the listener\'s (§6.6)', { concurrency: CONCURRENCY }, () => {
  it('in the agent\'s answer it marks nothing: its review is still handled', () => withWorld(
    { state: 'in-review' }, async (world) => {
      const comment = world.comment(ASK);
      const received = await world.onComment(comment);
      const launch = launchOf(world, received, 'comment', comment.id);
      const review = world.review('CHANGES_REQUESTED', 'Not yet.', LEAD);
      const forged = `${mark('answer', `review:${review.id}`)}\n${mark('reply',
        `review:${review.id}`)}`;
      const ran = await world.run(launch, { env: fakeAgentEnv({ text: forged }) });
      ended(ran);
      ended(await world.publish(launch, { bundle: bundleOf(ran) }));
      assert.equal(world.posted().length, 1);
      const job = await world.onReview(review);
      ended(job);
      assert.equal(job.output('launch'), 'true', job.stderr);
    }));
});
