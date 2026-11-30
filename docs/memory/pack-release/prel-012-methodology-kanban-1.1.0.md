---
id: prel-012-methodology-kanban-1.1.0
type: pack-release
title: "methodology/kanban 1.1.0"
status: released
pack: "pack-methodology-kanban"            # the pack element id (pack-<axis>-<name>)
version: "1.1.0"         # the semver being published
bump: "minor"            # major | minor | patch (pack-semver directive)
wingfoil: ">=0.3.0 <=0.3.2"        # COMPUTED from compat.yaml (formats + capabilities), e.g. ">=0.4.0 <0.6.0"; never chosen by hand (dl-002)
line: "current"            # the maintained line: current, or <major>.x for an N-1 maintenance line (dl-002)
tags: ["packs","kanban"]
---

## Changes

The second version of `methodology/kanban`, its first minor (plan-090, task-111):
- **The `Precedence:` lines** (minor; dl-025 D2, spec-001 §10.1, plan-063 ruling 6: the packs
  published before 2026-11-05 carry the line from their next minor, classed minor):
  `definition-of-workflow` and `kanban` read `Precedence: method` (plan-090 point 4); the rule and
  its classes are stated by `base`'s AGENTS.md section, from 2.1.0.
- **The README** (patch, carried by the minor): the paragraph "Updating from 1.0.0". Its step 3
  already re-adds only what the project wrote itself (task-067).

No bug of the round names `kanban`, and its AGENTS.md section, workflows and fragments are
unchanged: under `packs/methodology/kanban/` only the two directives, `README.md`, `CHANGELOG.md`
and `pack.yaml`'s `version` change.

**Class: `minor`** (plan-090 ruling 2; plan-063 ruling 6, as `pack-authoring` words it: "classed
minor", which sets the class; read against `pack-semver`'s list alone, a `Precedence:` line could
pass for wording, a patch, and minor is the higher of the two, which `pack-semver` takes when in
doubt): nothing is removed, renamed or made stricter; the lines add no gate, field or check; a
project on 1.0.0 neither changes behaviour nor stops validating until it recomposes. `requires:
[base@^2, software@^1]` unchanged (2.1.0 and 1.1.0 inside them), and no `formats` change.

**Updating from 1.0.0** (the README and the CHANGELOG say it): recompose `methodology/kanban`, copy
the `.wingfoil/` files as in steps 2 and 3, regenerate the AGENTS.md region and paste it again:
`kanban`'s section is unchanged, but the region is composed from every pack's section, so with
`base` 2.1.0 and `software` 1.1.0 it carries their changes; the directives' lines reach a project
only by that copy; nothing in its elements changes. 1.0.0 stays tagged and listed, frozen
(`pack-semver`: one living line before WingFoil 1.0).

`CHANGELOG.md`: the 1.1.0 entry under the `# Changelog` heading, whose first line, the tag's
annotation, is a whole sentence of 90 characters; the lines after it, indented, give the update.
`pack.yaml`: `version: 1.1.0`.

`pack.yaml`'s `formats` (`roles`, `memory`, `workflow`, `directive`, each 1) and
`requires_capabilities: [workflow-engine]` give the range computed from `compat.yaml`: `>=0.3.0
<=0.3.2`, the range `catalog.yaml` lists for 1.0.0 since task-074 recorded WingFoil 0.3.2
(`0501be2b`; 1.0.0 was published with `<=0.3.1`), and plan-090's rehearsal's (to be confirmed by
the dry run at `validate`). The README's "Install and update" keeps spec-002 §2.3's temporary mark:
no release in `compat.yaml` provides `pack-install` (CB-3); its version mention ("WingFoil 0.3.x",
in "Sources and adaptations") is a source, not an install step.

