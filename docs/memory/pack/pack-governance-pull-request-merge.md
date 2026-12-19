---
id: pack-governance-pull-request-merge
type: pack
title: "Pull request merge"
status: active
axis: "governance"
name: "pull-request-merge"
slot: ""
pack_path: "packs/governance/pull-request-merge"
requires: ["base@^2"]
conflicts: []
---

## Purpose

`governance/pull-request-merge` gives a project governed by WingFoil, hosted on a forge, a way to
bring each item to its integration branch through a pull request: opened once the item reaches
review, checked against the approver's approval, and merged with a merge commit, GitHub first
(dl-049 D7), so that the history WingFoil reads after the merge is the one a local `--no-ff` merge
would leave (dl-049 D2, D4). The forge's approval is a signal, never a WingFoil approval: the item's
approval stays the methodology's gate. The pack runs beside the methodology's item loop and changes
none of it. Its catalog pack id is `governance/pull-request-merge`, its directory
`packs/governance/pull-request-merge` (dl-049 D1). It requires `base@^2` alone; what reads
`software`'s `bug` type is in one conditional entry, `with: software@^1` (spec-001 §6.5), so the
pack composes with or without `software`. The `governance` axis has cardinality "many": it composes
beside any other governance pack, with no `conflicts`. The comments and reviews of a pull request
are the conversation pack's (dl-049 D8), which builds on this one. plan-104 holds the approver's
rulings this charter applies and the run on WingFoil 0.3.2 they rest on (dl-032 E2).

## Ships

**Workflows** (`workflows/`; plan-104 points 2, 4 and 6):

| Workflow | Kind | Phases (role) |
|---|---|---|
| `pull-request-loop` | main | `integrate` (`iterate_over: task`, `where: { status: [in-review, approved] }`, `include: pull-request-integration`) |
| `pull-request-integration` | sub, `element: task` | `open` (product-owner: the push, `forge.open_pr(from: item-branch, to: integration-branch)`) → `gate` (product-owner: `agent.execute`, no `approval:`) → `merge` (product-owner: `forge.merge_pr(method: merge)`) |
| `pull-request-bug-loop` (only with `software`) | main | `integrate-bugs` (`iterate_over: bug`, `where: { status: [in-review, resolved] }`, `include: pull-request-bug-integration`) |
| `pull-request-bug-integration` (only with `software`) | sub, `element: bug` | `open` → `gate` → `merge`, as above, role `developer` |

- **One main per type** (plan-104 point 4 (a)). Each iteration's `where` names the type's review
  state and its approved state (`approved` for `base`'s task, `resolved` for `software`'s bug), so
  an item stays in the run from review until it is merged. A second main over `task` in the entry
  is excluded: both would iterate every task (point 6).
- **How it runs on WingFoil 0.3.2** (plan-104 step 2: the runs on 0.3.2, `validate` on 0.3.0 and
  0.3.2). The main, started with no candidate, reads `complete` (W-22) and then takes each item live
  as it reaches review (F-039's behaviour), while the methodology's run (`work-item` under Kanban's
  `delivery`) owns the item: 0.3.2 refuses neither, and each `open`, `gate` and `merge` is credited
  to the main's run. An item rejected back from review and resubmitted keeps its open pull request;
  an item that enters the `where` while the run is open joins it. A project starts the main once.
- **What the engine does not hold** (plan-104 step 2). 0.3.2 offers `merge` after `gate` on the
  record alone, offers the methodology's `done` before the item's `merge`, and keeps an item on the
  sub's frontier after it leaves the `where` (with a rejected task back `in-progress`, `gate` was
  still finalizable; W-22). The `gate` phase and the directive below carry these rules.
