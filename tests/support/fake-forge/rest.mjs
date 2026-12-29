// The fake forge's REST objects (task-127, task-135): GitHub's pull object as the REST API returns
// it in a list (`GET /repos/{owner}/{repo}/commits/{commit_sha}/pulls`, the "pull request simple"
// schema), built from a pull request the fake stores; then, a pull request alone, a label, a
// comment and two commits compared. Their keys follow GitHub's REST documentation; the values the
// store does not hold (ids, the account, the repository's settings) are fictional and fixed, the
// dates the fake's one date. The contract tests compare these objects' shape with recorded ones;
// this module never reads the recordings.

const API = 'https://api.github.example';
const WEB = 'https://github.example';
/** The fake's one date: GitHub's timestamps, and the merge's (tests/support/fake-forge.ts). */
export const MERGE_DATE = '2026-01-15T10:00:00Z';

/** A fictional, stable numeric id from a string. */
function idOf(text) {
  let hash = 7;
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) % 100000000;
  return hash;
}

/** A node id, as GitHub's GraphQL global ids: opaque strings. */
function nodeId(prefix, id) {
  return `${prefix}_fake${id}`;
}

/** The pull request's node id, the one GraphQL names it by. */
export function pullNodeId(pull, fullName) {
  return nodeId('PR', idOf(`${fullName}#${pull.number}`));
}

/** The repository's node id. */
export function repositoryNodeId(fullName) {
  return nodeId('R', idOf(fullName));
}

/** The account a login stands for when the store names none: the repository's owner. */
export function accountOf(login) {
  return { login, id: idOf(login), type: 'User' };
}

/** An account's node id. */
export function accountNodeId(account) {
  return nodeId(account.type === 'Bot' ? 'BOT' : 'U', account.id);
}

/**
 * GitHub's simple user object: an account by its login, or one the store holds. REST and the events
 * write a bot's login with `[bot]` after it, GraphQL without: the store holds GraphQL's.
 */
export function restUser(name, account = accountOf(name)) {
  const { id } = account;
  const bot = account.type === 'Bot';
  const login = bot ? `${name}[bot]` : name;
  const url = `${API}/users/${encodeURIComponent(login)}`;
  return {
    login,
    id,
    node_id: accountNodeId(account),
    avatar_url: `https://avatars.github.example/${bot ? 'in' : 'u'}/${id}?v=4`,
    gravatar_id: '',
    url,
    html_url: bot ? `${WEB}/apps/${name}` : `${WEB}/${name}`,
    followers_url: `${url}/followers`,
    following_url: `${url}/following{/other_user}`,
    gists_url: `${url}/gists{/gist_id}`,
    starred_url: `${url}/starred{/owner}{/repo}`,
    subscriptions_url: `${url}/subscriptions`,
    organizations_url: `${url}/orgs`,
    repos_url: `${url}/repos`,
    events_url: `${url}/events{/privacy}`,
    received_events_url: `${url}/received_events`,
    type: account.type,
    user_view_type: 'public',
    site_admin: false,
  };
}

