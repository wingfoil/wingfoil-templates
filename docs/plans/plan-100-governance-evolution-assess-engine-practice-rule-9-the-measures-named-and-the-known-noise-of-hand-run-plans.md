---
id: plan-100-governance-evolution-assess-engine-practice-rule-9-the-measures-named-and-the-known-noise-of-hand-run-plans
type: plan
title: "governance-evolution assess: engine-practice rule 9, the measures named and the known noise of hand-run plans"
status: active
workflow: "governance-evolution"
phase: "assess"
tags: ["governance","engine","known-noise"]
---

## Context

dl-059 C1, the first of the next plans the periodic retrospective named (dl-059 E2; the approver's
order of 2026-12-09, "come raccomandi" (as recommended); the order kept, not postponed while the
runner's adoption is suspended, asked by the approver on 2026-12-09): `engine-practice` rule 9
restated. A change of this repository's `.wingfoil/` is a governance change, so it runs through
`base`'s `governance-evolution` (`engine-practice` rule 1): `assess` (this plan), `propose` (the
decision-log), `approve` (the approver), `apply`. `workflow start governance-evolution` leaves
`workflow` and `phase` empty on 0.3.2 (its `--dry-run` read on `0a5a8058`, F-038), so this plan was
added with `memory add` and those fields edited by hand (rule 1), as plan-095's. `main` at
`0a5a8058` (plan-098's `active → done`), pushed by the approver; its CI read in step 1.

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
  (`7e5ad7cd`, a version bump for two removals); dl-049 moved off the ungated row with no version
  bump (`938dd325`). task-115's plan-094 row ("it leaves the list at its close") was the first
  transient entry, removed by `7e5ad7cd`. A plan can
  remove an entry; nothing lets it add one, so plan-099 read its own open run as noise in a note
  until its close (plan-099 › Execution Notes 2026-12-08).
- **What `workflow status` shows for a hand-run plan,** tried on throwaway branches of `0a5a8058`
  and `72639ede` (a plan added with `memory add`, its `workflow` and `phase` set; the branches
  removed); a main is listed from its `add`, while `draft`, to its `done`; a `kind: sub` never:
  - `tooling-change` (main): `deliver` current with every tooling task eligible (94 at
    `0a5a8058`), the frontier `tooling-delivery.plan@task:task-001…` (W-22, F-056: no status
    filter in `tooling-change` v4, entered iterations not filtered); plan-099 listed from its
    `add` (`aea23bd5`), gone at its `done` (`0c404312`);
  - `pack-release` (main): `release` current, "`pack-release.release` (no role; missing: record)",
    its sub run by hand (W-17);
  - `pack-deprecation` (main): `decide` current, "`pack-deprecation.decide` (product-owner;
    missing: record)";
  - `templates-life-cycle` (main), with `phase: pack-delivery`: `inception` current, the frontier
    `templates-inception.pack-model`, the frontmatter's `phase` not read; no plan has used it
    since the adoption;
  - `pack-cycle`, `templates-inception` and `kanban-delivery` (`kind: sub`): not listed, at any
    phase or state (`pack-cycle` tried at `charter` and at `author`).
  This plan, a `governance-evolution` main, is listed too, `assess` current.
- **What is due next:** dl-059 C2's plan (this plan's successor) runs a tooling task through a
  hand-run `tooling-change` plan (the hook); W17's `pack-cycle` plans bring no entry (a sub); a
  `pack-release` comes only for a later release of a pack (a first release runs `pack-cycle` ›
  `first-release`).
- **Rule 9's removal clause** reads "an entry that disappears is removed": a row for a kind of
  plan disappears whenever no such plan is open, so a standing row needs that clause restated.
