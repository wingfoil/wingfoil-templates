---
id: task-134-the-merge-gate-reads-the-approved-content-and-gate-becomes-a-manual-step-bug-021-plan-123-task-134
type: task
title: "The merge gate reads the approved content, and gate becomes a manual step (bug-021, plan-123 task-134)"
status: draft
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: "pack-governance-pull-request-merge"
depends_on: []
tags: ["packs","governance","forge"]
---

## Context

plan-123's only pack task (points 1 … 4, the approver's rulings of 2026-12-25), fixing bug-021
(`major`, `planned` at `295c7d1f`): the merge gate of `governance/pull-request-merge` 1.0.0 exits 0
on work the approver never approved. The contract is written first: spec-004 §6.4 and §6.1, amended
at `76b4b457` and `6692d9e4`, the approver's OK on their text recorded there. This task makes the
script, the pack's texts and the tests follow them. The version (2.0.0), the CHANGELOG, the `^2`
cascade and the charter are `prepare`'s (plan-123 points 5, 6 and 10), not this task's.

What exists (`main` at `4923e078`):
- `packs/governance/pull-request-merge/extras/scripts/pull-request-gate.mjs`: it reads the last
  state change, the item's state and a gate finalize that descends from the approve; nothing about
  the later commits, the approve commit's own content or who wrote it, nor a merge commit's tree.
- Both subs' `gate` phase: `actions: [agent.execute]`; `fragments/bindings.yaml` binds
  `forge.open_pr` and `forge.merge_pr` only.
- `tests/pull-request-gate.test.ts`: 25 cases on one fixture repository, whose `finalizeGate` starts
  the loop on the item's branch, after the approve: the plan file it commits is later content.
- `tests/pull-request-merge-e2e.test.ts`: the whole flow on the three examples, the forge faked;
  `tests/pull-request-merge-pack.test.ts`: the pack's files, one case per sub asserting `gate`'s
  action is `agent.execute`.
- The directive says the approve is "committed on the item's branch, or brought into it" and each
  main "started once"; the README's step 8 names no branch to start them on.

## Acceptance

1. **The gate follows spec-004 §6.4**, as at `6692d9e4`, on a pull request and on a push: the
   approve's own conditions, the content rule over every merge base, the merge commit's own content,
   the message, the exit codes and git 2.38 as the oldest. It still calls only the pinned WingFoil
   CLI, `git` and `gh`, needs no dependency, and leaves no ref, worktree or file behind in the
   repository it checks.
2. **bug-021's cases**, each a test failing on 1.0.0's script and passing on the new one, exit 1
   with the line that names the cause:
   - a new source file after the approve, before the gate's finalize and after it, on the pull
     request; the first also on the push of its merge;
   - an approve amended to carry a source file;
   - an approve written by hand, without WingFoil's trailers;
   - a second pull request resting on an approve already merged, refused on the pull request.
3. **The rule's clauses,** each a test:
   - passing: the integration branch merged in after the approve by git alone; a later commit and
     its revert; `open`'s and `gate`'s finalizes after the approve; a branch cut from another item's
     branch, that item merged and the integration branch merged in after the approve (two merge
     bases), on the pull request and on the push; a bug rejected after its merge, fixed and approved
     again;
   - failing: a conflict with the integration branch solved by hand; another item's merged work
     dropped with `-s ours`; an approve commit that changes a second line of the item's file; a
     rebased and an amended approve with their content unchanged, the rewrite's committer date set
     by the test, since a rewrite within the same second leaves the two dates equal; a run log
     committed after the approve, the message naming the file; a file added in the merge commit, on
     the push; a finalize written by hand that carries a file;
   - a stated limit kept as stated: several automatic merges of an integration branch that made the
     item's own change and then changed it again fail;
   - `GATE_BRANCH` unset: the head's tree against the approve's, a later file failing;
   - a `git` that has no `merge-tree --write-tree`, faked on the test's `PATH`: exit 2, git's
     message and the version needed on stderr.
4. **The ways back,** in the end-to-end script, each ending in the gate's exit 0:
   - the later commit reverted;
   - a task's branch taken back to the commit before the approve, completed, submitted if needed,
     approved again and its gate recorded again on the same run;
   - with `software`, a bug rejected from `resolved` after its gate was recorded, fixed, approved
     again, its gate recorded by a second run of `pull-request-bug-loop` started on the integration
     branch and merged into the bug's branch. What `workflow status` and `workflow next` then say of
     the two runs is recorded, and the directive's text on which run is used and ended rests on it.
