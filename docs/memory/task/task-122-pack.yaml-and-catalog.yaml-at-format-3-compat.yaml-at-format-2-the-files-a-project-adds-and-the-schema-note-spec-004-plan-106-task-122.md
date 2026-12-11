---
id: task-122-pack.yaml-and-catalog.yaml-at-format-3-compat.yaml-at-format-2-the-files-a-project-adds-and-the-schema-note-spec-004-plan-106-task-122
type: task
title: "pack.yaml and catalog.yaml at format 3, compat.yaml at format 2, the files a project adds and the schema note (spec-004, plan-106 task-122)"
status: approved
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: ""            # tooling task (tooling-delivery v7), plan-106 task-122
depends_on: []
tags: ["tooling","schemas","lint"]
---

## Context

plan-106's first task (outline points 1, 2, 4 … 7 and rulings A … D, the approver's OK of
2026-12-11, `9630781e`): the formats and the files a project adds of spec-004 (§3.5, §4, §9), folded
back into spec-001 (§5, §6, §8.2, §11, §12, §18). task-123 then adds the bindings (§3.1 … §3.4) on
top of these formats; until it is merged, this task refuses a bindings fragment and a parameter's
`match`, as `mcp` is refused. No pack under `packs/` changes: the first format-3 pack is
`governance/pull-request-merge`, at its `author` phase. `.wingfoil/` does not change.

What exists (`main` at `9630781e`): `schema/` holds `pack` and `catalog` at format 2, their format 1
frozen (`*.v1.schema.json`), `compat` at format 1; `src/schemas.ts` reads `<kind>.v1` for a file at
format 1 (`FROZEN_KINDS`); `mcpProblems` (`src/pack-rules.ts`) is called by the lint and the
resolver; `src/publish.ts` (`packFormatFor`) refuses a format-2 pack into a format-1 catalog;
`index/catalog-index.schema.json` (the index at format 2) holds `pack_format` as `enum: [1, 2]` and
`src/index-model.ts` writes `format: 2`; `compat.yaml` equals the golden tree's copy
(`tests/fixtures/compose/tree/compat.yaml`), and `tests/support/published-repo.ts` holds
`FROZEN_COMPAT` and `fixtureCompat`; `catalog.yaml` is at format 2.

## Acceptance

