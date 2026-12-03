# Features — WingFoil-Templates

**Version:** 1.8
**Date:** 2026-12-03
**Status:** Approved
**Traces to:** [05_journeys.md](05_journeys.md), [03_is-isnot.md](03_is-isnot.md), [01_product-brief.md](01_product-brief.md) §8

---

Feature ids are `F<area>.<n>`. Each feature traces to the journey step that asks for it (`J1.4` is
journey J1, step 4).

The review columns follow Lean Inception's technical and business review:

- **Value:** business value, High / Medium / Low.
- **Effort:** technical effort, High / Medium / Low.
- **Unc.:** uncertainty, meaning how well the solution is understood. High / Medium / Low.

An uncertainty of **H** marks a feature whose solution is not yet known. It needs a spike, a
decision in the pack-model phase, or a decision of WingFoil.

---

## F1 — Pack format

Specified in spec-001; the schemas are the contract with the WingFoil CLI.

| ID | Feature | Journey | Value | Effort | Unc. |
|---|---|---|---|---|---|
| F1.1 | **`pack.yaml` manifest:** id, axis, slot, version, `formats` and `requires_capabilities`, `requires` and `conflicts` with semver ranges, contents, parameters; at format 2, `tensions` and the conditional part per entry, each entry with its `with` (spec-001 §6.2, §6.5). | J1.3, J6.1 | H | M | M |
| F1.2 | **Fragments:** pieces of `dna.yaml`, `roles.yaml`, `memory.yaml` and `workflows.yaml` that are merged in a defined order. The merge rule for Memory state machines is "add or tighten, never remove". The `mcp` kind is provisional until a released WingFoil reads it (spec-001 §7.8, O16; dl-024). | J1.3, J5.3 | H | H | **H** |
| F1.3 | **Parameters** `{{name}}`: typed, each with a default, and with no project values inside packs. Path and id parameters accept the project's tokens (`{release}`, `{scope}`). | J2.2, J6.2 | H | M | M |
| F1.4 | **Slots:** each slot is included by name. `sw-life-cycle` includes `inception`, `specification`, `delivery` and `end-of-life`, and the methodology's `delivery` includes both `release` and `retrospective`, directly or through its own sub-workflows, the phase including `release` iterating over the releases in development or releasing (dl-003 D4, D11; dl-026 D1, D2; dl-027 D1). A phase pack fills a slot by shipping the workflow of that name. Slots exist only in a composition with `software` (dl-022 S3). | J1.3, J6.1 | H | M | M |
| F1.5 | **`format:` key** on every file a pack ships, and on this repository's own files (`pack.yaml`, catalog, compat, presets, transitions), per WingFoil dl-149. `pack.yaml` and `catalog.yaml` are at format 2, the v1 schemas frozen, each file read by the schema of its `format` (spec-001 §5). | J4.1, J3.1 | H | L | M |
| F1.6 | **AGENTS.md section** (`agents_section`): a pack contributes text inside a marked region and never ships the file itself. `base`'s section states the precedence of the directives' classes, and each directive's first line its class (spec-001 §10.1; dl-025 D2). | J2.4, J5.1 | M | L | **H** |
| F1.7 | **JSON Schemas** for every file kind above, published under `schema/`. | J1.3, J1.4 | H | M | L |

## F2 — Catalog and distribution

