---
id: F-060
title: "agent execute takes no text, so a request to the agent has no way in"
kind: request
status: open
wingfoil_version: 0.3.2
answered_by: []
---

New note (plan-121). From the charter of a pack that lets a member's comment on a pull request
launch the project's agent (`pack-governance-pull-request-conversation`). A run answers a request,
but nothing in WingFoil carries the request to the agent or records which one the run answered.
Recorded as W-24.

## Observed

WingFoil 0.3.2 (`6de2e13c`), a project with a `task`, an agent with an `email` and an `adapter`,
`paths.runs: [docs/runs/]` in `dna.yaml`, and a custom adapter that prints the prompt it is given:

```
$ wingfoil agent execute --element task:task-001-round-the-fares --role reviewer --prompt "hi"
error: unknown option '--prompt'                                                       # exit 2
hint: did you mean "--format"?
$ wingfoil agent execute --element task:task-001-round-the-fares --role reviewer       # exit 0
WingFoil run task-001-round-the-fares/adhoc/3: act as role "reviewer" on element
task:task-001-round-the-fares.
Your context is assembled at commit <sha> and served by the "wingfoil" MCP server […]
Record your handoff in the element's "## Execution Notes" section.
[…]
```

The help lists no option that takes a text. The run log is no place for one either: with a line
`{"kind":"inbound","text":"hi"}` added to `docs/runs/<element>.jsonl` and committed,

```
$ wingfoil agent execute --element task:task-001-round-the-fares --role reviewer
error: run log docs/runs/task-001-round-the-fares.jsonl: line 4 is not a valid run record: missing
key 'id'                                                                               # exit 1
$ wingfoil agent list --past
error: run log docs/runs/task-001-round-the-fares.jsonl: line 4 is not a valid run record: missing
key 'id'                                                                               # exit 1
```

What is left is a file of the project's own, committed before the run, and a directive that tells
the agent to look there. It works as far as the agent follows the directive: the run's record does
not say what the run was asked.

## Expected

- `agent execute` accepts an input, a text or a file already committed, and gives it to the agent
  with its context, marked as a request and not as WingFoil's own instruction.
- The run's record names that input (its path and commit, or its hash), so that a reader knows what
  the run answered and a re-run can be given the same.
- Where the handoff is written can be given too, since the answer to a request does not always
  belong in the element, which may be under approval.
