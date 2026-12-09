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
- `.github/workflows/ci.yml`: `npm run check:texts -- --base origin/main` on a branch, `-- --range
  "$BEFORE..$AFTER"` on `main`; `tests/ci-workflow.test.ts` asserts both steps and the `check:texts`
  script.
- The README's "Working in this repository" lists the commands after `npm ci` and `npm run build`.
- `repository-practice` 1.6 (2026-12-02): rules 1 … 8, no `Precedence:` line; dl-060 R6's register
  row lists it among the six `custom/` directives owing the line.

## Acceptance

`npm run build` precedes the commands. The task's branch is `task/task-120-hook` from `main`, in a
worktree; the evidence of every check this task names (command, exit, counts, run ids, the decisive
lines, local paths made relative) is written in these Execution Notes before its review (dl-061 R5).

1. **Red first** (dl-018, dl-058): the failing tests the Design lists, committed by the `tester`
   before the code, each commit's subject `test(<scope>): … red (task-120)` with a `Role: tester`
   trailer, each red run (command, failing count) in the notes. They cover, on scratch repositories:
   the staged mode reading the index git gives a hook, under `commit --only` with another path
   staged (only the committed path read), `commit -- <path>` not added first, `commit -a` and
   `--allow-empty` (an empty diff, exit 0); the path rule on the lines a diff adds and on a commit
   message; a range's commit messages; the hooks' refusal, naming `npm run build`, when the compiled
   check is missing or older than its sources.
2. **The hook's index** (dl-061 R2): in its staged mode `check:texts` keeps the caller's
   `GIT_INDEX_FILE`, and `GIT_DIR` and `GIT_WORK_TREE` when set, so that it reads what the commit
   records; `gitEnvironment` is unchanged for every other caller and mode.
3. **The path rule** (R2): `check:texts` reports a local or scratch path in a line a diff adds to
   any text file, beside the 100-character rule of Markdown; its patterns, its exemptions (at least
   this rule's own source and tests) and their tests are set by the Design and reviewed; private
   names are not listed (rule 2's check by hand). Each finding names the file, the line and the
   pattern, never echoing more of the line than the match; exit 1 on a finding.
4. **The messages** (R2): `check:texts` checks a commit message file for the path rule (the
   `commit-msg` hook's input), and the commit messages of a range: on a branch `origin/main..HEAD`
   (the two-dot range, not the symmetric difference), on `main` `$BEFORE..$AFTER`; a range's lines
   keep their current reading (`--base` from the merge base, `--range`).
5. **The hooks** (R1, R2): `.githooks/pre-commit` and `.githooks/commit-msg`, POSIX `sh`,
   executable, committed with that mode: each runs the compiled check with `node`, refuses the
   commit naming `npm run build` when the compiled check is missing or older than its sources (the
   checker's files and those it imports, `tsconfig.json`, `package-lock.json`, the list in the
   Design), and never builds; `npm run hooks:install` (`package.json`) runs `git config
   core.hooksPath .githooks` and says so; no dependency added, `package-lock.json` unchanged.
6. **The CI** (R8): `ci.yml` runs the path rule on the lines and the messages of its ranges (a
   branch: the lines from the merge base, the messages of `origin/main..HEAD`; `main`: both over
   `$BEFORE..$AFTER`), the messages' step needing the history it reads (its `fetch-depth`);
   `tests/ci-workflow.test.ts` asserts the new steps.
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
   `tests/`, `.githooks/`, `package.json`, `.github/workflows/ci.yml`, `README.md`,
   `repository-practice`, `docs/owed-items.md` and this task, or an item found on the way
   (`repository-practice` rule 4).
10. **dl-039's checks** on the frozen commit; **delivery** into `main` with `--no-ff` on the
    approver's OK, `main` pushed by the approver; **after the merge:** `npm run hooks:install` in
    this clone; the approver's commands for the approver's clone in the merge's packet (`npm ci &&
    npm run build && npm run hooks:install`, Node through fnm, before the approver's next `memory
    approve`); `main`'s CI read, then `approved → done` at plan-101's close.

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
