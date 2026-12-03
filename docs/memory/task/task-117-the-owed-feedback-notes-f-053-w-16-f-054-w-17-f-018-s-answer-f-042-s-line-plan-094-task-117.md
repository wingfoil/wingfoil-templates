---
id: task-117-the-owed-feedback-notes-f-053-w-16-f-054-w-17-f-018-s-answer-f-042-s-line-plan-094-task-117
type: task
title: "The owed feedback notes: F-053 (W-16), F-054 (W-17), F-018's answer, F-042's line (plan-094 task-117)"
status: approved
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: ""            # tooling task, content-only (tooling-delivery v6), plan-094 task-117
depends_on: ["task-116-the-notes-openings-name-a-plan-or-a-decision-log-too-plan-094-task-116"]
tags: ["feedback","inbox","content-only"]
---

## Context

plan-094 hosts this task (point 6 of its outline, ruled by the approver on 2026-12-02), after
task-116's merge into the plan's branch (`3e49e0cc`). A content-only task under
`tooling-delivery` v6 (point 6 named version 5; task-115 moved it to 6, its phases unchanged): it
changes only the feedback inbox and the texts that point to it, so dl-018's exception applies (no
red step; the inbox's own tests are its check).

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
  register's row also names the retrospective and a `memory.approve` of an element added in the
  previous phase (task-112): those warnings left this repository's list with the adoption, the
  configuration having changed (the built-in `retrospective` no longer bound to `pack`), not
  WingFoil, and 0.3.2 still warns on that shape. The other W-16 warnings (prose `checks` tokens,
  the untyped CHANGELOG `produces`) are this repository's choices and need no note.
- **W-17**: a main bound to an element cannot be started when its run creates that element
  (`workflow start` needs `--element <type>:<id>` of an existing one).
