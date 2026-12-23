---
id: plan-117-tooling-change-the-ci-s-shards-rebalanced-on-the-average-of-many-runs-the-100-character-check-on-the-code-s-added-lines
type: plan
title: "tooling-change: the CI's shards rebalanced on the average of many runs, the 100-character check on the code's added lines"
status: active
workflow: "tooling-change"
phase: "deliver"
tags: ["tooling","ci","tests"]
---

## Context

Two Open rows of `docs/owed-items.md` have as trigger "the next `tooling-change` plan", which is
this one; the approver asked for both in chat on 2026-12-23 ("ok procedi con il plan degli shard
includendo i controll delle righe oltre i 100 char"):
- **the CI's shards rebalanced again** (plan-110 › Execution Notes 2026-12-18; dl-062 D2; owner
  claude): shard 2 the heavier, past plan-107 ruling C's 20% on six runs of `main` after the two
  that reopened the row; "closed only on every run of `main` since the change, not a chosen three";
- **code lines over 100 characters** (plan-114 › close; dl-062 D3, GOV-7; owner claude), which
  `check:texts` does not read: three were caught by build reviews (task-122, task-123, task-124);
  "whether `check:texts` or ESLint's `max-len` covers `src/` and `tests/`; a tooling task".

`tooling-change` and `tooling-delivery` are hand-run (`engine-practice` rules 1 and 3): this plan
keeps the stage-close log. Added with `memory add` (`c8d8bf86`); `workflow` and `phase` set by hand
(F-038, rule 1). No wave opens here (dl-020): no tech-spec is built on. It runs between W17's two
pack cycles.

