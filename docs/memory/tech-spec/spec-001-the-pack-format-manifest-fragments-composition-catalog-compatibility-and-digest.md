---
id: spec-001-the-pack-format-manifest-fragments-composition-catalog-compatibility-and-digest
type: tech-spec
title: "The pack format: manifest, fragments, composition, catalog, compatibility and digest"
status: approved
tags: ["packs","format","contract"]
---

## 1. Purpose and scope

This specification fixes the format of a WingFoil-Templates pack, and how packs are composed into a
project's `.wingfoil/`. It also fixes the files of this repository that WingFoil reads to list,
resolve and verify packs: `catalog.yaml`, `compat.yaml`, presets and transitions. Its JSON Schemas,
under `schema/`, are the machine-readable half of the contract with the WingFoil CLI
(`sw-life-cycle` › `specification`).

It implements `docs/01_vision/06_features.md` F1.1–F1.7 and F2.1–F2.6, and sequencer milestone M0
(waves W1–W4). It applies:
- dl-001: the pack model;
- dl-002: compatibility by formats and capabilities;
- dl-003: `base`, the slots, the `governance` axis, AGENTS.md R1–R4;
- dl-004: identifiers, tags, branches, digest, ruled 1(a), 2(a), 3(b), 4(a);
- dl-008: no `operations` slot;
- dl-022: the scope of `base`, the `software` foundation pack, a methodology's `delivery` only with
  `software`;
- adr-001: the reference composer;
- WingFoil dl-149: the `format:` key.

Two deviations from approved texts were ruled by the approver on 2026-10-06, at the independent
review:
- **No `workflows.yaml` fragment.** F1.2 and plan-012 name fragments of `dna`, `roles`, `memory` and
  `workflows`. The composer generates `workflows.yaml` from each pack's inventory instead (§7.7),
  because a hand-written include list duplicates `contents` and can drift from it.
- **Required parameters without a default.** F1.3 and the `pack-authoring` directive say that every
  parameter has a default. A parameter such as `project_name` has no generic default, and inventing
  one would put a project value in a pack. §8.1 therefore allows a parameter without a default,
  which makes it required. The `pack-authoring` wording is aligned in a later configuration change,
  from an approved element, with a `version:` bump.

Out of scope:
- how WingFoil downloads, locks, upgrades and merges packs with a project's own files (WingFoil
  dl-138; feedback notes T5, T7);
- the declaration of phase methods (dl-007, `pending`);
- the content of any pack, which belongs to its charter.

The key words **must**, **must not**, **should** and **may** are normative.

## 2. Terms

| Term | Meaning |
|---|---|
| **pack** | A directory under `packs/` with a `pack.yaml`, versioned on its own (dl-001 D4). |
| **catalog pack id** | The pack's identifier in `catalog.yaml`, tags and `requires`: `base`, `software`, `<axis>/<name>` or `phase/<slot>/<name>`. |
| **pack name** | The last segment of the catalog pack id. Unique across the whole catalog (dl-004 1(a)). |
| **axis** | A concern a project chooses a pack for (§3). The foundation packs are outside the axes. |
| **foundation pack** | `base`, the core of every project governed by WingFoil, or `software`, the software layer above it (§3, dl-022). |
| **conditional part** | The part of a pack's content and requirements that counts only in a composition holding a given pack: one or more conditional entries, each naming its pack in `with` (§6.5). |
| **tension** | A pack a pack combines with only with care, declared with its resolution in `tensions` (§6.2); it never makes a composition fail. |
| **slot** | A workflow name that `sw-life-cycle` or `delivery` (directly or through the methodology's sub-workflows) includes and that one pack fills (§9). Slots exist only in a composition with `software`. |
| **overlay** | A pack that only adds to or tightens the packs composed before it (dl-001 D1). |
| **fragment** | A partial `dna.yaml`, `roles.yaml` or `memory.yaml`, or, in format 2, a pack's MCP server declarations (`mcp`), or, in format 3, its token bindings (`bindings`), merged with the other packs' (§7). |
| **asset file** | A file copied whole into the project: a workflow, a directive, a Memory template (§6). |
| **composition** | The resolved, ordered set of packs with their parameter values, and the `.wingfoil/` it produces. |
| **composer** | The program that turns a composition into files: the reference composer of adr-001, or WingFoil. |
| **file kind** | A kind of file WingFoil reads, with its own format counter (WingFoil dl-149). |

## 3. Axes, cardinalities and overlays

A composition holds `base`, optionally `software`, and packs chosen along these axes (dl-001 D1,
dl-003 D1/D6, dl-008, dl-022):

| Axis | Cardinality | Overlay | Notes |
|---|---|---|---|
| *(foundation)* `base` | exactly one, always | no | Composed first. Every other pack requires it. Serves every project governed by WingFoil, software or not (dl-022 S1, S2). |
| *(foundation)* `software` | at most one | no | Composed right after `base`. Ships the software Memory types and the life cycle with its slots (dl-022 S3). |
| `methodology` | exactly one with `software`, at most one without | no | Fills the `delivery` slot only in a composition with `software` (§6.5, §9). |
| `phase` | at most one per slot | no | Slots `inception`, `specification`, `release`, `end-of-life`. |
| `blueprint` | any number | no | |
| `governance` | any number | no | |
| `team-mode` | at most one | yes | |
| `stage` | at most one | yes | Scale: `prototype` → `mvp` → `production` → `maintenance` → `sunset`. The functions of operations belong here (dl-008). |

- Every pack except `base` **must** require `base` exactly once, written `base@^<major>`, for
  example `base@^1` (dl-003 D1). `base` requires nothing.
- `software` requires `base@^<major>` only. Every phase pack **must** require `software`, written
  `software@^<major>`, and so **must** every pack that uses a Memory type, a workflow, a directive
  or a parameter shipped by `software` outside a conditional entry with `software` (§6.3, §6.5).
- A composition without `software` has no life cycle: no `sw-life-cycle`, no slot, and no phase
  pack. Its methodology, if any, contributes everything but its entry with `software` (dl-022 S3).
- Every pack **must** only add to or tighten what the packs composed before it ship (§7). An
  overlay is composed after every non-overlay pack, so it can tighten them all.
- The axes, cardinalities, slots and stage scale are data of `catalog.yaml` (§11), so that a resolver
  reads them rather than hard-coding them.

## 4. Identifiers

- **Pack name:** `^[a-z][a-z0-9]*(-[a-z0-9]+)*$`, unique across the catalog whatever the axis or
  slot (dl-004 1(a)). The names `base` and `software` are the foundation packs'.
- **Catalog pack id:**
  - `base` and `software` for the foundation packs;
  - `phase/<slot>/<name>` for a phase pack;
  - `<axis>/<name>` for every other pack.
- **Pack directory:** `packs/<catalog pack id>/`.
- **Memory element:** `pack-<axis>-<name>`; the foundation packs are `pack-foundation-base` and
  `pack-foundation-software`. `foundation` is a value of the element's `axis` field only. In
  `pack.yaml` and `catalog.yaml`, the foundation packs have no axis (dl-004 1(a), as amended by
  dl-022).
- **Tag** of a published version: `<catalog pack id>@<version>`, for example `base@1.0.0`,
  `methodology/kanban@1.2.0`, `phase/inception/lean-inception@1.0.0` (dl-004 2(a)).
  - The tag is annotated, points at the commit recorded in `catalog.yaml` (§11), and is never moved
    or deleted.
  - Every tag ends in a `<name>@<version>` segment, so no tag name is a prefix directory of another
    and git's ref rules hold.
- **Maintenance branch** of an N-1 line, from WingFoil 1.0 only (dl-002):
  `maint/<catalog pack id>/<major>.x`, for example `maint/methodology/kanban/1.x` (dl-004 3(b)).
- **Version:** SemVer 2.0 `MAJOR.MINOR.PATCH`, with no pre-release or build part. `pack-semver`
  gives the bump classes. Every published version is `1.0.0` or later; `0.x` is not used.

## 5. The `format:` key

WingFoil dl-149 gives every WingFoil file a `format:` key, distinct from `version:`:
- an integer counter per file kind, bumped only on a backward-incompatible change of that kind;
- an absent key reads as `format: 1`.

This specification applies it twice.

1. **Files a pack ships for WingFoil.** Every fragment, workflow, directive and Memory template
   **must** declare `format:`, even where its value is 1:
   - at the top of a YAML file;
   - in the frontmatter of a Markdown file.

   The value is the WingFoil format of that file kind that the file is written in. The pack's
   `formats` map (§6) **must** list the same value for each kind it ships, and every file of one kind
   in one pack **must** have the same format.

   WingFoil v0.3 keeps every kind at format 1 and adds optional keys without bumping it, as dl-149
   allows (read at `wingfoil/wingfoil@ffa9bf6b`). A format therefore does not say which keys a
   release knows. A pack **must not** use a key unknown to a release its computed range claims
   (§12): WingFoil refuses unknown keys in some nodes (adapter manifests, a workflow phase's
   `cadence`) and accepts them elsewhere with the warning `unknown field(s) ignored`, which the
   compatibility matrix does not allow (`pack-compatibility`). The matrix enforces it; once a
   capability names such a key, the pack also declares it.
2. **This repository's own files.** `pack.yaml`, `catalog.yaml`, `compat.yaml`, presets and
   transitions **must** declare `format:` at the top. Their counters belong to this repository; they
   follow dl-149's rule (bumped only on a backward-incompatible change) but not its default, since
   the key is required.
   - In `pack.yaml`, `version:` stays the pack's semver: its content revision, coherent with dl-149.
   - `catalog.yaml`, `compat.yaml`, presets and transitions have no `version:`. Their history is
     git's.
   - `pack.yaml` and `catalog.yaml` are format 3 in this specification, `compat.yaml` format 2;
     presets and transitions are format 1. `pack.yaml` and `catalog.yaml` stayed at format 1 through
     the amendment of dl-022, which added `conditional` and gave `foundation` two packs: nothing was
     published and no reader of them existed, and the specification was amended in place before the
     first publication. This section's rule applies from the first publication on.
   - **Format 2** (dl-024, dl-025): `pack.yaml` gains `tensions` (§6.2), a conditional part of
     several entries whose `with` names any pack composed earlier (§6.5), and the `mcp` fragment
     kind (§6.4); `catalog.yaml` copies the entries and records each version's `pack.yaml` format
     (§11). The bump is made for readers: a composer, a resolver or a future `pack-install` must
     tell a manifest it cannot read from one it can, and format 1's limit (one entry, `with`
     `software` only) is what format 2 lifts. Format 1 stays valid and readable: the packs published
     at format 1 stay at format 1, the composer and the lint pick the schema by the file's `format`,
     and a format-1 file keeps format 1's rules. A pack moves to format 2 only when it needs a key
     of format 2, and that move is a major release (`pack-semver`): a reader of format 1 cannot read
     the new version. A new pack is written at format 2, which the reference composer reads
     (task-088, plan-066); a pack published at format 1 stays there until a version needs a key of
     format 2.
   - **Format 3** (spec-004): `pack.yaml` gains the `bindings` fragment kind (§7.9),
     `contents.extras` (§6.1, §6.4) and a parameter's `match` (§8.1); `catalog.yaml` moves to
     format 3 at the latest when it first lists a format-3 version, its `pack_format` allowing 3 and
     a version's `formats` the kind `bindings` (§11); `compat.yaml` moves to format 2, its `kinds`
     gaining `bindings` (§12). A pack moves to format 3 only when it ships the fragment, an extra or
     a parameter's `match`, a major release for a published pack (`pack-semver`); formats 1 and 2
     stay valid and readable.
   - The frozen schemas are `schema/pack.v1.schema.json`, `schema/pack.v2.schema.json`,
     `schema/catalog.v1.schema.json`, `schema/catalog.v2.schema.json` and
     `schema/compat.v1.schema.json`; `pack.schema.json` and `catalog.schema.json` validate format
     3, `compat.schema.json` format 2.

A schema under `schema/` validates the current format of its file kind, and checks `format` as a
constant. When a format is bumped, the previous schema is kept, frozen, as
`schema/<kind>.v<N>.schema.json`, and the change produces a feedback note (`wingfoil-feedback`).

## 6. The pack directory and `pack.yaml`

### 6.1 Layout

```
packs/<catalog pack id>/
  pack.yaml               required: the manifest (§6.2)
  README.md               required: purpose, parameters, adaptation notes
  CHANGELOG.md            required: one entry per published version
  fragments/dna.yaml      optional (§7.3)
  fragments/roles.yaml    optional (§7.4)
  fragments/memory.yaml   optional (§7.5)
  fragments/bindings.yaml optional, format 3 (§7.9)
  fragments/mcp.yaml      optional, format 2 (§7.8)
  directives/<id>.md      zero or more (§7.6)
  workflows/<name>.yaml   zero or more (§7.6)
  memory-templates/<type>.md   zero or more (§7.6)
  agents/section.md       optional (§10)
  extras/<path>           zero or more, format 3: files the project adds, never composed (§6.4)
```

- No other file or directory is allowed. Symbolic links and git submodules are not allowed (§13).
- Every path segment matches `^[A-Za-z0-9][A-Za-z0-9._-]*$`, so paths are ASCII and need no
  Unicode normalization.
- The file stem is the asset's identifier:
  - a directive's `id`;
  - a workflow's `name`;
  - a Memory template's type.

  The identifier inside the file **must** equal the stem.

