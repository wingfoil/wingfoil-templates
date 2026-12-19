---
id: plan-114-pack-cycle-retrospective-the-governance-pull-request-merge-cycle
type: plan
title: "pack-cycle retrospective: the governance/pull-request-merge cycle"
status: active
workflow: "pack-cycle"
phase: "retrospective"
tags: ["process","retrospective","feedback","governance","forge","W17"]
---

## Context

The `retrospective` phase of `pack-cycle` (v10) for `pack-governance-pull-request-merge`, `active`
since 2026-12-18 (plan-110 › step 9, `cbff4f2e`). Ruled by the approver on 2026-12-16 (plan-110
point 12): this pack's own retrospective, in the plan right after plan-110, covering plan-104 …
plan-110 (the charter, `design`, the format's two tooling plans, `author` with plan-109, the first
release); no other pack's cycle ran with it, so none shares it (dl-033 O2). It is **not** the
periodic retrospective: `engine-practice` rule 10 runs that one before WingFoil's release planning
and after a pack-deprecation, and neither has come since plan-098 (dl-059). This plan settles the
register's row "`governance/pull-request-merge`'s own `pack-cycle` retrospective" (plan-110 point
12; dl-033 O1, O2).

The cycle: plan-104 `charter` (dl-049 D1, D8), plan-105 `design` (spec-004), plan-106 and plan-107
`tooling-change` (spec-004's checks; the CI's shards, the bindings overlay, ruling C's errata),
plan-108 `author` (task-125, task-127, task-128) with plan-109 (`reject` in `check:runs`, task-126),
plan-110 `first-release` and `activate` (task-130's live run, prel-013), and plan-113
(`tooling-change`, task-131), opened by plan-110's rehearsal; 2026-12-10 … 2026-12-19. It is W17's
first pack (dl-049), the first pack at `pack.yaml` format 3 and with a bindings fragment, the first
catalog and index at format 3, the first pack with a live run against a forge (the sandbox
`wingfoil/pull-request-merge-sandbox`, a machine account), the first with a fake forge and its
contract test, and the first `approve-publication` on SA-2 (`engine-practice` rule 8).

**The workflow** is WingFoil's built-in `retrospective` v1 (`explore`, `additional-points`,
`capture`, `approve`), included by `pack-cycle` v10, hand-run with rule 3's mapping (`pack-cycle` is
not on the engine, W-17). A change of governance is a point, ruled by its own `governance-evolution`
run in a plan of its own (rules 1, 2); a defect of WingFoil itself is a feedback note
(`wingfoil-cli` rule 3), not a decision. The friction inventory follows rule 10:
`docs/retrospectives/<YYYY-MM-DD>-pack-governance-pull-request-merge-friction-inventory.md`.

**The models** are plan-088 (`governance/wingfoil-dogfood`'s own retrospective, the inventory of
2026-11-25, dl-052) and plan-098 (the first retrospective after the adoption, the inventory of
2026-12-09, dl-059), with dl-036 R1's rule for a pack's own retrospective: it proposes keep, assign
or drop only for the register's rows its cycle touched, and lists the others as "not touched", which
keeps them.

**Preconditions, met.**
- `governance/pull-request-merge` 1.0.0 published (prel-013 `released`; the tag at `df314ab4`, the
  catalog commit `2e43ab3e`; the presets' commit `ee69082f`), the charter `active` (`cbff4f2e`); the
  sandbox archived by the approver (read with the machine account: `archived: true`).
- plan-104 … plan-110 and plan-113 `done`, their tasks (task-122 … task-128, task-130, task-131),
  spec-004 and prel-013 closed as their plans record.
- `main` at this plan's `memory add`, over `4c949d65` (plan-110's `done`), whose CI is recorded in
  the Execution Notes before `submit` (`repository-practice` rule 3).

**Numbers** (`repository-practice` rule 4): a future element is named by its purpose, its number the
one `memory add` gives.

## Proposed outline (ruled by the approver before `submit`)

Each point has a recommendation.

