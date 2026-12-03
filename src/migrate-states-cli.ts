// `npm run migrate:states [-- --apply] [-- --type decision-log|adr|bug]` (task-115, dl-055 Q4):
// the Memory elements moved to the packs' machines. A dry run by default; `--apply` writes, on a
// clean working tree only. Files written before an I/O error stay: `git checkout -- <dir>`
// restores them. The result's lines go to standard output on exit 0 and 1, to standard error on
// 2 and 3.
import { runMigrateStates } from './migrate-states';

const result = runMigrateStates(process.argv.slice(2));
const stream = result.code <= 1 ? process.stdout : process.stderr;
for (const line of result.lines) stream.write(`${line}\n`);
process.exitCode = result.code;