/** GitHub's repository object, for `head.repo` and `base.repo`: `owner/repo` on the fake. */
export function restRepository(fullName) {
  const [owner = '', name = ''] = fullName.split('/');
  const id = idOf(fullName);
  const url = `${API}/repos/${fullName}`;
  return {
    id,
    node_id: nodeId('R', id),
    name,
    full_name: fullName,
    private: false,
    owner: restUser(owner),
    html_url: `${WEB}/${fullName}`,
    description: 'A repository on the fake forge.',
    fork: false,
    url,
    forks_url: `${url}/forks`,
    keys_url: `${url}/keys{/key_id}`,
    collaborators_url: `${url}/collaborators{/collaborator}`,
    teams_url: `${url}/teams`,
    hooks_url: `${url}/hooks`,
    issue_events_url: `${url}/issues/events{/number}`,
    events_url: `${url}/events`,
    assignees_url: `${url}/assignees{/user}`,
    branches_url: `${url}/branches{/branch}`,
    tags_url: `${url}/tags`,
    blobs_url: `${url}/git/blobs{/sha}`,
    git_tags_url: `${url}/git/tags{/sha}`,
    git_refs_url: `${url}/git/refs{/sha}`,
    trees_url: `${url}/git/trees{/sha}`,
    statuses_url: `${url}/statuses/{sha}`,
    languages_url: `${url}/languages`,
    stargazers_url: `${url}/stargazers`,
    contributors_url: `${url}/contributors`,
    subscribers_url: `${url}/subscribers`,
    subscription_url: `${url}/subscription`,
    commits_url: `${url}/commits{/sha}`,
    git_commits_url: `${url}/git/commits{/sha}`,
    comments_url: `${url}/comments{/number}`,
    issue_comment_url: `${url}/issues/comments{/number}`,
    contents_url: `${url}/contents/{+path}`,
    compare_url: `${url}/compare/{base}...{head}`,
    merges_url: `${url}/merges`,
    archive_url: `${url}/{archive_format}{/ref}`,
    downloads_url: `${url}/downloads`,
    issues_url: `${url}/issues{/number}`,
    pulls_url: `${url}/pulls{/number}`,
    milestones_url: `${url}/milestones{/number}`,
    notifications_url: `${url}/notifications{?since,all,participating}`,
    labels_url: `${url}/labels{/name}`,
    releases_url: `${url}/releases{/id}`,
    deployments_url: `${url}/deployments`,
    created_at: MERGE_DATE,
    updated_at: MERGE_DATE,
    pushed_at: MERGE_DATE,
    git_url: `git://github.example/${fullName}.git`,
    ssh_url: `git@github.example:${fullName}.git`,
    clone_url: `${WEB}/${fullName}.git`,
    svn_url: `${WEB}/${fullName}`,
    homepage: `https://${name}.example`,
    size: 0,
    stargazers_count: 0,
    watchers_count: 0,
    language: 'JavaScript',
    has_issues: true,
    has_projects: false,
    has_downloads: true,
    has_wiki: false,
    has_pages: false,
    has_discussions: false,
    forks_count: 0,
    mirror_url: null,
    archived: false,
    disabled: false,
    open_issues_count: 0,
    license: {
      key: 'mit',
      name: 'MIT License',
      spdx_id: 'MIT',
      url: `${API}/licenses/mit`,
      node_id: 'MDc6TGljZW5zZTEz',
    },
    allow_forking: true,
    is_template: false,
    web_commit_signoff_required: false,
    has_pull_requests: true,
    pull_request_creation_policy: 'all',
    topics: [],
    visibility: 'public',
    forks: 0,
    open_issues: 0,
    watchers: 0,
    default_branch: 'main',
  };
}

/**
 * A branch end of a pull request (`head` or `base`): its label, ref, tip and repository, the last
 * null for a fork since deleted.
 */
function restBranch(fullName, ref, sha) {
  if (fullName === null) {
    return { label: `unknown:${ref}`, ref, sha, user: null, repo: null };
  }
  const [owner = ''] = fullName.split('/');
  return {
    label: `${owner}:${ref}`,
    ref,
    sha,
    user: restUser(owner),
    repo: restRepository(fullName),
  };
}

/**
 * GitHub's pull object for the stored pull request `pull` of the repository `fullName`
 * (`owner/repo`); `baseSha` is the base branch's tip and `labels` the repository's labels. The
 * account that opened it is the stored one, or the repository's owner; no reviewer, assignee or
 * milestone, as the fake stores none.
 */
