---
id: prel-010-software-1.1.0
type: pack-release
title: "software 1.1.0"
status: validating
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

<!-- The compatibility matrix: every WingFoil version tested, every preset composed, the
     determinism double-run, with the commands and their exit codes. -->

## Publication

<!-- The tag (<catalog pack id>@<version>, dl-004), the commit, the catalog.yaml digest. -->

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
