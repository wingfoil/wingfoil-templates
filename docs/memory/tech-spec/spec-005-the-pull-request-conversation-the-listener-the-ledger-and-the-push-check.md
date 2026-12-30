---
type: tech-spec
format: 1
title: "The pull request conversation: the listener, the ledger and the push check"
contributor: ""
credit: ""
reported_by: []
id: spec-005-the-pull-request-conversation-the-listener-the-ledger-and-the-push-check
status: approved
tags: ["packs","pull-requests","governance","security"]
---

## 1. Purpose and scope

This specification is the `design` phase of `governance/pull-request-conversation` (`pack-cycle`,
plan-124). It answers the Open points 1 … 5 of the charter
`pack-governance-pull-request-conversation` and fixes:
- the files the pack ships for a project to copy, and what starts them (§3);
- the jobs, their permissions and the secrets each one reaches (§4);
- the trust file (§5), what is heard and what is answered (§6);
- the ledger (§7), the agent's run (§8), the push check (§9) and the projection (§10);
- what the design does not protect (§11), the amendments (§12) and the checks (§13).

plan-124 holds the approver's rulings applied here and the probes they rest on (its step 2), offline
on WingFoil 0.3.2 and on GitHub. The charter's purpose, its state table, its `/wf` commands, its
directive and its fragments stand; where the two differ, this specification holds, and §12 lists the
charter's amendments. Every file under `schema/` is unchanged.

The key words **must**, **must not**, **should** and **may** are normative.

## 2. Terms

- **Member:** a person the trust file names (§5) and `dna.yaml` holds.
- **The listener's account:** the machine user whose token the listener uses, and whom a mention
  names.
- **The item:** the task or bug the pull request names, read as the merge gate reads it (spec-004
  §6.4): from the title, then from the `Implements:` line.
- **The integration branch:** the merge pack's `integration_branch`. **The default branch:** the
  repository's own, from which GitHub reads the listener. They may differ.
- **The approved state:** `approved` for a task, `resolved` for a bug.
- **Dropped:** nothing is launched, written or answered. **A fixed reply:** a comment the script
  writes, launching nothing.

## 3. The files

| Extra | Target | What it is |
|---|---|---|
| `github/workflows/pull-request-conversation-review.yml` | `.github/workflows/`, same name | the first workflow |
| `github/workflows/pull-request-conversation.yml` | the same | the listener |
| `github/workflows/pull-request-conversation-run.yml` | the same | the file the listener calls, with the three jobs |
| `github/wingfoil-members.json` | `.github/wingfoil-members.json` | the trust file, for the project to fill |
| `scripts/pull-request-conversation.mjs` | `scripts/pull-request-conversation.mjs` | the script; Node.js, no dependency |

The files are on the default branch, where GitHub reads the listener; the trust file is read from
the integration branch.

### 3.1 The first workflow

- It starts on `pull_request_review` (`submitted`), has `permissions: {}`, no secret, no checkout
  and one job that only ends.
- Its run name is `review pr=<number> id=<review id>`. GitHub runs it from the pull request's own
  content, so a branch can change it, its run name included: the listener takes both numbers as a
  hint (§6.2).

### 3.2 The listener

- It starts on `issue_comment` (`created`) and on `workflow_run` (`completed`) of the first workflow
  and of the merge gate's, `pull-request-gate`. GitHub runs both from the default branch.
- `permissions: {}` at the top; each job states its own.
- **Values the project sets,** in the `env:` at the top: the listener's login, the integration
  branch, the WingFoil version, and the name of the environment variable the agent reads its
  credential from. The `filter` job hands them on as outputs, since a calling job cannot read `env`.
  The pack has no parameter: none reaches an extra (spec-004 §4).
