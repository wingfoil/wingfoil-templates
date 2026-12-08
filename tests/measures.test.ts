// task-119 (plan-099, dl-056 E7): `npm run measures`, each element's time in each state and each
// gate's wait, read from git. The history tests build throw-away repositories whose commits carry
// fixed committer times (tests/support/dated-repo.ts), so every duration is exact.
import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';

import { runMeasures } from '../src/measures-cli';
import {
  computeMeasures, formatDays, formatHours, summarize,
} from '../src/measures';
import type { StateRow, VisitRow } from '../src/measures';
import { MIGRATION_RELABELLINGS, readMemoryTypes, readVisits } from '../src/measures-history';
import type { MemoryType, Visit } from '../src/measures-history';
import { DatedRepo, T0, elementText, withDatedRepo } from './support/dated-repo';

const MEMORY = '.wingfoil/memory.yaml';

/** The defaults and three types, in the format of the repository's own `memory.yaml`. */
const MEMORY_V1 = [
  'format: 1',
  'defaults:',
  '  states:',
  '    sequence:',
  '      - draft',
  '      - pending',
  '      - approved',
  '    gates:',
  '      pending:',
  '        reject: draft',
  'types:',
  '  decision-log:',
  '    path: docs/memory/decision-log/{id}.md',
  '  plan:',
  '    path: docs/plans/{id}.md',
  '    states:',
  '      sequence:',
  '        - draft',
  '        - active',
  '        - done',
  '  task:',
  '    path: docs/memory/task/{id}.md',
  '    states:',
  '      sequence:',
  '        - draft',
  '        - pending',
  '        - backlog',
  '        - in-progress',
  '        - in-review',
  '        - approved',
  '        - done',
  '      gates:',
  '        pending:',
  '          reject: draft',
  '        in-review:',
  '          reject: in-progress',
  '      returns:',
  '        in-progress: backlog',
  '',
].join('\n');

/** MEMORY_V1 with decision-logs given states of their own (as at the adoption, task-115). */
const MEMORY_V2 = MEMORY_V1.replace(
  '    path: docs/memory/decision-log/{id}.md\n',
  [
    '    path: docs/memory/decision-log/{id}.md',
    '    states:',
    '      sequence:',
    '        - draft',
    '        - in-discussion',
    '        - ready',
    '      gates:',
    '        in-discussion:',
    '          reject: draft',
    '',
  ].join('\n'),
);

const TASK_SEQUENCE = ['draft', 'pending', 'backlog', 'in-progress', 'in-review', 'approved', 'done'];

const TYPES: MemoryType[] = [
  { name: 'decision-log', path: 'docs/memory/decision-log/{id}.md',
    sequence: ['draft', 'pending', 'approved'], gates: ['pending'] },
  { name: 'plan', path: 'docs/plans/{id}.md', sequence: ['draft', 'active', 'done'], gates: [] },
  { name: 'task', path: 'docs/memory/task/{id}.md', sequence: TASK_SEQUENCE,
    gates: ['pending', 'in-review'] },
];

const TASK = (id: string): string => `docs/memory/task/${id}.md`;
const DL = (id: string): string => `docs/memory/decision-log/${id}.md`;
const PLAN = (id: string): string => `docs/plans/${id}.md`;

/** The expected visit, its times the ones its commits were made with. */
function visit(repo: DatedRepo, id: string, type: string, state: string, enter: string,
  leave: string | null, gated: boolean): Visit {
  return {
    id, type, state, enter, enterTime: repo.timeOf(enter),
    leave, leaveTime: leave === null ? null : repo.timeOf(leave), gated,
  };
}

/** Visits in criterion 4's order: type, id, the entering commit's `git log --topo-order`. */
function sorted(repo: DatedRepo, until: string, visits: Visit[]): Visit[] {
  const topo = repo.topoIndex(until);
  const index = (sha: string): number => topo.get(sha) ?? -1;
  const compare = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
  return [...visits].sort((a, b) => compare(a.type, b.type) || compare(a.id, b.id)
    || index(a.enter) - index(b.enter));
}

/** No visit enters or leaves at any of `commits`. */
function untouched(visits: Visit[], commits: string[]): void {
  for (const v of visits) {
    assert.ok(!commits.includes(v.enter), `a visit enters at ${v.enter}`);
    assert.ok(v.leave === null || !commits.includes(v.leave), `a visit leaves at ${v.leave}`);
  }
}

/** A body whose lines two branches can edit without a conflict. */
const BODY = 'one\n\n\n\ntwo\n\n\n\nthree\n';

describe('readMemoryTypes', () => {
  const normal = (types: MemoryType[]): MemoryType[] => [...types]
    .map((t) => ({ ...t, gates: [...t.gates].sort() }))
    .sort((a, b) => (a.name < b.name ? -1 : 1));

  it("reads a type's own states and gates, and a type taking defaults', at each commit", () => {
    withDatedRepo((repo) => {
      repo.write(MEMORY, MEMORY_V1);
      const c1 = repo.commitAt(T0, 'v1');
      repo.write(MEMORY, MEMORY_V2);
      const c2 = repo.commitAt(T0 + 60, 'v2');
      assert.deepEqual(normal(readMemoryTypes(repo.dir, c1)), [
        { name: 'decision-log', path: 'docs/memory/decision-log/{id}.md',
          sequence: ['draft', 'pending', 'approved'], gates: ['pending'] },
        { name: 'plan', path: 'docs/plans/{id}.md', sequence: ['draft', 'active', 'done'],
          gates: [] },
        { name: 'task', path: 'docs/memory/task/{id}.md', sequence: TASK_SEQUENCE,
          gates: ['in-review', 'pending'] },
      ]);
      const v2 = normal(readMemoryTypes(repo.dir, c2)).find((t) => t.name === 'decision-log');
      assert.deepEqual(v2, { name: 'decision-log', path: 'docs/memory/decision-log/{id}.md',
        sequence: ['draft', 'in-discussion', 'ready'], gates: ['in-discussion'] });
    });
  });
});

