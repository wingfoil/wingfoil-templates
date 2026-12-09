---
id: task-120-the-staged-checks-run-by-a-pre-commit-hook-the-path-rule-the-hook-s-index-repository-practice-1.7-plan-101-task-120
type: task
title: "The staged checks run by a pre-commit hook: the path rule, the hook's index, repository-practice 1.7 (plan-101 task-120)"
status: approved
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: ""            # tooling task (tooling-delivery v7), plan-101 task-120
depends_on: []
tags: ["tooling","checks","privacy"]
---

## Context

plan-101 hosts this task: `base`'s `governance-evolution` › `apply` (outline point 3, ruled by the
approver on 2026-12-09), applying dl-061 R8 (approved 2026-12-09, `4d0cafaa`). A tooling task under
`tooling-delivery` 7, run by hand under plan-101 (no `tooling-change` plan opens, as plan-095's
task-118): `plan` (this body, the approver's `pending → backlog`), `design`, `red` (the `tester`,
dl-058), `build`, `review` (SA-1 for `in-review → approved`), `deliver`.

**Why** (dl-061, from dl-059 C2): `repository-practice` rule 5's staged `check:texts` was skipped
before a commit at least twelve times, and rule 2's privacy check runs by hand; on `main`, which
takes direct commits and refuses a force-push, the CI only detects a leak already published. A hook
kept in the repository runs both before every commit, the agent's, WingFoil's and the approver's; a
check's evidence goes into its element (rule 9).

**What exists today** (`main` at `4d0cafaa`):
- `src/check-texts.ts` (task-102): one rule, the 100-character lines of Markdown (rule 5's
  exemptions), on one diff: staged (`--cached`, the default), `--base <ref>` (from the merge base)
  or `--range <a>..<b>`; it imports `src/git.ts` (`runGit`, `readBlobs`, `resolveCommit`),
  `src/markdown-lines.ts` and `src/output.ts`; `npm run check:texts` runs `node
  dist/src/check-texts-cli.js`. `tests/check-texts.test.ts` covers it.
- `src/git.ts`'s `gitEnvironment` drops every `GIT_*` variable of the caller (the publication
  tooling relies on it), so in a hook the check reads `.git/index`, not the index git gives the hook
  (`GIT_INDEX_FILE`): a `commit --only` is refused for an unrelated line already staged, a `commit
  -a` or a `commit -- <path>` not added first passes unchecked (plan-101 › review).
- WingFoil 0.3.2 commits `memory add`, `submit`, `approve`, `reject` with `git commit --only` and
  `workflow finalize` with `--only --allow-empty`, never `--no-verify`; a hook's refusal fails the
  command (`E_COMMIT_FAILED`), WingFoil undoing its write.
- No hook: no `.githooks/`, no `core.hooksPath`, no hook manager. `core.hooksPath` lives in a
  clone's shared config, applying to every worktree, each resolving a relative path from its own
  root; `dist/` is per worktree; `npm run build` runs `clean` (deleting `dist/`), then `tsc` over
  `src` and `tests`, which writes output even on an error.
- `.github/workflows/ci.yml`: the checkout with `fetch-depth: 0`; `npm run check:texts -- --base
  origin/main` on a branch, `-- --range "$BEFORE..$AFTER"` on `main`; `tests/ci-workflow.test.ts`
  asserts both steps at their positions after the lint, the `check:texts` script and the
  `fetch-depth`.
- The README's "Working in this repository" lists the commands after `npm ci` and `npm run build`.
- `repository-practice` 1.6 (2026-12-02): rules 1 … 8, no `Precedence:` line; dl-060 R6's register
  row lists it among the six `custom/` directives owing the line.

## Acceptance

`npm run build` precedes the commands. The task's branch is `task/task-120-hook` from `main`, in a
worktree; the evidence of every check this task names (each command, its exit, the counts, run ids,
digests and the decisive output lines, or the report when the check writes one; local and scratch
paths made relative or redacted) is written in these Execution Notes before its review, and a
scratch folder holds nothing a review needs (dl-061 R5). dl-061 R7 (the note on dl-059) is
plan-101's close, not this task's.