**`main`'s CI before this plan** (`repository-practice` rule 3): origin's `main` at `5a05c551`
(plan-116's `active → done`), read with `git ls-remote` on 2026-12-23; its CI run 50830766391
`success`, the longest job 15 min 2 s, the shards 3.8% apart.

**The shards, measured** on 2026-12-23 (ruling C's measure: each job less its set-up steps, summed
over both Node.js versions) on 60 successful CI runs of `main` and of branches, 2026-12-14 to
2026-12-21, all after task-124's split; the release tags' runs left out, since a tag runs other
checks. `--test-shard` deals the test files in turn by name, so a new test file moves the later
ones to the other shard: the figures below are of the 44 runs (29 of `main`) with today's 87 test
files, from 2026-12-15.

| Mean per run, both versions | Shard 1 | Shard 2 | Apart | Runs of 44 past 20% |
|---|---|---|---|---|
| Today | 1350 s | 1731 s | 22.0% | 23 |
| `kanban-exit` moved to shard 1 | 1487 s | 1594 s | 6.7% | 6 |
| `feedback-exit` moved to shard 1 | 1510 s | 1571 s | 3.9% | 5 |

- **The imbalance is systematic:** shard 2 is the heavier on 43 of the 44 runs. The two moves are
  computed on the same runs, the moved step's seconds taken as measured on shard 2's runner; on
  shard 1's they would vary with that runner's speed.
- **One run is too noisy a measure.** The two shards run on different runners, whose speed varies,
  so single runs pass 20% with either move. The row's own closing condition, every run of `main`
  within 20%, would so not be met by either. Summed over ten consecutive runs of `main` (20 windows
  of ten) the noise goes: today 18 windows pass 20%; with `kanban-exit` moved none does (the largest
  15.2%, the median 10.3%), nor with `feedback-exit` moved (12.5%, 7.6%). On all 36 runs of `main`
  among the 60, whatever their test files, the same: 20 windows of 27 today, none with either move.

**The lines, measured** at `5a05c551`: 162 lines over 100 characters in `src/` and `tests/`,
outside `tests/fixtures/`, in 59 files. adr-004 keeps ESLint to correctness and determinism, "no
style rules", and rejects a stylistic set. `check:texts` reads only the lines a change adds,
already runs in the hooks (dl-061) and in the CI, and leaves what is on `main` as it is (dl-046
P3).

## Proposed outline (ruled by the approver before `submit`)

1. **One tooling task, expected task-132** (`tooling-delivery` 7, `pack: ""`), for both rows, on its
   own branch in a worktree of its own, merged `--no-ff` on the approver's OK:
   - **The split:** `feedback-exit` moves from shard 2 to shard 1 in `ci.yml` (off tags, as today)
     and in `intake.yml`'s verify job, through `CHECK_SHARDS` (`src/intake-report.ts`); the comments
     that describe the layout follow. Every check still runs once per Node.js version. The cache is
     unchanged: `feedback-exit` selects releases shard 1 already installs, and shard 2's stay among
     shard 1's (task-124 › Design).
   - **The lines:** `check:texts` also reads the lines a change adds to a `.ts` file under `src/` or
     `tests/`, outside `tests/fixtures/`: at most 100 characters, counted as for Markdown, in the
     same three diff modes, so in the hooks and the CI with no new step. The Markdown exemptions do
     not apply to code. A long string or expression is split, a long regular expression built from
     parts; a line that cannot be split, such as a URL too long alone, goes to the approver, whose
     ruling says how the check admits it. The lines over 100 already on `main` stay until a change
     touches them. The Markdown rule and its exemptions are unchanged; the comments of
     `src/check-texts.ts` that say "Markdown" only follow.
2. **Rulings asked:**
   - **A. The split.** Recommended: **`feedback-exit` to shard 1**, one step moved, the closest of
     the two single moves. Alternatives: `kanban-exit` instead (6.7% apart against 3.9%, a small
     difference beside the noise); the test files dealt by a list of weights kept in the repository,
     which survives new files but must be maintained; a third shard, two more jobs per run.
   - **B. The measure of the balance, amending plan-107 ruling C and dl-062 D2** (its "closed only
     on every run of `main` since the change"), with a note on dl-062. Recommended: **the sum over
     the last ten successful runs of `main`**, within 20%, read by the plan that reads `main`'s CI;
     no re-run for a single run's distance. The hard gates stay on every run: each job under 22
     minutes, over 25 to the approver (dl-039 R3). After the merge the row stays Open, and each
     run's two step times are added to it; at the tenth, within 20% the row closes, past 20% it
     stays Open and goes to the approver with the step times. Afterwards, a sum past 20% opens a new
     row. A new test file does not restart the count; the row notes it. Alternative: ruling C and D2
     as they are, which the measures above show neither move meets.
   - **C. Where the lines are checked.** Recommended: **`check:texts`, on added lines**. The
     alternative, ESLint's `max-len`, reads whole files: 162 lines rewritten now, and adr-004
     amended.
   - **D. The rule's text.** `repository-practice` rule 5 speaks of Markdown files only, and a
     directive changes only through `governance-evolution`. Recommended: **a short
     `governance-evolution` plan right after this one**, whose decision-log amends dl-046 P1,
     extends rule 5 to those `.ts` files and writes ruling B's measure where the directive reads
     `main`'s CI (rule 3); a register row holds it until then. In between, the hook refuses a long
     `.ts` line citing a rule that names Markdown only: the approver's ruling here is the authority
     for it. Alternative: that plan first, the tooling after it, with no such gap.
3. **Red, the tester's** (dl-018, dl-058), before the code: `tests/ci-workflow.test.ts`,
   `tests/intake-workflow.test.ts` and `tests/intake-report.test.ts` with `feedback-exit` on shard 1
   and refused on shard 2; `tests/check-texts.test.ts` with an added `.ts` line of 101 characters
   refused and one of 100 accepted, under `src/` and `tests/`, a fixture's not read, a long line
   already there not reported, a `|` or a fence in code giving no exemption. No new test file: the
   deal of the test files stays as measured.
4. **Green, the developer's:** the files of point 1; nothing in `packs/`, `schema/`, `.wingfoil/`,
   `src/matrix.ts` or `package.json`.
5. **Checks** (dl-039): the build review; then, on the frozen commit, the branch CI `success`, every
   job's duration recorded; on Node.js 22.21.0 from a clean worktree after `npm ci` and `npm run
   build`, `validate:publication`, the golden tree in publication mode and `workflow list`. No clean
   clone: R1's trigger, a change to `src/matrix.ts`, is not met.
6. **After the merge:** `npm run build` in every clone that commits, since the hook refuses a commit
   when the build is older than the check's sources; `main`'s CI read; the lines row closed, the
   shards row's trigger rewritten as ruling B says, ruling D's row opened, the note on dl-062
   (ruling B) written.

Not in this plan: a rewrite of the 162 lines; a change of the tests' deal; a committed script for
the balance's measure; the other rows of the register.

## The approver's rulings

Given by the approver on 2026-12-23, in chat: "Come raccomandi", on the outline as reviewed and
re-reviewed (`d8c010da`). Points 1 … 6 stand as recommended:
- **A:** `feedback-exit` moves to shard 1;
- **B:** the balance is read on the sum over the last ten successful runs of `main`, within 20%,
  amending plan-107 ruling C and dl-062 D2; the shards row stays Open until the tenth run since the
  merge; the 22 and 25 minutes stay on every run;
- **C:** `check:texts` reads the lines a change adds to the `.ts` files of `src/` and `tests/`;
- **D:** a `governance-evolution` plan right after this one brings the directive in line; until
  then this ruling is the authority for the check on `.ts` lines.

## Steps

On `main` for the plan, on the task's branch for the change. Before every commit,
`repository-practice` rules 2 and 5; after every commit under `docs/memory/` or `docs/plans/`,
`engine-practice` rule 9's reads. Files staged by name.

1. **This plan:** its body committed; an independent review (dl-017), recorded here; the approver
   rules the outline, recorded here; this plan `submit` (`draft → active`).
2. **The task:** the WIP limits read; added bound to this plan; its body reviewed, `submit` (`draft
   → pending`); `backlog` by the approver; Design and start; red (the tester); green; the build
   review; the branch CI and dl-039's local list on the frozen commit; `in-review`; the approver's
   `in-review → approved` and the merge OK; merged; `main` pushed by the approver, read on origin,
   its CI read; the task `done`.
3. **The close:** the register's rows; the privacy check (`repository-practice` rule 2) of this
   plan's and the task's commits; dl-020 (no tech-spec erratum expected), the approver's ruling
   recorded; the close review; this plan `active → done`.

## Handoff

- **The approver:** the rulings A … D; the task's `backlog`, approval and merge OK; dl-020's ruling;
  the pushes of `main`; this plan's `active → done`.
- **claude (facilitator; developer of the task):** the bodies, the Design, the build, the checks and
  the notes; the tester and the reviewers are separate agents (dl-058, dl-017). It never runs
  `memory approve` or `memory reject`: it gives the approver the commands. No pull request.
- **Gates:** the outline's OK; the task's gates.
- **Done when:** `feedback-exit` runs in shard 1 of both workflows; an added `.ts` line of 101
  characters is refused by the hook and by the CI; `main`'s CI is green with every job under 22
  minutes; the lines row is closed and the shards row holds ruling B's trigger; ruling D's follow-up
  has its row; dl-062 has its note; the task and this plan are `done`.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-23: added (`c8d8bf86`); `workflow` and `phase` set by hand to `tooling-change` and
  `deliver` (F-038, `engine-practice` rule 1). Origin's `main` read at `5a05c551`, its CI run
  50830766391 `success` (Context).
- 2026-12-23: independent review of the outline (dl-017, `b7d6fce5`): approve after amendments; no
  blocker, two major (a run of `main`, 50300981117, missing from the sample and runs with other test
  files mixed in; `feedback-exit` wrongly said to bring no gain over `kanban-exit`), five minor
  (ruling B's first ten runs and its misses; dl-062 D2 named; a line that cannot be split; the gap
  before ruling D's plan; the comments of `src/check-texts.ts`) and two nits (the count with equal
  means; the estimate's runner), all applied in the commit that records this note. The measures were
  recomputed by claude, with the review's figures confirmed. Ruling A's recommendation changes from
  `kanban-exit` to `feedback-exit`: re-review (`engine-practice` rule 6).
- 2026-12-23: re-review of `cb1c05e2`: approve after amendments; the nine findings resolved, the
  figures confirmed; one minor (the note on dl-062 had no step) and one nit (how a line that cannot
  be split gets through), both applied in the commit that records this note. Wording only: no
  further re-review. Next: the approver's rulings A … D on the outline.
- 2026-12-23: the outline ruled ("Come raccomandi", The approver's rulings). Step 1's last act: this
  plan `draft → active`.
- 2026-12-23: active (`1dfcd0b6`). WIP read: 0 `in-progress`, 0 `in-review`. The task added as
  task-132 (`790b4975`), its body committed with this note, its independent review next.
- 2026-12-23: task-132's body reviewed (task-132 › Execution Notes), one major applied: point 4's
  files gain `README.md`, whose sentence on the hooks names Markdown lines only and which no point
  listed; the approver reads it with the task's `pending → backlog`. Next: `draft → pending`.
- 2026-12-23: step 2 done: task-132 `backlog` by the approver (`d08b2f99`), built, reviewed, held by
  the `hono` advisory of its first branch CI (bug-020: plan-118, plan-119, both `done`), approved
  (`22700c9b`) and merged at `3b0952ef` on the approver's OK. `main` pushed by the approver at
  `d420a734`, read with `git ls-remote`, plan-119's last push with it (dl-038 C3); its CI run
  51385592098 `success`, the longest job 17 min 14 s, no annotation (task-132 › Execution Notes).
  task-132 `done` (`a6199b3a`).
- 2026-12-23: step 3, the close. The register: the code-lines row to Closed (task-132); the shards
  row rewritten as ruling B says, with `main`'s last run on the old split (40.5%, `06cc17f7`) and
  the first of the ten since the merge (10.5%, `d420a734`), its trigger the tenth; a new row for
  ruling D's `governance-evolution` plan. The note on dl-062 written (ruling B). The build of point
  6 made in the main checkout. The privacy check (`repository-practice` rule 2) of this plan's
  commits on `main`, first parent, `c8d8bf86` … the commit that records this note, and of the task's
  branch, lines and messages: no local path, session or private name. dl-020: no tech-spec erratum
  or ruling in this plan (the CI's layout and `check:texts`, which no tech-spec describes), for the
  approver's ruling at this close. `workflow status` read against `engine-practice` rule 9:
  plan-010's run and dl-007, its standing entries, and this plan's own run, the `tooling-change`
  row, until `done`. Stage-close log: gates done, the outline's rulings A … D, task-132's `backlog`,
  approval and merge OK; open, dl-020's ruling and this plan's `active → done`.
- 2026-12-23: independent review of the close (dl-017, `038afb80`): approve after amendments; no
  blocker, major or medium, two minor (the reason plan-113's closing was reopened, dropped from the
  shards row; the removal of the branches and worktrees not named as open) and two nits (the per-job
  minutes and a later sum past 20% missing from the register; the note on dl-062 read as if the
  tenth run closed the row whatever the sum), all applied in the commit that records this note. The
  CI figures were recomputed from GitHub's data and confirmed. No decision changes: no re-review
  (`engine-practice` rule 6). For the approver at this close: dl-020's ruling, as proposed; the
  removal of `task/task-132-shards-texts` and `task/task-133-hono-lockfiles`, locally and on origin,
  with their worktrees; this plan's `active → done`.
- 2026-12-23: the approver's rulings at the close, in chat ("Come raccomandi"): dl-020, nothing to
  fold back into a tech-spec; `task/task-132-shards-texts` and `task/task-133-hono-lockfiles`, both
  merged in `main`, removed locally and from origin with their worktrees. The ref of this plan's
  last push and its CI, the second of ruling B's ten runs if `success`, are read by the next plan
  (dl-038 C3). `active → done`.
