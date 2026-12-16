---
id: plan-112-tooling-change-bug-019-the-semver-pin-moved-to-7.8.6-past-ghsa-rfgr-cjwv-66j6
type: plan
title: "tooling-change: bug-019, the semver pin moved to 7.8.6 past GHSA-rfgr-cjwv-66j6"
status: active
workflow: "tooling-change"
phase: "deliver"
tags: ["tooling","ci","dependencies"]
---

## Context

bug-019 (`major`, tooling, `triaged` by the approver at `315851c6`): since the publication of
GHSA-rfgr-cjwv-66j6 (2026-12-15, 21:16 UTC; moderate, ReDoS in `semver`'s range parsing,
`>=7.0.0 <7.8.6`), `main`'s CI fails at "Audit the root lockfile" (`npm audit --omit=dev`) on both
shard-1 jobs, because `package.json` pins the runtime dependency `semver` at 7.8.5. plan-111
(`bug-ingest`, done at `d3907b57`) named the fix a `tooling-change` plan of its own; plan-110
(`pack-cycle` › `first-release` of `governance/pull-request-merge`, `draft`) waits for it before its
re-review. `workflow start` leaves `workflow` and `phase` empty (F-038), so this plan was added
with `memory add` and those fields edited by hand (`engine-practice` rule 1), as plan-103's.

**`main`'s CI before this plan** (dl-038 C3): run 49753511182 on `634595ea` `failure`, bug-019's
cause and no other (the shard-2 jobs and Pages `success`). The commits since, plan-110's,
plan-111's and this plan's, are unpushed; their CI is read after the approver's push, expected red
on the same step until this plan's merge.

**The probe** (2026-12-16, a throwaway worktree of `e7730f30`, npm 11.6.2 on Node.js 22.21.0, its
results only, nothing committed): `semver` 7.8.5 → 7.8.6 in `package.json`, `npm install`: the
lockfile's root `dependencies` entry and `node_modules/semver` (version, resolved, integrity) move,
nothing else; `@typescript-eslint/typescript-estree` 8.75.0 (`^7.7.3`) deduplicated on 7.8.6; `npm
audit --omit=dev` and `npm audit` exit 0; `npm run build` and `npm run check:pins` exit 0; `npm
audit signatures` 190 packages verified. 7.8.6 was published on npm on 2026-11-02.

**`repository-practice` rule 3** asks a fix within the dependents' ranges when one exists: 7.8.6
is within `@typescript-eslint/typescript-estree`'s `^7.7.3`; the root's own range is its exact pin
(adr-002, adr-003), which the fix moves (bug-019 › Expected), not an override. Rule 3 names a
lockfile move within the ranges, an exact override, or the approver's ruling: the pin's move
departs from the lockfile-only precedent, so it rests on the approver's ruling, given by the OK on
this outline.

**No wave opens here** (dl-020): no tech-spec is built on.

## Proposed outline (ruled by the approver before `submit`)

1. **The fix:** one tooling task (`tooling-delivery`, `pack: ""`, named by purpose,
   `repository-practice` rule 4), on its own `task/<id>-<slug>` branch from `main` in a worktree of
   its own, merged `--no-ff` on the approver's OK: `package.json`'s `semver` 7.8.6, exact;
   `package-lock.json` regenerated with npm 11.6.2 on Node.js 22.21.0 (`/usr/local/bin`, `npm -v`
   checked first, the npm that keeps the `"peer"` flags, plan-092); the moved entries as the
   probe's, any other move to the approver (dl-019). The matrix lockfiles (`src/matrix/*`) hold no
   `semver` and stay unchanged. `@types/semver` 7.8.0 stays: its latest is read and recorded, and it
   describes the 7.x API `src/` uses.
2. **The pins named elsewhere,** in the same task, as task-121's: `.wingfoil/dna.yaml`'s and
   `composition.yaml`'s `semver` stack version 7.8.5 → 7.8.6, and `dna.yaml`'s `version` 12.4 →
   12.5 (doc-versioning); adr-003 (`amendable`): its table's `semver` row 7.8.5 → 7.8.6 with a
   dated note naming the task and the advisory. The history mentions (task-001, plan-017, F-015)
   stay unchanged. Data only: no rule, role or Memory type changes,
   so a tooling task (adr-003 gives the stack versions to the task that upgrades a dependency).
