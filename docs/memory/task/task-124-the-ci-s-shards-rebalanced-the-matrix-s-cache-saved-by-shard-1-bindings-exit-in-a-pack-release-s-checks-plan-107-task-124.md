---
id: task-124-the-ci-s-shards-rebalanced-the-matrix-s-cache-saved-by-shard-1-bindings-exit-in-a-pack-release-s-checks-plan-107-task-124
type: task
title: "The CI's shards rebalanced, the matrix's cache saved by shard 1, bindings-exit in a pack release's checks (plan-107 task-124)"
status: done
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: ""            # tooling task (tooling-delivery v7), plan-107 task-124
depends_on: []
tags: ["tooling","ci"]
---

## Context

plan-107's task (outline point 1, rulings A … D, ruled by the approver on 2026-12-11 at `f0a841e4`,
submitted at `fc396b32`), for two rows of `docs/owed-items.md`: the CI's shards rebalanced (dl-059
C3, D3) and `check-release`'s `OVERLAYS` gaining `bindings-exit` (task-123's build review). No pack,
`.wingfoil/`, `schema/`, test file split or `src/matrix.ts` changes.

What exists (`main` at `fc396b32`): in `.github/workflows/ci.yml` each Node.js version (22.12.0,
22.21.0) runs two shards; both run half of the test files (`npm run test:shard`), and shard 1 alone
restores and saves the matrix's release cache (`actions/cache`) and runs every other check. On
`main`'s CI 48814097973, shard 1 took 14 min 27 s (tests 6 min 10 s, the seven validate steps 5 min
19 s, `check:runs` 2 min 23 s) and shard 2 5 min 4 s; on 48820608431 shard 1 took up to 18 min 32 s.
`.github/workflows/intake.yml`'s verify job mirrors the checks without a cache;
`src/intake-report.ts` holds `CHECK_IDS` and `SHARDS`, and its `parseLeg` and `nodeLines` take every
check but `test` from shard 1 only. verify's step "Write each check's outcome" keeps its own
per-shard id list (`["test"]` on shard 2). `tests/ci-workflow.test.ts` (`SHARD_ONE`, the cache's
`if`, the `everyJob` loop, the SHA pin of every action), `tests/intake-workflow.test.ts` (every
check but the tests on shard 1, `feedback-exit`'s `if`, "records shard 2's tests alone") and
`tests/intake-report.test.ts` (shard 2 refused beyond its tests, `legText`) pin that layout.
`src/check-release.ts` › `OVERLAYS` lists `software-exit`, `scrum-exit`, `kanban-exit` and
`feedback-exit`, pinned by `tests/check-release.test.ts`.

## Acceptance

1. **The split** (ruling B): in `ci.yml`, shard 2 runs `npm run check:runs` and the `kanban-exit`
   and `feedback-exit` overlay steps, each with the same `github.ref_type != 'tag'` condition as
   today; every other check stays on shard 1; the tests' split is unchanged. Each check other than
   the tests runs on one shard only (`tests/ci-workflow.test.ts`).
2. **The cache** (ruling D): `ci.yml` restores the matrix's cache on shard 1 on every path and on
   shard 2 when `github.ref_type != 'tag'` (on a tag shard 2 runs the tests alone, which never read
   it), at the cache step's place, before Install, with the same `path` and `key` as today; shard 1
   alone saves it (`actions/cache` on shard 1, `actions/cache/restore` on shard 2, pinned to the
   same commit SHA as `actions/cache`, the pin test in `tests/ci-workflow.test.ts` accepting one
   sub-path as `tests/intake-workflow.test.ts`'s `SHA` does). The Design lists the releases each
   shard's commands select and shows shard 2's are among shard 1's; otherwise a shard-1 step
   installs the union or the cost goes to the approver before `in-review`. Tests pin both steps and
   their conditions.
3. **The intake mirror:** `intake.yml`'s verify job runs each check on the shard `ci.yml` runs it
   on, still without a cache, its `timeout-minutes: 40` unchanged, its steps in `CHECK_IDS`'s order
   (unchanged; only the `if`s change); `src/intake-report.ts` holds one mapping from each
   `CHECK_IDS` entry to its shard, which `parseLeg` (a check accepted only from its shard) and
   `nodeLines` (each check read from its shard, `test` from both) read; the step "Write each check's
   outcome" takes its per-shard lists from that mapping (read from the built
   `dist/src/intake-report.js`) or `tests/intake-workflow.test.ts` checks them against it.
   `tests/intake-workflow.test.ts`'s script-running tests cover the change (shard 2 recording
   `test`, `kanban-exit`, `feedback-exit` and `runs`, shard 1 none of the three);
   `tests/intake-report.test.ts` covers a check on shard 2 accepted, refused on shard 1, and read.