describe('readVisits', () => {
  it('a state entered and left', () => {
    withDatedRepo((repo) => {
      const id = 'task-001-a';
      repo.write(MEMORY, MEMORY_V1);
      repo.element(TASK(id), id, 'draft');
      repo.write('docs/notes/note.md', elementText('note', 'draft'));
      const c1 = repo.commitAt(T0, 'c1');
      repo.element(TASK(id), id, 'pending');
      const c2 = repo.commitAt(T0 + 3600, 'c2');
      repo.element(TASK(id), id, 'backlog');
      const c3 = repo.commitAt(T0 + 7200, 'c3');
      repo.element(TASK(id), id, 'in-progress');
      const c4 = repo.commitAt(T0 + 7290, 'c4');
      assert.deepEqual(readVisits(repo.dir, c4, []), [
        visit(repo, id, 'task', 'draft', c1, c2, false),
        visit(repo, id, 'task', 'pending', c2, c3, true),
        visit(repo, id, 'task', 'backlog', c3, c4, false),
        visit(repo, id, 'task', 'in-progress', c4, null, false),
      ]);
    });
  });

  it('a state held at until, the history read only up to until', () => {
    withDatedRepo((repo) => {
      const id = 'task-001-a';
      repo.write(MEMORY, MEMORY_V1);
      repo.element(TASK(id), id, 'draft');
      const c1 = repo.commitAt(T0, 'c1');
      repo.element(TASK(id), id, 'pending');
      const c2 = repo.commitAt(T0 + 100, 'c2');
      repo.element(TASK(id), id, 'in-review');
      const c3 = repo.commitAt(T0 + 200, 'c3');
      repo.write('README.md', 'x\n');
      const c4 = repo.commitAt(T0 + 5000, 'c4');
      assert.deepEqual(readVisits(repo.dir, c4, []), [
        visit(repo, id, 'task', 'draft', c1, c2, false),
        visit(repo, id, 'task', 'pending', c2, c3, true),
        visit(repo, id, 'task', 'in-review', c3, null, true),
      ]);
      assert.deepEqual(readVisits(repo.dir, c2, []), [
        visit(repo, id, 'task', 'draft', c1, c2, false),
        visit(repo, id, 'task', 'pending', c2, null, true),
      ]);
    });
  });

  it('a returns: edge and a revert, two visits each', () => {
    withDatedRepo((repo) => {
      const t = 'task-001-a';
      const p = 'plan-001-a';
      repo.write(MEMORY, MEMORY_V1);
      repo.element(TASK(t), t, 'draft');
      const c1 = repo.commitAt(T0, 'c1');
      repo.element(TASK(t), t, 'backlog');
      const c2 = repo.commitAt(T0 + 10, 'c2');
      repo.element(TASK(t), t, 'in-progress');
      const c3 = repo.commitAt(T0 + 100, 'c3');
      repo.element(TASK(t), t, 'backlog');
      const c4 = repo.commitAt(T0 + 200, 'c4 returns');
      repo.element(TASK(t), t, 'in-progress');
      const c5 = repo.commitAt(T0 + 300, 'c5');
      repo.element(PLAN(p), p, 'draft');
      const p1 = repo.commitAt(T0 + 400, 'p1');
      repo.element(PLAN(p), p, 'active');
      const p2 = repo.commitAt(T0 + 500, 'p2');
      repo.element(PLAN(p), p, 'done');
      const p3 = repo.commitAt(T0 + 600, 'p3');
      const r = repo.revertAt(T0 + 700, p3);
      repo.element(PLAN(p), p, 'done');
      const p5 = repo.commitAt(T0 + 800, 'p5');
      assert.deepEqual(readVisits(repo.dir, p5, []), [
        visit(repo, p, 'plan', 'draft', p1, p2, false),
        visit(repo, p, 'plan', 'active', p2, p3, false),
        visit(repo, p, 'plan', 'done', p3, r, false),
        visit(repo, p, 'plan', 'active', r, p5, false),
        visit(repo, p, 'plan', 'done', p5, null, false),
        visit(repo, t, 'task', 'draft', c1, c2, false),
        visit(repo, t, 'task', 'backlog', c2, c3, false),
        visit(repo, t, 'task', 'in-progress', c3, c4, false),
        visit(repo, t, 'task', 'backlog', c4, c5, false),
        visit(repo, t, 'task', 'in-progress', c5, null, false),
      ]);
    });
  });

  it("a merged branch's states, entered and left on the branch", () => {
    withDatedRepo((repo) => {
      const id = 'task-001-a';
      repo.write(MEMORY, MEMORY_V1);
      repo.element(TASK(id), id, 'draft');
      const c1 = repo.commitAt(T0, 'c1');
      repo.element(TASK(id), id, 'backlog');
      const c2 = repo.commitAt(T0 + 100, 'c2');
      repo.checkout('feature', true);
      repo.element(TASK(id), id, 'in-progress');
      const b1 = repo.commitAt(T0 + 200, 'b1');
      repo.element(TASK(id), id, 'in-review');
      const b2 = repo.commitAt(T0 + 300, 'b2');
      repo.element(TASK(id), id, 'approved');
      const b3 = repo.commitAt(T0 + 400, 'b3');
      repo.checkout('main');
      repo.write('docs/other.md', 'other\n');
      repo.commitAt(T0 + 350, 'm1');
      const m = repo.mergeAt(T0 + 500, 'feature', 'merge feature');
      repo.element(TASK(id), id, 'done');
      const d = repo.commitAt(T0 + 600, 'd');
      const visits = readVisits(repo.dir, d, []);
      assert.deepEqual(visits, [
        visit(repo, id, 'task', 'draft', c1, c2, false),
        visit(repo, id, 'task', 'backlog', c2, b1, false),
        visit(repo, id, 'task', 'in-progress', b1, b2, false),
        visit(repo, id, 'task', 'in-review', b2, b3, true),
        visit(repo, id, 'task', 'approved', b3, d, false),
        visit(repo, id, 'task', 'done', d, null, false),
      ]);
      untouched(visits, [m]);
    });
  });

  it('a merge of main into a branch, main carrying an older status, is no transition', () => {
    withDatedRepo((repo) => {
      const id = 'task-001-a';
      repo.write(MEMORY, MEMORY_V1);
      repo.element(TASK(id), id, 'draft');
      const c1 = repo.commitAt(T0, 'c1');
      repo.element(TASK(id), id, 'backlog');
      const c2 = repo.commitAt(T0 + 100, 'c2');
      repo.checkout('feature', true);
      repo.element(TASK(id), id, 'in-progress');
      const b1 = repo.commitAt(T0 + 200, 'b1');
      repo.checkout('main');
      repo.write('docs/other.md', 'other\n');
      repo.commitAt(T0 + 250, 'm1');
      repo.checkout('feature');
      const f = repo.mergeAt(T0 + 300, 'main', 'merge main into feature');
      repo.element(TASK(id), id, 'in-review');
      const b2 = repo.commitAt(T0 + 400, 'b2');
      repo.checkout('main');
      const m = repo.mergeAt(T0 + 500, 'feature', 'merge feature');
      const visits = readVisits(repo.dir, m, []);
      assert.deepEqual(visits, [
        visit(repo, id, 'task', 'draft', c1, c2, false),
        visit(repo, id, 'task', 'backlog', c2, b1, false),
        visit(repo, id, 'task', 'in-progress', b1, b2, false),
        visit(repo, id, 'task', 'in-review', b2, null, true),
      ]);
      untouched(visits, [f, m]);
    });
  });

  it('two lines editing one file, its status unchanged, is no transition', () => {
    withDatedRepo((repo) => {
      const id = 'task-001-a';
      repo.write(MEMORY, MEMORY_V1);
      repo.element(TASK(id), id, 'draft', BODY);
      const c1 = repo.commitAt(T0, 'c1');
      repo.element(TASK(id), id, 'backlog', BODY);
      const c2 = repo.commitAt(T0 + 100, 'c2');
      repo.checkout('feature', true);
      repo.element(TASK(id), id, 'backlog', BODY.replace('one', 'ONE'));
      const b1 = repo.commitAt(T0 + 200, 'b1');
      repo.checkout('main');
      repo.element(TASK(id), id, 'backlog', BODY.replace('three', 'THREE'));
      const m1 = repo.commitAt(T0 + 250, 'm1');
      const m = repo.mergeAt(T0 + 300, 'feature', 'merge feature');
      const visits = readVisits(repo.dir, m, []);
      assert.deepEqual(visits, [
        visit(repo, id, 'task', 'draft', c1, c2, false),
        visit(repo, id, 'task', 'backlog', c2, null, false),
      ]);
      untouched(visits, [b1, m1, m]);
    });
  });

  it("a merge differing from both parents leaves each parent's visit", () => {
    withDatedRepo((repo) => {
      const id = 'task-001-a';
      repo.write(MEMORY, MEMORY_V1);
      repo.element(TASK(id), id, 'draft');
      const c1 = repo.commitAt(T0, 'c1');
      repo.element(TASK(id), id, 'pending');
      const c2 = repo.commitAt(T0 + 100, 'c2');
      repo.checkout('feature', true);
      repo.element(TASK(id), id, 'backlog');
      const b1 = repo.commitAt(T0 + 200, 'b1');
      repo.checkout('main');
      repo.element(TASK(id), id, 'draft');
      const m1 = repo.commitAt(T0 + 300, 'm1');
      const m = repo.mergeAt(T0 + 400, 'feature', 'merge feature',
        { [TASK(id)]: elementText(id, 'in-progress') });
      assert.deepEqual(readVisits(repo.dir, m, []), sorted(repo, m, [
        visit(repo, id, 'task', 'draft', c1, c2, false),
        visit(repo, id, 'task', 'pending', c2, b1, true),
        visit(repo, id, 'task', 'backlog', b1, m, false),
        visit(repo, id, 'task', 'draft', m1, m, false),
        visit(repo, id, 'task', 'in-progress', m, null, false),
      ]));
    });
  });

  it('two lines that are not ancestors of each other leaving one visit: the earliest ends it', () => {
    withDatedRepo((repo) => {
      const id = 'task-001-a';
      repo.write(MEMORY, MEMORY_V1);
      repo.element(TASK(id), id, 'draft');
      const c1 = repo.commitAt(T0, 'c1');
      repo.element(TASK(id), id, 'pending');
      const c2 = repo.commitAt(T0 + 100, 'c2');
      repo.checkout('feature', true);
      repo.element(TASK(id), id, 'backlog');
      const b1 = repo.commitAt(T0 + 500, 'b1');
      repo.checkout('main');
      repo.element(TASK(id), id, 'draft');
      const m1 = repo.commitAt(T0 + 200, 'm1');
      const m = repo.mergeAt(T0 + 600, 'feature', 'merge feature',
        { [TASK(id)]: elementText(id, 'in-progress') });
      assert.deepEqual(readVisits(repo.dir, m, []), sorted(repo, m, [
        visit(repo, id, 'task', 'draft', c1, c2, false),
        visit(repo, id, 'task', 'pending', c2, m1, true),
        visit(repo, id, 'task', 'draft', m1, m, false),
        visit(repo, id, 'task', 'backlog', b1, m, false),
        visit(repo, id, 'task', 'in-progress', m, null, false),
      ]));
    });
  });

  it('two lines entering one state make one visit, from the earliest entry', () => {
    withDatedRepo((repo) => {
      const id = 'task-001-a';
      repo.write(MEMORY, MEMORY_V1);
      repo.element(TASK(id), id, 'draft');
      const c1 = repo.commitAt(T0, 'c1');
      repo.element(TASK(id), id, 'pending');
      const c2 = repo.commitAt(T0 + 100, 'c2');
      repo.checkout('feature', true);
      repo.element(TASK(id), id, 'backlog');
      const b1 = repo.commitAt(T0 + 200, 'b1');
      repo.checkout('main');
      repo.element(TASK(id), id, 'backlog');
      const m1 = repo.commitAt(T0 + 300, 'm1');
      const m = repo.mergeAt(T0 + 400, 'feature', 'merge feature');
      repo.element(TASK(id), id, 'in-progress');
      const d1 = repo.commitAt(T0 + 500, 'd1');
      const visits = readVisits(repo.dir, d1, []);
      assert.deepEqual(visits, [
        visit(repo, id, 'task', 'draft', c1, c2, false),
        visit(repo, id, 'task', 'pending', c2, b1, true),
        visit(repo, id, 'task', 'backlog', b1, d1, false),
        visit(repo, id, 'task', 'in-progress', d1, null, false),
      ]);
      untouched(visits, [m1, m]);
    });
  });

  it('two commits in the same second: a visit of zero seconds, in topological order', () => {
    withDatedRepo((repo) => {
      const id = 'task-001-a';
      repo.write(MEMORY, MEMORY_V1);
      repo.element(TASK(id), id, 'draft');
      const c1 = repo.commitAt(T0, 'c1');
      repo.element(TASK(id), id, 'pending');
      const c2 = repo.commitAt(T0 + 100, 'c2');
      repo.element(TASK(id), id, 'backlog');
      const c3 = repo.commitAt(T0 + 100, 'c3');
      repo.element(TASK(id), id, 'in-progress');
      const c4 = repo.commitAt(T0 + 100, 'c4');
      assert.deepEqual(readVisits(repo.dir, c4, []), [
        visit(repo, id, 'task', 'draft', c1, c2, false),
        visit(repo, id, 'task', 'pending', c2, c3, true),
        visit(repo, id, 'task', 'backlog', c3, c4, false),
        visit(repo, id, 'task', 'in-progress', c4, null, false),
      ]);
    });
  });

  it('commits with no readable status: and the restoring commit are no transition', () => {
    withDatedRepo((repo) => {
      const id = 'task-001-a';
      repo.write(MEMORY, MEMORY_V1);
      repo.element(TASK(id), id, 'draft');
      const c1 = repo.commitAt(T0, 'c1');
      repo.element(TASK(id), id, 'pending');
      const c2 = repo.commitAt(T0 + 100, 'c2');
      repo.element(TASK(id), id, null);
      const c3 = repo.commitAt(T0 + 200, 'c3 no status');
      repo.write(TASK(id), `---\nid: ${id}\ntitle: "unterminated\n---\n\nBody.\n`);
      const c4 = repo.commitAt(T0 + 300, 'c4 broken frontmatter');
      repo.element(TASK(id), id, 'pending');
      const c5 = repo.commitAt(T0 + 400, 'c5 restored');
      repo.element(TASK(id), id, 'backlog');
      const c6 = repo.commitAt(T0 + 500, 'c6');
      const visits = readVisits(repo.dir, c6, []);
      assert.deepEqual(visits, [
        visit(repo, id, 'task', 'draft', c1, c2, false),
        visit(repo, id, 'task', 'pending', c2, c6, true),
        visit(repo, id, 'task', 'backlog', c6, null, false),
      ]);
      untouched(visits, [c3, c4, c5]);
    });
  });

  it("a merge with no readable status: takes its first parent's status, no transition", () => {
    withDatedRepo((repo) => {
      const id = 'task-001-a';
      repo.write(MEMORY, MEMORY_V1);
      repo.element(TASK(id), id, 'draft', BODY);
      const c1 = repo.commitAt(T0, 'c1');
      repo.element(TASK(id), id, 'pending', BODY);
      const c2 = repo.commitAt(T0 + 100, 'c2');
      repo.checkout('feature', true);
      repo.element(TASK(id), id, 'backlog', BODY);
      const b1 = repo.commitAt(T0 + 200, 'b1');
      repo.checkout('main');
      const edited = BODY.replace('three', 'THREE');
      repo.element(TASK(id), id, 'pending', edited);
      const m1 = repo.commitAt(T0 + 250, 'm1');
      repo.checkout('feature');
      const f = repo.mergeAt(T0 + 300, 'main', 'merge main into feature',
        { [TASK(id)]: elementText(id, null, edited) });
      repo.element(TASK(id), id, 'backlog', edited);
      const d1 = repo.commitAt(T0 + 400, 'd1 restored');
      repo.element(TASK(id), id, 'in-progress', edited);
      const d2 = repo.commitAt(T0 + 500, 'd2');
      const visits = readVisits(repo.dir, d2, []);
      assert.deepEqual(visits, [
        visit(repo, id, 'task', 'draft', c1, c2, false),
        visit(repo, id, 'task', 'pending', c2, b1, true),
        visit(repo, id, 'task', 'backlog', b1, d2, false),
        visit(repo, id, 'task', 'in-progress', d2, null, false),
      ]);
      untouched(visits, [m1, f, d1]);
    });
  });

  it('a deleted element: its last visit, ended by the deletion, dropped', () => {
    withDatedRepo((repo) => {
      const dl = 'dl-001-a';
      const t = 'task-001-a';
      repo.write(MEMORY, MEMORY_V1);
      repo.element(DL(dl), dl, 'draft');
      repo.element(TASK(t), t, 'draft');
      const c1 = repo.commitAt(T0, 'c1');
      repo.element(DL(dl), dl, 'pending');
      const c2 = repo.commitAt(T0 + 100, 'c2');
      repo.remove(DL(dl));
      const c3 = repo.commitAt(T0 + 200, 'c3 deleted');
      assert.deepEqual(readVisits(repo.dir, c3, []), [
        visit(repo, dl, 'decision-log', 'draft', c1, c2, false),
        visit(repo, t, 'task', 'draft', c1, null, false),
      ]);
    });
  });

  it('a gate read from the memory.yaml of its entering commit', () => {
    withDatedRepo((repo) => {
      const a = 'dl-001-a';
      const b = 'dl-002-b';
      repo.write(MEMORY, MEMORY_V1);
      repo.element(DL(a), a, 'draft');
      const c1 = repo.commitAt(T0, 'c1');
      repo.element(DL(a), a, 'pending');
      const c2 = repo.commitAt(T0 + 100, 'c2');
      repo.write(MEMORY, MEMORY_V2);
      repo.commitAt(T0 + 200, 'c3 memory v2');
      repo.element(DL(b), b, 'draft');
      const c4 = repo.commitAt(T0 + 300, 'c4');
      repo.element(DL(b), b, 'pending');
      const c5 = repo.commitAt(T0 + 400, 'c5');
      repo.element(DL(b), b, 'in-discussion');
      const c6 = repo.commitAt(T0 + 500, 'c6');
      repo.element(DL(a), a, 'approved');
      const c7 = repo.commitAt(T0 + 600, 'c7');
      assert.deepEqual(readVisits(repo.dir, c7, []), [
        visit(repo, a, 'decision-log', 'draft', c1, c2, false),
        visit(repo, a, 'decision-log', 'pending', c2, c7, true),
        visit(repo, a, 'decision-log', 'approved', c7, null, false),
        visit(repo, b, 'decision-log', 'draft', c4, c5, false),
        visit(repo, b, 'decision-log', 'pending', c5, c6, false),
        visit(repo, b, 'decision-log', 'in-discussion', c6, null, true),
      ]);
    });
  });

  it('a relabelling commit passed as the parameter: the visit continues under its last name', () => {
    withDatedRepo((repo) => {
      const a = 'dl-001-a';
      const b = 'dl-002-b';
      repo.write(MEMORY, MEMORY_V1);
      repo.element(DL(a), a, 'draft');
      const c1 = repo.commitAt(T0, 'c1');
      repo.element(DL(a), a, 'approved');
      const c2 = repo.commitAt(T0 + 100, 'c2');
      repo.element(DL(b), b, 'draft');
      const c3 = repo.commitAt(T0 + 200, 'c3');
      repo.write(MEMORY, MEMORY_V2);
      repo.element(DL(a), a, 'ready');
      const r = repo.commitAt(T0 + 300, 'relabel approved to ready');
      repo.element(DL(a), a, 'deprecated');
      const c5 = repo.commitAt(T0 + 400, 'c5');
      repo.element(DL(b), b, 'in-discussion');
      const c6 = repo.commitAt(T0 + 500, 'c6');
      const b2 = [
        visit(repo, b, 'decision-log', 'draft', c3, c6, false),
        visit(repo, b, 'decision-log', 'in-discussion', c6, null, true),
      ];
      assert.deepEqual(readVisits(repo.dir, c6, [r]), [
        visit(repo, a, 'decision-log', 'draft', c1, c2, false),
        visit(repo, a, 'decision-log', 'ready', c2, c5, false),
        visit(repo, a, 'decision-log', 'deprecated', c5, null, false),
        ...b2,
      ]);
      const unrelabelled = [
        visit(repo, a, 'decision-log', 'draft', c1, c2, false),
        visit(repo, a, 'decision-log', 'approved', c2, r, false),
        visit(repo, a, 'decision-log', 'ready', r, c5, false),
        visit(repo, a, 'decision-log', 'deprecated', c5, null, false),
        ...b2,
      ];
      assert.deepEqual(readVisits(repo.dir, c6, []), unrelabelled);
      // The default, the migration's three commits, names none of this repository's commits.
      assert.deepEqual(readVisits(repo.dir, c6), unrelabelled);
      assert.deepEqual(MIGRATION_RELABELLINGS, [
        '4b8cdf14176052ea0693236a3f8a08d54e447e90',
        '8ca6fc86bbf94909df75613b5167c103ebb53c00',
        'ee608a7675d7a1ac515cb538613a027007bdfb27',
      ]);
    });
  });

  it("sorts by type, then id, then the entering commit's topological order", () => {
    withDatedRepo((repo) => {
      repo.write(MEMORY, MEMORY_V1);
      repo.element(TASK('task-002-b'), 'task-002-b', 'draft');
      repo.element(DL('dl-002-b'), 'dl-002-b', 'draft');
      repo.write('docs/notes/note.md', elementText('note', 'draft'));
      const c1 = repo.commitAt(T0, 'c1');
      repo.element(TASK('task-001-a'), 'task-001-a', 'draft');
      repo.element(PLAN('plan-001-a'), 'plan-001-a', 'draft');
      repo.element(DL('dl-001-a'), 'dl-001-a', 'draft');
      const c2 = repo.commitAt(T0 + 100, 'c2');
      repo.element(TASK('task-002-b'), 'task-002-b', 'pending');
      repo.element(DL('dl-001-a'), 'dl-001-a', 'pending');
      const c3 = repo.commitAt(T0 + 200, 'c3');
      assert.deepEqual(readVisits(repo.dir, c3, []), [
        visit(repo, 'dl-001-a', 'decision-log', 'draft', c2, c3, false),
        visit(repo, 'dl-001-a', 'decision-log', 'pending', c3, null, true),
        visit(repo, 'dl-002-b', 'decision-log', 'draft', c1, null, false),
        visit(repo, 'plan-001-a', 'plan', 'draft', c2, null, false),
        visit(repo, 'task-001-a', 'task', 'draft', c2, null, false),
        visit(repo, 'task-002-b', 'task', 'draft', c1, c3, false),
        visit(repo, 'task-002-b', 'task', 'pending', c3, null, true),
      ]);
    });
  });
});

