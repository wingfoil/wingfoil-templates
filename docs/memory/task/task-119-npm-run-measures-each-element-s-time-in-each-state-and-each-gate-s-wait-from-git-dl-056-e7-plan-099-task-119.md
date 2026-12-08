---
id: task-119-npm-run-measures-each-element-s-time-in-each-state-and-each-gate-s-wait-from-git-dl-056-e7-plan-099-task-119
type: task
title: "npm run measures: each element's time in each state and each gate's wait, from git (dl-056 E7, plan-099 task-119)"
status: approved
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: ""            # tooling task (tooling-delivery v7), plan-099 task-119
depends_on: []
tags: ["tooling","measures","retrospective"]
---

## Context

plan-099's only task (its outline ruled "come raccomandi" (as recommended) on 2026-12-08,
`c79d3070`): the measures of dl-056 E7 (Q7 (1)), each element's time in each state and each gate's
wait, scripted from git for the periodic retrospective after the adoption, the register's row (owner
claude, dl-056 E7, E12). plan-098, that retrospective, reads its output in `explore` over its period
(`40e3f4f9..60563756`), so this task merges into `main` before plan-098's `additional-points`
checkpoint (plan-098 point 4 (c)).

What exists (`main` at plan-099's `submit`, `eaa7e95c`):
- every element is a Markdown file whose frontmatter `status:` each transition commit changes; the
  types, their paths (`path`) and their gated states (`gates:`, or `defaults` for a type with no
  states of its own, as decision-logs, bugs and ADRs had before the adoption) are in
  `.wingfoil/memory.yaml`, whose content changed at the adoption (task-115);
- task-115's state migration relabelled statuses in three commits (`4b8cdf14`, `8ca6fc86`,
  `ee608a76`); plan-073's `61bc7836` reverted a close; `c9e52832` broke plan-097's frontmatter,
  `a371b358` restored it; dl-043 and dl-044 were deleted (`985df12f`, `c6515e82`) and their numbers
  re-added; a task's `in-progress`, `in-review` and `approved` live on its branch, merged `--no-ff`;
- `src/git.ts` (`runGit`, `readBlobs`, `resolveCommit`) runs git without the caller's environment
  (task-045); `tests/support/git-repo.ts` builds throwaway repositories, without commit times;
- the other CLIs mostly exit 3 for a bad argument and 2 for a git or I/O error (`digest-cli.ts`,
  `migrate-states.ts`, `check-composition.ts`, `check-packs-cli.ts`, `site.ts`; `check-texts.ts`
  2 for both), not the reverse the ruled outline names (point 1, "as the other CLIs"): criterion 4
  follows the common convention, a deviation for the approver at the backlog gate (dl-019).

## Acceptance

`npm run build` precedes the commands. The branch is `task/task-119-measures` from `main`, in a
worktree. Times are UTC committer times; a duration is the difference of two commits' times, in
integer seconds.

1. **Red first** (dl-018, dl-058 T3, T4): the tester, a separate agent given this task, its Design
   and the paths, writes `tests/measures.test.ts` (and a helper under `tests/support/` setting
   `GIT_AUTHOR_DATE` and `GIT_COMMITTER_DATE`) before the code, against the stubs the Design
   commits; each red commit's subject `test(measures): … red (task-119)` with a `Role: tester`
   trailer; `node --test dist/tests/measures.test.js` fails, its failing count recorded.
2. **The history** (`src/measures-history.ts`, tested on repositories): for each element file under
   a type's `path` in `--until`'s `memory.yaml`, present at `--until` or deleted before it, `git log
   --topo-order --reverse --full-history` up to `--until`, each commit's blob read by `readBlobs`,
   and its real parents'. A commit is a transition only when its readable status differs from the
   status at every parent; a commit with no readable `status:` takes its parent's, a merge its first
   parent's; a missing file at a parent counts as no status; a merge equal to one parent changes
   nothing; a merge that differs from every parent leaves each parent's visit; when lines that are
   not ancestors of each other leave one visit, the earliest by committer time ends it; two lines
   entering one state make one visit from the earliest entry. A deletion ends a visit, which is then
   dropped. Relabelling commits are a parameter of the history function, its default the three full
   shas of `4b8cdf14`, `8ca6fc86` and `ee608a76` (the CLI uses the default, the tests pass their
   own): at such a commit a visit continues under its new name and is reported under its last.
