<!-- generated:begin title -->
# Pull request merge

Each item of a WingFoil project on GitHub reaches its integration branch through a pull request: opened once the item is in review, checked against the approver's approval and the gate's record, and merged with a merge commit, so that the history after the merge is the one a local merge with no fast-forward would leave.

Axis: governance
<!-- generated:end title -->

## When to use it

A stub (task-125's Design): the build writes when to use the pack and when not, and the adoption
profiles of its presets, "Code reviewer" and "Team developer".

## Install and update

> **Temporary:** these hand steps are replaced by WingFoil's commands once a release provides them.

See the [Install block][install] of the catalog.

[install]: https://github.com/wingfoil/wingfoil-templates/blob/main/CATALOG.md#install

A stub (task-125's Design): the build writes the hand steps, each extra with its target among
them.

<!-- generated:begin composition -->
## Composition

- **Requires:** `base@^2`
- **Conflicts:** none
- **Formats:** `bindings` 1, `directive` 1, `roles` 1, `workflow` 1
- **Requires capabilities:** `workflow-engine`
- **Declares:**
  - Memory types: none
  - roles: none
  - states: none
  - workflows: `pull-request-integration`, `pull-request-loop`
  - workflows only with `software`: `pull-request-bug-integration`, `pull-request-bug-loop`
<!-- generated:end composition -->

<!-- generated:begin what-it-adds -->
## What it adds

### Workflows

- `pull-request-integration` (sub)
  - `open`, role `product-owner`
  - `gate`, role `product-owner`
  - `merge`, role `product-owner`
- `pull-request-loop` (main)
  - `integrate`, includes `pull-request-integration`
- `pull-request-bug-integration` (sub), only with `software`
  - `open`, role `developer`
  - `gate`, role `developer`
  - `merge`, role `developer`
- `pull-request-bug-loop` (main), only with `software`
  - `integrate-bugs`, includes `pull-request-bug-integration`

### Memory types

None.

### Directives

- `pull-request-merge`: —

### Fragments

- `bindings`
- `roles`

### Memory templates

None.
<!-- generated:end what-it-adds -->

<!-- generated:begin parameters -->
## Parameters

| Name | Type | Default | Description |
|---|---|---|---|
| `integration_branch` | string | `main` | The branch an item's pull request is merged into |
<!-- generated:end parameters -->

## Examples

### base-only

Fixture: tests/fixtures/examples/pull-request-merge/base-only/

A stub (task-125's Design): the build writes the situation, what the project gets and how one item
runs.

### with-kanban

Fixture: tests/fixtures/examples/pull-request-merge/with-kanban/

A stub (task-125's Design), as above.

### with-scrum

Fixture: tests/fixtures/examples/pull-request-merge/with-scrum/

A stub (task-125's Design), as above.

## Sources and adaptations

A stub (task-125's Design): the build writes dl-049, spec-004 and the charter's four adaptations.

## Versions

- [Changelog](CHANGELOG.md)
- [Catalog entry][catalog-entry]

[catalog-entry]: https://github.com/wingfoil/wingfoil-templates/blob/main/CATALOG.md#pack-governance-pull-request-merge
