---
id: plan-110-pack-cycle-first-release-governance-pull-request-merge-1.0.0
type: plan
title: "pack-cycle first-release: governance/pull-request-merge 1.0.0"
status: active
workflow: "pack-cycle"
phase: "first-release"
tags: ["packs","governance","forge","W17"]
---

## Context

The `first-release` phase of `pack-cycle` (v10) for `pack-governance-pull-request-merge`, W17's
first pack (dl-049 D1, D8), authored on `main` by plan-108 (done on 2026-12-16). This plan
publishes `governance/pull-request-merge` 1.0.0 through `pack-release-cycle` (v12: `prepare`,
`validate`, `approve-publication`, `publish`) with its `pack-release`, runs the charter's
live run, adds the two presets to `catalog.yaml`, then runs `pack-cycle` › `activate` (`accepted
→ active`) at the first tag (dl-033 O1). The `retrospective` follows `activate`, and its form is
ruled here (dl-033 O2). plan-087 (`governance/wingfoil-dogfood` 1.0.0) is the model.

**Preconditions, met.**
- `packs/governance/pull-request-merge` is on `main`, `version: 1.0.0`, `pack.yaml` format 3 (the
  first pack at format 3), its `CHANGELOG.md` holding a `1.0.0` entry whose first line is a whole
  sentence (`check:packs`, task-107). It requires `base@^2` (2.1.0 published) and
  `requires_capabilities: [workflow-engine]`; `conflicts` is empty.
- The exit criterion is met but for what this phase owes (plan-108's close, the charter's note of
  2026-12-15): Composition, Runs, the rules the engine does not hold, Offline end-to-end, Fake forge
  (provisional for its outputs written by hand), Examples, Catalog and Support claims; `check:runs`
  112 runs with `pull-request-merge.yaml` and `adoption-pull-request-merge.yaml` prepared. Live run
  [E], the adoption run's citation (Adoption run [V], "run at `first-release`") and CB-1 … CB-3 and
  CB-6 are this phase's.
- `compat.yaml` lists 0.2.2 … 0.3.2; the pack's matrix selects 0.3.0 and 0.3.2.
- **The tech-specs this phase builds on** (dl-020 R3): spec-001, spec-002 and spec-004, on
  `main`. One fold-back waits: task-125's four readings that tighten spec-004 §6.4, owed at this
  phase by plan-108's dl-020 ruling (`docs/owed-items.md`); point 4 does it before `prepare`.

**Owed rows due at this phase** (`docs/owed-items.md`, owner claude, trigger this pack's
`first-release`): the fake forge checked against GitHub (the outputs of `gh pr create` and `gh pr
merge` written by hand, `merge` of an already merged pull request); the README's claims on the
push's forge path; spec-004 §6.4's fold-back.

