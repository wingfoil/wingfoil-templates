---
id: task-115-the-adoption-applied-the-packs-composition-in-wingfoil-the-custom-files-the-states-migrated-plan-094-task-115
type: task
title: "The adoption applied: the packs' composition in .wingfoil/, the custom files, the states migrated (plan-094 task-115)"
status: approved
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: ""            # tooling task (tooling-delivery v5), plan-094 task-115
depends_on: ["task-114-npm-run-check-composition-the-committed-configuration-checked-against-its-packs-composition-plan-094-task-114"]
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
  dl-007, dl-049) against `draft → in-discussion → ready`; 4 ADRs (`approved`) against `draft →
  pending → accepted → superseded`; 17 bugs (`approved`) against `draft → open → triaged → planned →
  in-progress → in-review → resolved → closed`. Tasks (113 `done`, task-114 `approved`, this task
  `draft`), plans (91 `done`, 3 `active`), tech-specs (3 `approved`), the kept `pack` (6) and
  `pack-release` (12) fit their machines. Each of the 17 bugs was fixed by a `done` task (bug-001 by
  plan-018 › step 4, `67b1b78`, with no task). No `src/` code reads these states.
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
    `plan`'s `waiting: [active]`, `amendable` on seven types, `release-line`, `release`,
    `feedback`; `task` requires `release` (`not-applicable` allowed): no task carries it, and the
    packs' task template has no such field; 0.3.2's `workflow list` reports none missing (dl-055
    Q4), but `memory submit` refuses a task without it (`missing required field on submit:
    release`, tried on a scratch copy of the adopted configuration).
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
- **Plans' history:** 15 plans name `decision-log-ingest` › `rule` (this repository's phase;
  plan-094 among them) and 4 `sw-life-cycle` › `tooling`; the packs' workflows have neither phase,
  and the 12 `sw-life-cycle` plans then name `software`'s workflow. 0.3.2 does not warn on them;
  they stay as history (dl-055 Q3), new decision-log plans taking `approve` (dl-055 Q5).
