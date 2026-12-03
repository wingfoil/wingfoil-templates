---
id: plan-095-governance-evolution-assess-a-tester-role-an-agent-that-writes-only-the-red-tests-before-the-code
type: plan
title: "governance-evolution assess: a tester role, an agent that writes only the red tests, before the code"
status: draft
workflow: "governance-evolution"
phase: "assess"
tags: ["governance","tester","roles"]
---

## Context

The register's row on a `tester` role, asked by the approver on 2026-12-02 (plan-094 › Execution
Notes), its trigger "a decision-log after plan-094's close, before the next plan's work". The
approver ruled on 2026-12-02, for every project of the approver's that runs agents, a common role
`tester`: an agent with no approval authority that writes and commits only the failing tests of
the red-first criteria, before the code. Each project adopts it through its own governance; here
that is a decision-log, which this plan prepares. `main` at `dd975cf9` (plan-094's
`active → done`), pushed by the approver; its CI read below (Execution Notes).

**The request, as given.** The common core, required everywhere: the name; the red step taken
from `qa`; no approval authority; writes limited to tests and docs, so the sources stay read-only;
no read of build output (`dist/`) or of the agent runner's own scripts. A project choice: the read
deny on the implementation (`src/` and the like), recommended where the interfaces live apart from
the implementation, not required where the red tests are written against interfaces the design
commits in the source tree. In the packs: the role in the catalogue with this core, the read deny
on the implementation left to the project; where a pack's workflow has a red step, that step goes
to `tester`; a project with no red step adds the role so that the name is ready, and moves
nothing. Where a workflow holds the red tests and the code in one phase, splitting it is this
repository's call, settled in the decision-log.

**The host.** A change of this repository's roles and `.wingfoil/` is a governance change, so it
runs through `base`'s `governance-evolution` (`engine-practice` rule 1, dl-055 Q3): `assess` (this
plan), `propose` (the decision-log), `approve` (the approver), `apply`. It is this repository's
first run on WingFoil's engine after the adoption (dl-056 E3), before dl-049's plan, which
plan-094 point 10 named as the first. `workflow start governance-evolution` leaves the plan's
`workflow` and `phase` empty on 0.3.2 (its `--dry-run` read on `dd975cf9`, F-038), so this plan was
added with `memory add` and those fields edited by hand (`engine-practice` rule 1).

**The inventory** (read on `dd975cf9`):
- **Roles.** `dna.yaml` `team.roles` holds nine roles; `qa` reads "Checks a release before it is
  published and rehearses its publication" and has no red step here. The agent `executes_as`
  `developer` and `qa`, among others, with `approval_authority: false`. No pack composes a
  `tester`: the role would be a recorded addition in `composition.yaml`, as `pack-author` is.
- **The `testing` directive.** WingFoil's built-in ("Applies to developers and QA": test first,
  red-first or characterization per criterion), bound to `developer` in `roles.yaml` by a
  `composition.yaml` addition (dl-055); no pack ships or binds it (`software`'s `developer` is
  bound to `determinism` only), and a pack binding a built-in meets bug-010.
- **The red step.** No workflow of this repository or of its packs holds a red step of its own,
  and none gives it to `qa`:
  - `tooling-delivery` 6: `design` lists the red steps; `build` (`developer`) writes the tests
    first, the notes recording each red run, then the code; `review` checks red first (dl-018);
  - `kanban-delivery` 8: pack content (`build` by `pack-author`); a pack task's changes under
    `tests/` (task-049, task-068) are fixtures and characterization of the pack's output, no red
    step;
  - `methodology/kanban`'s `work-item` and `methodology/scrum`'s `backlog-item`: `build` by
    `developer`, "the work"; `software`'s `qa` phases are release checks (`release-submit` ›
    `pre-release-checks`, `release-publishing`).
  So here and in the packs the red step is the `developer`'s, inside `build`, not `qa`'s.
- **Tests and interfaces.** A tooling task's red tests run against an interface or a stub
  committed in `src/` (task-114's tests against a stub, task-116's against `src/feedback-note.ts`);
  the build compiles `tests/` with `src/` into `dist/`, and a red run executes `dist/` (task-116:
  `node --test dist/tests/feedback-note.test.js`).
- **Identity.** Every commit carries the approver's git identity and the agent is credited by one
  `Co-Authored-By` (`engine-practice` rule 7), whichever role it executes as: nothing tells a
  `tester`'s commit from a `developer`'s unless the commit says so. Reviewers already run as
  separate agent invocations (dl-017).
- **Enforcement.** This repository has no agent runner configuration (no `role_scope` or read
  deny): the agent works in the approver's own tool. The write and read limits would hold by the
  role's rules and the reviewer's check of the red commit, unless a script checks them.