- **The `gate` phase: a check, not a second approval** (plan-104 point 5, and the approver's ruling
  on step 2's findings). The role that runs `gate` checks, before it records the step, that the item
  is still in the main's `where` at its type's approved state (`approved` for a task, `resolved` for
  a bug) and that the pull request's head carries the item's `wf(<type>): approve <item> [in-review
  → <that state>]` commit and its finalize; it refuses the step if either fails. The CI file of
  dl-049 D5 checks the same on the forge. `gate` declares no `approval:`: the approver is asked
  once, at the methodology's gate.
- **The tokens** `forge.open_pr` and `forge.merge_pr` have no binding until the `design` phase's
  bindings fragment (dl-049 D4, plan-104 point 3 (a)): every composition holding the pack warns
  `W_WORKFLOW_UNBOUND_TOKEN` on them (Compatibility). Until then no release ships; the charter's run
  recorded the forge's steps by `workflow finalize` only.
- No workflow or directive name the pack ships equals a WingFoil 0.3.2 built-in, a `custom/` file
  of this repository, or a name of the catalog's packs, and no `forge.`, `open_pr` or `merge_pr`
  token is in use (plan-104 step 1).

**Directive** (`directives/pull-request-merge.md`, unconditional): an item reaches its integration
branch only through a pull request merged with a merge commit, never squash or rebase; the pull
request's title names the item's id; a forge approval is a signal, never a WingFoil approval; the
`gate` check above, its refusal of an item no longer in the `where` included; the methodology's
`done` (and a bug's `closed`) only after the item's `merge` is recorded, since the engine does not
order them (plan-104 step 2); how the mains are started.

**`roles.yaml` fragment:** `global: [pull-request-merge]`, the rule holding for
every role that pushes or merges (plan-104 point 6). No `dna.yaml` or `memory.yaml` fragment, no
Memory type.

**Roles** (no new role): `product-owner` on the task sub's phases whatever the composition (`base`
declares it), `developer` on the bug sub's (`software` declares it); the approver's gate stays the
methodology's. The agent opens, checks and merges in the role its phase binds and never approves:
it hands the approver the exact command.

**Files the project adds** (beside the README, plan-104 point 2): the merge gate's CI file and its
script over `wingfoil memory history <id> --format json` (dl-049 D5, Q4 (a)), which also makes a
squash or rebase merge visible, and a pull request template whose `Implements:` line is the item's
id. Their kind (an asset copied whole, a README excerpt) is the `design` phase's (Open points 2). No
hand-written bindings file ships (plan-104 point 3): the first release waits for the `design`
phase's fragment.

**`README.md` and `CHANGELOG.md`:** the README after spec-002 §2, its examples as fixtures (§2.4),
the branch protection described there and recorded as a `service` element where the project has
that type (dl-049 D2); the CHANGELOG's first line the tag annotation.

**Parameters:** none in this charter; the integration branch's name and the bindings' parameters are
the `design` phase's (Open points 1).

## Adaptations

Listed in the README's "Sources and adaptations" (spec-002 §2):
- the forge's steps are done on the forge by the phase's role and recorded by `workflow finalize`:
  WingFoil executes no step before its v1.0 (dl-049 Q7), bindings or not; the charter's run called
  no forge (plan-104 step 2);
- the engine does not hold `merge` behind `gate`, `done` behind `merge`, or a sub's step behind the
  `where`: the `gate` check and the directive hold them (plan-104 step 2);
- a completed main takes a new item at review until it is ended (F-039);
- with no methodology run carrying the item, or with a bug's `bug-ingest` closed, `workflow status`
  lists an item the main carries at a gated state as ungated (`docs/owed-items.md`, the row opened
  at plan-103's close, to be widened to tasks at plan-104's close, step 6).

## Commitments to adopters

As `base`'s and the published packs' (plan-041, R1), binding on every version of
`governance/pull-request-merge`: the parameters' defaults, once the `design` phase adds any, are
the convention for new projects; existing adopters set their current values and move no file;
workflow names and phase names are fixed, and a version that renames or restructures any of them
ships an old → new key mapping (WingFoil dl-187) and is a major (`pack-semver`). Another forge is
another binding set, not a schema change (dl-049 Q6 (a)). The pack enters the official catalog with
a maintained line (dl-001 D7), confirmed by the approver at plan-104's outline (ruling of
2026-12-10).

## Adoption

