---
id: plan-093-decision-log-ingest-capture-this-repository-s-adoption-of-its-released-packs-the-engine-way-of-working-and-the-inbox-rules-w10
type: plan
title: "decision-log-ingest capture: this repository's adoption of its released packs, the engine way of working and the inbox rules (W10)"
status: active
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
8). This repository's own `npm run compose` composes packs from its tree into an empty directory:
`.wingfoil/`'s `built-in/` parts, the four YAML files and an `AGENTS.region.md`; it takes no local
overlay and refuses a non-empty `--out` (`src/compose-cli.ts`).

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
  are held by the approver in `dna.yaml`, while `base`'s agent `executes_as` `product-owner`;
  `base`'s `decision-log-ingest` approves in a phase `approve` (`role: approver`), not `rule`, and
  takes "a decision that changes no governance", governance changes going to
  `governance-evolution`.
- Dependents of the shared names: the custom `pack-cycle` and `retrospective-periodic` include
  `retrospective`; 12 plans carry `workflow: "sw-life-cycle"`; `pack-ingest`, `tooling-change`,
  `tooling-delivery` and the directive `pack-authoring` cite it.
- `base` and `software` mark `decision-log`, `task`, `plan`, `adr`, `bug`, `tech-spec` and `release`
  `amendable: true`: the adoption makes `memory amend` available on them (W-18: none here today).
- 2 decision-logs are `pending` (dl-007, dl-049) and 113 tasks `done` without the `release` field
  `methodology/kanban` requires; `.wingfoil/memory/templates/` holds this repository's own
  templates, the composition its `built-in/` ones.
- Directives: five custom files share a pack directive's id (`determinism`, `doc-versioning`,
  `security-secrets`, `traceability`, `wingfoil-cli`); four are custom only (`pack-authoring`,
  `pack-semver`, `pack-compatibility`, `repository-practice`); the six built-ins `init` wrote are
  in no pack; `governance/wingfoil-dogfood` expects `docs/wingfoil-known-behaviours.md`, which
  does not exist (the known behaviours are a section of the custom `wingfoil-cli`).
- Four of the five packs ship an `agents/section.md` (`governance/wingfoil-dogfood` none); this
  repository has no `AGENTS.md` to hold the region.
- The presets hold no governance pack (`governance/wingfoil-dogfood` charter WD-7).

