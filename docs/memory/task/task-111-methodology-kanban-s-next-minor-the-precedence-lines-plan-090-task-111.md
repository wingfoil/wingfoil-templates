---
id: task-111-methodology-kanban-s-next-minor-the-precedence-lines-plan-090-task-111
type: task
title: "methodology/kanban's next minor: the Precedence lines (plan-090 task-111)"
status: approved
pack: "pack-methodology-kanban"
depends_on: []
tags: ["packs","kanban"]
---

## Context

plan-090 hosts this task (its Steps 3; points 3 and 4 of its outline, ruled on 2026-11-27): the
content of `methodology/kanban`'s next minor, 1.1.0 (`prel-012`, prepared after this task), the
last of the round's four pack tasks. A pack task under `kanban-delivery` v7, pack-author, charter
`pack-methodology-kanban`; the CHANGELOG entry, the version and the range are `prepare`'s.

**What it adds**, the register's Open row (`docs/owed-items.md`): "`methodology/kanban`'s
directives' `Precedence:` line" (dl-025 D2, spec-001 §10.1, `pack-authoring`; plan-063 ruling 6:
the packs published before 2026-11-05 carry it from their next minor): `definition-of-workflow`
and `kanban` `Precedence: method` (plan-090 point 4). No bug of the round names `kanban`; its
AGENTS.md section names no role mapping or gate by value (bug-012's and bug-013's pattern), so no
section change is owed. Its README's step 3 already answers the row "README step 3 'own entries'"
(task-067), and plan-090 point 3 asks each pack task's README for an "Updating from 1.0.0"
paragraph: recompose, regenerate the AGENTS.md region and paste it again.

**What exists today** (`main` at `e5694420`, `methodology/kanban` 1.0.0 tagged):
`packs/methodology/kanban/directives/` (`definition-of-workflow`, `kanban`, neither with a
`Precedence:` line), `agents/section.md`, `workflows/` (`delivery`, `release-flow`, `work-item`),
and a `README.md` whose "Install and update" ends at step 8, with no "Updating from" paragraph.
`kanban`'s section, hence its part of the AGENTS.md region, does not change with this task (no
section or fragment changes). The region as a whole does: the reference composer takes every pack
from one tree (`src/output.ts`, `agentsRegion`), so a project recomposing from 1.1.0's tree gets
`base` 2.1.0's and `software` 1.1.0's changes too, in the region and the copied files. The
section's "Releases are decided by the Product Owner" names a role, not a mapping (the role is
`delivery` › `plan-release`'s own); weighed and left, as no bug of the round names it.

## Acceptance

1. **The `Precedence:` lines:** `definition-of-workflow` and `kanban` `Precedence: method`, each
   after the `# ` title and a blank line, followed by a blank line, as `base`'s
   `security-secrets.md`; the rest of each directive unchanged. No lint checks it (plan-090 point
   4): the Design lists each, and the build review reads them.
2. **The README:** after step 8, in "Install and update", as `software`'s and `scrum`'s, an
   **"Updating from 1.0.0."** paragraph: the project recomposes `methodology/kanban` and copies the
   `.wingfoil/` files as in steps 2 and 3, then regenerates the AGENTS.md region and pastes it
   again: `kanban`'s section is unchanged, but the region is composed from the whole tree, and from
   1.1.0's it carries `base` 2.1.0's and `software` 1.1.0's changes (their "Updating from"
   paragraphs); the directives' `Precedence:` lines reach it only by that copy; nothing in its
   elements changes. Step 3 and the
   rest of the README unchanged; the generated regions are not expected to change (`npm run index
   -- --check`).
3. **Not this task's:** the CHANGELOG entry, `pack.yaml`'s `version` and the range (`prepare`);
   the note on the charter `pack-methodology-kanban`, plan-090 point 11's; no file under `src/`,
   `.wingfoil/`, `presets/` or another pack changes, and no workflow, fragment, section or template
   of `kanban`; a change found needed there stops the task and goes to the approver (dl-019).
4. **Validation:** `npm test`, `npm run lint`, `npm run check:texts -- --base main`, `npm run
   check:packs`, `npm run index -- --check` and `npm run validate` pass with no warning,
   `tolerance applied: none`; the overlays `software-exit`, `scrum-exit`, `kanban-exit` and
   `feedback-exit` and the golden tree pass; `npm run check:runs` passes, its runs unchanged.
   `catalog.yaml`, `CATALOG.md`, `catalog-index.json` and `llms.txt` unchanged until `prepare`.
