---
id: dl-058-a-tester-role-an-agent-that-writes-and-commits-only-the-red-tests-before-the-code
type: decision-log
title: "A tester role: an agent that writes and commits only the red tests, before the code"
status: in-discussion
tags: ["governance","tester","roles"]
---

## Context

Proposed under plan-095, `base`'s `governance-evolution` › `propose` (the approver's ruling of
2026-12-03 on plan-095's outline). The register's row asked by the approver on 2026-12-02: a
`tester` role common to the approver's projects. The approver ruled on 2026-12-02, for every
project of the approver's that runs agents, a common role `tester`: an agent with no approval
authority that writes and commits only the failing tests of the red-first criteria, before the
code; each project adopts it through its own governance.

**The common core** (required everywhere): the name; the red step taken from `qa`; no approval
authority; writes limited to tests and docs, the sources read-only; no read of build output
(`dist/`) or of the agent runner's own scripts. **A project's choice:** the read deny on the
implementation (`src/` and the like), recommended where the interfaces live apart from the
implementation, not required where the red tests are written against interfaces the design
commits in the source tree. **In the packs:** the role in the catalogue with the core, the read
deny on the implementation left to the project; a pack workflow's red step goes to `tester`; a
project with no red step adds the role and moves nothing. Splitting a workflow that holds the red
tests and the code in one phase is this repository's call.

**What this repository has** (plan-095 › Context, read on `dd975cf9`):
- **Roles.** Nine in `dna.yaml` `team.roles`; `qa` "Checks a release before it is published and
  rehearses its publication", with no red step. The agent `executes_as` `developer`, `qa` and
  five more, `approval_authority: false`. No pack composes a `tester`.
- **The `testing` directive.** WingFoil's built-in, bound to `developer` by a `composition.yaml`
  addition (dl-055); the published packs bind no built-in directive (bug-010, fixed by task-075).
- **The red step.** No workflow holds it as a phase of its own, and none gives it to `qa`:
  `tooling-delivery` 6 › `build` (`developer`) writes the tests first, then the code, `design`
  listing the red steps and `review` checking red first (dl-018); `kanban-delivery` 8 names none,
  yet a pack task that changes `tests/` runs red first by the `developer` (task-049, task-068);
  `methodology/kanban`'s `work-item` and `methodology/scrum`'s `backlog-item` keep it inside
  `build` (`developer`); `software`'s `qa` phases are release checks.
- **Tests and interfaces.** A tooling task's red tests run against an interface or a stub in
  `src/` (task-114, task-116); a red run executes the build's `dist/`.
- **Identity.** Every commit carries the approver's git identity and the agent one
  `Co-Authored-By`, whichever role it executes as (`engine-practice` rule 7); reviewers already
  run as separate agent invocations (dl-017). No agent runner configuration exists here.
- **The run.** `engine-practice` rule 2 ("one stage per plan") and `memory.yaml`'s comment on
  `plan` ("never advanced: a later phase gets its own plan", plan-081) predate the engine's runs.
  On 0.3.2, checked by plan-095's re-reviews on a scratch clone: `governance-evolution` › `apply`
  has no action and its `produces` exist, so the engine reads it complete at `approve`; `workflow
  end` refuses a plan with no `waiting` state, and `memory submit` (`active → done`) closes it.

## Options

