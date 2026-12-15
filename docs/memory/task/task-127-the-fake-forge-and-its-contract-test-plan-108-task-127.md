---
id: task-127-the-fake-forge-and-its-contract-test-plan-108-task-127
type: task
title: "The fake forge and its contract test (plan-108 task-127)"
status: approved
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: "pack-governance-pull-request-merge"
depends_on: ["task-125-the-governance-pull-request-merge-pack-its-extras-examples-and-presets-plan-108-task-125"]
tags: ["packs","governance","forge"]
---

## Context

plan-108 (`pack-cycle › author` of `pack-governance-pull-request-merge`), points 1, 6 and 9 and
their rulings of 2026-12-12: the charter's task (2), the fake forge and its contract test, once
task-125 is `done` (it is, merged at `930dbb50`). A developer change under `tests/` inside a pack
task, as task-097's and task-105's; no pack file changes.

What exists (`main` at `9196ef50`):
- **The pack** binds two tokens to GitHub's CLI (`fragments/bindings.yaml`, spec-004 §6.1):
  `forge.open_pr` runs `gh pr create --base {to} --head {from} --title {title} --body-file
  .github/pull_request_template.md`, `forge.merge_pr` runs `gh pr merge {pr} --merge`.
- **The gate script** (`extras/scripts/pull-request-gate.mjs`), on a push, asks for each
  first-parent commit that is not a merge `gh api repos/{owner}/{repo}/commits/<sha>/pulls --jq
  '.[].number'`, and fails when a number comes back (a squash or a rebase); its tests run with no
  forge, that path left to task-128 with this task's fake forge.
