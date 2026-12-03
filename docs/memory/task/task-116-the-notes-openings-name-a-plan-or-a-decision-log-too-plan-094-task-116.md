---
id: task-116-the-notes-openings-name-a-plan-or-a-decision-log-too-plan-094-task-116
type: task
title: "The notes' openings name a plan or a decision-log too (plan-094 task-116)"
status: approved
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: ""            # tooling task (tooling-delivery v6), plan-094 task-116
depends_on: []
tags: ["tooling","feedback","inbox"]
---

## Context

plan-094 hosts this task (point 5 of its outline, ruled by the approver on 2026-12-02), after
task-115's merge into the plan's branch (`2a2be0a2`). A tooling task under `tooling-delivery`, at
version 6 since task-115 (point 5 named version 5; the loop's phases are unchanged, its `review`
now citing SA-1). task-117 (point 6), the owed notes, comes after its merge.

**Why.** dl-057 N4 (approved 2026-12-01): a note of the WingFoil feedback inbox may open with
`New note (plan-…)` or `New note (dl-…)` too, so that the plan or the decision-log that leaves a
note writes it without a task; numbers stay contiguous, never reserved (a number is taken when the
note is committed). N6 names the files: `assertOpenings` (`tests/support/inbox.ts`),
`feedback:note`'s `--from` (its `FROM` pattern and message in `src/feedback-note.ts`, its usage in
`src/feedback-note-cli.ts`) and the opening line `src/feedback-inbox.ts` writes, with a test in
`tests/feedback-note.test.ts`.

