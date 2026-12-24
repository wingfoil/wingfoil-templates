---
id: plan-122-bug-ingest-the-merge-gate-of-governance-pull-request-merge-1.0.0-lets-unapproved-work-pass
type: plan
title: "bug-ingest: the merge gate of governance/pull-request-merge 1.0.0 lets unapproved work pass"
status: active
workflow: "bug-ingest"
phase: "capture"
tags: ["bug","pack","pull-request"]
---

## Context

plan-121's step 2 (2026-12-24) ran `governance/pull-request-merge` 1.0.0 on the engine under the
draft of the conversation pack and found that its merge gate, run as its CI runs it, exits 0 on a
branch with work committed after the approve and on one whose approve is a commit written by hand;
its README states neither. The approver ruled on 2026-12-24 that this is captured as a bug, with a
plan of its own, after that charter, and fixed before `governance/pull-request-conversation`'s first
release, whose charter holds it as an exit criterion. This plan settles the capture of the
register's row on it; the row stays Open until the fix is released. `workflow start bug-ingest`
leaves `workflow` and `phase` empty (F-038), so this plan was added with `memory add` and those
fields edited by hand (`engine-practice` rule 1).

**The inventory** (2026-12-24, WingFoil 0.3.2, Node.js 22.21.0): the cases run again on a fresh
clone of one of plan-121's scratch projects, the gate's script byte-identical to the released one,
its environment the one the CI file sets. The results are in the bug. New since plan-121:
- work committed after the gate's finalize passes too, not only between the approve and the
  finalize;
