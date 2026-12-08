import { execFileSync } from 'node:child_process';

import { TestRepo } from './git-repo';

/** A fixed epoch for dated test repositories: 2023-11-14T22:13:20Z. */
export const T0 = 1_700_000_000;

/** An element file: a YAML frontmatter with its `status:` (none when null), then a body. */
export function elementText(id: string, status: string | null, body = 'Body.\n'): string {
  const statusLine = status === null ? '' : `status: ${status}\n`;
  return `---\nid: ${id}\n${statusLine}---\n\n${body}`;
}

/**
 * A `TestRepo` whose commits carry fixed author and committer times (UTC Unix seconds), so that
 * durations read from git are exact (task-119).
 */
export class DatedRepo extends TestRepo {
  private readonly times = new Map<string, number>();

  /** Runs git with both dates set to `time`. */
  gitAt(time: number, args: string[]): string {
    const date = `${time} +0000`;
    return execFileSync('git', args, {
      cwd: this.dir,
      env: { ...this.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date },
      stdio: ['pipe', 'pipe', 'pipe'],
    }).toString('utf8');
  }

  private head(time: number): string {
    const sha = this.git(['rev-parse', 'HEAD']).trim();
    this.times.set(sha, time);
    return sha;
  }

  /** Commits the whole working tree (additions, changes, deletions) at `time`. */
  commitAt(time: number, message: string): string {
    this.git(['add', '-A']);
    this.gitAt(time, ['commit', '--quiet', '--allow-empty', '-m', message]);
    return this.head(time);
  }

  /** Writes an element file. */
  element(path: string, id: string, status: string | null, body?: string): void {
    this.write(path, elementText(id, status, body));
  }

  /** Deletes a file from the working tree and the index. */
  remove(path: string): void {
    this.git(['rm', '--quiet', path]);
  }

  checkout(branch: string, create = false): void {
    this.git(create ? ['checkout', '--quiet', '-b', branch] : ['checkout', '--quiet', branch]);
  }

  /**
   * `git merge --no-ff` of `branch` into the current branch at `time`; `resolve` writes files (a
   * conflict's resolution or a hand-made merge result) before the merge commit.
   */
  mergeAt(time: number, branch: string, message: string,
    resolve: Record<string, string> = {}): string {
    try {
      this.gitAt(time, ['merge', '--quiet', '--no-ff', '--no-commit', branch]);
    } catch {
      // A conflict: `resolve` holds its resolution.
    }
    for (const [path, content] of Object.entries(resolve)) this.write(path, content);
    this.git(['add', '-A']);
    this.gitAt(time, ['commit', '--quiet', '--no-edit', '-m', message]);
    return this.head(time);
  }

  /** `git revert` of a commit at `time`. */
  revertAt(time: number, commit: string): string {
    this.gitAt(time, ['revert', '--no-edit', commit]);
    return this.head(time);
  }

  /** The committer time a commit of this repository was made with. */
  timeOf(sha: string): number {
    const time = this.times.get(sha);
    if (time === undefined) throw new Error(`no time recorded for ${sha}`);
    return time;
  }

  /** `git log --topo-order --reverse` up to `until`: each commit's index. */
  topoIndex(until: string): Map<string, number> {
    const shas = this.git(['log', '--topo-order', '--reverse', '--format=%H', until])
      .split('\n').filter((line) => line !== '');
    return new Map(shas.map((sha, index) => [sha, index]));
  }
}

export function withDatedRepo(body: (repo: DatedRepo) => void): void {
  const repo = new DatedRepo();
  try {
    body(repo);
  } finally {
    repo.dispose();
  }
}
