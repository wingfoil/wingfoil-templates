---
id: plan-124-pack-cycle-design-governance-pull-request-conversation
type: plan
title: "pack-cycle design: governance/pull-request-conversation"
status: active
workflow: "pack-cycle"
phase: "design"
tags: ["packs","pull-requests","governance","spec","W17"]
---

## Context

The `design` phase of `pack-cycle` for `governance/pull-request-conversation` (F4.13), whose charter
`pack-governance-pull-request-conversation` is `accepted` (plan-121, `34c2d025`). The phase is
optional in `pack-cycle` and ruled for this pack (plan-121 point 10): a job that holds a write token
and answers to comments has its contract written before any task. It settles the register's row "The
`design` phase of `governance/pull-request-conversation`".

**What this plan produces:**
- a new tech-spec, `spec-005`, `approved`, answering the charter's Open points 1 … 5 and changing
  nothing in `schema/`;
- the probes behind it (step 2), recorded here;
- the charter, and spec-004 §5's line on the listener, amended where the design changes them.

**Hosting.** Hand-run (`engine-practice` rule 3, W-17). The phase's role is `architect`; its actions
are `memory.add(type: tech-spec)` and `memory.submit`; the approver closes it. The plan's text is
written on `main`; from its `submit` the work is on branch
`pack/governance-pull-request-conversation-design`.

**Preconditions, met.** The merge pack's fix is published (`governance/pull-request-merge` 2.0.0,
prel-014), and the charter requires it (`@^2`); Open point 6 is answered (plan-123 point 6). F-060
(a text input for `agent execute`) is open: the ledger stays the agent's input.

**The constraint of 2.0.0** (plan-123 point 7): after the approve, nothing is committed on the
item's branch, the ledger and the run log included, or the merge gate fails.

**What GitHub's documentation says**, read on 2026-12-26 (`docs.github.com`, "Events that trigger
workflows", "Deployments and environments", "Concurrency"), for step 2 to verify:
- `issue_comment` and `workflow_run` run the workflow file of the default branch, with `GITHUB_REF`
  the default branch; `pull_request_review` runs with `GITHUB_REF` `refs/pull/<number>/merge`, so
  from the pull request's own content;
- a workflow started by `workflow_run` can read secrets and write tokens even when the one before
  could not; no more than three levels are chained;
- an environment can be limited to named branches, matched against the run's `GITHUB_REF`; on
  GitHub's free plan a private repository has no environment at all;
- a concurrency group keeps one run and one pending run, a newer pending one replacing the older;
  with `queue: max` (github.com and Enterprise Cloud), up to 100 wait, in the order they began to
  wait; the order is not guaranteed, and a run past the hundred is cancelled;
- a repository's writers can edit other people's comments; a run started again for its failed jobs
  keeps the outputs of the others; a self-hosted runner is not a clean machine at each job.

