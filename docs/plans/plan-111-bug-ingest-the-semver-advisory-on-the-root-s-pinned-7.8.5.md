---
id: plan-111-bug-ingest-the-semver-advisory-on-the-root-s-pinned-7.8.5
type: plan
title: "bug-ingest: the semver advisory on the root's pinned 7.8.5"
status: active
workflow: "bug-ingest"
phase: "capture"
tags: ["bug","tooling","dependencies"]
---

## Context

`main`'s CI on plan-108's close (`634595ea`, run 49753511182, pushed by the approver on 2026-12-16)
is `failure`: both shard-1 jobs fail at `npm audit --omit=dev`, the step that audits the root's
runtime dependencies, on a moderate advisory on `semver`; read by plan-110's first step and reported
to the approver. `repository-practice` rule 3: a red conclusion is reported when found, and the
response follows bug-003's and bug-004's precedent for its route (a `major` bug, fixed by a tooling
task); its fix departs from theirs, which moved the lockfile within the ranges: here it moves a
direct dependency's exact pin, and the lockfile with it, to a fixed version within every other
dependent's range. The approver asked on 2026-12-16 that it be opened through `bug-ingest`, as
plan-102 opened bug-018. `workflow start bug-ingest` leaves `workflow` and `phase` empty (F-038), so
this plan was added with `memory add` and those fields edited by hand (`engine-practice` rule 1), as
plan-102's. It runs beside plan-110 (`draft`), which waits for the fix before its re-review.

**The inventory** (read on 2026-12-16 at `9e689b39`, npm 10.9.4 on Node.js 22.21.0, the CI's npm
line):
- The advisory: GHSA-rfgr-cjwv-66j6, "node-semver has Regular Expression Denial of Service (ReDoS)
  in range parsing", severity moderate, published 2026-12-15 21:16 UTC; vulnerable `<5.7.3`,
  `>=6.0.0 <6.3.2` and `>=7.0.0 <7.8.6`; fixed in 7.8.6 (published on npm on 2026-11-02).
- `npm audit --omit=dev` in the root: one moderate vulnerability, `semver` 7.8.5, exit 1, as
  the CI's step.
- `semver` 7.8.5 is a runtime dependency, pinned exactly in `package.json` (`"semver": "7.8.5"`, the
  root's exact pins), used by `src/` to read and compare versions and ranges (among them
  `publish.ts`, `requirements.ts`, `lines.ts`, the intake's and the index's modules); its other
  dependent, `@typescript-eslint/typescript-estree` 8.75.0, asks `^7.7.3` and is deduplicated on it.
  The matrix lockfiles (`src/matrix/wingfoil-*/`) hold no `semver`.
- The last green run of `main`, 49558428169 on `41bf91d9` (2026-12-15, before the advisory's
  publication), passed the same step.
- The fix exists within every range: 7.8.6 satisfies `^7.7.3`.
- No open bug and no recorded ruling covers this advisory.

**No wave opens here** (dl-020): no tech-spec is built on.

## Proposed outline

