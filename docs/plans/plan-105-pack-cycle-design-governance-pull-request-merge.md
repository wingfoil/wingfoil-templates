---
id: plan-105-pack-cycle-design-governance-pull-request-merge
type: plan
title: "pack-cycle design: governance/pull-request-merge"
status: active
workflow: "pack-cycle"
phase: "design"
tags: ["packs","pull-requests","governance","spec","W17"]
---

## Context

The `design` phase of `pack-cycle` (v10) for `governance/pull-request-merge` (F4.12), whose charter
`pack-governance-pull-request-merge` is `accepted` (plan-104, `1e673a2d`). The phase is optional in
`pack-cycle` and **required** here (dl-049 D4): the pack needs mechanisms the format does not have,
a bindings fragment (spec-001 O4, "a pack that needs bindings reopens it") and a kind for the files
the project adds beside the README. No task of the pack is opened before the tech-spec is approved.
It settles the register's row "The `design` phase of `governance/pull-request-merge`" (plan-104 ›
close).

**What this plan produces:**
- a new tech-spec, `spec-004`, `approved`, answering the charter's Open points 1 … 5 and the kinds
  dl-049 D4 asks for, with a section "Amendments to spec-001";
- the probes on the engine that back its answers (step 2), recorded here;
- dl-049 D4's WingFoil feedback note, with plan-104 step 2's finding (iii);
- the amended text folded back into spec-001 once spec-004 is approved (dl-020);
- the rows it leaves owed: the tooling that implements the amendment (the schema, the composer, the
  lint), before the pack's `author` phase, as plan-075 was before `governance/feedback`'s.

**Hosting.** `pack-cycle` stays hand-run (`engine-practice` rule 3, W-17): the plan is added with
`memory add`, its fields edited, its stage-close log recording the phase, the evidence of each
`produces` and the gate it waits on. The phase's role is `architect`; its actions are
`memory.add(type: tech-spec)` and `memory.submit`, and the approver closes it (`approval: { by_role:
approver }`). A tech-spec follows `defaults`: `draft → pending` (gate) `→ approved`. The plan runs
on branch `pack/governance-pull-request-merge-design`, from `main` at the commit that submits it.

**Preconditions, met.** The charter is `accepted`, with its Open points and plan-104's rulings and
step 2 run. spec-001, spec-002 and spec-003 have no open erratum. A copy of plan-104's untracked
draft overlay is kept outside the repository for step 2's probes (it is rebuilt from the charter if
lost). WingFoil 0.3.0 and 0.3.2 are in the matrix cache.

**`main`'s CI before this plan** (`repository-practice` rule 3): run 48586433311 on plan-104's merge
(`7561b77d`) `success` (plan-104's note); the push of plan-104's close (`0fdd08f8`), run
48597718193, read and recorded in the Execution Notes before `submit`.

**What WingFoil 0.3.2 offers, read in its installed code** (`dist/workflow/bindings.js`,
`dist/core/workflow-diagnostics.js`, `dist/core/workflow-next.js`, `dist/core/loaders.js`):
- `.wingfoil/workflows/bindings.yaml` is a WingFoil file kind at format 1 (WingFoil dl-153), read
  by the loader: `actions` and `checks` map a token name to exactly one of `run` (an argument
  vector, never passed to a shell) or `manual: true`; `collections` holds named lists. Each `{…}`
  placeholder must be a whole `run` element (`E_BINDING_PARTIAL_INTERPOLATION`); `args` patterns
  must compile, but 0.3.2 neither requires one per placeholder nor applies them. A built-in token
  (`memory.*`, `<type>.set_state`, `agent.*`, …) cannot be rebound (`E_BINDING_BUILTIN_TOKEN`).
- An action bound `manual: true` or `run` resolves as bound: no `W_WORKFLOW_UNBOUND_TOKEN`. Nothing
  runs a binding in v0.3 (`workflow show` and `workflow next` display it; the v1.0 engine executes,
  dl-049 Q7). `workflow next` fills a whole `{name}` element from the token's `name:` argument as
  written in the workflow; any other placeholder is shown as written.
- The file is one per project; the composer writes none today, and this repository has none.
- `wingfoil memory history <id> --format json` prints an element's audit trail (each commit's
  operation, states, approver and reason; commits with no `wf()` operation listed with operation
  `null`): the gate script's input (dl-049 D5, Q4 (a)).