- **Its jobs:** `filter` (§6.1), then `handle`, which calls the third file and holds, as its own,
  `concurrency: { group: pull-request-conversation-<number>, queue: max, cancel-in-progress: false
  }`. So the three jobs of one run end before the next run's first starts. It states `permissions: {
  contents: read }`, the most its three jobs may have.
- `handle` **must** pass each environment's secret by name: a secret not passed on reaches the
  called job empty, with no error of GitHub's.

### 3.3 The attempt

Every job, `filter` included, **must** stop when `github.run_attempt` is not 1: GitHub can start
`run` or `publish` again with the first attempt's outputs, without `receive`. The member comments
again.

## 4. The jobs and the secrets

| Job | Environment, and its secret | `permissions` | What it does |
|---|---|---|---|
| `filter` | none | `contents: read`, `pull-requests: read` | drops what is not to be handled (§6.1) |
| `receive` | `wingfoil-forge`: `WINGFOIL_FORGE_TOKEN` | `contents: read` | checks, records, answers what needs no agent (§6.2 … §7) |
| `run` | `wingfoil-agent`: `WINGFOIL_AGENT_CREDENTIAL` | `contents: read` | runs the agent (§8) |
| `publish` | `wingfoil-forge`: `WINGFOIL_FORGE_TOKEN` | `contents: read` | checks and pushes the run's commits, posts the answer (§9) |

- **The environments** are each limited to the default branch, by name, under "Selected branches".
  The secrets **must not** be kept anywhere else (no repository or organization secret). A job of
  another branch, or of a pull request, that names an environment is refused by GitHub.
- **A missing secret** ends its job with an error that names it, before anything else.
- **The forge's token** belongs to the listener's account and is limited to the repository, with
  write access to contents, pull requests and issues. It **must not** have GitHub's permission to
  change workflows, which the listener never needs. Its pushes start the CI; one with GitHub's
  default token would leave the merge gate waiting for a person's approval. The account **must not**
  be able to push to the integration branch or the default branch past their protection, and both
  **must** be protected.
- **Machines:** GitHub's hosted runners alone, each job on its own. No job uses a cache: Node.js and
  WingFoil are installed before any checkout, with `setup-node`'s `package-manager-cache: false`.
- **The token's reach inside a job:** every checkout has `persist-credentials: false`. The script
  gives the forge's token only to its calls to the forge and to the `git fetch`, `git push` and `git
  ls-remote` that reach it, through that process's environment, never in an argument or in git's
  configuration. WingFoil and every other git command run without it, and an error text of
  WingFoil's is never posted.
- `receive` and `publish` run the script of the default branch. The pull request's tree is data for
  git and for the pinned WingFoil CLI, which is installed outside it; nothing in the tree is
  installed or run, and the script never writes through it (§7.3).
- `receive` runs `run` and `publish` only when it launches an agent. `publish` then runs whatever
  `run`'s outcome, its time limit included. Each job has a `timeout-minutes`; `run`'s is marked for
  the project to change.
- `publish` takes the commit `receive` pushed, the comment, the item, its state, the role and, for a
  mention, the ready reject command (§6.5) from `receive`'s outputs, never from what `run` hands
  over.
- **Untrusted text** (a title, a body, a comment, a branch's name) reaches a step through `env:`,
  never inside a `run:` text.
- The script **must** stop on a shallow clone (`git rev-parse --is-shallow-repository`): WingFoil
  gives a wrong step there, with no warning. Each checkout fetches the full history.

## 5. The trust file

```json
{ "format": 1,
  "members": [ { "login": "octocat", "id": 583231, "email": "member@example.com" } ] }
