---
id: wingfoil-cli
name: "Using the pinned WingFoil CLI"
type: directive
kind: custom
title: "Using the pinned WingFoil CLI"
tags: [custom, wingfoil, cli, governance]
---

# Directive — Using the pinned WingFoil CLI

**Version:** 1.8 · **Date:** 2026-12-02 · **Checked against:** `wingfoil@0.3.2`

Global. Applies to every role, human or agent, that runs the WingFoil CLI in this repository.

## Rules
1. Run the pinned CLI (`npm run -s wingfoil -- …`); never a global `wingfoil` of another version.
2. Every governance change goes through a CLI verb when one exists; hand edits only where an entry says so.
3. A wrong, missing or surprising behaviour gets an entry below. If it is a WingFoil defect or gap,
   also write a note in `docs/wingfoil-feedback/` (evidence: command, output, version, commit).
4. Do not work around silently: a workaround goes in the entry and in the Execution Notes of the
   element being worked on.
5. When the pin advances: re-check every entry, remove the fixed ones, bump this directive's version
   and *Checked against*. A note whose answer has shipped stays `resolved`; there is no `verified`
   status (WingFoil dl-163).
6. `answered_by` and the statuses `needs-info`, `captured`, `resolved`, `declined` and `duplicate`
   are set only by the sync, from what WingFoil published, never by judgement. WingFoil cites a note
   as `<service id>/F-<nnn>@<sha>`.
7. Sync the inbox at every release planning of WingFoil and at every bump of the WingFoil pin:
   read what WingFoil published about this repository's notes (source key `svc-018`), set `status`
   and `answered_by` from it (rule 6), and record the sync under **Last sync** in
   `docs/wingfoil-feedback/README.md`.
8. A change to `schema/` (the contract with the WingFoil CLI) produces a note, so that WingFoil's
   release planning sees it. Packs reach WingFoil projects from this repository through
   `pack-install`, not through WingFoil's npm package (dl-021 R1).

## Known behaviours (0.3.2)

