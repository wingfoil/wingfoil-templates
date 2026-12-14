// The merge gate's script (spec-004 §6.4), copied by a project to scripts/pull-request-gate.mjs.
// A stub (task-125's Design): the build writes the checks; until then every run fails.
import console from 'node:console';
import process from 'node:process';

console.error('pull-request-gate: not implemented');
process.exitCode = 1;