| ID | Feature | Journey | Value | Effort | Unc. |
|---|---|---|---|---|---|
| F2.1 | **`catalog.yaml`:** axes, packs, published versions with commit, digest, formats, capabilities and the computed WingFoil range; at format 2 a version entry records `pack_format` and copies the conditional entries (spec-001 §11). | J3.1, J6.1 | H | M | L |
| F2.2 | **Tag per pack version**, never moved or deleted. | J1.7, J3.2 | H | L | M |
| F2.3 | **Pack digest:** sha256 over a canonical listing of the pack's files. The procedure (ordering, line endings, exclusions) is fixed in spec-001. | J1.7, J3.2 | H | L | M |
| F2.4 | **`compat.yaml`:** for each WingFoil release, the formats it reads and the capabilities it provides. The vocabulary belongs to WingFoil (its capabilities query, WingFoil dl-177); until WingFoil publishes it, this repository holds a provisional one, `pack-install` and `workflow-engine`, and records a capability only when a release's CHANGELOG names the feature or command behind it (dl-021 R4). | J4.1, J6.3 | H | L | **H** |
| F2.5 | **Computed WingFoil range** in the catalog, derived from `compat.yaml`. It is never written by hand. | J1.6, J3.1 | M | L | L |
| F2.6 | **Presets:** named combinations, organized by the adoption profiles (personas §2). | J6.1 | M | L | L |
| ~~F2.7~~ | ~~**Release assets.**~~ Dropped in the features review: versions are not published as GitHub Release assets. | brief §8 | — | — | — |
| F2.8 | **Browsable catalog:** README standard, generated `CATALOG.md`, `catalog-index.json`, `llms.txt` (dl-014, spec-002); at format 2 the index carries `conditional_parts`, `tensions` and `pack_format`, and a README "Combines with care" (spec-002 §2.1, §3.2, §3.3). | J1.1, J6.1, J7.1 | H | M | L |
| F2.9 | **Catalog search page** on GitHub Pages, built from the index (dl-014, spec-002 §5). | J6.1 | M | M | L |

## F3 — Validation tooling

| ID | Feature | Journey | Value | Effort | Unc. |
|---|---|---|---|---|---|
| F3.1 | **One validation command**, run locally and in CI. It runs schema checks, composition, the compatibility matrix and determinism, in one pass. | J1.4, J1.5 | H | M | L |
| F3.2 | **Reference composer:** composes a set of packs into a `.wingfoil/`, so that packs can be validated before WingFoil can install them. | J1.4 | H | H | **H** |
| F3.3 | **Compatibility matrix:** each composition is validated with the oldest and the newest compatible WingFoil release, each installed pinned and in isolation. Validation means `workflow list`, `dna show` and `directives list`, with exit 0 and no warning, and `check:runs`, with a scenario for every `main`, and the adoption run once per `init` template for a pack with install steps (dl-032 E3). | J1.4, J4.2 | H | M | M |
| F3.4 | **Determinism check:** two compositions from a clean state must be byte-identical. | J1.4 | H | L | L |
| F3.5 | **Lint rules:** no empty phases (actions and produces declared), includes by name, no contradictions between overlays, no project values, no secrets; per entry and by format, the stricter-wins heuristic and the declared tensions' coverage (dl-025 D1, D6), a methodology's `delivery` includes (`life-cycle-includes`, dl-026 D3), the waiver wording as a review list (spec-001 §18; plan-066 ruling 4). | J5.2, J5.3 | H | M | M |
| F3.6 | **CI:** the validation runs on every pull request and every publication. | J1.5 | M | L | L |

## F4 — Pack content (official catalog)

| ID | Feature | Journey | Value | Effort | Unc. |
|---|---|---|---|---|---|
| F4.1 | **`base`:** the core of every project governed by WingFoil, software or not (dl-022 S1, S2): the Memory types `decision-log`, `task` and `plan`; the workflows `decision-log-ingest`, `retrospective` and `governance-evolution`; the generic directives (traceability, doc-versioning, security-secrets, the sources of claims); the DNA and roles fragments; the path and id parameters. | J2, J5 | H | H | M |
| F4.2 | **`governance/wingfoil-dogfood`:** the feedback channel to WingFoil and the known behaviours of the pinned CLI, built on F4.9. | J2, J5 | M | L | L |
| F4.3 | **Methodologies:** `scrum`, `kanban`. | J6.1 | H | M | L |
| F4.4 | **`team-mode/agent-first`:** depends on WingFoil's agent work (notes T9). | J6.1 | M | M | **H** |
| F4.5 | **Phase packs:** `inception/lean-inception`, `specification/bdd-sbe`. | J6.1 | M | M | L |
| F4.6 | **Blueprints:** `web-service`, `cli-library`. The `service` Memory type is renamed, because it clashes with WingFoil dl-088. | J6.1 | M | M | M |
| F4.7 | **Stages:** `prototype`, `production`, and the transition `prototype-to-production`. A stage is an overlay: the project moves by a pack update of the `stage/*` overlay, whose workflow runs the transition (dl-021 R2, WingFoil dl-178). | J8 | M | M | M |
| F4.8 | **`software`:** the software foundation layer, composed right after `base` (dl-022 S3): the Memory types `adr`, `tech-spec`, `bug`, `release` and `release-line`; `adr-ingest`, `bug-ingest`, and `sw-life-cycle` with its slots and their defaults; the `determinism` directive; the release id parameters. Every phase pack requires it; a methodology's `delivery` exists only with it. | J2, J5 | H | M | M |
| F4.9 | **`governance/feedback`:** installable, configurable feedback capture, triage and routing into the governance (dl-012). | J5, J10 | H | M | **H** |
| F4.10 | **`governance/guided-init`:** one guided workflow from intent to a reconfigured WingFoil, for any governed project, with the `bootstrap` preset (dl-011). | J10 | H | M | **H** |
| F4.11 | **`methodology/directive-first`:** directives drive methodology, workflows, agents and verification (dl-013). | J5, J6, J10 | H | H | **H** |
| F4.12 | **`governance/pull-request-merge`:** an optional pack; an item reaches its integration branch through a pull request merged with a merge commit, never squash or rebase, its gate in CI checking the item's WingFoil approval and finalize on the PR's head; a forge approval is a signal, never a WingFoil approval (dl-049 D1, D2, D5). | J5, J6, J7 | M | M | M |
| F4.13 | **`governance/pull-request-conversation`:** an optional pack on F4.12; the pull request as a conversation with the agents: a member's comment launches the current phase's role, the comment committed to the run's ledger first, the PR's projection read-only, the `/wf` commands (dl-049 D1, D3). | J5, J6, J7 | M | H | **H** |

