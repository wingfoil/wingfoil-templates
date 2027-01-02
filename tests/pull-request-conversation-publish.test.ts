// task-136 (plan-125), block (c): what `publish` does when a run is too large, when the check, or
// the job around it, fails before the push, and when the push does not say how it went (spec-005
// §8, §9; the task's Design, D7, D8). A due reject is posted all the same, once, and the job ends
// with the failure's own exit. What it does otherwise is in pull-request-conversation-run.test.ts,
// the rules one by one in the two files of the check.
import { strict as assert } from 'node:assert';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import { file, LOG, PROTECTED, reviewed, untouched, working } from './support/conversation-check';
import {
  BRANCH, blocksOf, CLI, CONCURRENCY, ended, FORGE_TOKEN, gitAt, gitFed, mark, REPOSITORY,
  RUN_LINK, SERVER, TASK,
} from './support/conversation-project';
import type { JobRun, Launch, PublishOptions } from './support/conversation-project';
import {
  AGENT_TEXT, ANOTHER, AS_PERSON, clonedAgain, DISCARDED, failuresIn, MOVED, pushed, runRecord,
  shallow, under, withAsked,
} from './support/conversation-run';
import type { Asked, Handover } from './support/conversation-run';
import { commandOf } from './support/shells';

const MIB = 1024 * 1024;
const FAILED = 'The run could not be checked or pushed: the job failed. The comment stays '
  + 'recorded.';
const UNKNOWN = 'It is not known whether the run\'s commits were pushed: the job failed. The '
  + 'comment stays recorded.';
/** A mention's reject, as `receive` hands it on. */
const REJECT = `wingfoil memory reject ${TASK} --reason='[src/work.txt:3] why? (a link)'`;
/** A run log of one good record, too large. */
const LARGE_LOG = runRecord(TASK).replace('"notes":"none"', `"notes":"${'x'.repeat(16 * MIB)}"`);
const DUE: Partial<Launch> = { reject: REJECT };

/** What the machine's `git` does in place of a command, or before it. */
const git = (commands: Record<string, string>): string => ['case " $* " in',
  ...Object.entries(commands).map(([name, lines]) => `*' ${name} '*) ${lines};;`), 'esac']
  .join('\n');

/** The one comment posted, a reply unless `kind` says otherwise, with the reject on `at`. */
function dueReply(asked: Asked, at: string, reject = REJECT): string {
  const posted = asked.world.posted();
  assert.equal(posted.length, 1, 'one comment');
  const [first, ...rest] = (posted[0]?.body ?? '').split('\n');
  assert.equal(first, mark('reply', asked.source));
  const reply = rest.join('\n');
  assert.equal(commandOf(reply, 'in a clone of the item\'s branch'), reject);
  assert.ok(blocksOf(reply).words.includes(at), `not on ${at}: ${reply}`);
  return reply;
}

/** `publish` failed with `status`, and posted the reject on `at`, `sentence` and the run's link. */
function failed(asked: Asked, job: JobRun, status: number, at: string,
  { sentence = FAILED, reject = REJECT } = {}): string {
  ended(job, status);
  const reply = dueReply(asked, at, reject);
  const places = [reject, sentence, RUN_LINK].map((each) => reply.indexOf(each));
  assert.ok(!places.includes(-1), reply);
  assert.deepEqual([...places].sort((one, two) => one - two), places, 'in their order');
  assert.ok(!reply.includes(DISCARDED) && !reply.includes(AGENT_TEXT), reply);
  return reply;
}

