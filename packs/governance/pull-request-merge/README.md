<!-- generated:begin title -->
# Pull request merge

Each item of a WingFoil project on GitHub reaches its integration branch through a pull request: opened once the item is in review, checked against the approver's approval and the gate's record, and merged with a merge commit, so that the history after the merge is the one a local merge with no fast-forward would leave.

Axis: governance
<!-- generated:end title -->

## When to use it

A WingFoil project hosted on GitHub that brings each item to its integration branch through a pull
request composes `governance/pull-request-merge` with `base`: each task (and, with `software`,
each bug) gets its pull request once it is in review, the pull request is checked against the
approver's approval and the gate's record by a CI file the project adds, and it is merged with a
merge commit, so that the history WingFoil reads after the merge is the one a local merge with no
fast-forward would leave. The pack runs beside the methodology's item loop and changes none of it:
the approver is asked once, at the methodology's gate, and a forge approval is only a signal. It
composes with `base` alone, or with `software` and Scrum or Kanban. Its presets serve the adoption
profiles "Code reviewer" (`pull-request`, `base` and the pack) and "Team developer"
(`kanban-pull-request`, `software`, `methodology/kanban` and the pack).

A project on another forge does not use it as shipped: it binds the two forge tokens to its own
forge's program in its project map, and the CI file and its script read GitHub's events and API. A
project that merges by squash or rebase does not use it either: the pack never offers them, and on a
push the gate asks the forge whether a commit that is not a merge was created from a pull request.
The pack's checks cover that question offline, against a fake forge; at the first release, a live
run against GitHub had the gate ask it on every direct push, and GitHub answered no pull request;
the same call, run by hand on a commit a pull request had brought, returned that pull request's
number. A project with no forge, merging locally, does not need it.

## Install and update

> **Temporary:** these hand steps are replaced by WingFoil's commands once a release provides them.

See the [Install block][install] of the catalog.

[install]: https://github.com/wingfoil/wingfoil-templates/blob/main/CATALOG.md#install

Until WingFoil installs packs, a project adopts `governance/pull-request-merge` by hand, together
with `base` (and `software` and a methodology, if it has them), with a WingFoil release in the
pack's range (see its catalog entry):

1. A project that keeps a workflow or a directive of one of the pack's names (section "What it
   adds") renames it or maps it first: WingFoil refuses two workflows of one name, and a
   composition holds one directive per id.
2. Compose the pack with `base` (and `software` and its methodology) with the reference composer of
   wingfoil-templates, giving `base`'s four required parameters and, when the project integrates
   into a branch other than `main`, its name as `integration_branch`.
3. Copy the composed `.wingfoil/` files into the project's `.wingfoil/`, keeping its `custom/`
   folders, then re-add the project's own entries: only what the project wrote itself, never the
   Memory types, roles or workflows WingFoil's `init` scaffolded; copy the generated AGENTS.md
   region into its `AGENTS.md`.
4. Copy each extra, whole, to its target in the project:
   - the CI file `extras/github/workflows/pull-request-gate.yml` to
     `.github/workflows/pull-request-gate.yml`;
   - the gate's script `extras/scripts/pull-request-gate.mjs` to `scripts/pull-request-gate.mjs`,
     the path the CI file runs;
   - the pull request template `extras/github/pull_request_template.md` to
     `.github/pull_request_template.md`, the file the forge's bindings name.
5. Set the CI file's fixed values by hand, since no parameter reaches an extra: its
   `WINGFOIL_VERSION` to the WingFoil release the project pins, and, when `integration_branch` is
   not `main`, its two branch filters and its `GATE_BRANCH` to that branch.
