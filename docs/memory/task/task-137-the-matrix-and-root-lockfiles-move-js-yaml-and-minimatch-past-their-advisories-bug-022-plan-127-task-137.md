---
id: task-137-the-matrix-and-root-lockfiles-move-js-yaml-and-minimatch-past-their-advisories-bug-022-plan-127-task-137
type: task
title: "The matrix and root lockfiles move js-yaml and minimatch past their advisories (bug-022, plan-127 task-137)"
status: done
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: ""            # tooling task (tooling-delivery), plan-127 task-137
depends_on: []
tags: ["tooling","ci","dependencies"]
---

## Context

plan-127's only task (outline points 1 … 7, the approver's OK of 2026-12-31), fixing bug-022
(`major`, tooling, `planned` at `314c0599`): since the advisory GHSA-2xrw-5p2q-h55j on `js-yaml`
(`<4.3.3`, high) was published on 2026-12-30, the CI's "Audit every matrix release's lockfile" step
fails on every push (first red run 52941928981 on `3883b220`, task-136's branch; `main`'s last run,
52530981542 on `b0bb986f`, is green and older than the advisory), and the root's whole-tree audit
warns, on three moderate advisories on `minimatch` too. task-136 (plan-125) waits for it.

What exists (`main` at `314c0599`):
- `src/matrix/wingfoil-0.2.2/package-lock.json`, `-0.3.0`, `-0.3.1` and `-0.3.2`: `js-yaml` 4.3.2, a
  runtime dependency of the pinned `wingfoil` (`^4.3.0` in 0.2.2, `^4.3.2` in the others).
- The root `package-lock.json`, all `dev`: `js-yaml` 4.3.2 through `wingfoil`; `minimatch` 11.0.12,
  `@isaacs/nonrecursive-glob-match` 1.1.0 and `brace-expansion` 5.1.4 through `eslint` and
  `typescript-eslint`. `npm audit --omit=dev` passes (dl-035 A1).
- On copies of the five folders, `npm audit fix --package-lock-only --ignore-scripts` with npm
  11.6.2 on Node.js 22.21.0 moves what criterion 2 says and nothing else (plan-127 › The probe);
  npm 10.9.x also drops `"peer": true` flags (bug-020 › Reproduction).
- The CI's matrix cache is keyed by the matrix lockfiles (`ci.yml`), so a changed one installs its
  release afresh.

## Acceptance

A lockfile-only change with no code: no test is written or changed (`tooling-delivery` › `red`
records that it changes no test, so no tester invocation and no red commit); a test asserting a
transitive version would duplicate `npm audit`, which needs the network, and go stale. The red and
green are the commands' exit codes, recorded in the Execution Notes with their summary lines.

1. **Red** (recorded): on the branch before the fix, `npm audit` exits 1 in
   `src/matrix/wingfoil-0.2.2`, `-0.3.0`, `-0.3.1` and `-0.3.2`, naming `js-yaml` alone, and in the
   root, naming `js-yaml`, `minimatch` and `@isaacs/nonrecursive-glob-match`; the CI's first red
   run, 52941928981, cited. Before the fix too, after `npm ci`, the lint's baseline: the list of
   files, kept to compare with criterion 3's, its count and the problems' count, from `npx
   --no-install eslint . --format json`.
2. **The fix** (plan-127 points 1, 2): `node -v` 22.21.0 and `npm -v` 11.6.2 read first
   (`/usr/local/bin` first in `PATH`); `npm audit fix --package-lock-only --ignore-scripts` in the
   five folders. The fix commit's diff is the five `package-lock.json` files:
   - in each matrix lockfile three lines (`version`, `resolved`, `integrity`), `js-yaml` to 4.3.3;
   - in the root's, the same for `js-yaml` 4.3.3, `minimatch` 11.0.31, `brace-expansion` 5.1.6 and
     `@isaacs/nonrecursive-glob-match` 1.1.14, and `minimatch`'s two dependency ranges.

   A later version of one of the four, within its dependents' ranges, that `audit fix` picks is
   recorded and reviewed under criterion 3. No `"peer"` or `"dev"` flag added or removed; every
   `package.json`, the pinned `wingfoil` versions, `.wingfoil/` and `composition.yaml` unchanged.
   Any other move goes to the approver (dl-019) before any other approach.
