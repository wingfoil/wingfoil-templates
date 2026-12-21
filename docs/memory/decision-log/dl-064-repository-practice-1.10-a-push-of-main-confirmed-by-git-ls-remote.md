---
id: dl-064-repository-practice-1.10-a-push-of-main-confirmed-by-git-ls-remote
type: decision-log
title: "repository-practice 1.10: a push of main confirmed by git ls-remote"
status: in-discussion
tags: ["governance","ci"]
---

## Context

dl-062 C2 (the pack retrospective of `governance/pull-request-merge`, GOV-2, P1, P2): a push of
`main` confirmed by `git ls-remote`, "the approver's packet for a push of `main` asks for it, and
claude reads the remote ref before it reads the CI (`engine-practice` rule 4 or
`repository-practice` rule 3, as its decision-log rules)". Assessed by plan-116
(`governance-evolution` › `assess`), its outline ruled by the approver on 2026-12-21, "Come
raccomandi" (as recommended): the questions below are proposed as plan-116 recommends. A change of
a `custom/` directive, so a governance change (`engine-practice` rule 1).

What it answers (plan-116 › Context, read on `c754199c`):
- Twice a push of `main` the approver reported made had not reached origin, found by `git
  ls-remote` (plan-110 step 7 and its `done`; the inventory of 2026-12-19 §6.4). Since then
  plan-114 and plan-115 record each push as "pushed by the approver, read with `git ls-remote`"
  before its CI, and dl-063 R8 wrote it for its own run; no directive says so.
- `repository-practice` rule 3 (1.9) reads, after every push of `main`, "the CI run that includes
  the push" and, at a plan's close, has the next plan read "the run of its last push"; it names
  neither how the push is known to be on origin nor which run is read.
- A push is not a gate: `engine-practice` rule 4 governs gates; rule 7 keeps every push of `main`
  the approver's; `repository-practice` rule 10 (1.9): an agent never asks to push `main`, and
  `.claude/settings.json` denies its push forms.
- `git ls-remote origin refs/heads/main` reads origin itself; the clone's `origin/main` moves only
  on a fetch or a successful push from this clone. `git rev-parse`, `git ls-remote`, `git fetch`,
  `git merge-base` and `gh run list` are allowed by the committed settings; `git merge` and `git
  pull` are not.
- A pack-release's tag has been read with `git ls-remote` at each publication since plan-090
  (prel-009 … prel-013), by habit; dl-062 C2 names only a push of `main`.

## Options

**Q1, where the rule lives:**
1. **Both parts in `repository-practice` rule 3** (1.9 → 1.10), the packet's and the reading;
   `engine-practice` untouched.
2. The packet's part in `engine-practice` rule 7 (who pushes `main`; 1.3.6 → 1.4), a departure
   from C2's "rule 4 or rule 3"; the reading in rule 3.
3. The packet's part in `engine-practice` rule 4 (1.4), as C2 names, though a push is no gate.

**Q2, the packet:**
1. **The packet hands the approver `git push origin main` with `cd`,** for the approver's own
   shell, and announces that claude reads the remote ref once the approver reports the push; the
   approver is not asked for a reading. C2's "asks for it" read so.
2. The packet asks the approver to paste `git ls-remote`'s output.