describe('rule 1: the limits of a run (D8)', { concurrency: CONCURRENCY }, () => {
  /**
   * Discarded for rule 1 alone, in seconds, by `line`, which names the last commit `make` makes;
   * the due reject posted with it. When it is `followed`, a good commit comes after that one.
   */
  function past(name: string, make: (hands: Handover) => Promise<unknown>, line: string,
    followed = false): void {
    it(`refused: ${name}`, () => reviewed.use(async (asked) => {
      const hands = asked.hands();
      await make(hands);
      const { head } = hands;
      if (followed) {
        await hands.commit({ tree: (await gitAt(asked.world.work, 'rev-parse',
          `${hands.commits[0]}^{tree}`)).trim() });
      }
      const bundle = await hands.bundle();
      const start = performance.now();
      const job = await asked.publish({ bundle }, DUE);
      const seconds = (performance.now() - start) / 1000;
      ended(job);
      const reply = dueReply(asked, asked.base);
      assert.ok(reply.includes(DISCARDED), reply);
      const found = line.replace('<commit>', head);
      assert.ok(blocksOf(reply).words.split('\n').includes(found), reply);
      assert.deepEqual(failuresIn(reply).map(({ rule }) => rule), [1]);
      assert.equal(await asked.world.head(), asked.base);
      assert.ok(seconds < 60, `${seconds.toFixed(1)} s`);
    }));
  }
  function within(name: string, make: (hands: Handover) => Promise<unknown>): void {
    it(`passes: ${name}`, () => working.use(async (asked) => {
      const hands = asked.hands();
      await make(hands);
      await pushed(asked, await hands.published(), hands.head);
    }));
  }
  const FILES = 'Rule 1, <commit>: it holds too many files.';
  const TEXT = 'Rule 1, <commit>: it holds a text too large to read.';

  const commits = (count: number, author?: string) => async (hands: Handover): Promise<void> => {
    await hands.answer();
    const tree = await treeOf(hands);
    for (let n = 1; n < count; n += 1) {
      await hands.commit({ tree, ...(author === undefined ? {} : { author }) });
    }
  };
  within('100 commits', commits(100));
  past('101 commits, before another rule reads them', commits(101, AS_PERSON),
    'Rule 1: the run handed over more than 100 commits.');

  /**
   * A commit with a folder of `each` folders, of as many in turn, the same at each of three levels:
   * four objects, and `each` to the third entries. The last level holds a file, or a folder of
   * nothing, so many times. Another's commit, so that no reader without the limits checks it out.
   */
  const repeated = (each: number, long: number, last: 'file' | 'folder') =>
    async (hands: Handover): Promise<void> => {
      await hands.answer();
      const { work } = hands.asked.world;
      const type = last === 'file' ? 'blob' : 'tree';
      let id = (await gitFed(work, '', 'hash-object', '-w', '-t', type, '--stdin')).trim();
      for (let level = 0; level < 3; level += 1) {
        const mode = level === 0 && last === 'file' ? '100644 blob' : '040000 tree';
        id = (await gitFed(work, Array.from({ length: each }, (_, index) =>
          `${mode} ${id}\t${index.toString(36).padStart(long, 'n')}\n`).join(''), 'mktree')).trim();
      }
      const root = await gitAt(work, 'ls-tree', `${hands.head}^{tree}`);
      const tree = (await gitFed(work, `${root}040000 tree ${id}\tmany\n`, 'mktree')).trim();
      await hands.commit({ tree, author: AS_PERSON });
    };
  past('the names of its files over 64 MiB', repeated(50, 230, 'file'), FILES);
  past('the names of folders that hold no file over 64 MiB', repeated(100, 40, 'folder'), FILES);
  past('names under 64 MiB, what git says of their change over it', repeated(90, 2, 'file'), FILES);

  /** A commit whose object is of `size` bytes, by its message. */
  const sized = (size: number) => async (hands: Handover): Promise<void> => {
    await hands.answer();
    const { work } = hands.asked.world;
    const empty = await hands.asked.hands().commit({ message: '' });
    const around = Number(await gitAt(work, 'cat-file', '-s', empty));
    await hands.commit({ message: 'a'.repeat(size - around) });
    assert.equal(Number(await gitAt(work, 'cat-file', '-s', hands.head)), size);
  };
  within('a commit\'s object of 1 MiB', sized(MIB));
  past('a commit\'s object a byte over 1 MiB', sized(MIB + 1), TEXT);

  past('a commit\'s object too large, a good commit after it', sized(MIB + 1), TEXT, true);
  past('names over 64 MiB, a good commit after them', repeated(100, 40, 'folder'), FILES, true);

  const answerOf = (size: number) => async (hands: Handover): Promise<void> => {
    const { ledgerText, answerLine } = { ledgerText: hands.asked.ledgerText,
      answerLine: (text: string) => hands.asked.answerLine({ text }) };
    await hands.ledger(ledgerText + answerLine(
      'x'.repeat(size - Buffer.byteLength(ledgerText + answerLine('')))));
  };
  within('a ledger of 16 MiB', answerOf(16 * MIB));
  past('a ledger a byte over 16 MiB', answerOf(16 * MIB + 1), TEXT);
  past('a run log over 16 MiB', async (hands) => {
    await hands.answer();
    await hands.commit(file(LOG, LARGE_LOG));
  }, TEXT);

  it('refused: an element over 16 MiB, at in-progress', () => working.use(async (asked) => {
    const hands = asked.hands();
    await hands.answer();
    await hands.commit(file(ANOTHER.path, `${ANOTHER.text}${'x'.repeat(16 * MIB)}\n`));
    const job = await hands.published();
    ended(job);
    const body = asked.world.posted()[0]?.body ?? '';
    assert.ok(body.split('\n').includes(TEXT.replace('<commit>', hands.head)), body);
    assert.deepEqual(failuresIn(body).map(({ rule }) => rule), [1]);
    assert.equal(await asked.world.head(), asked.base);
  }));
  within('another file of 17 MiB, which no rule reads', async (hands) => {
    await hands.answer({ 'src/large.txt': 'x'.repeat(17 * MIB) });
  });
});

