---
id: task-125-the-governance-pull-request-merge-pack-its-extras-examples-and-presets-plan-108-task-125
type: task
title: "The governance/pull-request-merge pack, its extras, examples and presets (plan-108 task-125)"
status: approved
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: "pack-governance-pull-request-merge"
depends_on: []
tags: ["packs","governance","forge"]
---

## Context

plan-108 (`pack-cycle › author` of `pack-governance-pull-request-merge`), points 1, 2, 3 and 4
and their rulings of 2026-12-12. This task writes `packs/governance/pull-request-merge` from:
- **the charter** (accepted under plan-104): Ships, Adaptations, Commitments, Adoption,
  Compatibility, Acceptance;
- **spec-004** (approved under plan-105) §4 and §6: the bindings, the parameter, the extras and the
  gate's contract; spec-001 at format 3 (§5, §6.4, §7.9, §8, §18);
- **dl-049** D1 … D8.

The pack, its README, its extras, its examples and its presets come in one change: the layout and
the README rules make a pack directory without them fail the lint, and the README names each
extra's target (plan-108 point 1). task-127 (the fake forge) and task-128 (the end-to-end script,
the `check:runs` scenario, the adoption run) build on this task; the merge-method check's tests are
task-128's, with the fake forge.

## Acceptance

1. **`packs/governance/pull-request-merge/pack.yaml`**, format 3:
   - **Identity:** `id: governance/pull-request-merge`, `axis: governance`, `name:
     pull-request-merge`, `title: "Pull request merge"`, a `description`, `version: 1.0.0`.
   - **Formats:** `roles`, `workflow`, `directive` and `bindings`, each 1.
   - **Requirements:** `requires: [base@^2]`, no `conflicts`, `requires_capabilities:
     [workflow-engine]`, no `tensions`.
   - **Parameter:** `integration_branch` (type `string`, default `main`, `match:
     "^[A-Za-z0-9._/-]+$"`, a description saying what the value is), the only one (spec-004 §6.2).
   - **Contents:** the fragments `roles` and `bindings`, the directive `pull-request-merge`, the
     workflows `pull-request-loop` and `pull-request-integration`, and `extras` listing the three
     files of criterion 5, each once; one entry `with: software@^1` holding the workflows
     `pull-request-bug-loop` and `pull-request-bug-integration`. No Memory type, template or
     `agents/section.md`.
2. **The fragments:**
   - `fragments/roles.yaml`: beside `format: 1`, `global: [pull-request-merge]`, nothing else;
   - `fragments/bindings.yaml`: spec-004 §6.1's text, the two `run` vectors with their `args`
     patterns, `forge.merge_pr`'s vector holding `--merge`.
3. **The workflows** (`workflows/`), as the charter's Ships table:
   - `pull-request-loop`, `kind: main`, one phase `integrate` (`iterate_over: task`, `where: {
     status: [in-review, approved] }`, `include: pull-request-integration`);
   - `pull-request-integration`, `kind: sub`, `element: task`, phases `open` (role
     `product-owner`, action `"forge.open_pr(to: {{integration_branch}})"`), `gate` (role
     `product-owner`, action `agent.execute`, no `approval:`), `merge` (role `product-owner`,
     action `forge.merge_pr` with no argument);
   - in the entry, `pull-request-bug-loop` (`integrate-bugs`, `iterate_over: bug`, `where: {
     status: [in-review, resolved] }`, `include: pull-request-bug-integration`) and
     `pull-request-bug-integration` (`element: bug`, the same three phases, role `developer`);
   - each phase's description saying what its role does: `open` pushes the item's branch and opens
     the pull request; `gate` checks, before it records the step, that the item is at its type's
     approved state in the main's `where` and that the item's branch carries the approve commit,
     refuses the step otherwise, then records `workflow finalize` on the item's branch and pushes
     it, the CI then checking the approve, the finalize and that the finalize descends from the
     approve (spec-004 §6.4); `merge` merges with a merge commit. Each step recorded by `workflow
     finalize` (dl-049 Q7).
4. **`directives/pull-request-merge.md`**, the directive frontmatter as `governance/feedback`'s
   (`kind: built-in`, `format: 1`), the line after its title heading `Precedence: governance`, as
   `base`'s directives have it, scope global, its rules (charter Ships, plan-108 points 2 and 4):
   - an item reaches the integration branch only through a pull request merged with a merge
     commit, never squash or rebase; the pull request's title names the item's id;
   - a forge approval is a signal, never a WingFoil approval; the approver is asked once, at the
     methodology's gate;
   - the `gate` check of criterion 3, its refusal of an item no longer at its approved state in
     the main's `where` included; the approve and the gate's finalize committed on, or brought
     into, the item's branch, since the CI reads them at the pull request's head;
   - the methodology's `done` (a bug's `closed`) only after the item's `merge` is recorded;
   - `pull-request-loop` (and, with `software`, `pull-request-bug-loop`) started once; a main
     ended only when the project stops using the pack, and only when no item is between review
     and `merge`;
   - the forge's steps run by the phase's role and recorded by `workflow finalize`, the engine
     running none before its v1.0 (dl-049 Q7).
