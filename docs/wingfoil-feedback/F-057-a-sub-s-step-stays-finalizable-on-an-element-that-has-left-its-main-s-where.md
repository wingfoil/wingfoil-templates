---
id: F-057
title: "A sub's step stays finalizable on an element that has left its main's where"
kind: defect
status: open
wingfoil_version: 0.3.2
answered_by: []
---

New note (plan-105, from plan-104 step 2). From this repository's run of a draft pack whose main
iterates over the tasks at review (`where: { status: [in-review, approved] }`) and includes a sub
that opens, checks and merges a task's pull request. Once a task has entered the iteration, it
stays on the sub's frontier after a reject sends it out of the `where`, and the next step can be
finalized for it. Recorded as the last clause of W-22; neighbour of F-056, whose last expected
sentence asks the same for a past element that never matched.

## Observed

WingFoil 0.3.2 (`6de2e13c`), a scratch project composed with `software`, `methodology/kanban` and
the draft pack, its task machine `draft → pending → backlog → in-progress → in-review → approved →
done` with the gate `in-review: { reject: in-progress }`:

```yaml
# the main (excerpt)
phases:
  - name: integrate
    iterate_over: task
    where: { status: [in-review, approved] }
    include: pull-request-integration
# the sub (excerpt): open → gate → merge
  - name: gate
    role: product-owner
    actions: [agent.execute]
```

```
$ wingfoil memory submit task-002-add-a-dark-theme        # in-progress → in-review, exit 0
$ wingfoil workflow status
  pull-request-loop-1-plan (pull-request-loop)
    phases: integrate current (eligible 1, complete 1)
      - pull-request-integration.open@task:task-002-add-a-dark-theme (product-owner; missing: record)
$ wingfoil workflow finalize pull-request-loop-1-plan \
    --step "pull-request-integration.open@task:task-002-add-a-dark-theme"          # exit 0
$ wingfoil memory reject task-002-add-a-dark-theme --reason "…"   # in-review → in-progress, exit 0
$ wingfoil workflow status
  pull-request-loop-1-plan (pull-request-loop)
    phases: integrate current (entered 1, complete 1)
      - pull-request-integration.gate@task:task-002-add-a-dark-theme (product-owner; missing: record)
$ wingfoil workflow finalize pull-request-loop-1-plan --dry-run \
    --step "pull-request-integration.gate@task:task-002-add-a-dark-theme" --reason x
{ "dryRun": true, "subject": "workflow: finalize pull-request-loop-1-plan
  pull-request-integration.gate@task:task-002-add-a-dark-theme", … }                # exit 0
```

The task is `in-progress`, outside the phase's `where`, yet the iteration keeps it and offers its
next step (`gate`, then `merge`) for a record. With a `merge` step bound to the forge, a v1.0 engine
would merge a rejected item's pull request.

## Expected

An entered iteration stays subject to the phase's `where`: once its element leaves the filter, its
steps leave the frontier and `workflow finalize` refuses them (naming the filter), until the element
matches again, when the iteration resumes from its last recorded step. Or, if keeping the iteration
is intended, the phase declares it (a key that says the `where` selects entry only), and `workflow
status` shows the element as outside the filter.
