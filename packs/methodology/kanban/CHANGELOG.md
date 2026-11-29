# Changelog

- 1.1.0 (minor): the Precedence lines of the directives definition-of-workflow and kanban.
  `definition-of-workflow` and `kanban` read `Precedence: method` (spec-001 §10.1; the rule and
  its classes are stated by `base`'s AGENTS.md section, from 2.1.0). Updating from 1.0.0:
  recompose, copy the files and paste the AGENTS.md region again; `kanban`'s section is unchanged,
  the region carrying `base` 2.1.0's and `software` 1.1.0's changes.
- 1.0.0: first version: a flow of work items under two WIP limits, carried by releases.
  It ships `delivery`, `release-flow` and `work-item`, the directives `kanban` and
  `definition-of-workflow`, and the Service Level Expectation.