- the check that runs after the merge, on the push of the integration branch, passes the same work;
- an approve written by hand with WingFoil's trailers copied into its message reads in `memory
  history` exactly as a real one, so no check of the trailers alone can tell it apart;
- the script does what spec-004 §6.4 asks: the gap is in the contract as well as in the code.

**No wave opens here** (dl-020): no tech-spec is built on. The fix amends spec-004 §6.4, in its own
plan.

## Proposed outline

1. **The run, on the engine:** this plan carries the `bug-ingest` run; the bug is added bound to it,
   its body committed, reviewed with this plan, then submitted (`draft → open`), completing
   `capture`; the approver's `memory approve` (`open → triaged`) completes `triage`, a reject
   closing the bug; this plan then closes by `memory submit` (W-21). Once triaged, `workflow status`
   lists the bug as ungated at `triaged`: the register's row on that case covers it, its Source
   extended at the close.
2. **One bug,** not two: the approver's ruling names one, both gaps are the same check's, and both
   are amendments of §6.4.
3. **The severity:** `major` proposed. Unapproved work reaches the integration branch with the gate
   green, by an ordinary mistake and with no intent needed; not `critical`: the merge still takes a
   role allowed to merge, and a project's own review rules on the forge still apply.
4. **The fix is not chosen here.** The bug's Expected says what must hold and what is left open. Its
   plan amends spec-004 §6.4, then the script, its tests and the README, then a release of the pack.
5. **The checks** (dl-017): this plan and the bug reviewed before either is submitted; the close
   review before this plan's last `submit`.

## Steps

On `main`. Before every commit, `repository-practice` rules 2 and 5; after every commit under
`.wingfoil/`, `docs/memory/` or `docs/plans/`, `engine-practice` rule 9's reads. Files staged by
name.

1. **This plan and the bug:** both bodies committed while `draft`, one independent review of the
   two, amended; this plan submitted (`draft → active`), then the bug (`draft → open`).
2. **`triage`:** the approver given the `memory approve` command (with `cd`, `--reason` and the full
   id) or `memory reject`.
3. **Close:** the CI of plan-121's last push read, its shards' times recorded here and in the
   shards' row; the merge gate's row kept Open, its Source extended with the bug and its trigger set
   to the fix's plan; the close review; `memory submit` (this plan `active → done`, the run closed);
   the fix's plan named by its purpose.

## Handoff

- **claude (developer of `capture`):** steps 1 and 3; never `memory approve` or `memory reject`.
- **Reviewers (subagents):** this plan with the bug; the close. Each record: the verdict, the count
  per severity, what was applied, or not and why (`engine-practice` rule 5).
- **The approver:** triages the bug (`approve` or `reject`); pushes `main`.
- **Gates:** the triage (open).
- **Done when:** the bug is triaged or closed, this plan `done`, the fix's plan named.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-24: the push of `main` by the approver, `a7763625` (plan-121's last), read with `git
  ls-remote`; its CI, the fifth of the shards' ten runs if `success`, in progress at this note.
  plan-121's branch, merged, removed on origin and locally.
- 2026-12-24: added (`c9c12e78`); `workflow` and `phase` set by hand (`engine-practice` rule 1).
- 2026-12-24: step 1: the bug added bound to the run (`6bfd2671`), its body (`b55c5f39`,
  `147e984c`). Independent review (dl-017) of both at `147e984c`: approve after amendments; no
  blocker, two major, five medium, five minor, one nit, listed in the bug's notes but for this
  plan's two minor (the close's duties on plan-121's last CI and on the register's row; "one change
  answers both"); all applied in the commit that records this note. The bug's Expected gains checks:
  re-review next.
- 2026-12-24: re-review of `e098472d`: approve after amendments; two medium, two minor and one nit,
  all on the bug, applied with the reviewer's text in the commit that records this note (the bug's
  notes); nothing on this plan; no further re-review. Next: this plan's `submit`, then the bug's,
  then the triage.
- 2026-12-24: step 1 done: this plan `draft → active` (`7da10298`), the bug `draft → open`
  (`34cf45ec`), completing `capture`. Step 2: triaged by the approver as `major` (`3d6f8fad`, `open
  → triaged`), completing `triage`.
- 2026-12-24: `main`'s CI on `a7763625` (plan-121's last push), run 51625949406 `success`, no
  annotation: `validate (22.12.0, 1)` 13 min 4 s, `(22.21.0, 1)` 16 min 58 s, `(22.12.0, 2)` 11 min
  50 s, `(22.21.0, 2)` 15 min 36 s, none over 22 minutes; the audit steps `success`; the shards
  (`repository-practice` rule 3) 1764 s and 1610 s, 8.7% apart, the fifth of the ten runs, added to
  the register's shards row; the five together 8210 s and 8425 s, 2.6% apart. Pages 51625949175
  `success`.
- 2026-12-24: step 3, the close. The register, in the commit that records this note: the merge
  gate's row kept Open, naming the bug, its trigger the fix's plan; the row of a gated bug listed as
  ungated, its Source extended; the shards' row at 5 of 10. `workflow list` exit 0, 11 warnings, and
  `workflow status` exit 0 read against `engine-practice` rule 9's table after the triage:
  plan-010's run and dl-007, its standing entries; this plan's run, complete, gone at `done`; the
  bug listed as ungated at `triaged`, covered by the register's row above. dl-020: no tech-spec
  built on and no erratum folded back here; spec-004 §6.4's amendment is the fix's plan's. Numbers:
  bug-021 used, none reserved. The privacy check (`repository-practice` rule 2) of this plan's
  commits, `c9c12e78` … the commit that records this note, lines and messages: no local or scratch
  path, session, private repository or project. Stage-close log: gates done, the triage
  (`3d6f8fad`); waiting, the bug's `planned` gate, owned by the fix's plan; none open. No push of
  `main` made by this plan yet: one after `active → done`, its ref and CI read by the next plan
  (dl-038 C3), the sixth of the ten runs if `success`. Next: the plan that fixes the merge gate of
  `governance/pull-request-merge` and releases it.
- 2026-12-24: close review (dl-017, `c938dec4`): approve after amendments; no blocker, major or
  medium, one minor (the shards' row not citing this plan in its Source), applied in the commit that
  records this note; no re-review: a citation (`engine-practice` rule 6). The five runs' figures
  were recomputed from GitHub's job data and confirmed. The privacy check covers this commit too.
  Handoff's "done when" met. `active → done`.
