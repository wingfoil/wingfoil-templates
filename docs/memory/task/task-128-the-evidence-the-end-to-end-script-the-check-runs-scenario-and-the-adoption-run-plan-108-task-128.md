---
id: task-128-the-evidence-the-end-to-end-script-the-check-runs-scenario-and-the-adoption-run-plan-108-task-128
type: task
title: "The evidence: the end-to-end script, the check:runs scenario and the adoption run (plan-108 task-128)"
status: draft
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: "pack-governance-pull-request-merge"
depends_on: ["task-127-the-fake-forge-and-its-contract-test-plan-108-task-127", "task-126-the-reject-step-in-check-runs-plan-109-task-126"]
tags: ["packs","governance","forge"]
---

## Context

plan-108 (`pack-cycle › author` of `pack-governance-pull-request-merge`), points 1, 5, 7, 9 and 10
and their rulings of 2026-12-12: the charter's task (4), the evidence, once task-127 and task-126
(plan-109's) are `done` (both are: task-127 merged at `e69781e9`, task-126 at `7df4c131`). A
developer change under `tests/` inside a pack task, as task-127's; no pack file changes.

What exists (`main` at `1eee5f1b`):
- **The pack** (task-125): the mains `pull-request-loop` (tasks at `in-review` or `approved`) and,
  with `software`, `pull-request-bug-loop`; their subs `pull-request-integration` and
  `pull-request-bug-integration`, each `open`, `gate`, `merge`; the bindings
  (`fragments/bindings.yaml`) running `gh pr create` and `gh pr merge {pr} --merge`; the gate script
  (`extras/scripts/pull-request-gate.mjs`), whose push check asks the forge, for each first-parent
  commit that is not a merge, `gh api repos/{owner}/{repo}/commits/<sha>/pulls --jq
  '.[].number'`; its tests (`tests/pull-request-gate.test.ts`) run with no forge on the
  `with-kanban` example and the pinned WingFoil CLI.
- **The examples** `tests/fixtures/examples/pull-request-merge/` `base-only`, `with-kanban`
  (`integration_branch: trunk`) and `with-scrum`.
- **The fake forge** (task-127): `tests/support/fake-forge.ts` and `tests/support/fake-forge/`,
  covering `gh pr create`, `pr view --json`, `pr merge --merge` (refusing `--squash` and
  `--rebase`) and the gate's API call; its store's writer lets a test stand a squash for a pull
  request whose merge commit has one parent.
- **The `reject` step** of `check:runs` (task-126, plan-109): `reject: <element>`, by the
  scenario's approver identity, with a fixed reason; a task's `in-review` rejects to
  `in-progress` (`base`'s `memory.yaml`).
- **The scenarios** `check:runs` runs are every file of `tests/fixtures/runs/`, on each release the
  matrix selects (0.3.0 and 0.3.2 for this pack's range), on CI's shard 2;
  `adoption-wingfoil-dogfood.yaml` is the pattern of an adoption run prepared for a first release
  (dl-032 E3).
- **The rulings:** `done` after `merge` read as the directive's procedure shown by the script,
  spec-004 §6.4 unchanged (point 7); no run by hand, a further change under `src/` a tooling task
  of its own (point 8); the approver's dl-019 ruling of 2026-12-14 on task-127: `merge` of an
  already merged pull request warns, exits 0 and writes nothing, as `gh` 2.45 does.

The charter's criteria this task holds (plan-108 point 10): Runs [V] (with task-126), Rules the
engine does not hold [V], Adoption run [V] (prepared), Offline end-to-end [V], and Support claims
[A] at this task's review. After it, plan-108's close.

## Acceptance

1. **The offline end-to-end script**, a test file under `tests/` (its name in the Design), red
   first by the tester (dl-058 T5), run by `npm test` on WingFoil 0.3.2 (the pinned CLI, as the
   gate's tests), on each variant: the `base-only` and the `with-kanban` examples' compositions,
   each written into a fixture project with its extras copied to their targets as the README's
   install steps say, an `origin` the fake forge acts on, the agent's and the approver's
   identities as the examples give them. The pack's forge steps run the commands the bindings
   fragment writes, read from it and with its tokens filled, through the fake forge; `open`, `gate`
   and `merge` recorded with `workflow finalize`; the gate script run as a process, as the CI file
   runs it, on the pull request's event and on the push's. On each variant:
   - **the gate:** for a task, the pull request's check fails before the approver's `in-review →
     approved` and before the gate's finalize, each with its stderr line, and passes after both;
   - **a rejected item:** a task rejected back from `in-review` (no longer in the main's `where`)
     fails the gate's check, then passes once resubmitted, approved and its gate recorded;
   - **the merge:** the pull request merged through `forge.merge_pr`'s command; after a fetch, the
     integration branch's first parent is its old tip and its second the task's branch; the push
     check passes on that push; `memory history` of the item and the state WingFoil deduces for it
     (`memory show`, and `workflow status` of the sub) equal those of the same branch merged locally
     with `git merge --no-ff` in a second clone of the same `origin`;
   - **`done` after `merge`:** the item moved `approved → done` (a bug `resolved → closed`) only
     after the sub's `merge` is recorded, as the directive's procedure (ruling 7); the script shows
     the order, no check of it is added;
   - **a squash and a rebase:** `gh pr merge --squash` and `--rebase` refused by the fake forge with
     nothing written; a one-parent commit standing for a squash (written to the integration branch
     and recorded through the store's writer as the pull request's merge commit) fails the push
     check, the pull request's number on its stderr line; a commit pushed directly to the
     integration branch, which no pull request holds, fails it too.
   - **with `software`** (`with-kanban` only): a bug the same way, its type from the `bug-` prefix,
     its approved state `resolved`, its gate the `pull-request-bug-integration.gate` trailer; the
     `pull-request-bug-loop` main takes it.
2. **The `check:runs` scenario** `tests/fixtures/runs/pull-request-merge.yaml`, compositions
   `tests/fixtures/examples/pull-request-merge`, no overlay, run on each selected release (0.3.0 and
   0.3.2): on each example, `pull-request-loop` started once and driven for two tasks through
   `open`, `gate` and `merge` to `done`, one of them rejected from `in-review` by the `reject` step
   and resubmitted before its gate; on the examples with `software`, `pull-request-bug-loop` the
   same way for two bugs to `closed`. Each run's chain follows the directive: an item joins the
   main's run while it is open (F-039), the gate recorded after the approval, `done` (`closed`)
   after `merge`, the main ended last with no item between review and `merge`. The Design probes
   F-039's live take on 0.3.0 before the scenario is written; if 0.3.0 does not take an item that
   reaches review while the main's run is open, that goes to the approver (criterion 6). Guard
   tests in `tests/runs.test.ts`, as `wingfoil-dogfood.yaml`'s: the scenario's compositions, each
   example's runs, the two tasks and two bugs, the `reject` step on one of each.
3. **The adoption run, prepared** (dl-032 E3):
   `tests/fixtures/runs/adoption-pull-request-merge.yaml`, one run per `init` template (`Scrum`
   and `Kanban`) on `with-kanban`, as `adoption-wingfoil-dogfood.yaml`'s, its removal list the one
   the release's run needs, its result cited at `first-release`; a guard test in
   `tests/runs.test.ts`.
4. **The checks:** the red run's command and failing count recorded (dl-018); then `npm test`
   passes on Node.js 22.21.0 (CI runs it on 22.12.0 too); `npm run check:runs` passes on 0.3.0 and
   0.3.2 with the new scenarios' runs counted; `npm run lint`, `npm run check:texts -- --base
   origin/main` and `npm run check:pins` exit 0. The counts that move (the tests', `check:runs`'
   runs per release) stated in the Execution Notes, measured.
5. **What does not change:** no file under `packs/`, `src/`, `.wingfoil/`, `schema/`, `.github/`
   or `presets/`, nor `eslint.config.mjs`, `package.json` or `catalog.yaml`; the fake forge and its
   contract test unchanged but for a helper the script needs, stated in the Design and covered by
   the contract test. Files touched: under `tests/` and this task's file only.
6. **A criterion that cannot hold as written**, or a fact of the charter, spec-004 or WingFoil the
   script or the scenario cannot follow, goes to the approver when found (dl-019), and the work on
   it waits; a change under `src/` or `packs/` found needed stops the task (plan-108 point 8).
7. **Checks** (`kanban-delivery` › `review`, dl-039): the build review and its amendments; the
   README's support claims read against the evidence (Support claims [A]); then, once, on the
   frozen commit, the branch CI `success`, its run id and every job's duration recorded, measured
   against plan-107 ruling C (22 minutes per job, the shards' step times within 20%; a miss to the
   approver, with the shards' rebalance proposed); dl-039's local list on Node.js 22.21.0 from a
   clean working tree after `npm ci` and `npm run build`: `npm run validate:publication`, the golden
   tree in publication mode and `npm run -s wingfoil -- workflow list`, each exit 0. No clean clone
   (`src/matrix.ts` unchanged).
8. **Delivery:** the work on `task/task-128-<slug>` from `main`, in a worktree of its own; the
   pre-commit hook passing on every commit (dl-061), never bypassed; the privacy check of the
   branch's diff recorded (`repository-practice` rule 2), only `.example` and `.invalid` addresses;
   merged into `main` with `--no-ff` on the approver's OK; `main` pushed by the approver, its CI
   read in plan-108's notes; then `approved → done`.

## Design

<!-- Filled at the start of the work. -->

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
