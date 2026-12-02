// `npm run migrate:states [-- --apply] [-- --type decision-log|adr|bug]` (task-115, dl-055 Q4):
// the Memory elements moved to the packs' machines, since no WingFoil 0.3.2 verb does it (W-18,
// F-036). The paths are the ones `.wingfoil/memory.yaml` declares. Only the frontmatter's
// `status:` value changes, replaced in the file's own text, every other byte kept. Every refusal
// is listed before anything is written. Exit 0; 1 on a refusal or a dirty tree under `--apply`;
// 2 on an I/O or git error, a file changed since the scan included; 3 on bad usage.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import { GitError, runGit } from './git';
import { YamlError, parseYaml } from './yaml-load';

export interface MigrateStatesResult {
  code: number;
  lines: string[];
}

type MigratedType = 'decision-log' | 'adr' | 'bug';

const TYPES: readonly MigratedType[] = ['decision-log', 'adr', 'bug'];
const USAGE = 'usage: migrate:states [--apply] [--type decision-log|adr|bug]';

/** The packs' machines (base 2.1.0, software 1.1.0). */
const MACHINES: Record<MigratedType, readonly string[]> = {
  'decision-log': ['draft', 'in-discussion', 'ready'],
  adr: ['draft', 'pending', 'accepted', 'superseded'],
  bug: ['draft', 'open', 'triaged', 'planned', 'in-progress', 'in-review', 'resolved', 'closed'],
};

/** The old states' targets; a bug's come from `BUG_TARGETS`. */
const MAP: Record<'decision-log' | 'adr', Readonly<Record<string, string>>> = {
  'decision-log': { approved: 'ready', pending: 'in-discussion' },
  adr: { approved: 'accepted' },
};

/**
 * The 17 bugs' targets, ruled by the approver at task-115's backlog gate (plan-094 point 4,
 * task-115 criterion 2): each was fixed by a `done` element, named here.
 */
export const BUG_TARGETS: Readonly<Record<string, { target: string; fixer: string }>> = {
  'bug-001': { target: 'closed', fixer: 'plan-018 (67b1b78, no task)' },
  'bug-002': { target: 'closed', fixer: 'task-026' },
  'bug-003': { target: 'closed', fixer: 'task-042' },
  'bug-004': { target: 'closed', fixer: 'task-043' },
  'bug-005': { target: 'closed', fixer: 'task-054' },
  'bug-006': { target: 'closed', fixer: 'task-054' },
  'bug-007': { target: 'closed', fixer: 'task-061, task-062' },
  'bug-008': { target: 'closed', fixer: 'task-061, task-062' },
  'bug-009': { target: 'closed', fixer: 'task-071' },
  'bug-010': { target: 'closed', fixer: 'task-075' },
  'bug-011': { target: 'closed', fixer: 'task-108' },
  'bug-012': { target: 'closed', fixer: 'task-109' },
  'bug-013': { target: 'closed', fixer: 'task-110' },
  'bug-014': { target: 'closed', fixer: 'task-108' },
  'bug-015': { target: 'closed', fixer: 'task-110' },
  'bug-016': { target: 'closed', fixer: 'task-091' },
  'bug-017': { target: 'closed', fixer: 'task-113' },
};

