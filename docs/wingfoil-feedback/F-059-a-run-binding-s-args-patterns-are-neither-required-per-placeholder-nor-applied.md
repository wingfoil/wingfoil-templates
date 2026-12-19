---
id: F-059
title: "A run binding's args patterns are neither required per placeholder nor applied"
kind: defect
status: open
wingfoil_version: 0.3.2
answered_by: []
---

New note (plan-114). First read at plan-105 step 2, in WingFoil 0.3.2's installed code, while
this repository designed the bindings a pack ships (spec-004); reproduced at plan-114's `capture`
with WingFoil alone. `dist/workflow/bindings.js` describes `args` as "one declared pattern per
interpolated placeholder", and checks only that each pattern compiles: a placeholder with no
pattern, a pattern naming no placeholder and a value that fails its pattern all pass, and `workflow
next` prints the resolved argument vector with no diagnostic. Recorded as W-23.

## Observed

WingFoil 0.3.2 (`6de2e13c`), a project from `wingfoil init --template Kanban`, with this workflow
added under `.wingfoil/workflows/custom/`, included in `workflows.yaml`, and the files of each case
committed (0.3.2 reads a workflow and its bindings from `HEAD` only; uncommitted, the bindings are
reported `W_UNCOMMITTED_INPUTS` and the workflow cannot be started):

```yaml
# .wingfoil/workflows/custom/tag-release.yaml
format: 1
name: tag-release
kind: main
description: "Tag a release"
version: 1
phases:
  - name: tag
    role: product-owner
    actions: ['release.tag(name: "v1 && rm -rf x")']
```

Case 1, a value that fails its pattern:

```yaml
# .wingfoil/workflows/bindings.yaml
format: 1
actions:
  release.tag:
    run: ["git", "tag", "{name}"]
    args:
      name: "^v[0-9]+\\.[0-9]+\\.[0-9]+$"
```

```
$ wingfoil workflow list --format json      # exit 0, "diagnostics": []
$ wingfoil workflow start tag-release       # exit 0
$ wingfoil workflow next
workflow: tag-release (tag-release-1-plan)
next step: tag-release.tag
  …
  actions:
    - release.tag(name: "v1 && rm -rf x") [run: git tag v1 && rm -rf x]
  evidence missing: record (finalizable)
```

Case 2, in the same run, the bindings replaced and committed: no pattern for `{name}` and a
pattern for a placeholder the vector does not hold:

```yaml
# .wingfoil/workflows/bindings.yaml
format: 1
actions:
  release.tag:
    run: ["git", "tag", "{name}"]
    args:
      version: "^v[0-9]+$"
```

```
$ wingfoil workflow list --format json      # exit 0, "diagnostics": []
$ wingfoil workflow next
    - release.tag(name: "v1 && rm -rf x") [run: git tag v1 && rm -rf x]
```

The vector is never passed to a shell (`dl-090` Q3 (a)), so the value stays one argument; but the
pattern is the only place a binding states what its argument may be, and nothing reads it. Nothing
runs a binding in v0.3; an engine that runs bindings would run `git tag` with an argument its
author's pattern refuses.

## Expected

- The loader refuses (or warns on) a `run` placeholder with no `args` pattern and an `args` key
  that names no placeholder of the vector, as the schema's own description says ("one declared
  pattern per interpolated placeholder").
- Following from that declared contract (a gap in 0.3.2 more than a defect, since nothing runs a
  binding yet): `workflow next` and `workflow show` check each filled value against its pattern
  and report a failure (a diagnostic naming the token, the placeholder and the pattern), and the
  engine that runs bindings refuses to run the vector.
