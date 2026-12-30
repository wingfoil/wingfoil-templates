// The fake forge's `gh api` (task-135): the REST calls and the GraphQL queries the script of
// governance/pull-request-conversation makes, over the store. Its arguments are `gh`'s: a path, a
// method, fields and an input; no `--paginate` and no `--jq`, so a caller asks for each page and
// reads the JSON itself. A refused call prints GitHub's JSON on stdout and its message on stderr.
import { Buffer } from 'node:buffer';
import { readFileSync } from 'node:fs';
import process from 'node:process';
import { URLSearchParams } from 'node:url';

import { answerQuery } from './graphql.mjs';
import {
  MERGE_DATE, pullLabels, restComment, restComparison, restLabel, restPullAlone,
} from './rest.mjs';
import {
  asked, comments, commitOf, failWhenAsked, git, gitRun, labels, nextCommentId, refreshed, Refusal,
  repository, sameLabel, stage, stageLabels, tip, unsupported, writer,
} from './store.mjs';

const DOCS = 'https://docs.github.example/rest';
const METHODS = ['GET', 'POST', 'PATCH', 'DELETE'];
/** GitHub's limit for a comment, in characters. */
const LONGEST = 65536;
/** An edit's date: five minutes after the fake's one date, as the helper's (fake-forge.ts). */
const EDIT_DATE = '2026-01-15T10:05:00Z';

/** A refusal of the REST API: GitHub's object on stdout, `gh`'s line on stderr. */
function restRefusal(status, message, page, errors) {
  return new Refusal(`gh: ${message} (HTTP ${status})`, { stdout: JSON.stringify({
    message, ...(errors === undefined ? {} : { errors }), documentation_url: `${DOCS}/${page}`,
    status: String(status) }) });
}

function invalid(page, resource, code, field, message) {
  return restRefusal(422, 'Validation Failed', page,
    [{ resource, code, field, ...(message === undefined ? {} : { message }) }]);
}

// --- the arguments

/** What stdin holds, for an argument that asks for it. */
let stdin = '';

/** Read stdin when an argument asks: readFileSync fails on a pipe that is still being written. */
export async function readInputs(args) {
  if (!args.some((arg) => arg === '-' || arg.endsWith('=@-'))) return;
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  stdin = Buffer.concat(chunks).toString('utf8');
}

const fileOrStdin = (path) => path === '-' ? stdin : readFileSync(path, 'utf8');

/** A `--field` value as `gh` converts it: a literal, an integer, a file's content, or text. */
function typed(value) {
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (value === 'null') return null;
  if (/^-?\d+$/.test(value)) return Number(value);
  if (value.startsWith('@')) return fileOrStdin(value.slice(1));
  return value;
}

/** Set `key=value` in `fields`, `key[]=value` adding to a list. */
function setField(fields, text, convert) {
  const at = text.indexOf('=');
  if (at < 1) throw unsupported();
  const key = text.slice(0, at);
  const value = convert(text.slice(at + 1));
  if (key.endsWith('[]')) {
    const name = key.slice(0, -2);
    fields[name] = [...(fields[name] ?? []), value];
  } else {
    fields[key] = value;
  }
}

/** `gh api`'s arguments: its path, method, and what it sends. */
function parse(args) {
  const paths = [];
  const fields = {};
  let method;
  let input;
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (!arg.startsWith('-')) {
      paths.push(arg);
      continue;
    }
    index += 1;
    const value = args[index];
    if (value === undefined) throw unsupported();
    if (arg === '--method' || arg === '-X') method = value.toUpperCase();
    else if (arg === '--raw-field' || arg === '-f') setField(fields, value, (text) => text);
    else if (arg === '--field' || arg === '-F') setField(fields, value, typed);
    else if (arg === '--input') input = value;
    else throw unsupported();
  }
  const named = Object.keys(fields).length > 0;
  if (paths.length !== 1 || (input !== undefined && named)) throw unsupported();
  method ??= named || input !== undefined ? 'POST' : 'GET';
  if (!METHODS.includes(method)) throw unsupported();
  return { path: paths[0], method, fields,
    sent: input === undefined ? fields : readInput(input) };
}

function readInput(input) {
  const text = fileOrStdin(input);
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    throw restRefusal(400, 'Problems parsing JSON', '');
  }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) throw unsupported();
  return value;
}

