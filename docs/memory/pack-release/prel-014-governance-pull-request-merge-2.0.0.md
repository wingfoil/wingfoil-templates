---
id: prel-014-governance-pull-request-merge-2.0.0
type: pack-release
title: "governance/pull-request-merge 2.0.0"           # "<axis>/<name> <version>"
status: released
pack: "pack-governance-pull-request-merge"            # the pack element id (pack-<axis>-<name>)
version: "2.0.0"         # the semver being published
bump: "major"            # major | minor | patch (pack-semver directive)
wingfoil: ">=0.3.0 <=0.3.2"        # COMPUTED from compat.yaml (formats + capabilities), e.g. ">=0.4.0 <0.6.0"; never chosen by hand (dl-002)
line: "current"            # the maintained line: current, or <major>.x for an N-1 maintenance line (dl-002)
---

## Changes

The second version of `governance/pull-request-merge`, fixing bug-021 (`major`; plan-123): on 1.0.0
the merge gate exits 0 on work committed after the approve or carried by the approve commit, on a
second pull request resting on an approve already merged, and on an approve written by hand. All of
it is task-134's (merged at `7e5387ed`), on spec-004 §6.1 and §6.4 as amended at `76b4b457` and
`6692d9e4`; each line with its class (`pack-semver`):
- **major:** the gate's script (`extras/scripts/pull-request-gate.mjs`): the head's content must be
  the approve merged by git with the integration branch, and nothing else; the approve must be
  WingFoil's own (approver and version in `memory history`, one parent, the item's `status` line
  alone, author and committer dates equal) and not yet on the integration branch; on a push, the
  merge commit must hold git's own merge of its parents; git 2.38 is the oldest it runs on, an older
  one an exit 2. "A requirement made stricter": a pull request that passed can fail;
- **major:** `gate`'s action in both subs is `forge.check_gate`, bound `manual: true` by the
  fragment, in place of `agent.execute`; their `version` goes from 1 to 2. Their `gate` descriptions
  say what the role now checks, and that no `agent execute` is run and no note written between the
  approve and the merge. `workflow next` offers another action at `gate`; no phase, workflow, role
  or record is renamed, so no key mapping is needed (WingFoil dl-187);
- **major:** the directive `pull-request-merge`: the approve recorded on the item's branch only (no
  longer "or brought into it"), no `agent execute` and no note between the approve and the merge,
  the ways back, a main started on the integration branch and pushed, the bug's second run;
- **patch:** the pull request template's first checklist line; the README: what the gate checks, the
  ways back, its limits, git 2.38, steps 8 and 9, "Update from 1.0.0".

**Class: `major`**, the highest of them (plan-123 point 5). No feature is added, no parameter
changes, and no field or file is asked of a project that it did not have.

**Cascade** (plan-123 point 6), in the same commit as `version: 2.0.0`: the presets `pull-request`
and `kanban-pull-request` and the README's three examples (under `tests/fixtures/examples/`) compose
`governance/pull-request-merge@^2`, and the charter `pack-governance-pull-request-conversation`
requires it, its Open point 6 answered: 1.0.0 is excluded. No published pack requires this one.
`CATALOG.md` and `catalog-index.json` are regenerated for the presets: from the push of that commit
until the publication, the two presets on `main` ask for a version not yet published; the published
1.0.0 and its files are untouched. That time is kept short: the push goes with the validation, and
the publication follows it.

`CHANGELOG.md`'s 2.0.0 entry begins with a whole sentence, the tag's annotation: `- 2.0.0 (major):
the merge gate passes only the content the approver approved (bug-021).`

`pack.yaml`: `version: 2.0.0`; `formats` (`roles` 1, `workflow` 1, `directive` 1, `bindings` 1),
`requires: [base@^2]` and `requires_capabilities: [workflow-engine]` unchanged, so the range
computed from `compat.yaml` is 1.0.0's: `>=0.3.0 <=0.3.2` (to be confirmed by `publish:pack`'s dry
run at `validate`). `manual: true` is in the bindings format 1 of every release in it. The CI file
is unchanged, its `WINGFOIL_VERSION: 0.3.2` inside the range. The README's "Install and update"
keeps spec-002 §2.3's temporary mark: no release in `compat.yaml` provides `pack-install` (CB-3).