3. **The measures** (`src/measures.ts`, pure): a visit counts, with its whole duration, when the
   commit that leaves it is in `since..until`; each visit on its own; whether it is gated comes from
   `memory.yaml` at its entering commit; an element is held when its last status at `--until` is
   gated in `--until`'s `memory.yaml`, its wait measured to `--until`'s time, never the wall clock.
   Per type and state, and per gated state: the count, the median (the mean of the two middle values
   for an even count), the 85th percentile (nearest rank) and the maximum, in hours with one
   decimal, rounded half up from integer seconds. The Kanban SLE (85% within 10 days): the tasks
   whose `done` commit is in the range, each from its first `in-progress` to `done`, compared on
   exact seconds; the share within it and the tasks over it, in days with one decimal, rounded half
   up.
4. **The CLI** (`src/measures-cli.ts`, `npm run -s measures -- [--since <rev>] [--until <rev>]
   [--format md|json]`): `--since` defaults to the root, `--until` to `HEAD`, `--format` to `md`;
   the report on stdout, errors on stderr; exit 0; 3 for a bad argument; 2 for a revision git cannot
   resolve (Context: the common convention). Sorted: types by name, states in their type's
   `sequence` order in `--until`'s `memory.yaml` (others after, by name), held elements and visits
   by type, then id, then the entering commit's topological order (`git log --topo-order`);
   deterministic (two runs over one range print the same bytes). The Markdown's sections, in order:
   per state, per gate, the SLE, the held elements with their wait. The JSON holds the range's two
   full shas, the per-state and per-gate rows, the SLE, the held elements and a `visits` array
   (element id, type, state, entering sha, leaving sha or null, seconds, an open visit's measured to
   `--until`'s time, gated, counted; a visit dropped by a deletion is left out), an addition to the
   ruled outline's report so that criterion 6 can be read (dl-019).
5. **The tests** cover, each named: a state entered and left; a state held at `--until`; a
   `returns:` edge and a revert, two visits; a merged branch whose states are on the branch; a merge
   of `main` into a branch carrying an older status, and two lines editing one file, neither a
   transition; a merge differing from both parents; two lines that are not ancestors of each other
   leaving one visit; two lines entering one state, one visit; two commits in the same second; a
   commit with no `status:` and its restoring commit, no transition; a merge with no readable
   `status:`, its first parent's status, no transition; a deleted element, its last visit dropped; a
   gate read from the `memory.yaml` of its time; a relabelling commit passed as the parameter; a
   visit entered before `--since` and left in the range, and one left before it; a type with no
   gates; the median, the percentile and the rounding; the SLE's share and its threshold; the exit
   codes and stderr; the sort order; the JSON's shape and the Markdown's sections. `npm test`
   passes; `npm run lint` exits 0.
6. **On this repository:** `npm run -s measures -- --since 40e3f4f9 --until 60563756` exits 0 and
   its output is recorded in the notes; its `--format json` `visits` show no negative duration and a
   counted gated visit for each of dl-041 … dl-058; `npm run -s measures -- --until 60563756
   --format json` shows no visit entering or leaving at the merges `21c51a11`, `beef8d01`,
   `610c26f6` and `66b783fb` (before the period).
7. **Scope:** only `src/measures*.ts`, `tests/measures.test.ts`, its helper, `package.json`'s
   `measures` script, this task's file, `docs/owed-items.md` (the row criterion 9 closes) and
   dl-056's Execution Notes change; nothing under `packs/`, `.wingfoil/` or the CI; no check bound
   to the script.
8. **Checks** (dl-039): the build review; the branch CI on the frozen commit, every job's duration
   recorded (R3); from a clean worktree on Node.js 22.21.0 after `npm ci` and `npm run build`: `npm
   run validate:publication`, the golden tree in publication mode (`npm run validate:publication --
   --tree tests/fixtures/compose/tree --param project_name=Golden`) and `npm run -s wingfoil --
   workflow list`, each exit 0.
9. **The close:** merged `--no-ff` on the approver's OK; `main` pushed by the approver and its CI
   read; the register's row of dl-056 E7's measures closed with this task; an Execution Note on
   dl-056 (E7's measures scripted, an addition to the ruled outline's point 5), "The body stays as
   approved". `engine-practice` rule 9 ("to be scripted") is left to plan-098's inventory.

## Design

Three modules, their interfaces committed as stubs before `in-progress` (`src/measures-history.ts`,
`src/measures.ts`, `src/measures-cli.ts`, and `package.json`'s `measures` script):
- `readMemoryTypes(repo, commit)`: the types of `.wingfoil/memory.yaml` at a commit, each with its
  `path`, its `sequence` and its gated states (the keys of `gates`), a type with no `states:` of
  its own taking `defaults`';
- `readVisits(repo, until, relabellings = MIGRATION_RELABELLINGS)`: criterion 2's visits (`id`,
  `type`, `state` under its last name, `enter`, `enterTime`, `leave`, `leaveTime`, `gated` from the
  entering commit's `memory.yaml`), a visit ended by a deletion left out, sorted by type, id and
  the entering commit's topological order; `MIGRATION_RELABELLINGS` holds the three full shas;
- `computeMeasures({ visits, inRange, since, until, untilTime, types })`: pure, criterion 3's
  report (`states`, `gates`, `sle`, `held`, `visits` with `seconds` and `counted`); `summarize`,
  `formatHours` and `formatDays` exported for their rules; `renderMarkdown` and `renderJson`;
- `runMeasures(argv, cwd)`: criterion 4's CLI over the repository at `cwd`, returning `{ code,
  stdout, stderr }` as `runDigest` does, so that the tests call it without a process.

The red steps, the tester's (`tests/measures.test.ts` and a helper under `tests/support/` that
commits with fixed `GIT_AUTHOR_DATE` and `GIT_COMMITTER_DATE` on a `TestRepo` holding a
`.wingfoil/memory.yaml` of its own):
1. `readMemoryTypes`: a type's own states and gates; a type taking `defaults`.
2. `readVisits`, one test per case of criterion 5's history rules: entered and left; held; a
   `returns:` edge and a revert; a merged branch's states; a merge of `main` carrying an older
   status; two lines editing one file; a merge differing from both parents; two lines leaving one
   visit; two lines entering one state; the same second; no readable `status:` and its
   restoring commit; a merge with no readable `status:`; a deletion; a gate of its time; a
   relabelling commit passed as the parameter; the sort order.
3. `summarize`, `formatHours`, `formatDays`: the even-count median, the nearest-rank percentile,
   half-up rounding from integer seconds.
4. `computeMeasures`: the range (a visit entered before `since` and left in it, one left before
   it), a type with no gates, the held elements at `until`, the SLE's share and its threshold on
   exact seconds.
5. `runMeasures`: the defaults, the exit codes 0, 2 and 3 with stderr, two runs printing the same
   bytes, the JSON's shape, the Markdown's sections and order.

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->

- 2026-12-08: independent review (dl-017) of `708a6917`: approve after amendments; no blocker, two
  major (criterion 6 not readable from the JSON and its merges before the period: a `visits`
  array, an addition to the ruled report, and the merges read over the whole history; the other
  CLIs' exit codes the reverse of the ruled outline's: 3 for a bad argument, 2 for git, a
  deviation for the approver), four minor (the relabelling commits a parameter of the history
  function; the scope listing the register and dl-056, the note on dl-056 an addition, the
  approver's push; the sort keys and the Markdown's sections; three rules given tests, a merge
  with no readable status taking its first parent's), four nits (rounding on integer seconds and
  the SLE's days; the Italian quote translated; `engine-practice` rule 9 left to plan-098's
  inventory; stderr and the golden tree's command). All applied in the commit that records this
  note; a re-review follows (`engine-practice` rule 6).
- 2026-12-08: re-review (`engine-practice` rule 6) of `7b34e56a`: approve; the ten findings fixed,
  criterion 6 checked on the real history (dl-041 … dl-058 each with a gated visit left in the
  period, dl-049's through the relabelling; at the four merges each file's status equals one
  parent's); no blocker, major or minor, three nits (an open visit's `seconds`; a dropped visit
  left out of `visits`; a merge with no readable status, its expected result, and the
  topological order), wording only, applied in the commit that records this note.
- 2026-12-08: red (dl-018, dl-058 T3, T4), by the tester: `27cfc603` (`test(measures): the
  history, the measures and the CLI red (task-119)`, `Role: tester`) adds `tests/measures.test.ts`
  and its helper `tests/support/dated-repo.ts` (commits at fixed `GIT_AUTHOR_DATE` and
  `GIT_COMMITTER_DATE`). The red run, `npm run -s build && node --test
  dist/tests/measures.test.js`: 35 tests failing of 35, each on a stub's `not implemented`; `npm
  run -s lint` exits 0. Readings the tests take where the Acceptance names no value: the
  topological order is `git log --topo-order --reverse` (ancestors first); an open visit is not
  counted (no leaving commit in the range); the SLE's 10 days exactly are within; its `over`
  list by id. Left untested, not ruled: whether a state row with no counted visit is listed (the
  tests read the rows with a count); a merge equal to one parent while the other parent's line
  holds a visit entered on it alone (which commit ends that visit); whether a relabelled visit's
  gate is read under its old name or its last; an even count's median at a rounding edge; the
  JSON rows' field names and the Markdown's heading texts (the tests match the words state,
  gate, SLE, held); `--since` given an option-like value (2 or 3).
- 2026-12-08, green: `npm run -s build && node --test dist/tests/measures.test.js`: 35 of 35 pass
  on `287691de`, the tests unchanged since red (`git diff 27cfc603 HEAD -- tests/` empty); `npm
  test` 1669 of 1669 on `287691de`; `npm run -s lint` exit 0. Criterion 6: `npm run -s measures
  -- --since 40e3f4f9 --until 60563756` exits 0 (1437 visits over the whole history, none negative;
  each of dl-041 … dl-058 with a counted gated visit, dl-049 and dl-058 in `in-discussion`, dl-049
  through the relabelling; no visit entering or leaving at `21c51a11`, `beef8d01`, `610c26f6`
  or `66b783fb` in `--until 60563756 --format json`). The period's figures, in hours (median and
  85th percentile): a task's `pending` 0.1 and 0.9, `in-review` 0.5 and 5.2; a decision-log's
  `pending` 13.1 and 815.7; the SLE 43 of 43 within 10 days; held at `60563756`, dl-007 only
  (`in-discussion`, 1511.7). A run over this repository takes 37 s to 84 s (one path-limited log
  per element file): accepted for a script run once per retrospective.
- 2026-12-08: build review (dl-017) of `287691de`: approve after amendments; one blocker
  (`blobTexts` reimplementing `readBlobs`, against criterion 2's text: `readBlobs` used), no
  major, three minor (an open visit left by a merge equal to the other parent, see below; paths
  read without `-z` and the per-file pathspec not literal: `-z` and `--literal-pathspecs`;
  `memory.yaml` not checked: a file YAML cannot parse, or none at `--until`, exits 2 with a
  message) and three nits (a merge with no readable status takes the first parent holding the
  file, a comment; the run's time, accepted; the Markdown header's shas shortened to twelve
  characters). Applied in `b1558aef` but the first minor; the period's JSON unchanged by the
  fixes, the tests 35 of 35, a non-repository directory exit 2.
- 2026-12-08, a known limitation for the approver (dl-019): when a merge equals one parent and the
  other parent's line entered a state on that line alone, that line's visit is never left (criterion
  2: "a merge equal to one parent changes nothing"), so it stays open and, gated, would read as
  held. It does not occur in this repository (every open visit at `60563756` matches its file's
  `status:`). Proposed: kept as written, recorded here; or such visits left at the merge by the
  earliest-time rule, with a test, if the approver rules it.
- 2026-12-08: re-review (`engine-practice` rule 6) of `b1558aef` and `d22eea0d`: approve; each fix
  checked on scratch repositories (a quoted non-ASCII name and a glob-like name read; a malformed
  `memory.yaml` at `--until` or at an entering commit, or none at `--until`, exit 2 with a message);
  the tests 35 of 35, lint exit 0, criterion 6's two JSON outputs byte-identical to those before the
  fixes; one nit not applied (a path holding a newline is split by the `-z` reading: this
  repository's ids are slugs, none can hold one). The code is frozen at `b1558aef` for dl-039's
  checks.
- 2026-12-08, dl-039's checks on the frozen `b1558aef` (R1, R2): the branch CI 48105553546 on
  `b52a3f82`, whose diff from `b1558aef` is documentation-only, `success`, its jobs `validate
  (22.12.0, 1)` 12 min 21 s, `validate (22.21.0, 1)` 12 min 3 s, `validate (22.12.0, 2)` 8 min 22
  s, `validate (22.21.0, 2)` 8 min 9 s (R3: none over 25 minutes); from a clean worktree of
  `b1558aef` on Node.js 22.21.0, after `npm ci` and `npm run build`: `npm run validate:publication`,
  the golden tree in publication mode and `npm run -s wingfoil -- workflow list`, each exit 0. The
  privacy check of the branch's diff from `main`: no local path, no session, no project name.
- 2026-12-08, the delivery (criterion 9): merged `--no-ff` on the approver's OK at `8468e9ed`; on
  `main` after the merge `npm run build`, `check:texts --base origin/main`, `workflow list`, `lint`
  and `check:composition` exit 0, the tests 35 of 35; `main` pushed by the approver; its CI
  48113201671 on `8468e9ed` `success`, its jobs `validate (22.21.0, 1)` 16 min 40 s, `validate
  (22.12.0, 1)` 12 min 33 s, `validate (22.12.0, 2)` 6 min 43 s, `validate (22.21.0, 2)` 5 min 25 s
  (none over 25 minutes), Pages 48113201983 `success`. The register's row of dl-056 E7's measures
  closed with this task; dl-056's Execution Note written.