Rechecked on 0.3.2 at the pin bump (plan-091, task-112): W-01 (0.3.x reads the `format:` key; the
compatibility matrix still tolerates 0.2.2's warning, `src/matrix.ts`) and W-08
(`E_WORKFLOW_INCLUDE_UNRESOLVED`) removed as fixed; W-06 removed, an illegal transition now naming
the attempted move and its reason; W-15 … W-18 added; W-19 added at the adoption (task-115),
until the known behaviours move to `docs/wingfoil-known-behaviours.md`. Numbers are not reused.
0.2.2 can no longer read this repository's `.wingfoil/` (typed `produces`, task-112); the matrix
still runs it on composed packs (W-12).

| # | Behaviour | How to work with it | Note | WingFoil element |
|---|-----------|---------------------|------|------------------|
| W-02 | `memory add --set` fills only tokens of the id pattern or path; any other field is refused (`memory type '<type>' has no token {<name>}`). | Fill the other fields by editing the draft, and commit before `submit`. | F-011 | |
| W-03 | `memory approve` and `memory reject` require `--reason`. | Every command handed to the approver carries `--reason "…"`. | | |
| W-04 | `memory submit` commits edits of the element that were not committed, and says so in the commit body (`Carries content: …`). | Commit the body by hand, with its own message, before `submit`. | F-022 | |
| W-05 | Two `submit`s of one element produce commits with the same subject. | Read the state from the frontmatter or from `memory history`, not from the subject. | F-023 | |
| W-07 | No verb leaves a `waiting` state except `deprecate`, or `park` along a `returns:` edge the type declares. | Do not declare `waiting` states until this repository's adoption rules them. | F-025 | |
| W-09 | `where:` on an `iterate_over` phase: 0.3.x deduces selections in `workflow status`, but no engine run of this repository's `iterate_over` phases has checked it. | Select the iterated elements by reading their frontmatter until the adoption's first engine run of such a phase. | F-018 | |
| W-10 | Every command needs the working directory to be the root of a git repository (`E_NO_GIT_ROOT`, `E_NOT_AT_GIT_ROOT`). | Run from the repository root; around a composed `.wingfoil/`, `git init` a scratch directory first. | F-021 | |
| W-11 | WingFoil's built-in directive ids are readable only from a project `wingfoil init` scaffolded (0.3.2 writes their files in `.wingfoil/directives/built-in/`). | `src/wingfoil-builtins.ts` keeps a copy, re-read from `init` at every pin bump (task-112: the same six on 0.3.2). The compatibility matrix reads each release's built-in directive files from that release's own `init` (bug-010, task-075). | F-019 | |
| W-12 | The validation rules of the files WingFoil reads live only in its loaders. | Run the real WingFoil on every composed configuration: the compatibility matrix installs each release it selects from its committed lockfile under `src/matrix/wingfoil-<version>/` (task-011), never the governance pin. | F-020 | |
| W-13 | A phase has one `role` (a string); a list is refused with `E_VALIDATION`. | A loop whose role depends on the element exists once per role: `tooling-delivery` beside `kanban-delivery` (bug-001), checked against each other at every change. | F-026 | |
| W-14 | `memory add` numbers a `{n}` id from the highest number on every ref it sees (branches, worktrees' branches, remote-tracking branches; a gap is not reused); a number on no ref (another clone's unpushed branch, a reservation written only in prose) is not seen. | Check the printed id. For a number held where no ref shows it, add `<prefix>-<n>-placeholder.md` to the type's directory for the command, then remove it, never committed. | | task-128, bug-087 |
| W-15 | The CLI reads the configuration and Memory as committed at `HEAD`, not the working tree (0.2.2 read the working tree): `workflow list`, `status` and `next`, every Memory transition, `memory add --type` (the committed `memory.yaml`), `directive remove`; `submit` still carries the element's uncommitted edits (W-04). | Commit, then check: the check after every commit under `.wingfoil/`, `docs/memory/` or `docs/plans/` reads what was committed; an uncommitted edit is never checked. | | task-247, task-311 |
| W-16 | `workflow list` warns 14 times on this repository's configuration (prose `checks` tokens with no binding; the exit states of the delivery loops, the retrospective and `pack-release-cycle` › `approve-publication`, which its state walk cannot deduce; an untargeted `memory.approve`; the untyped CHANGELOG `produces`). | Read them against task-112's Design (item 2), the known-noise list this repository's adoption takes over; a new warning is a finding. Its note (rule 3) is owed (`docs/owed-items.md`). | | |
| W-17 | A main bound to an element cannot be started when its run creates that element (`workflow start` needs `--element <type>:<id>` of an existing one); an `include` binds the sub's element to the phase. | `pack-release` and `pack-cycle` › `first-release` run `pack-release-cycle` by hand, without an include (task-112, the approver's ruling of 2026-12-01). Its note (rule 3) is owed (`docs/owed-items.md`). | | |
| W-18 | 0.3.x adds verbs this repository does not use yet: `workflow start`, `finalize`, `end`, `adopt`, `create`, `remove` and `rekey`; `memory add --workflow`/`--step`; `memory park`; `memory amend` (approver-gated, only for a type `memory.yaml` marks `amendable`, none here). | Until this repository's adoption rules the engine way of working (its row in `docs/owed-items.md`), runs are kept by hand in plans, a pending document is amended by a hand commit ("amended while pending"), and workflow files are edited by hand (rule 2's entry). | | |
| W-19 | No verb merges a composition into an existing `.wingfoil/` (F-007), nor moves elements to another type's machine (F-036): the adoption of the packs' composition and its migration are hand edits. | Compose with `npm run compose` from the packs' tags, write `.wingfoil/`'s YAML files from the composition plus the additions and overrides `composition.yaml` records, each with its decision, and check them with `npm run check:composition` after every commit; move the states with `npm run migrate:states` (a dry run, then `--apply` by the approver, task-115). | F-007, F-036 | |