3. **Red and green, as task-121:** a dependency-only change with no code, so no new test: the task
   records under `tooling-delivery` › `red` that it changes no test, no tester invocation and no
   red commit; the red is `npm audit --omit=dev`'s exit 1 and `npm ls semver` (7.8.5) on the
   branch before the fix, the green `npm audit --omit=dev` and `npm audit` exit 0 and `npm ls
   semver` 7.8.6 deduplicated.
4. **adr-003's review of the moved package:** `npm audit signatures` after `npm ci` (counts
   recorded, signatures and attestations, against plan-103's 190 and 44); `npm run check:pins` exit
   0 (the pin still exact); `semver` 7.8.6's licence from the lockfile, its publisher and
   publication date from the registry, and its changes since 7.8.5 read from its release notes; the
   build and `npm test` green with no change under `src/` or `tests/`.
5. **Checks** (dl-039): the branch CI green, "Audit the root lockfile" exit 0, "Audit the whole root
   tree" with no warning and "Audit every matrix release's lockfile" green, every job's duration
   recorded (plan-107 ruling C: each job under 22 minutes, the shards' step times, summed over both
   Node.js versions, within 20%, one re-run, a persisting miss to the approver; a job over 25
   minutes to the approver, dl-039 R3); dl-039's local list on Node.js 22.21.0 from a clean worktree
   after `npm ci` and `npm run build`: `validate:publication`, the golden tree in publication mode,
   `workflow list`; the pre-commit hook passes on every commit (dl-061).
6. **After the merge:** `git merge --no-ff --no-commit`, `npm ci` and `npm run build` in the main
   checkout (the lockfile moved; the hook needs a fresh build), then `git commit`, `workflow list`,
   `lint` and `check:composition`; the approver pushes `main`; `main`'s CI green with no audit
   failure or warning, its run and jobs' durations recorded in bug-019's and this plan's notes.

