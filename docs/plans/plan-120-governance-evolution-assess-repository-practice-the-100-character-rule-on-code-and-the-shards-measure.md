---
id: plan-120-governance-evolution-assess-repository-practice-the-100-character-rule-on-code-and-the-shards-measure
type: plan
title: "governance-evolution assess: repository-practice, the 100-character rule on code and the shards' measure"
status: active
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
  balance is read. It was read wrongly twice, on the tests' step alone, in plan-115 and plan-116;
  one was a miss recorded as a pass (plan-116 › Execution Notes 2026-12-21).
- **The minutes.** plan-107's ruling C makes 22 minutes per job a hard gate of the task's branch CI;
  dl-039 R3 has every task record its branch CI's durations and the closing plan `main`'s, and sends
  a job over 25 to the approver. plan-117's ruling B keeps both on every run. No rule in force says
  what a job of `main` between 22 and 25 minutes asks for; dl-059 D3 made a shard-1 job over 22 on
  `main` a trigger for the shards' rebalancing, in a row now closed. None has been over 22 since
  task-124's split (the longest 20 min 19 s, run 50473996279).
- **The tool.** The figures were computed by a script that is not committed *(unrecorded)*;
  plan-117 left a committed one out of its scope.

## Proposed outline (ruled by the approver before `submit`)

1. **The run, on the engine,** as plan-116's: this plan carries the whole run; `workflow finalize`
   records `assess` once this plan is `active`; the decision-log is added bound to the run (`memory
   add --type decision-log --workflow <this plan's id> --step governance-evolution.propose`); the
   approver's `memory approve` completes `approve`; `apply` reads complete at `approve` (W-20); this
   plan closes by `memory submit` (W-21).
2. **One decision-log, one directive.** *Recommended:* everything in one decision-log and one bump,
   `repository-practice` 1.10 → 1.11, rules 3 and 5; `engine-practice`, `AGENTS.md`, the workflows,
   the code and the settings unchanged. Rulings B and C are already given and are written down here;
   what is marked **new** in points 4, 5 and 6 goes beyond ruling D and is asked now.
   *Alternative:* one decision-log per rule, two runs.
3. **Rule 5, the lines.** *Recommended:* what plan-117's ruling C says and task-132 built, no more:
   the rule covers a line a change adds to a Markdown file, or to a `.ts` file under `src/` or
   `tests/`; the exemptions are Markdown's and none applies to a `.ts` line; `tests/fixtures/` stays
   out of scope for both; a line of code that cannot be split goes to the approver, whose ruling
   says how the check admits it; the long lines already on `main` stay until a change touches them.
   Its in-force date for `.ts` files is 2026-12-23, the check's (task-132, plan-117 ruling C).
