---
id: bug-020-npm-audit-fails-on-hono-before-4.13.26-ghsa-fchq-xxfc-3c5m-low-in-the-four-matrix-lockfiles-and-the-root-lockfile
type: bug
title: "npm audit fails on hono before 4.13.26 (GHSA-fchq-xxfc-3c5m, low) in the four matrix lockfiles and the root lockfile"
status: closed
severity: "major"        # critical | major | minor
pack: ""            # the pack element id, or empty for tooling
tags: ["tooling","ci","dependencies"]
---

## Observed

The CI's "Audit every matrix release's lockfile" step (`npm audit` in each `src/matrix/wingfoil-*/`)
fails since the advisory GHSA-fchq-xxfc-3c5m was published, on 2026-12-22 (18:47 UTC). First seen on
the branch of task-132 (plan-117), run 51340202783 on `3bae311f` (2026-12-23): `validate (22.12.0,
1)` and `validate (22.21.0, 1)` stop there, their later steps skipped; the shard-2 jobs, which run
no audit, pass. That branch changes no lockfile, so the next push of `main` would fail alike;
`main`'s last run, 50830766391 on `5a05c551` (2026-12-21, before the publication), is green. The
loop stops at its first failing folder, so the CI shows `wingfoil-0.2.2` only; the others were read
locally (Reproduction). In each, `npm audit` reports (abridged):

```text
hono  <4.13.26
Hono: AWS Lambda adapters put the `Host` header into the request URL without a check, leading to
path confusion behind an Application Load Balancer -
https://github.com/advisories/GHSA-fchq-xxfc-3c5m
fix available via `npm audit fix`
1 low severity vulnerability
```

`hono` is 4.13.18 in the lockfiles of WingFoil 0.2.2, 0.3.0 and 0.3.1 and in the root's, 4.13.16 in
0.3.2's. In the matrix it is a runtime dependency of the pinned `wingfoil`, through
`@modelcontextprotocol/sdk` (`^4.11.4`) and `@hono/node-server` (peer, `^4 || ^5.0.0-0`), the real
installs the matrix runs, which is why dl-035 keeps that gate blocking; in the root, a development
one: "Audit the root lockfile" (`npm audit --omit=dev`) passes and "Audit the whole root tree,
warning only" warns, as dl-035 A1 has it.

The severity proposed is `major`, not the advisory's low (dl-035 A2, severity from the advisory and
the path): the defect is in the AWS Lambda adapters, which neither this repository's `src/` nor, in
the root's installed tree (`wingfoil` 0.3.2), `wingfoil`, `@modelcontextprotocol/sdk` or
`@hono/node-server` refers to, but it turns every CI run red, skips shard 1's later steps and blocks
every merge until the fix, as bug-016 and bug-017 (for the approver's triage).

## Expected

`npm audit` exits 0 on every matrix release's lockfile and the whole root tree's audit no longer
warns on `hono`, with `hono` at a fixed version (4.13.26 or later) within its dependents' ranges, no
change to any `package.json`, the pinned `wingfoil` versions unchanged, `npm run check:pins` still
passing and `npm audit signatures` still verifying; the CI on the fix's merge is `success`. The
version is the fixing task's.

## Reproduction

On a clean checkout of `main` at `5a05c551` (or any later commit before the fix, now that the
advisory is published), with Node.js 22.21.0: `npm audit` exits 1 in `src/matrix/wingfoil-0.2.2`,
`-0.3.0`, `-0.3.1`, `-0.3.2` and in the root; `npm audit --omit=dev` in the root exits 0. On copies
of the five folders' `package.json` and `package-lock.json`, `npm audit fix --package-lock-only`
with npm 11.6.2 moves `hono` to 4.13.28 (published on 2026-12-22) and nothing else, three lines per
lockfile, and `npm audit` then exits 0 in each. npm 10.9.4 and 10.9.0, bundled with the CI's two
Node.js versions, also drop `"peer": true` flags, two per matrix lockfile and nine in the root's, a
metadata change only. The changed lockfiles change the CI's matrix cache key, so the next run
installs the releases afresh.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-23: captured under plan-118 (`bug-ingest`), as the approver asked on 2026-12-23, found by
  task-132's branch CI (plan-117).
- 2026-12-23: independent review (dl-017, `a7b8e1c4`, with plan-118): approve after amendments; no
  blocker, no major, one medium (the `"peer"` flags npm 10.9.x drops), one minor on this bug (the
  severity's reasoning on what `wingfoil` reaches) and two nits (the commit of the Reproduction, the
  cache key); all applied in the commit that records this note. No re-review: facts and wording, no
  change of scope or decision (`engine-practice` rule 6).
- 2026-12-23: triaged by the approver as `major` (`42b23ed4`); its fix to plan-119
  (`tooling-change`). `workflow status` lists this bug as ungated, its `planned` gate routed to the
  approver: covered by the register's row on that case (plan-118 › close).
- 2026-12-23: `triaged → planned` by the approver (`4a1a0cd6`), its fix in plan-119.
- 2026-12-23: fixed by task-133 (plan-119): `planned → in-progress` by the approver (`9850c137`),
  `in-progress → in-review` by claude's `submit` (`341f662f`), `in-review → resolved` by the
  approver (`6c3bd5b6`); the fix `9da6ca20`, merged at `06cc17f7`. Branch CI 51360062969 `success`;
  `main`'s CI on the merge, run 51363952356, `success`: `validate (22.12.0, 1)` 12 min 53 s,
  `validate (22.12.0, 2)` 19 min 43 s, `validate (22.21.0, 1)` 9 min 43 s, `validate (22.21.0, 2)`
  18 min 1 s, each under 22 minutes; the three audit steps `success` on both shard-1 jobs, no
  annotation on any job; Pages 51363952542 `success`. The Expected holds. `resolved → closed` is the
  approver's.
- 2026-12-23: `resolved → closed` by the approver (`e1b98b20`); `workflow status` lists this bug no
  more.
