---
id: task-123-the-bindings-fragment-composed-the-project-map-a-parameter-s-match-and-the-bindings-lint-spec-004-plan-106-task-123
type: task
title: "The bindings fragment composed, the project map, a parameter's match and the bindings lint (spec-004, plan-106 task-123)"
status: approved
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: ""            # tooling task (tooling-delivery v7), plan-106 task-123
depends_on: ["task-122-pack.yaml-and-catalog.yaml-at-format-3-compat.yaml-at-format-2-the-files-a-project-adds-and-the-schema-note-spec-004-plan-106-task-122"]
tags: ["tooling","composer","lint"]
---

## Context

plan-106's second task (outline points 1, 3, 5 … 8 and ruling D, ruled by the approver on 2026-12-11
at `dd1cfe6b`, submitted at `9630781e`): the bindings of spec-004 (§3.1 … §3.4), folded back into
spec-001 (§6.4, §7.9, §8.1, §15, §17, §18), on top of task-122's formats (merged at `7e99add0`). It
lifts task-122's interim refusal (`bindingsPendingProblems`), so that a format-3 pack may ship
`fragments/bindings.yaml` and declare a parameter's `match`. No pack under `packs/` changes, nor
`.wingfoil/` nor `schema/` (ruling D: the fragment's and the project map's shape are checked in
code, as the `dna`, `roles` and `memory` fragments are, so F-058 stays the only schema note).

What exists (`main` at `7e99add0`): `src/compose-documents.ts` (`composeDocuments`) merges the
`dna`, `roles` and `memory` fragments and returns the tensions' notices, which `src/compose-cli.ts`
prints on stderr; `compose` takes `--tree`, `--out`, `--param` and the entries; `src/parameters.ts`
resolves and substitutes the parameters before anything is merged; `src/workflow-rules.ts` reads a
workflow's phases and actions; `src/pack-rules.ts` holds `bindingsPendingProblems`;
`schema/pack.schema.json` (format 3) declares `bindings` in `contents.fragments` and `formats`, and
a parameter's `match` anchored by its `pattern`; `src/matrix.ts` copies the composed `.wingfoil/`
whole and commits it; `schema/preset.schema.json` is closed (no `bindings` key).

## Acceptance

1. **The merge** (spec-004 §3.2, spec-001 §7.9): the composer writes
   `.wingfoil/workflows/bindings.yaml` with `format: 1` and `version: 1`, then `actions` and
   `checks` (both written, `{}` when empty), from the composed packs' fragments in composition order
   (spec-001 §7.1), each fragment's keys in its own order; a token bound by two packs fails the
   composition, equal bindings included, the message naming the token and both packs. No token
   bound, by any fragment or by the project map: no file (tests: no fragment; fragments with no
   entry; an empty map and no pack binding).
