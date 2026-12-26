---
id: plan-124-pack-cycle-design-governance-pull-request-conversation
type: plan
title: "pack-cycle design: governance/pull-request-conversation"
status: draft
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
- an environment can be limited to named branches, matched against the run's `GITHUB_REF`; on a
  private repository this asks for a paid plan;
- a concurrency group keeps one run and one pending run, a newer pending one replacing the older;
  with `queue: max`, up to 100 wait, in the order they began to wait.

**Inputs.** The charter (Trust, Acceptance, Open points); plan-121 (rulings, step 2's run); plan-123
points 1, 4 and 7; dl-049 D3, D6, D7; dl-062 K1, K2 and K6; spec-002 §2; spec-004 §4, §5 and §6.4;
F-058 and F-060; W-24.

## Proposed outline (ruled by the approver before `submit`)

Points 1 … 8 were shown to the approver in chat on 2026-12-26 and taken as recommended (below).

1. **The secrets are read from the default branch only** (Open point 3). *Recommended:* two
   workflow files. The first, on `pull_request_review`, has no secret, no write permission and no
   code of the repository: it only ends. The second, the listener, starts on `issue_comment` and on
   the first's completion (`workflow_run`), both from the default branch. The secrets are in GitHub
   environments limited to the default branch, so a workflow changed on another branch cannot read
   them. The listener believes nothing the first workflow says: it reads the review, its author and
   the pull request again from the forge.
   - *Said as limits:* on a private repository the environments' branch rule needs a paid plan;
     without it whoever can push a branch can read the secrets, as in any such repository, and the
     README says so. Whoever can change the default branch can change the listener.
   - *Alternative:* one file on both events, as the charter has it: whoever pushes a branch can
     change the job that holds the token.
2. **Three jobs, not one** (Open point 3; **changes the charter**, whose Ships has the first push
   "in the same job"). *Recommended:*
   - `receive`, with the forge's token: who, what and which state; the ledger's line, committed and
     pushed; the `/wf` commands and the fixed replies;
   - `run`, with the agent's credential and no forge token, its own read-only permission aside, and
     none kept in the git configuration: `agent execute`; its commits leave it as data;
   - `publish`, with the forge's token: the push check, the push, the answer, the projection.

   Each job is a machine of its own. `receive` and `publish` run the script of the default branch,
   never the pull request's, and `publish` treats what `run` hands over as untrusted.
   - *Said as a limit:* `run` executes the branch's code beside the agent's credential, so a member
     who can push a branch can reach that credential.
   - *Alternative:* one job, the token removed before the agent starts: the agent then runs on the
     machine that held it.
3. **The trust file** (Open point 1; **refines the charter**, whose file maps a login to an email).
   *Recommended:* `.github/wingfoil-members.json`, read from the integration branch: for each member
   the login, GitHub's numeric account id and the `team.members` email. The id decides, since a
   login can be changed and then taken by another account; the login is for the reader, and one that
   no longer matches the id is refused with a reply that says so. JSON, so that the script needs no
   library. *Alternative:* the login alone.
4. **No comment lost** (Open point 1). *Recommended:*
   - one concurrency group per pull request, shared by both events, with `queue: max` and no run
     cancelled; the hundredth-and-first comment is the stated limit;
   - the ledger's push refused because the branch moved: the script reads the state and the trust
     again on the new head and tries again, at most three times, then replies that nothing was run;
     no agent runs on a comment that is not in the ledger on the forge;
   - the agent fails, times out or writes no answer: the comment stays in the ledger, a fixed reply
     says so, and no run is tried again by itself; the member comments again;
   - a comment already in the ledger never launches a second run, a re-run of the workflow included.

   *Alternative:* no queue, each run handling every unanswered comment it finds on the forge: it
   works where `queue` does not exist, but has no order of its own and needs a mark on each comment
   answered with a fixed reply.
5. **The mention and the commands** (Open point 1). *Recommended:* `@` and the login of the
   listener's own account, as a whole word, outside quoted lines and code; a `/wf` command only at
   the start of the comment, one per comment. The account's login, the integration branch and the
   WingFoil version are values the project sets at the top of the listener's file, as the merge
   gate's file does: the pack gains **no parameter**, since none reaches an extra.
   *Alternative:* a fixed word of the pack's.
6. **The projection says when it is true** (Open point 4). *Recommended:* the comment names the
   commit it was read at, the item's state, the current phase of each open run, the open approvals,
   whether an agent run is under way and whether the pull request is parked. It is updated at the
   start and at the end of each listener run, and when the merge gate's workflow completes
   (`workflow_run`), so an approve pushed by the approver is seen. That last update launches no
   agent and commits nothing. The labels `wf:<phase>` follow the same reading: one per open run's
   current phase, those that no longer hold removed, labels of other names never touched.
   *Alternative:* updated only at a comment, so that after the approve it would still ask for one.
7. **An approve made while an agent runs.** The approver approves in a local clone; if the listener
   pushes in between, the approver's push is refused, and an approve rebased or merged by hand is
   refused by the gate (spec-004 §6.4): it must be made again on the new head. WingFoil cannot
   prevent it. *Recommended:* the projection shows the run under way, and the README and the
   directive say to give `/wf park` first, wait for the run to end, take the branch in, then
   approve. `/wf park` stops new runs and does not cancel one under way. *Alternative:* no pause
   advised, the approve made again when it happens.
8. **The probes, before the text** (Open point 5, dl-062 K6):
   - **offline,** on WingFoil 0.3.2 with the fake agent, in scratch repositories: the trust file
     (known, unknown, renamed, an email `dna.yaml` lacks); what `workflow status` and `workflow
     next` give the projection and the labels, for a task and a bug, in each state, with and without
     `software`; each `/wf` command; the ledger's lines and the pause; the agent's commits handed
     from one clone to another as data, then the push check on them;
   - **on GitHub,** in a public throwaway repository with a dummy secret and no agent: which file
     each event runs, a workflow changed on a branch included; that a job on another branch does not
     get the environment's secret; the `workflow_run` payload for a review, a fork's included; the
     order and the count of a queue of comments; that a push with the project's token starts the CI
     and one with GitHub's default token does not. It is not the charter's live run, which stays the
     first release's.

   *Alternative:* the documentation alone, and GitHub's behaviour met at the first release.
9. **The push check** (Open point 2). *Recommended:* spec-005 writes the charter's list ("What is
   pushed") as numbered rules, each with its reason and its refusal's message, read on the commits
   between the head `receive` pushed and the head `run` hands over. A person's commit made during
   the run is only a moved branch: the run is discarded, never merged with it.
10. **The element and what it amends.** `spec-005`, proposed title "The pull request conversation:
    the listener, the ledger and the push check". Once approved, in this plan: the charter amended
    in place (points 1 … 3, its Open points answered), with an Execution Note; spec-004 §5's line
    "a CI workflow on `issue_comment` and `pull_request_review`" folded back (dl-020). dl-049 is not
    amended: D3 names the events, not the files or the jobs, and a note there names the change.
11. **Owed after it:** the `author` plan (its tasks listed by it), a register row; a WingFoil
    feedback note only if the probes find something to ask.

## The approver's rulings

Given on 2026-12-26, in chat, on points 1 … 8 as shown there: "Come raccomandi", the live probe in
a throwaway repository included. Points 9 … 11, and what this text adds to the others, go to the
approver with it.

## Steps

On `main` until `submit`, then on the branch; one commit per step that writes. Before every commit,
`repository-practice` rules 2 and 5; after every commit under `.wingfoil/`, `docs/memory/` or
`docs/plans/`, `engine-practice` rule 9's reads. Files staged by name.

1. **This plan:** its independent review (dl-017), the approver's OK, `submit`; `main`'s CI on
   `8f0cf92e` read (`repository-practice` rule 3).
2. **The probes** (architect), as point 8, with commands and exit codes, no local or scratch path.
   For the one on GitHub, claude hands the approver the setup as one packet: the repository, its
   environment with the dummy secret, the account's token. A finding that changes a point goes to
   the approver before step 3.
3. **The tech-spec** (architect): `memory add --type tech-spec`, its body committed before `submit`
   (W-04).
4. **Independent review** of spec-005 (dl-017), the security of points 1 … 3 and 9 read as an
   attacker would; amended while `draft`; a re-review when a rule changes (`engine-practice` rule
   6); `memory submit` (`draft → pending`).
5. **The approver's gate** (`pending → approved`), with the command handed over in full.
6. **The amendments** of point 10, reviewed (dl-017).
7. **Close:** the branch's CI on the frozen commit; the register's rows; the privacy check; dl-020;
   the close review; on the approver's OK the `--no-ff` merge; the push by the approver, `main`'s CI
   read; the branch removed on the approver's OK; the throwaway repository archived or deleted by
   the approver; `active → done`.

**Not in this plan:** the listener, its script and any other file of the pack (`author`); any change
of `schema/`; another forge.

## Handoff

- **claude (drafting for the architect):** steps 1 … 4, 6 and 7, except the approvals and the merge
  OK. It never runs `memory approve` or `memory reject`, nor a push of `main`.
- **The approver:** this text; the probe's repository, environment and token; any finding that
  changes a point; spec-005's approval; the merge OK, the push of `main`, dl-020's ruling.
- **The reviewers:** separate agent invocations with no part in the text reviewed.
- **Gates:** done, the outline's points 1 … 8; open, this text, spec-005's approval, the merge.
- **Done when:** spec-005 `approved` on `main`, the probes recorded, the charter and spec-004 §5
  amended, the design's row closed and `author`'s added, the CI of the branch and of `main`
  `success`.

## Execution Notes

- 2026-12-26: added with `memory add`; `workflow`, `phase` and `tags` set by hand (`engine-practice`
  rule 1).
