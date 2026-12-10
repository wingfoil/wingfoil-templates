---
id: plan-104-pack-cycle-charter-governance-pull-request-merge
type: plan
title: "pack-cycle charter: governance/pull-request-merge"
status: active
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

**Why now.** W10 is closed (plan-098, dl-059) and dl-059 E2's order is met: C1's plan (plan-100) and
C2's (plan-101) are done; bug-018's fix, which the approver ordered first, is done (plan-103). No
row of `docs/owed-items.md` blocks a charter: the CI shards' rebalancing row, its trigger met, is a
`tooling-change` plan in the order the approver gives.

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
workflows run beside; `compat.yaml` listing WingFoil 0.2.2 … 0.3.2, `workflow-engine` from 0.3.0;
`check:runs` and its scenarios under `tests/fixtures/runs/`.

**`main`'s CI before this plan** (`repository-practice` rule 3): the push of `41b55c12` (plan-103),
run 48496593249, `success` (plan-103's note); the push that carries plan-103's close and this plan's
draft, read and recorded in the Execution Notes before `submit`.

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
- The item loops the pack runs beside: `methodology/kanban`'s `work-item` and `methodology/scrum`'s
  `backlog-item`, `software`'s `bug` machine, `base`'s `task` machine (`memory.yaml`).
- The names in use: WingFoil 0.3.2's built-in directives and workflows, this repository's `custom/`
  files, the catalog's packs.

## Proposed outline (ruled by the approver before `submit`)

Each point with a recommendation.

1. **Identity and compatibility.** Catalog id `governance/pull-request-merge`, `axis: governance`,
   `name: pull-request-merge`, `pack_path: packs/governance/pull-request-merge`, element
   `pack-governance-pull-request-merge` (dl-049 D1); `requires: [base@^2]`, `conflicts: []`, a
   conditional entry `with: software@^1` (D1) holding what reads `software`'s types (point 4);
   `requires_capabilities: [workflow-engine]`, the pack shipping workflows; **`pack.yaml` format 2**
   (spec-001 §5, a new pack), no `tensions`. The v0.3 formats by kind, 0.3.0 the oldest release of
   the matrix, the range computed from `compat.yaml`. The pack enters the official catalog with a
   maintained line (dl-001 D7): the approver confirms the commitment here.
2. **Scope: dl-049 D2 as approved.** It ships:
   - the sub `pull-request-integration` and its startable main, the phases `open` (the push and
     `forge.open_pr(from: <item branch>, to: <integration branch>)`, after the item reaches review),
     `gate` (point 5) and `merge` (`forge.merge_pr(method: merge)`, never squash or rebase);
   - the directive `pull-request-merge` (an item reaches its integration branch through a PR merged
     with a merge commit; the PR's title names the item's id; a forge approval is a signal, never a
     WingFoil approval), with a `roles.yaml` fragment binding it (point 6);
   - beside the README, files the project adds: the merge gate's CI file and its script over
     `wingfoil memory history <id> --format json` (D5, Q4 (a)), and a PR template whose
     `Implements:` line is the item's id; their kind is the `design` phase's (D4, point 7);
   - README and CHANGELOG; the branch protection described in the README, recorded as a `service`
     element where the project has that type (D2). No Memory type. Every name the pack ships is
     checked in step 1 against the names in use.
3. **The tokens without bindings until the design** (D4, Q3 (b)). `forge.open_pr` and
   `forge.merge_pr` stay unbound, so WingFoil warns `W_WORKFLOW_UNBOUND_TOKEN` on every composition
   holding the pack, and the bindings a project writes by hand ship as a file beside the README.
   `pack-compatibility` asks every composed `.wingfoil/` to pass `workflow list` with no diagnostic
   of severity warning (`src/matrix.ts` fails on one), and a charter cannot loosen a directive.
   Options: (a) step 2's run accepts exactly that warning, on the `forge.*` tokens only, recorded as
   an expected result; `pack-compatibility`'s rule of no warning still holds for `author`'s exit and
   for publication, so the first release waits for the `design` phase's bindings fragment; if the
   design cannot remove the warning, a `governance-evolution` run on `pack-compatibility` is needed,
   and nothing here decides it; the warning is named in the charter's Compatibility and Open points;
   (b) no action names a `forge.*` token before the design, the phases' descriptions carrying the
   forge's steps, the tokens added by the design's amendment: a departure from dl-049 D2 and D4,
   which needs its own decision-log. Recommended: (a), the shape dl-049 D2 rules, with the warning
   visible rather than hidden in prose; step 2 records whether 0.3.0 and 0.3.2 warn or refuse,
   `validate`'s exit code recorded as expected.
4. **Which items, and how the main finds them.** The main runs one iteration per item that reaches
   review, beside the methodology's item loop, which a governance pack cannot change (spec-001 §7.6,
   one owner per file, and §9: a governance pack fills no slot; dl-049 Q2). Options: (a) a startable
   main over `base`'s `task` in its unconditional part, and over `software`'s `bug` in the
   conditional entry with `software`, each iteration's `where` naming the review and approved states
   of that type's machine (`[in-review, approved]` for a task, `[in-review, resolved]` for a bug);
   (b) a main started by hand per item, binding the item at `start`. Recommended: (a), if step 2
   shows 0.3.2 runs an `iterate_over` whose candidates enter and leave the `where` while the run is
   open (as plan-073's run did for `feedback-review`); otherwise (b), the finding going to the
   approver before step 3. Step 2 records whether the item can reach `done` before `merge`, and how
   0.3.2 reads a main started with no candidate (W-22, F-039). **The two runs over one item**
   (dl-049 Q2 (a)): the item is carried by the methodology's run (`work-item` under `delivery`) and
   by this main. Step 2 records whether 0.3.2 lets the main's iteration take an item another run
   owns, and which run each `submit`, `approve` and `finalize` is credited to. If it refuses
   (plan-073's `workflow transfer` finding), step 2 also tries option (b)'s `workflow start
   --element` on an item the methodology's run owns. If that is refused too, neither option runs
   beside the methodology's loop on 0.3.2, and the finding goes to the approver before step 3, with
   a WingFoil feedback note as a candidate (dl-021 R1). If it is accepted, option (b) is recommended
   in place of (a).
5. **The `gate` phase: a check, not a second approval.** The item's approval stays the methodology's
   gate (the approver's `memory approve`), as a commit on the item's branch. Recommended: `gate`
   checks that the item is in its type's approved state (`approved` for a task, `resolved` for a
   bug) and that the PR's head carries its `wf(<type>): approve <item> [in-review → <that state>]`
   commit and its finalize (the CI file of D5 checking the same on the forge); its `approval` none,
   its finalize by the phase's role (point 6). The alternative, an `approval: { by_role: approver }`
   on `gate`, asks the approver twice for one decision.
6. **Roles and directive binding.** No new role. The directive bound `global` (the rule holds for
   every role that pushes or merges), recommended. `base` declares `approver`, `facilitator` and
   `product-owner`; `developer` comes with `software`. Options for the phases' roles: (a) the main
   over `task` in the unconditional part with `product-owner` on `open`, `gate` and `merge` whatever
   the composition, and the entry with `software` shipping the main and sub over `bug` with
   `developer` (point 4 (a)); (b) the whole main in the entry with `software`, the pack shipping
   only its directive without `software`, which leaves D2's workflows out of a composition with
   `base` alone; (c) `product-owner` everywhere. A second main over `task` in the entry is excluded:
   both would iterate every task (W-13, one role per phase; spec-001 §6.5, §7.6). Recommended: (a).
7. **The design phase follows** (D4, `pack-cycle` › `design`, the next plan): it reopens spec-001 O4
   for a bindings fragment, settles the kinds of the gate's CI file, its script and the PR template,
   and produces the WingFoil feedback note D4 lists (the `forge.*` token family in WingFoil
   spec-003; a test that the deduction and the governance check read a merge commit written by the
   forge as a local `--no-ff` merge). D5's move to the governance-check verb (Q4 (b)) once a
   WingFoil release ships it, and Q6 (a)'s commitment that another forge is another binding set, not
   a schema change, are listed too. The charter's Open points list these questions; nothing here
   decides them.
8. **Acceptance and exit criterion** (dl-049 D6). Proposed criteria, each with its checker ([V] the
   validation command, the lint or a test, [E] an element check, [A] the approver):
   - the pack composes with `base`, with `base` and `software`, and with `software` and each
     methodology, on the releases the matrix selects, with no warning (`pack-compatibility`), once
     the design's bindings fragment is in [V];
   - its preset (the name the `author` phase proposes) and its `check:runs` scenario, starting every
     main the pack ships, on the oldest and the newest release the matrix selects (D6, dl-032 E3),
     each main driven for two items to `merge` [V];
   - the adoption run once per `init` template if the README carries install steps (dl-032 E3),
     prepared by `author`, run at `first-release` [V];
   - an offline end-to-end script with a fake forge, which checks at least: the gate fails before
     the approval and passes after it; a merge commit leaves the deduction equal to a local
     `--no-ff` merge; a squash is refused [V];
   - the fake forge covers the subset of `gh pr create|view|merge` the pack uses, stores each object
     as a JSON file, and a contract test checks it against recorded outputs of `gh` [V]; the
     comments and the reviews of D6 are added by the conversation pack, which builds on this fake
     forge (D8);
   - a manual live run against a public sandbox GitHub repository recorded at the first release
     (`pack-release-cycle`), never in CI [E];
   - the catalog says "supported" only for what these checks cover [A], at the review;
   - the README's examples as fixtures under `tests/fixtures/examples/pull-request-merge/`, one
     without `software`, one with `software` and a methodology (spec-002 §2.4) [V];
   - CB-1 … CB-3 and CB-6 at the first tag, CB-4 and CB-5 being the catalog index's (spec-002 §6)
     [V];
   - presets unchanged (`classic-scrum`, `classic-kanban`), the pack optional [V].
9. **Tasks** (`author`, after the design), proposed: (1) the workflows and the directive; (2) the
   fake forge and its contract test; (3) the gate's CI file, its script and the PR template; (4) the
   offline end-to-end script and the `check:runs` scenario; (5) the README, its examples and the
   preset; one `kanban-delivery` iteration each. The list is the charter's proposal; the `author`
   phase's plan rules it.
10. **Adoption:** the procedure for any WingFoil project on GitHub (D7): the pack added, the forge's
    bindings taken from the pack's bindings fragment (the design's) and adapted to the project's
    forge, the CI file and the template added, the branch protection set. This repository does not
    adopt it (D10).
11. **No feedback note** to WingFoil for this charter (dl-021 R1); the design's note is D4's.

## The approver's rulings

Given on 2026-12-10, in chat: every point of the outline as recommended ("Come raccomandi"). Points
1 … 11 stand as written: the maintained line confirmed (point 1, dl-001 D7); option (a) for the
tokens, the run alone accepting `W_WORKFLOW_UNBOUND_TOKEN` and the first release waiting for the
design's bindings fragment (point 3); option (a) for the items, with step 2's tries and option (b)
recommended in its place if only (b) runs beside the methodology's loop (point 4); `gate` a check,
not a second approval (point 5); the directive `global` and option (a) for the roles (point 6). A
finding of steps 1 … 2 that changes a point goes back to the approver before step 3.

## Steps

On branch `pack/governance-pull-request-merge-charter`; one commit per step that writes. Before
every commit, the privacy check and `check:texts` (`repository-practice` rules 2, 5; the hook runs
the staged checks). At this plan's `submit` (`draft → active`, on `main`, before step 1), `workflow
status` is read against `engine-practice` rule 9: a listing of this hand-run plan (W-17) is added as
a transient entry in the commit of the note that records it, with the patch bump, and removed at the
close.

1. **Reads** (product-owner). The inputs above; the names check of point 2. Findings that change a
   point go to the approver before step 2.
2. **The run on the engine** (dl-032 E2, dl-037 E1 and E2; architect for the draft). A draft of the
   pack as an overlay in a directory of its own under `tests/fixtures/`, untracked, never committed
   (plan-073's precedent): both workflows, the directive and the `roles.yaml` fragment. `npm run
   validate -- --overlay <draft>` on the releases it selects (0.3.0 and 0.3.2), composed with `base`
   alone, with `base` and `software`, with `software` and `methodology/kanban`, and with `software`
   and `methodology/scrum` (a leg `validate` skips is recorded with its line), its warnings recorded
   against point 3. Then, in a scratch repository outside this one, on WingFoil 0.3.2, composed with
   `software` and `methodology/kanban`: the main driven with two candidate items to the end of the
   sub, one approved and merged, one rejected back from `in-review`, resubmitted, then approved and
   merged, each through every state it takes (`in-review`, `in-progress`, `approved`, `done`), a
   third joining the `where` while the run is open; each task also driven through
   `methodology/kanban`'s `delivery` › `work-item` run at the same time; if the main's iteration is
   refused an item the methodology's run owns, option (b)'s `workflow start --element` tried on one
   (point 4); the entry's main driven the same way for two bugs (`in-review → resolved`); and, in a
   second scratch repository composed with `base` alone, the unconditional main driven for one task
   to `merge`; the forge's steps recorded by `finalize` only, no forge called; whether 0.3.2 runs
   the `where` of point 4 (a) and how it reports the unbound tokens. Recorded here with commands and
   exit codes, no local or scratch path. Its findings settle points 3 … 6 with the approver (dl-019,
   dl-037 E1).
3. **The charter** (product-owner). `npm run -s wingfoil -- memory add --type pack --title "Pull
   request merge" --set axis=governance --set name=pull-request-merge` (check the printed id:
   `pack-governance-pull-request-merge`); `pack_path` filled by editing the draft (W-02), the body
   committed before `submit` (W-04). Its sections as `pack-governance-feedback`'s (Purpose; Ships;
   Adaptations; Commitments to adopters; Adoption; Out of scope; Compatibility; Acceptance; Open
   points), step 2 cited.
