---
id: task-136-the-governance-pull-request-conversation-pack-its-script-workflow-files-examples-and-preset-plan-125
type: task
title: "The governance/pull-request-conversation pack: its script, workflow files, examples and preset (plan-125)"
status: backlog
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: "pack-governance-pull-request-conversation"
depends_on: ["task-135-the-fake-forge-speaks-conversations-and-a-fake-agent-answers-them-plan-125"]
tags: ["packs","governance","forge"]
---

## Context

plan-125 (`pack-cycle` › `author` of `pack-governance-pull-request-conversation`), points 2 and 3
and their rulings of 2026-12-28: the second of its three tasks, the pack whole. spec-005 fixes what
it does, the charter why; this task writes it, in four blocks, each red first by the tester (dl-058)
and reviewed on its own before the next starts.

**Not in this task:** the third task, the evidence, holds the end-to-end script, the `check:runs`
scenario, the adoption run's scenario and the runs by hand on 0.3.0 and 0.3.1 (plan-125 points 5 and
6); `first-release` holds the live run and the catalog's entries (point 7).

What exists (`main` at `7d39213a`):
- **The merge pack** `governance/pull-request-merge` 2.0.0, the model: its extras, the gate's script
  (Node.js, no dependency), its CI file, README, examples, presets and tests.
- **The stand-ins** (task-135): the fake forge with comments, reviews, threads, labels, comparisons
  and events; the remote that asks for a credential; the fake agent, with one misbehaviour at a
  time.
- **No file of this pack**, and no `schema/` change needed (spec-005 §1).

## Acceptance

