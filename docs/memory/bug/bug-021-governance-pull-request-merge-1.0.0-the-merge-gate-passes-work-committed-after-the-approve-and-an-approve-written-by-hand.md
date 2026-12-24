---
id: bug-021-governance-pull-request-merge-1.0.0-the-merge-gate-passes-work-committed-after-the-approve-and-an-approve-written-by-hand
type: bug
title: "governance/pull-request-merge 1.0.0: the merge gate passes work committed after the approve and an approve written by hand"
status: draft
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
| the first of the two merged, `GATE_EVENT=push` on the merge | exit 0 |

The output names the approve and the finalize only, nothing about the later commit:

```text
task:task-002-… approved at 99b1613, its gate finalized at c11f317
```

**2. An approve written by hand.** A commit that sets the item to `approved` with the subject
WingFoil uses, its author set to the approver's name and email with git's own options, then the
gate's finalize: exit 0. `wingfoil memory history --format json` lists it as `"operation":
"approve"` with `"approver": null`, `"reason": null` and `"wingfoil": null`, where a real one has
all three; the script reads only the operation and the states. With WingFoil's trailers copied into
the message too, the three fields are filled as in a real approve, and the gate exits 0: nothing in
`memory history` tells the two apart. The gate's finalize written by hand passes in the same way.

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
it takes write access to the branch, and a project's own review rules on the forge still apply.

## Expected

- **Work after the approve:** the gate exits 1, on a pull request and on the push of its merge, when
  a commit after the item's approve brings a change the approver did not approve, before or after
  the gate's finalize; the message names the commit. The records the pack's own flow writes after
  the approve (the gate's finalize, an empty commit) still pass.
- **An approve not written by WingFoil:** the gate exits 1 on an approve that `memory history` shows
  with no approver or no WingFoil version.
- **What cannot be told apart is said:** an approve with the trailers copied is stated as a limit in
  the README, with what a project can do about it, or is closed by a stronger proof if the fix
  chooses one (a signed commit, for example).
- spec-004 §6.4, the script, its tests, the directive and the README say the same thing; every
  branch the pack's end-to-end script passes today still passes, or its change is ruled.

Left to the fix, for the approver's ruling: whether the integration branch merged into the item's
branch after the approve passes, a conflict solved in it included (plan-121's own run did this on
its bug); whether the approver's email is checked against `dna.yaml`; how far the hand-written
finalize is refused; the version the fix is released as (`pack-semver`), since a stricter gate can
fail a pull request that passes today.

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
   trailers copied from a real approve: exit 0.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-24: captured under plan-122 (`bug-ingest`), found by plan-121's step 2, the approver's
  ruling of 2026-12-24 there. The cases run again for this capture on a fresh clone of a scratch
  project of plan-121, its script byte-identical to the one released in 1.0.0 (`extras/` unchanged
  since the tag); nothing was pushed, and no forge was called.
