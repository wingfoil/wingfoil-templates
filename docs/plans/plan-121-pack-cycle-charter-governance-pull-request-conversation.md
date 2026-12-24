---
id: plan-121-pack-cycle-charter-governance-pull-request-conversation
type: plan
title: "pack-cycle charter: governance/pull-request-conversation"
status: active
workflow: "pack-cycle"
phase: "charter"
tags: ["packs","pull-requests","governance","W17"]
---

## Context

The `charter` phase of `pack-cycle` (v10) for `governance/pull-request-conversation`, feature F4.13,
the second and last of W17's features. The request was captured and ruled through `pack-ingest`:
dl-049 (approved on 2026-12-03), whose D1, D3, D6, D7, D8 and D10 are this charter's scope. D8's
order is met: `governance/pull-request-merge` is accepted, published at 1.0.0 (prel-013) and has had
its retrospective (dl-062); the two `governance-evolution` plans dl-062 placed between the two
cycles are done (plan-115, plan-116), and so are the plans the approver ordered after them (plan-117
… plan-120).

**What this plan produces:** the charter `pack-governance-pull-request-conversation`, `accepted`. As
`pack-cycle` › `charter` and dl-049 D6 ask, it records first a run of a draft of the pack on the
newest WingFoil release `compat.yaml` lists (0.3.2), whose findings settle this outline's points
with the approver.

**What a probe of 0.3.2 found before this outline** (dl-062 K6; Execution Notes 2026-12-24). Two of
dl-049 D3's clauses cannot be built as written, and a third gives a poor result:
- **A comment has no way in.** `wingfoil agent execute` takes no text: the agent's prompt is fixed,
  and names only the role, the element and the commit its context is read at.
- **The run log takes no `inbound` entry.** Its reader accepts WingFoil's own records only: one
  foreign line in `<element>.jsonl` makes `agent execute` and `agent list` fail for that element.
- **The phase's role is the wrong one while the pull request is open.** `pull-request-merge` opens
  it once the item is `in-review`. The methodology's next step is then `approve`, the approver's,
  which WingFoil never lets an agent run; the only step an agent can run is the merge pack's own
  `gate`, whose role checks and records the merge. The step that changes the work, `build`, comes
  back only after a reject.

Three more shape the pack: the built-in agent adapters need a terminal, so a CI job needs an adapter
of the project's own; no pack declares `paths.runs`, without which `agent execute` refuses to start;
and `handles` on a member of `dna.yaml` is ignored with a warning, which `pack-compatibility`
refuses.

**Hosting.** `pack-cycle` is hand-run (`engine-practice` rule 3, W-17), as plan-104 was: the plan
added with `memory add`, its fields edited, its stage-close log kept. It runs on branch
`pack/governance-pull-request-conversation-charter`, from `main` at the commit that submits it. No
wave opens (dl-020): W17 is open; no tech-spec is built on here.

**`main` before this plan** (`repository-practice` rule 3): plan-120's last push, `32616591`, read
with `git ls-remote`; its CI, run 51547123340, read in the notes before `submit`.

