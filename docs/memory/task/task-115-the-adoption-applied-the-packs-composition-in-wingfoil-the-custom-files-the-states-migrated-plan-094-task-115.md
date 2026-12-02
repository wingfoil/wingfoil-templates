---
id: task-115-the-adoption-applied-the-packs-composition-in-wingfoil-the-custom-files-the-states-migrated-plan-094-task-115
type: task
title: "The adoption applied: the packs' composition in .wingfoil/, the custom files, the states migrated (plan-094 task-115)"
status: draft
pack: ""            # tooling task (tooling-delivery v5), plan-094 task-115
depends_on: []
tags: ["tooling","adoption","migration"]
---

## Context

plan-094 hosts this task (points 3 and 4 of its outline, ruled by the approver on 2026-12-02),
after task-114's merge into the plan's branch (`3b024da0`). A tooling task under
`tooling-delivery` v5; its migration commits are the approver's.

**Why.** dl-055 (A1 … A10), dl-056 (E12) and dl-057 (N6), approved on 2026-12-01: this
repository's `.wingfoil/` becomes the composition of `base` 2.1.0, `software` 1.1.0,
`methodology/kanban` 1.1.0, `governance/feedback` 1.0.0 and `governance/wingfoil-dogfood` 1.0.0
plus recorded additions and overrides, checked by `npm run check:composition` (task-114); the six
shared workflows are the packs'; the custom directives the packs supersede are removed, their
repository-specific rules moved; `engine-practice` and `inbox-sync` are written; the Memory
elements move to the packs' machines by the approver's commits (dl-055 Q4: no verb does it on
0.3.2, W-18, F-036).

**What exists today** (the plan's branch at `83dcb7a2`; the composition run as task-114 runs it,
with dl-055's parameters, exit 0, byte-identical twice):
- **Elements whose states leave their machine:** 57 decision-logs (55 `approved`, 2 `pending`:
  dl-007, dl-049) against `draft → in-discussion → ready`; 4 ADRs (`approved`) against
  `draft → pending → accepted → superseded`; 17 bugs (`approved`) against
  `draft → open → triaged → planned → in-progress → in-review → resolved → closed`. Tasks (113
  `done`), plans (91 `done`, 3 `active`), tech-specs (3 `approved`), the kept `pack` (6) and
  `pack-release` (12) fit their machines. Each of the 17 bugs was fixed by a `done` task (bug-001
  by plan-018 › step 4, `67b1b78`, with no task). No `src/` code reads these states.
- **The YAML files against the composition:**
  - `dna.yaml`: only here `project.description`, `license`, `repository`, `methodology`,
    `north_star`; the `modules` (8) and `stacks` members (11 technologies, 2 methodologies);
    `team.roles[pack-author]`; `paths.sources`, `tests`, `docs`, `governance`, and `paths.config`'s
    `.github` and `package.json`. Differing: `team.members[Roberto Pompermaier].roles`
    (`[approver, product-owner, tech-lead]` here, `[approver]` composed); the agent's
    `executes_as` (composed: `facilitator, product-owner, developer, reviewer, qa, architect`);
    the seven shared roles' descriptions. Composed only: `team.roles[qa]`.
  - `roles.yaml`: only here `assignments.pack-author` and `assignments.tech-lead`; this
    repository's directives in the composed lists (`developer` + `code-quality`, `testing`;
    `reviewer` + `code-review`, `pack-authoring`, `pack-semver`, `pack-compatibility`,
    `traceability`; `architect` + `architecture`, `pack-authoring`, `traceability`; `global` +
    `documentation`, `security`, `repository-practice`). Composed only: `assignments.qa`,
    `claim-sources` in `global`.
  - `memory.yaml`: only here `types.pack` and `types.pack-release` (templates
    `memory/templates/pack.md`, `pack-release.md`); `bug`'s `severity` required. Every shared
    type's template moves to `memory/templates/built-in/`, its `required` to the packs' (no `id`,
    `type`, `status`); composed only: the four machines, `task`'s `returns` and limits (2, 2),
    `plan`'s `waiting: [active]`, `amendable` on six types, `release-line`, `release`, `feedback`;
    `task` requires `release` (`not-applicable` allowed): no task carries it, 0.3.2 reports none
    missing (dl-055 Q4).
  - `workflows.yaml`: 16 custom includes here, 21 built-in composed.
- **Templates:** the six shared ones differ from the packs' (this repository's add `pack`,
  `depends_on`, `severity`, the bug's Observed / Expected / Reproduction / Execution Notes, the
  dl-017, dl-018 and dl-020 comments; the packs' add `contributor`, `credit`, `reported_by`).
