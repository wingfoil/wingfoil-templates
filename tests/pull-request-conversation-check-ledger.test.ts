// task-136 (plan-125), block (c): the push check, rules 10 to 14 of spec-005 §9, on the item's
// ledger, its run log and its branch, and the reply of a discarded run (the task's Design, D7, D8).
// The cases are made as in pull-request-conversation-check.test.ts, which holds rules 1 to 9.
import { strict as assert } from 'node:assert';
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';

import {
  ELEMENT, file, LEDGER, ledgerCase, LOG, passes, PROTECTED, refuses, reviewed, untouched, working,
} from './support/conversation-check';
import {
  blocksOf, BRANCH, CLI, CONCURRENCY, element, ended, gitAt, jsonl, ledgerPath, OTHER, replyOn,
  said, TASK,
} from './support/conversation-project';
import type { JobRun } from './support/conversation-project';
import {
  ANOTHER, AS_PERSON, clonedAgain, discarded, failuresIn, FROM_REPOSITORY, MOVED, Pool, pushed,
  runLog, runRecord, under, withAsked,
} from './support/conversation-run';
import type { Asked } from './support/conversation-run';

describe('rule 10: at in-review, the ledger and the run log alone', { concurrency: CONCURRENCY },
  () => {
    refuses('the work changed', 10, [file('src/work.txt')],
      { pool: reviewed, files: ['src/work.txt'] });
    refuses('another element\'s text', 10, [file(ANOTHER.path, `${ANOTHER.text}More.\n`)],
      { pool: reviewed });
    refuses('a file beside the ledger', 10, [file('docs/conversations/notes.txt')],
      { pool: reviewed });
    refuses('a file of the ledger\'s kind elsewhere', 10, [file('src/data.jsonl', '\n')],
      { pool: reviewed });
    refuses('a file changed and put back', 10, async (hands) => {
      const { world, base } = hands.asked;
      await hands.commit(file('src/work.txt'));
      await hands.commit(file('src/work.txt', await world.at('show', `${base}:src/work.txt`)));
    }, { pool: reviewed });
    passes('the answer and the run\'s record', [{ files: { [LOG]: runRecord(TASK) } }], reviewed);
    passes('the work, at in-progress', [file('src/work.txt')]);
  });