5. **The extras** (`extras/`, spec-004 §4, §6.3), each listed in `contents.extras`, none with a
   segment starting with `.`, none holding a secret:
   - `github/workflows/pull-request-gate.yml`, target `.github/workflows/pull-request-gate.yml`:
     triggered by `pull_request` (never `pull_request_target`; `types: [opened, synchronize,
     reopened, edited]`) into `main` and by every push to `main`; checkout with full history
     (`fetch-depth: 0`) at the pull request's head SHA, not the forge's merge ref; Node.js
     22.21.0; the WingFoil CLI at one version written once in the file's `env:` (`wingfoil@0.3.2`);
     each action pinned by commit SHA with its version in a comment; `permissions: { contents:
     read, pull-requests: read }`; `GH_TOKEN` from the workflow's token; the pull request's title
     and body, or the push's range (`before..after`, a zero `before` for a new branch read as the
     pushed commits alone, the Design fixing the range), passed to the script through `env:`,
     never written into a `run:` line (no script injection);
   - `scripts/pull-request-gate.mjs`, target `scripts/pull-request-gate.mjs`: Node.js, no
     dependency, `node:process` and `node:console` imported; spec-004 §6.4's contract:
     - the item's id from the title or the `Implements:` line, its type from the prefix, a pull
       request naming no item failing with a message naming the missing id;
     - the last state change in `memory history <id>` read as JSON (WingFoil's `--format json`, a
       global option, its order fixed by the Design) the approve to `approved` (task) or
       `resolved` (bug), and the item at that state;
     - a commit descending from the approve commit whose trailers read `WingFoil-Phase:
       pull-request-integration.gate completed` (`pull-request-bug-integration` for a bug) and
       `WingFoil-Element: <type>:<id>`, wherever they stand in its last paragraph;
     - on a push, each first-parent commit the push adds either a merge commit whose second
       parent passes those checks, the item's id taken from the `WingFoil-Element` trailer of the
       gate's finalize among the commits the pull request brings (`<first parent>..<second
       parent>`), cross-checked against the title in the merge commit's message when one is
       there, failing when no finalize is found or the two differ (a reading that tightens
       spec-004 §6.4, which names no source for the push's id: the approver rules it with this
       body, dl-019), or "a commit with no parent outside the
       integration branch that the forge did not create from a pull request" (spec-004 §6.4),
       read through the forge's commit-to-pull-requests call;
     - a non-zero exit with a message naming what is missing; it calls only the WingFoil CLI,
       `git` and `gh`;
   - `github/pull_request_template.md`, target `.github/pull_request_template.md`: an
     `Implements:` line for the item's id, and a short checklist.
6. **The presets** (plan-108 point 3), `format: 1`, no parameter:
   - `presets/pull-request.yaml`: `id: pull-request`, `title: "Pull requests"`, a `description`,
     `base@^2` and `governance/pull-request-merge@^1`, `parameters: {}`, profile "Code reviewer";
   - `presets/kanban-pull-request.yaml`: `id: kanban-pull-request`, `title: "Kanban with pull
     requests"`, a `description`, `software@^1`, `methodology/kanban@^1` and the pack,
     `parameters: {}`, profile "Team developer".

   The profiles are adoption profiles of `docs/01_vision/04_personas.md` §2, as spec-001 §15
   asks; plan-108's ruling named "Small team on
   GitHub", which is none: the deviation goes to the approver with this body (dl-019).

   `classic-scrum` and `classic-kanban` unchanged; `catalog.yaml`'s `presets:` unchanged (the
   entries are `first-release`'s).
7. **The examples** (spec-002 §2.4: fictional projects only, `.example` addresses), under
   `tests/fixtures/examples/pull-request-merge/`, each setting `base`'s four required parameters:
   - `base-only`: `base@^2` and the pack;
   - `with-kanban`: `software@^1`, `methodology/kanban@^1` and the pack, `integration_branch:
     trunk`, `wip_in_review: 2` (`methodology/kanban`'s default 1; `wip_in_progress` already 2),
     so two tasks move at once (task-128);
   - `with-scrum`: `software@^1`, `methodology/scrum@^1` and the pack.
8. **`CHANGELOG.md`**, its first line a whole sentence naming what 1.0.0 holds (the tag
   annotation). **`README.md`**, per spec-002 §2 and spec-004 §4:
   - **Generated sections** by `npm run index`.
   - **"When to use it":** a WingFoil project on GitHub that integrates each item through a pull
     request; when not (another forge without its own binding set; squash or rebase merges).
   - **"Install and update":** §2.3's temporary mark and the generic hand steps as the governance
     packs' READMEs have them, and, as text, with no WingFoil CLI command in code (CB-3): each
     extra copied to its target; the CI file's fixed values (the WingFoil version set to the
     project's pinned release; the branch filters set to `integration_branch` when it is not
     `main`); the branch protection allowing only merge commits for pull requests, recorded as a
     `service` element where the project has that type (dl-049 D2), and how the records after
     `merge` reach the branch; the mains started once; the forge's bindings adapted to the
     project's forge, another forge's program and arguments bound in the project's own map
     (spec-004 §3.3, §6.6); a project's own workflow or directive of one of the pack's names
     renamed or mapped first; the gate failing on a newly opened pull request until the approve
     and the gate's finalize are pushed. No target under `.wingfoil/` or `AGENTS.md`.
   - **"Sources and adaptations":** dl-049, spec-004, and the charter's four adaptations.
   - **Section 7** links the three examples, each with its `Fixture:` line, a situation, what the
     project gets and how one item runs; **section 9** links the CHANGELOG and the catalog entry.
   - The README names no real adopter, and claims support only for what the pack's checks cover.
9. **Names:** no workflow, directive, parameter or preset name equals a built-in of WingFoil 0.3.0
   … 0.3.2, a `custom/` file of `init --template Scrum` or `--template Kanban`, or a name of the
   catalog's packs, of `presets/` or of `tests/fixtures/`, except `integration_branch`, the
   parameter of `tests/fixtures/bindings-exit`'s `forge-fixture`, which mirrors spec-004 by
   design, and the examples' folder `pull-request-merge`, the pack's own name; listed in this
   task, as task-104 did.
