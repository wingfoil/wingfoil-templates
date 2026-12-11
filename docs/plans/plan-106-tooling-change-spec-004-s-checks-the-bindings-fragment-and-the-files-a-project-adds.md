---
id: plan-106-tooling-change-spec-004-s-checks-the-bindings-fragment-and-the-files-a-project-adds
type: plan
title: "tooling-change: spec-004's checks, the bindings fragment and the files a project adds"
status: active
workflow: "tooling-change"
phase: "deliver"
tags: ["tooling","schemas","composer","lint"]
---

## Context

spec-004 (approved at `aaf46707`, folded back into spec-001 by plan-105) fixes the bindings
fragment, the project's own map, a parameter's `match`, the files a project adds (`extras/`) and the
formats they bump: `pack.yaml` 3, `catalog.yaml` 3, `compat.yaml` 2. Its §9 lists the checks that
this repository's tooling owes before `governance/pull-request-merge`'s `author` phase, a row of
`docs/owed-items.md` (owner claude, trigger: the next plan after plan-105's close). The approver
chose this plan before the CI shards' rebalancing on 2026-12-11. `tooling-change` and
`tooling-delivery` are hand-run (`engine-practice` rules 1 and 3): this plan keeps the stage-close
log. `memory add` leaves `workflow` and `phase` empty (F-038): set by hand (rule 1), as plan-103's.

**What exists** (`main` at this plan's `add`, `be64c3e5`):
- `schema/` holds `pack` and `catalog` at format 2 with their format-1 copies frozen
  (`pack.v1`, `catalog.v1`), `compat` at format 1; `src/schemas.ts` picks `<kind>.v1` for a file
  whose `format` is 1 (`FROZEN_KINDS`), the current schema otherwise.
- `src/compose-documents.ts` merges the `dna`, `roles` and `memory` fragments; the `mcp` kind is
  refused by `mcpProblems` (`src/pack-rules.ts`, plan-066 ruling 6), which both the lint
  (`check-packs.ts`) and the resolver (`resolve.ts`) call; no code reads a bindings fragment, and
  `extras/` is not a known part of a pack (the layout lint would refuse it).
- `src/parameters.ts`, `src/requirements.ts` and `src/digest.ts` read `$defs` and parameter
  subschemas from `pack.schema.json`; `src/index-schema.ts` uses `readsFormatOne`.
- `src/publish.ts` (`packFormatFor`) decides a version's `pack_format` by the catalog's format,
  and refused a format-2 pack into a format-1 catalog ("catalog.yaml moves to format 2 first"):
  the 1 → 2 bump was made by hand; `src/catalog-edit.ts` rewrites only the `packs:` block.
- `index/catalog-index.schema.json` (spec-002 §3.3, the index at format 2, its format 1 frozen as
  `catalog-index.v1`) holds `pack_format` as `enum: [1, 2]`.
- `src/range.ts` computes a pack's range from `compat.yaml`'s `reads` by kind, generically.
- `src/matrix.ts` runs `workflow list`, `dna show` and `directives list` on each composition with
  the oldest and newest compatible release, warnings refused; it copies the composed `.wingfoil/`
  whole and commits it with `git add --force .wingfoil`, so a composed `bindings.yaml` reaches
  the release with no change.
- `schema-notes` rule 1: a change of `schema/` writes a note (`npm run feedback:note -- --schema`),
  and `check:packs` fails until it exists.

**`main`'s CI before this plan** (dl-038 C3): run 48633773084 on `d0212354` `success`, its longest
job 19 min 33 s (plan-105's notes); the runs of plan-105's close push (`be64c3e5`) read in step 1.

**Numbers** (`repository-practice` rule 4): expected task-122 and task-123, free on every branch
when this plan was added; the schema note's F-058.

## Proposed outline (ruled by the approver before `submit`)

1. **Two tooling tasks**, in order (`tooling-delivery` 7, `pack: ""`, `release: not-applicable`
   as task-114 … task-121 carry it), within its WIP limits of 1 `in-progress` and 1 `in-review`:
   the second is added after the first is merged, so that it builds on the formats.
2. **task-122, the formats and the files a project adds** (spec-004 §3.5, §4):
   - **Schemas:** `schema/pack.schema.json` at format 3 (`contents.fragments` gains `bindings`
     between `memory` and `mcp`, `contents.extras` a list of relative paths, a parameter's `match`
     an anchored pattern), `pack.v2.schema.json` the frozen format 2; `catalog.schema.json` at
     format 3 (`pack_format` 3, `bindings` in a version's `formats`), `catalog.v2.schema.json`
     frozen; `compat.schema.json` at format 2 (`bindings` in `kinds` and in `reads`),
     `compat.v1.schema.json` frozen. `src/schemas.ts` picks the frozen schema by the file's format,
     for every frozen version a kind keeps (format 1 → `v1`, 2 → `v2`), `check:schemas` covering
     each; the `$defs` paths that `parameters.ts`, `requirements.ts` and `digest.ts` read kept
     unchanged at format 3, and `index-schema` choosing `v1`, `v2` or the current schema by the
     same generalised rule (ruling C).
   - **`compat.yaml` at format 2**, with its copies: the golden fixture's, `FROZEN_COMPAT`
     (`tests/support/published-repo.ts`, which `tests/compat.test.ts` compares) and
     `fixtureCompat` move to format 2; `kinds` gains `bindings`
     (`.wingfoil/workflows/bindings.yaml`), each release from 0.3.0 `bindings: [1]` in `reads`,
     0.2.2 unchanged; a pack whose `formats` names `bindings` gets a range from 0.3.0.
     `tests/fixtures/intake/compat.yaml` stays at format 1, read through `compat.v1`, which keeps
     the frozen path tested (`intake-prepare` copies the newest release's `reads`, `bindings`
     with it).
   - **The lint, at format 3:** the order `dna`, `roles`, `memory`, `bindings`, `mcp`; `formats`
     names `bindings: 1` exactly when the fragment ships; `bindings`, `extras` and `match` refused
     below format 3 (by the frozen schemas); `extras/` walked recursively, unlike the inventory
     folders, every file under it listed in `contents.extras` exactly once and every listed path a
     file there; no segment starting with `.` (`layout-rules.ts` already refuses one: a test, no
     new code); extras of no kind, so `formatKindsProblems` ignores them; the secret lint over
     `extras/`; the digest covering it.
   - **The interim refusal:** a sibling of `mcpProblems`, called by the lint and the resolver,
     refuses a pack that ships `fragments/bindings.yaml` or declares a parameter's `match` until
     task-123 lifts it: in the lint reported beside the format rules, so that their tests still
     run; in the resolver thrown first, as `mcpProblems` is. No pack under `packs/` ships either
     meanwhile.
   - **The composer:** `extras/` neither written nor substituted (spec-001 §8.2's list).
   - **The catalog** (ruling B): `publish` refuses a format-3 pack into a catalog below format 3,
     naming the bump, as it refused a format-2 pack into a format-1 catalog.
   - **The index** (ruling C): `index/catalog-index.schema.json` at format 3, `pack_format` 3
     allowed, `catalog-index.v2.schema.json` frozen; otherwise the first format-3 version fails
     `npm run index` and `validate:publication`. The generator (`index-model.ts`, which writes
     `format: 2` today) writes 3 only once the index holds a `pack_format` of 3, 2 until then: no
     committed `catalog-index.json` changes in task-122. The README's formats line lists `bindings`
     with no code change; the index already drops `match` (`parametersOf`).
   - **The schema note** (`schema-notes` rule 1, F-058): generated by `feedback:note -- --schema`
     in the build commit that changes `schema/`, its digest line and listing kept, extended by hand
     with dl-049 D4's requests (spec-004 §9): the `forge.*` token family in WingFoil spec-003 and
     the run values its placeholders take (S4-O1); a test that the deduction and the governance
     check read a merge commit written by the forge as a local `--no-ff` merge; the composed
     `bindings.yaml` written from packs' fragments; the provisional forge-adapter kind and the
     `handles` field (S4-O2). A later change of `schema/` before `in-review` rewrites F-058's
     digest line and listing by hand, so that one note carries the requests.
3. **task-123, the bindings** (spec-004 §3.1 … §3.4); it lifts task-122's interim refusal:
   - **The composer:** merges the fragments into `.wingfoil/workflows/bindings.yaml` (`format: 1`,
     `version: 1`) in composition order, keys in each fragment's order; a token bound by two packs
     fails, equal bindings included; no fragment and no map, no file.
   - **The project map:** a new optional input, `--bindings-map <path>` on `compose` (and the
     functions behind it), checked in code (ruling D) for its shape (`actions` and `checks` only),
     each entry exactly one of `run` or `manual: true`, no built-in token, every placeholder a whole
     `run` element with an anchored `args` pattern; the pack-scoped rules (its pack's tokens,
     parameters and `match`) do not apply to it, a project's own values; merged last: in `actions`
     it replaces a pack's binding and the composer prints a notice per replaced token on stderr,
     never failing; in `checks` a replacement fails; new tokens after the packs', in the map's
     order. A preset carrying one is refused (spec-001 §15).
   - **`match`:** the composer checks every value of a parameter that declares one, before
     substitution: it matches, and holds none of `{ } " \` or whitespace, nor `,` or `)` when the
     parameter stands in a token.
   - **The lint (spec-001 §18):** the fragment's shape (`format: 1`, `actions` and `checks` only,
     no `collections` and no `version`); it binds only tokens its pack's workflows use (its own or
     its conditional entries'), no built-in token; each entry exactly one of `run` (with an
     optional `severity` for a check) or `manual: true`; every placeholder a whole `run` element
     with an `args` pattern anchored at both ends; a parameter in a `run` element, a pattern or a
     token only as a whole double-quoted scalar, declaring a `match` its `default` passes.
   - **The matrix:** no change to `src/matrix.ts`. A test composes a fixture pack (under
     `tests/fixtures/`, never `packs/`) that ships its own workflow using `forge.open_pr` and
     `forge.merge_pr` and a fragment binding them, and runs `workflow list` on 0.3.0 and 0.3.2: no
     warning, no `W_WORKFLOW_UNBOUND_TOKEN`. Its time is read against the CI shards' row (22
     minutes on `main`).
4. **Rulings asked:**
   - **A. `extras` in a conditional entry's `contents`** (the owed row's last question).
     Recommended: **no**. A conditional entry's `contents` stays workflows and directives
     (spec-001 §6.5); an extra that serves only with another pack is listed in the unconditional
     `contents.extras`, and the README says when its procedure applies, as a fragment is never
     conditional (spec-004 §3.1). Allowing it needs a schema key and a README rule more, for no
     pack that asks it today.
   - **B. The catalog's bump to format 3.** Recommended: **by hand**, in the first format-3 pack's
     release (`governance/pull-request-merge`'s), `publish` refusing until then, as for 1 → 2.
     The alternative: `publish` bumps the catalog itself when it first records a format-3 version.
   - **C. The index at format 3**, `catalog-index.v2` frozen. Recommended: **yes, when it first
     holds a `pack_format` of 3**, as ruling B moves the catalog: a format-2 index reader refuses a
     `pack_format` of 3 (a closed enum), so allowing it is a format change by spec-002 §3.3's own
     rule; the generator writes 2 until then, so that the file changes only when spec-002 §3.3 says
     it does. spec-004 §9 and spec-002 §3.3 do not list it: an erratum of each (dl-020), recorded in
     this plan's notes and listed at the close. The alternative: the index at format 3 at once, the
     root and the golden `catalog-index.json` changed by task-122, a third erratum (spec-002 §3.3's
     "changes only at").
   - **D. Where the fragment's and the project map's shape is checked.** Recommended: **in code**
     (task-123), as the `dna`, `roles` and `memory` fragments, WingFoil's kinds, are; no bindings
     schema under `schema/`, so F-058 stays the only schema note. The alternative: a schema under
     `schema/`, moved into task-122 so that the same note covers it.
5. **Red and green** (dl-018, dl-058): for each task, the tester, a separate agent, writes the
   failing tests its Design lists before the code; each red commit carries its marker.
6. **Out of scope:** no change under `packs/` (no published pack moves to format 3 here: the first
   is `governance/pull-request-merge` at `author`) or under `.wingfoil/`; §9's review rule (no
   extra's target under `.wingfoil/` or `AGENTS.md`) is met by `pack-authoring`'s folded-back
   bullet, applied at `pack-release-cycle` › `prepare`, with no tooling; no change of spec-001,
   spec-002 or spec-004 beyond ruling C's errata, and any other a task finds, recorded for this
   plan's close (dl-020); the forge adapter kind and the `handles` field (WingFoil's, through
   F-058); the project map's place (S4-O3, WingFoil dl-138's Action 2 tech-spec); the CI's shards
   (their own `tooling-change` plan, next).
7. **Checks** (dl-039), per task: the build review; the branch CI on the frozen commit, every job's
   duration recorded (R3); from a clean worktree on Node.js 22.21.0 after `npm ci` and `npm run
   build`: `validate:publication`, the golden tree in publication mode, `workflow list`. No clean
   clone: neither task changes how the matrix installs or initialises a release.
8. **After each merge:** the approver pushes `main`; `main`'s CI read; after task-123's, the
   register's row of spec-004 §9 closed, the close review, and `memory submit` (this plan
   `active → done`). Next: the CI shards' `tooling-change` plan, then
   `governance/pull-request-merge`'s `author`.

## The approver's rulings

On 2026-12-11, on `dd1cfe6b`, "come raccomandi" (as recommended): points 1 … 8 as written, and
point 4's rulings A … D as recommended (A: no `extras` in a conditional entry; B: the catalog's
bump by hand in the first format-3 pack's release; C: the index at format 3 when it first holds a
`pack_format` of 3, its errata to spec-004 §9 and spec-002 §3.3 recorded for dl-020; D: the
fragment's and the project map's shape checked in code).

## Steps

On `main` for this plan, on `task/<task id>` from `main` for each task, in a worktree of its own.
Before every commit, the privacy check and the staged `check:texts`; after it, `check:texts --
--base origin/main`; after every commit under `.wingfoil/`, `docs/memory/` or `docs/plans/`,
`workflow list`, `lint` and `check:composition` exit 0. Files staged by name.

1. **This plan:** the close push's CI read; an independent review (dl-017), amended; the outline
   ruled; submitted (`draft → active`).
2. **task-122's `plan`:** added (`memory add --type task`), its body (Context, Acceptance with the
   commands), an independent review, amended while pending; submitted (`draft → pending`); the
   approver's `pending → backlog`.
3. **task-122's `design`, `red`, `build`, `review`:** as `tooling-delivery` 7 says; the approver's
   `in-review → approved` (SA-1 when it applies) and the merge's OK.
4. **task-122's `deliver`:** merged `--no-ff`, `main` pushed by the approver, its CI read, the task
   `done`.
5. **task-123:** steps 2 … 4 again.
6. **The close:** the register's row closed; dl-020's errata and rulings per tech-spec listed for
   the approver; the close review; `memory submit` (this plan `active → done`).

## Handoff

- **claude (product owner, developer, reviewer's facilitator):** steps 1 … 6; never `memory
  approve` or `memory reject`; the tester and the reviewers are separate agents.
- **The approver:** rules the outline and point 4's rulings A … D; each task's `pending → backlog`
  and `in-review → approved`; each merge's OK; pushes `main`; rules dl-020 at the close.
- **Gates:** the outline (open), each task's backlog and approval (open), each merge (open).
- **Done when:** task-122 and task-123 are `done`, F-058 written, the register's row closed, this
  plan `done`.

## Execution Notes

- 2026-12-11: added (`76ada9b9`); `workflow` and `phase` set by hand to `tooling-change` and
  `deliver` (F-038, rule 1). `workflow status` lists it as an open `tooling-change` run with every
  tooling task eligible: the standing row of `engine-practice` rule 9 (dl-060 R2), not a finding.
- 2026-12-11: independent review (dl-017) of `523af723`: approve after amendments; no blocker, two
  major (the catalog's bump is `publish.ts`'s, not `catalog-edit`'s, whose precedent refused and
  bumped by hand: ruling B; the index's `pack_format` enum refuses 3, a format change of spec-002
  §3.3 that §9 does not list: task-122's bullet, ruling C and its errata), five medium (the bindings
  shape's source: ruling D, the fragment's top-level shape in the lint; the schema note in the
  build commit, its digest kept by hand after a later change; `mcpProblems`' place and callers, the
  interim refusal in the lint and the resolver, `match` with it; `FROZEN_COMPAT`, `fixtureCompat`
  and the intake fixture's copy; §9's review rule, met by `pack-authoring` at `prepare`), four minor
  (`extras/` walked recursively, the leading dot already refused, no kind; the matrix already
  commits the composed file: no change, no clean clone, the fixture's own workflow, its time against
  the shards' row; the other readers of the pack schema; S4-O3 beyond §9, moved out of scope) and
  two nits (task-114 … task-121; what the index and the README show). All applied in the commit that
  records this note, with "scratchpad" dropped from the Steps (privacy). Rulings B, C and D and the
  interim refusal change the outline's decisions: a re-review follows (`engine-practice` rule 6).
- 2026-12-11: re-review (`engine-practice` rule 6) of `494718e3`: approve after amendments; the
  thirteen findings fixed; rulings A, B and D and the interim refusal sound; no blocker or major,
  one medium (ruling C's timing: the generator writes the current format, so the index would move
  at once in task-122, against ruling B and spec-002 §3.3's "changes only at": the index moves when
  it first holds a `pack_format` of 3, the immediate bump the alternative) and three minor
  (`index-schema` choosing `v1`, `v2` or the current schema; the project map's checks named, the
  pack-scoped rules not applying to it; the interim refusal thrown first in the resolver). All
  applied in the commit that records this note; ruling C's change is checked by the same reviewer
  before the approver rules the outline.
- 2026-12-11: the re-review's fixes checked by the same reviewer on `ceb5b5c8`: approve, the four
  findings fixed, nothing new; one optional nit (two code spans split across lines in the index
  bullet), applied in the commit that records this note. The outline goes to the approver.
- 2026-12-11: the runs of plan-105's close push on `be64c3e5` (dl-038 C3): CI 48729905949
  `success`, its jobs 11 min 7 s, 5 min 23 s, 5 min 35 s and 18 min 23 s (`validate (22.12.0, 1)`),
  under the shards' row's 22 minutes; Pages 48729905892 `success`.
- 2026-12-11: dl-020, errata of ruling C: spec-004 §9 and spec-002 §3.3 do not list the index's
  move to format 3 (`catalog-index.v2` frozen, `pack_format` 3 allowed, written when the index
  first holds one); listed at this plan's close for the approver to name who folds them back.
- 2026-12-11: the outline and rulings A … D ruled "come raccomandi" by the approver; this plan
  submitted (`draft → active`).
- 2026-12-11: task-122 added (`memory add`) and its Context and Acceptance written (`cacbdd87`). Its
  review found point 2's pack schema missing `$defs.formats`' `bindings`, which spec-004 §3.5 asks
  and the outline's lint rule implies: a completion of point 2, in task-122's criterion 1, so that
  F-058 covers it and task-123 changes no schema.
- 2026-12-11: task-123 added and its Context and Acceptance written (`0f6a596b`). Its review found
  that no test in `npm test` runs a real WingFoil release: point 3's matrix check is reached through
  a new overlay (`tests/fixtures/bindings-exit/`) run by `npm run validate -- --overlay` and a CI
  step on shard 1, beside the other overlays' (a step added, no shard rebalanced: the shards' plan
  stays next); the project map holds `format: 1`, `actions` and `checks` only.
- 2026-12-11: steps 2 … 4, task-122 (its notes hold the reviews, the red run, the build, its review
  and dl-039's checks): `pending → backlog` by the approver (`eb9f18c0`); the stubs (`ddb2067e`);
  the red tests by the tester (`e30845a0` … `f44ad920`, 284 of 1795 failing); the build (`f7751c0c`,
  `8297ee26`, `307a563c`) and its review's fixes (`f8789ed5`, `17f7d604`); the branch CI 48770522719
  `success`, the slowest job 16 min 12 s; `in-review → approved` by the approver on SA-1
  (`a9419a62`); merged `--no-ff` at `7e99add0`, `main` pushed by the approver, its CI 48774518267
  `success` (the slowest job 14 min 19 s); task-122 `approved → done`. F-058 written.
- 2026-12-11: step 5, task-123 (its notes hold the reviews, the red runs, the build, its review and
  dl-039's checks): `pending → backlog` by the approver (`79e06ea3`); the stubs (`548bec79`); the
  red tests by the tester (`1a98873a` … `78f85239`, 82 of 1874 failing); the build (`059c669a`,
  `775c2801`), the review's red cases by the tester (`6f448995`) and its fixes (`5435a7b0`); the
  branch CI 48802374388 `success`, the slowest job 14 min 24 s, the bindings-exit step 42 s;
  `in-review → approved` by the approver on SA-1 (`a64d45d6`); merged `--no-ff` at `136b06d7`,
  `main` pushed by the approver, its CI 48814097973 `success` (the slowest job 14 min 27 s);
  task-123 `approved → done`.
- 2026-12-11: step 6, the close. The register: spec-004 §9's row closed by task-122 and task-123;
  one row added by task-123's build review (`check-release`'s `OVERLAYS` without `bindings-exit`,
  owner claude, trigger the next `tooling-change` plan or before `base`'s next release or
  `governance/pull-request-merge`'s first). dl-020, per tech-spec: spec-004 §9 and spec-002 §3.3,
  the errata of ruling C (the index at format 3, `catalog-index.v2` frozen, written at format 3 once
  it holds a `pack_format` of 3), listed for the approver to name who folds them back or to rule
  that none is needed; spec-001: no erratum (task-122 and task-123 found none; task-122's completion
  of point 2, `formats.bindings`, is spec-004 §3.5's own text). Findings for WingFoil: none new
  beyond F-058. Next: the CI shards' `tooling-change` plan, then `governance/pull-request-merge`'s
  `author`. Next free: plan-107, task-124, bug-019, dl-062, F-059, W-23, spec-005, prel-013.
- 2026-12-11: independent review of the close (dl-017, `0720af82`): approve after amendments; no
  blocker or major; one medium (ruling C's errata recorded only here: now in spec-004's and
  spec-002's Execution Notes, as `repository-practice` rule 8 asks), three minor (rulings A, B and D
  listed per tech-spec; the register's closed row naming ruling A's answer; the close push's CI and
  the run's leaving `workflow status`) and two nits (the task branches; the CI step mirrored in
  `intake.yml`), all applied in the commit that records this note.
- 2026-12-11: the close, completed by its review. dl-020, per tech-spec, the wave's errata and
  rulings: spec-004, the erratum of ruling C (§9 does not list the index; its Execution Notes
  2026-12-11), ruling A (no `extras` in a conditional entry: §4 and spec-001 §6.5 as written),
  ruling B (the catalog's bump by hand: §3.5's "moves to format 3 when it first lists" as written)
  and ruling D (no bindings schema: §9 met without one), A, B and D needing no fold-back; spec-002,
  the erratum of ruling C (§3.3's index format; its Execution Notes 2026-12-11); spec-001, none. The
  approver names who folds the two errata back, or rules that none is needed. The CI step of
  task-123 runs on shard 1 of `ci.yml` and in `intake.yml`'s verify. `workflow status` read against
  `engine-practice` rule 9: plan-106 its standing `tooling-change` row, nothing new; after `active →
  done` its run leaves the list (W-21). The runs of this close's push are left to the next plan
  (dl-038 C3). The branches `task/task-122-formats` and `task/task-123-bindings` are kept, locally
  and on origin, their worktrees removed, their removal not asked.
- 2026-12-11: dl-020: the approver ruled in chat ("Il piano shard") that the CI shards'
  `tooling-change` plan, the next, folds ruling C's two errata back into spec-004 §9 and spec-002
  §3.3 (their Execution Notes 2026-12-11); a row of the register owes it. Rulings A, B and D need no
  fold-back. `active → done`.