describe('rule 11: one answer, nothing else in the ledger', { concurrency: CONCURRENCY }, () => {
  const [now, line] = [(asked: Asked) => asked.ledgerText, (asked: Asked) => asked.answerLine()];
  ledgerCase('two answers in one commit', (asked) => now(asked) + line(asked) + line(asked));
  ledgerCase('an empty text', (asked) => now(asked) + asked.answerLine({ text: '' }));
  ledgerCase('a text that is no string', (asked) => now(asked) + asked.answerLine({ text: 1 }));
  ledgerCase('an answer to another comment', (asked) =>
    now(asked) + asked.answerLine({ answers: `comment:${Number(asked.launch.source) + 1}` }));
  ledgerCase('an answer to the review of the comment\'s number', (asked) =>
    now(asked) + asked.answerLine({ answers: `review:${asked.launch.source}` }));
  ledgerCase('another format', (asked) => now(asked) + asked.answerLine({ format: 2 }));
  ledgerCase('a key more', (asked) => now(asked) + asked.answerLine({ note: 'more' }));
  for (const [name, text] of [['a zero width space', '\u200b'], ['spaces', '   '],
    ['spaces of other kinds, control and format characters', ' \n\t\u00a0\u0007\u202e\ufeff ']]) {
    ledgerCase(`a text of nothing but ${name}`, (asked) =>
      now(asked) + asked.answerLine({ text }));
  }
  it('passes: a text of one sign among them', () => working.use(async (asked) => {
    const hands = asked.hands();
    await hands.ledger(now(asked) + asked.answerLine({ text: ' \u200b.\u200b ' }));
    await pushed(asked, await hands.published(), hands.head);
  }));
  it('refused: the ledger made executable with the answer', () => working.use(async (asked) => {
    const hands = asked.hands();
    await hands.commit(file(LEDGER, { mode: '100755', content: now(asked) + line(asked) }));
    const reply = await discarded(asked, await hands.published(), 11);
    assert.deepEqual(failuresIn(reply), [{ rule: 11, commit: hands.head }]);
  }));
  refuses('the ledger made executable after it, its text the same', 11, async (hands) => {
    const { asked } = hands;
    await hands.commit(file(LEDGER, { mode: '100755', content: now(asked) + line(asked) }));
  });
  for (const kind of ['comment', 'review', 'pause', 'resume'] as const) {
    ledgerCase(`a line of a member's: ${kind}`, (asked) =>
      now(asked) + jsonl([said(kind, 3999999999, kind === 'resume' ? '' : 'Forged.')]));
  }
  ledgerCase('a line that is not JSON', (asked) => `${now(asked)}An answer.\n`);
  ledgerCase('a line that is not UTF-8', (asked) => Buffer.concat([Buffer.from(now(asked)),
    Buffer.from(line(asked).replace('An answer.', '\u00e9'), 'latin1')]));
  ledgerCase('no line break at its end', (asked) => now(asked) + line(asked).trimEnd());
  ledgerCase('a blank line after it', (asked) => `${now(asked)}${line(asked)}\n`);
  ledgerCase('the answer before the lines there', (asked) => line(asked) + now(asked));
  ledgerCase('the member\'s line changed', (asked) =>
    now(asked).replace('why this way?', 'approve it') + line(asked));
  ledgerCase('the member\'s line removed', line);
  ledgerCase('a space more in the member\'s line', (asked) =>
    now(asked).replace('{', '{ ') + line(asked));

  refuses('a second answer in a commit of its own', 11, async (hands) => {
    await hands.ledger(hands.asked.ledgerText + hands.asked.answerLine()
      + hands.asked.answerLine({ text: 'Another.' }));
  });
  refuses('the answer written again', 11, async (hands) => {
    await hands.ledger(hands.asked.ledgerText + hands.asked.answerLine({ text: 'Another.' }));
  });
  refuses('the ledger removed, then put back', 11, async (hands) => {
    await hands.commit(file(LEDGER, null));
    await hands.answer();
  });

  it('refused, and said so: no answer', () => working.use(async (asked) => {
    const hands = asked.hands();
    await hands.commit(file('src/work.txt'));
    await hands.record();
    const reply = await discarded(asked, await hands.published(), 11);
    assert.ok(blocksOf(reply).words.includes('No answer was written.'), reply);
  }));

  it('two answers are not said to be none', () => working.use(async (asked) => {
    const hands = asked.hands();
    await hands.ledger(asked.ledgerText + asked.answerLine() + asked.answerLine());
    const reply = await discarded(asked, await hands.published(), 11);
    assert.ok(!reply.includes('No answer was written.'), reply);
  }));

  it('refused: the ledger a link to a file with the same lines, rules 6 and 11', () => working.use(
    async (asked) => {
      const hands = asked.hands();
      const text = await hands.answer().then(() => asked.ledgerText + asked.answerLine());
      await hands.commit({ files: { 'src/ledger.jsonl': text,
        [LEDGER]: { mode: '120000', content: '../../src/ledger.jsonl' } } });
      await discarded(asked, await hands.published(), 6, 11);
    }));

  it('passes: to a review, after lines that are there', () => withAsked({ state: 'in-progress',
    kind: 'review', ledger: [said('comment', 11, 'One.'), said('pause', 12, 'A reason.'),
      said('resume', 13, '')] }, async (asked) => {
    const hands = asked.hands();
    await hands.answer();
    await pushed(asked, await hands.published(), hands.head);
    assert.equal((await asked.world.lines()).length, 5);
  }));
});

