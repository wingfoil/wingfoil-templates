---
id: F-018
title: "where: on iterate_over is declared but nothing evaluates it"
kind: gap
status: needs-info
wingfoil_version: 0.2.2
answered_by: []
---

Formerly T18.

## Observed

WingFoil 0.2.2 from npm, 2026-10-06, found at the first real iteration of this repository's
`sw-life-cycle` › `tooling`. A phase with `iterate_over: task` and `where: { pack: "" }`:
`wingfoil workflow list` accepts the clause, with exit 0 and no warning. No command evaluates it:
`wingfoil memory search` filters only by `--type`, `--status`, `--tag` and a keyword, and does not
print the `pack` field; nothing lists the elements a phase iterates over. The iteration is followed
by hand, reading each task's frontmatter.

Reproduced on 2026-10-12 (task-026) with WingFoil 0.2.2 from npm, in a scratch project (`git init`,
then `wingfoil init --template Kanban`), its `sw-life-cycle` › `delivery` phase given
`iterate_over: task` and `where: { pack: "" }`, and one task with `pack: ""`:

```
$ wingfoil workflow list                                    # exit 0, no warning
      ...
          "where": {
            "pack": ""
          }
$ wingfoil memory search --help
Options:
  --tag <tag>        keep documents carrying this tag
  --status <status>  keep documents in this state
  --type <type>      keep documents of this Memory type
$ wingfoil memory search --type task                        # exit 0; no pack field
{ "query": "", "matches": [ { "path": "docs/memory/task/task-002-tooling.md",
  "id": "task-002-tooling", "title": "Tooling", "type": "task", "status": "draft", "tags": [] } ] }
$ wingfoil memory search --type task --pack ""
error: unknown option '--pack'                                                  # exit 2
```

## Expected

A command that lists an iteration's elements (for example `wingfoil workflow elements <workflow>
<phase>`), or a `memory search --field pack=` filter, and a check that a `where` key is a field of
the iterated type.

Suggested kind in WingFoil: input to the workflow engine's tech-spec (v0.3).

Answer to `needs-info` (2026-12-02, task-117): WingFoil set this status and asked no question. Since
0.3.x, `workflow status` deduces an `iterate_over` phase's selection from its `where:`, so the first
ask, the elements an iteration covers, is met there. Two asks remain, shown on WingFoil 0.3.2
(`6de2e13c`) in a scratch project (`git init`, `wingfoil init --template Kanban --no-interactive`):
`memory search` still filters only by type, status, tag and keyword, and a `where` key that is not a
field of the iterated type is accepted silently. Excerpts: the help cut to its options, the JSON to
its `diagnostics`.

```
$ wingfoil memory search --help                                                  # exit 0
…
Options:
  --tag <tag>        keep documents carrying this tag
  --status <status>  keep documents in this state
  --type <type>      keep documents of this Memory type
  -h, --help         display help for command
$ # sw-life-cycle › delivery given `iterate_over: task` and `where: { colour: red }`, committed
$ wingfoil workflow list --format json                                           # exit 0
  "diagnostics": []
```
