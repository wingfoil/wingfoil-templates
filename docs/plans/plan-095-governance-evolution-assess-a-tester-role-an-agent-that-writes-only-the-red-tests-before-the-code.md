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
  red-first or characterization per criterion), bound to `developer` in `roles.yaml`.
- **The red step.** No workflow of this repository or of its packs holds a red step of its own,
  and none gives it to `qa`:
  - `tooling-delivery` 6: `design` lists the red steps; `build` (`developer`) writes the tests
    first, the notes recording each red run, then the code; `review` checks red first (dl-018);
  - `kanban-delivery` 8: pack content, no red step (`build` by `pack-author`);
  - `methodology/kanban`'s `work-item` and `methodology/scrum`'s `backlog-item`: `build` by
    `developer`, "the work"; `software`'s `qa` phases are release checks (`release-submit` ›
    `pre-release-checks`, `release-publishing`).
  So here and in the packs the red step is the `developer`'s, inside `build`, not `qa`'s.
- **Tests and interfaces.** A tooling task's red tests run against an interface or a stub
  committed in `src/` (task-114's tests against a stub, task-116's against `src/feedback-note.ts`);
  the build compiles `tests/` with `src/` into `dist/`.
- **Enforcement.** This repository has no agent runner configuration (no `role_scope` or read
  deny): the agent works in the approver's own tool. The write and read limits would hold by the
  role's rules and the reviewer's check of the red commit, unless a script checks them.
- **The packs.** `software`'s DNA fragment defines `developer` and `qa`; the role in the catalogue
  is a change of a pack, through that pack's cycle and a pack-release.

**No wave opens here** (dl-020): no tech-spec is built on.

## Proposed outline (ruled by the approver before `submit`)

Each point with a recommendation.

1. **The run.** Recommended: (a) this plan carries the whole `governance-evolution` run, its
   `phase` moved as each phase completes (`assess` → `propose` → `approve` → `apply`), `apply`'s
   tasks hosted by it; `engine-practice` rule 2's "one stage" read as the run's one governance
   change. *Alternative:* (b) as plan-093 and plan-094, this plan up to the ruling, `apply` in a
   plan of its own (`workflow status` then reads two runs for one change).
