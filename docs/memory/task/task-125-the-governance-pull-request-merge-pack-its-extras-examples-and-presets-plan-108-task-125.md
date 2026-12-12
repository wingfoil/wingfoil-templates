---
id: task-125-the-governance-pull-request-merge-pack-its-extras-examples-and-presets-plan-108-task-125
type: task
title: "The governance/pull-request-merge pack, its extras, examples and presets (plan-108 task-125)"
status: draft
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: "pack-governance-pull-request-merge"
depends_on: []
tags: ["packs","governance","forge"]
---

## Context

plan-108 (`pack-cycle › author` of `pack-governance-pull-request-merge`), points 1, 2, 3 and 4
and their rulings of 2026-12-12. This task writes `packs/governance/pull-request-merge` from:
- **the charter** (accepted under plan-104): Ships, Adaptations, Commitments, Adoption,
  Compatibility, Acceptance;
- **spec-004** (approved under plan-105) §4 and §6: the bindings, the parameter, the extras and the
  gate's contract; spec-001 at format 3 (§5, §6.4, §7.9, §8, §18);
- **dl-049** D1 … D8.

The pack, its README, its extras, its examples and its presets come in one change: the layout and
the README rules make a pack directory without them fail the lint, and the README names each
extra's target (plan-108 point 1). task-127 (the fake forge) and task-128 (the end-to-end script,
the `check:runs` scenario, the adoption run) build on this task; the merge-method check's tests are
task-128's, with the fake forge.

## Acceptance

1. **`packs/governance/pull-request-merge/pack.yaml`**, format 3:
   - **Identity:** `id: governance/pull-request-merge`, `axis: governance`, `name:
     pull-request-merge`, `title: "Pull request merge"`, a `description`, `version: 1.0.0`.
   - **Formats:** `roles`, `workflow`, `directive` and `bindings`, each 1.
   - **Requirements:** `requires: [base@^2]`, no `conflicts`, `requires_capabilities:
     [workflow-engine]`, no `tensions`.
   - **Parameter:** `integration_branch` (type `string`, default `main`, `match:
     "^[A-Za-z0-9._/-]+$"`, a description saying what the value is), the only one (spec-004 §6.2).
   - **Contents:** the fragments `roles` and `bindings`, the directive `pull-request-merge`, the
     workflows `pull-request-loop` and `pull-request-integration`, and `extras` listing the three
     files of criterion 5, each once; one entry `with: software@^1` holding the workflows
     `pull-request-bug-loop` and `pull-request-bug-integration`. No Memory type, template or
     `agents/section.md`.
2. **The fragments:**
   - `fragments/roles.yaml`: beside `format: 1`, `global: [pull-request-merge]`, nothing else;
   - `fragments/bindings.yaml`: spec-004 §6.1's text, the two `run` vectors with their `args`
     patterns, `forge.merge_pr`'s vector holding `--merge`.
3. **The workflows** (`workflows/`), as the charter's Ships table:
   - `pull-request-loop`, `kind: main`, one phase `integrate` (`iterate_over: task`, `where: {
     status: [in-review, approved] }`, `include: pull-request-integration`);
   - `pull-request-integration`, `kind: sub`, `element: task`, phases `open` (role
     `product-owner`, action `"forge.open_pr(to: {{integration_branch}})"`), `gate` (role
     `product-owner`, action `agent.execute`, no `approval:`), `merge` (role `product-owner`,
     action `forge.merge_pr` with no argument);
   - in the entry, `pull-request-bug-loop` (`integrate-bugs`, `iterate_over: bug`, `where: {
     status: [in-review, resolved] }`, `include: pull-request-bug-integration`) and
     `pull-request-bug-integration` (`element: bug`, the same three phases, role `developer`);
   - each phase's description saying what its role does: `open` pushes the item's branch and opens
     the pull request; `gate` checks, before it records the step, that the item is at its type's
     approved state in the main's `where` and that the head carries the approve and this step's
     finalize (spec-004 §6.4), and refuses the step otherwise; `merge` merges with a merge commit.
     Each step recorded by `workflow finalize` (dl-049 Q7).
