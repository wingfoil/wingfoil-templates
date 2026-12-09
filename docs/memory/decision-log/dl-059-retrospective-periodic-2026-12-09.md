---
id: dl-059-retrospective-periodic-2026-12-09
type: decision-log
title: "Retrospective periodic 2026-12-09"
status: ready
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
  findings in 13 of the 21 tasks of plan-062 … plan-081 before their builds; the reviews of the
  engine runs reproduced their tries; the `tester` role first used on task-119.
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
  owner claude) rebalancing the CI's shards, shard 1 at 20 min 16 s on `60563756` and, after the
  period, 19 min 6 s on `0c404312` (CI 48254935762), against dl-039 R3's 25 minutes (D3).

### Change: WingFoil-side points

- **W1 —** No new feedback note (§9, P4): every engine friction of the period is in F-053 …
  F-056 or W-15 … W-22; F-053 … F-056 stay in the inbox for the next sync (dl-057 N1). The dl-043
  number taken twice (§6) is not reproduced and gets no note.

### Debts

- **D1 —** The register's table (inventory §11), as P3 rules it, is approved as a backlog:
  - row 4 to owner approver, trigger unchanged;
  - rows 8, 10, 17 and 19 merged into one row: its Item "The charter text drifts of
    `governance/feedback`, `governance/wingfoil-dogfood`, `software` and `methodology/kanban`", each
    part as its row says; its Source the union of the four rows' Sources and dl-059 D1, so it stays
    sorted with row 8; owner approver; trigger each pack's next cycle, which amends its own part,
    the row closing with the last part; rows 10, 17 and 19 to Closed, settled by "dl-059 D1 (merged
    into the charter text drifts' row)";
  - row 12 already Closed (task-119, `c9ae4476`); row 16 to Closed, settled by "dl-059 D1
    (plan-098): the runner's 1.2.16 tag of 2026-12-09, including 1.2.15, with the four asks", the
    tag recorded in plan-098's close note as evidence; row 24 to Closed, settled by "plan-098 (W10's
    close, dl-059 E1)";
  - row 20 to the trigger `base`'s next minor, `retrospective` being `base`'s, owner unchanged;
  - row 21: dl-007 and plan-010 kept, its owner and trigger unchanged (P2); its "dl-007 stays
    `pending`" corrected to `in-discussion` (since `4b8cdf14`, task-115);
  - row 31 to the trigger the next change of `src/markdown-lines.ts`;
  - every other row kept.
- **D2 —** Row 15 (the runner's adoption): its trigger reduced to its WingFoil half, a WingFoil
  release fixing F-056; its runner half recorded as met ("the runner's 1.2.16 tag, dl-059 D2"), so
  it no longer points to row 16; its Source gains dl-059 D2.
- **D3 —** One new row at plan-098's close: the CI's shards rebalanced, shard 1 near 20 minutes;
  owner claude; trigger the job `validate (22.21.0, 1)`, or either Node.js leg's shard 1, over 22
  minutes on `main`, or the next tooling task touching `ci.yml`, whichever first; Source dl-059 C3,
  D3 (inventory §5, GOV-3). The order of C1's and C2's plans needs no row: E2, the sequencer (E1)
  and plan-098's close carry it.

### W10's close and the next plans

- **E1 —** At plan-098's close (plan-098 point 8), `docs/01_vision/07_sequencer.md` at 1.11:
  - its version 1.11 and its date;
  - the state of the waves: W10 `done`, "Closed by" plan-098 (dl-059), the periodic retrospective
    done, and the line on the state's date;
  - W10's order note: closed by the periodic retrospective, the runner's adoption out of it (1.10);
  - M3's lead line and the Notes: W17 after the `governance-evolution` plans of C1 and C2, which
    open no wave, still before W11;
  - an "Amendment 1.11" paragraph (2026-12-09, plan-098): W10 closed by the periodic retrospective,
    dl-059; W17 after C1's and C2's plans.
  And an Execution Note on dl-006 (R3 met for the period) and one on dl-056 (the first periodic
  retrospective after the adoption, E7's measures read).
- **E2 —** The next plans in order (P5): C1's `governance-evolution` plan, C2's, then W17's first
  `pack-cycle` › `charter`, for `pack-governance-pull-request-merge` (dl-049 D8).

### Observed, no change proposed

- **N1 —** The long waits are the approver's queue of decisions, not the flow (§1): dl-011 … dl-013
  `pending` and plan-020 `active`, 815.8 h each; dl-049 246.4 h by the approver's order, plan-097's
  outline 117.7 h; dl-007 held 1511.7 h, kept by P2.
- **N2 —** GOV-4, who closes a fixed bug in `software`'s `closed` (§6, P1): not yet observed after
  the adoption; read again at the first bug fixed on the engine.
- **N3 —** `main`'s CI read by the next plan (dl-038 C3), two runs cancelled by the next push and
  read on their successors (§5): the successor's run covers the cancelled commit.
- **N4 —** `explore` reads complete at once (§3, rule 10): the real wait is `additional-points`;
  `scrum`'s open point 2 and `kanban`'s point 4 confirmed, row 20 (D1).
- **N5 —** Smaller points with no change: dl-036 R2's slip once (§6); SA-2 not exercised, no
  pack-release after the adoption (§4); a task's `approved` waiting up to 29.9 h for the merge's OK
  and the push, which no gate measures (§1); plan-070's four blocking reviews (§2); the UI's fixes
  waiting for the packs' next minors (§7); WingFoil's answers missing from its table (F-003, F-008,
  F-033, F-042), read again at the next sync (§8).

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-09: written under plan-098 (`capture`), from the inventory and the approver's points
  P1 … P5.
- 2026-12-09: independent review (dl-017, `1a94119a`): approve after amendments; no blocker, three
  major (row 15's trigger pointing to row 16 once it closes: D2 reduces it to F-056; the rows for
  C1's and C2's plans not ruled by P3: dropped, E2 and the sequencer carry the order; E1's "W17
  next" contradicting E2: E1 names each edit of the sequencer, W17 after C1's and C2's plans), six
  minor (the merged row's Item, Source and settling; rows 16 and 24's "Settled by" and the 1.2.16
  tag recorded at the close; GOV-3's trigger naming the job; P2's ruling explicit; K2's scope;
  C3's second run cited and dated) and three nits (this note's line on the close; N5's smaller
  points; N1's wording). All applied in the commit that records this note. No re-review: the
  amendments make the ruled points executable and remove one unruled addition; they change no
  ruling.
- Owed to plan-098's close: D1 … D3 applied to `docs/owed-items.md`, and E1 (`repository-practice`
  rule 4).
- 2026-12-09, plan-100: C1 settled by dl-060 (`engine-practice` 1.3, `473f7326`, `5510b26c`): rule
  9's measures named, the `tooling-change` and `pack-release` rows, the transient entries and the
  table's bumps; no register row was open for it (D3). Next, C2's `governance-evolution` plan (E2).
  The body stays as approved.
- 2026-12-09, plan-101: C2 settled by dl-061 (`repository-practice` 1.7, applied by task-120, merged
  as `b03168e5`): the staged checks run by the `pre-commit` and `commit-msg` hooks installed by `npm
  run hooks:install`, `check:texts`' path rule on lines and messages, the CI reading a range's
  messages, and a check's evidence kept in its element (rule 9); no register row was open for it
  (D3). Next, W17's charter (E2). The body stays as approved.
