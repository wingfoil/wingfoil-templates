// `npm run check:composition [-- [--tree <dir>] [--record <path>]]`: the committed configuration
// checked against its packs' composition (dl-055 A2, task-114). Not built yet: the red step.

export interface CheckCompositionResult {
  code: number;
  lines: string[];
}

export function runCheckComposition(_argv: string[], _options: { cwd?: string } = {}):
CheckCompositionResult {
  return { code: 99, lines: [] };
}