1. **Scope, period and names.** *Recommended:* the scope `pack-governance-pull-request-merge`; the
   inventory named as rule 10 says, dated the day it is committed; the decision-log "Retrospective
   pack-governance-pull-request-merge <YYYY-MM-DD>", tagged `retrospective`. The period is the
   commits `b352f495..4c949d65` (plan-103's close to plan-110's `done`, 2026-12-10 … 2026-12-19).
   The cycle read as plan-104 … plan-110 with plan-113 (opened by plan-110 step 5), without plan-111
   and plan-112 (point 2): the approver rules this reading.

2. **The sources.** *Recommended:*
   - **mined:** plan-104 … plan-110 and plan-113, with their outlines, rulings, Execution Notes and
     closes; task-122 … task-128, task-130 and task-131 with their reviews; spec-004 and its
     fold-backs: spec-001 amended from it (plan-105 step 7), ruling C's errata in spec-004 and
     spec-002 (plan-106, folded back at plan-107 step 2), the errata of spec-001 and spec-004
     (plan-110 step 4); prel-013; the charter with its Execution Notes and Open points; dl-049 (D1 …
     D10) and its notes;
   - the register's rows added, changed or closed in the period, the notes F-057 and F-058, written
     in the cycle, F-056 which W-22 shares, and the known behaviours they cite (W-17, W-22);
   - the git log and the public CI runs of the period, and `npm run -s measures -- --since b352f495
     --until 4c949d65` (`engine-practice` rule 9; dl-060 R1 asks it of the periodic one, read here
     for the cycle's gates);
   - **cited, not mined:** plan-111 and plan-112 (bug-019, the `semver` advisory), which held
     plan-110 for about seven hours on 2026-12-16 (`9e689b39` … `7a2d4ca5`) and are no part of the
     cycle; plan-098's inventory where a point repeats one of its own.

   *Alternative:* plan-111 and plan-112 mined too.

3. **The candidates** the inventory starts from (from this plan's reads; `explore` confirms,
   corrects or drops each, citing its source, and adds what it finds), what went well beside what
   went wrong (dl-006 R5). A candidate marked *(unrecorded)* was observed during the work and is
   written in no element: `explore` keeps it only if the approver confirms it at
   `additional-points`, citing this plan as its source:
   - went well (`+`): the format's design and checks before `author` (spec-004, plan-106, plan-107),
     so that the first format-3 pack met no format gap at `author`; the fake forge and its contract
     test, then the live run against GitHub in the sandbox through a machine account with fictional
     commit identities, which replaced the outputs written by hand and settled the two owed rows
     task-127 and task-128 left (task-130); the rehearsal in a scratch clone caught the root index's
     format-2 test before `publish`'s catalog commit could fail `main` (plan-110 step 5, plan-113);
     `check:release` on two Node.js versions as the Validation's evidence; the first
     `approve-publication` on SA-2; the digest and the range equal across the two rehearsals, the
     dry run and the report; CB-6 live passing at the first read; the tester's red commits first
     (dl-058) in each task and in step 4's fold-back;
   - friction (`−`): the rehearsal's failure cost a `tooling-change` plan before `prepare`
     (plan-113); `main`'s CI held by an advisory outside the cycle (bug-019, plan-111, plan-112);
     the shards' balance missed twice in a row, the row closed at plan-113 reopened at plan-110 step
     7, and missed again on `cbff4f2e`; the sequencer's W17 state row still "not started" after
     F4.12's publication, with no owed row; step 2's departure, the sandbox's protection set after
     the first gate run; point 5's `memory audit`, which WingFoil 0.3.2 does not have; F-058's note
     to WingFoil stale once the catalog moved to format 3; *(unrecorded)*: two pushes of `main` the
     approver reported made had not reached origin, found by `git ls-remote` (at plan-110 step 7 and
     at its `done`); scripted edits that truncated a file twice before it was read, restored from
     git; lines over 100 characters refused by the pre-commit hook after scripted reflows; the
     dl-020 ruling asked as a command, which no WingFoil verb records;
   - WingFoil-side (`WF`): `memory audit` absent in 0.3.2; a `forge.*` token family and the
     governance check's verb (charter Open points 3, 4; dl-049 D4); `explore` checks whether F-056 …
     F-058 already cover each;
   - governance (`GOV`): the agents' permissions in a committed settings file (its row, trigger the
     first `governance-evolution` after this retrospective); a push of `main` confirmed by `git
     ls-remote` in the approver's packet; scripted edits in the repository's practice (read before
     write, a dry run); others only as `explore` finds them.

   *Alternative:* no list here, `explore` starting from the sources alone.

