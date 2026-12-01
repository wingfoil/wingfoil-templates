---
id: bug-017-npm-audit-fails-on-cross-spawn-7.0.6-ghsa-ghv9-86vm-4v8m-critical-in-the-four-matrix-lockfiles-and-the-root-lockfile
type: bug
title: "npm audit fails on cross-spawn 7.0.6 (GHSA-ghv9-86vm-4v8m, critical) in the four matrix lockfiles and the root lockfile"
status: approved
severity: "major"        # critical | major | minor
pack: ""            # tooling
tags: ["tooling","ci","dependencies"]
---

## Observed

The CI's "Audit every matrix release's lockfile" step (`npm audit` in each `src/matrix/wingfoil-*/`)
fails on `main` since the advisory GHSA-ghv9-86vm-4v8m was published, on 2026-12-01 (02:58 UTC): it
first failed in CI run 46605455571 on `28bddaf6` (plan-091's `submit`), both shard-1 jobs
(`validate (22.12.0, 1)` and `validate (22.21.0, 1)`); the shard-2 jobs, which run no audit,
passed; the last green run is 46492320165 on `636a8a58` (2026-11-30). The step's loop stops at its
first failing folder, so the CI shows `wingfoil-0.2.2` only; the four matrix lockfiles and the
root's were found locally (Reproduction). In each, `npm audit` reports (abridged):

```
cross-spawn  7.0.0 - 7.0.6
Severity: critical
cross-spawn: Command injection on Windows when spawning batch files -
https://github.com/advisories/GHSA-ghv9-86vm-4v8m
fix available via `npm audit fix`
1 critical severity vulnerability
```

All five lockfiles hold `cross-spawn` 7.0.6. In the matrix lockfiles it is a runtime dependency of
the pinned `wingfoil` (through `@modelcontextprotocol/sdk`), the real installs the matrix runs,
which is why dl-035 keeps that gate blocking; in the root, a development one (through `eslint` and
through `wingfoil@0.2.2`'s sdk): "Audit the root lockfile" (`npm audit --omit=dev`) passes, and
"Audit the whole root tree, warning only" warns, as dl-035 A1 has it. No change can be merged with
a green CI until the matrix lockfiles are fixed, `main` included; task-112 (plan-091) waits for it.

The severity proposed is `major`, not `critical` (dl-035 A2, severity from the advisory and the
path): the advisory is critical, but its path is Windows-only (batch files spawned through
`cmd.exe`) and this repository's matrix installs run only on Linux CI; the defect blocks every
change's CI and is in nothing the tooling produces; as bug-016 (for the approver's triage).

## Expected

`npm audit` exits 0 on every matrix release's lockfile, the gate of the CI's matrix audit step
(`.github/workflows/ci.yml`, dl-035), and the whole root tree's audit no longer warns, with no
change to any `package.json` or direct dependency, the pinned `wingfoil` versions unchanged, `npm
run check:pins` still passing, and `npm audit signatures` still verifying.

## Reproduction

On a clean checkout of `main` at `28bddaf6` (any commit, once the advisory is in the registry):
`cd src/matrix/wingfoil-0.3.2 && npm audit` (exit 1; the same in `wingfoil-0.2.2`, `-0.3.0` and
`-0.3.1`); `npm audit` in the root (exit 1, the warning step's input; `npm audit --omit=dev` exit
0). On copies of the five folders' `package.json` and `package-lock.json`, `npm audit fix
--package-lock-only` moves `cross-spawn` from 7.0.6 to 7.1.2 and nothing else, three lines per
lockfile (with npm 11.6.2 on Node.js 22.21.0; npm 10.9.x and npm 11.19.1 also drop nine `"peer":
true` flags from the root lockfile, a metadata change only), and `npm audit` then exits 0 in each.
7.1.2 satisfies the ranges asking for it (`^7.0.5`, `^7.0.6`). The changed lockfiles change the CI's
matrix cache key, so the next run installs the releases afresh.

## Execution Notes

- 2026-12-01: captured under plan-092 (`tooling-change`), as the approver chose on 2026-12-01
  ("plan-092, bug-017"), found by task-112's body review (plan-091).
- 2026-12-01: independent review (dl-017, `a93560ec`, with plan-092): approve after amendments; no
  blocker, one major (npm 10.9.x drops the root's `"peer"` flags too), one minor (the severity's
  reasoning, dl-035 A2), one nit (dl-035 A1, not R1); all applied in the commit that records this
  note.
- 2026-12-01: fixed by task-113 (plan-092): `cross-spawn` 7.1.2 in the five lockfiles (`19acb230`,
  merged at `5336d433`); branch CI 46616141129 `success`; `main`'s CI 46619989992 `success`,
  `validate (22.12.0, 1)` 11 min 26 s, `(22.12.0, 2)` 5 min 37 s, `(22.21.0, 1)` 18 min 36 s,
  `(22.21.0, 2)` 5 min 28 s, none over 25 minutes; Pages 46619990059 `success`. The status stays
  `approved`, as bug-016's.