4. **Rule 3, the balance.** *Recommended:* a paragraph of its own, "The shards' balance".
   - **As ruling B says:** a shard's time in a run is its jobs' durations less their set-up steps
     (job set-up, checkout, Node.js, the cache's save or restore, install, build), summed over both
     Node.js versions, never the tests' step alone. A clarification, not ruling B's text: the
     closing "Post" steps stay in, as in the register's figures. The balance is the two shards'
     times summed over the last ten successful runs of `main`, their difference within 20% of the
     larger sum. A single run's distance gates nothing and asks for no re-run. A new test file does
     not restart the count and is noted.
   - **New, which runs count:** the CI runs of pushes of `main` that end in `success`, read by a
     plan or not, a re-run counted once by its latest attempt; not a tag's run, nor a failed or
     cancelled one. The window is computed from GitHub's job data; the plan that reads `main`'s CI
     records the run's two times in its notes, and in the shards row while one is Open.
   - **New, what restarts the count:** a change of the split, that is a check step added, removed or
     moved between the shards, or another way of dealing the test files. The first run counted is
     the one that includes the change's merge; nothing is judged before the tenth. An Open row stays
     Open through a restart, and is judged at the new count's tenth run.
   - **New, after the tenth run:** each successful run is judged on the latest ten. Within 20%, an
     Open row closes. Past 20%, the miss goes to the approver, once per count, with the step times,
     on the Open row or, when none is, on a new one; the row then stays Open, its times added, until
     the sum over the latest ten runs is within 20% or the approver rules otherwise. *Alternative:*
     after a miss, only a new split or the approver's ruling closes the row.
5. **Rule 3, the minutes (new).** *Recommended:* on every run of `main`, a job over 22 minutes adds
   a register row of its own, or extends that row while it is Open: owner claude, trigger the next
   `tooling-change` plan, never merged into the shards row, which closes on the balance; a job over
   25 goes to the approver when found, as dl-039 R3. A task's branch CI is unchanged: 25 minutes in
   the task loops, 22 where the task's Acceptance says so. *Alternatives:* a row only at the second
   job over 22 within ten runs, since runners vary; or the two figures alone, the 22 minutes asking
   for nothing named on `main`.
6. **The measure's tool (new).** *Recommended:* no code in this run; a register row for a committed
   command that computes rule 3's figures from the runs' ids (owner claude, trigger the next
   `tooling-change` plan), since the measure was read wrongly twice and ten runs are to be summed.
   *Alternative:* no row, the definition in rule 3 being enough.
7. **`apply`,** by claude, on `main`: the directive at 1.11 with its Date (`doc-versioning`), its
   opening paragraph unchanged (rules 3 and 5 already reach their roles); a note on dl-046 (P1
   extended) and, for point 5, on dl-039 (R3), each with the decision-log's id; the register:
   ruling D's row to Closed, the shards row citing rule 3, point 6's row added; an independent
   review of the application. The sequencer unchanged: its note names dl-062's changes, and plan-117
   has no entry either.

Not in this plan: a change of `check:texts` or of the CI; the 162 long lines already in the code;
`.js`, `.mjs` and `.yml` files; the shards row's closing, which waits for its tenth run.

## Steps

On `main`. Before every commit, `repository-practice` rules 2 and 5; after every commit under
`.wingfoil/`, `docs/memory/` or `docs/plans/`, `engine-practice` rule 9's reads; every push of
`main` the approver's, read as rule 3 says. Files staged by name.

1. **`assess`:** this body committed; `main`'s CI on `634f79b9` read (and, after each later push of
   `main` this plan makes, its run), its shards' times added to the shards row; an independent
   review (dl-017), re-reviewed if a decision changes (`engine-practice` rule 6); the approver rules
   the outline; `submit` (`draft → active`); `workflow finalize` of `assess`.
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
  approved and is reviewed; dl-046 has its note, and dl-039 its own if point 5 is ruled so;
  ruling D's row is in Closed, and point 6's row added if ruled so; this plan is `done`.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-23: added (`b97fcfa1`); `workflow` and `phase` set by hand to `governance-evolution` and
  `assess` (F-038, `engine-practice` rule 1).
- 2026-12-23: independent review of the outline (dl-017, `61721bc4`): approve after amendments; no
  blocker or major; three medium (points 5 and 6 not marked as beyond ruling D; the restart of the
  count at a change of the split added without saying so and not defined; the row's life after a
  miss unworkable), seven minor (which runs count; where the times live; the 22 minutes on a branch;
  a row of its own for a job over 22; dl-039 R3's and dl-059 D3's parts in Context; the runs of this
  plan added to the shards row, with dl-039's note; two wrong readings, not one) and two nits (the
  "Post" steps; the script *(unrecorded)*), all applied in the commit that records this note. The
  alternative of a row at the second job over 22 minutes is added to point 5 as the review
  suggests. Points 4 and 5 change: re-review (`engine-practice` rule 6).
- 2026-12-23: re-review of `ed154186`: approve after amendments; the 12 findings resolved; no
  blocker, major or medium, three minor ("until ten runs are within 20%" readable as a test of each
  run; a restart while a row is Open; a second job over 22 minutes while its row is Open) and two
  nits (the "Post" steps named as a clarification of ruling B; "Done when" behind point 7), all
  applied in the commit that records this note. They state the evident intent and change no
  recommendation: no further re-review (`engine-practice` rule 6). Next: the approver's rulings on
  the outline.
