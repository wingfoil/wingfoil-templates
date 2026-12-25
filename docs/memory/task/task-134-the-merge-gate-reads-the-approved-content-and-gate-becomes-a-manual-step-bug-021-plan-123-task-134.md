---
id: task-134-the-merge-gate-reads-the-approved-content-and-gate-becomes-a-manual-step-bug-021-plan-123-task-134
type: task
title: "The merge gate reads the approved content, and gate becomes a manual step (bug-021, plan-123 task-134)"
status: approved
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: "pack-governance-pull-request-merge"
depends_on: []
tags: ["packs","governance","forge"]
---

## Context

plan-123's only pack task (points 1 … 4, the approver's rulings of 2026-12-25), fixing bug-021
(`major`, `planned` at `295c7d1f`): the merge gate of `governance/pull-request-merge` 1.0.0 exits 0
on work the approver never approved. The contract is written first: spec-004 §6.4 and §6.1, amended
at `76b4b457` and `6692d9e4`, the approver's OK on their text recorded there. This task makes the
script, the pack's texts and the tests follow them. The version (2.0.0), the CHANGELOG, the `^2`
cascade and the charter are `prepare`'s (plan-123 points 5, 6 and 10), not this task's.

What exists (`main` at `4923e078`):
- `packs/governance/pull-request-merge/extras/scripts/pull-request-gate.mjs`: it reads the last
  state change, the item's state and a gate finalize that descends from the approve; nothing about
  the later commits, the approve commit's own content or who wrote it, nor a merge commit's tree.
- Both subs' `gate` phase: `actions: [agent.execute]`; `fragments/bindings.yaml` binds
  `forge.open_pr` and `forge.merge_pr` only.
- `tests/pull-request-gate.test.ts`: 25 cases on one fixture repository, whose `finalizeGate` starts
  the loop on the item's branch, after the approve: the plan file it commits is later content.
- `tests/pull-request-merge-e2e.test.ts`: the whole flow on the three examples, the forge faked;
  `tests/pull-request-merge-pack.test.ts`: the pack's files, one case per sub asserting `gate`'s
  action is `agent.execute`.
- The directive and the pull request template say the approve is "committed on the item's branch, or
  brought into it" and each main "started once"; the README's step 8 names no branch to start them
  on.

## Acceptance

1. **The gate follows spec-004 §6.4**, as at `6692d9e4`, on a pull request and on a push: the
   approve's own conditions, the content rule over every merge base, the merge commit's own content,
   the message, the exit codes and git 2.38 as the oldest. It still calls only the pinned WingFoil
   CLI, `git` and `gh`, needs no dependency, and leaves in the repository it checks no ref or
   worktree and no file but git's own unreferenced objects.
2. **bug-021's cases**, each a test failing on 1.0.0's script and passing on the new one, exit 1
   with the line that names the cause:
   - a new source file after the approve, before the gate's finalize and after it;
   - an approve amended to carry a source file;
   - an approve written by hand, without WingFoil's trailers;
   - a second pull request resting on an approve already merged, refused on the pull request and on
     the push of its merge.
3. **The rule's clauses,** each a test. Each case of criteria 2 and 3 runs on the pull request and
   on the push of its merge, unless it names one of the two or needs `GATE_BRANCH` unset:
   - passing: the integration branch merged in after the approve by git alone; a later commit and
     its revert; `open`'s and `gate`'s finalizes after the approve; a branch cut from another item's
     branch, the integration branch merged in after the approve and only then that other item merged
     into the integration branch (two merge bases, their number asserted); a bug rejected after its
     merge, fixed and approved again;
   - failing: a conflict with the integration branch solved by hand; another item's branch taken in
     with `-s ours` and the integration branch merged in by git, that item then merged into the
     integration branch (two merge bases, their number asserted): its dropped work fails, whichever
     base git prints first; an approve commit that changes a second line of the item's file, or the
     file's mode; a rebased and an amended approve with their content unchanged, the rewrite's
     committer date set by the test, since a rewrite within the same second leaves the two dates
     equal; a run log committed after the approve, the message naming the file; a file added in the
     merge commit, on the push; a finalize written by hand that carries a file;
   - the message: the files in conflict when a merge is not clean; the later commits that touch the
     files; the merge commits when no commit does;
   - a stated limit kept as stated: several automatic merges of an integration branch that made the
     item's own change and then changed it again fail;
   - `GATE_BRANCH` unset: the head's tree against the approve's, a later file failing;
   - a `git` that has no `merge-tree --write-tree`, faked on the test's `PATH`: exit 2, git's
     message and the version needed on stderr.
