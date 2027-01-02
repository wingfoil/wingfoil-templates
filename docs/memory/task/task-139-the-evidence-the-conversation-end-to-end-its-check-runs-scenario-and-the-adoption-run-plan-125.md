---
id: task-139-the-evidence-the-conversation-end-to-end-its-check-runs-scenario-and-the-adoption-run-plan-125
type: task
title: "The evidence: the conversation end to end, its check:runs scenario and the adoption run (plan-125)"
status: draft
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: "pack-governance-pull-request-conversation"
depends_on: ["task-136-the-governance-pull-request-conversation-pack-its-script-workflow-files-examples-and-preset-plan-125"]
tags: ["packs","governance","forge"]
---

## Context

plan-125 (`pack-cycle` › `author` of `pack-governance-pull-request-conversation`), points 5, 6 and 7
and their rulings of 2026-12-28: the last of its three tasks, the evidence, once task-136 is `done`.
A change under `tests/` inside a pack task, as task-128's for the merge pack; no pack file changes.

What exists on `main`:
- **The pack** (task-136, merged at `a62426b3`): the script's four subcommands (`filter`, `receive`,
  `run`, `publish`), the two workflow files and the one they call, the trust file, the directive,
  the preset, and its tests, `tests/pull-request-conversation-*.test.ts`, each on one subcommand or
  one part of it.
- **The examples** `tests/fixtures/examples/pull-request-conversation/`: `base-only`, `with-kanban`
  and `with-scrum`.
- **The fake forge** with conversations, **the fake remote** that asks for a credential and **the
  fake agent** (task-135), with the helpers task-136 added under `tests/support/`.
- **The merge pack's evidence** (task-128): `tests/pull-request-merge-e2e.test.ts`, whose fixture,
  commands and comparison with a local merge this task follows; the scenarios
  `tests/fixtures/runs/pull-request-merge.yaml` and `adoption-pull-request-merge.yaml`.
- **The CI in three shards** (task-138): a test file not in `src/test-weights.ts` runs at the
  default weight.

**Left by task-136 to this one** (its two tables): one conversation from the comment to the merge;
the pack's checks that "do not cover the merge"; the README's steps 2, 10 and 11 (the composed files
copied, the files on both branches, the version recorded); to approve: park, wait, take in, approve,
push; an approve merged by hand with the listener's commits; a ledger's line committed after the
approve, which the merge gate refuses.

**Not in this task:** the live run, which alone shows GitHub's environments, its queue and a
conversation on GitHub, and the catalog's entries: both `first-release`'s (plan-125 point 7).

## Acceptance

1. **The end-to-end script**, one test file or more under `tests/` (the names in the Design), run by
   `npm test` with no network on the pinned WingFoil 0.3.2, on `base-only` and `with-kanban`. Each
   variant is a fixture project with the merge pack's and this pack's files at the targets their
   READMEs give, on an integration branch of its own and on the default branch where they differ.
   The jobs are run by the commands read from the workflow files, in the order and with the
   environment those files give, each secret only in the job that holds it. The approver is the
   fixture's identity. On each variant:
   - **one conversation, from the comment to the merge,** for a task, and with `software` for a bug:
     the item's pull request open; a member's mention heard, recorded in the ledger and pushed
     before the run; the agent's commit checked and pushed, its answer posted; the projection one
     comment, following the item's state to the end; the item reviewed, approved, its gate recorded,
     merged and moved to `done` (`closed`);
   - **two comments in sequence:** both in the ledger, one run each, neither lost;
   - **a reject and its return:** a review that requests changes at `in-review` answered with the
     reject command; the command run as the approver runs it; the item back at `in-progress`, the
     next comment heard by the role of that state, then resubmitted;
   - **a run refused by the push check:** nothing of it on the branch, its comment still in the
     ledger, the refusal said on the pull request, and the next comment handled;
   - **the pause:** `/wf park`, a mention that launches nothing, the approve made as the README's
     "To approve" says, `/wf resume`;
   - **the merge gate:** it fails before the approve and passes after it and the gate's finalize; it
     fails on a ledger's line and on a run log committed after the approve; an approve merged by
     hand with the listener's commits is read by it as the merge pack's README says;
   - **the merge:** at the merge commit, `memory history`, the item's state, `workflow status` and
     `workflow next` equal those of the same branch merged with `git merge --no-ff` in a second
     clone; a squash is refused.

   What a test of task-136 already holds in full is not repeated: the script shows the parts
   together.