**Inputs.** The charter (Trust, Acceptance, Open points); plan-121 (rulings, step 2's run); plan-123
points 1, 4 and 7; dl-049 D3, D6, D7; dl-062 K1, K2 and K6; spec-002 §2; spec-004 §4, §5 and §6.4;
F-058 and F-060; W-24.

## Proposed outline (ruled by the approver before `submit`)

Points 1 … 8 were shown to the approver in chat on 2026-12-26 and taken as recommended (below).

1. **The secrets are read from the default branch only** (Open point 3; **changes the charter**,
   whose listener is one workflow on both events). *Recommended:* two workflows, the second in two
   files (the listener, and the one it calls for the three jobs of point 2, which names the
   environments). The first, on `pull_request_review`, has no secret, no write permission and no
   code of the repository: it only ends. The second, the listener, starts on `issue_comment` and on
   the first's completion (`workflow_run`), both from the default branch. The secrets are in two
   GitHub environments, one for the forge's token and one for the agent's credential, each limited
   by "Selected branches" to the default branch by name, and are kept nowhere else (no repository or
   organization secret): a workflow changed on another branch cannot read them.
   - The first workflow's run name carries the pull request's number and the review's id, as a hint
     only: whoever pushes a branch can forge it, and `workflow_run`'s own `pull_requests` may name
     another pull request or none. The listener checks both are numbers, reads the review from the
     forge, and goes on only if it belongs to that pull request, is a "request changes" or an
     approval still standing, and was not handled before. A review answered with a fixed reply is
     marked by that reply, so that a replayed run does not answer it twice. The mark counts only in
     a comment of the listener's own account.
   - *Said as limits:* on GitHub's free plan a private repository has no environment: the secrets
     could only be the repository's, which whoever can push a branch can read, so the README says
     not to use the listener there. Whoever can change the default branch can change the listener.
   - *Alternative:* one file on both events, as the charter has it: whoever pushes a branch can
     change the job that holds the token.
2. **Three jobs, not one** (Open point 3; **changes the charter**, whose Ships has the first push
   "in the same job"). *Recommended:*
   - `receive`, with the forge's token: who, what and which state; the ledger's line, committed and
     pushed; the `/wf` commands and the fixed replies;
   - `run`, with the agent's credential and no forge token, its own read-only permission aside, and
     none kept in the git configuration: `agent execute`; its commits leave it as data;
   - `publish`, with the forge's token, whenever `receive` launched a run and whatever its outcome:
     the push check, the push, the answer, the projection.

   Each job's permissions are written in the file, none by default: `run` has `contents: read`
   alone, and the filter of point 4 that and `pull-requests: read`. Each job is a machine of its own
   on GitHub's hosted runners, the only ones the pack supports: on a self-hosted one the separation
   does not hold, and the README says so. `receive` and `publish` run the script of the default
   branch, never the pull request's; in them the pull request's tree is only data for git and the
   pinned WingFoil CLI: the CLI is installed outside it, nothing in it is installed or run, and no
   cache is used. `publish` treats what `run` hands over as untrusted: it takes the commit, the
   comment and the item from `receive`'s outputs, never from an artifact, which `run` could replace.
   It posts the agent's answer marked as the agent's text, apart from the commands the script
   builds; the README says that only the latter are to be run.
   - *Said as limits:* `run` executes the branch's code beside the agent's credential, so whoever
     can push a branch, and the agent itself when a text it reads misleads it, can reach that
     credential and send it out, the posted answer included. The README asks for a credential of its
     own, with a spending limit, that can be revoked.
   - *Alternative:* one job, the token removed before the agent starts: the agent then runs on the
     machine that held it.
3. **The trust file** (Open point 1; **refines the charter**, whose file maps a login to an email).
   *Recommended:* `.github/wingfoil-members.json`, read from the integration branch: for each member
   the login, GitHub's numeric account id and the `team.members` email. The id decides, since a
   login can be changed and then taken by another account; the filter of point 4 reads the id alone.
   The login is for the reader: a member's id whose login has changed gets a reply that says so and
   launches nothing; a member's old login under another id is not a member's, and is dropped. The
   approver's account is the one whose email holds the approver role in `dna.yaml`. JSON, so that
   the script needs no library. *Alternative:* the login alone.
4. **No member's comment lost** (Open point 1; **refines the charter**: the queue, the ledger's line
   and the re-run). *Recommended:*
   - a first job, outside any group and with no secret, drops what is not a member's (the trust
     file), the listener's own comments, what asks for nothing, and what is on a fork's or a closed
     pull request, or on one that names no item or two; it lets the merge gate's completion through
     for the projection alone, its pull request found from the run's branch and commit and checked
     on the forge, unless that commit is the listener's own, whose projection is already written;
     then one concurrency group per pull request holds the three jobs of point 2 together, shared by
     every event, with `queue: max` and no run cancelled. So a non-member cannot fill the queue.
     What a non-member can still do is start filter jobs, which use the project's runners, as with
     any workflow on comments. The limits stated: the run past the hundred waiting is cancelled,
     GitHub does not guarantee the order, and GitHub Enterprise Server, where `queue` is not
     documented, is not covered;
   - a comment's text is the one in the event, as written when it was created, never read again from
     the forge; a review's text can only be read from the forge, so a review edited since it was
     submitted launches nothing and gets a fixed reply;
   - the ledger's line: a format number, its kind (`comment`, `review`, `answer`, `pause`,
     `resume`), the forge's id of the comment or review, the author's login, id and email, the URL,
     the time, the text and its hash, and for an answer the id it answers; spec-005 fixes the keys
     and the hash;
   - the ledger's push refused because the branch moved: the script makes every check of `receive`
     again on the new head (who, the item, its state, the pause, what the pull request changes) and
     tries again, at most three times, then replies that nothing was run; no agent runs on a comment
     that is not in the ledger on the forge;
   - the agent fails, times out or writes no answer: the comment stays in the ledger, a fixed reply
     says so, and no run is tried again by itself; the member comments again;
   - a run of the listener started again does nothing: every job, the filter included, stops at any
     attempt after the first (`github.run_attempt`), since GitHub can start one without the others;
     the member comments again. `receive` also refuses a comment already in the ledger. The
     charter's "re-run from the ledger" is a launch by hand in a clone, for a check.

   *Alternative:* no queue, each run handling every unanswered comment it finds on the forge: it
   works where `queue` does not exist, but has no order of its own and needs a mark on each comment
   answered with a fixed reply.
