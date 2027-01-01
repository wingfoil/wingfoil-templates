---
id: task-138-the-ci-s-tests-and-checks-in-three-shards-the-test-files-dealt-by-weight-plan-128-task-138
type: task
title: "The CI's tests and checks in three shards, the test files dealt by weight (plan-128 task-138)"
status: approved
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: ""            # tooling task (tooling-delivery), plan-128 task-138
depends_on: []
tags: ["tooling","ci"]
---

## Context

plan-128's only task (outline points 1 … 7 and rulings A … E, the approver's OK of 2027-01-01). The
branch CI of task-136 (plan-125), run 53117557498, has two jobs over its 22 minutes, 28 min 49 s and
24 min 17 s, and two shards cannot hold its tests (plan-128 › Context). task-136 waits for this
task, and is merged after it.

What exists (`main` at `7eea0fc8`):
- `ci.yml` and `intake.yml`'s verify job run each Node.js version in two shards; `npm run
  test:shard` is `node --test --test-shard=$SHARD/2` on `dist/tests/**/*.test.js`, which deals the
  files in turn, by name.
- `src/intake-report.ts`: `SHARDS`, `CHECK_SHARDS` (the shards of each check), `checksOf(shard)`,
  `parseChecks` and `nodeLines`, which the intake's report reads; the types say `1 | 2`.
- Shard 1 saves the matrix's cache, shard 2 restores it off tags (task-124).
- `tests/ci-workflow.test.ts`, `tests/intake-workflow.test.ts` and `tests/intake-report.test.ts` pin
  all of this.

## Acceptance

1. **Three shards, each check once** (plan-128 point 1, ruling A): the matrix's `shard` is `[1, 2,
   3]` in `ci.yml` and in `intake.yml`'s verify job; the number is written once in `src/`, in
   `SHARDS`, and a test holds both matrices to it. `CHECK_SHARDS`: `test` on the three;
   `kanban-exit`, `scrum-exit` and `bindings-exit` on shard 2; `runs` on shard 3; every other check
   on shard 1. Both workflows' steps follow it, in the order they have today; on a tag, shards 2 and
   3 run their tests only. The comments that describe the layout follow.
2. **The cache** (point 2): shard 1 alone saves it; shards 2 and 3 restore it, off tags, with the
   same action SHA, `path` and `key`, before `Install`. The Design records, from an empty cache, the
   releases each shard's checks select: shard 1's hold all the others'.
3. **The report** (point 1): a leg of shard 3 is read, a check is refused from a shard that does not
   run it, `test` is `missing` when one of the three legs is absent, and each absent shard has its
   `no checks` line.
4. **The test files dealt by weight** (ruling A): `npm run test:shard` runs a command of `src/`, on
   the shard `SHARD` names, over the built test files of `npm test`'s glob. Each rule has its test:
   - every file is in exactly one shard, whatever the list says: a file not listed takes the default
     weight, 3; an entry with no file is ignored, with a notice;
   - the heaviest file first, to the shard with the least so far, ties settled by name and by the
     lower shard: the same files and list give the same deal on every machine;
   - a `SHARD` missing or outside `SHARDS`, a shard with no file, no test file at all, or a weight
     that is not a positive whole number is an error, with a message and a non-zero exit;
   - the shard's files are printed, one per line, before `node --test` starts;
   - the exit is non-zero when a test fails, when `node --test` cannot start and when a signal ends
     it, and 0 only when `node --test` ends with 0;
   - `node --test` starts without `NODE_TEST_CONTEXT`, which the command removes from its
     environment: with it set, `node --test` runs no file and exits 0. A failing test file gives a
     non-zero exit also when the command is started with the variable set.

   `npm test`, the whole suite, is unchanged.
5. **The list of weights**, a TypeScript file of `src/`, so that one that cannot be read fails the
   build: every test file of 10 seconds or more in run 53117557498's two Node.js 22.21.0 jobs, with
   its seconds rounded (the sum of its top-level suites in the job's log, each suite matched to its
   file by title and by the deal's order, as the plan's estimate did), task-136's included (31
   files); its comment says where the seconds come from and when the list is refreshed (plan-128
   point 1).
6. **The scope:** the diff touches `.github/workflows/ci.yml`, `.github/workflows/intake.yml`,
   `src/intake-report.ts`, the command's and the list's files in `src/`, `package.json`'s
   `test:shard`, the three test files above and one new test file, and this element. Nothing in
   `packs/`, `schema/`, `.wingfoil/`, `src/matrix.ts`, no dependency, no lockfile. Another file goes
   to the approver (dl-019).
7. **Checks on the frozen commit**, after the build review (point 6, dl-039):
   - the branch CI `success`, its six jobs' durations recorded, each under 22 minutes, one over 25
     to the approver;
   - **the tests are all there:** the files the three shards print are the built ones, each once,
     and on each Node.js version the three test counts sum to 2302 (`main`'s run 53117458850) plus
     the tests this task adds, less those it removes;
   - on Node.js 22.21.0 from a clean worktree, after `npm ci` and `npm run build`, one after the
     other: `npm run validate:publication`, the golden tree in publication mode (`npm run
     validate:publication -- --tree tests/fixtures/compose/tree --param project_name=Golden`) and
     `npm run -s wingfoil -- workflow list`, each exit 0;
   - the rehearsal of `intake.yml` on the branch (`gh workflow run intake.yml --ref <branch> -f
     rehearsal=true`): six verify jobs `success`, the report holding every leg; a check red there is
     run again by a rehearsal on `main`, and red on both it is a finding of its own, told to the
     approver, which does not hold this task;
   - the hooks passed on every commit, never bypassed (dl-061).
8. **The trial** (ruling E), before `in-review`: a disposable branch that merges this one with
   task-136's, pushed; its CI `success`, its six durations recorded, each under 22 minutes, and its
   files and test counts read as criterion 7 reads them, against the trial's own built files and,
   per Node.js version, 3390 tests (run 53117557498) plus and less the same; a job over goes back to
   the approver with the split; the branch then deleted, local and remote.
9. **Delivery and after the merge** (point 7): the branch `task/task-138-ci-three-shards` from
   `main`, in a worktree of its own; the privacy check of the diff (`repository-practice` rule 2);
   on the approver's OK, `git merge --no-ff --no-commit`, `npm ci` and `npm run build` in the main
   checkout, then `git commit`; `workflow list`, `lint` and `check:composition` exit 0; the approver
   pushes `main`, read on origin with `git ls-remote`; `main`'s CI green, its six durations and the
   three shards' times recorded, the first run of the count (ruling B); `approved → done`. The
   register's rows are plan-128's, the merge into task-136's branch plan-125's.

Red first (dl-018), by the tester (dl-058): criteria 1 … 4, on interfaces committed as stubs.

## Design

On `task/task-138-ci-three-shards`, from `main` at `5b8fc322`, in a worktree of its own. The stubs
of this section are committed with it, so that the red tests fail on behaviour.

**The interfaces:**
- `src/intake-report.ts`: `SHARDS` becomes `[1, 2, 3]`, the one place that writes the number, and
  `Shard` its type, in place of every `1 | 2`; `CHECK_SHARDS` as criterion 1; `parseChecks` accepts
  a shard by `SHARDS`; `nodeLines` already loops on `SHARDS`.
- `src/test-weights.ts`: `TEST_WEIGHTS`, each listed file's path under `dist/tests`, with `/`, and
  its seconds.
- `src/test-shard.ts`:
  - `dealTests(files, weights, shards)`, pure: the files of each shard, each list sorted by name,
    and `absent`, the listed files that do not exist. It throws an `Error` that says what is wrong
    when there is no file, when a shard gets none, when a file is given twice, or when a weight, its
    file present or not, is not a positive whole number. Names compare by code unit, never by
    locale.
  - `runTestShard({ cwd, env, weights })`: reads `SHARD` from `env`, one of `SHARDS` written in
    digits alone; finds every `*.test.js` under `<cwd>/dist/tests`, at any depth, `npm test`'s glob;
    deals them; prints the notices, then `test-shard: shard <n> of <total>, <count> files` and each
    file, one per line, as `dist/tests/<name>`; runs `process.execPath --test <files>` in `cwd`, its
    output inherited, its environment `env` less `NODE_TEST_CONTEXT`. It resolves to 0 only when
    the child ends with 0; to the child's code when that is not 0; to 1 for a signal, a child that
    cannot start, or an error, whose message goes to stderr as `test-shard: <message>`. On an error
    of its own it starts no test.
- `src/test-shard-cli.ts`: calls it with the process's directory and environment; `package.json`'s
  `test:shard` is `node dist/src/test-shard-cli.js`.
- `ci.yml`: the matrix; the restore step on `matrix.shard != 1 && github.ref_type != 'tag'`, one
  step for shards 2 and 3; `scrum-exit` on shard 2, `bindings-exit` and `check:runs` on shard 3 (the
  approver's ruling after the trial, Execution Notes), each off tags, in today's order; the test
  step's name `Test, shard ${{ matrix.shard }} of 3 (task-138)`; the header's comment.
- `intake.yml` › verify: the matrix, each step's `if` after `CHECK_SHARDS`, the comment.

**The releases each shard's checks select** (criterion 2), measured on Node.js 22.21.0 from an empty
`.cache/wingfoil-matrix` in three worktrees: shard 1's install 0.3.0 and 0.3.2 (`validate`), then
0.2.2 (the golden tree), and nothing more with `software-exit` and `feedback-exit`; the others,
`scrum-exit`, `kanban-exit` and `bindings-exit` in one worktree and `check:runs` in another, 0.3.0
and 0.3.2, whichever shard runs them. Shard 1's hold all the others', so the cache it saves serves
the three.

**The red steps**, the tester's, before the code:
1. `tests/test-shard.test.ts`, new: `dealTests`'s rules and `runTestShard`'s, over small trees in a
   temporary directory, each run a process of its own (criterion 4); the list's own check, its
   weights and its 31 files, `tests/<name>.ts` existing for those of `main` (criterion 5).
2. `tests/ci-workflow.test.ts`: three shards held to `SHARDS`, the restore, the moved steps, the
   script (criteria 1, 2).
3. `tests/intake-workflow.test.ts`: the matrix held to `SHARDS`, each step's `if`, the outcome step
   run for each shard (criterion 1).
4. `tests/intake-report.test.ts`: the map, `checksOf`, `parseChecks` and the lines with three
   shards, an absent one among them (criteria 1, 3).

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2027-01-01: independent review of the body (dl-017, `c20f85b9`): approve after amendments; no
  blocker or major, one medium (`NODE_TEST_CONTEXT`, with which `node --test` runs nothing and exits
  0) and three minor (an unreadable list, how the seconds are read, the hooks and the trial's
  counts), all applied in the commit that records this note. Re-review of criterion 4
  (`engine-practice` rule 6).
- 2027-01-01: re-review of criterion 4 and of the changed texts of 5, 7 and 8 at `af962867`:
  approve, no finding.
- 2027-01-01: `pending → backlog` by the approver (`488c2f48`); the one tooling task in progress,
  task-136 being a pack's, on its branch; `backlog → in-progress` (`90b89106`). The Design and the
  stubs committed with this note.
- 2027-01-01: red (dl-018, dl-058), by the tester: `7d40a8c1` (`test-shard.test.ts`, 25 of 25
  failing), `d3572e64` (`ci-workflow.test.ts` 6 of 23, `intake-workflow.test.ts` 5 of 23) and
  `3d13a93c` (`intake-report.test.ts` 13 of 39), all on missing behaviour, run as `node --test
  dist/tests/<name>.test.js` after the build. The tester found one more way to skip a file in
  silence: `node --test` reads its arguments as globs, so a name such as `odd[1].test.js` matches
  nothing and the run exits 0. The command refuses a test file whose name holds anything but
  letters, digits, `.`, `_`, `-` and `/`, as an error. Assumed by the tester and kept: the notices
  on stdout before the header; `SHARD=01` refused, `SHARDS`' own digits alone accepted.
- 2027-01-01: green, `78873fb7`: the four files 25, 23, 23 and 39 passing, 0 failing; `lint` exit 0.
  The deal over the built files: on this branch 91 files, every one once, 826, 827 and 828 s by the
  list; on task-136's branch 102, 1233, 1231 and 1232 s.
- 2027-01-01: independent build review (dl-017) of `78873fb7`, at `045bbe97`: approve; no blocker,
  major or medium, three minor, all optional and all applied: options of the test runner in
  `NODE_OPTIONS`, which could leave tests out of a green run (the glob of `npm test` has the same
  gap); a `spawn` that throws, with a raw stack for a message; two behaviours with no test. Names,
  folders, links, signals, `SHARD`, the weights and the deal on both Node.js versions tried by the
  reviewer: no test skipped in silence. Red by the tester, `5f6f66b0` (2 of 30 failing, three cases
  already green named so); green `a4082d0d`, 30 of 30. A short re-review of `src/test-shard.ts` and
  its test (`engine-practice` rule 6).
- 2027-01-01: re-review at `1f0655bc`: approve, no finding. The build is frozen at `a4082d0d`.
- 2027-01-01: checks on the frozen build (criterion 7), at `7d4b50b2` (documentation only since
  `a4082d0d`). The branch CI, run 53166499862, `success`: `validate (22.12.0, 1)` 9 min 55 s,
  `(22.12.0, 2)` 8 min 0 s, `(22.12.0, 3)` 8 min 54 s, `(22.21.0, 1)` 12 min 37 s, `(22.21.0, 2)` 8
  min 3 s, `(22.21.0, 3)` 10 min 45 s, each under 22 minutes, no annotation. The tests are all
  there: on each Node.js version the shards print the 91 built files, each once, and run 812, 949
  and 573 tests, 2334 in all: 2302 plus the 32 this task adds (`test-shard` 30, `ci-workflow` from
  22 to 23, `intake-report` from 38 to 39), none skipped or cancelled. dl-039's local list on
  Node.js 22.21.0, after `npm ci` and `npm run build`, one after the other: `validate:publication`
  (42 runs, 0 failed), the golden tree in publication mode (26 runs, 0 failed), `workflow list`,
  each exit 0. The rehearsal of `intake.yml`, run 53166504358, `success`: its six verify jobs 8 min
  53 s … 11 min 20 s, the six legs read by `parseChecks`, the 17 checks `success` on both versions;
  `rehearsal of 0.3.2 guided: 7 reasons`, as task-089's. The hooks passed on every commit.
- 2027-01-01: the trial (criterion 8), `trial/task-138-with-task-136` at `2ebcd3c4`, run
  53166504869, `success`: `validate (22.12.0, 1)` 16 min 31 s, `(22.12.0, 2)` 21 min 49 s,
  `(22.12.0, 3)` 13 min 33 s, `(22.21.0, 1)` 16 min 27 s, `(22.21.0, 2)` 14 min 25 s, `(22.21.0, 3)`
  15 min 2 s, each under 22 minutes; the 103 built files each once and 3422 tests (1094, 1069 and
  1259) on each version, 3390 plus the 32. The branch and its worktree deleted, local and remote
  (ruling E).
- 2027-01-01: for the approver, before `in-review`. The criteria hold, with 11 seconds to spare on
  one job. Its runner was slow (the same tests took 1.3 … 1.6 times the other version's), and shard
  2 is the heaviest at any speed: in the trial the shards' times are 1938 s, 2138 s and 1673 s,
  21.7% apart. Proposed: `bindings-exit` on shard 3 with `check:runs`, in place of shard 2 (a change
  of criterion 1 and of plan-128 point 1's table, dl-019). On the trial's figures: 1938 s, 1971 s
  and 1840 s, 6.6% apart, and the slow job about 20 min 7 s. Then red, green, a short review, the
  checks and the trial again.
- 2027-01-01: the approver's ruling, in chat ("Come raccomandi", dl-019): `bindings-exit` runs on
  shard 3 with `check:runs`, in place of shard 2, in criterion 1 and in plan-128 point 1's table;
  the trial is made again on a new disposable branch, pushed and deleted as ruling E says. The
  Acceptance text stays as approved.
- 2027-01-01: red by the tester, `d4951bb8` (`ci-workflow` 2 of 23, `intake-workflow` 3 of 23,
  `intake-report` 9 of 39, all on `bindings-exit` still on shard 2); green `d6e44deb`, the four
  files 30, 23, 23 and 39 passing. Its review next, the checks and the second trial run beside it.
- 2027-01-01: the move was first pushed at the red `d4951bb8`, the green commit refused by the
  hook for a line over 100 characters: its three runs (CI 53180286534, trial 53180292605, rehearsal
  53180291863) failed on the red and are no evidence; they were made again on the green.
- 2027-01-01: independent review of the move (dl-017), on the green's content before its commit: the
  code right; the line over 100 characters, the runs on the red commit and a wrong hash in the note,
  all already put right; two findings on the notes, applied here and in the Design.
- 2027-01-01: correction to the proposal above: shard 2 is the heaviest by the sum of its two jobs,
  not at any speed; in the trial's 22.21.0 jobs it is the shortest (865 s, against 987 s and 902 s).
  On this branch's own run, without task-136, the move takes the shards from 29.5% to 37.2% apart
  (1316 s, 826 s and 1252 s). To be told to the approver with the second trial's figures.
- 2027-01-01: re-review at `49f343cd`: approve, no re-review needed; the build is frozen at
  `d6e44deb`.
- 2027-01-01: checks on the frozen build (criterion 7), at `043ff590` (documentation only since
  `d6e44deb`). The branch CI, run 53184922082, `success`: `validate (22.12.0, 1)` 10 min 17 s,
  `(22.12.0, 2)` 10 min 9 s, `(22.12.0, 3)` 9 min 33 s, `(22.21.0, 1)` 9 min 54 s, `(22.21.0, 2)` 6
  min 54 s, `(22.21.0, 3)` 9 min 28 s, no annotation; on each version the 91 built files each once
  and 2334 tests (812, 949 and 573), none skipped or cancelled; the shards 1174 s, 990 s and 1113 s,
  15.7% apart. dl-039's local list again, at `49f343cd` on Node.js 22.21.0: 42 runs and 26 runs, 0
  failed, `workflow list`, each exit 0. The rehearsal, run 53184926875, `success`: its six verify
  jobs 8 min 34 s … 11 min 34 s, the six legs read, the 17 checks `success` on both versions.
- 2027-01-01: the second trial (criterion 8), `trial/task-138-with-task-136-2` at `4a378ccd`, run
  53184926840, `success`: `validate (22.12.0, 1)` 10 min 24 s, `(22.12.0, 2)` 12 min 21 s,
  `(22.12.0, 3)` 11 min 49 s, `(22.21.0, 1)` 13 min 25 s, `(22.21.0, 2)` 12 min 37 s, `(22.21.0, 3)`
  11 min 34 s, each under 22 minutes; the 103 built files each once and 3422 tests on each version.
  The shards 1392 s, 1464 s and 1364 s, 6.8% apart; with `bindings-exit` on shard 2 the same run
  would read 1392 s, 1590 s and 1238 s, 22.1%. Its runners were faster than the first trial's, so
  the shorter jobs are not the move's effect alone. The branch and its worktree deleted, local and
  remote (ruling E).
- 2027-01-01: delivered (criterion 9). Approved by the approver (`3978f819`); the privacy check of
  the diff, no hit; merged to `main` on the approver's OK (`99d3412e`, no conflict, code identical
  to the branch's), after `npm ci` and `npm run build` in the main checkout: `workflow list`, `lint`
  and `check:composition` exit 0, the four test files 30, 23, 23 and 39 passing. Pushed by the
  approver, read on origin. `main`'s CI, run 53209685582, `success`: `validate (22.12.0, 1)` 11 min
  9 s, `(22.12.0, 2)` 10 min 0 s, `(22.12.0, 3)` 12 min 7 s, `(22.21.0, 1)` 9 min 35 s, `(22.21.0,
  2)` 12 min 11 s, `(22.21.0, 3)` 8 min 51 s; the 91 files each once and 2334 tests on each version,
  none skipped or cancelled. The first run of ruling B's count: the shards 1208 s, 1294 s and 1226
  s, 6.6% apart.
