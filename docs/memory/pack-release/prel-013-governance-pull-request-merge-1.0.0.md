---
id: prel-013-governance-pull-request-merge-1.0.0
type: pack-release
title: "governance/pull-request-merge 1.0.0"           # "<axis>/<name> <version>"
status: released
pack: "pack-governance-pull-request-merge"            # the pack element id (pack-<axis>-<name>)
version: "1.0.0"         # the semver being published
bump: "major"            # major | minor | patch (pack-semver directive)
wingfoil: ">=0.3.0 <=0.3.2"        # COMPUTED from compat.yaml (formats + capabilities), e.g. ">=0.4.0 <0.6.0"; never chosen by hand (dl-002)
line: "current"            # the maintained line: current, or <major>.x for an N-1 maintenance line (dl-002)
tags: ["packs","governance","pull-request","github"]
---

## Changes

The first version of `governance/pull-request-merge` (dl-049's `pack-ingest`, plan-096; plan-104's
`charter`; plan-105's `design`, spec-004; plan-106's format-3 checks and bindings, task-122 and
task-123; plan-107's `bindings-exit` in a pack release's checks, task-124; plan-108's `author` with
plan-109; plan-110's `first-release`, with plan-113), shipping:
- task-125: the pack: the roles fragment; the bindings fragment, binding the forge's operations to
  GitHub's CLI (`gh`); the directive `pull-request-merge`; the workflows `pull-request-loop` and
  `pull-request-integration`, and, with `software@^1` (optional, published as 1.1.0),
  `pull-request-bug-loop` and `pull-request-bug-integration`; the parameter `integration_branch`
  (default `main`); the extras the project adds by hand, the gate's CI file
  `github/workflows/pull-request-gate.yml`, its script `scripts/pull-request-gate.mjs` and
  `github/pull_request_template.md`; its README, the examples `base-only`, `with-kanban` and
  `with-scrum`, and the presets `pull-request` and `kanban-pull-request`;
- task-127: the fake forge and its contract test, against outputs of `gh` recorded from a public
  repository and, for `pr create` and `pr merge`, written by hand until task-130;
- task-128: the evidence: the offline end-to-end script, the `check:runs` scenario
  (`pull-request-merge.yaml`) and the adoption run once per `init` template
  (`adoption-pull-request-merge.yaml`, dl-032 E3);
- task-126 (plan-109, tooling): the reject step in `check:runs`, which the scenario's rejected item
  needs;
- task-130: the live run against GitHub (the charter's Live run [E]) in the sandbox
  `wingfoil/pull-request-merge-sandbox` (plan-110 point 5); the fake forge's hand-written outputs
  replaced by those recorded there, the fake unchanged; the README's "When to use it" and install
  step 6 reworded to what the run showed, ruled by the approver at the task's approval;
- task-131 (plan-113, tooling): `llms.txt` names no index format and the root index's test reads its
  format from the index, which the index at format 3 needs.

Each item reaches the integration branch through a pull request: opened once the item is
`in-review`, checked by the gate against the approver's approval and the gate's record, and merged
with a merge commit, so that the history after the merge is the one a local merge with no
fast-forward would leave.

Requires `base@^2`, published as 2.1.0, with `requires_capabilities: [workflow-engine]`; conflicts
with none. It is the first published pack at `format: 3`, the first with a bindings fragment, with
extras and with a parameter's `match` (spec-004): the catalog moved to `format: 3` by hand before
its first format-3 version (plan-110 point 2 (a), `891fc9fe`, with the erratum of spec-001 §5 and
§11 and spec-004 §3.5; plan-106 ruling B), and `publish:pack` writes `catalog-index.json` at format
3 once it lists a version with `pack_format` 3 (plan-106 ruling C). The two presets are new;
`classic-scrum` and `classic-kanban` are unchanged and the pack is optional.

**Class: `major`**: a first version (`pack-semver`; plan-110 point 1). `pack.yaml` reads `version:
1.0.0`, unchanged. `CHANGELOG.md`'s `1.0.0` entry begins with a whole sentence, the tag's annotation
(`publish:pack` takes that line only): `- 1.0.0: first version: each item reaches its integration
branch through a gated pull request.`

`pack.yaml`'s `formats` (`roles` 1, `workflow` 1, `directive` 1, `bindings` 1) and
`requires_capabilities` give the range computed from `compat.yaml`: `>=0.3.0 <=0.3.2`, its floor at
0.3.0 since 0.2.2 accepts no format key, reads no `bindings` and provides no `workflow-engine`
(`src/range.ts`), its top the newest release listed; the matrix runs on 0.3.0 and 0.3.2 (plan-110's
rehearsal, `publish:pack`'s publication run; to be confirmed by the dry run at `validate`). The
gate's CI file sets `WINGFOIL_VERSION: 0.3.2`, which the project changes to the release it pins
(README step 5), inside the range. The README's "Install and update" keeps spec-002 §2.3's temporary
mark: no release in `compat.yaml` provides `pack-install` (CB-3).

No private projects' check (plan-110 point 9): the pack is optional, no private project composes it,
and its release changes nothing they compose; the owed row "The private projects' check scripted"
stays untriggered. No notice at this tag and no note to WingFoil (plan-110 point 13).

At `publish`, `publish:pack` adds `governance/pull-request-merge` with its first version in
`catalog.yaml` and regenerates `CATALOG.md` and `catalog-index.json`; the approver runs it with
`--report` and the atomic push (plan-110 point 10). CB-6's live check then reads `latest: 1.0.0`,
the range, and the pack's README and `pack.yaml` at `refs/tags/governance/pull-request-merge@1.0.0`
(plan-110 point 10). The presets' entries follow in one commit right after `publish`, before
`activate`, and `catalog-index.json` (raw and Pages) is then read filtered to the two preset ids
(plan-110 point 6).

## Validation

- Commit: `e773447053b98ad6ca6f2ade3ad5e8253b0ac77a`
- Command: `npm run validate:publication -- --evidence`
- Mode: publication
- Exit code: 0
- WingFoil releases: 0.3.0, 0.3.2
- Compositions: presets/classic-kanban.yaml, presets/classic-scrum.yaml,
  presets/kanban-pull-request.yaml, presets/pull-request.yaml,
  tests/fixtures/examples/base/core-records/example.yaml,
  tests/fixtures/examples/base/release-folders-lean/example.yaml,
  tests/fixtures/examples/base/release-folders/example.yaml,
  tests/fixtures/examples/feedback/added-outcome/example.yaml,
  tests/fixtures/examples/feedback/defaults/example.yaml,
  tests/fixtures/examples/feedback/with-software/example.yaml,
  tests/fixtures/examples/kanban/defaults/example.yaml,
  tests/fixtures/examples/kanban/team-limits/example.yaml,
  tests/fixtures/examples/pull-request-merge/base-only/example.yaml,
  tests/fixtures/examples/pull-request-merge/with-kanban/example.yaml,
  tests/fixtures/examples/pull-request-merge/with-scrum/example.yaml,
  tests/fixtures/examples/scrum/defaults/example.yaml,
  tests/fixtures/examples/scrum/release-folders-lean/example.yaml,
  tests/fixtures/examples/software/defaults/example.yaml,
  tests/fixtures/examples/software/release-folders-lean/example.yaml,
  tests/fixtures/examples/wingfoil-dogfood/defaults/example.yaml,
  tests/fixtures/examples/wingfoil-dogfood/with-software/example.yaml

Report:

```text
schemas: checked 13 files, 0 problems
lint: checked 119 files, 0 problems
index: checked 10 files, 0 not up to date
composition presets/classic-kanban.yaml: composed twice, 36 files, byte-identical
composition presets/classic-scrum.yaml: composed twice, 37 files, byte-identical
composition presets/kanban-pull-request.yaml: composed twice, 42 files, byte-identical
composition presets/pull-request.yaml: composed twice, 20 files, byte-identical
composition tests/fixtures/examples/base/core-records/example.yaml: composed twice, 16 files, byte-identical
composition tests/fixtures/examples/base/release-folders-lean/example.yaml: composed twice, 16 files, byte-identical
composition tests/fixtures/examples/base/release-folders/example.yaml: composed twice, 16 files, byte-identical
composition tests/fixtures/examples/feedback/added-outcome/example.yaml: composed twice, 44 files, byte-identical
composition tests/fixtures/examples/feedback/defaults/example.yaml: composed twice, 21 files, byte-identical
composition tests/fixtures/examples/feedback/with-software/example.yaml: composed twice, 45 files, byte-identical
composition tests/fixtures/examples/kanban/defaults/example.yaml: composed twice, 36 files, byte-identical
composition tests/fixtures/examples/kanban/team-limits/example.yaml: composed twice, 36 files, byte-identical
composition tests/fixtures/examples/pull-request-merge/base-only/example.yaml: composed twice, 20 files, byte-identical
composition tests/fixtures/examples/pull-request-merge/with-kanban/example.yaml: composed twice, 42 files, byte-identical
composition tests/fixtures/examples/pull-request-merge/with-scrum/example.yaml: composed twice, 43 files, byte-identical
composition tests/fixtures/examples/scrum/defaults/example.yaml: composed twice, 37 files, byte-identical
composition tests/fixtures/examples/scrum/release-folders-lean/example.yaml: composed twice, 37 files, byte-identical
composition tests/fixtures/examples/software/defaults/example.yaml: composed twice, 37 files, byte-identical
composition tests/fixtures/examples/software/release-folders-lean/example.yaml: composed twice, 37 files, byte-identical
composition tests/fixtures/examples/wingfoil-dogfood/defaults/example.yaml: composed twice, 23 files, byte-identical
composition tests/fixtures/examples/wingfoil-dogfood/with-software/example.yaml: composed twice, 46 files, byte-identical
compositions: 21
matrix presets/classic-kanban.yaml wingfoil@0.3.0 workflow list: pass (publication)
matrix presets/classic-kanban.yaml wingfoil@0.3.0 dna show: pass (publication)
matrix presets/classic-kanban.yaml wingfoil@0.3.0 directives list: pass (publication)
matrix presets/classic-kanban.yaml wingfoil@0.3.2 workflow list: pass (publication)
matrix presets/classic-kanban.yaml wingfoil@0.3.2 dna show: pass (publication)
matrix presets/classic-kanban.yaml wingfoil@0.3.2 directives list: pass (publication)
matrix presets/classic-scrum.yaml wingfoil@0.3.0 workflow list: pass (publication)
matrix presets/classic-scrum.yaml wingfoil@0.3.0 dna show: pass (publication)
matrix presets/classic-scrum.yaml wingfoil@0.3.0 directives list: pass (publication)
matrix presets/classic-scrum.yaml wingfoil@0.3.2 workflow list: pass (publication)
matrix presets/classic-scrum.yaml wingfoil@0.3.2 dna show: pass (publication)
matrix presets/classic-scrum.yaml wingfoil@0.3.2 directives list: pass (publication)
matrix presets/kanban-pull-request.yaml wingfoil@0.3.0 workflow list: pass (publication)
matrix presets/kanban-pull-request.yaml wingfoil@0.3.0 dna show: pass (publication)
matrix presets/kanban-pull-request.yaml wingfoil@0.3.0 directives list: pass (publication)
matrix presets/kanban-pull-request.yaml wingfoil@0.3.2 workflow list: pass (publication)
matrix presets/kanban-pull-request.yaml wingfoil@0.3.2 dna show: pass (publication)
matrix presets/kanban-pull-request.yaml wingfoil@0.3.2 directives list: pass (publication)
matrix presets/pull-request.yaml wingfoil@0.3.0 workflow list: pass (publication)
matrix presets/pull-request.yaml wingfoil@0.3.0 dna show: pass (publication)
matrix presets/pull-request.yaml wingfoil@0.3.0 directives list: pass (publication)
matrix presets/pull-request.yaml wingfoil@0.3.2 workflow list: pass (publication)
matrix presets/pull-request.yaml wingfoil@0.3.2 dna show: pass (publication)
matrix presets/pull-request.yaml wingfoil@0.3.2 directives list: pass (publication)
matrix presets/pull-request.yaml[+software]: skipped, no methodology
matrix tests/fixtures/examples/base/core-records/example.yaml wingfoil@0.3.0 workflow list: pass (publication)
matrix tests/fixtures/examples/base/core-records/example.yaml wingfoil@0.3.0 dna show: pass (publication)
matrix tests/fixtures/examples/base/core-records/example.yaml wingfoil@0.3.0 directives list: pass (publication)
matrix tests/fixtures/examples/base/core-records/example.yaml wingfoil@0.3.2 workflow list: pass (publication)
matrix tests/fixtures/examples/base/core-records/example.yaml wingfoil@0.3.2 dna show: pass (publication)
matrix tests/fixtures/examples/base/core-records/example.yaml wingfoil@0.3.2 directives list: pass (publication)
matrix tests/fixtures/examples/base/release-folders-lean/example.yaml wingfoil@0.3.0 workflow list: pass (publication)
matrix tests/fixtures/examples/base/release-folders-lean/example.yaml wingfoil@0.3.0 dna show: pass (publication)
matrix tests/fixtures/examples/base/release-folders-lean/example.yaml wingfoil@0.3.0 directives list: pass (publication)
matrix tests/fixtures/examples/base/release-folders-lean/example.yaml wingfoil@0.3.2 workflow list: pass (publication)
matrix tests/fixtures/examples/base/release-folders-lean/example.yaml wingfoil@0.3.2 dna show: pass (publication)
matrix tests/fixtures/examples/base/release-folders-lean/example.yaml wingfoil@0.3.2 directives list: pass (publication)
matrix tests/fixtures/examples/base/release-folders/example.yaml wingfoil@0.3.0 workflow list: pass (publication)
matrix tests/fixtures/examples/base/release-folders/example.yaml wingfoil@0.3.0 dna show: pass (publication)
matrix tests/fixtures/examples/base/release-folders/example.yaml wingfoil@0.3.0 directives list: pass (publication)
matrix tests/fixtures/examples/base/release-folders/example.yaml wingfoil@0.3.2 workflow list: pass (publication)
matrix tests/fixtures/examples/base/release-folders/example.yaml wingfoil@0.3.2 dna show: pass (publication)
matrix tests/fixtures/examples/base/release-folders/example.yaml wingfoil@0.3.2 directives list: pass (publication)
matrix tests/fixtures/examples/feedback/added-outcome/example.yaml wingfoil@0.3.0 workflow list: pass (publication)
matrix tests/fixtures/examples/feedback/added-outcome/example.yaml wingfoil@0.3.0 dna show: pass (publication)
matrix tests/fixtures/examples/feedback/added-outcome/example.yaml wingfoil@0.3.0 directives list: pass (publication)
matrix tests/fixtures/examples/feedback/added-outcome/example.yaml wingfoil@0.3.2 workflow list: pass (publication)
matrix tests/fixtures/examples/feedback/added-outcome/example.yaml wingfoil@0.3.2 dna show: pass (publication)
matrix tests/fixtures/examples/feedback/added-outcome/example.yaml wingfoil@0.3.2 directives list: pass (publication)
matrix tests/fixtures/examples/feedback/defaults/example.yaml wingfoil@0.3.0 workflow list: pass (publication)
matrix tests/fixtures/examples/feedback/defaults/example.yaml wingfoil@0.3.0 dna show: pass (publication)
matrix tests/fixtures/examples/feedback/defaults/example.yaml wingfoil@0.3.0 directives list: pass (publication)
matrix tests/fixtures/examples/feedback/defaults/example.yaml wingfoil@0.3.2 workflow list: pass (publication)
matrix tests/fixtures/examples/feedback/defaults/example.yaml wingfoil@0.3.2 dna show: pass (publication)
matrix tests/fixtures/examples/feedback/defaults/example.yaml wingfoil@0.3.2 directives list: pass (publication)
matrix tests/fixtures/examples/feedback/defaults/example.yaml[+software]: skipped, no methodology
matrix tests/fixtures/examples/feedback/with-software/example.yaml wingfoil@0.3.0 workflow list: pass (publication)
matrix tests/fixtures/examples/feedback/with-software/example.yaml wingfoil@0.3.0 dna show: pass (publication)
matrix tests/fixtures/examples/feedback/with-software/example.yaml wingfoil@0.3.0 directives list: pass (publication)
matrix tests/fixtures/examples/feedback/with-software/example.yaml wingfoil@0.3.2 workflow list: pass (publication)
matrix tests/fixtures/examples/feedback/with-software/example.yaml wingfoil@0.3.2 dna show: pass (publication)
matrix tests/fixtures/examples/feedback/with-software/example.yaml wingfoil@0.3.2 directives list: pass (publication)
matrix tests/fixtures/examples/kanban/defaults/example.yaml wingfoil@0.3.0 workflow list: pass (publication)
matrix tests/fixtures/examples/kanban/defaults/example.yaml wingfoil@0.3.0 dna show: pass (publication)
matrix tests/fixtures/examples/kanban/defaults/example.yaml wingfoil@0.3.0 directives list: pass (publication)
matrix tests/fixtures/examples/kanban/defaults/example.yaml wingfoil@0.3.2 workflow list: pass (publication)
matrix tests/fixtures/examples/kanban/defaults/example.yaml wingfoil@0.3.2 dna show: pass (publication)
matrix tests/fixtures/examples/kanban/defaults/example.yaml wingfoil@0.3.2 directives list: pass (publication)
matrix tests/fixtures/examples/kanban/team-limits/example.yaml wingfoil@0.3.0 workflow list: pass (publication)
matrix tests/fixtures/examples/kanban/team-limits/example.yaml wingfoil@0.3.0 dna show: pass (publication)
matrix tests/fixtures/examples/kanban/team-limits/example.yaml wingfoil@0.3.0 directives list: pass (publication)
matrix tests/fixtures/examples/kanban/team-limits/example.yaml wingfoil@0.3.2 workflow list: pass (publication)
matrix tests/fixtures/examples/kanban/team-limits/example.yaml wingfoil@0.3.2 dna show: pass (publication)
matrix tests/fixtures/examples/kanban/team-limits/example.yaml wingfoil@0.3.2 directives list: pass (publication)
matrix tests/fixtures/examples/pull-request-merge/base-only/example.yaml wingfoil@0.3.0 workflow list: pass (publication)
matrix tests/fixtures/examples/pull-request-merge/base-only/example.yaml wingfoil@0.3.0 dna show: pass (publication)
matrix tests/fixtures/examples/pull-request-merge/base-only/example.yaml wingfoil@0.3.0 directives list: pass (publication)
matrix tests/fixtures/examples/pull-request-merge/base-only/example.yaml wingfoil@0.3.2 workflow list: pass (publication)
matrix tests/fixtures/examples/pull-request-merge/base-only/example.yaml wingfoil@0.3.2 dna show: pass (publication)
matrix tests/fixtures/examples/pull-request-merge/base-only/example.yaml wingfoil@0.3.2 directives list: pass (publication)
matrix tests/fixtures/examples/pull-request-merge/base-only/example.yaml[+software]: skipped, no methodology
matrix tests/fixtures/examples/pull-request-merge/with-kanban/example.yaml wingfoil@0.3.0 workflow list: pass (publication)
matrix tests/fixtures/examples/pull-request-merge/with-kanban/example.yaml wingfoil@0.3.0 dna show: pass (publication)
matrix tests/fixtures/examples/pull-request-merge/with-kanban/example.yaml wingfoil@0.3.0 directives list: pass (publication)
matrix tests/fixtures/examples/pull-request-merge/with-kanban/example.yaml wingfoil@0.3.2 workflow list: pass (publication)
matrix tests/fixtures/examples/pull-request-merge/with-kanban/example.yaml wingfoil@0.3.2 dna show: pass (publication)
matrix tests/fixtures/examples/pull-request-merge/with-kanban/example.yaml wingfoil@0.3.2 directives list: pass (publication)
matrix tests/fixtures/examples/pull-request-merge/with-scrum/example.yaml wingfoil@0.3.0 workflow list: pass (publication)
matrix tests/fixtures/examples/pull-request-merge/with-scrum/example.yaml wingfoil@0.3.0 dna show: pass (publication)
matrix tests/fixtures/examples/pull-request-merge/with-scrum/example.yaml wingfoil@0.3.0 directives list: pass (publication)
matrix tests/fixtures/examples/pull-request-merge/with-scrum/example.yaml wingfoil@0.3.2 workflow list: pass (publication)
matrix tests/fixtures/examples/pull-request-merge/with-scrum/example.yaml wingfoil@0.3.2 dna show: pass (publication)
matrix tests/fixtures/examples/pull-request-merge/with-scrum/example.yaml wingfoil@0.3.2 directives list: pass (publication)
matrix tests/fixtures/examples/scrum/defaults/example.yaml wingfoil@0.3.0 workflow list: pass (publication)
matrix tests/fixtures/examples/scrum/defaults/example.yaml wingfoil@0.3.0 dna show: pass (publication)
matrix tests/fixtures/examples/scrum/defaults/example.yaml wingfoil@0.3.0 directives list: pass (publication)
matrix tests/fixtures/examples/scrum/defaults/example.yaml wingfoil@0.3.2 workflow list: pass (publication)
matrix tests/fixtures/examples/scrum/defaults/example.yaml wingfoil@0.3.2 dna show: pass (publication)
matrix tests/fixtures/examples/scrum/defaults/example.yaml wingfoil@0.3.2 directives list: pass (publication)
matrix tests/fixtures/examples/scrum/release-folders-lean/example.yaml wingfoil@0.3.0 workflow list: pass (publication)
matrix tests/fixtures/examples/scrum/release-folders-lean/example.yaml wingfoil@0.3.0 dna show: pass (publication)
matrix tests/fixtures/examples/scrum/release-folders-lean/example.yaml wingfoil@0.3.0 directives list: pass (publication)
matrix tests/fixtures/examples/scrum/release-folders-lean/example.yaml wingfoil@0.3.2 workflow list: pass (publication)
matrix tests/fixtures/examples/scrum/release-folders-lean/example.yaml wingfoil@0.3.2 dna show: pass (publication)
matrix tests/fixtures/examples/scrum/release-folders-lean/example.yaml wingfoil@0.3.2 directives list: pass (publication)
matrix tests/fixtures/examples/software/defaults/example.yaml wingfoil@0.3.0 workflow list: pass (publication)
matrix tests/fixtures/examples/software/defaults/example.yaml wingfoil@0.3.0 dna show: pass (publication)
matrix tests/fixtures/examples/software/defaults/example.yaml wingfoil@0.3.0 directives list: pass (publication)
matrix tests/fixtures/examples/software/defaults/example.yaml wingfoil@0.3.2 workflow list: pass (publication)
matrix tests/fixtures/examples/software/defaults/example.yaml wingfoil@0.3.2 dna show: pass (publication)
matrix tests/fixtures/examples/software/defaults/example.yaml wingfoil@0.3.2 directives list: pass (publication)
matrix tests/fixtures/examples/software/release-folders-lean/example.yaml wingfoil@0.3.0 workflow list: pass (publication)
matrix tests/fixtures/examples/software/release-folders-lean/example.yaml wingfoil@0.3.0 dna show: pass (publication)
matrix tests/fixtures/examples/software/release-folders-lean/example.yaml wingfoil@0.3.0 directives list: pass (publication)
matrix tests/fixtures/examples/software/release-folders-lean/example.yaml wingfoil@0.3.2 workflow list: pass (publication)
matrix tests/fixtures/examples/software/release-folders-lean/example.yaml wingfoil@0.3.2 dna show: pass (publication)
matrix tests/fixtures/examples/software/release-folders-lean/example.yaml wingfoil@0.3.2 directives list: pass (publication)
matrix tests/fixtures/examples/wingfoil-dogfood/defaults/example.yaml wingfoil@0.3.0 workflow list: pass (publication)
matrix tests/fixtures/examples/wingfoil-dogfood/defaults/example.yaml wingfoil@0.3.0 dna show: pass (publication)
matrix tests/fixtures/examples/wingfoil-dogfood/defaults/example.yaml wingfoil@0.3.0 directives list: pass (publication)
matrix tests/fixtures/examples/wingfoil-dogfood/defaults/example.yaml wingfoil@0.3.2 workflow list: pass (publication)
matrix tests/fixtures/examples/wingfoil-dogfood/defaults/example.yaml wingfoil@0.3.2 dna show: pass (publication)
matrix tests/fixtures/examples/wingfoil-dogfood/defaults/example.yaml wingfoil@0.3.2 directives list: pass (publication)
matrix tests/fixtures/examples/wingfoil-dogfood/defaults/example.yaml[+software]: skipped, no methodology
matrix tests/fixtures/examples/wingfoil-dogfood/with-software/example.yaml wingfoil@0.3.0 workflow list: pass (publication)
matrix tests/fixtures/examples/wingfoil-dogfood/with-software/example.yaml wingfoil@0.3.0 dna show: pass (publication)
matrix tests/fixtures/examples/wingfoil-dogfood/with-software/example.yaml wingfoil@0.3.0 directives list: pass (publication)
matrix tests/fixtures/examples/wingfoil-dogfood/with-software/example.yaml wingfoil@0.3.2 workflow list: pass (publication)
matrix tests/fixtures/examples/wingfoil-dogfood/with-software/example.yaml wingfoil@0.3.2 dna show: pass (publication)
matrix tests/fixtures/examples/wingfoil-dogfood/with-software/example.yaml wingfoil@0.3.2 directives list: pass (publication)
matrix: publication, 42 runs, 0 failed, tolerance applied: none
```

The evidence above is leg 1's (Node.js 22.21.0) of the `check:release` run below.

Also, at `validate` (plan-110 point 8, Steps 7):
- `npm run check:release -- --pack governance/pull-request-merge --report <a file outside the
  repository> --node <Node.js 22.21.0's bin> --node <Node.js 22.12.0's bin> --tree <a clone>` from
  the submitted head `e7734470` (prel-013's `draft → validating`), run on a clean clone of `main` at
  that head, the WingFoil matrix cache copied in: exit 0, its report's last line `check:release:
  pass`. A first run stopped before any leg, on its guard that the clone held no
  `.cache/wingfoil-matrix`; the cache copied in, run again; no check ran in the first, so no earlier
  report to keep beside it. Each leg a clean clone of that head, each command exit 0 on both: `npm
  ci`, `npm run build`, `npm test` 2028 of 2028, `lint`, `check:pins`, `check:schemas` (13 files),
  `check:packs` (119 files, 0 problems; the CHANGELOG check and the README rules among them, CB-1's
  evidence), `index -- --check` (10 files, 0 not up to date), `validate` (42 runs, 0 failed), the
  golden step (26 runs, 0 failed, the 0.2.2 tolerance of its own, dl-009), the five overlays
  (`software-exit`, `scrum-exit`, `kanban-exit` 50 runs each, `feedback-exit` 58, `bindings-exit`
  44, each 0 failed, tolerance none), `workflow list` (15 workflows), `check:runs` (112 runs, 0
  failed), `npm audit --omit=dev` and `npm audit` in the four matrix folders
  `src/matrix/wingfoil-*/` (0 vulnerabilities); `git status --short` 0 lines after each leg. Leg 1
  also ran the evidence above.
- The matrix (CB-2): the compositions above that hold `governance/pull-request-merge`: the presets
  `pull-request` and `kanban-pull-request` and the pack's three examples `base-only`, `with-kanban`
  and `with-scrum`, each composed twice, byte-identical (20, 42, 20, 42 and 43 files), and run on
  0.3.0 and 0.3.2, the oldest and newest releases `compat.yaml` lists in the range: 10 of the 42
  runs (30 of the 126 command checks), each `pass`, no warning. The conditional part (`software@^1`,
  the bug's loop and its sub) composed by `kanban-pull-request`, `with-kanban` and `with-scrum`;
  `pull-request` and `base-only` with `[+software]` skipped, "no methodology", as for every
  composition with no methodology.
- `check:runs` on 0.3.0 and 0.3.2 (dl-032 E3, `pack-compatibility`), 112 runs, 0 failed, read again
  in the same clone for the runs' names: the pack's scenario
  `tests/fixtures/runs/pull-request-merge.yaml`, 10 runs, each `pass`: `tasks-base-only` on
  `base-only`, `tasks-with-kanban` and `bugs-with-kanban` on `with-kanban`, `tasks-with-scrum` and
  `bugs-with-scrum` on `with-scrum`, each on both releases.
- The adoption runs (dl-032 E3): the README carries install steps ("Install and update"):
  `tests/fixtures/runs/adoption-pull-request-merge.yaml`, 4 runs, each `pass`, once per `init`
  template (`adopt:Scrum`, `adopt:Kanban`) on 0.3.0 and 0.3.2, on `with-kanban`.
- The dry run, in `check:release`'s own clean clone of `e7734470` on Node.js 22.21.0: `npm run
  publish:pack -- --pack governance/pull-request-merge --dry-run` exit 0; the tag
  `governance/pull-request-merge@1.0.0` at `e7734470` and the catalog commit it would make
  `07cd7972` (both from the report). Run again in the clone above on Node.js 22.21.0 for its own
  output (the report keeps only the tag and the catalog commit, task-107), its output running to its
  Publication block: the publication matrix 42 runs, 0 failed, `tolerance applied: none`, the range
  `>=0.3.0 <=0.3.2` (as Changes computed) and the digest
  `sha256:c3a4efdf94e6478ee7ba6631c674acb336d06c94b2c3054a8489a8d4af0ba356`, as in plan-110's two
  rehearsals: the comparison base for `publish` (plan-110 point 10). The catalog commit differs
  between the dry runs (`e8c22be2` in the second), a new commit each time; only the digest and the
  range are compared.
- The live run (the charter's Live run [E]): task-130's, against GitHub in the sandbox
  `wingfoil/pull-request-merge-sandbox` on 2026-12-17, two tasks through `pull-request-loop`, each
  merged with a merge commit, recorded in task-130 › Execution Notes, the task approved by the
  approver at `310d82e4`; never in CI.
- CB-3: the README's "Install and update" against `compat.yaml`, as Changes says: the temporary mark
  kept, no release provides `pack-install`.
- `main`'s CI on `e7734470`, pushed by the approver after `draft → validating`, run 50300981117:
  `success` (`validate (22.12.0, 1)` 9 min 48 s, `(22.12.0, 2)` 19 min 56 s, `(22.21.0, 1)` 11 min
  36 s, `(22.21.0, 2)` 18 min 2 s, each under 22 minutes); Pages, run 50300981111, `success`. The
  shards 44.2% apart (1247 s, 2236 s), after 37.2% on `fae93595` (run 50289428366), past plan-107
  ruling C's 20%: to the approver (plan-110 › Execution Notes).
- No private projects' check (plan-110 point 9): the row stays Open, untriggered.
- The privacy check of this element and of the pack's files: no local path, no private repository,
  no private project, no intermediary session; the sandbox named as plan-110 point 5 asks.

## Publication

- Date: 2026-12-18. Line: current. Run by the approver (plan-110 point 10), from the commands claude
  handed over; claude read the report and the results.
- Approval: `releasing → released` by the approver (`df314ab4`), on SA-2 (`engine-practice` rule 8):
  `check:release` passing on the frozen commit `e7734470`, the `validate` review approving with its
  amendments applied, `main`'s CI green on `e7734470` (run 50300981117). `main`'s CI on the
  approval's commit, run 50333402724: `success`; Pages, run 50333402635, `success`.
- Tag: `governance/pull-request-merge@1.0.0` (annotated, object `66ecb2d8`), at
  `df314ab478c1c465a4bc8a6091de3cc2f12c34b3` (the approval's commit). Annotation: the tag's name,
  then the CHANGELOG entry's first line `- 1.0.0: first version: each item reaches its integration
  branch through a gated pull request.`
- Catalog commit: `2e43ab3e30e9cb47cee8516dd77bad589ed1c91b` (the new
  `governance/pull-request-merge` entry in `catalog.yaml` +22 lines, `catalog-index.json` +74,
  `CATALOG.md` +1), by `npm run publish:pack -- --pack governance/pull-request-merge --report <path
  outside the repository>` (Node.js 22.21.0, after `npm ci` and `npm run build`, on a clean tree at
  `df314ab4`). `catalog.yaml` and `catalog-index.json` at format 3; the entry reads the tag,
  `status: active`, `pack_format: 3`, `requires_capabilities: [workflow-engine]`.
- The report (dl-044 P1), read by claude before the push: the publication matrix 42 runs, 0 failed,
  tolerance none; 21 compositions, each composed twice, byte-identical; the tag, the catalog commit,
  the digest and the range below, checked against the Validation's dry run: no difference in the
  digest or the range (the catalog commit a new one, as every dry run's).
- Digest: `sha256:c3a4efdf94e6478ee7ba6631c674acb336d06c94b2c3054a8489a8d4af0ba356` (as the dry run
  and the two rehearsals).
- WingFoil range: `>=0.3.0 <=0.3.2`.
- Pushed together: `git push --atomic origin governance/pull-request-merge@1.0.0 main` (`main` at
  `2e43ab3e`); `git ls-remote` on origin: the tag `66ecb2d8`, peeled to `df314ab4`, `main` at
  `2e43ab3e`.
- CI on the tag, run 50347816463 (publication mode, the step "Validate for publication" `success` on
  the `(…, 1)` jobs): `success`, longest job 10 min 36 s. CI on `main` at `2e43ab3e`, run
  50347816466: `success`, longest job 17 min 32 s, the step "Texts, the lines and messages this push
  adds to main" `success` on the `(…, 1)` jobs. Pages, run 50347816353: `success`.
- CB-6, live (spec-002 §6), anonymous, following `llms.txt`'s steps:
  - `https://wingfoil.github.io/wingfoil-templates/llms.txt`: 200; the raw `llms.txt` at `main`:
    200;
  - `https://raw.githubusercontent.com/wingfoil/wingfoil-templates/main/catalog-index.json`: 200, at
    `"format": 3`; filtered locally to `id: governance/pull-request-merge`, `status: active`,
    `latest: 1.0.0`, versions `1.0.0`, its `wingfoil` `>=0.3.0 <=0.3.2`, `pack_format: 3`;
  - the version's `readme_url` ([README.md at the tag][tag-readme]): 200, the title `# Pull request
    merge`;
  - the version's `manifest_url` ([pack.yaml at the tag][tag-manifest]): 200, `format: 3`, `version:
    1.0.0`;
  - `https://wingfoil.github.io/wingfoil-templates/catalog-index.json`: 200, at format 3, `status:
    active`, `latest: 1.0.0`, the same range and URLs.
- No notice at this tag and no note to WingFoil (plan-110 point 13). The presets' entries follow in
  their own commit (plan-110 point 6).

[tag-readme]: https://raw.githubusercontent.com/wingfoil/wingfoil-templates/refs/tags/governance/pull-request-merge@1.0.0/packs/governance/pull-request-merge/README.md
[tag-manifest]: https://raw.githubusercontent.com/wingfoil/wingfoil-templates/refs/tags/governance/pull-request-merge@1.0.0/packs/governance/pull-request-merge/pack.yaml

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-18, `prepare` (plan-110 step 6): added by `memory add` (`36c7c009`); `pack`, `version`,
  `bump`, `wingfoil` and `line` filled by editing the draft (W-02); Changes written; the CHANGELOG's
  `1.0.0` entry read, its first line a whole sentence, unchanged; the README's "Install and update"
  checked against `compat.yaml` (CB-3: the temporary mark kept, no release provides `pack-install`);
  the range read from `compat.yaml` against `pack.yaml`'s `formats` and `requires_capabilities`, as
  plan-110's rehearsal's `publish:pack` computed it.
- 2026-12-18: the review of `prepare` (dl-017, `888b587a`): approve after amendments; no blocker or
  major; seven minor (task-127's recorded and hand-written outputs; task-130's changes to the README
  and the sandbox's name, plan-110 point 5; the tooling tasks listed alike, task-131 added and
  plan-106's and plan-107's tasks named; the range's floor read with `format_key`; the firsts,
  extras and a parameter's `match`; the private projects' owed row; CB-6's check at the tag before
  the presets' commit) and four nits (plan-110's points cited as points; the catalog's move with its
  erratum and ruling B; the CI file's `WINGFOIL_VERSION` inside the range; `software@^1` optional),
  all applied in the commit that records this note. No decision or rule changed: no re-review
  (`engine-practice` rule 6).
- 2026-12-18: the review of the Validation (dl-017, `6bf894a3`): approve after amendments; no
  blocker; one major (the pack's matrix runs counted as 10 of the 42, 30 of the 126 command checks),
  one minor (the shards' miss stated with both runs and put to the approver, plan-110 › Execution
  Notes) and three nits (the first run's guard paraphrased; the second dry run's Node.js version and
  output; the live run's outcome), all applied in the commit that records this note. No decision or
  rule changed: no re-review (`engine-practice` rule 6).
