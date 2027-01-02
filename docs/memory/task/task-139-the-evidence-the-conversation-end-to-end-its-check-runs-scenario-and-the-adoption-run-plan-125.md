---
id: task-139-the-evidence-the-conversation-end-to-end-its-check-runs-scenario-and-the-adoption-run-plan-125
type: task
title: "The evidence: the conversation end to end, its check:runs scenario and the adoption run (plan-125)"
status: in-progress
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: "pack-governance-pull-request-conversation"
depends_on: ["task-136-the-governance-pull-request-conversation-pack-its-script-workflow-files-examples-and-preset-plan-125"]
tags: ["packs","governance","forge"]
---

## Context

plan-125 (`pack-cycle` › `author` of `pack-governance-pull-request-conversation`), points 5, 6 and 7
and their rulings of 2026-12-28: the last of its three tasks, the evidence, once task-136 is `done`.
A change under `tests/` inside a pack task, as task-128's for the merge pack; no pack file changes.

What exists on `main`:
- **The pack** (task-136, merged at `a62426b3`): the script's four subcommands (`filter`, `receive`,
  `run`, `publish`), the first workflow, the listener and the file it calls, the trust file, the
  directive, the preset, and its tests, `tests/pull-request-conversation-*.test.ts`, each on one
  subcommand or one part of it.
- **The examples** `tests/fixtures/examples/pull-request-conversation/`: `base-only`, `with-kanban`
  and `with-scrum`.
- **The fake forge** with conversations, **the fake remote** that asks for a credential and **the
  fake agent** (task-135), with the helpers task-136 added under `tests/support/`.
- **The merge pack's evidence** (task-128): `tests/pull-request-merge-e2e.test.ts`, whose fixture,
  commands and comparison with a local merge this task follows; the scenarios
  `tests/fixtures/runs/pull-request-merge.yaml` and `adoption-pull-request-merge.yaml`.
- **The CI in three shards** (task-138): a test file not in `src/test-weights.ts` runs at the
  default weight.

**Left by task-136 to this one** (its two tables): one conversation from the comment to the merge;
the pack's checks that "do not cover the merge"; the README's steps 2, 10 and 11 (the composed files
copied, the files on both branches, the version recorded); to approve: park, wait, take in, approve,
push; an approve merged by hand with the listener's commits; a ledger's line committed after the
approve, which the merge gate refuses.

**Not in this task:** the live run, which alone shows GitHub's environments, its queue and a
conversation on GitHub, and the catalog's entries: both `first-release`'s (plan-125 point 7).

## Acceptance