**Updating from 1.0.0** (the CHANGELOG and the README say it): the pack composed again as `@^2` and
its files copied, the script and the template copied again; each open pull request's branch takes
the integration branch in, and one the new gate fails is brought back in one of the README's ways.
1.0.0 stays tagged and listed, frozen (`pack-semver`: one living line before WingFoil 1.0).

No new live run on GitHub (plan-123 point 9): the forge's calls do not change, and task-134 ran the
new script, read-only, on the archived sandbox's two merges, exit 0 as a pull request and as a push.
Not tried: a git older than 2.38 (faked in the tests), and the new cases on GitHub itself. No
private project composes the pack (plan-110 point 9): no check of them, no notice at the tag.

At `publish`, `publish:pack` adds 2.0.0 beside 1.0.0 in `catalog.yaml` and regenerates `CATALOG.md`
and `catalog-index.json`; CB-6's live check then reads `latest: 2.0.0` with both versions listed,
the pack's README and `pack.yaml` at `refs/tags/governance/pull-request-merge@2.0.0`, and the two
presets' `@^2`.

## Validation

- Commit: `be747e8d0ccc3b85cf84fb5584488ad408788548`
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

Also, at `validate` (plan-123 step 5):
- `npm run check:release -- --pack governance/pull-request-merge --report <a file outside the
  repository> --node <Node.js 22.21.0's bin> --node <Node.js 22.12.0's bin> --tree <a clone>` from
  the submitted head `be747e8d` (this element's `draft → validating`), on a clean clone of local
  `main` at that head, the WingFoil matrix cache copied in: exit 0 at the first run, the report's
  last line `check:release: pass`. Each command exit 0 on both legs: `npm ci`, `npm run build`, `npm
  test` 2108 of 2108, `lint`, `check:pins`, `check:schemas` (13 files), `check:packs` (119 files, 0
  problems; the CHANGELOG check and the README rules among them, CB-1's evidence), `index --
  --check` (10 files, 0 not up to date), `validate` (42 runs, 0 failed), the golden step (26 runs, 0
  failed, the 0.2.2 tolerance of its own, dl-009), the five overlays (`software-exit`, `scrum-exit`,
  `kanban-exit` 50 runs each, `feedback-exit` 58, `bindings-exit` 44, each 0 failed, tolerance
  none), `workflow list` (15 workflows), `check:runs` (112 runs, 0 failed), `npm audit --omit=dev`
  and `npm audit` in the four matrix folders `src/matrix/wingfoil-*/` (0 vulnerabilities); `git
  status --short` 0 lines after each leg.
- The matrix (CB-2): the compositions above that hold `governance/pull-request-merge`, each asking
  for `^2`: the presets `pull-request` and `kanban-pull-request` and the examples `base-only`,
  `with-kanban` and `with-scrum`, each composed twice, byte-identical (20, 42, 20, 42 and 43 files),
  and run on 0.3.0 and 0.3.2, the oldest and newest releases of the range: 10 of the 42 runs (30 of
  the 126 command checks), each `pass`, no warning. `pull-request` and `base-only` with
  `[+software]` skipped, "no methodology", as for every composition with no methodology. The
  conditional part (`software@^1`, the bug's loop and its sub) is composed by `kanban-pull-request`,
  `with-kanban` and `with-scrum`, and left out by `pull-request` and `base-only`.
- `check:runs` on 0.3.0 and 0.3.2 (dl-032 E3, `pack-compatibility`): the pack's scenario
  `tests/fixtures/runs/pull-request-merge.yaml`, 10 runs, each `pass` on both legs:
  `tasks-base-only` on `base-only`, `tasks-with-kanban` and `bugs-with-kanban` on `with-kanban`,
  `tasks-with-scrum` and `bugs-with-scrum` on `with-scrum`, each on both releases.
- The adoption runs (dl-032 E3; the README carries install steps):
  `tests/fixtures/runs/adoption-pull-request-merge.yaml`, 4 runs, each `pass` on both legs, once per
  `init` template (`adopt:Scrum`, `adopt:Kanban`) on 0.3.0 and 0.3.2, on `with-kanban`.
- The dry run, in `check:release`'s own clean clone of `be747e8d` on Node.js 22.21.0: `npm run
  publish:pack -- --pack governance/pull-request-merge --dry-run` exit 0;
  its publication matrix 42 runs, 0 failed, tolerance none; the tag
  `governance/pull-request-merge@2.0.0` at `be747e8d` and the catalog commit it would make
  `c1a15120` (the report); from the same run's streamed output, the range `>=0.3.0 <=0.3.2`, as
  Changes computed, and the digest
  `sha256:07e4239e9445c1aca85c15cdbfce82b344fada1cccdf020b19510fa3e384dd0a`: the comparison base for
  `publish`. The catalog commit is a new one at each run; only the digest and the range are
  compared.
- bug-021's fix (the charter's Offline end-to-end and "rules the engine does not hold" criteria), in
  `npm test` on both legs: `tests/pull-request-gate.test.ts` (72 tests, bug-021's cases and each
  clause of spec-004 §6.4 among them), `tests/pull-request-merge-e2e.test.ts` (49, the ways back
  among them), `tests/pull-request-merge-pack.test.ts` (23) and the fake forge's contract test, each
  `pass`; red first on 1.0.0's script and texts, in task-134's notes. Catalog: `classic-scrum` and
  `classic-kanban` unchanged since 1.0.0's tag.
- The live run: none new (plan-123 point 9, Changes above): the charter's Live run [E] stays
  task-130's, on 1.0.0; the new script ran read-only on that sandbox's two merges (task-134,
  criterion 8), exit 0. 2.0.0's new refusals have not been seen on GitHub itself.
- CB-3: the README's "Install and update" against `compat.yaml`, as Changes says: the temporary mark
  kept, no release provides `pack-install`.
- `main`'s CI on `be747e8d`: not run, `main` not pushed since `3fe2b964` (its CI, run 51853836362,
  `success`, on the task's merge, before `version: 2.0.0` and the cascade). SA-2 (`engine-practice`
  rule 8) asks for it green on the frozen commit, so it cannot be cited as things stand: either
  `main` is pushed and its CI read before the approval, or the approver rules the approval case by
  case. The CI on the approval's commit is read before the publication's commands in both cases.
- The privacy check of this element and of the pack's files: no local path, no private repository,
  no private project, no session, no person's name.

## Publication

- Date: 2026-12-26. Line: current. Run by the approver, from the commands claude handed over; claude
  read the report and the results.
- Approval: `releasing → released` by the approver (`21524b83`), on SA-2 (`engine-practice` rule 8):
  `check:release` passing on `be747e8d`, the `validate` review approving with its amendments
  applied, `main`'s CI green on `af076bab` (run 51969606083), which differs from `be747e8d` in this
  file alone, as the approval's reason says. The approval's commit pushed by the approver, read on
  origin with `git ls-remote`; `main`'s CI on it, run 51979937201: `success`, longest job 17 min 24
  s, no annotation; Pages, run 51979937139, `success`.
- Tag: `governance/pull-request-merge@2.0.0` (annotated, object `8b2dbe29`), at
  `21524b8396d031074eccdb5a3ff29b86dd377638` (the approval's commit). Annotation: the tag's name,
  then the CHANGELOG entry's first line `- 2.0.0 (major): the merge gate passes only the content the
  approver approved (bug-021).`
- Catalog commit: `78879531a39891b8548b1541c679bf162c4d4c29` (2.0.0 beside 1.0.0 in `catalog.yaml`,
  +17 lines; `catalog-index.json` and `CATALOG.md` regenerated), by `npm run publish:pack -- --pack
  governance/pull-request-merge --report <path outside the repository>` at `21524b83`.
- The report (dl-044 P1), read by claude before the push: the publication matrix 42 runs, 0 failed,
  tolerance none; 21 compositions, each composed twice, byte-identical; the digest and the range
  equal to the Validation's dry run (the catalog commit a new one, as every run's); the digest
  recomputed from the tag with `npm run digest`, equal.
- Digest: `sha256:07e4239e9445c1aca85c15cdbfce82b344fada1cccdf020b19510fa3e384dd0a`.
- WingFoil range: `>=0.3.0 <=0.3.2`.
- Pushed together: `git push --atomic origin governance/pull-request-merge@2.0.0 main`; `git
  ls-remote` on origin: the tag `8b2dbe29`, peeled to `21524b83`, `main` at `78879531`.
- CI on the tag, run 52010923163 (the step "Validate for publication" `success` on the `(…, 1)`
  jobs): `success`, longest job 10 min 58 s. CI on `main` at `78879531`, run 52010923097: `success`,
  longest job 18 min 40 s, the step on the texts this push adds to `main` `success` on the `(…, 1)`
  jobs. Pages, run 52010923083: `success`. No annotation on any.
- CB-6, live (spec-002 §6), anonymous, following `llms.txt`'s steps, each answer 200:
  - `llms.txt` on the search page and raw at `main`;
  - `catalog-index.json` raw at `main` and on the search page, both at `"format": 3`:
    `governance/pull-request-merge` `status: active`, `latest: 2.0.0`, versions `1.0.0` and `2.0.0`,
    each `>=0.3.0 <=0.3.2`, `pack_format: 3`, its URLs at its own tag;
  - 2.0.0's `readme_url` ([README.md at the tag][tag-readme]), byte-identical to the tag's file, and
    its `manifest_url` ([pack.yaml at the tag][tag-manifest]), `format: 3`, `version: 2.0.0`;
  - the presets `pull-request` and `kanban-pull-request` at `main`, asking for `@^2`: the time in
    which they asked for an unpublished version is over.

[tag-readme]: https://raw.githubusercontent.com/wingfoil/wingfoil-templates/refs/tags/governance/pull-request-merge@2.0.0/packs/governance/pull-request-merge/README.md
[tag-manifest]: https://raw.githubusercontent.com/wingfoil/wingfoil-templates/refs/tags/governance/pull-request-merge@2.0.0/packs/governance/pull-request-merge/pack.yaml

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-25, `prepare` (plan-123 step 4): added by `memory add` (`5dbc62b8`); `pack`, `version`,
  `bump`, `wingfoil` and `line` filled by editing the draft (W-02); Changes written from task-134's
  diff; `version: 2.0.0`, the CHANGELOG's entry and the cascade; the index regenerated; the README's
  "Install and update" checked against `compat.yaml` (CB-3: the temporary mark kept). In the same
  commit, plan-123 point 10: the pack's charter amended in place, and the register's rows on the
  charters' drift, on `pack-semver`'s rule and on the conversation pack's `design` (point 7).
- 2026-12-25: independent review of `prepare` (dl-017, `f4b31ece`): approve after amendments; no
  blocker, major or medium, four minor (the update steps not asking for `^2`; the CHANGELOG's order
  leading to an approve that cannot be made again; the rule on the mains and the subs' descriptions
  missing from the lists; the merge charter's Open points contradicting themselves) and four nits
  (the charter's "once", its tokens "in use" and two uneven lines; a trigger already met in the
  register), all applied with the reviewer's text in the commit that records this note. No rule,
  ruling or class changes: no re-review, as the review says.
- 2026-12-26: independent review of `validate` (dl-017, `0d6c5fee`): approve after amendments; no
  blocker or major, one medium (`main`'s CI not run on this version, so SA-2 not citable, not said),
  two minor (the conditional part's two sides; the evidence of bug-021's fix) and two nits (the live
  run's evidence, the dry run's matrix), all applied with the reviewer's text in the commit that
  records this note. Every number matches the report and the log, and the digest was recomputed. No
  rule or result changes: no re-review, as the review says.
- 2026-12-26: `main` pushed by the approver at `af076bab` (this element's `validating →
  releasing`), read on origin with `git ls-remote`. Its CI, run 51969606083, `success`: `validate
  (22.12.0, 1)` 13 min 50 s, `(22.12.0, 2)` 14 min 40 s, `(22.21.0, 1)` 13 min 28 s, `(22.21.0, 2)`
  11 min 50 s, each under 22 minutes, the audit steps `success` on both shard-1 jobs, no annotation;
  Pages, run 51969606176, `success`. This answers the Validation's line on `main`'s CI: it is green
  on `af076bab`, which differs from the validated `be747e8d` in this file alone (`git diff --stat`);
  whether SA-2's "frozen commit" covers it is the approver's reading, at `approve-publication`.