```

- `id` is GitHub's numeric account id and decides who a member is; `email` is a `team.members` email
  of `dna.yaml`; `login` is for the reader.
- `filter` reads the id alone. An id not in the file is dropped, GitHub's own `MEMBER` or
  `COLLABORATOR` mark notwithstanding.
- `receive` then compares, without regard to case, the login with the event's: a difference gets a
  fixed reply. An email `dna.yaml` does not hold, read on the integration branch, gets another.
- **The approver's account** is the member's whose `team.members` entry holds the role `approver`.
- A file that is not valid JSON, has another `format`, lacks a key, or names an id or an email twice
  is a fault: the job fails, and nothing is launched.

## 6. What is heard

### 6.1 The filter

It reads the event, the pull request from the forge and the trust file, holds no secret, and drops:
- a comment that is not on a pull request;
- the listener's account's own comments and reviews, and anyone's the trust file does not name;
- a comment that asks nothing (§6.3);
- a pull request that is closed, whose head is in another repository or is the integration branch or
  the default branch, or that names no item, or two.

Whether a pull request is a fork's **must** be read from the pull request itself: for a review on
one, `workflow_run` names the base repository as the head's.

The completion of `pull-request-gate` passes for the projection alone (§10). The run **must** be a
`pull_request` run whose `head_repository` is this repository; its pull request is the open one of
this repository whose head is the run's commit, as the forge lists it. It is dropped when there is
none, and when the projection already names that commit and that item.

### 6.2 A review

The listener reads the two numbers of the run name; each **must** be digits alone. It then reads the
review from the forge under that pull request, and goes on only if the forge has it there, its
author is a member, and its state is "changes requested" or "approved" and still stands (neither
dismissed nor followed by a later review of the same member that approves or requests changes). The
`head_sha` of the first workflow's run **must** be the pull request's head or an ancestor of it, and
not a commit of the integration branch, read with the forge's comparison of two commits and not from
its list of a pull request's commits, which stops at 250: a run name forged on another branch or on
a fork comes from a commit that is not. A review on a commit the branch no longer has is dropped;
the README says to review again. Any other review is dropped, by `filter`, before the queue. An
inline comment and a review that only comments are not heard, a mention in them included; the README
says so.

A review the listener has marked (§6.6) is dropped too: the first workflow started again starts the
listener again, as a first attempt.

### 6.3 A comment

- **A command** is a comment whose first characters are `/wf`, followed by a space or its end: `/wf
  <verb> [<text>]`, one per comment, the text being all that follows. A comment that starts so is
  only a command; an unknown verb gets a fixed reply that lists the known ones.
- **A mention** is `@` and the listener's login, without regard to case, as a whole word: not part
  of a longer login, an email or a path; not in a quoted line, a code block, a code span or an HTML
  comment.
- Any other comment asks nothing.

### 6.4 What `receive` checks

`receive` first reads the pull request again and, for a review, the review, and applies the drops of
§6.1 and §6.2 to them, since the run may have waited long: the item is the one it names then. Then,
in this order, the first that fails deciding, each with the fixed reply of its reason unless it says
dropped:
1. an approval is the approver's account's, else it is dropped;
2. the comment or review was not handled before. One the listener has marked is dropped. One in the
   ledger with no mark of the listener's gets a reply that it is recorded and is not handled again,
   with the link to its `answer` line when the ledger has one;
3. it was not edited: the forge's `lastEditedAt` is empty. The event is no proof: a comment edited
   within about a second of its creation reaches the workflow already edited. `lastEditedAt` is read
   in one request with the text; one the forge no longer has counts as edited. The text used is the
   event's for a comment, the forge's for a review;
4. the login and the email (§5);
5. the pull request changes none of the **protected files**: `.wingfoil/`, `.github/`,
   `scripts/pull-request-gate.mjs` and `scripts/pull-request-conversation.mjs`, compared without
   regard to case. The change is read from git's objects, against every merge base with the
   integration branch (`git merge-base --all`), before WingFoil reads anything at the head: WingFoil
   follows a link in `.wingfoil/` and prints what it cannot parse. So on such a pull request no
   command and no approval is answered either;
6. the item exists at the pull request's head; its state is the one its last change of state gives
   there (`wingfoil memory history`);
7. a command is answered (§6.5), and an approval (§6.5); the checks below are for what may launch an
   agent;
8. the pull request is not parked (§7.2);
9. the item's state launches a role: `in-progress`, `developer`; `in-review`, `reviewer`;
   `product-owner` for both where `dna.yaml` has no such role. Any other state launches nothing;
10. an agent of `team.agents` executes that role, with an `email` and an `adapter`, and its email is
    no `team.members` email. `/wf park` and `/wf resume` pass checks 9 and 10 before their line is
    written;
11. a review has a text or an open thread (§7.1).

### 6.5 The commands, a reject and an approval

| Asked | Answer |
|---|---|
| `/wf status` | the projection's content (§10), as a reply |
| `/wf next` | the item's own steps, from the same reading. Never `workflow next` alone, which answers for the active run, whatever its item |
| `/wf bug <text>`, where it is known; `/wf dl <text>` | the ready `wingfoil memory add --type <type> --title=<text>`, to run from the integration branch, and the comment's link to cite as its source |
| `/wf park <reason>`, `/wf resume` | a line in the ledger (§7.2), at `in-progress` and `in-review` alone |
| a member's "changes requested" at `in-review` | the agent's run, and the ready `wingfoil memory reject <id> --reason=<text>`: the review's text, then its open threads, whichever exist. `publish` builds it from the ledger's `review` line and posts it whatever the run's outcome |
| a mention at `in-review` | the agent's run and, when a member's thread is open, the same command with the open threads alone, whatever the run's outcome |
| the approver's account's approval at `in-review` | the ready `wingfoil memory approve <id>` with its `--reason` (the review's text or, when it is empty or makes the command too long, the review's link), the commit to give it on, and that it is run in a clone of the item's branch; nothing is committed |

- `/wf bug` is known where `memory.yaml` declares the type `bug`; `/wf dl` uses the type
  `decision-log`. A command whose text is missing, whose text for `/wf bug` or `/wf dl` is over 200
  characters or holds no ASCII letter or digit (WingFoil names the file after it), whose type is not
  declared, or which the item's state does not allow gets a fixed reply that says so and writes
  nothing; so do a `/wf park` while parked and a `/wf resume` while not. An accepted one gets a
  fixed reply once its line is pushed.
- An approval by another member, or at another state, gets no command; the first is dropped, the
  second gets a fixed reply. An approval counts only if, from the review's commit to the pull
  request's head, nothing but the item's ledger and run log changed; else a fixed reply asks for a
  new review. A review's commit that cannot be read counts as changed.
- **The threads** are the open ones a member started: each with its file, its line, its first
  comment's text and its link. One edited by someone other than its author is left out, and named by
  its link. Each text is cut to 500 characters before it is quoted; when the command is still too
  long, its reason holds the links alone: for a review, the review's and then its threads'; for a
  mention, the threads'. When that is too long too, it holds one link: the review's or, for a
  mention, the pull request's. When an approve is too long, its reason is the review's link instead
  of the text. A command is too long over 60000 characters or 100000 bytes of UTF-8, as posted,
  quoting included: the forge takes 65536 characters in a comment, and Linux 131071 bytes in one
  argument or variable. A command is never cut. Characters are counted here as UTF-16 code units
  (JavaScript's `length`). The text of `/wf bug` and `/wf dl` is measured without the spaces around
  it, after the cleaning below and before the quoting; exactly 200, 60000 or 100000 is allowed. For
  a review, `publish` reads the text and the threads from the one line `receive` added in `B`, never
  from another line of the ledger. For a mention, `receive` hands on the finished command as an
  output, already within that limit.
- The script builds every command. A text from the forge enters it as one POSIX single-quoted
  argument, attached to its option with `=`; each `'` is written `'\''`, each line break (CR, LF,
  U+2028, U+2029) and each tab becomes a space, and the other characters of `Cc`, `Cf`, `Zl` and
  `Zp` are removed. An id enters a command or a path only if it matches
  `^(task|bug)-[0-9]+(-[a-z0-9]+)*$`. The command is posted in a code block whose fence is longer
  than any run of backticks in it, and the reply says that it is for a POSIX shell (sh, bash, zsh).

### 6.6 What the listener posts

- The first line of each comment is a mark the script writes, `<!-- wingfoil-conversation: <kind>
  <kind of source>:<id> -->`. The kinds are `reply`, `answer` and `projection`; the sources are
  `comment`, `review` and, for the projection alone, `pull-request` with its number. A mark counts
  only on the first line of a comment of the listener's own account that was never edited, or was
  last edited by that account (the forge's `editor`). The script never edits a comment that holds a
  command.
- **Text the script did not write** (the agent's answer, a pause's reason, a name read from the
  repository) is posted in a code block whose fence is longer than any run of backticks in it, under
  a line that names whose text it is, without its control and format characters, line breaks apart.
  So it shows no heading, link, image, mention or command of its own. The script's commands come
  before it, under their own heading; the README says to run only those.
- Only a text the script did not write is cut, never a command, when a comment is longer than the
  forge allows, with a link to the ledger's line.
- A comment that waits, or that a full queue lost, gets no reply; the README says so.

## 7. The ledger

### 7.1 Its lines

`docs/conversations/<item id>.jsonl` on the item's branch: UTF-8, one JSON object per line, only
ever added to.

| `kind` | Keys beside `format` (1) and `kind` |
|---|---|
| `comment` | `id`, `author`, `url`, `time`, `text`, `sha256` |
| `review` | the same, and `threads`: each `id`, `author`, `url`, `path`, `line`, `text`, `sha256` |
| `pause` | as `comment`; `text` is the reason |
| `resume` | as `comment`; `text` is empty |
| `answer` | `answers`, `text` |

- `id` is the forge's numeric id; `author` is `{ login, id, email }`; `time` is the forge's creation
  time, in UTC, as ISO 8601 ending in `Z`; `sha256` is the hexadecimal hash of `text` in UTF-8.
- `answers` is `comment:<id>` or `review:<id>`, since the two are numbered apart.
- A review with neither text nor open threads launches nothing, gets a fixed reply and is not
  recorded.
- The script writes every kind but `answer`, which is the agent's, one per run.
- A later version of the pack that changes the lines raises `format` and still reads format 1.
- The author's email is in the line, and so in the repository's history, as an approval's already
  is; the README says so.

### 7.2 The pause

The pull request is parked when the last `pause` or `resume` line of its ledger is a `pause`. The
pause holds after a reject. It takes its turn in the queue and cancels no run. While it holds, a
mention or a "changes requested" gets a fixed reply and is not recorded; the commands and the
approver's approval are answered.

### 7.3 Writing a line

- The script writes the line as git objects (a blob, a tree, a commit), never through the work tree:
  a branch can make the ledger a symbolic link, and a write through it, in the job that holds the
  token, lands outside the repository.
- It refuses, with a fixed reply, a ledger that is not a plain file or a folder of its path that is
  not a plain folder, and one with a line that is not of §7.1. The same holds wherever `receive`
  reads it: the event gets that reply, and nothing is launched or written. The projection then says
  that the ledger cannot be read.
- The commit's author and committer are the agent's name and email of `dna.yaml` (§8), and its
  message is `conversation: <kind> on <item id>`.
- It is pushed with `git push --force-with-lease=refs/heads/<branch>:<commit read>`, and **must**
  descend from that commit.
- **When the push is refused,** `receive` reads the branch again and makes every check of §6.4 again
  on the new head, three tries in all; then a fixed reply says that nothing was run. No agent runs
  on a line that is not on the forge.

## 8. The run

- `run` installs Node.js and the pinned WingFoil CLI, checks out the commit `receive` pushed and, in
  one step marked for the project, installs the agent's own program. The credential is given to the
  step that launches the agent alone, as `WINGFOIL_AGENT_CREDENTIAL`; the step exports it under the
  name the project set, checked against `^[A-Z_][A-Z0-9_]*$`.
- It launches `wingfoil agent execute --element <type>:<id> --role <role>`. The agent is the first
  of `team.agents` that has an `email` and an `adapter` and executes the role; git's identity is its
  name and email. The agent, the roles and `paths.runs` are read at the pull request's head, as
  `agent execute` reads them; check 5 of §6.4 makes them the integration branch's at the merge base.
  Its adapter must need no terminal (`launch.interactive.terminal: optional`). An agent's email that
  is also a `team.members` email launches nothing (§6.4, check 10).
- The agent reads the ledger's last line that is a `comment` or a `review`, does what the state
  allows, adds its `answer` line, and commits, as the directive says. The directive also says that
  the ledger replaces the handoff in the element, and that the agent writes no command for a person
  to run.
- The job hands its commits over as a git bundle from the pushed commit to its `HEAD`, the only
  thing `publish` reads of it. `publish` downloads that one artifact, by its name, into a new empty
  folder under `RUNNER_TEMP`, outside every checkout, since the download's own default is the folder
  of the checkout. It reads from it one file of a fixed name, which must be a plain file under a
  size limit the script states, and ignores the rest. Nothing of it is written into a checkout,
  sourced or run.
- **Its outcome** is the job's result, which GitHub gives, not a file. When the agent ends with an
  error, exceeds the job's time limit, or commits nothing, `publish` pushes nothing, whatever the
  bundle holds, and a fixed reply says so with the run's link. The comment stays in the ledger; no
  run is tried again by itself. An agent that ends well and writes no answer is refused by rule 11,
  and the reply says that no answer was written.
- **When `receive` or `publish` itself fails,** nothing more is posted: the job's failure is in the
  run's page. What was pushed stays, and the next event rewrites the projection (`publish`'s script
  writes it even when it fails, if it can); an answer pushed and not posted is read in the ledger.
  The member comments again; the README says so. One exception: when a reject is due (§6.5) and can
  be built, a failure of `publish`'s script before the run's commits are known to be pushed, a push
  the forge refuses included, still posts it, with a fixed sentence and the run's link; the job
  still fails. A step before the script's that fails, or a job that GitHub ends, posts nothing.

## 9. The push check

`publish` fetches the bundle's `HEAD`, with `--no-tags --no-recurse-submodules`, into a first bare
clone of the repository, which holds `B`, and from there, over `file://` with `fetch.fsckObjects`
on, into the clone where it is checked: git 2.43 does not apply that option to a bundle, and lets a
malformed tree through. A refusal of either discards the run. `B` is the commit `receive` pushed;
`H`, the one handed over, **must** be a commit, not a tag. No agent ran in either clone. `publish`
reads every commit after `B`, up to `H`: each commit on its own, so that a change undone by a later
one is refused too. The state is the one `receive` read, and the lease of rule 14 makes it still
true.

