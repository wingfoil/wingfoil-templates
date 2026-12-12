---
id: task-125-the-governance-pull-request-merge-pack-its-extras-examples-and-presets-plan-108-task-125
type: task
title: "The governance/pull-request-merge pack, its extras, examples and presets (plan-108 task-125)"
status: backlog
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
     approved state in the main's `where` and that the item's branch carries the approve commit,
     refuses the step otherwise, then records `workflow finalize` on the item's branch and pushes
     it, the CI then checking the approve, the finalize and that the finalize descends from the
     approve (spec-004 §6.4); `merge` merges with a merge commit. Each step recorded by `workflow
     finalize` (dl-049 Q7).
4. **`directives/pull-request-merge.md`**, the directive frontmatter as `governance/feedback`'s
   (`kind: built-in`, `format: 1`), the line after its title heading `Precedence: governance`, as
   `base`'s directives have it, scope global, its rules (charter Ships, plan-108 points 2 and 4):
   - an item reaches the integration branch only through a pull request merged with a merge
     commit, never squash or rebase; the pull request's title names the item's id;
   - a forge approval is a signal, never a WingFoil approval; the approver is asked once, at the
     methodology's gate;
   - the `gate` check of criterion 3, its refusal of an item no longer at its approved state in
     the main's `where` included; the approve and the gate's finalize committed on, or brought
     into, the item's branch, since the CI reads them at the pull request's head;
   - the methodology's `done` (a bug's `closed`) only after the item's `merge` is recorded;
   - `pull-request-loop` (and, with `software`, `pull-request-bug-loop`) started once; a main
     ended only when the project stops using the pack, and only when no item is between review
     and `merge`;
   - the forge's steps run by the phase's role and recorded by `workflow finalize`, the engine
     running none before its v1.0 (dl-049 Q7).
5. **The extras** (`extras/`, spec-004 §4, §6.3), each listed in `contents.extras`, none with a
   segment starting with `.`, none holding a secret:
   - `github/workflows/pull-request-gate.yml`, target `.github/workflows/pull-request-gate.yml`:
     triggered by `pull_request` (never `pull_request_target`; `types: [opened, synchronize,
     reopened, edited]`) into `main` and by every push to `main`; checkout with full history
     (`fetch-depth: 0`) at the pull request's head SHA, not the forge's merge ref; Node.js
     22.21.0; the WingFoil CLI at one version written once in the file's `env:` (`wingfoil@0.3.2`);
     each action pinned by commit SHA with its version in a comment; `permissions: { contents:
     read, pull-requests: read }`; `GH_TOKEN` from the workflow's token; the pull request's title
     and body, or the push's range (`before..after`, a zero `before` for a new branch read as the
     pushed commits alone, the Design fixing the range), passed to the script through `env:`,
     never written into a `run:` line (no script injection);
   - `scripts/pull-request-gate.mjs`, target `scripts/pull-request-gate.mjs`: Node.js, no
     dependency, `node:process` and `node:console` imported; spec-004 §6.4's contract:
     - the item's id from the title or the `Implements:` line, its type from the prefix, a pull
       request naming no item failing with a message naming the missing id;
     - the last state change in `memory history <id>` read as JSON (WingFoil's `--format json`, a
       global option, its order fixed by the Design) the approve to `approved` (task) or
       `resolved` (bug), and the item at that state;
     - a commit descending from the approve commit whose trailers read `WingFoil-Phase:
       pull-request-integration.gate completed` (`pull-request-bug-integration` for a bug) and
       `WingFoil-Element: <type>:<id>`, wherever they stand in its last paragraph;
     - on a push, each first-parent commit the push adds either a merge commit whose second
       parent passes those checks, the item's id taken from the `WingFoil-Element` trailer of the
       gate's finalize among the commits the pull request brings (`<first parent>..<second
       parent>`), cross-checked against the title in the merge commit's message when one is
       there, failing when no finalize is found or the two differ (a reading that tightens
       spec-004 §6.4, which names no source for the push's id: the approver rules it with this
       body, dl-019), or "a commit with no parent outside the
       integration branch that the forge did not create from a pull request" (spec-004 §6.4),
       read through the forge's commit-to-pull-requests call;
     - a non-zero exit with a message naming what is missing; it calls only the WingFoil CLI,
       `git` and `gh`;
   - `github/pull_request_template.md`, target `.github/pull_request_template.md`: an
     `Implements:` line for the item's id, and a short checklist.
6. **The presets** (plan-108 point 3), `format: 1`, no parameter:
   - `presets/pull-request.yaml`: `id: pull-request`, `title: "Pull requests"`, a `description`,
     `base@^2` and `governance/pull-request-merge@^1`, `parameters: {}`, profile "Code reviewer";
   - `presets/kanban-pull-request.yaml`: `id: kanban-pull-request`, `title: "Kanban with pull
     requests"`, a `description`, `software@^1`, `methodology/kanban@^1` and the pack,
     `parameters: {}`, profile "Team developer".

   The profiles are adoption profiles of `docs/01_vision/04_personas.md` §2, as spec-001 §15
   asks; plan-108's ruling named "Small team on
   GitHub", which is none: the deviation goes to the approver with this body (dl-019).

   `classic-scrum` and `classic-kanban` unchanged; `catalog.yaml`'s `presets:` unchanged (the
   entries are `first-release`'s).
