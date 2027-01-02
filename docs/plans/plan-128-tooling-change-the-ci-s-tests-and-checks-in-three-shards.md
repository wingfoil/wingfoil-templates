---
id: plan-128-tooling-change-the-ci-s-tests-and-checks-in-three-shards
type: plan
title: "Tooling-change: the CI's tests and checks in three shards"
status: active
workflow: "tooling-change"
phase: "deliver"
tags: ["tooling","ci"]
---

## Context

task-136 (plan-125), the pack `governance/pull-request-conversation`, adds 12 test files. Its branch
CI on `3e23e7d2`, run 53117557498, ends in `success` with two jobs of four over the 22 minutes its
Acceptance allows (criterion 12: a miss goes to the approver before the merge), one of them over
dl-039 R3's 25 and 71 seconds under `ci.yml`'s `timeout-minutes: 30`. task-136 changes nothing under
`.github/` (its Acceptance), so the remedy is a tooling task of its own, merged before it. The
approver chose it in chat on 2027-01-01 ("Sì, preparalo"): a third shard, rather than lighter tests
in task-136.

| Job | `main`, run 53117458850 (`bff72b41`) | task-136's branch, run 53117557498 |
|---|---|---|
| `validate (22.12.0, 1)` | 20 min 27 s | 28 min 49 s |
| `validate (22.12.0, 2)` | 11 min 32 s | 24 min 17 s |
| `validate (22.21.0, 1)` | 17 min 35 s | 19 min 51 s |
| `validate (22.21.0, 2)` | 12 min 19 s | 14 min 41 s |

**Two shards cannot hold it.** On the branch's Node.js 22.12.0 runners the tests take 1081 s and 962
s and the other checks 1100 s: 3143 s in all, 26 min 12 s per job if split evenly, before the
set-up. `main` alone is at 20 min 27 s.

`tooling-change` and `tooling-delivery` are hand-run (`engine-practice` rules 1 and 3): this plan
keeps the stage-close log. Added with `memory add` (`a08440bc`); `workflow` and `phase` set by hand
(F-038, rule 1). No wave opens here (dl-020): no tech-spec is built on. plan-127, the other open
`tooling-change` plan, has its task `done` and waits for bug-022's `closed`.

**`main`'s CI before this plan** (`repository-practice` rule 3): origin's `main` at `bff72b41`, its
CI run above `success`, its shards' times recorded in plan-127.

### The split, estimated

From the branch run's four job logs: each test file's seconds, the sum of its top-level suites; the
files dealt to the shards and replayed on three parallel processes, as `node --test` runs them on
the CI's runners. Replayed on today's two shards it gives 1076 s and 961 s (22.12.0), 740 s and 574
s (22.21.0), against the measured 1081, 962, 742 and 572; the plan's reviewer, with a replay of its
own, confirmed it. The other checks' seconds are the steps' own. "Apart" is the largest shard's time
less the smallest's, over the largest, both Node.js versions summed; "longest" the slowest job,
set-up included. Two ways to deal the test files:
- **by order**, as `--test-shard` does: in turn, by name, so a new file moves every later one;
- **by weight**: the files over ten seconds listed with their seconds (31 of 102), every other at
  three; each file, the heaviest first, to the shard with the least so far.

| Split | `main` today (90 files) | With task-136 (102) | One or two files more | plan-125's next task, assumed |
|---|---|---|---|---|
| Two shards, by order (today) | 28.2%, 23.3 min | 20.0%, 28.7 min | — | — |
| Three, the checks as point 1, by order | 27.2%, 18.8 min | 3.9%, 18.8 min | up to 23.3 min | 31.6%, 22.4 min |
| Three, the checks otherwise, by order | 13.0%, 17.1 min | 13.8%, 19.8 min | up to 21.6 min | 18.4%, 21.2 min |
| **Three, the checks as point 1, by weight** | 23.1%, 18.9 min | 9.6%, 19.5 min | up to 19.5 min | 5.2%, 20.1 min |
| Four, the best for task-136, by order | 25.1%, 14.3 min | 4.8%, 14.8 min | up to 20.6 min | 51.4%, 18.3 min |

- **One or two files more:** the longest job over every place where one or two files can be added
  (206 cases), the files themselves counted as nothing. Past 20% apart: 60 cases with the second
  row, 38 with the third, none by weight, 187 with four shards.
- **plan-125's next task** adds an end-to-end test and a `check:runs` scenario under the same 22
  minutes (plan-125 point 6). Assumed: a test as heavy as the merge pack's end-to-end one, not yet
  in the list of weights, and `check:runs` a quarter longer. With one or two files more on top, the
  rows by order reach 23.9, 23.1 and 22.8 minutes, the row by weight 20.1.
