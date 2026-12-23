---
id: dl-062-retrospective-pack-governance-pull-request-merge-2026-12-19
type: decision-log
title: "Retrospective pack-governance-pull-request-merge 2026-12-19"
status: ready
tags: ["process","retrospective","governance","forge"]
---

## Context

The `retrospective` phase of `pack-cycle` (v10, WingFoil's built-in `retrospective` v1) for
`pack-governance-pull-request-merge`, whose cycle ran alone: `charter` (plan-104), `design`
(plan-105, spec-004), the format's two tooling plans (plan-106, plan-107), `author` (plan-108, with
plan-109), `first-release` and `activate` (plan-110, with plan-113, prel-013). It runs under
plan-114, as plan-110's ruling (point 12) and its register row asked. It is not the periodic
retrospective (dl-036 R1): the rows whose trigger is "the next retrospective" stay for that one.

Its data is the friction inventory
`docs/retrospectives/2026-12-19-pack-governance-pull-request-merge-friction-inventory.md` (phase
`explore`, `be945616`, amended after an independent review of its citations in `aa5099af`). At the
`additional-points` checkpoint the approver ruled "Come raccomandi" (`5483392f`), P1 … P4: every
*(unrecorded)* candidate confirmed; GOV-1 and GOV-2 kept as decision-logs, each with its own plan;
GOV-3 as the frontmatter row's extension; GOV-7 as a row; GOV-4 … GOV-6 observed; one note to
WingFoil (WF-1); the sequencer's W17 state amended and two task branches removed at plan-114's
close. Section and point numbers below (§1 … §10, WF-1 … WF-5, GOV-1 … GOV-7, P1 … P4) are the
inventory's.

## Options

A retrospective records what to keep and what to change; it has no alternatives of its own. Each
change of governance is a decision-log with its options, under `governance-evolution`, opened by
its own plan after plan-114 (plan-114 point 5, `engine-practice` rules 1 and 2). A WingFoil-side
point is a feedback note, not a decision.

## Decision

The points below are **proposed**; they become rulings when the approver approves this element.
Each change of governance takes effect only when its own decision-log is approved.

### Keep

- **K1 — The format designed and checked before `author`** (§3, §4, §10): spec-004, then its
  checks in two tooling plans, then the `bindings-exit` overlay against the real 0.3.0 and 0.3.2
  (34 runs, 0 failed): no format gap met at `author`.
- **K2 — A fake forge with its contract test, then one live run against the forge** (§5.2): the
  live run in the sandbox, through a machine account with fictional identities, passed at its
  first try and replaced the outputs written by hand; the fake forge needed no code change.
- **K3 — The publication rehearsal in a scratch clone before `prepare`** (§5.2): it caught the
  index test pinned at format 2 before `publish`'s catalog commit could fail `main`; plan-113
  written, reviewed and submitted in 13 minutes.
- **K4 — `check:release` on two Node.js versions and one digest at every reading** (§5.2): the
  digest and the range equal across both rehearsals, the dry run and the report; SA-2 used at its
  first `approve-publication`; CB-6 passing at its first read.
- **K5 — Red first in every task, mutations in the build reviews** (§4, §5.1): one real bug in the
  gate's script found while fixing a review's finding (`d9d41f7c`).
- **K6 — A probe of WingFoil's behaviour before the design is written** (§3): `memory history`'s
  missing finalizes found before spec-004, the gate contract written around them.

### Change: governance, each by its own decision-log and plan

- **C1 — The agents' permissions in a committed `.claude/settings.json`** (GOV-1, P2): the first
  `governance-evolution` after this retrospective, as its register row says; the row's Source
  reworded "asked by the approver on 2026-12-18" (`repository-practice` rules 1, 2 and 4).
- **C2 — A push of `main` confirmed by `git ls-remote`** (GOV-2, P1, P2): the approver's packet
  for a push of `main` asks for it, and claude reads the remote ref before it reads the CI
  (`engine-practice` rule 4 or `repository-practice` rule 3, as its decision-log rules); its plan
  after C1's.

### Change: WingFoil-side points, as feedback notes

- **W1 — F-059, with W-23** (WF-1, P3): WingFoil 0.3.2 neither requires an `args` pattern for each
  `run` placeholder nor applies the patterns it compiles, and accepts a pattern naming no
  placeholder; reproduced on 0.3.2 alone at `capture`. No other note: WF-2 is the run's commit, not
  the element's; WF-3 names verbs WingFoil does not have (`memory history`, `memory search` are its
  own); WF-4 is WingFoil's dl-222 (dl-049 Q4 (b)); WF-5 is F-058's items 1 and 2 and F-057, and
  F-058's stale sentence is corrected in the note itself (`d0d7104e`).

### Debts

- **D1 —** The register's table of §9 (33 open rows at `4c949d65`) is approved as a backlog: the
  seven rows the cycle touched with their proposals; the rows of this pack's retrospective and of
  the sandbox move to Closed at plan-114's close; the 26 open rows not touched kept with their
  owners and triggers, those whose trigger is "the next retrospective" left to the periodic one
  (dl-036 R1).
