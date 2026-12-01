---
id: task-112-the-wingfoil-pin-raised-to-0.3.2-the-configuration-0.3.2-reads-the-lockfile-the-minimatch-rows-and-the-built-in-ids-plan-091-task-112
type: task
title: "The WingFoil pin raised to 0.3.2: the configuration 0.3.2 reads, the lockfile, the minimatch rows and the built-in ids (plan-091 task-112)"
status: draft
pack: ""            # tooling task (tooling-delivery v5), plan-091 task-112
depends_on: []
tags: ["tooling","wingfoil","pin","W10"]
---

## Context

plan-091 hosts this task (its Steps 2; points 1, 4 and 11 of its outline, ruled on 2026-12-01). It
is a tooling task under `tooling-delivery` v5: the governance pin, `package.json`'s `wingfoil`,
raised from 0.2.2 to 0.3.2, the first step of this repository's adoption (W10), within
`wingfoil-release-intake` › `record`.

**Why.** WingFoil 0.3.2 is the latest release and is already recorded in `compat.yaml` (plan-060);
the pin stayed at 0.2.2. The row "The engine way of working" (`docs/owed-items.md`) names as the
adoption's first step 0.3.2's `workflow list` on a copy of `.wingfoil/` and its 8 errors fixed.
The rows "`check:pins` covering `overrides` in `package.json`" and "The `minimatch` override
removed once …" (bug-009, task-071) are triggered by the next dependency update, which this is.

