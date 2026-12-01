---
id: task-112-the-wingfoil-pin-raised-to-0.3.2-the-configuration-0.3.2-reads-the-lockfile-the-minimatch-rows-and-the-built-in-ids-plan-091-task-112
type: task
title: "The WingFoil pin raised to 0.3.2: the configuration 0.3.2 reads, the lockfile, the minimatch rows and the built-in ids (plan-091 task-112)"
status: approved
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

**What exists today** (`main` at `28bddaf6`, amended at plan-092's close for the advisory):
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
  `src/matrix/wingfoil-0.3.2/package-lock.json` resolves that subtree for the matrix. CI audits the
  root with `--omit=dev` (gating) and its whole tree (a warning only, dl-035), and every matrix
  lockfile in full (gating), so 0.3.2's subtree is already gated through the matrix's lockfile.
  `npm install --save-exact wingfoil@0.3.2` on a scratch copy (npm 10 and 11) changes no version
  outside `wingfoil`'s subtree, but drops `"peer": true` from nine entries
  (`@typescript-eslint/parser`, `acorn`, `eslint`, `express`, `hono`, `keyv`, `picomatch`,
  `typescript`, `zod`); within the subtree, the root resolves `express` 5.2.1, `hono` 4.13.18 and
  the sdk 1.32.1, where the matrix's lockfile has 5.3.0, 4.13.16 and 1.32.2.
- **The advisory of 2026-12-01:** GHSA-ghv9-86vm-4v8m (`cross-spawn` 7.0.0 … 7.0.6, critical),
  published on 2026-12-01, made `main`'s CI fail in "Audit every matrix release's lockfile" (run
  46605455571 on `28bddaf6`). Fixed by bug-017's task-113 (plan-092): `cross-spawn` 7.1.2 in the
  root and the four matrix lockfiles, merged at `5336d433`; `main`'s CI 46619989992 `success`.
  This task's branch starts from `main` after plan-092's close, where `npm audit` exits 0 in the
  root and in every matrix folder.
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
- `check:release` counts the workflows of the pinned CLI's `workflow list` JSON: 10 on 0.3.2
  against 16 on 0.2.2, a change the next pack-release's Validation notes (plan-091 point 4).
