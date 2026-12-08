---
id: task-119-npm-run-measures-each-element-s-time-in-each-state-and-each-gate-s-wait-from-git-dl-056-e7-plan-099-task-119
type: task
title: "npm run measures: each element's time in each state and each gate's wait, from git (dl-056 E7, plan-099 task-119)"
status: draft
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: ""            # tooling task (tooling-delivery v7), plan-099 task-119
depends_on: []
tags: ["tooling","measures","retrospective"]
---

## Context

plan-099's only task (its outline ruled "come raccomandi" on 2026-12-08, `c79d3070`): the
measures of dl-056 E7 (Q7 (1)), each element's time in each state and each gate's wait, scripted
from git for the periodic retrospective after the adoption, the register's row (owner claude,
dl-056 E7, E12). plan-098, that retrospective, reads its output in `explore` over its period
(`40e3f4f9..60563756`), so this task merges into `main` before plan-098's `additional-points`
checkpoint (plan-098 point 4 (c)).

What exists (`main` at plan-099's `submit`, `eaa7e95c`):
- every element is a Markdown file whose frontmatter `status:` each transition commit changes; the
  types, their paths (`path`) and their gated states (`gates:`, or `defaults` for a type with no
  states of its own, as decision-logs, bugs and ADRs had before the adoption) are in
  `.wingfoil/memory.yaml`, whose content changed at the adoption (task-115);
- task-115's state migration relabelled statuses in three commits (`4b8cdf14`, `8ca6fc86`,
  `ee608a76`); plan-073's `61bc7836` reverted a close; `c9e52832` broke plan-097's frontmatter,
  `a371b358` restored it; dl-043 and dl-044 were deleted (`985df12f`, `c6515e82`) and their numbers
  re-added; a task's `in-progress`, `in-review` and `approved` live on its branch, merged `--no-ff`;
- `src/git.ts` (`runGit`, `readBlobs`, `resolveCommit`) runs git without the caller's environment
  (task-045); `tests/support/git-repo.ts` builds throwaway repositories, without commit times;
- the other CLIs exit 0, 2 for a bad argument, 3 for a revision git cannot resolve.

## Acceptance

`npm run build` precedes the commands. The branch is `task/task-119-measures` from `main`, in a
worktree. Times are UTC committer times; a duration is the difference of two commits' times.

1. **Red first** (dl-018, dl-058 T3, T4): the tester, a separate agent given this task, its Design
   and the paths, writes `tests/measures.test.ts` (and a helper under `tests/support/` setting
   `GIT_AUTHOR_DATE` and `GIT_COMMITTER_DATE`) before the code, against the stubs the Design
   commits; each red commit's subject `test(measures): … red (task-119)` with a `Role: tester`
   trailer; `node --test dist/tests/measures.test.js` fails, its failing count recorded.
2. **The history** (`src/measures-history.ts`, tested on repositories): for each element file under
   a type's `path` in `--until`'s `memory.yaml`, present at `--until` or deleted before it, `git log
   --topo-order --reverse --full-history` up to `--until`, each commit's blob read by `readBlobs`,
   and its real parents'. A commit is a transition only when its readable status differs from the
   status at every parent; a commit with no readable `status:` takes its parent's; a missing file at
   a parent counts as no status; a merge equal to one parent changes nothing; a merge that differs
   from every parent leaves each parent's visit; when lines that are not ancestors of each other
   leave one visit, the earliest by committer time ends it; two lines entering one state make one
   visit from the earliest entry. A deletion ends a visit, which is then dropped. The commits
   `4b8cdf14`, `8ca6fc86` and `ee608a76`, declared by id, are relabellings: a visit continues under
   its new name and is reported under its last.
3. **The measures** (`src/measures.ts`, pure): a visit counts, with its whole duration, when the
   commit that leaves it is in `since..until`; each visit on its own; whether it is gated comes
   from `memory.yaml` at its entering commit; an element is held when its last status at `--until`
   is gated in `--until`'s `memory.yaml`, its wait measured to `--until`'s time, never the wall
   clock. Per type and state, and per gated state: the count, the median (the mean of the two
   middle values for an even count), the 85th percentile (nearest rank) and the maximum, in hours
   with one decimal, rounded half up. The Kanban SLE (85% within 10 days): the tasks whose `done`
   commit is in the range, each from its first `in-progress` to `done`, compared on exact seconds;
   the share within it and the tasks over it, in days.
4. **The CLI** (`src/measures-cli.ts`, `npm run -s measures -- [--since <rev>] [--until <rev>]
   [--format md|json]`): `--since` defaults to the root, `--until` to `HEAD`, `--format` to `md`;
   on stdout, sorted and deterministic (two runs over one range print the same bytes); exit 0; 2
   for a bad argument; 3 for a revision git cannot resolve. The JSON holds the range's two full
   shas, the per-state and per-gate rows, the SLE and the held elements.
5. **The tests** cover, each named: a state entered and left; a state held at `--until`; a
   `returns:` edge and a revert, two visits; a merged branch whose states are on the branch; a
   merge of `main` into a branch carrying an older status, and two lines editing one file, neither
   a transition; a merge differing from both parents; two commits in the same second; a commit
   with no `status:` and its restoring commit, no transition; a deleted element, its last visit
   dropped; a gate read from the `memory.yaml` of its time; a relabelling commit; a visit entered
   before `--since` and left in the range, and one left before it; a type with no gates; the
   median, the percentile and the rounding; the SLE's share and its threshold; the exit codes; the
   JSON's shape and the Markdown's order. `npm test` passes; `npm run lint` exits 0.
6. **On this repository:** `npm run -s measures -- --since 40e3f4f9 --until 60563756` exits 0 and
   its output is recorded in the notes; no visit has a negative duration; the decision-logs of the
   period (dl-041 … dl-058) have gate waits; the four merges `21c51a11`, `beef8d01`, `610c26f6`
   and `66b783fb` make no transition (`--format json` read).
7. **Scope:** only `src/measures*.ts`, `tests/measures.test.ts`, its helper, `package.json`'s
   `measures` script and this task's file change; nothing under `packs/`, `.wingfoil/` or the CI;
   no check bound to the script.
8. **Checks** (dl-039): the build review; the branch CI on the frozen commit, every job's duration
   recorded (R3); from a clean worktree on Node.js 22.21.0 after `npm ci` and `npm run build`:
   `npm run validate:publication`, the golden tree in publication mode and `npm run -s wingfoil --
   workflow list`, each exit 0.
9. **The close:** merged `--no-ff` on the approver's OK; `main`'s CI read; the register's row of
   dl-056 E7's measures closed with this task; an Execution Note on dl-056 (E7's measures
   scripted), "The body stays as approved".

## Design

<!-- Filled at the start of the work. -->

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