export function restPull(pull, fullName, baseSha, labels = []) {
  const [owner = ''] = fullName.split('/');
  const repoUrl = `${API}/repos/${fullName}`;
  const url = `${repoUrl}/pulls/${pull.number}`;
  const issueUrl = `${repoUrl}/issues/${pull.number}`;
  const id = idOf(`${fullName}#${pull.number}`);
  const closed = pull.state === 'OPEN' ? null : (pull.mergedAt ?? MERGE_DATE);
  const commitsUrl = `${url}/commits`;
  const reviewCommentsUrl = `${url}/comments`;
  const reviewCommentUrl = `${repoUrl}/pulls/comments{/number}`;
  const commentsUrl = `${issueUrl}/comments`;
  const statusesUrl = `${repoUrl}/statuses/${pull.headRefOid}`;
  return {
    url,
    id,
    node_id: nodeId('PR', id),
    html_url: pull.url,
    diff_url: `${pull.url}.diff`,
    patch_url: `${pull.url}.patch`,
    issue_url: issueUrl,
    number: pull.number,
    state: pull.state === 'OPEN' ? 'open' : 'closed',
    locked: false,
    title: pull.title,
    user: pull.author === undefined ? restUser(owner) : userOrNull(pull.author),
    body: pull.body,
    created_at: MERGE_DATE,
    updated_at: MERGE_DATE,
    closed_at: closed,
    merged_at: pull.mergedAt,
    // GitHub gives an open pull request's test merge here; the fake has none, so null.
    merge_commit_sha: pull.mergeCommit,
    assignee: null,
    assignees: [],
    requested_reviewers: [],
    requested_teams: [],
    labels: pullLabels(pull, labels).map((label) => restLabel(label, fullName)),
    milestone: null,
    draft: false,
    commits_url: commitsUrl,
    review_comments_url: reviewCommentsUrl,
    review_comment_url: reviewCommentUrl,
    comments_url: commentsUrl,
    statuses_url: statusesUrl,
    head: restBranch(pull.headRepository === undefined ? fullName : pull.headRepository,
      pull.headRefName, pull.headRefOid),
    base: restBranch(fullName, pull.baseRefName, baseSha),
    _links: {
      self: { href: url },
      html: { href: pull.url },
      issue: { href: issueUrl },
      comments: { href: commentsUrl },
      review_comments: { href: reviewCommentsUrl },
      review_comment: { href: reviewCommentUrl },
      commits: { href: commitsUrl },
      statuses: { href: statusesUrl },
    },
    author_association: 'OWNER',
    auto_merge: null,
    active_lock_reason: null,
  };
}

/** An account as REST gives it; null for a deleted one. */
function userOrNull(account) {
  return account === null ? null : restUser(account.login, account);
}

/** The repository's labels a pull request has, in the order they were added. */
export function pullLabels(pull, labels) {
  return (pull.labels ?? []).map((name) =>
    labels.find((label) => label.name.toLowerCase() === name.toLowerCase()))
    .filter((label) => label !== undefined);
}

/** A pull request alone (`GET /repos/{owner}/{repo}/pulls/{n}`): `stat` its changes' counts. */
export function restPullAlone(pull, fullName, baseSha, labels, comments, stat) {
  const [owner = ''] = fullName.split('/');
  const merged = pull.state === 'MERGED';
  const open = pull.state === 'OPEN';
  return {
    ...restPull(pull, fullName, baseSha, labels),
    merged,
    mergeable: open ? true : null,
    rebaseable: open ? true : null,
    mergeable_state: open ? 'clean' : 'unknown',
    merged_by: merged ? restUser(owner) : null,
    comments,
    review_comments: (pull.threads ?? []).flatMap((thread) => thread.comments)
      .filter((comment) => !comment.deleted).length,
    maintainer_can_modify: false,
    commits: pull.commits.length,
    ...stat,
  };
}

/** GitHub's label object. */
export function restLabel(label, fullName) {
  return {
    id: label.id,
    node_id: nodeId('LA', label.id),
    url: `${API}/repos/${fullName}/labels/${encodeURIComponent(label.name)}`,
    name: label.name,
    color: label.color,
    default: false,
    description: label.description,
    archived_at: null,
    archived_by: null,
  };
}