**What exists today** (`main` at `28bddaf6`):
- **0.3.2 on `.wingfoil/`** (plan-091 › Context, read on a scratch copy committed with a fictional
  identity): `workflow list` exits 1 with 8 errors:
  - six `E_PHASE_PRODUCES_NOT_A_PATH`, a glob where 0.3.2 allows `[A-Za-z0-9._/{}-]`:
    `sw-life-cycle` 6 › phases[1] (`docs/memory/tech-spec/spec-001-*.md`, `schema/*.schema.json`),
    `wingfoil-release-intake` 7 › `record` (`src/matrix/wingfoil-*/package.json`,
    `src/matrix/wingfoil-*/package-lock.json`), `retrospective` 5 › phases[0]
    (`docs/retrospectives/*-friction-inventory.md`), `pack-release-cycle` 10 › `prepare`
    (`packs/**/CHANGELOG.md`);
  - two `E_WORKFLOW_ELEMENT_MISMATCH`: `pack-release` 1 › `release` (a `main` bound to no element)
    and `pack-cycle` 8 › `first-release` (a `sub` bound to `pack`) include `pack-release-cycle`,
    whose element is `pack-release`.

  It also gives 11 warnings, and 18 once the errors are fixed (plan-091 › Context: six
  `W_WORKFLOW_UNBOUND_TOKEN`, five `W_PHASE_PRODUCES_OWNER_IMPLICIT`, six
  `W_PHASE_EXIT_STATE_UNDETERMINED`, one `W_PHASE_ACTION_UNTARGETED`). 0.2.2 exits 0 today. The
  plan's review tried, on scratch copies, `{token}` patterns for the six globs, `element:
  pack-release` on `pack-release`, `iterate_over: pack-release` on `pack-cycle` › `first-release`,
  and the two includes removed: 0.2.2 and 0.3.2 both exit 0 on each.
- **The pin:** `package.json` `devDependencies.wingfoil` `0.2.2`, and `package-lock.json`;
  `check:pins` (`src/check-pins.ts`) reads the four dependency fields, not `overrides`. 0.3.2
  depends on `zod`, `js-yaml`, `commander` and `@modelcontextprotocol/sdk ^1.32.0`; the matrix's
  `src/matrix/wingfoil-0.3.2/package-lock.json` resolves that subtree for the matrix. CI's audit is
  `npm audit --omit=dev`, which skips a devDependency.
- **`minimatch`:** `overrides` forces `minimatch` 11.0.3. Under today's pins, `eslint` 10.12.0
  asks `^10.2.5`, its `@eslint/config-array` 0.23.5 `^10.2.4`, and `typescript-eslint` 8.71.1's
  `@typescript-eslint/typescript-estree` `^10.2.2`: none accepts 11. Their latest releases do
  (`eslint` 10.16.0 `^11.0.5` with `@eslint/config-array` 0.23.7 `^11.0.5`; `typescript-estree`
  8.74.0 `^11.0.1`), read on npm on 2026-12-01.
- **The built-in ids:** `src/wingfoil-builtins.ts` copies 0.2.2's six ids (W-11); the matrix's copy
  of 0.3.2's built-in directive files holds the same six.
- **Other mentions of the pin:** `.wingfoil/dna.yaml`'s stack entry "WingFoil CLI" `version:
  "0.2.2"`; `wingfoil-release-intake`'s sentence "On the 0.2.2 pin 'starts' means …";
  `pack-ingest` 1's "the pinned WingFoil has no skip"; the product brief 1.2's "pinned exact (0.2.2
  today)"; `src/wingfoil-builtins.ts`'s header. The other `0.2.2` in `src/` and `tests/` name the
  matrix's release or test values (W-01, `format_key: false`, fixtures), not the pin.
- CI never runs `workflow list` on this repository's `.wingfoil/`; the check after every commit
  under `.wingfoil/`, `docs/memory/` or `docs/plans/` runs it locally on the pinned CLI.

## Acceptance

`npm run build` precedes the commands. The work runs in a worktree of its own on
`task/task-112-…` from `main` (`npm ci` there); the main checkout stays on 0.2.2 until the merge.
1. **The configuration 0.3.2 reads** (commit (a), before the pin moves; plan-091 point 4 (a)):
   - the six globs replaced by patterns of `[A-Za-z0-9._/{}-]`, a `{token}` where a part varies,
     each naming the same files as before (the Design lists old and new);
   - the two element mismatches fixed. Recommended, for the approver's backlog gate:
     `pack-release` bound to `element: pack-release`, its include kept (a `main` with one phase
     whose element is the one `pack-release-cycle` drives); `pack-cycle` › `first-release`'s
     include replaced by a pointer in its description ("one `pack-release-cycle` run, by hand, on
     the pack's first `pack-release`"), since an `iterate_over: pack-release` with no selection
     may iterate every pack-release (12 today) and `where:` is not evaluated on 0.2.2 (W-09).
     *Alternative:* `iterate_over: pack-release` on `first-release`, or the pointer in both;
   - each changed workflow's `version:` bumped, its header or description naming why:
     `sw-life-cycle` 6 → 7, `wingfoil-release-intake` 7 → 8, `retrospective` 5 → 6,
     `pack-release-cycle` 10 → 11, `pack-release` 1 → 2, `pack-cycle` 8 → 9;
   - `wingfoil-release-intake` 8 (plan-091 ruling 1): `record` names the pin-bump path (a release
     already recorded: no `compat.yaml` row, no matrix folder, no catalog recompute; the pin and its
     lockfile, W-11, `wingfoil-cli` rules 5 and 7), its header names the pin bump among its
     starts, and the sentence "On the 0.2.2 pin 'starts' means …" is reworded for 0.3.2 (the
     facilitator still adds the retrospective's plan by `memory add`, unless the adoption rules an
     engine start);
   - `workflow list` exits 0 on 0.2.2 (the pin at this commit) and on 0.3.2 (the matrix's CLI,
     from the worktree), both outputs' diagnostics recorded.
2. **The warnings** (plan-091 point 4 (a), ruling 4): every warning of 0.3.2's `workflow list` after
   criterion 1 listed in the Design with its cause and a class: noise (kept, for the known-noise
   list the adoption takes over), a workflow fix, or a feedback note (`wingfoil-cli` rule 3). A fix
   that changes `kanban-delivery` or `tooling-delivery` (the six `W_PHASE_EXIT_STATE_UNDETERMINED`
   name them) goes to the approver before it is made; a fix in another workflow rides on
   criterion 1's bump. Typed `produces` (`{ type, path }`) is a fix only after commit (b).
3. **The pin** (commit (b)): `npm install --save-exact wingfoil@0.3.2` in the worktree;
   `package.json` `devDependencies.wingfoil` `0.3.2`; the lockfile's diff read and summarised in
   the Execution Notes: entries outside `wingfoil`'s subtree unchanged, or each change listed and
   handed to the approver before the commit; where the subtree differs from
   `src/matrix/wingfoil-0.3.2/package-lock.json`, recorded; `npm run check:pins` exits 0; the full
   `npm audit` reports 0 vulnerabilities (recorded; CI covers only `--omit=dev`).
4. **The `minimatch` rows** (commit (c); plan-091 point 4 (c)). Under today's pins `eslint`,
   `@eslint/config-array` and `typescript-eslint` do not accept `minimatch` 11 (Context), so the
   override stays. Recommended: `check:pins` reads `overrides`: each entry an exact version (a
   nested override object reported as not supported), and every lockfile entry of that package
   (`node_modules/<name>` and each nested `…/node_modules/<name>`) resolving to it; problems in
   the same form and order as the existing ones; red first. The override's row re-triggered to
   "the next update of `eslint` or `typescript-eslint`" (their latest releases accept 11), the
   `check:pins` row Closed by this task. *Alternative:* `eslint` 10.16.0 and `typescript-eslint`
   8.74.0 taken in this task, the override removed and both rows Closed (a lint upgrade inside the
   pin's task).
5. **The built-in ids** (commit (d)): `src/wingfoil-builtins.ts` compared with the ids that 0.3.2's
   `init` writes in a scratch repository with a fictional local identity (W-11): the list changed
   if it differs, its header naming 0.3.2 and how it was read.
6. **The words** (commit (e)): `.wingfoil/dna.yaml`'s stack version `0.3.2`; `pack-ingest`'s "the
   pinned WingFoil has no skip" checked on 0.3.2 (the CLI's `workflow` verbs read for a phase skip)
   and, if no longer true, reworded with a bump to 2; the product brief's "0.2.2 today" amended in
   place to 0.3.2 with its doc-versioning bump (1.2 → 1.3, recommended for the approver's backlog
   gate; *alternative:* an Open row); comments that mean the pin reworded. Mentions of the matrix's
   0.2.2 release and test values unchanged.
7. **Red first** (dl-018): before criterion 4 is built, new tests in `tests/check-pins.test.ts`
   fail and the red run's command and failing count are recorded: an override with a range; a
   nested override object; a lockfile entry of the overridden package at another version, top-level
   and nested. Criteria 1, 3, 5 and 6 change configuration, a dependency and content: checked by
   their commands (`workflow list` on both releases, `check:pins`, `npm audit`), as the testing
   directive allows for third-party configuration (`tooling-delivery` › `build`).
8. **The rest unchanged.** The diff touches only the workflows of criteria 1, 2 and 6,
   `package.json`, `package-lock.json`, `src/check-pins.ts` and its tests,
   `src/wingfoil-builtins.ts`, `.wingfoil/dna.yaml`, the product brief (if so ruled),
   `docs/owed-items.md` (criterion 4's rows), this task and plan-091. No other dependency changes
   (unless criterion 4's alternative is ruled).
   `npm test`, `lint` and the CI's checks pass, read from the branch CI and dl-039's local list;
   `npm run check:texts -- --base main` exits 0 on the branch.
9. **dl-039's checks** on the frozen commit: the branch CI once, every job's duration recorded;
   from a clean tree on Node.js 22.21.0 after `npm ci` and `npm run build`, `npm run
   validate:publication`, the golden tree in publication mode and `npm run -s wingfoil -- workflow
   list` (now 0.3.2), each exit 0; `workflow list` also on 22.12.0.
10. **Delivery** (`tooling-delivery` v5 `deliver`; plan-091 ruling 10): the privacy check of the
    diff recorded; on the approver's OK the merge `--no-ff` into `main`, pushed by the approver;
    then, before any other commit on `main`, `npm ci` and `npm run build` in the main checkout,
    `workflow list` and `lint` exit 0 there, and `main`'s CI on the merge read (its run id here
    and in plan-091); then the close commit and `approved → done`.

## Design

<!-- Filled at the start of the work. -->

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, each red run: the
     command and its failing count (dl-018). An Acceptance criterion that cannot hold: why, the
     proposed reading and the approver's ruling with its date; the Acceptance text stays as
     approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
