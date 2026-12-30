// task-136 (plan-125), block (c): the push check, rules 1 to 9 of spec-005 §9 as the task's Design,
// D8, reads them, by an agent that controls the bundle and all it holds. Each case hands `publish`
// commits written byte for byte on top of a good answer: one that breaks one rule, and beside it
// one that nearly does. Rules 10 to 14 and the reply are in
// pull-request-conversation-check-ledger.test.ts; what `publish` posts around them, and the runs of
// a real `wingfoil agent execute`, in pull-request-conversation-run.test.ts.
import { strict as assert } from 'node:assert';
import { mkdirSync, renameSync, rmSync, symlinkSync, truncateSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { after, describe, it } from 'node:test';

import {
  DNA, ELEMENT, file, LEDGER, LOG, passes, PROTECTED, refuses, untouched, working,
} from './support/conversation-check';
import {
  AGENT, BRANCH, CLI, CONCURRENCY, element, ended, gitAt, gitFed, TASK, TRUNK,
} from './support/conversation-project';
import {
  ANOTHER, AS_AGENT, AS_PERSON, discarded, failuresIn, Pool, pushed, runRecord, withAsked,
} from './support/conversation-run';
import type { Commit, Handover } from './support/conversation-run';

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
    ['a trailer after a vertical tab', 'The work.\n\n\vWingFoil-Phase: a\n'],
    ['a trailer after a form feed', 'The work.\n\n\fApprover: x\n'],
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

  it('exit 1, nothing posted: WingFoil cannot tell where the item is', () => working.use(
    async (asked) => {
      const hands = asked.hands();
      await hands.answer();
      const cli = join(asked.world.dir, 'no-history.cjs');
      writeFileSync(cli, ['const args = process.argv.slice(2);',
        'if (args[0] === "memory" && args[1] === "history") process.exit(1);',
        'const { spawnSync } = require("node:child_process");',
        `process.exitCode = spawnSync(process.execPath, [${JSON.stringify(CLI)}, ...args],`,
        '  { stdio: "inherit" }).status;', ''].join('\n'));
      const job = await hands.published({ env: { CONVERSATION_WINGFOIL_CLI: cli } });
      await untouched(asked, job, 1);
    }));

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
