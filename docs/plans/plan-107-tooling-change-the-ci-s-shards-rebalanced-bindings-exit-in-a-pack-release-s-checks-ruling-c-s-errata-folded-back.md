---
id: plan-107-tooling-change-the-ci-s-shards-rebalanced-bindings-exit-in-a-pack-release-s-checks-ruling-c-s-errata-folded-back
type: plan
title: "tooling-change: the CI's shards rebalanced, bindings-exit in a pack release's checks, ruling C's errata folded back"
status: active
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
     (`actions/cache/restore` on shard 2), so that two shards of one version never race to save one
     key; task-124's Design lists the releases each shard's commands select and shows shard 2's are
     a subset of shard 1's; if they are not, a shard-1 step installs the union, or the cost goes to
     the approver.
   - **The intake mirror:** `intake.yml`'s verify job follows the split, without a cache (both its
     shards install the releases; its `timeout-minutes: 40` holds); `src/intake-report.ts` gains one
     mapping from each `CHECK_IDS` entry to its shard, which `parseLeg` and `nodeLines` read and
     against which `intake.yml`'s and `tests/intake-workflow.test.ts`'s per-shard lists are checked.
   - **The comments** that describe the layout follow: `ci.yml`'s header, `intake.yml`'s verify
     comment, `intake-report.ts`'s `SHARDS` and `nodeLines`, the `SHARD_ONE` comment of
     `tests/ci-workflow.test.ts`.
   - **`bindings-exit` in a pack release's checks:** `check-release`'s `OVERLAYS` gains it, its
     pinned list in `tests/check-release.test.ts` with it.
   - **Measured** (ruling C): the hard gate is each job under the row's 22 minutes and dl-039 R3's
     25, in the branch CI on the frozen commit. The balance is read on each shard's step times (the
     job less its set-up steps: job set-up, checkout, Node.js, cache, install, build) summed over
     both Node.js versions, so that each side adds two runners, and over the re-run when there is
     one: within 20% of each other. A miss is re-run once; a miss that persists goes to the approver
     with the step times, not to an automatic re-split.
2. **The errata folded back** (plan step, documentation, no task): spec-004 §9 gains a bullet on the
   index (`index/catalog-index.schema.json` at format 3, `index/catalog-index.v2.schema.json`
   frozen, the index written at format 3 once it holds a `pack_format` of 3, at 2 until then,
   plan-106 ruling C); §3.5 stays as written (it lists the files of the contract with WingFoil, in
   `schema/`, and the index lies outside it, spec-002 §3.3), said in its note; spec-002 §3.3's
   `format` bullet says format 3 the same way, keeping `index/catalog-index.v1.schema.json` frozen
   and naming `catalog-index.v2`. Each amended in place with an Execution Note naming plan-107, as
   plan-067 amended spec-001 and spec-002 for their errata; an independent review, a re-review if an
   amendment changes a rule (`engine-practice` rule 6); the register's row closed.
