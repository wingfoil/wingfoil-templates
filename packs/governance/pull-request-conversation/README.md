<!-- generated:begin title -->
# Pull request conversation

The members of a WingFoil project on GitHub talk to its agent on an item's pull request: a comment is recorded in the repository, the agent answers it in the role the item's state gives, and what it pushes is checked first. Every approval stays the approver's own command.

Axis: governance
<!-- generated:end title -->

## When to use it

A WingFoil project whose repository is an organization's on GitHub, and that already brings its
items through pull requests with `governance/pull-request-merge`, composes
`governance/pull-request-conversation` when its members want to talk to the project's agent where
they discuss a change. A member mentions the listener's account in a comment, or requests changes in
a review: the comment is recorded in the repository, the agent answers in the role the item's state
gives (at `in-progress` it may change the work, at `in-review` it only answers), its commits are
checked before anything is pushed, and the answer is posted back. The forge decides nothing: a
comment, a review or a label changes no state, and every approval stays the approver's own command.
It composes with `base` alone, or with `software` and Scrum or Kanban. Its preset
`kanban-pull-request-conversation` serves the adoption profile "Team developer".

It is not for:
- a repository of a personal account: GitHub's fine-grained tokens do not work for an account that
  is only a collaborator, so the listener's could only use a token that reaches every repository it
  can write to;
- a private repository on GitHub's free plan, which has no environments: the secrets could only be
  the repository's, which whoever can push a branch can read;
- self-hosted runners, which are not a clean machine for each job, and GitHub Enterprise Server,
  which does not document the queue the listener uses;
- another forge: the listener reads GitHub's events and API.

The pack's checks run offline, against a fake forge and a fake agent. These checks do not yet cover
a whole conversation up to the merge, nor GitHub itself: its environments, its queue and its events.

## Install and update

> **Temporary:** these hand steps are replaced by WingFoil's commands once a release provides them.

See the [Install block][install] of the catalog.

[install]: https://github.com/wingfoil/wingfoil-templates/blob/main/CATALOG.md#install

Until WingFoil installs packs, a project adopts `governance/pull-request-conversation` by hand, once
it has `governance/pull-request-merge` 2.0.0 or later in place, its gate and its branch protection
included, with a WingFoil release in the pack's range (see its catalog entry):

1. Compose the pack with the packs the project has with the reference composer of
   wingfoil-templates. A project that keeps a directive named `pull-request-conversation` renames it
   first.
2. Copy the composed `.wingfoil/` files into the project's `.wingfoil/`, keeping its `custom/`
   folders, then re-add the project's own entries; copy the generated AGENTS.md region into its
   `AGENTS.md`.
3. In `dna.yaml` › `team.agents`, give the agent that answers an `email`, which is no member's, and
   an `adapter`. The adapter must need no terminal (`launch.interactive.terminal: optional`): the
   built-in ones do, so the project writes its own in `agents/custom/`: start from a copy of a
   built-in one, under another name, with the program's non-interactive arguments. The first agent
   with both that executes the role is the one launched.
4. Protect both the integration branch, as `governance/pull-request-merge` asks, and the default
   branch, when it is another one: there, changes only through a pull request and no force push. On
   both, require the review of a code owner (named in `.github/CODEOWNERS`, which these paths then
   cover too) on `.github/`, `.wingfoil/`, `scripts/pull-request-gate.mjs` and
   `scripts/pull-request-conversation.mjs`. GitHub runs the listener from the default branch,
   whatever the integration branch is: whoever can change these files there can read both secrets,
   and the merge gate does not check a default branch that is not the integration branch. Whoever
   the protection lets push directly, as the merge pack allows for the records after `merge`, skips
   that review: on the default branch, give that right only to people you trust with both secrets.
5. Create the listener's account: a machine account, a member of the organization, with write access
   to the repository and unable to push past either protection. Create its fine-grained token,
   limited to this repository, with write access to contents, pull requests and issues, and without
   the permission to change workflows. The organization may have to approve it.
6. Create two environments, each limited to the default branch: choose "Selected branches and tags"
   and add one rule, of type Branch, with that branch's name, and no tag rule. Put in each its
   secret, kept nowhere else (no repository or organization secret):
   - `wingfoil-forge`: `WINGFOIL_FORGE_TOKEN`, the listener's token;
   - `wingfoil-agent`: `WINGFOIL_AGENT_CREDENTIAL`, the credential the agent works with: one of its
     own, with a spending limit, that can be revoked.
