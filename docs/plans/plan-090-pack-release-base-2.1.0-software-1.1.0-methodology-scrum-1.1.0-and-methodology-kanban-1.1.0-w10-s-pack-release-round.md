---
id: plan-090-pack-release-base-2.1.0-software-1.1.0-methodology-scrum-1.1.0-and-methodology-kanban-1.1.0-w10-s-pack-release-round
type: plan
title: "pack-release: base 2.1.0, software 1.1.0, methodology/scrum 1.1.0 and methodology/kanban 1.1.0, W10's pack release round"
status: active
workflow: "pack-release"
phase: "release"
tags: ["packs","base","software","scrum","kanban","W10"]
---

## Context

The pack release round of W10 (the sequencer › W10's order: after the presets,
`governance/feedback` and `governance/wingfoil-dogfood`, before this repository's adoption): the
next version of each of the four packs whose fixes and additions the register holds, through
`pack-release` › `release`, which includes `pack-release-cycle` (`prepare → validate →
approve-publication → publish`). Named as the next plan by plan-089's close. `main` at `c33f6a22`
(plan-089's `active → done`), pushed by the approver; its CI read: CI 45888295271 and Pages
45888295309, both `success` (plan-089 point 7).

The first release under `pack-release-cycle` 10 (plan-089): `validate` runs `npm run
check:release` (dl-054 P1); at `approve-publication` the approver pushes the approval commit and the
agent reads `main`'s CI on it before handing over the publication's commands (dl-053 P1).

**Published today:** `base` 2.0.1, `software` 1.0.0 (`base@^2`), `methodology/scrum` 1.0.0 and
`methodology/kanban` 1.0.0 (each `base@^2`, `software@^1`); their charters `active`.

**The register's Open rows this round settles** (`docs/owed-items.md`), by pack:
- **`base`:** "bug-011's fix" (`security-secrets` names its exceptions: the emails of `dna.yaml` ›
  `team.members` and the git identity's email in a commit's author header); "bug-014's fix"
  (`governance-evolution` › `apply` asks for `AGENTS.md` updated outside the generated region);
  "`base`'s directives' `Precedence:` line and its AGENTS.md section stating spec-001 §10.1's
  table"; the Memory templates' optional fields (`decision-log`: `contributor`, `credit`,
  `reported_by`; `task`: `reported_by`, holding feedback ids as well as note paths); "`base`
  composed without `software`" (no directive for `product-owner`, the role of
  `decision-log-ingest` › `capture`: a directive for that role, or a reading that the advice
  stands; claude's row).
- **`software`:** "bug-012's fix" (its AGENTS.md section names the agent's roles and the `bug`
  gates by reference to `dna.yaml` and `memory.yaml`, with dl-041 G1's wording in the section and
  the README); its directives' `Precedence:` line; the Memory templates' optional fields (`adr`,
  `bug`, `tech-spec`: `contributor`, `credit`, `reported_by`; `release`: `backlog_committed`,
  `waves`, `## Scope changes`).
- **`methodology/scrum`:** "bug-013's fix" (its AGENTS.md section names the role mapping as its
  default, pointing to the workflows' roles and `dna.yaml`); "bug-015's fix" (`sprint-planning`,
  `plan-release` and the `scrum` directive name the risk of a `sprint` naming no Sprint; WingFoil's
  side is F-043); its directives' `Precedence:` line.
- **`methodology/kanban`:** its directives' `Precedence:` line.
- **The round:** "A check of the CHANGELOG's first line, which becomes the tag annotation" (where
  it goes ruled here, `check:packs` recommended); "`npm run check:release`'s report: the counts'
  lines" (`workflow list` ends with `}`, the dry run with "- Not pushed: …"); "The notice to
  WingFoil UI" (what of its adoption feedback was captured, bug-011 … bug-015, dl-041, F-043 …
  F-046, and the fix published; its text shown to the approver first); "`pack-semver` rule for
  fixes and changed defaults" (trigger: the next pack release that is a fix or changes a default).

bug-011 … bug-015 are `approved`, `minor` (plan-064 ruling 6). The packs' directives today carry no
`Precedence:` line: `pack-authoring` asks for it on the first line after the `# ` title (dl-025 D2,
spec-001 §10.1), and no lint checks it.

