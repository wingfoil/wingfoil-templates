// `npm run -s measures -- [--since <rev>] [--until <rev>] [--format md|json]`: the measures of
// dl-056 E7 over the repository of the current directory (task-119). Exit 0; 2 (a revision git
// cannot resolve, a git failure); 3 (bad usage). The report on stdout, errors on stderr.
import { parseArgs } from 'node:util';

import { GitError, resolveCommit, runGit } from './git';
import { computeMeasures, renderJson, renderMarkdown } from './measures';
import { readMemoryTypes, readVisits } from './measures-history';

const USAGE = 'usage: measures [--since <rev>] [--until <rev>] [--format md|json]';

export interface Outcome {
  code: number;
  stdout?: string;
  stderr?: string;
}

export function runMeasures(argv: string[], cwd: string): Outcome {
  let since: string | undefined;
  let until: string;
  let format: string;
  try {
    const { values, positionals } = parseArgs({
      args: argv,
      options: {
        since: { type: 'string' },
        until: { type: 'string' },
        format: { type: 'string' },
      },
      allowPositionals: true,
      strict: true,
    });
    if (positionals.length > 0) return { code: 3, stderr: `unexpected argument\n${USAGE}` };
    since = values.since;
    until = values.until ?? 'HEAD';
    format = values.format ?? 'md';
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { code: 3, stderr: `${message}\n${USAGE}` };
  }
  if (format !== 'md' && format !== 'json') {
    return { code: 3, stderr: `--format must be md or json\n${USAGE}` };
  }
  try {
    const head = resolveCommit(cwd, until);
    const base = since === undefined ? null : resolveCommit(cwd, since);
    const range = base === null ? [head] : [`${base}..${head}`];
    const inRange = new Set(runGit(cwd, ['rev-list', ...range]).toString('utf8').split('\n')
      .filter((line) => line !== ''));
    const untilTime = Number(runGit(cwd, ['show', '-s', '--format=%ct', head]).toString('utf8')
      .trim());
    const report = computeMeasures({
      visits: readVisits(cwd, head), inRange, since: base, until: head, untilTime,
      types: readMemoryTypes(cwd, head),
    });
    return { code: 0, stdout: format === 'json' ? renderJson(report) : renderMarkdown(report) };
  } catch (error) {
    if (error instanceof GitError) return { code: 2, stderr: error.message };
    throw error;
  }
}

if (require.main === module) {
  const outcome = runMeasures(process.argv.slice(2), process.cwd());
  if (outcome.stdout !== undefined) process.stdout.write(outcome.stdout);
  if (outcome.stderr !== undefined) process.stderr.write(`${outcome.stderr}\n`);
  process.exitCode = outcome.code;
}
