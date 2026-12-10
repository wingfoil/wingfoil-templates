---
id: bug-018-npm-audit-warns-on-minimatch-11.0.3-forced-by-the-root-override-under-ghsa-cf2h-pxjq-68xw-high-and-two-moderate-advisories
type: bug
title: "npm audit warns on minimatch 11.0.3, forced by the root override, under GHSA-cf2h-pxjq-68xw (high) and two moderate advisories"
status: resolved
severity: "minor"        # critical | major | minor
pack: ""            # the pack element id, or empty for tooling
tags: ["tooling","ci","dependencies"]
---

## Observed

The CI's "Audit the whole root tree, warning only (dl-035)" step warns on `main` since the
advisories were published (2026-12-01, 18:00 … 18:07 UTC): first on run 46727714557 (`e052648d`,
plan-093's submit, 2026-12-01, 19:33 UTC; the cancelled run 46726208214 on `03da6760` already
carried it), on both shard-1 jobs of every run of `main` since, the conclusion `success`; run
46722194817 (`be049db3`) and those before have none. plan-097 read it on run 47143260467 as covered
by the register's `minimatch` row (plan-097 › Context), which `repository-practice` rule 3 does not
allow (only an open bug, or an approver's ruling recorded in one), so no bug was opened within the
day the rule asks; plan-101 found it on run 48278797711 (`f6816dfd`). Its annotation: "advisories in
the root tree: @eslint/config-array (high), @typescript-eslint/eslint-plugin (high),
@typescript-eslint/parser (high), @typescript-eslint/type-utils (high),
@typescript-eslint/typescript-estree (high), @typescript-eslint/utils (high), eslint (high),
minimatch (high), typescript-eslint (high); dl-035". Locally, `npm audit` in the root reports
(abridged):

```
minimatch  7.4.0 - 11.0.7
Severity: high
minimatch: Quadratic compile time for long wildcard patterns (regression in 11.0.0 `mergeRows`) - https://github.com/advisories/GHSA-cf2h-pxjq-68xw
minimatch: minimatch.escape() output matches more or less than the literal input - https://github.com/advisories/GHSA-c859-jr93-m5j4
minimatch: Global pattern cache retains large expansions, enabling memory exhaustion - https://github.com/advisories/GHSA-hqmv-qgp3-jx75
fix available via `npm audit fix --force`
Will install typescript-eslint@8.75.0, which is outside the stated dependency range
```

The tree holds one `minimatch`, 11.0.3, the version `package.json`'s `overrides` forces on every
dependent (bug-009, task-071; the register's row on the override): `eslint` 10.12.0 (`^10.2.5`),
`@eslint/config-array` 0.23.5 (`^10.2.4`) and `@typescript-eslint/typescript-estree` 8.71.1
(`^10.2.2`), each forced past its range. GHSA-cf2h-pxjq-68xw covers 11.0.0 … 11.0.6,
GHSA-c859-jr93-m5j4 7.4.0 … 11.0.7, GHSA-hqmv-qgp3-jx75 11.0.3 … 11.0.7; 11.0.8 and later are fixed
(11.0.12 the latest), and no 10.x is (10.2.6 the latest, inside GHSA-c859-jr93-m5j4's range). The
newer dependents ask 11: `eslint` 10.16.0 and `@eslint/config-array` 0.23.7 `^11.0.5`,
`@typescript-eslint/typescript-estree` 8.75.0 `^11.0.1`. `npm audit --omit=dev` exits 0: the lint's
development dependencies only; the high advisory is a quadratic compile time on long wildcard
patterns, and the only patterns `minimatch` compiles here are the repository's own lint
configuration, not untrusted input; so `minor` by `repository-practice` rule 3's default.

## Expected

The root tree's audit no longer warns, with `minimatch` at a fixed version (11.0.8 or later): either
within every dependent's range (`eslint`, `@eslint/config-array` and `typescript-eslint` moved to
versions asking `minimatch` 11, the override removed or kept as an exact pin they accept), as the
register's row foresees; or by an exact override past their ranges, which needs the approver's
ruling against that row. The choice and its pins are the fixing task's. `npm run check:pins` passes,
`npm audit signatures` verifies, `npm run lint` passes, and the matrix lockfiles' audit stays green
(they hold no `minimatch`).

## Reproduction

On a clean checkout of `main` at `f6816dfd` (any commit since 2026-12-01, the advisories'
publication), after `npm ci`, with npm 11.19.1 on Node.js 24.22.3: `npm audit` in the root (exit 1,
the warning step's input); `npm ls minimatch` (one `minimatch@11.0.3`, "overridden"); `npm audit
--omit=dev` (exit 0). The same exits with npm 10.9 on Node.js 22, the CI's npm line.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-09: captured under plan-102 (`bug-ingest`), as the approver asked on 2026-12-09, found by
  plan-101's step 1 (`main`'s CI on plan-100's last push).
- 2026-12-09: reviewed with plan-102 (its note): approve after amendments, all applied; the
  register's `minimatch` row now names this bug (Source and trigger).
- 2026-12-09: re-review (`engine-practice` rule 6) with plan-102 (its note): two amendments the
  first note called applied were not (the severity's reason from the advisory; the CI's npm line):
  applied now.
- 2026-12-09: triaged by the approver (`eef3acfe`); its fix to a `tooling-change` plan of its own
  (plan-102 › close).
- 2026-12-09: once triaged, `workflow status` lists this bug as ungated, its `planned` gate routed
  to the approver; a finding of `engine-practice` rule 9, in the register until the fix's plan
  carries it (plan-102 › close).
- 2026-12-10: resolved by the approver (`f05369a7`); the fix merged into `main` as `41b55c12`
  (task-121, plan-103). `main`'s CI after the approver's push: run 48496593249 on `41b55c12`
  `success`, `validate (22.12.0, 1)` 14 min 38 s, `(22.21.0, 1)` 11 min 9 s, `(22.12.0, 2)` 5 min 40
  s, `(22.21.0, 2)` 5 min 34 s, none over 25 minutes; "Audit the root lockfile", "Audit the whole
  root tree, warning only (dl-035)" and "Audit every matrix release's lockfile" `success` on both
  shard-1 jobs, no job carries any annotation, so no "advisories in the root tree" warning; "Texts,
  the lines and messages (dl-061) this push adds to main (dl-046)" `success`; Pages 48496593307
  `success`. `resolved → closed` is the approver's next, which also settles the register's row on
  this bug listed as ungated.
