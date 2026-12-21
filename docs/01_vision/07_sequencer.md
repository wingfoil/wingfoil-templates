# Sequencer — WingFoil-Templates

**Version:** 1.14
**Date:** 2026-12-21
**Status:** Approved
**Traces to:** [06_features.md](06_features.md), [05_journeys.md](05_journeys.md), [04_personas.md](04_personas.md)

---

## Rules

The sequencer follows the Lean Inception rules:

- a **wave** holds at most **3 features**;
- a wave holds at most **one high-uncertainty** feature;
- each wave builds on the previous ones, and ends in something that can be run or checked.

This repository has no repository-wide releases, because every pack is versioned on its own.
Waves are therefore grouped into **milestones**. A milestone ends in something a persona can use.
Wave ids (`W1`…) belong to this repository and are unrelated to WingFoil's own waves.

---

## Milestones at a glance

| Milestone | Goal | Waits for | Serves | Features |
|---|---|---|---|---|
| **M0 — Contract** | spec-001 and its schemas approved: the format, the catalog, compatibility. `wingfoil-release-intake` back in the configuration. | the pack-model rulings | Pack author, WingFoil maintainer | 12 |
| **M1 — Tooling** | one command composes and validates any pack against every compatible WingFoil release; the release process records its evidence; the catalog is browsable by people and agents. | M0 | Pack author, Agent | 11 |
| **M2 — Foundation** | the foundation packs `base` and `software` published with a first methodology, `methodology/scrum` (dl-022, plan-052). WingFoil UI, Benchmark and WingFoil adopt them when each is ready, Benchmark and UI between their own releases; Templates adopts at W10, with `methodology/kanban` (plan-052 ruling 7). | the WingFoil v0.3 formats, M1 | Governed-repository maintainer (primary), WingFoil maintainer (primary) | 5 |
| **M3 — First catalog (MVP)** | the first official catalog, published and validated, ready when WingFoil v0.4 installs packs, with `governance/feedback` and `governance/wingfoil-dogfood` published and this repository adopting `base`, `software` and `methodology/kanban` (W10), and the two optional pull-request packs published (W17), an offer this repository does not adopt (dl-049 D10). | M2, WingFoil v0.4 for J6–J7 | Adopter (primary from v0.4) | 10 |
| **M5 — Guided and directive-first adoption** | the guided initialization and the Directive First methodology published. | M3; for W16, the WingFoil release providing `pack-install` | Adopter | 2 (F4.10, F4.11) |
| **M4 — Community** | community catalog, contributions, download traffic. | M3, WingFoil dl-138 Q4 | Community contributor | 3 |

Every feature of `06_features.md` is assigned to exactly one wave, except F4.3, split between W9
(`scrum`) and W10 (`kanban`) and counted once, in M3 (see Notes). F2.7 was dropped in the features
review and is not sequenced.

---

## State of the waves

On 2026-12-21 (amendment 1.14). M0, M1 and M2 are reached; M3 is open.

| Wave | State | Closed by |
|---|---|---|
| W1 … W4 | done | plan-012 |
| W5 … W7 | done | plan-015 |
| W14 | done | plan-024 |
| W8 | done | plan-046, closing plan-041 … plan-047 |
| W9 | done | plan-052: `base` 2.0.1, `software` 1.0.0, `methodology/scrum` 1.0.0 (prel-003 … prel-005) |
| W10 | done | plan-098 (dl-059), the periodic retrospective: `methodology/kanban` 1.0.0 (plan-058, prel-006); the presets `classic-scrum` and `classic-kanban` (plan-070); `governance/feedback` 1.0.0 (plan-077, prel-007) and `governance/wingfoil-dogfood` 1.0.0 (plan-087, prel-008), their charters `active`; the pack release round, `base` 2.1.0 and `software`, `methodology/scrum`, `methodology/kanban` 1.1.0 (plan-090, prel-009 … prel-012); the WingFoil pin raised to 0.3.2 and the first inbox sync (plan-091); this repository's adoption of its packs (dl-055 … dl-057, plan-094) and the `tester` role (dl-058, plan-095): all done. Within the adoption: dl-049's `pack-ingest` run done (plan-096); the runner's adoption suspended (plan-097, F-056), out of W10; the periodic retrospective done (plan-098, dl-059) |
| W17 | in progress | F4.12 done: `governance/pull-request-merge` 1.0.0 published (plan-110, prel-013), its charter `active`, its presets `pull-request` and `kanban-pull-request` in the catalog, its own retrospective done (plan-114, dl-062); F4.13 `governance/pull-request-conversation` not started |
| W11 … W13, W15, W16 | not started | — |

