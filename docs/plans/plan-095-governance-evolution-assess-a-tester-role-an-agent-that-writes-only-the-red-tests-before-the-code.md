---
id: plan-095-governance-evolution-assess-a-tester-role-an-agent-that-writes-only-the-red-tests-before-the-code
type: plan
title: "governance-evolution assess: a tester role, an agent that writes only the red tests, before the code"
status: active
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
  bound to `determinism` only); the published packs bind no built-in directive (bug-010, the
  matrix missing the built-in files, fixed by task-075).
- **The red step.** No workflow of this repository or of its packs holds a red step as a phase of
  its own, and none gives it to `qa`:
  - `tooling-delivery` 6: `design` lists the red steps; `build` (`developer`) writes the tests
    first, the notes recording each red run, then the code; `review` checks red first (dl-018);
  - `kanban-delivery` 8: pack content (`build` by `pack-author`), its text naming no red step;
    yet a pack task that changes `tests/` runs red first under dl-018, by the `developer`
    (task-049: one red run before its compositions existed; task-068: "Red first (dl-018), one
    commit, the tests only");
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
   run, advanced by the engine's verbs, never by hand (checked on a scratch clone on 0.3.2 by
   this plan's re-review):
   - `workflow finalize` records `assess`, once this plan is `active`;
   - dl-058 is added bound to the run (`memory add --type decision-log --workflow <this plan's
     id> --step governance-evolution.propose`), its `created` evidence completing `propose` once
     it is `in-discussion`;
   - the approver's `memory approve` (`in-discussion → ready`) completes `approve`;
   - `apply` has no action, and its `produces` (`.wingfoil/`, `AGENTS.md`) exist already: the
     engine reads it complete at `approve`, the run "complete" while `apply`'s task runs, and
     `workflow finalize` then refuses ("no next step"); `workflow status`'s entry is known noise
     until the close (point 3);
   - this repository's `plan` has no `waiting` state, so `workflow end` refuses to close it;
     `memory submit` (`active → done`) closes this plan and the run, as plan-094's did.
   `engine-practice` rule 2's "one stage per plan" and `memory.yaml`'s comment on `plan` ("never
   advanced: a later phase gets its own plan", plan-081) read as one run per plan: `apply` runs
   its tasks "under this run's plan" (the workflow's own text), rule 1 asks one run per
   decision-log, and an engine run is one plan from its start to its close; dl-058 records that
   reading for the approver to rule (point 2, Q8). *Alternative:* (b) as plan-093 and plan-094,
   this plan up to the ruling and `apply` in a plan of its own: two plans for one decision-log,
   against rule 1's one run per decision-log, the second read by `workflow status` as no run.
2. **One decision-log, dl-058,** through `propose` (its body committed before `submit`), reviewed
   and amended while `in-discussion`. Its questions, with the proposal recommended for it to
   write:
   - **Q1, the role here.** `tester` in `dna.yaml` `team.roles` ("Writes and commits only the
     failing tests of the red-first criteria, before the code; no approval authority"); the
     agent's `executes_as` adds it; in `roles.yaml` bound to `testing`, `determinism` and
     `definition-of-workflow`, not `kanban` (the `developer` moves the task, the `tester` moves
     nothing); recorded additions in `composition.yaml` citing dl-058.
   - **Q2, whose red step moves.** The request's "taken from `qa`" read as "taken from the role
     that holds it": here the `developer`'s, in `tooling-delivery` › `build` and, for a pack task
     that changes `tests/`, in `kanban-delivery` › `build` (Q5); `qa` keeps its release checks.
     *Alternative:* the role added and no step moved, as for a project with no red step.
   - **Q3, the `build` split.** Recommended: (a) a phase `red` (`tester`) between `design` and
     `build`, in `tooling-delivery` and, for a pack task that changes `tests/`, in
     `kanban-delivery` (Q5):
     - `design` lists the red steps (`kanban-delivery`'s `design` gains it) and commits the
       interfaces the tests need first: signatures and stubs in `src/` for a tooling task; for a
       pack task, the pack files or fixture layout the Design names;
     - `red` writes the failing tests the Design lists and commits them, each red run recorded in
       the task's notes (command, failing count), each commit marked: the subject `test(<scope>):
       … red (task-<nnn>)` and a `Role: tester` trailer;
     - the `tester` runs as a separate agent invocation, as reviewers do, given the task, its
       Design and the paths of Q4, not the `developer`'s working context;
     - `build` (`developer`; `pack-author` in `kanban-delivery`) makes the tests pass and changes
       a red test only by a recorded finding; `review` checks each red commit's marker and paths
       (Q4);
     - a content-only task records "no red step" (dl-018's exception).
     Both loops are hand-run (`engine-practice` rules 1 and 3): the new phase needs no state and
     no `memory submit`, the task staying `in-progress` from `design` to `build`; `version` 6 → 7
     and 8 → 9. *Alternatives:* (b) one `build`, its red sub-step given to `tester` in the
     description only, by the same agent in the same context; (c) no change, the role only named.
   - **Q4, the limits here.** Writes: `tests/`, its fixtures only as input the tests read, never
     the files the task delivers, and the task's own file under `docs/memory/task/` (its
     Execution Notes); everything else read-only. Reads: `src/` readable,
     the tests being written against the interfaces `design` commits there (the request's
     project choice); `dist/` built and executed (`npm run build`, the test command) but its
     files never opened or read; the agent runner's scripts (its hooks and configuration
     directory): none here today, read-denied when one is added. Held by Q3's separate
     invocation and by `review`'s check. *Alternative:* the marker and path check scripted, a
     tooling task red first, run in `review` and in the CI.
   - **Q5, `kanban-delivery`.** Recommended: (a) the red step of a pack task that changes
     `tests/` goes to `tester` too, `kanban-delivery` taking the same `red` phase, which a task
     changing no test records as "no red step"; the two loops keep the same phases, their header
     comments ("same phases", "differ only in roles and descriptions") and W-13 unchanged.
     *Alternative:* (b) the pack task's red step left with the `developer`, `red` being
     `tooling-delivery`'s own phase, both headers and W-13's mitigation amended to say so.
   - **Q6, the packs.** Recommended: `tester` added to the catalogue in `software`'s next minor:
     its DNA fragment, its description holding the common core, "the red step" read as in Q2
     (the role that holds it, `software`'s `qa` holding none), the read deny on the
     implementation left to the project; bound to `determinism` in `software`'s `roles`
     fragment, `testing` left to the project as for `developer` (the packs binding no built-in);
     no workflow step moved (no pack workflow has a red step of its own); `methodology/kanban`
     and `methodology/scrum` unchanged; through `software`'s pack cycle, a register row with that
     trigger. *Alternative:* `software` ships its own `testing` directive and binds it, a larger
     change of that pack.
   - **Q7, the register.** The row on `tester` closed by dl-058's application; Q6's row added.
   - **Q8, the run.** Point 1's reading of `engine-practice` rule 2 and of `memory.yaml`'s
     comment on `plan`, ruled with dl-058 and written into both at `apply` (`engine-practice`
     1.1): `apply`'s early completion in rule 9's known noise, the close by `memory submit`
     (`workflow end` refusing a plan with no `waiting` state) in rule 1, both in a feedback note
     for WingFoil (the next free number).
3. **The application** (`apply`), after the ruling. Recommended: one tooling task through
   `tooling-delivery` 6 (its red step: the role added to `dna.yaml` and `roles.yaml` first, so
   `tests/composition-record.test.ts` and `check:composition` fail until `composition.yaml`
   records it): `dna.yaml` (`dna add team.roles`, and `dna add` for the agent's `executes_as`),
   `roles.yaml`, `composition.yaml`, `tooling-delivery` 7 and `kanban-delivery` 9 (Q3, Q5),
   `engine-practice` 1.1 and `memory.yaml`'s comment (Q8), the feedback note (Q8), W-13 only
   under Q5's alternative; `AGENTS.md` unchanged (its generated region lists no roles);
   `check:composition` and `workflow list` exit 0, `workflow status` read against
   `engine-practice`'s known noise; the first tooling task after it is the first to run `red`.
4. **The checks** (dl-039): the task's on its frozen commit; for this plan, its review before
   each gate and at its close.

## The approver's rulings

Given by the approver on 2026-12-03, in chat, on the outline as reviewed and re-reviewed
(`f7fc3700`): "come raccomandi". Points 1 … 4 stand as recommended:
1. **Point 1:** one plan for the whole `governance-evolution` run, advanced by the engine's verbs
   (alternative (a)), its close by `memory submit`; the reading of `engine-practice` rule 2 left to
   dl-058's Q8.
2. **Point 2:** one decision-log, dl-058, its questions Q1 … Q8 proposed as recommended: Q3 (a),
   the phase `red`; Q5 (a), `kanban-delivery` taking it too; Q6 in `software`'s next minor.
3. **Points 3 and 4:** one tooling task at `apply`, red first; the checks as listed.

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
4. **`apply`:** point 3's task, as ruled (the engine reading `apply` complete since `approve`,
   point 1).
5. **Close:** the task `done`; the register's rows; the close review; `memory submit` (this plan
   `active → done`, the run closed); the next plan named (dl-049's).

## Handoff

- **claude (facilitator of `assess`, `propose` and `apply`):** steps 1, 2, 4 and 5; never `memory
  approve` or `memory reject`. No pull request.
- **Reviewers (subagents):** this plan; dl-058; the task; the close. Each record: verdict, count
  per severity, what was applied, or not and why (dl-017 R3, `engine-practice` rule 5).
- **The approver:** rules the outline (point 1's choice, Q1 … Q8's recommendations); rules dl-058
  (`approve`); pushes `main`.
- **Done when:** dl-058 is ruled and applied, the register's rows as ruled, this plan `done`, the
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
- 2026-12-03: re-review (dl-017, `a6764a3b`), the run simulated on a scratch clone on 0.3.2:
  request changes; one blocker (the close half: `apply` complete at `approve` on its existing
  `produces`, `workflow finalize` refusing it; `workflow end` refusing a plan with no `waiting`
  state; now `memory submit` at the close, the early completion known noise, (b)'s cost
  restated), one major (pack tasks do run red first, task-049 and task-068: now Q5 a choice,
  `kanban-delivery` taking `red` recommended), two minor (bug-010 fixed by task-075, now the
  packs binding no built-in; `memory.yaml`'s comment on `plan`, now in point 1 and Q8) and one
  nit (`propose` complete once `in-discussion`), all applied in the commit that records this
  note. WingFoil friction: the two engine behaviours go to a feedback note at `apply` (Q8). A
  second re-review follows (decisions changed).
- 2026-12-03: second re-review (dl-017, `3e75fd38`), the run simulated again on a scratch clone:
  approve after amendments; no blocker, one major (Q3 and Q4 written for tooling tasks only, now
  `kanban-delivery`'s `design` listing the red steps, a pack task's interface its pack files or
  fixture layout, `build` by `pack-author` there, and fixtures written only as the tests' input),
  two minor (Q2 naming `kanban-delivery` › `build`; Q8's `workflow end` refusal in rule 1, not
  rule 9) and one nit (two wraps), all applied in the commit that records this note. No further
  re-review: the amendments make Q2 … Q5 and Q8 say for pack tasks what the reviewed decisions
  already chose, and move a sentence between two rules; no decision changes.
- 2026-12-03: dl-058 added bound to this run (`dec70ee6`), its body committed (`e993e2d0`),
  submitted (`eee7df11`), reviewed and re-reviewed (its Execution Notes); approved by the approver
  (`ab5285a8`). `workflow status` then reads every phase complete, `apply` included, its task not
  started (point 1, the known behaviour dl-058 T8 lists); `apply`'s task comes next.
- 2026-12-03: `main`'s runs read: on `25728995` (this plan's `submit` and `assess`) CI 47080181361
  `cancelled` by the next push (concurrency), Pages 47080181285 `success`; on `ab5285a8` (dl-058's
  approval) CI 47082516874 `success`, `validate (22.12.0, 1)` 13 min 25 s, `(22.12.0, 2)` 4 min
  33 s, `(22.21.0, 1)` 13 min 15 s, `(22.21.0, 2)` 4 min 25 s; on `0ac2e67e` (task-118's backlog)
  CI 47086155320 `success`, `(22.12.0, 1)` 13 min 35 s, `(22.12.0, 2)` 5 min 29 s, `(22.21.0, 1)`
  16 min 36 s, `(22.21.0, 2)` 6 min 34 s; none over 25 minutes; Pages 47082517018 and
  47086155466 `success`.
- 2026-12-03, close: task-118 (`apply`) added (`70941222`), its body reviewed and re-reviewed,
  accepted into the backlog with criterion 6's departure (W-18 restated, W-20, W-21; `0ac2e67e`),
  built red first on `task/task-118-tester`, its build reviewed, dl-039's checks green on
  `f9b82b05`, approved on SA-1 (`7646213d`) and merged into `main` with `--no-ff` on the
  approver's OK (`3c913ecc`), `check:composition`, `workflow list`, `lint` and `check:texts` exit 0
  on it. The register: the `tester` row closed by this plan; a row for dl-058 T6 (`tester` in
  `software`'s next minor, owner the approver). `workflow status`: this run listed complete since
  `approve` (W-20, the known noise), closed by this plan's `memory submit` (W-21). Next plan:
  dl-049's `rule`, then `vision` and `hand-off` under `pack-ingest`; its first tooling or pack
  task with tests is the first to run `red`. `main` pushed by the approver; its CI read by the
  next plan.
- 2026-12-03: the close review (dl-017, `a29026b9`), the CI runs and their durations re-read:
  approve after amendments; no blocker, no major; two minor (dl-058 without a note of its actions
  applied, now written; task-118's `approved → done` before `main`'s push and CI, against its
  criterion 9 and `tooling-delivery` › `deliver`: now `main` pushed by the approver first, its CI
  read and recorded, then `done`) and two nits (the Pages run ids; task-118's worktree removed),
  all applied in the commit that records this note. No re-review: notes and the order of the close.
- 2026-12-03: `main` pushed by the approver at `913d908d`; CI 47123806006 `success`, `validate
  (22.12.0, 1)` 13 min 3 s, `(22.12.0, 2)` 5 min 27 s, `(22.21.0, 1)` 20 min 46 s, `(22.21.0, 2)`
  4 min 47 s, none over 25 minutes; Pages 47123805847 `success`. Recorded in task-118's notes;
  task-118 `approved → done`, then this plan `active → done` by `memory submit` (W-21).