4. **Independent review** of the charter by a subagent (dl-017), amended while `draft`, its record
   (dl-017 R3); a re-review when a fix changes a ruling (`engine-practice` rule 6). Then `memory
   submit` (`draft → proposed`); `workflow status` read again: the charter listed as ungated,
   `proposed`, with no open run carrying it (W-17), is added as a transient entry (rule 9) and
   removed once it is `accepted`; a later finding becomes an amendment while `proposed` (dl-037 E1).
5. **The approver's gate.** The approver accepts the charter (`proposed → accepted`) with the
   command handed over in full (`engine-practice` rule 4), or sends it back.
6. **Branch close.** The branch is text-only (the charter, this plan's notes): its CI on the frozen
   commit, the job durations recorded (dl-039 R3); `workflow list` exit 0 and `workflow status`,
   both read against rule 9's table; `git diff main --stat` naming only the charter and this plan;
   the privacy check of the branch's diff recorded. On the approver's OK, `--no-ff` merge into
   `main`, the push by the approver, `main`'s CI read; the branch removed. Point 7's questions and
   any item left owed added to `docs/owed-items.md` (`repository-practice` rule 4). The stage-close
   log at the close: `charter`, the evidence of its `produces`
   (`docs/memory/pack/pack-governance-pull-request-merge.md`, `accepted`), gates done and none open
   (`engine-practice` rules 3, 4). dl-020's ruling asked; `active → done`.

**Not in this plan:** the `design` tech-spec amendment and its WingFoil feedback note (the next
plan), the pack's tasks, its first release, the conversation pack's charter (after this one is
accepted, D8), any edit of the vision (W17's state row moves at its close).

## Handoff

- **claude (drafting for the product-owner and the architect; facilitator):** steps 1 … 4 and 6,
  except the approvals and the merge OK. It never runs `memory approve` or `memory reject`: it gives
  the approver the commands, with `cd`, `--reason` and the full id. No pull request. Files staged by
  name; reviews by an independent subagent with no part in the text.
- **Approver:** this outline before `submit` (the maintained line, point 1; points 3 … 6); any
  finding of steps 1 … 2 that changes a point; the charter's acceptance; the merge OK and the pushes
  of `main`; dl-020's ruling.
- **Gates:** the outline (done, 2026-12-10); the charter's acceptance (done, 2026-12-10,
  `1e673a2d`); the merge (open).
- **Done when:** `pack-governance-pull-request-merge` is `accepted` on `main`, step 2's run
  recorded, its review applied, the owed rows added, the branch's privacy check recorded, the branch
  CI and `main`'s CI `success`. The plan then goes `active → done` (`memory submit`).

## Execution Notes

- 2026-12-10: independent review (dl-017) of `48cf2467`: approve after amendments; no blocker, four
  major (point 3 (a) let the matrix accept a warning `pack-compatibility` refuses: now the run alone
  accepts it, the first release waiting for the design's bindings; the two runs over one item,
  dl-049 Q2 (a), not raised: added to point 4 and step 2; point 6 (a)'s variant with `developer`
  unsound, two mains iterating every task: rewritten, the entry's main over `bug`; step 2 short of
  `pack-cycle` › `charter`: the rejected item driven to the end, the bugs and a composition with
  `base` alone added), six medium (the bug's approved state `resolved`; the `where` keeping the
  approved state; `validate`'s releases 0.3.0 and 0.3.2; the `check:runs` criterion on the oldest
  and newest release and the adoption run; `workflow status` after `submit`, a transient entry if
  listed; option (b) a departure from D2 and D4), seven minor and one nit (citations, D5's move and
  Q6 (a) in point 7, the fake forge's comments left to the conversation pack, `compat.yaml`'s 0.2.2,
  the shards row, the stage-close log, a skipped leg, the scrum loop's name). All applied, with the
  reviewer's text, in the commit that records this note; a re-review is due (`engine-practice` rule
  6): points 3 and 6 changed their recommendations.
- 2026-12-10: re-review (`engine-practice` rule 6) of `9c503228`: approve after amendments; all
  eighteen first findings applied; one major (option (b)'s fallback untested against the same
  ownership refusal: step 2 now tries it, a WingFoil feedback note the candidate if both are
  refused), two medium (the `workflow status` read moved to this plan's `submit` on `main`; the
  charter listed as ungated once `proposed`, a transient entry), two minor (the adoption's bindings
  from the design's fragment; each main in the `check:runs` criterion) and one nit (the Context's
  sentence on the register). All applied, with the reviewer's text, in the commit that records this
  note, the plan's prose rewrapped; a further re-review of the major and the first medium, which
  change step 2 and where a read happens, follows.
- 2026-12-10: second re-review (`engine-practice` rule 6) of `01bbc15d`: approve; the rewrap changed
  no content beyond the agreed texts; two minor, wording only (option (b) recommended if step 2
  accepts it; step 2 naming option (b)'s try), applied with the reviewer's text in the commit that
  records this note; no further re-review.
- 2026-12-10: the approver's rulings on the outline, recorded above ("Come raccomandi"): every point
  as recommended.
- 2026-12-10: `main`'s CI before `submit` (`repository-practice` rule 3): run 48505587005 on
  plan-103's close push (`b352f495`) `cancelled` by the push of `74590230` (`main`'s concurrency
  group), its shard-2 jobs and `validate (22.12.0, 1)` `success` before it; run 48507981804 on
  `74590230`, which carries plan-103's close and this plan's draft, `success`, `validate (22.12.0,
  1)` 11 min 19 s, `(22.21.0, 1)` 17 min 5 s, `(22.12.0, 2)` 5 min 40 s, `(22.21.0, 2)` 6 min 45 s,
  none over 25 minutes, no job carrying any annotation; Pages 48507981811 `success`.
- 2026-12-10: `submit` (`draft → active`, `f52ec508`, on `main`); `workflow status` read against
  rule 9 after it: this plan not listed, the ungated elements dl-007 only, the diagnostics those of
  rule 9's table (`W_WORKFLOW_UNBOUND_TOKEN` on `pack-cycle`'s and `pack-release-cycle`'s check
  strings, `W_PHASE_PRODUCES_OWNER_IMPLICIT`, `W_PHASE_EXIT_STATE_UNDETERMINED`), so no transient
  entry. The branch `pack/governance-pull-request-merge-charter` opened from `f52ec508`.
