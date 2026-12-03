---
id: plan-094-dl-actions-dl-055-dl-056-and-dl-057-this-repository-s-adoption-of-its-released-packs-applied
type: plan
title: "dl actions: dl-055, dl-056 and dl-057, this repository's adoption of its released packs applied"
status: active
workflow: "decision-log-ingest"
phase: "rule"
tags: ["dl-actions","adoption","W10"]
---

## Context

The dl actions plan of dl-055, dl-056 and dl-057, approved by the approver on 2026-12-01
(`069b219c`, `762ace08`, `49be7474`) and named by plan-093's close; the register's row "dl-055,
dl-056 and dl-057's actions". It applies this repository's adoption of its released packs (W10):
dl-055 A10 (the composition check, the composition and the custom files, the state migration,
`AGENTS.md`, the rows), dl-056 E12 (`engine-practice` 1.0, the agent's email, the standing
approvals cited, the rows) and dl-057 N6 (`inbox-sync`, `wingfoil-release-intake` 9, the notes'
openings, the notes task, the rows). Hand-run, as plan-089: the last dl actions plan in this
shape, `base`'s `governance-evolution` taking the next governance change (dl-055 Q3); its
`phase: "rule"` as plan-089's, the phase `base` names `approve` after the adoption (0.3.2 does not
warn). `main` at
`e052648d` (plan-093's `active → done`), pushed by the approver; its CI is read first by this plan.

**What the decision-logs fix** (their texts rule; this list is for orientation):
- the five packs (`base` 2.1.0, `software` 1.1.0, `methodology/kanban` 1.1.0, `governance/feedback`
  1.0.0, `governance/wingfoil-dogfood` 1.0.0) composed with `npm run compose` into an empty
  directory and copied into `.wingfoil/`; this repository's additions and overrides merged by
  hand (`pack`, `pack-release`, `pack-author` and `tech-lead`'s bindings, the six built-ins `init`
  wrote, the DNA's members, modules and stacks, `plan` without `waiting`, `bug`'s `severity`
  required; the packs' machines taken for `decision-log`, `bug` and `adr`); a check that the
  committed configuration equals the composition plus the recorded additions and overrides;
- the six shared workflows replaced by the packs'; `sw-life-cycle` renamed `templates-life-cycle`;
  the custom `doc-versioning`, `security-secrets`, `determinism`, `traceability` and `wingfoil-cli`
  removed, their repository-specific rules moved into `repository-practice`, rule 8 into
  `schema-notes`, the known behaviours into `docs/wingfoil-known-behaviours.md`;
- `engine-practice` 1.0 (dl-056 E1 … E5, E7's known-noise list, E8, E10, E11, and dl-055 A3's
  inventory name and periodic timing); `inbox-sync` (dl-057 N1, N3); `wingfoil-release-intake` 9;
- 57 decision-logs (55 `approved`, dl-055 … dl-057 among them, and 2 `pending`), 17 bugs and 4
  ADRs moved to the packs' states by commits the approver authors
  from a script the agent writes (dl-055 A4);
- the notes' openings `plan-…` and `dl-…` (dl-057 N4) and the owed notes (N5).

**Facts read on `e052648d`:** the five packs compose with exit 0 and `workflow list` exits 0 on the
composed tree alone (plan-093 › Context); `.wingfoil/` holds 16 custom workflows, 9 custom and 6
built-in directives; `workflow list` on `main` gives 14 warnings (W-16). WingFoil 0.3.2 has no
`pack-install`, no verb that moves an element's state outside its machine, and no `workflow
transfer`; every commit carries the approver's git identity (dl-056 E11).

## Proposed outline (ruled by the approver before `submit`)

Each point with a recommendation.

1. **One plan, one branch.** Recommended: this plan on `main`; the work on
   `dl/dl-055-dl-057-actions` from `main` at the commit that submits this plan; each task on its own
   branch from this plan's, merged into it with `--no-ff` (a departure from `deliver`'s "into main",
   as task-106 under plan-089); at the close, on the approver's OK, one `--no-ff` merge into `main`,
   pushed by the approver, so `main` never holds a half-adopted configuration. *Alternative:* each
   task merged into `main` on its own, `main` half-adopted between merges.
2. **task-114, the composition check** (`tooling-delivery` 5, `pack: ""`, red first; dl-055 A2),
   added with `memory add` on this plan's branch, a departure from `deliver` recorded in its notes,
   as task-106. Recommended: `npm run check:composition`, reading a committed record
   `composition.yaml` at the repository's root (the packs, their versions and parameters, among
   them `wip_in_progress: 2` and `wip_in_review: 2`, and this repository's additions and overrides,
   each with the decision that allows it); it composes from each pack's recorded tag (each pack's
   directory extracted from its tag, `git archive <pack>@<version> packs/<path>`, into one
   temporary tree under `HEAD`'s `catalog.yaml`, the Design settling whether `compose` checks the
   catalog's digests against them; a missing tag a clear failure), not from the working
   tree's `packs/`, so a pack moving past its release does not fail it; and compares: `built-in/`
   (directives, workflows, `memory/templates/built-in/`) equal to the composition plus the
   recorded additions; the four YAML files compared as parsed keys (comments and the files'
   `version:` aside) equal to the composed keys plus the recorded additions and overrides;
   `AGENTS.md`'s region equal to the composed one; a difference named by file and key, exit 1. It
   runs in `npm test` on this repository's own record (a composition takes under a second), so CI
   covers it with no new step. Its Design settles the record's format, how an override names a
   key, and its tests.
3. **task-115, the adoption applied** (`tooling-delivery` 5, `pack: ""`, after task-114's merge,
   added on this plan's branch as task-114). Recommended: one task, its commits in this order:
   - (a0) the migration script and its tests (point 4), its dry run's output in the task's notes,
     the build reviewed up to (a0) before any `--apply`;
   - (a) `composition.yaml` and the composition copied into `.wingfoil/`, the six shared
     workflows' custom files removed, `sw-life-cycle` renamed `templates-life-cycle`, the additions
     and overrides merged (the six built-ins, `pack`, `pack-release`, `pack-author` and
     `tech-lead`'s bindings, the agent's `executes_as` as composed (`base`'s and `software`'s
     roles) plus `pack-author`, a recorded addition, the DNA's members, modules and stacks, `plan`
     without `waiting`, `bug`'s `severity` required), `feedback_path` and the composed templates
     at their defaults, this repository's own templates kept in `custom/` where they differ;
     the hand-edit entry dl-055 A6 asks for (the YAML merge, F-007; the migration's states,
     F-036) added to the custom `wingfoil-cli`'s known behaviours in the same commit, so
     `wingfoil-cli` rule 2 holds; `npm run check:composition` passing;
   - the approver's three commits (`--apply` per type), right after (a), so the machines and the
     elements change together (dl-055 Q4) and no later commit is measured on invalid states;
   - (b) the directives: the five custom files removed, `repository-practice` 1.5 with the moved
     rules, `schema-notes`, `docs/wingfoil-known-behaviours.md` (*Checked against*
     `wingfoil@0.3.2`, W-16's handling pointing to `engine-practice`'s list), the lint's and
     `tests/wingfoil-feedback.test.ts`'s paths, the inbox README's paths and Rules (dl-057 N6, N2
     not applied: it waits for `governance/wingfoil-dogfood`'s next release);
   - (c) `engine-practice` 1.0 (dl-056 E1 … E5, E7's list measured on this branch with
     `templates-life-cycle`, the unused workflows listed and never started, E8, E10, E11; dl-055
     A3's inventory name and periodic timing) and `inbox-sync` (dl-057 N1, N3), bound to every
     role;
   - (d) the workflows this repository keeps: `wingfoil-release-intake` 9, SA-1 cited in
     `tooling-delivery` › `review` and SA-2 in `pack-release-cycle` › `approve-publication`, the
     comments naming `sw-life-cycle` and `pending → approved`;
   - (e) the agent's email (`dna update`, dl-056 E6) and `AGENTS.md` with the composed region.
   `composition.yaml` is updated in every commit that touches the four YAML files, so the check
   passes at each commit; `workflow list` exits 0 with only the warnings `engine-practice` lists;
   the done tasks keep no `release` (0.3.2 reports none missing, dl-055 Q4); the full suite green.
   *Alternative:* one task per part, each merged into this plan's branch.
4. **The state migration** (dl-055 A4). Recommended: the script of (a0) (`npm run
   migrate:states`), dry run by default, `--apply` writing the files, with unit tests: the map
   (decision-log `approved → ready`, `pending → in-discussion`; ADR `approved → accepted`; bug by a
   list), an unknown state refused, nothing else in a file changed. The 17 bugs' target states
   listed in task-115's Design (`closed` for a bug its task fixed, citing the task; `triaged` or
   `planned` otherwise), ruled by the approver at its backlog gate. The approver runs `--apply` on
   task-115's branch after (a) and commits each type (three commits, the approver's identity).
5. **task-116, the notes' openings** (`tooling-delivery` 5, `pack: ""`, red first; dl-057 N4),
   added on this plan's branch. Recommended: `assertOpenings`, `feedback:note`'s `--from` (its
   pattern, message and usage) and the opening `src/feedback-inbox.ts` writes accept `plan-` and
   `dl-` ids, a test in `tests/feedback-note.test.ts`; started once task-115 is `in-review` (one
   tooling task in progress and one in review).
6. **task-117, the owed notes** (`tooling-delivery` 5, `pack: ""`, content-only, dl-018's
   exception, after task-116's merge; dl-057 N5). Recommended: F-053 (W-16) and F-054 (W-17) as
   the next free numbers, F-018's answer, F-042's line, each new note opening `New note
   (task-117)`; the ledger; its review.
7. **The register and the notes.** Recommended: each row closed by its answer in the commit that
   applies it, or at the close: G7, G11, the shared names, `tech-lead`'s holder, the plan ids,
   `pack-author`'s mapping, the tasks' `release`, the per-pack WIP rule, `kanban`'s open point 2,
   `pack-delivery`'s selection, "The engine way of working", G8, G9, the `COLLABORATION.md`
   differences, the owed notes, the actions row; the four G7 drift rows and the `pack-cycle` row
   re-triggered, the `kanban` drift row extended with its "WingFoil 0.2.2 pin", as the
   decision-logs say; the measures row, the `retro-*` detection row and the governance packs'
   directives row already written at plan-093's close (`d4e13f37`), not again; notes on dl-017
   (E8), dl-029 (T4, N1) and on dl-055 … dl-057 (applied, the commits).
8. **Checks** (dl-039). Recommended: for each task, its body and build reviewed independently,
   then once on its frozen commit the branch CI and the local list on Node.js 22.21.0; for this
   plan's branch, its review, then once on its frozen head the branch CI, the local list and the
   full suite on a clean worktree; after the merge, `workflow status` read as the engine's baseline;
   a job over 25 minutes goes to the approver.
9. **The pushes.** Recommended: every push of `main` the approver's: at `submit`, and once at the
   close with the merge, the tasks' `done` and this plan's `active → done`, its run read by the next
   plan; the agent pushes the branches.
10. **The next plan.** Recommended: dl-049's `rule`, then `vision` and `hand-off` under
    `pack-ingest`, the first engine run (dl-056 E3); `plan` without `waiting` checked against
    `workflow end` there (dl-055's re-review).

## The approver's rulings

Given by the approver on 2026-12-02, in chat, on the outline as reviewed and re-reviewed
(`2b298c96`): "come raccomandi". Points 1 … 10 stand as recommended:
1. **Point 1:** one plan on `main`, the work on `dl/dl-055-dl-057-actions`, the tasks merged into
   it with `--no-ff`, one `--no-ff` merge into `main` at the close on the approver's OK.
2. **Points 2 … 6:** task-114, the composition check; task-115, the adoption applied, in the order
   (a0) … (e), the migration script first and the approver's three `--apply` commits; the state
   migration as recommended, its targets ruled at the backlog gate; task-116, the openings;
   task-117, the owed notes, content-only.
3. **Points 7 … 10:** the register and the notes, the checks, the pushes and the next plan as
   listed.

## Steps

On `main` for this plan's states; the work on its branch (point 1). Before every commit, the
privacy check (`repository-practice` rule 2) and `npm run check:texts`; after every commit under
`.wingfoil/`, `docs/memory/` or `docs/plans/`, `npm run -s wingfoil -- workflow list` and `npm run
lint` exit 0. Files staged by name.

1. **This plan:** an independent review (dl-017), amended, the outline ruled by the approver, then
   submitted (`draft → active`), `main` pushed by the approver.
2. **task-114** (point 2), through `tooling-delivery` 5 into this plan's branch.
3. **task-115** (points 3 and 4), its migration commits the approver's.
4. **task-116** (point 5), then **task-117** (point 6).
5. **The register and the notes** (point 7).
6. **Close:** the branch reviewed and checked (point 8), merged on the approver's OK; the tasks'
   `done`; `active → done`; the next plan named (point 10).

## Handoff

- **claude:** every step except the approvals, the migration's commits, the pushes of `main` and
  the merge OK; never `memory approve` or `memory reject`. No pull request.
- **Reviewers (subagents):** this plan; each task's body and build; the branch; the close. Each
  record: verdict, count per severity, what was applied, or not and why (dl-017 R3); a re-review
  when an amendment changes a decision, a rule, a scope, a workflow's behaviour or a check
  (dl-056 E8).
- **The approver:** rules the outline; each task's gates; the bugs' targets; runs the migration's
  `--apply` and its commits; the merge OK; pushes `main`.
- **Done when:** this repository's `.wingfoil/` is the composition of the five packs plus its
  recorded additions and overrides, checked by `npm run check:composition`; the elements on the
  packs' states; `engine-practice`, `inbox-sync` and `schema-notes` in place; the notes written;
  the register as ruled; the next plan named.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-01: `main`'s runs on `e052648d` (plan-093's `active → done`) read: CI 46727714557
  `success`, `validate (22.12.0, 1)` 13 min 18 s, `(22.12.0, 2)` 7 min 17 s, `(22.21.0, 1)` 19 min
  8 s, `(22.21.0, 2)` 5 min 30 s, none over 25 minutes; Pages 46727714591 `success`.
- 2026-12-01: independent review of this plan (dl-017, `7d734cce`): approve after amendments; no
  blocker; two major (the check composing the working tree, now each pack's recorded tag; the
  migration's order and review, now the script first as (a0), reviewed with its dry run, and the
  approver's commits right after (a)), seven minor (the A10, E12 and N6 items not named, now in
  points 3 and 7; 57 decision-logs; the record updated with every YAML change; the hand-edit
  entry in (a); task-117's workflow and exception; where each task is added; the check's Design
  scope) and three nits (the rows written at plan-093's close; task-116's start; the `rule`
  phase), all applied in the commit that records this note. A re-review follows.
- 2026-12-01: re-review (dl-017, `3add6d2f`): approve; the 12 findings resolved; one minor (the
  tags' extraction: each pack's directory from its own tag into one tree under `HEAD`'s catalog)
  and one nit (the agent's `executes_as` as composed plus `pack-author`), applied in the commit
  that records this note; no further re-review (no decision changed).
- 2026-12-02: `main`'s runs on `ff579cbe` (this plan's `submit`) read: CI 46842520282 `success`,
  `validate (22.12.0, 1)` 12 min 37 s, `(22.12.0, 2)` 6 min 25 s, `(22.21.0, 1)` 19 min 3 s,
  `(22.21.0, 2)` 6 min 25 s, none over 25 minutes; Pages 46842520477 `success`.
- 2026-12-02: task-114 added and submitted on `dl/dl-055-dl-057-actions` (`5fe2be65`, `d6d5ddf2`),
  its body reviewed (approve after amendments: 2 major, 7 minor, 4 nits) and re-reviewed (approve
  after amendments: 3 minor, 3 nits), all applied. Two departures from point 2, flagged in its
  Acceptance: the run on this repository's own `composition.yaml` moves to task-115 (a), as a test
  under `tests/` (the record cannot exist before the adoption; the CI runs `test:shard`, not
  `npm test`); and the tags checked against the catalog (`src/tag-rules.ts`' per-version rule),
  which point 2 left to the Design. The composition takes about 4 s, not under a second.
- 2026-12-02: the approver asked for a decision-log after plan-094 on a `tester` role common to
  the approver's projects (the red tests written and committed by an agent before the code); its
  row in `docs/owed-items.md`, asked by the approver on 2026-12-02 (dl-036 R4).
- 2026-12-03: task-117 merged (`073d11e6`). Point 7 applied (`dfb17f06`): sixteen rows closed,
  the `pack-cycle` row and the four charter drift rows re-triggered, the `kanban` drift row
  extended; notes on dl-017, dl-029 and dl-055 … dl-057. Review (dl-017): approve after
  amendments; no blocking, one should-fix (the tasks' `release` row: new tasks carry
  `release: not-applicable`, task-115 D5) and four nits (N1's "beside rule 7's points" in dl-029's
  note; W-16's repointing in dl-056's; A1 and a repetition in dl-055's; the re-triggered rows'
  owner `W10`). The first four applied in the commit that records this note; the owner not
  changed, no decision ruling one, left to the next retrospective's keep or assign (dl-031 R3).
  No re-review (no decision, rule or scope changed: a cell corrected to the record, wording).
- 2026-12-03: task-115's departures from point 3, ruled by the approver at its backlog gate on
  2026-12-02 ("as recommended"): D1, `check:texts` and `repository-practice` rule 5 exempting the
  files the composition writes (a note on dl-046); D2, this repository's templates kept for `bug`,
  `task`, `decision-log` and `plan` (`template.file` overrides), against point 3's composed
  templates; D3, the shared roles' descriptions kept; D4, `AGENTS.md` and the known behaviours
  moved from (e) to (a); D5, `release: not-applicable` for the new tasks. Also ruled: the 17
  bugs' targets (point 4), and SA-1 cited in `kanban-delivery` too (`403c83dd`). task-116 and
  task-117 ran on `tooling-delivery` 6, not 5 as points 5 and 6 say (task-115's (d) bumped it;
  the loop's phases unchanged), each recording it in its Context.
- 2026-12-03: the close review (dl-017) of the branch at `93a85b50`: approve after amendments; no
  blocking, four should-fix, three nits. Should-fix: `main`'s notes conflicting with the branch's
  (merged, `cafd6b4b`, the notes in date order); task-115's departures not in this plan (the note
  above); dl-039's evidence of task-115 … task-117 (every job's duration recorded, and task-117's
  local list run on `0e67a175`, after its approval, for the approver at the close); the stale
  "`wingfoil-cli` rule 8" in spec-002, spec-003 and `governance/feedback`'s charter (errata notes,
  `repository-practice` rule 8, to list at the wave's close). Nits: a word of task-117's Acceptance
  preamble reworded "outputs"; `src/feedback-inbox.ts`'s header citing `wingfoil-cli` rule 2, not
  changed (a source comment outside a task, its rule numbers still valid under the pack's
  directive); `AGENTS.md`'s composed "runs `sw-life-cycle`", not changed (the pack's text, and
  `engine-practice` rule 11 reads it). No re-review: notes and wording, no decision, rule or scope
  changed.
- 2026-12-03: point 8's checks on the frozen head `657e15fd`. Local, Node.js 22.21.0 and npm
  11.6.2, from a clean worktree after `npm ci` and `npm run build`: `npm run validate:publication`
  exit 0 (32 runs, 0 failed), the golden tree in publication mode exit 0 (26 runs, 0 failed),
  `workflow list` exit 0 (11 warnings, `engine-practice`'s known noise), `check:composition` exit
  0, `npm test` exit 0 (1634 tests, 1634 passing), the tree clean after. Branch CI 47067574566
  `success`: `validate (22.12.0, 1)` 13 min 32 s, `(22.12.0, 2)` 4 min 32 s, `(22.21.0, 1)` 13 min
  13 s, `(22.21.0, 2)` 4 min 27 s, none over 25 minutes. This note is documentation-only and needs
  no new run.
- 2026-12-03, close: the approver's OK to merge, with task-117's local list after its approval
  accepted (dl-019); merged into `main` with `--no-ff` (`366226ff`), `check:composition`,
  `workflow list`, `lint` and `check:texts` exit 0 on it; task-114 … task-117 `approved → done`
  (`c28f95d5` … `e61a9cf2`). `workflow status` read as the engine's baseline: open runs plan-094
  (until this plan's `active → done`), plan-079 and plan-010; ungated dl-007 and dl-049; all in
  `engine-practice`'s known-noise list, 11 diagnostics. Next plan: dl-049's `rule`, then
  `vision` and `hand-off` under `pack-ingest`, the first engine run (dl-056 E3), `plan` without
  `waiting` checked against `workflow end` there; before its work, the `tester` role
  decision-log (the register's row). `main` pushed by the approver; its CI read by the next plan.