6. Protect the integration branch on GitHub so that a pull request is merged only with a merge
   commit (squash and rebase merges off) and only once the gate's check passes. Where the project
   has a `service` type, record the protection as a `service` element. The records after `merge`
   (its finalize, the item's `done` or `closed`) reach the branch only by a direct push of commits
   that no pull request created, which the protection allows to the roles that record them (for
   example as a bypass actor): a pull request of their own fails the gate, its item no longer at its
   approved state. On such a push the gate asks the forge whether each commit came from a pull
   request: a question the pack's checks cover offline, against a fake forge, and that the first
   release's live run asked GitHub (see "When to use it"). Since a pull request runs its own copy of
   the gate, require a code owner's review (CODEOWNERS) or a required review on
   `scripts/pull-request-gate.mjs` and `.github/workflows/`.
7. The forge's bindings bind `forge.open_pr` and `forge.merge_pr` to GitHub's CLI. A project on
   another forge binds the two tokens in its own project map to its forge's program and arguments,
   never by editing the pack's fragment; the CI file and its script are then the project's to
   adapt.
8. Start `pull-request-loop` once (and, with `software`, `pull-request-bug-loop`) on the integration
   branch, before the items' branches are cut from it, and push it; an item's branch cut earlier
   merges the integration branch in. Each takes every item as it reaches review, until the project
   stops using the pack. A main started on an item's branch after its approve fails the gate: its
   plan is content nobody approved.
9. A newly opened pull request fails the gate until the item's approve and the gate's finalize are
   recorded on its branch and pushed: the gate reads them at the pull request's head. The gate is
   recorded with `workflow finalize` alone; between the approve and the merge, run no `agent
   execute` and write no note on the item's branch (see "What the gate checks").
10. Record the adopted version of `governance/pull-request-merge` in the project's own Memory.

### What the gate checks

The content the approver approved is the content merged. The gate's script reads, at the pull
request's head and again on the push of its merge:

- **the approve:** the item's last state change is WingFoil's `approve` to its approved state,
  recorded on the item's branch: with its approver and WingFoil version, changing the item's
  `status` line and nothing else, neither amended nor rebased, and not already on the integration
  branch, since an approve merges once;
- **the content:** the head holds the approve merged by git with the integration branch, and nothing
  else. The integration branch merged in after the approve passes when git merges it alone; so do a
  later commit with its revert, and the finalizes, which carry no file;
- **the finalize:** the gate's record descends from the approve;
- **the merge,** on the push: a merge commit of two parents whose content is git's own merge of the
  two.

The script needs git 2.38 or later; GitHub's `ubuntu-latest` runner, which the CI file uses, has a
later one. With an older git it exits 2 and says so.

When the content is no longer the approved one, the check names the files and the commits, and the
item comes back in one of these ways:

- a commit that was not wanted is reverted; the approve stands;
- a task's branch is taken back to the commit before the approve, completed, submitted if it is not
  in review, approved again, its `gate` recorded again on the same run, after its `open` when that
  was recorded after the approve too (with no new pull request), and pushed by force on that branch;
- a bug's branch the same way, or the bug is rejected from `resolved`, fixed, approved again, and
  its `gate` recorded by a second run of `pull-request-bug-loop`, as the `pull-request-merge`
  directive says under "The mains";
- a conflict with the integration branch solved by hand is new content: the branch is taken back to
  before the approve, the conflict solved there, and the item approved again.

**What the gate does not refuse,** and what a project can do about it:

- an approve written by hand with WingFoil's trailers copied, or work placed under a real approve by
  a rewrite of the branch that also resets the approve's dates or falls within the approve's own
  second. Nothing in the history tells it from a real approve: require signed commits on GitHub,
  and force pushes to the items' branches only from who works on them;
- an approver whose email `dna.yaml` does not list. The script does not compare them, since who
  copies the trailers copies the email: read the approver in `memory history`, or require signed
  commits;
- a gate's finalize written by hand. It grants nothing without a valid approve, and one that carries
  a file fails on the content.

**What it refuses though nobody added anything:**

- a branch that merged the integration branch in several times, each time by git alone, when a
  single merge of its last state differs or conflicts: for example when the integration branch made
  the item's own change and then changed it again, or renamed a file the item edits and then rewrote
  it. The branch is taken back to before the approve, and the item approved again;
- a pull request's check run again after its merge (a re-run, or an edit of its title or body): its
  approve is on the integration branch by then. The check that counts after the merge is the push's.

### Update from 1.0.0

Compose the pack again, asking for `governance/pull-request-merge@^2` (steps 2 and 3), and copy its
script and its pull request template again (step 4); the CI file is unchanged. The mains already
started go on: the workflows' phases keep their names. A pull request open at the update runs the
script of its own branch, so merge the integration branch, which holds the new script, into it. If
something else was committed on it after the approve, a run log or a main's plan included, or if its
approve was rebased, amended or recorded on the integration branch, the new gate fails it: bring it
back in one of the ways above. An approve recorded on the integration branch is made again on the
item's branch before the integration branch is merged in, since after that merge the item is already
approved.

<!-- generated:begin composition -->
## Composition

- **Requires:** `base@^2`
- **Conflicts:** none
- **Formats:** `bindings` 1, `directive` 1, `roles` 1, `workflow` 1
- **Requires capabilities:** `workflow-engine`
- **Declares:**
  - Memory types: none
  - roles: none
  - states: none
  - workflows: `pull-request-integration`, `pull-request-loop`
  - workflows only with `software`: `pull-request-bug-integration`, `pull-request-bug-loop`
<!-- generated:end composition -->

<!-- generated:begin what-it-adds -->
## What it adds

### Workflows

- `pull-request-integration` (sub)
  - `open`, role `product-owner`
  - `gate`, role `product-owner`
  - `merge`, role `product-owner`
- `pull-request-loop` (main)
  - `integrate`, includes `pull-request-integration`
- `pull-request-bug-integration` (sub), only with `software`
  - `open`, role `developer`
  - `gate`, role `developer`
  - `merge`, role `developer`
- `pull-request-bug-loop` (main), only with `software`
  - `integrate-bugs`, includes `pull-request-bug-integration`

### Memory types

None.

### Directives

- `pull-request-merge`: global

### Fragments

- `bindings`
- `roles`

### Memory templates

None.
<!-- generated:end what-it-adds -->

<!-- generated:begin parameters -->
## Parameters

| Name | Type | Default | Description |
|---|---|---|---|
| `integration_branch` | string | `main` | The branch an item's pull request is merged into |
<!-- generated:end parameters -->

## Examples

### base-only

Fixture: tests/fixtures/examples/pull-request-merge/base-only/

Petrel Atlas, a fictional map publisher with no methodology, composes `base` and the pack on every
default: its tasks are merged into `main`. The project gets `pull-request-loop` and
`pull-request-integration`, whose phases the product-owner runs, the directive for every role, and
the forge's bindings. A task in review joins the loop; once the approver approves it, the
product-owner opens its pull request, checks the approve and records the gate's finalize on the
task's branch, and merges the pull request with a merge commit once the CI passes; the task's
`done` follows the merge.

### with-kanban

Fixture: tests/fixtures/examples/pull-request-merge/with-kanban/

Kittiwake Rides, a fictional ride-sharing service flowing its work with Kanban, composes
`software`, `methodology/kanban` and the pack, merges into `trunk` (`integration_branch`) and allows
two items in review at once. The project gets both loops, its bugs merged by the developer through
`pull-request-bug-integration`, and an open token that writes `trunk`; it sets the copied CI file's
branch filters and `GATE_BRANCH` to `trunk`. A bug the approver resolves goes through `open`, `gate`
and `merge` beside a task in review, each pull request carrying one item, and the bug is closed
after its merge.

### with-scrum

Fixture: tests/fixtures/examples/pull-request-merge/with-scrum/

Guillemot Ledger, a fictional bookkeeping service running Sprints, composes `software`,
`methodology/scrum` and the pack, and merges into `main`. The project gets both loops beside
Scrum's Sprint: a task of the Sprint Backlog, approved at Scrum's gate, is opened, gated and merged
through its pull request before it is `done`, and a task rejected back from review keeps its open
pull request, which the gate fails until the task is approved again.

## Sources and adaptations

- WingFoil-Templates' dl-049 (pull requests offered as two optional governance packs; this one the
  merge through a pull request) and spec-004 (the pack's bindings, its parameter, its extras and the
  gate's contract).
- Adaptations to WingFoil 0.3.x:
  - the forge's steps are done on the forge by the phase's role and recorded by `workflow
    finalize`: WingFoil executes no step before its v1.0, bindings or not;
  - the engine does not hold `merge` behind `gate`, `done` behind `merge`, or a sub's step behind
    the main's `where`: the `gate` check and the `pull-request-merge` directive hold them;
  - a completed main takes a new item at review until it is ended;
  - with no methodology run carrying the item, or with a bug's `bug-ingest` closed, `workflow
    status` lists an item the main carries at a gated state as ungated.

## Versions

- [Changelog](CHANGELOG.md)
- [Catalog entry][catalog-entry]

[catalog-entry]: https://github.com/wingfoil/wingfoil-templates/blob/main/CATALOG.md#pack-governance-pull-request-merge
