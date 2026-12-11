---
id: plan-107-tooling-change-the-ci-s-shards-rebalanced-bindings-exit-in-a-pack-release-s-checks-ruling-c-s-errata-folded-back
type: plan
title: "tooling-change: the CI's shards rebalanced, bindings-exit in a pack release's checks, ruling C's errata folded back"
status: draft
workflow: "tooling-change"
phase: "deliver"
tags: ["tooling","ci"]
---

## Context

Three owed rows of `docs/owed-items.md` meet their trigger at this plan, the next `tooling-change`
plan after plan-106 (the approver's order of 2026-12-11): the CI's shards rebalanced (dl-059 C3, D3;
owner claude); `check-release`'s `OVERLAYS` gaining `bindings-exit` (task-123's build review);
ruling C's errata folded back into spec-004 §9 and spec-002 §3.3 (plan-106's dl-020, the approver's
ruling "Il piano shard"). `tooling-change` and `tooling-delivery` are hand-run (`engine-practice`
rules 1 and 3): this plan keeps the stage-close log. `memory add` leaves `workflow` and `phase`
empty (F-038): set by hand (rule 1).

**What exists** (`main` at this plan's `add`, after `10b8e4c5`):
- `.github/workflows/ci.yml`: each Node.js version (22.12.0, 22.21.0) runs two shards; both run half
  of the test files (`npm run test:shard`); shard 1 alone runs every other check, the matrix's
  release cache included. `.github/workflows/intake.yml`'s verify job mirrors it, and
  `tests/intake-workflow.test.ts` pins the mirror (each check on shard 1); `src/intake-report.ts`
  (`parseLeg`, `nodeLines`) refuses a check other than `test` on shard 2 and reads every other
  check from shard 1; `tests/ci-workflow.test.ts` pins the cache step and every other check on
  shard 1. `intake.yml` has no cache, by design (its `timeout-minutes: 40`).
- The shards' times on `main`'s CI 48814097973 (`136b06d7`), job `validate (22.12.0, 1)` 14 min
  27 s: its tests 6 min 10 s, the seven validate steps 5 min 19 s (the repository 40 s, the golden
  tree 29 s, the five overlays 49 s, 49 s, 50 s, 60 s and 42 s), `check:runs` 2 min 23 s, the rest
  under 30 s; job `validate (22.12.0, 2)` 5 min 4 s, its tests 4 min 41 s. Shard 1 has varied from
  11 to 20 min on `main` (11 min 7 s on `be64c3e5`, 19 min 33 s on `d0212354`), about 1.6 times
  from one runner to another on the same commit; the row's trigger is 22 minutes, the limit 25
  (dl-039 R3).
- `src/check-release.ts` › `OVERLAYS` lists four overlays, pinned by `tests/check-release.test.ts`;
  `bindings-exit` (task-123) composes with `base` alone.
- spec-004 §9 and spec-002 §3.3, each with a 2026-12-11 erratum in its Execution Notes (plan-106
  ruling C: the index at format 3, `catalog-index.v2` frozen, written at format 3 once it holds a
  `pack_format` of 3).

**`main`'s CI before this plan** (dl-038 C3): run 48814097973 on `136b06d7` `success`; the runs of
plan-106's close push read in step 1.

**Numbers** (`repository-practice` rule 4): expected task-124, free on every branch when this plan
was added.

## Proposed outline (ruled by the approver before `submit`)

1. **One tooling task, task-124** (`tooling-delivery` 7, `pack: ""`, `release: not-applicable`),
   for the two tooling rows (ruling A):
   - **The shards rebalanced:** the shard-1-only checks split so that the two shards' step times
     balance: shard 2 takes `check:runs` and two overlay steps (`kanban-exit`, `feedback-exit`),
     about 4 min 13 s of steps, so that, from 48814097973's jobs, shard 1 comes to about 10 min
     15 s and shard 2 to about 9 min 20 s (job times, their fixed overhead included); the cheap
     checks (lint, texts, pins, schemas, pack lint, site, audits) stay on shard 1; the test split
     (`--test-shard`) unchanged. Each moved step installs what it lacks (`installRelease`), and
     no step reads another's output.
   - **The matrix's cache** (ruling D): restored on both shards, saved by shard 1 only
     (`actions/cache/restore` on shard 2), so that two shards of one version never race to save
     one key; task-124's Design lists the releases each shard's commands select.
   - **The intake mirror:** `intake.yml`'s verify job follows the split, without a cache (both its
     shards install the releases; its `timeout-minutes: 40` holds); `src/intake-report.ts`'s
     `parseLeg` and `nodeLines` accept and read each check from the shard that runs it.
   - **The comments** that describe the layout follow: `ci.yml`'s header, `intake.yml`'s verify
     comment, `intake-report.ts`'s `SHARDS` and `nodeLines`, the `SHARD_ONE` comment of
     `tests/ci-workflow.test.ts`.
   - **`bindings-exit` in a pack release's checks:** `check-release`'s `OVERLAYS` gains it, its
     pinned list in `tests/check-release.test.ts` with it.
   - **Measured** (ruling C): in the branch CI on the frozen commit, for each Node.js version, the
     two shards' step times (the job less its set-up, install and build) within 20% of each
     other; each job under the row's 22 minutes and dl-039 R3's 25. A miss on one slow runner is
     re-run once, not re-split; a miss on both runs moves the split before `in-review`.
