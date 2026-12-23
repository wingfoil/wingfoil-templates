// `npm run check:texts -- [--base <ref> | --range <a>..<b>]` (task-102, dl-046): the 100-character
// rule on the lines a diff adds to this repository's Markdown files and, since task-132 (plan-117
// ruling C), to the TypeScript files of `src/` and `tests/`, where no exemption applies. It reads
// one diff (the staged one, the lines a branch adds since its merge base, or a range), never whole
// files, so the long lines already in a file stay as they are (dl-046 P3). A line's length is its
// count of Unicode code points without its line ending; the exemptions (dl-046 P1) are read from
// the whole file as the diff's side holds it. The `built-in/` folders of `.wingfoil/` and
// WingFoil's generated region, which the packs' composition writes, are exempt too (task-115 D1).
// The path rule (task-120, dl-061 R2, `check-texts-paths.ts`) reads the same diff's added lines in
// every text file, the commit messages of a `--base` or `--range` mode, and a message file
// (`--message`, the `commit-msg` hook's input); in the staged mode the diff reads the index git
// gives a hook.
import { readFileSync } from 'node:fs';
import { resolve as resolvePath } from 'node:path';

import { messageText, pathFindings } from './check-texts-paths';
import { GitError, readBlobs, resolveCommit, runGit } from './git';
import { MARKER, scanMarkdown } from './markdown-lines';
import { REGION_BEGIN, REGION_END } from './region-markers';

export const LIMIT = 100;

export interface TextsResult {
  code: number;
  /** Standard output: one line per breach, then the count; empty when nothing breaches. */
  out: string[];
  /** Standard error: one line on a usage error or a git failure. */
  err: string[];
}

type Mode = { kind: 'staged' } | { kind: 'base'; ref: string } | { kind: 'range'; a: string;
  b: string } | { kind: 'message'; file: string };

const USAGE = 'usage: npm run check:texts '
  + '[-- --base <ref> | -- --range <a>..<b> | -- --message <file>]';
const ZEROS = /^0{40}$|^0{64}$/;

class UsageError extends Error {}

/** The mode the arguments name, or a usage error. */
export function parseArgs(args: string[]): Mode {
  if (args.length === 0) return { kind: 'staged' };
  const [flag = '', value, ...rest] = args;
  if (flag !== '--base' && flag !== '--range' && flag !== '--message') {
    throw new UsageError(`check:texts: unknown argument ${flag}: ${USAGE}`);
  }
  if (rest.length > 0) throw new UsageError(`check:texts: one mode at most: ${USAGE}`);
  if (value === undefined || value === '' || value.startsWith('-')) {
    throw new UsageError(`check:texts: ${flag} needs a value: ${USAGE}`);
  }
  if (flag === '--base') return { kind: 'base', ref: value };
  if (flag === '--message') return { kind: 'message', file: value };
  const ends = value.split('..');
  const [a, b] = ends;
  if (value.includes('...') || ends.length !== 2 || a === undefined || a === ''
    || b === undefined || b === '') {
    throw new UsageError(`check:texts: the range ${value} is not <a>..<b>: ${USAGE}`);
  }
  if (ZEROS.test(a)) {
    throw new UsageError(`check:texts: the range starts at ${a}, no commit (a new or force-pushed `
      + 'branch): the approver reads the push');
  }
  return { kind: 'range', a, b };
}

function resolve(repo: string, ref: string): string {
  try {
    return resolveCommit(repo, ref);
  } catch (error) {
    throw new UsageError(`check:texts: ${(error as Error).message}`);
  }
}

function mergeBase(repo: string, ref: string, head: string, name: string): string {
  try {
    return runGit(repo, ['merge-base', ref, head]).toString('utf8').trim();
  } catch {
    throw new GitError(`check:texts: no merge base of ${name} and HEAD`);
  }
}

/**
 * The arguments of the `git diff` the mode reads. Each option is explicit, so that the
 * repository's own configuration and attributes (`diff.noprefix`, `diff.relative`,
 * `diff.interHunkContext`, `diff.external`, a `binary` or `-diff` attribute) change nothing parsed.
 */
function diffArgs(repo: string, mode: Exclude<Mode, { kind: 'message' }>): string[] {
  const options = ['diff', '-M', '-U0', '--inter-hunk-context=0', '--text', '--full-index',
    '--no-color', '--no-ext-diff', '--no-textconv', '--no-relative', '--src-prefix=a/',
    '--dst-prefix=b/'];
  if (mode.kind === 'staged') return [...options, '--cached'];
  if (mode.kind === 'base') {
    const ref = resolve(repo, mode.ref);
    const head = resolve(repo, 'HEAD');
    return [...options, mergeBase(repo, ref, head, mode.ref), head];
  }
  return [...options, resolve(repo, mode.a), resolve(repo, mode.b)];
}

