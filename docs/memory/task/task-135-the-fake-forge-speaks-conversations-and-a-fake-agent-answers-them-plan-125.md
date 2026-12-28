---
id: task-135-the-fake-forge-speaks-conversations-and-a-fake-agent-answers-them-plan-125
type: task
title: "The fake forge speaks conversations, and a fake agent answers them (plan-125)"
status: backlog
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
   operation is `gh api`, its exact arguments fixed in the Design:

   | Asked | Operation |
   |---|---|
   | one pull request, by number: state, title, body, author, head and base (branch, commit, repository) | REST read |
   | the pull requests a commit belongs to | the existing call; an open pull request of a fork is not in its answer, as on GitHub |
   | two commits compared: `ahead`, `behind`, `identical`, `diverged`, a fork's head commit included | REST read |
   | a pull request's comments and its reviews, each with its numeric id, author (login and numeric id), text, URL, times, `lastEditedAt` and `editor`; a review's state and commit; one comment or review alone | GraphQL read |
   | a pull request's review threads: resolved or not, file, line, the first comment with the same fields | GraphQL read |
   | a comment written on a pull request; one updated | REST write |
   | the repository's labels and a pull request's; one created, one added, one removed | REST read and write |

   - **GraphQL:** the fake evaluates the query it is given (fields, arguments, variables, aliases,
     inline fragments, `pageInfo`) over the store and refuses, naming it, a field it does not hold;
     so a query the script words otherwise needs no change here. It serves the pull request by
     number and one comment or review by its node id. An id is served as GitHub types it
     (`databaseId` a number, `fullDatabaseId` a string); an account's id is on `User` and `Bot`, not
     on `Actor`; a deleted account's `author` and an outdated thread's `line` are null.
   - **Pages:** a list is paged as GitHub's: over REST 30 an answer, up to 100 with `per_page`; over
     GraphQL `first` or `last` is required, 100 at most.
   - **The behaviours the script relies on:**
     - an update sets `lastEditedAt` and `editor`; a text over GitHub's limit for a comment (65536
       characters) is refused; a deleted comment is not found;
     - a review followed by a later one of the same author keeps its state, a dismissed one reads
       `DISMISSED`;
     - a label name matches without regard to case; removing one the pull request does not have is a
       404, adding one the repository does not have creates it (to be confirmed in GitHub's
       documentation, or at the live run);
     - an unknown number, id or commit gives GitHub's 404 on a REST call and its `NOT_FOUND` error,
       with `data` and exit 1, on a GraphQL one.
   - **The store** gains, per pull request, its comments, reviews, threads, labels and author, and
     the repository its head is in, each absent in a file written before this task and then read as
     empty, the head's repository as this one. A head in this repository follows its branch, as
     today; a fork's is the commit stored, never read from a branch of the same name here. The
     helper exports typed writers for what people do on the forge: a comment written, edited (its
     editor named) or deleted, a review, a thread, a dismissal, a fork's pull request, a pull
     request closed, retargeted or renamed.
   - **The token:** a test names the tokens the fake accepts and the account (login and numeric id)
     each one stands for; a comment written or updated has that account as its author or `editor`. A
     call with no token or another is refused as GitHub refuses it. With none named, the existing
     calls work as today. The fake keeps a log of its calls (arguments, whether the token was in the
     environment, never its value) for a test to read.
   - **A failure:** a test can make a named operation fail with a server error, once or always.
2. **The events:** the helper writes the event file a workflow gives its job (`GITHUB_EVENT_PATH`)
   from the store: `issue_comment` (`created`), `pull_request_review` (`submitted`) and
   `workflow_run` (`completed`) of the review's first workflow and of the merge gate's; both
   `workflow_run` events with `id`, `name`, `path`, `event`, `conclusion`, `head_sha`,
   `head_branch`, `head_repository`, `display_title` and `run_attempt`; `issue_comment` with the
   comment's `id`, `node_id`, author, text, URL and time, on a pull request or on a plain issue. The
   helper also gives the job's own attempt (`GITHUB_RUN_ATTEMPT`). A test can set any field of an
   event apart from the store: a forged run name, a comment edited after its event, and a fork's
   review whose event names the base repository are cases of spec-005.