- **Line rule:** `check:texts` (`repository-practice` rule 5, dl-046 P1) exempts this repository's
  `generated:begin` regions, not WingFoil's `wingfoil:generated:begin`; on a scratch copy of the
  adopted configuration it fails on three composed lines (`built-in/feedback.md:26`, 129
  characters; `built-in/kanban.md:31`, 104; `AGENTS.md`'s region, 105), which the composition fixes
  and this repository cannot edit.
- **`workflow list`:** exit 0, 14 warnings (W-16). On the scratch copy of the adopted
  configuration before the migration: 11 workflow warnings and 78 `W_MEMORY_INVALID_STATE` (57
  decision-logs, 17 bugs, 4 ADRs). No `AGENTS.md`.

## Acceptance

`npm run build` precedes the commands. The commits are in this order (plan-094 point 3); the
task's branch is `task/task-115-adoption` from the plan's branch, in a worktree.

**Departures from plan-094 point 3, for the approver's ruling at this task's backlog gate**
(dl-019), each with the recommendation the criteria below follow:
- **D1, the line rule:** `repository-practice` rule 5 (1.5) and `check:texts` exempt the three
  `.wingfoil/**/built-in/` folders and the region between `<!-- wingfoil:generated:begin -->`
  and its end marker, files the composition writes (amends dl-046 P1's scope; red first, in `src/`
  and its tests, as (a1) before (a)), recorded as a note on dl-046 with the ruling and its date.
  Without it, the branch CI fails at (a). *Alternative (rejected):* all of `.wingfoil/` and
  `AGENTS.md` exempt by path, broader than the files the composition writes.
- **D2, the templates:** `bug`, `task`, `decision-log` and `plan` keep this repository's templates
  (`.wingfoil/memory/templates/custom/`) through `template.file` overrides, against point 3's and
  dl-055 Q4's "composed templates": the packs' bug template lacks the `severity` the override
  requires, and the task's lacks `pack` and `depends_on`. `adr` and `tech-spec` take the packs'.
  *Alternative:* the packs' templates, this repository's fields added by hand at each `add`.
- **D3, the roles' descriptions:** the seven shared roles keep this repository's descriptions as
  recorded overrides (`tech-lead` "owns pack releases and `compat.yaml`", not the pack's "triages
  bugs and runs a release"). *Alternative:* the composed text.
- **D4, the order:** `AGENTS.md` moves from (e) to (a), and `docs/wingfoil-known-behaviours.md`
  is created in (a) with its *Checked against* `wingfoil@0.3.2` line and the hand-edit entry
  (filled in (b)), since `check:composition` compares the
  region at every commit and the pack's `wingfoil-cli` (bound from (a)) points to that file.
- **D5, `release`:** `release: not-applicable` in the kept task template, and given to task-114
  and this task in (a), so their next `memory submit` passes (dl-055 Q4 allows the value).
The decision each recorded override or addition names is the decision-log that rules it, or this
task for D2 and D3.
1. **(a0) The migration script** (`npm run migrate:states`, `src/migrate-states.ts` and
   `src/migrate-states-cli.ts`, red first). It reads the elements from the paths `memory.yaml`
   declares for the three types. Dry run by default: one line per element it would change, `<path>:
   <from> → <to>`, and a count per type; `--apply` writes; `--type decision-log|adr|bug` limits it,
   and its refusals, to one type. The map: decision-log `approved → ready`, `pending →
   in-discussion`; ADR `approved → accepted`; bug by the list of criterion 2, held in the script's
   source, each bug named. An element already in a state of its type's new machine (its target,
   `draft`, an ADR's `pending`) is left and counted; any other state, or a bug not in the list, is
   refused before anything is written, exit 1, one line each. Only the frontmatter's `status:` value
   changes: every other byte of the file stays (comments, quoting, the body). `--apply` refuses a
   dirty working tree, exit 1. Exit 2 on an I/O error, 3 on bad usage. Tests in
   `tests/migrate-states.test.ts` on files the test writes. The dry run's output on the branch
   recorded in the notes, and the build reviewed up to (a0) before any `--apply`. The script stays,
   its run recorded; a later migration is a change of its own.
   **(a1) D1's change**, its own commit after (a0) and before (a): `check:texts` exempts the three
   `.wingfoil/**/built-in/` folders and WingFoil's generated region (`src/check-texts.ts` or
   `src/markdown-lines.ts`, a test in `tests/` red first, its red run recorded);
   `repository-practice` 1.4 → 1.5 with rule 5's new exemption; the note on dl-046 (D1).
2. **The bugs' targets**, ruled by the approver at this task's backlog gate (plan-094 point 4,
   which names the Design; written here so that the gate rules them):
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
     records use); `adr` and `tech-spec` on the packs' templates; the seven shared roles'
     `description`s (`team.roles[<role>].description`) as today (D3, decision task-115);
   - `pack.md` and `pack-release.md` moved to `.wingfoil/memory/templates/custom/`, their
     `memory.yaml` paths with them; the six shared workflows' custom files removed;
     `sw-life-cycle` renamed `templates-life-cycle` (file, `name:`, include), its phases unchanged;
   - the known-behaviours entry for the hand edits (the YAML merge, F-007; the migration's states,
     F-036; dl-055 A6) added to the custom `wingfoil-cli`, so its rule 2 holds;
   - `tests/composition-record.test.ts` (task-114 criterion 6): `runCheckComposition` on this
     repository's tree exits 0, red first (written before the record, failing), run by
     `test:shard` with no new CI step;
   - D4's `docs/wingfoil-known-behaviours.md` with the
     hand-edit entry; D5's `release: not-applicable`; the custom `adr.md` and `tech-spec.md`
     removed; the custom `wingfoil-cli` 1.7 → 1.8 with the hand-edit entry as W-19 (ids are not
     reused) until (b) removes it;
   - `npm run check:composition` exits 0 on the commit.
4. **The approver's three commits**, right after (a), on the task's branch: `npm run
   migrate:states -- --apply --type <t>` and a commit per type (decision-log, adr, bug), the
   approver's identity, the commands given in full by the agent. After them, every element's
   state is in its machine: `workflow list` reports 0 `W_MEMORY_INVALID_STATE` (78 before).
5. **(b) The directives:** the custom `doc-versioning`, `security-secrets`, `determinism`,
   `traceability` and `wingfoil-cli` removed; `repository-practice` 1.5 → 1.6 with
   `determinism`'s and `traceability`'s repository-specific rules (Context); `schema-notes` 1.0
   with rule 8, bound in `global`; `docs/wingfoil-known-behaviours.md` (*Checked against*
   `wingfoil@0.3.2`) with the 15 rows, the hand-edit entry and the recheck paragraph, W-16's
   handling pointing to `engine-practice`'s list (the file created in (a), D4); "the lint's
   paths" (dl-055 Q6) need no change: no ESLint rule reads the directive, the test below being
   its only reader; the citations of `wingfoil-cli` rule 8 in `src/`,
   `tests/` and the workflows become `schema-notes`' (the text `feedback:note` writes included,
   its test with it); `tests/wingfoil-feedback.test.ts` and the inbox README read the new file;
   the README's Rules as dl-057 N6 says (N2 not applied: this repository sets no `duplicate`
   until `governance/wingfoil-dogfood`'s next release).
