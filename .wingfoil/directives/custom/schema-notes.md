---
id: schema-notes
name: schema-notes
type: directive
kind: custom
title: "A change of the pack schemas produces a feedback note"
tags: [custom, wingfoil, schema, feedback]
---

# Directive — A change of the pack schemas produces a feedback note

**Version:** 1.0 · **Date:** 2026-12-02 · **Checked against:** `wingfoil@0.3.2`

Global. Applies to every role that changes `schema/` or writes the WingFoil feedback inbox. Its rule
was rule 8 of the custom `wingfoil-cli` 1.8, kept at that directive's removal for the one
`governance/wingfoil-dogfood` ships (dl-055 Q6, task-115).

## Rules

1. A change to `schema/` (the contract with the WingFoil CLI) produces a note in
   `docs/wingfoil-feedback/`, so that WingFoil's release planning sees it: `npm run feedback:note
   -- --schema` writes it, and `npm run check:packs` (its `schema-note` rule) fails until it is
   written. Packs reach WingFoil projects from this repository through `pack-install`, not
   through WingFoil's npm package, so a publication writes no note (dl-021 R1).
