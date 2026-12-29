// The fake forge's GraphQL (task-135): one query read, checked whole against the types below, then
// evaluated over the store. So a query worded otherwise needs no change here; a field, an argument
// or a feature the fake does not hold is refused by name, with GitHub's message where it has one.
import { Buffer } from 'node:buffer';

import {
  accountNodeId, accountOf, MERGE_DATE, pullLabels, pullNodeId, repositoryNodeId,
} from './rest.mjs';
import { comments, isFork, labels, refreshed, repository } from './store.mjs';

const WEB = 'https://github.example';

/** A query refused before it is evaluated: no `data` in the answer. */
class Fault extends Error {
  constructor(message, at, extra = {}) {
    super(message);
    this.error = { ...extra, message,
      locations: [at].flat().map(({ line, column }) => ({ line, column })) };
  }
}

/** A field that has no value: the nearest one that may be null is, and `errors` says why. */
class NoValue extends Error {
  constructor(type, message, at) {
    super(message);
    this.type = type;
    this.at = at;
  }
}

// --- reading the query

/** Spaces and comments, then a mark, a name, a number, a block of text and a text, each a group. */
const TOKEN = new RegExp([/[\s,\uFEFF]+|#[^\n\r]*/, /(\.\.\.|[!$&()[\]{}:=@|])/, /([_A-Za-z]\w*)/,
  /(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/, /"""([\s\S]*?)"""/, /"((?:[^"\\\n]|\\.)*)"/]
  .map((part) => part.source).join('|'), 'y');

function unescaped(string, at) {
  try {
    return JSON.parse(`"${string.replaceAll('\t', '\\t')}"`);
  } catch {
    throw new Fault('Expected string or block string, but it was malformed', at);
  }
}

function tokens(text) {
  const found = [];
  let index = 0;
  let line = 1;
  let start = 0;
  while (index < text.length) {
    TOKEN.lastIndex = index;
    const match = TOKEN.exec(text);
    const at = { line, column: index - start + 1 };
    if (match === null) {
      throw new Fault(`Expected token, actual: UNKNOWN_CHAR (${JSON.stringify(text[index])}) at `
        + `[${at.line}, ${at.column}]`, at);
    }
    const [all, mark, name, number, block, string] = match;
    if (mark !== undefined) found.push({ kind: mark, text: mark, at });
    else if (name !== undefined) found.push({ kind: 'NAME', text: name, at });
    else if (number !== undefined) {
      found.push({ kind: /^-?\d+$/.test(number) ? 'INT' : 'FLOAT', text: number, at });
    } else if (block !== undefined) found.push({ kind: 'STRING', text: block, at });
    else if (string !== undefined) {
      found.push({ kind: 'STRING', text: unescaped(string, at), at });
    }
    for (const [place, char] of [...all].entries()) {
      if (char === '\n') {
        line += 1;
        start = index + place + 1;
      }
    }
    index += all.length;
  }
  return found;
}