6. **(c) `engine-practice` 1.0** (dl-056 E1 … E5, E7's known-noise list measured on this branch
   with `templates-life-cycle`, the unused workflows listed and never started, E8, E10, E11; dl-055
   A3's inventory name `{date}-{scope}-friction-inventory.md` and the periodic timing) and
   **`inbox-sync` 1.0** (dl-057 N1, N3; adds or tightens only, spec-001 §10.1), both bound in
   `global`.
7. **(d) The kept workflows**, each changed workflow's `version` bumped: `wingfoil-release-intake`
   8 → 9 (dl-057 N6: `record` syncs for a new release too, the inbox in its `produces`); SA-1 cited
   in `tooling-delivery` › `review` and SA-2 in `pack-release-cycle` › `approve-publication`
   (dl-056 E5); the comments naming `sw-life-cycle` now `templates-life-cycle` (`pack-ingest`,
   `tooling-change`, `tooling-delivery`); the decision-log states named by `pack-ingest`
   (`pending → approved`), `templates-inception` (`draft → pending`) and `pack-cycle` ("is
   approved") now the packs' (`in-discussion`, `ready`).
8. **(e) The agent's email:** `npm run -s wingfoil -- dna update team.agents.claude --entry-email
   noreply@anthropic.com` (dl-056 E6, the address of its `Co-Authored-By`), a recorded addition;
   `approval_authority: false` kept. `dna update` makes its own `wf(dna)` commit with
   `dna.yaml` alone, so `composition.yaml`'s addition joins that commit (`git commit --amend`, its
   subject and trailer kept), and the check passes on it.
9. **At every commit from (a) on:** `composition.yaml` updated with the YAML files, `npm run
   check:composition` exits 0 (the approver's commits included). **At the end:** `npm run -s
   wingfoil -- workflow list` exits 0 with only the warnings `engine-practice` lists, their count
   recorded; `npm test`, `lint` and the CI's checks pass; `check:texts -- --base
   dl/dl-055-dl-057-actions` exits 0; `package-lock.json` unchanged; no file outside `.wingfoil/`,
   `AGENTS.md`, `composition.yaml`, `docs/` (the known behaviours, the inbox README, the element
   states, task-114's `release`, this task, plan-094, and a row of `docs/owed-items.md` for an item
   found on the way, `repository-practice` rule 4; the plan's own rows are point 7's), `src/` (the
   script, D1's change, rule 8's citations), `tests/` and `package.json`'s `scripts` changed.
10. **dl-039's checks** on the frozen commit, as task-114's; **delivery** into the plan's branch
    on the approver's OK (plan-094 point 1); **the check on `main`**: `main`'s CI after plan-094's
    merge, then `approved → done` with plan-094's close.

## Design

**Modules.**
- `src/migrate-states.ts` (new): `runMigrateStates(argv, { cwd? })` returning `{ code, lines }`,
  as `runCheckComposition`; the map, the bug list, the scan, the edit. Exit codes of criterion 1.
- `src/migrate-states-cli.ts` (new): prints `lines` on standard output for exit 0 and 1, on
  standard error for 2 and 3; `migrate:states` in `package.json`'s `scripts`.
- `src/check-texts.ts` (a1): `inScope` drops a path under a `built-in/` folder of `.wingfoil/`
  (`/^\.wingfoil\/(?:[^/]+\/)*built-in\//`), and `generatedLines` also reads WingFoil's region
  (`REGION_BEGIN` … `REGION_END`, imported from `src/output.ts`), a region with no name that
  closes on its own end marker only; this repository's `MARKER` unchanged.

**The migration** (`npm run migrate:states [-- --apply] [-- --type <t>]`):
1. Arguments (`parseArgs`, strict, no positionals): `--apply` (boolean), `--type` one of
   `decision-log`, `adr`, `bug`, given once; anything else exit 3.
2. The tree is the current directory's `git rev-parse --show-toplevel`; `.wingfoil/memory.yaml`
   read and, for each type selected, its `types.<t>.path` (`<dir>/{id}.md`, the only shape
   accepted: `{id}` once, as the last segment's stem; another shape is a refusal naming the type,
   exit 1, a configuration problem rather than I/O; an unselected type's path is not read under
   `--type`). A missing or unreadable `memory.yaml` is exit 2. The paths are the same before
   and after (a) (the composed `memory.yaml` declares `docs/memory/<type>/{id}.md` for the
   three). The files are the directory's `*.md`, sorted by name; a missing directory holds none.
3. For each file, read as text and never re-joined: the status value is replaced in the original
   text at its offset, so every other byte stays (CRLF, a missing final newline). The
   frontmatter (line 1 `---` to the next `---`) holds exactly one top-level `status:` line
   (`/^status:[ \t]*(["']?)([a-z-]+)\1(?:[ \t]+#.*)?[ \t]*$/`, a
   comment only after a blank); none, several, or another shape: a refusal `<path>: no single
   plain status line`. The element's id is the file name's stem; a frontmatter `id` that differs
   is a refusal, a missing one accepted (the stem is the id). The value is mapped:
   - decision-log: `approved → ready`, `pending → in-discussion`;
   - adr: `approved → accepted`;
   - bug: the id's `bug-<n>` prefix looked up in `BUG_TARGETS` (17 entries, each a target and a
     comment naming its fixer, criterion 2); a bug not in the list: a refusal.
   Left and counted, the same rule for the three types: any state of the type's new machine (the
   Acceptance's "already in a state of its type's new machine", its parenthetical read as
   examples, so an ADR's `superseded` and a listed bug's `open` too; an interpretation for the
   approver, with no effect on the branch: every element is `approved` or `pending`); a bug must
   still be in `BUG_TARGETS`. WingFoil's implicit `deprecated` is refused
   (none on the branch). Any other state: a refusal `<path>: <state> has no target in <type>'s
   machine`.
