---
id: repository-practice
name: "Repository practice: origin, privacy, CI, owed items, lines, corrections, permissions"
type: directive
kind: custom
title: "Repository practice: origin, privacy, CI, owed items, lines, corrections, permissions"
tags: [custom, governance, privacy, ci, backlog, permissions]
---

# Directive — Repository practice: origin, privacy, CI, owed items, lines, corrections, permissions

Precedence: governance

**Version:** 1.11 · **Date:** 2026-12-24 · **Checked against:** `wingfoil@0.3.2`

Global. Applies to every role, human or agent, that writes text into this repository or pushes
to it (dl-030); its rule 3's packet to every role that hands a push of `main` to the approver
(dl-064); its rule 4, the register of owed items, to every role that leaves, settles or reads
one (dl-031); its rules 5 and 6 to every role that writes text into it (dl-046, dl-047); its
rules 7 and 8 to every role that changes a pack, the tooling or an element (task-115); its
rule 9 to every role that runs a check or reviews (dl-061); its rule 10 to every role that
runs an agent here or changes its settings (dl-063).

## Rules
1. **The origin of a request.** In a new text of this repository (a Memory element and its
   Execution Notes, a plan, a task, a feedback note, a commit message) the origin of a request is
   written "asked by the approver on <date>". The session or tool that carried the request, its
   name or its title, is never written. Text already on `main` is not rewritten. In force since
   2026-10-28.
2. **The privacy check.** Before every commit, the lines the staged diff adds, and the commit
   message, are checked: no local or scratch path, no private repository, no private project named
   or described (beyond "three private, non-software projects"), and no intermediary session (a
   session's or tool's name or title given as the origin or carrier of a request). Texts cite only
   public elements. A plan's or a task's close records the check of its branch's diff. In force
   since 2026-10-28. The recipients of an outgoing notice, in a text that describes the notice, are
   named by project ("WingFoil UI", "WingFoil Benchmark"), never as a session; a request the notice
   carries (to pass it on) is written "asked by the approver on <date>", addressed to the recipient
   project (rule 1). In force since 2026-11-02 (dl-036 R5). Before every commit the hooks of rule 5
   run the part of the check a tool can read: `check:texts`'s path rule refuses a local or scratch
   path in a line the commit adds to any text file and in its message, and the CI reads the lines
   and the messages of its ranges; a private repository, project or name stays a check by hand. In
   force since 2026-12-09 (dl-061 R2, R3).
