---
id: plan-098-retrospective-periodic-retrospective-from-plan-061-s-close-to-the-runner-s-suspension-w10-s-close
type: plan
title: "retrospective-periodic retrospective: from plan-061's close to the runner's suspension, W10's close"
status: draft
workflow: "retrospective-periodic"
phase: "retrospective"
tags: ["process","retrospective","periodic"]
---

## Context

The periodic retrospective (dl-006 R3) that closes W10, as the approver ruled on 2026-12-08
("Sospendi, retro prima", plan-097; the sequencer 1.10): the last item of W10's order, the
runner's adoption being suspended. It is the first periodic retrospective since plan-061 (closed
on 2026-11-04, `40e3f4f9`) and the first one after this repository's adoption of its released
packs (plan-094), so the first `retrospective-periodic` run on WingFoil's engine (`engine-practice`
rules 1, 2 and 10). The workflow is `base`'s `retrospective-periodic` v1, which includes
`retrospective` v1 (`explore`, `additional-points`, `capture`, `approve`). A change of governance is
a point, ruled by its own `governance-evolution` run; a defect of WingFoil itself is a feedback note
to WingFoil (`wingfoil-cli` rule 3), not a decision.

**The model** is plan-061 (its inventory
`docs/retrospectives/2026-11-04-periodic-friction-inventory.md`, its decision-log dl-038), with the
two pack retrospectives of the period cited for the cycles they already cover: plan-078
(`governance/feedback`, plan-073 … plan-077, the inventory of 2026-11-21, dl-043) and plan-088
(`governance/wingfoil-dogfood`, plan-082 … plan-087, the inventory of 2026-11-25, dl-052).

**The run on the engine**, tried on a throwaway branch of `60563756` (WingFoil 0.3.2): this plan
added with `memory add` and its `workflow` and `phase` filled by hand (F-038, `engine-practice`
rule 1), then submitted (`draft → active`). `explore` reads complete at once, its `produces`
(`docs/retrospectives/`) existing before the run, which `engine-practice` rule 10 accepts; the
frontier is `retrospective.additional-points`, the approver's `workflow finalize … --reason`. Then
`memory add --type decision-log --tags retrospective --workflow <this plan> --step
retrospective.capture` binds the decision-log to `capture`, and its `memory submit` (`draft →
in-discussion`) moves the frontier to `retrospective.approve`, which reads "missing: selection"
until the approver's `memory approve` (routed to the approver by `workflow status`). The try
stopped before that `approve`, which the agent never runs; the plan closes by `memory submit`
(W-21). `explore`'s inventory is therefore written after `submit` and read by the approver at the
`additional-points` checkpoint, not recorded by the engine as `explore`'s output.

**Numbers** (next free on every branch when this plan was added): plan-098 (this plan), dl-059
(the retrospective's decision-log), then the governance decision-logs in order, task-119 (the
measures task, point 4), F-057 (a first note, if any), bug-018.

## Proposed outline (ruled by the approver before `submit`)

Each point with a recommendation.

