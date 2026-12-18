---
id: task-131-llms.txt-names-no-index-format-the-root-index-s-test-reads-its-content-plan-113-task-131
type: task
title: "llms.txt names no index format, the root index's test reads its content (plan-113 task-131)"
status: approved
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: ""            # tooling task (tooling-delivery v7), plan-113 task-131
depends_on: []
tags: ["tooling","tests","index"]
---

## Context

plan-113's only task (outline points 1 … 7, the approver's ruling of 2026-12-17, "Come raccomandi"),
before plan-110's pack-release of `governance/pull-request-merge` 1.0.0 moves. plan-110's rehearsal
(its Execution Notes of 2026-12-17) ran `publish:pack` in a scratch clone of `main` at `8873e3ad`:
the catalog commit writes `catalog-index.json` at `"format": 3` (plan-106 ruling C, `indexFormat` in
`src/index-model.ts`: 3 once a version's `pack_format` is at least 3), and `npm test` failed one
test of 2028, `tests/index.test.ts`'s "reads the root index at format 2, through the frozen v2
(task-088 Acc. 2, task-122 5)", which pins the committed root index at format 2 and its v2 schema.
plan-113's review found the second defect of the same cause: `llms.txt`'s index line says "every
published pack, preset and transition (format 2)", written by `renderLlms()` (`src/index-render.ts`)
with no input and pinned by `tests/index-render.test.ts`'s "names the index's format 2 on its index
line, its one change (task-088 Acc. 5)", by the index fixture's
`tests/fixtures/index/expected/llms.txt` and by the golden tree's
`tests/fixtures/compose/tree/llms.txt`. `publish:pack`'s catalog commit carries only `CATALOG.md`
and `catalog-index.json` (`INDEX_FILES`, `src/publish.ts`), so the line is made to name no format,
and `llms.txt` stays independent of the catalog's content. task-088 Acceptance 5 (the index line's
"format 2") is superseded by the approver's ruling on plan-113's outline, recorded in task-088's
notes at plan-113's close.