// --- what the calls read

function pullNumbered(pulls, text, page) {
  const pull = pulls.find((entry) => String(entry.number) === text);
  if (pull === undefined) throw restRefusal(404, 'Not Found', page);
  return pull;
}

/** One page of a list: 30 entries, up to 100 with `per_page`. */
export function paged(list, query) {
  const count = (name, otherwise) => {
    const value = Number(query.get(name) ?? otherwise);
    return Number.isInteger(value) && value > 0 ? value : otherwise;
  };
  const size = Math.min(count('per_page', 30), 100);
  const page = count('page', 1);
  return list.slice((page - 1) * size, page * size);
}

/** Refuse a query's name the fake does not serve: a page's alone, where the call has `pages`. */
export function checkPages(query, path, pages = true) {
  for (const key of query.keys()) {
    if (!pages || !['per_page', 'page'].includes(key)) {
      throw new Refusal(`fake forge: unsupported: the query's ${key}, in gh api ${path}`);
    }
  }
}

/** The changes from `from` to `to`, file by file; a renamed file is one removed and one added. */
function changes(from, to, patches) {
  const status = { A: 'added', M: 'modified', D: 'removed', T: 'changed' };
  const raw = git(['diff', '--no-renames', '--raw', '--no-abbrev', '-z', from, to]).split('\0');
  const counts = git(['diff', '--no-renames', '--numstat', '-z', from, to]).split('\0');
  const files = [];
  for (let index = 0; index + 1 < raw.length; index += 2) {
    const [, , before, after, letter] = raw[index].split(' ');
    const path = raw[index + 1];
    const [added, deleted] = counts[index / 2].split('\t');
    const text = patches ? git(['diff', '--no-renames', from, to, '--', `:(literal)${path}`]) : '';
    // No patch for a binary file, nor for an empty one.
    const hunks = text.search(/^@@ /m);
    files.push({ path, sha: letter === 'D' ? before : after, status: status[letter],
      additions: Number(added) || 0, deletions: Number(deleted) || 0,
      patch: hunks < 0 ? undefined : text.slice(hunks) });
  }
  return files;
}

/** What REST says of a commit: its people, message, tree and parents. */
function readCommit(sha) {
  const [tree, parents, an, ae, at, cn, ce, ct, ...message] = git(['log', '-1',
    '--no-show-signature', '--format=%T%n%P%n%an%n%ae%n%at%n%cn%n%ce%n%ct%n%B', sha]).split('\n');
  const date = (seconds) => new Date(Number(seconds) * 1000).toISOString().replace('.000Z', 'Z');
  return { sha, tree, parents: parents.split(' ').filter(Boolean),
    author: { name: an, email: ae, date: date(at) },
    committer: { name: cn, email: ce, date: date(ct) }, message: message.join('\n').trimEnd() };
}

// --- the calls

function readPull(pulls, number, fullName) {
  const pull = pullNumbered(pulls, number, 'pulls/pulls#get-a-pull-request');
  const base = tip(pull.baseRefName) ?? '';
  const first = pull.commits[0];
  const from = first === undefined ? pull.headRefOid : `${first}^`;
  const files = gitRun(['rev-parse', '--verify', '--quiet', `${from}^{commit}`]).status === 0
    ? changes(from, pull.headRefOid, false) : [];
  const sum = (key) => files.reduce((total, file) => total + file[key], 0);
  return restPullAlone(pull, fullName, base, labels(), comments(pull).length,
    { additions: sum('additions'), deletions: sum('deletions'), changed_files: files.length });
}

function compare(names, fullName) {
  const page = 'commits/commits#compare-two-commits';
  const [one, two, ...rest] = names.split('...');
  const commit = (name) => name === undefined || name === '' ? null : tip(name) ?? commitOf(name);
  const from = commit(one);
  const to = commit(two);
  if (rest.length > 0 || from === null || to === null) throw restRefusal(404, 'Not Found', page);
  const merge = gitRun(['merge-base', from, to]);
  if (merge.status !== 0) {
    throw restRefusal(404, `No common ancestor between ${one} and ${two}.`, page);
  }
  const mergeBase = merge.stdout.trim();
  const list = (a, b) => git(['rev-list', '--reverse', '--topo-order', `${a}..${b}`])
    .split('\n').filter(Boolean);
  return restComparison({ names, from: readCommit(from), to: readCommit(to),
    mergeBase: readCommit(mergeBase), commits: list(from, to).map(readCommit),
    behind: list(to, from).length, files: changes(mergeBase, to, true) }, fullName);
}