10. **The tests**, red first by the tester (dl-058 T5), after the pack files they read:
    - a new `tests/pull-request-merge-pack.test.ts`: the tokens as written (`open`'s
      `to: {{integration_branch}}`, `merge`'s none), `gate` with no `approval:`, the bindings
      fragment equal to spec-004 §6.1, each extra named in the README with its target, the
      composed `roles.yaml` holding `pull-request-merge` in `global`, the composed
      `bindings.yaml` binding both tokens in each example;
    - a new `tests/pull-request-gate.test.ts`: the script run as a process on fixture git
      repositories built by the test with the pinned WingFoil CLI, with no forge: a title naming
      the item (passes once approved and finalized); an `Implements:` line naming it (passes
      likewise); no item (fails, the message naming the missing id); before the approve (fails);
      after the approve with no finalize (fails); after the approve and the finalize (passes); a
      finalize not descending from the approve (fails); a task rejected from `in-review` back to
      `in-progress`, with a gate finalize recorded before the reject (fails: its last state
      change is not the approve); a task moved past `approved` to `done` (fails: not at its
      approved state); a bug at `resolved` with the bug sub's trailer (passes); a bug with the
      task sub's trailer (fails); a bug rejected from `resolved` to `in-progress` after its
      approve (fails); on a push, a first-parent merge commit whose second parent passes
      (passes), one whose second parent fails (fails), and one whose message names an approved
      item the second parent did not bring (fails). The non-merge commit's forge call is
      task-128's, with the fake forge.
11. **Validation:**
    - `npm run lint`, `npm run check:packs`, `npm run index -- --check` and `npm run validate`
      exit 0; the three examples and two presets pass WingFoil 0.3.0's and 0.3.2's matrix with no
      warning (`W_WORKFLOW_UNBOUND_TOKEN` absent; `tolerance applied: none`).
    - The overlays `software-exit`, `scrum-exit`, `kanban-exit`, `feedback-exit` and
      `bindings-exit`, and the golden tree, pass with 0 failed.
    - `npm run check:runs` passes, its count unchanged (no scenario names this pack before
      task-128).
    - `git diff --exit-code main -- presets/classic-kanban.yaml presets/classic-scrum.yaml
      catalog.yaml CATALOG.md catalog-index.json llms.txt .github/` exit 0 (this repository does
      not adopt the pack, dl-049 D10).
12. **The counts** the tooling tests take on this repository move (the lint's files, `validate`'s
    compositions and runs, the exit overlays', the publication run): each stated in the Execution
    Notes with the test it changes (dl-018), measured; no file under `src/`, `.wingfoil/`,
    `schema/` or `eslint.config.mjs` changes.
13. **Checks** (`kanban-delivery` › `review`, dl-039): the build review and its amendments; then,
    once, on the frozen commit, the branch CI `success`, its run id and every job's duration
    recorded, measured against plan-107 ruling C (22 minutes per job, the shards' step times
    within 20%; a miss to the approver); dl-039's local list on Node.js 22.21.0 from a clean
    working tree after `npm ci` and `npm run build`: `npm run validate:publication`, the golden
    tree in publication mode and `npm run -s wingfoil -- workflow list`, each exit 0.
14. **Support claims [A]:** the review lists the README's claims against the checks that cover
    them; the approver reads them at `approve`.
15. **A criterion that cannot hold as written**, or a fact of the charter or spec-004 the pack
    cannot follow, goes to the approver when found (dl-019), and the work on it waits; a change
    under `src/` found needed stops the task (plan-108 point 8).
16. **Delivery:** the work on `task/task-125-<slug>` from `main`, in a worktree of its own; the
    pre-commit hook passing on every commit (dl-061), never bypassed; the privacy check of the
    branch's diff recorded (`repository-practice` rule 2); merged into `main` with `--no-ff` on
    the approver's OK; `main` pushed by the approver, its CI read in plan-108's notes; then
    `approved → done`.

## Design

On `task/task-125-pull-request-merge` from `main` at `0aaddb1f`, in a worktree of its own.

**The layout** (criteria 1 … 8), committed with this section; *stub* marks a file the build
rewrites, the others are final:
- `packs/governance/pull-request-merge/`:
  - `pack.yaml` (final: criterion 1 whole, every file below listed once);
  - `fragments/roles.yaml` (stub: `format: 1` alone), `fragments/bindings.yaml` (stub: both tokens
    `manual: true`);
  - `workflows/pull-request-loop.yaml`, `workflows/pull-request-bug-loop.yaml` (final but their
    phase's description), `workflows/pull-request-integration.yaml`,
    `workflows/pull-request-bug-integration.yaml` (stub: `open`'s action `forge.open_pr` with no
    argument, `merge`'s `"forge.merge_pr(method: merge)"`, the charter's; the descriptions);
  - `directives/pull-request-merge.md` (stub: its frontmatter, title and `Precedence: governance`
    final, its rules the build's);
  - `extras/github/workflows/pull-request-gate.yml` (stub: `on: workflow_dispatch`, no job),
    `extras/github/pull_request_template.md` (stub: a comment),
    `extras/scripts/pull-request-gate.mjs` (stub: imports `node:console` and `node:process`, prints
    `pull-request-gate: not implemented`, exits 1);
  - `README.md` (stub: the nine headings, the generated sections written by `npm run index`, the
    three examples' headings with their `Fixture:` lines, each written section a sentence saying
    the build writes it, no extra named), `CHANGELOG.md` (final);
- `presets/pull-request.yaml`, `presets/kanban-pull-request.yaml` (final, criterion 6);
- `tests/fixtures/examples/pull-request-merge/{base-only,with-kanban,with-scrum}/example.yaml`
  (final, criterion 7: Petrel Atlas, Kittiwake Rides with `integration_branch: trunk` and
  `wip_in_review: 2`, Guillemot Ledger);
- the tester's `tests/pull-request-merge-pack.test.ts` and `tests/pull-request-gate.test.ts`.

**The stub/final split.** What the red tests read is a stub, so that they fail on content and not on
a missing file: the tokens, the bindings fragment, the roles fragment, the extras and the README's
install steps. What no new test reads (the manifest, the loops, the presets, the examples, the
CHANGELOG) is final, so the repository-wide checks run on the real composition set now. The stubs
are valid: the bindings stub binds the two tokens by hand (`manual: true`, spec-004 §3.1), which
removes `W_WORKFLOW_UNBOUND_TOKEN` as a run vector does (spec-004 §7), so `validate` and the
overlays pass on the stub and only the counts of criterion 12 move. Measured on the stub: `npm run
check:packs`, `npm run lint` and `npm run index -- --check` exit 0; `npm run validate` exits 0 with
no warning (42 runs, 0 failed, `tolerance applied: none`), and so does the `software-exit` overlay.
The build re-runs `npm run index` once `roles.yaml` assigns the directive (the README's "What it
adds" then reads `global`).

**The interfaces the tests read:**
- **Paths:** the pack's files above; the script at
  `packs/governance/pull-request-merge/extras/scripts/pull-request-gate.mjs`, run as a process.
- **The extras' targets** (criteria 5, 8): `github/workflows/pull-request-gate.yml` →
  `.github/workflows/pull-request-gate.yml`, `github/pull_request_template.md` →
  `.github/pull_request_template.md`, `scripts/pull-request-gate.mjs` →
  `scripts/pull-request-gate.mjs`. The README's "Install and update" names each in one list item
  holding both code spans, `` `extras/<path>` `` and `` `<target>` ``.
- **The script's command line:** `node <script>` in the repository's top folder, no argument; it
  reads only its environment:
  - `GATE_EVENT`: `pull_request` or `push` (the CI's `github.event_name`);
  - on `pull_request`: `GATE_TITLE` and `GATE_BODY` (the pull request's title and body), the head
    being the checkout's `HEAD`;
  - on `push`: `GATE_BEFORE`, `GATE_AFTER` (the push's SHAs) and `GATE_BRANCH` (the integration
    branch, written once in the CI file's `env:` beside the branch filters);
  - `GATE_WINGFOIL_CLI` (optional): the JavaScript entry of the WingFoil CLI, run with the running
    Node.js; unset, `wingfoil` on `PATH` (the CI installs `wingfoil@${WINGFOIL_VERSION}`
    globally). The tests set it to the pinned CLI's `dist/cli.js` under `node_modules/wingfoil`;
  - `gh` on `PATH`, with `GH_TOKEN` and `GH_REPO`, only for a non-merge first-parent commit of a
    push (task-128's, with the fake forge).
- **Exit codes:** 0 every check passed; 1 a check failed, one stderr line per failed check (every
  check runs, so a case can assert the line its criterion names); 2 the environment (a variable
  missing, `GATE_EVENT` unknown, a program that cannot run, a git error).
- **Messages,** each line `pull-request-gate: ` then:
  - `no item: neither the title nor an Implements: line names a task-… or bug-… id`;
  - `the title names <a>, the Implements: line <b>`;
  - `<ref>: memory history failed: <WingFoil's error>`;
  - `<id>: the last state change is <operation> <from> → <to> at <sha7>, not the approve to
    <state>`;
  - `<id>: at <status>, not at <state>`;
  - `<id>: no commit records <sub>.gate completed for <type>:<id>`;
  - `<id>: the gate's finalize <sha7> does not descend from the approve <sha7>`;
  - on a push, each prefixed `<merge sha7>: `: the lines above for its second parent; `no gate
    finalize among the commits the pull request brings`; `the gate's finalizes name <a> and <b>`;
    `the message names <a>, the gate's finalize <b>`; `<n> parents, not one pull request's merge`;
    and, unprefixed, `<sha7>: created from pull request #<n>, a squash or a rebase` (task-128);
  - on success, on stdout: `<type>:<id> approved at <sha7>, its gate finalized at <sha7>`, or
    `push: <n> first-parent commits checked`.
- **The item:** the first match of `\b(task|bug)-[0-9]+(-[a-z0-9]+)*` in `GATE_TITLE`, and in the
  first line of `GATE_BODY` starting `Implements:`; the type from the prefix; the id passed to
  `memory history`, whose JSON `id` is the full id used after. WingFoil 0.3.0's `memory history`
  resolves only a full id (`document not found: task-001`), 0.3.2's a prefix too (probed
  2026-12-14): the template and the README ask for the full id.
- **`memory history --format json`** (probed on 0.3.0 and 0.3.2, 2026-12-14, the same on both):
  `{ id, path, entries }`, each entry `{ sha, author, timestamp, operation, from, to, approver,
  reason, subject, wingfoil }`; the entries **oldest first, in the order of the commits' graph, not
  of their dates** (a commit dated 2001 stands at its place); a commit that is not a `wf()` one has
  `operation: null` and `from` equal to `to` when it moves no state; `--format json` is accepted
  before and after the command; an unknown id prints `{"error":"document not found: <ref>"}` and
  exits 1. The script reads the item's state as the last entry's `to`, and its last state change as
  the last entry whose `from` differs from its `to` (an `add`'s `from` is `null`): the approve is
  that entry with `operation: approve` and `to` the type's approved state (`approved`, `resolved`).
  `approve` and `reject` need `--reason` on both releases (the tests' fixture steps).
- **The finalize:** every commit reachable from `HEAD` whose trailers (git's own parser,
  `%(trailers:unfold)`, so their order in the last paragraph does not matter) hold `WingFoil-Phase:
  <sub>.gate completed` and `WingFoil-Element: <type>:<id>`; one of them must descend from the
  approve commit (`git merge-base --is-ancestor`, the commit itself excluded). Searching all of
  `HEAD`'s history, not `<approve>..HEAD`, is what tells "does not descend" from "no finalize".
- **The push range:** `git rev-list --first-parent --reverse <before>..<after>`; a zero `before`
  (forty `0`s, a new branch) reads `git rev-list --first-parent --reverse <after> --not
  --exclude=refs/remotes/origin/<GATE_BRANCH> --remotes=origin`, the pushed commits the remote did
  not already hold on another branch. For a merge commit `M`: the item from the `WingFoil-Element`
  trailers of the gate finalizes in `M^1..M^2`; the title cross-check reads the first id in the
  message's paragraphs after its subject (where GitHub writes the pull request's title), skipped
  when the message is a subject alone; `memory history` runs at `M^2` in a detached worktree
  (`git worktree add --detach`, removed after), where 0.3.0 and 0.3.2 read it as at a checkout.
- **The CI file** (criterion 5): `on.pull_request` (`types: [opened, synchronize, reopened,
  edited]`, `branches: [main]`) and `on.push` (`branches: [main]`); `permissions: { contents: read,
  pull-requests: read }`; `env: { WINGFOIL_VERSION: 0.3.2, GATE_BRANCH: main }`; one job: checkout
  at `actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1` (`ci.yml`'s pin) with
  `fetch-depth: 0` and `ref: ${{ github.event.pull_request.head.sha || github.sha }}`; Node.js
  22.21.0 at `actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0`; `npm install
  --global "wingfoil@${WINGFOIL_VERSION}"`; `node scripts/pull-request-gate.mjs` with `GH_TOKEN: ${{
  github.token }}`, `GH_REPO`, `GATE_EVENT`, `GATE_TITLE`, `GATE_BODY`, `GATE_BEFORE`, `GATE_AFTER`
  in its `env:`; no `run:` line holds `${{`.
- **The template:** a line `Implements: task-<n>-<slug>` (an unfilled template names no item), and
  a checklist of `- [ ]` lines (the approve on the branch, the gate's finalize pushed, the title
  naming the id, a merge commit).

**Open readings fixed here** (the task leaves them to the Design): the push range of a zero
`before`, above; the title read before the `Implements:` line and both read, a disagreement failing
(Open for the approver, 1); a pull request whose finalizes name two items failing, and a merge
commit of more than two parents failing (Open, 2); the cross-check's place in the merge message,
above.

**Names** (criterion 9), checked 2026-12-14: the workflows `pull-request-loop`,
`pull-request-integration`, `pull-request-bug-loop`, `pull-request-bug-integration`; the directive
`pull-request-merge`; the parameter `integration_branch`; the presets `pull-request`,
`kanban-pull-request`. None equals a built-in of WingFoil 0.3.0, 0.3.1 or 0.3.2 (no built-in
workflow, `workflows/built-in/` empty; the directives `architecture`, `code-quality`,
`code-review`, `documentation`, `security`, `testing`), a `custom/` file of `init --template
Scrum` or `--template Kanban` on those releases (`adr-ingest`, `bug-ingest`,
`decision-log-ingest`, `kanban-delivery`, `scrum-delivery`, `sw-life-cycle`; `determinism`,
`doc-versioning`, `security-secrets`, `traceability`), a `custom/` file of this repository, or a
file, id, workflow, directive or parameter name under `packs/`, `presets/` or `tests/fixtures/`,
except `integration_branch`: in `bindings-exit`'s `forge-fixture`, the exception the criterion
names, and in four schema fixtures of task-122 (Open, 3).

**The red steps,** written by the tester before the build, each case asserting what the stub
cannot give:
1. `tests/pull-request-merge-pack.test.ts` (criteria 2, 3, 5, 8, 10):
   1. the tokens as written: `open`'s action `"forge.open_pr(to: {{integration_branch}})"` and
      `merge`'s `forge.merge_pr`, in both subs, `gate`'s `[agent.execute]` with no `approval:`,
      the roles `product-owner` and `developer` (red: the stub's tokens);
   2. the bindings fragment equal to spec-004 §6.1's, parsed, the expected object written in the
      test (red: `manual: true`);
   3. each `contents.extras` entry named in "Install and update" with its target (red: none named);
   4. each example's composed `roles.yaml` holding `pull-request-merge` in `global` (red: empty);
   5. each example's composed `bindings.yaml` binding both tokens by §6.1's `run` vectors,
      `--merge` in `forge.merge_pr`'s (red: `manual: true`);
   6. added by this Design (criterion 5): the CI file as above, read as YAML (triggers and types,
      no `pull_request_target`, permissions, the version once in `env:`, checkout's `fetch-depth`
      and `ref`, Node.js 22.21.0, every `uses:` pinned by a 40-hex SHA with a version comment, no
      `${{` in a `run:` line), and the template's `Implements:` line and checklist (red: stubs).
2. `tests/pull-request-gate.test.ts` (criteria 5, 10): one fixture repository per file, composed
   from `with-kanban` (tasks and bugs; its WIP limits allow two items in review), committed, its
   items driven with the pinned CLI by the agent's identity and approved by the approver's; each
   case on a branch of its own, the script run with `cwd` at that branch; each asserts the exit
   code and its message line:
   1. a title naming an approved and finalized task: 0;
   2. an `Implements:` line naming it, a title naming none: 0;
   3. no item: 1, `no item: …`;
   4. before the approve (`in-review`): 1, the last-state-change line;
   5. after the approve, no finalize: 1, `no commit records …`;
   6. after the approve and the finalize: 0;
   7. a finalize recorded before the approve: 1, `does not descend`;
   8. rejected from `in-review` to `in-progress`, a finalize recorded before the reject: 1, the
      last-state-change line (`reject`);
   9. moved past `approved` to `done`: 1, `at done, not at approved`;
   10. a bug at `resolved` with the bug sub's trailer: 0;
   11. a bug with the task sub's trailer: 1, `no commit records pull-request-bug-integration…`;
   12. a bug rejected from `resolved` to `in-progress` after its approve: 1, the last-state-change
       line;
   13. a push whose one first-parent commit is a merge commit whose second parent passes: 0;
   14. one whose second parent fails (no finalize): 1, prefixed by the merge's SHA;
   15. one whose message names an approved item the second parent did not bring: 1, `the message
       names …`;
   16. if the approver rules Open 1 and 2 as recommended: a title and an `Implements:` line naming
       two items, and a pull request bringing two items' finalizes: 1 each.

   Red: the stub exits 1 with `not implemented`, so every case fails on its code or its line. A
   push with a zero `before` and a non-merge first-parent commit call `gh`: task-128's, with the
   fake forge.

**The counts that move** (criterion 12), measured on the stub (this repository and
`software-exit`; the other overlays add the same five compositions), each test updated by the build
with the pack (the tester writes only the new files), since they count this tree's files and
compositions and no behaviour changes:
- `tests/check-packs.test.ts` ("passes this repository") and `tests/validate-2-run.test.ts`
  ("validates this repository"): `lint: checked 101 files` → 119 (the pack's 13 files, three
  examples, two presets);
- `tests/validate-2-run.test.ts`: `schemas: checked 10 files` → 13 (the pack's manifest, two
  presets), `compositions: 16` → 21 and `matrix: self-test, 32 runs` → 42 on this repository; the
  publication run's 32 → 42; the `software-exit`, `scrum-exit` and `kanban-exit` overlays'
  `compositions: 20` → 25 and 40 → 50 runs; `feedback-exit`'s 24 → 29 and 48 → 58 runs;
- `tests/index.test.ts`: `index: checked 9 files` → 10 (the pack's README);
- the test titles naming "fourteen examples and the two presets" follow; no test pins the
  `bindings-exit` overlay's counts; `check:runs` and the golden tree do not move.

**Open for the approver** (dl-019; the work on them waits, the rest goes on):
1. spec-004 §6.4 reads the id "from the pull request's title or the template's `Implements:`
   line" and names no order: *recommended*, the title first, both read, a pull request whose two
   name different items failing (a tightening).
2. A pull request bringing the gate finalizes of two items, and a merge commit of more than two
   parents, are neither allowed nor refused by spec-004 §6.4: *recommended*, both fail.
3. Criterion 9's one exception for `integration_branch` names `bindings-exit`'s `forge-fixture`;
   the parameter is also in four schema fixtures of task-122 (`tests/fixtures/schema/pack/`,
   `valid/f3-bindings-extras-match.yaml` and three under `invalid/`), which mirror spec-004 §3.5:
   *recommended*, read under the same exception.

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, or a pack task
     that changes tests/, each red run: the command and its failing count (dl-018), each red
     commit's subject test(<scope>): … red (task-<nnn>) and "Role: tester" trailer (dl-058 T3).
     An Acceptance criterion that cannot hold: why, the proposed reading and the approver's
     ruling with its date; the Acceptance text stays as approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-12: independent review of the body (dl-017, `956cc15d`): approve after amendments; no
  blocker, five major (a test case no gate allows, an `approved` task rejected, replaced by three
  that can be built; the `gate` description circular, now checking the approve before the record
  and leaving the finalize to the CI; the CI file's script injection, the texts through `env:`
  and `pull_request` only; the Delivery criterion added; the push check's item id read from the
  merge commit's message, its merge-commit cases tested here), four medium (the checkout at the
  head SHA and the push range; the presets' profiles, `04_personas.md` §2's, a deviation from
  plan-108's ruling for the approver, dl-019; the `Precedence:` line after the title heading;
  another forge's bindings in the README), seven minor (the pull request's event types; spec-004
  §6.4 quoted; the test cases split and a bug with the task's trailer; `wip_in_review: 2`; the
  presets' `description` and `parameters: {}`; the names' two exceptions; `.github/` unchanged)
  and three nits (`--format` a global option; the README on a new pull request's failing gate;
  no `agents/section.md`, not asked by the charter, left), all applied but the last in the commit
  that records this note. The majors change what is built: re-review (`engine-practice` rule 6).
- 2026-12-12: re-review of the amendments (`183b0908`): approve after amendments; no blocker or
  major, one medium (the push check's item id from the message, which the merger can edit: now
  from the gate finalize's `WingFoil-Element` trailer among the commits the pull request brings,
  cross-checked with the message's title, a test of a message naming another item, the reading
  sent to the approver with this body, dl-019), two minor (the personas' file cited; the new
  branch's range left to the Design) and one nit (no change needed), applied in the commit that
  records this note. No fix changes a decision beyond the reading sent to the approver: no
  further re-review (`engine-practice` rule 6).
- 2026-12-12: the approver's rulings on the two readings sent with this body (dl-019), in chat,
  "Sì, come raccomandi": the presets' profiles are "Code reviewer" (`pull-request`) and "Team
  developer" (`kanban-pull-request`), `04_personas.md` §2's adoption profiles, in place of
  plan-108's "Small team on GitHub"; the push check reads the item's id from the gate finalize's
  `WingFoil-Element` trailer among the commits the pull request brings, cross-checked with the
  merge message's title, a reading that tightens spec-004 §6.4. `pending → backlog` by the
  approver (`fbd964f0`).
- 2026-12-14: red (dl-018, dl-058 T3, T5) at `302f3dfe`, "Role: tester": the Design's red steps 1
  and 2, cases 1 … 15 of step 2 (case 16 waits for the approver's ruling on Open 1 and 2). On
  Node.js 22.21.0, `npm run build`, `npm run lint` exit 0, then `npm test`: 1917 tests, 1876 pass,
  41 fail, all on content or behaviour, none on a compile error:
  - `node --test dist/tests/pull-request-gate.test.js`: 15 tests, 15 fail, 15.8 s (the fixture,
    one repository composed from `with-kanban`, its task and bug driven by the pinned CLI, built
    once, a branch per case): the stub exits 1 with `pull-request-gate: not implemented`, so cases
    1, 2, 6, 10 and 13 fail on their exit code, the others on their message line;
  - `node --test dist/tests/pull-request-merge-pack.test.js`: 20 tests, 18 fail, 0.9 s: (1) the
    open and merge tokens of both subs and with-kanban's composed `forge.open_pr(to: trunk)` (the
    stub's tokens); (2) the fragment (`manual: true`); (3) no extra named in "Install and
    update"; (4) `global` without `pull-request-merge` and (5) the bindings `manual: true`, in each
    of the three examples; (6) the CI file's seven checks and the template's (stubs). The two
    tests of `gate` (`[agent.execute]`, no `approval:`) pass: the stub's `gate` phase is already
    as criterion 3 asks, only `open`'s and `merge`'s tokens are stubs;
  - the count tests the layout moves, 8, not the tester's (the build updates them, the Design's
    "counts that move"): `tests/check-packs.test.ts` "passes this repository" (`lint: checked 119
    files`, pinned 101); `tests/index.test.ts` "is up to date in this repository and in the golden
    tree" (`index: checked 10 files`, pinned 9); `tests/validate-2-run.test.ts`, six tests:
    "validates this repository", the `software`, `methodology/scrum`, `methodology/kanban` and
    `governance/feedback` validate tests and the publication run (`schemas: checked 13 files`,
    pinned 10, and the counts that follow).
- 2026-12-14: the approver's rulings on the Design's three open readings (dl-019), in chat, "Sì,
  entrambi", as recommended: (1) the item's id read from the title first, both the title and the
  `Implements:` line read, a pull request whose two name different items failing, a reading that
  tightens spec-004 §6.4; (2) a pull request bringing the gate finalizes of two items, and a merge
  commit of more than two parents, both failing; (3) the four schema fixtures of task-122 under
  `tests/fixtures/schema/pack/` that hold `integration_branch` read under criterion 9's exception,
  as they mirror spec-004 §3.5. The Design's case 16 is now the tester's.
- 2026-12-14: red of case 16 (dl-018, dl-058 T3, T5), "Role: tester", after the approver's rulings
  on Open 1 and 2: four tests under `16. two items` in `tests/pull-request-gate.test.ts`, the
  fixture adding a branch merging the task's and the bug's finalized branches, its pull request
  merged into `trunk`, and an octopus merge of the two (three parents). `node --test
  dist/tests/pull-request-gate.test.js`: 19 tests, 19 fail (the four new ones on their message
  line, the stub printing `not implemented`). The title and `Implements:` line naming two items
  asserts `the title names <a>, the Implements: line <b>`; the push bringing two finalizes `<sha7>:
  the gate's finalizes name <a> and <b>` (either order); the three parents `<sha7>: 3 parents, not
  one pull request's merge`. A pull request (not a push) bringing two finalizes has no line the
  Design fixes: the test asserts exit 1 and a `pull-request-gate: ` line naming both items, so the
  stub's line does not pass it.
- 2026-12-14: the build (`5ffd0c77`, the pack; `b7c94f44`, the counts): the stubs filled as the
  Design fixes them: `global: [pull-request-merge]`; spec-004 §6.1's bindings; `open`'s token
  `"forge.open_pr(to: {{integration_branch}})"` and `merge`'s `forge.merge_pr` in both subs, each
  phase's description (criterion 3) and the loops'; the directive's rules (criterion 4); the CI
  file, the template and the gate's script (Node.js, no dependency, the Design's interface, exit
  codes and messages); the README's written sections and `npm run index` rerun ("What it adds"
  now reads `pull-request-merge`: global). No red test changed. One reading the Design leaves
  open, for the approver: a pull request (not a push) bringing two items' gate finalizes reads the
  commits the pull request brings as `HEAD` not `refs/remotes/origin/<GATE_BRANCH>` when that ref
  is fetched (the CI's checkout fetches it; `GATE_BRANCH` is in the CI file's `env:`), and `HEAD`'s
  whole history otherwise (the fixture's case 16), its line `the gate's finalizes name <a> and
  <b>`, unprefixed. The counts (criterion 12, dl-018), measured on Node.js 22.21.0:
  - `tests/check-packs.test.ts` "passes this repository": `lint: checked` 101 → 119 files;
  - `tests/index.test.ts` "is up to date in this repository and in the golden tree": `index:
    checked` 9 → 10 files;
  - `tests/validate-2-run.test.ts` "validates this repository": schemas 10 → 13, lint 101 → 119,
    compositions 16 → 21, self-test runs 32 → 42; the publication run 32 → 42; the `software`,
    `methodology/scrum` and `methodology/kanban` overlays' compositions 20 → 25 and runs 40 → 50;
    `governance/feedback`'s 24 → 29 and 48 → 58; the titles name the pack, four presets and
    seventeen examples. `bindings-exit` (not pinned): 22 compositions, 44 runs.

  Results on Node.js 22.21.0: `npm run -s build` 0; `npm test` 1921 tests, 1921 pass, 0 fail
  (749 s; `pull-request-gate` 19 of 19, `pull-request-merge-pack` 20 of 20); `npm run lint` 0;
  `npm run check:packs` 0 (`lint: checked 119 files, 0 problems`); `npm run index -- --check` 0
  (10 files); `npm run validate` 0 (42 runs, 0 failed, `tolerance applied: none`); the overlays
  `software-exit`, `scrum-exit`, `kanban-exit` (50 runs each), `feedback-exit` (58) and
  `bindings-exit` (44), each 0 failed, `tolerance applied: none`; `validate:publication` 42 runs,
  0 failed; the golden tree 26 runs, 0 failed (its 0.2.2 tolerance as before); `npm run
  check:runs` 98 runs, 0 failed, no scenario of this pack and no change under `tests/fixtures/runs`
  or `src/` on the branch; `npm run check:pins` 0; criterion 11's `git diff --exit-code main --
  presets/classic-kanban.yaml presets/classic-scrum.yaml catalog.yaml CATALOG.md
  catalog-index.json llms.txt .github/` 0. No `W_WORKFLOW_UNBOUND_TOKEN` in any run.
- 2026-12-14: red of the build review's gate findings (dl-018, dl-058 T3, T5) at `32f64732`,
  "Role: tester", on the build at `382e91ab`: six tests under `the review's findings` in
  `tests/pull-request-gate.test.ts`. `node --test dist/tests/pull-request-gate.test.js`: 25 tests,
  21 pass, 4 fail. Red, as asked: (1) `GATE_BRANCH` set, `refs/remotes/origin/trunk` missing,
  exits 0 on a pull request (the head's whole history read) and, on a zero before's push, reaches
  the `gh` call (exit 2 on `gh api`), where both must exit 2 naming the ref; (2) a zero before's
  push in a clone whose `refs/remotes/origin/HEAD` names trunk, trunk's new commit a merge whose
  second parent has no finalize: `--remotes=origin` matches origin/HEAD, the range is empty, exit
  0 with nothing checked, where it must fail. Red too: (4) the zero before's push of a passing
  merge in the same kind of clone prints `push: 0 first-parent commits checked`, not 1, the same
  cause as (2), so the author's fix of (2) turns it green. Green now: (3) the bug's finalized
  branch merged into the approved task's branch fails with `no commit records …` for the task;
  (4) a pull request whose branch was updated from a trunk holding the bug's finalize passes, its
  range bounded by `origin/trunk`. Every gate run's PATH now holds only git, a `gh` that fails and
  Node.js, so that no case reaches a forge; the 19 earlier tests stay green on the build.
- 2026-12-14: independent build review (dl-017) of `382e91ab`: approve after amendments; no
  blocker; one major (the README and the directive offer a pull request of their own for the
  records after `merge`, which the gate and spec-004 §6.4 refuse: that path dropped, the direct push
  the protection allows kept), two medium (the README's two claims on the `gh` path, untested before
  task-128, softened with task-128 named, criterion 8; a `GATE_BRANCH` whose `origin` ref is missing
  read silently as the whole history, now exit 2), four minor (another item's finalize on the
  branch and the ranges bounded by `origin` untested; `refs/remotes/origin/HEAD` in a zero-`before`
  range, now excluded; a README sentence on CODEOWNERS for the gate's script and workflow) and two
  nits ("any methodology" now Scrum or Kanban; three mutations no test can reach, no change). Twenty
  mutations, fourteen caught; the four that matter are covered by the tester's findings
  `32f64732`. Red first and its markers checked; the red tests unchanged by the build; the counts
  per test as recorded. The author's open points: prefix-equal ids as one item, exit 2 on an
  unexpected or `gh` error and the descend check skipped with no approve are the Design's readings,
  no ruling needed; the commits a pull request brings go to the approver (below). The fixes change
  behaviour: re-review (`engine-practice` rule 6).
- 2026-12-14: the approver's ruling (dl-019), in chat, "Sì, come raccomandi": the commits a pull
  request brings are read as `HEAD --not refs/remotes/origin/<GATE_BRANCH>`, the whole history only
  when `GATE_BRANCH` is unset; a pull request bringing the gate finalizes of two items fails, a
  refusal spec-004 §6.4 does not name, following the ruling of 2026-12-14 on two items.
- 2026-12-14: the review's fixes (`d9d41f7c`), the tester's tests at `32f64732` unchanged: (1) the
  README's step 6 and the directive name one path for the records after `merge`, a direct push of
  commits no pull request created that the protection allows (a bypass actor, for example), the
  pull request of their own dropped; (2) the README's two claims on the push check's forge call
  say that it asks the forge, tested with a fake forge from task-128; (3) with `GATE_BRANCH` set, a
  missing `refs/remotes/origin/<GATE_BRANCH>` exits 2 naming the ref, on a pull request and on a
  zero `before`'s push, the whole history read only with `GATE_BRANCH` unset (the approver's
  ruling); (4) a zero `before`'s range excludes `origin/HEAD`. Found while fixing (4): `--exclude`
  matches the names `--remotes` lists without their `refs/remotes/` prefix, so the build's
  `--exclude=refs/remotes/origin/<GATE_BRANCH>` excluded nothing and the range of a new branch
  read empty; both patterns now drop the prefix (`origin/<GATE_BRANCH>`, `origin/HEAD`), which the
  tester's finding 4 (a zero `before`'s push, 1 commit checked) covers. (5) the README's step 6
  recommends a CODEOWNERS or required review of `scripts/pull-request-gate.mjs` and
  `.github/workflows/`; (6) "with `software` and Scrum or Kanban". On Node.js 22.21.0: `node
  --test` of `pull-request-gate` 25 of 25 and `pull-request-merge-pack` 20 of 20; `npm run lint`
  0; `npm run check:packs` 0 (119 files); `npm run index -- --check` 0 (10 files); `npm run
  validate` 0 (13 schemas, 119 files, 21 compositions, 42 runs, 0 failed, `tolerance applied:
  none`, no `W_WORKFLOW_UNBOUND_TOKEN`); `npm test` 1927 tests, 1927 pass, 0 fail (785 s).
- 2026-12-14: re-review of the fixes (`f857dcd3`): approve after amendments; no blocker or major;
  one medium (the README cited an internal task in two places and read as if the forge path were
  tested: now "a path the pack's checks do not yet cover", as the published packs cite no task id)
  and two nits (no integration branch with a `/` in the tests; `originRef`'s error class, near
  equivalent), the medium applied in `26224a88`, the nits not (git's behaviour checked by the
  reviewer; the exit code and message unchanged). The `--exclude` fix checked against git (prefix
  dropped, `origin/HEAD` excluded, a branch with `/`, glob names refused by the parameter's `match`
  and by git); seven mutations, six caught. The tester's tests unchanged by the fixes. The medium's
  fix is wording only: no further re-review (`engine-practice` rule 6). The code is frozen at
  `26224a88`.
- 2026-12-14: dl-039's checks on the frozen commit `26224a88` (criterion 13). Its own run
  49283690747 was cancelled by the push of `0994fafc`, whose diff from it is documentation-only
  (this file): branch CI 49283729401 `success`, `validate (22.21.0, 2)` 14 min 39 s, `validate
  (22.12.0, 2)` 13 min 19 s, `validate (22.12.0, 1)` 11 min 51 s, `validate (22.21.0, 1)` 11 min 14
  s, every job under 22 minutes; the shards' step times (less set-up, checkout, Node.js, cache,
  install, build and post steps) summed over both versions, shard 1 1344 s and shard 2 1637 s,
  17.9% of the larger, within plan-107 ruling C's 20%. From a clean worktree at `26224a88` on
  Node.js 22.21.0 after `npm ci` and `npm run build`: `validate:publication` (42 runs, 0 failed,
  `tolerance applied: none`), the golden tree in publication mode (26 runs, 0 failed) and
  `workflow list` exit 0. No clean clone (`src/matrix.ts` unchanged). The privacy check of the
  branch's diff (`repository-practice` rule 2, criterion 16): no local path, no session or personal
  text, no address but `.example` and `.invalid`, no secret; `GH_TOKEN` only as the workflow's
  token. Support claims (criterion 14), each against its check, as the build review lists them:
  the gate's pull request checks by cases 1 … 12 and 16, the composition by `validate` and
  `validate:publication`, the extras and bindings by the pack tests; the forge's path on a push
  stated as not yet covered by the pack's checks. This note is a documentation-only commit after
  the checks: no new run.
- 2026-12-14: the delivery: merged `--no-ff` on the approver's OK at `930dbb50` (after task-126's
  merge, no conflict; on Node.js 22.21.0 `npm test` 1931 tests, 1931 pass, 0 fail, and lint,
  `check:composition`, `check:pins`, `workflow list` exit 0); `main` pushed by the approver; its CI
  49325889838 `success` (`validate (22.12.0, 2)` 13 min 47 s, `validate (22.12.0, 1)` 13 min 26 s,
  `validate (22.21.0, 1)` 10 min 41 s, `validate (22.21.0, 2)` 10 min 14 s), Pages 49325890129
  `success`. The delivery criterion holds: `approved → done`.