describe('summarize, formatHours, formatDays', () => {
  it('the median of an odd count, the 85th percentile by nearest rank, the maximum', () => {
    assert.deepEqual(summarize([5, 1, 3]),
      { count: 3, medianSeconds: 3, p85Seconds: 5, maxSeconds: 5 });
    assert.deepEqual(summarize([7]), { count: 1, medianSeconds: 7, p85Seconds: 7, maxSeconds: 7 });
  });

  it('the median of an even count is the mean of the two middle values', () => {
    assert.deepEqual(summarize([4, 1, 3, 2]),
      { count: 4, medianSeconds: 2.5, p85Seconds: 4, maxSeconds: 4 });
    assert.deepEqual(summarize([3600, 7200]),
      { count: 2, medianSeconds: 5400, p85Seconds: 7200, maxSeconds: 7200 });
  });

  it('the nearest rank is the smallest rank covering 85%, exact at 20 and 100 values', () => {
    const twenty = Array.from({ length: 20 }, (_, i) => 20 - i);
    assert.equal(summarize(twenty).p85Seconds, 17);
    assert.equal(summarize(twenty).medianSeconds, 10.5);
    const hundred = Array.from({ length: 100 }, (_, i) => (i * 37) % 100 + 1);
    assert.equal(summarize(hundred).p85Seconds, 85);
    assert.equal(summarize(hundred).maxSeconds, 100);
    assert.equal(summarize([10, 20, 30, 40, 50, 60, 70]).p85Seconds, 60);
    assert.equal(summarize([10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110]).p85Seconds, 100);
  });

  it('hours with one decimal, rounded half up from integer seconds', () => {
    assert.equal(formatHours(0), '0.0');
    assert.equal(formatHours(179), '0.0');
    assert.equal(formatHours(180), '0.1');
    assert.equal(formatHours(540), '0.2');
    assert.equal(formatHours(5400), '1.5');
    assert.equal(formatHours(8099), '2.2');
    assert.equal(formatHours(8100), '2.3');
    assert.equal(formatHours(36000), '10.0');
    assert.equal(formatHours(1234567), '342.9');
  });

  it('days with one decimal, rounded half up from integer seconds', () => {
    assert.equal(formatDays(0), '0.0');
    assert.equal(formatDays(4319), '0.0');
    assert.equal(formatDays(4320), '0.1');
    assert.equal(formatDays(21600), '0.3');
    assert.equal(formatDays(99360), '1.2');
    assert.equal(formatDays(864000), '10.0');
    assert.equal(formatDays(864001), '10.0');
  });
});