- 2026-12-10, step 1 (reads): the inputs above read. The names check: no `pull-request`,
  `pull_request`, `forge.`, `open_pr` or `merge_pr` in WingFoil 0.3.2's installed package (its
  tokens `memory.*` only), in this repository's `.wingfoil/` (built-in and custom workflows and
  directives) or in `packs/`; the names the draft uses, the directive `pull-request-merge`, the subs
  `pull-request-integration` (over `task`) and `pull-request-bug-integration` (over `bug`, the entry
  with `software`) and their mains `pull-request-loop` and `pull-request-bug-loop`, are free.
  spec-001 §7.6 (asset files copied whole, one owner per path) and §9 (slots) read as point 4 cites
  them. No finding changes a point.
- 2026-12-10, step 2 (the run on the engine). The draft overlay under `tests/fixtures/`, untracked:
  `pack.yaml` (format 2, 1.0.0; the roles fragment `global: [pull-request-merge]`, the directive,
  `pull-request-loop` and `pull-request-integration`; with `software@^1`, `pull-request-bug-loop`
  and `pull-request-bug-integration`), README, CHANGELOG, three compositions (`base` alone, with
  `software` and `methodology/kanban`, with `software` and `methodology/scrum`). The sub's phases:
  `open` (`forge.open_pr`), `gate` (`agent.execute`, no `approval:`), `merge` (`forge.merge_pr`).
  - `npm run -s validate -- --overlay <draft>` exit 1: `matrix: self-test, 38 runs, 6 failed,
    tolerance applied: none`. The six failures are `workflow list` on each composition, on 0.3.0
    and 0.3.2, each line `W_WORKFLOW_UNBOUND_TOKEN` on `forge.open_pr` and `forge.merge_pr` and
    nothing else: warnings, the only ones ruling 3 (a) accepts for this run. The leg with `base`
    and `software` is skipped (`[+software]: skipped, no methodology`); WingFoil refuses that
    composition (`preset-cardinality: … axis methodology is required with software`), so the
    leg the step names cannot run: recorded, not a finding on the pack.
  - Scratch repository A, WingFoil 0.3.2, composed with `software`, `methodology/kanban` and the
    draft (`npm run compose` read the draft only once copied, for the compose, under `packs/`).
    `workflow list` exit 0, its diagnostics the four forge warnings. `sw-life-cycle` driven to
    `delivery` with a release `in-development` and three tasks; every gate the approver's, from
    commands handed over; every other step by `workflow finalize` (exit 0 each), no forge called.
  - Point 4 (a) holds on 0.3.2: `pull-request-loop`, started with no candidate, read `complete`
    (W-22), then took each task live as it reached `in-review` (F-039's behaviour), while
    `work-item` owned it; no ownership refusal, so option (b) was not needed and not tried. task-001
    went `in-review → approved → done` with `open`, `gate` and `merge` credited to the main's run;
    task-002 was rejected (`in-review → in-progress`), rebuilt (`work-item.build` re-entered),
    resubmitted, approved, merged and done, its open pull request reused; task-003 joined the
    `where` while the run was open (`eligible 1, complete 2`) and went to `done`. The run read
    `complete 3`; `sw-life-cycle` then moved on to `release-submit`.
  - The entry's main over `bug`: `pull-request-bug-loop` took both bugs at `in-review`, `open`,
    `gate` and `merge` finalized for each after `in-review → resolved`; then `resolved → closed`.
    Its plan was named after bug-002, and a second `bug-ingest` named its plan after bug-001 and
    stayed open with no element: F-048, already filed.
  - Scratch repository B, composed with `base` and the draft: `workflow list` exit 0 with the two
    forge warnings; one task driven `draft → pending → backlog → in-progress → in-review →
    approved → done`, the unconditional main taking it live at `in-review`, `open`, `gate` and
    `merge` finalized; the run read `complete 1`.
  - Findings for points 5 and 7. (i) The engine does not hold `merge` behind `gate`: both are
    offered in turn and finalized on the record alone, so the gate is the check's own work (point
    5). (ii) `work-item.done` was offered before the item's `merge`: nothing in the engine orders
    `done` after the merge, so the directive must. (iii) Once an item has entered the iteration it
    stays on its frontier after it leaves the `where`: with task-002 back `in-progress`, `gate` was
    still offered and `workflow finalize --dry-run` on it exited 0; the check must refuse an item
    no longer in the `where`. A WingFoil feedback note on (iii) is the design plan's (point 7).
    (iv) A task or a bug the main carries at a gated state, with no methodology run or with its
    `bug-ingest` closed, is listed by `workflow status` as ungated, "no open workflow carries it"
    (F-045's neighbour; the register's row opened at plan-103's close names bugs only: widened to
    tasks at this plan's close, step 6). `workflow status` after the runs: nothing ungated in A
    once the bugs were closed; B's run complete.
- 2026-12-10: the approver's ruling on step 2's findings (dl-019, dl-037 E1), in chat: "Come
  raccomandi". Points 3, 4 (a) and 6 (a) stand as ruled, option (b) not needed; point 5 stands with
  two additions the charter carries: the `gate` check refuses an item no longer in the main's
  `where`, and the directive orders the methodology's `done` (a bug's `closed`) after the item's
  `merge`. Finding (iii) goes to the `design` phase's WingFoil feedback note (point 7); the register
  row of finding (iv) is widened to tasks at the close (step 6). Point 8's composition of `base` and
  `software` is replaced in the charter by the compositions WingFoil accepts (`base` alone, and
  `software` with each methodology), as step 2 records.
