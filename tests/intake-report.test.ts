import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import { runIntakeReport } from '../src/intake-report-cli';
import {
  CHECK_IDS, CHECK_SHARDS, SHARDS, changelogUrl, checksOf, fetchChangelog, parseChecks, report,
} from '../src/intake-report';
import type { CheckLeg, ReportInput } from '../src/intake-report';
import { FIXTURES, REPO_ROOT } from './support/paths';
import { FROZEN_COMPAT } from './support/published-repo';

const CLI = join(REPO_ROOT, 'dist', 'src', 'intake-report-cli.js');
const CHANGELOG = readFileSync(join(FIXTURES, 'intake', 'report', 'CHANGELOG.md'), 'utf8');
const VERSION = '9.0.1';
const KINDS: Record<string, string> = {
  dna: '.wingfoil/dna.yaml', memory: '.wingfoil/memory.yaml', roles: '.wingfoil/roles.yaml',
  workflows: '.wingfoil/workflows.yaml', workflow: 'a workflow file', directive: 'a directive file',
  'memory-template': 'a Memory template',
};
const SUMS = [`${'a'.repeat(64)}  compat.yaml`];

/** The three shards, and the checks 2 and 3 run besides the tests (task-138). */
const THREE = [1, 2, 3];
const SHARD_TWO_ONLY: readonly string[] = ['scrum-exit', 'kanban-exit', 'bindings-exit'];
const SHARD_THREE_ONLY: readonly string[] = ['runs'];

/** The one shard that runs a check other than `test`. */
function shardOf(id: string): number {
  return SHARD_TWO_ONLY.includes(id) ? 2 : SHARD_THREE_ONLY.includes(id) ? 3 : 1;
}

/** The ids a shard runs, in CHECK_IDS's order: the tests on all, the others on one (task-124). */
function idsOf(shard: number): string[] {
  return CHECK_IDS.filter((id) => id === 'test' || shardOf(id) === shard);
}

/** A verify leg's checks.json: each shard the checks it runs (task-124). */
function legText(node: string, outcome = 'success', shard = 1): string {
  const checks = Object.fromEntries(idsOf(shard).map((id) => [id, outcome]));
  return JSON.stringify({ node, shard, checks });
}

/** The leg as its checks.json gives it; `the checks of a verify leg` read it with parseChecks. */
function leg(node: string, outcome = 'success', shard = 1): CheckLeg {
  return JSON.parse(legText(node, outcome, shard)) as CheckLeg;
}

/** The legs of one Node.js version, in the shards' order. */
function legsOf(node: string): CheckLeg[] {
  return THREE.map((shard) => leg(node, 'success', shard));
}

const SIX = [...legsOf('22.12.0'), ...legsOf('22.21.0')];

/** SIX with Node.js 22.12.0's leg of `shard` replaced, or taken out when `by` is absent. */
function sixWith(shard: number, by?: CheckLeg): CheckLeg[] {
  return SIX.flatMap((one, at) => at !== shard - 1 ? [one] : by === undefined ? [] : [by]);
}

/** The report's line for a Node.js version. */
function nodeLine(markdown: string, node: string): string | undefined {
  return markdown.split('\n').find((line) => line.startsWith(`- verify on Node.js ${node}: `));
}

function input(overrides: Partial<ReportInput> = {}): ReportInput {
  return {
    version: VERSION, class: 'patch', prepare: 'success', verify: 'success', rehearsal: false,
    base: 'b'.repeat(40), sums: SUMS, legs: SIX,
    changelog: { ok: true, text: CHANGELOG }, kinds: KINDS,
    packsByKind: { directive: ['base', 'software'], dna: ['base'] },
    ...overrides,
  };
}

/** The fixture's 9.0.1 section with `extra` lines added at its end. */
function withLines(...extra: string[]): ReportInput {
  const text = CHANGELOG.replace('## [9.0.0]', `${extra.join('\n')}\n\n## [9.0.0]`);
  return input({ changelog: { ok: true, text } });
}

function guidedBy(value: ReportInput, pattern: RegExp): void {
  const result = report(value);
  assert.equal(result.verdict, 'guided');
  assert.ok(result.reasons.some((reason) => pattern.test(reason)),
    `${String(pattern)} in ${JSON.stringify(result.reasons)}`);
}