const STATUS = /^status:[ \t]*(["']?)([a-z-]+)\1(?:[ \t]+#.*)?[ \t]*$/;
const ID = /^id:[ \t]*(["']?)([^"'\s#]+)\1(?:[ \t]+#.*)?[ \t]*$/;

class UsageError extends Error {}
class IoError extends Error {}

interface Change {
  path: string;
  from: string;
  to: string;
  /** The value's offset and length in the file's text. */
  at: number;
  length: number;
  /** The file's text as scanned: the write refuses a file that differs from it. */
  text: string;
}

interface Scan {
  changes: Change[];
  left: number;
}

function parse(argv: string[]): { apply: boolean; types: readonly MigratedType[] } {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv, strict: true, allowPositionals: false, tokens: true,
      options: { apply: { type: 'boolean' }, type: { type: 'string' } },
    });
  } catch (error) {
    throw new UsageError(`migrate:states: ${(error as Error).message}: ${USAGE}`);
  }
  const given = parsed.tokens.filter((t) => t.kind === 'option' && t.name === 'type').length;
  const apply = parsed.tokens.filter((t) => t.kind === 'option' && t.name === 'apply').length;
  if (given > 1 || apply > 1) throw new UsageError(`migrate:states: an option repeated: ${USAGE}`);
  const type = parsed.values.type;
  if (type === undefined) return { apply: parsed.values.apply === true, types: TYPES };
  if (!(TYPES as readonly string[]).includes(type)) {
    throw new UsageError(`migrate:states: --type ${type} is not one of ${TYPES.join(', ')}: `
      + USAGE);
  }
  return { apply: parsed.values.apply === true, types: [type as MigratedType] };
}

function topLevel(cwd: string): string {
  return runGit(cwd, ['rev-parse', '--show-toplevel']).toString('utf8').trim();
}

/** Each selected type's directory, or the refusals of `memory.yaml`'s paths. */
function directories(tree: string, types: readonly MigratedType[]):
  { dirs: Map<MigratedType, string>; refusals: string[] } {
  const file = join(tree, '.wingfoil', 'memory.yaml');
  let data: unknown;
  try {
    data = parseYaml(readFileSync(file, 'utf8'), 'memory.yaml').data;
  } catch (error) {
    if (error instanceof YamlError) throw new IoError(`migrate:states: ${error.message}`);
    throw new IoError(`migrate:states: .wingfoil/memory.yaml: ${(error as Error).message}`);
  }
  const declared = (data as { types?: Record<string, { path?: unknown } | null> } | null)?.types;
  const dirs = new Map<MigratedType, string>();
  const refusals: string[] = [];
  for (const type of types) {
    const path = declared?.[type]?.path;
    if (typeof path !== 'string') {
      refusals.push(`memory.yaml: types.${type}.path missing`);
      continue;
    }
    const match = /^((?:[^/{}]+\/)*[^/{}]+)\/\{id\}\.md$/.exec(path);
    if (match?.[1] === undefined || match[1].split('/').some((s) => s === '.' || s === '..')) {
      refusals.push(`memory.yaml: types.${type}.path ${path} is not <dir>/{id}.md`);
      continue;
    }
    dirs.set(type, match[1]);
  }
  return { dirs, refusals };
}

/** The file's lines with their offsets; each line without its ending (`\n`, `\r\n`). */
function linesOf(text: string): { text: string; at: number }[] {
  const lines: { text: string; at: number }[] = [];
  let at = 0;
  for (const piece of text.split('\n')) {
    lines.push({ text: piece.endsWith('\r') ? piece.slice(0, -1) : piece, at });
    at += piece.length + 1;
  }
  return lines;
}

/** The target of one element, or its refusal; undefined when it is left. */
function target(type: MigratedType, id: string, from: string): string | { refusal: string }
  | undefined {
  if (type === 'bug') {
    const bug = /^bug-\d+/.exec(id)?.[0] ?? id;
    const entry = BUG_TARGETS[bug];
    if (entry === undefined) return { refusal: `${bug} is not in the bug list` };
    if (from === 'approved') return entry.target;
  } else {
    const to = MAP[type][from];
    if (to !== undefined) return to;
  }
  if (MACHINES[type].includes(from)) return undefined;
  return { refusal: `${from} has no target in ${type}'s machine` };
}

function scanFile(type: MigratedType, path: string, text: string, refusals: string[]):
  Change | 'left' | undefined {
  const id = path.slice(path.lastIndexOf('/') + 1, -'.md'.length);
  const lines = linesOf(text);
  const close = lines[0]?.text === '---'
    ? lines.findIndex((line, i) => i > 0 && line.text === '---') : -1;
  const front = close > 0 ? lines.slice(1, close) : [];
  const statuses = front.filter((line) => line.text.startsWith('status:'));
  const status = statuses.length === 1 && statuses[0] !== undefined
    ? { line: statuses[0], match: STATUS.exec(statuses[0].text) } : undefined;
  if (status?.match === undefined || status.match === null) {
    refusals.push(`${path}: no single plain status line`);
    return undefined;
  }
  const ids = front.filter((line) => line.text.startsWith('id:'));
  if (ids.length > 1) {
    refusals.push(`${path}: more than one id line`);
    return undefined;
  }
  const idLine = ids[0];
  const declared = idLine === undefined ? undefined : ID.exec(idLine.text)?.[2];
  if (idLine !== undefined && declared !== id) {
    refusals.push(`${path}: id ${declared ?? idLine.text.slice(3).trim()} differs from the file `
      + 'name');
    return undefined;
  }
  const quote = status.match[1] ?? '';
  const from = status.match[2] ?? '';
  const to = target(type, id, from);
  if (to === undefined) return 'left';
  if (typeof to !== 'string') {
    refusals.push(`${path}: ${to.refusal}`);
    return undefined;
  }
  const offset = (/^status:[ \t]*/.exec(status.line.text)?.[0].length ?? 0) + quote.length;
  return { path, from, to, at: status.line.at + offset, length: from.length, text };
}

function scanType(tree: string, type: MigratedType, dir: string, refusals: string[]): Scan {
  const full = join(tree, dir);
  const scan: Scan = { changes: [], left: 0 };
  if (!existsSync(full)) return scan;
  let names: string[];
  try {
    names = readdirSync(full).filter((name) => name.endsWith('.md')).sort();
  } catch (error) {
    throw new IoError(`migrate:states: ${dir}: ${(error as Error).message}`);
  }
  for (const name of names) {
    const path = `${dir}/${name}`;
    let raw: Buffer;
    try {
      raw = readFileSync(join(tree, path));
    } catch (error) {
      throw new IoError(`migrate:states: ${path}: ${(error as Error).message}`);
    }
    const text = raw.toString('utf8');
    if (!Buffer.from(text, 'utf8').equals(raw)) {
      // Written back as text, an invalid byte would become U+FFFD.
      refusals.push(`${path}: not valid UTF-8`);
      continue;
    }
    const result = scanFile(type, path, text, refusals);
    if (result === 'left') scan.left += 1;
    else if (result !== undefined) scan.changes.push(result);
  }
  return scan;
}

function write(tree: string, change: Change): void {
  const full = join(tree, change.path);
  try {
    if (!readFileSync(full).equals(Buffer.from(change.text, 'utf8'))) {
      throw new IoError(`migrate:states: ${change.path}: changed since the scan`);
    }
    const { text } = change;
    writeFileSync(full, text.slice(0, change.at) + change.to
      + text.slice(change.at + change.length));
  } catch (error) {
    if (error instanceof IoError) throw error;
    throw new IoError(`migrate:states: ${change.path}: ${(error as Error).message}`);
  }
}

/** Runs the migration on the repository holding `cwd` (the current directory by default). */
export function runMigrateStates(argv: string[], options: { cwd?: string } = {}):
  MigrateStatesResult {
  try {
    const { apply, types } = parse(argv);
    const tree = topLevel(options.cwd ?? process.cwd());
    const { dirs, refusals } = directories(tree, types);
    const scans = new Map<MigratedType, Scan>();
    for (const [type, dir] of dirs) scans.set(type, scanType(tree, type, dir, refusals));
    if (refusals.length > 0) {
      return { code: 1, lines: [...refusals.sort(),
        `migrate:states: ${refusals.length} refusal(s), nothing written`] };
    }
    if (apply) {
      const status = runGit(tree, ['status', '--porcelain', '--untracked-files=normal'])
        .toString('utf8').trimEnd();
      if (status !== '') {
        return { code: 1,
          lines: [...status.split('\n'), 'migrate:states: the working tree is not clean'] };
      }
    }
    const lines: string[] = [];
    const changes = types.flatMap((type) => scans.get(type)?.changes ?? []);
    for (const change of changes) lines.push(`${change.path}: ${change.from} → ${change.to}`);
    for (const type of types) {
      const scan = scans.get(type) ?? { changes: [], left: 0 };
      lines.push(`${type}: ${scan.changes.length} to change, ${scan.left} left`);
    }
    if (apply) {
      for (const change of changes) write(tree, change);
      lines.push(`migrate:states: ${changes.length} written`);
    }
    return { code: 0, lines };
  } catch (error) {
    if (error instanceof UsageError) return { code: 3, lines: [error.message] };
    if (error instanceof IoError) return { code: 2, lines: [error.message] };
    if (error instanceof GitError) {
      return { code: 2, lines: [`migrate:states: ${error.message.replace(/\s*\n\s*/g, ' ')}`] };
    }
    throw error;
  }
}
