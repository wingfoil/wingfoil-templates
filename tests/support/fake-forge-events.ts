import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { FakeAccount, FakeForge } from './fake-forge';
import { REPO_ROOT } from './paths';

// The events of the fake forge (task-135): the file a workflow gives its job, built from the store
// by tests/support/fake-forge/events.mjs. A test may change any field before it writes the file: a
// forged run name, or a comment edited after its event.

/** An event's payload, as GitHub's JSON. */
export type EventPayload = Record<string, unknown>;

const EVENTS = join(REPO_ROOT, 'tests', 'support', 'fake-forge', 'events.mjs');

function build(forge: FakeForge, event: string, given: object): EventPayload {
  const output = execFileSync(process.execPath, [EVENTS, event, JSON.stringify(given)],
    { env: forge.env(), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return JSON.parse(output) as EventPayload;
}

/** `issue_comment`, `created`, of a comment on a pull request. */
export function issueCommentEvent(forge: FakeForge, commentId: number): EventPayload {
  return build(forge, 'issueComment', { id: commentId });
}

/** `issue_comment`, `created`, of a comment on an issue that is no pull request. */
export function plainIssueCommentEvent(forge: FakeForge,
  comment: { number: number; author: FakeAccount | null; body: string }): EventPayload {
  return build(forge, 'plainIssueComment', comment);
}

/** `pull_request_review`, `submitted`. */
export function reviewEvent(forge: FakeForge, reviewId: number): EventPayload {
  return build(forge, 'review', { id: reviewId });
}

/** `workflow_run`, `completed`, of the first workflow a review starts. */
export function reviewRunEvent(forge: FakeForge, reviewId: number): EventPayload {
  return build(forge, 'reviewRun', { id: reviewId });
}

/** `workflow_run`, `completed`, of the merge gate on a pull request. */
export function gateRunEvent(forge: FakeForge, pull: number): EventPayload {
  return build(forge, 'gateRun', { pull });
}

/**
 * Write `payload` in `dir` as the file of the event `name`; the variables GitHub gives the job.
 * `attempt` is the job's own, not the one of the run the event names.
 */
export function writeEvent(dir: string, name: string, payload: EventPayload, attempt = 1):
NodeJS.ProcessEnv {
  mkdirSync(dir, { recursive: true });
  const path = join(dir, 'event.json');
  writeFileSync(path, `${JSON.stringify(payload, null, 2)}\n`);
  const { repository } = payload as { repository?: { full_name?: string } };
  return { GITHUB_EVENT_NAME: name, GITHUB_EVENT_PATH: path,
    GITHUB_REPOSITORY: repository?.full_name ?? '', GITHUB_RUN_ATTEMPT: String(attempt) };
}
