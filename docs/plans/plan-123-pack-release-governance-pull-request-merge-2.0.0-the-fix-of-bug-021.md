---
id: plan-123-pack-release-governance-pull-request-merge-2.0.0-the-fix-of-bug-021
type: plan
title: "pack-release: governance/pull-request-merge 2.0.0, the fix of bug-021"
status: active
workflow: "pack-release"
phase: "release"
tags: ["packs","governance","forge","W17"]
---

## Context

bug-021 (`major`, `triaged` at `3d6f8fad`): the merge gate of `governance/pull-request-merge` 1.0.0
exits 0 on work committed after the approve, on an approve commit that carries work, on a second
pull request resting on an approve already merged, and on an approve written by hand. This plan
fixes it and publishes the fixed version, before `governance/pull-request-conversation`'s first
release (that charter's exit criterion). Asked by the approver on 2026-12-25, after plan-122.

The pack is published (1.0.0, prel-013) and its charter `active`. The model is plan-049 (`base`
2.0.0, the fixes of bug-005 and bug-006), which held the fixing tasks and the release in one
`pack-release` plan, as plan-090 did.

**`main`'s last push** (`repository-practice` rule 3): `09b87a94` (plan-122's close), read with `git
ls-remote` on 2026-12-25; its CI, run 51743060865, `success` (Execution Notes).

**The tech-specs this plan builds on** (dl-020): spec-004, whose §6.4 the script conforms to today,
so the text is amended first (point 2); no erratum of it waits. spec-001 and spec-002 are unchanged.

**The probes** (2026-12-25, scratch clones, git 2.43.0, WingFoil 0.3.2, nothing pushed):
- **The content rule** (point 1), run with `git merge-tree --write-tree` on the three merged pull
  requests of plan-121's scratch project: the two whose branch holds the approved content pass, one
  of them with the integration branch merged in after the approve; the third, where a conflict was
  solved by hand after the approve, fails. The three merge commits hold nothing of their own.
- **Merges made by GitHub:** the two pull requests of `wingfoil/pull-request-merge-sandbox`
  (plan-110's live run, archived), read from a clone: both pass, their merge commits' trees equal to
  git's own merge, each approve commit changing one line of the item's file.
- **What an approve writes:** WingFoil 0.3.2 commits the item's `status` and nothing else (its
  transition check, "A state-transition commit records the status change and nothing else").
- **The ways back:** with the branch taken back to the commit before the approve, `workflow status`
  offers `gate` again on the same run; with a second run of the bug's loop started on the
  integration branch and merged into the bug's branch, it offers the second run's `open` first. The
  plan file that start commits comes in with the merge, so the content rule needs no exception for
  it. A whole round with a new approve was not run: point 4's tests cover it.
- **The gate's own tests** start the loop on the item's branch after the approve
  (`tests/pull-request-gate.test.ts`, `finalizeGate`): the plan file it commits is later work, which
  the new rule refuses.

## Proposed outline (ruled by the approver before `submit`)

The approver's rulings of 2026-12-25 are listed in "The approver's rulings".

