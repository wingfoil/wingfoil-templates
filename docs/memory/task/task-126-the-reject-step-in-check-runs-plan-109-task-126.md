---
id: task-126-the-reject-step-in-check-runs-plan-109-task-126
type: task
title: "The reject step in check:runs (plan-109 task-126)"
status: approved
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: ""            # tooling task (tooling-delivery v7), plan-109 task-126
depends_on: []
tags: ["tooling","runs"]
---

## Context

plan-109's task (outline point 1, ruled by the approver on 2026-12-12, "Sì, come raccomandi",
recorded at `f0e00c50`), for plan-108's point 5, option (a): the charter of
`governance/pull-request-merge` drives one item of each main "rejected and resubmitted on the way"
in its `check:runs` scenario (task-128), and `check:runs` has no step that rejects. No pack,
`.wingfoil/`, `schema/` or `src/matrix.ts` changes; no file under `src/` but `src/runs.ts`.

What exists (`main` at `ada1ddab`, plan-109 `active`):
- `src/runs.ts` reads eleven step kinds (`Step`: `start`, `end`, `next`, `finalize`,
  `commit_inside`, `commit_copy`, `add`, `submit`, `approve`, `set`, `write`). `approve: <element>`
  names `added` or a label (`elementRef`); the chain's checks refuse `added` before any `add` and a
  label not added before. It runs as the composition's approver (`approver_name`,
  `approver_email`; `no approver_email` when the e-mail is empty) `memory approve <id> --reason
  "check:runs scenario approval"` (`APPROVAL_REASON`), then restores the agent. A failed step ends
  its run, reported `fail at <step>: <message>`. The file's header says the composition's approver
  makes "an approval" and that "`submit`, `approve` and `set` name `added` or a label".
- `memory reject <id> --reason <text>` (WingFoil 0.3.0 … 0.3.2) moves a gated element to its
  gate's reject target and needs the approver role: `base`'s task gate is `in-review: { reject:
  in-progress }`.
- `tests/runs.test.ts` pins `approve`'s command line and identity through a fake WingFoil that
  records each call; the label refusals are pinned on `submit` and `set`, and no test pins `no
  approver_email`; `describe('tests/fixtures/runs/base.yaml')` pins the fixture's mains.
- `tests/fixtures/runs/base.yaml`: its comment says "the approver of each composition approves";
  its run `base-task-template` (main `decision-log-ingest`, `only: [core-records]`, the one example
  whose `task_path` has no `{release}` token) starts and adds a task. plan-109's review probed the
  route below on 0.3.0 and 0.3.2 in scratch repositories: it ends `approved`.

## Acceptance

1. **The step** in `src/runs.ts`: `reject: <element>`, a `Step` of kind `reject`, read as
   `approve` is (`added` or a label, the same chain checks); it runs as the composition's approver
   `memory reject <id> --reason "check:runs scenario rejection"` (a constant beside
   `APPROVAL_REASON`) and restores the agent after; a missing or empty `approver_email` fails the
   step with `no approver_email`, as `approve`'s does.
2. **The comments:** the header of `src/runs.ts` says the composition's approver makes an approval
   or a rejection, and that `submit`, `approve`, `reject` and `set` name `added` or a label;
   `tests/fixtures/runs/base.yaml`'s comment says the approver of each composition approves and
   rejects; the comment of its run `base-task-template` adds that the run then drives the gated
   route with one rejection (task-126).
3. **The run on a real release:** `base.yaml`'s run `base-task-template` labels its task, then
   `submit` (pending), `approve` (backlog), `submit` (in-progress), `submit` (in-review), `reject`
   (in-progress), `submit` (in-review), `approve` (approved), each transition legal only in that
   order; `only` and `name` unchanged; `npm run check:runs -- tests/fixtures/runs/base.yaml` exits
   0 on Node.js 22.21.0 and reports `runs: 20 runs, 0 failed`, the run passing on each selected
   release (0.3.0 and 0.3.2). The developer writes the run in build, as the delivered scenario
   (dl-058 T4: the tester's fixtures are only the tests' input); its red is the pin of criterion 4.
