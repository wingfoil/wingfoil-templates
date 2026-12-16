---
id: plan-110-pack-cycle-first-release-governance-pull-request-merge-1.0.0
type: plan
title: "pack-cycle first-release: governance/pull-request-merge 1.0.0"
status: draft
workflow: "pack-cycle"
phase: "first-release"
tags: ["packs","governance","forge","W17"]
---

## Context

The `first-release` phase of `pack-cycle` (v10) for `pack-governance-pull-request-merge`, W17's
first pack (dl-049 D1, D7), authored on `main` by plan-108 (done on 2026-12-16). This plan
publishes `governance/pull-request-merge` 1.0.0 through `pack-release-cycle` (v12: `prepare`,
`validate`, `approve-publication`, `publish`) with its `pack-release`, prel-013, runs the charter's
live run, adds the two presets to `catalog.yaml`, then runs `pack-cycle` › `activate` (`accepted
→ active`) at the first tag (dl-033 O1). The `retrospective` follows `activate`, and its form is
ruled here (dl-033 O2). plan-087 (`governance/wingfoil-dogfood` 1.0.0) is the model.

**Preconditions, met.**
- `packs/governance/pull-request-merge` is on `main`, `version: 1.0.0`, `pack.yaml` format 3 (the
  first pack at format 3), its `CHANGELOG.md` holding a `1.0.0` entry whose first line is a whole
  sentence (`check:packs`, task-107). It requires `base@^2` (2.1.0 published) and
  `requires_capabilities: [workflow-engine]`; `conflicts` is empty.
- The exit criterion is met but for what this phase owes (plan-108's close, the charter's note of
  2026-12-15): Composition, Runs, the rules the engine does not hold, Offline end-to-end, Fake
  forge (provisional for its outputs written by hand), Examples, Catalog and Support claims;
  `check:runs` 112 runs with `pull-request-merge.yaml` and `adoption-pull-request-merge.yaml`
  prepared. Live run [E] and CB-1 … CB-3 and CB-6 are this phase's.
- `compat.yaml` lists 0.2.2 … 0.3.2; the pack's matrix selects 0.3.0 and 0.3.2.
- **The tech-specs this phase builds on** (dl-020 R3): spec-001, spec-002 and spec-004, on
  `main`. One fold-back waits: task-125's four readings that tighten spec-004 §6.4, owed at this
  phase by plan-108's dl-020 ruling (`docs/owed-items.md`); point 4 does it before `prepare`.

**Owed rows due at this phase** (`docs/owed-items.md`, owner claude, trigger this pack's
`first-release`): the fake forge checked against GitHub (the outputs of `gh pr create` and `gh pr
merge` written by hand, `merge` of an already merged pull request); the README's claims on the
push's forge path; spec-004 §6.4's fold-back.

