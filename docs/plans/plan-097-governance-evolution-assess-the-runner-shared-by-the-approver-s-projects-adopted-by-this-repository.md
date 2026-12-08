---
id: plan-097-governance-evolution-assess-the-runner-shared-by-the-approver-s-projects-adopted-by-this-repository
type: plan
title: "governance-evolution assess: the runner shared by the approver's projects adopted by this repository"
status: active
workflow: "governance-evolution"
phase: "assess"
tags: ["governance","runner","agents"]
---

## Context

The register's row on the runner shared by the approver's projects, its trigger plan-096's close:
the approver ruled on 2026-12-03 that this repository adopts the runner after dl-049's `pack-ingest`
run and before the pull-request packs' charters, and conducts the adoption itself (plan-096 ›
Context). The runner launches each workflow step as a headless agent run on a line's own clone,
records a signed journal, opens a notice for each gate, and leaves every approval to the approver
(`gate.mjs`, WingFoil's approval verbs). Adopting it changes `.wingfoil/` (the agents, `paths.runs`,
a directive), so it runs through `base`'s `governance-evolution`, one run for one decision-log
(`engine-practice` rule 1). The periodic retrospective closing W10 follows it (the sequencer 1.9).

**`main`'s CI before this plan** (`repository-practice` rule 3): `93b96146`, plan-096's close,
pushed by the approver; CI 47143260467 `success`, `validate (22.12.0, 1)` 13 min 39 s, `(22.12.0,
2)` 5 min 18 s, `(22.21.0, 1)` 13 min 21 s, `(22.21.0, 2)` 4 min 35 s, none over 25 minutes,
its one warning annotation the root tree's dl-035 advisory, which the register's `minimatch` row
covers; Pages 47143260394 `success`.

**Inventory.**
- **The runner:** the latest tag `runner-1.2.13`, its manifest 18 entries (14 common files, 4 of
  the machine, which a project may omit), its digest checked by `manifest.mjs --digest`; 1.2.14
  in development, not tagged. The adoption guide's steps: (1) WingFoil at least 0.3.2, met since
  plan-091; (2) the common files at the repository's root and `config/runner.yaml`, the machine
  paths in a git-ignored `config/runner.local.yaml` and `notices.paths: relative` for a public
  repository; (3) the adapters in `.wingfoil/agents/custom/`, the lines' agents in `team.agents`
  with their emails, `paths.runs` in `dna.yaml`; (4) `docs/notices.md` with its markers; (5) the
  line's clone and its `npm ci`; (5a) the runner's home, a dedicated clone where no agent works,
  matching `paths.trusted_ref`; (6) a provisional weekly token budget, a pilot task, then the
  measured budget, and `--doctor` until `ok`; (7) a dry run; (8) the `runner` directive.
- **What exists for this repository:** a configuration prepared with the runner's package at
  runner 1.1.1, never updated: one line `trunk` on `main`, its checkout and worktrees as machine
  paths inline; the agent `claude` for the developers' roles on two Claude adapters, the agent
  `codex` as the reviewer on two Codex adapters, Codex's sandbox with network access; launches
  allowed for the task loops (`kanban-delivery`, `tooling-delivery`) and three ingests;
  `push: false`; merges `--no-ff`; `schedule_minutes` and `notify-send`;
  `weekly_token_budget: null`. It has no `life_cycle` (a key of 1.2.13), no `notices.paths`,
  `loop` or `agents`, and no `tester`; on `trunk` the runner owns any run started on `main`'s
  first-parent history, whatever its root.
- **The example adapters:** Claude headless with `--output-format stream-json --verbose`, `output:
  none` and `usage.from: none` on WingFoil 0.3.x, so the journal records every tool, MCP call and
  command; `--output-format json` would lose them. The catalog ships no agent adapter today.
