---
id: task-127-the-fake-forge-and-its-contract-test-plan-108-task-127
type: task
title: "The fake forge and its contract test (plan-108 task-127)"
status: draft
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: "pack-governance-pull-request-merge"
depends_on: ["task-125-the-governance-pull-request-merge-pack-its-extras-examples-and-presets-plan-108-task-125"]
tags: ["packs","governance","forge"]
---

## Context

plan-108 (`pack-cycle › author` of `pack-governance-pull-request-merge`), points 1, 6 and 9 and
their rulings of 2026-12-12: the charter's task (2), the fake forge and its contract test, once
task-125 is `done` (it is, merged at `930dbb50`). A developer change under `tests/` inside a pack
task, as task-097's and task-105's; no pack file changes.

What exists (`main` at `9196ef50`):
- **The pack** binds two tokens to GitHub's CLI (`fragments/bindings.yaml`, spec-004 §6.1):
  `forge.open_pr` runs `gh pr create --base {to} --head {from} --title {title} --body-file
  .github/pull_request_template.md`, `forge.merge_pr` runs `gh pr merge {pr} --merge`.
- **The gate script** (`extras/scripts/pull-request-gate.mjs`), on a push, asks for each
  first-parent commit that is not a merge `gh api repos/{owner}/{repo}/commits/<sha>/pulls --jq
  '.[].number'`, and fails when a number comes back (a squash or a rebase); its tests run with no
  forge, that path left to task-128 with this task's fake forge.