**What exists today** (the plan's branch at `2a2be0a2`):
- `src/feedback-note.ts`: `FROM = /^((?:task|prel)-\d{3})(?:-[a-z0-9.-]+)?$/`; a `--from` that does
  not match exits 3 with `--from <task-<nnn> | prel-<nnn>> is required`; the doc comments name
  `task-<nnn>` or `prel-<nnn>`.
- `src/feedback-note-cli.ts`: its header's usage, `--from <task-nnn | prel-nnn>`.
- `src/feedback-inbox.ts`: `NewNote.from`, documented as `task-<nnn>` or `prel-<nnn>`; `writeNote`
  writes `New note (${note.from}).`, whatever `from` holds.
- `tests/support/inbox.ts`: `assertOpenings` requires `Formerly T<n>.`, `New note (task-<n>).`
  or `New note (prel-<n>).`, run on the real inbox by `tests/wingfoil-feedback.test.ts` and on test
  inboxes by `assertInbox`.
- The inbox's 52 notes open with `Formerly T<n>.` (18) or `New note (task-…).` (34); the inbox
  README's Rules say nothing of the opening; numbering is checked by `assertNumbering`, unchanged
  here. No other file documents or checks the opening (the packs' `wingfoil-cli` and
  `wingfoil-channel`, `inbox-sync`, `schema-notes`, the known behaviours; `check:packs` reads only
  a schema note's digest line), so no file the composition writes constrains the change.

## Acceptance

`npm run build` precedes the commands. The task's branch is `task/task-116-openings` from the
plan's branch, in a worktree.

1. **Red first** (dl-018): the cases of criterion 2, written in `tests/feedback-note.test.ts`
   before the code, fail against the branch as it is; the red run (command, failing count)
   recorded in the notes.
2. **The cases:**
   - each in its own test tree after a change to `schema/` (a schema note is written only then),
     `feedback:note -- --schema --from plan-094` writes a note whose body opens `New note
     (plan-094).`, and `--from dl-057-<slug>` one that opens `New note (dl-057).`; each inbox then
     passes `assertInbox` (so `assertOpenings`);
   - `--from` with `bug-001`, `plan-94`, `plan-0941`, `dl-` or `issue-1` exits 3, its message
     naming the four kinds: `--from <task-<nnn> | prel-<nnn> | plan-<nnn> | dl-<nnn>> is required`;
   - `assertOpenings` accepts a note opening `New note (plan-<n>).` or `New note (dl-<n>).` and
     still refuses one opening `New note (bug-001).` (a case on notes the test builds).
3. **The change:** `FROM` accepts `task`, `prel`, `plan` and `dl` ids of three digits, as today,
   alone or with a slug, and keeps the id only; the message, the doc comments
   (`src/feedback-note.ts`, `NewNote.from` in `src/feedback-inbox.ts`, `assertOpenings`'s own)
   and the CLI header's usage name the four kinds; `assertOpenings` accepts the four. Nothing
   else changes: numbering, `writeNote`'s text, the fields, the ledger row.
4. **The inbox:** its 52 notes pass `tests/wingfoil-feedback.test.ts` unchanged; no note is
   added or edited.
5. **The checks:** `npm test`, `lint` and the CI's checks pass; `check:texts -- --base
   dl/dl-055-dl-057-actions` exits 0; `check:composition` exits 0; `package-lock.json`
   unchanged; no file changed outside `src/feedback-note.ts`, `src/feedback-note-cli.ts`,
   `src/feedback-inbox.ts`, `tests/support/inbox.ts`, `tests/feedback-note.test.ts`, this task
   and, for an item found on the way, a row of `docs/owed-items.md` (`repository-practice` rule 4).
6. **dl-039's checks** on the frozen commit, as task-115's; **delivery** into the plan's branch on
   the approver's OK (plan-094 point 1); **the check on `main`**: `main`'s CI after plan-094's
   merge, then `approved → done` with plan-094's close.

## Design

**The change** (criterion 3):
- `src/feedback-note.ts`: `FROM = /^((?:task|prel|plan|dl)-\d{3})(?:-[a-z0-9.-]+)?$/`, its
  anchors and the id group kept, so `plan-0941` still fails (a digit after the three is neither
  the end nor `-`); the message `--from <task-<nnn> | prel-<nnn> | plan-<nnn> | dl-<nnn>> is
  required`; the two doc comments name the four kinds.
- `src/feedback-note-cli.ts`: the header's usage, `--from <task-nnn | prel-nnn | plan-nnn |
  dl-nnn>`.
- `src/feedback-inbox.ts`: `NewNote.from`'s doc comment names the four kinds; `writeNote`
  unchanged.
- `tests/support/inbox.ts`: `assertOpenings`'s pattern `New note \((?:task|prel|plan|dl)-\d+\)\.`
  and its comment ("new ones name the task, pack-release, plan or decision-log").

**Tests** (`tests/feedback-note.test.ts`), written first and run red (dl-018):
1. a `describe` "the opening names a plan or a decision-log (dl-057 N4)": two cases, each in its
   own `withTree` after `appendFileSync` on `schema/pack.schema.json`, running `--schema --from
   plan-094` and `--from dl-057-the-inbox`, then `last(tree).body` matched against `^\nNew note
   \(plan-094\)\.` and `^\nNew note \(dl-057\)\.`, and `assertInbox(join(tree, INBOX))`;
2. in the usage case, `bug-001`, `plan-94`, `plan-0941`, `dl-` added to the refused `--from`
   values, and the message of `--schema --from bug-001` asserted equal to the four kinds' line;
3. `assertOpenings` on notes the test builds (`{ file, fields, body }` as `notesOf` returns them):
   accepted for `New note (plan-001).` and `New note (dl-001).`, `assert.throws` for `New note
   (bug-001).`.

**Order:** the tests committed with the red run recorded; then the change, green; `npm test`,
`lint`, `check:texts`, `check:composition`; the build review; dl-039's checks on the frozen
commit.

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, each red run: the
     command and its failing count (dl-018). An Acceptance criterion that cannot hold: why, the
     proposed reading and the approver's ruling with its date; the Acceptance text stays as
     approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-02: added with `memory add` on the plan's branch (`b9730554`), as plan-094 point 5 says.
- 2026-12-02: independent review of the body (dl-017, `9e3e5084`): approve after amendments; the
  Context's claims checked against the code and the inbox; no blocker, no major; three minor
  (criterion 2's first case run on one tree, where a second schema note is never written, now
  each in its own tree after a change to `schema/`; `assertOpenings`'s comment missing from
  criterion 3, added; `FROM`'s end anchor untested, `plan-0941` added to the refused inputs) and
  one nit (the current opening's notation, now two forms; the files that do not constrain the
  change named in Context), all applied; no re-review (the cases made testable, no decision or
  scope changed, `engine-practice` rule 6).
- 2026-12-02: red (dl-018): `node --test dist/tests/feedback-note.test.js` with the Design's
  cases, 10 tests, 4 failing (the two openings, `assertOpenings` refusing `plan-001`, the usage
  case's message), against the branch's code.
- 2026-12-02: green: the change of the Design; `feedback-note` and `wingfoil-feedback` tests 16
  passing; `npm test` 1634 passing (1631 before, three new cases); `lint` and `check:composition`
  0. The Design goes to the build review with the build (a small change, one review).
- 2026-12-02: independent review of the build and the Design (dl-017, `8e369212`): approve; the
  red step reproduced at `b05bac14` (10 tests, 4 failing), five mutations of `FROM` each caught by
  a case, the 52 notes passing, criterion 5's files respected; no blocker, major or minor; two
  nits (`assert.throws` without a matcher, now `assert.AssertionError`; `FROM`'s doc comment
  layout, now the file's), applied; no re-review (nits).
- 2026-12-02: dl-039's checks on the frozen commit `f66370dc`, from a clean working tree on Node.js
  22.21.0 after `npm ci` and `npm run build`: `npm run validate:publication` (32 runs, 0 failed),
  the golden tree in publication mode (26 runs, 0 failed), `workflow list` exit 0,
  `check:composition` exit 0, the tree clean afterwards; the suite's count line was not captured
  there, the suite counted 1634 passing at `8e369212` (`f66370dc` changes one matcher and one
  comment) and ran green in the branch CI; run 46957851289 green on `f66370dc` (four jobs, the
  longest 20m46s). This note is documentation-only and needs no new run (dl-039 R1).
- 2026-12-03, plan-094's close review: run 46957851289's four jobs, as dl-039 R3 asks:
  `validate (22.12.0, 1)` 20 min 46 s, `(22.12.0, 2)` 7 min 2 s, `(22.21.0, 1)` 16 min 8 s,
  `(22.21.0, 2)` 4 min 29 s, none over 25 minutes. Documentation-only, no new run.