- **F-018** (`needs-info` since the first sync, 2026-12-01): WingFoil set the status and asked no
  question (the README's **Last sync**). Since 0.3.x, `workflow status` deduces an `iterate_over`
  phase's selection with its `where:` (W-09); `memory search` still filters only by type, status,
  tag and keyword.
- **F-042** (`open`): WingFoil's v0.4 triage (`rel-v0.4-planning-feedback-triage`, read at the
  first sync) restates it, and no WingFoil element records it (the README's **Last sync**).

## Acceptance

The task's branch is `task/task-117-notes` from the plan's branch, in a worktree. Each
reproduction runs WingFoil 0.3.2 alone (the pinned build, `node_modules/.bin/wingfoil --version`)
in a scratch project outside the repository: `git init`, `wingfoil init --template Kanban
--no-interactive`, then the hand-written files each note names, committed (W-15).

1. **F-053** (W-16): kind `defect` (the walk flags a legal workflow: it ignores the declared
   `submit`s and `approve`s), `status: open`, `wingfoil_version: 0.3.2`, `answered_by: []`; its
   body opens `New note (task-117).` and names its source (W-16, task-112, `engine-practice`'s
   known-noise list). **Observed**, each command with its output and exit code, two cases of
   `W_PHASE_EXIT_STATE_UNDETERMINED`: (a) a sub bound to `task`, `task` given a machine of its own
   in `memory.yaml` (gates `pending` and `in-review`; Kanban's default machine raises nothing) and
   the sub included in `workflows.yaml`, a phase moving the task through a gate by `approve`, the
   next phase's `submit` then refused "from state 'pending'"; (b) a sub bound to `task` whose phase
   adds and submits a decision-log and whose next phase approves it, the walk applying that
   `approve` to the task ("from state 'draft'"). **Expected** states what the walk should deduce,
   or how a workflow could declare it.
2. **F-054** (W-17): the same fields, kind `gap`; its body opens `New note (task-117).` and names
   its source (W-17, task-112, the approver's ruling of 2026-12-01 to run `pack-release-cycle` by
   hand); **Observed** reproduces `workflow start` refusing a main bound to `task` whose first
   phase adds the task (without `--element`, and with an `--element` that does not exist yet), with
   commands, outputs and exit codes; **Expected** states the start it asks for.
3. **F-018:** its body gains, at its end, a paragraph opening "Answer to `needs-info` (2026-12-02,
   task-117):": WingFoil asked no question; since 0.3.x `workflow status` deduces a phase's
   selection from `where:` (W-09), so the note's first ask is met there; a `memory search` filter
   on a frontmatter field, and a check that a `where` key is a field of the iterated type, remain
   asked, each shown on 0.3.2 (`memory search --help`; `workflow list` on a `where` key that is not
   a field of the type: exit 0, no diagnostic for the key) with its output and exit code. Its
   fields unchanged (`status` stays the sync's).
4. **F-042:** its body gains, at its end, one line dated 2026-12-02 and naming task-117: WingFoil's
   v0.4 triage restated this note and no WingFoil element records it, so its next retrospective
   files it (the register's wording). Its fields unchanged.
5. **The ledger and the pointers:** two rows for F-053 and F-054 (`open`, no `answered_by`), in
   order, no other row changed; in the README's **Last sync** bullet on F-018, "its answer is owed
   (`docs/owed-items.md`)" replaced by "answered in the note (task-117)"; in
   `docs/wingfoil-known-behaviours.md`, W-16's and W-17's *Note* set to F-053 and F-054 and their
   sentence "Its note (rule 3) is owed (`docs/owed-items.md`)." removed whole; the register's row
   "Rule 3's notes for `wingfoil-cli` W-16 …" moved to Closed (its Owner and Trigger dropped, its
   Settled by "task-117 (plan-094)"; dl-057 N6, plan-094 point 7), in the commit that writes the
   notes.
6. **The checks:** `tests/wingfoil-feedback.test.ts` passes (numbering, fields, openings,
   sections, ledger, the known behaviours' notes); `npm test` and `lint` pass; `check:texts --
   --base dl/dl-055-dl-057-actions` exits 0; no file changed outside `docs/wingfoil-feedback/`
   (the two new notes, F-018, F-042, the README), `docs/wingfoil-known-behaviours.md`,
   `docs/owed-items.md` (that row) and this task.
7. **The review** (dl-017) of the notes against criteria 1 … 5 and the inbox's Rules;
   **delivery** into the plan's branch on the approver's OK (plan-094 point 1); `approved → done`
   with plan-094's close, after `main`'s CI on its merge.

## Design

**Reproductions**, each in its own scratch directory outside the repository, run with the
worktree's pinned `node_modules/.bin/wingfoil` (0.3.2, `6de2e13c`): `git init`, `wingfoil init
--template Kanban --no-interactive`, the hand-written files, `git add -A && git commit`, then the
commands. Their outputs are copied into the notes as they print, shortened only at `…`.
- F-053 (a): `task` given `sequence: [draft, pending, backlog, in-progress, in-review, approved]`
  with gates `pending` and `in-review`; a sub `loop` bound to `task`: `plan` (`memory.add(type:
  task)`, `memory.submit`, `memory.approve`), `build` (`memory.submit`), `review`
  (`memory.submit`, `memory.approve`); included in `workflows.yaml`.
- F-053 (b): a sub `capture` bound to `task`: `record` (`memory.add(type: decision-log)`,
  `memory.submit`), `rule` (`memory.approve`).
- F-054: a main `make` bound to `task` whose first phase adds the task; `workflow start make`,
  then `workflow start make --element task:task-001-x`.
- F-018: `memory search --help`; `kanban-delivery`-like phase with `iterate_over: task` and
  `where: { colour: red }`, `workflow list`.

**Writing:** the two notes by hand in the format of F-052 (frontmatter, the opening, `## Observed`,
`## Expected`); the two ledger rows; F-018's paragraph and F-042's line appended; the README
bullet, W-16's and W-17's cells, and the register's row moved to Closed, all in one commit with
the notes. Then the inbox test, `npm test`, `lint`, `check:texts`; the review.

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, each red run: the
     command and its failing count (dl-018). An Acceptance criterion that cannot hold: why, the
     proposed reading and the approver's ruling with its date; the Acceptance text stays as
     approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-02: added with `memory add` on the plan's branch (`7cab1250`), as plan-094 point 6 says.
- 2026-12-02: independent review of the body (dl-017, `8e1a7a28`): approve after amendments; both
  reproductions tried on 0.3.2 in a scratch project; no blocker; two major (W-16's second shape,
  the `approve` of an element added in the previous phase, dropped silently: now F-053's case (b);
  the register's row and the known behaviours' *Note* column left out: now in criterion 5, the
  file list widened), six minor (F-053's kind, now `defect` with its reason; the reproduction's
  own machine and include; F-054's source; F-018's remaining asks shown on 0.3.2; the README's
  F-018 bullet; "files it" as the register words it) and three nits (the answer's opening; the
  workflow's version 6 as a departure from point 6; the generated id and title over 100
  characters, frontmatter), applied but the last (exempt). A re-review follows (scope widened).
- 2026-12-02: re-review (`9a38cb24`): approve after three minor wording amendments; the eleven
  findings resolved as recorded; F-053's case (b), F-054's two refusals and F-018's evidence
  reproduced on 0.3.2; three minor (the README bullet's "is owed" replaced, not appended to; the
  known behaviours' whole sentence removed; the Closed table's three columns and "task-117
  (plan-094)") and one nit (F-018's `where` evidence as an absence: exit 0, no diagnostic), all
  applied as worded; no further re-review (wording).
- 2026-12-02: the notes written. The reproductions on WingFoil 0.3.2 (`6de2e13c`, the worktree's
  pinned build), four scratch projects outside the repository, each `workflow list` at 0
  diagnostics before its change: F-053 (a) and (b) one `W_PHASE_EXIT_STATE_UNDETERMINED` each, both
  showing the walk leaving the element at `draft` after a phase that adds it and moves it; F-054
  both refusals, exit 1 (its project also raising F-053's warning, said in the note); F-018's
  `memory search --help` (exit 0) and a `where: { colour: red }` accepted with no diagnostic. The
  ledger's two rows, F-018's answer, F-042's line, the README's bullet, W-16's and W-17's *Note*
  (F-053, F-054) and the register's row moved to Closed (the table's last row, as it is
  chronological) in one commit; `tests/wingfoil-feedback.test.ts` 6 passing.
- 2026-12-02: independent review of the notes (dl-017, `62b2a3ff`): approve after amendments; every
  reproduction re-run on 0.3.2 with matching outputs, F-053's analysis confirmed by three control
  workflows; no blocker, no major; one minor (case (b) not saying its sub is included, without
  which it raises nothing: now said) and three nits (the outputs as excerpts, now said in each note
  and `…` where the help is cut; F-054's JSON shape; a same-type control for F-053's claim, not
  added: the two cases and the reviewer's controls agree, and the note stays the shortest
  reproduction), applied but the last; no re-review (wording).
- 2026-12-02: the checks on `0e67a175`: `npm test` 1634 passing, `lint` and `check:texts` 0; the
  branch CI run 46978107939 green (four jobs, the longest 21m4s). This note is documentation-only
  and needs no new run.
- 2026-12-03, plan-094's close review: dl-039 R1's local list, missing above, run on `0e67a175`
  from a clean worktree, Node.js 22.21.0 and npm 11.6.2, after `npm ci` and `npm run build`:
  `npm run validate:publication` exit 0 (32 runs, 0 failed), the golden tree in publication mode
  exit 0 (26 runs, 0 failed), `workflow list` exit 0, `check:composition` exit 0, the tree clean
  after. Run 46978107939's four jobs: `validate (22.12.0, 1)` 13 min 20 s, `(22.12.0, 2)` 5 min
  24 s, `(22.21.0, 1)` 21 min 4 s, `(22.21.0, 2)` 5 min 18 s, none over 25 minutes. The list ran
  after the approval, on the content approved; reported to the approver at the close (dl-019).
  Acceptance's preamble: the copied command outputs now named "outputs", wording only.
