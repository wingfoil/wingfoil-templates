---
id: dl-055-this-repository-s-adoption-of-its-released-packs-which-packs-how-composed-and-what-replaces-its-own-configuration
type: decision-log
title: "This repository's adoption of its released packs: which packs, how composed, and what replaces its own configuration"
status: ready
tags: ["adoption","packs","W10"]
---

## Context

Captured under plan-093 (point 3, the approver's ruling of 2026-12-01). W10's exit criterion: "this
repository adopts `base`, `software` and `methodology/kanban`, its WingFoil pin raised and its
feedback inbox synced"; plan-091 raised the pin to 0.3.2 and synced the inbox. 0.3.2 has no
`pack-install`; this repository's `npm run compose` composes packs into an empty directory and takes
no local overlay (`src/compose-cli.ts`). The facts below were read on `41be3f32` (plan-093 ›
Context, the inventory) and on `be049db3` (the pairs compared), a composition tried in a scratch
copy:
- **The composition.** `base` 2.1.0, `software` 1.1.0, `methodology/kanban` 1.1.0,
  `governance/feedback` 1.0.0 and `governance/wingfoil-dogfood` 1.0.0 compose with exit 0 with the
  parameters `project_name`, `approver_name`, `approver_email` and `agent_name` (`base`'s required
  ones), `plan_id=plan-{n}-{slug}`, `feedback_targets` with `upstream:wingfoil` and
  `wingfoil_command="npm run -s wingfoil --"`, the others (`wip_*`, `retrospective_path`,
  `feedback_path`) at their defaults; alone, `workflow list` exits 0 on 0.3.2 with no diagnostics;
  with the ten custom workflows that share no name, `pack-author`, the types `pack` and
  `pack-release` and the four custom-only directives added, exit 0 with 11 warnings (14 today,
  W-16).
- **The six shared names**, compared pair by pair:
  - `retrospective` (custom 6, `base`'s 1): the same four phases; the custom one names its
    inventory by scope (`periodic` or a pack id), on which `wingfoil-release-intake` and
    `pack-cycle` rely (dl-029, dl-033 O2), and approves by `product-owner`; `base`'s adds
    `agent.execute`, tags its decision-log `retrospective` and approves where `status:
    [in-discussion]`, `base`'s decision-log state. The register's reading lives in
    `repository-practice` rule 4, not in the workflow. `pack-cycle` includes it by name.
  - `retrospective-periodic`: the same thin main; the custom header only says when it runs
    (dl-006, dl-029).
  - `decision-log-ingest` (custom 3, `base`'s 1): `capture` (`facilitator`) and `rule`
    (`product-owner`) against `capture` (`product-owner`) and `approve` (`approver`), the custom
    one carrying dl-017 R3's record; `base`'s is for "a decision that changes no governance";
    `base`'s `governance-evolution` (`assess`, `propose`, `approve`, `apply`) is the path of a
    governance change, which this repository's "dl actions" plans (plan-081, plan-089) already
    follow by hand.
  - `bug-ingest` (custom 4, `software`'s 1): the custom one requires `severity` and has a fallback
    to `capture`; `software`'s moves `open → triaged` and rejects to `closed`; both route triage to
    `tech-lead`.
  - `adr-ingest` (custom 3, `software`'s 1): the same but the approving role (`architect` against
    `approver`) and the custom R3 record.
  - `sw-life-cycle` (custom 7, `software`'s 1): the custom one is this repository's own life cycle
    (inception with `templates-inception`, specification, tooling with `tooling-delivery`,
    pack-delivery with `pack-cycle` over `accepted` packs, sunset); `software`'s has only slots.
    Nothing includes the custom one; 12 plans and the comments of `pack-ingest`,
    `tooling-delivery` and `tooling-change` name it. `templates-life-cycle` is used nowhere.
- **Memory.** `base`'s `decision-log` is `draft → in-discussion → ready`, `software`'s `bug` `draft
  → open → triaged → planned → in-progress → in-review → resolved → closed` and `adr` `draft →
  pending → accepted → superseded`; the packs' workflows move them so (`decision-log-ingest`'s
  `approve` to `ready`, `bug-ingest`'s to `triaged`, `adr-ingest`'s to `accepted`). Here: 52
  decision-logs `approved` and 2 `pending` (dl-007, which holds plan-010 `active`, and dl-049, the
  next `pack-ingest` rule), 17 bugs (`severity` required here, not by `software`'s type) and 4 ADRs
  `approved`, on the default machine; the 3 tech-specs' `approved` is `software`'s state too, its
  machine adding `waiting: [approved]`. `task` gains `release` (required, a not-applicable value
  allowed) and WIP limits over the whole repository (`in-progress` 2, `in-review` 1 by default);
  `plan` gains `waiting: [active]`, which W-07 says not to declare until this adoption rules it: on
  0.3.x no verb moves a plan that is not a started run out of `active` (F-033), `base`'s plans
  closing by `workflow end` or a hand `finalize` commit. Unused but startable once composed:
  `software`'s `release`, `release-submit`, `release-publishing`, `inception`, `specification`,
  `end-of-life` and `sw-life-cycle`, `methodology/kanban`'s `delivery`, `release-flow` and
  `work-item`, and the `feedback-*` workflows. `base`'s `retrospective_path` is the directory
  `docs/retrospectives/` (no `{…}` token), so the inventories already there satisfy `explore`'s
  `produces`. `pack` and `pack-release` exist only here.
- **Directives.** `determinism`, `doc-versioning`, `security-secrets` and `traceability` came from
  `init`'s scaffold (`6ed70424`): `doc-versioning` and `security-secrets` are untouched stubs, of
  which the packs' are supersets; `determinism` and `traceability` were tailored here
  (byte-identical composition, the CLI pin; a task names its `pack`, a pack-release lists its
  tasks and bugs, a tech-spec's errata, dl-020), the packs' being generic. The custom
  `wingfoil-cli` matches `governance/wingfoil-dogfood`'s in rules 1 … 7, which point to
  `docs/wingfoil-known-behaviours.md` (not yet written) instead of a table in the directive; rule
  8 is this repository's, kept "as a directive of another id, which the adoption plan names"
  (the dogfood charter; dl-051 Q3 (a)). The six built-ins `init` wrote are bound today
  (`architecture`, `code-quality`, `code-review`, `testing` to roles; `documentation`, `security`
  globally) and by no pack.
- **Roles.** `pack-author` and `tech-lead`'s bindings are in no pack; `qa` comes with `software`;
  `base`'s agent `executes_as` `product-owner`.
- **The kanban rows.** The custom `kanban-delivery` keeps 1 task `in-progress` and 1 `in-review`
  per pack, by hand (its header); `methodology/kanban` counts every task of the repository on
  every ref WingFoil sees (plan-056 ruling 10, the charter's open point 2). The custom
  `kanban-delivery` and `tooling-delivery` share no name with a pack.
- **`AGENTS.md`.** Four of the five packs ship an agents section; this repository has no
  `AGENTS.md`.

## Options

**Q1, the packs:** (1) **the five**: W10's three, and the two governance packs this repository wrote
for itself and for WingFoil's consumers; (2) W10's three only. Not `scrum` (Kanban in `dna.yaml`,
one methodology). The presets unchanged (`governance/wingfoil-dogfood` charter, WD-7).

**Q2, how composed:** (1) **`npm run compose` into an empty directory, copied into `.wingfoil/`**
(the `built-in/` parts and the four YAML files), this repository's own files in `custom/`, its
additions and overrides merged by hand into the YAML files, and a check (a tooling task, red first):
`built-in/` equal to `compose`'s output for the recorded packs, versions and parameters, plus
recorded additions (the six built-ins `init` wrote), the YAML files equal to the composed keys plus
recorded additions and overrides; (2) a tooling task giving `compose` a local overlay, the whole
`.wingfoil/` reproducible; (3) wait for WingFoil's `pack-install` (v0.4, date not known).

**Q3, the shared names:** (1) **the packs' workflows replace the custom ones**, this repository's
differences kept where they matter: the retrospective's inventory named
`{date}-{scope}-friction-inventory.md` by scope, and `retrospective-periodic`'s timing (before
WingFoil's release planning, after any pack-deprecation; its start at an intake stays in
`wingfoil-release-intake`, dl-029 T1), written as rules of `engine-practice` (dl-056) rather than
custom copies, `retrospective_path` kept at its default and `explore`'s weak evidence accepted (the
row on `scrum`'s open point 2); the R3 record in `engine-practice` (dl-056 E10); the custom
`sw-life-cycle` renamed `templates-life-cycle`, its dependents' comments updated, the 12 done plans
left as history; governance decision-logs through `base`'s `governance-evolution` (one run per
decision-log), others through `base`'s `decision-log-ingest`; (2) the custom ones kept under names
of their own, the packs' composed but unused.

**Q4, the Memory machines:** (1) **the packs' machines taken for `decision-log`, `bug` and `adr`**,
as the workflows replacing the custom ones need (Q3 (1)); every element migrated once — 52 + 2
decision-logs (`approved → ready`, `pending → in-discussion`; dl-055 … dl-057 with them once ruled),
17 bugs (`approved → closed` for a bug fixed, `→ triaged` or `planned` otherwise; G11), 4 ADRs
(`approved → accepted`) — by commits the approver authors from a script the agent writes (no verb
does it on 0.3.2, W-18, F-036; an agent's commit would write states no `memory approve` produced,
`wingfoil-cli` rule 2); (2) every machine kept, with Q3 (2). **A deviation from plan-093 point 3**,
which recommended keeping the `decision-log` machine: `base`'s `retrospective` approves `where:
status [in-discussion]`; 0.3.2's
`workflow list` exits 0 with the custom machine, so the mismatch would show only at run time. So the
machine and the workflows go together. `plan`'s `waiting: [active]` dropped, a recorded override,
until a verb closes a plan that is not a run (W-07, F-033); `bug`'s `severity` kept required, a
recorded override; the tech-specs need no migration. Also: `pack` and `pack-release` stay custom;
`release` and `release-line` composed and unused (dl-001); a task's `release` the not-applicable
value `methodology/kanban` allows, the done tasks given it in the migration only if 0.3.2 reports
its absence; `plan_id` kept `plan-{n}-{slug}`; `feedback` and the `feedback-*` workflows composed,
this repository's inbox staying `docs/wingfoil-feedback/` (`feedback_path` kept at its default,
`docs/memory/feedback/`, their use a later decision); the composed templates taken, this
repository's own kept in `custom/` where they differ.

**Q5, roles:** `pack-author` and `tech-lead`'s bindings recorded additions; `tech-lead` and
`product-owner` held by the approver; `qa` held by the agent; the agent keeps `base`'s
`executes_as` (`facilitator`, `product-owner`), so it runs `base`'s `decision-log-ingest` ›
`capture` (a `product-owner` phase) and `governance-evolution` › `propose` (`facilitator`), as
dl-056 Q3 needs, while every approval stays the `approver` role's (`approval_authority: false`).
The packs' `product-owner` phases are four: `decision-log-ingest` › `capture` (a capture),
`software`'s `inception` › `frame` (approved by the approver), `end-of-life` › `announce` (a
decision-log the approver rules) and `methodology/kanban`'s `delivery` › `plan-release`, the only
one that decides (it adds a release and moves it with two `submit`s, no gate), in a workflow
composed unused and never started (A10), so no override is needed. The kept custom workflows'
`product-owner` phases keep their approver gates; the three without one (`pack-ingest` ›
`hand-off`, `wingfoil-release-intake` › `plan-migrations`, `templates-inception` › `sequencer`)
hold no decision. The `rule` phase becomes `approve`. **A deviation
from plan-093 point 3**, which recommended the agent without `product-owner`: that would make
every non-governance capture the approver's.

**Q6, directives:** (1) **the custom `doc-versioning` and `security-secrets` removed** (the packs'
are supersets); `determinism`'s and `traceability`'s repository-specific rules moved into
`repository-practice`, the custom files removed, so no custom file shadows a pack's id; the custom
`wingfoil-cli` removed for `governance/wingfoil-dogfood`'s, its rule 8 kept as the custom
directive `schema-notes`, its known behaviours moved to `docs/wingfoil-known-behaviours.md`
(*Checked against* `wingfoil@0.3.2`), the lint's, `tests/wingfoil-feedback.test.ts`'s and the
inbox README's paths updated; the six built-ins kept with their bindings as recorded additions;
a known-behaviours entry for the hand edits `wingfoil-cli` rule 2 needs (the migration's states,
F-036; the YAML hand merge, F-007); (2) the custom files kept, shadowing the packs'.

**Q7, `AGENTS.md`:** (1) **created**, holding the composed region between WingFoil dl-137's
provisional markers; (2) not created.

**Q8, G7, in-place amendment:** (1) **`memory amend` used on the types the packs mark `amendable`
once WingFoil's verb applies to them, approver-gated as W-18 says; an element `pending` still
amended by a hand commit and re-reviewed (dl-056 E8); the `pack` type not `amendable`** (a charter
changes through a pack's cycle), the rulings kept in plans as today; the four charter drift rows
waiting on G7 re-triggered to each pack's next cycle;
(2) the `pack` type `amendable` too.

**Q9, the kanban limits:** (1) **`wip_in_progress: 2` and `wip_in_review: 2` for the whole
repository, and the per-pack rule (1 and 1) kept by hand in `kanban-delivery`**; `kanban`'s open
point 2 accepted as designed (a task moves to `in-progress` on `main`, and to `in-review` on its
branch, so `wip_in_review` counts the task branches WingFoil sees: 2 lets one task wait in review on
its branch while another is accepted on `main`), both values recorded parameters; `pack-delivery`
keeps selecting `accepted` packs (a charter's `draft` pack is not delivered); the custom
`kanban-delivery` and `tooling-delivery` kept with `pack-author`, the composed `work-item` unused.
**A deviation from plan-093 point 3**, which recommended mapping `pack-author` as
`methodology/kanban`'s charter maps it (to `developer` under `work-item`): the per-pack rule needs
the custom loop, so the mapping row closes with no mapping. (2) the composed defaults (2 and 1), the
per-pack rule dropped, `work-item` used.

## Decision

The points below are **proposed**; they become rulings when the approver approves this element.

- **A1 … A9 — Q1 … Q9, each Option 1** as written above.
- **A10 — Applied after approval** by plan-093's dl actions plan (plan-093 point 6), hand-run:
  - a tooling task, red first: the composition check (A2), with the recorded packs, versions,
    parameters, additions and overrides in one file;
  - the composition copied into `.wingfoil/`, the custom files removed, renamed or moved (A3,
    A6), the DNA's members, modules and stacks kept, the agent's email added (dl-056 E6),
    `AGENTS.md` (A7), `workflow list` exiting 0 with only known warnings, measured again with
    `templates-life-cycle` and listed in `engine-practice` with the unused workflows, none
    started; the comments naming `sw-life-cycle` (`pack-ingest`, `tooling-delivery`,
    `tooling-change`) and the states `pending → approved` (`pack-ingest`, `templates-inception`)
    updated; `engine-practice`'s rules for the inventory's name and the periodic timing (A3),
    written with dl-056's directive; the known-behaviours entry (A6);
  - the migration script and the approver's commits (A4);
  - the register: closed at the application, each by its answer: G7 (A8), G11 (A4), the shared
    names of `sw-life-cycle` and of the ingest and retrospective workflows (A3), `tech-lead`'s
    holder (A5), the plan ids (A4), `pack-author`'s mapping and the tasks' `release` (A5, A9), the
    per-pack WIP rule, `kanban`'s open point 2 and `pack-delivery`'s selection (A9); "W10:
    presets, …" kept until W10 closes; the four G7 rows re-triggered (A8), the `kanban` drift row
    extended with its "WingFoil 0.2.2 pin".

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-01: independent review (dl-017, `12e920d9`): approve after amendments; no blocker; six
  major (the pending decision-logs are dl-007 and dl-049; `plan`'s `waiting` now dropped as an
  override; the six built-ins as additions to the check; Q5 now keeping the agent's
  `product-owner` for captures, a deviation flagged; the retrospective's rules carried by A10;
  `pack-author`'s mapping flagged as a deviation), ten minor (Q4's reason; the unused workflows
  listed; the warnings measured again; the stale comments; `bug`'s `severity`; the hand edits'
  entry; G7's rulings and its four rows; `in-review` on the branch; the periodic timing; the
  parameters) and four nits (the commits read; A5; `feedback_path`; the tech-specs), all applied in
  the commit that records this note. A re-review follows.
- 2026-12-01: re-review (dl-017, `ed9bc3bc`): approve after amendments; the 20 findings resolved;
  two minor (Q5's phases: `propose` is `facilitator`'s, the packs' four `product-owner` phases
  named, `plan-release` the only deciding one in an unused workflow, no override; the custom
  workflows' `product-owner` phases keeping their gates) and two nits (Q4's clause on
  `decision-log-ingest` dropped; `wip_in_review`'s room said), applied as the review wrote them in
  the commit that records this note; no further re-review. Risk noted for the dl actions plan:
  `plan` without `waiting` checked against `workflow end` at the first engine run.
- 2026-12-01: approved by the approver (`069b219c`, "A1 … A10 as proposed, the three flagged
  deviations included"); its actions applied by plan-093's dl actions plan (plan-093 point 6), the
  register's row "dl-055, dl-056 and dl-057's actions".
- 2026-12-03, plan-094: applied on `dl/dl-055-dl-057-actions` (A10): the composition check by
  task-114 (`3b024da0`); the composition, the custom files and the states by task-115
  (`2a2be0a2`): A2, A3, A5 … A7 and A9 in `ee406c21`, `f9ed431d`, `9b069870` and `878ad203`, A4's
  migration in the approver's `4b8cdf14`, `8ca6fc86` and `ee608a76`; A8 and A10's register rows in
  the register (`docs/owed-items.md`), the four G7 rows re-triggered, the `kanban` drift row
  extended with its "WingFoil 0.2.2 pin"; "W10: presets, …" kept until W10 closes.
