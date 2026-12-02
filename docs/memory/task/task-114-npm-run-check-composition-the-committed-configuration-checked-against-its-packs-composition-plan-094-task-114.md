---
id: task-114-npm-run-check-composition-the-committed-configuration-checked-against-its-packs-composition-plan-094-task-114
type: task
title: "npm run check:composition, the committed configuration checked against its packs' composition (plan-094 task-114)"
status: draft
pack: ""            # tooling task (tooling-delivery v5), plan-094 task-114
depends_on: []
tags: ["tooling","composition","adoption"]
---

## Context

plan-094 hosts this task (point 2 of its outline, ruled by the approver on 2026-12-02). It is a
tooling task under `tooling-delivery` v5, the first of the plan; task-115 (point 3), which applies
the adoption, comes after its merge into the plan's branch.

**Why.** dl-055 (approved 2026-12-01) A2, Q2 Option 1: the five packs are composed with
`npm run compose` into an empty directory and copied into `.wingfoil/`; this repository's
additions and overrides are merged by hand into the YAML files; and a check, red first, holds the
committed configuration to the composition: `built-in/` equal to `compose`'s output for the
recorded packs, versions and parameters plus the recorded additions (the six built-ins `init`
wrote); the YAML files equal to the composed keys plus the recorded additions and overrides. A10
puts the packs, versions, parameters, additions and overrides in one file. WingFoil 0.3.2 has no
`pack-install` and `compose` takes no local overlay, so without the check a hand edit to a composed
file would go unseen (dl-055 Q6, the known-behaviours entry for the hand merge, F-007).