const sha = (n: number): string => n.toString(16).padStart(40, '0');

function mk(id: string, type: string, state: string, enter: number, enterTime: number,
  leave: number | null, leaveTime: number | null, gated: boolean): Visit {
  return { id, type, state, enter: sha(enter), enterTime,
    leave: leave === null ? null : sha(leave), leaveTime, gated };
}

function row(v: Visit, seconds: number, counted: boolean): VisitRow {
  return { ...v, seconds, counted };
}

function srow(type: string, state: string, count: number, medianSeconds: number,
  p85Seconds: number, maxSeconds: number): StateRow {
  return { type, state, count, medianSeconds, p85Seconds, maxSeconds };
}

const range = (from: number, to: number): Set<string> => new Set(
  Array.from({ length: to - from + 1 }, (_, i) => sha(from + i)));

/** Only the rows with a counted visit: whether an empty row is listed is not ruled. */
const counted = (rows: StateRow[]): StateRow[] => rows.filter((r) => r.count > 0);

describe('computeMeasures', () => {
  const U = T0 + 1_000_000;

  it('counts a visit with its whole duration when its leaving commit is in the range', () => {
    const p1 = mk('plan-001', 'plan', 'active', 18, T0 + 20000, 19, T0 + 23600, false);
    const p2 = mk('plan-001', 'plan', 'done', 19, T0 + 23600, null, null, false);
    const a = mk('task-001', 'task', 'pending', 1, T0, 11, T0 + 7200, true);
    const e = mk('task-001', 'task', 'backlog', 11, T0 + 7200, 15, T0 + 7800, false);
    const b = mk('task-002', 'task', 'pending', 2, T0, 3, T0 + 3600, true);
    const c = mk('task-003', 'task', 'pending', 12, T0 + 10000, 13, T0 + 11800, true);
    const d = mk('task-004', 'task', 'in-review', 14, U - 18000, null, null, true);
    const f = mk('task-005', 'task', 'backlog', 16, U - 100, null, null, false);
    const g = mk('task-006', 'task', 'in-review', 17, U - 50, null, null, false);
    const report = computeMeasures({
      visits: [p1, p2, a, e, b, c, d, f, g], inRange: range(11, 20), since: sha(10),
      until: sha(99), untilTime: U, types: TYPES,
    });
    assert.equal(report.since, sha(10));
    assert.equal(report.until, sha(99));
    assert.deepEqual(counted(report.states), [
      srow('plan', 'active', 1, 3600, 3600, 3600),
      srow('task', 'pending', 2, 4500, 7200, 7200),
      srow('task', 'backlog', 1, 600, 600, 600),
    ]);
    assert.deepEqual(counted(report.gates), [srow('task', 'pending', 2, 4500, 7200, 7200)]);
    // Held: the last status gated in until's memory.yaml (task-006's gate is of until, not of
    // its entering commit), the wait measured to until's time.
    assert.deepEqual(report.held, [
      { id: 'task-004', type: 'task', state: 'in-review', enter: sha(14), seconds: 18000 },
      { id: 'task-006', type: 'task', state: 'in-review', enter: sha(17), seconds: 50 },
    ]);
    assert.deepEqual(report.visits, [
      row(p1, 3600, true), row(p2, U - T0 - 23600, false),
      row(a, 7200, true), row(e, 600, true), row(b, 3600, false), row(c, 1800, true),
      row(d, 18000, false), row(f, 100, false), row(g, 50, false),
    ]);
  });

  it('with no since, every visit left before until counts', () => {
    const a = mk('task-001', 'task', 'pending', 1, T0, 2, T0 + 60, true);
    const report = computeMeasures({
      visits: [a], inRange: range(1, 9), since: null, until: sha(9), untilTime: U, types: TYPES,
    });
    assert.equal(report.since, null);
    assert.deepEqual(report.visits, [row(a, 60, true)]);
    assert.deepEqual(counted(report.gates), [srow('task', 'pending', 1, 60, 60, 60)]);
  });

  it('a type with no gates: in the per-state rows, never in the gates nor held', () => {
    const p1 = mk('plan-001', 'plan', 'draft', 1, T0, 2, T0 + 120, false);
    const p2 = mk('plan-001', 'plan', 'active', 2, T0 + 120, null, null, false);
    const report = computeMeasures({
      visits: [p1, p2], inRange: range(1, 9), since: null, until: sha(9), untilTime: U,
      types: TYPES,
    });
    assert.deepEqual(counted(report.states), [srow('plan', 'draft', 1, 120, 120, 120)]);
    assert.ok(report.gates.every((r) => r.type !== 'plan'), JSON.stringify(report.gates));
    assert.deepEqual(report.held, []);
  });

  it("orders types by name, states by their type's sequence then others by name, held by id", () => {
    const visits = [
      mk('dl-001', 'decision-log', 'pending', 1, T0, 2, T0 + 10, true),
      mk('dl-003', 'decision-log', 'pending', 3, T0, null, null, true),
      mk('plan-001', 'plan', 'active', 4, T0, 5, T0 + 20, false),
      mk('task-001', 'task', 'draft', 6, T0, 7, T0 + 30, false),
      mk('task-001', 'task', 'pending', 7, T0 + 30, 8, T0 + 70, true),
      mk('task-001', 'task', 'deprecated', 8, T0 + 70, 9, T0 + 120, false),
      mk('task-001', 'task', 'done', 9, T0 + 120, 10, T0 + 180, false),
      mk('task-001', 'task', 'abandoned', 10, T0 + 180, 11, T0 + 250, false),
      mk('task-001', 'task', 'draft', 11, T0 + 250, null, null, false),
      mk('task-002', 'task', 'pending', 12, T0 + 300, null, null, true),
      mk('task-009', 'task', 'in-review', 13, T0 + 400, null, null, true),
    ];
    const report = computeMeasures({
      visits, inRange: range(1, 20), since: null, until: sha(20), untilTime: T0 + 1000,
      types: TYPES,
    });
    assert.deepEqual(counted(report.states).map((r) => `${r.type} ${r.state}`), [
      'decision-log pending', 'plan active', 'task draft', 'task pending', 'task done',
      'task abandoned', 'task deprecated',
    ]);
    assert.deepEqual(counted(report.gates).map((r) => `${r.type} ${r.state}`),
      ['decision-log pending', 'task pending']);
    assert.deepEqual(report.held.map((h) => [h.id, h.seconds]),
      [['dl-003', 1000], ['task-002', 700], ['task-009', 600]]);
  });

  it("the SLE: tasks done in the range, from their first in-progress, on exact seconds", () => {
    const visits = [
      mk('task-101', 'task', 'in-progress', 41, T0, 51, T0 + 864000, false),
      mk('task-101', 'task', 'done', 51, T0 + 864000, null, null, false),
      mk('task-103', 'task', 'in-progress', 44, T0, 45, T0 + 100, false),
      mk('task-103', 'task', 'backlog', 45, T0 + 100, 46, T0 + 500000, false),
      mk('task-103', 'task', 'in-progress', 46, T0 + 500000, 53, T0 + 864050, false),
      mk('task-103', 'task', 'done', 53, T0 + 864050, null, null, false),
      mk('task-104', 'task', 'in-progress', 47, T0, 30, T0 + 1000, false),
      mk('task-104', 'task', 'done', 30, T0 + 1000, null, null, false),
      mk('task-105', 'task', 'in-progress', 48, T0 + 700000, 54, T0 + 800000, false),
      mk('task-105', 'task', 'done', 54, T0 + 800000, null, null, false),
    ];
    const report = computeMeasures({
      visits, inRange: range(51, 59), since: sha(50), until: sha(99), untilTime: T0 + 2_000_000,
      types: TYPES,
    });
    assert.deepEqual(report.sle, {
      thresholdSeconds: 864000, target: 0.85, count: 3, within: 2, share: 2 / 3,
      over: [{ id: 'task-103', seconds: 864050 }],
    });
  });

  it('the SLE threshold: one second over 10 days is over; no task, no share', () => {
    const over = computeMeasures({
      visits: [
        mk('task-102', 'task', 'in-progress', 61, T0, 62, T0 + 864001, false),
        mk('task-102', 'task', 'done', 62, T0 + 864001, null, null, false),
      ],
      inRange: range(62, 62), since: sha(61), until: sha(62), untilTime: T0 + 864001,
      types: TYPES,
    });
    assert.deepEqual(over.sle, {
      thresholdSeconds: 864000, target: 0.85, count: 1, within: 0, share: 0,
      over: [{ id: 'task-102', seconds: 864001 }],
    });
    const none = computeMeasures({
      visits: [], inRange: range(1, 1), since: null, until: sha(1), untilTime: T0, types: TYPES,
    });
    assert.deepEqual(none.sle,
      { thresholdSeconds: 864000, target: 0.85, count: 0, within: 0, share: null, over: [] });
  });
});

