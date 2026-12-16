---
id: bug-019-npm-audit-fails-on-semver-7.8.5-the-root-s-pinned-runtime-dependency-under-ghsa-rfgr-cjwv-66j6-moderate
type: bug
title: "npm audit fails on semver 7.8.5, the root's pinned runtime dependency, under GHSA-rfgr-cjwv-66j6 (moderate)"
status: closed
severity: "major"        # critical | major | minor
pack: ""            # the pack element id, or empty for tooling
tags: ["tooling","ci","dependencies"]
---

## Observed

`main`'s CI on `634595ea` (plan-108's close, pushed by the approver on 2026-12-16), run
49753511182: `failure`. Both shard-1 jobs, `validate (22.12.0, 1)` and `validate (22.21.0, 1)`,
fail at the step running `npm audit --omit=dev` (the audit of the root's runtime dependencies,
`.github/workflows/ci.yml`), the later steps of those jobs skipped; the shard-2 jobs and Pages
49753511134 pass; shard 2 runs no audit step (`if: matrix.shard == 1`). The step's output
(abridged):

```text
semver  7.0.0 - 7.8.5
Severity: moderate
node-semver has Regular Expression Denial of Service (ReDoS) in range parsing - https://github.com/advisories/GHSA-rfgr-cjwv-66j6
fix available via `npm audit fix --force`
Will install semver@7.8.6, which is outside the stated dependency range
node_modules/semver

1 moderate severity vulnerability
```

The advisory GHSA-rfgr-cjwv-66j6 was published on 2026-12-15 at 21:16 UTC; it marks `semver`
`<5.7.3`, `>=6.0.0 <6.3.2` and `>=7.0.0 <7.8.6` vulnerable, fixed in 5.7.3, 6.3.2 and 7.8.6.
The previous run of `main`, 49558428169 on `41bf91d9` (2026-12-15, before the publication),
passed the same step. "Outside the stated dependency range" is npm's reading of the root's exact
pin, `"semver": "7.8.5"` in `package.json`.

`semver` 7.8.5 is a runtime dependency of the root, pinned exactly, imported by `src/` to read and
compare versions and ranges (`src/publish.ts`, `src/requirements.ts`, `src/lines.ts`,
`src/range.ts`, `src/index-model.ts`, `src/catalog-edit.ts`, `src/pack-rules.ts`,
`src/tree-rules.ts`, `src/intake-detect.ts`, `src/intake-detect-cli.ts`,
`src/intake-prepare.ts`). Its one other dependent in the root lockfile,
`@typescript-eslint/typescript-estree` 8.75.0, asks `^7.7.3` and is deduplicated on the root's
copy. The matrix lockfiles under `src/matrix/wingfoil-*/` hold no `semver`: read locally,
since the CI skipped the "Audit every matrix release's lockfile" step after the failure.

The severity is `major`: a red CI on `main` and on every branch, shard 1's later steps (the whole
tree's and every matrix release's audits, shard 1's validations) skipped on every push until the
fix; `major` as bug-003's and bug-004's (`repository-practice` rule 3's precedent). The advisory
itself is moderate and in range parsing; the only ranges `src/` parses (`requirements.ts` ›
`satisfies`) are the packs' manifests' `requires`, `conflicts` and `tensions`; WingFoil's npm
metadata is read as versions only.

## Expected

`npm audit --omit=dev` exits 0 in the root, with `semver` at a fixed version (7.8.6 or later)
within every other dependent's range (7.8.6 satisfies `^7.7.3`): the root's exact pin moved and
the lockfile with it, `check:pins` keeping the pin exact (npm's `audit fix --force` would move the
pin). This departs from bug-003's and bug-004's fixes, which moved the lockfile within the ranges
with no change to `package.json`: here the root's own range is the exact pin. The
whole root tree's audit adds no warning on `semver`; `npm run check:pins` passes, `npm audit
signatures` verifies, the build and `npm test` pass, and `main`'s CI on the fix's merge is
`success`. The version and the pins are the fixing task's.

## Reproduction

On a clean checkout of `main` at `634595ea` (any commit since the advisory's publication), after
`npm ci`, with npm 10.9.4 on Node.js 22.21.0 (the CI's npm line): `npm audit --omit=dev` in the
root exits 1 with the output above; `npm ls semver` lists `semver@7.8.5` at the root and
`@typescript-eslint/typescript-estree`'s copy deduplicated on it.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-16: captured under plan-111 (`bug-ingest`), as the approver asked on 2026-12-16, found
  by plan-110's first step (`main`'s CI on plan-108's close).
- 2026-12-16: triaged by the approver (`315851c6`); its fix to a `tooling-change` plan of its own
  (plan-111 › close). Once triaged, `workflow status` lists this bug as ungated, its `planned`
  gate routed to the approver: covered by the register's row on that case until the fix's plan
  carries it (plan-111 › close).
- 2026-12-16: `triaged → planned` by the approver (`40c1c0df`), its fix in plan-112
  (`tooling-change`). The approver's ruling under `repository-practice` rule 3, given on
  2026-12-16 with plan-112's outline ("Fatto, procedi"): the fix moves the root's exact `semver`
  pin to 7.8.6, the lockfile with it, past bug-003's and bug-004's lockfile-only precedent.
- 2026-12-16: fixed by task-129 (plan-112): `in-progress → in-review` by claude's `submit`
  (`2ec6f4d3`), `in-review → resolved` by the approver (`9b1bcaf0`) with the task's approval; merged
  at `ba2ecfc6`, pushed by the approver. `main`'s CI on the merge: run 49822825715, `success`:
  `validate (22.21.0, 2)` 19 min 44 s, `validate (22.12.0, 2)` 16 min 8 s, `validate (22.12.0, 1)`
  11 min 54 s, `validate (22.21.0, 1)` 10 min 1 s, each under 22 minutes; on both shard-1 jobs the
  three audit steps `success`; no annotation on any job. The shards' step times, summed over both
  versions, shard 1 1272 s and shard 2 2101 s, 39.5% of the larger: past plan-107 ruling C's 20%, on
  the same tree whose branch run gave 15.6% (`ea820a30`, the merge's tree differs from `ea820a30`
  only by task-129's checks note (`5a70c63a`) and the submit and approvals' frontmatter); reported
  to the approver. The Expected holds: `npm audit --omit=dev` exit 0 on `main`. `resolved → closed`
  is the approver's.
- 2026-12-16: `resolved → closed` by the approver (`741a2de9`). Ruling C on `main`'s run
  49822825715: the shards 39.5% apart on attempt 1; one re-run, attempt 2 `success`, every job under
  22 minutes, shard 1 1183 s and shard 2 1522 s, 22.3% apart: a persisting miss, owed to the
  approver (plan-112 › Execution Notes). `engine-practice` rule 9's read at `closed`: `workflow
  status` lists bug-019 no more, the ungated elements back to the standing dl-007. The reads at
  `planned`, `in-progress`, `in-review` and `resolved` were not recorded.
