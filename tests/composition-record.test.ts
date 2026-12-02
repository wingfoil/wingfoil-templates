// task-115 (plan-094, task-114 criterion 6): this repository's committed configuration matches
// its packs' composition plus the additions and overrides composition.yaml records (dl-055 A2).
// It reads the packs' tags, which the CI fetches (`fetch-tags: true`).
import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';

import { runCheckComposition } from '../src/check-composition';
import { REPO_ROOT } from './support/paths';

describe('composition.yaml (task-115)', () => {
  it('records this repository\'s configuration: check:composition exits 0', () => {
    const result = runCheckComposition([], { cwd: REPO_ROOT });
    assert.equal(result.code, 0, result.lines.join('\n'));
    assert.equal(result.lines.at(-1), 'check:composition: 5 packs, the configuration matches');
  });
});
