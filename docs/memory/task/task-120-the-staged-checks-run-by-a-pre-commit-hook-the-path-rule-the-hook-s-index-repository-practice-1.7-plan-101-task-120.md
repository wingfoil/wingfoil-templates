---
id: task-120-the-staged-checks-run-by-a-pre-commit-hook-the-path-rule-the-hook-s-index-repository-practice-1.7-plan-101-task-120
type: task
title: "The staged checks run by a pre-commit hook: the path rule, the hook's index, repository-practice 1.7 (plan-101 task-120)"
status: draft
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
   the redacted form passing; a commit message, a `commit -v` message (its scissors line and the
   diff below it) and a `#` line kept under `--cleanup=whitespace`; a range's commit messages; the
   hooks' refusals (criterion 5).
2. **The hook's index** (dl-061 R2): in its staged mode `check:texts` keeps the caller's
   `GIT_INDEX_FILE`, and `GIT_DIR` and `GIT_WORK_TREE` when set, so that it reads what the commit
   records; `gitEnvironment` is unchanged for every other caller and mode.
3. **The path rule** (R2): `check:texts` reports a local or scratch path in a line a diff adds to
   any text file, beside the 100-character rule of Markdown; its patterns, its exemptions (at least
   this rule's own source and tests) and their tests are set by the Design and reviewed; private
   names are not listed (rule 2's check by hand); how a text file is told from a binary one (for
   example by a NUL byte) set by the Design. Run over every line of every file in its scope on
   `main` as if added, the rule reports nothing, or only findings the Design lists and the review
   accepts; a line naming a pattern (a bare `/home/` in backticks) and the redacted form dl-061 R5
   allows (for example `/tmp/x`) pass. Each finding names the file, the line, the column and the
   pattern's name, never echoing the matched text (the CI's logs are public); exit 1 on a finding.
4. **The messages** (R2): `check:texts` checks a commit message file for the path rule (the
   `commit-msg` hook's input) as git records it: everything from the scissors line on ignored,
   comment lines checked too (WingFoil's `--cleanup=whitespace` and a `--cleanup=verbatim` record
   them), and the commit messages of a range: on a branch `origin/main..HEAD` (the two-dot range,
   not the symmetric difference), on `main` `$BEFORE..$AFTER`; a range's lines keep their current
   reading (`--base` from the merge base, `--range`).
5. **The hooks** (R1, R2): `.githooks/pre-commit` and `.githooks/commit-msg`, POSIX `sh`,
   executable, committed with that mode: each runs the compiled check with `node`, refuses the
   commit naming `npm run build` when the compiled check is missing or older than its sources (the
   transitive imports of `src/check-texts-cli.ts`, `tsconfig.json`, `package-lock.json`, the list in
   the Design, which may move the constants `check-texts.ts` takes from `src/output.ts` into a small
   module to narrow them), naming `npm ci` when `node_modules` is missing, naming `node` when it is
   not on the PATH, and on any other non-zero exit of the check; it never builds; each refusal
   tested; `npm run hooks:install` (`package.json`) runs `git config core.hooksPath .githooks` and
   says so; no dependency added, `package-lock.json` unchanged.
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

<!-- Filled at the start of the work. -->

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