1. **The pack schema** (spec-004 §3.5): `schema/pack.schema.json` validates format 3:
   `contents.fragments` accepts `bindings`, `contents.extras` a list of unique relative paths,
   `$defs.formats` the kind `bindings`, a parameter's declaration an optional `match`, a string
   anchored at both ends (`pattern` `^\^.*\$$`; its `default`'s match and an escaped final `$` are
   task-123's lint). `schema/pack.v2.schema.json` is `pack.schema.json` at `9630781e` but for its
   `$id`, naming the v2 file, and its `$comment` ("Format 2, frozen (spec-001 §5)"), as the v1
   copies are; a format-2 `pack.yaml` with any of the four keys fails. The `$defs` that
   `src/parameters.ts`, `src/requirements.ts` and `src/digest.ts` read keep their paths.
2. **The catalog schema:** `schema/catalog.schema.json` validates format 3 (`pack_format` up to 3, a
   version's `formats` may name `bindings`); `schema/catalog.v2.schema.json` is
   `catalog.schema.json` at `9630781e`, frozen as in 1. `catalog.yaml` stays at format 2 (ruling B).
3. **The compat schema and file:** `schema/compat.schema.json` validates format 2 (`bindings` in
   `kinds` and in a release's `reads`); `schema/compat.v1.schema.json` is `compat.schema.json` at
   `9630781e`, frozen as in 1. `compat.yaml` is at format 2: `kinds` gains `bindings:
   ".wingfoil/workflows/bindings.yaml"`, 0.3.0, 0.3.1 and 0.3.2 gain `bindings: [1]` in `reads`,
   0.2.2 unchanged; `diff compat.yaml tests/fixtures/compose/tree/compat.yaml` is empty;
   `FROZEN_COMPAT` and `fixtureCompat` move to format 2, `FROZEN_COMPAT` still a byte prefix of
   `compat.yaml` (`tests/compat.test.ts`); `tests/fixtures/intake/compat.yaml` stays at format 1 and
   still loads (through `compat.v1`). A test: a pack whose `formats` names `bindings: 1` has a range
   from 0.3.0, computed against `compat.yaml`.
4. **The frozen schemas chosen by format:** `src/schemas.ts` reads `<kind>.v<n>.schema.json` for a
   file whose `format` is a frozen format `n` of its kind (pack 1 and 2, catalog 1 and 2, compat 1);
   any other value, absent included, reads the current schema, as today; `src/index-schema.ts`
   chooses the index's schema by the same rule (index 1 and 2). `loadSchemas` compiles the current
   and every frozen schema of `schema/` with no warning; `tests/schemas.test.ts` › `SCHEMA_FILES`
   lists every schema file and compiles each in strict mode, and its `FROZEN` table holds each new
   frozen copy against `9630781e`; `npm run check:schemas` exits 0 on the repository (`catalog.yaml`
   read through `catalog.v2`). Tests: each kind at each format reads its schema.
5. **The index** (ruling C): `index/catalog-index.schema.json` at format 3 allows `pack_format` 3;
   `index/catalog-index.v2.schema.json` is the schema at `9630781e`, frozen ("Format 2, frozen
   (spec-002 §3.3)"); `src/index-model.ts` writes `format: 3` only when a version's `pack_format` is
   3, otherwise 2. No generated output moves: `git diff main --stat -- catalog-index.json CATALOG.md
   llms.txt tests/fixtures/compose/tree/catalog-index.json tests/fixtures/compose/tree/CATALOG.md
   tests/fixtures/compose/tree/llms.txt tests/fixtures/index/expected` is empty. A test: an index
   holding a format-3 version is written at format 3 and validates.
6. **`extras/`** (spec-004 §4): the lint and the resolver walk `extras/` recursively; a file under
   it not listed in `contents.extras`, a listed path that is not a file, or a path listed twice
   fails; a segment starting with `.` fails (the existing layout rule, a test); `extras` below
   format 3 fails (the frozen schema); a conditional entry's `contents` with `extras` fails (ruling
   A, the closed schema, a test); `formatKindsProblems` gives extras no kind. The secret lint and
   the digest need no code: a test each (a secret in an extra is reported; adding an extra changes
   the pack's digest). The composer neither writes nor substitutes any file under `extras/` (a test:
   an extra holding `{{name}}` and `${{ x }}` is in no output).
7. **The interim refusal:** a sibling of `mcpProblems` refuses a pack that lists `bindings` in
   `contents.fragments` or declares a parameter's `match`, naming spec-004 and task-123: in the lint
   reported beside the format rules, in the resolver thrown first. `formats.bindings` alone is not
   refused by it: `formatKindsProblems` reports it. Tests for each, and, beside the refusal, the
   lint's `formats` rule both ways: `formats.bindings` without the fragment fails, the fragment
   without `formats.bindings` fails.
8. **The catalog's bump** (ruling B): `npm run publish:pack` of a format-3 pack into a catalog below
   format 3 fails (exit 1), its message naming `catalog.yaml`'s move to format 3 (spec-001 §11), as
   for a format-2 pack into a format-1 catalog. A test (`packFormatFor` runs before the validation:
   no matrix needed).
9. **The schema note** (`schema-notes` rule 1): F-058, written by `npm run feedback:note --
   --schema` in the build commit that changes `schema/`, its digest line and listing kept, extended
   by hand with dl-049 D4's requests (spec-004 §9): the `forge.*` token family in WingFoil spec-003
   and the run values its placeholders take (S4-O1); a test that the deduction and the governance
   check read a merge commit written by the forge as a local `--no-ff` merge; the composed
   `bindings.yaml` written from packs' fragments; the provisional forge-adapter kind and the
   `handles` field (S4-O2); its row in `docs/wingfoil-feedback/README.md`. A later change of
   `schema/` before `in-review` rewrites its digest line and listing by hand. `npm run check:packs`
   exits 0.
10. **Green** (`tooling-delivery` › build): `npm run build`, `npm run lint`, `npm test`, `npm run
    check:schemas`, `npm run check:packs`, `npm run validate` and `npm run check:composition` exit
    0; `git diff main --stat -- packs .wingfoil` is empty.
11. **Checks on the frozen commit** (dl-039): the branch CI `success`, every job's duration recorded
    (R3); from a clean worktree on Node.js 22.21.0, after `npm ci` and `npm run build`: `npm run
    validate:publication`, `npm run validate:publication -- --tree tests/fixtures/compose/tree
    --param project_name=Golden` and `npm run -s wingfoil -- workflow list`, each exit 0. No clean
    clone (`src/matrix.ts` unchanged).
12. **Delivery:** the work on `task/task-122-formats` in a worktree of its own; the pre-commit hook
    passing on every commit (dl-061), never bypassed; merged into `main` with `--no-ff` on the
    approver's OK; `main` pushed by the approver, its CI read, the run and every job's duration in
    plan-106's notes; then `approved → done`.

## Design

On `task/task-122-formats` from `main` at `eb9f18c0`. The interfaces the tests need, committed as
stubs with this section (each stub throws or returns nothing, so the tests fail on behaviour, not
on compilation):
- `src/resolve.ts`: `PackContents.extras` and `ParameterDeclaration.match`, optional.
- `src/schemas.ts`: `FROZEN_FORMATS` (each kind's frozen formats: pack 1 and 2, catalog 1 and 2,
  compat 1) and `frozenFormat(kind, data)` (the frozen format a file reads, or undefined for the
  current schema); `schemaFile` and `loadSchemas` move onto them in the build, `readsFormatOne`
  kept for its callers.
- `src/index-schema.ts`: `INDEX_SCHEMA_V2`; `indexSchemaFile` and `indexSchema` choose `v1`, `v2`
  or the current schema by the same rule (`IndexSchemas` gains `v2` in the build).
- `src/index-model.ts`: `indexFormat(packs)` (3 once a version's `pack_format` is 3, else 2);
  `CatalogIndex.format` is `2 | 3`.
- `src/pack-rules.ts`: `bindingsPendingProblems(pack)` (the interim refusal, criterion 7) and
  `extrasProblems(tree, pack)` (criterion 6); the build calls them from the lint
  (`check-packs.ts`, beside the format rules) and the resolver (`resolve.ts`, the refusal first
  beside `mcpProblems`, the extras with the inventory).
- `src/publish.ts`: no new interface; `packFormatFor` refuses a format-3 pack into a catalog below
  format 3 (criterion 8).

The red steps, each a test written by the tester before the code:
1. `tests/schemas.test.ts`: `SCHEMA_FILES` with `pack.v2`, `catalog.v2`, `compat.v1` and
   `catalog-index.v2`; the `FROZEN` table with a base per entry, the new copies against `9630781e`,
   each differing only in `$id` and `$comment`; `frozenFormat` and `schemaFile` for each kind at
   each format (absent and unknown formats reading the current schema); schema fixtures under
   `tests/fixtures/schema/`: a valid format-3 pack with `bindings`, `extras`, `formats.bindings`
   and an anchored `match`; invalid ones (a format-2 pack with each of the four keys, an unanchored
   `match`, `extras` in a conditional entry); a format-3 catalog with `pack_format` 3 and
   `formats.bindings`, a format-2 one refusing them; a format-2 compat with `bindings`, a format-1
   one refusing it (criteria 1 … 4).
2. `tests/compat.test.ts` and `tests/support/published-repo.ts`: `compat.yaml` at format 2 with
   `kinds.bindings` and `bindings: [1]` from 0.3.0, the golden copy equal, `FROZEN_COMPAT` at
   format 2 and a prefix, the intake fixture loading at format 1; a pack naming `bindings: 1` gets a
   range from 0.3.0 against `compat.yaml` (criterion 3).
3. `tests/index-model.test.ts` (and the index schema's tests): `indexFormat`, an index with a
   format-3 version written at format 3 and valid, `indexSchemaFile` for 1, 2, 3 and absent; the
   generated outputs unchanged (criteria 4, 5).
4. `tests/check-packs.test.ts` (or `pack-rules`' tests) and the resolver's: `extras/` unlisted,
   missing, listed twice, nested, a leading dot; a secret in an extra reported; the digest moving
   with an extra; `bindingsPendingProblems` in the lint and the resolver; the `formats` rule both
   ways beside the refusal; `formats.bindings` alone left to `formatKindsProblems` (criteria 6, 7).
5. `tests/compose-*.test.ts`: an extra holding `{{name}}` and `${{ x }}` in no output (criterion 6).
6. `tests/publish.test.ts`: a format-3 pack into a format-2 catalog refused, exit 1, the message
   naming the move to format 3 (criterion 8).

F-058 (criterion 9) and the schema files themselves are the build's: they are what the red tests
check. No step is too large to list, so no split.

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-11: independent review (dl-017) of `cacbdd87`: approve after amendments; no blocker, two
  major (absent `format` read as the current schema, as today, not as 1; `$defs.formats` naming
  `bindings`, which the outline implies by its lint rule and spec-004 §3.5 asks: a completion of
  plan-106 point 2, recorded there), five medium (`match` anchored by the schema's `pattern`, its
  `default` task-123's; the generated outputs named in criterion 5; `check:schemas` and the schema
  tests stated as they work; the delivery criterion and dl-061), four minor (the frozen copies
  against `9630781e`; ruling A tested; the range against `compat.yaml`, `FROZEN_COMPAT` a prefix;
  the digest and the secret lint as tests; the `formats` rule both ways beside the refusal) and two
  nits (the note's requests from dl-049 D4, "in WingFoil spec-003"; `formats.bindings` alone left
  to `formatKindsProblems`). All applied in the commit that records this note.
- 2026-12-11: re-review (`engine-practice` rule 6) of `d12863a9`: approve, the thirteen findings
  fixed, every criterion verifiable; one optional nit (the `pattern` accepts an escaped final `$`),
  applied in the commit that records this note by leaving that case to task-123's lint.
- 2026-12-11: red run (dl-018, dl-058 T3) after the tester's commits `e30845a0` test(schemas),
  `3c1e5793` test(compat), `2296fe52` test(index), `bbaf8af4` test(pack-rules) and `f44ad920`
  test(publish), each `… red (task-122)` with `Role: tester`: `npm test` fails 284 of 1795 tests,
  all on behaviour (no compilation error): 111 suites' trees hold `FROZEN_COMPAT` at format 2,
  which the format-1 compat schema refuses; the rest are the format-3 schemas, the frozen copies
  not yet written, the stubs (`frozenFormat`, `indexFormat`, `bindingsPendingProblems`,
  `extrasProblems`) and `packFormatFor`'s missing refusal.
- 2026-12-11: build (Role: developer), three commits on the red ones: `f7751c0c` feat(schemas)
  (pack and catalog at format 3, compat at format 2, the frozen `pack.v2`, `catalog.v2`,
  `compat.v1` and `catalog-index.v2` from `9630781e`, the index at format 3, `FROZEN_FORMATS` and
  `frozenFormat`, `indexFormat`, `compat.yaml` and its golden copy, F-058 with dl-049 D4's
  requests), `8297ee26` feat(pack-rules) (`extrasProblems`, `bindingsPendingProblems` in the lint
  and the resolver, `extras/` in the layout, `bindings` in `FRAGMENT_ORDER`) and `307a563c`
  feat(publish) (`packFormatFor`'s refusal). F-058's generated `Expected` line was wrapped at 100
  characters for the hook (dl-046); its digest line and listing are as generated, and the schema
  files were staged before `feedback:note` ran, since its listing counts only tracked files.
  - The fragment-order message names the order the pack's format reads (`bindings` only from
    format 3), so the existing format-2 test's message holds unchanged.
  - Three existing tests, not red ones, changed in `f7751c0c` because the format moves made them
    wrong (dl-058 T3 findings): `tests/compose-cli.test.ts` › "exits 1 on a catalog that breaks
    its schema" wrote `format: 3` as an unknown catalog format, now valid: moved to 4, as the
    tester moved the `f3-format` fixtures; `tests/site.test.ts` › "names the schema the index was
    read against" wrote `{"format": 2}` to reach the current schema, which format 2 no longer
    reads (criterion 5): moved to 3; `tests/feedback-note.test.ts` named F-047 as the inbox's
    newest schema note, now F-058 (as task-082 moved it to F-047).
  - Green: `npm test` 1795 of 1795; `build`, `lint`, `check:schemas`, `check:packs`, `validate`,
    `check:composition` and `check:texts -- --base origin/main` exit 0; `git diff main --stat --
    packs .wingfoil` and the generated outputs of criterion 5 are empty.
- 2026-12-11: independent build review (dl-017) of `26a5f4b0`: approve after amendments; red first
  checked (the five red commits carry their marker and touch only `tests/` and this file, no red
  test changed by the build; the three existing tests' changes valid), criteria 1 … 10 verified;
  no blocker, major or medium; three minor (`publish`'s format-3 refusal also firing on a format-1
  catalog with a wrong message: guarded to a catalog at format 2, format 1 keeping its refusal;
  `readsFormatOne` with no caller left: removed, and its assertions in `tests/schemas.test.ts`
  moved onto `frozenFormatOf([1], …)`, the same rule, a finding of this review (dl-058 T3); a
  header line of `src/layout-rules.ts` over 100: rewrapped) and three nits (the index's validators
  keyed by format; an extra under a pack below format 3 told that `extras/` needs format 3;
  `indexFormat` reading `>= 3`). All applied in the commit that records this note; `npm test` 1795
  of 1795, `lint`, `check:schemas`, `check:packs`, `validate` and `check:composition` exit 0. A red
  test's assertions moved: a re-review follows (`engine-practice` rule 6).
- 2026-12-11: re-review (`engine-practice` rule 6) of `f8789ed5`: approve, the six fixes and the
  moved assertions checked (the same rule, not weakened); one optional nit (the import order in
  `tests/schemas.test.ts`), applied in the commit that records this note. The code is frozen here
  for dl-039's checks.
- 2026-12-11: dl-039's checks on the frozen commit `17f7d604`. The branch CI 48770522719
  `success`: `validate (22.12.0, 1)` 16 min 12 s, `validate (22.12.0, 2)` 9 min 25 s,
  `validate (22.21.0, 1)` 11 min 54 s, `validate (22.21.0, 2)` 6 min 8 s, none over 25 minutes
  (R3). From a clean worktree on that commit, Node.js 22.21.0 and npm 11.6.2, after `npm ci` and
  `npm run build`: `npm run validate:publication`, the golden tree in publication mode and `npm run
  -s wingfoil -- workflow list` each exit 0 (R1). No clean clone (`src/matrix.ts` unchanged). This
  note is documentation-only, after the checks: no new run. Criteria 1 … 11 hold; 12 is the
  delivery. Then `in-progress → in-review`; SA-1 (`engine-practice` rule 8) applies: dl-039's
  evidence green and the build review approving with no open finding.
- 2026-12-11: the delivery: merged `--no-ff` on the approver's OK at `7e99add0`; `main` pushed by
  the approver; its CI 48774518267 `success` (`validate (22.12.0, 1)` 14 min 19 s, `validate
  (22.21.0, 1)` 11 min 31 s, `validate (22.12.0, 2)` 9 min 26 s, `validate (22.21.0, 2)` 9 min
  12 s), Pages 48774518382 `success`. Criterion 12 holds: `approved → done`.
