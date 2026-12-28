# WingFoil feedback inbox

Notes about WingFoil — defects, gaps and requests — found while working in this repository. WingFoil
reads this inbox at its retrospective and answers in its own repository (WingFoil dl-163); this
repository pulls the answer at its own sync.

## Rules

- One file per note, `F-<nnn>-<slug>.md`, never deleted and never renumbered; the format is WingFoil
  dl-163 R4: the frontmatter fields `id`, `title`, `kind` (`defect | gap | request`), `status`
  (`open | needs-info | captured | resolved | declined | duplicate`), `wingfoil_version` and
  `answered_by`, and a body stating what was observed and what was expected, reproducible with
  WingFoil alone (command, output, version).
- This repository writes `open`; `answered_by` and every other status are set only by the sync, from
  what WingFoil published.
- How notes are written, when the sync runs and what WingFoil cites are the rules of the
  `wingfoil-cli` directive of `governance/wingfoil-dogfood`
  (`.wingfoil/directives/built-in/wingfoil-cli.md`); the behaviours of the pinned WingFoil are in
  `docs/wingfoil-known-behaviours.md`, and a change of `schema/` produces a note (`schema-notes`,
  `.wingfoil/directives/custom/schema-notes.md`). The custom `inbox-sync` adds sync points and
  says what the sync reads (`.wingfoil/directives/custom/inbox-sync.md`, dl-057 N1, N3).
- If WingFoil's `COLLABORATION.md` refines the format, the next sync follows it.

**Source key:** `svc-018` — the `svc-NNN` id WingFoil assigns when it registers this repository
as a feedback source (WingFoil task-269); its full service id is
`svc-018-github-repository-wingfoil-templates-a-consumer-project-and-its-feedback-inbox`.
WingFoil cites a note as `<service id>/F-<nnn>@<sha>`, with the full service id and the full
sha of the commit it read (WingFoil `COLLABORATION.md` › Credit, task-271), for example
`svc-018-github-repository-wingfoil-templates-a-consumer-project-and-its-feedback-inbox/F-001@<full sha>`.

**Last sync:** 2026-12-01, at the pin bump to WingFoil 0.3.2 (plan-091 point 6, the first sync).
Read: the `v0.3.2` tag, commit `6de2e13c004bbf419acfa7dc4d98d5a7468cd693`, for the statuses, and
WingFoil's `main` at `c11189fcab886f451969ed16221c4600d0e7c978` for `answered_by`. Records read:
`retro-v0.3` › Consumer feedback (F-001 … F-031, inbox commit `bede69aa`) and, past the tag,
`rel-v0.4-planning-feedback-triage` (F-001 … F-042, inbox commit `a663618d`) with the elements
that cite this source. The approver's ruling (plan-091 point 6): each status is the one `v0.3.2`
publishes; an element filed after `v0.3.2` that answers a note still goes in its `answered_by`,
so F-016, F-020, F-026 and F-032 … F-041 stay `open` with an element named. `answered_by` holds
full element ids. Read beyond `COLLABORATION.md`'s table (plan-091 point 6):
- F-003 and F-008 are `declined` with `answered_by` empty, though dl-138 and dl-178 cite them.
- F-010 and F-017 are `resolved`: bug-144 and dl-149 shipped in `v0.3`. F-014 stays `captured`:
  dl-137's marker format is not released.
- F-012, F-022 and F-024 are `resolved` (`superseded`), with no element named.
- F-018 is `needs-info` with no question asked; answered in the note (task-117).
- F-033 has bug-442, which the v0.4 triage names as its answer, though bug-442 does not cite it.
- F-042 stays `open`: the v0.4 triage restates it, but no element records it.
- F-043 … F-052 were not read by WingFoil at `c11189fc`.

## Ledger