1. **Scope, period and names.** Recommended: the scope `periodic`; the inventory
   `docs/retrospectives/<YYYY-MM-DD>-periodic-friction-inventory.md`, dated the day it is
   committed; dl-059 "Retrospective periodic <YYYY-MM-DD>". The period runs from 2026-11-05
   (plan-061's close, `40e3f4f9`) to plan-097's close (`f165a8a8`, 2026-12-08).
2. **The sources.** Recommended:
   - **mined here:** plan-062 … plan-072, plan-075, plan-079 … plan-081 and plan-089 … plan-097,
     their tasks, bugs (bug-016, bug-017) and pack-releases (prel-009 … prel-012); the
     decision-logs written in the period (dl-038 … dl-058) as ruled; the rows added to and closed
     in `docs/owed-items.md` since `40e3f4f9`; the known behaviours W-15 … W-22 and the notes
     F-043 … F-056; the git log and the public CI runs of the period;
   - **cited, not mined again:** the cycles of `governance/feedback` (plan-073 … plan-078) and
     `governance/wingfoil-dogfood` (plan-082 … plan-088) from their inventories, their points
     carried over only where the periodic view changes them;
   - **not sources:** dl-007 and plan-010, pending since before the period, except as point 6.
3. **The candidates** the inventory starts from (`explore` confirms, corrects or drops each, citing
   its source, and adds what it finds), what went well beside what went wrong (dl-006 R5):
   - `+`: the adoption of the released packs (plan-094) with `check:composition` guarding the
     composed region; the pack release round under `check:release` (plan-089, plan-090); two
     packs cycled, published and retrospected (plan-073 … plan-088); the first engine runs ending
     as their plans said (plan-095's `governance-evolution`, plan-096's `pack-ingest`); every
     element reviewed, the close reviews reproducing the tries (plan-097);
   - `−`: the engine's gaps met only by trying (F-054 … F-056), one of them suspending a ruled
     adoption (plan-097); the known-noise list kept by hand (W-16, W-20); prose lines committed
     over the limit without the guard (`d0432a31`, fixed in `95a74227`) and a rewrap touching a
     frontmatter (`c9e52832`, fixed in `a371b358`), both after `check:texts`, which runs after
     the commit; `main`'s CI read only by the next plan; plan-010 and dl-007 still pending;
   - `WF`: F-053 … F-056 are in the inbox; `explore` checks whether any other friction of the
     period is a WingFoil defect not yet noted;
   - `GOV`: the measures of dl-056 E7 (point 4); a check before the commit (a hook or a staged
     mode of `check:texts`) in place of discipline; others only as `explore` finds them.
4. **The measures** (dl-056 E7, E12; the register's row "the periodic retrospective after the
   adoption"). Recommended: (a) task-119 (`tooling-delivery`, `pack: ""`, hand-run with
   `engine-practice` rule 3's mapping) scripts each element's time in each state and each gate's
   wait from git, hosted by this plan, opened right after `submit` and merged into `main` on the
   approver's OK before `explore` closes, so that the inventory reads its output; its row closed
   at this plan's close. Alternative (b): the measures computed once by hand in `explore`, the
   row's trigger moved to the next periodic retrospective; not recommended, dl-056 E7 asks for a
   script.
5. **The register** (dl-031 R3, dl-036 R1). Recommended: one line per open row (31 on `main` at
   `60563756`, recounted in `explore`), each with keep, assign or drop and its reason; the rows
   whose trigger is the periodic retrospective (after the adoption) fall due here, among them
   `scrum`'s open point 2 shared by `kanban`'s point 4; each is proposed on its merits, not kept by
   default. dl-059's Debts rule the table; `docs/owed-items.md` is changed at this plan's close.
6. **Changes of governance.** Recommended: each kept `GOV` candidate is one decision-log under
   `governance-evolution`, numbered after dl-059, opened by its own plan after this one (rules 1
   and 2: one run per plan); none ruled or applied here. dl-007 and plan-010: proposed to the
   approver as a point (rule, close or keep with a trigger), since they have stayed on the known
   noise since the adoption.
7. **WingFoil-side points.** Recommended: only as feedback notes in the inbox (`svc-018`), each
   reproduced with WingFoil 0.3.2 alone, numbered from F-057, one ledger row each, with its
   known-behaviours entry (`wingfoil-cli` rule 3), committed on `main` by this plan; none if none
   survives `explore` and the checkpoint.
8. **W10's close.** Recommended: at this plan's close, the sequencer 1.11 (W10 `done`, its state
   row; W17 next, before W11; M3's lead line), an Execution Note on dl-006 (R3 met for the period)
   and one on dl-056 (the first periodic retrospective after the adoption, E7's measures); the
   next plan named: W17's first `pack-cycle` › `charter`, for `pack-governance-pull-request-merge`
   (dl-049 D8), unless dl-059 rules otherwise.
9. **Where the work runs.** Recommended: on `main`, as plan-095 … plan-097; task-119 on its own
   branch `task/task-119-<slug>` from `main`, merged `--no-ff` on the approver's OK. No change
   under `packs/` or `.wingfoil/` here; `src/` only inside task-119.

## Steps

On `main`. Before every commit, the privacy check (`repository-practice` rule 2) and, after it,
`npm run -s check:texts -- --base origin/main`; after every commit under `.wingfoil/`,
`docs/memory/` or `docs/plans/`, `npm run -s wingfoil -- workflow list`, `npm run -s lint` and
`npm run -s check:composition` exit 0. Files staged by name.

1. **This plan:** an independent review (dl-017), amended; the outline ruled by the approver;
   submitted (`draft → active`).
2. **The measures:** task-119 as point 4 rules, its own review and gates.
3. **`explore`:** the inventory, its own review, committed; the approver handed the
   `additional-points` checkpoint (`workflow finalize … --reason`, the points to add).
4. **`capture`:** dl-059 added bound to `retrospective.capture`, its body committed, submitted
   (`draft → in-discussion`), reviewed and amended; the notes of point 7, if any.
5. **`approve`:** the approver given the `memory approve` command (with `cd`, `--reason` and the
   full id) or `memory reject`; a reject goes back to `capture`.
6. **Close:** the register as dl-059 rules; point 8; the close review; `memory submit` (this plan
   `active → done`); the next plan named.

## Handoff

- **claude (facilitator):** steps 1 … 4 and 6; never `memory approve` or `memory reject`, never a
  `workflow finalize` of an approver's phase. No pull request.
- **Reviewers (subagents):** this plan; task-119; the inventory; dl-059; the close. Each record:
  the verdict, the count per severity, what was applied, or not and why.
- **The approver:** rules the outline; task-119's gates and merge; the `additional-points`
  checkpoint; dl-059; pushes `main`.
- **Gates:** the outline (open), task-119's (open), `additional-points` (open), dl-059 (open).
- **Done when:** dl-059 is approved, the register changed as it rules, W10 closed in the
  sequencer, this plan `done`, the next plan named.

## Execution Notes