- 2026-12-10, step 3: the charter `pack-governance-pull-request-merge` added (`f894bdc5`, the id as
  expected), its body written from the outline, the rulings and step 2, `pack_path` and `requires`
  filled by editing the draft (W-02).
- 2026-12-10, step 4: the charter's independent review (dl-017) of `64972fcc`, approve after
  amendments, 0 blocker, 2 major, 4 medium, 6 minor, 3 nit, all applied (the charter's Execution
  Notes record each); no re-review, no finding changing a ruling, a rule or the scope. The two
  acceptance criteria added from the approver's ruling on step 2's findings are marked so in the
  charter, for the approver's acceptance.
- 2026-12-10, step 4: `memory submit` of the charter (`draft → proposed`, `e1e9303f`); `workflow
  status` read against rule 9 after it: the ungated elements dl-007 and the charter, `proposed`,
  carried by no open run (W-17), as step 4 expected; the diagnostics those of rule 9's table. The
  charter's listing added as a transient entry of `engine-practice` (1.3.1, the Date 2026-12-10) in
  the commit that records this note, removed once it is `accepted`.
- 2026-12-10, step 5: the approver accepted the charter (`proposed → accepted`, `1e673a2d`), with
  the command handed over in full. `workflow status` after it: the ungated elements dl-007 only, so
  the transient entry removed in the commit that records this note (`engine-practice` 1.3.2, rule
  9: its addition and removal in different commits, each bumped).
