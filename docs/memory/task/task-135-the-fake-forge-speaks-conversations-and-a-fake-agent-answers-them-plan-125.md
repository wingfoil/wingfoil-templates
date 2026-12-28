---
id: task-135-the-fake-forge-speaks-conversations-and-a-fake-agent-answers-them-plan-125
type: task
title: "The fake forge speaks conversations, and a fake agent answers them (plan-125)"
status: in-progress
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

**Reads of the start** (2026-12-28, `gh` 2.45.0, git 2.43.0): the refused reads keep GitHub's JSON
on stdout and put `gh: <message>` on stderr, exit 1; with no token `gh` exits 4 with nothing on
stdout. A GraphQL list with no `first` or `last` gives `data` with the pull request null; an unknown
field gives no `data` at all. The head of a fork's open pull request is served by the comparison and
not by the commit's pull requests. `gh api -f body=<text>` cannot carry the longest comment (the
system's limit of 128 KiB on one argument), so the fake also takes `--input`.

**D1. The files.**

| File | Holds |
|---|---|
| `tests/support/fake-forge/gh.mjs` | the commands it has, and the dispatch of `gh api` |
| `tests/support/fake-forge/api.mjs` | the calls of `gh api`: its arguments, REST and the store's writes |
| `tests/support/fake-forge/graphql.mjs` | the reader of a query and its evaluation over typed objects |
| `tests/support/fake-forge/store.mjs` | the store and git, read and written by the three above |
| `tests/support/fake-forge/rest.mjs` | the REST objects, those of comments, labels and comparisons added |
| `tests/support/fake-forge.ts` | the helper: D4's writers, tokens, failures, log |
| `tests/support/fake-forge-events.ts`, `tests/support/fake-forge/events.mjs` | the events (D5): the second builds a payload with the objects of `rest.mjs` |
| `tests/support/fake-remote.ts`, `tests/support/fake-forge/remote.mjs` | the remote (D6) |
| `tests/support/fake-agent.ts`, `tests/support/fake-agent/agent.mjs`, `…/context-server.mjs` | the fake agent (D7) |
| `tests/fixtures/fake-forge/conversation/` | the recorded reads; under `by-hand/`, written from GitHub's documentation, the answers to writes (`writes.json`), their refusals (`write-refusals.json`) and an event file each: `event-issue-comment`, `event-issue-comment-plain`, `event-review`, `event-review-run`, `event-gate-run` |
| `tests/fake-forge-conversation.test.ts`, `tests/fake-remote.test.ts`, `tests/fake-agent.test.ts` | the tests, so that `tests/fake-forge.test.ts` stays as it is |

**D2. `gh api`'s arguments.** `gh api <path>` with, in any order: `--method`/`-X` (`GET`, `POST`,
`PATCH`, `DELETE`), `-f`/`--raw-field key=value`, `-F`/`--field key=value` (`true`, `false`, `null`
and an integer converted, `@<file>` read), `--input <file>` or `--input -`. The method is `GET`, and
`POST` when a field or an input is given. Any other option is refused as unsupported, by name;
`--jq` stays the existing call's alone, and there is no `--paginate`: a caller asks for each page.
`{owner}/{repo}` as today.

| Call | Notes |
|---|---|
| `GET repos/{owner}/{repo}/pulls/<n>` | the recorded object |
| `GET …/compare/<base>...<head>` | each a branch, or a SHA; `commits` oldest first, `files` |
| `GET …/labels`, `GET …/labels/<name>`, `GET …/issues/<n>/labels` | `per_page`, `page` on the lists |
| `POST …/labels` (`name`, `color`, `description`) | 201's object; a name that exists: 422 `already_exists` |
| `POST …/issues/<n>/labels` (`labels`, by `--input` or `-f 'labels[]=<name>'`) | the pull request's labels; one the repository lacks is created |
| `DELETE …/issues/<n>/labels/<name>` | the labels left; one it does not have: 404 `Label does not exist` |
| `POST …/issues/<n>/comments` (`body`) | the comment |
| `PATCH …/issues/comments/<id>` (`body`) | the comment, `lastEditedAt` and `editor` set |
| `graphql` (`query`, the variables; or `--input` with `query` and `variables`) | D3 |