**bug-019 through its gates** (`memory.yaml`: leaving `triaged`, `planned`, `in-review` and
`resolved` takes the approver's `approve`; `in-progress → in-review` is a `submit`): `triaged →
planned` by the approver before this plan's `submit`; `planned → in-progress` by the approver when
the task starts; `in-progress → in-review` by claude's `submit` when the task goes `in-review`;
`in-review → resolved` by the approver with the task's approval; `resolved → closed` by the approver
once `main`'s CI after the merge is green.

**`workflow status` and bug-019** (`engine-practice` rule 9): `tooling-change` is hand-run and binds
no bug, so the engine lists bug-019 as ungated at its gated states until `closed`, as it did
bug-018 under plan-103: covered by the register's row on that case ("under a hand-run plan
(`tooling-change`) until `closed`"), not a new finding; read after each of its moves.

Not in this plan: any other dependency update (`@types/semver`, `@types/node`, `typescript`, the
WingFoil pin); a change to the CI's audit steps or to rule 3's text.

## The approver's rulings

Given by the approver on 2026-12-16, in chat: "Fatto, procedi", on the outline as reviewed and
re-reviewed (`43fcde74`), after moving bug-019 `triaged → planned` (`40c1c0df`). Points 1 … 6
stand as proposed: one tooling task moves `semver` to 7.8.6, exact, with npm 11.6.2 on Node.js
22.21.0; the pins named in `dna.yaml` (12.5), `composition.yaml` and adr-003 follow; red and green
by `npm audit`; adr-003's review; dl-039's checks; the merge as point 6. The pin's move past the
lockfile-only precedent is the approver's ruling under `repository-practice` rule 3, recorded in
bug-019's Execution Notes.

## Steps

On `main` for the plan and the bug, on the task's branch for the fix. Before every commit,
`repository-practice` rules 2 and 5 (the hook runs `check:texts`); after every commit under
`.wingfoil/`, `docs/memory/` or `docs/plans/`, `engine-practice` rule 9's reads. Files staged by
name.

1. **This plan:** its body committed; its independent review (dl-017), recorded here; the approver
   rules the outline, the ruling on the pin's move recorded in bug-019's Execution Notes (rule 3),
   and moves bug-019 `triaged → planned`; this plan `submit` (`draft → active`).
2. **The task:** the WIP limits read (`memory.yaml`: 2 `in-progress`, 2 `in-review`); added bound to
   this plan, its number recorded here (task-129 expected, the number plan-110 now leaves to this
   task), its body reviewed, `submit` (`draft → pending`), `backlog` by the approver; started
   (bug-019 `planned → in-progress`); red, fix, green, adr-003's review; the build's review; the
   branch CI and dl-039's local list on the frozen tip; `in-review` (bug-019 `→ in-review`); the
   approver's approval, `in-review → approved`, which may rest on SA-1 (bug-019 `→ resolved`), and
   the merge OK; merged as outline point 6; `main`'s CI read; the task `done`; bug-019 `→ closed` by
   the approver.
3. **Close:** bug-019's and this plan's notes; the privacy check (`repository-practice` rule 2) of
   the task's branch diff (the merge's `^1..^2`, the lockfile aside) and of this plan's commits on
   `main`, lines and messages; the register's ungated-bug row, its Source extended with this plan's
   Execution Notes (the reads at `planned` … `closed`), kept Open to the next retrospective; dl-020
   (no tech-spec erratum expected), the approver's ruling recorded; the close review; this plan
   `active → done`; plan-110 resumes, its pack task's number reread.

## Handoff

- **The approver:** the OK on the outline; bug-019's `planned`, `in-progress`, `resolved` and
  `closed` gates; the task's `backlog`, approval and merge OK; dl-020's ruling; the pushes of
  `main`.
- **claude (facilitator; developer of the task):** this plan's and the task's bodies, the build,
  checks and notes; bug-019's `submit` to `in-review`; the reviews by an independent reviewer (a
  subagent with no part in the text). It never runs `memory approve` or `memory reject`: it gives
  the approver the commands, with `cd`, `--reason` and the full id. No pull request.
- **Gates:** the outline's OK and bug-019 `planned`.
- **Done when:** `npm audit --omit=dev` exits 0 in the root, `main`'s CI green with no audit
  failure or warning and its jobs' durations recorded, bug-019 `closed`, this plan `done`.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-16: added (`8148f4a9`); `workflow` and `phase` set by hand to `tooling-change` and
  `deliver` (F-038, `engine-practice` rule 1).
- 2026-12-16: independent review of the outline (dl-017, `8abdb473`), the probe re-run: approve
  after amendments; no blocker or major, two medium (rule 3's branch named: the pin's move rests
  on the approver's ruling, given by the OK on this outline; the close's privacy check of the
  branch diff, rule 2), four minor (the ungated-bug row's Source extended at the close and kept
  Open; the jobs' limits stated, ruling C's and dl-039 R3's; `check:pins` among the checks; the
  attestations counted against plan-103's) and three nits (bug-019's `planned` before this plan's
  `submit`; the WIP limits read; the history mentions of 7.8.5 unchanged), all applied in the
  commit that records this note, with plan-110's pack task named by purpose, its number taken by
  this plan's task. Medium 1 changes the fix's basis: re-review (`engine-practice` rule 6).
- 2026-12-16: re-review (`engine-practice` rule 6) of `2a47d21c`: approve after amendments; the nine
  findings applied, the rewrap and plan-110's renames read; no blocker, major or medium, two minor
  (ruling C's balance stated as plan-107 rules it; step 2's reference to plan-110's number
  corrected) and one nit (the ruling on the pin's move recorded in bug-019's Execution Notes), all
  applied in the commit that records this note; no further re-review, wording only.
- 2026-12-16: the approver's rulings recorded above; bug-019 `triaged → planned` (`40c1c0df`);
  `draft → active`.
- 2026-12-16: step 2 done: task-129 added (`bb1e6e6b`), body `923b83a3`, review applied `acc8b68a`,
  re-review recorded `ea097b00`, `pending` `7cffb19c`; the approver's `backlog` (`0b13fa46`) and
  bug-019 `in-progress` (`282c8e02`); built on `task/task-129-semver-7.8.6`, the build review
  applied `ea820a30` (frozen), branch CI run 49794358354 `success` (longest job 17 min 35 s, shards
  15.6%), dl-039's local checks exit 0; `in-review` `913fee15` with bug-019 `2ec6f4d3`; the
  approver's `approved` (`fedf9dcc`) and `resolved` (`9b1bcaf0`); merged `ba2ecfc6` on the
  approver's OK, pushed by the approver; `main`'s CI on the merge: run 49822825715, `success`:
  `validate (22.21.0, 2)` 19 min 44 s, `validate (22.12.0, 2)` 16 min 8 s, `validate (22.12.0, 1)`
  11 min 54 s, `validate (22.21.0, 1)` 10 min 1 s, each under 22 minutes; on both shard-1 jobs the
  three audit steps `success`; no annotation on any job. The shards' step times, summed over both
  versions, shard 1 1272 s and shard 2 2101 s, 39.5% of the larger: past plan-107 ruling C's 20%, on
  the same tree whose branch run gave 15.6% (`ea820a30`, the merge's tree differs from `ea820a30`
  only by task-129's checks note (`5a70c63a`) and the submit and approvals' frontmatter); reported
  to the approver.
- 2026-12-16: task-129 `approved → done` (`6c66bd40`); bug-019 `resolved → closed` by the approver
  (`741a2de9`). Ruling C on `main`'s run 49822825715: the first attempt's shards 39.5% apart (shard
  1 1272 s, shard 2 2101 s), past the 20%; one re-run (attempt 2, `success`): `validate (22.12.0,
  2)` 13 min 24 s, `validate (22.21.0, 2)` 12 min 45 s, `validate (22.21.0, 1)` 10 min 32 s,
  `validate (22.12.0, 1)` 9 min 59 s, shard 1 1183 s and shard 2 1522 s, 22.3% apart: a persisting
  miss, every job under 22 minutes, on the tree whose branch run gave 15.6%; to the approver
  (plan-107 ruling C).
- 2026-12-16, close (step 3): the privacy check (`repository-practice` rule 2) of the task's branch
  diff (`ba2ecfc6^1..ba2ecfc6^2`, the lockfile aside) and of this plan's commits on `main`
  (`8148f4a9^..b0c2216c`, first parent), lines and messages: no local path, no session or transcript
  mention, no secret; the only identity is the approver's own `Approver:` trailer that WingFoil
  writes on the approver's commits. `engine-practice` rule 9's reads: bug-019 listed as ungated at
  `triaged` (bug-019 › Execution Notes), the reads at `planned`, `in-progress`, `in-review` and
  `resolved` not recorded; carried by no engine-run workflow under this hand-run plan until
  `closed`; at `closed` (`741a2de9`) `workflow status` lists it no more, the ungated elements back
  to the standing dl-007, and the run's frontier lists task-129's `tooling-delivery.plan` entry as
  every tooling task's since task-077. The register's ungated-bug row: its Source extended with this
  plan's Execution Notes, kept Open to the next retrospective. dl-020: no tech-spec erratum (no spec
  names `semver`'s version). Owed before `active → done`: dl-020's ruling; the approver's ruling on
  ruling C's persisting miss (run 49822825715, 22.3% after the re-run).
- 2026-12-16: the close review (dl-017, `b0c2216c`): approve after amendments; no blocker or major;
  two medium (bug-019's notes carried to `closed` and attempt 2; rule 9's reads cited only as
  recorded, the unrecorded ones named), three minor (the owed rulings listed in the close;
  task-129's `done` cited; the merge's tree against `ea820a30` stated exactly, in the three files)
  and one nit (the commits' range in the privacy check), all applied in the commit that records this
  note; no re-review, records only (`engine-practice` rule 6).
- 2026-12-16: the approver's rulings on the close ("Come raccomandi"): dl-020, no tech-spec erratum;
  ruling C's persisting miss on `main`'s run 49822825715 (39.5%, then 22.3% after the re-run, every
  job under 22 minutes): an Open row in the register, owner claude, trigger the next
  `tooling-change` plan, which rebalances the shards (shard 2 the heavier on every run), recorded in
  the commit that records this note. Step 3 done; this plan `active → done` next; plan-110 resumes.
