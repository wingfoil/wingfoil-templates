---
id: plan-104-pack-cycle-charter-governance-pull-request-merge
type: plan
title: "pack-cycle charter: governance/pull-request-merge"
status: draft
workflow: "pack-cycle"
phase: "charter"
tags: ["packs","pull-requests","governance","W17"]
---

## Context

The `charter` phase of `pack-cycle` (v10) for `governance/pull-request-merge`, feature F4.12, the
first of W17's features (the sequencer 1.11). The request was captured and ruled through
`pack-ingest`: dl-049 (approved on 2026-12-03, plan-096), whose D1, D2, D4 … D7 and D10 are this
charter's scope; its hand-off note (2026-12-03, reordered on 2026-12-08) names this plan first, the
conversation pack's charter (F4.13) after this one is accepted (D8).

**Why now.** W10 is closed (plan-098, dl-059) and dl-059 E2's order is met: C1's plan (plan-100)
and C2's (plan-101) are done; bug-018's fix, which the approver ordered first, is done (plan-103).
No row of `docs/owed-items.md` blocks a charter.

**What this plan produces:** the charter `pack-governance-pull-request-merge`, `accepted`, with
dl-049 D2 as its scope, D6 as its evidence and acceptance, and the questions D4 hands to the
`design` phase listed in its Open points. The pack ships workflows, so before acceptance this plan
records **a run on the engine** of a draft of the pack, on the newest WingFoil release `compat.yaml`
lists (0.3.2), as `pack-cycle` › `charter` and dl-049 D6 ask (dl-032 E2, dl-037 E1 and E2); its
findings settle this outline's points with the approver before the charter is written.

