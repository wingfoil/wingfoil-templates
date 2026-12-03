# WingFoil known behaviours

*Checked against:* `wingfoil@0.3.2`

The behaviours of the pinned WingFoil this repository works with, as the `wingfoil-cli` directive
of `governance/wingfoil-dogfood` asks (its rules 2 … 5): one row per entry, its id never reused,
re-checked at every bump of the pin.

## Known behaviours

Rechecked on 0.3.2 at the pin bump (plan-091, task-112): W-01 (0.3.x reads the `format:` key; the
compatibility matrix still tolerates 0.2.2's warning, `src/matrix.ts`) and W-08
(`E_WORKFLOW_INCLUDE_UNRESOLVED`) removed as fixed; W-06 removed, an illegal transition now naming
the attempted move and its reason; W-15 … W-18 added. W-19 added at the adoption of the released
packs (task-115), and the table moved here from the custom `wingfoil-cli` 1.8, removed for the
pack's (dl-055 Q6); W-07, W-09, W-16 and W-18 restated for the adopted configuration. W-20 and
W-21 added and W-18 restated at the first engine run (task-118, dl-058 T8). Numbers are not
reused. 0.2.2 can no longer read this repository's `.wingfoil/` (typed `produces`,
task-112); the matrix still runs it on composed packs (W-12).

