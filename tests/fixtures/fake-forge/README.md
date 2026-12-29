# The fake forge's recorded outputs

The contract tests `tests/fake-forge.test.ts` and, for `conversation/`,
`tests/fake-forge-conversation.test.ts` check the fake forge (`tests/support/fake-forge/`) against
these files (task-127, plan-108 ruling 6, option (c); task-130, the first release's live run).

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

## Recorded at the live run

Recorded with `gh` 2.45.0 on 2026-12-17 at `governance/pull-request-merge`'s first release
(task-130, plan-110), against a public sandbox repository of the project's own, the commands run
as the pack's bindings and its gate's script run them, outside a terminal, each output and exit
code kept:

| File | Command |
|---|---|
| `recorded/live-outputs.json` | the standard output, standard error and exit code of `gh pr create --base <b> --head <h> --title <t> --body-file <f>`, `gh pr merge <n> --merge`, the same on a merged pull request, `gh pr merge <n> --squash` on a repository that disallows squash merges, and `gh api repos/<owner>/<repo>/commits/<sha>/pulls --jq '.[].number'` on a commit a pull request brought and on a commit pushed directly |
| `recorded/live-commit-pulls.json` | `gh api repos/<owner>/<repo>/commits/<sha>/pulls` of a commit a merged pull request brought |
| `recorded/live-commit-pulls-direct.json` | the same call on a commit pushed directly, no pull request holding it |

Every identity was replaced as in the section above: the sandbox's owner and name
(`example-owner`, `example-repo`), logins, ids, node ids, URLs (on `.example`), SHAs, dates,
titles, bodies, branch names and counts, and, as in the earlier recording, the repository's
`language` and `pull_request_creation_policy`; the pull request's number is 7 throughout. The
JSON files are re-indented, two spaces, their keys in GitHub's order. The sandbox is named in no
file.

## The conversation's reads

Recorded with `gh` 2.45.0 on 2026-12-28 from an existing public repository, read only, with no write
on GitHub (task-135, plan-125 point 4), under `conversation/`:

| File | Command |
|---|---|
| `graphql-pull-reviewed.json` | `gh api graphql` with the query `graphql-pull.graphql`, on a merged pull request: a comment edited and one never edited, a review of each state but `PENDING`, a thread resolved and outdated |
| `graphql-pull-fork.json` | the same query on a merged pull request of a fork, with an open thread |
| `graphql-nodes.json` | `gh api graphql` with the query `graphql-nodes.graphql`: a comment and a review, each by its node id |
| `graphql-last-page.json` | a query of the last two comments of a pull request that has more |
| `rest-pull-merged.json`, `rest-pull-fork-open.json` | `gh api repos/<owner>/<repo>/pulls/<n>`, of a merged pull request and of a fork's open one |
| `fork-commit-pulls.json` | `gh api repos/<owner>/<repo>/commits/<sha>/pulls` of the head of that open pull request: none |
| `compare-ahead.json`, `compare-behind.json`, `compare-identical.json` | `gh api repos/<owner>/<repo>/compare/<sha>...<sha>` |
| `compare-diverged-fork.json` | the same call, from `main` to the head of the fork's open pull request |
| `comment.json` | `gh api repos/<owner>/<repo>/issues/comments/<id>` |
| `comment-bot.json` | the same call on a bot's comment, its login with `[bot]` where GraphQL's has none; `performed_via_github_app`, the app's own object, is set to null |
| `graphql-count.json` | a query of a pull request's `comments { totalCount }`, with no `first` or `last` |
| `labels.json`, `label.json`, `pull-labels.json` | `gh api repos/<owner>/<repo>/labels?per_page=2`, `…/labels/<name>`, `…/issues/<n>/labels` |
| `read-refusals.json` | the standard output, standard error and exit code of refused reads: an unknown pull request, node, repository, commit and label, a field a type does not have, a list with no `first` or `last` (one inside another list too), with both, below zero and asked for more than 100, a cursor not valid, an argument a field does not take, one missing, given twice or of another type, an object with no selection and a scalar with one, a variable not given, not declared, not used, of another type or that may be null, a fragment not used, not defined, in a loop, of no type or of a type that does not fit, one key for two fields or two arguments, a text not well formed, a query cut short, a token refused by `gh api` and by `gh pr view`, and no token at all, outside a workflow and in one |

Every identity was replaced as in the first section: the same strings, and also file names, patches,
signatures, colours and cursors. Each count that is not 0 is 1, save those of the comparisons and
`totalCount`; a line number is 12; the numbers of the pull requests are 7, 8 and 9. The values of
`__typename`, `status`, `mergeable_state`, `reason`, `default_branch` and of GitHub's error types
and codes are kept, and the refusals' messages save the names, ids and hosts in them. The files are
re-indented, two spaces, their keys in GitHub's order; `read-refusals.json` holds each stream as
`gh` printed it. The repository recorded is named in no file.

### Written by hand

Under `conversation/by-hand/`, from GitHub's documentation, no write made on GitHub, to be replaced
by what the first release of `governance/pull-request-conversation` records:

| File | From |
|---|---|
| `writes.json` | the answer to a comment created and updated (`comment.json`'s object), a label created, added to a pull request and removed from it: the REST pages "Issue comments" and "Labels" |
| `write-refusals.json` | the refusals of those writes, and a server error, as `gh` prints them: the same pages; `comment too long` from public reports of that error. To be confirmed at the live run: `comment empty`, `label name too long` and `label description too long` (the limits, 50 and 100, are known; the messages are not recorded), and what GitHub counts for the limit of 65536 |
| `event-issue-comment.json`, `event-issue-comment-plain.json` | the `issue_comment` event, `created`, on a pull request and on a plain issue: the page "Webhook events and payloads" |
| `event-review.json` | the `pull_request_review` event, `submitted`: the same page |
| `event-review-run.json`, `event-gate-run.json` | the `workflow_run` event, `completed`, of the review's first workflow and of the merge gate's: the same page |

An event's file holds the keys the listener may read, not all of GitHub's. The fake gives a review
with no text a null `body` in its event, as that page allows, where GraphQL and the REST list of
reviews give an empty text (the second read on 2026-12-28): to be confirmed at the live run. A run's
`pull_requests` is always empty here; GitHub fills it for a pull request of the same repository.