- **On this machine:** Claude Code 2.1.334 (the adapters' `verified_with`) and `codex-cli` 0.171.0.
- **What it meets here:**
  - **The engine.** The runner launches only the frontier steps of engine runs. Here the task loops
    (`kanban-delivery`, `tooling-delivery`) are hand-run (`engine-practice` rules 1 and 3, dl-058
    Q3), so as configured it has nothing to run; on `trunk` it owns every open run started on
    `main`'s first-parent history: plan-010's stale `decision-log-ingest` (its `capture` on the
    frontier) and every `governance-evolution` run, which it tries to end once complete, where
    WingFoil refuses `workflow end` on a plan without `waiting` (W-20, W-21).
  - **Identity.** The runner authors each step's commit as the step's agent and its own commits as
    the line's agent, with no setting to change it (the approver's ruling of 2026-11-18), while
    `engine-practice` rule 7 has every commit carry the approver's identity, by discipline, until
    the author question is reopened after WingFoil v0.4. WingFoil 0.3.2 refuses the approval verbs
    to any identity that is not a member holding `approver`; it does not consult `team.agents`, so
    an agent whose email equals a member's would pass.
  - **Two writers of `main`.** The runner commits notices, submits, finalizes and `--no-ff` merges
    on its line clone's `main`, the interactive agent on the main checkout's; `push: false` leaves
    the line's `main` and its task branches unpushed, so dl-039's branch CI has no one to run it.
    The guide pushes a line's work from the runner's home, which is then levelled with
    `origin/main`, or the line holds.
  - **This repository's rules.** The common files are verbatim (the manifest's digest) and name
    private projects in seven of them (`repository-practice` rule 2); they are `.mjs`, not
    TypeScript (adr-002), five import `js-yaml`, not a dependency here (adr-003, `check:pins`), and
    ESLint would lint them; `docs/notices.md`, which the runner commits, carries lines over 100
    characters (`check:texts` on `main`'s range); `runner.test.mjs` runs in no script or CI; every
    addition to `.wingfoil/` is recorded in `composition.yaml` (dl-055 A7, `check:composition`);
    the runner's checks run only when bound in `.wingfoil/workflows/bindings.yaml`, which this
    repository lacks; `Bash(npm run:*)` would let a step run `publish:pack` (rule 7).
  - **dl-058's `tester`.** Claude's read deny is best-effort (`git show`, `npm run`, `node --test`
    still read); Codex is checked only after the step.

**Risks.** The agents run as the approver's operating-system user, with its SSH keys and `gh`
credentials, which can push to this public repository's `main` (the guide's accepted limit);
Codex receives no deny list before a step, and a network-enabled sandbox; 1.2.14 brings fixes not
in 1.2.13 (Codex's account apps and connectors disabled, a pipe-to-shell refusal, the stop file
out of the checkout); `journal.stream: full` keeps what an agent saw, secrets included; the Kanban
`review` steps and the gate windows are untried on this repository.

## The outline (`assess`)

1. **The run.** This plan is added with `memory add` and its fields edited by hand (F-038); the
   decision-log is added bound to the run (`memory add --workflow <this plan> --step
   governance-evolution.propose`); `apply` reads complete at `approve` (W-20) and this plan closes
   by `memory submit` (W-21), as plan-095 did.
