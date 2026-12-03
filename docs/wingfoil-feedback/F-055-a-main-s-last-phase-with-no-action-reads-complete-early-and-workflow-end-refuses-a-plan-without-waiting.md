---
id: F-055
title: "A main's last phase with no action reads complete before its work, and workflow end refuses a plan with no waiting state"
kind: gap
status: open
wingfoil_version: 0.3.2
answered_by: []
---

New note (task-118). From dl-058 Q8 (plan-095, this repository's first run of `base`'s
`governance-evolution` on WingFoil's engine): (a) the run's last phase, `apply`, read complete as
soon as its `approve` was, before the change it applies; (b) the run's plan could not be closed by
`workflow end`. This repository reads (a) as `workflow status` noise until the plan's close and
closes such a plan with `memory submit` (its known behaviours W-20 and W-21). (b) continues F-033
and F-025 (W-07), which were about a plan that is no workflow instance: here the plan is an engine
run's, its `waiting` state removed by the project's own override of the type (the override F-033's
gap called for, dl-055 Q4).

## Observed

WingFoil 0.3.2 (`6de2e13c`), installed from npm, in a scratch project (`git init`, `wingfoil init
--template Kanban --no-interactive`), a `README.md` committed and this main included in
`workflows.yaml` (the outputs below are excerpts):

```yaml
# .wingfoil/workflows/custom/two-step.yaml
name: two-step
kind: main
description: "A first phase that does the work, a last phase with no action"
version: 1
phases:
  - name: work
    description: "Do the work."
    role: developer
    actions:
      - agent.execute
  - name: apply
    description: "Apply the change; its produces already exist."
    role: developer
    produces:
      - README.md
```

**(a) The last phase reads complete before its work.**

```
$ wingfoil workflow start two-step                # exit 0
started two-step as two-step-1-plan (active)
$ wingfoil workflow finalize two-step-1-plan       # exit 0
finalized: two-step.work (…)
no next step
$ wingfoil workflow status
* two-step-1-plan (two-step) — active, complete
    phases: work complete, apply complete
$ wingfoil workflow finalize two-step-1-plan
error: no next step: workflow 'two-step' is complete                  # exit 1
```

`apply` has no action and its `produces` exist before the run starts, so nothing distinguishes the
phase's work being done from it never having started; `workflow finalize` then cannot record it.
With the composed `plan` (`waiting: [active]`), `workflow end` ends the run.

**(b) `workflow end` refuses a plan whose type has no `waiting` state.** The same project, `plan`'s
`waiting: [ active ]` removed from `memory.yaml` and committed, a second run started and its
`work` finalized (`workflow status`: `active, complete`):

```
$ wingfoil workflow end two-step-1-2-plan
error: illegal transition active -> (none) for type 'plan'
  docs/memory/plan/two-step/two-step-1-2-plan.md: only a `waiting` state followed by another
  `sequence` state can be finalized (spec-001); 'active' is not one                # exit 1
$ wingfoil memory submit two-step-1-2-plan         # exit 0; status: done
$ wingfoil workflow status
no open workflows
```

## Expected

(a) A phase whose only evidence is `produces` that exist before the run reads complete only once
it is recorded (`workflow finalize`), or `workflow list` warns that such a phase can never be
current. (b) `workflow end` closes a complete run whose plan's type has no `waiting` state, moving
the plan along its `sequence`, or says that `memory submit` is the way, instead of an illegal
transition.