/** A small history: task-001 to backlog, dl-001 held in pending, an unrelated last commit. */
function history(repo: DatedRepo): string[] {
  repo.write(MEMORY, MEMORY_V1);
  repo.element(TASK('task-001-a'), 'task-001-a', 'draft');
  const c1 = repo.commitAt(T0, 'c1');
  repo.element(TASK('task-001-a'), 'task-001-a', 'pending');
  const c2 = repo.commitAt(T0 + 3600, 'c2');
  repo.element(TASK('task-001-a'), 'task-001-a', 'backlog');
  const c3 = repo.commitAt(T0 + 7200, 'c3');
  repo.element(DL('dl-001-a'), 'dl-001-a', 'draft');
  const c4 = repo.commitAt(T0 + 10800, 'c4');
  repo.element(DL('dl-001-a'), 'dl-001-a', 'pending');
  const c5 = repo.commitAt(T0 + 14400, 'c5');
  repo.write('README.md', 'x\n');
  const c6 = repo.commitAt(T0 + 18000, 'c6');
  return [c1, c2, c3, c4, c5, c6];
}

interface JsonVisit {
  id: string; type: string; state: string; enter: string; leave: string | null;
  seconds: number; gated: boolean; counted: boolean;
}

function parse(stdout: string | undefined): Record<string, unknown> {
  return JSON.parse(stdout ?? '') as Record<string, unknown>;
}

