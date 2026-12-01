---
id: plan-092-tooling-change-bug-017-the-matrix-and-root-lockfiles-move-cross-spawn-past-ghsa-ghv9-86vm-4v8m
type: plan
title: "tooling-change: bug-017, the matrix and root lockfiles move cross-spawn past GHSA-ghv9-86vm-4v8m"
status: active
workflow: "tooling-change"
phase: "deliver"
tags: ["tooling","ci","dependencies"]
---

## Context

bug-017 (`major` proposed, tooling): since the advisory GHSA-ghv9-86vm-4v8m on `cross-spawn`
(7.0.0 … 7.0.6, critical) was published on 2026-12-01, the CI's "Audit every matrix release's
lockfile" step fails on every push, `main` included (first red run 46605455571 on `28bddaf6`, both
shard-1 jobs), in the lockfiles of WingFoil 0.2.2, 0.3.0, 0.3.1 and 0.3.2; the root lockfile holds
it too, through `eslint` and `wingfoil@0.2.2`, development dependencies, so its whole-tree audit
warns (dl-035 A1). No change merges with a green CI until the matrix lockfiles are fixed: plan-091's
task-112 (the WingFoil pin raised to 0.3.2) waits for it. The approver chose on 2026-12-01 a
`tooling-change` with one task, as bug-016 was fixed by task-091 (plan-072).

**`main`'s CI before this plan** (dl-038 C3): run 46605455571 on `28bddaf6`, `failure` in the
matrix audit step only, bug-017's subject; Pages 46605455353 `success` (plan-091's notes). The
latest run of `main`, 46608754188 on `907370f7` (task-112's body and plan-091's note), is expected
red on the same step; its conclusion is recorded in the Execution Notes.

## Proposed outline (ruled by the approver before `submit`)

1. **The fix:** task-113 (`tooling-delivery` 5, `pack: ""`): `npm audit fix --package-lock-only` in
   `src/matrix/wingfoil-0.2.2`, `-0.3.0`, `-0.3.1`, `-0.3.2` and in the root, with npm 11.6.2 on
   Node.js 22.21.0 (`/usr/local/bin`, `npm -v` checked first; npm 10.9.x, Node.js 22's own, and
   npm 11.19.1 both drop nine `"peer": true` flags from the root lockfile); the diff is the five
   `package-lock.json` files, three lines each (`version`, `resolved`, `integrity`), moving
   `cross-spawn` to 7.1.2 and nothing else (anything else `audit
   fix` moves goes to the approver, dl-019); every `package.json`, the pinned `wingfoil` versions,
   `.wingfoil/dna.yaml` and the root `overrides` unchanged. Built on `task/task-113-…` from `main`
   in a worktree of its own, merged `--no-ff` on the approver's OK.
2. **Red and green, as task-091:** a lockfile-only change, with no code and no test (a test of a
   transitive version would duplicate `npm audit`, which needs the network, and go stale): the red
   is `npm audit`'s exit 1 in the four matrix folders and the root, on the branch before the fix,
   its summary line per folder recorded with the CI's first red run; the green is its exit 0 there.
3. **adr-003's review of the moved package:** `npm audit signatures` in the root after `npm ci`
   (its count recorded); 7.1.2's licence read from the lockfile, its publisher and publication date
   from the registry.
