// task-136 (plan-125), block (b): what `receive` answers itself (spec-005 §6.5, §6.6, §7.2; the
// task's Design, D7): the commands, a mention's ready reject, the approver's approval, their
// quoting run through the shells of this machine, their limits, and the texts posted around them.
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { after, before, describe, it } from 'node:test';

import {
  AGENT, blocksOf, BRANCH, CONCURRENCY, DEV, elementPath, element, ended, LEAD, LISTENER, member,
  mention, nothingLaunched, nothingLong, refused, replyOn, said, sha256, STRANGER, TASK, withWorld,
} from './support/conversation-project';
import type { JobRun, World, WorldOptions } from './support/conversation-project';
import type { FakeComment, FakeReview, FakeThread } from './support/fake-forge';

const SHELL_WORDS = 'for a POSIX shell (sh, bash, zsh)';
const TRUNK_PLACE = 'in a clone of the integration branch';
const BRANCH_PLACE = 'in a clone of the item\'s branch';
const COMMAND = `wingfoil memory approve ${TASK} --reason=`;
const source = (comment: FakeComment): string => `comment:${comment.id}`;

// ---------------------------------------------------------------------------------------------
// The shells

const SHELLS = ['sh', 'bash', 'zsh'].filter((name) =>
  spawnSync(name, ['-c', 'exit 0']).status === 0);
const bin = mkdtempSync(join(tmpdir(), 'conversation-shell-'));
before(() => {
  const stub = join(bin, 'wingfoil');
  writeFileSync(stub, '#!/bin/sh\nprintf \'%s\\0\' "$@"\n');
  chmodSync(stub, 0o755);
});
after(() => { rmSync(bin, { recursive: true, force: true }); });

/** What `wingfoil` is given by a command pasted in each shell: the same in all of them. */
function pasted(command: string): string[] {
  assert.doesNotMatch(command, /[\r\n]/, 'one line');
  const seen = SHELLS.map((shell) => {
    const cwd = mkdtempSync(join(bin, 'cwd-'));
    // On its input, as a paste is: a command near the limit is no argument of the shell's own.
    const result = spawnSync(shell, [], { cwd, input: `${command}\n`, encoding: 'utf8',
      env: { PATH: [bin, process.env['PATH'] ?? ''].join(delimiter), HOME: cwd } });
    assert.equal(result.status, 0, `${shell}: ${result.stderr}`);
    assert.equal(result.stderr, '', shell);
    return result.stdout.split('\0').slice(0, -1);
  });
  for (const each of seen) assert.deepEqual(each, seen[0]);
  return seen[0] ?? [];
}

