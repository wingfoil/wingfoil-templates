<!-- generated:begin title -->
# Forge fixture

A test fixture, never published: a governance pack that binds its two forge tokens, one to a run vector and one by hand, so that the bindings fragment and a parameter's match reach WingFoil's releases through a composition with base alone.

Axis: governance
<!-- generated:end title -->

## When to use it

Never: a test fixture of wingfoil-templates, never published.

## Install and update

> **Temporary:** these hand steps are replaced by WingFoil's commands once a release provides them.

See the [Install block][install] of the catalog.

[install]: https://github.com/wingfoil/wingfoil-templates/blob/main/CATALOG.md#install

It is not installed: it exists only under tests/fixtures/. A composition that composes it gets
`.wingfoil/workflows/bindings.yaml` binding `forge.open_pr` and `forge.merge_pr` (spec-004 §3).

<!-- generated:begin composition -->
## Composition

- **Requires:** `base@^2`
- **Conflicts:** none
- **Formats:** `bindings` 1, `workflow` 1
- **Requires capabilities:** `workflow-engine`
- **Declares:**
  - Memory types: none
  - roles: none
  - states: none
  - workflows: `forge-flow`
<!-- generated:end composition -->

<!-- generated:begin what-it-adds -->
## What it adds

### Workflows

- `forge-flow` (main)
  - `open`, role `facilitator`
  - `merge`, role `approver`, gate `approver`

### Memory types

None.

### Directives

None.

### Fragments

- `bindings`

### Memory templates

None.
<!-- generated:end what-it-adds -->

<!-- generated:begin parameters -->
## Parameters

| Name | Type | Default | Description |
|---|---|---|---|
| `integration_branch` | string | `main` | The branch an item is merged into |
<!-- generated:end parameters -->

## Examples

None: a test fixture.

## Sources and adaptations

None: written for this catalog.

## Versions

- [Changelog](CHANGELOG.md)
- [Catalog entry](https://github.com/wingfoil/wingfoil-templates/blob/main/CATALOG.md#pack-governance-forge-fixture)
