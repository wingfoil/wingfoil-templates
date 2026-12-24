---
id: plan-121-pack-cycle-charter-governance-pull-request-conversation
type: plan
title: "pack-cycle charter: governance/pull-request-conversation"
status: draft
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

**What a probe of 0.3.2 found before this outline** (dl-062 K6; Execution Notes 2026-12-24). Three
of dl-049 D3's clauses do not hold as written:
- **A comment has no way in.** `wingfoil agent execute` takes no text: the agent's prompt is fixed,
  and names only the role, the element and the commit its context is read at.
- **The run log takes no `inbound` entry.** Its reader accepts WingFoil's own records only: one
  foreign line in `<element>.jsonl` makes `agent execute` and `agent list` fail for that element.
- **No agent holds the step while the pull request is open.** `pull-request-merge` opens it once the
  item is `in-review`; the methodology's next step is then `approve`, the approver's, which WingFoil
  never lets an agent run. The agent's step, `build`, comes back only after a reject.

Two more shape the pack: the built-in agent adapters need a terminal, so a CI job needs an adapter
of the project's own; and `handles` on a member of `dna.yaml` is ignored with a warning, which
`pack-compatibility` refuses.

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

A point marked **departs** changes a clause of dl-049 D3; the approver's ruling here is recorded in
a note on dl-049, as plan-105's departure from Q3 (a) was (dl-062 D5).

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
   - the ledger (point 4), the projection (point 6), the `/wf` commands (point 7);
   - README and CHANGELOG, two examples and one preset.

   No forge adapter manifest (spec-004 §5: no release reads the kind) and no bindings fragment: a
   pack binds only tokens its own workflows use, and this one ships **no workflow**. A conversation
   is not a step of the item's life: it completes no phase and moves no state. *Alternative:* a
   workflow of its own, iterated over the items in review, whose steps would sit on the engine's
   frontier beside the merge pack's with nothing to complete them.
3. **Who answers (departs: "the role is the phase's").** The item's state decides, never the
   commenter:

   | Item's state | What a member's comment does |
   |---|---|
   | in work (`in-progress`, after a reject) | launches `developer` (`product-owner` without `software`), who may change the branch |
   | `in-review` | launches `reviewer` (`product-owner` without `software`), who answers and changes nothing; if a change is wanted, the reply carries the approver's exact `memory reject` command |
   | approved or later | launches nothing; a fixed reply says why |

   A change made after the approve would be merged unapproved, since the merge gate reads the
   approve and not what follows it: hence the last row. The script holds the middle row, not the
   agent's goodwill: it pushes such a run only if its commits touch the ledger and the run log
   alone. *Alternative:* no agent at `in-review`, so the pull request answers only after a reject,
   which leaves the pack little to do.
4. **The ledger (departs: "an `inbound` entry of the run log").** The comment's text, author, URL
   and hash are committed before the run. *Recommended:* a file of the pack's own per item,
   `docs/conversations/<element>.jsonl` (a parameter), which the directive tells the agent to read.
   It leaves the element's file untouched, so a comment never changes Memory nor what the merge gate
   reads. *Alternative:* a section of the element itself, which does reach the agent's context by
   itself (probed), but writes a commenter's text into Memory, on an element that may be under
   approval. Without an input of WingFoil's own, "the agent read it" rests on the directive: the
   charter says so.
5. **Trust (departs: `handles` in `dna.yaml`).** *Recommended:* a file of the project, shipped as an
   extra, mapping each forge login to a `team.members` email; the listener reads it from the
   integration branch, never from the pull request, and refuses an email `dna.yaml` does not hold.
   When a WingFoil release reads `handles`, it takes over. *Alternative:* the forge's own "member"
   or "collaborator" mark, which needs no file but names people WingFoil does not know. In every
   case:
   - a comment by anyone else, by a bot or on a pull request from a fork launches nothing;
   - the text reaches the script as data, never inside a shell command;
   - one run at a time per pull request; an edited comment starts none;
   - the job commits as the agent, never as a member, so WingFoil refuses an approval from it.