function newLabel(all, name, color, description) {
  const limits = [['name', name, 50], ['description', description ?? '', 100]];
  for (const [field, value, most] of limits) {
    if ([...value].length > most) {
      throw invalid('issues/labels#create-a-label', 'Label', 'custom', field,
        `${field} is too long (maximum is ${most} characters)`);
    }
  }
  const id = all.reduce((last, label) => Math.max(last, label.id), 1000) + 1;
  return { id, name, color, description };
}

function createLabel(sent, fullName) {
  const page = 'issues/labels#create-a-label';
  const { name, color = 'ededed', description = null } = sent;
  if (typeof name !== 'string' || name === '') {
    throw invalid(page, 'Label', 'missing_field', 'name');
  }
  if (typeof color !== 'string' || !/^[0-9a-fA-F]{6}$/.test(color)) {
    throw invalid(page, 'Label', 'invalid', 'color');
  }
  const all = labels();
  if (all.some((label) => sameLabel(label.name, name))) {
    throw invalid(page, 'Label', 'already_exists', 'name');
  }
  const label = newLabel(all, name, color, description);
  stageLabels([...all, label]);
  return restLabel(label, fullName);
}

function addLabels(pull, sent, fullName) {
  const names = sent.labels;
  if (!Array.isArray(names) || names.some((name) => typeof name !== 'string' || name === '')) {
    throw invalid('issues/labels#add-labels-to-an-issue', 'Label', 'invalid', 'name');
  }
  let all = labels();
  const has = [...(pull.labels ?? [])];
  for (const name of names) {
    let label = all.find((entry) => sameLabel(entry.name, name));
    if (label === undefined) {
      label = newLabel(all, name, 'ededed', null);
      all = [...all, label];
      stageLabels(all);
    }
    if (!has.some((entry) => sameLabel(entry, name))) has.push(label.name);
  }
  const next = { ...pull, labels: has };
  stage(next);
  return pullLabels(next, all).map((label) => restLabel(label, fullName));
}

function removeLabel(pull, name, fullName) {
  const has = pull.labels ?? [];
  if (!has.some((entry) => sameLabel(entry, name))) {
    throw restRefusal(404, 'Label does not exist', 'issues/labels#remove-a-label-from-an-issue');
  }
  const next = { ...pull, labels: has.filter((entry) => !sameLabel(entry, name)) };
  stage(next);
  return pullLabels(next, labels()).map((label) => restLabel(label, fullName));
}

/** A comment's text as the forge takes it. */
function commentBody(sent, page) {
  const { body } = sent;
  if (typeof body !== 'string' || body.trim() === '') {
    throw invalid(page, 'IssueComment', 'missing_field', 'body');
  }
  if ([...body].length > LONGEST) {
    throw invalid(page, 'IssueComment', 'unprocessable', 'data',
      `Body is too long (maximum is ${LONGEST} characters)`);
  }
  return body;
}

function createComment(pulls, number, sent, account, fullName) {
  const page = 'issues/comments#create-an-issue-comment';
  const pull = pullNumbered(pulls, number, page);
  const id = nextCommentId();
  const comment = { id, nodeId: `IC_fake${id}`, author: account, body: commentBody(sent, page),
    createdAt: MERGE_DATE, lastEditedAt: null, editor: null, deleted: false };
  stage({ ...pull, comments: [...(pull.comments ?? []), comment] });
  return restComment(comment, pull, fullName);
}

function updateComment(pulls, id, sent, account, fullName) {
  const page = 'issues/comments#update-an-issue-comment';
  const pull = pulls.find((entry) => comments(entry).some((comment) => String(comment.id) === id));
  if (pull === undefined) throw restRefusal(404, 'Not Found', page);
  const body = commentBody(sent, page);
  const next = { ...pull, comments: pull.comments.map((comment) => String(comment.id) === id
    ? { ...comment, body, lastEditedAt: EDIT_DATE, editor: account } : comment) };
  stage(next);
  return restComment(next.comments.find((comment) => String(comment.id) === id), next, fullName);
}