2. **The errata folded back** (plan step, documentation, no task): spec-004 §9 gains a bullet on
   the index (`index/catalog-index.schema.json` at format 3, `index/catalog-index.v2.schema.json`
   frozen, the index written at format 3 once it holds a `pack_format` of 3, at 2 until then,
   plan-106 ruling C); §3.5 stays as written (it lists the formats a pack's files bump, and the
   index is spec-002's), said in its note; spec-002 §3.3's `format` bullet says format 3 the same
   way, keeping `index/catalog-index.v1.schema.json` frozen and naming `catalog-index.v2`. Each
   amended in place with an Execution Note naming plan-107, as plan-067 amended spec-001 and
   spec-002 for their errata; an independent review, a re-review if an amendment changes a rule
   (`engine-practice` rule 6); the register's row closed.
3. **Rulings asked:**
   - **A. One task for the two tooling rows.** Recommended: **one**: both change the CI's checks
     and their tests, and `check-release` runs the same overlays the CI runs; the alternative is
     two tasks, each its full `tooling-delivery` cycle.
   - **B. The split.** Recommended as in point 1; the alternative is a third shard (six jobs, 1.5
     times the proposed four's installs and cache restores) for a gain the two-shard split
     already gives.
   - **C. The measure.** Recommended as in point 1 (the step times within 20% per version, the 22
     and 25 minutes as limits, one re-run for a slow runner); the alternative compares the jobs'
     durations, which varies about 1.6 times between runners on one commit.
   - **D. The cache.** Recommended: **saved by shard 1 only**; the alternative is a key per shard,
     which stores the releases twice.
4. **Red and green** (dl-018, dl-058): the tester writes the failing tests first, before the
   change: `tests/ci-workflow.test.ts` (the split, the cache's save and restore),
   `tests/intake-workflow.test.ts` (the mirror), `tests/intake-report.test.ts` (each check read from
   its shard) and `tests/check-release.test.ts` (`OVERLAYS` with `bindings-exit`).
5. **Out of scope:** no change of the test files' split, of `src/matrix.ts`, of `packs/` or
   `.wingfoil/`; no other tech-spec change.
6. **Checks** (dl-039): the build review; the branch CI on the frozen commit, every job's duration
   recorded (`tooling-delivery` 7 › review, R3); from a clean worktree on Node.js 22.21.0 after
   `npm ci` and `npm run build`: `validate:publication`, the golden tree in publication mode,
   `workflow list`. No clean clone: R1's trigger, a change to how the matrix installs or
   initialises a release (`src/matrix.ts`), is not met; the cache's key is unchanged.
7. **After the merge:** the approver pushes `main`; `main`'s CI read, its jobs compared with
   48814097973's; the three rows closed; the close review; `memory submit` (this plan
   `active → done`). Next: `governance/pull-request-merge`'s `author` (`pack-cycle`).

## The approver's rulings

<!-- Filled when the approver rules the outline. -->

## Steps

On `main` for this plan, on `task/task-124-shards` from `main` for the task, in a worktree of its
own. Before every commit, the privacy check and the staged `check:texts`; after it, `check:texts
-- --base origin/main`; after every commit under `.wingfoil/`, `docs/memory/` or `docs/plans/`,
`workflow list`, `lint` and `check:composition` exit 0. Files staged by name.

1. **This plan:** plan-106's close push's CI read; an independent review (dl-017), amended; the
   outline ruled; submitted (`draft → active`).
2. **The errata:** spec-004 §9 and spec-002 §3.3 amended in place, reviewed, committed on `main`.
3. **task-124's `plan`:** added, its body (Context, Acceptance with the commands), an independent
   review, amended while pending; submitted; the approver's `pending → backlog`.
4. **task-124's `design`, `red`, `build`, `review`:** as `tooling-delivery` 7 says; the approver's
   `in-review → approved` (SA-1 when it applies) and the merge's OK.
5. **task-124's `deliver`:** merged `--no-ff`, `main` pushed by the approver, its CI read, the task
   `done`.
6. **The close:** the rows closed; dl-020 per tech-spec for the approver; the close review;
   `memory submit` (this plan `active → done`).

## Handoff

- **claude (product owner, developer, reviewer's facilitator):** steps 1 … 6; never `memory
  approve` or `memory reject`; the tester and the reviewers are separate agents.
- **The approver:** rules the outline and point 3's rulings A … D; the task's `pending →
  backlog` and `in-review → approved`; the merge's OK; pushes `main`; rules dl-020 at the close.
- **Gates:** the outline (open), the task's backlog and approval (open), the merge (open).
- **Done when:** task-124 is `done`, the two errata folded back, the three rows closed, this plan
  `done`.

## Execution Notes

- 2026-12-11: added; `workflow` and `phase` set by hand to `tooling-change` and `deliver` (F-038,
  rule 1). `workflow status` lists it as an open `tooling-change` run with every tooling task
  eligible: the standing row of `engine-practice` rule 9 (dl-060 R2), not a finding.
- 2026-12-11: independent review (dl-017) of `0beafef7`: approve after amendments; no blocker, two
  major (the measured acceptance comparing jobs on different runners, which vary about 1.6 times:
  ruling C, the shards' step times within 20% per version, the 22 and 25 minutes as limits, one
  re-run; two shards saving one cache key: ruling D, shard 1 saves, shard 2 restores), two medium
  (the files that pin the split, `tests/ci-workflow.test.ts` and `intake-report`'s code, named and
  written red first; job-level projections), five minor (shard 1's range 11 to 20 minutes; the
  comments that describe the layout; `intake.yml` without a cache; the errata's wording, §3.5 left
  as written; plan-067 as the precedent) and three nits (1.5 times, not double; R1's trigger
  named; `tooling-delivery` 7 cited for every job). All applied in the commit that records this
  note; rulings C and D and the red files change the outline's decisions: a re-review follows
  (`engine-practice` rule 6).