5. **The mention and the commands** (Open point 1). *Recommended:* `@` and the login of the
   listener's own account, as a whole word, outside quoted lines and code; the account is a machine
   user, since an app's account is not mentioned like a user. A `/wf` command only at the start of
   the comment, one per comment; a comment that starts with one is only a command. A mention is
   heard in a comment of the pull request's conversation only: one in an inline comment or in a
   review that neither approves nor requests changes is not, and the README says so. The account's
   login, the integration branch and the WingFoil version are values the project sets at the top of
   the listener's file, as the merge gate's file does: the pack gains **no parameter**, since none
   reaches an extra. *Alternative:* a fixed word of the pack's.
6. **The projection says when it is true** (Open point 4; **refines the charter**, whose listener
   updates it at a comment only). *Recommended:* the comment names the commit it was read at, the
   item's state, the current phase of each of its open runs, its open approvals, whether an agent
   run is under way and whether the pull request is parked. Only the item's own steps and approvals
   are shown, with names and no email. The reading needs the branch's full history, and a run
   started on the integration branch shows only once it is merged into the item's branch, which the
   comment says when it finds none.
   - It is updated at the start and at the end of each listener run, and when the merge gate's
     workflow completes (`workflow_run`), so an approve pushed by the approver is seen. That last
     update waits in the pull request's own queue, launches no agent and commits nothing. With a
     merge conflict the gate does not run, so the comment waits for the next event. "Under way" is
     shown with the run's link and start time, so that a cancelled run can be told.
   - The labels `wf:<phase>` follow the same reading: one per open run's current phase, those that
     no longer hold removed, labels of other names never touched.
   - *Alternative:* updated only at a comment, so that after the approve it would still ask for one.
7. **An approve made while an agent runs.** The approver approves in a local clone; if the listener
   pushes in between, the approver's push is refused, and an approve rebased or merged by hand is
   refused by the gate (spec-004 §6.4). WingFoil cannot prevent it. *Recommended:* the projection
   shows the run under way, and the README and the directive say to give `/wf park` first, wait
   until the comment shows the pull request parked and no run under way, take the branch in, then
   approve. The pause takes its turn in the queue, after the comments before it. It does not cancel
   a run and holds after a reject, until `/wf resume`. An approve whose push is refused is dropped
   from the clone, never merged or rebased, and given again on the new head. *Alternative:* no pause
   advised, the approve made again when it happens.
