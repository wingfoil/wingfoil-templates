---
id: pack-governance-pull-request-conversation
type: pack
title: "Pull request conversation"
status: accepted
axis: "governance"
name: "pull-request-conversation"
slot: ""
pack_path: "packs/governance/pull-request-conversation"
requires: ["base@^2", "governance/pull-request-merge@^2"]
conflicts: []
---

## Purpose

`governance/pull-request-conversation` lets the members of a project governed by WingFoil talk to
its agent where they already discuss a change: a member's comment on an item's pull request is
recorded in the repository, the agent answers it in the role the item's state gives, and the answer
is posted back (dl-049 D3), GitHub first (D7). It builds on `governance/pull-request-merge`, which
opens, checks and merges that pull request (D1, D8). The forge decides nothing: a comment, a review
or a label changes no Memory state, a forge approval is a signal, and every approval stays the
approver's own command (dl-049's invariants, Q8 (a)). Its catalog pack id is
`governance/pull-request-conversation`, its directory `packs/governance/pull-request-conversation`.
The `governance` axis has cardinality "many": it composes beside any other governance pack, with or
without `software`. plan-121 holds the approver's rulings this charter applies and the run on
WingFoil 0.3.2 they rest on (dl-032 E2). Where the design departs from dl-049 D3, the section
"Departures from dl-049 D3" says so, and the acceptance of this charter rules it.

## Ships

**The listener and its script** (extras, spec-004 §4 and §5; plan-121 points 2, 3 and 5; spec-005 §3
and §4): three GitHub workflow files, not an always-on service, the trust file and the script they
run. The listener starts on a new comment, on a review through a first workflow, and when the merge
gate's check completes. GitHub runs it from the default branch; the first workflow, which it runs
from the pull request's own content, has no permission and no secret. One job filters without a
secret; then three jobs, each on its own machine, record, run the agent and push. A member's comment
that mentions the agent, or a member's "request changes" review, is handled in this order:
1. the script checks who wrote it and what the pull request changes (Trust below);
2. it finds the item, named by the title and the `Implements:` line as the merge gate reads them
   (spec-004 §6.4), and its state at the pull request's head; no item, or two, launches nothing, and
   the table below says what a state launches;
3. it commits the comment to the ledger, under the agent's identity, and pushes it;
4. it launches `wingfoil agent execute --element <type>:<id> --role <role>`;
5. another job checks the commits the run made, and pushes them or discards the run (spec-005 §9);
6. it posts the agent's answer, or says that the run was discarded, and updates the projection.

A `/wf` command is answered after step 2 and launches no agent; `/wf status`, `/wf next`, `/wf bug`
and `/wf dl` are answered at every state, unless the pull request changes a protected file (Trust
below). The pause is read at step 2. The agent never holds the forge's token: it runs in a job that
does not have it.