2. **The questions,** each with options and a recommendation (the approver rules the outline):
   - **Q1 — Version and upstream.** (a) `runner-1.2.13`, Codex off until 1.2.14; (b) the first tag
     that has 1.2.14's fixes and what Q3, Q6 and Q8 ask upstream (neutral names in the common
     files; a run excluded from the line's ownership; `workflow end` limited to the runs the runner
     launches, or a plan without `waiting` closed by `memory submit`, W-21), asked of the runner's
     maintainers now. *Recommended: (b)*; this plan's decision-log then waits for that tag only in
     its task.
   - **Q2 — Agents.** (a) the agents `claude` (the line's) and `codex` (the reviewer's) in
     `team.agents`, each email distinct from every member's and `approval_authority: false`;
     without `agents: team`, which would give each agent one adapter and the reviewer step to the
     first agent holding `reviewer`, so the line's tiers and `reviewer_agent: codex` stay; Codex's
     network access off; `claude` keeps `reviewer` for the
     interactive reviews; dl-017 R1 amended so that the runner's reviewer step, another vendor's
     agent whose writes are checked after the step, counts as the item loop's review, the
     independent subagent reviews of plans and elements unchanged; (b) Claude for every role.
     *Recommended: (a).*
   - **Q3 — How a task reaches the engine.** (a) each tooling task as a `tooling-change` run
     started on the engine (plan by `memory add`, F-038), the runner owning its `tooling-delivery`
     include. Tried on 0.3.2: the run reads `deliver` current with every past tooling task as an
     iteration (93), since `tooling-change`'s `where` has no status filter; so it needs
     `tooling-change` v5 with a status entry filter, a new task's `plan` record made by `memory add
     --workflow <plan> --step tooling-delivery.plan` (or `workflow adopt`), and Q1 (b)'s end, as
     the run stays open while `--watch` runs; tried again on a throwaway branch before the
     decision-log, and if 0.3.2 cannot run it, (c); (b) `templates-life-cycle` started on the
     engine, its past phases adopted, `pack-delivery` still hand-run (W-17); (c) the runner kept for
     the ingests only until a WingFoil release runs these includes. *Recommended: (a)*, with
     `engine-practice` rules 1 and 3 amended for it.
   - **Q4 — Whose identity.** (a) the runner's commits by the agents' identities, rule 7 amended
     for them, the interactive work unchanged until the author question is reopened; (b) no
     adoption until the identity is configurable. *Recommended: (a).*
   - **Q5 — Roles and scopes.** (a) `tester` added (intermediate tier; `sources_read_only` with
     `reviewer` and `qa`; `read_deny` `dist/` and the runner's scripts, dl-058's core, best-effort
     as above); `scripts/` and `config/` added to `dna.yaml`'s `paths`; (b) `tester` later.
     *Recommended: (a).*
   - **Q6 — Files and this repository's rules.** (a) the common files at the root (`scripts/`),
     the machine files omitted (the approver starts `--watch` by hand); `config/runner.yaml`
     committed, `config/runner.local.yaml` git-ignored, `notices.paths: relative`;
     `docs/notices.md`; an exception to adr-002 for the runner's `.mjs` files and `js-yaml` pinned
     in `devDependencies` (adr-003, through `adr-ingest`); ESLint, the catalog, Pages and
     `validate:publication` leaving them alone; `docs/notices.md` exempted from `check:texts`
     (a red-first change of `src/check-texts.ts`); `runner.test.mjs` run by CI; the composition
     record and `check:composition` for every addition; the private names removed upstream (Q1
     (b)); (b) the same, with rule 2 exempting the manifest's files instead of the upstream change.
     *Recommended: (a).*
   - **Q7 — Gates and checks.** (a) a runner notice is rule 4's gate packet, the approver deciding
     by `gate.mjs` or WingFoil's verbs as it prints; SA-1 and SA-2 unchanged; the runner's checks
     bound in `bindings.yaml` (`commit-trailers`, `red-tests-untouched`, `tests`,
     `governance-valid`, `ids-unique`) by the task; `publish:pack`, tags and activations denied to
     a step by the directive and the permissions; (b) packets in chat as today, the notices only
     signals, no binding. *Recommended: (a).*
   - **Q8 — `main`, pushes and the open runs.** (a) the line on `main`, one writer at a time: while
     `--watch` runs the interactive agent commits only on its own branches; the approver pushes the
     line's `main` and its task branches from the runner's home (the branch CI of dl-039) and
     levels the home after each push; plan-010 closed (its `capture` stays held with dl-007, a
     ruling the approver deferred; 1.2.13 cannot exclude it otherwise); a plan-level run started
     on `main` closed by `memory submit` before `--watch` runs, until Q1 (b)'s end, except Q3
     (a)'s `tooling-change` runs, which need it; the dry run of point 4 will propose ending this
     plan's own run, complete from `approve` (W-20); (b) the line on its own
     branch `runner/trunk`, merged into `main` by the approver; (c) dl-039's branch CI waived for a
     runner task, `main`'s CI after the merge standing in. *Recommended: (a)*, plan-010 closed.
   - **Q9 — Budget and pilot.** (a) a provisional weekly budget for `--doctor`, then a pilot task
     in the next plan (a small tooling row of the register owned by claude), which sets the
     measured budget and tries the Kanban `review` steps; (b) the pilot inside this plan's task.
     *Recommended: (a).*
   - **Q10 — The directive.** (a) a custom directive `runner` (`Precedence: governance`): the
     line, the home, the notices, Q8's writer rule, the approver's commands, what a step never
     does; `engine-practice` amended for Q3, Q4 and Q7; (b) the rules in `engine-practice` alone.
     *Recommended: (a).*
3. **The decision-log** (`propose`): Q1 … Q10 as ruled, its actions numbered (R1 …), after Q3 (a)'s
   try.
4. **The task** (`apply`): one `tooling-delivery` task, its red phase by `tester` where a criterion
   is red-first (dl-018): the guide's steps 2 … 5 and 8, Q6's and Q7's changes, dl-039's checks and
   the branch CI; then, after its merge is pushed (the home must match `origin/main`), the
   approver's home (5a), `--doctor` `ok` on `trunk` with the provisional budget and the dry run's
   proposed step read, recorded in the task.

## The approver's rulings

On 2026-12-08, on `a371b358`, "come raccomandi": point 1 as written; Q1 (b), Q2 (a), Q3 (a), Q4 (a),
Q5 (a), Q6 (a), Q7 (a), Q8 (a) with plan-010 closed, Q9 (a), Q10 (a). The order of 2026-12-03 stays:
the periodic retrospective closing W10 follows the runner's adoption.

On 2026-12-08, after Q3 (a)'s try (Execution Notes), "Sospendi, retro prima": the adoption is
suspended; this plan closes with `propose` not run, no decision-log added; the register's row stays
open with a new trigger; the periodic retrospective closes W10 next (the sequencer 1.10). Q3's ruled
fallback, (c), is not taken: the approver chose the suspension. Q8's "plan-010 closed" lapses with
it: plan-010 stays open, on `engine-practice`'s known-noise row.

## Steps

On `main`. Before every commit, the privacy check (`repository-practice` rule 2) and `npm run
check:texts -- --base origin/main`; after every commit under `.wingfoil/`, `docs/memory/` or
`docs/plans/`, `npm run -s wingfoil -- workflow list`, `npm run lint` and `npm run
check:composition` exit 0. Files staged by name.

1. **`assess`, this plan:** an independent review (dl-017), amended; the outline ruled by the
   approver; submitted (`draft → active`) and `assess` recorded with `workflow finalize`.
2. **`propose`:** Q3 (a)'s try on a throwaway branch; the decision-log added bound to this run
   (point 1), its body committed, submitted (`draft → in-discussion`), reviewed and amended.
3. **`approve`:** the approver given the `memory approve` command (with `cd`, `--reason` and the
   full id) or `memory reject`; a reject goes back to `propose`.
4. **`apply`:** point 4's task, as ruled, once the tag of Q1 exists.
5. **Close:** the task `done` after `main`'s CI on its merge and after `--doctor` and the dry run;
   the register's rows (the runner's row closed, the pilot's opened); the close review; `memory
   submit` (this plan `active → done`); the next plan named (the pilot's).

## Handoff

- **claude (facilitator of `assess`, `propose` and `apply`):** steps 1, 2, 4 and 5; never `memory
  approve` or `memory reject`, never a decision of `gate.mjs`. No pull request.
- **Reviewers (subagents):** this plan; the decision-log; the task; the close. Each record: the
  verdict, the count per severity, what was applied, or not and why.
- **The approver:** rules the outline (Q1 … Q10) and the decision-log; asks the runner's
  maintainers what Q1 (b) needs; after the task's merge is pushed: the line's clone and its `npm
  ci`, the runner's home (5a), whose first run creates the signed ledger in the state directory;
  starts and stops `--watch`; decides by `gate.mjs`; pushes from the home and levels it; pushes
  `main`.
- **Gates:** the outline (open), the decision-log (open), the task's approvals (open).
- **Done when:** the decision-log is ruled and applied, `--doctor` `ok`, the register's rows as
  ruled, this plan `done`, the pilot's plan named.

## Execution Notes

- 2026-12-03: independent review (dl-017) of `ae97122b`, the runner's package and code read
  against this repository: request changes; one blocker (the task loops hand-run, so the runner
  as configured has nothing to run: Q3 rewritten, with a try before the decision-log), nine major
  (`trunk` owning plan-010 and ending `governance-evolution` runs against W-21; two writers of
  `main` with `push: false`; dl-039's branch CI left undone; Q4 (b) not configurable, and an agent
  email equal to a member's passing the approval check; no Risks; the private names in the
  verbatim files; adr-002, adr-003 and ESLint; the composition record; `docs/notices.md` against
  `check:texts`), six minor (the prepared configuration described too favourably; adapters named
  for agents, `agents: team` and dl-017 R1 against a Codex reviewer; the runner's checks unbound
  and `publish:pack` open; the read deny best-effort; the approver's actions and their order;
  `runner.test.mjs` run nowhere) and three nits (who authors which commit and the refusal by
  membership; the CI's warning annotation, now in Context; the task branch's full id,
  `task_branch: task/{id}`, left to the task). Applied in the commit that records this note: the
  inventory restated, a Risks paragraph, Q1 … Q10 rewritten (Q1 (b) upstream, Q3's engine path, Q8's
  writers and pushes, Q6's rules), the outline's points 3 and 4, the Steps (`check:composition`, the
  try, the order after the push) and the Handoff (the approver's actions). A re-review follows
  (`engine-practice` rule 6).
- 2026-12-03: re-review (`engine-practice` rule 6) of `5b0fbc24`, Q3 (a) tried on a throwaway
  branch: approve after amendments; the nineteen findings fixed (nit 18 left to the task); three
  major (Q3 (a) launching 93 steps on finished tasks without a status filter; Q8's closing rule
  against Q3 (a)'s open run and this plan's own; `agents: team` ignoring the tiers and
  `reviewer_agent`), three minor (`life_cycle` already a key and the ownership by first-parent
  history; plan-010 not excludable in 1.2.13; the nit count of the first review's record) and two
  nits (`js-yaml` in `devDependencies`; seven files, not eight, naming private projects), all
  applied in the commit that records this note. No further re-review: the amendments bring the
  options in line with the code read by the re-review, and the approver rules them next.
- 2026-12-08: the outline ruled by the approver (above); this plan submitted and `assess` recorded
  next.
- 2026-12-08: Q3 (a) tried on a throwaway branch of `38081201`, WingFoil 0.3.2: `tooling-change` v5
  with `where: { pack: "", status: [draft … approved] }` reads `deliver` complete with no element
  matched (vacuous), so an open run reads complete before its first task; a task added after it
  becomes an eligible iteration, but `tooling-delivery.plan`'s `created` evidence cannot be had:
  `memory add --workflow <plan> --step tooling-delivery.plan` is refused (the step is on the
  frontier only once the task exists), and `workflow adopt` of the task records it on the instance
  (`created`) while the step still reads "missing: created", `finalize` refusing a phase that
  completes from its evidence. Without `memory.add` in `plan`, the 93 past tasks read as entered
  (their states pass `plan` and `design`) and their `red` steps return to the frontier. So 0.3.2
  cannot run a tooling task through `tooling-change` as the runner needs: Q3 falls back to (c), as
  ruled; the approver is asked whether the adoption goes on on that footing.
- 2026-12-08, close. The approver's ruling of 2026-12-08 applied: the register's runner row restated
  (its source with this plan; its trigger a WingFoil release that runs a tooling task through an
  `iterate_over` include, F-056 answered, and a runner tag with Q1 (b)'s asks, then a new plan's
  `governance-evolution` run, its `assess` recorded on this plan's ruled outline, re-checked, then
  `propose`) and a row of its own for Q1 (b)'s asks, owed by the approver; W-22 in the known
  behaviours (F-056); the sequencer 1.10 (the adoption suspended, the periodic retrospective closing
  W10 next); a note on dl-049 (its hand-off's order); F-056 with its ledger row (the try's outputs,
  `tests/wingfoil-feedback.test.ts` 6 of 6). The run: `assess` complete, `propose` current and not
  run, closed by this plan's `memory submit` (W-21), so it leaves `workflow status`. `check:texts --
  --base origin/main`, `workflow list`, `lint` and `check:composition` exit 0. The gates: the
  outline done (ruled 2026-12-08); the decision-log's and the task's not opened (suspended); Steps 2
  … 5 and "Done when" superseded by the ruling. The privacy check of the diff from `6a8432dd`: no
  local path, no scratchpad, no session or transcript, no project name. Next plan: the periodic
  retrospective, `retrospective-periodic`, which closes W10. `main` pushed by the approver; its CI
  read by the next plan.
- 2026-12-08: close review (dl-017) of `c9e52832..50db0b94`, the try reproduced on a throwaway
  worktree: approve after amendments; no blocker, three major (F-056 without a known-behaviours
  entry, now W-22; the stage-close log of the gates missing; the privacy check of the diff not
  recorded), seven minor (the form `workflow next` prints, now in F-056's outputs; F-056's link to
  W-17 restated through F-054; F-056's base commit and the `where` not filtering entered
  iterations; the register row's source section and Q1 (b)'s asks split into a row the approver
  owns; the resumption restated as a new run's `assess`; the sequencer's condition aligned with
  the register and Q3 (c) declined; the rulings on Q3 (c) and Q8's plan-010), three nits (dl-049's
  note on the charter plans' numbers and both notes of 2026-12-03; W-21 for an abandoned run; a
  stray blank line and F-056's ids marked as the throwaway branch's). All applied in the commit
  that records this note; no re-review: the amendments change no ruling, scope or behaviour.