- **D2 —** Rows changed at plan-114's close:
  - the CI's shards (reopened at plan-110): its text extended with the misses on `cbff4f2e`
    (26.9%), `4c949d65` (36.3%) and `6382e882` (22.3%), and closed only on every run of `main`
    since the change, not a chosen three (§5.2, §6.6; `6382e882`'s run in plan-114 › Execution
    Notes 2026-12-19);
  - the charter text drifts: extended with `governance/pull-request-merge`'s Open points (still
    "an amendment of spec-001", answered by spec-004) and its body left stale at `author` (format
    2, the old tokens, "its preset") (§2);
  - the frontmatter broken by an edit: extended with the scripted edits that truncated a file and
    the long lines after scripted reflows (GOV-3, P1, P2), its trigger kept;
  - the agents' permissions: its Source reworded (C1).
- **D3 —** A new row at plan-114's close: code lines over 100 characters, which `check:texts` does
  not read (three caught by build reviews), whether `check:texts` or ESLint's `max-len` covers
  `src/` and `tests/`; owner claude, trigger the next `tooling-change` plan (GOV-7, P2).
- **D4 —** At plan-114's close, no row: the sequencer's W17 state amended (F4.12 published, the
  conversation pack ahead), as plan-098's 1.11; `task/task-130-live-run` and
  `task/task-131-llms-format` removed from origin, with the approver's OK (P4).
- **D5 —** Two Execution Notes at plan-114's close (plan-114 point 7): on the charter, completing
  `pack-cycle` › `retrospective` and citing this element; on dl-049, the departure from its Q3 (a)
  ruled at plan-105 point 2 (one owner per token), and what the first of its two packs taught the
  second (the conversation pack, D8): K1 … K6, and N2 and N3 below.

### Observed, no change proposed

- **N1 —** Rulings that did not meet their specs: plan-106's ruling B against spec-001 §11 and
  spec-004 §3.5 (the catalog's erratum at plan-110); spec-004 §6.4 under-specified (four readings
  at `author`, folded back at plan-110 step 4) (§3, §4). The reviews of a ruling read the spec's
  clauses it touches; evidence, not a rule.
- **N2 —** A test pinning the repository's state rather than a rule, and a rule's other reader
  (`llms.txt`) missed, both in task-122 (§4, GOV-6): the lesson goes to the conversation pack (D5).
- **N3 —** The majors cluster on the design-heavy steps (§6.1): the outlines' first reviews
  (plan-104, plan-105, spec-004) and the live run's Design (task-130).
- **N4 —** A verb named before it was checked against WingFoil's `--help` (`memory audit`,
  `memory show`; GOV-4): two cases, both caught at the step or by review.
- **N5 —** A plan's Handoff "Gates" left stale at `done` (plan-105 … plan-109; GOV-5): the close's
  review checks it.
- **N6 —** Slips of the work, confirmed by the approver (P1): two pushes of `main` reported made
  and not on origin (C2 takes it); scripted edits that truncated a file, restored from git; long
  lines after scripted reflows, each stopped by the hook (D2's frontmatter row takes them); the
  dl-020 ruling asked as a command, which no WingFoil verb records (§6.3).
- **N7 —** The approver's waits (§1, §6.2): minutes to about two hours, except overnight and over
  the weekend of 2026-12-12 … 12-14; plan-110 held seven hours by bug-019, outside the cycle.
- **N8 —** The sandbox's setup took several fixes, none WingFoil's (§5.2); step 2's departure
  (the protection after the first gate run) was the approver's and is recorded.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-19: written under plan-114 (`capture`), from the inventory and the approver's points
  P1 … P4.
- 2026-12-19: independent review (dl-017, `a27381ed`, with F-059 and W-23): approve after
  amendments; no blocker or major; one medium, four minor, three nits, all applied in `a4b833c5`;
  no re-review (recorded in full in plan-114 › Execution Notes).
- 2026-12-19: approved by the approver (`535a42bf`). Debts applied at plan-114's close: D1 and D2
  in `docs/owed-items.md` (the retrospective's and the sandbox's rows to Closed; the shards, the
  charter drifts, the frontmatter and the permissions rows changed); D3's row added; D4, the
  sequencer 1.12 (W17 in progress, F4.12 done), the two task branches removed from origin with the
  approver's OK; D5's notes on the charter and on dl-049. C1 and C2 wait for their own plans: C1
  on the permissions row, C2 on a row of its own added at the close.
- 2026-12-23: D2's closing condition of the shards row ("closed only on every run of `main` since
  the change, not a chosen three") amended by the approver's ruling B of plan-117, with plan-107
  ruling C: the balance is read on the sum of the shards' step times over the last ten successful
  runs of `main`, within 20%, since a single run varies with the runners' speed. The row stays Open
  until the tenth run since task-132's merge (`3b0952ef`), and past it if the sum is over 20%; the
  22 and 25 minutes per job stay on every run. D3's row is settled by task-132 (plan-117 ruling C).
