---
id: plan-116-governance-evolution-assess-a-push-of-main-confirmed-by-git-ls-remote
type: plan
title: "governance-evolution assess: a push of main confirmed by git ls-remote"
status: active
workflow: "governance-evolution"
phase: "assess"
tags: ["governance","ci"]
---

## Context

dl-062 C2, the second of the two changes of governance the pack retrospective of
`governance/pull-request-merge` kept (plan-114, dl-062 approved at `535a42bf`; GOV-2, P1, P2): a
push of `main` confirmed by `git ls-remote`, "the approver's packet for a push of `main` asks for
it, and claude reads the remote ref before it reads the CI (`engine-practice` rule 4 or
`repository-practice` rule 3, as its decision-log rules); its plan after C1's". Its register row
(Source "plan-114 › close; dl-062 C2 (GOV-2, P1, P2; the inventory of 2026-12-19 §6.4)", owner
claude) has the trigger "the close of C1's `governance-evolution` plan (the agents'
permissions)": plan-115 closed at `c2d5857d`, so the trigger is met. Like C1, it runs between
W17's two pack cycles and opens no wave (the sequencer 1.13's note). A change of this
repository's `.wingfoil/` is a governance change, so it runs through `base`'s
`governance-evolution` (`engine-practice` rule 1): `assess` (this plan), `propose` (the
decision-log), `approve` (the approver), `apply`. As plan-100, plan-101 and plan-115, this plan
was added with `memory add` (`c754199c`) and its `workflow` and `phase` edited by hand (F-038,
rule 1). `main` at `c2d5857d` (plan-115's `active → done`), pushed by the approver; its CI read
in step 1 (`repository-practice` rule 3's last clause).

**The inventory** (read on `c754199c`):
- **What happened** (the inventory of 2026-12-19 §6.4): since plan-087 every push of `main` is the
  approver's (dl-052; `engine-practice` rule 7). Twice a push the approver reported made had not
  reached origin, found by `git ls-remote` (at plan-110 step 7 and at its `done`); the approver
  pushed again. *(unrecorded)* Nothing recorded it but the inventory, and this clone's reflog does
  not prove a failed push.
- **Practice since:** plan-114 and plan-115 record each push of `main` as "pushed by the approver,
  read with `git ls-remote`" before its CI; dl-063 R8 wrote it for its own run ("every push of
  `main` the approver's, read with `git ls-remote` before its CI"). No directive says so: it holds
  by habit.
- **The rules today:**
  - `repository-practice` rule 3 (1.9): after every push of `main`, the conclusion of the CI run
    that includes the push and its warning annotations are read, "a later push cancels an earlier
    run"; at a plan's close, the run of its last push is read by the next plan. It names neither
    how the push is known to be on origin nor which run is read.
  - `engine-practice` rule 4 (1.3.6): every gate goes to the approver as one packet: the step, the
    ask, the recommendation, the evidence, the standing rule, the full command. A push of `main`
    is not a gate; the packets that end with one ("then the push of `main`"), given in chat, give
    the command `git push origin main` with no expected commit.
  - `engine-practice` rule 7: the agent never pushes `main` ("the agent reads `main`'s CI on
    it"); `repository-practice` rule 10 (1.9): an agent never asks to push `main` (it never
    requests permission to run a push itself), and `.claude/settings.json` denies `git push` to
    `main`.
- **What `git ls-remote origin refs/heads/main` gives:** the commit origin's `main` points to,
  read from origin, not from the clone's `origin/main` (which moves only on a fetch or a
  successful push from this clone, so a push made elsewhere or a failed push is not seen); it is in
  the committed allow rules (`Bash(git ls-remote *)`). The CI run of a commit is found with `gh run
  list --commit <sha>` (allowed); a run cancelled by the workflow's concurrency (as on `0b8117a1`)
  is superseded by the later push's run.
- **Tags:** a pack-release's tag is pushed by the approver too (`engine-practice` rule 7); it has
  been read with `git ls-remote` at each pack-release's publication since plan-090 (prel-009 …
  prel-013; plan-090, plan-110), by habit in the pack-release plans. Not in dl-062 C2's text,
  which names a push of `main`.
