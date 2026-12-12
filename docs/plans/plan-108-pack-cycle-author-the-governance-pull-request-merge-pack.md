---
id: plan-108-pack-cycle-author-the-governance-pull-request-merge-pack
type: plan
title: "pack-cycle author: the governance/pull-request-merge pack"
status: draft
workflow: "pack-cycle"
phase: "author"
tags: ["packs","governance","forge","W17"]
---

## Context

The `author` phase of `pack-cycle` (v10) for `pack-governance-pull-request-merge`, W17's first pack
(dl-049 D1, D7). The charter was accepted under plan-104 on 2026-12-10; its `design` phase ran
under plan-105 (spec-004, approved 2026-12-10, folded back into spec-001); the format it needs was
built under plan-106 (task-122, task-123) and checked in a pack release's clean-clone checks under
plan-107 (task-124). This plan writes `packs/governance/pull-request-merge` from the charter and
spec-004 §6, with its examples as fixtures, its preset, the files a project adds (`extras/`), the
fake forge, the offline end-to-end script and the `check:runs` evidence the charter's Acceptance
asks for. Later plans own the first release (`first-release`, its live run on a sandbox
repository and its adoption run), the catalog's entry and the conversation pack (dl-049 D8).

**Preconditions, met.**
- **The charter** is `accepted` on `main`, its Open points 1 … 5 answered by spec-004 (its
  Execution Note of 2026-12-10, plan-105).
- **The tooling** is on `main`: `pack.yaml` format 3 (`bindings`, `extras`, a parameter's
  `match`), the composer's bindings merge and project map, `extras/` neither copied nor
  substituted, the bindings lint (task-122, task-123); the matrix reading the composed
  `bindings.yaml`; the `bindings-exit` overlay in CI and in a pack release's checks (task-123,
  task-124). The fixture pack `tests/fixtures/bindings-exit/packs/governance/forge-fixture` shows
  the shape: a bindings fragment, a `match` parameter, `requires_capabilities: [workflow-engine]`.
- **The packs it composes with** are published: `base` 2.1.0, `software` 1.1.0,
  `methodology/scrum` 1.1.0, `methodology/kanban` 1.1.0.
- **`compat.yaml`** lists 0.2.2 … 0.3.2; the pack requires `workflow-engine`, so its matrix is
  0.3.0, 0.3.1 and 0.3.2, and the CI's selection 0.3.0 and 0.3.2.
- **The feedback note** dl-049 D4 asks for rode on F-058 (plan-106, `--schema`, its requests
  added by hand); F-057 carries plan-104's finding (iii). No new note is due (dl-021 R1).
- **The register:** no row of `docs/owed-items.md` is due before this pack's `author`. The row on
  the governance packs' `Precedence:` line is a reminder that the new directive carries one
  (`pack-authoring`, spec-001 §10.1).

