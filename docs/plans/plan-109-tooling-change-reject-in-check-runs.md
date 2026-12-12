---
id: plan-109-tooling-change-reject-in-check-runs
type: plan
title: "tooling-change: reject in check:runs"
status: draft
workflow: "tooling-change"
phase: "deliver"
tags: ["tooling","runs"]
---

## Context

plan-108's ruling on its point 5, option (a) (the approver, 2026-12-12, "Come raccomandi"): the
charter of `governance/pull-request-merge` drives one item of each main "rejected and resubmitted
on the way" in its `check:runs` scenario, and `check:runs` has no step that rejects. This plan adds
it, as a `tooling-change` plan beside plan-108, since `pack-cycle` › `author` iterates only the
pack's tasks (plan-086 point 4). `tooling-change` and `tooling-delivery` are hand-run
(`engine-practice` rules 1 and 3): this plan keeps the stage-close log. `memory add` leaves
`workflow` and `phase` empty (F-038): set by hand (rule 1).

**What exists** (`main` at `d0f8adda`):
- `src/runs.ts` reads eleven step kinds (`start`, `end`, `next`, `finalize`, `commit_inside`,
  `commit_copy`, `add`, `submit`, `approve`, `set`, `write`); `approve` names `added` or a label,
  runs `memory approve <id> --reason "check:runs scenario approval"` as the composition's approver
  (`approver_name`, `approver_email`, a failure `no approver_email`) and restores the agent; the
  label checks (`added` before any `add`, a label before its `add`) cover `submit`, `approve` and
  `set`. The file's header lists the steps that drive a route.
- `memory reject <id> --reason <text>` sends a gated element back to its gate's reject target and
  needs the approver role (WingFoil 0.3.0 … 0.3.2): from `in-review`, a `base` task goes back to
  `in-progress` and a `software` bug likewise.
- `tests/runs.test.ts` pins `approve`'s command line and identity (its fake WingFoil records each
  call).
- **The register row** "`check:runs` scenarios of the full scrum and kanban runs (`memory park`,
  `memory reject`, `set_state`, a refusal expected)", owner the approver, trigger "the next tooling
  task on `runs.ts`": met by this plan's task. plan-108's ruling keeps it open for `memory park`,
  `set_state` and an expected refusal, its trigger moved at this plan's close.

**`main`'s CI before this plan** (dl-038 C3): run 48946781729 on `162d08a8` `success` (plan-108's
Execution Notes); the push of plan-108's commits read in step 1.

**Numbers** (`repository-practice` rule 4): expected task-126, free on every branch when this plan
was added (task-125 is plan-108's pack task, added before it).

## Proposed outline (ruled by the approver before `submit`)

1. **One tooling task, task-126** (`tooling-delivery`, `pack: ""`, `release: not-applicable`):
   - **The step** `reject: <element>`, `added` or a label, as `approve` reads it: the same label
     checks; run as the composition's approver, `memory reject <id> --reason "check:runs scenario
     rejection"`, the agent restored after; a missing `approver_email` fails the step as
     `approve`'s does. *Recommended:* a fixed reason, as `approve`'s, since the reason is fixture
     data and the scenario gains no key. *Alternative:* `reject: { element, reason }`: a second
     shape for one step, with nothing that reads the reason.
   - **The header** of `src/runs.ts` names `reject` beside `submit` and `approve`.
   - **The tests** (`tests/runs.test.ts`, red first by the tester, dl-058): the parse (`added`, a
     label, an unknown label, before its `add`, a non-string), the command line and the approver's
     identity, the agent restored, a missing `approver_email`; and one run on a real release:
     *recommended*, a run in an existing scenario fixture of `base`
     (`tests/fixtures/runs/base.yaml`) driving a task `in-review → in-progress` by `reject`, then
     resubmitted and approved (`base`'s gate `in-review: { reject: in-progress }`), so CI
     runs the step on 0.3.0 and 0.3.2; the alternative, unit tests only, leaves the step to
     task-128's scenario, which would be its first real run.
   - **What does not change:** no other file under `src/`; no scenario of a published pack beyond
     the `base` fixture run above; no `.wingfoil/` file.
2. **The register row** (plan-108's ruling): at this plan's close the row stays open, its item
   narrowed to `memory park`, `set_state` and an expected refusal, its trigger "the next tooling
   task on `runs.ts` after plan-109".
3. **Order.** task-126 beside plan-108's task-125 (two tasks `in-progress`, the repository's limit
   of 2); task-128 (plan-108) waits for task-126's `done`.
4. **No feedback note** (dl-021 R1): the step calls an existing command.

## Steps

On `main` for this plan, on `task/task-126-<slug>` from `main` for the task, in a worktree of its
own. Before every commit, the privacy check and the staged `check:texts`; after it, `check:texts
-- --base origin/main`; after every commit under `.wingfoil/`, `docs/memory/` or `docs/plans/`,
`workflow list`, `npm run lint` and `check:composition` exit 0. Files staged by name.

1. **This plan:** the CI of the push carrying plan-108's commits read; an independent review
   (dl-017), amended; the outline ruled; submitted (`draft → active`).
2. **task-126's `plan`:** added, its body (Context, Acceptance with the commands), an independent
   review, amended while pending; submitted; the approver's `pending → backlog`.
3. **task-126's `design`, `red`, `build`, `review`:** as `tooling-delivery` says; the approver's
   `in-review → approved` (SA-1 when it applies) and the merge's OK.
4. **task-126's `deliver`:** merged `--no-ff`, `main` pushed by the approver, its CI read, the task
   `done`.
5. **The close:** the register row narrowed and its trigger moved (point 2); dl-020 per tech-spec
   for the approver; the close review; `memory submit` (this plan `active → done`).

## Handoff

- **claude (product owner, developer, reviewer's facilitator):** steps 1 … 5; never `memory
  approve` or `memory reject` on this repository's elements (the step's rejections are the scratch
  repositories' fixture data); the tester and the reviewers are separate agents.
- **The approver:** rules the outline; the task's `pending → backlog` and `in-review → approved`;
  the merge's OK; pushes `main`; rules dl-020 at the close.
- **Gates:** the outline (open), the task's backlog and approval, the merge.
- **Done when:** task-126 is `done`, the register row narrowed, this plan `done`.

## Execution Notes
<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-12: added (`19e3d154`); `workflow` and `phase` set by hand to `tooling-change` and
  `deliver` (F-038, `engine-practice` rule 1).
