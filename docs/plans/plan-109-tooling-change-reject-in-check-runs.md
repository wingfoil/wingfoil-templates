---
id: plan-109-tooling-change-reject-in-check-runs
type: plan
title: "tooling-change: reject in check:runs"
status: active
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

**Numbers** (`repository-practice` rule 4): expected task-126: task-125, plan-108's pack task, added
at `60684045`, and task-126 free on every branch at that commit.

## Proposed outline (ruled by the approver before `submit`)

1. **One tooling task, task-126** (`tooling-delivery` 7 under `tooling-change` 4, `pack: ""`,
   `release: not-applicable`):
   - **The step** `reject: <element>`, `added` or a label, as `approve` reads it: the same label
     checks; run as the composition's approver, `memory reject <id> --reason "check:runs scenario
     rejection"`, the agent restored after; a missing `approver_email` fails the step as
     `approve`'s does. *Recommended:* a fixed reason, as `approve`'s, since the reason is fixture
     data and the scenario gains no key. *Alternative:* `reject: { element, reason }`: a second
     shape for one step, with nothing that reads the reason.
   - **The header** of `src/runs.ts` names `reject` in its list of steps and in the sentence on
     the steps that name `added` or a label; the comment of `tests/fixtures/runs/base.yaml` says the
     composition's approver approves and rejects.
   - **The tests** (`tests/runs.test.ts`, red first by the tester, dl-058): the parse (`added`, a
     label, an unknown label, before its `add`, a non-string), the command line and the approver's
     identity, the agent restored, a missing `approver_email`, a failing `memory reject` ending the
     run as `fail at reject`; and one run on a real release:
     *recommended*, `tests/fixtures/runs/base.yaml`'s run `base-task-template` (main
     `decision-log-ingest`, `only: [core-records]`, the one example whose `task_path` has no
     `{release}` token) extended: its task labelled, then `submit` (pending), `approve` (backlog),
     `submit` (in-progress), `submit` (in-review), `reject` (in-progress, `base`'s gate
     `in-review: { reject: in-progress }`), `submit`, `approve`, so CI
     runs the step on 0.3.0 and 0.3.2; the alternative, unit tests only, leaves the step to
     task-128's scenario, which would be its first real run.
   - **What does not change:** no other file under `src/`; no scenario beyond `base.yaml`'s run
     and comment above; no `.wingfoil/` file. The extended run costs about 2 s per release on the
     `check:runs` shard: plan-107 ruling C's 22 minutes is not at stake.
2. **The register row** (plan-108's ruling): at this plan's close the row stays open, its item
   narrowed to `memory park`, `set_state` and an expected refusal, its trigger "the next tooling
   task on `runs.ts` after plan-109".
3. **Order.** task-126 beside plan-108's task-125: two tasks `in-progress`, within the
   repository's limit of 2, `kanban-delivery`'s one per pack and `tooling-delivery`'s one tooling
   task; task-128 (plan-108) waits for task-126's `done`.
4. **No feedback note** (dl-021 R1): the step calls an existing command.

## The approver's rulings

Given on 2026-12-12, in chat: "Sì, come raccomandi". Points 1 … 4 stand as recommended:
- one tooling task, task-126: the step `reject: <element>`, `added` or a label, run as the
  composition's approver with the fixed reason "check:runs scenario rejection"; the header's two
  places and `base.yaml`'s comment; the unit tests and `base.yaml`'s run `base-task-template`
  extended on `core-records` (point 1);
- the register row narrowed to `memory park`, `set_state` and an expected refusal at this plan's
  close, its trigger "the next tooling task on `runs.ts` after plan-109" (point 2);
- task-126 beside task-125, task-128 waiting for task-126's `done` (point 3); no feedback note
  (point 4).

## Steps

On `main` for this plan, on `task/task-126-<slug>` from `main` for the task, in a worktree of its
own. Before every commit, the privacy check and the staged `check:texts`; after it, `check:texts
-- --base origin/main`; after every commit under `.wingfoil/`, `docs/memory/` or `docs/plans/`,
`workflow list`, `npm run lint` and `check:composition` exit 0. Files staged by name.

1. **This plan:** the CI of the push carrying plan-108's commits read; an independent review
   (dl-017), amended; the outline ruled; submitted (`draft → active`).
2. **task-126's `plan`:** added, its body (Context, Acceptance with the commands), an independent
   review, amended while pending; submitted; the approver's `pending → backlog`.
3. **task-126's `design`, `red`, `build`, `review`:** as `tooling-delivery` 7 says, dl-039's
   checks included (the branch CI on the frozen commit with every job's duration;
   `validate:publication`, the golden tree and `workflow list` from a clean worktree; no clean
   clone, `src/matrix.ts` untouched); the approver's `in-review → approved` (SA-1 when it applies)
   and the merge's OK.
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
- 2026-12-12: independent review of the outline (dl-017, `e3774899`): approve after amendments; no
  blocker or major; one medium (the `base.yaml` run on `core-records` only, the other examples'
  `task_path` holding `{release}`: now `base-task-template` extended, its route probed by the
  reviewer on 0.3.0 and 0.3.2 in scratch repositories, ending `approved`), four minor (dl-039's
  checks named and the CI time; the ids sentence; the header's two places and `base.yaml`'s
  comment; both WIP limits cited) and two nits (`tooling-delivery` 7 and `tooling-change` 4 cited;
  a failing `memory reject` tested), all applied in the commit that records this note. The
  amendments make the recommendation precise and change no decision: no re-review
  (`engine-practice` rule 6).
- 2026-12-12: `main`'s CI before `submit` (step 1): the push of plan-108's commits up to
  `fbd964f0`, run 48957931135 `success` (`validate (22.12.0, 1)` 15 min 29 s, `validate (22.21.0,
  1)` 10 min 13 s, `validate (22.12.0, 2)` 9 min 12 s, `validate (22.21.0, 2)` 8 min 48 s), Pages
  48957931096 `success`.
- 2026-12-12: the approver's rulings on the outline, recorded above ("Sì, come raccomandi",
  `f0e00c50`); `draft → active`.