describe('the bar of "verified" (task-081, plan-065 ruling 2)', () => {
  it('is verified for a patch with fixes only, green checks and a readable section', () => {
    const result = report(input());
    assert.equal(result.verdict, 'verified', JSON.stringify(result.reasons));
    assert.deepEqual(result.reasons, []);
  });

  it('is guided for a prepare or verify result other than success, and a class not patch', () => {
    guidedBy(input({ prepare: 'failure' }), /prepare/);
    guidedBy(input({ verify: 'failure' }), /verify/);
    guidedBy(input({ verify: 'skipped' }), /verify/);
    guidedBy(input({ class: 'minor' }), /class/);
    guidedBy(input({ class: 'major' }), /class/);
    const odd = report(input({ class: '<b>odd</b>' }));
    assert.ok(!odd.markdown.includes('<b>') && odd.reasons.some((one) => one.includes('unknown')));
  });

  it('is guided when the CHANGELOG was not read, or has no section for the version', () => {
    guidedBy(input({ changelog: { ok: false, why: 'HTTP 404' } }), /CHANGELOG could not be read/);
    guidedBy(input({ version: '9.0.3' }), /no section/);
    // The version's dots are matched literally.
    guidedBy(input({ changelog: { ok: true, text: CHANGELOG.replace('## [9.0.1]',
      '## [9x0x1]') } }), /no section/);
  });

  it('is guided by a Removed, Security, Deprecated or unknown heading, or a Breaking one', () => {
    for (const heading of ['### Removed', '### Security', '### Deprecated', '### Notes',
      '### Breaking changes', '#### Breaking: a flag']) {
      guidedBy(withLines(heading, '', '- something.'), /heading/);
    }
  });

  it('accepts Upgrading from with any text, and For contributors', () => {
    const result = report(withLines('### Upgrading from 9.0.x', '', 'Nothing.'));
    assert.equal(result.verdict, 'verified', JSON.stringify(result.reasons));
  });

  it('is guided by any Added or Changed entry, under a sub-heading too', () => {
    guidedBy(withLines('### Added', '', '- A small thing.'), /`Added` or `Changed`/);
    guidedBy(withLines('### Changed', '', '- A message reads better.'), /`Added` or `Changed`/);
    guidedBy(withLines('### Added', '', '#### Memory', '', '- A thing.'),
      /`Added` or `Changed`/);
  });

  it('is guided by the word format or formats on any line', () => {
    for (const line of ['- Refuses an unknown format: key.', '- Reads two formats.',
      '- `--format json` prints less.', 'The FORMAT of a file.']) {
      guidedBy(withLines(line), /format/);
    }
    assert.equal(report(withLines('- A malformed file is refused.')).verdict, 'verified');
  });

  it('is guided by a kind: its key in backticks, its file name, or its description', () => {
    guidedBy(withLines('- `dna` is read again.'), /`dna`/);
    guidedBy(withLines('- A broken roles.yaml is named.'), /`roles`/);
    guidedBy(withLines('- The directive files are listed.'), /`directive`/);
    guidedBy(withLines('- The Memory templates of a type.'), /`memory-template`/);
    guidedBy(withLines('- A workflow file with a tab.'), /`workflow`/);
    // A key inside a longer span is a command, not a kind.
    assert.equal(report(withLines('- `memory history` is faster.')).verdict, 'verified');
    assert.equal(report(withLines('- `wingfoil workflow start` is faster.')).verdict,
      'verified');
  });

  it('gives each reason with the line numbers and never the CHANGELOG\'s text', () => {
    const value = withLines('### Changed', '', '- Secret-looking words: zebra.');
    const result = report(value);
    const text = value.changelog.ok ? value.changelog.text : '';
    const line = text.split('\n').findIndex((one) => one.includes('zebra')) + 1;
    assert.ok(line > 0);
    assert.ok(result.reasons.some((reason) => reason.includes(String(line))),
      JSON.stringify(result.reasons));
    assert.ok(result.reasons.every((reason) => !reason.includes('zebra')));
  });

  it('ends the section at the next release heading, or any other `## ` line', () => {
    // 9.0.0's Added entry is not 9.0.1's.
    assert.equal(report(input()).verdict, 'verified');
    guidedBy(input({ version: '9.0.0' }), /`Added` or `Changed`/);
    const text = CHANGELOG.replace('## [9.0.0]',
      '## Links\n\n### Added\n\n- A link.\n\n## [9.0.0]');
    assert.equal(report(input({ changelog: { ok: true, text } })).verdict, 'verified');
  });
});

