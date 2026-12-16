---
id: plan-108-pack-cycle-author-the-governance-pull-request-merge-pack
type: plan
title: "pack-cycle author: the governance/pull-request-merge pack"
status: active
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
- **The register:** one row of `docs/owed-items.md` falls due with this phase: "`check:runs`
  scenarios of the full scrum and kanban runs (`memory park`, `memory reject`, `set_state`, a
  refusal expected)", owner the approver, trigger "the next tooling task on `runs.ts`", which point
  4's task is. The row on the governance packs' `Precedence:` line is a reminder that the new
  directive carries one (`pack-authoring`, spec-001 §10.1).

**The tech-specs this phase builds on** (dl-020): spec-001 (with spec-004's amendments folded
back), spec-002 and spec-004, on `main`, no erratum waiting (plan-106 and plan-107's closes).

**`main`'s CI before this plan** (`repository-practice` rule 3): the push of `162d08a8`
(plan-107's close), read and recorded in the Execution Notes before `submit`.

**Reads made for this outline** (2026-12-12, `main` at `162d08a8`):
- **The layout** (`src/layout-rules.ts`, spec-001 §6.1) requires `pack.yaml`, `README.md` and
  `CHANGELOG.md` in every pack directory, the README rules judge its examples against
  `tests/fixtures/examples/<pack>/`, and every file under `extras/` is listed once in
  `contents.extras` (spec-004 §4, `extrasProblems`). A pack directory merged without its README
  fails the branch's lint; that the README names each extra's target is a review rule (spec-004
  §4, §9), not a lint.
- **`check:runs`** (`src/runs.ts`) knows the steps `start`, `end`, `next`, `finalize`,
  `commit_inside`, `commit_copy`, `add`, `submit`, `approve`, `set` and `write`: **no `reject`**.
  The charter's Runs criterion drives one of the two items "rejected and resubmitted on the way",
  which a scenario cannot do today (point 4).
- **dl-049 Q5 (a)**, ruled by its D6, puts "a preset per variant (`presets/`)" and "an offline
  end-to-end script per variant" in this repository, and the charter's Runs criterion names "its
  preset (the name `author` proposes)"; its Catalog criterion keeps `classic-scrum` and
  `classic-kanban` unchanged. A preset without `software` holds at most one methodology (spec-001
  §15). The lint and `validate` read presets from the tree (`presetChecks`, `resolve`,
  `publish.ts`), so a preset naming a pack `catalog.yaml` does not list passes them; the index,
  `CATALOG.md` and the site list only `catalog.yaml`'s `presets:` (point 3).
- **The charter's Composition criterion** asks for the pack with `base` alone and "with `software`
  and each published methodology": `validate` composes only presets and examples
  (`src/validate.ts`), so each methodology needs a composition that holds the pack (point 2).
- **The README rules** refuse a code span holding a WingFoil command (`readme-rules.ts`'s
  `COMMANDS`, spec-002 §2.3): the install steps, the mains' start and the gate's reading of the
  history name files, keys and workflows, not commands.
- **`npm run lint`** runs ESLint over every `.mjs` file, packs included, with no Node.js globals
  declared: a script using `process` or `console` bare fails `no-undef` (point 2).
- **The fake forge** (charter, Acceptance) is checked against "recorded outputs of `gh`": none is
  recorded in this repository, and the charter's live run against a sandbox GitHub repository
  is `first-release`'s (point 5).
- **The gate's merge-method check** (spec-004 §6.4) reads, for a first-parent commit that is not a
  merge, whether the forge created it from a pull request: on GitHub, the commit's pull requests
  through the forge's API, a call beyond `gh pr create|view|merge` (point 5).
- **The CI**: `main`'s run 48891334674 (on the merge `e05f5631`) took 15 min 52 s at its longest
  (shard 1), against `ci.yml`'s 30-minute timeout, dl-039 R3's 25 minutes and plan-107 ruling C's
  22; shard 1 runs `validate` over every preset and example, shard 2 `check:runs`.

## Proposed outline (ruled by the approver before `submit`)

Each point has a recommendation.

1. **The tasks: three pack tasks, not the charter's five, and a tooling task in a plan of its
   own.** The charter's proposed tasks: (1) workflows and directive, (2) fake forge, (3) CI file,
   script and template, (4) end-to-end script and `check:runs`, (5) README, examples and preset.
   The layout and README rules (Reads) make any pack task before the README's fail the branch's
   lint, as plan-086 found for `governance/wingfoil-dogfood`, and the README names each extra's
   target, so the extras land with it. *Recommended:*
   - **task-125, the pack** (`kanban-delivery`, `pack: pack-governance-pull-request-merge`):
     `pack.yaml` at format 3, the four workflows, the directive, the `roles.yaml` and bindings
     fragments, `integration_branch`, the three extras, README with its examples as fixtures,
     CHANGELOG and the presets (the charter's tasks 1, 3 and 5);
   - **task-127, the fake forge and its contract test** (`kanban-delivery`, same `pack`; a
     developer change under `tests/` inside a pack task, as task-097's and task-105's): the
     charter's task 2 (point 6);
   - **task-128, the evidence** (`kanban-delivery`, same `pack`): the offline end-to-end script,
     the `check:runs` scenario and the adoption run prepared (the charter's task 4; point 7).

   The rejected item's step in `check:runs` is a change under `src/`: `pack-cycle` › `author`
   iterates only this pack's tasks and sends such a change to "a tooling task of its own" (plan-086
   point 4), so it is point 5's, task-126, in a `tooling-change` plan beside this one; the ids
   follow the order the tasks are added (point 9). *Alternative:* the
   charter's five, task (1) writing a README with placeholder examples that task (5) rewrites: a
   README written twice and a merged pack that is not the one adopters read. The charter's tasks
   are "proposed" and "the `author` phase's plan rules the list": the split is this plan's ruling,
   recorded on the charter as an Execution Note at close.

2. **task-125, what it fixes.**
   - **`pack.yaml` format 3:** `version: 1.0.0` (as the governance packs' before publication),
     `requires: [base@^2]`, `conflicts: []`, `requires_capabilities: [workflow-engine]`, `formats:
     { roles: 1, workflow: 1, directive: 1, bindings: 1 }`, the parameter `integration_branch`
     (type `string`, default `main`, `match: "^[A-Za-z0-9._/-]+$"`, spec-004 §6.2), `contents`
     with the fragments `roles` and `bindings`, the workflows, the directive and `extras`; one
     entry `with: software@^1` holding the bug loop and its sub; no `tensions`. `CHANGELOG.md`
     with its `- 1.0.0` entry, its first line the tag annotation (charter).
   - **The workflows** as the charter's Ships table, with spec-004 §6.1's amended tokens: `open`'s
     action `"forge.open_pr(to: {{integration_branch}})"`, `merge`'s `forge.merge_pr` with no
     `method:` argument; `gate` an `agent.execute` with no `approval:`; the roles `product-owner`
     (task sub) and `developer` (bug sub).
   - **The bindings fragment** verbatim from spec-004 §6.1.
   - **The directive** `pull-request-merge` (`Precedence: governance`, the governance packs' class),
     its rules as the charter's Ships says: merge commits only; the title naming the item's id; a
     forge approval a signal; the `gate` check, its refusal of an item no longer at its approved
     state in the main's `where` included; the methodology's `done` (a bug's `closed`) only after
     the item's `merge` is recorded; the mains started once, and ended as point 4 rules; the
     forge's steps run by the phase's role and recorded by `workflow finalize` (dl-049 Q7).
   - **The extras** (spec-004 §6.3): `github/workflows/pull-request-gate.yml`,
     `github/pull_request_template.md` and the gate script. *Recommended:* the script in Node.js,
     `scripts/pull-request-gate.mjs`, target `scripts/pull-request-gate.mjs` in the project, with
     no dependency and importing `node:process` and `node:console` (so `npm run lint` passes with
     no change to `eslint.config.mjs`): the WingFoil CLI it calls already needs Node.js, so the CI
     file adds no runtime, and the tests run it as a process. *Alternative:* a POSIX shell script:
     the JSON of `memory history` parsed with `jq` or by hand, harder to test on every platform.
   - **The CI file's fixed values** (an extra is never substituted, spec-004 §4), each stated in the
     README's install step: the WingFoil CLI run at one version written once in the file's `env:`
     (`wingfoil@0.3.2`, the newest `compat.yaml` lists), which the README tells the project to set
     to its own pinned release; Node.js set up at 22.21.0, the newer of `ci.yml`'s two; each action
     pinned by commit SHA with its version in a comment; `permissions: { contents: read,
     pull-requests: read }` and `GH_TOKEN` from the workflow's token for the merge-method call; the
     branch filters on `main`, set by hand when `integration_branch` is not `main`; the script's
     path. task-125's Design fixes the details.
   - **The script's unit tests** (the approve, the finalize's trailers and ancestry, the item's id
     from the title or the `Implements:` line, a task and a bug) run against fixture git
     repositories with no forge; the merge-method check's tests are task-128's, with the fake
     forge.
   - **The examples** (spec-002 §2.4, fictional projects, `.example` addresses) under
     `tests/fixtures/examples/pull-request-merge/`: `base-only` (`base` and the pack), `with-kanban`
     (`software`, `methodology/kanban` and the pack, `integration_branch: trunk`, so one example
     sets the parameter) and `with-scrum` (`software`, `methodology/scrum` and the pack), so that
     the Composition criterion's "each published methodology" has a composition `validate` runs
     (Reads). The charter's Examples criterion asks for one without `software` and one with it and
     a methodology: the third adds to it.
   - **The presets** (point 3).
   - **The README** (spec-002 §2, spec-004 §4): the install steps (the pack added; each extra
     copied to its target; the CI file's fixed values above; the branch protection allowing merge
     commits only, recorded as a `service` element where the project has that type, dl-049 D2;
     the mains started once), "Sources and adaptations" with the charter's four adaptations, the
     adoption procedure (a workflow or directive of the pack's names renamed or mapped first), no
     target under `.wingfoil/` or `AGENTS.md`. No code span holds a WingFoil command (Reads): the
     steps name workflows, files and keys.
   - **The tests** (under `tests/`): a pack test pinning what the lint does not (the tokens'
     written arguments, `gate` with no `approval:`, the bindings equal to spec-004 §6.1, each extra
     named in the README with its target); the gate script's unit tests. Red first (dl-058 T5),
     the tester committing them after the pack files they read.
   - **The counts** the tooling tests take on this repository move (lint files, `validate`
     compositions and runs; the index's packs do not move, since the index lists only
     `catalog.yaml`'s): each stated by the task, measured (dl-018).
   - **What does not change:** no file under `src/`, `.wingfoil/`, `schema/` or
     `eslint.config.mjs`; `catalog.yaml` unchanged (the pack and its presets enter it at
     `first-release`); `classic-scrum` and `classic-kanban` unchanged.

3. **The presets** (dl-049 Q5 (a): a preset per variant; the charter's Runs criterion).
   *Recommended:* two, one per variant of the pack: `pull-request` ("Pull requests": `base@^2` and
   `governance/pull-request-merge@^1`, no methodology, which spec-001 §15 allows without `software`)
   and `kanban-pull-request` ("Kanban with pull requests": `software@^1`, `methodology/kanban@^1`
   and the pack); no parameter; profiles "Small team on GitHub, no methodology" and "Small team on
   GitHub". The lint and `validate` accept them before the pack is in `catalog.yaml` (Reads); their
   `presets:` entries in `catalog.yaml` are `first-release`'s, with the pack's. *Alternative:* one
   preset, `kanban-pull-request`, the variant without `software` covered by the `base-only` example:
   a departure from Q5 (a)'s "a preset per variant", recorded on the charter at close.

4. **The mains' ending** (the charter's task (1), "the ending of the mains", left to `author`).
   Under F-039 a completed main takes each new item at review until it is ended, so ending it
   stops the pack for every later item. *Recommended:* the directive says a main is ended only when
   the project stops using the pack, and only when no item is between review and `merge`;
   until then it stays open. *Alternative:* a main ended and restarted per release of the
   methodology: no rule asks for it, and an item reaching review between the end and the restart
   would be missed.

5. **The rejected item** (the charter's Runs criterion; `check:runs` has no `reject`, Reads).
   *Recommended (a):* a `tooling-change` plan beside this one (plan-109), one task, task-126,
   through `tooling-delivery`: the step `reject: <element>` (`memory reject` with a fixed reason, by
   the scenario's approver identity, as `approve` is: fixture data, no governance act), its parse
   and its tests, `src/runs.ts` only. It meets the register row's trigger (Context): *recommended*,
   the task takes `reject` only, and the row stays open for `memory park`, `set_state` and an
   expected refusal, its trigger moved to "the next tooling task on `runs.ts` after plan-109";
   plan-109's close records the new trigger in the register (rule 4); the alternative, the task
   takes the row's whole scope, delays task-128. Its task runs beside task-125 (two tasks
   `in-progress`, within the repository's limit of 2; one per pack and one for tooling).
   *Alternative (b):* the rejected and resubmitted item driven by hand on 0.3.0 and 0.3.2 and
   recorded in task-128 as `pack-compatibility`'s evidence rule says (dl-037 E2), the scenario
   covering the straight path: no tooling change, but the criterion marked [V] would rest on a run
   CI does not repeat.

6. **The fake forge** (task-127, the charter's Fake forge criterion). A stand-in `gh` on the
   tests' `PATH` (`tests/support/fake-forge/`), storing each pull request as a JSON file, covering
   `gh pr create`, `gh pr view --json`, `gh pr merge --merge` (refusing `--squash` and `--rebase`)
   and the one API call the merge-method check needs (a commit's pull requests, `gh api
   repos/{owner}/{repo}/commits/{sha}/pulls`); a merge writes a merge commit whose committer is
   not a team member, as GitHub's is (dl-049 D4). **The recorded outputs** the contract test reads:
   - *Recommended (c):* the read-only calls (`gh pr view --json`, the commit's pull requests)
     recorded now from an existing public repository, with no write, every identity field (login,
     name, e-mail, URL) replaced by a fictional `.example` value and the file marked as such, the
     shape kept as `gh` returns it (spec-002 §2.4's fictional projects); the outputs of `create` and
     `merge` (a URL, a line) written by hand from `gh`'s documentation, marked as such, and
     replaced by outputs recorded at `first-release`'s live run (an owed row). The recording is a
     read of a public repository through `gh`, which the approver authorizes in the ruling;
   - *(a):* every output written by hand now and replaced at the live run: the criterion then
     stands provisional until `first-release`, and the approver rules whether `author`'s exit
     counts it as met;
   - *(b):* every output recorded now from a sandbox repository created and written on GitHub: an
     outward action ahead of the live run that already does it.

7. **task-128, the evidence.**
   - **The offline end-to-end script** (a test under `tests/`, with the fake forge, on WingFoil
     0.3.2, the release the repository pins, on each variant: the `base-only` and `with-kanban`
     examples' compositions, dl-049 Q5 (a)): the gate fails before the approval and passes after
     it; it refuses an item rejected back from review (no longer in the `where`); a task and a
     bug (type from the `bug-` prefix, `resolved`, the `pull-request-bug-integration.gate`
     trailer); a merge commit leaves `memory history` and the deduction equal to a local `--no-ff`
     merge; a squash and a rebase are refused by the fake forge or fail the push check.
   - **`done` after `merge`:** spec-004 §6.4 has no mechanical check of it, and a script that drives
     the order and then asserts it proves only the procedure. *Recommended:* the criterion read as
     the directive's procedure shown by the script, the push check unchanged. *Alternative:* a push
     check refusing a first-parent commit that moves an item to `done` (`closed`) before its merge
     commit: an addition to spec-004 §6.4, an amendment the approver rules (dl-019).
   - **The `check:runs` scenario** `tests/fixtures/runs/pull-request-merge.yaml` on the examples,
     on each selected release (0.3.0 and 0.3.2), no overlay: `pull-request-loop` started and
     driven for two tasks to `merge`, one rejected and resubmitted on the way (point 5's step);
     with `software`, `pull-request-bug-loop` for two bugs the same way; guard tests in
     `tests/runs.test.ts`. The charter's run was on 0.3.2: the Design probes F-039's live take on
     0.3.0, and the examples' WIP limits allow two tasks in flight.
   - **The adoption run, prepared** (dl-032 E3):
     `tests/fixtures/runs/adoption-pull-request-merge.yaml`, once per `init` template on
     `with-kanban`, as `adoption-wingfoil-dogfood.yaml`'s.
   - **The CI:** `check:runs` grows by about 5 runs per selected release on shard 2, `validate` by
     the 3 examples and 2 presets on shard 1, the tests on both; task-125 and task-128 each measure
     both shards' jobs against plan-107 ruling C (22 minutes per job, the shards' balance within
     20%), and a miss goes to the approver.

8. **No run by hand** beyond point 5 (b) if ruled; a change under `src/` found needed beyond
   task-126's stops the task and goes to the approver as a tooling task of its own. A finding that
   the charter or spec-004 does not hold goes to the approver when found (dl-019).

9. **Order.** task-125 and task-126 (plan-109's) at once; task-127 once task-125 is `done`; task-128
   once task-127 and task-126 (plan-109's) are `done`. Each task is added on `main` when it starts,
   on its own `task/<id>-<slug>` branch, merged `--no-ff` on the approver's OK, `main`'s CI read
   after each merge.

10. **Each criterion and its check:**

   | Criterion | Check | Task |
   |---|---|---|
   | Composition [V] | `npm run validate` on the three examples and the two presets, on 0.3.0 and 0.3.2, no warning (`W_WORKFLOW_UNBOUND_TOKEN` gone); `requires`, `conflicts` read by the lint | 125 |
   | Runs [V] | `pull-request-merge.yaml` on 0.3.0 and 0.3.2, two items per main to `merge`, one rejected and resubmitted | 126, 128 |
   | Rules the engine does not hold [V] | the end-to-end script: the gate's refusals; `done` after `merge` as point 7 rules | 128 |
   | Adoption run [V] | `adoption-pull-request-merge.yaml` prepared, run at `first-release` | 128 |
   | Offline end-to-end [V] | the script on each variant: gate before and after approval, merge commit as `--no-ff`, squash refused | 128 |
   | Fake forge [V] | the contract test against the recorded outputs, as point 6 rules (provisional for what is written by hand) | 127 |
   | Live run [E] | `first-release` | — |
   | Support claims [A] | the README's claims read at each task's review and `approve` | 125, 128 |
   | Examples [V] | the README rules on `base-only`, `with-kanban`, `with-scrum` | 125 |
   | Catalog [V] | CB-1 … CB-3, CB-6 at the first tag; `classic-scrum`, `classic-kanban` unchanged | 125 |
   | Exit criterion | the above, every composition validated with no warning on the releases the matrix selects (0.3.0 and 0.3.2; 0.3.1 by range, as plan-086 read it) | 125 … 128 |

11. **No feedback note** to WingFoil (dl-021 R1; F-057 and F-058 carry the design's).

## The approver's rulings

Given on 2026-12-12, in chat: "Come raccomandi". Points 1 … 11 stand as recommended:
- three pack tasks, task-125 (the pack, the charter's tasks 1, 3 and 5), task-127 (the fake
  forge) and task-128 (the evidence), the split recorded on the charter at close (point 1);
- task-125's content as point 2 says: format 3, the amended tokens, the directive at `Precedence:
  governance`, the gate script in Node.js with no dependency, the CI file's fixed values, the
  examples `base-only`, `with-kanban` and `with-scrum` (point 2);
- two presets, `pull-request` and `kanban-pull-request`, their `catalog.yaml` entries at
  `first-release` (point 3);
- a main ended only when the project stops using the pack, with no item between review and
  `merge` (point 4);
- option (a): plan-109, a `tooling-change` plan beside this one, task-126 adding `reject` to
  `check:runs`; the register row kept open for `memory park`, `set_state` and an expected refusal,
  its trigger moved by plan-109's close (point 5);
- option (c): the read-only `gh` calls recorded from an existing public repository, every identity
  field fictional, the approver authorizing that read; the outputs of `create` and `merge` written
  by hand and replaced at `first-release`'s live run, an owed row (point 6);
- `done` after `merge` read as the directive's procedure, spec-004 §6.4 unchanged (point 7);
- no run by hand, a further change under `src/` a tooling task of its own (point 8); the order
  task-125 and task-126 at once, then task-127, then task-128 (point 9); the criteria table (point
  10); no feedback note (point 11).

## Steps

The plan and the task bodies are committed on `main`; each task's work happens on its own branch,
in a worktree of its own. Before every commit, the privacy check and the staged `check:texts`;
after it, `check:texts -- --base origin/main`; after every commit under `.wingfoil/`,
`docs/memory/` or `docs/plans/`, `workflow list`, `npm run lint` and `check:composition` exit 0.
Files staged by name.

1. **This plan:** plan-107's close push's CI read; an independent review (dl-017), amended, and its
   re-review; the outline ruled; submitted (`draft → active`). If point 5 (a) is ruled, plan-109
   is added, reviewed and ruled beside it, its scope including the register row's new trigger.
2. **task-125** through `kanban-delivery`: added, its body reviewed, the approver's `pending →
   backlog`; Design, red (the tester), build, review, dl-039's checks, the approver's `in-review →
   approved` and the merge's OK; merged, `main`'s CI read, `done`. task-126 (plan-109's) the same
   way through `tooling-delivery`, at the same time.
3. **task-127**, the same way, once task-125 is `done`.
4. **task-128**, the same way, once task-127 and task-126 (plan-109's) are `done`.
5. **The close.** The charter's Execution Note of the `author` phase (the task split, the
   examples and presets, the mains' ending, the rejected item's evidence, the recorded outputs,
   `done` after `merge`, the exit criterion's evidence); owed items in `docs/owed-items.md` (rule
   4), the recorded outputs' row among them; dl-020 per tech-spec; the close review; `active →
   done`; the close's CI left to the next plan.

**Not in this plan:** the first release, its live run and its adoption run's citation, the
catalog's entries, the pack release round, the conversation pack (dl-049 D8); plan-109's own
close.

## Handoff

- **claude (product owner, pack author, developer, reviewer's facilitator):** the outline, each
  task's body, Design, build and evidence; never `memory approve` or `memory reject`; the tester
  and the reviewers are separate agents (dl-058).
- **The approver:** rules the outline's points 1 … 11 (point 6's recording authorized there);
  each task's `pending → backlog` and `in-review → approved`; each merge's OK; pushes `main`; rules
  dl-020 at the close.
- **Gates:** the outline (open), each task's backlog and approval, each merge.
- **Done when:** task-125 … task-128 are `done` (task-126's plan closed by plan-109), merged into
  `main` with its CI green, the charter's Execution Note written, and this plan `done`.

## Execution Notes
<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-12: added (`f0682b7c`); `workflow` and `phase` set by hand to `pack-cycle` and `author`
  (F-038, `engine-practice` rule 1).
- 2026-12-12: independent review of the outline (dl-017, `454d6fb3`): approve after amendments; no
  blocker, three major (no composition with Scrum, now the `with-scrum` example; the register's
  row on `check:runs` scenarios due with the `reject` step, cited with its ruling; the `src/` change
  in a pack plan, now plan-109 beside this one), seven medium (the README's extras not a lint;
  the script's Node.js globals; the CI file's fixed values; the recorded outputs' option (c) and
  the provisional reading; `done` after `merge` not mechanically checked, now ruled; the mains'
  ending, now point 4; the presets' reason and catalog entry, now two presets), six minor (the
  branch protection's `service` element; no WingFoil command in the README; both shards measured,
  about 5 runs per release; the end-to-end's release and a bug in it; F-039 on 0.3.0 and the WIP
  limits for task-127's Design; the matrix's selected releases in the exit criterion) and two
  nits (the CHANGELOG's first line; the index's packs unchanged), all applied in the commit that
  records this note. The amendments change points 1 … 7: re-review (`engine-practice` rule 6).
- 2026-12-12: re-review of the amendments (`a2284d89`): approve after amendments; no blocker or
  major, two medium (the task ids follow the order of `memory add`: plan-109's task is task-126,
  the fake forge task-127, the evidence task-128; option (c)'s recordings with every identity field
  fictional), three minor (Node.js 22.21.0 named; the register row's new trigger recorded by
  plan-109's close; task-126 in Done when) and two nits (the SHA comment's reason dropped; the two
  presets' profiles told apart), all applied in the commit that records this note. No fix changes
  a decision: no further re-review (`engine-practice` rule 6).
- 2026-12-12: `main`'s CI before `submit`: the push of `162d08a8` (plan-107's close), run
  48946781729 `success` (`validate (22.12.0, 1)` 15 min 48 s, `validate (22.12.0, 2)` 14 min 4 s,
  `validate (22.21.0, 2)` 12 min 39 s, `validate (22.21.0, 1)` 11 min 41 s), Pages 48946781753
  `success`.
- 2026-12-12: the approver's rulings on the outline, recorded above ("Come raccomandi"); `draft →
  active`.
- 2026-12-12: task-125 added, its body reviewed and re-reviewed, submitted (`7ce87c8b`); the
  approver ruled its two readings as recommended (the presets' profiles from `04_personas.md` §2;
  the push check's item id from the gate finalize's trailer) and moved it `pending → backlog`
  (`fbd964f0`); the rulings recorded in the task's Execution Notes.
- 2026-12-14: `main`'s CI on plan-109's close (`b1dd8670`), left to this plan (dl-038 C3): run
  49272833248 `success` (`validate (22.12.0, 2)` 14 min 27 s, the other jobs 9 min 18 s … 10 min 6
  s), Pages 49272833470 `success`.
- 2026-12-14: task-125 built and reviewed on its branch, red first by the tester; `in-review →
  approved` by the approver (`6d0f381f`); merged `--no-ff` at `930dbb50` on the approver's OK;
  `main`'s CI 49325889838 `success` (longest job 13 min 47 s), Pages 49325890129 `success`; the task
  `done`. Next: task-127, the fake forge.
- 2026-12-15: `main`'s CI on task-125's `done` (`9196ef50`): run 49329405403 `success` (longest
  job 16 min 21 s), Pages 49329405407 `success`; on task-127's `pending → backlog` (`923c1aab`):
  run 49364573885 `success` (longest job 15 min 15 s), Pages 49364573773 `success`.
- 2026-12-15: task-127 built and reviewed on its branch, red first by the tester; the approver
  ruled an already merged pull request's `merge` as `gh` does (a warning, exit 0, nothing written);
  `in-review → approved` by the approver (`a39b2bab`); merged `--no-ff` at `e69781e9` on the
  approver's OK; `main`'s CI 49499940409 `success` (longest job 17 min 33 s), Pages 49499940142
  `success`; the task `done`. Next: task-128, the evidence.
- 2026-12-15: task-128 built and reviewed on its branch, red first by the tester; `in-review →
  approved` by the approver (`d75147eb`), who ruled the README's stale claims as recommended (an
  owed row at this plan's close for the push's forge path, the with-kanban bug kept as an
  illustration); merged `--no-ff` at `12a9a397` on the approver's OK; `main`'s CI 49551638292
  `success` (longest job 13 min 17 s), Pages 49551638492 `success`; the task `done`. Next: this
  plan's close.
- 2026-12-15: `main`'s CI on task-128's `done` (`41bf91d9`), pushed by the approver: run
  49558428169 `success` (longest job 13 min 46 s), Pages 49558428198 `success`.
- 2026-12-15: independent close review (dl-017) of the note below, the charter's and the
  register's: approve after amendments; no blocker, one major (dl-020's listing missing task-125's
  four rulings that tighten spec-004 §6.4, and the approver's ruling stated before it was given),
  three medium (the CI read left as a placeholder; the presets' profiles ruled on task-125; the
  Catalog evidence read as task-125's CB checks), eight minor and three nits (wording, Runs [V] on
  task-126's step, 0.3.1 by range, the close's usual items, the rows' Sources and items), all
  applied in the commit that records this note, except the charter body's staleness (format 2, the
  old tokens, "its preset"), left unchanged as plan-086 did. The amendments add a listing, not a
  decision: no re-review (`engine-practice` rule 6).
- 2026-12-15: step 5, the close: the charter's Execution Note of the `author` phase (the three tasks
  and task-126, the examples and presets, the mains' ending, the rejected item's evidence, the
  recorded outputs, `done` after `merge`, the gate's readings, the README's claims, the exit
  criterion's evidence), in the commit that records this note. Owed items (`repository-practice`
  rule 4), two rows of `docs/owed-items.md` in the same commit, written at the close as step 5
  planned: the fake forge's outputs written by hand and `merge` of an already merged pull request,
  checked at `first-release`'s live run (point 6; task-127's ruling); the README's claims on the
  push's forge path, reworded at `first-release` (the approver's ruling at task-128's `approve`).
  dl-020 R2, per tech-spec this plan built on: spec-001 and spec-002, no erratum or ruling;
  spec-004, no erratum in its Execution Notes, §6.4 unchanged by point 7, and four rulings on
  task-125 (dl-019) that tighten §6.4: the push check's item id from the gate finalize's
  `WingFoil-Element` trailer, cross-checked with the merge message's title (2026-12-12); the title
  read first and the `Implements:` line too, two different items failing (2026-12-14); a pull
  request bringing two items' gate finalizes, and a merge commit of more than two parents, failing
  (2026-12-14); the commits a pull request brings read as `HEAD --not
  refs/remotes/origin/<GATE_BRANCH>` (2026-12-14). The approver rules that none is needed or names
  who folds them back. Findings for WingFoil: none new. `workflow status` read against
  `engine-practice` rule 9: plan-010's run and dl-007, its standing entries, nothing new. The
  branches `task/task-125-pull-request-merge`, `task/task-127-fake-forge` and
  `task/task-128-evidence` are kept on origin, their worktrees and local branches removed. The runs
  of the close's push are left to the next plan (dl-038 C3).
- 2026-12-16: dl-020: the approver ruled in chat ("Fold-back al first-release, come raccomandi")
  that no erratum or ruling of spec-001 and spec-002 needs folding back, and that task-125's four
  readings tightening spec-004 §6.4 are folded back into §6.4 by `governance/pull-request-merge`'s
  `first-release`, a row of `docs/owed-items.md` in the commit that records this note (dl-036 R2).
  `active → done`.
