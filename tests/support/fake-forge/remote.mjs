// The fake forge's remote (task-135): the repository over HTTP on the loopback address, git's own
// `git http-backend` behind it, that serves a fetch and a push only with the expected token. `node
// remote.mjs <repository> <owner>/<repo>`: the token comes as the first line of stdin, so that no
// argument and no variable holds it; the first line of stdout is the port, or why there is none.
// Each later line of stdin asks to move a branch, and is answered. It ends when stdin closes.
import { Buffer } from 'node:buffer';
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import { createInterface } from 'node:readline';
import { URL } from 'node:url';

const [repository, name] = process.argv.slice(2);
const env = { ...Object.fromEntries(Object.entries(process.env)
  .filter(([key]) => !key.startsWith('GIT_') || key === 'GIT_EXEC_PATH')),
GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null' };
const PERSON = { GIT_AUTHOR_NAME: 'Example Person', GIT_AUTHOR_EMAIL: 'person@forge.example',
  GIT_COMMITTER_NAME: 'Example Person', GIT_COMMITTER_EMAIL: 'person@forge.example' };

const say = (value) => process.stdout.write(`${JSON.stringify(value)}\n`);

function git(args, { input, extra = {} } = {}) {
  return execFileSync('git', args, { cwd: repository, env: { ...env, ...extra }, input,
    stdio: ['pipe', 'pipe', 'inherit'] }).toString('utf8');
}

// --- a person's commit, made while a push is on its way

let move = null;

/** One commit more on the branch, a line in src/person.txt, when it was asked for `moment`. */
function moveNow(moment) {
  if (move === null || move.when !== moment) return;
  const { branch } = move;
  move = move.times > 1 ? { ...move, times: move.times - 1 } : null;
  const file = 'src/person.txt';
  const ref = `refs/heads/${branch}`;
  const tip = git(['rev-parse', '--verify', ref]).trim();
  const known = git(['ls-tree', '--name-only', tip, '--', file]).trim() !== '';
  const text = `${known ? git(['cat-file', 'blob', `${tip}:${file}`]) : ''}a person's line\n`;
  const dir = mkdtempSync(join(tmpdir(), 'fake-remote-'));
  try {
    const extra = { ...PERSON, GIT_INDEX_FILE: join(dir, 'index') };
    git(['read-tree', tip], { extra });
    const blob = git(['hash-object', '-w', '--stdin'], { input: text }).trim();
    git(['update-index', '--add', '--cacheinfo', `100644,${blob},${file}`], { extra });
    const tree = git(['write-tree'], { extra }).trim();
    const commit = git(['commit-tree', tree, '-p', tip, '-m', 'A person\'s commit'], { extra });
    git(['update-ref', ref, commit.trim(), tip]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// --- the server

let token;

/** Whether the request's password is the token, whatever its user. */
function admitted(request) {
  const [scheme, value = ''] = (request.headers.authorization ?? '').split(' ');
  if (scheme.toLowerCase() !== 'basic') return false;
  const pair = Buffer.from(value, 'base64').toString('utf8');
  return pair.slice(pair.indexOf(':') + 1) === token;
}

function refuse(response, status, text, headers = {}) {
  response.writeHead(status, { 'Content-Type': 'text/plain', ...headers });
  response.end(`${text}\n`);
}

/** Hand the request to `git http-backend`, a CGI program, and its answer back. */
function serve(request, response, url, path, body) {
  const child = spawn('git', ['http-backend'], { stdio: ['pipe', 'pipe', 'inherit'], env: {
    ...env, GIT_PROJECT_ROOT: repository, GIT_HTTP_EXPORT_ALL: '1', PATH_INFO: path,
    REQUEST_METHOD: request.method, QUERY_STRING: url.search.slice(1), REMOTE_USER: 'example',
    REMOTE_ADDR: '127.0.0.1', CONTENT_TYPE: request.headers['content-type'] ?? '',
    CONTENT_LENGTH: String(body.length),
    HTTP_CONTENT_ENCODING: request.headers['content-encoding'] ?? '',
    GIT_PROTOCOL: request.headers['git-protocol'] ?? '' } });
  const chunks = [];
  child.stdout.on('data', (chunk) => chunks.push(chunk));
  child.on('error', (error) => refuse(response, 500, error.message));
  child.on('close', () => {
    const output = Buffer.concat(chunks);
    const end = output.indexOf('\r\n\r\n');
    if (end < 0) return refuse(response, 500, 'git http-backend gave no answer');
    let status = 200;
    for (const line of output.subarray(0, end).toString('latin1').split('\r\n')) {
      const at = line.indexOf(':');
      const value = line.slice(at + 1).trim();
      if (line.slice(0, at).toLowerCase() === 'status') status = Number.parseInt(value, 10);
      else response.appendHeader(line.slice(0, at), value);
    }
    response.writeHead(status);
    return response.end(output.subarray(end + 4));
  });
  child.stdin.on('error', () => {});
  child.stdin.end(body);
}

const server = createServer((request, response) => {
  const chunks = [];
  request.on('data', (chunk) => chunks.push(chunk));
  request.on('end', () => {
    if (!admitted(request)) {
      refuse(response, 401, 'Authentication required',
        { 'WWW-Authenticate': 'Basic realm="fake forge"' });
      return;
    }
    const url = new URL(request.url, 'http://127.0.0.1');
    const prefix = `/${name}.git`;
    if (!url.pathname.startsWith(`${prefix}/`)) {
      refuse(response, 404, 'Not Found');
      return;
    }
    const path = url.pathname.slice(prefix.length);
    const body = Buffer.concat(chunks);
    if (path === '/info/refs' && url.searchParams.get('service') === 'git-receive-pack') {
      moveNow('before');
    }
    // A flush alone is git's probe before a long push, not the push.
    if (path === '/git-receive-pack' && body.toString('latin1') !== '0000') moveNow('during');
    serve(request, response, url, path, body);
  });
});

const backend = join(git(['--exec-path']).trim(), 'git-http-backend');
if (!existsSync(backend)) {
  say({ error: `git has no http-backend: no ${backend}; install git's own package for it` });
  process.exit(1);
}
const lines = createInterface({ input: process.stdin });
lines.on('line', (line) => {
  const asked = JSON.parse(line);
  if (token === undefined) {
    token = asked.token;
    server.listen(0, '127.0.0.1', () => say({ port: server.address().port }));
    return;
  }
  const { branch, times } = asked;
  const known = git(['for-each-ref', '--format=%(refname)', `refs/heads/${branch}`]).split('\n')
    .includes(`refs/heads/${branch}`);
  if (!known) say({ error: `no branch ${branch}` });
  else if (!Number.isInteger(times) || times < 1) {
    say({ error: `not a number of pushes: ${times}` });
  } else {
    move = asked;
    say({ moved: true });
  }
});
lines.on('close', () => process.exit(0));
