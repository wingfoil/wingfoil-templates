---
id: inbox-sync
name: inbox-sync
type: directive
kind: custom
title: "When the WingFoil feedback inbox syncs, and what the sync reads"
tags: [custom, wingfoil, feedback, inbox]
---

# Directive — When the WingFoil feedback inbox syncs, and what the sync reads

**Version:** 1.0 · **Date:** 2026-12-02 · **Checked against:** `wingfoil@0.3.2`

Global. Applies to every role that syncs the WingFoil feedback inbox (`docs/wingfoil-feedback/`).
It adds to rule 7 of `governance/wingfoil-dogfood`'s `wingfoil-cli` directive and tightens it; it
loosens none of that directive's rules (spec-001 §10.1, dl-025 D1, dl-057 N6).

## Rules

1. **More sync points.** Beside rule 7's points (WingFoil's release planning and every bump of the
   WingFoil pin), which stay, the inbox syncs at every `wingfoil-release-intake` run, in its
   `record` phase, for a new release recorded as for a pin bump, and at each WingFoil minor's
   retrospective record (`retro-<version>` › Consumer feedback) when it is published on WingFoil's
   `main`. Until `intake.yml` detects such a record (`docs/owed-items.md`), the approver starts
   that sync when the record is seen (dl-057 N1).
2. **What the sync reads.** Each `status` from the release tag the intake takes in, pinned or
   only recorded, or from the retrospective record's commit; `answered_by` from WingFoil's `main`
   at the sync, a note settled after the tag still getting the element that settles it. The sync
   reads the newer, by commit date, of the last retrospective record's commit and the tag, and
   never sets a status read from a commit older than the last sync's (a patch tagged on
   `release/X.Y` may lack a record `main` holds). **Last sync** in the inbox README names both
   commits (dl-057 N3).
3. **No `duplicate` yet.** This repository sets no `duplicate` status itself until
   `governance/wingfoil-dogfood`'s next release allows it (dl-057 N2, N6).
