---
type: tech-spec
format: 1
title: "Pack bindings and the files a project adds"
contributor: ""
credit: ""
reported_by: []
id: spec-004-pack-bindings-and-the-files-a-project-adds
status: draft
tags: ["packs","format","pull-requests","governance"]
---

## 1. Purpose and scope

This specification answers dl-049 D4, which the charter `pack-governance-pull-request-merge` lists
as its Open points 1 … 5. It is the `design` phase of `governance/pull-request-merge`
(`pack-cycle`, plan-105). It fixes:
- **the bindings fragment:** how a pack binds the tokens its workflows use, how the composer writes
  WingFoil's `workflows/bindings.yaml` from the packs' fragments and the project's own map, and the
  `pack.yaml` format that carries it (§3); spec-001 O4 is reopened and settled again;
- **the files a project adds:** a pack directory for files the composer never writes, which an
  adopter copies into the project (§4);
- **the kinds the conversation pack needs** (dl-049 D3), as kinds only: its listener, its forge
  adapter manifests and the `handles` field (§5);
- **`governance/pull-request-merge`'s answers:** its bindings, its parameter, its files and the
  gate script's contract (§6).

§8 gives the text these rules add to spec-001 and to `pack-authoring`, folded back once this
specification is `approved` (plan-105 step 7, dl-020). §9 lists the checks, which a `tooling-change`
plan implements before the pack's `author` phase, and §10 the open points. plan-105 holds the
approver's rulings this specification applies (its outline points 1 … 10 and the ruling on step 2's
finding) and the probes they rest on (step 2).

Unchanged here: every file under `schema/`, the reference composer and the lint, whose changes the
tooling plan makes (§9), with its `--schema` feedback note (`schema-notes` rule 1). spec-002 is
unchanged.

The key words **must**, **must not**, **should** and **may** are normative.

## 2. Terms

