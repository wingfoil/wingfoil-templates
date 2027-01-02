---
id: task-136-the-governance-pull-request-conversation-pack-its-script-workflow-files-examples-and-preset-plan-125
type: task
title: "The governance/pull-request-conversation pack: its script, workflow files, examples and preset (plan-125)"
status: approved
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: "pack-governance-pull-request-conversation"
depends_on: ["task-135-the-fake-forge-speaks-conversations-and-a-fake-agent-answers-them-plan-125"]
tags: ["packs","governance","forge"]
---

## Context

plan-125 (`pack-cycle` › `author` of `pack-governance-pull-request-conversation`), points 2 and 3
and their rulings of 2026-12-28: the second of its three tasks, the pack whole. spec-005 fixes what
it does, the charter why; this task writes it, in four blocks, each red first by the tester (dl-058)
and reviewed on its own before the next starts.

**Not in this task:** the third task, the evidence, holds the end-to-end script, the `check:runs`
scenario, the adoption run's scenario and the runs by hand on 0.3.0 and 0.3.1 (plan-125 points 5 and
6); `first-release` holds the live run and the catalog's entries (point 7).

What exists (`main` at `7d39213a`):
- **The merge pack** `governance/pull-request-merge` 2.0.0, the model: its extras, the gate's script
  (Node.js, no dependency), its CI file, README, examples, presets and tests.
- **The stand-ins** (task-135): the fake forge with comments, reviews, threads, labels, comparisons
  and events; the remote that asks for a credential; the fake agent, with one misbehaviour at a
  time.
- **No file of this pack**, and no `schema/` change needed (spec-005 §1).

## Acceptance

