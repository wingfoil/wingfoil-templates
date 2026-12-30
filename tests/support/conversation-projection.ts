import { strict as assert } from 'node:assert';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { blocksOf, CLI, LISTENER, mark, RUN_LINK, TASK } from './conversation-project';
import type { World, WorldOptions } from './conversation-project';
import type { FakeComment } from './fake-forge';

// What the two files on the projection share (task-136, block (d)): its text taken apart as D9 of
// the task's Design gives it, and the workflows a fixture project runs, started by WingFoil itself.

export const IDLE = 'No agent\'s run is under way.';
export const PARKED = 'The pull request is parked.';
export const NO_STEP = 'No open run of a workflow has a step on this item. One started on the '
  + 'integration branch shows once that branch is merged into this one.';
export const MERGE_NEXT = 'The merge pack\'s gate and merge come next. No approval is owed before '
  + 'the merge.';
export const PROTECTED_CHANGED =
  'This pull request changes a protected file, so nothing is handled on it.';
export const TITLE = 'As WingFoil reads it:';
export const OWED = 'Approval owed by: Kittiwake Lead';
export const at = (state: string): string => `The item is at ${state}.`;
export const step = (workflow: string, phase: string, role: string): string =>
  `Step: ${workflow} \u203a ${phase}, role ${role}`;

/** The projection's content, taken apart. */
export interface Shown {
  commit: string;
  item: string;
  /** The script's sentences between the first line and the last, in their order. */
  said: string[];
  /** The lines of the one block; none without a block. */
  lines: string[];
  /** When it was read. */
  time: number;
}

const TIME = '\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d+)?Z';

/**
 * Taken apart from `text`, a comment without its mark; `verb` starts its first line, and only one
 * not read may name no commit.
 */
export function shownIn(text: string, verb: 'Read' | 'Not read' = 'Read'): Shown {
  const { blocks, words } = blocksOf(text);
  const lines = words.split('\n').filter((line) => line.trim() !== '');
  const place = verb === 'Read' ? ' at ([0-9a-f]{40})' : '(?: at ([0-9a-f]{40}))?';
  const [, commit = '', item = ''] = new RegExp(`^${verb}${place}, for (\\S+)\\.$`)
    .exec(lines[0] ?? '') ?? [];
  assert.notEqual(item, '', `its first line: ${text.slice(0, 1000)}`);
  const [, time = ''] = new RegExp(`^Read on (${TIME})\\.$`).exec(lines.at(-1) ?? '') ?? [];
  assert.notEqual(time, '', `its last line: ${text.slice(-1000)}`);
  assert.ok(text.trimEnd().endsWith(lines.at(-1) ?? ''), 'nothing after its last line');
  assert.ok(blocks.length <= 1, 'one block');
  if (blocks.length === 1) assert.equal(blocks[0]?.before, TITLE);
  const said = lines.slice(1, -1).filter((line) => line !== TITLE);
  return { commit, item, said, lines: (blocks[0]?.text ?? '').split('\n').filter(Boolean),
    time: Date.parse(time) };
}

export const projectionMark = (world: World): string =>
  mark('projection', `pull-request:${world.pull}`);

/** The one projection of the world's pull request. */
export function theProjection(world: World): FakeComment {
  const [first, ...more] = world.projections();
  assert.ok(first !== undefined, 'the projection is written');
  assert.deepEqual(more, [], 'one projection');
  return first;
}

export function bodyOf(world: World, { body } = theProjection(world)): string {
  const [first, ...rest] = body.split('\n');
  assert.equal(first, projectionMark(world));
  return rest.join('\n');
}

/** The projection, read at the branch's commit as it is now; its content. */
export async function projected(world: World, comment?: FakeComment): Promise<Shown> {
  const shown = shownIn(bodyOf(world, comment));
  assert.equal(shown.commit, await world.head(), 'read at the branch\'s commit');
  return shown;
}

/** What it says of a commit WingFoil or git cannot read. */
export const UNREAD = 'The item, its steps and its pause cannot be read at this commit.';

/**
 * The projection says that the branch's commit cannot be read, and nothing of the item; the
 * agent is at work when `since` is given, the time of the launch. It names no commit when git
 * cannot give one, and the item by the id the pull request gives.
 */
export async function unread(world: World, { since, isKnown = true, item = world.item }:
{ since?: number; isKnown?: boolean; item?: string } = {}): Promise<void> {
  const shown = shownIn(bodyOf(world), 'Not read');
  assert.deepEqual([shown.commit, shown.item], [isKnown ? await world.head() : '', item]);
  assert.deepEqual([shown.said.slice(1), shown.lines], [[UNREAD], []], shown.said.join('\n'));
  if (since === undefined) assert.equal(shown.said[0], IDLE);
  else isWorking(shown, since);
}

/** The sentence that names the run under way, and nothing else of the kind. */
export function isWorking(shown: Shown, since: number): void {
  const found = shown.said.filter((line) => line.startsWith('The agent is working: '));
  assert.equal(found.length, 1, shown.said.join('\n'));
  assert.ok(!shown.said.includes(IDLE));
  const [, link, time = ''] = new RegExp(`^The agent is working: (\\S+), since (${TIME})\\.$`)
    .exec(found[0] ?? '') ?? [];
  assert.equal(link, RUN_LINK, found[0]);
  // Seconds alone may be given.
  assert.ok(Date.parse(time) >= since - 1000 && Date.parse(time) <= Date.now(), time);
}

