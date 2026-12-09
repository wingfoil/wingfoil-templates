---
id: dl-056-the-engine-way-of-working-every-run-on-wingfoil-s-engine-each-gate-handed-as-one-packet-and-what-stays-hand-run
type: decision-log
title: "The engine way of working: every run on WingFoil's engine, each gate handed as one packet, and what stays hand-run"
status: ready
tags: ["process","engine","W10"]
---

## Context

Captured under plan-093 (point 4, the approver's ruling of 2026-12-01). The register's row "The
engine way of working" holds the approver's decisions of 2026-11-16, given for this repository's
adoption and kept Open until this repository's adoption decision-log (dl-044 P1, dl-053 P1 and
plan-091 ruling 9 reworded it). Its first step is done: the pin is 0.3.2 and `workflow list` exits 0
(plan-091, task-112). Its other parts are rules no directive holds yet:
- every run tracked by WingFoil's engine, no phase or state kept by hand, `docs/owed-items.md`
  kept (dl-031 R6);
- one stage per plan, the plan written first (the row's wording, read as plans); dl-017's
  reviewer as the checker before every gate;
- every gate handed to the approver as one packet (step, ask, recommendation, evidence, standing
  rule, command); a stage-close log in the plan with done, waiting and open gates, naming no
  session or tool (`repository-practice` rules 1, 2);
- the agent credited by `Co-Authored-By`, its email in `dna.yaml` `team.agents` through a
  decision-log, the author question reopened after WingFoil v0.4 rules it; an agent never runs
  `publish:pack`, a pack's activation or a command whose commit or tag carries the approver's
  identity (the approver runs `publish:pack --report` and the agent reads the report into the
  pack-release's Publication; the approver pushes a pack-release's approval commit and the agent
  reads `main`'s CI on it);
- standing approvals only as commands the approver runs in the approver's own shell, on a rule
  id in a directive (candidates: a task's `in-review` on dl-039's evidence, a pack-release's
  `releasing`; an intake report stays the approver's);
- engine runs first for `bug-ingest`, `decision-log-ingest`, `adr-ingest`, `pack-ingest` (dl-050
  D3), `wingfoil-release-intake` and `retrospective-periodic`; `pack-cycle`, `pack-release` and
  `sw-life-cycle` › `pack-delivery` hand-run with a mapping until the engine has `workflow
  transfer` and the include is fixed; measures scripted from git; `workflow status` read with a
  known-noise list.

What 0.3.2 gives: `workflow status`, `next`, `start`, `finalize` and `adopt` (its `--apply` the
approver's); `dna update team.agents.claude --entry-email` (`dna add` refuses an existing entry; the
update bumps `dna.yaml`'s version); `workflow list`'s 14 warnings on this repository's
configuration, known noise (W-16), 11 on the adopted composition (dl-055). What it does not:
`workflow transfer`; a `workflow start` that fills a numbered plan's workflow and phase (F-038,
bug-491); a start of a main bound to an element its run creates (W-17); any way to tell the agent
from the approver: every commit on `main`, the agent's and the CLI's own `wf(…)` commits included,
carries the approver's git identity, and `workflow status` routes approvals to it, so "never runs
approve" and "no command whose commit or tag carries the approver's identity" hold by discipline.
`workflow status` also lists plan-010 and plan-079 as open runs ("missing: produces"). `dna.yaml`
lists the agent `claude` with no email.

Also left to this element: **G8** (dl-028 D1): dl-017 R2 (when a build fix is re-reviewed) says
nothing of documents and configuration; the practice since has been a re-review when an amendment
changes behaviour, scope or a decision. And the `pack-cycle` row: `pack-cycle` v6 or v7 checked on
the engine, re-triggered to the adoption by plan-091.

## Options

**Q1, the rules:** (1) **as the approver gave them** on 2026-11-16, written as rules; (2) a subset
now, the rest at the periodic retrospective after the adoption.

**Q2, where they live:** (1) new rules in `repository-practice`; (2) **a custom directive of their
own, `engine-practice`**, bound to every role, its rules numbered so a standing approval can cite
one; `repository-practice` keeps texts, privacy and the register.

**Q3, which runs go on the engine, and from when:** (1) **the six the row lists, each from its
first run after dl-055's composition is merged**, the first being dl-049's under `pack-ingest`
(plan-093 point 6); a plan whose workflow `workflow start` cannot fill (F-038) added by `memory
add` and its fields edited, then read by `workflow status` like a started one; (2) every workflow
at once, which 0.3.2 cannot run (no `workflow transfer`, W-17).

**Q4, the hand-run mapping:** `pack-cycle`, `pack-release` and the renamed life cycle's
`pack-delivery` (dl-055 Q3) stay hand-run; (1) **each hand-run plan records in its stage-close log
the phase it is in, the evidence of each `produces` and the gate it waits on**, so the engine's
later adoption of the run (`workflow adopt`, its `--apply` the approver's) has the facts; (2) no
mapping, the runs adopted later from git alone.

**Q5, standing approvals:** (1) **two rules, each the approver's command run in the approver's own
shell, the agent's packet citing the rule:** SA-1, a task `in-review → approved` when dl-039's
evidence is green and its build review approves with no open finding; SA-2, a pack-release
`releasing → released` (`pack-release-cycle` › `approve-publication`, the machine's only gate; the
row's "a pack-release's `releasing`" read so) when `check:release` passes on the frozen commit, its
`validate` review approves and `main`'s CI is green on the frozen commit, while `publish:pack
--report`, the approval commit's push and the tags stay case by case; an intake report stays case by
case; (2) SA-1 only.

**Q6, the agent in `dna.yaml`:** (1) **`team.agents`' `claude` given `email:
noreply@anthropic.com`** (the address of its `Co-Authored-By`), through `dna update` (which bumps
`dna.yaml`'s version, merged with dl-055's DNA) or the composed DNA's hand merge (dl-055 Q2),
`approval_authority: false` kept; (2) unchanged until WingFoil v0.4.

**Q7, the known-noise list and the measures:** (1) **the list in `engine-practice`** (the warnings'
text, each with its reason, and the open runs `workflow status` lists for plans closed or held by
hand, such as plan-010 and plan-079; a new one is a finding, W-16), and the measures (each element's
time in each state, each gate's wait) scripted from git for the periodic retrospective after the
adoption, an owed row; (2) both now, in the dl actions plan.

**Q8, G8:** (1) **dl-017 R2 extended:** an amended document or configuration is re-reviewed when
an amendment changes a decision, a rule, a scope, a workflow's behaviour or a check; wording, line
wraps and citations may skip it, the notes saying so; (2) left as practice.

**Q9, `pack-cycle` on the engine:** (1) **the row kept, its trigger `workflow transfer` and the
include fixed in a released WingFoil**; (2) checked now on a scratch copy.

## Decision

The points below are **proposed**; they become rulings when the approver approves this element.

- **E1 — Q1, Option 1:** the approver's decisions of 2026-11-16 are this repository's rules, as
  listed in Context.
- **E2 — Q2, Option 2:** a custom directive `engine-practice`, version 1.0, bound to every role.
- **E3 — Q3, Option 1;** **E4 — Q4,** the stage-close log as the mapping.
- **E5 — Q5, Option 1:** SA-1 and SA-2, nothing else standing.
- **E6 — Q6, Option 1;** **E7 — Q7, Option 1;** **E8 — Q8, Option 1;** **E9 — Q9, Option 1.**
- **E10 — dl-017 R3's record** (verdict, count per severity, fixing commit, what was applied or
  not and why), written today in the custom workflows' phase descriptions, which the packs'
  workflows replacing them (dl-055) do not carry: stated once in `engine-practice` for every
  review before a gate.
- **E11 — Whose identity** (a reading of the row, ruled with this element): "a command whose commit
  or tag carries the approver's identity" means a `memory approve` or `memory reject`, a tag, a
  publication or an activation, and a push of `main`; WingFoil 0.3.2 does not enforce it (every
  commit carries the approver's git identity) until the author question is reopened after v0.4;
  stated in `engine-practice`.
- **E12 — Applied after approval** by plan-093's dl actions plan: `engine-practice` 1.0 written (E1
  … E5, E7's list, E8, E10, E11); SA-1 cited in `tooling-delivery` › `review`, SA-2 in
  `pack-release-cycle` › `approve-publication`; W-16's handling in the known behaviours repointed to
  `engine-practice`'s list; the agent's email (E6) with dl-055's DNA; dl-017's note on E8; the row
  "The engine way of working" closed by that plan, a row added for E7's measures (owner claude,
  trigger the periodic retrospective after the adoption); the G8 row closed (E8); the `pack-cycle`
  row re-triggered (E9).

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-01: independent review (dl-017, `bafc5eae`): approve after
  amendments; no blocker; four major (`dna update`, not `dna add`; SA-2 naming no gate, now
  `releasing → released` with the publication's steps case by case, SA-1 only the alternative;
  the G8 row not closed, now closed by E12; the identities not separated, now E11), five minor
  (the row's two reading duties restated; Q4's alternative; `workflow adopt --apply` the
  approver's; plan-010 and plan-079 in the known-noise list; SA ids cited in their phases and
  W-16's handling repointed) and two nits (the row's wording on stages; "until it"), all applied
  in the commit that records this note. A re-review follows (decisions changed).
- 2026-12-01: re-review (dl-017, `1488579b`): approve; the 11 findings resolved; two minor
  (SA-2's CI read on the frozen commit; E11 marked as a reading of the row) and one nit (the row's
  wording not quoted), applied in the commit that records this note; no further re-review (no
  decision changed).
- 2026-12-01: approved by the approver (`762ace08`, "E1 … E12 as proposed"); its actions applied by
  plan-093's dl actions plan (plan-093 point 6), the register's row "dl-055, dl-056 and
  dl-057's actions".
- 2026-12-03, plan-094: applied by task-115 (`2a2be0a2`): `engine-practice` 1.0 (`9b069870`,
  `47299385`, `739c40c8`); SA-1 cited in `tooling-delivery` › `review` and SA-2 in
  `pack-release-cycle` › `approve-publication` (`878ad203`), SA-1 in `kanban-delivery` too, as the
  approver ruled (`403c83dd`); W-16's handling repointed to `engine-practice`'s list
  (`9b069870`); the agent's email (`f6c76525`); dl-017's note on E8; the register's
  row "The engine way of working" and the G8 row closed, the `pack-cycle` row re-triggered (E9);
  E7's row written at plan-093's close (`d4e13f37`).
- 2026-12-03, task-118 (plan-095): dl-058 T8 rewords E1's "one stage per plan" in
  `engine-practice` 1.1 rule 2: a plan covers one run of a workflow the engine runs, or one stage
  of a hand-run one; rule 1 adds the close by `memory submit` of a plan whose type has no
  `waiting` state. The body stays as approved.
- 2026-12-08, task-119 (plan-099): E7's measures scripted, an addition to the ruled outline's point
  5: `npm run measures -- --since <rev> --until <rev> [--format json]` reads each element's time in
  each state and each gate's wait from git, with the Kanban SLE and the elements held at the end of
  the range; merged at `8468e9ed`, the register's row closed. `engine-practice` rule 9's "to be
  scripted" is left to plan-098's inventory. The body stays as approved.
- 2026-12-09, plan-098: the first periodic retrospective after the adoption, run on the engine
  (`retrospective-periodic`): `explore` read complete at once (rule 10), the approver's
  `additional-points` finalize and dl-059's approval the two gates; E7's measures read over its
  period with `npm run measures` (the inventory's §1). Its rule-9 findings (the stale "to be
  scripted", a hand-run `tooling-change` plan's open run) go to dl-059 C1's `governance-evolution`
  plan. The body stays as approved.
- 2026-12-09, plan-100: E7's rule 9 changed by dl-060 (`engine-practice` 1.3), as dl-058 T8 changed
  E1: its removal clause narrowed for standing rows (a conditional row removed when its `W-` entry
  closes, when its condition holds and the entry does not appear, or when its workflow moves to the
  engine), a clause new on a plan's transient entries, the bumps of the table and the measures
  named. The body stays as approved.