4. **`directives/pull-request-merge.md`**, the directive frontmatter as `governance/feedback`'s
   (`kind: built-in`, `format: 1`), its first body line `Precedence: governance`, scope global,
   its rules (charter Ships, plan-108 points 2 and 4):
   - an item reaches the integration branch only through a pull request merged with a merge
     commit, never squash or rebase; the pull request's title names the item's id;
   - a forge approval is a signal, never a WingFoil approval; the approver is asked once, at the
     methodology's gate;
   - the `gate` check of criterion 3, its refusal of an item no longer at its approved state in
     the main's `where` included;
   - the methodology's `done` (a bug's `closed`) only after the item's `merge` is recorded;
   - `pull-request-loop` (and, with `software`, `pull-request-bug-loop`) started once; a main
     ended only when the project stops using the pack, and only when no item is between review
     and `merge`;
   - the forge's steps run by the phase's role and recorded by `workflow finalize`, the engine
     running none before its v1.0 (dl-049 Q7).
5. **The extras** (`extras/`, spec-004 §4, §6.3), each listed in `contents.extras`, none with a
   segment starting with `.`, none holding a secret:
   - `github/workflows/pull-request-gate.yml`, target `.github/workflows/pull-request-gate.yml`:
     on every pull request into `main` and every push to `main`; checkout of the head with full
     history (`fetch-depth: 0`); Node.js 22.21.0; the WingFoil CLI at one version written once in
     the file's `env:` (`wingfoil@0.3.2`); each action pinned by commit SHA with its version in a
     comment; `permissions: { contents: read, pull-requests: read }`; `GH_TOKEN` from the
     workflow's token; it runs the script with the pull request's title and body, or with the
     push's range;
   - `scripts/pull-request-gate.mjs`, target `scripts/pull-request-gate.mjs`: Node.js, no
     dependency, `node:process` and `node:console` imported; spec-004 §6.4's contract: the item's
     id from the title or the `Implements:` line, its type from the prefix, a pull request naming
     no item failing with a message naming the missing id; the last state change in `wingfoil
     memory history <id> --format json` the approve to `approved` (task) or `resolved` (bug), and
     the item at that state; a commit descending from the approve commit whose trailers read
     `WingFoil-Phase: pull-request-integration.gate completed` (`pull-request-bug-integration` for a
     bug) and `WingFoil-Element: <type>:<id>`; on a push, each first-parent commit a merge commit
     whose second parent passes those checks, or a commit the forge did not create from a pull
     request (the forge's commit-to-pull-requests call); a non-zero exit with a message naming
     what is missing; it calls only the WingFoil CLI, `git` and `gh`;
   - `github/pull_request_template.md`, target `.github/pull_request_template.md`: an
     `Implements:` line for the item's id, and a short checklist.
6. **The presets** (plan-108 point 3), `format: 1`, no parameter:
   - `presets/pull-request.yaml`: `id: pull-request`, `title: "Pull requests"`, `base@^2` and
     `governance/pull-request-merge@^1`, profile "Small team on GitHub, no methodology";
   - `presets/kanban-pull-request.yaml`: `id: kanban-pull-request`, `title: "Kanban with pull
     requests"`, `software@^1`, `methodology/kanban@^1` and the pack, profile "Small team on
     GitHub".

   `classic-scrum` and `classic-kanban` unchanged; `catalog.yaml`'s `presets:` unchanged (the
   entries are `first-release`'s).
7. **The examples** (spec-002 §2.4: fictional projects only, `.example` addresses), under
   `tests/fixtures/examples/pull-request-merge/`, each setting `base`'s four required parameters:
   - `base-only`: `base@^2` and the pack;
   - `with-kanban`: `software@^1`, `methodology/kanban@^1` and the pack, `integration_branch:
     trunk`, WIP limits that let two tasks move at once (task-128);
   - `with-scrum`: `software@^1`, `methodology/scrum@^1` and the pack.
8. **`CHANGELOG.md`**, its first line a whole sentence naming what 1.0.0 holds (the tag
   annotation). **`README.md`**, per spec-002 §2 and spec-004 §4:
   - **Generated sections** by `npm run index`.
   - **"When to use it":** a WingFoil project on GitHub that integrates each item through a pull
     request; when not (another forge without its own binding set; squash or rebase merges).
   - **"Install and update":** §2.3's temporary mark and the generic hand steps as the governance
     packs' READMEs have them, and, as text, with no WingFoil CLI command in code (CB-3): each
     extra copied to its target; the CI file's fixed values (the WingFoil version set to the
     project's pinned release; the branch filters set to `integration_branch` when it is not
     `main`); the branch protection allowing only merge commits for pull requests, recorded as a
     `service` element where the project has that type (dl-049 D2), and how the records after
     `merge` reach the branch; the mains started once; a project's own workflow or directive of
     one of the pack's names renamed or mapped first. No target under `.wingfoil/` or `AGENTS.md`.
   - **"Sources and adaptations":** dl-049, spec-004, and the charter's four adaptations.
   - **Section 7** links the three examples, each with its `Fixture:` line, a situation, what the
     project gets and how one item runs; **section 9** links the CHANGELOG and the catalog entry.
   - The README names no real adopter, and claims support only for what the pack's checks cover.