## F5 — Release process

| ID | Feature | Journey | Value | Effort | Unc. |
|---|---|---|---|---|---|
| F5.1 | **`pack-release` with evidence:** commands, WingFoil versions and exit codes are recorded in the element (already configured). | J1.6 | H | L | L |
| F5.2 | **`wingfoil-release-intake` workflow:** updates `compat.yaml`, rechecks the active packs, and opens a task for each migration (journeys review); it starts the periodic retrospective at its close (`retrospective-start`, dl-029). It is automated where safe (dl-042): a daily detection (`intake.yml`), a prepared patch (`intake:prepare`) and a verified or guided report. | J4 | H | L | L |
| F5.3 | **Line policy:** one living line before WingFoil 1.0; lines N and N-1 after it. | J4.3, J7.1 | M | L | M |
| F5.4 | **Feedback notes on publication:** a note for every schema change; no pack is bundled in WingFoil, so a publication needs no note of its own (dl-021 R1). | J1.7 | M | L | L |

## F6 — Adoption (until the CLI installs packs)

| ID | Feature | Journey | Value | Effort | Unc. |
|---|---|---|---|---|---|
| F6.1 | **Hand-adoption steps in the READMEs of `base` and `software`,** each in its section 3 "Install and update" (spec-002 §2.3). They are temporary: they are removed when the CLI installs packs, and a generic procedure stays in the user docs (vision review). | J2.1–J2.5 | H | L | L |
| F6.2 | **Parameters for every governed project:** for `base`, the project name, the paths of its Memory types, plan ids, the agent name, an optional agent email and the `governance` path meaning, for every project governed by WingFoil, software or not; for `software`, the paths of its Memory types and the release ids, for the governed software repositories (dl-022 S2, S3, S6). | J2.2 | H | M | M |

## F7 — Community and metrics (later)

| ID | Feature | Journey | Value | Effort | Unc. |
|---|---|---|---|---|---|
| F7.1 | **Community catalog:** packs kept distinct from the official ones; where they live is open (vision review). | J9 | M | M | **H** |
| F7.2 | **Contribution model:** Memory elements through ingest workflows, with `contributor:` and `credit:` (WingFoil dl-020). | J9 | M | L | L |
| F7.3 | **Download metrics:** clone and view traffic, collected periodically because GitHub keeps only 14 days. There are no per-pack counts, because no release assets are published (features review). | brief §8 | L | L | M |

---

## Review notes