4. **Red and green** (dl-018, dl-058): the tester writes the failing tests first, in `tests/` only,
   committed `test(runs): … red (task-126)` with the trailer "Role: tester": in
   `tests/runs.test.ts`, the parse (`added`, a label, an unknown label, a label before its `add`,
   `added` before any `add`, a value that is not a string), the command line with the fixed reason,
   the approver's identity on `memory reject` and the agent's on the commands after it, a missing
   and an empty `approver_email`, a failing `memory reject` in a single run ending it `fail at
   reject: wingfoil memory reject <id> --reason check:runs scenario rejection exit 1: …` (and the
   next run going on); in `describe('tests/fixtures/runs/base.yaml')`, a pin of
   `base-task-template`'s route of criterion 3, steps in order. The red run's command and its
   failing count recorded; then `npm test` passes, `npm run lint`, `npm run check:texts -- --base
   origin/main` and `npm run check:pins` exit 0.
5. **What does not change:** no other file under `src/`; no scenario beyond `base.yaml`'s run and
   comment; no `.wingfoil/`, `packs/`, `schema/` or `.github/` file.
6. **Checks on the frozen commit** (dl-039): the branch CI `success`, every job's duration recorded
   and each under 22 minutes, the register row's trigger (plan-107 ruling C; dl-039 R3's 25): a miss
   is re-run once, a miss that persists goes to the approver with the step times; from a clean
   worktree on Node.js 22.21.0, after `npm ci` and `npm run build`: `npm run validate:publication`,
   `npm run validate:publication -- --tree tests/fixtures/compose/tree --param project_name=Golden`
   and `npm run -s wingfoil -- workflow list`, each exit 0. No clean clone (R1: `src/matrix.ts`
   unchanged).
7. **Delivery:** the work on `task/task-126-reject` in a worktree of its own; the pre-commit hook
   passing on every commit (dl-061), never bypassed; merged into `main` with `--no-ff` on the
   approver's OK; `main` pushed by the approver, its CI read in plan-109's notes; then `approved →
   done`.

## Design

On `task/task-126-reject` from `main` at `0aaddb1f`, in a worktree of its own.

