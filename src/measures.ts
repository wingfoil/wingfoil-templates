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

/** The summary of durations in seconds (task-119 criterion 3). */
export function summarize(seconds: number[]): Summary {
  void seconds;
  throw new Error('not implemented');
}

/** Seconds as hours with one decimal, rounded half up from integer seconds. */
export function formatHours(seconds: number): string {
  void seconds;
  throw new Error('not implemented');
}

/** Seconds as days with one decimal, rounded half up from integer seconds. */
export function formatDays(seconds: number): string {
  void seconds;
  throw new Error('not implemented');
}

export function computeMeasures(input: MeasureInput): Report {
  void input;
  throw new Error('not implemented');
}

/** The Markdown report: per state, per gate, the SLE, the held elements with their wait. */
export function renderMarkdown(report: Report): string {
  void report;
  throw new Error('not implemented');
}

/** The JSON report (task-119 criterion 4). */
export function renderJson(report: Report): string {
  void report;
  throw new Error('not implemented');
}