4. Refusals: all of them listed, sorted, then `migrate:states: <n> refusal(s), nothing written`,
   exit 1, before any write, dry run included.
5. Dry run (no `--apply`): one line `<path>: <from> → <to>` per change, then per type
   `<type>: <n> to change, <m> left`, exit 0.
6. `--apply`: `git status --porcelain --untracked-files=normal` empty, else its entries and `the
   working tree is not clean`, exit 1; then each change written as the dry run lists it: the
   status line's value replaced in place (its quotes and comment kept), every other byte of the
   file kept, line endings included; the same lines as the dry run, ending `migrate:states:
   <n> written`. An I/O error exit 2, naming the path (a file changed since the scan is one);
   files written before it stay (the approver's `git checkout -- <dir>` restores them, recorded
   in the CLI's header comment).

**Tests** (`tests/migrate-states.test.ts`): `withRepo` (`tests/support/git-repo.ts`) builds a git
repository with a `.wingfoil/memory.yaml` (three types, paths as this repository's) and elements
in given states, committed; each case runs `runMigrateStates` on it.

**Red steps** (dl-018), all written first against a stub returning `{ code: 99, lines: [] }`,
the red run recorded:
1. usage: an unknown option, `--type` unknown or repeated, a positional; the CLI's streams
   (standard output for exit 0 and 1, standard error for 2 and 3), as `check-texts.test.ts` runs
   its CLI;
2. the dry run: the map for each type, elements left and counted, `--type` limiting the output,
   the tree unchanged byte for byte;
3. the refusals: a state with no target, a bug not in the list, no status line, two, a status
   only in the body, refusals of another type ignored under `--type`, nothing written;
4. `--apply`: only the status value changes (quotes, a comment, CRLF, a body line `status:`
   kept, a file with no final newline), `--apply --type <t>` writing that type only, a dirty
   tree refused, a write error exit 2 (a read-only element file; skipped when the tests run as
   root), a second run changing nothing;
5. `memory.yaml`: a path of another shape (ignored when its type is not selected), a missing
   directory, a missing `memory.yaml` (exit 2); a frontmatter `id` differing from the file name,
   a missing one accepted.
Then `BUG_TARGETS` checked against the repository's own `docs/memory/bug/`: every entry has a
file, and every file of `bug-001` … `bug-017` has an entry; later bugs are not read, so a new bug
does not break the case.

**(a1) red step:** cases in `tests/check-texts.test.ts`: a long line added in
`.wingfoil/directives/built-in/x.md` and in `.wingfoil/memory/templates/built-in/x.md` not
reported, one in `.wingfoil/directives/custom/x.md` reported; a long line inside WingFoil's
region not reported, one after its end marker reported, an unclosed region running to the end.
The title of the case "exempts the files under tests/fixtures/ and CATALOG.md at the root, nothing
else" changes to name the `built-in/` folders, the new paths folded into it.

**The (a) commit**, assembled on the task's branch:
1. `tests/composition-record.test.ts` first (red: no `composition.yaml`), committed in (a).
2. `npm run compose` with dl-055's parameters into a scratch directory outside the tree; its
   three `built-in/` folders copied into `.wingfoil/`; the four YAML files written by hand from
   the composed ones plus the additions and overrides (F-007: no merge verb), the record written
   alongside, each `file` addition's `sha256` computed with `sha256sum`.
3. `AGENTS.md`: a heading and one paragraph, then the composed `AGENTS.region.md` verbatim.
4. The custom moves and removals of criterion 3, D4's file, D5's `release`, `wingfoil-cli` 1.8.
5. Checks before committing: `check:composition` 0, `npm test` green (the new test, and
   `tests/wingfoil-feedback.test.ts` reading W-19), `lint` 0, `check:texts` 0 on the staged
   diff. Then the commit, and after it (W-15: the CLI reads `HEAD`): `workflow list` 0, its count
   recorded (78 `W_MEMORY_INVALID_STATE` expected), and `check:texts -- --base
   dl/dl-055-dl-057-actions`; a failure fixed by an amend of the unpushed commit.

**The order** (criterion 1 … 8): (a0) and its review; (a1), whose commit also carries
`repository-practice` 1.4 → 1.5 (rule 5's exemption) and the note on dl-046 (D1, the ruling of
2026-12-02); (a); the dry run on (a)'s commit recorded; the approver's three `--apply` commits;
(b); (c); (d); (e) with its `--amend`. Commit, then check: after each commit `check:composition`
from (a) on, and `workflow list` and `lint` when it touches `docs/memory`, `docs/plans` or
`.wingfoil`.

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, each red run: the
     command and its failing count (dl-018). An Acceptance criterion that cannot hold: why, the
     proposed reading and the approver's ruling with its date; the Acceptance text stays as
     approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-02: added with `memory add` on the plan's branch (`83dcb7a2`), a departure from
  `deliver` (plan-094 point 1), task-114 as precedent.
- 2026-12-02: independent review of the body (dl-017, `7f06914f`), with commit (a) simulated on a
  scratch clone (`check:composition` exit 0; `workflow list` 89 warnings, 78 of them the elements'
  states): approve after amendments; two blockers (the composed lines over 100 characters failing
  `check:texts` at (a), now D1; `memory submit` refusing a task without `release`, now D5), two
  major (the agent's email commit failing the check at every commit, now the `--amend`; the kept
  templates not flagged, now D2), seven minor (the role descriptions, now D3; the interval before
  the known-behaviours file, now D4; the migration script's gaps; the plans' history; the version
  bumps and W-19; `docs/owed-items.md` excluded; "the lint's paths" dropped silently, now a no-op
  stated) and six nits (the comments to change; the counts; the targets' place; `depends_on`; the
  custom `adr.md` and `tech-spec.md` removed; the lines, none over 100), all applied in the
  amending commit. D1 … D5 go to the approver at the backlog gate. A re-review follows.
- 2026-12-02: re-review (`2d56c370`): approve after amendments; the 17 findings resolved as
  recorded; D1 … D5 sound; one major (D3 contradicting criterion 3's overrides, now the seven
  descriptions as overrides), three minor (`repository-practice` bumped twice to 1.5, now (b) 1.5 →
  1.6; D1's commit with no place in the order, now (a1) under criterion 1, and "at every commit"
  now "from (a) on"; no note on dl-046 for D1, now planned) and two nits (D1's rejected
  alternative named; the known-behaviours file's *Checked against* line from (a)), all applied as
  worded; no further re-review (wording only, no decision changed, dl-056 E8).
- 2026-12-02: the approver's ruling at the backlog gate, "as recommended": D1 … D5 accepted as
  worded, and the 17 bugs' targets (all `approved → closed`, each with the fixer named in
  criterion 2) confirmed; approved into the backlog (`4e74fa98`).
- 2026-12-02: independent review of the Design (dl-017, `4e88e194`): approve after amendments; no
  blocker, two major (`workflow list` run before the commit, against W-15, now after it; the
  `BUG_TARGETS` case breaking on a new bug, now bounded to `bug-001` … `bug-017`), five minor
  (CRLF split off before matching; red cases for the CLI's streams, `--apply --type` and a write
  error; `npm test` in (a)'s checks; (a1)'s directive bump and dl-046 note placed in its commit;
  the id from the file name, a differing `id` refused) and four nits (a comment only after a
  blank; "left" read as the whole machine, `deprecated` refused; a path of another shape a
  refusal, exit 1; `withRepo` and the `check:texts` case title), all applied. The reviewer
  composed with dl-055's parameters: the three types' paths are unchanged, and every composed
  line over 100 characters lies under a `built-in/` folder or in the region (19 lines). A
  re-review follows (the refusals and an exit code changed).
- 2026-12-02: re-review of the Design (`a7542fc0`): approve after amendments; the 11 findings
  resolved as recorded; the new refusals consistent with criterion 1; no major, two minor (the
  edit described through `splitLines`, which drops line endings, now a replacement at the value's
  offset with a case for a missing final newline; "left" read broadly for ADRs and literally for
  bugs, now one rule for the three types, the parenthetical read as examples, an interpretation
  for the approver with no effect on the branch) and two nits (a missing `id` accepted; an
  unselected type's path not read, a missing `memory.yaml` exit 2), all applied as worded; no
  further re-review (wording, and a reading with no effect on the branch).
- 2026-12-02: the approver confirmed the Design's reading of criterion 1's parenthetical (any
  state of the type's new machine left and counted, `deprecated` refused) and the start of
  (a0)'s build.
- 2026-12-02: (a0) built. Red: `node --test dist/tests/migrate-states.test.js` against a stub
  returning `{ code: 99, lines: [] }` and an empty `BUG_TARGETS`, 25 tests, 25 failing; green:
  25 passing, `lint` 0. The dry run on the branch (`npm run migrate:states`, exit 0): 78 lines,
  55 decision-logs `approved → ready`, 2 `pending → in-discussion` (dl-007, dl-049), 4 ADRs
  `approved → accepted`, 17 bugs `approved → closed`; `decision-log: 57 to change, 0 left`,
  `adr: 4 to change, 0 left`, `bug: 17 to change, 0 left`; no refusal. The build up to (a0)
  goes to an independent review before any `--apply` (criterion 1).
- 2026-12-02: independent review of (a0)'s build (dl-017, `1380816c`): approve after amendments;
  `--apply` run on a detached copy of the branch: 78 files, one `status:` line each, as the dry
  run; no blocker, no major, three minor (bytes not valid UTF-8 turned to U+FFFD on write, now a
  refusal before any write; the write splicing at the scanned offset blindly, now refused when the
  value changed since the scan; the bug-list test not checking the fixers, now criterion 2's
  fixers compared literally) and four nits (a path with `.` or `..` segments, now refused; the
  usage line, kept as one line as `check:texts` prints it and the Design says; a second `id:`
  line, now refused; a repeated `--apply` untested, now a usage case), applied but the second
  nit. 28 tests passing, `lint` 0, the dry run unchanged. A re-review follows (refusals added).
- 2026-12-02: re-review of (a0)'s fixes (`70df08be`): approve; the findings resolved as recorded,
  the kept usage line reasonable, the dry run and an `--apply` on a detached copy unchanged (78
  files, one line each); two nits (the write re-reading the file without the UTF-8 check, now
  the whole file compared with the text scanned; "changed since the scan" absent from the Design
  and the header comment, now in both), applied; no further re-review (nits).
- 2026-12-02: (a1) built. Red: `node --test dist/tests/check-texts.test.js` with the three new
  cases (WingFoil's region, an unclosed one, the `built-in/` folders in the scope case, its title
  changed), 46 tests, 3 failing; green: 46 passing, `lint` 0. `repository-practice` 1.4 → 1.5
  (rule 5) and the note on dl-046 in the same commit.
- 2026-12-02: (a) assembled. Red: `node --test dist/tests/composition-record.test.js` before the
  record, 1 test failing (`composition.yaml: missing`). The composition run from the tags' commit
  (`38a3fb08`) with dl-055's parameters; `composition.yaml` records 30 additions (the six `init`
  built-ins, the DNA's, `roles.yaml`'s, `types.pack` and `types.pack-release`, the custom
  includes) and 14 overrides (`waiting` removed, the bug's `required`, the four kept templates,
  the approver's roles, the seven roles' descriptions). Before the commit: `check:composition`
  exit 0, `npm test` 1631 passing, `lint` 0. After it (W-15): `workflow list` exit 0, 89
  warnings: 11 of the workflows (5 `W_WORKFLOW_UNBOUND_TOKEN`, 5 `W_PHASE_EXIT_STATE_UNDETERMINED`,
  1 `W_PHASE_PRODUCES_OWNER_IMPLICIT`) and 78 `W_MEMORY_INVALID_STATE`, as expected; `check:texts
  -- --base dl/dl-055-dl-057-actions` exit 0.
- 2026-12-02: independent review of (a1) and (a) (dl-017, `7a20fbb5`, `ee406c21`): approve after
  amendments. The reviewer checked criterion 3 item by item, the `built-in/` folders and the
  region byte for byte against the composition, and on a scratch copy: `migrate:states --apply`
  then a commit gave 0 `W_MEMORY_INVALID_STATE` and `check:composition` 0; `memory submit` of
  task-114 and task-115 passed with `release`. No blocker; one major (the rule comments of
  `memory.yaml` dropped, among them plan-081's ruling on a plan's `phase`, written nowhere else;
  now restored above their keys), two minor (the DNA's comment on the agents' authority, now
  restored with the methodology's; `inScope`'s doc comment displaced, now its own and current)
  and four nits (the YAML headers over 100 characters and the DNA's two long values, now wrapped
  and folded, the parsed values unchanged; the interim state and the dl-046 note, recorded below;
  the WingFoil region exempt in any Markdown file, as this repository's markers, no change), all
  applied; no re-review (comments and wrapping, no value changed).
- 2026-12-02: two facts of the state between (a) and (b), recorded as the review asked: the
  custom and the composed `determinism`, `traceability`, `doc-versioning`, `security-secrets` and
  `wingfoil-cli` share their ids and both apply until (b) removes the custom files; the note on
  dl-046 lies outside criterion 9's list of `docs/` paths, required by D1 as ruled.
- 2026-12-02: criterion 4, the approver's three commits (`4b8cdf14` decision-logs, `8ca6fc86`
  ADRs, `ee608a76` bugs), each `migrate:states -- --apply --type <t>` and `check:composition`
  exit 0 before its commit: 57, 4 and 17 files, one `status:` line each (78 lines, no other line
  changed). After them: `workflow list` exit 0 with 11 warnings, 0 `W_MEMORY_INVALID_STATE` (78
  before); `check:composition` exit 0; the dry run `0 to change` for the three types (57, 4, 17
  left).
- 2026-12-02: (b) built. Red: `node --test dist/tests/feedback-note.test.js` with the note's and
  the lint's citation of `schema-notes` rule 1 asserted, 7 tests, 1 failing; green after the
  citations changed (`src/check-packs.ts`, `src/feedback-note.ts`, `src/schema-digest.ts`, the
  test's title, `templates-life-cycle` 8 → 9). The five custom directives removed;
  `repository-practice` 1.5 → 1.6 (rules 7 and 8); `schema-notes` 1.0 bound in `global`, its
  member added to `composition.yaml`'s `global` addition, `roles.yaml` version 4 → 5;
  `docs/wingfoil-known-behaviours.md` holds the 16 rows (W-02 … W-19, ids kept) and the recheck
  paragraph, W-07, W-16 (its handling now `engine-practice`'s list) and W-18 restated for the
  adopted configuration; `tests/wingfoil-feedback.test.ts` and the inbox README read the new
  file, the README's Rules naming the pack's `wingfoil-cli` and `schema-notes` (dl-057 N6, N2 not
  applied; `inbox-sync` joins them in (c)). Before the commit: `npm test` 1631 passing, `lint`,
  `check:packs` and `check:composition` 0.
- 2026-12-02: (c) written. `engine-practice` 1.0 (dl-056 E1 … E5, E7, E8, E10, E11 as rules 1 … 9;
  dl-055 Q3's inventory name and periodic timing as rule 10; the composed and unused workflows as
  rule 11) with the known-noise list measured on this branch after (b): `workflow list` 11
  warnings, `workflow status` plan-010, plan-079 and plan-094 as open runs and dl-007 and dl-049
  as ungated; `inbox-sync` 1.0 (dl-057 N1, N3, and N2 held). Both bound in `global`, members of
  `composition.yaml`'s `global` addition, `roles.yaml` version 5 → 6; the inbox README names
  `inbox-sync`; W-09 and W-18 now point to `engine-practice`. The register's rows these rules
  cite (E7's measures, the `intake.yml` detection) are plan-094 point 7's.
- 2026-12-02: (d) applied, each changed workflow's version bumped: `wingfoil-release-intake`
  8 → 9 (`record` syncs the inbox for a new release as for a pin bump, citing `inbox-sync`; the
  inbox README in its `produces`; W-11 and the known behaviours read in the new file);
  `tooling-delivery` 5 → 6 (SA-1 in `review`; the comment on `templates-life-cycle`);
  `pack-release-cycle` 11 → 12 (SA-2 in `approve-publication`); `pack-ingest` 2 → 3 (the comment;
  `draft → in-discussion`, `in-discussion → ready`); `tooling-change` 3 → 4 (the comment);
  `templates-inception` 4 → 5 (`draft → in-discussion`); `pack-cycle` 9 → 10 ("is ready"). SA-1
  is cited in `tooling-delivery` only, as dl-056 E12 and criterion 7 say; `kanban-delivery`, its
  pair under W-13, does not cite it: a difference between the two loops for the approver's
  reading at this task's review. `npm test` 1631 passing before the commit.
- 2026-12-02: (e) applied: `npm run -s wingfoil -- dna update team.agents.claude --entry-email
  noreply@anthropic.com` made its own `wf(dna)` commit with `dna.yaml` alone (the email added,
  `approval_authority: false` kept, the DNA's `version` 12 → 12.1, which the check drops);
  `check:composition` then exit 1 (`team.agents[claude].email: not composed and not a recorded
  addition`); the addition recorded (decision dl-056) and amended into that commit, its subject
  and `WingFoil-Version` trailer kept (`f6c76525`); `check:composition` exit 0 on it, `workflow
  list` 11 warnings, `lint` 0.
- 2026-12-02: independent review of (b) … (e) (dl-017, `f9ed431d` … `8a088f91`): approve after
  amendments. The reviewer ran `check:composition` at each of the four commits (exit 0), `npm
  test` at the head (1631 passing), matched the known-noise list to `workflow list` and `workflow
  status` entry by entry, found criterion 9's paths respected and every row carried over. No
  blocker, no major; four minor: SA-1 absent from `kanban-delivery` (not applied: criterion 7
  names `tooling-delivery` only, so adding it is the approver's ruling, with the recommendation to
  add it, the two loops differing only in roles and descriptions under W-13); `engine-practice`
  rule 1 silent on the other kept workflows (now named as hand-run); the `global` addition's one
  decision for members ruled by dl-056 and dl-057 (a comment in `composition.yaml` names them, the
  format holding one entry per key); W-18's behaviour column stale (restated). Four nits: two YAML
  comment lines over 100 characters (rewrapped); W-07's way out of the kept `waiting` states
  (`deprecate`, added); the amended `wf(dna)` commit carries the CLI's `WingFoil-Version` trailer
  alone, kept as the CLI wrote it, the agent's content credited by this note; `AGENTS.md`'s region
  naming `sw-life-cycle` (the heading above it now points to `engine-practice` rule 11). A
  re-review follows (rule 1 changed).
- 2026-12-02: re-review of the fixes (`47299385`): approve after one minor amendment; the eight
  findings resolved as recorded, leaving SA-1 out of `kanban-delivery` for the approver judged
  right (its ruling to go in the gate's packet); one minor (`pack-release-cycle` named by no rule,
  now in rule 1's list) and two nits (rule 3's mapping extended to the other hand-run workflows,
  now cited as dl-056 E4, a rule change recorded here under `engine-practice` rule 6; the list
  read by workflow, now "wherever they are included"), applied; no further re-review (the minor
  names a workflow the rule already covered by its first sentence).
- 2026-12-02: the approver's ruling on SA-1 in `kanban-delivery` (beyond criterion 7's list):
  "add it" (dl-019). `kanban-delivery` 7 → 8, its `review` citing SA-1 with `tooling-delivery`'s
  sentence, so the two loops differ again only in roles and descriptions (W-13).
- 2026-12-02: dl-039's checks on the frozen commit `403c83dd`, from a clean working tree on Node.js
  22.21.0 (npm 11.6.2) after `npm ci` and `npm run build`: `npm run validate:publication` (32
  runs, 0 failed), the golden tree in publication mode (26 runs, 0 failed), `workflow list` exit
  0 (11 warnings, the known noise), `check:composition` exit 0, `npm test` exit 0 (1631 tests at
  `878ad203`, no change under `src/` or `tests/` since), the tree clean afterwards; the branch CI
  run 46920056525 green on `403c83dd` (four jobs, the longest 13m38s). This note is
  documentation-only and needs no new run (dl-039 R1).
- 2026-12-03, plan-094's close review: run 46920056525's four jobs, as dl-039 R3 asks:
  `validate (22.12.0, 1)` 13 min 8 s, `(22.12.0, 2)` 6 min 24 s, `(22.21.0, 1)` 13 min 38 s,
  `(22.21.0, 2)` 4 min 25 s, none over 25 minutes. Documentation-only, no new run.