- **The directive's first line:** no `custom/` directive has a `Precedence: <class>` line, which
  `AGENTS.md` asks of every one: the seven (`engine-practice`, `inbox-sync`, `pack-authoring`,
  `pack-compatibility`, `pack-semver`, `repository-practice`, `schema-notes`); `pack-authoring` only
  describes it, the first line after the `# ` title, as the built-ins carry it (`doc-versioning`).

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
   - **Q2, the hand-run plans' entries.** Recommended: (a) standing conditional rows in the
     `workflow status` table, "while such a plan is open", from the plan's `add` to its `done`:
     `tooling-change` (`deliver` current, every tooling task eligible; W-22, F-056) and
     `pack-release` (`release` current, no role, missing `record`; W-17); each row's "Why" names the
     known behaviour and the rule (rule 3's mapping keeps the facts in the plan's stage-close log);
     `pack-deprecation` and `templates-life-cycle` left to Q3, no plan of theirs due
     (`pack-deprecation`'s first plan tries the engine run first, `workflow start pack-deprecation
     --element pack:<id>` succeeding on 0.3.2 with only F-038's fields left empty); the
     `governance-evolution` row's "before its task runs" reworded "before its application".
     *Alternatives:* (b) no standing row, each such plan adding a transient entry (Q3); (c) the
     hand-run plans' `workflow` left empty so that the engine does not read them, against rule 1's
     "read by `workflow status` like a started one" and rule 3's mapping.
   - **Q3, the removal clause and a transient entry.** Recommended: rule 9 restated: a conditional
     row (the `governance-evolution` row, W-20, included) is removed when its `W-` entry is closed
     in `docs/wingfoil-known-behaviours.md`, or when a plan of its kind is open and the entry does
     not appear, or when a decision moves its workflow to the engine; not when no such plan is open;
     any other entry is removed when it disappears, as today. And (a) a plan that meets an entry not
     on the list, caused by a known behaviour (`W-`) or an open feedback note (`F-`) and lasting
     only while the plan runs, adds it to the table as transient, in the commit of the note that
     records the finding, its "Why" naming the behaviour and the plan, and removes it at its close:
     rule 9 authorises that edit of `.wingfoil/` outside a governance run, as it does for removals
     (task-115's plan-094 row the precedent of a transient entry). Any other new entry stays a
     finding: to the next retrospective, or to a governance change if it lasts. This does not loosen
     a pack's rule: rule 9's "finding" is the repository's own (dl-056 E7, W-16), changed here by
     its own governance, and the entry is still recorded in the note of the finding. *Alternative:*
     (b) as today, every entry by a governance change, a transient one read in the plan's notes as
     plan-099 did.
   - **Q4, the table's versions.** Recommended: a standing row added or removed bumps
     `engine-practice`'s minor version and the table's header line; a transient entry (Q3) and an
     entry removed when it disappears change neither, the plan's note recording them: `938dd325`'s
     practice made the rule, reversing `7e5ad7cd`'s bump for two removals. *Alternative:* every
     change of the table bumps the version.
   - **Q5, the subs.** Settled by the inventory: `pack-cycle`, `templates-inception` and
     `kanban-delivery` are `kind: sub` and never listed, so W17's `pack-cycle` plans bring no
     entry; no row.
   - **Q6, the register and dl-059.** dl-059 C1 settled by this plan's close (an Execution Note on
     dl-059); no register row exists for it (dl-059 D3) and none is added.
   - **Q7, the Precedence line.** Recommended: `engine-practice` 1.3 gains `Precedence: governance`
     as its first line after the `# ` title, before `**Version:**`. A custom directive may take a
     class from 4 to 7 (spec-001 §10.1; `AGENTS.md`), and the class decides only between rules not
     comparable by strictness: under `governance` it yields to the `foundation` directives of
     `base`, `software` and WingFoil's built-ins (`code-review`, `testing`, `doc-versioning`, …),
     ties with the governance packs' (`feedback`, `wingfoil-cli`, `wingfoil-channel`), a tie being
     escalated by a decision-log, and ranks above `method` (`kanban`, `definition-of-workflow`). The
     six other `custom/` directives' lines in a register row (owner approver, trigger each one's
     next change). *Alternative:* `foundation`, which would put this repository's engine rules above
     the governance packs' rules (for example `wingfoil-cli`).