/** The command of a reply: under its heading, for a POSIX shell, before the script's words. */
function commandOf(reply: string, place: string): string {
  const { blocks, words } = blocksOf(reply);
  assert.ok(reply.trimStart().startsWith('### Command\n'), reply.slice(0, 200));
  assert.ok(words.includes(SHELL_WORDS), words);
  assert.ok(words.includes(place), words);
  const [block] = blocks;
  assert.ok(block !== undefined, 'a block');
  const longest = Math.max(0, ...(block.text.match(/`+/g) ?? []).map((run) => run.length));
  assert.ok(block.fence > longest, 'the fence is longer than any run inside');
  return block.text;
}

/** A comment answered by the script alone: one reply that holds `text`, nothing else done. */
async function answeredWith(world: World, body: string, text: string): Promise<string> {
  const head = await world.head();
  const comment = world.comment(body);
  return refused(world, await world.onComment(comment), head, source(comment), text);
}

it('the shells the quoting is run through', (context) => {
  assert.ok(SHELLS.includes('sh') && SHELLS.includes('bash'));
  context.diagnostic(SHELLS.includes('zsh') ? 'sh, bash and zsh'
    : 'sh and bash; zsh is not installed here, so nothing is run through it');
});

// ---------------------------------------------------------------------------------------------

describe('the commands\' forms (§6.3, §6.5)', { concurrency: CONCURRENCY }, () => {
  const UNKNOWN = 'Unknown command. The commands are: /wf status, /wf next, /wf bug, /wf dl,'
    + ' /wf park, /wf resume.';
  const needs = (verb: string): string =>
    `/wf ${verb} needs a text of at most 200 characters, with a letter a-z or a digit.`;
  const replies: [string, string, string, WorldOptions?][] = [
    ['an unknown verb', '/wf dance now', UNKNOWN],
    ['no verb', '/wf', UNKNOWN],
    ['a verb in capitals', '/wf PARK a reason', UNKNOWN],
    ['an unknown verb that is a property of every object', '/wf constructor', UNKNOWN],
    ['/wf status, until the projection is written', '/wf status',
      '/wf status is not available yet.'],
    ['/wf next, until the projection is written', '/wf next', '/wf next is not available yet.'],
    ['/wf bug with no text', '/wf bug', needs('bug')],
    ['/wf dl with spaces alone', '/wf dl  \t ', needs('dl')],
    ['/wf bug with no ASCII letter or digit', '/wf bug \u00e8\u00e9 \u4e2d\u6587!', needs('bug')],
    ['/wf dl with no ASCII letter or digit', '/wf dl ?!', needs('dl')],
    ['/wf bug over 200 characters', `/wf bug ${'a'.repeat(201)}`, needs('bug')],
    ['/wf dl over 200 characters', `/wf dl ${'a'.repeat(201)}`, needs('dl')],
    ['/wf bug over 200 UTF-16 units, 101 characters', `/wf bug a${'\u{1f6f6}'.repeat(100)}`,
      needs('bug')],
    ['/wf park with no text', '/wf park', '/wf park needs a text.'],
    ['/wf park while parked', '/wf park again', 'The pull request is already parked.',
      { ledger: [said('pause', 11, 'A reason.')] }],
    ['/wf resume while not parked', '/wf resume', 'The pull request is not parked.'],
    ['/wf resume after a resume', '/wf resume', 'The pull request is not parked.',
      { ledger: [said('pause', 11, 'A reason.'), said('resume', 12, '')] }],
    ['/wf park at another state', '/wf park a reason',
      '/wf park is accepted at in-progress and in-review; the item is at approved.',
      { state: 'approved' }],
    ['/wf resume at another state', '/wf resume',
      '/wf resume is accepted at in-progress and in-review; the item is at backlog.',
      { state: 'backlog', ledger: [said('pause', 11, 'A reason.')] }],
  ];
  for (const [name, body, text, options = {}] of replies) {
    it(`a fixed reply, and nothing written: ${name}`, async () => {
      await withWorld(options, async (world) => {
        const reply = await answeredWith(world, body, text);
        assert.doesNotMatch(reply, /### Command/);
      });
    });
  }

  for (const [verb, type] of [['bug', 'bug'], ['dl', 'decision-log']] as const) {
    it(`/wf ${verb} where memory.yaml declares no ${type}`, async () => {
      await withWorld({ memory: (text) => {
        const cut = text.replace(new RegExp(`\n  ${type}:\n(?: {4}.*\n)+`), '\n');
        assert.notEqual(cut, text);
        return cut;
      } }, async (world) => {
        const reply = await answeredWith(world, `/wf ${verb} a text`,
          `This project has no type ${type}.`);
        assert.doesNotMatch(reply, /### Command/);
      });
    });

    it(`/wf ${verb}: the ready memory add, where to run it and the link to cite`, async () => {
      await withWorld({}, async (world) => {
        const head = await world.head();
        const comment = world.comment(`/wf ${verb} The list is empty after a reload`, DEV);
        const reply = await refused(world, await world.onComment(comment), head,
          source(comment), `Cite as its source: ${world.link(source(comment))}`);
        const command = commandOf(reply, TRUNK_PLACE);
        assert.equal(command, `wingfoil memory add --type ${type}`
          + ' --title=\'The list is empty after a reload\'');
        assert.ok(!reply.includes(head), 'no commit is given');
      });
    });
  }

  it('/wf dl is answered at any state, with no agent, by any member', async () => {
    await withWorld({ state: 'done', dna: (dna) => { dna.team.agents = []; } }, async (world) => {
      commandOf(await answeredWith(world, '/wf dl a text', '### Command'), TRUNK_PLACE);
    });
  });
});

describe('the quoting (§6.5), run through each shell', { concurrency: CONCURRENCY }, () => {
  const TITLE = 200;
  // Each text of a member, and the one argument it must become.
  const texts: [string, string, string][] = [
    ['a quote', 'it\'s \'here\'', 'it\'s \'here\''],
    ['quotes alone around it', '\'a\'', '\'a\''],
    ['a command substitution', '$(touch made) `touch made` ${HOME}',
      '$(touch made) `touch made` ${HOME}'],
    ['an end of the quote and a command', 'a\'; touch made; echo \'b', 'a\'; touch made; echo \'b'],
    ['backslashes', 'a\\ b\\\' c\\', 'a\\ b\\\' c\\'],
    ['what a shell expands', '* ? ~ !! {a,b} [c] #d & | < >', '* ? ~ !! {a,b} [c] #d & | < >'],
    ['an option', '--type=task -x', '--type=task -x'],
    ['double quotes', '"a" "b', '"a" "b'],
    ['fences', '``` a ````` b', '``` a ````` b'],
    ['line breaks and tabs', 'a\r\nb\nc\rd\te\u2028f\u2029g', 'a  b c d e f g'],
    ['control characters', 'a\u0000b\u0007c\u001b[31md\u007fe\u0085f', 'abc[31mdef'],
    ['format characters', 'a\u202eb\u200bc\u200dd\ufefff\u00adg\u{e0041}h', 'abcdfgh'],
    ['letters past ASCII', 'caff\u00e8 \u4e2d\u6587 \u{1f6f6}',
      'caff\u00e8 \u4e2d\u6587 \u{1f6f6}'],
    ['exactly 200 characters', 'a'.repeat(TITLE), 'a'.repeat(TITLE)],
    ['200 UTF-16 units', `a${'\u{1f6f6}'.repeat(99)}b`, `a${'\u{1f6f6}'.repeat(99)}b`],
    ['200 once cleaned and without the spaces around',
      `  ${'\u200b'.repeat(50)}${'a'.repeat(TITLE)} \n `, 'a'.repeat(TITLE)],
    ['200 quotes and letters, longer once quoted', '\'a'.repeat(100), '\'a'.repeat(100)],
    ['a digit alone', '7', '7'],
  ];
  for (const [name, text, expected] of texts) {
    it(name, async () => {
      await withWorld({}, async (world) => {
        const reply = await answeredWith(world, `/wf dl ${text}`, '### Command');
        assert.deepEqual(pasted(commandOf(reply, TRUNK_PLACE)),
          ['memory', 'add', '--type', 'decision-log', `--title=${expected}`]);
      });
    });
  }

  it('a text of the command\'s own second line', async () => {
    await withWorld({}, async (world) => {
      const reply = await answeredWith(world, '/wf bug The title\nand its rest', '### Command');
      assert.deepEqual(pasted(commandOf(reply, TRUNK_PLACE)).at(-1),
        '--title=The title and its rest');
    });
  });
});

describe('/wf park and /wf resume (§7.2)', { concurrency: CONCURRENCY }, () => {
  /** The one line `job` added, its commit the agent's. */
  async function recorded(world: World, job: JobRun, head: string, kind: string): Promise<object> {
    ended(job);
    assert.equal(job.output('launch'), '');
    const now = await world.head();
    assert.equal((await world.at('rev-parse', `${now}^@`)).trim(), head);
    assert.equal(await world.at('show', '--no-patch', '--format=%an <%ae>|%cn <%ce>|%s', now),
      `${AGENT.name} <${AGENT.email}>|${AGENT.name} <${AGENT.email}>|`
      + `conversation: ${kind} on ${TASK}\n`);
    return (await world.lines()).at(-1) ?? {};
  }
  const line = (world: World, comment: FakeComment, kind: string, text: string): object =>
    ({ format: 1, kind, id: comment.id,
      author: { login: LEAD.login, id: LEAD.id, email: member(LEAD)['email'] },
      url: world.link(source(comment)), time: '2026-01-15T10:00:00Z', text, sha256: sha256(text) });

  for (const state of ['in-progress', 'in-review']) {
    it(`at ${state}: the reason recorded, then lifted, each with its reply`, async () => {
      await withWorld({ state }, async (world) => {
        const head = await world.head();
        const park = world.comment('/wf park The office is closed.');
        assert.deepEqual(await recorded(world, await world.onComment(park), head, 'pause'),
          line(world, park, 'pause', 'The office is closed.'));
        assert.match(replyOn(world, source(park)), /^Parked\.$/m);
        const parked = await world.head();
        const resume = world.comment('/wf resume');
        assert.deepEqual(await recorded(world, await world.onComment(resume), parked, 'resume'),
          line(world, resume, 'resume', ''));
        assert.match(world.posted()[1]?.body ?? '', /^Resumed\.$/m);
      });
    });
  }

  it('a park whose line three pushes refuse is not said to be parked', async () => {
    await withWorld({}, async (world) => {
      await world.moveBranch(3, 'during');
      const comment = world.comment('/wf park a reason');
      ended(await world.onComment(comment));
      const reply = replyOn(world, source(comment));
      assert.ok(reply.includes('The line could not be pushed, three times:'), reply);
      assert.doesNotMatch(reply, /Parked\./);
    });
  });
});

describe('the approver\'s approval (§6.5)', { concurrency: CONCURRENCY }, () => {
  async function approval(world: World, review: FakeReview, text = COMMAND): Promise<string> {
    const head = await world.head();
    const job = await world.onReview(review);
    nothingLong(job);
    return refused(world, job, head, `review:${review.id}`, text);
  }

  it('the ready approve, its commit and where to run it; nothing is committed', async () => {
    await withWorld({}, async (world) => {
      const reply = await approval(world, world.review('APPROVED', 'Good work, it\'s fine.'));
      const command = commandOf(reply, BRANCH_PLACE);
      assert.deepEqual(pasted(command),
        ['memory', 'approve', TASK, '--reason=Good work, it\'s fine.']);
      assert.ok(command.startsWith(COMMAND));
      const { words } = blocksOf(reply);
      assert.ok(words.includes(`It approves ${TASK}, ${SHELL_WORDS}`), words);
      assert.ok(words.includes(await world.head()), 'the commit');
    });
  });

  it('while parked, and with no agent', async () => {
    await withWorld({ ledger: [said('pause', 11, 'A reason.')],
      dna: (dna) => { dna.team.agents = []; } }, async (world) => {
      commandOf(await approval(world, world.review('APPROVED', 'Fine.')), BRANCH_PLACE);
    });
  });

  it('an empty text gives the review\'s link', async () => {
    await withWorld({}, async (world) => {
      const review = world.review('APPROVED');
      const reply = await approval(world, review);
      assert.deepEqual(pasted(commandOf(reply, BRANCH_PLACE)).at(-1),
        `--reason=${world.link(`review:${review.id}`)}`);
    });
  });

  const room = 60_000 - COMMAND.length - 2;
  const bytes = 100_000 - COMMAND.length - 2;
  const wide = '\u20ac'.repeat(Math.floor(bytes / 3)) + 'a'.repeat(bytes % 3);
  const lengths: [string, string, boolean][] = [
    ['60000 characters', 'a'.repeat(room), true],
    ['60001 characters', 'a'.repeat(room + 1), false],
    ['60000 characters, quoting included', `${'\''.repeat(1000)}${'a'.repeat(room - 4000)}`, true],
    ['60001 characters, quoting included', `${'\''.repeat(1000)}${'a'.repeat(room - 3999)}`,
      false],
    ['100000 bytes', wide, true],
    ['100001 bytes', `${wide}a`, false],
  ];
  for (const [name, text, fits] of lengths) {
    it(`a command of ${name} ${fits ? 'is posted whole' : 'gives the review\'s link'}`,
      async () => {
        await withWorld({}, async (world) => {
          const review = world.review('APPROVED', text);
          const reply = await approval(world, review);
          assert.deepEqual(pasted(commandOf(reply, BRANCH_PLACE)).at(-1),
            `--reason=${fits ? text : world.link(`review:${review.id}`)}`);
        });
      });
  }

  for (const state of ['in-progress', 'approved']) {
    it(`at ${state}: nothing to approve`, async () => {
      await withWorld({ state }, async (world) => {
        const reply = await approval(world, world.review('APPROVED', 'Fine.'),
          `The item is at ${state}, so there is nothing to approve.`);
        assert.doesNotMatch(reply, /### Command/);
      });
    });
  }

  const OLDER = 'The content changed after this review. Give a new review of the current head.';
  const later: [string, Record<string, string>, boolean][] = [
    ['the item\'s ledger and run log', { [`docs/conversations/${TASK}.jsonl`]: '',
      [`docs/runs/${TASK}.jsonl`]: '{}\n' }, true],
    ['another file', { 'src/work.txt': 'Else.\n' }, false],
    ['another item\'s run log', { 'docs/runs/task-002-second-item.jsonl': '{}\n' }, false],
    ['the item\'s own file', { [elementPath(TASK)]: `${element(TASK, 'in-review')}More.\n` },
      false],
  ];
  for (const [name, files, counts] of later) {
    it(`${counts ? 'counts' : 'asks for a new review'}: after it, ${name} changed`, async () => {
      await withWorld({}, async (world) => {
        const review = world.review('APPROVED', 'Fine.');
        const path = `docs/conversations/${TASK}.jsonl`;
        await world.commit({ ...files, ...(path in files
          ? { [path]: `${JSON.stringify(said('comment', 11, 'One.'))}\n` } : {}) });
        await world.push();
        if (counts) {
          const reply = await approval(world, review);
          assert.ok(reply.includes(await world.head()), 'given on the head');
        } else assert.doesNotMatch(await approval(world, review, OLDER), /### Command/);
      });
    });
  }

  it('counts: another file changed after it and restored, the content the same', async () => {
    await withWorld({}, async (world) => {
      const review = world.review('APPROVED', 'Fine.');
      await world.commit({ 'src/new.txt': 'New.\n' });
      await world.commit({ 'src/new.txt': null });
      await world.push();
      await approval(world, review);
    });
  });

  it('asks for a new review: the review\'s commit cannot be read', async () => {
    await withWorld({}, async (world) => {
      const review = world.review('APPROVED', 'Fine.');
      const stored = world.forge.readPull(world.pull);
      world.forge.writePull({ ...stored, reviews: (stored.reviews ?? []).map((each) =>
        ({ ...each, commit: '1'.repeat(40) })) });
      const head = await world.head();
      const payload = { action: 'completed', repository: { full_name: 'example-owner/example-repo',
        default_branch: 'main' }, workflow_run: { id: 1001, event: 'pull_request_review',
        name: 'pull-request-conversation-review', head_sha: head, head_branch: BRANCH,
        display_title: `review pr=${world.pull} id=${review.id}`, conclusion: 'success' } };
      const job = await world.onReview(review, {}, payload);
      await refused(world, job, head, `review:${review.id}`, OLDER);
    });
  });
});

describe('a mention\'s ready reject (§6.5)', { concurrency: CONCURRENCY }, () => {
  const ASK = mention('why?');
  const open = (world: World, body: string, author = DEV): FakeThread =>
    world.forge.addThread(world.pull, { author, path: 'src/work.txt', line: 2, body });
  const linkOfThread = (world: World, thread: FakeThread): string =>
    `${world.link('comment:1').split('#')[0]}#discussion_r${thread.comments[0]?.id}`;

  async function rejectOf(world: World): Promise<string> {
    const job = await world.onComment(world.comment(ASK));
    ended(job);
    assert.equal(job.output('launch'), 'true');
    nothingLong(job);
    return job.output('reject');
  }

  /** Its reason, as each shell gives it to WingFoil. */
  function reasonIn(command: string): string {
    const [memory, reject, id, reason = '', ...more] = pasted(command);
    assert.deepEqual([memory, reject, id, more], ['memory', 'reject', TASK, []]);
    assert.ok(reason.startsWith('--reason='));
    return reason.slice('--reason='.length);
  }

  /** `count` open threads at once, each text its own. */
  function many(world: World, count: number, text: string): string[] {
    const pull = world.forge.readPull(world.pull);
    const first = open(world, text);
    const threads = Array.from({ length: count }, (_, index): FakeThread => ({ ...first,
      nodeId: `PRRT_fake${index + 1}`, comments: first.comments.map((comment) =>
        ({ ...comment, id: comment.id + index, nodeId: `${comment.nodeId}x${index}` })) }));
    world.forge.writePull({ ...pull, threads });
    return threads.map((thread) => linkOfThread(world, thread));
  }

  it('each open thread of a member: its file, its line, its text and its link', async () => {
    await withWorld({}, async (world) => {
      const threads = [open(world, 'Which\nwork, \'this\'?'), open(world, 'And $(this)?', LEAD)];
      const resolved = open(world, 'Resolved.');
      world.forge.resolveThread(resolved.nodeId);
      open(world, 'A stranger\'s.', STRANGER);
      const edited = open(world, 'Edited.');
      world.forge.editThread(edited.nodeId, { body: 'Forged.', editor: STRANGER });
      const reason = reasonIn(await rejectOf(world));
      for (const text of ['src/work.txt', '2', 'Which work, \'this\'?', 'And $(this)?',
        ...threads.map((thread) => linkOfThread(world, thread))]) {
        assert.ok(reason.includes(text), `${text}\nnot in: ${reason}`);
      }
      assert.doesNotMatch(reason, /Resolved|stranger|Edited|Forged/);
      assert.ok(reason.indexOf('Which') < reason.indexOf('And $'), 'in their order');
    });
  });

  it('none with no open thread, nor at in-progress', async () => {
    await withWorld({}, async (world) => { assert.equal(await rejectOf(world), ''); });
    await withWorld({ state: 'in-progress' }, async (world) => {
      open(world, 'A text.');
      assert.equal(await rejectOf(world), '');
    });
  });

  it('each text cut to 500 characters, before it is quoted', async () => {
    await withWorld({}, async (world) => {
      open(world, `${'\''.repeat(250)}${'x'.repeat(250)}y`);
      const reason = reasonIn(await rejectOf(world));
      assert.ok(reason.includes(`${'\''.repeat(250)}${'x'.repeat(250)}`));
      assert.doesNotMatch(reason, /xy/);
    });
  });

  for (const [limit, letter, count] of [['characters', 'x', 130], ['bytes', '\u20ac', 75]] as
    const) {
    it(`too long in ${limit} alone: the links of its threads, all of them`, async () => {
      await withWorld({}, async (world) => {
        const links = many(world, count, letter.repeat(500));
        const command = await rejectOf(world);
        assert.ok(command.length <= 60_000 && Buffer.byteLength(command) <= 100_000);
        const reason = reasonIn(command);
        assert.ok(!reason.includes(letter.repeat(2)));
        assert.deepEqual(links.filter((link) => !reason.includes(link)), []);
      });
    });
  }

  it('too long with its links too: the pull request\'s link alone', async () => {
    await withWorld({}, async (world) => {
      many(world, 1100, 'A text.');
      assert.equal(reasonIn(await rejectOf(world)), world.forge.readPull(world.pull).url);
    });
  });
});

describe('what is posted (§6.6, D7)', { concurrency: CONCURRENCY }, () => {
  const UNDER = 'From the repository, not to be run:';
  const files = (names: string[]): WorldOptions => ({ files: Object.fromEntries(
    names.map((name) => [`.github/${name}`, 'A.\n'])) });

  async function listed(world: World): Promise<{ words: string; entries: string[] }> {
    const reply = await answeredWith(world, mention('why?'),
      'This pull request changes a protected file, so nothing is handled on it.');
    const { blocks, words } = blocksOf(reply);
    assert.deepEqual(blocks.map((block) => block.before), [UNDER]);
    return { words, entries: (blocks[0]?.text ?? '').split('\n') };
  }

  it('a file\'s name stands in the block alone, whatever it holds', async () => {
    const odd = ['``` a', '@everyone.md', '### Command', '[a](b)', '<!-- c -->', 'a\u202eb\u0007c'];
    await withWorld(files(odd), async (world) => {
      const { words, entries } = await listed(world);
      for (const text of ['everyone', '### Command', '[a](b)', '<!--']) {
        assert.ok(!words.includes(text), words);
      }
      assert.deepEqual([...entries].sort(), ['``` a', '@everyone.md', '### Command', '[a](b)',
        '<!-- c -->', 'abc'].map((name) => `.github/${name}`).sort());
    });
  });

  it('a name with a line break stays one entry', async () => {
    await withWorld(files(['a\n```\n### Command']), async (world) => {
      const { words } = await listed(world);
      assert.doesNotMatch(words, /### Command/);
    });
  });

  it('twenty entries, each cut to 200 characters, then how many more', async () => {
    const names = Array.from({ length: 23 }, (_, index) =>
      `${String(index).padStart(2, '0')}${'n'.repeat(230)}`);
    await withWorld(files(names), async (world) => {
      const { entries } = await listed(world);
      const shown = entries.filter((entry) => entry.startsWith('.github/'));
      assert.deepEqual(shown, names.slice(0, 20).map((name) => `.github/${name}`.slice(0, 200)));
      assert.ok(entries.includes('and 3 more') || blocksOf(world.posted()[0]?.body ?? '').words
        .includes('and 3 more'));
    });
  });

  it('a second comment for each event: the script edits none of its own', async () => {
    await withWorld({}, async (world) => {
      const head = await world.head();
      for (const text of ['one', 'two']) {
        await nothingLaunched(world, await world.onComment(world.comment(`/wf dl ${text}`)), head);
      }
      const posted = world.posted();
      assert.equal(posted.length, 2);
      assert.deepEqual(posted.map((each) => each.lastEditedAt), [null, null]);
      assert.ok(posted.every((each) => each.author?.login === LISTENER.login));
    });
  });
});
