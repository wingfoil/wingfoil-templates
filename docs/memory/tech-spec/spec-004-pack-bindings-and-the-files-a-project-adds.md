---
type: tech-spec
format: 1
title: "Pack bindings and the files a project adds"
contributor: ""
credit: ""
reported_by: []
id: spec-004-pack-bindings-and-the-files-a-project-adds
status: approved
tags: ["packs","format","pull-requests","governance"]
---

## 1. Purpose and scope

This specification answers dl-049 D4, which the charter `pack-governance-pull-request-merge` lists
as its Open points 1 … 5. It is the `design` phase of `governance/pull-request-merge`
(`pack-cycle`, plan-105). It fixes:
- **the bindings fragment:** how a pack binds the tokens its workflows use, how the composer writes
  WingFoil's `workflows/bindings.yaml` from the packs' fragments and the project's own map, and the
  formats that carry it (§3); spec-001 O4 is reopened and settled again;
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
    run: [gh, pr, create, --base, "{to}", --head, "{from}", --title, "{title}",
          --body-file, .github/pull_request_template.md]
    args: { to: "^[A-Za-z0-9._/-]+$", from: "^[A-Za-z0-9._/-]+$", title: "^[^\\n]+$" }
checks: {}
```

- Only `actions` and `checks`; no `collections`, no `version`.
- Each entry is exactly one of `run` (an `args` pattern per placeholder, §3.4; for a check, an
  optional `severity`) or `manual: true`, which takes neither.
- A pack **must** bind only tokens that its own workflows use (its own or its conditional entries'
  files, spec-001 §6.5), and **must not** bind a built-in token (`memory.add`, `memory.submit`,
  `memory.approve`, `memory.reject`, `memory.deprecate`, `<type>.set_state`, `<type>.sync_state`,
  `element.set_release`, `config.init`, `agent.*`), which WingFoil refuses
  (`E_BINDING_BUILTIN_TOKEN`).
- Fragments are never conditional (spec-001 §6.5, O14): a token used only by a conditional entry's
  workflows is bound in the unconditional fragment, and the binding is unused in a composition
  without the entry's pack. Such a binding produces no WingFoil diagnostic (plan-105 step 2).

### 3.2 The merge

The composer writes `.wingfoil/workflows/bindings.yaml` (`format: 1`, `version: 1`, as spec-001
§7.2 says of every composed file) from the composed packs' fragments, in composition order
(spec-001 §7.1), then the project map (§3.3).

- **One owner per token.** A token bound by two packs of a composition fails it, even with equal
  bindings, as an MCP server declared by two packs does (spec-001 §7.8): this departs from §7.2,
  under which equal values merge. dl-049 Q3 (a) wrote "merged like `roles.yaml`": a binding is one
  value per token, which no union merges, so two values conflict (plan-105 point 2, the departure
  ruled by the approver).
- Entries are written in the order of the packs, then of each fragment's keys; the project map's
  new tokens after them, in its own order.
- No pack, project map or token: no file is written. A project with a `bindings.yaml` of its own and
  no project map (§3.3) loses it at the next composition, as it would lose any generated file: the
  README of a pack that ships a fragment says so in its adoption procedure.

### 3.3 The project's own map

The composer takes a new input, the **project map**: a file of the same kind as the fragment
(`actions` and `checks` only), which a project keeps where it chooses (WingFoil's `pack-install`
fixes the place when it composes, dl-138). The composer validates it against WingFoil's bindings
kind. A preset never carries one (spec-001 §15: a preset sets generic values only). The map is
merged last, outside spec-001 §7.2's merge of fragments: the one exception to §7.2 that lets a later
input replace a value (one owner per token departs from §7.2 as §7.8's servers do, §3.2):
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
  of a double-quoted scalar. A parameter that stands in a `run` element, an `args` pattern or a
  workflow token's argument declares a `match`, so only a format-3 pack places a parameter there (a
  new optional key of the parameter's declaration, an anchored regular expression); each of its
  values matches it and contains none of `{`, `}`, `"`, `\`, whitespace and, in a token, `,` and `)`
  (the lint on the `default`, the composer on every value before substitution). A value with a space
  would split nothing (no shell) but would make a program name or an argument that no reader
  expects; a `,` or a `)` would break the token's arguments.
