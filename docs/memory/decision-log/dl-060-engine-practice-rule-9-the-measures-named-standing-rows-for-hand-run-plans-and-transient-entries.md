---
id: dl-060-engine-practice-rule-9-the-measures-named-standing-rows-for-hand-run-plans-and-transient-entries
type: decision-log
title: "engine-practice rule 9: the measures named, standing rows for hand-run plans and transient entries"
status: in-discussion
tags: ["governance","engine","known-noise"]
---

## Context

dl-059 C1 (the periodic retrospective of 2026-12-09, GOV-1): `engine-practice` rule 9 restated.
Assessed by plan-100 (`governance-evolution` › `assess`), its outline ruled by the approver on
2026-12-09, "come raccomandi" (as recommended): the questions below are proposed as plan-100
recommends. A change of this repository's `.wingfoil/`, so a governance change (`engine-practice`
rule 1).

What it answers (plan-100 › Context, read on `0a5a8058`):
- Rule 9 (`engine-practice` 1.2) still says the measures "are to be scripted from git"; they are
  `npm run measures` (task-119, merged at `8468e9ed`), read by plan-098's `explore`.
- Rule 9 lets an entry be removed when it disappears, and has no way to add one: plan-099 read its
  own open run as noise in a note until its close. task-115's plan-094 row ("it leaves the list at
  its close") was the one transient entry, added inside a governance change.
- `workflow status` lists a hand-run main from its `add`, while `draft`, to its `done`, a
  `kind: sub` never (tried on throwaway branches of `0a5a8058` and `72639ede`):
  `tooling-change` with `deliver` current and every tooling task eligible (94; W-22, F-056);
  `pack-release` with `release` current, no role, missing `record` (W-17); `pack-deprecation` and
  `templates-life-cycle` listed too, no plan of theirs due; `pack-cycle`, `templates-inception`
  and `kanban-delivery` never listed.
- A row for a kind of plan disappears whenever no such plan is open, so rule 9's removal clause
  ("an entry that disappears is removed") would remove a standing row between plans.
- The table's versions: `7e5ad7cd` bumped 1.1 to 1.2 for two removals; `938dd325` changed the
  ungated row with no bump.
- No `custom/` directive carries the `Precedence: <class>` line `AGENTS.md` asks of each.

**A departure from the ruled outline** (as dl-019 does for an acceptance): plan-100's Q4 recommended
that a transient entry and a removal change no version; `doc-versioning` (`Precedence: foundation`,
stricter, and `engine-practice` carries a Version and a Date) asks a bump on the first edit after
each commit of a versioned document. Q4's Option 1 below is restated to keep it: a patch bump and
the Date for those edits, the minor bump and the header line for a standing row added or a
conditional row removed. The approver's `approve` rules it.

## Options

**Q1, the measures:**
1. **Rule 9's second sentence replaced:** the measures are `npm run measures -- --since <rev>
   --until <rev>` (task-119), read by every periodic retrospective's `explore` over its period
   (dl-059 K5).
2. The sentence deleted, the script named only in `retrospective`'s practice.

**Q2, the hand-run plans' entries:**
1. **Standing conditional rows** in the `workflow status` table, "while such a plan is open", from
   the plan's `add` to its `done`: `tooling-change` (`deliver` current, every tooling task
   eligible; W-22, F-056) and `pack-release` (`release` current, no role, missing `record`; W-17),
   each row's "Why" naming the known behaviour and the rule (rule 3's mapping keeps the facts in
   the plan's stage-close log); `pack-deprecation` and `templates-life-cycle` left to Q3, no plan
   of theirs due (`pack-deprecation`'s first plan tries the engine run first: `workflow start
   pack-deprecation --element pack:<id>` succeeds on 0.3.2, F-038's fields left empty); the
   `governance-evolution` row's "before its task runs" reworded "before its application".
2. No standing row, each such plan adding a transient entry (Q3).
3. The hand-run plans' `workflow` left empty so that the engine does not read them, against rule
   1's "read by `workflow status` like a started one" and rule 3's mapping.

**Q3, the removal clause and a transient entry:**
1. **Rule 9 restated:** a standing row is one added by a governance change, conditional or not; a
   transient entry is one a plan adds under this rule. A conditional row (the `governance-evolution`
   row, W-20, included) is removed when its `W-` entry is closed in
   `docs/wingfoil-known-behaviours.md`, or when the row's condition holds (a plan of its kind open
   at the phases the row names) and the entry does not appear, or, for a hand-run workflow, when a
   decision moves it to the engine; not when the condition does not hold; any other entry is removed
   when it disappears. **And a transient entry:** a plan that meets an entry not on the list, caused
   by a known behaviour (`W-`) or an open feedback note (`F-`) and lasting only while the plan runs,
   adds it to the table as transient, in the commit of the note that records the finding, its "Why"
   naming the behaviour and the plan, and removes it at its close. That edit of `.wingfoil/` is a
   class bounded and pre-authorised by this governance change, as rule 9's removals are by dl-056
   E7, so `governance-evolution` is not bypassed. Any other new entry stays a finding: to the next
   retrospective, or to a governance change if it lasts. This loosens no rule of a pack: rule 9's
   "finding" is this repository's own (dl-056 E7, W-16), changed by its own governance, and the
   entry is still recorded in the note of the finding.
2. As today: every entry by a governance change, a transient one read in the plan's notes.

**Q4, the table's versions:**
1. **A standing row added, or a conditional row removed under R3,** bumps `engine-practice`'s minor
   version (1.3 → 1.4), its Date and the table's header line; a non-conditional entry removed when
   it disappears, or a transient entry added or removed, bumps the patch version (1.3 → 1.3.1) and
   the Date, not the header line, as `doc-versioning` asks; a transient entry's addition and its
   removal are each bumped, unless both fall in the same commit. `938dd325`'s change with no bump
   was against `doc-versioning`.
2. Every change of the table bumps the minor version and the header line.

**Q5, the subs:** settled by the tries, no option: `pack-cycle`, `templates-inception` and
`kanban-delivery` are `kind: sub`, never listed; W17's `pack-cycle` plans bring no entry; no row.

**Q6, the register and dl-059:** no option: dl-059 C1 is settled by plan-100's close (a note on
dl-059); no register row exists for it (dl-059 D3) and none is added.

**Q7, the Precedence line:**
1. **`Precedence: governance`** as `engine-practice`'s first line after its `# ` title, its own
   paragraph (a blank line before and after), before `**Version:**`, as the built-ins carry it. A
   custom directive's class follows its subject: one that is not law, standard or security takes a
   class from 4 to 7 (spec-001 §10.1; `AGENTS.md`), and the class decides only between rules not
   comparable by strictness: under `governance` it yields to the `foundation` directives of `base`,
   `software` and WingFoil's built-ins (`code-review`, `testing`, `doc-versioning`, …), ties with
   the governance packs' (`feedback`, `wingfoil-cli`, `wingfoil-channel`), a tie escalated by a
   decision-log, and ranks above `method` (`kanban`, `definition-of-workflow`). The six other
   `custom/` directives (`inbox-sync`, `pack-authoring`, `pack-compatibility`, `pack-semver`,
   `repository-practice`, `schema-notes`) get their line by a register row (owner approver, trigger
   each one's next change, each line's class proposed in that change's governance run; the row moves
   to Closed when the last of the six carries its line).