**Q1, the role here:**
1. **`tester` in `dna.yaml` `team.roles`** ("Writes and commits only the failing tests of the
   red-first criteria, before the code; no approval authority"), in the agent's `executes_as`, and
   in `roles.yaml` bound to `testing`, `determinism` and `definition-of-workflow`, not `kanban`
   (the `developer` moves the task); recorded additions in `composition.yaml` citing this element.
2. The role named in `dna.yaml` only, bound to nothing until a pack composes it.

**Q2, whose red step moves:**
1. **The red step taken from the role that holds it** (the request's "from `qa`" read so): here
   the `developer`'s, in `tooling-delivery` › `build` and, for a pack task that changes `tests/`,
   in `kanban-delivery` › `build`; `qa` keeps its release checks.
2. The role added and no step moved, as for a project with no red step.

**Q3, the `build` split:**
1. **A phase `red` (`tester`) between `design` and `build`**, in `tooling-delivery` and, for a pack
   task that changes `tests/`, in `kanban-delivery` (Q5):
   - `design` lists the red steps (`kanban-delivery`'s `design` gains it) and commits the
     interfaces the tests need first: signatures and stubs in `src/` for a tooling task; for a
     pack task, the pack files or fixture layout the Design names;
   - `red` writes the failing tests the Design lists and commits them, each red run recorded in
     the task's notes (command, failing count), each commit marked: the subject `test(<scope>): …
     red (task-<nnn>)` and a `Role: tester` trailer;
   - the `tester` runs as a separate agent invocation, as reviewers do, given the task, its Design
     and the paths of Q4, not the `developer`'s working context;
   - `build` (`developer`; `pack-author` in `kanban-delivery`) makes the tests pass and changes a
     red test only by a recorded finding; `review` checks each red commit's marker and paths (Q4);
   - a content-only task, or a pack task changing no test, records "no red step" (dl-018's
     exception).
   Both loops are hand-run (`engine-practice` rules 1 and 3): the phase needs no state and no
   `memory submit`, the task staying `in-progress` from `design` to `build`.
2. One `build`, its red sub-step given to `tester` in the description only, by the same agent in
   the same context.
3. No change; the role only named.

**Q4, the limits here:**
1. **Writes:** `tests/`, its fixtures only as input the tests read, never the files the task
   delivers, and the task's own file under `docs/memory/task/` (its Execution Notes); everything
   else read-only. **Reads:** `src/` readable, the tests being written against the interfaces
   `design` commits there (the request's project choice); `dist/` built and executed (`npm run
   build`, the test command) but its files never opened or read; the agent runner's scripts (its
   hooks and configuration directory): none here today, read-denied when one is added. Held by
   Q3's separate invocation and `review`'s check.
2. As Option 1, the marker and the paths checked by a script (a tooling task, red first), run in
   `review` and in the CI.
3. As Option 1 with `src/` read-denied too, the interfaces moved apart from the implementation.

**Q5, `kanban-delivery`:**
1. **The pack task's red step goes to `tester` too**, `kanban-delivery` taking the same `red`
   phase; the two loops keep the same phases, their header comments ("same phases", "differ only
   in roles and descriptions") and W-13 unchanged.
2. The pack task's red step left with the `developer`, `red` being `tooling-delivery`'s own phase,
   both headers and W-13's mitigation amended to say so.

**Q6, the packs:**
1. **`tester` in `software`'s next minor:** its DNA fragment, the description holding the common
   core, "the red step" read as in Q2 (`software`'s `qa` holding none), the read deny on the
   implementation left to the project; bound to `determinism` in `software`'s `roles` fragment,
   `testing` left to the project as for `developer` (the packs binding no built-in); no workflow
   step moved (no pack workflow has a red step of its own); `methodology/kanban` and
   `methodology/scrum` unchanged; through `software`'s pack cycle.
2. `software` ships its own `testing` directive and binds it, a larger change of that pack.
3. `base` carries the role, for every project.

**Q7, the register:**
1. **The row on `tester` closed by this element's application**; a row for Q6, owner the approver,
   trigger `software`'s next minor.

**Q8, the run:**
1. **One `governance-evolution` run per plan**, advanced by the engine's verbs: `engine-practice`
   rule 2 reads "a plan covers one run of a workflow the engine runs, or one stage of a hand-run
   one", and `memory.yaml`'s comment on `plan` says the same; `apply`'s early completion is
   `workflow status` noise in rule 9's list until the plan's close; the close of a plan with no
   `waiting` state is `memory submit` (`workflow end` refusing it), in rule 1; both behaviours in
   a feedback note for WingFoil (the next free number).
2. Rule 2 kept as written: `apply` in a plan of its own, two plans for one decision-log, against
   rule 1's one run per decision-log, the second read by `workflow status` as no run.

## Decision

The points below are **proposed**; they become rulings when the approver approves this element.

- **T1 — Q1, Option 1.**
- **T2 — Q2, Option 1.**
- **T3 — Q3, Option 1.** `tooling-delivery` 6 → 7, `kanban-delivery` 8 → 9 (with T5).
- **T4 — Q4, Option 1.** The script of Option 2 is left to the first retrospective that finds a
  red commit outside its paths.
- **T5 — Q5, Option 1.**
- **T6 — Q6, Option 1.**
- **T7 — Q7, Option 1.**
- **T8 — Q8, Option 1.** `engine-practice` 1.0 → 1.1.
- **T9 — Applied after approval** by plan-095's `apply`, one tooling task through `tooling-delivery`
  6, red first (the role added to `dna.yaml` and `roles.yaml` first, so
  `tests/composition-record.test.ts` and `check:composition` fail until `composition.yaml` records
  it):
  - `dna.yaml` (`dna add team.roles`; `dna add` for the agent's `executes_as`), `roles.yaml`,
    `composition.yaml` (T1);
  - `tooling-delivery` 7 and `kanban-delivery` 9 (T3, T4, T5);
  - `engine-practice` 1.1 (rules 1, 2 and 9) and `memory.yaml`'s comment on `plan` (T8);
  - the feedback note (T8), opening `New note (task-<nnn>)`, the task that writes it;
  - the register (T7); `AGENTS.md` unchanged (its generated region lists no roles);
  - `check:composition` and `workflow list` exit 0, `workflow status` read against
    `engine-practice`'s known noise; the first task after it is the first to run `red`.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