- **High-uncertainty features:**
  - **F1.2 (fragment merge):** the merge order and the "add or tighten" rule for state machines must
    be exact in spec-001. They are the core of determinism.
  - **F1.6 (AGENTS.md markers):** the syntax waits for WingFoil dl-137's part-(b) tech-spec (notes
    T14).
  - **F2.4 (capability vocabulary):** WingFoil owns the names (its capabilities query, WingFoil
    dl-177); the vocabulary here stays provisional until then (dl-021 R4).
  - **F3.2 (reference composer):** see open question 1.
  - **F4.4 (agent-first):** it depends on WingFoil's agent features (notes T9).
  - **F4.9 (feedback):** the design questions of dl-012 D8 (a configurable list of values, the
    shape of the entry with `software`, how an entry's directive reaches an agent).
  - **F4.10 (guided initialization):** the adaptive method and the reconfiguration (dl-011 D8).
  - **F4.11 (Directive First):** the directive-driven dispatch and the type map's extension by a
    project directive (dl-013 D5, D11).
  - **F4.13 (pull request as a conversation):** the bindings and the kinds of its files and
    manifests (dl-049 D4, a `design` phase after F4.12's charter), the members' forge handles and
    the `forge.*` tokens, which WingFoil owns (dl-049 D3, D4).
  - **F7.1 (community location):** it depends on WingFoil's sources and allowlist (dl-138 Q4).
- **Download metrics (brief §8), feasibility:**
  - GitHub counts downloads only for assets attached to a Release. F2.7 is therefore what makes the
    signal possible.
  - Clone and view traffic covers only the last 14 days and needs push access, so it must be
    collected periodically (F7.3).
  - Git itself records no downloads.

  Whether the WingFoil CLI fetches release assets or the tag is WingFoil's choice. If it fetches the
  tag, only the traffic signal remains.
- **Dependency on WingFoil:** F1.5, F1.6, F2.4, F4.1, F4.4 and F4.8 wait for WingFoil decisions or
  releases, and F4.10 for a WingFoil release providing `pack-install` (dl-011). F4.13 waits for
  the members' forge handles in WingFoil's DNA and the `forge.*` tokens (dl-049 D3, D4), and F4.12
  for WingFoil to read a forge's merge commit as a local `--no-ff` merge (D4) and, for its gate's
  later form, the governance-check verb (D5). The sequencer has to put work that does not wait
  first.

## Open questions for the features review

1. **Reference composer (F3.2).** Until WingFoil v0.4 nothing composes packs, so they cannot be
   validated. The options:
   - **(a)** this repository keeps a minimal composer used only for validation. The risk is that it
     diverges from WingFoil's resolver;
   - **(b)** composition is specified in spec-001 so that WingFoil implements it first, and this
     repository waits;
   - **(c)** like (a), but the composer is proposed to WingFoil as its implementation (a feedback
     note), so that there is one composer.

   I recommend (c).
2. **Tooling language.** The DNA declares Node.js ≥ 22.12, and WingFoil is TypeScript. The tooling
   (F3) is written in TypeScript on Node. Confirm?
3. **Release assets (F2.7).** Also publish each version as a GitHub Release asset, for the download
   signal? It adds one artifact per publication and needs a matching feedback note to WingFoil.

## Decisions from the features review

Approver, 2026-10-06:

1. **Reference composer (F3.2): option (c).** This repository keeps a minimal composer, used for
   validation. It is proposed to WingFoil as its implementation through a feedback note (notes
   T15), so that one composer exists rather than two that may diverge. Composition is specified in
   spec-001.
2. **Tooling language:** TypeScript on Node.js ≥ 22.12, as WingFoil.
3. **No release assets (F2.7 dropped).** The download signal of brief §8 is limited to the
   repository's clone and view traffic (F7.3). It is not counted per pack.
4. **Amendment 1.2 (2026-10-06).** F1.4 is aligned with the slot list of dl-003 D11, which was
   amended while pending.
5. **Amendment 1.6 (2026-11-12, plan-069).** F1.1, F1.2, F1.4, F1.5, F1.6, F2.1, F2.8, F3.3, F3.5
   and F5.2 gain what the format 2, the `delivery` contract, `check:runs` and the automated intake
   added since 1.5; no feature's Value, Effort or Uncertainty changes.
6. **Amendment 1.7 (2026-11-13, plan-071).** F4.9 (dl-012), F4.10 (dl-011) and F4.11 (dl-013),
   each of high uncertainty; F4.2 built on F4.9; F4.10 waits for `pack-install`.
7. **Amendment 1.8 (2026-12-03, plan-096).** F4.12 and F4.13, the two optional pull-request packs
   of dl-049 (D9), accepted by the approver on 2026-12-03, in the MVP (M3); F4.13 of high
   uncertainty; both wait in part for WingFoil.