function parser(text) {
  const list = tokens(text);
  let index = 0;
  const peek = (kind, value) => list[index]?.kind === kind
    && (value === undefined || list[index].text === value);
  const fail = (wanted) => {
    const token = list[index];
    const at = token?.at ?? list.at(-1)?.at ?? { line: 1, column: 1 };
    const actual = token === undefined ? '(none) ("")' : `${token.kind} (${
      JSON.stringify(token.text)})`;
    return new Fault(`Expected ${wanted}, actual: ${actual} at [${at.line}, ${at.column}]`, at);
  };
  const take = (kind) => {
    if (!peek(kind)) throw fail(kind);
    index += 1;
    return list[index - 1];
  };
  const skip = (kind) => {
    if (!peek(kind)) return false;
    index += 1;
    return true;
  };
  const refuse = (what, at) => new Fault(`fake forge: unsupported in a query: ${what}`, at);

  function value() {
    const token = list[index];
    if (skip('$')) return { kind: 'variable', name: take('NAME').text, at: token.at };
    if (skip('[')) {
      const items = [];
      while (!skip(']')) items.push(value());
      return { kind: 'list', items, at: token.at };
    }
    if (peek('INT') || peek('FLOAT') || peek('STRING')) {
      index += 1;
      return { kind: token.kind, value: token.kind === 'STRING' ? token.text : Number(token.text),
        at: token.at };
    }
    if (peek('NAME')) {
      index += 1;
      const literal = { true: true, false: false, null: null };
      return token.text in literal
        ? { kind: 'literal', value: literal[token.text], at: token.at }
        : { kind: 'enum', value: token.text, at: token.at };
    }
    throw fail('a value');
  }
  function args() {
    const found = [];
    if (!skip('(')) return found;
    do {
      const name = take('NAME');
      take(':');
      found.push({ name: name.text, value: value(), at: name.at });
    } while (!skip(')'));
    return found;
  }
  function directives() {
    if (peek('@')) throw refuse('a directive', list[index].at);
  }
  function selections() {
    take('{');
    const found = [];
    do {
      const at = list[index]?.at;
      if (skip('...')) {
        if (peek('NAME') && !peek('NAME', 'on')) {
          const name = take('NAME').text;
          directives();
          found.push({ kind: 'spread', name, at });
        } else {
          let on = null;
          if (peek('NAME', 'on')) {
            index += 1;
            on = take('NAME').text;
          }
          directives();
          found.push({ kind: 'inline', on, selections: selections(), at });
        }
        continue;
      }
      const first = take('NAME').text;
      const name = skip(':') ? take('NAME').text : first;
      const given = args();
      directives();
      found.push({ kind: 'field', key: first, name, args: given, at,
        selections: peek('{') ? selections() : null });
    } while (!skip('}'));
    return found;
  }
  function type() {
    const listed = skip('[');
    const text = listed ? `[${type()}]` : take('NAME').text;
    if (listed) take(']');
    return skip('!') ? `${text}!` : text;
  }
  function operation() {
    const at = list[index]?.at ?? { line: 1, column: 1 };
    if (peek('{')) return { name: null, variables: [], selections: selections(), at };
    const kind = take('NAME').text;
    if (kind !== 'query') throw refuse(`a ${kind}`, at);
    const name = peek('NAME') ? take('NAME').text : null;
    const variables = [];
    if (skip('(')) {
      do {
        const from = take('$').at;
        const variable = take('NAME').text;
        take(':');
        variables.push({ name: variable, type: type(), at: from,
          otherwise: skip('=') ? value() : undefined });
      } while (!skip(')'));
    }
    directives();
    return { name, variables, selections: selections(), at };
  }

  const fragments = new Map();
  let query;
  while (index < list.length) {
    const { at } = list[index];
    if (peek('NAME', 'fragment')) {
      index += 1;
      const name = take('NAME').text;
      if (!peek('NAME', 'on')) throw fail('on');
      index += 1;
      const on = take('NAME').text;
      directives();
      fragments.set(name, { on, selections: selections(), at });
    } else {
      if (query !== undefined) throw refuse('a second operation', at);
      query = operation();
    }
  }
  if (query === undefined) throw fail('an operation');
  return { ...query, fragments };
}

// --- the types: each field its type, its arguments and how it is read from the stored object

const PAGES = { first: 'Int', last: 'Int', after: 'String', before: 'String' };
const field = (type, read, args = {}) => ({ type, read, args });
/** A list of `type`, in pages. */
const connection = (type, read) => ({ type: `${type}Connection`, read, args: PAGES,
  connection: true });

