---
id: task-133-the-matrix-and-root-lockfiles-move-hono-past-ghsa-fchq-xxfc-3c5m-bug-020-plan-119-task-133
type: task
title: "The matrix and root lockfiles move hono past GHSA-fchq-xxfc-3c5m (bug-020, plan-119 task-133)"
status: approved
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: ""            # tooling task (tooling-delivery v7), plan-119 task-133
depends_on: []
tags: ["tooling","ci","dependencies"]
---

## Context

plan-119's only task (outline points 1 … 7, the approver's OK of 2026-12-23), fixing bug-020
(`major`, tooling, `planned` at `4a1a0cd6`): since the advisory GHSA-fchq-xxfc-3c5m on `hono`
(`<4.13.26`, low) was published on 2026-12-22, the CI's "Audit every matrix release's lockfile" step
fails on every push (first red run 51340202783 on `3bae311f`, task-132's branch; `main`'s last run,
50830766391 on `5a05c551`, is green and older than the advisory). task-132 (plan-117) waits for it.

What exists (`main` at `4a1a0cd6`):
- `src/matrix/wingfoil-0.2.2/package-lock.json`, `-0.3.0` and `-0.3.1`: `hono` 4.13.18; `-0.3.2`:
  4.13.16; a runtime dependency of the pinned `wingfoil`, through `@modelcontextprotocol/sdk`
  (`^4.11.4`) and `@hono/node-server` (peer, `^4 || ^5.0.0-0`).
- The root `package-lock.json`: `hono` 4.13.18, `dev`, through `wingfoil`: `npm audit --omit=dev`
  passes, the whole-tree audit warns (dl-035 A1).
- On copies of the five folders, `npm audit fix --package-lock-only` with npm 11.6.2 on Node.js
  22.21.0 changes three lines per lockfile (`version`, `resolved`, `integrity`), to 4.13.28, nothing
  else; npm 10.9.x also drops `"peer": true` flags (bug-020 › Reproduction).
- The CI's matrix cache is keyed by the matrix lockfiles (`ci.yml`), so a changed one installs its
  release afresh.

## Acceptance

A lockfile-only change with no code: no test is written or changed (`tooling-delivery` › `red`
records that it changes no test, so no tester invocation and no red commit); a test asserting a
transitive version would duplicate `npm audit`, which needs the network, and go stale. The red and
green are the commands' exit codes, recorded in the Execution Notes with their summary lines.