/** A file's added lines in a diff: its path and blob on the new side, the added line numbers. */
export interface AddedLines {
  path: string;
  blob: string;
  lines: number[];
}

const OCTAL = /^[0-7]{3}$/;
const ESCAPES: Record<string, number> = { a: 7, b: 8, t: 9, n: 10, v: 11, f: 12, r: 13, '"': 34,
  '\\': 92 };

/** A path as git prints it: C-quoted, with octal bytes, when it holds a special character. */
export function unquotePath(text: string): string {
  if (text.length < 2 || !text.startsWith('"') || !text.endsWith('"')) return text;
  const bytes: number[] = [];
  const body = text.slice(1, -1);
  for (let i = 0; i < body.length; i += 1) {
    const char = body.charAt(i);
    if (char !== '\\') {
      bytes.push(...Buffer.from(char, 'utf8'));
      continue;
    }
    const octal = body.slice(i + 1, i + 4);
    if (OCTAL.test(octal)) {
      bytes.push(parseInt(octal, 8));
      i += 3;
      continue;
    }
    const next = body.charAt(i + 1);
    bytes.push(ESCAPES[next] ?? next.charCodeAt(0));
    i += 1;
  }
  return Buffer.from(bytes).toString('utf8');
}

const INDEX = /^index [0-9a-f]+\.\.([0-9a-f]+)(?: \d+)?$/;
const HUNK = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/;

/**
 * The added lines of a `git diff --full-index` patch: in each hunk, from the new side's start in
 * its header, a `+` line is added and a context line only counted, so that no context line is
 * ever read as added. A deleted file and a section with no hunk (a pure rename) give nothing.
 */
export function addedLines(patch: string): AddedLines[] {
  const files: AddedLines[] = [];
  let current: AddedLines | undefined;
  let blob: string | undefined;
  let inHunks = false;
  let next = 0;
  for (const line of patch.split('\n')) {
    if (line.startsWith('diff --git ')) {
      current = undefined;
      blob = undefined;
      inHunks = false;
      continue;
    }
    if (!inHunks) {
      const index = INDEX.exec(line);
      if (index !== null) blob = index[1];
      if (line.startsWith('+++ ')) {
        // git ends the line with a tab when the name holds a space (for patch(1)).
        const path = unquotePath(line.slice(4).replace(/\t$/, ''));
        if (path.startsWith('b/') && blob !== undefined) {
          current = { path: path.slice(2), blob, lines: [] };
          files.push(current);
        }
      }
    }
    const hunk = HUNK.exec(line);
    if (hunk !== null) {
      inHunks = true;
      next = Number(hunk[1]);
    } else if (inHunks && line.startsWith('+')) {
      current?.lines.push(next);
      next += 1;
    } else if (inHunks && line.startsWith(' ')) {
      next += 1;
    }
  }
  return files.filter((file) => file.lines.length > 0);
}

/** The `built-in/` folders of `.wingfoil/`, which the packs' composition writes (task-115 D1). */
const BUILT_IN = /^\.wingfoil\/(?:[^/]+\/)*built-in\//;

/**
 * A Markdown file the rule reads (dl-046 P1): out of it the fixtures, the catalog and the
 * `built-in/` folders of `.wingfoil/`. `isCode` accepts the TypeScript ones (plan-117 ruling C).
 */
export function inScope(path: string): boolean {
  return path.endsWith('.md') && !path.startsWith('tests/fixtures/') && path !== 'CATALOG.md'
    && !BUILT_IN.test(path);
}

/**
 * A TypeScript file the rule reads (plan-117 ruling C): under `src/` or `tests/`, out of the
 * fixtures. None of the Markdown exemptions applies to its lines.
 */
function isCode(path: string): boolean {
  return /^(?:src|tests)\/.*\.ts$/.test(path) && !path.startsWith('tests/fixtures/');
}

/** The file's lines, without their endings; the empty piece after a trailing newline dropped. */
export function splitLines(text: string): string[] {
  const lines = text.split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  return lines.map((line) => line.replace(/\r$/, ''));
}

const TABLE_ROW = /^[ \t]*(?:>[ \t]*)*\|/;
const LINK_REFERENCE = /^ {0,3}\[[^\]]+\]:[ \t]*\S/;

