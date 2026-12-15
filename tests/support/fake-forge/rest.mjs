// The fake forge's REST objects (task-127): GitHub's pull object as the REST API returns it in a
// list (`GET /repos/{owner}/{repo}/commits/{commit_sha}/pulls`, the "pull request simple"
// schema), built from a pull request the fake stores. Its keys follow GitHub's REST documentation;
// the values the store does not hold (ids, the account, the repository's settings) are fictional
// and fixed, the dates the fake's one date. The contract test compares these objects' shape with a
// recorded one; this module never reads the recording.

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

/** GitHub's simple user object (an account: the repository's owner). */
export function restUser(login) {
  const id = idOf(login);
  const url = `${API}/users/${login}`;
  return {
    login,
    id,
    node_id: nodeId('U', id),
    avatar_url: `https://avatars.github.example/u/${id}?v=4`,
    gravatar_id: '',
    url,
    html_url: `${WEB}/${login}`,
    followers_url: `${url}/followers`,
    following_url: `${url}/following{/other_user}`,
    gists_url: `${url}/gists{/gist_id}`,
    starred_url: `${url}/starred{/owner}{/repo}`,
    subscriptions_url: `${url}/subscriptions`,
    organizations_url: `${url}/orgs`,
    repos_url: `${url}/repos`,
    events_url: `${url}/events{/privacy}`,
    received_events_url: `${url}/received_events`,
    type: 'User',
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

/** A branch end of a pull request (`head` or `base`): its label, ref, tip and repository. */
function restBranch(fullName, ref, sha) {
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
 * (`owner/repo`); `baseSha` is the base branch's tip. The account that opened it is the
 * repository's owner; no label, reviewer, assignee or milestone, as the fake stores none.
 */
export function restPull(pull, fullName, baseSha) {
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
    user: restUser(owner),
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
    labels: [],
    milestone: null,
    draft: false,
    commits_url: commitsUrl,
    review_comments_url: reviewCommentsUrl,
    review_comment_url: reviewCommentUrl,
    comments_url: commentsUrl,
    statuses_url: statusesUrl,
    head: restBranch(fullName, pull.headRefName, pull.headRefOid),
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
