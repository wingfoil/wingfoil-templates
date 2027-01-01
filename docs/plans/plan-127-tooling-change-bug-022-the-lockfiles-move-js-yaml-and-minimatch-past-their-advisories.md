---
id: plan-127-tooling-change-bug-022-the-lockfiles-move-js-yaml-and-minimatch-past-their-advisories
type: plan
title: "tooling-change: bug-022, the lockfiles move js-yaml and minimatch past their advisories"
status: active
workflow: "tooling-change"
phase: "deliver"
tags: ["tooling","ci","dependencies"]
---

## Context

bug-022 (tooling, `major` proposed, its triage under plan-126): since the advisory
GHSA-2xrw-5p2q-h55j on `js-yaml` (`<4.3.3`, high) was published on 2026-12-30, the CI's "Audit every
matrix release's lockfile" step fails on every push, in the lockfiles of WingFoil 0.2.2, 0.3.0,
0.3.1 and 0.3.2; the root lockfile holds it too, as a development dependency through `wingfoil`, and
three moderate advisories on `minimatch`, through `eslint` and `typescript-eslint`, so its
whole-tree audit warns (dl-035 A1). First red run 52941928981, on task-136's branch (plan-125),
whose merge waits for this fix. Its fix follows `repository-practice` rule 3's precedent, the
lockfiles moved within the ranges, as task-133 (plan-119) moved `hono` in the same five files.

**`main`'s CI before this plan** (dl-038 C3): run 52530981542 on `b0bb986f`, `success`, read in
plan-125; nothing pushed since.

**The probe** (2026-12-31, copies of the five folders' `package.json` and `package-lock.json`, npm
11.6.2 on Node.js 22.21.0): `npm audit fix --package-lock-only --ignore-scripts` leaves every
`package.json` unchanged, `npm audit` then exits 0 in each, and it moves:

| Lockfile | Moved |
|---|---|
| the four matrix ones | `js-yaml` 4.3.2 to 4.3.3, three lines each, nothing else |
| the root's | the same; `minimatch` 11.0.12 to 11.0.31 (its two dependency ranges too), `brace-expansion` 5.1.4 to 5.1.6, `@isaacs/nonrecursive-glob-match` 1.1.0 to 1.1.14 |

**No wave opens here** (dl-020): no tech-spec is built on.

## Proposed outline (ruled by the approver before `submit`)

1. **The fix:** one tooling task (`tooling-delivery`, `pack: ""`), on its own `task/<id>-<slug>`
   branch from `main` in a worktree of its own, merged `--no-ff` on the approver's OK: the probe's
   command in the four matrix folders and the root, with npm 11.6.2 on Node.js 22.21.0 (`npm -v`
   checked first: npm 10.9.x also drops `"peer": true` flags, bug-020 › Reproduction). The diff is
   the five `package-lock.json` files and the four packages of the table, nothing else; anything
   else it moves goes to the approver (dl-019). A later version of one of the four, within its
   dependents' ranges, that `audit fix` picks at the build is recorded and reviewed under point 4,
   with no new ruling. Every `package.json` and the pinned `wingfoil` versions unchanged.
2. **The versions:** `js-yaml` 4.3.3, the first fixed and the last of its line 4. For `minimatch`,
   11.0.31, the one `audit fix` picks, not 11.0.25, the first out of the three advisories: it is
   only four days older, npm resolves its matcher dependency to the same 1.1.14, and `audit fix`
   does not pick it, so it would take a temporary edit of `package.json`. The six releases since are
   mostly matching fixes. **The risk:** 11.0.31 was published on 2026-12-29 and its matcher
   dependency on 2026-12-28, so they have had little use; adr-003 sets no minimum age. Against it:
   they run only in the lint, on this repository's own files, from trusted publishers with
   provenance attestations. `js-yaml` 4.3.3 has none: published on 2026-12-06 by the same
   maintainer's account as 4.3.2, with the same licence and dependency. The alternative is `js-yaml`
   alone in the root (`npm update js-yaml --package-lock-only`): the CI is green with it, and warns.
   Its cost: bug-022's Expected, point 5's "no audit warning" and this plan's "Done when" ask a
   clean audit of the whole root tree, so the approver would also rule that the three are narrowed
   to `js-yaml`, with `minimatch` in a `minor` bug of its own, fixed by a later plan.
3. **Red and green, as task-133:** a lockfile-only change with no code, so no new test:
   `tooling-delivery` › `red` records that it changes no test, with no tester invocation and no red
   commit; the red is `npm audit`'s exit 1 in the five folders on the branch before the fix, the
   green its exit 0.
4. **adr-003's review of the moved packages:** `npm audit signatures` in the root after `npm ci`
   (its counts recorded); `npm run check:pins` and `npm run lint` exit 0; each package's licence,
   publisher, provenance, publication date, dependencies and engines read from the registry against
   the version it replaces, and its changes from the release notes or the repository.
