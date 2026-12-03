---
id: task-118-the-tester-role-applied-the-role-the-red-phase-in-both-loops-engine-practice-1.1-plan-095-task-118
type: task
title: "The tester role applied: the role, the red phase in both loops, engine-practice 1.1 (plan-095 task-118)"
status: approved
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: ""            # tooling task (tooling-delivery v6), plan-095 task-118
depends_on: []
tags: ["tooling","tester","roles"]
---

## Context

plan-095 hosts this task: `base`'s `governance-evolution` › `apply` (outline point 3, ruled by the
approver on 2026-12-03), applying dl-058 T9 (approved 2026-12-03, `ab5285a8`). A tooling task
under `tooling-delivery` 6, whose `build` still holds the red step: this task's red tests are the
`developer`'s; the first task after its merge is the first to run `red`.

**Why.** dl-058: a role `tester`, an agent with no approval authority that writes and commits only
the failing tests of the red-first criteria, before the code (T1, T2); a phase `red` between
`design` and `build` in `tooling-delivery` and `kanban-delivery` (T3, T5), with its limits (T4);
the packs' part left to `software`'s next minor (T6, a register row at plan-095's close, T7); one
engine run per plan, `engine-practice` 1.1 (T8).

**What exists today** (`main` at `ab5285a8`):
- `.wingfoil/dna.yaml` 12.1: nine roles, `qa` among them; the agent `claude` `executes_as` seven,
  `approval_authority: false`. `.wingfoil/roles.yaml` 6: no `tester`; `testing` bound to
  `developer` only.
- `composition.yaml`: `team.agents[claude].executes_as` recorded with `members: [pack-author]`,
  `decision: plan-094`; `check:composition` refuses a key given twice;
  `tests/composition-record.test.ts` asserts `check:composition` exits 0 on this repository.
- `tooling-delivery` 6 (`plan`, `design`, `build`, `review`, `deliver`): `design` lists the red
  steps; `build` writes the tests first, each red run in the notes, then the code; `review` checks
  red first (dl-018). `kanban-delivery` 8: the same phases, `pack-author` for `developer`, its
  `design` and `build` naming no red step; both headers say the two files differ only in roles
  and descriptions.
- `engine-practice` 1.0: rule 1 (runs on the engine, the hand-run workflows), rule 2 ("One stage
  per plan"), rule 9 and its known-noise tables. `.wingfoil/memory.yaml` 7: the comment on `plan`
  ("its `phase` … never advanced: a later phase gets its own plan").
- The custom task template's Execution Notes comment: "In a tooling task, each red run: the
  command and its failing count (dl-018)".
- `docs/wingfoil-known-behaviours.md` W-18: verbs "this repository does not use yet", among them
  `workflow finalize` and `memory add --workflow`/`--step`, which plan-095 now uses; its
  mitigation cites "(rule 2's entry)", which names no rule of `engine-practice`.
- The inbox's last note is F-054; F-055 is the next free number. On 0.3.2, checked by plan-095's
  re-reviews: `governance-evolution` › `apply` reads complete at `approve` (no action, its
  `produces` existing); `workflow end` refuses a plan whose machine has no `waiting` state.
- `AGENTS.md`'s generated region lists no roles.

## Acceptance

`npm run build` precedes the commands. The task's branch is `task/task-118-tester` from `main`,
in a worktree.

1. **Red first** (dl-018): the role written first, each `dna add` making its own `wf(dna)`
   commit: `dna add team.roles` (`tester`), then `dna add team.agents.claude.executes_as`
   (`tester`, refused before the role exists), and `assignments.tester` in `roles.yaml`; then
   `npm run -s check:composition` exits 1 naming the three differences (`team.roles[tester]`,
   `assignments.tester`, `team.agents[claude].executes_as`), and
   `tests/composition-record.test.ts` fails; the red run (command, failing count, the lines)
   recorded in the notes.
2. **The role** (T1): `dna.yaml` `team.roles` holds `tester`, described "Writes and commits only
   the failing tests of the red-first criteria, before the code; no approval authority." (the
   final period as the other roles'); `dna.yaml`'s `version` bumped by `dna add` (12.1 → 12.3),
   not by hand; `roles.yaml` `tester: [testing, determinism, definition-of-workflow]`, its
   `version` 6 → 7; `composition.yaml` records `team.roles[tester]` and `assignments.tester` as
   additions with `decision: dl-058`, and `tester` among the `members` of the existing
   `executes_as` entry with a comment naming dl-058; `check:composition` exits 0.
3. **The loops** (T3 … T5): `tooling-delivery` 7 and `kanban-delivery` 9 each have a phase `red`
   (`role: tester`, no action) between `design` and `build`, the two files keeping the same phases
   and their headers unchanged (T5):
   - `design` lists the red steps and commits the interfaces the tests need first (stubs in
     `src/` for a tooling task; the pack files or fixture layout the Design names for a pack
     task); `kanban-delivery`'s `design` gains the listing;
   - `red`: the failing tests the Design lists, committed, each red run in the notes (command,
     failing count), each commit's subject `test(<scope>): … red (task-<nnn>)` with a `Role:
     tester` trailer; a separate agent invocation given the task, its Design and the paths, not
     the `developer`'s working context; writes only `tests/` (fixtures only as the tests' input,
     never the files the task delivers) and the task's own file; `src/` readable; `dist/` built
     and run, never read; the agent runner's scripts read-denied when one exists; a tooling task
     records its dl-018 R2 exception or that it changes no test, a pack task changing no test "no
     red step" (dl-018's "Pack tasks");
   - `build` makes the tests pass, a red test changed only by a recorded finding (`developer`;
     `pack-author` in `kanban-delivery`), its red-run text moved to `red`;
   - `review` checks each red commit's marker and paths, beside red first; `kanban-delivery`'s
     `review` gains red first (dl-018) for a pack task changing `tests/`;
   `workflow list` exits 0 with `engine-practice`'s 11 known warnings, none added.
4. **`engine-practice` 1.1** (T8): rule 2's first clause "A plan covers one run of a workflow the
   engine runs, or one stage of a hand-run one", the rest kept; rule 1 adds that a plan with no
   `waiting` state closes by `memory submit` (`workflow end` refusing it); rule 9's `workflow
   status` table adds a `governance-evolution` run listed complete from `approve` to its plan's
   close (`apply` with no action, its `produces` existing); version and date updated.
   `memory.yaml`'s comment on `plan` reads as dl-058 Q8 Option 1 gives it, its `version` 7 → 8
   (`doc-versioning`).
5. **The template and the notes:** the custom task template's comment covers each red run of a
   tooling task or of a pack task changing `tests/`, and the red commits' marker; Execution Notes
   on dl-018 (T5: R1 … R4 extended to a pack task changing `tests/`, its "Pack tasks" superseded
   for it) and dl-056 (T8: E1's "one stage per plan" reworded), each "The body stays as
   approved".
6. **The known behaviours** (`wingfoil-cli` rules 3 and 4, for the behaviours of F-055): W-18
   restated (the verbs this repository now uses: `workflow finalize`, `memory add
   --workflow`/`--step`) and its "(rule 2's entry)" corrected; W-20, `apply` read complete at
   `approve` because its `produces` exist, read as `engine-practice` noise until the plan's close,
   Note F-055; W-21, `workflow end` refusing a plan with no `waiting` state, closed by `memory
   submit`, Note "F-055, F-033"; the intro paragraph naming W-20 and W-21 added and W-18 restated
   (task-118); W-07, W-13 and the other rows unchanged. Each workaround also in this task's
   Execution Notes (rule 4). W-18's restated verbs, W-20 and W-21 are not named by dl-058 T9: rule 3
   requires an entry that is no longer true to be restated and a surprising behaviour to get one,
   rule 4 its workaround, for the behaviours T8 sends to F-055; a departure for the approver at the
   backlog gate (dl-019).
7. **The feedback note F-055** (T8), as F-053 and F-054 and the inbox README's rules:
   `F-055-<slug>.md` with its fields (`kind` stated, `status: open`, `wingfoil_version: 0.3.2`,
   `answered_by: []`); its body opening `New note (task-118).`, then its source (dl-058 Q8,
   plan-095); `## Observed`, one block per behaviour, each reproduced with WingFoil alone in a
   scratch project (`git init`, `init --template Kanban --no-interactive`, a reduced workflow or
   plan committed), the commands, output excerpts and exit codes, the version and its commit
   (`6de2e13c`): (a) a `main` whose last phase has no action and whose `produces` exist reads
   complete before its work; (b) `workflow end` refusing a plan whose type has no `waiting` state,
   presented as continuing F-033 and F-025 (W-07) and saying what is new (an engine run's plan,
   its `waiting` removed by a project's override); `## Expected`; its ledger row in the inbox
   README (title, kind, `open`, "Answered by" empty); `tests/wingfoil-feedback.test.ts` passes.
8. **The checks:** `npm test`, `lint` and the CI's checks pass; `check:texts -- --base main` exits
   0; `check:composition` exits 0; `workflow status` read against `engine-practice`'s known noise;
   `AGENTS.md` and `package-lock.json` unchanged; no file changed outside `.wingfoil/dna.yaml`,
   `.wingfoil/roles.yaml`, `.wingfoil/memory.yaml`, `composition.yaml`, the two workflows,
   `engine-practice`, the custom task template, `docs/wingfoil-known-behaviours.md`, F-055 and the
   inbox README, dl-018, dl-056, this task and, for an item found on the way, a row of
   `docs/owed-items.md` (`repository-practice` rule 4).
9. **dl-039's checks** on the frozen commit; **delivery** into `main` with `--no-ff` on the
   approver's OK, `main` pushed by the approver; **the check on `main`**: `main`'s CI after the
   merge, then `approved → done` at plan-095's close.

## Design

**Red steps** (dl-018), the `developer`'s under `tooling-delivery` 6:
1. `dna add team.roles` and `dna add team.agents.claude.executes_as` (`tester`), each its own
   `wf(dna)` commit; `assignments.tester` and `roles.yaml` 7 in a commit of their own; then `npm
   run -s check:composition` (expected exit 1, three differences) and `node --test
   dist/tests/composition-record.test.js` (expected 1 of 1 failing), recorded below.
2. The rest is configuration and content (dl-018 R2): `check:composition`, `workflow list`
   (11 warnings), `tests/wingfoil-feedback.test.ts` and `npm test` check it; no new test.

**Green:** `composition.yaml`'s two additions (`team.roles[tester]`, `assignments.tester`,
`decision: dl-058`) and `tester` in the `executes_as` entry's `members`, with a comment.

**The loops** (criterion 3), one commit, the two files side by side:
- `red` after `design` in both, `role: tester`, no action; its description: the failing tests the
  Design lists, committed before the code, each commit's subject `test(<scope>): … red
  (task-<nnn>)` with a `Role: tester` trailer, each red run in the Execution Notes; a separate
  agent invocation given the task, its Design and the paths, not the `developer`'s working
  context; writes only `tests/` (fixtures as input) and the task's own file; `src/` readable;
  `dist/` built and run, never read; an agent runner's scripts read-denied when one exists; the
  "no red step" cases (dl-018 R2 for a tooling task, "Pack tasks" for a pack task).
- `design`: `tooling-delivery`'s adds the interfaces committed first; `kanban-delivery`'s gains
  the red steps of a task changing `tests/` and the pack files or fixture layout its tests read.
- `build`: `tooling-delivery`'s "test first … each red run" becomes "until the red tests pass, a
  red test changed only by a recorded finding", R2's sentence kept; `kanban-delivery`'s gains the
  same sentence for a pack task changing `tests/`.
- `review`: both check each red commit's marker and paths; `kanban-delivery`'s gains red first
  for a pack task changing `tests/`.
- Versions 7 and 9; headers unchanged.

**`engine-practice` 1.1:** rule 1 gains the close by `memory submit` of a plan whose type has no
`waiting` state (W-21); rule 2 becomes "One run or stage per plan", its first clause dl-058's, the
rest kept; rule 9's `workflow status` table gains the `governance-evolution` row (W-20).
`memory.yaml` 8: the comment on `plan` as dl-058 Q8 Option 1. The task template's comment.

**F-055:** reproduced in a scratch project with WingFoil 0.3.2 alone (`npx wingfoil` from this
repository's install, run in a temporary directory outside it): (a) a `main` of two phases, the
second with no action and `produces: [README.md]`, the file committed: `workflow status` reads it
complete once the first is recorded; (b) a `plan` type whose machine lacks `waiting`: `workflow
end` refuses it, `memory submit` closes it.

**Order of commits:** this Design and the start; the red step (three commits, then the red run);
the records; the loops; `engine-practice`, `memory.yaml`, the template; the notes on dl-018 and
dl-056; the known behaviours and F-055 with its ledger row.

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, each red run: the
     command and its failing count (dl-018). An Acceptance criterion that cannot hold: why, the
     proposed reading and the approver's ruling with its date; the Acceptance text stays as
     approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-03: independent review of the body (dl-017, `4ee940de`), T9 simulated on a scratch
  worktree on 0.3.2 (`dna add` bumping the version per call; three differences in the red run;
  green with the records; `red` in both loops adding no warning; nothing else enumerating the
  loops' phases): approve after amendments; no blocker; one major (the known-behaviour entries
  for F-055's behaviours, `wingfoil-cli` rules 3 and 4, now W-20 and W-21 in criterion 6, a
  departure for the approver), four minor (F-055's form spelled out; `memory.yaml`'s version
  7 → 8 by `doc-versioning`, `check:composition` ignoring versions; `kanban-delivery`'s `review`
  gaining red first; the `executes_as` `dna add` moved into the red step) and four nits
  (`dna.yaml`'s version by `dna add`; the description's final period; the headers "unchanged";
  "not the `developer`'s working context"), all applied in the commit that records this note. A
  re-review follows (the scope widened by criterion 6).
- 2026-12-03: re-review (dl-017, `6adece63`): approve after amendments; the first review's nine
  findings resolved; two minor (W-18's restated verbs named in the departure too; W-21 settled,
  "or W-07 restated" dropped) and two nits (the known behaviours' intro paragraph; rule 4's
  workarounds in this task's notes), all applied in the commit that records this note. No further
  re-review: the departure's wording completed and one of two stated outcomes kept; no scope
  added.
- 2026-12-03: started (`6c895df7`). Red (dl-018), criterion 1: `dna add team.roles` (`2ea04b42`,
  `dna.yaml` 12.1 → 12.2) and `dna add team.agents.claude.executes_as` (`0b936665`, 12.3), then
  `assignments.tester` and `roles.yaml` 7 (`06279343`); `npm run -s check:composition` exit 1:
  "`.wingfoil/dna.yaml: team.agents[claude].executes_as: differs from the composition`",
  "`.wingfoil/dna.yaml: team.roles[tester]: not composed and not a recorded addition`",
  "`.wingfoil/roles.yaml: assignments.tester: not composed and not a recorded addition`",
  "`check:composition: 3 difference(s)`"; `node --test dist/tests/composition-record.test.js`: 1
  test, 1 failing. Green (`6daeec10`): the two additions and `tester` in the `executes_as`
  entry's members; `check:composition` exit 0, the test 1 of 1 passing.
- 2026-12-03: the loops (`tooling-delivery` 7, `kanban-delivery` 9); `engine-practice` 1.1,
  `memory.yaml` 8, the task template; the notes on dl-018 and dl-056; F-055 with its ledger row,
  W-18 restated, W-20 and W-21 added. `workflow list` exit 0, 11 warnings (5
  `W_WORKFLOW_UNBOUND_TOKEN`, 5 `W_PHASE_EXIT_STATE_UNDETERMINED`, 1
  `W_PHASE_PRODUCES_OWNER_IMPLICIT`), none added; `tests/wingfoil-feedback.test.ts` 6 of 6.
  F-055's two cases reproduced in a scratch project with WingFoil 0.3.2 alone, as the note shows.
  Workarounds (`wingfoil-cli` rule 4): W-20, `apply`'s early completion read as `workflow status`
  noise until the plan's close; W-21, a plan closed by `memory submit`, `workflow end` refusing it.
- 2026-12-03: independent build review (dl-017, `050a7c2e`), the red run re-run on a worktree at
  `06279343` and F-055's two cases re-run in a fresh scratch project: approve after amendments;
  no blocker, no major; three minor (`kanban-delivery` › `red` without R2's exception for a pack
  task; the marker cut to the trailer in both `review`s and the template; `kanban-delivery` ›
  `design` reading as if the red steps were committed, and its `red` naming the `developer`) and
  four nits (`kanban-delivery` › `build`'s grammar; `engine-practice`'s intro naming dl-058 T8;
  the known-noise heading's date for the new row; W-18's F-038 as this repository's case, in its
  Note), all applied in the commit that records this note. No re-review: wording, no behaviour,
  test or Acceptance command changed (`engine-practice` rule 6).
- 2026-12-03: dl-039's checks on the frozen commit `f9b82b05`. Local, Node.js 22.21.0 and npm
  11.6.2, from a clean worktree after `npm ci` and `npm run build`: `npm run validate:publication`
  exit 0 (32 runs, 0 failed), the golden tree in publication mode exit 0 (26 runs, 0 failed),
  `workflow list` exit 0 (11 warnings, the known noise), `check:composition` exit 0, the tests
  1634 of 1634 passing, the tree clean after. Branch CI 47088919472 `success`: `validate (22.12.0,
  1)` 20 min 20 s, `(22.12.0, 2)` 4 min 52 s, `(22.21.0, 1)` 13 min 25 s, `(22.21.0, 2)` 6 min
  53 s, none over 25 minutes. This note is documentation-only and needs no new run.
- 2026-12-03: `main` pushed by the approver at `913d908d` (the merge `3c913ecc` and the plan's
  close notes); CI 47123806006 `success`: `validate (22.12.0, 1)` 13 min 3 s, `(22.12.0, 2)` 5 min
  27 s, `(22.21.0, 1)` 20 min 46 s, `(22.21.0, 2)` 4 min 47 s, none over 25 minutes; Pages
  47123805847 `success`. Criterion 9 met: `approved → done` follows.