**Hosting.** `pack-cycle` stays hand-run (`engine-practice` rule 3, W-17): the plan is added with
`memory add`, its fields edited, and its stage-close log records the phase, the evidence of each
`produces` and the gate it waits on (rule 3). The charter is hosted as plan-085 was, as standing
practice (dl-049's note of 2026-12-03, dl-055 A9). The plan runs on branch
`pack/governance-pull-request-merge-charter`, from `main` at the commit that submits it.

**Preconditions, met.** `base` 2.1.0 and `software` 1.1.0 published, their charters `active`;
`methodology/kanban` 1.1.0 and `methodology/scrum` 1.1.0 published, whose item loops the pack's
workflows run beside; `compat.yaml` listing WingFoil 0.3.0 … 0.3.2; `check:runs` and its scenarios
under `tests/fixtures/runs/`.

**`main`'s CI before this plan** (`repository-practice` rule 3): the push of `41b55c12` (plan-103),
run 48496593249, `success` (plan-103's note); the push that carries plan-103's close and this
plan's draft, read and recorded in the Execution Notes before `submit`.

**No wave opens here** (dl-020): no tech-spec is built on. The `design` phase that follows (D4)
amends spec-001; its plan names the errata then.

**Inputs read first.**
- dl-049 (Context, Q1 … Q8, D1 … D10, its Execution Notes); dl-050 D1; dl-032 E2 … E4, dl-037;
  dl-017 … dl-020; dl-021 R1; dl-001 D7; dl-022 S5.
- `pack-cycle.yaml` v10 (`charter`, `design`); spec-001 §5 (the format), §6.1 … §6.5 (a pack's
  files, the conditional part), §7 (fragments, roles), §8 (parameters), §10 (AGENTS.md), §12, §16
  O4; spec-002 §2 (README, CB-1 … CB-6, the commands rule §2.3, examples §2.4), §6; spec-003 where
  it names the item loops' phases.
- The model charters `pack-governance-feedback` (a governance pack that ships workflows) and
  `pack-governance-wingfoil-dogfood`; plan-073 (its run on the engine) and plan-085.
- The item loops the pack runs beside: `methodology/kanban`'s `work-item` and
  `methodology/scrum`'s, `software`'s `bug` machine, `base`'s `task` machine (`memory.yaml`).
- The names in use: WingFoil 0.3.2's built-in directives and workflows, this repository's
  `custom/` files, the catalog's packs.

## Proposed outline (ruled by the approver before `submit`)

Each point with a recommendation.

1. **Identity and compatibility.** Catalog id `governance/pull-request-merge`, `axis: governance`,
   `name: pull-request-merge`, `pack_path: packs/governance/pull-request-merge`, element
   `pack-governance-pull-request-merge` (dl-049 D1); `requires: [base@^2]`, `conflicts: []`, a
   conditional entry `with: software@^1` (D1) holding what reads `software`'s types (point 4);
   `requires_capabilities: [workflow-engine]`, the pack shipping workflows; **`pack.yaml` format
   2** (spec-001 §5, a new pack), no `tensions`. The v0.3 formats by kind, 0.3.0 the oldest
   release of the matrix, the range computed from `compat.yaml`. The pack enters the official
   catalog with a maintained line (dl-001 D7): the approver confirms the commitment here.
2. **Scope: dl-049 D2 as approved.** It ships:
   - the sub `pull-request-integration` and its startable main, the phases `open` (the push and
     `forge.open_pr(from: <item branch>, to: <integration branch>)`, after the item reaches
     review), `gate` (point 5) and `merge` (`forge.merge_pr(method: merge)`, never squash or
     rebase);
   - the directive `pull-request-merge` (an item reaches its integration branch through a PR
     merged with a merge commit; the PR's title names the item's id; a forge approval is a signal,
     never a WingFoil approval), with a `roles.yaml` fragment binding it (point 6);
   - beside the README, files the project adds: the merge gate's CI file and its script over
     `wingfoil memory history <id> --format json` (D5, Q4 (a)), and a PR template whose
     `Implements:` line is the item's id; their kind is the `design` phase's (D4, point 7);
   - README and CHANGELOG; the branch protection described in the README, recorded as a `service`
     element where the project has that type (D2).
   No Memory type. Every name the pack ships is checked in step 1 against the names in use.
3. **The tokens without bindings until the design** (D4, Q3 (b)). `forge.open_pr` and
   `forge.merge_pr` stay unbound, so WingFoil warns `W_WORKFLOW_UNBOUND_TOKEN` on every
   composition holding the pack, and the bindings a project writes by hand ship as a file beside
   the README. The validation the earlier charters asked "with no warning" then cannot hold.
   Options: (a) the run and the matrix accept exactly that warning, on the `forge.*` tokens only,
   named in the charter's Compatibility and Open points, until the `design` phase's bindings
   fragment removes it; (b) no action names a `forge.*` token before the design, the phases'
   descriptions carrying the forge's steps, the tokens added by the design's amendment.
   Recommended: (a), the shape dl-049 D2 rules, with the warning visible rather than hidden in
   prose; step 2 records whether 0.3.0 … 0.3.2 warn or refuse.
4. **Which items, and how the main finds them.** The main runs one iteration per item that
   reaches review, beside the methodology's item loop, which a governance pack cannot change
   (spec-001 §6.5: fragments are never conditional, and the pack fills no slot). Options: (a) a
   startable main over `base`'s `task` in its unconditional part, and over `software`'s `bug` in
   the conditional entry with `software`, each iteration's `where` naming the review state of
   that type's machine; (b) a main started by hand per item, binding the item at `start`.
   Recommended: (a), if step 2 shows 0.3.2 runs an `iterate_over` whose candidates enter and
   leave the `where` while the run is open (as plan-073's run did for `feedback-review`);
   otherwise (b), the finding going to the approver before step 3.
5. **The `gate` phase: a check, not a second approval.** The item's approval stays the
   methodology's gate (`in-review → approved`, the approver's `memory approve`), as a commit on
   the item's branch. Recommended: `gate` checks that the item is `approved` and that the PR's head
   carries its `wf(<type>): approve <item> [in-review → approved]` commit and its finalize (the
   CI file of D5 checking the same on the forge); its `approval` none, its finalize the
   developer's. The alternative, an `approval: { by_role: approver }` on `gate`, asks the approver
   twice for one decision.
6. **Roles and directive binding.** No new role. The directive bound `global` (the rule holds
   for every role that pushes or merges), recommended. `base` declares `facilitator` and
   `product-owner`; `developer` comes with `software`. Options for the phases' roles: (a) the
   main in the unconditional part with `product-owner` on `open`, `gate` and `merge`, and the
   conditional entry with `software` shipping a variant with `developer`; (b) the whole main in
   the conditional entry with `software`, the pack shipping only its directive without
   `software`; (c) `product-owner` everywhere. Recommended: (a), if step 2 shows that a composition
   holding both variants starts the right one; otherwise (b), the finding going to the approver.
7. **The design phase follows** (D4, `pack-cycle` › `design`, the next plan): it reopens spec-001
   O4 for a bindings fragment, settles the kinds of the gate's CI file, its script and the PR
   template, and produces the WingFoil feedback note D4 lists (the `forge.*` token family in
   WingFoil spec-003; a test that the deduction and the governance check read a merge commit
   written by the forge as a local `--no-ff` merge). The charter's Open points list these
   questions; nothing here decides them.
8. **Acceptance and exit criterion** (dl-049 D6). Proposed criteria, each with its checker ([V]
   the validation command, the lint or a test, [E] an element check, [A] the approver):
   - the pack composes with `base`, with `base` and `software`, and with `software` and each
     methodology, on every compatible release, with point 3's warning only [V];
   - its preset (the name the `author` phase proposes) and its `check:runs` run on WingFoil's
     newest listed release, the main driven for two items to `merge` [V];
   - an offline end-to-end script with a fake forge, which checks at least: the gate fails before
     the approval and passes after it; a merge commit leaves the deduction equal to a local
     `--no-ff` merge; a squash is refused [V];
   - the fake forge covers the subset of `gh pr create|view|merge` the pack uses, stores each
     object as a JSON file, and a contract test checks it against recorded outputs of `gh` [V];
   - a manual live run against a public sandbox GitHub repository recorded at the first release
     (`pack-release-cycle`), never in CI [E];
   - the catalog says "supported" only for what these checks cover [A], at the review;
   - the README's examples as fixtures under `tests/fixtures/examples/pull-request-merge/`, one
     without `software`, one with `software` and a methodology (spec-002 §2.4) [V];
   - CB-1 … CB-3 and CB-6 at the first tag, CB-4 and CB-5 being the catalog index's (spec-002
     §6) [V];
   - presets unchanged (`classic-scrum`, `classic-kanban`), the pack optional [V].
9. **Tasks** (`author`, after the design), proposed: (1) the workflows and the directive; (2) the
   fake forge and its contract test; (3) the gate's CI file, its script and the PR template; (4)
   the offline end-to-end script and the `check:runs` scenario; (5) the README, its examples and
   the preset; one `kanban-delivery` iteration each. The list is the charter's proposal; the
   `author` phase's plan rules it.
10. **Adoption:** the procedure for any WingFoil project on GitHub (D7): the pack added, the
    forge's bindings written by hand until the design's fragment, the CI file and the template
    added, the branch protection set. This repository does not adopt it (D10).
11. **No feedback note** to WingFoil for this charter (dl-021 R1); the design's note is D4's.

## Steps

On branch `pack/governance-pull-request-merge-charter`; one commit per step that writes. Before
every commit, the privacy check and `check:texts` (`repository-practice` rules 2, 5; the hook runs
the staged checks).

1. **Reads** (product-owner). The inputs above; the names check of point 2. Findings that change
   a point go to the approver before step 2.
2. **The run on the engine** (dl-032 E2, dl-037 E1 and E2; architect for the draft). A draft of
   the pack as an overlay in a directory of its own under `tests/fixtures/`, untracked, never
   committed (plan-073's precedent): both workflows, the directive and the `roles.yaml` fragment.
   `npm run validate -- --overlay <draft>` on every release from 0.3.0, composed with `base`
   alone, with `base` and `software`, with `software` and `methodology/kanban`, and with
   `software` and `methodology/scrum`, its warnings recorded against point 3. Then, in a scratch
   repository outside this one, on WingFoil 0.3.2, composed with `software` and
   `methodology/kanban`: the main driven with two candidate items to the end of the sub, one
   approved and merged, one rejected back from `in-review` and resubmitted, a third joining the
   `where` while the run is open; the forge's steps recorded by `finalize` only, no forge called;
   whether 0.3.2 runs the `where` of point 4 (a) and how it reports the unbound tokens. Recorded
   here with commands and exit codes, no local or scratch path. Its findings settle points 3 … 6
   with the approver (dl-019, dl-037 E1).
3. **The charter** (product-owner). `npm run -s wingfoil -- memory add --type pack --title "Pull
   request merge" --set axis=governance --set name=pull-request-merge` (check the printed id:
   `pack-governance-pull-request-merge`); `pack_path` filled by editing the draft (W-02), the body
   committed before `submit` (W-04). Its sections as `pack-governance-feedback`'s (Purpose; Ships;
   Adaptations; Commitments to adopters; Adoption; Out of scope; Compatibility; Acceptance; Open
   points), step 2 cited.
4. **Independent review** of the charter by a subagent (dl-017), amended while `draft`, its record
   (dl-017 R3); a re-review when a fix changes a ruling (`engine-practice` rule 6). Then `memory
   submit` (`draft → proposed`); a later finding becomes an amendment while `proposed` (dl-037
   E1).
5. **The approver's gate.** The approver accepts the charter (`proposed → accepted`) with the
   command handed over in full (`engine-practice` rule 4), or sends it back.
6. **Branch close.** The branch is text-only (the charter, this plan's notes): its CI on the frozen
   commit, the job durations recorded (dl-039 R3); `workflow list` exit 0; `git diff main --stat`
   naming only the charter and this plan; the privacy check of the branch's diff recorded. On the
   approver's OK, `--no-ff` merge into `main`, the push by the approver, `main`'s CI read; the
   branch removed. Point 7's questions and any item left owed added to `docs/owed-items.md`
   (`repository-practice` rule 4). dl-020's ruling asked; `active → done`.

**Not in this plan:** the `design` tech-spec amendment and its WingFoil feedback note (the next
plan), the pack's tasks, its first release, the conversation pack's charter (after this one is
accepted, D8), any edit of the vision (W17's state row moves at its close).

## Handoff

- **claude (drafting for the product-owner and the architect; facilitator):** steps 1 … 4 and 6,
  except the approvals and the merge OK. It never runs `memory approve` or `memory reject`: it
  gives the approver the commands, with `cd`, `--reason` and the full id. No pull request. Files
  staged by name; reviews by an independent subagent with no part in the text.
- **Approver:** this outline before `submit` (the maintained line, point 1; points 3 … 6); any
  finding of steps 1 … 2 that changes a point; the charter's acceptance; the merge OK and the
  pushes of `main`; dl-020's ruling.
- **Gates:** the outline (open); the charter's acceptance (open); the merge (open).
- **Done when:** `pack-governance-pull-request-merge` is `accepted` on `main`, step 2's run
  recorded, its review applied, the owed rows added, the branch's privacy check recorded, the
  branch CI and `main`'s CI `success`. The plan then goes `active → done` (`memory submit`).

## Execution Notes
