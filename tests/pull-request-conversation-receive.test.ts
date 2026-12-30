// task-136 (plan-125), block (b): `receive`, which checks, records and hands on (spec-005 §3.3, §5,
// §6.4, §7; the task's Design, D3, D4, D6, D8). Each case runs the step as the workflow file writes
// it, against the fake forge and a remote that asks for the token. The commands and the texts they
// post are in pull-request-conversation-commands.test.ts; which ledger is the item's, what is
// fetched and what is left out are in pull-request-conversation-receive-ledger.test.ts.
import { strict as assert } from 'node:assert';
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import {
  AGENT, answered, ASK, blocksOf, BRANCH, BUG, CONCURRENCY, DEV, dropped, element, elementPath,
  ended, filesWith, FORGE_TOKEN, gitAt, gitFed, jsonl, launched, LEAD, ledgerPath, LISTENER, mark,
  member, mention, nothingLaunched, nothingLong, OTHER, refused, refusedComment, replyOn, said,
  SERVER, sha256, source, STRANGER, TASK, trust, TRUNK, withWorld,
} from './support/conversation-project';
import type { JobRun, World, WorldOptions } from './support/conversation-project';
import { gateRunEvent, issueCommentEvent, reviewRunEvent } from './support/fake-forge-events';
import type { FakeComment } from './support/fake-forge';

const EDITED = 'This was edited, or can no longer be read, so it is not handled. Write a new one.';
const RECORDED = 'This is already recorded in the ledger and is not handled again.';
const PROTECTED =
  'This pull request changes a protected file, so nothing is handled on it.';
const PARKED = 'The pull request is parked. /wf resume lifts the pause.';
const EMPTY =
  'The review has no text and no open thread of a member, so there is nothing to answer.';
const LOGIN = 'The trust file names another login for this account.';
const EMAIL = 'The trust file\'s email for this account is not a member of dna.yaml.';
const THREE = 'The line could not be pushed, three times: the branch moved, or the forge refuses'
  + ' the listener\'s push. Nothing was run.';
const NO_AGENT = (role: string): string =>
  `No agent of dna.yaml with an email and an adapter executes the role ${role}.`;
const NOT_PLAIN = 'The item\'s ledger cannot be read: it is not a plain file.';

describe('what receive records', { concurrency: CONCURRENCY }, () => {
  it('a mention: one line, one commit of the agent\'s, one launch', async () => {
    await withWorld({}, async (world) => {
      const head = await world.head();
      const comment = world.comment(ASK, DEV);
      const job = await world.onComment(comment);
      await launched(world, job, head, 'reviewer');
      assert.equal(job.output('state'), 'in-review');
      assert.equal(job.output('reject'), '', 'no thread is open');
      assert.deepEqual(await world.lines(), [{ format: 1, kind: 'comment', id: comment.id,
        author: { login: DEV.login, id: DEV.id, email: member(DEV)['email'] },
        url: world.link(source(comment)), time: '2026-01-15T10:00:00Z', text: ASK,
        sha256: sha256(ASK) }]);
      const now = await world.head();
      assert.equal(await world.at('show', '--no-patch', '--format=%an <%ae>|%cn <%ce>|%B', now),
        `${AGENT.name} <${AGENT.email}>|${AGENT.name} <${AGENT.email}>|`
        + `conversation: comment on ${TASK}\n\n`);
      assert.equal(await world.at('diff-tree', '-r', '--no-commit-id', '--name-status', now),
        `A\t${world.ledger}\n`);
      assert.match(await world.at('ls-tree', now, '--', world.ledger), /^100644 blob /);
    });
  });

  it('launch is the last output written', async () => {
    await withWorld({}, async (world) => {
      const job = await world.onComment(world.comment(ASK));
      ended(job);
      const written = readFileSync(join(job.temp, 'output'), 'utf8').trim().split('\n');
      assert.equal(written.at(-1), 'launch=true');
    });
  });

  it('a changes requested: its text and its open threads, on a bug too', async () => {
    await withWorld({ item: BUG }, async (world) => {
      const head = await world.head();
      const open = { author: DEV, path: 'src/work.txt', line: 2, body: 'Which work?' };
      const thread = world.forge.addThread(world.pull, open);
      world.forge.replyToThread(thread.nodeId, { author: LEAD, body: 'A second voice.' });
      const closed = world.forge.addThread(world.pull, { ...open, body: 'Resolved.' });
      world.forge.resolveThread(closed.nodeId);
      world.forge.addThread(world.pull, { ...open, author: STRANGER, body: 'A stranger\'s.' });
      const review = world.review('CHANGES_REQUESTED', 'Not yet.\nSee the thread.');
      const job = await world.onReview(review);
      await launched(world, job, head, 'reviewer');
      assert.equal(job.output('reject'), '', 'a review\'s is publish\'s to build');
      const [first] = thread.comments;
      assert.ok(first !== undefined);
      const [line, ...more] = await world.lines();
      assert.deepEqual(more, []);
      const threads = line?.['threads'] as Record<string, unknown>[];
      assert.deepEqual(line, { format: 1, kind: 'review', id: review.id,
        author: { login: LEAD.login, id: LEAD.id, email: member(LEAD)['email'] },
        url: world.link(`review:${review.id}`), time: '2026-01-15T10:00:00Z',
        text: 'Not yet.\nSee the thread.', sha256: sha256('Not yet.\nSee the thread.'), threads });
      assert.deepEqual(threads.map((each) => ({ ...each, url: '' })), [{ id: first.id,
        author: { login: DEV.login, id: DEV.id, email: member(DEV)['email'] }, url: '',
        path: 'src/work.txt', line: 2, text: 'Which work?', sha256: sha256('Which work?') }]);
      assert.ok(String(threads[0]?.['url']).startsWith(`${SERVER}/`));
      assert.match(await world.at('log', '-1', '--format=%s', BRANCH),
        /^conversation: review on bug-001-first-item$/m);
    });
  });

  it('a line after those there, every byte before it kept', async () => {
    const before = jsonl([said('comment', 11, 'One.'), answered('comment:11'),
      said('pause', 12, 'A reason.'), said('resume', 13, '')]);
    await withWorld({ ledger: before }, async (world) => {
      const head = await world.head();
      await launched(world, await world.onComment(world.comment(ASK)), head, 'reviewer');
      const now = await world.at('show', `${BRANCH}:${world.ledger}`);
      assert.ok(now.startsWith(before));
      assert.equal(now.slice(before.length).split('\n').length, 2, 'one line, ended');
    });
  });

  it('the text of the event, for a comment', async () => {
    await withWorld({}, async (world) => {
      const comment = world.comment(ASK);
      const payload = issueCommentEvent(world.forge, comment.id);
      const text = mention('as the event says');
      (payload['comment'] as Record<string, unknown>)['body'] = text;
      ended(await world.onComment(comment, {}, payload));
      assert.equal((await world.lines())[0]?.['text'], text);
    });
  });

  it('a text near the forge\'s limit in three-byte characters, whole, never in an argument',
    async () => {
      await withWorld({}, async (world) => {
        const head = await world.head();
        const text = mention('\u20ac'.repeat(65_000));
        const job = await world.onComment(world.comment(text));
        await launched(world, job, head, 'reviewer');
        assert.equal((await world.lines())[0]?.['text'], text);
        nothingLong(job);
      });
    });

  it('on the head as it is now, not as it was checked out', async () => {
    await withWorld({}, async (world) => {
      let head = '';
      const job = await world.onComment(world.comment(ASK), { prepare: async () => {
        head = await world.commit({ 'src/later.txt': 'Later.\n' });
        await world.push();
      } });
      await launched(world, job, head, 'reviewer');
    });
  });

  it('prints no text of the forge\'s or of the repository\'s', async () => {
    await withWorld({}, async (world) => {
      const job = await world.onComment(world.comment(mention('\n::warning::zebra-words')));
      ended(job);
      assert.doesNotMatch(job.stdout + job.stderr, /zebra-words|::warning::/);
    });
  });

  it('writes no file through the work tree, nor in the checkouts\' branch', async () => {
    await withWorld({}, async (world) => {
      const comment = world.comment(ASK);
      const job = await world.onComment(comment);
      ended(job);
      const workspace = join(job.temp, '..', 'workspace');
      for (const name of ['listener', 'repository']) {
        assert.equal(await gitAt(join(workspace, name), 'status', '--porcelain'), '', name);
        assert.ok(!existsSync(join(workspace, name, world.ledger)), name);
      }
    });
  });
});

