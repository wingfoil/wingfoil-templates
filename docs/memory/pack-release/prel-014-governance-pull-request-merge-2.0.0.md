---
id: prel-014-governance-pull-request-merge-2.0.0
type: pack-release
title: "governance/pull-request-merge 2.0.0"           # "<axis>/<name> <version>"
status: validating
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

<!-- The compatibility matrix: every WingFoil version tested, every preset composed, the
     determinism double-run, with the commands and their exit codes. -->

## Publication

<!-- The tag (<catalog pack id>@<version>, dl-004), the commit, the catalog.yaml digest. -->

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