**`main`'s CI before this plan** (`repository-practice` rule 3): the push of `634595ea`
(plan-108's close), read and recorded in the Execution Notes before `submit`.

**Reads made for this outline** (2026-12-16, `main` at `634595ea`, a scratch clone with its
remote removed, Node.js 22.21.0 after `npm ci` and the build, nothing pushed):
- **The dry run fails.** `npm run publish:pack -- --pack governance/pull-request-merge --dry-run`
  exits 1: "catalog.yaml is at format 2, whose pack_format stops at 2, and the pack is at format
  3: catalog.yaml moves to format 3 first (spec-001 §11)". spec-001 §11 says the catalog "moves to
  format 3 when it first lists such a version", and `publish:pack` does not make that move.
- **With `catalog.yaml` at format 3** (a scratch commit, its one line changed): `check:schemas` (13
  files), `check:packs` (119 files, 0 problems) and `index -- --check` (10 files) exit 0; the dry
  run exits 0: the publication matrix 42 runs, 0 failed, `tolerance applied: none`; the range
  `>=0.3.0 <=0.3.2`; the digest
  `sha256:7ad3e34dc16fc8cb2db7006e53bae15bea7a27a9a456b9d0f7f2d61f0d165276`, superseded by
  point 3's commit: the rehearsal's and the Validation's dry runs are the comparison base
  (dl-044 P1).
- **The presets** `pull-request` and `kanban-pull-request` are on `main` under `presets/`, not in
  `catalog.yaml`'s `presets` (plan-108 point 3: their entries at `first-release`). The matrix
  composes every file under `presets/` (`src/publish.ts`, `src/validate.ts`), so the 42 runs above
  already hold both; the lint checks only a catalog entry's id and file.
- **WingFoil's newest release** is 0.3.2 (npm `latest`).

## Proposed outline (ruled by the approver before `submit`)

Each point has a recommendation, or is proposed as written.

1. **Version and range.** `1.0.0`, class `major`: a first version (`pack-semver`). `publish:pack`
   computes the range from `compat.yaml`: today `>=0.3.0 <=0.3.2`. A newer WingFoil published
   before `publish` goes to the approver. *Recommended then:* publish on the releases `compat.yaml`
   lists, and let its intake extend the range.

2. **The catalog's move to format 3** (Reads). spec-001 says, in §5 and §11, that `catalog.yaml`
   moves to format 3 when it first lists a format-3 version; `publish:pack` refuses a format-3 pack
   while the catalog is at format 2 and does not make the move. *Recommended:* (a) `catalog.yaml`'s
   `format: 3` in point 4's commit, with the specifications' text it implements: a catalog at format
   3 listing no format-3 version until the tag, a departure from §5's and §11's "when it first
   lists", recorded as an erratum of spec-001 §5 and §11 and of spec-004 §3.5, which states the same
   rule, each in its own Execution Notes, and folded back in the same commit ("at the latest when it
   first lists such a version"); task-083 moved the catalog to format 2 the same way, before its
   first format-2 entry (`0e38abce` before `977cc087`). *Alternative:* (b) `publish:pack` writing
   `format: 3` in its catalog commit when the version it adds is the first at format 3, spec-001
   unchanged: a change under `src/`, so a `tooling-change` plan and its task before this release.

3. **One pack task** (`kanban-delivery`, `pack: pack-governance-pull-request-merge`):
   - the live run (point 5) and its record in the task's Execution Notes, the evidence of the
     charter's Live run [E];
   - the fake forge's outputs of `gh pr create` and `gh pr merge --merge` replaced by the live
     run's, and `merge` of an already merged pull request checked against it; the fixtures'
     README, the fake and its contract test changed where the live outputs differ, the tester
     first (dl-058);
   - the README's two claims on the push's forge path reworded ("a path the pack's checks cover
     offline, against a fake forge, and that the first release's live run covered once against
     GitHub"), a third wording beside the two of the README's row in `docs/owed-items.md`, ruled by
     the approver at the task's review (a support claim, the charter's Support claims [A]); and the
     `CHANGELOG.md`'s 1.0.0 entry unchanged unless the live run changes the pack;
   - a finding of the live run that the pack does not hold (a workflow, the directive, the gate
     script or the CI file) stops the task and goes to the approver (dl-019): a fix under `packs/`
     inside this task, the part of the live run it touches run again on the fixed pack, or a bug.
   It closes two owed rows (the fake forge against GitHub, the README's claims). *Alternative:* the
   live run at `validate`, no task: its outputs would then change files after the freeze.

4. **spec-004 §6.4's fold-back** (plan-108's dl-020 ruling), and, if point 2 (a) is ruled, spec-001
   §5's and §11's and spec-004 §3.5's erratum with `catalog.yaml`'s `format: 3`: the specifications'
   text amended in one commit on `main` with their Execution Notes, as plan-107 step 2 folded ruling
   C's errata (`f02c1b16`), reviewed in this plan's step; it closes the third owed row.

5. **The live run** (the charter's Live run [E]; never in CI):
   - **The sandbox:** a public GitHub repository the approver creates and owns, *recommended* under
     the `wingfoil` organization (public, the project's own, naming no person), empty, no secret;
     the approver sets its branch protection as the README's install step 6 says. Its name is
     recorded in the pack task and the pack-release. After the run it is archived by the approver,
     kept read-only as the live run's evidence; its deletion, if ever, is the approver's.
   - **The composition:** the `base-only` example installed by the README's steps 2 … 5 as
     written, WingFoil 0.3.2 pinned: further evidence for the install steps, beside CB-3.
   - **The run:** two tasks through `pull-request-loop`, one rejected and resubmitted on the way:
     `open` creates each pull request through the bindings; the gate fails before the approve and
     the finalize and passes after them; a squash is refused by the protection; `merge` makes a
     merge commit, whose push to the sandbox's `main` runs the push check through the forge's API;
     the records' direct push after it passes the same check; `merge` of an already merged pull
     request is tried once. The outputs of `gh pr create`, `gh pr merge --merge` and the API call
     are kept, every identity field replaced as plan-108 point 6 rules.
   - **The identities** (`engine-practice` rule 7: the agent never runs a command whose commit
     carries the approver's identity; this machine's `gh` login and global git identity are the
     approver's; WingFoil 0.3.2 recognises the approver by the author's email against `dna.yaml`'s
     `team.members`, for `memory approve`, `memory reject` and the finalize of a phase with an
     approval). Under either option the sandbox's commits carry the example's fictional identities,
     so no commit carries a person's name or address (the approver's account appears only as the
     reviewer and the approvals' pusher, the kept outputs replaced as plan-108 point 6 rules): the
     agent's commits in its sandbox clone under a local `user.name` "Petrel Agent" and `user.email`
     `agent@petrel-atlas.example`, checked before every push with `git log --format='%an <%ae> / %cn
     <%ce>' origin/<branch>..`, stopping on any other identity; the approvals under a local
     `user.name` "Petrel Lead" and `user.email` `lead@petrel-atlas.example`, which the sandbox's
     `dna.yaml` names as the approver, with no `GIT_AUTHOR_*` or `GIT_COMMITTER_*` set in either
     shell (they outrank the local configuration). `wingfoil memory audit` there would list those
     reserved-domain addresses as unattributed: expected, not a finding of the run (the gate does
     not run it). *Recommended:* (i) a GitHub identity of the agent's own, a machine account the
     approver creates and adds to the sandbox, its fine-grained token limited to the sandbox and set
     up by the approver in the agent's shell, never shown to the agent: it opens and merges the pull
     requests, pushes the agent's commits and is the protection's bypass actor for the records; the
     approver, a different account, gives the required review step 6 asks on the gate's files, and
     runs each `memory approve`, `memory reject` and approval-phase finalize in a clone of the
     approver's own, from the commands the agent hands over, and pushes them. Before every write on
     GitHub the agent checks the acting account: the sandbox clone's remote is HTTPS (`git remote
     -v`), its credential helper `gh auth git-credential`, `gh auth status` shows the machine
     account active through the token's environment variable, and `gh api user --jq .login` gives
     that login; on any other it stops, since this machine's credentials fall back to the approver's
     account. When creating the account the approver confirms that a fine-grained token limited to
     an org-owned repository is available to it (the org's membership and token policy) and that the
     protection lets the machine account's direct push of the records through both the pull-request
     requirement and the gate's required check (for example: classic protection, the account a
     repository admin, admins not enforced), proven by the first records push. Every write on GitHub
     stays in the sandbox. *Alternative:* (ii) the approver runs every forge call and every push
     from a script the agent writes, the agent's commits pushed by the approver; with one account
     the pull request's author cannot give step 6's required review, which is then a departure
     recorded in the pack task, and the bypass actor is the approver.

6. **The presets' catalog entries** (plan-108 point 3): `pull-request` and `kanban-pull-request` in
   `catalog.yaml`'s `presets`, with `npm run index`. *Recommended:* in one commit right after
   `publish`, before `activate`, `main`'s CI read on it: an entry merged earlier would list, on
   `main`, in `catalog-index.json`, CATALOG.md and Pages, a preset whose pack the catalog does not
   list yet. The matrix composes both presets already (Reads). After its commit's CI,
   `catalog-index.json` (raw and Pages) is read filtered to the two preset ids, CB-6's read for
   them. *Alternative:* in the pack task, with that window.

7. **A rehearsal before `prepare`'s `submit`,** after the pack task's merge and point 4's commit, in
   a scratch clone of `main` with a fictional local git identity (no commit or tag in it carries the
   approver's, plan-090 point 8), nothing pushed, run by claude as `qa`: `publish:pack` for real,
   then `npm test`, `check:schemas`, `check:packs`, `index -- --check`, `validate` and `check:runs`
   on the result, and the tag's annotation read (`git tag -n99`). The first format-3 entry in the
   catalog, its index at format 3 (plan-106 ruling C) and the first bindings in the index: a failure
   caused by them becomes a tooling task before the pack-release moves.

8. **The Validation evidence** (`pack-release-cycle` › `validate`, `pack-compatibility`, dl-032
   E3, dl-054 P1), recorded in the pack-release with commands and exit codes:
   - `npm run check:release` from the submitted head on Node.js 22.21.0, then 22.12.0, its report
     written outside the repository and read into the Validation, as prel-012's: its publication
     run (the three examples and the two presets on 0.3.0 and 0.3.2, each composition twice
     byte-identical, CB-2, no warning), its `check:runs` (naming the runs of
     `pull-request-merge.yaml` and `adoption-pull-request-merge.yaml`, the adoption run once per
     `init` template), its dry run of `publish:pack` in a clone (the tag, the range and the
     digest), and CB-1 by `check:packs`' README rules; CB-3 by the README's "Install and update"
     against `compat.yaml`;
   - the pack task's live run cited as Live run [E];
   - `main`'s CI on the submitted head, pushed by the approver after `draft → validating` (step
     6), and the privacy check of the element and of the pack's files.
   An independent review of the pack-release (dl-017), its findings fixed, then `validating →
   releasing`.

9. **The private projects' check.** *Recommended:* none: the pack is optional, no private project
   composes it. The pack-release says so.

10. **`approve-publication`, `publish` and CB-6's live part,** proposed as written:
    `approve-publication` may rest on SA-2 (`engine-practice` rule 8) when its three conditions
    hold, the packet citing it; the approver pushes the approval commit, the agent reads `main`'s CI
    on it and then hands over, on Node.js 22.21.0, a clean tree, HEAD the approval's commit: `npm
    ci`, `npm run build`, `npm run publish:pack -- --pack governance/pull-request-merge --report
    <path>` and `git push --atomic origin governance/pull-request-merge@1.0.0 main`, both the
    approver's. The agent checks the tag on origin with `git ls-remote`, reads the report into the
    Publication against the Validation's dry run (a difference stops the record), the CI on the tag,
    on `main` and Pages, and CB-6's live check as prel-008's: `llms.txt` 200; `catalog-index.json`
    (raw and Pages) filtered to the pack: `status: active`, `latest: 1.0.0`, the range, and the
    version's `readme_url` and `manifest_url` at the tag 200. A failure there is a bug fixed
    forward: a published tag never moves.

11. **`activate`** after the push (and point 6's commit if it comes after `publish`): the charter's
    Execution Note committed first (the version, the tag, the catalog commit, CB-1, CB-2, CB-3,
    CB-6, the live run); then `accepted → active` by the approver's `memory submit` and its push.

12. **The retrospective** (dl-033 O1, O2), after `activate`. *Recommended:* the pack's own
    `pack-cycle` retrospective in the plan right after this one, covering plan-104 … this plan (the
    charter, `design`, the format's two tooling plans, `author` with plan-109, this release), its
    row added to `docs/owed-items.md` in the commit that records the ruling. *Alternative:* a
    retrospective shared with W17's second pack (the conversation pack, dl-049 D8) at its
    activation, this pack's phase open across that whole cycle (dl-033 O2), or held by the next
    periodic retrospective (O2's last sentence). The shared one is a departure: the conversation
    pack's cycle has not started, so "cycles that ran together" does not hold yet, and it needs an
    Execution Note on dl-033.

13. **No notice and no feedback note.** No project has adopted the pack, and this repository does
    not (dl-049 D10). No note to WingFoil for the publication (dl-021 R1); a finding of the live
    run on WingFoil gets a feedback item of its own.

14. **Nothing else ships.** No release of another pack, no decision-log. The elements this plan adds
    are named by purpose (`repository-practice` rule 4): the pack task (its number as `memory add`
    gives it; task-129 went to plan-112's tooling task) and the pack-release, its number as `memory
    add` gives it.

## The approver's rulings

Given by the approver on 2026-12-16, in chat: "Come raccomandi", on the outline as reviewed and
re-reviewed (`526f58a4`, `main`'s CI read at `81714eec`). Points 1 … 14 stand with their
recommendations: 1.0.0 `major` on the range `compat.yaml` gives, a newer WingFoil before `publish`
to the approver; (a) `catalog.yaml`'s `format: 3` in point 4's commit with spec-001 §5's and §11's
and spec-004 §3.5's erratum; one pack task (`kanban-delivery`) for the live run, the fake forge's
outputs and the README's wording; spec-004 §6.4's fold-back; the live run in a public sandbox under
the `wingfoil` organization through (i), the agent's machine account and the example's fictional
commit identities; the presets' catalog entries in a commit right after `publish`; the rehearsal as
`qa`; the Validation from `check:release`; no private project's check; `approve-publication` on
SA-2 when it holds; `activate` after the push; the pack's own `pack-cycle` retrospective in the
plan right after this one, its row added to `docs/owed-items.md` in the commit that records this
ruling; no notice; nothing else ships.

## Steps

Before every commit, the privacy check and `check:texts` (`repository-practice` rules 2, 5). After
every push to `main`, its CI is read (rule 3). Files are staged by name. The release work runs on
`main`; the pack task on its own branch in a worktree of its own.

1. **This plan** (product-owner): `main`'s CI on `634595ea` and on `6b31722a` (plan-112's close)
   read; an independent review (dl-017), amended, re-reviewed if a decision changes
   (`engine-practice` rule 6); the outline ruled by the approver; submitted (`draft → active`).
2. **The sandbox** (the approver, point 5): created and protected, and, under point 5 (i), the
   agent's machine account added and its token set up; its name given in chat.
3. **The pack task** (point 3) through `kanban-delivery`: added, its body reviewed, the approver's
   `pending → backlog`; Design, red (the tester), the live run and the build, review, dl-039's
   checks, the approver's `in-review → approved` and the merge's OK; merged, `main`'s CI read,
   `done`.
4. **The fold-back** (point 4), its commit on `main`, reviewed independently.
5. **The rehearsal** (qa, point 7), recorded here. A failure: a tooling task first, before the
   pack-release.
6. **`prepare`** (tech-lead, claude drafting): the pack-release added, its fields and Changes
   written; CB-3's check; an independent review; `draft → validating`; `main` pushed by the approver
   at the submitted head and its CI read (SA-2's frozen commit).
7. **`validate`** (reviewer): point 8 on the submitted head, recorded in the pack-release, reviewed
   independently, `validating → releasing`; `main` pushed by the approver and its CI read.
8. **`approve-publication`** (the approver, point 10), then **`publish`** (point 10); point 6's
   commit if it comes after.
9. **`activate`** (point 11).
10. **Close:** dl-020 per tech-spec; the owed rows closed or added;
    the retrospective's plan named (point 12); `active → done`; the close's CI left to the next
    plan.

**Not in this plan:** the retrospective itself; the conversation pack (dl-049 D8); this
repository's adoption of the pack, which dl-049 D10 rules out.

## Handoff

- **claude** (`dna.yaml` `team.agents`: product owner of this draft, pack author, developer, qa of
  the rehearsal, reviewer's facilitator; it drafts `prepare`'s, `publish`'s and `activate`'s records
  for the tech-lead, a role it does not hold): never `memory approve` or `memory reject`, here or in
  the sandbox; never `publish:pack` for real outside a scratch clone with a fictional identity, a
  tag, an activation or a push of this repository's `main`; pushes the pack task's branch and, under
  point 5 (i), the sandbox's branches and `main` through its own GitHub identity. The tester and the
  reviewers are separate agents (dl-058).
- **The approver:** rules points 1 … 14; creates, protects and later archives the sandbox, and under
  point 5 (i) the agent's machine account and its token; the pack task's `pending → backlog` and
  `in-review → approved`, the merge's OK; the approvals in the sandbox; the pack-release's
  `releasing → released`; `publish:pack --report` and the atomic push; the activation's `memory
  submit` and its push; every push of `main`; dl-020 at the close.
- **Done when** `governance/pull-request-merge@1.0.0` is tagged and pushed, `catalog.yaml` on `main`
  lists it and the two presets with the CI `success` on the tag, on `main` and on Pages, CB-6's live
  check and the live run are recorded, the pack-release is `released` with its Validation and
  Publication, the three owed rows are closed, the charter is `active`, and the retrospective's plan
  is named.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-16: added (`2285850b`); `workflow` and `phase` set by hand to `pack-cycle` and
  `first-release` (F-038, `engine-practice` rule 1).
- 2026-12-16: independent review of the outline (dl-017, `ce3c7919`): approve after amendments; no
  blocker, three major (the live run's GitHub identity against `engine-practice` rule 7 and install
  step 6's required review, now point 5's identities, (i) or (ii); the rehearsal's fictional git
  identity, as plan-090 point 8's; the matrix already composing every file under `presets/`, which
  moves point 6's recommendation to a commit after `publish`), six medium (claude holds no
  `tech-lead` role, the rehearsal now `qa`'s and the tech-lead's records drafted by claude; point
  2's departure in spec-001 §5 too, its line in point 4's commit, its alternative a
  `tooling-change` plan; no number reserved in prose, rule 4; `main` pushed at the submitted head
  for SA-2's frozen commit; this repository's `main` named apart from the sandbox's; the sandbox
  archived after the run), seven minor (the live run beside CB-3; the README's third wording ruled
  at the task's review; Adoption run [V] among this phase's; the digest superseded by point 3's
  commit only; the tag read with `git ls-remote`; the live run run again after a fix; the periodic
  retrospective among point 12's alternatives) and three nits (dl-049 D8; the Validation read from
  `check:release`'s report; the two pushes told apart), all applied in the commit that records
  this note. The amendments change points 2, 5, 6 and 12: re-review (`engine-practice` rule 6).
- 2026-12-16: `main`'s CI on `634595ea` (plan-108's close), pushed by the approver: run 49753511182
  `failure`: shard 1 on both Node.js versions fails at `npm audit --omit=dev`, a new moderate
  advisory on `semver` 7.0.0 … 7.8.5 (GHSA-rfgr-cjwv-66j6, ReDoS in range parsing), fixed in
  7.8.6; the root pins `semver` at 7.8.5 (a runtime dependency, `typescript-eslint` deduped on it).
  Nothing of plan-108 or this plan caused it. Pages 49753511134 `success`. This plan waits: the
  approver rules the bug's route before the re-review.
- 2026-12-16: the pack task named by purpose throughout (`repository-practice` rule 4): task-129
  goes to plan-112's tooling task (bug-019's fix), added first (plan-112's review).
- 2026-12-16: resumed after plan-112 (`6b31722a`, done): bug-019 `closed` (`741a2de9`), the root at
  `semver` 7.8.6 (merge `ba2ecfc6`), `main`'s CI green on the merge (run 49822825715), `main` pushed
  by the approver at `6b31722a`. The next free task number reread; the pack task still named by
  purpose here. The outline's reads were made at `634595ea`; the merge changes the root's lockfile
  and pins only, no file under `packs/`, `presets/`, `catalog.yaml` or `src/`.
- 2026-12-16: re-review of the amended outline (`engine-practice` rule 6, `7a2d4ca5`): approve after
  amendments; every finding of the first review applied, two incompletely; no blocker or major;
  three medium (the pack-release named by purpose throughout, rule 4; point 2 (a)'s erratum
  covering spec-004 §3.5 too; point 5 (i)'s sandbox identities: the example's fictional "Petrel
  Agent" and "Petrel Lead", the approvals run in the approver's own clone under the latter, the
  acting account checked before every write), seven minor (the stale "reserved numbers" in step 10;
  the README's owed row named, not by a line number; step 2 with the machine account and token;
  `main`'s CI on `6b31722a` read in step 1; the presets' live read after point 6's commit; point
  12's departure tied to the shared retrospective only; what the approver confirms when creating the
  account) and two nits (task-083's precedent cited in point 2; the next task number not named),
  all applied in the commit that records this note. The third medium changes point 5's
  recommendation: re-review of point 5 (rule 6).
- 2026-12-16: re-review of point 5 (`engine-practice` rule 6, `1f3a6469`): approve after amendments;
  the rest of the diff applies the listed findings with no other decision changed; one medium (the
  agent's sandbox commit identity made concrete: a local "Petrel Agent"
  `agent@petrel-atlas.example`, checked with `git log` before every push), four minor (the
  approvals' local identity by email too, WingFoil matching the email, no `GIT_AUTHOR_*` or
  `GIT_COMMITTER_*`; the acting account's check made runnable; the fictional identities under both
  options; the bypass's confirmation stated as what the protection must let through) and two nits
  (the claim limited to commits; `memory audit`'s expected listing), all applied in the commit that
  records this note; they make (i) concrete and change no decision: no further re-review.
- 2026-12-16: `main`'s CI on `6b31722a` (plan-112's close), pushed by the approver: run 49838965717
  `success`: `validate (22.21.0, 2)` 13 min 17 s, `validate (22.12.0, 2)` 13 min 11 s, `validate
  (22.12.0, 1)` 12 min 23 s, `validate (22.21.0, 1)` 9 min 23 s; Pages 49838965328 `success`.
  Step 1's CI reads done; the outline goes to the approver's ruling.
- 2026-12-16: the approver's rulings recorded ("Come raccomandi", The approver's rulings); point
  12's row added to `docs/owed-items.md`; `draft → active` by the commit after this note's. Next:
  step 2, the approver's sandbox, machine account and token.
- 2026-12-17: step 2, the approver's: the sandbox `wingfoil/pull-request-merge-sandbox` (public,
  empty, merge commits only), the agent's machine account `wingfoil-dev` (a member of the
  `wingfoil` organization, admin of the sandbox) and its fine-grained token limited to the sandbox,
  kept by the approver in a file of mode 600 the agent reads into `GH_TOKEN` and never prints.
  Read only by claude: `gh api user --jq .login` with the token gives `wingfoil-dev`; the
  repository reports `admin` and `push` true, size 0; the token reads neither the merge settings nor
  the secrets. **A departure from step 2** ("created and protected"), the approver's: the branch
  protection and CODEOWNERS are set after the first gate run, since the gate's check can be made
  required only once it has run, and that run needs the install push; the bypass is then proven by
  the first records push after the protection (point 5). **A reading of point 5** ("after the run
  it is archived"): the sandbox is archived after `publish`, so that a part of the run can be run
  again after a fix. The pack task added as task-130 (`065d7246`), its body at `ef1caa32`.
- 2026-12-17: step 3, task-130: the live run against the sandbox, the fake forge's recorded
  outputs and the README's wording, approved by the approver (`310d82e4`) with the rulings asked
  (task-130 › Execution Notes); merged into `main` with `--no-ff` (`0b646a8d`), pushed by the
  approver. `main`'s CI on `0b646a8d`: run 50096827203 `success`: `validate (22.21.0, 2)` 16 min
  12 s, `validate (22.12.0, 2)` 15 min 31 s, `validate (22.21.0, 1)` 11 min 0 s, `validate
  (22.12.0, 1)` 9 min 43 s, each under 22 minutes; the shards' step times 1206 s and 1866 s, 35.4%
  apart, the miss `docs/owed-items.md`'s Open rebalance row already holds; Pages 50096825775
  `success`. **Point 5's `memory audit`**: WingFoil 0.3.2 has no such command; the sandbox's
  authors were read with `git log` instead, task-130's reading (b), accepted by the approver at its
  approval. The two rows of `docs/owed-items.md` task-130 settles (the fake forge checked against
  GitHub, the README's claims on the push's forge path) moved to Closed by this note's commit.
  Next: task-130's `approved → done`, then step 4.
- 2026-12-17: `main`'s CI on `c04d60db` (task-130's `done`), pushed by the approver: run
  50101084991 `success`: `validate (22.12.0, 2)` 19 min 36 s, `validate (22.21.0, 2)` 13 min 4 s,
  `validate (22.12.0, 1)` 12 min 21 s, `validate (22.21.0, 1)` 9 min 35 s; the shards 33.5% apart,
  the Open rebalance row's; Pages 50101084841 `success`. Step 3 done.
- 2026-12-17: step 4, the fold-back (point 4), `891fc9fe` on `main`: task-125's four readings
  folded back into spec-004 §6.4 (plan-108's dl-020 ruling); the erratum of spec-001 §5 and §11 and
  of spec-004 §3.5 ("at the latest when it first lists a format-3 version", point 2 (a)), with
  `catalog.yaml` and its fixture `tests/fixtures/catalog/catalog.yaml` at `format: 3`; each spec's
  Execution Notes. **A departure from point 4's one commit:** `tests/catalog.test.ts` pins the root
  catalog's format, so the tester's red commit `fcf8ad0b` ("Role: tester", dl-058) comes first, as
  task-083's `4d0c8fcf` did at format 2: `node --test dist/tests/catalog.test.js` 7 tests, 6 pass,
  1 fail against the committed catalog, 7 of 7 against the change. The independent review
  (dl-017): approve after amendments; one blocker (the fixture catalog left at format 2, which the
  catalog test compares byte for byte), one minor (a line over 100 characters), five nits (the
  item's id "else from" the `Implements:` line; "brings"; a reflow; the missing ref's failure cited
  to `d9d41f7c`; plan-106 ruling B cited), all applied before the commit; one nit left: F-058's
  note, sent upstream, says this repository's catalog stays at format 2 until its first format-3
  pack, now no longer so, for the next inbox sync. No decision changed: no re-review. `npm test`
  2028 of 2028 on Node.js 22.21.0; `lint`, `check:packs`, `check:schemas`, `check:pins` and `index
  -- --check` exit 0. `docs/owed-items.md`'s §6.4 row moved to Closed by this note's commit. Next:
  step 5, the rehearsal.
- 2026-12-17: `main`'s CI on `8873e3ad` (step 4), pushed by the approver: run 50169155513
  `success`: `validate (22.12.0, 2)` 12 min 48 s, `validate (22.21.0, 2)` 12 min 19 s, `validate
  (22.21.0, 1)` 11 min 44 s, `validate (22.12.0, 1)` 9 min 43 s; the shards 14.9% apart, within
  ruling C's 20%; Pages 50169155615 `success`. The approver accepted step 4's two commits.
- 2026-12-17: step 5, the rehearsal (point 7), claude as `qa`, in a scratch clone of `main` at
  `8873e3ad` with no remote, Node.js v22.21.0, the fictional local identity "Petrel Release"
  `release@petrel-atlas.example` (the catalog commit and the tag carry it), nothing pushed. `npm
  ci` and `npm run build` exit 0; `npm run publish:pack -- --pack governance/pull-request-merge
  --report <path>` exit 0: the publication matrix 42 runs, 0 failed, `tolerance applied: none`;
  the annotated tag `governance/pull-request-merge@1.0.0` at `8873e3ad`, `git tag -n99` reading its
  annotation's whole first line; the catalog commit (`catalog.yaml` +22 lines, `catalog-index.json`
  +74, `CATALOG.md` +1), `catalog.yaml` at `format: 3` and `catalog-index.json` at `"format": 3`;
  the digest `sha256:c3a4efdf94e6478ee7ba6631c674acb336d06c94b2c3054a8489a8d4af0ba356`, the range
  `>=0.3.0 <=0.3.2`. On the result: `check:schemas` 13 files, `check:packs` 119 files, 0 problems,
  `index -- --check` 10 files up to date, `validate` 42 runs, 0 failed, `check:runs` 112 runs, 0
  failed; **`npm test` 2027 of 2028**: "reads the root index at format 2, through the frozen v2
  (task-088 Acc. 2, task-122 5)" (`tests/index.test.ts`) pins the root `catalog-index.json` at
  format 2 and its v2 schema, expected 2, actual 3. A failure caused by the index at format 3
  (point 7): `publish`'s catalog commit would fail `main`'s CI. To the approver: a tooling task
  first, before the pack-release moves (step 5). The clone kept until the rehearsal is run again.
- 2026-12-18: the rehearsal's failure fixed by plan-113 (`tooling-change`, done at `e0a33783`):
  task-131 merged at `304c27b2`, `llms.txt`'s index line names no format and the root index's test
  reads its format from its content. `main`'s CI on `e0a33783`, pushed by the approver: run
  50263171526 `success`: `validate (22.12.0, 2)` 13 min 39 s, `validate (22.21.0, 2)` 12 min 38 s,
  `validate (22.21.0, 1)` 11 min 49 s, `validate (22.12.0, 1)` 10 min 17 s; the shards 16.5% apart,
  within ruling C's 20%; Pages 50263171497 `success`.
- 2026-12-18: step 5, the rehearsal run again (point 7, plan-113 point 7), claude as `qa`, in a new
  scratch clone of `main` at `e0a33783` with no remote, Node.js v22.21.0 (CI's 22.12.0 leg left to
  `main`'s CI on the catalog commit), the fictional local identity "Petrel Release"
  `release@petrel-atlas.example`, nothing pushed. `npm ci` and `npm run build` exit 0;
  `publish:pack` as before exit 0: the annotated tag at `e0a33783`, its annotation read with `git
  tag -n99`; the catalog commit `8edfe7ad` (`catalog.yaml` +22 lines, `catalog-index.json` +74,
  `CATALOG.md` +1), both at format 3; the same digest
  `sha256:c3a4efdf94e6478ee7ba6631c674acb336d06c94b2c3054a8489a8d4af0ba356` and range `>=0.3.0
  <=0.3.2`; `llms.txt` unchanged by it, its index line naming no format. On the result, each exit 0:
  **`npm test` 2028 of 2028**; `lint`; `check:texts -- --range HEAD~1..HEAD` (the catalog commit);
  `check:pins`; `check:schemas` 13 files; `check:packs` 119 files, 0 problems; `index -- --check` 10
  files up to date; `site -- --out <dir>` 5 files; `npm audit --omit=dev`, `npm audit` and each
  matrix release's `npm audit`, 0 vulnerabilities; `validate` 42 runs, the golden tree 26 runs
  (`tolerance applied: 0.2.2`, expected: the golden tree lists 0.2.2, tolerated in self-tests by
  dl-009), the overlays `software-exit` 50, `scrum-exit` 50, `kanban-exit` 50, `feedback-exit` 58
  and `bindings-exit` 44 runs, 0 failed; `check:runs` 112 runs, 0 failed; `validate:publication` 42
  runs, 0 failed, `tolerance applied: none`. The clone clean after them. Step 5 done: no failure
  caused by the format-3 entry, its index or the first bindings; step 6, `prepare`, next.
- 2026-12-18: the review of the rehearsal's notes (dl-017, `48c1c9cd`): approve; no blocker, major
  or minor; every figure matched against the run's output, the coverage of point 7 and of `ci.yml`'s
  steps confirmed. Three nits: the golden tree's tolerance explained and the 22.12.0 leg named,
  applied in the commit that records this note; `catalog-index.json`'s +74 (the `--stat` figure, +73
  −1 by line) left as in the 2026-12-17 note. No re-review, records only (`engine-practice` rule 6).
- 2026-12-18: `main`'s CI on `fae93595` (step 5's notes), pushed by the approver: run 50289428366
  `success`: `validate (22.12.0, 1)` 9 min 46 s, `(22.12.0, 2)` 20 min 16 s, `(22.21.0, 1)` 10 min
  57 s, `(22.21.0, 2)` 12 min 31 s, each under 22 minutes; Pages 50289428397 `success`. The shards'
  step times 1210 s and 1928 s, 37.2% apart, past ruling C's 20%: `(22.12.0, 2)` alone slow, each of
  its steps about 1.6 times the same step on `(22.21.0, 2)` (shard 2's tests 636 s against 389 s,
  `check:runs` 351 s against 216 s), read then as a slow runner.
- 2026-12-18: step 6, `prepare`: prel-013 added (`36c7c009`), its fields and Changes written
  (`888b587a`), CB-3 checked, its independent review applied (`6b1b8674`, prel-013 › Execution
  Notes); `draft → validating` (`e7734470`), the submitted head (SA-2's frozen commit), pushed by
  the approver. `main`'s CI on it: run 50300981117 `success`, each job under 22 minutes (the longest
  `(22.12.0, 2)` 19 min 56 s); Pages 50300981111 `success`.
- 2026-12-18: step 7, `validate`: point 8 on `e7734470`, recorded in prel-013's Validation
  (`6bf894a3`), its independent review applied in the commit that records this note: `check:release`
  on Node.js 22.21.0 and 22.12.0, `check:release: pass`; the publication run with the three examples
  and the two presets on 0.3.0 and 0.3.2, CB-2; `check:runs` 112 runs, the pack's 10 and its 4
  adoption runs; the dry run's range `>=0.3.0 <=0.3.2` and digest as the rehearsals'; CB-1, CB-3 and
  the live run cited.
- 2026-12-18: to the approver, plan-107 ruling C's miss on two runs in a row, the register's shards
  row closed at plan-113: run 50289428366 37.2% (1210 s, 1928 s) and run 50300981117 44.2% (1247 s,
  2236 s). On the second, both shard-2 jobs heavier on either Node.js version: shard 2's tests 573 s
  and 625 s against shard 1's 297 s and 363 s, its `check:runs` 306 s and 346 s; shard 2 the
  heavier, as plan-112 found. Recommended: the row reopened (Open, owner claude, trigger the next
  `tooling-change` plan, which rebalances the shards), recorded in the commit that records the
  ruling; the release not held, every job `success` and under 22 minutes.
- 2026-12-18: the approver's ruling on the shards' miss ("procedi come raccomandi"): the register's
  shards row reopened as a new Open row, owner claude, trigger the next `tooling-change` plan, which
  rebalances the shards, added in the commit that records this note; the release not held. prel-013
  `validating → releasing` (`36aa7a95`), pushed by the approver; step 8, `approve-publication`,
  next.
- 2026-12-18: step 8, `approve-publication` and `publish` (point 10): prel-013 `releasing →
  released` by the approver (`df314ab4`), on SA-2, `main`'s CI on it run 50333402724 and Pages
  50333402635 `success`; then the approver's `publish:pack` (the catalog commit `2e43ab3e`) and `git
  push --atomic origin governance/pull-request-merge@1.0.0 main`. The tag on origin (`66ecb2d8`,
  peeled to `df314ab4`), the report matching the Validation's dry run in the digest and the range,
  the CI on the tag (run 50347816463), on `main` (run 50347816466) and Pages (run 50347816353)
  `success`, and CB-6's live check, recorded in prel-013 › Publication (`57b59cbe`).
- 2026-12-18: point 6, the presets' catalog entries: `pull-request` and `kanban-pull-request` in
  `catalog.yaml`'s `presets`, with `npm run index` (`ee69082f`); `npm test` 2028 of 2028,
  `index -- --check`, `check:schemas`, `check:packs`, `lint` and `check:texts` exit 0. Pushed by the
  approver.
  `main`'s CI on `ee69082f`: run 50394183221 `success`: `validate (22.12.0, 2)` 20 min 3 s,
  `(22.21.0, 1)` 14 min 38 s, `(22.21.0, 2)` 12 min 43 s, `(22.12.0, 1)` 12 min 36 s, each under 22
  minutes; the shards' step times 1592 s and 1924 s, 17.3% apart, within plan-107 ruling C's 20%;
  Pages 50394183150 `success`. CB-6's read for the presets, anonymous: `catalog-index.json` raw at
  `main` and on Pages, 200, at format 3, filtered to the two ids: `pull-request` with `base@^2` and
  `governance/pull-request-merge@^1`, `kanban-pull-request` with `software@^1`,
  `methodology/kanban@^1` and `governance/pull-request-merge@^1`; each preset's `url` 200. Step 9,
  `activate`, next.
- 2026-12-18: the review of step 8's and point 6's notes and of the charter's `activate` note
  (dl-017): approve after amendments; no blocker, major or medium; one minor (the shards' 17.3% read
  against plan-107 ruling C's 20%) and three nits (the approval's commit placed after the approval,
  not SA-2; the approval commit's Pages run 50333402635; the retrospective's owed row cited in the
  charter), all applied in the commit that records this note. Every figure matched against prel-013,
  the catalog and origin; records only: no re-review (`engine-practice` rule 6).
- 2026-12-18: step 9, `activate` (point 11): the charter's note committed first (`98d9cfb1`), then
  `pack-governance-pull-request-merge` `accepted → active` (`cbff4f2e`), the `memory submit` and its
  push run by the approver; the tag read again on origin and `catalog.yaml` on `origin/main` read
  listing 1.0.0. `main`'s CI on `cbff4f2e`: run 50403333075 `success`: `validate (22.12.0,
  2)` 15 min 38 s, `(22.21.0, 2)` 11 min 42 s, `(22.21.0, 1)` 11 min 28 s, `(22.12.0, 1)` 8 min 41
  s, each under 22 minutes; the shards' step times 1173 s and 1605 s, 26.9% apart, past plan-107
  ruling C's 20%, the miss the Open shards row already holds; Pages 50403333196 `success`.
- Step 10, the close:
  - **The account per tech-spec (dl-020):** spec-001 (§5, §11) and spec-004 (§3.5, §6.4) amended at
    step 4 (`891fc9fe`): task-125's four readings folded back into §6.4, owed at this phase by
    plan-108's dl-020 ruling, and the catalog's format-3 erratum (point 2 (a)), each with its
    Execution Note, in the same commit; spec-002 neither amended nor given an erratum (plan-113
    recorded none). Nothing left to fold back. *Recommended:* no further erratum; the approver's
    ruling recorded before `active → done`.
  - **The owed rows:** the three due at this phase closed (the fake forge checked against GitHub and
    the README's claims at step 3, spec-004 §6.4's fold-back at step 4); this pack's own
    retrospective stays Open until its plan runs; the shards' row (reopened at step 7) and the
    agents' permissions row stay Open on their own triggers; one row added: the sandbox's archiving,
    the approver's. F-058's note to WingFoil, which says this repository's catalog stays at format 2
    until its first format-3 pack is published, corrected in the note itself in the commit that
    records this close (step 4's review's nit; as task-117 answered F-018 in its note), no row
    needed.
  - **The sandbox** `wingfoil/pull-request-merge-sandbox`: not archived yet (read with the machine
    account: `archived: false`); its archiving after `publish` is the approver's (step 2's reading
    of point 5), handed over with this close, its row in `docs/owed-items.md`.
  - **Numbers:** task-130 and prel-013 used; none reserved.
  - **Privacy:** every commit of this plan checked before it was made (no local or scratch path, no
    private repository or project, no intermediary session); the reports' and scratch clones' paths
    written as placeholders (`<path>`, `<dir>`, `<path outside the repository>`); the sandbox named
    as point 5 asks, the repository the fake forge's first recordings came from named nowhere.
  - **The retrospective** (point 12): `governance/pull-request-merge`'s own `pack-cycle`
    retrospective, covering plan-104 … plan-110, in the plan right after this one, not held as the
    periodic one. Until it runs, `pack-cycle` › `retrospective` is open for
    `pack-governance-pull-request-merge`.
  - **No notice** and no note to WingFoil for the publication (point 13).
  - Done: `governance/pull-request-merge@1.0.0` tagged and pushed, listed in `catalog.yaml` on
    `main` with the presets `pull-request` and `kanban-pull-request`, the CI `success` on the tag,
    on `main` and on Pages, CB-6's live check and the live run recorded, prel-013 `released` with
    its Validation and Publication, the three owed rows closed, the charter `active`, and the
    retrospective's plan named. `active → done` by the commit after this note's.
  - The close's CI left to the next plan (step 10).
- 2026-12-18: independent review of the close (dl-017): approve after amendments; no blocker or
  major; two medium (F-058's correction made in the note itself, the inbox sync only pulling
  WingFoil's answers, so no row; the sandbox's archiving given its row), three minor (the Open rows
  sorted by Source, the shards' row moved; the approver's dl-020 ruling and `active → done` named;
  the privacy bullet's placeholders) and one nit (step 9's reads), all applied in the commit that
  records this note. No finding changes a decision or a rule: no re-review (`engine-practice` rule
  6).
- 2026-12-19: the approver's ruling on the close ("Come raccomandi"): dl-020, no further tech-spec
  erratum, spec-001 and spec-004 folded back at step 4 (`891fc9fe`), spec-002 untouched. `main`
  pushed by the approver at `d0d7104e`. Step 10 done but `active → done`, by the commit after this
  note's; the close's CI left to the next plan.