Two releases fall outside a wave's close: `base` 1.0.0 within W8 (plan-044, prel-001) and `base`
2.0.0 between W8 and W9 (plan-049, prel-002).

The work outside the waves amends features already sequenced and opens no wave:

- the format 2 (`tensions`, the conditional part per entry, the `mcp` kind provisional; dl-024,
  dl-025, plan-063, plan-066, plan-067): F1.1, F1.2, F1.5, F1.6, F2.1, F2.8 and F3.5;
- a methodology's `delivery` contract (dl-026, dl-027, plan-047, plan-048): F1.4 and F3.5;
- `wingfoil-release-intake` automated where safe (dl-042, plan-065): F5.2;
- the CI sharded in two jobs per Node.js version (plan-068): F3.6.

## M0 — Contract (specification phase)

| Wave | Features | High unc. | Ends with |
|---|---|---|---|
| W1 — Manifest | F1.1 `pack.yaml` · F1.3 parameters · F1.7 JSON Schemas | — | a pack manifest that validates against its schema |
| W2 — Composition rules | F1.2 fragments and merge · F1.4 slots · F1.5 `format:` key | F1.2 | the merge order and the add-or-tighten rule written in spec-001, with examples |
| W3 — Catalog | F2.1 `catalog.yaml` · F2.2 tags · F2.3 digest | — | a catalog entry whose digest can be recomputed from the tag |
| W4 — Compatibility | F2.4 `compat.yaml` · F2.5 computed range · F5.2 `wingfoil-release-intake` | F2.4 | `compat.yaml` lists WingFoil 0.2.2 and the range of a pack can be computed |

## M1 — Tooling

Tooling work that waits for nothing in WingFoil.

| Wave | Features | High unc. | Ends with |
|---|---|---|---|
| W5 — Composer | F3.2 reference composer · F3.4 determinism check · F3.1 one validation command | F3.2 | a fixture pack composes twice into byte-identical files, through one command |
| W6 — Matrix and lint | F3.3 compatibility matrix · F3.5 lint rules · F3.6 CI | — | a fixture validates against pinned WingFoil releases, in CI |
| W7 — Release process | F5.1 evidence in `pack-release` · F5.4 feedback notes on publication · F5.3 line policy | — | a dry-run publication of a fixture pack produces tag, catalog entry and digest, and a feedback note when it changes a schema (dl-021 R1: no pack is bundled) |
| W14 — Browsable catalog | F2.8 browsable catalog · F2.9 search page | — | a fixture catalog is browsable in `CATALOG.md`, `catalog-index.json` and a search page built in the tests |

## M2 — Foundation

Starts when the approver confirms that the v0.3 formats are final.

| Wave | Features | High unc. | Ends with |
|---|---|---|---|
| W8 — Foundation packs | F4.1 `base` · F4.8 `software` · F6.2 parameters for every governed project · F1.6 AGENTS.md section | F1.6 | `base` validates with the parameters of every governed project, software or not; `software` with those of the four governed software repositories. The non-software projects are private: the tests use a generic non-software fixture, and the check against the real projects runs outside this repository and records only its outcome (dl-022 S6) |
| W9 — First publication | F4.3 `scrum` (`kanban` in W10) · F6.1 hand-adoption steps | — | **`base`, `software` and `methodology/scrum` published**, their hand-adoption steps checked on a project initialised by WingFoil's `init` (plan-052) |

## M3 — First catalog (MVP)

W17 runs after W10's close and after the `governance-evolution` plans of dl-059 C1 and C2, which
open no wave, still before W11 (see Notes); it is listed last by its id, as W14 is within M1, and
"first catalog complete" at W12 assumes it done.