describe('the drops, read again (§6.4)', { concurrency: CONCURRENCY }, () => {
  const comments: [string, (world: World) => Promise<void> | void][] = [
    ['the pull request was closed', (world) => { world.forge.closePull(world.pull); }],
    ['the pull request names no item any more', (world) => {
      world.forge.editPull(world.pull, { title: 'A change', body: '' }); }],
    ['the pull request names two items now', (world) => {
      world.forge.editPull(world.pull, { title: `${OTHER}: a change` }); }],
    ['the member left the trust file', async (world) => {
      await world.git('switch', '--quiet', TRUNK);
      await world.commit({ '.github/wingfoil-members.json': JSON.stringify(trust(member(DEV))) });
      await world.push(TRUNK);
    }],
  ];
  for (const [name, change] of comments) {
    it(`dropped: ${name} while the comment waited`, async () => {
      await withWorld({}, async (world) => {
        const comment = world.comment(ASK);
        await change(world);
        await dropped(world, await world.onComment(comment), await world.head());
      });
    });
  }

  it('the item is the one the pull request names now', async () => {
    await withWorld({}, async (world) => {
      const comment = world.comment(ASK);
      await world.commit({ [elementPath(OTHER)]: element(OTHER, 'in-progress') });
      await world.push();
      world.forge.editPull(world.pull, { title: `${OTHER}: renamed`,
        body: `Implements: ${OTHER}` });
      const job = await world.onComment(comment);
      ended(job);
      assert.deepEqual([job.output('item'), job.output('state'), job.output('role')],
        [OTHER, 'in-progress', 'developer']);
      assert.equal((await world.lines(ledgerPath(OTHER))).length, 1);
    });
  });

  it('a pull request retargeted is handled the same way', async () => {
    await withWorld({}, async (world) => {
      const head = await world.head();
      const comment = world.comment(ASK);
      world.forge.retargetPull(world.pull, 'main');
      await launched(world, await world.onComment(comment), head, 'reviewer');
    });
  });

  it('dropped: a review dismissed, or superseded, while it waited', async () => {
    await withWorld({}, async (world) => {
      const head = await world.head();
      const first = world.review('CHANGES_REQUESTED', 'No.');
      const payload = reviewRunEvent(world.forge, first.id);
      world.forge.dismissReview(first.id);
      await dropped(world, await world.onReview(first, {}, payload), head);
      const second = world.review('CHANGES_REQUESTED', 'No.');
      world.review('APPROVED', 'Yes.');
      await dropped(world, await world.onReview(second), head);
    });
  });

  it('dropped: a review whose commit left the branch while it waited', async () => {
    await withWorld({}, async (world) => {
      const review = world.review('CHANGES_REQUESTED', 'No.');
      const payload = reviewRunEvent(world.forge, review.id);
      await world.git('commit', '--quiet', '--amend', '-m', 'the work, written again');
      await world.push();
      await dropped(world, await world.onReview(review, {}, payload), await world.head());
    });
  });
});

