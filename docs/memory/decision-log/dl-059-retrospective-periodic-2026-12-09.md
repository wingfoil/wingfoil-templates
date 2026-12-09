---
id: dl-059-retrospective-periodic-2026-12-09
type: decision-log
title: "Retrospective periodic 2026-12-09"
status: in-discussion
tags: ["process","retrospective","periodic"]
---

## Context

The periodic retrospective (dl-006 R3) that closes W10, run under plan-098 on WingFoil's engine
(`retrospective-periodic` v1, which includes `retrospective` v1), the approver's order of
2026-12-08 ("Sospendi, retro prima": suspend it, the retrospective first; plan-097). It is the
first periodic retrospective since plan-061 (dl-038) and the first one after this repository's
adoption of its released packs (plan-094). Its period is `40e3f4f9..60563756` (2026-11-04 …
2026-12-08).

Its data is the friction inventory `docs/retrospectives/2026-12-09-periodic-friction-inventory.md`
(phase `explore`, `7018e3d2`, amended after an independent review in `1bdfecf7`), with the measures
of dl-056 E7 over the period, scripted by task-119 under plan-099 before the checkpoint (plan-098
point 4). At the `additional-points` checkpoint the approver ruled "come raccomandi" (as
recommended) and added no point (`aecf0de4`; the finalize `c0e8e514`): P1 … P5 below. Section and
point numbers (§1 … §14, GOV-1 … GOV-5, rows 1 … 32 at `60563756`, P1 … P5) are the inventory's.

## Options

A retrospective records what to keep and what to change; it has no alternatives of its own. Each
change of governance is a decision-log with its options, under its own `governance-evolution` run
and plan (`engine-practice` rules 1, 2; plan-098 point 6). A WingFoil-side point is a feedback
note, not a decision.

## Decision

The points below are **proposed**; they become rulings when the approver approves this element.
Each change of governance takes effect only when its own decision-log is approved.

### Keep

- **K1 — The adoption's way: one merge, guarded by `check:composition`** (§3): task-114 …
  task-117 merged into the plan's branch first, `main` never half-adopted; `workflow list` on the
  known-noise table.
- **K2 — Every element reviewed, red first, dl-039's checks** (§2): body reviews caught blocking
  findings in 13 of 21 tasks before their builds; the reviews of the engine runs reproduced their
  tries; the `tester` role first used on task-119.
- **K3 — An engine gap found by trying stops the run, not the repository** (§3): plan-097's
  suspension left no decision-log and no half-done adoption, its row re-triggered.
- **K4 — `bug-ingest` and a `tooling-change` plan the same day for a red `main`** (§5): bug-016 and
  bug-017 fixed within hours.
- **K5 — The measures read at each periodic retrospective** (§1): `npm run measures` over the
  period's range; the flow's gates in hours, every task inside the SLE.

### Change: governance, each by its own decision-log

- **C1 — GOV-1, `engine-practice` rule 9 restated** (§4, P1): the measures named as `npm run
  measures`; a transient known-noise entry allowed, added by the plan it concerns and removed at
  its close, the hand-run `tooling-change` plan's open run its first case (W-22, F-056). The first
  `governance-evolution` plan after plan-098.
- **C2 — GOV-2 with GOV-5, the staged checks enforced and the evidence kept** (§2, §6, P1): a
  pre-commit hook kept in the repository (the staged `check:texts`, a privacy check for local
  paths), installed by a documented command, a tooling task under the decision-log; plans' Steps
  citing `repository-practice` rule 5 rather than restating it; a check's evidence copied into its
  element before the review, not left in a scratch folder. The second `governance-evolution` plan.
- **C3 — GOV-3, no decision-log** (§5, P1): a register row and a tooling task (`tooling-change`,
  owner claude) rebalancing the CI's shards, shard 1 at 20 min 16 s on `60563756` and 19 min 6 s on
  `0c404312`, against dl-039 R3's 25 minutes (D3).

### Change: WingFoil-side points

- **W1 —** No new feedback note (§9, P4): every engine friction of the period is in F-053 …
  F-056 or W-15 … W-22; F-053 … F-056 stay in the inbox for the next sync (dl-057 N1). The dl-043
  number taken twice (§6) is not reproduced and gets no note.

### Debts

- **D1 —** The register's table (inventory §11), as P3 rules it, is approved as a backlog:
  - row 4 to owner approver, trigger unchanged;
  - rows 8, 10, 17 and 19 merged into one row, the charter text drifts of `governance/feedback`,
    `governance/wingfoil-dogfood`, `software` and `methodology/kanban`, owner approver, trigger
    each pack's next cycle; rows 10, 17 and 19 to Closed, merged into it;
  - row 12 already Closed (task-119, `c9ae4476`); rows 16 and 24 to Closed, settled: row 16 by the
    runner's 1.2.16 tag (after the period, including 1.2.15, the four asks in), row 24 by W10's
    close with plan-098;
  - row 20 to the trigger `base`'s next minor, `retrospective` being `base`'s, owner unchanged;
  - row 21's "dl-007 stays `pending`" corrected to `in-discussion`, owner and trigger unchanged
    (P2);
  - row 31 to the trigger the next change of `src/markdown-lines.ts`;
  - every other row kept.
- **D2 —** Row 15 (the runner's adoption) keeps its trigger; its runner half is met by the 1.2.16
  tag, so it waits only on a WingFoil release fixing F-056.
- **D3 —** New rows at plan-098's close, their Source dl-059: the CI's shards rebalanced, shard 1
  near 20 minutes (owner claude, trigger shard 1 over 22 minutes on `main` or the next tooling task
  touching `ci.yml`, whichever first; C3); the `governance-evolution` plans of C1 and C2, in that
  order, before W17's charter (owner claude, trigger plan-098's close; P5), each settled by its
  plan's close.

### W10's close and the next plans

- **E1 —** At plan-098's close (plan-098 point 8): the sequencer 1.11, W10 `done` and W17 next,
  before W11; an Execution Note on dl-006 (R3 met for the period) and one on dl-056 (the first
  periodic retrospective after the adoption, E7's measures read).
- **E2 —** The next plans in order (P5): C1's `governance-evolution` plan, C2's, then W17's first
  `pack-cycle` › `charter`, for `pack-governance-pull-request-merge` (dl-049 D8).

### Observed, no change proposed

- **N1 —** The long waits are the approver's queue of decisions, not the flow (§1): dl-011 …
  dl-013 and plan-020 815.8 h, dl-049 246.4 h by the approver's order, plan-097's outline 117.7 h;
  dl-007 held 1511.7 h, kept by P2.
- **N2 —** GOV-4, who closes a fixed bug in `software`'s `closed` (§6, P1): not yet observed after
  the adoption; read again at the first bug fixed on the engine.
- **N3 —** `main`'s CI read by the next plan (dl-038 C3), two runs cancelled by the next push and
  read on their successors (§5): the successor's run covers the cancelled commit.
- **N4 —** `explore` reads complete at once (§3, rule 10): the real wait is `additional-points`;
  `scrum`'s open point 2 and `kanban`'s point 4 confirmed, row 20 (D1).
- **N5 —** Smaller points with no change: dl-036 R2's slip once (§6); SA-2 not exercised, no
  pack-release after the adoption (§4); a task's `approved` waiting up to 29.9 h for the merge's OK
  and the push, which no gate measures (§1).

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-09: written under plan-098 (`capture`), from the inventory and the approver's points
  P1 … P5.