**The interfaces** (committed with this section): `src/runs.ts`'s `Step` gains `{ kind: 'reject';
element: string }`; the build adds `REJECTION_REASON = 'check:runs scenario rejection'` beside
`APPROVAL_REASON` (an unread constant fails the build). The parse and the run do not read the
kind yet: a `reject:` step is still refused as
`unknown step`, so the tests fail on behaviour. The tests drive the step through scenarios, as
`approve`'s do; no other signature changes.

**The build:** the parse reads `reject` as `submit` and `approve` (`elementRef`); the chain's
label checks cover it; the run takes `approve`'s branch with `memory reject` and
`REJECTION_REASON`; the header's two places and `base.yaml`'s comments follow (criterion 2); the
developer writes `base-task-template`'s route (criterion 3).

**The red steps**, each written by the tester before the code, in `tests/runs.test.ts`:
1. In `describe('check:runs: the steps of a route (task-095)')`: a run `add` labelled, `submit`,
   `reject` by its label and by `added`, issuing `memory reject <id> --reason check:runs scenario
   rejection` as the composition's approver and the commands after it as the agent (criterion 1).
2. The same `describe`: a missing and an empty `approver_email` ending the run `fail at reject: no
   approver_email`; a fake `memory reject` exiting 1 ending a single run `fail at reject: wingfoil
   memory reject <id> --reason check:runs scenario rejection exit 1: …`, the next run going on
   (criteria 1, 4).
3. The refusals test: `reject` with an unknown label, a label before its `add`, `added` before any
   `add`, and a value that is not a string, each refused naming `runs[0].steps[n].reject`
   (criterion 4).
4. In `describe('tests/fixtures/runs/base.yaml')`: `base-task-template`'s steps, in order, as
   criterion 3 lists them (criterion 4).

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-12: independent review of the body (dl-017, `a5d763a1`): approve after amendments; no
  blocker or major; one medium (`base.yaml`'s run unassigned and its red unstated: the developer
  writes it in build as the delivered scenario, dl-058 T4, its red a pin of the route in
  `describe('tests/fixtures/runs/base.yaml')`), three minor (what the tests pin of `approve` today;
  the 22 minutes cited as the register row's trigger with ruling C's re-run; the run's own comment
  in `base.yaml`) and three nits (a missing or empty `approver_email`; the single run's `fail at`
  line; the transitions legal only in that order and the report line), all applied in the commit
  that records this note. The reviewer probed the route with a minimal `reject` on 0.3.0 and 0.3.2:
  `runs: 20 runs, 0 failed`. The medium adds a test: re-review (`engine-practice` rule 6).
- 2026-12-12: re-review of the amendments (`55ccd4a3`): approve; no finding at any severity; the
  developer's run and the tester's pin consistent with dl-058 T4 and dl-018, the single run's `fail
  at` line and the report's 20 runs checked against `src/runs.ts`.
- 2026-12-14: red (dl-018, dl-058 T3) at `e3b9a7b5`, "Role: tester": `npm test` fails 5 of 1886,
  `npm run -s build && node --test dist/tests/runs.test.js` fails 5 of 93, all on behaviour (no
  compile error; `npm run -s lint` exits 0): in `check:runs: the steps of a route (task-095)`,
  "rejects by a label and by added, as the composition's approver", "fails a reject with a
  missing or an empty approver_email" and "ends a single run at a reject WingFoil refuses, and
  goes on with the next" exit 3 instead of 0 or 1, the parse refusing `reject:` as `unknown step
  "reject"`; the refusals test fails on its first `reject` refusal (`unknown step "reject"`, not
  `runs[0].steps[1].reject: label item before its add`); in
  `describe('tests/fixtures/runs/base.yaml')`, "drives base-task-template's task through the
  gated route with one rejection" fails as the run's `add` has no label (criterion 3's route is
  the developer's, dl-058 T4). Every other test passes.
- 2026-12-14: the build (`9e2c491a`): `reject` read as `submit` and `approve` (`elementRef`), in
  the chain's label checks, and run in `approve`'s branch with `memory reject` and
  `REJECTION_REASON`; the header's two places and `base.yaml`'s two comments; the developer's
  route of `base-task-template` (criterion 3, the task labelled `piano`). On Node.js 22.21.0:
  `tests/runs.test.ts` passes 93 of 93; `npm test` passes 1886 of 1886 (run before the header's
  comment was rewrapped, a comment-only change after it); `lint` and `check:pins` exit 0; `npm
  run check:runs -- tests/fixtures/runs/base.yaml` exits 0 with `runs: 20 runs, 0 failed`,
  `base-task-template` passing on 0.3.0 and 0.3.2.
- 2026-12-14: independent build review (dl-017) of `bebee0d8`: approve; no blocker, major, medium
  or minor; one nit (the header's "Those commits and approvals are fixture data", now naming the
  rejections), applied in `3e50ed6c` and the header rewrapped within 100 characters in `37ba8765`,
  comment-only changes: no re-review (`engine-practice` rule 6).
  Criteria 1 … 5 checked, red first and its markers checked (`e3b9a7b5`, `6e0e23b4`); five
  mutations, each caught (the reason, the identity, the label checks, the agent not restored,
  `approve` sent as `memory reject`). The code is frozen at `37ba8765`.
- 2026-12-14: dl-039's checks on the frozen commit `37ba8765` (criterion 6). Its own run
  49249318243 was cancelled by the push of `82c6503b`, whose diff from it is documentation-only
  (this file): branch CI 49249360941 `success`, `validate (22.21.0, 2)` 13 min 59 s, `validate
  (22.12.0, 1)` 10 min 9 s, `validate (22.21.0, 1)` 9 min 56 s, `validate (22.12.0, 2)` 9 min 32
  s, every job under 22 minutes. From a clean worktree at `37ba8765` on Node.js 22.21.0 after `npm
  ci` and `npm run build`: `validate:publication`, the golden tree in publication mode and
  `workflow list` exit 0. No clean clone (`src/matrix.ts` unchanged). This note is a
  documentation-only commit after the checks: no new run.
- 2026-12-14: the delivery: merged `--no-ff` on the approver's OK at `7df4c131`; `main` pushed by
  the approver; its CI 49259178699 `success` (`validate (22.21.0, 1)` 12 min 26 s, `validate
  (22.12.0, 1)` 10 min 6 s, `validate (22.21.0, 2)` 9 min 20 s, `validate (22.12.0, 2)` 9 min 12
  s), Pages 49259178911 `success`. Criterion 7 holds: `approved → done`.