- 2026-12-23: `main`'s CI on `634f79b9` (plan-117's last push, the ref read with `git ls-remote`),
  run 51446256521 `success`, no annotation: `validate (22.12.0, 1)` 10 min 33 s, `(22.12.0, 2)` 14
  min 10 s, `(22.21.0, 1)` 10 min 24 s, `(22.21.0, 2)` 11 min 29 s, each under 22 minutes; the audit
  steps `success`; the shards (each job less its set-up steps, summed over both Node.js versions)
  1230 s and 1506 s, 18.3% apart, the second of ruling B's ten runs, added to the register's shards
  row; the two together 2.0% apart. Pages 51446256572 `success`.
- 2026-12-23: the outline ruled by the approver, in chat ("Come raccomandi"): points 1 … 7 as
  recommended, the new parts of points 4, 5 and 6 included (which runs count, what restarts the
  count, the row after the tenth run, a row for a job of `main` over 22 minutes, a row for a
  committed command). This plan `draft → active`, then `assess` recorded with `workflow finalize`.
- 2026-12-23: active (`assess` recorded with `workflow finalize`, `7b324952`). dl-065 added bound to
  the run (`099920f9`), its body (`2a47f4e7`), its review and re-review recorded in it; submitted
  next: `propose` complete, `approve` current. Stage-close log: done, the outline; waiting, dl-065's
  `in-discussion → ready` by the approver; open, dl-020's ruling and this plan's `active → done`.
- 2026-12-24: dl-065 approved by the approver (`f4e7b1b8`, `in-discussion → ready`): `approve`
  complete, and `apply` reads complete with it (W-20). `apply` on `main`, by claude, in the commit
  that records this note: `repository-practice` 1.11 (rules 3 and 5, dl-065 R1 and R2, the date of
  R2's last sentence 2026-12-24); the notes on dl-046 and dl-039; `docs/owed-items.md`: ruling D's
  row in Closed, the shards' row citing rule 3 with its count kept (no run of `main` since
  `634f79b9`, nothing pushed), the row of dl-065 R3 added in Open. Its independent review next.
- 2026-12-24: independent review of the application (dl-017, `51788f11`): approve after amendments;
  the directive equal to dl-065's R1 and R2 word for word, by script; no blocker, major or medium;
  one minor (the shards row's trigger named the tenth run since `3b0952ef`, wrong after a restart of
  the count) and one nit (the words "amending plan-107 ruling C and dl-062 D2" dropped from that
  row), both applied in the commit that records this note; a second nit, a short line that is
  dl-065's own, left. No decision changes: no re-review (`engine-practice` rule 6). `apply` done.
- 2026-12-24: step 5, the close. dl-020: no tech-spec erratum or ruling in this plan (two rules of a
  directive, which no tech-spec describes), for the approver's ruling at this close. The register:
  ruling D's row in Closed, dl-065 R3's row in Open, the shards' row at 2 of 10. Numbers: dl-065
  used, none reserved. The privacy check (`repository-practice` rule 2) of this plan's commits,
  `b97fcfa1` … the commit that records this note, lines and messages: no local or scratch path,
  private repository, project or session. `workflow status` read against `engine-practice` rule 9:
  plan-010's run and dl-007, its standing entries, and this plan's own run, complete, until `done`.
  Stage-close log: gates done, the outline and dl-065's `in-discussion → ready`; open, dl-020's
  ruling and this plan's `active → done`; `main` pushed once, after it, its ref and CI read by the
  next plan (dl-038 C3), the third of the ten runs if `success`.
- 2026-12-24: independent review of the close (dl-017, `c7277581`): approve; no finding above two
  nits, both applied by this note: the privacy check covers this commit too, and the commits after
  it are checked as they are made; open for the approver: dl-020's ruling, this plan's `active →
  done`, the push of `main`. The figures of the two runs were recomputed from GitHub's job data and
  confirmed.
- 2026-12-24: the approver's ruling at the close, in chat ("Come raccomandi"): dl-020, no tech-spec
  erratum. The ref of this plan's last push and its CI, the third of the ten runs if `success`, are
  read by the next plan (dl-038 C3). `active → done`.