3. **The application** (`apply`), after the ruling. Recommended: applied under this plan with no
   task, as `governance-evolution` › `apply` allows (only "a change too large for one session
   becomes tasks"): one directive file, no code; no test reads it, so dl-018 R2 has nothing to check
   and the checks are `lint`, `check:composition` and `check:texts`, unlike plan-095, whose `apply`
   was task-118. Content: `engine-practice` 1.3 (Q7's line; rule 9 as Q1, Q3 and Q4; the table with
   Q2's rows; the header's line); `docs/wingfoil-known-behaviours.md`'s W-17 and W-22 pointing to
   the rows; the register row of Q7 for the six others. Checks after it: `workflow list`, `lint`,
   `check:composition` and `check:texts` exit 0; `workflow status` read against the new table.
   *Alternative:* a tooling task under `tooling-change`, which would itself be the first case of
   Q2's `tooling-change` row.
4. **The checks** (dl-017, dl-039): this plan's review before the outline's gate; the
   decision-log's before `approve`; the application's and the close's before `memory submit`.

## The approver's rulings

On 2026-12-09, on `d1e19cba`, "come raccomandi" (as recommended): points 1 … 4 as recommended;
the decision-log's questions proposed as recommended: Q1 the measures named; Q2 (a) the standing
conditional rows for `tooling-change` and `pack-release`; Q3 (a) the removal clause restated and a
transient entry; Q4 the versions; Q5 settled; Q6; Q7 `Precedence: governance`, the six others in a
register row; point 3 applied under this plan with no task.

## Steps

On `main`. Before every commit, the privacy check (`repository-practice` rule 2) and `npm run -s
check:texts` on the staged diff (rule 5); after it, `npm run -s check:texts -- --base origin/main`;
after every commit under `.wingfoil/`, `docs/memory/` or `docs/plans/`, `npm run -s wingfoil --
workflow list`, `npm run -s lint` and `npm run -s check:composition` exit 0, and `npm run -s
wingfoil -- workflow status` is read against the known-noise table. Files staged by name.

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
- **Gates as packets** (`engine-practice` rule 4): each gate handed as one packet; a re-review
  when an amendment changes a decision, a rule or a scope (rule 6).
- **The approver:** rules the outline (Q1 … Q7's recommendations); rules the decision-log
  (`approve`); pushes `main`.
- **Gates:** the outline (done, `d1e19cba`), the decision-log (done, `36312d36`).
- **Done when:** the decision-log is ruled and applied, dl-059's note written, this plan `done`,
  the next plan named.

## Execution Notes

<!-- Filled while the plan runs: deviations, blockers, decisions taken, WingFoil friction
     (also recorded in docs/wingfoil-feedback/). At wave close: per tech-spec, the errata and
     rulings recorded in the wave, and the element the approver names to fold them back, or the
     ruling that none is needed (dl-020).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-09: independent review (dl-017) of `72639ede`, its tries reproduced on a throwaway
  worktree: approve after amendments; no blocker, three major (a main listed from its `add`, not
  its `submit`; the inventory and Q5 incomplete: `pack-deprecation` and `templates-life-cycle`
  listed, the subs never, Q5 settled; a standing row for a kind of plan against rule 9's removal
  clause: Q3 restates it), five minor (Q4 reversing `7e5ad7cd`'s bump; point 3 based on `apply`'s
  text, not dl-018's exception; Q3's edit of `.wingfoil/` and its precedence stated, task-115's
  plan-094 row its precedent; the missing `Precedence:` line, Q7; `workflow status` read after a
  commit) and three nits (the approver's words glossed and the order asked by the approver; the CI
  read in step 1; rules 4 and 6 in the Handoff). All applied in the commit that records this note.
  The amendments add Q7 and change Q2, Q3 and point 3: a re-review follows (`engine-practice` rule
  6).
- 2026-12-09: re-review (`engine-practice` rule 6) of `adeecac1`, the first review's eleven findings
  applied there: approve after amendments; no blocker, two major (no `custom/` directive has a
  `Precedence:` line, the first review's fact wrong: the seven named, Q7's row for the six others
  and the line's place; `pack-deprecation`'s row with no known behaviour and possibly no noise:
  left to Q3, its first plan trying the engine run), three minor (Q3's removal clause made
  precise; Q7's class explained with `foundation` as the alternative; dl-018 R2 cited rightly) and
  two nits (Q3's precedent a transient entry's; short lines reflowed). All applied in the commit
  that records this note. No further re-review: the fixes take the reviewer's own wording and
  narrow Q2's scope; the approver rules the recommendations next.
- 2026-12-09: `main`'s CI on plan-098's last push (`repository-practice` rule 3): CI 48261345536 on
  `0a5a8058`, `success`, its jobs `validate (22.12.0, 1)` 12 min 16 s, `validate (22.21.0, 1)` 12
  min 12 s, `validate (22.12.0, 2)` 5 min 31 s, `validate (22.21.0, 2)` 5 min 17 s; Pages
  48261345758 `success`. Shard 1 at 12 min, against 19 … 20 min on the two runs before
  (48254935762, 48080236497): one run, read by dl-059 D3's row as it stands.
- 2026-12-09: step 1 done: the outline ruled, this plan submitted (`4952f668`), `assess` finalized
  (`ababe041`). Step 2, `propose`: dl-060 added bound to the run (`f465c265`), its body
  (`15eca328`), submitted `draft → in-discussion` (`d3d462fe`); its review and re-review recorded
  in its notes (`0c1cc58a`, `d5b272e3`). One departure from the ruled outline, for the approver's
  `approve`: Q4's no-bump replaced by a patch bump and the Date, as `doc-versioning`
  (`foundation`, stricter) asks (dl-060 › Context).
- 2026-12-09: dl-060 approved by the approver (`36312d36`, `in-discussion → ready`): step 3,
  `approve`, done; the run read complete at once (W-20). Step 4, `apply`, under this plan with no
  task (dl-060 R7): `473f7326`, `engine-practice` 1.3 (Precedence line, rule 9 restated, the
  `tooling-change` and `pack-release` rows, the `governance-evolution` row reworded), W-17 and W-22
  pointing to their rows, the register row for the six other `custom/` directives' Precedence lines,
  dl-056's note. Independent review of `473f7326`: approve after amendments; no blocker, one major
  (rule 9's conditional-row sentence had lost Q3's "(the `governance-evolution` row, W-20,
  included)": restored), two nits (Q3's "a class … as rule 9's removals are by dl-056 E7" restored;
  dl-056's note opened "2026-12-09, plan-100:"); all applied in the commit that records this note.
  No re-review: the fixes restore the approved wording (rule 6). No version bump: the same change as
  `473f7326` (`doc-versioning`). Out of this change, a register row sorted among the `dl-` rows
  whose first id is plan-096: left to the register's next edit by a retrospective. `workflow list`
  (11 warnings), `lint`, `check:composition` exit 0; `workflow status` matches rule 9's table (this
  run listed complete, plan-010, dl-007).
- 2026-12-09: step 5, close: dl-059's note (C1 settled). Stage-close log: gates done, the outline
  (`d1e19cba`) and dl-060's approval (`36312d36`); none waiting; none open. Next plan: dl-059 C2's
  `governance-evolution` (the pre-commit hook and the evidence in the element, GOV-2 with GOV-5),
  then W17's charter of `pack-governance-pull-request-merge` (dl-059 E2).
- 2026-12-09: independent close review (dl-017, `acdb6cf7`): approve after amendments; no blocker,
  no major, two minor (steps 3 and 4 mislabelled in the apply note: fixed; this record owed before
  the submit: this note), three nits (the Handoff's gates marked done; the application's no-bump
  reading stated; W-20's "How to work with it" still saying "`apply`'s task runs under the run's
  plan", outside R7: not applied, left to W-20's next edit, the behaviour unchanged). Applied in the
  commit that records this note; no re-review, no ruling or scope changed (rule 6).