- 2026-12-10, step 6 (close). The register (`repository-practice` rule 4), in the commit that
  records this note: the row of the item listed as ungated widened to a task or a bug a governance
  pack's main carries with no methodology run carrying it, or once its `bug-ingest` is closed
  (finding (iv)), its Source extended with this plan; point 7's questions as one new row, the
  `design` phase of `governance/pull-request-merge` (the charter's Open points 1 … 5, the bindings
  fragment, dl-049 D4's feedback note with finding (iii)), owner claude, trigger the next plan after
  this one's close. `git diff main --stat` names the charter, this plan and, beyond the two step 6
  names, `docs/owed-items.md` (this step's rows) and `engine-practice` (its version line only, 1.3 →
  1.3.2, the transient entry of steps 4 and 5 added and removed). `workflow list` exit 0 and
  `workflow status` read against rule 9's table at the close: the diagnostics those of the table,
  the ungated elements dl-007 only. The privacy check (`repository-practice` rule 2) of the branch's
  diff and messages against `main`: no local or temporary path, no session or transcript, no private
  or coordinating project.
  - **Stage-close log** (`engine-practice` rule 3): phase `charter`; its `produces`,
    `docs/memory/pack/pack-governance-pull-request-merge.md`, `accepted` (`1e673a2d`); the run on
    the engine recorded (step 2); gates done: the outline (2026-12-10), the ruling on step 2's
    findings (2026-12-10), the charter's acceptance (2026-12-10); open: the merge OK, the push of
    `main` by the approver, dl-020's ruling.
  - The branch CI on the frozen commit, the close review, the merge and `main`'s CI follow, each
    recorded when done.
- 2026-12-10: close review (dl-017) of `00c32c8c`: approve after amendments; no blocker or major;
  one medium (the close's `workflow list` and `workflow status` reads unrecorded: recorded), two
  minor (Handoff's gate of the acceptance still open: done; the diff naming two files beyond step
  6's: said) and two nits (the charter's Adaptations still reading "to be widened", left as
  accepted; the new register row's Source cited as the widened row's: applied). All applied with
  the reviewer's text in the commit that records this note; no re-review (`engine-practice` rule
  6).
- 2026-12-10: the branch CI on the frozen commit `00c32c8c` (dl-039 R3): run 48579177486 `success`,
  `validate (22.12.0, 1)` 11 min 21 s, `(22.21.0, 1)` 17 min 9 s, `(22.12.0, 2)` 6 min 46 s,
  `(22.21.0, 2)` 8 min 34 s, none over 25 minutes, no job carrying any annotation. The commits after
  it change only this plan's notes and the register's Source cell (docs only, no rerun). The merge
  OK is asked next.
- 2026-12-10: the merge, on the approver's OK: `--no-ff` into `main` (`7561b77d`), `check:texts`,
  `workflow list`, `lint` and `check:composition` exit 0 after it, `workflow status` listing dl-007
  alone as ungated; pushed by the approver. `main`'s CI on `7561b77d`: run 48586433311 `success`,
  `validate (22.12.0, 1)` 11 min 30 s, `(22.21.0, 1)` 14 min 15 s, `(22.12.0, 2)` 6 min 39 s,
  `(22.21.0, 2)` 5 min 16 s, none over 25 minutes, no job carrying any annotation; Pages
  48586433632 `success`. The branch removed.
- 2026-12-10: dl-020, the approver's ruling: no erratum to fold back ("Confermo, niente"); no wave
  opened and no tech-spec built on, the `design` phase's plan naming its errata. Handoff's "done
  when" met: the charter `accepted` on `main`, step 2's run recorded, its review applied, the
  register's rows added, the privacy check recorded, the branch CI and `main`'s CI `success`. Every
  gate done. This plan `active → done`.