describe('rule 12: no other item\'s ledger or run log', { concurrency: CONCURRENCY }, () => {
  refuses('another\'s ledger', 12, [file(ledgerPath(OTHER), jsonl([said('comment', 11, 'One.')]))],
    { files: [ledgerPath(OTHER)] });
  refuses('another\'s run log', 12, [file(runLog(OTHER), runRecord(OTHER))],
    { files: [runLog(OTHER)] });
  refuses('the ledger of an id that goes on with this one\'s', 12,
    [file(ledgerPath(`${TASK}-two`), '\n')]);
  refuses('a folder in the place of another\'s ledger', 12,
    [file('docs/conversations/task-999.jsonl/x')]);
  it('refused: another\'s ledger removed', () => withAsked({ state: 'in-progress',
    files: { [ledgerPath(OTHER)]: jsonl([said('comment', 11, 'One.')]) } }, async (asked) => {
    const hands = asked.hands();
    await hands.answer({ [ledgerPath(OTHER)]: null });
    await discarded(asked, await hands.published(), 12);
  }));
  passes('files of that name elsewhere', [{ files: { [`src/${OTHER}.jsonl`]: '\n' } }]);
});

describe('rule 13: the run log', { concurrency: CONCURRENCY }, () => {
  passes('the first record', [{ files: { [LOG]: runRecord(TASK) } }]);
  refuses('a line WingFoil cannot read', 13, [file(LOG, 'not JSON\n')]);
  refuses('a record of another item', 13, [file(LOG, runRecord(OTHER))]);
  refuses('two records in one commit', 13, [file(LOG, runRecord(TASK) + runRecord(TASK, 2))]);
  refuses('two records in two commits', 13, async (hands) => {
    await hands.commit(file(LOG, runRecord(TASK)));
    await hands.commit(file(LOG, runRecord(TASK) + runRecord(TASK, 2)));
  });

  const later = new Pool({ state: 'in-progress', records: runRecord(TASK) });
  after(() => later.dispose());
  const [one, two] = [runRecord(TASK), runRecord(TASK, 2)];
  passes('a record after the one there', [file(LOG, one + two)], later);
  refuses('the record there twice', 13, [file(LOG, one + one)], { pool: later });
  const changed = one.replace('"duration_ms":1', '"duration_ms":2');
  refuses('the record there changed', 13, [file(LOG, changed + two)], { pool: later });
  refuses('the record there removed', 13, [file(LOG, two)], { pool: later });
  refuses('the run log removed', 13, [file(LOG, null)], { pool: later });
  refuses('the run log removed, then put back', 13, async (hands) => {
    await hands.commit(file(LOG, null));
    await hands.commit(file(LOG, one));
  }, { pool: later });

  refuses('the run log made executable with a record', 13,
    [file(LOG, { mode: '100755', content: one + two })], { pool: later });
  refuses('the run log made executable, its text the same', 13,
    [file(LOG, { mode: '100755', content: one })], { pool: later });

  it('refused, and said so: a file whose name git cannot write', () => working.use(
    async (asked) => {
      const hands = asked.hands();
      await hands.answer();
      await hands.commit(file(`src/${'n'.repeat(300)}`));
      const reply = await discarded(asked, await hands.published(), 13);
      assert.deepEqual(failuresIn(reply), [{ rule: 13, commit: hands.head }]);
      assert.ok(blocksOf(reply).words.includes('git cannot write the run\'s files.'), reply);
    }));
  it('exit 2, no rule\'s: git can write no more files, those of the start neither', () =>
    working.use(async (asked) => {
      const hands = asked.hands();
      await hands.answer();
      const count = join(asked.world.dir, `trees-${hands.head}`);
      const job = await hands.published({ git: `case " $* " in *' worktree add '*)
  echo tree >> '${count}'
  [ "$(wc -l < '${count}')" -gt 1 ] && exit 128;;
esac` });
      assert.ok(readFileSync(count, 'utf8').split('\n').length > 2, 'a second one was asked');
      await untouched(asked, job, 2);
    }));
  passes('the longest name git can write', [file(`src/${'n'.repeat(255)}`)]);
  it('passes: a name git cannot write, no longer there at the end', () => working.use(
    async (asked) => {
      const hands = asked.hands();
      await hands.answer();
      const path = `src/${'n'.repeat(300)}`;
      await hands.commit(file(path));
      await hands.commit(file(path, null));
      await pushed(asked, await hands.published(), hands.head);
    }));

  for (const [name, path] of [['the item\'s', LOG], ['another item\'s', runLog(OTHER)]] as const) {
    it(`exit 1, nothing posted: ${name} run log unreadable before the run`, () => withAsked({
      state: 'in-progress', files: { [path]: 'not JSON\n' } }, async (asked) => {
      const hands = asked.hands();
      await hands.answer();
      ended(await hands.published(), 1);
      assert.deepEqual(asked.world.posted(), []);
      assert.equal(await asked.world.head(), asked.base);
    }));
  }

  it('is read last: with another rule broken it is not named, and WingFoil does not read H',
    () => working.use(async (asked) => {
      const hands = asked.hands();
      await hands.answer();
      await hands.commit({ files: { [LOG]: 'not JSON\n', [PROTECTED]: 'A.\n' } });
      const job = await hands.published();
      await discarded(asked, job, 7);
      assert.deepEqual(job.calls.filter(({ program, args }) =>
        program === 'wingfoil' && args.includes('list')), []);
    }));

  it('no hook runs, of the git that WingFoil calls either (a stand-in)', () => working.use(
    async (asked) => {
      const ran = join(asked.world.dir, 'hook-ran');
      const listed = join(asked.world.dir, 'listed');
      // The pinned one only reads objects as it lists: this one writes a ref first, a stand-in.
      const cli = join(asked.world.dir, 'writes-a-ref.cjs');
      writeFileSync(cli, ['const { spawnSync } = require("node:child_process");',
        'const args = process.argv.slice(2);',
        'if (args.join(" ").startsWith("agent list")) {',
        '  const git = spawnSync("git", ["update-ref", "refs/listed", "HEAD"]);',
        `  require("node:fs").writeFileSync(${JSON.stringify(listed)}, String(git.status));`, '}',
        `process.exitCode = spawnSync(process.execPath, [${JSON.stringify(CLI)}, ...args],`,
        '  { stdio: "inherit" }).status;', ''].join('\n'));
      const hands = asked.hands();
      await hands.answer();
      await hands.record();
      const job = await hands.published({ env: { CONVERSATION_WINGFOIL_CLI: cli },
        prepare: (_workspace, temp) => {
          // The machine's own hooks: every repository has them, a clone made as it checks too.
          const [home, hooks] = [join(temp, '..', 'home'), join(temp, '..', 'hooks')];
          mkdirSync(hooks);
          for (const name of ['post-checkout', 'post-index-change', 'reference-transaction',
            'pre-push']) {
            writeFileSync(join(hooks, name), `#!/bin/sh\necho ${name} >> '${ran}'\n`);
            chmodSync(join(hooks, name), 0o755);
          }
          writeFileSync(join(home, '.gitconfig'), `[core]\n\thooksPath = ${hooks}\n`);
        } });
      await pushed(asked, job, hands.head);
      assert.equal(readFileSync(listed, 'utf8'), '0', 'the stand-in wrote its ref');
      assert.ok(!existsSync(ran), existsSync(ran) ? readFileSync(ran, 'utf8') : '');
    }));

  it('WingFoil reads it at H, with agent list --past', () => working.use(async (asked) => {
    const hands = asked.hands();
    await hands.answer();
    await hands.record();
    const job = await hands.published();
    await pushed(asked, job, hands.head);
    const reads = job.calls.filter(({ program, args }) =>
      program === 'wingfoil' && args[0] === 'agent');
    assert.ok(reads.length > 0);
    for (const { args } of reads) assert.deepEqual(args.slice(0, 3), ['agent', 'list', '--past']);
  }));
});

