// `npm run check:composition [-- [--tree <dir>] [--record <path>]]` (task-114, dl-055 A2): the
// committed configuration checked against its packs' composition. The result's lines go to
// standard output on exit 0 and 1, to standard error on 2 and 3.
import { runCheckComposition } from './check-composition';

const result = runCheckComposition(process.argv.slice(2));
const stream = result.code <= 1 ? process.stdout : process.stderr;
for (const line of result.lines) stream.write(`${line}\n`);
process.exitCode = result.code;
