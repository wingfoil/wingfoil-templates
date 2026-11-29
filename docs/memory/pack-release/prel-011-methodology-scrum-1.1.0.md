---
id: prel-011-methodology-scrum-1.1.0
type: pack-release
title: "methodology/scrum 1.1.0"
status: validating
pack: "pack-methodology-scrum"            # the pack element id (pack-<axis>-<name>)
version: "1.1.0"         # the semver being published
bump: "minor"            # major | minor | patch (pack-semver directive)
wingfoil: ">=0.3.0 <=0.3.2"        # COMPUTED from compat.yaml (formats + capabilities), e.g. ">=0.4.0 <0.6.0"; never chosen by hand (dl-002)
line: "current"            # the maintained line: current, or <major>.x for an N-1 maintenance line (dl-002)
tags: ["packs","scrum"]
---

## Changes

The second version of `methodology/scrum`, its first minor (plan-090, task-110):
- **The `Precedence:` lines** (minor; dl-025 D2, spec-001 §10.1, plan-063 ruling 6):
  `definition-of-done` and `scrum` read `Precedence: method` (plan-090 point 4).
- **bug-013** (fixed in the minor): the AGENTS.md section's "Roles" bullet and the `scrum`
  directive's "Accountabilities" bullet give the mapping of the Scrum accountabilities to roles as
  the default, the project's own mapping being the roles its workflows' phases name and `dna.yaml`
  › `team` gives (its `roles`, and who holds them). The directive's reading was ruled at task-110's
  backlog gate (`17641bc1`), a departure from its first Acceptance.
- **bug-015** (fixed in the minor): a new `scrum` bullet, "A `sprint` naming no Sprint": a task or
  a release whose `sprint` names a Sprint that does not exist is never selected, and no command
  says so; whoever writes or rewrites the field checks it against the Sprint's `id`, and `n/a —
  <reason>` leaves a task unselected. `sprint` (`version: 2`) › `sprint-planning` and
  `plan-release` ask for the same check. The behaviour of WingFoil is unchanged: the fix is in the
  guidance.
- **The README** (patch, carried by the minor): "Install and update" step 3 re-adds only what the
  project wrote itself, never what `init` scaffolded (the register's row "README step 3 'own
  entries'"); the paragraph "Updating from 1.0.0", with task-110's started-Sprint check: in the case
  read with WingFoil 0.3.0 and 0.3.2, a Sprint already started goes on where it was after the copy,
  and `workflow list` reports no diagnostic.

**Class: `minor`** (plan-090 ruling 2; `pack-semver`: something added, nothing removed or renamed):
no phase, step, role, parameter, default, path, id or state changes; `sprint`'s `version` moves
from 1 to 2 with its descriptions only, and a Sprint started on 1.0.0's files keeps its next step
(task-110's check). `requires: [base@^2, software@^1]` unchanged (2.1.0 and 1.1.0 inside them), and
no `formats` change. Two changes state obligations, weighed against `pack-semver`'s "a requirement
made stricter (a new gate, a required frontmatter field)", and read as minor: bug-015's check of
the `sprint` field is guidance in the directive and in two phases' descriptions, not a gate, a
field or a check WingFoil runs (WingFoil's behaviour is unchanged); bug-013's mapping as a default
loosens nothing and adds no role. A project on 1.0.0 neither changes behaviour nor stops validating
until it recomposes.

**Updating from 1.0.0** (the README and the CHANGELOG say it): recompose `methodology/scrum`, copy
the `.wingfoil/` files as in steps 2 and 3, regenerate the AGENTS.md region and paste it again; the
changed directives and `sprint` reach a project only by that copy; elements already written are not
changed, but a task or a release whose `sprint` names a Sprint that does not exist is worth checking
once. 1.0.0 stays tagged and listed, frozen (`pack-semver`: one living line before WingFoil 1.0).

`CHANGELOG.md`: the 1.1.0 entry under the `# Changelog` heading, whose first line, the tag's
annotation, is a whole sentence of 97 characters naming its four items (the lines, the two fixes,
the `sprint` workflow's version); the lines after it, indented, give each. `pack.yaml`: `version:
1.1.0`.

`pack.yaml`'s `formats` (`roles`, `memory`, `workflow`, `directive`, `memory-template`, each 1) and
`requires_capabilities: [workflow-engine]` give the range computed from `compat.yaml`: `>=0.3.0
<=0.3.2`, the range `catalog.yaml` lists for 1.0.0 since task-074 recorded WingFoil 0.3.2
(`0501be2b`; 1.0.0 was published with `<=0.3.1`), and plan-090's rehearsal's (to be confirmed by
the dry run at `validate`). The README's "Install and update" keeps spec-002 §2.3's temporary mark:
no release in `compat.yaml` provides `pack-install` (CB-3); its version mentions (the started-Sprint
check, "WingFoil 0.3.0" in "Sources and adaptations") are what was read, not install steps.

At `publish`, after `software@1.1.0` (`requires`' order), `publish:pack` adds 1.1.0 beside 1.0.0
under `methodology/scrum`'s `versions` in `catalog.yaml` and regenerates `CATALOG.md` and
`catalog-index.json`; CB-6's live check then reads `latest: 1.1.0` with both versions listed, and
the pack's README and `pack.yaml` at `refs/tags/methodology/scrum@1.1.0` (plan-090 point 10). The
records after the tag (the charter's note, bug-013's and bug-015's notes, the notice to WingFoil
UI) are plan-090 point 11's.

## Validation

<!-- The compatibility matrix: every WingFoil version tested, every preset composed, the
     determinism double-run, with the commands and their exit codes. -->

## Publication

<!-- The tag (<catalog pack id>@<version>, dl-004), the commit, the catalog.yaml digest. -->

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-11-29: `prepare` (plan-090 Steps 5): added by `memory add` (`c473385c`); the frontmatter's
  fields filled, the Changes written, `pack.yaml`'s `version` and the CHANGELOG entry set, the
  README's "Install and update" checked against `compat.yaml` (`f4d7e6e6`); `check:packs` 101 files,
  0 problems, the CHANGELOG check among them. prel-009's review finding that applies here (the class
  of the stated obligations) applied before this element's own review (`7544ec29`).
- 2026-11-29: independent review (dl-017), with prel-010's and prel-012's: approve after
  amendments; no blocker, no major, one minor and one nit, both applied: the commit of prel-009's
  findings; the CHANGELOG's first line names the `sprint` workflow (97 characters), its items
  counted as four.