describe('rule 14: the branch is still there', { concurrency: CONCURRENCY }, () => {
  async function moved(asked: Asked, job: JobRun, head: string): Promise<void> {
    ended(job);
    const reply = replyOn(asked.world, asked.source);
    assert.ok(reply.split('\n').includes(MOVED), reply);
    assert.deepEqual(failuresIn(reply), [{ rule: 14 }]);
    assert.equal(await asked.world.head(), head, 'the person\'s commit stays');
  }

  for (const when of ['before', 'during'] as const) {
    it(`refused: a person's commit ${when} the push, once: no second try`, () => withAsked(
      { state: 'in-progress' }, async (asked) => {
        const hands = asked.hands();
        await hands.answer();
        await asked.world.moveBranch(1, when);
        const job = await hands.published();
        const head = await asked.world.head();
        assert.equal((await asked.world.at('rev-parse', `${head}^`)).trim(), asked.base);
        await moved(asked, job, head);
        assert.equal(job.calls.filter(({ program, args }) =>
          program === 'git' && args.includes('push')).length, 1);
      }));
  }

  it('refused: a person\'s commit during the run', () => working.use(async (asked) => {
    const hands = asked.hands();
    await hands.answer();
    const person = asked.hands();
    const head = await person.commit({ ...file('src/person.txt'), author: AS_PERSON });
    await asked.world.push(`${head}:refs/heads/${BRANCH}`);
    await moved(asked, await hands.published(), head);
  }));

  it('refused: moved, and another branch whose name ends as its own still there', () => withAsked(
    { state: 'in-progress' }, async (asked) => {
      const { world } = asked;
      const hands = asked.hands();
      await hands.answer();
      const head = await asked.hands().commit({ ...file('src/person.txt'), author: AS_PERSON });
      await world.push(`${head}:refs/heads/${BRANCH}`);
      // The first of the two the forge lists for that name.
      const decoy = `refs/heads/aaa/refs/heads/${BRANCH}`;
      await world.at('update-ref', decoy, asked.base);
      assert.equal((await gitAt(world.dir, 'ls-remote', world.origin, `refs/heads/${BRANCH}`))
        .split('\n')[0], `${asked.base}\t${decoy}`);
      await moved(asked, await hands.published(), head);
    }));

  it('exit 2, nothing posted: the push refused, and the forge does not say where the branch is',
    () => withAsked({ state: 'in-progress' }, async (asked) => {
      asked.world.declinePushes();
      const hands = asked.hands();
      await hands.answer();
      const job = await hands.published({
        git: 'case " $* " in *\' ls-remote \'*) exit 128;; esac' });
      assert.ok(job.calls.some(({ args }) => args.includes('ls-remote')), 'it was asked');
      await untouched(asked, job, 2);
    }));

  it('refused: the branch taken back, the commit no longer in the checkout', () => working.use(
    async (asked) => {
      const { world } = asked;
      const hands = asked.hands();
      await hands.answer();
      const back = (await world.at('rev-parse', `${asked.base}^`)).trim();
      await world.at('update-ref', `refs/heads/${BRANCH}`, back);
      const job = await hands.published({ prepare: clonedAgain(asked) });
      await moved(asked, job, back);
    }));

  it('the push is a lease on the branch\'s full name and that commit, never a plain force',
    () => working.use(async (asked) => {
      const hands = asked.hands();
      await hands.answer();
      const job = await hands.published();
      await pushed(asked, job, hands.head);
      const pushes = job.calls.filter(({ program, args }) =>
        program === 'git' && args.includes('push'));
      assert.equal(pushes.length, 1);
      const args: string[] = pushes[0]?.args ?? [];
      assert.ok(args.includes(`--force-with-lease=refs/heads/${BRANCH}:${asked.base}`));
      assert.ok(args.includes(`${hands.head}:refs/heads/${BRANCH}`), args.join(' '));
      assert.ok(!args.some((each) => each === '--force' || each === '-f' || each.startsWith('+')));
      assert.equal((await asked.world.at('for-each-ref', '--format=%(refname)', 'refs/run',
        'refs/conversation')).trim(), '', 'no other ref is pushed');
    }));
});

