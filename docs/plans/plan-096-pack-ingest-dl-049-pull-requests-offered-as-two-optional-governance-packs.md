---
id: plan-096-pack-ingest-dl-049-pull-requests-offered-as-two-optional-governance-packs
type: plan
title: "pack-ingest: dl-049, pull requests offered as two optional governance packs"
status: active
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
`pack-ingest`, and the approver set these steps' place on 2026-11-23 (plan-081, the sequencer 1.8):
after the intake that raises the pin, which plan-091 did. This plan covers the whole run.

**Binding the captured request.** dl-049 has no `add` commit in this run, so `capture` cannot
complete from its `produces`. WingFoil 0.3.2's `workflow adopt --step pack-ingest.capture
--element decision-log:<dl-049> --reason …` records it as created by `capture` (an empty commit,
`WingFoil-Adopted`; only `--plan --apply` needs the approver). Tried on a throwaway branch of
`f785b5c9`: `capture` complete, `rule` current, its `memory approve` routed to the approver. This
binding stands in for dl-050 D4's mapping by hand, so no rule-3 mapping is kept for this run.
`vision`'s `approval:` keeps it current after `rule` until the approver's `workflow finalize`
(no early completion, unlike W-20's `apply`); `hand-off`, with no action and no `produces`, stays
current until a `workflow finalize`, which claude runs as product-owner (no approval).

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
   dl-049 into `pack-ingest.capture`; `workflow status` reads `rule` current. `engine-practice`'s
   known noise (rule 9): dl-049 leaves the ungated row, which keeps dl-007; this plan's own entry,
   listed since its `add` and read as a real run, leaves at its close.
5. **`rule`** (the approver). One packet (`engine-practice` rule 4): `memory approve` dl-049
   (`in-discussion → ready`), the reason recording any pack refused or deferred (dl-048 P1); a
   `memory reject` sends it back to `capture` for rework.
6. **`vision`** (product-owner's step, prepared by claude). If a pack is accepted: one row per
   accepted pack under F4 (F4.12, F4.13) in `docs/01_vision/06_features.md` and its place in
   `docs/01_vision/07_sequencer.md`, after the runner's adoption, with their doc-versioning bumps
   (dl-049 D9); an independent review; then the approver's OK as `workflow finalize --reason
   "…"` with no `--step` (the next step; `--step pack-ingest.vision` is refused, as not on the
   frontier), which records an `Approver:` line. If no pack is accepted, nothing is amended and
   the approver still runs that `finalize`, its reason "skipped: no pack accepted", since 0.3.2
   has no verb that skips a phase.
7. **`hand-off`** (product-owner's step, prepared by claude). One Execution Note on dl-049
   naming, per accepted pack, the `pack-cycle` charter plan that follows, in D8's order (the
   merge pack first, the conversation pack after the merge pack's charter is accepted), hosted as
   `pack-ingest`'s header says, after W10's close (the runner's adoption, then the periodic
   retrospective; the sequencer 1.9); reviewed with the close. Then
   claude's `workflow finalize` (no `--reason`); `workflow status` reads every phase complete.
8. **Close.** The register: the runner's row stays open; the row "`pack-ingest` v1 read against
   its run", whose trigger is step 5, is settled by this run's reading (`vision`'s `optional` key
   against step 6's skip; dl-050 D3's wording) or its trigger moved to `pack-ingest`'s next
   change, said in the close note. dl-050 D3's record of the first run: the WingFoil version and
   commit, each command and its exit code, in the Execution Notes, beside the engine's own
   commits. The close review (dl-017); the privacy check of the plan's diff from `61b4214f` and
   `check:texts -- --base origin/main` (`repository-practice` rule 2); this plan `active → done`
   by `memory submit` (W-21); `main` pushed by the approver, its CI read by the next plan.

## Handoff

- **claude (facilitator, and preparing the product-owner's steps):** steps 1 … 4, 6's text, 7
  (its `finalize` included) and 8; never `memory approve` or `memory reject`. No pull request.
- **Reviewers (subagents):** this plan with dl-049; the vision amendment; the close, the hand-off
  note with it. Each record: the verdict, the count per severity, what was applied, or not and
  why.
- **The approver:** rules dl-049 (step 5); runs `vision`'s `finalize` (step 6); pushes `main`.
- **Gates:** `rule` (open), `vision` (open). The stage-close log (`engine-practice` rule 4): the
  Execution Notes list, at each gate, the gates done, waiting and open.
- **Done when:** dl-049 is ruled, `vision` finalized, `hand-off`'s note written and finalized, this
  plan `done`, the next plan named.

## Execution Notes

- 2026-12-03: step 1 done: plan-079's close note, the runner's row in the register and
  `engine-practice` 1.2's known noise (plan-079 and the stale plan-094 row removed), `7e5ad7cd`;
  plan-079 `active → done` (`f785b5c9`); `workflow list`, `lint`, `check:texts` and
  `check:composition` exit 0. The runner's row came one commit after the ruling's record in
  Context (`80f07889`), not in it as `repository-practice` rule 4 asks; `main` is not rewritten.
- 2026-12-03: step 2 done: dl-049 read against `f785b5c9`; its stale lines amended while
  `in-discussion` with the review's findings below (dl-049 › Execution Notes), no proposed ruling
  changed.
- 2026-12-03: independent review (dl-017) of this plan and dl-049 at `f785b5c9`, the adoption and
  the `finalize` variants reproduced on a throwaway branch: approve after amendments; no blocker;
  four major (`vision`'s `finalize --step` refused, now without `--step`; `hand-off` completing only
  by claude's `finalize`, now step 7; `vision`'s skip impossible on 0.3.2, now the approver's
  `finalize` with its reason; the register's `pack-ingest` v1 row triggered by step 5, now settled
  or moved at the close), ten minor (the known-noise edits of step 4; the stage-close log; dl-050
  D3's first-run record; `adopt` standing in for dl-050 D4's mapping; the close's privacy check and
  `check:texts`; in dl-049, the pin, `pending`, two pronouns, the order changed on 2026-12-03, the
  phase labels) and five nits (a pronoun-like "their" and the tried commit; the hand-off note's
  review; in dl-049, the commit subject and "proposes"; the runner's row one commit late, recorded
  above), all applied in the commit that records this note. A re-review follows: the amendments
  change steps 6 … 8's commands and who runs `hand-off`'s `finalize` (`engine-practice` rule 6).
- 2026-12-03: re-review (`engine-practice` rule 6) of `d0432a31` and `95a74227`, the whole run
  re-run on a throwaway branch, the approve simulated only there: approve; the nineteen findings
  fixed; steps 6 … 8 confirmed on 0.3.2 (`vision`'s `finalize --reason` with no `--step`, the skip
  path included; `hand-off`'s `finalize` by claude, `product-owner` in its `executes_as`; the plan's
  `memory submit` taking the run off `workflow status`); the counts right; no proposed ruling of
  dl-049 changed. One nit: dl-049's note of 2026-12-03 says `capture` "is adopted" before step 4;
  settled by step 4's adoption, recorded below with its commit.
- 2026-12-03: step 4 done: this plan `draft → active` (`763fa77c`); dl-049 adopted into
  `pack-ingest.capture` (`d6623a50`, `WingFoil-Adopted`); `workflow status`: `capture` complete,
  `rule` current, dl-049's approval pending and routed to the approver, dl-049 off the ungated
  list; `engine-practice`'s known noise keeps dl-007 alone in that row. Stage-close log: `rule`
  waiting on the approver; `vision` open; no gate done.
- 2026-12-03: `rule` done: the approver approved dl-049 (`b8b3e7c8`, `in-discussion → ready`),
  both packs accepted, D1 … D9 as proposed. `workflow status`: `rule` complete, `vision` current.
  Stage-close log: `rule` done; `vision` waiting on its amendment, its review and the approver's
  `finalize`.
- 2026-12-03: `vision`'s amendment (`e729445c`): the features 1.8 (F4.12, F4.13), the sequencer
  1.9 (W17 in M3, W10's order with the runner, W10's state, the register's row on it). Tests 1634
  of 1634, `lint` and `check:texts` exit 0. Independent review (dl-017): approve after amendments;
  no blocker; three major (the MVP canvas not amended; M3's goal readable as this repository
  adopting the pull-request packs, against dl-049 D10; "the adoption" read two ways and the
  periodic retrospective's place unclear), four minor (W17 listed after W12 with no lead line;
  F4.12 and F4.13 missing from the dependency on WingFoil; plan-090's prel ids; the register's row
  on W10's state still open, closed at this plan's close) and two nits (F4.12's gate checking the
  finalize too; W17's "Ends with" a summary of D6, kept); two questions put to the approver, who
  ruled on 2026-12-03: the pull-request packs in the MVP (M3), and the periodic retrospective
  closing W10 right after the runner's adoption, W17 after W10's close, before W11. Applied in the
  commit that records this note: the MVP canvas 1.6; M3's goal and lead line; W10's state and
  order; the dependencies; the prel ids; F4.12's gate; J6 added to both rows (the review's
  question on the presets); F4.12's uncertainty kept at M (the review's question: its open
  questions are the `design` phase's). A re-review follows: the order and the MVP changed
  (`engine-practice` rule 6).
- 2026-12-03: re-review (`engine-practice` rule 6) of `01807d70`: approve; the findings fixed and
  the approver's two rulings reflected consistently in the three documents; one minor (the
  canvas's opening list without the pull-request packs) and two nits (F4.12's dependency in the
  canvas; 2026-12-03 in the heading of W10's order), applied in the commit that records this note,
  wording only, with no further re-review. Stage-close log: `rule` done; `vision` waiting on the
  approver's `finalize`.
- 2026-12-03: `vision` done: the approver's `workflow finalize` (`80d9207a`, an `Approver:` line).
  `hand-off` done: dl-049's note naming the two charter plans in D8's order, after W10's close and
  before W11, unnumbered until they open (`a8290da9`); claude's `workflow finalize` (`1a324624`).
  `workflow status`: the run `active, complete`, every phase complete. Stage-close log: `rule` and
  `vision` done; no gate waiting or open.
- 2026-12-03, close. dl-050 D3's record of the first `pack-ingest` run on the engine: WingFoil
  0.3.2 (`6de2e13c`); `memory add --type plan` (`194b0642`), `memory submit` of this plan
  (`763fa77c`), `workflow adopt … --step pack-ingest.capture --element decision-log:dl-049`
  (`d6623a50`), each exit 0, by claude; `memory approve` dl-049 (`b8b3e7c8`) and `workflow finalize
  --reason` on `vision` (`80d9207a`), by the approver; `workflow finalize` on `hand-off`
  (`1a324624`), exit 0, by claude; `workflow status`, `workflow list`, `lint`, `check:texts` and
  `check:composition` exit 0 throughout. The register: the row on the sequencer's W10 state closed
  by the sequencer 1.9; the row "`pack-ingest` v1 read against its run" read against this run
  (`vision` cannot be skipped on 0.3.2, the approver's `finalize` with its reason stands in;
  `optional:` untried) and its trigger moved to `pack-ingest`'s next change; the runner's row open,
  its trigger this close. The privacy check of the diff from `61b4214f`: no local path, no
  scratchpad, no session or transcript, no project name. Next plan: the runner's adoption, a
  `governance-evolution` run (the register's row). `main` pushed by the approver; its CI read by
  the next plan.
- 2026-12-03: the close review (dl-017, `134a2381`): approve after amendments; no blocker, no
  major; four minor (the hand-off note citing as open the owed item on `pack-delivery`'s selection,
  closed by dl-055 A9; dl-050 D3's record missing fields; the `pack-ingest` v1 row's second part,
  D3's wording, not read; the sequencer's W10 state reading this run "in progress") and three nits
  (`check:texts`'s base unnamed; dl-049's note citing the OK for the vision rows; this record and
  the close's stage-close log), all applied in the commit that records this note: a note on
  dl-049; the register's row extended; the sequencer's W10 state reading this run done (wording,
  the sequencer already at 1.9 in this plan); the record completed below. No re-review: notes and
  wording (`engine-practice` rule 6).
- 2026-12-03, dl-050 D3's record completed (`pack-compatibility`'s evidence rule for a run by
  hand): WingFoil `0.3.2 (6de2e13c004bbf419acfa7dc4d98d5a7468cd693)`; no pack composed for the run,
  no parameter applied (the repository's own configuration, `check:composition` matching); six
  commands in the run, six exit 0: four by claude (`memory add`, `memory submit`, `workflow
  adopt`, `workflow finalize` on `hand-off`) and two by the approver (`memory approve`, `workflow
  finalize --reason` on `vision`), each with its commit; the non-zero exits (`finalize --step
  pack-ingest.vision` refused) only in the throwaway rehearsals, not in this run. States and
  iterations: this plan `draft → active`; dl-049 `in-discussion → ready`; one pass of each phase,
  no reject, no fallback to `capture`. `check:texts -- --base origin/main` exit 0. The register's
  `pack-ingest` v1 row read in both parts: `vision`'s skip as above; dl-050 D3's "the first" kept
  as written, this run the first on the engine and dl-051's the first by hand, the row carrying it
  to `pack-ingest`'s next change. Stage-close log at the close: `rule` and `vision` done; no gate
  waiting or open; this plan's `memory submit` next.