- **The charter's criterion** "Fake forge [V]": the fake covers the subset of `gh pr
  create|view|merge` the pack uses, stores each object as a JSON file, and a contract test checks
  it against recorded outputs of `gh` (dl-049 D6); comments and reviews are the conversation
  pack's, which comes after (D8). dl-049 D4: a merge's committer is not a team member, as
  GitHub's is; on GitHub its author is the account that merged.
- **Ruling 6, option (c):** the read-only calls (`gh pr view --json`, a commit's pull requests)
  recorded now from an existing public repository, read only, with every identity field
  fictional and the file marked as such, the shape kept as `gh` returns it; the outputs of
  `create` and `merge` written by hand from `gh`'s documentation, marked as such, and replaced by
  outputs recorded at `first-release`'s live run, an owed row that plan-108's close writes. The
  approver authorized that read in the ruling.
- `tests/support/stub-wingfoil.ts` is the repository's pattern for a stand-in CLI: a Node.js
  script written to a temporary directory by a test helper.

task-128 builds on this task: its end-to-end script drives the pack's steps and the gate through
the fake forge, on each variant.

## Acceptance

1. **The fake forge**, under `tests/support/fake-forge/`: its logic in `gh.mjs` (Node.js, ES
   modules, no dependency, `node:process` and `node:console` imported as the gate script does,
   linted as the repository's JavaScript is; no type stripping and no API newer than Node.js
   22.12.0, since CI runs the tests on 22.12.0 and 22.21.0), and a helper that writes a `gh` shim
   running `node <path>/gh.mjs "$@"` into a temporary directory, as `stub-wingfoil.ts` does, found
   from the repository's root (`tests/support/paths.ts`) so that it runs from `dist/` too. The
   helper puts the shim first on a test's `PATH` with the fake's state directory, `GH_REPO` (a
   fictional `<owner>/<repo>`) and the repository the fake acts on: the project's `origin`, a bare
   repository allowed. The fake writes only in that repository, as GitHub writes only on the remote:
   a test fetches after a merge. Its git calls drop the caller's `GIT_*` variables, as
   `stub-wingfoil.ts`'s do (task-045).
   - **The store:** one JSON file per pull request in the state directory, numbered from 1; its
     fields fixed by a typed writer and reader the helper exports: the number, title, body, state,
     base and head branch, the URL (`https://github.example/<owner>/<repo>/pull/<n>`), the merge
     commit (none until merged) and the commits the pull request brought, taken at `create`, updated
     whenever the fake reads the head while the pull request is open, and fixed at its merge. A test
     may write one through the writer: task-128 writes a pull request whose merge commit has one
     parent, to stand for a squash; a rebase rests on the fake's refusal (plan-108 point 7).
   - **`gh pr create`** with the bindings' arguments (`--base`, `--head`, `--title`,
     `--body-file`): stores an open pull request; refuses an unknown branch, a head with no commit
     beyond its base and a second open pull request for one head; prints the pull request's URL on
     stdout, as `gh` does outside a terminal.
   - **`gh pr view <number> --json <fields>`**, the fields `number`, `title`, `body`, `state`
     (`OPEN`, `MERGED` or `CLOSED`), `url`, `baseRefName`, `headRefName`, `headRefOid`,
     `mergeCommit` (`{ "oid": … }` or `null`), `mergedAt` and `isDraft` (always `false`), those
     task-128's script may read: an object with exactly the fields asked, as `gh` prints it; a
     field it does not serve refused with a non-zero exit. A head follows its branch, as on
     GitHub: `headRefOid` is the head branch's tip in the repository at the call.
   - **`gh pr merge <number> --merge`**: writes in the repository a merge commit of the head
     branch's current tip into the base (`git merge-tree --write-tree`, then `git commit-tree` with
     the base as first parent and the head as second, then `git update-ref`, all in git 2.43), its
     message as GitHub writes one ("Merge pull request #<n> from <owner>/<head>", a blank line, the
     title), its author the caller's identity, standing for the account `gh` is signed in with (set
     by the helper through a variable of the fake's own, not a `GIT_*` one; with none set the fake
     exits non-zero naming the missing identity) and its committer a fixed identity standing for
     GitHub, no team member's (dl-049 D4), on a `.example` address, both dates fixed so the fixtures
     reproduce; moves the base branch to it and records the pull request merged with that commit.
     Like `gh` outside a terminal, it prints nothing on stdout, and with no method flag it fails as
     `gh` does. `--squash` and `--rebase` are refused as GitHub refuses a method the repository's
     settings disallow (the README's branch protection), with GitHub's message; a pull request that
     is not open and a merge that conflicts are refused too; each refusal with a non-zero exit and
     nothing written.
   - **`gh api repos/{owner}/{repo}/commits/<sha>/pulls`**, with `{owner}/{repo}` written as is
     or as `GH_REPO` names it, with or without `--jq '.[].number'` (the gate's call): the pull
     requests whose stored merge commit or brought commits hold the commit, as a JSON array of
     pull objects or one number per line; a path naming another repository, and another `--jq`
     expression, refused.
   - **anything else** fails with a non-zero exit and a line naming the unsupported command, so
     that no test passes on a call the fake does not model.
2. **The recorded outputs**, under `tests/fixtures/fake-forge/`:
   - `gh pr view <n> --json <criterion 1's fields>` of a merged pull request and of an open one,
     and `gh api repos/<owner>/<repo>/commits/<sha>/pulls` of a commit a merged pull request
     brought (a non-empty array), recorded with `gh` from an existing public repository, read
     only, no write on GitHub;
   - in each recording, every string that names or locates a person, an organization, the
     repository or its content replaced by a fictional value: logins, names, e-mail addresses,
     account ids, every URL (on `.example`), titles, bodies, branch and label names, descriptions,
     and every commit SHA (a fictional 40-hex value); the structure and every value's JSON type
     kept;
   - the outputs of `gh pr create` (the URL line) and `gh pr merge --merge` (nothing on stdout)
     written by hand from `gh`'s documentation;
   - a `README.md` saying, for each file, whether it is recorded or written by hand, the `gh`
     version and date of each recording, the fields replaced, and that the hand-written outputs
     are replaced by recorded ones at `first-release`'s live run. The recorded repository is named
     in no file, commit message or Execution Note, and no person is named.
3. **The contract test**, `tests/fake-forge.test.ts`, red first by the tester (dl-058 T5), after
   the recorded outputs it reads (committed with the Design):
   - **the recordings:** between them, the two `pr view` recordings hold every field of criterion 1
     non-null at least once, and the pulls recording is non-empty;
   - **shape:** the fake's `pr view --json` output has exactly the requested keys, each with the
     recording's JSON shape, compared recursively (an array by its elements' shape), a recorded
     `null` matching any type only where the other recording has the value; `state` among the
     recorded values; the URL of the form `https://<host>/<owner>/<repo>/pull/<n>`; each element
     of the fake's `commits/<sha>/pulls` output has every key of the recording's element with the
     same shape, compared the same way; `pr create`'s and `pr merge`'s outputs match the
     hand-written ones, the number and the URL's names aside;
   - **behaviour:** on a fixture repository built by the test, a pull request created, viewed and
     merged: the merge commit's parents, message, author, committer and dates as criterion 1 says,
     the base moved, the stored state merged; a commit pushed to the head after `create` shown by
     `view` and merged; `--squash` and `--rebase` refused, and `merge` with no method, each with
     nothing written; the other refusals of criterion 1 (`create` on an unknown branch, an empty
     head, a second open pull request; `merge` of a merged pull request and of a conflicting one;
     `view` of a field not served; `merge` with no identity set); `commits/<sha>/pulls` giving the
     pull request's number for its merge commit and for a commit its head brought, nothing for a
     commit no pull request holds, with `{owner}/{repo}` literal and with `GH_REPO`'s path, another
     repository's path and another `--jq` refused, `--jq '.[].number'` one number per line; a stored
     one-parent merge commit written through the writer reported by the lookup; an unsupported
     command failing.

   The red run's command and failing count recorded (dl-018); then `npm test` passes on Node.js
   22.21.0 (CI runs it on 22.12.0 too), and `npm run lint`, `npm run check:texts -- --base
   origin/main` and `npm run check:pins` exit 0.
4. **What does not change:** no file under `packs/`, `src/`, `.wingfoil/`, `schema/`, `.github/`
   or `presets/`, nor `eslint.config.mjs`; no `check:runs` scenario; the gate script and its tests
   unchanged (its non-merge commit's forge call is task-128's). A count a tooling test takes on
   this repository that moves is stated in the Execution Notes with the test it changes,
   measured.
5. **Checks** (`kanban-delivery` › `review`, dl-039): the build review and its amendments; then,
   once, on the frozen commit, the branch CI `success`, its run id and every job's duration
   recorded, measured against plan-107 ruling C (22 minutes per job, the shards' step times within
   20%; a miss to the approver); dl-039's local list on Node.js 22.21.0 from a clean working tree
   after `npm ci` and `npm run build`: `npm run validate:publication`, the golden tree in
   publication mode and `npm run -s wingfoil -- workflow list`, each exit 0. No clean clone
   (`src/matrix.ts` unchanged).
6. **A criterion that cannot hold as written**, or a fact of the charter, spec-004 or `gh` the
   fake cannot follow, goes to the approver when found (dl-019), and the work on it waits; a
   change under `src/` or `packs/` found needed stops the task (plan-108 point 8).
7. **Delivery:** the work on `task/task-127-<slug>` from `main`, in a worktree of its own; the
   pre-commit hook passing on every commit (dl-061), never bypassed; the privacy check of the
   branch's diff recorded (`repository-practice` rule 2), the recordings' replaced fields
   included and the recorded repository named nowhere; merged into `main` with `--no-ff` on the
   approver's OK; `main` pushed by the approver, its CI read in plan-108's notes; then `approved →
   done`.

## Design

On `task/task-127-fake-forge` from `main` at `923c1aab`, in a worktree of its own.

**The layout** (criteria 1 … 3), committed with this section; *stub* marks a file the build
rewrites, the others are final:
- `tests/support/fake-forge.ts` (final): the helper. `FakeForge({ repository, repo?, author? })`
  writes into a temporary directory a `bin/gh` shim (`exec <process.execPath>
  <REPO_ROOT>/tests/support/fake-forge/gh.mjs "$@"`, mode `0755`: Node.js by its absolute path,
  so the shim does not depend on the `PATH` a test builds) and a `state/` directory; `env()`
  gives the environment of a command run against the fake: `PATH` with the shim first, `GH_REPO`
  (`example-owner/example-repo` by default), `FAKE_FORGE_STATE`, `FAKE_FORGE_REPOSITORY` and
  `FAKE_FORGE_AUTHOR` (`Name <e-mail>`; a fictional developer on `kittiwake.example` by default,
  absent with `author: null`). The store's typed reader and writer: `FakePull` (`number`,
  `title`, `body`, `state`, `baseRefName`, `headRefName`, `headRefOid`, `url`, `mergeCommit` as
  a SHA or null, `mergedAt`, `commits`), `readPull`, `writePull`, `pulls`, one
  `state/<number>.json` per pull request. `GITHUB_COMMITTER` (`GitHub <noreply@github.example>`)
  and `MERGE_DATE` (`2026-01-15T10:00:00Z`) exported for the tests.