- A parameter in a workflow token (`"forge.open_pr(to: {{integration_branch}})"`) follows spec-001
  §8.2 (inside the double-quoted action).

### 3.5 Formats

- **`pack.yaml` format 3** (spec-001 §5): `contents.fragments` gains `bindings`, placed after
  `memory` and before `mcp`; `contents` gains `extras` (§4); a parameter's declaration gains `match`
  (§3.4). A format-2 reader cannot read any of them (the schema's objects are closed), so the bump
  is made for readers, as format 2's was. `schema/pack.schema.json` validates format 3;
  `schema/pack.v2.schema.json` is format 2, frozen. A pack moves to format 3 only when it ships the
  fragment, `contents.extras` or a parameter's `match`: a major for a published pack
  (`pack-semver`). Formats 1 and 2 stay valid and readable.
- **`formats`** names the kind `bindings: 1` when the pack ships the fragment (spec-001 §5's rule:
  every file kind shipped is in `formats`).
- **`compat.yaml` format 2**: `kinds` gains `bindings`, which a format-1 reader refuses (`kinds` and
  the names under `reads` are closed in its schema), so `compat.yaml` moves to format 2, as
  spec-001 §12 asks of a new kind ("its own format decision"); `schema/compat.v1.schema.json`
  frozen; the golden fixture's copy follows (dl-010). Each release's `reads` gains `bindings: [1]`
  from 0.3.0 on, which reads `workflows/bindings.yaml` (plan-105 step 2); 0.2.2 does not list it
  (not probed: its `format_key: false` excludes it anyway), so a pack that ships the fragment has a
  computed range from 0.3.0 (spec-001 §12).
- **`catalog.yaml` format 3**: each version's `pack_format` may be 3, and a version's `formats` may
  name the kind `bindings`. A format-2 reader would refuse the whole file on either (`pack_format`
  is an enum and the `formats` keys are closed), so the catalog moves to format 3 at the latest when
  it first lists a format-3 version; `schema/catalog.v2.schema.json` frozen.

## 4. The files a project adds

A pack **may** ship an `extras/` directory: files that the project adds by hand, beside its
`.wingfoil/`, and that WingFoil does not read (a CI file, a script, a pull request template).

- **Listed** in `contents.extras` (format 3): paths relative to `extras/` (for example
  `github/workflows/pull-request-gate.yml`), each a file. Every file under `extras/` is listed
  exactly once (spec-001 §6.4's inventory rule).
- **Never written** by the composer, and **never substituted** (spec-001 §8.2's list gains them
  beside `pack.yaml`, `README.md` and `CHANGELOG.md`): a CI file holds the forge's own expressions
  (`${{ … }}`). A value a project sets by a parameter does not reach an extra: the README's
  procedure tells the project where to set it by hand.
- **Names** follow spec-001 §6.1: no path segment starts with `.`, so a file meant for
  `.github/workflows/` is stored as `extras/github/workflows/<name>.yml`.
- **The README** names, for each extra, its target path in the project and the procedure that
  copies it (spec-002 §2.3); an extra holds no secret value (spec-001 §18's secret lint applies).
- **Covered** by the digest (spec-001 §13 hashes every file of the pack) and by the layout lint.
- No WingFoil kind and no `formats` entry: WingFoil reads none of them. Extras are not asset files
  (spec-001 §7.6).
- The README names no target under `.wingfoil/` or `AGENTS.md` (a review rule at
  `pack-release-cycle` › `prepare`, not a lint).

## 5. The conversation pack's kinds

dl-049 D3 needs three things the format does not have. This specification fixes their kind only;
their content is the conversation pack's charter (dl-049 D8):
- **The listener**, CI workflows that start on a new comment and on a review, whose files, events
  and jobs spec-005 §3 and §4 fix: an extra (§4).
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

The pack's fragment binds its two forge tokens to GitHub's CLI (dl-049 D7), and its `gate` step's
token to nothing that runs:

```yaml
format: 1
actions:
  forge.open_pr:
    run: [gh, pr, create, --base, "{to}", --head, "{from}", --title, "{title}",
          --body-file, .github/pull_request_template.md]
    args: { to: "^[A-Za-z0-9._/-]+$", from: "^[A-Za-z0-9._/-]+$", title: "^[^\\n]+$" }
  forge.merge_pr:
    run: [gh, pr, merge, "{pr}", --merge]
    args: { pr: "^[0-9]+$" }
  forge.check_gate:
    manual: true
```

- `forge.check_gate` is the action of `gate` in both subs, `manual: true` (§3.1): the phase's role
  does the step and records it with `workflow finalize` alone. The built-in `agent.execute` **must
  not** stand there, so that `workflow next` does not offer it. The binding does not prevent it:
  `wingfoil agent execute --next` launches on a step whatever its action, and commits the item's run
  log on the item's branch, later content that §6.4 refuses. So between the approve and the merge no
  `wingfoil agent execute` is run on the item's branch and no note is written there; the directive,
  the subs' `gate` descriptions and the README say so.
- `--body-file` names the pull request template the project copies (§6.3): outside a terminal `gh
  pr create` needs a body (`--body`, `--body-file` or `--fill`), so a vector without one would fail
  when an engine runs it.
- `--merge` is written in the vector: no `method` placeholder exists, and a squash or a rebase is
  never offered. The workflow's token loses its `method:` argument (`forge.merge_pr`).
- The workflow's open token writes the integration branch:
  `"forge.open_pr(to: {{integration_branch}})"`. `{to}` is filled from it; `{from}` (the item's
  branch), `{title}` (the item's id) and `{pr}` (the pull request's number) have no source in 0.3.2
  and are shown as written until WingFoil's token family fills them (§10, S4-O1). The charter's
  token `forge.open_pr(from: item-branch, to: integration-branch)` is amended by `author`
  accordingly.
- WingFoil runs neither forge vector before its v1.0 (dl-049 Q7): the phase's role runs the command
  and records the step with `workflow finalize`, as plan-104 step 2 did.

### 6.2 Its parameter

`integration_branch` (type `string`, default `main`, `match: "^[A-Za-z0-9._/-]+$"`): the branch an
item is merged into. The item's branch is not a parameter: it differs for every item, so it is a run
value of WingFoil's token family (S4-O1). No parameter names the program, since the arguments are
`gh`'s; another forge is §6.6's.

### 6.3 Its extras

- `github/workflows/pull-request-gate.yml`, target `.github/workflows/pull-request-gate.yml`: the
  merge gate's CI file (dl-049 D2, D5); it names `main` in its branch filters, and the README's
  procedure tells a project that sets `integration_branch` to set the copied file's filters to the
  same value;
- `scripts/pull-request-gate.<ext>`, target the path the README names: the gate script (§6.4); its
  language is `author`'s;
- `github/pull_request_template.md`, target `.github/pull_request_template.md`: the pull request
  template, whose `Implements:` line names the item's id.

### 6.4 The gate's contract

The CI file runs on every pull request into the integration branch and on every push to it.

- **Checkout:** the pull request's head commit with its full history, not the forge's merge ref.
- **The item:** its id from the pull request's title, else from the template's `Implements:` line;
  both are read, the title first; its type from the id's prefix (`task-…`, `bug-…`). A pull
  request naming no item fails, the message naming the missing id; one whose title and
  `Implements:` line name different items fails.
- **The commits a pull request brings:** `HEAD --not refs/remotes/origin/<GATE_BRANCH>`, the
  integration branch's ref the checkout fetches (`GATE_BRANCH` in the CI file's `env:`); with
  `GATE_BRANCH` set and that ref missing, the check fails naming the ref; the head's whole history
  only when `GATE_BRANCH` is unset. A pull request bringing the gate finalizes of two items fails.
- **The approve:** `wingfoil memory history <id> --format json` at the head: the last entry that
  changes the item's state **must** be the `approve` to the type's approved state (`approved` for a
  task, `resolved` for a bug), and the item **must** be at that state, which is in the main's
  `where` (plan-104 step 2's ruling).
- **The approve is WingFoil's, and new.** The approve commit **must**:
  - show, in `memory history`, an approver and a WingFoil version;
  - have one parent and change one file, the item's own, in one line, the `status` of its
    frontmatter, its mode unchanged;
  - have equal author and committer dates, as WingFoil writes them: a rebase or an amend changes the
    second, so a rewritten approve needs a new approve;
  - not be already on the integration branch: not an ancestor of `refs/remotes/origin/<GATE_BRANCH>`
    on a pull request, nor of the merge's first parent on a push. So the approve is recorded on the
    item's branch, and each approve merges once.
- **The content is the approved one.** The head's tree **must** equal the approve merged with the
  integration branch, and nothing else:
  - the integration branch is read at the merge bases of the head and
    `refs/remotes/origin/<GATE_BRANCH>` (on a push, of the merge's second and first parents), all of
    them (`git merge-base --all`), in the order git prints them;
  - starting from the approve commit, each base it does not already contain is merged in turn with
    `git merge-tree --write-tree`, each result written as a commit of both parents (`git
    commit-tree`) that no ref names, with an identity the script sets itself; with no base left to
    merge, the expected tree is the approve's own;
  - a merge that is not clean fails, as does a tree that differs. The message names the approve and
    the files: those that differ or, when a merge is not clean, those in conflict. It also names the
    commits of `<approve>..<head>` that the integration branch does not hold and that change one of
    those files against their first parent, merge commits included; when there is none, as when a
    merge dropped the integration branch's work, it names the merge commits of that range.
  - So the integration branch merged in after the approve passes when git merges it by itself, with
    its default options, and a conflict solved by hand needs a new approve; a later commit and its
    revert pass; the finalizes, empty commits, pass.
  - With `GATE_BRANCH` unset there is no base: the expected tree is the approve's, and whether the
    approve is new is not read. The pack's CI file always sets it.
- **The finalize:** `git log` at the head **must** hold a commit that descends from the approve
  commit (`git merge-base --is-ancestor`) and whose trailers read `WingFoil-Phase:
  pull-request-integration.gate completed` (`pull-request-bug-integration` for a bug) and
  `WingFoil-Element: <type>:<id>`. `memory history` does not list a finalize, an empty commit
  touching no element file (plan-105 step 2; the approver's ruling, option (a)).
- **The merge method:** on a push to the integration branch, each first-parent commit the push adds
  is either a merge commit of two parents whose second parent passes the checks above, or a commit
  with no parent outside the integration branch that the forge did not create from a pull request
  (the forge's API). The merge commit's item is the one the `WingFoil-Element` trailer of the gate's
  finalize names among the commits the pull request brings (`<first parent>..<second parent>`),
  cross-checked with the title in the merge commit's message when one is there: no finalize, or a
  title naming another item, fails. A merge commit of more than two parents fails, and a squash or
  a rebase of a pull request fails visibly. The README's branch protection allows only merge
  commits for pull requests, and says how the records after `merge` (its finalize, the item's
  `done` or `closed`) reach the branch.
- **The merge commit's own content:** on the same push, the tree of a two-parent merge commit
  **must** equal git's own merge of its first and second parents (`git merge-tree --write-tree`): a
  file added in the merge, or a conflict solved in it, fails.
- The script calls only the pinned WingFoil CLI, `git` and, for the merge method, the forge's CLI;
  it exits non-zero with a message naming what is missing: 1 for a failed check, 2 for a fault of
  its environment. It needs git 2.38 or later: on an older git, or when `git merge-tree` exits
  neither 0 nor 1 (1 is a merge that is not clean, a failed check), it exits 2 with git's own
  message and the version needed.
- **What the gate does not refuse,** stated in the pack's README with what a project can do about
  it:
  - an approve written by hand with WingFoil's trailers copied, and work placed under a real approve
    by a rewrite of the branch that also resets the approve's dates, or that is made within the
    approve's own second, the dates being in seconds: nothing in the history tells them from a real
    approve. Signed commits required by the forge are the stronger proof, which the pack does not
    require;
  - an approver's email that `dna.yaml` does not list: the script does not compare them, since who
    copies the trailers copies the email;
  - a gate's finalize written by hand: it grants nothing without a valid approve, and one that
    carries a file fails on the content.
- **What it refuses though nobody added anything,** stated in the README too:
  - the merge bases are read once, at the end, so a branch that merged the integration branch in
    several times, every merge automatic, can fail when git's single merge of the last state differs
    from the successive ones or is not clean: for example when the integration branch made the
    item's own change and then changed it again, or renamed a file the item edits and then rewrote
    it. The way back: the branch taken back to before the approve, and a new approve;
  - a pull request's check run again after its merge (a re-run, or an edit of its title or body)
    fails, its approve being on the integration branch by then; the check that counts after the
    merge is the push's.

### 6.5 The governance check

The script moves to a rule of WingFoil's governance-check verb (WingFoil dl-222) when a release
ships it (dl-049 D5, Q4 (b)); the CI file then calls the verb, and the pack's next version drops the
script. Nothing in the format changes.

### 6.6 Another forge

Another forge is another binding set for the same two tokens (dl-049 Q6 (a)): a project binds
`forge.open_pr` and `forge.merge_pr` in its project map (§3.3) to its forge's program and arguments,
or a later version of the pack ships them. No schema changes. The fake forge's contract (the
charter's Acceptance) keeps the same two operations. `forge.check_gate` stays `manual:
true` on every forge.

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

- **§5**, item 2: "`pack.yaml` and `catalog.yaml` are format 2 in this specification; presets,
  transitions and `compat.yaml` are format 1." becomes:
  > `pack.yaml` and `catalog.yaml` are format 3 in this specification, `compat.yaml` format 2;
  > presets and transitions are format 1.

  After the bullet "**Format 2**":
  > - **Format 3** (spec-004): `pack.yaml` gains the `bindings` fragment kind (§7.9),
  >   `contents.extras` (§6.1, §6.4) and a parameter's `match` (§8.1); `catalog.yaml` moves to
  >   format 3 when it first lists a format-3 version, its `pack_format` allowing 3 and a version's
  >   `formats` the kind `bindings` (§11); `compat.yaml` moves to format 2, its `kinds` gaining
  >   `bindings` (§12). A pack moves to format 3 only when it ships the fragment, an extra or a
  >   parameter's `match`, a major release for a published pack (`pack-semver`); formats 1 and 2
  >   stay valid and readable.

  The last bullet of item 2 becomes:
  > - The frozen schemas are `schema/pack.v1.schema.json`, `schema/pack.v2.schema.json`,
  >   `schema/catalog.v1.schema.json`, `schema/catalog.v2.schema.json` and
  >   `schema/compat.v1.schema.json`; `pack.schema.json` and `catalog.schema.json` validate format
  >   3, `compat.schema.json` format 2.
- **§6.1**, in the layout, after `fragments/memory.yaml` and after `agents/section.md`:
  > `fragments/bindings.yaml  optional, format 3 (§7.9)`
  >
  > `extras/<path>            zero or more, format 3: files the project adds, never composed (§6.4)`
- **§6.2** (beyond point 9's list; plan-105 step 7 records it), the table's rows:
  > | `format` | yes | `2`, or `3` for a pack that ships the `bindings` fragment, an extra or a parameter's `match` (§5); a pack published at `1` keeps format 1's rules. |
  >
  > | `formats` | yes | … `mcp` included in format 2 (§7.8), `bindings` in format 3 (§7.9). … |
- **§6.4**, the `fragments` bullet and a new bullet:
  > - `fragments`: a subset of `[dna, roles, memory]`, in that order; in format 2, of `[dna, roles,
  >   memory, mcp]`, `mcp` last (§7.8); in format 3, of `[dna, roles, memory, bindings, mcp]`, in
  >   that order;
  > - `extras` (format 3): paths relative to `extras/`, each a file the composer never writes or
  >   substitutes; the README names each one's target in the project (spec-004 §4).
- **§7.6**, a new last bullet:
  > - Files under `extras/` are not asset files: the composer never writes them (§6.4). The forge
  >   adapter manifests (spec-004 §5) are a provisional asset kind, `forges/<name>.yaml`, copied
  >   whole with one owner per file once a release reads it; until then no pack ships one (§12).
- **§7.9**, a new section:
  > ### 7.9 `bindings`: token bindings (format 3)
  >
  > A pack may ship `fragments/bindings.yaml`, of WingFoil's `workflows/bindings.yaml` kind (dl-153)
  > at format 1: `actions` and `checks` only. Each entry is exactly one of `run` (an anchored `args`
  > pattern per placeholder, each placeholder a whole element; for a check, an optional `severity`)
  > or `manual: true`. A pack binds only tokens its own workflows use, its conditional entries'
  > included, in its unconditional fragment (§6.5, O14), and never a built-in token.
  >
  > - **The merge.** The composer writes `.wingfoil/workflows/bindings.yaml` (`format: 1`,
  >   `version: 1`) from the packs' fragments in composition order (§7.1), then the project map.
  >   **One owner per token:** a token bound by two packs fails the composition, even with equal
  >   bindings, as §7.8's servers do. No binding: no file.
  > - **The project map**, an input of the composer (§17), of the same kind, never in a preset
  >   (§15), merged last: in `actions` a project entry replaces a pack's binding of the same token,
  >   the one exception to §7.2 that lets a later input replace a value; in `checks` it never
  >   replaces a pack's binding, which would loosen a gate; in either it may bind a token no pack
  >   binds. The composer prints a notice naming each replaced token.
  > - **Parameters** stand in a `run` element or an `args` pattern only as the whole of a
  >   double-quoted scalar, and only parameters that declare a `match` (§8.1).
- **§8.1**, after "**Every value is validated**":
  > - **`match`** (optional, format 3): an anchored regular expression every value of the parameter
  >   matches. A parameter that stands in a `run` element, an `args` pattern or a workflow token's
  >   argument declares one, so only a format-3 pack places a parameter there; each of its values
  >   matches it and contains none of `{`, `}`, `"`, `\`, whitespace and, in a token, `,` and `)`
  >   (§7.9, §18).
- **§8.2**, the second bullet:
  > - `pack.yaml`, `README.md`, `CHANGELOG.md` and the files under `extras/` are not substituted.
- **§11**, after the catalog's example:
  > From `pack.yaml` format 3 (§5), `catalog.yaml` is format 3: a version's `pack_format` may be 3
  > and its `formats` may name `bindings`. The catalog moves to format 3 when it first lists such a
  > version.
- **§12**, the `kinds` bullet's third sentence ("WingFoil's other kinds, … the pack format
  unchanged.") becomes:
  > From `compat.yaml` format 2, `bindings` (WingFoil's `workflows/bindings.yaml`, dl-153) is
  > listed too, read from 0.3.0 (spec-004 §3.5); packs ship it from `pack.yaml` format 3 (§7.9).
  > The adapter manifests are not listed: packs ship none (spec-004 §5 for the forge adapters), and
  > their changes, such as v0.3's `mcp.via: config-arg`, leave the pack format unchanged.

  The bullet's first sentence ("the seven dl-149 kinds") reads "the dl-149 kinds", and its
  `workflows` and `mcp` sentences stay.
- **§15**, under the preset's keys:
  > - A preset carries no `bindings`: a project's bindings are project values (§7.9).
- **§16 O4**, its row:
  > | O4 | `workflows/bindings.yaml`: a kind at format 1 (WingFoil dl-153). **Settled again** by
  > spec-004: packs ship it from `pack.yaml` format 3 (§7.9). | settled |
- **§17**, the opening sentence:
  > Given packs (as catalog pack ids with ranges, or local paths), parameter values, a project map
  > of bindings (§7.9) and an output directory, it:

  Item 2 gains "and the project map against WingFoil's bindings kind"; item 5 and item 8:
  > 5. substitutes parameters (§8), merges the fragments (§7.2–§7.5, §7.9), copies the asset files
  >    (§7.6), those of a conditional entry only with its pack (§6.5), generates `workflows.yaml`
  >    (§7.7), and writes `workflows/bindings.yaml` from the packs' fragments and the project map
  >    (§7.9);
  >
  > 8. prints, as notices, each tension the composition holds, with its resolution (§6.2), each
  >    `mcp` restriction whose server no pack of the composition declares (§7.8), and each token
  >    the project map replaces (§7.9); a notice never fails the composition.
- **§18**, the bullet "`contents.fragments` is in the order `dna`, `roles`, `memory`, then `mcp` in
  format 2 (§6.4)" gains, before its `(§6.4)`:
  > ; in format 3 `dna`, `roles`, `memory`, `bindings`, `mcp`

  and, under "`pack.yaml` and the pack directory":
  > - a bindings fragment binds only tokens of the pack's own workflows, no built-in token, each
  >   entry exactly one of `run` or `manual: true`; every placeholder a whole `run` element with an
  >   anchored `args` pattern; a parameter in a vector or a pattern only as a whole quoted scalar,
  >   declaring a `match` its values pass (§7.9, §8.1) (lint);
  > - two packs binding one token fail the composition; a project map replacing a pack's check
  >   binding fails it; every value of a parameter with a `match` passes it (composer);
  > - every file under `extras/` is listed in `contents.extras` (lint).

### 8.2 To `pack-authoring`

In a commit of its own, as spec-003 §10.2 did (plan-105 step 7 records it, beyond the list of its
point 9): after the bullet on fragments, the bindings fragment and its rules (spec-001 §7.9); after
the bullet on the files a pack may ship, `extras/` and the README's target paths (spec-001 §6.4).

### 8.3 To the charter and the root README

- **The charter** gets an Execution Note citing this specification for its Open points 1 … 5, the
  amended tokens (§6.1) and the gate's contract (§6.4).
- **The root `README.md`'s list of specifications** gains this one.

## 9. Checks

Owed, in the row of the `tooling-change` plan before the pack's `author` (plan-105 point 10):
- **the schemas:** `schema/pack.schema.json` at format 3 (`bindings`, `extras`, a parameter's
  `match`), `pack.v2.schema.json` frozen; `catalog.schema.json` at format 3 (`pack_format` 3, the
  kind `bindings` in a version's `formats`), `catalog.v2.schema.json` frozen;
  `compat.schema.json` at format 2 (`bindings` in `kinds` and `reads`), `compat.v1.schema.json`
  frozen; `compat.yaml` and the golden fixture's copy (`kinds`, each release's `reads` from 0.3.0);
- **the index** (spec-002 §3.3, outside the contract): `index/catalog-index.schema.json` at format 3
  (`pack_format` 3 allowed), `index/catalog-index.v2.schema.json` frozen; the index written at
  format 3 once it holds a `pack_format` of 3, at 2 until then, and checked against the schema of
  its format (plan-106 ruling C);
- **the composer:** the merge of §3.2 and §3.3, its failures and its notice; the project map as an
  input, validated; a parameter's `match` on every value; `extras/` neither copied nor substituted;
- **the lint:** §8.1's §18 rules;
- **the matrix:** it reads the composed `bindings.yaml`, so a composition holding the pack passes
  `workflow list` with no warning;
- **the review** (`pack-release-cycle` › `prepare`): the README names no extra's target under
  `.wingfoil/` or `AGENTS.md` (§4);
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
- 2026-12-10: independent review (dl-017) of `2572f859`: approve after amendments; no blocker, three
  major (`compat.yaml` format 2, a decision beyond the outline; the push check accepting the pack's
  own records after `merge`; `--body-file` in the open vector, a change of the ruled vector), eight
  medium (the parameter key renamed `match`, its rule checked on values; the format-3 trigger with
  `match`; the CI file's branch filters, extras being never substituted; the fold-back's missing
  blocks for §5, §6.2, §7.6, §18 and §12's kept sentences; §7.9, §11 and §17 written as quoted text;
  the extras' targets a review rule; F-057 made reproducible with WingFoil alone), nine minor and
  three nits. All applied, with the reviewer's text, in the commit that records this note. The
  `compat.yaml` format 2, the `catalog.yaml` format 3 and the `--body-file` go to the approver
  before `submit` (dl-019); a re-review follows (`engine-practice` rule 6).
- 2026-12-10: re-review (`engine-practice` rule 6) of `e60d2cfe`: approve after amendments; no
  blocker, no major, four medium (§5's quoted sentence in full, so the fold-back drops
  "`compat.yaml` … format 1"; the §6.2 `format` row matching the format-3 trigger; F-057's task
  machine and approver member stated, its plan started with `workflow start`), four minor (§12's one
  sentence; the lint on the `default`, parameters having no examples; §6.2 recorded beyond point 9;
  a parameter in a token only in a format-3 pack) and one nit (where §18's clause goes); none
  changes a decision, a rule or a scope. All applied in the commit that records this note.
- 2026-12-11, plan-106 (ruling C, dl-020): erratum. §9 does not list the index:
  `index/catalog-index.schema.json` moves to format 3 (`pack_format` 3 allowed,
  `catalog-index.v2.schema.json` frozen) and the index is written at format 3 once it holds a
  `pack_format` of 3, made by task-122. Listed at plan-106's close (`repository-practice` rule 8).
  The body stays as approved.
- 2026-12-11, plan-107 (step 2): the erratum of 2026-12-11 (plan-106 ruling C) folded back: §9 gains
  the bullet on the index; §3.5 stays as written, since it lists the files of the contract with
  WingFoil, in `schema/`, and the index lies outside it (spec-002 §3.3). The approver's ruling at
  plan-106's close (dl-020).
- 2026-12-17, plan-110 (step 4): task-125's four readings that tighten §6.4 (the approver's dl-019
  rulings of 2026-12-12 and 2026-12-14) folded back into §6.4, as the approver ruled at plan-108's
  close (dl-020): the item's id read from the title first, the title and the `Implements:` line both
  read, two different items failing; the commits a pull request brings read as `HEAD --not
  refs/remotes/origin/<GATE_BRANCH>`, the whole history only with `GATE_BRANCH` unset; a pull
  request bringing two items' gate finalizes, and a merge commit of more than two parents, failing;
  the push check's item from the gate finalize's `WingFoil-Element` trailer, cross-checked with the
  merge message's title. The missing ref's failure is the gate script's, as task-125's review fixes
  built it (`d9d41f7c`). In the same commit, an erratum of §3.5 (plan-110 point 2 (a), the
  approver's ruling of 2026-12-16): the catalog moves to format 3 "at the latest" when it first
  lists a format-3 version, with spec-001 §5 and §11, and `catalog.yaml` and its fixture
  `tests/fixtures/catalog/catalog.yaml` at `format: 3`. §8.1 quotes the amendment to spec-001 as it
  was made, unchanged. The rest of the body stays as approved.
- 2026-12-25, plan-123 (step 2): §6.4 and §6.1 amended for bug-021, before the script that
  implements them (the approver's rulings of 2026-12-25 on that plan's points 1 … 4). §6.4 gains the
  approve's own conditions, the content rule, the merge commit's content, git 2.38 as the oldest and
  what the gate does not refuse; §6.1 the manual token `forge.check_gate`, in place of
  `agent.execute` at `gate`. Implemented by `governance/pull-request-merge` 2.0.0: 1.0.0's script
  and subs follow the text before this note. The rest of the body stays as approved.
- 2026-12-25: independent review of `76b4b457` (dl-017), its probes on scratch repositories and a
  scratch composition: approve after amendments; no blocker or major, three medium (`agent execute
  --next` not prevented by the manual token; the limit on repeated merges wider than one cause; the
  message undefined when a merge is not clean), three minor (exit 2's message; a rewrite within the
  approve's own second; the check run again after the merge) and three nits, all applied with the
  reviewer's text in the commit that records this note. None changes a rule, so no re-review.
- 2026-12-25: the approver's OK on the amended text as at `6692d9e4` (plan-123 › The approver's
  rulings).
- 2026-12-27, plan-124 step 6: §5, the listener's line refers to spec-005 (§12 there), its events
  being those of dl-049 D3 and a review reaching it through a first workflow. No rule of this
  specification changes.