4. **The register** (dl-031 R3, dl-036 R1). *Recommended:* the inventory holds a table with one line
   for each open row this cycle touched, each with keep, assign or drop and its own reason: among
   them the shards' row reopened at plan-110, the sandbox's archiving (closed by this plan once its
   archive is recorded), `check:runs`' full scrum and kanban scenarios (changed by plan-109), the
   agents' permissions row (its trigger this retrospective's next `governance-evolution`; its Source
   reworded "asked by the approver on 2026-12-18", `repository-practice` rules 1, 2 and 4), the
   sequencer's W17 state, which has no row yet (amended at the close, or given its row there), and
   any other row plan-104 … plan-110 or plan-113 added or changed; the ungated-bug row, extended by
   plan-104 (step 2, finding (iv)), proposed keep, its trigger the next periodic retrospective
   (dl-031 R1, dl-036 R1); the other rows whose trigger is "the next retrospective" (among them
   plan-111's broken frontmatter) listed "not touched"; every other open row listed "not touched",
   kept. The row of this pack's retrospective moves to Closed at this plan's close. The
   decision-log's Debts rule the table; `docs/owed-items.md` is changed at the close.

5. **Changes of governance.** *Recommended:* each kept `GOV` candidate is one decision-log under
   `governance-evolution`, numbered after the retrospective's, opened by its own plan after this one
   (`engine-practice` rules 1, 2); none ruled or applied here. The approver decides at
   `additional-points` which candidates are kept, and in which order their plans run.

6. **WingFoil-side points.** *Recommended:* only as feedback notes in the inbox, each reproduced
   with WingFoil 0.3.2 alone before it is written, numbered from the next free `F-`, one ledger row
   each, with its known-behaviours entry if one is needed (`wingfoil-cli` rule 3), committed on
   `main` by this plan; none if none survives `explore` and the checkpoint. No notice.

7. **The close's notes.** *Recommended:* one Execution Note on `pack-governance-pull-request-merge`,
   added when the retrospective's decision-log is approved and citing it, completing `pack-cycle` ›
   `retrospective`; one on dl-049 recording what the first of its two packs taught for the second
   (the conversation pack, D8); none on dl-033 (no shared retrospective).

8. **Where the work runs.** *Recommended:* on `main`, as plan-098; every push of `main` the
   approver's, read with `git ls-remote` before its CI. No release of a pack, no change of a
   tech-spec, no change under `src/` or `packs/`; under `.wingfoil/` only rule 9's transient entries
   (`engine-practice`, each addition and removal a patch bump, rule 9).

## The approver's rulings

Given by the approver on 2026-12-19, in chat: "Come raccomandi", on the outline as reviewed and
re-reviewed (`9f34afc8`, `main`'s CI read at `4c949d65`). Points 1 … 8 stand with their
recommendations: the cycle read as plan-104 … plan-110 with plan-113, plan-111 and plan-112 cited,
not mined; the candidates of point 3 as the inventory's start, the *(unrecorded)* ones kept only if
the approver confirms them at `additional-points`; the register's table of point 4, the ungated-bug
row proposed keep and the sequencer's W17 state amended at the close; each kept `GOV` point a plan
of its own; the work on `main`, under `.wingfoil/` only rule 9's transient entries.

## Steps

Before every commit, the privacy check and `check:texts` (`repository-practice` rules 2 and 5);
after every push to `main`, its CI read (rule 3); after every commit under `docs/memory/`,
`docs/plans/` or `.wingfoil/`, `workflow list`, `lint` and `check:composition` exit 0. Files staged
by name.

1. **This plan** (product-owner): `memory add` (`dc8ad785`), its `workflow` and `phase` filled by
   hand (F-038, `engine-practice` rule 1), body; `main`'s CI on `4c949d65` read; an independent
   review (dl-017), amended, re-reviewed if a decision changes (rule 6); the outline ruled by the
   approver; `submit` (`draft → active`); `workflow status` read against `engine-practice` rule 9 (a
   listing of this hand-run plan, W-17, added as a transient entry if it appears); `main` pushed by
   the approver and its CI read.
2. **`explore`** (facilitator, read-only on Memory): two read-only subagents, one per strand, each
   returning points with their sources, what went well beside what went wrong, and the `WF`, `GOV`
   and `DEBT` marks: (a) `charter`, `design` and the tooling plans (plan-104 … plan-107, task-122 …
   task-124, spec-004, F-057, F-058, dl-049); (b) `author` and `first-release` (plan-108 … plan-110,
   plan-113, their tasks, prel-013). claude reads the register (point 4), the measures, and for each
   `WF` candidate WingFoil's documentation and the open notes; merges the strands into the
   inventory: a section per phase, the cross-cutting themes, `WF`, `GOV`, the register's table, what
   went well. Committed alone; an independent review checks every citation against its source;
   amended.
3. **`additional-points`** (approver): the inventory shown in chat; the approver adds points,
   confirms or drops the *(unrecorded)* candidates and the `GOV` ones. A checkpoint, no commit.
4. **`capture`** (facilitator): the approver's points added to the inventory in their own commit (or
   a line saying none were added); the decision-log (`memory add --type decision-log --tags
   retrospective`, the printed id checked, body by hand, `submit`, `draft → in-discussion`;
   `workflow status` read: the decision-log, if listed as ungated at `in-discussion` with no run
   carrying it (W-17), added as a transient entry, rule 9, patch bump, removed at its approval, as
   plan-104 and plan-105 did): Keep, Change (governance, each a point for its own plan;
   WingFoil-side, as notes), Debts (point 4), Observed, each tied to the inventory; the notes of
   point 6, if any; an independent review of the decision-log and of each note, amended, recorded
   (dl-017 R3); a re-review when a fix changes a decision.
5. **`approve`** (held by the approver): claude hands the approver `memory approve <id> --reason
   "…"` with its `cd`; `in-discussion → ready`; a rejection sends it back to `capture`.
6. **Close:** the stage-close log (phase `retrospective`, the evidence of each `produces`, the gates
   done); dl-020 (no tech-spec amended, unless a step of this plan amends one, ruled by the
   approver); the notes of point 7; `docs/owed-items.md`: the Debts applied, this pack's
   retrospective's row and the sandbox's row moved to Closed, every item this plan leaves owed given
   its row; the sequencer's W17 state amended (a minor amendment, as plan-098's 1.11), or, if the
   approver defers it, given its row; rule 9's transient entries removed; the privacy check
   recorded; an independent review of the close; the next plans named; `active → done`, the close's
   CI left to the next plan.