6. **The projection (departs: "the PR body").** *Recommended:* one comment the listener writes and
   then updates, with the run's phases and the open approvals from `workflow status`, plus the
   `wf:<phase>` labels. The body holds the `Implements:` line the merge gate reads, and each edit of
   it runs the gate again. *Alternative:* a marked region of the body, as D3 has it.
7. **The commands.** `/wf status` and `/wf next` print WingFoil's answer. `/wf bug` (with
   `software`) and `/wf dl` add the element as a draft on the item's branch, with the comment as its
   source; a person takes it on from there. *Recommended* for `/wf park <reason>`, whose verb D3
   leaves to the charter: a pause of the pack's own, kept in the ledger and lifted by `/wf resume`
   (**new**). WingFoil's `memory park` is another thing: it sends the task back to `backlog`.
8. **A reject and an approval on the forge.** As D3: at a "request changes" review, or when asked,
   the threads still open become the `--reason` of the `memory reject` command handed to the
   approver; a forge approval from the approver's account is answered with the exact `memory
   approve` command. Nothing is committed for either.
9. **The agent in CI.** The project supplies three things the pack cannot ship, each in the README's
   procedure: an adapter of its own that needs no terminal, the agent's credential as a CI secret,
   and a token whose pushes start the CI (GitHub's default one does not, so the merge gate would not
   run on the agent's commits). *Recommended:* the pack names no agent product; the examples and
   tests use the fake adapter.
10. **A `design` phase follows,** as for the merge pack (dl-062 K1): a tech-spec with the listener's
    contract (events, permissions, trust, the ledger's format, the push check). `schema/` unchanged.
    *Alternative:* straight to `author`, the contract written in the tasks; not advised for a job
    that holds a write token and answers to comments.
11. **A feedback note to WingFoil,** written in this plan after step 2: an input for `agent
    execute`, recorded with the run. Points 3 and 4 are workarounds until then; `handles` is already
    asked (F-058 item 4).
12. **Acceptance** (dl-049 D6), beyond the merge pack's common criteria (composition with no
    warning, examples, preset, catalog, adoption run). Offline, against the fake forge extended with
    comments, reviews and labels, and its contract test:
    - a member's comment reaches the role of point 3's table, and is in the ledger before the run;
    - a non-member's, a bot's or a fork's launches nothing; a re-run from the ledger gives the same
      input;
    - a run at `in-review` that changes any other file is not pushed;
    - a forge approval writes no commit, and an approve from the job's identity is refused;
    - after a conversation the merge gate still passes on an approved item.

    Then a live run in a public sandbox at the first release, never in CI. D6 asks a `check:runs`
    run of "each pack [that] ships workflows": this one ships none, so its scenario drives the merge
    pack's with this pack composed.
13. **Adoption:** any WingFoil project on GitHub that has the merge pack; not this repository (D10).

## Steps

On the branch above. Before every commit, `repository-practice` rules 2 and 5; files staged by name.

1. **This outline:** independent review (dl-017); the approver's rulings; `main`'s CI read; `submit`
   (`draft → active`) on `main`; `workflow status` read against `engine-practice` rule 9.
2. **The run on the engine** (dl-032 E2, dl-037 E1, E2). A draft of the pack as an untracked overlay
   under `tests/fixtures/`, `npm run validate -- --overlay` on it; then, in scratch repositories on
   0.3.2, composed with `software`, `methodology/kanban` and the merge pack, and with `base` and the
   merge pack alone: one task through a comment at `in-review`, a reject, a comment in work, the
   approve, the merge gate and the merge; a second task approved at once with a comment after it; a
   bug the same way as the first task. Each comment is a ledger commit and an `agent execute` with a
   fake adapter; no forge is called. Recorded here with commands and exit codes. A finding that
   changes a point goes to the approver before step 3.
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