/** The number of frontmatter lines: line 1 `---` to the next `---`, both; 0 for none. */
function frontmatterLength(lines: string[]): number {
  if (lines[0] !== '---') return 0;
  return lines.indexOf('---', 1) + 1;
}

const NEW_ITEM = /^ {0,3}(?:[-*+]|\d{1,9}[.)]) +/;

/**
 * The fence lines and the code between them, the frontmatter blanked first. A `code` line counts
 * as fenced only while a fence opened by a `fence` line is open in the same container, so that an
 * indented code block is not exempt; a fence line that starts a new list item opens a fence.
 */
function fencedLines(lines: string[], frontmatter: number): number[] {
  const fenced: number[] = [];
  const blanked = lines.map((line, i) => (i < frontmatter ? '' : line));
  let open: string | undefined;
  for (const line of scanMarkdown(blanked.join('\n')).lines) {
    if (open !== undefined && line.container !== open) open = undefined;
    if (line.kind === 'fence') {
      fenced.push(line.line);
      open = open === undefined || NEW_ITEM.test(line.raw) ? line.container : undefined;
    } else if (line.kind === 'code' && open !== undefined) {
      fenced.push(line.line);
    } else {
      open = undefined;
    }
  }
  return fenced;
}

/** The name WingFoil's own region (`AGENTS.md`, task-115 D1) goes by: none of this repository's. */
const WINGFOIL = ' wingfoil';

/** A marker's kind and region name: this repository's (`MARKER`), or WingFoil's. */
function markerOf(line: string): { kind: string; name: string } | undefined {
  if (line === REGION_BEGIN) return { kind: 'begin', name: WINGFOIL };
  if (line === REGION_END) return { kind: 'end', name: WINGFOIL };
  const marker = MARKER.exec(line);
  return marker === null ? undefined : { kind: marker[1] ?? '', name: marker[2] ?? '' };
}

/**
 * The generated regions' lines, markers included; a `begin` with no matching `end` runs to the
 * end of the file. Markers are read on every line, inside a fence too, as the Acceptance reads
 * them.
 */
function generatedLines(lines: string[]): number[] {
  const generated: number[] = [];
  let region: string | undefined;
  lines.forEach((line, i) => {
    const marker = markerOf(line);
    if (region === undefined && marker?.kind === 'begin') region = marker.name;
    if (region !== undefined) generated.push(i + 1);
    if (marker?.kind === 'end' && marker.name === region) region = undefined;
  });
  return generated;
}

/** The 1-based numbers of the lines dl-046 P1 exempts, read from the whole file. */
export function exemptLines(lines: string[]): Set<number> {
  const frontmatter = frontmatterLength(lines);
  const exempt = new Set<number>(Array.from({ length: frontmatter }, (_, i) => i + 1));
  lines.forEach((line, i) => {
    if (TABLE_ROW.test(line) || LINK_REFERENCE.test(line)) exempt.add(i + 1);
  });
  for (const n of [...fencedLines(lines, frontmatter), ...generatedLines(lines)]) exempt.add(n);
  return exempt;
}

interface Breach {
  path: string;
  line: number;
  length: number;
}

/** The breaches of one file: its added lines over the limit, not exempt (code has no exemption). */
export function fileBreaches(path: string, text: string, added: number[]): Breach[] {
  const lines = splitLines(text);
  const exempt = isCode(path) ? new Set<number>() : exemptLines(lines);
  const breaches: Breach[] = [];
  for (const n of added) {
    const line = lines[n - 1];
    if (line === undefined || exempt.has(n)) continue;
    const length = [...line].length;
    if (length > LIMIT) breaches.push({ path, line: n, length });
  }
  return breaches;
}

function compare(a: Breach, b: Breach): number {
  if (a.path !== b.path) return a.path < b.path ? -1 : 1;
  return a.line - b.line;
}

/** The files the path rule does not read: its own source and tests (task-120 criterion 3). */
const PATH_EXEMPT = new Set(['src/check-texts-paths.ts', 'tests/check-texts-paths.test.ts',
  'tests/hooks.test.ts']);

/** The variables git gives a hook that name the index and repository it commits (task-120). */
const HOOK_VARIABLES = ['GIT_INDEX_FILE', 'GIT_DIR', 'GIT_WORK_TREE'];

/** The hook's variables found in `env`, each made absolute against the process's directory. */
function hookEnvironment(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  const extra: NodeJS.ProcessEnv = {};
  for (const name of HOOK_VARIABLES) {
    const value = env[name];
    if (value !== undefined && value !== '') extra[name] = resolvePath(value);
  }
  return extra;
}