1. **The run, on the engine:** this plan carries the `bug-ingest` run; the bug is added bound to it
   (`memory add --type bug --workflow <this plan's id> --step bug-ingest.capture`), its body
   committed, reviewed, and submitted (`draft → open`), completing `capture`; the approver's `memory
   approve` (`open → triaged`) completes `triage`, a reject closing the bug; this plan then closes
   by `memory submit` (W-21). Once triaged, `workflow status` lists bug-019 as ungated at
   `triaged`, its `planned` gate routed to the approver: the register's row on that case covers it
   (bug-018's finding), not a new `engine-practice` rule 9 finding; the close cites the row and
   extends its Source with bug-019.
2. **The bug:** `major`, as bug-003's and bug-004's (the CI red on `main`, every push blocked until
   the fix), a tooling bug (`pack` empty); Observed, Expected and Reproduction as the inventory;
   Expected: `npm audit --omit=dev` and the whole tree's audit exit 0 with `semver` at a fixed
   version within every other
   dependent's range, `npm run check:pins`, `npm audit signatures`, the build
   and the suite passing, `main`'s CI `success`. The fix is not chosen here.
3. **The fix:** a `tooling-change` plan of its own after the triage (one run per plan,
   `engine-practice` rule 2), with its tooling task, as bug-018's plan-103 and task-121.
4. **The checks** (dl-017): the bug's and this plan's review before the bug's `submit`; the close
   review before this plan's `submit`.
5. **The pushes:** `main` is pushed by the approver; its CI stays red until the fix's merge, and
   each push before it is read for any failure other than this one.

## Steps

On `main`. Before every commit, `repository-practice` rules 2 and 5; after every commit under
`.wingfoil/`, `docs/memory/` or `docs/plans/`, `engine-practice` rule 9's reads. Files staged by
name.

1. **This plan:** its body committed, submitted (`draft → active`).
2. **`capture`:** the bug added bound to the run, its body committed, the bug and this plan reviewed
   and amended, the bug submitted (`draft → open`).
3. **`triage`:** the approver given the `memory approve` command (with `cd`, `--reason` and the full
   id) or `memory reject`.
4. **Close:** the close review; `memory submit` (this plan `active → done`, the run closed); the
   fix's `tooling-change` plan named.

## Handoff

- **claude (developer of `capture`):** steps 1, 2 and 4; never `memory approve` or `memory reject`.
  No pull request.
- **Reviewers (subagents):** the bug with this plan; the close. Each record: the verdict, the count
  per severity, what was applied, or not and why (`engine-practice` rule 5).
- **The approver:** triages the bug (`approve` or `reject`); pushes `main`.
- **Gates:** the triage (open).
- **Done when:** the bug is triaged or closed, this plan `done`, the fix's plan named.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-16: step 1 done: this plan's body (`64a4cfef`), submitted (`18794c66`). Step 2: bug-019
  added bound to the run (`542af463`), its body (`61f46667`). The inventory's reads (npm 10.9.4 on
  Node.js 22.21.0, after `npm ci`): `npm audit --omit=dev` exit 1 (one moderate, `semver` 7.8.5);
  `npm ls semver --all` (the root's `semver@7.8.5`, `@typescript-eslint/typescript-estree`'s
  deduplicated); `npm view semver time` (7.8.6 on 2026-11-02); `gh api
  /advisories/GHSA-rfgr-cjwv-66j6` (published 2026-12-15 21:16 UTC, the three ranges); the matrix
  lockfiles read for `node_modules/semver` (none).
- 2026-12-16: independent review (dl-017, `61f46667`) of bug-019 with this plan: approve after
  amendments; no blocker, no major, two medium (the precedent misstated: bug-003's and bug-004's
  fixes moved the lockfile within the ranges with no `package.json` change, this one moves the
  root's exact pin, now said in this Context and the bug's Expected; the ungated state at
  `triaged` foreseen in point 1, covered by the register's row), five minor (`src/range.ts` and
  the intake's modules named; the severity's reasoning on what `src/` parses as ranges; `major`'s
  reason stated as the skipped steps; shard 2 runs no audit and the matrix lockfiles read
  locally; the Execution Notes of the bug and of this plan) and two nits (the output marked
  abridged; `audit fix --force` would move the pin), all applied in the commit that records this
  note. Medium 1 changes Expected's framing: re-review (`engine-practice` rule 6).
- 2026-12-16: re-review (`engine-practice` rule 6) of `fe99d523`: approve after amendments; the
  nine findings applied; no blocker, major or medium, one minor (the skipped steps named as they
  are: the whole tree's and every matrix release's audits and shard 1's validations, not the
  workflow runs, which are shard 2's) and one nit ("every other dependent's range" in point 2), both
  applied in the commit that records this note; no further re-review, wording only.
- 2026-12-16: a rewrap of the re-review's amendments joined bug-019's frontmatter lines into the
  body's paragraphs (`315a8189`); restored from `fe99d523`'s frontmatter before the bug's
  `submit` (`b3c035a8`), the body unchanged. Found after the commit by `check:texts -- --base
  origin/main` (a joined line of 115 characters); the pre-commit hook passed it, no check before a
  commit reading an element's frontmatter: a register row, to the next retrospective.
- 2026-12-16: step 2 done: bug-019 submitted `draft → open` (`956184a5`), completing `capture`.
  Step 3: triaged by the approver (`315851c6`, `open → triaged`), completing `triage`; the run
  listed `complete` until this plan's close. Step 4, close. `workflow status` read against
  `engine-practice` rule 9: plan-010's run and dl-007, its standing entries; this plan's run,
  transient, gone at `done`; bug-019 listed as ungated at `triaged`, its `planned` gate routed to
  the approver, as outline point 1 foresaw: covered by the register's row on that case, its Source
  extended with bug-019 in the commit that records this note, not a new finding. Stage-close log:
  gates done, the triage (`315851c6`); waiting, bug-019's `planned` gate, owned by the fix's plan;
  none open. `main`'s CI stays red until the fix's merge; the runs of this plan's pushes are read
  by the fix's plan. Next: bug-019's fix, a `tooling-change` plan of its own with its tooling task
  (outline point 3), the `semver` pin moved to a fixed version; then plan-110 resumes.
- 2026-12-16: close review (dl-017, `e7730f30`): approve after amendments; no blocker, major or
  medium, two minor (bug-019's Execution Notes gain the triage and the ungated state, as
  bug-018's; the rewrap note says how the broken frontmatter was found, with a register row on the
  hook that passed it) and one nit (the ungated row's new Source in the "element › section"
  shape), all applied in the commit that records this note; no re-review, wording, citations and
  one register row (`engine-practice` rule 6).