2. `Precedence: foundation`, which would put this repository's engine rules above the governance
   packs' rules (for example `wingfoil-cli`).

## Decision

The points below are **proposed**; they become rulings when the approver approves this element.

- **R1 — Q1, Option 1.**
- **R2 — Q2, Option 1.**
- **R3 — Q3, Option 1.**
- **R4 — Q4, Option 1** (restated, the departure above). `engine-practice` 1.2 → 1.3 (R2's rows,
  R6's line).
- **R5 — Q5 and Q6** as stated.
- **R6 — Q7, Option 1.**
- **R7 — Applied after approval** by plan-100's `apply`, under the plan with no task
  (`governance-evolution` › `apply`: one directive file, no code; no test reads it):
  - `engine-practice` 1.3, its Date set at the application: R6's line; rule 9 as R1, R3 and R4;
    the `workflow status` table with R2's two rows, their Entry cells "A `tooling-change` plan
    listed while open, `deliver` current, every tooling task eligible" and "A `pack-release` plan
    listed while open, `release` current, no role, missing `record`", and the `governance-evolution`
    row reworded; the table's header line gaining "the `tooling-change` and `pack-release` rows
    added on <the application's date> (dl-060)"; the directive's opening paragraph naming 1.3 and
    this element;
  - `docs/wingfoil-known-behaviours.md`: W-17 and W-22 each pointing to its row;
  - `docs/owed-items.md`: R6's row for the six other `custom/` directives (its Source dl-060 R6);
  - notes on dl-056 (rule 9 is E7's: its removal clause narrowed for standing rows, the clause on
    a transient entry new, changing one of the approver's decisions of 2026-11-16, as dl-058 T8's
    note did) and, at plan-100's close, on dl-059 (C1 settled);
  - `workflow list`, `lint`, `check:composition` and `check:texts` exit 0; `workflow status` read
    against the new table.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-09: written under plan-100 (`propose`), from its assessment and the approver's
  ruling of its outline.
- 2026-12-09: independent review (dl-017, `d3d462fe`), R7's Precedence line simulated on a throwaway
  worktree (`workflow list`, `lint`, `check:composition`, `check:texts` exit 0; WingFoil 0.3.2 does
  not parse the line): approve after amendments; no blocker, two major (Q4's no-bump against
  `doc-versioning`, a `foundation` directive: Q4 restated with a patch bump, a departure from the
  ruled outline for the approver's `approve`, dl-019; R3's removal clause removing the
  `governance-evolution` row while a plan is before `approve`: the row's condition named), five
  minor (standing and transient defined; the transient edit pre-authorised by this change; Q7's
  class reading of spec-001 §10.1; R7's Entry cells, header line and Date; the register row's
  closing) and three nits (the line its own paragraph; R4's two reasons; dl-056's note). All
  applied in the commit that records this note. Q4 and R3 change: a re-review follows
  (`engine-practice` rule 6).
- 2026-12-09: re-review (`engine-practice` rule 6) of `0c1cc58a`: approve after amendments; nine of
  the ten findings fixed, the first in part; one major (Q4's two clauses both claiming a removal of
  a standing non-conditional row: the minor bump for a standing row added or a conditional row
  removed, the patch bump for the others), one minor (`doc-versioning` quoted as one bump per
  commit, not per edit, so a transient entry's addition and removal are each bumped), one minor
  (Q4's Option 2 restated as a real alternative) and two nits (dl-019 an analogy; the patch form
  1.3.1). All applied in the commit that records this note. No further re-review: the fixes take
  the reviewer's wording and settle the bump rule the approver rules at `approve`.