**`main`'s CI before this plan** (`repository-practice` rule 3): the push of `634595ea`
(plan-108's close), read and recorded in the Execution Notes before `submit`.

**Reads made for this outline** (2026-12-16, `main` at `634595ea`, a scratch clone with its
remote removed, Node.js 22.21.0 after `npm ci` and the build, nothing pushed):
- **The dry run fails.** `npm run publish:pack -- --pack governance/pull-request-merge --dry-run`
  exits 1: "catalog.yaml is at format 2, whose pack_format stops at 2, and the pack is at format
  3: catalog.yaml moves to format 3 first (spec-001 §11)". spec-001 §11 says the catalog "moves to
  format 3 when it first lists such a version", and `publish:pack` does not make that move.
- **With `catalog.yaml` at format 3** (a scratch commit, its one line changed): `check:schemas` (13
  files), `check:packs` (119 files, 0 problems) and `index -- --check` (10 files) exit 0; the dry
  run exits 0: the publication matrix 42 runs, 0 failed, `tolerance applied: none`; the range
  `>=0.3.0 <=0.3.2`; the digest
  `sha256:7ad3e34dc16fc8cb2db7006e53bae15bea7a27a9a456b9d0f7f2d61f0d165276`, superseded by the
  commits of points 3 and 4: the rehearsal's and the Validation's dry runs are the comparison base
  (dl-044 P1).
- **The presets** `pull-request` and `kanban-pull-request` are on `main` under `presets/`, not in
  `catalog.yaml`'s `presets` (plan-108 point 3: their entries at `first-release`); the publication
  matrix composes the catalog's presets, so it does not compose them yet.
- **WingFoil's newest release** is 0.3.2 (npm `latest`).

## Proposed outline (ruled by the approver before `submit`)

Each point has a recommendation, or is proposed as written.

1. **Version and range.** `1.0.0`, class `major`: a first version (`pack-semver`). `publish:pack`
   computes the range from `compat.yaml`: today `>=0.3.0 <=0.3.2`. A newer WingFoil published
   before `publish` goes to the approver. *Recommended then:* publish on the releases `compat.yaml`
   lists, and let its intake extend the range.

2. **The catalog's move to format 3** (Reads). *Recommended:* (a) `catalog.yaml`'s `format: 3` in
   its own change before `prepare`, in point 3's task, a catalog at format 3 listing no format-3
   version for the commits between it and the tag: a departure from spec-001 §11's "when it first
   lists such a version", recorded as an erratum in spec-001's Execution Notes and folded back at
   point 4 ("at the latest when it first lists"). *Alternative:* (b) a tooling task first,
   `publish:pack` writing `format: 3` in its catalog commit when the version it adds is the first
   at format 3, spec-001 unchanged; one more task before the release.

3. **One pack task, task-129** (`kanban-delivery`, `pack: pack-governance-pull-request-merge`):
   - the live run (point 5) and its record in the task's Execution Notes, the evidence of the
     charter's Live run [E];
   - the fake forge's outputs of `gh pr create` and `gh pr merge --merge` replaced by the live
     run's, and `merge` of an already merged pull request checked against it; the fixtures'
     README, the fake and its contract test changed where the live outputs differ, the tester
     first (dl-058);
   - the README's two claims on the push's forge path reworded ("a path the pack's checks cover
     offline, against a fake forge, and that the first release's live run covered against
     GitHub"), and the `CHANGELOG.md`'s 1.0.0 entry unchanged unless the live run changes the
     pack;
   - point 2 (a)'s line, if ruled;
   - a finding of the live run that the pack does not hold (a workflow, the directive, the gate
     script or the CI file) stops the task and goes to the approver (dl-019): a fix under `packs/`
     inside this task, or a bug.
   It closes two owed rows (the fake forge against GitHub, the README's claims). *Alternative:* the
   live run at `validate`, no task: its outputs would then change files after the freeze.

4. **spec-004 §6.4's fold-back** (plan-108's dl-020 ruling), and point 2 (a)'s erratum of spec-001
   §11 if ruled: the specifications' text amended in one commit on `main` with their Execution
   Notes, as plan-107 step 2 folded ruling C's errata (`f02c1b16`), reviewed in this plan's step;
   it closes the third owed row.

5. **The live run** (the charter's Live run [E]; never in CI):
   - **The sandbox:** a public GitHub repository the approver creates and owns, *recommended*
     under the `wingfoil` organization, empty, no secret; the approver sets its branch protection
     as the README's install step 6 says (merge commits only, the gate's check required, the
     records' direct push allowed to the recording role) and grants the agent's runs nothing
     beyond it. Its name is recorded in task-129 and prel-013, as the project's own sandbox; the
     approver may rule it named nowhere, as plan-108 point 6's recorded repository.
   - **The composition:** the `base-only` example installed by the README's steps 2 … 5 as
     written, WingFoil 0.3.2 pinned: the run is also the install steps' check (CB-3).
   - **The run:** two tasks through `pull-request-loop`, one rejected and resubmitted on the way:
     `open` creates each pull request through the bindings; the gate fails before the approve and
     the finalize and passes after them; a squash is refused by the protection; `merge` makes a
     merge commit; the push of `main` after it passes the push check through the forge's API; the
     records' direct push passes; `merge` of an already merged pull request is tried once. The
     outputs of `gh pr create`, `gh pr merge --merge` and the API call are kept, every identity
     field replaced as plan-108 point 6 rules.
   - **Who runs what:** the agent runs every step but the approvals, its commits under its own
     identity (`claude`, `dna.yaml` `team.agents`), its forge calls through the `gh` login of this
     machine, on the sandbox only (an outward action this ruling authorizes, the sandbox the only
     repository written); the approver runs each `memory approve` and `memory reject` in the
     sandbox from the commands the agent hands over (`engine-practice` rule 7). *Alternative:* the
     approver runs the whole run from a script the agent writes.

6. **The presets' catalog entries** (plan-108 point 3): `pull-request` and `kanban-pull-request`
   in `catalog.yaml`'s `presets`, with `npm run index`. *Recommended:* in task-129 if `check:packs`,
   `index -- --check` and the matrix accept a preset whose pack the catalog does not list yet,
   the rehearsal reading it; else in one commit right after `publish`, before `activate`, the
   matrix run on `main` after it. The Validation composes them either way: point 8.

7. **A rehearsal before `prepare`'s `submit`,** after task-129's merge and point 4's commit, in a
   scratch clone of `main`, nothing pushed: `publish:pack` for real, then `npm test`,
   `check:schemas`, `check:packs`, `index -- --check`, `validate` and `check:runs` on the result,
   and the tag's annotation read (`git tag -n99`). The first format-3 entry in the catalog, its
   index at format 3 (plan-106 ruling C) and the first bindings in the index: a failure caused by
   them becomes a tooling task before prel-013 moves.

8. **The Validation evidence** (`pack-release-cycle` › `validate`, `pack-compatibility`, dl-032
   E3, dl-054 P1), recorded in prel-013 with commands and exit codes:
   - `npm run validate:publication -- --evidence`: the three examples and the two presets on 0.3.0
     and 0.3.2, each composition twice byte-identical (CB-2), no warning;
   - `npm run check:runs` on the same releases, naming the runs of `pull-request-merge.yaml` and
     `adoption-pull-request-merge.yaml` (the adoption run, once per `init` template);
   - task-129's live run cited as Live run [E];
   - `npm run publish:pack -- --pack governance/pull-request-merge --dry-run` in a temporary clone
     of the submitted head: the tag, the range and the digest;
   - `npm run check:release` from the submitted head on Node.js 22.21.0, then 22.12.0, its report
     written outside the repository and read into the Validation (CB-1 by `check:packs`' README
     rules, CB-3 by the README's "Install and update" against `compat.yaml`);
   - `main`'s CI on the submitted head, and the privacy check of the element and of the pack's
     files.
   An independent review of prel-013 (dl-017), its findings fixed, then `validating → releasing`.

9. **The private projects' check.** *Recommended:* none: the pack is optional, no private project
   composes it. prel-013 says so.

10. **`approve-publication`, `publish` and CB-6's live part,** proposed as written:
    `approve-publication` may rest on SA-2 (`engine-practice` rule 8) when its three conditions
    hold, the packet citing it; the approver pushes the approval commit, the agent reads `main`'s
    CI on it and then hands over, on Node.js 22.21.0, a clean tree, HEAD the approval's commit:
    `npm ci`, `npm run build`, `npm run publish:pack -- --pack governance/pull-request-merge
    --report <path>` and `git push --atomic origin governance/pull-request-merge@1.0.0 main`, both
    the approver's. The agent reads the report into the Publication against the Validation's dry
    run (a difference stops the record), the CI on the tag, on `main` and Pages, and CB-6's live
    check as prel-008's: `llms.txt` 200; `catalog-index.json` (raw and Pages) filtered to the pack:
    `status: active`, `latest: 1.0.0`, the range, and the version's `readme_url` and `manifest_url`
    at the tag 200. A failure there is a bug fixed forward: a published tag never moves.

11. **`activate`** after the push (and point 6's commit if it comes after `publish`): the charter's
    Execution Note committed first (the version, the tag, the catalog commit, CB-1, CB-2, CB-3,
    CB-6, the live run); then `accepted → active` by the approver's `memory submit` and its push.

12. **The retrospective** (dl-033 O1, O2), after `activate`. *Recommended:* the pack's own
    `pack-cycle` retrospective in the plan right after this one, covering plan-104 … this plan
    (the charter, `design`, the format's two tooling plans, `author` with plan-109, this release),
    its row added to `docs/owed-items.md` in the commit that records the ruling. *Alternative:* a
    retrospective shared with W17's second pack (the conversation pack, dl-049 D8) at its
    activation, this pack's phase open across that whole cycle (dl-033 O2).

13. **No notice and no feedback note.** No project has adopted the pack, and this repository does
    not (dl-049 D10). No note to WingFoil for the publication (dl-021 R1); a finding of the live
    run on WingFoil gets F-059.

14. **Nothing else ships.** No release of another pack, no decision-log. Reserved for this plan:
    prel-013, task-129; for a finding only: bug-019, F-059. Unused numbers are released at the
    close.

## Steps

Before every commit, the privacy check and `check:texts` (`repository-practice` rules 2, 5). After
every push to `main`, its CI is read (rule 3). Files are staged by name. The release work runs on
`main`; task-129 on its own branch in a worktree of its own.

1. **This plan** (product-owner): `main`'s CI on `634595ea` read; an independent review (dl-017),
   amended, re-reviewed if a decision changes (`engine-practice` rule 6); the outline ruled by the
   approver; submitted (`draft → active`).
2. **The sandbox** (the approver, point 5): created and protected; its name given in chat.
3. **task-129** (point 3) through `kanban-delivery`: added, its body reviewed, the approver's
   `pending → backlog`; Design, red (the tester), the live run and the build, review, dl-039's
   checks, the approver's `in-review → approved` and the merge's OK; merged, `main`'s CI read,
   `done`.
4. **The fold-back** (point 4), its commit on `main`, reviewed independently.
5. **The rehearsal** (point 7), recorded here. A failure: a tooling task first, before prel-013.
6. **`prepare`** (tech-lead): prel-013 added, its fields and Changes written; CB-3's check; an
   independent review; `draft → validating`.
7. **`validate`** (reviewer): point 8 on the submitted head, recorded in prel-013, reviewed
   independently, `validating → releasing`; `main` pushed by the approver and its CI read.
8. **`approve-publication`** (the approver, point 10), then **`publish`** (point 10); point 6's
   commit if it comes after.
9. **`activate`** (point 11).
10. **Close:** dl-020 per tech-spec; the owed rows closed or added; the reserved numbers released;
    the retrospective's plan named (point 12); `active → done`; the close's CI left to the next
    plan.

**Not in this plan:** the retrospective itself; the conversation pack (dl-049 D8); this
repository's adoption of the pack, which dl-049 D10 rules out.

## Handoff

- **claude** (product owner of this draft, pack author, developer, tech-lead of `prepare`, the
  rehearsal and `publish`'s records, reviewer's facilitator): never `memory approve` or `memory
  reject`, here or in the sandbox; never `publish:pack` for real outside a scratch clone, a tag,
  an activation or a push of `main`; pushes task-129's branch and, if point 5 is ruled as
  recommended, the sandbox's branches. The tester and the reviewers are separate agents (dl-058).
- **The approver:** rules points 1 … 14; creates and protects the sandbox; task-129's `pending →
  backlog` and `in-review → approved`, the merge's OK; the approvals in the sandbox; prel-013's
  `releasing → released`; `publish:pack --report` and the atomic push; the activation's `memory
  submit` and its push; every push of `main`; dl-020 at the close.
- **Done when** `governance/pull-request-merge@1.0.0` is tagged and pushed, `catalog.yaml` on
  `main` lists it and the two presets with the CI `success` on the tag, on `main` and on Pages,
  CB-6's live check and the live run are recorded, prel-013 is `released` with its Validation and
  Publication, the three owed rows are closed, the charter is `active`, and the retrospective's
  plan is named.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-16: added (`2285850b`); `workflow` and `phase` set by hand to `pack-cycle` and
  `first-release` (F-038, `engine-practice` rule 1).
