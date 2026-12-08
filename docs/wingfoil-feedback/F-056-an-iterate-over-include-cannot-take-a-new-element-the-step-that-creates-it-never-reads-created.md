---
id: F-056
title: "An iterate_over include cannot take a new element: the step that creates it never reads created"
kind: gap
status: open
wingfoil_version: 0.3.2
answered_by: []
---

New note (plan-097). From this repository's assessment of a runner that launches only the
frontier steps of engine runs: its tooling tasks would run through `tooling-change` (a main whose
one phase iterates `tooling-delivery` over the tasks with no pack), started on WingFoil's engine.
On 0.3.2 that path cannot carry a new task. Continues F-054 (W-17): W-17's workaround, an include,
does not carry a new element either when the include iterates over a Memory type. Recorded as W-22.

## Observed

WingFoil 0.3.2 (`6de2e13c`), this repository's configuration at `38081201` on a throwaway branch
(the ids below are that branch's, not this repository's elements), its
`tooling-change` given a status entry filter (version 5) and its plan added with `memory add` and
its fields filled by hand (F-038), then submitted:

```yaml
# tooling-change (excerpt)
phases:
  - name: deliver
    iterate_over: task
    where: { pack: "", status: [draft, pending, backlog, in-progress, in-review, approved] }
    include: tooling-delivery
# tooling-delivery's first phase (excerpt)
  - name: plan
    role: product-owner
    actions:
      - 'memory.add(type: task)'
      - memory.submit            # draft → pending
      - memory.approve           # pending → backlog (approver)
    approval: { by_role: approver }
```

```
$ wingfoil workflow status
* plan-098-tooling-change-try (tooling-change) — active, complete
    phases: deliver complete (no elements matched the iterate_over filter)
$ wingfoil memory add --type task --title "try task" --workflow plan-098-tooling-change-try \
    --step tooling-delivery.plan
error: step 'tooling-delivery.plan' is not on the frontier of plan-098-tooling-change-try   # exit 1
$ wingfoil memory add --type task --title "try task"                                        # exit 0
$ wingfoil workflow status
    phases: deliver current (eligible 1)
      - tooling-delivery.plan@task:task-119-try-task (product-owner; missing: record)
$ wingfoil workflow adopt plan-098-tooling-change-try \
    --step "tooling-delivery.plan@task:task-119-try-task" --element task:task-119-try-task \
    --reason try                                                                            # exit 0
$ wingfoil workflow next plan-098-tooling-change-try
  evidence missing: created
$ wingfoil workflow finalize plan-098-tooling-change-try --dry-run
error: phase 'tooling-delivery.plan' completes from its evidence: created                  # exit 1
$ wingfoil memory add --type task --title "second" --workflow plan-098-tooling-change-try \
    --step "tooling-delivery.plan@task:task-119-try-task"                                   # exit 0
$ wingfoil workflow status
      - tooling-delivery.plan@task:task-119-try-task (product-owner; missing: created)
      - tooling-delivery.plan@task:task-120-second (product-owner; missing: record)
$ wingfoil workflow finalize plan-098-tooling-change-try --dry-run                    # exit 1
```

The form `workflow next` suggests (`--step tooling-delivery.plan@task:<id>`) creates a second task,
credits it to the first task's iteration (its step moving from "missing: record" to "missing:
created") and makes the new task an iteration of its own; the step still cannot complete.

`workflow status --format json` lists the task in the instance's `created`, while the step still
lacks it. Without `memory.add` in `plan`, every past task whose state is beyond `plan` and `design`
reads as entered (93 here), whatever the entry filter, and their next steps return to the frontier.

## Expected

The step that creates an iteration's element can record it: `memory add --workflow <plan> --step
<sub>.<phase>` accepted for an `iterate_over` phase whose element does not exist yet (the new
element becoming that iteration), or `workflow adopt` satisfying the step's `created` evidence and
not only the instance's. And a run whose `iterate_over` phase matches no element reads waiting, not
complete, so that an open run is not ended before its first element. And an entered iteration stays
subject to the phase's `where`: a past element the filter excludes (93 `done` tasks here) is not
entered.