8. **The probes, before the text** (Open point 5, dl-062 K6):
   - **offline,** on WingFoil 0.3.2 with the fake agent, in scratch repositories: the trust file
     (known, unknown, renamed, an email `dna.yaml` lacks); what `workflow status` and `workflow
     next` give the projection and the labels, for a task and a bug, in each state, with and without
     `software`; each `/wf` command; the ledger's lines and the pause; the agent's commits handed
     from one clone to another as data, then the push check on them;
   - **on GitHub,** in a public throwaway repository with a dummy secret and no agent: which file
     each event runs, a workflow changed on a branch included; that a job on another branch does not
     get the environment's secret; a review on a pull request with a conflict, one into a branch
     that is not the default, one from a fork; the first workflow's run name read by the second,
     then forged and replayed; an edited comment and an edited review; one group held over three
     jobs (a reusable workflow's caller), the environments' secrets reaching them, and a missing one
     failing the run, the order and the count of its queue; "Re-run failed jobs"; that a push with
     the project's token starts the CI, and what one with GitHub's default token does (the
     documentation says a run that waits for a person's approval). It is not the charter's live run,
     which stays the first release's.

   *Alternative:* the documentation alone, and GitHub's behaviour met at the first release.
9. **The push check** (Open point 2). *Recommended:* spec-005 writes the charter's list ("What is
   pushed") as numbered rules, each with its reason and its refusal's message, read on the commits
   between the head `receive` pushed and the head `run` hands over. A person's commit made during
   the run is only a moved branch: the run is discarded, never merged with it. `receive` and
   `publish` push only if the branch is still at the commit they read (`git push
   --force-with-lease=<branch>:<commit>`), and only commits that descend from it, so a branch taken
   back meanwhile counts as moved too.
10. **The element and what it amends.** `spec-005`, proposed title "The pull request conversation:
    the listener, the ledger and the push check". Once approved, in this plan: the charter amended
    in place (points 1 … 7 and 9: Ships, Trust, the projection, Parameters, Adoption, Acceptance,
    its Open points answered), with an Execution Note; spec-004 §5's line "a CI workflow on
    `issue_comment` and `pull_request_review`" folded back (dl-020). dl-049 is not amended: D3 names
    the events, not the files or the jobs, and a note there names the change.
11. **Owed after it:** the `author` plan (its tasks listed by it), a register row; a WingFoil
    feedback note only if the probes find something to ask.

## The approver's rulings

Given on 2026-12-26, in chat, on points 1 … 8 as shown there: "Come raccomandi", the live probe in a
throwaway repository included.

Given on 2026-12-27, in chat, on this text, with what it adds to points 1 … 8 and points 9 … 11
listed there: "Come raccomandi".

Given on 2026-12-27, in chat, on step 2's offline findings, as six rules shown there: approved
("approva le regole"). (1) The ledger's line is written as git objects, and a ledger or a folder of
its path that is a link is refused. (2) The run log gains at most one record, which WingFoil can
read, and no record is edited. (3) A run whose agent ends with an error is discarded, whatever it
answered. (4) `/wf next` answers from the item's own steps. (5) The script stops on a shallow clone.
(6) For an item at its approved state and not merged, the projection says that the merge comes next,
not another approval.

Given on 2026-12-27, in chat, on the GitHub probe's findings: "Come raccomandi". A comment edited
before the listener reads it launches nothing and gets a fixed reply, whoever edited it; this
replaces, in point 4, a comment counting always as first written. The README says that a review on a
pull request with a conflict starts nothing.

## Steps

On `main` until `submit`, then on the branch; one commit per step that writes. Before every commit,
`repository-practice` rules 2 and 5; after every commit under `.wingfoil/`, `docs/memory/` or
`docs/plans/`, `engine-practice` rule 9's reads. Files staged by name.

1. **This plan:** its independent review (dl-017), the approver's OK, `submit`; `main`'s CI on
   `8f0cf92e` read (`repository-practice` rule 3).
2. **The probes** (architect), as point 8, with commands and exit codes, no local or scratch path.
   For the one on GitHub, claude hands the approver the setup as one packet: the public repository,
   its environment with the branch rule and the dummy secret, a token limited to that repository and
   short-lived, a second account for the fork and the non-member's comments. A finding that changes
   a point goes to the approver before step 3.
3. **The tech-spec** (architect): `memory add --type tech-spec`, its body committed before `submit`
   (W-04).
4. **Independent review** of spec-005 (dl-017), the security of points 1 … 3 and 9 read as an
   attacker would; amended while `draft`; a re-review when a rule changes (`engine-practice` rule
   6); `memory submit` (`draft → pending`).
5. **The approver's gate** (`pending → approved`, or back to `draft`), with the command handed over
   in full.
6. **The amendments** of point 10 and dl-049's note, by hand with an Execution Note on each,
   reviewed (dl-017); the approver's OK on their text, recorded here before the close.
7. **Close:** the branch's CI on the frozen commit; the register's rows; the privacy check; dl-020;
   the close review; on the approver's OK the `--no-ff` merge; the push by the approver, `main`'s CI
   read; the branch removed on the approver's OK; the throwaway repository archived or deleted by
   the approver, and the probe's token revoked; `active → done`.

**Not in this plan:** the listener, its script and any other file of the pack (`author`); any change
of `schema/`; another forge.

## Handoff

- **claude (drafting for the architect):** steps 1 … 4, 6 and 7, except the approvals and the merge
  OK. It never runs `memory approve` or `memory reject`, nor a push of `main`.
- **The approver:** this text; the probe's repository, environment, token and second account; any
  finding that changes a point; spec-005's approval; the OK on the amendments; the merge OK, the
  push of `main`, dl-020's ruling.
- **The reviewers:** separate agent invocations with no part in the text reviewed.
- **Gates:** done, the outline's points 1 … 8 and this text; open, spec-005's approval, the OK on
  the amendments, the merge.
- **Done when:** spec-005 `approved` on `main`, the probes recorded, the charter and spec-004 §5
  amended with the approver's OK, dl-049's note written, the design's row closed and `author`'s
  added, the CI of the branch and of `main` `success`.

## Execution Notes

- 2026-12-26: added with `memory add`; `workflow`, `phase` and `tags` set by hand (`engine-practice`
  rule 1).
- 2026-12-26: independent review (dl-017) of `232e8eab`: approve after amendments; no blocker, five
  major (how the listener knows the review; a queue any commenter could fill, its order and its
  scope over three jobs; a comment edited by another before it is read; two security claims too
  strong; the ledger's line and the permissions missing), eleven medium (a push bringing back a
  branch taken back; a re-run without `receive`; the environments' settings; GitHub's default token;
  the pull request's files in the jobs with the token; a false command in the answer; what the
  projection may show; its staleness; the pause's procedure; the probe's cases and setup; the
  amendments' list and the approver's OK), five minor and two nits, all applied with the reviewer's
  text in the commit that records this note. Points 1, 2, 4, 6, 7 and 9 change: re-review
  (`engine-practice` rule 6).
- 2026-12-26: re-review of `d0149028`: approve after amendments; the 23 findings resolved; no
  blocker or major, four medium (the filter dropping the merge gate's update; a workflow started
  again contradicting itself; the listener's second file and its secrets; the retry's checks), seven
  minor and two nits, applied with the reviewer's text in the commit that records this note, so no
  further re-review, as the review says. Next: the approver's OK on this text.
- 2026-12-26: `main`'s CI on `8f0cf92e` (plan-123's close, the ref read with `git ls-remote`), run
  52016036680, `success`, no annotation: `validate (22.12.0, 1)` 16 min 57 s, `(22.12.0, 2)` 18 min
  40 s, `(22.21.0, 1)` 13 min 47 s, `(22.21.0, 2)` 15 min 8 s, each under 22 minutes; the audit
  steps `success`; Pages 52016036746 `success`. The shards (`repository-practice` rule 3) 1808 s and
  1992 s, 9.2% apart; judged with the nine runs before it, 16069 s and 17000 s, 5.5% apart, within
  20%.
- 2026-12-27: the approver's OK on this text (The approver's rulings); step 1 closes with the
  `submit`.