5. **Checks** (dl-039), once on the frozen commit after the build review: the branch CI green, its
   three audit steps `success` with no audit warning in the annotations; every job's duration
   recorded, each under 22 minutes, one over 25 to the approver (dl-039 R3). The local list on
   Node.js 22.21.0 from a clean worktree after `npm ci` and `npm run build`: `validate:publication`,
   the golden tree in publication mode, `workflow list`. No full local suite: dl-039 R1 does not ask
   for it, and the branch CI runs it on both Node.js versions; the CI's matrix cache is keyed by the
   matrix lockfiles, so that run installs the moved releases afresh.
6. **After the merge:** `git merge --no-ff --no-commit`, `npm ci` and `npm run build` in the main
   checkout (the root lockfile moved; the hook needs a fresh build), then `git commit`, `workflow
   list`, `lint` and `check:composition`; the approver pushes `main`, read on origin with `git
   ls-remote`; `main`'s CI green, its run and every job's duration recorded in bug-022's and this
   plan's notes, and in this plan's the two shards' times, judged with the nine runs before
   (`repository-practice` rule 3); a job over 22 minutes there adds its register row. Then `main` is
   merged into task-136's branch, under plan-125, with `npm ci` and `npm run build` in its worktree,
   and its CI gives the first whole measure of the shard-1 jobs with that pack's tests (task-136's
   criterion 12).
7. **The register's row due at the next `tooling-change` plan** (the command that computes the
   shards' balance, dl-065 R3) stays Open, its trigger unchanged, for the plan after this one: this
   one unblocks every merge, and that command is a change of its own.

