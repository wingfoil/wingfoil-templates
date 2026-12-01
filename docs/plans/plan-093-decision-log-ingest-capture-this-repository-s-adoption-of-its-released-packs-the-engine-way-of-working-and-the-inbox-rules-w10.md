---
id: plan-093-decision-log-ingest-capture-this-repository-s-adoption-of-its-released-packs-the-engine-way-of-working-and-the-inbox-rules-w10
type: plan
title: "decision-log-ingest capture: this repository's adoption of its released packs, the engine way of working and the inbox rules (W10)"
status: draft
workflow: "decision-log-ingest"
phase: "capture"
tags: ["decision-log","adoption","W10"]
---

## Context

The second step of this repository's adoption in W10, named by plan-091's close (its outline
point 2): the adoption's decision-log, through `decision-log-ingest` › `capture`. W10's exit
criterion (the sequencer) reads "this repository adopts `base`, `software` and
`methodology/kanban`, its WingFoil pin raised and its feedback inbox synced"; plan-091 raised the
pin to 0.3.2 and ran the first inbox sync. `main` at `41be3f32` (plan-091's `active → done`),
pushed by the approver; its CI is read first by this plan (Execution Notes).

**What 0.3.2 gives and does not.** 0.3.2 has no `pack-install`, no lock and no upgrade command
(F-003, F-005, `wingfoil-cli` 1.7); WingFoil's v0.4 planning date is not known (plan-091 ruling
8). This repository's own `npm run compose` composes packs from its tree into `.wingfoil/`'s
`built-in/` parts and the four YAML files; it takes no local overlay (`src/compose-cli.ts`).

**The inventory** (read on `41be3f32`, a composition tried in a scratch copy, nothing committed):
- `base` 2.1.0, `software` 1.1.0, `methodology/kanban` 1.1.0, `governance/feedback` 1.0.0 and
  `governance/wingfoil-dogfood` 1.0.0 compose with exit 0 (`plan_id=plan-{n}-{slug}`,
  `feedback_targets` with `upstream:wingfoil`, `wingfoil_command="npm run -s wingfoil --"`); the
  composed tree alone gives `workflow list` exit 0 on 0.3.2, no diagnostics.
- Six custom workflows share a pack's name (WingFoil refuses the tree, `E_WORKFLOW_DUPLICATE_NAME`):
  `sw-life-cycle`, `retrospective`, `retrospective-periodic`, `decision-log-ingest`, `bug-ingest`,
  `adr-ingest`. The custom `sw-life-cycle` is the only main including `templates-inception` and
  `pack-cycle` (which includes `kanban-delivery`).
- The ten custom workflows that do not collide, with `pack-author`, the types `pack` and
  `pack-release` and the four custom-only directives added by hand, give `workflow list` exit 0
  with 11 warnings (14 today, W-16).
- Memory: `pack` and `pack-release` exist only here; the packs add `release`, `release-line` and
  `feedback`; `decision-log` (approved → `ready`), `adr` (approved → `accepted`), `bug` (`resolved`,
  `closed`; G11) and `task` (`methodology/kanban` requires `release`, WIP limits per repository)
  differ from this repository's types; 52 decision-logs, 17 bugs and 4 ADRs are `approved` today.
- Roles: `pack-author` is in no pack; `qa` comes with `software`; `tech-lead` and `product-owner`
  are held by the approver, while `base`'s agent `executes_as` `product-owner`.
- Directives: five custom files share a pack directive's id (`determinism`, `doc-versioning`,
  `security-secrets`, `traceability`, `wingfoil-cli`); four are custom only (`pack-authoring`,
  `pack-semver`, `pack-compatibility`, `repository-practice`); the six built-ins `init` wrote are
  in no pack; `governance/wingfoil-dogfood` expects `docs/wingfoil-known-behaviours.md`, which
  does not exist (the known behaviours are a section of the custom `wingfoil-cli`).
- Each pack ships an `agents/section.md`; this repository has no `AGENTS.md` to hold the region.
- The presets hold no governance pack (`governance/wingfoil-dogfood` charter WD-7).

