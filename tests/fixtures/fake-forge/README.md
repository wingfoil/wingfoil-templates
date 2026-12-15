# The fake forge's recorded and written outputs

The contract test `tests/fake-forge.test.ts` checks the fake forge (`tests/support/fake-forge/`)
against these files (task-127, plan-108 ruling 6, option (c)).

## Recorded

Recorded with `gh` 2.45.0 on 2026-12-14 from an existing public repository, read only, with no
write on GitHub:

| File | Command |
|---|---|
| `recorded/pr-view-merged.json` | `gh pr view <n> --json baseRefName,body,headRefName,headRefOid,isDraft,mergeCommit,mergedAt,number,state,title,url` of a merged pull request |
| `recorded/pr-view-open.json` | the same command on an open pull request |
| `recorded/commit-pulls.json` | `gh api repos/<owner>/<repo>/commits/<sha>/pulls` of a commit the merged pull request brought |

Every identity is fictional. In each file, every string that names or locates a person, an
organization, the repository or its content was replaced: logins (`example-owner`,
`example-user`), names, account and object ids (numbers and node ids), every URL (its host on
`.example`, its names replaced, its path's form kept), titles, bodies, descriptions, branch,
label and topic names, the language, the license's names, every commit SHA (a fictional 40-hex
value), every date (`2026-01-15T10:00:00Z`) and every count. The structure, the keys and every
value's JSON type are kept, as are the values of `state`, `type`, `user_view_type`,
`author_association` and `visibility`, and empty strings. The repository recorded is named in no
file.

`gh` printed each output compact on one line; the files are re-indented, two spaces, their keys in
the order `gh` printed them (`pr view`'s sorted, the API's in GitHub's order). The scrub cut the
URI templates of `commit-pulls.json` (`{/other_user}`, `{/collaborator}`, `{/number}`, …) after
their `{/`; they were restored afterwards to GitHub's templates, as its REST documentation gives
them, every other value kept.

## Written by hand

`written/outputs.json` holds the standard output of `gh pr create` (the pull request's URL on one
line) and of `gh pr merge --merge` (nothing), outside a terminal, written by hand from `gh`'s
documentation. They are replaced by outputs recorded at `first-release`'s live run, against a
public sandbox repository.