- 2026-12-14: task-126 added, its body reviewed and re-reviewed, submitted (`0ccac653`), `pending
  → backlog` by the approver (`0aaddb1f`). `main`'s CI on that push, 49239336419 `success`
  (`validate (22.12.0, 1)` 15 min 24 s, the other jobs 9 min 21 s … 9 min 46 s), Pages
  49239336468 `success`.
- 2026-12-14: task-126 built and reviewed on its branch, red first by the tester; `in-review →
  approved` by the approver on SA-1 (`2be91697`); merged `--no-ff` at `7df4c131` on the approver's
  OK; `main`'s CI 49259178699 `success` (longest job 12 min 26 s), Pages 49259178911 `success`;
  the task `done` (steps 2 … 4). Next: the close (step 5).
- 2026-12-14: step 5, the close. The register's row "`check:runs` scenarios of the full scrum and
  kanban runs" narrowed (point 2): `memory reject` left out, settled by task-126 (merged at
  `7df4c131`), the item now `memory park`, `set_state` and an expected refusal, its trigger "the
  next tooling task on `runs.ts` after plan-109", its Source extended with plan-108's ruling and
  this close. dl-020, per tech-spec: spec-001, spec-002, spec-003 and spec-004, no erratum (none
  describes `check:runs` or its steps; task-126 changes `src/runs.ts`, `tests/runs.test.ts` and
  `tests/fixtures/runs/base.yaml`); the outline's rulings settle the task's shape, not a
  specification, and need no fold-back. The approver rules that none is needed or names who folds
  one back. Findings for WingFoil: none new. `workflow status` read against `engine-practice` rule
  9: plan-109 its standing `tooling-change` row, nothing new. The runs of the close's push are left
  to the next plan (dl-038 C3). The branch `task/task-126-reject` is kept on origin, its worktree
  and local branch removed.
- 2026-12-14: independent review of the close (dl-017, `e38575b5`): approve; no blocker, major,
  medium or minor; one nit (the row's Source in the element-and-section form, "plan-108 › The
  approver's rulings (point 5)"), applied with the Pages run id of the 0aaddb1f note in the commit
  that records this note. The dl-020 assessment confirmed: no tech-spec describes `check:runs`, its
  steps or its scenarios. Next: the approver's dl-020 ruling, then `memory submit` (`active →
  done`).
- 2026-12-14: dl-020: the approver ruled in chat ("Confermo") that no tech-spec needs an erratum
  from this plan (spec-001 … spec-004 describe none of what task-126 changed) and that the
  outline's rulings need no fold-back. `active → done`.