**The register's rows** this plan takes as inputs: those triggered by "the adoption", "W10" or
"the adoption's decision-log" (G7, G8, G9, G11; the shared names of `sw-life-cycle` and of the
four ingest and retrospective workflows; `tech-lead`'s holder; `pack-cycle` on the engine;
`kanban`'s open point 2, the per-pack WIP rule and the tasks' `release`; `pack-delivery`'s
selection; the plan ids; `pack-author`'s mapping; "W10: presets, …"; "The engine way of working";
the owed notes of W-16, W-17, F-018 and F-042; `COLLABORATION.md`'s differences), and dl-029 T4
("reconsidered at W10, with the first sync and the pin move").

## Proposed outline (ruled by the approver before `submit`)

Each point with a recommendation.

1. **The host, run by hand.** Recommended: this plan runs `decision-log-ingest` › `capture` by
   hand, as plan-091 ran its intake: the engine way of working is what this capture decides, and
   0.3.2's `workflow start` leaves a numbered plan in `draft` (F-038, bug-491) and cannot start a
   main bound to an element its run creates (W-17). Engine runs begin with the dl actions plan's
   result (point 6).
2. **Three decision-logs** (the approver's choice). Recommended: (a) three, each its own question
   set, ruled on its own: dl-055, the adoption (point 3); dl-056, the engine way of working (point
   4); dl-057, the inbox after the first sync (point 5). *Alternatives:* (b) one decision-log for
   all three; (c) two, the inbox folded into dl-056.
3. **dl-055, the adoption of the released packs.** Its questions, with the proposal recommended
   for the capture to write:
   - **Q1, which packs:** the five of the inventory (W10's three, and the two governance packs
     this repository wrote for itself and for WingFoil's consumers); not `scrum` (`dna.yaml`'s
     Kanban, one methodology); the presets unchanged (WD-7).
   - **Q2, how composed:** with `npm run compose` into `.wingfoil/` (the `built-in/` parts and the
     four YAML files), this repository's own files kept in `custom/` on top, the DNA's members,
     modules and stacks merged by hand; a tooling task (red first) adds a check that the committed
     composition equals `compose`'s output for the recorded packs, versions and parameters.
     *Alternative:* wait for WingFoil's `pack-install` (v0.4, date not known).
   - **Q3, the six shared names:** the packs' workflows replace the custom `retrospective`,
     `retrospective-periodic`, `decision-log-ingest`, `bug-ingest` and `adr-ingest`, each pair
     compared in the capture and this repository's differences kept only where needed, under a
     name of its own; the custom `sw-life-cycle` renamed (its slots are not `software`'s), still
     the main of `templates-inception`, `tooling-delivery` and `pack-cycle`.
   - **Q4, Memory:** `pack` and `pack-release` stay custom; `release` and `release-line` composed
     but unused (dl-001: packs are released one by one), and a task's `release` under
     `methodology/kanban` decided against `release-flow` (the register's row); the plan ids kept
     `plan-{n}-{slug}` (`plan_id`); G11 by `software`'s `bug`; the elements whose state names
     change (decision-log, ADR, bug) migrated by one recorded commit per type, no verb doing it on
     0.3.2 (W-18, F-036).
   - **Q5, roles:** `pack-author` kept custom, mapped as `methodology/kanban`'s charter maps it;
     `tech-lead`, `product-owner` and `qa` held as the capture proposes, the approver's gates
     unchanged.
   - **Q6, directives:** each custom file sharing a pack's id compared, this repository's real
     differences kept under ids of its own; the six built-ins dropped or kept by the capture's
     comparison; the known behaviours moved to `docs/wingfoil-known-behaviours.md` and rule 8 kept
     under another id, as the dogfood charter says.
   - **Q7, `AGENTS.md`:** created to hold the composed region (dl-137's markers), or not.
   - **Q8, G7** (in-place amendment, the `pack` type `amendable`): decided here, the pack type
     being this repository's; the charter drift rows waiting on G7 follow it.
   - The rows each answer settles named in dl-055; the kanban charter's "WingFoil 0.2.2 pin"
     drift among them.
4. **dl-056, the engine way of working.** Recommended: the register's row "The engine way of
   working" written as decisions, the approver's of 2026-11-16 as given (no phase or state kept
   by hand, the register kept; one stage per plan written first; dl-017's reviewer as the checker;
   the gate packet; the stage-close log naming no session or tool; `dna.yaml` `team.agents` with
   the agent's email, the author question after WingFoil v0.4; the agent never running
   `publish:pack`, an activation or a command carrying the approver's identity; standing
   approvals only as commands the approver runs, on rule ids in a directive), plus: which runs go
   on the engine first, and the hand-run mapping of `pack-cycle`, `pack-release` and
   `sw-life-cycle` › `pack-delivery` until `workflow transfer` and the include (the `pack-cycle`
   row); `workflow status`'s known-noise list (W-16's warnings); measures scripted from git; G8
   (dl-017 R2 for documents and configuration). Where these rules live: `repository-practice`, or
   a directive of their own, as the capture proposes.
5. **dl-057, the inbox after the first sync.** Recommended: dl-029 T4 and `COLLABORATION.md`'s two
   differences decided: (i) `duplicate` set by this repository, as `COLLABORATION.md` says, or
   kept a sync status; (ii) the sync points: rule 7's (WingFoil's release planning and every pin
   bump) against `COLLABORATION.md`'s (the consumer's own release planning and every pin bump),
   recommended: every pin bump and every WingFoil minor's retrospective record, read when
   published; G9 (the inbox's first line naming a plan or a decision-log); its action, a
   content-only notes task: W-16's and W-17's notes, F-018's answer, F-042's line.
6. **The order after** (for orientation; each plan ruled on its own outline). Recommended: one dl
   actions plan applying dl-055 … dl-057 (the tooling task of Q2, the composition and the custom
   files, the migrations, the directives, the notes task), its tasks through `tooling-delivery`
   and `tooling-change`; then dl-049's `rule` (plan-079's capture; the `pack-ingest` row), `vision`
   and `hand-off` under `pack-ingest`, the first engine run; then the two pull-request packs'
   cycles; then the periodic retrospective.
7. **Reviews** (dl-017). Recommended: this plan reviewed before `submit`; each decision-log
   reviewed while `pending`, amended, re-reviewed when an amendment changes a decision; each
   record in its Execution Notes and here.
8. **Checks and pushes.** Recommended: documents only, so after each commit `check:texts`,
   `workflow list` and `lint`; every push of `main` the approver's: at this plan's `submit`, after
   the decision-logs are `pending` and reviewed, and at the close, its run read by the next plan.

## Steps

On `main`. Before every commit, the privacy check (`repository-practice` rule 2) and `npm run
check:texts` (rule 5); after every commit under `.wingfoil/`, `docs/memory/` or `docs/plans/`,
`npm run -s wingfoil -- workflow list` and `npm run lint` exit 0. Files staged by name.

1. **This plan:** an independent review (dl-017), amended, the outline ruled by the approver,
   then submitted (`draft → active`), `main` pushed by the approver.
2. **The decision-logs** (point 2's choice): each `memory add --type decision-log`, its body
   (Context, Options, the proposed Decision, the rows it settles) committed before `submit`
   (`draft → pending`), reviewed and amended while `pending`.
3. **The handover:** the approver given each `memory approve` command, with `cd`, `--reason` and
   the full id, or `memory reject`.
4. **Close:** `active → done` once every decision-log is ruled; the register's rows as ruled; the
   next plan named (point 6's dl actions plan).

## Handoff

- **claude (facilitator of `capture`):** steps 1, 2 and 4; never `memory approve` or `memory
  reject`. No pull request. Repository texts follow `repository-practice`.
- **Reviewers (subagents):** this plan; each decision-log; the close. Each record: verdict, count
  per severity, what was applied, or not and why (dl-017 R3).
- **The approver:** rules the outline, including point 2's choice; rules each decision-log
  (`rule`); pushes `main`.
- **Done when:** the decision-logs are ruled, their rulings recorded here, the register's rows as
  ruled, the dl actions plan named.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
