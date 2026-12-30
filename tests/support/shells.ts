import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';

import { blocksOf } from './conversation-project';

// The conversation's ready commands, pasted in the shells they are for (spec-005 §6.5): a stand-in
// for `wingfoil` says what each shell gave it.

/** The POSIX shells this machine has. */
export const SHELLS = ['sh', 'bash', 'zsh'].filter((name) =>
  spawnSync(name, ['-c', 'exit 0']).status === 0);

const bin = mkdtempSync(join(tmpdir(), 'conversation-shell-'));
process.on('exit', () => rmSync(bin, { recursive: true, force: true }));
writeFileSync(join(bin, 'wingfoil'), '#!/bin/sh\nprintf \'%s\\0\' "$@"\n');
chmodSync(join(bin, 'wingfoil'), 0o755);

/** What `wingfoil` is given by a command pasted in each shell: the same in all of them. */
export function pasted(command: string): string[] {
  assert.doesNotMatch(command, /[\r\n]/, 'one line');
  const seen = SHELLS.map((shell) => {
    const cwd = mkdtempSync(join(bin, 'cwd-'));
    // On its input, as a paste is: a command near the limit is no argument of the shell's own.
    const result = spawnSync(shell, [], { cwd, input: `${command}\n`, encoding: 'utf8',
      env: { PATH: [bin, process.env['PATH'] ?? ''].join(delimiter), HOME: cwd } });
    assert.equal(result.status, 0, `${shell}: ${result.stderr}`);
    assert.equal(result.stderr, '', shell);
    return result.stdout.split('\0').slice(0, -1);
  });
  for (const each of seen) assert.deepEqual(each, seen[0]);
  return seen[0] ?? [];
}

export const SHELL_WORDS = 'for a POSIX shell (sh, bash, zsh)';

/** The command of a reply: under its heading, for a POSIX shell, before the script's words. */
export function commandOf(reply: string, place: string): string {
  const { blocks, words } = blocksOf(reply);
  assert.ok(reply.trimStart().startsWith('### Command\n'), reply.slice(0, 200));
  assert.ok(words.includes(SHELL_WORDS), words);
  assert.ok(words.includes(place), words);
  const [block] = blocks;
  assert.ok(block !== undefined, 'a block');
  const longest = Math.max(0, ...(block.text.match(/`+/g) ?? []).map((run) => run.length));
  assert.ok(block.fence > longest, 'the fence is longer than any run inside');
  return block.text;
}
