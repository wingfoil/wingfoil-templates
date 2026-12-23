---
id: plan-117-tooling-change-the-ci-s-shards-rebalanced-on-the-average-of-many-runs-the-100-character-check-on-the-code-s-added-lines
type: plan
title: "tooling-change: the CI's shards rebalanced on the average of many runs, the 100-character check on the code's added lines"
status: draft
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
over both Node.js versions) on the last 59 successful CI runs of `main` and of branches, 2026-12-14
to 2026-12-21, all after task-124's split:

| Mean per run, both versions | Shard 1 | Shard 2 |
|---|---|---|
| The tests | 742 s | 878 s |
| The checks of one shard | 620 s | 778 s |
| The whole | 1362 s | 1656 s |

- Shard 2 is the heavier on 54 of the 59 runs: the imbalance is systematic, 294 s of mean. The
  largest movable parts are `check:runs` (470 s), `feedback-exit` (161 s), `scrum-exit` (140 s),
  `software-exit` and `kanban-exit` (139 s each).
- **`kanban-exit` moved to shard 1**, computed on the same runs: the means 1501 s and 1517 s,
  shard 2 the heavier on 31 of 59, the median distance 9.0% (today 18.0%). `feedback-exit` moved
  instead: 1524 s and 1494 s, 8.8%; both moved: 1662 s and 1356 s, 17.8%.
- **One run is too noisy a measure.** Even with the means equal, 8 of the 59 runs would pass 20%
  (26 today), because the two shards run on different runners, whose speed varies. The row's own
  closing condition, every run of `main` within 20%, would so not be met by any split. Summed over
  ten consecutive runs the noise goes. On the 35 runs of `main` among the 59 (26 windows of ten):
  with `kanban-exit` moved, no window passes 20% (the largest 13.8%, the median 6.8%); today 18 of
  the 26 do.
- The tests' own share is uneven too (shard 2's 1.18 times shard 1's): `--test-shard` deals the
  test files in turn by name, so a new test file moves every later one to the other shard. The
  balance can shift again at any new test file; ruling B's measure reads that.

**The lines, measured** at `5a05c551`: 162 lines over 100 characters in `src/` and `tests/`,
outside `tests/fixtures/`, in 59 files. adr-004 keeps ESLint to correctness and determinism, "no
style rules", and rejects a stylistic set. `check:texts` reads only the lines a change adds,
already runs in the hooks (dl-061) and in the CI, and leaves what is on `main` as it is (dl-046
P3).

## Proposed outline (ruled by the approver before `submit`)

1. **One tooling task, expected task-132** (`tooling-delivery` 7, `pack: ""`), for both rows, on its
   own branch in a worktree of its own, merged `--no-ff` on the approver's OK:
   - **The split:** `kanban-exit` moves from shard 2 to shard 1 in `ci.yml` (off tags, as today) and
     in `intake.yml`'s verify job, through `CHECK_SHARDS` (`src/intake-report.ts`); the comments
     that describe the layout follow. Every check still runs once per Node.js version. The cache is
     unchanged: `kanban-exit` selects 0.3.0 and 0.3.2, which shard 1 already installs, and shard
     2's releases stay among shard 1's (task-124 › Design).
   - **The lines:** `check:texts` also reads the lines a change adds to a `.ts` file under `src/`
     or `tests/`, outside `tests/fixtures/`: at most 100 characters, counted as for Markdown, in
     the same three diff modes, so in the hooks and the CI with no new step. No exemption: a long
     string or expression is split. The lines over 100 already on `main` stay until a change
     touches them. The Markdown rule and its exemptions are unchanged.
2. **Rulings asked:**
   - **A. The split.** Recommended: **`kanban-exit` to shard 1**, one step moved, the means 1.1%
     apart. Alternatives: `feedback-exit` instead (2.0%, no gain over it); the test files dealt by
     a list of weights kept in the repository, which survives new files but must be maintained; a
     third shard, two more jobs per run.
   - **B. The measure of the balance, amending plan-107 ruling C.** Recommended: **the sum over the
     last ten successful runs of `main`**, within 20%, read by the plan that reads `main`'s CI; a
     single run's distance is recorded with no re-run and no register entry. The hard gates stay on
     every run: each job under 22 minutes, over 25 to the approver (dl-039 R3). The shards row
     closes when the first ten runs of `main` since the merge are within 20%, and until then stays
     Open with that trigger; past 20% on such a sum, a new row. Alternative: ruling C as it is,
     with the row's "every run", which the measures above show no split meets.
   - **C. Where the lines are checked.** Recommended: **`check:texts`, on added lines**. The
     alternative, ESLint's `max-len`, reads whole files: 162 lines rewritten now, and adr-004
     amended.
   - **D. The rule's text.** `repository-practice` rule 5 speaks of Markdown files only, and a
     directive changes only through `governance-evolution`. Recommended: **a short
     `governance-evolution` plan right after this one**, extending rule 5 to those `.ts` files and
     writing ruling B's measure where the directive reads `main`'s CI (rule 3); a register row
     holds it until then. Alternative: that plan first, the tooling after it.
3. **Red, the tester's** (dl-018, dl-058), before the code: `tests/ci-workflow.test.ts`,
   `tests/intake-workflow.test.ts` and `tests/intake-report.test.ts` with `kanban-exit` on shard 1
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
   shards row's trigger rewritten as ruling B says.

Not in this plan: a rewrite of the 162 lines; a change of the tests' deal; a committed script for
the balance's measure; the other rows of the register.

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
- **Done when:** `kanban-exit` runs in shard 1 of both workflows; an added `.ts` line of 101
  characters is refused by the hook and by the CI; `main`'s CI is green with every job under 22
  minutes; the lines row is closed and the shards row holds ruling B's trigger; the task and this
  plan are `done`.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-23: added (`c8d8bf86`); `workflow` and `phase` set by hand to `tooling-change` and
  `deliver` (F-038, `engine-practice` rule 1). Origin's `main` read at `5a05c551`, its CI run
  50830766391 `success` (Context).