**What exists today** (the plan's branch `dl/dl-055-dl-057-actions` at `ff579cbe`):
- `src/compose-cli.ts` over `composeDocuments` (`src/compose-documents.ts`) and
  `planOutput`/`writeOutput` (`src/output.ts`): `npm run compose -- --tree <dir> --out <dir>
  [--param <name>=<value>]… <entry>…`, the catalog the tree's `catalog.yaml`, `--out` empty. It
  writes `.wingfoil/directives/built-in/`, `.wingfoil/workflows/built-in/`,
  `.wingfoil/memory/templates/built-in/`, the four YAML files (`dna.yaml`, `roles.yaml`,
  `memory.yaml`, `workflows.yaml`, each with a top-level `version:`) and `AGENTS.region.md`, the
  region between `<!-- wingfoil:generated:begin -->` and `<!-- wingfoil:generated:end -->`. It does
  not check the catalog's `commit` or `digest`.
- `src/digest.ts`: `packDigest(repo, ref, packId)`, the digest `catalog.yaml` records for each
  version; `src/git.ts`: `runGit`, `resolveCommit`; `src/compare-trees.ts`: `compareTrees`, a
  byte comparison of two trees, one message per path.
- The tags `base@2.1.0`, `software@1.1.0`, `methodology/kanban@1.1.0`, `governance/feedback@1.0.0`
  and `governance/wingfoil-dogfood@1.0.0`, each at the commit `catalog.yaml` records for that
  version (`base@2.1.0` at `38a3fb08`); the CI checks out with `fetch-depth: 0` and
  `fetch-tags: true`.
- Tried on `ff579cbe` in a scratch tree (each pack's directory extracted with `git archive
  <tag> packs/<path>` under `HEAD`'s `catalog.yaml`): the five compose with exit 0 with
  `project_name`, `approver_name`, `approver_email`, `agent_name`, `plan_id=plan-{n}-{slug}`,
  `feedback_targets=product, governance, upstream:wingfoil`, `wingfoil_command=npm run -s
  wingfoil --`, `wip_in_progress=2` and `wip_in_review=2`: 11 directives, 21 workflows and 9
  templates under `built-in/`; `npm run compose` took 4 s with npm's start.
- `.wingfoil/` today: 6 built-in directives (`init`'s), 9 custom directives, 16 custom workflows,
  8 templates in `.wingfoil/memory/templates/`, `.wingfoil/workflows/built-in/.gitkeep`; no
  `AGENTS.md`. The adoption itself (the copy, the custom files, the record's content) is task-115's.

## Acceptance

`npm run build` precedes the commands.
1. **The command.** `npm run check:composition [-- --tree <dir>] [--record <path>]`
   (`src/check-composition-cli.ts` over `src/check-composition.ts`, the script in `package.json`,
   one line in README.md's main commands). `--tree` defaults to the working directory and must be
   a repository's top level (a linked worktree's included); `--record` defaults to
   `composition.yaml` in the tree. Exit 0 when the configuration matches; 1 on a difference, a
   record that breaks criterion 2's rules, a missing tag, or a tag that does not match the catalog;
   2 on an I/O or git error; 3 on bad usage (an unknown option, a repeated one, `--tree` not a
   repository's top level). Each difference is one line naming its file and, in a YAML file, its
   key; a pass prints one line.
2. **The record** (`composition.yaml`, YAML): the packs, in composition order, each with its id and
   version; the parameters, name and value; the additions; the overrides. Each addition and each
   override names the decision that allows it (an element id, at least `dl-…`, `adr-…` or
   `plan-…`) and is refused without one. An addition is a file under a `built-in/` folder, with its
   sha256, or a key of one of the four YAML files; an override is a key of a YAML file with the
   value it takes, or its removal. A key composed and also listed as an addition, a key both added
   and overridden, an override of a key the composition does not have, an unknown field and a
   pack, parameter, addition or override given twice are refused, exit 1, one line each. The format
   is the Design's, within these rules.
3. **The composition.** Into a new temporary directory outside the tree: `HEAD`'s `catalog.yaml`
   (`git show HEAD:catalog.yaml`), and each pack's directory extracted from its tag
   `<id>@<version>` (`git archive`), never from the working tree's `packs/`, so a pack moving past
   its release does not fail the check. Before composing, for each pack: its tag exists, its commit
   equals the catalog's `commit` for that version, and `packDigest` at the tag equals the catalog's
   `digest`; otherwise exit 1, one line naming the pack and what differs. Then `composeDocuments`
   with the record's parameters and packs, in process (no `npm run compose` child). The temporary
   directory is removed at the end, on a failure too; the tree's working tree, index, `HEAD`,
   branches and tags are as before the run.
4. **The comparisons**, every difference listed before the exit:
   - `.wingfoil/directives/built-in/`, `.wingfoil/workflows/built-in/` and
     `.wingfoil/memory/templates/built-in/`, byte for byte, equal to the composition plus the
     recorded additions (a recorded addition's bytes equal to its sha256); a file in neither, a
     composed file missing and a file whose bytes differ, one line each; `.gitkeep` files ignored.
   - The four YAML files, parsed (comments, key order and the top-level `version:` aside): every
     composed key present with the composed value unless overridden; an override's key with the
     override's value, or absent when removed; every other key a recorded addition (its value not
     compared: it is this repository's own); a key that is none of these, one line.
   - `AGENTS.md`: the text between its two markers equal to the composed region (`normalizeText`'s
     line endings); no `AGENTS.md`, or one without both markers, a difference.
   - Files outside these (the `custom/` folders, `.wingfoil/memory/templates/` outside `built-in/`,
     `AGENTS.md` outside the region) are not compared.
5. **Red first** (dl-018). Before criteria 1 … 4 are built, new tests in
   `tests/check-composition.test.ts` fail, and the red run's command and failing count are
   recorded. No network and no WingFoil: git runs for real on a small test repository the test
   makes, with small packs of its own, a catalog recording their commits and digests, and their
   tags (as `tests/publish.test.ts` makes its repository). They cover: a matching configuration
   (exit 0, one line); each kind of difference of criterion 4, by file and key, several in one run;
   an addition and an override that make a difference pass, and an addition whose bytes differ
   from its sha256; each refusal of criterion 2; a missing tag, a tag at another commit than the
   catalog's, a pack whose digest differs; a pack changed in the working tree after its tag, which
   does not fail; the top-level `version:` and comments ignored; the usage errors and the
   defaults; the temporary directory removed and the tree unchanged after a pass and a failure.
6. **This repository's own record** is not in this task: `.wingfoil/` is adopted by task-115, which
   writes `composition.yaml` and adds its run to `npm test` in the commit that copies the
   composition (plan-094 point 3 (a)). Here the command runs on the test repositories only; run on
   this repository's tree it exits 1 (no record), recorded in the notes.
7. **The rest unchanged.** The diff from the plan's branch touches only
   `src/check-composition.ts`, `src/check-composition-cli.ts`, `package.json`'s `scripts`,
   README.md's main commands, `tests/check-composition.test.ts`, this task and plan-094; a helper
   moved out of `src/compose-cli.ts`, `src/output.ts` or `src/digest.ts` keeps their behaviour,
   their tests not in the diff. No dependency is added (`package-lock.json` unchanged). `npm test`,
   `lint` and the CI's other checks pass, read from the branch CI's jobs and dl-039's local list
   (criterion 8), not run a second time; `npm run check:texts -- --base main` exits 0 on the
   task's branch.
8. **dl-039's checks** on the frozen commit: the branch CI once, every job's duration recorded, and
   the local list on Node.js 22.21.0 from a clean tree after `npm ci` and the build.
9. **Delivery** (plan-094 point 1). The task added on the plan's branch, a departure from
   `deliver` recorded here, task-106 as precedent; the branch `task/task-114-…` from the plan's
   branch, in a worktree; the privacy check of the diff recorded (`repository-practice` rule 2); on
   the approver's OK the merge `--no-ff` into the plan's branch (not into `main`), pushed by the
   agent. The task stays `approved` until `main`'s check.
10. **The check on `main`** (dl-045, `tooling-delivery` v5 `deliver`): none beyond `main`'s CI.
    After plan-094's merge into `main` is pushed by the approver, `main`'s CI on it read
    `success`, the run id recorded here and in plan-094; then the close commit and
    `approved → done`, with plan-094's close. A red check stops the close: the task stays
    `approved`, the finding goes to the approver, and its fix is a task or a bug of its own.

## Design

<!-- Filled at the start of the work. -->

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, each red run: the
     command and its failing count (dl-018). An Acceptance criterion that cannot hold: why, the
     proposed reading and the approver's ruling with its date; the Acceptance text stays as
     approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