describe('the report (task-081)', () => {
  it('names the verdict, class, base, checks per Node.js, sums and packs', () => {
    const { markdown } = report(withLines('- A directive file is named.'));
    assert.match(markdown, /9\.0\.1: guided/);
    assert.match(markdown, /patch/);
    assert.ok(markdown.includes('b'.repeat(40)));
    assert.match(markdown, /Node\.js 22\.12\.0/);
    assert.match(markdown, /Node\.js 22\.21\.0/);
    assert.ok(markdown.includes(SUMS[0] ?? ''));
    assert.match(markdown, /`directive`: base, software/);
    assert.ok(!markdown.startsWith('Rehearsal'));
  });

  it('labels a rehearsal on its first line, never for intake', () => {
    const { markdown } = report(input({ rehearsal: true }));
    assert.equal(markdown.split('\n')[0], 'Rehearsal of 9.0.1: never for intake (dl-042 I1)');
  });

  it('writes unknown, no artifact and no checks when they are missing', () => {
    const { markdown } = report(input({ base: undefined, sums: undefined,
      legs: [leg('22.21.0')] }));
    assert.match(markdown, /unknown/);
    assert.match(markdown, /no artifact/);
    assert.deepEqual(markdown.split('\n').filter((line) => line.endsWith(': no checks')),
      ['22.12.0 shard 1', '22.12.0 shard 2', '22.12.0 shard 3', '22.21.0 shard 2',
        '22.21.0 shard 3'].map((one) => `- verify on Node.js ${one}: no checks`));
  });

  it('fences the section with a fence longer than any backtick run in it', () => {
    const { markdown } = report(withLines('- ```` four ```` and ``` three.'));
    assert.match(markdown, /\n`{5}\n[^]*\n`{5}\n/);
  });

  it('makes CRLF LF and removes control characters other than tab', () => {
    const text = CHANGELOG.replace('A patch with fixes only.',
      'A patch\r\nwith\u0007 fixes\u001b[31m only.\tTab.');
    const { markdown } = report(input({ changelog: { ok: true, text } }));
    assert.ok(markdown.includes('A patch\nwith fixes[31m only.\tTab.'));
    for (const character of ['\r', '\u0007', '\u001b']) {
      assert.ok(!markdown.includes(character), JSON.stringify(character));
    }
  });
});

