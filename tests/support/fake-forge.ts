import { chmodSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync }
  from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { REPO_ROOT } from './paths';

// The fake forge (task-127): a stand-in for the subset of GitHub's CLI the pack
// governance/pull-request-merge uses. Its logic is tests/support/fake-forge/gh.mjs; this helper
// writes a `gh` shim running it into a temporary directory and gives a test the environment that
// puts the shim first on PATH, as stub-wingfoil.ts does for WingFoil.

/** A git identity: the author of a merge, standing for the account `gh` is signed in with. */
export interface FakeIdentity {
  name: string;
  email: string;
}

/** A pull request as the fake stores it, one JSON file per pull request. */
export interface FakePull {
  number: number;
  title: string;
  body: string;
  state: 'OPEN' | 'MERGED' | 'CLOSED';
  baseRefName: string;
  headRefName: string;
  /** The head branch's tip, read again while the pull request is open. */
  headRefOid: string;
  url: string;
  /** The merge commit's SHA; null until merged. */
  mergeCommit: string | null;
  mergedAt: string | null;
  /** The commits the pull request brought, oldest first: updated while open, fixed at merge. */
  commits: string[];
}

export interface FakeForgeOptions {
  /** The git repository the fake writes in: the project's origin, bare or not. */
  repository: string;
  /** `GH_REPO`, `<owner>/<repo>`; `example-owner/example-repo` by default. */
  repo?: string;
  /** The merge's author; a fictional developer by default, none with null. */
  author?: FakeIdentity | null;
}

/** The merge commit's committer: GitHub's, no team member's (dl-049 D4). */
export const GITHUB_COMMITTER: FakeIdentity = { name: 'GitHub', email: 'noreply@github.example' };
/** The merge commit's author and committer date, and `mergedAt`, so the fixtures reproduce. */
export const MERGE_DATE = '2026-01-15T10:00:00Z';
export const DEFAULT_AUTHOR: FakeIdentity = {
  name: 'Kittiwake Developer', email: 'developer@kittiwake.example',
};
export const FAKE_GH = join(REPO_ROOT, 'tests', 'support', 'fake-forge', 'gh.mjs');

/** A fake forge in a temporary directory; `dispose` removes it. */
export class FakeForge {
  readonly dir: string;
  readonly bin: string;
  readonly state: string;
  readonly repository: string;
  readonly repo: string;
  readonly author: FakeIdentity | null;

  constructor(options: FakeForgeOptions) {
    this.dir = mkdtempSync(join(tmpdir(), 'fake-forge-'));
    this.bin = join(this.dir, 'bin');
    this.state = join(this.dir, 'state');
    mkdirSync(this.bin);
    mkdirSync(this.state);
    this.repository = options.repository;
    this.repo = options.repo ?? 'example-owner/example-repo';
    this.author = options.author === undefined ? DEFAULT_AUTHOR : options.author;
    const shim = join(this.bin, 'gh');
    writeFileSync(shim,
      `#!/bin/sh\nexec ${JSON.stringify(process.execPath)} ${JSON.stringify(FAKE_GH)} "$@"\n`);
    chmodSync(shim, 0o755);
  }

  /** The environment of a command run against the fake: `base` (process.env by default). */
  env(base: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv {
    const env: NodeJS.ProcessEnv = {
      ...base,
      PATH: [this.bin, base['PATH'] ?? ''].join(delimiter),
      GH_REPO: this.repo,
      FAKE_FORGE_STATE: this.state,
      FAKE_FORGE_REPOSITORY: this.repository,
    };
    if (this.author === null) delete env['FAKE_FORGE_AUTHOR'];
    else env['FAKE_FORGE_AUTHOR'] = `${this.author.name} <${this.author.email}>`;
    return env;
  }

  /** The stored pull request `number`. */
  readPull(number: number): FakePull {
    return JSON.parse(readFileSync(this.file(number), 'utf8')) as FakePull;
  }

  /** Store `pull`, as the fake does: task-128 writes a squash's one-parent merge this way. */
  writePull(pull: FakePull): void {
    writeFileSync(this.file(pull.number), `${JSON.stringify(pull, null, 2)}\n`);
  }

  /** Every stored pull request, by number. */
  pulls(): FakePull[] {
    return readdirSync(this.state).filter((name) => /^\d+\.json$/.test(name))
      .map((name) => Number(name.slice(0, -'.json'.length))).sort((a, b) => a - b)
      .map((number) => this.readPull(number));
  }

  dispose(): void {
    rmSync(this.dir, { recursive: true, force: true });
  }

  private file(number: number): string {
    return join(this.state, `${number}.json`);
  }
}
