# Friction inventory — periodic, 2026-12-09

Phase `explore` of `retrospective-periodic` › `retrospective` (`base`'s v1), under plan-098. The
periodic retrospective (dl-006 R3) that closes W10, the first one since plan-061 and the first one
after this repository's adoption of its released packs (plan-094), run on WingFoil's engine.

- **Period:** 2026-11-04 (plan-061's close, `40e3f4f9`) → 2026-12-08 (plan-097's close and the asks
  of the runner sent, `60563756`).
- **Sources read:** plan-062 … plan-072, plan-075, plan-079 … plan-081 and plan-089 … plan-097,
  their tasks (task-076 … task-118), bug-011 … bug-017 and prel-009 … prel-012; dl-041 … dl-058 as
  written and ruled, and dl-035 … dl-040's actions as plan-062 applied them; spec-001 and spec-002's
  amendments in place in the period (§7), spec-003 cited with its cycle; the register
  (`docs/owed-items.md`) at both ends of the period; W-15 … W-22 and F-043 … F-056; the inbox's
  first sync (plan-091, dl-057) and WingFoil UI's adoption feedback (plan-064); the git log; the
  public CI runs of `main`; the measures of dl-056 E7 over the period (§1).
- **Cited, not mined again:** the cycles of `governance/feedback` (plan-073 … plan-078,
  "F-inventory", `2026-11-21-pack-governance-feedback-friction-inventory.md`) and
  `governance/wingfoil-dogfood` (plan-082 … plan-088, "D-inventory",
  `2026-11-25-pack-governance-wingfoil-dogfood-friction-inventory.md`).
- **Not sources:** dl-007 and plan-010, except as §10's point for the approver.
- **Method:** three read-only strands (plan-062 … plan-081 with their tasks, bugs and
  pack-releases; plan-089 … plan-097 with the decision-logs; the register, the feedback received
  and the CI runs), merged here, with the measures.
- **Legend:** `+` went well · `−` friction · `?` not confirmed in the sources · `WF` WingFoil-side
  (§9) · `GOV` candidate change of this repository's governance (§10) · `DEBT` an owed item (§11).

Each point cites its source as element id and section, a commit, or a CI run id. `GOV-n` numbers
are this inventory's; register rows are numbered as in §11, at `60563756`.

## 1. The measures (dl-056 E7)

`npm run -s measures -- --since 40e3f4f9 --until 60563756` (task-119, merged at `8468e9ed` after
the period): hours, median and 85th percentile (nearest rank); a visit counted by the commit that
leaves it, so a visit entered before the period counts whole. Selected rows, the gates and the long
states; the `draft` and `backlog` states, `pack` `proposed` (a gate, 0.2 h), the tech-spec's and
`plan` `done` are left out.

| Type | State | Count | Median | 85th percentile | Maximum |
|---|---|---|---|---|---|
| task | pending (gate) | 43 | 0.1 | 0.9 | 3.2 |
| task | in-progress | 43 | 1.0 | 2.5 | 11.9 |
| task | in-review (gate) | 43 | 0.5 | 5.2 | 13.6 |
| task | approved | 43 | 0.2 | 2.9 | 29.9 |
| bug | pending (gate) | 7 | 0.1 | 0.1 | 0.4 |
| pack-release | validating | 6 | 13.5 | 14.8 | 14.8 |
| pack-release | releasing (gate) | 6 | 4.1 | 6.7 | 6.7 |
| pack | accepted | 2 | 55.4 | 77.8 | 77.8 |
| plan | draft | 36 | 0.5 | 12.2 | 117.7 |
| plan | active | 38 | 6.8 | 36.9 | 815.8 |
| decision-log | pending (gate) | 19 | 13.1 | 815.7 | 815.8 |
| decision-log | in-discussion (gate) | 2 | 123.3 | 246.4 | 246.4 |

- `+` **The flow's gates are short:** a task's `pending` 0.1 h and `in-review` 0.5 h at the median,
  5.2 h at the 85th percentile; a bug's `pending` at most 0.4 h. The Kanban SLE: 43 tasks done in
  the period, 43 within 10 days (100 %).
- `−` **The long waits are the approver's queue of decisions, not the flow:** the decision-log
  `pending` maximum is dl-011 … dl-013, pending from 2026-10-09 (`0e157669`) to 2026-11-12
  (`d46da723`), counted whole; plan-020 `active` 815.8 h with them; dl-049 `in-discussion` 246.4 h
  (`1645370a` → `b8b3e7c8`), held by the approver's order until after the intake (plan-096 ›
  Context); plan-097's outline in `draft` 117.7 h (`6a8432dd` → `e9ec7944`).