7. Copy each extra, whole, to its target in the project:
   - the first workflow `extras/github/workflows/pull-request-conversation-review.yml` to
     `.github/workflows/pull-request-conversation-review.yml`;
   - the listener `extras/github/workflows/pull-request-conversation.yml` to
     `.github/workflows/pull-request-conversation.yml`;
   - the file it calls `extras/github/workflows/pull-request-conversation-run.yml` to
     `.github/workflows/pull-request-conversation-run.yml`;
   - the script `extras/scripts/pull-request-conversation.mjs` to
     `scripts/pull-request-conversation.mjs`;
   - the trust file `extras/github/wingfoil-members.json` to `.github/wingfoil-members.json`.
8. Set, at the top of the listener, `CONVERSATION_LOGIN` (the listener's login),
   `CONVERSATION_BRANCH` (the integration branch), `WINGFOIL_VERSION` and `AGENT_CREDENTIAL_NAME`,
   the environment variable the agent reads its credential from. In the file it calls, replace the
   step marked "The project's" with the installation of the agent's program, as the comment there
   says, and set the time limit marked the same way.
9. Fill the trust file: one entry for each member who may talk to the agent, such as

   ```json
   { "format": 1,
     "members": [ { "login": "octocat", "id": 583231, "email": "member@example.com" } ] }
   ```

   `id` is GitHub's numeric account id, which decides who a member is: the `id` field of
   `https://api.github.com/users/<login>`; `email` is one of `dna.yaml` › `team.members`; `login` is
   for the reader. Until the file has an entry, nobody is heard. The listener reads it from the
   integration branch.
10. Bring the files to the integration branch and to the default branch, when they differ.
11. Record the adopted version of `governance/pull-request-conversation` in the project's own
    Memory.
12. Try it on an item's open pull request, as a member of the trust file: write `/wf status` twice.
    Each gets a reply, and the projection stays one comment: a second one means that
    `CONVERSATION_LOGIN` is not the login of the account whose token the listener has, which
    nothing else tells. Then, on an item `in-progress` or `in-review`, mention the listener and wait
    for the agent's answer. With no reply, read the listener's run in the Actions tab: its log says
    what was dropped, or what is missing.

### How the members use it

- **A mention** of the listener's account in a comment of the pull request, outside a quote and
  code, is a request to the agent. **A review that requests changes** is one too, with the members'
  open threads. An inline comment, and a review that only comments, are not heard, a mention in them
  included.
- **A command** is a comment that starts with `/wf`: `/wf status` and `/wf next` say where the item
  is; `/wf bug <text>` (with `software`) and `/wf dl <text>` give the command that creates a bug or
  a decision-log; `/wf park <reason>` pauses the agent, `/wf resume` lifts the pause. The text of
  `/wf bug` and `/wf dl` is 200 characters at most and holds a letter a-z or a digit.
- **The approver's own approval** at `in-review` is answered with the approve command, and a review
  that requests changes with the reject command. A mention there, while a member's thread is open,
  gets the reject command too, with those threads as its reason. A command that would be too long
  holds links in place of the texts. A thread somebody other than its author edited is left out, and
  named by its link.
- **Run only the commands under the heading "Command"**, from a comment that GitHub does not show as
  edited, in the clone the comment names, and with WingFoil from an installation of your own, never
  the branch's `node_modules` and with no hook taken from the branch. The agent's text is shown
  apart and is never to be run.
- **The projection** is one comment of the listener's, updated in place: the item's state, its open
  steps, who owes an approval, whether a run is under way, and whether the pull request is parked.
  The labels `wf:<phase>` go with it: the listener adds and removes any label that starts with
  `wf:`, so keep none of your own there. It decides nothing. It says what WingFoil reads on the
  branch: a step nobody recorded still shows, and a workflow started on the integration branch shows
  once that branch is merged into the item's. On a pull request that changes a protected file it
  says only that, and has no `wf:` label. A label the listener creates stays in the repository.
- **To approve**, write `/wf park` first, wait until the projection shows the pull request parked
  and no run under way (read after the reply to your `/wf park`; a reply to `/wf status` looks the
  same and is never updated), take the branch in, approve and push. An approve whose push is refused
  is dropped and given again on the new head, never merged or rebased.

### What is not heard, and what gets no reply

These get no reply:
- A comment of someone the trust file does not name, whatever GitHub says of that account.
- Anything on a pull request that is closed, comes from a fork, names no item or two, or whose own
  branch is the integration or the default branch.
- A review on a commit the branch no longer has: review again. The same holds when the branch is
  rewritten before the listener reads the review.
- An approval by a member who is not the approver.

These get a reply that says why, and are not handled:
- A comment edited before the listener reads it: write a new one.
- Anything, commands and approvals included, on a pull request that changes `.wingfoil/`, `.github/`
  or the two scripts, or that shares no history with the integration branch.
- Anything on an item whose id holds anything but `a-z`, `0-9` and `-`, such as a full stop.
- A mention, or a review that requests changes, while the pull request is parked, or when the item
  is neither `in-progress` nor `in-review`; a review with no text and no open thread of a member.
- The approver's approval when the item is not `in-review`, or when the content changed after it:
  give a new review of the current head.

And in general:
- A comment that waits gets no reply until its turn. GitHub does not keep the comments' order, and
  cancels a run past the hundred waiting.
- A run is never tried again by itself, and one started again by hand does nothing. When the
  agent's run fails, a reply says so. When another job of the listener's fails, it answers nothing
  more: the failure is in the run's page, an answer already pushed is in the ledger. Comment again.
  When it is the script of the last job that fails, a reject that is due is still posted, and the
  projection still updated.
- A run that breaks a rule is discarded whole, and the reply names the rule. So is one during which
  somebody pushes to the branch: that commit wins. The request stays recorded; comment again.
- A run is refused when it hands over more than 50 MiB, more than 100 commits, or a commit with more
  than 64 MiB of file names, or when a commit's message and headers are over 1 MiB, or a ledger, a
  run log or an element over 16 MiB. Its check has 8 minutes, the time to copy the repository's
  history twice included: on a very large repository it may not be enough, and no answer is then
  pushed. The listener's first job has 5 minutes, the copy of the whole history included: past them
  a comment is not heard, and gets no reply.
- A pull request with a merge conflict: a review on it starts no workflow, and the merge gate does
  not run. A comment is heard; solve the conflict first.
- A run whose last job ends before it updates the projection, cancelled or not, still shows as under
  way until the next comment or review the listener answers, or until the merge gate ends on a new
  push: its link tells, and `/wf status` updates it. When the projection cannot be written, the
  reply stays, the failure is in the run's page, and the comment may be an older one: its first line
  names the commit, its last the time. A first line `Not read` means that WingFoil or git could not
  read the project then: the pause and the steps are not known. Reading a very large project may
  take more than the 5 minutes it has.
- Keep one open pull request for each item's branch: the projection of a second one does not show a
  run started from the first.
- After the merge the projection and the labels are not updated.

### What it writes in the repository

`docs/conversations/<item>.jsonl`, on the item's branch, holds each request, each answer and each
pause. The text and the author's login, account id and email stay in the repository's history, which
on a public repository anyone can read. The ledger is a record for the reader and the agent's input,
never a proof of who said what: whoever can push the branch can write a line by hand. The comment at
the line's `url` is the proof. Beside it, `docs/runs/<item>.jsonl` holds WingFoil's log of the
agent's runs.

After the approve the listener commits nothing to the item's branch, its ledger included, since the
merge gate would fail.

The agent's commits are not signed: a signed one is refused. Its `name` and `email` in `dna.yaml`
neither start nor end with a space, a quote or one of `.,:;<>\`, nor hold `<` or `>` anywhere: git
drops these from a commit's author (the full stop in some versions only), so every run would be
refused.

WingFoil reads the pointers of Git LFS as they are, since the listener downloads no file of it; a
file the agent adds is committed as it is, never through Git LFS. The run's page holds what the
agent wrote: run no command from it.

### What it does not protect

- **The agent's credential.** The agent's job runs the branch's code beside it: whoever can push a
  branch, or an agent misled by a text it reads, can send it out, in the posted answer too. Hence a
  credential of its own, limited and revocable.
- **The default branch.** Whoever can push to the default branch can change the listener.
- **The listener's comments.** Whoever can push a branch can edit or delete anyone's comments, the
  listener's included. `/wf status`, or a new review, gives a fresh one. A projection somebody else
  edited stays as it was edited, and a new one is written below it.
- **The project's own CI** runs what the agent pushed at `in-progress` before a person reads it.
  Workflows that run on item branches should have no secret, or keep it in an environment limited to
  protected branches.
- **The Actions cache.** The listener uses none, but the agent's job runs the branch's code in a run
  of the default branch, and that code may write a cache your other workflows read. A workflow that
  holds secrets or publishes should restore no cache.
- **A run or a comment lost.** Whoever can push a branch can cancel a run or fill a pull request's
  queue, and anyone who can comment can start the listener's first job, which uses the project's
  runners. A comment with no reply and no line in the ledger was not handled.

<!-- generated:begin composition -->
## Composition

- **Requires:** `base@^2`, `governance/pull-request-merge@^2`
- **Conflicts:** none
- **Formats:** `directive` 1, `dna` 1, `roles` 1
- **Requires capabilities:** `workflow-engine`
- **Declares:**
  - Memory types: none
  - roles: none
  - states: none
  - workflows: none
<!-- generated:end composition -->

<!-- generated:begin what-it-adds -->
## What it adds

### Workflows

None.

### Memory types

None.

### Directives

- `pull-request-conversation`: global

### Fragments

- `dna`
- `roles`

### Memory templates

None.
<!-- generated:end what-it-adds -->

<!-- generated:begin parameters -->
## Parameters

None.
<!-- generated:end parameters -->

## Examples

### base-only

Fixture: tests/fixtures/examples/pull-request-conversation/base-only/

Petrel Atlas, a fictional map publisher with no methodology, composes `base`, the merge pack and
this one, and merges into `main`. The project gets the directive, the run log's folder and the
extras to copy. A member who mentions the listener on a task `in-review` is answered by the agent as
`product-owner`, the role that answers where there is no `software`; the task does not change, and
its approve is given as before.

### with-kanban

Fixture: tests/fixtures/examples/pull-request-conversation/with-kanban/

Kittiwake Rides, a fictional ride-sharing service flowing its work with Kanban, composes `software`,
`methodology/kanban`, the merge pack and this one, and merges into `trunk`; it sets the listener's
`CONVERSATION_BRANCH` to `trunk`. A review that requests changes on a bug `in-review` is answered by
the agent as `reviewer`, with the reject command for the approver; once the approver rejects, a
mention at `in-progress` has the agent change the work as `developer`.

### with-scrum

Fixture: tests/fixtures/examples/pull-request-conversation/with-scrum/

Guillemot Ledger, a fictional bookkeeping service running Sprints, composes `software`,
`methodology/scrum`, the merge pack and this one, and merges into `main`. During the Sprint its
Developers ask the agent on a task's pull request; `/wf park` pauses it while the approver takes the
branch in to approve.

## Sources and adaptations

- WingFoil-Templates' dl-049 (pull requests offered as two optional governance packs; this one the
  conversation) and spec-005 (the listener, the ledger, the push check and the projection).
- Adaptations to WingFoil 0.3.x:
  - `agent execute` takes no text: the request reaches the agent through the ledger, which the
    directive tells it to read. That the agent read it rests on the directive;
  - WingFoil asks the agent to write its handoff in the element; the directive moves it to the
    ledger, and the push check refuses a run that touches the item's own element;
  - WingFoil takes an approval's author from the email git is configured with, and operations and
    approvals from the commit message alone: the push check, not WingFoil, keeps the agent from
    writing one;
  - WingFoil's built-in agent adapters need a terminal, which a CI job does not have: the project
    writes one that does not;
  - no WingFoil release reads a member's accounts on a forge from `dna.yaml`: the trust file holds
    them.

## Versions

- [Changelog](CHANGELOG.md)
- [Catalog entry][catalog-entry]

[catalog-entry]: https://github.com/wingfoil/wingfoil-templates/blob/main/CATALOG.md#pack-governance-pull-request-conversation
