---
id: plan-120-governance-evolution-assess-repository-practice-the-100-character-rule-on-code-and-the-shards-measure
type: plan
title: "governance-evolution assess: repository-practice, the 100-character rule on code and the shards' measure"
status: draft
workflow: "governance-evolution"
phase: "assess"
tags: ["governance","ci","texts"]
---

## Context

plan-117's ruling D (the approver, 2026-12-23): a `governance-evolution` plan right after that one
brings the directive in line with its rulings B and C. Its register row (Source "plan-117 › The
approver's rulings (B, C, D)", owner claude) has the trigger "the `governance-evolution` plan right
after plan-117", which is this one: plan-117 closed at `634f79b9`. A change of a `custom/`
directive is a governance change, so it runs through `base`'s `governance-evolution`
(`engine-practice` rule 1): `assess` (this plan), `propose` (the decision-log), `approve` (the
approver), `apply`. Added with `memory add` (`b97fcfa1`); `workflow` and `phase` set by hand (F-038,
rule 1). It runs between W17's two pack cycles and opens no wave (dl-020: no tech-spec built on).

**`main` before this plan** (`repository-practice` rule 3): plan-117's last push, `634f79b9`,
pushed by the approver, read with `git ls-remote`; its CI is run 51446256521, read in the notes.

**The inventory** (read on `634f79b9`), what the rules say and what holds since plan-117:
- **The lines.** `repository-practice` rule 5 (1.10) and dl-046 P1 speak of the lines a change adds
  to a Markdown file. Since task-132 (`3b0952ef`) `check:texts` also refuses an added line of more
  than 100 characters in a `.ts` file under `src/` or `tests/`, outside `tests/fixtures/`, in the
  hooks and in the CI, with none of the Markdown exemptions. The code and `README.md` say so;
  the directive does not: the hook refuses a line under a rule that does not name it.
- **The balance.** plan-107's ruling C defined the measure (each job less its set-up steps, summed
  over both Node.js versions, the two shards within 20%) and a re-run of a miss. dl-062 D2 closed
  the shards row "only on every run of `main`". plan-117's ruling B replaced both: the sum over the
  last ten successful runs of `main`, no re-run, a single run's distance gating nothing. All three
  live in plans, a decision-log and a register row that will close; no directive says how the
  balance is read. Once it was read wrongly, on the tests' step alone: a miss was recorded as a pass
  and corrected later (plan-116 › Execution Notes 2026-12-21).
- **The minutes.** plan-107's ruling C keeps each job under 22 minutes, and dl-039 R3 sends a job
  over 25 to the approver, written in the task loops for a task's branch CI only. Nothing says what
  a job of `main` between 22 and 25 minutes asks for. None has been over 22 since task-124's split.
- **The tool.** The figures were computed by an uncommitted script from GitHub's job data; plan-117
  left a committed one out of its scope.

## Proposed outline (ruled by the approver before `submit`)

1. **The run, on the engine,** as plan-116's: this plan carries the whole run; `workflow finalize`
   records `assess` once this plan is `active`; the decision-log is added bound to the run (`memory
   add --type decision-log --workflow <this plan's id> --step governance-evolution.propose`); the
   approver's `memory approve` completes `approve`; `apply` reads complete at `approve` (W-20); this
   plan closes by `memory submit` (W-21).
2. **One decision-log, one directive.** *Recommended:* both changes in one decision-log and one
   bump, `repository-practice` 1.10 → 1.11, rules 3 and 5; `engine-practice`, `AGENTS.md`, the
   workflows, the code and the settings unchanged. *Alternative:* one decision-log per rule, two
   runs for two texts already ruled.
3. **Rule 5, the lines.** *Recommended:* what plan-117's ruling C says and task-132 built, no more:
   the rule covers a line a change adds to a Markdown file, or to a `.ts` file under `src/` or
   `tests/`; the exemptions are Markdown's and none applies to a `.ts` line; `tests/fixtures/` stays
   out of scope for both; a line of code that cannot be split goes to the approver, whose ruling
   says how the check admits it; the long lines already on `main` stay until a change touches them.
   Its in-force date for `.ts` files is 2026-12-23, the check's (task-132, plan-117 ruling C).