- `DEBT` **Held at the end of the period:** dl-007, 1511.7 h since its submit `e7b2de3f`
  (2026-10-06), its `pending` relabelled `in-discussion` by `4b8cdf14` (task-115) (§10, point for
  the approver).
- `?` A task's `approved` reaches 29.9 h (task-111) and 22.3 h (task-114): the wait for the merge's
  OK and `main`'s push, which no gate measures.

## 2. Reviews, red-first and the checks of a tooling task

- `+` **Every element of the period was reviewed (dl-017):** plans' bodies and closes, tasks' body,
  re-review and build, pack-releases at `prepare`, `validate` and Publication (plan-062 … plan-097 ›
  notes; prel-009 … prel-012 › notes); the engine runs' reviews reproduced the tries on throwaway
  branches, plan-097's close review included (plan-097 › note 2026-12-08, close review). Late once:
  plan-079's import, its review owed 2026-11-20, done 2026-11-23 (plan-079 › notes).
- `+` **Body reviews caught what builds would have paid for:** 13 of 21 tasks of plan-062 …
  plan-081 record a blocking body finding (task-076, task-078 … task-081, task-083 … task-090 ›
  notes); plan-064's review asked for changes (a pack check impossible without `bindings.yaml`);
  plan-094's close review found task-115's D1 … D5 missing from the plan and task-116, task-117 run
  on `tooling-delivery` 6, not the outline's 5 (plan-094 › notes 2026-12-03). `−` plan-070 took a
  review, two re-reviews and a final check, each blocking (plan-070 › notes 2026-11-12).
- `+` **Red-first with counts, then a tester of its own:** task-089 18 of 66 failing; task-102 35 of
  35, then 4 of 44 for its amendments, reproduced with mutants by the re-review (task-089,
  task-102 › notes); the `tester` role (dl-058, plan-095) first used on task-119's red commit
  (`27cfc603`, `Role: tester`).
- `+` **dl-039's checks replaced the clean clones** from plan-062 on: a frozen head, the branch CI
  with every job's duration, the local list, documentation-only commits after them without a rerun
  (plan-062 › notes 2026-11-05; plan-063, plan-064, plan-067, plan-069, plan-071, plan-081).
- `−` **A machine restart lost scratch evidence twice:** task-089's list digest and a first local
  run (task-089 › notes 2026-11-11), and task-105's (D-inventory) (GOV-5).

## 3. The adoption and the engine

- `+` **The adoption landed whole, in one merge, guarded by `check:composition`:** task-114 …
  task-117 merged into plan-094's branch first, then `366226ff` into `main` (2026-12-03), so `main`
  never held a half-adopted configuration; on the frozen `657e15fd`, `check:composition` exit 0,
  `npm test` 1634 of 1634, branch CI 47067574566 `success` (plan-094 › notes 2026-12-03).
  `workflow list` went from 14 warnings to 11, all on `engine-practice`'s known-noise table.
- `+` **The first engine runs ended as their plans said:** plan-095's `governance-evolution`
  (dl-058 approved `ab5285a8`, task-118 merged `3c913ecc`); plan-096's `pack-ingest` (six
  commands, six exit 0: `workflow adopt` `d6623a50`, the approver's approve `b8b3e7c8` and finalize
  `80d9207a`, claude's finalize `1a324624`).