- **Directives:** the custom `doc-versioning` and `security-secrets` are `init` stubs the packs'
  supersede; `determinism` and `traceability` hold repository-specific rules (byte-identical
  composition, declared parameters, the pinned CLI; the chain decision → charter → task →
  pack-release, a task naming its `pack` or tooling and its source, a pack-release listing what it
  ships, dl-020's errata); the custom `wingfoil-cli` 1.7 matches the pack's rules 1 … 6, adds rule
  8 (a `schema/` change produces a note) and the known behaviours (W-02 … W-18, 15 rows). Rule 8 is
  cited in `src/check-packs.ts`, `src/feedback-note.ts` (in the text it writes),
  `src/schema-digest.ts`, `tests/feedback-note.test.ts` and `sw-life-cycle`. The table is read by
  `tests/wingfoil-feedback.test.ts` and pointed at by `docs/wingfoil-feedback/README.md`; no ESLint
  rule reads it (`npm run lint` is ESLint).
- **Workflows:** six shared names (`adr-ingest`, `bug-ingest`, `decision-log-ingest`,
  `retrospective`, `retrospective-periodic`, `sw-life-cycle`), ten custom only. `sw-life-cycle` is
  named by `pack-ingest`, `tooling-change` and `tooling-delivery`'s comments; `pending → approved`
  by `pack-ingest` and `templates-inception`, which stay. 12 done plans name `workflow:
  sw-life-cycle` (left as history, dl-055 Q3).
- **`workflow list`:** exit 0, 14 warnings (W-16). No `AGENTS.md`.

## Acceptance

`npm run build` precedes the commands. The commits are in this order (plan-094 point 3); the
task's branch is `task/task-115-adoption` from the plan's branch, in a worktree.
1. **(a0) The migration script** (`npm run migrate:states`, `src/migrate-states.ts` and
   `src/migrate-states-cli.ts`, red first). Dry run by default: one line per element it would
   change, `<path>: <from> → <to>`, and a count per type; `--apply` writes; `--type
   decision-log|adr|bug` limits it to one type. The map: decision-log `approved → ready`, `pending →
   in-discussion`; ADR `approved → accepted`; bug by the list of criterion 2, each bug named.
   An element already at its target is left and counted; a state outside the map, or a bug not in
   the list, is refused before anything is written, exit 1, one line each. Only the frontmatter's
   `status:` value changes: every other byte of the file stays (comments, quoting, the body).
   `--apply` refuses a dirty working tree, exit 1. Exit 2 on an I/O error, 3 on bad usage. Tests
   in `tests/migrate-states.test.ts` on files the test writes. The dry run's output on the
   branch recorded in the notes, and the build reviewed up to (a0) before any `--apply`.
2. **The bugs' targets**, ruled by the approver at this task's backlog gate (plan-094 point 4):
   all 17 `approved → closed`, each fixed by a `done` element: bug-001 plan-018 (`67b1b78`, no
   task); bug-002 task-026; bug-003 task-042; bug-004 task-043; bug-005 and bug-006 task-054;
   bug-007 and bug-008 task-061 and task-062; bug-009 task-071; bug-010 task-075; bug-011 and
   bug-014 task-108; bug-012 task-109; bug-013 and bug-015 task-110; bug-016 task-091; bug-017
   task-113. None `triaged` or `planned`.
3. **(a) The composition adopted**, one commit:
   - `composition.yaml` at the root (task-114's format): the five packs and versions; the
     parameters of dl-055's composition (`project_name`, `approver_name`, `approver_email`,
     `agent_name`, `plan_id=plan-{n}-{slug}`, `feedback_targets=product, governance,
     upstream:wingfoil`, `wingfoil_command=npm run -s wingfoil --`, `wip_in_progress=2`,
     `wip_in_review=2`), the others at their defaults;
   - the composition copied into `.wingfoil/` (the three `built-in/` folders, the four YAML files)
     and `AGENTS.md` created with the composed region and a short heading above it (dl-055 A7);
     moved here from point 3 (e), since `check:composition` compares the region at every commit;
   - recorded additions, each with its decision: the six `init` built-ins (dl-055 Q6); the DNA's
     `project` fields, `modules` and `stacks` members, `paths` fields and `paths.config` members,
     `team.roles[pack-author]` (dl-055 A2); the agent's `executes_as` plus `pack-author` (plan-094
     point 3); `roles.yaml`'s `assignments.pack-author` and `assignments.tech-lead`, and this
     repository's directives as list members of `developer`, `reviewer`, `architect` and
     `global`; `memory.yaml`'s `types.pack` and `types.pack-release`; `workflows.yaml`'s custom
     includes as list members;
   - recorded overrides, each with its decision: `types.plan.states.waiting` removed;
     `types.bug.template.frontmatter.required` with `severity` (dl-055 Q4);
     `team.members[Roberto Pompermaier].roles` as today (dl-055 A5); the template file of `bug`,
     `task`, `decision-log` and `plan` pointing to this repository's templates, kept under
     `.wingfoil/memory/templates/custom/` (they carry fields and sections this repository's
     records use); `adr` and `tech-spec` on the packs' templates. The shared roles' descriptions
     taken from the composition (text only);
   - `pack.md` and `pack-release.md` moved to `.wingfoil/memory/templates/custom/`, their
     `memory.yaml` paths with them; the six shared workflows' custom files removed;
     `sw-life-cycle` renamed `templates-life-cycle` (file, `name:`, include), its phases unchanged;
   - the known-behaviours entry for the hand edits (the YAML merge, F-007; the migration's states,
     F-036; dl-055 A6) added to the custom `wingfoil-cli`, so its rule 2 holds;
   - `tests/composition-record.test.ts` (task-114 criterion 6): `runCheckComposition` on this
     repository's tree exits 0, red first (written before the record, failing), run by
     `test:shard` with no new CI step;
   - `npm run check:composition` exits 0 on the commit.