- **Token:** an `actions:` or `checks:` entry of a workflow, named by the text before its first `(`
  or `:` (WingFoil's `tokenName`).
- **Binding:** the entry of `workflows/bindings.yaml` that maps a token's name to exactly one of a
  `run` vector or `manual: true` (WingFoil dl-153; WingFoil spec-003 Layer 3).
- **`run` vector:** a binding's argument vector; its first element the program; never passed to a
  shell.
- **Placeholder:** a `{name}` element of a `run` vector, filled from the token's own `name:`
  argument as the workflow writes it (§7).
- **Bindings fragment:** `fragments/bindings.yaml` of a pack (§3.1).
- **Project map:** the project's own bindings, an input of the composer (§3.3).
- **Extra:** a file of a pack's `extras/` directory (§4).

## 3. The bindings fragment

### 3.1 The file

A pack **may** ship `fragments/bindings.yaml`, of WingFoil's `workflows/bindings.yaml` kind at
format 1:

```yaml
format: 1
actions:
  forge.open_pr:                          # illustrative
    run: [gh, pr, create, --base, "{to}", --head, "{from}", --title, "{title}"]
    args: { to: "^[A-Za-z0-9._/-]+$", from: "^[A-Za-z0-9._/-]+$", title: "^[^\\n]+$" }
checks: {}
```

- Only `actions` and `checks`; no `collections`, no `version`.
- Each entry is exactly one of `run` with `args`, or `manual: true` (and, for a check, an optional
  `severity`), as WingFoil reads it.
- A pack **must** bind only tokens that its own workflows use (its own or its conditional entries'
  files, §6.5 of spec-001), and **must not** bind a built-in token (`memory.*`, `<type>.set_state`,
  `<type>.sync_state`, `element.set_release`, `config.init`, `agent.*`), which WingFoil refuses
  (`E_BINDING_BUILTIN_TOKEN`).
- Fragments are never conditional (spec-001 §6.5, O14): a token used only by a conditional entry's
  workflows is bound in the unconditional fragment, and the binding is unused in a composition
  without the entry's pack. Such a binding produces no WingFoil diagnostic (plan-105 step 2).

### 3.2 The merge

The composer writes `.wingfoil/workflows/bindings.yaml` (`format: 1`) from the composed packs'
fragments, in composition order (spec-001 §7.1), then the project map (§3.3).

- **One owner per token.** A token bound by two packs of a composition fails it, as an MCP server
  declared by two packs does (spec-001 §7.8). dl-049 Q3 (a) wrote "merged like `roles.yaml`": a
  binding is one value per token, which no union merges, so two values conflict (plan-105 point 2,
  the departure ruled by the approver).
- Entries are written in the order of the packs, then of each fragment's keys; the project map's
  new tokens after them, in its own order.
- No pack, project map or token: no file is written. A project with a `bindings.yaml` of its own and
  no composition input for it (§3.3) loses it at the next composition, as it would lose any
  generated file: the README of a pack that ships a fragment says so in its adoption procedure.

### 3.3 The project's own map

The composer takes a new input, the **project map**: a file of the same kind as the fragment
(`actions` and `checks` only), which a project keeps where it chooses (WingFoil's `pack-install`
fixes the place when it composes, dl-138). A preset never carries one (spec-001 §15: a preset sets
generic values only). The map is merged last, outside spec-001 §7.2's merge of fragments, the one
exception this specification makes to it:
- in `actions`, a project entry **replaces** a pack's binding of the same token, as a `custom/` file
  stands over a pack's;
- in `checks`, a project entry **must not** replace a pack's binding, which would loosen a gate; the
  composer fails on one;
- in either, a project may bind a token no pack binds;
- the composer prints a notice naming each replaced token (spec-001 §17); a notice never fails the
  composition.

This is how a project adapts a pack to its forge (§6.6) or binds a token no pack binds.

### 3.4 `run` vectors and parameters

- Each placeholder is a whole `run` element (WingFoil, `E_BINDING_PARTIAL_INTERPOLATION`), and
  **must** have an `args` pattern: WingFoil 0.3.2 neither requires nor applies one (plan-105 step
  2), so the lint checks it. A pattern anchors both ends (`^…$`).
- A parameter (spec-001 §8) **may** stand in a `run` element or an `args` pattern only as the whole
  of a double-quoted scalar, and only a parameter whose declaration carries a `pattern` that
  excludes `{`, `}`, `"`, `\` and whitespace (§8.1's new key, §8). A value with a space would split
  nothing (no shell) but would make a program name or an argument that no reader expects.
- A parameter in a workflow token (`"forge.open_pr(to: {{integration_branch}})"`) follows spec-001
  §8.2 (inside the double-quoted action); its pattern also excludes `,` and `)`, which would break
  the token's arguments.

### 3.5 Formats

- **`pack.yaml` format 3** (spec-001 §5): `contents.fragments` gains `bindings`, placed after
  `memory` and before `mcp`, and `contents` gains `extras` (§4). A format-2 reader cannot read
  either, so the bump is made for readers, as format 2's was. `schema/pack.schema.json` validates
  format 3; `schema/pack.v2.schema.json` is format 2, frozen. A pack moves to format 3 only when it
  ships the fragment or `contents.extras`: a major for a published pack (`pack-semver`). Format 2
  stays valid and readable, as format 1 does.
- **`formats`** names the kind `bindings: 1` when the pack ships the fragment (spec-001 §5's rule:
  every file kind shipped is in `formats`).
- **`compat.yaml`**: `kinds` gains `bindings`, and each release's `reads` gains `bindings: [1]` from
  0.3.0 on, which reads `workflows/bindings.yaml` (plan-105 step 2); 0.2.2 does not list it, so a
  pack that ships the fragment has a computed range from 0.3.0 (spec-001 §12).
- **`catalog.yaml` format 3**: each version's `pack_format` may be 3. A format-2 reader would refuse
  the whole file on the new value, so the catalog moves to format 3 when it first lists a format-3
  version; `schema/catalog.v2.schema.json` frozen.

## 4. The files a project adds

A pack **may** ship an `extras/` directory: files that the project adds by hand, beside its
`.wingfoil/`, and that WingFoil does not read (a CI file, a script, a pull request template).

- **Listed** in `contents.extras` (format 3): relative paths under `extras/`, each a file. Every
  file under `extras/` is listed exactly once (spec-001 §6.4's inventory rule).
- **Never written** by the composer, and **never substituted** (spec-001 §8.2's list gains them
  beside `pack.yaml`, `README.md` and `CHANGELOG.md`): a CI file holds the forge's own expressions
  (`${{ … }}`).
- **Names** follow spec-001 §6.1: no path segment starts with `.`, so a file meant for
  `.github/workflows/` is stored as `extras/github/workflows/<name>.yml`.
- **The README** names, for each extra, its target path in the project and the procedure that
  copies it (spec-002 §2.3); an extra holds no secret value (spec-001 §18's secret lint applies).
- **Covered** by the digest (spec-001 §13 hashes every file of the pack) and by the layout lint.
- No WingFoil kind and no `formats` entry: WingFoil reads none of them.
- A pack **must not** ship an extra under a path WingFoil reads (`.wingfoil/`, `AGENTS.md`).

## 5. The conversation pack's kinds

dl-049 D3 needs three things the format does not have. This specification fixes their kind only;
their content is the conversation pack's charter (dl-049 D8):
- **The listener**, a CI workflow on `issue_comment` and `pull_request_review`: an extra (§4).
- **The forge adapter manifests** (`.wingfoil/forges/…`, "on the model of the agent adapters", one
  file per adapter): a **provisional asset kind**, `forges/<name>.yaml` in the pack, copied whole
  (spec-001 §7.6), one owner per file. Its name, its folder and its format are WingFoil's to fix
  when a release reads it. Until then no pack can ship it: spec-001 §12's computed range of a pack
  whose `formats` names a kind no release reads is empty, as for `mcp` (§7.8). The conversation
  pack's first version ships no adapter until a WingFoil release reads the kind, and its README
  says how to reach the forge meanwhile (spec-002 §2.3's interim).
- **The `handles` field** of a `team.members` entry (`handles: { github: <login> }`): a field of
  WingFoil's `dna.yaml`, not a pack's. A pack's `dna.yaml` fragment **must not** add it before a
  release reads it (WingFoil warns `unknown field(s) ignored`, spec-001 §5).

The kind of the forge adapters and the `handles` field are requirements of the `--schema` feedback
note (§9).

## 6. `governance/pull-request-merge`

### 6.1 Its bindings

The pack's fragment binds its two forge tokens to GitHub's CLI (dl-049 D7):

```yaml
format: 1
actions:
  forge.open_pr:
    run: [gh, pr, create, --base, "{to}", --head, "{from}", --title, "{title}"]
    args: { to: "^[A-Za-z0-9._/-]+$", from: "^[A-Za-z0-9._/-]+$", title: "^[^\\n]+$" }
  forge.merge_pr:
    run: [gh, pr, merge, "{pr}", --merge]
    args: { pr: "^[0-9]+$" }