- `+` **dl-035 … dl-040 were applied in one day** (plan-062, merged `3cfc7fa4` on 2026-11-05, CI
  42055196047 `success`); dl-042 … dl-058 each record their application, dl-041's G1 later part and
  G3 waiting in rows 6 and 7 for their triggers.
- `−` **The engine's gaps were met only by trying:** the pin bump found that a main bound to the
  element its own run creates cannot be started (W-17, F-054; task-112), so `pack-release` and
  `pack-cycle` › `first-release` run `pack-release-cycle` by hand; plan-095's re-review found
  `apply` complete at once and `workflow end` refused (W-20, W-21, F-055); plan-096's review found
  `finalize --step` refused and `vision`'s skip impossible on 0.3.2; plan-097's try found an
  `iterate_over` include that cannot take a new element (W-22, F-056), which suspended a ruled
  adoption (plan-097 › rulings, note 2026-12-08). `+` The suspension was clean: `propose` not run,
  no decision-log, the row re-triggered (plan-097 › close, `50db0b94`).
- `−` **`explore` reads complete at once** (rule 10 accepts it): the engine records nothing as the
  inventory, the real wait being `additional-points` (plan-098 › Context). It is the weak evidence
  `scrum`'s open point 2 and `kanban`'s point 4 name (row 20).

## 4. Known noise and `workflow status`

- `−` **The known-noise list is kept by hand:** four commits in two days (`9b069870`, task-118,
  `7e5ad7cd`, `938dd325`, the last one with no version bump); rule 9 lets an entry be removed when
  it disappears, but has no way to add a transient one (plan-099 › notes 2026-12-08) (GOV-1).
- `−` **A hand-run `tooling-change` plan is an open run:** from its `add` (`aea23bd5`) plan-099 was
  listed with `deliver` current and 93 eligible iterations, every past tooling task's
  `tooling-delivery.plan` on the frontier (W-22, F-056); not on the list, read as noise until its
  close, gone at its `done` (`0c404312`). Every later hand-run `tooling-change` plan will do the
  same until WingFoil answers F-056 (GOV-1).
- `−` **Rule 9's "to be scripted" is stale:** the measures are `npm run measures` (task-119,
  plan-099) and their row is closed (`c9ae4476`), yet `engine-practice` 1.2 rule 9 still says "to be
  scripted" (GOV-1). The outline's `GOV` candidate "the measures of dl-056 E7" is so settled by
  task-119 and dropped as a candidate (plan-098 point 4).
- `?` **SA-2 was never exercised:** no pack-release after the adoption (plan-090's round came
  before it).

## 5. CI and G12

`main`, workflow CI, the runs whose head is a commit of `40e3f4f9..60563756` (`gh run list`, by head
sha against `git rev-list`): 157 runs, all on push; 143 `success`, 6 `failure`, 8 `cancelled`.

- `−` **`main` red twice from advisories published overnight**, each failing only the step "Audit
  every matrix release's lockfile": 43390069004 on `c7ea0e33` (bug-016, green again at `c2f455c8`
  after about 7 h 46 min, plan-072) and five runs from 46605455571 on `28bddaf6` to `12136b9c`
  (bug-017, green at `5336d433` after about 1 h 30 min, plan-092). `+` Each fixed the same day
  through `bug-ingest` and a `tooling-change` plan; dl-035 A1's warning step fired as designed
  (root warns, matrix blocks; bug-017 › Observed).
- `−` **plan-066's wave spent G12's margin:** `main`'s jobs at 22 … 24 min (42579992333), task-087's
  first branch run 25 min 34 s (42601353833), task-088's 3 s under (42629824600) (plan-066,
  plan-067 › notes). `+` plan-068 sharded the jobs: its merge run 43185136126 at most 10 min 8 s;
  the median run went from 20.7 min to 12.6 min.
