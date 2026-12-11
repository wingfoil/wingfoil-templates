---
id: task-123-the-bindings-fragment-composed-the-project-map-a-parameter-s-match-and-the-bindings-lint-spec-004-plan-106-task-123
type: task
title: "The bindings fragment composed, the project map, a parameter's match and the bindings lint (spec-004, plan-106 task-123)"
status: draft
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: ""            # tooling task (tooling-delivery v7), plan-106 task-123
depends_on: ["task-122-pack.yaml-and-catalog.yaml-at-format-3-compat.yaml-at-format-2-the-files-a-project-adds-and-the-schema-note-spec-004-plan-106-task-122"]
tags: ["tooling","composer","lint"]
---

## Context

plan-106's second task (outline points 1, 3, 5 … 8 and ruling D, the approver's OK of 2026-12-11,
`9630781e`): the bindings of spec-004 (§3.1 … §3.4), folded back into spec-001 (§6.4, §7.9, §8.1,
§15, §17, §18), on top of task-122's formats (merged at `7e99add0`). It lifts task-122's interim
refusal (`bindingsPendingProblems`), so that a format-3 pack may ship `fragments/bindings.yaml` and
declare a parameter's `match`. No pack under `packs/` changes, nor `.wingfoil/` nor `schema/`
(ruling D: the fragment's and the project map's shape are checked in code, as the `dna`, `roles` and
`memory` fragments are, so F-058 stays the only schema note).

What exists (`main` at `7e99add0`): `src/compose-documents.ts` (`composeDocuments`) merges the
`dna`, `roles` and `memory` fragments and returns the tensions' notices, which `src/compose-cli.ts`
prints on stderr; `compose` takes `--tree`, `--out`, `--param` and the entries; `src/parameters.ts`
resolves and substitutes the parameters before anything is merged; `src/workflow-rules.ts` reads a
workflow's phases and actions; `src/pack-rules.ts` holds `bindingsPendingProblems`;
`schema/pack.schema.json` (format 3) declares `bindings` in `contents.fragments` and `formats`, and
a parameter's `match` anchored by its `pattern`; `src/matrix.ts` copies the composed `.wingfoil/`
whole and commits it; `schema/preset.schema.json` is closed (no `bindings` key).

## Acceptance

1. **The merge** (spec-004 §3.2): the composer writes `.wingfoil/workflows/bindings.yaml` with
   `format: 1` and `version: 1`, then `actions` and `checks` (both written, `{}` when empty), from
   the composed packs' fragments in composition order (spec-001 §7.1), each fragment's keys in its
   own order; a token bound by two packs fails the composition, equal bindings included, the message
   naming the token and both packs; no fragment and no project map: no file. Tests for each.
2. **The project map** (spec-004 §3.3): `compose --bindings-map <path>` (and the option of
   `composeDocuments` behind it) reads a YAML file, checked as in 4 for its shape, its entries and
   its placeholders; the pack-scoped rules (its pack's tokens, parameters, `match`) do not apply to
   it. Merged after the packs: in `actions` an entry replaces a pack's binding of the same token,
   and a notice naming the token and the pack is returned with the tensions' notices and printed on
   stderr, the exit 0; in `checks` an entry for a token a pack binds fails the composition; a token
   no pack binds is added after the packs' tokens, in the map's order. A map with no entry, and a
   map with only new tokens, write the file. A missing or unreadable path exits 2 or 1 as
   `compose`'s other inputs do. Tests for each; a preset holding a `bindings` key fails its schema
   (a test, no code).
3. **`match`** (spec-001 §8.1, spec-004 §3.4): before substitution the composer checks every value
   of a parameter that declares `match`, the default and a given value alike: it matches the
   expression, and holds none of `{`, `}`, `"`, `\` or whitespace, nor `,` or `)` when the parameter
   stands in a workflow token's argument; a value that fails stops the composition, naming the
   parameter, the value and the rule. Tests for each character class, a matching and a failing
   value, a default and a `--param` value.
4. **The lint** (spec-001 §18), on a pack's `fragments/bindings.yaml`: `format: 1`, only `actions`
   and `checks` (no `collections`, no `version`, no other key); every token is used by an action or
   a check of the pack's own workflows, its conditional entries' included; no built-in token
   (`memory.add`, `memory.submit`, `memory.approve`, `memory.reject`, `memory.deprecate`,
   `<type>.set_state`, `<type>.sync_state`, `element.set_release`, `config.init`, `agent.*`); each
   entry exactly one of `run` (a non-empty list of strings, with `args`, and for a check an optional
   `severity`) or `manual: true` (with neither); every placeholder `{name}` is a whole `run`
   element, and has an `args` pattern anchored at both ends; a parameter stands in a `run` element
   or an `args` pattern only as the whole of a double-quoted scalar (`"{{name}}"`), and a parameter
   that stands in a `run` element, a pattern or a workflow token's argument declares `match`, which
   its `default` passes. One test per rule, each failing alone on an otherwise valid pack.
5. **The interim refusal lifted:** `bindingsPendingProblems` and its calls removed; task-122's
   refusal tests replaced by tests that a format-3 pack with a valid fragment and a `match` passes
   the lint and composes. The `formats` rule both ways stays (task-122 criterion 7).
6. **The matrix** (plan-106 point 3): no change to `src/matrix.ts`. A fixture pack under
   `tests/fixtures/` (never under `packs/`), format 3, ships a workflow whose actions use
   `forge.open_pr` and `forge.merge_pr` and a fragment binding them (one by `run` with anchored
   `args`, one by `manual: true`), and a parameter with `match` standing in a `run` element;
   composed with the foundation, it passes the matrix on WingFoil 0.3.0 and 0.3.2 with no warning
   and no `W_WORKFLOW_UNBOUND_TOKEN`, as `pack-compatibility` reads it. The test's time in the CI is
   recorded and read against the shards' row (22 minutes on `main`).
7. **Green** (`tooling-delivery` › build): `npm run build`, `npm run lint`, `npm test`, `npm run
   check:schemas`, `npm run check:packs`, `npm run validate` and `npm run check:composition` exit 0;
   `git diff main --stat -- packs .wingfoil schema index` is empty, and no generated output moves
   (`catalog-index.json`, `CATALOG.md`, `llms.txt`, root and golden).
8. **Checks on the frozen commit** (dl-039): the branch CI `success`, every job's duration recorded
   (R3); from a clean worktree on Node.js 22.21.0, after `npm ci` and `npm run build`: `npm run
   validate:publication`, `npm run validate:publication -- --tree tests/fixtures/compose/tree
   --param project_name=Golden` and `npm run -s wingfoil -- workflow list`, each exit 0. No clean
   clone (`src/matrix.ts` unchanged).
9. **Delivery:** the work on `task/task-123-bindings` in a worktree of its own; the pre-commit hook
   passing on every commit (dl-061), never bypassed; merged into `main` with `--no-ff` on the
   approver's OK; `main` pushed by the approver, its CI read, the run and every job's duration in
   plan-106's notes; then `approved → done`.

## Design

<!-- Filled at the start of the work. -->

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
