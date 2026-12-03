---
id: dl-057-the-feedback-inbox-after-the-first-sync-when-it-syncs-who-sets-duplicate-and-how-a-note-opens
type: decision-log
title: "The feedback inbox after the first sync: when it syncs, who sets duplicate, and how a note opens"
status: ready
tags: ["feedback","wingfoil","W10"]
---

## Context

Captured under plan-093 (point 5, the approver's ruling of 2026-12-01). plan-091 ran the inbox's
first sync at the pin bump to WingFoil 0.3.2 (`docs/wingfoil-feedback/README.md` › Last sync).
Four inputs are left to this element:
- **dl-029 T4:** "The inbox sync is not tied here (Option 4 rejected); it stays with `wingfoil-cli`
  rule 7 and is reconsidered at W10, with the first sync and the pin move". Option 4 tied the sync
  to the intake's close; it was rejected "for now": the first sync and the pin move were set at W10
  and outside plan-054's scope, and it changed rule 7's cadence (plan-026, dl-016 A1).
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
- **The owed notes** (the register's row: plan-091 point 5, point 6 and close; task-112): rule 3's
  notes for `wingfoil-cli` W-16 (`workflow list`'s 14 warnings, the state walk among them) and W-17
  (a main bound to an element its run creates); F-018's answer to WingFoil's `needs-info`; a line in
  F-042 telling WingFoil that its v0.4 triage restated the note and no element records it.

WingFoil publishes its answers at each minor's retrospective (`retro-<version>` › Consumer
feedback), **after** that minor's release: `retro-v0.3` was added on 2026-10-21, after `v0.3.0`
(2026-10-19), and first ships in `v0.3.1`'s tree; `retro-v0.2` is in neither `v0.2.0` nor
`v0.2.1`. A patch has no retrospective; its release document's Scope changes lists the notes it
took up (`COLLABORATION.md` › The sync points, which reads at `origin/main` or the tag).
Every WingFoil release reaches this repository through `wingfoil-release-intake` (`intake.yml`'s
daily detection, dl-042).

## Options

**Q1, when the inbox syncs** (dl-029 T4):
1. Rule 7 as written: WingFoil's release planning and every pin bump. WingFoil's planning date is
   not announced (plan-091 ruling 8), so the first event is read by chance.
2. `COLLABORATION.md`'s points: the consumer's own release planning and every pin bump. This
   repository has no release planning; it leaves the pin bump only.
3. Every `wingfoil-release-intake` run (a new release recorded, or a pin bump), in its `record`:
   dl-029's Option 4, taken in `record` rather than at the close. A minor's answers, published
   after its tag, then reach this repository at the next tag, up to a whole cycle late.
4. **Option 3, and each WingFoil minor's retrospective record when it is published** on WingFoil's
   `main` (plan-093 point 5's recommendation), found by a detection added to `intake.yml` (an owed
   tooling row), and until it exists by the approver, by chance as in Option 1 (the interim
   cost); that sync reads the record's commit.

**Q2, who sets `duplicate`:**
1. The sync only (rule 6 as written), from what WingFoil published.
2. **This repository, as `COLLABORATION.md` says:** a note that repeats another of this inbox is set
   `duplicate` when found, its body naming the note it repeats; `answered_by` and the other
   statuses stay the sync's, set "never by judgement"; a sync leaves a `duplicate` note's status
   as it is. The inbox test already allows `duplicate`.

**Q3, what the sync reads:**
1. Everything at WingFoil's `main`.
2. **plan-091 ruling 6, extended, made the rule:** each `status` from the release tag the intake
   takes in (pinned or only recorded), or from the retrospective record's commit (Q1, Option 4);
   `answered_by` from WingFoil's `main` at the sync, a note settled after the tag still getting the
   element that settles it; the sync reads the newer, by commit date, of the last retrospective
   record's commit and the tag, and never sets a status read from an older commit than the last
   sync's (a patch tagged on `release/X.Y` may lack a record `main` holds); **Last sync** names both
   commits.

**Q4, G9, how a note opens and is numbered:**
1. As today: `New note (task-…)` or `(prel-…)`, numbers contiguous.
2. **A note may open with `New note (plan-…)` or `(dl-…)` too**, so the plan or decision-log that
   leaves it writes it without a task; numbers stay contiguous, never reserved (a number is taken
   when the note is committed; the inbox's own test, dl-031 R5).

**Q5, the owed notes:** written by a content-only notes task of the dl actions plan (plan-093
point 5), after Q4's change.

## Decision

The points below are **proposed**; they become rulings when the approver approves this element.

- **N1 — Q1, Option 4.** The inbox syncs at every `wingfoil-release-intake` run, in `record`, for a
  new release as for a pin bump, and at each WingFoil minor's retrospective record when it is
  published, beside rule 7's points (WingFoil's release planning and every pin bump), which stay;
  rule 7 says so; dl-029 T4 is settled by this point (its Option 4 taken, in `record`), recorded in
  a note on dl-029.
- **N2 — Q2, Option 2.** This repository may set `duplicate` itself (under dl-055 Q6 Option 1, once
  `governance/wingfoil-dogfood`'s next release carries it, N6), the note's body naming the
  note it repeats, and the sync leaves it; rule 6 lists `needs-info`, `captured`, `resolved` and
  `declined` as the sync's, "never by judgement"; the README's Rules: "This repository writes
  `open`, and `duplicate`".
- **N3 — Q3, Option 2.** Rule 7 states what the sync reads (the tag, or the retrospective record's
  commit, for `status`; `main` for `answered_by`; both commits under **Last sync**).
- **N4 — Q4, Option 2.** `New note (plan-…)` and `(dl-…)` accepted; numbering contiguous, no
  reservation.
- **N5 — Q5.** The owed notes written by a content-only notes task of the dl actions plan, after
  N4's change.
- **N6 — Applied after approval** by plan-093's dl actions plan (plan-093 point 6):
  - where they are written depends on dl-055 Q6. Under its Option 1 (the custom `wingfoil-cli`
    removed for `governance/wingfoil-dogfood`'s 1.0.0, whose text this plan cannot change), a
    custom directive of its own id may only add or tighten (spec-001 §10.1, dl-025 D1): the
    custom directive `inbox-sync` carries N1's added sync points and N3; N2 loosens the pack's
    rule 6 and `wingfoil-channel`'s "set only by the sync", so it waits for that pack's next
    release, and until then this repository sets no `duplicate`. Under its Option 2, N1 … N3 in
    the custom `wingfoil-cli`. The inbox README's Rules aligned with what applies;
  - `wingfoil-release-intake` 8 → 9: `record` syncs for a new release too, the inbox in its
    `produces`; an owed tooling row for `intake.yml` detecting a new `retro-*` record (N1), owner
    claude, trigger WingFoil's next minor release;
  - a tooling task, red first (N4): `assertOpenings` (`tests/support/inbox.ts`), `feedback:note`'s
    `--from` (its `FROM` pattern and message in `src/feedback-note.ts`, its usage in
    `src/feedback-note-cli.ts`) and the opening line `src/feedback-inbox.ts` writes accept `plan-`
    and `dl-` ids, with a test in `tests/feedback-note.test.ts`;
  - the notes task (N5): the next free numbers (F-053 and F-054 today) for W-16 and W-17, F-018's
    answer, F-042's line;
  - `governance/wingfoil-dogfood`'s change (its `wingfoil-cli` rules 6 and 7, `wingfoil-channel`'s
    status line) carried by the existing row on the governance packs' directives, extended, to
    that pack's next release;
  - the register: the rows on `COLLABORATION.md`'s differences and on G9 closed by the dl actions
    plan's commits that apply N1 … N4, the owed notes' row by the notes task.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-01: independent review (dl-017, `1b17b681`): approve after amendments; one blocker (a
  minor's answers said published before its release; `retro-v0.3` came after `v0.3.0`: Context
  corrected, Q1 Option 4 added as plan-093 point 5 recommended and proposed, Option 3's lag
  stated), two major (N1 … N3's file under dl-055 Q6, now `inbox-sync` overriding the pack's
  rules; `duplicate`'s "never by judgement" and the sync leaving it), seven minor (F-053 and
  F-054 as the next free numbers; the tooling task's files; a recorded release's tag and the
  inbox in `record`'s `produces`; dl-029 Option 4's close and reason; the notes task as plan-093
  point 5 ruled; the existing directives' row extended; the rows closed by the applying commits)
  and two nits (W-16's 14 warnings; task-112), all applied in the commit that records this note.
  A re-review follows.
- 2026-12-01: re-review (dl-017, `61bd34c6`): approve after amendments; the first review's
  findings resolved; two major (`inbox-sync` cannot loosen the pack's rules, spec-001 §10.1: it now
  carries only N1's added points and N3, rule 7's points kept, N2 waiting for the pack's next
  release under dl-055 Q6 Option 1; a status moving back after a patch's tag: the newer of the
  record's commit and the tag read, no status moved back, ruling 6 "extended"), one minor
  (Option 4's interim cost, the tooling row's trigger) and one nit ("up to" a cycle), applied in
  the commit that records this note. A second re-review follows (decisions changed).
- 2026-12-01: second re-review (dl-017, `84671c58`): approve; one minor (N2's condition under
  dl-055 Q6 Option 1, now in N2) and one nit ("newer" by commit date; "back" read as an older
  commit), applied in the commit that records this note; no further re-review (no decision
  changed).
- 2026-12-01: approved by the approver (`49be7474`, "N1 … N6 as proposed"); its actions applied by
  plan-093's dl actions plan (plan-093 point 6), the register's row "dl-055, dl-056 and
  dl-057's actions".
- 2026-12-03, plan-094: applied: N1 and N3 in `inbox-sync` 1.0 (`9b069870`) and
  `wingfoil-release-intake` 9 (`878ad203`), with the inbox README's Rules (task-115, `2a2be0a2`);
  N2 waits for `governance/wingfoil-dogfood`'s next release (the row on the governance packs'
  directives, extended at plan-093's close, `d4e13f37`); N4 by task-116 (`3e49e0cc`); N5 by
  task-117 (`073d11e6`); dl-029's note on T4; the register's rows on G9 and `COLLABORATION.md`
  closed, the owed notes' row by task-117.