1. **Red first** (dl-018, dl-058): the failing tests the Design lists, committed by the `tester`
   before the code, each commit's subject `test(<scope>): … red (task-120)` with a `Role: tester`
   trailer, each red run (command, failing count) in the notes. They cover, on scratch repositories:
   the staged mode reading the index git gives a hook, under `commit --only` with another path
   staged (only the committed path read), `commit -- <path>` not added first, `commit -a`,
   `--allow-empty` (an empty diff, exit 0) and a commit from a linked worktree (`GIT_DIR` set,
   `GIT_INDEX_FILE` absolute); the path rule on the lines a diff adds, a line naming a pattern and
   the redacted form passing; a commit message, a `commit -v` message (git's verbose block: its
   scissors line and the diff below it), a `-m` message with a scissors line and a path below it
   (refused) and a `#` line kept under `--cleanup=whitespace`; a range's commit messages; the hooks'
   refusals (criterion 5).
2. **The hook's index** (dl-061 R2): in its staged mode `check:texts` keeps the caller's
   `GIT_INDEX_FILE`, and `GIT_DIR` and `GIT_WORK_TREE` when set, so that it reads what the commit
   records; `gitEnvironment` is unchanged for every other caller and mode.
3. **The path rule** (R2): `check:texts` reports a local or scratch path in a line a diff adds to
   any text file, beside the 100-character rule of Markdown; its patterns, its exemptions (at least
   this rule's own source and tests) and their tests are set by the Design and reviewed; private
   names are not listed (rule 2's check by hand); how a text file is told from a binary one (for
   example by a NUL byte) set by the Design. Run on the frozen commit over every line of the files
   `git ls-files` lists in its scope as if added, as a test or a run recorded in the notes, the rule
   reports nothing, or only findings the Design lists, each either an exemption (tested) or a known
   refusal for a future edit of that line, said as such; a line naming a pattern (a bare `/home/` in
   backticks, or a pattern written as a regular expression, as the Design and rule 2 will) and the
   redacted form of the repository's precedent (`/tmp/x`, task-026, F-021) pass. Each finding names
   the file, the line, the column and the pattern's name, never echoing the matched text (the CI's
   logs are public); exit 1 on a finding.