/** The fields a comment, a review and a thread's comment share. */
const WRITTEN = {
  id: field('ID!', (entry) => entry.value.nodeId),
  databaseId: field('Int', (entry) => entry.value.id),
  fullDatabaseId: field('BigInt', (entry) => String(entry.value.id)),
  url: field('URI!', (entry) => `${entry.pull.url}#${entry.anchor}${entry.value.id}`),
  body: field('String!', (entry) => entry.value.body),
  createdAt: field('DateTime!', (entry) => entry.value.createdAt),
  updatedAt: field('DateTime!', (entry) => entry.value.lastEditedAt ?? entry.value.createdAt),
  lastEditedAt: field('DateTime', (entry) => entry.value.lastEditedAt),
  author: field('Actor', (entry) => entry.value.author),
  editor: field('Actor', (entry) => entry.value.editor),
  pullRequest: field('PullRequest!', (entry) => entry.pull),
};
const ACTOR = {
  login: field('String!', (account) => account.login),
  url: field('URI!', (account) => account.type === 'Bot'
    ? `${WEB}/apps/${account.login}` : `${WEB}/${account.login}`),
};
const ACCOUNT = {
  ...ACTOR,
  id: field('ID!', accountNodeId),
  databaseId: field('Int', (account) => account.id),
};

const wrapComment = (pull) => (value) => ({ pull, value, anchor: 'issuecomment-' });
const wrapReview = (pull) => (value) => ({ pull, value, anchor: 'pullrequestreview-' });
const wrapThreadComment = (pull, thread) => (value) =>
  ({ pull, thread, value, anchor: 'discussion_r' });

function repositoryNamed(fullName) {
  return { fullName, owner: fullName.split('/')[0], name: fullName.split('/')[1] };
}

