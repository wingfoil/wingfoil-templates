---
id: plan-091-wingfoil-release-intake-record-the-wingfoil-pin-raised-to-0.3.2-w10-s-adoption-opened
type: plan
title: "wingfoil-release-intake record: the WingFoil pin raised to 0.3.2, W10's adoption opened"
status: active
workflow: "wingfoil-release-intake"
phase: "record"
tags: ["wingfoil","intake","pin","W10"]
---

## Context

The first step of this repository's adoption in W10 (the sequencer › W10's order, amendment 1.8:
after the pack release round, "this repository's adoption, then the periodic retrospective. Within
the adoption, after its `wingfoil-release-intake` (which raises the pin): dl-049's `rule`, `vision`
and `hand-off` under `pack-ingest` (dl-050 D4), then the cycles of the two pull-request packs").
Named as the next plan by plan-090's close. `main` at `636a8a58` (plan-090's `active → done`),
pushed by the approver; its CI is read first by this plan (Execution Notes).

**No release is missing.** npm lists WingFoil 0.2.1, 0.2.2, 0.3.0, 0.3.1 and 0.3.2, the latest
published on 2026-11-02 (GitHub release `v0.3.2`, "Latest"); `compat.yaml` records 0.3.0, 0.3.1
and 0.3.2 (plan-042, plan-051, plan-060); `intake.yml`'s scheduled runs are green every day (the
last read, 46493958556 on 2026-11-30). The compatibility matrix installs each release from
`src/matrix/wingfoil-<version>/`, never the governance pin (W-12), so every pack is already
validated on 0.3.0 and 0.3.2 (plan-090's `validate`). This intake takes in no new release: its
subject is the governance pin, `package.json`'s `wingfoil` `0.2.2`, raised to 0.3.2.

**The workflow names no pin bump.** `wingfoil-release-intake` 7's `record` adds a release to
`compat.yaml` and its matrix folder; its `retrospective-start` speaks of "the 0.2.2 pin" only for
how a retrospective starts. The pin bump is tied to this intake by the sequencer (1.8, the
approver's order of 2026-11-23) and to two rules of the directive `wingfoil-cli` (1.6, *Checked
against* `wingfoil@0.2.2`): rule 5 (every entry re-checked when the pin advances) and rule 7 (the
inbox synced at every bump of the pin; **Last sync:** none in `docs/wingfoil-feedback/README.md`).

**What 0.3.2 reads of `.wingfoil/` today.** Checked on 2026-11-30 on a scratch copy of
`.wingfoil/` and `docs/`, committed with a fictional local identity, with the matrix's 0.3.2:
`workflow list` exits 1 with 8 errors and 11 warnings; `dna show` and `directives list` exit 0.
- Errors: six `E_PHASE_PRODUCES_NOT_A_PATH`, a glob in `produces` (`sw-life-cycle` › phases[1],
  two; `wingfoil-release-intake` › `record`, two; `retrospective` › phases[0]; `pack-release-cycle`
  › `prepare`); two `E_WORKFLOW_ELEMENT_MISMATCH`, an include of `pack-release-cycle` (element
  `pack-release`) from a phase that neither iterates over `pack-release` nor runs in a workflow
  bound to it (`pack-release` › `release`; `pack-cycle` › `first-release`). The row "The engine
  way of working" names these 8 as the adoption's first step.
- Warnings: six `W_WORKFLOW_UNBOUND_TOKEN` (prose `checks` tokens and `frontmatter.required` in
  `bug-ingest`, `pack-cycle`, `pack-release-cycle`), four `W_PHASE_PRODUCES_OWNER_IMPLICIT`
  (`templates-inception`, `pack-cycle`, `retrospective`, `pack-release-cycle`: a `produces` in a
  phase that `memory.add`s, without `{ type, path }`), one `W_PHASE_ACTION_UNTARGETED`
  (`retrospective` › phases[3], `memory.approve`).

With the errors fixed on a scratch copy (both fixes of point 4 (a) tried), 0.3.2 checks further
and reports 18 warnings: the 11 above, a fifth `W_PHASE_PRODUCES_OWNER_IMPLICIT` (the former glob
of `pack-release-cycle` › `prepare`) and six `W_PHASE_EXIT_STATE_UNDETERMINED` (`kanban-delivery`
and `tooling-delivery` › phases[3], `memory.submit` from `pending` (a `gates` state whose forward
edge needs `approve`), and phases[4], its starting state undetermined; `retrospective` ›
phases[3]; `pack-release-cycle` › `approve-publication`). 0.2.2 and 0.3.2 both exit 0 on either fix.

With the pin at 0.3.2 and these errors, the check after every commit under `.wingfoil/`,
`docs/memory/` or `docs/plans/` (`workflow list` exits 0) fails: the fix lands with the bump or
before it.

**What else depends on the pin:** `package.json` and `package-lock.json` (`check:pins`, adr-002);
`src/wingfoil-builtins.ts`, the copy of the pinned 0.2.2's built-in directive ids (W-11, "re-check
it at every pin bump"); comments and tests naming the pinned 0.2.2 where they mean the pin and not
the matrix's 0.2.2 release; `.wingfoil/dna.yaml`'s stack entry "WingFoil CLI" (`version:
"0.2.2"`); `repository-practice` 1.3's *Checked against* `wingfoil@0.2.2`;
`wingfoil-release-intake`'s sentence "On the 0.2.2 pin 'starts' means …"; `pack-ingest`'s "the
pinned WingFoil has no skip"; the product brief's "pinned exact (0.2.2 today)"; the main
checkout's `node_modules`, installed again after the merge. CI never runs `workflow list` on this
repository's own `.wingfoil/`: only the local check after each commit does.

**The engine already sees runs.** On the scratch copy, 0.3.2's `workflow status` reads every plan
not `done` whose frontmatter names a `workflow` as an open run: this plan (`record` current,
"missing: produces"), plan-010 and plan-079 (`decision-log-ingest`), and dl-007 and dl-049 as
"human needed"; `workflow next` routes `record`'s `tech-lead` to the approver, its only holder in
`dna.yaml` (the adoption's row "`software`'s `tech-lead` needs a holder"). 0.3.2 also has
`workflow finalize` and `workflow adopt`.

**The register's Open rows this plan touches** (`docs/owed-items.md`):
- trigger "the pin bump": "Recheck W-01 … W-14 and the open notes against 0.3.x (F-003, F-005,
  F-012, F-017)"; "`pack-cycle` v6 or v7 checked on the engine"; "`scrum` charter open point 2
  (`explore`'s weak evidence), shared by `kanban`'s open point 4" (owner the approver);
- trigger "the first sync": "F-019's facts from bug-010 for WingFoil"; "Check 0.3.1's
  `COLLABORATION.md` inbox text" (owner the approver);
- trigger "the next dependency update": "`check:pins` covering `overrides` in `package.json`"
  and "The `minimatch` override removed once `eslint`, `@eslint/config-array` and
  `typescript-eslint` accept `minimatch` 11" (both bug-009, task-071; owner the approver): the pin
  bump is a dependency update;
- trigger W10 or the adoption: "W10: presets, `governance/wingfoil-dogfood`, this repository's
  adoption, its pin, the first inbox sync" (plan-052 ruling 7); "The engine way of working, adopted
  with this repository's adoption" (its first step, the 8 errors);
- `intake.yml`: "The reply's later part (plan-065 point 8)", whose trigger is "the first intake
  started from `intake.yml`'s detection": not this one (no release detected), kept; the weekly
  reading of its runs, the approver's, untouched.

**Not in this plan** (point 2): the adoption itself (the packs this repository takes, the engine
way of working, the rows triggered by "the adoption"), dl-049's `rule`, the pull-request packs, the
periodic retrospective, the sequencer's W10 state (its row's trigger, the next sequencer update,
at the latest W10's close), and the rows G7, G8, G9 and G11 (trigger W10).

## Proposed outline (ruled by the approver before `submit`)

Each point with a recommendation.

1. **The host: `wingfoil-release-intake` › `record`, its subject the pin.** Recommended: this plan
   runs the intake's phases for a pin bump to a release already recorded: `record` (the pin, its
   lockfile, the configuration 0.3.2 reads, the built-in ids, `wingfoil-cli`'s recheck, the inbox
   sync), then `recheck`, `plan-migrations` and `retrospective-start` (points 7 … 9).
   - **Which plans** (the approver's choice): the `plan` type's rule of 2026-11-23 (plan-081 row 5,
     `memory.yaml`) says "a later phase gets its own plan"; plan-060, which hosted the four phases,
     predates it. Recommended: (a) one plan for the four, as a recorded exception, the three later
     phases having no work of their own (points 7 … 9 are readings). *Alternative:* (b) a short
     plan for `recheck` … `retrospective-start` after this one.
   - **The workflow's text** (the approver's choice, made by this ruling, where v6 and v7 came from
     decision-logs, dl-040 and dl-042): recommended, the change rides on point 4's
     bump (`wingfoil-release-intake` 7 → 8, needed for its globs): `record` names the pin-bump path
     (no `compat.yaml` row, no matrix folder, no catalog recompute: the pin and its lockfile, W-11,
     `wingfoil-cli` rules 5 and 7), its header names the pin bump among its starts, and
     `retrospective-start`'s sentence "On the 0.2.2 pin …" is reworded for 0.3.2. *Alternative:*
     only the globs and that sentence changed, the pin-bump path left to the adoption's
     decision-log and this run recorded as a deviation.
2. **The adoption after this plan** (for orientation; each plan ruled on its own outline).
   Recommended order:
   - plan-091, this intake;
   - the adoption's decision-log, through `decision-log-ingest` (its `capture` its own plan): the
     packs this repository takes and how (0.3.2 provides no `pack-install`, so the composition is
     by hand or through this repository's `compose`), the rows triggered by "the adoption" (the
     shared workflow names, `tech-lead`'s holder, `kanban`'s WIP and `release`, `pack-author`'s
     mapping, the plan ids, `pack-delivery`'s selection, G11), and the engine way of working's
     rules (`dna.yaml` `team.agents`, the standing approvals' directive, the stage-close log, the
     known-noise list of `workflow status`);
   - its dl actions plan; then dl-049's `rule`, `vision` and `hand-off` under `pack-ingest`, the
     first engine run if the adoption is in place; then the two pull-request packs' cycles; then
     the periodic retrospective.

   *Alternative:* plan-091 as one plan for the whole adoption (several workflows in one plan,
   against `plan`'s "a later phase gets its own plan").
3. **This intake run by hand.** Recommended: the pin is 0.2.2 until point 4 merges; after the
   merge the engine reads this plan as an open run of `wingfoil-release-intake` whose `record`
   evidence (`compat.yaml`, the matrix folder, the catalog) a pin bump cannot meet, and routes
   `record` to the approver as its only `tech-lead`. The intake is run by hand to its close, as
   plan-060 (claude as `record`'s tech-lead, as there), and its notes record that reading; the
   first engine run is the adoption's to choose (the row "The engine way of working" names
   `wingfoil-release-intake` among the first). After the merge, `workflow status` is read once on
   `main` and recorded as the adoption's baseline, with plan-010, plan-079, dl-007 and dl-049 as
   expected entries. *Alternative:* `workflow finalize` or `workflow adopt` on this plan after the
   merge (not `workflow start`, which would create a second plan).
4. **One tooling task, task-112** (`tooling-delivery` 5, developer, `pack: ""`), added with
   `memory add` on `main`, built on `task/task-112-<slug>` from `main`, red first where a test
   applies (dl-018), merged with `--no-ff` on the approver's OK. Its commits, in order:
   - **(a) the configuration that 0.3.2 reads**, green on 0.2.2 and on 0.3.2 before the pin moves:
     the six globs replaced by patterns 0.3.2 accepts (`[A-Za-z0-9._/{}-]`, a `{token}` where a
     part varies), the Design checking that 0.2.2 accepts them too; the two element mismatches
     fixed, the Design naming both fixes per workflow (`pack-release`: bound to `element:
     pack-release`, or the include replaced by a pointer in the description; `pack-cycle`, a `sub`
     bound to `pack`: `iterate_over: pack-release` on `first-release`, or the pointer), what each
     means for a later engine run (an `iterate_over` without a selection may iterate every
     pack-release, and W-09: `where:` is not evaluated on 0.2.2), and recommending the pointer for
     `pack-cycle` unless the Design shows the iteration selected (`pack-cycle` and `pack-release`
     stay hand-run, the row "The engine way of working"); each changed workflow's `version:` bumped
     (`sw-life-cycle` 6 → 7, `wingfoil-release-intake` 7 → 8 with point 1's text, `retrospective`
     5 → 6, `pack-release-cycle` 10 → 11, `pack-release` 1 → 2, `pack-cycle` 8 → 9 as the
     Design needs them); the warnings counted again once the errors are fixed (18 on the scratch
     copy), each listed in the task with its cause and classed in the Design: noise for the
     known-noise list the adoption takes over, a workflow fix, or a feedback note (`wingfoil-cli`
     rule 3); the approver rules any that changes a delivery workflow (the six
     `W_PHASE_EXIT_STATE_UNDETERMINED` touch `kanban-delivery` and `tooling-delivery`). Typed
     `produces` (`{ type, path }`) arrived in 0.3.0: not offered at commit (a), which 0.2.2 must
     read; after (b) it is one of the classes' fixes;
   - **(b) the pin:** `npm install --save-exact wingfoil@0.3.2` in the task's worktree; the
     lockfile's diff read: an entry outside `wingfoil`'s subtree that changes goes to the approver;
     where the subtree differs from `src/matrix/wingfoil-0.3.2/package-lock.json` (0.3.2 brings
     `@modelcontextprotocol/sdk ^1.32.0`), recorded; `npm run check:pins` and the full `npm audit`
     (0 vulnerabilities) recorded, CI's `npm audit --omit=dev` not covering a devDependency;
   - **(c) the two `minimatch` rows** (bug-009, task-071, triggered by this dependency update):
     whether `eslint`, `@eslint/config-array` and `typescript-eslint` now accept `minimatch` 11,
     read and recorded; if they do: the override removed (the approver's ruling), the lockfile
     regenerated, its `minimatch` changes expected and recorded; the override's row Closed by
     task-112, and the `check:pins` row either Closed (`overrides` read anyway, red first) or
     re-triggered to the next override added (the approver's choice); otherwise `check:pins` reads
     `overrides` (entries pinned exactly, the lockfile resolving each to its version), red first,
     and the override's row re-triggered to the next dependency update. *Alternative:* both rows
     re-triggered;
   - **(d) the built-in ids:** `src/wingfoil-builtins.ts` read again from 0.3.2's `init` in a
     scratch repository with a fictional local identity (W-11), its header naming 0.3.2 (the
     matrix's copy of 0.3.2's built-in directives holds the same six ids as 0.2.2's, so likely a
     header change only);
   - **(e) the words:** comments and tests that name the pinned 0.2.2 meaning the pin, reworded;
     those meaning the matrix's 0.2.2 release (W-01, `format_key: false`) kept; `dna.yaml`'s
     stack version; `pack-ingest`'s "no skip" checked on 0.3.2 and reworded with a bump if no
     longer true; the product brief's "0.2.2 today" amended in place with its doc-versioning bump,
     or an Open row (the approver's choice).

   The task is built in its own worktree (`npm ci` there): the main checkout stays on 0.2.2 until
   the merge, so commits on `main` meanwhile are checked by 0.2.2. `check:release` counts the
   workflows of `workflow list`'s JSON: 0.3.2 lists fewer than 0.2.2 (10 against 16 on the
   scratch copy), noted for the next pack-release's Validation.

   Its Acceptance: `npm run -s wingfoil -- workflow list` exits 0 on the branch with the 0.3.2 pin
   (warnings only, each listed in the task with its cause); the same on 0.2.2 at commit (a), both
   run locally (CI does not run it; whether task-112 adds a CI step is the approver's choice,
   recommended not, the local check being the rule); `npm test`, `npm run lint`,
   `check:pins`, `check:schemas`, `check:packs`, `index -- --check` and `check:runs` pass; the
   branch CI green on both Node.js versions. *Alternative:* two tasks, the configuration (a) and
   the pin (b … e).
5. **`wingfoil-cli` 1.6 → 1.7** (rule 5), on `main` after task-112's merge, in its own commit:
   each of W-01 … W-14 re-checked on the 0.3.2 pin, with the command and its output in this plan's
   notes, and kept, reworded or removed; the table titled "Known behaviours (0.3.2)"; *Checked
   against* `wingfoil@0.3.2`; a behaviour met during task-112 and not listed gets an entry and, if a
   WingFoil defect or gap, a note (rule 3). F-003, F-005, F-012 and F-017 each reproduced, or not,
   on 0.3.2, with the command and its output in the notes; their status untouched (rule 6), the
   result offered to the sync (point 6). `repository-practice`'s *Checked against* moved to
   `wingfoil@0.3.2` in the same commit, with its version bump. An independent review of the
   diff (dl-017).
6. **The first inbox sync** (rule 7), on `main` after point 5: what WingFoil published about this
   repository's notes (source key `svc-018`), read from its public repository at `v0.3.2` and at
   its `main`'s head, each note's `status` and `answered_by` set only from it (rule 6), **Last
   sync** recorded with the date and the two WingFoil commits read. Whether `main`'s head, not yet
   released, counts as "what WingFoil published" is the approver's ruling; recommended yes, for
   what WingFoil's Memory records there as decided, a status taken from `main` naming its commit.
   dl-029 T4 ("reconsidered at W10, with the first sync and the pin move"): left to the adoption's
   decision-log, said in this plan's notes. Also: F-019 extended with the facts
   of the row "F-019's facts from bug-010" (built-in directive files, not only ids; per release;
   only from `init`); 0.3.1's `COLLABORATION.md` inbox text checked against the README's Rules (its
   row, the approver's: the agent's reading in the notes, the approver's ruling recorded). An
   independent review of the sync's diff.
7. **`recheck`** (reviewer). Recommended: nothing run again by hand: the active packs' matrix on
   0.3.2 is plan-090's `validate` (`base`, `software`, `methodology/scrum`, `methodology/kanban`)
   and plan-077's and plan-087's (the governance packs), on unchanged pack files; task-112's branch
   CI is cited for the tooling under the new pin.
8. **`plan-migrations`: empty.** No format or capability is new: `compat.yaml`'s 0.3.2 row is
   unchanged and no pack's range moves.
9. **`retrospective-start`: none started.** Recommended, by the approver's ruling: 0.3.2, the
   pin's target, is taken as "the release this intake takes in" (no new release is); dl-029's
   exception then applies: a periodic retrospective (2026-11-04, dl-038) has closed since 0.3.2's
   release (2026-11-02); the fallback, the patch case ruled by the approver. W10's order puts the
   periodic retrospective after the adoption. The plan records WingFoil's next release planning
   date as announced or reported by the approver, or "not known" (the approver is asked at this
   outline).
10. **The register** (in the close's commit unless said otherwise). Recommended:
    - "Recheck W-01 … W-14": Closed by point 5, the open notes' part by point 6;
    - "F-019's facts" and "Check 0.3.1's `COLLABORATION.md`": Closed by point 6;
    - the two `minimatch` rows: as point 4 (c) finds (Closed, or re-triggered);
    - "`pack-cycle` v6 or v7 checked on the engine": re-triggered to the adoption (`pack-cycle`
      stays hand-run until `workflow transfer` and the include, the row "The engine way of
      working");
    - "`scrum` charter open point 2": the approver's ruling; recommended re-triggered to the
      periodic retrospective after the adoption (no engine run of `scrum` happens here);
    - "The engine way of working": its first step (the 8 errors) recorded done, a rewording of the
      row made by the approver's ruling (as dl-044 P1 and dl-053 P1 reworded it), kept Open;
    - "W10: presets, …, its pin, the first inbox sync": its Source extended with plan-091, kept
      Open until the adoption closes;
    - the sequencer's row: extended with plan-091 › close (the pin raised and the first sync done),
      its trigger kept;
    - the `intake.yml` rows: kept, untouched.
11. **Checks** (dl-039). Recommended: task-112's body and build reviewed independently (dl-017),
    its amendments applied; once on its frozen commit, its branch CI and the local list on Node.js
    22.21.0 and 22.12.0; after the merge, before any other commit on `main`, `npm ci` and `npm run
    build` in the main checkout (the new pin), then `workflow list` and `lint`; a job over 25
    minutes goes to the approver.
12. **The pushes** (plan-088 point 8). Recommended: every push of `main` the approver's: at this
    plan's `submit`, after task-112's merge and close, after points 5 and 6, and at the close, its
    run read by the next plan. The agent pushes task-112's branch.

## The approver's rulings

Given by the approver on 2026-12-01, in chat, on the outline as reviewed and re-reviewed
(`b1570f22`): "come raccomandi", with one change to point 6, and the planning date. Points 1 … 12
stand as recommended, except as written here:
1. **Point 1:** (a) one plan for the four phases, a recorded exception to the `plan` type's rule of
   2026-11-23; the pin-bump path written into `wingfoil-release-intake` 8 by this ruling.
2. **Point 2:** the adoption's order as listed, each plan ruled on its own outline.
3. **Point 3:** this intake run by hand to its close; `workflow status` read after the merge as
   the adoption's baseline.
4. **Point 4:** one tooling task, task-112, commits (a) … (e); no CI step for `workflow list`
   (the local check stays the rule); the rulings (a), (b), (c) and (e) hand over, given during
   the run.
5. **Point 5:** `wingfoil-cli` 1.7 and `repository-practice`'s *Checked against*, after the merge.
6. **Point 6, changed:** WingFoil counts as published at `v0.3.2`, not at its `main`'s head: each
   note's `status` is set from what WingFoil published at `v0.3.2`; a note settled in WingFoil
   after `v0.3.2` still gets in `answered_by` the id of the WingFoil element that settles it, its
   `status` staying what `v0.3.2` published. **Last sync** names `v0.3.2`'s commit, and the
   WingFoil commit read for the later elements. dl-029 T4 left to the adoption's decision-log.
7. **Points 7 and 8:** `recheck` by citation; `plan-migrations` empty.
8. **Point 9:** no retrospective started, 0.3.2 taken as the release this intake takes in;
   WingFoil's next release planning (v0.4): "not known", reported by the approver.
9. **Point 10:** the register as listed; the row "`scrum` charter open point 2" re-triggered to
   the periodic retrospective after the adoption; the row "The engine way of working" reworded by
   this ruling (its first step done), kept Open.
10. **Points 11 and 12:** the checks and the pushes as listed.

## Steps

On `main`, except task-112's build on its own branch (point 4). Before every commit, the privacy
check (`repository-practice` rule 2) and `npm run check:texts` (rule 5); after every commit under
`.wingfoil/`, `docs/memory/` or `docs/plans/`, `npm run -s wingfoil -- workflow list` and `npm run
lint` exit 0. Files staged by name.

1. **This plan:** an independent review by a subagent (dl-017), amended, the outline ruled by the
   approver, then submitted (`draft → active`), `main` pushed by the approver.
2. **task-112** (tooling, point 4), through `tooling-delivery` 5 to `done`.
3. **`wingfoil-cli` 1.7** (point 5) and **the inbox sync** (point 6), each reviewed.
4. **`recheck`, `plan-migrations`, `retrospective-start`** (points 7 … 9), recorded in the notes
   (under point 1 (b): in the next plan, named at the close).
5. **Close:** the account per tech-spec (dl-020); the register (point 10); `active → done`; the
   next plan named (point 1 (b)'s plan, or point 2's next).

## Handoff

- **claude (facilitator; tech-lead of `record`; developer of task-112; reviewer of `recheck`):**
  every step except the approvals, the pushes of `main` and the merge OK. It never runs `memory
  approve` or `memory reject`: it gives the approver the commands, with `cd`, `--reason` and the
  full id. No pull request. Repository texts follow `repository-practice`.
- **Reviewers (subagents):** this plan; task-112's body and build; point 5's and point 6's diffs;
  the close. Each record: verdict, count per severity, what was applied, or not and why (dl-017
  R3); a re-review when an amendment changes behaviour, scope or a decision.
- **The approver:** rules the outline, including point 1's two choices, point 4's CI step and
  point 6's reading of `main`; while the plan runs, the rulings point 4 (a), (b), (c) and (e) hand
  over; the planning date (point 9); point 10's rows that are the approver's. Approves task-112's
  gates; gives the merge OK; pushes `main`.
- **Done when:** the pin is `0.3.2` on `main` with `workflow list` exiting 0; `wingfoil-cli` 1.7
  checked against 0.3.2; **Last sync** recorded; points 7 … 9 recorded (or, under point 1 (b),
  handed to the next plan); the register's rows as ruled; the next plan named.

## Execution Notes

- 2026-11-30: `main`'s runs on `636a8a58` (plan-090's close) read: CI 46492320165 `success`, its
  four jobs between 7 min 12 s and 16 min 55 s, none over 25 minutes; Pages 46492320189 `success`.
- 2026-11-30: independent review of this plan (dl-017, `0ae9bfa9`): approve after amendments; no
  blocker, six major (the 18 warnings once the errors are fixed; the second `minimatch` row; one
  plan for four phases against the `plan` type's rule; the engine reading this plan as a run, and
  `finalize`/`adopt` as the alternative; other mentions of the 0.2.2 pin; both element fixes per
  workflow), seven minor (CI not running `workflow list`, the worktree and the order after the
  merge; the lockfile; F-003, F-005, F-012, F-017 reproduced; the release taken in; the register's
  dispositions; dl-029 T4 and `main`'s head; the workflow text by ruling) and three nits, all
  applied (`dc279411`). Re-review (scope and decisions changed): approve after amendments; all 16
  resolved; no blocker or major, three minor (Steps and Handoff under point 1 (b); the approver's
  rulings during the run named in the Handoff; point 4 (c)'s removal case) and two nits, all
  applied in the commit that records this note, wording only.

<!-- Filled while the plan runs: deviations, blockers, decisions taken, WingFoil friction
     (also recorded in docs/wingfoil-feedback/). At wave close: per tech-spec, the errata and
     rulings recorded in the wave, and the element the approver names to fold them back, or the
     ruling that none is needed (dl-020).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-01: `main` pushed by the approver at `28bddaf6` (this plan's `submit`); Pages 46605455353
  `success`; CI 46605455571 `failure`, both shard-1 jobs, in "Audit every matrix release's
  lockfile" only: GHSA-ghv9-86vm-4v8m (`cross-spawn` 7.0.0 … 7.0.6, critical), published on
  2026-12-01, in the four matrix lockfiles and the root's (through `eslint` and WingFoil's MCP
  sdk); fixed in 7.1.2. Found by task-112's body review; no change merges with a green CI until it
  is fixed, so task-112's backlog gate waits for the approver's ruling on how (bug-016's precedent:
  a `tooling-change` plan with one task, plan-072).
- 2026-12-01: the advisory's interlude closed: bug-017 (`major`) fixed by plan-092's task-113
  (`cross-spawn` 7.1.2 in the five lockfiles, merged at `5336d433`, `main`'s CI 46619989992
  `success`); plan-092 `done` (dl-020: nothing to fold back, the approver). `main`'s run of
  plan-092's close, read here as dl-038 C3 asks: CI 46628842140 on `6086eaea` `success`, `validate
  (22.12.0, 1)` 17 min 32 s, `(22.12.0, 2)` 5 min 37 s, `(22.21.0, 1)` 13 min 28 s, `(22.21.0, 2)` 8
  min 25 s; Pages 46628842117 `success`. task-112's body re-reviewed (approve) after its Context was
  amended; accepted into the backlog by the approver (`e19bcd62`), the rulings as recommended; its
  Design and `backlog → in-progress` on `main` (`d56b7c18`), its build on
  `task/task-112-wingfoil-pin-0.3.2`.
- 2026-12-01: Steps 2, task-112 (point 4): built on `task/task-112-wingfoil-pin-0.3.2`, commits (a)
  `bfc50242`, (b) `577dfddc`, (b′) `758dc308`, (c) `4c3a34eb`, (d) `9a9ddfb5`, (e) `cf93cb64`; build
  review approve after amendments, its major ruled by the approver ("Puntatore in entrambi":
  `pack-release` 2 runs `pack-release-cycle` by hand, no element and no include, `3adf7d62`);
  re-review approve; branch CI 46642763105 and dl-039's local list green on `6b28612b`; `in-review →
  approved` by the approver (`05e83a02`); merged `--no-ff` at `8644924a`; `npm ci`, build, `workflow
  list`, `lint` and `check:pins` in the main checkout before the push; `main` pushed by the
  approver, its CI 46650999548 `success`, `validate (22.12.0, 1)` 10 min 55 s, `(22.12.0, 2)` 8 min
  27 s, `(22.21.0, 1)` 14 min 55 s, `(22.21.0, 2)` 5 min 14 s, none over 25 minutes; Pages
  46650999740 `success`. task-112 `approved → done`. The pin is 0.3.2 on `main`.
- 2026-12-01: point 3's baseline, `npm run -s wingfoil -- workflow status` on `main` at `8644924a`
  (0.3.2): three open runs, this plan (`wingfoil-release-intake`, `record` current, "missing:
  produces, record", routed to the tech-lead, the approver in `dna.yaml`), plan-079 and plan-010
  (`decision-log-ingest`, `capture` current); two "human needed": dl-007 and dl-049 (pending
  decision-logs no open run carries); 14 diagnostics, the warnings task-112 classed as noise. All
  expected (point 3).
- 2026-12-01: point 5, `wingfoil-cli` 1.7 (`a5db484b`), checked against 0.3.2 (`6de2e13c`) on a
  scratch export of `main` (`git archive` of `.wingfoil/` and `docs/`, `git init`, a fictional local
  identity, one commit), each command from its root unless said:
  - W-01, removed: `format: 1` added to `dna.yaml` and committed: `dna show` and `workflow list`
    exit 0, no warning.
  - W-02, kept: `memory add --type plan --title "probe two" --set workflow=probe-wf --set phase=p1`:
    `error: --set workflow: memory type 'plan' has no token {workflow} in its id_pattern or path`
    (the same for `phase`), no file written.
  - W-03, kept: `memory approve <id>` without `--reason`: `error: missing required argument:
    --reason`.
  - W-04, kept, reworded: a bug's body and `severity` edited, not committed, then `memory submit`:
    the edits committed with it, the body reading `Carries content: frontmatter field 'severity',
    the body`.
  - W-05, kept: on `main`, `d56b7c18` and `4790ff7e` (0.3.2) both read `wf(task): submit
    task-112-…`.
  - W-06, removed: a second `submit` from `pending`: `error: illegal transition pending -> (none)
    for type 'bug'`, then the reason line (`a gates state — its forward edge requires approve`).
  - W-07, kept, reworded: `memory --help` lists `park` (along a declared `returns:` edge) and
    `deprecate`; no other verb leaves a state backwards.
  - W-08, removed: an `include: no-such-workflow` committed: `E_WORKFLOW_INCLUDE_UNRESOLVED … names
    no loaded workflow`, exit 1.
  - W-09, kept, reworded: 0.3.0's CHANGELOG names selections and `iterate_over` in `workflow
    status`'s deduction; no engine run of this repository's `iterate_over` phases exists to check
    it.
  - W-10, kept: `workflow list` from `docs/`: `E_NOT_AT_GIT_ROOT`, exit 1.
  - W-11, kept, reworded: `init --template Kanban` writes the six built-in directive files in
    `.wingfoil/directives/built-in/` (task-112 (d)); none is readable without an `init`.
  - W-12, kept: no change seen; the matrix still runs the real releases.
  - W-13, kept: `role: [facilitator, reviewer]` committed: `E_VALIDATION … expected string, received
    array`.
  - W-14, kept, reworded: with `bug-010` removed and committed, `memory add --type bug` gives
    `bug-018` (the highest, 017, plus one), not 017; and, found by this point's review, a number
    committed only on another local branch, a worktree's branch or a remote-tracking branch is seen
    (0.3.0's task-128, bug-087): what is left is a number on no ref.
  - W-15 … W-17, added from task-112: `HEAD` read by `workflow list` (task-112's review); the 14
    warnings (task-112's Design item 2); the element of a main created inside its run (task-112's
    build review).
  - F-003 and F-005 reproduced: 0.3.2's `init --template Scrum` writes no lock file, and the CLI has
    no pack or upgrade command (`--help`). F-012: the request delivered (0.3.2's `init` writes
    `format: 1` in `dna.yaml` and `memory.yaml`; W-01 removed). F-017: its observed warning gone
    (W-01), the pack format still read by no command (no `pack-install`, `compat.yaml`). Statuses
    untouched (rule 6); offered to point 6's sync.
  - Rule 3's notes for W-16's deduction warnings and for W-17: owed, in the register's new row
    (owner the approver), proposed as a content-only task, as task-077, task-092 and task-101 wrote
    theirs; W-18 added at this point's review (0.3.x's verbs not used yet).
- 2026-12-01: independent review of point 5 (dl-017, `a5db484b`, `224268c0`): approve after
  amendments; no blocker; three major (W-14 fixed for other refs, reworded to what is left; the owed
  notes without a register row, now added; 0.3.x's new verbs not covered, now W-18), two minor (W-15
  widened to every read of `HEAD`; W-16 naming `approve-publication`) and two nits (code comments
  citing W-01, left: still true of 0.2.2; 0.2.2 no longer reading `.wingfoil/`, said in the
  directive), applied in the commit that records this note. A re-review follows (entries changed).
- 2026-12-01: re-review of point 5 (dl-017, `89b2822a`): approve; the seven findings resolved; one
  nit (W-15's WingFoil element also task-311, `directive remove` reading `HEAD`), applied in the
  commit that records this note.
- 2026-12-01: point 6, the first inbox sync, as the approver ruled ("come raccomandi", the cases
  A … I; outline point 6 with its change): read the `v0.3.2` tag (`6de2e13c`) for the statuses and
  WingFoil's `main` at `c11189fc` for `answered_by`, its `COLLABORATION.md` › The sync procedure
  applied. Statuses: 18 `captured`, 5 `resolved` (F-010, F-012, F-017, F-022, F-024), 4 `declined`
  (F-003, F-008, F-023, F-025), 1 `needs-info` (F-018), 24 `open`, 13 of them with an element filed
  after `v0.3.2` (F-016, F-020, F-026, F-032 … F-041). The cases: A, F-003 and F-008 `declined`,
  `answered_by` empty, the citations in the README; B, `resolved` once every element shipped in a
  tag (F-010 bug-144, F-017 dl-149; F-014 stays `captured`); C, F-012, F-022, F-024 `resolved`
  with no element; D, F-018 `needs-info`, its answer owed; E, F-033 bug-442 (the v0.4 triage names
  it); F, F-042 `open`, a line for WingFoil owed in its body; G, full element ids; H, both commits
  under **Last sync**; I, `COLLABORATION.md`'s `duplicate` and sync timing against rules 6 and 7
  left to the adoption's decision-log (a new Open row), no `duplicate` set. F-019 extended with
  bug-010's facts. Register: the F-019 row and the row "Check 0.3.1's `COLLABORATION.md` inbox
  text" (the text is the same on 0.3.1, 0.3.2 and `c11189fc`) moved to Closed; the owed notes' row
  extended with F-018's answer and F-042; the row "Recheck W-01 … W-14 and the open notes" moved
  to Closed (points 5 and 6), ahead of point 10. dl-029 T4 left to the adoption's decision-log
  (ruling 6).
- 2026-12-01: independent review of point 6 (dl-017, `29e1a199`, `fe4b4918`): approve after
  amendments; no blocker or major; three minor (the counts were 17 `captured` and 25 `open`,
  now 18 and 24; dl-029 T4 not said, now said; the recheck row left in Open, now Closed) and one
  nit (F-042's owed part not concrete, now its body's line), applied in the commit that records
  this note. It checked the 52 notes, the ledger and the 20 ids against WingFoil's records. No
  re-review: the amendments change no status, scope or decision.
- 2026-12-01: `main` pushed by the approver at `0a38c8b2` (points 5 and 6): CI 46679964730
  `success`, `validate (22.12.0, 1)` 14 min 27 s, `(22.12.0, 2)` 8 min 41 s, `(22.21.0, 1)` 14 min
  44 s, `(22.21.0, 2)` 8 min 20 s, none over 25 minutes; Pages 46679964840 `success`.
- 2026-12-01: points 7 … 9 (Steps 4), as ruled (rulings 7 and 8). Point 7, `recheck` by citation:
  `packs/`, `compat.yaml` and the catalog are unchanged since `636a8a58` (plan-090's close); the
  active packs' matrix on 0.3.2 is in prel-009 … prel-012's `validate` (plan-090) and in prel-007's
  and prel-008's (plan-077, plan-087); the tooling under the new pin in task-112's branch CI
  46642763105 and `main`'s CI 46650999548, and the whole suite run again on a clean worktree on
  `29e1a199` (1543 tests, 0 failed). Nothing run again by hand. Point 8, `plan-migrations`: empty,
  `compat.yaml`'s 0.3.2 row unchanged, no pack's range moved. Point 9, `retrospective-start`: none
  started, 0.3.2 taken as the release this intake takes in (dl-029's exception: the periodic
  retrospective of 2026-11-04 closed after 0.3.2's release of 2026-11-02); WingFoil's next release
  planning (v0.4): not known, as reported by the approver.
- 2026-12-01: the close (Steps 5). The register (`docs/owed-items.md`, ruling 9): `pack-cycle`
  v6 or v7 re-triggered to the adoption; `scrum`'s open point 2 re-triggered to the periodic
  retrospective after the adoption; "The engine way of working" reworded, its first step done
  (task-112), kept Open, its trigger the adoption's decision-log; the W10 row's and the
  sequencer's row's Source extended with this plan, both kept Open; the `intake.yml` rows
  untouched. Settled earlier by this plan: the `check:pins` overrides row (task-112), the F-019,
  `COLLABORATION.md` and recheck rows (points 5 and 6); added: the owed notes' row (point 5) and
  the `COLLABORATION.md` differences row (point 6). No tech-spec amended (dl-020), as proposed to
  the approver: the plan raised the pin and fixed the configuration 0.3.2 reads, the product
  brief's §7 amended by task-112 (1.3). Done when met: the pin 0.3.2 on `main`, `workflow list`
  exiting 0; `wingfoil-cli` 1.7; **Last sync**; points 7 … 9; the register as ruled. The next
  plan: the adoption's decision-log, through `decision-log-ingest` (point 2), its `capture` its
  own plan, ruled on its own outline; dl-029 T4 and the `COLLABORATION.md` differences among its
  inputs. Next free: plan-093, task-114, bug-018, dl-055, prel-013, F-053, spec-004.
  `active → done` follows by `memory submit`; `main` pushed by the approver, its run read by the
  next plan (point 12).
- 2026-12-01: independent review of the close (dl-017, `72433dff`): approve after amendments; no
  blocker; one major (the owed notes' row still triggered by "a content-only notes task under
  plan-091", never ruled: asked of the approver), two minors (the close note not saying what
  follows, now said; dl-020 and this record owed before `submit`, this record now written) and
  one nit (the engine row's trigger shortened), applied in the commit that records this note.
- 2026-12-01: the approver's rulings at the close ("Confermo entrambe"): the owed notes' row
  (W-16, W-17, F-018's answer, F-042's line) goes to the adoption's decision-log, its trigger set
  so and its Source extended with this close; dl-020: no tech-spec amended, nothing to fold back.
