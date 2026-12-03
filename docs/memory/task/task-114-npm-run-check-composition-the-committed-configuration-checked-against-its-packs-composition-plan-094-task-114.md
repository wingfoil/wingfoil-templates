---
id: task-114-npm-run-check-composition-the-committed-configuration-checked-against-its-packs-composition-plan-094-task-114
type: task
title: "npm run check:composition, the committed configuration checked against its packs' composition (plan-094 task-114)"
status: approved
release: not-applicable   # releases here are pack-release elements, not `release` (task-115 D5)
pack: ""            # tooling task (tooling-delivery v5), plan-094 task-114
depends_on: []
tags: ["tooling","composition","adoption"]
---

## Context

plan-094 hosts this task (point 2 of its outline, ruled by the approver on 2026-12-02). It is a
tooling task under `tooling-delivery` v5, the first of the plan; task-115 (point 3), which applies
the adoption, comes after its merge into the plan's branch.

**Why.** dl-055 (approved 2026-12-01) A2, Q2 Option 1: the five packs are composed with
`npm run compose` into an empty directory and copied into `.wingfoil/`; this repository's
additions and overrides are merged by hand into the YAML files; and a check, red first, holds the
committed configuration to the composition: `built-in/` equal to `compose`'s output for the
recorded packs, versions and parameters plus the recorded additions (the six built-ins `init`
wrote); the YAML files equal to the composed keys plus the recorded additions and overrides. A10
puts the packs, versions, parameters, additions and overrides in one file. WingFoil 0.3.2 has no
`pack-install` and `compose` takes no local overlay, so without the check a hand edit to a composed
file would go unseen (dl-055 Q6, the known-behaviours entry for the hand merge, F-007).