const TYPES = {
  Query: {
    repository: field('Repository', (root, { owner, name }, at) => {
      const here = repository();
      if (owner !== here.owner || name !== here.name) {
        throw new NoValue('NOT_FOUND',
          `Could not resolve to a Repository with the name '${owner}/${name}'.`, at);
      }
      return repositoryNamed(here.fullName);
    }, { owner: 'String!', name: 'String!' }),
    node: field('Node', (root, { id }, at) => {
      const found = nodes().find((entry) => entry.id === id);
      if (found === undefined) {
        throw new NoValue('NOT_FOUND',
          `Could not resolve to a node with the global id of '${id}'`, at);
      }
      return found;
    }, { id: 'ID!' }),
  },
  Repository: {
    id: field('ID!', (entry) => repositoryNodeId(entry.fullName)),
    name: field('String!', (entry) => entry.name),
    nameWithOwner: field('String!', (entry) => entry.fullName),
    url: field('URI!', (entry) => `${WEB}/${entry.fullName}`),
    owner: field('RepositoryOwner!', (entry) => accountOf(entry.owner)),
    pullRequest: field('PullRequest', (entry, { number }, at) => {
      const pull = entry.fullName === repository().fullName
        ? refreshed().find((stored) => stored.number === number) : undefined;
      if (pull === undefined) {
        throw new NoValue('NOT_FOUND',
          `Could not resolve to a PullRequest with the number of ${number}.`, at);
      }
      return pull;
    }, { number: 'Int!' }),
  },
  PullRequest: {
    id: field('ID!', (pull) => pullNodeId(pull, repository().fullName)),
    number: field('Int!', (pull) => pull.number),
    title: field('String!', (pull) => pull.title),
    body: field('String!', (pull) => pull.body),
    state: field('PullRequestState!', (pull) => pull.state),
    url: field('URI!', (pull) => pull.url),
    createdAt: field('DateTime!', () => MERGE_DATE),
    isCrossRepository: field('Boolean!', isFork),
    isDraft: field('Boolean!', () => false),
    baseRefName: field('String!', (pull) => pull.baseRefName),
    headRefName: field('String!', (pull) => pull.headRefName),
    headRefOid: field('GitObjectID!', (pull) => pull.headRefOid),
    headRepository: field('Repository', (pull) => pull.headRepository === null ? null
      : repositoryNamed(pull.headRepository ?? repository().fullName)),
    baseRepository: field('Repository', () => repositoryNamed(repository().fullName)),
    author: field('Actor', (pull) => pull.author === undefined
      ? accountOf(repository().owner) : pull.author),
    labels: connection('Label', (pull) => pullLabels(pull, labels())),
    comments: connection('IssueComment', (pull) => comments(pull).map(wrapComment(pull))),
    reviews: connection('PullRequestReview',
      (pull) => (pull.reviews ?? []).map(wrapReview(pull))),
    reviewThreads: connection('PullRequestReviewThread',
      (pull) => (pull.threads ?? []).map((value) => ({ pull, value }))),
  },
  IssueComment: {
    ...WRITTEN,
    isMinimized: field('Boolean!', () => false),
    issue: field('Issue!', (entry) => entry.pull),
  },
  PullRequestReview: {
    ...WRITTEN,
    state: field('PullRequestReviewState!', (entry) => entry.value.state),
    submittedAt: field('DateTime', (entry) => entry.value.submittedAt ?? entry.value.createdAt),
    commit: field('Commit', (entry) => entry.value.commit),
  },
  PullRequestReviewThread: {
    id: field('ID!', (entry) => entry.value.nodeId),
    isResolved: field('Boolean!', (entry) => entry.value.resolved),
    isOutdated: field('Boolean!', (entry) => entry.value.outdated),
    path: field('String!', (entry) => entry.value.path),
    line: field('Int', (entry) => entry.value.line),
    originalLine: field('Int', (entry) => entry.value.originalLine),
    pullRequest: field('PullRequest!', (entry) => entry.pull),
    comments: connection('PullRequestReviewComment', ({ pull, value }) =>
      value.comments.filter((comment) => !comment.deleted).map(wrapThreadComment(pull, value))),
  },
  PullRequestReviewComment: {
    ...WRITTEN,
    path: field('String!', (entry) => entry.thread.path),
    line: field('Int', (entry) => entry.thread.line),
  },
  Label: {
    id: field('ID!', (label) => `LA_fake${label.id}`),
    name: field('String!', (label) => label.name),
    color: field('String!', (label) => label.color),
    description: field('String', (label) => label.description),
  },
  Commit: { oid: field('GitObjectID!', (sha) => sha) },
  Issue: { number: field('Int!', (pull) => pull.number) },
  Actor: ACTOR,
  RepositoryOwner: ACTOR,
  User: ACCOUNT,
  Bot: ACCOUNT,
  Node: { id: field('ID!', (entry) => entry.id) },
  PageInfo: Object.fromEntries([['hasNextPage', 'Boolean!'], ['hasPreviousPage', 'Boolean!'],
    ['startCursor', 'String'], ['endCursor', 'String']]
    .map(([name, type]) => [name, field(type, (page) => page[name])])),
};
for (const node of ['Label', 'IssueComment', 'PullRequestReview', 'PullRequestReviewThread',
  'PullRequestReviewComment']) {
  TYPES[`${node}Connection`] = {
    totalCount: field('Int!', (page) => page.totalCount),
    nodes: field(`[${node}]`, (page, _, at) => page.read(at).edges.map((edge) => edge.node)),
    edges: field(`[${node}Edge]`, (page, _, at) => page.read(at).edges),
    pageInfo: field('PageInfo!', (page, _, at) => page.read(at).pageInfo),
  };
  TYPES[`${node}Edge`] = {
    cursor: field('String!', (edge) => edge.cursor),
    node: field(node, (edge) => edge.node),
  };
}

/** The types an interface's objects may have; any other type's are its own. */
const POSSIBLE = {
  Actor: ['User', 'Bot'],
  RepositoryOwner: ['User'],
  Node: ['IssueComment', 'PullRequestReview', 'PullRequestReviewComment',
    'PullRequestReviewThread', 'PullRequest'],
};
const possible = (type) => POSSIBLE[type] ?? [type];

/** An interface's object as its own type and value. */
function concrete(type, value) {
  if (type === 'Actor' || type === 'RepositoryOwner') return { type: value.type, value };
  if (type === 'Node') return { type: value.type, value: value.value };
  return { type, value };
}

