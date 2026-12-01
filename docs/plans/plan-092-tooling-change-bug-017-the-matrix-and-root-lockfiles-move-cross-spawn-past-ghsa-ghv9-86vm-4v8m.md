---
id: plan-092-tooling-change-bug-017-the-matrix-and-root-lockfiles-move-cross-spawn-past-ghsa-ghv9-86vm-4v8m
type: plan
title: "tooling-change: bug-017, the matrix and root lockfiles move cross-spawn past GHSA-ghv9-86vm-4v8m"
status: draft
workflow: "tooling-change"
phase: "deliver"
tags: ["tooling","ci","dependencies"]
---

## Context

bug-017 (`major` proposed, tooling): since the advisory GHSA-ghv9-86vm-4v8m on `cross-spawn`
(7.0.0 … 7.0.6, critical) was published on 2026-12-01, the CI's "Audit every matrix release's
lockfile" step fails on every push, `main` included (first red run 46605455571 on `28bddaf6`, both
shard-1 jobs), in the lockfiles of WingFoil 0.2.2, 0.3.0, 0.3.1 and 0.3.2; the root lockfile holds
it too, through `eslint` and `wingfoil@0.2.2`, development dependencies, so its whole-tree audit
warns (dl-035 R1). No change merges with a green CI until the matrix lockfiles are fixed: plan-091's
task-112 (the WingFoil pin raised to 0.3.2) waits for it. The approver chose on 2026-12-01 a
`tooling-change` with one task, as bug-016 was fixed by task-091 (plan-072).

**`main`'s CI before this plan** (dl-038 C3): run 46605455571 on `28bddaf6`, `failure` in the
matrix audit step only, bug-017's subject; Pages 46605455353 `success` (plan-091's notes).

## Proposed outline (ruled by the approver before `submit`)

1. **The fix:** task-113 (`tooling-delivery` 5, `pack: ""`): `npm audit fix --package-lock-only` in
   `src/matrix/wingfoil-0.2.2`, `-0.3.0`, `-0.3.1`, `-0.3.2` and in the root, with Node.js 22.21.0's
   npm (11.6.2, which keeps the root's `"peer": true` flags); the diff is the five
   `package-lock.json` files, moving `cross-spawn` to 7.1.2 and nothing else (anything else `audit
   fix` moves goes to the approver, dl-019); every `package.json`, the pinned `wingfoil` versions,
   `.wingfoil/dna.yaml` and the root `overrides` unchanged. Built on `task/task-113-…` from `main`
   in a worktree of its own, merged `--no-ff` on the approver's OK.
2. **Red and green, as task-091:** a lockfile-only change, with no code and no test (a test of a
   transitive version would duplicate `npm audit`, which needs the network, and go stale): the red
   is `npm audit`'s exit 1 in the four matrix folders and the root, on the branch before the fix,
   its summary line per folder recorded with the CI's first red run; the green is its exit 0 there.
3. **adr-003's review of the moved package:** `npm audit signatures` in the root after `npm ci`
   (its count recorded); 7.1.2's licence read from the lockfile.
4. **Checks** (dl-039): the branch CI green, every job's duration recorded (R3, G12); the CI's
   matrix cache is keyed by the matrix lockfiles, so the branch run installs the moved releases
   afresh; dl-039's local list on Node.js 22.21.0 from a clean worktree, after `npm ci` and `npm
   run build`: `validate:publication`, the golden tree in publication mode, `workflow list`.
5. **After the merge:** before the push, `npm ci` in the main checkout (the root lockfile moved),
   then `workflow list` and `lint`; the approver pushes `main`; `main`'s CI green, its run id and
   every job's duration recorded in bug-017's and this plan's notes (dl-039 R3); plan-091 resumes
   with task-112, whose branch starts from that `main`.

Not in this plan: any other dependency update; the WingFoil pin (task-112); a change to dl-035's
rule. The rows of `docs/owed-items.md` due at "the next dependency update" (`check:pins` and
`overrides`, the `minimatch` override) stay with task-112: a lockfile-only move of a transitive
dependency, with no `package.json` change, is not that trigger, as plan-072 ruled (for the approver
at the outline's OK). `intake.yml`'s next scheduled run may fail on the same advisory in its
`audit-pins` job: a red run that names no missing WingFoil release, recorded in this plan's notes
if it happens.

## Steps

1. **This plan and bug-017:** independent reviews (dl-017); the approver triages bug-017 and gives
   the OK on the outline; `submit` (`draft → active`).
2. **task-113** (`tooling-delivery` 5): its body reviewed, `pending → backlog` by the approver, on
   its branch; design, build, build review, checks, `in-review`, the approver's approval and merge
   OK; merged `--no-ff`, `main`'s CI read.
3. **Close:** bug-017's notes (the fix commit, the branch and `main` runs; bug-017 stays
   `approved`); dl-020: the errata and rulings per tech-spec listed (none expected), the
   approver's ruling recorded; this plan `active → done`.

## Handoff

- **The approver:** bug-017's triage (its severity); the OK on the outline; task-113's `backlog`,
  approval and merge OK; the pushes of `main`.
- **Alone:** the task's body, design, build, checks and notes; the reviews by an independent
  reviewer (a subagent with no part in the text). It never runs `memory approve` or `memory
  reject`: it gives the approver the commands, with `cd`, `--reason` and the full id. No pull
  request; files staged by name.
- **Done when:** `npm audit` exits 0 in every matrix folder and in the root, `main`'s CI green with
  its jobs' durations recorded, bug-017's notes name the fix.

## Execution Notes

