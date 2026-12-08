// The measures of dl-056 E7 from the visits (task-119): time in each state, each gate's wait, the
// Kanban SLE, the elements held. Pure: no git, no clock.
import type { MemoryType, Visit } from './measures-history';

/** Count, median, 85th percentile (nearest rank) and maximum of a set of durations in seconds. */
export interface Summary {
  count: number;
  medianSeconds: number;
  p85Seconds: number;
  maxSeconds: number;
}

export interface StateRow extends Summary {
  type: string;
  state: string;
}

export interface VisitRow extends Visit {
  /** Its duration: to `leaveTime`, or to `until`'s time while held. */
  seconds: number;
  /** Whether it counts in the range (its leaving commit is in `since..until`). */
  counted: boolean;
}

export interface HeldRow {
  id: string;
  type: string;
  state: string;
  enter: string;
  seconds: number;
}

export interface SleReport {
  /** The SLE's threshold in seconds (10 days) and its target share (0.85). */
  thresholdSeconds: number;
  target: number;
  /** The tasks whose `done` commit is in the range. */
  count: number;
  within: number;
  /** within / count, or null with no task. */
  share: number | null;
  over: { id: string; seconds: number }[];
}

export interface Report {
  /** The range's full shas: null `since` for the root. */
  since: string | null;
  until: string;
  states: StateRow[];
  gates: StateRow[];
  sle: SleReport;
  held: HeldRow[];
  visits: VisitRow[];
}

export interface MeasureInput {
  visits: Visit[];
  /** The commits of `since..until` (all of `until`'s history with no `since`). */
  inRange: ReadonlySet<string>;
  since: string | null;
  until: string;
  untilTime: number;
  /** The types of `until`'s `memory.yaml`: the held states and the order. */
  types: MemoryType[];
}

/** The Kanban SLE (the `kanban` directive): 85% of work items within 10 days. */
const SLE_SECONDS = 10 * 24 * 3600;
const SLE_TARGET = 0.85;

/** The summary of durations in seconds (task-119 criterion 3). */
export function summarize(seconds: number[]): Summary {
  const sorted = [...seconds].sort((a, b) => a - b);
  const count = sorted.length;
  if (count === 0) return { count: 0, medianSeconds: 0, p85Seconds: 0, maxSeconds: 0 };
  const middle = Math.floor(count / 2);
  const median = count % 2 === 1 ? sorted[middle] ?? 0
    : ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2;
  // Nearest rank: the smallest rank covering 85%, in integers (ceil(85 n / 100)).
  const rank = Math.floor((85 * count + 99) / 100);
  return {
    count, medianSeconds: median, p85Seconds: sorted[rank - 1] ?? 0,
    maxSeconds: sorted[count - 1] ?? 0,
  };
}

/** Seconds in tenths of `unit` seconds, rounded half up, as `<whole>.<tenth>`. */
function tenths(seconds: number, unit: number): string {
  const value = Math.floor((2 * seconds + unit / 10) / (unit / 5));
  return `${Math.floor(value / 10)}.${value % 10}`;
}

/** Seconds as hours with one decimal, rounded half up from integer seconds. */
export function formatHours(seconds: number): string {
  return tenths(seconds, 3600);
}

/** Seconds as days with one decimal, rounded half up from integer seconds. */
export function formatDays(seconds: number): string {
  return tenths(seconds, 86400);
}

const compare = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** Rows of counted visits grouped by type and state, in criterion 4's order. */
function rows(visits: VisitRow[], types: MemoryType[]): StateRow[] {
  const groups = new Map<string, { type: string; state: string; seconds: number[] }>();
  for (const visit of visits) {
    const key = `${visit.type}\u0000${visit.state}`;
    const group = groups.get(key) ?? { type: visit.type, state: visit.state, seconds: [] };
    group.seconds.push(visit.seconds);
    groups.set(key, group);
  }
  const position = (type: string, state: string): number => {
    const index = types.find((t) => t.name === type)?.sequence.indexOf(state) ?? -1;
    return index < 0 ? Number.MAX_SAFE_INTEGER : index;
  };
  return [...groups.values()]
    .sort((a, b) => compare(a.type, b.type) || position(a.type, a.state)
      - position(b.type, b.state) || compare(a.state, b.state))
    .map((group) => ({ type: group.type, state: group.state, ...summarize(group.seconds) }));
}