**bug-022 through its gates** (`memory.yaml`), as bug-020's: `triaged → planned` by the approver
before this plan's `submit`; `planned → in-progress` by the approver when the task starts;
`in-progress → in-review` by claude's `submit` when the task goes `in-review`; `in-review →
resolved` by the approver with the task's approval; `resolved → closed` by the approver once
`main`'s CI after the merge is green. `workflow status` lists it as ungated meanwhile: the
register's row on that case covers it. The WIP limits hold with task-136 `in-progress` on its
branch: it is a pack task, outside `tooling-delivery`'s limit of 1, and the two make `memory.yaml`'s
2. Nothing is parked.

Not in this plan: any other dependency update; a change to the CI's audit steps, their order or its
shards; task-136's work.

## The approver's rulings

Given by the approver on 2026-12-31, in chat: "Come raccomandi", on the outline as reviewed
(`a1469786`), with bug-022 moved `triaged → planned` (`314c0599`). Points 1 … 7 stand as proposed:
`js-yaml` to 4.3.3 in the five lockfiles, and in the root `minimatch` to 11.0.31 with its two
dependencies, by `npm audit fix` with npm 11.6.2, nothing else; the risk of versions two and three
days old accepted; red and green by `npm audit`; adr-003's review; dl-039's checks with no local
suite; the register's row on the shards' command left to the next `tooling-change` plan.

## Steps

On `main` for the plan and the bug, on the task's branch for the fix. Before every commit,
`repository-practice` rules 2 and 5; after every commit under `.wingfoil/`, `docs/memory/` or
`docs/plans/`, `engine-practice` rule 9's reads. Files staged by name.

1. **This plan:** its body committed; its independent review (dl-017 R1, before its `submit`),
   recorded here; the approver rules the outline and moves bug-022 `triaged → planned`; this plan
   `submit` (`draft → active`).
2. **The task:** the WIP limits read, `memory.yaml`'s and `tooling-delivery`'s; added, its number
   recorded here, its body reviewed, `submit` (`draft → pending`), `backlog` by the approver;
   started; red, fix, green, adr-003's review; the build review; the branch CI and dl-039's local
   list on the frozen commit; `in-review`; the approver's approval, which may rest on SA-1, and the
   merge OK; merged as point 6; `main`'s CI read; the task `done`; bug-022 `→ closed` by the
   approver.
3. **Close:** bug-022's and this plan's notes; the privacy check (`repository-practice` rule 2) of
   the branch's diff and of this plan's commits; the register's ungated-bug row, its Source
   extended; dl-020 (no erratum expected), the approver's ruling recorded; the close review; this
   plan `active → done`.

## Handoff

- **The approver:** the OK on the outline; bug-022's `planned`, `in-progress`, `resolved` and
  `closed` gates; the task's `backlog`, approval and merge OK; dl-020's ruling; the push of `main`.
- **claude (facilitator; developer of the task):** this plan's and the task's bodies, the build,
  checks and notes; bug-022's `submit` to `in-review`; the reviews by an independent reviewer (a
  subagent with no part in the text). It never runs `memory approve` or `memory reject`: it gives
  the approver the commands, with `cd`, `--reason` and the full id. No pull request.
- **Gates:** the outline's OK, bug-022's `planned`, `in-progress`, `resolved` and `closed`,
  task-137's `backlog`, approval and merge OK, dl-020's ruling and the `minimatch` row (done,
  2026-12-31 and 2027-01-01).
- **Done when:** `npm audit` exits 0 in every matrix folder and in the root, `main`'s CI green with
  its jobs' durations recorded, bug-022 `closed`, this plan `done`.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-31: added with `memory add`; `workflow` and `phase` set by hand to `tooling-change` and
  `deliver` (F-038, `engine-practice` rule 1).
- 2026-12-31: independent review of the outline (dl-017, `18ac1b0f`), the probe re-run: approve
  after amendments; no blocker or major, two medium (what point 2's alternative costs; the shards'
  times of `main`'s run), four minor (11.0.25's reasons, `js-yaml`'s publisher, the WIP limits,
  task-136's worktree), all applied in the commit that records this note. The two medium change an
  ask and a check: re-review of points 2, 5 and 6 (`engine-practice` rule 6).
- 2026-12-31: re-review of `03429464`: approve; one nit (point 5 named in the alternative's cost),
  applied in the commit that records this note. The outline is ready for the approver.
- 2026-12-31: step 1 done: the approver's rulings recorded above; bug-022 `triaged → planned`
  (`314c0599`); `draft → active`.
- 2026-12-31: step 2: task-137 added (`8669cf30`), before the commit of the rulings (`9c594744`) and
  this plan's `submit` (`6fc27859`): the hook had refused the commit of the rulings for a line over
  100 characters. Nothing else changed by it.
- 2027-01-01: step 2: task-137 `backlog` (`d2d7c33c`) with bug-022 `in-progress` (`8042655d`); the
  fix `0ee85047` frozen, its build review approve after amendments to a note; branch CI 52965290380
  `success` and dl-039's local list exit 0; `approved` (`5e562586`), bug-022 `resolved`
  (`5a747ea3`); merged `bff72b41`, pushed by the approver. `main`'s CI on the merge, run
  53117458850, `success`: `validate (22.12.0, 1)` 20 min 27 s, `validate (22.12.0, 2)` 11 min 32 s,
  `validate (22.21.0, 1)` 17 min 35 s, `validate (22.21.0, 2)` 12 min 19 s, each under 22 minutes;
  the three audit steps `success` on both shard-1 jobs, no annotation on any job; Pages 53117458875
  `success`. The shards' times (`repository-practice` rule 3): 2243 s and 1401 s, 37.5% apart, which
  gates nothing; the last ten runs' sums 17524 s and 16388 s, 6.5% apart, within 20%. task-137
  `approved → done`; bug-022 `→ closed` waits for the approver. The task's `submit` (`5ddcafef`)
  carried its delivery note, the notes' commit refused by the hook for a line over 100 characters.
- 2027-01-01: step 3, the close. bug-022 `→ closed` by the approver (`a0c6eeaa`). The register's
  ungated-bug row, its Source extended with this plan, kept Open. `workflow status` read against
  `engine-practice` rule 9: plan-010's run and dl-007, its standing entries; this plan's and
  plan-128's open runs, the `tooling-change` row; bug-022, listed as ungated at `planned` and at
  `resolved`, gone at `closed`, its reads at `in-progress` and `in-review` not recorded. The privacy
  check (`repository-practice` rule 2) of the branch's diff (`bff72b41^1..bff72b41^2`) and of this
  plan's commits on `main`, lines and messages: no local path, session or private name. dl-020: no
  tech-spec erratum or ruling in this plan (a lockfile-only move of transitive dependencies), for
  the approver's ruling at this close. The branch and the worktree of task-137 removed, local and
  remote, after the merge. The register's row on the shards' command stays Open, as the outline
  says: plan-128's ruling D gives it its next trigger. Stage-close log: gates done, the outline,
  bug-022's four, task-137's `backlog`, approval and merge OK; open, the two rulings of this close.
- 2027-01-01: for the approver's ruling at this close, found by task-137's build review:
  `minimatch` 11.0.31 runs as a bundle holding its own copies of `brace-expansion`,
  `@isaacs/nonrecursive-glob-match` and `balanced-match`, which `npm audit` does not check.
  Development only, through ESLint. Proposed: a register row, owner claude, trigger an advisory on
  one of the three packages: read which version the installed `minimatch` bundles, and move
  `minimatch`, not the package alone.
- 2027-01-01: independent review of the close (dl-017, `c20f85b9`): approve after amendments; one
  minor (the gates' two dates), applied in the commit that records this note. No re-review: a fact
  (`engine-practice` rule 6). Next: the approver's two rulings.
- 2027-01-01: the approver's rulings at the close, in chat ("Come raccomandi"): dl-020, nothing to
  fold back into a tech-spec; the `minimatch` row added to the register as proposed, in the commit
  that records this note. The commits on `main` since `bff72b41` are not pushed: their push and its
  CI are read by plan-128 (dl-038 C3). `active → done`.