- `tests/support/fake-forge/gh.mjs` (stub: prints `fake forge: not implemented`, exits 1), so
  that the red tests fail on behaviour, not on a missing file.
- `tests/fixtures/fake-forge/recorded/pr-view-merged.json`, `pr-view-open.json` and
  `commit-pulls.json` (final): recorded on 2026-12-14 with `gh` 2.45.0, read only, outside a
  terminal, then re-indented (`pr view`'s one JSON object, its keys sorted; the API's array, its
  keys in GitHub's order); then replaced by a script kept outside the repository: every person,
  organization and repository name, id, URL (host on `.example`, path names replaced, its form
  kept), title, body, description, branch, label and topic name, language, license name, SHA (a
  fictional 40-hex), date and count; the values of `state`, `type`, `user_view_type`,
  `author_association`, `visibility` and empty strings kept. A check of every raw value against the
  output found none left but those enum values. The recorded repository's name and the raw files are
  in no file of this repository.
- `tests/fixtures/fake-forge/written/outputs.json` (final): `pr create`'s stdout (the URL and a
  newline) and `pr merge --merge`'s (empty), written by hand.
- `tests/fixtures/fake-forge/README.md` (final): criterion 2's statement.
- the tester's `tests/fake-forge.test.ts`.

**The fake's behaviour** (criterion 1), each refusal with exit 1, a message on stderr and nothing
written:
- **Arguments:** `pr create`, `pr view`, `pr merge` and `api` with exactly the options criterion 1
  names, in any order; anything else `fake forge: unsupported: gh <args>`.
