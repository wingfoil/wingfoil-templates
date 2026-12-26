---
id: bug-021-governance-pull-request-merge-1.0.0-the-merge-gate-passes-work-committed-after-the-approve-and-an-approve-written-by-hand
type: bug
title: "governance/pull-request-merge 1.0.0: the merge gate passes work committed after the approve and an approve written by hand"
status: resolved
severity: "major"        # critical | major | minor
pack: "pack-governance-pull-request-merge"            # the pack element id, or empty for tooling
tags: ["pull-request","gate","ci"]
---

## Observed

The merge gate of `governance/pull-request-merge` 1.0.0 (`extras/scripts/pull-request-gate.mjs`, run
by its CI file on every pull request and on every push of the integration branch) exits 0 on two
kinds of branch the approver never approved. Each case below was run with the released script on
WingFoil 0.3.2 and Node.js 22.21.0, `GATE_EVENT=pull_request` and `GATE_BRANCH` set as the CI file
does (Reproduction).

**1. Work committed after the approve.**

| Branch, after a real approve | The gate |
|---|---|
| a new source file, then the gate's finalize | exit 0 |
| the gate's finalize, then a new source file | exit 0 |
| the approve commit amended to carry a source file, then the gate's finalize | exit 0 |
| the first row's branch merged, `GATE_EVENT=push` on the merge | exit 0 |
| a new source file on a second branch, the item merged and not yet done | exit 0; exit 1 only on the push of its merge |

The output names the approve and the finalize only, nothing about the later commit:

```text
task:task-002-… approved at 99b1613, its gate finalized at c11f317
```

**2. An approve written by hand.** A commit that sets the item to `approved` with the subject
WingFoil uses, then the gate's finalize: exit 0, whoever its author is, the approver's name and
email set with git's own options or not. `wingfoil memory history --format json` lists it as
`"operation": "approve"` with `"approver": null`, `"reason": null` and `"wingfoil": null`, where the
real one of case 1 has all three; the script reads only the operation and the states. With
WingFoil's trailers copied into the message too, the three fields are filled as in a real approve,
and the gate exits 0: nothing in `memory history` tells the two apart. The gate's finalize written
by hand passes in the same way.

**Control:** the same item at `in-review`, with no approve and no finalize, exit 1, with the three
expected lines.

**Where the gap is.** The script does what spec-004 §6.4 asks: the last state change is the
`approve`, the item is at its approved state, and a finalize descends from it. §6.4 asks nothing
about the commits that follow the approve, nor about who wrote it. The pack's README says a pull
request is "checked against the approver's approval" and states neither limit; its directive's
`gate` step has the same gap. The README's advice to protect the script and the CI folder with a
required review does not cover the item's own files.

**Severity,** `major` proposed: unapproved work reaches the integration branch with the gate green,
by an ordinary mistake (a last fix pushed after the approve), with no intent needed. Not `critical`:
the merge itself still takes a role allowed to merge, and a project's own review rules on the forge
still apply. Write access to the repository is not needed to write the approve: a fork's branch is
its owner's (read from the forge's model, not run on one).

## Expected

- **Work after the approve:** the gate exits 1, on a pull request and on the push of its merge, when
  a commit the head holds, and neither the approve nor the integration branch before the merge does,
  changes a file, before or after the gate's finalize, the item's own file included; the message
  names the commit. A merge of the integration branch is an open question below. The records the
  pack's own flow writes after the approve (the finalizes of `open` and `gate`, both empty commits)
  still pass, whether `open` is recorded before the approve or after it.
- **An approve that carries work:** the gate exits 1 when the approve commit changes anything but
  the item's own state, as an approve amended with a source file does.
- **A second pull request** for an item already merged is refused on the pull request, not only on
  the push of its merge, when the integration branch already holds the approve it rests on. A bug
  rejected from `resolved` after its merge, fixed and approved again still passes.
- **An approve not written by WingFoil:** the gate exits 1 on an approve that `memory history` shows
  with no approver or no WingFoil version.
- **What cannot be told apart is said:** an approve with the trailers copied, and work placed under
  a real approve by a rewrite of the branch, are stated as limits in the README, with what a project
  can do about them, or are closed by a stronger proof if the fix chooses one (a signed commit, for
  example).
- spec-004 §6.4, the script, its tests, the directive and the README say the same thing; every
  branch the pack's end-to-end script and the gate's own tests pass today still passes, or its
  change is ruled.

Left to the fix, for the approver's ruling:
- whether the integration branch merged into the item's branch after the approve passes, a conflict
  solved in it included (plan-121's own run did this on its bug), and whether a merge commit's own
  content is read, on the item's branch and on the integration branch (today a file added in either
  merge passes);
- how an item with later work gets back to a passing gate. A task at `approved` has no reject there:
  the commit removed from the branch, its revert accepted, or a new state move. A bug at `resolved`
  has one, but once its gate is finalized the same run does not record it again: a second run of the
  loop does, and the plan file its start commits must not count as later work;