- `−`/`DEBT` **Shard 1 grows back:** 10 min 8 s (43185136126) → 15 min 21 s (45350160381, the Texts
  step added) → 18 min 36 s (46619989992) → 20 min 16 s (48080236497, `60563756`); about 4 min of
  margin under the 25 minutes of dl-039 R3, the job's timeout 30 (`ci.yml`). The other shards stay
  near 13 min or less. No row watches it since plan-068 closed the margin's row (GOV-3).
- `−` **`main`'s CI is read only by the next plan (dl-038 C3), and a run can be lost to a push:**
  plan-070's red close run found by plan-071 the next morning; 47080181361 (`25728995`, plan-095)
  and 48079752653 (`f165a8a8`, plan-097) cancelled by the next push, read on its successor
  (plan-095 › notes; plan-098 › notes). Observed, no change proposed: the successor's run covers
  the cancelled commit.
- `?` Run 43095345992 (`6e559f81`) started no job and stayed queued until 2026-11-15; the merge run
  stood for it (plan-068 › notes).

## 6. `check:texts` and the records

- `−` **`repository-practice` rule 5's staged `check:texts` was not run before a commit at least
  twelve times** after rule 5 came into force (`25b1af51`, 2026-11-23), each fixed by a rewrap
  within seconds or minutes: `f43d568b` (task-107), `edb8a182` (task-109), `542b9c55` (task-110),
  `346268a0` (prel-010), `b1570f22` (plan-091), `fe74d450` and `622f8178` (task-113, plan-092, four
  lines up to 156 characters), `e8123cdd` (task-112), `4ee940de` and `d2c5f659` (task-118),
  `95a74227` (plan-096), `a371b358` (plan-097, a rewrap that had touched a frontmatter, `c9e52832`);
  plan-097's Steps even prescribe the `--base` run "before every commit" (plan-097 › Steps) (GOV-2).
- `−` **A decision-log number taken twice:** dl-043 added on `main` at `8d8c0d2f` (2026-11-23)
  while the retrospective's dl-043 (`a1429a8d`) sat on its branch; renumbered (`985df12f`,
  `c6515e82`), the rewrite refused by `main`'s rules (plan-079, plan-080 › notes). `?` Why
  `memory add` missed it: W-14 says every ref is read; the branch's state at that moment is not on
  record. The plans since name future numbers by purpose (`repository-practice` rule 4).
- `−` **Fixed bugs stayed `approved`** (bug-016, bug-017 › notes) until `ee608a76` set 17 bugs to
  `closed` (task-115 criterion 2, dl-055 Q4). `?` Since the adoption `software`'s `bug` has
  `closed`; no bug was fixed after it, so who closes one at its fix is not yet observed.
- `−` **dl-036 R2 slipped once:** plan-063's ruling rows added with row 7, not with `59b2166`
  (plan-063 › notes).

## 7. Pack releases, tech-specs and bugs

- `+` **Two packs cycled, published and retrospected:** `governance/feedback` 1.0.0 (prel-007,
  plan-077) and `governance/wingfoil-dogfood` 1.0.0 (prel-008, plan-087), each with its own
  retrospective (plan-078, dl-043; plan-088, dl-052); their points are in the F- and D-inventories.
- `+` **The release round under `check:release`:** one head `7e244ce4` for prel-009 … prel-012,
  `check:release` passed the first time on both Node.js legs, digest and range compared at
  `publish`, all `released` on 2026-11-30 (`5fd1cbf5` … `38a3fb08`, CI 46453778316) (prel-009 …
  prel-012 › notes; plan-089, plan-090).