/** GitHub's comment object, of a pull request's conversation. */
export function restComment(comment, pull, fullName) {
  const url = `${API}/repos/${fullName}/issues/comments/${comment.id}`;
  return {
    url,
    html_url: `${pull.url}#issuecomment-${comment.id}`,
    issue_url: `${API}/repos/${fullName}/issues/${pull.number}`,
    id: comment.id,
    node_id: comment.nodeId,
    user: userOrNull(comment.author),
    created_at: comment.createdAt,
    updated_at: comment.lastEditedAt ?? comment.createdAt,
    author_association: 'MEMBER',
    body: comment.body,
    reactions: {
      url: `${url}/reactions`,
      total_count: 0, '+1': 0, '-1': 0, laugh: 0, hooray: 0, confused: 0, heart: 0, rocket: 0,
      eyes: 0,
    },
    performed_via_github_app: null,
    minimized: null,
    pin: null,
  };
}

/** GitHub's commit object, from what git says of it. */
function restCommit(commit, fullName) {
  const url = `${API}/repos/${fullName}/commits/${commit.sha}`;
  const git = `${API}/repos/${fullName}/git`;
  return {
    sha: commit.sha,
    node_id: nodeId('C', commit.sha),
    commit: {
      author: commit.author,
      committer: commit.committer,
      message: commit.message,
      tree: { sha: commit.tree, url: `${git}/trees/${commit.tree}` },
      url: `${git}/commits/${commit.sha}`,
      comment_count: 0,
      verification: {
        verified: false, reason: 'unsigned', signature: null, payload: null, verified_at: null,
      },
    },
    url,
    html_url: `${WEB}/${fullName}/commit/${commit.sha}`,
    comments_url: `${url}/comments`,
    author: restUser('example-author'),
    committer: restUser('example-committer'),
    parents: commit.parents.map((sha) => ({
      sha,
      url: `${API}/repos/${fullName}/commits/${sha}`,
      html_url: `${WEB}/${fullName}/commit/${sha}`,
    })),
  };
}

/**
 * Two commits compared (`GET /repos/{owner}/{repo}/compare/{base}...{head}`), `names` the two as
 * the call names them, `from`, `to` and `mergeBase` the commits, `commits` those `to` brings.
 */
export function restComparison({ names, from, to, mergeBase, commits, behind, files }, fullName) {
  const [owner = ''] = fullName.split('/');
  const web = `${WEB}/${fullName}/compare`;
  const ahead = commits.length;
  const status = ahead > 0 ? (behind > 0 ? 'diverged' : 'ahead')
    : (behind > 0 ? 'behind' : 'identical');
  return {
    url: `${API}/repos/${fullName}/compare/${names}`,
    html_url: `${web}/${names}`,
    permalink_url: `${web}/${owner}:${from.sha.slice(0, 7)}...${owner}:${to.sha.slice(0, 7)}`,
    diff_url: `${web}/${names}.diff`,
    patch_url: `${web}/${names}.patch`,
    base_commit: restCommit(from, fullName),
    merge_base_commit: restCommit(mergeBase, fullName),
    status,
    ahead_by: ahead,
    behind_by: behind,
    total_commits: ahead,
    // GitHub's first page: 250 commits, whatever their number.
    commits: commits.slice(0, 250).map((commit) => restCommit(commit, fullName)),
    files: files.map((file) => ({
      sha: file.sha,
      filename: file.path,
      status: file.status,
      additions: file.additions,
      deletions: file.deletions,
      changes: file.additions + file.deletions,
      blob_url: `${WEB}/${fullName}/blob/${to.sha}/${file.path}`,
      raw_url: `${WEB}/${fullName}/raw/${to.sha}/${file.path}`,
      contents_url: `${API}/repos/${fullName}/contents/${file.path}?ref=${to.sha}`,
      patch: file.patch,
    })),
  };
}
