---
id: task-117-the-owed-feedback-notes-f-053-w-16-f-054-w-17-f-018-s-answer-f-042-s-line-plan-094-task-117
type: task
title: "The owed feedback notes: F-053 (W-16), F-054 (W-17), F-018's answer, F-042's line (plan-094 task-117)"
status: draft
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: ""            # tooling task, content-only (tooling-delivery v6), plan-094 task-117
depends_on: ["task-116-the-notes-openings-name-a-plan-or-a-decision-log-too-plan-094-task-116"]
tags: ["feedback","inbox","content-only"]
---

## Context

plan-094 hosts this task (point 6 of its outline, ruled by the approver on 2026-12-02), after
task-116's merge into the plan's branch (`3e49e0cc`). A content-only task under
`tooling-delivery` v6: it changes only the feedback inbox, so dl-018's exception applies (no red
step; the inbox's own tests are its check).

**Why.** dl-057 N5 and N6: the owed notes are written by a content-only notes task of the dl
actions plan, after N4's change (task-116). The register's row (`docs/owed-items.md`, "Rule 3's
notes for `wingfoil-cli` W-16 … and W-17"; sources plan-091 points 5 and 6 and close, task-112)
lists four items: rule 3's notes for W-16 and W-17, which `docs/wingfoil-known-behaviours.md`
says are owed; F-018's answer to WingFoil's `needs-info`; a line in F-042.

**What exists today** (the plan's branch at `3e49e0cc`):
- The inbox holds F-001 … F-052; the next free numbers are F-053 and F-054 on every ref. A note's
  format is the README's Rules (WingFoil dl-163 R4): six fields, this repository writing `open`,
  and a body stating what was observed and what was expected, reproducible with WingFoil alone
  (command, output, version); `assertOpenings` (task-116) accepts `New note (task-117).`.
- **W-16** (`docs/wingfoil-known-behaviours.md`): `workflow list`'s state walk cannot deduce the
  exit state of the delivery loops (`kanban-delivery`, `tooling-delivery` › `review` and
  `deliver`) and of `pack-release-cycle` › `approve-publication`: five
  `W_PHASE_EXIT_STATE_UNDETERMINED` on 0.3.2, listed as known noise by `engine-practice`. The
  other W-16 warnings (prose `checks` tokens, the untyped CHANGELOG `produces`) are this
  repository's choices and need no note.
- **W-17**: a main bound to an element cannot be started when its run creates that element
  (`workflow start` needs `--element <type>:<id>` of an existing one).
- **F-018** (`needs-info` since the first sync, 2026-12-01): WingFoil set the status and asked no
  question (the README's **Last sync**). Since 0.3.x, `workflow status` deduces an `iterate_over`
  phase's selection with its `where:` (W-09); `memory search` still filters only by type, status,
  tag and keyword.
- **F-042** (`open`): WingFoil's v0.4 triage (`rel-v0.4-planning-feedback-triage`, read at the
  first sync) restates it, and no WingFoil element records it (the README's **Last sync**).

## Acceptance

The task's branch is `task/task-117-notes` from the plan's branch, in a worktree.

1. **F-053** (W-16): kind `gap`, `status: open`, `wingfoil_version: 0.3.2`, `answered_by: []`;
   its body opens `New note (task-117).` and names its source (W-16, `engine-practice`'s
   known-noise list); **Observed** reproduces `W_PHASE_EXIT_STATE_UNDETERMINED` with WingFoil
   0.3.2 alone, in a scratch project (`git init`, `wingfoil init --template Kanban
   --no-interactive`, a workflow written by hand and committed), each command with its output and
   exit code; **Expected** states what the walk should deduce, or how a workflow could declare it.
2. **F-054** (W-17): the same fields; its body opens `New note (task-117).`; **Observed**
   reproduces the refusal of `workflow start` for a main bound to the element its own run creates,
   with WingFoil 0.3.2 alone in a scratch project, commands, outputs, exit codes; **Expected**
   states the start it asks for.
3. **F-018:** its body gains, at its end, one paragraph dated 2026-12-02 and naming task-117, as
   the answer to `needs-info`: WingFoil asked no question; since 0.3.x `workflow status` deduces a
   phase's selection from `where:` (W-09), so the note's first ask is met there; a `memory search`
   filter on a frontmatter field, and a check that a `where` key is a field of the iterated type,
   remain asked. Its fields unchanged (`status` stays the sync's).
4. **F-042:** its body gains, at its end, one line dated 2026-12-02 and naming task-117: WingFoil's
   v0.4 triage restated this note and no WingFoil element records it, so its next retrospective
   may file it. Its fields unchanged.
5. **The ledger:** two rows for F-053 and F-054 (`open`, no `answered_by`), in order; no other row
   changed.
6. **The checks:** `tests/wingfoil-feedback.test.ts` passes (numbering, fields, openings,
   sections, ledger); `npm test` and `lint` pass; `check:texts -- --base dl/dl-055-dl-057-actions`
   exits 0; no file changed outside `docs/wingfoil-feedback/` (the two new notes, F-018, F-042,
   the README's ledger) and this task. The scratch projects stay outside the repository; each
   reproduction's WingFoil build is the pinned 0.3.2 (`node_modules/.bin/wingfoil --version`).
7. **The review** (dl-017) of the notes against criteria 1 … 5 and the inbox's Rules;
   **delivery** into the plan's branch on the approver's OK (plan-094 point 1); `approved → done`
   with plan-094's close, after `main`'s CI on its merge.

## Design

<!-- Filled at the start of the work. -->

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, each red run: the
     command and its failing count (dl-018). An Acceptance criterion that cannot hold: why, the
     proposed reading and the approver's ruling with its date; the Acceptance text stays as
     approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-02: added with `memory add` on the plan's branch (`7cab1250`), as plan-094 point 6 says.