### 6.2 `pack.yaml`

```yaml
format: 2
id: methodology/kanban          # catalog pack id (§4)
axis: methodology               # absent for the foundation packs
name: kanban                    # equals the last segment of id
# slot: release                 # phase packs only; equals the middle segment of id
title: "Kanban"
description: >-
  Continuous flow under explicit WIP limits …
version: 1.0.0                  # the pack's semver (§4)
formats:                        # file kind -> WingFoil format the content is written in (dl-002)
  memory: 1
  roles: 1
  workflow: 1
  directive: 1
requires_capabilities: []       # WingFoil capabilities needed, from compat.yaml (dl-002)
requires:                       # catalog pack id @ range (§6.3)
  - base@^1
conflicts: []                   # catalog pack id, optionally @ range (§6.3)
parameters:                     # §8
  wip_limit: { type: integer, default: 3, description: "WIP limit of the in-progress column" }
contents:                       # §6.4
  fragments: [roles, memory]
  directives: [wip-limits]
  workflows: [replenishment]
  memory_templates: []
  agents_section: false
conditional:                    # §6.5: each entry counts only in a composition with its pack
  - with: software@^1
    contents:
      workflows: [delivery, kanban-delivery]
tensions: []                    # format 2: packs to combine with care (below)
```

| Field | Required | Rule |
|---|---|---|
| `format` | yes | `2`, or `3` for a pack that ships the `bindings` fragment, an extra or a parameter's `match` (§5); a pack published at `1` keeps format 1's rules. |
| `id` | yes | §4. Equals the directory path under `packs/`. |
| `axis` | yes, except the foundation packs | One of the axes of §3. Absent for `base` and `software`. Equals the first segment of `id`. |
| `name` | yes | §4. Equals the last segment of `id`. |
| `slot` | phase packs only | One of the `phase` slots. Equals the middle segment of `id`. |
| `title`, `description` | yes | Non-empty. English (dl-001 D8). |
| `version` | yes | §4. |
| `formats` | yes | Map from file kind (§12) to format, one entry per kind the pack ships, `mcp` included in format 2 (§7.8), `bindings` in format 3 (§7.9). May be empty only for a pack that ships no WingFoil file. |
| `requires_capabilities` | yes | Capability names from `compat.yaml` (§12), sorted, unique. May be empty. |
| `requires` | yes, except `base` | §6.3. Exactly one `base@^<major>` entry for every pack but `base`; empty or absent for `base`; `software` requires `base@^<major>` only. |
| `conflicts` | no | §6.3. |
| `parameters` | no | §8. |
| `contents` | yes | §6.4. |
| `conditional` | no | §6.5. Format 1: at most one entry, `with` naming `software@^<major>`, on a non-foundation pack that does not require `software`. Format 2: one or more entries, each `with` naming a pack composed earlier (§7.1, read as §6.5 says), at most one entry per pack id, on a non-foundation pack. Each entry's `contents` non-empty. |
| `tensions` | no | Format 2 only. Below. |

`schema/pack.schema.json` checks what JSON Schema can express. The lint rules (F3.5) check the
rest; §18 lists them for every file kind.

**`tensions`** (format 2, dl-025 D3) lists the packs this pack combines with only with care:

```yaml
tensions:
  - pack: stage/prototype         # §6.3's syntax; @<range> optional, absent meaning every version
    resolution: "Exploration only in the exploration scope; nothing in it is released before the
      requirements are traced (a bridge in stage/prototype and stage/production)."
```

- The stricter pack declares the tension, since it knows its constraints. A `tensions` entry never
  makes a composition fail and adds no requirement: it is neither `requires` nor `conflicts`.
- Each entry names a catalog pack id other than the pack itself, at most once, and no pack of the
  pack's `conflicts`; `resolution` is non-empty English text.
- The composer prints each tension the composition holds (both packs present, the range satisfied),
  with its resolution, as a notice (§17); the README and the index show them under "Combines with
  care" (spec-002).
- `conflicts` stays for real incompatibilities, where no resolution exists.
- A resolution that needs content is a **bridge**, shipped as a conditional entry by a pack composed
  later than the stricter one (§6.5).

`pack.yaml` has no `status` and no `bundled` field:
- the state of a pack is its Memory element's, and its published versions are in `catalog.yaml`;
- no pack is bundled in WingFoil's npm package: WingFoil installs packs from this repository
  (dl-021 R1, WingFoil dl-138 Action 3).

### 6.3 `requires` and `conflicts`

- An entry is `<catalog pack id>@<range>`. In `conflicts`, `@<range>` may be omitted, which means
  every version.
- `<range>` is a subset of node-semver:
  - a caret `^1`, `^1.2`, `^1.2.3`;
  - a tilde `~1.2`, `~1.2.3`;
  - an exact version `1.2.3`;
  - an intersection of `>=`, `>`, `<=`, `<` comparators separated by one space, for example
    `>=1.2.0 <3.0.0`.

  `||`, hyphen ranges, `x` wildcards and pre-releases are not allowed.
- A pack has at most one `requires` entry per catalog pack id. It never requires or conflicts with
  itself, and never conflicts with `base` or `software`.
- A composition **must** satisfy every `requires` of every pack, and **must not** contain two packs
  of which one `conflicts` with the other.
- The cardinalities of §3 are conflicts already, so packs **must not** restate them.
- A pack that uses a parameter, a Memory type, a role, a directive or an included workflow that it
  does not ship itself **must** `require` the pack that ships it (`pack-authoring`). The one
  exception is a conditional entry, whose `with` requires its pack for what that entry uses (§6.5).
  A server's `phases` entry that names another pack's workflow is a use of that workflow: the pack
  requires the pack that ships it (§7.8, dl-024 D1, finding 4). A restriction naming another pack's
  server is not a use, and adds nothing to this list (§7.8).
- A lookup by tag is not a use. A pack's file may name a tag, never a directive id, and let
  the agent read every directive of the composition that carries it, when the pack owns the
  tag, defines it in its own directive, and defines what happens when no directive carries
  it or none serves the case (spec-003 §5.2). A later pack's directive may carry it without
  the reading pack requiring the later one.

### 6.4 `contents`

`contents` is the pack's inventory. Each list holds identifiers, in the order the pack wants them to
appear in the composed files:
- `fragments`: a subset of `[dna, roles, memory]`, in that order; in format 2, of `[dna, roles,
  memory, mcp]`, `mcp` last (§7.8); in format 3, of `[dna, roles, memory, bindings, mcp]`, in
  that order;
- `directives`, `workflows`, `memory_templates`: file stems;
- `agents_section`: `true` when `agents/section.md` exists;
- `extras` (format 3): paths relative to `extras/`, each a file the composer never writes or
  substitutes; the README names each one's target in the project (spec-004 §4).

An absent list is empty, and an absent `agents_section` is `false`.

Every listed file **must** exist, and every file present under those directories **must** be listed
exactly once, in `contents` or in one conditional entry's `contents` (§6.5). The composer reads only
what they list.

### 6.5 The conditional part

A pack's `delivery` exists only in a composition with `software` (dl-022 S3), and a bridge between
two packs exists only in a composition holding both (dl-025 D4). A pack declares such content in an
optional `conditional` list of **entries**, each counting only when the composition holds the pack
its `with` names:

```yaml
conditional:                    # illustrative: a stage pack, composed after both packs named
  - with: software@^1           # format 1 allows this one entry only
    contents:
      workflows: [stage-release-gate]
      directives: []
  - with: governance/strict@^1  # format 2: any pack composed earlier, one entry per pack id
    contents:
      directives: [strict-exit-check]
```

- **Who.** Only a non-foundation pack carries `conditional`. In format 1, only one that does not
  require `software`, with one entry naming `software`. In format 2, a pack that requires `software`
  may carry entries whose `with` names another pack, and a pack that does not may also carry one
  naming `software`; a phase pack requires `software` (§3), so it carries none naming it.
- **`with`** is an entry of §6.3's syntax. Format 1 allows only `software@^<major>`; format 2 allows
  any catalog pack id composed earlier than the pack (§7.1), other than itself, at most one entry
  per pack id. It is a requirement that counts only when the composition holds that pack:
  - it never adds a pack, so resolution stays one pass;
  - when the composition holds the pack at a version outside the range, the requirement is
    unsatisfied, an error, never a reason to leave the entry out;
  - it names no pack of the pack's `requires`, and the pack does not `conflict` with it;
  - it counts as a requirement for §7.1's rule against requiring a later pack.

  "Composed earlier" is read statically, from the pack ids and `catalog.yaml`'s `axes` (with their
  `slots`), as the lint checks it (task-085): `software` is earlier than every non-foundation pack;
  a pack of another axis is earlier when its axis comes earlier in `axes`; within `phase`, a pack
  of an earlier slot is earlier. Any other pack of the pack's own axis is refused: of an axis of
  cardinality one, or of the same slot, it never composes with the pack; of a later slot, it is not
  composed earlier; of an axis of cardinality many, Kahn's order (§7.1) guarantees no order.
- **`contents`** may list `workflows` and `directives` only, by file stem, as §6.4, and lists at
  least one of them: an entry that adds nothing is refused.
  - In a composition with the entry's pack, its workflows and directives come after the pack's own
    and after the earlier entries', each list in its written order (§7.7).
  - In a composition without it, the composer leaves them out, and the generated `include` with
    them.
- **Isolation, per entry.** What is always composed uses nothing that exists only with an entry's
  pack, and no entry uses what exists only in another entry:
  - no fragment, unconditional workflow or roles assignment references a workflow or a directive of
    an entry, and no entry's file references one of another entry;
  - the `with` pack's parameters, Memory types, workflows and directives are used only inside that
    entry's files, so the parameter scope of §8.1 is checked per part (the unconditional part and
    each entry);
  - the AGENTS.md section is always composed (§10).
- **An entry's directive and the agent.** A directive an entry ships reaches no role through
  `roles.yaml`. When an agent needs it at a step of the entry's workflows, the pack names it
  in that step's `agent.execute` action, single-quoted and without braces, and its AGENTS.md
  section names it as present only with the entry's pack (§10; spec-003 §7.2). A pack may
  also let the agent read it by a tag the pack owns (§6.3); the tag is the pack's own. A
  plain `agent.execute` stays allowed; one that names a directive names one in the entry's
  scope (§6.3, §8.1): the pack's own or its required packs', the entry's own, or the `with`
  pack's or its required packs'.
- **Fragments are never conditional.** A pack therefore cannot tighten another pack's Memory types
  through this part (O14), and a bridge adds no Memory type and tightens none.
- **One owner, slots.** §7.6's one-owner rule and §9's slot rule are checked on the composition with
  every entry's pack and on each with one entry's pack left out in turn. A composition that §3's
  cardinalities or §6.3's conflicts forbid (two methodologies, two packs of an axis taking one or
  of one slot, a conflict either way) is not checked: `npm run validate` skips it with its line
  (`matrix <leg>: skipped, <reason>`) and the overlay lint does not compose it, neither failing.
  An entry whose pack cannot join a given composition is covered by a documented composition (a
  preset or a README example) holding the pack and the entry's pack (plan-039 R6, task-087).
- A methodology that does not require `software` ships `delivery` in its entry with `software`,
  never in `contents`; a methodology that requires `software` ships it in `contents` (dl-022 S3: a
  methodology does not always require `software`). A composition with `software` holds exactly
  one methodology; one without it holds at most one, which contributes no `delivery` (§3). The
  workflows of its own that `delivery` reaches are shipped in the same entry as `delivery` (§9,
  dl-026, read per entry).
- **Bridges** (dl-025 D4). A resolution that needs content is shipped by a pack composed later than
  the stricter one, as an entry whose `with` names the stricter pack (or a pack it requires that
  carries the shared constraint, so that one entry covers several stricter packs), with directives
  and workflows only. A move between stages, which replaces one `stage/*` overlay by another (§14),
  has two halves: the stage being left ships the rules that apply while it runs, and the target
  stage ships the check before the swap. The target stage's transition workflow is unconditional and
  names no directive of an entry: its step before the swap reads, in the target composition (the one
  the update produces, holding the target stage, before it replaces the project's files), every
  directive whose `tags` include `exit-check`, which the target stage's entries ship (one per
  stricter pack), and passes without them only when the target composition holds no pack that
  declares a tension with the stage being left (dl-025 finding 1, option (ii)).

## 7. Composition and the merge of fragments

### 7.1 Composition order

The composer orders the packs of a composition as follows. The order does not depend on how the
packs were given.

1. `base`;
2. `software`, when the composition holds it;
3. the `methodology` pack;
4. the `phase` packs, in slot order: `inception`, `specification`, `release`, `end-of-life`;
5. the `blueprint` packs;
6. the `governance` packs;
7. the `team-mode` pack;
8. the `stage` pack.

Within an axis of cardinality "many", the packs are sorted topologically on `requires` (Kahn's
algorithm): at each step, the next pack is the one with the smallest catalog pack id, in byte
order, among the packs whose requirements in that axis are already placed.

A `requires` that points to a pack later in this order (for example a blueprint requiring a stage)
is an error. A conditional entry's `with` counts as a requirement for this rule (§6.5).

### 7.2 General merge rules