3. **Green and adr-003's review** (points 3, 4): `npm audit` exits 0 in the five folders and `npm
   audit --omit=dev` in the root; `npm ls <package> --package-lock-only` shows only the moved
   version, of `js-yaml` in each folder and of the other three in the root; in the root, after `npm
   ci`, `npm audit signatures` verifies (its signatures and attestations counted) and, after `npm
   run build`, `npm run check:pins` and `npm run lint` exit 0, and `npx --no-install eslint .
   --format json` lists the same files and as many problems as criterion 1's baseline; each moved
   package's licence, publisher, provenance, publication date, dependencies and engines read from
   the registry against the version it replaces, and its changes from the release notes or the
   repository.
4. **Checks on the frozen commit**, after the build review (point 5, dl-039): the branch CI
   `success`, its three audit steps `success` on both shard-1 jobs and no warning titled "npm audit
   of the whole root tree (dl-035)" in the annotations; every job's duration recorded, each under 22
   minutes, one over 25 to the approver; from a clean worktree on Node.js 22.21.0, after `npm ci`
   and `npm run build`: `npm run validate:publication`, the golden tree in publication mode (`npm
   run validate:publication -- --tree tests/fixtures/compose/tree --param project_name=Golden`) and
   `npm run -s wingfoil -- workflow list`, each exit 0; the pre-commit hook passed on every commit
   (dl-061).
5. **Delivery and after the merge** (point 6): the branch `task/task-137-js-yaml-lockfiles` from
   `main`, in a worktree of its own; the privacy check of the diff recorded (`repository-practice`
   rule 2); on the approver's OK, `git merge --no-ff --no-commit`, `npm ci` and `npm run build` in
   the main checkout, then `git commit`; `workflow list`, `lint` and `check:composition` exit 0; the
   approver pushes `main`, read on origin with `git ls-remote`; `main`'s CI green with no audit
   failure or warning, its run and every job's duration recorded in bug-022's and plan-127's notes,
   and in plan-127's the two shards' times (`repository-practice` rule 3); then the close commit and
   `approved → done`. The merge of `main` into task-136's branch is plan-125's.

## Design

A lockfile-only change (Acceptance's preamble): the red is `npm audit`'s runs, no test.
1. **Red:** on `task/task-137-js-yaml-lockfiles`, from `main` at `8042655d`, in a worktree of its
   own, after `npm ci`: `npm audit` in the four matrix folders and the root, and the lint's list of
   files (criterion 1).
2. **Fix:** with `node -v` and `npm -v` read, `npm audit fix --package-lock-only --ignore-scripts`
   in the five folders; the diff read line by line (criterion 2). One commit, the five lockfiles
   staged by name.
3. **Green and adr-003:** `npm audit` and `npm ls` in the five folders; in the root `npm ci`, `npm
   audit signatures`, `npm run build`, `check:pins`, `lint` and its list of files; the registry and
   the packages' repositories read (criterion 3).
4. **Checks:** the build review (dl-017); then, on the frozen commit, the branch's push, its CI, and
   dl-039 R1's local list (criterion 4); the notes committed, `in-progress → in-review`.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-31: independent review of the body (dl-017, `b188da77`): approve after amendments; no
  blocker or major, one medium (the lint's files need a baseline and a command that counts them),
  applied in the commit that records this note. Re-review of criteria 1 and 3 (`engine-practice`
  rule 6).
- 2026-12-31: re-review of criteria 1 and 3 at `c641d929`: approve; one nit (the list of files, not
  its count alone), applied in the commit that records this note.
- 2026-12-31: `pending → backlog` by the approver (`d2d7c33c`), with bug-022 `planned → in-progress`
  (`8042655d`); the one tooling task in progress, task-136 being a pack's, on its branch; `backlog →
  in-progress` (`3448d03e`).
- 2026-12-31: red (criterion 1), at `3448d03e`, npm 11.6.2 on Node.js 22.21.0, after `npm ci`: `npm
  audit` exit 1, "1 high severity vulnerability" (`js-yaml`), in `src/matrix/wingfoil-0.2.2`,
  `-0.3.0`, `-0.3.1` and `-0.3.2`; exit 1 in the root, "3 vulnerabilities (2 moderate, 1 high)"
  (`js-yaml`, `minimatch`, `@isaacs/nonrecursive-glob-match`); the CI's first red run 52941928981.
  The lint's baseline: 225 files, 0 problems. This task changes no test (`tooling-delivery` ›
  `red`): no tester invocation, no red commit.
- 2026-12-31: the fix (criterion 2), `0ee85047`: `node -v` 22.21.0, `npm -v` 11.6.2; `npm audit fix
  --package-lock-only --ignore-scripts` exit 0 in the five folders; the diff is the five
  `package-lock.json` files, three lines each in the matrix ones (`js-yaml` 4.3.2 → 4.3.3) and
  fourteen in the root's: the same three, `minimatch` 11.0.12 → 11.0.31 with its two dependency
  ranges, `brace-expansion` 5.1.4 → 5.1.6 and `@isaacs/nonrecursive-glob-match` 1.1.0 → 1.1.14, the
  versions the plan expected. No flag, no `package.json` and nothing under `.wingfoil/` changed.
- 2026-12-31: green (criterion 3), at `0ee85047`: `npm audit` exit 0 in the five folders, `npm audit
  --omit=dev` exit 0 in the root ("found 0 vulnerabilities"); `npm ls --package-lock-only` shows
  only `js-yaml@4.3.3` in each and only the moved version of the other three in the root. In the
  root, after `npm ci`: `npm audit signatures` exit 0, 190 packages with verified signatures and 46
  with verified attestations; after `npm run build`, `check:pins` and `lint` exit 0; the lint's list
  is the same 225 files, 0 problems.
- 2026-12-31: adr-003's review (criterion 3), from the registry, each against the version it
  replaces, and from the packages' repositories. None has an install script.

  | Package | Licence, engines, dependencies | Published | Publisher |
  |---|---|---|---|
  | `js-yaml` 4.3.3 | MIT, no engines, `argparse` `^2.0.1`: the same | 2026-12-06 | the maintainer's account, no provenance: the same |
  | `minimatch` 11.0.31 | BlueOak-1.0.0, `20 \|\| >=22`: the same; the two ranges raised | 2026-12-29 | GitHub Actions with provenance: the same |
  | `brace-expansion` 5.1.6 | MIT, `20 \|\| >=22`, `balanced-match` `^4.0.2`: the same | 2026-12-17 | GitHub Actions with provenance, the author's account before |
  | `@isaacs/nonrecursive-glob-match` 1.1.14 | BlueOak-1.0.0, no dependencies: the same | 2026-12-28 | GitHub Actions with provenance, the author's account before |

  `js-yaml` 4.3.3 is one fix and its release commit: an array key's string is cut at 20 items or 256
  characters, and a binary key is refused (`lib/loader.js`, 49 lines added and 20 removed, with its
  test). The others are patch releases of fixes to matching and to the work one pattern may cost,
  and of their build tools (their commits read by subject, not their code); none names a breaking
  change. `minimatch`'s main export is now a minified bundle (`index.min.js`) that holds
  `brace-expansion`, `@isaacs/nonrecursive-glob-match` and `balanced-match`: ESLint runs those
  copies, today the same versions as the lockfile's. A later advisory on one of the three is fixed
  here only by a `minimatch` that bundles the fixed version, which `npm audit` does not check.
- 2026-12-31: independent build review (dl-017) of `0ee85047`, at `09892f84`: approve after
  amendments to the notes only; no blocker, major or medium, one minor (`minimatch`'s bundle) and
  one nit (`js-yaml`'s fix), both on the note of adr-003's review and applied there in the commit
  that records this note. Red and green reproduced; each tarball's hash equal to the lockfile's; the
  packages' published code read against their tags, the minified bundles not rebuilt; no YAML of
  this repository holds an array or binary key. No re-review: facts (`engine-practice` rule 6). The
  build is frozen at `0ee85047`.
- 2026-12-31: the privacy check (`repository-practice` rule 2) of the branch's diff and messages: no
  local path, session or private name.
- 2026-12-31: checks on the frozen build (criterion 4), at `7b129ffb` (documentation only since
  `0ee85047`). The branch CI, run 52965290380, `success`: `validate (22.12.0, 1)` 13 min 42 s,
  `validate (22.21.0, 1)` 12 min 55 s, `validate (22.12.0, 2)` 12 min 50 s, `validate (22.21.0, 2)`
  11 min 51 s, each under 22 minutes; the three audit steps `success` on both shard-1 jobs, no
  annotation on any job. dl-039's local list on Node.js 22.21.0, from the clean worktree after `npm
  ci` and `npm run build`: `validate:publication` (42 runs, 0 failed), the golden tree in
  publication mode (26 runs, 0 failed) and `workflow list`, each exit 0. A first run of the two
  validations side by side had failed (21 of 42 and 13 of 26 runs): both were installing the
  matrix's releases into the same `.cache/wingfoil-matrix`; with that cache removed and one after
  the other, they pass. The pre-commit hook passed on every commit. Criteria 1 … 4 hold; 5 is the
  delivery. SA-1 (`engine-practice` rule 8) may be cited: the evidence is green and the build
  review has no open finding.
- 2027-01-01: delivery (criterion 5): `in-review → approved` by the approver on SA-1 (`5e562586`),
  with bug-022 `→ resolved` (`5a747ea3`); merged `--no-ff` at `bff72b41` on the approver's OK, after
  `npm ci` and `npm run build`; `check:texts`, `lint`, `check:composition`, `check:pins` and
  `workflow list` exit 0, `npm audit` exit 0 in the five folders; pushed by the approver, read on
  origin with `git ls-remote`. `main`'s CI on the merge,
  run 53117458850, `success`: `validate (22.12.0, 1)` 20 min 27 s,
  `validate (22.12.0, 2)` 11 min 32 s, `validate (22.21.0, 1)` 17 min 35 s, `validate (22.21.0, 2)`
  12 min 19 s, each under 22 minutes; the three audit steps `success` on both shard-1 jobs, no
  annotation on any job; Pages 53117458875 `success`. `approved → done`.
