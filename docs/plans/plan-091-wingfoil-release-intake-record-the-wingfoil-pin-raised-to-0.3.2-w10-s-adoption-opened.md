---
id: plan-091-wingfoil-release-intake-record-the-wingfoil-pin-raised-to-0.3.2-w10-s-adoption-opened
type: plan
title: "wingfoil-release-intake record: the WingFoil pin raised to 0.3.2, W10's adoption opened"
status: draft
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
last read, 46279400558 on 2026-11-29). The compatibility matrix installs each release from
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
  bound to it (`pack-release` › `release`; `pack-cycle` › phases[3]). The row "The engine way of
  working" names these 8 as the adoption's first step.
- Warnings: six `W_WORKFLOW_UNBOUND_TOKEN` (prose `checks` tokens and `frontmatter.required` in
  `bug-ingest`, `pack-cycle`, `pack-release-cycle`), four `W_PHASE_PRODUCES_OWNER_IMPLICIT`
  (`templates-inception`, `pack-cycle`, `retrospective`, `pack-release-cycle`: a `produces` in a
  phase that `memory.add`s, without `{ type, path }`), one `W_PHASE_ACTION_UNTARGETED`
  (`retrospective` › phases[3], `memory.approve`).

With the pin at 0.3.2 and these errors, the check after every commit under `.wingfoil/`,
`docs/memory/` or `docs/plans/` (`workflow list` exits 0) fails: the fix lands with the bump or
before it.

**What else depends on the pin:** `package.json` and `package-lock.json` (`check:pins`, adr-002);
`src/wingfoil-builtins.ts`, the copy of the pinned 0.2.2's built-in directive ids (W-11, "re-check
it at every pin bump"); comments and tests naming the pinned 0.2.2 where they mean the pin and not
the matrix's 0.2.2 release; the main checkout's `node_modules`, installed again after the merge.

**The register's Open rows this plan touches** (`docs/owed-items.md`):
- trigger "the pin bump": "Recheck W-01 … W-14 and the open notes against 0.3.x (F-003, F-005,
  F-012, F-017)"; "`pack-cycle` v6 or v7 checked on the engine"; "`scrum` charter open point 2
  (`explore`'s weak evidence), shared by `kanban`'s open point 4" (owner the approver);
- trigger "the first sync": "F-019's facts from bug-010 for WingFoil"; "Check 0.3.1's
  `COLLABORATION.md` inbox text" (owner the approver);
- trigger "the next dependency update": "`check:pins` covering `overrides` in `package.json`"
  (bug-009, task-071): the pin bump is a dependency update;
- trigger W10 or the adoption: "W10: presets, `governance/wingfoil-dogfood`, this repository's
  adoption, its pin, the first inbox sync" (plan-052 ruling 7); "The engine way of working, adopted
  with this repository's adoption" (its first step, the 8 errors);
- `intake.yml`: "The reply's later part (plan-065 point 8)", whose trigger is "the first intake
  started from `intake.yml`'s detection": not this one (no release detected), kept; the weekly
  reading of its runs, the approver's, untouched.

**Not in this plan** (point 2): the adoption itself (the packs this repository takes, the engine
way of working, the rows triggered by "the adoption"), dl-049's `rule`, the pull-request packs, the
periodic retrospective, and the sequencer's W10 state (its row's trigger, the next sequencer
update, at the latest W10's close).

## Proposed outline (ruled by the approver before `submit`)

Each point with a recommendation.

1. **The host: `wingfoil-release-intake` › `record`, its subject the pin.** Recommended: this plan
   runs the intake's phases for a pin bump to a release already recorded: `record` (the pin, its
   lockfile, the configuration 0.3.2 reads, the built-in ids, `wingfoil-cli`'s recheck, the inbox
   sync), `recheck`, `plan-migrations` and `retrospective-start` (points 7 … 9), one plan for the
   four as plan-060 was. The workflow states it in the same change that fixes its globs (point 4,
   `wingfoil-release-intake` 7 → 8): `record` names the pin-bump path (no `compat.yaml` row, no
   matrix folder, no catalog recompute: the pin and its lockfile, W-11, `wingfoil-cli` rules 5 and
   7), and its header names the pin bump among its starts. *Alternative:* no workflow change, the
   deviation recorded in this plan's notes.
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
3. **This intake run by hand.** Recommended: the engine cannot host the run that installs it (the
   pin is 0.2.2 until point 4 merges, and 0.2.2 has no engine); the intake is run by hand to its
   close, as plan-060, and its plan records that the first engine run is the adoption's to choose
   (the row "The engine way of working" names `wingfoil-release-intake` among the first). After
   the bump, `workflow status` is read once on `main` and its output recorded, as the adoption's
   baseline. *Alternative:* after the merge, `workflow start wingfoil-release-intake` for the
   remaining phases (it starts at `record`, already done; without `workflow transfer` the mapping
   is by hand).
