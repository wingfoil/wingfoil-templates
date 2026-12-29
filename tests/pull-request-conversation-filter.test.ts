// task-136 (plan-125), block (b): `filter`, the listener's first job (spec-005 §3.3, §5, §6.1 …
// §6.3; the task's Design, D3 … D5). Each case runs the step as the workflow file writes it, on an
// event of the fake forge. A drop is exit 0 with the three outputs empty.
import { strict as assert } from 'node:assert';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';

import {
  ASK, BRANCH, CONCURRENCY, DEFAULT_TOKEN, DEV, ended, gitAt, LEAD, LISTENER, mark, member, mention,
  nothingLong, OTHER, STRANGER, TASK, trust, TRUNK, withWorld, World,
} from './support/conversation-project';
import type { JobRun, WorldOptions } from './support/conversation-project';
import type { FakeReview } from './support/fake-forge';
import {
  gateRunEvent, issueCommentEvent, plainIssueCommentEvent, reviewRunEvent,
} from './support/fake-forge-events';
import type { EventPayload } from './support/fake-forge-events';

const OUTPUTS = ['number', 'kind', 'source'];
const outputs = (job: JobRun): string[] => OUTPUTS.map((name) => job.output(name));

function heard(job: JobRun, number: number, kind: string, id: number): void {
  ended(job);
  assert.deepEqual(outputs(job), [String(number), kind, String(id)]);
}

function drop(job: JobRun): void {
  ended(job);
  assert.deepEqual(outputs(job), ['', '', '']);
}

const run = (payload: EventPayload): Record<string, unknown> =>
  payload['workflow_run'] as Record<string, unknown>;

describe('the fixture itself (it passes before the script is written)', () => {
  it('is a project of the pinned WingFoil, its item at the state the case gives', async () => {
    await withWorld({ state: 'in-progress' }, async (world) => {
      assert.match(await world.at('show', `${BRANCH}:docs/memory/task/${TASK}.md`),
        /^status: in-progress$/m);
      assert.match(await world.at('show', `${TRUNK}:.wingfoil/dna.yaml`), /adapter: fake/);
      assert.notEqual(await world.at('show', `${TRUNK}:.github/wingfoil-members.json`),
        await world.at('show', 'main:.github/wingfoil-members.json'));
      assert.equal(world.forge.readPull(world.pull).headRefOid, await world.head());
    });
  });
});

describe('what filter hears', { concurrency: CONCURRENCY }, () => {
  let world: World;
  before(async () => { world = await World.make(); });
  after(() => world.dispose());

  it('a member\'s mention: the pull request, its kind and its id', async () => {
    const comment = world.comment(ASK);
    heard(await world.filterComment(comment), world.pull, 'comment', comment.id);
  });

  it('another member\'s command', async () => {
    const comment = world.comment('/wf park a reason', DEV);
    heard(await world.filterComment(comment), world.pull, 'comment', comment.id);
  });

  it('the token goes to gh alone, in its environment, and git runs without it', async () => {
    const job = await world.filterComment(world.comment(ASK));
    ended(job);
    const gh = job.calls.filter((call) => call.program === 'gh');
    assert.ok(gh.length > 0);
    for (const { program, args, env } of job.calls) {
      assert.ok(!args.join('\n').includes(DEFAULT_TOKEN), `${program}: an argument`);
      const holding = Object.keys(env).filter((key) => env[key]?.includes(DEFAULT_TOKEN));
      assert.deepEqual(holding, program === 'gh' ? ['GH_TOKEN'] : [], program);
      assert.equal(env['GIT_LFS_SKIP_SMUDGE'], '1', program);
    }
    assert.ok(job.calls.every((call) => call.program !== 'wingfoil'));
  });

  it('a text near the forge\'s limit in three-byte characters, never in an argument', async () => {
    const comment = world.comment(mention('\u20ac'.repeat(65_000)));
    const job = await world.filterComment(comment);
    heard(job, world.pull, 'comment', comment.id);
    nothingLong(job);
  });

  it('prints none of the comment\'s text', async () => {
    const job = await world.filterComment(world.comment(mention('\n::warning::zebra-words')));
    ended(job);
    assert.doesNotMatch(job.stdout + job.stderr, /zebra-words|::warning::/);
  });

  it('does nothing at a second attempt', async () => {
    const job = await world.filterComment(world.comment(ASK), { attempt: 2 });
    assert.deepEqual(outputs(job), ['', '', '']);
    assert.deepEqual(job.calls.filter((call) => call.program === 'gh'), []);
  });
});

