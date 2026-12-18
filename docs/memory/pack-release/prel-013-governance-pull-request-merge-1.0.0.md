---
id: prel-013-governance-pull-request-merge-1.0.0
type: pack-release
title: "governance/pull-request-merge 1.0.0"           # "<axis>/<name> <version>"
status: draft
pack: "pack-governance-pull-request-merge"            # the pack element id (pack-<axis>-<name>)
version: "1.0.0"         # the semver being published
bump: "major"            # major | minor | patch (pack-semver directive)
wingfoil: ">=0.3.0 <=0.3.2"        # COMPUTED from compat.yaml (formats + capabilities), e.g. ">=0.4.0 <0.6.0"; never chosen by hand (dl-002)
line: "current"            # the maintained line: current, or <major>.x for an N-1 maintenance line (dl-002)
tags: ["packs","governance","pull-request","github"]
---

## Changes

The first version of `governance/pull-request-merge` (dl-049's `pack-ingest`, plan-096; plan-104's
`charter`; plan-105's `design`, spec-004; plan-106 and plan-107, the format-3 checks and the
bindings; plan-108's `author` with plan-109; plan-110's `first-release`, with plan-113), shipping:
- task-125: the pack: the roles fragment; the bindings fragment, binding the forge's operations to
  GitHub's CLI (`gh`); the directive `pull-request-merge`; the workflows `pull-request-loop` and
  `pull-request-integration`, and, with `software@^1`, `pull-request-bug-loop` and
  `pull-request-bug-integration`; the parameter `integration_branch` (default `main`); the extras
  the project adds by hand, the gate's CI file `github/workflows/pull-request-gate.yml`, its script
  `scripts/pull-request-gate.mjs` and `github/pull_request_template.md`; its README, the examples
  `base-only`, `with-kanban` and `with-scrum`, and the presets `pull-request` and
  `kanban-pull-request`;
- task-127: the fake forge and its contract test, against recorded outputs of `gh`;
- task-128: the evidence: the offline end-to-end script, the `check:runs` scenario
  (`pull-request-merge.yaml`) and the adoption run once per `init` template
  (`adoption-pull-request-merge.yaml`, dl-032 E3);
- task-126 (plan-109, tooling): the reject step in `check:runs`, which the scenario's rejected item
  needs;
- task-130: the live run against GitHub (the charter's Live run [E]), the fake forge's outputs
  recorded at it and the README's wording read against it.

Each item reaches the integration branch through a pull request: opened once the item is
`in-review`, checked by the gate against the approver's approval and the gate's record, and merged
with a merge commit, so that the history after the merge is the one a local merge with no
fast-forward would leave.

Requires `base@^2`, published as 2.1.0, with `requires_capabilities: [workflow-engine]`; conflicts
with none. It is the first published pack at `format: 3` and the first with a bindings fragment
(spec-004): the catalog moved to `format: 3` before its first format-3 version (plan-110 point 2,
`891fc9fe`), and `publish:pack` writes `catalog-index.json` at format 3 once it lists a version with
`pack_format` 3 (plan-106 ruling C). The two presets are new; `classic-scrum` and `classic-kanban`
are unchanged and the pack is optional.

**Class: `major`**: a first version (`pack-semver`; plan-110 ruling 1). `pack.yaml` reads `version:
1.0.0`, unchanged. `CHANGELOG.md`'s `1.0.0` entry begins with a whole sentence, the tag's annotation
(`publish:pack` takes that line only): `- 1.0.0: first version: each item reaches its integration
branch through a gated pull request.`

`pack.yaml`'s `formats` (`roles` 1, `workflow` 1, `directive` 1, `bindings` 1) and
`requires_capabilities` give the range computed from `compat.yaml`: `>=0.3.0 <=0.3.2`, its floor at
0.3.0 since 0.2.2 reads no `bindings` and provides no `workflow-engine`, its top the newest release
listed; the matrix runs on 0.3.0 and 0.3.2 (plan-110's rehearsal, `publish:pack`'s publication run;
to be confirmed by the dry run at `validate`). The README's "Install and update" keeps spec-002
§2.3's temporary mark: no release in `compat.yaml` provides `pack-install` (CB-3).

No private projects' check (plan-110 ruling 9): the pack is optional, no private project composes
it, and its release changes nothing they compose. No notice at this tag and no note to WingFoil
(plan-110 ruling 13).

At `publish`, `publish:pack` adds `governance/pull-request-merge` with its first version in
`catalog.yaml` and regenerates `CATALOG.md` and `catalog-index.json`; the approver runs it with
`--report` and the atomic push (plan-110 point 10). The presets' entries follow in one commit right
after `publish`, before `activate` (plan-110 ruling 6). CB-6's live check then reads `latest:
1.0.0`, the range, and the pack's README and `pack.yaml` at
`refs/tags/governance/pull-request-merge@1.0.0`.

## Validation

<!-- The compatibility matrix: every WingFoil version tested, every preset composed, the
     determinism double-run, with the commands and their exit codes. -->

## Publication

<!-- The tag (<catalog pack id>@<version>, dl-004), the commit, the catalog.yaml digest. -->

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-18, `prepare` (plan-110 step 6): added by `memory add` (`36c7c009`); `pack`, `version`,
  `bump`, `wingfoil` and `line` filled by editing the draft (W-02); Changes written; the CHANGELOG's
  `1.0.0` entry read, its first line a whole sentence, unchanged; the README's "Install and update"
  checked against `compat.yaml` (CB-3: the temporary mark kept, no release provides `pack-install`);
  the range read from `compat.yaml` against `pack.yaml`'s `formats` and `requires_capabilities`, as
  plan-110's rehearsal's `publish:pack` computed it.
