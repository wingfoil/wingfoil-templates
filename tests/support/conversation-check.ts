// What the two files of the push check's tests share (task-136, block (c)): projects used by one
// case after another, and the cases themselves, each from the commits an agent hands over.

import { strict as assert } from 'node:assert';
import { after, it } from 'node:test';

import { blocksOf, elementPath, ended, ledgerPath, TASK } from './conversation-project';
import type { JobRun } from './conversation-project';
import {
  discarded, failuresIn, FROM_REPOSITORY, Pool, pushed, runLog, under,
} from './conversation-run';
import type { Asked, Change, Commit, Handover } from './conversation-run';

export const working = new Pool({ state: 'in-progress' });
export const reviewed = new Pool({ state: 'in-review' });
after(async () => {
  await working.dispose();
  await reviewed.dispose();
});

export const ELEMENT = elementPath(TASK);
export const LEDGER = ledgerPath(TASK);
export const LOG = runLog(TASK);
export const PROTECTED = '.github/new.yml';
export const DNA = '.wingfoil/dna.yaml';

/** A good answer, then `commits`: handed over and discarded for `rule` alone, at each of them. */
export function refuses(name: string, rule: number, commits: Commit[] | ((hands: Handover) =>
Promise<unknown>), { pool = working, files }: { pool?: Pool; files?: string[] } = {}): void {
  it(`refused: ${name}`, () => pool.use(async (asked) => {
    const hands = asked.hands();
    await hands.answer();
    if (typeof commits === 'function') await commits(hands);
    else for (const commit of commits) await hands.commit(commit);
    const reply = await discarded(asked, await hands.published(), rule);
    if (typeof commits !== 'function') {
      assert.deepEqual([...new Set(failuresIn(reply).map(({ commit }) => commit))].sort(),
        hands.commits.slice(1).sort(), 'the commits it names');
    }
    if (files !== undefined) {
      const { blocks, words } = blocksOf(reply);
      const listed = under(blocks, FROM_REPOSITORY);
      for (const file of files) {
        assert.ok(listed.includes(file), `${file} not in:\n${listed}`);
        assert.ok(!words.includes(file), 'never in a sentence');
      }
    }
  }));
}

/** The same, pushed as it is. */
export function passes(name: string, commits: Commit[], pool = working): void {
  it(`passes: ${name}`, () => pool.use(async (asked) => {
    const hands = asked.hands();
    await hands.answer();
    for (const commit of commits) await hands.commit(commit);
    await pushed(asked, await hands.published(), hands.head);
  }));
}

/** The ledger's one commit is this, and nothing else is handed over. */
export function ledgerCase(name: string, text: (asked: Asked) => string | Buffer): void {
  it(`refused: ${name}`, () => working.use(async (asked) => {
    const hands = asked.hands();
    await hands.ledger(text(asked));
    const reply = await discarded(asked, await hands.published(), 11);
    assert.deepEqual(failuresIn(reply), [{ rule: 11, commit: hands.head }]);
  }));
}

export const file = (path: string, change: Change = 'A line.\n'): Commit =>
  ({ files: { [path]: change } });

/** The job ended with `status`: nothing posted, nothing pushed. */
export async function untouched(asked: Asked, job: JobRun, status: number): Promise<void> {
  ended(job, status);
  assert.deepEqual(asked.world.posted(), []);
  assert.equal(await asked.world.head(), asked.base);
}