```

- `--merge` is written in the vector: no `method` placeholder exists, and a squash or a rebase is
  never offered. The workflow's token loses its `method:` argument (`forge.merge_pr`).
- The workflow's open token writes the integration branch:
  `"forge.open_pr(to: {{integration_branch}})"`. `{to}` is filled from it; `{from}` (the item's
  branch), `{title}` (the item's id) and `{pr}` (the pull request's number) have no source in 0.3.2
  and are shown as written until WingFoil's token family fills them (§10, S4-O1). The charter's
  token `forge.open_pr(from: item-branch, to: integration-branch)` is amended by `author`
  accordingly.
- WingFoil runs neither vector before its v1.0 (dl-049 Q7): the phase's role runs the command and
  records the step with `workflow finalize`, as plan-104 step 2 did.

### 6.2 Its parameter

`integration_branch` (type `string`, default `main`, pattern `^[A-Za-z0-9._/-]+$`): the branch an
item is merged into. The item's branch is not a parameter: it differs for every item, so it is a run
value of WingFoil's token family (S4-O1). No parameter names the program, since the arguments are
`gh`'s; another forge is §6.6's.

### 6.3 Its extras

- `extras/github/workflows/pull-request-gate.yml`, target `.github/workflows/pull-request-gate.yml`:
  the merge gate's CI file (dl-049 D2, D5);
- `extras/scripts/pull-request-gate.<ext>`, target the path the README names: the gate script
  (§6.4); its language is `author`'s;
- `extras/github/pull_request_template.md`, target `.github/pull_request_template.md`: the pull
  request template, whose `Implements:` line names the item's id.

### 6.4 The gate's contract

The CI file runs on every pull request into the integration branch and on every push to it.

- **Checkout:** the pull request's head commit with its full history, not the forge's merge ref.
- **The item:** its id from the pull request's title or the template's `Implements:` line; its type
  from the id's prefix (`task-…`, `bug-…`).
- **The approve:** `wingfoil memory history <id> --format json` at the head: the item's last state
  change (skipping entries whose `operation` is `null`) **must** be the `approve` to the type's
  approved state (`approved` for a task, `resolved` for a bug), and the item **must** be at that
  state, which is in the main's `where` (plan-104 step 2's ruling).
- **The finalize:** `git log` at the head **must** hold, after that approve, a commit whose trailers
  read `WingFoil-Phase: pull-request-integration.gate completed` (`pull-request-bug-integration` for
  a bug) and `WingFoil-Element: <type>:<id>`. `memory history` does not list a finalize, an empty
  commit touching no element file (plan-105 step 2; the approver's ruling, option (a)).
- **The merge method:** on a push to the integration branch, the head **must** be a merge commit
  whose second parent is the pull request's head; a squash or a rebase leaves none, and the check
  fails visibly. The branch protection the README describes allows only merge commits.
- The script calls only the pinned WingFoil CLI and `git`; it exits non-zero with a message naming
  the missing commit.

### 6.5 The governance check

The script moves to a rule of WingFoil's governance-check verb (WingFoil dl-222) when a release
ships it (dl-049 D5, Q4 (b)); the CI file then calls the verb, and the pack's next version drops the
script. Nothing in the format changes.

### 6.6 Another forge

Another forge is another binding set for the same two tokens (dl-049 Q6 (a)): a project binds
`forge.open_pr` and `forge.merge_pr` in its project map (§3.3) to its forge's program and arguments,
or a later version of the pack ships them. No schema changes. The fake forge's contract (the
charter's Acceptance) keeps the same two operations.

## 7. What WingFoil 0.3.0 and 0.3.2 do

Read in WingFoil 0.3.2's code and probed on both releases (plan-105 step 2):
- a committed `bindings.yaml` binding a token by `run` or `manual: true` removes
  `W_WORKFLOW_UNBOUND_TOKEN` for it; an uncommitted one is not read (`W_UNCOMMITTED_INPUTS`);
- a rebound built-in token and a partial placeholder fail `workflow list` (exit 1); a placeholder
  with no `args` pattern passes;
- `workflow show` lists each token's binding; `workflow next` shows the vector, a placeholder filled
  only from the token's written argument of the same name;
- `memory history --format json` lists every commit that changes the element's file, with operation
  `null` for a commit that is not a `wf()` one, and no `workflow finalize`.

## 8. Amendments

### 8.1 To spec-001

Each quoted block below is the text the fold-back writes (plan-105 step 7), with an Execution Note
on spec-001 naming plan-105 and this specification, and its version bumped (`doc-versioning`). The
text outside the quotes is commentary.

- **§5**, in item 2, after the bullet "**Format 2**":
  > - **Format 3** (spec-004): `pack.yaml` gains the `bindings` fragment kind (§7.9) and
  >   `contents.extras` (§6.1, §6.4); `catalog.yaml` moves to format 3 when it first lists a
  >   format-3 version, its `pack_format` allowing 3 (§11). A pack moves to format 3 only when it
  >   ships the fragment or an extra, a major release for a published pack (`pack-semver`); format 1
  >   and format 2 stay valid and readable. The frozen schemas are `schema/pack.v2.schema.json` and
  >   `schema/catalog.v2.schema.json`.
- **§6.1**, in the layout, after `fragments/memory.yaml` and after `agents/section.md`:
  > `fragments/bindings.yaml  optional, format 3 (§7.9)`
  >
  > `extras/<path>           zero or more, format 3: files the project adds, never composed (§6.4)`
- **§6.4**, the `fragments` bullet and a new bullet:
  > - `fragments`: a subset of `[dna, roles, memory]`, in that order; in format 2, of `[dna, roles,
  >   memory, mcp]`, `mcp` last (§7.8); in format 3, of `[dna, roles, memory, bindings, mcp]`, in
  >   that order;
  > - `extras` (format 3): relative paths under `extras/`, each a file the composer never writes
  >   or substitutes; the README names each one's target in the project (spec-004 §4).
- **§7.9**, a new section, "`bindings`: token bindings (format 3)": spec-004 §3.1 … §3.4, as text,
  with the project map's exception to §7.2.
- **§8.1**, after "**Every value is validated**":
  > - **`pattern`** (optional): a regular expression, anchored, that every value of the parameter
  >   matches. A parameter that stands in a `run` vector, an `args` pattern or a workflow token's
  >   argument carries one excluding `{`, `}`, `"`, `\`, whitespace and, in a token, `,` and `)`
  >   (§7.9).
