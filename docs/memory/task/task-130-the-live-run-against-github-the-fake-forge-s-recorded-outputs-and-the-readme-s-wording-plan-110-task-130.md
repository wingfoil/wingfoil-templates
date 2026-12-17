---
id: task-130-the-live-run-against-github-the-fake-forge-s-recorded-outputs-and-the-readme-s-wording-plan-110-task-130
type: task
title: "The live run against GitHub, the fake forge's recorded outputs and the README's wording (plan-110 task-130)"
status: approved
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: "pack-governance-pull-request-merge"
depends_on: []
tags: ["packs","governance","forge"]
---

## Context

plan-110 (`pack-cycle › first-release` of `pack-governance-pull-request-merge`), point 3 and its
ruling of 2026-12-16: the pack task of the first release, before the fold-back (point 4), the
rehearsal and `prepare`. It holds the charter's Live run [E] ("a manual run against a public
sandbox GitHub repository, recorded at the first release … never in CI") and closes two rows of
`docs/owed-items.md`: the fake forge checked against GitHub, and the README's claims on the push's
forge path.

What exists (`main` at `065d7246`):
- **The pack** (task-125), published nowhere yet: `pull-request-loop` and its sub
  `pull-request-integration` (`open`, `gate`, `merge`), the bindings running `gh pr create` and
  `gh pr merge {pr} --merge`, the CI file and the gate's script, whose push check asks the forge,
  for each first-parent commit that is not a merge, `gh api
  repos/{owner}/{repo}/commits/<sha>/pulls --jq '.[].number'`.