**The tech-specs this phase builds on** (dl-020): spec-001 (with spec-004's amendments folded
back), spec-002 and spec-004, on `main`, no erratum waiting (plan-106 and plan-107's closes).

**`main`'s CI before this plan** (`repository-practice` rule 3): the push of `162d08a8`
(plan-107's close), read and recorded in the Execution Notes before `submit`.

**Reads made for this outline** (2026-12-12, `main` at `162d08a8`):
- **The layout** (`src/layout-rules.ts`, spec-001 §6.1) requires `pack.yaml`, `README.md` and
  `CHANGELOG.md` in every pack directory, the README rules judge its examples against
  `tests/fixtures/examples/<pack>/`, and every file under `extras/` is listed once in
  `contents.extras` (spec-004 §4). A pack directory merged without its README, or with an extra
  its README does not name, fails the branch's lint.
- **`check:runs`** (`src/runs.ts`) knows the steps `start`, `end`, `next`, `finalize`,
  `commit_inside`, `commit_copy`, `add`, `submit`, `approve`, `set` and `write`: **no `reject`**.
  The charter's Runs criterion drives one of the two items "rejected and resubmitted on the way",
  which a scenario cannot do today (point 4).
- **dl-049 Q5 (a)**, ruled by its D6, puts "a preset per variant (`presets/`)" in this repository,
  and the charter's Runs criterion names "its preset (the name `author` proposes)"; its Catalog
  criterion keeps `classic-scrum` and `classic-kanban` unchanged (point 3).
- **The fake forge** (charter, Acceptance) is checked against "recorded outputs of `gh`": none is
  recorded in this repository, and the charter's live run against a sandbox GitHub repository
  is `first-release`'s (point 5).
- **The gate's merge-method check** (spec-004 §6.4) reads, for a first-parent commit that is not a
  merge, whether the forge created it from a pull request: on GitHub, the commit's pull requests
  through the forge's API, a call beyond `gh pr create|view|merge` (point 5).
- **The CI**: `main`'s run 48891334674 (on the merge `e05f5631`) took 15 min 52 s at its longest,
  against `ci.yml`'s 30-minute timeout, dl-039 R3's 25 minutes and plan-107 ruling C's 22.

## Proposed outline (ruled by the approver before `submit`)

Each point has a recommendation.

1. **The tasks: four, not the charter's five.** The charter's proposed tasks (1) workflows and
   directive, (2) fake forge, (3) CI file, script and template, (4) end-to-end script and
   `check:runs`, (5) README, examples and preset. The layout and README rules (Reads) make any
   pack task before the README's fail the branch's lint, as plan-086 found for
   `governance/wingfoil-dogfood`; and the README names each extra's target, so the extras land with
   it. *Recommended:*
   - **task-125, the pack** (`kanban-delivery`, `pack: pack-governance-pull-request-merge`):
     `pack.yaml` at format 3, the four workflows, the directive, the `roles.yaml` and bindings
     fragments, `integration_branch`, the three extras, README with its examples as fixtures,
     CHANGELOG and the preset (the charter's tasks 1, 3 and 5);
   - **task-126, `reject` in `check:runs`** (`tooling-delivery`, no pack): a scenario step
     `reject: <element>` run by the composition's approver, as `approve` is (point 4);
   - **task-127, the fake forge and its contract test** (`kanban-delivery`, same `pack`; a
     developer change under `tests/` inside a pack task, as task-097's and task-105's): the
     charter's task 2 (point 5);
   - **task-128, the evidence** (`kanban-delivery`, same `pack`): the offline end-to-end script,
     the `check:runs` scenario and the adoption run prepared (the charter's task 4; point 6).

   *Alternative:* the charter's five, task (1) writing a README with placeholder examples that
   task (5) rewrites: a README written twice and a merged pack that is not the one adopters read.
   The charter's tasks are "proposed" and "the `author` phase's plan rules the list": the split is
   this plan's ruling, recorded on the charter as an Execution Note at close.

2. **task-125, what it fixes.**
   - **`pack.yaml` format 3:** `version: 1.0.0` (as the governance packs' before publication),
     `requires: [base@^2]`, `conflicts: []`, `requires_capabilities: [workflow-engine]`, `formats:
     { roles: 1, workflow: 1, directive: 1, bindings: 1 }`, the parameter `integration_branch`
     (type `string`, default `main`, `match: "^[A-Za-z0-9._/-]+$"`, spec-004 §6.2), `contents`
     with the fragments `roles` and `bindings`, the workflows, the directive and `extras`; one
     entry `with: software@^1` holding the bug loop and its sub; no `tensions`.
   - **The workflows** as the charter's Ships table, with spec-004 §6.1's amended tokens: `open`'s
     action `"forge.open_pr(to: {{integration_branch}})"`, `merge`'s `forge.merge_pr` with no
     `method:` argument; `gate` an `agent.execute` with no `approval:`; the roles `product-owner`
     (task sub) and `developer` (bug sub). The mains' ending (the charter's task (1), "the ending
     of the mains"): the directive says when a project ends a main (it never ends while an item is
     between review and `merge`), not run by this phase beyond the scenario's `end`.
   - **The bindings fragment** verbatim from spec-004 §6.1.
   - **The directive** `pull-request-merge` (`Precedence: governance`, the governance packs' class),
     its rules as the charter's Ships says: merge commits only; the title naming the item's id; a
     forge approval a signal; the `gate` check, its refusal of an item no longer at its approved
     state in the main's `where` included; the methodology's `done` (a bug's `closed`) only after
     the item's `merge` is recorded; the mains started once and when they end; the forge's steps
     run by the phase's role and recorded by `workflow finalize` (dl-049 Q7).
   - **The extras** (spec-004 §6.3): `github/workflows/pull-request-gate.yml`,
     `github/pull_request_template.md` and the gate script. *Recommended:* the script in Node.js,
     `scripts/pull-request-gate.mjs`, with no dependency: the WingFoil CLI it calls already needs
     Node.js, so the CI file adds no runtime, and the tests run it as a process.
     *Alternative:* a POSIX shell script: no Node.js API, but JSON from `memory history` parsed
     with `jq` or by hand, and harder to test on every platform. The script's unit tests (the
     approve, the finalize's trailers and ancestry, the item's id from the title or the
     `Implements:` line) run against fixture git repositories with no forge; the merge-method
     check's tests are task-128's, with the fake forge.
   - **The examples** (spec-002 §2.4, fictional projects, `.example` addresses) under
     `tests/fixtures/examples/pull-request-merge/`, the two the charter's Examples criterion names:
     `base-only` (`base` and the pack) and `with-kanban` (`software`, `methodology/kanban` and the
     pack, `integration_branch: trunk`, so one example sets the parameter).
   - **The preset** (point 3).
   - **The README** (spec-002 §2, spec-004 §4): the install steps (the pack added; each extra
     copied to its target, the gate script's path named; the CI file's branch filters set by hand
     when `integration_branch` is not `main`; the branch protection allowing merge commits only;
     the mains started once), "Sources and adaptations" with the charter's four adaptations, the
     adoption procedure (a workflow or directive of the pack's names renamed or mapped first), no
     target under `.wingfoil/` or `AGENTS.md`.
   - **The tests** (under `tests/`): a pack test pinning what the lint does not (the tokens'
     written arguments, `gate` with no `approval:`, the bindings equal to spec-004 §6.1, each extra
     named in the README with its target); the gate script's unit tests. Red first (dl-058 T5),
     the tester committing them after the pack files they read.
   - **The counts** the tooling tests take on this repository move (lint files, index packs,
     `validate` compositions and runs): each stated by the task, measured (dl-018).
   - **What does not change:** no file under `src/`, `.wingfoil/` or `schema/`; `catalog.yaml`
     unchanged (the pack enters it at `first-release`); `classic-scrum` and `classic-kanban`
     unchanged.

3. **The preset** (dl-049 Q5 (a), the charter's Runs criterion). *Recommended:* one preset,
   `kanban-pull-request` ("Kanban with pull requests": `software@^1`, `methodology/kanban@^1`,
   `governance/pull-request-merge@^1`, profile "Small team on GitHub", no parameter), the variant
   with `software`; the variant without it has no methodology to pair (a preset needs one,
   `preset-cardinality`) and is covered by the `base-only` example. task-125's Design checks that
   the lint, `validate` and the index accept a preset naming a pack `catalog.yaml` does not yet
   list; if one refuses it, the preset moves to `first-release` and the finding goes to the
   approver (dl-019). *Alternative:* two presets, one per methodology (`kanban-pull-request`,
   `scrum-pull-request`): more `validate` runs for no variant of the pack's own.

4. **The rejected item** (the charter's Runs criterion; `check:runs` has no `reject`, Reads).
   *Recommended (a):* task-126, a tooling task in this plan through `tooling-delivery`: the step
   `reject: <element>` (`memory reject` with a fixed reason, by the scenario's approver identity, as
   `approve` is: fixture data, no governance act), its parse and its tests, `src/runs.ts` only; it
   can run beside task-125 (two tasks `in-progress`, within the repository's limit of 2; WIP 1 per
   pack holds). *Alternative (b):* the rejected and resubmitted item driven by hand on 0.3.0 and
   0.3.2 and recorded in task-128 as `pack-compatibility`'s evidence rule says (dl-037 E2), the
   scenario covering the straight path: no tooling change, but the criterion marked [V] would rest
   on a run CI does not repeat.

5. **The fake forge** (task-127, the charter's Fake forge criterion). A stand-in `gh` on the
   tests' `PATH` (`tests/support/fake-forge/`), storing each pull request as a JSON file, covering
   `gh pr create`, `gh pr view --json`, `gh pr merge --merge` (refusing `--squash` and `--rebase`)
   and the one API call the merge-method check needs (a commit's pull requests, `gh api
   repos/{owner}/{repo}/commits/{sha}/pulls`); a merge writes a merge commit with a committer that
   is not a team member, as GitHub's does (dl-049 D4). **The recorded outputs** the contract test
   reads: *Recommended (a):* written by hand now from `gh`'s documented JSON fields, each file
   marked as such, and replaced by outputs recorded at `first-release`'s live run on the sandbox
   repository (an owed row, so the contract is checked against `gh` itself before the catalog says
   "supported"). *Alternative (b):* recorded now from a sandbox repository: a public repository
   created and written on GitHub, an outward action this plan would need the approver to carry
   out or authorize, ahead of the live run that already does it.

6. **task-128, the evidence.**
   - **The offline end-to-end script** (a test under `tests/`, on the `with-kanban` example's
     composition, on the pinned WingFoil release, with the fake forge): the gate fails before the
     approval and passes after it; it refuses an item rejected back from review (no longer in the
     `where`); a merge commit leaves `memory history` and the deduction equal to a local `--no-ff`
     merge; a squash and a rebase are refused or fail the push check; `done` comes after `merge`
     under the directive (the script asserts the order the directive asks; the engine does not
     hold it).
   - **The `check:runs` scenario** `tests/fixtures/runs/pull-request-merge.yaml` on the examples,
     on each selected release, no overlay: `pull-request-loop` started and driven for two tasks to
     `merge`, one rejected and resubmitted on the way (task-126's step); with `software`,
     `pull-request-bug-loop` for two bugs the same way; guard tests in `tests/runs.test.ts`.
   - **The adoption run, prepared** (dl-032 E3):
     `tests/fixtures/runs/adoption-pull-request-merge.yaml`, once per `init` template on
     `with-kanban`, as `adoption-wingfoil-dogfood.yaml`'s.
   - `check:runs` grows by about 4 runs per selected release on shard 2; the task measures the
     CI's jobs against plan-107 ruling C (22 minutes per job, the shards' balance within 20%) and
     a miss goes to the approver.

7. **No run by hand** beyond point 4 (b) if ruled; a change under `src/` found needed beyond
   task-126 stops the task and goes to the approver as a tooling task of its own. A finding that
   the charter or spec-004 does not hold goes to the approver when found (dl-019).

8. **Order.** task-125 and task-126 at once (one pack task, one tooling task); task-127 once
   task-125 is `done`; task-128 once task-126 and task-127 are `done`. Each task is added on
   `main` when it starts, on its own `task/<id>-<slug>` branch, merged `--no-ff` on the approver's
   OK, `main`'s CI read after each merge.

9. **Each criterion and its check:**

   | Criterion | Check | Task |
   |---|---|---|
   | Composition [V] | `npm run validate` on the examples and the preset, on 0.3.0 and 0.3.2, no warning (`W_WORKFLOW_UNBOUND_TOKEN` gone); `requires`, `conflicts` read by the lint | 125 |
   | Runs [V] | `pull-request-merge.yaml` on 0.3.0 and 0.3.2, two items per main to `merge`, one rejected and resubmitted | 126, 128 |
   | Rules the engine does not hold [V] | the end-to-end script: the gate's refusals, `done` after `merge` | 128 |
   | Adoption run [V] | `adoption-pull-request-merge.yaml` prepared, run at `first-release` | 128 |
   | Offline end-to-end [V] | the script: gate before and after approval, merge commit as `--no-ff`, squash refused | 128 |
   | Fake forge [V] | the contract test against the recorded outputs (point 5) | 127 |
   | Live run [E] | `first-release` | — |
   | Support claims [A] | the README's and catalog's claims read at each task's review and `approve` | 125, 128 |
   | Examples [V] | the README rules, `base-only` and `with-kanban` | 125 |
   | Catalog [V] | CB-1 … CB-3, CB-6 at the first tag; `classic-scrum`, `classic-kanban` unchanged | 125 |
   | Exit criterion | the above, every composition validated with no warning on every compatible release | 125 … 128 |

10. **No feedback note** to WingFoil (dl-021 R1; F-057 and F-058 carry the design's).

## Steps

The plan and the task bodies are committed on `main`; each task's work happens on its own branch,
in a worktree of its own. Before every commit, the privacy check and the staged `check:texts`;
after it, `check:texts -- --base origin/main`; after every commit under `.wingfoil/`,
`docs/memory/` or `docs/plans/`, `workflow list`, `npm run lint` and `check:composition` exit 0.
Files staged by name.

1. **This plan:** plan-107's close push's CI read; an independent review (dl-017), amended; the
   outline ruled; submitted (`draft → active`).
2. **task-125 and task-126**, each through its loop (`kanban-delivery`, `tooling-delivery`):
   added, its body reviewed, the approver's `pending → backlog`; Design, red (the tester), build,
   review, dl-039's checks, the approver's `in-review → approved` and the merge's OK; merged,
   `main`'s CI read, `done`.
3. **task-127**, the same way, once task-125 is `done`.
4. **task-128**, the same way, once task-126 and task-127 are `done`.
5. **The close.** The charter's Execution Note of the `author` phase (the task split, the preset,
   the rejected item's evidence, the recorded outputs, the exit criterion's evidence); owed items
   in `docs/owed-items.md` (rule 4), the recorded outputs' row among them if point 5 (a) is ruled;
   dl-020 per tech-spec; the close review; `active → done`; the close's CI left to the next plan.

**Not in this plan:** the first release, its live run and its adoption run's citation, the
catalog's entry, the pack release round, the conversation pack (dl-049 D8).

## Handoff

- **claude (product owner, pack author, developer, reviewer's facilitator):** the outline, each
  task's body, Design, build and evidence; never `memory approve` or `memory reject`; the tester
  and the reviewers are separate agents (dl-058).
- **The approver:** rules the outline's points 1 … 10; each task's `pending → backlog` and
  `in-review → approved`; each merge's OK; pushes `main`; rules dl-020 at the close.
- **Gates:** the outline (open), each task's backlog and approval, each merge.
- **Done when:** task-125 … task-128 are `done`, merged into `main` with its CI green, the charter's
  Execution Note written, and this plan `done`.

## Execution Notes
<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-12: added (`f0682b7c`); `workflow` and `phase` set by hand to `pack-cycle` and `author`
  (F-038, `engine-practice` rule 1).