| Note | Title | Kind | Status | Answered by |
|---|---|---|---|---|
| [F-001](F-001-templates-are-compiled-typescript.md) | Templates are compiled TypeScript; there is no external template source | gap | captured | dl-138-wingfoil-consumes-templates-configurations-methodologies-and-directives-from-a-remote-versioned-source |
| [F-002](F-002-pack-model-orthogonal-axes.md) | Pack model: orthogonal axes instead of monolithic templates | request | captured | dl-138-wingfoil-consumes-templates-configurations-methodologies-and-directives-from-a-remote-versioned-source |
| [F-003](F-003-pack-versioning-and-advance-bundled-packs.md) | Pack versioning and the "advance bundled packs" release step | request | declined | |
| [F-004](F-004-remote-content-and-dl-031-integrity.md) | Remote content conflicts with dl-031 ("no digest, no manifest") | gap | captured | dl-138-wingfoil-consumes-templates-configurations-methodologies-and-directives-from-a-remote-versioned-source |
| [F-005](F-005-projects-need-a-lock.md) | Projects need a lock to make init reproducible and upgrades possible | request | captured | dl-138-wingfoil-consumes-templates-configurations-methodologies-and-directives-from-a-remote-versioned-source |
| [F-006](F-006-init-asks-one-question.md) | init asks one question; the vision asked for more | gap | captured | dl-138-wingfoil-consumes-templates-configurations-methodologies-and-directives-from-a-remote-versioned-source |
| [F-007](F-007-no-command-updates-configuration-after-init.md) | No command updates the configuration after init | gap | captured | dl-138-wingfoil-consumes-templates-configurations-methodologies-and-directives-from-a-remote-versioned-source |
| [F-008](F-008-no-lifecycle-stage.md) | No lifecycle stage: moving from demo to production is manual | request | declined | |
| [F-009](F-009-agent-first-overlay-depends-on-agent-work.md) | The agent-first overlay depends on v0.3/v0.4 agent work | request | captured | dl-177-capabilities-query |
| [F-010](F-010-first-packs-fix-scaffold-gaps.md) | The first packs fix known scaffold gaps | request | resolved | bug-144-kanban-template-includes-by-path |
| [F-011](F-011-memory-add-set-fills-only-id-tokens.md) | memory add --set fills only id tokens, so required fields cannot be set at creation | defect | captured | dl-197-whether-memory-add-fills-declared-frontmatter-fields-at-creation-beyond-the-id-pattern-tokens |
| [F-012](F-012-format-key-distinct-from-version.md) | Format key distinct from `version:` | request | resolved | |
| [F-013](F-013-migrate-and-capabilities-commands.md) | wingfoil migrate and wingfoil capabilities | request | captured | dl-177-capabilities-query |
| [F-014](F-014-agents-md-marker-format.md) | The base pack depends on the AGENTS.md marker format of dl-137's tech-spec | request | captured | dl-137-agents.md-replaces-claude.md-as-the-agent-instruction-file-wingfoil-maintains |
| [F-015](F-015-one-composer-for-packs.md) | One composer for packs, written in WingFoil-Templates and proposed to WingFoil | request | captured | dl-138-wingfoil-consumes-templates-configurations-methodologies-and-directives-from-a-remote-versioned-source |
| [F-016](F-016-phase-cannot-declare-its-method.md) | A workflow phase cannot declare the method it follows | gap | open | dl-227-a-workflow-phase-or-workflow-may-declare-the-method-it-follows-in-an-optional-method-key-and-the-method-s-practices-stay-spelled-out-as-phases-checks-and-produces |
| [F-017](F-017-pack-format-and-schemas-format-1.md) | The pack format and its schemas, format 1 (WingFoil-Templates spec-001) | request | resolved | dl-149-every-wingfoil-file-declares-its-format-in-a-format-key-distinct-from-version-an-absent-key-reads-as-format-1-and-the-format-is-bumped-only-on-a-backward-incompatible-change |
| [F-018](F-018-where-on-iterate-over-not-evaluated.md) | where: on iterate_over is declared but nothing evaluates it | gap | needs-info | |
| [F-019](F-019-built-in-directive-ids-not-readable.md) | WingFoil's built-in directive ids cannot be read without a project | gap | captured | dl-177-capabilities-query |
| [F-020](F-020-composed-configuration-must-satisfy-unexposed-schemas.md) | A composed .wingfoil/ must satisfy WingFoil's own schemas, which nothing exposes | gap | open | dl-228-wingfoil-publishes-the-schemas-of-every-file-it-reads-as-json-schema-generated-from-its-zod-schemas-in-the-npm-package-and-through-a-read-command |
| [F-021](F-021-runs-only-at-a-git-root.md) | WingFoil runs only at the root of a git repository | request | captured | dl-198-whether-commands-run-from-a-subdirectory-or-a-project-option-not-only-at-the-git-root |
| [F-022](F-022-submit-commits-uncommitted-body-edits.md) | memory submit commits uncommitted edits of the element's body in its own transition commit | defect | resolved | |
| [F-023](F-023-transition-commit-subject-does-not-name-the-transition.md) | The commit subject of memory submit does not name the transition | request | declined | |
| [F-024](F-024-illegal-transition-error-does-not-name-the-verb.md) | The illegal-transition error does not say which verb or state is expected | gap | resolved | |
| [F-025](F-025-no-verb-leaves-a-waiting-state.md) | No verb leaves a waiting state except deprecate | gap | declined | |
| [F-026](F-026-a-phase-has-one-role.md) | A workflow phase has one role, so the role cannot depend on the element | request | open | dl-229-a-workflow-phase-may-select-its-role-from-the-element-it-runs-on-so-one-sub-workflow-serves-elements-built-under-different-roles |
| [F-027](F-027-a-pinned-default-set-of-packs-at-init.md) | A pinned default set of packs at init, read from this repository's catalog | request | captured | dl-138-wingfoil-consumes-templates-configurations-methodologies-and-directives-from-a-remote-versioned-source |
| [F-028](F-028-stage-changes-as-pack-updates.md) | Stage changes as pack updates of the stage overlay, with no stage set verb | request | captured | dl-178-stage-change-as-a-pack-update |
| [F-029](F-029-packs-land-in-remote-with-the-lock.md) | Packs land in the remote asset class, mapped by pack-install and pinned by the lock | request | captured | dl-138-wingfoil-consumes-templates-configurations-methodologies-and-directives-from-a-remote-versioned-source |
| [F-030](F-030-selecting-a-preset-at-init-pinned-like-the-default-set.md) | Selecting a preset of this repository's catalog at init, pinned like the default set | request | captured | dl-138-wingfoil-consumes-templates-configurations-methodologies-and-directives-from-a-remote-versioned-source |
| [F-031](F-031-schema-71864edabdb1.md) | The pack schemas changed (sha256:71864edabdb1) | request | captured | dl-138-wingfoil-consumes-templates-configurations-methodologies-and-directives-from-a-remote-versioned-source |
| [F-032](F-032-no-way-to-suspend-a-workflow-instance.md) | No way to suspend a workflow instance and resume it later | request | open | dl-224-a-state-machine-may-declare-a-waiting-side-state-off-its-forward-sequence-entered-with-memory-park-and-left-with-a-resume-verb-so-a-plan-can-be-parked-and-still-close-from-active |
| [F-033](F-033-no-verb-closes-a-plan-that-is-not-an-instance.md) | No verb closes a plan that is not a workflow instance | gap | open | bug-442-an-approval-step-of-a-sub-workflow-run-by-a-hand-opened-phase-plan-can-be-recorded-only-by-a-hand-commit-no-verb-addresses-the-phase-plan |
| [F-034](F-034-a-memory-add-action-s-arguments-are-dropped.md) | The command offered for a memory.add action drops every argument but type | gap | open | bug-490-the-command-workflow-next-offers-for-a-memory.add-action-keeps-only-the-type-and-silently-drops-the-action-s-other-arguments |
| [F-035](F-035-packs-cannot-declare-mcp-servers.md) | Packs cannot declare MCP servers for the agents WingFoil launches | request | open | dl-230-a-pack-may-declare-mcp-servers-that-agent-execute-passes-to-the-agent-beside-wingfoil-s-own-enabled-per-role-and-phase-with-environment-variable-names-only-and-logged-with-the-run |
| [F-036](F-036-no-verb-restructures-memory.md) | No verb moves, renames or supersedes an element, and nothing lists the elements that cite one | request | open | dl-225-memory.yaml-declares-typed-relations-between-elements-so-a-type-can-require-references-the-traceability-chain-a-relation-can-drive-a-transition-fixes-supersedes-and-a-read-lists-the-elements-that-cite-an-id, dl-226-verbs-that-move-rename-or-retype-an-element-and-import-records-from-another-repository-each-in-one-audited-commit-that-keeps-the-element-s-history-and-approvals |
| [F-037](F-037-an-iterate-over-phase-is-closed-by-a-later-phase.md) | An iterate_over phase is closed by a later phase, so a candidate added afterwards never runs | request | open | dl-218-amend-spec-017-4.7-so-an-iterate-over-phase-can-stay-open-for-later-candidates-and-a-completed-iteration-never-returns-to-the-frontier |
| [F-038](F-038-workflow-start-fills-workflow-and-phase-only-from-declared-tokens.md) | workflow start fills a plan's workflow and phase only from the tokens its type's id_pattern or path declares | request | open | bug-491-workflow-start-fills-the-plan-s-workflow-and-phase-only-when-the-plan-type-s-id-pattern-or-path-declares-them-as-tokens-leaving-a-numbered-plan-in-draft |
| [F-039](F-039-a-completed-iteration-s-step-returns-when-another-element-matches-its-where.md) | A completed iteration's step returns to the frontier when another element matches its where | request | open | dl-218-amend-spec-017-4.7-so-an-iterate-over-phase-can-stay-open-for-later-candidates-and-a-completed-iteration-never-returns-to-the-frontier |
| [F-040](F-040-a-produces-entry-naming-a-directory-without-a-trailing-slash-is-never-satisfied.md) | A produces entry naming a directory without a trailing slash is never satisfied, and nothing says so | gap | open | bug-492-workflow-list-reports-nothing-for-a-produces-entry-naming-a-directory-without-a-trailing-slash-which-can-never-be-satisfied-nor-for-a-phase-role-no-member-holds-and-no-agent-executes |
| [F-041](F-041-a-phase-role-that-no-member-holds-and-no-agent-executes-is-accepted-silently.md) | A phase role that no member holds and no agent executes is accepted, and nothing says so | gap | open | bug-492-workflow-list-reports-nothing-for-a-produces-entry-naming-a-directory-without-a-trailing-slash-which-can-never-be-satisfied-nor-for-a-phase-role-no-member-holds-and-no-agent-executes |
| [F-042](F-042-memory-reject-leaves-a-state-over-its-wip-limit-and-nothing-says-so.md) | memory reject leaves a state over its WIP limit, and nothing says so | request | open | |
| [F-043](F-043-a-frontmatter-field-cannot-be-declared-a-reference-to-an-element-of-a-type.md) | A frontmatter field cannot be declared a reference to an element of a type | request | open | |
| [F-044](F-044-a-gate-s-approval-is-offered-and-taken-before-the-phase-that-owns-it.md) | A gate's approval is offered, and taken, before the phase that owns it | request | open | |
| [F-045](F-045-workflow-status-heads-elements-waiting-at-a-gate-ungated-elements.md) | workflow status heads elements waiting at a gate "ungated elements" | request | open | |
| [F-046](F-046-an-identity-outside-dna-yaml-team-starts-workflows-and-moves-elements.md) | An identity outside dna.yaml's team starts workflows and moves elements | request | open | |
| [F-047](F-047-schema-2836141582da.md) | The pack schemas changed (sha256:2836141582da) | request | open | |
| [F-048](F-048-a-second-run-of-a-self-creating-workflow-names-its-plan-after-the-open-first-run-s-element.md) | A second run of a self-creating workflow names its plan after the open first run's element | gap | open | |
| [F-049](F-049-the-refusal-to-adopt-an-owned-element-names-workflow-transfer-a-command-that-does-not-exist.md) | The refusal to adopt an owned element names workflow transfer, a command that does not exist | defect | open | |
| [F-050](F-050-a-frontmatter-field-cannot-declare-the-values-it-allows.md) | A frontmatter field cannot declare the values it allows | request | open | |
| [F-051](F-051-a-workflow-phase-cannot-bind-a-directive.md) | A workflow phase cannot bind a directive | request | open | |
| [F-052](F-052-a-directive-that-no-role-binds-and-no-step-names-raises-no-warning.md) | A directive that no role binds and no step names raises no warning | request | open | |
| [F-053](F-053-the-state-walk-does-not-apply-the-transitions-after-memory-add-in-a-phase.md) | workflow list's state walk does not apply the transitions after memory.add in the same phase | defect | open | |
| [F-054](F-054-a-main-bound-to-an-element-its-own-run-creates-cannot-be-started.md) | A main bound to the element its own run creates cannot be started | gap | open | |
| [F-055](F-055-a-main-s-last-phase-with-no-action-reads-complete-early-and-workflow-end-refuses-a-plan-without-waiting.md) | A main's last phase with no action reads complete before its work, and workflow end refuses a plan with no waiting state | gap | open | |
| [F-056](F-056-an-iterate-over-include-cannot-take-a-new-element-the-step-that-creates-it-never-reads-created.md) | An iterate_over include cannot take a new element: the step that creates it never reads created | gap | open | |
| [F-057](F-057-a-sub-s-step-stays-finalizable-on-an-element-that-has-left-its-main-s-where.md) | A sub's step stays finalizable on an element that has left its main's where | defect | open | |
| [F-058](F-058-schema-3529bc0148ff.md) | The pack schemas changed (sha256:3529bc0148ff) | request | open | |
| [F-059](F-059-a-run-binding-s-args-patterns-are-neither-required-per-placeholder-nor-applied.md) | A run binding's args patterns are neither required per placeholder nor applied | defect | open | |
| [F-060](F-060-agent-execute-takes-no-text-so-a-request-to-the-agent-has-no-way-in.md) | agent execute takes no text, so a request to the agent has no way in | request | open | |
| [F-061](F-061-a-member-s-handles-entry-needs-the-forge-s-numeric-account-id-beside-the-login.md) | A member's handles entry needs the forge's numeric account id beside the login | request | open | |
| [F-062](F-062-memory-history-reads-an-operation-and-its-approver-from-the-commit-message-alone.md) | memory history reads an operation and its approver from the commit message alone | defect | open | |
| [F-063](F-063-a-symbolic-link-in-wingfoil-is-followed-and-a-line-that-does-not-parse-is-printed.md) | A symbolic link in .wingfoil/ is followed, and a line that does not parse is printed | defect | open | |