/** Everything `node(id:)` serves. */
function nodes() {
  return refreshed().flatMap((pull) => [
    { type: 'PullRequest', id: pullNodeId(pull, repository().fullName), value: pull },
    ...comments(pull).map(wrapComment(pull))
      .map((value) => ({ type: 'IssueComment', id: value.value.nodeId, value })),
    ...(pull.reviews ?? []).map(wrapReview(pull))
      .map((value) => ({ type: 'PullRequestReview', id: value.value.nodeId, value })),
    ...(pull.threads ?? []).map((value) => ({ type: 'PullRequestReviewThread', id: value.nodeId,
      value: { pull, value } })),
    ...(pull.threads ?? []).flatMap((thread) => thread.comments
      .filter((comment) => !comment.deleted).map(wrapThreadComment(pull, thread)))
      .map((value) => ({ type: 'PullRequestReviewComment', id: value.value.nodeId, value })),
  ]);
}

const bare = (type) => type.replace(/[![\]]/g, '');

// --- checking the query

/** An argument's value as a query writes it. */
function printed(value) {
  if (value.kind === 'variable') return `$${value.name}`;
  if (value.kind === 'list') return `[${value.items.map(printed).join(', ')}]`;
  return value.kind === 'STRING' ? JSON.stringify(value.value) : String(value.value);
}

function fits(type, value) {
  if (type.endsWith('!')) return value !== null && value !== undefined
    && fits(type.slice(0, -1), value);
  if (value === null || value === undefined) return true;
  if (type === 'Int') return Number.isInteger(value) && Math.abs(value) < 2 ** 31;
  if (type === 'String') return typeof value === 'string';
  if (type === 'ID') return typeof value === 'string' || Number.isInteger(value);
  if (type === 'Boolean') return typeof value === 'boolean';
  return false;
}