| # | Behaviour | How to work with it | Note | WingFoil element |
|---|-----------|---------------------|------|------------------|
| W-02 | `memory add --set` fills only tokens of the id pattern or path; any other field is refused (`memory type '<type>' has no token {<name>}`). | Fill the other fields by editing the draft, and commit before `submit`. | F-011 | |
| W-03 | `memory approve` and `memory reject` require `--reason`. | Every command handed to the approver carries `--reason "…"`. | | |
| W-04 | `memory submit` commits edits of the element that were not committed, and says so in the commit body (`Carries content: …`). | Commit the body by hand, with its own message, before `submit`. | F-022 | |
| W-05 | Two `submit`s of one element produce commits with the same subject. | Read the state from the frontmatter or from `memory history`, not from the subject. | F-023 | |
| W-07 | No verb leaves a `waiting` state except `deprecate`, or `park` along a `returns:` edge the type declares. | This repository declares no `waiting` state of its own: `plan`'s composed `waiting: [active]` is removed by an override (dl-055 Q4, task-115); the composed ones of `adr` (`accepted`) and `tech-spec` (`approved`) are kept, left by `deprecate`. | F-025 | |
| W-09 | `where:` on an `iterate_over` phase: 0.3.x deduces selections in `workflow status`, but no engine run of this repository's `iterate_over` phases has checked it. | Select the iterated elements by reading their frontmatter until the first engine run of such a phase (`engine-practice` rules 1 and 3). | F-018 | |
| W-10 | Every command needs the working directory to be the root of a git repository (`E_NO_GIT_ROOT`, `E_NOT_AT_GIT_ROOT`). | Run from the repository root; around a composed `.wingfoil/`, `git init` a scratch directory first. | F-021 | |
| W-11 | WingFoil's built-in directive ids are readable only from a project `wingfoil init` scaffolded (0.3.2 writes their files in `.wingfoil/directives/built-in/`). | `src/wingfoil-builtins.ts` keeps a copy, re-read from `init` at every pin bump (task-112: the same six on 0.3.2). The compatibility matrix reads each release's built-in directive files from that release's own `init` (bug-010, task-075). | F-019 | |
| W-12 | The validation rules of the files WingFoil reads live only in its loaders. | Run the real WingFoil on every composed configuration: the compatibility matrix installs each release it selects from its committed lockfile under `src/matrix/wingfoil-<version>/` (task-011), never the governance pin. | F-020 | |
| W-13 | A phase has one `role` (a string); a list is refused with `E_VALIDATION`. | A loop whose role depends on the element exists once per role: `tooling-delivery` beside `kanban-delivery` (bug-001), checked against each other at every change. | F-026 | |
| W-14 | `memory add` numbers a `{n}` id from the highest number on every ref it sees (branches, worktrees' branches, remote-tracking branches; a gap is not reused); a number on no ref (another clone's unpushed branch, a reservation written only in prose) is not seen. | Check the printed id. For a number held where no ref shows it, add `<prefix>-<n>-placeholder.md` to the type's directory for the command, then remove it, never committed. | | task-128, bug-087 |
| W-15 | The CLI reads the configuration and Memory as committed at `HEAD`, not the working tree (0.2.2 read the working tree): `workflow list`, `status` and `next`, every Memory transition, `memory add --type` (the committed `memory.yaml`), `directive remove`; `submit` still carries the element's uncommitted edits (W-04). | Commit, then check: the check after every commit under `.wingfoil/`, `docs/memory/` or `docs/plans/` reads what was committed; an uncommitted edit is never checked. | | task-247, task-311 |
| W-16 | `workflow list` warns on this repository's configuration: prose `checks` tokens with no binding; the exit states of the delivery loops and `pack-release-cycle` › `approve-publication`, which its state walk cannot deduce; the untyped CHANGELOG `produces` (14 warnings before the adoption, 11 after it, task-115). | Read them against `engine-practice`'s known-noise list (dl-056 E7); a new warning is a finding. | F-053 | |
| W-17 | A main bound to an element cannot be started when its run creates that element (`workflow start` needs `--element <type>:<id>` of an existing one); an `include` binds the sub's element to the phase. | `pack-release` and `pack-cycle` › `first-release` run `pack-release-cycle` by hand, without an include (task-112, the approver's ruling of 2026-12-01). | F-054 | |
| W-18 | 0.3.x adds verbs: `workflow start`, `finalize`, `end`, `adopt`, `create`, `remove` and `rekey`; `memory add --workflow`/`--step`; `memory park`; `memory amend` (approver-gated, only for a type `memory.yaml` marks `amendable`: seven since the adoption, the packs' types). This repository uses `workflow finalize` and `memory add --workflow`/`--step` since its first engine run (plan-095); `workflow start` leaves a plan's `workflow` and `phase` empty (F-038), and `workflow end` cannot close its plans (W-21). | `engine-practice` rules the engine way of working since the adoption: the runs its rule 1 lists go on the engine, the others are hand-run with its rule 3's mapping; a pending document is still amended by a hand commit ("amended while pending"), and workflow files are edited by hand (`wingfoil-cli` rule 2's entry). | | |
| W-19 | No verb merges a composition into an existing `.wingfoil/` (F-007), nor moves elements to another type's machine (F-036): the adoption of the packs' composition and its migration are hand edits. | Compose with `npm run compose` from the packs' tags, write `.wingfoil/`'s YAML files from the composition plus the additions and overrides `composition.yaml` records, each with its decision, and check them with `npm run check:composition` after every commit; move the states with `npm run migrate:states` (a dry run, then `--apply` by the approver, task-115). | F-007, F-036 | |
| W-20 | A `main` phase with no action whose `produces` exist before the run reads complete as soon as the phase before it is: `governance-evolution` › `apply` (`.wingfoil/`, `AGENTS.md`) reads complete at `approve`, before its task, and `workflow finalize` then refuses it ("no next step"). | Read as `workflow status` noise until the plan's close (`engine-practice` rule 9's table); `apply`'s task runs under the run's plan as usual (dl-058 T8, task-118). | F-055 | |
| W-21 | `workflow end` refuses a plan whose type has no `waiting` state ("illegal transition active -> (none)"): this repository's `plan` has none (dl-055 Q4's override, W-07). | A plan, an engine run's included, closes by `memory submit` (`active → done`), which also ends the run in `workflow status` (`engine-practice` rule 1; dl-058 T8, task-118). | F-055, F-033 | |
