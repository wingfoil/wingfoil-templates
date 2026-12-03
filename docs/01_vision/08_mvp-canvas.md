# MVP Canvas — WingFoil-Templates

**Version:** 1.6
**Date:** 2026-12-03
**Status:** Approved
**Traces to:** [07_sequencer.md](07_sequencer.md) (milestones M0–M3), [01_product-brief.md](01_product-brief.md)

---

## MVP proposal

**The first official catalog, ready when WingFoil v0.4 installs packs.** It contains:
- the pack format and its schemas, approved;
- one command that composes and validates packs against every compatible WingFoil release;
- the foundation packs `base` and `software`, and `governance/feedback` and
  `governance/wingfoil-dogfood`, adopted by the four governed software repositories (dl-022,
  dl-012);
- the first scope, published and validated:
  - `scrum`, `kanban`;
  - `agent-first`;
  - `lean-inception`, `bdd-sbe`;
  - `web-service`, `cli-library`;
  - `prototype`, `production`, and the transition between them;
- the two optional pull-request packs, published (W17), an offer this repository does not adopt
  (dl-049 D10).

## Segmented personas

- **Governed-repository maintainer** (primary until v0.4): one shared foundation across the four
  repositories.
- **WingFoil maintainer** (primary until v0.4): versioned packs WingFoil installs as a pinned
  source, and a true `compat.yaml`; no pack is bundled in its npm package (dl-021 R1).
- **Adopter** (primary from v0.4): a validated project from one `init`.
- **Pack author** and **agent**: the format, the tooling and content written for an agent reader.

## Journeys

- J1 — Author and publish a pack
- J2 — Adopt `base` by hand
- J3 — Pin this catalog in a WingFoil release, if WingFoil adopts the proposed default set (F-027)
- J4 — Record a WingFoil release
- J5 — Work a phase under a composed configuration
- J6, J7 — Start from a preset; add a pack, upgrade (from v0.4)

## Features

The 38 features of waves W1–W12, W14 and W17 in [07_sequencer.md](07_sequencer.md). In short:

- the format (manifest, fragments, parameters, slots, `format:` key, AGENTS.md section, schemas);
- the catalog (tags, digests, `compat.yaml`, computed ranges, presets);
- the tooling (reference composer, one validation command, matrix, determinism, lint, CI) and a
  browsable catalog for people and agents (`CATALOG.md`, `catalog-index.json`, a search page);
- the release process (evidence, release intake, line policy, feedback notes);
- the content: `base`, `software`, `governance/feedback`, `governance/wingfoil-dogfood`, the
  first scope, and the two optional pull-request packs, an offer this repository does not adopt
  (dl-049 D10).

## Expected result

- The four governed software repositories run on `base` and `software` and record their versions.
- A WingFoil release installs packs published here instead of its compiled templates.
- From v0.4, a new project validates on its first `init` from a preset.

## Metrics to validate the MVP

| Hypothesis | Metric | Target |
|---|---|---|
| The format is enough for real projects | governed software repositories on `base` and `software`, recorded in their Memory | 4 of 4 |
| Packs replace the compiled templates | WingFoil release that installs packs from here | the first release that installs packs |
| Composition is deterministic | presets composed twice from a clean state, byte-identical | 100% |
| Packs validate where they claim | compositions passing the matrix with exit 0 and no warning | 100% of published versions |
| Packs work for an agent | phases completed in a composed project with no process correction from the approver | observed in the governed repositories (no target yet) |
| People use the catalog | clone and view traffic of the repository (F7.3) | observed after v0.4 (no target yet) |

## Cost and schedule

- **Build effort:** 14 waves. No dates are fixed.
- **Main uncertainty:**
  - W2: the fragment merge;
  - W4: the capability vocabulary, provisional until WingFoil publishes one (dl-021 R4, WingFoil
    dl-177);
  - W5: the reference composer;
  - W8: the AGENTS.md markers;
  - W10: `governance/feedback`'s design (dl-012 D8);
  - W12: `agent-first`;
  - W17: the pull request as a conversation, its bindings and the forge's handles and tokens
    (dl-049 D3, D4).
- **Dependencies on WingFoil:**
  - the v0.3 formats, for W8;
  - the v0.3 release, to publish `base` and `software`;
  - dl-137's part-(b) tech-spec, for the AGENTS.md markers;
  - the capability names (WingFoil dl-177; provisional here, dl-021 R4);
  - v0.4, for J6–J8: `pack-install` and dl-138's `remote` folder, layout and lock (dl-021 R3);
  - the composer proposal (notes T15);
  - the members' forge handles and the `forge.*` tokens, and WingFoil reading a forge's merge
    commit as a local `--no-ff` merge, for W17 (dl-049 D3, D4).
- **Run cost:** the validation matrix installs pinned WingFoil releases, and there are no paid
  services.

## Decisions

Amendment 1.5 (2026-11-13, plan-071), the first recorded here: `governance/feedback` in the MVP
(dl-012), 36 features; the build effort corrected to 13 waves (W1–W12 and W14). dl-011's and
dl-013's packs are outside the MVP (M5).

Amendment 1.6 (2026-12-03, plan-096): the two optional pull-request packs in the MVP (dl-049,
W17; the approver, 2026-12-03), 38 features; 14 waves; W17's uncertainty and dependencies.