- 2026-12-27: step 1 closed: `submit` (`draft → active`, `dd306b43`); `workflow status` read against
  `engine-practice` rule 9: nothing new. The branch cut from `main` there.
- 2026-12-27: step 2, offline, the setup: WingFoil 0.3.2
  (`6de2e13c004bbf419acfa7dc4d98d5a7468cd693`), Node.js 22.21.0; plan-121's draft pack rebuilt with
  `requires` at `@^2` and a draft listener script, in scratch, never committed; two projects
  composed (`software`, `methodology/kanban`, the merge pack and the draft, integration branch
  `trunk`, `wip_in_review` 2; `base`, the merge pack and the draft, `main`), `workflow list` exit 0,
  no warning. No `memory approve` or `memory reject` was run: the states only an approval gives
  (`backlog`, a bug's `in-progress`, `approved`, `resolved`) were written by hand in the fixtures'
  commits, so this shows what is read at a state, not the way to it, which plan-121 ran.
- 2026-12-27: step 2, offline, who and what: 37 cases, 37 as expected. The trust file: a member by
  id (the login's case ignored), a stranger, a changed login (a reply), a member's old login under
  another id (dropped), an email `dna.yaml` lacks (a reply), the listener itself (dropped), a file
  that is not JSON (a fault). The mention: heard in a sentence and between signs, not in a quote,
  code, an HTML comment, a longer login or an email. `/wf`: only at the first character, an unknown
  verb told apart. A hostile text (quotes, `$(…)`, backticks, line breaks, control and bidirectional
  characters, a leading `--`) reaches a command as one literal argument, and `memory add
  --title=<it>` run in a shell executes none of it.
- 2026-12-27: step 2, offline, the projection, read from `workflow status --format json` for a task
  and a bug at each state, with and without `software`. The item's steps are the frontier entries
  whose scope names it; `backlog` and `in-progress` give none when only the merge pack's loop is
  open. With a second loop open over `work-item` (a main of the fixture's own, in place of the whole
  life cycle) both runs' steps show, two labels.
- 2026-12-27: step 2, offline, the runs: three clones of one bare origin, `receive`, `run`,
  `publish`, the agent's commits handed over as a git bundle and read with `fetch.fsckObjects`; 43
  cases of the push check, nine with a run of the fake agent through `agent execute` at `in-review`,
  `in-progress`, on a bug and on `base` alone among them. Pushed: the answer, the answer with work
  at `in-progress`, another element's text at `in-progress`. Refused: each case of the charter's
  list, and a link, a submodule, a commit undone by the next, a rewritten branch, no commit at all.
  A person's push during the run: `--force-with-lease` refuses the listener's. The approver's side:
  a push refused, the commit dropped, the branch taken in. The pause: read from the ledger, last
  line of its kind wins. Two first results were slips of the driving script (a case's name matched
  another's; a folder missing) and were run again.
- 2026-12-27: step 2, offline, findings, to the approver before step 3 (points 4, 6 and 9 gain
  rules, none is reversed). (1) A branch whose ledger is a symbolic link made `receive`, which holds
  the forge's token, write outside its clone: the ledger's line is written as git objects, never
  through the work tree, and a ledger or a folder of its path that is not a plain one gets a
  refusal; tried, nothing is written outside. (2) The run log passed unread: a line that is not a
  run record was pushed, and `agent list` then fails on that element: the check refuses an edited
  record, more than one new record, and a run log WingFoil cannot read; tried. (3) `workflow next`
  prints the active run's step, "complete" for an item of another run: `/wf next` answers from the
  item's own steps. (4) In a shallow clone `workflow status` gives a wrong step with no warning
  (`open` for `gate`): the script stops on a shallow clone. (5) An approval owed is in
  `pendingApprovals` when the methodology's run carries it and in `ungated` when none does, and a
  bug at `resolved`, before its merge, is listed there too: the projection reads both, and at the
  approved state says that the merge comes next. (6) An agent that answers and then exits with an
  error passed the check: a run whose exit is not 0 is pushed only if the approver rules so;
  proposed, it is discarded. (7) `memory history` and `dna show` need a checked-out tree, `workflow
  status` does not: `receive` checks the branch out, as data.
- 2026-12-27: step 2, on GitHub, prepared: the throwaway repository's files (the first workflow, the
  listener, the file it calls, a stand-in for the merge gate), written and parsed, not pushed. Read
  in GitHub's documentation meanwhile: a job that calls another file may carry `concurrency`; the
  caller must pass the environment's secret on, by name or with `secrets: inherit`, or the called
  job reads it empty with no error; both are in the probe. The hundred-run limit of the queue is not
  tried: it stays the documentation's word. Next: the approver's word on the offline findings, and
  the repository, its environments, the token and the account.
- 2026-12-27: step 2, on GitHub, the setup, by the approver:
  `wingfoil/pull-request-conversation-probe`, public; its environments `probe-forge` and
  `probe-agent`, each limited to `main`, each with a dummy secret; the machine account
  `wingfoil-dev` with write access and a fine-grained token limited to the repository, expiring on
  2027-01-03, read from a file and never printed. The workflows pushed to `main` by the approver;
  branches, pull requests, reviews and comments by claude through that account. The token's first
  writes were refused, the organization's approval of it missing; nothing had been written.
- 2026-12-27: step 2, on GitHub, as the documentation says. `issue_comment` and `workflow_run` run
  `main`'s file, for a pull request that changes the workflows and for one into another branch too;
  `pull_request_review` runs the pull request's file, at `refs/pull/<number>/merge`. A changed
  review workflow and a new workflow on the branch, both naming an environment, are refused ("is not
  allowed to deploy to probe-agent due to environment protection rules"), and the secret read
  without the environment is empty. The two files work: the called jobs receive the environments'
  secret when the caller passes it by name, and an empty one, with no error of GitHub's, when it
  does not; the check for a missing secret ends the run. A push with the machine account's token
  starts the gate; one with the default token leaves it at `action_required`.
- 2026-12-27: step 2, on GitHub, the queue: six comments on one pull request in ten seconds, one of
  a minute's work: all six ran, one at a time, each run's three jobs together before the next one's
  first, none cancelled. The order was that in which the filters ended, not the comments': the
  second comment ran last. Other pull requests' runs went on beside them.
- 2026-12-27: step 2, on GitHub, the run name: a branch's review workflow wrote another pull
  request's number and a false id, and the listener read them; `workflow_run`'s own `pull_requests`
  named the right one in the eight runs read. A review's run started again starts the listener
  again, with the same name and the listener's attempt 1: only the ledger, or the mark in the reply,
  tells it apart. "Re-run failed jobs" ran `run` and `publish` again without `receive`, whose
  outputs were the first attempt's, `github.run_attempt` 2 in both.
- 2026-12-27: step 2, on GitHub, two findings, to the approver before step 3. (1) Point 4 rests on
  the event's text being the one first written: a comment edited a second after it was created
  reached the workflow already edited, twice out of two; edited 27 seconds after, the event kept the
  first text. The event alone does not show it; the forge's `lastEditedAt` does, with the editor.
  Proposed: a comment edited before `receive` reads it launches nothing and gets a fixed reply, as
  an edited review does. (2) A review on a pull request with a merge conflict starts no workflow at
  all, so nobody can answer it: the README says to solve the conflict, or to comment, which does
  start one (tried). An edited review shows `lastEditedAt` too.
- 2026-12-27: step 2, on GitHub, not done yet: a comment by a non-member and a review on a fork's
  pull request, which need a second account. Not tried: the queue's limit of a hundred.
- 2026-12-27: step 2, on GitHub, the last cases, with the approver's own account as the second one,
  which the trust file does not name: its comment is dropped by the filter, though GitHub marks it
  `MEMBER`; no job with an environment starts. On its pull request from a fork the gate's completion
  and a review reach the listener with `main`'s file and an empty `pull_requests`, the run's branch
  is the fork's `main`, and for the review `head_repository` names the base repository, not the
  fork: whether a pull request is a fork's is read from the pull request alone. Step 2 is done; the
  repository and the token stay until the close, for a check the reviews may ask.
- 2026-12-27, step 4: two independent reviews of spec-005 at `6e60c155`, both "approve after
  amendments", no blocker. Coherence: 4 major, 10 medium, 7 minor, 3 nits. Security: 8 major, 9
  medium, 7 minor, 2 nits. Applied to spec-005, two of them in another form (its Execution Notes).
  Checked again here: git 2.43 lets a malformed tree through from a bundle and refuses it over
  `file://`; `download-artifact` writes by default into the workspace; GitHub's fine-grained tokens
  do not work for a collaborator who is not a member. Read in WingFoil 0.3.2's code, not run here:
  it takes operations and approvals from the commit message.
- 2026-12-27, step 4: the two re-reviews at `dc103211`, both "approve after amendments", no further
  one needed with their texts, all applied. Security: 1 major (a commit's `encoding` header), 1
  medium, 3 minor, 1 nit. Coherence: 6 medium, 9 minor. The forge's comparison of two commits, which
  §6.2 now uses, tried on the probe repository: a genuine review's commit is the head or behind it,
  the forged run's and the fork's diverge. Next: the approver reads what spec-005 decides beyond the
  rulings, before the submit.
- 2026-12-27, step 4: the approver confirmed what spec-005 decides beyond the rulings, shown as a
  list before the submit. The largest: only an organization's repository; no command and no approval
  answered on a pull request that changes a protected file; an approval counts only on the content
  it was given on; the agent changes no element's frontmatter and adds, removes or renames none;
  `/wf bug` and `/wf dl` give the ready `memory add`.
- 2026-12-27, step 4: spec-005 submitted (`8a78205b`, draft → pending). `workflow status` against
  `engine-practice` rule 9: plan-010's run, dl-007 and, new, spec-005 as ungated, routed to the
  approver: the expected entry (W-17), added as transient in this commit (`engine-practice` 1.3.9).
  Step 5, the approver's gate, is open.
- 2026-12-27, step 5: the approver approved spec-005 (`d77be0cc`, pending → approved); its transient
  entry removed in this commit (`engine-practice` 1.3.10). `workflow status` names plan-010's run
  and dl-007 only. Step 6 starts: the amendments of spec-005 §12.
- 2026-12-27, step 6: the charter, spec-004 §5 and dl-049 amended (`9244e659`) as spec-005 §12
  lists; independent review (dl-017): approve after amendments, no blocker, 1 major, 3 medium, 6
  minor, 1 nit, all in the charter and all applied with the reviewer's text; no re-review needed.
  The approver's OK on the amended text is owed.
- 2026-12-27, step 6: the approver's OK on the amended charter, spec-004 §5 and dl-049's note, as at
  `cc048e19`. Step 7, the close, starts: the branch pushed for its CI.
- 2026-12-27, step 7 (close). The register (`repository-practice` rule 4), in the commit that
  records this note: the `design` row moved to Closed, settled by spec-005 (plan-124); the `author`
  row added (point 11); a row added for a feedback note to WingFoil: the numeric account id beside
  `handles` (S5-O2), and two behaviours the reviews met (operations and approvals read from the
  commit message alone; a symbolic link in `.wingfoil/` followed). The root README's list of
  specifications gains spec-005. `workflow list` exit 0 with the table's 11 warnings; `workflow
  status` against rule 9's table: plan-010's run and dl-007 only. `git diff main --stat` names
  spec-005, spec-004, the charter, dl-049, `engine-practice` (its version line only, 1.3.8 → 1.3.10,
  the transient entry added and removed), the root README, the register and this plan. The privacy
  check (`repository-practice` rule 2) of the branch's diff and messages against `main`: no local or
  temporary path, no session or transcript, no private or coordinating project.
  - **Stage-close log** (`engine-practice` rule 3): phase `design`; its `produces`, spec-005 under
    `docs/memory/tech-spec/`, `approved` (`d77be0cc`); gates done: the outline, this plan's text,
    the rulings on the two probes' findings, the decisions beyond the rulings, spec-005's approval,
    the OK on the amendments (all by 2026-12-27); open: the merge OK, the push of `main` by the
    approver, dl-020's ruling, the end of the probe's repository and token.
  - Close review (dl-017) of `06b54542`: approve after amendments; no blocker or major, one medium
    (S5-O2 had no row), two minor, one nit, all applied; no re-review. It ran both behaviours on
    0.3.2, in scratch repositories: a hand-written commit that adds one body line shows as an
    approve with its approver, the state unchanged; a link at `.wingfoil/memory.yaml` is followed
    and its lines printed.
  - The branch CI on the frozen commit (the last one after the close review's amendments, not
    `be069a01`), the merge and `main`'s CI follow, each recorded when done.
- 2026-12-27: the branch CI on the frozen commit `48e43b41` (dl-039 R3): run 52165232561 `success`,
  `validate (22.12.0, 1)` 839 s, `(22.21.0, 1)` 1024 s, `(22.12.0, 2)` 876 s, `(22.21.0, 2)` 975 s,
  none over 25 minutes, no job carrying any annotation. The commit after it changes only this plan's
  notes (docs only, no rerun). The merge OK is asked next.
- 2026-12-27: the merge, on the approver's OK: `--no-ff` into `main` (`facfb24d`), `check:texts`,
  `workflow list`, `lint` and `check:composition` exit 0 after it, `workflow status` listing
  plan-010's run and dl-007 alone; pushed by the approver, `git ls-remote` equal to `HEAD`. `main`'s
  CI on `facfb24d`: run 52169335922 `success`, `validate (22.12.0, 1)` 664 s, `(22.21.0, 1)` 803 s,
  `(22.12.0, 2)` 861 s, `(22.21.0, 2)` 889 s, none over 25 minutes, no job carrying any annotation;
  Pages run 52169335899 `success`. The shards (`repository-practice` rule 3): 1431 s and 1717 s,
  16.7% apart; judged with the nine runs before it, 16270 s and 17211 s, 5.5% apart, within 20%.
- 2026-12-27: dl-020, the approver's ruling: nothing more to fold back; the charter, spec-004 §5 and
  dl-049's note were amended at step 6, and the note to WingFoil is in the register. The branch and
  its worktree removed on the approver's OK, locally and on GitHub.
- 2026-12-28: the end of the probe (step 7: the token revoked, the throwaway repository archived,
  its fork deleted) is not done; on the approver's ruling the plan closes without it, and a row of
  the register holds it, owner the approver, before the pack's `author` plan starts. Handoff's "done
  when" met: spec-005 `approved` on `main`, the probes recorded, the charter and spec-004 §5 amended
  with the approver's OK, dl-049's note written, the register's rows moved and added, the CI of the
  branch and of `main` `success`. This plan `active → done`.
