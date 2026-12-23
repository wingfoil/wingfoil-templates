---
id: plan-119-tooling-change-bug-020-the-matrix-and-root-lockfiles-move-hono-past-ghsa-fchq-xxfc-3c5m
type: plan
title: "tooling-change: bug-020, the matrix and root lockfiles move hono past GHSA-fchq-xxfc-3c5m"
status: active
workflow: "tooling-change"
phase: "deliver"
tags: ["tooling","ci","dependencies"]
---

## Context

bug-020 (`major`, tooling, `triaged` at `42b23ed4`): since the advisory GHSA-fchq-xxfc-3c5m on
`hono` (`<4.13.26`, low) was published on 2026-12-22, the CI's "Audit every matrix release's
lockfile" step fails on every push, in the lockfiles of WingFoil 0.2.2, 0.3.0, 0.3.1 and 0.3.2; the
root lockfile holds it too, as a development dependency through `wingfoil`, so its whole-tree audit
warns (dl-035 A1). First red run 51340202783, on task-132's branch (plan-117), whose merge waits for
this fix. The approver asked on 2026-12-23 for this plan after plan-118 (`bug-ingest`). Its fix
follows `repository-practice` rule 3's precedent, the lockfiles moved within the ranges, as task-113
(plan-092) moved `cross-spawn` in the same five files.

**`main`'s CI before this plan** (dl-038 C3): run 50830766391 on `5a05c551`, `success`, read in
plan-117; nothing pushed since.

**The probe** (2026-12-23, copies of the five folders' `package.json` and `package-lock.json`, npm
11.6.2 on Node.js 22.21.0): `npm audit fix --package-lock-only` moves `hono` to 4.13.28 and nothing
else, three lines per lockfile, every `package.json` unchanged; `npm audit` then exits 0 in each.
npm 10.9.x also drops `"peer": true` flags (bug-020 › Reproduction).

**No wave opens here** (dl-020): no tech-spec is built on.

## Proposed outline (ruled by the approver before `submit`)