- **The charter's criterion** "Fake forge [V]": the fake covers the subset of `gh pr
  create|view|merge` the pack uses, stores each object as a JSON file, and a contract test checks
  it against recorded outputs of `gh`; comments and reviews are the conversation pack's (dl-049
  D8). dl-049 D4: a merge's commit has a committer who is not a team member, as GitHub's is.
- **Ruling 6, option (c):** the read-only calls (`gh pr view --json`, a commit's pull requests)
  recorded now from an existing public repository, read only, with every identity field
  fictional and the file marked as such, the shape kept as `gh` returns it; the outputs of
  `create` and `merge` written by hand from `gh`'s documentation, marked as such, and replaced by
  outputs recorded at `first-release`'s live run, an owed row that plan-108's close writes. The
  approver authorized that read in the ruling.
- `tests/support/stub-wingfoil.ts` is the repository's pattern for a stand-in CLI: a Node.js
  script written to a temporary directory by a test helper.

task-128 builds on this task: its end-to-end script drives the pack's steps and the gate through
the fake forge, on each variant.

## Acceptance

1. **The fake forge**, under `tests/support/fake-forge/`: an executable `gh` (Node.js, no
   dependency, git mode `100755`) and a helper that puts it first on a test's `PATH` with its
   state directory and the repository it acts on (the project's `origin`, a bare repository
   allowed). Its pull requests are JSON files in the state directory, one per pull request,
   numbered from 1; a test may write one directly (task-128 writes a pull request whose merge
   commit has one parent, to stand for a squash). It serves:
   - **`gh pr create`** with the bindings' arguments (`--base`, `--head`, `--title`,
     `--body-file`): stores an open pull request (number, title, body, base and head branch, the
     head's commit, URL, state); refuses an unknown branch, a head with no commit beyond its base
     and a second open pull request for one head; prints the pull request's URL on stdout, as
     `gh` does;
   - **`gh pr view <number> --json <fields>`**: the stored pull request's requested fields, as
     `gh` prints them; a field it does not serve refused with a non-zero exit;
   - **`gh pr merge <number> --merge`**: writes in the repository a merge commit of the head into
     the base (first parent the base, second the head), its message as GitHub writes one ("Merge
     pull request #<n> from <owner>/<head>", a blank line, the title), its author and committer a
     fixed identity that is no team member's (dl-049 D4), on a `.example` address; moves the base
     branch to it and records the pull request merged with that commit. It refuses `--squash`,
     `--rebase`, a pull request that is not open and a merge that conflicts, each with a non-zero
     exit and nothing written;
   - **`gh api repos/{owner}/{repo}/commits/<sha>/pulls`**, with `{owner}/{repo}` written as is
     or as `GH_REPO` names it, with or without `--jq '.[].number'` (the gate's call): the pull
     requests the commit belongs to (its merge commit, or a commit the head brought), as JSON or
     one number per line;
   - **anything else** fails with a non-zero exit and a line naming the unsupported command, so
     that no test passes on a call the fake does not model.
2. **The recorded outputs**, under `tests/fixtures/fake-forge/`:
   - `gh pr view <n> --json <the fields the fake serves>` and `gh api
     repos/<owner>/<repo>/commits/<sha>/pulls`, recorded with `gh` from an existing public
     repository, read only, no write on GitHub; every field naming a person, an organization or
     the repository (logins, names, e-mail addresses, URLs, avatar URLs, node and numeric ids
     of accounts) replaced by a fictional value on `.example`, the structure and every other
     value's JSON type kept;
   - the outputs of `gh pr create` and `gh pr merge --merge` written by hand from `gh`'s
     documentation;
   - a `README.md` saying, for each file, whether it is recorded or written by hand, the `gh`
     version and date of each recording, the fields replaced, and that the hand-written outputs
     are replaced by recorded ones at `first-release`'s live run; it names no person and no
     repository.
3. **The contract test**, `tests/fake-forge.test.ts`, red first by the tester (dl-058 T5), after
   the recorded outputs it reads (committed with the Design):
   - **shape:** the fake's `pr view --json` output, and each element of its `commits/<sha>/pulls`
     output, holds every top-level key of the matching recording with the same JSON type (a
     recorded `null` matching any type); `pr create`'s and `pr merge`'s outputs match the
     hand-written ones, the number and the URL's names aside;
   - **behaviour:** on a fixture repository built by the test, a pull request created, viewed and
     merged: the merge commit's parents, message, author and committer as criterion 1 says, the
     base moved, the stored state merged; `--squash` and `--rebase` refused with nothing written;
     the refusals of criterion 1 (`create` on an unknown branch, an empty head, a second open pull
     request; `merge` of a merged pull request and of a conflicting one); `commits/<sha>/pulls`
     giving the pull request's number for its merge commit and for a commit its head brought, and
     nothing for a commit no pull request holds; with `--jq '.[].number'` one number per line; an
     unsupported command failing.

   The red run's command and failing count recorded (dl-018); then `npm test` passes, and `npm
   run lint`, `npm run check:texts -- --base origin/main` and `npm run check:pins` exit 0, on
   Node.js 22.21.0.
4. **What does not change:** no file under `packs/`, `src/`, `.wingfoil/`, `schema/`, `.github/`
   or `presets/`, nor `eslint.config.mjs`; no `check:runs` scenario; the gate script and its tests
   unchanged (its non-merge commit's forge call is task-128's). A count a tooling test takes on
   this repository that moves is stated in the Execution Notes with the test it changes,
   measured.
5. **Checks** (`kanban-delivery` › `review`, dl-039): the build review and its amendments; then,
   once, on the frozen commit, the branch CI `success`, its run id and every job's duration
   recorded, measured against plan-107 ruling C (22 minutes per job, the shards' step times within
   20%; a miss to the approver); dl-039's local list on Node.js 22.21.0 from a clean working tree
   after `npm ci` and `npm run build`: `npm run validate:publication`, the golden tree in
   publication mode and `npm run -s wingfoil -- workflow list`, each exit 0. No clean clone
   (`src/matrix.ts` unchanged).
6. **A criterion that cannot hold as written**, or a fact of the charter, spec-004 or `gh` the
   fake cannot follow, goes to the approver when found (dl-019), and the work on it waits; a
   change under `src/` or `packs/` found needed stops the task (plan-108 point 8).
7. **Delivery:** the work on `task/task-127-<slug>` from `main`, in a worktree of its own; the
   pre-commit hook passing on every commit (dl-061), never bypassed; the privacy check of the
   branch's diff recorded (`repository-practice` rule 2), the recordings' replaced fields
   included; merged into `main` with `--no-ff` on the approver's OK; `main` pushed by the
   approver, its CI read in plan-108's notes; then `approved → done`.

## Design

<!-- Filled at the start of the work. -->

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