## Context

These notes were first kept in one file, `X_wingfoil-templates-notes.md` (versioned in task-009,
split in task-010); its notes T1–T18 are F-001–F-018, each saying so on its first line.

**Origin.** WingFoil-Templates was opened on 2026-10-01 to become the official, live source of
WingFoil templates. T1–T14 come from the design discussion held before any implementation, and from
an analysis of WingFoil at commit `30f06016` (`v0.2.2-1778-g30f06016`, v0.3 in development, wave 1);
their references point into the WingFoil repository at that commit. A first attempt at this
repository skipped phases of its own `sw-life-cycle`; it is kept on the branch
`archive/draft-2026-10-05`, and `main` restarted from the WingFoil configuration commit `539e943`.
The ids the old inbox cited from that attempt — `dl-001`, `dl-002`, `dl-003`, `spec-001`, `pack-*`,
`task-001`, `prel-001`, and the files `catalog.yaml`, `compat.yaml`, `schema/`, `packs/` — existed
then only on that branch, as unapproved drafts; most have since been recreated on `main` through the
workflows, with their own content.

The old inbox was meant to be read at WingFoil's next `retrospective` (`additional-points` phase)
and `release-planning` (v0.4, the release that already carries P4.18–P4.20 and the "methodology
packs" idea, `docs/04_memory/planning/rl-v1/minor-v0.4.md:45-50`).

**Decisions taken by the approver on 2026-10-05**, the inputs these notes assume:

| # | Decision |
|---|---|
| D1 | The AI-agent variants of the methodologies are an **overlay** (`team-mode`), applied on top of any methodology, not separate methodology packs. |
| D2 | The lifecycle **stage** axis uses the full scale: `prototype` → `mvp` → `production` → `maintenance` → `sunset`. |
| D3 | Every **pack has its own semver**. The base packs **stay bundled in the npm package** as offline fallback. **Before each WingFoil release, WingFoil advances its bundled packs to the newest version published on WingFoil-Templates** (F-003). *Superseded on 2026-10-13 by this repository's dl-021 R1 (WingFoil dl-138 Action 3): no bundled packs; see F-027.* |
| D4 | First scope of WingFoil-Templates: methodologies `scrum`, `kanban`; overlay `team-mode/agent-first`; phase methods `inception/lean-inception`, `specification/bdd-sbe`; blueprints `web-service`, `cli-library`; stages `prototype`, `production`, plus the transition between them. |
| D5 | The WingFoil-side changes go through WingFoil's own process (these notes → retrospective/planning), not as direct edits from this repository. |
| D6 | A pack's compatibility contract is the **file formats** its content is written in plus the WingFoil **capabilities** it needs, not a hand-written range of WingFoil versions; a `compat.yaml` maps each WingFoil release to the formats it reads and the capabilities it provides, and the range is computed from it. Before WingFoil 1.0, one living line per pack; from 1.0, lines N and N-1 for a declared window. Depends on F-012 and F-013. (Recorded on `main` as dl-002.) |

**WingFoil counterpart found on 2026-10-05:** dl-138 (WingFoil consumes templates from a remote,
versioned source; `ready`, release v0.4) decides the direction these notes assume. Its questions map
onto them: Q1 ↔ F-005, Q2 ↔ F-007, Q3 ↔ F-007 and this repository's `pack-authoring` directive, Q4 ↔
F-004, Q5 (release v0.4) ↔ the open question below. Beyond dl-138 the notes add the axes model
(F-002), versioning by format and capability (D6, F-012, F-013), stages and transitions (F-008), and
the bundled-pack release step (F-003).

**Open questions for WingFoil's planning** not tied to a single note (the others are in F-003,
F-004, F-005, F-007, F-008):
- Which packs are bundled as fallback: exactly the D4 set, or only `scrum` + `kanban` + the
  `prototype` stage? *Superseded on 2026-10-13 by dl-021 R1: no bundled packs; the default set
  at `init` is F-027.*
- Which release: everything in v0.4 alongside P4.18–P4.20, or `stage` and `upgrade` in a later
  minor?