5. **The counts** the tooling tests take on this repository: each that moves stated in the
   Execution Notes with the test it changes, measured, not assumed (none is expected).
6. **Checks** (`kanban-delivery` › `review`, dl-039): the build review and its amendments; then,
   once, on the frozen commit, the branch CI `success`, its run id and every job's duration (a job
   over 25 minutes goes to the approver); dl-039's local list on Node.js 22.21.0 from a clean tree
   after `npm ci` and `npm run build`, as task-110 ran it.
7. **Delivery:** the branch `task/task-111-…` from `main`, in a worktree; after `approve`, a
   `--no-ff` merge on the approver's OK, `main` pushed by the approver (plan-090 ruling 13), its CI
   read, and `approved → done`; the privacy check of the branch's diff recorded
   (`repository-practice` rule 2).

## Design

On `task/task-111-…`, from `main` at `fb84cae6` (the backlog approval).

- **`directives/definition-of-workflow.md`** (criterion 1): `Precedence: method` after the
  `# Definition of Workflow` title and a blank line, followed by a blank line; the rest unchanged.
- **`directives/kanban.md`** (criterion 1): `Precedence: method` after the `# Kanban` title, in
  the same place; the rest unchanged.
- **`README.md`** (criterion 2): after step 8, before the generated `composition` region, a blank
  line and **"Updating from 1.0.0."**: the project recomposes `methodology/kanban` and copies the
  `.wingfoil/` files as in steps 2 and 3, then regenerates the AGENTS.md region and pastes it
  again: `kanban`'s section is unchanged, but the region is composed from the whole tree, and
  from 1.1.0's it carries `base` 2.1.0's and `software` 1.1.0's changes (their "Updating from"
  paragraphs). The directives' `Precedence:` lines reach the project only by that copy; nothing
  in its elements changes.

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, each red run: the
     command and its failing count (dl-018). An Acceptance criterion that cannot hold: why, the
     proposed reading and the approver's ruling with its date; the Acceptance text stays as
     approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-11-28: independent review of the body: approve after amendments (1 should-fix, 1 nit), both
  applied: the region regenerated and pasted again, since the composer takes every pack from one
  tree (plan-090 point 3's wording kept); the Product Owner sentence weighed in the Context.
- 2026-11-28: built (`33cfe0e4`) as the Design says. `npm test` 1537 pass, 0 fail (the count
  unchanged: no test reads the changed texts); `npm run check:runs` 98 runs, 0 failed
  (unchanged); `check:packs` 101 files, 0 problems; `index -- --check` 9 files up to date (no
  generated region moved); `validate` and the `kanban-exit` overlay `tolerance applied: none`;
  `check:texts -- --base main`, `lint` and `check:schemas` exit 0. No count moved (criterion 5).
- 2026-11-28: independent build review: approve after amendments (1 minor, 1 nit), both applied
  (`7822ed1e`): "the whole tree, and from 1.1.0's" became "composed from every pack's section, so
  with `base` 2.1.0 and `software` 1.1.0", since `kanban`'s `requires` does not force those
  releases; "Both directives'" names which lines. Criteria 1 and 3 confirmed (2 lines per
  directive, only the three pack files changed). Wording only, so no re-review.
- 2026-11-28: privacy check of the branch's diff (`repository-practice` rule 2): no local path, no
  session mention, no project named outside this repository.
- 2026-11-28: criterion 6's checks, once, on the frozen commit `0973ceec`: the branch CI
  `success`, run 46149853710, its jobs `validate (22.12.0, 1)` 17m11s, `(22.12.0, 2)` 5m18s,
  `(22.21.0, 1)` 10m57s, `(22.21.0, 2)` 4m58s, none over 25 minutes; dl-039's local list on
  Node.js 22.21.0 from a clean clone after `npm ci` and `npm run build`: its 18 commands exit 0
  (`npm test` 1537 pass, 0 fail; `validate`, the four overlays `tolerance applied: none`, the
  golden tree `0.2.2` as on `main`; `check:runs` 98 runs, 0 failed), the tree clean after.
- 2026-11-28: approved by the approver (`8b28e63a`); merged `--no-ff` into `main` at `6a0f0dd4` on
  the approver's OK; `main` pushed by the approver, its CI read before `done`.
- 2026-11-29: `main` pushed by the approver; its CI on `a20a242f` `success` (run 46305953842, its
  four `validate` jobs) and Pages `success` (run 46305953833).
