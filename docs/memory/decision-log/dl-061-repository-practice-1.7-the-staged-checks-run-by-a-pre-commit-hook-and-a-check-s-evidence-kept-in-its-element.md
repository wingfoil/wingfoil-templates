---
id: dl-061-repository-practice-1.7-the-staged-checks-run-by-a-pre-commit-hook-and-a-check-s-evidence-kept-in-its-element
type: decision-log
title: "repository-practice 1.7: the staged checks run by a pre-commit hook and a check's evidence kept in its element"
status: in-discussion
tags: ["governance","checks","privacy"]
---

## Context

dl-059 C2 (the periodic retrospective of 2026-12-09, GOV-2 with GOV-5): the staged checks enforced
and a check's evidence kept. Assessed by plan-101 (`governance-evolution` › `assess`), its outline
ruled by the approver on 2026-12-09, "come raccomandi" (as recommended): the questions below are
proposed as plan-101 recommends. A change of this repository's `.wingfoil/`, so a governance change
(`engine-practice` rule 1).

What it answers (plan-101 › Context, read on `f6816dfd`):
- `repository-practice` rule 5's staged `check:texts` was skipped before a commit at least twelve
  times after it came into force, each fixed by a rewrap commit within seconds or minutes, and a
  plan's Steps misquoted it (the inventory of 2026-12-09 §6); a machine restart lost scratch
  evidence twice, task-089's and task-105's (§2).
- Rules 2 (the privacy check) and 5 (`check:texts` on the staged diff) run by hand before a commit;
  nothing enforces them locally (no hook, no `core.hooksPath`, no hook manager). The CI runs
  `check:texts` on branches against `main` and on `main`'s pushed range; on `main`, which takes
  direct commits and refuses a force-push, it detects a leak only once published.
- WingFoil 0.3.2 commits with `git commit --only` (`finalize` with `--allow-empty`), never
  `--no-verify`: a hook runs on every `memory add`, `submit`, `approve`, `reject` and `workflow
  finalize`, on a temporary index of the committed paths (`GIT_INDEX_FILE`), which today's
  `check:texts` does not read (`src/git.ts` drops every `GIT_*` variable).
- `core.hooksPath` is shared by a clone's worktrees, each resolving a relative path from its own
  root; `dist/` is per worktree; `npm run build` compiles the working tree and deletes `dist/`
  first.
- Private project names cannot be listed in the repository; only local and scratch paths can be
  scripted.
- dl-039 R1 records the branch CI's runs in a task's notes, and of the local checks only their exit
  0.