- `pack.yaml`'s `contents.fragments` allows `dna`, `roles`, `memory` and `mcp`; `compat.yaml`'s
  `kinds` and `catalog.yaml`'s `pack_format` are closed lists (`schema/`).

**No wave opens here** (dl-020): the tech-spec this plan writes is approved inside it, and its
amendments to spec-001 are folded back before the close (point 9).

**Inputs read first.**
- dl-049 (D2, D4 … D7, Q3, Q4, Q6, Q7); dl-012 D8 and plan-074 (the precedent: a tech-spec with
  amendments to spec-001); dl-017 … dl-021; dl-024 (the `mcp` kind, a provisional fragment kind);
  dl-032 E2 … E4; dl-037.
- The charter `pack-governance-pull-request-merge` (Ships, Adaptations, Compatibility, Acceptance,
  Open points); plan-104 (rulings, step 2).
- spec-001 §5, §6.1, §6.4, §6.5, §7.2, §7.6 … §7.8, §8, §12, §13, §16 O4, §17, §18; spec-002 §2;
  spec-003 (its shape).
- WingFoil 0.3.2's bindings module and loader rows (`E_BINDING_*`); its spec-003 Layer 3 as the
  module cites it.

## Proposed outline (ruled by the approver before `submit`)

Each point with a recommendation.

1. **The element and its scope.** A new tech-spec, `spec-004` (proposed title: "Pack bindings and
   the files a project adds"), with a section "Amendments to spec-001" folded back after approval
   (point 9), as plan-074 did with spec-003. It answers the charter's Open points 1 … 5 and the
   kinds dl-049 D4 asks for: D2's files (the gate's CI file, its script, the pull request template)
   and D3's (the conversation pack's listener, a CI file, and its forge adapter manifests). For D3,
   spec-004 settles **the kind only**: the listener's file is of the kind point 4 fixes; the forge
   adapter manifests, "on the model of the agent adapters" (one file per adapter), are a
   **provisional asset kind**, `forges/<name>.yaml` copied whole (§7.6), one owner per file, its
   name and folder WingFoil's to fix, carried by the feedback note (point 7). As for `mcp` (§7.8),
   no pack can ship a kind no release reads (§12's range would be empty): the conversation pack's
   first version ships no adapter until a WingFoil release reads the kind, which dl-049 D3 and Q7
   (a) then meet with the README's interim. The `handles` field of `team.members` is WingFoil's
   `dna`, a requirement of the same note. Their content is the conversation pack's charter (dl-049
   D8). The alternative, an amendment of spec-001 alone, would put the GitHub bindings and the
   gate's contract in the format: not proposed.
