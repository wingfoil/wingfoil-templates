---
id:
plan-101-governance-evolution-assess-the-staged-checks-enforced-by-a-pre-commit-hook-and-the-check-evidence-kept-in-its-element
type: plan
title: "governance-evolution assess: the staged checks enforced by a pre-commit hook and the check
evidence kept in its element"
status: draft
workflow: "governance-evolution"
phase: "assess"
tags: ["governance","checks","privacy"]
---

## Context

dl-059 C2, the second of the next plans the periodic retrospective named (dl-059 E2), after C1's
plan-100 (closed at `f6816dfd`, dl-060): GOV-2 with GOV-5, "the staged checks enforced and the
evidence kept". A change of this repository's `.wingfoil/` is a governance change, so it runs
through `base`'s `governance-evolution` (`engine-practice` rule 1): `assess` (this plan), `propose`
(the decision-log), `approve` (the approver), `apply`. As plan-100, this plan was added with `memory
add` and its `workflow` and `phase` edited by hand (F-038, rule 1). `main` at `f6816dfd` (plan-100's
`active → done`), pushed by the approver; its CI read in step 1.

**The inventory** (read on `f6816dfd`):
- **What dl-059 C2 asks:** "a pre-commit hook kept in the repository (the staged `check:texts`, a
  privacy check for local paths), installed by a documented command, a tooling task under the
  decision-log; plans' Steps citing `repository-practice` rule 5 rather than restating it; a check's
  evidence copied into its element before the review, not left in a scratch folder".
- **Why (the inventory of 2026-12-09):** rule 5's staged `check:texts` was skipped before a commit
  at least twelve times after it came into force (§6), each fixed by a rewrap commit within minutes,
  and plan-097's Steps prescribed the `--base` run "before every commit", a misquote of rule 5 (§6,
  GOV-2); a machine restart lost scratch evidence twice, task-089's list digest and first local run
  and task-105's inventory (§2, GOV-5).
- **The rules today** (`repository-practice` 1.6): rule 2, the privacy check, by hand on the staged
  diff's added lines and the commit message, before every commit (no local or scratch path, no
  private repository or project, no intermediary session); rule 5, `npm run check:texts` on the
  staged diff before every commit, the commit waiting for its exit 0, and the CI running it on every
  branch against its merge base and, on `main`, on the pushed range (`ci.yml`, `--base origin/main`
  and `--range`). Nothing enforces either locally: the repository has no hook (no `.githooks/`, no
  `core.hooksPath`, no hook manager among its dependencies).
- **`check:texts`** (`src/check-texts.ts`, task-102): reads one diff, the staged one by default
  (`--cached`), `--base <ref>` or `--range <a>..<b>`; one rule, the 100-character lines of Markdown
  (rule 5's exemptions); compiled to `dist/`, so it needs `npm run build` and a changed
  `src/check-texts.ts` runs only once rebuilt.
- **The privacy check is by hand:** private project names cannot be listed in the repository without
  naming them, so only the generic part (local and scratch paths) can be scripted; the names stay
  the human and agent check of rule 2.
- **Evidence today:** dl-039 R1 asks the branch CI's run ids and job durations and the local checks'
  exits in the task's notes; `check:release` writes its report outside the repository (dl-054), read
  into the pack-release's Validation; nothing says a check's output a review relies on is in the
  element before the review.
- **The register:** dl-060 R6's row (the `Precedence: <class>` line in the six other `custom/`
  directives, each at its next change) names `repository-practice`, which this change touches.
