// The conversation's script (spec-005), copied by a project to
// scripts/pull-request-conversation.mjs and run by its workflow files as
// `node pull-request-conversation.mjs <filter|receive|run|publish>`. It reads only its environment
// and the event's file, and needs no dependency.
// Exit codes: 0 done, a drop or a fixed reply included; 1 a fault of the project or of the run;
// 2 the environment.
import console from 'node:console';
import process from 'node:process';

const PREFIX = 'pull-request-conversation: ';

/** The subcommands, one for each job. */
const SUBCOMMANDS = ['filter', 'receive', 'run', 'publish'];

function main() {
  const [subcommand] = process.argv.slice(2);
  if (!SUBCOMMANDS.includes(subcommand)) {
    console.error(`${PREFIX}usage: pull-request-conversation.mjs <${SUBCOMMANDS.join('|')}>`);
    process.exitCode = 1;
    return;
  }
  console.error(`${PREFIX}${subcommand} is not written yet: it refuses`);
  process.exitCode = 1;
}

main();
