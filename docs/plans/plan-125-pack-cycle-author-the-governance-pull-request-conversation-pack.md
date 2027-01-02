---
id: plan-125-pack-cycle-author-the-governance-pull-request-conversation-pack
type: plan
title: "pack-cycle author: the governance/pull-request-conversation pack"
status: active
workflow: "pack-cycle"
phase: "author"
tags: ["packs","pull-requests","governance","W17"]
---

## Context

The `author` phase of `pack-cycle` (v10) for `governance/pull-request-conversation` (F4.13), whose
charter `pack-governance-pull-request-conversation` is `accepted` (plan-121) and whose `design`
phase gave spec-005, `approved` and merged under plan-124. This plan writes
`packs/governance/pull-request-conversation` as spec-005 fixes it, with its examples as fixtures and
its preset, the fake forge's extension, and the evidence the charter's Acceptance and spec-005 §13
ask for. It settles the register's row "The `author` phase of
`governance/pull-request-conversation`".

**Hosting.** Hand-run (`engine-practice` rule 3, W-17). The plan's text and the task bodies are
committed on `main`; each task's work is on its own `task/<id>-<slug>` branch, in a worktree.

**Preconditions, met.**
- **The packs it composes with** are published: `base` 2.1.0, `software` 1.1.0,
  `methodology/scrum` 1.1.0, `methodology/kanban` 1.1.0, `governance/pull-request-merge` 2.0.0, the
  version that fixes the gate (the charter's Exit criterion).
- **The tooling** is on `main` since the merge pack: `pack.yaml` format 3 with `extras`, their lint,
  the fake forge, `check:runs` with its `reject` step. No `schema/` change is needed (spec-005 §1).
- **`compat.yaml`** lists 0.2.2 … 0.3.2; the pack requires `workflow-engine`, so its range starts at
  0.3.0 and the matrix selects 0.3.0 and 0.3.2.
- **plan-124's probe on GitHub is ended:** its repository archived, the token's file deleted; the
  approver confirmed the token revoked and ruled that its fork stays archived, not deleted (The
  approver's rulings). The register's row moves to Closed in step 1.

**The tech-specs this phase builds on** (dl-020): spec-001, spec-002, spec-004 (§5 amended by
plan-124) and spec-005, all on `main`, no erratum waiting (plan-124's close).

**Reads made for this outline** (2026-12-28, `main` at `4be42e97`):
- **A pack directory** needs `pack.yaml`, `README.md` and `CHANGELOG.md`, every file under `extras/`
  listed once, and a README judged against its examples: a pack merged in parts would be a pack
  whose README describes files that are not there yet (point 2).
- **The fake forge** (`tests/support/fake-forge/`) knows `gh pr create`, `view`, `merge` and one
  `gh api` call, none on comments, reviews, threads, labels or commit comparison; its state is one
  file per pull request. Its contract test reads outputs recorded with every identity fictional.
- **plan-124's probe repository** has comments and "commented" reviews only: no thread, no "changes
  requested", no `wf:` label. It cannot give every shape the extension needs (point 4).
- **`agent execute` on 0.3.0 and 0.3.1:** its options are the same as on 0.3.2. plan-124's draft (in
  scratch, never committed) was driven on both through six of its cases, with the fake agent: the
  answer at `in-review` on a bug and on `base` alone, work at `in-progress`, work at `in-review`
  refused, the item submitted by the agent at both states. The outcomes are those of 0.3.2.
- **The merge gate's script** is 514 lines; this pack's does more (four jobs, the ledger as git
  objects, fourteen rules, the quoting, the projection), so its review is split (point 2).

## Proposed outline (ruled by the approver before `submit`)

Points 1 … 8 were shown to the approver in chat on 2026-12-28 and taken as recommended (below).

1. **The feedback notes to WingFoil, before the first task** (the register's row): one note per
   subject, since WingFoil answers a note at a time (`answered_by` is the note's):
   - a request: the member's numeric account id beside the login in `handles` (S5-O2);
   - `memory history` taking an operation and its approver from the commit message alone;
   - a symbolic link in `.wingfoil/` followed, the lines it cannot parse printed.

   Each behaviour gets its row in `docs/wingfoil-known-behaviours.md` (`wingfoil-cli` rules 3 and
   4). The evidence: the link's behaviour run again in a scratch repository, its command and output
   in the note. For `memory history`, plan-124's record (its Execution Notes of 2026-12-27) and
   WingFoil's own code, with the steps to reproduce it written out and the note saying that they
   were not run again: claude writes no commit that imitates an approval. *Alternative:* one note
   for the three.
2. **Three pack tasks, one after the other** (`kanban-delivery`, `pack:
   pack-governance-pull-request-conversation`):
   - **the fake forge's extension and the fake agent** (point 4), a change under `tests/` alone;
   - **the pack** (point 3), whole;
   - **the evidence** (point 6).

   *Recommended:* the pack in one task, built in four blocks, each red first by the tester (dl-058)
   and reviewed on its own by an independent reviewer before the next starts, then one review of the
   whole and one approve:
   - (a) the structure: `pack.yaml`, the directive, the fragments, the three workflow files, the
     trust file, README, CHANGELOG, the examples, the preset, and the script as a skeleton whose
     subcommands all refuse, since the lint wants every listed extra present;
   - (b) hearing and recording: `filter`, `receive`, the ledger, the commands and their quoting
     (spec-005 §5 … §7), save `/wf status`, `/wf next` and the merge gate's completion;
   - (c) the run and the push check: `run`, `publish` (§8, §9);
   - (d) the projection and the labels (§10), with `/wf status`, `/wf next` and the merge gate's
     completion (§6.1), which read it; the README read again against the finished script.

   The reviews of (b), (c) and (d), and of (a)'s workflow files, read them as an attacker would.
   *Alternative:* two pack tasks, with half a pack on `main` between them.
3. **The pack, what it fixes** beyond spec-005 and the charter:
   - **`pack.yaml`** as the charter's Compatibility says: format 3, `version: 1.0.0`, `requires:
     [base@^2, governance/pull-request-merge@^2]`, `requires_capabilities: [workflow-engine]`, no
     parameter, no conditional entry, `contents` with the fragments `dna` and `roles`, the directive
     (`Precedence: governance`) and the five extras of spec-005 §3.
   - **The script** in Node.js with no dependency, one subcommand per job (`filter`, `receive`,
     `run`, `publish`), its imports as the merge gate's script has them, so that `npm run lint`
     passes with no change of `eslint.config.mjs`. It calls git and `gh`, which GitHub's hosted
     runners have, and the WingFoil CLI, which the jobs install at the pinned version (spec-005 §4).
   - **The workflow files** hold no logic: beside the set-up steps and the one marked for the
     project (spec-005 §8), each job runs one subcommand with its values in `env:`. The tests read
     those steps from the files and run the same commands. Each action is pinned by commit SHA with
     its version in a comment, those of the merge gate's file at the same version.
   - **The preset** `kanban-pull-request-conversation` ("Kanban with pull requests and their
     conversation"): `software@^1`, `methodology/kanban@^1`, `governance/pull-request-merge@^2` and
     the pack; profile "Team developer", as `kanban-pull-request`'s; no parameter.
   - **The examples**, three under `tests/fixtures/examples/pull-request-conversation/`:
     `base-only`, `with-kanban`, `with-scrum`. The charter asks for two; its Composition criterion
     asks for each published methodology, so the third adds to it, as the merge pack's.
   - **The README** (spec-002 §2, spec-004 §4): the install steps and what the project supplies
     (the charter's Adoption), every limit spec-005 sends to the README (§6 … §11), "Sources and
     adaptations". No code span holds a WingFoil command a rule of the README refuses.
   - **What does not change:** `src/`, `schema/`, `.wingfoil/`, `catalog.yaml` (the pack and its
     preset enter it at `first-release`), the published packs and presets.
   - **What moves in the existing tests:** the counts taken on this repository (files linted,
     compositions, matrix runs, the index's files), each measured and stated by the task (dl-018).
4. **The fake forge's extension.** The calls the script needs: comments listed, written and updated;
   reviews; a pull request's threads and a comment's `lastEditedAt` and `editor` (GraphQL); two
   commits compared; pull requests listed; labels created, added and removed. The task's Design
   fixes the list from spec-005. With them, a git remote that refuses a fetch or a push with no
   credential (spec-005 §13). A call the script turns out to need otherwise is changed in the pack's
   task, its contract test first. *Recommended:* the answers to reads recorded now from an existing
   public repository, read only, with every identity, text and id fictional as task-127 did, the
   repository named nowhere; plan-124's probe repository where it has the shape. The answers to
   writes written by hand from GitHub's documentation, marked as such, and replaced by those of
   `first-release`'s live run (a register row). *Alternative:* every answer written by hand.
   **The fake agent:** an adapter of the tests' own that follows the directive or breaks one rule at
   a time, as told by its environment.
5. **WingFoil's releases.** The end-to-end script runs in the CI on the pinned 0.3.2, as the merge
   pack's; `validate` and `check:runs` run on 0.3.0 and 0.3.2. *Recommended:* the end-to-end script
   run once by hand on 0.3.0 and 0.3.1 too, recorded in the evidence task (dl-037 E2), since the
   pack's range holds both. A difference goes to the approver.
6. **The evidence:**
   - **the end-to-end script,** offline, on `base-only` and `with-kanban`: a conversation from the
     comment to the merge, for a task and a bug; two comments handled in sequence; a reject and its
     return; a run refused by the push check; the pause; the merge pack's gate before and after the
     approve; the merge commit's reading equal to a local `--no-ff` merge; a squash refused;
   - **the `check:runs` scenario** that drives the merge pack's mains with this pack composed, on
     both selected releases; **the adoption run**, once per `init` template on `with-kanban`,
     prepared for `first-release`;
   - **the CI's cost** measured on the branch of each of the three tasks: no job over 22 minutes; a
     miss goes to the approver before the merge. The shards' balance is read on `main` as
     `repository-practice` rule 3 says.

   The offline script shows the approve as the tests of the merge pack do: with the CLI, by the
   fixture's approver identity, in a fixture repository.
7. **Limits.** A change of spec-005, of the charter's rules or of `src/` found needed stops the task
   and goes to the approver. `first-release`, its live run and the catalog's entries are the next
   plan's.
8. **The probe's end:** the fork archived, not deleted, is enough: it holds no secret and its
   repository is archived too.
9. **Each criterion and its check** (not shown in chat; it restates the points above):

   | Criterion (the charter's Acceptance) | Check | Task |
   |---|---|---|
   | Composition [V] | `npm run validate` on the examples and the preset, on 0.3.0 and 0.3.2, no warning | the pack |
   | A comment, Who, What is not pushed, The forge's approval and reject, The commands and the projection [V] | the script's tests, block by block | the pack |
   | The design's cases [V] | a table in the pack task: each item of spec-005 §13 and the test that holds it | the pack; the evidence for those that need the whole flow |
   | The runs [V] | the queue read as data in the workflow file, two comments in sequence, the token's absence | the pack, the evidence |
   | The merge gate [V] | the end-to-end script | the evidence |
   | Fake forge [V] | its contract test; provisional for the writes until the live run | the fake forge; the pack, for a call it changes |
   | Runs, Adoption run [V] | the two scenarios under `tests/fixtures/runs/` | the evidence |
   | Live run [E], Catalog [V] | `first-release` | — |
   | Support claims [A] | the README's claims read at each review and at the approve | the pack, the evidence |
   | Examples and preset [V] | the README rules, `validate` | the pack |
   | Exit criterion | the rows above save `first-release`'s; every composition validated with no warning on 0.3.0 and 0.3.2, 0.3.1 by range (as plan-108 read it) and by point 5's run by hand | all three |

## The approver's rulings

Given on 2026-12-28, in chat, on points 1 … 8 as shown there: "Come raccomandi". With it:
- the read of an existing public repository for the recorded answers is authorized (point 4);
- the probe's token is confirmed revoked, and its fork stays archived (point 8).

Given on 2026-12-28, in chat, on this text, with the review's refinements of points 1, 2, 4 and 6
and the table of point 9 shown there: "Come raccomandi".

## Steps

Before every commit, `repository-practice` rules 2 and 5; after every commit under `.wingfoil/`,
`docs/memory/` or `docs/plans/`, `engine-practice` rule 9's reads. Files staged by name.

1. **This plan:** its independent review (dl-017), the approver's OK on the text, `submit`; `main`'s
   CI on `4be42e97` recorded (`repository-practice` rule 3); the register's row on the probe moved
   to Closed.
2. **The feedback notes** (point 1), on `main`, reviewed (dl-017); the register's row closed.
3. **The fake forge's task** through `kanban-delivery`: added, its body reviewed, the approver's
   `pending → backlog`; Design, red (the tester), build, review, the branch's CI, the approver's
   `in-review → approved` and the merge's OK; merged `--no-ff`, pushed by the approver, `main`'s CI
   read, `done`.
4. **The pack's task**, the same way, once the first is `done`, by the blocks of point 2.
5. **The evidence's task**, the same way, once the second is `done`.
6. **The close:** the charter's Execution Note of the `author` phase; the register's rows (the
   `author` row closed; `first-release` and the forge's answers written by hand added); dl-020 per
   tech-spec; the close review; `active → done`; the close's CI left to the next plan.

## Handoff

- **claude (product owner, pack author, developer):** the outline, each task's body, Design, build
  and evidence; never `memory approve` or `memory reject`, nor a push of `main`.
- **The tester and the reviewers:** separate agents, with no part in what they judge (dl-058,
  dl-017).
- **The approver:** this text; each task's `pending → backlog` and `in-review → approved`; each
  merge's OK; the pushes of `main`; any finding of point 7; dl-020 at the close.
- **Gates:** done, the outline's points 1 … 8 and this text; open, each task's two approvals, each
  merge.
- **Done when:** the three notes are in the inbox, the three tasks `done` and merged with `main`'s
  CI `success`, the charter's Execution Note written, this plan `done`.

## Execution Notes

- 2026-12-28: added with `memory add` (`86604e73`); `workflow` and `phase` set by hand (F-038,
  `engine-practice` rule 1).
- 2026-12-28: `main`'s CI on `4be42e97` (plan-124's close, the ref read with `git ls-remote`): run
  52282355468 `success` (`validate` 17 min 8 s, 14 min 8 s, 11 min 55 s, 14 min 20 s), no
  annotation; Pages 52282355596 `success`. The shards' times of this run: 1837 s and 1545 s; the
  last ten runs' sums 16349 s and 16814 s, 2.8% apart, within the 20%.
- 2026-12-28: independent review (dl-017) of `434349c6`: approve after amendments; no blocker, one
  major (point 2's blocks: the script a skeleton in (a), since the lint refuses an extra that is not
  there; `/wf status` and `/wf next` moved to (d), whose reading they answer with), four medium (the
  attacker's reading extended to the workflow files and the projection; the fake forge's remote
  that asks for a credential; the notes' evidence; the CI's cost measured in each task), three minor
  (the counts of the existing tests; the WingFoil CLI installed by the jobs; the Exit criterion's
  row), all applied in the commit that records this note. They refine points 1, 2, 4 and 6 and
  reverse none: a re-review of the amended parts (`engine-practice` rule 6).
- 2026-12-28: re-review of `74a7c6cb`: approve; no blocker, major, medium or minor, one nit (the
  fake forge's row in point 9), applied in the commit that records this note. No further re-review.
- 2026-12-28: the approver's OK on this text (The approver's rulings); step 1 closes with the
  `submit`. The register's row on the end of plan-124's probe moved to Closed.
- 2026-12-28: step 1 closed (`50770c5f`, `draft → active`). Step 2: F-061 (the numeric account id),
  F-062 (`memory history` and the commit message) and F-063 (the symbolic link) written, with W-25
  and W-26, F-062's evidence as point 1 says. The link was run again on 0.3.2
  (`6de2e13c004bbf419acfa7dc4d98d5a7468cd693`) in a scratch project from `init --template Kanban`:
  `dna show`, `memory history` and `directives list` follow it, the last two printing the lines they
  cannot parse; `workflow list` and `workflow status` do not follow it. The register's row closed.
- 2026-12-28: independent review (dl-017) of `fe0163a3`: approve after amendments; no blocker or
  major, one medium (F-062 names the command's own output fields and the condition on the
  `Approver:` line), three minor (F-062's "never compared"; F-063's `workflow` commands; F-061's
  `handles`), two nits; applied in the commit that records this note, but for one part of the third
  minor: it said that 0.3.2 lets `handles` pass with no diagnostic, and a run shows the warning
  "unknown field(s) ignored: team.members[0].handles", as plan-121 had found; F-061 quotes it. No
  re-review, by the reviewer's own word: wording, no decision changed.
- 2026-12-28: step 2 closed. Step 3: task-135 added (`707b0338`), its body reviewed and re-reviewed
  (its Execution Notes), submitted (`draft → pending`, `3d3e0792`). `workflow status` against
  `engine-practice` rule 9's table: plan-010's run and dl-007, and task-135 ungated, a transient
  entry for this plan's tasks (1.3.11), removed at the close.
- 2026-12-28: `main` pushed by the approver at `90f7872f`; Pages 52356113347 `success`, CI
  52356113456 `failure`: shard 2 of both Node.js versions, F-061's opening not the inbox's form
  ("New note (plan-125)." and a full stop), which `tests/support/inbox.ts` checks and no check of a
  documentation commit runs. The opening corrected in the commit that records this note, the four
  test files of the feedback run on it; from here a commit under `docs/wingfoil-feedback/` runs them
  first. This run is not one of the shards' ten.
- 2026-12-28: task-135 approved into the backlog (`90f7872f`); its Design written, reviewed and
  re-reviewed on its branch, and the task started there.
- 2026-12-28: `main` pushed by the approver at `f1de5afb`; CI 52362075585 `success`, the longest job
  11 min 52 s, the shards' step times 1315 s and 1389 s, 5.3% apart.
- 2026-12-29: task-135 approved (`5722335b`) and merged with `--no-ff` (`508801cc`), pushed by the
  approver; CI 52474862864 `success`, the longest job 15 min 58 s, the shards' step times 1521 s and
  1875 s, 18.9% apart; the last ten runs' sums 15976 s and 16903 s, 5.5% apart, within the 20%.
  Pages 52474862784 `success`. Step 3 closes with the task's `approved → done`.
- 2026-12-29: step 3 closed (`7d39213a`, task-135 `done`; its branch removed). Step 4: task-136
  added, its body reviewed and re-reviewed (its Execution Notes), submitted (`draft → pending`). It
  is the second task that `engine-practice`'s transient entry covers.
- 2026-12-29: task-136 approved into the backlog (`a3913d66`), pushed by the approver; CI
  52492845015 `success`, the longest job 15 min 37 s, the shards' step times 1699 s and 1343 s,
  21.0% apart; the last ten runs' sums 16151 s and 16545 s, 2.4% apart, within the 20%. Pages
  52492845026 `success`.
- 2026-12-29: task-136's Design, on its branch, reviewed and re-reviewed. The review found that
  spec-005 §6.5 limits a command by the forge's length alone (point 7). Put to the approver in chat
  the same day, with the change proposed: "Come raccomandi". §6.5 and §13 amended on `main`
  (`14d253a6`), to be read again for dl-020 at the close. The task started on its branch.
- 2026-12-29: `main` pushed by the approver at `b0bb986f`; CI 52530981542 `success`, the longest job
  19 min 52 s, the shards' step times 2075 s and 1752 s, 15.6% apart; the last ten runs' sums
  16882 s and 16544 s, 2.0% apart, within the 20%. Pages 52530981507 `success`.
- 2027-01-02: task-136 approved (`9b30c695`) and merged with `--no-ff` (`a62426b3`), pushed by the
  approver. Before it, its branch's CI had passed criterion 12's 22 minutes (28 min 49 s, run
  53117557498): told to the approver, who ruled the CI in three shards first (plan-128, task-138,
  both `done`). `main`'s CI, run 53265930943, `success`: the longest job 17 min 15 s, 103 test files
  and 3422 tests on each Node.js version; the second run of the three shards' count (plan-128 ruling
  B): 1256 s, 1923 s and 1663 s, 34.7% apart, judged on the ten runs' sums and not alone. Pages
  53265930919 `success`. Step 4 closes with the task's `approved → done`.
- 2027-01-02: step 4 closed (`dd7d6fa6`, task-136 `done`; its branch removed). Step 5: task-139, the
  evidence, added (`eb50efd4`), its body reviewed and re-reviewed (its Execution Notes), submitted
  (`draft → pending`). No pack task `in-progress` or `in-review`.
- **Stage-close log** (`engine-practice` rule 3): phase `author`; done, the outline and this text
  (2026-12-28), task-135's two approvals and its merge (2026-12-28, 2026-12-29), task-136's two
  approvals and its merge (2026-12-29, 2027-01-02); open, the same three for the evidence's task.