/** The fields criterion 4 names for each visit. */
function visitFields(json: Record<string, unknown>): JsonVisit[] {
  return (json['visits'] as JsonVisit[]).map((v) => ({
    id: v.id, type: v.type, state: v.state, enter: v.enter, leave: v.leave,
    seconds: v.seconds, gated: v.gated, counted: v.counted,
  }));
}

describe('npm run measures', () => {
  it('defaults: since the root, until HEAD, Markdown; exit 0 with nothing on stderr', () => {
    withDatedRepo((repo) => {
      history(repo);
      const plain = runMeasures([], repo.dir);
      assert.equal(plain.code, 0, plain.stderr);
      assert.equal(plain.stderr ?? '', '');
      assert.ok((plain.stdout ?? '') !== '');
      const explicit = runMeasures(['--until', 'HEAD', '--format', 'md'], repo.dir);
      assert.equal(explicit.code, 0, explicit.stderr);
      assert.equal(plain.stdout, explicit.stdout);
    });
  });

  it("the JSON: the range's shas, the rows, the SLE, the held elements and the visits", () => {
    withDatedRepo((repo) => {
      const [c1, c2, c3, c4, c5, c6] = history(repo) as [string, string, string, string, string,
        string];
      const outcome = runMeasures(['--format', 'json'], repo.dir);
      assert.equal(outcome.code, 0, outcome.stderr);
      const json = parse(outcome.stdout);
      assert.equal(json['since'], null);
      assert.equal(json['until'], c6);
      assert.ok(Array.isArray(json['states']));
      assert.ok(Array.isArray(json['gates']));
      assert.equal(typeof json['sle'], 'object');
      assert.deepEqual(json['held'], [
        { id: 'dl-001-a', type: 'decision-log', state: 'pending', enter: c5, seconds: 3600 },
      ]);
      assert.deepEqual(visitFields(json), [
        { id: 'dl-001-a', type: 'decision-log', state: 'draft', enter: c4, leave: c5,
          seconds: 3600, gated: false, counted: true },
        { id: 'dl-001-a', type: 'decision-log', state: 'pending', enter: c5, leave: null,
          seconds: 3600, gated: true, counted: false },
        { id: 'task-001-a', type: 'task', state: 'draft', enter: c1, leave: c2,
          seconds: 3600, gated: false, counted: true },
        { id: 'task-001-a', type: 'task', state: 'pending', enter: c2, leave: c3,
          seconds: 3600, gated: true, counted: true },
        { id: 'task-001-a', type: 'task', state: 'backlog', enter: c3, leave: null,
          seconds: 10800, gated: false, counted: false },
      ]);
    });
  });

  it("--since and --until: the range's full shas, open visits measured to until's time", () => {
    withDatedRepo((repo) => {
      const [c1, c2, c3, c4, c5] = history(repo) as [string, string, string, string, string];
      const outcome = runMeasures(
        ['--since', c3.slice(0, 10), '--until', c5, '--format', 'json'], repo.dir);
      assert.equal(outcome.code, 0, outcome.stderr);
      const json = parse(outcome.stdout);
      assert.equal(json['since'], c3);
      assert.equal(json['until'], c5);
      assert.deepEqual(visitFields(json), [
        { id: 'dl-001-a', type: 'decision-log', state: 'draft', enter: c4, leave: c5,
          seconds: 3600, gated: false, counted: true },
        { id: 'dl-001-a', type: 'decision-log', state: 'pending', enter: c5, leave: null,
          seconds: 0, gated: true, counted: false },
        { id: 'task-001-a', type: 'task', state: 'draft', enter: c1, leave: c2,
          seconds: 3600, gated: false, counted: false },
        { id: 'task-001-a', type: 'task', state: 'pending', enter: c2, leave: c3,
          seconds: 3600, gated: true, counted: false },
        { id: 'task-001-a', type: 'task', state: 'backlog', enter: c3, leave: null,
          seconds: 7200, gated: false, counted: false },
      ]);
    });
  });

  it('the Markdown: per state, per gate, the SLE, the held elements, in this order', () => {
    withDatedRepo((repo) => {
      history(repo);
      const outcome = runMeasures([], repo.dir);
      assert.equal(outcome.code, 0, outcome.stderr);
      const lines = (outcome.stdout ?? '').split('\n');
      const heading = (test: (line: string) => boolean): number =>
        lines.findIndex((line) => line.startsWith('#') && test(line));
      const state = heading((l) => /state/i.test(l) && !/gate/i.test(l));
      const gate = heading((l) => /gate/i.test(l));
      const sle = heading((l) => /SLE/.test(l));
      const held = heading((l) => /held/i.test(l));
      assert.ok(state >= 0 && gate > state && sle > gate && held > sle,
        `sections at ${state}, ${gate}, ${sle}, ${held}:\n${outcome.stdout ?? ''}`);
      assert.ok(lines.slice(held).some((line) => line.includes('dl-001-a')), outcome.stdout);
    });
  });

  it('is deterministic: two runs over one range print the same bytes', () => {
    withDatedRepo((repo) => {
      const [, , c3] = history(repo) as [string, string, string];
      for (const args of [[], ['--format', 'json'], ['--since', c3, '--format', 'json']]) {
        const first = runMeasures(args, repo.dir);
        const second = runMeasures(args, repo.dir);
        assert.equal(first.code, 0, first.stderr);
        assert.equal(first.stdout, second.stdout);
      }
    });
  });

  it('exits 3 on a bad argument, with an error on stderr and no report', () => {
    withDatedRepo((repo) => {
      history(repo);
      for (const args of [['--bogus'], ['--format', 'xml'], ['--since'], ['--until'],
        ['--format'], ['extra']]) {
        const outcome = runMeasures(args, repo.dir);
        assert.equal(outcome.code, 3, args.join(' '));
        assert.ok((outcome.stderr ?? '') !== '', args.join(' '));
        assert.equal(outcome.stdout ?? '', '', args.join(' '));
      }
    });
  });

  it('exits 2 on a revision git cannot resolve, with an error on stderr and no report', () => {
    withDatedRepo((repo) => {
      history(repo);
      for (const args of [['--until', 'nope'], ['--since', 'nope']]) {
        const outcome = runMeasures(args, repo.dir);
        assert.equal(outcome.code, 2, args.join(' '));
        assert.ok((outcome.stderr ?? '') !== '', args.join(' '));
        assert.equal(outcome.stdout ?? '', '', args.join(' '));
      }
    });
  });
});
