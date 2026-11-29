---
id: prel-012-methodology-kanban-1.1.0
type: pack-release
title: "methodology/kanban 1.1.0"
status: validating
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

<!-- The compatibility matrix: every WingFoil version tested, every preset composed, the
     determinism double-run, with the commands and their exit codes. -->

## Publication

<!-- The tag (<catalog pack id>@<version>, dl-004), the commit, the catalog.yaml digest. -->

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-11-29: `prepare` (plan-090 Steps 5): added by `memory add` (`be531b21`); the frontmatter's
  fields filled, the Changes written, `pack.yaml`'s `version` and the CHANGELOG entry set, the
  README's "Install and update" checked against `compat.yaml` (`5e3a7a32`); `check:packs` 101 files,
  0 problems, the CHANGELOG check among them.
- 2026-11-29: independent review (dl-017), with prel-010's and prel-011's: approve after
  amendments; no blocker, no major, one minor and one nit, both applied: the prepare commit cited;
  the class rests on `pack-authoring`'s "classed minor", the higher class when in doubt.