| # | Rule | Why |
|---|---|---|
| 1 | `run` succeeded and handed over at least one commit, within the limits the script states on the commits' number and size | an agent that failed did not finish its work; a run too large to read would end `publish` before it answers |
| 2 | `H` descends from `B` | history already on the forge is not rewritten |
| 3 | each commit has one parent, and no header but `tree`, `parent`, `author` and `committer`, each once | a merge brings in content no rule reads; an `encoding` header makes git show another text than the object holds. So a signed commit is refused too: the README says that the agent's commits are not signed |
| 4 | each commit's author and committer, name and email, are the agent's as `dna.yaml` gives them at `B`, read from the commit object, never through `.mailmap` | WingFoil takes an approval's author from git's identity |
| 5 | no commit message has a subject that starts with `wf(` or `workflow:`, or a line that starts with `Approver:`, `Reason:` or `WingFoil-`, without regard to case and to leading spaces. The subject is the one git gives (`%s`), which skips blank lines before it; a line ends at LF, CR or both. One exception: `WingFoil-Version` in a commit that changes the item's run log alone, as `agent execute` writes it | WingFoil reads operations, approvals and records from the message alone, with no state changed |
| 6 | each file added or changed is a plain file (mode `100644` or `100755`) | a link or a submodule points outside what is read |
| 7 | no protected file (§6.4) is touched, without regard to case | they decide what runs, and who is trusted |
| 8 | the item's own element is not touched | it may be under approval; the handoff goes in the ledger |
| 9 | under the folders WingFoil scans at `B`, at any depth (for each type of `memory.yaml`, the folder part of its `path` before the first `{`), no `.md` file is added, removed or renamed, and the frontmatter of none changes by a byte. The script stops when it cannot read the `path` of every type | a state moves only by a person's command, or a step's; a frontmatter can be written in forms that only a YAML reader tells apart |
| 10 | at `in-review`, only the item's ledger and its run log are touched | the work under review does not change |
| 11 | the item's ledger is only added to: one line in the whole run, an `answer` of §7.1 to the comment or review the run was launched for, its text not empty | in a run, the script alone writes for a member |
| 12 | no other item's ledger or run log is touched | one pull request carries one item |
| 13 | the item's run log is only added to, by at most one record, and `wingfoil agent list --past` reads it at `H` | one line WingFoil cannot read stops every later run on the item. Read last, only when rules 1 … 12 pass, since WingFoil then reads `H` checked out |
| 14 | the branch is still at `B` when `H` is pushed: `git push --force-with-lease=refs/heads/<branch>:<B>` | a person's commit made meanwhile wins; the run is never merged with it |

