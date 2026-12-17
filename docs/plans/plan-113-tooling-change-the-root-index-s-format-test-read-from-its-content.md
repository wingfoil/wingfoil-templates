---
id: plan-113-tooling-change-the-root-index-s-format-test-read-from-its-content
type: plan
title: "tooling-change: the root index's format test read from its content"
status: draft
workflow: "tooling-change"
phase: "deliver"
tags: ["tooling","tests"]
---

## Context

plan-110 (`pack-cycle` › `first-release` of `governance/pull-request-merge` 1.0.0, `active`), step
5: the rehearsal of 2026-12-17 (plan-110 › Execution Notes) ran `publish:pack` for real in a
scratch clone of `main` at `8873e3ad`. Its catalog commit writes `catalog-index.json` at `"format":
3`, as plan-106 ruling C asks once a version's `pack_format` is 3 (`src/index-model.ts`, the
index's format), and every check passed but one test: `tests/index.test.ts`, "reads the root index
at format 2, through the frozen v2 (task-088 Acc. 2, task-122 5)", asserts the committed root
index's `format` is 2 and its schema file `index/catalog-index.v2.schema.json`; on the published
tree, expected 2, actual 3 (`npm test` 2027 of 2028). `publish`'s catalog commit would so fail
`main`'s CI. plan-110 point 7: "a failure caused by them becomes a tooling task before the
pack-release moves"; the approver ruled on 2026-12-17, in chat ("Sì, come raccomandi"), for a
`tooling-change` plan with one task, plan-110 resuming at `prepare` after it. `workflow start`
leaves `workflow` and `phase` empty (F-038), so this plan was added with `memory add` and those
fields set by hand (`engine-practice` rule 1), as plan-112's.

The test pins a state of the repository, not a rule: the same file's "accepts the committed index
of this repository" and the schema tests (`indexSchemaFile` by format, v1, v2 and the current
schema) already hold for both formats; `src/` is right as task-122 built it.

**`main`'s CI before this plan** (dl-038 C3): run 50169155513 on `8873e3ad` `success`; the
commits since (plan-110's rehearsal note `35c6eebb` and this plan's) unpushed, read after the
approver's push.

**No wave opens here** (dl-020): no tech-spec is built on; spec-002 §3.3 already states the
index's format 3.

## Proposed outline (ruled by the approver before `submit`)

1. **One tooling task** (`tooling-delivery`, `pack: ""`, named by purpose, `repository-practice`
   rule 4), on its own `task/<id>-<slug>` branch from `main` in a worktree of its own, merged
   `--no-ff` on the approver's OK.
2. **The change, the tester's** (dl-058): that test reads the root index's expected format from its
   content, as `src/index-model.ts` writes it (3 when a version's `pack_format` is 3, else 2), and
   asserts the schema file of that format (`catalog-index.schema.json` or the frozen
   `catalog-index.v2.schema.json`) with no schema error; its title says it reads the root index by
   its content. The test computes the expected format from the versions itself, not through the
   function under test. No other test, no file under `src/`, `schema/`, `index/` or `packs/`, no
   fixture.
3. **Red and green** (dl-018): a test-only change, so its red is shown against the published tree:
   the tester runs the changed test on `main`'s tree (green, format 2) and on a tree where
   `publish:pack` has run, as the rehearsal's (green, format 3), and the unchanged test on that tree
   (red, 1 failing); the commit carries the marker `test(index): … red (task-<n>)` and "Role:
   tester", the dl-018 R2 exception recorded (no failing run on the branch itself).
4. **Checks** (dl-039): the build review; then, on the frozen commit, the branch CI `success`, every
   job's duration recorded (plan-107 ruling C: each job under 22 minutes, the shards within 20%, one
   re-run, a persisting miss to the approver; over 25 minutes to the approver, dl-039 R3); dl-039's
   local list on Node.js 22.21.0 from a clean worktree after `npm ci` and `npm run build`
   (`validate:publication`, the golden tree in publication mode, `workflow list`); `npm test`,
   `lint`, `check:texts -- --base origin/main` exit 0; the pre-commit hook on every commit (dl-061).
5. **After the merge:** `main`'s CI read; the task `done`; plan-110's rehearsal run again (point 7)
   on the new `main`, `npm test` expected 2028 of 2028 on the published tree, recorded in plan-110.

Not in this plan: any other change to the index, the catalog or `publish:pack`.

## Steps

On `main` for the plan, on the task's branch for the change. Before every commit,
`repository-practice` rules 2 and 5 (the hook runs `check:texts`); after every commit under
`.wingfoil/`, `docs/memory/` or `docs/plans/`, `engine-practice` rule 9's reads. Files staged by
name.

1. **This plan:** its body committed; its independent review (dl-017), recorded here; the approver
   rules the outline; this plan `submit` (`draft → active`).
2. **The task:** the WIP limits read (2 `in-progress`, 2 `in-review`); added bound to this plan,
   its number recorded here, its body reviewed, `submit` (`draft → pending`), `backlog` by the
   approver; Design and start; the tester's commit; the build review; the branch CI and dl-039's
   local list on the frozen tip; `in-review`; the approver's `in-review → approved` and the merge
   OK; merged; `main`'s CI read; the task `done`.
3. **Close:** the privacy check (`repository-practice` rule 2) of the task's diff and of this
   plan's commits; dl-020 (no tech-spec erratum expected), the approver's ruling recorded; the
   close review; this plan `active → done`; plan-110 resumes at the rehearsal's re-run.

## Handoff

- **The approver:** the OK on the outline; the task's `backlog`, approval and merge OK; dl-020's
  ruling; the pushes of `main`.
- **claude (facilitator; developer of the task):** this plan's and the task's bodies, the Design,
  the checks and notes; the tester and the reviewers are separate agents (dl-058, dl-017). It never
  runs `memory approve` or `memory reject`: it gives the approver the commands, with `cd`,
  `--reason` and the full id. No pull request.
- **Done when:** `npm test` passes on `main` and on a tree where `publish:pack` has published
  `governance/pull-request-merge` 1.0.0, `main`'s CI green, the task `done`, this plan `done`.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-17: added (`a2a44784`); `workflow` and `phase` set by hand to `tooling-change` and
  `deliver` (F-038, `engine-practice` rule 1).