2. **One decision-log, dl-058,** through `propose` (`memory add --type decision-log`, its body
   committed before `submit`), reviewed and amended while `in-discussion`. Its questions, with the
   proposal recommended for it to write:
   - **Q1, the role here.** `tester` in `dna.yaml` `team.roles` ("Writes and commits only the
     failing tests of the red-first criteria, before the code; no approval authority"); the
     agent's `executes_as` adds it; in `roles.yaml` bound to `testing`, `determinism` and
     `definition-of-workflow`; recorded additions in `composition.yaml` citing dl-058.
   - **Q2, whose red step moves.** The request's "taken from `qa`" read as "taken from the role
     that holds it": here the `developer`'s, in `tooling-delivery` › `build`; `qa` keeps its
     release checks. *Alternative:* the role added and no step moved, as for a project with no
     red step.
   - **Q3, `tooling-delivery`'s `build` split.** Recommended: (a) a phase `red` (`tester`) between
     `design` and `build`: the failing tests the Design lists, committed, each red run recorded
     (command, failing count); the interfaces the tests need (signatures, stubs) committed by the
     `developer` in `design` first; `build` (`developer`) makes them pass and changes a red test
     only by a recorded finding; `review` checks the red commits are the `tester`'s and touch only
     the paths of Q4; a content-only task records "no red step" (dl-018's exception). `version`
     6 → 7. *Alternatives:* (b) one `build`, its red sub-step given to `tester` in the description
     only (the engine cannot tell the two apart); (c) no change, the role only named.
   - **Q4, the limits here.** Writes: `tests/` (fixtures included) and `docs/` (the task's notes);
     `src/`, `scripts/`, `.wingfoil/`, `packs/` and the configuration read-only. Reads: no
     `dist/`; `src/` readable, the tests being written against the interfaces `design` commits
     there (the request's project choice); the agent runner's scripts: none here. Held by the
     role's rules and by `review`'s check of each red commit's paths. *Alternative:* the path
     check scripted, a tooling task red first, run in `review` and in the CI.
   - **Q5, `kanban-delivery` and the packs' loops.** No red step, nothing moves; W-13's "the two
     loops differ only in roles and descriptions" amended to name `red` as `tooling-delivery`'s
     own phase.
   - **Q6, the packs.** Recommended: `tester` added to the catalogue in `software`'s next minor
     (its DNA fragment, with the common core in its description and the read deny on the
     implementation left to the project; `roles` bound to `testing`), no workflow step moved (no
     pack workflow has a red step of its own); `methodology/kanban` and `methodology/scrum`
     unchanged; through `software`'s pack cycle, a register row with that trigger. *Alternative:*
     in `base`, for every project, `testing` being `software`'s.
   - **Q7, the register.** The row on `tester` closed by dl-058's application; Q6's row added.
3. **The application** (`apply`), after the ruling. Recommended: one tooling task through
   `tooling-delivery` (red first, as it is today: its tests are `tests/composition-record.test.ts`
   and the loop's own checks): `dna.yaml` (the role and the agent's `executes_as`, by `dna
   update` where it covers them), `roles.yaml`, `composition.yaml`, `tooling-delivery` 7,
   `docs/wingfoil-known-behaviours.md` (W-13), `check:composition` and `workflow list` exit 0;
   the first task after it is the first to run `red`.
4. **The checks** (dl-039): the task's on its frozen commit; for this plan, its review before
   each gate and at its close.

## The approver's rulings

<!-- Recorded when the approver rules the outline. -->

## Steps

On `main`. Before every commit, the privacy check (`repository-practice` rule 2) and `npm run
check:texts`; after every commit under `.wingfoil/`, `docs/memory/` or `docs/plans/`, `npm run -s
wingfoil -- workflow list` and `npm run lint` exit 0. Files staged by name.

1. **`assess`, this plan:** an independent review (dl-017), amended, the outline ruled by the
   approver, then submitted (`draft → active`), `main` pushed by the approver.
2. **`propose`:** dl-058 added and its body committed, submitted (`draft → in-discussion`),
   reviewed and amended; `phase: propose`.
3. **`approve`:** the approver given the `memory approve` command (with `cd`, `--reason` and the
   full id) or `memory reject`; a reject goes back to `propose`.
4. **`apply`:** point 3's task, as ruled; `phase: apply`.
5. **Close:** the task `done`; the register's rows; `active → done`; the next plan named
   (dl-049's).

## Handoff

- **claude (facilitator of `assess`, `propose` and `apply`):** steps 1, 2, 4 and 5; never `memory
  approve` or `memory reject`. No pull request.
- **Reviewers (subagents):** this plan; dl-058; the task; the close. Each record: verdict, count
  per severity, what was applied, or not and why (dl-017 R3, `engine-practice` rule 5).
- **The approver:** rules the outline (point 1's choice, Q1 … Q7's recommendations); rules dl-058
  (`approve`); pushes `main`.
- **Done when:** dl-058 is ruled and applied, the register's rows as ruled, the next plan named.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-03: `main`'s runs on `dd975cf9` (plan-094's `active → done`) read: CI 47071956786
  `success`, `validate (22.12.0, 1)` 13 min 35 s, `(22.12.0, 2)` 4 min 26 s, `(22.21.0, 1)` 20 min
  4 s, `(22.21.0, 2)` 4 min 36 s, none over 25 minutes; Pages 47071956906 `success`.
- 2026-12-03: added with `memory add` (`295220c3`), `workflow` and `phase` written by hand
  (`engine-practice` rule 1, F-038).