**Not in this plan:** the periodic retrospective; the `governance-evolution` plans of the kept
points; the conversation pack (dl-049 D8); the shards' rebalance (its `tooling-change` plan).

## Handoff

- **claude** (`dna.yaml` `team.agents`): product owner of this plan, facilitator of `explore` and
  `capture`; never `memory approve` or `memory reject`, never pushes `main`. The reviewers are
  independent subagents (dl-017): this plan, the inventory, the decision-log, each note, the close.
- **The approver:** rules this outline, adds points at `additional-points`, approves the
  decision-log, rules dl-020 at the close, pushes `main`.
- **Done when** the inventory and the decision-log are on `main`, the decision-log `ready`
  (approved), its Debts applied to the register, the notes of point 7 recorded, and the rows of this
  pack's retrospective and of the sandbox in Closed.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-19: added (`dc8ad785`); `workflow` and `phase` set by hand to `pack-cycle` and
  `retrospective` (F-038, `engine-practice` rule 1).
- 2026-12-19: the sandbox `wingfoil/pull-request-merge-sandbox` read with the machine account
  (`gh api repos/wingfoil/pull-request-merge-sandbox --jq .archived`): `true`, archived by the
  approver after plan-110's close; its register row moves to Closed at this plan's close.
- 2026-12-19: independent review of the outline (dl-017, `3e9b6559`): approve after amendments; no
  blocker; one major (the retrospective's decision-log listed as ungated by `workflow status` at
  `in-discussion`, a rule 9 transient entry under `.wingfoil/`, which point 8 forbade: point 8 and
  steps 1 and 4 amended), three medium (the ungated-bug row touched by plan-104, proposed keep, not
  "not touched"; the sequencer's W17 state row stale, added to points 3 and 4 and to the close; the
  two pushes not on origin marked *(unrecorded)*), five minor (task-122 … task-124 added; the
  fold-backs cited to plan-105, plan-107 and plan-110; the cycle's reading with plan-113 and
  without plan-111 and plan-112 put to the approver; the seven hours' hold; the two owed rows
  task-127 and task-128 left) and three nits (the stage-close log at the close; F-056's place and
  the measures' `-s`; the permissions row's Source reworded, this note's sandbox read, `ready`
  after `in-discussion`), all applied in the commit that records this note. The major and two
  medium change points 4 and 8: re-review (`engine-practice` rule 6).