// ---------------------------------------------------------------------------------------------

async function treeOf(hands: Handover): Promise<string> {
  return (await gitAt(hands.asked.world.work, 'rev-parse', `${hands.head}^{tree}`)).trim();
}

/** A good run handed over, by a member's mention with a reject due, or with none. */
async function good(asked: Asked, options: PublishOptions, change: Partial<Launch> = {}):
Promise<{ job: JobRun; head: string }> {
  const hands = asked.hands();
  await hands.answer();
  return { job: await hands.published(options, change), head: hands.head };
}

describe('the check in a process of its own (D8)', { concurrency: CONCURRENCY }, () => {
  /** The processes whose ids are in `path`, once each has had the time to end. */
  async function left(path: string): Promise<number[]> {
    const ids = readFileSync(path, 'utf8').split('\n').filter(Boolean).map(Number);
    assert.ok(ids.length > 0);
    const isAlive = (id: number): boolean => {
      try {
        return !/^\d+ \(.*\) Z/.test(readFileSync(`/proc/${id}/stat`, 'utf8'));
      } catch {
        return false;
      }
    };
    for (let tries = 0; tries < 60 && ids.some(isAlive); tries += 1) {
      await new Promise((resolve) => { setTimeout(resolve, 50); });
    }
    return ids.filter(isAlive);
  }
  const HANGS = 90;

  for (const program of ['git', 'wingfoil'] as const) {
    /** The check's time is over while `program` runs, which writes its id and does not end. */
    const late = async (asked: Asked, change: Partial<Launch>): Promise<JobRun> => {
      const ids = join(asked.world.dir, `hangs-${program}`);
      const cli = join(asked.world.dir, 'hangs.cjs');
      writeFileSync(cli, ['const args = process.argv.slice(2);',
        'const { existsSync } = require("node:fs");',
        // Once, in the check: the projection asks for the same after it.
        `if (args[0] === "memory" && !existsSync(${JSON.stringify(ids)})) {`,
        `  require("node:fs").appendFileSync(${JSON.stringify(ids)}, process.pid + "\\n");`,
        `  setTimeout(() => undefined, ${HANGS * 1000});`, '} else {',
        '  const { spawnSync } = require("node:child_process");',
        `  process.exitCode = spawnSync(process.execPath, [${JSON.stringify(CLI)}, ...args],`,
        '    { stdio: "inherit" }).status;', '}', ''].join('\n'));
      const start = performance.now();
      const { job } = await good(asked, {
        env: { CONVERSATION_CHECK_SECONDS: program === 'git' ? '2' : '8',
          ...(program === 'git' ? {} : { CONVERSATION_WINGFOIL_CLI: cli }) },
        ...(program === 'git' ? { git: git({ clone: `echo $$ >> '${ids}'; exec sleep ${HANGS}` }) }
          : {}) }, change);
      const seconds = (performance.now() - start) / 1000;
      assert.ok(seconds < HANGS - 5, `${seconds.toFixed(1)} s`);
      assert.deepEqual(await left(ids), [], 'still running');
      return job;
    };
    it(`its time over while ${program} runs, a reject due: posted, exit 2, nothing left running`,
      () => reviewed.use(async (asked) => {
        failed(asked, await late(asked, DUE), 2, asked.base);
        assert.equal(await asked.world.head(), asked.base);
      }));
    it(`its time over while ${program} runs, no reject due: exit 2, nothing posted`,
      () => working.use(async (asked) => { await untouched(asked, await late(asked, {}), 2); }));
  }

  it('does not end itself: killed at its time, a reject due posted, exit 2', () => reviewed.use(
    async (asked) => {
      const ids = join(asked.world.dir, 'hangs-itself');
      // Read by each Node.js before its script: the check's alone stops there, whatever asks it to.
      const first = join(asked.world.dir, 'hangs-itself.cjs');
      writeFileSync(first, [
        'if (/conversation\\.mjs$/.test(process.argv[1]) && process.argv[2] === "check") {',
        `  require("node:fs").writeFileSync(${JSON.stringify(ids)}, process.pid + "\\n");`,
        '  process.on("SIGTERM", () => undefined);',
        `  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ${HANGS * 1000});`,
        '}', ''].join('\n'));
      const start = performance.now();
      const { job } = await good(asked, { env: { CONVERSATION_CHECK_SECONDS: '2',
        NODE_OPTIONS: `--require=${first}` } }, DUE);
      const seconds = (performance.now() - start) / 1000;
      assert.ok(seconds < HANGS - 5, `${seconds.toFixed(1)} s`);
      failed(asked, job, 2, asked.base);
      assert.deepEqual(await left(ids), [], 'still running');
      assert.equal(await asked.world.head(), asked.base);
    }));

  it('git ended by a signal is a failure, never a rule that passes: exit 2, nothing pushed', () =>
    working.use(async (asked) => {
      const { job } = await good(asked,
        { git: git({ 'merge-base --is-ancestor': 'kill -KILL $$' }) });
      assert.ok(job.calls.some(({ args }) => args.includes('--is-ancestor')), 'it was asked');
      await untouched(asked, job, 2);
    }));

  /** `git clone` ends the process that asked for it, when that is the check's own. */
  const ENDED = git({ clone: 'if tr \'\\0\' \' \' < /proc/$PPID/cmdline | grep -q \' check $\'; '
    + 'then kill -KILL $PPID; exit 1; fi' });
  it('ended from outside, a reject due: posted, exit 2', () => reviewed.use(async (asked) => {
    failed(asked, (await good(asked, { git: ENDED }, DUE)).job, 2, asked.base);
    assert.equal(await asked.world.head(), asked.base);
  }));
  it('ended from outside, no reject due: exit 2, nothing posted', () => working.use(
    async (asked) => { await untouched(asked, (await good(asked, { git: ENDED })).job, 2); }));

  it('has not the forge\'s token, nor has what it starts', () => working.use(async (asked) => {
    const seen = join(asked.world.dir, 'seen');
    mkdirSync(seen);
    // Of each git: its parent's command, then its parent's environment and its own.
    const { job, head } = await good(asked, { git: 'tr \'\\0\' \' \' < /proc/$PPID/cmdline > '
      + `'${seen}'/$$; { echo; tr '\\0' '\\n' < /proc/$PPID/environ; env; } >> '${seen}'/$$` });
    await pushed(asked, job, head);
    const calls = readdirSync(seen).map((name) => readFileSync(join(seen, name), 'utf8'));
    const check = calls.filter((text) => / check $/.test(text.split('\n')[0] ?? ''));
    assert.ok(check.length > 0, 'the check has a process of its own');
    for (const text of check) assert.ok(!text.includes(FORGE_TOKEN), text.split('\n')[0]);
    assert.ok(calls.some((text) => text.includes(FORGE_TOKEN)), 'the push has it');
  }));
});