1. **The rule.** The content of the pull request's head **must** be the approved content merged with
   the integration branch, and nothing else: the head's tree equals the approve merged, with `git
   merge-tree --write-tree`, with every merge base of the head and the integration branch (`git
   merge-base --all`; on a push, of the merge's second and first parents), one after the other, a
   base the approve already contains skipped. A merge that does not come out clean fails. There is
   usually one base; reading only the first git prints lets a branch drop another item's merged
   work, and fails a branch cut from another item's.
   - (a) **The integration branch merged in after the approve** passes when git merges it by itself;
     a conflict solved by hand needs a new approve. Several merges of the integration branch are
     read as one: when that branch made the item's own change and then changed it again, a branch
     whose every merge was automatic can fail. The way back is point 4's. Said in the README with
     the limits.
   - (b) **A merge commit's own content** is read on both sides: on the item's branch by the rule
     above; on the integration branch, the merge commit's tree equals git's own merge of its two
     parents.
   - (c) **A later commit and its revert** pass, the content being the approved one again. This is
     looser than bug-021's Expected, whose first bullet refuses any later commit that changes a
     file: a note there records the ruling.
   - (d) **The approve commit** has one parent and changes one line, the `status` of the item's own
     file.
   - (e) **The approve is new:** it is not already on the integration branch. A bug rejected after
     its merge, fixed and approved again passes on its new approve. So the approve is recorded on
     the item's branch, never on the integration branch: the directive's "or brought into it" goes,
     for the approve.
   - (f) **Written by WingFoil:** `memory history` shows the approve with an approver and a WingFoil
     version.
   - (g) **The approve is not rewritten:** its author date and committer date are equal, as WingFoil
     writes them (every approve read on 2026-12-25 in this repository and in two scratch or sandbox
     projects, 405 of 405). A rebase or an amend after the approve, the forge's "Update with rebase"
     included, changes the second and needs a new approve: a conflict solved by hand in a rebase
     leaves no other trace.
   - The message names the approve and the files that differ, with the later commits that touch
     them.
   - With `GATE_BRANCH` unset there is no base: the head's tree equals the approve's, and (e) is not
     read. The CI file always sets it.
2. **spec-004 §6.4 and §6.1** are amended first, on `main`, with an Execution Note, after an
   independent review: point 1's rule (the merge bases taken in the order git prints them; each
   intermediate merge an unreferenced commit of both parents, written with an identity the script
   sets itself), its limits (point 3) and git 2.38 as the oldest the script runs on (an older git,
   or any `merge-tree` exit other than 0 and 1, is the script's exit 2, naming the version needed;
   exit 1 is a merge that is not clean, a failed check). The approver's OK on the text is recorded
   before the task is added.
3. **Not refused, and said** in spec-004 and in the README, with what a project can do about it: an
   approve with the trailers copied and work placed under a real approve by a rewrite of the branch
   that also resets the approve's dates (nothing in the history tells them apart; signed commits
   required by the forge are the stronger proof, not required by the pack); the approver's email not
   checked against `dna.yaml`, since who copies the trailers copies the email; a gate's finalize
   written by hand, which grants nothing without a valid approve, and which fails if it carries a
   file.
4. **One pack task** (`kanban-delivery`, `pack: pack-governance-pull-request-merge`), the tester
   first (dl-058):
   - **red:** a test per case of bug-021 and per clause of point 1, on the pull request and on the
     push, and in the end-to-end script the ways back with a new approve; two merge bases: another
     item's merged branch taken in with `-s ours` fails, and a branch cut from another item's, the
     integration branch merged in after the approve, passes on the pull request and on the push; a
     run log committed after the approve fails, the message naming the file; a rebased and an
     amended approve fail, the rewrite's committer date set by the test, since one made within the
     same second leaves the dates equal;
   - **the change of a test's preparation:** `finalizeGate` starts the loop on the integration
     branch, before the item's branch, as the README will ask (its step 8 names no branch today);
     every case keeps its expected result, or its change goes to the approver (dl-019);
   - **green:** `pull-request-gate.mjs`; the directive's `gate` section, its "The mains" section (a
     main is started on the integration branch, before the item's branch or merged into it; a second
     run of the bug's loop, the one exception to "started once", for a bug rejected after its gate
     was recorded, and which of the two runs is then used and ended) and the two subs' `gate`
     descriptions; the README (the rule, the limits, the ways back, steps 8 and 9, the update from
     1.0.0). The CI file changes only if a test asks for it.
   - **`gate` run through `agent execute`:** that command commits the item's run log (`paths.runs`)
     on the item's branch after the approve, and WingFoil's prompt asks for a handoff in the
     element: both are later content, which the rule refuses. *Recommended:* in both subs `gate`'s
     action becomes `forge.check_gate`, a token the pack binds `manual: true` (spec-004 §3.1; §6.1
     amended with §6.4 in point 2), so that `workflow next` no longer offers `agent execute` there;
     the phase's name and record stay. The directive, the subs' `gate` descriptions and the README
     say that `gate` is done and recorded with `workflow finalize` alone, with no `agent execute`
     and no note on the item's branch between the approve and the merge.
     `tests/pull-request-merge-pack.test.ts`'s case on `gate`'s action changes with it (dl-019).
     *Alternatives:* the action kept and only the texts changed, `workflow next` then offering a
     command the directive forbids; or the rule exempting the lines added to the item's own run log.
   - **The ways back** the directive and the README give: the later commit reverted, its work going
     to an item of its own; or the item's branch taken back to before the approve, completed, and
     approved again; for a bug, also its reject from `resolved`, then a second run of the loop
     started on the integration branch.
5. **The version: 2.0.0,** class `major`: "a requirement made stricter" (`pack-semver`). A pull
   request that passes today can fail. No feature is added.
6. **The cascade of the major,** in `prepare`'s commit with the version (plan-049 ruling 3), not in
   the task: `governance/pull-request-merge@^1` becomes `@^2` in the two presets, in the three
   README examples and in the charter of `governance/pull-request-conversation` (`requires` and
   Compatibility, an Execution Note recording it), which answers that charter's Open point 6: 1.0.0
   is excluded.
7. **A constraint for the conversation pack's `design`,** recorded in the register's row: after the
   approve its listener commits nothing to the item's branch, its ledger and run log included, or
   the gate fails (the `paths.runs` it declares also makes `agent execute` at `gate` commit one,
   point 4).
8. **One plan, not two.** The outline shown in chat had the release in a plan of its own.
   *Recommended:* this one plan holds the fix and the release, as plan-049 and plan-090 did: a pack
   task has no other workflow to run under (`tooling-change` takes only tasks with no pack, and
   `pack-cycle` › `author` precedes the first release). The gates stay the same. *Alternative:* a
   second `pack-release` plan for the release, this one closed at the task's merge.
9. **No new live run on GitHub.** *Recommended:* the forge's calls do not change, and the fixed
   script is run, read-only, on a clone of the archived sandbox's two merges, recorded in the task.
   *Alternative:* a new sandbox run, with the approver's setup as in plan-110.
10. **Two register rows due at this release.**
    - *The charter's text drift* (`governance/pull-request-merge`'s part): its stale body amended in
      place in `prepare`'s commit, with a note; the row keeps the other packs' parts.
    - *The `pack-semver` rule for fixes:* recommended, no rule now: point 5's clause decides this
      release. The row stays Open, its trigger moved to the next retrospective.

**bug-021 through its gates** (`memory.yaml`): `triaged → planned` by the approver before this
plan's `submit`; `planned → in-progress` by the approver when the task starts; `in-progress →
in-review` by claude's `submit` with the task's; `in-review → resolved` by the approver with the
task's approval; `resolved → closed` by the approver once 2.0.0 is published. `workflow status`
lists it as ungated meanwhile: the register's row on that case covers it.

Not in this plan: the conversation pack's `design`; any other pack; the CI's shards.

## The approver's rulings

Given by the approver on 2026-12-25, in chat, in three answers, each "Come raccomandi":
- **on the outline shown in chat:** points 1 (a), (b), (c) and (f), 3, 4's ways back and 5; the
  specification amended before the code; the consequences of points 4 (the tests' preparation), 6
  and 7;
- **on this text, after its reviews:** point 1's reading of every merge base; 1 (a)'s limit on
  several merges; 1 (d) and (e), the approve recorded on the item's branch only; 1 (g), with point
  3's limit reworded for it; point 4's `gate` without `agent execute` (its action a manual token)
  and its second run of the bug's loop as an exception to "started once"; and points 6 (its place in
  `prepare`), 8, 9 and 10, each as recommended.

- **on spec-004 §6.4's and §6.1's text** (step 2, `6692d9e4`), "Come raccomandi": the text as
  reviewed, the three limits said more widely than points 1 (a) and 3 included, each stated in the
  pack's README too, and `agent execute` between the approve and the merge forbidden by the pack's
  texts, the manual token not preventing it.

## Steps

On `main`, but for the task's branch. Before every commit, `repository-practice` rules 2 and 5;
after every commit under `.wingfoil/`, `docs/memory/` or `docs/plans/`, `engine-practice` rule 9's
reads. Files staged by name.

1. **This plan:** its body, its independent review (dl-017 R1), the approver's OK and bug-021's
   `planned`; `submit` (`draft → active`).
2. **spec-004 §6.4 and §6.1** (claude as architect): amended, reviewed, re-reviewed if a rule
   changes (`engine-practice` rule 6), the approver's OK recorded.
3. **The task** (`kanban-delivery`): added, its body reviewed, `submit`, `backlog` by the approver;
   its Design; red by the tester; build; the build review; the branch CI and dl-039's local list on
   the frozen commit; `in-review`; the approver's approval and merge OK; merged `--no-ff`, `main`
   pushed by the approver, its CI read; `done`.
4. **`prepare`** (claude as tech-lead): the pack-release added; the version, the CHANGELOG entry,
   the range computed from `compat.yaml` (expected `>=0.3.0 <=0.3.2`), the README's "Install and
   update" (CB-3), points 6's and 10's texts, the index regenerated; `submit` (`draft →
   validating`).
5. **`validate`:** the matrix, `check:runs` and the adoption run on 0.3.0 and 0.3.2; `check:release`
   from the submitted head, its report read into the Validation; the independent review; `submit`
   (`validating → releasing`).
6. **`approve-publication`:** by the approver, who pushes the approval commit; its CI read.
7. **`publish`:** by the approver, `publish:pack --report`, then the atomic push of the tag and the
   catalog's commit; claude reads the report against the dry run and records the Publication; CB-6.
8. **Close:** bug-021 `→ closed` by the approver; the register's rows; the privacy check; dl-020;
   the close review; this plan `active → done`.

## Handoff

- **The approver:** bug-021's `in-progress`, `resolved` and `closed`; the task's `backlog`,
  approval and merge OK; the pack-release's `released`; the publication, the tag and every push of
  `main`.
- **claude:** the texts, the build, the checks and the notes. It never runs `memory approve` or
  `memory reject`, a tag, a publication or a push of `main`: it hands the approver the commands.
- **The tester and the reviewers:** separate agent invocations; no reviewer had a part in the text
  or code reviewed.
- **Gates:** open, all of the above; done, the rulings of 2026-12-25 on the outline and on this
  text.
- **Done when:** `governance/pull-request-merge` 2.0.0 is on origin (tag, catalog, index), each case
  of bug-021 fails the released gate or is a stated limit, bug-021 is `closed`, this plan `done`.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-25: added (`00e7573d`); `workflow` and `phase` set by hand (`engine-practice` rule 1).
- 2026-12-25: independent review of `fb52660d` (dl-017), its probes on scratch repositories: approve
  after amendments; no blocker, three major (several merge bases; the pack's own `gate` step
  committing a run log after the approve; a rebase with a conflict solved by hand passing), three
  medium (several merges read as one; the directive's "or brought into it"; the README's step 8
  naming no branch and "started once"), two minor (the script's exit on an old git; the approver's
  OK on spec-004's text). All applied in the commit that records this note, the dates of the
  approves and the run log's commit checked again before it. The three major change a rule:
  re-review next (`engine-practice` rule 6).
- 2026-12-25: `main`'s CI on `09b87a94` (plan-122's last push), run 51743060865 `success`, no
  annotation: `validate (22.12.0, 1)` 11 min 4 s, `(22.21.0, 1)` 14 min 56 s, `(22.12.0, 2)` 11 min
  29 s, `(22.21.0, 2)` 17 min 30 s, none over 22 minutes; the audit steps `success`; the shards
  (`repository-practice` rule 3) 1524 s and 1701 s, 10.4% apart, the sixth of the ten runs, added to
  the register's shards row; the six together 9734 s and 10126 s, 3.9% apart. Pages 51743061043
  `success`.
- 2026-12-25: re-review of `81895bf7`: approve after amendments; the eight findings resolved; no
  blocker or major, two medium (`gate`'s action still offering `agent execute`; the list of what
  waits for the approver incomplete), two minor (how the merges over several bases are built; the
  dates in the tests of (g)), all applied with the reviewer's text in the commit that records this
  note, taking its recommendation on `gate`'s action, so no further re-review, as the review says.
- 2026-12-25: the approver's OK on this text ("Come raccomandi"), every point that waited as
  recommended; "The approver's rulings" rewritten for it. No rule changed, so no re-review.
- 2026-12-25: bug-021 `planned` by the approver (`295c7d1f`); this plan `active` (`5c06d7ff`). Step
  2: spec-004 §6.4 and §6.1 amended (`76b4b457`) and reviewed (spec-004's notes). Three limits said
  more widely than points 1 (a) and 3, for the approver's OK on the text: repeated automatic merges
  can fail for other causes, a rename then a rewrite for one; a rewrite made within the approve's
  own second is not seen; a merged pull request's check, run again, fails. For the task: `agent
  execute --next` launches on `gate` whatever its action, so the texts forbid it. For point 10: the
  merge charter's table still shows `gate` with `agent.execute`.
- 2026-12-25: the approver's OK on spec-004 §6.4's and §6.1's text as at `6692d9e4` ("Come
  raccomandi"): step 2 done, the task next.
- 2026-12-25: step 3: task-134 added (`4923e078`), its body for an independent review before its
  `submit`.
- 2026-12-25: task-134's body reviewed and amended (its notes); its `backlog` also rules two points
  of the review: the pull request template among the files changed, and the expected fragment of
  `tests/pull-request-merge-pack.test.ts`'s case (2).
- 2026-12-25: step 3: task-134 built, reviewed twice and checked (its notes); `in-review →
  approved` by the approver (`ee0d8827`), bug-021 `in-review → resolved` (`1f218e2e`), both on the
  branch; merged `--no-ff` at `7e5387ed` on the approver's OK ("Fatto, fai il merge"). Owed: the
  push of `main` by the approver, its CI read, task-134's `done`; then step 4.
- 2026-12-25: `main` pushed by the approver at `3fe2b964` ("Push fatto, avvia"), read on origin; its
  CI, run 51853836362, `success` (task-134's notes); the shards (`repository-practice` rule 3) 1335
  s and 1753 s, 23.8% apart, the seventh of the ten runs, added to the register's shards row; the
  seven together 11069 s and 11879 s, 6.8% apart. Pages 51853836411 `success`. task-134 `approved →
  done`: step 3 done.
- 2026-12-25: step 4, begun while that CI ran, its `submit` after it: prel-014 added (`5dbc62b8`),
  `prepare` at `f4b31ece`, reviewed, amended at `657399c7` (prel-014's notes). The two presets on
  `main` ask for `^2` from that commit's push until the publication, a consequence of point 6: the
  push goes to the approver only with the validation done locally.
- 2026-12-26: step 5 done: `check:release` passes from `be747e8d`, the `validate` review's findings
  applied (`fc9a6abe`), prel-014 `validating → releasing` (`af076bab`). `main` pushed by the
  approver at `af076bab` ("Push fatto"), its CI, run 51969606083, `success` (prel-014's notes); the
  shards (`repository-practice` rule 3) 1603 s and 1557 s, 2.9% apart, the eighth of the ten runs,
  added to the register's shards row; the eight together 12672 s and 13436 s, 5.7% apart.
- 2026-12-26: steps 6 and 7 done: prel-014 approved (`21524b83`), the CI green on it; the approver's
  `publish:pack` (catalog commit `78879531`) and `git push --atomic` of the tag
  `governance/pull-request-merge@2.0.0` and `main`; the report equal to the dry run in digest and
  range; the CI `success` on the tag, on `main` and on Pages; CB-6 live (prel-014 › Publication).
- 2026-12-26: the shards (`repository-practice` rule 3): `21524b83`, run 51979937201, 1718 s and
  1407 s, 18.1% apart, the ninth run; `78879531`, run 52010923097, 1884 s and 1967 s, 4.2%, the
  tenth. The ten together, the first judged: 16274 s and 16810 s, 3.2% apart, within 20%: the
  register's shards row moves to Closed by this note's commit. Every job under 22 minutes (the
  longest of the two runs 18 min 40 s).
- 2026-12-26, step 8, the close:
  - **bug-021:** its cases fail the released gate, but for two stated limits (point 3): the approve
    written by hand with the trailers copied, and the gate's finalize written by hand, which grants
    nothing without a valid approve. `resolved → closed` by the approver.
  - **The register:** the merge gate's row (bug-021) and the shards' row closed by this note's
    commit. Point 10's rows were settled in `prepare`'s commit; the row on ungated bugs, its Source
    extended with this plan, covers bug-021 until it is `closed`; the row on the vision's F4.13
    gains the sequencer's F4.12, still at 1.0.0; the conversation pack's `design` row stays Open,
    due next. No retrospective is owed: `pack-release` has none, and the pack's own is plan-114's.
  - **The engine's reads** (`engine-practice` rule 9), at this note: `workflow list` exit 0;
    `workflow status` lists this plan's run and plan-010's, dl-007 ungated, each on the table, and
    bug-021 ungated at `resolved`, covered by the register's row; 11 diagnostics, as the table
    counts.
  - **The account per tech-spec (dl-020):** spec-004 §6.4 and §6.1 amended in place at step 2
    (`76b4b457`, `6692d9e4`), before the code; no erratum of a tech-spec recorded since, in task-134
    or in prel-014; spec-001 and spec-002 untouched. *Recommended:* nothing to fold back; the
    approver's ruling recorded before `active → done`.
  - **Not proven, and said:** the new refusals on GitHub itself (point 9), and a real git older than
    2.38.
  - **Numbers:** task-134 and prel-014 used; none reserved.
  - **Privacy:** every commit of this plan checked before it was made: no local or scratch path, no
    private project, no session.
  - **Next:** bug-021's `closed` and the ruling on dl-020, both the approver's; then this plan
    `active → done` and one push of `main` by the approver. The next plan is the `design` of
    `governance/pull-request-conversation`, whose exit criterion on bug-021's fix is met; it reads
    this close's CI, the shards' eleventh run, judged with the nine before it.
- 2026-12-26: independent review of the close (dl-017, `0038b35e`): approve after amendments; no
  blocker, major or medium, four minor (the ungated bugs' row not citing this plan; the engine's
  reads not recorded; the sequencer's F4.12; the finalize written by hand left out of bug-021's
  account) and three nits (the approval push's reading on origin; the last steps; the eleventh run),
  all applied in the commit that records this note. The publication, the ten runs' figures and the
  digest were recomputed and hold. No decision or rule changes: no re-review, as the review says.
- 2026-12-26: bug-021 `resolved → closed` by the approver (`3b2336cd`). The approver's ruling on the
  close ("Fatto, confermo"): dl-020, nothing to fold back, spec-004 amended at step 2, spec-001 and
  spec-002 untouched. The Handoff's "Done when" met; `active → done` by the commit after this
  note's, then one push of `main` by the approver, its ref and CI read by the next plan.
