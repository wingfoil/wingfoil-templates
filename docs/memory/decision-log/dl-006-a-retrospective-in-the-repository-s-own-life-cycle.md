---
id: dl-006-a-retrospective-in-the-repository-s-own-life-cycle
type: decision-log
title: "A retrospective in the repository's own life cycle"
status: ready
tags: ["process","retrospective"]
---

## Context

This repository's `sw-life-cycle` has no retrospective. Its phases are inception, specification,
`pack-delivery` (`pack-cycle`, with `kanban-delivery` and `pack-release-cycle`) and sunset. The
other three governed repositories have one: WingFoil2 and UI close each `release-cycle` with
`retrospective`, and Benchmark closes its `release-cycle` with one.

Three reasons make the gap matter here more than elsewhere:
- **This repository meets WingFoil's friction first** (`wingfoil-feedback` directive). Its findings
  go to the feedback notes, which WingFoil reads at *its* retrospective and release planning
  (dl-001 D6). Nothing reads them for *this* repository's own process.
- **This repository adopts `base` first** (dl-003 D10), and `base` ships `retrospective`, included
  by the methodology's delivery at its own cadence (dl-003 D2, D4).
- **Kanban has no sprint end** (dl-005 G1: continuous flow). A retrospective needs an explicit
  cadence or it never happens.

The approver asked for this element on 2026-10-06 ("apri dl-006 per la retrospective"), after the
session that compared the phases of the four repositories.

## Options

1. **No retrospective of our own.** Rely on WingFoil's retrospective through the feedback notes.
   Rejected: those notes carry WingFoil's defects, not this repository's process friction.
2. **A phase of `pack-release-cycle`.** Rejected: it would run for every patch release.
3. **A phase of `pack-cycle` after `first-release`, plus a startable main for periodic runs.** Once
   per pack, when a whole charter-to-release cycle has just been lived, and periodically for the
   work between packs (pack releases, tooling, governance).
4. **Only a periodic main.** Simpler, but the end of a pack's first cycle, where most is learned,
   depends on someone remembering to start it.

## Decision

The approver asked for the element; the points below are *proposed* and become rulings when it is
approved.

- **R1 — Option 3.** A sub-workflow `retrospective`:
  - included by `pack-cycle` as a phase after `first-release` and before `activate`;
  - included by a new startable main, `retrospective-periodic`. A main cannot be included, and an
    included workflow must be `kind: sub`, so the periodic entry point is a thin main of its own.
- **R2 — Phases**, the same as WingFoil2's `retrospective` and the draft `base` one, so that adopting
  `base` (dl-003 D10) replaces this workflow without changing its shape:
  1. `explore` (facilitator): mine the Execution Notes of every element closed in the period — tasks,
     packs, pack-releases, bugs, decision-logs, plans — and the feedback notes added in it; build a
     friction inventory grouped by theme, each point citing its source.
  2. `additional-points` (approver): a checkpoint, no commit. The approver adds points to analyse.
  3. `capture` (facilitator): a decision-log with what to keep and what to change. A change of
     process is its own decision-log; a WingFoil defect is a feedback note, not a decision.
  4. `approve`: the approver rules the retrospective, so its actions are committed.
- **R3 — Cadence of the periodic run.** At least once between two WingFoil releases, before
  WingFoil's release planning, so that the WingFoil-side points it finds reach the feedback notes
  in time (dl-001 D6). Also after any `pack-deprecation`.
- **R4 — Where the inventory lives.** `docs/retrospectives/`, outside every Memory path, as in
  WingFoil2 (its approver ruling of 2026-10-05). The friction inventory is a phase output that an
  engine can test for existence.
- **R5 — Method.** The four phases follow the shape of Derby & Larsen's retrospective (gather data,
  generate insights, decide what to do), adapted to Execution Notes as the data. dl-007 records how a
  phase declares that.

Configuration changes this decision implies, applied after approval:
- a new `workflows/custom/retrospective.yaml` (sub) and `workflows/custom/retrospective-periodic.yaml`
  (main), both included by `workflows.yaml`;