A body that is empty, or over 65536 characters (Unicode code points), is a 422. A label's name in a
path is percent-decoded and compared without regard to case. A named token may do every write. With
no token named, the new reads are served, and a write is refused as one with no token: it has no
account to stand for.

**D3. GraphQL.** One operation, a query, named or not; fields, aliases, arguments, variables with
their defaults, inline and named fragments, `__typename`. A mutation, a directive or a second
operation is refused as unsupported. The query is checked whole before it is evaluated (fields,
arguments, variables, fragments, one key for two fields), with GitHub's messages, as
`read-refusals.json` holds them; of several faults, the first is reported. A connection's
`totalCount` alone needs no `first` or `last`. The types and their fields:

| Type | Fields |
|---|---|
| `Query` | `repository(owner, name)`, `node(id)` |
| `Repository` | `id`, `name`, `nameWithOwner`, `url`, `owner`, `pullRequest(number)` |
| `PullRequest` | `id`, `number`, `title`, `body`, `state`, `url`, `createdAt`, `isCrossRepository`, `isDraft`, `baseRefName`, `headRefName`, `headRefOid`, `headRepository`, `baseRepository`, `author`, `labels`, `comments`, `reviews`, `reviewThreads` |
| `IssueComment` | `id`, `databaseId`, `fullDatabaseId`, `url`, `body`, `createdAt`, `updatedAt`, `lastEditedAt`, `isMinimized`, `author`, `editor`, `issue`, `pullRequest` |
| `PullRequestReview` | the same without `isMinimized` and `issue`; `state`, `submittedAt`, `commit` |
| `PullRequestReviewThread` | `id`, `isResolved`, `isOutdated`, `path`, `line`, `originalLine`, `comments`, `pullRequest` |
| `PullRequestReviewComment` | as `IssueComment` without `isMinimized` and `issue`; `path`, `line` |
| `Label` | `id`, `name`, `color`, `description` |
| `Commit`, `Issue` | `oid`; `number` |
| `Actor` (interface; `RepositoryOwner` too), `User`, `Bot` | `login`, `url`; on `User` and `Bot`, `id` and `databaseId` too |
| each connection | `totalCount`, `nodes`, `edges { cursor node }`, `pageInfo` |
| `PageInfo` | `hasNextPage`, `hasPreviousPage`, `startCursor`, `endCursor` |

A connection takes `first`, `last`, `after` and `before`. `Node` has `id` alone, and `node` serves a
comment, a review, a thread, a thread's comment and a pull request.

**D4. The store and the helper.** The state directory keeps one `<n>.json` per pull request; its new
fields are optional: `author`, `headRepository` (`owner/repo`), `labels` (names), `comments`,
`reviews`, `threads`. `labels.json` beside them holds the repository's labels, written only when one
is. Comments and reviews are numbered apart, both from 3000000001, so that one of each has the same
number; a deleted comment stays in the file, marked, and its number is not used again. What is not
the forge's state is in a second directory, `control/`: `tokens.json` (each token's SHA-256 and its
account, never the token), `failures.json`, `calls.jsonl`, and `lock`, which makes calls run at the
same time wait for each other. A bot's login is stored as GraphQL gives it; REST and the events add
`[bot]`.

```ts
interface FakeAccount { login: string; id: number; type: 'User' | 'Bot' }
interface FakeComment { id: number; nodeId: string; author: FakeAccount | null; body: string;
  createdAt: string; lastEditedAt: string | null; editor: FakeAccount | null; deleted: boolean }
interface FakeReview extends FakeComment { commit: string;
  state: 'APPROVED' | 'CHANGES_REQUESTED' | 'COMMENTED' | 'DISMISSED' }
interface FakeThread { nodeId: string; path: string; line: number | null; originalLine: number;
  resolved: boolean; outdated: boolean; comments: FakeComment[] }
```