- One failed rule discards the whole run: nothing of it is pushed, and a fixed reply names each
  failed rule and its commit, and says that the comment stays recorded.
- A person's commit during the run, or a branch taken back, is only a moved branch: rule 14.
- At `in-progress` the agent may change any other file, the body of another element included.

## 10. The projection

One comment of the listener's account, found by its mark (§6.6) and updated in place, or written
when there is none. Nothing in it decides anything; `filter` reads only the commit and the item it
names (§6.1).

- **It says:** the commit it was read at; the item and its state; for each open run of a workflow
  that has a step on the item, that step and its role; who owes an approval, by name, never by
  email; whether an agent's run is under way, with its link and its start; whether the pull request
  is parked, and why. It ends with the time of the reading.
- **It is read** from `wingfoil workflow status --format json` at the pull request's head, checked
  out in full: the item's steps are the entries of each run's `frontier` whose scope names the item.
  An approval owed is in `pendingApprovals` when the methodology's run carries it, else in `ungated`
  with `ungatedRoutedTo`: both are read, for the item alone.
- **At the approved state** it says that the merge pack's `gate` and `merge` come next, and that no
  approval is owed before the merge, even though a bug at `resolved` is among the `ungated`.
- When no open run has a step on the item, it says so, and that a run started on the integration
  branch shows once that branch is merged into the item's.
