---
id: dl-065-repository-practice-1.11-the-100-character-rule-on-code-and-the-shards-balance
type: decision-log
title: "repository-practice 1.11: the 100-character rule on code and the shards' balance"
status: in-discussion
tags: ["governance","ci","texts"]
---

## Context

plan-117's ruling D (the approver, 2026-12-23): a `governance-evolution` plan right after that one
brings `repository-practice` in line with its rulings B (how the CI shards' balance is read) and C
(`check:texts` on the code's added lines). Assessed by plan-120 (`assess`), its outline ruled by the
approver on 2026-12-23, "Come raccomandi" (as recommended): the questions below are proposed as
plan-120 recommends. A change of a `custom/` directive, so a governance change (`engine-practice`
rule 1).

What it answers (plan-120 › Context, read on `634f79b9`):
- Since task-132 (`3b0952ef`) `check:texts` refuses an added line of more than 100 characters in a
  `.ts` file under `src/` or `tests/`, outside `tests/fixtures/`, with none of the Markdown
  exemptions; `repository-practice` rule 5 (1.10) and dl-046 P1 name Markdown files only.
- No directive says how the shards' balance is read. plan-107's ruling C defined the measure and
  dl-062 D2 the row's closing; plan-117's ruling B amended both: the sum over the last ten
  successful runs of `main`, within 20%. The measure was read wrongly twice, on the tests' step
  alone (plan-116 › Execution Notes 2026-12-21), one a miss recorded as a pass.
- 22 minutes per job is a hard gate of a task's branch CI where its Acceptance says so (plan-107
  ruling C), a job over 25 goes to the approver (dl-039 R3), and plan-117's ruling B
  keeps both on every run; no rule in force says what a job of `main` between 22 and 25 minutes
  asks for. None has been over 22 since task-124.

## Options

**Q1, the lines (rule 5):**
1. **What plan-117's ruling C says,** and `check:texts` already does.
2. The directive as it is, the ruling the only authority for the check on `.ts` lines.

**Q2, the balance (rule 3):**
1. **Ruling B written as a paragraph of rule 3,** with what it leaves open: which runs count, what
   restarts the count, the register row's life after the tenth run.
2. The same, but after a miss only a new split or the approver's ruling closes the row.
3. Ruling B's text alone.

**Q3, a job of `main` over 22 minutes (rule 3):**
1. **A register row of its own.**
2. A row only at the second job over 22 minutes within ten runs.
3. The two figures alone, the 22 minutes asking for nothing named on `main`.

**Q4, the measure's tool:**
1. **A register row for a committed command** that computes the figures.
2. No row, the definition being enough.

## Decision

The points below are **proposed**; they become rulings when the approver approves this element.

- **R1 — Q1, Option 1.** Rule 5's opening, down to "`tests/fixtures/`, `CATALOG.md` and", becomes:

  > 5. **Lines of at most 100 characters.** A line a change adds to a Markdown file of this
  >    repository, or to a TypeScript file (`.ts`) under `src/` or `tests/`, is at most 100
  >    characters, counted as Unicode characters (code points), not bytes, without its line ending.
  >    Exempt, in a Markdown file only: a frontmatter line; a table row (its first non-blank
  >    character, after any block quote markers, is `|`); a link reference line; a fence line and
  >    the code between two fences (an indented code block is not exempt); the lines from a
  >    `generated:begin` marker to its `generated:end`, both included, and from WingFoil's
  >    `wingfoil:generated:begin` marker to its `wingfoil:generated:end` (task-115 D1). No line of
  >    a `.ts` file is exempt: one that cannot be split goes to the approver, whose ruling says how
  >    the check admits it. Out of its scope: `tests/fixtures/`, `CATALOG.md` and

  The rest of the rule is unchanged, but for one sentence added after "ruled by the approver).":

  > The rule covers the `.ts` files since 2026-12-23 (task-132, plan-117 ruling C; written here by
  > dl-065).

- **R2 — Q2, Option 1, and Q3, Option 1.** Rule 3 gains a last paragraph, after "The push read on
  origin" and its cases and indented as it is, inside the rule; the rest of rule 3 is unchanged:

  > **The shards' balance.** The CI's tests and checks are split between two shards. A shard's time
  > in a run is the durations of its jobs less their set-up steps (job set-up, checkout, Node.js,
  > the cache step, `Install`, `Build`; not "Build the search page", a check), summed over both
  > Node.js versions; the closing "Post" steps, the cache's save among them, stay in; the tests'
  > step alone is never the measure. The balance is the two shards' times, each summed over the
  > last ten runs counted: their difference is at most 20% of the larger sum. A single run's
  > distance gates nothing and asks for no re-run.
  > - **The runs counted:** the CI runs of pushes of `main` that end in `success`, whether a plan
  >   read them or not, a re-run once, by its latest attempt; no tag's run, no failed or cancelled
  >   one. The figures come from GitHub's job data. The plan that reads `main`'s CI records the two
  >   times of each run counted since the last one recorded, in its Execution Notes, and in the
  >   shards' register row while it is Open.
  > - **The count** starts again at a change of the split: a check step that runs on `main` added,
  >   removed or moved between the shards, or another way of dealing the test files. Its first run
  >   is the first that includes the change's merge. A new test file does not restart it, and is
  >   noted where the times are recorded. Nothing is judged before the tenth run; the shards' row,
  >   if Open, stays Open through a restart.
  > - **From the tenth run** each run counted is judged with the nine before it, by the plan that
  >   records it. Within 20%, the shards' row, if Open, moves to Closed. Past 20%, with no shards'
  >   row Open, the miss opens one (owner claude, its trigger as the approver rules) and goes to
  >   the approver with the step times; with it Open, only the count's first miss goes to the
  >   approver, and a later one only adds its times. The row stays Open until a later sum is within
  >   20% or the approver rules otherwise.
  > - **The minutes.** On every run of `main`, a job over 22 minutes adds a register row of its own,
  >   or extends that row while it is Open: owner claude, trigger the next `tooling-change` plan,
  >   never merged into the shards' row. A job over 25 minutes goes to the approver when it is read
  >   (dl-039 R3). A task's branch CI keeps its own limits: 25 minutes in the task loops, 22 where
  >   the task's Acceptance says so.
  >
  > In force since 2026-12-23 for the measure, the sum over ten runs and its 20% (plan-117 ruling
  > B); the 25 minutes since dl-039 R3; since <1.11's commit date> for the runs counted, the
  > count's restart, the row after the tenth run and the row for a job over 22 minutes (dl-065).

- **R3 — Q4, Option 1.** The register gains a row: a committed command that computes the shards'
  balance from the CI's runs as rule 3 defines it; Source dl-065 R3; owner claude; trigger the next
  `tooling-change` plan.
- **R4 — Applied after approval** by plan-120's `apply`, on `main`, no tooling task:
  - claude commits `repository-practice` 1.11 (R1, R2), its Version and Date set, the date in
    R2's last sentence filled in, its opening paragraph unchanged;
  - a note on dl-046 (P1 extended to the `.ts` files) and one on dl-039 (R3, the 22 minutes on
    `main`), each naming this element;
  - `docs/owed-items.md`: plan-117 ruling D's row moved to Closed, settled by dl-065; the shards'
    row citing rule 3 for the measure, its count kept, with the runs read since `634f79b9`
    added; R3's row added;
  - `engine-practice`, `AGENTS.md`, the workflows, the settings, the code, `README.md` and the
    sequencer unchanged;
  - an independent review of the application.

**Consequences.** The hook refuses a long `.ts` line under a rule that names it. A pack that adds a
check step to the CI restarts the count of ten. Until R3's command exists, the figures are computed
by hand from the definition.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-23: written under plan-120 (`propose`), from its ruled outline.
- 2026-12-23: independent review (dl-017, `2a47f4e7`): approve after amendments; no blocker or
  major; three medium (a miss after the tenth run: "once per count" moved from plan-120's place and
  ambiguous; the runs no plan reads counted but not recorded; the cache's save and the "Build the
  search page" check in the set-up steps' list), five minor (R2's in-force dates; a step that never
  runs on `main`; which row is Open; the count and the date at `apply`) and four nits, all applied
  in the commit that records this note. A clarification of plan-120 point 4: a miss that opens a row
  always goes to the approver, and with the row Open only the count's first; a new row's owner is
  claude and its trigger the approver's. The rule's text changes: re-review (`engine-practice` rule
  6).
- 2026-12-23: re-review of `c32923ad`: approve; the 12 findings resolved; two nits, not applied: a
  row closed by the approver's ruling while the sum is still past 20% is opened again by the next
  miss, unless the ruling says otherwise; an early line wrap in Context. Next: `draft →
  in-discussion`, then the approver's gate.