describe('the checks per Node.js version, from three shards (task-089, task-138)', () => {
  const rest = CHECK_IDS.filter((id) => id !== 'test').map((id) => `${id} success`).join(', ');

  it('reads one line per version, test from every shard, the others from their shard', () => {
    const { markdown } = report(input());
    for (const node of ['22.12.0', '22.21.0']) {
      assert.equal(nodeLine(markdown, node), `- verify on Node.js ${node}: test success, ${rest}`);
    }
    assert.ok(!markdown.includes('no checks'));
  });

  const red = (shard: number, id: string): CheckLeg => {
    const one = leg('22.12.0', 'success', shard);
    return { ...one, checks: { ...one.checks, [id]: 'failure' } };
  };

  // Already green before task-138: the check keeps its shard.
  it('reads feedback-exit from shard 1 (task-132)', () => {
    const line = nodeLine(report(input({ legs: sixWith(1, red(1, 'feedback-exit')) }))
      .markdown, '22.12.0');
    assert.ok(line?.includes(', feedback-exit failure, '), line);
  });

  it('reads three overlays from shard 2, runs from shard 3, lint from shard 1 (task-138)', () => {
    for (const id of [...SHARD_TWO_ONLY, ...SHARD_THREE_ONLY, 'lint']) {
      const shard = shardOf(id);
      const line = nodeLine(report(input({ legs: sixWith(shard, red(shard, id)) })).markdown,
        '22.12.0');
      assert.ok(line?.includes(`, ${id} failure, `),
        `${id} from shard ${String(shard)}: ${line ?? ''}`);
    }
  });

  it('names feedback-exit in each version\'s line (task-100)', () => {
    const { markdown } = report(input());
    for (const node of ['22.12.0', '22.21.0']) {
      assert.ok(nodeLine(markdown, node)?.includes(', feedback-exit success, '), node);
    }
  });

  it('shows test failure when any one shard\'s tests are red', () => {
    for (const shard of THREE) {
      const redOne = parseChecks(JSON.stringify(red(shard, 'test')));
      assert.ok(redOne !== undefined, `the leg of shard ${String(shard)} is read`);
      const line = nodeLine(report(input({ legs: sixWith(shard, redOne) })).markdown, '22.12.0');
      assert.ok(line?.startsWith('- verify on Node.js 22.12.0: test failure, '), line);
    }
  });

  it('shows each absent shard\'s checks missing, test too, and a no checks line (task-124)',
    () => {
      const absent = (shard: number): string => CHECK_IDS.map((id) => `${id} ${id === 'test'
        || idsOf(shard).includes(id) ? 'missing' : 'success'}`).join(', ');
      for (const shard of THREE) {
        const { markdown } = report(input({ legs: sixWith(shard) }));
        assert.equal(nodeLine(markdown, '22.12.0'),
          `- verify on Node.js 22.12.0: ${absent(shard)}`);
        assert.deepEqual(markdown.split('\n').filter((line) => line.endsWith(': no checks')),
          [`- verify on Node.js 22.12.0 shard ${String(shard)}: no checks`]);
      }
    });

  it('drops both legs of one node and shard', () => {
    for (const shard of THREE) {
      const { markdown } = report(input({ legs: [...SIX, leg('22.12.0', 'failure', shard)] }));
      assert.ok(markdown.includes(
        `- verify on Node.js 22.12.0 shard ${String(shard)}: no checks`));
      assert.ok((nodeLine(markdown, '22.12.0') ?? '').includes('test missing'));
    }
  });

  it('leaves the verdict to the verify job\'s result', () => {
    assert.equal(report(input({ legs: [leg('22.12.0', 'failure', 2)] })).verdict, 'verified');
    assert.equal(report(input({ verify: 'failure' })).verdict, 'guided');
  });
});

describe('the shard of each check (task-124, task-138)', () => {
  it('has three shards', () => {
    assert.deepEqual([...SHARDS], THREE);
  });

  it('maps test to every shard, three overlays to 2, runs to 3, every other check to 1', () => {
    const expected = Object.fromEntries(CHECK_IDS.map((id) =>
      [id, id === 'test' ? THREE : [shardOf(id)]]));
    assert.deepEqual({ ...CHECK_SHARDS }, expected);
  });

  it('lists the checks of each shard in CHECK_IDS\'s order', () => {
    const given = checksOf as (shard: number) => string[];
    assert.deepEqual(given(1), idsOf(1));
    assert.deepEqual(given(2), ['test', 'scrum-exit', 'kanban-exit', 'bindings-exit']);
    assert.deepEqual(given(3), ['test', 'runs']);
  });
});

