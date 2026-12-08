// `npm run -s measures -- [--since <rev>] [--until <rev>] [--format md|json]`: the measures of
// dl-056 E7 over the repository of the current directory (task-119). Exit 0; 2 (a revision git
// cannot resolve, a git failure); 3 (bad usage). The report on stdout, errors on stderr.

export interface Outcome {
  code: number;
  stdout?: string;
  stderr?: string;
}

export function runMeasures(argv: string[], cwd: string): Outcome {
  void argv; void cwd;
  throw new Error('not implemented');
}

if (require.main === module) {
  const outcome = runMeasures(process.argv.slice(2), process.cwd());
  if (outcome.stdout !== undefined) process.stdout.write(outcome.stdout);
  if (outcome.stderr !== undefined) process.stderr.write(`${outcome.stderr}\n`);
  process.exitCode = outcome.code;
}
