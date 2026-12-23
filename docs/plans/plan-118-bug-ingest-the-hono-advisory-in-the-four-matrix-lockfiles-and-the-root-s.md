---
id: plan-118-bug-ingest-the-hono-advisory-in-the-four-matrix-lockfiles-and-the-root-s
type: plan
title: "bug-ingest: the hono advisory in the four matrix lockfiles and the root's"
status: active
workflow: "bug-ingest"
phase: "capture"
tags: ["bug","tooling","dependencies"]
---

## Context

The branch CI of task-132 (plan-117), run 51340202783 on `3bae311f` (2026-12-23), is `failure`: both
shard-1 jobs stop at "Audit every matrix release's lockfile" on a low advisory on `hono`, published
after `main`'s last run. task-132 changes no lockfile; every push, `main`'s included, meets the same
failure until a fix is merged. `repository-practice` rule 3: a red conclusion is reported when
found, and its response follows bug-003's and bug-004's precedent (a bug, fixed by a tooling task
that moves the lockfiles within the ranges); the same rule asks a bug within a day for the warning
on the root's whole tree, which the same run carries. The approver asked on 2026-12-23 for two
plans, this one and the fix's, as plan-111 and plan-112 (bug-019). `workflow start bug-ingest`
leaves `workflow` and `phase` empty (F-038), so this plan was added with `memory add` and those
fields edited by hand (`engine-practice` rule 1). It runs beside plan-117 (`active`), whose task-132
waits for the fix.

**The inventory** (read on 2026-12-23 at `d08b2f99`, npm 11.6.2 on Node.js 22.21.0):
- The advisory: GHSA-fchq-xxfc-3c5m, "Hono: AWS Lambda adapters put the `Host` header into the
  request URL without a check, leading to path confusion behind an Application Load Balancer",
  severity low, published 2026-12-22 18:47 UTC; `hono` vulnerable `<4.13.26`, fixed in 4.13.26
  (published on npm on 2026-12-12).
- `npm audit` exits 1 in the four matrix folders and in the root, one low vulnerability each: `hono`
  4.13.18 in `src/matrix/wingfoil-0.2.2`, `-0.3.0`, `-0.3.1` and the root, 4.13.16 in `-0.3.2`. `npm
  audit --omit=dev` in the root exits 0: there `hono` is a development dependency, through
  `wingfoil`.
- Its dependents ask `^4.11.4` (`@modelcontextprotocol/sdk`) and `^4 || ^5.0.0-0`
  (`@hono/node-server`, a peer): the fixed version is within both ranges.
- The last green run of `main`, 50830766391 on `5a05c551` (2026-12-21, before the advisory's
  publication), passed the same step.
- No open bug and no recorded ruling covers this advisory; bug-016, on earlier `hono` advisories, is
  fixed by an older version.

**No wave opens here** (dl-020): no tech-spec is built on.

## Proposed outline

1. **The run, on the engine:** this plan carries the `bug-ingest` run; bug-020 is added bound to it
   (`memory add --type bug --workflow <this plan's id> --step bug-ingest.capture`), its body
   committed, reviewed, and submitted (`draft → open`), completing `capture`; the approver's `memory
   approve` (`open → triaged`) completes `triage`, a reject closing the bug; this plan then closes
   by `memory submit` (W-21). Once triaged, `workflow status` lists bug-020 as ungated at `triaged`:
   the register's row on that case covers it, its Source extended at the close.
2. **The bug:** `major` proposed, as bug-016's and bug-017's (every CI run red, every merge blocked
   until the fix), a tooling bug (`pack` empty). The fix is not chosen here.
3. **The fix:** a `tooling-change` plan of its own after the triage (one run per plan,
   `engine-practice` rule 2), with its tooling task.
4. **The checks** (dl-017): the bug's and this plan's review before the bug's `submit`; the close
   review before this plan's `submit`.
5. **The pushes:** none of `main` is needed before the fix's merge, and any would be red on this
   step; one made meanwhile is read for any other failure.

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
   fix's plan named.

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
- 2026-12-23: step 1 done: this plan's body (`04f24cce`), submitted (`a6db01c3`). Step 2: bug-020
  added bound to the run (`8e83f7e0`), its body (`a7b8e1c4`). The inventory's reads (npm 11.6.2 on
  Node.js 22.21.0): `npm audit --package-lock-only` exit 1 in the four matrix folders and the root,
  `npm audit --omit=dev` in the root exit 0; on copies of the five folders, `npm audit fix
  --package-lock-only` moves `hono` to 4.13.28 only, `npm audit` then exit 0; `gh api
  /advisories/GHSA-fchq-xxfc-3c5m`; `npm view hono time`; `gh run view 51340202783` and its
  annotations.
- 2026-12-23: independent review (dl-017, `a7b8e1c4`) of this plan with bug-020: approve after
  amendments; no blocker, no major, one medium (on the bug), four minor (one on the bug; here, the
  fix's plan named by its purpose, `repository-practice` rule 4; these notes and the npm version;
  the review's place) and two nits (on the bug); all applied in the commit that records this note.
  The review's place: this plan was submitted before its review, following plan-111's order, where
  dl-017 R1 asks a plan's review before its `submit`; a departure recorded, not undone, and told to
  the approver with the triage. No re-review: facts and wording, no change of scope or decision
  (`engine-practice` rule 6).
- 2026-12-23: step 2 done: the review applied (`27f705c8`), bug-020 submitted `draft → open`
  (`ceb7bfa0`), completing `capture`. Step 3: triaged by the approver as `major` (`42b23ed4`, `open
  → triaged`), completing `triage`; the run listed `complete` until this plan's close. Step 4,
  close. `workflow status` read against `engine-practice` rule 9: plan-010's run and dl-007, its
  standing entries; plan-117's open run, the `tooling-change` row; this plan's run, transient, gone
  at `done`; bug-020 listed as ungated at `triaged`, as outline point 1 foresaw: covered by the
  register's row on that case, its Source extended with bug-020 in the commit that records this
  note. Stage-close log: gates done, the triage (`42b23ed4`); waiting, bug-020's `planned` gate,
  owned by the fix's plan; none open. dl-020: no tech-spec touched. No push of `main` made by this
  plan. Next: bug-020's fix, plan-119 (`tooling-change`); plan-117's task-132 resumes after its
  merge.
- 2026-12-23: close review (dl-017, `50ac9027`): approve after amendments; no blocker, major or
  medium, two minor, both applied here: the `workflow status` read of the close also lists
  plan-119's open run (added at `5ad5dd33`, `draft`), under the same `tooling-change` row as
  plan-117's; the privacy check (`repository-practice` rule 2) of this plan's commits, `14bb341e` …
  `50ac9027` and the one that records this note, lines and messages: no local path, session or
  private name. No re-review: records only (`engine-practice` rule 6).