describe('the checks of a verify leg (task-081)', () => {
  it('reads each shard\'s full checks.json (task-124)', () => {
    for (const shard of THREE) {
      assert.deepEqual(parseChecks(legText('22.21.0', 'success', shard)),
        leg('22.21.0', 'success', shard), `shard ${String(shard)}`);
    }
  });

  it('accepts a check only from a shard that runs it (task-124, task-138)', () => {
    const from = (shard: number, id: string): string =>
      JSON.stringify({ node: '22.12.0', shard, checks: { [id]: 'success' } });
    for (const id of CHECK_IDS.filter((one) => one !== 'test')) {
      for (const shard of THREE) {
        const expected = shard === shardOf(id)
          ? { node: '22.12.0', shard, checks: { [id]: 'success' } } : undefined;
        assert.deepEqual(parseChecks(from(shard, id)), expected,
          `${id} from shard ${String(shard)}`);
      }
    }
    for (const shard of THREE) {
      assert.ok(parseChecks(from(shard, 'test')) !== undefined, `test from shard ${String(shard)}`);
    }
  });

  it('reads a valid checks.json', () => {
    assert.deepEqual(parseChecks(JSON.stringify(leg('22.12.0', 'failure'))),
      leg('22.12.0', 'failure'));
  });

  it('reads the shard of a leg (task-089)', () => {
    for (const shard of THREE) {
      assert.equal(parseChecks(legText('22.12.0', 'success', shard))?.shard, shard);
    }
  });

  // Already green before task-138: a shard 3 is refused for now whatever its checks.
  it('refuses a leg without a shard, a shard not of SHARDS, a shard 2 with shard 1\'s checks',
    () => {
      const good = JSON.parse(legText('22.12.0')) as Record<string, unknown>;
      const noShard = { ...good };
      delete noShard['shard'];
      // The checks are `test` alone, which every shard runs, so the shard is what is refused.
      const test = { test: 'success' };
      for (const shard of [0, 4, 1.5, '1', null]) {
        const bad = { ...good, shard, checks: test };
        assert.equal(parseChecks(JSON.stringify(bad)), undefined, JSON.stringify(bad));
      }
      for (const bad of [noShard, { ...good, shard: 2 }, { ...good, shard: 3 }]) {
        assert.equal(parseChecks(JSON.stringify(bad)), undefined, JSON.stringify(bad));
      }
    });

  // Already green before task-138, with the refusal after it: the check keeps its shard.
  it('accepts feedback-exit from shard 1 (task-132)', () => {
    const one = { node: '22.21.0', shard: 1, checks: { 'feedback-exit': 'success' } };
    assert.deepEqual(parseChecks(JSON.stringify(one)), one);
  });

  it('refuses feedback-exit from shard 2 (task-132)', () => {
    const two = { node: '22.21.0', shard: 2, checks: { 'feedback-exit': 'success' } };
    assert.equal(parseChecks(JSON.stringify(two)), undefined);
  });

  // Already green before task-132: CHECK_IDS does not change with the shard.
  it('keeps feedback-exit right after kanban-exit (task-100)', () => {
    const ids: readonly string[] = CHECK_IDS;
    assert.equal(ids.indexOf('feedback-exit'), ids.indexOf('kanban-exit') + 1);
  });

  it('refuses a node not named, an id not of the fixed set, an outcome not known, not JSON', () => {
    const good = leg('22.12.0');
    for (const bad of [{ ...good, node: '20.0.0' },
      { ...good, checks: { ...good.checks, other: 'success' } },
      { ...good, checks: { ...good.checks, test: 'green' } }]) {
      assert.equal(parseChecks(JSON.stringify(bad)), undefined);
    }
    assert.equal(parseChecks('not json'), undefined);
    assert.equal(parseChecks('[]'), undefined);
  });
});

describe('the CHANGELOG fetch (task-081)', () => {
  const ok = (body: string, status = 200): typeof fetch =>
    async () => Promise.resolve(new Response(body, { status }));

  it('reads WingFoil\'s tag, at a URL fixed in code, refusing a redirect', async () => {
    assert.equal(changelogUrl('0.3.2'),
      'https://raw.githubusercontent.com/wingfoil/wingfoil/v0.3.2/CHANGELOG.md');
    const calls: [string, RequestInit | undefined][] = [];
    const fake = (async (url: string, init?: RequestInit) => {
      calls.push([url, init]);
      return Promise.resolve(new Response('text'));
    }) as typeof fetch;
    assert.deepEqual(await fetchChangelog('0.3.2', fake), { ok: true, text: 'text' });
    assert.equal(calls[0]?.[0], changelogUrl('0.3.2'));
    assert.equal(calls[0]?.[1]?.redirect, 'error');
  });

  it('is not read on a status but 200, a redirect, a timeout or over the size bound', async () => {
    assert.deepEqual(await fetchChangelog(VERSION, ok('missing', 404)),
      { ok: false, why: 'HTTP 404' });
    const redirect = (async () => Promise.reject(new TypeError('redirect'))) as typeof fetch;
    assert.equal((await fetchChangelog(VERSION, redirect)).ok, false);
    const hang = ((_url: string, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => { reject(new Error('aborted')); });
      })) as typeof fetch;
    assert.deepEqual(await fetchChangelog(VERSION, hang, { timeoutMs: 20 }),
      { ok: false, why: 'a timeout' });
    assert.deepEqual(await fetchChangelog(VERSION, ok('x'.repeat(2048)), { maxBytes: 1024 }),
      { ok: false, why: 'over the size bound' });
  });
});