- **The labels** are `wf:<phase>`, one for each distinct phase of those steps. The listener creates
  the ones it needs and removes the `wf:` labels that no longer hold; it touches no other label.
- **When:** by `receive`, at its start of a run and at the end of whatever launches none; by
  `publish`, at its end; and by `receive` at the completion of the merge gate, which then launches
  nothing, commits nothing and replies nothing. A cancelled run leaves "under way" until the next
  event; its link tells.
- A methodology's step that nobody recorded still shows, as WingFoil gives it: the comment reports
  WingFoil's reading and corrects nothing.
- On a pull request that changes a protected file it says only that, its `wf:` labels are removed,
  and WingFoil is not run on it.
- After the merge the comment and the labels are not updated; the README says so.

## 11. What it does not protect

Stated in the pack's README, each with what a project can do:
- **The agent's credential:** `run` executes the branch's code beside it. Whoever can push a branch,
  or an agent misled by a text it reads, can send it out, the posted answer included. The project
  uses a credential of its own for this, with a spending limit, that it can revoke.
- **A private repository on GitHub's free plan** has no environments: the secrets could only be the
  repository's, which whoever can push a branch can read. The listener is not to be used there.
- **A self-hosted runner** is not a clean machine for each job: the separation of §4 does not hold
  on it. **GitHub Enterprise Server** does not document `queue`: it is not covered.
- **The default branch:** whoever can change it can change the listener.
- **A repository of a personal account:** GitHub's fine-grained tokens do not work for a user who is
  only a collaborator of the repository, so the listener's account could only use a token that
  reaches every repository it can write to. The listener is for an organization's repository, the
  account a member of the organization, which may have to approve the token.
- **The listener's comments:** whoever can push a branch can edit or delete anyone's comments, the
  listener's included. A command is run only from a comment that GitHub does not show as edited;
  `/wf status` or a new review gives a fresh one.