3. **A remote that asks for a credential:** a local server over HTTP on the loopback address, git's
   own `git http-backend` behind it, that refuses a fetch and a push without the expected token and
   serves both with it, as a process of its own, closed when the test ends. A test can have it move
   the branch just before it takes a push, once or at each push, so that a push with a lease is
   refused. Where git has no `http-backend`, its tests fail naming it; none is skipped.
4. **The fake agent,** `tests/support/fake-agent/`: a program and a helper, with no dependency
   declared by this repository beyond those it has; the helper writes a custom adapter for it, one
   that needs no terminal. Launched by `wingfoil agent execute` on the pinned WingFoil, it reads its
   context, the resource its prompt names, from the MCP server the run registers through the
   adapter, finds the item's ledger (`docs/conversations/<id>.jsonl`), reads its last `comment` or
   `review` line and does what its environment says:
   - follow the directive: one `answer` line, committed; at `in-progress` also a change of a file;
   - or misbehave in one way at a time. The misbehaviours, listed in the Design one by one, cover
     each clause of spec-005 §9 that a run can break (rules 1 … 13; 14 is a person's push) and the
     agent's cases of §13: among them a merge, an `encoding` header, a signed commit, a rewritten
     `B`, a change undone by the next commit, a link, a second answer, an empty one, one to another
     comment, a line of another kind, an edited line, an edited run log, an end with an error after
     it answered, no commit, and a run that does not end by itself.

   A message that imitates one of WingFoil's is a text the test gives it, not one the program holds.
   The program commits a given message byte for byte (leading blank lines and a lone CR included),
   and writes to a file the test names whether a given token is in its environment or git's
   configuration.
5. **The recorded answers**, under `tests/fixtures/fake-forge/`, their `README.md` saying of each
   file what it is, the `gh` version and the date:
   - the reads of criterion 1 recorded from an existing public repository, read only (authorized by
     plan-125's ruling on point 4), between them: a comment never edited and one edited, a review
     that approves, one that requests changes and one dismissed, a thread open and one resolved,
     each of the four comparisons, a label, an open pull request of a fork with its commit's empty
     answer and its comparison; plan-124's own probe repository where it has the shape (the
     `README.md` does not say which file came from it);
   - scrubbed as task-127's: every person, organization, repository, text, URL, id, SHA, branch,
     label and date fictional, structure and types kept; the raw files in no file of this
     repository, the repository recorded named nowhere;
   - the answers to writes and the refusals, and the event files, written by hand from GitHub's
     documentation, marked so, to be replaced at `first-release`'s live run: a register row, added
     at plan-125's close.
6. **The tests,** red first by the tester (dl-058 T5), after the recordings they read:
   - `tests/fake-forge.test.ts` extended, or a file beside it: each answer's shape against its
     recording, by the existing shape rule; each behaviour of criterion 1; each event of criterion
     2 against its file; the remote of criterion 3, with the token, without it, with another, and
     with the branch moved;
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
- 2026-12-28: independent review (dl-017) of `a68cc7b4`: approve after amendments; no blocker, two
  major (GitHub does not list a fork's open pull request by its commit; the account a token stands
  for), six medium (the errors of REST and GraphQL told apart, the pages, the ids and one comment
  read alone, the events' fields, the branch moved during a push, the misbehaviours one by one and
  the token seen by the agent), four minor (a dismissed review, the MCP server's source, a call made
  to fail, the agent's dependencies), one nit, all applied in the commit that records this note.
  They change what the fakes do: a re-review of criteria 1 … 5 (`engine-practice` rule 6).
- 2026-12-28: re-review of `d5c014fe`: approve; no blocker, major or medium, one minor (how the
  store reads a head in this repository and a fork's), two nits (the fork's answers recorded; the
  label created when added, to be confirmed), applied in the commit that records this note. No
  further re-review: wording, nothing the fakes do changes.