**Any WingFoil project on GitHub** (dl-049 D7; another forge is another binding set, Q6 (a)): the
pack added with `base`, with or without `software` and with any methodology; the forge's bindings
taken from the pack's bindings fragment (the `design` phase's) and adapted to the project's forge;
the CI file and the pull request template added; the branch protection set as the README describes;
`pull-request-loop` (and, with `software`, `pull-request-bug-loop`) started once. A project that
keeps a workflow or directive of one of the pack's names renames it or maps it before it adopts
(WingFoil refuses two workflows of one name). The README gives the procedure (F6.1, spec-002 §2.3).

**This repository** does not adopt it (dl-049 D10).

## Out of scope

- The methodology's item loop and its approval gate, which a governance pack cannot change
  (spec-001 §7.6, §9; dl-049 Q2).
- A pull request's comments and reviews: the conversation pack (dl-049 D8), which also extends the
  fake forge.
- Squash and rebase merges: never offered.
- A forge's own configuration beyond the branch protection the README describes; a forge other
  than the bindings' is another binding set (Commitments).
- Executable logic in the pack beyond the files the project adds; WingFoil's governance-check verb,
  until a WingFoil release ships it (Open points 3).

## Compatibility

- `pack.yaml` format 2 (spec-001 §5, a new pack): one conditional entry `with: software@^1`;
  `formats`: `roles: 1`, `workflow: 1`, `directive: 1`; `requires: [base@^2]`, `conflicts: []`,
  `requires_capabilities: [workflow-engine]` (element-bound includes); no `tensions`.
- The oldest release of its matrix is WingFoil 0.3.0; the range is computed from `compat.yaml`,
  never written here.
- **The warning until the design** (plan-104 point 3 (a)). plan-104's draft, validated with `base`
  alone, with `software` and `methodology/kanban`, and with `software` and `methodology/scrum`, on
  0.3.0 and 0.3.2: 38 runs, 6 failed, each failure the `W_WORKFLOW_UNBOUND_TOKEN` warning on
  `forge.open_pr` and `forge.merge_pr` and nothing else. Only that run accepts the warning;
  `pack-compatibility`'s rule of no warning holds for `author`'s exit and for publication, so the
  first release waits for the bindings fragment; if the `design` phase cannot remove the warning, a
  `governance-evolution` run on `pack-compatibility` is needed, which this charter does not decide.
- A composition of `base` and `software` with no methodology is refused by WingFoil
  (`preset-cardinality`) and skipped by `validate` (plan-104 step 2): the entry is validated with a
  methodology only.
- No feedback note to WingFoil for this charter (dl-021 R1); the `design` phase's note is dl-049
  D4's (Open points 4).

## Acceptance

dl-049 D6's criteria, each with its checker: **[V]** the validation command, the lint or a test
under `tests/`; **[E]** an element check or a recorded run; **[A]** the approver.
- **Composition [V]:** the pack composes with `base` alone, and with `software` and each published
  methodology, on the releases the matrix selects, with no warning (`pack-compatibility`), once the
  `design` phase's bindings fragment is in; `requires` names only `base@^2`, `conflicts` is empty.
- **Runs [V]:** its preset (the name `author` proposes) and a `check:runs` scenario starting every
  main the pack ships (`pull-request-loop`; `pull-request-bug-loop` with `software`) on the oldest
  and the newest release the matrix selects (dl-032 E3), each main driven for two items to `merge`,
  one of them rejected and resubmitted on the way (added from the approver's ruling on step 2's
  findings).
- **The rules the engine does not hold [V]:** the offline end-to-end script below shows the `gate`
  check refusing an item not at its approved state, and an item that has left the `where`, and
  `done` coming only after `merge` under the directive (added from the approver's ruling on step 2's
  findings).
- **Adoption run [V]:** once per `init` template if the README carries install steps (dl-032 E3),
  prepared by `author`, run at `first-release`.
- **Offline end-to-end [V]:** a script with a fake forge checks at least: the gate fails before the
  approval and passes after it; a merge commit leaves WingFoil's deduction equal to a local
  `--no-ff` merge; a squash is refused.
