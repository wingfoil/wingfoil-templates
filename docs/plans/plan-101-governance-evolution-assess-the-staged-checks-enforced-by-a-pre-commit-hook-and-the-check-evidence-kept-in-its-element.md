---
id: plan-101-governance-evolution-assess-the-staged-checks-enforced-by-a-pre-commit-hook-and-the-check-evidence-kept-in-its-element
type: plan
title: "governance-evolution assess: the staged checks enforced by a pre-commit hook and the check evidence kept in its element"
status: active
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
  at least twelve times after it came into force (§6), each fixed by a rewrap commit within seconds
  or minutes, and plan-097's Steps prescribed the `--base` run "before every commit", a misquote of
  rule 5 (§6, GOV-2); a machine restart lost scratch evidence twice, task-089's list digest and
  first local run and task-105's inventory (§2, GOV-5).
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
- **Evidence today:** dl-039 R1 asks the branch CI's run ids and job durations in the task's notes,
  and of the local checks only that each exits 0, not that its output is recorded; `check:release`
  writes its report outside the repository (dl-054), read into the pack-release's Validation;
  nothing says a check's output a review relies on is in the element before the review.
- **The register:** dl-060 R6's row (the `Precedence: <class>` line in the six other `custom/`
  directives, each at its next change) names `repository-practice`, which this change touches.
- **Commits through WingFoil 0.3.2:** `memory add`, `submit`, `approve` and `reject` commit with
  `git commit --only` on the element's paths, and `workflow finalize` with `--only --allow-empty`,
  never `--no-verify`: a `pre-commit` and a `commit-msg` hook run for them, git giving the hook a
  temporary index of exactly the committed paths (`GIT_INDEX_FILE`; an empty diff for `finalize`);
  today's `check:texts` does not read it: `src/git.ts`'s `gitEnvironment` drops every `GIT_*`
  variable, so it reads `.git/index`, refusing a `commit --only` for an unrelated line already
  staged and missing the lines of a `commit -a` or of a `commit -- <path>` not added first (tried on
  a scratch repository); a refusal fails the command (`E_COMMIT_FAILED`) and WingFoil undoes its
  write. So a hook in the approver's clone runs on every approval, and blocks it if it cannot run.
- **Where a hook path lives:** `core.hooksPath` is in a clone's shared config, so once set it
  applies to every worktree of the clone, each resolving a relative path from its own root (tried on
  a scratch repository); a worktree on a commit from before `.githooks/` runs no hook, silently;
  `dist/` is per worktree.
