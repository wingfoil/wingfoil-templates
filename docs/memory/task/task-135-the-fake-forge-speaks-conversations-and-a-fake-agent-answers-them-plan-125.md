---
id: task-135-the-fake-forge-speaks-conversations-and-a-fake-agent-answers-them-plan-125
type: task
title: "The fake forge speaks conversations, and a fake agent answers them (plan-125)"
status: draft
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: "pack-governance-pull-request-conversation"
depends_on: []
tags: ["packs","governance","forge"]
---

## Context

plan-125 (`pack-cycle` › `author` of `pack-governance-pull-request-conversation`), points 2 and 4
and their rulings of 2026-12-28: the first of its three tasks. The pack's script talks to GitHub and
launches an agent; its tests, and the end-to-end script after them, need a stand-in for each. A
change under `tests/` alone, as task-127's; no pack file changes.

What exists (`main` at `fe0163a3`):
- **The fake forge** (task-127, task-130): `tests/support/fake-forge.ts` puts a `gh` shim first on a
  test's `PATH`; `tests/support/fake-forge/gh.mjs` serves `gh pr create`, `view` and `merge` and
  `gh api repos/{owner}/{repo}/commits/<sha>/pulls`, over one JSON file per pull request, and
  refuses anything else by name. The contract test `tests/fake-forge.test.ts` checks it against
  outputs recorded with every identity fictional. The merge pack's end-to-end script uses it.
- **What the pack's script will ask the forge** is in spec-005 §6 (what is heard, the comparison of
  commits, `lastEditedAt`, the marks and their `editor`), §6.5 (the open threads), §6.6 (what is
  posted), §10 (the projection and its labels) and §4 (the token's reach, a fetch and a push that
  need it). The charter's Acceptance names it: "extended with comments, reviews, their threads and
  labels, and with the fake agent adapter".
- **The fake agent** was drafted for plan-121 and plan-124, never committed: a program launched by a
  custom adapter of WingFoil's, which reads its context from WingFoil's MCP server and then does
  what its environment tells it.

## Acceptance

1. **What the fake forge gains**, in `tests/support/fake-forge/` and its helper, with no dependency,
   for Node.js 22.12.0 and 22.21.0, every existing call, store field and test unchanged. Each
   operation is `gh api`, its exact arguments fixed in the Design; a list takes GitHub's pages (100
   an answer) as the script would read them:

   | Asked | Operation |
   |---|---|
   | one pull request, by number: state, title, body, author, head and base (branch, commit, repository) | REST read |
   | the pull requests a commit belongs to | the existing call, a fork's pull request included |
   | two commits compared: `ahead`, `behind`, `identical`, `diverged` | REST read |
   | a pull request's comments and its reviews, each with its numeric id, author (login and numeric id), text, URL, times, `lastEditedAt` and `editor`; a review's state and commit | GraphQL read |
   | a pull request's review threads: resolved or not, file, line, the first comment with the same fields | GraphQL read |
   | a comment written on a pull request; one updated | REST write |
   | the repository's labels and a pull request's; one created, one added, one removed | REST read and write |

   - **GraphQL:** the fake evaluates the query it is given (fields, arguments, variables, aliases,
     inline fragments, `pageInfo`) over the store and refuses, naming it, a field it does not hold;
     so a query the script words otherwise needs no change here.
   - **The behaviours the script relies on:** an update sets `lastEditedAt` and `editor`; a text
     over GitHub's limit for a comment (65536 characters) is refused; a deleted comment is not
     found; a review followed by a later one of the same author, or dismissed, reads as GitHub gives
     it; a label name matches without regard to case; an unknown number, id or label gives GitHub's
     404.
   - **The store** gains, per pull request, its comments, reviews, threads, labels and author, and
     whether its head is in another repository, each absent in a file written before this task and
     then read as empty; the helper exports typed writers for what people do on the forge: a comment
     written, edited (its editor named) or deleted, a review, a thread, a dismissal, a fork's pull
     request, a pull request closed, retargeted or renamed.
   - **The token:** a test can name the token the fake expects; a call with none or another is then
     refused as GitHub refuses it. The fake keeps a log of its calls (arguments, whether the token
     was in the environment, never its value) for a test to read.