4. **The messages** (R2): `check:texts` checks a commit message file for the path rule (the
   `commit-msg` hook's input) whole, except git's own verbose block (the scissors line followed by
   git's two lines "# Do not modify or remove the line above." and "# Everything below it will be
   ignored.", then a `diff --git` line), ignored from its scissors line on; comment lines checked
   whatever the cleanup mode (WingFoil's `whitespace` and a `verbatim` record them; git's own
   comment block holds no absolute path); the CI's range check reads the recorded messages, so a
   forged block is still caught on a branch; and the commit messages of a range: on a branch
   `origin/main..HEAD` (the two-dot range, not the symmetric difference), on `main`
   `$BEFORE..$AFTER`; a range's lines keep their current reading (`--base` from the merge base,
   `--range`).
5. **The hooks** (R1, R2): `.githooks/pre-commit` and `.githooks/commit-msg`, POSIX `sh`,
   executable, committed with that mode: each runs the compiled check with `node`, refuses the
   commit naming `npm run build` when the compiled check is missing or older than its sources
   (`src/check-texts-cli.ts` and its transitive imports, `tsconfig.json`, `package-lock.json`, the
   list in the Design, which may move the constants `check-texts.ts` takes from `src/output.ts` into
   a small module to narrow them), naming `npm ci` when `node_modules` is missing, `npm ci && npm
   run build` when `package-lock.json` is the newer source, naming `node` when it is not on the
   PATH, and on any other non-zero exit of the check; it never builds; each refusal tested; `npm run
   hooks:install` (`package.json`) runs `git config core.hooksPath .githooks` and says so; no
   dependency added, `package-lock.json` unchanged.
6. **The CI** (R8): `ci.yml` runs the path rule on the lines and the messages of its ranges (a
   branch: the lines from the merge base, the messages of `origin/main..HEAD`; `main`: both over
   `$BEFORE..$AFTER`), the messages' step reading the history `fetch-depth: 0` gives;
   `tests/ci-workflow.test.ts` asserts the new steps at positions it pins, as it does today.
7. **The README:** "Working in this repository" names `npm run hooks:install` after `npm ci` and
   `npm run build`, once per clone, what the hooks check, their refusal for a missing or stale
   build, and that a commit skips them (`--no-verify`) only by the approver's ruling.
8. **`repository-practice` 1.7** (R2 … R6): `Precedence: governance` its own paragraph after the `#
   ` title; the version 1.7 and the merge's date; the opening paragraph naming rule 9 and dl-061;
   rule 2 naming the hooks' and the CI's path and message checks, its check by hand of names kept;
   rule 5 naming the hook as the way its check runs, the duty to install it in every clone that
   commits (the approver's included, with what that clone needs), no `--no-verify` but by the
   approver's ruling recorded in the plan, a worktree on a commit from before the hook checked by
   hand, and a plan's or task's Steps citing rules 2 and 5 rather than restating their commands; a
   new rule 9, a check's evidence in its element (its Execution Notes, the section its type gives
   it, or a file beside it) before the review, local paths made relative or redacted, nothing a
   review needs left in a scratch folder; each new sentence "In force since <the merge's date>
   (dl-061 R…)". `docs/owed-items.md`: dl-060 R6's row without `repository-practice`, five left.
9. **The checks:** `npm test`, `lint` and the CI's checks pass; `check:texts -- --base main` exits
   0, and the hooks run on this task's own commits once installed in its worktree;
   `check:composition` exits 0; `workflow list` with `engine-practice`'s 11 known warnings;
   `workflow status` read against rule 9's table; `AGENTS.md` and `package-lock.json` unchanged; no
   file changed outside `src/check-texts*.ts`, `src/git.ts` (its staged-mode environment only),
   `src/output.ts` and a new module for its two constants (if the Design moves them), `tests/`,
   `.githooks/`, `package.json`, `.github/workflows/ci.yml`, `README.md`, `repository-practice`,
   `docs/owed-items.md` and this task, or an item found on the way (`repository-practice` rule 4).
10. **dl-039's checks** on the frozen commit; **delivery** into `main` with `--no-ff` on the
    approver's OK, `main` pushed by the approver; no pull request (dl-061 R8); **after the merge:**
    the hook already applies to this whole clone from criterion 9's install (`core.hooksPath` is
    shared by its worktrees); `npm run build` in its main checkout and in every worktree that holds
    the hooks, right after the merge; the approver's commands for the approver's clone in the
    merge's packet (`npm ci && npm run build && npm run hooks:install`, Node through fnm, before the
    approver's next `memory approve`); `main`'s CI read, then `approved → done` at plan-101's close.

## Design