4. **The comments** that describe the layout follow it: `ci.yml`'s header, `intake.yml`'s verify
   comment, `intake-report.ts`'s `SHARDS` and `nodeLines`, the `SHARD_ONE` comment of
   `tests/ci-workflow.test.ts`.
5. **`bindings-exit` in a pack release's checks:** `check-release`'s `OVERLAYS` lists
   `bindings-exit` after `feedback-exit`, and `tests/check-release.test.ts` pins the command list
   with it.
6. **Red and green** (dl-018, dl-058): the tester writes the failing tests of 1 … 3 and 5 first, in
   `tests/` only, committed `test(<scope>): … red (task-124)` with the trailer "Role: tester",
   inverting the tests that pin the old layout (Context) rather than only adding to them; the red
   run's command and its failing count recorded; then `npm test` passes, `npm run lint`, `npm run
   check:texts -- --base origin/main` and `npm run check:pins` exit 0.
7. **Measured** (ruling C): in the branch CI on the frozen commit every job `success` and under 22
   minutes (dl-059 D3; dl-039 R3's 25), the hard gate. Each shard's step times (the job less job
   set-up, checkout, Node.js, cache, install, build and the post steps), summed over both Node.js
   versions and over the re-run when there is one, differ by at most 20% of the larger. A miss of
   either, the minutes or the balance, is re-run once; a miss that persists goes to the approver
   with the step times, not to an automatic re-split. Every job's duration and both sums recorded
   (`tooling-delivery` 7 › review).
8. **Checks on the frozen commit** (dl-039): from a clean worktree on Node.js 22.21.0, after `npm
   ci` and `npm run build`: `npm run validate:publication`, `npm run validate:publication -- --tree
   tests/fixtures/compose/tree --param project_name=Golden` and `npm run -s wingfoil -- workflow
   list`, each exit 0. No clean clone (R1: `src/matrix.ts` unchanged).
9. **Delivery:** the work on `task/task-124-shards` in a worktree of its own; the pre-commit hook
   passing on every commit (dl-061), never bypassed; merged into `main` with `--no-ff` on the
   approver's OK; `main` pushed by the approver, its CI read (each job compared with 48814097973's)
   in plan-107's notes; then `approved → done`.

## Design

On `task/task-124-shards` from `main` at `b619369a`, in a worktree of its own.

**The releases each shard selects** (criterion 2), measured on Node.js 22.21.0 from an empty
`.cache/wingfoil-matrix`: shard 2's commands (`check:runs`, the `kanban-exit` and `feedback-exit`
overlays) install 0.3.0 and 0.3.2, in 347 s; shard 1's (`validate`, the golden tree, the
`software-exit`, `scrum-exit` and `bindings-exit` overlays, `validate:publication`) install 0.2.2,
0.3.0 and 0.3.2, in 300 s. Shard 2's releases are among shard 1's, so the cache shard 1 saves serves
both, and no union step is needed.

**The interfaces:**
- `src/intake-report.ts`: `CHECK_SHARDS`, one entry per `CHECK_IDS` id giving the shards that run it
  (`test` on `[1, 2]`; `kanban-exit`, `feedback-exit` and `runs` on `[2]`; every other id on `[1]`),
  and `checksOf(shard)`, the ids a shard runs, in `CHECK_IDS`'s order. `parseLeg` accepts a check
  only from a shard that runs it; `nodeLines` reads each check from its shard, `test` from both;
  `SHARDS`' and `nodeLines`' comments follow. The interfaces are committed as stubs with this
  section (`checksOf` returns nothing), so the tests fail on behaviour.
- `intake.yml` › verify › "Write each check's outcome": its ids from `checksOf(shard)` of the built
  `dist/src/intake-report.js` (the job builds before its checks), so that the list is the mapping's;
  the step's `if` conditions follow `CHECK_SHARDS`.
- `ci.yml`: the cache step on shard 1 (`actions/cache`, unchanged); after it, on `matrix.shard == 2
  && github.ref_type != 'tag'`, "Restore the matrix's WingFoil releases" (`actions/cache/restore` at
  the same SHA, `55cc8345…`, v6.1.0, the same `path` and `key`), both before Install; the
  `check:runs`, `kanban-exit` and `feedback-exit` steps on `matrix.shard == 2 && github.ref_type !=
  'tag'`; the header's comment says the split.
- `src/check-release.ts` › `OVERLAYS`: `bindings-exit` after `feedback-exit`.

**The red steps**, each written by the tester before the code:
1. `tests/ci-workflow.test.ts`: the SHA pin test accepting one sub-path; the cache saved on shard 1
   only and restored on shard 2 off tags, both before Install, at one SHA, with one `path` and
   `key`; `check:runs`, `kanban-exit` and `feedback-exit` on shard 2 off tags, every other check on
   shard 1 (the `everyJob` loop and the branch and tag conditions inverted where they pinned shard
   1) (criteria 1, 2).
2. `tests/intake-workflow.test.ts`: each verify step's `if` against `CHECK_SHARDS`, the steps in
   `CHECK_IDS`'s order; the outcome step's script run for each shard (`stepsJson`), shard 2
   recording `test`, `kanban-exit`, `feedback-exit` and `runs`, shard 1 none of the three (criterion
   3).
3. `tests/intake-report.test.ts`: `checksOf` for each shard; `parseLeg` accepting a shard-2 check
   and refusing it from shard 1, and refusing a shard-1 check from shard 2; `nodeLines` reading each
   check from its shard (`legText` following); the tests that pinned shard 2 to its tests inverted
   (criterion 3).
4. `tests/check-release.test.ts`: the command list with `bindings-exit` after `feedback-exit`
   (criterion 5).

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-11: independent review (dl-017) of `eb21a5c1`: approve after amendments; one major
  (verify's "Write each check's outcome" keeps its own per-shard list: named, following the mapping,
  its script-running tests covered), two medium (the restore step's SHA pin and the pin test's
  sub-path; the tests that pin the old layout named, inverted by red), three minor (shard 2's
  restore skipped on tags; "each check other than the tests"; ruling C's sum over the re-run, the
  re-run covering the minutes too, 20% of the larger, the post steps) and two nits (`CHECK_IDS`'s
  order unchanged; the restore before Install); all applied in the commit that records this note.
  They make the criteria follow the plan's rulings and change none: no re-review (`engine-practice`
  rule 6).
- 2026-12-11: red (dl-018, dl-058 T3) at `2b22a231`, "Role: tester": `npm test` fails 20 of 1882,
  all in the four files: `tests/ci-workflow.test.ts` 4, `tests/intake-workflow.test.ts` 5,
  `tests/intake-report.test.ts` 10, `tests/check-release.test.ts` 1. Inverted: in ci-workflow, the
  `everyJob` loop (shard 2 restores the cache and runs `check:runs` and two overlays, nothing
  else), the branch condition of `check:runs`, `kanban-exit` and `feedback-exit`, the pin test (one
  sub-path); in intake-workflow, every check's `if` on shard 1, `feedback-exit`'s `if`, the outcome
  step's fixed ids (now `checksOf` of the built mapping, no list of its own), shard 1's recorded
  ids and "records shard 2's tests alone" (now test, kanban-exit, feedback-exit, runs); in
  intake-report, `legText` (each shard its checks), the shard-2 refusals, the `nodeLines` lines
  (an absent shard's own checks missing). Added: the restore step's test, `CHECK_SHARDS` and
  `checksOf`, `parseChecks` per shard, `nodeLines` per shard; `bindings-exit` in check-release's
  list. The script-running tests run from the repository's root, where the build writes `dist/`.
- 2026-12-11: the build (`6028c218`): `CHECK_SHARDS`, an explicit map over `CHECK_IDS` (`test` on 1
  and 2; `kanban-exit`, `feedback-exit` and `runs` on 2; the others on 1), `checksOf`, `parseChecks`
  and `nodeLines` reading it; `ci.yml`'s restore step (`actions/cache/restore`, the cache's SHA,
  `path` and `key`) on shard 2 off tags, before Install, and the three checks moved there;
  `intake.yml`'s `if`s and its outcome step reading `checksOf` from the built
  `dist/src/intake-report.js` under `GITHUB_WORKSPACE`; `OVERLAYS` with `bindings-exit`; the
  comments. The four changed test files pass, 101 of 101; `npm test` on Node.js 22.21.0 passes 1882
  of 1882; `lint` and `check:pins` exit 0.
- 2026-12-11: independent build review (dl-017) of `6028c218`: approve; no blocker, major or medium;
  two minor (`ci.yml`'s header: shard 2 restores off tags; the cache test's message, now wrong) and
  four nits (the `SHARD_ONE` comment's form; a 104-character line in `nodeLines`; the tests' own
  constants, kept on purpose so that they pin the mapping; the register's rows, closed at the plan's
  close). A mutation (`bindings-exit` on shard 2) fails 12 tests. Applied: the header and the line
  (`2fc9b16b`), the test's message and comment by the tester as recorded findings (`3091e8c0`,
  dl-058 T3); the constants and the rows not, for the reasons given.
- 2026-12-11: dl-039's checks on the frozen commit `2fc9b16b`. From a clean worktree on Node.js
  22.21.0 after `npm ci` and `npm run build`: `validate:publication`, the golden tree in publication
  mode and `workflow list` exit 0. Branch CI 48845605315 `success`, attempt 1: `validate (22.12.0,
  1)` 15 min 37 s, `validate (22.21.0, 1)` 9 min 54 s, `validate (22.12.0, 2)` 9 min 31 s, `validate
  (22.21.0, 2)` 8 min 59 s; attempt 2 (the re-run of criterion 7): `validate (22.21.0, 1)` 16 min 24
  s, `validate (22.12.0, 2)` 14 min 21 s, `validate (22.12.0, 1)` 10 min 3 s, `validate (22.21.0,
  2)` 9 min 15 s. Every job under 22 minutes.
- 2026-12-11: criterion 7's balance. The step times less the set-up and post steps, summed over both
  versions: attempt 1, shard 1 1481 s, shard 2 1061 s, 28% apart, a miss, from one slow runner
  (`validate (22.12.0, 1)`'s tests 574 s against 357 s); re-run once as the criterion says;
  attempt 2, shard 1 1542 s, shard 2 1372 s (here a slow shard-2 runner, its tests 452 s against
  290 s). Over the run and its re-run, shard 1 3023 s and shard 2 2433 s, 19.5% of the larger:
  within 20%, the criterion holds. Before this task, on 48814097973, `validate (22.12.0, 1)`'s
  steps took about 840 s and `validate (22.12.0, 2)`'s about 281 s. The runners' spread (tests of
  one shard from 357 s to 611 s) is the noise ruling C reads through.
- 2026-12-11: the delivery: merged `--no-ff` on the approver's OK at `e05f5631`; `main` pushed by
  the approver; its CI 48891334674 `success` (`validate (22.21.0, 1)` 15 min 52 s, `validate
  (22.12.0, 1)` 12 min 55 s, `validate (22.12.0, 2)` 9 min 0 s, `validate (22.21.0, 2)` 8 min 50 s),
  Pages 48891334623 `success`. Against 48814097973 (shard 1 14 min 27 s and 14 min 14 s, shard 2 5
  min 4 s and 4 min 52 s) the gap between a version's two shards narrows from about 9 min 20 s to
  3 min 55 s (22.12.0) and 7 min 2 s (22.21.0); the longest job, 15 min 52 s (shard 1's tests 9 min
  54 s on 22.21.0 against 7 min 52 s on 22.12.0), stays under 22 min. Criterion 9 holds: `approved
  → done`.