describe('a comment\'s forms (spec-005 §6.3)', { concurrency: CONCURRENCY }, () => {
  let world: World;
  before(async () => { world = await World.make(); });
  after(() => world.dispose());
  const at = `@${LISTENER.login}`;

  const asks: Record<string, string> = {
    'a mention alone': at,
    'a mention in another case': '@Kittiwake-LISTENER, why?',
    'a mention inside a sentence': `Tell me, ${at}: why?`,
    'a mention in brackets': `(${at})`,
    'a mention at a sentence\'s end': `I ask ${at}.`,
    'a mention after a quoted line': `> an old line\n\n${at} why?`,
    'a mention after a closed code block': `\`\`\`\ncode\n\`\`\`\n${at} why?`,
    'a mention after a code span': `\`code\` ${at} why?`,
    'a mention after an HTML comment': `<!-- a note --> ${at} why?`,
    'a mention on a second line, after CRLF': `Hello.\r\n${at} why?`,
    'a mention right after the end of an HTML comment on more lines':
      `<!--\na note\n--> ${at} why?`,
    'a mention after a code span that holds <!--': `\`<!--\` ${at} why?`,
    'a mention between two backticks a blank line parts': `a \` b\n\n${at} why \` c`,
    'a mention on an indented line that goes on with a paragraph': `Hello.\n    ${at} why?`,
    'a mention after a quoted line in a list item': `- > an old line\n\n${at} please`,
    'a mention after a heading': `# A title\n${at} why?`,
    'a mention after a code block closed in a list item':
      `- \`\`\`\n  code\n  \`\`\`\n\n${at} please`,
    'a mention after a code block closed in a numbered item':
      `1. \`\`\`\n   code\n   \`\`\`\n\n${at} please`,
    'a mention in a numbered item\'s second paragraph': `1.  a\n\n    ${at} please`,
    'a mention in an item\'s paragraph after its inner list':
      `1.  a\n    - b\n\n    ${at} please`,
    'a mention in an item\'s paragraph that a tab indents': `- a\n\n\t${at} please`,
    'a mention after a > too far in to quote': `a\n    > ${at} please`,
    'a mention between two backticks two items part': `- a \` b\n- ${at} please \` c`,
    'a mention in an item\'s second paragraph, a tab after the marker':
      `-\tfirst\n\n\t${at} please`,
    'a mention in a numbered item\'s second paragraph, a tab after the marker':
      `1.\tfirst\n\n\t${at} please`,
    'a mention after a paragraph that holds a <!-- never closed':
      `Use <!-- here.\n\n${at} please`,
    'a mention after an item that holds a <!-- never closed': `- see <!-- x\n- ${at} please`,
    'a mention on an indented line under === with no title': `===\n    ${at} why?`,
    'a mention under a marker with spaces after it and no text': `1.   \n    ${at} please`,
    'a mention between two backticks a heading\'s end parts': `# a \` b\n${at} \` c`,
    'a mention after a code block that its item\'s end closes': `- \`\`\`\n${at} why?`,
    'a mention less than four spaces into an item whose marker is alone': `-\n     ${at} why?`,
    'a mention in the outer item, after a code block of the inner one':
      `- - \`\`\`\n  ${at} why?`,
    'a command': '/wf bug a text',
    'a command alone': '/wf',
    'a command with an unknown verb': '/wf dance',
    'a command that mentions the listener': `/wf dl ${at} said so`,
  };
  for (const [name, body] of Object.entries(asks)) {
    it(`heard: ${name}`, async () => {
      const comment = world.comment(body);
      heard(await world.filterComment(comment), world.pull, 'comment', comment.id);
    });
  }

  const silent: Record<string, string> = {
    'a comment that asks nothing': 'Looks good.',
    'the login without its @': `${LISTENER.login} is a bot`,
    'a longer login': `${at}-two why?`,
    'a login that ends with it': `@the-${LISTENER.login} why?`,
    'an email': `write to someone${at} now`,
    'a path': `see packages/${at}/readme`,
    'a scoped path': `see ${at}/readme`,
    'a quoted line': `> ${at} why?`,
    'a quoted line, indented': `  > ${at} why?`,
    'a code block': `\`\`\`\n${at} why?\n\`\`\``,
    'an indented code block': `Hello.\n\n    ${at} why?`,
    'a code block with tildes': `~~~\n${at} why?\n~~~`,
    'a code block never closed': `\`\`\`\n${at} why?`,
    'a code block that holds a shorter fence': `\`\`\`\`\n\`\`\`\n${at} why?\n\`\`\`\``,
    'a code span': `look at \`${at} why\` there`,
    'a code span of two backticks': `look at \`\` a \` ${at} \`\` there`,
    'an HTML comment': `<!-- ${at} why? --> Hello.`,
    'an HTML comment on more lines': `<!--\n${at} why?\n-->\nHello.`,
    'a file\'s name': `see ${at}.md there`,
    'a code block in a list item': `- \`\`\`\n  ${at} why?\n  \`\`\``,
    'a code block in a numbered item': `1. \`\`\`\n   ${at} why?\n   \`\`\``,
    'an indented code block right after a heading': `# A title\n    ${at} why?`,
    'an indented code block right after a rule': `Hello.\n\n***\n    ${at} why?`,
    'an indented code block right after a closed one':
      `Hello.\n\`\`\`\ncode\n\`\`\`\n    ${at} why?`,
    'a quoted line in a list item': `- > ${at} why?`,
    'a quoted line in a numbered item': `1. > ${at} why?`,
    'an indented code block in an item, two tabs after the marker': `-\t\t${at} why?`,
    'a code block in an item, a tab after the marker': `-\t~~~\n\t${at} why?\n\t~~~`,
    'a quoted line in an item, a tab after the marker': `-\t> ${at} why?`,
    'an HTML comment that starts its line, never closed': `<!-- a note\n\n${at} why?`,
    'an HTML comment inside a sentence, closed on the next line':
      `Hello <!-- a note\n${at} why? --> there.`,
    'a code span after a <!-- never closed': `Use <!-- here, \`${at} why\` there.`,
    'an indented code block right after a title underlined with ===':
      `Title\n===\n    ${at} why?`,
    'an indented code block right after an HTML comment': `<!-- x -->\n    ${at} why?`,
    'a code block that a tab indents, right after a rule of asterisks': `* * *\n\t${at} why?`,
    'an indented code block after an item whose code block its end closes':
      `1.   a\n     \`\`\`\n    ${at} why?`,
    'an indented code block on its item\'s own line': `-     ${at} why?`,
    'an indented code block after an item with no text': `  1. \n \t${at} why?`,
    'an indented code block in an item right after a paragraph': `a\n-     ${at} why?`,
    'a code span after another': `\` \` \` ${at} why \``,
    'a command\'s word and a line break': '/wf\npark a reason',
    'a command\'s word and a tab': '/wf\tpark a reason',
    'a command not at the first character': ' /wf park a reason',
    'a command on the second line': 'Hello.\n/wf park a reason',
    'a longer word than the command': '/wfx park',
    'the command in capitals': '/WF park a reason',
  };
  for (const [name, body] of Object.entries(silent)) {
    it(`dropped: ${name}`, async () => {
      drop(await world.filterComment(world.comment(body)));
    });
  }
});