- `pack-cycle`: a `retrospective` phase after `first-release`, `version: 1 → 2`;
- `sw-life-cycle`: its header comment names the periodic retrospective, `version: 1 → 2`.

## Execution Notes

- The configuration changes are a task of their own after approval; the `.wingfoil/` configuration
  commit `539e943` is not amended again, because commits now sit on top of it.
- When `base` is adopted (dl-003 D10), `base`'s `retrospective` replaces this one. Any difference
  found then is resolved in `base`, not here.
- 2026-10-15, plan-038: **R2** amended by dl-022: the retrospective's `capture` no longer makes a
  change of process its own decision-log; it lists the point, ruled by `governance-evolution` (dl-022
  S4), and until this repository adopts `base` (W9) by a decision-log under `decision-log-ingest`,
  applied by a dl actions plan. `retrospective.yaml` v3 applies it. The body stays as approved.
- 2026-10-22, plan-044: **R1**'s order (`retrospective` after `first-release`, before `activate`)
  deviated from for `base`, by the approver's ruling B: the pack was activated at its first tag,
  and the retrospective runs once for both foundation packs after `software`'s `first-release`, as
  their charters ran in one plan (plan-041). The body stays as approved.
- 2026-10-28, plan-052 (ruling 7): this repository adopts `base` at W10, not W9, with
  `methodology/kanban` (dl-003's Execution Note of the same date); until then `capture`'s points of
  governance are ruled as R2's note of 2026-10-15 says. `retrospective.yaml` v4 says W10. The body
  stays as approved.
- 2026-10-28, plan-052 (ruling 6): **R1**'s order deviated from again, for `software` and
  `methodology/scrum`: both charters activated at their first tag, and `pack-cycle`'s
  `retrospective` runs once for the three cycles (`base`, `software`, `methodology/scrum`) in its
  own plan after plan-052. The body stays as approved.
- 2026-10-29, plan-054: **R1** met for `base`, `software` and `methodology/scrum`: `pack-cycle`'s
  `retrospective` ran once for the three cycles, its inventory
  `docs/retrospectives/2026-10-28-periodic-friction-inventory.md` and its decision-log dl-028
  (approved 2026-10-29). **R3** met for the period 2026-10-12 … 2026-10-28: the same retrospective
  counts as the periodic one (scope `periodic`). Two related rulings of the same date, applied
  later by a dl actions plan: dl-029 ties R3 to the close of every `wingfoil-release-intake`, and
  dl-033 activates a pack at its first tag with its `retrospective` after. The body stays as
  approved.
- 2026-10-29, plan-055: **R3**'s trigger is dl-029 T1: the close of every
  `wingfoil-release-intake` starts the periodic retrospective, in the phase `retrospective-start`
  of `wingfoil-release-intake` v5 (`08ceb72`), and `retrospective-periodic` v2 names it
  (`28a27c6`). **R1**'s order reads with dl-033 O1 and O2: `pack-cycle` v6 activates a pack at its
  first tag and runs `retrospective` after, and one retrospective may cover several packs whose
  cycles ran together (`f3fb891`; `retrospective` v5, `9ec6f48`). This note supersedes the notes of
  plan-044 (ruling B) and plan-052 (ruling 6) as the reading of R1's order (dl-033 O3); those notes
  stay. The body stays as approved.
- 2026-11-04, plan-061: R3 met for the period from plan-054's close (2026-10-29) to WingFoil 0.3.2's
  intake close (2026-11-04), by the first periodic retrospective an intake's close started (dl-029
  T1): inventory `docs/retrospectives/2026-11-04-periodic-friction-inventory.md`, decision-log
  dl-038.
- 2026-12-09, plan-098: R3 met for the period from plan-061's close (2026-11-04, `40e3f4f9`) to
  plan-097's close (2026-12-08, `60563756`), by the periodic retrospective that closes W10, the
  first one run on WingFoil's engine: inventory
  `docs/retrospectives/2026-12-09-periodic-friction-inventory.md`, decision-log dl-059. The body
  stays as approved.