**The interfaces first** (`design`, committed before the red tests): `src/region-markers.ts`
holds `REGION_BEGIN` and `REGION_END`, re-exported by `src/output.ts` (its callers unchanged), so
that the check no longer imports `output.ts`'s closure; `src/check-texts-paths.ts` exports
`PATH_PATTERNS` (each `{ name, regex }`), `pathFindings(text)` (each `{ line, column, name }`) and
`messageText(raw)` (the message as checked), stubbed to return nothing; `checkTexts(repo, args,
env = process.env)` and the `--message <file>` mode parsed, stubbed. The check's sources are then
`src/check-texts-cli.ts`, `src/check-texts.ts`, `src/check-texts-paths.ts`, `src/git.ts`,
`src/markdown-lines.ts` and `src/region-markers.ts` (a test computes the closure from the imports
and compares it with the hook's list).

**The path rule** (criterion 3): a local or scratch path is a match of one of `PATH_PATTERNS`,
written so that a path segment is a run of `[A-Za-z0-9._-]` and a pattern written in backticks or as
a regular expression (`/home/<name>/`, `/home/[^/]+/`) never matches:
- `home-unix`: `/home/<segment>`; `home-macos`: `/Users/<segment>`; `home-windows`:
  `<drive>:\Users\<segment>` or with `/`;
- `scratch-agent`: `/tmp/claude-` followed by a digit; `scratch-macos`: `/var/folders/<segment>/`;
  `runtime-user`: `/run/user/<digits>`.
No pattern asks for a slash after the user's segment (the build review: `/home/<user>` alone names
the user); a bare `/home/` has no segment and passes. `/tmp/x` (the repository's redaction,
task-026, F-021) and other `/tmp/<segment>` paths are not matched (the tests' fictive trees). It
reads every file a diff adds lines to whose new blob holds no NUL byte, `tests/fixtures/` included;
exempt, by path: `src/check-texts-paths.ts` and the tests of the rule
(`tests/check-texts-paths.test.ts`, `tests/hooks.test.ts`). A finding prints
`<path>:<line>:<column>: a local path (<name>, dl-061)`, never the matched text; the total line
`check:texts: <n> local paths`. On the frozen commit a test runs the rule over every line of the
files `git ls-files` lists in its scope: no finding expected (none on `d5370e0e`, `git grep`). Known
edges, left as they are: `/home/` followed by a `.` or `..` segment, and a `/home/<segment>` or
`/Users/<segment>` inside a longer path or a URL, match (no pattern has a left boundary); an escaped
form (`\/home\/x`, a doubled backslash) and a non-ASCII user name do not.

**The messages** (criterion 4): `--message <file>` checks the file: `messageText` cuts git's own
verbose block only (the scissors line `# ------------------------ >8 ------------------------`,
then git's two `#` lines, then a `diff --git` line), every other line checked, comments included;
a finding prints `<file>:<line>:<column>: …`. In `--base <ref>` mode the messages of
`<ref>..HEAD` (resolved commits, the two-dot range), in `--range <a>..<b>` those of `a..b`, read
with `git log --format=%H%x00%B%x00`; a finding prints `commit <first 12 hex>:<line>:<column>: …`.
The staged mode reads no message. Under a `core.commentChar` other than `#` git's block is not
recognised and its diff is checked (the build review): this repository sets none, and a refusal
there names the line to fix.

**The hook's index** (criterion 2): in the staged mode only, the `git diff --cached` call adds
`GIT_INDEX_FILE`, `GIT_DIR` and `GIT_WORK_TREE` from `env` when set, each made absolute against
the process's working directory (git gives a hook `.git/index` relative); `readBlobs` and every
other call keep `gitEnvironment` (the blobs are already in the object database).

**The hooks** (criterion 5): `.githooks/pre-commit` (`check.sh`), `.githooks/commit-msg` (`check.sh
--message "$1"`) and `.githooks/check.sh`, POSIX `sh`, mode 100755. `check.sh`, from the top of the
working tree (`git rev-parse --show-toplevel`): refuses naming `node` when `command -v node` fails;
`npm ci` when `node_modules/` is missing; `npm run build` when `dist/src/check-texts-cli.js` is
missing; `npm ci && npm run build` when `package-lock.json` is newer than it; `npm run build` when
`find -L` lists one of the sources or `tsconfig.json` newer than it; then runs `node
dist/src/check-texts-cli.js "$@"`, its output passed on, any non-zero exit refusing (exit 1 its
findings or its error, worded so; another exit naming the check's failure). A merge git completes by
itself runs `pre-merge-commit`, not `pre-commit`: its message is checked by `commit-msg`, its lines
read by `main`'s CI range; a merge completed by `git commit` runs both hooks. `npm run
hooks:install`: `git config core.hooksPath .githooks`, then one line saying so.

**The CI** (criterion 6): the two `check:texts` steps keep their commands and positions, the
messages read by the modes themselves (`fetch-depth: 0` already gives the history); their names
gain "lines and messages (dl-061)", which `tests/ci-workflow.test.ts` asserts.

**Red steps** (the `tester`, dl-058): `tests/check-texts-paths.test.ts` (each pattern matched and
not matched, the column, no echo, binary skipped, exemptions, the full scan, the message file and
git's verbose block, a forged scissors line refused, comments under `--cleanup=whitespace`, the
messages of `--base` and `--range`, the two-dot range), `tests/hooks.test.ts` (scratch
repositories: a real `pre-commit` running the built CLI under `commit --only` with another path
staged, `commit -- <path>`, `commit -a`, `--allow-empty` and a linked worktree; `check.sh`'s
refusals on a stub layout; the hooks' mode; the sources' list against the import closure), and
`tests/ci-workflow.test.ts`'s step names.

**Order of commits:** this Design and the start; the interfaces; the red tests and the red run;
the code; the hooks and `hooks:install`; the CI and the README; `repository-practice` 1.7 and the
register's row; the notes.

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-09: added under plan-101 (`apply`, dl-061 R8).
- 2026-12-09: independent review (dl-017, `f3aba4e5`) of the body, the hook's index, `commit -v`,
  the cleanup modes and a linked worktree tried on scratch repositories: approve after amendments;
  no blocker, two major (the path rule run over `main`'s files as if added, a pattern named and the
  redacted form passing; the `commit-msg` input as git records it, the scissors line and comment
  lines, with red tests), six minor (the sources as the transitive imports of the CLI, the
  constants' move allowed; the refusals naming `npm ci` and `node`, any non-zero exit refused; a
  red test in a linked worktree; R5's evidence list in full; the main checkout rebuilt after the
  merge, the install already clone-wide; `fetch-depth: 0` and the steps' pinned positions) and
  three nits (R7 out of scope and no pull request; a finding naming the pattern and the column,
  never the match; text told from binary). All applied in the commit that records this note;
  criteria 1, 3, 4 and 5 change: a re-review follows (`engine-practice` rule 6).
- 2026-12-09: re-review (`engine-practice` rule 6) of `42746da1`, the scissors line under `-m` and
  each cleanup mode tried on a scratch repository: approve after amendments; the eleven fixes
  applied; one major (a scissors line in a `-m` message hid the text below it: only git's own
  verbose block is ignored, a red test for the forged one, the CI reading recorded messages),
  three minor (comment lines checked whatever the cleanup; the full scan on the frozen commit over
  `git ls-files`, each listed finding an exemption or a known refusal; the CLI itself among the
  sources, `npm ci && npm run build` for a newer lockfile) and two nits (`/tmp/x` cited as the
  repository's precedent; a pattern written as a regular expression passing). All applied in the
  commit that records this note; no further re-review: the fixes take the reviewer's wording and
  narrow criteria 1, 3, 4 and 5 as the reviewer set them.
- 2026-12-09, red (the tester): three commits, each with its `Role: tester` trailer:
  `32ddd42d` test(check-texts): the path rule and the messages red (task-120), `fd57a912`
  test(hooks): the pre-commit hook's index and check.sh red (task-120), `ec2da43c` test(ci): the
  check:texts steps' names red (task-120). After `npm run -s build`, Node v24.22.3 (fnm):
  `node --test dist/tests/check-texts-paths.test.js` 49 tests, 32 failing (the stubbed patterns,
  `pathFindings`, `messageText` and modes; 17 pass: the cases a stub returning nothing already
  meets); `node --test dist/tests/hooks.test.js` 17 tests, 15 failing (the hook reading
  `.git/index`: `commit --only`, `commit -- <path>`, `commit -a`, a linked worktree; no
  `.githooks/`), 2 pass (`--allow-empty`, the closure without `src/output.ts`); `node --test
  dist/tests/ci-workflow.test.js` 22 tests, 1 failing (the steps' names); the three together 88
  tests, 48 failing. The existing suite `node --test dist/tests/check-texts.test.js` 46 tests, all
  pass. `npm run -s lint` exit 0. `check.sh`'s sources are read from one `SOURCES="…"` line (paths
  from the top, separated by spaces, the TypeScript closure only), as the test's header says.
- 2026-12-09, build (the developer): `d7316a63` the path rule, the messages and the hook's index in
  `check:texts` (its six patterns; a column counted in code points, several matches on a line each
  reported in order; `--message` reads the path rule only, its path printed as given; the range's
  messages read through `git log` over the two-dot range; the staged mode passing `GIT_INDEX_FILE`,
  `GIT_DIR` and `GIT_WORK_TREE`, made absolute, to the diff call only); `7714f782`
  `.githooks/pre-commit`, `commit-msg` and `check.sh` (POSIX, mode 100755, refusals on stderr with
  exit 1, never building) and `npm run hooks:install`; `e1807d91` the CI's two step names;
  `cbd8eb42` the README; `fd7d0169` `repository-practice` 1.7 and the register's dl-060 R6 row (five
  directives left). Green: `node --test` on the three red files 88 tests, 0 failing; `npm test` 1735
  tests, 0 failing, exit 0 (Node v24.22.3, on `e1807d91`; `readme-rules` and `agent-path` rerun on
  `fd7d0169`, 37 pass); `npm run -s lint` exit 0; `workflow list`, `check:composition` exit 0;
  `check:texts -- --base origin/main` exit 0, no finding. The directive's date is the merge's:
  2026-12-09, changed at the merge if it falls later. dl-039's checks on Node 22.21.0 follow the
  build review.
- 2026-12-09: build review (dl-017) of `6ed53566`, end to end on a scratch clone: approve after
  amendments; two major, three minor, seven nits. Applied: the patterns ask no slash after the
  user's segment (`/home/<user>`, `/Users/<user>`, `/run/user/<digits>` alone named the user; the
  full scan with them finds nothing, 1199 files), the Design and the tests changed by the tester;
  `npm run hooks:install` run in this task's clone, the hooks running on this note's commit and the
  following ones, `workflow status` and `workflow list`'s warnings recorded below (criterion 9);
  `check.sh`'s exit-1 refusal worded for findings or an error (a crash read as findings); rule 5 and
  the README say git runs no `pre-commit` on a merge, its lines read by `main`'s CI range; the
  register's row reads "the last of the five"; `diffArgs`' dead `message` branch removed; the new
  code lines kept within 100 characters; the README says each worktree needs its own `npm ci && npm
  run build` and that a refusal may name `node`; the known edges of the patterns and of
  `core.commentChar` written in the Design. Not applied: a `pre-merge-commit` hook (criterion 5
  names two hooks: proposed to the approver at SA-1, dl-019); git's block under another comment
  character (documented: the repository sets none); the CI steps' wording (the test pins `lines and
  messages (dl-061)`); the base name of a message file in findings (local output only, never
  committed or logged; the test pins the path as given). The pattern and the merge's wording change
  a rule: a re-review follows (`engine-practice` rule 6).
- 2026-12-09, red (the tester), the build review's amendment: `d2f67dbc` in
  `tests/check-texts-paths.test.ts`: the home-unix sample without a trailing slash moved from the
  passing lines to the matches, beside a home-macos one and a runtime-user one (`1000`) without it;
  seven matches ended by punctuation or a quote with their columns (`cd `, `"…"`, a final `.`,
  `HOME=`, backticks, `'…',`, `(…)`); a bare home folder in backticks added to the passing lines,
  every other passing line kept. `npm run -s build && node --test
  dist/tests/check-texts-paths.test.js` 59 tests, 10 failing (the ten new matches: the current
  patterns still ask a slash after the segment), 49 pass; `npm run -s lint` exit 0.
- 2026-12-09: re-review (`engine-practice` rule 6) of `173f125f`, every hook logged on a scratch
  repository: approve after amendments; one major, one minor, two nits. Correction
  (`repository-practice` rule 6) of the build review's note above: its claim that git runs no
  `pre-commit` on a merge, and that rule 5 and the README should say so, is false: a merge git
  completes by itself runs `pre-merge-commit`, `prepare-commit-msg` and `commit-msg`, not
  `pre-commit`; a merge completed by `git commit` (a conflict, `--no-commit`) runs `pre-commit` too;
  `commit-msg` runs on every merge. Rule 5, the README and the Design now say so (the major).
  Applied too: a `/home/<segment>` or `/Users/<segment>` inside a longer path or a URL written among
  the Design's known edges, the patterns kept without a left boundary (the minor; the full scan
  still finds nothing); rule 5's continuation line indented by three spaces (a nit). The other nit:
  the `pre-merge-commit` hook is not a dl-019 deviation (criterion 5 holds as written, two hooks
  shipped) but a proposal beyond criterion 5, put to the approver at SA-1. No further re-review: the
  fixes take the reviewer's wording and change no code.
- 2026-12-09, the checks (dl-039, criterion 9) on the frozen commit `316cc42a` (the code frozen at
  `99bb4079`; the commits after it touch only Markdown): the branch CI run 48307428007 `success`,
  its jobs `validate (22.21.0, 1)` 12 min 4 s, `validate (22.12.0, 1)` 12 min 25 s, `validate
  (22.21.0, 2)` 5 min 30 s, `validate (22.12.0, 2)` 8 min 25 s (none over the row's 22 minutes), the
  step "Texts, the lines and messages (dl-061) this branch adds (dl-046)" `success`; its only
  annotations the audit warning bug-018 covers, once per shard-1 job. From a clean worktree of
  `316cc42a` on Node.js 22.21.0, after `npm ci` (exit 0) and `npm run build` (exit 0): `npm run
  validate:publication` exit 0 (32 runs, 0 failed), the golden tree in publication mode exit 0 (26
  runs, 0 failed), `workflow list` exit 0 with `engine-practice`'s 11 known diagnostics; the
  worktree left clean. On the task's worktree (Node v24.22.3): `workflow status` read against rule
  9's table: plan-101 complete, plan-010 and dl-007 known, bug-018 ungated at `triaged` (the
  register's row); `npm run lint` exit 0; `check:texts -- --base origin/main` exit 0. The hooks,
  installed in this clone by `npm run hooks:install` after the build review, ran on every commit
  from `dcee11d5` on, the tester's included; they refused one commit (two local paths in a Design
  line and a line of 118 characters), fixed before it was made. A full `npm test` on the worktree
  after the amendments counted 20 failures from a concurrent rebuild of `dist/` by the re-review (a
  missing `dist/src/compose-cli.js`), not a finding; the branch CI's run above is the suite's
  evidence. This note is documentation-only after the checks and needs no new run (dl-039 R2).
- 2026-12-09, delivery: the approver's SA-1 (`708cc043`, `in-review → approved`); merged into `main`
  with the approver's OK as `b03168e5` (`git merge --no-ff --no-commit`, then `npm run build` and
  `git commit`, so that the merge ran `pre-commit` and `commit-msg` on a current build); on `main`
  after the merge `workflow list`, `npm run lint`, `check:composition` and `check:texts -- --base
  origin/main` exit 0, the hooks' tests 76 pass; the branch's worktree removed and its local branch
  deleted. The approver pushed `main`; its CI run 48312894994 on `b03168e5` `success`, its jobs
  `validate (22.21.0, 1)` 12 min 14 s, `validate (22.12.0, 1)` 19 min 12 s, `validate (22.21.0, 2)`
  5 min 43 s, `validate (22.12.0, 2)` 5 min 55 s (none over 22 minutes), the step "Texts, the lines
  and messages (dl-061) this push adds to main (dl-046)" `success`, its only annotations the audit
  warning bug-018 covers. The hooks are installed in this clone (`core.hooksPath`) and its main
  checkout is built: the approver's `memory approve` and `reject` there run them.
  `repository-practice` 1.7 in force since 2026-12-09, the merge's date.