describe('a comment\'s text takes no time to speak of', { concurrency: CONCURRENCY }, () => {
  let world: World;
  before(async () => { world = await World.make(); });
  after(() => world.dispose());
  // The forge's limit, and sixteen times it, where a cost that grows with the square of the length
  // goes well past the time allowed; one that grows with the length stays far from it on a slow
  // machine too.
  const LIMIT = 65_536;
  const LONG = 16 * LIMIT;
  const ALLOWED = 10_000;
  const filled = (piece: string, length: number): string =>
    piece.repeat(Math.ceil(length / piece.length)).slice(0, length);
  /** One backtick, two, three and so on: no run has another of its length. */
  const runs = (length: number): string => {
    let text = '';
    for (let size = 1; text.length < length; size += 1) text += `${'`'.repeat(size)} `;
    return text.slice(0, length);
  };
  const singles = filled('` ', LONG / 2);
  const texts: [string, string][] = [
    ['pairs of backticks around one', filled('`` ` ``  ', LONG)],
    ['single backticks, two pairs among them', `${singles}\`\` ${singles}\`\``],
    ['runs of backticks, each of its own length', runs(LONG)],
    ['openings of an HTML comment', filled('<!-- ` ', LONG)],
    ['HTML comments, each closed', filled('<!-- a --> ` ', LONG)],
    ['lists in lists, then lines under them',
      `${filled('- ', LIMIT / 2)}a\n${filled('a\n\n', LIMIT / 2)}`],
    ['lists in lists on one long line', `${filled('- ', LONG / 4)}a`],
  ];
  for (const [name, body] of texts) {
    it(name, async () => {
      const payload = issueCommentEvent(world.forge, world.comment('A text.').id);
      (payload['comment'] as Record<string, unknown>)['body'] = body;
      const from = performance.now();
      const job = await world.filter('issue_comment', payload);
      const spent = performance.now() - from;
      drop(job);
      assert.ok(spent < ALLOWED, `${Math.round(spent)} ms`);
    });
  }
});