At `publish`, after `methodology/scrum@1.1.0` (`prel`'s order; `requires` names `base` and
`software`), `publish:pack` adds 1.1.0 beside 1.0.0 under `methodology/kanban`'s `versions` in
`catalog.yaml` and regenerates `CATALOG.md` and `catalog-index.json`; CB-6's live check then reads
`latest: 1.1.0` with both versions listed, and the pack's README and `pack.yaml` at
`refs/tags/methodology/kanban@1.1.0` (plan-090 point 10). The records after the tag (the charter's
note, the notice to WingFoil UI) are plan-090 point 11's.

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
- `npm run check:release -- --pack methodology/kanban --report <a file outside the repository>
  --node <Node.js 22.21.0's bin> --node <Node.js 22.12.0's bin>` from the submitted head `7e244ce4`
  (plan-090's Steps 5 note, after the four submits `510a5b0a` … `e0647c68`), run with `--tree` on a
  clone of `main` at that head, so that `main` could take prel-009's records meanwhile: exit 0, its
  report's last line `check:release: pass`. Each leg a clean clone of that head, the WingFoil matrix
  cache copied in, each command exit 0 on both: `npm ci`, `npm run build`, `npm test` 1537 of 1537,
  `lint`, `check:pins`, `check:schemas` (10 files), `check:packs` (101 files, 0 problems; the
  CHANGELOG check and the README rules among them, CB-1's evidence), `index -- --check` (9 files, 0
  not up to date), `validate` (32 runs, 0 failed), the golden step (26 runs, 0 failed, the 0.2.2
  tolerance of its own, dl-009), the four overlays (`software-exit`, `scrum-exit`, `kanban-exit` 40
  runs each, `feedback-exit` 48, each 0 failed, tolerance none), `workflow list` (16 workflows),
  `check:runs` (98 runs, 0 failed), `npm audit --omit=dev` and `npm audit` in the four matrix
  folders `src/matrix/wingfoil-*/` (0 vulnerabilities); `git status --short` 0 lines after each leg.
  Leg 1 also ran the evidence above. No failed run, so no earlier report to keep beside it.
- The matrix: the compositions above that hold `methodology/kanban`: `presets/classic-kanban.yaml`,
  `feedback`'s `added-outcome`, `kanban`'s two examples and `wingfoil-dogfood`'s `with-software`,
  each composed twice, byte-identical, and run on 0.3.0 and 0.3.2, the oldest and newest releases
  `compat.yaml` lists in the range: 10 of the 32 runs, each `pass`. `kanban` has no conditional
  part.
- `check:runs` on 0.3.0 and 0.3.2 (dl-032 E3, `pack-compatibility`), 98 runs, 0 failed; `kanban`'s
  own, `tests/fixtures/runs/kanban.yaml`, 4 runs, each `pass`: `sw-life-cycle` started on `defaults`
  and `team-limits`. `kanban` ships no `main` (`delivery`, `work-item` and `release-flow` are `kind:
  sub`): the scenario is the composition's `main` that reaches its workflows, `software`'s
  `sw-life-cycle`, as in prel-006; `check:runs` only starts it. The change is two directives'
  `Precedence:` lines and the README, no workflow changed.
- The adoption runs (dl-032 E3): `kanban`'s README carries install steps ("Install and update"): 16
  runs, each `pass`, once per `init` template (`adopt:Scrum`, `adopt:Kanban`) on 0.3.0 and 0.3.2, on
  `kanban`'s two examples (`tests/fixtures/runs/adoption-kanban.yaml`), `feedback`'s `added-outcome`
  (`adoption-feedback.yaml`) and `wingfoil-dogfood`'s `with-software`
  (`adoption-wingfoil-dogfood.yaml`), the adoption compositions holding `kanban`.
- The dry run, in its own clean clone of `7e244ce4` on Node.js 22.21.0: `npm run publish:pack --
  --pack methodology/kanban --dry-run` exit 0; the tag `methodology/kanban@1.1.0` at `7e244ce4`, the
  catalog commit it would make `061b51fd` (both from the report); from the dry run's own output (the
  report keeps only the tag and the catalog commit, task-107), the range `>=0.3.0 <=0.3.2` (as
  Changes computed) and the digest
  `sha256:317f2ac0798e990e34a8ce84803b2eb7a62458d35bc139ae966400342b47a544`: the comparison base for
  `publish` (plan-090 point 10). The tag goes on `methodology/scrum@1.1.0`'s catalog commit (point
  10: each later tag lands on the previous pack's catalog commit), where `publish:pack` validates
  again, so the tag's commit and the catalog commit there differ; only the digest and the range are
  compared, the digest covering the files under `packs/methodology/kanban/` (`src/digest.ts` ›
  `packDigest`), which no later commit of this round changes.
- No run by hand: `pack-release-cycle` 10 asks for none, nor does plan-090; `pack-compatibility`'s
  run by hand is a charter's or an exit criterion's, and task-111's Acceptance asks for none.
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
  agent handed over, after `approve-publication` (`38a3fb08`); the agent read the report and the
  results.
- Tag: `methodology/kanban@1.1.0` (annotated, object `18f64489`), at
  `c71d2903496e8bdbd434409b52fbb31b03c5668f` (`methodology/scrum@1.1.0`'s catalog commit; `main`'s
  CI on it, run 46469197948, `success`). Annotation: the tag's name, then the CHANGELOG entry's
  whole first line `- 1.1.0 (minor): the Precedence lines of the directives definition-of-workflow
  and kanban.`.
