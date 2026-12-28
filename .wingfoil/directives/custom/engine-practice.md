---
id: engine-practice
name: engine-practice
type: directive
kind: custom
title: "Engine practice: runs, gates, reviews, identity and standing approvals"
tags: [custom, wingfoil, engine, governance, review]
---

# Directive — Engine practice: runs, gates, reviews, identity and standing approvals

Precedence: governance

**Version:** 1.3.11 · **Date:** 2026-12-28 · **Checked against:** `wingfoil@0.3.2`

Global. Applies to every role, human or agent, that runs a workflow, reviews, or hands a gate to the
approver (dl-056 E2). Its rules are the approver's decisions of 2026-11-16 for this repository's
adoption of its released packs (dl-056 E1), numbered so that a standing approval cites one; rules 1
and 2 amended by dl-058 T8 (1.1); the known noise kept by rule 9 (1.2); rule 9 restated, its
standing rows for hand-run plans and its transient entries, and this directive's precedence class by
dl-060 (1.3).

## Rules

1. **Runs on the engine.** A run is tracked by WingFoil's engine wherever 0.3.2 can run it; no
   phase or state is kept by hand beyond rule 3's mapping, and `docs/owed-items.md` is kept (dl-031
   R6). These run on the engine, each from its first run after the adoption's merge into `main`
   (dl-056 E3): `bug-ingest`, `decision-log-ingest`, `adr-ingest`, `pack-ingest` (dl-050 D3),
   `wingfoil-release-intake` and `retrospective-periodic`. A governance decision-log runs through
   `base`'s `governance-evolution`, one run per decision-log; another through `base`'s
   `decision-log-ingest` (dl-055 Q3). A plan whose workflow `workflow start` cannot fill (F-038) is
   added with `memory add`, its fields edited by hand, then read by `workflow status` like a
   started one. The other kept workflows, wherever they are included (`tooling-change` with
   `tooling-delivery`, `kanban-delivery`, `pack-deprecation`, `templates-inception`, and
   `pack-release-cycle`, run by hand from `pack-release` and `pack-cycle` › `first-release`,
   W-17), are hand-run with rule 3's mapping (dl-056 E4) until a decision moves them to the
   engine. A plan whose type has no `waiting` state (this repository's `plan`, dl-055 Q4) closes
   by `memory submit` (`active → done`), an engine run's plan included: `workflow end` refuses it
   (W-21, dl-058 T8).
2. **One run or stage per plan.** A plan covers one run of a workflow the engine runs, or one
   stage of a hand-run one (dl-058 T8, rewording dl-056 E1's "one stage per plan"); it is written
   before its work; the independent reviewer of dl-017 checks the work before every gate.
3. **The hand-run mapping.** `pack-cycle`, `pack-release` and `templates-life-cycle` ›
   `pack-delivery` stay hand-run until a released WingFoil has `workflow transfer` and runs an
   include that binds the element its run creates (W-17, dl-056 E9). Each hand-run plan records in
   its stage-close log the phase it is in, the evidence of each `produces` and the gate it waits
   on, so that the engine's later adoption of the run (`workflow adopt`, its `--apply` the
   approver's) has the facts (dl-056 E4).
4. **Gates as packets.** Every gate goes to the approver as one packet: the step, the ask, the
   recommendation, the evidence, the standing rule it relies on if any, and the full command. A
   plan keeps a stage-close log of the gates done, waiting and open, naming no session or tool
   (`repository-practice` rules 1 and 2).
5. **The review's record.** Every review before a gate is recorded in the reviewed element's
   Execution Notes: the verdict, the count of findings per severity, the commit that fixes them,
   and what was applied, or not and why (dl-017 R3, dl-056 E10).
6. **When a re-review is due.** A build fix is re-reviewed as dl-017 R2 says. An amended document
   or configuration is re-reviewed when an amendment changes a decision, a rule, a scope, a
   workflow's behaviour or a check; wording, line wraps and citations may skip it, the notes saying
   so (dl-056 E8).
7. **Whose identity.** The agent is credited by `Co-Authored-By` and listed in `dna.yaml`
   `team.agents` with its email and `approval_authority: false` (dl-056 E6). It never runs a
   command whose commit or tag carries the approver's identity: a `memory approve` or `memory
   reject`, a tag, a publication (`publish:pack`), a pack's activation, a push of `main`. The
   approver runs `publish:pack --report` and the agent reads the report into the pack-release's
   Publication; the approver pushes a pack-release's approval commit and the agent reads `main`'s
   CI on it. WingFoil 0.3.2 does not enforce it, every commit carrying the approver's git identity:
   it holds by discipline until the author question is reopened after WingFoil v0.4 (dl-056 E11).
8. **Standing approvals.** Only these two, each a command the approver runs in the approver's own
   shell, the agent's packet citing the rule (dl-056 E5):
   - **SA-1:** a task's `in-review → approved`, when dl-039's evidence is green and its build
     review approves with no open finding;
   - **SA-2:** a pack-release's `releasing → released` (`pack-release-cycle` ›
     `approve-publication`), when `check:release` passes on the frozen commit, its `validate`
     review approves and `main`'s CI is green on the frozen commit. `publish:pack --report`, the
     approval commit's push and the tags stay case by case.
   Anything else, an intake report included, is ruled case by case.
9. **Known noise.** `workflow list` and `workflow status` are read against the list below; an entry
   that is not on it is a finding (W-16, dl-056 E7). A standing row is one added by a governance
   change, conditional or not; a transient entry is one a plan adds under this rule. A conditional
   row (the `governance-evolution` row, W-20, included) is removed when its `W-` entry is closed in
   `docs/wingfoil-known-behaviours.md`, or when the row's condition holds (a plan of its kind open
   at the phases the row names) and the entry does not appear, or, for a hand-run workflow, when a
   decision moves it to the engine; not when the condition does not hold; any other entry is removed
   when it disappears. A plan that meets an entry not on the list, caused by a known behaviour
   (`W-`) or an open feedback note (`F-`) and lasting only while the plan runs, adds it to the table
   as transient, in the commit of the note that records the finding, its "Why" naming the behaviour
   and the plan, and removes it at its close: an edit of `.wingfoil/` of a class bounded and
   pre-authorised by dl-060, as rule 9's removals are by dl-056 E7, so `governance-evolution` is not
   bypassed. Any other new entry stays a finding, to the next retrospective, or to a governance
   change if it lasts. A standing row added, or a conditional row removed, bumps this directive's
   minor version, its Date and the table's header line; a non-conditional entry removed when it
   disappears, or a transient entry added or removed, bumps the patch version (1.3 → 1.3.1) and the
   Date, not the header line (`doc-versioning`); a transient entry's addition and its removal are
   each bumped, unless both fall in the same commit (dl-060 R3, R4). The measures (each element's
   time in each state, each gate's wait) are `npm run measures -- --since <rev> --until <rev>`
   (task-119), read by every periodic retrospective's `explore` over its period (dl-059 K5, dl-060
   R1).
10. **Retrospectives.** A retrospective's friction inventory is
    `docs/retrospectives/{date}-{scope}-friction-inventory.md`, its scope `periodic` or the pack
    element's id (`pack-<axis>-<name>`); `base`'s `retrospective_path` stays at its default and
    `explore`'s evidence, the inventories already there, is accepted. `retrospective-periodic` runs
    before WingFoil's release planning and after any pack-deprecation; its start at an intake
    stays in `wingfoil-release-intake` (dl-029 T1, dl-055 Q3).
11. **The workflows composed and unused.** These are composed by the packs and never started here
    (dl-055 Q4, A10): `software`'s `release`, `release-submit`, `release-publishing`,
    `inception`, `specification`, `end-of-life` and `sw-life-cycle`; `methodology/kanban`'s
    `delivery`, `release-flow` and `work-item`; `governance/feedback`'s `feedback-ingest`,
    `feedback-review`, `feedback-item`, `feedback-bug-route` and `feedback-bug-item`. This
    repository's life cycle is `templates-life-cycle`; its tasks run through `kanban-delivery`
    and `tooling-delivery`; its releases are `pack-release`s, not `release`s (dl-001).

## Known noise

Measured on 2026-12-02 on the adopted configuration (task-115), with `templates-life-cycle`; the
`governance-evolution` row added on 2026-12-03 (task-118); plan-079 and plan-094 removed on
2026-12-03, after their close, and dl-049 from the ungated row once plan-096's run carries it; the
`tooling-change` and `pack-release` rows added on 2026-12-09 (dl-060).

`npm run -s wingfoil -- workflow list`: exit 0, 11 warnings.

| Count | Code | Where | Why it is noise |
|---|---|---|---|
| 5 | `W_WORKFLOW_UNBOUND_TOKEN` | `pack-cycle` › `charter` (`frontmatter.required`) and `activate` (two checks on the first version's tag and catalog entry); `pack-release-cycle` › `prepare` (`frontmatter.required`) and `validate` (the Validation section) | Prose `checks` read by the reviewer, with no binding in 0.3.2 |
| 1 | `W_PHASE_PRODUCES_OWNER_IMPLICIT` | `pack-release-cycle` › `prepare`, `packs/{pack_path}/CHANGELOG.md` | The CHANGELOG has no Memory owner to name |
| 5 | `W_PHASE_EXIT_STATE_UNDETERMINED` | `pack-release-cycle` › `approve-publication`; `kanban-delivery` and `tooling-delivery` › `review` and `deliver` | The state walk cannot deduce the exit state of a loop over elements or of a gate it reaches by `submit` |

`npm run -s wingfoil -- workflow status`: exit 0.

| Entry | Why it is noise |
|---|---|
| plan-010 listed as an open `decision-log-ingest` run, `capture` missing `record` | A plan `active` and held by hand since before the adoption, written for this repository's `decision-log-ingest`, which the packs' replaced |
| dl-007 listed as ungated, `in-discussion`, routed to the approver | A real pending ruling, held by the approver, carried by no open run |
| plan-125's tasks (task-135 the first) listed as ungated, `pending` or `in-review`, routed to the approver | Transient (plan-125): the `author` phase and `kanban-delivery` run by hand and `workflow status` lists no hand-run plan (W-17), so no open run carries their approvals; removed at the plan's close |
| A `governance-evolution` run listed `complete` from `approve` until its plan's close | `apply` has no action and its `produces` (`.wingfoil/`, `AGENTS.md`) exist, so the engine reads it complete before its application (W-20, dl-058 T8) |
| A `tooling-change` plan listed while open, `deliver` current, every tooling task eligible | The tooling loops are hand-run (rule 3's mapping keeps the facts in the plan's stage-close log): an `iterate_over` include cannot take a new element, so the engine lists every task as eligible (W-22, F-056; dl-060 R2) |
| A `pack-release` plan listed while open, `release` current, no role, missing `record` | `pack-release-cycle` runs by hand without an include (rule 3's mapping keeps the facts in the plan's stage-close log), so no step records the element (W-17; dl-060 R2) |