- **Commits through WingFoil:** `memory add`, `submit` and the approver's `approve` and `reject`
  commit with git; whether a pre-commit hook runs for them (and so for the approver's own commits)
  is to be tried by the task.

**No wave opens here** (dl-020): no tech-spec is built on.

## Proposed outline (ruled by the approver before `submit`)

Each point with a recommendation.

1. **The run, on the engine,** as plan-100's: this plan carries the whole run; `workflow finalize`
   records `assess` once this plan is `active`; the decision-log is added bound to the run (`memory
   add --type decision-log --workflow <this plan's id> --step governance-evolution.propose`), its
   `created` evidence completing `propose` once it is `in-discussion`; the approver's `memory
   approve` completes `approve`; `apply` reads complete at `approve` (W-20, `engine-practice` rule
   9's row); this plan closes by `memory submit` (W-21).
2. **One decision-log** (the next number `memory add` gives), through `propose`, its body committed
   before `submit`, reviewed and amended while `in-discussion`. Its questions, with the proposal
   recommended:
   - **Q1, the hook's mechanism.** Recommended: (a) a versioned `.githooks/` folder, activated per
     clone by `git config core.hooksPath .githooks` run by a script (`npm run hooks:install`),
     documented in the README's "Working in this repository"; no dependency added
     (`repository-practice` rule 7's pinned, declared tooling), the path read per worktree (a
     relative `core.hooksPath` is resolved from each working tree's root). *Alternatives:* (b) a
     hook manager as a development dependency installed by `npm`'s `prepare` (a new dependency to
     pin and audit, run in the CI's `npm ci` too); (c) no hook, the rule kept by discipline (the
     twelve slips).
   - **Q2, what the hook checks.** Recommended: (a) `pre-commit` runs `check:texts` on the staged
     diff, which gains a second rule, local and scratch paths in the lines a diff adds to any text
     file (the patterns, their exemptions and tests set by the task's Design, the private names left
     to rule 2's check by hand); `commit-msg` runs the same path rule on the message; the CI runs
     both rules on its ranges, the commit messages of `main`'s pushed range included, so a commit
     made without the hook is still caught; the hook fails, naming `npm run build`, when the
     compiled check is missing. *Alternatives:* (b) the hook as a shell `grep` beside `check:texts`,
     not run by the CI; (c) only the staged `check:texts`, privacy left by hand.
   - **Q3, the duty.** Recommended: rule 5 and rule 2 name the hook as the way their checks run
     before a commit: every role that commits here (the agent included, in every clone and worktree
     it commits from) installs it, and no commit skips it (`--no-verify`) except by the approver's
     ruling recorded in the plan; the check by hand of rule 2's names stays. *Alternative:* the hook
     recommended, not required.
   - **Q4, the plans' Steps.** Recommended: a sentence in rule 5: a plan's or a task's Steps cite
     rules 2 and 5 rather than restating their commands (plan-097's misquote the case).
     *Alternative:* no rule; the next plans simply do it.
   - **Q5, the evidence (GOV-5).** Recommended: a new `repository-practice` rule 9: a check's
     evidence a review or a gate relies on (each command, its exit, the counts, run ids, digests and
     the decisive output lines, or the report when the check writes one) is written into the
     element's Execution Notes, or committed beside it, before the review; a scratch folder holds
     nothing a review needs (the restarts of task-089 and task-105). *Alternatives:* (b) a sentence
     in `engine-practice` rule 5 (the review's record); (c) in `tooling-delivery`'s and
     `kanban-delivery`'s `review` phase beside dl-039 R1.
   - **Q6, the version and the Precedence line.** Recommended: `repository-practice` 1.6 → 1.7
     (rules 2, 5 and 9; its Date; its opening paragraph naming rule 9), and its `Precedence:
     governance` line (dl-060 R6's row: this directive's next change), its own paragraph after the
     `# ` title, as `engine-practice`'s: the class decides only between rules not comparable by
     strictness, and rule 2's privacy obligations, which only add, are never loosened by it; the
     register row drops `repository-practice`, five left. *Alternative:* `Precedence: security`, for
     rule 2, though the directive's other rules (origin, CI, register, lines, corrections,
     determinism, chain) are not security.
   - **Q7, the register and dl-059.** No option: dl-059 C2 settled by this plan's close (a note on
     dl-059); no register row exists for it (dl-059 D3).
3. **The application** (`apply`), after the ruling. Recommended: (a) one tooling task (the next
   number `memory add` gives) under this plan, as plan-095's task-118: the hook
   (`.githooks/pre-commit`, `.githooks/commit-msg`), `hooks:install`, `check:texts`'s path rule with
   its tests (red first, dl-018 R2), the CI's message check, the README, and `repository-practice`
   1.7 with the register row, in one branch, so that the rules come into force with the hook
   (`--no-ff` merge with the approver's OK, no pull request); its flow as `tooling-delivery`'s steps
   hand-run under this plan, its review and dl-039's checks before `in-review`, SA-1 for `in-review
   → approved`. *Alternative:* (b) the directive applied under this plan first, the task after, the
   rule then in force before its hook exists.
4. **The checks** (dl-017, dl-039): this plan's review before the outline's gate; the decision-log's
   before `approve`; the task's body, build and close reviews; this plan's close review before
   `memory submit`.

## Steps

On `main` for this plan's and the decision-log's commits; on the task's branch for its work. Before
every commit, `repository-practice` rules 2 and 5; after every commit under `.wingfoil/`,
`docs/memory/` or `docs/plans/`, `engine-practice` rule 9's reads (`workflow list`, `lint`,
`check:composition` exit 0; `workflow status` against the known-noise table). Files staged by name.

1. **`assess`, this plan:** `main`'s CI on plan-100's last push read; an independent review
   (dl-017), amended; the outline ruled by the approver; submitted (`draft → active`) and `assess`
   recorded with `workflow finalize`.
2. **`propose`:** the decision-log added bound to this run (point 1), its body committed, submitted
   (`draft → in-discussion`), reviewed and amended.
3. **`approve`:** the approver given the `memory approve` command (with `cd`, `--reason` and the
   full id) or `memory reject`; a reject goes back to `propose`.
4. **`apply`:** point 3, as ruled: the task added, its body reviewed, built red first on its branch,
   its build reviewed, dl-039's checks, `in-review`, the approver's SA-1, the merge with the
   approver's OK, `main`'s CI read, the task `done`.
5. **Close:** dl-059's note (Q7); the close review; `memory submit` (this plan `active → done`, the
   run closed); the next plan named (W17's charter of `pack-governance-pull-request-merge`, dl-059
   E2).

## Handoff

- **claude (facilitator of `assess`, `propose` and `apply`; developer and tester of the task):**
  steps 1, 2, 4 and 5; never `memory approve` or `memory reject`, never a `workflow finalize` of an
  approver's phase. No pull request.
- **Reviewers (subagents):** this plan; the decision-log; the task's body, build and close; this
  plan's close. Each record: the verdict, the count per severity, what was applied, or not and why
  (`engine-practice` rule 5).
- **Gates as packets** (`engine-practice` rule 4): each gate handed as one packet; a re-review when
  an amendment changes a decision, a rule or a scope (rule 6).
- **The approver:** rules the outline (Q1 … Q7's recommendations); rules the decision-log
  (`approve`); the task's `in-review → approved` (SA-1); the merge's OK; pushes `main`.
- **Gates:** the outline (open), the decision-log (open), the task's approval (open), the merge
  (open).
- **Done when:** the decision-log is ruled and applied, the hook merged and installed, dl-059's note
  written, this plan `done`, the next plan named.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
