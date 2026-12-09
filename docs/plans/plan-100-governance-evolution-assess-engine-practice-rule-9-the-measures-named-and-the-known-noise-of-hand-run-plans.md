---
id: plan-100-governance-evolution-assess-engine-practice-rule-9-the-measures-named-and-the-known-noise-of-hand-run-plans
type: plan
title: "governance-evolution assess: engine-practice rule 9, the measures named and the known noise of hand-run plans"
status: draft
workflow: "governance-evolution"
phase: "assess"
tags: ["governance","engine","known-noise"]
---

## Context

dl-059 C1, the first of the next plans the periodic retrospective named (dl-059 E2; the approver's
order of 2026-12-09, "come raccomandi", kept against postponing the plans while the runner's
adoption is suspended): `engine-practice` rule 9 restated. A change of this repository's
`.wingfoil/` is a governance change, so it runs through `base`'s `governance-evolution`
(`engine-practice` rule 1): `assess` (this plan), `propose` (the decision-log), `approve` (the
approver), `apply`. `workflow start governance-evolution` leaves `workflow` and `phase` empty on
0.3.2 (its `--dry-run` read on `0a5a8058`, F-038), so this plan was added with `memory add` and
those fields edited by hand (rule 1), as plan-095's. `main` at `0a5a8058` (plan-098's `active →
done`), pushed by the approver; its CI read below (Execution Notes).

**The inventory** (read on `0a5a8058`):
- **Rule 9 today** (`engine-practice` 1.2): `workflow list` and `workflow status` are read against
  the known-noise list; "an entry that is not on it is a finding, and an entry that disappears is
  removed from it (W-16, dl-056 E7)"; and "the measures … are to be scripted from git for the
  periodic retrospective after the adoption". The list has three `workflow list` rows (11
  warnings) and three `workflow status` rows (plan-010, dl-007, a `governance-evolution` run
  `complete` from `approve` to its plan's close).
- **The measures are scripted:** `npm run measures -- --since <rev> --until <rev> [--format
  json]` (task-119, merged at `8468e9ed`), read by plan-098's `explore` (the inventory of
  2026-12-09 §1); their register row closed (`c9ae4476`). Rule 9's sentence is stale (the
  inventory §4).
- **How entries were added:** each by a governance change or a tooling task under one: the table
  measured by task-115 (`9b069870`); the `governance-evolution` row by task-118 under dl-058;
  plan-079 and plan-094 removed after their close and the version 1.2 by plan-096's step 1
  (`7e5ad7cd`); dl-049 moved off the ungated row with no version bump (`938dd325`). A plan can
  remove an entry; nothing lets it add one, so plan-099 read its own open run as noise in a note
  until its close (plan-099 › Execution Notes 2026-12-08).
- **What `workflow status` shows for a hand-run plan,** tried on a throwaway branch of `0a5a8058`
  (a plan added, its `workflow` and `phase` set, submitted; the branch removed):
  - `tooling-change`: listed as an open run from its `submit`, `deliver` current with every
    tooling task eligible (94 at `0a5a8058`), the frontier `tooling-delivery.plan@task:task-001…`
    (W-22, F-056: no status filter in `tooling-change` v4, entered iterations not filtered); gone
    at the plan's `done` (plan-099, `0c404312`);
  - `pack-release`: listed, `release` current, "`pack-release.release` (no role; missing:
    record)", its sub run by hand (W-17);
  - `pack-cycle` at `charter`: not listed (`submit` asks for `phase`; with it set, the plan is
    `active` and not listed); its later phases (`author`'s `iterate_over: task` with
    `kanban-delivery`) not tried.
  `templates-life-cycle` › `pack-delivery`, `pack-deprecation` and `templates-inception` were not
  tried: no plan of theirs is due.
- **What is due next:** dl-059 C2's plan (this plan's successor) runs a tooling task through a
  hand-run `tooling-change` plan (the hook); W17's `pack-cycle` plans follow, then a `pack-release`
  for each first release. Each would meet the entries above.

**No wave opens here** (dl-020): no tech-spec is built on.

## Proposed outline (ruled by the approver before `submit`)

Each point with a recommendation.

1. **The run, on the engine,** as plan-095's (dl-058 T8): this plan carries the whole run;
   `workflow finalize` records `assess` once this plan is `active`; the decision-log is added bound
   to the run (`memory add --type decision-log --workflow <this plan's id> --step
   governance-evolution.propose`), its `created` evidence completing `propose` once it is
   `in-discussion`; the approver's `memory approve` completes `approve`; `apply` reads complete at
   `approve` (W-20, the known-noise row "A `governance-evolution` run listed `complete`"); this plan
   closes by `memory submit` (W-21).
