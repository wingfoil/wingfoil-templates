---
id: plan-116-governance-evolution-assess-a-push-of-main-confirmed-by-git-ls-remote
type: plan
title: "governance-evolution assess: a push of main confirmed by git ls-remote"
status: draft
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
  pushed again. Nothing recorded it but the inventory.
- **Practice since:** every plan from plan-110 records "pushed by the approver, read with `git
  ls-remote`" before its CI (plan-114, plan-115 nine times each); dl-063 R8 wrote it for its own
  run ("every push of `main` the approver's, read with `git ls-remote` before its CI"). No
  directive says so: it holds by habit.
- **The rules today:**
  - `repository-practice` rule 3 (1.9): after every push of `main`, the conclusion of the CI run
    that includes the push and its warning annotations are read, "a later push cancels an earlier
    run"; at a plan's close, the run of its last push is read by the next plan. It names neither
    how the push is known to be on origin nor which run is read.
  - `engine-practice` rule 4 (1.3.6): every gate goes to the approver as one packet: the step, the
    ask, the recommendation, the evidence, the standing rule, the full command. A push of `main`
    is not a gate; the packets that end with one ("then the push of `main`") give the command
    `git push origin main` with no expected commit.
  - `engine-practice` rule 7: the agent never pushes `main`; `repository-practice` rule 10 (1.9):
    an agent never asks to push `main`, and `.claude/settings.json` denies `git push` to `main`.
- **What `git ls-remote origin refs/heads/main` gives:** the commit origin's `main` points to,
  read from origin, not from the clone's `origin/main` (which only `git fetch` moves); it is in
  the committed allow rules (`Bash(git ls-remote *)`). The CI run of a commit is found with `gh run
  list --commit <sha>` (allowed); a run cancelled by the workflow's concurrency (as on `0b8117a1`)
  is superseded by the later push's run.
- **Tags:** a pack-release's tag is pushed by the approver too (`engine-practice` rule 7); its
  presence on origin is read today with `git ls-remote --tags` only at a first release
  (plan-110). Not in dl-062 C2's text.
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
2. **Where the rule lives.** *Recommended:* `repository-practice` rule 3 (1.9 → 1.10), which
   already governs what follows a push of `main`: the reading (the remote ref, then the CI run of
   that commit) belongs with the CI's reading; `engine-practice` rule 4 gains one clause, the
   packet's part (point 3), 1.3.6 → 1.4. *Alternative:* both parts in `engine-practice` rule 4,
   leaving rule 3 as it is; or both in rule 3, the packet's part included.
3. **The packet.** *Recommended:* a packet that ends with a push of `main` (or a tag) names the
   commit expected on origin (the short hash of the clone's `HEAD` at the packet) and gives `git
   push origin main` with `cd`, as today; the agent then runs `git ls-remote origin
   refs/heads/main` itself; the approver is not asked for a reading.
4. **The reading.** *Recommended:* after the approver says the push is made, claude reads `git
   ls-remote origin refs/heads/main` before anything that depends on it (the CI, the next plan's
   first note, a `git fetch` based check):
   - the ref equals the expected commit: the push is recorded with the hash, "read with `git
     ls-remote`", and the CI run of that commit (`gh run list --commit <sha>`) is read as rule 3
     says;
   - it does not: claude tells the approver at once, with the two hashes, and reads nothing that
     depends on the push until a new reading matches; a later commit on origin that contains the
     expected one (`git merge-base --is-ancestor`) counts as pushed, the run read being that
     later commit's.
5. **Tags.** *Recommended:* the same reading for a tag the approver pushes (`git ls-remote --tags
   origin <tag>`), so that a pack-release's Publication cites a tag read on origin.
   *Alternative:* `main` only, as dl-062 C2 says; tags left to `pack-release-cycle`.
6. **Measure.** *Recommended:* none new: a mismatch is recorded in the plan's Execution Notes
   (`repository-practice` rule 6's spirit), and the next retrospective reads them; no register
   row.
7. **`AGENTS.md`:** unchanged (its generated region names no push reading; the rule is a
   `custom/` directive's).
8. **Who applies.** *Recommended:* claude, on `main`: the directive(s) bumped (`doc-versioning`,
   the Date), a commit; the register's C2 row moved to Closed; an independent review of the
   application; no tooling task (nothing is coded), no settings changed.
9. **Where the work runs.** *Recommended:* on `main`, every push of `main` the approver's, read
   with `git ls-remote` already from this plan's first push (the practice it writes down); between
   W17's pack cycles, opening no wave (the sequencer 1.13's note covers it, no new amendment).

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
4. **`apply`:** point 8, as ruled; an independent review of the application; the register's row
   moved to Closed.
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