2. **The bindings fragment** (Open point 1, spec-001 O4 reopened).
   - **Recommended (a):** a pack may ship `fragments/bindings.yaml`, WingFoil's
     `workflows/bindings.yaml` kind (format 1): `actions` and `checks` only, no `collections`. The
     composer writes `.wingfoil/workflows/bindings.yaml` from the composed packs' fragments, in
     composition order. **One owner per token:** a second pack binding the same token fails the
     composition (§7.8's rule for `servers`); a pack may bind only tokens its own workflows use and
     never a built-in one (`E_BINDING_BUILTIN_TOKEN`). This departs from dl-049 Q3 (a)'s wording,
     "merged like `roles.yaml`": a binding is one value per token, which no union can merge, so two
     values conflict; the approver rules the departure here. `run` vectors keep WingFoil's rule
     (whole placeholders); spec-004 also requires an `args` pattern per placeholder, checked by the
     lint, since 0.3.2 does not. §8's parameters may stand in a `run` element only as a whole
     quoted scalar, and only parameters whose value is checked against a pattern with no `{`, `}`
     or space (§8.1 gains the constraint; §18 checks it).
   - **The project's own bindings.** The composed file is generated, as `workflows.yaml` is (§7.7),
     and never edited. Recommended (ii): the composer takes a new input, the project's own
     `bindings` map (§17 gains it; a preset never carries one, §15), which is merged last, outside
     §7.2's merge of fragments (the one exception spec-004 states): in `actions` a project entry
     **replaces** a pack's binding of the same token, as a `custom/` file stands over a pack's; in
     `checks` it never replaces a pack's binding, which would loosen a gate; in either it may bind a
     token no pack binds. The composer prints a notice naming each replaced token (§17). This is how
     a project adapts the pack to its forge (the charter's Adoption). (i), the composer refusing to
     overwrite a `bindings.yaml` it did not write, would bar every project that binds a token from
     adopting the pack, and §17 writes no lock to tell the files apart: not proposed.
   - **`pack.yaml` format 3** (§5): `contents.fragments` gains `bindings` and `contents` gains
     `extras` (point 4), which a format-2 reader cannot read, so the bump is made for readers, as
     format 2's was; `schema/pack.v2.schema.json` frozen; `catalog.yaml`'s `pack_format` gains 3,
     the catalog's own format decided by spec-004 (§5, §11). A pack moves to format 3 only when it
     ships the fragment or `contents.extras` (a major for a published pack, `pack-semver`);
     `governance/pull-request-merge`, unpublished, is written at format 3. The alternative, the
     fragment in format 2, breaks §5's rule for every format-2 reader: not proposed. The schema
     change and its `--schema` note are the tooling plan's (point 10, `schema-notes` rule 1).
   - **`formats`** gains the kind `bindings: 1`; `compat.yaml`'s `kinds` and each release's
     `reads` gain `bindings`; §12's computed range takes the oldest release that reads
     `workflows/bindings.yaml`, which step 2 checks on 0.3.0.
3. **The pack's bindings** (Open point 1; dl-049 D7, Q6 (a)).
   - **Recommended:** `forge.open_pr` and `forge.merge_pr` bound with `run` vectors over GitHub's
     `gh` (`gh pr create --base {to} --head {from} --title {title}`; `gh pr merge {pr} --merge`),
     each placeholder with its `args` pattern, so the warning disappears. The integration branch
     reaches `{to}` through the workflow token (the action a double-quoted scalar,
     `"forge.open_pr(to: {{integration_branch}})"`, §8.2; the token writes no `from:`, so `{from}`
     shows as written: `author` amends the charter's token); the item's branch, its title and the
     pull request's number have no source in 0.3.2 and show as placeholders until WingFoil's token
     family fills them (point 7). `--merge` is written in the vector, so no `method` placeholder
     exists and a squash or rebase is never offered. WingFoil runs neither before its v1.0 (dl-049
     Q7): until then the phase's role runs the command and records the step with `workflow
     finalize`, as plan-104 step 2 did.
   - **Parameters:** `integration_branch` (default `main`), a branch name checked against
     `^[A-Za-z0-9._/-]+$` (a value with `,`, `)` or a space would break the token's arguments). The
     item branch's name, which the charter's Open point 1 lists, is **not** a parameter: it differs
     for every item, so it is a run value, WingFoil's token family (point 7). Another forge is a
     project's own binding set (point 2 (ii)) or a later version of the pack's fragment; no
     parameter names the program, since the arguments are `gh`'s.
   - **(b):** both tokens bound `manual: true`: no warning, no command shown; the commands in the
     README. Simpler, but the binding then says nothing a v1.0 engine can run: not proposed.
4. **The files a project adds** (Open point 2; dl-049 D2, D3).
   - **Recommended (a): an `extras/` directory** in the pack: files the composer **never writes**
     and never substitutes (§8.2's list gains them beside README and CHANGELOG, since a CI file
     holds GitHub's `${{ }}`), listed in `pack.yaml` (`contents.extras`, format 3), covered by the
     digest (§13 hashes every file) and by the lint (layout, no secret, §18). Their stored names
     follow §6.1 (no segment starts with `.`: `extras/github/workflows/<name>.yml`), and the README
     names each file's target path (`.github/workflows/<name>.yml`,
     `.github/pull_request_template.md`, a script path), copied by the adopter following the
     README's procedure (spec-002 §2.3). The pack ships the gate's CI file, its script and the pull
     request template there; the conversation pack's listener later. WingFoil reads none of them,
     so no WingFoil kind and no `formats` entry.
   - **(b):** the composer writes them to the project's paths: a composer that writes outside
     `.wingfoil/`, into the project's own files (`custom/` is never a pack's, `pack-authoring`):
     not proposed.
   - **(c):** README excerpts only: no digest, no lint, no fixture can run them: not proposed.
   - **The gate script's contract** (spec-004, not spec-001): input the pull request's head and the
     item's id (from the title or the template's `Implements:` line); it reads `wingfoil memory
     history <id> --format json` at the head and fails unless the item's last state change is the
     approve to the type's approved state, followed by the `gate` step's finalize, and unless the
     item is still in the main's `where` (plan-104 step 2's ruling); commits with operation `null`
     are skipped. The CI file checks out the head commit with full history, not the merge ref, and
     makes a squash or rebase merge visible (a check on the integration branch's push, and the
     branch protection; D2). Its language is `author`'s; it calls only the pinned CLI and `git`.
5. **The governance check** (Open point 3, dl-049 D5): spec-004 records that the script moves to a
   rule of WingFoil's governance-check verb (Q4 (b)) when a release ships it, the CI file then
   calling the verb; nothing in the format changes. Recommended as stated.
6. **Another forge** (Open point 5, Q6 (a)): spec-004 checks that a project's own binding set
   (point 2 (ii)) can bind the same tokens to another forge's program and arguments, with no schema
   change. Recommended as stated.
7. **The WingFoil feedback notes** (Open point 4, dl-049 D4; `schema-notes` rule 1).
   - **Plan-104 step 2's finding (iii)**, a defect: a sub's step stays finalizable on an item that
     has left its main's `where` (W-22). One note, F-057, kind `defect`, written in step 4.
   - **dl-049 D4's requests:** the `forge.*` token family in WingFoil spec-003 (names, arguments,
     which run values the placeholders take); a test that the deduction and the governance check
     read a merge commit written by the forge as a local `--no-ff` merge; the composed
     `bindings.yaml` written from packs' fragments; the provisional `forges/` kind and the `handles`
     field (point 1). Recommended (b): they ride on the `--schema` note the tooling plan's schema
     change produces (point 10), the generated note extended by hand with D4's requests, its digest
     line and listing kept, as D4 reads ("the amendment changes `schema/`, so it produces a WingFoil
     feedback note, which also carries these requirements"). (a): a request note now, F-058, and the
     schema note later without them: two notes for one change.
8. **The probes** (step 2), on WingFoil 0.3.0 and 0.3.2, by hand on a scratch repository composed
   from plan-104's draft with a hand-written `bindings.yaml`: the warning gone with `run` and with
   `manual: true`; what `workflow next` shows for each vector, with `to:` written in the token; the
   refusals of a built-in token and of a placeholder not whole, and the absence of a refusal for a
   placeholder with no `args` pattern, recorded as a finding; `memory history --format json` on an
   item through reject and approve: whether the `gate` step's finalize appears in the item's
   history, and what commits with operation `null` after the approve do to the gate's reading.
   Their findings settle points 2 … 4 with the approver before step 3 (dl-019).
9. **Fold-back** (dl-020): once spec-004 is approved, its "Amendments to spec-001" are applied to
   spec-001 in this plan (§5, §6.1, §6.4, §7.6, a new §7.9 for `bindings`, §8.1, §8.2, §11, §12, §15
   (a preset carries no `bindings`), §16 O4 settled again, §17, §18), its version bumped
   (`doc-versioning`), and the charter gains an Execution Note naming spec-004; the schema change
   itself (`schema/`, the composer, the lint) is the tooling plan's (point 10).
10. **Rows owed** (`repository-practice` rule 4): a `tooling-change` plan before the pack's
    `author`: `schema/pack.schema.json` at format 3 with the v2 schema frozen; `catalog.schema.json`
    (`pack_format` gaining 3) and `compat.schema.json` with `compat.yaml` (`kinds`, `reads`:
    `bindings`) and the golden fixture's copy; the composer's merge of `bindings` and of the
    project's own, its notice; the layout lint for `extras/`, the `run` parameter rule, the `args`
    pattern per placeholder, and the parameters' value constraint in `pack.schema.json` (§8.1); the
    matrix reading the composed `bindings.yaml`; its `--schema` feedback note, carrying D4's
    requests (point 7). The pack's `author` plan after it. The CI shards' row stays where it is, in
    the order the approver gives.

## The approver's rulings

Given on 2026-12-10, in chat: every point of the outline as recommended ("Come raccomandi"). Points
1 … 10 stand as written: spec-004 with its amendments to spec-001, D3's kinds settled as kinds only
(point 1); the bindings fragment, one owner per token, the departure from dl-049 Q3 (a)'s "merged
like `roles.yaml`" ruled, the project's own map merged last, replacing in `actions` and never in
`checks`, `pack.yaml` format 3 (point 2); the `gh` vectors with `--merge` written in, the only
parameter `integration_branch` (point 3); `extras/` (point 4); F-057 now as a defect, D4's requests
on the tooling plan's `--schema` note, option (b) (point 7). A finding of steps 1 … 2 that changes a
point goes back to the approver before step 3.

## Steps

On branch `pack/governance-pull-request-merge-design`; one commit per step that writes. Before every
commit, the privacy check and `check:texts` (`repository-practice` rules 2, 5). At this plan's
`submit` (`draft → active`, on `main`), `workflow status` is read against `engine-practice` rule 9:
a listing of this hand-run plan (W-17) is added as a transient entry in the commit of the note that
records it, with the patch bump, and removed at the close.

1. **Reads** (architect). The inputs above. Findings that change a point go to the approver before
   step 2.
2. **Probes** (architect), as point 8; recorded here with commands and exit codes, no local or
   scratch path.
3. **The tech-spec** (architect). `npm run -s wingfoil -- memory add --type tech-spec --title "Pack
   bindings and the files a project adds"` (check the printed id: `spec-004-…`); its body as
   spec-003's (Context, Decisions, the format's changes, the pack's answers, Amendments to
   spec-001, Open points), committed before `submit` (W-04).
4. **The feedback note** (architect): F-057 as point 7, beside the tech-spec; D4's requests as the
   approver rules point 7.
5. **Independent review** of spec-004 and F-057 by a subagent (dl-017), amended while `draft`; a
   re-review when a fix changes a ruling (`engine-practice` rule 6). Then `memory submit` (`draft →
   pending`); `workflow status` read; the tech-spec listed as ungated becomes a transient entry
   (rule 9), removed once it is `approved`.
6. **The approver's gate.** The approver approves spec-004 (`pending → approved`) with the command
   handed over in full, or rejects it to `draft`.
7. **Fold-back** (architect), as point 9, reviewed (dl-017).
8. **Branch close.** As plan-104 step 6: branch CI on the frozen commit, durations recorded;
   `workflow list` and `workflow status` against rule 9; `git diff main --stat`; the privacy check;
   on the approver's OK, `--no-ff` merge, the push by the approver, `main`'s CI read; the register's
   rows (point 10), the design row closed; the stage-close log; dl-020's ruling asked; `active →
   done`.

**Not in this plan:** the schema, composer and lint changes (the tooling plan, point 10); the pack's
tasks (`author`); the conversation pack's charter (dl-049 D8, after this design: the approver
orders it).

## Handoff

- **claude (drafting for the architect; facilitator):** steps 1 … 5, 7 and 8, except the approvals
  and the merge OK. It never runs `memory approve` or `memory reject`: it gives the approver the
  commands, with `cd`, `--reason` and the full id. No pull request. Files staged by name; reviews by
  an independent subagent with no part in the text.
- **Approver:** this outline before `submit`; any finding of steps 1 … 2 that changes a point;
  spec-004's approval; the merge OK and the pushes of `main`; dl-020's ruling.
- **Gates:** the outline (open); spec-004's approval (open); the merge (open).
- **Done when:** spec-004 `approved` and folded back into spec-001 on `main`, F-057 filed (and D4's
  note if point 7 (a) is ruled), the probes recorded, the reviews applied, the owed rows added, the
  branch's privacy check recorded, the branch CI and `main`'s CI `success`. The plan then goes
  `active → done` (`memory submit`).

## Execution Notes

- 2026-12-10: independent review (dl-017) of `13502def`: approve after amendments; no blocker, six
  major (0.3.2 neither requires nor applies `args` patterns; `workflow next` fills only a token's
  written arguments, so the item's branch, title and pull request number stay placeholders and no
  `method` placeholder exists; option (i) for the project's bindings barred adoption, now (ii), a
  project map merged last that replaces a pack's token; another forge as "a pack of its own"
  contradicted one owner per token, `forge_cli` dropped; the schema note is the tooling plan's
  `--schema` note and finding (iii) a defect note of its own, D4's requests ruled in point 7;
  `compat.yaml`'s `kinds` and `reads`, `catalog.yaml`'s `pack_format` and §11 added), five medium
  (the forge adapters a provisional asset kind, one file per adapter, and the consequence for D3;
  one owner per token named as a departure from Q3 (a)'s "merged like `roles.yaml`"; `extras/`
  never substituted, its stored names under §6.1, the format-3 trigger; the gate's contract, a
  squash made visible, not failed by a pull request run, the finalize and `null` operations
  probed; the item branch's name ruled a run value, not a parameter), three minor (a `run`
  parameter's pattern; the transient entry at `submit`; the CI file's checkout) and one nit (the
  digest already hashes every file). All applied, with the reviewer's text, in the commit that
  records this note; a re-review is due (`engine-practice` rule 6): points 1, 2, 3, 6 and 7 changed
  their recommendations.
- 2026-12-10: re-review (`engine-practice` rule 6) of `555f8bf5`: approve after amendments; every
  first finding applied; no blocker or major; two medium (the project's map a new composer input,
  §17, never a preset's, §15; in `checks` a project binds only tokens no pack binds, never
  replacing a pack's, which would loosen a gate, and the `actions` replacement stated as the one
  exception to §7.2), four minor (the token's quoting and its missing `from:`, for `author`; the
  lint and schema rows of point 10; the generated `--schema` note extended by hand; the
  `integration_branch` pattern guarding the token's arguments) and two nits (the Handoff's wrap; a
  blank line). All applied, with the reviewer's text, in the commit that records this note; a
  short re-review of point 2 follows, its recommendation narrowed for `checks`.
- 2026-12-10: short re-review of point 2 (`engine-practice` rule 6) at `beb27710`: approve; one
  minor (the bullet's run-on sentence, its last clause ambiguous between `actions` and `checks`),
  applied with the reviewer's text in the commit that records this note; no further re-review. The
  outline goes to the approver.
- 2026-12-10: the approver's rulings on the outline, recorded above ("Come raccomandi"): every point
  as recommended.
- 2026-12-10: `main`'s CI before `submit` (`repository-practice` rule 3): run 48597718193 on the
  push of plan-104's close (`0fdd08f8`) `success`, `validate (22.12.0, 1)` 16 min 5 s, `(22.21.0,
  1)` 17 min 12 s, `(22.12.0, 2)` 5 min 48 s, `(22.21.0, 2)` 5 min 39 s, none over 25 minutes, no
  job carrying any annotation; Pages 48597718315 `success`.
- 2026-12-10: `submit` (`draft → active`, `3ec8d79d`, on `main`); `workflow status` read against
  rule 9 after it: this plan not listed, the ungated elements dl-007 only, the diagnostics those of
  rule 9's table, so no transient entry. The branch `pack/governance-pull-request-merge-design`
  opened from `3ec8d79d`.
- 2026-12-10, step 1 (reads): the inputs above read while drafting the outline and through its
  three reviews, which checked the Context's claims against WingFoil 0.3.2's code. No finding
  changes a point.
- 2026-12-10, step 2 (probes), by hand on a scratch repository composed with `software`,
  `methodology/kanban` and plan-104's draft (plan-104 step 2's repository A, copied), on WingFoil
  0.3.0 (`cc31d7a8`) and 0.3.2 (`6de2e13c`), the same results on both:
  - Without `bindings.yaml`, `workflow list` exit 0 with the four `W_WORKFLOW_UNBOUND_TOKEN`
    warnings on `forge.open_pr` and `forge.merge_pr`. A `bindings.yaml` left uncommitted is not
    read (`W_UNCOMMITTED_INPUTS`: the answer is computed from `HEAD`), so each variant was
    committed.
  - Committed, the `run` vectors of point 3 (with `args` patterns) and, separately, both tokens
    `manual: true`: `workflow list` exit 0, no diagnostic of the pack's; `workflow show` lists each
    token's binding (`kind: run`, `source: project`, the vector).
  - A built-in token rebound (`memory.approve`): exit 1, `E_BINDING_BUILTIN_TOKEN`. A partial
    placeholder (`--{method}`): exit 1, `E_BINDING_PARTIAL_INTERPOLATION`. A placeholder with no
    `args` pattern: exit 0, no diagnostic, recorded as a finding (the lint's rule of point 2).
  - `workflow next`, on a probe main over the `done` tasks whose sub writes
    `forge.open_pr(to: main)`: `forge.open_pr(to: main) [run: gh pr create --base main --head
    {from} --title {title}]`. The token's written argument fills `{to}`; `{from}` and `{title}`
    stay as written, as point 3 says.
  - `memory history task-002-… --format json` on the task rejected and approved: every commit that
    changes the item's file, in order (`add`, the body's commit with operation `null`, `submit`,
    `approve`, `reject`, `submit`, `approve` to `approved`, `submit` to `done`). **Finding:** no
    `workflow finalize` appears, neither `work-item`'s nor `pull-request-integration`'s `open`,
    `gate` and `merge`: a finalize is an empty commit carrying the `WingFoil-Phase`,
    `WingFoil-Instance` and `WingFoil-Element` trailers, which touches no element file. Point 4's
    gate contract ("the approve … followed by the `gate` step's finalize", read from `memory
    history`) cannot be met from `memory history` alone; the finding goes to the approver before
    step 3 (dl-019).
- 2026-12-10: the approver's ruling on step 2's finding (dl-019), in chat: "Come raccomandi", option
  (a). Point 4's gate contract is amended: the script reads the approve to the type's approved
  state from `memory history <id> --format json`, and the `gate` step's finalize from `git log` at
  the pull request's head, a commit after the approve whose trailers read `WingFoil-Phase:
  pull-request-integration.gate completed` (`pull-request-bug-integration` for a bug) and
  `WingFoil-Element: <type>:<id>`; both remain required, as dl-049 D2 asks. Rejected: (b) the
  approve alone, a departure from D2; (c) `workflow status --format json` at the head, which rests
  on the deduction's output format. spec-004 carries the amended contract; the outline's text
  stays as ruled, this note amending it.
- 2026-12-10, step 3: spec-004 added (`2fae1201`, the id as expected) and its body written
  (`c345e045`) from the outline, the rulings and step 2: the bindings fragment (§3), `extras/`
  (§4), the conversation pack's kinds (§5), the pack's answers with the amended gate contract (§6),
  the amendments to spec-001 (§8), the checks owed to the tooling plan (§9), the open points (§10).
  One choice beyond the outline, for the review and the approver: `catalog.yaml` moves to format 3
  when it first lists a format-3 version, since a format-2 reader would refuse the new
  `pack_format` value (§3.5).
- 2026-12-10, step 4: F-057, kind `defect`, the note of plan-104 step 2's finding (iii), with its
  ledger row in `docs/wingfoil-feedback/README.md`; W-22's Note cell in
  `docs/wingfoil-known-behaviours.md` names it beside F-056.
- 2026-12-10, step 5: independent review of `2572f859` (subagent, dl-017): approve after amendments;
  0 blocker, 3 major, 8 medium, 9 minor, 3 nit; all applied in the commit that records this note, as
  spec-004's Execution Notes list them, F-057 made reproducible with WingFoil alone (the two
  workflows inline). Three points go to the approver before `submit` (dl-019): `compat.yaml` to
  format 2 (a decision beyond the outline), `catalog.yaml` to format 3 (the step 3 choice, the
  reviewer finding it needed), and `--body-file` in the ruled `forge.open_pr` vector. The amendments
  change rules, so a re-review follows (`engine-practice` rule 6).
- 2026-12-10, step 5: re-review of `e60d2cfe` (subagent): approve after amendments; 0 blocker, 0
  major, 4 medium, 4 minor, 1 nit, none changing a decision, a rule or a scope; all applied in the
  commit that records this note, as spec-004's Execution Notes list them.
- 2026-12-10, step 5: the approver ruled the three points beyond the outline (dl-019), each as
  recommended: `compat.yaml` moves to format 2 (`compat.v1.schema.json` frozen); `catalog.yaml`
  moves to format 3 when it first lists a format-3 version; the `forge.open_pr` vector gains
  `--body-file .github/pull_request_template.md`. spec-004 already carries them (`83553143`).
- 2026-12-10, step 5: spec-004 submitted (`f0f8902e`, draft → pending). `workflow status` read
  against rule 9: plan-010 and dl-007 as listed, and spec-004 ungated, `pending`, routed to the
  approver, the expected entry, added as transient in this commit (`engine-practice` 1.3.3).
- 2026-12-10, step 6: the approver approved spec-004 (`aaf46707`, pending → approved); its transient
  entry removed (`engine-practice` 1.3.4); `workflow status` lists dl-007 alone as ungated.
- 2026-12-10, step 7: the fold-back. spec-001 amended in place (`784d9de1`) with every quoted
  block of spec-004 §8.1, §6.2 beyond point 9's list as spec-004 says; its Execution Note names
  plan-105 and spec-004; spec-001 carries no version line, so git versions it (`doc-versioning`),
  where spec-004 §8.1 wrote "its version bumped". `pack-authoring` (`142a2090`): two bullets,
  token bindings and the files a project adds, after the MCP servers' bullet, beyond point 9's list
  as spec-004 §8.2 records. The charter's Execution Note and the root README's list in the commit
  that records this note.
- 2026-12-10, step 7: fold-back review (dl-017) of `6a7c772b`: approve after amendments; no
  blocker, major or medium; three minor (spec-001's Execution Note naming the current schemas still
  at formats 2 and 1; `pack-authoring`'s bindings bullet limited to an action's binding, a check's
  never replaced; spec-001 §2's `fragment` row gaining the bindings, beyond spec-004 §8.1, recorded
  in spec-001's note) and three informational (the charter note gaining the parameter's `match`:
  applied; §7.9's exception beside §7.2's: no change; whether `extras` may sit in a conditional
  entry's `contents`: to the tooling plan's row). Applied in the commit that records this note;
  none changes a decision, a rule or a scope, so no re-review (`engine-practice` rule 6).
- 2026-12-10, step 8 (close). The register (`repository-practice` rule 4), in the commit that
  records this note: the `design` row moved to Closed, settled by spec-004 (plan-105); point 10's
  row added, spec-004 §9's checks as a `tooling-change` plan with the open question of `extras` in
  a conditional entry, owner claude, trigger the next plan after this one's close, before the pack's
  `author`. `workflow list` exit 0 and `workflow status` read against rule 9's table: the
  diagnostics those of the table, the ungated elements dl-007 only. `git diff main --stat` names
  spec-004, spec-001, `pack-authoring`, the charter, F-057 with the inbox's ledger,
  `docs/wingfoil-known-behaviours.md` (W-22's Note cell), `engine-practice` (its version line only,
  1.3.2 → 1.3.4, the transient entry added and removed), the root README, the register and this
  plan. The privacy check (`repository-practice` rule 2) of the branch's diff and messages against
  `main`: no local or temporary path, no session or transcript, no private or coordinating project.
  - **Stage-close log** (`engine-practice` rule 3): phase `design`; its `produces`,
    `docs/memory/tech-spec/spec-004-pack-bindings-and-the-files-a-project-adds.md`, `approved`
    (`aaf46707`); gates done: the outline (2026-12-10), the ruling on step 2's finding (2026-12-10),
    the rulings on spec-004's three points (2026-12-10), spec-004's approval (2026-12-10); open: the
    merge OK, the push of `main` by the approver, dl-020's ruling.
  - The branch CI on the frozen commit, the merge and `main`'s CI follow, each recorded when done.
- 2026-12-10: the branch CI on the frozen commit `0806c069` (dl-039 R3): run 48621931546 `success`,
  `validate (22.12.0, 1)` 11 min 16 s, `(22.21.0, 1)` 11 min 16 s, `(22.12.0, 2)` 8 min 30 s,
  `(22.21.0, 2)` 8 min 32 s, none over 25 minutes, no job carrying any annotation. The commit after
  it changes only this plan's notes (docs only, no rerun). The merge OK is asked next.
- 2026-12-10: the merge, on the approver's OK: `--no-ff` into `main` (`d0212354`), `check:texts`,
  `workflow list`, `lint` and `check:composition` exit 0 after it, `workflow status` listing dl-007
  alone as ungated; pushed by the approver. `main`'s CI on `d0212354`: run 48633773084 `success`,
  `validate (22.12.0, 1)` 19 min 33 s, `(22.21.0, 1)` 17 min 36 s, `(22.12.0, 2)` 5 min 39 s,
  `(22.21.0, 2)` 6 min 14 s, none over 25 minutes, no job carrying any annotation; Pages run
  48633773154 `success`. Shard 1 near 20 minutes again, the register's CI shards row's evidence.
- 2026-12-10: dl-020, the approver's ruling: no erratum to fold back ("Confermo, niente"); spec-004
  folded back at step 7, its open points in the tooling plan's register row. Handoff's "done when"
  met: spec-004 `approved` and folded back on `main`, F-057 written, the reviews applied, the
  register's rows moved and added, the privacy check recorded, the branch CI and `main`'s CI
  `success`. Every gate done. This plan `active → done`.