describe('the drops of the author and of the pull request (§6.1)', { concurrency: CONCURRENCY },
  () => {
    it('a comment that is not on a pull request', async () => {
      await withWorld({}, async (world) => {
        drop(await world.filter('issue_comment', plainIssueCommentEvent(world.forge,
          { number: 90, author: LEAD, body: ASK })));
      });
    });

    it('the listener\'s own comment and review, in the trust file or not', async () => {
      await withWorld({ trust: trust(member(LEAD), { ...member(DEV), login: LISTENER.login,
        id: LISTENER.id }) }, async (world) => {
        drop(await world.filterComment(world.comment(ASK, LISTENER)));
        drop(await world.filterReview(world.review('CHANGES_REQUESTED', 'No.', LISTENER)));
      });
    });

    it('an account the trust file does not name, whatever GitHub\'s own mark says', async () => {
      await withWorld({}, async (world) => {
        const comment = world.comment(ASK, STRANGER);
        const payload = issueCommentEvent(world.forge, comment.id);
        for (const association of ['MEMBER', 'COLLABORATOR', 'OWNER']) {
          (payload['comment'] as Record<string, unknown>)['author_association'] = association;
          drop(await world.filter('issue_comment', payload));
        }
        drop(await world.filterReview(world.review('CHANGES_REQUESTED', 'No.', STRANGER)));
      });
    });

    it('an account with a member\'s login and another id; one with the id is heard', async () => {
      await withWorld({}, async (world) => {
        drop(await world.filterComment(world.comment(ASK, { ...STRANGER, login: LEAD.login })));
        const comment = world.comment(ASK, { ...LEAD, login: 'a-new-login' });
        heard(await world.filterComment(comment), world.pull, 'comment', comment.id);
      });
    });

    it('a trust file with no member: nobody is heard', async () => {
      await withWorld({ trust: trust() }, async (world) => {
        drop(await world.filterComment(world.comment(ASK)));
      });
    });

    it('a pull request that does not exist, in a repository the token sees', async () => {
      await withWorld({}, async (world) => {
        const payload = issueCommentEvent(world.forge, world.comment(ASK).id);
        (payload['issue'] as Record<string, unknown>)['number'] = 99;
        drop(await world.filter('issue_comment', payload));
      });
    });

    it('a closed pull request', async () => {
      await withWorld({}, async (world) => {
        const [comment, review] = [world.comment(ASK), world.review('CHANGES_REQUESTED', 'No.')];
        world.forge.closePull(world.pull);
        drop(await world.filterComment(comment));
        drop(await world.filterReview(review));
      });
    });

    it('a fork\'s pull request, its review\'s event naming the base repository', async () => {
      await withWorld({}, async (world) => {
        world.pull = world.forge.addForkPull({ title: `${TASK}: from a fork`, body: '',
          base: TRUNK, headRepository: 'example-fork/example-repo', headBranch: BRANCH,
          commit: await world.head(), author: STRANGER }).number;
        drop(await world.filterComment(world.comment(ASK)));
        const payload = reviewRunEvent(world.forge, world.review('CHANGES_REQUESTED', 'No.').id);
        assert.equal((run(payload)['head_repository'] as { full_name: string }).full_name,
          'example-owner/example-repo', 'the event does not say it is a fork');
        drop(await world.filter('workflow_run', payload));
      });
    });

    for (const [name, head, base] of [['the integration branch', TRUNK, 'main'],
      ['the default branch', 'main', TRUNK]] as const) {
      it(`a pull request whose head is ${name}`, async () => {
        await withWorld({}, async (world) => {
          world.pull = world.forge.addPull({ title: `${TASK}: a merge`, body: '', base, head,
            author: DEV }).number;
          drop(await world.filterComment(world.comment(ASK)));
        });
      });
    }

    const named: [string, WorldOptions, boolean][] = [
      ['no item', { title: 'A change', body: 'No item here.' }, false],
      ['two items', { title: `${TASK}: a change`, body: `Implements: ${OTHER}` }, false],
      ['an item in its title alone', { title: `${TASK}: a change`, body: '' }, true],
      ['an item in its Implements: line alone', { title: 'A change',
        body: `Text.\r\nImplements: ${TASK}\r\n` }, true],
      ['one item by its short id and its full one', { title: 'task-001: a change' }, true],
      ['an item in its text alone', { title: 'A change', body: `See ${TASK}.` }, false],
      ['a base that is another branch', { base: 'main' }, true],
    ];
    for (const [name, options, passes] of named) {
      it(`${passes ? 'heard' : 'dropped'}: a pull request with ${name}`, async () => {
        await withWorld(options, async (world) => {
          const comment = world.comment(ASK);
          const job = await world.filterComment(comment);
          if (passes) heard(job, world.pull, 'comment', comment.id);
          else drop(job);
        });
      });
    }

    it('the merge gate\'s completion, until the projection is written (block (d))', async () => {
      await withWorld({}, async (world) => {
        drop(await world.filter('workflow_run', gateRunEvent(world.forge, world.pull)));
      });
    });
  });