- **Git:** run in `FAKE_FORGE_REPOSITORY` with the caller's `GIT_*` variables dropped. Branches are
  `refs/heads/<name>` there.
- **`create`:** both branches must exist; `commits` is `git rev-list --reverse <base>..<head>`,
  empty refused (`No commits between <base> and <head>`, as GitHub says); a second open pull
  request for the head refused (`a pull request for branch "<head>" into branch "<base>" already
  exists`, as `gh` says); the body read from `--body-file` relative to the working directory;
  `url` `https://github.example/<owner>/<repo>/pull/<n>`; stdout the URL.
- **Before `view`, `merge` and `api`:** every open pull request's `headRefOid` and `commits` are
  read again from its branches (a head follows its branch).
- **`view`:** `--json` a comma list of criterion 1's fields; an unknown one refused (`Unknown JSON
  field: "<f>"`, as `gh` says); stdout the object with those fields only, keys sorted, compact on
  one line, `mergeCommit` as `{"oid": …}` or null, `isDraft` false.
- **`merge`:** exactly one of `--merge`, `--squash`, `--rebase`; none refused as `gh` refuses
  outside a terminal (`--merge, --rebase, or --squash required when not running interactively`);
  `--squash` and `--rebase` refused with GitHub's message for a method the repository disallows
  (`Squash merges are not allowed on this repository.`, `Rebase merges are …`); a pull request
  not open refused (`Pull request #<n> is not open`); no `FAKE_FORGE_AUTHOR` refused
  (`FAKE_FORGE_AUTHOR is not set`); then `git merge-tree --write-tree <base> <head>` (exit 1: a
  conflict, refused, `Pull request #<n> is not mergeable`), `git commit-tree <tree> -p <base> -p
  <head>` with the message `Merge pull request #<n> from <owner>/<head>`, a blank line and the
  title, the author from `FAKE_FORGE_AUTHOR`, the committer `GITHUB_COMMITTER`, both dates
  `MERGE_DATE`, and `git update-ref refs/heads/<base> <merge> <base's old tip>`; the pull
  request stored `MERGED` with `mergeCommit`, `mergedAt` `MERGE_DATE` and its `commits` fixed;
  stdout empty.
- **`api`:** the path `repos/<owner>/<repo>/commits/<sha>/pulls`, `{owner}/{repo}` or the names
  `GH_REPO` gives (another repository refused, `Not Found (HTTP 404)`, as GitHub says); the pull
  requests, by number, whose `mergeCommit` is the SHA or whose `commits` hold it; with no `--jq`,
  a JSON array of REST pull objects built by `tests/support/fake-forge/rest.mjs` from the stored
  pull request (every key of GitHub's REST pull object, `user`, `head` and `base` with their
  `repo` and `owner`, `_links`, written from GitHub's REST documentation, never read from the
  recordings: the contract test compares the two); with `--jq '.[].number'`, one number per line;
  another `--jq` expression refused.