- **The offline evidence** (task-127, task-128): the fake forge (`tests/support/fake-forge/`), its
  contract test `tests/fake-forge.test.ts` against `tests/fixtures/fake-forge/` (three outputs
  recorded read only from a public repository; `written/outputs.json`, the outputs of `gh pr
  create` and `gh pr merge --merge`, written by hand from `gh`'s documentation); the end-to-end
  script `tests/pull-request-merge-e2e.test.ts`; `merge` of an already merged pull request read
  statically from `gh` 2.45 (a warning, exit 0, nothing written; the approver's dl-019 ruling of
  2026-12-14 on task-127).
- **The README's two claims** ("When to use it" and install step 6): the push's forge path is "a
  path the pack's checks do not yet cover".
- **The sandbox** (plan-110 step 2, the approver's, 2026-12-17):
  `https://github.com/wingfoil/pull-request-merge-sandbox`, public, empty, merge commits only
  (squash and rebase off); the agent's machine account `wingfoil-dev`, a member of the `wingfoil`
  organization and admin of the sandbox, its fine-grained token limited to the sandbox, kept by the
  approver in a file of mode 600 that the agent's commands read into `GH_TOKEN` and never print.
  Read only on 2026-12-17: `gh api user --jq .login` with the token gives `wingfoil-dev`; the
  repository reports `admin` and `push` true, its size 0; the token reads neither the merge
  settings nor the secrets (no Administration permission). The branch protection and CODEOWNERS
  (README step 6) are set by the approver after the first gate run, which needs the install push:
  a departure from plan-110 step 2 ("created and protected"), recorded in plan-110's Execution
  Notes of 2026-12-17 and, at the Design, in this task's.

## Acceptance

1. **The identities** (plan-110 point 5 (i), `engine-practice` rule 7). The agent works in a clone
   of the sandbox of its own, its remote HTTPS, its credential helper `gh auth git-credential`, its
   local `user.name` "Petrel Agent" and `user.email` `agent@petrel-atlas.example`. Before every
   write on GitHub: `git remote -v`, `gh auth status` and `gh api user --jq .login` give the
   machine account through the token; before every push, `git log --format='%an <%ae> / %cn
   <%ce>' origin/<branch>..` shows only the agent's fictional identity. Any other account or
   identity stops the run. Every write on GitHub stays in the sandbox. The approver runs each
   `memory approve`, `memory reject` and any approval-phase finalize (none in `base-only`'s
   workflows) in a clone of the approver's own, under the local identity "Petrel Lead"
   `lead@petrel-atlas.example`, from the commands the agent hands over, and pushes them. No
   `GIT_AUTHOR_*` or `GIT_COMMITTER_*` is set in either shell (they outrank the local
   configuration). `wingfoil memory audit` in the sandbox lists those reserved-domain addresses as
   unattributed: expected, not a finding of the run.
2. **The install** (plan-110 point 5): the `base-only` example
   (`tests/fixtures/examples/pull-request-merge/base-only/`) installed in the sandbox by the
   README's steps 2 … 5 as written, on WingFoil 0.3.2 (the CI file's `WINGFOIL_VERSION`), its
   `dna.yaml` naming "Petrel Lead" as the approver; pushed directly to the sandbox's `main` before
   any protection. The sandbox being empty and step 3 assuming a WingFoil project, the Design fixes
   the starting tree (*recommended:* `wingfoil init` on 0.3.2 with a template and the removal list
   `tests/fixtures/runs/adoption-pull-request-merge.yaml` uses, then steps 2 … 5); the choice and
   its commands are recorded as evidence of step 3. The gate's result on the install push is
   recorded (expected: each install commit asked of the forge, none from a pull request, the check
   passing); a failure of the gate on the install's own commits is a finding on the install steps
   and goes to the approver (dl-019), a run that does not start an environment fact for the
   approver. Then the approver sets step 6's protection and CODEOWNERS, the gate's check required;
   the agent reads it back where the token allows and records what it could not read.
3. **The run** (the charter's Live run [E]): two tasks through `pull-request-loop`, started once on
   `main`, one of them rejected from `in-review` and resubmitted on the way. The Design fixes where
   each item record and approval is committed and pushed, as task-128's did: the item's records on
   its branch until the merge, the approver pushing only item branches, any approver push to the
   protected `main` one the protection allows. For each task:
   - `open` creates its pull request through the bindings' `forge.open_pr` command;
   - the gate's check fails before the approver's `in-review → approved` and before the gate's
     finalize, and passes after both;
   - `merge` makes a merge commit through `forge.merge_pr`'s command; the push of that merge commit
     to `main` runs the push check through the forge's API and passes;
   - the records after the merge (`merge`'s finalize, the task's `done`), pushed directly to `main`
     by the machine account, pass the same check; the first such push after the protection is
     accepted by it (the bypass; a refusal goes to the approver);
   - on the rejected task, the check fails after the reject and passes once it is approved again
     and its gate recorded.
   Once, on one task's pull request, a squash (`gh pr merge --squash`) is refused by the sandbox:
   tried after the approver has confirmed the merge settings (squash and rebase off), the pull
   request's check passing, before its `merge`, its stderr recorded showing the method as the
   cause. The gate's own call (`gh api repos/{owner}/{repo}/commits/<sha>/pulls --jq
   '.[].number'`) is run once read only, outside CI, on a commit a merged pull request brought,
   giving that pull request's number. `gh pr merge --merge` of an already merged pull request is
   run once; optionally, once the approver has read the protection back, `gh pr merge --merge`
   while the required check fails, expected refused (a merge that goes through stops the run and
   goes to the approver). Each step's command, exit code, the check's run id and conclusion, the
   commit it ran on and, for each failing check, the gate's stderr lines are
   recorded in the Execution Notes.
4. **The recorded outputs** (plan-108 point 6): the standard output and exit code of `gh pr
   create`, `gh pr merge --merge`, the same on an already merged pull request (and its standard
   error), `gh api repos/{owner}/{repo}/commits/<sha>/pulls` without `--jq`, run read only by the
   agent on a directly pushed record (`[]`) and on a commit a pull request brought, and criterion
   3's `--jq` output, kept outside a terminal as the bindings and the gate's script run them, with
   the `gh` version; every identity field replaced as the fixtures' README describes (logins,
   names, ids, URLs on `.example`, SHAs, dates, titles, bodies, counts). The sandbox is the
   project's own and may be named in the Execution Notes; the kept files name it nowhere, as the
   earlier recordings name their repository nowhere.
5. **The fake forge against them:** `written/outputs.json` replaced by the recorded outputs under
   `tests/fixtures/fake-forge/recorded/`, the fixtures' README's "Written by hand" section removed
   and its "Recorded" table extended with the date and the source (the live run); the contract test
   reads the recorded files. Where a recorded output differs from what the fake prints (the URL
   line, a merge's output, the already merged case), the fake changes to match it. Who writes what
   (dl-058): the recorded files' names fixed in the Design before the tester's red commit (dl-058
   Q5); the tester changes `tests/fake-forge.test.ts` and any other test, committed red where it
   can be; the developer the fixtures, their README and the fake; a case that passes on its first
   run is recorded as such with its command and count (dl-018).
6. **The README's wording** (the charter's Support claims [A]): "When to use it" and install step 6
   reworded on the push's forge path as plan-110 point 3 proposes ("a path the pack's checks cover
   offline, against a fake forge, and that the first release's live run covered once against
   GitHub"), or as the live run's result asks, either wording stating what GitHub answered on the
   push path (no
   pull request for a direct push, the number for a commit a pull request brought) and no more, the
   reviewer checking it against criterion 3's record; the wording ruled by the approver at this
   task's `in-review → approved`. `CHANGELOG.md`'s 1.0.0 entry unchanged, unless the run changes
   the pack.
7. **A finding the pack does not hold** (a workflow, the directive, the gate's script, the CI file
   or the README's install steps) stops the task and goes to the approver when found (dl-019): a fix
   under `packs/` inside this task, the part of the run it touches run again on the fixed pack, or a
   bug of its own. A finding on WingFoil gets a feedback item of its own (plan-110 point 13).
8. **The checks:** each red run's command and failing count recorded (dl-018); `npm test` passes
   on Node.js 22.21.0 (CI runs it on 22.12.0 too); `npm run lint`, `npm run check:packs`, `npm run
   check:texts -- --base origin/main` and `npm run check:pins` exit 0; the counts that move stated
   in the Execution Notes, measured.
9. **What does not change:** no file under `src/`, `.wingfoil/`, `schema/`, `.github/` or
   `presets/`, nor `package.json`, `package-lock.json` or `catalog.yaml`; under `packs/`, only the
   README's two sentences, unless criterion 7's ruling adds a fix. On the branch, files under
   `tests/`, the pack's README, any pack file criterion 7's ruling adds, and this task's file only;
   plan-110's notes and the two `docs/owed-items.md` rows closed on `main` after the merge.
10. **Checks** (`kanban-delivery` › `review`, dl-039): the build review and its amendments, the
    reviewer reading the README's support claims against the live run's record; then, once, on the
    frozen commit, the branch CI `success`, its run id and every job's duration recorded, measured
    against plan-107 ruling C (each job under 22 minutes, the shards' step times within 20%; a miss
    to the approver); dl-039's local list on Node.js 22.21.0 from a clean working tree after `npm
    ci` and `npm run build`: `npm run validate:publication`, the golden tree in publication mode and
    `npm run -s wingfoil -- workflow list`, each exit 0. No clean clone (`src/matrix.ts`
    unchanged).
11. **Delivery:** the work on `task/task-130-<slug>` from `main`, in a worktree of its own; the live
    run in a sandbox clone outside the repository; the pre-commit hook passing on every commit
    (dl-061), never bypassed; the privacy check of the branch's diff and of the kept outputs
    recorded (`repository-practice` rule 2), only `.example` and `.invalid` addresses; merged into
    `main` with `--no-ff` on the approver's OK; `main` pushed by the approver, its CI read in
    plan-110's notes; then `approved → done`. The sandbox is archived by the approver after
    plan-110's `publish`, not by this task, so a part of the run can be run again after a fix (a
    reading of plan-110 point 5's "after the run", recorded in the plan's notes).

## Design

On `task/task-130-live-run` from `main` at `c76a8ca9`, in a worktree of its own; the live run in a
clone of the sandbox outside the repository, WingFoil 0.3.2 and `gh` 2.45.0 on this machine.

**The starting tree** (criterion 2, probed offline on 2026-12-17 in a scratch repository, nothing
pushed): `wingfoil init --template Kanban` on 0.3.2 in an empty clone (its own commit, "chore
(wingfoil): initialize .wingfoil/ with the Kanban template"); then the README's steps as written:
- step 2: `npm run compose -- --tree . --out <dir> --param project_name="Petrel Atlas" --param
  approver_name="Petrel Lead" --param approver_email=lead@petrel-atlas.example --param
  agent_name="Petrel Agent" base@^2 governance/pull-request-merge@^1`, from this branch's tree,
  `integration_branch` at its default `main`;
- step 3: the composed `.wingfoil/` copied over `init`'s; `init`'s scaffolded
  `.wingfoil/workflows/custom/<id>.yaml` and `.wingfoil/directives/custom/<id>.md` removed (the
  adoption run's list: `decision-log-ingest`, `sw-life-cycle`, `adr-ingest`, `bug-ingest`,
  `kanban-delivery`; `traceability`, `doc-versioning`, `security-secrets`, `determinism`), the
  composition's built-in ones kept, no own entry to re-add;
  `AGENTS.md` written from the generated region;
- step 4: the three extras copied whole to their targets; step 5: nothing to set (`main` and
  0.3.2 are the CI file's values).
The probe: `workflow list --format json` with no diagnostic, its workflows `decision-log-ingest`,
`governance-evolution`, `pull-request-loop` and `retrospective-periodic`; `workflow next` "no open
workflows"; `dna.yaml`'s members the approver `lead@petrel-atlas.example`. Kanban rather than
Scrum: the template is replaced but for `.wingfoil/agents/`, and the adoption run passes on both.
The two commits pushed by the machine account to the empty sandbox create `main`; the gate's push
check runs on them (`GATE_BEFORE` zero, `origin/main` fetched by the checkout).

**Before the run, the approver confirms** (each recorded with its date; a refusal an environment
fact for the approver, not a finding of the pack):
- the token's permissions on the sandbox: Contents, Pull requests and Workflows read and write,
  Actions and Metadata read (a push of `.github/workflows/` needs Workflows; the failing runs' logs
  need Actions);
- the machine account's commit email private (its `noreply` address) and its profile name naming
  no person (or empty), since GitHub authors the forge's merge commits as that account;
- the protection to set at step 2, classic on `main`: a pull request required with 0 required
  approvals and a code owner's review (it bites only on the owned paths); the status check `gate`
  required, branches not required up to date; merge commits only (squash and rebase off); admins
  not enforced;
- the `CODEOWNERS` handle (`scripts/pull-request-gate.mjs` and `.github/workflows/`), an org team
  or the approver's account.

**The checks around every write** (criterion 1): before each GitHub write, `git remote -v`, `gh
auth status` and `gh api user --jq .login`; before each push, `git log --format='%an <%ae> / %cn
<%ce>' origin/<branch>..` (on the first push, the whole history). After each push, the run read:
`gh run list --commit <sha> --event <push|pull_request> --json
databaseId,conclusion,headSha,event`, `gh run watch <id>` and, on a failure, `gh run view <id>
--log-failed`, its `pull-request-gate: ` lines kept. After each of the approver's pushes the agent
runs `git pull --ff-only` on that branch; before `merge`'s finalize, `git switch main && git merge
--ff-only origin/main`. The approver's pushes are made with the approver's own GitHub account,
which shows as the actor of their Actions runs (plan-110 point 5: "the approvals' pusher").

**The order of the run** (criteria 2 and 3), the tasks one after the other, so that `memory add`'s
ids do not collide (as `tests/pull-request-merge-e2e.test.ts` takes its items):
1. The clone of the empty sandbox, `git symbolic-ref HEAD refs/heads/main`, the starting tree
   above; the install push (two commits) creates `main`; its gate run read.
2. The `.github/CODEOWNERS` commit, the third direct push before the protection, made by the
   agent from the handle the approver gave (or in the approver's clone under "Petrel Lead"),
   pushed directly before the protection, its run read as
   the install's. Then the approver sets the protection as confirmed; the agent reads what the
   token allows: `gh api repos/<sandbox>/branches/main` (`protected`, its required checks) and
   `.../branches/main/protection` (a 403 recorded as such).
3. `pull-request-loop` started on `main` (`workflow next` read first) and pushed directly: the first
   push after the protection, the bypass's proof, its `remote:` lines and its gate run recorded.
4. Task A on a branch `task/<short>` forked from `origin/main`: the agent's `memory add`, body and
   `submit` to `pending`, pushed; the approver's `pending → backlog` in the approver's clone on that
   branch, pushed; the agent's `submit` to `in-progress`, a one-file change (`notes/<short>.md`),
   `submit` to `in-review`, pushed; `workflow next` read. `open`: `gh pr create` as the bindings
   give it (`--base main --head task/<short> --title "<id>: <title>" --body-file
   .github/pull_request_template.md`), its `opened` run read; `workflow finalize` of `open` on the
   branch, pushed: the check fails (not approved). The approver's `in-review → approved`, pushed:
   the check fails (no finalize of `gate`). The agent checks the approve and finalizes `gate`,
   pushed: the check passes.
5. On task A's pull request, its check passing, `gh pr view <n> --json mergeStateStatus,mergeable`
   (expected `CLEAN`, anything else stops and goes to the approver), then `gh pr merge <n>
   --squash` once: the refusal's stderr recorded.
6. Task A's `merge`: `mergeStateStatus` read again, `gh pr merge <n> --merge`; `git fetch`; the
   push run on `main` read; the merge commit's `%an <%ae> / %cn <%ce>` recorded, anything but the
   machine account's `noreply` address and GitHub's committer stopping the run (a check after the
   fact, which cannot undo the merge: the prevention is the approver's confirmation); on `main`,
   `workflow finalize` of `merge` and the task's `submit` to `done`, pushed directly, that push's
   run read. Then `gh pr merge <n> --merge` once more on that pull request (already merged).
7. Task B forked from `origin/main` at A's records: as step 4 up to `open`'s failing check; the
   approver's `memory reject` to `in-progress`, pushed: the check fails; the agent's `submit` to
   `in-review`, pushed; then the approve, `gate` and the passing check as task A's; its `merge` as
   step 6 (no squash, no second merge).
8. The read-only API calls (`gh api repos/<sandbox>/commits/<sha>/pulls`, with and without the
   gate's `--jq`): on task A's `notes/` commit (its pull request's number) and on its `done` record
   (`[]`). `memory audit` run once: the `.example` addresses, the machine account's `noreply`
   address and GitHub's committer listed as unattributed, expected. The loop's instance left open,
   as the README's step 8 says.
The optional merge while a check fails (criterion 3) is not run: with admins not enforced the
machine account could merge a failing pull request irreversibly; gh's own refusal would show its
check of `mergeStateStatus`, not GitHub's.

**The recorded files** (criteria 4 and 5, dl-058 Q5), each command run with its standard output
and error redirected to files (no terminal) and its exit code kept, under
`tests/fixtures/fake-forge/recorded/`:
- `live-outputs.json`: one key per command, as `written/outputs.json`'s, each `{ "stdout",
  "stderr", "exit" }`: `pr create`, `pr merge --merge`, `pr merge --merge (merged)`, `pr merge
  --squash`, `api pulls --jq (pull request)` and `api pulls --jq (direct)`;
- `live-commit-pulls.json` (step 8, task A's commit), checked by the same shape rule as
  `commit-pulls.json` (`PULL_ELEMENTS`), and `live-commit-pulls-direct.json` (`[]`).
`written/outputs.json` is removed; `tests/fake-forge.test.ts` reads `live-outputs.json` in its
place, and the tester adds the cases the new keys allow (the already merged warning and the
squash's refusal against the fake's). The fixtures' README: "Written by hand" removed; the
"Recorded" section gains the live run's files, `gh` 2.45.0, the date and the source (the live run
against a sandbox of the project's own, named in no file). The earlier `recorded/` files stay.

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-17: body review of `ef1caa32` by an independent subagent (dl-017): approve with
  amendments; no blocker, 3 major, 8 minor, 5 nit, all applied in `78525a48`. The majors: the
  sandbox's starting tree fixed by the Design (criterion 2); the squash tried only once the approver
  has confirmed the merge settings, on a pull request whose check passes, before its `merge`; the
  README's wording bound to what GitHub answered, with the gate's call run read only on a commit a
  pull request brought. The minors and nits: the gate's stderr lines recorded; the bypass proven by
  the first records push after the protection; where records and approvals are pushed; no
  `GIT_AUTHOR_*` or `GIT_COMMITTER_*` in either shell; dl-058 Q5's order; the branch's file list
  with criterion 7's fix; the archive's timing (a reading of plan-110 point 5, its note of
  2026-12-17 at `82ef0c45`); the departure from plan-110 step 2 recorded there; the parenthesis on
  a merge commit dropped; "none in `base-only`'s workflows"; the gate's script beside the
  bindings; the Live run quote cut marked; `memory audit`'s expected listing. They change the
  squash's, the bypass's and the wording's rules: re-review (`engine-practice` rule 6).
- 2026-12-17: re-review of `78525a48` and `82ef0c45`: approve with amendments; no blocker or
  major, 3 minor and 1 nit, all applied in the commit that records this note: the squash moved out
  of the per-task list ("Once, on one task's pull request"); criterion 4's API output kept without
  `--jq`, run read only by the agent in both cases; criterion 6's bound on either wording; a merge
  that goes through while the check fails stops the run. A fourth minor, the archive's reading
  shown with no ruling, goes to the approver with `pending → backlog`. No decision changed: no
  further re-review.
- 2026-12-17: the departure from plan-110 step 2, the approver's (plan-110's note of 2026-12-17):
  the sandbox's protection and CODEOWNERS set after the install push's gate run (the Design's
  order, step 2); the bypass proven by the loop's start (step 3).
- 2026-12-17: Design review of `c9375310` by an independent subagent (dl-017): changes needed; 1
  blocker, 5 major, 7 minor, 4 nit, all applied in the commit that records this note. The blocker:
  the two tasks run one after the other, B forked after A's records, so that `memory add`'s ids do
  not collide. The majors: the protection fixed before the run (0 required approvals, the `gate`
  check required, not strict) and `mergeStateStatus` read `CLEAN` before each merge or squash; the
  optional merge while a check fails not run, with why; the forge's merge commits authored as the
  machine account, its `noreply` email confirmed by the approver and checked on the first one; the
  `CODEOWNERS` commit's identity and timing; the token's permissions (Workflows, Actions)
  confirmed before the install push. The others: each run's capture; the syncs after the
  approver's pushes and the merge; one key per API output, `gh`'s version in the README; outputs
  kept outside a terminal; the fixtures' README's changes; the bypass's proof by the push's
  `remote:` lines; the approver's pushes attributed; the removal's paths; `HEAD` on `main` before
  `init`; the checks around every write restated; the branch read beside the protection. They
  change the Design's order and rules: re-review.
- 2026-12-17: re-review of `1f3d53f1`: approve; no blocker or major, 1 minor and 3 nits, applied
  in the commit that records this note: the approver's confirmation extended to the machine
  account's profile name, the merge commit's check stated as after the fact; the dropped option's
  reason on the token cut; `.github/CODEOWNERS` named, the third direct push. No decision changed:
  no further re-review.
- 2026-12-17: the approver's confirmations of the Design's "Before the run", in chat ("Confermo
  tutto"): the token's permissions, the machine account's `noreply` email and impersonal name, the
  protection to set at step 2; the `CODEOWNERS` handle not yet given (needed at step 2).
- 2026-12-17: red (dl-018), the tester's commit `07400172` "test(fake-forge): the live run's
  recorded outputs red (task-130)", "Role: tester", only `tests/fake-forge.test.ts`: `npm run build
  && node --test --test-reporter=spec dist/tests/fake-forge.test.js`: 36 tests, 8 fail, 28 pass;
  the 8 fail on the missing `recorded/live-outputs.json` (7) and `recorded/live-commit-pulls.json`
  (1), read lazily inside the tests. The recorded files' forms the tests fix: `pr create` one URL
  line; `pr merge --merge` stdout empty, exit 0; the already merged warning equal to the fake's
  once digits are normalised; the squash's `GraphQL: …` message equal to the fake's; the `--jq`
  lookups one number per line, and empty for a direct record.
- 2026-12-17: step 1, the install push, refused by GitHub before any write: "Permission to
  <sandbox> denied to wingfoil-dev", HTTP 403, with `gh api user --jq .login` giving
  `wingfoil-dev`, the remote HTTPS and both commits by "Petrel Agent". Not the Workflows
  permission (GitHub's message would name it): the token's Contents permission or the
  organization's pending approval of the token. An environment fact, to the approver; the two
  install commits wait in the agent's clone.
- 2026-12-17: the token, the approver's: the organization had not approved it (the first 403); once
  approved, the push was refused for the CI file ("refusing to allow a Personal Access Token to
  create or update workflow `.github/workflows/pull-request-gate.yml` without `workflow` scope");
  Workflows added, the change pending the organization's approval again (a second 403); approved
  again. Step 1: the install push (`37e7191`, `init`'s, and `805a9e40`, the adoption, both "Petrel
  Agent") created the sandbox's `main`; its run 50045497434 (`push`, job `gate`) `success`, 14 s,
  the gate's line "push: 2 first-parent commits checked", as the Design expects.
- 2026-12-17: step 2's first part: the approver's handle the organization's team `wf-devs`;
  `.github/CODEOWNERS` (the gate's script and `.github/workflows/`, `@wingfoil/wf-devs`) committed
  by "Petrel Agent" (`6ee0a529`), pushed directly before the protection; its run 50046325114
  (`push`) `success`, "push: 1 first-parent commits checked". GitHub's `codeowners/errors` reports
  both lines "Unknown owner": the team needs write access to the sandbox and to be visible; to the
  approver with the protection.
- 2026-12-17: step 2's second part: the approver gave `wf-devs` write access (`codeowners/errors`
  then 0) and set the protection; the first save in the web form did not take (`branches/main`
  `protected: false`, read with the token and anonymously; the approver's `GET .../protection` 404
  "Branch not protected"); then set by the approver with `gh api -X PUT
  .../branches/main/protection` (the `gate` check required, not strict; admins not enforced; a pull
  request required, 0 approvals, a code owner's review). Read back with the token: `protected:
  true`, the check `gate` (app 15368), `enforcement_level: non_admins`; merge commits only (squash
  and rebase off). The full protection (`.../protection`) is 403 to the token, as expected.
- 2026-12-17: step 3: `workflow next` "no open workflows"; `workflow start pull-request-loop`
  (`1675f00b`, "Petrel Agent"), pushed directly by `wingfoil-dev`: GitHub's `remote:` lines
  "Bypassed rule violations for refs/heads/main: Changes must be made through a pull request.
  Required status check "gate" is expected.", the bypass's proof; its run 50048677498 (`push`)
  `success`, "push: 2 first-parent commits checked".
- 2026-12-17: step 4, task A: `task-001-a-note-on-the-coastline-layer` on `task/coastline-note`
  from `origin/main` at `1675f00b`: added, its body, `submit` to `pending` (`4ef736d`), pushed
  (three commits, "Petrel Agent"); the approver's `pending → backlog` next.
- 2026-12-17: step 4, task A: the approver's `pending → backlog` (`fb0c522`, "Petrel Lead"), after
  a first push refused for want of HTTPS credentials in the approver's clone (fixed with a local
  `gh auth git-credential` helper; the commit was kept); the agent's `submit` to `in-progress`,
  `notes/coastline.md`, `submit` to `in-review` (`0056e3c`), pushed. `gh pr create --base main
  --head task/coastline-note --title "<id>: <title>" --body-file .github/pull_request_template.md`
  outside a terminal: stdout the pull request's URL on one line, stderr empty, exit 0 (`gh`
  2.45.0); its `pull_request` run 50051095485 `failure`, the gate's lines "the last state change
  is submit in-progress → in-review at 0056e3c, not the approve to approved", "at in-review, not
  at approved", "no commit records pull-request-integration.gate completed for task:…". `open`
  finalized (`4f14508`), pushed: run 50051234150 `failure`, the same three lines. The approver's
  `in-review → approved` (`1472c77`, "Petrel Lead"), pushed: run 50051803516 `failure`, only "no
  commit records pull-request-integration.gate completed …". The approve checked (`memory
  history`), `gate` finalized (`bbfc620`), pushed: run 50051929430 `success`.
- 2026-12-17: step 5: the merge settings read (squash and rebase off); `mergeStateStatus` `CLEAN`;
  `gh pr merge 1 --squash`: stdout empty, stderr "GraphQL: Squash merges are not allowed on this
  repository. (mergePullRequest)", exit 1; the pull request still `OPEN`. The method is the cause.
- 2026-12-17: step 6, task A's `merge`: `mergeStateStatus` `CLEAN`; `gh pr merge 1 --merge`:
  stdout and stderr empty, exit 0. The merge commit `1c5f1e7`, parents the old `main`
  (`1675f00`) and the branch's head (`bbfc620`), authored "WingFoil Agent" with the machine
  account's `noreply` address, committed by "GitHub <noreply@github.com>", its message "Merge pull
  request #1 from …" and the pull request's title; its `push` run 50052087347 `success`, "push: 1
  first-parent commits checked". On `main`: `merge` finalized and the task's `submit` to `done`,
  pushed directly ("Bypassed rule violations"): run 50052194647 `success`, "push: 2 first-parent
  commits checked". `gh pr merge 1 --merge` again: stdout empty, stderr "! Pull request #1 was
  already merged", exit 0, nothing written (`main` unchanged), as read statically from `gh` 2.45.
- 2026-12-17: step 8's API calls for task A, read only: `commits/<notes commit>/pulls` one pull
  request, number 1, `closed`; with `--jq '.[].number'` stdout "1", exit 0; on the `done` record,
  `[]`, and with `--jq` stdout empty, exit 0.
- 2026-12-17: step 7, task B: `task-002-a-note-on-the-rivers-layer` on `task/rivers-note` from
  `origin/main` at `03f230b` (A's records): added, its body, `submit` to `pending` (`8eb84a9`),
  pushed; the approver's `pending → backlog` next.
- 2026-12-17: step 7, task B: the approver's `pending → backlog` (`550330f`); `submit` to
  `in-progress`, `notes/rivers.md`, `submit` to `in-review` (`29722e3`), pushed; `gh pr create`
  (pull request 2), exit 0; its run 50052720889 `failure` with A's three lines; `open` finalized,
  pushed: run 50052837379 `failure`, the same. Before that push the account was checked and the
  `git log` identity check was skipped (one commit, the agent's own, made under "Petrel Agent" in
  its clone): a lapse of criterion 1, the check run on every later push. The approver's `memory
  reject` to `in-progress` (`e83c3fe`): run 50053557901 `failure`, "the last state change is reject
  in-review → in-progress at e83c3fe, not the approve to approved", "at in-progress, not at
  approved", and the `gate` line. The note completed as the reject asked, `submit` to `in-review`
  (`f91f627`): run 50053698749 `failure`, A's three lines. The approver's approve (`d831b31`): run
  50053919369 `failure`, only the `gate` line; `gate` finalized (`ff25d44`): run 50054047872
  `success`; `mergeStateStatus` `CLEAN`; `gh pr merge 2 --merge`, exit 0: merge commit `47c763d`,
  parents `03f230b` and `ff25d44`, "WingFoil Agent" `noreply` / GitHub; its `push` run 50054178466
  `success`; `merge` finalized and `done` pushed directly (bypassed): run 50054280507 `success`,
  "push: 2 first-parent commits checked". `workflow next`: the main complete, its plan `active`,
  left open (README step 8).
- 2026-12-17: step 8's `memory audit`: WingFoil 0.3.2 has no such command ("unknown command
  'audit'"); plan-110 point 5 named it. The sandbox's authors read with `git log` instead: "Petrel
  Agent" 27 commits, "Petrel Lead" 5, "WingFoil Agent" (the machine account's `noreply`) 2, no
  other.
- 2026-12-17: the build. The recorded outputs scrubbed outside the repository into
  `recorded/live-outputs.json`, `live-commit-pulls.json` and `live-commit-pulls-direct.json`
  (`ef7c5366`): every identity replaced as the fixtures' README says, the pull request's number 7,
  `default_branch` kept, the sandbox named in no file; `written/outputs.json` removed; the README's
  "Written by hand" replaced by "Recorded at the live run". The tester's red against them: 35 of
  36, one failure from live evidence (the repository's `description`, `homepage` and `license`
  null on the sandbox, non-null in the earlier recording): the tester's `c1c710c7` makes the shape
  rule's reference both recordings, nullable fields accepted; 36 of 36. No change to the fake: its
  squash message, its already merged warning, its create line and its lookups match the live
  outputs. The README's two sentences reworded (`61b2bb12`), the wording proposed to the approver
  at `in-review → approved`: "When to use it" names what GitHub answered (no pull request for a
  commit pushed directly, the pull request's number for a commit one brought); install step 6 says
  the path was covered once against GitHub.
- 2026-12-17: the checks (criterion 8), Node.js 22.21.0: `npm test` 2028 tests, 2028 pass (2022
  before: +6, the contract test's new cases); `npm run lint`, `check:packs`, `check:texts -- --base
  origin/main` and `check:pins` exit 0.
- 2026-12-17: build review of `76e65860` by an independent subagent (dl-017): approve with
  amendments; no blocker, 1 major, 7 minor, 3 nit. It verified the sandbox anonymously (34 commits:
  "Petrel Agent" 27, "Petrel Lead" 5, "WingFoil Agent" 2; a direct record's `pulls` `[]`) and that
  no recorded SHA is in the sandbox or this repository. Applied: the tester's `8c891e5d` (the
  squash's exit compared exactly; `pr create`'s and `pr merge --merge`'s stderr and exit against
  the recorded ones; 36 of 36); the README's wording to what the run showed (in CI the gate got no
  pull request on every direct push; the number came from the same call run by hand), the
  fixtures' README's title, a rewrap and the two non-identity fields named (`051d6b42`, the commit
  before this note's); and the notes below. The wording changes a support claim: re-review.
- 2026-12-17: two readings of criterion 1 and one of criterion 11, put to the approver at
  `in-review → approved` (dl-019), the ruling recorded then: (a) the one push whose `git log`
  identity check was skipped (the commit `11e6b2b`, the agent's, under "Petrel Agent", as the
  review read from the sandbox) taken
  as met by the commit's identity; (b) `wingfoil memory audit`, absent from WingFoil 0.3.2, replaced
  by the sandbox's authors read with `git log` (plan-110 point 5 named it; its note on `main`
  after the merge). (c) Criterion 11's addresses: besides `.example` and `.invalid`, the notes
  name GitHub's own committer `noreply@github.com` and the machine account's `noreply` address,
  service addresses, no person's, recorded as such.
- 2026-12-17: the merge settings (criterion 3), read by the agent with the token before the squash:
  `gh api repos/<sandbox> --jq` gave `allow_squash_merge` and `allow_rebase_merge` false,
  `allow_merge_commit` true (the token, once its permissions were widened, reads them; the
  Context's "reads neither the merge settings" held on the first read), as the approver confirmed.
- 2026-12-17: the privacy check (criterion 11) of the branch's diff and of the kept outputs: `git
  grep` over `tests` and `packs` and over the diff's added lines for the sandbox's and the machine
  account's names, the team, the approver's login and address, local paths and the machine
  account's numeric id: no hit in a kept file; the sandbox, `wingfoil-dev` and `wf-devs` named only
  in this task's notes (criterion 4). The order of the build: the recorded files were in the
  working tree, uncommitted, at the tester's run of 35 of 36, and committed after `c1c710c7`.
- 2026-12-17: re-review of `76e65860..400b5930`: approve; no blocker, major or minor, two nits
  applied in the commit that records this note (a semicolon in "When to use it"; the readings'
  count). The tests 36 of 36. No decision changed: no further re-review. The build frozen at this
  note's commit.
- 2026-12-17: the checks on the frozen commit `ae2b898f` (criterion 10). The branch CI, run
  50062720883, `success`: attempt 1 `validate (22.12.0, 2)` 12 min 50 s, `validate (22.21.0, 2)` 17
  min 29 s, `validate (22.21.0, 1)` 9 min 24 s, `validate (22.12.0, 1)` 11 min 35 s; each job under
  22 minutes; the shards' step times summed over both versions, shard 1 1223 s and shard 2 1783 s,
  31.4% of the larger, past plan-107 ruling C's 20%. One re-run (attempt 2, `success`): 12 min 5 s,
  17 min 6 s, 13 min 0 s, 9 min 49 s; shard 1 1280 s, shard 2 1770 s, 27.7%: a persisting miss, to
  the approver at `in-review → approved`; the rebalance is already `docs/owed-items.md`'s Open row
  (trigger the next `tooling-change` plan), and this task changes no shard's content but the
  contract test's six cases. dl-039's local list on Node.js v22.21.0 from the clean worktree after
  `npm ci` and `npm run build` (clean after them): `npm run validate:publication` 42 runs, 0
  failed, `tolerance applied: none`; the golden tree in publication mode (`npm run
  validate:publication -- --tree tests/fixtures/compose/tree --param project_name=Golden`) 26
  runs, 0 failed; `npm run -s wingfoil -- workflow list` exit 0. The pre-commit hook passed every
  commit (its refusals for lines over 100 characters fixed before each commit, never bypassed).
- 2026-12-17: the approver's `in-review → approved` (`310d82e4`), with the rulings asked: readings
  (a), (b) and (c) accepted as proposed (dl-019); the README's wording of "When to use it" and
  install step 6 ruled as built (the charter's Support claims [A], criterion 6); the shards'
  persisting miss left to `docs/owed-items.md`'s Open rebalance row. Next: the merge into `main`
  with `--no-ff` on the approver's OK.
