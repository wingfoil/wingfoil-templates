---
id: F-019
title: "WingFoil's built-in directive ids cannot be read without a project"
kind: gap
status: captured
wingfoil_version: 0.2.2
answered_by:
  - dl-177-capabilities-query
---

New note (task-006). Relates to F-017, which asks WingFoil to publish the reserved ids.

## Observed

WingFoil 0.2.2 from npm. In a scratch git repository:

```
$ git init -q && git commit -q --allow-empty -m init
$ wingfoil init --template Kanban --no-interactive
$ ls .wingfoil/directives/built-in/
architecture.md  code-quality.md  code-review.md  documentation.md  security.md  testing.md
$ wingfoil directives list    # lists them with "kind": "built-in"
```

The ids are readable only from a project that `wingfoil init` scaffolded; no command prints them
without one (`wingfoil --help` lists `init`, `mcp`, `directive`, `directives`, `dna`, `memory`,
`paths`, `workflow`). A tool that composes a `.wingfoil/` for a project not yet initialized must
know them to refuse a colliding pack directive (spec-001 §7.6) and to accept a `roles.yaml` that
assigns them (§7.4). WingFoil-Templates therefore keeps a copy of the six ids, read from
`node_modules/wingfoil/dist/storage/builtin-directives.js` (its `src/wingfoil-builtins.ts`), which
has to be re-checked at every pin bump.

## Expected

WingFoil publishes its built-in directive ids, per release, without a project: in the output of a
command (for example the `wingfoil capabilities` of F-013), or as data in the npm package.

## Added at the first sync (plan-091)

Facts from this repository's bug-010 (task-074, task-075), observed on WingFoil 0.3.2 from npm.
The ids are not enough: a tool needs the built-in directive files too. Since 0.3.2,
`directives list` warns on a binding with no file even without `--role`; 0.3.0 and 0.3.1 warned
only with `--role`:

```
$ wingfoil init --template Kanban
$ git rm -q .wingfoil/directives/built-in/security.md && git commit -qm drop
$ wingfoil directives list --format json   # warnings: directive 'security' bound to every role
                                           # (roles.yaml 'global') has no directive file
```

The same six ids ship on 0.2.2, 0.3.0, 0.3.1 and 0.3.2, but each release has its own content.
The files come only from `init`, which needs a scratch git repository with a local identity.
This repository's compatibility matrix seeds each release's files that way. Expected: the files,
not only the ids, readable per release without a project.
