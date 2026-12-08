---
id: plan-099-tooling-change-the-measures-of-dl-056-e7-each-element-s-time-in-each-state-and-each-gate-s-wait-from-git
type: plan
title: "tooling-change: the measures of dl-056 E7, each element's time in each state and each gate's wait from git"
status: draft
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

**Numbers** (`repository-practice` rule 4): the task is named by its purpose; expected task-119.

## Proposed outline (ruled by the approver before `submit`)

1. **The task** (`tooling-delivery` 7, `pack: ""`): `npm run -s measures -- [--since <rev>]
   [--until <rev>] [--format md|json]`, in `src/measures.ts` (pure: element histories in,
   measures out) and `src/measures-cli.ts`. It reads, for every element file under `docs/memory/`
   and `docs/plans/`, the `status:` at each commit that changes it, in all of `HEAD`'s history
   (merged branches included), with the commit's committer time; an element's time in a state runs
   from the commit that enters it to the one that leaves it, a state still held measured to
   `--until`'s time (default `HEAD`), never the wall clock. A gate's wait is the time in a state
   `memory.yaml` lists in its type's `gates:`. The report, for the transitions inside the range:
   per type and state, and per gate, the count, the median, the 85th percentile and the maximum, in
   days with one decimal; the Kanban SLE (85% of work items within 10 days, the `kanban`
   directive), read as a task's time from its first `in-progress` to `done`, with the share within
   it and the tasks over it; the elements still in a gated state at `--until`, with their wait. The
   output is sorted and deterministic for a given range.
2. **Red and green** (dl-018, dl-058): the tester, a separate agent, writes `tests/measures.test.ts`
   first, on repositories built by `tests/support/git-repo.ts` with fixed commit times: a state
   entered and left, a state still held at `--until`, a reject's return (`returns:`), a merged
   branch, an element added in the range and one before it, a type with no gates, the SLE's share,
   the JSON's shape and the Markdown's order; then the code until they pass.
3. **Out of scope:** no change under `packs/`, `.wingfoil/` or the CI; no check bound to the
   script; the retrospective's reading of the output stays in plan-098; times of a state kept
   before the frontmatter held `status:` are not reconstructed.
4. **Checks** (dl-039): the build review; the branch CI on the frozen commit, every job's duration
   recorded (R3); from a clean worktree on Node.js 22.21.0 after `npm ci` and `npm run build`:
   `validate:publication`, the golden tree in publication mode, `workflow list`.
5. **After the merge:** the approver pushes `main`; `main`'s CI read; the register's row of dl-056
   E7's measures closed by the task's close; plan-098's `explore` runs the script over its period
   (`40e3f4f9..60563756`); this plan closes by `memory submit`.

## Steps

On `main` for this plan, on `task/<task id>` from `main` for the task, in a worktree of its own.
Before every commit, the privacy check and the staged `check:texts`; after it, `check:texts --
--base origin/main`; after every commit under `.wingfoil/`, `docs/memory/` or `docs/plans/`,
`workflow list`, `lint` and `check:composition` exit 0. Files staged by name.

1. **This plan:** `main`'s CI read; an independent review (dl-017), amended; the outline ruled;
   submitted (`draft → active`).
2. **The task's `plan`:** added (`memory add --type task`), its body (Context, Acceptance with the
   commands), an independent review, amended while pending; submitted (`draft → pending`); the
   approver's `pending → backlog`.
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
  not changed here (a change of `engine-practice` is a `governance-evolution` run): the entry is
  read as noise until this plan's close, and taken to plan-098's inventory as a candidate (the
  known-noise row, or `tooling-change` plans kept off the engine's reading).