5. **The tests' preparation** (plan-123 point 4): `finalizeGate`'s callers find the loops started on
   the integration branch, before the item's branch. Every existing case keeps its expected exit
   code and line; one that cannot goes to the approver before it changes (dl-019).
6. **`gate`'s action** (spec-004 §6.1): `forge.check_gate` in both subs, bound `manual: true` in the
   fragment; the subs' `version` is 2, their phases' names, roles and records unchanged. The case of
   `tests/pull-request-merge-pack.test.ts` on `gate`'s action asserts the new token (ruled, plan-123
   point 4), and one asserts its binding. On the composed examples `workflow list` gives no
   diagnostic and `workflow next` at `gate` offers the manual token, not `agent.execute`.
7. **The texts say what the gate does:**
   - **the directive:** its `gate` section (the content approved is the content merged; the approve
     recorded on the item's branch, never on the integration branch; no `agent execute` and no note
     on the item's branch between the approve and the merge; the ways back) and "The mains" (a main
     started on the integration branch, before the item's branch or merged into it; the second run
     of the bug's loop as the one exception to "started once", and which run is then used and
     ended);
   - **the two subs' `gate` descriptions:** the same check, and `workflow finalize` alone as its
     record;
   - **the README:** the rule; each of spec-004 §6.4's limits, those not refused with what a project
     can do about them and those refused though nobody added anything; the ways back; git 2.38;
     steps 8 and 9; the update from 1.0.0 (the pack composed again, the script copied again, what
     happens to a pull request open at the update). No sentence of the three contradicts another or
     spec-004.
8. **The archived sandbox** (plan-123 point 9): the new script run read-only on a clone of
   `wingfoil/pull-request-merge-sandbox`, on its two merges, as a pull request and as a push; the
   commands, exit codes and lines recorded. Nothing is pushed. A failure is a finding for the
   approver, not a reason to loosen the rule.
9. **What does not change:** `pack.yaml`, the CHANGELOG, `catalog.yaml`, `index/`, the presets, the
   examples' fixtures, `src/`, `schema/`, `.wingfoil/`, `.github/`, `package.json` and the
   lockfiles; the pack's CI file and pull request template, unless a test asks for it (then said in
   the notes). On the branch: the pack's script, directive, two subs, bindings fragment and README,
   files under `tests/`, and this task's file.
10. **Red first** (dl-018, dl-058): the tester's commits precede the script's and carry
    `Role: tester`; each red run's command and failing count recorded; a case that passes on its
    first run recorded as such, with the reason.
11. **The checks:** `npm test` passes on Node.js 22.21.0 (CI runs it on 22.12.0 too); `npm run
    lint`, `npm run check:packs`, `npm run check:runs`, `npm run check:composition` and `npm run
    check:texts -- --base origin/main` exit 0. After the build review and its fixes, once, on the
    frozen commit (dl-039): the branch CI `success`, its run id and every job's duration recorded,
    each under 22 minutes, one over 25 to the approver; from a clean working tree on Node.js
    22.21.0, after `npm ci` and `npm run build`: `npm run validate:publication`, the golden tree in
    publication mode (`npm run validate:publication -- --tree tests/fixtures/compose/tree --param
    project_name=Golden`) and `npm run -s wingfoil -- workflow list`, each exit 0. No clean clone
    (`src/matrix.ts` unchanged).
12. **bug-021 beside the task:** `planned → in-progress` by the approver when the task starts;
    submitted `in-progress → in-review` with the task; `in-review → resolved` by the approver with
    the task's approval. It closes after the release (plan-123 step 8).
13. **Delivery:** the branch `task/task-134-approved-content` from `main`, in a worktree of its own;
    the pre-commit hook passing on every commit, never bypassed (dl-061); the privacy check of the
    diff recorded (`repository-practice` rule 2); merged into `main` with `--no-ff` on the
    approver's OK; `main` pushed by the approver, read on origin and its CI read, recorded in
    plan-123's notes; then `approved → done`.

## Design

<!-- Filled at the start of the work. -->

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
