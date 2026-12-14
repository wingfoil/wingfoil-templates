# Changelog

- 1.0.0: first version: each item reaches its integration branch through a gated pull request.
  It ships `pull-request-loop` and `pull-request-integration`, with `software` the bug's loop and
  its sub, the `pull-request-merge` directive, the forge's bindings to GitHub's CLI, the
  `integration_branch` parameter, and the gate's CI file, its script and the pull request
  template, which the project adds by hand; every pull request is merged with a merge commit.