- **The packs.** `software`'s DNA fragment defines `developer` and `qa`; the role in the catalogue
  is a change of a pack, through that pack's cycle and a pack-release.

**No wave opens here** (dl-020): no tech-spec is built on.

## Proposed outline (ruled by the approver before `submit`)

Each point with a recommendation.

1. **The run, on the engine.** Recommended: (a) this plan carries the whole `governance-evolution`
   run, advanced by the engine's verbs, never by hand: `workflow finalize` records `assess` once
   this plan is `active`; dl-058 is added bound to the run (`memory add --type decision-log
   --workflow <this plan's id> --step governance-evolution.propose`), its `created` evidence
   completing `propose`; the approver's `memory approve` completes `approve`; `workflow finalize`
   records `apply` once its task is done; `workflow end` closes the run and moves this plan to
   `done`. `engine-practice` rule 2's "one stage per plan" read as one run: `apply` runs its
   tasks "under this run's plan" (the workflow's own text), rule 1 asks one run per
   decision-log, and an engine run is one plan from its start to `workflow end`; dl-058 records
   that reading for the approver to rule (point 2, Q8). *Alternative:* (b) as plan-093 and
   plan-094, this plan up to the ruling and `apply` in a plan of its own: a second plan cannot
   start a run at `apply` on 0.3.2, so this run's `apply` would stay open, or the second plan be
   hand-run.
2. **One decision-log, dl-058,** through `propose` (its body committed before `submit`), reviewed
   and amended while `in-discussion`. Its questions, with the proposal recommended for it to
   write:
   - **Q1, the role here.** `tester` in `dna.yaml` `team.roles` ("Writes and commits only the
     failing tests of the red-first criteria, before the code; no approval authority"); the
     agent's `executes_as` adds it; in `roles.yaml` bound to `testing`, `determinism` and
     `definition-of-workflow`, not `kanban` (the `developer` moves the task, the `tester` moves
     nothing); recorded additions in `composition.yaml` citing dl-058.
   - **Q2, whose red step moves.** The request's "taken from `qa`" read as "taken from the role
     that holds it": here the `developer`'s, in `tooling-delivery` › `build`; `qa` keeps its
     release checks. *Alternative:* the role added and no step moved, as for a project with no
     red step.
   - **Q3, `tooling-delivery`'s `build` split.** Recommended: (a) a phase `red` (`tester`) between
     `design` and `build`:
     - `design` (`developer`) commits the interfaces the tests need (signatures, stubs) first;
     - `red` writes the failing tests the Design lists and commits them, each red run recorded in
       the task's notes (command, failing count), each commit marked: the subject `test(<scope>):
       … red (task-<nnn>)` and a `Role: tester` trailer;
     - the `tester` runs as a separate agent invocation, as reviewers do, given the task, its
       Design and the paths of Q4, not the `developer`'s working context;
     - `build` (`developer`) makes the tests pass and changes a red test only by a recorded
       finding; `review` checks each red commit's marker and paths (Q4);
     - a content-only task records "no red step" (dl-018's exception).
     `tooling-delivery` is hand-run (`engine-practice` rules 1 and 3): the new phase needs no
     state and no `memory submit`, the task staying `in-progress` from `design` to `build`;
     `version` 6 → 7. *Alternatives:* (b) one `build`, its red sub-step given to `tester` in the
     description only, by the same agent in the same context; (c) no change, the role only named.
   - **Q4, the limits here.** Writes: `tests/` (fixtures included) and the task's own file under
     `docs/memory/task/` (its Execution Notes); everything else read-only. Reads: `src/` readable,
     the tests being written against the interfaces `design` commits there (the request's
     project choice); `dist/` built and executed (`npm run build`, the test command) but its
     files never opened or read; the agent runner's scripts (its hooks and configuration
     directory): none here today, read-denied when one is added. Held by Q3's separate
     invocation and by `review`'s check. *Alternative:* the marker and path check scripted, a
     tooling task red first, run in `review` and in the CI.
   - **Q5, `kanban-delivery` and the two loops.** No red step in a pack task (its `tests/` changes
     are fixtures and characterization), nothing moves; the header comments of
     `tooling-delivery.yaml` ("same phases", "differ only in roles and descriptions") and
     `kanban-delivery.yaml`, and W-13's mitigation, amended to name `red` as
     `tooling-delivery`'s own phase.
   - **Q6, the packs.** Recommended: `tester` added to the catalogue in `software`'s next minor:
     its DNA fragment, its description holding the common core, "the red step" read as in Q2
     (the role that holds it, `software`'s `qa` holding none), the read deny on the
     implementation left to the project; bound to `determinism` in `software`'s `roles`
     fragment, `testing` left to the project as for `developer` (bug-010); no workflow step moved
     (no pack workflow has a red step of its own); `methodology/kanban` and `methodology/scrum`
     unchanged; through `software`'s pack cycle, a register row with that trigger.
     *Alternative:* `software` ships its own `testing` directive and binds it, a larger change of
     that pack.
   - **Q7, the register.** The row on `tester` closed by dl-058's application; Q6's row added.
   - **Q8, the run.** Point 1's reading of `engine-practice` rule 2, ruled with dl-058 and
     written into rule 2 (`engine-practice` 1.1) at `apply`.
3. **The application** (`apply`), after the ruling. Recommended: one tooling task through
   `tooling-delivery` 6 (its red step: the role added to `dna.yaml` and `roles.yaml` first, so
   `tests/composition-record.test.ts` and `check:composition` fail until `composition.yaml`
   records it): `dna.yaml` (`dna add team.roles`, and `dna add` for the agent's `executes_as`),
   `roles.yaml`, `composition.yaml`, `tooling-delivery` 7 and `kanban-delivery` 9 (Q3, Q5),
   `engine-practice` 1.1 (Q8), `docs/wingfoil-known-behaviours.md` (W-13); `AGENTS.md` unchanged
   (its generated region lists no roles); `check:composition` and `workflow list` exit 0, `workflow
   status` read against `engine-practice`'s known noise; the first tooling task after it is the
   first to run `red`.
4. **The checks** (dl-039): the task's on its frozen commit; for this plan, its review before
   each gate and at its close.

## The approver's rulings

<!-- Recorded when the approver rules the outline. -->

## Steps

On `main`. Before every commit, the privacy check (`repository-practice` rule 2) and `npm run
check:texts`; after every commit under `.wingfoil/`, `docs/memory/` or `docs/plans/`, `npm run -s
wingfoil -- workflow list` and `npm run lint` exit 0. Files staged by name.

1. **`assess`, this plan:** an independent review (dl-017), amended, the outline ruled by the
   approver, then submitted (`draft → active`) and `assess` recorded with `workflow finalize`;
   `main` pushed by the approver.
2. **`propose`:** dl-058 added bound to this run (point 1), its body committed, submitted
   (`draft → in-discussion`), reviewed and amended.
3. **`approve`:** the approver given the `memory approve` command (with `cd`, `--reason` and the
   full id) or `memory reject`; a reject goes back to `propose`.
4. **`apply`:** point 3's task, as ruled; then `workflow finalize` for `apply`.
5. **Close:** the task `done`; the register's rows; the close review; `workflow end` (this plan
   `done`); the next plan named (dl-049's).

## Handoff

- **claude (facilitator of `assess`, `propose` and `apply`):** steps 1, 2, 4 and 5; never `memory
  approve` or `memory reject`. No pull request.
- **Reviewers (subagents):** this plan; dl-058; the task; the close. Each record: verdict, count
  per severity, what was applied, or not and why (dl-017 R3, `engine-practice` rule 5).
- **The approver:** rules the outline (point 1's choice, Q1 … Q8's recommendations); rules dl-058
  (`approve`); pushes `main`.
- **Done when:** dl-058 is ruled and applied, the register's rows as ruled, the run ended, the
  next plan named.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-03: `main`'s runs on `dd975cf9` (plan-094's `active → done`) read: CI 47071956786
  `success`, `validate (22.12.0, 1)` 13 min 35 s, `(22.12.0, 2)` 4 min 26 s, `(22.21.0, 1)` 20 min
  4 s, `(22.21.0, 2)` 4 min 36 s, none over 25 minutes; Pages 47071956906 `success`.
- 2026-12-03: added with `memory add` (`295220c3`), `workflow` and `phase` written by hand
  (`engine-practice` rule 1, F-038).
- 2026-12-03: independent review of this plan (dl-017, `068d666f`): request changes; one blocker
  (the run's phases moved by hand, now the engine's verbs: `workflow finalize`, the bound `memory
  add`, `memory approve`, `workflow end`), four major (Q6's `testing` not `software`'s, now bound
  in the project and bug-010 named; Q3's red commits indistinguishable, now a marker and a
  separate invocation; Q4's `dist/`, now built and executed but not read; Q5's quote, now the two
  workflows' headers), seven minor (the pack tasks' `tests/` changes; point 1's reasons and Q8;
  Q4's write scope; `tooling-delivery` hand-run; `dna add`; the task's red step; Q6's "from
  `qa`") and three nits (`kanban` not bound; the runner's scripts defined; `AGENTS.md`
  unchanged), all applied in the commit that records this note. A re-review follows (decisions
  changed).
