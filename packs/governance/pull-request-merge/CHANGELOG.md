# Changelog

- 2.0.0 (major): the merge gate passes only the content the approver approved (bug-021).
  On 1.0.0 it passed work committed after the approve or carried by it, a second pull request on an
  approve already merged, and an approve written by hand. Now the pull request's head must hold the
  approve merged by git with the integration branch and nothing else, the approve must be WingFoil's
  own, recorded on the item's branch and neither rebased nor amended, and the merge commit must hold
  git's own merge of its parents; the script needs git 2.38 or later. `gate`'s action is
  `forge.check_gate`, a step done by hand and recorded with `workflow finalize` alone, in place of
  `agent.execute`; both subs are at version 2, their phases' names unchanged. A main is started on
  the integration branch, which is then pushed, never on an item's branch after its approve; a bug
  rejected after its `gate` was recorded takes a second run of its loop. The README says what the
  gate checks, the ways back, what it does not refuse and what it refuses though nobody added
  anything. Updating from 1.0.0: compose the pack again, asking for `^2`, and copy its files; copy
  the gate's script and the pull request template again (the CI file is unchanged); make again, on
  the item's branch, an approve recorded on the integration branch; then merge the integration
  branch into each open pull request's branch. A pull request the new gate fails is brought back as
  the README says ("Update from 1.0.0").
- 1.0.0: first version: each item reaches its integration branch through a gated pull request.
  It ships `pull-request-loop` and `pull-request-integration`, with `software` the bug's loop and
  its sub, the `pull-request-merge` directive, the forge's bindings to GitHub's CLI, the
  `integration_branch` parameter, and the gate's CI file, its script and the pull request
  template, which the project adds by hand; every pull request is merged with a merge commit.