4. **Rule 3, the balance.** *Recommended:* a paragraph of its own, "The shards' balance", that
   writes ruling B:
   - a shard's time in a run is its jobs' durations less their set-up steps (job set-up, checkout,
     Node.js, the cache's save or restore, install, build), summed over both Node.js versions, never
     the tests' step alone;
   - the balance is the two shards' times summed over the last ten successful runs of `main`, their
     difference within 20% of the larger sum; a single run's distance gates nothing and asks no
     re-run;
   - the plan that reads `main`'s CI records the run's two times, and in the shards row while one is
     Open;
   - a change of the split starts the count again, and nothing is judged before the tenth run; a new
     test file does not, and is noted;
   - at the tenth run, or at any later one when no row is Open, a sum past 20% goes to the approver
     with the step times, on the Open row or on a new one; within 20%, an Open row closes.
5. **Rule 3, the minutes.** *Recommended:* the same paragraph keeps the per-job limits on every run
   of `main` and says what the first asks for: a job over 22 minutes adds a register row (or extends
   the Open shards row), owner claude, trigger the next `tooling-change` plan; a job over 25 goes to
   the approver when found, as dl-039 R3. *Alternative:* the two figures only, as plan-107 and
   plan-117 have them, the 22 minutes asking for nothing named.
6. **The measure's tool.** *Recommended:* no code in this run; a register row for a committed
   command that computes rule 3's figures from a run's id (owner claude, trigger the next
   `tooling-change` plan), since the definition was applied wrongly once and ten runs are to be
   summed. *Alternative:* no row, the definition in rule 3 being enough.
7. **`apply`,** by claude, on `main`: the directive at 1.11 with its Date (`doc-versioning`), its
   opening paragraph unchanged (rules 3 and 5 already reach their roles); a note on dl-046 (P1
   extended) with the decision-log's id; the register: ruling D's row to Closed, the shards row
   citing rule 3, point 6's row added; an independent review of the application. The sequencer
   unchanged: its note names dl-062's changes, and plan-117 has no entry either.

Not in this plan: a change of `check:texts` or of the CI; the 162 long lines already in the code;
`.js`, `.mjs` and `.yml` files; the shards row's closing, which waits for its tenth run.

## Steps

On `main`. Before every commit, `repository-practice` rules 2 and 5; after every commit under
`.wingfoil/`, `docs/memory/` or `docs/plans/`, `engine-practice` rule 9's reads; every push of
`main` the approver's, read as rule 3 says. Files staged by name.

1. **`assess`:** this body committed; an independent review (dl-017), re-reviewed if a decision
   changes (`engine-practice` rule 6); the approver rules the outline; `submit` (`draft → active`);
   `workflow finalize` of `assess`.
2. **`propose`:** the decision-log added bound to the run, its body with the rules' full text,
   reviewed and amended, submitted (`draft → in-discussion`).
3. **`approve`:** the approver's `memory approve`, or `memory reject`, back to `propose`.
4. **`apply`:** point 7; its independent review.
5. **Close:** dl-020, the approver's ruling recorded; the privacy check recorded; the close review;
   this plan `active → done`.

## Handoff

- **The approver:** the outline (points 2 … 7), the decision-log, dl-020's ruling and the close, the
  pushes of `main`.
- **claude (facilitator):** the plan, the decision-log, the application and the notes; never `memory
  approve` or `memory reject`, never the finalize of an approver's phase, never a push of `main`.
- **Reviewers:** separate agents (dl-017), for the outline, the decision-log, the application and
  the close.
- **Done when:** the decision-log is `ready`; `repository-practice` 1.11 holds both rules as
  approved and is reviewed; dl-046 has its note; ruling D's row is in Closed; this plan is `done`.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-23: added (`b97fcfa1`); `workflow` and `phase` set by hand to `governance-evolution` and
  `assess` (F-038, `engine-practice` rule 1).
