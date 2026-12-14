// The fake forge's `gh` (task-127): a stub until the build.
import { stderr } from 'node:process';
import process from 'node:process';

stderr.write('fake forge: not implemented\n');
process.exitCode = 1;