- **The runner's adoption** (its register row, suspended on F-056) moves `git push` to deny and
  the approver pushes through the runner: the reading stays the same.

## Proposed outline (ruled by the approver before `submit`)

Each point has a recommendation.

1. **The run, on the engine,** as plan-115's: this plan carries the whole run; `workflow
   finalize` records `assess` once this plan is `active`; the decision-log is added bound to the
   run (`memory add --type decision-log --workflow <this plan's id> --step
   governance-evolution.propose`), its `created` evidence completing `propose` once it is
   `in-discussion`; the approver's `memory approve` completes `approve`; `apply` reads complete
   at `approve` (W-20, `engine-practice` rule 9's row); this plan closes by `memory submit`
   (W-21).
2. **Where the rule lives.** *Recommended:* both parts in `repository-practice` rule 3 (1.9 →
   1.10), which already governs what follows a push of `main`: the packet's part (point 3) and the
   reading (point 4); `engine-practice` untouched. A push is not a gate, and rule 4 governs gates.
   *Alternatives:* the packet's part in `engine-practice` rule 7 (who pushes `main`; 1.3.6 → 1.4),
   a departure from C2's "rule 4 or rule 3" the approver rules; or in rule 4 (1.4), as C2 names.
3. **The packet.** *Recommended:* a packet that ends with a push of `main` hands the approver the
   command `git push origin main` with `cd`, for the approver's own shell; the agent never runs it
   or requests permission to run it (`repository-practice` rule 10, `engine-practice` rule 7). The
   packet says that the agent reads the remote ref once the approver reports the push; the
   approver is not asked for a reading. C2's "the approver's packet … asks for it" read so: the
   packet announces the reading, and claude makes it; the approver rules this reading with the
   outline.
4. **The reading.** *Recommended:* the expected commit is the clone's `HEAD` when the approver
   reports the push (`git rev-parse HEAD`), so that the approver's own commits before the push
   (an approve, a submit, a settings file) are included; a new reading keeps it. claude then
   reads `git ls-remote origin refs/heads/main` before anything that depends on the push (the CI,
   the next plan's first note); the tests below use the ref it names:
   - the reading fails (network, authentication) or names no ref: claude tells the approver and
     reads nothing that depends on the push until a reading succeeds;
   - the ref equal to the expected commit: pushed, recorded with its hash, "read with `git
     ls-remote`";
   - otherwise `git fetch` (if `origin/main` then differs from the ref, read again), then:
     - the expected commit an ancestor of the ref (`git merge-base --is-ancestor`): pushed,
       recorded with the ref's hash; if the ref is not an ancestor of the clone's `HEAD` (origin
       holds commits the clone lacks), claude tells the approver with both hashes, and the
       approver brings the clone's `main` up to origin's before anything is committed (no allowed
       command of the agent does: `git merge` and `git pull` are not allowed); the CI of the ref's
       commit is read meanwhile, only commits wait;
     - the ref an ancestor of the expected commit: not (or not fully) pushed; claude tells the
       approver at once with both hashes and reads nothing that depends on the push until a new
       reading matches;
     - neither: diverged (origin holds commits the clone lacks while the clone's are unpushed;
       the push was refused): claude stops and tells the approver with both hashes, nothing
       rewritten;
   - the CI run read is the one of the commit the ref names (`gh run list --commit <sha>`),
     however many commits the push carries; an earlier commit's run cancelled by the workflow's
     concurrency is noted as superseded;
   - rule 3's last clause becomes: the next plan reads the ref of the close's push, then the run
     of that commit, and cites both.
5. **Tags.** *Recommended:* `main` only, as C2 says; a tag's reading stays as the pack-release
   plans do it by habit. *Alternative:* the same reading for a tag the approver pushes (`git
   ls-remote --tags origin <tag>`), an extension of C2 the approver rules; point 3's packet then
   covers a tag's push too.
6. **Measure.** *Recommended:* none new: a mismatch is recorded in the plan's Execution Notes,
   and in its stage-close log when the push follows a gate (`engine-practice` rule 4); the next
   retrospective reads them; no register row.
7. **`AGENTS.md`:** unchanged (its generated region names no push reading; the rule is a
   `custom/` directive's).
8. **Who applies.** *Recommended:* claude, on `main`: `repository-practice` 1.10 (the Version and
   the Date, `doc-versioning`; its opening paragraph citing rule 3's source, the decision-log, and
   widened to every role that hands a push of `main` to the approver, which the packet's part
   reaches),
   or, under point 2's alternatives, `engine-practice` 1.4 with its opening paragraph's list of
   amendments; a commit; the register's C2 row moved to Closed; the sequencer's C2 entry naming
   this plan, its decision-log and the version, as plan-115 did for C1 (1.13 → 1.14: its Date,
   the "On <date> (amendment 1.14)" line and an "Amendment 1.14" paragraph); an
   independent review of the application; no tooling task (nothing is coded), no settings changed.
9. **Where the work runs.** *Recommended:* on `main`, every push of `main` the approver's, read
   with `git ls-remote` already from this plan's first push (the practice it writes down); between
   W17's pack cycles, opening no wave (the sequencer 1.13's note covers it).

## Steps

On `main`. Before every commit, `repository-practice` rules 2 and 5; after every commit under
`.wingfoil/`, `docs/memory/` or `docs/plans/`, `engine-practice` rule 9's reads (`workflow list`,
`lint`, `check:composition` exit 0; `workflow status` against the known-noise table); after every
push of `main`, its remote ref read with `git ls-remote`, then its CI (`repository-practice` rule
3). Files staged by name.

1. **`assess`, this plan:** `memory add` (`c754199c`), its `workflow` and `phase` filled by hand
   (F-038), body; `main`'s CI on `c2d5857d` read; an independent review (dl-017), amended,
   re-reviewed if a decision changes (`engine-practice` rule 6); the outline ruled by the
   approver; submitted (`draft → active`) and `assess` recorded with `workflow finalize`; `main`
   pushed by the approver and read.
2. **`propose`:** the decision-log added bound to this run (point 1), its body committed with the
   rules' full text as ruled, reviewed and amended, submitted (`draft → in-discussion`).
3. **`approve`:** the approver given the `memory approve` command (with `cd`, `--reason` and the
   full id) or `memory reject`; a reject goes back to `propose`.
4. **`apply`:** point 8, as ruled; the versions bumped (`doc-versioning`); an independent review
   of the application; the register's row moved to Closed.
5. **Close:** dl-020 (no tech-spec touched); the privacy check of this plan's commits recorded;
   the close review (dl-017); `memory submit` (this plan `active → done`, the run closed); the
   next plan named (the shards' `tooling-change` on its row's trigger, then W17's second pack).

## Handoff

- **claude** (facilitator of `assess`, `propose` and `apply`): steps 1, 2, 4 and 5; never `memory
  approve` or `memory reject`, never a `workflow finalize` of an approver's phase, never pushes
  `main` or asks to.
- **Reviewers (subagents, dl-017):** this plan; the decision-log; the application; the close.
  Each record: the verdict, the count per severity, what was applied, or not and why
  (`engine-practice` rule 5).
- **The approver:** rules this outline and the decision-log; pushes `main`.
- **Done when** the decision-log is `ready`, the rule(s) applied and reviewed, the register's row
  in Closed, this plan `done`.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-21: added (`c754199c`); `workflow` and `phase` set by hand to `governance-evolution` and
  `assess` (F-038, `engine-practice` rule 1).
- 2026-12-21: `main`'s CI on `c2d5857d` (plan-115's `done`), pushed by the approver, read on origin
  with `git ls-remote`: run 50820432857 `success`, no annotation: `validate (22.21.0, 1)` 14 min
  51 s, `(22.12.0, 2)` 12 min 52 s, `(22.21.0, 2)` 12 min 39 s, `(22.12.0, 1)` 10 min 0 s, each
  under 22 minutes; the shards' step times 776 s and 785 s, 1.1% apart, within plan-107 ruling
  C's 20%; Pages 50820432927 `success`.
- 2026-12-21: independent review of the outline (dl-017, `d1f0f5c4`): approve after amendments; no
  blocker or major; four medium (the expected commit defined as `HEAD` when the approver reports
  the push, with the fetch, the ancestor cases and a divergence, point 4; the tags' reading since
  plan-087 corrected and `main` only recommended, point 5; both parts in `repository-practice`
  rule 3, a push being no gate, with rule 7 or rule 4 as alternatives, point 2; the packet's
  command for the approver's own shell, reconciled with rule 10, point 3), five minor (the
  practice since plan-114 and plan-115; rule 6's citation dropped for the stage-close log; the
  opening paragraphs and the sequencer's C2 entry at `apply`; rule 3's last clause, several
  commits in one push and a cancelled run; C2's "asks for it" read for the approver) and three
  nits (`origin/main` moved by a push too; packets given in chat; *(unrecorded)* and the reflog),
  all applied in the commit that records this note. The mediums change points 2 … 5:
  re-review (`engine-practice` rule 6).
- 2026-12-21: re-review of the amended outline (`engine-practice` rule 6, `2e68017d`): approve
  after amendments; the first review's 12 findings applied; no blocker or major; one medium (the
  expected commit an ancestor of origin's ref leaves the clone's `main` behind: claude stops, the
  approver brings it up to origin's before anything is committed, point 4), three minor (the
  divergence's cause; the tags read since plan-090, not plan-087, which the previous note's
  "since plan-087" also misnamed; the opening paragraph widened to whoever hands a push of
  `main`, point 8) and three nits (the sequencer's amendment lines; "not (or not fully) pushed";
  the stage-close log only after a gate), all applied in the commit that records this note. The
  medium adds a step to point 4: a re-review of point 4 (rule 6); the rest is wording and
  citations.
- 2026-12-21: re-review of point 4 (`engine-practice` rule 6, `1c035116`): approve after
  amendments; the medium applied; no blocker, major or medium; three minor (the clone's `main`
  behind only when origin's ref is not an ancestor of `HEAD`; the CI read meanwhile, only commits
  waiting; a failed or empty reading) and three nits (both hashes; `git merge` and `git pull` not
  allowed, rather than no command moving `main`; the ref `git ls-remote` names, read again if
  `origin/main` differs after the fetch), all applied in the commit that records this note. They
  narrow a stop and add one that only tells the approver: no further re-review (rule 6).
- 2026-12-21: the outline ruled by the approver, "Come raccomandi" (as recommended): points 1 … 9
  as recommended (both parts in `repository-practice` rule 3, 1.9 → 1.10, `engine-practice`
  untouched; C2's "asks for it" read as the packet announcing the reading claude makes; `main`
  only, no tags).
- 2026-12-21: plan-116 submitted (`52a0feb8`, `draft → active`) and `assess` recorded with
  `workflow finalize` (`0edcb1ae`). `main` pushed by the approver; the expected commit `0edcb1ae`
  (`HEAD` at the approver's report), `git ls-remote` naming `0edcb1ae`: pushed, the first reading
  made as point 4 says. dl-064 added bound to the run (`31c2f855`), its body (`b10397e0`), its
  review applied (`15ab8e79`, recorded in dl-064), submitted (`10866471`): `propose` complete,
  `approve` current. The CI on `0edcb1ae` read in the next note.
- 2026-12-21: dl-064 approved by the approver (`5441b7f0`, `in-discussion → ready`); `approve`
  complete. `apply` (dl-064 R6): `repository-practice` 1.10, rule 3's last sentence and the push
  read on origin as R3 quotes, the opening paragraph as quoted, "<1.10's commit date>" written
  2026-12-21; the register's C2 row moved to Closed, settled by dl-064; the sequencer 1.14, the
  C2 entry naming plan-116, dl-064 and 1.10; `AGENTS.md`, `engine-practice` and the settings
  unchanged. Next: the review of the application.
- 2026-12-21: `main`'s CI on `0edcb1ae` (the ref read with `git ls-remote`): run 50825417170
  `success`, no annotation: `validate (22.21.0, 2)` 19 min 49 s, `(22.21.0, 1)` 15 min 53 s,
  `(22.12.0, 2)` 12 min 57 s, `(22.12.0, 1)` 9 min 43 s, each under 22 minutes; the shards' step
  times (plan-107 ruling C: the jobs less their set-up steps, summed over both Node.js versions)
  1497 s and 1929 s, 22.4% apart, past ruling C's 20%: a miss. Pages 50825417155 `success`.
- 2026-12-21: two claims corrected (`repository-practice` rule 6), found by the close review: the
  shards' times of this plan's note on `c2d5857d` and of plan-115's note on `8d019a12` were the
  step "Test, shard N of 2" alone, not ruling C's measure. On `c2d5857d` (run 50820432857):
  1456 s and 1491 s, 2.3% apart, not 776 s and 785 s, 1.1%; within 20% still. On `8d019a12`
  (run 50537876370): 1512 s and 1937 s, 21.9% apart, not 815 s and 1018 s, 19.9%: a miss, not a
  pass. The Open shards row gains the misses on `65ab35a2` (33.1%, run 50508942836, which
  plan-115 named but did not add), `8d019a12` and `0edcb1ae`.
- 2026-12-21: independent review of the application (dl-017, `cc9658f1`): approve; no blocker,
  major or medium; one minor (the CI on `0edcb1ae` promised by the previous note and not read in
  the apply note), applied by the note above. Rule 3 and the opening paragraph equal dl-064 R3's
  text word by word; R6's items done.
- 2026-12-21: close.
  - **The run:** `governance-evolution` with `assess` (`0edcb1ae`), `propose` (`10866471`),
    `approve` (`5441b7f0`) and `apply` (`cc9658f1`) complete; dl-064 `ready`;
    `repository-practice` 1.10 applied. Open: the close review, dl-020's ruling, `active → done`,
    the push of `main`.
  - **dl-020:** no tech-spec amended by this plan; *recommended:* no erratum, the approver's
    ruling recorded before `active → done`.
  - **The register:** dl-062 C2's row in Closed; the shards row with the misses on `65ab35a2`,
    `8d019a12` and `0edcb1ae`.
  - **The sequencer:** 1.13 → 1.14, the C2 entry naming plan-116, dl-064 and 1.10.
  - **Numbers:** dl-064 used; none reserved.
  - **Privacy:** every commit of this plan checked before it was made (no local or scratch path, no
    private repository or project, no session); the only personal identity is the approver's:
    the commits' author (the approver's global git identity) and the approval record WingFoil
    writes (`5441b7f0`).
  - **Next plans,** *recommended:* the shards' rebalancing as its own `tooling-change` plan (its
    row's trigger is "the next `tooling-change` plan"; the row holds misses on `65ab35a2`,
    `8d019a12` and `0edcb1ae`, three of the last four completed runs of `main`); then
    `governance/pull-request-conversation` (dl-049 D8, W17's second pack).
  - Done: dl-064 `ready`, `repository-practice` 1.10 applied and reviewed, the register's row in
    Closed (the Handoff's "Done when"); `active → done` by the commit after this note's; the
    close's push read with `git ls-remote` and its run read by the next plan (rule 3, 1.10).
- 2026-12-21: the close review (dl-017, `588f5c58`): request changes; no blocker; one major (the
  shards measured on the test step alone, not ruling C's measure, hiding the miss on `8d019a12`
  and making the close's "two latest runs" false), one minor (a separator lost in the shards
  row) and one nit (the misses named in the register's bullet), all applied in the commit that
  records this note, the claims corrected by the note above. The major changes figures and a
  claim, not a ruling or a check: no re-review (`engine-practice` rule 6).
- 2026-12-21: the approver's ruling on the close, "Come raccomandi" (as recommended): dl-020, no
  tech-spec erratum. Next: `memory submit` (`active → done`) by the approver, then the push of
  `main`, read with `git ls-remote` (rule 3, 1.10).
