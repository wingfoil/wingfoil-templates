---
id: plan-097-governance-evolution-assess-the-runner-shared-by-the-approver-s-projects-adopted-by-this-repository
type: plan
title: "governance-evolution assess: the runner shared by the approver's projects adopted by this repository"
status: draft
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
2)` 5 min 18 s, `(22.21.0, 1)` 13 min 21 s, `(22.21.0, 2)` 4 min 35 s, none over 25 minutes;
Pages 47143260394 `success`.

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
- **What exists for this repository:** a configuration prepared with the runner's package (one
  line `trunk` on `main`; Claude on two tiers for the developers, Codex on two tiers as the
  reviewer agent; launches allowed for `kanban-delivery`, `tooling-delivery`, `adr-ingest`,
  `bug-ingest` and `decision-log-ingest`; `push: false`; merges `--no-ff`). It predates dl-058 and
  the adoption: no `tester` tier or scope, no engine run of `engine-practice` rule 1 beyond those,
  no `role_scope` for `tester`.
- **The example adapters:** Claude headless with `--output-format stream-json --verbose`, `output:
  none` and `usage.from: none` on WingFoil 0.3.x, so the journal records every tool, MCP call and
  command; `--output-format json` would lose them. The catalog ships no agent adapter today.
- **On this machine:** Claude Code 2.1.334 (the adapters' `verified_with`) and `codex-cli` 0.171.0.
- **What it meets here:** `engine-practice` rule 7 (every commit carries the approver's git
  identity, by discipline, until the author question is reopened after WingFoil v0.4), while the
  runner has each step's commit authored by the agent (the approver's ruling of 2026-11-18 for the
  approver's projects); rule 4's gate packets, which the runner's notices carry; the hand-run
  workflows of rule 3 (`pack-cycle`, `pack-release`, `pack-delivery`), which the runner cannot run;
  dl-058's `tester` (writes `tests/` and the task's file, no read of `dist/` or of the runner's
  own scripts); this repository's lint, `check:texts`, tests and Pages, which must leave the
  runner's files alone, and its catalog, which must never ship them.

## The outline (`assess`)

1. **The run.** This plan is added with `memory add` and its fields edited by hand (F-038); the
   decision-log is added bound to the run (`memory add --workflow <this plan> --step
   governance-evolution.propose`); `apply` reads complete at `approve` (W-20) and this plan closes
   by `memory submit` (W-21), as plan-095 did.
2. **The questions,** each with options and a recommendation (the approver rules the outline):
   - **Q1 — Version.** (a) `runner-1.2.13`, the latest tag, its digest checked; (b) wait for
     1.2.14. *Recommended: (a)*; a later version comes by the guide's patches, through a task.
   - **Q2 — Agents.** (a) as prepared: Claude for the developers' roles (`claude-opus` high,
     `claude-sonnet` intermediate), Codex as the reviewer agent (`codex-sol`, `codex-terra`), a
     reviewer from another vendor serving dl-017's independence; (b) Claude for every role. Each
     agent in `team.agents` with an email WingFoil accepts and `approval_authority: false`.
     *Recommended: (a).*
   - **Q3 — What the runner runs.** (a) as prepared: the task loops (`kanban-delivery`,
     `tooling-delivery`) and the ingests (`adr-ingest`, `bug-ingest`, `decision-log-ingest`); the
     plan-level runs (`governance-evolution`, `pack-ingest`, `wingfoil-release-intake`,
     `retrospective-periodic`) and the hand-run workflows stay with the interactive agent; (b)
     (a) plus the plan-level engine runs. *Recommended: (a)*, widened by a later decision once the
     pilot has run.
   - **Q4 — Whose identity.** (a) the runner's steps authored by the agent's identity, rule 7
     amended for them, the interactive work unchanged until the author question is reopened;
     (b) the approver's identity for every commit, the runner configured so. *Recommended: (a)*,
     the approver's ruling of 2026-11-18 for the approver's projects; WingFoil refuses the approval
     verbs to an agent identity, which enforces what rule 7 holds by discipline.
   - **Q5 — Roles and scopes.** (a) `tester` added (intermediate tier; `sources_read_only` with
     `reviewer` and `qa`; `read_deny` `dist/` and the runner's scripts, dl-058's common core; its
     writes `tests/` and the task's file); the other tiers as prepared; (b) as prepared, `tester`
     later. *Recommended: (a).*
   - **Q6 — Files in a public repository.** (a) the common files at the root (`scripts/runner/`,
     `scripts/checks/`, `scripts/lib/`), the machine files omitted (no timer: the approver starts
     `--watch` by hand); `config/runner.yaml` committed; the line's checkout and worktrees in a
     git-ignored `config/runner.local.yaml`; `notices.paths: relative`; `docs/notices.md`; the
     lint, `check:texts`, the tests, Pages and the catalog leaving those files alone; (b) the
     machine files too, with a systemd timer. *Recommended: (a).*
   - **Q7 — Gates.** (a) a runner notice is the gate's packet of rule 4, the approver deciding by
     `gate.mjs` or WingFoil's verbs as the notice prints; SA-1 and SA-2 unchanged; `push: false`,
     `main` pushed by the approver; rule 4 amended to say so; (b) packets in chat as today, the
     notices only signals. *Recommended: (a).*
   - **Q8 — Living with the interactive agent.** (a) the runner works only on its line's clone
     and worktrees, the interactive agent on the main checkout; one element is never in both; a
     task the runner holds is named in its plan; (b) the runner alone, the interactive agent only
     for the plan-level runs. *Recommended: (a).*
   - **Q9 — Budget and pilot.** (a) a provisional weekly budget for `--doctor`, then a pilot task
     in the next plan, a small tooling row of the register owned by claude, which sets the
     measured budget and tries the Kanban `review` steps (untried on this repository); (b) the
     pilot inside this plan's task. *Recommended: (a).*
   - **Q10 — The directive.** (a) a custom directive `runner` (`Precedence: governance`):
     the line, the home, the notices, the coexistence of Q8, the commands the approver runs, what
     the runner never does; `engine-practice` amended for Q4 and Q7; (b) the rules in
     `engine-practice` alone. *Recommended: (a).*
3. **The decision-log** (`propose`): Q1 … Q10 as ruled, its actions numbered (R1 …).
4. **The task** (`apply`): one `tooling-delivery` task, its red phase by `tester` where a criterion
   is red-first (dl-018; the runner's own tests come with its files): the guide's steps 2 … 5a and
   7 and 8, `--doctor` `ok` on `trunk` with the provisional budget, and the dry run's proposed step
   read; dl-039's checks and the branch CI.

## Steps

On `main`. Before every commit, the privacy check (`repository-practice` rule 2) and `npm run
check:texts -- --base origin/main`; after every commit under `.wingfoil/`, `docs/memory/` or
`docs/plans/`, `npm run -s wingfoil -- workflow list` and `npm run lint` exit 0. Files staged by
name.

1. **`assess`, this plan:** an independent review (dl-017), amended; the outline ruled by the
   approver; submitted (`draft → active`) and `assess` recorded with `workflow finalize`.
2. **`propose`:** the decision-log added bound to this run (point 1), its body committed,
   submitted (`draft → in-discussion`), reviewed and amended.
3. **`approve`:** the approver given the `memory approve` command (with `cd`, `--reason` and the
   full id) or `memory reject`; a reject goes back to `propose`.
4. **`apply`:** point 4's task, as ruled.
5. **Close:** the task `done` after `main`'s CI on its merge; the register's rows (the runner's
   row closed, the pilot's opened); the close review; `memory submit` (this plan `active → done`);
   the next plan named (the pilot's).

## Handoff

- **claude (facilitator of `assess`, `propose` and `apply`):** steps 1, 2, 4 and 5; never `memory
  approve` or `memory reject`, never a decision of `gate.mjs`. No pull request.
- **Reviewers (subagents):** this plan; the decision-log; the task; the close. Each record: the
  verdict, the count per severity, what was applied, or not and why.
- **The approver:** rules the outline (Q1 … Q10); rules the decision-log; prepares the runner's
  home where it needs the approver's shell; pushes `main`.
- **Gates:** the outline (open), the decision-log (open), the task's approvals (open).
- **Done when:** the decision-log is ruled and applied, `--doctor` `ok`, the register's rows as
  ruled, this plan `done`, the pilot's plan named.

## Execution Notes