4. **The ways back,** in the end-to-end script, each ending in the gate's exit 0:
   - the later commit reverted;
   - a task's branch taken back to the commit before the approve, completed, submitted if needed,
     approved again and its gate recorded again on the same run;
   - with `software`, a bug rejected from `resolved` after its gate was recorded, fixed, approved
     again, its gate recorded by a second run of `pull-request-bug-loop` started on the integration
     branch and merged into the bug's branch. What `workflow status` and `workflow next` then say of
     the two runs is recorded, and the directive's text on which run is used and ended rests on it.
5. **The tests' preparation** (plan-123 point 4): `finalizeGate`'s callers find the loops started on
   the integration branch, before the item's branch. Every existing case keeps its expected exit
   code and line; one that cannot goes to the approver before it changes (dl-019).
6. **`gate`'s action** (spec-004 §6.1): `forge.check_gate` in both subs, bound `manual: true` in the
   fragment; the subs' `version` is 2, their phases' names, roles and records unchanged. The case of
   `tests/pull-request-merge-pack.test.ts` on `gate`'s action asserts the new token (ruled, plan-123
   point 4), and case (2)'s expected fragment, which case (5) reads too, becomes §6.1's amended
   text, `forge.check_gate` included. On the composed examples `workflow list` gives no diagnostic
   and `workflow next` at `gate` offers the manual token, not `agent.execute`.