What exists (`main` at plan-113's `submit`, `a17a80d2`): the root `catalog-index.json` at format 2
(no published version at `pack_format` 3 yet); `catalog.yaml` at format 3 (plan-110 step 4,
`891fc9fe`); the root `llms.txt` and the two fixtures' with "(format 2)". spec-002 §3.4 names no
format for `llms.txt`'s index line: no erratum.

## Acceptance

1. **Red, the tester's** (dl-058 T3, T4; dl-018), one commit, its subject `test(index): … red
   (task-131)` with a "Role: tester" trailer, touching only `tests/` and this task's file:
   - `tests/index-render.test.ts`'s format-2 case asserts instead that `renderLlms()`'s index line
     (the one linking `catalog-index.json`) names no format (no `format` word), and reads "every
     published pack, preset and transition; search is a local filter over it"; its title cites
     plan-113 and no longer task-088 Acc. 5;
   - `tests/fixtures/index/expected/llms.txt`, the expected output `tests/index.test.ts` compares
     against, changed to that line (a test input);
   - both red against today's `src/`, on Node.js 22.21.0: `npm run build` then `node --test
     dist/tests/index-render.test.js dist/tests/index.test.js`, the failing count recorded
     (expected 2, the cases named); the tester runs as a separate agent invocation, given this task
     and its Design (`tooling-delivery` › `red`, dl-058 T3);
   - - in the same commit, green in it, `tests/index.test.ts`'s root-index case reads the expected
     format from the root `catalog-index.json`'s versions, computed in the test (3 when a version's
     `pack_format` is at least 3, otherwise 2), not through `indexFormat`, asserts the root index's
     `format` equals it, then that `indexSchemaFile` gives `index/catalog-index.schema.json` for 3
     and the frozen `index/catalog-index.v2.schema.json` for 2, with no schema error; its title says
     it reads the root index by its content and cites plan-113, no longer task-088 Acc. 2 or
     task-122 5: a characterization test (the `testing` directive; task-051's precedent), named as
     such in the Design.
2. **The characterization's checks, claude's as `qa`** (plan-113 point 6), never committed, each
   command and failing count recorded here, each run `npm run build && node --test
   --test-name-pattern "<the root-index case's title>" dist/tests/index.test.js`: in a throwaway
   worktree of the red commit, the root index's `format` set to 3 with no version at `pack_format`
   3 (expected 1 failing), then a version's `pack_format` set to 3 with the index at format 2
   (expected 1 failing); on a scratch clone where `publish:pack` has published
   `governance/pull-request-merge` 1.0.0 (no remote, the fictional identity of plan-110's
   rehearsal, nothing pushed), the unchanged case (its old title as the pattern) fails (expected 1,
   the reproduction), and the root-index case of the red commit's `tests/index.test.ts`, checked
   out onto that clone, passes (expected 0 failing).
3. **Green, the developer's:** `renderLlms()`'s index line as criterion 1 says, its doc comment
   unchanged in meaning; the root `llms.txt` by `npm run index` and the golden tree's by `npm run
   index -- --tree tests/fixtures/compose/tree`; `npm run index -- --check` and `npm run index --
   --tree tests/fixtures/compose/tree --check` exit 0. No other file under `src/` or
   `tests/fixtures/`, none under `schema/`, `index/`, `packs/`, `.wingfoil/` or `.github/`, nor
   `package.json` or `package-lock.json`; a red test changes only by a finding recorded here.
4. **Checks before review:** on Node.js 22.21.0, `npm test` (every test passing, expected 2028),
   `npm run lint`, `npm run check:schemas`, `npm run check:packs`, `npm run check:pins` and `npm run
   check:texts -- --base origin/main` exit 0.
5. **Checks** (`tooling-delivery` › `review`, dl-039): the build review and its amendments, a
   re-review when a fix changes behaviour or a test; then, once, on the frozen commit, the branch
   CI `success`, its run id and every job's duration recorded, measured against plan-107 ruling C
   (each job under 22 minutes, the shards' step times within 20%, one re-run, a persisting miss to
   the approver; over 25 minutes to the approver, dl-039 R3); dl-039's local list on Node.js
   22.21.0 from a clean worktree after `npm ci` and `npm run build`: `npm run validate:publication`,
   the golden tree in publication mode (`npm run validate:publication -- --tree
   tests/fixtures/compose/tree --param project_name=Golden`) and `npm run -s wingfoil -- workflow
   list`, each exit 0. No clean clone (`src/matrix.ts` unchanged).
6. **Delivery:** the branch `task/task-131-llms-format` from `main`, in a worktree of its own; the
   pre-commit hook passing on every commit (dl-061), never bypassed; the privacy check of the diff
   recorded (`repository-practice` rule 2); merged into `main` with `--no-ff` on the approver's OK,
   `npm run build` in the main checkout before the merge commit (the hook runs the built
   `check:texts`), then `npm run -s wingfoil -- workflow list`, `npm run lint` and `npm run
   check:composition` exit 0; `main` pushed by the approver, its CI read in plan-113's notes; then
   the close commit and `approved → done`.

## Design

**Red steps** (dl-018), the tester's, one commit (Acceptance 1):
1. `tests/index-render.test.ts`, the case "names the index's format 2 on its index line, its one
   change (task-088 Acc. 5)" replaced by one asserting that the line linking `catalog-index.json`
   reads "every published pack, preset and transition; search is a local filter over it" and holds
   no `format`, its title citing plan-113. Red: today's `renderLlms()` writes "(format 2)".
2. `tests/fixtures/index/expected/llms.txt`, line 15, to that line. Red: "matches the committed
   expected outputs, byte for byte" (`tests/index.test.ts`) compares the fixture catalog's
   rendered `llms.txt` against it.
3. **The characterization test**, green in the same commit, named as such (the `testing`
   directive, task-051's precedent): `tests/index.test.ts`'s "reads the root index at format 2,
   through the frozen v2 (task-088 Acc. 2, task-122 5)" replaced by a case that computes, from the
   root `catalog-index.json`'s `packs[].versions[].pack_format`, the expected format (3 when one is
   at least 3, otherwise 2) without calling `indexFormat`, asserts the index's `format` equals it,
   asserts `indexSchemaFile` gives `index/catalog-index.schema.json` for 3 and
   `index/catalog-index.v2.schema.json` for 2, and `indexSchemaErrors` is empty; its title says it
   reads the root index by its content and cites plan-113.

Expected red run: `npm run build` then `node --test dist/tests/index-render.test.js
dist/tests/index.test.js`, 2 failing (steps 1 and 2), the characterization case passing.

**The checks, claude's as `qa`** (Acceptance 2), after the red commit: two mutations of the root
`catalog-index.json` in a throwaway worktree of the red commit; the reproduction and the new case
on a scratch clone of the red commit where `publish:pack` has run, with the fictional identity
"Petrel Release" `release@petrel-atlas.example` and no remote.

**Green** (Acceptance 3), the developer's: in `src/index-render.ts`, `renderLlms()`'s index line
loses "(format 2)"; its doc comment ("it does not depend on the catalog's content") stays. Then
`npm run index` and `npm run index -- --tree tests/fixtures/compose/tree` regenerate the root's
and the golden tree's `llms.txt`. No interface changes, so no stub before red.

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-17: independent review of the body (dl-017, `1baf8748`): approve after amendments; no
  blocker or major, three minor (the root-index case asserting the index's `format`; criterion 2's
  commands and expected counts named; the after-merge checks and the close commit, as task-129's)
  and four nits (the red run's Node.js version and the tester's separate invocation; the case's
  title citing plan-113; the golden tree's check spelled out; `npm test` expected 2028), all
  applied in the commit that records this note. No decision changed: no re-review. The red count
  of 2 and the four pins of "(format 2)" confirmed by the reviewer, no other.
- 2026-12-18: red run, the tester's (dl-058 T3), red commit `9f508b97`: on Node.js 22.21.0, `npm
  run build` then `node --test dist/tests/index-render.test.js dist/tests/index.test.js`: 39 tests,
  37 pass, 2 fail, as expected: "names no index format on its index line (plan-113)"
  (`renderLlms (§3.4)`) and "matches the committed expected outputs, byte for byte" (`the fixture
  catalog with tagged versions (acceptance 12, 13)`). The characterization case "reads the root
  index by its content, through its format's schema (plan-113)" passes. `npm run lint` exit 0.
- 2026-12-18: the characterization's checks (Acceptance 2), claude as `qa`, never committed, on
  Node.js v22.21.0, each `node --test --test-name-pattern '<the case's title, anchored>'
  dist/tests/index.test.js` after `npm run build`. In a throwaway worktree of `9f508b97` (`npm
  ci`): the case alone, 1 pass; the root index's `format` set to 3 with no version at `pack_format`
  3, 1 failing; a version's `pack_format` set to 3 with the index at format 2, 1 failing. On a
  scratch clone of `9f508b97` with no remote and the fictional identity "Petrel Release"
  `release@petrel-atlas.example`, `npm run publish:pack -- --pack governance/pull-request-merge
  --report <path>` exit 0 (catalog commit `8eca6cac`, the index at `"format": 3`, the digest as
  plan-110's rehearsal): the red commit's case, 1 pass; `tests/index.test.ts` of `9f508b97^` checked
  out and built, the unchanged case "reads the root index at format 2, …", 1 failing (the
  reproduction). A first pass used the titles unescaped as the pattern, a regular expression whose
  parentheses matched nothing, and counted no case: discarded, run again anchored as above.
- 2026-12-18: green (Acceptance 3), `3ee32948`: `renderLlms()`'s index line without "(format 2)",
  its doc comment unchanged; `npm run index` and `npm run index -- --tree
  tests/fixtures/compose/tree` regenerated the root's and the golden tree's `llms.txt`, nothing
  else; `npm run index -- --check` 10 files and the golden tree's 11 files, 0 not up to date. No
  red test changed. Checks before review (Acceptance 4), Node.js v22.21.0: `npm test` 2028 tests,
  2028 pass, 0 fail; `lint`, `check:schemas`, `check:packs`, `check:pins` and `check:texts --
  --base origin/main` exit 0.
- 2026-12-18: the build review (dl-017, `tooling-delivery` › `review`) of `main..b91dff32`: approve;
  no blocker, major or minor; red re-run by the reviewer in a detached worktree of `9f508b97` (39
  tests, 2 failing, the two recorded cases), `npm test` on the head 2028 of 2028, both index checks
  0 not up to date, no other "(format 2)" in code, tests or fixtures. Two nits, not applied: the
  characterization case's `pack_format: number` read as optional for older versions (`undefined >=
  3` is false, so the behaviour holds; a change to a red test only by a finding, dl-058 T3, and
  this one is a type, not a defect); task-088's note owed at plan-113's close (its Context). No
  change: no re-review. The build frozen at this note's commit.
- 2026-12-18: the checks on the frozen commit `d7d10bdf` (Acceptance 5, dl-039). The branch CI,
  run 50186842026 (`push`), `success`: `validate (22.21.0, 1)` 13 min 36 s, `validate (22.12.0, 1)`
  11 min 48 s, `validate (22.12.0, 2)` 12 min 45 s, `validate (22.21.0, 2)` 15 min 41 s, each under
  22 minutes; the shards' step times, summed over both versions, 1487 s and 1668 s, 10.9% apart,
  within plan-107 ruling C's 20%. dl-039's local list on Node.js v22.21.0 from the clean worktree
  after `npm ci` and `npm run build` (clean after them): `npm run validate:publication` 42 runs, 0
  failed, `tolerance applied: none`; the golden tree in publication mode (`npm run
  validate:publication -- --tree tests/fixtures/compose/tree --param project_name=Golden`) 26
  runs, 0 failed; `npm run -s wingfoil -- workflow list` exit 0. The pre-commit hook passed every
  commit, never bypassed. The privacy check of `main..d7d10bdf` (`repository-practice` rule 2): no
  local path, session mention or address outside `.example`; the only long lines are the three
  `llms.txt` index lines.
- 2026-12-18: approved (`65b8396e`); merged into `main` with `--no-ff` (`304c27b2`), the checks of
  Acceptance 6 exit 0 and `npm test` 2028 of 2028 on the merge; `main` pushed by the approver, its
  CI run 50254799628 `success` (plan-113 › Execution Notes). The close commit; `approved → done`.