function check(query, given) {
  const who = query.name === null ? 'anonymous query' : query.name;
  const root = query.name === null ? 'query' : `query ${query.name}`;
  const declared = new Map(query.variables.map((variable) => [variable.name, variable]));
  const used = new Set();
  const spread = new Set();

  function checkArgs(selection, type, known, path) {
    for (const arg of selection.args) {
      const same = selection.args.filter((other) => other.name === arg.name);
      if (same.length > 1) {
        throw new Fault(`There can be only one argument named "${arg.name}"`,
          same.map((one) => one.at),
          { path, extensions: { code: 'argumentNotUnique', name: arg.name } });
      }
      if (!Object.hasOwn(known.args, arg.name)) {
        throw new Fault(`Field '${selection.name}' doesn't accept argument '${arg.name}'`, arg.at, {
          path: [...path, arg.name], extensions: { code: 'argumentNotAccepted',
            name: selection.name, typeName: 'Field', argumentName: arg.name } });
      }
      const wanted = known.args[arg.name];
      if (arg.value.kind === 'variable') {
        const variable = declared.get(arg.value.name);
        if (variable === undefined) {
          throw new Fault(`Variable $${arg.value.name} is used by ${who} but not declared`,
            arg.value.at, { path: [...path, arg.name], extensions: { code: 'variableNotDefined',
              variableName: arg.value.name } });
        }
        used.add(arg.value.name);
        const same = bare(variable.type) === bare(wanted)
          && !(wanted.endsWith('!') && !variable.type.endsWith('!')
            && variable.otherwise === undefined);
        if (!same) {
          const problem = bare(variable.type) === bare(wanted) ? 'Nullability mismatch'
            : 'Type mismatch';
          throw new Fault(`${problem} on variable $${arg.value.name} and argument `
            + `${arg.name} (${variable.type} / ${wanted})`, arg.at, { path: [...path, arg.name],
            extensions: { code: 'variableMismatch', variableName: arg.value.name,
              typeName: variable.type, argumentName: arg.name, errorMessage: problem } });
        }
      } else if (arg.value.kind === 'list' || arg.value.kind === 'enum'
        || !fits(wanted, arg.value.value)) {
        throw new Fault(`Argument '${arg.name}' on Field '${selection.name}' has an invalid value `
          + `(${printed(arg.value)}). Expected type '${wanted}'.`, selection.at, {
          path: [...path, arg.name], extensions: { code: 'argumentLiteralsIncompatible',
            typeName: 'Field', argumentName: arg.name } });
      }
    }
    const missing = Object.entries(known.args).filter(([name, wanted]) => wanted.endsWith('!')
      && !selection.args.some((arg) => arg.name === name)).map(([name]) => name);
    if (missing.length > 0) {
      throw new Fault(`Field '${selection.name}' is missing required arguments: `
        + missing.join(', '), selection.at, { path, extensions: { code: 'missingRequiredArguments',
        className: 'Field', name: selection.name, arguments: missing.join(', ') } });
    }
  }

  function checkFragment(on, type, at, path, name) {
    if (!Object.hasOwn(TYPES, on)) {
      throw new Fault(`No such type ${on}, so it can't be a fragment condition`, at,
        { path, extensions: { code: 'undefinedType', typeName: on } });
    }
    if (!possible(on).some((name) => possible(type).includes(name))) {
      // GitHub writes the name with a space before it here.
      throw new Fault(`Fragment${name === undefined ? '' : ` ${name}`} on ${on} can't be spread `
        + `inside ${type}`, at, { path, extensions: { code: 'cannotSpreadFragment', typeName: on,
        fragmentName: name === undefined ? 'unknown' : ` ${name}`, parentName: type } });
    }
  }

  function walk(selections, type, path, inside) {
    for (const selection of selections) {
      if (selection.kind === 'inline') {
        const on = selection.on ?? type;
        const place = [...path, `... on ${on}`];
        checkFragment(on, type, selection.at, place);
        walk(selection.selections, on, place, inside);
        continue;
      }
      if (selection.kind === 'spread') {
        const fragment = query.fragments.get(selection.name);
        const place = [...path, `... ${selection.name}`];
        if (fragment === undefined) {
          throw new Fault(`Fragment ${selection.name} was used, but not defined`, selection.at,
            { path: place, extensions: { code: 'useAndDefineFragment',
              fragmentName: selection.name } });
        }
        if (inside.includes(selection.name)) {
          throw new Fault(`Fragment ${selection.name} contains an infinite loop`, fragment.at,
            { path: [`fragment ${selection.name}`], extensions: { code: 'infiniteLoop',
              fragmentName: selection.name } });
        }
        spread.add(selection.name);
        checkFragment(fragment.on, type, selection.at, place, selection.name);
        walk(fragment.selections, fragment.on, place, [...inside, selection.name]);
        continue;
      }
      const place = [...path, selection.key];
      if (selection.name === '__typename') continue;
      const known = Object.hasOwn(TYPES[type], selection.name)
        ? TYPES[type][selection.name] : undefined;
      if (known === undefined) {
        throw new Fault(`Field '${selection.name}' doesn't exist on type '${type}'`, selection.at,
          { path: place, extensions: { code: 'undefinedField', typeName: type,
            fieldName: selection.name } });
      }
      checkArgs(selection, type, known, place);
      const target = bare(known.type);
      if (target in TYPES) {
        if (selection.selections === null) {
          throw new Fault(`Field must have selections (field '${selection.name}' returns ${target} `
            + `but has no selections. Did you mean '${selection.name} { ... }'?)`, selection.at, {
            path: place, extensions: { code: 'selectionMismatch',
              nodeName: `field '${selection.name}'`, typeName: target } });
        }
        walk(selection.selections, target, place, inside);
      } else if (selection.selections !== null) {
        throw new Fault(`Selections can't be made on scalars (field '${selection.name}' returns `
          + `${target} but has selections ${JSON.stringify(selection.selections
            .map((inner) => inner.key ?? inner.name ?? inner.on))})`, selection.at, {
          path: place, extensions: { code: 'selectionMismatch',
            nodeName: `field '${selection.name}'`, typeName: target } });
      }
    }
  }

  /** One key asks one thing, in every object the query may meet. */
  function checkKeys(selections, type) {
    for (const one of possible(type)) {
      for (const selection of collect(selections, one, query.fragments).values()) {
        if (selection.selections !== null) {
          checkKeys(selection.selections, bare(TYPES[one][selection.name].type));
        }
      }
    }
  }

  walk(query.selections, 'Query', [root], []);
  for (const [name, { at }] of query.fragments) {
    if (!spread.has(name)) {
      throw new Fault(`Fragment ${name} was defined, but not used`, at, {
        path: [`fragment ${name}`],
        extensions: { code: 'useAndDefineFragment', fragmentName: name } });
    }
  }
  checkKeys(query.selections, 'Query');
  const spare = query.variables.find((variable) => !used.has(variable.name));
  if (spare !== undefined) {
    throw new Fault(`Variable $${spare.name} is declared by ${who} but not used`, query.at,
      { path: [root], extensions: { code: 'variableNotUsed', variableName: spare.name } });
  }
  const values = {};
  for (const { name, type, at, otherwise } of query.variables) {
    const value = Object.hasOwn(given, name) ? given[name] : otherwise?.value ?? null;
    if (!fits(type, value)) {
      throw new Fault(`Variable $${name} of type ${type} was provided invalid value`, at, {
        extensions: { value, problems: [{ path: [], explanation: value === null
          ? 'Expected value to not be null' : `Could not coerce value ${JSON.stringify(value)} to `
            + bare(type) }] } });
    }
    values[name] = value;
  }
  return values;
}

