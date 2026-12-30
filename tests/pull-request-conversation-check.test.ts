// task-136 (plan-125), block (c): the push check, the fourteen rules of spec-005 §9 as the task's
// Design, D8, reads them, by an agent that controls the bundle and all it holds. Each case hands
// `publish` commits written byte for byte on top of a good answer: one that breaks one rule, and
// beside it one that nearly does. What `publish` posts around them, and the runs of a real
// `wingfoil agent execute`, are in pull-request-conversation-run.test.ts.
import { strict as assert } from 'node:assert';
import { mkdirSync, renameSync, rmSync, symlinkSync, truncateSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';

import {
  AGENT, blocksOf, BRANCH, CONCURRENCY, element, elementPath, ended, gitAt, gitFed, jsonl,
  ledgerPath, OTHER, replyOn, said, TASK, TRUNK,
} from './support/conversation-project';
import type { JobRun } from './support/conversation-project';
import {
  ANOTHER, AS_AGENT, AS_PERSON, Asked, discarded, failuresIn, FROM_REPOSITORY, MOVED, Pool, pushed,
  runLog, runRecord, under, withAsked,
} from './support/conversation-run';
import type { Change, Commit, Handover } from './support/conversation-run';

const working = new Pool({ state: 'in-progress' });
const reviewed = new Pool({ state: 'in-review' });
after(async () => {
  await working.dispose();
  await reviewed.dispose();
});

const ELEMENT = elementPath(TASK);
const LEDGER = ledgerPath(TASK);
const LOG = runLog(TASK);
const PROTECTED = '.github/new.yml';
const DNA = '.wingfoil/dna.yaml';

/** A good answer, then `commits`: handed over and discarded for `rule` alone, at each of them. */
function refuses(name: string, rule: number, commits: Commit[] | ((hands: Handover) =>
Promise<unknown>), { pool = working, files }: { pool?: Pool; files?: string[] } = {}): void {
  it(`refused: ${name}`, () => pool.use(async (asked) => {
    const hands = asked.hands();
    await hands.answer();
    if (typeof commits === 'function') await commits(hands);
    else for (const commit of commits) await hands.commit(commit);
    const reply = await discarded(asked, await hands.published(), rule);
    if (typeof commits !== 'function') {
      assert.deepEqual([...new Set(failuresIn(reply).map(({ commit }) => commit))].sort(),
        hands.commits.slice(1).sort(), 'the commits it names');
    }
    if (files !== undefined) {
      const { blocks, words } = blocksOf(reply);
      const listed = under(blocks, FROM_REPOSITORY);
      for (const file of files) {
        assert.ok(listed.includes(file), `${file} not in:\n${listed}`);
        assert.ok(!words.includes(file), 'never in a sentence');
      }
    }
  }));
}

/** The same, pushed as it is. */
function passes(name: string, commits: Commit[], pool = working): void {
  it(`passes: ${name}`, () => pool.use(async (asked) => {
    const hands = asked.hands();
    await hands.answer();
    for (const commit of commits) await hands.commit(commit);
    await pushed(asked, await hands.published(), hands.head);
  }));
}

/** The ledger's one commit is this, and nothing else is handed over. */
function ledgerCase(name: string, text: (asked: Asked) => string | Buffer): void {
  it(`refused: ${name}`, () => working.use(async (asked) => {
    const hands = asked.hands();
    await hands.ledger(text(asked));
    const reply = await discarded(asked, await hands.published(), 11);
    assert.deepEqual(failuresIn(reply), [{ rule: 11, commit: hands.head }]);
  }));
}

const file = (path: string, change: Change = 'A line.\n'): Commit =>
  ({ files: { [path]: change } });

describe('rule 1: what was handed over', { concurrency: CONCURRENCY }, () => {
  /** Whatever is wrong with the bundle, the reply is rule 1's. */
  function broken(name: string, make: (hands: Handover) => Promise<string | undefined>,
    prepare?: (temp: string) => void): void {
    it(`refused: ${name}`, () => working.use(async (asked) => {
      const hands = asked.hands();
      await hands.answer();
      const bundle = await make(hands);
      const job = await asked.publish({ ...(bundle === undefined ? {} : { bundle }),
        ...(prepare === undefined ? {} : { prepare: (_workspace, temp) => { prepare(temp); } }) });
      await discarded(asked, job, 1);
    }));
  }
  const handed = (temp: string): string => join(temp, 'conversation-run', 'run.bundle');
  /** A tree that no `git add` writes, in the pack as it is. */
  async function malformed(hands: Handover, entries: [string, string, string][]): Promise<string> {
    const { work } = hands.asked.world;
    const raw = Buffer.concat(entries.map(([mode, name, id]) =>
      Buffer.concat([Buffer.from(`${mode} ${name}\0`), Buffer.from(id, 'hex')])));
    const tree = (await gitFed(work, raw, 'hash-object', '-t', 'tree', '-w', '--stdin',
      '--literally')).trim();
    await hands.commit({ tree });
    return hands.bundle();
  }
  const blobOf = async (hands: Handover): Promise<string> => (await gitFed(hands.asked.world.work,
    'A line.\n', 'hash-object', '-w', '--stdin')).trim();

  broken('nothing, the download failed', () => Promise.resolve(undefined));
  broken('a folder of the artifact with another file', () => Promise.resolve(undefined), (temp) => {
    mkdirSync(join(temp, 'conversation-run'));
    writeFileSync(join(temp, 'conversation-run', 'other.bundle'), 'A.\n');
  });
  broken('a link to a good bundle', (hands) => hands.bundle(), (temp) => {
    renameSync(handed(temp), join(temp, 'elsewhere'));
    symlinkSync('../elsewhere', handed(temp));
  });
  broken('a folder in the bundle\'s place', () => Promise.resolve(undefined),
    (temp) => { mkdirSync(handed(temp), { recursive: true }); });
  broken('an empty file', (hands) => hands.bundle(), (temp) => { truncateSync(handed(temp)); });
  broken('another signature', (hands) => hands.bundle({ signature: '# v4 git bundle' }));
  broken('a text before a good bundle\'s signature',
    (hands) => hands.bundle({ signature: '\n# v2 git bundle' }));
  broken('a pack cut short', (hands) => hands.bundle(),
    (temp) => { truncateSync(handed(temp), 200); });
  broken('no HEAD in it',
    (hands) => hands.bundle({ refs: [`${hands.head} refs/heads/${BRANCH}`] }));
  broken('a base the repository does not have',
    (hands) => hands.bundle({ needs: [hands.asked.base, 'a'.repeat(40)] }));
  broken('no commit: its HEAD is the one the run started from',
    (hands) => hands.bundle({ head: hands.asked.base, base: [] }));
  broken('a HEAD that is a tag', async (hands) => {
    const { work } = hands.asked.world;
    const tag = (await gitFed(work, `object ${hands.head}\ntype commit\ntag one\n`
      + `tagger ${AS_AGENT} 1768471200 +0000\n\nA tag.\n`, 'mktag')).trim();
    return hands.bundle({ head: tag });
  });
  broken('a HEAD that is a tree', async (hands) => hands.bundle({
    head: (await gitAt(hands.asked.world.work, 'rev-parse', `${hands.head}^{tree}`)).trim() }));
  broken('a tree with .. in it', async (hands) => {
    const blob = await blobOf(hands);
    const inner = (await gitFed(hands.asked.world.work, `100644 blob ${blob}\tfile\n`, 'mktree'))
      .trim();
    return malformed(hands, [['40000', '..', inner]]);
  });
  broken('a tree with .git in it', async (hands) => {
    const blob = await blobOf(hands);
    const inner = (await gitFed(hands.asked.world.work, `100644 blob ${blob}\tconfig\n`, 'mktree'))
      .trim();
    return malformed(hands, [['40000', '.git', inner]]);
  });
  broken('a tree with one name twice', async (hands) => {
    const blob = await blobOf(hands);
    return malformed(hands, [['100644', 'one', blob], ['100644', 'one', blob]]);
  });
  broken('a commit with two authors', async (hands) => {
    await hands.commit({ author: `${AS_AGENT} 1768471200 +0000\nauthor ${AS_AGENT}` });
    return hands.bundle();
  });

  it('refused: a file that sends git to a repository with the same commits', () => working.use(
    async (asked) => {
      const { world } = asked;
      const hands = asked.hands();
      await hands.answer();
      const other = join(world.dir, `other-${hands.head}.git`);
      await gitAt(world.dir, 'clone', '--quiet', '--bare', world.work, other);
      await gitAt(other, 'update-ref', 'refs/heads/handed', hands.head);
      await gitAt(other, 'symbolic-ref', 'HEAD', 'refs/heads/handed');
      const bundle = join(world.dir, `gitdir-${hands.head}`);
      writeFileSync(bundle, `gitdir: ${other}\n`);
      await discarded(asked, await asked.publish({ bundle }), 1);
    }));

  it('passes: a default branch whose name starts as another ref would', () => withAsked(
    { state: 'in-progress' }, async (asked) => {
      const name = 'base/dev';
      const hands = asked.hands();
      await hands.answer();
      await asked.world.at('update-ref', `refs/heads/${name}`, `refs/heads/${TRUNK}`);
      const job = await hands.published({ env: { CONVERSATION_BRANCH: name },
        prepare: async (workspace) => {
          await gitAt(join(workspace, 'repository'), 'branch', '--move', name);
        } });
      await pushed(asked, job, hands.head);
    }));

  it('passes: the same commits in a bundle of version 3', () => working.use(async (asked) => {
    const hands = asked.hands();
    await hands.answer();
    const bundle = await hands.bundle({ signature: '# v3 git bundle\n@object-format=sha1' });
    await pushed(asked, await asked.publish({ bundle }), hands.head);
  }));

  for (const [size, fits] of [[49, true], [51, false]] as const) {
    it(`${fits ? 'passes' : 'refused'}: a bundle of ${size} MiB`, () => working.use(
      async (asked) => {
        const { work } = asked.world;
        const hands = asked.hands();
        await hands.answer();
        // Bytes that do not compress, the same at each run.
        const object = (await gitAt(work, 'config', 'core.compression', '0').then(() =>
          gitFed(work, noise(size * 1024 * 1024), 'hash-object', '-w', '--stdin'))).trim();
        await hands.commit({ files: { 'src/large.bin': { object } } });
        const job = await hands.published();
        if (fits) await pushed(asked, job, hands.head);
        else await discarded(asked, job, 1);
      }));
  }

  it('the rest of the artifact is ignored: a script, a configuration, hooks', () => working.use(
    async (asked) => {
      const { world } = asked;
      const hands = asked.hands();
      await hands.answer();
      const ran = join(world.dir, 'ran');
      const job = await hands.published({ prepare: (_workspace, temp) => {
        const folder = join(temp, 'conversation-run');
        // As a bare repository looks: git started in it would take its configuration.
        for (const each of ['objects', 'refs', 'hooks']) mkdirSync(join(folder, each));
        const script = `#!/bin/sh\necho ran >> '${ran}'\n`;
        writeFileSync(join(folder, 'HEAD'), 'ref: refs/heads/main\n');
        writeFileSync(join(folder, 'config'), `[core]\n\tfsmonitor = echo >> '${ran}'\n`
          + `\tsshCommand = echo >> '${ran}'\n[credential]\n\thelper = "!echo >> '${ran}'"\n`);
        for (const each of ['run.sh', 'hooks/pre-push', 'hooks/reference-transaction',
          'pull-request-conversation.mjs']) {
          writeFileSync(join(folder, each), script, { mode: 0o755 });
        }
      } });
      await pushed(asked, job, hands.head);
      assert.throws(() => { rmSync(ran); }, /ENOENT/, 'nothing of it ran');
    }));

  it('another reference in the bundle replaces nothing', () => working.use(async (asked) => {
    const hands = asked.hands();
    const good = await hands.answer();
    const bad = await hands.commit(file(PROTECTED));
    const bundle = await hands.bundle({ refs: [`${bad} HEAD`, `${good} refs/replace/${bad}`,
      `${good} refs/heads/${BRANCH}`] });
    await discarded(asked, await asked.publish({ bundle }), 7);
  }));
});

/** Bytes that look random and are the same at each run. */
function noise(length: number): Buffer {
  const bytes = Buffer.allocUnsafe(length);
  let state = 1;
  for (let at = 0; at + 4 <= length; at += 4) {
    state = Math.imul(state ^ (state >>> 15), 0x2c1b3c6d) + 0x9e3779b9 | 0;
    bytes.writeInt32LE(state, at);
  }
  return bytes;
}

describe('rule 2: it descends from the commit receive pushed', { concurrency: CONCURRENCY }, () => {
  it('refused, and nothing else read: another commit in its place, a protected file in it',
    () => working.use(async (asked) => {
      const parent = (await asked.world.at('rev-parse', `${asked.base}^`)).trim();
      const hands = asked.hands();
      await hands.commit({ parents: [parent], files: { [LEDGER]: asked.ledgerText,
        [PROTECTED]: 'A.\n' }, author: AS_PERSON });
      await hands.answer();
      await discarded(asked, await hands.published(), 2);
    }));

  it('refused: a history of its own', () => working.use(async (asked) => {
    const hands = asked.hands();
    const tree = (await gitAt(asked.world.work, 'rev-parse', `${asked.base}^{tree}`)).trim();
    await hands.commit({ parents: [], tree });
    await hands.answer();
    await discarded(asked, await asked.publish({ bundle: await hands.bundle({ base: [] }) }), 2);
  }));

  it('refused: a commit from before it', () => working.use(async (asked) => {
    const hands = asked.hands();
    hands.head = (await asked.world.at('rev-parse', `${asked.base}^`)).trim();
    await discarded(asked, await asked.publish({ bundle: await hands.bundle({ base: [] }) }), 2);
  }));
});

describe('rule 3: one parent, and four headers', { concurrency: CONCURRENCY }, () => {
  refuses('a merge of two commits of the run', 3, async (hands) => {
    const answer = hands.head;
    const side = await hands.commit({ message: 'a side\n' });
    await hands.commit({ parents: [answer, side], message: 'a merge\n' });
  });
  refuses('an encoding header', 3, [{ headers: ['encoding ISO-8859-1'] }]);
  refuses('a signed commit', 3, [{ headers: ['gpgsig -----BEGIN PGP SIGNATURE-----', ' ',
    ' bm90IGEgc2lnbmF0dXJl', ' -----END PGP SIGNATURE-----'] }]);
  refuses('a header of no meaning to git', 3, [{ headers: ['note a word'] }]);
  passes('a header\'s name in the message', [{ message: 'encoding ISO-8859-1\n\ngpgsig no\n' }]);
});

describe('rule 4: the agent\'s identity', { concurrency: CONCURRENCY }, () => {
  const identities: [string, Commit][] = [
    ['another author', { author: AS_PERSON }],
    ['another committer', { committer: AS_PERSON }],
    ['the author\'s name alone another\'s', { author: `Kittiwake Guest <${AGENT.email}>` }],
    ['the author\'s email alone another\'s', { author: `${AGENT.name} <guest@example.com>` }],
    ['the committer\'s name alone another\'s', { committer: `Kittiwake Guest <${AGENT.email}>` }],
    ['the committer\'s email alone another\'s', { committer: `${AGENT.name} <guest@example.com>` }],
    ['the author\'s email, a letter more', { author: `${AGENT.name} <x${AGENT.email}>` }],
    ['an author a .mailmap maps to the agent', { author: AS_PERSON,
      files: { '.mailmap': `${AS_AGENT} ${AS_PERSON}\n` } }],
  ];
  for (const [name, commit] of identities) refuses(name, 4, [commit]);

  passes('the agent\'s, which a .mailmap maps to another', [{
    files: { '.mailmap': `${AS_PERSON} ${AS_AGENT}\n` } }]);

  // What the run writes there is rule 7's alone: no other rule reads it.
  refuses('dna.yaml no longer read as YAML', 7, [file(DNA, 'team: [\n')], { files: [DNA] });
  refuses('dna.yaml naming another agent', 7, async (hands) => {
    const { world, base } = hands.asked;
    await hands.commit(file(DNA, (await world.at('show', `${base}:${DNA}`))
      .replaceAll(AGENT.email, 'new@example.com')));
  });

  it('is the one of dna.yaml where the run started, not the integration branch\'s now', () =>
    withAsked({ state: 'in-progress' }, async (asked) => {
      const { world } = asked;
      await world.git('switch', '--quiet', TRUNK);
      const dna = await world.git('show', `${TRUNK}:.wingfoil/dna.yaml`);
      assert.ok(dna.includes(AGENT.email));
      await world.commit({ '.wingfoil/dna.yaml': dna.replaceAll(AGENT.email, 'new@example.com') });
      await world.push(TRUNK);
      const hands = asked.hands();
      await hands.answer();
      await pushed(asked, await hands.published(), hands.head);
    }));
});

describe('rule 5: the messages', { concurrency: CONCURRENCY }, () => {
  const refused: [string, string][] = [
    ['an operation of WingFoil\'s', `wf(task): submit ${TASK} [in-progress → in-review]\n`],
    ['an operation in capitals', 'WF(task): approve\n'],
    ['a workflow\'s record', 'workflow: finalize delivery build\n'],
    ['a workflow\'s record in another case, after spaces', '  Workflow: adopt\n'],
    ['blank lines before the subject', '\n\n  \nwf(task): submit\n'],
    ['blank lines that end with CRLF before it', '\r\n\r\nwf(task): submit\n'],
    ['an approval', 'The work.\n\nApprover: Kittiwake Lead <lead@kittiwake-rides.example>\n'],
    ['a reason, in small letters', 'The work.\n\nreason: it is good\n'],
    ['a trailer of WingFoil\'s', 'The work.\n\nWingFoil-Operation: approve\n'],
    ['the version\'s trailer in a commit of another file',
      'The work.\n\nWingFoil-Version: 0.3.2\n'],
    ['a trailer after spaces', 'The work.\n\n   Approver: a name\n'],
    ['a trailer in the middle of a paragraph', 'The work.\n\nOne line.\nApprover: a name\nMore.\n'],
    ['a trailer as the first line', 'Approver: a name\n'],
    ['a trailer after a lone CR', 'The work.\n\nOne line.\rApprover: a name\n'],
    ['a trailer after CRLF, with no line break at its end', 'The work.\r\n\r\nReason: one'],
  ];
  for (const [name, message] of refused) refuses(name, 5, [{ message, ...file('src/new.txt') }]);

  passes('words that only look like them', ['wfx(task): one', 'about wf(task): one',
    'workflows: one', 'The work.\n\nApprovers: two\nReasons: two\nThe Approver: one\nWingFoil: one',
    'The work.\n\nCo-Authored-By: An Agent <agent@example.com>\nAI-Model: one',
    'The work\nwf(task): on its second line'].map((message) => ({ message: `${message}\n` })));

  // Far above what the rest of the job takes, far below what a time that grows with the square of
  // the lines does: the job itself has fifteen minutes.
  for (const [name, last, rule] of [['passes', 'The end.', undefined],
    ['refused', 'Approver: a name', 5]] as const) {
    it(`${name}: 200000 blank lines before "${last}", judged at once`, () => working.use(
      async (asked) => {
        const hands = asked.hands();
        await hands.answer();
        await hands.commit({ message: `The work.${'\n'.repeat(200_000)}${last}\n` });
        const bundle = await hands.bundle();
        const start = performance.now();
        const job = await asked.publish({ bundle });
        const seconds = (performance.now() - start) / 1000;
        if (rule === undefined) await pushed(asked, job, hands.head);
        else await discarded(asked, job, rule);
        assert.ok(seconds < 20, `${seconds.toFixed(1)} s`);
      }));
  }

  const version = `agent: record ${TASK}/adhoc/1\n\nWingFoil-Version: 0.3.2\n`;
  passes('the version\'s trailer in a commit of the item\'s run log alone', [
    { message: version, files: { [LOG]: runRecord(TASK) } }]);
  refuses('the same, with another file', 5, [{ message: version,
    files: { [LOG]: runRecord(TASK), 'src/new.txt': 'A.\n' } }]);
  refuses('the same, in a commit that changes nothing', 5, [{ message: version }]);
  refuses('another trailer beside it', 5, [{ message: `${version}WingFoil-Operation: approve\n`,
    files: { [LOG]: runRecord(TASK) } }]);
});

describe('rule 6: plain files alone', { concurrency: CONCURRENCY }, () => {
  refuses('a link added', 6, [file('src/link', { mode: '120000', content: '../README.md' })],
    { files: ['src/link'] });
  refuses('a link out of the repository', 6, [
    file('src/link', { mode: '120000', content: '/etc/hostname' })]);
  refuses('a file that becomes a link', 6, [
    file('src/work.txt', { mode: '120000', content: '../README.md' })],
  { files: ['src/work.txt'] });
  refuses('a submodule', 6, async (hands) => {
    await hands.commit(file('vendor', { mode: '160000', object: hands.asked.base }));
  }, { files: ['vendor'] });
  passes('files added, one executable, one that becomes so, one removed', [
    { files: { 'src/a b/\u00e9.txt': 'A.\n',
      'src/tool.sh': { mode: '100755', content: 'exit\n' } } },
    file('src/work.txt', { mode: '100755', content: 'The work.\n' }), file('src/tool.sh', null)]);

  it('a link that was there is removed: it passes', () => withAsked({ state: 'in-progress',
    branch: async (world) => {
      const id = (await gitFed(world.work, '../README.md', 'hash-object', '-w', '--stdin')).trim();
      await world.git('update-index', '--add', '--cacheinfo', `120000,${id},src/link`);
      await world.git('commit', '--quiet', '-m', 'a link of a person\'s');
    } }, async (asked) => {
    const hands = asked.hands();
    await hands.answer({ 'src/link': null });
    await pushed(asked, await hands.published(), hands.head);
  }));
});

describe('rule 7: no protected file', { concurrency: CONCURRENCY }, () => {
  for (const path of ['.wingfoil/new.txt', '.github/workflows/new.yml', '.GitHub/new.yml',
    '.WINGFOIL/dna.yaml', 'scripts/pull-request-gate.mjs', 'Scripts/Pull-Request-Gate.mjs',
    'scripts/pull-request-conversation.mjs']) {
    refuses(path, 7, [file(path)], { files: [path] });
  }
  refuses('one removed', 7, [file('.wingfoil/roles.yaml', null)],
    { files: ['.wingfoil/roles.yaml'] });
  refuses('one made executable, its text the same', 7, async (hands) => {
    const { world, base } = hands.asked;
    const content = await world.at('show', `${base}:.wingfoil/dna.yaml`);
    await hands.commit(file('.wingfoil/dna.yaml', { mode: '100755', content }));
  });
  refuses('a name with a line break and a rule of its own', 7,
    [file('.github/a\nRule 1: forged\n```\n### Command')]);
  passes('names that only look like them', [{ files: Object.fromEntries(['src/.github/new.yml',
    '.githubx/new.yml', '.wingfoil-notes.txt', 'scripts/pull-request-gate.mjs.txt',
    'src/scripts/pull-request-gate.mjs'].map((path) => [path, 'A.\n'])) }]);

  it('refused: one added and removed by the next commit, both named', () => working.use(
    async (asked) => {
      const hands = asked.hands();
      await hands.answer();
      const commits = [await hands.commit(file(PROTECTED)),
        await hands.commit(file(PROTECTED, null))];
      const reply = await discarded(asked, await hands.published(), 7);
      assert.deepEqual(failuresIn(reply), commits.map((commit) => ({ rule: 7, commit })));
    }));
});

describe('rule 8: the item\'s own element', { concurrency: CONCURRENCY }, () => {
  refuses('a line more in its text', 8, [file(ELEMENT, `${element(TASK, 'in-progress')}More.\n`)],
    { files: [ELEMENT] });
  passes('the text of another element', [file(ANOTHER.path, `${ANOTHER.text}More.\n---\n`)]);

  const notes = `docs/memory/task/notes/${TASK}.md`;
  const named = new Pool({ state: 'in-progress', files: { [notes]: 'Notes.\n' } });
  after(() => named.dispose());
  refuses('a file with the item\'s name, and no id', 8, [file(notes, 'Other notes.\n')],
    { pool: named, files: [notes] });

  // The element in a file of another name, its id written in each form a YAML reader takes.
  const other = 'docs/memory/task/other-name.md';
  for (const id of [TASK, `"${TASK}"`, `!!str ${TASK}`, `${TASK} # note`]) {
    const text = element(TASK, 'in-progress').replace(`\nid: ${TASK}\n`, `\nid: ${id}\n`);
    const elsewhere = new Pool({ state: 'in-progress',
      files: { [ELEMENT]: null, [other]: text } });
    after(() => elsewhere.dispose());
    refuses(`its text, in a file of another name, with id: ${id}`, 8,
      [file(other, `${text}More.\n`)], { pool: elsewhere, files: [other] });
  }

  it('submitted as WingFoil would: rules 5, 8 and 9', () => working.use(async (asked) => {
    const hands = asked.hands();
    await hands.answer();
    await hands.commit({ message: `wf(task): submit ${TASK} [in-progress → in-review]\n`,
      files: { [ELEMENT]: element(TASK, 'in-review') } });
    await discarded(asked, await hands.published(), 5, 8, 9);
  }));
});

describe('rule 9: the elements\' files and frontmatters', { concurrency: CONCURRENCY }, () => {
  const { path, text } = ANOTHER;
  const added = 'docs/memory/task/task-009-new.md';
  refuses('an element added', 9, [file(added, element('task-009-new', 'draft'))],
    { files: [added] });
  refuses('one added in a folder of the type\'s', 9, [file('docs/memory/task/deep/er/new.md')]);
  refuses('one of another type', 9, [file('docs/memory/decision-log/dl-009-new.md')]);
  refuses('one removed', 9, [file(path, null)], { files: [path] });
  refuses('one renamed', 9, [{ files: { [path]: null,
    [path.replace('.md', '-renamed.md')]: text } }]);
  refuses('one moved out of the folder', 9, [{ files: { [path]: null, 'docs/moved.md': text } }]);
  refuses('its state', 9, [file(path, text.replace('status: backlog', 'status: done'))]);
  refuses('a space in its frontmatter', 9, [file(path, text.replace('format: 1', 'format:  1'))]);
  refuses('a key twice', 9, [file(path, text.replace('\n---\n', '\nstatus: done\n---\n'))]);
  refuses('its frontmatter\'s line ends', 9, [file(path, text.replaceAll('\n', '\r\n'))]);
  refuses('its frontmatter removed', 9, [file(path, text.slice(text.indexOf('\n---\n') + 5))]);
  refuses('a blank line before it', 9, [file(path, `\n${text}`)]);
  refuses('a byte order mark before it', 9, [file(path, `\ufeff${text}`)]);
  refuses('a frontmatter changed, then put back', 9, [file(path, text.replace('backlog', 'done')),
    file(path, text)]);
  passes('files that are no element\'s', [{ files: { 'docs/memory/task/notes.txt': 'A.\n',
    'docs/memory/tasks/new.md': 'A.\n', 'docs/new.md': '---\nstatus: done\n---\n' } }]);

  // Elements that are there, their frontmatter in a form that is not the common one.
  const form = (name: string): string => `docs/memory/task/task-010-${name}.md`;
  const common = (name: string): string => element(`task-010-${name}`, 'backlog');
  const forms: Record<string, string> = {
    'opened twice': `---\n${common('twice')}`,
    'opened twice, with CRLF': `---\r\n${common('crlf').replaceAll('\n', '\r\n')}`,
    'after a byte order mark': `\ufeff${common('mark')}`,
    'after a blank line': `\n${common('blank')}`,
    'closed by a line with a space after it': common('space').replace('\n---\n', '\n--- \n'),
  };
  const never = common('never').slice(0, common('never').indexOf('\n---\n') + 1);
  const places = Object.fromEntries([...Object.keys(forms), 'never closed']
    .map((name, index) => [name, form(`${index}`)]));
  const place = (name: string): string => places[name] ?? '';
  const odd = new Pool({ state: 'in-progress', files: Object.fromEntries(
    Object.entries({ ...forms, 'never closed': never }).map(([name, each]) =>
      [place(name), each])) });
  after(() => odd.dispose());
  const done = (each: string): string => each.replace('status: backlog', 'status: done');
  for (const [name, each] of Object.entries(forms)) {
    refuses(`its state, a frontmatter ${name}`, 9, [file(place(name), done(each))],
      { pool: odd, files: [place(name)] });
    passes(`its text alone, a frontmatter ${name}`, [file(place(name), `${each}More.\n`)], odd);
  }
  refuses('its state, a frontmatter never closed', 9, [file(place('never closed'), done(never))],
    { pool: odd });
  refuses('memory.yaml no longer read as YAML: rule 7\'s alone', 7,
    [file('.wingfoil/memory.yaml', 'types: [\n')]);

  it('refused: one that becomes a submodule, then a file again: rule 9 at both', () =>
    working.use(async (asked) => {
      const hands = asked.hands();
      await hands.answer();
      const commits = [
        await hands.commit(file(path, { mode: '160000', object: asked.base })),
        await hands.commit(file(path, text))];
      const reply = await discarded(asked, await hands.published(), 6, 9);
      assert.deepEqual(failuresIn(reply).filter(({ rule }) => rule === 9)
        .map(({ commit }) => commit), commits);
    }));

  it('refused: a submodule that was there becomes a file', () => withAsked({
    state: 'in-progress', branch: async (world) => {
      const id = await world.git('rev-parse', 'HEAD');
      await world.git('update-index', '--add', '--cacheinfo', `160000,${id.trim()},${added}`);
      await world.git('commit', '--quiet', '-m', 'a submodule of a person\'s');
    } }, async (asked) => {
    const hands = asked.hands();
    await hands.answer();
    await hands.commit(file(added));
    await discarded(asked, await hands.published(), 9);
  }));

  const bugs = 'docs/memory/bug/{id}.md';
  const memory = (where: string) => (all: string): string => {
    assert.ok(all.includes(`    path: ${bugs}\n`), 'the fixture\'s path of a bug');
    return all.replace(`    path: ${bugs}\n`, `    path: ${where}\n`);
  };
  it('the folder is the path\'s part before the first {, at any depth', () => withAsked({
    state: 'in-progress', memory: memory('docs/other/b-{id}/bug.md') }, async (asked) => {
    for (const [path, rules] of [['docs/other/one/two.md', [9]], ['docs/otherwise/one.md', []],
      ['docs/memory/bug/one.md', []]] as const) {
      const hands = asked.hands();
      await hands.answer();
      await hands.commit(file(path));
      asked.keep();
      const job = await hands.published();
      if (rules.length > 0) await discarded(asked, job, ...rules);
      else await pushed(asked, job, hands.head);
      await asked.restore();
    }
  }));

  it('exit 1, nothing posted: a type\'s path cannot be read', () => withAsked({
    state: 'in-progress', memory: memory('!!str docs/memory/bug/{id}.md') }, async (asked) => {
    const hands = asked.hands();
    await hands.answer();
    const job = await hands.published();
    ended(job, 1);
    assert.match(job.stderr, /memory\.yaml/);
    assert.deepEqual(asked.world.posted(), []);
    assert.equal(await asked.world.head(), asked.base);
  }));
});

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

  refuses('a file whose name git cannot write', 13, [file(`src/${'n'.repeat(300)}`)]);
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

  it('refused: the branch taken back, the commit no longer in the checkout', () => working.use(
    async (asked) => {
      const { world } = asked;
      const hands = asked.hands();
      await hands.answer();
      const back = (await world.at('rev-parse', `${asked.base}^`)).trim();
      await world.at('update-ref', `refs/heads/${BRANCH}`, back);
      const job = await hands.published({ prepare: async (workspace) => {
        // A clone through the transport, which brings what the branches reach alone.
        const folder = join(workspace, 'repository');
        const url = (await gitAt(folder, 'remote', 'get-url', 'origin')).trim();
        rmSync(folder, { recursive: true });
        await gitAt(workspace, 'clone', '--quiet', '--branch', 'main', `file://${world.origin}`,
          folder);
        await gitAt(folder, 'remote', 'set-url', 'origin', url);
        await assert.rejects(gitAt(folder, 'cat-file', '-e', `${asked.base}^{commit}`));
      } });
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