- **Fake forge [V]:** it covers the subset of `gh pr create|view|merge` the pack uses, stores each
  object as a JSON file, and a contract test checks it against recorded outputs of `gh`; the
  comments and reviews are the conversation pack's (dl-049 D8).
- **Live run [E]:** a manual run against a public sandbox GitHub repository, recorded at the first
  release (`pack-release-cycle`), never in CI.
- **Support claims [A]:** the catalog says "supported" only for what these checks cover, read at the
  review.
- **Examples [V]:** the README's examples as fixtures under
  `tests/fixtures/examples/pull-request-merge/`, one without `software`, one with `software` and a
  methodology (spec-002 §2.4).
- **Catalog [V]:** CB-1 … CB-3 and CB-6 at the first tag (CB-4 and CB-5 are the catalog index's,
  spec-002 §6); presets unchanged (`classic-scrum`, `classic-kanban`), the pack optional.
- **Exit criterion** (`pack-cycle` › `author`, dl-032 E4): the criteria above met, every composition
  validated with no warning on every compatible release.
- **Proposed tasks** (`author`, after the `design` phase, `pack:
  pack-governance-pull-request-merge`; plan-104 point 9): (1) the workflows and the directive, the
  directive gaining the `gate` refusal and the order of `done` after `merge`, and the ending of the
  mains; (2) the fake forge and its contract test; (3) the gate's CI file, its script and the pull
  request template; (4) the offline end-to-end script and the `check:runs` scenario; (5) the README,
  its examples and the preset; one `kanban-delivery` iteration each. The `author` phase's plan rules
  the list.

## Open points