- **`main` takes direct commits:** plans, decision-logs and approvals commit to `main` with no
  branch CI before them, and `main` refuses a force-push: a path the CI finds there is already
  published and stays in history.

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
   - **Q1, the hook's mechanism.** Recommended: (a) a versioned `.githooks/` folder, activated once
     per clone by `git config core.hooksPath .githooks` run by a script (`npm run hooks:install`),
     documented in the README's "Working in this repository"; no dependency added (the built-in
     `security` directive's review of a dependency before adding it, rule 3's audit), the path
     shared by every worktree of the clone. *Alternatives:* (a′) the same folder, set by `npm`'s
     `prepare` script (guarded outside a git checkout and in the CI), which installs the hook with
     no step to forget, the approver's clone included, at the cost of `npm ci` changing the clone's
     git config as a side effect and a guard for the CI (the value is the same each time, the config
     shared by the clone); (a) is recommended for keeping a change of git config a visible step,
     Q3's duty then resting on that step; (b) a hook manager as a development dependency (a new
     dependency to review, pin and audit); (c) no hook, the rule kept by discipline (the twelve
     slips).
   - **Q2, what the hook checks.** Recommended: (a) `pre-commit` runs `check:texts` on the staged
     diff, reading the index git gives the hook (its staged mode keeping `GIT_INDEX_FILE`, and
     `GIT_DIR` and `GIT_WORK_TREE` when git sets them; the task's tests covering `commit --only`
     with another path staged, `commit -- <path>`, `commit -a` and `--allow-empty`), and gains a
     second rule, local and scratch paths in the lines a diff adds to any text file (the patterns,
     their exemptions and tests set by the task's Design, the private names left to rule 2's check
     by hand); `commit-msg` runs the same path rule on the message (added beyond C2, which names the
     staged `check:texts` and a privacy check); the CI runs both rules on its ranges, the commit
     messages of `main`'s pushed range included (`git log $BEFORE..$AFTER`; added beyond C2): on a
     branch it prevents a leak reaching `main`, on `main` it only detects one already published,
     answered by a correction commit, the leak staying in history, so the hook is the only
     prevention for `main`'s direct commits; the hook never builds: when the compiled check is
     missing, or older than its sources (the checker's own files and those it imports,
     `tsconfig.json` and `package-lock.json`, the list set by the task's Design), it refuses the
     commit, naming `npm run build`, so that a refusal is about the commit or a build not yet run,
     and an edit elsewhere in `src/` asks for none (a build compiles the working tree, starts by
     deleting `dist/`, and writes output even when it fails); it needs `node` on the PATH (through
     fnm in this repository's shells). *Alternatives on the build:* (ii) a separate compile of the
     checker and its imports only, with no clean, into its own folder, its failure refusing the
     commit and saying so; (iii) the hook running `npm run build`, refused for the reasons above.
     *Alternatives:* (b) the hook as a shell `grep` beside `check:texts`, not run by the CI; (c)
     only the staged `check:texts`, privacy left by hand.
   - **Q3, the duty.** Recommended: rule 5 and rule 2 name the hook as the way their checks run
     before a commit: every role that commits here installs it in every clone it commits from, the
     approver's included, where it then runs on every `memory approve`, `reject` and `finalize`:
     that clone needs `npm ci`, Node through fnm and `npm run build` when the hook asks for it, and
     otherwise an approval fails with `E_COMMIT_FAILED`, WingFoil undoing its write, until the build
     is run; no commit skips it (`--no-verify`) except by the approver's ruling recorded in the
     plan; the check by hand of rule 2's names stays; a worktree on a commit from before the hook
     runs none and its commits are checked by hand. *Alternative:* the hook recommended, not
     required.
   - **Q4, the plans' Steps.** Recommended: a sentence in rule 5: a plan's or a task's Steps cite
     rules 2 and 5 rather than restating their commands (plan-097's misquote the case; rule 2 added
     beyond C2, which names rule 5). *Alternative:* no rule; the next plans simply do it.
   - **Q5, the evidence (GOV-5).** Recommended: a new `repository-practice` rule 9: a check's
     evidence a review or a gate relies on (each command, its exit, the counts, run ids, digests and
     the decisive output lines, or the report when the check writes one) is written into the
     element's Execution Notes, or committed beside it, before the review, its local and scratch
     paths made relative or redacted as rule 2 asks (so the path rule of Q2 passes); a scratch
     folder holds nothing a review needs (the restarts of task-089 and task-105). *Alternatives:*
     (b) a sentence in `engine-practice` rule 5 (the review's record); (c) in `tooling-delivery`'s
     and `kanban-delivery`'s `review` phase beside dl-039 R1.
   - **Q6, the version and the Precedence line.** Recommended: `repository-practice` 1.6 → 1.7
     (rules 2, 5 and 9; its Date; its opening paragraph naming rule 9), and its `Precedence:
     governance` line (dl-060 R6's row: this directive's next change), its own paragraph after the
     `# ` title, as `engine-practice`'s: the class decides only between rules not comparable by
     strictness, and rule 2's privacy obligations, which only add, are never loosened by it; the
     register row drops `repository-practice`, five left. *Alternatives:* (b) rule 2 split into a
     `custom/` directive of its own with `Precedence: security`, since classes 1 … 3 follow the
     subject (`AGENTS.md`), the rest `governance`; (c) the whole directive `security`, though its
     other rules (origin, CI, register, lines, corrections, determinism, chain) are not security.
   - **Q7, the register and dl-059.** No option: dl-059 C2 settled by this plan's close (a note on
     dl-059); no register row exists for it (dl-059 D3).
3. **The application** (`apply`), after the ruling. Recommended: (a) one tooling task (the next
   number `memory add` gives) under this plan, as plan-095's task-118: the hook
   (`.githooks/pre-commit`, `.githooks/commit-msg`), `hooks:install`, `check:texts`'s path rule with
   its tests (red first, dl-018 R2), the CI's message check, the README, and `repository-practice`
   1.7 with the register row, in one branch, so that the rules come into force with the hook
   (`--no-ff` merge with the approver's OK, no pull request); its flow as `tooling-delivery`'s steps
   hand-run under this plan, its review and dl-039's checks before `in-review`, SA-1 for `in-review
   → approved`. plan-100's inventory expected C2's task in a hand-run `tooling-change` plan;
   plan-095's precedent keeps it under this plan, so no `tooling-change` plan opens and `workflow
   status` shows no new entry (only this run, `engine-practice` rule 9's `governance-evolution` row
   from `approve`). *Alternative:* (b) the directive applied under this plan first, the task after,
   the rule then in force before its hook exists.
4. **The checks** (dl-017, dl-039): this plan's review before the outline's gate; the decision-log's
   before `approve`; the task's body, build and close reviews; this plan's close review before
   `memory submit`.

## The approver's rulings

On 2026-12-09, on `e0dd631e`, "come raccomandi" (as recommended): points 1 … 4 as recommended;
the decision-log's questions proposed as recommended: Q1 (a) `.githooks/` and `hooks:install`; Q2
(a) the staged check on the hook's index, the path rule, `commit-msg`, the CI's ranges and
messages, the hook never building; Q3 the duty in every clone, the approver's included; Q4 the
Steps citing rules 2 and 5; Q5 rule 9, the evidence in the element; Q6 1.7 and `Precedence:
governance`; Q7; point 3 (a), one tooling task under this plan. The approver also asked, on the
same day, that the bug of the audit warning (step 1's note) be opened through `bug-ingest`.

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
- **Gates:** the outline (done, `e0dd631e`), the decision-log (done, `4d0cafaa`), the task's
  approval (done, `708cc043`), the merge (done, `b03168e5`).
- **Done when:** the decision-log is ruled and applied, the hook merged and installed, dl-059's note
  written, this plan `done`, the next plan named.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-09: the body's first commit (`448c727b`) wrapped the frontmatter's `id` and `title`
  (the rewrap of a long line), unwrapped at once; neither `lint` nor `check:texts` reads a broken
  frontmatter, `workflow status` showed it (the plan not listed).
- 2026-12-09: independent review (dl-017) of `448c727b` and its fix, WingFoil 0.3.2's commits and
  a relative `core.hooksPath` tried on a scratch repository: approve after amendments; no blocker,
  three major (WingFoil's commits run the hook, the approver's approvals included, now stated and
  Q3 covering the approver's clone; on `main` the CI only detects a published leak, now stated in
  Q2; copied evidence redacted of local paths, Q5), seven minor (Q1's dependency cited to
  `security` and rule 3, not rule 7; the `prepare` alternative added; a stale `dist/` rebuilt by
  the hook; the hook path shared by a clone's worktrees; the additions beyond C2 marked; point 3
  reconciled with plan-100's expectation; Q6's split alternative) and two nits (dl-039 R1's local
  checks not recorded; "seconds or minutes"). All applied in the commit that records this note.
  Q2, Q3 and Q5 change: a re-review follows (`engine-practice` rule 6).
- 2026-12-09: re-review (`engine-practice` rule 6) of `9c9133a0`, the checker run as a hook and the
  build tried on a scratch repository and a throwaway worktree: approve after amendments; the
  twelve findings fixed; two major (the staged check reads `.git/index`, not the index git gives
  the hook: Q2 keeps `GIT_INDEX_FILE`, the task's tests named; rebuilding inside the hook compiles
  the working tree and deletes `dist/` first: Q2's hook never builds, refusing a missing or stale
  check, two alternatives listed, Q3 naming what the approver's clone needs), three minor (Q1's
  (a′) restated on the facts; the hook's need of `node` on the PATH; this record). All applied in
  the commit that records this note. Q2 and Q3 change again: a second re-review follows (rule 6).
- 2026-12-09: second re-review (rule 6) of `7e1c4e02`: approve; the five findings fixed; the
  staleness test by modification time sound after a checkout or a pull (a changed source is
  always newer); one minor (any `src/` edit read as stale: the sources narrowed to the checker's
  files and imports, the claim reworded) and one nit (the approver's build "when the hook asks for
  it"), applied in the commit that records this note; no further re-review, wording and scope
  clarifications that change no decision.
- 2026-12-09, step 1: `main`'s CI on plan-100's last push (`f6816dfd`): run 48278797711 `success`,
  `validate (22.12.0, 1)` 18 min 43 s, `(22.21.0, 1)` 11 min 57 s, `(22.12.0, 2)` 5 min 28 s,
  `(22.21.0, 2)` 6 min 23 s (none over the shards row's 22 minutes); Pages 48278797873 `success`.
  One warning of the root tree's audit (dl-035), new since run 48261345536: `minimatch` 11.0.3,
  forced by the override of bug-009's row, under GHSA-cf2h-pxjq-68xw (high), GHSA-c859-jr93-m5j4
  and GHSA-hqmv-qgp3-jx75 (moderate), fixed in 11.0.8 and later (11.0.12 the latest; `eslint`
  10.16.0 and `@eslint/config-array` 0.23.7 ask `^11.0.5`). No open bug covers it: a bug is due
  within a day (`repository-practice` rule 3), through `bug-ingest`, reported to the approver.
- 2026-12-09: step 1 done: the outline ruled (`0e9636c8`), this plan submitted (`e26ba53e`),
  `assess` finalized (`bfd95a5a`). Step 2, `propose`: dl-061 added bound to the run, its body
  (`848dab73`), submitted `draft → in-discussion` (`59e7ebc7`); its review and re-review recorded
  in its notes (`e76f0a62`, `c5c3408e`). Two points beyond the ruled outline, flagged in dl-061's
  Context for the approver's `approve`: the CI's message check on a branch's range too, and rule
  9's evidence allowed in the section an element's type gives it. Beside this run, plan-102
  (`bug-ingest`, bug-018) runs on the audit warning of step 1's note, as the approver asked.
- 2026-12-09: correction (`repository-practice` rule 6) of step 1's note: the audit warning is not
  "new since run 48261345536"; that run and every run of `main` since 46727714557 (`e052648d`,
  2026-12-01) carry it, the earlier read having looked at one job's annotations only (plan-102's
  review); plan-097 had read it as covered by the register's `minimatch` row, which rule 3 does
  not allow (bug-018 › Observed).
- 2026-12-09: dl-061 approved by the approver (`4d0cafaa`, `in-discussion → ready`): step 3 done;
  the run read complete at once (W-20). Step 4, `apply`: task-120 added, its Context and
  Acceptance (`f3aba4e5`), reviewed and re-reviewed (its notes, `42746da1`, `0d5eda60`), submitted
  `draft → pending` (`5be4a80e`); the backlog gate is the approver's.
- 2026-12-09: step 4 done. task-120's backlog approved by the approver (`d5370e0e`); its Design
  (`bfb19474`), started (`4b3c9ace`), the interfaces stubbed (`69bc724b`), red by the tester
  (`32ddd42d`, `fd57a912`, `ec2da43c`), built (`d7316a63` … `fd7d0169`), its build reviewed and
  re-reviewed with the amendments red first (`dcee11d5` … `316cc42a`), dl-039's checks (branch CI
  run 48307428007 `success`, `validate:publication` and the golden tree on Node.js 22.21.0),
  `in-review` (`3e117169`), the approver's SA-1 (`708cc043`), merged with the approver's OK
  (`b03168e5`), `main`'s CI run 48312894994 `success`, `done` (`657e68ea`); the evidence in
  task-120's notes (rule 9). The hooks are installed in this clone and its main checkout built. One
  proposal beyond criterion 5 handed to the approver at SA-1, not applied: a `pre-merge-commit`
  hook, for the lines of a merge git completes by itself.
- 2026-12-09: a register trigger met. The row of the CI's shards rebalanced (`docs/owed-items.md`,
  dl-059 C3, owner claude) is triggered by "the next tooling task touching `ci.yml`": task-120
  touched it (two step names), without rebalancing; its shard 1 stayed under the row's 22 minutes
  (19 min 12 s at most, run 48312894994). Reported to the approver at this close: the rebalancing is
  owed as a `tooling-change` plan.
- 2026-12-09, close: dl-059's note written (C2 settled, Q7). The next plans: W17's charter of
  `pack-governance-pull-request-merge` (dl-059 E2, the sequencer's order); beside it, as the
  approver orders them, bug-018's fix and the shards' rebalancing, each a `tooling-change` plan of
  its own (`engine-practice` rule 2).
- 2026-12-09: close review (dl-017) of `63c547c6`: approve after amendments; four minor, two nits,
  none changing a decision, a rule or a scope. Applied in the commit that records this note: the
  Handoff's gates logged done; the register's shards row records its trigger met by task-120 (Source
  and Trigger); a row for the `pre-merge-commit` proposal, which the approver did not rule at SA-1
  (owner approver); the privacy check of the branch's diff recorded below; step 2's second submit
  added: dl-061's status set back by hand and submitted again (`1c54cc68`, recorded at `8df57e4b`).
  Not applied: a note of application on dl-061 (optional; dl-059's note carries it, as dl-060's
  precedent). No re-review (`engine-practice` rule 6).
- 2026-12-09: the privacy check (`repository-practice` rule 2) of task-120's branch diff
  (`b03168e5^1..b03168e5^2`) and of this plan's commits on `main` (`f6816dfd..HEAD`), lines and
  messages: no local path (the only matches are the rule's own patterns and placeholders such as
  `/home/<segment>` and `/tmp/x`), no session or transcript, no private or coordinating project; the
  approver's identity only in WingFoil's `Approver:` trailers of its approve commits.