**The red tests read** the recordings, `written/outputs.json` and the helper; they run the shim on
fixture repositories they build (a bare origin and a clone). With the stub, each case that expects
an output or a merge fails. The recordings' own checks (criterion 3, first point) pass on the
committed files: they test the recordings, not the fake.

**What moves:** the tests' count (`npm test`); the lint covers `gh.mjs`, `rest.mjs`, the helper and
the test; any count a tooling test takes on this repository that moves is measured at the build and
stated (criterion 4). WIP: no task `in-progress` or `in-review` before this one's start (task-125
and task-126 `done`).

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-14: independent review of the body (dl-017, `e096719f`): approve after amendments; no
  blocker, two major (the merge commit's author is the one who merged, only its committer GitHub's;
  the head followed to its branch's tip, so the approve and the finalize pushed after `create` are
  merged), five medium (the `pr view` fields named; the shape rule made non-vacuous: two `pr view`
  recordings and a non-empty pulls array, recursive shapes, exact keys, the state's values and the
  URL's form; the store's fields fixed by a typed writer and reader, with the commits a pull request
  brought; every string naming or locating the recorded repository or its content replaced, SHAs
  included, the repository named nowhere; the stand-in written as a shim by the helper, as
  `stub-wingfoil.ts` does), four minor (three behaviour cases added; `gh`'s non-terminal output and
  its refusal with no method flag, the squash and rebase refusals as the repository's settings; the
  caller's `GIT_*` variables dropped and the merge's git commands named; both Node.js versions) and
  three nits (dl-049 D6 cited for the fake forge; fixed dates; line lengths), all applied in
  `df9ff8ed`. The majors change what is built: re-review (`engine-practice` rule 6).