- 0.2.2's `workflow list` reads the working tree, 0.3.2's the committed tree (`HEAD`): an
  uncommitted edit is invisible to 0.3.2 (found by this task's review on a scratch worktree).
- CI never runs `workflow list` on this repository's `.wingfoil/`; the check after every commit
  under `.wingfoil/`, `docs/memory/` or `docs/plans/` runs it locally on the pinned CLI.

## Acceptance

**For the backlog gate** (the approver's rulings, each recommended in its criterion): the two
element fixes (criterion 1); the lockfile's `"peer": true` flags accepted as npm metadata (criterion
3); `check:pins` reading `overrides` and the override's row re-triggered, against the lint upgrade
(criterion 4); the product brief amended in place to 1.3, against an Open row (criterion 6); and the
commit (b′) for the warning fixes after the pin (criterion 2), beside plan-091 ruling 4's (a) … (e).
During the run, the approver rules a warning fix that changes a delivery workflow (criterion 2) and
a lockfile change beyond the flags (criterion 3).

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
     may iterate every pack-release (12 today) and `where:` is not evaluated on 0.2.2 (W-09); with
     the pointer, `pack-release-cycle`'s header ("Included by pack-cycle (first release) and by the
     pack-release main") and `pack-cycle`'s, where needed, reworded. *Alternative:* `iterate_over:
     pack-release` on `first-release`, or the pointer in both;
   - each changed workflow's `version:` bumped, its header or description naming why:
     `sw-life-cycle` 6 → 7, `wingfoil-release-intake` 7 → 8, `retrospective` 5 → 6,
     `pack-release-cycle` 10 → 11, `pack-release` 1 → 2, `pack-cycle` 8 → 9;
   - `wingfoil-release-intake` 8 (plan-091 ruling 1): `record` names the pin-bump path (a release
     already recorded: no `compat.yaml` row, no matrix folder, no catalog recompute; the pin and its
     lockfile, W-11, `wingfoil-cli` rules 5 and 7), its header and its `description:` name the pin
     bump among its starts, and the sentence "On the 0.2.2 pin 'starts' means …" is reworded for
     0.3.2 (the facilitator still adds the retrospective's plan by `memory add`, unless the adoption
     rules an engine start);
   - `workflow list` exits 0 on 0.2.2 (the pin at this commit) and on 0.3.2, run after commit (a),
     never on uncommitted edits (0.3.2 reads `HEAD`), with the main checkout's matrix CLI
     (`.cache/wingfoil-matrix/0.3.2/node_modules/wingfoil/dist/cli.js`; a fresh worktree has no
     `.cache/`); both outputs' diagnostics recorded; the behaviour offered to plan-091 point 5 as a
     W-entry candidate.
2. **The warnings** (plan-091 point 4 (a), ruling 4): every warning of 0.3.2's `workflow list` after
   criterion 1 listed in the Design with its cause and a class: noise (kept, for the known-noise
   list the adoption takes over), a workflow fix, or a feedback note (`wingfoil-cli` rule 3). A fix
   that changes `kanban-delivery` or `tooling-delivery` (the six `W_PHASE_EXIT_STATE_UNDETERMINED`
   name them) goes to the approver before it is made. The fixes land in a commit (b′) after the
   pin (typed `produces`, `{ type, path }`, is read only from 0.3.0): a workflow already bumped in
   commit (a) is not bumped again; one outside criterion 1's six (`bug-ingest`,
   `templates-inception`) gets its own bump, listed in the Design. A warning classed as a feedback
   note is only classed here; its entry and note are written at plan-091 point 5.
3. **The pin** (commit (b)): `npm install --save-exact wingfoil@0.3.2` in the worktree;
   `package.json` `devDependencies.wingfoil` `0.3.2`; the lockfile's diff read and summarised in
   the Execution Notes: entries outside `wingfoil`'s subtree unchanged apart from the `"peer":
   true` flags npm drops (Context; recommended, for the approver's backlog gate, accepted as npm
   metadata), any other change listed and handed to the approver before the commit; where the
   subtree differs from `src/matrix/wingfoil-0.3.2/package-lock.json`, recorded; `npm run
   check:pins` exits 0; the full `npm audit` reports 0 vulnerabilities (recorded; CI gates the root
   only with `--omit=dev`).
4. **The `minimatch` rows** (commit (c); plan-091 point 4 (c)). Under today's pins `eslint`,
   `@eslint/config-array` and `typescript-eslint` do not accept `minimatch` 11 (Context), so the
   override stays. Recommended: `check:pins` reads `overrides`: each entry an exact version (a
   nested override object reported as not supported), and every lockfile entry of that package
   (`node_modules/<name>` and each nested `…/node_modules/<name>`) resolving to it; problems in
   the same form and order as the existing ones; red first. The override's row re-triggered to
   "the next update of `eslint` or `typescript-eslint`: the override removed when both accept 11,
   otherwise raised to a version every dependent's range accepts" (`eslint` 10.16.0 asks
   `^11.0.5`, above the override's 11.0.3), the `check:pins` row Closed by this task. *Alternative:*
   `eslint` 10.16.0 and `typescript-eslint` 8.74.0 taken in this task, the override removed and both
   rows Closed (a lint upgrade inside the pin's task).
5. **The built-in ids** (commit (d)): `src/wingfoil-builtins.ts` compared with the ids that 0.3.2's
   `init` writes in a scratch repository with a fictional local identity (W-11): the list changed
   if it differs, its header naming 0.3.2 and how it was read.
6. **The words** (commit (e)): `.wingfoil/dna.yaml`'s stack version `0.3.2`; `pack-ingest`'s "the
   pinned WingFoil has no skip" checked on 0.3.2 (the CLI's `workflow` verbs read for a phase skip)
   and, if no longer true, reworded with a bump to 2; the product brief's "0.2.2 today" amended in
   place to 0.3.2 with its doc-versioning bump (1.2 → 1.3, recommended for the approver's backlog
   gate; *alternative:* an Open row); comments that mean the pin reworded. Mentions of the matrix's
   0.2.2 release and test values unchanged.
7. **Red first** (dl-018): the Design lists the red steps (R3). Before criterion 4 is built, new
   tests in `tests/check-pins.test.ts` fail and the red run's command and failing count are
   recorded: an override with a range; a nested override object; a lockfile entry of the
   overridden package at another version, top-level and nested; and the case of an override with
   no lockfile entry, decided in the Design. A passing case (an exact override resolving
   everywhere) is a regression guard, not counted. Criteria 1, 3, 5 and 6 add no code a test
   covers, so R1 does not apply: they are checked by their commands (`workflow list` on both
   releases, `check:pins`, `npm audit`); if criterion 5 changes the id list, the Design names the
   test that covers it.
8. **The rest unchanged.** The diff touches only the workflows of criteria 1, 2 and 6 (those of
   criterion 2 listed in the Design),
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
    diff recorded; on the approver's OK the merge `--no-ff` into `main`; then, before any other
    commit and before the push, `npm ci` and `npm run build` in the main checkout, `workflow list`
    and `lint` exit 0 there; then the approver pushes `main`, and `main`'s CI on the merge is read
    (its run id here and in plan-091); then the close commit and `approved → done`.

## Design

The branch `task/task-112-wingfoil-pin-0.3.2` from `main` at this task's `backlog → in-progress`,
in a worktree of its own (`npm ci` there). The commits, in order, each followed by `npm run
check:texts -- --base main`, and, when it touches `.wingfoil/`, `docs/memory/` or `docs/plans/`,
by the pinned CLI's `workflow list` and `npm run lint`:

1. **(a) the configuration** (criterion 1). The patterns, each naming the same files (in 0.3.2 a
   token in a directory part matches one or more directories):

   | Workflow, phase | Before | After |
   |---|---|---|
   | `sw-life-cycle` › phases[1] | `docs/memory/tech-spec/spec-001-*.md` | `docs/memory/tech-spec/spec-001-{slug}.md` |
   | `sw-life-cycle` › phases[1] | `schema/*.schema.json` | `schema/{name}.schema.json` |
   | `wingfoil-release-intake` › `record` | `src/matrix/wingfoil-*/package.json` | `src/matrix/wingfoil-{version}/package.json` |
   | `wingfoil-release-intake` › `record` | `src/matrix/wingfoil-*/package-lock.json` | `src/matrix/wingfoil-{version}/package-lock.json` |
   | `retrospective` › phases[0] | `docs/retrospectives/*-friction-inventory.md` | `docs/retrospectives/{date}-{scope}-friction-inventory.md` |
   | `pack-release-cycle` › `prepare` | `packs/**/CHANGELOG.md` | `packs/{pack_path}/CHANGELOG.md` |

   The element fixes as ruled at the backlog gate (`pack-release` `element: pack-release`,
   superseded by the approver's ruling of 2026-12-01 in the Execution Notes: a pointer in both;
   `pack-cycle` › `first-release` a pointer, its `include` removed), the headers reworded, the six
   bumps, `wingfoil-release-intake` 8's text. Check: commit, then `workflow list` on the pinned
   0.2.2 (`npm run -s wingfoil`) and on 0.3.2 (the main checkout's matrix CLI), both exit 0, their
   diagnostics recorded; `workflow status` on 0.3.2 recorded beside plan-091's baseline.
2. **The warnings** (criterion 2): 0.3.2's warnings after (a) listed here, under this item, each
   with its cause and class, before (b′); those that change `kanban-delivery` or
   `tooling-delivery` handed to the approver first. After (a) (`bfc50242`), 0.3.2 lists 18:

   | # | Code | Where | Cause | Class |
   |---|---|---|---|---|
   | 1 | `W_PHASE_PRODUCES_OWNER_IMPLICIT` | `templates-inception` › phases[6] | `docs/memory/decision-log/{id}.md` untyped in a phase that `memory.add`s | fix (b′): `{ type: decision-log, path }`, `templates-inception` bumped |
   | 2 | `W_PHASE_PRODUCES_OWNER_IMPLICIT` | `pack-cycle` › `charter` | `docs/memory/pack/{id}.md` untyped | fix (b′): `{ type: pack, path }` |
   | 3 | `W_PHASE_PRODUCES_OWNER_IMPLICIT` | `retrospective` › phases[2] | `docs/memory/decision-log/{id}.md` untyped | fix (b′): `{ type: decision-log, path }` |
   | 4 | `W_PHASE_PRODUCES_OWNER_IMPLICIT` | `pack-release-cycle` › `prepare` | `docs/memory/pack-release/{id}.md` untyped | fix (b′): `{ type: pack-release, path }` |
   | 5 | `W_PHASE_PRODUCES_OWNER_IMPLICIT` | `pack-release-cycle` › `prepare` | `packs/{pack_path}/CHANGELOG.md`, a file no `memory.add` creates | noise: 0.3.2 takes as owner only a type the phase creates (`pack-release`), which has no `pack_path` for the token (`pack` refused, `E_PHASE_PRODUCES_OWNER_NOT_CREATED`) |
   | 6 | `W_WORKFLOW_UNBOUND_TOKEN` | `bug-ingest` › phases[0] post | `frontmatter.required: […]`, no built-in binding | noise (a check read by the reviewer; `bindings.yaml` is the adoption's) |
   | 7 | `W_WORKFLOW_UNBOUND_TOKEN` | `pack-cycle` › `charter` post | as 6 | noise |
   | 8, 9 | `W_WORKFLOW_UNBOUND_TOKEN` | `pack-cycle` › `activate` pre[0], pre[1] | prose checks (the tag on origin; `catalog.yaml` lists it) | noise |
   | 10 | `W_WORKFLOW_UNBOUND_TOKEN` | `pack-release-cycle` › `prepare` post | as 6 | noise |
   | 11 | `W_WORKFLOW_UNBOUND_TOKEN` | `pack-release-cycle` › `validate` post | a prose check (the Validation section) | noise |
   | 12 | `W_PHASE_ACTION_UNTARGETED` | `retrospective` › phases[3] | `memory.approve` of the decision-log added in phases[2], not seen as its target | noise; feedback-note candidate (point 5) |
   | 13 | `W_PHASE_EXIT_STATE_UNDETERMINED` | `retrospective` › phases[3] | the same `memory.approve` applied to the bound `pack` (`active`) | noise; as 12 |
   | 14 | `W_PHASE_EXIT_STATE_UNDETERMINED` | `pack-release-cycle` › `approve-publication` | `memory.approve` from `validating`: the engine does not count `validate`'s submit | noise; feedback-note candidate |
   | 15, 16 | `W_PHASE_EXIT_STATE_UNDETERMINED` | `kanban-delivery` › `review`, `deliver` | `memory.submit` from `pending`: the engine's state walk does not reach `in-progress` through `plan`'s approval and `design`'s submit; then undetermined | noise; feedback-note candidate; no change (the approver's, criterion 2) |
   | 17, 18 | `W_PHASE_EXIT_STATE_UNDETERMINED` | `tooling-delivery` › `review`, `deliver` | as 15, 16 (the same loop, bug-001) | as 15, 16 |

   No fix touches `kanban-delivery` or `tooling-delivery`, so nothing goes to the approver here.
3. **(b) the pin** (criterion 3): `npm install --save-exact wingfoil@0.3.2` (npm 11.6.2 on Node.js
   22.21.0, recorded); the lockfile's diff read against the expected (the `wingfoil` subtree and
   the nine `"peer"` flags); `check:pins`, the full `npm audit`; then `workflow list` on the new
   pin (0.3.2).
4. **(b′) the warning fixes** of item 2's class "a workflow fix", with their bumps.
5. **(c) `check:pins` reads `overrides`** (criteria 4, 7). Red steps, in
   `tests/check-pins.test.ts`, before the code: an override with a range (`"^11.0.3"`); a nested
   override object; a lockfile entry of the overridden package at another version, at
   `node_modules/<name>` and at a nested `…/node_modules/<name>`; an override with no lockfile
   entry, reported as a problem (an override that pins nothing is stale). Regression guard: an
   exact override resolving everywhere passes. The red run's command and failing count recorded.
   Then `checkOverrides(manifest, lockfile)` in `src/check-pins.ts`, its problems prefixed
   `overrides.<name>:` and sorted with the others; `npm run check:pins` exits 0 on the branch.
   The two `minimatch` rows of `docs/owed-items.md` as criterion 4 says, in this commit.
6. **(d) the built-in ids** (criterion 5): `wingfoil init` of 0.3.2 in a scratch repository with a
   fictional local identity; its built-in directive files' ids compared with
   `src/wingfoil-builtins.ts`; the header (and the list, if it differs, with the test naming it).
7. **(e) the words** (criterion 6): `dna.yaml`; `pack-ingest`'s "no skip" read against 0.3.2
   (`optional:` phases exist since 0.3.0: whether `vision` can be declared optional instead of the
   sentence is decided here, a bump to 2 if reworded); the product brief 1.3 with its
   doc-versioning line; comments meaning the pin.
8. **Checks** (criteria 8, 9): the build review (dl-017); then the branch pushed, its CI read on the
   frozen commit, dl-039's local list from a clean worktree; `in-progress → in-review`.

## Execution Notes

- 2026-12-01: independent review of the body (dl-017, `ee48850b`): request changes; one blocker
  (the advisory GHSA-ghv9-86vm-4v8m on `cross-spawn`, published on 2026-12-01: the full audit of
  the root and of the four matrix lockfiles fails, so criteria 3, 8 and 9 cannot hold until it is
  fixed on `main`), one major (the warning fixes without a commit, a bump or a scope), six minor
  (the lockfile's `"peer"` flags; CI's audit described wrongly; 0.3.2 reading `HEAD`; the
  `minimatch` re-trigger; `pack-release-cycle`'s header under the pointer; the merge pushed before
  its checks on `main`) and two nits (criterion 7's citation and cases; the `check:release` count
  and the workflow's `description:`). The major, the minors and the nits applied in the commit
  that records this note; the blocker recorded in Context as a precondition, its fix handed to the
  approver (plan-091's notes). A re-review follows the approver's ruling on the blocker.

- 2026-12-01: the blocker of the body's review settled: the advisory fixed on `main` by bug-017's
  task-113 (plan-092, merged at `5336d433`, `main`'s CI 46619989992 `success`); Context and
  criterion 3 amended in the commit that records this note (the advisory's bullet, the audit's
  precondition dropped). A re-review follows (dl-017), before the `backlog` gate.

- 2026-12-01: re-review of the body (dl-017, `e9ba24fa`): approve; all ten findings resolved; the
  lockfile facts rechecked on `main` with `cross-spawn` 7.1.2 (npm 10.9.9 and 11.19.1: the nine
  `"peer"` flags only, the subtree's differences unchanged, the audit at 0); two optional nits,
  applied in the commit that records this note: the backlog gate's rulings listed at the head of the
  Acceptance, (b′) named among them; criterion 1's header clause moved before its alternative.

- 2026-12-01: (a), `bfc50242` (criterion 1): the six patterns and the element fixes as ruled, the
  headers, `wingfoil-release-intake` 8's pin-bump path, `description:` and retrospective sentence;
  bumps `sw-life-cycle` 7, `wingfoil-release-intake` 8, `retrospective` 6, `pack-release-cycle` 11,
  `pack-release` 2, `pack-cycle` 9. `workflow list` on the pinned 0.2.2 exit 0, no diagnostic; on
  0.3.2 (the main checkout's matrix CLI, after the commit) exit 0, 10 workflows, 18 warnings, no
  error (Design item 2). 0.3.2's `workflow status`: plan-091, plan-079 and plan-010 open, dl-007 and
  dl-049 "human needed", as plan-091's baseline.
- 2026-12-01: (b), `577dfddc` (criterion 3): `npm install --save-exact wingfoil@0.3.2` with npm
  11.6.2 on Node.js 22.21.0, exit 0; the lockfile's diff is the root's `devDependencies` line and
  `node_modules/wingfoil` (0.2.2 → 0.3.2: `version`, `resolved`, `integrity`, `dependencies`),
  nothing else: no other entry, and no `"peer"` flag dropped with this npm, so nothing went to the
  approver. Against `src/matrix/wingfoil-0.3.2/package-lock.json`, the root resolves
  `@hono/node-server` 2.1.8 (matrix 2.1.6), the sdk 1.32.1 (1.32.2), `content-disposition` 1.1.0
  (2.0.1), `encodeurl` 2.0.0 (2.0.1), `express` 5.2.1 (5.3.0), `express-rate-limit` 8.7.0 (8.7.3),
  `hono` 4.13.18 (4.13.16), `ip-address` 10.7.4 (10.7.5), `jose` 6.2.12 (6.2.15), `on-finished`
  2.4.1 (2.4.2), `qs` 6.16.1 (6.17.1), and has no nested `express/node_modules/content-type`. `npm
  run check:pins` exit 0; the full `npm audit`: 0 vulnerabilities; `npm run -s wingfoil --
  --version`: 0.3.2; `workflow list` on the new pin exit 0.
- 2026-12-01: (b′), `758dc308` (criterion 2): typed `produces` for Design item 2's rows 1 … 4
  (`templates-inception` 3 → 4; the others already bumped in (a)); row 5 kept untyped (noise: `{
  type: pack, … }` refused with `E_PHASE_PRODUCES_OWNER_NOT_CREATED`, and `pack-release` has no
  `pack_path`). 0.3.2's `workflow list` exit 0, 14 warnings: six `W_WORKFLOW_UNBOUND_TOKEN`, six
  `W_PHASE_EXIT_STATE_UNDETERMINED`, one `W_PHASE_ACTION_UNTARGETED`, one
  `W_PHASE_PRODUCES_OWNER_IMPLICIT`, each classed noise in Design item 2; the feedback-note
  candidates (rows 12 … 18) go to plan-091 point 5.
- 2026-12-01: (c), red (criterion 7): `npm run build && node --test dist/tests/check-pins.test.js`:
  71 tests, 66 pass, 5 fail (the five new rejections; the guard passes). Then `checkOverrides`
  (`4c3a34eb`): 71 pass, 0 fail; one test's expectation corrected before the commit (its pattern put
  the path before the version, while the message reads "has 10.2.5 at node_modules/minimatch"). `npm
  run check:pins` exit 0 on the branch. The register: the `check:pins` row Closed by this task, the
  override's row re-triggered as criterion 4 says (plan-091 ruling 4).
- 2026-12-01: (d), `9a9ddfb5` (criterion 5): 0.3.2's `init --template Kanban` in a scratch
  repository with a fictional local identity writes `.wingfoil/directives/built-in/` with
  `architecture`, `code-quality`, `code-review`, `documentation`, `security` and `testing`, the same
  six as `src/wingfoil-builtins.ts`: its header only; no test changes.
- 2026-12-01: (e), `cf93cb64` (criterion 6): `dna.yaml`'s stack `0.3.2`; the product brief 1.3
  (2026-12-01) with its amendment line; `pack-ingest` 2: 0.3.2 has no verb that skips a phase, but
  the engine deduces `optional:` phases since 0.3.0, so the sentence is reworded and declaring
  `vision` optional is left to the adoption (a behaviour change, not this task's). No comment in
  `src/` or `tests/` means the pin besides `src/wingfoil-builtins.ts`'s.
- 2026-12-01: a W-entry candidate for plan-091 point 5: 0.2.2's `workflow list` reads the working
  tree, 0.3.2's the committed tree (`HEAD`), so the check after a commit now reads only what is
  committed.

- 2026-12-01: before the review, on `cf93cb64`, Node.js 22.21.0: `npm test` exit 0 (1543 tests, 0
  failed, 17 min); `npm run lint`, `check:pins`, `check:texts -- --base main` and the pinned
  `workflow list` exit 0.

- 2026-12-01: independent build review (dl-017, `53fa6f1a`): approve after amendments; no blocker;
  one major: `pack-release` bound to `element: pack-release` (criterion 1's ruling) cannot be
  started by 0.3.2's engine on a new pack-release (`workflow start pack-release` needs `--element
  pack-release:<id>` of an existing element, while `pack-release-cycle` › `prepare` creates it), a
  consequence plan-091 point 4 (a) asked the Design to state; `pack-release` stays hand-run (the row
  "The engine way of working"), so behaviour today is unchanged; handed to the approver (dl-019):
  keep the binding, or the pointer in both; offered to plan-091 point 5 and to the adoption. Two
  minor, applied in the commit that records this note: the `minimatch` row no longer overstates what
  `check:pins` catches; the product brief defers to `wingfoil-cli` instead of restating 0.2.2's
  limits. Three nits, applied: `checkOverrides`' comment names the forms it does not support; four
  test lines wrapped; `wingfoil-release-intake` 8's `recheck` names the pin bump. 0.2.2 no longer
  reads HEAD (typed `produces`, from (b′)), as expected after the pin. A re-review follows the
  approver's ruling if it changes behaviour.

- 2026-12-01: the approver's ruling on the build review's major (dl-019): "Puntatore in entrambi".
  `pack-release` 2 loses `element: pack-release` and its include: its one phase points to one
  `pack-release-cycle` run by hand, as `pack-cycle` › `first-release` does; `pack-release-cycle`'s
  header says so. The Acceptance text stays as approved (criterion 1's recommendation), this ruling
  recorded here. A re-review follows (a change of behaviour).

- 2026-12-01: re-review of the build (dl-017, `3adf7d62`): approve; the six findings resolved;
  0.3.2's `workflow list` at HEAD exit 0, the same 14 warnings, none on `pack-release.yaml`;
  `workflow start pack-release --dry-run` works without `--element`. Two nits: Design item 1 marked
  superseded, applied in the commit that records this note; the row "The engine way of working"
  still naming the include errors, left to plan-091's close (point 10), outside this task's register
  scope.

- 2026-12-01: dl-039's checks (criterion 9) on the frozen commit `6b28612b`: branch CI 46642763105
  `success`, `validate (22.12.0, 1)` 17 min 39 s, `(22.12.0, 2)` 6 min 26 s, `(22.21.0, 1)` 16 min
  51 s, `(22.21.0, 2)` 5 min 21 s, none over 25 minutes. From a clean worktree on that commit (`git
  clean -xfd`), Node.js 22.21.0, after `npm ci` and `npm run build` (each exit 0): `npm run
  validate:publication` exit 0 (32 runs, 0 failed, tolerance none); the golden tree in publication
  mode exit 0 (26 runs, 0 failed); `npm run -s wingfoil -- workflow list` exit 0 on Node.js 22.21.0
  and on 22.12.0, the pinned CLI reporting 0.3.2. This note is documentation only: no new run.
- 2026-12-01: privacy check of the branch's diff (`repository-practice` rule 2, criterion 10): no
  local path, no scratch or temporary path, no mention of sessions or transcripts, no coordination,
  promotion or market project named.

- 2026-12-01: delivery (criterion 10): approved by the approver (`05e83a02`); merged `--no-ff` into
  `main` on the approver's OK (`8644924a`); before any other commit and before the push, in the main
  checkout, `npm ci`, `npm run build`, `workflow list`, `lint` and `check:pins` exit 0, the pinned
  CLI reporting 0.3.2; `main` pushed by the approver; its CI 46650999548 `success`, `validate
  (22.12.0, 1)` 10 min 55 s, `(22.12.0, 2)` 8 min 27 s, `(22.21.0, 1)` 14 min 55 s, `(22.21.0, 2)` 5
  min 14 s, none over 25 minutes; Pages 46650999740 `success`. `approved → done`.

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, each red run: the
     command and its failing count (dl-018). An Acceptance criterion that cannot hold: why, the
     proposed reading and the approver's ruling with its date; the Acceptance text stays as
     approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
