---
id: plan-126-bug-ingest-the-js-yaml-and-minimatch-advisories-in-the-lockfiles
type: plan
title: "bug-ingest: the js-yaml and minimatch advisories in the lockfiles"
status: active
workflow: "bug-ingest"
phase: "capture"
tags: ["bug","tooling","dependencies"]
---

## Context

The branch CI of task-136 (plan-125), run 52941928981 on `3883b220` (2026-12-31), is `failure`: both
shard-1 jobs stop at "Audit every matrix release's lockfile" on a high advisory on `js-yaml`,
published after `main`'s last run. task-136 changes no lockfile; every push, `main`'s included,
meets the same failure until a fix is merged. The same run warns on the root's whole tree, for
`js-yaml` and for `minimatch`. `repository-practice` rule 3: a red conclusion is reported when
found, its response follows bug-003's and bug-004's precedent, and the warning asks a bug within a
day. The approver asked on 2026-12-31 for the bug and the fix's plan, as plan-118 and plan-119
(bug-020). `workflow start bug-ingest` leaves `workflow` and `phase` empty (F-038), so this plan was
added with `memory add` and those fields edited by hand (`engine-practice` rule 1). It runs beside
plan-125 (`active`), whose task-136 waits for the fix.

**The inventory** (read on 2026-12-31 at `a8c5d416`, npm 11.6.2 on Node.js 22.21.0):
- GHSA-2xrw-5p2q-h55j, "js-yaml: Uncontrolled Resource Consumption", high (CVSS 7.5), published
  2026-12-30 21:02 UTC; `js-yaml` vulnerable `>=4.0.0 <4.3.3`, fixed in 4.3.3 (published on npm on
  2026-12-06). `npm audit` exits 1 in the four matrix folders, `js-yaml` 4.3.2 in each, its only
  finding there.
- In the root, `npm audit` exits 1 on `js-yaml` 4.3.2 (through `wingfoil`), and on `minimatch`
  11.0.12 and `@isaacs/nonrecursive-glob-match` 1.1.0 (through `eslint` and `typescript-eslint`),
  under three moderate advisories published on 2026-12-30 and 2026-12-31: GHSA-p9q2-3w37-w9wr,
  GHSA-69rp-mmxg-f33g and GHSA-x3pc-7mcg-p4r2; `minimatch` 11.0.25 is out of all three, and
  `@isaacs/nonrecursive-glob-match` 1.1.11 of the one that names it. All are development
  dependencies: `npm audit --omit=dev` exits 0.
- The last green run of `main`, 52530981542 on `b0bb986f` (2026-12-29, before every one of these
  publications), passed the same step.
- No open bug and no recorded ruling covers these advisories; bug-018, on earlier `minimatch`
  advisories, is closed.

**No wave opens here** (dl-020): no tech-spec is built on.

## Proposed outline

1. **The run, on the engine:** this plan carries the `bug-ingest` run; bug-022 is added bound to it
   (`memory add --type bug --workflow <this plan's id> --step bug-ingest.capture`), its body
   committed, reviewed, and submitted (`draft → open`), completing `capture`; the approver's `memory
   approve` (`open → triaged`) completes `triage`, a reject closing the bug; this plan then closes
   by `memory submit` (W-21). Once triaged, `workflow status` lists bug-022 as ungated at `triaged`:
   the register's row on that case covers it, its Source extended at the close.
2. **One bug for both packages:** they are found by the same run, in the same root lockfile, and the
   same command fixes them there; a second bug would ask five more gates of the approver for the
   same task. `major` proposed, for the `js-yaml` part, as bug-017's and bug-020's (every CI run
   red, every merge blocked until the fix); a tooling bug (`pack` empty). The fix is not chosen
   here.
3. **The fix:** plan-127 (`tooling-change`), after the triage, with its tooling task.
4. **The checks** (dl-017): this plan's, the bug's and plan-127's review, before this plan's
   `submit`; the close review before this plan's `active → done`.
5. **The pushes:** none of `main` is needed before the fix's merge, and any would be red on this
   step; one made meanwhile is read for any other failure.

## Steps

On `main`. Before every commit, `repository-practice` rules 2 and 5; after every commit under
`.wingfoil/`, `docs/memory/` or `docs/plans/`, `engine-practice` rule 9's reads. Files staged by
name.

1. **This plan and the bug:** this plan's body committed, the bug added bound to the run and its
   body committed; both reviewed and amended; this plan submitted (`draft → active`), then the bug
   (`draft → open`), completing `capture`.
2. **`triage`:** the approver given the `memory approve` command (with `cd`, `--reason` and the full
   id) or `memory reject`.
3. **Close:** the close review; `memory submit` (this plan `active → done`, the run closed).

## Handoff

- **claude (developer of `capture`):** steps 1 and 3; never `memory approve` or `memory reject`. No
  pull request.
- **Reviewers (subagents):** the bug with this plan; the close. Each record: the verdict, the count
  per severity, what was applied, or not and why (`engine-practice` rule 5).
- **The approver:** triages the bug (`approve` or `reject`).
- **Gates:** the triage (done, 2026-12-31).
- **Done when:** the bug is triaged or closed, this plan `done`, the fix's plan named.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-31: the inventory's reads: `npm audit --package-lock-only` in the five folders, and with
  `--omit=dev` in the root; `npm ls minimatch js-yaml`; `gh api advisories/<id>` for the four;
  `npm view <package> time`; `gh run view 52941928981` and its annotations.
- 2026-12-31: bug-022 added bound to the run (`b4f22e75`), its body `18ac1b0f`. Independent review
  (dl-017, `18ac1b0f`) of this plan with bug-022 and plan-127: this plan, approve after amendments,
  one minor (the count of the gates), applied in the commit that records this note; bug-022,
  approve, no finding. No re-review: a fact (`engine-practice` rule 6).
- 2026-12-31: step 1 done: this plan submitted (`d63eb0f0`), after its review as dl-017 R1 asks;
  bug-022 submitted `draft → open` (`62d3984f`), completing `capture`. Step 2: triaged by the
  approver as `major` (`10332aa0`, `open → triaged`), completing `triage`; the run listed `complete`
  until this plan's close.
- 2026-12-31: step 3, the close. bug-022 is already `planned` (`314c0599`), under plan-127;
  `workflow status` lists it as ungated already, its run being `complete`, and will until it is
  `closed`: the register's row on that case, its Source extended with bug-022 in the commit that
  records this note. `workflow status` read against `engine-practice` rule 9: plan-010's run and
  dl-007, its standing entries; plan-127's open run, the `tooling-change` row; this plan's run, gone
  at `done`. Stage-close log: gates done, the triage; none open. dl-020: no tech-spec touched. No
  push of `main` made by this plan. The privacy check (`repository-practice` rule 2) of its commits:
  no local path, session or private name. Next: plan-127.
- 2026-12-31: close review (dl-017, `b188da77`): approve after amendments; one minor (from when
  bug-022 is listed as ungated), applied in the commit that records this note. No re-review: a fact
  (`engine-practice` rule 6).
