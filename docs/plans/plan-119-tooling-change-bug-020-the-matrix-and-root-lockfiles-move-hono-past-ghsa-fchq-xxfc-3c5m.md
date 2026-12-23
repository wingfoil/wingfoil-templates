---
id: plan-119-tooling-change-bug-020-the-matrix-and-root-lockfiles-move-hono-past-ghsa-fchq-xxfc-3c5m
type: plan
title: "tooling-change: bug-020, the matrix and root lockfiles move hono past GHSA-fchq-xxfc-3c5m"
status: draft
workflow: "tooling-change"
phase: "deliver"
tags: ["tooling","ci","dependencies"]
---

## Context

bug-020 (`major`, tooling, `triaged` at `42b23ed4`): since the advisory GHSA-fchq-xxfc-3c5m on
`hono` (`<4.13.26`, low) was published on 2026-12-22, the CI's "Audit every matrix release's
lockfile" step fails on every push, in the lockfiles of WingFoil 0.2.2, 0.3.0, 0.3.1 and 0.3.2; the
root lockfile holds it too, as a development dependency through `wingfoil`, so its whole-tree audit
warns (dl-035 A1). First red run 51340202783, on task-132's branch (plan-117), whose merge waits for
this fix. The approver asked on 2026-12-23 for this plan after plan-118 (`bug-ingest`). Its fix
follows `repository-practice` rule 3's precedent, the lockfiles moved within the ranges, as task-113
(plan-092) moved `cross-spawn` in the same five files.

**`main`'s CI before this plan** (dl-038 C3): run 50830766391 on `5a05c551`, `success`, read in
plan-117; nothing pushed since.

**The probe** (2026-12-23, copies of the five folders' `package.json` and `package-lock.json`, npm
11.6.2 on Node.js 22.21.0): `npm audit fix --package-lock-only` moves `hono` to 4.13.28 and nothing
else, three lines per lockfile, every `package.json` unchanged; `npm audit` then exits 0 in each.
npm 10.9.x also drops `"peer": true` flags (bug-020 › Reproduction).

**No wave opens here** (dl-020): no tech-spec is built on.

## Proposed outline (ruled by the approver before `submit`)

1. **The fix:** one tooling task (`tooling-delivery`, `pack: ""`), on its own `task/<id>-<slug>`
   branch from `main` in a worktree of its own, merged `--no-ff` on the approver's OK: `npm audit
   fix --package-lock-only --ignore-scripts` in the four matrix folders and the root, with npm
   11.6.2 on Node.js 22.21.0 (`npm -v` checked first). The diff is the five `package-lock.json`
   files, three lines each (`version`, `resolved`, `integrity`), `hono` only; anything else it moves
   goes to the approver (dl-019). Every `package.json` and the pinned `wingfoil` versions unchanged.
2. **The version:** 4.13.28, the latest 4.x and the one `audit fix` picks, rather than 4.13.26, the
   first fixed: 4.13.27 and 4.13.28 are security releases too, so a lower version may bring the next
   advisory sooner. 4.13.28 was published on 2026-12-22, a day before this plan; point 4 reads its
   provenance.
3. **Red and green, as task-113:** a lockfile-only change with no code, so no new test:
   `tooling-delivery` › `red` records that it changes no test, with no tester invocation and no red
   commit; the red is `npm audit`'s exit 1 in the five folders on the branch before the fix, the
   green its exit 0.
4. **adr-003's review of the moved package:** `npm audit signatures` in the root after `npm ci` (its
   counts recorded); `npm run check:pins` exit 0; 4.13.28's licence, publisher, provenance,
   publication date, dependencies and engines read from the registry against 4.13.18's and
   4.13.16's, and its changes from the release notes.
5. **Checks** (dl-039), once on the frozen commit after the build review: the branch CI green, its
   three audit steps `success` with no audit warning in the annotations; every job's duration
   recorded, each under 22 minutes, one over 25 to the approver (plan-117 ruling B, dl-039 R3); the
   shards' step times recorded, gating nothing (ruling B). The local list on Node.js 22.21.0 from a
   clean worktree after `npm ci` and `npm run build`: `validate:publication`, the golden tree in
   publication mode, `workflow list`. No full local suite: no code changes, and the branch CI runs
   it on both Node.js versions.
6. **After the merge:** `git merge --no-ff --no-commit`, `npm ci` and `npm run build` in the main
   checkout (the root lockfile moved; the hook needs a fresh build), then `git commit`, `workflow
   list`, `lint` and `check:composition`; the approver pushes `main`, read on origin with `git
   ls-remote`; `main`'s CI green, its run and every job's duration recorded in bug-020's and this
   plan's notes. Then `main` is merged into task-132's branch, under plan-117.

**bug-020 through its gates** (`memory.yaml`), as bug-019's: `triaged → planned` by the approver
before this plan's `submit`; `planned → in-progress` by the approver when the task starts;
`in-progress → in-review` by claude's `submit` when the task goes `in-review`; `in-review →
resolved` by the approver with the task's approval; `resolved → closed` by the approver once
`main`'s CI after the merge is green. `workflow status` lists it as ungated meanwhile: the
register's row on that case covers it.

Not in this plan: any other dependency update; a change to the CI's audit steps or to their order;
task-132 itself.

## Steps

On `main` for the plan and the bug, on the task's branch for the fix. Before every commit,
`repository-practice` rules 2 and 5; after every commit under `.wingfoil/`, `docs/memory/` or
`docs/plans/`, `engine-practice` rule 9's reads. Files staged by name.

1. **This plan:** its body committed; its independent review (dl-017 R1, before its `submit`),
   recorded here; the approver rules the outline and moves bug-020 `triaged → planned`; this plan
   `submit` (`draft → active`).
2. **The task:** the WIP limits read (2 `in-progress`, 2 `in-review`; task-132 is `in-progress`);
   added, its number recorded here, its body reviewed, `submit` (`draft → pending`), `backlog` by
   the approver; started; red, fix, green, adr-003's review; the build review; the branch CI and
   dl-039's local list on the frozen commit; `in-review`; the approver's approval, which may rest on
   SA-1, and the merge OK; merged as point 6; `main`'s CI read; the task `done`; bug-020 `→ closed`
   by the approver.
3. **Close:** bug-020's and this plan's notes; the privacy check (`repository-practice` rule 2) of
   the branch's diff and of this plan's commits; the register's ungated-bug row, its Source
   extended; dl-020 (no erratum expected), the approver's ruling recorded; the close review; this
   plan `active → done`.

## Handoff

- **The approver:** the OK on the outline; bug-020's `planned`, `in-progress`, `resolved` and
  `closed` gates; the task's `backlog`, approval and merge OK; dl-020's ruling; the pushes of
  `main`.
- **claude (facilitator; developer of the task):** this plan's and the task's bodies, the build,
  checks and notes; bug-020's `submit` to `in-review`; the reviews by an independent reviewer (a
  subagent with no part in the text). It never runs `memory approve` or `memory reject`: it gives
  the approver the commands, with `cd`, `--reason` and the full id. No pull request.
- **Gates:** the outline's OK and bug-020 `planned` (open).
- **Done when:** `npm audit` exits 0 in every matrix folder and in the root, `main`'s CI green with
  its jobs' durations recorded, bug-020 `closed`, this plan `done`.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-23: added with `memory add`; `workflow` and `phase` set by hand to `tooling-change` and
  `deliver` (F-038, `engine-practice` rule 1).
