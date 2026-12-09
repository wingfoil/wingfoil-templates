---
id: plan-102-bug-ingest-the-minimatch-advisories-on-the-version-the-root-lockfile-s-override-forces
type: plan
title: "bug-ingest: the minimatch advisories on the version the root lockfile's override forces"
status: active
workflow: "bug-ingest"
phase: "capture"
tags: ["bug","tooling","dependencies"]
---

## Context

`main`'s CI on plan-100's last push (`f6816dfd`, run 48278797711, `success`) warned, in its audit of
the whole root tree (dl-035), of advisories through `eslint` and `typescript-eslint` down to
`minimatch`; read in plan-101's step 1. The warning is older: on every run of `main` since
46727714557 (`e052648d`, 2026-12-01), read by plan-097 as covered by the register's `minimatch` row,
which `repository-practice` rule 3 does not allow (only an open bug, or an approver's ruling
recorded in one); the bug comes a week past the rule's day (bug-018 › Observed). Rule 3 opens a bug
for such a warning; the approver asked on 2026-12-09 that it be opened through `bug-ingest`.
`bug-ingest` runs on the engine (`engine-practice` rule 1); this is its first run since the
adoption. `workflow start bug-ingest` leaves `workflow` and `phase` empty (its `--dry-run` read on
`bfd95a5a`, F-038), so this plan was added with `memory add` and those fields edited by hand (rule
1), as plan-100's. It runs beside plan-101 (`propose` current); plan-101's step-1 note ("new since
run 48261345536") is corrected there by a dated note (`repository-practice` rule 6).

**The inventory** (read on `bfd95a5a`, with npm 11.19.1 on Node.js 24.22.3):
- `npm audit` in the root: `minimatch` 11.0.3 under GHSA-cf2h-pxjq-68xw (high, `>=11.0.0 <=11.0.6`),
  GHSA-c859-jr93-m5j4 (moderate, `>=7.4.0 <=11.0.7`) and GHSA-hqmv-qgp3-jx75 (moderate, `>=11.0.3
  <=11.0.7`); `eslint`, `@eslint/config-array` and the `typescript-eslint` packages flagged through
  it; a fix available.
- `minimatch` 11.0.3 is the version `package.json`'s `overrides` forces on the whole tree (bug-009,
  task-071; the register's row: removed once `eslint`, `@eslint/config-array` and
  `typescript-eslint` accept 11, otherwise raised to a version every dependent's range accepts). The
  installed `eslint` 10.12.0, `@eslint/config-array` 0.23.5 and `typescript-eslint` 8.71.1 resolve
  to it.
- The fixed versions: 11.0.8 and later; 11.0.12 the latest. `eslint` 10.16.0 and
  `@eslint/config-array` 0.23.7 ask `^11.0.5`; `@typescript-eslint/typescript-estree` 8.75.0 asks
  `^11.0.1`.
- A development dependency only (the lint), so the severity is `minor` by rule 3's default, the CI
  staying green.
- bug-009 is `closed`; no open bug and no recorded ruling covers these advisories.

**No wave opens here** (dl-020): no tech-spec is built on.

## Proposed outline

1. **The run, on the engine:** this plan carries the `bug-ingest` run; the bug is added bound to it
   (`memory add --type bug --workflow <this plan's id> --step bug-ingest.capture`), its body
   committed, reviewed, and submitted (`draft → open`), completing `capture`; the approver's `memory
   approve` (`open → triaged`) completes `triage`, a reject closing the bug; this plan then closes
   by `memory submit` (W-21).
2. **The bug:** `minor`, a tooling bug (`pack` empty); Observed, Expected and Reproduction as the
   inventory; Expected: the root tree's audit no longer warns, `minimatch` at a fixed version,
   within every dependent's range (the dependents moved, the override removed or kept as an exact
   pin they accept, as the register's row foresees) or by an exact override past their ranges (the
   approver's ruling against that row), `npm run check:pins`, `npm audit signatures` and `npm run
   lint` passing. The fix is not chosen here.
3. **The fix:** a `tooling-change` plan of its own after the triage (one run per plan,
   `engine-practice` rule 2), with its tooling task, as bug-017's plan-092 and task-113; its first
   case of `engine-practice` rule 9's `tooling-change` row.
4. **The checks** (dl-017): the bug's and this plan's review before the bug's `submit`; the close
   review before this plan's `submit`.

## Steps

On `main`. Before every commit, `repository-practice` rules 2 and 5; after every commit under
`.wingfoil/`, `docs/memory/` or `docs/plans/`, `engine-practice` rule 9's reads. Files staged by
name.

1. **This plan:** its body committed, submitted (`draft → active`).
2. **`capture`:** the bug added bound to the run, its body committed, the bug and this plan reviewed
   and amended, the bug submitted (`draft → open`).
3. **`triage`:** the approver given the `memory approve` command (with `cd`, `--reason` and the full
   id) or `memory reject`.
4. **Close:** the close review; `memory submit` (this plan `active → done`, the run closed); the
   fix's `tooling-change` plan named.

## Handoff

- **claude (developer of `capture`):** steps 1, 2 and 4; never `memory approve` or `memory reject`.
  No pull request.
- **Reviewers (subagents):** the bug with this plan; the close. Each record: the verdict, the count
  per severity, what was applied, or not and why (`engine-practice` rule 5).
- **The approver:** triages the bug (`approve` or `reject`); pushes `main`.
- **Gates:** the triage (open).
- **Done when:** the bug is triaged or closed, this plan `done`, the fix's plan named.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-09: step 1 done: this plan's body (`478322df`), submitted (`4e82cdb9`). Step 2: bug-018
  added bound to the run (`7694295c`), its body (`1bbf0af8`).
- 2026-12-09: independent review (dl-017, `1bbf0af8`) of bug-018 with this plan, the CI's runs on
  `main` read back to 2026-11-28 and the audit re-run with npm 10.9 on Node.js 22: approve after
  amendments; no blocker, one major (the warning not new: on every run since 46727714557,
  2026-12-01, misread by plan-097 as covered by the register's row: bug-018's Observed, this
  Context, and a correction note on plan-101), one medium (Expected neutral between a fix within
  the dependents' ranges and an exact override past them, as this plan and the row), two minor
  (the reproduction's date and the CI's npm line; the severity's reason from the advisory too) and
  one nit (`npm run lint` passes, not "unchanged"). All applied in the commit that records this
  note, with the register's `minimatch` row extended (Source bug-018, trigger its fixing task).
  The major and the medium change a fact and a scope: a re-review follows (`engine-practice` rule
  6).
- 2026-12-09: re-review (`engine-practice` rule 6) of `b537d2f6`: approve after amendments; the
  major, the medium and the row fixed; one minor (two amendments the note above called applied
  were not, the severity's reason and the CI's npm line: applied now, the claim corrected here,
  `repository-practice` rule 6) and two nits ("a week past the rule's day"; plan-101's correction
  naming its cause, kept: the earlier read took the first job's annotations, a shard-2 job). All
  applied in the commit that records this note; no further re-review, wording and citations.
- 2026-12-09: step 2 done: bug-018 submitted `draft → open` (`de9df328`), completing `capture`. Step
  3: triaged by the approver (`eef3acfe`, `open → triaged`), completing `triage`; the run listed
  `complete` until this plan's close, as a `bug-ingest` run reads once triaged (no known-noise
  entry: it disappears at this plan's `done`). Step 4, close. Stage-close log: gates done, the
  triage (`eef3acfe`); none waiting; none open. Next: bug-018's fix, a `tooling-change` plan of its
  own with its tooling task (outline point 3), after plan-101's run, which holds the next slot
  (dl-059 E2), unless the approver orders it first.
- 2026-12-09: close review (dl-017, `41b18bb5`): approve after amendments; no blocker, no major,
  one medium (`workflow status` now lists bug-018 as ungated at `triaged`, its `planned` gate
  routed to the approver: an entry not on `engine-practice` rule 9's table and not transient, since
  it outlasts this plan, so a finding: recorded here and in the register's row on it, owned by the
  fix's `tooling-change` plan, which carries the gate, or the next retrospective; the stage-close
  log's "none waiting" reads: bug-018's `planned` gate waits, owned by the fix's plan), one minor
  (the reviews' fixing commits: the review applied in `b537d2f6`, the re-review in `33f2d434`) and
  one nit (this record). All applied in the commit that records this note; no re-review, no
  decision or scope changed.
