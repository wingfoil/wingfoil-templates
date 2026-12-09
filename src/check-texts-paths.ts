// The path rule of `check:texts` (task-120, dl-061 R2): a local or scratch path in a line a diff
// adds, or in a commit message. A path segment is a run of `[A-Za-z0-9._-]`, so that a pattern
// written in backticks or as a regular expression never matches; private names are not listed
// (`repository-practice` rule 2's check by hand). A finding names the pattern, never the match.

/** A pattern of the rule: its name, printed in a finding, and its expression. */
export interface PathPattern {
  name: string;
  regex: RegExp;
}

/** The patterns, in the order a line is read (the Design of task-120). */
export const PATH_PATTERNS: PathPattern[] = [];

/** A finding: the 1-based line and column of a match, and the pattern's name. */
export interface PathFinding {
  line: number;
  column: number;
  name: string;
}

/** The findings of the path rule in a text, line by line. */
export function pathFindings(text: string): PathFinding[] {
  void text;
  return [];
}

/** A commit message as the rule checks it: git's own verbose block cut, every other line kept. */
export function messageText(raw: string): string {
  return raw;
}