1. **Red** (recorded): on the branch before the fix, `npm audit` exits 1 naming `hono` ("1 low
   severity vulnerability") in `src/matrix/wingfoil-0.2.2`, `-0.3.0`, `-0.3.1`, `-0.3.2` and in the
   root; the CI's first red run, 51340202783, cited.
2. **The fix** (plan-119 points 1, 2): `node -v` 22.21.0 and `npm -v` 11.6.2 read first
   (`/usr/local/bin` first in `PATH`); `npm audit fix --package-lock-only --ignore-scripts` in the
   five folders; the fix commit's diff is the five `package-lock.json` files, three lines each,
   moving only the `hono` entry, to 4.13.28 (expected, not required: a later 4.x that `audit fix`
   picks is recorded and reviewed under criterion 3); no `"peer"` or `"dev"` flag added or removed;
   every `package.json`, the pinned `wingfoil` versions, `.wingfoil/` and `composition.yaml`
   unchanged. Any other move goes to the approver (dl-019) before any other approach.
3. **Green and adr-003's review** (points 3, 4): `npm audit` exits 0 in the five folders and `npm
   audit --omit=dev` in the root; `npm ls hono --package-lock-only` shows only the moved version in
   each; in the root, after `npm ci`, `npm audit signatures` verifies (its signatures and
   attestations counted) and, after `npm run build`, `npm run check:pins` exits 0; the moved
   version's licence, publisher, provenance, publication date, dependencies and engines read from
   the registry against 4.13.18's and 4.13.16's, and its changes since them from the release notes.
4. **Checks on the frozen commit**, after the build review (point 5, dl-039): the branch CI
   `success`, its three audit steps `success` on both shard-1 jobs and no warning titled "npm audit
   of the whole root tree (dl-035)" in the annotations; every job's duration recorded, each under 22
   minutes, one over 25 to the approver; the shards' step times recorded, gating nothing (plan-117
   ruling B); from a clean worktree on Node.js 22.21.0, after `npm ci` and `npm run build`: `npm run
   validate:publication`, the golden tree in publication mode (`npm run validate:publication --
   --tree tests/fixtures/compose/tree --param project_name=Golden`) and `npm run -s wingfoil --
   workflow list`, each exit 0; the pre-commit hook passed on every commit (dl-061).
5. **Delivery and after the merge** (points 6, 7): the branch `task/task-133-hono-lockfiles` from
   `main`, in a worktree of its own, started once task-132 is parked on its branch; the privacy
   check of the diff recorded (`repository-practice` rule 2); on the approver's OK, `git merge
   --no-ff --no-commit`, `npm ci` and `npm run build` in the main checkout, then `git commit`;
   `workflow list`, `lint` and `check:composition` exit 0; the approver pushes `main`, read on
   origin with `git ls-remote`; `main`'s CI green with no audit failure or warning, its run and
   every job's duration recorded in bug-020's and plan-119's notes; task-132 submitted again under
   plan-117 (plan-119 point 7); then the close commit and `approved → done`.

## Design

A lockfile-only change (Acceptance's preamble): the red is `npm audit`'s runs, no test.
1. **Red:** on `task/task-133-hono-lockfiles`, from `main` at `9850c137`, in a worktree of its own:
   `npm audit` in the four matrix folders and the root, exit code and summary line recorded
   (criterion 1).
2. **Fix:** with `node -v` and `npm -v` read, `npm audit fix --package-lock-only --ignore-scripts`
   in the five folders; the diff read line by line (criterion 2). One commit, the five lockfiles
   staged by name.
3. **Green and adr-003:** `npm audit` and `npm ls hono` in the five folders; in the root `npm ci`,
   `npm audit signatures`, `npm run build`, `npm run check:pins`; the registry and the release notes
   read (criterion 3).
4. **Checks:** the build review (dl-017); then, on the frozen commit, the branch's push, its CI, and
   dl-039 R1's local list (criterion 4); the notes committed, `in-progress → in-review`.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-23: independent review of the body (dl-017, `b1f09c87`): approve after amendments; no
  blocker, major or medium, two minor (`check:pins` needs the build; criterion 4 names every warning
  of the root tree's audit step) and two nits (task-132's return; plan-119's Gates line), all
  applied in the commit that records this note. No re-review: wording (`engine-practice` rule 6).
- 2026-12-23: `pending → backlog` by the approver (`79a1ef3e`), with bug-020 `planned → in-progress`
  (`9850c137`); task-132 parked on its branch (`f532a2e4`), so this is the one tooling task in
  progress; `backlog → in-progress` (`88028cad`).
- 2026-12-23: red (criterion 1), at `88028cad`, npm 11.6.2 on Node.js 22.21.0, after `npm ci`: `npm
  audit` exit 1, "1 low severity vulnerability" (`hono`), in `src/matrix/wingfoil-0.2.2`, `-0.3.0`,
  `-0.3.1`, `-0.3.2` and in the root; the CI's first red run 51340202783. This task changes no test
  (`tooling-delivery` › `red`): no tester invocation, no red commit.
- 2026-12-23: the fix (criterion 2), `9da6ca20`: `node -v` 22.21.0, `npm -v` 11.6.2; `npm audit fix
  --package-lock-only --ignore-scripts` exit 0 in the five folders; the diff is the five
  `package-lock.json` files, three lines each (`version`, `resolved`, `integrity`), `hono` 4.13.18
  (4.13.16 in `-0.3.2`) → 4.13.28; no flag, no `package.json` and nothing under `.wingfoil/`
  changed. The hook refused the commit until `npm ci` and `npm run build` were run again, the
  lockfile being newer than the build, as it is made to.
- 2026-12-23: green (criterion 3), at `9da6ca20`: `npm audit` exit 0 in the five folders, `npm audit
  --omit=dev` exit 0 in the root ("found 0 vulnerabilities"); `npm ls hono --package-lock-only`
  shows only `hono@4.13.28` in each. In the root, after `npm ci`: `npm audit signatures` exit 0, 190
  packages with verified signatures and 44 with verified attestations (the counts of plan-103);
  after `npm run build`, `check:pins` exit 0.
- 2026-12-23: adr-003's review of `hono` 4.13.28 (criterion 3), from the registry against 4.13.18
  (published 2026-11-11) and 4.13.16 (2026-11-01): published 2026-12-22, MIT, `node >=16.9.0`, no
  dependencies, published by GitHub Actions with SLSA provenance, each the same in the three. Its
  release notes from 4.13.17 to 4.13.28: a patch line of fixes, with security releases at 4.13.18,
  4.13.23, 4.13.26 (this advisory), 4.13.27 and 4.13.28 and hardening at 4.13.21 and 4.13.22; two
  additions in 4.13.19 (options of `secure-headers` and `jwt`); none announces a breaking change.
- 2026-12-23: independent build review (dl-017) of `9da6ca20`, at `e0901aee`: approve after
  amendments; no blocker, major or medium, one minor and one nit, both on the note of adr-003's
  review and applied here; the lockfiles unchanged, red and green reproduced, the integrity hash
  read against the registry. (minor) Some of the fixes since 4.13.16 reject input accepted before
  (`mount`, `jwt`, `basic-auth`, `validator`, the Lambda adapters); none reaches the installed
  `wingfoil` releases: apart from the SDK's examples, only `@hono/node-server` imports `hono`, its
  `hono/ws` and `hono/utils/mime`, and `wingfoil` does not import the SDK's module that loads it.
  (nit) hono 4 receives security fixes only, until the end of April 2027 (release notes of 4.13.26):
  an advisory after that may have no 4.x fix, the SDK asking `^4.11.4`; told to the approver at
  plan-119's close. No re-review: wording (`engine-practice` rule 6). The build is frozen at
  `9da6ca20`.
- 2026-12-23: the privacy check (`repository-practice` rule 2) of the branch's diff and messages: no
  local path, session or private name.
- 2026-12-23: checks on the frozen build (criterion 4), at `c518907a` (documentation only since
  `9da6ca20`). The branch CI, run 51360062969, `success`: `validate (22.12.0, 1)` 9 min 53 s,
  `validate (22.21.0, 1)` 12 min 7 s, `validate (22.12.0, 2)` 11 min 49 s, `validate (22.21.0, 2)`
  12 min 23 s, each under 22 minutes; the three audit steps `success` on both shard-1 jobs, no
  annotation on any job; the shards' step times, summed over both versions, shard 1 1288 s and shard
  2 1426 s, 9.7% of the larger (recorded, gating nothing). dl-039's local list on Node.js 22.21.0,
  from the clean worktree after `npm ci` and `npm run build`: `validate:publication`, the golden
  tree in publication mode and `workflow list`, each exit 0. The pre-commit hook passed on every
  commit. Criteria 1 … 4 hold; 5 is the delivery. SA-1 (`engine-practice` rule 8) may be cited: the
  evidence is green and the build review has no open finding.
- 2026-12-23: delivery (criterion 5): `in-review → approved` by the approver on SA-1 (`12ca2f48`),
  with bug-020 `→ resolved` (`6c3bd5b6`); merged `--no-ff` at `06cc17f7` on the approver's OK, after
  `npm ci` and `npm run build`; `check:texts`, `lint`, `check:composition` and `workflow list` exit
  0, `npm audit` exit 0 in the five folders; pushed by the approver, read on origin with `git
  ls-remote`. `main`'s CI on the merge, run 51363952356, `success`: `validate (22.12.0, 1)` 12 min
  53 s, `validate (22.12.0, 2)` 19 min 43 s, `validate (22.21.0, 1)` 9 min 43 s, `validate (22.21.0,
  2)` 18 min 1 s, each under 22 minutes; the three audit steps `success` on both shard-1 jobs, no
  annotation on any job; Pages 51363952542 `success`. task-132 submitted again on its branch
  (`48f3f13a`). `approved → done`.