- Beyond plan-101's outline, flagged for the approver's `approve`: the commit messages of a branch's
  range checked by the CI too (Q2's "on a branch it prevents a leak" holds for messages only so),
  and rule 9's evidence allowed in the section an element's type gives it (a pack-release's
  Validation, `check:release`'s report, dl-054).
- dl-060 R6's register row asks `repository-practice`'s `Precedence:` line at its next change.

## Options

**Q1, the hook's mechanism:**
1. **A versioned `.githooks/` folder,** activated once per clone by `git config core.hooksPath
   .githooks`, run by `npm run hooks:install`, documented in the README's "Working in this
   repository"; no dependency added (the built-in `security` directive's review before adding one;
   rule 3's audit); the path shared by every worktree of the clone; a change of git config kept a
   visible step, Q3's duty then resting on that step.
2. The same folder set by `npm`'s `prepare` script (guarded outside a git checkout and in the CI):
   no step to forget, the approver's clone included, at the cost of `npm ci` changing git config as
   a side effect (the value the same each time, the config shared by the clone) and a guard for the
   CI.
3. A hook manager as a development dependency (a dependency to review, pin and audit).
4. No hook, the rule kept by discipline (the twelve slips).

**Q2, what the hook checks:**
1. **`pre-commit` runs `check:texts` on the staged diff,** reading the index git gives the hook (its
   staged mode keeping `GIT_INDEX_FILE`, and `GIT_DIR` and `GIT_WORK_TREE` when git sets them; tests
   covering `commit --only` with another path staged, `commit -- <path>`, `commit -a` and
   `--allow-empty`), and `check:texts` gains a second rule: local and scratch paths in the lines a
   diff adds to any text file, its patterns, exemptions and tests set by the task's Design, private
   names left to rule 2's check by hand. `commit-msg` runs the path rule on the message. The CI runs
   both rules on its ranges, the commit messages of every range included (a branch's beyond
   plan-101, see Context): on a branch it prevents a leak reaching `main`; on `main` it detects one
   already published, answered by a correction commit, the leak staying in history, so the hook is
   the only prevention for `main`'s direct commits. The hook never builds: when the compiled check
   is missing, or older than its sources (the checker's files and those it imports, `tsconfig.json`,
   `package-lock.json`, the list set by the task's Design), it refuses the commit, naming `npm run
   build`, so that a refusal is about the commit or a build not yet run; an edit elsewhere in `src/`
   asks for no build. It needs `node` on the PATH. The `commit-msg` hook and the CI's message check
   are added beyond dl-059 C2.
2. As 1, the hook compiling the checker and its imports alone, with no clean, into its own folder,
   its failure refusing the commit and saying so.
3. As 1, the hook running `npm run build` (it compiles the working tree, deletes `dist/` first, and
   writes output even when it fails).
4. The hook as a shell `grep` beside `check:texts`, not run by the CI.
5. Only the staged `check:texts`, privacy left by hand.

**Q3, the duty:**
1. **Rules 2 and 5 name the hook** as the way their checks run before a commit: every role that
   commits here installs it in every clone it commits from, the approver's included, where it runs
   on every `memory approve`, `reject` and `finalize`; that clone needs `npm ci`, Node through fnm
   and `npm run build` when the hook asks for it, otherwise an approval fails with
   `E_COMMIT_FAILED`, WingFoil undoing its write, until the build is run. No commit skips it
   (`--no-verify`) except by the approver's ruling recorded in the plan. Rule 2's check by hand of
   the names stays. A worktree on a commit from before the hook runs none: its commits are checked
   by hand.
2. The hook recommended, not required.

**Q4, the plans' Steps:**
1. **A sentence in rule 5:** a plan's or a task's Steps cite rules 2 and 5 rather than restating
   their commands (rule 2 added beyond dl-059 C2, which names rule 5).
2. No rule.

**Q5, the evidence:**
1. **A new `repository-practice` rule 9:** a check's evidence a review or a gate relies on (each
   command, its exit, the counts, run ids, digests and the decisive output lines, or the report when
   the check writes one) is written into the element's Execution Notes, or the section its type
   gives its evidence (a pack-release's Validation, dl-054), or committed beside it, before the
   review, its local and scratch paths made relative or redacted as rule 2 asks (so the path rule of
   Q2 passes); a scratch folder holds nothing a review needs.
2. A sentence in `engine-practice` rule 5 (the review's record).
3. In `tooling-delivery`'s and `kanban-delivery`'s `review` phase, beside dl-039 R1.

**Q6, the version and the Precedence line:**
1. **`repository-practice` 1.6 → 1.7** (rules 2, 5 and 9; its Date set at the application and its
   opening paragraph naming rule 9 and this element, as dl-060 did for `engine-practice`) with
   `Precedence: governance`, its own paragraph after the `# ` title, as `engine-practice`'s: the
   class decides only between rules not comparable by strictness, and rule 2's obligations, which
   only add, are never loosened by it. dl-060 R6's register row drops `repository-practice`, five
   left.
2. Rule 2 split into a `custom/` directive of its own with `Precedence: security` (classes 1 … 3
   follow the subject, `AGENTS.md`), the rest `governance`.
3. The whole directive `security`, though its other rules (origin, CI, register, lines, corrections,
   determinism, chain) are not security.

**Q7, the register and dl-059:** no option: dl-059 C2 is settled by plan-101's close (a note on
dl-059); no register row exists for it (dl-059 D3) and none is added.

## Decision

The points below are **proposed**; they become rulings when the approver approves this element.

- **R1 — Q1, Option 1.**
- **R2 — Q2, Option 1.**
- **R3 — Q3, Option 1.**
- **R4 — Q4, Option 1.**
- **R5 — Q5, Option 1.**
- **R6 — Q6, Option 1.**
- **R7 — Q7** as stated.
- **R8 — Applied after approval** by plan-101's `apply`, through one tooling task under plan-101 (as
  plan-095's task-118), in one branch so that the rules come into force with the hook, merged
  `--no-ff` with the approver's OK, no pull request:
  - `.githooks/pre-commit` and `.githooks/commit-msg`; `npm run hooks:install` in `package.json`;
    the README;
  - tests of the hooks: the refusal when the compiled check is missing or stale, naming `npm run
    build`;
  - `check:texts`: the staged mode on the hook's index, the path rule, the message check, with tests
    written red first (dl-018 R2);
  - `.github/workflows/ci.yml`: the path rule on the lines and the commit messages the CI checks: on
    a branch the lines from the merge base (`--base origin/main`) and the messages of
    `origin/main..HEAD`; on `main` both over `$BEFORE..$AFTER`, with `tests/ci-workflow.test.ts`,
    which asserts the CI's `check:texts` steps;
  - `src/git.ts`'s `gitEnvironment` kept for the other tooling, `GIT_INDEX_FILE` kept in
    `check:texts`'s staged mode only;
  - `repository-practice` 1.7 as R2 … R6, rule 2 naming the hook's and the CI's path and message
    checks, each new sentence with its "In force since <the merge's date> (dl-061 R…)";
    `docs/owed-items.md`: dl-060 R6's row without `repository-practice`;
  - its flow as `tooling-delivery`'s steps hand-run under plan-101 (no `tooling-change` plan opens,
    so `workflow status` shows no new entry), its build review and dl-039's checks before
    `in-review`, SA-1 for `in-review → approved`;
  - after the merge, the hook installed in this clone; in the merge's packet, the approver's
    commands for the approver's clone, with Node through fnm, before the approver's next `memory
    approve`: `npm ci && npm run build && npm run hooks:install`;
  - a note on dl-059 at plan-101's close (R7);
  - `workflow list`, `lint`, `check:composition` and `check:texts` exit 0; `workflow status` read
    against `engine-practice` rule 9's table.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-09: written under plan-101 (`propose`), from its assessment and the approver's ruling of
  its outline.
- 2026-12-09: independent review (dl-017, `59e7ebc7`): approve after amendments; no blocker, one
  major (Q2's "the hook is the only prevention for `main`'s direct commits" restored), seven minor
  (Q1's caveats; Q2's reason for never building; Q5's link to the path rule; the hook's commands
  named; R8 naming `package.json`, `tests/ci-workflow.test.ts` and the hooks' tests; the CI's
  message check on a branch's range too; the directive's changes as R2 … R6 with their "In force
  since", rule 9 allowing a type's evidence section, the approver's install commands and the
  reads) and four nits (three restored or flagged; `security-secrets` information only, no change).
  All applied in the commit that records this note; the branch's messages and rule 9's section are
  beyond plan-101, flagged in the Context for the approver's `approve`. They change R8's scope: a
  re-review follows (`engine-practice` rule 6).
- 2026-12-09: re-review (`engine-practice` rule 6) of `e76f0a62`: approve after amendments; the
  findings applied; two minor (Q2's Option 1 naming the messages of every range, as R8 applies it;
  a branch's messages read over `origin/main..HEAD`, not the three-dot symmetric difference),
  applied in the commit that records this note; no further re-review, wording and precision within
  the scope already re-read.
- 2026-12-09: the review's amendments (`e76f0a62`) were written over a copy of the body taken
  while `draft`, so they set `status` back to `draft` by hand, against the rule that a state
  changes only through the CLI (`AGENTS.md`); kept in `c5c3408e`. Restored by a second `memory
  submit` (`draft → in-discussion`), the commit before this note; the body's text is as reviewed.