2. **The script on 0.3.0 and 0.3.1** (plan-125 point 5, dl-037 E2), run once by hand on each on the
   frozen build, the commands and results in the Execution Notes. A difference goes to the approver.
3. **The `check:runs` scenario** `tests/fixtures/runs/pull-request-conversation.yaml`, on the three
   examples, on 0.3.0 and 0.3.2: the merge pack's mains driven with this pack composed, one task to
   `done` on each example and one bug to `closed` on those with `software`, one of them rejected and
   resubmitted. The pack ships no workflow of its own: the cases `pull-request-merge.yaml` already
   holds are not repeated beyond these. Its guards in `tests/runs.test.ts`, as that scenario's.
4. **The adoption run, prepared** (dl-032 E3):
   `tests/fixtures/runs/adoption-pull-request-conversation.yaml`, once per `init` template (`Scrum`
   and `Kanban`) on `with-kanban`, its removal list that of `adoption-pull-request-merge.yaml`
   unless the Design finds otherwise; a guard in `tests/runs.test.ts`. `first-release` cites its
   result.
5. **The claims** (Support claims [A]): the rows of task-136's two tables that name this task are
   listed here, each with the case that holds it or, for what only GitHub can show, `first-release`.
   The README's claims are read against them at the build review, and the approver rules them at
   `in-review → approved`. A claim the evidence makes stale goes to the approver with the wording
   proposed; its change under `packs/` is not this task's.
6. **Who writes what** (dl-058, dl-018): the tester writes the end-to-end script and the guards; the
   developer the scenarios and any helper, whose interface is committed with the Design. The code
   under test is merged already: a case that passes at its first run is recorded as such, with no
   red claimed for it; a guard is red until its scenario exists.
7. **What does not change:** no file under `packs/`, `presets/`, `src/`, `schema/`, `.wingfoil/` or
   `.github/`, nor `catalog.yaml`, `eslint.config.mjs`, `package.json` or a lockfile; no existing
   test loses a case. On the branch, files under `tests/` and this element only. The list of weights
   is refreshed only by the plan that answers a miss (plan-128 point 1).
8. **What stops the task** and goes to the approver when found (plan-125 point 7, dl-019): a defect
   of the pack, of the merge pack or of WingFoil that the evidence shows; a change needed in
   spec-005, in the charter's rules, under `packs/` or under `src/`; a criterion that cannot hold as
   written.
9. **Checks** (`kanban-delivery` › `review`, dl-039), after the build review, on the frozen commit:
   the branch's CI `success`, every job's duration recorded, none over 22 minutes (a miss goes to
   the approver before the merge), each built test file run once on each Node.js version and the
   counts stated; on Node.js 22.21.0 after `npm ci` and `npm run build`, one after the other, `npm
   run validate:publication`, the golden tree in publication mode and `npm run -s wingfoil --
   workflow list`; `npm run check:runs`, with the new runs counted; `npm run lint`, `npm run
   check:packs`, `npm run check:pins` and `npm run check:texts -- --base origin/main`: each exit 0.
10. **Delivery:** the work on `task/task-139-<slug>` from `main`, in a worktree of its own; the
    hooks never bypassed; the privacy check of the branch's diff recorded, only `.example` and
    `.invalid` addresses; merged with `--no-ff` on the approver's OK; `main` pushed by the approver,
    its CI read in plan-125's notes; then `approved → done`, and plan-125's close.

## Design

<!-- Filled at the start of the work. -->

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