- 2026-12-14: re-review (`df9ff8ed`): approve after amendments; one major (the `.cjs` file the first
  review proposed fails the repository's lint, `require` and `__dirname` undefined, checked with
  ESLint: now `gh.mjs`, ES modules, `node:process` and `node:console` imported), three minor (the
  brought commits fixed at the merge; the author's identity set by the helper through a variable of
  the fake's own, a missing one refused and tested; dl-049 D4 cited for the committer only) and one
  nit (the recordings' sentence), all applied in `71b13bed`. Final check of `71b13bed`: approve; one
  nit for the Design (the shim calling Node.js by its absolute path, `process.execPath`), left to
  the Design.
- 2026-12-14: red run (tester, dl-058 T5) of `tests/fake-forge.test.ts` on Node.js 22.21.0 with the
  stub `gh.mjs`: `npm run -s build && node --test dist/tests/fake-forge.test.js`, 25 tests, 4 pass,
  21 fail. The 4 passing are the recordings' own checks (criterion 3, first point): the two `pr
  view` recordings hold every field non-null at least once, the pulls recording is non-empty, the
  hand-written outputs' form, and the shape rule run on the recordings themselves (each accepted, a
  changed type, key, state or URL refused); they read the committed files, not the fake. The 21
  failing each run the fake and fail on the stub's `fake forge: not implemented`. The unknown-branch
  case of `create` asserts no message (the Design names none): the refusals' exit and an unchanged
  store, then a valid `create` numbered 1.
- 2026-12-14: build (developer, `092d9c51`): `tests/support/fake-forge/gh.mjs` replaces the stub
  (`pr create`, `pr view --json`, `pr merge --merge` through `git merge-tree --write-tree`, `git
  commit-tree` and `git update-ref` with the base's old tip, the `commits/<sha>/pulls` lookup; open
  pull requests refreshed from their branches before `view`, `merge` and `api`, written only when
  they change); `tests/support/fake-forge/rest.mjs` builds GitHub's REST pull object from a stored
  pull request, written from GitHub's REST documentation, never from the recordings. The helper
  and the test unchanged. Decided where the Design is open: an unknown branch on `create` refused
  with GitHub's `Base ref must be a branch` or `Head ref must be a branch`, as `gh` prints a
  GraphQL error; an unknown pull request number refused as `gh` does; an unknown commit in the
  lookup refused with GitHub's `No commit found for SHA` (HTTP 422); the REST object's account is
  the repository's owner (`author_association` `OWNER`), no label, reviewer or assignee, its other
  values fictional and fixed, its dates the merge date. Targeted run `npm run -s build && node
  --test dist/tests/fake-forge.test.js`: 25 tests, 25 pass. `npm test` on Node.js 22.21.0: 1956
  tests in 319 suites, 1956 pass, 0 fail; no count a tooling test takes moved. `npm run -s lint`,
  `npm run -s check:pins` and `npm run -s check:texts -- --base origin/main` exit 0.
- 2026-12-14: the build review's cases (tester, on `54adadbb`): four tests added to
  `tests/fake-forge.test.ts`, `npm run -s build && node --test dist/tests/fake-forge.test.js` on
  Node.js 22.21.0: 29 tests, 28 pass, 1 fail. Failing: a refusal after the head moved (`merge
  --squash`, `view` of an unserved field, `api` on another repository) must leave the store's files
  byte-identical; the fake rewrites the open pull request's `headRefOid` and `commits` on its
  refresh before it refuses. Passing on this build: the caller's `GIT_DIR` and `GIT_INDEX_FILE`
  dropped (the origin's `main` moved, the clone's refs unchanged), `view`'s stdout compact on one
  line with its keys sorted, and `api` with no `--jq` printing one JSON array text.
- 2026-12-14: build review (dl-017) of `54adadbb`: approve after amendments; no blocker or major;
  two medium: (1) a refusal after the head moved rewrote the store (the refresh written before the
  refusal), against criterion 1's "nothing written": the store is to be refreshed in memory and
  written only on success; (2) a fact of `gh` criterion 1 does not follow (dl-019): `gh` 2.45,
  outside a terminal, on a pull request already merged prints `! Pull request #<n> was already
  merged` on stderr and exits 0 (read from the binary's strings, not run), where the criterion
  refuses any pull request not open. Five minor (the `GIT_*` drop untested; the conflict message
  shorter than `gh`'s; the recordings re-indented, not as `gh` printed them; URI templates cut by
  the scrub in `commit-pulls.json`; `update-ref`'s old value untested) and four nits (the output
  form untested; `create` stricter than GitHub on a second pull request for one head; the `api` path
  narrower than GitHub's; an open pull request's `merge_commit_sha` null). Mutations: 15 of 19
  caught; the four survivors are the `GIT_*` drop, `update-ref`'s old value, `view`'s key order and
  `api`'s trailing newline.
- 2026-12-14: the approver's ruling on medium (2) (dl-019), in chat, "Come gh (consigliato)":
  criterion 1's refusal of a pull request not open reads, for `merge`, as `gh` does: a pull request
  already merged gives `! Pull request #<n> was already merged` on stderr, exit 0 and nothing
  written; a closed one not merged stays refused. The behaviour rests on a static read of `gh` 2.45
  and is checked at `first-release`'s live run. The Acceptance text stays as approved.
- 2026-12-14: the approver's ruling in the contract test (tester, on `a6922265`): case 17 now
  expects `merge` of a merged pull request to exit 0 with `! Pull request #1 was already merged` on
  stderr, nothing on stdout and nothing written (store files byte-identical, origin refs
  unchanged); a new case refuses `merge` of a pull request stored `CLOSED` through the writer,
  nothing written. `npm run -s build && node --test dist/tests/fake-forge.test.js` on Node.js
  22.21.0: 30 tests, 28 pass, 2 fail. Failing: the merged case (the build exits 1 with `Pull
  request #1 is not open`) and the build review's refusal after the head moved (the store rewritten
  by the refresh, as noted above). The closed case passes on this build (it refuses any pull request
  not open).
- 2026-12-14: the build review's fixes (developer, `d26e1992`): (1) the refresh of open pull
  requests is kept in memory, and the store written only once a command succeeds (a new pull
  request, a merge's result, the refreshed ones); (2) the ruling: `merge` of a merged pull request
  prints `! Pull request #<n> was already merged` on stderr, exits 0 and writes nothing, checked
  before the method's refusals as `gh` does; a closed one refused, `Pull request #<n> is closed`;
  (3) the conflict refused with `gh`'s `Pull request #<n> is not mergeable: the merge commit cannot
  be cleanly created.`; (4) the 64 URI templates the scrub cut in `commit-pulls.json` restored to
  GitHub's (`{/other_user}`, `{/collaborator}`, `{/number}`, `{/sha}`, …), every other value kept;
  the README says the three recordings are re-indented (`gh` printed each compact on one line, the
  API's array included) and the templates restored, and the Design's phrase now reads re-indented;
  (5) comments: `create`'s one open pull request per head whatever its base, stricter than GitHub;
  the `api` path's limits; an open pull request's `merge_commit_sha` null; (6) `update-ref`'s old
  value guards the base against a move between the merge's read and its write, which no test can
  provoke without a race: it stays untested. Targeted run: 30 tests, 30 pass. `npm test` on Node.js
  22.21.0: 1961 tests in 320 suites, 1961 pass, 0 fail. `npm run -s lint`, `npm run -s check:pins`
  and `npm run -s check:texts -- --base origin/main` exit 0; `eslint` on the fake's files clean.
- 2026-12-14: the re-review's pins (tester, on `f4d7f885`), not red: they pin behaviour the build
  has. `api` with no `--jq` prints exactly `JSON.stringify` of its array (compact, no trailing
  newline); `merge` of the merged pull request with `--merge` and with `--squash` exits 0 with the
  warning and writes nothing, after a second pull request's head moved past its `create` (the
  staged refresh not written); the conflict's full message `Pull request #<n> is not mergeable: the
  merge commit cannot be cleanly created.`. `npm run -s build && node --test
  dist/tests/fake-forge.test.js` on Node.js 22.21.0: 30 tests, 30 pass, 0 fail.
- 2026-12-14: re-review of the fixes (`f4d7f885`, after the tester's `3bec746a` and `322bbac4`):
  approve after amendments; no blocker, major or medium; findings 1 and 3 … 11 resolved, finding 2
  as ruled; the restored URI templates checked against GitHub's, no other value of
  `commit-pulls.json` changed; two minor (the `api` output form not pinned; the already-merged
  check's order before the method refusals untested) and two nits (the already-merged path's staged
  refresh not exercised; the full conflict message not pinned), all four test-only, applied by the
  tester as pins in `8a58df8c`. Final check of `8a58df8c`: approve; the five surviving mutations
  caught; across the review 28 of 31 mutations caught, `update-ref`'s old value left untested (no
  test can provoke the race). The code is frozen at `8a58df8c`.
- 2026-12-14: dl-039's checks on the frozen commit `8a58df8c` (criterion 5). The branch CI ran on
  `8b014618`, whose diff from it is documentation-only (this file): run 49385074893 `success`,
  `validate (22.12.0, 2)` 11 min 21 s, `validate (22.21.0, 2)` 11 min 10 s, `validate (22.12.0, 1)`
  9 min 55 s, `validate (22.21.0, 1)` 9 min 53 s, every job under 22 minutes; the shards' step times
  (less set-up, checkout, Node.js, cache, install, build and post steps) summed over both versions,
  shard 1 1149 s and shard 2 1318 s, 12.8% of the larger, within plan-107 ruling C's 20%. From a
  clean worktree at `8a58df8c` on Node.js 22.21.0 after `npm ci` and `npm run build`:
  `validate:publication` (42 runs, 0 failed, `tolerance applied: none`), the golden tree in
  publication mode (26 runs, 0 failed) and `workflow list` exit 0. No clean clone (`src/matrix.ts`
  unchanged). Scope (criterion 4): the branch's diff from `923c1aab` touches no file under `packs/`,
  `src/`, `.wingfoil/`, `schema/`, `.github/` or `presets/`, nor `eslint.config.mjs`; no count a
  tooling test takes moved. The privacy check of the branch's diff (`repository-practice` rule 2,
  criterion 7): no local path, no session or personal text, no address but `.example` ones
  (`developer@kittiwake.example`, `noreply@github.example`, `git@github.example`), no secret; the
  recordings' replaced fields as the fixtures' README states, every raw value checked against them,
  and the recorded repository named nowhere. This note is a documentation-only commit after the
  checks: no new run.
- 2026-12-15: the delivery: `in-review → approved` by the approver (`a39b2bab`); merged `--no-ff`
  on the approver's OK at `e69781e9` (no conflict; on Node.js 22.21.0 `npm test` 1961 tests, 1961
  pass, 0 fail, and build, lint, `check:composition`, `check:texts` and `workflow list` exit 0);
  `main` pushed by the approver; its CI 49499940409 `success` (`validate (22.12.0, 2)` 17 min 33 s,
  `validate (22.21.0, 2)` 17 min 4 s, `validate (22.21.0, 1)` 15 min 2 s, `validate (22.12.0, 1)`
  11 min 53 s), Pages 49499940142 `success`. The delivery criterion holds: `approved → done`.
