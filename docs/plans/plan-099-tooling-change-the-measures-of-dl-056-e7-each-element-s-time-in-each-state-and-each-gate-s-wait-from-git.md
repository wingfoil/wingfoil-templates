---
id: plan-099-tooling-change-the-measures-of-dl-056-e7-each-element-s-time-in-each-state-and-each-gate-s-wait-from-git
type: plan
title: "tooling-change: the measures of dl-056 E7, each element's time in each state and each gate's wait from git"
status: active
workflow: "tooling-change"
phase: "deliver"
tags: ["tooling","measures","retrospective"]
---

## Context

The measures of dl-056 E7 (Q7 (1)): each element's time in each state and each gate's wait,
scripted from git for the periodic retrospective after the adoption, a row of
`docs/owed-items.md` (owner claude, dl-056 E7, E12). plan-098, that retrospective, ruled on
2026-12-08 its point 4 as option (c): one tooling task under a `tooling-change` plan of its own,
opened right after plan-098's `submit` (`engine-practice` rule 2), merged into `main` on the
approver's OK before plan-098's `additional-points` checkpoint, so that its inventory reads the
output. `tooling-change` and `tooling-delivery` are hand-run (`engine-practice` rules 1 and 3):
this plan keeps the stage-close log.

**What exists** (`main` at this plan's `add`): every element is a Markdown file whose frontmatter
`status:` each transition commit changes (`wf(<type>): <verb> <id>`, or a hand commit before the
adoption, and the state migration of task-115); the gated states of each type are in
`.wingfoil/memory.yaml` (`gates:`); the plans are under `docs/plans/`, the other types under
`docs/memory/<type>/`. `src/git.ts` runs git without the caller's environment (task-045), and
`tests/support/git-repo.ts` builds throwaway repositories for tests. No script reads a state's
history today; the retrospectives counted by hand (plan-061's inventory).

**`main`'s CI before this plan** (dl-038 C3): CI 48080236497 on `60563756`, `success`, its longest
job 20 min 16 s (plan-098's notes); no change merged since.

**Numbers** (`repository-practice` rule 4): the task is named by its purpose; expected task-119,
free on every branch when this plan was added.

## Proposed outline (ruled by the approver before `submit`)

1. **The task** (`tooling-delivery` 7, `pack: ""`, `release: not-applicable` as the template writes
   it and task-114 … task-118 carry it, task-115 D5 on dl-055 Q4): `npm run -s measures -- [--since
   <rev>] [--until <rev>] [--format md|json]`, `--since` defaulting to the root (all the history)
   and `--until` to `HEAD`.
   - **Code:** `src/measures-history.ts` reads the histories from git (tested on repositories);
     `src/measures.ts` computes the measures from them (pure); `src/measures-cli.ts` parses the
     arguments and prints. The types, their paths and their gated states come from `memory.yaml`
     (`path`, `gates:`), never from hard-coded directories.
   - **History:** for each element file, `git log --topo-order --reverse --full-history` up to
     `--until` (merged branches included: `--first-parent` hides a task's `in-progress`, `in-review`
     and `approved`, which live on its branch), each commit's blob read by `readBlobs`, ordered by
     ancestry, never by time (two commits may share a second). A transition is defined by ancestry:
     a commit changes the status only when its status differs from the status at every parent, so a
     merge equal to one parent changes nothing (a merge of `main` into a branch that carries an
     older copy, as at `21c51a11`, `610c26f6` and `66b783fb`, is no return); a visit runs from its
     entering commit to the first descendant commit that leaves it. A missing file at a parent
     counts as no status, so the commit that adds the file enters its first state; a merge that
     differs from every parent leaves each parent's visit; when lines that are not ancestors of each
     other leave the same visit, the earliest by committer time ends it; two lines entering the same
     state on their own make one visit, from the earliest entry. None of these occurs in this
     history. A commit whose file has no readable `status:` (a broken frontmatter, `c9e52832`) takes
     the status of its parent, so only readable statuses are compared and the restoring commit
     (`a371b358`) is no transition; a deletion ends it, the element not held, and a visit ended by
     deletion is dropped, never counted (dl-043 and dl-044 renumbered by delete and re-add, their
     `pending` never decided). The time of a commit is its committer time, in UTC: only three
     transition commits differ from their author time, one by more than 20 s.
   - **Gates of the time:** a visit's gated states are read from `memory.yaml` at the commit that
     enters it, so that the decision-logs', bugs' and ADRs' `pending` before the adoption counts as
     their gate. task-115's state migration (`4b8cdf14`, `8ca6fc86`, `ee608a76`) is declared by id
     in the code as relabelling commits: a status changed there continues the visit under its new
     name, never a transition (`repository-practice` rule 7). The visit is reported under its last
     name; whether it is gated comes from the entering commit's `memory.yaml`, and whether its
     element is held at `--until` from `--until`'s.
   - **Range:** a visit counts, with its whole duration, when the commit that leaves it is in
     `since..until` (git's range); each visit is counted on its own (a `returns:` edge or a revert,
     such as plan-073's `61bc7836`, makes two); an element is held when its last status at `--until`
     is a gated state, its wait measured to `--until`'s committer time (default `HEAD`), never the
     wall clock. The SLE counts the tasks whose `done` commit is in the range.
   - **Report:** per type and state, and per gated state, the count, the median (the mean of the two
     middle values for an even count), the 85th percentile (nearest rank) and the maximum, in hours
     with one decimal, rounded half up (the waits are short: a task's `pending` has a median of a
     few minutes); the Kanban SLE (85% of work items within 10 days, the `kanban` directive), read
     as a task's time from its first `in-progress` to `done`, compared on exact seconds, with the
     share within it and the tasks over it, in days; the elements held, with their wait. Sorted,
     deterministic for a given range. Markdown by default, JSON with `--format json`, on stdout;
     exit 0, 2 for a bad argument, 3 for a revision git cannot resolve, as the other CLIs.
2. **Red and green** (dl-018, dl-058): the tester, a separate agent, writes `tests/measures.test.ts`
   first, on repositories built by `tests/support/git-repo.ts` with fixed commit times (a helper
   under `tests/` setting `GIT_AUTHOR_DATE` and `GIT_COMMITTER_DATE`): a state entered and left; a
   state held at `--until`; a `returns:` edge and a revert, two visits; a merged branch whose states
   are on the branch; a merge of `main` into a branch that carries an older status, and two lines
   editing the same file, neither a transition; two commits in the same second; a commit with no
   `status:`, its restoring commit no transition; a merge that differs from both parents; a deleted
   element, its last visit dropped; a gate read from the `memory.yaml` of its time; a relabelling
   commit; a visit entered before `--since` and left in the range, and one left before it; a type
   with no gates; the median, the percentile and the rounding; the SLE's share and its threshold;
   the exit codes; the JSON's shape and the Markdown's order; then the code until they pass.
3. **Out of scope:** no change under `packs/`, `.wingfoil/` or the CI; no check bound to the
   script; the retrospective's reading of the output stays in plan-098; times of a state kept
   before the frontmatter held `status:` are not reconstructed. Gates that are not states are not
   measured: a plan's outline ruling (a plan has no gated state), an engine checkpoint such as
   `additional-points`, a merge's OK; plan-098's inventory says so where it reads the measures.
4. **Checks** (dl-039): the build review; the branch CI on the frozen commit, every job's duration
   recorded (R3); from a clean worktree on Node.js 22.21.0 after `npm ci` and `npm run build`:
   `validate:publication`, the golden tree in publication mode, `workflow list`.
5. **After the merge:** the approver pushes `main`; `main`'s CI read; the register's row of dl-056
   E7's measures closed by the task's close; plan-098's `explore` runs the script over its period
   (`40e3f4f9..60563756`); this plan closes by `memory submit`.

## The approver's rulings

On 2026-12-08, on `c79d3070`, "come raccomandi" (as recommended): points 1 … 5 as written.

## Steps

On `main` for this plan, on `task/<task id>` from `main` for the task, in a worktree of its own.
Before every commit, the privacy check and the staged `check:texts`; after it, `check:texts --
--base origin/main`; after every commit under `.wingfoil/`, `docs/memory/` or `docs/plans/`,
`workflow list`, `lint` and `check:composition` exit 0. Files staged by name.

1. **This plan:** `main`'s CI read; an independent review (dl-017), amended; the outline ruled;
   submitted (`draft → active`).
2. **The task's `plan`:** within the WIP limits (`tooling-delivery`'s 1 `in-progress` and 1
   `in-review`, stricter than `memory.yaml`'s 2 and 2); added (`memory add --type task`), its body
   (Context, Acceptance with the commands), an independent review, amended while pending;
   submitted (`draft → pending`); the approver's `pending → backlog`.
3. **`design`, `red`, `build`, `review`:** as `tooling-delivery` 7 says; the approver's
   `in-review → approved` (SA-1 when it applies) and the merge's OK.
4. **`deliver` and close:** merged `--no-ff`, `main`'s CI read, the task `done`, the register's
   row closed; the close review; `memory submit` (this plan `active → done`); plan-098 resumes.

## Handoff

- **claude (product owner, developer, reviewer's facilitator):** steps 1 … 4; never `memory
  approve` or `memory reject`; the tester and the reviewers are separate agents.
- **The approver:** rules the outline; the task's `pending → backlog` and `in-review → approved`;
  the merge's OK; pushes `main`.
- **Gates:** the outline (open), the task's backlog (open), its approval (open), the merge (open).
- **Done when:** the task is `done`, `npm run -s measures` on `main`, the register's row closed,
  this plan `done`.

## Execution Notes
- 2026-12-08: a finding of `engine-practice` rule 9: from its `add` (`aea23bd5`), `workflow status`
  lists this plan as an open `tooling-change` run, `deliver` current with 93 eligible iterations,
  every past tooling task's `tooling-delivery.plan` on the frontier (W-22, F-056: no status filter
  in `tooling-change` v4, entered iterations not filtered). It is not on the known-noise list: the
  first hand-run `tooling-change` plan since the adoption (plan-092 closed before it). The list is
  not changed here (an addition to the list goes through governance, as the `governance-evolution`
  row did by task-118, the transient plan-094 row being the precedent of a row until a close): it is
  read as noise until this plan's close, and taken to plan-098's inventory as a candidate (the
  known-noise row, or `tooling-change` plans kept off the engine's reading).
- 2026-12-08: independent review (dl-017) of `21c9272a`, the history sampled (1518 status changes
  over 317 elements, none outside a `wf(` commit but the cases below; the re-review found four
  backward moves at merges, read file by file): approve
  after amendments; no blocker, three major (the gates read from today's `memory.yaml` and
  task-115's migration read as transitions: the gates of the time and the relabelling commits
  declared by id; times in days showing the waits as 0.0: hours; the range undefined: a visit
  counted by the commit that leaves it, each visit on its own, held, deletion, the SLE's tasks),
  five minor (the broken frontmatter, the revert, the deletion, the same second and the git
  command; the median, the percentile and the rounding; a tested git-reading module, the types'
  paths from `memory.yaml`, a commit-time helper; the CLI's default, stream, exit codes and UTC;
  the gates that are not states, not measured) and three nits (the open-run note: an addition to
  the list; "free on every branch", the WIP limits and the task's `release`; the reason for
  committer time, and `--until`'s history). All applied in the commit that records this note.
  Findings 1 … 3 change the outline's design: a re-review follows (`engine-practice` rule 6).
- 2026-12-08: re-review (`engine-practice` rule 6) of `d56dfcd0`: approve after amendments; the
  eleven findings fixed; no blocker, one major (the per-file reading makes false transitions at
  merges, four backward moves in the history: a transition defined by ancestry, the merge cases
  tested), three minor (a visit ended by deletion dropped; the task's `release` as task-115 D5 sets
  it, `not-applicable`, like task-114 … task-118; the relabelled visit's name and its gated and
  held readings) and one nit (`--since`'s default). All applied in the commit that records this
  note; the major's fix is checked by the same reviewer before the approver rules the outline.
- 2026-12-08: the re-review's major checked by the same reviewer on `b5a3a99e`, the rule run over
  every element file: the four false moves gone, 1524 transitions, the only backward one plan-073's
  revert; findings 2 … 5 fixed; approve after amendments, one minor (a commit with no readable
  `status:` takes its parent's, so the restoring commit is no transition) and two nits (a missing
  file at a parent, a merge differing from every parent, two lines leaving the same visit; two lines
  entering the same state, one visit), wording only, none occurring in this history; all applied in
  the commit that records this note. No further re-review: they settle cases the history lacks.
- 2026-12-08: the outline ruled "come raccomandi" (as recommended) by the approver (`c79d3070`);
  this plan submitted (`draft → active`).
- 2026-12-08: steps 2 and 3, task-119 (its notes hold the reviews, the red run, the build and its
  reviews, the known limitation and dl-039's checks): added and reviewed while pending, `pending →
  backlog` by the approver (`4812f0fb`); the stubs (`25c20c99`); the red tests by the tester
  (`27cfc603`); the build (`287691de`, its review's fixes `b1558aef`); `in-review → approved` by
  the approver (`8dee9b2e`), the known limitation kept as written.
- 2026-12-08: step 4, the delivery: merged `--no-ff` on the approver's OK at `8468e9ed`; `main`
  pushed by the approver; its CI 48113201671 `success` (the slowest job 16 min 40 s), Pages
  48113201983 `success`; the register's row of dl-056 E7's measures closed and dl-056's note
  (`c9ae4476`); task-119 `approved → done` (`76684a32`). Its worktree removed; its branch kept,
  locally and on origin at `8dee9b2e`, its removal not asked. `npm run -s measures` runs on `main`.
- 2026-12-08: the close. dl-020: no tech-spec erratum or ruling in this plan (a new script and its
  tests; no tech-spec covers the repository's measures), recorded for the approver's ruling at this
  close. The register: one row settled (dl-056 E7's measures), none added. This plan's open-run
  finding (above) goes to plan-098's inventory with `engine-practice` rule 9's "to be scripted",
  now stale. After `active → done` this plan's run leaves `workflow status` (W-21). Next: plan-098
  resumes in `explore`. Next free: plan-100, task-120, bug-018, dl-059, F-057, W-23, spec-004,
  prel-013.
- 2026-12-08: independent review of the close (dl-017, `86fc0e40`): approve after amendments; no
  blocker or major; two minor (this note and dl-020's ruling, each in a note of its own before
  `active → done`, as plan-092's; the run of this close's push left to the next plan, dl-038 C3,
  read in plan-098) and one nit (the task's branch kept locally too, its removal not asked), all
  applied in the commit that records this note. dl-020's ruling is the approver's, asked at this
  close.
- 2026-12-09: dl-020: the approver confirmed in chat ("Confermo, niente") that this plan has nothing
  to fold back into a tech-spec. `active → done`.
