---
id: dl-056-the-engine-way-of-working-every-run-on-wingfoil-s-engine-each-gate-handed-as-one-packet-and-what-stays-hand-run
type: decision-log
title: "The engine way of working: every run on WingFoil's engine, each gate handed as one packet, and what stays hand-run"
status: pending
tags: ["process","engine","W10"]
---

## Context

Captured under plan-093 (point 4, the approver's ruling of 2026-12-01). The register's row "The
engine way of working" holds the approver's decisions of 2026-11-16, given for this repository's
adoption and kept Open until it (dl-044 P1, dl-053 P1 and plan-091 ruling 9 reworded it). Its
first step is done: the pin is 0.3.2 and `workflow list` exits 0 (plan-091, task-112). Its other
parts are rules no directive holds yet:
- every run tracked by WingFoil's engine, no phase or state kept by hand, `docs/owed-items.md`
  kept (dl-031 R6);
- one stage per plan, the plan written first; dl-017's reviewer as the checker before every gate;
- every gate handed to the approver as one packet (step, ask, recommendation, evidence, standing
  rule, command); a stage-close log in the plan with done, waiting and open gates, naming no
  session or tool (`repository-practice` rules 1, 2);
- the agent credited by `Co-Authored-By`, its email in `dna.yaml` `team.agents` through a
  decision-log, the author question reopened after WingFoil v0.4 rules it; an agent never runs
  `publish:pack`, a pack's activation or a command whose commit or tag carries the approver's
  identity (the approver runs `publish:pack --report`, pushes a pack-release's approval commit);
- standing approvals only as commands the approver runs in the approver's own shell, on a rule
  id in a directive (candidates: a task's `in-review` on dl-039's evidence, a pack-release's
  `releasing`; an intake report stays the approver's);
- engine runs first for `bug-ingest`, `decision-log-ingest`, `adr-ingest`, `pack-ingest` (dl-050
  D3), `wingfoil-release-intake` and `retrospective-periodic`; `pack-cycle`, `pack-release` and
  `sw-life-cycle` › `pack-delivery` hand-run with a mapping until the engine has `workflow
  transfer` and the include is fixed; measures scripted from git; `workflow status` read with a
  known-noise list.

What 0.3.2 gives: `workflow status`, `next`, `start`, `finalize` and `adopt`; `dna add team.agents`
with an `--entry-email`; `workflow list`'s 14 warnings on this repository's configuration, known
noise (W-16), 11 on the adopted composition (dl-055). What it does not: `workflow transfer`; a
`workflow start` that fills a numbered plan's workflow and phase (F-038, bug-491); a start of a
main bound to an element its run creates (W-17). `dna.yaml` lists the agent `claude` with no email.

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
`pack-delivery` (dl-055 Q3) stay hand-run; recommended, each hand-run plan records in its
stage-close log the phase it is in, the evidence of each `produces` and the gate it waits on, so
the engine's later adoption of the run (`workflow adopt`) has the facts.

**Q5, standing approvals:** (1) **two rules, each the approver's command run in the approver's own
shell, the agent's packet citing the rule:** SA-1, a task `in-review → approved` when dl-039's
evidence is green and its build review approves with no open finding; SA-2, a pack-release
`validating → releasing` when `check:release` passes on the frozen commit and its `validate`
review approves; an intake report and every publication stay case by case; (2) none yet.

**Q6, the agent in `dna.yaml`:** (1) **`team.agents`' `claude` given `email:
noreply@anthropic.com`** (the address of its `Co-Authored-By`), through `dna add` or the composed
DNA's hand merge (dl-055 Q2), `approval_authority: false` kept; (2) unchanged until WingFoil v0.4.

**Q7, the known-noise list and the measures:** (1) **the list in `engine-practice`** (the
warnings' text, each with its reason; a new warning is a finding, W-16), and the measures (each
element's time in each state, each gate's wait) scripted from git for the periodic retrospective
after the adoption, an owed row; (2) both now, in the dl actions plan.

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
- **E11 — Applied after approval** by plan-093's dl actions plan: `engine-practice` 1.0 written (E1
  … E5, E7's list, E8, E10); the agent's email (E6) with dl-055's DNA; dl-017's note on E8; the row
  "The engine way of working" closed by that plan, a row added for E7's measures (owner claude,
  trigger the periodic retrospective after the adoption); the `pack-cycle` row re-triggered (E9).

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
