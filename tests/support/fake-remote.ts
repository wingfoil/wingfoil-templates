import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { REPO_ROOT } from './paths';

// The fake forge's remote (task-135): tests/support/fake-forge/remote.mjs in a process of its own,
// so that a test may run git, or a script that runs it, and wait for it.

export interface FakeRemoteOptions {
  /** The repository it serves: the project's origin, bare. */
  repository: string;
  /** The password it accepts, whatever the user. */
  token: string;
  /** `<owner>/<repo>` in its URL; `example-owner/example-repo` by default, as the fake forge's. */
  repo?: string;
  /** The environment of its process: process.env by default. */
  env?: NodeJS.ProcessEnv;
}

export interface FakeRemote {
  /** `http://127.0.0.1:<port>/<owner>/<repo>.git`, with no credential in it. */
  url: string;
  /**
   * Put a person's commit on `branch` at each of the next `times` pushes: `before` the push reads
   * the branch, so that git's client refuses the lease, or `during` it, so that the server does.
   */
  moveBranch(branch: string, times: number, when: 'before' | 'during'): Promise<void>;
  stop(): Promise<void>;
}

const REMOTE = join(REPO_ROOT, 'tests', 'support', 'fake-forge', 'remote.mjs');

export async function startRemote(options: FakeRemoteOptions): Promise<FakeRemote> {
  const { repository, token, repo = 'example-owner/example-repo', env = process.env } = options;
  const child = spawn(process.execPath, [REMOTE, repository, repo],
    { env, stdio: ['pipe', 'pipe', 'pipe'] });
  const exited = once(child, 'exit');
  let stderr = '';
  child.stderr.setEncoding('utf8').on('data', (text: string) => { stderr += text; });
  child.stdin.on('error', () => undefined);
  const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  const ask = async (request: object): Promise<{ port?: number; error?: string }> => {
    child.stdin.write(`${JSON.stringify(request)}\n`);
    const answer = await lines.next();
    if (answer.done === true) throw new Error(`the fake remote ended: ${stderr.trim()}`);
    return JSON.parse(answer.value) as { port?: number; error?: string };
  };
  const { port, error } = await ask({ token });
  if (port === undefined) throw new Error(`the fake remote: ${error ?? 'no port'}`);
  return {
    url: `http://127.0.0.1:${port}/${repo}.git`,
    moveBranch: async (branch, times, when) => {
      const { error: refused } = await ask({ branch, times, when });
      if (refused !== undefined) throw new Error(`the fake remote: ${refused}`);
    },
    stop: async () => {
      child.stdin.end();
      await exited;
    },
  };
}
