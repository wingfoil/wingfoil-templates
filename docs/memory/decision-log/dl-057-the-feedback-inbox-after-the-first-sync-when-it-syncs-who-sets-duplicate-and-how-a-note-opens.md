---
id: dl-057-the-feedback-inbox-after-the-first-sync-when-it-syncs-who-sets-duplicate-and-how-a-note-opens
type: decision-log
title: "The feedback inbox after the first sync: when it syncs, who sets duplicate, and how a note opens"
status: pending
tags: ["feedback","wingfoil","W10"]
---

## Context

Captured under plan-093 (point 5, the approver's ruling of 2026-12-01). plan-091 ran the inbox's
first sync at the pin bump to WingFoil 0.3.2 (`docs/wingfoil-feedback/README.md` › Last sync).
Four inputs are left to this element:
- **dl-029 T4:** "The inbox sync is not tied here (Option 4 rejected); it stays with `wingfoil-cli`
  rule 7 and is reconsidered at W10, with the first sync and the pin move". Option 4 tied the sync
  to the intake; it was rejected because it changed rule 7's cadence (plan-026, dl-016 A1).
- **`COLLABORATION.md` (0.3.1, 0.3.2 and WingFoil's `main` at `c11189fc`, the same text) against
  this repository's rules** (the register's row, plan-091 point 6): `duplicate` is "the consumer's
  own status for a note that repeats another note of the same inbox" there, set only by the sync
  here (inbox README › Rules, `wingfoil-cli` rule 6); the sync points are the consumer's own
  release planning and every pin bump there, WingFoil's release planning and every pin bump here
  (rule 7). This repository has no release planning of its own: each pack is released on its own.
- **What "published" means:** plan-091 ruling 6 read each status at the release tag (`v0.3.2`) and
  `answered_by` at WingFoil's `main`, a note settled after the tag still getting the element that
  settles it. A ruling for one sync, not yet a rule.
- **G9** (dl-028 D1, the inventory of 2026-10-28 §4.4): a note opens with `New note (task-…)` or
  `(prel-…)` only (`tests/support/inbox.ts`, `assertOpenings`), so a plan or a decision-log that
  leaves a note hosts a task just to write it (plan-053, plan-054, task-077, task-092, task-101);
  and the contiguous numbering (`assertNumbering`) made reserved numbers block work (F-037 waited
  for F-035 and F-036).
- **The owed notes** (the register's row, plan-091 point 5, point 6 and close): rule 3's notes for
  `wingfoil-cli` W-16 (0.3.2's state walk) and W-17 (a main bound to an element its run creates);
  F-018's answer to WingFoil's `needs-info`; a line in F-042 telling WingFoil that its v0.4 triage
  restated the note and no element records it.

WingFoil publishes its answers at each minor's retrospective (`retro-<version>` › Consumer
feedback), before that minor's release; a patch has none (`COLLABORATION.md` › The sync points).
Every WingFoil release reaches this repository through `wingfoil-release-intake` (`intake.yml`'s
daily detection, dl-042).

## Options

**Q1, when the inbox syncs** (dl-029 T4):
1. Rule 7 as written: WingFoil's release planning and every pin bump. WingFoil's planning date is
   not announced (plan-091 ruling 8), so the first event is read by chance.
2. `COLLABORATION.md`'s points: the consumer's own release planning and every pin bump. This
   repository has no release planning; it leaves the pin bump only.
3. **Every `wingfoil-release-intake` run** (a new release recorded, or a pin bump), in its
   `record`: each minor's answers are published before its release, so its intake reads them, and
   a patch's intake reads what its release document took up. dl-029's Option 4, taken now.

**Q2, who sets `duplicate`:**
1. The sync only (rule 6 as written), from what WingFoil published.
2. **This repository, as `COLLABORATION.md` says:** a note that repeats another of this inbox is set
   `duplicate` when found, its body naming the note it repeats; `answered_by` and the other
   statuses stay the sync's.

**Q3, what the sync reads:**
1. Everything at WingFoil's `main`.
2. **plan-091 ruling 6 made the rule:** each `status` from the release tag the intake takes in;
   `answered_by` from WingFoil's `main` at the sync, a note settled after the tag still getting the
   element that settles it, its `status` staying the tag's; **Last sync** names both commits.

**Q4, G9, how a note opens and is numbered:**
1. As today: `New note (task-…)` or `(prel-…)`, numbers contiguous.
2. **A note may open with `New note (plan-…)` or `(dl-…)` too**, so the plan or decision-log that
   leaves it writes it without a task; numbers stay contiguous, never reserved (a number is taken
   when the note is committed; the inbox's own test, dl-031 R5).

**Q5, the owed notes:** written by one content-only commit of the dl actions plan, opening with
that plan's id once Q4's change is in, or by a task otherwise.

## Decision

The points below are **proposed**; they become rulings when the approver approves this element.

- **N1 — Q1, Option 3.** The inbox syncs at every `wingfoil-release-intake` run, in `record`, for
  a new release as for a pin bump; rule 7 says so; dl-029 T4 is settled by this point (its Option 4
  taken), recorded in a note on dl-029.
- **N2 — Q2, Option 2.** This repository may set `duplicate` itself, the note's body naming the
  note it repeats; rule 6 lists `needs-info`, `captured`, `resolved` and `declined` as the sync's.
- **N3 — Q3, Option 2.** Rule 7 states what the sync reads (the tag for `status`, `main` for
  `answered_by`, both commits under **Last sync**).
- **N4 — Q4, Option 2.** `New note (plan-…)` and `(dl-…)` accepted; numbering contiguous, no
  reservation.
- **N5 — Q5.** The owed notes written by the dl actions plan, after N4's change.
- **N6 — Applied after approval** by plan-093's dl actions plan (plan-093 point 6):
  - `wingfoil-cli` rules 6 and 7 reworded (N1 … N3), in whichever file dl-055 settles for the
    rules (the custom directive, or this repository's own id beside `governance/wingfoil-dogfood`'s
    `wingfoil-cli`); the inbox README's Rules aligned; `wingfoil-release-intake` 8 → 9 (`record`:
    the sync for a new release too);
  - a tooling task, red first: `assertOpenings` and `feedback:note`'s `--from` accept `plan-` and
    `dl-` ids (N4);
  - the owed notes (N5): F-053 and F-054 for W-16 and W-17, F-018's answer, F-042's line;
  - `governance/wingfoil-dogfood` 1.0.0 carries the same text (its `wingfoil-cli` rules 6 and 7,
    its `wingfoil-channel`'s statuses): its change goes through that pack's own next release, an
    owed row, not this plan;
  - the register: the row on `COLLABORATION.md`'s differences and G9's row closed at approval,
    the owed notes' row closed by N5's commit.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