describe('a failure before the push (§8, D8)', { concurrency: CONCURRENCY }, () => {
  for (const [name, records] of [['unreadable', 'not JSON\n'],
    ['over 16 MiB', LARGE_LOG]] as const) {
    it(`run logs ${name} before the run, a review: its reject posted, exit 1`, () => withAsked(
      { kind: 'review', text: 'Not yet.', records }, async (asked) => {
        const { job } = await good(asked, {});
        failed(asked, job, 1, asked.base,
          { reject: `wingfoil memory reject ${TASK} --reason='Not yet.'` });
        assert.equal(await asked.world.head(), asked.base);
      }));
  }

  const refusedPush = (change: Partial<Launch>, body: (asked: Asked, job: JobRun) =>
  Promise<void> | void) => (): Promise<void> => withAsked({}, async (asked) => {
    asked.world.declinePushes();
    await body(asked, (await good(asked, {}, change)).job);
  });
  it('a push the forge refuses, a reject due: posted, exit 2', refusedPush(DUE,
    async (asked, job) => {
      failed(asked, job, 2, asked.base);
      assert.equal(await asked.world.head(), asked.base);
    }));
  it('a push the forge refuses, no reject due: exit 2, nothing posted', refusedPush({},
    (asked, job) => untouched(asked, job, 2)));

  /** The branch taken back, the run's start no longer in the checkout nor given by the forge. */
  async function lost(asked: Asked, change: Partial<Launch>): Promise<{ job: JobRun;
    back: string }> {
    const back = (await asked.world.at('rev-parse', `${asked.base}^`)).trim();
    await asked.world.at('update-ref', `refs/heads/${BRANCH}`, back);
    const { job } = await good(asked,
      { prepare: clonedAgain(asked), git: git({ fetch: 'exit 128' }) }, change);
    return { job, back };
  }
  it('the run\'s start cannot be fetched, a mention\'s reject: posted, exit 2', () => reviewed.use(
    async (asked) => {
      const { job, back } = await lost(asked, DUE);
      failed(asked, job, 2, back);
    }));
  for (const [name, options] of [['a mention with none', {}],
    ['a review, whose reject is in the ledger it cannot read', { kind: 'review' }]] as const) {
    it(`the run's start cannot be fetched, ${name}: exit 2, nothing posted`, () => withAsked(
      options, async (asked) => {
        ended((await lost(asked, {})).job, 2);
        assert.deepEqual(asked.world.posted(), []);
      }));
  }

  it('no wingfoil on the machine, a reject due: posted, exit 2', () => reviewed.use(
    async (asked) => {
      failed(asked, (await good(asked, { without: 'wingfoil' }, DUE)).job, 2, asked.base);
    }));
  it('a shallow clone, a mention\'s reject: posted, exit 2', () => reviewed.use(async (asked) => {
    const { job } = await good(asked, { prepare: shallow(asked.world) }, DUE);
    failed(asked, job, 2, asked.base);
  }));

  it('the threads left out are named after the run\'s link', () => reviewed.use(async (asked) => {
    const link = `${SERVER}/${REPOSITORY}/pull/1#discussion_r3000000100`;
    const { job } = await good(asked, { without: 'wingfoil' }, { ...DUE, left: `${link} +2` });
    const reply = failed(asked, job, 2, asked.base);
    const line = `Left out, edited by someone other than its author: ${link}`;
    assert.ok(reply.indexOf(line) > reply.indexOf(RUN_LINK), reply);
    assert.ok(blocksOf(reply).words.includes('and 2 more'), reply);
  }));

  it('the item\'s branch cannot be read then either: the reject names the run\'s start', () =>
    reviewed.use(async (asked) => {
      const { job } = await good(asked, { without: 'wingfoil', git: NO_BRANCH }, DUE);
      failed(asked, job, 2, asked.base);
    }));
});

