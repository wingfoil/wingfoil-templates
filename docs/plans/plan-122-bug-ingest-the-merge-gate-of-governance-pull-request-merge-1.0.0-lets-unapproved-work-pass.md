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