describe('a review (§6.2)', { concurrency: CONCURRENCY }, () => {
  for (const state of ['CHANGES_REQUESTED', 'APPROVED'] as const) {
    it(`heard: ${state} on the head, then on an ancestor of it`, async () => {
      await withWorld({}, async (world) => {
        const review = world.review(state, 'A text.');
        heard(await world.filterReview(review), world.pull, 'review', review.id);
        const event = reviewRunEvent(world.forge, review.id);
        await world.commit({ 'src/work.txt': 'More.\n' });
        await world.push();
        heard(await world.filter('workflow_run', event), world.pull, 'review', review.id);
      });
    });
  }

  it('dropped: one that only comments, a mention in it included', async () => {
    await withWorld({}, async (world) => {
      drop(await world.filterReview(world.review('COMMENTED', ASK)));
    });
  });

  it('dropped: one dismissed', async () => {
    await withWorld({}, async (world) => {
      const review = world.review('CHANGES_REQUESTED', 'No.');
      world.forge.dismissReview(review.id);
      drop(await world.filterReview(review));
    });
  });

  for (const [first, second] of [['CHANGES_REQUESTED', 'APPROVED'],
    ['APPROVED', 'CHANGES_REQUESTED'], ['APPROVED', 'APPROVED']] as const) {
    it(`dropped: ${first} followed by the same member's ${second}, which is heard`, async () => {
      await withWorld({}, async (world) => {
        const [old, now] = [world.review(first, 'One.'), world.review(second, 'Two.')];
        drop(await world.filterReview(old));
        heard(await world.filterReview(now), world.pull, 'review', now.id);
      });
    });
  }

  it('heard: one followed by another member\'s, and by the same member\'s comment', async () => {
    await withWorld({}, async (world) => {
      const review = world.review('CHANGES_REQUESTED', 'No.');
      world.review('APPROVED', 'Yes.', DEV);
      world.review('COMMENTED', 'By the way.');
      heard(await world.filterReview(review), world.pull, 'review', review.id);
    });
  });

  it('a later review is the one submitted later, wherever the forge lists it', async () => {
    await withWorld({}, async (world) => {
      const given = (body: string, submittedAt: string): FakeReview => world.forge.addReview(
        world.pull, { author: LEAD, state: 'CHANGES_REQUESTED', body, submittedAt });
      const now = given('Two.', '2026-01-15T10:05:00Z');
      const old = given('One.', '2026-01-15T10:00:00Z');
      heard(await world.filterReview(now), world.pull, 'review', now.id);
      drop(await world.filterReview(old));
    });
  });

  /** `count` more of the last one written, its author another member. */
  function many(world: World, list: 'comments' | 'reviews', count: number): void {
    const pull = world.forge.readPull(world.pull);
    const last = pull[list]?.at(-1);
    assert.ok(last !== undefined);
    const more = Array.from({ length: count }, (_, index) => ({ ...last, author: DEV,
      body: 'By the way.', id: last.id + index + 1, nodeId: `${last.nodeId}x${index}` }));
    world.forge.writePull({ ...pull, [list]: [...pull[list] ?? [], ...more] });
  }

  it('dropped: one followed by the same member\'s, more than a hundred reviews later', async () => {
    await withWorld({}, async (world) => {
      const old = world.review('CHANGES_REQUESTED', 'One.');
      world.review('COMMENTED', 'By the way.', DEV);
      many(world, 'reviews', 100);
      heard(await world.filterReview(old), world.pull, 'review', old.id);
      const now = world.review('APPROVED', 'Two.');
      drop(await world.filterReview(old));
      heard(await world.filterReview(now), world.pull, 'review', now.id);
    });
  });

  it('dropped: one the listener has marked, more than a hundred comments later', async () => {
    await withWorld({}, async (world) => {
      const review = world.review('CHANGES_REQUESTED', 'No.');
      world.comment('By the way.', DEV);
      many(world, 'comments', 100);
      heard(await world.filterReview(review), world.pull, 'review', review.id);
      world.comment(`${mark('reply', `review:${review.id}`)}\nDone.`, LISTENER);
      drop(await world.filterReview(review));
    });
  });

  const forged: [string, (world: World, review: FakeReview) => string][] = [
    ['a review the forge does not have', (world) => `review pr=${world.pull} id=3999999999`],
    ['another pull request\'s review', (world, review) => {
      const other = world.forge.addPull({ title: `${OTHER}: another`, body: '', base: 'main',
        head: BRANCH, author: DEV });
      return `review pr=${other.number} id=${review.id}`;
    }],
    ['a number with a sign', (world, review) => `review pr=+${world.pull} id=${review.id}`],
    ['an id that is not digits alone', (world, review) =>
      `review pr=${world.pull} id=${review.id}x`],
    ['a number that is a path', (world, review) =>
      `review pr=${world.pull}/../${world.pull} id=${review.id}`],
    ['digits of another script', (_world, review) => `review pr=\u0661 id=${review.id}`],
  ];
  for (const [name, title] of forged) {
    it(`dropped: a run name with ${name}`, async () => {
      await withWorld({}, async (world) => {
        const review = world.review('CHANGES_REQUESTED', 'No.');
        const payload = reviewRunEvent(world.forge, review.id);
        run(payload)['display_title'] = title(world, review);
        drop(await world.filter('workflow_run', payload));
      });
    });
  }

  it('dropped: a run of another branch, whose commit the head does not have', async () => {
    await withWorld({}, async (world) => {
      const payload = reviewRunEvent(world.forge, world.review('CHANGES_REQUESTED', 'No.').id);
      await world.git('switch', '--quiet', '--create', 'forger', TRUNK);
      run(payload)['head_sha'] = await world.commit({ 'src/other.txt': 'Other.\n' });
      await world.push('forger');
      drop(await world.filter('workflow_run', payload));
    });
  });

  it('dropped: a run of a commit of the integration branch, an ancestor of the head', async () => {
    await withWorld({}, async (world) => {
      const payload = reviewRunEvent(world.forge, world.review('CHANGES_REQUESTED', 'No.').id);
      run(payload)['head_sha'] = await world.head(TRUNK);
      drop(await world.filter('workflow_run', payload));
    });
  });

  it('dropped: a review on a commit the branch no longer has', async () => {
    await withWorld({}, async (world) => {
      const payload = reviewRunEvent(world.forge, world.review('CHANGES_REQUESTED', 'No.').id);
      await world.git('commit', '--quiet', '--amend', '-m', 'the work, written again');
      await world.push();
      drop(await world.filter('workflow_run', payload));
    });
  });

  it('dropped: one the listener has marked, for a reply and for an answer', async () => {
    await withWorld({}, async (world) => {
      for (const kind of ['reply', 'answer']) {
        const review = world.review('CHANGES_REQUESTED', 'No.');
        world.comment(`${mark(kind, `review:${review.id}`)}\nDone.`, LISTENER);
        drop(await world.filterReview(review));
      }
    });
  });

  it('a mark counts from the listener alone, on the first line, never edited by others',
    async () => {
      await withWorld({}, async (world) => {
        const review = world.review('CHANGES_REQUESTED', 'No.');
        const own = mark('reply', `review:${review.id}`);
        world.comment(`${own}\nA member's.`, DEV);
        world.comment(`Text.\n${own}`, LISTENER);
        world.comment(`${mark('reply', `comment:${review.id}`)}\nA comment's.`, LISTENER);
        const edited = world.comment(`${mark('reply', 'comment:1')}\nText.`, LISTENER);
        world.forge.editComment(edited.id, { body: `${own}\nText.`, editor: DEV });
        heard(await world.filterReview(review), world.pull, 'review', review.id);
        world.forge.editComment(edited.id, { body: `${own}\nText.`, editor: LISTENER });
        drop(await world.filterReview(review));
      });
    });
});