describe('the checks of §6.4, each failing alone', { concurrency: CONCURRENCY }, () => {
  it('1: an approval by another member is dropped; the approver\'s is answered', async () => {
    await withWorld({}, async (world) => {
      const head = await world.head();
      await dropped(world, await world.onReview(world.review('APPROVED', 'Fine.', DEV)), head);
      const review = world.review('APPROVED', 'Fine.');
      await refused(world, await world.onReview(review), head, `review:${review.id}`,
        '### Command');
    });
  });

  it('2: one the listener has marked is dropped, for a reply and for an answer', async () => {
    await withWorld({}, async (world) => {
      const head = await world.head();
      for (const kind of ['reply', 'answer']) {
        const comment = world.comment(ASK);
        world.comment(`${mark(kind, source(comment))}\nDone.`, LISTENER);
        await nothingLaunched(world, await world.onComment(comment), head);
      }
      assert.equal(world.posted().length, 2, 'the two marked ones alone');
    });
  });

  it('2: the same event given twice is handled once', async () => {
    await withWorld({ state: 'approved' }, async (world) => {
      const head = await world.head();
      const comment = world.comment(ASK);
      for (let time = 0; time < 2; time += 1) {
        await refused(world, await world.onComment(comment), head, source(comment),
          'The item is at approved, where no agent answers.');
      }
    });
  });

  it('2: a mark of a member\'s, or edited by someone else, counts for nothing', async () => {
    await withWorld({}, async (world) => {
      const head = await world.head();
      const comment = world.comment(ASK);
      const own = `${mark('reply', source(comment))}\nDone.`;
      world.comment(own, DEV);
      const edited = world.comment('A text.', DEV);
      world.forge.editComment(edited.id, { body: own, editor: DEV });
      await launched(world, await world.onComment(comment), head, 'reviewer');
    });
  });

  it('2: recorded with no mark is said so, with the link to its answer', async () => {
    await withWorld({}, async (world) => {
      const comment = world.comment(ASK);
      await world.commit({ [world.ledger]: jsonl([said('comment', comment.id, ASK),
        answered('comment:11'), answered(source(comment))]) });
      await world.push();
      const reply = await refused(world, await world.onComment(comment), await world.head(),
        source(comment), RECORDED);
      const link = /^Its answer: (\S+)$/m.exec(reply)?.[1] ?? '';
      assert.ok(link.startsWith(`${SERVER}/`) && link.includes(world.ledger), link);
      assert.match(link, /#L3$/);
    });
  });

  it('2: recorded with no answer has no link; a review of the same number is another', async () => {
    await withWorld({}, async (world) => {
      const comment = world.comment(ASK);
      await world.commit({ [world.ledger]: jsonl([said('comment', comment.id, ASK)]) });
      await world.push();
      const head = await world.head();
      const reply = await refused(world, await world.onComment(comment), head, source(comment),
        RECORDED);
      assert.doesNotMatch(reply, /Its answer/);
      const review = world.review('CHANGES_REQUESTED', 'No.');
      assert.equal(review.id, comment.id, 'the two are numbered apart');
      ended(await world.onReview(review));
      assert.equal((await world.lines()).length, 2);
    });
  });

  it('3: edited, within a second too, or deleted', async () => {
    for (const change of ['later', 'at once', 'deleted']) {
      await withWorld({}, async (world) => {
        const comment = world.comment(ASK);
        const payload = issueCommentEvent(world.forge, comment.id);
        if (change === 'deleted') world.forge.deleteComment(comment.id);
        else {
          world.forge.editComment(comment.id, { body: ASK, editor: LEAD,
            ...(change === 'at once' ? { at: comment.createdAt } : {}) });
        }
        await refused(world, await world.onComment(comment, {}, payload), await world.head(),
          source(comment), EDITED);
      });
    }
  });

  it('3: a review edited', async () => {
    await withWorld({}, async (world) => {
      const review = world.review('CHANGES_REQUESTED', 'No.');
      world.forge.editReview(review.id, { body: 'Yes.', editor: LEAD });
      await refused(world, await world.onReview(review), await world.head(),
        `review:${review.id}`, EDITED);
    });
  });

  it('4: the trust file\'s login is another\'s; another case is the same', async () => {
    await withWorld({ trust: trust(member(LEAD, { login: 'kittiwake-former' }),
      member(DEV, { login: 'Kittiwake-DEV' })) }, async (world) => {
      const head = await world.head();
      await launched(world, await world.onComment(world.comment(ASK, DEV)), head, 'reviewer');
      await refusedComment(world, LOGIN);
    });
  });

  it('4: the trust file\'s email is no member\'s of dna.yaml', async () => {
    await withWorld({ trust: trust(member(LEAD, { email: 'gone@kittiwake-rides.example' })) },
      async (world) => { await refusedComment(world, EMAIL); });
  });

  const guarded = ['.wingfoil/dna.yaml', '.wingfoil/new.md', '.github/wingfoil-members.json',
    '.WingFoil/new.md', '.GitHub/new.md', 'scripts/pull-request-gate.mjs',
    'scripts/pull-request-conversation.mjs', 'Scripts/Pull-Request-Gate.MJS'];
  for (const path of guarded) {
    it(`5: the pull request changes ${path}; no command and no approval is answered`, async () => {
      await withWorld({ files: { [path]: '{}\n' } }, async (world) => {
        const head = await world.head();
        const review = world.review('APPROVED', 'Fine.');
        const comments = [world.comment(ASK), world.comment('/wf dl a text')];
        const jobs = [await world.onComment(comments[0] as FakeComment),
          await world.onComment(comments[1] as FakeComment), await world.onReview(review)];
        for (const job of jobs) {
          await nothingLaunched(world, job, head);
          assert.ok(job.calls.every(({ program, args }) =>
            !(program === 'wingfoil' && args.includes('history'))), 'WingFoil reads no head');
        }
        const posted = world.posted();
        assert.equal(posted.length, 3);
        for (const { body } of posted) {
          assert.ok(body.includes(PROTECTED), body);
          assert.doesNotMatch(body, /### Command/);
          const { blocks } = blocksOf(body);
          assert.deepEqual(blocks.map(({ before, text }) => [before, text]),
            [['From the repository, not to be run:', path]]);
        }
      });
    });
  }

  it('5: a protected file deleted, or moved elsewhere', async () => {
    await withWorld({ branch: async (world) => {
      await world.git('mv', '.github/wingfoil-members.json', 'src/members.json');
      await world.commit({});
    } }, async (world) => { await refusedComment(world, PROTECTED); });
  });

  it('5: names that only start or end like a protected one, or changed and restored', async () => {
    await withWorld({ files: { '.wingfoil-notes/a.md': 'A.\n', 'docs/.github/a.md': 'A.\n',
      'scripts/pull-request-gate.mjs.md': 'A.\n' }, branch: async (world) => {
      await world.commit({ '.wingfoil/new.md': 'A.\n' });
      await world.commit({ '.wingfoil/new.md': null });
    } }, async (world) => {
      const head = await world.head();
      await launched(world, await world.onComment(world.comment(ASK)), head, 'reviewer');
    });
  });

  it('5: the integration branch\'s own change since is not the pull request\'s', async () => {
    await withWorld({}, async (world) => {
      await world.git('switch', '--quiet', TRUNK);
      await world.commit({ '.github/new.md': 'Trunk\'s.\n' });
      await world.push(TRUNK);
      const head = await world.head();
      await launched(world, await world.onComment(world.comment(ASK)), head, 'reviewer');
    });
  });

  for (const changer of [TRUNK, BRANCH]) {
    it(`5: of two merge bases, the one that differs is read (${changer} changed it)`, async () => {
      await withWorld({ branch: async (world) => {
        const change = { '.github/new.md': 'A change.\n' };
        const mine = await world.commit(changer === BRANCH ? change : {});
        await world.git('switch', '--quiet', TRUNK);
        const theirs = await world.commit({ 'src/trunk.txt': 'Trunk.\n',
          ...(changer === TRUNK ? change : {}) });
        await world.git('merge', '--quiet', '--no-edit', mine);
        await world.git('switch', '--quiet', BRANCH);
        await world.git('merge', '--quiet', '--no-edit', theirs);
        assert.equal((await world.git('merge-base', '--all', TRUNK, BRANCH)).trim()
          .split('\n').length, 2);
      } }, async (world) => { await refusedComment(world, PROTECTED); });
    });
  }

  it('5: no common history has its own reply', async () => {
    await withWorld({ branch: async (world) => {
      await world.git('checkout', '--quiet', '--orphan', 'alone');
      await world.commit({}, 'a history of its own');
      await world.git('branch', '--force', BRANCH, 'alone');
      await world.git('switch', '--quiet', BRANCH);
    } }, async (world) => {
      await refusedComment(world,
        'This branch shares no history with the integration branch, so nothing is handled on it.');
    });
  });

  it('6: no such item at the head', async () => {
    await withWorld({ title: 'task-009: none', body: '' }, async (world) => {
      await refusedComment(world, 'No item task-009 at the head of this pull request.');
    });
  });

  it('6: an id of another form', async () => {
    const odd = 'task-003-odd.one';
    await withWorld({ title: 'task-003: odd', body: '',
      files: { [elementPath(odd)]: element(odd, 'in-review') } }, async (world) => {
      await refusedComment(world,
        'The item\'s id holds a character the listener does not accept, so nothing is handled'
        + ' on it.');
    });
  });

  it('6: the short id of the title gives the item\'s full one', async () => {
    await withWorld({ title: 'task-001: the first item', body: '' }, async (world) => {
      const head = await world.head();
      await launched(world, await world.onComment(world.comment(ASK)), head, 'reviewer');
      assert.equal((await world.lines()).length, 1);
    });
  });

  it('8: parked: a mention and a review are not recorded; resumed, they are', async () => {
    await withWorld({ ledger: [said('pause', 11, 'A reason.')] }, async (world) => {
      const head = await world.head();
      const review = world.review('CHANGES_REQUESTED', 'No.');
      await refused(world, await world.onReview(review), head, `review:${review.id}`, PARKED);
      const comment = world.comment(ASK);
      await nothingLaunched(world, await world.onComment(comment), head);
      assert.ok(world.posted()[1]?.body.includes(PARKED));
    });
    await withWorld({ ledger: [said('pause', 11, 'A reason.'), said('resume', 12, ''),
      said('comment', 13, 'After.')] }, async (world) => {
      const head = await world.head();
      await launched(world, await world.onComment(world.comment(ASK)), head, 'reviewer');
    });
  });

  for (const [state, role] of [['in-progress', 'developer'], ['in-review', 'reviewer']] as const) {
    it(`9: ${state} launches the ${role}, or the product-owner where there is none`, async () => {
      await withWorld({ state }, async (world) => {
        const head = await world.head();
        const job = await world.onComment(world.comment(ASK));
        await launched(world, job, head, role);
        assert.equal(job.output('state'), state);
      });
      await withWorld({ state, dna: (dna) => {
        dna.team.roles = dna.team.roles.filter((each) => each['name'] !== role);
        for (const each of [...dna.team.members, ...dna.team.agents]) {
          for (const key of ['roles', 'executes_as']) {
            if (Array.isArray(each[key])) {
              each[key] = (each[key] as string[]).filter((name) => name !== role);
            }
          }
        }
      } }, async (world) => {
        const head = await world.head();
        await launched(world, await world.onComment(world.comment(ASK)), head, 'product-owner');
      });
    });
  }

  for (const state of ['draft', 'pending', 'backlog', 'approved', 'done']) {
    it(`9: ${state} launches nothing`, async () => {
      await withWorld({ state }, async (world) => {
        await refusedComment(world, `The item is at ${state}, where no agent answers.`);
      });
    });
  }

  it('9: a state of another form is never written in a sentence', async () => {
    await withWorld({ state: '"x y; run-it"' }, async (world) => {
      const reply = await refusedComment(world,
        'The item is at an unknown state, where no agent answers.');
      assert.doesNotMatch(blocksOf(reply).words, /run-it/);
    });
  });

  const agents = (...list: Record<string, unknown>[]): WorldOptions => ({ dna: (dna) => {
    const [own] = dna.team.agents;
    dna.team.agents = list.map((each) => Object.fromEntries(Object.entries({ ...own, ...each })
      .filter(([, value]) => value !== undefined)));
  } });
  const missing: [string, WorldOptions][] = [
    ['executes the role', agents({ executes_as: ['developer'] })],
    // WingFoil refuses an adapter with no email, so an agent without one has neither.
    ['has an email and an adapter', agents({ email: undefined, adapter: undefined })],
    ['has an adapter', agents({ adapter: undefined })],
  ];
  for (const [name, options] of missing) {
    it(`10: no agent that ${name}; /wf park and /wf resume are refused too`, async () => {
      await withWorld(options, async (world) => {
        await refusedComment(world, NO_AGENT('reviewer'));
      });
      await withWorld(options, async (world) => {
        await refusedComment(world, NO_AGENT('reviewer'), '/wf park a reason');
      });
      await withWorld({ ...options, ledger: [said('pause', 11, 'A reason.')] }, async (world) => {
        await refusedComment(world, NO_AGENT('reviewer'), '/wf resume');
      });
    });
  }

  it('10: the agent is the first with both an email and an adapter for the role', async () => {
    await withWorld(agents({ name: 'No Role', executes_as: ['developer'] },
      { name: 'Neither', email: undefined, adapter: undefined },
      { name: 'No Adapter', adapter: undefined }, {},
      { name: 'Too Late', email: 'late@example.com' }), async (world) => {
      const head = await world.head();
      await launched(world, await world.onComment(world.comment(ASK)), head, 'reviewer');
    });
  });

  it('10: exit 1, an agent with an adapter and no email: WingFoil refuses dna.yaml', async () => {
    await withWorld(agents({ name: 'No Email', email: undefined }, {}), async (world) => {
      const head = await world.head();
      const job = await world.onComment(world.comment(ASK));
      ended(job, 1);
      assert.equal(job.output('launch'), '');
      assert.deepEqual(world.posted(), []);
      assert.equal(await world.head(), head);
    });
  });

  it('10: an agent\'s email that is a member\'s, for a mention and for /wf park', async () => {
    const both = trust(member(LEAD), member(DEV));
    const options: WorldOptions = { trust: both, dna: (dna) => {
      dna.team.members.push({ name: 'Kittiwake Guest', email: AGENT.email, roles: ['developer'] });
    } };
    for (const body of [ASK, '/wf park a reason']) {
      await withWorld(options, async (world) => {
        await refusedComment(world,
          'The agent\'s email is also a member\'s in dna.yaml, so it launches nothing.', body);
      });
    }
  });

  it('11: a review with neither text nor open thread', async () => {
    await withWorld({}, async (world) => {
      const thread = { path: 'src/work.txt', line: 1, body: 'A text.' };
      world.forge.addThread(world.pull, { ...thread, author: STRANGER });
      world.forge.resolveThread(world.forge.addThread(world.pull,
        { ...thread, author: LEAD }).nodeId);
      const review = world.review('CHANGES_REQUESTED');
      await refused(world, await world.onReview(review), await world.head(),
        `review:${review.id}`, EMPTY);
    });
  });

  it('11: a thread left out of an empty review is named in the reply, by its link', async () => {
    await withWorld({}, async (world) => {
      const thread = world.forge.addThread(world.pull, { author: DEV, path: 'src/work.txt',
        line: 1, body: 'A text.' });
      world.forge.editThread(thread.nodeId, { body: 'Forged words.', editor: STRANGER });
      const review = world.review('CHANGES_REQUESTED');
      const reply = await refused(world, await world.onReview(review), await world.head(),
        `review:${review.id}`, EMPTY);
      const link = `${world.link('comment:1').split('#')[0]}#discussion_r${thread.comments[0]?.id}`;
      assert.ok(reply.includes(`Left out, edited by someone other than its author: ${link}`),
        reply);
      assert.doesNotMatch(reply, /Forged words/);
    });
  });

  it('11: a review with a text alone, and one with an open thread alone', async () => {
    await withWorld({}, async (world) => {
      const head = await world.head();
      await launched(world, await world.onReview(world.review('CHANGES_REQUESTED', 'No.')),
        head, 'reviewer');
      const next = await world.head();
      world.forge.addThread(world.pull, { author: DEV, path: 'src/work.txt', line: 1,
        body: 'A text.' });
      await launched(world, await world.onReview(world.review('CHANGES_REQUESTED', '', DEV)),
        next, 'reviewer');
      assert.deepEqual((await world.lines()).map((line) =>
        [line['text'], (line['threads'] as unknown[]).length]), [['No.', 0], ['', 1]]);
    });
  });

  it('a thread edited by someone else is not recorded; by its author, it is', async () => {
    await withWorld({}, async (world) => {
      const at = { author: DEV, path: 'src/work.txt', line: 1 };
      const [other, own] = [world.forge.addThread(world.pull, { ...at, body: 'One.' }),
        world.forge.addThread(world.pull, { ...at, body: 'Two.' })];
      world.forge.editThread(other.nodeId, { body: 'Changed.', editor: LEAD });
      world.forge.editThread(own.nodeId, { body: 'Two, better.', editor: DEV });
      ended(await world.onReview(world.review('CHANGES_REQUESTED', 'No.')));
      const [line] = await world.lines();
      assert.deepEqual((line?.['threads'] as Record<string, unknown>[]).map((each) =>
        each['text']), ['Two, better.']);
    });
  });
});

describe('their order: of two that fail, the first answers', { concurrency: CONCURRENCY }, () => {
  it('1 before 3: another member\'s approval, edited, is dropped', async () => {
    await withWorld({}, async (world) => {
      const review = world.review('APPROVED', 'Fine.', DEV);
      world.forge.editReview(review.id, { body: 'Good.', editor: DEV });
      await dropped(world, await world.onReview(review), await world.head());
    });
  });

  it('2 before 3: recorded, then edited', async () => {
    await withWorld({}, async (world) => {
      const comment = world.comment(ASK);
      await world.commit({ [world.ledger]: jsonl([said('comment', comment.id, ASK)]) });
      await world.push();
      world.forge.editComment(comment.id, { body: 'Else.', editor: LEAD });
      const payload = issueCommentEvent(world.forge, comment.id);
      (payload['comment'] as Record<string, unknown>)['body'] = ASK;
      await refused(world, await world.onComment(comment, {}, payload), await world.head(),
        source(comment), RECORDED);
    });
  });

  it('3 before 4: edited, by an account of another login', async () => {
    await withWorld({ trust: trust(member(LEAD, { login: 'kittiwake-former' })) },
      async (world) => {
        const comment = world.comment(ASK);
        world.forge.editComment(comment.id, { body: ASK, editor: LEAD });
        await refused(world, await world.onComment(comment), await world.head(), source(comment),
          EDITED);
      });
  });

  const pairs: [string, WorldOptions, string, string?][] = [
    ['4 before 5: the login, then a protected file', { files: { '.github/new.md': 'A.\n' },
      trust: trust(member(LEAD, { login: 'kittiwake-former' })) }, LOGIN],
    ['5 before 6: a protected file, then no such item', { files: { '.github/new.md': 'A.\n' },
      title: 'task-009: none', body: '' }, PROTECTED],
    ['6 before 7: no such item, for a command', { title: 'task-009: none', body: '' },
      'No item task-009 at the head of this pull request.', '/wf dl a text'],
    ['7 before 8: a command while parked', { ledger: [said('pause', 11, 'A reason.')] },
      '### Command', '/wf dl a text'],
    ['7 before 9: a command at a state with no role', { state: 'approved' }, '### Command',
      '/wf dl a text'],
    ['8 before 9: parked, at a state with no role', { state: 'approved',
      ledger: [said('pause', 11, 'A reason.')] }, PARKED],
    ['9 before 10: a state with no role, and no agent', { state: 'approved', ...agents() },
      'The item is at approved, where no agent answers.'],
  ];
  function agents(): WorldOptions {
    return { dna: (dna) => { dna.team.agents = []; } };
  }
  for (const [name, options, text, body] of pairs) {
    it(name, async () => {
      await withWorld(options, async (world) => { await refusedComment(world, text, body); });
    });
  }

  it('10 before 11: no agent, and an empty review', async () => {
    await withWorld(agents(), async (world) => {
      const review = world.review('CHANGES_REQUESTED');
      await refused(world, await world.onReview(review), await world.head(),
        `review:${review.id}`, NO_AGENT('reviewer'));
    });
  });
});

describe('a ledger that is not to be trusted (§7.3)', { concurrency: CONCURRENCY }, () => {
  /** The branch's index given an entry no work tree holds, and committed. */
  const entry = (mode: string, path: string, text: string): WorldOptions => ({
    branch: async (world) => {
      const blob = mode === '160000' ? await world.git('rev-parse', 'HEAD')
        : await gitFed(world.work, text, 'hash-object', '-w', '--stdin');
      await world.git('update-index', '--add', '--cacheinfo', `${mode},${blob.trim()},${path}`);
      await world.git('commit', '--quiet', '-m', 'an entry of another kind');
    } });
  const kinds: [string, WorldOptions][] = [
    ['the ledger is a link', entry('120000', ledgerPath(TASK), '../../../outside.jsonl')],
    ['the ledger is a submodule', entry('160000', ledgerPath(TASK), '')],
    ['its folder is a link', entry('120000', 'docs/conversations', '../src')],
    ['its folder is a file', { files: { 'docs/conversations': 'A file.\n' } }],
    ['the ledger is a folder', { files: { [`${ledgerPath(TASK)}/a.md`]: 'A.\n' } }],
  ];
  for (const [name, options] of kinds) {
    it(`refused: ${name}, for a mention and for /wf park`, async () => {
      await withWorld(options, async (world) => { await refusedComment(world, NOT_PLAIN); });
      await withWorld(options, async (world) => {
        await refusedComment(world, NOT_PLAIN, '/wf park a reason');
      });
    });
  }

  const good = said('comment', 11, 'One.');
  const lines: [string, string][] = [
    ['not JSON', '{ "format": 1,'],
    ['not an object', '[]'],
    ['an empty line', ''],
    ['an unknown kind', JSON.stringify({ ...good, kind: 'note' })],
    ['another format', JSON.stringify({ ...good, format: 2 })],
    ['a key too few', JSON.stringify({ ...good, sha256: undefined })],
    ['an id that is a text', JSON.stringify({ ...good, id: '12' })],
    ['an author without an email', JSON.stringify({ ...good, author: { login: 'a', id: 1 } })],
    ['a review without its threads', JSON.stringify({ ...good, kind: 'review' })],
    ['an answer to nothing of the forge\'s', JSON.stringify(answered('issue:11'))],
    ['of another text\'s sha256', JSON.stringify({ ...good, sha256: sha256('Two.') })],
    ['of a kind in a list', JSON.stringify({ ...good, kind: ['comment'] })],
    ['of a time in a list', JSON.stringify({ ...good, time: [good['time']] })],
    ['an answer to a list', JSON.stringify({ ...answered(''), answers: ['comment:11'] })],
  ];
  for (const [name, line] of lines) {
    it(`refused, by its number: a line that is ${name}`, async () => {
      const ledger = `${JSON.stringify(good)}\n${line}\n${JSON.stringify(good)}\n`;
      await withWorld({ ledger }, async (world) => {
        await refusedComment(world, 'The item\'s ledger cannot be read: line 2.');
      });
    });
  }

  it('refused, nothing recorded: over 16 MiB', async () => {
    const large = said('comment', 11, 'x'.repeat(16 * 1024 * 1024));
    await withWorld({ ledger: [large] }, async (world) => {
      await refusedComment(world, 'The item\'s ledger cannot be read: it is over 16 MiB.');
    });
  });

  it('its own line counts: a ledger that fits with it, and one a byte longer', async () => {
    const most = 16 * 1024 * 1024;
    // Of `size` bytes, in one good line.
    const ledgerOf = (size: number): string => {
      const around = jsonl([said('comment', 11, '')]).length;
      return jsonl([said('comment', 11, 'x'.repeat(size - around))]);
    };
    let added = 0;
    await withWorld({ ledger: ledgerOf(1000) }, async (world) => {
      ended(await world.onComment(world.comment(ASK)));
      added = Buffer.byteLength(await world.at('show', `${BRANCH}:${world.ledger}`)) - 1000;
    });
    assert.ok(added > 0);
    await withWorld({ ledger: ledgerOf(most - added) }, async (world) => {
      const parent = await world.head();
      await launched(world, await world.onComment(world.comment(ASK)), parent, 'reviewer');
      assert.equal(Number(await world.at('cat-file', '-s', `${BRANCH}:${world.ledger}`)), most);
    });
    await withWorld({ ledger: ledgerOf(most - added + 1) }, async (world) => {
      await refusedComment(world, 'The item\'s ledger cannot be read: it is over 16 MiB.');
    });
  });

  it('refused, by its number: a last line with no line break', async () => {
    await withWorld({ ledger: `${jsonl([good])}${JSON.stringify(good)}` }, async (world) => {
      await refusedComment(world, 'The item\'s ledger cannot be read: line 2.');
    });
  });
});

describe('the push (§7.3)', { concurrency: CONCURRENCY }, () => {
  for (const when of ['before', 'during'] as const) {
    it(`refused once, the branch moved ${when} it: recorded on the new head`, async () => {
      await withWorld({}, async (world) => {
        const old = await world.head();
        await world.moveBranch(1, when);
        const job = await world.onComment(world.comment(ASK));
        ended(job);
        const parent = (await world.at('rev-parse', `${BRANCH}^`)).trim();
        assert.notEqual(parent, old);
        await launched(world, job, parent, 'reviewer');
        assert.equal((await world.lines()).length, 1);
      });
    });

    it(`refused three times, the branch moved ${when} each: said, and nothing launched`,
      async () => {
        await withWorld({}, async (world) => {
          await world.moveBranch(3, when);
          const comment = world.comment(ASK);
          const job = await world.onComment(comment);
          ended(job);
          assert.equal(job.output('launch'), '');
          assert.ok(replyOn(world, source(comment)).includes(THREE));
          assert.equal(await world.at('ls-tree', '-r', '--name-only', BRANCH, '--',
            world.ledger), '', 'no line on the forge');
          assert.equal(job.calls.filter(({ program, args }) =>
            program === 'git' && args.includes('push')).length, 3);
        });
      });
  }

  const moves: [string, Record<string, string>, string][] = [
    ['a protected file', { '.github/new.md': 'A.\n' }, PROTECTED],
    ['the item approved', { [elementPath(TASK)]: element(TASK, 'approved') },
      'The item is at approved, where no agent answers.'],
    ['a pause', { [ledgerPath(TASK)]: jsonl([said('pause', 11, 'A reason.')]) }, PARKED],
  ];
  for (const [name, files, text] of moves) {
    it(`refused once, the new head holding ${name}: every check is made again`, async () => {
      await withWorld({}, async (world) => {
        const old = await world.head();
        const moved = await world.commit(files);
        await world.push(`${BRANCH}:refs/heads/aside`);
        world.moveOnPush(moved);
        const comment = world.comment(ASK);
        const job = await world.onComment(comment);
        assert.notEqual(await world.head(), old, 'the branch moved during the push');
        await refused(world, job, moved, source(comment), text);
      });
    });
  }

  it('is a lease on the branch\'s full name and the commit read, never a plain force', async () => {
    await withWorld({}, async (world) => {
      const head = await world.head();
      const job = await world.onComment(world.comment(ASK));
      ended(job);
      const push = job.calls.find(({ program, args }) =>
        program === 'git' && args.includes('push'));
      assert.ok(push !== undefined);
      assert.ok(push.args.includes(`--force-with-lease=refs/heads/${BRANCH}:${head}`));
      assert.ok(!push.args.some((each) => each === '--force' || each === '-f'
        || each.startsWith('+')));
    });
  });
});

describe('the token and the refs (§4, D4)', { concurrency: CONCURRENCY }, () => {
  it('is in no argument, no file and no process but gh and the fetches and pushes', async () => {
    await withWorld({}, async (world) => {
      const job = await world.onComment(world.comment(ASK),
        { env: { GITHUB_TOKEN: FORGE_TOKEN } });
      ended(job);
      const seen = new Set<string>();
      for (const { program, args, env } of job.calls) {
        assert.ok(!args.join('\n').includes(FORGE_TOKEN), `${program}: an argument`);
        const holding = Object.keys(env).filter((key) => env[key]?.includes(FORGE_TOKEN));
        const reaches = program === 'git' && args.some((each) => each === 'fetch'
          || each === 'push');
        assert.deepEqual(holding, program === 'gh' ? ['GH_TOKEN']
          : reaches ? ['WINGFOIL_FORGE_TOKEN'] : [], `${program} ${args.join(' ')}`);
        assert.equal(env['GIT_LFS_SKIP_SMUDGE'], '1', program);
        if (reaches) assert.equal(env['GIT_TERMINAL_PROMPT'], '0');
        seen.add(reaches ? args.find((each) => each === 'fetch' || each === 'push') ?? ''
          : program);
      }
      for (const each of ['gh', 'git', 'wingfoil', 'fetch', 'push']) {
        assert.ok(seen.has(each), each);
      }
      assert.deepEqual(filesWith(join(job.temp, '..', 'workspace'), FORGE_TOKEN), []);
      assert.deepEqual(filesWith(job.temp, FORGE_TOKEN), []);
      assert.deepEqual(filesWith(join(job.temp, '..', 'home'), FORGE_TOKEN), []);
      assert.ok(!(job.stdout + job.stderr).includes(FORGE_TOKEN));
    });
  });

  it('every fetch takes no tag and no submodule', async () => {
    await withWorld({}, async (world) => {
      const job = await world.onComment(world.comment(ASK));
      ended(job);
      const fetches = job.calls.filter(({ program, args }) =>
        program === 'git' && args.includes('fetch'));
      assert.ok(fetches.length > 0);
      for (const { args } of fetches) {
        assert.ok(args.includes('--no-tags') && args.includes('--no-recurse-submodules'),
          args.join(' '));
      }
    });
  });

  it('tags named like the branches are not read', async () => {
    await withWorld({}, async (world) => {
      const head = await world.head();
      await world.git('switch', '--quiet', '--create', 'other', TRUNK);
      await world.commit({ [elementPath(TASK)]: element(TASK, 'approved'),
        '.github/wingfoil-members.json': JSON.stringify(trust()) });
      const names = [TRUNK, BRANCH].flatMap((name) => [name, `origin/${name}`]);
      for (const name of names) await world.git('tag', name, 'other');
      await world.push(...names.map((name) => `refs/tags/${name}`));
      await launched(world, await world.onComment(world.comment(ASK)), head, 'reviewer');
    });
  });
});

describe('a fault, and the environment (§3.3, §4, D3)', { concurrency: CONCURRENCY }, () => {
  /** Exit `status`, with no reply, no line and no launch. */
  async function stopped(world: World, job: JobRun, status: number): Promise<void> {
    ended(job, status);
    assert.equal(job.output('launch'), '');
    assert.deepEqual(world.posted(), []);
    assert.equal(await world.at('ls-tree', '-r', '--name-only', BRANCH, '--', world.ledger), '');
  }

  it('a second attempt does nothing', async () => {
    await withWorld({}, async (world) => {
      const head = await world.head();
      const job = await world.onComment(world.comment(ASK), { attempt: 2 });
      assert.equal(job.output('launch'), '');
      assert.deepEqual(world.posted(), []);
      assert.equal(await world.head(), head);
      assert.deepEqual(job.calls.filter(({ program }) => program === 'gh'), []);
    });
  });

  for (const name of ['WINGFOIL_FORGE_TOKEN', 'CONVERSATION_LOGIN', 'CONVERSATION_BRANCH',
    'CONVERSATION_NUMBER', 'CONVERSATION_KIND', 'CONVERSATION_SOURCE',
    'CONVERSATION_REPOSITORY']) {
    it(`exit 2, naming it, before anything else: ${name} missing or empty`, async () => {
      await withWorld({}, async (world) => {
        const comment = world.comment(ASK);
        for (const value of [undefined, '']) {
          const job = await world.onComment(comment, { env: { [name]: value } });
          await stopped(world, job, 2);
          assert.ok(job.stderr.includes(name), job.stderr);
          assert.deepEqual(job.calls.filter(({ program }) => program === 'gh'), []);
        }
      });
    });
  }

  for (const without of ['git', 'gh', 'wingfoil'] as const) {
    it(`exit 2: no ${without} on the machine`, async () => {
      await withWorld({}, async (world) => {
        await stopped(world, await world.onComment(world.comment(ASK), { without }), 2);
      });
    });
  }

  it('the merge gate\'s completion does nothing, until block (d)', async () => {
    await withWorld({}, async (world) => {
      const head = await world.head();
      await dropped(world, await world.receive('workflow_run',
        gateRunEvent(world.forge, world.pull),
        { number: world.pull, kind: 'gate', source: head }), head);
    });
  });

  it('exit 2: a token the forge refuses', async () => {
    await withWorld({}, async (world) => {
      const job = await world.onComment(world.comment(ASK),
        { env: { WINGFOIL_FORGE_TOKEN: 'fixture-revoked' } });
      await stopped(world, job, 2);
      assert.ok(!(job.stdout + job.stderr).includes('fixture-revoked'));
    });
  });

  it('exit 2: a shallow clone', async () => {
    await withWorld({}, async (world) => {
      const job = await world.onComment(world.comment(ASK), { prepare: async (workspace) => {
        const folder = join(workspace, 'repository');
        const url = await gitAt(folder, 'remote', 'get-url', 'origin');
        rmSync(folder, { recursive: true });
        await gitAt(workspace, 'clone', '--quiet', '--depth', '1', '--no-single-branch',
          `file://${world.origin}`, folder);
        await gitAt(folder, 'remote', 'set-url', 'origin', url.trim());
      } });
      await stopped(world, job, 2);
      assert.match(job.stderr, /shallow/);
    });
  });

  it('exit 2: the reply cannot be posted', async () => {
    await withWorld({ state: 'approved' }, async (world) => {
      world.forge.fail('comment.create', 'always');
      await stopped(world, await world.onComment(world.comment(ASK)), 2);
    });
  });

  it('exit 1: the trust file, and dna.yaml, that cannot be read', async () => {
    await withWorld({ trust: '{' }, async (world) => {
      await stopped(world, await world.onComment(world.comment(ASK)), 1);
    });
    await withWorld({ trunk: { '.wingfoil/dna.yaml': 'team: [\n' } }, async (world) => {
      await stopped(world, await world.onComment(world.comment(ASK)), 1);
    });
  });

  const task = '  task:\n    path: docs/memory/task/{id}.md\n';
  const memories: [string, string][] = [
    ['has no path', '  task:\n'],
    ['has a tab on its line', '  task: \t\n    path: docs/memory/task/{id}.md\n'],
    ['has an anchor', '  task: &task\n    path: docs/memory/task/{id}.md\n'],
    ['has a tag', '  task: !!map\n    path: docs/memory/task/{id}.md\n'],
    ['is a flow mapping', '  task: { path: "docs/memory/task/{id}.md" }\n'],
    ['has its path anchored', '  task:\n    path: &where docs/memory/task/{id}.md\n'],
    ['has its path tagged', '  task:\n    path: !!str docs/memory/task/{id}.md\n'],
    ['has null for its path', '  task:\n    path: null\n'],
    ['has Null for its path', '  task:\n    path: Null\n'],
    ['has NULL for its path', '  task:\n    path: NULL\n'],
    ['has ~ for its path', '  task:\n    path: ~\n'],
  ];
  for (const [name, text] of memories) {
    it(`exit 1, before anything is recorded: a type of memory.yaml ${name}`, async () => {
      await withWorld({ memory: (all) => {
        assert.ok(all.includes(task));
        return all.replace(task, text);
      } }, async (world) => {
        const job = await world.onComment(world.comment(ASK));
        await stopped(world, job, 1);
        assert.match(job.stderr, /memory\.yaml/, 'its own reader finds it, not WingFoil');
      });
    });
  }

  it('exit 1, nothing recorded: a type of memory.yaml has its path an alias', async () => {
    await withWorld({ memory: (all) => {
      assert.ok(all.includes(task) && all.includes('\ntypes:\n'));
      return all.replace('\ntypes:\n', '\nx-where: &where docs/memory/task/{id}.md\ntypes:\n')
        .replace(task, '  task:\n    path: *where\n');
    } }, async (world) => {
      await stopped(world, await world.onComment(world.comment(ASK)), 1);
    });
  });

  it('a type\'s path between quotes is read', async () => {
    await withWorld({ memory: (all) => all.replace(task,
      '  task:\n    path: "docs/memory/task/{id}.md"\n') }, async (world) => {
      const head = await world.head();
      await launched(world, await world.onComment(world.comment(ASK)), head, 'reviewer');
    });
  });
});
