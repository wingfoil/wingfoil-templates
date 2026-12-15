---
id: task-128-the-evidence-the-end-to-end-script-the-check-runs-scenario-and-the-adoption-run-plan-108-task-128
type: task
title: "The evidence: the end-to-end script, the check:runs scenario and the adoption run (plan-108 task-128)"
status: approved
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: "pack-governance-pull-request-merge"
depends_on: ["task-127-the-fake-forge-and-its-contract-test-plan-108-task-127", "task-126-the-reject-step-in-check-runs-plan-109-task-126"]
tags: ["packs","governance","forge"]
---

## Context

plan-108 (`pack-cycle › author` of `pack-governance-pull-request-merge`), points 1, 5, 7, 8, 9 and
10 and their rulings of 2026-12-12: the charter's task (4), the evidence, once task-127 and task-126
(plan-109's) are `done` (both are: task-127 merged at `e69781e9`, task-126 at `7df4c131`). A
developer change under `tests/` inside a pack task, as task-127's; no pack file changes.

What exists (`main` at `1eee5f1b`):
- **The pack** (task-125): the mains `pull-request-loop` (tasks at `in-review` or `approved`) and,
  with `software`, `pull-request-bug-loop`; their subs `pull-request-integration` and
  `pull-request-bug-integration`, each `open`, `gate`, `merge`; the bindings
  (`fragments/bindings.yaml`) running `gh pr create` and `gh pr merge {pr} --merge`; the gate script
  (`extras/scripts/pull-request-gate.mjs`), whose push check asks the forge, for each first-parent
  commit that is not a merge, `gh api repos/{owner}/{repo}/commits/<sha>/pulls --jq
  '.[].number'`; its tests (`tests/pull-request-gate.test.ts`) run with no forge on the
  `with-kanban` example and the pinned WingFoil CLI.
- **The examples** `tests/fixtures/examples/pull-request-merge/` `base-only`, `with-kanban`
  (`integration_branch: trunk`) and `with-scrum`.
- **The fake forge** (task-127): `tests/support/fake-forge.ts` and `tests/support/fake-forge/`,
  covering `gh pr create`, `pr view --json`, `pr merge --merge` (refusing `--squash` and
  `--rebase`) and the gate's API call; its store's writer lets a test stand a squash for a pull
  request whose merge commit has one parent.
- **The `reject` step** of `check:runs` (task-126, plan-109): `reject: <element>`, by the
  scenario's approver identity, with a fixed reason; a task's `in-review` rejects to
  `in-progress` (`base`'s `memory.yaml`), a bug's `in-review` and `resolved` to `in-progress`
  (`software`'s).
- **The scenarios** `check:runs` runs are every file of `tests/fixtures/runs/`, on each release the
  matrix selects (0.3.0 and 0.3.2 for this pack's range), on CI's shard 2;
  `adoption-wingfoil-dogfood.yaml` is the pattern of an adoption run prepared for a first release
  (dl-032 E3).
- **The rulings:** `done` after `merge` read as the directive's procedure shown by the script,
  spec-004 §6.4 unchanged (point 7); no run by hand, a further change under `src/` a tooling task
  of its own (point 8); the approver's dl-019 ruling of 2026-12-14 on task-127: `merge` of an
  already merged pull request warns, exits 0 and writes nothing, as `gh` 2.45 does.

The charter's criteria this task holds (plan-108 point 10): Runs [V] (with task-126), Rules the
engine does not hold [V], Adoption run [V] (prepared), Offline end-to-end [V], and Support claims
[A] at this task's review. After it, plan-108's close.

## Acceptance

1. **The offline end-to-end script**, a test file under `tests/` (its name in the Design), run by
   `npm test` on WingFoil 0.3.2 (the pinned CLI, as the gate's tests), on each variant of the pack,
   the two presets' (dl-049 Q5 (a)): the `base-only` and the `with-kanban` examples' compositions
   (`with-scrum` runs in criterion 2's scenario, not here). Each variant is a fixture project: the
   composition written and committed, the extras copied to their targets as the README's install
   steps say, an `origin` the fake forge acts on; the approver's identity as the example gives it;
   the agent's name from `agent_name`, its e-mail a `.example` address on the example's domain,
   stated in the Design. The Design fixes: each main started on the integration branch before the
   first item's branch forks from it; `open` and `gate` finalized on the item's branch, `merge`'s
   finalize and the item's `done` (`closed`) committed on the integration branch and pushed
   directly, as the directive says; the forge's commands those of the composed project's bindings,
   their tokens filled (`to` the example's `integration_branch`, `trunk` on `with-kanban`); the gate
   script run as a process, as the CI file runs it, on the pull request's event and on the push's,
   `GATE_BRANCH` the integration branch. On each variant:
   - **the gate:** for a task, the pull request's check fails before the approver's `in-review →
     approved` and before the gate's finalize, each with its stderr line, and passes after both;
   - **an item that left the `where`:** a task rejected back from `in-review` fails the gate's
     check, then passes once resubmitted, approved and its gate recorded; a task moved to `done`
     before its merge, with its approve and its gate's finalize present, fails it too (and, with
     `software`, a bug rejected from `resolved` after its gate's finalize);
   - **the merge:** the pull request merged through `forge.merge_pr`'s command; after a fetch, the
     integration branch's first parent is its old tip and its second the item's branch; the push
     check passes on that push; compared at each clone's merge commit, before any later record and
     the merge commit's own SHA aside, `memory history <id> --format json`, the item's state from
     `memory search --type <type> --format json`, and `workflow status` and `workflow next` of the
     main's instance (`--format json`) equal those of the same branch merged with `git merge
     --no-ff` in a second clone of the same `origin`;
   - **`done` after `merge`:** the item moved `approved → done` (a bug `resolved → closed`) only
     after the sub's `merge` is recorded, as the directive's procedure (ruling 7); the script shows
     the order, no check of it is added;
   - **a squash and a rebase:** `gh pr merge --squash` and `--rebase` refused by the fake forge with
     nothing written; a one-parent commit standing for a squash (written to the integration branch
     and recorded through the store's writer as the pull request's merge commit) fails the push
     check, the pull request's number on its stderr line; the direct push of the records after
     `merge` (the merge's finalize, the item's `done` or `closed`), commits no pull request holds,
     passes it, and a pull request carrying them fails the pull request's check (the directive,
     "After the merge");
   - **with `software`** (`with-kanban` only): a bug the same way, its type from the `bug-` prefix,
     its approved state `resolved`, its gate the `pull-request-bug-integration.gate` trailer; the
     `pull-request-bug-loop` main takes it.
2. **The `check:runs` scenario** `tests/fixtures/runs/pull-request-merge.yaml`, compositions
   `tests/fixtures/examples/pull-request-merge`, no overlay, run on each selected release (0.3.0 and
   0.3.2): on each example, `pull-request-loop` started once and driven for two tasks through
   `open`, `gate` and `merge` to `done`, one of them rejected from `in-review` by the `reject` step
   and resubmitted before its gate; on the examples with `software`, `pull-request-bug-loop` the
   same way for two bugs to `closed`. The fields Kanban's and Scrum's task templates require
   (`release`, `sprint`) are set by `set`; a bug goes through its gates by the approver's
   `approve`, its `closed` included. The Design probes on 0.3.0, before the scenario is written,
   the main's start with no candidate (W-22) and F-039's live take of an item that reaches review
   while the main's run is open; a result the scenario cannot follow goes to the approver
   (criterion 6). Guard tests in `tests/runs.test.ts`, as `wingfoil-dogfood.yaml`'s: the scenario's
   compositions; each example's runs; the two tasks and two bugs; the `reject` step on one of
   each; the step order in each run (the approve before the gate's `finalize`, the `merge`'s
   `finalize` before the `submit` to `done` or the approve to `closed`, `end` last); and `next`
   steps asserting WingFoil's next key where 0.3.0 and 0.3.2 agree.
3. **The adoption run, prepared** (dl-032 E3):
   `tests/fixtures/runs/adoption-pull-request-merge.yaml`, one run per `init` template (`Scrum`
   and `Kanban`) on `with-kanban`, as `adoption-wingfoil-dogfood.yaml`'s, its removal list that
   file's unless the Design finds otherwise; it covers the README's install steps that write
   `.wingfoil/` (the extras' copy is the end-to-end script's); a guard test in
   `tests/runs.test.ts`. Its result is cited at `first-release`, not by this task.
4. **Who writes what** (dl-058): the tester writes the end-to-end script and the guard tests in
   `tests/runs.test.ts`, committed red where they can be (the guards until the developer's
   scenario files exist); the developer writes the scenario files and any helper, its interface
   committed with the Design before the red tests (dl-058 Q5). The code under
   test being merged, a case of the script that passes on its first run is recorded as such with
   its command and count (dl-018), with no red claimed for it.
5. **The checks:** each red run's command and failing count recorded (dl-018); then `npm test`
   passes on Node.js 22.21.0 (CI runs it on 22.12.0 too); `npm run check:runs` passes on 0.3.0 and
   0.3.2 with the new scenarios' runs counted; `npm run lint`, `npm run check:texts -- --base
   origin/main` and `npm run check:pins` exit 0. The counts that move (the tests', `check:runs`'
   runs per release) stated in the Execution Notes, measured.
6. **What does not change:** no file under `packs/`, `src/`, `.wingfoil/`, `schema/`, `.github/`
   or `presets/`, nor `eslint.config.mjs`, `package.json` or `catalog.yaml`; the fake forge and its
   contract test unchanged but for a helper the script needs, stated in the Design and covered by
   the contract test; `tests/pull-request-gate.test.ts` unchanged but its header's line handing
   the push's non-merge commit to this task. On the branch, files under `tests/` and this task's
   file only; plan-108's notes and any `docs/owed-items.md` row on `main` after the merge.

   A criterion that cannot hold as written, or a fact of the charter, spec-004 or WingFoil the
   script or the scenario cannot follow, goes to the approver when found (dl-019), and the work on
   it waits; a change under `src/` or `packs/` found needed stops the task (plan-108 point 8). A
   README claim the evidence makes stale (the push path "the pack's checks do not yet cover") goes
   to the approver with the proposed wording; its change under `packs/` is not this task's.
7. **Checks** (`kanban-delivery` › `review`, dl-039): the build review and its amendments; the
   reviewer reads the README's support claims against the evidence and the approver rules them at
   `in-review → approved` (Support claims [A]); then, once, on the frozen commit, the branch CI
   `success`, its run id and every job's duration recorded, measured against plan-107 ruling C (22
   minutes per job, the shards' step times within 20%; a miss to the approver, with the shards'
   rebalance proposed); dl-039's local list on Node.js 22.21.0 from a clean working tree after `npm
   ci` and `npm run build`: `npm run validate:publication`, the golden tree in publication mode and
   `npm run -s wingfoil -- workflow list`, each exit 0. No clean clone (`src/matrix.ts` unchanged).
8. **Delivery:** the work on `task/task-128-<slug>` from `main`, in a worktree of its own; the
   pre-commit hook passing on every commit (dl-061), never bypassed; the privacy check of the
   branch's diff recorded (`repository-practice` rule 2), only `.example` and `.invalid` addresses;
   merged into `main` with `--no-ff` on the approver's OK; `main` pushed by the approver, its CI
   read in plan-108's notes; then `approved → done`.

## Design

On `task/task-128-evidence` from `main` at `e0aa90ce`, in a worktree of its own.

**The probes** (criterion 2), run before the scenario is written, with `npm run check:runs` on a
probe scenario kept outside the repository, on 0.3.0 and 0.3.2, each run `pass`:
- `pull-request-loop` started with no candidate on each of the three examples: `start` passes (the
  main's plan `active`), so W-22's empty start does not stop the scenario;
- on `base-only` and `with-kanban`, a task that reaches `in-review` after the main's start is taken
  live (F-039): `next` gives `pull-request-integration.open@task:<id>`;
- on `with-kanban` and `with-scrum`, two tasks driven through `open`, a `reject` from `in-review`
  and a resubmit, `gate`, `merge` and `submit` to `done`, the second taken after the first's
  `done`, then `end`; one bug through its three gates, `open`, its `approve` to `resolved`, a
  `reject` from `resolved`, resubmitted and approved, `gate`, `merge` and the `approve` to `closed`,
  then `end`. Nothing found that the scenario cannot follow: no point goes to the approver.

**The layout** (criteria 1 … 4); no stub, no helper: the end-to-end script reads the merged
gate script, the fake forge and the pinned CLI, all on `main`.
- `tests/pull-request-merge-e2e.test.ts` (the tester's): one `describe` per variant, `base-only`
  (integration branch `main`, the agent `Petrel Agent <agent@petrel-atlas.example>`) and
  `with-kanban` (`trunk`, `Kittiwake Agent <agent@kittiwake-rides.example>`, as the gate's tests);
  the approver from the example. Its fixture per variant: a bare `origin`; a working clone holding
  the composition written as `pull-request-gate.test.ts` writes it (`composeDocuments`,
  `planOutput`, `writeOutput`), the three extras copied from the pack's `extras/` to their README
  targets (`.github/workflows/pull-request-gate.yml`, `.github/pull_request_template.md`,
  `scripts/pull-request-gate.mjs`), committed on the integration branch and pushed; a
  `FakeForge` on the `origin` with the agent as `FAKE_FORGE_AUTHOR`; a second clone for the local
  `--no-ff` comparison. The forge's commands read from the composed
  `.wingfoil/workflows/bindings.yaml` (`forge.open_pr`'s and `forge.merge_pr`'s `run`), `{to}`
  from the composed `pull-request-integration.yaml`'s `open` action, `{from}` the item's branch,
  `{title}` the item's id and title, `{pr}` the number `create` printed; run with the fake's
  `env()`. The gate script run with the pinned CLI as `GATE_WINGFOIL_CLI`, `GATE_BRANCH` the
  integration branch, on the pull request's event (`GATE_TITLE`, `GATE_BODY` the template, the
  item's branch checked out) and on the push's (`GATE_BEFORE` and `GATE_AFTER` the integration
  branch's tips before and after, after a fetch).
- The flow per item, each main started once on the integration branch and pushed before any
  item's branch forks: the item added and driven to `in-review` on its branch; pushed; `open` run
  and finalized; the gate's check (fails: not approved, no finalize); the approver's approve; the
  check again (fails: no finalize); `gate` finalized and pushed; the check passes; `merge` run;
  fetch; the push check; the comparison with the second clone (criterion 1's commands, at the
  merge commit); then on the integration branch `merge`'s finalize and the item's `done`
  (`closed`), pushed directly, and the push check on that push passes.
- The refusals: a second task rejected from `in-review`, the check failing, then resubmitted,
  approved, its gate finalized and the check passing; a task moved to `done` on its branch before
  its merge, the check failing with the approve and the finalize present; with `software`, a bug
  rejected from `resolved` after its gate's finalize, the check failing; `--squash` and
  `--rebase` refused with nothing written; a one-parent commit pushed to the integration branch
  and stored through `writePull` as a pull request's merge commit, the push check failing with
  that number; a pull request whose branch carries `merge`'s finalize and the item's `done`,
  the check failing.
- `tests/fixtures/runs/pull-request-merge.yaml` (the developer's): five runs per release, each
  one main with the probes' steps: `tasks-base-only`, `tasks-with-kanban` (`release: "n/a — …"`
  set), `tasks-with-scrum` (`sprint: "n/a — …"` set), each `pull-request-loop` with two tasks, one
  rejected from `in-review`; `bugs-with-kanban` and `bugs-with-scrum`, `pull-request-bug-loop`
  with two bugs, one rejected from `resolved`; `next` steps on the open of each item; `end` last.
- `tests/fixtures/runs/adoption-pull-request-merge.yaml` (the developer's): `Scrum` and `Kanban`
  on `with-kanban`, the removal list `adoption-wingfoil-dogfood.yaml`'s with what the run shows,
  stated in the Execution Notes.
- `tests/runs.test.ts` (the tester's): the two scenarios' guards, criterion 2's and 3's.
- `tests/pull-request-gate.test.ts`: its header's line on the push's non-merge commit points to
  this task's script (the developer's, a comment only).

**What moves:** `npm test`'s count; `check:runs` by 5 runs per release for the scenario and 2 for
the adoption, on shard 2, measured at the build against plan-107 ruling C. WIP: no task
`in-progress` or `in-review` before this one's start.

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-15: body review of `b17c8d66` by an independent subagent (dl-017): approve after
  amendments; 1 blocker, 3 major, 3 medium, 7 minor, 3 nit, all applied. The blocker: a direct
  push no pull request holds passes the push check (the gate script, spec-004 §6.4), and the
  records after `merge` need it; the criterion now says so. The majors: WingFoil 0.3.2 has no
  `memory show` and a sub no instance of its own (the comparison now `memory history`, `memory
  search`, `workflow status` and `next` of the main); a README claim made stale goes to the
  approver, its change not this task's; who writes what and what "red" means with the code under
  test merged (criterion 4). The others: the comparison point, an item leaving the `where` after
  its approve, the guard tests' step order, the 0.3.0 probe of the main's start, the templates'
  required fields and the bug's gates, the end-to-end's branches and bindings, the agent's
  e-mail, the adoption run's scope, the files on `main` after the merge, the [A] read's roles,
  `with-scrum` left to the scenario, point 8 and the bug's reject targets in Context. The
  amendments change criteria, so a re-review follows (`engine-practice` rule 6).
- 2026-12-15: re-review of `62dbdcbc` by the same subagent: approve; the 17 findings resolved;
  criterion 4's split agrees with dl-058; a task moved to `done` before its merge is reachable on
  0.3.2 and refused by the gate script today. One minor (a helper's interface committed with the
  Design, dl-058 Q5) and one nit (criterion 6's escalation in a paragraph of its own), both
  applied; neither changes a decision or a test.
- 2026-12-15, the tester's runs (dl-018, dl-058 T3), Node.js 22.21.0, after `npm run -s build`:
  - `node --test dist/tests/pull-request-merge-e2e.test.js` at `ef6d5265`: 37 tests, 37 pass, 0
    fail (16 cases on `base-only`, 21 on `with-kanban`, 5 of them the bug's), 284 s. The code under
    test being merged, the script passes on its first run (criterion 4): no red is claimed. Its
    commit `test(pull-request-merge): the offline end-to-end script (task-128)`.
  - `node --test dist/tests/runs.test.js` at `ac5a56b7`: 117 tests, 93 pass, 24 fail; the 24 are
    the new guards of criteria 2 (23) and 3 (1), each failing on ENOENT for
    `tests/fixtures/runs/pull-request-merge.yaml` or `adoption-pull-request-merge.yaml`, the
    developer's files. Its commit `test(runs): the pull-request-merge scenarios' guards red
    (task-128)`.
  - The guards read the adoption's removal list as at least `adoption-wingfoil-dogfood.yaml`'s,
    the Design leaving its additions to the run; the scenario's runs as a single `main` or a
    `chain`, the items' states traced through `base`'s and `software`'s `memory.yaml`.
  - No discrepancy found between the Acceptance and the merged gate script, fake forge, pack or
    WingFoil 0.3.2. The script's 284 s weigh on its CI shard (plan-107 ruling C).
- 2026-12-15, the build (the developer, dl-058), Node.js 22.21.0, after `npm run -s build`:
  - Commits: `03b1312a` `test(runs): the pull-request-merge scenario and its adoption run
    (task-128)`; `3f5a471c` `test(pull-request-merge): the gate tests' header (task-128)` (a
    comment only: the push's non-merge commit points to `tests/pull-request-merge-e2e.test.ts`).
  - `tests/fixtures/runs/pull-request-merge.yaml`: the Design's five runs, each one main; in
    each the first item rejected between its open and its gate (a task from `in-review`, a bug
    from `resolved`), both items' `open` preceded by a `next`; `release` and `sprint` set before
    the first submit on `with-kanban` and `with-scrum`; nothing set on `base-only`.
  - `tests/fixtures/runs/adoption-pull-request-merge.yaml`: `Scrum` and `Kanban` on
    `with-kanban`, the removal list `adoption-wingfoil-dogfood.yaml`'s unchanged: both runs pass
    with it on 0.3.0 and 0.3.2, so the run shows nothing to add.
  - `node --test dist/tests/runs.test.js`: 117 tests, 117 pass, 0 fail (the tester's 24 guards
    green, none changed).
  - `npm run -s check:runs -- tests/fixtures/runs/pull-request-merge.yaml
    tests/fixtures/runs/adoption-pull-request-merge.yaml`: 14 runs, 0 failed (7 per release:
    5 scenario, 2 adoption), 214 s.
  - `npm run -s check:runs` (every scenario): 112 runs, 0 failed, 56 per release on 0.3.0 and
    0.3.2, 986 s; before the build 98 runs, 49 per release: +7 per release, +14 in all.
  - `npm test`: 2022 tests, 2022 pass, 0 fail, 330 suites, 895 s; the developer's commits add no
    test (the count moved by the tester's 37 end-to-end cases and 24 guards, recorded above).
  - `npm run -s lint` and `npm run -s check:pins`: exit 0.
- 2026-12-15: build review of `557dabf0` by an independent subagent (dl-017): approve after
  amendments; no blocker or major, 2 medium, 3 minor, 3 nit. A mutation of the gate script (its
  "at <state>, not at <approved>" check and `checkCommit`'s failure disabled) failed exactly the
  three e2e cases that cover them on `base-only`; restored. Medium 1: this note adds
  `npm run -s check:texts -- --base origin/main`, exit 0 at `557dabf0`; the privacy check and the
  CI's timings come with dl-039's checks. Medium 2: the shard load, measured on the branch CI
  49519241376 at `557dabf0` (`success`): `validate (22.21.0, 1)` 13 min 8 s, `validate (22.12.0,
  2)` 12 min 50 s, `validate (22.21.0, 2)` 12 min 44 s, `validate (22.12.0, 1)` 10 min 52 s; the
  shards' step times 1396 s and 1497 s, 6.7% apart; within plan-107 ruling C, so the script is not
  split. The tester's `e09bc3e9` applies the three minor (the adoption guard an exact match of
  `adoption-wingfoil-dogfood.yaml`'s list; the bug at `resolved` at the merge and the histories
  non-empty in both comparisons; each variant's fixture built in `before`) and two nits (a comment
  on the records' branch checked with the pull request's event; a blank line); `runs.test.js`
  117/117, `pull-request-merge-e2e.test.js` 37/37, lint exit 0. The third nit ("the probes'
  chains": each run is one main) amended in the Design and the build note. The README's claims
  (criterion 7, [A]): two stale, "When to use it" and install step 6 saying the push's forge path
  is one "the pack's checks do not yet cover", proposed "a path the pack's checks cover offline,
  against a fake forge, not yet against GitHub", to the approver; the with-kanban example's bug
  "beside a task in review" not shown by the evidence (the bug runs after the tasks), to the
  approver as an illustration or a rewording. The amendments change tests, so a re-review follows
  (`engine-practice` rule 6).
- 2026-12-15: re-review of `bec675dd` (the tester's `e09bc3e9` and the note `bec675dd`) by the
  same subagent: approve; the 8 findings resolved, none new. A mutation of the adoption guard (a
  directive added to a run's removal list) failed it with "removal list, exactly"; restored.
  `runs.test.js` 117/117, `pull-request-merge-e2e.test.js` 37/37 (242 s), lint exit 0. The code
  is frozen at `bec675dd`.
- 2026-12-15: dl-039's checks on the frozen commit `bec675dd` (criterion 7). The branch CI
  49522724114 `success`: `validate (22.21.0, 2)` 13 min 41 s, `validate (22.12.0, 2)` 12 min 55
  s, `validate (22.12.0, 1)` 11 min 50 s, `validate (22.21.0, 1)` 9 min 57 s, every job under 22
  minutes; the shards' step times (less set-up, checkout, Node.js, cache, install, build and post
  steps) summed over both versions, shard 1 1268 s and shard 2 1559 s, 18.7% of the larger,
  within plan-107 ruling C's 20% (the earlier run at `557dabf0` measured 6.7%: the e2e file's
  time varies between runs). From a clean worktree at `bec675dd` on Node.js 22.21.0 after `npm
  ci` and `npm run build`: `validate:publication` (42 runs, 0 failed, `tolerance applied: none`),
  the golden tree in publication mode (26 runs, 0 failed) and `workflow list` exit 0. No clean
  clone (`src/matrix.ts` unchanged). Scope (criterion 6): the branch's diff from `e0aa90ce`
  touches `tests/pull-request-merge-e2e.test.ts`, `tests/runs.test.ts`,
  `tests/pull-request-gate.test.ts` (its header comment), the two scenario files under
  `tests/fixtures/runs/` and this file; nothing under `packs/`, `src/`, `.wingfoil/`, `schema/`,
  `.github/` or `presets/`, nor `eslint.config.mjs`, `package.json` or `catalog.yaml`; the fake
  forge unchanged. The privacy check of the branch's diff (`repository-practice` rule 2,
  criterion 8): no local path, no session or personal text, no secret, no URL, only the addresses
  `agent@kittiwake-rides.example`, `agent@petrel-atlas.example` and `agent@runs.invalid`. This
  note is a documentation-only commit after the checks: no new run.
- 2026-12-15: the delivery: `in-review → approved` by the approver (`d75147eb`), with the ruling
  on the README's claims as recommended (the push's forge path "not yet covered", in "When to use
  it" and install step 6, becomes an owed row at plan-108's close, reworded at `first-release`;
  the with-kanban example's bug "beside a task in review" accepted as an illustration); merged
  `--no-ff` on the approver's OK at `12a9a397` (no conflict; on Node.js 22.21.0 `npm test` 2022
  tests, 2022 pass, 0 fail, and build, lint, `check:composition`, `check:texts` and `workflow
  list` exit 0); `main` pushed by the approver; its CI 49551638292 `success` (`validate (22.12.0,
  2)` 13 min 17 s, `validate (22.21.0, 1)` 12 min 54 s, `validate (22.21.0, 2)` 12 min 42 s,
  `validate (22.12.0, 1)` 9 min 55 s; shards 12.7% apart), Pages 49551638492 `success`. The
  delivery criterion holds: `approved → done`.
