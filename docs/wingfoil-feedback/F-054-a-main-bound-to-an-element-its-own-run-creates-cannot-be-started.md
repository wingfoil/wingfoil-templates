---
id: F-054
title: "A main bound to the element its own run creates cannot be started"
kind: gap
status: open
wingfoil_version: 0.3.2
answered_by: []
---

New note (task-117). From this repository's known behaviour W-17
(`docs/wingfoil-known-behaviours.md`; task-112, the pin bump to 0.3.2): `workflow start` asks for an
existing element, so a main whose run creates its element cannot be started. This repository's
`pack-release` and `pack-cycle` › `first-release` therefore run `pack-release-cycle` by hand,
without an include (the approver's ruling of 2026-12-01).

## Observed

WingFoil 0.3.2 (`6de2e13c`), installed from npm, in a scratch project (`git init`, `wingfoil init
--template Kanban --no-interactive`), a main bound to `task` whose first phase adds the task,
included in `workflows.yaml` and committed (the outputs below are excerpts, the JSON reduced to the
fields named):

```yaml
# .wingfoil/workflows/custom/make.yaml
name: make
kind: main
description: "Make one task, from its creation to its end"
version: 1
element: task
phases:
  - name: create
    description: Add the task and submit it.
    role: developer
    actions:
      - 'memory.add(type: task)'
      - memory.submit            # draft → pending
  - name: accept
    description: The approver accepts it.
    role: developer
    actions:
      - memory.approve           # pending → approved
```

```
$ wingfoil workflow list --format json      # exit 0; {"name": "make", "startable": true, …, "executableNow": true}
$ wingfoil workflow start make
error: workflow 'make' needs a task element: give --element task:<id>          # exit 1
$ wingfoil workflow start make --element task:task-001-x
error: element not found: task:task-001-x                                      # exit 1
```

`workflow list` calls the main startable and executable now, and neither form starts it: the
element does not exist until the run's first phase adds it. (`workflow list` also warns
`W_PHASE_EXIT_STATE_UNDETERMINED` on `accept`, the walk of F-053.)

## Expected

`workflow start` of a main whose element is created by its own first phase starts with no element
and binds the run to the element that phase's `memory.add` creates; or `workflow list` says that
such a main cannot be started, instead of calling it startable.