4. **The approver's three commits**, right after (a), on the task's branch: `npm run
   migrate:states -- --apply --type <t>` and a commit per type (decision-log, adr, bug), the
   approver's identity, the commands given in full by the agent. After them, every element's
   state is in its machine.
5. **(b) The directives:** the custom `doc-versioning`, `security-secrets`, `determinism`,
   `traceability` and `wingfoil-cli` removed; `repository-practice` 1.4 → 1.5 with
   `determinism`'s and `traceability`'s repository-specific rules (Context); `schema-notes` 1.0
   with rule 8, bound in `global`; `docs/wingfoil-known-behaviours.md` (*Checked against*
   `wingfoil@0.3.2`) with the 15 rows, the hand-edit entry and the recheck paragraph, W-16's
   handling pointing to `engine-practice`'s list; the citations of `wingfoil-cli` rule 8 in `src/`,
   `tests/` and the workflows become `schema-notes`' (the text `feedback:note` writes included,
   its test with it); `tests/wingfoil-feedback.test.ts` and the inbox README read the new file;
   the README's Rules as dl-057 N6 says (N2 not applied: this repository sets no `duplicate`
   until `governance/wingfoil-dogfood`'s next release).
6. **(c) `engine-practice` 1.0** (dl-056 E1 … E5, E7's known-noise list measured on this branch
   with `templates-life-cycle`, the unused workflows listed and never started, E8, E10, E11; dl-055
   A3's inventory name `{date}-{scope}-friction-inventory.md` and the periodic timing) and
   **`inbox-sync` 1.0** (dl-057 N1, N3; adds or tightens only, spec-001 §10.1), both bound in
   `global`.
7. **(d) The kept workflows:** `wingfoil-release-intake` 8 → 9 (dl-057 N6); SA-1 cited in
   `tooling-delivery` › `review` and SA-2 in `pack-release-cycle` › `approve-publication`
   (dl-056 E5); the comments naming `sw-life-cycle` now `templates-life-cycle`; `pack-ingest`'s and
   `templates-inception`'s `pending → approved` on decision-logs now the packs' states.
8. **(e) The agent's email:** `npm run -s wingfoil -- dna update team.agents.claude --entry-email
   noreply@anthropic.com` (dl-056 E6, the address of its `Co-Authored-By`), a recorded addition;
   `approval_authority: false` kept.
9. **At every commit:** `composition.yaml` updated with the YAML files, `npm run check:composition`
   exits 0 (the approver's commits included). **At the end:** `npm run -s wingfoil -- workflow
   list` exits 0 with only the warnings `engine-practice` lists, their count recorded;
   `npm test`, `lint` and the CI's checks pass; `check:texts -- --base dl/dl-055-dl-057-actions`
   exits 0; `package-lock.json` unchanged; no file outside `.wingfoil/`, `AGENTS.md`,
   `composition.yaml`, `docs/` (the known behaviours, the inbox README, the element states, this
   task and plan-094), `src/` (the script and rule 8's citations), `tests/` and `package.json`'s
   `scripts` changed.
10. **dl-039's checks** on the frozen commit, as task-114's; **delivery** into the plan's branch
    on the approver's OK (plan-094 point 1); **the check on `main`**: `main`'s CI after plan-094's
    merge, then `approved → done` with plan-094's close.

## Design

<!-- Filled at the start of the work. -->

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, each red run: the
     command and its failing count (dl-018). An Acceptance criterion that cannot hold: why, the
     proposed reading and the approver's ruling with its date; the Acceptance text stays as
     approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-02: added with `memory add` on the plan's branch (`83dcb7a2`), a departure from
  `deliver` (plan-094 point 1), task-114 as precedent.