- **The ledger's lines:** whoever can push a branch can write, by hand, a line in a member's name.
  The ledger is a record for the reader and the agent's input, never a proof of who said what: the
  comment at its `url` is.
- **The project's own CI** runs what the agent pushed at `in-progress` before a person reads it,
  with whatever secrets those workflows have. Workflows that run on item branches should have none,
  or keep them in an environment limited to protected branches.
- **The Actions cache:** no job of the listener uses it (§4), but `run` executes the branch's code
  in a run of the default branch, and that code may write a cache the project's other workflows
  read. A workflow that holds secrets or publishes should restore no cache.
- **A run cancelled:** whoever can push a branch can also cancel a run or delete a comment. A
  comment with no reply and no line in the ledger was not handled. A review is also lost, with no
  reply, when the branch is rewritten before `filter` reads it.
- **The approver's clone** holds the branch's content: WingFoil is run from the approver's own
  installation, not the branch's `node_modules`, and with no hook taken from the branch.
- **The queue:** GitHub does not keep the comments' order, and cancels a run past the hundred
  waiting. Anyone who can comment can start `filter`, which uses the project's runners; whoever can
  push a branch can fill a pull request's queue.
- **A pull request with a conflict:** a review on it starts no workflow, and the merge gate does not
  run. A comment is heard; the conflict is solved first.
- **The approver's push:** if the listener pushed meanwhile, the approver's push is refused, and an
  approve merged or rebased by hand is refused by the gate (spec-004 §6.4). So: `/wf park` first;
  wait until the projection shows the pull request parked and no run under way; take the branch in;
  approve and push. An approve whose push is refused is dropped from the clone and given again on
  the new head. The directive says the same.
- **After the approve** the listener commits nothing to the item's branch, its ledger included, or
  the gate would fail.

## 12. Amendments