3. **`main`'s CI.** After every push of `main`, the conclusion of the CI run that includes the push
   and its warning annotations are read (a later push cancels an earlier run). A red conclusion is
   reported to the approver when found; the response to a red conclusion follows the precedent of
   bug-003 and bug-004. In force since 2026-10-29. A warning of the step that audits the whole root
   tree opens a bug within a day: its severity from the advisory and the path, `minor` by default
   for a development dependency only (the CI stays green); fixed by moving the lockfile within the
   ranges when a fix exists (bug-003's and bug-004's precedent), otherwise by an exact override or
   by the approver's ruling. A warning whose advisories are all covered by an open bug, or by an
   approver's ruling recorded in that bug, opens no new bug. Detection is unchanged: the CI runs on
   every push. In force since 2026-11-02 (dl-035 A2). At a plan's close, the ref of its last push
   (the close note and `active → done`) and the run of that commit are read by the next plan,
   which cites both. In force since 2026-11-04 (dl-038 C3); the ref since 2026-12-21 (dl-064).

   **The push read on origin.** A packet that ends with a push of `main` hands the approver `git
   push origin main`, with `cd`, for the approver's own shell, and says that the agent reads the
   remote ref once the approver reports the push; the agent never runs the push or requests
   permission to run it (rule 10, `engine-practice` rule 7). The expected commit is the `HEAD` of
   the checkout of `main` when the approver reports the push (`git rev-parse HEAD` there), so that
   the approver's own commits before it are included; a new reading keeps it. Before anything
   that depends on the push (its CI, the next plan's first note), the agent reads `git ls-remote
   origin refs/heads/main` and tests the ref it names:
   - the reading fails or names no ref: the agent tells the approver and reads nothing that
     depends on the push until a reading succeeds;
   - the ref equal to the expected commit: pushed, recorded with its hash, "read with `git
     ls-remote`";
   - otherwise `git fetch` (if `origin/main` then differs from the ref, the agent reads again and
     tests from the first case), then:
     - the expected commit an ancestor of the ref (`git merge-base --is-ancestor`): pushed,
       recorded with the ref's hash. If the ref is not an ancestor of the checkout's `HEAD`, the
       agent tells the approver with both hashes, and the approver brings the clone's `main` up
       to origin's before anything is committed; the CI of the ref's commit is read meanwhile;
     - the ref an ancestor of the expected commit: not (or not fully) pushed. The agent tells the
       approver at once with both hashes and reads nothing that depends on the push until a new
       reading shows it pushed (the ref equal to, or a descendant of, the expected commit);
     - neither: diverged. The agent stops and tells the approver with both hashes; nothing is
       rewritten.

   The run read is the one of the commit the ref names (`gh run list --commit <sha>`), however
   many commits the push carries; an earlier commit's run cancelled by the workflow's concurrency
   is noted as superseded. A reading other than the ref equal to the expected commit (a failed one
   included) is recorded in the plan's Execution Notes, and in its stage-close log when the push
   follows a gate. In force since 2026-12-21 (dl-064).

   **The shards' balance.** The CI's tests and checks are split between two shards. A shard's time
   in a run is the durations of its jobs less their set-up steps (job set-up, checkout, Node.js,
   the cache step, `Install`, `Build`; not "Build the search page", a check), summed over both
   Node.js versions; the closing "Post" steps, the cache's save among them, stay in; the tests'
   step alone is never the measure. The balance is the two shards' times, each summed over the
   last ten runs counted: their difference is at most 20% of the larger sum. A single run's
   distance gates nothing and asks for no re-run.
   - **The runs counted:** the CI runs of pushes of `main` that end in `success`, whether a plan
     read them or not, a re-run once, by its latest attempt; no tag's run, no failed or cancelled
     one. The figures come from GitHub's job data. The plan that reads `main`'s CI records the two
     times of each run counted since the last one recorded, in its Execution Notes, and in the
     shards' register row while it is Open.
   - **The count** starts again at a change of the split: a check step that runs on `main` added,
     removed or moved between the shards, or another way of dealing the test files. Its first run
     is the first that includes the change's merge. A new test file does not restart it, and is
     noted where the times are recorded. Nothing is judged before the tenth run; the shards' row,
     if Open, stays Open through a restart.
   - **From the tenth run** each run counted is judged with the nine before it, by the plan that
     records it. Within 20%, the shards' row, if Open, moves to Closed. Past 20%, with no shards'
     row Open, the miss opens one (owner claude, its trigger as the approver rules) and goes to
     the approver with the step times; with it Open, only the count's first miss goes to the
     approver, and a later one only adds its times. The row stays Open until a later sum is within
     20% or the approver rules otherwise.
   - **The minutes.** On every run of `main`, a job over 22 minutes adds a register row of its own,
     or extends that row while it is Open: owner claude, trigger the next `tooling-change` plan,
     never merged into the shards' row. A job over 25 minutes goes to the approver when it is read
     (dl-039 R3). A task's branch CI keeps its own limits: 25 minutes in the task loops, 22 where
     the task's Acceptance says so.

   In force since 2026-12-23 for the measure, the sum over ten runs and its 20% (plan-117 ruling
   B); the 25 minutes since dl-039 R3; since 2026-12-24 for the runs counted, the
   count's restart, the row after the tenth run and the row for a job over 22 minutes (dl-065).
4. **The owed items.** `docs/owed-items.md` holds every open owed item, one row each: the item, its
   source (element and section), its owner and its trigger. An item without an owner names the
   approver; an item without a trigger takes "the next retrospective". A plan or a task adds the row
   in the same commit as the note that leaves the item; for a pack, a pack-release, a bug or a
   decision-log, at the latest by the close of the plan that hosts it. The note, or for a row added
   later the hosting plan's note, cites the row. The element that settles an item moves its row to
   the closed section, with its own id. Every retrospective reads the register in `explore` and
   proposes, for each row, keep, assign or drop; the retrospective's decision-log rules them. After
   the bump of the WingFoil pin no number is reserved in prose: a plan names a future element by its
   purpose, and its number is the one `memory add` gives; until then a reservation is written in the
   reserving plan and the `wingfoil-cli` W-14 workaround applies. In force since 2026-10-29
   (dl-031). "The next retrospective" is the next run of `retrospective-periodic`, or a
   retrospective that counts as periodic (dl-029 T1); a pack's own retrospective proposes keep,
   assign or drop for the rows its cycle touched and lists every other row as "not touched", which
   keeps it. A ruling that leaves an owed item adds its row in the commit that records the ruling in
   its plan, and the ruling cites the row. An item in the closed section found open again returns to
   the open section in the commit that records the finding, on `main` when the finding is a plan's
   ruling or note, its source extended with the element and section that reopened it; the element
   that settles it closes it again. A row asked by the approver outside any element has the source
   "asked by the approver on <date>" with what it concerns; the plan active on `main`, or the next
   plan if none is active, cites it in an Execution Note. In force since 2026-11-02 (dl-036 R1 …
   R4).
5. **Lines of at most 100 characters.** A line a change adds to a Markdown file of this
   repository, or to a TypeScript file (`.ts`) under `src/` or `tests/`, is at most 100
   characters, counted as Unicode characters (code points), not bytes, without its line ending.
   Exempt, in a Markdown file only: a frontmatter line; a table row (its first non-blank
   character, after any block quote markers, is `|`); a link reference line; a fence line and
   the code between two fences (an indented code block is not exempt); the lines from a
   `generated:begin` marker to its `generated:end`, both included, and from WingFoil's
   `wingfoil:generated:begin` marker to its `wingfoil:generated:end` (task-115 D1). No line of
   a `.ts` file is exempt: one that cannot be split goes to the approver, whose ruling says how
   the check admits it. Out of its scope: `tests/fixtures/`, `CATALOG.md` and
   the `built-in/` folders of `.wingfoil/`, which the packs' composition writes (task-115 D1).
   Only the lines a change adds are read: the long lines already on `main` stay as they are. The
   check is `npm run check:texts` (task-102): before every commit, beside the privacy check (rule
   2), on the staged diff, and the commit waits for its exit 0; the CI runs it on every branch
   against its merge base with `main` and, on `main`, on the pushed range. In force since 2026-11-22
   (dl-046 P1, P2); the composition's files exempt since 2026-12-02 (task-115 D1, ruled by the
   approver). The rule covers the `.ts` files since 2026-12-23 (task-132, plan-117 ruling C; written
   here by dl-065). The check runs before every commit by the hooks in `.githooks/` (a merge git
   completes by itself runs `pre-merge-commit`, not `pre-commit`: its message is still checked by
   `commit-msg`, its lines read by `main`'s CI), installed once per clone by `npm run
   hooks:install`: every role that commits here installs them in every clone it commits from, the
   approver's included, where they run on every `memory add`, `submit`, `approve`, `reject` and
   `workflow finalize` (that clone needs `npm ci`, Node.js through fnm and `npm run build` when a
   hook asks for it, otherwise the command fails and WingFoil undoes its write); no commit skips
   them (`--no-verify`) except by the approver's ruling recorded in the plan; a worktree on a commit
   from before the hooks runs none, and its commits are checked by hand. A plan's or a task's Steps
   cite rules 2 and 5 rather than restating their commands. In force since 2026-12-09 (dl-061 R1,
   R3, R4).
6. **A claim found false.** A claim of an Execution Note found false is corrected by a new dated
   note that names the claim and its correction; the earlier note stays as written. In force since
   2026-11-23 (dl-047 P1).
7. **This repository's determinism.** The same packs, versions and parameters produce
   byte-identical files. Pack content and the tooling prefer declared configuration (`pack.yaml`
   parameters with their defaults) over inference, and the WingFoil CLI the validation runs is
   pinned to an exact version in `package.json`. The general rules are the composed `determinism`
   directive's. In force since 2026-12-02 (task-115: the custom `determinism`'s own rules, kept
   at its removal for the pack's, dl-055 Q6).
8. **This repository's chain.** The chain decision → pack charter → task → pack-release is kept
   across every change: a task names its `pack`, or is a tooling task, and in its Context the
   element it comes from (the pack charter, spec-001, a decision-log, a bug); a pack-release lists
   the tasks and bugs it ships; an erratum of an approved tech-spec found during a wave is recorded
   in the tech-spec's Execution Notes with the element that found it, and listed at the wave's
   close (dl-020). The general rules are the composed `traceability` directive's. In force since
   2026-12-02 (task-115: the custom `traceability`'s own rules, kept at its removal for the pack's,
   dl-055 Q6).
9. **A check's evidence.** The evidence of a check that a review or a gate relies on (each command,
   its exit, the counts, run ids, digests and the decisive output lines, or the report when the
   check writes one) is written into the element's Execution Notes, the section its type gives it (a
   pack-release's Validation, dl-054), or a file committed beside it, before the review, its local
   and scratch paths made relative or redacted (rule 2); a scratch folder holds nothing a review
   needs. In force since 2026-12-09 (dl-061 R5).
10. **The agents' permissions.** `.claude/settings.json`, committed, holds the permissions of the
    agents that work here: the software group's base as the approver gives it, plus this
    repository's extras; `.mcp.json`, committed, the MCP servers it enables;
    `.claude/settings.local.json`, never committed, only this machine's paths (an `env` `PATH`), no
    `permissions` key. Each changes only through `governance-evolution`. An agent never writes,
    edits, stages or commits these files, even at the approver's request: it drafts them in the
    decision-log, the approver writes and commits them, and the agent reads them against it. An
    agent's session starts at the root of its checkout (the repository's, or its worktree's):
    started in a subfolder, it does not read `.claude/settings.json`, so none of its rules apply,
    the denies on `.claude/` and `.mcp.json` included. The deny rules of these files cover the
    agent's edit tools in a session started at the root and a `git add` whose first argument names
    them; any other staging (an option or `--` before them, `-A`, `.`, `-u`,
    `-f`, `git commit -a` or with paths), a write through the shell, a session started in a
    subfolder, and a worktree's copies of these files are not covered and are kept by this rule. An
    agent does not answer "don't ask again" to a permission prompt (it writes an allow rule into the
    local settings); a rule one leaves is removed, or moved through `governance-evolution`, and each
    retrospective reads that the local file holds no `permissions` key. An agent's worktrees go
    under a scratch folder, never under `.claude/`. An agent never asks to push `main`, a bare `git
    push` from `main` included. In force since 2026-12-19, its files from the approver's commit of
    them (dl-063 R3 … R6); the session at the root since 2026-12-21 (dl-063 R8, the approver's
    ruling on the file denies' check).