2. **The project map** (spec-004 §3.3): `compose --bindings-map <path>` (and the option of
   `composeDocuments` behind it) reads a YAML file holding `format: 1`, `actions` and `checks` only
   (no `version`, no `collections`, no other key), never substituted (spec-001 §8.2); its entries
   are checked as a fragment's are in 4 (exactly one of `run` or `manual: true`, no built-in token,
   every placeholder a whole `run` element with an anchored `args` pattern, every pattern
   compiling); the pack-scoped rules (its pack's tokens, parameters, `match`) do not apply to it.
   Merged after the packs: in `actions` an entry replaces a pack's binding of the same token, equal
   or not, the token keeping its place; in `checks` an entry for a token a pack binds fails the
   composition, equal or not; a token no pack binds is added after the packs' tokens, in the map's
   order. Each replaced token gives one notice, `notice: <token>: the project map replaces <pack>'s
   binding` (the `notice:` prefix of `src/notices.ts`), after the tensions' notices, in the order
   the tokens are written, printed on stderr, the exit 0. A missing or unreadable path exits 2, a
   YAML syntax error exits 1, a shape or rule error exits 1; `compose`'s usage text and header
   comment name the option. Tests for each; a preset holding a `bindings` key fails its schema (a
   test, no code).
3. **`match`** (spec-001 §8.1, spec-004 §3.4): every value of a parameter that declares `match`
   matches the expression and holds none of `{`, `}`, `"`, `\` or whitespace, nor `,` or `)` when
   the parameter stands in a workflow token's argument. The composer checks it before substitution
   on the default and a given value alike; the preset and example lint (`tree-rules`'
   `valueProblem`) checks a preset's values against the match and the characters forbidden
   everywhere; the `,` and `)` rule, which needs the workflows, is the composer's when `validate`
   composes the preset. A value that fails stops the composition (exit 1) or fails the lint, naming
   the parameter, the value and the rule. Tests for each character class, a matching and a failing
   value, a default, a `--param` value and a preset value.
4. **The bindings rules** (spec-001 §18), in one function the lint and the composer share (as
   `extrasProblems` is shared), on a pack's `fragments/bindings.yaml`: `format: 1`, only `actions`
   and `checks` (no `collections`, no `version`, no other key); a token's name is the text before
   its first `(` or `:` (spec-004 §2); every token under `actions` is used by an action of the
   pack's own workflows and every token under `checks` by a check, its conditional entries'
   workflows included; no built-in token (`memory.add`, `memory.submit`, `memory.approve`,
   `memory.reject`, `memory.deprecate`, `<type>.set_state`, `<type>.sync_state`,
   `element.set_release`, `config.init`, `agent.*`); each entry exactly one of `run` (a non-empty
   list of strings, with `args` a mapping holding an anchored pattern for each placeholder and no
   key naming none, and for a check an optional `severity`) or `manual: true` (with neither); every
   placeholder `{name}` is a whole `run` element; a pattern, `args`' or a parameter's `match`,
   anchors both ends, a final `$` that is escaped not counting, and compiles as a regular expression
   (the composer reports one that does not as a composition error, exit 1, never a crash); a
   parameter stands in a `run` element or an `args` pattern only as the whole of a double-quoted
   scalar (`"{{name}}"`), and a parameter that stands in a `run` element, a pattern or a workflow
   token's argument declares `match`, which its `default` passes. One lint test per rule, each
   failing alone on an otherwise valid pack, and one composition test refusing a bad fragment.
5. **The interim refusal lifted:** `bindingsPendingProblems` and its calls removed; task-122's
   refusal tests (`tests/check-packs.test.ts`, `tests/compose-entries.test.ts`) replaced in red by
   tests that a format-3 pack with a valid fragment and a `match` passes the lint and composes. The
   `formats` rule both ways stays (task-122 criterion 7).
6. **The releases** (plan-106 point 3): no change to `src/matrix.ts`. A new overlay
   `tests/fixtures/bindings-exit/` (`packs/` and `compositions/<name>/example.yaml`, as
   `feedback-exit` is) holds a format-3 governance-axis fixture pack requiring only `base`, composed
   with `base` alone: it ships a workflow whose actions use `forge.open_pr` and `forge.merge_pr`, a
   fragment binding them (one by `run` with anchored `args`, one by `manual: true`), and a parameter
   with `match` standing both in a `run` element and in a workflow token's argument
   (`"forge.open_pr(to: {{name}})"`). `npm run validate -- --overlay tests/fixtures/bindings-exit`
   exits 0: on WingFoil 0.3.0 and 0.3.2 the composition passes with no warning and no
   `W_WORKFLOW_UNBOUND_TOKEN`, as `pack-compatibility` reads it. A step of
   `.github/workflows/ci.yml` runs it on shard 1, beside the other overlays' steps; its duration is
   recorded on both shard-1 jobs, the longest job read against the shards' row (22 minutes on
   `main`).
7. **Green** (`tooling-delivery` › build): `npm run build`, `npm run lint`, `npm test`, `npm run
   check:schemas`, `npm run check:packs`, `npm run validate`, `npm run validate -- --overlay
   tests/fixtures/bindings-exit` and `npm run check:composition` exit 0; `git diff main --stat --
   packs .wingfoil schema index catalog-index.json CATALOG.md llms.txt
   tests/fixtures/compose/tree/catalog-index.json tests/fixtures/compose/tree/CATALOG.md
   tests/fixtures/compose/tree/llms.txt tests/fixtures/index/expected` is empty.
8. **Checks on the frozen commit** (dl-039): the branch CI `success`, every job's duration recorded
   (R3); from a clean worktree on Node.js 22.21.0, after `npm ci` and `npm run build`: `npm run
   validate:publication`, `npm run validate:publication -- --tree tests/fixtures/compose/tree
   --param project_name=Golden`, `npm run validate -- --overlay tests/fixtures/bindings-exit` and
   `npm run -s wingfoil -- workflow list`, each exit 0. No clean clone (`src/matrix.ts` unchanged).
9. **Delivery:** the work on `task/task-123-bindings` in a worktree of its own; the pre-commit hook
   passing on every commit (dl-061), never bypassed; merged into `main` with `--no-ff` on the
   approver's OK; `main` pushed by the approver, its CI read, the run and every job's duration in
   plan-106's notes; then `approved → done`.

## Design

On `task/task-123-bindings` from `main` at `79e06ea3`. The interfaces the tests need, committed as
stubs with this section (each throws or returns nothing, so the tests fail on behaviour):
- `src/bindings.ts` (new): `BindingEntry`, `BindingsSource` (`owner` and `data`),
  `MergedBindings` (`doc`, undefined when no token is bound, and `notices`); `tokenName(token)`
  (spec-004 §2); `isAnchored(pattern)`; `bindingsShapeMessages(source)`, the rules a fragment and
  the map share (criteria 2, 4); `bindingsProblems(tree, pack)`, the pack-scoped rules, shared by
  the lint and the composer (criterion 4); `mergeBindings(fragments, map)` (criteria 1, 2).
- `src/parameters.ts`: `matchProblem(match, value, inToken)` (criterion 3), called by the composer
  before substitution and by `tree-rules`' preset checks with `inToken` false.
- `src/compose-documents.ts`: `ComposedDocuments.bindings`; in the build `composeDocuments` takes a
  `bindingsMap` option (the map's data, read by `compose-cli.ts` from `--bindings-map`) and
  returns the merge's notices after the tensions'; `src/output.ts` plans
  `.wingfoil/workflows/bindings.yaml` when `bindings` is set.
- The build removes `bindingsPendingProblems` and calls `bindingsProblems` from the lint
  (`check-packs.ts`) and the resolver or the composer, as `extrasProblems` is called.

The red steps, each a test written by the tester before the code:
1. `tests/bindings.test.ts` (new): `tokenName`; `isAnchored` (an escaped final `$`);
   `bindingsShapeMessages` one case per rule (keys, `format`, entry form, `args` per placeholder
   and no extra key, `severity` only on a check, built-in tokens, whole-element placeholders,
   anchors, a pattern that does not compile); `mergeBindings`: composition order, one owner per
   token (equal bindings included), the map replacing in `actions` (its place kept, a notice per
   token in the form of criterion 2), failing in `checks` (equal included), adding new tokens
   after, and no file when no token is bound (criteria 1, 2, 4).
2. `tests/check-packs.test.ts`: `bindingsProblems` through the lint, one test per pack-scoped
   rule, each failing alone on an otherwise valid format-3 pack; task-122's refusal tests replaced
   by a valid fragment and `match` passing (criteria 4, 5).
3. `tests/compose-entries.test.ts` and `tests/compose-cli.test.ts`: a composition writing
   `bindings.yaml` (its bytes), a bad fragment refused, `--bindings-map` with its exit codes (2
   missing, 1 syntax, 1 shape), its notices on stderr, a pattern that does not compile exiting 1;
   task-122's resolver refusal test replaced (criteria 1, 2, 4, 5).
4. `tests/parameters.test.ts` (or the composer's) and the preset lint's tests: `matchProblem` per
   character class, inside and outside a token; a default, a `--param` value and a preset value
   (criterion 3); a preset with a `bindings` key failing its schema.
5. `tests/fixtures/bindings-exit/`: the overlay of criterion 6 (`packs/` and
   `compositions/alone/example.yaml`), as the tests' input; its run is `npm run validate --
   --overlay tests/fixtures/bindings-exit`, whose CI step is the build's.

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-11: independent review (dl-017) of `0f6a596b`: approve after amendments; no blocker, two
  major (no file when no token is bound, as spec-001 §7.9 and spec-004 §3.2 say, not only with no
  fragment and no map; no test in `npm test` runs a real release: the releases reached through a
  new overlay, `bindings-exit`, and its CI step on shard 1, composed with `base` alone), four medium
  (the bindings rules shared by the lint and the composer; an escaped final `$` not anchoring,
  task-122's debt; a pattern that does not compile refused, never a crash; the map's built-in rule,
  its exact keys, never substituted), seven minor (the map's exit codes; the notice's text and
  order, equal replacements; a replaced token keeping its place; `actions` tokens used by actions
  and `checks` by checks, the token's name; `args` one pattern per placeholder, no extra key;
  presets' values checked by the lint; the generated outputs' command) and three nits (where the
  refusal tests live, replaced in red; the ruling's commit; `match` in a token's argument too). All
  applied in the commit that records this note. The overlay's CI step and the map's keys refine
  plan-106 point 3: a re-review follows (`engine-practice` rule 6).
- 2026-12-11: re-review (`engine-practice` rule 6) of `da13bfa3`: approve, fifteen of the sixteen
  findings fixed; one minor (the preset lint cannot see the workflows: it checks the match and the
  characters forbidden everywhere, the token rule left to the composer) and one nit (the ruling's
  commit, not yet in the Context), both applied in the commit that records this note.
- 2026-12-11: red run (dl-018, dl-058 T3) on `78f85239`: `npm test` 82 failing of 1874, all in the
  five suites the red commits touch (`bindings` 36, `check-packs` 16, `compose-entries` 12,
  `parameters` 10, `compose-cli` 8), each on behaviour: the stubs (`tokenName`, `isAnchored`,
  `mergeBindings` throw; `bindingsShapeMessages`, `matchProblem` find nothing), task-122's refusal
  still in the lint and the resolver (a case checks it is never the reason a refusal is reported),
  and `compose` not taking `--bindings-map` (exit 3). Commits: `test(bindings): token names,
  anchors, the shared rules and the merge red (task-123)`, `test(pack-rules): the bindings rules
  through the lint, the refusal tests replaced red (task-123)`, `test(compose): bindings.yaml,
  --bindings-map and the resolver refusal replaced red (task-123)`, `test(parameters): matchProblem
  and a preset with bindings red (task-123)` and `test(fixtures): the bindings-exit overlay red
  (task-123)`, each with "Role: tester". The preset's `bindings` key fails its schema already (a
  characterization). `npm run validate -- --overlay tests/fixtures/bindings-exit` exits 1: the
  overlay's own checks pass (6 files, 0 problems), its composition `alone` is refused by task-122's
  refusal, so `overlay-unreached` follows and the matrix skips it. Choices the text leaves open:
  the lint tests check that exactly one rule fails, not its id; the map's options reach
  `composeDocuments` as `bindingsMap` holding the parsed map; a severity is `warn` or `reject`, as
  WingFoil 0.3.2 reads it; `forge.merge_pr` is written with no argument in the overlay's workflow;
  the overlay pack is not in `catalog.yaml`, as `feedback-exit`'s fixture packs are not.
- 2026-12-11: build (`tooling-delivery` › build), Role: developer. Commits: `feat(bindings): the
  bindings composed, the project map, a parameter's match and the bindings lint (task-123)`
  (`src/bindings.ts` filled; `matchProblem` in `src/parameters.ts`, called by the composer on the
  default and every given value before substitution, `inToken` when a composed workflow's token
  references the parameter, and by `tree-rules`' preset checks with `inToken` false;
  `bindingsPendingProblems` removed, `bindingsProblems` called by `check-packs.ts` and `resolve.ts`
  beside `extrasProblems`; `composeDocuments` takes `bindingsMap`, its notices after the
  tensions'; `src/output.ts` plans `.wingfoil/workflows/bindings.yaml`; `compose --bindings-map
  <path>`) and `ci(bindings): validate the bindings-exit overlay on shard 1, mirrored by intake's
  verify (task-123)`. Choices the text leaves open: every pack-scoped and shape problem of the lint
  has the one rule id `bindings`; the shape of a pack's fragment is checked on its text with each
  parameter's default (the composer checks it again after substitution), its token and placement
  rules on the text as written; a parameter of a required pack is looked up in that pack's
  `pack.yaml` under the tree; a binding's keys are closed (`run`, `args`, `manual`, a check's
  `severity` of `warn` or `reject`). No red test changed. One non-red test broken by the CI step,
  fixed without changing it: `tests/intake-workflow.test.ts` (task-100) wants `intake.yml`'s
  verify job to mirror `ci.yml`'s overlays in order, so `intake.yml` gains the `bindings-exit` step
  and check id and `CHECK_IDS` (`src/intake-report.ts`) follows; `check-release`'s `OVERLAYS` (a
  pack release's clone checks, pinned by its own test) is left as it is. The overlay fixture is
  unchanged. Green: `npm test` 1874 of 1874 (the 82 red pass), `npm run build`, `npm run lint`,
  `check:schemas` (10 files), `check:packs` (101 files, 0 problems), `validate` (32 runs, 0
  failed), `check:composition`, `check:texts -- --base origin/main`; criterion 7's `git diff main
  --stat` empty, `src/matrix.ts` unchanged. `npm run validate -- --overlay
  tests/fixtures/bindings-exit` exits 0: the overlay's 6 files 0 problems, `alone` composed twice
  byte-identical (18 files, `bindings.yaml` among them), `workflow list`, `dna show` and
  `directives list` passing on WingFoil 0.3.0 and 0.3.2 with no warning (no
  `W_WORKFLOW_UNBOUND_TOKEN`), 34 runs, 0 failed, no tolerance applied. The CI step's duration on
  the shard-1 jobs is read on the frozen commit (criteria 6, 8).
- 2026-12-11: red cases from the build review's findings (dl-058 T3), Role: tester, commit
  `test(bindings): WingFoil's placeholder grammar and the fixture's token arguments red
  (task-123)` (`6f448995`). Finding 1: placeholder detection follows WingFoil 0.3.2's, any `{…}`
  with no inner brace (`/\{[^{}]*\}/`), a whole element `/^\{[^{}]+\}$/`, `args` keyed by the
  braces' content; two new cases in `tests/bindings.test.ts` (`bindingsShapeMessages`) refuse
  `{}`, `pre{a-b}` and `{{.url}}`, and want `{.url}` refused without an `args` pattern keyed
  `.url` and accepted with an anchored one. Finding 2: the `bindings-exit` overlay's
  `forge.open_pr` token now passes `from: item/fixture` and `title: fixture-item` beside `to:
  {{integration_branch}}` (spec-004 §2), the run vector's `{from}` and `{title}`; no test asserts
  the fixture's bytes and `npm run validate -- --overlay tests/fixtures/bindings-exit` still exits
  0 (34 runs, 0 failed). Red run: `node --test dist/tests/bindings.test.js` 2 failing of 39, both
  new; with the two regexes swapped for WingFoil's (a local trial, not committed) 39 of 39 pass.
  `npm run lint` passes.
- 2026-12-11: independent build review (dl-017) of `98b4e5ca`: approve after amendments; red first
  checked (the five red commits carry their marker and touch only `tests/` and this file, no red
  test changed by the build; the `intake.yml` step and `CHECK_IDS` valid, as task-100's for
  `feedback-exit`; `warn` and `reject` WingFoil 0.3.2's own severities); criteria 1 … 7 verified
  but 6's durations, owed on the frozen commit. No blocker or major; two medium (the placeholder
  grammar narrower than WingFoil's: the regexes now WingFoil's, braces holding no brace, after the
  tester's red cases `6f448995`; `check-release`'s `OVERLAYS` without `bindings-exit`: outside this
  task's Acceptance and pinned by its test, an owed row added), one minor (the fixture's token
  passing neither `from` nor `title`: amended by the tester in `6f448995`) and four nits (a comment
  over 100 in `src/parameters.ts`: shortened; `BindingEntry` unused and three helpers needlessly
  exported: dropped and un-exported; a fragment's shape problems located at its root: not applied,
  each message names the section and token; `E_BINDING_AGENT_CHECK` not mirrored: not applied,
  spec-004 does not list it and WingFoil refuses such a check at load, the matrix reading it for a
  pack). Applied in the commit that records this note; a re-review follows (`engine-practice` rule
  6: a behaviour and a test changed).
- 2026-12-11: re-review (`engine-practice` rule 6) of `5435a7b0`: approve, each fix confirmed, the
  red cases and the owed row's form checked; two nits: the owed row's trigger reworded, applied in
  the commit that records this note; the `{}` case's needle, which passes for the right reason
  today, not applied (a red test, changed only by a finding that needs it, dl-058 T3). The code is
  frozen here for dl-039's checks.
- 2026-12-11: dl-039's checks, the code frozen at `5435a7b0` and run on `49497a0e`, whose diff
  from it is documentation-only. The branch CI 48802374388 `success`: `validate (22.12.0, 1)` 14 min
  24 s, `validate (22.21.0, 1)` 14 min 7 s, `validate (22.12.0, 2)` 6 min 9 s, `validate (22.21.0,
  2)` 6 min 56 s, none over 25 minutes (R3); the bindings-exit step 42 s and 41 s on the two shard-1
  jobs, the longest job well under the shards' row's 22 minutes (criterion 6). From a clean worktree
  on `49497a0e`, Node.js 22.21.0 and npm 11.6.2, after `npm ci` and `npm run build`: `npm run
  validate:publication`, the golden tree in publication mode, `npm run validate -- --overlay
  tests/fixtures/bindings-exit` and `npm run -s wingfoil -- workflow list` each exit 0 (R1). No
  clean clone (`src/matrix.ts` unchanged). This note is documentation-only, after the checks: no new
  run. Criteria 1 … 8 hold; 9 is the delivery. Then `in-progress → in-review`; SA-1
  (`engine-practice` rule 8) applies: dl-039's evidence green and the build review approving with
  no open finding.
- 2026-12-11: the delivery: merged `--no-ff` on the approver's OK at `136b06d7`; `main` pushed by
  the approver; its CI 48814097973 `success` (`validate (22.12.0, 1)` 14 min 27 s, `validate
  (22.21.0, 1)` 14 min 14 s, `validate (22.12.0, 2)` 5 min 4 s, `validate (22.21.0, 2)` 4 min 52 s),
  Pages 48814097833 `success`. Criterion 9 holds: `approved → done`.