1. **The fix:** one tooling task (`tooling-delivery`, `pack: ""`), on its own `task/<id>-<slug>`
   branch from `main` in a worktree of its own, merged `--no-ff` on the approver's OK: `npm audit
   fix --package-lock-only --ignore-scripts` in the four matrix folders and the root, with npm
   11.6.2 on Node.js 22.21.0 (`npm -v` checked first). The diff is the five `package-lock.json`
   files, three lines each (`version`, `resolved`, `integrity`), `hono` only; anything else it moves
   goes to the approver (dl-019). 4.13.28 is expected: a later 4.x that `audit fix` picks at the
   build is recorded and reviewed under point 4, with no new ruling (as task-113's criterion 2).
   Every `package.json` and the pinned `wingfoil` versions unchanged.
2. **The version:** 4.13.28, the latest 4.x and the one `audit fix` picks, rather than 4.13.26, the
   first fixed: 4.13.27 and 4.13.28 are security releases too (five and three fixes in their release
   notes, their advisories not yet in GitHub's database), so 4.13.26 would likely turn the audit red
   again once they are published. **The risk:** 4.13.28 was published on 2026-12-22, a day before
   this plan, so it has had little use; adr-003 sets no minimum age. Against it: the same trusted
   publisher (GitHub Actions) and release approver as 4.13.16, 4.13.18 and 4.13.26, provenance
   attestations, no dependencies, the same licence and engines.
3. **Red and green, as task-113 and plan-112's point 3:** a lockfile-only change with no code, so no
   new test: `tooling-delivery` › `red` records that it changes no test, with no tester invocation
   and no red commit; the red is `npm audit`'s exit 1 in the five folders on the branch before the
   fix, the green its exit 0.
4. **adr-003's review of the moved package:** `npm audit signatures` in the root after `npm ci` (its
   counts recorded); `npm run check:pins` exit 0; 4.13.28's licence, publisher, provenance,
   publication date, dependencies and engines read from the registry against 4.13.18's and
   4.13.16's, and its changes from the release notes.
5. **Checks** (dl-039), once on the frozen commit after the build review: the branch CI green, its
   three audit steps `success` with no audit warning in the annotations; every job's duration
   recorded, each under 22 minutes, one over 25 to the approver (plan-117 ruling B, dl-039 R3); the
   shards' step times recorded, gating nothing (ruling B). The local list on Node.js 22.21.0 from a
   clean worktree after `npm ci` and `npm run build`: `validate:publication`, the golden tree in
   publication mode, `workflow list`. No full local suite: dl-039 R1 does not ask for it, and the
   branch CI runs it on both Node.js versions; the CI's matrix cache is keyed by the matrix
   lockfiles, so that run installs the moved releases afresh. No clean clone with an empty `.cache`:
   `src/matrix.ts` is unchanged (dl-039 R1).
6. **After the merge:** `git merge --no-ff --no-commit`, `npm ci` and `npm run build` in the main
   checkout (the root lockfile moved; the hook needs a fresh build), then `git commit`, `workflow
   list`, `lint` and `check:composition`; the approver pushes `main`, read on origin with `git
   ls-remote`; `main`'s CI green, its run and every job's duration recorded in bug-020's and this
   plan's notes. Then `main` is merged into task-132's branch, under plan-117.
7. **The tooling loop's limit kept:** `tooling-delivery` 7 has at most 1 tooling task `in-progress`
   and 1 `in-review`, checked by hand; `memory.yaml`'s limits are 2 and 2. task-132 (plan-117) is
   `in-progress`, on its branch only (on `main` it reads `backlog`), its code frozen, waiting only
   for this merge. Claude parks it back to `backlog` on its branch (`memory park`, the type's
   `returns`) before this fix starts, and submits it again (`backlog → in-progress`) after the
   merge: no gate of the approver, two state commits. The alternative, a one-off exception to the
   limit, saves those two commits only.

**bug-020 through its gates** (`memory.yaml`), as bug-019's: `triaged → planned` by the approver
before this plan's `submit`; `planned → in-progress` by the approver when the task starts;
`in-progress → in-review` by claude's `submit` when the task goes `in-review`; `in-review →
resolved` by the approver with the task's approval; `resolved → closed` by the approver once
`main`'s CI after the merge is green. `workflow status` lists it as ungated meanwhile: the
register's row on that case covers it.

Not in this plan: any other dependency update; a change to the CI's audit steps or to their order;
task-132's work itself (only its parking and return, point 7); the register's two rows due at the
next `tooling-change` plan (the shards, the code lines), which plan-117 carries.

## The approver's rulings

Given by the approver on 2026-12-23, in chat: "Come raccomandi", on the outline as reviewed
(`a48c5e34`), with bug-020 moved `triaged → planned` (`4a1a0cd6`). Points 1 … 7 stand as proposed:
`hono` moved to 4.13.28 (or a later 4.x that `audit fix` picks) in the five lockfiles with npm
11.6.2, nothing else; the risk of a version one day old accepted; red and green by `npm audit`;
adr-003's review; dl-039's checks with no local suite; task-132 parked within the tooling loop's
limit.

## Steps

On `main` for the plan and the bug, on the task's branch for the fix. Before every commit,
`repository-practice` rules 2 and 5; after every commit under `.wingfoil/`, `docs/memory/` or
`docs/plans/`, `engine-practice` rule 9's reads. Files staged by name.

1. **This plan:** its body committed; its independent review (dl-017 R1, before its `submit`),
   recorded here; the approver rules the outline and moves bug-020 `triaged → planned`; this plan
   `submit` (`draft → active`).
2. **The task:** the WIP limits read, `memory.yaml`'s and `tooling-delivery`'s (point 7); added, its
   number recorded here, its body reviewed, `submit` (`draft → pending`), `backlog` by the approver;
   task-132 parked (point 7); started; red, fix, green, adr-003's review; the build review; the
   branch CI and dl-039's local list on the frozen commit; `in-review`; the approver's approval,
   which may rest on SA-1, and the merge OK; merged as point 6; `main`'s CI read; task-132 submitted
   again, under plan-117; the task `done`; bug-020 `→ closed` by the approver.
3. **Close:** bug-020's and this plan's notes; the privacy check (`repository-practice` rule 2) of
   the branch's diff and of this plan's commits; the register's ungated-bug row, its Source
   extended; dl-020 (no erratum expected), the approver's ruling recorded; the close review; this
   plan `active → done`.

## Handoff

- **The approver:** the OK on the outline; bug-020's `planned`, `in-progress`, `resolved` and
  `closed` gates; the task's `backlog`, approval and merge OK; dl-020's ruling; the pushes of
  `main`.
- **claude (facilitator; developer of the task):** this plan's and the task's bodies, the build,
  checks and notes; bug-020's `submit` to `in-review`; task-132's parking and return (point 7); the
  reviews by an independent reviewer (a subagent with no part in the text). It never runs `memory
  approve` or `memory reject`: it gives the approver the commands, with `cd`, `--reason` and the
  full id. No pull request.
- **Gates:** the outline's OK, bug-020's `planned`, `in-progress`, `resolved` and `closed`,
  task-133's `backlog`, approval and merge OK, dl-020's ruling and the `hono` 4 row (all done,
  2026-12-23); none open.
- **Done when:** `npm audit` exits 0 in every matrix folder and in the root, `main`'s CI green with
  its jobs' durations recorded, bug-020 `closed`, this plan `done`.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-23: added with `memory add`; `workflow` and `phase` set by hand to `tooling-change` and
  `deliver` (F-038, `engine-practice` rule 1).
- 2026-12-23: independent review of the outline (dl-017, `50ac9027`), the probe re-run: approve
  after amendments; no blocker or major, two medium (the tooling loop's own limit of 1, now point 7
  for the approver's ruling; a later 4.x at the build), three minor (the version's age as a risk;
  why no local suite and no clean clone; the register's two rows) and one nit (point 3's precedent),
  all applied in the commit that records this note. The two medium change an ask and a rule of the
  outline: re-review (`engine-practice` rule 6).
- 2026-12-23: re-review of `ea17befe`: approve after one amendment; the six findings resolved; no
  blocker or major, one medium (point 7 gave the parking of task-132 a gate it does not cost) and
  one nit (the numbered list split), both applied in the commit that records this note. With no gate
  at stake, point 7 now parks task-132 rather than asking for an exception: re-review of that point
  (`engine-practice` rule 6).
- 2026-12-23: re-review of `f731fb37`: approve; no finding but two nits (point 7's parking named in
  "Not in this plan" and in the Handoff), both applied in the commit that records this note. The
  outline is ready for the approver.
- 2026-12-23: step 1 done: the approver's rulings recorded above; bug-020 `triaged → planned`
  (`4a1a0cd6`); `draft → active`.
- 2026-12-23: step 2: task-133 added (`c47dc874`), its body `b1f09c87`, reviewed, its amendments
  applied in the commit that records this note. WIP read: task-132 `in-progress` on its branch, none
  `in-review`; it is parked before task-133 starts (point 7).
- 2026-12-23: step 2: task-133 `backlog` (`79a1ef3e`), task-132 parked (`f532a2e4`), the fix
  `9da6ca20` frozen, its build review approve after amendments to a note; branch CI 51360062969
  `success` and dl-039's local list exit 0; `approved` (`12ca2f48`), merged `06cc17f7`, pushed by
  the approver. `main`'s CI on the merge, run 51363952356, `success`: `validate (22.12.0, 1)` 12 min
  53 s, `validate (22.12.0, 2)` 19 min 43 s, `validate (22.21.0, 1)` 9 min 43 s, `validate (22.21.0,
  2)` 18 min 1 s, each under 22 minutes; the three audit steps `success` on both shard-1 jobs, no
  annotation on any job; Pages 51363952542 `success`; the shards' step times, summed over both
  versions, shard 1 1323 s and shard 2 2225 s, 40.5% of the larger: recorded, gating nothing
  (plan-117 ruling B), the split task-132 changes. task-133 `approved → done`; bug-020 `→ closed`
  waits for the approver.
- 2026-12-23: step 3, the close. bug-020 `→ closed` by the approver (`e1b98b20`). The register's
  ungated-bug row, its Source extended with this plan, kept Open. `workflow status` read against
  `engine-practice` rule 9: plan-010's run and dl-007, its standing entries; plan-117's and this
  plan's open runs, the `tooling-change` row; bug-020 gone at `closed`; its reads at `planned`,
  `in-progress`, `in-review` and `resolved` were not recorded, as bug-019's. The privacy check
  (`repository-practice` rule 2) of the branch's diff (`06cc17f7^1..06cc17f7^2`) and of this plan's
  commits on `main`, lines and messages: no local path, session or private name. dl-020: no
  tech-spec erratum or ruling in this plan (a lockfile-only move of a transitive dependency), for
  the approver's ruling at this close. Stage-close log: gates done, the outline, bug-020's four,
  task-133's `backlog`, approval and merge OK; open, the two rulings of this close.
- 2026-12-23: for the approver's ruling at this close, found by task-133's build review: hono 4
  receives security fixes only, until the end of April 2027, while `@modelcontextprotocol/sdk` asks
  `^4.11.4`; after that date an advisory may have no fix within the ranges, and the matrix audit
  would stay red. Proposed: a register row, owner approver, trigger a `hono` advisory with no fixed
  4.x, or an `@modelcontextprotocol/sdk` release within the pinned WingFoil releases' ranges that
  accepts hono 5, or the end of April 2027, whichever first.
- 2026-12-23: independent review of the close (dl-017, `1b4070bb`): approve after amendments; no
  blocker or major, one medium (the hono row's trigger is an SDK release, the matrix lockfiles
  taking the SDK by range, not a WingFoil one), one minor (the shards' 40.5% on `06cc17f7`: plan-117
  carries it into the register's shards row, which it rewrites at its close) and one nit (the
  privacy check's range on `main`, first parent: `5ad5dd33` … the commit that records this note,
  plan-118's among them), all applied in the commit that records this note. The medium changes an
  ask to the approver: re-review (`engine-practice` rule 6).
- 2026-12-23: re-review of `bc0fdd5e`: approve, no open finding. The approver's rulings at the
  close, in chat ("Come raccomandi"): dl-020, nothing to fold back into a tech-spec; the `hono` 4
  row added to the register as proposed, in the commit that records this note. Nothing pushed since
  `06cc17f7`: the ref of this plan's last push and its CI are read by plan-117 (dl-038 C3), whose
  task-132 is merged on `main` at `3b0952ef`. The task's branch and worktree are removed on the
  approver's OK, with task-132's. `active → done`.