2. **The events:** the helper writes the event file a workflow gives its job (`GITHUB_EVENT_PATH`)
   from the store: `issue_comment` (`created`), `pull_request_review` (`submitted`) and
   `workflow_run` (`completed`) of the review's first workflow and of the merge gate's, the last two
   with `event`, `head_sha`, `head_branch`, `head_repository`, `display_title` and `run_attempt`. A
   test can set any of them apart from the store: a forged run name, and a fork's review whose event
   names the base repository, are cases of spec-005.
3. **A remote that asks for a credential:** a local server over HTTP on the loopback address, git's
   own `git http-backend` behind it, that refuses a fetch and a push without the expected token and
   serves both with it, as a process of its own, closed when the test ends. Where git has no
   `http-backend`, its tests fail naming it; none is skipped.
4. **The fake agent,** `tests/support/fake-agent/`: a program and a helper that writes a custom
   adapter for it, one that needs no terminal. Launched by `wingfoil agent execute` on the pinned
   WingFoil, it reads its context from the MCP server the adapter names, finds the item's ledger
   (`docs/conversations/<id>.jsonl`), reads its last `comment` or `review` line and does what its
   environment says: follow the directive (one `answer` line, committed; at `in-progress` also a
   change of a file), or break one rule at a time. Its misbehaviours cover the rules of spec-005 §9
   that a run can break (1 … 13; 14 is a person's push), an end with an error after it answered, no
   commit, and a run that does not end by itself. A message that imitates one of WingFoil's is a
   text the test gives it, not one the program holds.
5. **The recorded answers**, under `tests/fixtures/fake-forge/`, their `README.md` saying of each
   file what it is, the `gh` version and the date:
   - the reads of criterion 1 recorded from an existing public repository, read only (authorized by
     plan-125's ruling on point 4), between them: a comment never edited and one edited, a review
     that approves and one that requests changes, a thread open and one resolved, each of the four
     comparisons, a label; plan-124's own probe repository where it has the shape;
   - scrubbed as task-127's: every person, organization, repository, text, URL, id, SHA, branch,
     label and date fictional, structure and types kept; the raw files in no file of this
     repository, the repository recorded named nowhere;
   - the answers to writes and the refusals, and the event files, written by hand from GitHub's
     documentation, marked so, to be replaced at `first-release`'s live run: a register row, added
     at plan-125's close.
6. **The tests,** red first by the tester (dl-058 T5), after the recordings they read:
   - `tests/fake-forge.test.ts` extended, or a file beside it: each answer's shape against its
     recording, by the existing shape rule; each behaviour of criterion 1; each event of criterion
     2 against its file; the remote of criterion 3, with the token, without it and with another;
   - the fake agent's own test, on a composed fixture project with `paths.runs` declared: one run
     that follows the directive, its context read; each misbehaviour does what its name says.

   The red run's command and failing count recorded (dl-018); then `npm test`, `npm run lint` and
   `npm run check:texts -- --base origin/main` exit 0.
7. **What does not change:** no file under `packs/`, `presets/`, `src/`, `schema/`, `.wingfoil/`,
   `.github/`, nor `eslint.config.mjs`. A count a tooling test takes on this repository that moves
   is measured and stated (dl-018).
8. **Checks** (`kanban-delivery` › `review`, dl-039): the build review and its amendments; then, on
   the frozen commit, the branch's CI `success` with each job's duration, none over 22 minutes
   (plan-125 point 6), and dl-039's local list, each exit 0.
9. **A criterion that cannot hold as written** goes to the approver when found (dl-019). A call the
   script turns out to need otherwise is changed in the pack's task, its contract test first
   (plan-125 point 4).
10. **Delivery:** the work on `task/task-135-<slug>` from `main`, in a worktree of its own; the
    hooks never bypassed; the privacy check of the branch's diff recorded, the recordings' scrub
    included; merged with `--no-ff` on the approver's OK; `main` pushed by the approver, its CI read
    in plan-125's notes; then `approved → done`.

## Design

<!-- Filled at the start of the work. -->

## Execution Notes
<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-28: added under plan-125 step 3; `pack` filled by editing the draft (W-02).