describe('a fault, and the environment (D3)', { concurrency: CONCURRENCY }, () => {
  const [lead, dev] = [member(LEAD), member(DEV)];
  const without = (key: string): object =>
    Object.fromEntries(Object.entries(lead).filter(([name]) => name !== key));
  const files: [string, string][] = [
    ['is not JSON', '{ "format": 1, "members": ['],
    ['has another format', JSON.stringify({ format: 2, members: [lead] })],
    ['has no format', JSON.stringify({ members: [lead] })],
    ['has no members', JSON.stringify({ format: 1 })],
    ...['login', 'id', 'email'].map((key): [string, string] =>
      [`has a member without ${key}`, JSON.stringify({ format: 1, members: [without(key)] })]),
    ['names an id twice', JSON.stringify(trust(lead, { ...dev, id: LEAD.id }))],
    ['names an email twice', JSON.stringify(trust(lead, { ...dev, email: lead['email'] }))],
    ['names an email twice, in another case', JSON.stringify(trust(lead,
      { ...dev, email: String(lead['email']).toUpperCase() }))],
  ];
  for (const [name, text] of files) {
    it(`exit 1, nothing passed on: a trust file that ${name}`, async () => {
      await withWorld({ trust: text }, async (world) => {
        const job = await world.filterComment(world.comment(ASK));
        ended(job, 1);
        assert.deepEqual(outputs(job), ['', '', '']);
      });
    });
  }

  for (const without of ['git', 'gh'] as const) {
    it(`exit 2: no ${without} on the machine`, async () => {
      await withWorld({}, async (world) => {
        const job = await world.filterComment(world.comment(ASK), { without });
        ended(job, 2);
        assert.deepEqual(outputs(job), ['', '', '']);
      });
    });
  }

  for (const name of ['GH_TOKEN', 'CONVERSATION_LOGIN', 'CONVERSATION_BRANCH',
    'CONVERSATION_REPOSITORY']) {
    it(`exit 2, naming it: ${name} missing or empty`, async () => {
      await withWorld({}, async (world) => {
        const comment = world.comment(ASK);
        for (const value of [undefined, '']) {
          const job = await world.filterComment(comment, { env: { [name]: value } });
          ended(job, 2);
          assert.ok(job.stderr.includes(name), job.stderr);
        }
      });
    });
  }

  it('exit 2: the forge does not answer', async () => {
    await withWorld({}, async (world) => {
      const comment = world.comment(ASK);
      world.forge.fail('pull.read', 'always');
      world.forge.fail('graphql', 'always');
      const job = await world.filterComment(comment);
      ended(job, 2);
      assert.deepEqual(outputs(job), ['', '', '']);
    });
  });

  it('exit 2: a token that sees no repository', async () => {
    await withWorld({}, async (world) => {
      const env = { GITHUB_REPOSITORY: 'example-owner/unseen-repo' };
      for (const job of [await world.filterComment(world.comment(ASK), { env }),
        await world.filterReview(world.review('CHANGES_REQUESTED', 'No.'), { env })]) {
        ended(job, 2);
        assert.deepEqual(outputs(job), ['', '', '']);
      }
    });
  });

  it('exit 2: the forge answers in part, one error of several another than NOT_FOUND', async () => {
    await withWorld({}, async (world) => {
      const comment = world.comment(ASK);
      heard(await world.filterComment(comment), world.pull, 'comment', comment.id);
      world.answerInPart([
        { type: 'NOT_FOUND', path: ['repository', 'pullRequest'], message: 'Not found.' },
        { type: 'FORBIDDEN', path: ['repository', 'pullRequest'], message: 'Not allowed.' }]);
      const job = await world.filterComment(comment);
      ended(job, 2);
      assert.deepEqual(outputs(job), ['', '', '']);
    });
  });

  it('exit 2: a shallow clone', async () => {
    await withWorld({}, async (world) => {
      const job = await world.filterComment(world.comment(ASK), { prepare: async (workspace) => {
        const folder = join(workspace, 'listener');
        rmSync(folder, { recursive: true });
        await gitAt(workspace, 'clone', '--quiet', '--depth', '1', '--no-single-branch',
          `file://${world.origin}`, folder);
      } });
      ended(job, 2);
      assert.match(job.stderr, /shallow/);
    });
  });

  it('a tag named like the integration branch is not read for the trust file', async () => {
    await withWorld({}, async (world) => {
      await world.git('tag', `origin/${TRUNK}`, 'main');
      await world.git('tag', TRUNK, 'main');
      await world.push(`refs/tags/origin/${TRUNK}`, `refs/tags/${TRUNK}`);
      drop(await world.filterComment(world.comment(ASK, STRANGER)));
      const comment = world.comment(ASK);
      heard(await world.filterComment(comment), world.pull, 'comment', comment.id);
    });
  });
});
