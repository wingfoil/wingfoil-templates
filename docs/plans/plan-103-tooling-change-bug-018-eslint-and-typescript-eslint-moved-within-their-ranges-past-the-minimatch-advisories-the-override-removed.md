---
id: plan-103-tooling-change-bug-018-eslint-and-typescript-eslint-moved-within-their-ranges-past-the-minimatch-advisories-the-override-removed
type: plan
title: "tooling-change: bug-018, eslint and typescript-eslint moved within their ranges past the minimatch advisories, the override removed"
status: active
workflow: "tooling-change"
phase: "deliver"
tags: ["tooling","ci","dependencies"]
---


## Context

bug-018 (`minor`, tooling, `triaged` by the approver at `eef3acfe`): since 2026-12-01 the CI's
whole-tree audit (dl-035) warns on every run of `main`, the conclusion `success`, because the root
`overrides` forces `minimatch` 11.0.3 on the tree, under GHSA-cf2h-pxjq-68xw (high) and two
moderate advisories. plan-102 (`bug-ingest`) named the fix a `tooling-change` plan of its own; asked
by the approver on 2026-12-09, before W17's charter of `pack-governance-pull-request-merge`
(dl-059 E2), and before the CI shards' rebalancing, owed as its own `tooling-change` plan. This is
`engine-practice` rule 9's first `tooling-change` case. `workflow start` leaves `workflow` and
`phase` empty (F-038), so this plan was added with `memory add` and those fields edited by hand
(rule 1), as plan-101's.

**`main`'s CI before this plan** (dl-038 C3): run 48312894994 on `b03168e5` `success`, the audit
warning its only one; the runs of plan-101's close push on `ca9ede97` (48363715336, 48363715404)
are read in this plan's notes.

**The probe** (2026-12-09, a throwaway worktree of `ca9ede97`, npm 11.6.2 on Node.js 22.21.0, its
results only, nothing committed): `eslint` 10.12.0 → 10.16.0 and `typescript-eslint` 8.71.1 → 8.75.0
in `package.json`, the `overrides` block removed, `npm install`: one `minimatch`, 11.0.12, inside
every dependent's range (`eslint` and `@eslint/config-array` 0.23.7 ask `^11.0.5`,
`@typescript-eslint/typescript-estree` 8.75.0 `^11.0.1`); `npm audit` 0 vulnerabilities; `npm run
build`, `npm run lint` and `npm run check:pins` exit 0; `npm audit signatures` 190 verified
signatures, 44 attestations; the root lockfile's `"peer": true` flags kept. Seventeen lockfile
entries move: `eslint`, `@eslint/config-array`, `typescript-eslint` and its ten
`@typescript-eslint/*` packages, `minimatch`, `brace-expansion` 5.0.12 → 5.1.4,
`@isaacs/nonrecursive-glob-match` 1.0.3 → 1.1.0, and `ignore` 7.0.12 → 7.0.17 under
`@typescript-eslint/eslint-plugin`. `@eslint/js` 10.0.1 is the latest and stays. `typescript-eslint`
8.75.0 still accepts `typescript >=4.8.4 <6.1.0` (6.0.3 pinned) and Node.js `>=21.1.0`.

**`repository-practice` rule 3** asks a fix within the dependents' ranges when one exists (bug-003's
and bug-004's precedent): this one is, so no exact override past a range and no ruling against the
register's `minimatch` row are needed; the row is settled by removing the override.

**No wave opens here** (dl-020): no tech-spec is built on.

## Proposed outline (ruled by the approver before `submit`)

1. **The fix:** task-121 (`tooling-delivery`, `pack: ""`), on `task/task-121-…` from `main` in a
   worktree of its own, merged `--no-ff` on the approver's OK: `package.json`'s `eslint` 10.16.0
   and `typescript-eslint` 8.75.0, exact, and its `overrides` block removed; `package-lock.json`
   regenerated with npm 11.6.2 on Node.js 22.21.0 (`/usr/local/bin`, `npm -v` checked first, the
   npm that keeps the `"peer"` flags, plan-092); the moved entries as the probe's seventeen, any
   other move to the approver (dl-019). The matrix lockfiles (`src/matrix/*`) hold no
   `minimatch` and stay unchanged.