Fragments are merged one pack at a time, in composition order: the result so far is the **base
side**, and the next fragment is the **incoming side**.
- **Mappings** merge by key. A new key is added at the end, in the incoming fragment's key order.
- **Scalars:** an incoming scalar for a key the base side already has **must** be equal to it.
  Otherwise the composition fails. A pack cannot change a value another pack set; the exceptions are
  the tightening rules of §7.5.
- **Lists** follow the rule their key declares in §7.3–§7.5:
  - a **set** keeps the base side's items, then appends the incoming items not already present;
  - a **keyed list** (a list of mappings with a `name`) merges an incoming item into the base item
    of the same `name` with these same rules, or appends it when the name is new.
- **Nothing is ever removed.** No fragment syntax deletes a key, an item or a state.

Definitions and the closing rule:
- **Set items** are scalars. Two items are equal when they have the same YAML type and value. A set
  whose items are mappings or lists fails.
- **Keyed-list items** are mappings with a `name`. An item without `name`, or two items with the
  same `name` in one fragment, fails.
- **Kind mismatch.** When the two sides hold different YAML kinds for one key (scalar, mapping,
  list), the composition fails.
- **Undeclared lists.** A list under a key that §7.3–§7.5 does not declare is treated as a scalar:
  the incoming list must be equal to the base side's, item by item and in order.
- **Otherwise: fail.** Any case these rules and §7.3–§7.5 do not allow fails the composition. A
  composer never guesses.

Each fragment **must** declare `format:` (§5), and every fragment of one kind in a composition
**must** have the same format. The composed file carries that format. Fragments carry no
`version:`; the composer writes `version: 1` in each composed file, and later content revisions
belong to the project (WingFoil task-183).

### 7.3 `dna.yaml`

| Key | Rule |
|---|---|
| `project.*` | Scalars, set once. In practice `base` sets them from parameters and the methodology, when there is one, sets `project.methodology`. |
| `modules` | Keyed list by `name`. |
| `stacks.technologies`, `stacks.methodologies` | Keyed lists by `name`. |
| `team.members`, `team.agents`, `team.roles` | Keyed lists by `name`. Within an item, `roles` and `executes_as` are sets. |
| `team.agents[].approval_authority` | Must be `false` in every pack (dl-005 G6; WingFoil's agent rule). |
| `paths.<category>` | Sets. A new category is a new key. |

### 7.4 `roles.yaml`

| Key | Rule |
|---|---|
| `assignments.<role>` | Set of directive ids. |
| `global` | Set of directive ids. |

Every directive id listed **must** be shipped by a pack of the composition or be one of WingFoil's
built-in directives.

### 7.5 `memory.yaml`: add or tighten

Besides `format:` (§5), a `memory.yaml` fragment has two keys, `defaults` and `types`. Any other
top-level key fails in format 1.

**Defining and tightening.**
- A type is **defined** by the first pack that declares it, with all its keys: `path`, `id_pattern`,
  `template` with its `file` and `frontmatter.required` (an empty list at least: WingFoil 0.3.0
  refuses a type without it), and optionally `name`, `description`, `tags`, `amendable`, `fields`
  (an authoring key WingFoil passes through) and `states`. `states` may hold `sequence`, `gates`,
  `waiting`, `returns` and `limits`, as WingFoil's `memory.yaml` declares them.
- `defaults` is defined by `base`.
- A later pack may **tighten** a type, or `defaults`, by the rules below, and may change nothing
  else. A key not listed here fails.

| Key | A later pack may |
|---|---|
| `path`, `id_pattern`, `template.file` | nothing: an incoming value must be equal |
| `name`, `description`, `tags`, `amendable`, `fields` | nothing: an incoming value must be equal, and a value for a key the defining pack left out fails |
| `template.frontmatter.required` | add fields (set), including when the defining pack's `required` is empty |
| `template.frontmatter.not_applicable_allowed`, `template.frontmatter.lists` | add fields (set), only fields the same fragment adds to `required`, so an earlier pack's required field is never loosened; repeating an entry already in the set, with the field in the fragment's `required`, changes nothing |
| `template.frontmatter.exempt` | never present in a pack: it names element ids, which are project values |
| `states.sequence` | insert states (below) |
| `states.gates` | add a gate on a state that has none, a state in `waiting` included; an existing gate's `reject` target must be equal |
| `states.waiting` | add its own states (below), including when the defining pack declared none |
| `states.returns` | nothing: an incoming `states` without `returns` keeps it, one with `returns` must equal it |
| `states.limits` | add a limit on a state that has none, or lower one (below), including when the defining pack declared none |

A pack that gives a type deriving from `defaults` its own machine (below) tightens it: it is not
the defining pack, so every row above applies to it as to any later pack.

**The effective machine.** A type defined with `states` has its own machine; its `states`
**must** have a `sequence`. A type defined without `states` **derives from `defaults`**:
- While no pack tightens it on its own, it follows `defaults.states`.
- An incoming `states` on it, with a `sequence`, `gates` or both, is a tightening of
  `defaults.states` as it stands at that point of the composition. It must pass the sequence and
  gate rules against it. From then on the type has its own machine: the merge of the two.
- **Every tightening of `defaults` applies to every type that derives from `defaults`,** whether
  it still follows it or already has its own machine. For the latter, the tightening is merged into
  the type's machine with the same rules, `base`'s `defaults` sequence being the reference sequence.

So an overlay that tightens `defaults` reaches every such type, whether or not another pack
tightened it first (§3). A type defined with its own `states` never derives from `defaults`.

This is the only way a type gets its own machine after its definition. It can add states and gates
to what it inherited, never replace them.

**Sequences.** Each sequence names each state once; a duplicate fails. A pack writes the whole
sequence it wants. An incoming `states` without a `sequence` leaves the sequence unchanged: B is A. The merge of the base side's sequence A and the incoming sequence B works as
follows:
1. B **must** contain the **reference sequence** as a subsequence, in the same order. The reference
   sequence is the type's sequence as defined, or, for a type that follows `defaults` or detaches
   from it, the sequence `base` defined in `defaults`.
2. The states common to A and B **must** appear in the same relative order in both, or the
   composition fails.
3. The merged sequence keeps every state of A and B. Between two consecutive common states, and
   before the first or after the last, the base side's own states come first, in A's order, then
   the incoming side's own states, in B's order.

So two packs that do not know each other can both insert states, and the result does not depend
on anything but the composition order of §7.1.

**Gates.**
- A gate's state, and its `reject` target, **must** be states of the merged sequence. A gate whose
  `reject` target is its own state fails.
- An existing gate is never removed, and its `reject` target never changes.

**Waiting, returns and limits.**
- `waiting` is a set of states of the merged sequence. A later pack may add only its own states:
  those of its incoming sequence that are not on the base side at that point of the composition,
  also on a type whose defining pack declared no `waiting`.
  Repeating an entry already present changes nothing. A tightening of `defaults` that adds a
  `waiting` entry reaches every type deriving from `defaults`, like any tightening of `defaults`.
- `returns` maps a state to an earlier state, both of the merged sequence. Since no state is
  removed and insertion keeps the relative order, a `returns` edge stays valid in every merge.
- `limits` maps a state of the merged sequence to a positive integer. A `limits.<state>` on a state
  without a limit is added, also on a type whose defining pack declared no `limits`; on a state
  with one, the merged value is the smaller of the two, so a limit only ever goes down and the
  result does not depend on which pack came first.

Which `reject` targets make sense (earlier or later states) is WingFoil's validation.

**Example.** The states are illustrative; the foundation packs' charters fix the real ones.
Suppose `base` defines `task` with `[draft, pending, backlog, in-progress, in-review, approved,
done]` and gates on `pending` and `in-review`. Two overlays, which do not require each other,
tighten it:

```yaml
# team-mode/agent-first, composed first (§7.1)
types:
  task:
    states:
      sequence: [draft, pending, backlog, ready, in-progress, in-review, approved, done]
      gates:
        ready: { reject: backlog }
# stage/production, composed after it
types:
  task:
    states:
      sequence: [draft, pending, backlog, in-progress, in-review, qa, approved, done]
```

The merged sequence is `[draft, pending, backlog, ready, in-progress, in-review, qa, approved,
done]`, with gates on `pending`, `ready` and `in-review`. Had stage inserted a state between
`backlog` and `in-progress`, it would have come after `ready`, because the base side comes first.

A second example, for a type that derives from `defaults`. `adr` has no `states` and `defaults` is
`[draft, pending, approved]`. `team-mode` gives `adr` the sequence
`[draft, pending, ai-review, approved]`; `stage` then tightens `defaults` to
`[draft, pending, approved, archived]`. `adr` ends as `[draft, pending, ai-review, approved,
archived]`, and every other type that derives from `defaults` gains `archived` too.

These fail composition:
- an incoming `[draft, pending, backlog, in-progress, approved, done]`, which drops `in-review`;
- an incoming sequence that swaps two existing states;
- changing a gate's `reject` target, or removing a gate;
- removing a required frontmatter field;
- `template.frontmatter.exempt` in a fragment;
- a type's definition without `template.frontmatter.required`;
- `not_applicable_allowed` or `lists` naming a field the same fragment does not add to `required`,
  unless it repeats an entry already in the set, with the field in the fragment's `required`;
- a new `waiting` entry on a state the incoming pack did not insert, or a different `returns`;
- redefining a type's `path`, `id_pattern` or template file, or a set-once key;
- a `states` on a type that replaces, rather than extends, the machine it follows.

These rules are the add-or-tighten rule of dl-003 D1 made exact.

### 7.6 Asset files

Asset files are copied whole, after parameter substitution (§8). They are never merged.

| Pack file | Written to (format 1) |
|---|---|
| `directives/<id>.md` | `.wingfoil/directives/built-in/<id>.md` |
| `workflows/<name>.yaml` | `.wingfoil/workflows/built-in/<name>.yaml` |
| `memory-templates/<type>.md` | `.wingfoil/memory/templates/built-in/<type>.md` |

- A pack names no install folder: its asset paths are relative to each kind, and the table is the
  reference composer's mapping in format 1. A pack writes only WingFoil-managed asset folders,
  never `custom/`, which belongs to the project (`pack-authoring`). WingFoil dl-138 ratified a
  `remote` asset class (Q3): `built-in/` stays WingFoil's own, and `pack-install` maps a pack into
  the `remote` class once dl-138's Action 2 tech-spec fixes its folder, layout and lock; the
  reference composer then follows it. That changes the composer, not the pack format (dl-021 R3,
  F-029).
- **One owner per file.** Two packs of a composition **must not** ship the same directive id,
  workflow name or Memory template. The one exception is a slot workflow (§9).
- A Memory template is shipped by the pack that defines its type. The type's `template.file` in that
  pack's `memory.yaml` fragment **must** be `memory/templates/built-in/<type>.md` in format 1: the
  one path a pack writes that names a folder, kept until O13 is settled. WingFoil reads the
  template from the path the type declares, so the `built-in/` folder keeps pack files apart from
  the project's own templates, as for directives and workflows.
- A directive id that equals one of WingFoil's own built-in directives (for example
  `architecture`) is an error in format 1 (§16).
- Files under `extras/` are not asset files: the composer never writes them (§6.4). The forge
  adapter manifests (spec-004 §5) are a provisional asset kind, `forges/<name>.yaml`, copied
  whole with one owner per file once a release reads it; until then no pack ships one (§12).

### 7.7 `workflows.yaml`

Packs ship no `workflows.yaml` fragment (§1, deviation). The composer generates the file from
`contents.workflows`:
- `format: 1` and `version: 1`. This specification fixes the composed `workflows.yaml` at format 1,
  so no pack declares the `workflows` kind; the compatibility check includes it (§12). When WingFoil
  bumps that kind, this specification is revised;