3. **Rulings asked:**
   - **A. One task for the two tooling rows.** Recommended: **one**: both change the CI's checks
     and their tests, and `check-release` runs the same overlays the CI runs; the alternative is
     two tasks, each its full `tooling-delivery` cycle.
   - **B. The split.** Recommended as in point 1; the alternative is a third shard (six jobs, 1.5
     times the proposed four's installs and cache restores) for a gain the two-shard split
     already gives.
   - **C. The measure.** Recommended as in point 1 (the 22 and 25 minutes as the only hard gate; the
     balance on the step times summed over both versions, within 20%; one re-run, a persisting miss
     to the approver); the alternative reads the balance per version, still two runners whose speed
     varies about 1.6 times on one commit.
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

The approver ruled the outline in chat on 2026-12-11 ("Come raccomandi", on `f0a841e4`): A, one task
(task-124) for the two tooling rows; B, the split of point 1 (`check:runs`, `kanban-exit` and
`feedback-exit` to shard 2); C, the 22 and 25 minutes as the only hard gate, the balance on the step
times summed over both versions within 20%, one re-run, a persisting miss to the approver; D, the
matrix's cache saved by shard 1 only, restored by shard 2.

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
- 2026-12-11: re-review (`engine-practice` rule 6) of `e421bc13`: approve after amendments; the
  twelve findings applied as asked, ruling D sound against the code; one medium (ruling C still
  compared two runners per version: the balance now summed over both versions and the re-run, the
  minutes the only hard gate, a persisting miss to the approver), two minor (shard 2's releases a
  subset of shard 1's, shown in task-124's Design; §3.5's reason: the contract's files in `schema/`,
  the index outside it) and two nits (the set-up steps named; one check-to-shard mapping in
  `intake-report.ts`). All applied in the commit that records this note; ruling C changes again: a
  second re-review follows.
- 2026-12-11: second re-review of `d8ef767f`: approve after amendments; the five findings applied as
  asked; one minor (two bullets' indent and wrap, `Measured` and ruling C) and one nit (the cache
  bullet's wrap), a reflow only, applied in the commit that records this note; no further re-review
  (no decision changes).
- 2026-12-11: step 1. plan-106's close push (`10b8e4c5`): CI 48820608431 `success` (`validate
  (22.21.0, 1)` 18 min 32 s, `validate (22.12.0, 1)` 14 min 22 s, `validate (22.21.0, 2)` 5 min 41
  s, `validate (22.12.0, 2)` 5 min 12 s), Pages 48820608413 `success`. The outline ruled by the
  approver (A … D as recommended); `draft → active`.
- 2026-12-11: step 2, the errata folded back (`f02c1b16`): spec-004 §9 gains the index's bullet,
  §3.5 left as written; spec-002 §3.3's `format` bullet. Independent review (dl-017): approve after
  amendments; three medium (spec-002 §3.3's closing paragraph, §3.1's validity and CB-4's `format:
  2`, the same erratum, folded back with it), one minor (the bullet's reference: spec-001 §11 beside
  spec-004 §3.5) and one nit (the file's full name in the note); all applied in the commit that
  records this note. The amendments extend the same ruling to three more sentences and change no
  rule: no re-review (`engine-practice` rule 6).
- 2026-12-11: steps 3 … 5. task-124 added, reviewed and submitted; the approver's `pending →
  backlog`; built red-first, its build reviewed, its branch CI 48845605315 `success` within ruling
  C (the re-run's sums 19.5%); the approver's `in-review → approved` and the merge's OK; merged at
  `e05f5631`, `main` pushed by the approver, its CI 48891334674 `success`, Pages 48891334623
  `success`; task-124 `approved → done`.
- 2026-12-12: step 6, the close. The three rows closed in the register: the CI's shards and
  `check-release`'s `OVERLAYS` by task-124 (merged at `e05f5631`), ruling C's errata by step 2
  (`f02c1b16`, `ca78b423`). dl-020, per tech-spec: spec-001, spec-002, spec-003 and spec-004, no
  erratum (task-124 changes `ci.yml`, `intake.yml`, `src/intake-report.ts` and
  `src/check-release.ts`, none of which a tech-spec describes; ruling C's errata already folded
  back at step 2); rulings A, B and D settle the task's shape and the CI's layout, not a
  specification, and need no fold-back. The approver rules that none is needed or names who folds
  one back. Findings for WingFoil: none new. `workflow status` read against `engine-practice` rule
  9: plan-107 its standing `tooling-change` row, nothing new; after `active → done` its run leaves
  the list (W-21). The runs of the close's push are left to the next plan (dl-038 C3). The branch
  `task/task-124-shards` is kept on origin, its worktree and local branch removed. Next:
  `governance/pull-request-merge`'s `author`. Next free: plan-108, task-125, bug-019, dl-062,
  F-059, W-23, spec-005, prel-013.
- 2026-12-12: independent review of the close (dl-017, `f0fc6240`): approve after amendments; no
  blocker, major or medium; one minor (task-124's delivery note: the old gap 9 min 23 s and 9 min
  22 s, not about 9 min 30 s, the new ones 3 min 55 s and 7 min 2 s) and two nits (the longest job's
  "slow runner" backed by its test step's times; this note, the review recorded before `memory
  submit`), all applied in the commit that records this note. The dl-020 assessment confirmed: no
  tech-spec describes the shards, the intake mapping or `check-release`'s overlays. Next: the
  approver's dl-020 ruling, then `memory submit` (`active → done`).
- 2026-12-12: dl-020: the approver ruled in chat ("Confermo") that no tech-spec needs an erratum
  from this plan (spec-001 … spec-004 describe none of what task-124 changed; ruling C's errata
  folded back at step 2) and that rulings A, B and D need no fold-back. `active → done`.