**What exists today** (the plan's branch `dl/dl-055-dl-057-actions` at `ff579cbe`):
- `src/compose-cli.ts` over `composeDocuments` (`src/compose-documents.ts`) and
  `planOutput`/`writeOutput` (`src/output.ts`): `npm run compose -- --tree <dir> --out <dir>
  [--param <name>=<value>]… <entry>…`, the catalog the tree's `catalog.yaml`, `--out` empty. It
  writes `.wingfoil/directives/built-in/`, `.wingfoil/workflows/built-in/`,
  `.wingfoil/memory/templates/built-in/`, the four YAML files (`dna.yaml`, `roles.yaml`,
  `memory.yaml`, `workflows.yaml`, each with a top-level `version:`) and `AGENTS.region.md`, the
  region between `<!-- wingfoil:generated:begin -->` and `<!-- wingfoil:generated:end -->`. It does
  not check the catalog's `commit` or `digest`.
- `src/digest.ts`: `packDigest(repo, ref, packId)`, the digest `catalog.yaml` records for each
  version; `src/tag-rules.ts`: `check:packs`' rules for each published version's tag (it exists
  and is annotated, `tagRef`'s full `refs/tags/…` ref, its commit the catalog's, its digest
  recomputed, the tagged `pack.yaml` copied); `src/git.ts`: `runGit`, `resolveCommit`;
  `src/compare-trees.ts`: `compareTrees`, a byte comparison of two trees, one message per path.
- The tags `base@2.1.0`, `software@1.1.0`, `methodology/kanban@1.1.0`, `governance/feedback@1.0.0`
  and `governance/wingfoil-dogfood@1.0.0`, each at the commit `catalog.yaml` records for that
  version (`base@2.1.0` at `38a3fb08`); the CI checks out with `fetch-depth: 0` and
  `fetch-tags: true`.
- Tried on `ff579cbe` in a scratch tree (each pack's directory extracted with `git archive
  <tag> packs/<path>` under `HEAD`'s `catalog.yaml`): the five compose with exit 0 with
  `project_name`, `approver_name`, `approver_email`, `agent_name`, `plan_id=plan-{n}-{slug}`,
  `feedback_targets=product, governance, upstream:wingfoil`, `wingfoil_command=npm run -s
  wingfoil --`, `wip_in_progress=2` and `wip_in_review=2`: 11 directives, 21 workflows and 9
  templates under `built-in/`. The composition takes about 4 s, `node` run directly, not the
  "under a second" plan-094 point 2 assumed; the run on this repository's record adds that to the
  suite (criterion 6).
- `.wingfoil/` today: 6 built-in directives (`init`'s), 9 custom directives, 16 custom workflows,
  8 templates in `.wingfoil/memory/templates/`, `.wingfoil/workflows/built-in/.gitkeep`; no
  `AGENTS.md`. The adoption itself (the copy, the custom files, the record's content) is task-115's.

## Acceptance

`npm run build` precedes the commands.
1. **The command.** `npm run check:composition [-- [--tree <dir>] [--record <path>]]`
   (`src/check-composition-cli.ts` over `src/check-composition.ts`, the script in `package.json`,
   one line in README.md's main commands). `--tree` defaults to the working directory and must be
   a repository's top level (a linked worktree's included); `--record` defaults to
   `composition.yaml` in the tree, a relative `--record` resolved against the tree. Exit 0 when the
   configuration matches; 1 on a difference, a missing record, a record that breaks criterion 2's
   rules, a YAML syntax error in the record or in a compared file, a version the catalog does not
   record, a missing tag or a tag that does not match the catalog (criterion 3), and a composition
   or resolution error (`compose`'s exit 1, its message); 2 on any other I/O or git error; 3 on bad
   usage (an unknown option, a repeated one, `--tree` not a repository's top level). Each
   difference is one line on standard output naming its file and, in a YAML file, its key; a pass
   prints one line on standard output; usage and I/O errors go to standard error.
2. **The record** (`composition.yaml`, YAML): the packs, in composition order, each with its id and
   version; the parameters, name and value; the additions; the overrides. Each addition and each
   override names the decision that allows it, an id matching `(dl|adr|plan|task|bug)-NNN…` (its
   element's existence not checked), and is refused without one. An addition is a file under a
   `built-in/` folder, with its sha256, or a key of one of the four YAML files; an override is a key
   of a YAML file with the value it takes, or its removal. **A key** is a path of mapping keys from
   the file's top, to any depth; a list item that is a mapping with a `name` or `id` field is
   addressed by that field's value (as `team.agents[claude]`, the notation the Design's), so a path
   may go through it; such items are compared by key, their order aside, and an item with both
   fields is addressed by `name`. A list with two items of the same `name` or `id`, or mixing such
   items with others, is one value. A list is otherwise one value: an override replaces it whole; an
   addition on a list key names members, and the committed list is the composed members, in their
   order, followed by those members. An addition covers its key's subtree. Refused, exit 1, one line
   each: an addition of list members on a key not composed as a plain list, and a listed member
   already composed; a file composed under `built-in/` and listed as an addition; a key composed and
   listed as an addition (except an addition of list members); a key both added and overridden; an
   override of a key the composition does not have; an unknown field; a pack, parameter, addition or
   override given twice. The format is the Design's, within these rules.
3. **The composition.** The record, `.wingfoil/` and `AGENTS.md` are read from the working tree,
   uncommitted changes included. Into a new temporary directory outside the tree: `HEAD`'s
   `catalog.yaml` (`git show HEAD:catalog.yaml`), and each pack's directory extracted from its tag
   (`tagRef`, `git archive`), never from the working tree's `packs/`, so a pack moving past its
   release does not fail the check. Before composing, every pack is checked and every failure
   listed, one line each naming the pack and what differs: its version recorded in the catalog, and
   every rule of `src/tag-rules.ts`' per-version check (`versionProblems`, moved out of or exported
   from it, criterion 7) on `HEAD`'s catalog entry for that version, `compat.yaml` read from `HEAD`
   too: among them the tag exists and is annotated, its commit the catalog's `commit`, `packDigest`
   at the tag the catalog's `digest`, the tagged `pack.yaml` copied. `tagProblems` is not used (it
   reads every version of every pack from the working tree's catalog, so an unrelated pack's tag
   would fail the check). plan-094 point 2 left this check to the Design; it is decided here, so a
   tag moved locally cannot pass. Then `composeDocuments` and `planOutput`, in process (no `npm run
   compose` child), with the record's packs and its parameter values as the text `--param` takes
   (`givenAsText`), so the result equals `npm run compose`'s. The temporary directory is removed at
   the end, on a failure too; the tree's working tree, index, `HEAD`, branches and tags are as
   before the run.
4. **The comparisons**, every difference listed before the exit:
   - `.wingfoil/directives/built-in/`, `.wingfoil/workflows/built-in/` and
     `.wingfoil/memory/templates/built-in/`, byte for byte, equal to the composition plus the
     recorded additions (a recorded addition's bytes equal to its sha256); a file in neither, a
     composed file missing and a file whose bytes differ, one line each; `.gitkeep` files ignored.
   - The four YAML files, parsed (comments, key order and the top-level `version:` aside): every
     composed key present with the composed value unless overridden; an override's key with the
     override's value, or absent when removed; every other key a recorded addition (its value not
     compared: it is this repository's own); a key that is none of these, one line.
   - `AGENTS.md`: from the begin marker's line to the end marker's line, both included, equal to
     the composed region (`normalizeText`'s line endings); no `AGENTS.md`, one without both markers
     and one with more than one pair, a difference.
   - A recorded addition absent from its file, or a recorded list member absent from its list, a
     difference.
   - Files outside these (the `custom/` folders, `.wingfoil/memory/templates/` outside `built-in/`,
     `AGENTS.md` outside the region) are not compared.
5. **Red first** (dl-018). Before criteria 1 … 4 are built, new tests in
   `tests/check-composition.test.ts` fail, and the red run's command and failing count are recorded.
   No network and no WingFoil: git runs for real on a small test repository the test makes, with
   small packs of its own, a catalog recording their commits and digests, and their tags (as
   `tests/publish.test.ts` makes its repository). They cover: a matching configuration (exit 0, one
   line); each kind of difference of criterion 4, by file and key, several in one run; an addition
   and an override that make a difference pass, and an addition whose bytes differ from its sha256;
   a nested key, a list item addressed by its `name`, a list overridden whole, list members added,
   an addition under a composed parent; a list-member addition on a key composed as no plain list,
   and a member already composed; a recorded addition absent; each refusal of criterion 2; a missing
   record; a version absent from the catalog; a composition error; a missing tag, a lightweight tag,
   a tag at another commit than the catalog's, a pack whose digest differs, two packs failing in one
   run; a pack changed in the working tree after its tag, which does not fail; an uncommitted edit
   to a built-in file, which is reported; the top-level `version:` and comments ignored; the usage
   errors and the defaults, `--tree` in a linked worktree included; the temporary directory removed
   and the tree unchanged after a pass and a failure.
6. **This repository's own record** is not in this task, a departure from plan-094 point 2, which
   runs the check on it in `npm test` here: the record cannot exist before task-115 adopts
   `.wingfoil/`, and a red run would break `npm test`. task-115 writes `composition.yaml` and adds
   the run as a test under `tests/` (the CI runs `npm run test:shard`, not `npm test`, so only a
   test file covers it with no new step) in the commit that copies the composition (point 3 (a));
   the departure is recorded in plan-094's notes on `main` when this task is handed to the approver
   for `submit`, and carried into task-115's Acceptance. Here the command runs on the test
   repositories only; run on this repository's tree it exits 1 (no record), recorded in the notes.
7. **The rest unchanged.** The diff from the plan's branch touches only `src/check-composition.ts`,
   `src/check-composition-cli.ts`, `package.json`'s `scripts`, README.md's main commands,
   `tests/check-composition.test.ts`, this task and plan-094; a helper moved out of or exported from
   `src/compose-cli.ts`, `src/output.ts`, `src/digest.ts` or `src/tag-rules.ts` keeps their
   behaviour, their tests not in the diff. No dependency is added (`package-lock.json` unchanged).
   `npm test`, `lint` and the CI's other checks pass, read from the branch CI's jobs and dl-039's
   local list (criterion 8), not run a second time; `npm run check:texts -- --base main` exits 0 on
   the task's branch.
8. **dl-039's checks** on the frozen commit: the branch CI once, every job's duration recorded, and
   the local list on Node.js 22.21.0 from a clean tree after `npm ci` and the build.
9. **Delivery** (plan-094 point 1). The task added on the plan's branch, a departure from
   `deliver` recorded here, task-106 as precedent; the branch `task/task-114-…` from the plan's
   branch, in a worktree; the privacy check of the diff recorded (`repository-practice` rule 2); on
   the approver's OK the merge `--no-ff` into the plan's branch (not into `main`), pushed by the
   agent. The task stays `approved` until `main`'s check.
10. **The check on `main`** (dl-045, `tooling-delivery` v5 `deliver`): none beyond `main`'s CI.
    After plan-094's merge into `main` is pushed by the approver, `main`'s CI on it read
    `success`, the run id recorded here and in plan-094; then the close commit and
    `approved → done`, with plan-094's close. A red check stops the close: the task stays
    `approved`, the finding goes to the approver, and its fix is a task or a bug of its own.

## Design

**Modules.**
- `src/check-composition.ts` (new): `runCheckComposition(argv)` returning `{ code, lines }`, as
  `runCheckRelease`; the record's loading and rules, the composition, the comparisons. Exit codes
  of criterion 1; `GitError` and `OutputError`-like I/O failures 2, except where criterion 1 names
  1 (a tag, a composition).
- `src/check-composition-cli.ts` (new): prints `lines` on standard output for exit 0 and 1, on
  standard error for 2 and 3; `check:composition` in `package.json`, one README.md line.
- `src/tag-rules.ts`: `versionProblems` and `releasesOf` exported in place, their bodies unchanged
  (criterion 7); `tests/tag-rules.test.ts` not in the diff.

**The record** (`composition.yaml`):

```yaml
format: 1
packs:                          # composition order
  - { id: base, version: 2.1.0 }
parameters:                     # each value a string, number or boolean, passed as --param text
  project_name: wingfoil-templates
additions:
  - { file: .wingfoil/directives/built-in/testing.md, sha256: <64 hex>, decision: dl-055 }
  - { yaml: roles.yaml, key: assignments.pack-author, decision: dl-055 }
  - { yaml: dna.yaml, key: "team.agents[claude].executes_as", members: [pack-author],
      decision: dl-055 }
overrides:
  - { yaml: memory.yaml, key: types.plan.states.waiting, remove: true, decision: dl-055 }
  - { yaml: memory.yaml, key: types.bug.required, value: [title, severity], decision: dl-055 }
```

`format: 1` required; unknown top-level or entry fields refused. `file` lies under one of the three
`built-in/` folders; `yaml` is one of `dna.yaml`, `roles.yaml`, `memory.yaml`, `workflows.yaml`.
**Key notation:** segments joined by `.`; a segment is `[A-Za-z0-9_-]+`, optionally followed by
`[<value>]` selecting the list item whose `name` (else `id`) equals `<value>`; a key whose real
name holds other characters cannot be addressed and is refused at parse time (none in the
composition). An override has exactly one of `value` and `remove: true`; an addition on a list
has `members` (a non-empty list of scalars or mappings).

**The run.**
1. Arguments (`parseArgs`, strict, no positionals); `--tree` resolved and checked against
   `git rev-parse --show-toplevel` (realpaths equal), else 3.
2. The record read from the working tree: missing, exit 1; YAML syntax, exit 1; the rules of
   criterion 2 that need no composition (fields, decision ids, duplicates, key syntax) checked,
   every problem listed, exit 1 if any.
3. `mkdtempSync(join(tmpdir(), 'check-composition-'))`; `HEAD:catalog.yaml` and, when present,
   `HEAD:compat.yaml` written there (`git show`); the catalog parsed (`parseYaml`) for
   `versionProblems`' positions; for each pack, its `HEAD` catalog entry for the version (absent:
   one line), then `versionProblems(tree, catalog, id, entry, pointer, releasesOf(tmp))`, each
   problem one line `catalog.yaml: <message>`. Any problem: exit 1 after all packs.
4. Each pack's files: `git ls-tree -r -z <tagRef> -- packs/<id>/` and `readBlobs`, written under
   the temporary directory at their paths (mode bits not kept, as `compareTrees` ignores them).
5. `loadCatalog(tmp/catalog.yaml)`, `composeDocuments(tmp, catalog, ids, parameters,
   { givenAsText: true })`, `planOutput(composed, catalog)`; `CompositionError`, `ResolveError`,
   `CatalogError` and a syntax `YamlError` give exit 1 with their message.
6. The record's rules that need the composition (a composed file or key listed as an addition, a key
   addition whose container is not composed as such (its parent a mapping, or for an item addition
   `a.b[x]` the list `a.b` a keyed list), an override of a key not composed, list members on a key
   not composed as a plain list or already composed), every problem listed, exit 1. Step 2 also
   refuses an override or an addition under another override (their effect would depend on their
   order) and a `.gitkeep` file addition (never compared).
7. The comparisons (criterion 4), every difference one line: the files in a fixed order
   (`built-in/` by path, then `dna.yaml`, `roles.yaml`, `memory.yaml`, `workflows.yaml`, then
   `AGENTS.md`), each file's lines sorted:
   - `built-in/`: expected = `planOutput`'s files under the three folders plus each addition (its
     sha256); actual = `listTree` of the three folders in the tree (a missing folder empty),
     `.gitkeep` dropped. `<path>: not composed and not a recorded addition`, `<path>: composed,
     missing`, `<path>: the bytes differ from the composition` / `from its recorded sha256`.
   - YAML: expected = the composed document, top-level `version` dropped, overrides applied; actual
     = the tree's file parsed, `version` dropped. A recursive walk with the key path: mappings by
     key; keyed lists (every item a mapping with a unique string key: its `name` when it has one,
     else its `id`) by key, order aside; other lists and scalars compared whole
     (`isDeepStrictEqual`), a list with recorded members compared to the composed list followed by
     them. Lines `<file>: <key>: not composed and not a recorded addition`, `…: composed, missing`,
     `…: differs from the composition` (with the override's value: `from its override`), `…: a
     recorded addition, missing`. A recorded addition covers its subtree, which is not walked.
   - `AGENTS.md`: the lines from `REGION_BEGIN` to `REGION_END` inclusive, after
     `normalizeText`, against `AGENTS.region.md`; `AGENTS.md: missing`, `AGENTS.md: no generated
     region`, `AGENTS.md: more than one generated region`, `AGENTS.md: the generated region
     differs from the composition`.
8. Pass: one line `check:composition: <n> packs, the configuration matches`; a failure ends with
   `check:composition: <n> difference(s)`. The temporary directory removed in a `finally`.

**Tests** (`tests/check-composition.test.ts`): a helper builds a test repository with
`treeRepo([...FOUNDATION_COMPOSABLE, KANBAN])` plus a directive in `base`, publishes the three
packs by hand (`publishByHand`), composes them through `composeDocuments`/`planOutput` the same
way, writes the output into `.wingfoil/` and `AGENTS.md` around a region, writes
`composition.yaml`, and commits: the baseline that passes. Each case mutates a copy of it.

**Red steps** (dl-018), each a group of criterion 5's cases, all written first against a stub
`runCheckComposition` that returns `{ code: 99, lines: [] }`, the red run recorded:
1. usage, `--tree`, the defaults and a linked worktree;
2. the record's own rules and a missing record;
3. the packs: a version absent from the catalog, a missing tag, a lightweight tag, a moved tag, a
   wrong digest, two packs failing; a pack changed in the working tree passing;
4. the composition: a composition error;
5. `built-in/`: a stray file, a missing one, changed bytes, an addition with its sha256 right and
   wrong, `.gitkeep` ignored, an uncommitted edit reported;
6. the YAML files: a nested key, a keyed list item, a list overridden whole, list members added,
   an addition under a composed parent, a recorded addition absent, `version:` and comments
   ignored, the record's composition-dependent refusals;
7. `AGENTS.md`: missing, no region, two regions, a changed region;
8. the tree unchanged and the temporary directory removed after a pass and a failure.
Built green in that order; the README line and the CLI last.

## Execution Notes

<!-- Deviations, blockers, decisions taken, WingFoil friction. In a tooling task, each red run: the
     command and its failing count (dl-018). An Acceptance criterion that cannot hold: why, the
     proposed reading and the approver's ruling with its date; the Acceptance text stays as
     approved (dl-019).
     An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-02: added with `memory add` on the plan's branch `dl/dl-055-dl-057-actions` (`5fe2be65`),
  a departure from `deliver` (plan-094 point 1), task-106 as precedent.
- 2026-12-02: independent review of the body (dl-017, `38780409`): approve after amendments; no
  blocker; two major (a YAML key never defined and list values not addressed, now criterion 2's
  key rule, its tests in criterion 5; criterion 6's move of the run on this repository's record not
  flagged as a departure from plan-094 point 2 and the CI's `test:shard` not said, both now
  written), seven minor (the tag check deciding what the plan left to the Design, now flagged and
  reusing `src/tag-rules.ts`; a missing record's exit code; exit codes for a composition error, a
  version absent from the catalog and a YAML syntax error; the working tree as the source;
  `planOutput` and `givenAsText`; a composed file listed as an addition and the decision ids; the
  missing test cases) and four nits (the `--` placement and a relative `--record`; the markers
  compared; every pack checked, the streams; the 4 s timing against the plan's "under a second"),
  all applied in the amending commit.
- 2026-12-02: re-review (`6c6276be`): approve after amendments; no blocker, no major; three
  minor (the per-version tag rule named, `versionProblems` on `HEAD`'s catalog and `compat.yaml`,
  `tagProblems` not used; ill-formed list-member additions refused, with a test; keyed list items
  compared by key, order aside, duplicates and mixed lists one value, `name` before `id`) and
  three nits (a stub line reflowed; when plan-094's notes record the departure; the notation the
  Design's), all applied as worded; no further re-review, none changing a decision (dl-056 E8).
- 2026-12-02: started on `task/task-114-check-composition` from the plan's branch (`a7a69ba7`).
  Red run (dl-018), the tests of criterion 5 against a stub `runCheckComposition` returning
  `{ code: 99, lines: [] }`: `npm run build && node --test --test-reporter=tap
  dist/tests/check-composition.test.js` gives `# tests 48`, `# pass 0`, `# fail 48`, every failure
  on the stub's exit code 99 (the baseline repository composes and builds).
- 2026-12-02: built (`0c952c2e`): the same command gives `# tests 48`, `# pass 48`, `# fail 0`;
  with `tests/tag-rules.test.ts` and `tests/check-packs.test.ts`, 197 of 197 (`versionProblems`
  and `releasesOf` exported in place, their bodies unchanged). On this repository's tree,
  `npm run check:composition` exits 1 with `composition.yaml: missing (the record of dl-055 A2)`
  (criterion 6). Tried, not committed: a detached scratch worktree of `0c952c2e` with the five
  packs' composition (dl-055's parameters) copied into `.wingfoil/` and `AGENTS.md`, and a record
  adding `init`'s six built-ins: exit 0, `check:composition: 5 packs, the configuration matches`,
  the real tags checked against the catalog (the `wingfoil` range from `compat.yaml` included).
  `package-lock.json` unchanged.
- 2026-12-02: `npm test` on `4c53b547`: `tests 1591`, `pass 1591`, `fail 0`; `npm run lint` exit 0.
- 2026-12-02: independent review of the build (dl-017, `4c53b547`): approve after amendments; no
  blocker, no major; every criterion holds, no departure without a ruling; red first consistent
  (`0c952c2e` changes no test). Mutations: 11 of 12 killed; the key sort in the walk survived. Four
  minor (an addition under a parent the composition lacks, never passing; overlapping overrides,
  order-dependent, one exiting 2 and one removing the wrong item; a YAML syntax error in `HEAD`'s
  catalog exiting 2; no test for a parameter given twice nor for a syntax error in a compared file)
  and five nits (the lines not sorted within a file, a test asserting the order now kills the sort
  mutation; a missing list member reported as the list differing, kept, criterion 4 asks for a
  difference; `itemKey` on strings only, `name` first when present, now in the Design; a record
  outside the tree labelled by its absolute path; a `.gitkeep` file addition refused), all applied
  but the second nit. Tests first: eight new tests, red against the reviewed code, `# tests 56`,
  `# pass 50`, `# fail 6` (the parameter given twice and the compared file's syntax error pass
  already, characterization); then green, 56 of 56, after the fix, two tests adjusted: the
  duplicate key's line is the parser's (`DUPLICATE_KEY`), and the recorded addition absent moved
  to a composed parent, the old one now refused by the parent rule. A re-review follows.
- 2026-12-02: re-review of the build (`9c40d780`): approve after amendments; the nine findings
  resolved as recorded; no blocker, no major. One minor (the parent rule missing an item addition's
  list, `team.helpers[h]` checking `team`) and four nits (an addition under a composed scalar
  accepted; `overlaps()` naming entries by the parsed arrays' index; the catalog's syntax error
  ending with the tags' summary; the three new refusals beyond criterion 2's list), the first four
  applied: the container rule (a mapping, or an item's keyed list), the record's own index, the
  catalog's error as a plain refusal; red first, three tests (one new, two extended) failing
  against `9c40d780`, `# tests 57`, `# pass 54`, `# fail 3`, then 57 of 57. On the fifth: the
  parent rule, the overlaps and the `.gitkeep` refusal are stricter than criterion 2's list, not
  contrary to it: they refuse only records that could never pass or whose meaning would depend on
  the order of their entries, within "the format is the Design's, within these rules"; no ruling
  is asked. Mutations: 8 of 9 killed; the walk's own key sort survives as an equivalent mutation
  (each file's lines are sorted after the walk). No further re-review: the fixes complete
  findings as the reviewer worded them and change no decision (dl-056 E8).
- 2026-12-02: dl-039's checks on the frozen commit `8a75f543`. Branch CI 46860986060 `success`:
  `validate (22.12.0, 1)` 13 min 48 s, `(22.12.0, 2)` 7 min 5 s, `(22.21.0, 1)` 13 min 31 s,
  `(22.21.0, 2)` 4 min 27 s, none over 25 minutes. Local, Node.js 22.21.0 and npm 11.6.2, from a
  clean working tree after `npm ci` and `npm run build`: `npm run validate:publication` exit 0
  (`matrix: publication, 32 runs, 0 failed, tolerance applied: none`); the golden tree in
  publication mode exit 0 (`26 runs, 0 failed`); `npm run -s wingfoil -- workflow list` exit 0;
  the working tree clean after. Privacy check of the diff from the plan's branch
  (`repository-practice` rule 2): no local path, no session, no coordination name. The diff
  touches the files criterion 7 allows (README.md, `package.json`, the two new modules,
  `src/tag-rules.ts`'s two exports, the new test file, this task); `package-lock.json` unchanged.
  This note is documentation-only after the checks; no new run.