- **§8.2**, the second bullet:
  > - `pack.yaml`, `README.md`, `CHANGELOG.md` and the files under `extras/` are not substituted.
- **§11**, after the catalog's example: the catalog's `format` 3 and `pack_format` 3 (spec-004
  §3.5).
- **§12**, the `kinds` bullet:
  > - **`kinds`** are the dl-149 kinds a composition involves, all of them required: the seven of
  >   format 2 and, from format 3, `bindings` (WingFoil's `workflows/bindings.yaml`, dl-153), read
  >   from 0.3.0 (spec-004 §3.5). The adapter manifests are not listed: packs ship none (spec-004
  >   §5 for the forge adapters).
- **§15**, under the preset's keys:
  > - A preset carries no `bindings`: a project's bindings are project values (§7.9).
- **§16 O4**, its row:
  > | O4 | `workflows/bindings.yaml`: a kind at format 1 (WingFoil dl-153). **Settled again** by
  > spec-004: packs ship it from `pack.yaml` format 3 (§7.9). | settled |
- **§17**, item 5 and item 8:
  > 5. substitutes parameters (§8), merges the fragments (§7.2–§7.5, §7.9), … and writes
  >    `workflows/bindings.yaml` from the packs' fragments and the project map (§7.9);
  >
  > 8. prints, as notices, … and each token the project map replaces (§7.9); a notice never
  >    fails the composition.

  and the opening sentence gains "a project map of bindings" among the composer's inputs.
- **§18**, under "`pack.yaml` and the pack directory":
  > - a bindings fragment binds only tokens of the pack's own workflows, no built-in token, each
  >   entry exactly one of `run` with `args` or `manual: true`; every placeholder a whole `run`
  >   element with an anchored `args` pattern; a parameter in a vector only as a whole quoted
  >   scalar carrying a `pattern` (§7.9, §8.1) (lint);
  > - two packs binding one token fail the composition; a project map replacing a pack's check
  >   binding fails it (composer);
  > - every file under `extras/` is listed in `contents.extras`, none under a path WingFoil reads
  >   (lint).

### 8.2 To `pack-authoring`

In a commit of its own: after the bullet on fragments, the bindings fragment and its rules
(spec-001 §7.9); after the bullet on the files a pack may ship, `extras/` and the README's target
paths (spec-001 §6.4).

### 8.3 To the charter and the root README

- **The charter** gets an Execution Note citing this specification for its Open points 1 … 5, the
  amended token (§6.1) and the gate's contract (§6.4).
- **The root `README.md`'s list of specifications** gains this one.

## 9. Checks

Owed, in the row of the `tooling-change` plan before the pack's `author` (plan-105 point 10):
- **the schemas:** `schema/pack.schema.json` at format 3 (`bindings`, `extras`, the parameter's
  `pattern`), `pack.v2.schema.json` frozen; `catalog.schema.json` at format 3 (`pack_format` 3),
  `catalog.v2.schema.json` frozen; `compat.schema.json` with `bindings` in `kinds`; `compat.yaml`
  and the golden fixture's copy (`kinds`, each release's `reads` from 0.3.0);