function sle(visits: VisitRow[], inRange: ReadonlySet<string>): SleReport {
  const tasks = new Map<string, { start: number | undefined; done: number | undefined }>();
  for (const visit of visits) {
    if (visit.type !== 'task') continue;
    const task = tasks.get(visit.id) ?? { start: undefined, done: undefined };
    if (visit.state === 'in-progress' && (task.start === undefined || visit.enterTime < task.start)) {
      task.start = visit.enterTime;
    }
    if (visit.state === 'done' && task.done === undefined && inRange.has(visit.enter)) {
      task.done = visit.enterTime;
    }
    tasks.set(visit.id, task);
  }
  let count = 0;
  let within = 0;
  const over: { id: string; seconds: number }[] = [];
  for (const [id, task] of [...tasks].sort(([a], [b]) => compare(a, b))) {
    if (task.start === undefined || task.done === undefined) continue;
    count += 1;
    const seconds = task.done - task.start;
    if (seconds <= SLE_SECONDS) within += 1;
    else over.push({ id, seconds });
  }
  return {
    thresholdSeconds: SLE_SECONDS, target: SLE_TARGET, count, within,
    share: count === 0 ? null : within / count, over,
  };
}

export function computeMeasures(input: MeasureInput): Report {
  const visits: VisitRow[] = input.visits.map((visit) => ({
    ...visit,
    seconds: (visit.leaveTime ?? input.untilTime) - visit.enterTime,
    counted: visit.leave !== null && input.inRange.has(visit.leave),
  }));
  const counted = visits.filter((visit) => visit.counted);
  const gatesAtUntil = (type: string): string[] =>
    input.types.find((t) => t.name === type)?.gates ?? [];
  const held: HeldRow[] = visits
    .filter((visit) => visit.leave === null && gatesAtUntil(visit.type).includes(visit.state))
    .sort((a, b) => compare(a.type, b.type) || compare(a.id, b.id))
    .map((visit) => ({
      id: visit.id, type: visit.type, state: visit.state, enter: visit.enter,
      seconds: input.untilTime - visit.enterTime,
    }));
  return {
    since: input.since,
    until: input.until,
    states: rows(counted, input.types),
    gates: rows(counted.filter((visit) => visit.gated), input.types),
    sle: sle(visits, input.inRange),
    held,
    visits,
  };
}

function table(header: string[], body: string[][]): string[] {
  return [
    `| ${header.join(' | ')} |`,
    `|${header.map(() => '---').join('|')}|`,
    ...body.map((cells) => `| ${cells.join(' | ')} |`),
  ];
}

function summaryTable(rowsOf: StateRow[]): string[] {
  if (rowsOf.length === 0) return ['None.'];
  return table(['Type', 'State', 'Count', 'Median', '85th percentile', 'Maximum'],
    rowsOf.map((r) => [r.type, r.state, String(r.count), formatHours(r.medianSeconds),
      formatHours(r.p85Seconds), formatHours(r.maxSeconds)]));
}

/** The Markdown report: per state, per gate, the SLE, the held elements with their wait. */
export function renderMarkdown(report: Report): string {
  const since = report.since === null ? 'the root' : `\`${report.since.slice(0, 12)}\``;
  const share = report.sle.share === null ? 'none'
    : `${tenths(report.sle.within * 1000, report.sle.count * 10)}%`;
  const lines = [
    '# Measures (dl-056 E7)',
    '',
    `From ${since} to \`${report.until.slice(0, 12)}\`; times in hours, committer times (UTC).`,
    '',
    '## Time in each state',
    '',
    ...summaryTable(report.states),
    '',
    '## Gate waits',
    '',
    ...summaryTable(report.gates),
    '',
    '## Kanban SLE: 85% of tasks within 10 days, first in-progress to done',
    '',
    `Tasks done in the range: ${report.sle.count}; within 10 days: ${report.sle.within} `
      + `(${share}).`,
    '',
    ...(report.sle.over.length === 0 ? ['None over 10 days.']
      : table(['Task', 'Days'], report.sle.over.map((o) => [o.id, formatDays(o.seconds)]))),
    '',
    '## Held at the end of the range',
    '',
    ...(report.held.length === 0 ? ['None.']
      : table(['Type', 'Element', 'State', 'Since', 'Wait'],
        report.held.map((h) => [h.type, h.id, h.state, `\`${h.enter.slice(0, 8)}\``,
          formatHours(h.seconds)]))),
    '',
  ];
  return lines.join('\n');
}

/** The JSON report (task-119 criterion 4). */
export function renderJson(report: Report): string {
  return `${JSON.stringify(report, null, 2)}\n`;
}