4. **Checks** (dl-039): the branch CI green, every job's duration recorded (R3, G12); the CI's
   matrix cache is keyed by the matrix lockfiles, so the branch run installs the moved releases
   afresh; dl-039's local list on Node.js 22.21.0 from a clean worktree, after `npm ci` and `npm
   run build`: `validate:publication`, the golden tree in publication mode, `workflow list`.
5. **After the merge:** before the push, `npm ci` in the main checkout (the root lockfile moved),
   then `workflow list` and `lint`; the approver pushes `main`; `main`'s CI green, its run id and
   every job's duration recorded in bug-017's and this plan's notes (dl-039 R3); plan-091 resumes
   with task-112, its Context amended (the advisory fixed by task-113, `main`'s head) before its
   `backlog` gate, its branch starting from that `main`.

Not in this plan: any other dependency update; the WingFoil pin (task-112); a change to dl-035's
rule. The rows of `docs/owed-items.md` due at "the next dependency update" (`check:pins` and
`overrides`, the `minimatch` override) stay with task-112: a lockfile-only move of a transitive
dependency, with no `package.json` change, is not that trigger, as plan-072 ruled (for the approver
at the outline's OK). `intake.yml` audits the matrix lockfiles only in its `verify` job (a release
missing from `compat.yaml`, or a rehearsal); its scheduled runs today are detect-only and pass.
Until task-113 merges, such a run's `audit-pins` fails on this advisory and its report is guided;
recorded in this plan's notes if it happens.

## The approver's rulings

Given by the approver on 2026-12-01, in chat: "Fatto, procedi", on the outline as reviewed
(`eee58d9f`), after approving bug-017 as `major` (`a31dfbba`, its `--reason` citing dl-035 A2).
Points 1 … 5 stand as recommended: task-113 moves `cross-spawn` to 7.1.2 in the five lockfiles,
with npm 11.6.2 on Node.js 22.21.0, nothing else moved; red and green by `npm audit`; adr-003's
review; dl-039's checks; after the merge, the checks on `main` before the push, then task-112. The
rows due at "the next dependency update" stay with task-112, as plan-072 ruled.

## Steps

1. **This plan and bug-017:** independent reviews (dl-017), recorded in each element; bug-017
   `submit` (`draft → pending`); the approver approves bug-017 (its severity, `bug-ingest` ›
   triage) and gives the OK on the outline; this plan `submit` (`draft → active`).
2. **task-113** (`tooling-delivery` 5): its body reviewed, `pending → backlog` by the approver, on
   its branch; design, build, build review, checks, `in-review`, the approver's approval and merge
   OK; merged `--no-ff`, `main`'s CI read.
3. **Close:** bug-017's notes (the fix commit, the branch and `main` runs; bug-017 stays
   `approved`); dl-020: the errata and rulings per tech-spec listed (none expected), the
   approver's ruling recorded; this plan `active → done`.

## Handoff

- **The approver:** bug-017's triage (its severity); the OK on the outline; task-113's `backlog`,
  approval and merge OK; the pushes of `main`.
- **claude (facilitator; developer of task-113):** the task's body, design, build, checks and
  notes; bug-017's `submit`; the reviews by an independent reviewer (a subagent with no part in the
  text). It never runs `memory approve` or `memory
  reject`: it gives the approver the commands, with `cd`, `--reason` and the full id. No pull
  request; files staged by name.
- **Done when:** `npm audit` exits 0 in every matrix folder and in the root, `main`'s CI green with
  its jobs' durations recorded, bug-017's notes name the fix.

## Execution Notes
- 2026-12-01: independent review of this plan and bug-017 (dl-017, `a93560ec`): plan-092 approve
  after amendments, no blocker, one major (the npm that keeps the root's `"peer"` flags is 11.6.2
  installed beside Node.js 22.21.0, not Node.js 22's own 10.9.x), five minor (`intake.yml`'s audit
  only in `verify`; `main`'s latest run 46608754188 on `907370f7`; bug-017's `submit` in Step 1;
  task-112's Context amended before its gate; the severity's reasoning, on bug-017) and three nits
  (dl-035 A1, not R1; the Handoff's subject; 7.1.2's publisher and date); all applied in the
  commit that records this note. No re-review: the amendments correct facts and wording, with no
  change of scope or decision.
- 2026-12-01: `main`'s run 46608754188 on `907370f7` read: `failure`, in "Audit every matrix
  release's lockfile" only, bug-017's subject, as expected; Pages 46608754045 `success`.
- 2026-12-01: Steps 2, task-113: body reviewed (approve after amendments, wording only), `pending →
  backlog` by the approver (`90c37879`); red, fix (`19acb230`), green and adr-003's review in its
  notes; build review approve (one nit, applied); branch CI 46616141129 `success` and dl-039's local
  list on the frozen `4ec7d637`; `in-review → approved` by the approver (`e73edc5b`); merged
  `--no-ff` at `5336d433` on the approver's OK, `npm ci`, `workflow list` and `lint` on `main`
  before the push; `main` pushed by the approver; its CI 46619989992 `success`, `validate (22.12.0,
  1)` 11 min 26 s, `(22.12.0, 2)` 5 min 37 s, `(22.21.0, 1)` 18 min 36 s, `(22.21.0, 2)` 5 min 28 s,
  none over 25 minutes; Pages 46619990059 `success`. task-113 `approved → done`.
- 2026-12-01: the close (Steps 3). bug-017's notes name the fix (`19acb230`, merged at `5336d433`)
  and the branch and `main` runs; bug-017 stays `approved`. dl-020: no tech-spec erratum or ruling
  in this plan (a lockfile-only move of a transitive dependency; no architecture changed), recorded
  for the approver's ruling at this close. The register (`docs/owed-items.md`): no row added or
  settled; the rows due at "the next dependency update" stay with task-112, as ruled. task-113's
  branch removed locally and on origin, its worktree removed. `intake.yml` ran no `verify` job
  meanwhile. Next: plan-091 resumes with task-112, its Context amended before its `backlog` gate.
  Next free: plan-093, task-114, bug-018, dl-055, prel-013, F-053, spec-004.
- 2026-12-01: independent review of the close (dl-017, `f1e4b633`): approve after amendments; no
  blocker or major; one minor (dl-020's ruling to be the approver's, recorded in its own note before
  `active → done`, as plan-072's) and three nits, all applied in the commit that records this note:
  the branch tip `e73edc5b` (documentation only after the frozen `4ec7d637`) also ran 46618529884
  `success`, the superseded 46618341829 on `a31e923a` `cancelled`; `main`'s later runs 46613246823
  (`e168b62a`), 46615059121 (`fe74d450`) and 46618468537 (`12136b9c`) red on the matrix audit step
  only, bug-017's subject, as expected; the run of this close's push is left to the next plan
  (dl-038 C3), read in plan-091 before task-112's `backlog` gate.
- 2026-12-01: dl-020: the approver confirmed in chat ("Confermo, niente") that this plan has nothing
  to fold back into a tech-spec. `active → done`.