/** The commits of `a..b` (two-dot), each with its message, oldest last as `git log` gives them. */
function rangeMessages(repo: string, a: string, b: string): { sha: string; text: string }[] {
  const raw = runGit(repo, ['log', '--no-color', '--format=%H%x00%B%x00', `${a}..${b}`])
    .toString('utf8');
  const parts = raw.split('\0');
  const messages: { sha: string; text: string }[] = [];
  for (let i = 0; i + 1 < parts.length; i += 2) {
    messages.push({ sha: (parts[i] ?? '').trim(), text: parts[i + 1] ?? '' });
  }
  return messages;
}

/** The commits whose messages a mode reads: `<ref>..HEAD` for `--base`, `a..b` for `--range`. */
function messageRange(repo: string, mode: Mode): [string, string] | undefined {
  if (mode.kind === 'base') return [resolve(repo, mode.ref), resolve(repo, 'HEAD')];
  if (mode.kind === 'range') return [resolve(repo, mode.a), resolve(repo, mode.b)];
  return undefined;
}

function pathLine(where: string, line: number, column: number, name: string): string {
  return `${where}:${line}:${column}: a local path (${name}, dl-061)`;
}

/** The path rule's lines for a text read as `where`. */
function pathLines(where: string, text: string): string[] {
  return pathFindings(text).map((found) => pathLine(where, found.line, found.column, found.name));
}

/** The result of the findings: each breach and its total, each local path and its total. */
function result(breaches: Breach[], paths: string[]): TextsResult {
  if (breaches.length === 0 && paths.length === 0) return { code: 0, out: [], err: [] };
  const out: string[] = [];
  if (breaches.length > 0) {
    out.push(...breaches.map((breach) =>
      `${breach.path}:${breach.line}: ${breach.length} characters (at most ${LIMIT}, dl-046)`));
    out.push(`check:texts: ${breaches.length} lines over ${LIMIT} characters`);
  }
  if (paths.length > 0) {
    out.push(...paths);
    out.push(`check:texts: ${paths.length} local paths`);
  }
  return { code: 1, out, err: [] };
}

/** The path rule on a message file, the `commit-msg` hook's input (task-120 criterion 4). */
function checkMessage(file: string): TextsResult {
  let raw: string;
  try {
    raw = readFileSync(file, 'utf8');
  } catch (error) {
    throw new UsageError(`check:texts: the message ${file} cannot be read: ${
      (error as Error).message}`);
  }
  return result([], pathLines(file, messageText(raw)));
}

/**
 * Runs the check on the repository at `repo`. `env` is the caller's environment, read in the staged
 * mode only for the index git gives a hook (task-120 criterion 2).
 */
export function checkTexts(repo: string, args: string[], env: NodeJS.ProcessEnv = process.env):
TextsResult {
  try {
    const mode = parseArgs(args);
    if (mode.kind === 'message') return checkMessage(mode.file);
    const extra = mode.kind === 'staged' ? hookEnvironment(env) : {};
    const patch = runGit(repo, diffArgs(repo, mode), undefined, extra).toString('utf8');
    const changed = addedLines(patch);
    const blobs = readBlobs(repo, changed.map((file) => file.blob));
    const breaches: Breach[] = [];
    const paths: string[] = [];
    changed.forEach((file, i) => {
      const bytes = blobs[i] ?? Buffer.alloc(0);
      const text = bytes.toString('utf8');
      if (inScope(file.path) || isCode(file.path)) {
        breaches.push(...fileBreaches(file.path, text, file.lines));
      }
      if (PATH_EXEMPT.has(file.path) || bytes.includes(0)) return;
      const added = new Set(file.lines);
      for (const found of pathFindings(text)) {
        if (added.has(found.line)) {
          paths.push(pathLine(file.path, found.line, found.column, found.name));
        }
      }
    });
    breaches.sort(compare);
    const range = messageRange(repo, mode);
    if (range !== undefined) {
      for (const { sha, text } of rangeMessages(repo, range[0], range[1])) {
        paths.push(...pathLines(`commit ${sha.slice(0, 12)}`, text));
      }
    }
    return result(breaches, paths);
  } catch (error) {
    if (error instanceof UsageError || error instanceof GitError) {
      return { code: 2, out: [], err: [error.message.replace(/\s*\n\s*/g, ' ')] };
    }
    throw error;
  }
}
