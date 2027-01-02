// The fake forge's events (task-135): the payload a workflow's job reads, built from the store.
// `node events.mjs <event> <arguments as JSON>`, run by tests/support/fake-forge-events.ts in the
// fake's environment; it prints the payload. The keys are those a listener may read, not all of
// GitHub's.
import process from 'node:process';

import {
  accountOf, MERGE_DATE, pullLabels, restComment, restLabel, restPull, restRepository, restUser,
} from './rest.mjs';
import { comments, labels, refreshed, repository, tip } from './store.mjs';

const API = 'https://api.github.example';
const { owner, fullName } = repository();
const here = `${API}/repos/${fullName}`;

function found(value, what) {
  if (value === undefined) throw new Error(`the fake forge has no ${what}`);
  return value;
}

/** The repository's owner acts where the event does not say who. */
const envelope = (sender = accountOf(owner)) => ({
  repository: restRepository(fullName),
  sender: restUser(sender?.login ?? 'ghost', sender ?? accountOf('ghost')),
});

/** The issue of an `issue_comment` event: a pull request is one, with a key that says so. */
function issue(pull, count, plain) {
  const url = `${here}/issues/${pull.number}`;
  const author = pull.author === undefined ? accountOf(owner) : pull.author;
  const id = 1000 + pull.number;
  return {
    url, repository_url: here,
    html_url: pull.url, id, node_id: `${plain ? 'I' : 'PR'}_fake${id}`, number: pull.number,
    title: pull.title, user: author === null ? null : restUser(author.login, author),
    labels: pullLabels(pull, labels()).map((label) => restLabel(label, fullName)),
    state: pull.state === 'OPEN' ? 'open' : 'closed', locked: false, comments: count,
    created_at: MERGE_DATE, updated_at: MERGE_DATE,
    closed_at: pull.state === 'OPEN' ? null : pull.mergedAt ?? MERGE_DATE,
    author_association: 'MEMBER', body: pull.body,
    ...(plain ? {} : { draft: false, pull_request: {
      url: `${here}/pulls/${pull.number}`, html_url: pull.url, diff_url: `${pull.url}.diff`,
      patch_url: `${pull.url}.patch`, merged_at: pull.mergedAt } }),
  };
}

function issueComment({ id }) {
  const pull = found(refreshed().find((entry) =>
    comments(entry).some((comment) => comment.id === id)), `comment ${id}`);
  const comment = comments(pull).find((entry) => entry.id === id);
  return { action: 'created', issue: issue(pull, comments(pull).length, false),
    comment: restComment(comment, pull, fullName), ...envelope(comment.author) };
}

/** A comment on an issue that is no pull request: the store has none, so all of it is given. */
function plainIssueComment({ number, author, body }) {
  const plain = { number, title: 'An issue', body: '', state: 'OPEN', mergedAt: null,
    url: `https://github.example/${fullName}/issues/${number}` };
  const comment = { id: 2999999999, nodeId: 'IC_fake2999999999', author, body,
    createdAt: MERGE_DATE, lastEditedAt: null };
  return { action: 'created', issue: issue(plain, 1, true),
    comment: restComment(comment, plain, fullName), ...envelope(author) };
}

function reviewed(id) {
  const pull = found(refreshed().find((entry) =>
    (entry.reviews ?? []).some((review) => review.id === id)), `review ${id}`);
  return { pull, review: pull.reviews.find((entry) => entry.id === id) };
}

function review({ id }) {
  const { pull, review: given } = reviewed(id);
  return {
    action: 'submitted',
    review: {
      id: given.id, node_id: given.nodeId,
      user: given.author === null ? null : restUser(given.author.login, given.author),
      // Null for no text, as GitHub's schema of this event allows; GraphQL gives an empty text.
      body: given.body === '' ? null : given.body,
      commit_id: given.commit, submitted_at: given.submittedAt ?? given.createdAt,
      state: given.state.toLowerCase(), html_url: `${pull.url}#pullrequestreview-${given.id}`,
      pull_request_url: `${here}/pulls/${pull.number}`, author_association: 'MEMBER',
    },
    pull_request: restPull(pull, fullName, tip(pull.baseRefName) ?? '', labels()),
    ...envelope(given.author),
  };
}

/** A completed run of the workflow `name`, on the head `pull` has now. */
function workflowRun(pull, { name, event, title, headRepository, actor }) {
  const url = `${here}/actions/runs/1001`;
  const head = (repo) => (({ id, full_name }) => ({ id, full_name }))(restRepository(repo));
  return {
    action: 'completed',
    workflow_run: {
      id: 1001, name, node_id: 'WFR_fake1001', head_branch: pull.headRefName,
      head_sha: pull.headRefOid, path: `.github/workflows/${name}.yml`, display_title: title,
      run_number: 1, event, status: 'completed', conclusion: 'success', workflow_id: 1002, url,
      html_url: `https://github.example/${fullName}/actions/runs/1001`, pull_requests: [],
      created_at: MERGE_DATE, updated_at: MERGE_DATE, actor: envelope(actor).sender,
      run_attempt: 1, triggering_actor: envelope(actor).sender, repository: head(fullName),
      head_repository: headRepository === null ? null : head(headRepository),
    },
    ...envelope(actor),
  };
}

/** The review's first workflow: GitHub names the base repository as the head's, a fork's too. */
function reviewRun({ id }) {
  const { pull, review: given } = reviewed(id);
  return workflowRun(pull, { name: 'pull-request-conversation-review',
    event: 'pull_request_review', title: `review pr=${pull.number} id=${id}`,
    headRepository: fullName, actor: given.author });
}

function gateRun({ pull: number }) {
  const pull = found(refreshed().find((entry) => entry.number === number),
    `pull request ${number}`);
  return workflowRun(pull, { name: 'pull-request-gate', event: 'pull_request', title: pull.title,
    headRepository: pull.headRepository === undefined ? fullName : pull.headRepository,
    actor: pull.author });
}

const EVENTS = { issueComment, plainIssueComment, review, reviewRun, gateRun };
const [event, given] = process.argv.slice(2);
process.stdout.write(JSON.stringify(EVENTS[event](JSON.parse(given))));
