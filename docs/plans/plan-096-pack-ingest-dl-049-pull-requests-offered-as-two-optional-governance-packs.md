---
id: plan-096-pack-ingest-dl-049-pull-requests-offered-as-two-optional-governance-packs
type: plan
title: "pack-ingest: dl-049, pull requests offered as two optional governance packs"
status: draft
workflow: "pack-ingest"
phase: "capture"
tags: ["pack-ingest","pack","governance","pull-request"]
---

## Context

The first `pack-ingest` run on WingFoil's engine (`engine-practice` rules 1 and 2), for dl-049,
the request for two optional governance packs: `governance/pull-request-merge` and
`governance/pull-request-conversation`. dl-049 was captured before the adoption, by plan-079
(this repository's `decision-log-ingest`, `capture`, 2026-11-20 … 2026-11-23), reviewed and
amended while pending; dl-050 D4 moves its remaining steps (`rule`, `vision`, `hand-off`) to
`pack-ingest`, and the approver set their place on 2026-11-23 (plan-081, the sequencer 1.8):
after the intake that raises the pin, which plan-091 did. This plan covers the whole run.

**Binding the captured request.** dl-049 has no `add` commit in this run, so `capture` cannot
complete from its `produces`. WingFoil 0.3.2's `workflow adopt --step pack-ingest.capture
--element decision-log:<dl-049> --reason …` records it as created by `capture` (an empty commit,
`WingFoil-Adopted`; only `--plan --apply` needs the approver). Tried on a scratch worktree of
`61b4214f`: `capture` complete, `rule` current, its `memory approve` routed to the approver.

**`main`'s CI before this plan** (`repository-practice` rule 3): `61b4214f`, plan-095's close,
pushed by the approver; CI 47128269292 `success`, `validate (22.12.0, 1)` 13 min 35 s,
`(22.12.0, 2)` 4 min 27 s, `(22.21.0, 1)` 16 min 5 s, `(22.21.0, 2)` 6 min 26 s, none over 25
minutes; Pages 47128269868 `success`.

**The approver's ruling of 2026-12-03 on what follows.** The runner shared by the approver's
projects is adopted after this run and before the pull-request packs' charters, and this
repository conducts its adoption itself (a register row, step 1). `hand-off` names the charter
plans in that light.

## Steps

1. **plan-079's close** (facilitator). An Execution Note: `capture` done on 2026-11-23, the
   remaining steps carried by this plan (dl-050 D4); `memory submit` (`active → done`, W-21). Its
   entry leaves `workflow status`, so `engine-practice`'s known noise loses plan-079 from its
   first row, and the plan-094 row, gone since plan-094's close, is removed (rule 9). The
   register gains the runner's row (owner claude, trigger this plan's close). `workflow list`,
   `lint` and `check:texts` exit 0.
2. **dl-049 read against today's catalog** (facilitator). Written before `base` 2.1.0 and
   `software`, `scrum`, `kanban` 1.1.0 were published (plan-090), before the adoption
   (dl-055 … dl-057) and dl-058's `tester`. What no longer holds is amended while pending with a
   note; a change of a proposed ruling is listed for the approver, not made.
3. **Independent review** (dl-017) of this plan and of dl-049 as amended; findings applied and
   recorded (`engine-practice` rule 5), a re-review when rule 6 asks for one.
4. **The run bound** (facilitator). `memory submit` this plan (`draft → active`); `workflow adopt`
   dl-049 into `pack-ingest.capture`; `workflow status` reads `rule` current.
5. **`rule`** (the approver). One packet (`engine-practice` rule 4): `memory approve` dl-049
   (`in-discussion → ready`), the reason recording any pack refused or deferred (dl-048 P1); a
   `memory reject` sends it back to `capture` for rework.
6. **`vision`** (product-owner's step, prepared by claude). If a pack is accepted: one row per
   accepted pack under F4 in `docs/01_vision/06_features.md` and its place in
   `docs/01_vision/07_sequencer.md`, after the runner's adoption, with their doc-versioning bumps
   (dl-049 D9); an independent review; then the approver's OK as `workflow finalize --step
   pack-ingest.vision --reason …`. If no pack is accepted, `vision` is skipped and said here.
7. **`hand-off`** (product-owner's step, prepared by claude). One Execution Note on dl-049
   naming, per accepted pack, the `pack-cycle` charter plan that follows, in D8's order (the
   merge pack first, the conversation pack after the merge pack's charter is accepted), hosted as
   `pack-ingest`'s header says, after the runner's adoption plans.
8. **Close.** The register's rows; the close review (dl-017); this plan `active → done` by
   `memory submit` (W-21); `main` pushed by the approver, its CI read by the next plan.

## Handoff

- **claude (facilitator, and preparing the product-owner's steps):** steps 1 … 4, 6's text, 7
  and 8; never `memory approve` or `memory reject`. No pull request.
- **Reviewers (subagents):** this plan with dl-049; the vision amendment; the close. Each record:
  the verdict, the count per severity, what was applied, or not and why.
- **The approver:** rules dl-049 (step 5); gives `vision`'s OK (step 6); pushes `main`.
- **Gates:** `rule` (open), `vision` (open, if a pack is accepted).
- **Done when:** dl-049 is ruled, `vision` applied or skipped, `hand-off`'s note written, this plan
  `done`, the next plan named.

## Execution Notes