describe('the intake:report command (task-081)', () => {
  function tree(): string {
    const dir = mkdtempSync(join(tmpdir(), 'intake-report-test-'));
    writeFileSync(join(dir, 'compat.yaml'), FROZEN_COMPAT);
    writeFileSync(join(dir, 'catalog.yaml'), 'format: 1\npacks:\n  - id: base\n    versions:\n'
      + '      - version: 1.0.0\n        formats: { dna: 1, directive: 1 }\n');
    mkdirSync(join(dir, 'intake'));
    writeFileSync(join(dir, 'intake', 'BASE'), `${'c'.repeat(40)}\n`);
    writeFileSync(join(dir, 'intake', 'SHA256SUMS'), `${SUMS.join('\n')}\n`);
    mkdirSync(join(dir, 'checks', 'verify-22.12.0'), { recursive: true });
    writeFileSync(join(dir, 'checks', 'verify-22.12.0', 'checks.json'),
      JSON.stringify(leg('22.12.0')));
    return dir;
  }
  const fake = (async () => Promise.resolve(new Response(CHANGELOG))) as typeof fetch;

  it('appends the report to the summary and prints one notice or warning line', async () => {
    const dir = tree();
    try {
      const summary = join(dir, 'summary.md');
      writeFileSync(summary, 'before\n');
      const args = [VERSION, '--class', 'patch', '--prepare', 'success', '--verify', 'success',
        '--artifact', join(dir, 'intake'), '--checks',
        join(dir, 'checks', 'verify-22.12.0', 'checks.json'), '--summary', summary,
        '--tree', dir];
      const verified = await runIntakeReport(args, dir, fake);
      assert.equal(verified.code, 0, verified.stderr.join('\n'));
      assert.deepEqual(verified.stdout,
        ['::notice title=WingFoil intake report::9.0.1 verified']);
      const text = readFileSync(summary, 'utf8');
      assert.ok(text.startsWith('before\n'));
      assert.ok(text.includes('c'.repeat(40)));
      assert.ok(text.includes('- verify on Node.js 22.12.0 shard 2: no checks'));
      assert.ok(text.includes('- verify on Node.js 22.12.0 shard 3: no checks'));
      assert.ok(text.includes('- verify on Node.js 22.21.0 shard 1: no checks'));
      const guided = await runIntakeReport([...args.slice(0, 2), 'minor', ...args.slice(3),
        '--rehearsal'], dir, fake);
      assert.equal(guided.code, 0);
      assert.deepEqual(guided.stdout,
        ['::warning title=WingFoil intake report::rehearsal of 9.0.1 guided: 1 reason']);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('exits 1 when the summary cannot be written, 2 on a wrong command line', async () => {
    const dir = tree();
    try {
      const base = [VERSION, '--class', 'patch', '--prepare', 'success', '--verify', 'success',
        '--tree', dir];
      assert.equal((await runIntakeReport([...base, '--summary', join(dir, 'intake')], dir,
        fake)).code, 1);
      const never = (async () => Promise.reject(new Error('no fetch'))) as typeof fetch;
      for (const args of [['v9.0.1', ...base.slice(1)], base, [VERSION], ['--bad']]) {
        assert.equal((await runIntakeReport(args, dir, never)).code, 2, args.join(' '));
      }
      const run = spawnSync(process.execPath, [CLI, '9.0', '--class', 'patch'],
        { encoding: 'utf8' });
      assert.equal(run.status, 2);
      assert.match(run.stderr, /usage: intake:report/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