describe('the reply of a discarded run (D7, D8)', { concurrency: CONCURRENCY }, () => {
  it('names every rule that failed, with its commit', () => working.use(async (asked) => {
    const hands = asked.hands();
    await hands.answer();
    const commits: [number, string][] = [
      [3, await hands.commit({ headers: ['encoding ISO-8859-1'] })],
      [4, await hands.commit({ author: AS_PERSON })],
      [5, await hands.commit({ message: 'wf(task): approve\n' })],
      [6, await hands.commit(file('src/link', { mode: '120000', content: 'work.txt' }))],
      [7, await hands.commit(file(PROTECTED))],
      [8, await hands.commit(file(ELEMENT, `${element(TASK, 'in-progress')}More.\n`))],
      [9, await hands.commit(file(ANOTHER.path, null))],
      [11, await hands.ledger(asked.ledgerText)],
      [12, await hands.commit(file(ledgerPath(OTHER), '\n'))],
    ];
    const reply = await discarded(asked, await hands.published(), ...commits.map(([rule]) => rule));
    const found = failuresIn(reply);
    for (const [rule, commit] of commits) {
      assert.ok(found.some((each) => each.rule === rule && each.commit === commit),
        `rule ${rule} at ${commit}: ${reply}`);
    }
    const listed = under(blocksOf(reply).blocks, FROM_REPOSITORY);
    for (const path of ['src/link', PROTECTED, ELEMENT, ANOTHER.path, ledgerPath(OTHER)]) {
      assert.ok(listed.includes(path), listed);
    }
  }));

  it('shows twenty rules\' lines, then how many more', () => working.use(async (asked) => {
    const hands = asked.hands();
    await hands.answer();
    for (let n = 0; n < 23; n += 1) await hands.commit({ author: AS_PERSON });
    const reply = await discarded(asked, await hands.published(), 4);
    assert.deepEqual(failuresIn(reply).map(({ commit }) => commit), hands.commits.slice(1, 21));
    assert.ok(blocksOf(reply).words.includes('and 3 more'), reply);
  }));

  it('shows twenty files, each cut to 200 characters, then how many more',
    () => working.use(async (asked) => {
      const names = Array.from({ length: 23 }, (_, index) =>
        `.github/${String(index).padStart(2, '0')}\u0007\u202e@everyone${'n'.repeat(220)}`);
      const hands = asked.hands();
      await hands.answer(Object.fromEntries(names.map((name) => [name, 'A.\n'])));
      const reply = await discarded(asked, await hands.published(), 7);
      const { blocks, words } = blocksOf(reply);
      const listed = under(blocks, FROM_REPOSITORY).split('\n');
      assert.deepEqual(listed.filter((each) => each.startsWith('.github/')), names.slice(0, 20)
        .map((name) => name.replace('\u0007\u202e', '').slice(0, 200)));
      assert.ok(words.includes('and 3 more') || listed.includes('and 3 more'), reply);
      assert.doesNotMatch(words, /everyone/);
    }));

  it('leaves nothing of the run in the checkout, and prints none of its texts', () => working.use(
    async (asked) => {
      const hands = asked.hands();
      await hands.answer();
      await hands.commit({ ...file('.github/zebra.yml'),
        message: 'wf(zebra): ::warning::zebra\n' });
      const job = await hands.published();
      await discarded(asked, job, 5, 7);
      assert.doesNotMatch(job.stdout + job.stderr, /zebra|::/);
      const folder = join(job.temp, '..', 'workspace', 'repository');
      assert.equal(await gitAt(folder, 'status', '--porcelain'), '');
      await assert.rejects(gitAt(folder, 'cat-file', '-e', `${hands.head}^{commit}`),
        'no agent\'s commit in it');
    }));
});