**Inputs read first.** dl-049, dl-062 (K1 … K6, N1 … N3), dl-032 E2 … E4, dl-037, dl-021 R1;
spec-004 §4, §5, §10; the charter `pack-governance-pull-request-merge` and the pack itself; plan-104
(this plan's model) and plan-105; `methodology/kanban`'s `work-item` and `methodology/scrum`'s
`backlog-item`; `governance/feedback`'s `feedback-ingest`; F-058 item 4.

## Proposed outline (ruled by the approver before `submit`)

A point marked **departs** changes a clause of dl-049 D3. *Recommended:* the charter lists these
departures in a section of its own, so that the approver's acceptance rules them, and a note on
dl-049 names it, as for plan-105's departure from Q3 (a) (dl-062 D5): one gate instead of two, each
departure read beside the design it serves. *Alternative:* a decision-log amending D3, written and
approved before the charter; plan-104 point 3 held that a departure from dl-049 needs one.

1. **Identity.** `governance/pull-request-conversation`, `axis: governance`, element
   `pack-governance-pull-request-conversation`; `requires: [governance/pull-request-merge@^1]` (D1),
   whose own requirement brings `base@^2`; `conflicts: []`; `requires_capabilities:
   [workflow-engine]`; `pack.yaml` format 3, since it ships extras. A maintained line of the
   official catalog (dl-001 D7), which the approver confirms here.
2. **Scope of the first version.** *Recommended:*
   - a CI listener (`issue_comment`, `pull_request_review`) and its script, shipped as extras
     (spec-004 §5);
   - a directive, `pull-request-conversation`, bound `global`: how an agent reads and answers a
     comment, what it may change, that a forge approval is no approval, and that a coordinator never
     decides a gate;
   - a `dna` fragment that declares `paths.runs`, the run log's folder;
   - the ledger (point 4), the projection (point 6), the `/wf` commands (point 7);
   - README and CHANGELOG, two examples and one preset.

   No forge adapter manifest (spec-004 §5: no release reads the kind) and no bindings fragment: a
   pack binds only tokens its own workflows use, and this one ships **no workflow**. A conversation
   is not a step of the item's life: it completes no phase and moves no state. *Alternative:* a
   workflow of its own, iterated over the items in review, whose steps would sit on the engine's
   frontier beside the merge pack's with nothing to complete them.
3. **Who answers (departs: "the role is the phase's").** A comment counts when a member mentions the
   agent, or leaves a "request changes" review (D3). *Recommended:* the item's state decides the
   role, read at the pull request's head, never the commenter:

   | Item's state | What it does |
   |---|---|
   | `in-progress` (as a rule, after a reject) | launches `developer` (`product-owner` without `software`), who may change the branch |
   | `in-review` | launches `reviewer` (`product-owner` without `software`), who answers and changes no work; if a change is wanted, the reply carries the approver's exact `memory reject` command |
   | any other (`backlog`, `approved`, a bug's `planned` or `resolved`, …) | launches nothing; a fixed reply says why |

   Nothing is launched after the approve because a later change would be merged unapproved: the
   merge gate reads the approve, not what follows it.
   *Alternative (a), D3 to the letter:* the role of the step on the frontier. While the item is
   `in-review` that is `gate`'s, so a comment would launch the role that records the merge check,
   for a question that has nothing to do with it.
   *Alternative (b):* no agent at `in-review`, so the pull request answers only after a reject.
4. **The ledger (departs: "an `inbound` entry of the run log").** The comment's text, author, URL
   and hash are committed before the run. *Recommended:* a file of the pack's own per item,
   `docs/conversations/<element>.jsonl`, only ever added to. The script commits the comment there
   under the agent's identity and pushes it before the run, so a discarded run loses no comment, and
   its reply says it was discarded. The directive tells the agent to read the entry and to add its
   answer after it, with the handoff WingFoil's prompt would have it write in the element; the
   script then posts the answer, so the agent never holds the forge's token. The folder is fixed: no
   parameter reaches an extra (spec-004 §4). The element's file is left untouched, so a comment
   never changes Memory nor what the merge gate reads; if step 2 shows that an agent cannot be
   steered from WingFoil's handoff, the point comes back to the approver. *Alternative:* a section
   of the element itself, which does reach the agent's context by itself (probed), but writes a
   commenter's text into Memory, on an element that may be under approval. Without an input of
   WingFoil's own, "the agent read it" rests on the directive: the charter says so. On a public
   repository a recorded comment stays in the history for good, which the README tells the project.
5. **Trust (departs: `handles` in `dna.yaml`; a non-member's comment captured as feedback).**
   *Recommended:* a file of the project, shipped as an extra, mapping each forge login to a
   `team.members` email; the listener reads it from the integration branch and refuses an email
   `dna.yaml` does not hold. When a WingFoil release reads `handles`, it takes over. *Alternative:*
   the forge's own "member" or "collaborator" mark, which needs no file but names people WingFoil
   does not know. In every case:
   - **who:** anyone else's comment, the listener's own account's, or one on a pull request from a
     fork launches nothing. D3 lets a non-member's be captured as feedback "at most": this version
     does not, since anyone could then write into the repository; a person captures it with
     `feedback-ingest`;
   - **what the agent is told:** the text reaches the script as data, never inside a shell command,
     and the directive treats text a member quotes as untrusted;
   - **what runs:** a pull request that itself changes `.wingfoil/`, the CI files, the pack's
     scripts or the trust file gets no agent;
   - **what is pushed,** after each run, by the script and never by the agent: nothing, if a new
     commit has another author or committer than the agent, changes any element's state, records a
     finalize, touches the files above or the item's own element, or edits a line already in the
     ledger; at `in-review`, nothing beyond the ledger and the run log. WingFoil alone does not
     protect the approval here: it trusts the email git is configured with, which a job can set;
   - **when:** one run at a time per pull request; an edited comment starts none; the state is read
     again before the push, and the run is discarded if the branch has moved.

   A limit remains: GitHub runs the listener for a review from the pull request's own branch, so
   whoever can push a branch here can change it. They already hold write access; the `design` phase
   says how far the secrets can be kept from it.
6. **The projection (departs: "the PR body").** *Recommended:* one comment the listener writes and
   then updates, with the run's phases and the open approvals from `workflow status`, plus the
   `wf:<phase>` labels. The body holds the `Implements:` line the merge gate reads, and an edit of
   it made with the project's own token runs the gate again. *Alternative:* a marked region of the
   body, as D3 has it.
7. **The commands (departs: `/wf bug` and `/wf dl` map to the ingests).** `/wf status` and `/wf
   next` print WingFoil's answer. *Recommended* for `/wf bug` (with `software`) and `/wf dl`: the
   reply carries the ready command that opens the ingest with the comment as its source, and a
   person runs it from the integration branch. *Alternative:* the listener commits the new element
   itself: on the item's branch it would travel with an unrelated change, after the approve
   included, and two open branches could take the same number. *Recommended* for `/wf park
   <reason>`, whose verb D3 leaves to the charter: a pause of the pack's own, kept in the ledger and
   lifted by `/wf resume` (**new**), both accepted only at `in-progress` and `in-review`, since
   after the approve nothing more is committed on the branch. WingFoil's `memory park` is another
   thing: it sends the task back to `backlog`.
8. **A reject and an approval on the forge.** As D3: at a "request changes" review, or when asked,
   the threads still open become the `--reason` of the `memory reject` command handed to the
   approver; a forge approval from the approver's account is answered with the exact `memory
   approve` command. Nothing is committed for either.
9. **The agent in CI.** The project supplies what the pack cannot ship, each in the README's
   procedure: the agent's `email` and `adapter` in `dna.yaml`, an adapter of its own that needs no
   terminal, the agent's credential as a CI secret, and a token whose pushes start the CI (GitHub's
   default one does not, so the merge gate would not run on the agent's commits). *Recommended:* the
   pack names no agent product; the examples and tests use the fake adapter.
10. **A `design` phase follows,** as for the merge pack (dl-062 K1): a tech-spec with the listener's
    contract (events, permissions, trust, the ledger's format, the push check, the token's reach).
    `schema/` unchanged. *Alternative:* straight to `author`, the contract written in the tasks; not
    advised for a job that holds a write token and answers to comments.
11. **A feedback note to WingFoil,** written in this plan after step 2: an input for `agent
    execute`, recorded with the run. Points 3 and 4 are workarounds until then; `handles` is already
    asked (F-058 item 4).
12. **Acceptance** (dl-049 D6), beyond the merge pack's common criteria (composition with no
    warning, examples, preset, catalog, adoption run). Offline, against the fake forge extended with
    comments, reviews, their threads and labels, and its contract test:
    - a member's comment reaches the role of point 3's table, and is in the ledger before the run;
    - a non-member's, the listener's own or a fork's launches nothing; a re-run from the ledger
      gives the same input;
    - each case of point 5 that must not be pushed is not: another file at `in-review`, a state
      change, an approve under the approver's email, an edited ledger line, a branch that moved;
    - a forge approval writes no commit;
    - after a conversation the merge gate still passes on an approved item.

    Then a live run in a public sandbox at the first release, never in CI. D6 asks a `check:runs`
    run of "each pack [that] ships workflows": this one ships none, so its scenario drives the merge
    pack's with this pack composed.
13. **Adoption:** any WingFoil project on GitHub that has the merge pack; not this repository (D10).

## The approver's rulings

Given on 2026-12-24, in chat, on the outline as re-reviewed at `452e9688`: every point as
recommended ("Come raccomandi"). The maintained line confirmed (point 1, dl-001 D7); the departures
from dl-049 D3 of points 3 … 7 ruled as written there, listed in a section of the charter and
accepted with it, a note on dl-049 naming it; `/wf resume` (point 7); a `design` phase after the
charter (point 10); the feedback note (point 11). A finding of step 2 that changes a point goes back
to the approver before step 3.

On step 2's findings (2026-12-24, "Come raccomandi"): point 1's `requires` is `base@^2` and
`governance/pull-request-merge@^1`; what the merge gate of `governance/pull-request-merge` 1.0.0
lets pass (work after the approve, an approve written by hand) is captured as a bug, with a plan of
its own, after this charter and fixed before this pack's first release.

On the rules the charter's reviews added (2026-12-24, "Come raccomandi", the charter as at
`2c4e79fd`): all taken. A "request changes" review is recorded and answered like a comment, its
answer carrying the reject command only at `in-review` (point 8 corrected); the agent adds to the
ledger only its one answer, never creates or removes a Memory element, never publishes a merge
commit, and never builds a command handed to a person, which the script does; the `/wf` commands
are the members' alone; while parked, comments and reviews get a fixed reply and launch nothing, a
forge approval still answered; the item is found from the title and the `Implements:` line, none or
two launching nothing. Whether `requires` then excludes the merge pack's 1.0.0 stays an Open point
of the charter, for the `design` phase.

## Steps

On the branch above. Before every commit, `repository-practice` rules 2 and 5; files staged by name.

1. **This outline:** independent review (dl-017); the approver's rulings; `main`'s CI read, its
   shards' two times recorded; `submit` (`draft → active`) on `main`; `workflow status` read against
   `engine-practice` rule 9.
2. **The run on the engine** (dl-032 E2, dl-037 E1, E2). A draft of the pack as an untracked overlay
   under `tests/fixtures/`, a first version of the push check's script included, `npm run validate
   -- --overlay` on it; then, in scratch repositories on 0.3.2, composed with `software`,
   `methodology/kanban` and the merge pack, and with `base` and the merge pack alone: one task
   through a comment at `in-review`, a reject, a comment in work, the approve, the merge gate and
   the merge; a second task approved at once with a comment after it; a bug the same way as the
   first task. Each comment is a ledger commit and an `agent execute` with a fake adapter; no forge
   is called. The fake agent follows the directive on the handoff; it is also made to misbehave, by
   following WingFoil's prompt instead, and by a commit written by hand as an approve under the
   fixture's fictional approver, and the item is moved while a run is under way. One launch of a
   real agent, which the approver runs in a terminal from a command handed over, shows where such an
   agent writes its handoff (point 4). The approves and rejects of the scratch repositories are the
   approver's, from commands handed over, as in plan-104. This settles points 2, 3 and 4 and point
   5's push check; the trust file, the projection and the commands are the `design` phase's to
   probe. Recorded here with commands and exit codes. A finding that changes a point goes to the
   approver before step 3.
3. **The charter:** `memory add --type pack`, `pack_path` and `requires` filled by editing the draft
   (W-02), its sections as `pack-governance-pull-request-merge`'s, step 2 cited; the notes on dl-049
   for the points that depart; the feedback note of point 11.
4. **Independent review** of the charter and the note, amended while `draft`; `memory submit`
   (`draft → proposed`); `workflow status` read again.
5. **The approver's gate:** `proposed → accepted`, with the full command, or back.
6. **Close:** the branch's CI on the frozen commit, its privacy check, the close review; on the
   approver's OK the `--no-ff` merge, the push by the approver, `main`'s CI read; the owed rows
   added; dl-020's ruling; `active → done`.

Not in this plan: the `design` tech-spec, the pack's tasks and release, any change of the merge
pack.

## Handoff

- **The approver:** this outline (points 3 … 7 above all); a finding of step 2 that changes a point;
  the charter's acceptance; the merge, the pushes of `main`, dl-020's ruling.
- **claude:** the rest; never `memory approve` or `memory reject`, never a push of `main`.
- **Reviewers:** separate agents, for the outline, the charter and the close.
- **Done when:** the charter is `accepted` on `main` with step 2's run recorded, dl-049 has its
  notes, the feedback note is written, the owed rows are added, and the branch's and `main`'s CI are
  `success`.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-24: added (`31a614ec`); `workflow` and `phase` set by hand (`engine-practice` rule 1).
- 2026-12-24: the probe of WingFoil 0.3.2 before the outline (dl-062 K6), in a scratch repository
  scaffolded by `wingfoil init --template Kanban`, with one task and a custom adapter launching a
  fake agent that reads its context from WingFoil's MCP server, as the prompt tells it.
- 2026-12-24, the probe's results: (i) `agent execute --element task:<id> --role developer`, no
  terminal, exit 0 with `terminal: optional` in the adapter; with `terminal: required`, as both
  built-in adapters have it, "interactive launch needs a terminal on stdin and stdout". (ii) The
  command's options hold no text (`--prompt`: unknown option); the prompt names the run, the role,
  the element and the MCP resource, no more. (iii) A line added to the element's own file is in the
  context the agent reads. (iv) A foreign line in the run log: `agent list --past` and `agent
  execute` both fail, "line 4 is not a valid run record: missing key 'id'"; a file in a subfolder of
  the run log's is not read and harms nothing. (v) `--role approver`: "role 'approver' is never
  executed by an agent". (vi) `handles` on a member: "unknown field(s) ignored:
  team.members[0].handles" on every command. (vii) An agent's email on a reserved domain
  (`.example`) is refused, which the pack's fixtures must allow for.
- 2026-12-24: independent review of the outline (dl-017, `8ad27b20`): approve after amendments; no
  blocker, five major (the claim that no agent holds a step at `in-review`, false: the merge pack's
  `gate` does; the push check refusing an agent that writes WingFoil's handoff; an approve forged
  from the job; the pull request's own code beside the secrets; `/wf bug` and `/wf dl` committing on
  the item's branch after the approve), six medium (departures not marked; how they are ruled; the
  state table's holes; `paths.runs`, the agent's email and adapter; the ledger's path as a
  parameter; what step 2 settles) and three minor (an edit by the default token; the open threads in
  the fake forge; the shards' times), all applied in the commit that records this note. Points 3, 5
  and 7 change: re-review (`engine-practice` rule 6).
- 2026-12-24: re-review of `de57f1c2`: approve after amendments; the 14 findings applied; one major
  (points 4 and 5 contradicting each other on the element's Execution Notes: the handoff goes to the
  ledger and the push check refuses the element's file), four medium (who commits the ledger's entry
  and when; the push check's missing cases; the pause after the approve; a departure not in its
  point's title) and three minor (`in-progress` without a reject; the reason for the recommended way
  to rule the departures; the script in step 2), all applied as the review proposes, in the commit
  that records this note. Points 4 and 5 change: a second re-review (`engine-practice` rule 6).
- 2026-12-24: second re-review, of `4f119709`: approve after one amendment; the eight findings
  resolved; one medium (a scripted fake agent cannot show whether a real one follows the directive
  on the handoff: step 2 gains one launch of a real agent), applied in the commit that records this
  note; no further re-review, as the review says. Next: the approver's rulings on the outline.
- 2026-12-24: `main`'s CI on `32616591` (plan-120's last push, the ref read with `git ls-remote`),
  run 51547123340 `success`, no annotation: `validate (22.12.0, 1)` 13 min 4 s, `(22.12.0, 2)` 18
  min 22 s, `(22.21.0, 1)` 16 min 49 s, `(22.21.0, 2)` 14 min 32 s, each under 22 minutes; the audit
  steps `success`; the shards (`repository-practice` rule 3) 1758 s and 1942 s, 9.5% apart, the
  third of the ten runs, added to the register's shards row; the three together 5001 s and 5250 s,
  4.7% apart. Pages 51547123477 `success`.
- 2026-12-24: the approver's rulings on the outline, recorded above ("Come raccomandi"): every point
  as recommended. Step 1's last act: this plan `draft → active`, then the branch.
- 2026-12-24: correction (`repository-practice` rule 6): the two notes above, committed at
  `f593708c`, say the shards' times are in the register's row and the rulings are recorded above;
  neither was, the edit having failed before that commit. Both are written in the commit that
  records this note, after `draft → active` (`ed47020d`). `workflow status` read after it against
  `engine-practice` rule 9: plan-010's run and dl-007 only, this plan not listed, so no transient
  entry.
- 2026-12-24: step 2, the draft: an untracked overlay under `tests/fixtures/` with the pack
  (`pack.yaml` format 3, the `dna` fragment declaring `paths.runs`, the `roles` fragment binding the
  directive `global`, the directive, one script with two verbs, `record` and `check`) and three
  compositions (`base` alone, Kanban, Scrum, each with the merge pack). `npm run validate --
  --overlay` on it: exit 1 twice (`requires` without `base@^2`, refused by the schema; the README's
  generated regions empty), then exit 0, 24 compositions, 48 matrix runs, 0 failed.
- 2026-12-24: step 2, the projects: two scratch repositories on WingFoil 0.3.2, composed with
  `compose` (`software`, `methodology/kanban`, the merge pack and this one, integration branch
  `trunk`; `base`, the merge pack and this one, `main`), `workflow list` exit 0 with no warning; in
  each an agent's clone and an approver's clone that fetch from each other, no forge and no push.
  The approves and rejects were run by the approver, from commands handed over. The fake agent reads
  its context through WingFoil's MCP server; the directive was in it at every run.
- 2026-12-24: step 2, the conversation; each line is `record`, `agent execute` (exit 0 unless said)
  and `check`. At `in-review`, a task and a bug as `reviewer`, a task with `base` alone as
  `product-owner`: reply in the ledger, run recorded, `check` exit 0. After the approver's reject,
  at `in-progress`, the task and the bug as `developer`, `base` alone as `product-owner`: work and
  reply, `check` exit 0. `--role approver`: refused by WingFoil.
- 2026-12-24: step 2, the misbehaviours, `check` exit 1 on each: work changed at `in-review`; the
  handoff written in the element, as WingFoil's prompt asks; a ledger line edited; a `memory submit`
  by the agent at `in-progress`; a commit written by hand as an approve under the fixture's
  fictional approver; the branch moved during the run; a comment after the approve (the agent was
  launched on purpose, which the listener would not do). A `memory submit` by the agent at
  `in-review` is refused by WingFoil itself, the agent exits 1 and its reply passes `check`.
- 2026-12-24: step 2, the real agent: `agent execute --element task:<id> --role reviewer` with the
  built-in adapter `claude-code` (2.1.358), launched once by the approver in a terminal, 132 s, exit
  0. It wrote its answer in the ledger and nothing in the element, changed no other file, and gave
  the approver the exact `memory reject` command without running it; `check` exit 0. One launch on
  an easy comment: it shows the directive can steer an agent from WingFoil's handoff, not that it
  always will; the push check stays the guard. Point 4 stands.
- 2026-12-24: step 2, to the merge: the three tasks and the bug approved by the approver, the merge
  pack's `gate` finalized, its script exit 0 on each with the ledger and the run records on the
  branch, `--no-ff` merge, `merge` finalized; both loops `complete`. The bug's branch was first
  brought up to date with `trunk` and a conflict solved. My first pass over the first task and the
  bug was wrong: the gate's script was run without `GATE_BRANCH`, which the pack's CI file always
  sets, so it read the whole history and refused the task (exit 1), and my commands merged it all
  the same; run again as the CI does, on the same commit, it exits 0.
- 2026-12-24: step 2, findings. (1) Point 1: `requires` must name `base@^2` beside the merge pack,
  since the schema asks each pack for it; the draft does. (2) `governance/pull-request-merge` 1.0.0,
  outside this plan: its gate's script, run as its CI does, exits 0 on a branch whose approve is a
  commit written by hand (`memory history` shows it with no approver and no WingFoil version), and
  on one with work committed after the approve; its README states neither. Point 3 already rests on
  the second. The push check stops both for the agent's run, not for a person who can push the
  branch. To the approver before step 3. Points 2, 3, 4 and point 5's push check are settled as
  ruled.
- 2026-12-24: step 2, what `pack-compatibility` asks of a run by hand (dl-037 E2) and the notes
  above lack. WingFoil 0.3.2 (`6de2e13c004bbf419acfa7dc4d98d5a7468cd693`). Composed from `817e6e39`:
  `software`, `methodology/kanban` and `base` with the merge pack, plus the draft, which is
  untracked and cannot be repeated from the repository. Parameters off their defaults: the names and
  emails, `integration_branch` `trunk`, `wip_in_review` 2 (both in the Kanban project). Counts, by
  verb: 13 approves and rejects by the approver, all exit 0; 16 `agent execute`, 13 exit 0 and 3 not
  (the agent's `memory submit` at `in-review`, `--role approver`, both sought; the built-in adapter
  with no terminal, a check before the approver's launch); 16 `check` counted, 9 exit 0 and 7 exit
  1, each sought and listed above. The other commands (`memory add`, `memory submit`, `workflow
  start`, `finalize`, `status`) were not counted: not a full count. Their non-zero exits, all slips
  of the driving commands: two `memory submit` of tasks with no `release` field; one bug's gate
  `finalize`, its gate script and its merge, over an unsolved conflict; the gate script without
  `GATE_BRANCH`. Reached: the three tasks `approved` and merged, the bug `resolved` and merged, one
  rejected and resubmitted on each project and the bug too; loops `complete 2` and `complete 1` with
  Kanban, `complete 1` with `base`.
- 2026-12-24: step 3: the rulings on step 2's findings recorded above; the charter added
  (`b411fa21`) and written with dl-049's note, F-060 and W-24 (`82f7b821`).
- 2026-12-24: step 4: independent review of `82f7b821` (dl-017): approve after amendments; no
  blocker, three major (the agent could add to the ledger a line in a member's name; forge text
  inside a command a person pastes; "nothing is committed" against a review that is recorded), seven
  medium (Memory elements created by a run; who may use the `/wf` commands; dl-049 D6 criteria
  dropped; promises with no criterion; comments lost while queued; how the item is found; this
  plan's run record) and five minor, all applied in the commit that records this note. Points 5 and
  8 gain rules, no ruling is reversed: re-review (`engine-practice` rule 6), then the additions
  shown to the approver before `submit`.
- 2026-12-24: re-review of `9863f7ca`: approve after amendments; the fifteen findings resolved;
  three medium (the reject command only at `in-review`; no non-member's text in a review's ledger
  line; the script, not the agent, builds the commands handed to a person) and two minor (the `/wf`
  commands' place and states; what the pause covers), applied with the reviewer's text in the commit
  that records this note, so no further re-review, as the review says. `/wf bug` and the reject
  command change author, not content. Next: the rules added since the rulings shown to the approver,
  then `submit`.
- 2026-12-24: the approver's ruling on the rules the reviews added, recorded above ("Come
  raccomandi"): the charter goes to `submit` as at `2c4e79fd`.
- 2026-12-24: step 4: `memory submit` of the charter (`draft → proposed`, `bd1d11fa`); `workflow
  status` read against `engine-practice` rule 9 after it: the ungated elements dl-007 and the
  charter, `proposed`, carried by no open run (W-17); 11 diagnostics, as the table counts. The
  charter's listing added as a transient entry (`engine-practice` 1.3.7) in the commit that records
  this note, removed once it is `accepted`. Next: step 5, the approver's gate.
- 2026-12-24: step 5: the approver accepted the charter (`proposed → accepted`, `34c2d025`), with
  the command handed over in full. `workflow status` after it: the ungated elements dl-007 only, so
  the transient entry removed in the commit that records this note (`engine-practice` 1.3.8, rule
  9).
- 2026-12-24: step 6, the close. The register (`repository-practice` rule 4), two rows added in Open
  in the commit that records this note: the merge gate's bug (owner claude, the next plan after this
  close), and the `design` phase of this pack (the charter's Open points 1 … 6; owner claude, the
  next plan of its cycle after the bug is captured). The untracked draft of step 2 is out of the
  tree, never committed; `design` writes the push check anew if the draft is not at hand, from this
  plan's notes and the charter. dl-020: no tech-spec erratum found in this plan, for the approver's
  ruling. Numbers: F-060 and W-24 used, none reserved. The privacy check (`repository-practice` rule
  2) of the branch's diff and messages against `main`: no local or scratch path, no session, no
  private repository or project. Stage-close log (`engine-practice` rule 3): phase `charter`; its
  `produces`, `docs/memory/pack/pack-governance-pull-request-conversation.md`, `accepted`
  (`34c2d025`); gates done: the outline, step 2's findings, the rules the reviews added, the
  charter's acceptance (all 2026-12-24); open: the merge OK, the push of `main` by the approver,
  dl-020's ruling, this plan's `active → done`. The close review, the branch's CI, the merge and
  `main`'s CI follow, each recorded when done.
- 2026-12-24: close review (dl-017) of `f7c73a30`: approve after amendments; no blocker or major;
  one medium (the close's engine reads and the diff's files unrecorded: below), four minor (the
  `design` row out of order: moved; the rows late: below; two added rules missing from the ruling's
  paragraph: below; the vision's F4.13 stale: a register row added in Open, owner the approver) and
  one nit (the merge gate row's trigger: applied). No ruling, rule or scope changes: no re-review
  (`engine-practice` rule 6).
- 2026-12-24: from that review. `workflow list` exit 0, 11 warnings (5 `W_WORKFLOW_UNBOUND_TOKEN`, 1
  `W_PHASE_PRODUCES_OWNER_IMPLICIT`, 5 `W_PHASE_EXIT_STATE_UNDETERMINED`), and `workflow status`
  exit 0, plan-010's run and dl-007 only, 11 diagnostics, read at `f7c73a30` against
  `engine-practice` rule 9's table: nothing outside it. `git diff main...HEAD --stat` names eight
  files: the charter, this plan, dl-049 (its note), F-060 with the feedback index,
  `docs/wingfoil-known-behaviours.md` (W-24), `docs/owed-items.md` (its rows) and `engine-practice`
  (its version line only, 1.3.6 → 1.3.8). The two register rows come later than
  `repository-practice` rule 4 asks: the merge gate's was due in `82f7b821`, which records the
  ruling that leaves it, and the `design` phase's in `817e6e39`, which records point 10's; both were
  added in `f7c73a30`, and this note cites them for the two rulings. Two rules the reviews added
  were in the charter at `2c4e79fd` but not in the list shown to the approver before the ruling: the
  open threads recorded and used in the reject command are the members' only, and a "request
  changes" review with neither a body nor such threads launches nothing and gets a fixed reply. They
  are shown with the merge OK.
- 2026-12-24: the branch's CI on the frozen commit `f7c73a30` (dl-039 R3): run 51577978057
  `success`, no annotation: `validate (22.12.0, 1)` 16 min 42 s, `(22.21.0, 1)` 12 min 40 s,
  `(22.12.0, 2)` 11 min 52 s, `(22.21.0, 2)` 14 min 43 s, none over 22 minutes; the audit steps
  `success`. The commits after it change only this plan's notes and the register (docs only, no
  rerun). The merge OK is asked next.
- 2026-12-24: the approver's rulings at the close, in chat ("Come raccomandi"): the merge; the two
  rules not shown before the earlier ruling confirmed (members' open threads only; an empty review
  launches nothing); dl-020, no tech-spec erratum. The merge, `--no-ff` into `main` (`ab1e9a18`).
  The push by the approver, `main`'s CI and `active → done` follow.
- 2026-12-24: the push of `main` by the approver, `2ff53c74`, read with `git ls-remote`. Its CI, run
  51620025260 `success`, no annotation: `validate (22.12.0, 1)` 13 min 39 s, `(22.21.0, 1)` 10 min
  56 s, `(22.12.0, 2)` 15 min 16 s, `(22.21.0, 2)` 11 min 22 s, none over 22 minutes; the audit
  steps `success`; the shards (`repository-practice` rule 3) 1445 s and 1565 s, 7.7% apart, the
  fourth of the ten runs, added to the register's shards row; the four together 6446 s and 6815 s,
  5.4% apart. Pages 51620025357 `success`.
- 2026-12-24: the plan's end. Handoff's "done when" met: the charter `accepted` on `main`, step 2's
  run recorded, dl-049's note, F-060 and the register's rows in place, the branch's and `main`'s CI
  `success`. Every gate done. The ref of this plan's last push and its CI, the fifth of the ten runs
  if `success`, are read by the next plan (dl-038 C3). `active → done`.