2. **The pins named elsewhere,** in the same task: `.wingfoil/dna.yaml`'s and `composition.yaml`'s
   ESLint and typescript-eslint stack versions, and `dna.yaml`'s `version` 12.3 → 12.4
   (doc-versioning). It stays a tooling task, not `governance-evolution`: adr-003 gives the stack
   versions to the task that upgrades a dependency ("updates `dna.yaml` `stacks.technologies`"),
   as task-112's `cf93cb64`; the edit is data, no rule, role or Memory type changes, and
   `composition.yaml` is edited in step (`check:composition` reads them together). adr-004
   (`amendable`): its version table and two sentences naming 8.71.1, the Node.js floor (still
   true: 8.75.0 pulls `eslint-visitor-keys` 5, which asks `^22.13.0`) and the `typescript` peer
   range, amended, with a dated note naming task-121; the rejected `eslint` 9.39.5 alternative
   keeps 8.71.1 as history. `tests/check-pins.test.ts`'s fixtures keep their literal versions:
   they test the rule, not this tree; `check-pins` reads an absent `overrides` as none.
3. **Red and green, as task-091 and task-113:** a dependency-only change with no code, so no new
   test: task-121 records under `tooling-delivery` › `red` that it changes no test, so no tester
   invocation and no red commit; the developer records the commands' output in its notes. The red
   is `npm audit`'s exit 1 and `npm ls minimatch` (11.0.3, "overridden") on the
   branch before the fix; the green is `npm audit` exit 0, `npm ls minimatch` 11.0.12 deduped, and
   `npm audit --omit=dev` still 0.
4. **adr-003's review of the moved packages:** `npm audit signatures` after `npm ci` (counts
   recorded); each moved package's licence read from the lockfile; the publisher and publication
   date of `eslint` 10.16.0, `typescript-eslint` 8.75.0 and `minimatch` 11.0.12 from the registry;
   the lint's own results unchanged (`npm run lint` exit 0 with `--max-warnings 0`, no rule
   disabled or added).
5. **Checks** (dl-039): the branch CI green, its "Audit the whole root tree" step with no warning,
   "Audit the root lockfile" exit 0 and "Audit every matrix release's lockfile" green,
   every job's duration recorded (R3, G12); dl-039's local list on Node.js 22.21.0 from a clean
   worktree after `npm ci` and `npm run build`: `validate:publication`, the golden tree in
   publication mode, `workflow list`; the pre-commit hook passes on every commit (dl-061).
6. **After the merge:** `git merge --no-ff --no-commit`, `npm ci` and `npm run build` in the main
   checkout (the lockfile moved; the hook needs a fresh build), then `git commit`, `workflow list`,
   `lint` and `check:composition`; the approver pushes `main`; `main`'s CI green with no audit
   warning, its run and jobs' durations recorded in bug-018's and this plan's notes.