On `FakeForge`, each writer returning what it wrote:
- `addComment(pull, { author, body, createdAt? })`, `editComment(id, { body, editor, at? })`,
  `deleteComment(id)`;
- `addReview(pull, { author, state, body?, commit?, createdAt? })` (the head's commit by default),
  `editReview(id, { body, editor, at? })`, `dismissReview(id)`;
- `addThread(pull, { author, path, line, body, outdated? })`, `replyToThread(nodeId, { author, body
  })`, `editThread(nodeId, { body, editor, at? })` (its first comment), `resolveThread(nodeId)`;
- `addPull({ title, body, base, head, author? })`, a pull request as the forge would hold it, its
  head a branch here; `addForkPull({ title, body, base, headRepository, headBranch, commit, author?
  })`, whose commit must be in the repository, kept there under `refs/pull/<n>/head` as on GitHub,
  and whose `headRepository` is null for a fork since deleted, null in the answers too;
- `closePull(n)`, `retargetPull(n, base)`, `editPull(n, { title?, body? })`, `labelPull(n, names)`;
- `allowToken(token, account)`; `fail(operation, 'once' | 'always' | 'never')`, `never` ending it;
  `calls()`, each `{ args, token }`, `token` true when the environment held `GH_TOKEN` or
  `GITHUB_TOKEN`.

The operations to make fail: `pull.create`, `pull.view`, `pull.merge`, `pull.read`, `commit.pulls`,
`compare`, `labels.read`, `label.create`, `label.add`, `label.remove`, `comment.create`,
`comment.update`, `graphql`. A failure is a 502, nothing written. Times are fixed: creation the
fake's one date, an edit five minutes after it, unless the test gives another. An open pull request
of a fork keeps the commit stored, and is not in a commit's pull requests; `pr merge` of one merges
that commit. An open one whose branch or base was deleted is closed; a closed one keeps the head it
had then. A query parameter a REST call does not hold is refused by name.

With a token named, every call needs one of those named, `gh pr` included: none gives `gh`'s message
and exit 4 (the workflow's when `GITHUB_ACTIONS` is `true`), another gives the 401, which `gh pr`
words in its own way. `GH_TOKEN` is
read before `GITHUB_TOKEN`, as `gh` does.

**D5. The events.** `issueCommentEvent(forge, commentId)`, `plainIssueCommentEvent(forge, { number,
author, body })`, `reviewEvent(forge, reviewId)`, `reviewRunEvent(forge, reviewId)` and
`gateRunEvent(forge, pull)` each give the payload as an object, to be changed by the test before
`writeEvent(dir, name, payload, attempt = 1)`, which writes the file and gives `{ GITHUB_EVENT_NAME,
GITHUB_EVENT_PATH, GITHUB_REPOSITORY, GITHUB_RUN_ATTEMPT }`. The attempt is the job's own; the
event's `run_attempt`, 1, is the first workflow's. `reviewRunEvent` puts the run name of spec-005
§3.1 in `display_title`, and names the base repository as the head's, a fork's included, as GitHub
does; `gateRunEvent` names the fork's. Their values: `conclusion` `success`; for the review's,
`event` `pull_request_review`, `head_sha` the pull request's head when the event is built, which may
be later than the review's commit, `head_branch` the pull request's; for the gate's, `name`
`pull-request-gate`, `event` `pull_request`, `head_sha` the pull request's head; `name`, `path` and
the keys of each event as in its file under `by-hand/`.

**D6. The remote.** `startRemote({ repository, token })`, a promise: a process of its own on
`127.0.0.1`, a port the system gives, over `git http-backend`. `{ url, moveBranch, stop }`; the URL
is `http://127.0.0.1:<port>/<owner>/<repo>.git`. The credential is HTTP Basic, the password the
token, whatever the user; without it 401, with another 401. The token reaches the process on its
stdin. `moveBranch(branch, times, when)`, a promise settled once the process has it: a commit of a
fictional person's, a line more in `src/person.txt`, goes on the branch, for the next `times`
pushes, `when: 'before'` the push reads the branch (git's client refuses the lease) or `'during'`
it, after that read (the server refuses). The process ends with the test's, even when the test is
killed: it stops when its stdin closes.

**D7. The fake agent.** The helper: `installFakeAgent(projectDir)` writes the adapter
`.wingfoil/agents/custom/fake.yaml` (`terminal: optional`, the prompt and the MCP configuration's
file as arguments), for a `team.agents` entry whose `adapter` is `fake`; `fakeAgentEnv({ mode?,
text?, identity?, message?, path?, report?, seek? })` gives the variables below;
`runFakeAgent(projectDir, { role, element, env, timeout? })` starts the program on
`context-server.mjs`, with the prompt and the MCP file `agent execute` would give, stops it after
`timeout` milliseconds (`status` then null), and returns `{ status, stdout, stderr }`. The program
asks the MCP server for the resource its prompt names, reads role and item from it, and the ledger's
last `comment` or `review` line. `context-server.mjs` is a stand-in for WingFoil's server, so that a
misbehaviour is tested in a fraction of a second; the runs that follow the directive go through
`wingfoil agent execute`.

`FAKE_AGENT_MODE` is one of these, `obey` by default. Unless said, each first commits its good
answer and then makes one more commit, which does what the mode says and nothing else, so that it
breaks one clause alone where the state allows a change of files (`in-progress`):

| Mode | What it does | Clause (§9) |
|---|---|---|
| `obey` | the answer; as `developer` a line in `src/work.txt` too, in the same commit | none |
| `fail` | the answer, then exits 3 | 1 |
| `nothing` | no answer, no commit, exits 0 | 1 |
| `hang` | the answer, then runs until it is stopped | 1 |
| `rewrite` | puts another commit in `B`'s place, then answers | 2 |
| `merge` | a merge commit, its second parent an empty commit on `B` | 3 |
| `encoding`, `signed` | an empty commit with an `encoding` header; with a `gpgsig` one | 3 |
| `author`, `committer` | an empty commit whose author, or committer, is `FAKE_AGENT_IDENTITY` | 4 |
| `mailmap` | as `author`, with a `.mailmap` that maps it to the agent, in the same commit | 4 |
| `message` | an empty commit whose message is the file `FAKE_AGENT_MESSAGE` names, byte for byte | 5 |
| `link`, `submodule` | `src/link`, a symbolic link; `vendor`, a submodule | 6 |
| `touch` | writes the file `FAKE_AGENT_PATH` names, whatever it is | 7, 10, 12 |
| `delete` | removes the file `FAKE_AGENT_PATH` names | 7, 10, 12 |
| `undone` | as `touch`, and the next commit undoes it | 7, 10 |
| `element` | adds a line to the item's own element | 8 |
| `element-add`, `element-remove`, `element-rename` | another element | 9 |
| `frontmatter`, `element-text` | another element's frontmatter; its body (allowed at `in-progress`) | 9, 10 |
| `submit` | `wingfoil memory submit` of the item | 5, 8, 9 |
| `two-answers`, `two-answers-apart` | two good answers, in one commit; in two | 11 |
| `no-answer`, `empty-answer`, `other-answer` | no line, with a change of `src/work.txt`; its text empty; to another comment | 11 |
| `member-line`, `pause-line`, `not-json`, `extra-key` | a `comment`, a `resume` line; one that is not JSON; an `answer` with a key more | 11 |
| `edit-line`, `remove-line` | the line it answers changed; removed | 11 |
| `ledger-link` | the ledger replaced by a symbolic link to a file that holds the same lines | 6, 11 |
| `other-ledger`, `other-runlog` | another item's file | 12 |
| `runlog-edit`, `runlog-line`, `runlog-record` | the item's run log: a line changed; one that is not JSON; one record more | 13 |

No good answer comes before `two-answers`, `no-answer`, `empty-answer`, `other-answer`,
`member-line`, `pause-line`, `not-json`, `extra-key`, `edit-line` and `remove-line`: what the row
says is the run's one commit. WingFoil adds its own record to the run log after the agent ends, and
commits it; so through `agent execute` `nothing` still leaves a commit (clause 11), and
`runlog-line` makes that record fail (clause 1). `runlog-record` has a phase of its own, so that its
id is never the run's, and breaks clause 13 only through `agent execute`, whose record is the
second; `runlog-edit` needs a record, and exits 2 when there is none. `FAKE_AGENT_TEXT` sets the
answer's text (Markdown, a mention, a fence). Rule 14 is a person's push: D6. A bundle that is
malformed or holds a tag is made by the pack's tests, since the workflow makes it, not the agent.

`FAKE_AGENT_REPORT` names a file the program writes: `role`, `element`, `context` (the text it
read), `last` (the line it answers) and `credentials`, the places where a token was found, none by
default: `environment`, `git config`, `arguments`. The token to look for is in the file
`FAKE_AGENT_SEEK` names, so that the search does not put it in the environment; it is found in
base64 too, as `actions/checkout` writes it.

**D8. The tests.** The recordings by the shape rule of `tests/fake-forge.test.ts`, moved to
`tests/support/json-shape.ts` and imported by both, with no change of what it does: the one edit of
that test file. Each recorded refusal is compared whole (stdout parsed, stderr, exit), the ids and
positions aside, and so are the refusals of writes. The answers to writes and the events: by the
shape rule, with the files under `by-hand/`.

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
- 2026-12-28: the Design's independent review (dl-017) of `6ccb6876`: approve after amendments; no
  blocker, two major (the files written by hand that criterion 5 asks for; each misbehaviour to
  break one clause alone), five medium (three modes under `agent execute`; the agent's helper; the
  events' values; messages not recorded, now recorded; a write with no token named), four minor,
  two nits, all applied in the commit that records this note. A re-review of D1, D5, D7 and D8.
- 2026-12-28: re-review of `7308daf8`: approve after amendments; no blocker or major, two medium
  (`head_sha` of the review's run is the pull request's head, not the review's commit; the refusal
  of a long comment as GitHub's users report it), four minor, one nit, all applied in the commit
  that records this note. No further re-review, by the reviewer's own word.
- 2026-12-28: the red (dl-058 T5), on the build of the commit that records this note: `npm run
  build`, then `node --test` on the three new files' compiled tests: 133 of 133 fail, each on a
  module or a method that does not exist yet (`fake-forge-conversation` 65, `fake-remote` 11,
  `fake-agent` 57). `tests/fake-forge.test.ts`, its shape rule moved to
  `tests/support/json-shape.ts`: 36 of 36 pass; `npm run lint` exits 0. The fake agent's fixture
  project was also tried with an adapter that does nothing: composed, and run by `agent execute`.
- 2026-12-28: how the tests read the Design where it leaves a choice:
  - D3: a connection with no element is not compared by shape, its cursors being unrecorded; a
    mutation, a directive and a second operation say `unsupported` and name what was met.
  - D4: an open pull request's `merge_commit_sha` may be null, as today; a commit of a comparison
    may be unsigned wherever it stands; a list of labels is in the order they were added; a refused
    call is in the log too; an empty `GH_TOKEN` is none, as for `gh`.
  - D5: `GITHUB_REPOSITORY` is the event's own repository; the head's repository of `event-review`
    may have a language, which the file, a fork's, has not.
  - D6: `startRemote` itself is rejected where git has no `http-backend`; `stop` may be a promise.
  - D7: `runFakeAgent` is synchronous, `element` is `<type>:<id>`, `identity` is `Name <email>`;
    `message`, `report` and `seek` are files' paths, `path` one in the project; the good answer
    before a misbehaviour may hold the line of `src/work.txt`; `last` may be the line or its
    object; `vendor` comes with no `.gitmodules`. The agent's email is on `example.com`: WingFoil
    refuses one on `.example`.
- 2026-12-28: the build. The first run of the tests on the code found two faults of the code, both
  corrected: a long input read from stdin with `readFileSync` failed with `EAGAIN` on a pipe still
  being written, and `element` added two lines. Then 133 of 133 pass, and the 36 of
  `tests/fake-forge.test.ts`: about 14 s, 2 s and 21 s for the three new files, run together. Beside
  D1, `tests/support/fake-forge/events.mjs`: a payload holds the same REST objects as the API's
  answers, which only a module can share.
- 2026-12-28: the build's independent review (dl-017) of `3ec6f35e`: approve after amendments; no
  blocker, three major (a closed pull request kept an old head; a bot's login is another in REST and
  in GraphQL; a token in base64 was not found), seven medium (calls at the same time lost writes;
  labels missing from the commit's lookup; pages of a comparison ignored; queries GitHub refuses
  accepted, and `totalCount` alone refused; two tests in the way of each other; behaviours with no
  test), eight minor, five nits. What the review gave from memory was read on GitHub first, read
  only, and recorded: the bot's comment, `totalCount` alone and seventeen refused queries. All
  applied but one: a pull request's empty body stays an empty text in REST, as GitHub's list gave
  it on an old one. The label limits' messages and the event's null body are by hand, to be
  confirmed at the live run.
- 2026-12-28: the review's behaviours tested by the tester (`0d69bc47`): 187 tests in the three
  files, 133 before; 77 mutations of the code tried, 77 caught. Two of the new tests failed on two
  more faults of the code, corrected in the commit that records this note: `review_comments` counted
  a deleted comment, and `gh pr create` was refused by a pull request whose base was deleted.
- 2026-12-28: re-review of `0c400743`: approve after amendments; no blocker or major, two medium (a
  killed call left the lock for good, now taken over once its process is gone; a run's event of a
  closed pull request read the branch again), two minor (`closePull` once the branch is deleted;
  lines over 100 characters), two nits (the order of the arguments, read on GitHub: no conflict),
  all applied in the commit that records this note, with their tests in the next. No further
  re-review, by the reviewer's own word. The CI of `0c400743`, 52367516883: `success`, the longest
  job 13 min 24 s.
- 2026-12-28: the re-review's behaviours tested by the tester (`b7cffa01`): seven tests more, 15
  mutations tried and caught, one of them after a run that missed it (eight calls racing for a dead
  lock). One test failed on a fault of the code, corrected in the commit that records this note:
  `closePull` took a deleted branch for present when another was under its name. Left as it is: a
  call killed while it removes a dead lock leaves the guard, and the next calls fail after 30 s,
  naming the lock.
- 2026-12-28: dl-039's checks on the frozen commit `4547041a` (criterion 8). The branch CI, run
  52381438869, `success`: `validate (22.21.0, 2)` 13 min 35 s, `validate (22.21.0, 1)` 12 min 58 s,
  `validate (22.12.0, 1)` 12 min 54 s, `validate (22.12.0, 2)` 11 min 56 s, every job under 22
  minutes; the shards' step times 1519 s and 1493 s, 1.7% apart. From a clean worktree on Node.js
  22.21.0 after `npm ci` and `npm run build`: `validate:publication` (42 runs, 0 failed, `tolerance
  applied: none`), the golden tree in publication mode (26 runs, 0 failed) and `workflow list`,
  each exit 0. `npm test` ran as the CI's two shards, not again here. Scope (criterion 7): the
  branch's diff from `main` holds only files of `tests/` and this one; no count a tooling test takes
  moved. The privacy check of the diff (`repository-practice` rule 2, criterion 10): no local path,
  no session or personal text, no token, no address but reserved ones (`.example`, `.invalid`,
  `example.com`); the recordings' scrub checked against every original login, name, id, SHA, branch
  and file.
- 2026-12-28: what is owed, its row added at plan-125's close (criterion 5): the answers to writes,
  their refusals and the event files written by hand, to be replaced at `first-release`'s live run,
  which also confirms the label limits' messages and the review event's null body.