**Not in this round:** `governance/feedback` and `governance/wingfoil-dogfood` (no row names their
next release; their four directives carry no `Precedence:` line either, point 4); this repository's
adoption and its pin upgrade (next in W10); "The private projects' check scripted" (its trigger is a
release that needs a private check, and `pack-release-cycle` 10 asks for none, point 9); the
sequencer's W10 state (its row's trigger, the next sequencer update, at the latest W10's close).

## Proposed outline (ruled by the approver before `submit`)

Each point with a recommendation.

1. **One plan, four pack-releases.** Recommended: this plan carries the four, as plan-052 carried
   three: `prel-009` `base` 2.1.0, `prel-010` `software` 1.1.0, `prel-011` `methodology/scrum`
   1.1.0, `prel-012` `methodology/kanban` 1.1.0, numbered and prepared in that order (`requires`'
   order, `base` first). One outline, one close, one notice. *Alternative:* one `pack-release` plan
   per pack (four outlines and closes, the tooling task in the first).
2. **The classes: `minor` for all four.** Recommended: the four packs published before 2026-11-05
   "carry it [the `Precedence:` line] from their next minor release, classed minor"
   (`pack-authoring`, plan-063 ruling 6); `base` and `software` also add optional template fields,
   "something added" (`pack-semver`'s minor). The bug fixes ride in the minors, and their own class
   (bug-011's note proposed a patch: wording only) is moot; no rule for fixes is needed to classify
   them. The row "`pack-semver` rule for fixes and changed defaults" stays Open, its trigger
   reworded "the next pack release that carries fixes only, or changes a default". No `requires`
   changes: a minor of `base` and `software` stays inside `base@^2` and `software@^1`. The WingFoil
   range is computed from `compat.yaml` at `prepare` (dl-002), expected `>=0.3.0 <=0.3.2` as today.
3. **Five tasks, split by kind and by pack** (plan-049 ruling 4's split), each added with `memory
   add` on `main`:
   - **task-107, tooling** (`tooling-delivery` v5, developer, `pack: ""`): the CHANGELOG check in
     `check:packs` (point 6) and `check:release`'s two counts' lines (point 7); red first (dl-018).
   - **task-108, `base`** (`kanban-delivery` v7, pack-author, `pack: pack-foundation-base`):
     bug-011, bug-014, the `Precedence:` lines and the AGENTS.md section's table (point 4),
     `decision-log`'s and `task`'s fields (point 5), and the row "`base` composed without
     `software`": its two options (a directive for `product-owner`, or a reading that the advice
     stands) in the task's body, with a recommendation, ruled at its backlog gate (`plan`, `pending
     → backlog`, comes before `design`).
   - **task-109, `software`** (`kanban-delivery` v7, `pack: pack-foundation-software`): bug-012,
     the `Precedence:` line, `adr`'s, `bug`'s, `tech-spec`'s and `release`'s fields.
   - **task-110, `methodology/scrum`** (`kanban-delivery` v7, `pack: pack-methodology-scrum`):
     bug-013, bug-015, the `Precedence:` lines.
   - **task-111, `methodology/kanban`** (`kanban-delivery` v7, `pack: pack-methodology-kanban`):
     the `Precedence:` lines.

   Each task on `task/task-<n>-<slug>` from `main`, merged into `main` with `--no-ff` at its
   `deliver` on the approver's OK (no plan branch: a pack-release's elements and approvals live on
   `main`, as plan-087's). Each pack task's Acceptance names, besides its fixes:
   - its README: the lines its fixes change; an "Updating from 2.0.1" (`base`) or "Updating from
     1.0.0" paragraph, as `base`'s README carries one per previous version: recompose, regenerate
     the AGENTS.md region and paste it again (bug-012 … bug-014 and the precedence table change
     it), and the optional fields reach a project only through its copied templates; and, in
     `base`'s, `software`'s and `methodology/scrum`'s, the row "README step 3 'own entries'" (its
     trigger "the next README pass" is this one), as `methodology/kanban`'s answers it (task-067);
   - its CHANGELOG left to `prepare`;
   - `npm run check:packs`, the compositions, the matrix and `check:runs` on its branch.

   *Alternative:* one pack task for the four packs (`kanban-delivery`'s `pack` names one charter,
   so it departs from the workflow).
4. **The `Precedence:` classes** (spec-001 §10.1). Recommended: `base`'s `security-secrets`
   `security`, its `claim-sources`, `doc-versioning` and `traceability` `foundation`; `software`'s
   `determinism` `foundation`; `methodology/scrum`'s `definition-of-done` and `scrum` and
   `methodology/kanban`'s `definition-of-workflow` and `kanban` `method`. `base`'s AGENTS.md
   section states §10.1's table and its rules (the stricter rule wins; ties by class; a project's
   `custom/` directives declare their class; escalation by `decision-log-ingest`). No lint in this
   round. The governance packs' four directives without the line: `pack-authoring` asks review to
   check the line "for every pack version prepared after 2026-11-05", and prel-007 and prel-008
   were, so their reviews (and the authoring tasks' reviews) missed it; a dated note on prel-007
   and prel-008 records the miss, and a new Open row carries the fix (owner approver, trigger each
   governance pack's next release). *Alternative:* their releases joined to this round
   (`governance/feedback` 1.1.0, `governance/wingfoil-dogfood` 1.1.0).
5. **The Memory templates' fields** (plan-074 point 6; the register's row). Recommended: the
   fields only, copied from WingFoil 0.3.2's `init` templates with their names and types, each
   optional (not in `frontmatter.required`), and not 0.3.2's `id: ""` and `status:` lines (a
   `release` template declaring `id` meets the kanban open point 3 row); `reported_by` an optional
   list whose values are feedback ids or feedback note paths, provenance only (plan-074 point 6),
   its comment adapted (0.3.2's names the notes only); `release`'s `## Scope changes` section as
   0.3.2 writes it. Each task's Design lists the fields against 0.3.2's files; `check:packs` and
   `check:runs` (whose `memory add` steps create an element of each changed type on 0.3.0 and
   0.3.2) check them, the scenarios extended where a changed type has no `memory add` yet.
6. **The CHANGELOG check** (task-107; dl-028 D1, dl-052 D2). Recommended: in `check:packs`, where
   `author` and `prepare` meet it, for a pack's `CHANGELOG.md` (a heading `# …` skipped): its first
   entry starts `- <version>`, followed by `:` or a space, equal to `pack.yaml`'s `version`; and
   that first line, which `publish:pack` reads alone into the tag annotation (`changelogEntry`), is
   a whole sentence ending with `.` within 100 characters, the rest of the entry indented on the
   lines after it (the risk met at task-104, plan-087 point 2). Stricter than `changelogEntry`,
   which takes the first matching line anywhere in the file. A pack with no `CHANGELOG.md`, or one
   with no entry, fails (`pack-authoring` requires the file in every pack, and every published pack
   has one). All six published CHANGELOGs pass it today. Red first on fixtures: another version
   first; a first line wrapped mid-sentence; an empty file. task-107 also updates the fixture trees'
   CHANGELOGs (the golden tree's are a bare `- 1.0.0`, and `tests/check-packs.test.ts` expects it
   to pass; the empty ones of `merge/example-1`, `merge/example-2` and `resolve/full`), a sentence
   entry for each pack, and re-records any digest or index expectation the edit changes. It runs
   in CI with `check:packs`, so the first release it meets is this round's.
7. **`check:release`'s counts' lines** (task-107; plan-089's close). Recommended: an informative
   line for each: for `workflow list`, the number of workflows its JSON lists (`workflows: <n>`);
   for the dry run, the tag and the catalog commit it would make, read from its output; the rest of
   the report as task-106 wrote it, tests extended. *Alternative:* the rule kept as written, the row
   Closed by a note.
8. **The order.** Recommended: task-107 first, merged before any `prepare` (its check meets the
   CHANGELOG entries `prepare` writes, and its counts' lines the first report); the four pack tasks
   after it, one at a time in `prel`'s order (each body reviewed, accepted into the backlog by the
   approver, built, reviewed, `in-review` approved by the approver, merged on the approver's OK,
   `main` pushed by the approver and its CI read); then the rehearsal of the publication, as
   plan-052 step 3: on a scratch clone with a fictional local git identity (no commit or tag in it
   carries the approver's), a simulated `prepare` commit for the four, the four `publish:pack` runs
   in order, each tag's annotation read with `git tag -n99` (point 6's purpose), nothing pushed,
   then the whole suite, `check:packs`, `index -- --check`, `validate` and `check:runs`, the clone
   deleted after (`check:release`'s dry run covers one pack on an unchanged catalog, not the
   catalog entries the earlier ones add); a failure becomes a tooling task before `prepare`; then
   `prepare` of the four in order (version, `formats`, `requires_capabilities`, the computed
   range, the CHANGELOG entry, the README's
   "Install and update" against `compat.yaml`); then `validate` of each, its independent review
   and `submit` (`validating → releasing`); then `approve-publication` and `publish` of each.
   *Alternative:* the four pack tasks in parallel (separate files; four gates open at once).
9. **`validate`** (`pack-release-cycle` 10). Recommended, for each pack-release: the matrix (every
   preset and documented combination holding the pack, on 0.3.0 and 0.3.2), `check:runs` on both,
   the adoption run once per `init` template for a pack whose README carries install steps (dl-032
   E3), and `npm run check:release -- --pack <id> --report <path outside the repository> --node
   <22.21.0's bin> --node <22.12.0's bin>` from the submitted head, its report read into the
   Validation (a failed run's report beside the rerun's). No private projects' check: the row stays
   Open.
10. **`approve-publication` and `publish`** (dl-053 P1, dl-044 P1). Recommended: the approver
    approves the four (`releasing → released`) with the commands the agent hands over, then pushes
    `main` once; the agent reads `main`'s CI on the last approval commit. Then, one pack at a time
    in `prel`'s order, the agent hands over `publish:pack --report <path>` and the atomic push of
    its tag and `main`; after each push, the agent checks the tag with `git ls-remote` (plan-087's
    silent push) and reads `main`'s CI on that catalog commit before handing over the next pack's
    commands (only `base@2.1.0` lands on the approval commit; each later tag lands on the previous
    pack's catalog commit, and dl-053 rejected tagging a commit whose CI was not read). One push
    per pack, so GitHub's limit of three tags per push (plan-052 step 10) is never met. The agent
    reads each report into the pack-release's Publication, checks its digest and range against the
    dry run the Validation recorded, and runs CB-6 live. *Alternative:* one push after each
    approval.
11. **The records after the tags.** Recommended: an Execution Note on each charter (the version, the
    tag, the catalog commit) and on bug-011 … bug-015 (fixed in, published at); the notice to
    WingFoil UI drafted, its text shown to the approver, sent only on the approver's OK, then its
    row Closed; the notes on prel-007 and prel-008 and the governance packs' new row (point 4);
    the register's rows of this round to Closed, or re-triggered as ruled, in the close's commit.
12. **Checks** (dl-039 R1 … R3). Recommended: for each task, the build review and its amendments,
    then once on its frozen commit its branch CI and the local list on Node.js 22.21.0; for the
    pack-releases, `validate`'s list (point 9), whose `check:release` replaces the clean clones; a
    job over 25 minutes goes to the approver.
13. **The pushes** (plan-088 point 8; dl-053). Recommended: every push of `main` the approver's;
    `main` pushed at this plan's `submit`, after each task's merge and close, after the approvals
    and with each tag (point 10), and at the close, its run read by the next plan. The agent pushes
    the task branches.

## The approver's rulings

Given by the approver on 2026-11-27, in chat: "ok procedi", on the outline as reviewed and
re-reviewed (`c2d0e34b`). Points 1 … 13 stand as recommended:
1. **Point 1:** one plan, four pack-releases, `prel-009` … `prel-012` in `requires`' order.
2. **Point 2:** `minor` for all four; the `pack-semver` row stays Open, its trigger reworded.
3. **Point 3:** five tasks, task-107 (tooling) and task-108 … task-111 (one per pack), each on its
   own branch merged into `main`; task-108's two options in its body, ruled at its backlog gate.
4. **Point 4:** the classes as listed; the governance packs' line by a new row, prel-007's and
   prel-008's miss by dated notes.
5. **Point 5:** the fields only, from 0.3.2's templates, checked by `check:packs` and `check:runs`.
6. **Point 6:** the CHANGELOG check in `check:packs`, the file required, the fixtures updated.
7. **Point 7:** `check:release`'s two counts' lines made informative.
8. **Point 8:** task-107, the four pack tasks one at a time, the rehearsal, then the releases.
9. **Point 9:** `validate`'s list with `check:release` on 22.21.0 and 22.12.0; no private check.
10. **Point 10:** four approvals and one push; then one pack at a time, `main`'s CI read on each
    catalog commit before the next pack's commands.
11. **Point 11:** the records after the tags; the notice sent only on the approver's OK.
12. **Point 12:** dl-039's checks for the tasks; `validate`'s list for the pack-releases.
13. **Point 13:** every push of `main` the approver's.

## Steps

On `main`, except each task's build on its own branch (point 3). Before every commit, the privacy
check (`repository-practice` rule 2) and `npm run check:texts` on the staged diff (rule 5); after
every commit under `.wingfoil/`, `docs/memory/` or `docs/plans/`, `npm run -s wingfoil -- workflow
list` and `npm run lint` exit 0. Files staged by name.

1. **This plan:** an independent review by a subagent (dl-017), amended, the outline ruled by the
   approver, then submitted (`draft → active`), `main` pushed by the approver.
2. **task-107** (tooling, points 6, 7), through `tooling-delivery` v5 to `done`.
3. **task-108 … task-111** (`base`, `software`, `methodology/scrum`, `methodology/kanban`), each
   through `kanban-delivery` v7 to `done`, in that order (point 8).
4. **Rehearsal of the publication** (tech-lead, point 8), on a scratch clone, nothing pushed.
5. **`prepare`** (tech-lead): `prel-009` … `prel-012` added and filled in order, each submitted
   (`draft → validating`).
6. **`validate`** (reviewer): point 9 for each, its independent review recorded, then submitted
   (`validating → releasing`).
7. **`approve-publication`** (approver) and **`publish`** (tech-lead): point 10.
8. **Records:** point 11.
9. **Close:** the account per tech-spec (dl-020); the register's rows; `active → done`; the next
   plan named (this repository's adoption, its `wingfoil-release-intake` first).

## Handoff

- **claude (facilitator; developer of task-107; pack-author of task-108 … task-111; tech-lead of
  `prepare` and `publish`):** every step except the approvals, the pushes of `main`, the merge OKs,
  `publish:pack` and the notice's sending. It never runs `memory approve` or `memory reject`, nor
  `publish:pack`: it gives the approver the commands, with `cd`, `--reason` and the full id (the
  pinned 0.2.2 resolves no short reference). The one exception: the rehearsal's `publish:pack`
  runs (point 8), in a scratch clone with a fictional local identity, nothing pushed, the clone
  deleted after, as plan-087's rehearsal (stated here, where plan-087 did not). No pull request.
  Repository texts follow `repository-practice`.
- **Reviewers (subagents):** this plan; each task's body and build; each pack-release at
  `validate`; the close; each re-review a fix that changes a decision needs (dl-017), each record
  (dl-017 R3) the verdict, the count per severity, the fixing commit, what was applied, or not and
  why.
- **Approver:** the outline (before `submit`); each task's acceptance into the backlog and at
  `in-review`; each merge OK; every push of `main`; the four approvals; `publish:pack` and its
  push; the notice's text and its sending.
- Done when the four versions are tagged and in the catalog with CB-6 read, the five tasks `done`,
  the charters and bug-011 … bug-015 carry their notes, the notice is sent or ruled, and the round's
  rows are Closed or re-triggered as ruled. The plan then goes `active → done`.

## Execution Notes

<!-- Filled while the plan runs: deviations, blockers, decisions taken, WingFoil friction
     (also recorded in docs/wingfoil-feedback/). At wave close: per tech-spec, the errata and
     rulings recorded in the wave, and the element the approver names to fold them back, or the
     ruling that none is needed (dl-020).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->

- 2026-11-26: independent review of the plan (dl-017): approve after amendments; no blocker, eight
  should-fix, six nits. Applied (`e0c619b3`): point 6's check covers the first line's wrap (a
  whole sentence within 100 characters), the heading and a pack with no CHANGELOG, stricter than
  `changelogEntry`; point 10 reads `main`'s CI on each catalog commit before the next pack's
  `publish:pack`, one push per pack (GitHub's three-tag limit); point 8 gains plan-052 step 3's
  rehearsal (Steps 4); task-108's two options in its body, ruled at the backlog gate (`plan` comes
  before `design`); point 2 grounded in `pack-authoring`'s "classed minor" and `pack-semver`'s
  "something added", the trigger keeping "changes a default"; point 5 names `check:packs` and
  `check:runs` (`lint` and the matrix read no template), the fields only, `reported_by`'s comment
  adapted; the "Updating from" paragraphs and the row "README step 3 'own entries'" in the pack
  tasks; prel-007's and prel-008's missed line recorded by notes (point 4). Nits applied:
  `kanban-delivery` v7, point 13's sources, `check:release`'s flags, `check:packs` in the
  Acceptance, the sequencer's W10 row under "Not in this round" with its trigger.
- 2026-11-26: re-review: approve after amendments; no blocker, two should-fix, two nits, all
  applied in the next commit. **Should-fix:** point 6's rule would turn the golden tree red (its
  CHANGELOGs a bare `- 1.0.0`): task-107 updates the fixture trees' CHANGELOGs, an empty file
  fails, and the file is required in every pack (`pack-authoring`), the catalog exemption dropped;
  the rehearsal's `publish:pack` runs conflicted with the Handoff: stated as its one exception, in
  a scratch clone with a fictional local identity, nothing pushed. **Nits:** the rehearsal reads
  each tag's annotation with `git tag -n99` and runs `check:runs`; point 4's rule 6 citation
  dropped (prel-007 and prel-008 make no claim about the line), the authoring tasks' reviews named.
- 2026-11-27: the approver's rulings recorded (`cc9f826f`), the plan submitted `draft → active`
  (`f897c64d`), `main` pushed by the approver; its CI read: CI 45968507128 `success` (its four
  `validate` jobs) and Pages 45968507183 `success`. Steps 2: task-107 added (`4a7aab6b`), its body
  reviewed and re-reviewed (task-107 › Execution Notes), submitted `draft → pending`
  (`ba110496`).
- 2026-11-27: task-107 accepted into the backlog (`7dfac6cf`), built and reviewed on its branch,
  dl-039's checks on `7e4aca8e` (branch CI 45985749222 `success`, longest job 16m42s; the local
  list on 22.21.0 exit 0), `in-review → approved` (`7faf8255`), merged into `main` on the
  approver's OK (`09a4af7d`).
- 2026-11-27: `main` pushed by the approver; its CI on `cadca35d` 45996180999 `success` and Pages
  45996181122 `success`; task-107 `approved → done`. Steps 3: task-108 added (`6668e0e4`), its
  body reviewed and re-reviewed, submitted `draft → pending` (`b975b31a`).
- 2026-11-27: task-108 (`base`'s content) accepted into the backlog with option (a) and bug-011's
  third exception (`401efd3d`), built and reviewed on its branch, dl-039's checks on `44b10c2b`
  (branch CI 46012186819 `success`, longest job 14m50s; the local list on 22.21.0 exit 0),
  `in-review → approved` with criterion 1's author and committer headers accepted (`51b1fb65`),
  merged into `main` on the approver's OK (`0be6a781`). It added an Open row:
  `governance/feedback`'s README sentence on `reported_by`, trigger that pack's next release.
- 2026-11-27: task-108 `done` (`main`'s CI on `f5c8a31e` `success`, run 46043800402); its worktree
  and branch removed. task-109 (`software`) added on `main` (`d724938d`), its body reviewed (approve
  after amendments, all applied) and re-reviewed (approve after amendments: three lines reflowed),
  then submitted `draft → pending` (`5966a614`). Its Context states a departure from ruling 5: no
  `check:runs` run can add a `release` (the runner sets no field), read by hand instead.
- 2026-11-28: task-109 (`software`): in `in-progress` its Design (`23cedb21`), built (`05471c35`),
  the build review's major ruled by the approver (i): the OK at `publish` comes after the tag,
  before the publication (`bae2105d`); point 11 owes a dated note on dl-041 recording G1's
  erratum. dl-039's checks on `78246078` (branch CI 46113609079 `success`, longest job 11m31s; the
  local list on 22.21.0 exit 0, `check:runs` 98 runs), `in-review → approved` (`fd8214b3`), merged
  into `main` on the approver's OK (`f5172ad0`).
- 2026-11-28: task-109 `done` (`main`'s CI on `f574a1d0` `success`, run 46122622065); its worktree
  and branch removed. task-110 (`methodology/scrum`): body reviewed twice (all applied), its
  departure ruled at the backlog gate (`17641bc1`: the `scrum` directive's Accountabilities given
  bug-013's reading); Design `in-progress`, built (`298805c0`), a Sprint started on 1.0.0's files
  read going on after 1.1.0's copied on 0.3.0 and 0.3.2; the build review's minor and a nit applied
  (`015b6e96`); dl-039's checks on `015b6e96` (branch CI 46129403471 `success`, longest job 11m22s;
  the local list on 22.21.0 exit 0); `in-review → approved` (`9cf5ab2a`), merged into `main` on the
  approver's OK (`765f408e`).
- 2026-11-28: task-110 `done` (`main`'s CI on `addd7995` `success`, run 46136218930); its worktree
  and branch removed. task-111 (`methodology/kanban`) added (`10aa1ccf`), its body reviewed (all
  applied), accepted into the backlog (`fb84cae6`); Design `in-progress`, built (`33cfe0e4`), the
  build review's minor and nit applied (`7822ed1e`); dl-039's checks on `0973ceec` (branch CI
  46149853710 `success`, longest job 17m11s; the local list on 22.21.0 exit 0); `in-review →
  approved` (`8b28e63a`), merged into `main` on the approver's OK (`6a0f0dd4`).
- 2026-11-29: task-111 `done` (`main`'s CI on `a20a242f` `success`, run 46305953842); its worktree
  and branch removed. Steps 3 complete: task-108 … task-111 `done`.
- 2026-11-29: Steps 4, the rehearsal (point 8), in a scratch clone of `main` at `a20a242f` with no
  remote, Node.js 22.21.0, a fictional local identity (every commit and tag in it carries it),
  nothing pushed. `npm ci` and `npm run build` exit 0; a simulated `prepare` commit (the four
  `pack.yaml` versions, `base` 2.1.0 and the others 1.1.0, and a one-sentence CHANGELOG entry
  each); then `npm run publish:pack -- --pack <id> --report <path>` for `base`, `software`,
  `methodology/scrum` and `methodology/kanban` in order: each exit 0, its publication matrix 32
  runs, 0 failed, `tolerance applied: none`, the range `>=0.3.0 <=0.3.2`, an annotated tag and a
  catalog commit (`catalog.yaml`, `catalog-index.json`, `CATALOG.md`); `base@2.1.0` at the
  `prepare` commit, each later tag at the previous pack's catalog commit (point 10). `git tag -n99`
  reads each annotation's whole first line (point 6's purpose). On the result: `npm test` 1537
  pass, 0 fail; `check:schemas` 10 files; `check:packs` 101 files, 0 problems; `index -- --check`
  9 files up to date; `validate` 32 runs, 0 failed, `tolerance applied: none`; `check:runs` 98
  runs, 0 failed; the tree clean. No failure, so no tooling task; the clone deleted. The digests
  cover the simulated CHANGELOG entries, so `validate`'s dry runs, not these, are the comparison
  base for `publish`.
- 2026-11-29: Steps 5, `prepare`: prel-009 (`base` 2.1.0), prel-010 (`software` 1.1.0), prel-011
  (`methodology/scrum` 1.1.0) and prel-012 (`methodology/kanban` 1.1.0) added in order, each with
  `pack.yaml`'s `version`, its CHANGELOG entry (a first line within 100 characters that
  `check:packs` accepts) and its Changes; the range `>=0.3.0 <=0.3.2` for the four. prel-009's
  review (one major: the class of `product-owner`'s directive and of the precedence rules argued)
  and re-review, then prel-010 … prel-012's review, all approve after amendments, all applied
  (each element's Execution Notes); submitted `draft → validating` (`510a5b0a` … `e0647c68`).
- 2026-11-30: Steps 6, `validate` (point 9): `main`'s CI on `7e244ce4` read (run 46375560006
  `success`, no job over 25 minutes; Pages 46375559952 `success`); `npm run check:release` for the
  four packs from that head, each exit 0 on Node.js 22.21.0 and 22.12.0, on its first run (`base`'s
  from the checkout, the other three with `--tree` on a clone of `main` at that head, so that `main`
  could take prel-009's records meanwhile); the dry runs' digests and the range `>=0.3.0 <=0.3.2`
  recorded in each Validation as the comparison base for `publish`. prel-009's review (approve after
  amendments, three minors and three nits) and prel-010 … prel-012's (prel-010 approve after
  amendments, one major: `bug-ingest` started by `route-bug`, a record's error; prel-011 and
  prel-012 approve, nits), all applied (each element's Execution Notes); submitted `validating →
  releasing` (`d9d1ff9e`, `14c770d9`, `e06f7f50`, `77b31904`).
- 2026-11-30: Steps 7, `approve-publication` and `publish` (point 10): the approver approved
  prel-009 … prel-012 (`releasing → released`, `5fd1cbf5`, `556752b7`, `97a0bf9a`, `38a3fb08`) and
  pushed `main` once; `main`'s CI on `38a3fb08`, run 46453778316, `success` (longest job 11 min 46
  s), Pages 46453778268 `success`. Then, one pack at a time, the approver ran `publish:pack
  --report` and the atomic push of its tag and `main`: `base@2.1.0` at `38a3fb08` (catalog commit
  `ba2f5cff`), `software@1.1.0` at `ba2f5cff` (`02e54be1`), `methodology/scrum@1.1.0` at `02e54be1`
  (`c71d2903`), `methodology/kanban@1.1.0` at `c71d2903` (`9adcd4d0`); after each push the agent
  read the tag with `git ls-remote`, the report (digest and range as the dry run's), the CI on the
  tag (publication mode), on `main` and Pages (each `success`, no job over 25 minutes), and CB-6
  live, before handing over the next pack's commands. The four Publications written (`2612a9f0`),
  reviewed (prel-011 approve after amendments, one minor: the annotation quoted in double backticks;
  the others approve, nits), all applied (`92e77b6d`).
- 2026-11-30: Steps 8, the records (point 11): an Execution Note on each of the four charters and on
  bug-011 … bug-015 (fixed in, published at), dl-041's note recording G1's erratum (the OK at
  `publish` after the tag), the miss on prel-007 and prel-008 and the row "The governance packs'
  directives' `Precedence:` line" (point 4) (`f974f978`). The notice to WingFoil UI drafted, its
  text approved by the approver ("ok il testo, inviala tu"), sent by the agent on 2026-11-30 outside
  the repository, a deviation from the Handoff (which gives the sending to the approver), delegated
  by the approver; no reply asked.
- 2026-11-30: the close (Steps 9). The register (`docs/owed-items.md`): 15 rows to Closed, settled
  by this plan: bug-011 … bug-015's fixes, the four packs' `Precedence:` lines, the CHANGELOG's
  first line checked (task-107), the Memory templates' optional fields, the notice to WingFoil UI,
  "`base` composed without `software`" (task-108's option (a)), `check:release`'s counts' lines
  (task-107), README step 3 "own entries" (ruling 3: task-108, task-109, task-110); the row on
  `pack-semver`'s rule for fixes and changed defaults kept Open, its trigger reworded (ruling 2);
  one row added (point 4); the sequencer's row extended with this round, its trigger kept.
  task-107's branch, like task-108 … task-111's, removed locally and on origin. No tech-spec amended
  (dl-020): the round changed packs and their tooling, not this repository's architecture. The
  rehearsal and the four `check:release` runs found no defect, so no tooling task. The next plan:
  plan-091, this repository's adoption of the released packs and its WingFoil pin upgrade (W10), its
  `wingfoil-release-intake` first; `main` pushed by the approver at the close, its CI read by
  plan-091. Next free: plan-091, task-112, bug-017, dl-055, prel-013, F-053, spec-004.
- 2026-11-30: independent review of the close (dl-017, `e8814265`): approve after amendments; no
  blocker, one major (the row README step 3 "own entries", settled by ruling 3's tasks, left Open:
  moved to Closed), four minors (the closing push; the charters' `latest` read from
  `catalog-index.json`; `base`'s and `software`'s charter notes naming the template fields and
  `product-owner`'s directive; dl-041's erratum on G1's later part) and four nits (the sequencer's
  row; the notice's sending named a deviation from the Handoff; task-107's branch; the auto-memory's
  ids, outside the repository), all applied in the commit that records this note. `active → done`.
