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

- At `gate`, before it records the step, the phase's role checks that the item is at its type's
  approved state (`approved` for a task, `resolved` for a bug), which is in the main's `where`, that
  its last state change is that approve, and that the item's branch carries the approve commit. It
  refuses the step when either fails, an item no longer at its approved state in the `where`
  included (rejected back from review, or moved past it), even though the engine still offers the
  step.
- The approve and the gate's finalize are committed on the item's branch, or brought into it, and
  pushed: the CI reads them at the pull request's head, and fails until both are there.
- `merge` is recorded only after the gate's CI check passes on the pull request's head.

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
- A main is ended only when the project stops using the pack, and only when no item is between
  review and its `merge`.

## The forge's steps

- `open` and `merge` are run on the forge by the phase's role, with the commands the project's
  bindings give, and each step is recorded by `workflow finalize`: WingFoil runs no step before its
  v1.0.
