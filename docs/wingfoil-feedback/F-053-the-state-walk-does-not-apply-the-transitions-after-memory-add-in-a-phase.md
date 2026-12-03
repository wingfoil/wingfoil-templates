---
id: F-053
title: "workflow list's state walk does not apply the transitions after memory.add in the same phase"
kind: defect
status: open
wingfoil_version: 0.3.2
answered_by: []
---

New note (task-117). From this repository's known behaviour W-16
(`docs/wingfoil-known-behaviours.md`; task-112, the pin bump to 0.3.2) and the known-noise list of
its `engine-practice` directive: `workflow list` warns `W_PHASE_EXIT_STATE_UNDETERMINED` on five
phases of this repository's delivery loops and of its `pack-release-cycle`, workflows that run as
declared. Reduced to WingFoil alone, the walk keeps an element at `draft` after a phase that adds it
and then moves it: the `memory.submit` and `memory.approve` that follow `memory.add` in the same
phase are not applied, so the next phase's first transition is judged from the wrong state.

## Observed

WingFoil 0.3.2 (`6de2e13c`), installed from npm, pinned by this repository's lockfile, in two
scratch projects (`git init`, `wingfoil init --template Kanban --no-interactive`, then the files
below committed). In each, `workflow list --format json` reports `"diagnostics":[]` before the
change. The outputs below are excerpts: long lines wrapped, the JSON reduced to its `diagnostics`.

**(a)** `task` given a machine of its own in `.wingfoil/memory.yaml` (Kanban's default machine
raises nothing), and a sub included in `workflows.yaml`:

```yaml
# .wingfoil/memory.yaml, under types.task
    states:
      sequence: [ draft, pending, backlog, in-progress, in-review, approved ]
      gates:
        pending: { reject: draft }
        in-review: { reject: in-progress }
```

```yaml
# .wingfoil/workflows/custom/loop.yaml
name: loop
kind: sub
description: "A task through its gates"
version: 1
element: task
phases:
  - name: plan
    description: Add the task, submit it, the approver accepts it.
    role: developer
    actions:
      - 'memory.add(type: task)'
      - memory.submit            # draft → pending
      - memory.approve           # pending → backlog
  - name: build
    description: Start the work.
    role: developer
    actions:
      - memory.submit            # backlog → in-progress
  - name: review
    description: Submit the work, the approver accepts it.
    role: developer
    actions:
      - memory.submit            # in-progress → in-review
      - memory.approve           # in-review → approved
```

```
$ wingfoil workflow list --format json                                           # exit 0
  "diagnostics": [ { "code": "W_PHASE_EXIT_STATE_UNDETERMINED", "severity": "warning",
    "file": "workflows/custom/loop.yaml", "path": "phases[2].actions[0]",
    "message": "cannot apply 'memory.submit' to task from state 'pending': illegal `submit` from
    \"pending\": a `gates` state — its forward edge requires `approve`, not `submit`" } ]
```

The walk takes `plan` as leaving the task at `draft`, `build`'s `submit` as `draft → pending`, then
refuses `review`'s `submit` from `pending`; declared in order, the three phases end at `approved`.

**(b)** Kanban's default machines, and a sub bound to `task`, included in `workflows.yaml`, that
captures a decision-log:

```yaml
# .wingfoil/workflows/custom/capture.yaml
name: capture
kind: sub
description: "A decision-log captured and ruled for a task"
version: 1
element: task
phases:
  - name: record
    description: Add a decision-log and submit it.
    role: developer
    actions:
      - 'memory.add(type: decision-log)'
      - memory.submit            # draft → pending
  - name: rule
    description: The approver rules the decision-log.
    role: developer
    actions:
      - memory.approve           # pending → approved
```

```
$ wingfoil workflow list --format json                                           # exit 0
  "diagnostics": [ { "code": "W_PHASE_EXIT_STATE_UNDETERMINED", "severity": "warning",
    "file": "workflows/custom/capture.yaml", "path": "phases[1].actions[0]",
    "message": "cannot apply 'memory.approve' to task from state 'draft': illegal `approve` from
    \"draft\": not a `gates` state — `approve` is only legal from a gate" } ]
```

Here the `approve` is applied to the workflow's element, `task`, though the element the phase
before added and submitted is the decision-log, and the task is taken to stand at `draft`.

## Expected

The walk applies a phase's actions in their order, the ones after `memory.add` included, so that
(a) reports nothing; and a transition that follows the `memory.add` of another type acts on the
element added, not on the workflow's own (as `produces` already names its owner, WingFoil dl-104
D3), so that (b) reports nothing. Where the walk cannot tell which element an action moves, a way
for the workflow to say it (for example `memory.approve(type: decision-log)`) instead of a warning
on a workflow that runs as declared.