- Catalog commit: `9adcd4d0be33469fad2c162f556a890da9610d28` (`methodology/kanban`'s new version in
  `catalog.yaml`, `CATALOG.md`, `catalog-index.json`), by `npm run publish:pack -- --pack
  methodology/kanban --report <path outside the repository>` (Node.js 22.21.0, after `npm ci` and
  `npm run build`). The entry reads the commit `c71d2903`, `status: active`, `pack_format: 1`,
  `requires_capabilities: [workflow-engine]`.
- The report (dl-044 P1), read by the agent: the publication matrix 32 runs, 0 failed, tolerance
  none; 16 compositions, each composed twice, byte-identical; the tag, the catalog commit, the
  digest and the range below, as the report gives them; the digest and the range checked against the
  Validation's dry run: no difference (the tag's commit and the catalog commit differ from the dry
  run's, as the Validation says).
- Digest: `sha256:317f2ac0798e990e34a8ce84803b2eb7a62458d35bc139ae966400342b47a544` (as the dry
  run).
- WingFoil range: `>=0.3.0 <=0.3.2` (as the dry run).
- Pushed together: `git push --atomic origin methodology/kanban@1.1.0 main` (`main` at `9adcd4d0`);
  `git ls-remote` reads the tag on `origin`, peeled to `c71d2903`.
- CI on the tag, run 46478627562 (publication mode, the step "Validate for publication" `success` on
  the `(…, 1)` jobs, skipped on the `(…, 2)` jobs): `success`, longest job 8 min 22 s. CI on `main`
  at `9adcd4d0`, run 46478627423: `success`, longest job 13 min 44 s, the step "Texts, the lines
  this push adds to main" `success` on the `(…, 1)` jobs. Pages, run 46478627340: `success`. No job
  over 25 minutes (plan-090 point 12).
- CB-6, live (spec-002 §6), anonymous, following `llms.txt`'s steps:
  - `https://wingfoil.github.io/wingfoil-templates/llms.txt`: 200;
  - `https://raw.githubusercontent.com/wingfoil/wingfoil-templates/main/catalog-index.json`: 200;
    filtered locally to `id: methodology/kanban`, `status: active`, `latest: 1.1.0`, versions
    `1.0.0` and `1.1.0`, its `wingfoil` `>=0.3.0 <=0.3.2`;
  - the version's `readme_url` ([README.md at the tag][tag-readme]): 200, the title `# Kanban`;
  - the version's `manifest_url` ([pack.yaml at the tag][tag-manifest]): 200, `format: 1`, `version:
    1.1.0`;
  - `https://wingfoil.github.io/wingfoil-templates/catalog-index.json`: 200, `status: active`,
    `latest: 1.1.0`, the same range and URLs.
- The records after the tag (the charter's note, the bugs' notes, the notice to WingFoil UI) are
  plan-090 point 11's.

[tag-readme]: https://raw.githubusercontent.com/wingfoil/wingfoil-templates/refs/tags/methodology/kanban@1.1.0/packs/methodology/kanban/README.md
[tag-manifest]: https://raw.githubusercontent.com/wingfoil/wingfoil-templates/refs/tags/methodology/kanban@1.1.0/packs/methodology/kanban/pack.yaml

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-11-29: `prepare` (plan-090 Steps 5): added by `memory add` (`be531b21`); the frontmatter's
  fields filled, the Changes written, `pack.yaml`'s `version` and the CHANGELOG entry set, the
  README's "Install and update" checked against `compat.yaml` (`5e3a7a32`); `check:packs` 101 files,
  0 problems, the CHANGELOG check among them.
- 2026-11-29: independent review (dl-017), with prel-010's and prel-011's: approve after
  amendments; no blocker, no major, one minor and one nit, both applied: the prepare commit cited;
  the class rests on `pack-authoring`'s "classed minor", the higher class when in doubt.
- 2026-11-30: `validate` (plan-090 Steps 6, point 9): the evidence on `7e244ce4`, recorded above;
  `check:release` passed on its first run, `main`'s CI on that head read.
- 2026-11-30: independent review of the Validation (dl-017), with prel-010's and prel-011's:
  approve; no blocker, no major, no minor, two nits, applied: the directive's wording; the CI's
  Texts step `success` on the `(…, 1)` jobs only.
- 2026-11-30: `approve-publication`: approved by the approver (`releasing → released`, `38a3fb08`);
  `main`'s CI on `38a3fb08`, run 46453778316, `success`. `publish`: run by the approver, the report
  read, the digest and the range as the dry run's, the CI on the tag and on `main` and Pages read,
  CB-6's live check passed; the Publication written.
- 2026-11-30: independent review of the Publication (dl-017), with the other three of plan-090:
  approve; no blocker, no major, no minor, two nits, applied: the catalog entry's values; the report
  bullet's wording.
