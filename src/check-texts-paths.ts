// The path rule of `check:texts` (task-120, dl-061 R2): a local or scratch path in a line a diff
// adds, or in a commit message. A path segment is a run of `[A-Za-z0-9._-]`, so that a pattern
// written in backticks or as a regular expression never matches; private names are not listed
// (`repository-practice` rule 2's check by hand). A finding names the pattern, never the match.

/** A pattern of the rule: its name, printed in a finding, and its expression. */
export interface PathPattern {
  name: string;
  regex: RegExp;
}

/** A path segment: a run of the characters a user, folder or file name is made of. */
const SEGMENT = '[A-Za-z0-9._-]+';

/** The patterns, in the order a line is read (the Design of task-120). */
export const PATH_PATTERNS: PathPattern[] = [
  { name: 'home-unix', regex: new RegExp(`/home/${SEGMENT}`, 'g') },
  // A drive letter before `/Users/` is `home-windows`'s match, not this one's.
  { name: 'home-macos', regex: new RegExp(`(?<![A-Za-z]:)/Users/${SEGMENT}`, 'g') },
  { name: 'home-windows', regex: new RegExp(`[A-Za-z]:[\\\\/]Users[\\\\/]${SEGMENT}`, 'g') },
  { name: 'scratch-agent', regex: /\/tmp\/claude-[0-9]/g },
  { name: 'scratch-macos', regex: new RegExp(`/var/folders/${SEGMENT}/`, 'g') },
  { name: 'runtime-user', regex: /\/run\/user\/[0-9]+/g },
];

/** A finding: the 1-based line and column of a match, and the pattern's name. */
export interface PathFinding {
  line: number;
  column: number;
  name: string;
}

/** The findings of the path rule in a text, line by line. */
export function pathFindings(text: string): PathFinding[] {
  const findings: PathFinding[] = [];
  text.split('\n').forEach((raw, i) => {
    const line = raw.replace(/\r$/, '');
    const found: { index: number; name: string }[] = [];
    for (const pattern of PATH_PATTERNS) {
      for (const match of line.matchAll(pattern.regex)) {
        found.push({ index: match.index, name: pattern.name });
      }
    }
    found.sort((a, b) => a.index - b.index);
    for (const { index, name } of found) {
      // The column counts code points, as the 100-character rule counts a line's length.
      findings.push({ line: i + 1, column: [...line.slice(0, index)].length + 1, name });
    }
  });
  return findings;
}

/** git's scissors line, and the two lines below it in the verbose block of `commit -v`. */
const SCISSORS = '# ------------------------ >8 ------------------------';
const GIT_LINES = ['# Do not modify or remove the line above.',
  '# Everything below it will be ignored.'];

/** A commit message as the rule checks it: git's own verbose block cut, every other line kept. */
export function messageText(raw: string): string {
  const lines = raw.split('\n');
  for (let i = 0; i + 3 < lines.length; i += 1) {
    if (lines[i] === SCISSORS && lines[i + 1] === GIT_LINES[0] && lines[i + 2] === GIT_LINES[1]
      && (lines[i + 3] ?? '').startsWith('diff --git ')) {
      return lines.slice(0, i).join('\n');
    }
  }
  return raw;
}