2. **One decision-log** (expected dl-060), through `propose`, its body committed before `submit`,
   reviewed and amended while `in-discussion`. Its questions, with the proposal recommended:
   - **Q1, the measures.** Rule 9's second sentence replaced: the measures are `npm run measures
     -- --since <rev> --until <rev>` (task-119), read by every periodic retrospective's `explore`
     over its period (dl-059 K5). *Alternative:* the sentence deleted, the script named only in
     `retrospective`'s practice.
   - **Q2, the hand-run plans' entries.** Recommended: (a) standing rows in the `workflow status`
     table, one per hand-run workflow the engine lists, from the plan's `submit` to its `done`:
     `tooling-change` (`deliver` current, every tooling task eligible; W-22, F-056) and
     `pack-release` (`release` current, no role, missing `record`; W-17); each row's "Why" names
     the known behaviour and the rule (rule 3's mapping keeps the facts in the plan's
     stage-close log), and each row is removed when the behaviour disappears (rule 9 as today).
     *Alternatives:* (b) no standing row, each such plan adding a transient entry (Q3); (c) the
     hand-run plans' `workflow` left empty so that the engine does not read them, against rule 1's
     "read by `workflow status` like a started one" and rule 3's mapping.
   - **Q3, a transient entry.** Recommended: (a) a plan that meets an entry not on the list,
     caused by a known behaviour (`W-`) or an open feedback note (`F-`) and lasting only while
     the plan runs, adds it to the table as transient, in the commit of the note that records the
     finding, its "Why" naming the behaviour and the plan; it removes it at its close. Any other
     new entry stays a finding: to the next retrospective, or to a governance change if it lasts.
     *Alternative:* (b) as today, every entry by a governance change, a transient one read in the
     plan's notes as plan-099 did.
   - **Q4, the table's versions.** Recommended: a standing row added or removed bumps
     `engine-practice`'s minor version and the table's header line; a transient entry (Q3) and an
     entry removed when it disappears change neither, the plan's note recording them (`938dd325`'s
     case so made a rule). *Alternative:* every change of the table bumps the version.
   - **Q5, `pack-cycle`'s later phases.** Not tried (the inventory): recommended read at W17's
     first `pack-cycle` plan and handled by Q3 if listed, a standing row only by a later change.
   - **Q6, the register and dl-059.** dl-059 C1 settled by this plan's close (an Execution Note on
     dl-059); no register row exists for it (dl-059 D3) and none is added.
3. **The application** (`apply`), after the ruling. Recommended: content only, applied under this
   plan with no task (one directive file, no code or test: dl-018's exception, as plan-096's
   step 1 applied `engine-practice` 1.2): `engine-practice` 1.3 (rule 9 as Q1, Q3 and Q4; the
   table with Q2's rows; the header's line); `docs/wingfoil-known-behaviours.md`'s W-17 and W-22
   pointing to the rows. Checks after it: `workflow list`, `lint`, `check:composition` and
   `check:texts` exit 0; `workflow status` read against the new table. *Alternative:* a tooling
   task under `tooling-change`, which would itself be the first case of Q2's `tooling-change` row.
4. **The checks** (dl-017, dl-039): this plan's review before the outline's gate; the
   decision-log's before `approve`; the application's and the close's before `memory submit`.

## Steps

On `main`. Before every commit, the privacy check (`repository-practice` rule 2) and `npm run -s
check:texts` on the staged diff (rule 5); after it, `npm run -s check:texts -- --base origin/main`;
after every commit under `.wingfoil/`, `docs/memory/` or `docs/plans/`, `npm run -s wingfoil --
workflow list`, `npm run -s lint` and `npm run -s check:composition` exit 0. Files staged by name.

1. **`assess`, this plan:** `main`'s CI on plan-098's last push read; an independent review
   (dl-017), amended; the outline ruled by the approver; submitted (`draft → active`) and `assess`
   recorded with `workflow finalize`.
2. **`propose`:** the decision-log added bound to this run (point 1), its body committed,
   submitted (`draft → in-discussion`), reviewed and amended.
3. **`approve`:** the approver given the `memory approve` command (with `cd`, `--reason` and the
   full id) or `memory reject`; a reject goes back to `propose`.
4. **`apply`:** point 3, as ruled, reviewed.
5. **Close:** dl-059's note (Q6); the close review; `memory submit` (this plan `active → done`, the
   run closed); the next plan named (dl-059 C2's).

## Handoff

- **claude (facilitator of `assess`, `propose` and `apply`):** steps 1, 2, 4 and 5; never `memory
  approve` or `memory reject`, never a `workflow finalize` of an approver's phase. No pull
  request.
- **Reviewers (subagents):** this plan; the decision-log; the application; the close. Each
  record: the verdict, the count per severity, what was applied, or not and why (`engine-practice`
  rule 5).
- **The approver:** rules the outline (Q1 … Q6's recommendations); rules the decision-log
  (`approve`); pushes `main`.
- **Gates:** the outline (open), the decision-log (open).
- **Done when:** the decision-log is ruled and applied, dl-059's note written, this plan `done`,
  the next plan named.

## Execution Notes

<!-- Filled while the plan runs: deviations, blockers, decisions taken, WingFoil friction
     (also recorded in docs/wingfoil-feedback/). At wave close: per tech-spec, the errata and
     rulings recorded in the wave, and the element the approver names to fold them back, or the
     ruling that none is needed (dl-020).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