**The register's rows** this plan takes as inputs: those triggered by "the adoption", "W10" or
"the adoption's decision-log" (G7, G8, G9, G11; the shared names of `sw-life-cycle` and of the
four ingest and retrospective workflows; `tech-lead`'s holder; `pack-cycle` on the engine;
`kanban`'s open point 2, the per-pack WIP rule and the tasks' `release`; `pack-delivery`'s
selection; the plan ids; `pack-author`'s mapping; "W10: presets, …"; "The engine way of working";
the owed notes of W-16, W-17, F-018 and F-042; `COLLABORATION.md`'s differences; `pack-ingest`
v1's row, triggered by "dl-049's `rule` at the adoption"), and dl-029 T4 ("reconsidered at W10,
with the first sync and the pin move"). Left, with their triggers: the sequencer's W10 state ("at
the latest W10's close") and `scrum`'s open point 2 ("the periodic retrospective after the
adoption").

**No wave opens here** (dl-020): W10's adoption was opened by plan-091, which named no tech-spec to
fold back. The plan stays in `capture` while its decision-logs wait for `rule`, as plan-080 did (the
`plan` type: a later phase gets its own plan).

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
   - **Q2, how composed:** with `npm run compose` into an empty directory, copied into `.wingfoil/`
     (the `built-in/` parts and the four YAML files), this repository's own files kept in `custom/`
     and its additions (`pack`, `pack-release`, `pack-author`'s assignments, the DNA's members,
     modules and stacks) merged by hand into the YAML files; a tooling task (red first) adds a
     check: `built-in/` equal to `compose`'s output for the recorded packs, versions and parameters,
     and the YAML files equal to the composed keys plus this repository's recorded additions and
     overrides. *Alternatives:* a tooling task giving `compose` a local overlay (custom fragments),
     so the whole `.wingfoil/` is reproducible; or wait for WingFoil's `pack-install` (v0.4, date
     not known).
   - **Q3, the six shared names:** the packs' workflows replace the custom `retrospective`,
     `retrospective-periodic`, `decision-log-ingest`, `bug-ingest` and `adr-ingest`, each pair
     compared in the capture and this repository's differences kept only where needed, under a
     name of its own; the custom `sw-life-cycle` renamed (its slots are not `software`'s), still
     the main of `templates-inception`, `tooling-delivery` and `pack-cycle`; its dependents
     (`pack-cycle`'s and `retrospective-periodic`'s include of `retrospective`, `pack-ingest`,
     `tooling-change`, `tooling-delivery`, `pack-authoring`) updated, the 12 done plans left as
     history, their `workflow:` naming the workflow they ran; which workflow this repository's
     governance decision-logs take (dl-055 … dl-057 among them): `base`'s `governance-evolution`,
     or a custom one kept under a name of its own, `base`'s `decision-log-ingest` being for "a
     decision that changes no governance".
   - **Q4, Memory:** `pack` and `pack-release` stay custom; `release` and `release-line` composed
     but unused (dl-001: packs are released one by one), and a task's `release` under
     `methodology/kanban` decided against `release-flow` (the register's row), the 113 `done`
     tasks left as history or given the field; the plan ids kept `plan-{n}-{slug}` (`plan_id`);
     `feedback` and the `feedback-*` workflows used or not, with
     `feedback_path`, beside `docs/wingfoil-feedback/`; this repository's templates against the
     composed ones. **The state names:** recommended, `software`'s `bug` (G11 settled by its
     `resolved` and `closed`) and `adr` taken, as the `bug-ingest` and `adr-ingest` that replace
     the custom ones expect, the 17 bugs and 4 ADRs migrated by commits the approver authors
     (no verb does it on 0.3.2, W-18, F-036, and an agent's commit would write states no `memory
     approve` produced, `wingfoil-cli` rule 2); this repository's `decision-log` machine kept in
     the hand merge (52 approved, 2 pending), the workflow its decision-logs take checked against
     it in the capture. *Alternatives:* every machine kept, G11 then settled by a terminal state
     of this repository's own, or left; or every machine taken, the 54 decision-logs migrated
     too.
   - **Q5, roles:** `pack-author` kept custom, mapped as `methodology/kanban`'s charter maps it;
     `tech-lead` and `product-owner` stay the approver's (the `tech-lead` row settled by the
     record); `qa` held by the agent as `software`'s `executes_as` gives it; the agent without
     `product-owner` (`base`'s `executes_as` narrowed in the hand merge), so the `product-owner`
     duties of `base`'s and `methodology/kanban`'s workflows stay the approver's; the gates
     approved by `approver` unchanged (the custom `rule` phase becomes `base`'s `approve`, as in
     point 6's "dl-049's `rule`").
   - **Q6, directives:** each custom file sharing a pack's id compared, this repository's real
     differences kept under ids of its own; the six built-ins dropped or kept by the capture's
     comparison; the known behaviours moved to `docs/wingfoil-known-behaviours.md` and rule 8 kept
     under another id, as the dogfood charter says.
   - **Q7, `AGENTS.md`:** created to hold the composed region (WingFoil dl-137's provisional
     markers), or not.
   - **Q8, G7** (in-place amendment): the `pack` type `amendable` or not, and, for the types the
     packs mark `amendable`, `memory amend` against "amended while pending by a hand commit"
     (with dl-056's gates); the charter drift rows waiting on G7 follow it.
   - **Q9, `methodology/kanban`'s limits:** the per-pack WIP rule against the whole-repository
     `limits` (a total limit, or the rule kept by hand), `kanban`'s open point 2 (the refs WingFoil
     counts), and `pack-delivery`'s selection over `accepted` packs; each register row named.
   - The rows each answer settles named in dl-055; the kanban charter's "WingFoil 0.2.2 pin"
     drift among them.
4. **dl-056, the engine way of working.** Recommended: the register's row "The engine way of
   working" written as decisions, the approver's of 2026-11-16 as given (no phase or state kept by
   hand, the register kept; one stage per plan written first; dl-017's reviewer as the checker; the
   gate packet; the stage-close log naming no session or tool; `dna.yaml` `team.agents` with the
   agent's email, the author question after WingFoil v0.4; the agent never running `publish:pack`,
   an activation or a command carrying the approver's identity; standing approvals only as commands
   the approver runs, on rule ids in a directive), plus: the engine runs first for `bug-ingest`,
   `decision-log-ingest`, `adr-ingest`, `pack-ingest`, `wingfoil-release-intake` and
   `retrospective-periodic`, as the row lists them, and the hand-run mapping of `pack-cycle`,
   `pack-release` and `sw-life-cycle` › `pack-delivery` until `workflow transfer` and the include
   (the `pack-cycle` row); `workflow status`'s known-noise list (W-16's warnings); measures scripted
   from git; G8 (dl-017 R2 for documents and configuration). Where these rules live:
   `repository-practice`, or a directive of their own, as the capture proposes.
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
8. **Checks and pushes.** Recommended: documents only, so `check:texts` before each commit and, with
   `--base origin/main`, after it, then `workflow list` and `lint`; every push of `main` the
   approver's: at this plan's `submit`, after the decision-logs are `pending` and reviewed, and at
   the close, its run read by the next plan.

## The approver's rulings

Given by the approver on 2026-12-01, in chat, on the outline as reviewed and re-reviewed
(`5fbd3c15`): "come raccomandi". Points 1 … 8 stand as recommended:
1. **Point 1:** this capture run by hand.
2. **Point 2:** (a) three decision-logs: dl-055, the adoption; dl-056, the engine way of working;
   dl-057, the inbox after the first sync.
3. **Points 3 … 5:** each decision-log's questions and the proposals recommended for its capture,
   ruled again at each decision-log's `rule`.
4. **Points 6 … 8:** the order after, the reviews, the checks and the pushes as listed.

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
- 2026-12-01: `main`'s runs on `41be3f32` (plan-091's `active → done`) read: CI 46715568686
  `success`, `validate (22.12.0, 1)` 14 min 23 s, `(22.12.0, 2)` 8 min 26 s, `(22.21.0, 1)` 17 min
  12 s, `(22.21.0, 2)` 8 min 18 s, none over 25 minutes; Pages 46715568632 `success`.
- 2026-12-01: independent review of this plan (dl-017, `91d6ff68`): approve after amendments; no
  blocker; three major (Q2's check contradicting the hand merge, now `built-in/` exact and the
  YAML files as composed keys plus this repository's, with `compose`'s local overlay as an
  alternative; three input rows taken by no point, now Q9; Q4's hand migration of states, now
  this repository's machines kept as recommended and the approver authoring any migration as the
  alternative, the pending decision-logs and the 113 done tasks named), eight minor (the agents
  sections, four of five; `compose` writing to an empty directory; G7's scope over the packs'
  `amendable` types; Q5's roles recommended; Q3's dependents named; the `feedback` type and the
  templates in Q4; point 4's engine runs as the row lists them; the two W10 rows left, with their
  triggers) and three nits (WingFoil's dl-137; `check:texts` before and after; dl-020 and the
  phase kept in Context), all applied in the commit that records this note. A re-review follows
  (recommendations changed).
- 2026-12-01: re-review of this plan (dl-017, `2c01d8d7`): approve after amendments; the 14
  findings resolved; one major (Q4 keeping this repository's `bug` machine while settling G11 by
  `software`'s, now `bug` and `adr` taken with their migrations authored by the approver and
  `decision-log`'s machine kept), three minor (Q5's reason on the replaced workflow, now on
  `base`'s and `kanban`'s duties; which workflow the governance decision-logs take, now in Q3;
  Q2's check taking overrides too) and two nits (W10's adoption opened by plan-091; point 4
  reflowed), applied in the commit that records this note. No further re-review: the amendments
  resolve its findings as it proposed them.
- 2026-12-01: correction found by dl-055's review: the decision-logs `pending` at `41be3f32` are
  dl-007 and dl-049, not dl-048 and dl-050 (Context corrected).
- 2026-12-01: `main` pushed by the approver at `be049db3` (this plan's `submit`): CI 46722194817
  `success`, `validate (22.12.0, 1)` 17 min 58 s, `(22.12.0, 2)` 8 min 22 s, `(22.21.0, 1)` 11 min
  15 s, `(22.21.0, 2)` 5 min 32 s, none over 25 minutes; Pages 46722195029 `success`.
- 2026-12-01: Steps 2, the decision-logs: dl-055, dl-056 and dl-057 added, their bodies committed
  and submitted (`draft → pending`), each reviewed independently (dl-017) and amended while
  `pending`; the records in their Execution Notes. dl-055: review approve after amendments (6
  major, 10 minor, 4 nit), re-review approve after amendments (2 minor, 2 nit), applied; three
  deviations from point 3's recommendations flagged in it for the approver's `rule` (Q4 the
  packs' `decision-log` machine taken; Q5 the agent keeping `product-owner` for captures; Q9
  `pack-author` kept in the custom loop). dl-056: review approve after amendments (4 major, 5
  minor, 2 nit), re-review approve (2 minor, 1 nit), applied. dl-057: review approve after
  amendments (1 blocker, 2 major, 7 minor, 2 nit), re-review approve after amendments (2 major,
  1 minor, 1 nit), second re-review approve (1 minor, 1 nit), applied.
- 2026-12-01: the rulings (`rule`): the approver approved dl-055 (`069b219c`, "A1 … A10 as
  proposed, the three flagged deviations included"), dl-056 (`762ace08`, "E1 … E12 as proposed")
  and dl-057 (`49be7474`, "N1 … N6 as proposed"); each records it in its Execution Notes.
- 2026-12-01: the close (Steps 4). The register (`docs/owed-items.md`): three rows added, "dl-055,
  dl-056 and dl-057's actions" (owner claude, trigger plan-094), dl-056 E7's measures (the periodic
  retrospective after the adoption) and `intake.yml`'s detection of a retrospective record (dl-057
  N1, WingFoil's next minor release); the governance packs' directives row extended with
  `governance/wingfoil-dogfood`'s rules 6 and 7 and `wingfoil-channel` (dl-057 N6). Re-triggered to
  plan-094, their Source extended with the settling point and their owner now claude: the owed
  notes (dl-057 N5), the `COLLABORATION.md` differences (N1 … N3), "The engine way of working"
  (dl-056), G8 (dl-056 E8) and G9 (dl-057 N4). Kept, each settled when dl-055 A10 is applied: the
  rows triggered by "the adoption", and G7 and G11 (trigger W10); "W10: presets, …" until W10
  closes; the sequencer's W10 state and `scrum`'s open point 2 as Context says. No tech-spec
  amended (dl-020): no wave closes here. Done when met: the decision-logs ruled, their rulings
  recorded, the register as ruled, the next plan named: plan-094, the dl actions plan applying
  dl-055 … dl-057 (point 6), hand-run, its tasks through `tooling-delivery` and `tooling-change`.
  `active → done` follows by `memory submit`; `main` pushed by the approver, its run read by
  plan-094. Next free: plan-094, task-114, bug-018, dl-058, prel-013, F-053, spec-004.
- 2026-12-01: independent review of the close (dl-017, `a2adc668`): approve after amendments; no
  blocker; one major (three rows the decision-logs defer beyond plan-094 not written: now the
  measures row, the detection row and the directives row's extension), four minor (the actions
  row now pointing to A10, E12 and N6's lists; G7, G11 and "W10: presets" named as kept;
  dl-055's quote of the reason exact; G8's and G9's owner claude) and two nits (the owners'
  change said; `inbox-sync` under Q6 Option 1), applied in the commit that records this note.