**bug-018 through its gates** (`memory.yaml`: leaving `triaged`, `planned`, `in-review` and
`resolved` takes the approver's `approve`; `in-progress → in-review` is a `submit`): `triaged →
planned` by the approver at this plan's `submit`; `planned → in-progress` by the
approver when task-121 starts; `in-progress → in-review` by claude's `submit` when task-121 goes
`in-review`; `in-review → resolved` by the approver with task-121's approval; `resolved → closed`
by the approver once `main`'s CI after the merge shows no audit warning.

**`workflow status` and bug-018** (`engine-practice` rule 9): `tooling-change` is hand-run and its
`iterate_over: task` binds no bug, so the engine is expected to keep listing bug-018 as ungated at
its gated states (`planned`, `in-review`, `resolved`), though this plan carries it; read after each
of its moves. If it persists, it is a finding (rule 9): no `W-` or `F-` entry covers a bug carried
by a hand-run plan, and the entry predates this plan, so it is not a transient entry. It stays in
the register's row on bug-018 to the next retrospective, which rules whether it becomes a standing
row (a governance change), unless bug-018 is `closed` first, when it disappears and the row is
settled with this plan's close.

Not in this plan: any other dependency update (`@types/node`, `typescript`, the runtime libraries,
the WingFoil pin); the CI shards' rebalancing; a change to dl-035's or rule 3's text.

## The approver's rulings

Given by the approver on 2026-12-09, in chat: "Fatto, procedi", on the outline as reviewed and
re-reviewed (`193ea1dc`), after moving bug-018 `triaged → planned` (`a00a8157`). Points 1 … 6 stand
as proposed: task-121 moves `eslint` to 10.16.0 and `typescript-eslint` to 8.75.0 and removes the
`minimatch` override, with npm 11.6.2 on Node.js 22.21.0; the pins named in `dna.yaml`,
`composition.yaml` and adr-004 follow; red and green by `npm audit`; adr-003's review; dl-039's
checks; the merge as point 6.

## Steps

On `main` for the plan and the bug, on task-121's branch for the fix. Before every commit,
`repository-practice` rules 2 and 5 (the hook runs `check:texts`); after every commit under
`.wingfoil/`, `docs/memory/` or `docs/plans/`, `engine-practice` rule 9's reads. Files staged by
name.

1. **This plan:** its body committed; its independent review (dl-017), recorded here; the approver
   rules the outline and moves bug-018 `triaged → planned`; this plan `submit` (`draft → active`).
2. **task-121:** added bound to this plan, its body reviewed, `submit` (`draft → pending`),
   `backlog` by the approver; started (bug-018 `planned → in-progress`); red, fix, green, adr-003's
   review; the build's review; the branch CI and dl-039's local list on the frozen tip; `in-review`
   (bug-018 `→ in-review`); the approver's approval, `in-review → approved`, which may rest on SA-1
   (bug-018 `→ resolved`), and the merge OK; merged as outline point 6, the register's `minimatch`
   row moved to the closed section in task-121's merge commit, citing task-121
   (`repository-practice` rule 4); `main`'s CI read; task-121 `done`; bug-018 `→ closed` by the
   approver.
3. **Close:** bug-018's and this plan's notes; the `minimatch` row's settlement confirmed; the row
   on bug-018 listed as ungated settled as above; dl-020 (no tech-spec erratum expected), the
   approver's ruling recorded; the close review; this plan `active → done`.

## Handoff

- **The approver:** the OK on the outline; bug-018's `planned`, `in-progress`, `resolved` and
  `closed` gates; task-121's `backlog`, approval and merge OK; dl-020's ruling; the pushes of
  `main`.
- **claude (facilitator; developer of task-121):** this plan's and task-121's bodies, the build,
  checks and notes; bug-018's `submit` to `in-review`; the reviews by an independent reviewer (a
  subagent with no part in the text). It never runs `memory approve` or `memory reject`: it gives
  the approver the commands, with `cd`, `--reason` and the full id. No pull request.
- **Gates:** the outline's OK and bug-018 `planned` (done, `a00a8157`).
- **Done when:** `npm audit` exits 0 in the root, `main`'s CI green with no audit warning and its
  jobs' durations recorded, bug-018 `closed`, the override's row settled, this plan `done`.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-09: independent review of this plan (dl-017, `3a67e555`): approve after amendments; no
  blocker; one major (`tooling-change` is hand-run and binds no bug, so `workflow status` is
  expected to keep listing bug-018 as ungated: the expected entry and rule 9's two ways out named,
  the register's row settled by that outcome, not by "carrying"), two medium (`dna.yaml`'s
  `version` 12.3 → 12.4 and why the edit stays a tooling task; `tooling-delivery` › `red`'s "changes
  no test" record), four minor (adr-004's third mention of 8.71.1 kept as history, the floor
  sentence still true; the matrix and root lockfile audit steps in the checks; the `minimatch`
  row moved by task-121's merge commit; the gates' wording) and two nits (task-121's `submit`
  before `backlog`; "asked by the approver"). All applied in the commit that records this note.
  The major and a medium change a scope and a rule's handling: a re-review follows
  (`engine-practice` rule 6).
- 2026-12-09: re-review (`engine-practice` rule 6) of `241b2929`: approve after amendments; findings
  2 … 9 fixed; one major in the new paragraph on `workflow status` (the entry is not transient: no
  `W-` or `F-` entry covers a bug carried by a hand-run plan and it predates this plan, so it is a
  finding kept in the register's row to the next retrospective, or settled when bug-018 is
  `closed`; a transient entry would be the plan's own, in its note's commit, not a
  `governance-evolution` change) and one nit (`in-progress` has no gate). Both applied with the
  reviewer's wording in the commit that records this note; no further re-review: the amendment
  takes the reviewer's text and returns to rule 9's default.
- 2026-12-09: `main`'s CI on plan-101's close push (`ca9ede97`): run 48363715336 `success`,
  `validate (22.12.0, 1)` 12 min 38 s, `(22.21.0, 1)` 12 min 21 s, `(22.12.0, 2)` 8 min 11 s,
  `(22.21.0, 2)` 5 min 36 s, none over 25 minutes; its only annotation bug-018's audit warning;
  Pages 48363715404 `success`.
- 2026-12-09: step 1: the approver's OK on the outline and bug-018 `triaged → planned` (`a00a8157`),
  recorded above. `workflow status` read after the move: bug-018 listed as ungated at `planned`, "no
  open workflow carries it", as the outline expected; the finding stays in the register's row on it
  (its Source now names this read), to the next retrospective or bug-018 `closed`.
- 2026-12-10: step 2 delivered: task-121 approved (`6bd98f3a`) and bug-018 resolved (`f05369a7`) by
  the approver, merged with the approver's OK as `41b55c12`, the register's `minimatch` override row
  Closed in the merge. `main`'s CI after the approver's push: run 48496593249 on `41b55c12`
  `success`, `validate (22.12.0, 1)` 14 min 38 s, `(22.21.0, 1)` 11 min 9 s, `(22.12.0, 2)` 5 min 40
  s, `(22.21.0, 2)` 5 min 34 s, none over 25 minutes; "Audit the root lockfile", "Audit the whole
  root tree, warning only (dl-035)" and "Audit every matrix release's lockfile" `success` on both
  shard-1 jobs, no job carries any annotation, so no "advisories in the root tree" warning; "Texts,
  the lines and messages (dl-061) this push adds to main (dl-046)" `success`; Pages 48496593307
  `success`.
- 2026-12-10: step 2 done. task-121 `done` (`e87aca82`), its delivery and `main`'s CI in its notes
  (Steps › 2); bug-018 `closed` by the approver (`372e422e`). `workflow status` after the close:
  bug-018 listed no more, the ungated elements down to dl-007 (known noise); task-121's
  `tooling-delivery.plan` frontier entry joins those of every tooling task (deliver eligible 96), as
  rule 9's `tooling-change` row expects. The read after bug-018's `resolved` (on `main` after the
  merge `41b55c12`) listed it as ungated, as expected; not read after its `in-progress` and
  `in-review` moves: the entry at `planned`, at `resolved` and its disappearance at `closed` are the
  reads recorded.
- 2026-12-10, close (step 3): the `minimatch` override's row settled in the Closed section by
  task-121 (`41b55c12`), as step 2 planned; the row on bug-018 listed as ungated moved to Closed in
  the commit that records this note, settled by bug-018 `closed`, the entry gone when it disappeared
  (plan-103 › outline). The general case stays a finding of rule 9, to the next retrospective: a bug
  at a gated state is listed as ungated while no engine-run workflow carries it, from `triaged` to
  its fix's plan and, under a hand-run plan as `tooling-change`, until `closed` (bug-018 at
  `planned`, above); its own row added to Open in the commit that records this note. Handoff's "done
  when" met: `npm audit` exit 0 in the root, `main`'s CI run 48496593249 green with no audit warning
  and its jobs' durations recorded, bug-018 `closed`, the override's row settled.
- 2026-12-10: dl-020: no wave opened and no tech-spec built on, so no erratum to fold back; the
  approver's ruling that none is needed is asked at this close and recorded when given.
- 2026-12-10: the privacy check (`repository-practice` rule 2) of task-121's branch diff
  (`41b55c12^1..41b55c12^2`, the lockfile aside) and of this plan's commits on `main`
  (`47b8b1ce^..HEAD`), lines and messages: no local or temporary path, no session or transcript, no
  private or coordinating project; the only match is the rule's own wording in task-121's note.
- 2026-12-10: close review (dl-017) of `c6cc89f9`: approve after amendments; no blocker or major;
  one medium (the general case's reasoning wrong: under a hand-run plan a bug stays listed until
  `closed`, so it stays a finding with its own Open row in the register, the reviewer's text), two
  minor (the closed row's Settled by and this note named the trigger's "first branch", where the
  outline settles it by the entry's disappearance; the `workflow status` reads after bug-018's later
  moves unrecorded: the `resolved` read recorded, the `in-progress` and `in-review` ones not run, so
  said) and two nits (the frontier's extent; a rule cited for the notes). All applied in the commit
  that records this note, with the reviewer's text; no re-review (`engine-practice` rule 6): the new
  row takes the reviewer's wording and keeps rule 9's default for a finding. The review checked the
  CI facts with `gh` and confirmed asking dl-020's ruling at the close; `active → done` waits for
  it.
- 2026-12-10: dl-020, the approver's ruling: no erratum to fold back ("Confermo, niente"). Step 3
  done; this plan `active → done` next.