// --- evaluating it

const cursorAt = (index) => Buffer.from(`cursor:v2:${index}`).toString('base64');

function cursorIndex(cursor, at) {
  const match = /^cursor:v2:(\d+)$/.exec(Buffer.from(cursor, 'base64').toString('utf8'));
  if (match === null) {
    throw new NoValue('INVALID_CURSOR_ARGUMENTS',
      `\`${cursor}\` does not appear to be a valid cursor.`, at);
  }
  return Number(match[1]);
}

/**
 * One page of `list`, as GitHub's connections give it: its count asked alone needs no `first` or
 * `last`, and a cursor is read only when the page is (`read`).
 */
function page(list, { first = null, last = null, after = null, before = null }, name, at, asked) {
  if (first !== null && last !== null) {
    throw new NoValue(undefined, `Passing both \`first\` and \`last\` to paginate the \`${name}\` `
      + 'connection is not supported.', at);
  }
  if (first === null && last === null
    && asked.some((selection) => !['totalCount', '__typename'].includes(selection.name))) {
    throw new NoValue('MISSING_PAGINATION_BOUNDARIES', 'You must provide a `first` or `last` value '
      + `to properly paginate the \`${name}\` connection.`, at);
  }
  for (const [which, count] of [['first', first], ['last', last]]) {
    if (count !== null && count > 100) {
      throw new NoValue('EXCESSIVE_PAGINATION', `Requesting ${count} records on the \`${name}\` `
        + `connection exceeds the \`${which}\` limit of 100 records.`, at);
    }
    if (count !== null && count < 0) {
      throw new NoValue('INVALID_PAGINATION', `\`${which}\` on the \`${name}\` connection cannot `
        + 'be less than zero.', at);
    }
  }
  return { totalCount: list.length,
    read: (place) => pageRead(list, { first, last, after, before }, place) };
}

function pageRead(list, { first, last, after, before }, at) {
  let from = after === null ? 0 : cursorIndex(after, at) + 1;
  let to = before === null ? list.length : Math.min(cursorIndex(before, at), list.length);
  if (first !== null) to = Math.min(to, from + first);
  if (last !== null) from = Math.max(from, to - last);
  const edges = list.slice(from, Math.max(from, to))
    .map((node, index) => ({ node, cursor: cursorAt(from + index) }));
  return { edges, pageInfo: {
    hasNextPage: to < list.length, hasPreviousPage: from > 0 && list.length > 0,
    startCursor: edges[0]?.cursor ?? null, endCursor: edges.at(-1)?.cursor ?? null } };
}

