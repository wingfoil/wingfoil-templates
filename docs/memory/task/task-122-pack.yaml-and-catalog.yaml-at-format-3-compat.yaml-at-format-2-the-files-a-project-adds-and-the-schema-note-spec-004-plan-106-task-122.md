---
id: task-122-pack.yaml-and-catalog.yaml-at-format-3-compat.yaml-at-format-2-the-files-a-project-adds-and-the-schema-note-spec-004-plan-106-task-122
type: task
title: "pack.yaml and catalog.yaml at format 3, compat.yaml at format 2, the files a project adds and the schema note (spec-004, plan-106 task-122)"
status: draft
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
   `contents.fragments` accepts `bindings` (the lint keeps the order `dna`, `roles`, `memory`,
   `bindings`, `mcp`), `contents.extras` a list of unique relative paths, a parameter's declaration
   an optional `match` (a string). `schema/pack.v2.schema.json` is the format-2 schema as it is on
   `main`, but its `$id` naming the v2 file and its `$comment` saying format 2, frozen, as the v1
   copies do; a format-2 `pack.yaml` with any of the three keys fails. The `$defs` that
   `src/parameters.ts`, `src/requirements.ts` and `src/digest.ts` read keep their paths.
2. **The catalog schema:** `schema/catalog.schema.json` validates format 3 (`pack_format` up to 3, a
   version's `formats` may name `bindings`); `schema/catalog.v2.schema.json` is format 2 frozen, as
   in 1. `catalog.yaml` stays at format 2 (ruling B).
3. **The compat schema and file:** `schema/compat.schema.json` validates format 2 (`bindings` in
   `kinds` and in a release's `reads`); `schema/compat.v1.schema.json` is format 1 frozen.
   `compat.yaml` is at format 2: `kinds` gains `bindings: ".wingfoil/workflows/bindings.yaml"`,
   0.3.0, 0.3.1 and 0.3.2 gain `bindings: [1]` in `reads`, 0.2.2 unchanged; the golden tree's copy
   equals it (`diff compat.yaml tests/fixtures/compose/tree/compat.yaml` empty); `FROZEN_COMPAT`
   and `fixtureCompat` move to format 2; `tests/fixtures/intake/compat.yaml` stays at format 1 and
   still loads (through `compat.v1`). A test: a pack whose `formats` names `bindings: 1` has a
   computed range from 0.3.0.
4. **The frozen schemas chosen by format:** `src/schemas.ts` reads `<kind>.v<n>.schema.json` for a
   file at a frozen format `n` of its kind (pack 1 and 2, catalog 1 and 2, compat 1), the current
   schema otherwise, absent `format` reading as 1; `src/index-schema.ts` chooses the index's
   schema by the same rule; `npm run check:schemas` compiles and checks every schema file. Tests:
   each kind at each format reads its schema.
5. **The index** (ruling C): `index/catalog-index.schema.json` at format 3 allows `pack_format` 3;
   `index/catalog-index.v2.schema.json` is format 2 frozen; `src/index-model.ts` writes `format: 3`
   only when a version's `pack_format` is 3, otherwise 2. No committed `catalog-index.json`
   changes (`git diff main --stat -- catalog-index.json tests/fixtures` shows none of them). A test:
   an index holding a format-3 version is written at format 3 and validates.
6. **`extras/`** (spec-004 §4): the lint and the resolver walk `extras/` recursively; a file under
   it not listed in `contents.extras`, a listed path that is not a file, or a path listed twice
   fails; a segment starting with `.` fails (the existing layout rule, a test); `extras` below
   format 3 fails (the frozen schema); the secret lint reads files under `extras/`; the digest
   covers them; `formatKindsProblems` gives them no kind. The composer neither writes nor
   substitutes any file under `extras/` (a test: an extra holding `{{name}}` and `${{ x }}` is in no
   output).
7. **The interim refusal:** a sibling of `mcpProblems` refuses a pack that lists `bindings` in
   `contents.fragments` or declares a parameter's `match`, naming spec-004 and task-123: in the lint
   reported beside the format rules, in the resolver thrown first. Tests for each.
8. **The catalog's bump** (ruling B): `npm run publish:pack` of a format-3 pack into a catalog
   below format 3 fails (exit 1), its message naming `catalog.yaml`'s move to format 3 (spec-001
   §11), as for a format-2 pack into a format-1 catalog. A test.
9. **The schema note** (`schema-notes` rule 1): F-058, written by `npm run feedback:note --
   --schema` in the build commit that changes `schema/`, its digest line and listing kept, extended
   by hand with plan-106 point 2's requests (the `forge.*` token family and the run values of its
   placeholders, S4-O1; a test that the deduction and the governance check read a merge commit
   written by the forge as a local `--no-ff` merge; the composed `bindings.yaml` written from packs'
   fragments; the provisional forge-adapter kind and the `handles` field, S4-O2), its row in
   `docs/wingfoil-feedback/README.md`. A later change of `schema/` before `in-review` rewrites its
   digest line and listing by hand. `npm run check:packs` exits 0.
10. **Green** (`tooling-delivery` › build): `npm run build`, `npm run lint`, `npm test`, `npm run
    check:schemas`, `npm run check:packs`, `npm run validate` and `npm run check:composition` exit
    0; `git diff main --stat -- packs .wingfoil` is empty.
11. **Checks on the frozen commit** (dl-039): the branch CI `success`, every job's duration recorded
    (R3); from a clean worktree on Node.js 22.21.0, after `npm ci` and `npm run build`: `npm run
    validate:publication`, `npm run validate:publication -- --tree tests/fixtures/compose/tree
    --param project_name=Golden` and `npm run -s wingfoil -- workflow list`, each exit 0. No clean
    clone (`src/matrix.ts` unchanged).

## Design

<!-- Filled at the start of the work. -->

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