| Wave | Features | High unc. | Ends with |
|---|---|---|---|
| W10 — Kanban, presets, dogfood and adoption | F4.3 `kanban` · F2.6 presets · F4.9 `governance/feedback` · F4.2 `governance/wingfoil-dogfood` | F4.9 | `methodology/kanban` published, a first preset for each methodology, `governance/feedback` published; this repository adopts `base`, `software` and `methodology/kanban`, its WingFoil pin raised and its feedback inbox synced (`wingfoil-cli` rule 7; dl-003 D10 as plan-052 ruling 7 reorders it) |
| W11 — Phases and blueprints | F4.5 `lean-inception`, `bdd-sbe` · F4.6 `web-service`, `cli-library` | — | every slot and blueprint of the first scope published |
| W12 — Stages and agent mode | F4.7 `prototype`, `production`, transition (run by the target stage's workflow, dl-021 R2) · F4.4 `agent-first` | F4.4 | **first catalog complete** |
| W17 — Pull requests | F4.12 `governance/pull-request-merge` · F4.13 `governance/pull-request-conversation` | F4.13 | both packs published, each with its preset, its `check:runs` on WingFoil's newest listed release and its offline end-to-end script with the fake forge, and a live run on a public sandbox repository recorded at its first release (dl-049 D6); F4.13's charter written once F4.12's is accepted (D8) |

## M5 — Guided and directive-first adoption

Ordered between M3 and M4; its id comes after M4's by number, as W14 is ordered within M1.

| Wave | Features | High unc. | Ends with |
|---|---|---|---|
| W15 — Directive First | F4.11 `methodology/directive-first`, with the `directive-first` preset | F4.11 | the pack and its preset published, validated across the compatibility matrix and run on the real engine (dl-032 E2–E4); waits for M3, after W10's `governance/feedback`, which the preset holds |
| W16 — Guided initialization | F4.10 `governance/guided-init`, with the `bootstrap` preset | F4.10 | the pack and its preset published, dl-032 E2 and the matrix run on the first release `compat.yaml` records providing `pack-install`; no work on the pack starts before that release |

## M4 — Community (later)

| Wave | Features | High unc. | Ends with |
|---|---|---|---|
| W13 — Community | F7.1 community catalog · F7.2 contribution model · F7.3 traffic metrics | F7.1 | a first community pack listed, with its contributor credited |

---

## Notes

- **The first publication is `base`, then `software` with `methodology/scrum`.** Every pack requires
  `base` (pack-model), `software` included (dl-022). `base` 1.0.0 was published within W8
  (plan-044) and 2.0.0 after it (plan-049); the first publication of `software` and of a methodology
  is W9's. `software` composes only with a methodology, so it is published with `methodology/scrum`
  (plan-046 ruling 6): F4.3 is the one feature split across two waves, `scrum` in W9 and `kanban` in
  W10 (plan-052).
- **The foundation packs also need a released WingFoil.** The `pack-compatibility` directive forbids
  publishing against an unreleased build. `base` and `software`, written in the v0.3 formats, can
  therefore be published only after WingFoil v0.3 is **released**, not merely when its formats are
  final. Authoring (W8) can start when the formats are final.
- **Where tooling tasks run.** The `tooling` phase of `sw-life-cycle` runs one delivery iteration
  per task with no pack, and `tooling-change` reopens it for later changes (decision 2 below).
- **W8 holds four features** (F4.1, F4.8, F6.2, F1.6), one over the rule of three: `software`
  joined W8 with dl-022 (1.4, plan-038), and W8 closed so (plan-046). It is kept as a recorded
  exception, not split after the fact. **W10 holds four too** (F4.3 `kanban`, F2.6, F4.9, F4.2),
  F4.9 joining it with dl-012, an exception the approver accepted on 2026-11-12.
- **W10's order** (the approver, 2026-11-12, 2026-11-13, 2026-11-23, 2026-12-03 and 2026-12-08): the
  presets, `governance/feedback`, `governance/wingfoil-dogfood`, then a pack release round (bug-011
  … bug-015's fixes, the `Precedence:` lines, the Memory templates' optional fields, the CHANGELOG's
  first line checked), then this repository's adoption, then the periodic retrospective, which
  closes W10. Within the adoption, after its `wingfoil-release-intake` (which raises the pin):
  dl-049's `rule`, `vision` and `hand-off` under `pack-ingest` (dl-050 D4). This repository's
  adoption of the runner shared by the approver's projects, placed there on 2026-12-03, is suspended
  (the approver, 2026-12-08, plan-097): WingFoil 0.3.2 cannot run a tooling task through the include
  the runner needs (F-056), and the approver chose the suspension over the runner for the ingests
  only (plan-097's Q3 (c)); it is planned anew on the register's trigger, and the periodic
  retrospective closes W10 without it. W10 closed with the periodic retrospective on 2026-12-09
  (plan-098, dl-059). The cycles of the two pull-request packs, W17's features, follow W10's close,
  before W11 (the approver, 2026-12-03, moving them out of W10's order), after the
  `governance-evolution` plans of dl-059 C1 and C2 (the approver, 2026-12-09, dl-059 E2); they are
  authored here, not adopted (dl-049 D10).
- **Between W17's two pack cycles,** after `governance/pull-request-merge`'s retrospective
  (plan-114, dl-062) and before `governance/pull-request-conversation`'s cycle, run the
  `governance-evolution` plans of dl-062 C1 (the agents' permissions: plan-115, dl-063,
  `repository-practice` 1.8, 1.9) and C2 (a push of `main` confirmed by `git ls-remote`:
  plan-116, dl-064, `repository-practice` 1.10). They open no wave: the register's trigger
  "between two waves" read as between two pack cycles, as the approver ruled with plan-115's
  outline (2026-12-19).

## Open questions for the sequencer review

1. **Order.** M0 → M1 → M2 → M3. The tooling (M1) comes before `base`, so that `base` is the first
   pack validated by the real command rather than by hand. Confirm?
2. **Where tooling tasks run.** The options:
   - **(a)** a `tooling` phase in `sw-life-cycle`, between specification and pack-delivery, that
     includes `kanban-delivery` for tasks with no pack;
   - **(b)** treat the tooling as a pseudo-pack charter.

   I recommend (a). It is a configuration change: one more pack-model ruling, then the change with a
   `version:` bump.
3. **`base` publication gate.** Confirm that `base` is published only after WingFoil v0.3 is
   released, as the `pack-compatibility` directive requires?

## Decisions from the sequencer review

Approver, 2026-10-06:

1. **Order M0 → M1 → M2 → M3**, with the tooling before `base`.
2. **Tooling tasks: option (a), re-runnable.**
   - A `tooling` phase in `sw-life-cycle`, between specification and pack-delivery, runs one
     `kanban-delivery` iteration per task with no pack.
   - For later changes to the tooling, a startable main workflow, `tooling-change`, includes the
     same loop. It follows the pattern of `pack-release`, which reopens a pack after `pack-cycle`.

   Checked on 2026-10-06 in a scratch clone with the pinned WingFoil 0.2.2: both declarations parse,
   and `workflow list` exits 0 with no warning. The change is ruled in the pack-model phase and
   applied afterwards, with a `version:` bump.
3. **`base` is published only after WingFoil v0.3 is released.** Authoring can start when the v0.3
   formats are final.

Amendment 1.6 (2026-11-12, plan-069), the first recorded here (1.1 … 1.5 are in the git history):
the state of the waves, the work outside them, W8's four features kept, W10's order, and the notes
on the first publication and on tooling's host corrected.

Amendment 1.7 (2026-11-13, plan-071): F4.9 in W10 (dl-012), its four features an exception; the
milestone M5 with W15 (F4.11, dl-013) and W16 (F4.10, dl-011); W10's order with the adoption;
the presets done (plan-070) in the state of the waves.

Amendment 1.8 (2026-11-23, plan-081): W10's order with dl-049's path under `pack-ingest` and the
two pull-request packs' cycles, after the intake that raises the pin (the approver, 2026-11-23).

Amendment 1.9 (2026-12-03, plan-096): W17 with F4.12 and F4.13 (dl-049 D9) in M3, in the MVP
(the approver, 2026-12-03); W10's order with the runner's adoption, the periodic retrospective
closing W10 after it, and W17 after W10's close, before W11 (the approver, 2026-12-03); the state
of the waves brought to 2026-12-03 (the register's row on W10's state).

Amendment 1.10 (2026-12-08, plan-097): the runner's adoption suspended, out of W10's order, and
the periodic retrospective closing W10 next (the approver, 2026-12-08); the state of the waves.

Amendment 1.11 (2026-12-09, plan-098): W10 closed by the periodic retrospective (dl-059); W17 after
the `governance-evolution` plans of dl-059 C1 and C2, still before W11 (the approver, 2026-12-09,
dl-059 E2); the state of the waves.

Amendment 1.12 (2026-12-19, plan-114): W17 in progress, F4.12 done (`governance/pull-request-merge`
1.0.0, plan-110; its retrospective, plan-114, dl-062 D4); the state of the waves.

Amendment 1.13 (2026-12-19, plan-115): the `governance-evolution` plans of dl-062 C1 and C2 run
between W17's two pack cycles, opening no wave (dl-063 R8); the state of the waves.

Amendment 1.14 (2026-12-21, plan-116): dl-062 C2's `governance-evolution` plan named in the Notes
(plan-116, dl-064, `repository-practice` 1.10), between W17's two pack cycles, opening no wave;
the state of the waves.