- `+` **spec-001 and spec-002 amended in place as their rules ask:** dl-024 and dl-025's amendments
  on 2026-11-05 (`6df2e954` … `72f0e5cf`), spec-001 §12 with dl-042 I2 (`e6ecdd4c`, task-079),
  plan-066's wave close listing the errata and rulings per tech-spec (`5e8cfae9`, dl-020) and
  plan-067 folding them back (`571e5f46`, `4e0118a3`, its review's nits after), spec-001 §15 and §18
  (`648436b4`, task-090), spec-001 from spec-003 §10.1 (`170413c5`, plan-074). Read, no friction
  found beyond plan-066's wave, whose cost is §5's.
- `+` **plan-064 reproduced every point of WingFoil UI's feedback on 0.3.2** in
  `pack-compatibility`'s form (dl-037 E2): bug-011 … bug-015 triaged and F-043 … F-046 written the
  same day (plan-064 › notes 2026-11-05). `−` Their fixes waited for the packs' next minors:
  merged 2026-11-27/28 (`0be6a781`, `f5172ad0`, `765f408e`), published 2026-11-30, the notice sent
  on 2026-11-30 on the approver's approval of its text.
- `DEBT` **No private projects' check at any of the four releases** (prel-009 › Validation; row
  30).

## 8. The feedback received

- `+` **The first inbox sync ran as ruled** (plan-091 point 6, 2026-12-01): of F-001 … F-042, 18
  captured, 5 resolved, 4 declined (F-003, F-008, F-023, F-025), 1 needs-info (F-018), the others
  open, 13 of them with a WingFoil element named. It produced dl-057 (`49be7474`), applied by
  plan-094 (`inbox-sync` 1.0, `9b069870`; F-053, F-054 by task-117, `62b2a3ff`).
- `−` **Some answers were not in WingFoil's table:** F-003 and F-008 declined with no element,
  F-033's bug-442 not citing it, F-042 restated but unrecorded; they had to be read beyond
  `COLLABORATION.md` (the inbox README › Last sync).
- `DEBT` **dl-057 N2** (`duplicate` set by this repository) waits for
  `governance/wingfoil-dogfood`'s next release (row 29). No sync since 2026-12-01; F-043 … F-056
  all open, F-053 … F-056 written after the sync, nothing back on them in the period; F-056 blocks
  row 15.

## 9. WingFoil-side points

Read against 0.3.2.

- **F-053 … F-056:** in the inbox, unchanged; F-056 (an `iterate_over` include cannot take a new
  element) also explains §4's 93 iterations of a hand-run `tooling-change` plan: no new note.
- **dl-043 taken twice** (§6): `?`, not reproduced; W-14 says `memory add` reads every ref, and
  the branch's state at the time is not on record. No note proposed unless a reproduction on 0.3.2
  shows a ref unread.
- **No other note proposed:** every engine friction of the period is in F-053 … F-056 or W-15 …
  W-22; the approver's identity on every commit is dl-056 E11's. `WF` candidates: none.

## 10. Candidate changes of governance

The test: a decision-log only if neither the adoption (done) nor the pin (0.3.2) fixes it. Each
kept one is a `governance-evolution` run of its own plan after this one (plan-098 point 6).

- **GOV-1 — `engine-practice` rule 9 restated** (§4): the measures named as `npm run measures`
  (task-119); a transient known-noise entry allowed, added by the plan it concerns and removed at
  its close (plan-094's row the precedent), with the hand-run `tooling-change` plan's open run as
  its first case (W-22, F-056). Neither the adoption nor the pin fixes it.
- **GOV-2 — The staged `check:texts` before each commit, enforced** (§6): a pre-commit hook kept in
  the repository (the staged `check:texts`, a privacy grep for local paths), installed by a
  documented command, and plans' Steps citing rule 5 rather than restating it. At least twelve
  fix-ups in the period (§6); neither fixes it. A tooling task under the decision-log.
- **GOV-3 — Shard 1's duration watched on `main`** (§5): a threshold (for example 20 min, crossed on
  `60563756`) that opens a tooling task rebalancing the shards; today G12 is read per task branch
  only (dl-039 R3). Possibly a register row and a tooling task rather than a rule: for the
  approver.
- **GOV-4 — Who closes a fixed bug** (§6): `bug-ingest` or the fixing task's close moves the bug to
  `software`'s `closed`. Not yet observed after the adoption: recommended observed, no change, until
  the first bug fixed on the engine.
- **GOV-5 — Check evidence copied into the element before its review** (§2): not left in a scratch
  folder a restart clears. Small: possibly a sentence in `repository-practice` with GOV-2 rather
  than a decision-log of its own.
