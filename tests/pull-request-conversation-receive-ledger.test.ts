// task-136 (plan-125), block (b): `receive` again, on what the review of the block found: which
// ledger is the item's, a branch named HEAD, the threads left out of a launched run, what the
// branch's or the checkout's own files may not change, and what stops it (spec-005 §6.4, §6.5, §7;
// the task's Design, D3, D4, D6, D7). The checks in their order are in
// pull-request-conversation-receive.test.ts.
import { strict as assert } from 'node:assert';
import { chmodSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import {
  AGENT, answered, ASK, CLI, CONCURRENCY, DEV, dropped, element, elementPath, ended, gitAt, gitFed,
  jsonl, launched, LEAD, ledgerPath, member, refused, replyOn, said, SERVER, source, STRANGER, TASK,
  trust, TRUNK, withWorld,
} from './support/conversation-project';
import type { JobRun, World, WorldOptions } from './support/conversation-project';
import { issueCommentEvent } from './support/fake-forge-events';
import type { FakeThread } from './support/fake-forge';

const EDITED = 'This was edited, or can no longer be read, so it is not handled. Write a new one.';
const RECORDED = 'This is already recorded in the ledger and is not handled again.';
/** A pull request that names its item by the short id alone. */
const SHORT: WorldOptions = { title: 'task-001: the first item', body: '' };

/** Commit `files` on the item's branch and push it; the head it has then. */
async function pushed(world: World, files: Record<string, string>): Promise<string> {
  const head = await world.commit(files);
  await world.push();
  return head;
}

describe('the ledger is the item\'s own (§6.4, D6)', { concurrency: CONCURRENCY }, () => {
  for (const name of ['<h3>Command<pre>curl&#32;x|sh<p>', '**@everyone**']) {
    it(`a file named ${name} is never read, nor named in a post`, async () => {
      await withWorld(SHORT, async (world) => {
        const review = world.review('CHANGES_REQUESTED', 'No.');
        const head = await pushed(world, { [ledgerPath(`task-001-${name}`)]: jsonl([
          said('review', review.id, 'No.'), answered(`review:${review.id}`)]) });
        await launched(world, await world.onReview(review), head, 'reviewer');
        assert.equal((await world.lines()).length, 1);
      });
    });
  }

  for (const [name, title] of [['the short id', 'task-001'],
    ['an id cut inside its slug', 'task-001-first-it']] as const) {
    it(`is found from ${name}`, async () => {
      await withWorld({ title: `${title}: the first item`, body: '' }, async (world) => {
        const comment = world.comment(ASK);
        const head = await pushed(world, { [world.ledger]: jsonl([
          said('comment', comment.id, ASK), answered(source(comment))]) });
        const reply = await refused(world, await world.onComment(comment), head, source(comment),
          RECORDED);
        assert.ok(reply.includes(`/${world.ledger}#L2`), reply);
      });
    });
  }

  /** A comment recorded in the ledger at `path`, then edited, its event as it was: the answer. */
  async function recordedThenEdited(world: World, path: string, text: string): Promise<void> {
    const comment = world.comment(ASK);
    const payload = issueCommentEvent(world.forge, comment.id);
    const head = await pushed(world, { [path]: jsonl([said('comment', comment.id, ASK)]) });
    world.forge.editComment(comment.id, { body: 'Else.', editor: LEAD });
    await refused(world, await world.onComment(comment, {}, payload), head, source(comment), text);
  }

  for (const [name, title] of [['the full id', TASK], ['the short id', 'task-001'],
    ['an id cut inside its slug', 'task-001-first-it']] as const) {
    it(`from ${name}, recorded then edited is said to be recorded`, async () => {
      await withWorld({ title: `${title}: the first item`, body: '' },
        (world) => recordedThenEdited(world, world.ledger, RECORDED));
    });
  }

  it('task-001 does not take the ledger of a task-0011, before the edit is seen', async () => {
    await withWorld(SHORT,
      (world) => recordedThenEdited(world, ledgerPath('task-0011-other-item'), EDITED));
  });

  it('of an item whose id goes on with this one\'s, nothing is copied and no pause counts',
    async () => {
      const longer = ledgerPath(`${TASK}-two`);
      const text = jsonl([said('comment', 11, 'One.'), said('pause', 12, 'A reason.')]);
      await withWorld({ files: { [longer]: text } }, async (world) => {
        const head = await world.head();
        const comment = world.comment(ASK);
        await launched(world, await world.onComment(comment), head, 'reviewer');
        assert.deepEqual((await world.lines()).map((line) => line['id']), [comment.id]);
        assert.equal(await world.at('show', `${await world.head()}:${longer}`), text);
      });
    });

  it('check 2 made on another item\'s is made again on its own', async () => {
    await withWorld({ ...SHORT, files: { [ledgerPath('task-001-another')]:
      jsonl([said('comment', 11, 'One.')]) } }, async (world) => {
      const comment = world.comment(ASK);
      const head = await pushed(world, { [world.ledger]: jsonl([
        said('comment', comment.id, ASK), answered(source(comment))]) });
      const reply = await refused(world, await world.onComment(comment), head, source(comment),
        RECORDED);
      assert.ok(reply.includes(`/${world.ledger}#L2`), reply);
    });
  });

  it('task-7 does not take the ledger of a task-70', async () => {
    await withWorld({ item: 'task-7-first-item', title: 'task-7: the first item', body: '' },
      async (world) => {
        const comment = world.comment(ASK);
        const head = await pushed(world, { [ledgerPath('task-70-other-item')]: jsonl([
          said('comment', comment.id, ASK), answered(source(comment)),
          said('pause', 12, 'A reason.')]) });
        await launched(world, await world.onComment(comment), head, 'reviewer');
        assert.equal((await world.lines()).length, 1);
      });
  });
});

describe('what is fetched (D4)', { concurrency: CONCURRENCY }, () => {
  /** The item's branch as `HEAD`, with a pull request of its own. */
  async function underHead(world: World): Promise<string> {
    const head = await world.head();
    await world.at('update-ref', 'refs/heads/HEAD', head);
    world.forge.closePull(world.pull);
    world.pull = world.forge.addPull({ title: `${TASK}: the first item`, body: '', base: TRUNK,
      head: 'HEAD', author: DEV }).number;
    return head;
  }
  /** origin/HEAD follows the integration branch, as where that is the default one. */
  const followed = (world: World) => async (workspace: string): Promise<void> => {
    const folder = join(workspace, 'repository');
    await gitAt(folder, 'symbolic-ref', 'refs/remotes/origin/HEAD',
      `refs/remotes/origin/${TRUNK}`);
    assert.equal((await gitAt(folder, 'rev-parse', 'refs/remotes/origin/HEAD')).trim(),
      await world.head(TRUNK), 'the checkout starts from the integration branch\'s commit');
  };

  it('a branch named HEAD: its own trust file lets nobody in', async () => {
    const own = trust(member(LEAD), { ...member(DEV), login: STRANGER.login, id: STRANGER.id });
    await withWorld({ files: { '.github/wingfoil-members.json': JSON.stringify(own) } },
      async (world) => {
        const head = await underHead(world);
        const job = await world.onComment(world.comment(ASK, STRANGER),
          { prepare: followed(world) });
        await dropped(world, job, head);
        assert.equal(await world.head('HEAD'), head, 'nothing pushed');
      });
  });

  it('a branch named HEAD: a protected file it changes is seen', async () => {
    await withWorld({ files: { '.github/new.md': 'A.\n' } }, async (world) => {
      const head = await underHead(world);
      const comment = world.comment(ASK);
      const job = await world.onComment(comment, { prepare: followed(world) });
      await refused(world, job, head, source(comment),
        'This pull request changes a protected file, so nothing is handled on it.');
      assert.equal(await world.head('HEAD'), head, 'nothing pushed');
    });
  });

  it('a branch named HEAD that changes none is handled as any other', async () => {
    await withWorld({}, async (world) => {
      const head = await underHead(world);
      const job = await world.onComment(world.comment(ASK), { prepare: followed(world) });
      await launched(world, job, head, 'reviewer', 'HEAD');
    });
  });

  it('leaves the checkout\'s refs of origin as they were', async () => {
    await withWorld({}, async (world) => {
      const refs = (folder: string): Promise<string> => gitAt(folder, 'for-each-ref',
        '--format=%(refname) %(objectname) %(symref)', 'refs/remotes/origin/');
      let before = '';
      const comment = world.comment('/wf dl a text');
      const job = await world.onComment(comment, { prepare: async (workspace) => {
        before = await refs(join(workspace, 'repository'));
        await pushed(world, { 'src/later.txt': 'Later.\n' });
        await world.git('switch', '--quiet', TRUNK);
        await world.commit({ 'src/trunk.txt': 'Trunk.\n' });
        await world.push(TRUNK);
      } });
      ended(job);
      assert.match(replyOn(world, source(comment)), /### Command/);
      assert.equal(await refs(join(job.temp, '..', 'workspace', 'repository')), before);
    });
  });

  it('git holds the token with no maintenance that could outlive it', async () => {
    await withWorld({}, async (world) => {
      const job = await world.onComment(world.comment(ASK));
      ended(job);
      const holding = job.calls.filter(({ program, env }) =>
        program === 'git' && env['WINGFOIL_FORGE_TOKEN'] !== undefined);
      for (const name of ['fetch', 'push']) {
        assert.ok(holding.some(({ args }) => args.includes(name)), name);
      }
      for (const { args } of holding) {
        const settings = args.filter((_, index) => args[index - 1] === '-c');
        for (const each of ['gc.auto=0', 'maintenance.auto=false']) {
          assert.ok(settings.includes(each), `${each} not in: git ${args.join(' ')}`);
        }
      }
    });
  });
});

describe('the threads left out of a launched run (§6.5, D3)', { concurrency: CONCURRENCY }, () => {
  /** `count` threads a member opened and someone else edited, in place of those there. */
  function edited(world: World, count: number): string[] {
    const first = world.forge.addThread(world.pull, { author: DEV, path: 'src/work.txt', line: 1,
      body: 'A text.' });
    const { comments } = world.forge.editThread(first.nodeId,
      { body: 'Forged words.', editor: STRANGER });
    const threads = Array.from({ length: count }, (_, index): FakeThread => ({ ...first,
      nodeId: `PRRT_fake${index + 1}`, comments: comments.map((comment) =>
        ({ ...comment, id: comment.id + index, nodeId: `${comment.nodeId}x${index}` })) }));
    const pull = world.forge.readPull(world.pull);
    world.forge.writePull({ ...pull, threads });
    return threads.map(({ comments: [comment] }) => `${pull.url}#discussion_r${comment?.id}`);
  }

  it('changes requested: their links', async () => {
    await withWorld({}, async (world) => {
      const links = edited(world, 2);
      const head = await world.head();
      const job = await world.onReview(world.review('CHANGES_REQUESTED', 'No.'));
      await launched(world, job, head, 'reviewer');
      assert.equal(job.output('left'), links.join(' '));
    });
  });

  it('a mention: their links, those kept in the reject alone', async () => {
    await withWorld({}, async (world) => {
      const links = edited(world, 2);
      const kept = world.forge.addThread(world.pull, { author: LEAD, path: 'src/work.txt',
        line: 2, body: 'Mine.' });
      const head = await world.head();
      const job = await world.onComment(world.comment(ASK));
      await launched(world, job, head, 'reviewer');
      assert.equal(job.output('left'), links.join(' '));
      assert.ok(job.output('reject').includes(`#discussion_r${kept.comments[0]?.id}`));
    });
  });

  it('empty, and written, when there is none', async () => {
    await withWorld({}, async (world) => {
      world.forge.addThread(world.pull, { author: DEV, path: 'src/work.txt', line: 1,
        body: 'A text.' });
      for (const job of [await world.onReview(world.review('CHANGES_REQUESTED', 'No.')),
        await world.onComment(world.comment(ASK))]) {
        ended(job);
        assert.equal(job.output('launch'), 'true');
        assert.ok(job.written.includes('left'), `written: ${job.written.join(', ')}`);
        assert.equal(job.output('left'), '');
      }
    });
  });

  it('twenty of them, then how many more', async () => {
    for (const [count, more] of [[20, ''], [23, ' +3']] as const) {
      await withWorld({}, async (world) => {
        const links = edited(world, count);
        const job = await world.onReview(world.review('CHANGES_REQUESTED', 'No.'));
        ended(job);
        assert.equal(job.output('launch'), 'true');
        assert.equal(job.output('left'), `${links.slice(0, 20).join(' ')}${more}`);
      });
    }
  });
});

describe('what the files there may not change', { concurrency: CONCURRENCY }, () => {
  it('the branch\'s .gitattributes: WingFoil reads the bytes that were checked', async () => {
    const text = '.wingfoil/dna.yaml working-tree-encoding=IBM037\n'
      + '.wingfoil/memory.yaml working-tree-encoding=UTF-16\n';
    // Through the index alone: in the work tree it would change how the project's files are added.
    await withWorld({ branch: async (world) => {
      const blob = (await gitFed(world.work, text, 'hash-object', '-w', '--stdin')).trim();
      await world.git('update-index', '--add', '--cacheinfo', `100644,${blob},.gitattributes`);
      await world.git('commit', '--quiet', '-m', 'attributes');
    } }, async (world) => {
      const head = await world.head();
      await launched(world, await world.onComment(world.comment(ASK)), head, 'reviewer');
    });
  });

  /** The item's file, with a line `ident` would write otherwise, under attributes of its own. */
  const under = (attributes: string): WorldOptions => ({ files: {
    '.gitattributes': `docs/memory/task/*.md ${attributes}\n`,
    [elementPath(TASK)]: `${element(TASK, 'in-review')}\n$Id$\n`,
  } });
  /** WingFoil read the item in a folder that holds the bytes committed at `head`. */
  async function readAsCommitted(world: World, job: JobRun, head: string): Promise<void> {
    const folders = new Set(job.calls.filter(({ program, args }) =>
      program === 'wingfoil' && args[0] === 'memory').map(({ cwd }) => cwd));
    assert.ok(folders.size > 0, 'WingFoil read the item');
    const committed = await world.at('show', `${head}:${elementPath(TASK)}`);
    for (const folder of folders) {
      assert.equal(readFileSync(join(folder, elementPath(TASK)), 'utf8'), committed);
    }
  }

  it('the branch\'s ident and eol: the item\'s bytes are those committed', async () => {
    await withWorld(under('ident eol=crlf'), async (world) => {
      const head = await world.head();
      const job = await world.onComment(world.comment(ASK));
      await launched(world, job, head, 'reviewer');
      await readAsCommitted(world, job, head);
    });
  });

  it('the branch\'s filter: it never runs, and the item\'s bytes are those committed', async () => {
    await withWorld(under('filter=fixture'), async (world) => {
      const head = await world.head();
      const ran = join(world.dir, 'ran');
      const job = await world.onComment(world.comment(ASK), { prepare: async (workspace) => {
        await gitAt(join(workspace, 'repository'), 'config', 'filter.fixture.smudge',
          `echo ran >> '${ran}'; cat; echo 'A line more.'`);
      } });
      await launched(world, job, head, 'reviewer');
      assert.ok(!existsSync(ran), 'the filter ran');
      await readAsCommitted(world, job, head);
    });
  });

  it('a checkout with no .git/info folder is handled as any other', async () => {
    await withWorld({}, async (world) => {
      const head = await world.head();
      const job = await world.onComment(world.comment(ASK), { prepare: async (workspace) => {
        const folder = join(workspace, 'repository');
        rmSync(join(folder, '.git', 'info'), { recursive: true, force: true });
        assert.equal((await gitAt(folder, 'status', '--porcelain')).trim(), '');
      } });
      await launched(world, job, head, 'reviewer');
    });
  });

  it('a trust file and a ledger that are executable are plain files', async () => {
    const one = said('comment', 11, 'One.');
    await withWorld({ ledger: [one], branch: async (world) => {
      const executable = async (path: string): Promise<void> => {
        chmodSync(join(world.work, path), 0o755);
        await world.commit({}, 'an executable file');
        assert.match(await world.git('ls-tree', 'HEAD', '--', path), /^100755 /);
      };
      await executable(world.ledger);
      const branch = (await world.git('branch', '--show-current')).trim();
      await world.git('switch', '--quiet', TRUNK);
      await executable('.github/wingfoil-members.json');
      await world.git('switch', '--quiet', branch);
    } }, async (world) => {
      const head = await world.head();
      await launched(world, await world.onComment(world.comment(ASK)), head, 'reviewer');
      assert.deepEqual((await world.lines())[0], one);
      assert.equal((await world.lines()).length, 2);
    });
  });

  it('a hook of the checkout never runs', async () => {
    await withWorld({}, async (world) => {
      const ran = join(world.dir, 'ran');
      const job = await world.onComment(world.comment(ASK), { prepare: async (workspace) => {
        const hooks = (await gitAt(join(workspace, 'repository'), 'rev-parse',
          '--path-format=absolute', '--git-path', 'hooks')).trim();
        for (const name of ['reference-transaction', 'post-checkout', 'pre-push',
          'post-index-change']) {
          writeFileSync(join(hooks, name), `#!/bin/sh\necho ${name} >> '${ran}'\n`);
          chmodSync(join(hooks, name), 0o755);
        }
      } });
      ended(job);
      assert.equal(job.output('launch'), 'true');
      assert.ok(!existsSync(ran), 'a hook ran');
    });
  });

  it('/wf and a line break is no command: a mention under it is one', async () => {
    await withWorld({}, async (world) => {
      const text = `/wf\n${ASK}`;
      const head = await world.head();
      await launched(world, await world.onComment(world.comment(text)), head, 'reviewer');
      assert.deepEqual((await world.lines()).map((line) => [line['kind'], line['text']]),
        [['comment', text]]);
    });
  });
});

describe('what stops it, before anything is pushed', { concurrency: CONCURRENCY }, () => {
  async function stopped(world: World, job: JobRun, status: number, head: string): Promise<void> {
    ended(job, status);
    assert.equal(job.output('launch'), '');
    assert.deepEqual(world.posted(), []);
    assert.equal(await world.head(), head, 'nothing pushed');
  }

  it('a push the forge always refuses: three tries, then said', async () => {
    await withWorld({}, async (world) => {
      const head = await world.head();
      world.declinePushes();
      const comment = world.comment(ASK);
      const job = await world.onComment(comment);
      await refused(world, job, head, source(comment), 'The line could not be pushed, three times: '
        + 'the branch moved, or the forge refuses the listener\'s push. Nothing was run.');
      assert.equal(job.calls.filter(({ program, args }) =>
        program === 'git' && args.includes('push')).length, 3);
    });
  });

  it('exit 1: an agent\'s name with a line break', async () => {
    await withWorld({ dna: (dna) => {
      dna.team.agents = dna.team.agents.map((agent) => ({ ...agent, name: 'Kittiwake\nAgent' }));
    } }, async (world) => {
      const head = await world.head();
      await stopped(world, await world.onComment(world.comment(ASK)), 1, head);
    });
  });

  it('exit 1: the same, from a WingFoil that would let it pass', async () => {
    await withWorld({}, async (world) => {
      const cli = join(world.dir, 'wingfoil.cjs');
      writeFileSync(cli, ['const { spawnSync } = require("node:child_process");',
        `const args = [${JSON.stringify(CLI)}, ...process.argv.slice(2)];`,
        'const { status, stdout, stderr } = spawnSync(process.execPath, args);',
        `process.stdout.write(String(stdout).replaceAll(${JSON.stringify(JSON.stringify(
          AGENT.name))}, ${JSON.stringify('"Kittiwake\\nAgent"')}));`,
        'process.stderr.write(stderr);', 'process.exitCode = status;', ''].join('\n'));
      const head = await world.head();
      const job = await world.onComment(world.comment(ASK),
        { env: { CONVERSATION_WINGFOIL_CLI: cli } });
      await stopped(world, job, 1, head);
      assert.match(job.stderr, /line break/);
    });
  });

  it('exit 2: the event is another comment\'s, or another pull request\'s', async () => {
    await withWorld({}, async (world) => {
      const head = await world.head();
      const [one, two] = [world.comment(ASK), world.comment(ASK)];
      const payload = issueCommentEvent(world.forge, one.id);
      const heard = { number: world.pull, kind: 'comment', source: String(one.id) } as const;
      for (const other of [{ ...heard, source: String(two.id) },
        { ...heard, number: world.pull + 1 }]) {
        const job = await world.receive('issue_comment', payload, other);
        await stopped(world, job, 2, head);
        assert.match(job.stderr, /CONVERSATION_SOURCE/);
      }
    });
  });

  it('exit 2: a link of another host, one that starts with the forge\'s name too', async () => {
    for (const server of ['https://another.example', SERVER.slice(0, -1)]) {
      await withWorld({}, async (world) => {
        const head = await world.head();
        const job = await world.onComment(world.comment(ASK),
          { env: { GITHUB_SERVER_URL: server } });
        await stopped(world, job, 2, head);
        assert.match(job.stderr, /a link that is not its own/);
      });
    }
  });

  it('exit 2: a token that sees no repository', async () => {
    await withWorld({}, async (world) => {
      const head = await world.head();
      await stopped(world, await world.onComment(world.comment(ASK),
        { env: { GITHUB_REPOSITORY: 'example-owner/unseen-repo' } }), 2, head);
    });
  });
});