7. **The examples** (spec-002 §2.4: fictional projects only, `.example` addresses), under
   `tests/fixtures/examples/pull-request-merge/`, each setting `base`'s four required parameters:
   - `base-only`: `base@^2` and the pack;
   - `with-kanban`: `software@^1`, `methodology/kanban@^1` and the pack, `integration_branch:
     trunk`, `wip_in_review: 2` (`methodology/kanban`'s default 1; `wip_in_progress` already 2),
     so two tasks move at once (task-128);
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
     `merge` reach the branch; the mains started once; the forge's bindings adapted to the
     project's forge, another forge's program and arguments bound in the project's own map
     (spec-004 §3.3, §6.6); a project's own workflow or directive of one of the pack's names
     renamed or mapped first; the gate failing on a newly opened pull request until the approve
     and the gate's finalize are pushed. No target under `.wingfoil/` or `AGENTS.md`.
   - **"Sources and adaptations":** dl-049, spec-004, and the charter's four adaptations.
   - **Section 7** links the three examples, each with its `Fixture:` line, a situation, what the
     project gets and how one item runs; **section 9** links the CHANGELOG and the catalog entry.
   - The README names no real adopter, and claims support only for what the pack's checks cover.
9. **Names:** no workflow, directive, parameter or preset name equals a built-in of WingFoil 0.3.0
   … 0.3.2, a `custom/` file of `init --template Scrum` or `--template Kanban`, or a name of the
   catalog's packs, of `presets/` or of `tests/fixtures/`, except `integration_branch`, the
   parameter of `tests/fixtures/bindings-exit`'s `forge-fixture`, which mirrors spec-004 by
   design, and the examples' folder `pull-request-merge`, the pack's own name; listed in this
   task, as task-104 did.
10. **The tests**, red first by the tester (dl-058 T5), after the pack files they read:
    - a new `tests/pull-request-merge-pack.test.ts`: the tokens as written (`open`'s
      `to: {{integration_branch}}`, `merge`'s none), `gate` with no `approval:`, the bindings
      fragment equal to spec-004 §6.1, each extra named in the README with its target, the
      composed `roles.yaml` holding `pull-request-merge` in `global`, the composed
      `bindings.yaml` binding both tokens in each example;
    - a new `tests/pull-request-gate.test.ts`: the script run as a process on fixture git
      repositories built by the test with the pinned WingFoil CLI, with no forge: a title naming
      the item (passes once approved and finalized); an `Implements:` line naming it (passes
      likewise); no item (fails, the message naming the missing id); before the approve (fails);
      after the approve with no finalize (fails); after the approve and the finalize (passes); a
      finalize not descending from the approve (fails); a task rejected from `in-review` back to
      `in-progress`, with a gate finalize recorded before the reject (fails: its last state
      change is not the approve); a task moved past `approved` to `done` (fails: not at its
      approved state); a bug at `resolved` with the bug sub's trailer (passes); a bug with the
      task sub's trailer (fails); a bug rejected from `resolved` to `in-progress` after its
      approve (fails); on a push, a first-parent merge commit whose second parent passes
      (passes), one whose second parent fails (fails), and one whose message names an approved
      item the second parent did not bring (fails). The non-merge commit's forge call is
      task-128's, with the fake forge.
11. **Validation:**
    - `npm run lint`, `npm run check:packs`, `npm run index -- --check` and `npm run validate`
      exit 0; the three examples and two presets pass WingFoil 0.3.0's and 0.3.2's matrix with no
      warning (`W_WORKFLOW_UNBOUND_TOKEN` absent; `tolerance applied: none`).
    - The overlays `software-exit`, `scrum-exit`, `kanban-exit`, `feedback-exit` and
      `bindings-exit`, and the golden tree, pass with 0 failed.
    - `npm run check:runs` passes, its count unchanged (no scenario names this pack before
      task-128).
    - `git diff --exit-code main -- presets/classic-kanban.yaml presets/classic-scrum.yaml
      catalog.yaml CATALOG.md catalog-index.json llms.txt .github/` exit 0 (this repository does
      not adopt the pack, dl-049 D10).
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
16. **Delivery:** the work on `task/task-125-<slug>` from `main`, in a worktree of its own; the
    pre-commit hook passing on every commit (dl-061), never bypassed; the privacy check of the
    branch's diff recorded (`repository-practice` rule 2); merged into `main` with `--no-ff` on
    the approver's OK; `main` pushed by the approver, its CI read in plan-108's notes; then
    `approved → done`.

## Design

<!-- Filled at the start of the work. -->

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-12: independent review of the body (dl-017, `956cc15d`): approve after amendments; no
  blocker, five major (a test case no gate allows, an `approved` task rejected, replaced by three
  that can be built; the `gate` description circular, now checking the approve before the record
  and leaving the finalize to the CI; the CI file's script injection, the texts through `env:`
  and `pull_request` only; the Delivery criterion added; the push check's item id read from the
  merge commit's message, its merge-commit cases tested here), four medium (the checkout at the
  head SHA and the push range; the presets' profiles, `04_personas.md` §2's, a deviation from
  plan-108's ruling for the approver, dl-019; the `Precedence:` line after the title heading;
  another forge's bindings in the README), seven minor (the pull request's event types; spec-004
  §6.4 quoted; the test cases split and a bug with the task's trailer; `wip_in_review: 2`; the
  presets' `description` and `parameters: {}`; the names' two exceptions; `.github/` unchanged)
  and three nits (`--format` a global option; the README on a new pull request's failing gate;
  no `agents/section.md`, not asked by the charter, left), all applied but the last in the commit
  that records this note. The majors change what is built: re-review (`engine-practice` rule 6).
- 2026-12-12: re-review of the amendments (`183b0908`): approve after amendments; no blocker or
  major, one medium (the push check's item id from the message, which the merger can edit: now
  from the gate finalize's `WingFoil-Element` trailer among the commits the pull request brings,
  cross-checked with the message's title, a test of a message naming another item, the reading
  sent to the approver with this body, dl-019), two minor (the personas' file cited; the new
  branch's range left to the Design) and one nit (no change needed), applied in the commit that
  records this note. No fix changes a decision beyond the reading sent to the approver: no
  further re-review (`engine-practice` rule 6).
- 2026-12-12: the approver's rulings on the two readings sent with this body (dl-019), in chat,
  "Sì, come raccomandi": the presets' profiles are "Code reviewer" (`pull-request`) and "Team
  developer" (`kanban-pull-request`), `04_personas.md` §2's adoption profiles, in place of
  plan-108's "Small team on GitHub"; the push check reads the item's id from the gate finalize's
  `WingFoil-Element` trailer among the commits the pull request brings, cross-checked with the
  merge message's title, a reading that tightens spec-004 §6.4. `pending → backlog` by the
  approver (`fbd964f0`).