For the `design` phase (dl-049 D4, `pack-cycle` › `design`, the next plan; an amendment of
spec-001):
1. **The bindings fragment:** spec-001 O4 reopened for a fragment binding `forge.open_pr` and
   `forge.merge_pr`, its parameters (the integration branch, the item branch's name), and how it
   removes the `W_WORKFLOW_UNBOUND_TOKEN` warning.
2. **The kinds of the files the project adds:** the gate's CI file, its script and the pull request
   template.
3. **The governance check:** dl-049 D5's move to WingFoil's governance-check verb (Q4 (b)) once a
   WingFoil release ships it.
4. **The WingFoil feedback note** dl-049 D4 lists: the `forge.*` token family in WingFoil spec-003;
   a test that the deduction and the governance check read a merge commit written by the forge as a
   local `--no-ff` merge; with it, plan-104 step 2's finding that a sub's step stays finalizable on
   an item that has left its main's `where` (W-22; the approver's ruling on step 2's findings).
5. **Another forge** is another binding set, not a schema change (dl-049 Q6 (a)): kept as a
   commitment the bindings' shape must allow.

## Execution Notes

- 2026-12-10: written under plan-104 step 3 from its outline, its rulings, its step 2 run and the
  approver's ruling on step 2's findings; `pack_path` and `requires` filled by editing the draft
  (W-02).
- 2026-12-10: independent review (dl-017) of `64972fcc`: approve after amendments; no blocker, two
  major (D7's GitHub first carried in Purpose and Adoption; the forge's steps done by the phase's
  role, WingFoil executing no step before its v1.0, dl-049 Q7, and no release before the bindings
  fragment), four medium (a claim on where `submit` and `approve` are credited, which step 2 did
  not record, dropped; the `gate` sentence's refusal covering both conditions; the `roles.yaml`
  fragment's `global` a top-level key; the mains' ending, neither ruled nor run, moved to the
  `author` phase's task (1)), six minor (the two criteria added from the approver's ruling on step
  2's findings marked so; point 9's `kanban-delivery` iteration; the CI file showing a squash or
  rebase; what ran on which release; D2 and D4 cited; no hand-written bindings file) and three
  nits (W-22 cited for an item kept after it leaves the `where`; the register row's widening still
  to come; the directive's new clauses named in task (1)). All applied, with the reviewer's text,
  in the commit that records this note. No finding changes a ruling, a rule or the scope: no
  re-review (`engine-practice` rule 6).
- 2026-12-10, plan-105 (`pack-cycle` › `design`): spec-004 ("Pack bindings and the files a project
  adds"), approved by the approver, answers Open points 1 … 5. The pack ships a bindings fragment
  (`pack.yaml` format 3) binding `forge.open_pr` to `gh pr create --base {to} --head {from} --title
  {title} --body-file .github/pull_request_template.md` and `forge.merge_pr` to `gh pr merge {pr}
  --merge`; `author` amends the tokens to `"forge.open_pr(to: {{integration_branch}})"` and
  `forge.merge_pr` with no `method:` argument, and adds the parameter `integration_branch` (default
  `main`, `match: "^[A-Za-z0-9._/-]+$"`). The CI file, the gate script and the pull request template
  ship under `extras/`. The gate reads the approve from `memory history` and the gate's finalize
  from the `git log` trailers after it (spec-004 §6.4). A `tooling-change` plan implements the
  format before `author`.
- 2026-12-15, plan-108 (`author`), at its close; the approver's rulings of plan-108, the body
  unchanged:
  - **The tasks:** three pack tasks, not the five proposed, since the layout and README rules make
    a pack task before the README's fail the branch's lint and the README names each extra's
    target (plan-108 point 1): task-125 (the workflows, the directive, the bindings, the extras,
    the examples and the presets, the proposed tasks 1, 3 and 5; merged at `930dbb50`), task-127
    (the fake forge and its contract test, task 2; merged at `e69781e9`) and task-128 (the
    end-to-end script, the `check:runs` scenario and the adoption run, task 4; merged at
    `12a9a397`); beside them task-126 (plan-109, `tooling-change`) added the `reject` step to
    `check:runs` (merged at `7df4c131`).
  - **The examples and presets:** `base-only`, `with-kanban` (`integration_branch: trunk`) and
    `with-scrum`; two presets, `pull-request` and `kanban-pull-request`, their `catalog.yaml`
    entries at `first-release` (point 3), their profiles "Code reviewer" and "Team developer",
    `04_personas.md` §2's, in place of point 3's (the approver's ruling on task-125's body,
    dl-019); `classic-scrum` and `classic-kanban` unchanged.
  - **The mains' ending:** a main is ended only when the project stops using the pack, and only
    when no item is between review and `merge` (point 4).
  - **The rejected item's evidence:** `check:runs`' `reject` step (point 5 (a)), each main of
    `tests/fixtures/runs/pull-request-merge.yaml` driving one of its two items through a reject and
    a resubmission.
  - **The recorded outputs:** the read-only `gh` calls recorded from an existing public repository,
    every identity field fictional; the outputs of `gh pr create` and `gh pr merge` written by hand
    (point 6), and `merge` of an already merged pull request read as `gh` 2.45 does (a warning,
    exit 0, nothing written; the approver's dl-019 ruling on task-127), both checked at
    `first-release`'s live run (`docs/owed-items.md`).
  - **`done` after `merge`:** the directive's procedure, shown by the end-to-end script, spec-004
    §6.4 unchanged (point 7).
  - **The gate's readings** the approver ruled on task-125 (dl-019), each tightening spec-004
    §6.4: the push check's item id from the gate finalize's `WingFoil-Element` trailer,
    cross-checked with the merge message's title; the title read first and the `Implements:` line
    too, two different items failing; a pull request bringing two items' gate finalizes, and a
    merge commit of more than two parents, failing; the commits a pull request brings read as
    `HEAD --not refs/remotes/origin/<GATE_BRANCH>`.
  - **The README's claims:** the push's forge path, which "When to use it" and install step 6 call
    one "the pack's checks do not yet cover", is covered offline against the fake forge since
    task-128; their rewording is owed at `first-release` (`docs/owed-items.md`); the `with-kanban`
    example's bug "beside a task in review" stands as an illustration (the approver's ruling at
    task-128's `approve`).
  - **The exit criterion's evidence:** in task-125, Composition [V] (the three examples and the two
    presets validated on 0.3.0 and 0.3.2, 0.3.1 by range as plan-086 read it; `validate` 42 runs
    and the overlays with 0 failed, no `W_WORKFLOW_UNBOUND_TOKEN`), Examples [V] (the README rules
    on the three examples) and Catalog [V] (`classic-scrum`, `classic-kanban` and `catalog.yaml`
    unchanged); Fake forge [V] in task-127 (30 cases of `tests/fake-forge.test.ts`, provisional for
    the outputs written by hand); in task-128, Runs [V] on task-126's `reject` step
    (`pull-request-merge.yaml`'s five runs on 0.3.0 and 0.3.2, `check:runs` 98 → 112 runs), Rules
    the engine does not hold [V] and Offline end-to-end [V] (`tests/pull-request-merge-e2e.test.ts`,
    37 cases on `base-only` and `with-kanban` with WingFoil 0.3.2); Adoption run [V] prepared
    (`tests/fixtures/runs/adoption-pull-request-merge.yaml`, Scrum and Kanban on `with-kanban`) for
    `first-release` to cite; Support claims [A] read at task-125's and task-128's reviews and
    `approve`. CB-1 … CB-3 and CB-6 are the first tag's; Live run [E] is `first-release`'s.
- 2026-12-18, plan-110 (`first-release`, `activate`): `governance/pull-request-merge` 1.0.0
  published (prel-013): the tag `governance/pull-request-merge@1.0.0` at `df314ab4`, the catalog
  commit `2e43ab3e`, the range `>=0.3.0 <=0.3.2`, the digest
  `sha256:c3a4efdf94e6478ee7ba6631c674acb336d06c94b2c3054a8489a8d4af0ba356`. `activate`'s two
  checks hold: the tag is on origin, and `catalog.yaml` on `origin/main` lists 1.0.0. At the first
  tag: CB-1 (`check:packs`, the README rules and the CHANGELOG check, 119 files, 0 problems), CB-2
  (the three README examples and the two presets composed twice, byte-identical, and run on 0.3.0
  and 0.3.2, 10 runs, each `pass`, no warning) and CB-3 (the README's "Install and update" against
  `compat.yaml`, the temporary mark kept) on prel-013's validated commit `e7734470`, the tag's CI in
  publication mode `success`; CB-6's live check passed for the pack (prel-013 › Publication) and,
  after the presets' commit `ee69082f`, for `pull-request` and `kanban-pull-request` (plan-110 ›
  Execution Notes). Live run [E]: task-130's, in the sandbox `wingfoil/pull-request-merge-sandbox`
  on 2026-12-17, two tasks merged with a merge commit, approved by the approver at `310d82e4`; the
  adoption run of dl-032 E3 cited: `adoption-pull-request-merge.yaml`, 4 runs, each `pass`, with
  the pack's scenario `pull-request-merge.yaml`, 10 runs (prel-013 › Validation). Catalog [V]:
  `classic-scrum` and `classic-kanban` unchanged, the pack optional. `accepted → active`, the
  `memory submit` and its push run by the approver (plan-110 point 11). The retrospective is this
  pack's own `pack-cycle` one, in the plan right after plan-110 (plan-110 point 12; its owed row).
- 2026-12-19, plan-114: `retrospective` completed: this pack's own, covering plan-104 … plan-110
  with plan-113, ruled by dl-062 (approved 2026-12-19) on the inventory of 2026-12-19
  (`docs/retrospectives/2026-12-19-pack-governance-pull-request-merge-friction-inventory.md`);
  two changes of governance, each to its own `governance-evolution` plan (dl-062 C1, the agents'
  permissions; C2, a push of `main` confirmed by `git ls-remote`); one feedback note, F-059 (a
  `run` binding's `args` patterns neither required per placeholder nor applied), with W-23; the
  drift of this charter's Open points (still "an amendment of spec-001", answered by spec-004)
  and of its body left stale at `author` added to the charter drifts row (dl-062 D2), amended in
  place by this pack's next cycle. The rows of this pack's retrospective and of the sandbox moved
  to Closed. `pack-cycle` › `retrospective` is complete for this pack.