- `include`: one entry `workflows/built-in/<name>.yaml` per composed workflow (the folder follows
  §7.6's mapping), in composition order, then in each pack's `contents.workflows` order, followed by
  the `contents.workflows` of each of its conditional entries whose pack the composition holds, in
  the entries' written order (§6.5).

A slot workflow appears once, at the position of the pack whose file is used.

An include list written by each pack would duplicate `contents` and could drift from it. Workflows
include each other by name, never by path (`pack-authoring`, WingFoil bug-144).

### 7.8 `mcp`: MCP servers (format 2)

A pack may declare the MCP servers through which agents reach an external resource (a tracker, a
cloud provider), in `fragments/mcp.yaml` (dl-024). The kind's name is **provisional**: it is
WingFoil's to fix when a release reads it (dl-024 D2, D3). Until then no pack can ship it, since
§12's computed range of a pack whose `formats` names a kind no release reads is empty, and the
README's interim applies (spec-002 §2.3, dl-024 D5). The reference composer implements this
section once a released WingFoil reads the kind (plan-063 ruling 4).

```yaml
format: 1                       # illustrative: the kind's format is WingFoil's (§5, O16)
servers:
  - name: tracker               # illustrative
    transport: stdio            # stdio or http
    command: npx
    args: ["-y", "@vendor/tracker-mcp@2.3.1"]   # a pinned package version
    env: [TRACKER_TOKEN]        # variable names only, never values
    access: read                # read by default; write tools listed explicitly
    write_tools: []             # illustrative; access write needs a non-empty list
    vendor_hosted: true         # sends data to its vendor
    data_location: "EU"
    roles: [developer]
    phases: [delivery.build]    # illustrative syntax; a write tool only behind an approval gate
restrictions:
  deny: []                      # server names never enabled
  read_only: []                 # server names whose write tools are never enabled
```

- **Packs declare servers; they never ship server code** (D1). An entry names how to start or reach
  the server and pins it: `name`, `transport`, and either `command` with `args` holding a pinned
  package version, or `url` for a remote server; `env` names environment variables only
  (`security-secrets`; §18's secret lint applies); `access` is `read` unless write tools are listed,
  and `write` requires them listed; `vendor_hosted: true` with `data_location` for a server that
  sends data to its vendor (not `remote`, which §7.6 uses for the asset class); `roles` and `phases`
  say where it is enabled, a write tool only in phases behind their approval gate. Declaring a
  `command` leads WingFoil to start code a third party wrote: the approval at install is its
  safeguard (D4).
- **The merge** keeps §7.2's monotony:
  - `servers` is a keyed list by `name` with **one owner per server**: a second pack declaring the
    same name fails the composition. This list rule is new, departing from §7.2's merge of
    keyed-list items that share a name, and borrows §7.6's one-owner rule for asset files;
  - `restrictions.deny` and `restrictions.read_only` are sets (§7.2): they only grow and do not
    depend on order, so any pack restricts any server without editing its entry, and a stricter
    pack adds to `deny` the vendor-hosted servers it does not allow. Naming a server here is not a
    use of the declaring pack (§6.3);
  - a restriction whose server no pack of the composition declares produces a notice, not a
    failure (§17).
- **WingFoil's side** (D3; F-035): reading the composed declarations as a kind it names; adding the
  servers to the configuration every adapter passes to the agent, beside its own, through a
  placeholder in the adapter template or a merge WingFoil performs (an adapter with `mcp.via: args`
  has no template, so only a merge reaches it, finding 3); enabling a server only for its roles and
  phases at `agent execute`; resolving environment references at launch, never storing values;
  asking for explicit approval when a pack install or update adds or widens a server (D3 5, finding
  5); recording the MCP calls of an agent run with the run. The capability `mcp-servers` joins
  `compat.yaml`'s vocabulary only when a release's CHANGELOG names the feature, and a pack that
  ships `mcp` declares it in `requires_capabilities` (§12).
- **Security** (D4): an MCP server runs code and its responses can carry prompt injection; write
  access is never a default; the official catalog lists only servers published by the vendor of the
  resource or by a maintained open-source project (`pack-authoring`).

### 7.9 `bindings`: token bindings (format 3)

A pack may ship `fragments/bindings.yaml`, of WingFoil's `workflows/bindings.yaml` kind (dl-153)
at format 1: `actions` and `checks` only. Each entry is exactly one of `run` (an anchored `args`
pattern per placeholder, each placeholder a whole element; for a check, an optional `severity`)
or `manual: true`. A pack binds only tokens its own workflows use, its conditional entries'
included, in its unconditional fragment (§6.5, O14), and never a built-in token.

- **The merge.** The composer writes `.wingfoil/workflows/bindings.yaml` (`format: 1`,
  `version: 1`) from the packs' fragments in composition order (§7.1), then the project map.
  **One owner per token:** a token bound by two packs fails the composition, even with equal
  bindings, as §7.8's servers do. No binding: no file.
- **The project map**, an input of the composer (§17), of the same kind, never in a preset
  (§15), merged last: in `actions` a project entry replaces a pack's binding of the same token,
  the one exception to §7.2 that lets a later input replace a value; in `checks` it never
  replaces a pack's binding, which would loosen a gate; in either it may bind a token no pack
  binds. The composer prints a notice naming each replaced token.
- **Parameters** stand in a `run` element or an `args` pattern only as the whole of a
  double-quoted scalar, and only parameters that declare a `match` (§8.1).

## 8. Parameters

### 8.1 Declaration

```yaml
# illustrative: project_name and plan_id would be base's, adr_path software's
parameters:
  project_name:  { type: string, description: "dna.yaml project.name" }
  adr_path:      { type: path, default: "docs/memory/adr/{id}.md", description: "path of an ADR" }
  plan_id:       { type: pattern, default: "plan-{n}-{slug}", description: "id_pattern of the plan type" }
```

- **Name:** `^[a-z][a-z0-9_]*$`.
- **Types:**

  | Type | Value |
  |---|---|
  | `string` | Any text without control characters, `"` or `\`. |
  | `integer` | A base-10 integer. |
  | `boolean` | `true` or `false`. |
  | `path` | A relative POSIX path: no leading `/`, no `..` segment, no backslash. May contain WingFoil tokens (§8.3). |
  | `pattern` | An id pattern: no `/`, no whitespace. May contain WingFoil tokens (§8.3). |

- **List parameters.** A `string` parameter whose `description` begins with "List of" is a
  list parameter, its name preferably plural: items separated by `,`, each trimmed
  (spec-003 §3). Every value of it passes §18's item rule. WingFoil checks no value of a
  Memory field: a list parameter is the list a pack's files and directives use.
- **No value of any type contains `{{`**, so substitution is a single pass (§8.2).
- **Every value is validated** against the declaring pack's type before substitution: a `default`,
  a value set by a preset, and a value given at composition alike.
- **`match`** (optional, format 3): an anchored regular expression every value of the parameter
  matches. A parameter that stands in a `run` element, an `args` pattern or a workflow token's
  argument declares one, so only a format-3 pack places a parameter there; each of its values
  matches it and contains none of `{`, `}`, `"`, `\`, whitespace and, in a token, `,` and `)`
  (§7.9, §18).
- **Description:** required, so that the README and the CLI can show it.
- **Default:**
  - a parameter with a `default` is optional;
  - a parameter without one is required, and the composition fails if no value is given;
  - a pack **must not** carry project values (`pack-authoring`), so defaults are generic;
  - `project_name`-like parameters have no default.
- **Namespace:** the parameters of a composition share one flat namespace.
  - Each name is declared by exactly one pack of the composition.
  - A pack may use the parameters it declares and those of the packs it `requires`, directly or
    transitively. A conditional entry's files may also use those of its `with` pack and of the packs
    that pack requires (§6.5).

### 8.2 Substitution

- Every occurrence of `{{name}}` (exactly two braces, no spaces) in a fragment, workflow, directive,
  Memory template or agents section is replaced by the parameter's value, as text, before merging
  and copying.
- `pack.yaml`, `README.md`, `CHANGELOG.md` and the files under `extras/` are not substituted.
- A `{{name}}` that names no parameter in the pack's scope is an error.
- The text `{{` followed by anything else is left as it is. Format 1 has no escape and no filters.
- Substitution is textual, so a pack author places parameters where any allowed value keeps the
  file valid: inside double-quoted YAML scalars, or in Markdown text. In a YAML file, or in a
  Markdown file's YAML frontmatter, a parameter of any type other than `integer` and `boolean`
  stands inside a double-quoted scalar; a list parameter may also stand as the whole content of
  a flow sequence (`[{{name}}]`, spaces allowed between the brackets and the braces), only in
  the files of the pack that declares it. Any other placement is an error. The composer parses
  each YAML file after substitution and fails on a parse error.

### 8.3 WingFoil tokens pass through

Single-brace tokens belong to WingFoil and to the project, and the composer never interprets any of
them. Examples:
- WingFoil's id and path tokens `{id}`, `{n}` and `{slug}`;
- frontmatter-field tokens, each naming the element's field of that name (WingFoil's `{<field>}`):
  `{axis}` and `{name}` of this repository's `pack` id, and the fields `software`'s parameters use,
  `{version}` (`release_line_id`, `release_id`), `{release-line}` (`release_path`), as
  `software`'s charter states (Tokens and ids), and `{kind}`, the release kind (`minor` or
  `patch`) that WingFoil's own `release` adds and `software`'s does not declare, used by a
  project's `release_id` (WingFoil's `{kind}-{version}`);
- WingFoil's workflow-context tokens `{workflow}`, `{phase}` and `{scope}`, which its engine fills
  and which are given by hand from the CLI (WingFoil's `spec-001-memory-yaml-schema` at
  `wingfoil/wingfoil@cc31d7a8`, its v0.3.0); WingFoil's own `plan` path uses `{scope}` for the
  release-line and release nesting, for example `rl-v1/rel-v0.1` (its `.wingfoil/memory.yaml` and
  `spec-017-workflow-commands-and-state-deduction` §1, same commit);
- the project token `{release}`, a task's `release` field, also a frontmatter-field token
  (`software`'s charter, dl-015 C10).

A `path` or `pattern` value may contain them, so a project can set, for example,
`task_path: "docs/04_memory/{release}/{id}.md"` or `plan_path: "docs/05_plans/{scope}/{id}.md"`
(`base`'s parameters). Which tokens WingFoil fills, and from where, is WingFoil's.

## 9. Slots

Slots are workflow names reserved by the life cycle (dl-003 D4, D11; dl-008; dl-022 S3). They exist
only in a composition with `software`:

| Slot | Included by | Default shipped by | Filled by |
|---|---|---|---|
| `inception` | `sw-life-cycle` | `software` | a `phase/inception/*` pack |
| `specification` | `sw-life-cycle` | `software` | a `phase/specification/*` pack |
| `delivery` | `sw-life-cycle` | none | the `methodology` pack (required with `software`), in its conditional part |
| `release` | `delivery` (directly or through the methodology's sub-workflows) | `software` | a `phase/release/*` pack |
| `end-of-life` | `sw-life-cycle` | `software` | a `phase/end-of-life/*` pack |

- `software` ships `sw-life-cycle` (`kind: main`). It includes `inception`, `specification`,
  `delivery` and `end-of-life` by name, and ships the defaults above.
- `base` ships `retrospective` and `governance-evolution` (dl-022 S2, S4).
- The methodology ships `delivery` (`kind: sub`): in its conditional entry, with `with:
  software@^<major>` (§6.5), when it does not require `software`; in its `contents` when it does.
  `delivery` includes `release` and `retrospective` by name, at its own cadence (dl-003 D11,
  dl-006), directly or through sub-workflows the same methodology ships, at any depth, each shipped
  in the same part as `delivery`, the same entry when it is conditional (dl-026). The phase that
  includes `release` iterates over `release` with a `where` whose `status` is `[in-development,
  releasing]`, and it may add scope keys, each a frontmatter field the composed `release` type
  declares (dl-027). `retrospective` is not a slot, so no pack replaces it. In a composition without
  `software`, what runs `retrospective` is fixed by `base`'s charter.
- A phase pack of slot `<slot>` **must** ship `workflows/<slot>.yaml`, with `name: <slot>` and
  `kind: sub`. Its file replaces `software`'s default. This is the only case in which a pack's file
  replaces another's (§7.6). A phase pack requires `software` (§3), so it carries no conditional
  entry naming `software`.
- No other pack may ship a workflow named after a slot.
- There is no `operations` slot (dl-008). Operations is the stage overlays' concern.

## 10. The AGENTS.md section

`AGENTS.md` and every agent file at the repository root are never pack files (dl-003 R1). A pack
contributes at most one section, `agents/section.md` (R2):
- Markdown, with parameters substituted, and no frontmatter. It is not a WingFoil file kind yet
  (§12), so it carries no `format:` until WingFoil dl-137 defines one;
- `base`'s section opens with the level-1 heading of the file; every other section, `software`'s
  included, opens with a level-2 heading and contains no level-1 heading;
- it is composed whether or not any of the pack's conditional entries is (§6.5): a methodology's
  section may name `delivery` as present only with `software`, and a pack's section may name what
  an entry adds only with the entry's pack. A section names an entry's directive this way when
  the agent needs it (§6.5); until WingFoil exports `AGENTS.md`, this path reaches an agent only
  once the project pastes the region (R4);
- it contains no markers.

The composer writes no `AGENTS.md`. It produces the **generated region** as a separate output:
- the opening marker;
- the sections in composition order, separated by one blank line;
- the closing marker.

WingFoil generates the file and owns only that region; the rest of the file is the project's (R3).
Until WingFoil exports `AGENTS.md` (v0.4), projects paste the region by hand (R4).

The markers are **provisional** (feedback notes T14):

```
<!-- wingfoil:generated:begin -->
<!-- wingfoil:generated:end -->
```

They are realigned to the tech-spec of WingFoil dl-137 part (b), or earlier to WingFoil2's own
`AGENTS.md` if that lands first. The realignment changes this section and the composer, not the
packs.

### 10.1 Precedence

`base`'s section states the precedence of directives (dl-025 D2), so that an agent reads it with the
directives it is given. Each directive states its class on its first line (`pack-authoring`).

**The stricter rule always wins** (dl-025 D1): a pack never loosens what another ships, and a
directive only adds or tightens obligations. Precedence decides only between two rules that are not
comparable by strictness (they ask for different things and neither contains the other). Then, from
the strongest:

| Class | Directives |
|---|---|
| 1 `law` | directives that implement a law, whatever pack ships them |
| 2 `standard` | directives that implement a safety or sector standard, whatever pack ships them |
| 3 `security` | every directive whose subject is security, whatever ships it: `base`'s `security-secrets`, WingFoil's built-in `security`, a pack's security directives |
| 4 `foundation` | the other directives of `base` and `software`, and WingFoil's other built-in directives |
| 5 `governance` | `governance` and `blueprint` packs |
| 6 `method` | the methodology and the phase packs |
| 7 `overlay` | `team-mode` and `stage` |

- Classes 1 … 3 follow the directive's subject; the others follow its pack or axis (`foundation`
  has no axis). A class-1 or class-2 directive names the law or standard it implements, and review
  checks the claim.
- A bridge directive (§6.5) takes the highest class among the stricter pack's directives it
  reconciles, not the class of the pack that ships it.
- The project's `custom/` directives declare their class, only add or tighten, never claim classes
  1 … 3 to override a pack's rule of those classes, and never reuse the id of a pack's directive (in
  WingFoil a `custom/` directive with that id overrides it; dl-025 finding 5).
- The precedence is not the composition order of §7.1: that order decides the structure, the
  precedence decides ties between prose rules.
- **Escalation** (dl-025 D5): an agent that still meets a contradiction stops, does not choose, and
  opens a decision-log through `base`'s `decision-log-ingest`. The approver rules; a ruling that
  becomes a project `custom/` directive changes governance, so it is applied through `base`'s
  `governance-evolution` (finding 3).
- The table reaches an agent only once the project pastes the generated region (R4 above), a known
  limit until WingFoil exports `AGENTS.md`.

WingFoil's built-in directives carry no first line of their own, so they rely on this table. A
directive frontmatter key would be cleaner, but WingFoil warns on an unknown key; it is left to a
later feedback note, once the classes have been used.

## 11. `catalog.yaml`

`catalog.yaml`, at the repository root, is the index WingFoil reads to list, resolve and verify
packs. A resolver decides from it alone which versions to fetch.

```yaml
format: 2
foundation: [base, software]
axes:
  methodology: { cardinality: one, required_with: software }
  phase:       { cardinality: one-per-slot, required: false, slots: [inception, specification, release, end-of-life] }
  blueprint:   { cardinality: many, required: false }
  governance:  { cardinality: many, required: false }
  team-mode:   { cardinality: one, required: false, overlay: true }
  stage:       { cardinality: one, required: false, overlay: true, scale: [prototype, mvp, production, maintenance, sunset] }
slots:
  inception:     { included_by: sw-life-cycle, default: software, filled_by: phase }
  specification: { included_by: sw-life-cycle, default: software, filled_by: phase }
  delivery:      { included_by: sw-life-cycle, filled_by: methodology }
  release:       { included_by: delivery, default: software, filled_by: phase }
  end-of-life:   { included_by: sw-life-cycle, default: software, filled_by: phase }
packs:
  - id: base
    path: packs/base
    catalog: official
    status: active
    versions:
      - version: 1.0.0
        commit: 0123456789abcdef0123456789abcdef01234567
        digest: "sha256:…"
        formats: { dna: 1, memory: 1, roles: 1, workflow: 1, directive: 1, memory-template: 1 }   # illustrative
        requires_capabilities: []
        requires: []
        conflicts: []
        wingfoil: ">=0.3.0 <=0.3.2"
transitions:
  - id: prototype-to-production
    path: transitions/prototype-to-production.yaml
    from: stage/prototype
    to: stage/production
    formats: {}
    requires_capabilities: []
presets:
  - { id: startup-mvp, path: presets/startup-mvp.yaml }
```

From `pack.yaml` format 3 (§5), `catalog.yaml` is format 3: a version's `pack_format` may be 3
and its `formats` may name `bindings`. The catalog moves to format 3 at the latest when it first
lists such a version: before that version's tag, as it moved to format 2 before its first format-2
entry (task-083).

- **`foundation`** names the foundation packs in composition order: `[base, software]` (dl-022).
  `base` is in every composition; `software` only where a pack of the composition requires it
  unconditionally or the project chooses it (§6.5).
- **`axes`** and **`slots`** carry §3 and §9 as data. The order of `axes` is the composition order
  of §7.1, after the foundation packs. A slot's `included_by` names the root workflow that reaches
  it, directly or through the methodology's sub-workflows (§9).
  - The `methodology` axis is required only in a composition with `software`. Its data form is
    `required_with: software` in place of `required: true`; the other axes keep `required: false`.
  - The `default` of the slots `inception`, `specification`, `release` and `end-of-life` is
    `software`.
- **`packs[]`:**
  - `id`, `path` (§4);
  - `catalog`: `official` or `community` (dl-001 D7). Where community packs live, and how they
    relate to WingFoil's third-party sources (WingFoil dl-138 Q4), is open (§16). Format 1 lists
    only `official` packs, and the value is required so that adding the other kind is not a format
    change;
  - `status`: `planned` (charter accepted, nothing published, `versions` empty), `active` (at
    least one version published) or `deprecated`. Only a deprecated pack may name a `successor`;
  - `versions[]`: one entry per published version, in ascending semver order. An entry is never
    edited after publication, except its `wingfoil` field (§12).
- **A version entry** copies from the published `pack.yaml`: `formats`, `requires_capabilities`,
  `requires`, `conflicts` and, when present, `conditional` with each entry's `with` only (§6.5);
  `tensions` is not copied (the index reads it from the tag, spec-002). A resolver can therefore
  check compatibility and dependencies without fetching the pack. It adds:
  - `pack_format`: the format of the published `pack.yaml` (§5), from `catalog.yaml` format 2 on.
    It is absent from the entries published before, and an absent `pack_format` reads as `1`, so
    no published entry is edited;
  - `commit`: the full id of the commit the tag points at;
  - `digest` (§13);
  - `wingfoil`: the computed range (§12).
- **Publication order.** The tag `<catalog pack id>@<version>` points at commit C, which contains
  the pack version. The catalog entry naming C is committed afterwards, in a later commit, because a
  commit cannot name itself. `pack-release-cycle` › `publish` follows this order.
- **`transitions[]`** index §14. Each copies the transition's `formats` and
  `requires_capabilities`, so a resolver can check it without fetching it.
- **`presets[]`** index §15.

## 12. `compat.yaml` and the computed range

`compat.yaml`, at the repository root, maps each released WingFoil to what it reads and provides
(dl-002). The file is the record: its schema is `schema/compat.schema.json`, and each release's
facts (the checks run on it, their dates and commits) are in its `notes`, written at its intake
(dl-042 I3). The golden fixture's `compat.yaml` equals it (dl-010), which a test checks.

- **`kinds`** are the dl-149 kinds a composition involves, all of them required. `workflows` is
  listed even though packs ship no fragment of it, because the composed file has a format (§7.7).
  From `compat.yaml` format 2, `bindings` (WingFoil's `workflows/bindings.yaml`, dl-153) is listed
  too, read from 0.3.0 (spec-004 §3.5); packs ship it from `pack.yaml` format 3 (§7.9). The adapter
  manifests are not listed: packs ship none (spec-004 §5 for the forge adapters), and their changes,
  such as v0.3's `mcp.via: config-arg`, leave the pack format unchanged. The `mcp` kind (§7.8) joins
  `kinds`, and each release's `reads`, when a release reads it: `compat.yaml`'s schema refuses an
  unknown kind, so that change comes with its own format decision and feedback note (plan-063 ruling
  4).
- **`capabilities`** are this repository's provisional vocabulary (dl-021 R4; `mcp-servers` joins it
  only when a release's CHANGELOG names the feature, §7.8) until WingFoil's capabilities query
  publishes one (WingFoil dl-177; F-013). WingFoil owns the final names.
- **`releases[]`:**
  - only released WingFoil versions (`MAJOR.MINOR.PATCH`, no pre-release), in ascending order;
  - `format_key` says whether the release accepts the `format:` key without a warning;
  - `reads` maps each kind to the formats that release reads;
  - `capabilities` lists what it provides, from the `capabilities` vocabulary above;
    `wingfoil-release-intake` records a capability for a release only when its CHANGELOG names the
    feature or command behind it (dl-021 R4), since WingFoil names features and commands, not
    capabilities. For a patch the intake's report finds **verified** (dl-042 I2), its predecessor's
    capabilities carry forward unless the report flags a change (a `Removed`, `Deprecated` or
    `Breaking` heading, an `Added` or `Changed` entry naming a command or a feature) or a check that
    exercises one is red; a capability no check exercises is carried only when the predecessor has
    it and the report flags nothing, otherwise the report is guided; a new capability is recorded
    only from a CHANGELOG entry naming it, which makes the report guided;
  - `notes` is optional free text for people, never read by a resolver.

  WingFoil 0.2.2 predates dl-149. It reads format 1, which is files with no key, but warns on the
  key: `unknown field(s) ignored: format` from `workflow list`, `dna show` and `directives list`
  (checked on 2026-10-06 in a scratch clone of this repository). Its `format_key` is therefore
  `false`.

  `wingfoil-release-intake` appends one entry per WingFoil release (dl-002).

`V.formats` counts the kinds of every part of a pack with a conditional part (§6.5), so the check
below holds for every composition, with or without each entry's pack.

**Compatibility.** A pack version V is compatible with release R when all four hold:
- `R.format_key` is `true`, because every file a pack ships declares `format:` (§5), and validation
  allows no warning (`pack-compatibility`);
- for every kind `k` in `V.formats`, `R.reads[k]` exists and contains `V.formats[k]`;
- `R.reads.workflows` contains the format of the composed `workflows.yaml`, which is 1 (§7.7);
- every name in `V.requires_capabilities` is in `R.capabilities`.

**Computed range.** The `wingfoil` field of a catalog version entry is computed, never written by
hand (dl-002):
1. take the releases of `compat.yaml` compatible with V, in ascending order;
2. split them into maximal runs of releases that are consecutive in `compat.yaml`;
3. write each run as `>=first <=last`, or as `first` when the run has one release;
4. join the runs with ` || `.

The range is closed: it claims only releases that `compat.yaml` lists. An empty set is written
`""`, and such a version **must not** be published (`pack-compatibility`). The range is
informational: a resolver decides on formats and capabilities. When `wingfoil-release-intake` adds
a release, it recomputes the `wingfoil` field of every published version. That is the only edit
allowed to a published entry.

## 13. The pack digest

The digest makes a catalog entry verifiable against what was tagged (dl-004 4(a)).

1. **Files:** every file of the pack directory in the tagged commit's tree (`git ls-tree -r <tag>
   -- packs/<catalog pack id>/`). Nothing is excluded: `pack.yaml`, `README.md` and `CHANGELOG.md`
   are hashed too.
   - Only regular files are allowed: git mode `100644` or `100755`. A symbolic link (`120000`) or a
     submodule (`160000`) makes the digest fail.
   - The executable bit is not hashed.
2. **Bytes:** the blob as committed, with no line-ending conversion, no filter and no
   normalization. This repository's `.gitattributes` **must** disable conversion under `packs/`
   (`packs/** -text`), so that a checkout gives the same bytes; the tooling phase adds it.
3. **Path:** relative to the pack directory, with `/` separators and no leading `./`. Every segment
   matches `^[A-Za-z0-9][A-Za-z0-9._-]*$` (§6.1), so paths are ASCII and need no normalization.
4. **Listing:** one line per file, `<sha256 of the blob, 64 lowercase hex>`, two spaces, `<path>`,
   `LF`. The last line also ends with `LF`. This is the output format of `sha256sum`.
5. **Order:** ascending byte order of the path, which is `LC_ALL=C sort`. Upper case sorts before
   lower case.
6. **Digest:** `sha256:` followed by the 64 lowercase hex characters of the sha256 of the listing's
   bytes.

Reference command, from a clean checkout of the tag, with GNU coreutils (`shasum -a 256` prints
the same format elsewhere):

```sh
cd packs/<catalog pack id> &&
git ls-files -s | awk '$1 !~ /^100(644|755)$/ {bad=1} END {exit bad}' &&
git ls-files | LC_ALL=C sort | while IFS= read -r f; do sha256sum "$f"; done | sha256sum
```

The first line fails on a symbolic link or a submodule. The command hashes the checked-out files,
so it equals the definition only once `.gitattributes` disables conversion (step 2). Until the
tooling phase adds it, hash the blobs with `git cat-file blob <tag>:<path>` instead.

Test vector. A pack directory holding four files:
- `CHANGELOG.md`: `- 1.0.0: first version.\n`
- `README.md`: `Example pack.\n`
- `pack.yaml`: `format: 1\nid: governance/example\n`
- `workflows/example.yaml`: `name: example\n`

It gives the listing

```
f6097182a7684de9c96e3e177f7093dae055078578b6d50ffc29113615496567  CHANGELOG.md
084afaef62d7b533569e4e4b5c17209d72f7ab184b4b27de88ec6e514db5a44f  README.md
d5c3f6446bebdb367c001944c80c553c1d220d5a3f3fff14430d09dbc0b12494  pack.yaml
15fcc3870625980bf58f15ba904736b4ffa1a84495a8f4f51d781e211016e743  workflows/example.yaml
```

and the digest
`sha256:77a8a72717b5c73b556af940449ff91a609796079139ade0cb98ddf2ca81bd1c`.

The digest is the pack's, not a composition's. The determinism check (two compositions,
byte-identical) compares composed trees and is recorded in `pack-release`, not in the catalog.

## 14. Transitions

A transition describes the move of a project from one stage to the next. No `stage set` verb runs
it: the project replaces its `stage/*` overlay through a pack update, and the transition is run as
the workflow the target overlay ships (dl-021 R2, F-028, WingFoil dl-178). It lives in
`transitions/<from>-to-<to>.yaml`:

```yaml
format: 1
id: prototype-to-production
from: stage/prototype
to: stage/production
formats: {}
requires_capabilities: []
pre_checks:
  - { id: approver-declared, description: "dna.yaml team.members has at least one approver." }
actions:
  - { id: swap-stage-overlay, description: "Replace stage/prototype with stage/production." }
  - { id: record-decision, description: "Create a decision-log recording the transition." }
```

- `id` is `<from name>-to-<to name>`. `from` and `to` are stage catalog pack ids.
- `formats` and `requires_capabilities` follow dl-002, as in `pack.yaml`, and are copied into the
  catalog's `transitions[]` (§11).
- **No version of its own.** A transition is resolved together with its target stage: when a
  project moves to `stage/<to>@V`, the transition is read at the tag `stage/<to>@V`. A change to a
  transition is therefore published as a release of the target stage pack, and classified by
  `pack-semver` like any change to that pack.
- **Integrity.** The target stage's catalog version entry lists `transitions`, from transition id
  to the digest of the transition file. That digest is §13 applied to a listing of one file, whose
  path is the file name.
- `pre_checks` and `actions` are descriptive in format 1: an `id` and a `description`. They get an
  executable form when WingFoil defines how a pack update runs a transition (WingFoil dl-178); that
  will be a format bump of the transition kind.
- **The check before the swap** is a step of the transition workflow the target stage ships. It
  reads, in the target composition (the one the update produces, before it replaces the project's
  files), every directive tagged `exit-check`, which the target stage's conditional entries ship,
  one per stricter pack (§6.5's bridges, dl-025 D4), and names none of them; when it may pass
  without one is §6.5's rule; the stage being left ships, in its own entries, the rules that apply
  while it runs. A stricter pack added after a stage's release gets its halves in a later minor
  release of each stage (dl-025 D7).

## 15. Presets

A preset names a curated combination that `init` can select (dl-001 D1). How `init` selects one is
WingFoil's, requested by this repository as F-030; no `init --preset` option exists yet.
It lives in `presets/<id>.yaml`:

```yaml
format: 1
id: startup-mvp
title: "Startup MVP"
description: "Kanban, agent-first, a web service, Lean Inception, MVP stage."
profile: "small team building a first product"
packs:
  - methodology/kanban@^1
  - team-mode/agent-first@^1
  - blueprint/web-service@^1
  - phase/inception/lean-inception@^1
  - stage/mvp@^1
parameters: {}
```

- `packs` uses the entry syntax of §6.3. `base` may be omitted, because every pack requires it.
  `software` is in a preset's composition when the preset names it or a listed pack requires it
  unconditionally (a phase pack, for example); otherwise the preset is a composition without the
  software layer. A conditional entry never brings its pack in (§6.5).
- Whether a preset holds `software` is judged on its resolved composition: with `software` it holds
  exactly one methodology, without it at most one, which contributes no `delivery` (§3, §6.5).
- `parameters` may set only generic values. A project value, such as a name or a person, is never in
  a preset (`pack-authoring`).
- A preset carries no `bindings`: a project's bindings are project values (§7.9).
- A preset need not set `base`'s required parameters (`project_name`, `approver_name`,
  `approver_email`, `agent_name`). The validation (`npm run validate`, `validate:publication`,
  `publish:pack`) composes it with a fixed stand-in value for each of them that neither the preset
  nor `--param` sets, and gives a preset's leg the same stand-ins for the packs it holds; any other
  required parameter with no default still needs a value. The adopter gives the real values at
  `init`. A stand-in is never written to a preset or to a pack (task-090).
- `profile` names the adoption profile it serves (`docs/01_vision/04_personas.md` §2).
- A preset has no version. It is a curated pointer to version ranges, and its history is git's.
- Every preset is part of the compatibility matrix of every pack it contains
  (`pack-compatibility`).
- A pack with a conditional part is validated in the composition with every entry's pack and in each
  with one entry's pack left out in turn (`pack-compatibility`); a composition the format forbids
  is skipped with its line, and the entry covered by a documented composition, as §6.5 says.
- A pack that declares `tensions` is validated in a composition with each pack they name, and every
  pack with each `stage/*` overlay: the declared and the known-risky pairs, not the Cartesian
  product (dl-025 D6, `pack-compatibility`); before D6, each pack of the `phase`, `blueprint` and
  `governance` axes was validated with `base`, and with the first methodology when it needs
  `software` (task-012, task-031).

## 16. Open points

Each has an owner outside this specification. None blocks format 1.

| # | Point | Owner |
|---|---|---|
| O1 | Where community packs live, and how they relate to WingFoil's third-party sources. | M4 features (dl-001 D7; WingFoil dl-138 Q4) |
| O2 | The final AGENTS.md markers. | WingFoil dl-137 part (b) (notes T14) |
| O3 | The capability vocabulary. This repository's is provisional (dl-021 R4, §12). | WingFoil dl-177, the capabilities query (F-013) |
| O4 | `workflows/bindings.yaml`: a kind at format 1 (WingFoil dl-153). **Settled again** by spec-004: packs ship it from `pack.yaml` format 3 (§7.9). | settled |
| O5 | A pack directive that shares its id with a WingFoil built-in directive. In format 1 it is an error; overriding a built-in is the project's `custom/` folder. | WingFoil dl-138's Action 2 tech-spec (the override rules of the `remote` class) |
| O6 | Overlays cannot patch a workflow, only add workflows and tighten Memory, roles and DNA. A workflow-patch mechanism is a later format. | this repository, when a stage charter needs it |
| O7 | A canonical YAML serialization of composed files, so that two different composers give the same bytes. Format 1 requires determinism of one composer only (adr-001). | WingFoil, with notes T15 |
| O8 | The `{{` escape. Not needed so far. | this repository, when a pack needs it |
| O9 | The `method` entry per workflow and phase. | dl-007 (`pending`) |
| O10 | No released WingFoil had `format_key: true` before v0.3, so the tooling's fixtures could not pass the zero-warning matrix on 0.2.2. **Settled** with WingFoil 0.3.0 (task-036): it has `format_key: true`, the self-tests run it with no tolerance, and publication mode selects it; the matrix never ran an unreleased build. | settled |
| O11 | task-251 decision 4, held for the WingFoil approver: `memory add` copies a template's `format: 1` into the elements it creates. If ruled so, the `format:` that §5 requires in a pack's Memory templates also appears in every project element. | WingFoil (task-251) |
| O12 | WingFoil's `init` writes its own built-in directives into `directives/built-in/`, the folder the reference composer writes packs to in format 1. Settled in principle by WingFoil dl-138 Q3 (dl-021 R3): `built-in/` is WingFoil's own and packs land in the `remote` class; what remains is the folder and how an upgrade tells them apart. | WingFoil dl-138's Action 2 tech-spec, with O5 and O13 |
| O13 | A pack's `memory.yaml` fragment names its template as `memory/templates/built-in/<type>.md` (§7.6), the one path a pack writes that names a folder. How it reads under the `remote` class: rewritten by `pack-install`, or a kind-relative form. The format-1 rule stays until then. | WingFoil dl-138's Action 2 tech-spec (F-029) |
| O14 | Fragments are never conditional (§6.5), so no pack can tighten `software`'s Memory types (for example `bug` or `release`) only in a composition with `software`. A conditional fragment is a later format. | this repository, when a methodology's charter needs it |
| O15 | A later pack may add `waiting` only on the states it inserts (§7.5). Adding `waiting` to an existing state is a tightening (it removes a manual verb) that a pack shipping the workflow which drives the edge could make, restoring for the projects that run it the edges the foundation leaves without `waiting` because WingFoil 0.3.0 drives them for no adopter (plan-041, ruling 14). | this repository, when a methodology ships such a workflow (M3) |
| O16 | The `mcp` kind (§7.8): its name, its WingFoil format and how WingFoil reads it (dl-024 D3, F-035); the reference composer's merge, the fragment's schema and the lint follow a release that reads it (plan-063 ruling 4). | WingFoil, through F-035 |

## 17. What the reference composer does

adr-001 makes the composer implement this specification and nothing more. Given packs (as catalog
pack ids with ranges, or local paths), parameter values, a project map of bindings (§7.9) and an
output directory, it:

1. resolves the packs and their `requires`, and fails on a missing pack, an unsatisfied range or a
   conflict (§6.3); a conditional entry's `with` is checked when the composition holds its pack,
   and never adds a pack (§6.5);
2. validates every `pack.yaml`, and the files of this repository, against `schema/`, choosing the
   schema by the file's `format` (§5, §6), and the project map against WingFoil's bindings kind
   (§7.9);
3. checks the cardinalities, the slots and the inventories (§3, §6.4, §6.5, §9);
4. orders the packs (§7.1);
5. substitutes parameters (§8), merges the fragments (§7.2–§7.5, §7.9), copies the asset files
   (§7.6), those of a conditional entry only with its pack (§6.5), generates `workflows.yaml`
   (§7.7), and writes `workflows/bindings.yaml` from the packs' fragments and the project map
   (§7.9);
6. writes `.wingfoil/` with UTF-8, `LF` line endings and a final newline;
7. produces the AGENTS.md generated region as a separate output (§10);
8. prints, as notices, each tension the composition holds, with its resolution (§6.2), each
   `mcp` restriction whose server no pack of the composition declares (§7.8), and each token
   the project map replaces (§7.9); a notice never fails the composition.

It computes digests (§13) and computed ranges (§12) for the release process. It writes no lock,
downloads nothing beyond reading git tags of this repository, and never touches `custom/` or the
project's own files.

## 18. Checks beyond the schemas

The schemas check what JSON Schema can express. The lint rules of the validation command (F3.5)
check the rest, and the composer refuses what they reject.

**Every file of this repository:**
- `format`, and every integer value (an `integer` parameter's default or value), is written as a
  YAML integer, never in fractional notation such as `1.0`. JSON Schema counts `1.0` as an
  integer, so the schemas cannot reject it.

**`pack.yaml` and the pack directory:**
- `version` is `1.0.0` or later (§4);
- `id` equals the directory path under `packs/`, and `name` equals its last segment (§4, §6.2);
- the pack name is unique across the catalog (dl-004 1(a));
- `requires` has exactly one `base@^<major>` entry (§3) and at most one entry per pack id; no pack
  requires or conflicts with itself, or conflicts with a foundation pack (§6.3);
- `software` requires `base` only; every phase pack requires `software`; a pack that uses a Memory
  type, a workflow, a directive or a parameter of `software` outside a conditional entry with
  `software` requires it (§3, §6.3);
- no `memory.yaml` fragment holds `template.frontmatter.exempt`, and `not_applicable_allowed` and
  `lists` name only fields of the fragment's own `required`; the merge judges that a tightening
  adds them, a repeat changing nothing (§7.5);
- a type's definition declares `template.frontmatter.required`, an empty list at least; the merge
  refuses it otherwise, and the lint reports it through the compositions it runs (§7.5);
- `requires_capabilities` is sorted;
- `contents.fragments` is in the order `dna`, `roles`, `memory`, then `mcp` in format 2; in format
  3 `dna`, `roles`, `memory`, `bindings`, `mcp` (§6.4);
- `contents` and the conditional entries' `contents` together match the files present, both ways,
  each file listed once (§6.4);
- a bindings fragment binds only tokens of the pack's own workflows, no built-in token, each
  entry exactly one of `run` or `manual: true`; every placeholder a whole `run` element with an
  anchored `args` pattern; a parameter in a vector or a pattern only as a whole quoted scalar,
  declaring a `match` its values pass (§7.9, §8.1) (lint);
- two packs binding one token fail the composition; a project map replacing a pack's check
  binding fails it; every value of a parameter with a `match` passes it (composer);
- every file under `extras/` is listed in `contents.extras` (lint);
- `conditional`, by the file's format (§6.5): in format 1, at most one entry, on a non-foundation
  pack that does not require `software`, `with` naming `software@^<major>`; in format 2, entries on
  a non-foundation pack, each `with` naming a pack directory of the tree (`packs/<id>/pack.yaml`
  present, whether or not it passes its schema) composed earlier, read as §6.5 says, at most one
  entry per pack id; in both, no `with` names a pack of `requires` or `conflicts`, each entry's
  `contents` holds `workflows` and `directives` only, at least one of them, and the isolation rules
  of §6.5 hold per entry; a methodology's `delivery` in its entry with `software` when the
  methodology does not require `software`, in `contents` when it does;
- `mcp` (format 2, §7.8): every server pins its package version or names a `url`; `env` holds
  names, no values (the secret lint); a server with write tools has a `phases` entry behind an
  approval; a `phases` entry naming another pack's workflow is covered by `requires`; a restriction
  names a server some pack of the tree declares (otherwise a failure of the lint; at composition, a
  notice); no two packs of a composition declare one server name;
- `tensions` (format 2): each entry names a catalog pack id other than the pack, at most once and
  not in `conflicts`, with a non-empty `resolution` (§6.2); a format-1 `pack.yaml` has none;
- a directive of an overlay or a `stage/*` pack that uses waiver wording ("skip", "not required",
  "optional", "ignore") is reported for review, a heuristic, not a refusal; a directive of a
  conditional entry whose `with` pack declares a tension naming this pack (a bridge) is exempt
  (dl-025 D1, finding 6). The four phrases are matched as whole words, case-insensitive, `skip`,
  `optional` and `ignore` with their inflections and `not required` with any spacing on one line,
  on the directive's body, one hit per line; `npm run check:packs` prints the hits as a review
  list, its exit unchanged, and `npm run validate` neither prints nor fails on them. Whether a hit
  concerns something the pack does not ship is the reviewer's to judge, at `pack-release-cycle` ›
  `prepare`, and the `pack-release` element's review records each hit with its verdict. This
  departs from the rule's earlier wording ("about something the pack does not ship"), which code
  cannot judge (plan-066 ruling 4, task-086);
- `formats` lists exactly the kinds of the files shipped, with the value each file declares (§5);
- the layout and path segments of §6.1, with no symbolic link or submodule;
- `CHANGELOG.md`'s first entry (blank lines and headings before it) starts `- <version>`, the
  version `pack.yaml`'s, and its first line, which `publish:pack` reads into the tag annotation,
  is a sentence ending with `.`, at most 100 characters; its later lines are indented. The
  composer does not apply it: a CHANGELOG is never composed (task-107, dl-028 D1);
- asset identifiers equal their file stems (§6.1);
- every `{{name}}` is in the pack's parameter scope (§8.1), checked per part, each entry its own
  (§6.5), and every default passes its type (§8);
- every value of a list parameter (§8.1) has at least one item, its items unique, each
  matching `^[a-z][a-z0-9-]*(:[a-z0-9-]+)?$` and none a word YAML 1.2's core schema or YAML
  1.1 reads as other than a string (`null`, `true`, `false`, `yes`, `no`, `on`, `off`, `y`,
  `n`); the lint checks every default and example, and the composer every value before
  substitution;
- every parameter in a YAML file or a Markdown file's frontmatter is placed as §8.2 says
  (lint and composer);
- an `agent.execute` action of a conditional entry's workflows that names a directive names
  one in the entry's scope (§6.5) (lint);
- a pack's rule never rests on a workflow's `checks` string, which WingFoil 0.3.2 does not
  evaluate: a check a rule needs is a directive's, a lint's or a test's (spec-003 §6); a
  review rule, judged at `pack-release-cycle` › `prepare`, not a lint;
- a phase pack ships its slot workflow, a methodology ships `delivery` (in its conditional part, or
  in `contents` when it requires `software`) and every workflow of its own that its `delivery`
  reaches, in the same part, the same entry when conditional, and no other pack ships a slot name
  (§9, dl-026);
- no pack other than `software` ships `sw-life-cycle` or a slot default, and no pack other than
  `base` ships `retrospective` or `governance-evolution` (§9, dl-022).

**`catalog.yaml`:**
- `foundation` is `[base, software]`;
- `path` equals `packs/<id>`, and pack ids are unique;
- `versions` are in ascending semver order, with unique versions;
- `transitions` appears only on versions of `stage` packs, and each of its digests recomputes from
  the transition file at the tag (§14);
- every `transitions[]` and `presets[]` index entry matches its file: id and path, and for
  transitions `from`, `to`, `formats` and `requires_capabilities`;
- every version entry matches the tagged `pack.yaml`, its `pack_format` (or its absence, read as
  `1`) the tagged file's `format`, and its digest recomputes (§13);
- every `wingfoil` range recomputes from `compat.yaml` (§12).

**`compat.yaml`:**
- `releases` are in ascending order, with unique versions;
- every capability a release lists is in the `capabilities` vocabulary.

**Presets:**
- the resolved packs satisfy the cardinalities of §3: with `software`, exactly one methodology;
  without it, at most one methodology and no phase pack; at most one pack per slot, team-mode and
  stage;
- every parameter value passes the type of the parameter it sets (§8.1);
- every value a preset gives a list parameter passes the item rule (§8.1);
- a required parameter of `base` the preset does not set is composed by the validation with its
  stand-in (§15); the stand-ins are the validation's, not the composer's (§17 unchanged).

**Transitions:**
- `id` is `<from name>-to-<to name>`;
- `from` differs from `to`, and both are stage packs of the catalog.

## Execution Notes

- 2026-10-06, under plan-012: written together with `schema/*.schema.json`, and submitted after the
  schemas so that both say the same thing.
- **Checks run** on a scratch clone of this repository with the pinned WingFoil 0.2.2:
  - `format:` added to the configuration files: `workflow list`, `dna show` and `directives list`
    exit 0 but warn `unknown field(s) ignored: format`. This is the source of §12's `format_key`
    and of O10;
  - a Memory type whose `template.file` is under `memory/templates/built-in/`: `memory add` works and
    `workflow list` exits 0 (§7.6).
- **Schemas checked** with Python `jsonschema` 4.10 and ajv 2020 in strict mode (with union types
  allowed): they compile, and agree on 22 samples taken from this specification's examples. The 7
  valid samples pass and the 15 invalid ones fail, including:
  - an axis that does not match the id;
  - a missing `base` requirement;
  - a slot `operations`;
  - an `axis` on `base`;
  - a pre-release version;
  - a `..` path;
  - a `status` in `pack.yaml`;
  - an `active` pack without versions;
  - a hand-written open range;
  - `compat.yaml` without `format_key`.
- The digest test vector of §13 was computed twice, with the reference command and independently in
  Python, with the same result.
- Feedback note T17 (uncommitted) reports the contract to WingFoil.
- 2026-10-06: amended while `pending`, as the approver asked, after an independent review that
  requested changes. The changes:
  - **B1:** an incoming `states` on a type that follows `defaults` is a tightening of it, and the
    type then detaches (§7.5);
  - **S1:** sequences are checked against the reference sequence and merged as an order-preserving
    union, so independent overlays compose; a two-overlay example is added (§7.5);
  - **S2:** definitions and an "otherwise: fail" rule (§7.2, §7.5);
  - **S3:** the composed `workflows.yaml` is format 1 and enters the compatibility check (§7.7,
    §12);
  - **S4:** the two deviations the approver ruled are recorded in §1;
  - **S5:** exactly one `base@^<major>` (§3, §6.2, §6.3);
  - **S6:** §18 lists the lint checks per file kind, and the schemas gain the cheap constraints;
  - **S7:** every parameter value is validated, and `{{` is forbidden in every type (§8.1);
  - **nits:** the digest reference command checks file modes and is valid after `.gitattributes`;
    the test vector uses `1.0.0` (new digest
    `sha256:77a8a72717b5c73b556af940449ff91a609796079139ade0cb98ddf2ca81bd1c`, computed twice); the
    token list is open; the `compat.yaml` example and `notes`; the dl-153 citation; O11 and O12;
    transitions' `formats` and capabilities copied into the catalog; Kahn ordering (§7.1).
- Schemas re-checked after the amendment with Python `jsonschema` and ajv 2020 (strict, union types
  allowed). The two validators agree on 33 samples (7 valid, 26 invalid). The reviewer's 60
  edge cases were re-run.
- 2026-10-06: a re-review of the amendment found nothing blocking. B1 and S1–S7 are fixed, and the
  §7.5 merge was implemented independently and gives the documented results. Second amendment, from
  its findings:
  - a tightening of `defaults` now reaches types that already have their own machine derived from
    it, so an overlay reaches them all (§7.5, with an example);
  - `format:` is allowed in a `memory.yaml` fragment (§7.5);
  - an incoming `states` without `sequence` is defined (§7.5);
  - §18 gains: YAML integers (the schemas cannot reject `1.0`); `version` ≥ 1.0.0; the index entries
    and transition digests; the reserved names `sw-life-cycle` and `retrospective`;
  - the catalog schema fixes `overlay: false` on the `phase` axis.

  With these, every accept the reviewer found in the schemas is a §18 check.
- 2026-10-10, under plan-021 (dl-014 D6): the README line of §6.1 ("purpose, parameters,
  adaptation notes") is superseded by spec-002 ("Pack README and catalog index"), which fixes the
  README's sections and the generated catalog index. This specification is otherwise unchanged:
  the README stays a file of the pack, hashed into its digest (§13).
- 2026-10-10: §8.3 cites `docs/notes/base-regeneration-inputs.md` §2 for the project tokens
  `{release}` and `{scope}`. That note was removed (plan-022); the per-type path conventions it
  held are in dl-015 C10.
- 2026-10-13, erratum (plan-028, dl-020 R1): §4 says "`0.x` is allowed only while this
  specification is not approved (`pack-semver`)". `pack-semver` no longer states that clause, dead
  since this specification's approval; it now reads "Every published version is `1.0.0` or later
  (spec-001 §4, §18)". §4's citation of `pack-semver` is folded back by the next amendment of
  this specification.
- 2026-10-14, **amended in place** (plan-032, the approver's choice of 2026-10-14, as plan-031 did
  for spec-002; the merge OK of plan-032 is the approval of the edited text), after dl-021: §4 and
  §18 (the `0.x` erratum of 2026-10-13 folded back); §6.2 (no bundled packs, R1); §7.6 (no install
  folder in a pack, the `remote` class, R3; the `template.file` rule kept for format 1); §7.7 (the
  `include` folder follows §7.6); §11 and §14 (no `stage set`, no `stage-transitions`; a transition
  is the target overlay's workflow on a pack update, R2; the `transition` kind stays, descriptive,
  the approver's ruling); §16 (O3, O5, O12 re-owned; O13 new). §12 changes through task-028 with
  `compat.yaml`. WingFoil dl-177 (`b34f827f`) and dl-178 (`4d4c3221`, `662f6a4c`) are cited where
  dl-021 named dl-149 Action 3 and dl-164's mechanism.
- 2026-10-14, erratum (task-030, dl-020 R1): §15 says a preset is "selectable with
  `wingfoil init --preset <id>`", a verb WingFoil has not planned; how `init` selects a preset is
  this repository's request F-030 (refining F-006). Folded back by the next amendment of this
  specification.
- 2026-10-15, **amended in place** (plan-038, the approver's choice of 2026-10-15 to host it with
  dl-022's other actions; the merge OK of plan-038 is the approval of the edited text), after
  dl-022 and the final v0.3 formats (read at `wingfoil/wingfoil@ffa9bf6b`):
  - §1–§4, §6.2, §6.3: two foundation packs, `base` and `software`, outside the axes; the element
    `pack-foundation-software`; the requirements on `software`; the `methodology` axis exactly one
    with `software`, at most one without it;
  - §6.5 (new), with §6.2, §6.4, §7.7, §11, §12, §15, §17 and §18: the conditional part, by which a
    methodology's `delivery` exists only in a composition with `software` (dl-022 S3, the
    approver's rulings of 2026-10-15); O14 new;
  - §7.1: `software` composed right after `base`; §9: the slot defaults and `sw-life-cycle` shipped
    by `software`, `retrospective` and `governance-evolution` by `base`; §10: `software`'s section;
  - §7.5: WingFoil's other `memory.yaml` keys (`name`, `description`, `tags`, `amendable`, `fields`,
    `waiting`, `returns`, `limits`, `not_applicable_allowed`, `lists`) with their add-or-tighten
    rules, and `exempt` refused in a pack (the approver's ruling of 2026-10-15);
  - §5: the v0.3 formats (format 1 for every kind, keys a pack's range must know), and the format 1
    of `pack.yaml` and `catalog.yaml` kept through this amendment; §12: the other dl-149 kinds;
    §16: O4 settled;
  - §11: `foundation` names both packs, the `methodology` axis is `required_with: software`, the
    slots' default is `software`. **The example block of §11 is not changed by this amendment**:
    `tests/catalog.test.ts` holds `catalog.yaml`'s `axes` and `slots` equal to it, so the example,
    `catalog.yaml` and its schema change together in the tooling task that follows plan-038 (the
    approver's ruling of 2026-10-15, as task-028 did for §12). Until then the example and the prose
    differ;
  - §15: the erratum of task-030 folded back (no `init --preset`; F-030); presets with and without
    `software`; §18: the checks of all the above;
  - wording: §1 (dl-022 among the applied decisions), §7.3 (the methodology "when there is one"),
    the §7.5 example, the §8.1 example's comment and the namespace of a conditional part, §10 (the
    section of a pack with a conditional part);
  - §6.5, §9, §18: a methodology that requires `software` ships `delivery` in `contents`, and
    carries no conditional part (the approver's ruling of 2026-10-15, at the branch review).
  - Read again at `ffa9bf6b`: no v0.3 release is tagged, so O10 stands; WingFoil dl-137 and dl-138
    are `ready` and dl-138's Action 2 tech-spec does not exist yet, so O2, O5, O12 and O13 keep
    their owners.
- 2026-10-16, **amended in place** (plan-040, the approver's choice of 2026-10-16 at plan-039's
  close; the merge OK of plan-040 is the approval of the edited text), folding back the rulings
  recorded under plan-039 (dl-020 R2):
  - R7: §6.2's `conditional` row, §6.5's `contents` bullet and §18's `conditional` check: a
    conditional part lists at least one workflow or directive;
  - R9: §7.5's row of `not_applicable_allowed` and `lists`, its failure list, and §18's check: a
    repeated entry already in the set, with the field in the fragment's `required`, changes
    nothing; §18's lint check reads the fragment's own `required`, the merge judges "adds";
  - R10: §7.5's rows of `waiting` and `limits` and "Waiting, returns and limits": a later pack may
    introduce them on a type whose defining pack declared none, under the same rules.
  No code, test or generated file changes: the tooling already implements this text (task-032,
  task-034).
- 2026-10-20, under plan-041 (the approver's ruling 14, approved with plan-041's merge OK): §16
  gains O15, a later pack adding `waiting` to an existing state when it ships the driving
  workflow; the foundation packs' charters point to it as the way back for the edges they leave
  without `waiting`. Nothing else changes.
- 2026-10-21, **amended in place** (plan-042, task-036; its merge OK approves the text, as for
  plan-032): §12's example lists WingFoil 0.3.0 (`format_key: true`, format 1 for every kind,
  `workflow-engine`), equal to `compat.yaml`; §12's prose records 0.3.0's check; §16's O10 is
  settled. Nothing else changes.
- 2026-10-24, **amended in place** (plan-045 ruling G, task-044; its merge OK approves the text, as
  for task-036): §7.5's definition requires `template.frontmatter.required`, an empty list at
  least, the least form WingFoil 0.3.0 accepts (task-044's probe: no `frontmatter` and `{}` are
  refused); its table's row says "the defining pack's `required` is empty" in place of "declared
  none"; its "These fail composition" list and §18 gain the refusal. Nothing else changes.
- 2026-10-26, **amended in place** (plan-046 ruling 4, task-050; its merge OK approves the text, as
  for task-044): W8's fold-back (dl-020): §8.3 no longer cites the working note plan-022 removed;
  it names `{release}` as a task's field, `{scope}` with `{workflow}` and `{phase}` as WingFoil's
  workflow-context tokens, and adds `{version}`, `{release-line}` and `{kind}`, each with its
  source. Nothing else changes.
- 2026-10-26, **amended in place** (dl-026, plan-047 ruling 13; dl-026's approval and the merge OK
  approve the text, as for O15): §9's `delivery` may include `release` and `retrospective` through
  sub-workflows the same methodology ships, because on WingFoil 0.3.0 a later phase that completes
  closes an earlier `iterate_over` phase, so repeated Sprints and releases cannot both be phases of
  `delivery`. With it, the §2 term "slot", the `release` row of §9's table, §11's `slots` bullet
  (`included_by` names the root that reaches the slot) and §18's placement check read the same;
  `catalog.yaml`'s data is unchanged. The lint `life-cycle-includes` follows in a tooling task.
- 2026-10-26, **amended in place** (dl-027, plan-047 ruling 14; dl-027's approval and the merge OK
  approve the text): §9's phase that includes `release` iterates with
  `status: [in-development, releasing]` and may add scope keys, each a field of the composed
  `release`, because on WingFoil 0.3.0 a release in `releasing` left an `[in-development]` filter
  before any phase of `release` had completed, so it was skipped and stopped after
  `enter-releasing`. Nothing else changes.
- 2026-10-27, task-059 (plan-051), amended in place, approved by the task's merge OK: §12's
  example lists WingFoil 0.3.1 (`format_key: true`, format 1 for every kind, `workflow-engine`),
  equal to `compat.yaml` and to the golden fixture's (dl-010); §12's prose records 0.3.1's check.
  The intake applied the recomputed range of the published versions of `base` (1.0.0, 2.0.0:
  `>=0.3.0 <=0.3.1`) to `catalog.yaml`, copied by hand, and `check:packs`' `catalog-range` verifies it:
  the value is the computed one, not a chosen one (§12, dl-002); §11 allows the field's edit.
- 2026-11-03, task-074 (plan-060), amended in place, approved by the task's merge OK: §12's
  example lists WingFoil 0.3.2 (`format_key: true`, format 1 for every kind, `workflow-engine`),
  equal to `compat.yaml` and to the golden fixture's (dl-010); §12's prose records 0.3.2's check,
  made with the release's own built-in directive files in the scratch repository (bug-010,
  task-075). The intake applied the recomputed range of the six published versions (`base` 1.0.0,
  2.0.0, 2.0.1; `software` 1.0.0; `methodology/scrum` 1.0.0; `methodology/kanban` 1.0.0:
  `>=0.3.0 <=0.3.2`) to `catalog.yaml`, copied by hand, and `check:packs`' `catalog-range` verifies
  it: the value is the computed one, not a chosen one (§12, dl-002).
- 2026-11-05, **amended in place** (dl-025, plan-063 row 1; dl-025's approval and the merge OK
  approve the text, as for dl-022, dl-026 and dl-027): `pack.yaml` and `catalog.yaml` at format 2
  (§5, §11), the format-1 files kept at format 1 and read by their frozen schemas; `tensions` (§2,
  §6.2, §17, §18); the conditional part as entries, `with` naming any pack composed earlier, the
  "Who" rule, isolation and the "same part" rule of dl-026 per entry, bridges and the check before
  the swap reading the `exit-check` directives (dl-025 D4, finding 1 option (ii)), with §6.3, §6.4,
  §7.1, §7.7, §8.1, §9, §10, §12, §14, §15, §17 and §18 reading the same; a version entry's
  `pack_format`, absent before format 2 and read as `1` (§11); D6's coverage (§15). §16's O14 still
  holds (fragments are never conditional). The tooling follows in the `tooling-change` plan
  (plan-063 ruling 1).
- 2026-11-05, **amended in place** (dl-024, plan-063 row 2; dl-024's approval and the merge OK
  approve the text): the `mcp` fragment kind in format 2, its name provisional (§2, §6.1, §6.4, a
  new §7.8 with D1's entries, D2's merge, D3's WingFoil side and D4's security, §12, §17, §18; O16);
  §6.3 extended to a server's `phases` naming another pack's workflow (finding 4); D3 5 read "a pack
  install or update" (finding 5); an adapter with `mcp.via: args` (finding 3). The kind is
  unshippable until a release reads it; its tooling and `compat.yaml`'s `kinds` and `reads` follow
  that release (plan-063 ruling 4).
- 2026-11-05, **amended in place** (dl-025, plan-063 row 3; dl-025's approval and the merge OK
  approve the text): §10.1, the precedence of directives that `base`'s section states (D1, D2, D5;
  findings 3, 5 and 6's wording), with the AGENTS.md region's limit (plan-063 ruling 10 (i), (iv)).
  `base`'s section itself changes with its next minor release (a row of `docs/owed-items.md`).
- 2026-11-06, **amended in place** (task-079, plan-065 task (D); dl-042 I2 and I3, approved by the
  task's merge OK, as task-059 and task-074 did for §12): §12's example replaced by a pointer to
  `compat.yaml`, its schema and dl-010's fixture equality; the `releases[]` › `capabilities` bullet
  reads with dl-042 I2 for a verified patch, dl-021 R4's sentence kept for every other intake;
  0.2.2's paragraph kept; the paragraphs of 0.3.0, 0.3.1 and 0.3.2 moved here, verbatim, as
  history; from now on each release's facts are in its `notes` in `compat.yaml`. The paragraphs:

  WingFoil 0.3.0 accepts the key: on the composed golden tree, committed in a scratch repository,
  `workflow list`, `dna show` and `directives list` run with `--format json` exit 0 with no
  warning (checked on 2026-10-21, task-035). Its `format_key` is `true`, it reads format 1 for
  every kind, and it provides `workflow-engine`, its CHANGELOG naming `workflow start`, `end`,
  `next` and `finalize` (dl-021 R4).

  WingFoil 0.3.1 accepts the key too: on the composed golden tree and the seven README examples
  of this repository, each committed in a scratch repository, `workflow list`, `dna show` and
  `directives list` run with `--format json` exit 0 with no warning (checked on 2026-10-27,
  task-059, with `0.3.1 (870bd4406f3b9bba5ecde7a5f8198b80c2a98583)`). Its `format_key` is
  `true`, it reads format 1 for every kind, and it provides `workflow-engine`; its CHANGELOG
  names no new format, and its additions (`workflow adopt`, `workflow rekey`, manual checks) need
  no new capability (plan-051 ruling 2, dl-021 R4).

  WingFoil 0.3.2 accepts the key too: on the composed golden tree and the nine README examples of
  this repository, each committed in a scratch repository with the release's own built-in
  directive files, as its `init` writes them (bug-010, task-075), `workflow list`, `dna show` and
  `directives list` run with `--format json` exit 0 with no warning (checked on 2026-11-03,
  task-074, with `0.3.2 (6de2e13c004bbf419acfa7dc4d98d5a7468cd693)`). Its `format_key` is `true`,
  it reads format 1 for every kind, and it provides `workflow-engine`; its CHANGELOG names no new
  format, and its short element references need no new capability (plan-060 ruling 1, dl-021 R4).
  It refuses some inputs 0.3.1 accepted (a `memory.yaml` type path absolute or holding `.` or `..`,
  a malformed `id_pattern`, an extra `dna.yaml` `paths` category that is not a list of strings, a
  directive missing a header field), which no pack ships, and, without `--role`, also warns on a
  directive binding that has no file; the matrix's scratch repository holds the built-in files, so
  no such warning arises.
- 2026-11-11, readings of plan-066's wave (dl-020): §18's "composed earlier" read statically, a
  `with` naming a pack of its own axis refused, and "catalog pack" as a pack directory of the tree
  (task-085 ruling 1); §6.5 and §15 assume an entry's packs compose together, so a target the
  format forbids is skipped with its line and the coverage comes from a documented composition
  (task-087 ruling 3); §18's waiver heuristic as four phrases matched as whole words, a bridge
  exempt, a review list (plan-066 ruling 4, task-086). Folded back by the plan the approver named
  at plan-066's wave close.
- 2026-11-11, amended in place under plan-067 (option (b)), the approver's OK on its table and the
  merge OK approving the text: §5, a new pack at format 2, which the reference composer reads
  (task-088), the temporary exception gone; §6.5 and §6.2's row, "composed earlier" read
  statically, a `with` naming another pack of the pack's own axis refused (task-085 ruling 1);
  §6.5 and §15, a composition the format forbids skipped with its line and the entry covered by a
  documented composition (task-087 ruling 3); §18, `conditional`'s `with` naming a pack directory
  of the tree (task-085), and the waiver heuristic as a review list judged at `pack-release-cycle`
  › `prepare` (plan-066 ruling 4, task-086). The note above on these readings is folded back.
- 2026-11-12, task-090 (plan-070 point 2, the approver's option (A) and OK of 2026-11-12, the
  merge OK approving the text): §15 gains the bullet on `base`'s required parameters in a preset,
  composed by the validation with stand-in values (`src/preset-stand-ins.ts`), any other required
  parameter still needing a value, and §18's **Presets** a line naming them the validation's; §17
  unchanged. No schema change, so no feedback note.
- 2026-11-16, amended in place under plan-074 (point 9), from spec-003 §10.1, the approver's
  approval of spec-003 and the merge OK approving the text: §6.3, a lookup by tag is not a use;
  §6.5, an entry's directive and the agent; §8.1, list parameters; §8.2, the placement of a
  parameter in YAML and frontmatter; §10, an entry's directive named in the AGENTS.md section;
  §18, the item rule, the placement rule, an entry's `agent.execute` naming a directive in the
  entry's scope, no rule resting on a `checks` string, and the item rule on presets. No schema
  change. Two punctuation changes from spec-003's quotes, no rule changed: §6.5's two references
  joined, §18's review-rule sentence ended with `;` to fit its list.
- 2026-11-27, amended in place under plan-090 (point 6, ruling 6), the approver's OK at task-107's
  backlog gate approving the rule and the merge OK approving the text: §18 gains the
  `changelog` rule (`CHANGELOG.md`'s first entry and its first line), the lint's only. No schema
  change, so no feedback note.
- 2026-12-10, amended in place under plan-105 (step 7, its point 9), from spec-004 §8.1, the
  approver's approval of spec-004 approving the text: §5 (`pack.yaml` and `catalog.yaml` at format
  3, `compat.yaml` at format 2, the frozen schemas), §6.1 (the bindings fragment and `extras/`),
  §6.2 (the `format` and `formats` rows, beyond point 9's list), §6.4 (`fragments` in format 3,
  `extras`), §7.6 (extras are not asset files; the provisional forge adapter kind), the new §7.9
  (token bindings, one owner per token, the project map), §8.1 (`match`), §8.2 (extras not
  substituted), §11 (the catalog's format 3), §12 (`bindings` in `kinds` from `compat.yaml` format
  2), §15 (no bindings in a preset), §16 O4 (settled again), §17 (the project map, the bindings
  file, its notice) and §18 (the order of fragments in format 3, the bindings and extras rules). The
  schemas, the composer and the lint follow in the `tooling-change` plan spec-004 §9 names, until
  which `pack.schema.json` and `catalog.schema.json` still validate format 2 and
  `compat.schema.json` format 1, and the frozen schemas `pack.v2`, `catalog.v2` and `compat.v1` are
  named here before they exist. §2's `fragment` row gains the bindings, beyond spec-004 §8.1, as the
  `mcp` fold-back amended it. This specification carries no version line, so git versions it
  (`doc-versioning`).
- 2026-12-17, plan-110 (step 4): an erratum of §5 and §11 (plan-110 point 2 (a), the approver's
  ruling of 2026-12-16), folded back in the same commit: the catalog moves to format 3 "at the
  latest" when it first lists a format-3 version, carrying out plan-106 ruling B (the bump by hand
  in the first format-3 pack's release), since `publish:pack` refuses a format-3 pack while the
  catalog is at format 2 and does not make the move; `catalog.yaml` and its fixture
  `tests/fixtures/catalog/catalog.yaml` at `format: 3` in this commit, before
  `governance/pull-request-merge` 1.0.0, the first format-3 version, as task-083 moved it to format
  2 (`0e38abce` before `977cc087`). spec-004 §3.5, which states the same rule, amended in the same
  commit. The rest of the body stays as approved.