- **the composer:** the merge of §3.2 and §3.3, its failures and its notice; the project map as an
  input; `extras/` neither copied nor substituted;
- **the lint:** §8.1's §18 rules;
- **the matrix:** it reads the composed `bindings.yaml`, so a composition holding the pack passes
  `workflow list` with no warning;
- **the `--schema` feedback note**, extended by hand with dl-049 D4's requests (the `forge.*` token
  family in WingFoil spec-003, which run values the placeholders take; a test that the deduction and
  the governance check read a merge commit written by the forge as a local `--no-ff` merge; the
  composed `bindings.yaml` written from packs' fragments; the provisional forge-adapter kind and the
  `handles` field), its digest line and listing kept (plan-105 point 7 (b)).

## 10. Open points

| # | Point | Owner |
|---|---|---|
| S4-O1 | The `forge.*` token family: which run values fill `{from}`, `{title}` and `{pr}` (the item's branch, its id, the pull request's number). Until then `workflow next` shows them as written. | WingFoil, through the tooling plan's `--schema` note |
| S4-O2 | The forge adapter kind (§5): its name, folder and format. | WingFoil, through the same note; then the conversation pack's charter |
| S4-O3 | The place of the project map once WingFoil composes (§3.3). | WingFoil dl-138's Action 2 tech-spec, with spec-001 O12 and O13 |
| S4-O4 | A sub's step stays finalizable on an item that has left its main's `where` (W-22): the gate's check holds it (§6.4). | WingFoil, through F-057 |

## Execution Notes

- 2026-12-10: written under plan-105 step 3 from its outline, the approver's rulings (every point
  as recommended; option (a) for the gate's finalize) and its step 2 probes.