4. **One tooling task, task-112** (`tooling-delivery` 5, developer, `pack: ""`), added with
   `memory add` on `main`, built on `task/task-112-<slug>` from `main`, red first where a test
   applies (dl-018), merged with `--no-ff` on the approver's OK. Its commits, in order:
   - **(a) the configuration that 0.3.2 reads**, green on 0.2.2 and on 0.3.2 before the pin moves:
     the six globs replaced by patterns 0.3.2 accepts (`[A-Za-z0-9._/{}-]`, a `{token}` where a
     part varies), the Design checking that 0.2.2 accepts them too; the two element mismatches
     fixed, the Design comparing `pack-release` bound to `element: pack-release` with the include
     kept, against the include replaced by a pointer in the description (`pack-cycle` and
     `pack-release` stay hand-run, the row "The engine way of working"), and recommending the one
     both releases accept with no change of behaviour; each changed workflow's `version:` bumped
     (`sw-life-cycle` 6 → 7, `wingfoil-release-intake` 7 → 8 with point 1's text, `retrospective`
     5 → 6, `pack-release-cycle` 10 → 11, `pack-release` 1 → 2, `pack-cycle` 8 → 9 as the
     Design needs them); the 11 warnings listed in the task with their cause, kept as the
     known-noise list the adoption takes over (typed `produces` arrived in 0.3.0, so the
     `{ type, path }` form is not offered while 0.2.2 is the pin);
   - **(b) the pin:** `wingfoil` `0.2.2` → `0.3.2` in `package.json`, the lockfile regenerated
     from the existing one (`npm install`, only `wingfoil` and its dependencies changing), `npm run
     check:pins` and `npm audit` (0 vulnerabilities) recorded;
   - **(c) `check:pins` reading `overrides`** (the row of bug-009 and task-071, triggered by this
     dependency update): `overrides` entries pinned exactly, and the lockfile resolving
     `minimatch` to `11.0.3`; red first. *Alternative:* the row re-triggered to the next
     dependency update;
   - **(d) the built-in ids:** `src/wingfoil-builtins.ts` read again from 0.3.2's `init` in a
     scratch repository with a fictional local identity (W-11), its header naming 0.3.2;
   - **(e) the words:** comments and tests that name the pinned 0.2.2 meaning the pin, reworded;
     those meaning the matrix's 0.2.2 release (W-01, `format_key: false`) kept.

   Its Acceptance: `npm run -s wingfoil -- workflow list` exits 0 on the branch with the 0.3.2 pin
   (warnings only, the 11 listed); the same on 0.2.2 at commit (a); `npm test`, `npm run lint`,
   `check:pins`, `check:schemas`, `check:packs`, `index -- --check` and `check:runs` pass; the
   branch CI green on both Node.js versions. *Alternative:* two tasks, the configuration (a) and
   the pin (b … e).
5. **`wingfoil-cli` 1.6 → 1.7** (rule 5), on `main` after task-112's merge, in its own commit:
   each of W-01 … W-14 re-checked on the 0.3.2 pin, with the command and its output in this plan's
   notes, and kept, reworded or removed; the table titled "Known behaviours (0.3.2)"; *Checked
   against* `wingfoil@0.3.2`; a behaviour met during task-112 and not listed gets an entry and, if a
   WingFoil defect or gap, a note (rule 3). F-003, F-005, F-012 and F-017 keep their status unless
   the sync (point 6) changes it (rule 6). An independent review of the directive's diff (dl-017).
