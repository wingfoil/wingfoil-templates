<!-- The title names the item's full id, as the Implements: line below does. -->

Implements: task-<n>-<slug>

- [ ] The approve is recorded on the item's branch and pushed; nothing but the integration branch,
      merged by git alone, came after it.
- [ ] The gate's finalize (`workflow finalize`) is recorded after the approve and pushed.
- [ ] The title names the item's full id, the same id as the Implements: line.
- [ ] The pull request is merged with a merge commit, never a squash or a rebase.
