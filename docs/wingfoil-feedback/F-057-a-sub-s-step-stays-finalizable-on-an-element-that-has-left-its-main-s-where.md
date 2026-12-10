---
id: F-057
title: "A sub's step stays finalizable on an element that has left its main's where"
kind: defect
status: open
wingfoil_version: 0.3.2
answered_by: []
---

New note (plan-105). From plan-104 step 2, this repository's run of a draft pack whose main iterates
over the tasks at review (`where: { status: [in-review, approved] }`) and includes a sub that opens,
checks and merges a task's pull request. Once a task has entered the iteration, it stays on the
sub's frontier after a reject sends it out of the `where`, and the next step can be finalized for
it. Recorded as the last clause of W-22; neighbour of F-056, whose last expected sentence asks the
same for a past element that never matched.

## Observed

WingFoil 0.3.2 (`6de2e13c`), a project from `wingfoil init`, its `task` type given in `memory.yaml`
the machine `sequence: [draft, pending, backlog, in-progress, in-review, approved, done]` with
`gates: { in-review: { reject: in-progress } }`, a `team.members` entry holding `approver` with the
git `user.email`, the two workflows below added under `.wingfoil/workflows/` and included in
`workflows.yaml`, and a task taken to `in-progress`:

```yaml
# .wingfoil/workflows/pull-request-loop.yaml
format: 1
name: pull-request-loop
kind: main
description: "Bring each task that reaches review to its integration branch through a pull request"
version: 1
phases:
  - name: integrate
    description: "Each task in review or approved: open its pull request, check the approval, merge."
    iterate_over: task
    where: { status: [in-review, approved] }
    include: pull-request-integration
```

```yaml
# .wingfoil/workflows/pull-request-integration.yaml
format: 1
name: pull-request-integration
kind: sub
element: task
description: "Open one task's pull request, check its approval, merge it with a merge commit"
version: 1
phases:
  - name: open
    role: product-owner
    actions: ['forge.open_pr(from: item-branch, to: integration-branch)']
  - name: gate
    role: product-owner
    actions: [agent.execute]
  - name: merge
    role: product-owner
    actions: ['forge.merge_pr(method: merge)']
```

```yaml
# .wingfoil/workflows.yaml (excerpt)
include:
  - workflows/pull-request-loop.yaml
  - workflows/pull-request-integration.yaml
```

The main's plan, `pull-request-loop-1-plan`, started with `wingfoil workflow start
pull-request-loop` (exit 0); then:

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
