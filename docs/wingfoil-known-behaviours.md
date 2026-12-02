# WingFoil known behaviours

*Checked against:* `wingfoil@0.3.2`

The behaviours of the pinned WingFoil this repository works with, as the `wingfoil-cli` directive
of `governance/wingfoil-dogfood` asks (rules 2 … 5): one row per entry, its id never reused. The
custom `wingfoil-cli` directive still holds the entries W-02 … W-19 until they move here
(task-115 (b)); this file holds the entry that allows the adoption's hand edits.

| # | Behaviour | How to work with it | Note | WingFoil element |
|---|-----------|---------------------|------|------------------|
| W-19 | No verb merges a composition into an existing `.wingfoil/` (F-007), nor moves elements to another type's machine (F-036): the adoption of the packs' composition and its migration are hand edits. | Compose with `npm run compose` from the packs' tags, write `.wingfoil/`'s YAML files from the composition plus the additions and overrides `composition.yaml` records, each with its decision, and check them with `npm run check:composition` after every commit; move the states with `npm run migrate:states` (a dry run, then `--apply` by the approver, task-115). | F-007, F-036 | |