- **Point for the approver — dl-007 and plan-010** (plan-098 point 6): held since 2026-10-06; rule,
  close, or keep with the trigger of row 21 (WingFoil supports templates and WingFoil2-Benchmark
  can test them); plan-097's Q8 (a), plan-010 closed, lapsed with the suspension. Row 21's
  "dl-007 stays `pending`" is stale: dl-007 is `in-discussion` since `4b8cdf14` (task-115).
- Observed, no change proposed: the waits in the approver's queue (§1); `main`'s run lost to a push
  (§5); dl-036 R2's slip (§6).

## 11. The register

`docs/owed-items.md` at `60563756`: 32 open rows. In the period 62 rows were added and 73 closed
(41 added and closed within it); 11 rows are older than the period. Proposals: **keep** (trigger
unchanged), **assign** (owner or trigger changed), **drop** (to Closed). Rows in the register's
order.

| # | Item | Owner | Trigger | Proposal | Reason |
|---|---|---|---|---|---|
| 1 | `minimatch` override removed or raised | approver | next `eslint`/`typescript-eslint` update | keep | no update in the period |
| 2 | `mcp` kind's tooling | approver | WingFoil's CHANGELOG names it | keep | no such release; F-035 open |
| 3 | dl-025 D4's two halves in stage charters | approver | `stage/*` charters (W12) | keep | W12 not started |
| 4 | `pack-cycle` v6/v7 checked on the engine | W10 | `workflow transfer` and the include fixed | assign → approver | W10 closes; F-049, F-056 open |
| 5 | Built-in directive ids vs `wingfoil-builtins.ts` | approver | next tooling task on `src/matrix.ts` | keep | not touched in the period |
| 6 | dl-041 G1's later part, `software` 2.0.0 | approver | WingFoil binds a gate's approval to its phase | keep | F-044 open |
| 7 | dl-041 G3 in `pack-semver` | approver | first release moving a `requires` range | keep | prel-009 … prel-012 moved none |
| 8 | `governance/feedback`'s charter text drift | W10 | the pack's next cycle | assign → approver, merged with 10, 17, 19 | W10 closes; no cycle planned, one row for the four drifts |
| 9 | The placement scanner's continuation lines | claude | next tooling task on the scanner | keep | trigger unmet |
| 10 | `governance/wingfoil-dogfood`'s charter text drift | W10 | the pack's next cycle | merged into 8 | as 8 |
| 11 | `pack-ingest` v1 read against its run | approver | next change of `pack-ingest` | keep | unchanged since plan-096 |
| 12 | The measures of dl-056 E7 | claude | this retrospective | drop (settled) | task-119, `8468e9ed`; already Closed (`c9ae4476`) |
| 13 | `intake.yml` detects a new `retro-*` record | claude | WingFoil's next minor | keep | no 0.4 yet |
| 14 | `tester` in `software`'s catalogue | approver | `software`'s next minor | keep | no minor since dl-058 |
| 15 | The runner's adoption (suspended) | claude | F-056 fixed and a runner tag | keep | F-056 open |
| 16 | Q1 (b)'s asks of the runner's maintainers | approver | the runner's 1.2.15 tag | drop (settled) | after the period: answered in part on 2026-12-08 (`7b1ca3b4`), then 1.2.16 tagged on 2026-12-09, including 1.2.15, all four asks in, no project name left in the common files; row 15 waits only on F-056 |
| 17 | `software`'s charter text drift | W10 | the pack's next cycle | merged into 8 | as 8 |
| 18 | `kanban`'s open point 3 (parallel release lines) | approver | a `release` template with `id`, or an adopter | keep | trigger unmet |
| 19 | `kanban`'s charter text drift | W10 | the pack's next cycle | merged into 8 | as 8 |
| 20 | `scrum`'s open point 2 / `kanban`'s point 4: `explore`'s weak evidence | approver | this retrospective | assign: `base`'s next minor | confirmed on the engine (§3): `explore` completes at once; `retrospective` is `base`'s |
| 21 | dl-007's ruling deferred (plan-010 `active`) | approver | WingFoil templates and the Benchmark | for the approver (§10) | "stays `pending`" stale |
| 22 | `pack-semver` for fixes and changed defaults | approver | next fixes-only or default-changing release | keep | prel-009 … prel-012 were minors |
| 23 | `check:runs`' full scrum and kanban scenarios | approver | next tooling task on `runs.ts` | keep | part settled by task-095 |
| 24 | W10: presets, dogfood, adoption, pin, sync | W10 | W10 | drop (settled) | W10 closes with this plan (plan-098 point 8) |
| 25 | Weekly reading of `intake.yml`'s runs | approver | every week | keep | standing duty |
| 26 | The reply's later part (first automated intake) | claude | first intake from `intake.yml` | keep | none in the period |
| 27 | The stage swap check with several stricter packs | approver | first `stage/*` charter | keep | W12 |
| 28 | A bridge `with` a common required pack | approver | first `stage/*` charter | keep | W12 |
| 29 | Governance packs' `Precedence:` lines and dl-057 | approver | each governance pack's next release | keep | no release since |
| 30 | The private projects' check scripted | approver | next release needing one | keep | prel-009 … prel-012 without it |
| 31 | `markdown-lines.ts`'s nested-list fence | approver | next change of the file, or this retrospective | assign: next change of the file | untouched; no such fence in the repository |
| 32 | `governance/feedback`'s README `reported_by` | approver | the pack's next release | keep | no release |