// --- the dispatch

/**
 * Each call: its method, its path under the repository, its operation, what it does, and whether it
 * answers in pages.
 */
const CALLS = [
  ['GET', /^pulls\/([^/]+)$/, 'pull.read',
    ({ match, fullName }) => readPull(refreshed(), match[1], fullName)],
  ['GET', /^compare\/(.+)$/, 'compare', ({ match, fullName }) => compare(match[1], fullName)],
  ['GET', /^labels$/, 'labels.read', ({ query, fullName }) =>
    paged(labels(), query).map((label) => restLabel(label, fullName)), true],
  ['GET', /^labels\/([^/]+)$/, 'labels.read', ({ match, fullName }) => {
    const label = labels().find((entry) => sameLabel(entry.name, match[1]));
    if (label === undefined) throw restRefusal(404, 'Not Found', 'issues/labels#get-a-label');
    return restLabel(label, fullName);
  }],
  ['GET', /^issues\/([^/]+)\/labels$/, 'labels.read', ({ match, query, fullName }) =>
    paged(pullLabels(pullNumbered(refreshed(), match[1],
      'issues/labels#list-labels-for-an-issue'), labels()), query)
      .map((label) => restLabel(label, fullName)), true],
  ['POST', /^labels$/, 'label.create', ({ sent, fullName }) => createLabel(sent, fullName)],
  ['POST', /^issues\/([^/]+)\/labels$/, 'label.add', ({ match, sent, fullName }) =>
    addLabels(pullNumbered(refreshed(), match[1], 'issues/labels#add-labels-to-an-issue'), sent,
      fullName)],
  ['DELETE', /^issues\/([^/]+)\/labels\/([^/]+)$/, 'label.remove', ({ match, fullName }) =>
    removeLabel(pullNumbered(refreshed(), match[1],
      'issues/labels#remove-a-label-from-an-issue'), match[2], fullName)],
  ['POST', /^issues\/([^/]+)\/comments$/, 'comment.create', ({ match, sent, account, fullName }) =>
    createComment(refreshed(), match[1], sent, account, fullName)],
  ['PATCH', /^issues\/comments\/([^/]+)$/, 'comment.update',
    ({ match, sent, account, fullName }) =>
      updateComment(refreshed(), match[1], sent, account, fullName)],
];

function decoded(text) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

/** `gh api <args>`, made by `account` (null when no token is named). */
export function callApi(args, account) {
  const { path, method, fields, sent } = parse(args);
  if (path === 'graphql' && method === 'POST') {
    failWhenAsked('graphql');
    const { query, variables, ...others } = sent;
    const { data, errors } = answerQuery(query,
      sent === fields ? { ...others, ...(variables === undefined ? {} : { variables }) }
        : variables ?? {});
    const stdout = JSON.stringify({ ...(data === undefined ? {} : { data }),
      ...(errors.length === 0 ? {} : { errors }) });
    if (errors.length > 0) {
      throw new Refusal(`gh: ${errors.map((error) => error.message).join('\n')}`, { stdout });
    }
    process.stdout.write(stdout);
    return;
  }
  const [route, search = ''] = path.split('?');
  const place = /^\/?repos\/([^/]+)\/([^/]+)\/(.+)$/.exec(route);
  if (place === null) throw unsupported();
  const call = CALLS.map(([verb, form, operation, run, pages = false]) =>
    ({ match: verb === method ? form.exec(place[3]) : null, operation, run, pages }))
    .find((entry) => entry.match !== null);
  if (call === undefined) throw unsupported();
  const { owner, name, fullName } = repository();
  const literal = place[1] === '{owner}' && place[2] === '{repo}';
  const wanted = literal ? asked() : { owner: place[1], name: place[2] };
  if (wanted.owner !== owner || wanted.name !== name) {
    throw restRefusal(404, 'Not Found', '');
  }
  const query = new URLSearchParams(search);
  if (method === 'GET') {
    for (const [key, value] of Object.entries(sent)) query.set(key, String(value));
  }
  checkPages(query, path, call.pages);
  if (method !== 'GET') writer(account);
  failWhenAsked(call.operation);
  const answer = call.run({ match: call.match.map(decoded), query, sent, account, fullName });
  process.stdout.write(Buffer.from(JSON.stringify(answer)));
}