6. **The first inbox sync** (rule 7), on `main` after point 5: what WingFoil published about this
   repository's notes (source key `svc-018`), read from its public repository at `v0.3.2` and at
   its `main`'s head, each note's `status` and `answered_by` set only from it (rule 6), **Last
   sync** recorded with the date and the two WingFoil commits read; F-019 extended with the facts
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
9. **`retrospective-start`: none started.** Recommended: dl-029's exception applies: a periodic
   retrospective (2026-11-04, dl-038) has closed since 0.3.2's release (2026-11-02), the release
   this intake takes in; W10's order puts the periodic retrospective after the adoption. The plan
   records WingFoil's next release planning date as announced or reported by the approver, or "not
   known" (the approver is asked at this outline).
10. **The register** (in the close's commit unless said otherwise). Recommended:
    - "Recheck W-01 … W-14": Closed by point 5, the open notes' part by point 6;
    - "F-019's facts" and "Check 0.3.1's `COLLABORATION.md`": Closed by point 6;
    - "`check:pins` covering `overrides`": Closed by task-112 (point 4 (c));
    - "`pack-cycle` v6 or v7 checked on the engine": re-triggered to the adoption (`pack-cycle`
      stays hand-run until `workflow transfer` and the include, the row "The engine way of
      working");
    - "`scrum` charter open point 2": the approver's ruling; recommended re-triggered to the
      periodic retrospective after the adoption (no engine run of `scrum` happens here);
    - "The engine way of working": its first step (the 8 errors) recorded done, the row kept Open;
    - "W10: presets, …, its pin, the first inbox sync": its Source extended with plan-091, kept
      Open until the adoption closes;
    - the `intake.yml` rows and the sequencer's row: kept, untouched.
11. **Checks** (dl-039). Recommended: task-112's body and build reviewed independently (dl-017),
    its amendments applied; once on its frozen commit, its branch CI and the local list on Node.js
    22.21.0 and 22.12.0; after the merge, `npm ci` in the main checkout (the new pin), then
    `workflow list` and `lint` on `main`; a job over 25 minutes goes to the approver.
12. **The pushes** (plan-088 point 8). Recommended: every push of `main` the approver's: at this
    plan's `submit`, after task-112's merge and close, after points 5 and 6, and at the close, its
    run read by the next plan. The agent pushes task-112's branch.

## Steps

On `main`, except task-112's build on its own branch (point 4). Before every commit, the privacy
check (`repository-practice` rule 2) and `npm run check:texts` (rule 5); after every commit under
`.wingfoil/`, `docs/memory/` or `docs/plans/`, `npm run -s wingfoil -- workflow list` and `npm run
lint` exit 0. Files staged by name.

1. **This plan:** an independent review by a subagent (dl-017), amended, the outline ruled by the
   approver, then submitted (`draft → active`), `main` pushed by the approver.
2. **task-112** (tooling, point 4), through `tooling-delivery` 5 to `done`.
3. **`wingfoil-cli` 1.7** (point 5) and **the inbox sync** (point 6), each reviewed.
4. **`recheck`, `plan-migrations`, `retrospective-start`** (points 7 … 9), recorded in the notes.
5. **Close:** the account per tech-spec (dl-020); the register (point 10); `active → done`; the
   next plan named (point 2).

## Handoff

- **claude (facilitator; tech-lead of `record`; developer of task-112; reviewer of `recheck`):**
  every step except the approvals, the pushes of `main` and the merge OK. It never runs `memory
  approve` or `memory reject`: it gives the approver the commands, with `cd`, `--reason` and the
  full id. No pull request. Repository texts follow `repository-practice`.
- **Reviewers (subagents):** this plan; task-112's body and build; point 5's and point 6's diffs;
  the close. Each record: verdict, count per severity, what was applied, or not and why (dl-017
  R3); a re-review when an amendment changes behaviour, scope or a decision.
- **The approver:** rules the outline (and the planning date, point 9; the rows of point 10 that
  are the approver's); approves task-112's gates; gives the merge OK; pushes `main`.
- **Done when:** the pin is `0.3.2` on `main` with `workflow list` exiting 0; `wingfoil-cli` 1.7
  checked against 0.3.2; **Last sync** recorded; the register's rows as ruled; the next plan named.

## Execution Notes

<!-- Filled while the plan runs: deviations, blockers, decisions taken, WingFoil friction
     (also recorded in docs/wingfoil-feedback/). At wave close: per tech-spec, the errata and
     rulings recorded in the wave, and the element the approver names to fold them back, or the
     ruling that none is needed (dl-020).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
