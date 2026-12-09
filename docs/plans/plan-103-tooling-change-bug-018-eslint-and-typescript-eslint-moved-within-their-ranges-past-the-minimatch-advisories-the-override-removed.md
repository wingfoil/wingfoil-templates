---
id: plan-103-tooling-change-bug-018-eslint-and-typescript-eslint-moved-within-their-ranges-past-the-minimatch-advisories-the-override-removed
type: plan
title: "tooling-change: bug-018, eslint and typescript-eslint moved within their ranges past the minimatch advisories, the override removed"
status: draft
workflow: "tooling-change"
phase: "deliver"
tags: ["tooling","ci","dependencies"]
---


## Context

bug-018 (`minor`, tooling, `triaged` by the approver at `eef3acfe`): since 2026-12-01 the CI's
whole-tree audit (dl-035) warns on every run of `main`, the conclusion `success`, because the root
`overrides` forces `minimatch` 11.0.3 on the tree, under GHSA-cf2h-pxjq-68xw (high) and two
moderate advisories. plan-102 (`bug-ingest`) named the fix a `tooling-change` plan of its own; the
approver ordered it on 2026-12-09, before W17's charter of `pack-governance-pull-request-merge`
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
   ESLint and typescript-eslint stack versions (adr-003: an upgrade updates the stack, as
   task-112's `cf93cb64`; `check:composition` reads them together); adr-004's version table and
   its two sentences naming 8.71.1 (the Node.js floor; the `typescript` peer range) amended, with a
   dated note naming task-121 (adr-004 is `amendable`). `tests/check-pins.test.ts`'s fixtures keep
   their literal versions: they test the rule, not this tree.
3. **Red and green, as task-091 and task-113:** a dependency-only change with no code, so no new
   test: the red is `npm audit`'s exit 1 and `npm ls minimatch` (11.0.3, "overridden") on the
   branch before the fix; the green is `npm audit` exit 0, `npm ls minimatch` 11.0.12 deduped, and
   `npm audit --omit=dev` still 0.
4. **adr-003's review of the moved packages:** `npm audit signatures` after `npm ci` (counts
   recorded); each moved package's licence read from the lockfile; the publisher and publication
   date of `eslint` 10.16.0, `typescript-eslint` 8.75.0 and `minimatch` 11.0.12 from the registry;
   the lint's own results unchanged (`npm run lint` exit 0 with `--max-warnings 0`, no rule
   disabled or added).
5. **Checks** (dl-039): the branch CI green, its "Audit the whole root tree" step with no warning,
   every job's duration recorded (R3, G12); dl-039's local list on Node.js 22.21.0 from a clean
   worktree after `npm ci` and `npm run build`: `validate:publication`, the golden tree in
   publication mode, `workflow list`; the pre-commit hook passes on every commit (dl-061).
6. **After the merge:** `git merge --no-ff --no-commit`, `npm ci` and `npm run build` in the main
   checkout (the lockfile moved; the hook needs a fresh build), then `git commit`, `workflow list`,
   `lint` and `check:composition`; the approver pushes `main`; `main`'s CI green with no audit
   warning, its run and jobs' durations recorded in bug-018's and this plan's notes.

**bug-018 through its gates** (`memory.yaml`: `triaged`, `planned`, `in-review` and `resolved` are
the approver's): `triaged → planned` by the approver at this plan's `submit`, this plan carrying it
(it settles the register's row on bug-018 listed as ungated); `planned → in-progress` by the
approver when task-121 starts; `in-progress → in-review` by claude's `submit` when task-121 goes
`in-review`; `in-review → resolved` by the approver with task-121's approval; `resolved → closed`
by the approver once `main`'s CI after the merge shows no audit warning.

Not in this plan: any other dependency update (`@types/node`, `typescript`, the runtime libraries,
the WingFoil pin); the CI shards' rebalancing; a change to dl-035's or rule 3's text.

## Steps

On `main` for the plan and the bug, on task-121's branch for the fix. Before every commit,
`repository-practice` rules 2 and 5 (the hook runs `check:texts`); after every commit under
`.wingfoil/`, `docs/memory/` or `docs/plans/`, `engine-practice` rule 9's reads. Files staged by
name.

1. **This plan:** its body committed; its independent review (dl-017), recorded here; the approver
   rules the outline and moves bug-018 `triaged → planned`; this plan `submit` (`draft → active`).
2. **task-121:** added bound to this plan, its body reviewed, `backlog` by the approver; started
   (bug-018 `planned → in-progress`); red, fix, green, adr-003's review; the build's review; the
   branch CI and dl-039's local list on the frozen tip; `in-review` (bug-018 `→ in-review`); the
   approver's approval (bug-018 `→ resolved`) and merge OK; merged as outline point 6; `main`'s CI
   read; task-121 `done`; bug-018 `→ closed` by the approver.
3. **Close:** bug-018's and this plan's notes; the register's `minimatch` row and its row on
   bug-018 settled; dl-020 (no tech-spec erratum expected), the approver's ruling recorded; the
   close review; this plan `active → done`.

## Handoff

- **The approver:** the OK on the outline; bug-018's `planned`, `in-progress`, `resolved` and
  `closed` gates; task-121's `backlog`, approval and merge OK; dl-020's ruling; the pushes of
  `main`.
- **claude (facilitator; developer of task-121):** this plan's and task-121's bodies, the build,
  checks and notes; bug-018's `submit` to `in-review`; the reviews by an independent reviewer (a
  subagent with no part in the text). It never runs `memory approve` or `memory reject`: it gives
  the approver the commands, with `cd`, `--reason` and the full id. No pull request.
- **Gates:** the outline's OK and bug-018 `planned` (open).
- **Done when:** `npm audit` exits 0 in the root, `main`'s CI green with no audit warning and its
  jobs' durations recorded, bug-018 `closed`, the override's row settled, this plan `done`.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