7. **The texts say what the gate does.** The directive, the subs' `gate` descriptions and the README
   all say that `gate` is done and recorded with `workflow finalize` alone, and that between the
   approve and the merge no `agent execute` is run and no note is written on the item's branch
   (spec-004 §6.1). Then:
   - **the directive:** its `gate` section (the content approved is the content merged; the approve
     recorded on the item's branch, never on the integration branch; the ways back) and "The mains"
     (a main started on the integration branch, before the item's branch or merged into it; the
     second run of the bug's loop as the one exception to "started once", its `open` recorded again
     before its `gate`, which run is then used and ended, and what becomes of the first run, which
     still offers `merge` for the bug);
   - **the two subs' `gate` descriptions:** the same check;
   - **the README:** the rule; each of spec-004 §6.4's limits, those not refused with what a project
     can do about them and those refused though nobody added anything; the ways back; git 2.38;
     steps 8 and 9; the update from 1.0.0 (the pack composed again, the script copied again, what
     happens to a pull request open at the update).
   - **the pull request template:** its first checklist line reads "The approve is recorded on the
     item's branch and pushed; nothing but the integration branch, merged by git alone, came after
     it."

   No sentence of the four contradicts another or spec-004.
8. **The archived sandbox** (plan-123 point 9): the new script run read-only on a clone of
   `wingfoil/pull-request-merge-sandbox`, on its two merges, as a pull request and as a push (as a
   pull request, the head checked out and the clone's `refs/remotes/origin/main` set to the merge's
   first parent, the state before the merge; with the ref as cloned the check fails, spec-004 §6.4's
   stated limit); the commands, exit codes and lines recorded. Nothing is pushed. A failure is a
   finding for the approver, not a reason to loosen the rule.
9. **What does not change:** `pack.yaml`, the CHANGELOG, `catalog.yaml`, the generated index
   (`CATALOG.md`, `catalog-index.json`, `llms.txt`), the presets, the examples' fixtures, `src/`,
   `schema/`, `.wingfoil/`, `.github/`, `package.json` and the lockfiles; the pack's CI file, unless
   a test asks for it (then said in the notes). On the branch: the pack's script, directive, two
   subs, bindings fragment, pull request template and README, files under `tests/`, and this task's
   file.
10. **Red first** (dl-018, dl-058): the tester's commits precede the script's, the subs' and the
    fragment's and carry `Role: tester`; each red run's command and failing count recorded; a case
    that passes on its first run recorded as such, with the reason.
11. **The checks:** `npm test` passes on Node.js 22.21.0 (CI runs it on 22.12.0 too); `npm run
    lint`, `npm run check:packs`, `npm run check:runs`, `npm run check:composition` and `npm run
    check:texts -- --base origin/main` exit 0. After the build review and its fixes, once, on the
    frozen commit (dl-039): the branch CI `success`, its run id and every job's duration recorded,
    each under 22 minutes, one over 25 to the approver; from a clean working tree on Node.js
    22.21.0, after `npm ci` and `npm run build`: `npm run validate:publication`, the golden tree in
    publication mode (`npm run validate:publication -- --tree tests/fixtures/compose/tree --param
    project_name=Golden`) and `npm run -s wingfoil -- workflow list`, each exit 0. No clean clone
    (`src/matrix.ts` unchanged).
12. **bug-021 beside the task:** `planned → in-progress` by the approver when the task starts;
    submitted `in-progress → in-review` with the task; `in-review → resolved` by the approver with
    the task's approval. It closes after the release (plan-123 step 8).
13. **Delivery:** the branch `task/task-134-approved-content` from `main`, in a worktree of its own;
    the pre-commit hook passing on every commit, never bypassed (dl-061); the privacy check of the
    diff recorded (`repository-practice` rule 2); merged into `main` with `--no-ff` on the
    approver's OK; `main` pushed by the approver, read on origin and its CI read, recorded in
    plan-123's notes; then `approved → done`.

## Design

On `task/task-134-approved-content` from `main` at `963fd531`, in a worktree of its own, on Node.js
22.21.0. The script, the subs and the fragment the tests read exist already, so no stub is
committed (dl-058 T5): the red tests fail on 1.0.0's script and texts.

**The script** (`extras/scripts/pull-request-gate.mjs`, criterion 1). `checkItem` takes one more
argument, the integration point: `refs/remotes/origin/<GATE_BRANCH>` on a pull request, the merge's
first parent on a push, nothing when `GATE_BRANCH` is unset. The new checks run when the item's last
state change is the approve to its approved state; otherwise the existing lines already say what is
wrong and the new ones would only repeat it.
- *The approve:* `memory history`'s `approver` and `wingfoil` both set; `git rev-list --parents` one
  parent; `git diff-tree -r --raw -z` one entry, `M`, the path `memory history` gives, the two modes
  equal; the two blobs read as bytes, the same number of lines, one line different, a `status:` of
  the frontmatter; `%at` equal to `%ct`; not an ancestor of the integration point.
- *The content:* `git merge-base --all <head> <point>`; each base the approve does not contain
  merged in turn by `git merge-tree --write-tree --name-only -z`, each result a commit of both
  parents by `git commit-tree`, its identity and dates set in the call's environment; the expected
  tree compared with the head's by `git diff-tree -r --name-only --no-renames -z`.
- *The merge commit:* `git merge-tree --write-tree` of its two parents against its own tree, read
  whether or not the item's checks pass.
- *The commits named:* those of `git rev-list <approve>..<head> --not <point>` whose
  `git diff-tree` against their first parent holds one of the files; when none does, that range's
  merge commits; when there is none of those either, nothing.
- *git:* `merge-tree` exiting neither 0 nor 1 is an environment error, exit 2.

**The messages,** each after `pull-request-gate: ` and, on a push, `<merge sha7>: `; files and
commits joined by `, `; the existing lines unchanged:
- `<id>: the approve <sha7> is not WingFoil's: no approver in memory history`, or `no WingFoil
  version in memory history`, or `no approver and no WingFoil version in memory history`;
- `<id>: the approve <sha7> has <n> parents, not one`;
- `<id>: the approve <sha7> changes <files>, not <item's path> alone`;
- `<id>: the approve <sha7> changes the mode of <item's path>`;
- `<id>: the approve <sha7> changes more than the status line of <item's path>`;
- `<id>: the approve <sha7> was rewritten, its author and committer dates differ: a new approve is
  needed`;
- `<id>: the approve <sha7> is already on the integration branch: an approve merges once`;
- `<id>: the content is not the one approved at <sha7>: <files> differ`;
- `<id>: the integration branch does not merge by itself into the approve <sha7>: <files> in
  conflict`;
- each of the last two ends, when commits are found, with `; changed by <commits>` or, when no
  commit changes the files, `; no commit changes them, see the merges <commits>`;
- on a push, `<merge sha7>: the merge commit's content is not git's own merge of its parents:
  <files> differ`, or `<merge sha7>: git does not merge its parents by itself: <files> in conflict`;
- exit 2: `git merge-tree: <git's message>; git 2.38 or later is needed`.

**`gate`'s action** (criterion 6): `forge.check_gate` in both subs, `version: 2`; `forge.check_gate:
{ manual: true }` in the fragment. Probed on 0.3.2 in a scratch project: `workflow list` gives no
diagnostic and `workflow next` at `gate` shows `forge.check_gate [manual]`.

**The bug's second run** (criterion 4), probed on 0.3.2 in a scratch project, 2026-12-25:
- after the reject, the fix and the new approve, the first run refuses the gate (`is not on the
  frontier`); a second run started on the integration branch and merged into the bug's branch
  refuses it too until its own `open` is recorded, then takes it;
- after the merge, with `merge` recorded on the second run alone, the first still offers `merge` for
  the bug, `closed` included; with `merge` recorded on both, both are complete;
- each run takes every bug in review: the second offers `open` for another bug, and `workflow end`
  refuses, until that bug is `closed`; then it ends, and the first is the active one.

So the directive says: `merge` recorded on both runs; the other bugs recorded on the first run only;
the second ended as soon as it is complete; the first stays the project's one main.

**The texts** (criterion 7): the directive, the two subs' `gate` descriptions, the README, the
template, after the script is green, each limit in spec-004 §6.4's order.

**The red steps,** the tester's; the files stay the three that exist, so that no test file moves
between the CI's shards:
1. `tests/pull-request-gate.test.ts`, `test(packs): … red (task-134)`:
   - *the preparation* (criterion 5): both loops started once in the first commits of the
     integration branch, before the label `base`; `finalizeGate` takes the run started there and
     starts none. The 25 cases keep their code and line, green before and after;
   - *a helper* that runs a pull request's check with `GATE_BRANCH` set: it writes
     `refs/remotes/origin/trunk` at a given commit and removes it after, since the finding 1 cases
     need it missing;
   - *criteria 2 and 3's cases,* in two `describe` blocks named after them, each on a branch of its
     own, on the pull request and on the push of its merge as those criteria say. The cases of two
     merge bases assert `git merge-base --all`'s count, and the failing one runs with both orders of
     its bases' dates; the faked `git` delegates every command but `merge-tree` to the real one.
     After each block the fixture repository holds no more refs, worktrees or files than before.
2. `tests/pull-request-merge-pack.test.ts`, the same subject: `gate`'s action, the subs' `version`,
   the expected fragment, and the template's first checklist line as criterion 7 writes it.
3. `tests/pull-request-merge-e2e.test.ts`, the same subject: criterion 4's three ways back, each
   driven to the gate's exit 0, the state before it failing with its line; the bug's with the two
   runs as above, `workflow end` on the second included; and `workflow next` at `gate` giving
   `forge.check_gate`, bound `manual`.

Passing cases are green on 1.0.0's script too, which reads less: the tester names them in the red
run's record (criterion 10).

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-25: independent review of the body (dl-017) at `46705d00`, its probes in a scratch clone:
  approve after amendments; no blocker, one major (the pull request template still saying the
  approve may be "brought into" the branch, and kept unchanged by criterion 9), five medium (the two
  cases of two merge bases worded so that they had one; the push side narrower than plan-123 point
  4; the ruled text on `workflow finalize` alone missing from two of the three texts; the sandbox
  run as a pull request), four minor and two nits, all applied with the reviewer's text in the
  commit that records this note. Two for the approver's word, with `pending → backlog`: the template
  among the files changed, and the fragment's expected text in case (2). Neither changes a rule, so
  no re-review, as the review says.
- 2026-12-25: found by that review with a rough script, for the Design: with the loops started on
  the integration branch, the gate's 25 cases keep their exit code and line; the first run of the
  bug's loop refuses a second gate record, the second run wants its `open` first, and the first then
  still offers `merge` and does not end. Not run: criterion 4's round on a task taken back to before
  its approve.
- 2026-12-25: `pending → backlog` by the approver (`a0bdc23e`), the template and case (2)'s expected
  fragment with it; bug-021 `planned → in-progress` (`963fd531`); both read on `main`. WIP read: 0
  `in-progress`, 0 `in-review`. The Design written on the branch.
- 2026-12-25: red, the tester's (`b25bafb2`), on Node.js 22.21.0 and git 2.43.0: `npm run build`,
  then `node --test` on each of the three files of `dist/tests/`: 129 tests, 41 failing; `npm run
  lint` exit 0. The existing cases keep their exit codes and lines, green with the loops started on
  the integration branch (criterion 5).
  - `pull-request-gate.test.js`, 57 tests (25 before), 25 failing. Criterion 2: the source file
    added before the gate's finalize and after it, the approve amended to carry a file, the approve
    by hand without trailers and with one of the two, the second pull request. Criterion 3: the
    conflict solved by hand and with the branch's own side, the work dropped by `-s ours` with each
    order of the bases, the integration branch's work dropped by a merge, the approve's second line
    and mode, the approve amended and rebased, the run log, the finalize that carries a file, the
    later commits named, the stated limit, the file added in the merge commit (its item with a
    finalize and with none), the conflict solved in it, `GATE_BRANCH` unset (two cases), the git
    with no `merge-tree --write-tree`.
  - Each case on both events stops at its pull request on 1.0.0's script; a scratch copy of the
    compiled test that runs the push first fails in the same 25, so the push is red too.
  - `pull-request-merge-pack.test.js`, 23 tests (20 before), 9 failing: `gate`'s action and the
    `version` of each sub, the fragment (case (2), and case (5) on the three examples), the
    template's first checklist line.
  - `pull-request-merge-e2e.test.js`, 49 tests (37 before), 7 failing: on both variants the `gate`
    step's `forge.check_gate`, the later commit reverted and the task's branch taken back; on
    with-kanban the second run's `forge.check_gate`.
  - New cases green on their first run (criterion 10). In the gate's file the five that pass by
    criterion 3: 1.0.0's script reads less, so it passes them too; and the two on what the checks
    leave behind: 1.0.0's script leaves nothing either. In the end-to-end file five of the six on
    the bug's second run: what stops the bug before its second gate is 1.0.0's own line on the
    finalize that does not descend from the approve, and the rest is what WingFoil 0.3.2 says of
    the two runs.
- 2026-12-25: the bug's two runs as the end-to-end test reads them (criterion 4), as the Design
  says: the first run refuses the gate again (`is not on the frontier`), the second until its own
  `open`; both then offer `merge`; with it recorded on the second alone, the first still offers it,
  the bug `closed` included, and the second is complete; recorded on both, both are complete.
  Another bug in review makes the second offer its `open` and refuse `workflow end`; once that bug
  is `closed`, its steps recorded on the first run only, the second ends and the first is active.
- 2026-12-25: for the build and the review: `<n> parents, not one` has no test, since on 0.3.2
  `memory history` does not list a merge commit that approves, so the last state change is then the
  submit before it. The exit 2 line is accepted with or without the merge's SHA on a push, which
  the Design leaves open. The approve that carries a file may list the item's own file or not. The
  template's line is read with its continuation lines joined, being over 100 characters. The
  with-scrum example has no end-to-end variant, so criterion 6's `workflow` readings do not cover
  it.
- 2026-12-25: red 2, the tester's (`1fff7388`), the build review's findings on the script at
  `e5f8b451`, on Node.js 22.21.0 and git 2.43.0: `npm run build`, then `node --test
  dist/tests/pull-request-gate.test.js`: 72 tests (57 before), 7 failing; `npm run lint` exit 0.
  The file's time alone on the machine: 46 s before, 54 s after.
  - Failing: a submodule that `.gitmodules` says to ignore, moved after the approve, moved in the
    merge commit and carried by the approve; the git with no `merge-tree --write-tree` with no
    merge base left to merge, and with `GATE_BRANCH` unset; a signed approve where `git log` shows
    signatures (the script says it was rewritten); a file name with control characters, whose second
    line has no prefix. Where a case runs on both events, a scratch copy of the compiled test that
    runs the push alone or first fails too.
  - Already green, for the mutations that survived: an approve that also changes a line after
    `status`, or removes the file's last line (two cases, the file then ending with a newline or
    with none, since each shape catches a script the other may not); two merge bases that share a
    commit the approve does not hold; the integration branch merged in with no git identity; an
    approve that is a root commit, on the pull request only, since git does not merge its history
    into another.
  - Already green, not for a mutation: the same submodule unchanged, the control; and the check that
    nothing is left behind.
  - The signature is a header written in the commit object and the gpg a script of the test, so no
    external program is needed; the test asserts that `git log` prints it.
  - Each green case for a mutation fails on a throwaway script of the tester's, never committed,
    with its rule broken: the lines after `status` not read; the count of lines not compared; the
    intermediate commit with one parent; no identity of its own; the parents not counted.
- 2026-12-25: correction (`repository-practice` rule 6) of the tester's note above, "`<n> parents,
  not one` has no test": a root approve is listed by `memory history` and now has one; an approve
  with two parents or more still has none, for the reason given there.
- 2026-12-25: green 1: the script at `fd54fcb1`, the subs and the fragment at `59f88f7c`, the texts
  at `e5f8b451`, no red test changed. On Node.js 22.21.0 at `e5f8b451`: the three files 129 tests,
  129 pass; the full suite 2093 tests, 2093 pass; `lint`, `check:packs`, `check:runs` (112 runs, 0
  failed), `check:composition`, `check:texts -- --base origin/main` and `npm run index -- --check`
  exit 0. `workflow list` on the three composed examples: no diagnostic. A run of the bug's loop
  started on 1.0.0 and open at `gate` goes on after the update: the gate exits 0.
- 2026-12-25: independent build review (dl-017) of `e5f8b451`, its probes in a clone: approve after
  amendments; no blocker, one major (a submodule's commit changed after the approve passes when the
  approved `.gitmodules` says `ignore = all`), three medium (the gate step's texts refused a commit
  and its revert; the integration branch not said to be pushed after a main's start; `open` lost
  with the branch taken back), five minor (an older git not always exit 2; five parts of the script
  with no test that needs them; a signed approve under `log.showSignature`; the README's update and
  its ways back incomplete) and two nits (a newline in a file's name; these notes). Red first
  confirmed at `b25bafb2`. All applied: the tests first (`1fff7388`), the script at `bf0a75f3`, the
  texts at `f2ec93c2`. A re-review follows, since the script's behaviour changes.
- 2026-12-25: green 2, at `f2ec93c2`: the three files 144 tests, 144 pass, no red test changed.
- 2026-12-25: criterion 8, the script of `bf0a75f3` on a clone of
  `wingfoil/pull-request-merge-sandbox`, read-only, nothing pushed. For each of its two merges,
  `1c5f1e7` (task-001) and `47c763d` (task-002), `M`: as a pull request, `git switch --detach M^2`,
  `refs/remotes/origin/main` set to `M^1`, `GATE_EVENT=pull_request GATE_TITLE=<M's title>
  GATE_BODY= GATE_BRANCH=main node pull-request-gate.mjs`; as a push, `git switch --detach M`,
  `GATE_EVENT=push GATE_BEFORE=M^1 GATE_AFTER=M GATE_BRANCH=main`. All four exit 0:
  - `task:task-001-a-note-on-the-coastline-layer approved at 1472c77, its gate finalized at
    bbfc620`; `push: 1 first-parent commits checked`;
  - `task:task-002-a-note-on-the-rivers-layer approved at d831b31, its gate finalized at ff25d44`;
    `push: 1 first-parent commits checked`.
  With the ref as cloned, both pull requests exit 1, `the approve 1472c77` (`d831b31`) `is already
  on the integration branch: an approve merges once`: spec-004 §6.4's stated limit.
- 2026-12-25: the signed finalize, the tester's (`a4d242d6`), asked by the re-review: the case of
  the signed approve now signs the gate's finalize and the merge commit too, exit 0 on the pull
  request and on the push under `log.showSignature`. On Node.js 22.21.0, `node --test
  dist/tests/pull-request-gate.test.js`: 72 tests, 72 pass; `npm run lint` exit 0. Green on its
  first run, the script at `3d95861f` reading it already; with `--no-show-signature` removed from
  the `git log` that reads the trailers, in a scratch copy, this case alone fails, on the pull
  request and on the push (exit 2, `git merge-base: fatal: Not a valid object name`).
- 2026-12-25: at `f2ec93c2`, on Node.js 22.21.0: the full suite 2108 tests, 2108 pass; `check:runs`
  112 runs, 0 failed.
- 2026-12-25: re-review (dl-017) of `e51a120c`, the code at `f2ec93c2`: approve after amendments; no
  blocker, major or medium, the first review's eleven findings resolved, red first confirmed at
  `1fff7388`. Three minor: an approve made on the integration branch cannot be made again once that
  branch is merged in (README); `merge` cannot be recorded on the bug's first run when the bug was
  rejected after an earlier merge (directive); the trailers' `--no-show-signature` with no test that
  needs it. Two nits on the messages of an old git, no change asked. The texts applied at
  `3d95861f`, the test at `a4d242d6`; neither changes a rule or the script, so no other re-review,
  as the review says. Of its fifteen mutations five survive: the test closes one, and the review
  finds that the other four do not matter (two parents and more, the `status:` prefix, the raw
  call's submodules, the title's signature). The build is frozen at `a4d242d6`.
- 2026-12-25: the privacy check (`repository-practice` rule 2) of the branch's diff and messages: no
  local path, session or private name. Next: the branch CI and dl-039's local list.
- 2026-12-25: criterion 11, on `971efb90` (documentation only since the frozen `a4d242d6`). The
  branch CI, run 51843649506, `success`: `validate (22.12.0, 1)` 14 min 5 s, `validate (22.12.0, 2)`
  14 min 15 s, `validate (22.21.0, 1)` 10 min 57 s, `validate (22.21.0, 2)` 14 min 19 s, each under
  22 minutes, no annotation on any job. dl-039's local list on Node.js 22.21.0, from the clean
  worktree after `npm ci` and `npm run build`: `validate:publication` (42 runs, 0 failed), the
  golden tree in publication mode and `workflow list`, each exit 0. Criteria 1 … 12 hold but for
  bug-021's `resolved`, the approver's; 13 is the delivery. SA-1 (`engine-practice` rule 8) may be
  cited: the evidence is green and the build review has no open finding.
- 2026-12-25: delivery (criterion 13): `in-review → approved` by the approver (`ee0d8827`), bug-021
  `in-review → resolved` (`1f218e2e`); merged `--no-ff` at `7e5387ed` on the approver's OK;
  `check:texts`, `lint`, `check:packs`, `check:composition` and `workflow list` exit 0; pushed by
  the approver at `3fe2b964`, read on origin with `git ls-remote`. `main`'s CI on it, run
  51853836362, `success`: `validate (22.12.0, 1)` 11 min 32 s, `validate (22.12.0, 2)` 11 min 43 s,
  `validate (22.21.0, 1)` 11 min 13 s, `validate (22.21.0, 2)` 18 min 1 s, each under 22 minutes;
  the audit steps `success` on both shard-1 jobs, no annotation; Pages 51853836411 `success`. The
  branch and its worktree removed on the approver's OK. bug-021 stays `resolved` until 2.0.0 is
  published (plan-123 step 8).
