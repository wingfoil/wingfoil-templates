---
id: task-139-the-evidence-the-conversation-end-to-end-its-check-runs-scenario-and-the-adoption-run-plan-125
type: task
title: "The evidence: the conversation end to end, its check:runs scenario and the adoption run (plan-125)"
status: backlog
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
  `run`, `publish`), the first workflow, the listener and the file it calls, the trust file, the
  directive, the preset, and its tests, `tests/pull-request-conversation-*.test.ts`, each on one
  subcommand or one part of it.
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

1. **The end-to-end script**, one test file per variant under `tests/` (the names in the Design),
   run by `npm test` with no network on the pinned WingFoil 0.3.2, on `base-only` and `with-kanban`.
   Each variant is a fixture project with the merge pack's and this pack's files at the targets
   their READMEs give, on the example's integration branch (`main`, or `trunk` on `with-kanban`)
   and, on `with-kanban`, on the default branch `main` too. The jobs are run by the commands read
   from the workflow files, in the order and with the environment those files give, each secret only
   in the job that holds it. The approver is the fixture's identity. On each variant:
   - **one conversation, from the comment to the merge,** for a task, and with `software` for a bug:
     the item's pull request open; a member's mention heard, recorded in the ledger and pushed
     before the run; the agent's commit checked and pushed, its answer posted; the item reviewed,
     approved, its gate recorded, merged and moved to `done` (`closed`); the projection one comment,
     updated at each event the listener answers and at the merge gate's completion after the
     approve, and left as it is after the merge;
   - **two comments in sequence:** both in the ledger, one run each, neither lost;
   - **a reject and its return:** a review that requests changes at `in-review` answered with the
     reject command; the command run as the approver runs it; the item back at `in-progress`, the
     next mention answered by the role of that state, its change of the work pushed, then the item
     resubmitted;
   - **a run refused by the push check:** nothing of it on the branch, its comment still in the
     ledger, the refusal said on the pull request, and the next comment handled;
   - **the pause:** `/wf park`, a mention that launches nothing and is not recorded, `/wf resume`, a
     mention heard again; then `/wf park` once more and the approve made as the README's "To
     approve" says; a `/wf resume` after the approve gets its fixed reply and writes nothing;
   - **the merge gate:** it fails before the approve and passes after it and the gate's finalize; it
     fails on a ledger's line and on a run log committed after the approve; it fails on an approve
     merged by hand with the listener's commits, and passes once the approve is given again on the
     new head and its gate recorded;
   - **the merge:** the merge gate passes on its push; at the merge commit, its own SHA aside and
     before any later record, `memory history`, the item's state, `workflow status` and `workflow
     next` equal those of the same branch merged with `git merge --no-ff` in a second clone; `gh pr
     merge --squash` is refused, and a one-parent commit in its place fails the gate.

   What a test of task-136 already holds in full is not repeated: the script shows the parts
   together. One file per variant, so that the CI can deal them to two shards: both run at the
   default weight, and `check:runs`, which grows too, is on shard 3. The Design gives the estimated
   seconds of each file and of the new runs, and the shard each file falls on; the build review
   reads the measured ones.
2. **The script on 0.3.0 and 0.3.1** (plan-125 point 5, dl-037 E2), run once by hand on each on the
   frozen build, the commands and results in the Execution Notes. The script takes the CLI's path
   from an environment variable of the tests, the pinned one when it is not set; each release is
   installed outside the repository. A difference goes to the approver.
3. **The `check:runs` scenario** `tests/fixtures/runs/pull-request-conversation.yaml`, on the three
   examples, on 0.3.0 and 0.3.2: the merge pack's mains driven with this pack composed, five runs of
   one item each: a task to `done` on each example, a bug to `closed` on those with `software`; each
   item rejected once before its gate, resubmitted and approved. The pack ships no workflow of its
   own: the cases `pull-request-merge.yaml` already holds are not repeated beyond these. Its guards
   in `tests/runs.test.ts`, as that scenario's.
4. **The adoption run, prepared** (dl-032 E3):
   `tests/fixtures/runs/adoption-pull-request-conversation.yaml`, once per `init` template (`Scrum`
   and `Kanban`) on `with-kanban`, its removal list that of `adoption-pull-request-merge.yaml`
   unless the Design finds otherwise; a guard in `tests/runs.test.ts`. `first-release` cites its
   result.
5. **The claims** (Support claims [A]): the rows of task-136's two tables that name this task are
   listed here, each with the case that holds it or, for what only GitHub can show, `first-release`.
   README step 2 is the adoption run's; step 10 is the end-to-end script's, whose fixture has the
   files on both branches; step 11 is an instruction to the reader, which no check holds. Listed
   too, the agent's process without the forge's token (plan-125 point 9), with the tests of task-136
   that hold it. The README's claims are read against them at the build review, and the approver
   rules them at `in-review → approved`. A claim the evidence makes stale goes to the approver with
   the wording proposed; its change under `packs/` is not this task's. Known already: "These checks
   do not yet cover a whole conversation up to the merge". What is left to change gets its row in
   `docs/owed-items.md`, on `main` after the merge, its trigger `first-release`.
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
   written. A README claim made stale does not stop it: criterion 5 says what is done.
9. **Checks** (`kanban-delivery` › `review`, dl-039), after the build review, on the frozen commit:
   the branch's CI `success`, every job's duration recorded, none over 22 minutes (a miss goes to
   the approver before the merge), each built test file run once on each Node.js version and the
   counts stated; on Node.js 22.21.0 after `npm ci` and `npm run build`, one after the other, `npm
   run validate:publication`, the golden tree in publication mode and `npm run -s wingfoil --
   workflow list`; `npm run check:runs`, with the new runs counted; `npm run lint`, `npm run
   check:packs`, `npm run check:pins` and `npm run check:texts -- --base origin/main`: each exit 0.
10. **Delivery:** the work on `task/task-139-<slug>` from `main`, in a worktree of its own; the
    hooks never bypassed; the privacy check of the branch's diff recorded, only addresses on
    `.example`, `.invalid` and `example.com` (WingFoil refuses an agent's on `.example`); merged
    with `--no-ff` on the approver's OK; `main` pushed by the approver, its CI read in plan-125's
    notes; then `approved → done`, and plan-125's close.

## Design

<!-- Filled at the start of the work. -->

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->

- 2027-01-02: independent review of this body (dl-017) at `a8ed14ef`: approve after amendments; no
  blocker, three major (`/wf resume` after the approve, the projection after the merge, the
  addresses: criteria that could not hold as written), five medium, five minor and one nit, all
  applied in the commit that records this note. Its estimate of the cost: 120 … 200 s of tests per
  variant, 20 … 40 s of `check:runs`; shard 3's slowest job from 14 min 21 s to about 16 … 18 min,
  21 … 23 min on a runner 1.3 times slower. A short re-review of criteria 1, 2, 3, 5 and 10
  (`engine-practice` rule 6).
- 2027-01-02: re-review at `c5809f1c`: approve; one minor (criteria 5 and 8 disagreed on a README
  claim made stale), applied in the commit that records this note. No further re-review, by the
  reviewer's own word.