1. **The end-to-end script**, one test file per variant under `tests/` (the names in the Design),
   run by `npm test` with no network on the pinned WingFoil 0.3.2, on `base-only` and `with-kanban`.
   Each variant is a fixture project with the merge pack's and this pack's files at the targets
   their READMEs give, on the example's integration branch (`main`, or `trunk` on `with-kanban`)
   and, on `with-kanban`, on the default branch `main` too. The jobs are run by the commands read
   from the workflow files, in the order and with the environment those files give, each secret only
   in the job that holds it. The approver is the fixture's identity. On each variant:
   - **one conversation, from the comment to the merge,** for a task, and with `software` for a bug:
     the item's pull request open; a member's mention heard, recorded in the ledger and pushed
     before the run; the agent's commit checked and pushed, its answer posted; the item reviewed,
     approved, its gate recorded, merged and moved to `done` (`closed`); the projection one comment,
     updated at each event the listener answers and at the merge gate's completion after the
     approve, and left as it is after the merge;
   - **two comments in sequence:** both in the ledger, one run each, neither lost;
   - **a reject and its return:** a review that requests changes at `in-review` answered with the
     reject command; the command run as the approver runs it; the item back at `in-progress`, the
     next mention answered by the role of that state, its change of the work pushed, then the item
     resubmitted;
   - **a run refused by the push check:** nothing of it on the branch, its comment still in the
     ledger, the refusal said on the pull request, and the next comment handled;
   - **the pause:** `/wf park`, a mention that launches nothing and is not recorded, `/wf resume`, a
     mention heard again; then `/wf park` once more and the approve made as the README's "To
     approve" says; a `/wf resume` after the approve gets its fixed reply and writes nothing;
   - **the merge gate:** it fails before the approve and passes after it and the gate's finalize; it
     fails on a ledger's line and on a run log committed after the approve; it fails on an approve
     merged by hand with the listener's commits, and passes once the approve is given again on the
     new head and its gate recorded;
   - **the merge:** the merge gate passes on its push; at the merge commit, its own SHA aside and
     before any later record, `memory history`, the item's state, `workflow status` and `workflow
     next` equal those of the same branch merged with `git merge --no-ff` in a second clone; `gh pr
     merge --squash` is refused, and a one-parent commit in its place fails the gate.

   What a test of task-136 already holds in full is not repeated: the script shows the parts
   together. One file per variant, so that the CI can deal them to two shards: both run at the
   default weight, and `check:runs`, which grows too, is on shard 3. The Design gives the estimated
   seconds of each file and of the new runs, and the shard each file falls on; the build review
   reads the measured ones.
2. **The script on 0.3.0 and 0.3.1** (plan-125 point 5, dl-037 E2), run once by hand on each on the
   frozen build, the commands and results in the Execution Notes. The script takes the CLI's path
   from an environment variable of the tests, the pinned one when it is not set; each release is
   installed outside the repository. A difference goes to the approver.
3. **The `check:runs` scenario** `tests/fixtures/runs/pull-request-conversation.yaml`, on the three
   examples, on 0.3.0 and 0.3.2: the merge pack's mains driven with this pack composed, five runs of
   one item each: a task to `done` on each example, a bug to `closed` on those with `software`; each
   item rejected once before its gate, resubmitted and approved. The pack ships no workflow of its
   own: the cases `pull-request-merge.yaml` already holds are not repeated beyond these. Its guards
   in `tests/runs.test.ts`, as that scenario's.
4. **The adoption run, prepared** (dl-032 E3):
   `tests/fixtures/runs/adoption-pull-request-conversation.yaml`, once per `init` template (`Scrum`
   and `Kanban`) on `with-kanban`, its removal list that of `adoption-pull-request-merge.yaml`
   unless the Design finds otherwise; a guard in `tests/runs.test.ts`. `first-release` cites its
   result.
5. **The claims** (Support claims [A]): the rows of task-136's two tables that name this task are
   listed here, each with the case that holds it or, for what only GitHub can show, `first-release`.
   README step 2 is the adoption run's; step 10 is the end-to-end script's, whose fixture has the
   files on both branches; step 11 is an instruction to the reader, which no check holds. Listed
   too, the agent's process without the forge's token (plan-125 point 9), with the tests of task-136
   that hold it. The README's claims are read against them at the build review, and the approver
   rules them at `in-review → approved`. A claim the evidence makes stale goes to the approver with
   the wording proposed; its change under `packs/` is not this task's. Known already: "These checks
   do not yet cover a whole conversation up to the merge". What is left to change gets its row in
   `docs/owed-items.md`, on `main` after the merge, its trigger `first-release`.
6. **Who writes what** (dl-058, dl-018): the tester writes the end-to-end script and the guards; the
   developer the scenarios and any helper, whose interface is committed with the Design. The code
   under test is merged already: a case that passes at its first run is recorded as such, with no
   red claimed for it; a guard is red until its scenario exists.
7. **What does not change:** no file under `packs/`, `presets/`, `src/`, `schema/`, `.wingfoil/` or
   `.github/`, nor `catalog.yaml`, `eslint.config.mjs`, `package.json` or a lockfile; no existing
   test loses a case. On the branch, files under `tests/` and this element only. The list of weights
   is refreshed only by the plan that answers a miss (plan-128 point 1).
8. **What stops the task** and goes to the approver when found (plan-125 point 7, dl-019): a defect
   of the pack, of the merge pack or of WingFoil that the evidence shows; a change needed in
   spec-005, in the charter's rules, under `packs/` or under `src/`; a criterion that cannot hold as
   written. A README claim made stale does not stop it: criterion 5 says what is done.
9. **Checks** (`kanban-delivery` › `review`, dl-039), after the build review, on the frozen commit:
   the branch's CI `success`, every job's duration recorded, none over 22 minutes (a miss goes to
   the approver before the merge), each built test file run once on each Node.js version and the
   counts stated; on Node.js 22.21.0 after `npm ci` and `npm run build`, one after the other, `npm
   run validate:publication`, the golden tree in publication mode and `npm run -s wingfoil --
   workflow list`; `npm run check:runs`, with the new runs counted; `npm run lint`, `npm run
   check:packs`, `npm run check:pins` and `npm run check:texts -- --base origin/main`: each exit 0.
10. **Delivery:** the work on `task/task-139-<slug>` from `main`, in a worktree of its own; the
    hooks never bypassed; the privacy check of the branch's diff recorded, only addresses on
    `.example`, `.invalid` and `example.com` (WingFoil refuses an agent's on `.example`); merged
    with `--no-ff` on the approver's OK; `main` pushed by the approver, its CI read in plan-125's
    notes; then `approved → done`, and plan-125's close.

## Design

On `task/task-139-conversation-evidence`, from `main` at `ec4b6cf1`, in a worktree of its own. The
helper below is committed with this section: it is the interface the tester writes against.

**D1, the probes**, before this section, their files outside the repository:
- the scenario and the adoption run of criteria 3 and 4, as D5 gives them, with `npm run
  check:runs`: five runs and two adoptions, each `pass` on 0.3.0 and on 0.3.2. At the first try, the
  two files side by side on one empty cache, two installs of 0.3.0 failed (exit 2, `base-only` and
  the adoption); each run again alone passed, and then each file whole, ten runs and four, 0 failed.
  The removal list is `adoption-pull-request-merge.yaml`'s, unchanged;
- the whole flow of criterion 1, driven by a script through the helper on both variants, on 0.3.2:
  every bullet came out as the criterion says. Nothing found for the approver. On 0.3.0 and 0.3.1:
  the same flow, with the same outcome at each step (ids, commits and times aside).

**D2, the layout:**

| File | Whose | What |
|---|---|---|
| `tests/support/conversation-e2e.ts` | the developer's | the helper (D3) |
| `tests/support/conversation-project.ts` | the developer's | `wrapper` and `callsIn` exported, nothing else |
| `tests/support/conversation-e2e-cases.ts` | the tester's | the cases, `cases(example)`, which the two files below call |
| `tests/pull-request-conversation-e2e-base-only.test.ts` | the tester's | the variant `base-only` |
| `tests/pull-request-conversation-e2e-with-kanban.test.ts` | the tester's | the variant `with-kanban` |
| `tests/runs.test.ts` | the tester's | the two scenarios' guards |
| `tests/fixtures/runs/pull-request-conversation.yaml` | the developer's | criterion 3 |
| `tests/fixtures/runs/adoption-pull-request-conversation.yaml` | the developer's | criterion 4 |

**D3, the helper.** `Project.make(example)` gives a whole project, `dispose()` removes it:
- **its content:** the example composed; the eight extras of the two packs at their READMEs'
  targets, with the edits those steps ask (the branch filters, `GATE_BRANCH`, the listener's three
  values, the trust file's two members); in `dna.yaml` a second member, and the agent's email and
  the fake agent's adapter. Committed on the integration branch and, on `with-kanban`, on `main`
  too, which is the forge's default branch and whose trust file stays as shipped, naming nobody;
  then each main started once on the integration branch;
- **its people:** the approver (`lead`) and a member (`dev`), each with a clone (`leads`, `devs`),
  and a third clone, `local`, for the merge made by hand. A `Clone` has `git`, `wingfoil`, `commit`,
  `push`, `take` (the branch as the forge has it, what the clone had of it dropped), `attempt` for
  what may refuse, and `shell`, which runs a command a comment gives as its reader runs it;
- **an item:** `item(kind, title, state)`, added and moved by WingFoil's own commands, each approve
  in the approver's clone; `open`, `finalize`, `approve`; `bound`, a command of the composed
  bindings, `--merge` replaced for a squash;
- **the gate:** `gateOnPull`, `gateOnPush`: the step of the copied file, in a checkout of its own,
  with the environment that file gives;
- **the listener:** `onComment`, `onReview`, `onGate`. Each reads the files as they are on the
  default branch and runs `filter`, `receive`, `run` and `publish`, each on checkouts, a home and a
  temporary folder of its own, with one run id. A job starts when its own `if` holds and, without
  `always()`, when each job of its `needs` succeeded; it reads the results and outputs of those jobs
  alone; an output counts only from the step it names; a secret has its value only when `handle`
  passes it on and the job names its environment; `run` with no bundle has failed. An expression or
  a condition the helper does not know fails the test. What comes back is each job's exit code,
  text, outputs and calls (`git`, `wingfoil` and `gh`, each with its environment); a job that did
  not start is absent. Events are given one at a time, as the queue gives them;
- **what it does not read,** so that a fault there passes here: the triggers and branch filters, the
  group and its queue, the checkouts' `ref` and options, the artifact's path, the permissions, and
  the first workflow's run name, which `events.mjs` writes.
  `tests/pull-request-conversation-pack.test.ts` and `tests/pull-request-merge-pack.test.ts` hold
  them as data;
- **what it does not run:** the steps that install Node.js, WingFoil and the agent (the marked step
  stays as shipped), and the artifact's two steps. Only GitHub has them;
- `E2E_WINGFOIL_CLI`, the path of a release's `dist/cli.js`, replaces the pinned one everywhere: the
  people's, the jobs', the gate's and the fake agent's (criterion 2).

**D4, the cases.** Each file makes its projects in parallel, one for each flow, three at most at a
time; the steps of a flow are in order, and each `it` reads what they left.

| Flow | Variant | What it holds of criterion 1 |
|---|---|---|
| a task's conversation | both | two members' comments written together, then handled one after the other; a review that requests changes, its reject command run in the approver's clone, the mention at `in-progress` and its change of the work, a run refused (a protected file touched) and the next comment handled, the task resubmitted; the pause, a mention not heard, the resume, a mention heard, the pause again and, after its reply, the projection that shows the pull request parked and no run under way; only then the branch taken, the approve and its push; the gate before it, after it and after the finalize; the projection after each; `/wf resume` after the approve; a squash refused, the merge, its push's gate, the readings against `local`'s, `done`, and a comment and the gate's end after the merge, which change nothing |
| a bug's conversation | `with-kanban` | one mention at `in-review`, in the ledger of the commit `receive` pushed, its answer; the pause; the approver's approval on the forge, answered with the approve command, which the approver's clone runs as given; the gate and its end, the merge, the readings, `closed`; the projection one comment, updated at each event and left after the merge |
| the gate's refusals | both | an approve whose push is refused, merged by hand with the listener's commits: the gate fails; the branch taken back to the listener's head, approved and recorded again: it passes; a ledger's line, then a run log, committed after the approve: it fails on each, naming the file; a one-parent commit in the merge's place fails the gate of its push |

Criterion 1 asks a bug for its first bullet alone, "for a task, and with `software` for a bug"; the
others are each variant's, and the task's flow holds them. So the bug's flow is the shorter one.

Of the secrets, one case, on the flow's first two comments: of `run`'s programs, `wingfoil agent
execute` and what it starts have the credential, the script's own `git` and `wingfoil dna` do not,
and none has the forge's token; `filter`'s have neither. The agent itself is not among a job's
calls, which log `git`, `wingfoil` and `gh`: the case reads what it saw from the file `report`
names. `seek` (`FakeAgentOptions`) looks for one value, so the first comment's agent seeks the
credential and finds it in its environment, and the second's seeks the forge's token and finds it
nowhere. A commit the listener pushed is read in the origin, or after a fetch.

**D5, the scenarios.** `pull-request-conversation.yaml`: `tasks-base-only`, `tasks-with-kanban`,
`tasks-with-scrum`, `bugs-with-kanban`, `bugs-with-scrum`, each that of `pull-request-merge.yaml`
with its first item alone, on this pack's examples. `adoption-pull-request-conversation.yaml`: as
`adoption-pull-request-merge.yaml`, on this pack's `with-kanban`. The guards of `tests/runs.test.ts`
hold for both scenarios: those of the merge pack's become a function of the file, the examples and
the number of items, with no case of its own lost; red until the two files exist.

**D6, the cost**, measured on the probe, which did more than D4 asks: on this machine, two to four
processes at once, 123 … 139 s for `base-only` and 213 … 247 s for `with-kanban`, one event of the
listener that launches the agent taking 7 … 8 s. Without the steps D4 leaves out (the bug's whole
second conversation, mostly): about 105 s and 130 s of work, less on the clock since the flows are
parallel. `check:runs` grows by 87 s alone on this machine (80 s the scenario's ten runs, 6 s the
adoption's four), over the body review's estimate of 20 … 40 s; on the CI, where 112 runs took about
270 s, about 35 s. Shard 3's jobs took 13 min 58 s and 14 min 21 s on run 53265930943: 16 … 18 min
expected, 21 … 23 on a runner 1.3 times slower. The longest, shard 2's, gains neither file. The
branch's CI decides, against the 22 minutes. The two files are dealt at the default weight:
`base-only` to shard 3, `with-kanban`, the longer one, to shard 1.

**D7, the claims** (criterion 5). The rows of task-136's tables that name this task:

| Claim | Held by |
|---|---|
| one conversation from the comment to the merge (spec-005 §13) | D4, a task's and a bug's conversation; on GitHub: `first-release` |
| the pack's checks do not cover the merge (README, "When to use it") | made stale by this task, in part: GitHub itself stays uncovered. The wording goes to the approver at the build review |
| README 2, the composed files copied | the adoption run (D5) |
| README 10, the files on both branches | the fixture of `with-kanban`: the listener's files are read from `main`, the trust file from `trunk` |
| README 11, the version recorded | an instruction to the reader: no check |
| to approve: park, wait, take in, approve, push | D4, a task's conversation |
| an approve merged by hand with the listener's commits | D4, the gate's refusals |
| the merge gate fails on a ledger's line after the approve | D4, the gate's refusals |
| the agent's process has no token of the forge's (plan-125 point 9) | task-136's `tests/pull-request-conversation-run.test.ts`, "run: what each process is given (§4, D4)"; the whole chain: D4's case on the secrets |

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->

- 2027-01-02: independent review of this body (dl-017) at `a8ed14ef`: approve after amendments; no
  blocker, three major (`/wf resume` after the approve, the projection after the merge, the
  addresses: criteria that could not hold as written), five medium, five minor and one nit, all
  applied in the commit that records this note. Its estimate of the cost: 120 … 200 s of tests per
  variant, 20 … 40 s of `check:runs`; shard 3's slowest job from 14 min 21 s to about 16 … 18 min,
  21 … 23 min on a runner 1.3 times slower. A short re-review of criteria 1, 2, 3, 5 and 10
  (`engine-practice` rule 6).
- 2027-01-02: re-review at `c5809f1c`: approve; one minor (criteria 5 and 8 disagreed on a README
  claim made stale), applied in the commit that records this note. No further re-review, by the
  reviewer's own word.
- 2027-01-02: independent review of the Design and its helper at `1b84bb3c`: approve after
  amendments; no blocker, no major, four medium (the helper passed workflow files GitHub would stop;
  the bug's flow without the approval on the forge; the wait before the approve not written; how the
  agent itself is observed), nine minor, five nits, all applied in the commit that records this note
  but for one nit (a program's path holding a quote is not escaped). The review's eight changes of
  the workflow files, run again: six are now caught, the two left, a checkout's `ref` and the
  artifact's path, are among what D3 says it does not read.
- 2027-01-02: re-review at `ceda38d6`: approve once D4's sentence on the secrets is corrected (only
  the agent's launch has the credential); two nits. The sentence and one nit (`starts` reads the
  condition first) applied in the commit that records this note; the other asked for the saved
  output of D1's second try, which was read and not kept: criterion 9 runs the scenarios again.
- 2027-01-02: started (`568333bb`), no other task `in-progress` or `in-review`. The tester's red:
  `f3cf2641`, `node --test dist/tests/runs.test.js`, 142 cases, 25 failing, each on a scenario file
  that does not exist; the 117 cases of before all kept. Green with the two scenarios (`5f2bd8d2`):
  142 pass; `check:runs` on them, 14 runs, 0 failed.
- 2027-01-02: the end-to-end script, the tester's (`bb26e1a3`): `base-only` 28 cases, `with-kanban`
  37, all passing at the first right run, the code under test being merged already: no red is
  claimed. Faults put on purpose in copies of the scripts, the gate and the hand-merged clone were
  each caught by the case that reads them, 11 in all. 139 s and 142 s side by side on a loaded
  machine: D6's "the longer one" does not hold, the flows being parallel. No defect found in the
  packs or in WingFoil.
- 2027-01-02: the branch's CI at `ad1f8440`, run 53341117612, `success`: 13 min 27 s, 13 min 34 s
  and 16 min 18 s on Node.js 22.21.0, 13 min 19 s, 19 min 11 s and 20 min 17 s on 22.12.0 (shards 1,
  2, 3); 105 test files, each once, and 3512 tests on each version; `check:runs` 126 runs, 0 failed.
  The shards 1572 s, 1929 s and 2157 s, 27.1% apart: a branch's run, outside the count of ten.
- 2027-01-02: independent build review at `ad1f8440`: approve after amendments; no blocker, major or
  medium; three minor (the script's own `git` not read for the credential, the projection at the
  launch not read, two titles that promised an author), three nits; all applied, the helper's in
  `f7e48f74`, the cases' by the tester in `fb8bc8fc`. Over twenty faults of the reviewer's own were
  caught but two, which task-136's tests catch; the cases now catch those too. What the projection
  says at the launch is not read here: `tests/pull-request-conversation-projection-when.test.ts`,
  "after the line is pushed: the run under way", holds it.
- 2027-01-02: the README's one stale claim, in "When to use it". Proposed to the approver, for
  `first-release`: "The pack's checks run offline, against a fake forge and a fake agent, and follow
  a whole conversation from the first comment to the merge. They do not yet cover GitHub itself: its
  environments, its queue and its events."