9. **Names:** no workflow, directive, parameter or preset name equals a built-in of WingFoil 0.3.0
   … 0.3.2, a `custom/` file of `init --template Scrum` or `--template Kanban`, or a name of the
   catalog's packs, of `presets/` or of `tests/fixtures/`; listed in this task, as task-104 did.
10. **The tests**, red first by the tester (dl-058 T5), after the pack files they read:
    - a new `tests/pull-request-merge-pack.test.ts`: the tokens as written (`open`'s
      `to: {{integration_branch}}`, `merge`'s none), `gate` with no `approval:`, the bindings
      fragment equal to spec-004 §6.1, each extra named in the README with its target, the
      composed `roles.yaml` holding `pull-request-merge` in `global`, the composed
      `bindings.yaml` binding both tokens in each example;
    - a new `tests/pull-request-gate.test.ts`: the script run as a process on fixture git
      repositories built by the test with the pinned WingFoil CLI, with no forge: a title naming
      the item and an `Implements:` line naming it; no item (fails, the message naming the
      missing id); before the approve (fails); after the approve with no finalize (fails); after
      the approve and the finalize (passes); a finalize not descending from the approve (fails);
      a task rejected back to `in-progress` after its approve (fails); a bug at `resolved` with
      the bug sub's trailer (passes).
11. **Validation:**
    - `npm run lint`, `npm run check:packs`, `npm run index -- --check` and `npm run validate`
      exit 0; the three examples and two presets pass WingFoil 0.3.0's and 0.3.2's matrix with no
      warning (`W_WORKFLOW_UNBOUND_TOKEN` absent; `tolerance applied: none`).
    - The overlays `software-exit`, `scrum-exit`, `kanban-exit`, `feedback-exit` and
      `bindings-exit`, and the golden tree, pass with 0 failed.
    - `npm run check:runs` passes, its count unchanged (no scenario names this pack before
      task-128).
    - `git diff --exit-code main -- presets/classic-kanban.yaml presets/classic-scrum.yaml
      catalog.yaml CATALOG.md catalog-index.json llms.txt` exit 0.
12. **The counts** the tooling tests take on this repository move (the lint's files, `validate`'s
    compositions and runs, the exit overlays', the publication run): each stated in the Execution
    Notes with the test it changes (dl-018), measured; no file under `src/`, `.wingfoil/`,
    `schema/` or `eslint.config.mjs` changes.
13. **Checks** (`kanban-delivery` › `review`, dl-039): the build review and its amendments; then,
    once, on the frozen commit, the branch CI `success`, its run id and every job's duration
    recorded, measured against plan-107 ruling C (22 minutes per job, the shards' step times
    within 20%; a miss to the approver); dl-039's local list on Node.js 22.21.0 from a clean
    working tree after `npm ci` and `npm run build`: `npm run validate:publication`, the golden
    tree in publication mode and `npm run -s wingfoil -- workflow list`, each exit 0.
14. **Support claims [A]:** the review lists the README's claims against the checks that cover
    them; the approver reads them at `approve`.
15. **A criterion that cannot hold as written**, or a fact of the charter or spec-004 the pack
    cannot follow, goes to the approver when found (dl-019), and the work on it waits; a change
    under `src/` found needed stops the task (plan-108 point 8).

## Design

<!-- Filled at the start of the work. -->

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