/** The forge gives no branch: nothing but the bundle and the clones beside it is fetched. */
const NO_BRANCH = ['case " $* " in', '*\' ls-remote \'*) exit 128;;',
  '*\' fetch \'*run.bundle*|*\' fetch \'*file://*) ;;', '*\' fetch \'*) exit 128;;', 'esac']
  .join('\n');

describe('a push whose answer is lost (D8)', { concurrency: CONCURRENCY }, () => {
  /** The forge takes the push and its answer never comes; then `more`. */
  const lostPush = (more = ''): string => `"$real" "$@" > /dev/null 2>&1; ${more} exit 1`;
  /** A person's push of `commit` just after it. */
  const person = (asked: Asked, commit: string): string => `"$real" -C '${asked.world.work}' push `
    + `--quiet --force origin ${commit}:refs/heads/${BRANCH} > /dev/null 2>&1;`;

  /** The run's answer, once, with the reject on `head`, where the branch is. */
  async function isAnswered(asked: Asked, job: JobRun, head: string): Promise<void> {
    const reply = await pushed(asked, job, head);
    assert.equal(commandOf(reply, 'in a clone of the item\'s branch'), REJECT);
    const { blocks, words } = blocksOf(reply);
    assert.ok(words.includes(head), words);
    assert.equal(under(blocks, AGENT_TEXT), 'An answer.');
  }

  it('the branch is at the run\'s last commit: pushed, exit 0', () => reviewed.use(
    async (asked) => {
      const { job, head } = await good(asked, { git: git({ push: lostPush() }) }, DUE);
      await isAnswered(asked, job, head);
    }));

  it('the branch is at a person\'s commit on top of it: pushed, exit 0', () => reviewed.use(
    async (asked) => {
      const hands = asked.hands();
      await hands.answer();
      const after = asked.hands();
      after.head = hands.head;
      const head = await after.commit({ ...file('src/person.txt'), author: AS_PERSON });
      const job = await hands.published(
        { git: git({ push: lostPush(person(asked, head)) }) }, DUE);
      await isAnswered(asked, job, head);
    }));

  it('the branch is at a commit without it: rule 14', () => reviewed.use(async (asked) => {
    const hands = asked.hands();
    await hands.answer();
    const head = await asked.hands().commit({ ...file('src/person.txt'), author: AS_PERSON });
    const job = await hands.published({ git: git({ push: lostPush(person(asked, head)) }) }, DUE);
    ended(job);
    assert.equal(await asked.world.head(), head);
    const reply = dueReply(asked, head);
    assert.ok(reply.split('\n').includes(MOVED), reply);
  }));

  it('the branch cannot be read: not known, a reject due posted on the run\'s start, exit 2', () =>
    reviewed.use(async (asked) => {
      const { job, head } = await good(asked,
        { git: `${git({ push: lostPush() })}\n${NO_BRANCH}` }, DUE);
      failed(asked, job, 2, asked.base, { sentence: UNKNOWN });
      assert.equal(await asked.world.head(), head, 'what was pushed stays');
    }));

  it('the branch is elsewhere and cannot be fetched: not known, a reject due posted, exit 2', () =>
    reviewed.use(async (asked) => {
      const hands = asked.hands();
      await hands.answer();
      const after = asked.hands();
      after.head = hands.head;
      const head = await after.commit({ ...file('src/person.txt'), author: AS_PERSON });
      const job = await hands.published({ git: `${git({ push: lostPush(person(asked, head)) })}\n${
        NO_BRANCH.replace('*\' ls-remote \'*) exit 128;;', '')}` }, DUE);
      // The branch's commit is known, what it descends from is not: either may be named.
      const reply = asked.world.posted()[0]?.body ?? '';
      failed(asked, job, 2, reply.includes(head) ? head : asked.base, { sentence: UNKNOWN });
    }));

  it('the branch cannot be read, no reject due: exit 2, nothing posted', () => working.use(
    async (asked) => {
      const { job } = await good(asked, { git: `${git({ push: lostPush() })}\n${NO_BRANCH}` });
      ended(job, 2);
      assert.deepEqual(asked.world.posted(), []);
    }));
});

describe('a run not pushed, and a branch that cannot be read (D8)', { concurrency: CONCURRENCY },
  () => {
    it('a run that failed: its reply posted, the reject on the run\'s start, exit 2', () =>
      reviewed.use(async (asked) => {
        const job = await asked.publish({ result: 'failure', git: NO_BRANCH }, DUE);
        // The projection cannot be read without the branch: the reply stays, the job fails (D9).
        ended(job, 2);
        const reply = dueReply(asked, asked.base);
        assert.ok(reply.includes('The agent\'s run did not finish well'), reply);
      }));

    it('a run discarded: its reply posted, the reject on the run\'s start, exit 2', () =>
      reviewed.use(async (asked) => {
        const hands = asked.hands();
        await hands.answer({ [PROTECTED]: 'A.\n' });
        const job = await hands.published({ git: NO_BRANCH }, DUE);
        ended(job, 2);
        const reply = dueReply(asked, asked.base);
        assert.ok(reply.includes(DISCARDED), reply);
        assert.deepEqual(failuresIn(reply).map(({ rule }) => rule), [7, 10]);
      }));
  });