- **The third row's checks:** shard 1 the golden tree, `scrum-exit` and `feedback-exit`; 2
  `check:runs`; 3 `validate`, `software-exit`, `bindings-exit` and `kanban-exit`. **The fifth's:** 1
  `scrum-exit`; 2 `validate`, the golden tree, `bindings-exit` and `kanban-exit`; 3 `check:runs` and
  `feedback-exit`; 4 `software-exit`.
- **The estimates rest on one run, on slow runners:** its checks took about 1.3 times `main`'s
  seconds on 22.12.0, so today's split shows 23.3 minutes for `main` where its run had 20.5.

## Proposed outline (to be ruled by the approver before `submit`)

1. **One tooling task, expected task-138** (`tooling-delivery`, `pack: ""`), on its own branch in a
   worktree of its own, merged `--no-ff` on the approver's OK. The matrix's `shard` becomes `[1, 2,
   3]` in `ci.yml` and in `intake.yml`'s verify job, six jobs for four. The other checks, each still
   once per Node.js version:

   | Shard | Checks besides its tests |
   |---|---|
   | 1 | as today, less the two that move: lint, texts, pins, schemas, packs, site, the audits, `validate`, the golden tree, `software-exit`, `feedback-exit`; `validate:publication` on a tag |
   | 2 | `kanban-exit`, as today; `scrum-exit` and `bindings-exit`, from shard 1 |
   | 3 | `check:runs`, from shard 2 |

   `CHECK_SHARDS`, `SHARDS` and the types of `src/intake-report.ts` follow, and the comments that
   describe the layout. On a tag, shards 2 and 3 run their tests only.

   **The test files dealt by weight** (ruling A): `npm run test:shard` runs a small command of
   `src/` that reads the built test files and the list of weights, kept in the repository, deals the
   files and runs `node --test` on its shard's. Its rules, each tested:
   - every test file runs in exactly one shard, whatever the list says: a file not listed takes the
     default weight, an entry with no file is ignored with a notice (task-136's files are listed
     from the start);
   - the same files and list give the same deal on every machine;
   - a shard with no file, or a list that cannot be read, is an error, never a green job;
   - the number of shards is written once, in `SHARDS`, and a test holds both workflows' matrices to
     it; a `SHARD` missing or outside it is an error;
   - the command's exit is `node --test`'s: a failed test, or a run ended by a signal, is a failure;
   - each shard prints the files it runs, one per line, before it runs them.

   The list is refreshed by the plan that answers a miss of the balance or of the 22 minutes, never
   by each new test. `npm test`, the whole suite, is unchanged.
2. **The cache:** shard 1 alone saves it, shards 2 and 3 restore it off tags. The task's Design
   confirms from an empty cache what the run's logs show: the golden tree alone selects 0.2.2, every
   other check 0.3.0 and 0.3.2 or one of them, so what shard 1 keeps still installs all three.
3. **Rulings asked:**
   - **A. The split.** Recommended: **three shards, the files dealt by weight**, the one row of the
     table under 22 minutes in every case, with plan-125's next task and more test files. Its cost:
     a command, its tests and a list to refresh now and then. Alternatives:
     - four shards by weight, the checks' seconds counted in the deal too: about 14 minutes with
       task-136 and 15 with the next task, the most room of all, for eight jobs per run instead of
       six;
     - three shards by order, the checks as the third row, a smaller change (no new code) that the
       next task, with one or two files more, can bring over 22 minutes;
     - four shards by order, no new code either, their balance lost at almost any new file.
   - **B. The balance with three shards, amending `repository-practice` rule 3**, which speaks of
     two. Recommended: **the largest of the three sums less the smallest, at most 20% of the
     largest**, the rest of the rule as it is: the sums over the last ten runs counted, the count
     restarted at this task's merge, no judgement before the tenth, the minutes per job on every
     run. task-136's merge only adds test files and does not restart it; nor does a refresh of the
     list, while another way of dealing the files does. Until task-136 merges, `main` is estimated
     about 23% apart, and those runs are among the ten: the first judgement may be a miss, which
     opens a row and holds no merge. Alternative: the minutes alone, with no balance.
   - **C. The rule's text.** A directive changes only through `governance-evolution`. Recommended:
     **a short `governance-evolution` plan after task-136's merge**, held by a register row until
     then; in between, ruling B is the authority. Alternative: that plan first, with task-136
     waiting for it too.
   - **D. The register's row on a command that computes the balance** (dl-065 R3, trigger "the next
     `tooling-change` plan", left by plan-127 to this one). Recommended: **after ruling C's plan**,
     its trigger rewritten so, since the command computes what the directive defines. Alternative: a
     second task here, on ruling B's text.
   - **E. A trial before the merge.** Recommended: **a disposable branch** that merges the task's
     with task-136's, pushed to read its CI and then deleted, local and remote, this ruling being
     the approver's OK to both. Alternative: task-136's times read only after the merge, a miss then
     costing a second tooling task.
