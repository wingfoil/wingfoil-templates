---
id: plan-128-tooling-change-the-ci-s-tests-and-checks-in-three-shards
type: plan
title: "Tooling-change: the CI's tests and checks in three shards"
status: draft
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
s and the other checks 1116 s: 3159 s in all, 26 min 20 s per job if split evenly, before the
set-up. `main` alone is at 20 min 27 s.

`tooling-change` and `tooling-delivery` are hand-run (`engine-practice` rules 1 and 3): this plan
keeps the stage-close log. Added with `memory add` (`a08440bc`); `workflow` and `phase` set by hand
(F-038, rule 1). No wave opens here (dl-020): no tech-spec is built on. plan-127, the other open
`tooling-change` plan, has its task `done` and waits for bug-022's `closed`.

**`main`'s CI before this plan** (`repository-practice` rule 3): origin's `main` at `bff72b41`, its
CI run above `success`, its shards' times recorded in plan-127.

### The split, estimated

From the branch run's four job logs: each test file's seconds, the sum of its top-level suites; the
deal of `--test-shard` (the files in turn, by name) replayed on three parallel processes, as
`node --test` runs them on the CI's runners. Replayed on the two shards of today it gives 1076 s and
961 s (22.12.0), 740 s and 574 s (22.21.0), against the measured 1081, 962, 742 and 572. The other
checks' seconds are the steps' own. "Apart" is the largest shard's time less the smallest's, over
the largest, both Node.js versions summed; "longest" the slowest job, set-up included.

| Split | With task-136 (102 files): apart, longest | `main` today (90 files): apart, longest |
|---|---|---|
| Two shards, as today | 20.0%, 28.7 min | 28.2%, 23.3 min |
| **Three, point 1's** | 3.9%, 18.8 min | 27.2%, 18.8 min |
| Three, `check:runs` alone moved | 35.6%, 22.3 min | 51.2%, 22.3 min |
| Four, the best of two tried | 23.5%, 16.4 min | 33.5%, 14.9 min |

- **The estimates are on a slow pair of runners:** the same checks took about 1.2 times `main`'s
  seconds on 22.12.0, so today's split shows 23.3 minutes for `main` where its run had 20.5.
- **The deal moves with each new test file.** One or two files added at any place, with task-136:
  point 1's longest job is 20.0 min in the median case and 23.3 in the worst; the three shards are
  past 20% apart in 60 cases of 206. With four shards the worst is 19.2 min.

## Proposed outline (to be ruled by the approver before `submit`)

1. **One tooling task, expected task-138** (`tooling-delivery`, `pack: ""`), on its own branch in a
   worktree of its own, merged `--no-ff` on the approver's OK. The matrix's `shard` becomes `[1, 2,
   3]` in `ci.yml` and in `intake.yml`'s verify job, six jobs for four; the test files dealt by
   `--test-shard=$SHARD/3` (`package.json`); the other checks, each still once per Node.js version:

   | Shard | Checks besides its tests |
   |---|---|
   | 1 | as today, less the two that move: lint, texts, pins, schemas, packs, site, the audits, `validate`, the golden tree, `software-exit`, `feedback-exit`; `validate:publication` on a tag |
   | 2 | `kanban-exit`, as today; `scrum-exit` and `bindings-exit`, from shard 1 |
   | 3 | `check:runs`, from shard 2 |

   `CHECK_SHARDS`, `SHARDS` and the types of `src/intake-report.ts` follow, and the comments that
   describe the layout. On a tag, shards 2 and 3 run their tests only.
2. **The cache:** shard 1 alone saves it, shards 2 and 3 restore it off tags. The task's Design
   checks, from an empty cache, that the releases the moved checks select are among those shard 1
   still installs (today 0.2.2, 0.3.0 and 0.3.2); if not, the check that brings the missing one
   stays on shard 1 and the split comes back to the approver with its times.
3. **Rulings asked:**
   - **A. The split.** Recommended: **point 1's**. Alternatives: four shards, with more margin as
     test files are added, but eight jobs per run and no assignment tried within 20%; three shards
     with the test files dealt by a list of weights, which does not move with new files but must be
     maintained.
   - **B. The balance with three shards, amending `repository-practice` rule 3**, which speaks of
     two. Recommended: **the largest of the three sums less the smallest, at most 20% of the
     largest**, the rest of the rule as it is: the sums over the last ten runs counted, the count
     restarted at this task's merge, no judgement before the tenth, the minutes per job on every
     run. task-136's merge only adds test files and does not restart it. Alternative: the minutes
     alone, with no balance.
   - **C. The rule's text.** A directive changes only through `governance-evolution`. Recommended:
     **a short `governance-evolution` plan after task-136's merge**, held by a register row until
     then; in between, ruling B is the authority. Alternative: that plan first, with task-136
     waiting for it too.
   - **D. The register's row on a command that computes the balance** (dl-065 R3, trigger "the next
     `tooling-change` plan", left by plan-127 to this one). Recommended: **after ruling C's plan**,
     its trigger rewritten so, since the command computes what the directive defines. Alternative: a
     second task here, on ruling B's text.
4. **Red, the tester's** (dl-018, dl-058), before the code: `tests/ci-workflow.test.ts`,
   `tests/intake-workflow.test.ts` and `tests/intake-report.test.ts`, with three shards, each check
   on the shard of point 1 and refused on the others, the cache saved by shard 1 only, a report with
   a leg of shard 3 missing. No new test file: the deal stays as estimated.
5. **Green, the developer's:** `.github/workflows/ci.yml`, `.github/workflows/intake.yml`,
   `src/intake-report.ts` and `package.json`'s `test:shard`; nothing in `packs/`, `schema/`,
   `.wingfoil/` or `src/matrix.ts`.
6. **Checks** (dl-039): the build review; then, on the frozen commit, the branch CI `success`, its
   six jobs' durations recorded, each under 22 minutes; on Node.js 22.21.0 from a clean worktree
   after `npm ci` and `npm run build`, one after the other, `validate:publication`, the golden tree
   in publication mode and `workflow list`. No clean clone: R1's trigger, a change to
   `src/matrix.ts`, is not met. `intake.yml`'s verify runs only on a WingFoil release: until the
   next one, its tests are the evidence.
7. **After the merge:** `npm run build` in every clone that commits; `main`'s CI read, its six
   durations and the three shards' times recorded, the first of the count; rulings C's and D's rows
   written. Then, under plan-125: `main` merged into task-136's branch, its CI read against
   criterion 12's 22 minutes. A job still over goes back to the approver.

Not in this plan: a change to a test of task-136; `publish.test.ts` or another slow test file split;
`timeout-minutes`; the directive.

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

- **The approver:** the rulings A … D; the task's `backlog`, approval and merge OK; dl-020's ruling;
  the pushes of `main`.
- **claude (facilitator; developer of the task):** the bodies, the Design, the build, the checks and
  the notes; the tester and the reviewers are separate agents (dl-058, dl-017). It never runs
  `memory approve` or `memory reject`: it gives the approver the commands. No pull request.
- **Gates:** the outline's OK (open); the task's gates (open).
- **Done when:** both workflows run three shards, each check once per Node.js version; `main`'s CI
  is green with every job under 22 minutes; rulings C and D have their rows; the task and this plan
  are `done`.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2027-01-01: added (`a08440bc`); `workflow` and `phase` set by hand to `tooling-change` and
  `deliver` (F-038, `engine-practice` rule 1). The estimate made from the logs of run 53117557498
  (Context).