Once this specification is `approved`, in plan-124's step 6, each with an Execution Note:
- **the charter:** Ships (the listener's files and three jobs; the ledger's kinds and how it is
  written; the push in another job than the agent's), Trust (the numeric id, the edited comment, the
  rules of §9, a head that is the integration or the default branch not heard), Adaptations
  (WingFoil reads operations and approvals from the commit message, not only the author's email),
  the projection (its content and when it is updated), the `/wf` commands (`/wf next`; the ready
  `memory add` of `/wf bug` and `/wf dl`, not the ingest's start; what the protected files stop), "A
  reject and an approval on the forge" (the reason's content; an edited thread left out; an approval
  by another member, or of an older content), the Directive (the approver's procedure of §11),
  Parameters (none), Commitments to adopters (no parameter; the trust file's format), Adoption (an
  organization's repository, the environments, the machine account, the token), Acceptance (the
  cases of §13), and the Open points 1 … 5 answered here;
- **spec-004 §5:** "a CI workflow on `issue_comment` and `pull_request_review`" becomes the
  workflows of §3, with a reference to this specification;
- **dl-049:** a note that names the change; its Decision stands, D3 naming the events and neither
  the files nor the jobs.

## 13. Checks

For the `author` phase, beside the charter's Acceptance. Offline, against the fake forge and the
fake agent:
- each check of §6.4 and each drop of §6.1, a fork's review whose event names the base repository
  and a forged run name included;
- the mention's and the commands' forms (§6.3), and the quoting (§6.5) run through a shell;
- each rule of §9 failing alone, and a change undone by the next commit; a commit whose message
  imitates an operation of WingFoil's; a bundle with a malformed tree, and one whose `HEAD` is a
  tag; an artifact that also holds a script and a git configuration; a good run whose run log `agent
  execute` committed, which passes;
- each command's refusals; a "changes requested" with a text and no thread, one with neither, and
  one whose run fails; a review superseded by the other kind, one replayed by a forged run name, and
  an approval on an older content;
- the trust file: unlisted, twice, invalid; no agent for the role; no answer written; a run past its
  time limit; a missing secret;
- a gate's completion already projected, one on an outdated commit and one from a fork at the same
  commit; another tool's label left untouched;
- a commit with an `encoding` header; a message that starts with blank lines, and one with a lone
  CR;
- a pull request closed, retargeted or renamed, and a review dismissed, while the event waited; an
  answer pushed and not posted, then its review replayed;
- `/wf park` with no agent for the role, and an agent's email that is a member's; a malformed ledger
  met by `/wf status`;
- a listener's comment edited by someone else, whose mark no longer counts; Markdown, a mention and
  a fence inside the agent's text, which show as plain text; threads past 500 characters; a command
  over the limit in characters alone and one in bytes alone; a reject reduced to links and then to
  one, for a review and for a mention; an approve's reason reduced to the link; and a text of `/wf
  bug` and of `/wf dl` at 200 characters, over 200, and with no ASCII letter or digit;
- the projection on a pull request that changes a protected file;
- a run with too many commits, with a commit of too many files or of folders nested without end, or
  with a text too large, refused by rule 1; a due reject posted when the run cannot be checked, when
  its check takes too long and when the forge refuses the push, the job failed; with no reject due,
  nothing posted; a push whose answer is lost, the branch at the run's commit, past it or not read;
- the token absent from every argument, from git's configuration and from WingFoil's environment; a
  retry on a repository that needs a credential to fetch;
- the ledger, or its folder, as a link; its push refused once, and three times (§7.3);
- the pause, its reason and its end; the agent failing after it answered;
- the projection at each state, a task's and a bug's, with one and two open runs, with none, and on
  a shallow clone;
- a mark in the agent's answer and in a member's comment, which counts for nothing;
- a second attempt of each job, which does nothing;
- the workflow files read as data: their events, permissions, environments, the group and its queue,
  each secret passed on, no forge text in a `run:`.

Live, at the first release, as the charter says: the environments' refusal, the queue and one
conversation from the comment to the merge.

## 14. Open points

| # | Point | Owner |
|---|---|---|
| S5-O1 | An input of `agent execute` for the request, which would replace the directive's instruction to read the ledger. | WingFoil, through F-060 |
| S5-O2 | The `handles` field, which would replace the trust file's login and email; the numeric id is to be asked for with it. | WingFoil, through F-058 |
| S5-O3 | The hundred-run limit of the queue is GitHub's word, not tried (plan-124 step 2). | the first live run that meets it |

## Execution Notes

- 2026-12-27: written under plan-124 step 3 from its outline, the approver's rulings and its step 2
  probes.
- 2026-12-27: amended after two independent reviews (dl-017), one for coherence and one for
  security, both "approve after amendments". Changed: the review that is heard (§6.2), the order of
  the checks (§6.4), the commands and the texts posted (§6.5, §6.6), how the run's commits reach
  `publish` (§8, §9), rules 4, 5, 7, 9 and 13 of §9, and what is not protected (§11). Two proposals
  were applied in another form: the first workflow's commit must be one of the pull request's, not
  the review's own, since a review can be given on an earlier commit; and rule 5 lets through the
  message `agent execute` writes for the run log.
- 2026-12-27: amended after the two re-reviews, both "approve after amendments", with the texts they
  proposed; both hold that no further one is needed. The largest: rule 3 refuses any other header in
  a commit, since an `encoding` header made the message git shows differ from the one the check
  read. The comparison of §6.2 was then tried on the probe repository: it accepts the genuine
  reviews' commits and refuses the forged one's and the fork's.
- 2026-12-29: amended while `approved`, on the approver's ruling of 2026-12-29 (plan-125, found by
  the review of task-136's Design): §6.5 gives a command's limit, in characters and in bytes, and
  what a reject's or an approve's reason becomes past it, and limits the text of `/wf bug` and `/wf
  dl`; §13 gains the cases. Before, a command under the forge's limit could pass Linux's limit on
  one variable, so that, for a mention, `publish` did not start, and a long text gave a `memory add`
  that fails. Tried on WingFoil 0.3.2 and in `sh` and `bash`; no approve or reject was run.
- 2026-12-29: independent review (dl-017) of `14d253a6`: approve after amendments; no blocker or
  major, one medium (how characters are counted and which form of the text is measured), four minor,
  one nit, all applied with the reviewer's text in the commit that records this note. No re-review,
  by the reviewer's own word.
- 2026-12-30: amended while `approved`, on the approver's ruling of 2026-12-30 (plan-125, found by
  the review of task-136's block (c)): §8 lets `publish` post a due reject when it fails before its
  push, which §6.5 asked and §8 forbade; rule 1 of §9 takes the script's limits on the commits; §4
  names `git ls-remote`; §11 names the Actions cache; §13 gains the cases. Before, what the agent
  handed over could end `publish` with an error, and the reject was lost. The cache's risk is
  reasoned, not tried.
- 2026-12-30: independent review (dl-017) of `eb5d12ff`: approve after amendments; no blocker or
  major on this text, one medium (§8's exception holds for the script alone, and until the push is
  known to be done), one minor (the cases of §13), one nit, all applied with the reviewer's text in
  the commit that records this note. No re-review, by the reviewer's own word.
- 2026-12-30: amended while `approved`, on the approver's ruling of 2026-12-30 (plan-125, found by
  the review of task-136's block (d), whose text it is): §8 says that `publish`'s script writes the
  projection even when it fails, as §10 allows. Wording only: no rule and no case of §13 changes.
