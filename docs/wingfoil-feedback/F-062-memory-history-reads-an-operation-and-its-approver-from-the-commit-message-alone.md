---
id: F-062
title: "memory history reads an operation and its approver from the commit message alone"
kind: defect
status: open
wingfoil_version: 0.3.2
answered_by: []
---

New note (plan-125). Met while reviewing a check that decides which commits of an agent's run may be
pushed (spec-005 §9, plan-124); a wrong pass of this repository's merge gate, bug-021, had met the
same reading with a commit that also changed the element's state. Recorded as W-25.

## Observed

WingFoil 0.3.2 (`6de2e13c`), read in its installed code. `reconstructMemoryTransitions`
(`dist/memory/audit.js`) builds each entry of `memory history` from two sources, which it does not
compare:
- `fromState` and `toState` (`from` and `to` in the command's output) from the element's
  frontmatter, at the commit's parent and at the commit;
- `operation`, `approval` (the output's `approver`: name, email and role) and `reason` from the
  commit's subject and body, by their form alone.

So a commit that changes only an element's body, its message written by hand in the form
`memory approve` writes, is listed with `operation: approve` and an `approver`, though its `from`
and `to` are equal and no approve took place. Nothing in the entry says that its message and its
content disagree. The same file has a function that compares a subject's `[from → to]` with the
states, `verifyTransitionConsistency`; no command of 0.3.2 calls it.

To reproduce, in a scratch project with a task in any state: edit the task's body and commit it by
hand with a subject in the form of a real approve's commit and, as the first line of the message's
body, an `Approver:` line in that commit's form; then run
`wingfoil memory history <id> --format json` and read the last entry. The close review of plan-124
(its Execution Notes of 2026-12-27, step 7) ran this case on 0.3.2: the entry showed an approve with
its approver, the state unchanged. It was not run again for this note, and no output was kept: what
stands here is the code's reading and that review's record.

## Expected

- An operation is reported only when the state change it names is the one the commit makes, for the
  operations that change a state; otherwise the entry says that the message and the content
  disagree, and carries no `approver`.
- Or, at least, `memory history` marks such an entry with a field a tool can read, so that a check
  built on `approver` need not compare the states itself.
- The documentation says that the history is a record of what commits claim, and is no proof of who
  approved: whoever can write a commit can write its message and its identity.
