---
id: plan-094-dl-actions-dl-055-dl-056-and-dl-057-this-repository-s-adoption-of-its-released-packs-applied
type: plan
title: "dl actions: dl-055, dl-056 and dl-057, this repository's adoption of its released packs applied"
status: draft
workflow: "decision-log-ingest"
phase: "rule"
tags: ["dl-actions","adoption","W10"]
---

## Context

The dl actions plan of dl-055, dl-056 and dl-057, approved by the approver on 2026-12-01
(`069b219c`, `762ace08`, `49be7474`) and named by plan-093's close; the register's row "dl-055,
dl-056 and dl-057's actions". It applies this repository's adoption of its released packs (W10):
dl-055 A10 (the composition check, the composition and the custom files, the state migration,
`AGENTS.md`, the rows), dl-056 E12 (`engine-practice` 1.0, the agent's email, the standing
approvals cited, the rows) and dl-057 N6 (`inbox-sync`, `wingfoil-release-intake` 9, the notes'
openings, the notes task, the rows). Hand-run, as plan-089: the last dl actions plan in this
shape, `base`'s `governance-evolution` taking the next governance change (dl-055 Q3). `main` at
`e052648d` (plan-093's `active → done`), pushed by the approver; its CI is read first by this plan.

**What the decision-logs fix** (their texts rule; this list is for orientation):
- the five packs (`base` 2.1.0, `software` 1.1.0, `methodology/kanban` 1.1.0, `governance/feedback`
  1.0.0, `governance/wingfoil-dogfood` 1.0.0) composed with `npm run compose` into an empty
  directory and copied into `.wingfoil/`; this repository's additions and overrides merged by
  hand (`pack`, `pack-release`, `pack-author` and `tech-lead`'s bindings, the six built-ins `init`
  wrote, the DNA's members, modules and stacks, `plan` without `waiting`, `bug`'s `severity`
  required; the packs' machines taken for `decision-log`, `bug` and `adr`); a check that the
  committed configuration equals the composition plus the recorded additions and overrides;
- the six shared workflows replaced by the packs'; `sw-life-cycle` renamed `templates-life-cycle`;
  the custom `doc-versioning`, `security-secrets`, `determinism`, `traceability` and `wingfoil-cli`
  removed, their repository-specific rules moved into `repository-practice`, rule 8 into
  `schema-notes`, the known behaviours into `docs/wingfoil-known-behaviours.md`;
- `engine-practice` 1.0 (dl-056 E1 … E5, E7's known-noise list, E8, E10, E11, and dl-055 A3's
  inventory name and periodic timing); `inbox-sync` (dl-057 N1, N3); `wingfoil-release-intake` 9;
- 54 decision-logs, 17 bugs and 4 ADRs moved to the packs' states by commits the approver authors
  from a script the agent writes (dl-055 A4);
- the notes' openings `plan-…` and `dl-…` (dl-057 N4) and the owed notes (N5).

**Facts read on `e052648d`:** the five packs compose with exit 0 and `workflow list` exits 0 on the
composed tree alone (plan-093 › Context); `.wingfoil/` holds 16 custom workflows, 9 custom and 6
built-in directives; `workflow list` on `main` gives 14 warnings (W-16). WingFoil 0.3.2 has no
`pack-install`, no verb that moves an element's state outside its machine, and no `workflow
transfer`; every commit carries the approver's git identity (dl-056 E11).

## Proposed outline (ruled by the approver before `submit`)

Each point with a recommendation.

1. **One plan, one branch.** Recommended: this plan on `main`; the work on
   `dl/dl-055-dl-057-actions` from `main` at the commit that submits this plan; each task on its own
   branch from this plan's, merged into it with `--no-ff` (a departure from `deliver`'s "into main",
   as task-106 under plan-089); at the close, on the approver's OK, one `--no-ff` merge into `main`,
   pushed by the approver, so `main` never holds a half-adopted configuration. *Alternative:* each
   task merged into `main` on its own, `main` half-adopted between merges.
2. **task-114, the composition check** (`tooling-delivery` 5, `pack: ""`, red first; dl-055 A2).
   Recommended: `npm run check:composition`, reading a committed record `composition.yaml` at the
   repository's root (the packs, their versions and parameters, this repository's additions and
   overrides, each with the decision that allows it), composing into a temporary directory and
   comparing: `built-in/` equal to the composition plus the recorded additions; the four YAML files
   equal to the composed keys plus the recorded additions and overrides; a difference named by file
   and key, exit 1. It runs in `npm test` on this repository's own record, so CI covers it with no
   new step. Its Design settles the record's format, how an override names a key, and its tests.
3. **task-115, the adoption applied** (`tooling-delivery` 5, `pack: ""`, after task-114's merge).
   Recommended: one task, its commits (a) … (f): (a) `composition.yaml` and the composition copied
   into `.wingfoil/`, the six shared workflows' custom files removed, `sw-life-cycle` renamed
   `templates-life-cycle`, the additions and overrides merged, `npm run check:composition` passing;
   (b) the directives: the five custom files removed, `repository-practice` 1.5 with the moved
   rules, `schema-notes`, `docs/wingfoil-known-behaviours.md` (*Checked against* `wingfoil@0.3.2`),
   the lint's, `tests/wingfoil-feedback.test.ts`'s and the inbox README's paths; (c)
   `engine-practice` 1.0 and `inbox-sync`, bound to every role; (d) the workflows this repository
   keeps: `wingfoil-release-intake` 9, SA-1 cited in `tooling-delivery` › `review` and SA-2 in
   `pack-release-cycle` › `approve-publication`, the comments naming `sw-life-cycle` and `pending →
   approved`; (e) the agent's email (`dna update`, dl-056 E6) and `AGENTS.md` with the composed
   region; (f) the migration script (point 4). `workflow list` exits 0 with only the warnings
   `engine-practice` lists, the full suite green. *Alternative:* one task per part, each merged
   into this plan's branch.
4. **The state migration** (dl-055 A4). Recommended: a script in task-115 (`npm run
   migrate:states`), dry run by default, `--apply` writing the files, with unit tests: the map
   (decision-log `approved → ready`, `pending → in-discussion`; ADR `approved → accepted`; bug by a
   list), an unknown state refused, nothing else in a file changed. The 17 bugs' target states
   listed in task-115's Design (`closed` for a bug its task fixed, citing the task; `triaged` or
   `planned` otherwise), ruled by the approver at its backlog gate. The approver runs `--apply` on
   task-115's branch and commits each type (three commits, the approver's identity); then the build
   review, the CI and the local list run on that head.
5. **task-116, the notes' openings** (`tooling-delivery` 5, `pack: ""`, red first; dl-057 N4).
   Recommended: `assertOpenings`, `feedback:note`'s `--from` (its pattern, message and usage) and
   the opening `src/feedback-inbox.ts` writes accept `plan-` and `dl-` ids, a test in
   `tests/feedback-note.test.ts`; independent of task-115, built after it (the WIP limits).
6. **task-117, the owed notes** (content-only, after task-116's merge; dl-057 N5). Recommended:
   F-053 (W-16) and F-054 (W-17) as the next free numbers, F-018's answer, F-042's line, each
   opening `New note (task-117)`; the ledger; its review.
7. **The register and the notes.** Recommended: each row closed by its answer in the commit that
   applies it, or at the close: G7, G11, the shared names, `tech-lead`'s holder, the plan ids,
   `pack-author`'s mapping, the tasks' `release`, the per-pack WIP rule, `kanban`'s open point 2,
   `pack-delivery`'s selection, "The engine way of working", G8, G9, the `COLLABORATION.md`
   differences, the owed notes, the actions row; the four G7 drift rows and the `pack-cycle` row
   re-triggered as the decision-logs say; notes on dl-017 (E8), dl-029 (T4, N1) and on dl-055 …
   dl-057 (applied, the commits).
8. **Checks** (dl-039). Recommended: for each task, its body and build reviewed independently,
   then once on its frozen commit the branch CI and the local list on Node.js 22.21.0; for this
   plan's branch, its review, then once on its frozen head the branch CI, the local list and the
   full suite on a clean worktree; after the merge, `workflow status` read as the engine's baseline;
   a job over 25 minutes goes to the approver.
9. **The pushes.** Recommended: every push of `main` the approver's: at `submit`, and once at the
   close with the merge, the tasks' `done` and this plan's `active → done`, its run read by the next
   plan; the agent pushes the branches.
10. **The next plan.** Recommended: dl-049's `rule`, then `vision` and `hand-off` under
    `pack-ingest`, the first engine run (dl-056 E3); `plan` without `waiting` checked against
    `workflow end` there (dl-055's re-review).

## Steps

On `main` for this plan's states; the work on its branch (point 1). Before every commit, the
privacy check (`repository-practice` rule 2) and `npm run check:texts`; after every commit under
`.wingfoil/`, `docs/memory/` or `docs/plans/`, `npm run -s wingfoil -- workflow list` and `npm run
lint` exit 0. Files staged by name.

1. **This plan:** an independent review (dl-017), amended, the outline ruled by the approver, then
   submitted (`draft → active`), `main` pushed by the approver.
2. **task-114** (point 2), through `tooling-delivery` 5 into this plan's branch.
3. **task-115** (points 3 and 4), its migration commits the approver's.
4. **task-116** (point 5), then **task-117** (point 6).
5. **The register and the notes** (point 7).
6. **Close:** the branch reviewed and checked (point 8), merged on the approver's OK; the tasks'
   `done`; `active → done`; the next plan named (point 10).

## Handoff

- **claude:** every step except the approvals, the migration's commits, the pushes of `main` and
  the merge OK; never `memory approve` or `memory reject`. No pull request.
- **Reviewers (subagents):** this plan; each task's body and build; the branch; the close. Each
  record: verdict, count per severity, what was applied, or not and why (dl-017 R3); a re-review
  when an amendment changes a decision, a rule, a scope, a workflow's behaviour or a check
  (dl-056 E8).
- **The approver:** rules the outline; each task's gates; the bugs' targets; runs the migration's
  `--apply` and its commits; the merge OK; pushes `main`.
- **Done when:** this repository's `.wingfoil/` is the composition of the five packs plus its
  recorded additions and overrides, checked by `npm run check:composition`; the elements on the
  packs' states; `engine-practice`, `inbox-sync` and `schema-notes` in place; the notes written;
  the register as ruled; the next plan named.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
