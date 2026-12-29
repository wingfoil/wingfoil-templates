---
id: task-136-the-governance-pull-request-conversation-pack-its-script-workflow-files-examples-and-preset-plan-125
type: task
title: "The governance/pull-request-conversation pack: its script, workflow files, examples and preset (plan-125)"
status: draft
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

What exists (`main` at `7d39213a`):
- **The merge pack** `governance/pull-request-merge` 2.0.0, the model: its extras, the gate's script
  (Node.js, no dependency), its CI file, README, examples, presets and tests.
- **The stand-ins** (task-135): the fake forge with comments, reviews, threads, labels, comparisons
  and events; the remote that asks for a credential; the fake agent, with one misbehaviour at a
  time.
- **No file of this pack**, and no `schema/` change needed (spec-005 §1).

## Acceptance

1. **The structure** (block (a); spec-005 §3, the charter's Compatibility, Directive and Fragments):
   - `packs/governance/pull-request-conversation/pack.yaml`: format 3, `version: 1.0.0`, `requires:
     [base@^2, governance/pull-request-merge@^2]`, `requires_capabilities: [workflow-engine]`, no
     parameter, no conditional entry; the fragments `dna` (`paths.runs`) and `roles` (`global`), the
     directive `pull-request-conversation` (`Precedence: governance`) and the five extras of
     spec-005 §3;
   - the directive says all the charter's Directive paragraph lists, and names what needs `software`
     as such;
   - the three workflow files as spec-005 §3 and §4 say: events, `permissions`, environments, the
     group and its queue, the attempt, the secrets passed by name, no cache, `persist-credentials:
     false`, the full history, a `timeout-minutes` on each job. They hold no logic: beside the
     set-up steps and those marked for the project, each job runs one subcommand of the script with
     its values in `env:`. Each action is pinned by commit SHA with its version in a comment, those
     the merge gate's file uses at the same version;
   - the trust file, for the project to fill, valid and with no real account;
   - the script as a skeleton whose four subcommands refuse, exit 1;
   - `README.md` (spec-002 §2, spec-004 §4) and `CHANGELOG.md`; the examples `base-only`,
     `with-kanban` and `with-scrum` under `tests/fixtures/examples/pull-request-conversation/`; the
     preset `kanban-pull-request-conversation` as plan-125 point 3 gives it.
2. **Hearing and recording** (block (b); spec-005 §3.3, §4 … §7): `filter` and `receive`, with the
   trust file, the checks of §6.4 in their order, the ledger written as git objects and its push
   retried, the marks, the fixed replies, the commands and their quoting. Left to block (d), and
   refused by name until then: `/wf status`, `/wf next` and the merge gate's completion.
3. **The run and the push check** (block (c); spec-005 §8, §9): `run` and `publish`, with the
   bundle, its two clones, the fourteen rules, the reject command posted whatever the run's outcome,
   and the agent's text posted as plain text.
4. **The projection** (block (d); spec-005 §10): the comment and the `wf:` labels, `/wf status`,
   `/wf next` and the merge gate's completion. Then the README is read again, whole, against the
   finished script.
5. **The script:** Node.js 22 with no dependency, `npm run lint` passing with no change of
   `eslint.config.mjs`. It calls git, `gh` and the WingFoil CLI, each with an argument array and
   never through a shell. The forge's token is in the environment of the processes spec-005 §4
   names and of no other.
6. **The README** states every limit spec-005 sends to it (§6 … §11), what the project supplies (the
   charter's Adoption) and "Sources and adaptations"; each claim is held by a check of this task, or
   named as waiting for the evidence's task or the first release's live run.
7. **The tests**, red first by the tester, block by block, in files of their own:
   - a table in this task: each item of spec-005 §13's offline list, each check of §6.4 and each
     rule of §9, and the test that holds it; an item that needs the whole flow names the evidence's
     task instead;
   - each refusal tested failing alone, with a case beside it that passes;
   - the quoting of §6.5 run through `sh` and `bash`, and `zsh` where it is installed;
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
    `catalog.yaml`, `compat.yaml`, `eslint.config.mjs`, `package.json`, the lockfiles, the published
    packs and presets. The counts the existing tests take on this repository that move are measured
    and stated (dl-018).
11. **What stops the task** and goes to the approver when found (plan-125 point 7, dl-019): a change
    of spec-005, of the charter's rules or of `src/`; a criterion that cannot hold as written.
12. **Checks** (`kanban-delivery` › `review`, dl-039): on the frozen commit, the branch's CI
    `success` with each job's duration, none over 22 minutes (a miss goes to the approver before the
    merge); dl-039's local list from a clean working tree, each exit 0; `npm run check:packs`, `npm
    run check:pins` and `npm run check:texts -- --base origin/main` exit 0.
13. **Delivery:** the work on `task/task-136-<slug>` from `main`, in a worktree of its
    own; the hooks never bypassed; the privacy check of the branch's diff recorded; merged with
    `--no-ff` on the approver's OK; `main` pushed by the approver, its CI read in plan-125's notes;
    then `approved → done`.

## Design

<!-- Filled at the start of the work. -->

## Execution Notes
<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-29: added under plan-125 step 4; `pack` and `depends_on` filled by editing the draft
  (W-02).