/** The first line of a projection read long ago, and its last. */
export const OLD = `Read at ${'0'.repeat(40)}, for ${TASK}.`;
export const OLD_TIME = 'Read on 2026-01-15T10:00:00Z.';

/** A projection that says an agent is at work, and labels to remove and to leave. */
export function seeded(world: World): FakeComment {
  world.forge.labelPull(world.pull, OLD_LABELS);
  return world.comment(`${projectionMark(world)}\n\n${OLD}\n\nThe agent is working: ${RUN_LINK}, `
    + `since 2026-01-15T10:00:00Z.\n\n${OLD_TIME}`, LISTENER);
}

/** The comment `seeded` wrote and the labels, as it left them. */
export function unchanged(world: World, comment: FakeComment): void {
  assert.deepEqual(world.projections(), [comment]);
  assert.deepEqual(labelsOf(world), [...OLD_LABELS].sort());
}

/**
 * The comment `seeded` wrote, changed in place to say that no agent is at work on the branch as it
 * is now, and the labels that no longer hold removed; its content.
 */
export async function brought(world: World, comment: FakeComment,
  labels: string[] = []): Promise<Shown> {
  assert.equal(theProjection(world).id, comment.id);
  const shown = await projected(world);
  assert.ok(shown.said.includes(IDLE), shown.said.join('\n'));
  assert.deepEqual(labelsOf(world), [...KEPT_LABELS, ...labels].sort());
  return shown;
}

export const labelsOf = (world: World): string[] =>
  [...world.forge.readPull(world.pull).labels ?? []].sort();

/** The labels that make a case ask for their removal, and those it must leave. */
export const OLD_LABELS = ['wf:old', 'wf:build', 'area', 'wfx', 'area-wf:build'];
export const KEPT_LABELS = ['area', 'area-wf:build', 'wfx'];

// ---------------------------------------------------------------------------------------------
// The workflows

/** A main that runs `sub` on each item of `type` at one of `states`. */
export const each = (name: string, type: 'task' | 'bug', sub: string, states: string): string =>
  `format: 1\nname: ${name}\nkind: main\ndescription: "Each item"\nversion: 1\nphases:\n`
  + `  - name: items\n    iterate_over: ${type}\n    where: { status: [${states}] }\n`
  + `    include: ${sub}\n`;
/** A sub of one phase of that name, the developer's. */
export const phase = (name: string, phaseName: string): string =>
  `format: 1\nname: ${name}\nkind: sub\nelement: task\ndescription: "One phase"\nversion: 1\n`
  + `phases:\n  - name: ${phaseName}\n    role: developer\n    actions: [agent.execute]\n`;

const STATES = 'backlog, in-progress, in-review, approved';
/** The methodology's own `work-item` on each task, in a run a project can start alone. */
export const FLOW = { 'item-flow': each('item-flow', 'task', 'work-item', STATES) };

/** Start these workflows on the item's branch, before the pull request. */
export const started = (...names: string[]): Pick<WorldOptions, 'branch'> => ({
  branch: async (world) => {
    for (const name of names) await world.wingfoil('workflow', 'start', name);
  },
});

/** The run of `item-flow` past the task's `build`: its approval is owed by the run itself. */
export const built = (id: string, ...names: string[]): Pick<WorldOptions, 'branch'> => ({
  branch: async (world) => {
    for (const name of ['item-flow', ...names]) await world.wingfoil('workflow', 'start', name);
    await world.wingfoil('workflow', 'finalize', 'item-flow-1-plan', '--step',
      `work-item.build@task:${id}`);
  },
});

/**
 * A WingFoil whose `workflow status` answers as the true one, `document`, changed by `lines`; every
 * other command is the true one's.
 */
export function reading(world: World, name: string, ...lines: string[]): string {
  const cli = join(world.dir, `${name}.cjs`);
  writeFileSync(cli, ['const { spawnSync } = require("node:child_process");',
    'const args = process.argv.slice(2);',
    'const isStatus = args[0] === "workflow" && args[1] === "status";',
    `const ran = spawnSync(process.execPath, [${JSON.stringify(CLI)}, ...args],`,
    '  { stdio: ["inherit", isStatus ? "pipe" : "inherit", "inherit"], maxBuffer: 2 ** 28 });',
    'process.exitCode = ran.status;',
    'if (isStatus) {', '  const document = JSON.parse(ran.stdout);', ...lines,
    '  process.stdout.write(JSON.stringify(document));', '}', ''].join('\n'));
  return cli;
}

/** A WingFoil that cannot give the open runs. */
export const noStatus = (world: World): string =>
  reading(world, 'no-status', '  process.exit(1);');

/** A WingFoil that cannot give an item's history. */
export function noHistory(world: World): string {
  const cli = join(world.dir, 'no-history.cjs');
  writeFileSync(cli, ['const args = process.argv.slice(2);',
    'if (args[0] === "memory" && args[1] === "history") process.exit(1);',
    'const { spawnSync } = require("node:child_process");',
    `process.exitCode = spawnSync(process.execPath, [${JSON.stringify(CLI)}, ...args],`,
    '  { stdio: "inherit" }).status;', ''].join('\n'));
  return cli;
}

/** The seconds a program that hangs takes, and a job must not. */
export const HANGS = 90;
/** A WingFoil that gives the open runs too late. */
export const lateStatus = (world: World): string => reading(world, 'late-status',
  `  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ${HANGS * 1000});`);