4. **Red, the tester's** (dl-018, dl-058), before the code: `tests/ci-workflow.test.ts`,
   `tests/intake-workflow.test.ts` and `tests/intake-report.test.ts`, with three shards, each check
   on the shard of point 1 and refused on the others, the cache saved by shard 1 only, a report with
   a leg of shard 3 missing; and a new test file for the deal's rules (point 1).
5. **Green, the developer's:** `.github/workflows/ci.yml`, `.github/workflows/intake.yml`,
   `src/intake-report.ts`, the deal's command in `src/` with its list, and `package.json`'s
   `test:shard`; nothing in `packs/`, `schema/`, `.wingfoil/` or `src/matrix.ts`.
6. **Checks** (dl-039): the build review; then, on the frozen commit, the branch CI `success`, its
   six jobs' durations recorded, each under 22 minutes; on Node.js 22.21.0 from a clean worktree
   after `npm ci` and `npm run build`, one after the other, `validate:publication`, the golden tree
   in publication mode and `workflow list`. No clean clone: R1's trigger, a change to
   `src/matrix.ts`, is not met. Before `in-review` too:
   - **the tests are all there:** the test files the three shards run, read from the CI's logs, are
     the built ones, each once, and on each Node.js version the three shards' test counts sum to
     2302 (`main`'s run 53117458850) plus the tests this task adds, less those it removes;
   - **the rehearsal of `intake.yml`** on the branch, dispatched by claude (`gh workflow run
     intake.yml --ref <branch> -f rehearsal=true`), as task-089's: its six verify jobs `success`,
     the report holding every leg; a check red there is run again by a rehearsal on `main`: red on
     both, it is a finding of its own, told to the approver, and does not hold this task;
   - **the trial** of ruling E: each job under 22 minutes, or the split goes back to the approver.
7. **After the merge:** `npm run build` in every clone that commits; `main`'s CI read, its six
   durations and the three shards' times recorded, the first of the count; rulings C's and D's rows
   written. Then, under plan-125: `main` merged into task-136's branch, its CI read against
   criterion 12's 22 minutes. A job still over goes back to the approver.

Not in this plan: a change to a test of task-136; a slow test file split, such as `publish.test.ts`;
`timeout-minutes`; the directive.

## The approver's rulings

Given by the approver on 2027-01-01, in chat: "Come raccomandi", on the outline as reviewed and
re-reviewed (`bff5d6d6`). Points 1 … 7 stand as recommended:
- **A:** three shards, the test files dealt by weight, the other checks as point 1's table;
- **B:** the balance is the largest of the three sums less the smallest, at most 20% of the largest,
  the rest of `repository-practice` rule 3 as it is, the count restarted at the task's merge;
- **C:** a short `governance-evolution` plan after task-136's merge brings the directive in line;
  until then ruling B is the authority;
- **D:** the command that computes the balance comes after ruling C's plan;
- **E:** a disposable branch merges the task's with task-136's, is pushed to read its CI and then
  deleted, local and remote: this ruling is the approver's OK to both.

## Steps

On `main` for the plan, on the task's branch for the change. Before every commit,
`repository-practice` rules 2 and 5; after every commit under `docs/memory/` or `docs/plans/`,
`engine-practice` rule 9's reads. Files staged by name.

1. **This plan:** its body committed; an independent review (dl-017), recorded here; the approver
   rules the outline, recorded here; this plan `submit` (`draft → active`).
2. **The task:** the WIP limits read; added bound to this plan; its body reviewed, `submit` (`draft
   → pending`); `backlog` by the approver; Design and start; red (the tester); green; the build
   review; the branch CI and dl-039's local list on the frozen commit; `in-review`; the approver's
   `in-review → approved` and the merge OK; merged; `main` pushed by the approver, read on origin,
   its CI read; the task `done`.
3. **The close:** the register's rows; the privacy check (`repository-practice` rule 2) of this
   plan's and the task's commits; dl-020 (no tech-spec erratum expected), the approver's ruling
   recorded; the close review; this plan `active → done`.

## Handoff

- **The approver:** the rulings A … E; the task's `backlog`, approval and merge OK; dl-020's ruling;
  the pushes of `main`.
- **claude (facilitator; developer of the task):** the bodies, the Design, the build, the checks and
  the notes, the rehearsal's dispatch, the trial branch (ruling E); the tester and the reviewers are
  separate agents (dl-058, dl-017). It never runs `memory approve` or `memory reject`: it gives the
  approver the commands. No pull request.
- **Gates:** the outline's OK, with the rulings A … E, and the task's gates (done, 2027-01-01);
  dl-020's ruling (done, 2027-01-02).
- **Done when:** both workflows run three shards, each check once per Node.js version; `main`'s CI
  is green with every job under 22 minutes; task-136's branch, with `main` merged, has every job
  under 22 minutes, or the miss is with the approver; rulings C and D have their rows; the task and
  this plan are `done`.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2027-01-01: added (`a08440bc`); `workflow` and `phase` set by hand to `tooling-change` and
  `deliver` (F-038, `engine-practice` rule 1). The estimate made from the logs of run 53117557498
  (Context).
- 2027-01-01: independent review of the outline (dl-017, `503bd941`), the estimate replayed from the
  logs: approve after amendments; no blocker, two major (the estimate stopped at task-136, leaving
  out plan-125's next task; ruling A's alternatives put unfairly, the deal by weight without
  figures), four medium (ruling B's likely first miss, `intake.yml`'s rehearsal, a trial with
  task-136 before the merge, "Done when"), one minor (the checks' sum) and one nit (the cache), all
  applied in the commit that records this note. The estimate made again with the new cases: ruling
  A's recommendation changes from the deal by order to the deal by weight, and ruling E is new.
  Re-review (`engine-practice` rule 6).
- 2027-01-01: re-review of `30302c1e`, the table rebuilt from the logs: approve after amendments; no
  blocker or major, two medium (two more ways to skip tests silently, closed by the deal's rules;
  point 6's evidence, which the logs do not give today) and three minor (four shards by weight, the
  rehearsal's own failures, a line break), all applied with the review's texts in the commit that
  records this note. No further re-review, as the review says. Next: the approver's rulings A … E.
- 2027-01-01: step 1 done: the outline ruled ("Come raccomandi", The approver's rulings); `draft →
  active`.
- 2027-01-01: active (`5bc38e15`), its rulings and last notes reviewed (dl-017, `c20f85b9`):
  approve, no finding. WIP read: no tooling task `in-progress` or `in-review`. The task added as
  task-138 (`7eea0fc8`), its body's review in its own notes.
- 2027-01-01: task-138 `backlog` by the approver (`488c2f48`), started on its branch (`90b89106`),
  built and reviewed; its checks and its first trial green (task-138 › Execution Notes, on its
  branch). In the trial one job took 21 min 49 s, shard 2 the heaviest. The approver's ruling, in
  chat ("Come raccomandi", dl-019): `bindings-exit` on shard 3 with `check:runs`, in place of shard
  2 (point 1's table), and a second trial under ruling E.
- 2027-01-02: step 2 done: task-138 `done` (`1066d529`), merged at `99d3412e`, pushed by the
  approver and read on origin; `main`'s CI, run 53209685582, `success`, its jobs 8 min 51 s … 12 min
  11 s and its shards 1208 s, 1294 s and 1226 s (6.6% apart), the first run of ruling B's count
  (task-138 › Execution Notes, with the second trial). The task's branch deleted, local and remote,
  and both trial branches (ruling E). `main` merged into task-136's branch (`61c81d6d`): its CI, run
  53209959178, `success`, its jobs 11 min 37 s … 16 min 7 s, each under 22 minutes, the shards 1573
  s, 1635 s and 1368 s (16.3% apart).
- 2027-01-02: step 3, the register (`docs/owed-items.md`, Open): ruling C's row added, its trigger
  task-136's merge; the row of dl-065 R3 keeps its item, for three shards, its trigger rewritten as
  ruling D says. This plan is the `tooling-change` plan that row waited for, and ruling D defers it.
- 2027-01-02: step 3, the close review (dl-017) at `24dd5819`: it can close after dl-020's ruling;
  no blocker or major, two minor and two nits, applied in the commit that records this note: ruling
  C's row says what does not restart the count; the vision's row (F4.13) gains the sequencer's "two
  jobs per Node.js version"; the gates above; this note's next line. No re-review, by the reviewer's
  own word. The privacy check of this plan's and the task's commits, by claude and by the reviewer:
  no hit. For dl-020: no tech-spec or ADR describes the CI's shards (searched by the reviewer), so
  nothing to fold back is proposed to the approver.
- 2027-01-02: task-136 merged after this review (`a62426b3`) and pushed by the approver: that merge
  and its CI on `main`, the count's second run if it ends in `success`, are plan-125's to read.
  Ruling C's trigger is met.
- 2027-01-02: the approver's ruling on dl-020, in chat ("Confermo"): nothing to fold back into a
  tech-spec. Everything of "Done when" holds; `active → done`.