| Item's state | What the listener does |
|---|---|
| `in-progress` (as a rule, after a reject) | launches `developer` (`product-owner` without `software`), who may change the branch |
| `in-review` | launches `reviewer` (`product-owner` without `software`), who answers and changes no work; the script adds the approver's exact `memory reject` command at a member's "request changes" review, or when a member's thread is open |
| any other (`backlog`, `approved`, a bug's `planned` or `resolved`, …) | launches nothing; a fixed reply says why |

Nothing is launched after the approve: a later change would be merged unapproved.

**The ledger** (point 4; spec-005 §7): `docs/conversations/<element>.jsonl`, one file per item, one
JSON object per line, only ever added to. Its lines are of five kinds: `comment`, `review`, `pause`,
`resume` and `answer`. A comment's line holds its text, its author, its URL and a hash of its text;
a review's holds the same, its text being its body, which may be empty, and the members' open
threads; a review with neither launches nothing and gets a fixed reply. The agent adds one answer
after it, with the handoff WingFoil's prompt would have it write in the element. The folder is
fixed, since no parameter reaches an extra (spec-004 §4). A re-run from the ledger has the same
input. A comment no run was launched for is not recorded, save `/wf park` and `/wf resume`. The
comment, review, pause and resume lines are the script's alone in a run, written as git objects and
never through the branch's files. Whoever can push the branch can still write a line by hand: the
ledger is a record, not a proof of who said what.

**Trust** (point 5):
- **Who:** the trust file, an extra the project fills, maps each member's numeric GitHub account id
  and login to a `team.members` email; the id decides, the listener reads the file from the
  integration branch, and refuses an email `dna.yaml` does not hold. Anyone else's comment, the
  listener's own account's, or one on a pull request from a fork, or whose head is the integration
  branch or the default branch, launches nothing.
- **What the agent is told:** the text reaches the script as data, never inside a shell command; the
  directive treats what a member quotes as untrusted.
- **What a person is told to run:** the script builds every command handed to a person, quoting the
  text from the forge so that no shell expands it; the agent's answer gives the reason, never the
  command, and is shown as plain text. The open threads used are the members' only.
- **What runs:** a pull request that itself changes `.wingfoil/`, the CI files, the pack's scripts
  or the trust file gets no agent, and no command or approval on it is answered (spec-005 §6.4).
- **What is pushed:** nothing, if a new commit breaks one of the rules of spec-005 §9: among them,
  it has another author or committer than the agent, is a merge commit, has a message that imitates
  an operation or an approval of WingFoil's, adds, removes or renames a Memory element or changes
  the frontmatter of one, touches the files above or the item's own element, holds a link or a
  submodule, edits a line already in the ledger, or adds to it anything but one answer to the
  comment the run was launched for; at `in-review`, nothing beyond the ledger and the run log.
- **When:** one run at a time per pull request, the others waiting in a queue; a comment edited
  before the listener reads it starts none, and a later edit starts none either; the run is
  discarded if the branch has moved.
- **What stays open** is stated in the README (spec-005 §11), the agent's credential first: the
  branch's code runs beside it.

**The projection** (point 6; spec-005 §10): one comment the listener writes and then updates, with
the commit it was read at, the item's state, its open steps and approvals from `workflow status`,
the agent's run under way and the pause, plus the `wf:<phase>` labels. It is updated at each
conversation and when the merge gate's check completes, not after the merge. No decision is taken
from it.

**The `/wf` commands** (point 7). Only a member's command is accepted, under the same checks as a
comment; `/wf park` and `/wf resume` are committed and pushed by the script. While the pull request
is parked, a comment or a "request changes" review gets a fixed reply, launches nothing and is not
recorded; a forge approval is still answered.

| Command | What it does |
|---|---|
| `/wf status`, `/wf next` | the projection's content; the item's own steps, from the same reading, never `workflow next` alone, which answers for the active run |
| `/wf bug <text>` (with `software`), `/wf dl <text>` | replies with the ready `memory add` that creates the element, to cite the comment as its source; a person runs it from the integration branch |
| `/wf park <reason>`, `/wf resume` | pauses the agent runs on the pull request, and lifts the pause; both kept in the ledger and accepted only at `in-progress` and `in-review` |

**A reject and an approval on the forge** (point 8; spec-005 §6.5): at a "request changes" review of
an item `in-review`, or a mention there while a member's thread is open, the review's text, if any,
and the members' threads still open become the `--reason` of the `memory reject` command handed to
the approver, whatever the outcome of the agent's run; a thread someone other than its author edited
is left out and named by its link. At `in-review`, a forge approval from the approver's account is
answered with the exact `memory approve` command, if nothing but the ledger and the run log changed
since the commit it was given on; else a new review is asked for; at another state a fixed reply
says why. Another member's approval is dropped. Neither writes a reject or an approve: a forge
approval commits nothing; a "request changes" review is handled as the state table says, like any
member's comment.

**Directive** (`directives/pull-request-conversation.md`, unconditional): how an agent reads and
answers a comment, what it may change in each state, that it never writes a command for a person to
run, that the ledger replaces the handoff in the element, that a forge approval is no approval, that
a coordinator may drive the conversation but never decides a gate, and the approver's procedure:
`/wf park`, wait until the projection shows the pull request parked and no run under way, take the
branch in, approve and push; an approve whose push is refused is dropped and given again on the new
head, never merged or rebased (spec-005 §11).

**Fragments:** `dna.yaml`, declaring `paths.runs`, the run log's folder, which no other pack
declares and `agent execute` needs; `roles.yaml`, `global: [pull-request-conversation]`. No
`memory.yaml` fragment, no Memory type, no new role.

**No workflow and no bindings** (point 2). A conversation is not a step of the item's life: it
completes no phase and moves no state. A pack binds only the tokens its own workflows use, so
`forge.comment` (dl-049 Q3) is not used.

**`README.md` and `CHANGELOG.md`** after spec-002 §2. The README's procedure covers what the project
supplies (Adoption) and tells it that a recorded comment stays in the repository's history, which on
a public repository anyone can read.

**Parameters:** none (spec-005 §3.2): the values a project sets are at the top of the listener's
file, and the agent's program and its time limit are marked in the file it calls, since no parameter
reaches an extra.

## Departures from dl-049 D3

Each clause of D3 this design changes, ruled by the approver at plan-121's outline and accepted with
this charter (plan-121, points 3 … 7):

| dl-049 D3 | This charter | Why |
|---|---|---|
| The role is the phase's | The role follows the item's state | At `in-review` the only step an agent can run is the merge pack's `gate`, which records the merge's check and has nothing to do with the question asked. Launched by role and not by step, the run has the role's directives and no phase's session rules |
| The comment is an `inbound` entry of the run log | A ledger file of the pack's own | WingFoil's run log accepts its own records only: one foreign line makes `agent execute` and `agent list` fail for that element |
| A member is recognised by `handles` in `dna.yaml` | A trust file the project fills | No release reads the field: WingFoil warns on it at every command (F-058 item 4); when one does, the field takes over |
| Any other comment is at most captured as feedback | It is not captured; a person does it with `feedback-ingest` | Anyone could otherwise write into the repository |
| The projection is the pull request's body | One comment, updated, and the labels | The body holds the `Implements:` line the merge gate reads |
| `/wf bug` and `/wf dl` map to the ingests | The reply carries the ready command | A new element committed on the item's branch would travel with an unrelated change, and two branches could take one number |

dl-049 D6's "reaches that phase's role" is read, after the first row, as the role of the state
table. Added beside D3: `/wf resume`. `/wf park` is a pause of the pack's own, not WingFoil's
`memory park`, which sends a task back to `backlog`. D3's forge adapter manifests ship in no version
until a WingFoil release reads the kind (spec-004 §5).

## Adaptations

Listed in the README's "Sources and adaptations" (spec-002 §2):
- `agent execute` takes no text: the comment reaches the agent through the ledger, which the
  directive tells it to read. Until WingFoil has an input of its own (F-060), "the agent read it"
  rests on the directive.
- WingFoil's prompt tells the agent to write its handoff in the element; the directive moves it to
  the ledger. In plan-121's run a real agent, launched once, followed the directive; the push check
  refuses a run that does not.
- WingFoil takes an approval's author from the email git is configured with, which a CI job can set,
  and reads operations and approvals from the commit message alone: the push check, not WingFoil,
  keeps the agent's job from writing an approve.
- WingFoil's built-in agent adapters need a terminal, which a CI job does not have: the project
  supplies one that does not.

## Commitments to adopters

As the published packs' (plan-041, R1), binding on every version of
`governance/pull-request-conversation`: the pack has no parameter, and a default added later is the
convention for new projects; existing adopters set their current values and move no file; the
ledger's folder and its lines stay readable, and a version that changes their format, or the trust
file's, says how the old one is read; the names of the `/wf` commands and of the directive are
fixed, and a version that renames any is a major (`pack-semver`). The pack names no agent product.
Another forge is another listener, not a change of the ledger or the directive (dl-049 Q6 (a)). The
pack enters the official catalog with a maintained line (dl-001 D7), confirmed by the approver at
plan-121's outline (ruling of 2026-12-24).

## Adoption

**Any WingFoil project whose repository is an organization's on GitHub and that has
`governance/pull-request-merge`** (point 13; spec-005 §4 and §11): the pack added to the
composition; the listener's files, its script and the trust file added, the trust file filled. A
repository of a personal account is out: a token cannot be limited to it for an account that is only
its collaborator; so is a private one on GitHub's free plan, which has no environments. GitHub runs
the listener from the repository's default branch, so it must be there, whatever the integration
branch is; both branches must be protected, and the machine account may not push past that. Only
GitHub's hosted runners are covered, not self-hosted ones, nor GitHub Enterprise Server. The project
supplies what the pack cannot ship, each in the README's procedure (point 9): the agent's `email`
and `adapter` in `dna.yaml`; an adapter that needs no terminal; a machine account, a member of the
organization, and its token, limited to the repository and unable to change workflows, whose pushes
start the CI, since a push with GitHub's default one leaves the merge gate waiting for a person's
approval; the agent's credential; and two environments limited to the default branch, one for each
secret.

**This repository** does not adopt it (dl-049 D10).

## Out of scope

- Opening, checking and merging the pull request: `governance/pull-request-merge`. What its gate
  lets pass at 1.0.0 (work after the approve, an approve written by hand by whoever can push the
  branch) is that pack's to fix, before this pack's first release (the approver's ruling on
  plan-121 step 2's findings).
- Any state change, any approval, and any step of a workflow run by the listener.
- Capturing a non-member's comment; a person does, with `feedback-ingest`.
- The forge adapter manifests and the `handles` field, until a WingFoil release reads them.
- A forge other than GitHub in the first version (dl-049 D7).
- An agent product, its adapter and its credential, which are the project's.

## Compatibility

- `pack.yaml` format 3, since it ships extras; `formats`: `dna: 1`, `roles: 1`, `directive: 1`;
  `requires: [base@^2, governance/pull-request-merge@^2]` (the schema asks every pack for its `base`
  entry), `conflicts: []`, `requires_capabilities: [workflow-engine]`; no conditional entry: what
  needs `software` is the script's and the directive's to say.
- The WingFoil range is computed from `compat.yaml`, never written here. plan-121's draft, validated
  with `base` alone, with `software` and `methodology/kanban`, and with `software` and
  `methodology/scrum`, each with the merge pack: no warning on 0.3.0 and 0.3.2 (48 matrix runs, 0
  failed). The conversation itself was run on 0.3.2 only.
- One feedback note to WingFoil with this charter (point 11): F-060, a text input for `agent
  execute`, recorded with the run.

## Acceptance

dl-049 D6's criteria and plan-121 point 12, each with its checker: **[V]** the validation command,
the lint or a test under `tests/`; **[E]** an element check or a recorded run; **[A]** the approver.
The offline checks run against the merge pack's fake forge, extended with comments, reviews, their
threads and labels, and with the fake agent adapter.
- **Composition [V]:** the pack composes with the merge pack on `base` alone, and on `software` with
  each published methodology, on the releases the matrix selects, with no warning
  (`pack-compatibility`).
- **A comment [V]:** a member's comment reaches the role of the table for each state, a task's and a
  bug's, and is in the ledger, pushed, before the run; at a state outside the table nothing is
  launched; no item, or two, launches nothing; a review with an empty body is recorded with the
  members' open threads, and no non-member's text enters the ledger; a re-run from the ledger gives
  the same input.
- **Who [V]:** a non-member's comment, the listener's own, one from a fork, an edited one, and one
  on a pull request that changes the protected files launch nothing; so does a login mapped to an
  email `dna.yaml` does not hold.
- **The design's cases [V]:** each offline check listed in spec-005 §13.
- **The runs [V]:** two comments at once give two runs in sequence, neither lost; a discarded run
  leaves its comment in the ledger and says so; the agent's process has no forge token in its
  environment or its git configuration.
- **What is not pushed [V]:** another file at `in-review`; a state change; a Memory element added or
  removed; a finalize; a merge commit; an approve under the approver's email; a change of the item's
  own element or of the protected files; an edited ledger line; a comment, review, pause or resume
  line written by the agent, or a second answer; anything when the branch has moved.
- **The forge's approval and reject [V]:** a forge approval writes no commit and is answered with
  the exact command; the members' open threads are in the reject command's `--reason`; a comment or
  thread holding quotes, `$(…)`, backticks and line breaks reaches the command the script hands over
  as literal text, and the directive says the agent writes none.
- **The commands and the projection [V]:** each `/wf` command does what the table says and nothing
  else; a non-member's command does nothing; no run starts while the pull request is parked; the
  projection is one comment, updated, its labels follow the phases, and the pull request's body is
  never edited.
- **The merge gate [V]:** after a conversation, offline end to end: the gate fails before the
  approve and passes after it, the merge commit leaves WingFoil's deduction equal to a local
  `--no-ff` merge, and a squash is refused.
- **Fake forge [V]:** its contract test checks the extension against recorded outputs of `gh`.
- **Runs [V]:** the pack ships no workflow, so its `check:runs` scenario drives the merge pack's
  mains with this pack composed, on the oldest and the newest release the matrix selects (dl-032
  E3).
- **Adoption run [V]:** once per `init` template if the README carries install steps (dl-032 E3),
  prepared by `author`, run at `first-release`.
- **Live run [E]:** a manual run in a public sandbox repository, recorded at the first release
  (`pack-release-cycle`), never in CI: the environments' refusal, the queue and one conversation
  from the comment to the merge (spec-005 §13).
- **Support claims [A]:** the catalog says "supported" only for what these checks cover.
- **Examples and preset [V]:** two examples as fixtures under
  `tests/fixtures/examples/pull-request-conversation/`, one without `software`, one with `software`
  and a methodology (spec-002 §2.4); one preset, its name proposed by `author`.
- **Catalog [V]:** CB-1 … CB-3 and CB-6 at the first tag; the published presets unchanged, the pack
  optional.
- **Exit criterion** (`pack-cycle` › `author`, dl-032 E4): the criteria above met, save those of the
  first release, every composition validated with no warning on every compatible release. Before the
  first release, the version of the merge pack that fixes its gate (Out of scope) is published.

The tasks of `author` are listed by its own plan, after the `design` phase.

## Open points

Points 1 … 5 were for the `design` phase; spec-005 answers them:
1. **The listener's contract:** spec-005 §3 (files, events), §4 (permissions), §5 (the trust file),
   §6 (the mention, the commands, the replies) and §7 (the ledger); the queue, §3.2; the ledger's
   push refused, §7.3; the agent that fails or writes no answer, §8. No parameter.
2. **The push check:** spec-005 §9; a commit written by a person during a run is only a moved
   branch.
3. **The token's reach:** spec-005 §4 (the jobs and the environments) and §11 (what stays open).
4. **The projection's content** and the labels: spec-005 §10.
5. **The probes:** plan-124 step 2, offline and on GitHub.
6. **The merge pack's range:** answered: `requires` excludes its 1.0.0 (`@^2`), ruled by the
   approver on 2026-12-25 (plan-123 point 6).

## Execution Notes

- 2026-12-24: written under plan-121 step 3 from its outline, its rulings and its step 2 run;
  `pack_path` and `requires` filled by editing the draft (W-02).
- 2026-12-24: independent review (dl-017) of `82f7b821`: approve after amendments; no blocker, three
  major, seven medium, five minor, listed in plan-121's notes; all applied in the commit that
  records this note. The rules added to Trust, to the commands and to the "request changes" review
  go to the approver before `submit`.
- 2026-12-24: re-review of `9863f7ca`: approve after amendments; three medium, two minor, applied
  with the reviewer's text in the commit that records this note; no further re-review (plan-121's
  notes).
- 2026-12-25, plan-123 (`governance/pull-request-merge` 2.0.0, `prepare`): `requires` and
  Compatibility move to `governance/pull-request-merge@^2`, and Open point 6 is answered, by the
  approver's ruling of 2026-12-25 (plan-123 point 6). A constraint for `design` (point 7): after the
  approve the listener commits nothing to the item's branch, its ledger and run log included, or the
  merge gate fails; `agent execute` at `gate` would commit a run log there too.
- 2026-12-27, plan-124 step 6: amended as spec-005 §12 lists, once spec-005 was `approved`: Ships
  (the files and jobs, the ledger, Trust, the projection, the commands, the reject and the approval,
  the `in-review` row's command, the directive, Parameters), Adaptations, Commitments to adopters,
  Adoption, Acceptance and the Open points 1 … 5, now answered. The purpose, the state table's roles
  and the departures from dl-049 D3 stand.
- 2026-12-27: independent review of `9244e659` (dl-017): approve after amendments; no blocker, one
  major (which workflow GitHub runs from the default branch), three medium, six minor, one nit, all
  applied with the reviewer's text; they bring the text in line with spec-005 and add no rule, so no
  re-review.
