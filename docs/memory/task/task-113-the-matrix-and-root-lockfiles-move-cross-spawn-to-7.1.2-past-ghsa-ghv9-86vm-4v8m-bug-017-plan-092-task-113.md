---
id: task-113-the-matrix-and-root-lockfiles-move-cross-spawn-to-7.1.2-past-ghsa-ghv9-86vm-4v8m-bug-017-plan-092-task-113
type: task
title: "The matrix and root lockfiles move cross-spawn to 7.1.2, past GHSA-ghv9-86vm-4v8m (bug-017, plan-092 task-113)"
status: approved
pack: ""            # tooling task (tooling-delivery v5), plan-092 task-113
depends_on: []
tags: ["tooling","ci","dependencies"]
---

## Context

plan-092's only task (points 1 … 5, the approver's OK of 2026-12-01), fixing bug-017 (`major`,
approved at `a31dfbba`): the CI's "Audit every matrix release's lockfile" fails on every push since
the advisory GHSA-ghv9-86vm-4v8m on `cross-spawn` (7.0.0 … 7.0.6, critical) was published on
2026-12-01 (first red run 46605455571 on `28bddaf6`, again 46608754188 on `907370f7`; the last
green 46492320165 on `636a8a58`). task-112 (plan-091) waits for it.

What exists (`main` at plan-092's `submit`, `7cf7755a`):
- `src/matrix/wingfoil-0.2.2/package-lock.json`, `-0.3.0`, `-0.3.1` and `-0.3.2`: `cross-spawn`
  7.0.6, a runtime dependency of the pinned `wingfoil` through `@modelcontextprotocol/sdk`
  (`^7.0.5`); `npm audit` exits 1 in each ("1 critical severity vulnerability").
- The root `package-lock.json`: `cross-spawn` 7.0.6, `dev`, through `eslint` (`^7.0.6`) and
  `wingfoil@0.2.2`'s sdk (`^7.0.5`): `npm audit --omit=dev` passes, the whole-tree audit warns
  (dl-035 A1).
- On copies of the five lockfiles, `npm audit fix --package-lock-only` with npm 11.6.2 on Node.js
  22.21.0 (`/usr/local/bin`) changes three lines in each (`version`, `resolved`, `integrity`),
  7.0.6 → 7.1.2, nothing else; npm 10.9.x (Node.js 22's own) and npm 11.19.1 also drop nine
  `"peer": true` flags from the root lockfile (bug-017 › Reproduction; plan-092's review).
- The CI's matrix cache is keyed by `hashFiles('src/matrix/wingfoil-*/package-lock.json')`
  (`ci.yml`), so a changed matrix lockfile installs its release afresh.

## Acceptance

The change is a lockfile only, with no code and no test: dl-018 R1's test does not apply, since a
test asserting a transitive version would duplicate `npm audit`, which needs the network (the
`testing` directive keeps tests offline), and would go stale at the next advisory; `check:pins`
covers the pins only (as task-091). The red and green are `npm audit`'s exit codes, recorded with
the command and its summary line; the Design's red steps are those runs.

1. **Red** (recorded): on the branch before the fix, `npm audit` in `src/matrix/wingfoil-0.2.2`,
   `-0.3.0`, `-0.3.1`, `-0.3.2` and in the root exit 1 ("1 critical severity vulnerability"); the
   CI's first red run, 46605455571, cited.
2. **The fix** (plan-092 point 1): `npm -v` reads `11.6.2` first, recorded (`/usr/local/bin`
   first in `PATH`, Node.js 22.21.0); `npm audit fix --package-lock-only` (`--ignore-scripts`
   allowed) in the four matrix folders and the root; the fix commit's diff is the five
   `package-lock.json` files, three lines each, moving only the `cross-spawn` entry to 7.1.2
   (expected, not required: a later 7.x that `audit fix` picks is recorded), the root's `peer` and
   `dev` flags kept; every `package.json`, the pinned `wingfoil` versions, `.wingfoil/dna.yaml` and
   the root `overrides` unchanged. If `audit fix` moves anything else, it goes to the approver
   (dl-019) before any other approach.
3. **adr-003's review, for the moved package** (point 3): `npm audit` exits 0 in the root and in
   every `src/matrix/wingfoil-*/`; in the root, after `npm ci`, `npm audit signatures` verifies
   (its count recorded); the moved version's (expected 7.1.2) licence, read from the lockfile,
   unchanged (MIT); its publisher, publication date, release class (7.0 → 7.1, a minor) and its
   dependencies and engines against 7.0.6's, read from the registry and recorded. `npm run
   check:pins` passes.
4. **Checks on the frozen commit** (point 4, dl-039): the branch CI green, every job's duration
   recorded (R3, G12); from a clean worktree on Node.js 22.21.0, after `npm ci` and `npm run
   build`: `npm run validate:publication`, the golden tree in publication mode (`npm run
   validate:publication -- --tree tests/fixtures/compose/tree --param project_name=Golden`) and
   `npm run -s wingfoil -- workflow list`, each exit 0.
5. **Delivery and after the merge** (point 5): the branch `task/task-113-cross-spawn-lockfiles`
   from `main`, in a worktree of its own; the privacy check of the diff recorded; on the approver's
   OK the merge `--no-ff` into `main`; before any other commit and before the push, `npm ci` in the
   main checkout, then `workflow list` and `lint` exit 0; the approver pushes `main`; `main`'s CI
   green, its run id and every job's duration recorded in bug-017's and plan-092's notes; then the
   close commit and `approved → done`.

## Design

A lockfile-only change (Acceptance's preamble): the red steps are `npm audit`'s runs, no test.
1. **Red:** on `task/task-113-cross-spawn-lockfiles`, from `main` at this task's `backlog →
   in-progress`, in a worktree of its own: `npm audit` in `src/matrix/wingfoil-0.2.2`, `-0.3.0`,
   `-0.3.1`, `-0.3.2` and in the root, each expected exit 1 ("1 critical severity
   vulnerability"); exit code and summary line recorded per folder (criterion 1).
2. **Fix:** `export PATH="/usr/local/bin:$PATH"`, `node -v` (22.21.0) and `npm -v` (11.6.2)
   recorded; in each of the five folders `npm audit fix --package-lock-only --ignore-scripts`;
   `git diff --stat` and the changed lines read: three per lockfile, `cross-spawn` only, the
   root's `peer` and `dev` flags kept (criterion 2). One commit, the five lockfiles staged by name.
3. **Green and adr-003:** `npm audit` exit 0 in the five folders; in the worktree root `npm ci`,
   `npm audit signatures` (count), `npm run build`, `npm run check:pins`; `npm view cross-spawn@<v>`
   for the licence, publisher, date, dependencies and engines, against 7.0.6 (criterion 3).
4. **Checks:** the build review (dl-017); then, on the frozen commit, the push of the branch, its
   CI read (every job's duration), and dl-039 R1's local list from a clean worktree on Node.js
   22.21.0 (criterion 4); the notes committed, `in-progress → in-review`.

## Execution Notes

- 2026-12-01: independent review of the body (dl-017, `dabb690c`): approve after amendments; no
  blocker or major, one minor (criterion 3 named 7.1.2 where criterion 2 allows a later 7.x) and
  three nits (`npm -v` recorded; `--ignore-scripts` allowed, as task-091's build review ruled; the
  release class and the dependencies for adr-003's note); all applied in the commit that records
  this note. No re-review: wording only, no change of scope.

- 2026-12-01: red (criterion 1), on `task/task-113-cross-spawn-lockfiles` at `12136b9c`, Node.js
  22.21.0: `npm audit` exit 1, "1 critical severity vulnerability", in `src/matrix/wingfoil-0.2.2`,
  `-0.3.0`, `-0.3.1`, `-0.3.2` and the root; the CI's first red run 46605455571.
- 2026-12-01: the fix (criterion 2), `19acb230`: `node -v` 22.21.0, `npm -v` 11.6.2; `npm audit fix
  --package-lock-only --ignore-scripts` in the five folders, each exit 0; the diff is the five
  `package-lock.json` files, three lines each (`version`, `resolved`, `integrity`), `cross-spawn`
  7.0.6 → 7.1.2, 15 insertions and 15 deletions, nothing else; the root's `peer` and `dev` flags
  kept; no `package.json` changed.
- 2026-12-01: green and adr-003 (criterion 3): `npm audit` exit 0, "found 0 vulnerabilities", in
  the five folders; in the root, `npm ci` exit 0, `npm audit signatures`: 190 packages with
  verified registry signatures, 43 with verified attestations; `npm run build` and `npm run
  check:pins` exit 0. 7.1.2: licence MIT in the lockfile, as 7.0.6; published on 2026-11-29 by
  `satazor`, the publisher of 7.0.6 (2024-11-18); a minor (7.0 → 7.1); its dependencies (`which`
  `^2.0.1`, `path-key` `^3.1.0`, `shebang-command` `^2.0.0`) and engines (`node >=8`) the same as
  7.0.6's. 7.1.x is the first line with the fix and is new (7.1.0 and 7.1.1 on 2026-11-28),
  accepted with its publisher, dependencies and engines unchanged (adr-003 sets no minimum age).
- 2026-12-01: independent build review (dl-017, `1e67794a`): approve; no blocker, major or minor;
  one nit (7.1.x's age, beside adr-003's facts), applied in the commit that records this note.

- 2026-12-01: dl-039's checks (criterion 4) on the frozen commit `4ec7d637`: branch CI 46616141129
  `success`, `validate (22.12.0, 1)` 11 min 9 s, `(22.12.0, 2)` 8 min 30 s, `(22.21.0, 1)` 11 min 20
  s, `(22.21.0, 2)` 5 min 22 s, none over 25 minutes; the matrix audit step green on the moved
  lockfiles. From a clean worktree on that commit (`git clean -xfd`), Node.js 22.21.0, after `npm
  ci` and `npm run build` (each exit 0): `npm run validate:publication` exit 0 (32 runs, 0 failed,
  tolerance none, 191 s); the golden tree in publication mode exit 0 (26 runs, 0 failed, 133 s);
  `npm run -s wingfoil -- workflow list` exit 0. This note is documentation only: no new run.
- 2026-12-01: privacy check of the branch's diff (`repository-practice` rule 2, criterion 5): no
  local path, no scratch or temporary path, no mention of sessions or transcripts, no coordination,
  promotion or market project named.

- 2026-12-01: delivery (criterion 5): approved by the approver (`e73edc5b`); merged `--no-ff` into
  `main` on the approver's OK (`5336d433`); before the push, in the main checkout, `npm ci`, `npm
  run build`, `workflow list` and `lint` exit 0 (`npm ls cross-spawn`: 7.1.2 only); `main` pushed by
  the approver; its CI on the merge: CI 46619989992 `success`, `validate (22.12.0, 1)` 11 min 26 s,
  `(22.12.0, 2)` 5 min 37 s, `(22.21.0, 1)` 18 min 36 s, `(22.21.0, 2)` 5 min 28 s, none over 25
  minutes; Pages 46619990059 `success`. `approved → done`.

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, each red run: the
     command and its failing count (dl-018). An Acceptance criterion that cannot hold: why, the
     proposed reading and the approver's ruling with its date; the Acceptance text stays as
     approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