1. **The structure** (block (a); spec-005 §3, the charter's Compatibility, Directive and Fragments):
   - `packs/governance/pull-request-conversation/pack.yaml`: format 3, `version: 1.0.0`, `formats`
     `dna`, `roles` and `directive`, each 1, `conflicts: []`, `requires: [base@^2,
     governance/pull-request-merge@^2]`, `requires_capabilities: [workflow-engine]`, no parameter,
     no conditional entry; the fragments `dna` (`paths.runs`) and `roles` (`global`), the directive
     `pull-request-conversation` (`Precedence: governance`) and the five extras of spec-005 §3;
   - the directive says all the charter's Directive paragraph lists, that what a member writes or
     quotes is untrusted (the charter's Trust), and what spec-005 §8 asks of the agent: the line it
     reads, its one `answer` line, its commit; it names what needs `software` as such;
   - the three workflow files as spec-005 §3 and §4 say: events, `permissions`, environments, the
     group and its queue, the attempt, the secrets passed by name, no cache, `persist-credentials:
     false`, the full history, a `timeout-minutes` on each of the four jobs of spec-005 §4 (GitHub
     takes none on `handle`, which calls the third file). They hold no logic: each of those four
     runs one subcommand of the script with its values in `env:`, beside the set-up steps, the
     artifact's upload in `run` and its download in `publish` (spec-005 §8), and the steps marked
     for the project; the first workflow's job only ends, and `handle` only calls. Each action is
     pinned by commit SHA with its version in a comment, those the merge gate's file uses at the
     same version;
   - the trust file, for the project to fill: `format` 1 and an empty `members`, so that nobody is
     heard until it is filled; the README shows the form of an entry;
   - the script as a skeleton whose four subcommands refuse, exit 1;
   - `README.md` (spec-002 §2, spec-004 §4) and `CHANGELOG.md`; the examples `base-only`,
     `with-kanban` and `with-scrum` under `tests/fixtures/examples/pull-request-conversation/`
     (`base@^2`; `software@^1` with `methodology/kanban@^1`; `software@^1` with
     `methodology/scrum@^1`; each with the merge pack `@^2` and this one, about a fictional project;
     `with-kanban` with an integration branch other than `main`); the preset
     `kanban-pull-request-conversation` as plan-125 point 3 gives it.
2. **Hearing and recording** (block (b); spec-005 §3.3, §4 … §7): `filter` and `receive`, with the
   trust file, the checks of §6.4 in their order, the ledger written as git objects and its push
   retried, the marks, the fixed replies, the commands and their quoting. Left to block (d): `/wf
   status` and `/wf next`, until then refused by name in a fixed reply; the merge gate's completion,
   until then dropped by `filter`; and every update of the projection and its labels, by `receive`
   here and by `publish` in block (c).
3. **The run and the push check** (block (c); spec-005 §8, §9): `run` and `publish`, with the
   bundle, its two clones, the fourteen rules, the reject command posted whatever the run's outcome,
   and the agent's text posted as plain text.
4. **The projection** (block (d); spec-005 §10): the comment and the `wf:` labels, updated by
   `receive` and `publish` at each moment §10 names, `/wf status`, `/wf next` and the merge gate's
   completion; the tests of (b) and (c) that this changes are named, and its review reads the
   changes made to `filter`, `receive` and `publish` too. Then the README is read again, whole,
   against the finished script.
5. **The script:** Node.js 22 with no dependency, `npm run lint` passing with no change of
   `eslint.config.mjs`. It calls git, `gh` and the WingFoil CLI, each with an argument array and
   never through a shell. Beside the script's own process, the forge's token is in the environment
   of the processes spec-005 §4 names and of no other; the agent's credential is given to the step
   that launches the agent alone (§8).
6. **The README** states every limit spec-005 sends to it (§6 … §11), what the project supplies (the
   charter's Adoption) and "Sources and adaptations", with no WingFoil command in code (spec-002
   §2.3). This task lists each claim with the check that holds it; one that waits for the evidence's
   task or the first release's live run is named so in that list, and the README says that the
   pack's checks do not cover it yet, citing no task. The reviews read the list, and the approver at
   the approve.
7. **The tests**, red first by the tester, block by block, in files of their own:
   - a table in this task: each item of spec-005 §13's offline list, each check of §6.4 and each
     rule of §9, and the test that holds it; an item that needs the whole flow, from the comment to
     the merge, names the evidence's task instead, with the reason, and the block's review confirms
     it; what one job hands to the next is tested here, from that job's outputs or its bundle;
   - each refusal tested failing alone, with a case beside it that passes;
   - the quoting of §6.5 run through `sh` and `bash`, and `zsh` where it is installed, the run
     saying when it is not;
   - the workflow files read as data, and their steps' commands run by the tests as written there;
   - a call the fake forge lacks, or serves otherwise than GitHub, is changed here with its contract
     test first (plan-125 point 4), and stated.

   Each block's red run is recorded with its command and failing count (dl-018).
8. **The reviews** (dl-017): each block by an independent reviewer before the next block starts;
   those of (b), (c) and (d), and of (a)'s workflow files, read them as an attacker would. Then one
   review of the whole.
9. **The compositions:** the three examples and the preset validate with no warning on 0.3.0 and
   0.3.2 (`npm run validate`).
10. **What does not change:** no file under `src/`, `schema/`, `.wingfoil/` or `.github/`, nor
    `catalog.yaml`, `CATALOG.md`, `catalog-index.json`, `llms.txt`, `compat.yaml`,
    `eslint.config.mjs`, `package.json`, the lockfiles, the published packs and presets. The counts
    the existing tests take on this repository that move are measured and stated (dl-018).
11. **What stops the task** and goes to the approver when found (plan-125 point 7, dl-019): a change
    of spec-005, of the charter's rules or of `src/`; a criterion that cannot hold as written.
12. **Checks** (`kanban-delivery` › `review`, dl-039): on the frozen commit, the branch's CI
    `success` with each job's duration, none over 22 minutes (a miss goes to the approver before the
    merge); dl-039's local list from a clean working tree, each exit 0; `npm run check:packs`, `npm
    run check:pins` and `npm run check:texts -- --base origin/main` exit 0.
13. **Delivery:** the work on `task/task-136-<slug>` from `main`, in a worktree of its own; the
    hooks never bypassed; the privacy check of the branch's diff recorded; merged with `--no-ff` on
    the approver's OK; `main` pushed by the approver, its CI read in plan-125's notes; then
    `approved → done`.

## Design

<!-- Filled at the start of the work. -->

## Execution Notes
<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-29: added under plan-125 step 4; `pack` and `depends_on` filled by editing the draft
  (W-02).
- 2026-12-29: independent review (dl-017) of `ffd5bd7f`: approve after amendments; no blocker, one
  major (criterion 1 asked of the workflow files what GitHub or spec-005 do not allow: a time limit
  on a job that calls a file, one subcommand in every job, no artifact step), four medium (what
  waits for block (d); the directive's two missing rules; the README's claims and their list; the
  boundary with the evidence's task), five minor, two nits, all applied in the commit that records
  this note. A re-review of criteria 1, 2, 4 and 6 (`engine-practice` rule 6).
- 2026-12-29: re-review of `c401cbb9`: approve; no blocker, major or medium, one minor (criterion 7:
  only what needs the whole flow goes to the evidence's task), applied in the commit that records
  this note. No further re-review, by the reviewer's own word.
