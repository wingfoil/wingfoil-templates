---
id: pack-governance-pull-request-conversation
type: pack
title: "Pull request conversation"
status: draft
axis: "governance"
name: "pull-request-conversation"
slot: ""
pack_path: "packs/governance/pull-request-conversation"
requires: ["base@^2", "governance/pull-request-merge@^1"]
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

**The listener and its script** (extras, spec-004 §4 and §5; plan-121 points 2, 3 and 5): a CI
workflow on `issue_comment` and `pull_request_review`, not an always-on service, and the script it
runs. A member's comment that mentions the agent, or a member's "request changes" review, is
handled in this order:
1. the script checks who wrote it and what the pull request changes (Trust below);
2. it reads the item's state at the pull request's head, and the table below says what to launch;
3. it commits the comment to the ledger, under the agent's identity, and pushes it;
4. it launches `wingfoil agent execute --element <type>:<id> --role <role>`;
5. it checks the commits the run made, and pushes them or discards the run;
6. it posts the agent's answer, or says that the run was discarded, and updates the projection.

The agent never holds the forge's token.

| Item's state | What the listener does |
|---|---|
| `in-progress` (as a rule, after a reject) | launches `developer` (`product-owner` without `software`), who may change the branch |
| `in-review` | launches `reviewer` (`product-owner` without `software`), who answers and changes no work; if a change is wanted, the answer carries the approver's exact `memory reject` command |
| any other (`backlog`, `approved`, a bug's `planned` or `resolved`, …) | launches nothing; a fixed reply says why |

Nothing is launched after the approve: a later change would be merged unapproved.

**The ledger** (point 4): `docs/conversations/<element>.jsonl`, one file per item, one JSON object
per line, only ever added to. A comment's line holds its text, its author, its URL and a hash of its
text; the agent adds its answer after it, with the handoff WingFoil's prompt would have it write in
the element. The folder is fixed, since no parameter reaches an extra (spec-004 §4). A re-run from
the ledger has the same input. A comment no run was launched for is not recorded.

**Trust** (point 5):
- **Who:** the trust file, an extra the project fills, maps each forge login to a `team.members`
  email; the listener reads it from the integration branch and refuses an email `dna.yaml` does not
  hold. Anyone else's comment, the listener's own account's, or one on a pull request from a fork
  launches nothing.
- **What the agent is told:** the text reaches the script as data, never inside a shell command; the
  directive treats what a member quotes as untrusted.
- **What runs:** a pull request that itself changes `.wingfoil/`, the CI files, the pack's scripts
  or the trust file gets no agent.
- **What is pushed:** nothing, if a new commit has another author or committer than the agent,
  changes any element's state, records a finalize, touches the files above or the item's own
  element, or edits a line already in the ledger; at `in-review`, nothing beyond the ledger and the
  run log.
- **When:** one run at a time per pull request; an edited comment starts none; the state is read
  again before the push, and the run is discarded if the branch has moved.

**The projection** (point 6): one comment the listener writes and then updates, with the run's
phases and the open approvals from `workflow status`, plus the `wf:<phase>` labels. It is never read
back.

**The `/wf` commands** (point 7):

| Command | What it does |
|---|---|
| `/wf status`, `/wf next` | prints WingFoil's answer |
| `/wf bug <text>` (with `software`), `/wf dl <text>` | replies with the ready command that opens the ingest with the comment as its source; a person runs it from the integration branch |
| `/wf park <reason>`, `/wf resume` | pauses the agent runs on the pull request, and lifts the pause; both kept in the ledger and accepted only at `in-progress` and `in-review` |

**A reject and an approval on the forge** (point 8): at a "request changes" review, or when asked,
the threads still open become the `--reason` of the `memory reject` command handed to the approver;
a forge approval from the approver's account is answered with the exact `memory approve` command.
Nothing is committed for either.

**Directive** (`directives/pull-request-conversation.md`, unconditional): how an agent reads and
answers a comment, what it may change in each state, that the ledger replaces the handoff in the
element, that a forge approval is no approval, and that a coordinator may drive the conversation but
never decides a gate.

**Fragments:** `dna.yaml`, declaring `paths.runs`, the run log's folder, which no other pack
declares and `agent execute` needs; `roles.yaml`, `global: [pull-request-conversation]`. No
`memory.yaml` fragment, no Memory type, no new role.

**No workflow and no bindings** (point 2). A conversation is not a step of the item's life: it
completes no phase and moves no state. A pack binds only the tokens its own workflows use, so
`forge.comment` (dl-049 Q3) is not used.

**`README.md` and `CHANGELOG.md`** after spec-002 §2. The README's procedure covers what the project
supplies (Adoption) and tells it that a recorded comment stays in the repository's history, which on
a public repository anyone can read.

**Parameters:** none in this charter; the `design` phase may add some (Open points 1).

## Departures from dl-049 D3

Each clause of D3 this design changes, ruled by the approver at plan-121's outline and accepted with
this charter (plan-121, points 3 … 7):

| dl-049 D3 | This charter | Why |
|---|---|---|
| The role is the phase's | The role follows the item's state | At `in-review` the only step an agent can run is the merge pack's `gate`, which records the merge's check and has nothing to do with the question asked |
| The comment is an `inbound` entry of the run log | A ledger file of the pack's own | WingFoil's run log accepts its own records only: one foreign line makes `agent execute` and `agent list` fail for that element |
| A member is recognised by `handles` in `dna.yaml` | A trust file the project fills | No release reads the field: WingFoil warns on it at every command (F-058 item 4); when one does, the field takes over |
| Any other comment is at most captured as feedback | It is not captured; a person does it with `feedback-ingest` | Anyone could otherwise write into the repository |
| The projection is the pull request's body | One comment, updated, and the labels | The body holds the `Implements:` line the merge gate reads |
| `/wf bug` and `/wf dl` map to the ingests | The reply carries the ready command | A new element committed on the item's branch would travel with an unrelated change, and two branches could take one number |

Added beside D3: `/wf resume`. `/wf park` is a pause of the pack's own, not WingFoil's `memory
park`, which sends a task back to `backlog`. D3's forge adapter manifests ship in no version until a
WingFoil release reads the kind (spec-004 §5).

## Adaptations

Listed in the README's "Sources and adaptations" (spec-002 §2):
- `agent execute` takes no text: the comment reaches the agent through the ledger, which the
  directive tells it to read. Until WingFoil has an input of its own (F-060), "the agent read it"
  rests on the directive.
- WingFoil's prompt tells the agent to write its handoff in the element; the directive moves it to
  the ledger. In plan-121's run a real agent, launched once, followed the directive; the push check
  refuses a run that does not.
- WingFoil takes an approval's author from the email git is configured with, which a CI job can set:
  the push check, not WingFoil, keeps the agent's job from writing an approve.
- WingFoil's built-in agent adapters need a terminal, which a CI job does not have: the project
  supplies one that does not.

## Commitments to adopters

As the published packs' (plan-041, R1), binding on every version of
`governance/pull-request-conversation`: the parameters' defaults, once the `design` phase adds any,
are the convention for new projects; existing adopters set their current values and move no file;
the ledger's folder and its lines stay readable, and a version that changes their format says how
the old lines are read; the names of the `/wf` commands and of the directive are fixed, and a
version that renames any is a major (`pack-semver`). The pack names no agent product. Another forge
is another listener, not a change of the ledger or the directive (dl-049 Q6 (a)). The pack enters
the official catalog with a maintained line (dl-001 D7), confirmed by the approver at plan-121's
outline (ruling of 2026-12-24).

## Adoption

**Any WingFoil project on GitHub that has `governance/pull-request-merge`** (point 13): the pack
added to the composition; the listener, its script and the trust file added, the trust file filled.
The project supplies what the pack cannot ship, each in the README's procedure (point 9): the
agent's `email` and `adapter` in `dna.yaml`; an adapter that needs no terminal; the agent's
credential as a CI secret; a token whose pushes start the CI, since GitHub's default one does not
and the merge gate would not run on the agent's commits.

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
  `requires: [base@^2, governance/pull-request-merge@^1]` (the schema asks every pack for its `base`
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
  launched; a re-run from the ledger gives the same input.
- **Who [V]:** a non-member's comment, the listener's own, one from a fork, an edited one, and one
  on a pull request that changes the protected files launch nothing.
- **What is not pushed [V]:** another file at `in-review`; a state change; a finalize; an approve
  under the approver's email; a change of the item's own element or of the protected files; an
  edited ledger line; anything when the branch has moved.
- **The forge's approval and reject [V]:** a forge approval writes no commit and is answered with
  the exact command; the open threads are in the reject command's `--reason`.
- **The commands and the projection [V]:** each `/wf` command does what the table says and nothing
  else; no run starts while the pull request is parked; the projection is one comment, updated, and
  the pull request's body is never edited.
- **The merge gate [V]:** after a conversation it still passes on an approved item.
- **Fake forge [V]:** its contract test checks the extension against recorded outputs of `gh`.
- **Runs [V]:** the pack ships no workflow, so its `check:runs` scenario drives the merge pack's
  mains with this pack composed, on the oldest and the newest release the matrix selects (dl-032
  E3).
- **Adoption run [V]:** once per `init` template if the README carries install steps (dl-032 E3),
  prepared by `author`, run at `first-release`.
- **Live run [E]:** a manual run in a public sandbox repository, recorded at the first release
  (`pack-release-cycle`), never in CI.
- **Support claims [A]:** the catalog says "supported" only for what these checks cover.
- **Examples and preset [V]:** two examples as fixtures under
  `tests/fixtures/examples/pull-request-conversation/`, one without `software`, one with `software`
  and a methodology (spec-002 §2.4); one preset, its name proposed by `author`.
- **Catalog [V]:** CB-1 … CB-3 and CB-6 at the first tag; the published presets unchanged, the pack
  optional.
- **Exit criterion** (`pack-cycle` › `author`, dl-032 E4): the criteria above met, save those of the
  first release, every composition validated with no warning on every compatible release.

The tasks of `author` are listed by its own plan, after the `design` phase.

## Open points

For the `design` phase (`pack-cycle` › `design`, the next plan of this cycle; point 10), a tech-spec
that changes nothing in `schema/`:
1. **The listener's contract:** its events and permissions, the mention's form, the trust file's
   name and format, any parameter, and the ledger's line format, its pause and resume lines
   included.
2. **The push check** in full, from the draft of plan-121 step 2; whether a commit written by a
   person during a run is only a moved branch.
3. **The token's reach:** GitHub runs the listener for a review from the pull request's own branch,
   so whoever can push a branch there can change it. They already hold write access; the design says
   how far the secrets can be kept from it.
4. **The projection's content** and how the labels follow the composed item loop's phases.
5. **To probe before the design** (dl-062 K6): the trust file, the projection and the commands,
   which plan-121's run did not exercise.

## Execution Notes

- 2026-12-24: written under plan-121 step 3 from its outline, its rulings and its step 2 run;
  `pack_path` and `requires` filled by editing the draft (W-02).