Due here: rows 12, 20, 31 (the retrospective's trigger), row 24 (W10's close), the W10 rows 4, 8,
10, 17, 19, and row 16, whose trigger was met after the period. New
rows proposed: GOV-3's rebalancing of shard 1 if the approver makes it a row (owner claude,
trigger: the next tooling task touching `ci.yml`, or shard 1 over 22 min). None kept by default.

## 12. What went well, in short (dl-006 R5)

The adoption landed whole and guarded; the first engine runs ended as their plans said, and the
one that could not was suspended cleanly; two packs were cycled, published and retrospected, and
four released in one round under `check:release`; every element was reviewed and the reviews
found what the builders missed; `main`'s two red runs were fixed the same day; every task finished
inside the SLE, the flow's gates in hours.

## 13. For the approver at `additional-points`

- GOV-1, GOV-2 with GOV-5, GOV-3: which become decision-logs (each its own `governance-evolution`
  plan), and in which order before W17's charter (plan-098 point 9); GOV-4 observed.
- dl-007 and plan-010: rule, close or keep (§10), and row 21's wording.
- Rows 4, 8 (with 10, 17, 19 merged), 16, 20, 24, 31 as §11 proposes; every other row kept.
- No `WF` note proposed.

## 14. The approver's points (`additional-points`, 2026-12-09)

The approver ruled the checkpoint "come raccomandi" (as recommended), as §13 proposes, and added
no point:
- **P1 —** GOV-1 becomes a decision-log, the first `governance-evolution` plan after this one;
  GOV-2 and GOV-5 become one decision-log, the second; GOV-3 becomes a register row and a tooling
  task rebalancing the shards (owner claude), not a decision-log; GOV-4 is observed, no change.
- **P2 —** dl-007 and plan-010 kept with row 21's trigger, its "stays `pending`" corrected to
  `in-discussion`.
- **P3 —** The register as §11 proposes: row 4 assigned to the approver; rows 8, 10, 17 and 19
  merged into one row owned by the approver; rows 12, 16 and 24 dropped (settled); row 20 assigned
  to `base`'s next minor; row 31 assigned to the next change of `src/markdown-lines.ts`; every
  other row kept.
- **P4 —** No WingFoil-side note: F-053 … F-056 stay in the inbox for the next sync.
- **P5 —** The next plans in order: GOV-1's, GOV-2's, then W17's charter for
  `pack-governance-pull-request-merge`.
