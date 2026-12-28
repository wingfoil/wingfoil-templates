---
id: F-063
title: "A symbolic link in .wingfoil/ is followed, and a line that does not parse is printed"
kind: defect
status: open
wingfoil_version: 0.3.2
answered_by: []
---

New note (plan-125). Met by a review of a design where WingFoil reads a pull request's branch in a
CI job that holds a secret (spec-005 §6.4, check 5; plan-124), and run again for this note. Recorded
as W-26.

## Observed

WingFoil 0.3.2 (`6de2e13c`), a project from `wingfoil init --template Kanban`, and beside the
repository, outside it, a file `outside/notes.txt`:

```
first private line
second: private: line
```

With `.wingfoil/memory.yaml` replaced by a link to it and committed:

```
$ ln -sf ../../outside/notes.txt .wingfoil/memory.yaml
$ git add -A && git commit -qm "link memory.yaml"
$ wingfoil memory history x                                                            # exit 1
error: E_YAML_PARSE_ERROR (.wingfoil/memory.yaml): end of the stream or a document separator is
expected (2:7)

 1 | first private line
 2 | second: private: line
-----------^
```

(The error's first line is wrapped here; WingFoil prints it on one line.)

`wingfoil directives list` does the same with `.wingfoil/roles.yaml` linked. With
`.wingfoil/dna.yaml` linked to a valid file outside the repository, `wingfoil dna show` exits 0 and
prints that file's content, with no warning.

`wingfoil workflow list` and `wingfoil workflow status`, which read the committed files from git,
do not follow the link: with `memory.yaml` or `dna.yaml` linked they take the link's own text and
refuse it (`E_VALIDATION … expected object, received string`). With `dna.yaml` linked to a file that
does not parse, `wingfoil dna show` names the error's line number and prints no line of the file.

So whoever can change a branch chooses a file of the machine where WingFoil is run on it, and the
error, often kept in a public CI log, shows lines of that file. The two groups of commands also read
two different configurations from one tree.

## Expected

- A file or a folder of `.wingfoil/` that is a symbolic link leading outside the repository is
  refused, with an error that names the link and not its target's content.
- A link inside the repository, if allowed, is read alike by every command.
- An error on a file that is not a plain file of the repository prints no line of it.