- whether the approver's email is checked against `dna.yaml`;
- how far the hand-written finalize is refused;
- the version the fix is released as (`pack-semver`), since a stricter gate can fail a pull request
  that passes today; a 2.0.0 would also change the `^1` that
  `governance/pull-request-conversation`'s charter requires.

`governance/pull-request-conversation`'s first release waits for the fixed version (its charter's
exit criterion).

## Reproduction

In a project that has adopted the pack, on WingFoil 0.3.2, its main started, with a task at
`in-review` on its branch; the gate run as the CI file does, the integration branch fetched:

```sh
GATE_EVENT=pull_request GATE_BRANCH=main GATE_TITLE="<task id>" GATE_BODY="" \
  node scripts/pull-request-gate.mjs
```

1. **Work after the approve:** the approver runs `wingfoil memory approve <task id>`; commit a new
   source file on the branch; `wingfoil workflow finalize <the main's plan> --step
   pull-request-integration.gate@task:<task id>`; run the gate: exit 0. Swapping the last two
   commits gives the same.
2. **The push:** merge that branch with `--no-ff`; run the gate with `GATE_EVENT=push`,
   `GATE_BEFORE` and `GATE_AFTER` the commits before and after the merge: exit 0.
3. **An approve written by hand:** from `in-review`, set the task's `status` to `approved` in its
   file and commit it with the subject `wf(task): approve <task id> [in-review → approved]`;
   finalize the gate as in 1; run it: exit 0. With `Approver:`, `Reason:` and `WingFoil-Version:`
   trailers copied from a real approve and the approver as its author: exit 0.
4. **An approve that carries work:** after a real approve, `git commit --amend --no-edit` with a new
   source file staged; finalize the gate as in 1; run it: exit 0.
5. **A second pull request:** merge the item's branch, its `done` not recorded; from the integration
   branch, fetched, a new branch with a new source file; run the gate with the same item: exit 0.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-24: captured under plan-122 (`bug-ingest`), found by plan-121's step 2, the approver's
  ruling of 2026-12-24 there. The cases run again for this capture on a fresh clone of a scratch
  project of plan-121, its script byte-identical to the one released in 1.0.0 (`extras/` unchanged
  since the tag); nothing was pushed, and no forge was called.
- 2026-12-24: independent review (dl-017, `147e984c`, with plan-122): approve after amendments;
  every case of Observed reproduced; no blocker, two major (an approve commit that itself carries
  work; no way back for a task at `approved` once the gate refuses its later work), five medium
  (`open`'s finalize after the approve; "after the approve" ambiguous; a second pull request for a
  merged item; write access not needed on a fork; the hand-written approve passing whoever its
  author is), five minor and one nit, all applied in the commit that records this note, the first
  major and the second pull request run again before it. Expected gains checks: re-review
  (`engine-practice` rule 6).
- 2026-12-24: re-review of `e098472d`: approve after amendments; no blocker or major, two medium (a
  second pull request legitimate for a bug rejected after its merge; the way back of a bug whose
  gate is finalized), two minor and one nit, applied with the reviewer's text in the commit that
  records this note, so no further re-review, as the review says. The earlier review's three minor
  on this bug: work placed under a real approve by a rewrite, as a second limit; the gate's own
  tests beside the end-to-end script; the `^1` a 2.0.0 would change. Its nit: "a real one" narrowed
  to the one of case 1.
- 2026-12-24: triaged by the approver as `major` (`3d6f8fad`, `open → triaged`); its fix to a plan
  of its own, before `governance/pull-request-conversation`'s first release. `workflow status` lists
  this bug as ungated, its `planned` gate routed to the approver: covered by the register's row on
  that case (plan-122 › close).
- 2026-12-25, plan-123 (the approver's rulings on its outline and text): a later commit and its
  revert pass, the content being the approved one again. This is looser than Expected's first
  bullet, which refuses any later commit that changes a file. The questions "Left to the fix" are
  answered in that plan's points 1, 3, 4 and 5.
- 2026-12-25: `planned → in-progress` by the approver (`963fd531`); fixed by task-134 (plan-123):
  the script at `fd54fcb1` and `bf0a75f3`, its texts and the sub's action beside it. The cases of
  Reproduction are tests, each failing on 1.0.0's script and exiting 1 on the new one; the three
  ways back end in exit 0. Released as `governance/pull-request-merge` 2.0.0 by plan-123's next
  steps; `resolved → closed` follows the release.
- 2026-12-25: correction (`repository-practice` rule 6) of the note above, "The cases of
  Reproduction are tests, each …": one is not. In case 3, the approve written by hand with
  WingFoil's trailers copied still passes: spec-004 §6.4's first stated limit, in the pack's README
  with what a project can do about it.
- 2026-12-26: the fix is released: `governance/pull-request-merge` 2.0.0, its tag at `21524b83`,
  live in the catalog (prel-014 › Publication). 1.0.0 stays tagged with the defect, and the
  CHANGELOG and the README say how to update. `resolved → closed` is the approver's.
