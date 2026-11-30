---
id: prel-010-software-1.1.0
type: pack-release
title: "software 1.1.0"
status: released
pack: "pack-foundation-software"            # the pack element id (pack-<axis>-<name>)
version: "1.1.0"         # the semver being published
bump: "minor"            # major | minor | patch (pack-semver directive)
wingfoil: ">=0.3.0 <=0.3.2"        # COMPUTED from compat.yaml (formats + capabilities), e.g. ">=0.4.0 <0.6.0"; never chosen by hand (dl-002)
line: "current"            # the maintained line: current, or <major>.x for an N-1 maintenance line (dl-002)
tags: ["packs","software"]
---

## Changes

The second version of `software`, its first minor (plan-090, task-109):
- **The `Precedence:` line** (minor; dl-025 D2, spec-001 §10.1, plan-063 ruling 6): `determinism`
  reads `Precedence: foundation` (plan-090 point 4); the precedence rule and its classes are stated
  by `base`'s AGENTS.md section, from 2.1.0.
- **The optional template fields** (minor, "something added"; plan-074 point 6, plan-090 point 5):
  `adr`, `bug` and `tech-spec` gain `contributor`, `credit` and `reported_by`; `release` gains
  `backlog_committed`, `waves` and a `## Scope changes` section with its comment and its table's
  header; each field optional (not in `frontmatter.required`), copied from WingFoil 0.3.2's `init`
  templates, without 0.3.2's `id: ""` and `status:` lines (plan-090 point 5, the `kanban` charter's
  open point 3 left Open); `reported_by` lists feedback ids or feedback note paths, provenance
  only. With `governance/feedback`, a `bug` routed from 1.1.0 on cites the feedback item in its
  `reported_by` field instead of its body, as that pack's rule says for a template that has the
  field (the README's "Updating from 1.0.0"): the outcome plan-074 point 6 expected, the field
  optional, nothing failing without it.
- **bug-012** (fixed in the minor): the AGENTS.md section no longer hard-codes the agent's roles
  and the `bug` gates: the agent "acts in the roles `dna.yaml` › `team.agents` gives it", and a
  `bug` moves through the gates `memory.yaml` declares for it, only by the approver's `approve`.
- **The release approvals** (minor; dl-041 G1, the register's row with bug-012's): the section and
  the README state that, until a WingFoil release in the pack's range binds a gate's approval to its
  phase, the approvals stay in `release-submit` › `approve-release` (in `releasing`, before the
  release commit) and `release-publishing` › `publish` (after the tag, before the publication), as
  the approver ruled at task-109's build review (option (i), applied in `bae2105d`); a release never
  moves past `releasing` by `submit` alone. dl-041 G1's text says "before the tag"; its erratum is a
  dated note on dl-041, plan-090 point 11's.
- **The README** (patch, carried by the minor): "Install and update" step 3 re-adds only what the
  project wrote itself, never what `init` scaffolded (the register's row "README step 3 'own
  entries'"); the paragraphs "The release approvals" and "Updating from 1.0.0".

**Class: `minor`** (plan-090 ruling 2; `pack-semver`: something added, nothing removed or renamed):
no workflow, parameter, default, path, id or state changes, and no field becomes required; a project
on 1.0.0 that does not recompose keeps working. The fix rides in the minor. `requires: [base@^2]`
unchanged (2.1.0 inside it), and no `formats` change: the fields are frontmatter lines and a body
section of templates at `memory-template` format 1. Two changes state obligations, weighed against
`pack-semver`'s "a requirement made stricter (a new gate, a required frontmatter field)", and read
as minor: the release approvals add no gate, they state where the approvals the workflows already
declare (`release-submit` › `approve-release`, `release-publishing` › `publish`) take the approver's
OK, in the section and the README (`release` itself has no gate in 1.0.0 or 1.1.0); bug-012's
wording names the same roles and gates by reference instead of by value. Neither is a gate, a field
or a check WingFoil runs; a project on 1.0.0 neither changes behaviour nor stops validating until it
recomposes.

**Updating from 1.0.0** (the README and the CHANGELOG say it): recompose `software`, copy the
`.wingfoil/` files as in steps 2 and 3, regenerate the AGENTS.md region and paste it again; the
`determinism` directive reaches a project only by that copy, the optional fields only through its
copied templates; elements already written are not changed. 1.0.0 stays tagged and listed, frozen
(`pack-semver`: one living line before WingFoil 1.0).

`CHANGELOG.md`: the 1.1.0 entry under the `# Changelog` heading, whose first line, the tag's
annotation, is a whole sentence of 97 characters naming the four kinds of change; the lines after
it, indented, give each. `pack.yaml`: `version: 1.1.0`.

`pack.yaml`'s `formats` (`dna`, `roles`, `memory`, `workflow`, `directive`, `memory-template`, each
1) and `requires_capabilities: [workflow-engine]` give the range computed from `compat.yaml`:
`>=0.3.0 <=0.3.2`, the range `catalog.yaml` lists for 1.0.0 since task-074 recorded WingFoil 0.3.2
(`0501be2b`; 1.0.0 was published with `<=0.3.1`), and plan-090's rehearsal's (to be confirmed by the
dry run at `validate`). The README's "Install and update" keeps spec-002 §2.3's temporary mark: no
release in `compat.yaml` provides `pack-install` (CB-3); its version mentions ("as of 0.3.0", in
"Sources and adaptations") are sources, not install steps. The optional fields' source, WingFoil
0.3.2's `init` templates, is recorded here, in the CHANGELOG and in task-109, not in the README's
"Sources and adaptations", which names the sources of what the pack adapts (states, gates, phases),
not of a field list copied as it is: `prepare` checks only "Install and update", the other sections
being the pack task's (left so deliberately).

At `publish`, after `base@2.1.0` (`requires`' order), `publish:pack` adds 1.1.0 beside 1.0.0 under
`software`'s `versions` in `catalog.yaml` and regenerates `CATALOG.md` and `catalog-index.json`;
CB-6's live check then reads `latest: 1.1.0` with both versions listed, and the pack's README and
`pack.yaml` at `refs/tags/software@1.1.0` (plan-090 point 10). The records after the tag (the
charter's note, bug-012's note, dl-041's erratum, the notice to WingFoil UI) are plan-090 point
11's.

## Validation

- Commit: `7e244ce44e65abe439235af1d93d2e2dca05e017`
- Command: `npm run validate:publication -- --evidence`
- Mode: publication
- Exit code: 0
- WingFoil releases: 0.3.0, 0.3.2
- Compositions: presets/classic-kanban.yaml, presets/classic-scrum.yaml,
  tests/fixtures/examples/base/core-records/example.yaml,
  tests/fixtures/examples/base/release-folders-lean/example.yaml,
  tests/fixtures/examples/base/release-folders/example.yaml,
  tests/fixtures/examples/feedback/added-outcome/example.yaml,
  tests/fixtures/examples/feedback/defaults/example.yaml,
  tests/fixtures/examples/feedback/with-software/example.yaml,
  tests/fixtures/examples/kanban/defaults/example.yaml,
  tests/fixtures/examples/kanban/team-limits/example.yaml,
  tests/fixtures/examples/scrum/defaults/example.yaml,
  tests/fixtures/examples/scrum/release-folders-lean/example.yaml,
  tests/fixtures/examples/software/defaults/example.yaml,
  tests/fixtures/examples/software/release-folders-lean/example.yaml,
  tests/fixtures/examples/wingfoil-dogfood/defaults/example.yaml,
  tests/fixtures/examples/wingfoil-dogfood/with-software/example.yaml

Report:

```text
schemas: checked 10 files, 0 problems
lint: checked 101 files, 0 problems
index: checked 9 files, 0 not up to date
composition presets/classic-kanban.yaml: composed twice, 36 files, byte-identical
composition presets/classic-scrum.yaml: composed twice, 37 files, byte-identical
composition tests/fixtures/examples/base/core-records/example.yaml: composed twice, 16 files, byte-identical
composition tests/fixtures/examples/base/release-folders-lean/example.yaml: composed twice, 16 files, byte-identical
composition tests/fixtures/examples/base/release-folders/example.yaml: composed twice, 16 files, byte-identical
composition tests/fixtures/examples/feedback/added-outcome/example.yaml: composed twice, 44 files, byte-identical
composition tests/fixtures/examples/feedback/defaults/example.yaml: composed twice, 21 files, byte-identical
composition tests/fixtures/examples/feedback/with-software/example.yaml: composed twice, 45 files, byte-identical
composition tests/fixtures/examples/kanban/defaults/example.yaml: composed twice, 36 files, byte-identical
composition tests/fixtures/examples/kanban/team-limits/example.yaml: composed twice, 36 files, byte-identical
composition tests/fixtures/examples/scrum/defaults/example.yaml: composed twice, 37 files, byte-identical
composition tests/fixtures/examples/scrum/release-folders-lean/example.yaml: composed twice, 37 files, byte-identical
composition tests/fixtures/examples/software/defaults/example.yaml: composed twice, 37 files, byte-identical
composition tests/fixtures/examples/software/release-folders-lean/example.yaml: composed twice, 37 files, byte-identical
composition tests/fixtures/examples/wingfoil-dogfood/defaults/example.yaml: composed twice, 23 files, byte-identical
composition tests/fixtures/examples/wingfoil-dogfood/with-software/example.yaml: composed twice, 46 files, byte-identical
compositions: 16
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
matrix: publication, 32 runs, 0 failed, tolerance applied: none
```

The evidence above is leg 1's (Node.js 22.21.0) of the `check:release` run below.

Also, at `validate` (plan-090 Steps 6, point 9):
- `npm run check:release -- --pack software --report <a file outside the repository> --node <Node.js
  22.21.0's bin> --node <Node.js 22.12.0's bin>` from the submitted head `7e244ce4` (plan-090's
  Steps 5 note, after the four submits `510a5b0a` … `e0647c68`), run with `--tree` on a clone of
  `main` at that head, so that `main` could take prel-009's records meanwhile: exit 0, its report's
  last line `check:release: pass`. Each leg a clean clone of that head, the WingFoil matrix cache
  copied in, each command exit 0 on both: `npm ci`, `npm run build`, `npm test` 1537 of 1537,
  `lint`, `check:pins`, `check:schemas` (10 files), `check:packs` (101 files, 0 problems; the
  CHANGELOG check and the README rules among them, CB-1's evidence), `index -- --check` (9 files, 0
  not up to date), `validate` (32 runs, 0 failed), the golden step (26 runs, 0 failed, the 0.2.2
  tolerance of its own, dl-009), the four overlays (`software-exit`, `scrum-exit`, `kanban-exit` 40
  runs each, `feedback-exit` 48, each 0 failed, tolerance none), `workflow list` (16 workflows),
  `check:runs` (98 runs, 0 failed), `npm audit --omit=dev` and `npm audit` in the four matrix
  folders `src/matrix/wingfoil-*/` (0 vulnerabilities); `git status --short` 0 lines after each leg.
  Leg 1 also ran the evidence above. No failed run, so no earlier report to keep beside it.
- The matrix: the compositions above that hold `software`: the two presets and the nine examples
  composing it (`feedback`'s `added-outcome` and `with-software`, `kanban`'s two, `scrum`'s two,
  `software`'s two and `wingfoil-dogfood`'s `with-software`), each composed twice, byte-identical,
  and run on 0.3.0 and 0.3.2, the oldest and newest releases `compat.yaml` lists in the range: 22 of
  the 32 runs, each `pass`. The other five examples hold `base` without `software` and run in the
  same matrix. `software` has no conditional part; the two `[+software]: skipped, no methodology`
  lines are `governance/feedback`'s coverage legs, as prel-009 says.
- `check:runs` on 0.3.0 and 0.3.2 (dl-032 E3, `pack-compatibility`), 98 runs, 0 failed; `software`'s
  own, `tests/fixtures/runs/software.yaml`, 8 runs, each `pass`: on each of its two README examples
  `sw-life-cycle` started, and `software-templates`, `adr-ingest` started with an `adr`, a `bug` and
  a `tech-spec` added from the templates that now carry the optional fields (task-109; `release`'s
  fields not run: the runner's `add` sets no `version`, task-109 point 7). `bug-ingest`,
  `software`'s third `main`, is started by `tests/fixtures/runs/feedback.yaml`'s `route-bug`: in its
  chain `bug-ingest` is started and a `bug` is added at its `capture`, submitted and approved; 2
  runs on `feedback`'s `with-software` (0.3.0, 0.3.2), each `pass`.
- The adoption runs (dl-032 E3): `software`'s README carries install steps ("Install and update"),
  and each adoption fixture's composition holds `software`: 28 runs, each `pass`, once per `init`
  template (`adopt:Scrum`, `adopt:Kanban`) on 0.3.0 and 0.3.2, on `scrum`'s two examples
  (`tests/fixtures/runs/adoption.yaml`), `kanban`'s two (`adoption-kanban.yaml`), `feedback`'s
  `added-outcome` and `with-software` (`adoption-feedback.yaml`) and `wingfoil-dogfood`'s
  `with-software` (`adoption-wingfoil-dogfood.yaml`).
- The dry run, in its own clean clone of `7e244ce4` on Node.js 22.21.0: `npm run publish:pack --
  --pack software --dry-run` exit 0; the tag `software@1.1.0` at `7e244ce4`, the catalog commit it
  would make `ad602d6c` (both from the report); from the dry run's own output (the report keeps only
  the tag and the catalog commit, task-107), the range `>=0.3.0 <=0.3.2` (as Changes computed) and
  the digest `sha256:ba0cea7cc31f6e57193ded34694264b6dd853834072e3080369c760d40886c93`: the
  comparison base for `publish` (plan-090 point 10). The tag goes on `base@2.1.0`'s catalog commit
  (point 10: each later tag lands on the previous pack's catalog commit), where `publish:pack`
  validates again, so the tag's commit and the catalog commit there differ; only the digest and the
  range are compared, the digest covering the files under `packs/software/` (`src/digest.ts` ›
  `packDigest`), which no later commit of this round changes.
- No run by hand: `pack-release-cycle` 10 asks for none, nor does plan-090; `pack-compatibility`'s
  run by hand is a charter's or an exit criterion's, and task-109's Acceptance asks for none (its
  run is `software.yaml`'s `software-templates`, above).
- CB-3: the README's "Install and update" against `compat.yaml`, as Changes says: the temporary mark
  kept, no release provides `pack-install`.
- `main`'s CI on `7e244ce4`, run 46375560006: `success` (`validate (22.12.0, 1)` 17 min 30 s,
  `(22.12.0, 2)` 7 min 31 s, `(22.21.0, 1)` 15 min 18 s, `(22.21.0, 2)` 5 min 22 s, the step "Texts,
  the lines this push adds to main" `success` on the `(…, 1)` jobs, skipped on the `(…, 2)` jobs; no
  job over 25 minutes, plan-090 point 12); Pages, run 46375559952, `success`.
- No private projects' check (plan-090 point 9): the row stays Open.
- The privacy check of this element and of the pack's files: no local path, no private repository,
  no private project, no intermediary session.

## Publication

- Date: 2026-11-30. Line: current. Run by the approver (plan-090 point 10), from the commands the
  agent handed over, after `approve-publication` (`556752b7`); the agent read the report and the
  results.
- Tag: `software@1.1.0` (annotated, object `0cc1b448`), at
  `ba2f5cff46c0cc58a78528f3f6002f7605873813` (`base@2.1.0`'s catalog commit; `main`'s CI on it, run
  46458531394, `success`). Annotation: the tag's name, then the CHANGELOG entry's whole first line
  `- 1.1.0 (minor): the Precedence line, optional template fields, release approvals, bug-012
  fixed.`.
- Catalog commit: `02e54be1b7f5abfce07985ca99a3afc91184dfe0` (`software`'s new version in
  `catalog.yaml`, `CATALOG.md`, `catalog-index.json`), by `npm run publish:pack -- --pack software
  --report <path outside the repository>` (Node.js 22.21.0, after `npm ci` and `npm run build`). The
  entry reads the commit `ba2f5cff`, `status: active`, `pack_format: 1`, `requires_capabilities:
  [workflow-engine]`.
- The report (dl-044 P1), read by the agent: the publication matrix 32 runs, 0 failed, tolerance
  none; 16 compositions, each composed twice, byte-identical; the tag, the catalog commit, the
  digest and the range below, as the report gives them; the digest and the range checked against the
  Validation's dry run: no difference (the tag's commit and the catalog commit differ from the dry
  run's, as the Validation says).
- Digest: `sha256:ba0cea7cc31f6e57193ded34694264b6dd853834072e3080369c760d40886c93` (as the dry
  run).
- WingFoil range: `>=0.3.0 <=0.3.2` (as the dry run).
- Pushed together: `git push --atomic origin software@1.1.0 main` (`main` at `02e54be1`); `git
  ls-remote` reads the tag on `origin`, peeled to `ba2f5cff`.
- CI on the tag, run 46464811327 (publication mode, the step "Validate for publication" `success` on
  the `(…, 1)` jobs, skipped on the `(…, 2)` jobs): `success`, longest job 8 min 21 s. CI on `main`
  at `02e54be1`, run 46464810782: `success`, longest job 13 min 45 s, the step "Texts, the lines
  this push adds to main" `success` on the `(…, 1)` jobs. Pages, run 46464810781: `success`. No job
  over 25 minutes (plan-090 point 12).
- CB-6, live (spec-002 §6), anonymous, following `llms.txt`'s steps:
  - `https://wingfoil.github.io/wingfoil-templates/llms.txt`: 200;
  - `https://raw.githubusercontent.com/wingfoil/wingfoil-templates/main/catalog-index.json`: 200;
    filtered locally to `id: software`, `status: active`, `latest: 1.1.0`, versions `1.0.0` and
    `1.1.0`, its `wingfoil` `>=0.3.0 <=0.3.2`;
  - the version's `readme_url` ([README.md at the tag][tag-readme]): 200, the title `# Software`;
  - the version's `manifest_url` ([pack.yaml at the tag][tag-manifest]): 200, `format: 1`, `version:
    1.1.0`;
  - `https://wingfoil.github.io/wingfoil-templates/catalog-index.json`: 200, `status: active`,
    `latest: 1.1.0`, the same range and URLs.
- The records after the tag (the charter's note, the bugs' notes, the notice to WingFoil UI) are
  plan-090 point 11's.

[tag-readme]: https://raw.githubusercontent.com/wingfoil/wingfoil-templates/refs/tags/software@1.1.0/packs/software/README.md
[tag-manifest]: https://raw.githubusercontent.com/wingfoil/wingfoil-templates/refs/tags/software@1.1.0/packs/software/pack.yaml

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-11-29: `prepare` (plan-090 Steps 5): added by `memory add` (`1857b0a7`); the frontmatter's
  fields filled, the Changes written, `pack.yaml`'s `version` and the CHANGELOG entry set, the
  README's "Install and update" checked against `compat.yaml` (`bfbb5af8`; this element reflowed in
  `346268a0`); `check:packs` 101 files, 0 problems, the CHANGELOG check among them. prel-009's
  review findings that apply here (the class of the stated obligations, the `reported_by`
  consequence) applied before this element's own review (`7544ec29`).
- 2026-11-29: independent review (dl-017), with prel-011's and prel-012's: approve after
  amendments; no blocker, no major, two minors and two nits, all applied: the optional fields'
  source (WingFoil 0.3.2's templates) stated as recorded here and not in the README's "Sources and
  adaptations", deliberately; the commit of prel-009's findings; the reflow's and the ruling's
  commits worded.
- 2026-11-30: `validate` (plan-090 Steps 6, point 9): the evidence on `7e244ce4`, recorded above;
  `check:release` passed on its first run, `main`'s CI on that head read.
- 2026-11-30: independent review of the Validation (dl-017), with prel-011's and prel-012's: approve
  after amendments; no blocker, one major, one minor and three nits, all applied: `bug-ingest` is
  started by `feedback.yaml`'s `route-bug` (2 runs on `with-software`), not by `feedback-bug-route`;
  the run by hand's absence argued from `pack-compatibility` and task-109's Acceptance; `release`'s
  fields not run; the CI's Texts step `success` on the `(…, 1)` jobs only; the directive's wording.
- 2026-11-30: `approve-publication`: approved by the approver (`releasing → released`, `556752b7`);
  `main`'s CI on `38a3fb08`, run 46453778316, `success`. `publish`: run by the approver, the report
  read, the digest and the range as the dry run's, the CI on the tag and on `main` and Pages read,
  CB-6's live check passed; the Publication written.
- 2026-11-30: independent review of the Publication (dl-017), with the other three of plan-090:
  approve; no blocker, no major, no minor, two nits, applied: the catalog entry's values; the report
  bullet's wording.