1. **The structure** (block (a); spec-005 §3, the charter's Compatibility, Directive and Fragments):
   - `packs/governance/pull-request-conversation/pack.yaml`: format 3, `version: 1.0.0`, `formats`
     `dna`, `roles` and `directive`, each 1, `conflicts: []`, `requires: [base@^2,
     governance/pull-request-merge@^2]`, `requires_capabilities: [workflow-engine]`, no parameter,
     no conditional entry; the fragments `dna` (`paths.runs`) and `roles` (`global`), the directive
     `pull-request-conversation` (`Precedence: governance`) and the five extras of spec-005 §3;
   - the directive says all the charter's Directive paragraph lists, that what a member writes or
     quotes is untrusted (the charter's Trust), and what spec-005 §8 asks of the agent: the line it
     reads, its one `answer` line, its commit; it names what needs `software` as such;
   - the three workflow files as spec-005 §3 and §4 say: events, `permissions`, environments, the
     group and its queue, the attempt, the secrets passed by name, no cache, `persist-credentials:
     false`, the full history, a `timeout-minutes` on each of the four jobs of spec-005 §4 (GitHub
     takes none on `handle`, which calls the third file). They hold no logic: each of those four
     runs one subcommand of the script with its values in `env:`, beside the set-up steps, the
     artifact's upload in `run` and its download in `publish` (spec-005 §8), and the steps marked
     for the project; the first workflow's job only ends, and `handle` only calls. Each action is
     pinned by commit SHA with its version in a comment, those the merge gate's file uses at the
     same version;
   - the trust file, for the project to fill: `format` 1 and an empty `members`, so that nobody is
     heard until it is filled; the README shows the form of an entry;
   - the script as a skeleton whose four subcommands refuse, exit 1;
   - `README.md` (spec-002 §2, spec-004 §4) and `CHANGELOG.md`; the examples `base-only`,
     `with-kanban` and `with-scrum` under `tests/fixtures/examples/pull-request-conversation/`
     (`base@^2`; `software@^1` with `methodology/kanban@^1`; `software@^1` with
     `methodology/scrum@^1`; each with the merge pack `@^2` and this one, about a fictional project;
     `with-kanban` with an integration branch other than `main`); the preset
     `kanban-pull-request-conversation` as plan-125 point 3 gives it.
2. **Hearing and recording** (block (b); spec-005 §3.3, §4 … §7): `filter` and `receive`, with the
   trust file, the checks of §6.4 in their order, the ledger written as git objects and its push
   retried, the marks, the fixed replies, the commands and their quoting. Left to block (d): `/wf
   status` and `/wf next`, until then refused by name in a fixed reply; the merge gate's completion,
   until then dropped by `filter`; and every update of the projection and its labels, by `receive`
   here and by `publish` in block (c).
3. **The run and the push check** (block (c); spec-005 §8, §9): `run` and `publish`, with the
   bundle, its two clones, the fourteen rules, the reject command posted whatever the run's outcome,
   and the agent's text posted as plain text.
4. **The projection** (block (d); spec-005 §10): the comment and the `wf:` labels, updated by
   `receive` and `publish` at each moment §10 names, `/wf status`, `/wf next` and the merge gate's
   completion; the tests of (b) and (c) that this changes are named, and its review reads the
   changes made to `filter`, `receive` and `publish` too. Then the README is read again, whole,
   against the finished script.
5. **The script:** Node.js 22 with no dependency, `npm run lint` passing with no change of
   `eslint.config.mjs`. It calls git, `gh` and the WingFoil CLI, each with an argument array and
   never through a shell. Beside the script's own process, the forge's token is in the environment
   of the processes spec-005 §4 names and of no other; the agent's credential is given to the step
   that launches the agent alone (§8).
6. **The README** states every limit spec-005 sends to it (§6 … §11), what the project supplies (the
   charter's Adoption) and "Sources and adaptations", with no WingFoil command in code (spec-002
   §2.3). This task lists each claim with the check that holds it; one that waits for the evidence's
   task or the first release's live run is named so in that list, and the README says that the
   pack's checks do not cover it yet, citing no task. The reviews read the list, and the approver at
   the approve.
7. **The tests**, red first by the tester, block by block, in files of their own:
   - a table in this task: each item of spec-005 §13's offline list, each check of §6.4 and each
     rule of §9, and the test that holds it; an item that needs the whole flow, from the comment to
     the merge, names the evidence's task instead, with the reason, and the block's review confirms
     it; what one job hands to the next is tested here, from that job's outputs or its bundle;
   - each refusal tested failing alone, with a case beside it that passes;
   - the quoting of §6.5 run through `sh` and `bash`, and `zsh` where it is installed, the run
     saying when it is not;
   - the workflow files read as data, and their steps' commands run by the tests as written there;
   - a call the fake forge lacks, or serves otherwise than GitHub, is changed here with its contract
     test first (plan-125 point 4), and stated.

   Each block's red run is recorded with its command and failing count (dl-018).
8. **The reviews** (dl-017): each block by an independent reviewer before the next block starts;
   those of (b), (c) and (d), and of (a)'s workflow files, read them as an attacker would. Then one
   review of the whole.
9. **The compositions:** the three examples and the preset validate with no warning on 0.3.0 and
   0.3.2 (`npm run validate`).
10. **What does not change:** no file under `src/`, `schema/`, `.wingfoil/` or `.github/`, nor
    `catalog.yaml`, `CATALOG.md`, `catalog-index.json`, `llms.txt`, `compat.yaml`,
    `eslint.config.mjs`, `package.json`, the lockfiles, the published packs and presets. The counts
    the existing tests take on this repository that move are measured and stated (dl-018).
11. **What stops the task** and goes to the approver when found (plan-125 point 7, dl-019): a change
    of spec-005, of the charter's rules or of `src/`; a criterion that cannot hold as written.
12. **Checks** (`kanban-delivery` › `review`, dl-039): on the frozen commit, the branch's CI
    `success` with each job's duration, none over 22 minutes (a miss goes to the approver before the
    merge); dl-039's local list from a clean working tree, each exit 0; `npm run check:packs`, `npm
    run check:pins` and `npm run check:texts -- --base origin/main` exit 0.
13. **Delivery:** the work on `task/task-136-<slug>` from `main`, in a worktree of its own; the
    hooks never bypassed; the privacy check of the branch's diff recorded; merged with `--no-ff` on
    the approver's OK; `main` pushed by the approver, its CI read in plan-125's notes; then
    `approved → done`.

## Design

**Reads of the start** (2026-12-29, WingFoil 0.3.2, git 2.43.0, `gh` 2.45.0): `agent execute` works
on a detached `HEAD` and commits its run log there; `memory history` of an unknown id gives `{
"error" }`, exit 1; `dna show --format json` gives the team and `paths.runs`; no command gives the
`path` of a Memory type, so the script reads it from `memory.yaml` (D8). `agent execute` takes the
first agent with an adapter that executes the role, while spec-005 §8 wants one with an email too:
the script names the agent it chose with `--agent`, so that the two never differ.

**D1. The files.** The pack's, as spec-005 §3 and criterion 1 name them. The tests, each block's in
files of their own, so that the shards share them:

| File | Block | Holds |
|---|---|---|
| `tests/pull-request-conversation-pack.test.ts` | a | the pack, the compositions, the workflow files, the README's extras, the skeleton |
| `tests/pull-request-conversation-filter.test.ts` | b | `filter` |
| `tests/pull-request-conversation-receive.test.ts` | b | the checks of §6.4, the ledger, its push |
| `tests/pull-request-conversation-receive-ledger.test.ts` | b | how the ledger is found, the refs, the output `left`, what stops `receive` before its push |
| `tests/pull-request-conversation-commands.test.ts` | b | the commands, their quoting, the texts posted |
| `tests/pull-request-conversation-run.test.ts` | c | `run`, and `publish` around it |
| `tests/pull-request-conversation-check.test.ts` | c | rules 1 … 9 of §9 |
| `tests/pull-request-conversation-check-ledger.test.ts` | c | rules 10 … 14, a discarded run's reply |
| `tests/pull-request-conversation-publish.test.ts` | c | rule 1's limits, a failure of `publish`, a push whose answer is lost |
| `tests/pull-request-conversation-projection.test.ts` | d | the projection's text, `/wf status`, `/wf next`, the comment, the labels |
| `tests/pull-request-conversation-projection-when.test.ts` | d | when it is written, its failures, protected files, the merge gate's completion |
| `tests/pull-request-conversation-projection-fails.test.ts` | d | a commit that cannot be read, the time limits, the label races |
| `tests/support/conversation-projection.ts` | d | what these files share |
| `tests/support/conversation-run.ts` | c | what `run` and `publish` start from, and an agent's commits |
| `tests/support/shells.ts` | b | the shells the quoting is run through |
| `tests/support/conversation-check.ts` | c | the projects and cases the two files on §9 share |
| `tests/support/conversation-project.ts` | b | the fixture: a composed project, its origin, the forge, the jobs' environment |

The fixture project is composed once for a file, from the `with-kanban` example, and copied for each
case.

**D2. The workflow files.** `pull-request-conversation-review.yml`, name
`pull-request-conversation-review`: one job, `end`. `pull-request-conversation.yml`, name
`pull-request-conversation`: `env` at its top holds what the project sets, `CONVERSATION_LOGIN`,
`CONVERSATION_BRANCH`, `WINGFOIL_VERSION` and `AGENT_CREDENTIAL_NAME`; its jobs are `filter` and
`handle`. `pull-request-conversation-run.yml`, name `pull-request-conversation-run`, on
`workflow_call`, with the inputs `number`, `kind`, `source`, `login`, `branch`, `wingfoil_version`,
`credential_name`, all strings and required, and the two secrets, not required so that the script
names a missing one.

- Each of the four jobs has `if: github.run_attempt == 1` with its own condition, and the script
  checks the attempt again. `handle` runs when `filter`'s `number` is not empty; `run` when
  `receive`'s `launch` is `true`; `publish` when it is and `always()`.
- Steps, in this order: Node.js 22.21.0 (`package-manager-cache: false`); but in `filter`, the
  WingFoil CLI (`npm install --global`); in `run`, the project's step; a checkout of the default
  branch in `listener/`, which gives the script; but in `filter`, one of the repository in
  `repository/`, `run`'s at `receive`'s commit; the subcommand, run in the workspace as `node
  listener/scripts/pull-request-conversation.mjs <subcommand>`.
- `run`'s project step is marked and ends with an error until the project writes it: a missing agent
  is then seen at once. It stands before the checkouts, so it runs nothing of the branch's.
- `run` uploads the one file `run.bundle` with `actions/upload-artifact` 7.0.2
  (`cf430e030ddbb5b0abf93d22962f4752f3646cd9`), as `conversation-run`, kept one day, an error when
  it is not there; `publish` downloads it with `actions/download-artifact` 8.0.2
  (`9000827ccba6bdab643e8b6fd33ac0654aef8333`) into `${{ runner.temp }}/conversation-run`, only when
  `run` succeeded, and goes on when the download fails or takes over 3 minutes: rule 1 then refuses.
- `timeout-minutes`: `filter` 5, `receive` 15, `run` 60 and marked, `publish` 25: the download's 3,
  the check's 8 and the projection's 6 leave the rest for the set-up, the checkouts, the push and
  the comment.

**D3. The script's interface.** `node pull-request-conversation.mjs <filter|receive|run|publish>`.
It reads only its environment and the event's file, never its arguments beyond the subcommand. Exit
0: done; a drop, a fixed reply, a discarded run and `run`'s failure reported by `publish` included.
1: a fault of the project's or of the run (the trust file, a `memory.yaml` or `dna.yaml` that cannot
be read, the agent's error, no commit). 2: the environment (a variable, a secret, a program, git,
the forge, a shallow clone). It prints its own words, ids and SHAs, never a text of the forge's or
the repository's, which GitHub could read as a command of the log; `run` prints
`::stop-commands::<random token>` before the agent starts, and never the token's end mark: what the
agent leaves running could write after it. GitHub's runner reads the commands of each step anew, so
the stop ends with the step.

| Variable | Read by | Is |
|---|---|---|
| `GITHUB_EVENT_NAME`, `GITHUB_EVENT_PATH`, `GITHUB_REPOSITORY`, `GITHUB_RUN_ATTEMPT`, `GITHUB_OUTPUT`, `GITHUB_SERVER_URL`, `GITHUB_RUN_ID`, `RUNNER_TEMP` | as needed | GitHub's own |
| `CONVERSATION_LOGIN`, `CONVERSATION_BRANCH` | `filter`, `receive`, `publish` | the listener's login, the integration branch |
| `CONVERSATION_NUMBER`, `CONVERSATION_KIND`, `CONVERSATION_SOURCE` | `receive`, `publish` | the pull request; `comment`, `review` or `gate`; the comment's or review's id, or the gate's commit |
| `CONVERSATION_REPOSITORY` | all | the folder of the repository's checkout; in `filter`, `listener` |
| `CONVERSATION_COMMIT`, `CONVERSATION_ITEM`, `CONVERSATION_ROLE` | `run`, `publish` | `B`; the item's id; the role |
| `CONVERSATION_AGENT`, `CONVERSATION_CREDENTIAL_NAME` | `run` | the agent's name in `dna.yaml`; the variable it reads its credential from |
| `CONVERSATION_HEAD_BRANCH`, `CONVERSATION_STATE`, `CONVERSATION_REJECT`, `CONVERSATION_LEFT`, `CONVERSATION_RUN_RESULT` | `publish` | the item's branch; the state `receive` read; a mention's ready reject, or empty; the threads left out, or empty; `run`'s result |
| `GH_TOKEN` | `filter` | GitHub's default token |
| `WINGFOIL_FORGE_TOKEN` | `receive`, `publish` | the forge's token |
| `WINGFOIL_AGENT_CREDENTIAL` | `run` | the agent's credential |
| `CONVERSATION_CHECK_SECONDS` | the tests | the time the check's process has; unset, 480 |
| `CONVERSATION_PROJECTION_SECONDS` | the tests | the time the projection's reading has; unset, 300 |
| `CONVERSATION_WINGFOIL_CLI` | the tests | the CLI's JavaScript entry, as the gate's `GATE_WINGFOIL_CLI`; unset, `wingfoil` on `PATH` |

- **`filter`'s outputs:** `number`, `kind`, `source`, all empty on a drop; and `login`, `branch`,
  `wingfoil_version`, `credential_name`, handed on by the file.
- **`receive`'s outputs:** `launch` (`true`, or empty), `commit`, `head_branch`, `item`, `state`,
  `role`, `agent`, `reject`, `left`. Each is one line; a value with a line break is a fault. They
  are written at the end, `launch` last. `left` holds the links of the threads left out of a
  launched run (spec-005 §6.5), a space between two: the first 20, then `+<n>` for the `n` others;
  `publish` names them.

**D4. The processes.** One function runs a program with an argument array, no shell, in an
environment built for it: `clean`, without `GH_TOKEN`, `GITHUB_TOKEN`, `WINGFOIL_FORGE_TOKEN` and
`WINGFOIL_AGENT_CREDENTIAL`, by default; the agent's has not `GITHUB_OUTPUT`, `GITHUB_ENV`,
`GITHUB_PATH`, `GITHUB_STATE` and `GITHUB_STEP_SUMMARY` either. `gh` gets the token as `GH_TOKEN`,
with `GH_REPO`. A `git fetch`, `git push` or `git ls-remote` that reaches the forge gets it as
`WINGFOIL_FORGE_TOKEN`, with `GIT_TERMINAL_PROMPT=0` and, as arguments, `-c credential.helper=` and
`-c credential.helper=!f() { echo username=x-access-token; echo "password=$WINGFOIL_FORGE_TOKEN"; };
f`: the argument names the variable, never its value. The remote's address is the checkout's
`origin`. Every process gets `GIT_LFS_SKIP_SMUDGE=1`: GitHub's runners have Git LFS, which would
otherwise read its server's address from the branch. The README says that WingFoil reads the LFS
pointers as they are.

Every ref is written in full (`refs/remotes/origin/<branch>`, `refs/heads/<branch>`) and resolved
once to a commit; from there the script uses the commit alone, in git and in the forge's
comparisons. What the script fetches goes into refs of its own, `refs/conversation/<n>`, never into
`refs/remotes/origin/`: there a branch named `HEAD` is written through the checkout's symbolic ref
into another branch's. No tag is ever read, since a checkout with the full history brings the tags
too and a tag can be named `origin/<branch>`. Every fetch of the script's has `--no-tags
--no-recurse-submodules`, and the git commands that hold the token have `-c gc.auto=0 -c
maintenance.auto=false`, so that no maintenance outlives them with it.

**D5. `filter`.** The event's kind, then the drops of §6.1 … §6.3. The trust file and the default
branch's name come from git and from the event (`repository.default_branch`). A review passes when
the comparison of the pull request's head with the first workflow's `head_sha` says `identical` or
`behind`, and that of the integration branch with it says `ahead` or `diverged`. A later review is
one submitted later (`submittedAt`) or, at the same time, later in the forge's list, whose order
GitHub does not document. A gate's run takes
the pull requests of its commit as the forge lists them, open, of this repository, their head that
commit; of more than one, the one into the integration branch, then the lowest number. The item is
read as the merge gate reads it, from the title, then from the `Implements:` line. Its id may be the
short one there, so it is compared with the projection's full one as the merge gate compares two:
equal, or one the other's prefix up to a `-`. The pull request's base is not read otherwise: one
into another branch is heard the same way.

**D6. `receive`.** Its folders are under `RUNNER_TEMP`: two worktrees of the checkout, detached, one
at the integration branch, for `dna.yaml`, and one at the pull request's head, made only once check
5 passed. A head with no merge base with the integration branch fails check 5, as if it changed
every protected file, with a reply of its own; `git merge-base` exiting otherwise than 0 or 1 is
exit 2. The id's form is checked with check 6; the README names it. Before the first
worktree the script writes `* !filter !working-tree-encoding !ident !text !eol !crlf` in the
checkout's `info/attributes`, which wins over a `.gitattributes` of the branch: WingFoil reads the
bytes that check 5 judged (`run`'s checkout, block (c), needs the same). The ledger that check 2
reads is `<ref>.jsonl`, `ref` being the id as the pull request gives it, or the first `.jsonl` whose
name is an id's (§6.5) and starts with `<ref>-`, or with `<ref>` when it has a slug, which may be
cut; after check 6 it is `<id>.jsonl` alone, and check 2 is made again on it when it is another
file: a number in another form (`task-1` for `task-001`) is found only then. A try is: fetch both
branches, the drops, the checks in §6.4's order, the line written with a temporary index
(`GIT_INDEX_FILE`), `commit-tree` and the push. Three tries.

**D7. What is posted.** The first line is the mark; then, when there is one, `### Command` with what
it is for, "for a POSIX shell (sh, bash, zsh)", where it is run, and the command in its block; then
the script's words; then "The agent's text, posted as it is, not to be run:" and its block. Where:
"in a clone of the item's branch", with the commit it is given on, for `memory approve` (the head)
and `memory reject` (the branch's head once `publish` has pushed or refused); "in a clone of the
integration branch", with no commit, for `memory add`, followed by "Cite as its source: <the
comment's link>". An approve is introduced by the item it approves, "It approves <id>", since a pull
request's title can change after the review.

A value stands in one of the script's sentences only when it matches its form: an id (spec-005
§6.5), a commit (40 hexadecimal digits), a rule's number, a role or a type of the script's own list,
a state `^[a-z][a-z0-9-]{0,39}$`; a state of another form is written `an unknown state`. A link is
the forge's own, which the script checks to start with the server's address and to hold no space or
control character. Every other value (a file's name, a line of the ledger, a name) is never in the
sentence: it follows it in a block, under "From the repository, not to be run:", made as spec-005
§6.6 says. A list (files, rules' lines, threads left out) shows its first 20 entries, each cut to
200 characters, then `and <n> more`.

The fixed replies, each holding this text (`…` a value, by that rule):

| When | Text |
|---|---|
| already in the ledger, no mark | `This is already recorded in the ledger and is not handled again.`, then `Its answer: <link>` when the ledger has one |
| edited | `This was edited, or can no longer be read, so it is not handled. Write a new one.` |
| the login | `The trust file names another login for this account.` |
| the email | `The trust file's email for this account is not a member of dna.yaml.` |
| protected files | `This pull request changes a protected file, so nothing is handled on it.` and the files in the block |
| no common history | `This branch shares no history with the integration branch, so nothing is handled on it.` |
| the id's form | `The item's id holds a character the listener does not accept, so nothing is handled on it.` |
| no such item | `No item … at the head of this pull request.` |
| parked | `The pull request is parked. /wf resume lifts the pause.` |
| the state | `The item is at …, where no agent answers.` |
| no agent | `No agent of dna.yaml with an email and an adapter executes the role ….` |
| the agent's email | `The agent's email is also a member's in dna.yaml, so it launches nothing.` |
| an empty review | `The review has no text and no open thread of a member, so there is nothing to answer.` |
| an unknown command | `Unknown command. The commands are: /wf status, /wf next, /wf bug, /wf dl, /wf park, /wf resume.` |
| no text, no type, the state | `/wf park needs a text.` · `This project has no type ….` · `/wf … is accepted at in-progress and in-review; the item is at ….` |
| the text of `/wf bug` or `/wf dl` | `/wf … needs a text of at most 200 characters, with a letter a-z or a digit.` |
| the pause | `Parked.` · `Resumed.` · `The pull request is already parked.` · `The pull request is not parked.` |
| an approval at another state | `The item is at …, so there is nothing to approve.` |
| an approval on an older content | `The content changed after this review. Give a new review of the current head.` |
| the ledger | `The item's ledger cannot be read: line <n>.` or `… it is not a plain file.` |
| three pushes refused | `The line could not be pushed, three times: the branch moved, or the forge refuses the listener's push. Nothing was run.` |
| the run failed | `The agent's run did not finish well, so nothing of it was pushed. It is recorded; write again to ask again.` with the run's link |
| refused | `The run was discarded: nothing of it was pushed. The comment stays recorded.`, a line for each rule, `Rule <n>, <commit>: ` and the rule's own words, the files in the block; when rule 11 fails for want of a line, also `No answer was written.` |
| the branch moved | the same, with `Rule 14: the branch moved during the run.` |
| `publish` failed, a reject due | `The run could not be checked or pushed: the job failed. The comment stays recorded.` with the run's link |
| the push's outcome unknown, a reject due | `It is not known whether the run's commits were pushed: the job failed. The comment stays recorded.` with the run's link |
| a thread left out | `Left out, edited by someone other than its author: <link>` |
| a text cut | `Cut here; whole in the ledger: <link>` |

Until block (d), `/wf status` and `/wf next` get `/wf … is not available yet.`

**D8. `publish`.** `run` hands over `RUNNER_TEMP/conversation-run/run.bundle`, made by `git bundle
create <file> <B>..HEAD`. `run`'s result other than `success` gets the text of a failed run. After a
success, these are rule 1, posted as `Rule 1: …`: the file absent, not plain, over 50 MiB, not
starting with `# v2 git bundle` or `# v3 git bundle`, refused by either fetch, with a `HEAD` that is
not a commit (`git cat-file -t`), or with a `HEAD` equal to `B`. In the first clone
`refs/heads/wingfoil-conversation-base`, which no default branch stands in the way of, is set to
`B`, fetched from the forge when the checkout no longer has it, before the second is cloned from the
first over `file://`; the bundle's `HEAD` is then fetched as `refs/run/head` into the first and from
there into the second. So `fsckObjects` judges the run's objects alone, not the project's history.
The first is cloned from the checkout, which no object of the run enters before the push; the push
starts from the second, to the address of the checkout's `origin`. No program of the script's reads
`refs/replace/`.

The item's own element (rule 8) is the file `wingfoil memory history <id>` names at `B`, or a `.md`
file, in a folder WingFoil scans, whose name is the id's; when WingFoil cannot tell it at `B`, the
fault is the project's, exit 1. A frontmatter goes from its opening line, blank lines before it
included, to the closing line; as WingFoil reads it, a `---` right after the opening line does not
close it; with none, it is the whole file. A submodule in an element's place, before or after, fails
rule 9. A ledger or a run log whose mode changes is not only added to. An answer with nothing but
spaces and characters of `Cc` and `Cf` is empty. A run whose files git cannot write at `H`, though
it can at `B`, fails rule 13, and the reply says so. When `agent list --past` fails at `H`, it is
read at `B` too: a failure there is the project's, exit 1.

**The limits of rule 1:** a run hands over at most 100 commits, counted before anything else is read
of them; the names of all the files and folders of each commit, as `git ls-tree -r -t -z
--name-only` gives them, take at most 64 MiB, and so does what `git diff-tree` says of it; a
commit's object takes at most 1 MiB; a ledger, a run log or an element the check reads, at most 16
MiB. `-t` is needed: without it, folders that hold only empty folders are walked without end and
print nothing. `git ls-tree` runs before `git diff-tree`, since it writes as it reads and stops at
the limit, while the other gathers all first and a tree that repeats itself would fill the memory.
`receive` holds the ledger, its own new line included, to the same limit, before it records
anything: `The item's ledger cannot be read: it is over 16 MiB.` Past a limit the check ends there:
`Rule 1: the run handed over more than 100 commits.`, `Rule 1, <commit>: it holds too many files.`
or `Rule 1, <commit>: it holds a text too large to read.`

**The check's own process:** the script takes and checks the commits in a second process of its own,
without the forge's token, and ends it, with SIGKILL, after 8 minutes; the programs that process
starts end by then too, each with the time that is left; what git itself started may go on, without
the token, until GitHub ends the job, and `publish` does not wait for it. That process ending in any
way but with an answer or with failed rules, for want of time or of memory included, is a failure of
`publish` before its push. The first process alone builds the reject, before it starts the other,
and alone pushes and posts. The second is the script itself with the subcommand `check`, which no
workflow calls: it reads what it is given on its input and answers in JSON on its output; its exit
is D3's.

**A failure of `publish` before its push,** of whatever kind, a push the forge refuses while the
branch is still at `B` included: when a reject is due and can be built, one comment with the mark
`reply` holds it, then `The run could not be checked or pushed: the job failed. The comment stays
recorded.` and the run's link, then the threads left out; the job ends with the failure's own exit.
A mention's reject comes from `receive`'s output, so it needs neither `B` nor the ledger. With no
reject due, or once the commits are known to be pushed, nothing is posted.

**After a push that did not succeed** the branch is read again. At `H`, or at a commit that descends
from `H` (the branch is fetched to tell), the run is pushed, and the reply is the answer's. At `B`,
the forge refused it. At any other commit, or with no branch, it is rule 14. When the branch cannot
be read or fetched, it is a failure whose sentence is `It is not known whether the run's commits
were pushed: the job failed. The comment stays recorded.`

In every reply the command names the branch's commit, or `B` when the branch is gone or cannot be
read: that reading alone never makes `publish` fail. A step before the script's that fails, or a job
that GitHub ends, still posts nothing: the limits and the check's own process keep a run from it.

A reply has one comment: the command first, then the script's words, then one block of a text the
script did not write, the only part that is cut. Beside a command near its limit the script's own
lists show less than 20 entries. In the agent's text a line break of any form becomes LF and a tab
four spaces.

The checks read raw commit objects (`git cat-file`), `diff-tree --raw -z` and blobs as bytes. The
rules run in order and all their failures are named, but: a failure of 1 or 2 ends the check, and 13
runs only when the others pass.

**The types' paths** come from a strict reader of `memory.yaml`: under the top-level `types:`, each
key at two spaces is a type, and its `path:` at four a plain or quoted scalar, not `null` or `~`. A
type without one, and a tab, an anchor, an alias, a tag or a flow mapping on a type's own line or
its `path:` line, is a fault; what is deeper is not read. The reader is written in block (b): `/wf
bug` and `/wf dl` read the types with it, and `receive` runs it before it writes a line in the
ledger, so that the fault is found before the comment is recorded.

**D9. The projection.** Whoever writes it first fetches the branch and makes check 5 of spec-005
§6.4 on the commit it is to be read at, `publish` included; only then is that commit checked out.
Its first line after the mark is the script's, `Read at <commit, 40 digits>, for <item id>.`, which
`filter` reads, and its last `Read on <time>.`. What comes from the repository (steps, roles, names,
the pause's reason) is in one block, under "As WingFoil reads it:". It is written anew each time,
whole. On a pull request that fails check 5 the first and last lines stay, with the id as the pull
request gives it, and between them that sentence alone. A phase that is not
`^[a-z0-9][a-z0-9-]{0,46}$` gets no label, and the block still shows it. A label is created with the
colour `ededed` and one description, by which nothing is decided. The same content, without the
projection's mark, answers `/wf status`; `/wf next` gives the steps alone.

**What it reads.** `wingfoil workflow status --format json` in a worktree of that commit. The whole
reading, git's and WingFoil's, has 300 seconds at most, or those of
`CONVERSATION_PROJECTION_SECONDS`, which the tests alone set, and the writing of the comment and its
labels 60. The item's steps are the entries of each `open[].frontier` whose `scope.element` has the
item's type and id. An approval owed is an entry of `pendingApprovals` whose `awaiting.elements`
holds the item, by the names of `awaiting.routedTo`, or the item among `ungated`, by the names of
`ungatedRoutedTo`; an entry with no name says `nobody holds the approver's role`. No email is ever
shown. The state is `memory history`'s, as check 6 reads it; at `approved` for a task and `resolved`
for a bug the comment says `The merge pack's gate and merge come next. No approval is owed before
the merge.` and names no approval.

**Its text,** after the first line: `The item is at <state>.`; then `The agent is working: <link of
the run>, since <time>.` or `No agent's run is under way.`; then, at the approved state, its
sentence; then `The pull request is parked.` when it is; then, with no step, `No open run of a
workflow has a step on this item. One started on the integration branch shows once that branch is
merged into this one.`; then the block, a line for each step, `Step: <workflow> › <phase>, role
<role>`, for each approval owed, `Approval owed by: <names>`, and for the pause, `Parked: <reason>`;
then the last line. `/wf status` gives all but the mark; `/wf next` the block's `Step:` lines or the
sentence for none. A block that is too long is cut with `Cut here.`, or, with a pause, `Cut here;
the pause's reason is whole in the ledger: <link of its line>`. When check 5 or 6 fails, its
sentence of D7 stands alone between the first and the last line, without the files, and the item has
no step, so no label. A ledger that cannot be read hides the pause alone: its sentence of D7 is
added.

**When.** `receive`, launching a run: after its line is pushed, with the run under way, its link
`GITHUB_RUN_ID`'s and its start the time of writing. `receive`, launching none, after its reply;
`publish`, after its reply, at the branch's commit as it is then, also when it ends with a failure.
A dropped event updates nothing, nor does a branch that is gone. When WingFoil or git cannot read
the commit, the comment holds `Not read at <commit>, for <item id>.` (the id as the pull request
gives it; `Not read, for <item id>.` when git cannot give the commit), the sentence on the run, `The
item, its steps and its pause cannot be read at this commit.` and the last line, so that no older
reading stands for this one; the labels stay as they are, and it counts as not written. A projection
that cannot be written never stops a launch and never takes back a reply: at a launch it is said in
the log alone; elsewhere the job ends with that failure, unless it already ends with another. The
comment is written before the labels.

**The merge gate's completion.** `filter` hears a `workflow_run` named `pull-request-gate`,
completed, whose `event` is `pull_request` and whose `head_repository` is this repository, and gives
the kind `gate` with the run's commit as the source; it drops it when the pull request's projection
already names that commit and that item. `receive` reads the pull request again, writes the
projection at the head as it is then, and nothing else: no reply, no line, no launch, whatever it
finds; a pull request it would drop is dropped.

**The comment and the labels.** The projection is the first comment with the mark `<!--
wingfoil-conversation: projection pull-request:<number> -->` that counts by spec-005 §6.6; it is
changed in place, else a new one is written. The labels wanted are `wf:<phase>` of the item's steps,
each once. Names are compared without regard to case, as GitHub does. One the pull request lacks is
added, created first when the repository lacks it; each label of the pull request that starts with
`wf:`, without regard to case, and is not wanted is removed from it, never deleted from the
repository. No other is touched. A label somebody else creates or removes meanwhile is no failure.
On a pull request that changes a protected file all its `wf:` labels are removed.

**D10. The examples and the preset.** `base-only` is Petrel Atlas on `main`; `with-kanban` Kittiwake
Rides on `trunk`, `wip_in_review` 2; `with-scrum` Guillemot Ledger on `main`: the merge pack's own
fictional projects, with this pack added.

## Execution Notes
<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-29: added under plan-125 step 4; `pack` and `depends_on` filled by editing the draft
  (W-02).
- 2026-12-29: independent review (dl-017) of `ffd5bd7f`: approve after amendments; no blocker, one
  major (criterion 1 asked of the workflow files what GitHub or spec-005 do not allow: a time limit
  on a job that calls a file, one subcommand in every job, no artifact step), four medium (what
  waits for block (d); the directive's two missing rules; the README's claims and their list; the
  boundary with the evidence's task), five minor, two nits, all applied in the commit that records
  this note. A re-review of criteria 1, 2, 4 and 6 (`engine-practice` rule 6).
- 2026-12-29: re-review of `c401cbb9`: approve; no blocker, major or medium, one minor (criterion 7:
  only what needs the whole flow goes to the evidence's task), applied in the commit that records
  this note. No further re-review, by the reviewer's own word.
- 2026-12-29: the Design's independent review (dl-017) of `ea0716f8`, for coherence and as an
  attacker: approve after amendments. One blocker (a state or a file's name of the branch posted in
  the script's own words, where it could forge a command), three major (a tag read in place of a
  branch; a head with no merge base; the projection read by `publish` on a head not checked), six
  medium, six minor. All applied in the commit that records this note but one, which touches
  spec-005 and waits for the approver: a command's limit in bytes, and what an approve's or a
  `memory add`'s text becomes when it is too long. A re-review of D3 … D9 (`engine-practice` rule
  6).
- 2026-12-29: re-review of `f8229f37`: approve after amendments; no blocker or major, two medium
  (how `filter` reads the item; a long or empty text of `/wf bug` and `/wf dl`, which WingFoil
  cannot name a file after), six minor (lists with no limit, a bundle with no commit, the reply for
  a branch with no common history, the projection on a pull request that fails check 5, when
  `memory.yaml` is read, an id of another form). Applied in the commit that records this note, but
  for the second, part of the change of spec-005 §6.5 put to the approver (criterion 11). No further
  re-review of the Design, by the reviewer's own word.
- 2026-12-29: the approver's ruling of 2026-12-29, in chat ("Come raccomandi"), on the point the
  review left open: spec-005 §6.5 amended on `main` (`14d253a6`), merged here; D7's rows on the text
  of `/wf park`, `/wf bug` and `/wf dl` follow it. The Design is complete.
- 2026-12-29: spec-005 §6.5's amendment reviewed on `main` and merged here.
- 2026-12-29: block (a), the red (dl-058 T5), `03f6886a`: `npm run build`, then `node --test
  dist/tests/pull-request-conversation-pack.test.js`: 130 of 130 fail, each on a file that does not
  exist yet. The tester's readings: `filter`'s last four outputs come from the file's `env`; an
  unknown or missing subcommand exits 1; `receive`'s and `publish`'s `repository/` is the default
  branch's checkout, `run`'s is `B`'s. The four tests that the skeleton refuses go with the blocks
  that write each subcommand.
- 2026-12-29: block (a), the build: 130 of 130 pass; five sentences of the README and one of the
  directive reworded for them, and one added that was missing (after the approve the listener
  commits nothing). `npm run validate` on the draft: 50 runs on 0.3.0 and 0.3.2, 0 failed, no
  warning. The counts that move (criterion 10): `check:packs` 119 to 134 files, the index 10 to 11.
- 2026-12-29: block (a), independent review of `cb2d5f35`: approve after amendments; no blocker, two
  major (the README's protection step did not protect the secrets; the directive did not state every
  rule of §9), six medium, eight minor, three nits. The texts applied in the commit that records
  this note, but for three. Kept as the merge pack has it: the integration branch takes the direct
  pushes of the records after `merge`, so "changes only through a pull request" is asked of the
  default branch alone. Not taken: `cache-mode: none` on the calling job, which D2 does not have (no
  job declares a cache), and a condition of `filter` that skips the comments on issues, which the
  script drops. `npm install --ignore-scripts` tried: `wingfoil` 0.3.2 installs and answers
  `--version`. The tests are tightened by the tester (minor 6 to 8, nit 3), then a short re-review.
- 2026-12-29: criterion 6's list of claims is written in block (d), at the README's re-reading, and
  reviewed there. For the approver, wording only: spec-005 §4 names GitHub's option "Selected
  branches", now "Selected branches and tags", and does not say what "protected" asks.
- 2026-12-29: block (a), the tester's two commits: `8ced1e35`, the counts and two README facts of D4
  and D6, which pass on their first run; `8aeaf6df`, the tests tightened, 167 of 167 pass, each new
  assertion proved by a mutation outside the branch. The counts that move, all of them (criterion
  10): the lint 119 to 134 files, the schemas 13 to 15, the index 10 to 11; compositions and matrix
  runs, this repository 21 and 42 to 25 and 50, with the methodology overlays 25 and 50 to 29 and
  58, with the feedback overlay 29 and 58 to 33 and 66.
- 2026-12-29: block (a), re-review of `9435816c` and `8aeaf6df`: approve after amendments, block (b)
  may start; no blocker, major or medium, five minor, one nit. The texts applied in the commit that
  records this note; the tests of minor 4 and 5 by the tester, before block (b)'s. The launched
  agent's choice (the first with an email and an adapter) is tested on `receive`. The three points
  not taken stand, the reviewer agreeing.
- 2026-12-29: block (a), closed: `d601ea09`, the tests its re-review asked for, 173 of 173; the
  suites whose counts moved, 198 of 198.
- 2026-12-29: block (b), the red (dl-058 T5), `9a91818b`: `npm run build`, then `node --test
  dist/tests/pull-request-conversation-<name>.test.js` for `filter` (93), `receive` (118) and
  `commands` (74): 283 of 285 fail, each because the subcommand is not written; the two that pass
  are the fixture's own and the one that names the shells. zsh is not installed on this machine: the
  quoting is run through `sh` and `bash`.
- 2026-12-29: the tester's readings, taken: a protected file that differs from any merge base is
  refused, one changed and restored is not; an approval still counts when a later change was undone,
  since contents are compared; `/wf` alone, or a verb in capitals, is an unknown command; a missing
  variable is named before any call to the forge; an answer's link names the ledger and its line.
- 2026-12-29: found on WingFoil 0.3.2: a failure prints its JSON on stderr, not on stdout as the
  Design's reads say; an agent with an adapter and no email makes it refuse the whole `dna.yaml`, a
  fault of the project's (exit 1), so check 10 never meets such an agent.
- 2026-12-29: block (b), the build: 285 of 285 pass, in 95 s with the files run together. The two
  tests of block (a) that expect `filter` and `receive` to refuse fail now, and are the tester's to
  replace. A thread left out is named in the reply to an empty review too.
- 2026-12-29: `b3df4998`, the tester's: the two tests above replaced, and the gaps the build showed
  (missing programs, the gate's kind, an alias, more comment forms, a thread left out); 474 of 474
  pass, never seen red. Its independent review was interrupted by a restart of the machine before it
  gave any outcome, and was done again from the start by a new reviewer.
- 2026-12-29: block (b), independent review of `22f55678` and the tests to `b3df4998`: approve after
  amendments; one blocker (a file of the branch named as a ledger enters the listener's own
  sentence, and can forge a command there), five medium, four of them on the script (a branch named
  `HEAD`; mentions in and after lists; a token that sees no repository taken as a drop; the threads
  left out of a launched run lost) and one on the tests (45 mutants: 32 killed, 11 real survivors),
  six minor, four nits. Nothing touches spec-005, the charter or `src/`. D3 … D8 amended in the
  commit that records this note. The cases added in `b3df4998` were seen red by eleven of the
  mutants.
- 2026-12-29: not taken from that review: reading one commit a page in the forge's comparison, whose
  files come with the first page anyway. Taken in another form: the ledger found by the start of
  its name, since WingFoil 0.3.2 also takes an id cut inside its slug; the lists, whose items are
  kept as a stack, so that an outer item's paragraph is read right after an inner one's. For the
  approver, optional: whether §6.5 should ask for a new review when the title changed after it.
- 2026-12-29: block (b), the red of the review's findings (dl-058 T5), `87fa99f8`: `npm run build`,
  then `node --test dist/tests/pull-request-conversation-<name>.test.js`: 49 fail (`filter` 21 of
  133, `receive` 7 of 132, `receive-ledger` 17 of 26, `commands` 2 of 74, `pack` 2 of 173); each of
  the new cases that passed at once was seen red by a mutation outside the branch. Two of the 49,
  the token that sees no repository, failed for another reason: the fake forge took its name from
  the caller, so it could not refuse one. `5d8d7265` gives it a name of its own, contract test first
  (criterion 7), and the two were seen red again on the script of `41560f50`.
- 2026-12-29: the tester's readings, taken: a fetch also writes by the remote's own refspec, so the
  script's has `--refmap=`; a mention at `in-progress` reads no thread, so its `left` is empty;
  WingFoil reads `task-1` and `task-001` as one number.
- 2026-12-29: block (b), the corrections: 538 of 538 pass in the five files of the conversation, and
  in the files that use the fake forge, `fake-forge` 36, `fake-forge-conversation` 121 and
  `pull-request-merge-e2e` 49. The first writing of the lists cost the square of a comment's length
  (a rule looked for again in each nested item), which the tester's timing case showed on a loaded
  machine; it now grows with the length, measured from 16384 to 65536 characters on twelve shapes.
- 2026-12-30: block (b), re-review of `41560f50` to `e4404e3b`: approve after amendments, block (c)
  after them; no blocker or major, one medium (40 mutants: 27 killed, 13 survivors, nine of them in
  the reading of a comment's own words), four minor there (a tab after a list marker, an inline
  `<!--` never closed, indented code right after a title or an HTML comment, a marker with spaces
  alone) and six nits. Nothing touches spec-005, the charter or `src/`. D6 amended in the commit
  that records this note.
- 2026-12-30: not taken from that review, all nits: a review's time that cannot be parsed, since the
  forge gives no such time as far as is known; a decoy ledger, with which whoever can push the
  branch can only deny an answer; rare Markdown forms (among them a lazy line before a list item's
  second paragraph, `_@name_`, `<code>@name</code>`), left as known limits.
- 2026-12-30: block (b), the red of the re-review (dl-058 T5), `1ee169f5`: 13 of the new cases fail
  (`filter` 11 of 158, `receive-ledger` 2 of 33); the others pass at once and close the gaps of the
  survivors. With the corrections, 572 of 572 pass in the five files (`filter` 158, `receive` 134,
  `receive-ledger` 33, `commands` 74, `pack` 173). The reviewer wrote the corrections of the
  comment's reading and of the ledger's search, and nobody else has reviewed them: the review of the
  whole reads those lines, and `!filter` in `info/attributes`.
- 2026-12-30: block (c), the red (dl-058 T5), `c875dfcb` (the fake agent says a line on both its
  outputs, contract test first) and `51c80350`: `npm run build`, then `node --test
  dist/tests/pull-request-conversation-<name>.test.js`: 259 fail, each because the subcommand is not
  written (`run` 100 of 102, `check` 157 of 157, `pack` 2 of 173); the two that pass are the second
  attempt, which does nothing already.
- 2026-12-30: the tester's readings, taken: a failed or discarded run is answered with the mark
  `reply`, a good one with `answer`, in one comment with the ready reject; the threads left out are
  named whatever the outcome; each rule's line but those of 1 and 14 names its commit; the
  credential is in the agent's environment under the project's name alone.
- 2026-12-30: found by the tester, open in spec-005 and read so: an agent that does nothing still
  leaves WingFoil's record of the run, so its run is refused by rule 11, for want of an answer; a
  push refused for another reason than a moved branch, and run logs unreadable at `B` (D8); an
  agent's name that git writes otherwise (the README says so); a pull request closed or retargeted
  during the run is not read again, since the push goes to the item's branch by its lease.
- 2026-12-30: block (c), the build: 432 of 432 pass in `run` (102), `check` (157) and `pack` (173).
- 2026-12-30: block (c), independent review of `4d30a5db` to `b13202ef`: approve after amendments;
  no blocker, one major (what the agent hands over can end `publish` with an error, and a due reject
  is then never posted), three medium (a frontmatter that opens with two `---` lines; a file name
  git cannot write; 64 mutants: 42 killed, 22 survivors, 18 of them real), five minor, four nits.
  D3, D4 and D8 amended in the commit that records this note.
- 2026-12-30: the major one waits for the approver, since spec-005 §8 says that nothing more is
  posted when `publish` itself fails, and §6.5 that the reject is posted whatever the run's outcome;
  so do the limits on a run's commits and files, which rule 1 does not name. The rest does not
  depend on it. That the stop of the log's commands ends with the step was read in the source of
  GitHub's runner (`Handler.cs`: a command manager for each step), not tried there.
- 2026-12-30: block (c), the red of the review's findings (dl-058 T5), `f8e68bb2`: 23 fail (`run` 6
  of 109, `check` 17 of 197). One was not in the review: a state changed in a frontmatter that a
  blank line comes before was pushed. The other new cases passed at once and close the survivors,
  each seen red by a mutation outside the branch.
- 2026-12-30: block (c), the corrections that do not wait for the approver: `run` 109, `check` 197,
  `pack` 173, all pass. The tester's readings, taken: an answer of invisible characters alone fails
  rule 11 without `No answer was written.`; a file git cannot write counts at `H` alone; a run log
  created executable is let through, since only a change of its mode is not an addition.
- 2026-12-30: block (c), re-review of `b13202ef` to `18558a5c`: approve after amendments, with no
  further re-review; no blocker, major or medium, two minor, two nits. D4 amended in the commit
  that records this note: `git ls-remote` holds the token too, which spec-005 §4 does not name, so
  its wording goes to the approver with the rest. Of 24 mutants, 17 killed and six real survivors,
  whose cases the tester writes with those of the approver's ruling: a decoy branch, a refused
  `ls-remote`, `memory history` that fails, the sentence on a file git cannot write, a second
  worktree that fails, a vertical tab or a form feed before a trailer; and the token on a run
  whose branch moved.
- 2026-12-30: not taken, both nits: an answer of signs that only look empty (U+3164, U+2800), and
  the name of a file git cannot write, which the reply does not show.
- 2026-12-30: the approver's ruling: spec-005 §4, §8, §9 and §11 amended on `main` (`eb5d12ff`), and
  D8 with it in the commit that records this note.
- 2026-12-30: block (c), the re-review's survivors closed in `dd9e4a64`, each case seen red by a
  mutation outside the branch; `check` split in two files.
- 2026-12-30: independent review (dl-017) of `eb5d12ff` and `62ed79ae`: approve after amendments;
  on D8 three major (`git ls-tree -r` walks folders nested without end and prints nothing; the
  limits still let a run outlast the job or fill the memory; a pushed run said not pushed), one
  medium on D2 (the download's time), and on spec-005 its own note. All applied in the commit that
  records this note but the first 20 files of a rule: the check's own process bounds that memory. A
  short re-review with the code.
- 2026-12-30: block (c), the red of the limits and of what follows a failure (dl-058 T5),
  `36b41e09`: 32 fail (`publish`, a new file, 29 of 37; `receive` 1 of 135; `pack` 2 of 173). The
  tester's readings, taken: a limit is inclusive, and only rule 1 is named past it; a missing
  `wingfoil` and a shallow clone are failures like the others; a review's reject cannot be built
  when `B` cannot be fetched, so nothing is posted. The check's programs end by the first process's
  clock, as the tester found needed on a loaded machine. Taken from its question: `receive` counts
  its own line in the ledger's limit; a ledger or a run log over the limit at `B` is the project's
  fault, exit 1.
- 2026-12-30: block (c), the build of that part: `run` 110, `check` 126, `check-ledger` 77,
  `publish` 37 and `pack` 173, all pass.
- 2026-12-30: block (c), short review (dl-017) of `88f820c0` to `77730e33`: approve after
  amendments, with no further re-review; no blocker or major, one medium (the last job's 15 minutes
  do not hold the download's 3 and the check's 8), two minor (five behaviours with no test; what git
  starts may outlive the check), three nits. D2 and D8 amended in the commit that records this note.
  Six of its 20 mutations ran, all killed; the others run once the five cases are there.
- 2026-12-30: not taken, a nit: a push that lands, whose answer is lost, and a branch then forced
  elsewhere, is answered with rule 14, two rare events together.
- 2026-12-30: block (c) closed (criterion 8): `573bd532` holds the five missing cases, each seen red
  by a mutation; of the short review's 20 mutations, all are killed (six by the reviewer's runs,
  nine by its script run again on `573bd532`, five by the tester's own of the same change).
- 2026-12-30: block (d): D9 made exact before its red, from WingFoil 0.3.2's own types (`scope`,
  `awaiting`, `ungatedRoutedTo`); its review comes with the block's.
- 2026-12-30: block (d), the red (dl-058 T5): `8ec330ae` (the fake forge gives a commit's pull
  requests in pages, as GitHub does, contract test first) and `a989323a`: 98 fail (`projection` 44
  of 44, `projection-when` 52 of 77, `publish` 2 of 42). The 25 that pass at once guard drops and
  "nothing changes" cases; 43 of the tester's 44 mutants were killed, and a case added for the last.
- 2026-12-30: block (d), the cases of (b) and (c) it changes (criterion 4). Removed, their subject
  now in the new files: `commands`, `/wf status` and `/wf next` "until the projection is written";
  `filter` and `receive`, the merge gate's completion "until block (d)". Changed: `commands`, `/wf
  bug` and `/wf dl` where the type is missing (a fixture WingFoil can read); `receive`, the token's
  places (`git ls-remote` too); `run`, "leaves the checkout as it was" (a pushed commit is fetched
  for the projection; beside it, a discarded run's never is); `publish`, a failed and a discarded
  run whose branch cannot be read (exit 2, the reply still posted), the two hangs of WingFoil, and
  the time bounds of `publish` and `check`.
- 2026-12-30: block (d), the tester's questions, settled in D9 with no change of spec-005: check 6
  failing is said as check 5 is; a ledger that cannot be read hides the pause alone; a cut pause
  links to its line (§6.6); "that sentence" is D7's of the check that failed. WingFoil's `workflow
  status` calls `git status`, which ran a hook of the checkout: its readings run none.
- 2026-12-30: block (d), the build: `projection` 44, `projection-when` 77, `publish` 42, `filter`
  157, `commands` 72, `receive` 135, `receive-ledger` 33, `run` 111, `check` 126, `check-ledger` 77
  and `pack` 173, all pass. The README read again whole: four limits added.
- 2026-12-30: block (d), independent review (dl-017) of `c982eefc..a24f8425`: approve after
  amendments; no blocker or major, three medium, six minor, two nits; 45 mutants, 24 killed, 7 with
  no effect. Applied, D9 amended with them: a commit that cannot be read is said so in place of an
  older reading, which could say parked and no run while one was under way; the reading and the
  writing have a time limit, since a hang at a launch lost the launch; two label races are no
  failure; the README and the directive say how to tell the projection from a reply. Its wording for
  spec-005 §8 is ruled by the approver and applied on `main` (2026-12-30).
- 2026-12-30: the amendments' red: `bed66480` (16 red in the new `projection-fails`, for what D9
  asks; the reviewer's surviving mutants and the tables' rows with no test now have a case), then
  the commit the review's gap asked: when git cannot give the commit, the comment says `Not read,
  for <item id>.` Two cases of `projection-when` ("WingFoil gives no open run (a stand-in)")
  asserted that nothing is written: they are replaced there. The build: `projection` 51,
  `projection-when` 79, `projection-fails` 20, `publish` 42, `filter` 157, `commands` 73, `receive`
  135, `receive-ledger` 33, `run` 113, `check` 126, `check-ledger` 78, `pack` 176, all pass.
- 2026-12-31: block (d), short re-review of `a24f8425..dfd78a27` and of spec-005 §8 as amended:
  approve; two minor, texts alone, applied in the commit that records this note. Of 15 mutants 10
  are killed; the others show no defect. More than 60 rows of the tables read against the cases
  they cite, one citation wrong. Block (d) is closed.
- 2026-12-31: the red runs recorded with no command (`f8e68bb2`, `36b41e09`, `a989323a`,
  `bed66480`) were run as the others, as the tester confirms: `npm run build`, then `node --test
  dist/tests/pull-request-conversation-<name>.test.js` for each file named.
- 2026-12-31: independent review (dl-017) of the whole, `main...5f36d946`: approve after amendments;
  no blocker, no security finding; one major, the time the new tests add to the CI (criterion 12),
  to be measured on the branch; five minor and three nits, applied, texts but for a name and two
  comments of the script. Among them, the README gains a first trial, the replies that refuse and
  the mention's reject, the directive a run's limits. No re-review, by the reviewer's own word. The
  privacy of the diff and of the messages read: clean.
- 2026-12-31: on `5f36d946`, in a clean clone: the whole suite, 3389 of 3389 pass; `npm run
  validate`, 50 runs, 0 failed, no warning.
- 2026-12-31: `main` merged in (`3e23e7d2`): the branch's CI, run 53117557498, `success`, but two of
  its four jobs over criterion 12's 22 minutes, 28 min 49 s and 24 min 17 s; told to the approver,
  who ruled a tooling task first (plan-128, task-138: the CI in three shards).
- 2027-01-02: criteria 10 and 12, on `61c81d6d` (`main` merged in again, with task-138, no conflict;
  nothing of this task changed since `3883b220`). The branch's CI, run 53209959178, `success`:
  `validate (22.12.0, 1)` 13 min 47 s, `(22.12.0, 2)` 16 min 7 s, `(22.12.0, 3)` 11 min 52 s,
  `(22.21.0, 1)` 13 min 4 s, `(22.21.0, 2)` 11 min 45 s, `(22.21.0, 3)` 11 min 37 s, each under 22
  minutes; on each version the 103 built test files each once and 3422 tests, none failed, skipped
  or cancelled. On Node.js 22.21.0, after `npm ci` and `npm run build`, one after the other: `npm
  run validate:publication`, 50 runs, 0 failed; the golden tree in publication mode, 26 runs, 0
  failed; `workflow list`; then `check:packs` (134 files, 0 problems), `check:pins`, `check:schemas`
  and `check:texts -- --base origin/main`: each exit 0. The diff against `main` touches the pack,
  its preset, `tests/` and this element only; its privacy check, no hit; the hooks passed on every
  commit.
- 2027-01-02: delivered (criterion 13). Approved by the approver (`9b30c695`); merged to `main` on
  the approver's OK (`a62426b3`, no conflict, code identical to the branch's), after `npm ci` and
  `npm run build` in the main checkout: `lint`, `check:composition`, `check:packs`, `workflow list`
  and the pack's own test file exit 0; the privacy check, no hit. Pushed by the approver, read on
  origin; `main`'s CI, run 53265930943, `success` (plan-125's notes).
- 2026-12-30: the two tables of criteria 6 and 7, written by the tester, each cited name checked by
  a script, follow.

In both tables a test is `file` "case": the file is `tests/pull-request-conversation-<file>.test.ts`
and the case a fragment of its name, or of the table that gives it. "words" after a case of `pack`
says that it reads the README's words alone, not the behaviour.
The files: `filter`, `receive`, `receive-ledger`, `commands`, `run`, `publish`, `check`,
`check-ledger`, `projection`, `projection-when`, `projection-fails` and `pack`; any other is given
by its path.

### Criterion 7: what holds each case of spec-005

| Case | Held by |
|---|---|
| **§6.1, the drops** | |
| a comment not on a pull request | `filter` "a comment that is not on a pull request" |
| the listener's own comments and reviews | `filter` "the listener's own comment and review" |
| who the trust file does not name | `filter` "an account the trust file does not name", "an account with a member's login and another id" |
| a comment that asks nothing | `filter` "a comment that asks nothing" |
| a closed pull request | `filter` "a closed pull request" |
| a head in another repository; a review's event that names the base one | `filter` "a fork's pull request, its review's event naming the base repository" |
| a head that is the integration or the default branch | `filter` "a pull request whose head is" |
| no item, or two | `filter` "no item", "two items" |
| the gate's run: not a `pull_request` one, or another repository's | `projection-when` "a run that is not of a pull request", "a run of another repository's head" |
| the gate's run: no open pull request at its commit | `projection-when` "dropped: no open pull request at its commit" |
| the gate's run: the projection names that commit and that item | `projection-when` "dropped: the projection names that commit and that item" |
| **§6.4, the checks of `receive`** | |
| the drops, read again | `receive` "the drops, read again (§6.4)" |
| 1, an approval is the approver's | `receive` "1: an approval by another member is dropped" |
| 2, not handled before | `receive` "2: one the listener has marked is dropped", "2: recorded with no mark is said so" |
| 3, not edited | `receive` "3: edited, within a second too, or deleted", "3: a review edited" |
| 4, the login and the email | `receive` "4: the trust file's login is another's", "4: the trust file's email is no member's" |
| 5, no protected file | `receive` "5: the pull request changes", "5: of two merge bases", "5: no common history" |
| 6, the item and its state | `receive` "6: no such item at the head", "6: an id of another form" |
| 7, a command and an approval are answered | `receive` "7 before 8: a command while parked", "7 before 9: a command at a state with no role"; `commands` "while parked, and with no agent" |
| 8, not parked | `receive` "8: parked: a mention and a review are not recorded" |
| 9, the state launches a role | `receive` "or the product-owner where there is none", "launches nothing" |
| 10, an agent for the role, its email no member's | `receive` "10: no agent that", "10: an agent's email that is a member's" |
| 11, a text or an open thread | `receive` "11: a review with neither text nor open thread" |
| their order | `receive` "their order: of two that fail, the first answers" |
| **§9, the rules** | |
| 1, handed over, within the limits | `check` "rule 1: what was handed over"; `publish` "rule 1: the limits of a run (D8)"; `run` "publish: a run that did not succeed (§8)" |
| 2, descends from the start | `check` "rule 2: it descends from the commit receive pushed" |
| 3, one parent, four headers | `check` "rule 3: one parent, and four headers" |
| 4, the agent's identity | `check` "rule 4: the agent's identity" |
| 5, the messages | `check` "rule 5: the messages" |
| 6, plain files | `check` "rule 6: plain files alone" |
| 7, no protected file | `check` "rule 7: no protected file" |
| 8, the item's own element | `check` "rule 8: the item's own element" |
| 9, the elements' files and frontmatters | `check` "rule 9: the elements' files and frontmatters" |
| 10, at `in-review`, the ledger and the run log | `check-ledger` "rule 10: at in-review" |
| 11, one answer | `check-ledger` "rule 11: one answer" |
| 12, no other item's ledger or run log | `check-ledger` "rule 12: no other item's ledger or run log" |
| 13, the run log | `check-ledger` "rule 13: the run log" |
| 14, the branch is still there | `check-ledger` "rule 14: the branch is still there" |
| **§13, the other offline cases** | |
| a forged run name | `filter` "dropped: a run name with", "dropped: a run of another branch" |
| the forms of a mention and of a command | `filter` "a comment's forms (spec-005 §6.3)"; `commands` "the commands' forms (§6.3, §6.5)" |
| the quoting through a shell | `commands` "the quoting (§6.5), run through each shell", "the shells the quoting is run through" |
| a change undone by the next commit | `check` "refused: one added and removed by the next commit"; `check-ledger` "a file changed and put back" |
| a message that imitates WingFoil's | `check` "an operation of WingFoil's", "submitted as WingFoil would: rules 5, 8 and 9" |
| a malformed tree; a `HEAD` that is a tag | `check` "a tree with .. in it", "a tree with one name twice", "a HEAD that is a tag" |
| an artifact with a script and a git configuration | `check` "the rest of the artifact is ignored: a script, a configuration, hooks" |
| a good run whose run log `agent execute` committed | `run` "a good run at" |
| each command's refusals | `commands` "a fixed reply, and nothing written", "where memory.yaml declares no" |
| changes requested: a text and no thread | `receive` "11: a review with a text alone"; `run` "a text with no thread, and threads with no text" |
| changes requested: neither | `receive` "11: a review with neither text nor open thread" |
| changes requested: its run fails | `run` "publish: the ready reject, whatever the outcome (§6.5)" |
| a review superseded by the other kind | `filter` "followed by the same member's" |
| a review replayed by a forged run name | `filter` "dropped: one the listener has marked, for a reply and for an answer" |
| an approval on an older content | `commands` "asks for a new review", "another file" |
| the trust file unlisted, twice, invalid | `filter` "an account the trust file does not name", "names an id twice", "names an email twice", "is not JSON" |
| no agent for the role | `receive` "10: no agent that" |
| no answer written | `check-ledger` "refused, and said so: no answer"; `run` "an agent that breaks" |
| a run past its time limit | `run` "nothing is pushed, whatever the bundle holds" (the job's result given); GitHub ending the job: the first release's live run |
| a missing secret | `filter`, `receive`, `run` "missing or empty"; `pack` "its command, run with no environment, names what is missing: exit 2" |
| a gate's completion already projected | `projection-when` "dropped: the projection names that commit and that item" |
| a gate's completion on an outdated commit | `projection-when` "dropped: no open pull request at its commit", "at the branch's head as it is then, not at the run's commit" |
| a gate's completion from a fork at the same commit | `projection-when` "dropped: a fork's pull request alone at that commit" |
| another tool's label untouched | `projection` "those that hold are created with one look; the others of wf: go, no other does" |
| an `encoding` header; blank lines first; a lone CR | `check` "an encoding header", "blank lines before the subject", "a trailer after a lone CR" |
| closed, retargeted or renamed while it waited | `receive` "the pull request was closed", "a pull request retargeted is handled the same way", "the item is the one the pull request names now" |
| a review dismissed while it waited | `receive` "dropped: a review dismissed, or superseded, while it waited" |
| an answer pushed and not posted, its review replayed | `run` "an answer pushed and not posted: its review again gets the link to it" |
| `/wf park` with no agent, or with a member's email | `receive` "/wf park and /wf resume are refused too", "for a mention and for /wf park" |
| a malformed ledger met by `/wf status` | `projection` "a ledger that cannot be read: the reply says so, and the projection" |
| a listener's comment edited by someone else | `filter` "a mark counts from the listener alone, on the first line, never edited by others"; `projection` "one another account edited no longer counts" |
| Markdown, a mention, a fence in the agent's text | `run` "publish: the agent's text shows as plain text (§6.6, D7)" |
| threads past 500 characters | `commands` "each text cut to 500 characters, before it is quoted"; `run` "a thread's text cut to 500 characters" |
| over the limit in characters alone, in bytes alone | `commands` "60001 characters", "100001 bytes"; `run` "60001 characters", "100001 bytes, fewer characters" |
| a review's reject reduced to links, then to one | `run` "too long: the review's link, then its threads'", "too long with its links too: the review's link alone" |
| a mention's reject reduced to links, then to one | `commands` "alone: the links of its threads, all of them", "too long with its links too: the pull request's link alone" |
| an approve's reason reduced to the link | `commands` "gives the review's link" |
| `/wf bug` and `/wf dl`: over 200, no letter or digit | `commands` "/wf bug over 200 characters", "/wf dl over 200 characters", "/wf bug with no ASCII letter or digit", "/wf dl with no ASCII letter or digit" |
| `/wf dl`: exactly 200 | `commands` "exactly 200 characters" |
| `/wf bug`: exactly 200 | `commands` "/wf bug with exactly 200 characters" |
| the projection on a protected file changed | `projection-when` "a pull request that changes a protected file (§10)" |
| too many commits | `publish` "101 commits, before another rule reads them" |
| too many files, folders nested without end, a text too large | `publish` "the names of its files over 64 MiB", "the names of folders that hold no file over 64 MiB", "a commit's object a byte over 1 MiB", "a ledger a byte over 16 MiB" |
| a due reject, the run not checked | `publish` "no wingfoil on the machine, a reject due", "ended from outside, a reject due" |
| a due reject, the check too long | `publish` "a reject due: posted, exit 2, nothing left running", "does not end itself: killed at its time" |
| a due reject, the push refused | `publish` "a push the forge refuses, a reject due" |
| no reject due, nothing posted | `publish` "no reject due: exit 2, nothing posted" |
| a push whose answer is lost: at the commit, past it, not read | `publish` "the branch is at the run's last commit", "the branch is at a person's commit on top of it", "the branch cannot be read: not known" |
| the token in no argument, configuration or WingFoil's environment | `receive` "is in no argument, no file and no process but gh and git to reach the forge"; `run` "the token is in gh and in the git that reaches the forge alone"; `filter` "the token goes to gh alone"; `publish` "has not the forge's token, nor has what it starts"; `projection-when` "its WingFoil never has the token" |
| a retry where a fetch needs a credential | `receive` "it: recorded on the new head" (the remote asks for it: `tests/fake-remote.test.ts` "no token: a 401 that asks for Basic") |
| the ledger or its folder a link | `receive` "the ledger is a link", "its folder is a link" |
| its push refused once, three times | `receive` "refused once, the branch moved", "refused three times, the branch moved" |
| the pause, its reason, its end | `commands` "the reason recorded, then lifted, each with its reply"; `receive` "8: parked"; `projection` "parked, with its reason", "no longer parked" |
| the agent failing after it answered | `run` "the agent failed after it answered: nothing of it is pushed" |
| the projection of a task, at each state an agent answers in and after | `projection` "a task at in-progress, one open run", "a task at in-review, no open run", "a task at approved: no approval is owed", "a task at done" |
| the projection of a task, before | `projection` "a task at another state" (`draft`), "a task at each other state, no open run" (`pending`, `backlog`) |
| the projection of a bug | `projection` "a bug at in-review, its own loop", "a bug at resolved", "a bug at each other state, no open run" |
| with one, two and no open runs | `projection` "a task at in-progress, one open run", "a task at in-review, two open runs", "a task at approved, no open run" |
| on a shallow clone | `projection-when` "a shallow clone: exit 2, WingFoil never asked, nothing written" |
| a mark in the agent's answer, in a member's comment | `run` "in the agent's answer it marks nothing"; `receive` "2: a mark of a member's"; `projection` "a member's, a stranger's or a deleted account's with the mark does not count" |
| a second attempt of each job | `filter` "does nothing at a second attempt"; `receive`, `run` "a second attempt does nothing" (twice in the last, for the jobs that follow); `pack` "stops at a second attempt, whatever else its condition says" |
| the workflow files as data | `pack` "the workflow files: names, events and what the project sets", "the workflow files: the jobs", "the workflow files, read as an attacker would" |
| the group and its queue; each secret passed on | `pack` "handle holds the pull request's queue", "handle passes each input from filter, and each secret by its name" |
| **§13, the whole flow** | |
| one conversation from the comment to the merge | the evidence's task (the merge gate and the merge pack's steps run after the approve), then the first release's live run |
| the environments' refusal; the queue | the first release's live run: only GitHub has them |

### Criterion 6: what holds each claim of the README

| Claim | Held by |
|---|---|
| **When to use it** | |
| a mention or a review that requests changes is recorded, answered in the state's role, checked, posted | `run` "the whole of it from receive, a review: recorded, run, pushed, answered"; `receive` "what receive records" |
| at `in-progress` it may change the work, at `in-review` it only answers | `check-ledger` "the work, at in-progress", "the work changed" |
| the forge decides nothing | `receive` "1: an approval by another member is dropped"; `commands` "the ready approve, its commit and where to run it; nothing is committed"; `check` "rule 9: the elements' files and frontmatters" |
| it composes with `base` alone, or with `software` and Scrum or Kanban; the preset | `pack` "the examples and the preset"; `npm run validate` |
| not for a personal account's repository | GitHub's documentation (plan-124 step 4); `pack` "a personal account's repository, for its token", words |
| not for a private one on the free plan | GitHub's documentation; `pack` "a private repository on the free plan, which has no environments", words |
| not for self-hosted runners nor Enterprise Server | GitHub's documentation; `pack` "self-hosted runners and GitHub Enterprise Server", words; "has its permissions, environment, time limit, needs and hosted runner" |
| not for another forge | nothing to check: the script calls `gh` alone |
| the checks are offline and do not cover the merge nor GitHub | `pack` "the checks run offline and do not cover GitHub yet", words; ends with the evidence's task and the first release's live run |
| **Install and update** | |
| `governance/pull-request-merge` 2.0.0 or later | `pack` "pack.yaml holds the fields of criterion 1", "names its foundation, the merge pack at ^2 and this pack at ^1" |
| 1, a project's own directive of the same name is renamed first | an instruction for the reader |
| 2, the composed files copied | the evidence's task (the adoption run) |
| 3, the first agent with an email and an adapter for the role is launched; its email no member's | `receive` "10: the agent is the first with both", "10: an agent's email that is a member's" |
| 3, the adapter needs no terminal, the built-in ones do | `tests/fake-agent.test.ts` "its adapter: custom, named fake, no terminal needed"; `pack` "the pinned WingFoil's built-in adapters need a terminal, the two of them" |
| 4, the listener runs from the default branch, whatever the integration branch is | the probe (plan-124 step 2, `main`'s file) |
| 4, who changes those files there reaches the secrets; code owners' review; a direct push skips it | GitHub's documentation; `pack` "both branches are protected, with a code owner's review of the four paths", words |
| 5, the account and its token's permissions are enough | the probe, in part (its push starts the gate); the first release's live run |
| 6, the environments refuse another branch | the probe; the first release's live run |
| 6, the secrets' names; each reaches its own job alone | `pack` "a secret or GitHub's token is named only by handle and by the step that needs it", "gives its subcommand every variable the script reads, and its own secret" |
| 7, each extra and its target | `pack` "names each extra with its target, in one item or row" |
| 8, the four values, the two marks | `pack` "the listener's env holds the four values the project sets, the version exact", "run's time limit and its project step are marked" |
| 9, the entry's form, the numeric id decides | `filter` "an account with a member's login and another id"; `receive` "4: the trust file's email is no member's" |
| 9, nobody is heard until it has an entry | `filter` "a trust file with no member: nobody is heard"; `pack` "the trust file is of format 1 and names nobody" |
| 9, read from the integration branch | `filter` "a tag named like the integration branch is not read for the trust file"; `receive-ledger` "a branch named HEAD: its own trust file lets nobody in" |
| 10, 11, the files on both branches, the version recorded | the evidence's task (the adoption run) |
| **How the members use it** | |
| a mention, outside a quote and code; not in an inline comment | `filter` "a comment's forms (spec-005 §6.3)"; the inline comment: `pack` "the listener starts on a new comment and when the review's or the gate's file ends" |
| a review that requests changes, with the open threads of the members | `receive` "a changes requested: its text and its open threads, on a bug too", "11: a review with neither text nor open thread" |
| a review that only comments is not heard | `filter` "dropped: one that only comments, a mention in it included" |
| a command starts the comment | `filter` "a command not at the first character", "a command on the second line" |
| `/wf status` and `/wf next` | `projection` "what the projection says (D9), and /wf status", "/wf next (§6.5)" |
| `/wf bug` (with `software`), `/wf dl` | `commands` "the ready memory add, where to run it and the link to cite", "where memory.yaml declares no" |
| `/wf park`, `/wf resume` | `commands` "/wf park and /wf resume (§7.2)"; `receive` "8: parked" |
| 200 characters at most, a letter or a digit | `commands` "exactly 200 characters", "/wf bug over 200 characters", "/wf dl with no ASCII letter or digit" |
| the approver's approval gets the approve command | `commands` "the ready approve, its commit and where to run it" |
| a review that requests changes gets the reject command | `run` "publish: the ready reject, whatever the outcome (§6.5)" |
| too long, it holds links | `run` "too long: the review's link, then its threads'"; `commands` "gives the review's link", "alone: the links of its threads, all of them" |
| the heading "Command"; the agent's text apart | `run` "a command of its own", "the script's own words" |
| GitHub shows an edited comment as such | the probe (`lastEditedAt`); how the page shows it: GitHub's documentation |
| the clone the comment names; the person's own WingFoil, no hook | `commands` "the ready approve, its commit and where to run it"; the rest a person's act: `pack` "with the person's own WingFoil and no hook, and never the agent's text", words |
| the projection: one comment, in place, and what it shows | `projection` "written once, then changed in place, whole", "what the projection says (D9), and /wf status"; `projection-when` "after the line is pushed: the run under way" |
| its labels, any other `wf:` one removed | `projection` "the labels (§10)" |
| a pull request that changes a protected file: that alone, and no `wf:` label | `projection-when` "a pull request that changes a protected file (§10)" |
| a label the listener creates stays in the repository | `projection` "those that hold are created with one look; the others of wf: go, no other does" |
| it decides nothing | `projection` "nothing written in the ledger" (an assertion of each state's case) |
| a step nobody recorded still shows | `projection` "a task at done, whose build nobody recorded" |
| a workflow started on the integration branch shows once merged in | `projection` "a run started on the integration branch shows once that branch is merged" |
| to approve: park, wait, take in, approve, push | the evidence's task; `pack` "to approve: park, wait for the projection", words |
| read after the reply to `/wf park` | `projection-when` "the reply is there before the projection", "/wf park, its line pushed" |
| a reply to `/wf status` looks the same, and is never updated | `projection` "what the projection says (D9), and /wf status", "its mark is this pull request's, on the first line" |
| an approve whose push is refused is given again, never merged or rebased | `tests/pull-request-gate.test.ts` "with its content unchanged fails" (amended or rebased); merged by hand with the listener's commits: the evidence's task |
| **What is not heard** | |
| not in the trust file, whatever GitHub says | `filter` "an account the trust file does not name, whatever GitHub's own mark says"; the probe |
| closed, a fork's, no item or two, the two branches | `filter` "the drops of the author and of the pull request (§6.1)" |
| a review on a commit the branch no longer has, or rewritten before it is read | `filter` "dropped: a review on a commit the branch no longer has"; `receive` "dropped: a review whose commit left the branch while it waited" |
| an approval by another member | `receive` "1: an approval by another member is dropped" |
| an edited comment gets a reply | `receive` "3: edited, within a second too, or deleted" |
| a protected file changed, or no shared history: a reply, commands and approvals too | `receive` "5: the pull request changes", "5: no common history" |
| an id with another character | `receive` "6: an id of another form" |
| a comment waits its turn | `pack` "handle holds the pull request's queue"; the probe; the first release's live run |
| GitHub keeps no order | the probe |
| a run past the hundred is cancelled | GitHub's documentation, not tried (spec-005 S5-O3): the first live run that meets it |
| started again by hand it does nothing; never tried again by itself | `pack` "stops at a second attempt"; `run` "a second attempt does nothing", "exit 1: the agent ends with an error, after its answer" |
| the agent's run fails: a reply says so | `run` "publish: a run that did not succeed (§8)" |
| another job fails: nothing more answered, an answer pushed is in the ledger | `run` "exit 2: the reply cannot be posted; what was pushed stays"; `receive` "exit 2: the reply cannot be posted"; `publish` "no reject due: exit 2, nothing posted" |
| the last job's script fails: a reject that is due is still posted | `publish` "a failure before the push (§8, D8)" |
| ... and the projection still updated | `projection-when` "a failure of its own, exit", "the reply cannot be posted: the projection is written, exit 2" |
| a broken rule discards the run whole, the reply names it | `check-ledger` "names every rule that failed, with its commit" |
| somebody's push wins | `check-ledger` "rule 14: the branch is still there" |
| the request stays recorded | `run` "the agent failed after it answered: nothing of it is pushed" |
| the limits: 100 commits, 64 MiB of file names, 1 MiB of a commit's message and headers, 16 MiB | `publish` "rule 1: the limits of a run (D8)" |
| the limit of what is handed over: 50 MiB | `check` "a bundle of" (49 passes, 51 is refused) |
| past its time, no answer is pushed | `publish` "the check in a process of its own (D8)" |
| that time is 8 minutes | `pack` "the check of a run has 8 minutes" |
| a conflict: a review starts nothing, a comment is heard | the probe |
| a conflict: the merge gate does not run | GitHub's documentation |
| a run whose last job ends before it updates the projection shows as under way until the next event | the first release's live run: only GitHub ends a job so |
| ... and `/wf status` updates it | `projection` "what the projection says (D9), and /wf status"; `projection-when` "after its reply, no agent at work" |
| the projection not written: the reply stays, the failure is in the run's page | `projection-when` "a projection that cannot be written: the reply stays, the job fails", "a projection that cannot be written: the answer and what was pushed stay"; `projection-fails` "launching none: the reply stays, the job fails", "at the end of a run: the answer and what was pushed stay, the job fails" |
| its first line names the commit, its last the time | `projection` "what the projection says (D9), and /wf status"; one not read: `projection-fails` "said, the job fails, and it is heard again", "the item by the id the pull request gives, a short one" |
| its reading has 5 minutes, and past them it is not read | `pack` "the reading of the projection has 5 minutes"; `projection-fails` "its time over (D9)" (with a shorter time) |
| the projection of a second pull request of a branch does not show the first one's run | `projection-when` "another pull request of the same branch does not show that run" |
| not updated after the merge | `projection-when` "a pull request merged during the run is left as it is (§10)" |
| **What it writes in the repository** | |
| each request, answer and pause, with the text, login, id and email | `receive` "a mention: one line, one commit of the agent's, one launch"; `commands` "the reason recorded, then lifted"; `run` "a good run at" |
| who can push can write a line by hand | `check-ledger` "a line of a member's" (refused in a run; a person's push is not checked); `pack` "the ledger is a record, never a proof", words |
| beside it, `docs/runs/<item>.jsonl` holds WingFoil's log of the agent's runs | `run` "a good run at"; `check-ledger` "rule 13: the run log" |
| after the approve nothing is committed | `receive` "launches nothing"; `commands` "/wf park at another state", "/wf resume at another state" |
| the merge gate would fail on it | `tests/pull-request-gate.test.ts` "a run log committed after the approve fails, the message naming the file"; with a ledger's line: the evidence's task |
| a signed commit is refused | `check` "a signed commit" |
| the agent's name and email: what git drops from them, so every run would be refused | `run` "whose comma git drops: its run is refused, rule 4" (the comma alone: what git drops of the others is git's, and the full stop's changes with its version) |
| Git LFS's pointers read as they are; an added file committed as it is | `receive-ledger` "the branch's filter: it never runs"; `run` "the agent finds the bytes committed, whatever .gitattributes asks" (filters in general: no case uses Git LFS) |
| the run's page holds what the agent wrote | `run` "GitHub reads no command in the log from the agent's start on" |
| **What it does not protect** | |
| the credential: beside the branch's code; it can be sent out | `run` "to the agent's launch and to nothing else"; that it can leave is reasoned; `pack` "the credential: the branch's code runs beside it and can send it out", words |
| who can push to the default branch can change the listener | the probe; `pack` "whoever can change the default branch can change the listener", words |
| who can push can edit or delete the listener's comments | GitHub's documentation; `pack` "the listener's comments can be edited or deleted", words |
| `/wf status` gives a fresh one | `projection` "one another account edited no longer counts", "one deleted is written anew" |
| a projection somebody else edited stays so, a new one below it | `projection` "one another account edited no longer counts: a new one" |
| ... or a new review, for a command | `receive` "11: a review with a text alone"; `commands` "the ready approve, its commit and where to run it" |
| the project's CI runs what the agent pushed | the probe (a push with the account's token starts the gate) |
| the listener uses no cache | `pack` "installs Node.js 22.21.0 with no cache" |
| the branch's code may write a cache other workflows read | the first release's live run |
| who can push can cancel a run or fill the queue | GitHub's documentation; `pack` "a run cancelled, a queue filled", words |
| who can comment starts the first job | `pack` "the listener starts on a new comment"; the probe |
| no reply and no line: not handled | `pack` "a comment with no trace not handled", words |
| a mention with an open thread gets the reject command | `commands` "a mention's ready reject (§6.5)" |
| an edited thread left out, named by its link | `run` "publish: the threads left out (§6.5, D3)" |
| a reply while parked, at another state, or to an empty review | `receive` "8: parked", "launches nothing", "11: a review with neither text nor open thread" |
| a reply to an approval at another state, or on older content | `commands` "nothing to approve", "asks for a new review" |
| the first job has 5 minutes | `pack` "has its permissions, environment, time limit, needs and hosted runner" |
| `/wf status` twice shows a wrong login | `projection` "a login that is not the token's account's" |