**Q3, the reading:**
1. **As plan-116's point 4:** the expected commit, the ref's cases, the run read (R3's text).
2. The ref compared for equality only; any other result stops the work until the approver
   pushes again.

**Q4, tags:**
1. **`main` only,** as C2 says; a tag's reading stays as the pack-release plans do it.
2. The same reading for a tag the approver pushes (`git ls-remote --tags origin <tag>`); Q2's
   packet then covers a tag's push too.

**Q5, a measure:**
1. **None new:** a mismatch recorded in the plan's Execution Notes, and in its stage-close log
   when the push follows a gate; the next retrospective reads them; no register row.
2. A register row counting the mismatches.

## Decision

The points below are **proposed**; they become rulings when the approver approves this element.

- **R1 — Q1, Option 1.**
- **R2 — Q2, Option 1.**
- **R3 — Q3, Option 1.** Rule 3's text, its last sentence replaced and a paragraph added:

  > 3. **`main`'s CI.** After every push of `main`, the conclusion of the CI run that includes the
  >    push and its warning annotations are read (a later push cancels an earlier run). [The
  >    sentences from "A red conclusion" to "In force since 2026-11-02 (dl-035 A2)." unchanged.]
  >    At a plan's close, the ref of its last push (the close note and `active → done`) and the
  >    run of that commit are read by the next plan, which cites both. In force since 2026-11-04
  >    (dl-038 C3); the ref since <1.10's commit date> (dl-064).
  >
  >    **The push read on origin.** A packet that ends with a push of `main` hands the approver
  >    `git push origin main`, with `cd`, for the approver's own shell, and says that the agent
  >    reads the remote ref once the approver reports the push; the agent never runs the push or
  >    requests permission to run it (rule 10, `engine-practice` rule 7). The expected commit is
  >    the `HEAD` of the checkout of `main` when the approver reports the push (`git rev-parse
  >    HEAD` there), so that the approver's own commits before it are included; a new reading
  >    keeps it. Before anything that depends on the push (its CI, the next plan's first note),
  >    the agent reads `git ls-remote origin refs/heads/main` and tests the ref it names:
  >    - the reading fails or names no ref: the agent tells the approver and reads nothing that
  >      depends on the push until a reading succeeds;
  >    - the ref equal to the expected commit: pushed, recorded with its hash, "read with `git
  >      ls-remote`";
  >    - otherwise `git fetch` (if `origin/main` then differs from the ref, the agent reads again
  >      and tests from the first case), then:
  >      - the expected commit an ancestor of the ref (`git merge-base --is-ancestor`): pushed,
  >        recorded with the ref's hash. If the ref is not an ancestor of the checkout's `HEAD`,
  >        the agent tells the approver with both hashes, and the approver brings the clone's
  >        `main` up to origin's before anything is committed; the CI of the ref's commit is
  >        read meanwhile;
  >      - the ref an ancestor of the expected commit: not (or not fully) pushed. The agent tells
  >        the approver at once with both hashes and reads nothing that depends on the push until
  >        a new reading shows it pushed (the ref equal to, or a descendant of, the expected
  >        commit);
  >      - neither: diverged. The agent stops and tells the approver with both hashes; nothing is
  >        rewritten.
  >
  >    The run read is the one of the commit the ref names (`gh run list --commit <sha>`),
  >    however many commits the push carries; an earlier commit's run cancelled by the
  >    workflow's concurrency is noted as superseded. A reading other than the ref equal to the
  >    expected commit (a failed one included) is recorded in the plan's Execution Notes, and in
  >    its stage-close log when the push follows a gate. In force since <1.10's commit date>
  >    (dl-064).

  The directive's opening paragraph, in full:

  > Global. Applies to every role, human or agent, that writes text into this repository or pushes
  > to it (dl-030); its rule 3's packet to every role that hands a push of `main` to the approver
  > (dl-064); its rule 4, the register of owed items, to every role that leaves, settles or reads
  > one (dl-031); its rules 5 and 6 to every role that writes text into it (dl-046, dl-047); its
  > rules 7 and 8 to every role that changes a pack, the tooling or an element (task-115); its
  > rule 9 to every role that runs a check or reviews (dl-061); its rule 10 to every role that
  > runs an agent here or changes its settings (dl-063).

  Its Version 1.10 and Date set at the application.
- **R4 — Q4, Option 1.**
- **R5 — Q5, Option 1.**
- **R6 — Applied after approval** by plan-116's `apply`, on `main`, no tooling task, no settings
  changed:
  - claude commits `repository-practice` 1.10 (R3);
  - `docs/owed-items.md`: the row of dl-062 C2 moved to Closed, settled by dl-064;
  - the sequencer 1.13 → 1.14: the C2 entry of its Notes naming plan-116, dl-064 and
    `repository-practice` 1.10; its Date, the "On <date> (amendment 1.14)" line and an
    "Amendment 1.14" paragraph;
  - `AGENTS.md` unchanged; `engine-practice` unchanged (R1);
  - an independent review of the application;
  - every push of `main` the approver's, read as R3 says; the run on the engine as plan-116's
    point 1, between W17's pack cycles, opening no wave (the sequencer 1.13's note).

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-21: written under plan-116 (`propose`), from its ruled outline.
- 2026-12-21: independent review (dl-017, `b10397e0`): approve after amendments; no blocker or
  major; two medium (the ref's in-force date of its own; point 4's sub-cases as nested bullets),
  five minor (Q4 Option 2's consequence for the packet; "read again and test from the first
  case" and "a new reading shows it pushed"; what a recorded reading is; the `HEAD` of the
  checkout of `main`; the opening paragraph quoted in full) and three nits (plan-116's points 1
  and 9 in R6; the register row settled by dl-064; Options 2 of Q2, Q3 and Q5 added as the
  alternatives set aside, not in the outline), all applied in the commit that records this note.
  The ruled points' wording only, no ruling changed: no re-review (`engine-practice` rule 6).
