---
id: task-132-feedback-exit-in-the-ci-s-shard-1-check-texts-on-the-code-s-added-lines-plan-117-task-132
type: task
title: "feedback-exit in the CI's shard 1, check:texts on the code's added lines (plan-117 task-132)"
status: approved
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: ""            # tooling task (tooling-delivery v7), plan-117 task-132
depends_on: []
tags: ["tooling","ci","tests"]
---

## Context

plan-117's only task (outline points 1 … 6, rulings A … D, ruled by the approver on 2026-12-23,
"Come raccomandi"), for two rows of `docs/owed-items.md`: the CI's shards rebalanced again, and the
code lines over 100 characters that `check:texts` does not read. The measures behind both are in
plan-117 › Context.

What exists (`main` at plan-117's `submit`, `1dfcd0b6`):
- **The split** (task-124): `.github/workflows/ci.yml` runs `check:runs` and the `kanban-exit` and
  `feedback-exit` overlays on shard 2, off tags, and every other check but the tests on shard 1.
  `.github/workflows/intake.yml`'s verify job mirrors it by each step's `if`. `CHECK_SHARDS`
  (`src/intake-report.ts`) maps each check to its shards; `parseChecks`, `nodeLines` and verify's
  step "Write each check's outcome" read it. `tests/ci-workflow.test.ts` (`ON_SHARD_TWO`),
  `tests/intake-workflow.test.ts` and `tests/intake-report.test.ts` (`SHARD_TWO_ONLY`, `checksOf`,
  the `feedback-exit` cases) pin it.
- **The lines** (task-102, dl-046): `check:texts` (`src/check-texts.ts`) reads the added lines of
  the `.md` files `inScope` accepts, in the staged, `--base` and `--range` modes; the exemptions
  (`exemptLines`) are Markdown's. The hooks (dl-061) and the CI run it. 162 lines over 100
  characters stand in 59 `.ts` files of `src/` and `tests/`, outside `tests/fixtures/`.

## Acceptance

1. **The split** (ruling A): `feedback-exit` runs on shard 1, in `ci.yml` on
   `matrix.shard == 1 && github.ref_type != 'tag'` and in `intake.yml` on `matrix.shard == 1`;
   `CHECK_SHARDS` gives it `[1]`. `check:runs` and `kanban-exit` stay on shard 2. The steps' order,
   `CHECK_IDS`, the cache's steps and the tests' split are unchanged. Every check but the tests
   still runs on one shard only.
2. **The lines** (ruling C): `check:texts` refuses an added line of more than 100 characters (code
   points, without its ending) in a `.ts` file under `src/` or `tests/`, outside `tests/fixtures/`,
   in the staged, `--base` and `--range` modes, with the output and exit codes it has for Markdown.
   No Markdown exemption applies to a `.ts` file: a line is read when it starts with `|`, has a link
   reference's form (`[key]: value`), stands between two fences, between a `---` on line 1 and the
   next, or inside a generated region, this repository's or WingFoil's. A line that cannot be split
   goes to the approver, whose ruling says how the check admits it. A long line already in
   the file and not added is not reported; other files (`.js`, `.mjs`, `.yml`, a `.ts` elsewhere)
   are not read. The Markdown rule and the path rule are unchanged.
3. **The comments** that describe either follow: `ci.yml`'s header, `intake.yml`'s verify comment if
   it names the split, `CHECK_SHARDS`' in `src/intake-report.ts`, the tests' `SHARD_ONE` comment;
   the header and `inScope`'s comment of `src/check-texts.ts`, naming plan-117's ruling C; and
   `README.md`'s sentence on the hooks, which says "the 100-character lines of Markdown".
4. **Red, the tester's** (dl-018, dl-058), before the code, in `tests/` and this file only, no new
   test file; each commit `test(<scope>): … red (task-132)` with a "Role: tester" trailer:
   - `ci`: the three shard test files with `feedback-exit` on shard 1 and refused on shard 2,
     inverting what pins the old layout;
   - `texts`: `tests/check-texts.test.ts` with criterion 2's cases, 101 characters refused and 100
     accepted, under `src/` and under `tests/`, in each of the three modes at least once.
   Each red run's command and failing count recorded here. Cases that already pass on today's code
   (100 characters, a file not read, a line not added) are named as such.
5. **Green, the developer's:** only `ci.yml`, `intake.yml`, `src/intake-report.ts`,
   `src/check-texts.ts` and `README.md` (criterion 3's sentence) change outside `tests/` and
   `docs/`; a red test changes only by a finding recorded here. The task's own `.ts` lines keep to
   100 characters.
6. **Checks before review**, on Node.js 22.21.0: `npm test` (every test passing), `npm run lint`,
   `npm run check:schemas`, `npm run check:packs`, `npm run check:pins` and `npm run check:texts --
   --base origin/main` exit 0.
7. **Checks on the frozen commit** (`tooling-delivery` 7 › review, dl-039): the build review and its
   amendments first; then the branch CI `success`, its run id, every job's duration and the two
   shards' step times recorded, each job under 22 minutes (over 25 to the approver, dl-039 R3); the
   shards' distance on this one run is recorded and gates nothing (ruling B). From a clean worktree
   on Node.js 22.21.0, after `npm ci` and `npm run build`: `npm run validate:publication`, `npm run
   validate:publication -- --tree tests/fixtures/compose/tree --param project_name=Golden` and `npm
   run -s wingfoil -- workflow list`, each exit 0. No clean clone (`src/matrix.ts` unchanged).
8. **Delivery:** the work on `task/task-132-shards-texts` from `main`, in a worktree of its own; the
   hooks passing on every commit, never bypassed; the privacy check of the diff recorded; merged
   into `main` with `--no-ff` on the approver's OK, then `npm run build` in the main checkout before
   its next commit; `main` pushed by the approver, read on origin, its CI read in plan-117's notes;
   then `approved → done`.

## Design

On `task/task-132-shards-texts` from `main` at `d08b2f99`, in a worktree of its own, on Node.js
22.21.0. No new module and no new exported interface: the tests reach both changes through what
exists (`CHECK_SHARDS`, `checksOf`, `parseChecks`, the workflow files, `checkTexts`), so no stub is
committed.

**The split:** the `if` of the `feedback-exit` step in `ci.yml` and in `intake.yml`, and
`CHECK_SHARDS['feedback-exit']` to `[1]`. The releases (criterion 1, the cache unchanged): by
task-124's measure, shard 1 installs 0.2.2, 0.3.0 and 0.3.2, shard 2's three commands 0.3.0 and
0.3.2; shard 2 keeps two of the three, so its releases stay among shard 1's.

**The lines:** in `src/check-texts.ts`, a predicate `isCode(path)` (`.ts`, under `src/` or `tests/`,
not under `tests/fixtures/`) beside `inScope`, which keeps to Markdown; `checkTexts` reads a file
either accepts; `fileBreaches` takes no exemption for a file `isCode` accepts. The message of a
breach is unchanged. A `.d.ts` is read as a `.ts`; `.mts` and `.cts`, which the repository does not
hold, are not.

**The red steps**, the tester's, two commits:
1. `test(ci): … red (task-132)`:
   - `tests/ci-workflow.test.ts`: `ON_SHARD_TWO` without `feedback-exit`, its step on
     `matrix.shard == 1 && github.ref_type != 'tag'`; the `SHARD_ONE` comment and the titles that
     count shard 2's checks;
   - `tests/intake-workflow.test.ts`: `SHARD_TWO_ONLY` without it, its step on `matrix.shard == 1`,
     shard 2's recorded outcomes `test`, `kanban-exit`, `runs`, shard 1's with `feedback-exit`;
   - `tests/intake-report.test.ts`: `SHARD_TWO_ONLY` and `checksOf(2)` without it, `parseChecks`
     accepting it from shard 1 and refusing it from shard 2.
2. `test(texts): … red (task-132)`, `tests/check-texts.test.ts`:
   - red: an added line of 101 characters under `src/` and under `tests/`, staged, `--base` and
     `--range`; the same line starting with `|`, in a link reference's form, between two fences,
     between a `---` on line 1 and the next, inside each of the two generated regions;
   - already green, named as such: 100 characters; a `.ts` under `tests/fixtures/` and elsewhere;
     `.js`, `.mjs` and `.yml`; a long line already there and not added.

## Execution Notes

- 2026-12-23: added (`790b4975`); its number free on every branch. Bound to plan-117 by its title,
  its Context and its `pack` comment, as task-131 to plan-113.
- 2026-12-23: independent review of the body (dl-017, `eaf0152a`): approve after amendments; no
  blocker, one major (`README.md`'s sentence on the hooks, made false by the change and left out of
  criterion 5), two minor (the link reference line, WingFoil's region and the `---` of line 1 named
  in criterion 2; a line that cannot be split) and two nits (`parseChecks`' name; the 100-character
  case among those already green), all applied in the commit that records this note.
- 2026-12-23: `pending → backlog` by the approver (`d08b2f99`), read on `main`; WIP read: 0
  `in-progress`, 0 `in-review`. The Design written on the branch.
- 2026-12-23: red 1, the tester's (`eda1e21e`), on Node.js 22.21.0: `npm run build`, then `node
  --test` on each of the three files of `dist/tests/`: 83 tests, 18 failing, each on an assertion
  about `feedback-exit`'s shard; `npm run lint` exit 0.
  - `ci-workflow.test.js`, 23 tests, 2 failing: "runs every other check in one shard only, shard 2
    two of them off tags" and "runs self-test mode on branches and publication mode on tags".
  - `intake-workflow.test.js`, 22 tests, 4 failing: "applies the artifact, then runs every check",
    "runs feedback-exit in shard 1", "records each outcome, not the conclusion" (shard 1's) and
    "records shard 2's tests, runs and one overlay".
  - `intake-report.test.js`, 38 tests, 12 failing: "reads one line per version", "reads
    feedback-exit from shard 1", "names feedback-exit in each version's line", "shows test failure
    when either shard's tests are red", "shows each absent shard's checks missing", "maps test to
    both shards", "lists the checks of each shard", "reads each shard's full checks.json", "reads a
    valid checks.json", "reads the shard of a leg", "accepts feedback-exit from shard 1" and
    "refuses feedback-exit from shard 2". "shows test failure", "reads a valid checks.json" and
    "reads the shard of a leg" keep their text: they fail because `parseChecks` still refuses shard
    1's full checks, which now hold `feedback-exit`.
  - Already green, named by a comment: `feedback-exit` after `kanban-exit` and before the runs in
    `intake.yml`, right after `kanban-exit` in `CHECK_IDS`; `runs` and `kanban-exit` read and
    accepted from shard 2 only. `ci.yml`'s order case (task-097) is unchanged and green.
- 2026-12-23: red 2, the tester's (`0b28f5d2`), on Node.js 22.21.0: `npm run build`, then `node
  --test dist/tests/check-texts.test.js`: 60 tests, 9 failing, each because the check exits 0 where
  1 is expected; `npm run lint` exit 0.
  - Failing: 101 characters under `src/` and `tests/`, staged, with `--base` and with `--range`; a
    `.ts` line of 101 characters that starts with `|`, in a link reference's form, between two
    fences, between a `---` on line 1 and the next, inside this repository's generated region and
    inside WingFoil's.
  - Already green, named in their titles: the same six shapes exempt in a Markdown file; 100
    characters, as code points and without the CRLF; a `.ts` under `tests/fixtures/` or outside
    `src/` and `tests/`; `.js`, `.mjs` and `.yml`; a long line already there and not added.
- 2026-12-23: green: the split at `fd69f863`, the lines at `63d6f144`, no red test changed. While it
  was built, the hook with the new check refused two of the developer's own `src/check-texts.ts`
  lines (101 and 124 characters), rewrapped. On Node.js 22.21.0 at `63d6f144`: `npm test`'s suite
  2046 tests, 2046 pass, 0 fail; `npm run lint`, `check:schemas`, `check:packs`, `check:pins` and
  `check:texts -- --base origin/main` exit 0 (criterion 6).
- 2026-12-23: independent build review (dl-017) of `63d6f144`: approve, no finding. Red first
  confirmed by rebuilding each stage: 18 failing at `eda1e21e`, 9 more at `0b28f5d2`, none at
  `63d6f144`. Ten mutations (the fixtures not excluded, only `src/` read, the pattern not anchored,
  any extension, each of five exemptions left on, `feedback-exit` on both shards), each caught by at
  least one test. The build is frozen at `63d6f144`.
- 2026-12-23: the privacy check (`repository-practice` rule 2) of the branch's diff and messages: no
  local path, session or private name. Next: the branch CI and dl-039's local list.
- 2026-12-23: correction (`repository-practice` rule 6) of the green note's "the hook with the new
  check refused two of the developer's own lines": the hook refused one, of 124 characters; the one
  of 101 was found by a separate count before the commit.
- 2026-12-23: dl-039's local list on Node.js 22.21.0, from the clean worktree at `3bae311f`
  (documentation only since the frozen `63d6f144`), after `npm ci` and `npm run build`:
  `validate:publication`, the golden tree in publication mode and `workflow list`, each exit 0.
- 2026-12-23: the branch CI on `3bae311f`, run 51340202783, `failure`: `validate (22.12.0, 1)` (5
  min 39 s) and `validate (22.21.0, 1)` (5 min 42 s) stop at "Audit every matrix release's
  lockfile", on GHSA-fchq-xxfc-3c5m (`hono` before 4.13.26, low), published on 2026-12-22, after
  `main`'s last run, `success` on `5a05c551` (2026-12-21); their tests and the checks before the
  audit passed, the overlays (`feedback-exit` among them) did not run. `validate (22.12.0, 2)` (14
  min 22 s) and `validate (22.21.0, 2)` (11 min 32 s) `success`. This task changes no lockfile: the
  finding is not the build's, and any push of `main` would meet it. Criterion 7 waits for the fix on
  `main`, merged into this branch, and a new run; the way of the fix goes to the approver.
- 2026-12-23: parked `in-progress → backlog` (`f532a2e4`) while task-133 (plan-119) fixed the
  advisory of run 51340202783; `main` with the fix (`06cc17f7`) merged into this branch
  (`478799f8`), then `backlog → in-progress` (`48f3f13a`). The build is unchanged: since the frozen
  `63d6f144` only `docs/` and the five `package-lock.json` files moved, `hono` 4.13.28, reviewed
  under task-133, so the build review stands. The lockfiles being no documentation, the branch CI
  and dl-039's local list run again on this head.
- 2026-12-23: criterion 7, on `05cdc3ff` (the build frozen at `63d6f144`, `main` with task-133
  merged, documentation since). The branch CI, run 51365803506, `success`: `validate (22.12.0, 1)`
  17 min 20 s, `validate (22.21.0, 1)` 10 min 52 s, `validate (22.12.0, 2)` 19 min 7 s, `validate
  (22.21.0, 2)` 11 min 29 s, each under 22 minutes; `feedback-exit` run and `success` on both
  shard-1 jobs, skipped on shard 2; the audit steps `success`, no annotation on any job. The shards'
  step times, summed over both versions: shard 1 1655 s, shard 2 1801 s, 8.1% of the larger
  (recorded, gating nothing, ruling B; `main`'s last run on the old split, 51363952356, 40.5%).
  dl-039's local list on Node.js 22.21.0, from the clean worktree after `npm ci` and `npm run
  build`: `validate:publication`, the golden tree in publication mode and `workflow list`, each exit
  0. The privacy check of the branch's diff and messages again: no local path, session or private
  name. Criteria 1 … 7 hold; 8 is the delivery. SA-1 (`engine-practice` rule 8) may be cited: the
  evidence is green and the build review has no open finding.
- 2026-12-23: delivery (criterion 8): `in-review → approved` by the approver (`22700c9b`); merged
  `--no-ff` at `3b0952ef` on the approver's OK; `check:texts`, `lint`, `check:composition` and
  `workflow list` exit 0; pushed by the approver at `d420a734`, read on origin with `git ls-remote`.
  `main`'s CI on `d420a734`, run 51385592098, `success`: `validate (22.12.0, 1)` 17 min 14 s,
  `validate (22.12.0, 2)` 15 min 42 s, `validate (22.21.0, 1)` 16 min 54 s, `validate (22.21.0, 2)`
  14 min 54 s, each under 22 minutes; the audit steps `success` on both shard-1 jobs, no annotation
  on any job; the shards 2013 s and 1802 s, 10.5% of the larger, the first of ruling B's ten runs;
  Pages 51385592095 `success`. The register's code-lines row goes to Closed at plan-117's close.
  `approved → done`.
