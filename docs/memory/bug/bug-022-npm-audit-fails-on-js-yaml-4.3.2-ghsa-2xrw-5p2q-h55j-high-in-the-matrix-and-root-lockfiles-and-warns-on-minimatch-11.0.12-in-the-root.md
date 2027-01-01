---
id: bug-022-npm-audit-fails-on-js-yaml-4.3.2-ghsa-2xrw-5p2q-h55j-high-in-the-matrix-and-root-lockfiles-and-warns-on-minimatch-11.0.12-in-the-root
type: bug
title: "npm audit fails on js-yaml 4.3.2 (GHSA-2xrw-5p2q-h55j, high) in the matrix and root lockfiles, and warns on minimatch 11.0.12 in the root"
status: closed
severity: "major"        # critical | major | minor
pack: ""            # the pack element id, or empty for tooling
tags: ["tooling","ci","dependencies"]
---

## Observed

The CI's "Audit every matrix release's lockfile" step (`npm audit` in each `src/matrix/wingfoil-*/`)
fails since the advisory GHSA-2xrw-5p2q-h55j was published, on 2026-12-30 (21:02 UTC). First seen on
the branch of task-136 (plan-125), run 52941928981 on `3883b220` (2026-12-31): `validate (22.12.0,
1)` and `validate (22.21.0, 1)` stop there, their later steps skipped; the shard-2 jobs, which run
no audit, pass. That branch changes no lockfile, so the next push of `main` would fail alike;
`main`'s last run, 52530981542 on `b0bb986f` (2026-12-29, before the publication), is green. The
loop stops at its first failing folder, so the CI shows `wingfoil-0.2.2` only; the others were read
locally (Reproduction). In each, `npm audit` reports (abridged):

```text
js-yaml  4.0.0 - 4.3.2
Severity: high
js-yaml: Uncontrolled Resource Consumption - https://github.com/advisories/GHSA-2xrw-5p2q-h55j
fix available via `npm audit fix`
1 high severity vulnerability
```

`js-yaml` is 4.3.2 in the four matrix lockfiles and in the root's, asked by `wingfoil` alone
(`^4.3.2` in 0.3.2): in the matrix a runtime dependency, the real installs the matrix runs, which is
why dl-035 keeps that gate blocking; in the root a development one, so "Audit the root lockfile"
(`npm audit --omit=dev`) passes.

"Audit the whole root tree, warning only" warns, in the same run, on `js-yaml` and on two more
packages, development dependencies through `eslint` and `typescript-eslint` (dl-035 A1):

| Package | Version | Advisories, all moderate | Out of them from |
|---|---|---|---|
| `minimatch` | 11.0.12 | GHSA-p9q2-3w37-w9wr, GHSA-69rp-mmxg-f33g, GHSA-x3pc-7mcg-p4r2 | 11.0.25 |
| `@isaacs/nonrecursive-glob-match` | 1.1.0 | GHSA-69rp-mmxg-f33g | 1.1.11 |

They were published between 2026-12-30 00:40 and 2026-12-31 00:27 UTC, after `main`'s last run.
Alone they would be `minor`: a warning, on a tool that reads this repository's own files.

The severity proposed is `major` (dl-035 A2, severity from the advisory and the path). The `js-yaml`
advisory is high: a YAML document of about 1 MB, made for it, exhausts the memory of the process
that loads it. In this repository `js-yaml` is loaded by `wingfoil` alone, on the repository's own
files and on its fixtures, so the path is not an attacker's; but the defect turns every CI run red,
skips shard 1's later steps and blocks every merge until the fix, as bug-017 and bug-020 (for the
approver's triage).

A project that installs WingFoil now gets the fixed 4.3.3, within the range WingFoil asks; one with
a lockfile of its own keeps the version it holds until it moves it. No pack ships a lockfile.

## Expected

`npm audit` exits 0 on every matrix release's lockfile and on the whole root tree, with `js-yaml` at
4.3.3 or later within its dependent's range, `minimatch` and `@isaacs/nonrecursive-glob-match` past
their advisories, no change to any `package.json`, the pinned `wingfoil` versions unchanged, `npm
run check:pins` still passing and `npm audit signatures` still verifying; the CI on the fix's merge
is `success`. The versions are the fixing task's.

## Reproduction

On a clean checkout of `main` at `a8c5d416` (or any later commit before the fix), with Node.js
22.21.0 and npm 11.6.2: `npm audit` exits 1 in `src/matrix/wingfoil-0.2.2`, `-0.3.0`, `-0.3.1`,
`-0.3.2` and in the root; `npm audit --omit=dev` in the root exits 0. On copies of the five folders'
`package.json` and `package-lock.json`, `npm audit fix --package-lock-only --ignore-scripts` moves
`js-yaml` to 4.3.3 in each, and in the root also `minimatch` to 11.0.31, `brace-expansion` to 5.1.6
and `@isaacs/nonrecursive-glob-match` to 1.1.14; `npm audit` then exits 0 in each. The changed
lockfiles change the CI's matrix cache key, so the next run installs the releases afresh.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-31: captured under plan-126 (`bug-ingest`), as the approver asked on 2026-12-31, found by
  task-136's branch CI (plan-125).
- 2026-12-31: independent review (dl-017, `18ac1b0f`, with plan-126 and plan-127): approve, no
  finding.
- 2026-12-31: triaged by the approver as `major` (`10332aa0`), then `triaged → planned`
  (`314c0599`), its fix in plan-127 (`tooling-change`).
- 2027-01-01: fixed by task-137 (plan-127): `planned → in-progress` by the approver (`8042655d`),
  `in-progress → in-review` by claude's `submit` (`d3c0f564`), `in-review → resolved` by the
  approver (`5a747ea3`); the fix `0ee85047`, merged at `bff72b41`. Branch CI 52965290380 `success`;
  `main`'s CI on the merge, run 53117458850, `success`: `validate (22.12.0, 1)` 20 min 27 s,
  `validate (22.12.0, 2)` 11 min 32 s, `validate (22.21.0, 1)` 17 min 35 s, `validate (22.21.0, 2)`
  12 min 19 s, each under 22 minutes; the three audit steps `success` on both shard-1 jobs, no
  annotation on any job; Pages 53117458875 `success`. The Expected holds. `resolved → closed` is the
  approver's.
- 2027-01-01: `resolved → closed` by the approver (`a0c6eeaa`); `workflow status` lists this bug no
  more.