- 2026-12-19: re-review of the amended outline (`engine-practice` rule 6, `f327b804`): approve;
  every finding of the first review applied in full; no blocker, major or medium; three minor (the
  sequencer's W17 state named as having no row yet in point 4; step 6 recommending its amendment,
  as plan-098's 1.11, a row only if the approver defers it; step 4's ungated listing conditional,
  as step 1's) and one nit (rule 9's bump in point 8), all applied in the commit that records this
  note; none changes a recommendation: no further re-review.
- 2026-12-19: `main`'s CI on `4c949d65` (plan-110's `done`), pushed by the approver, read on origin
  with `git ls-remote`: run 50473996279 `success`: `validate (22.21.0, 2)` 20 min 19 s, `(22.12.0,
  2)` 15 min 14 s, `(22.21.0, 1)` 12 min 54 s, `(22.12.0, 1)` 10 min 2 s, each under 22 minutes;
  the shards' step times 1337 s and 2098 s, 36.3% apart, past plan-107 ruling C's 20%, the miss
  the Open shards row already holds; Pages 50473996319 `success`. The outline goes to the
  approver's ruling.
- 2026-12-19: the outline ruled by the approver (`e0767642`); `draft → active` by the approver's
  `submit` (`6382e882`), the push read on origin with `git ls-remote`. `workflow status` read
  against `engine-practice` rule 9: plan-010 and dl-007 only, both on its table; plan-114 not
  listed, no transient entry. `main`'s CI on `6382e882`: run 50491611984 `success`, `validate
  (22.21.0, 2)` 16 min 29 s, `(22.12.0, 2)` 15 min 42 s, `(22.21.0, 1)` 15 min 27 s, `(22.12.0, 1)`
  9 min 46 s, each under 22 minutes; the shards' step times 1470 s and 1891 s, 22.3% apart, past
  plan-107 ruling C's 20%, the miss the Open shards row holds; Pages 50491611990 `success`.
- 2026-12-19: `explore`: two read-only strands, (a) plan-104 … plan-107, task-122 … task-124,
  spec-004, F-057, F-058, dl-049; (b) plan-108 … plan-110, plan-113, task-125 … task-131,
  prel-013; the measures, the register and WingFoil 0.3.2's `memory --help` read by claude; the
  inventory (rule 10's path, dated 2026-12-19) committed alone (`be945616`).
- 2026-12-19: independent review of the inventory (dl-017, every citation checked against its
  source, `be945616`): approve after amendments; no blocker or major; four medium (F-058's
  correction made in the note, nothing owed to the inbox sync; the weekend's waits, task-126's
  `pending` gate and task-125's `backlog`; strand (b)'s review counts exact or "not counted";
  GOV-3's merge with GOV-2, against point 5, dropped), ten minor (the charter's `submit`
  `e1e9303f`; the measures' counts with the work outside the cycle; one transient entry, not two;
  the stale Handoff lines of plan-108 and plan-109; Open point 4 as F-058 items 1, 2 and F-057;
  the `--exclude` bug found while fixing a review's minor; task-124's two shard readings, 12 of 21;
  the charter drifts row named by its item; the charter's body left stale at `author`; the
  `pre-merge-commit` hook row "not touched"; dl-052 cited for the pushes) and four nits (the
  built-in `retrospective` v1; plan-109's and plan-113's dl-020 rulings; the commits of other
  repositories named; "organization", WF-4's wording, the legend's numbering), all applied in the
  commit that records this note. No recommendation of the outline changes: no re-review
  (`engine-practice` rule 6).
- 2026-12-19: `additional-points`: the approver's "Come raccomandi" on P1 … P4, added to the
  inventory (`5483392f`); no point added.
- 2026-12-19: `capture`: dl-062 added (`9ff3d43d`, the printed id checked; dl-062 free on every
  branch and worktree), its body with F-059 and W-23 (`a27381ed`). WF-1 reproduced on WingFoil
  0.3.2 alone in a scratch project (`init --template Kanban`, the note's workflow and bindings
  committed): `workflow list` exit 0 with no diagnostic, `workflow next` printing the vector with
  the value its pattern refuses; F-059 written from it, its ledger row and W-23 added
  (`wingfoil-cli` rule 3).
- 2026-12-19: independent review of dl-062, F-059 and W-23 (dl-017, `a27381ed`, the reproduction
  rerun): approve after amendments; no blocker or major; one medium (W-23's workaround: the lint
  refuses a placeholder with no pattern and a pattern naming no placeholder, in a pack's fragment
  and the composed project map; no check applies a pattern to a filled value), four minor (F-059's
  files committed, Case 2 in the same run; F-059 naming W-23; `6382e882`'s run cited to this
  plan's notes; this note of `capture`) and three nits (F-059's gap half and "an engine that runs
  bindings"; W-23 in the known behaviours' history; D1's counts and "a chosen three"), all applied
  in the commit that records this note. No decision changes: no re-review (`engine-practice` rule
  6).
- 2026-12-19: dl-062 `draft → in-discussion` (`3e146413`). `workflow status` read against
  `engine-practice` rule 9: plan-010 and dl-007 on its table, and dl-062 listed as ungated at
  `in-discussion`, no open run carrying it (W-17): added as a transient entry, `engine-practice`
  1.3.4 → 1.3.5 (rule 9, dl-060 R3, R4), in the commit that records this note; removed at its
  approval, as plan-104 and plan-105 did.
- 2026-12-19: dl-062 `in-discussion → ready` by the approver (`535a42bf`), `main` pushed by the
  approver and read on origin with `git ls-remote`. `workflow status` read: dl-062 no longer listed;
  its transient entry removed in the commit that records this note, `engine-practice` 1.3.5 → 1.3.6
  (rule 9).
- Step 6, the close:
  - **Stage-close log** (`engine-practice` rule 3): phase `retrospective` of `pack-cycle` (v10,
    WingFoil's built-in `retrospective` v1, hand-run, W-17); its `produces`: the inventory
    `docs/retrospectives/2026-12-19-pack-governance-pull-request-merge-friction-inventory.md`
    (`be945616`, amended `aa5099af`, the approver's points `5483392f`) and dl-062 `ready`
    (`535a42bf`); F-059 with W-23 (`a27381ed`, amended `a4b833c5`). Gates done: the outline
    (2026-12-19), `submit` (`6382e882`), `additional-points` (2026-12-19), dl-062's approval
    (`535a42bf`). Open: dl-020's ruling, `active → done`, the push of `main`.
  - **dl-020:** no tech-spec amended by this plan; *recommended:* no erratum, the approver's
    ruling recorded before `active → done`.
  - **The notes of point 7 (dl-062 D5):** on the charter, `retrospective` complete; on dl-049, Q3
    (a)'s departure and what the first pack taught the conversation pack. None on dl-033.
  - **The register (dl-062 D1 … D3):** this pack's retrospective and the sandbox moved to Closed;
    the shards row extended (the misses on `cbff4f2e`, `4c949d65`, `6382e882`; closed only on every
    run since the change); the charter drifts row extended with this pack's Open points and body;
    the frontmatter row extended with the scripted edits and the long lines (GOV-3); the
    permissions row's Source "asked by the approver on 2026-12-18; dl-062 C1"; one row added, code
    lines over 100 characters (GOV-7), owner claude, trigger the next `tooling-change` plan. C1
    and C2 owe their own `governance-evolution` plans: C1 carried by the permissions row; one row
    added for C2 (a push of `main` confirmed by `git ls-remote`), owner claude, trigger C1's plan's
    close (`repository-practice` rule 4).
  - **The sequencer (dl-062 D4):** 1.11 → 1.12, W17 in progress, F4.12 done, its own row in the
    state of the waves; the amendment's line added.
  - **The two task branches (dl-062 D4):** `task/task-130-live-run` and `task/task-131-llms-format`,
    both merged into `main` (`git merge-base --is-ancestor`), their removal from origin put to the
    approver with this close; claude removes them on the approver's OK.
  - **Numbers:** dl-062, F-059 and W-23 used; none reserved.
  - **Privacy:** every commit of this plan checked before it was made (no local or scratch path, no
    private repository or project, no intermediary session); F-059's reproduction written with
    WingFoil alone; the sandbox named as plan-110 point 5 allows.
  - **Next plans,** *recommended*, their place against W17's second pack the approver's to rule
    when the next plan opens (P2 ruled only C1 before C2): C1's `governance-evolution` (the agents'
    permissions), then C2's (a push of `main` confirmed by `git ls-remote`); the shards'
    `tooling-change` on its row's trigger; then `governance/pull-request-conversation` (dl-049
    D8). If C1 and C2 run before F4.13, the sequencer's Notes record that they open no wave, as
    1.11 did for dl-059 C1 and C2.
  - Done: the inventory and dl-062 on `main`, dl-062 `ready`, its Debts applied, the notes of
    point 7 recorded, the rows of this pack's retrospective and of the sandbox in Closed (the
    Handoff's "Done when"). `active → done` by the commit after this note's; the close's CI left to
    the next plan.
- 2026-12-19: `main`'s CI on `535a42bf` (dl-062's approval), pushed by the approver: run
  50505867886 `success`, `validate (22.21.0, 2)` 18 min 27 s, `(22.12.0, 2)` 15 min 36 s,
  `(22.12.0, 1)` 9 min 44 s, `(22.21.0, 1)` 8 min 58 s, each under 22 minutes; the shards' step
  times 1091 s and 2005 s, 45.6% apart, past plan-107 ruling C's 20%, the miss the Open shards row
  holds; Pages 50505867881 `success`.
- 2026-12-19: independent review of the close (dl-017, `fdd97e0b`): approve after amendments; no
  blocker or major; two medium (dl-062 D4's branches only put to the approver: their removal waits
  for the approver's OK before `active → done`, recorded then; the note on dl-049 applying D5
  exactly, K4 and K5 added, N1 and the charter's Open points dropped), three minor (the permissions
  row sorted by its new first id, dl-062; `main`'s CI on `535a42bf` recorded above; the next plans'
  order marked as recommended, their place against F4.13 the approver's) and one nit (dl-062's own
  review note), all applied in the commit that records this note. No finding changes a decision or
  a rule: no re-review (`engine-practice` rule 6).
- 2026-12-19: the approver's ruling on the close ("Come raccomandi"): dl-020, no tech-spec erratum,
  none amended by this plan; dl-062 D4's two task branches removed from origin with the approver's
  OK (`git push origin --delete task/task-130-live-run task/task-131-llms-format`; `git ls-remote
  origin 'refs/heads/task/*'` empty after it). The next plans' order stays a recommendation (the
  close). Step 6 done but `active → done`, by the commit after this note's; the close's CI left to
  the next plan.