/**
 * The fields asked of an object of `type`, by the key each answers under, fragments opened; one key
 * for two fields, or for two values of an argument, is a fault.
 */
function collect(selections, type, fragments, found = new Map()) {
  for (const selection of selections) {
    if (selection.kind === 'field') {
      const same = found.get(selection.key);
      if (same === undefined) {
        found.set(selection.key, { ...selection });
        continue;
      }
      const asks = ({ args }) => `{${args.map((arg) =>
        `${arg.name}:${JSON.stringify(printed(arg.value))}`).sort().join(',')}}`;
      const [what, one, other] = same.name !== selection.name
        ? ['a field', same.name, selection.name] : ['an argument', asks(same), asks(selection)];
      if (one !== other) {
        throw new Fault(`Field '${selection.key}' has ${what} conflict: ${one} or ${other}?`,
          [same.at, selection.at], { path: [], extensions: { code: 'fieldConflict',
            fieldName: selection.key, conflicts: `${one} or ${other}` } });
      }
      if (same.selections !== null) {
        same.selections = [...same.selections, ...selection.selections];
      }
      continue;
    }
    const fragment = selection.kind === 'spread' ? fragments.get(selection.name) : selection;
    if (fragment.on === null || possible(fragment.on).includes(type)) {
      collect(fragment.selections, type, fragments, found);
    }
  }
  return found;
}

/** The fields whose value is null when something under them has none, as GitHub gives it. */
const NULLABLE = ['repository', 'pullRequest', 'node', 'nodes', 'edges'];

function evaluate(query, values) {
  const errors = [];

  /** Null in place of what has no value, and why. */
  function without(error) {
    if (!(error instanceof NoValue)) throw error;
    errors.push({ ...(error.type === undefined ? {} : { type: error.type }), path: error.path,
      locations: [{ line: error.at.line, column: error.at.column }], message: error.message });
    return null;
  }

  function complete(type, value, selections, path) {
    if (value === null || value === undefined) return null;
    if (Array.isArray(value)) {
      return value.map((entry, index) => {
        try {
          return complete(type, entry, selections, [...path, index]);
        } catch (error) {
          return without(error);
        }
      });
    }
    return type in TYPES ? object(concrete(type, value), selections, path) : value;
  }

  function object({ type, value }, selections, path) {
    const answer = {};
    for (const [key, selection] of collect(selections, type, query.fragments)) {
      if (selection.name === '__typename') {
        answer[key] = type;
        continue;
      }
      const known = TYPES[type][selection.name];
      const args = Object.fromEntries(selection.args.map((arg) =>
        [arg.name, arg.value.kind === 'variable' ? values[arg.value.name] : arg.value.value]));
      const place = [...path, key];
      try {
        const read = known.read(value, args, selection.at);
        answer[key] = complete(bare(known.type),
          known.connection ? page(read, args, selection.name, selection.at,
            [...collect(selection.selections, bare(known.type), query.fragments).values()]) : read,
          selection.selections, place);
      } catch (error) {
        if (!(error instanceof NoValue)) throw error;
        if (error.path === undefined) error.path = place;
        if (!NULLABLE.includes(selection.name)) throw error;
        answer[key] = without(error);
      }
    }
    return answer;
  }

  return { data: object({ type: 'Query', value: null }, query.selections, []), errors };
}

/** GitHub's answer to `text` with the variables `given`: `data`, unless refused, and `errors`. */
export function answerQuery(text, given) {
  try {
    if (typeof text !== 'string') throw new Fault('A query attribute must be specified and must be '
      + 'a string.', { line: 1, column: 1 });
    const query = parser(text);
    return evaluate(query, check(query, given));
  } catch (error) {
    if (!(error instanceof Fault)) throw error;
    return { errors: [error.error] };
  }
}
