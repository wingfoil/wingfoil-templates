---
id: pull-request-merge
name: pull-request-merge
type: directive
kind: built-in
format: 1
title: "Pull request merge"
---

# Pull request merge

Precedence: governance

Global: it holds for every role that pushes to the integration branch, opens a pull request or
merges one.

## The pull request

- An item (a task, and with `software` a bug) reaches the integration branch only through a pull
  request merged with a merge commit; never a squash, a rebase or a direct push of the item's
  commits.
- The pull request's title names the item's full id, and its `Implements:` line, when written,
  names the same id: the gate fails a pull request naming no item, or two.
- One pull request carries one item: its commits hold the gate's finalize of that item alone.

## Approvals

- A forge approval (a review, an approving comment, a passing check) is a signal, never a WingFoil
  approval: it moves no element and records nothing in Memory.
- The approver is asked once, at the methodology's gate. The agent never approves: it hands the
  approver the exact command.

## The gate

- The content approved is the content merged: after the approve, only the integration branch, merged
  by git alone, and the finalizes, which carry no file, enter the item's branch; a later commit
  counts for nothing once it is reverted.
- The approve is recorded with `memory approve` on the item's branch, never on the integration
  branch, and it is neither amended nor rebased: each approve merges once, and a rewritten one needs
  a new approve.
- At `gate`, before it records the step, the phase's role checks that the item is at its type's
  approved state (`approved` for a task, `resolved` for a bug), which is in the main's `where`, that
  its last state change is that approve, that the approve is on the item's branch, and that nothing
  else came after it, but for a later commit and its revert. It refuses the step when one fails, an
  item no longer at its approved state in the `where` included (rejected back from review, or moved
  past it), even though the engine still offers the step.
- `gate` is recorded with `workflow finalize` alone. Between the approve and the merge, no
  `agent execute` is run on the item's branch, since it commits a run log there, and no note is
  written there.
- The approve and the gate's finalize are pushed on the item's branch: the CI reads them at the pull
  request's head, and fails until both are there and the content is the one approved.
- `merge` is recorded only after the gate's CI check passes on the pull request's head.

When the content is no longer the one approved, one of these brings the item back:

- **a later commit not wanted:** it is reverted; the approve stands;
- **a task that needs more work:** the task's branch is taken back to the commit before the approve,
  completed, submitted if it is not in review, approved again, and its `gate` recorded again on the
  same run, after its `open` when that was recorded after the approve too (with no new pull
  request). If the branch was pushed, it is pushed again by force, on that branch only;
- **a bug that needs more work:** the same as a task; or the approver rejects it from `resolved`, it
  is fixed and approved again, and its `gate` is recorded by a second run (see "The mains"). A task
  cannot be rejected from `approved`;
- **a conflict with the integration branch:** solving it by hand is new content, so the branch is
  taken back to before the approve, the conflict solved there, and the item approved again.

## After the merge

- The methodology's `done` (a bug's `closed`) is recorded only after the item's `merge` is
  recorded: the engine does not order them.
- The records after `merge` (its finalize, the item's `done` or `closed`) reach the integration
  branch only by a direct push of commits that no pull request created, which the project's branch
  protection allows to the roles that record them (for example as a bypass actor): the gate
  refuses a pull request carrying them, since it names no item at its approved state.

## The mains

- `pull-request-loop` (and, with `software`, `pull-request-bug-loop`) is started once; it takes each
  item as it reaches review.
- A main is started on the integration branch, which is then pushed: before the item's branch is cut
  from it, or merged into the item's branch with it. Started on the item's branch after the approve,
  its plan is content nobody approved, and the gate fails.
- The one exception to "started once" is a bug rejected from `resolved` after its `gate` was
  recorded: the first run does not take its `gate` again. Then:
  - `pull-request-bug-loop` is started a second time on the integration branch, which is pushed,
    then merged into the bug's branch;
  - on the bug's branch, after the new approve, the bug's `open` is recorded again on the second
    run, with no new pull request, then its `gate`;
  - after the merge, `merge` is recorded on the second run, and on the first too when it still
    offers it for the bug (it does not when the bug was rejected after an earlier merge);
  - every other bug is recorded on the first run only. The second run offers them too, and ends only
    when it is complete, that is when none of them is in review or `resolved`; it is then ended with
    `workflow end`, and the first stays the project's main.
- Otherwise a main is ended only when the project stops using the pack, and only when no item is
  between review and its `merge`.

## The forge's steps

- `open` and `merge` are run on the forge by the phase's role, with the commands the project's
  bindings give, and each step is recorded by `workflow finalize`: WingFoil runs no step before its
  v1.0.
