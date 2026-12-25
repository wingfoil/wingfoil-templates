// task-125 (plan-108, criterion 10; its Design's red step 1): governance/pull-request-merge on its
// files and on the composed output of its README examples: the workflow tokens as written, the
// bindings fragment equal to spec-004 §6.1, each extra named in the README with its target, the
// composed roles and bindings of each example, the CI file and the pull request template
// (criterion 5). task-134 (bug-021): gate's action is forge.check_gate, bound manual, the subs'
// version is 2, and the template's first line says what may follow the approve.
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import { loadCatalog } from '../src/catalog';
import { composeDocuments } from '../src/compose-documents';
import type { ComposedDocuments } from '../src/compose-documents';
import { loadYamlFile } from '../src/yaml-load';

import { FIXTURE_CATALOG, REPO_ROOT } from './support/paths';

type Doc = Record<string, unknown>;

const PACK = 'governance/pull-request-merge';
const PACK_DIR = join(REPO_ROOT, 'packs', PACK);
const EXAMPLES = join(REPO_ROOT, 'tests', 'fixtures', 'examples', 'pull-request-merge');
const IDS = ['base-only', 'with-kanban', 'with-scrum'];

/** spec-004 §6.1's fragment, as its text parses. */
const BINDINGS = {
  format: 1,
  actions: {
    'forge.open_pr': {
      run: ['gh', 'pr', 'create', '--base', '{to}', '--head', '{from}', '--title', '{title}',
        '--body-file', '.github/pull_request_template.md'],
      args: { to: '^[A-Za-z0-9._/-]+$', from: '^[A-Za-z0-9._/-]+$', title: '^[^\\n]+$' },
    },
    'forge.merge_pr': {
      run: ['gh', 'pr', 'merge', '{pr}', '--merge'],
      args: { pr: '^[0-9]+$' },
    },
    'forge.check_gate': { manual: true },
  },
};

/** The extras and their targets in a project (the Design's interfaces, criteria 5 and 8). */
const TARGETS: Record<string, string> = {
  'github/workflows/pull-request-gate.yml': '.github/workflows/pull-request-gate.yml',
  'github/pull_request_template.md': '.github/pull_request_template.md',
  'scripts/pull-request-gate.mjs': 'scripts/pull-request-gate.mjs',
};

/** The two subs, each with the role of its phases. */
const SUBS: Record<string, string> = {
  'pull-request-integration': 'product-owner',
  'pull-request-bug-integration': 'developer',
};

interface Example {
  packs: string[];
  parameters: Record<string, string | number | boolean>;
}

interface Phase {
  name: string;
  role?: string;
  actions?: unknown[];
  approval?: unknown;
}

function isRecord(value: unknown): value is Doc {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function packYaml(path: string): unknown {
  return loadYamlFile(join(PACK_DIR, path), `${PACK}/${path}`).data;
}

function compose(id: string): ComposedDocuments {
  const data = loadYamlFile(join(EXAMPLES, id, 'example.yaml'), `${id}/example.yaml`)
    .data as Example;
  return composeDocuments(REPO_ROOT, loadCatalog(FIXTURE_CATALOG), data.packs, data.parameters);
}

function phasesOf(data: unknown): Phase[] {
  return isRecord(data) && Array.isArray(data['phases']) ? data['phases'] as Phase[] : [];
}

function phase(phases: Phase[], name: string): Phase {
  const found = phases.find((each) => each.name === name);
  assert.ok(found !== undefined, `a phase ${name}`);
  return found;
}

/** A section of a Markdown file: from its `## ` heading to the next heading or generated block. */
function section(text: string, heading: string): string {
  const start = text.indexOf(`\n## ${heading}\n`);
  assert.ok(start >= 0, `a ## ${heading} section`);
  const rest = text.slice(start + heading.length + 5);
  const end = rest.search(/\n## |\n<!-- generated:begin /);
  return end < 0 ? rest : rest.slice(0, end);
}

/** The list items of a Markdown text, each with its continuation lines joined. */
function listItems(text: string): string[] {
  const items: string[] = [];
  let current: string | undefined;
  for (const line of text.split('\n')) {
    if (/^\s*([-*]|[0-9]+\.)\s/.test(line)) {
      if (current !== undefined) items.push(current);
      current = line.trim();
    } else if (current !== undefined && line.trim() !== '') {
      current = `${current} ${line.trim()}`;
    } else if (current !== undefined) {
      items.push(current);
      current = undefined;
    }
  }
  if (current !== undefined) items.push(current);
  return items;
}

describe('governance/pull-request-merge on its files and README examples (task-125)', () => {
  describe('(1) the workflow tokens as written (criterion 3)', () => {
    for (const [sub, role] of Object.entries(SUBS)) {
      it(`${sub}: open writes the integration branch, merge takes no argument, role ${role}`,
        () => {
          const phases = phasesOf(packYaml(`workflows/${sub}.yaml`));
          assert.deepEqual(phases.map((each) => each.name), ['open', 'gate', 'merge']);
          assert.deepEqual(phase(phases, 'open').actions,
            ['forge.open_pr(to: {{integration_branch}})']);
          assert.deepEqual(phase(phases, 'merge').actions, ['forge.merge_pr']);
          for (const each of phases) assert.equal(each.role, role, `${each.name}'s role`);
        });

      it(`${sub}: gate's action is forge.check_gate, and it asks no approval`, () => {
        const gate = phase(phasesOf(packYaml(`workflows/${sub}.yaml`)), 'gate');
        assert.deepEqual(gate.actions, ['forge.check_gate']);
        assert.ok(!Object.hasOwn(gate, 'approval'), 'no approval: on gate');
      });

      it(`${sub}: its version is 2 (task-134, criterion 6)`, () => {
        const data = packYaml(`workflows/${sub}.yaml`);
        assert.equal(isRecord(data) ? data['version'] : undefined, 2);
      });
    }

    it('with-kanban composes open\'s token with its integration branch, trunk', () => {
      const file = compose('with-kanban').files.find((each) => each.pack === PACK
        && each.path === 'workflows/pull-request-integration.yaml');
      assert.ok(file !== undefined, 'pull-request-integration is composed');
      assert.deepEqual(phase(phasesOf(file.data), 'open').actions, ['forge.open_pr(to: trunk)']);
    });
  });

  it('(2) the bindings fragment equals spec-004 §6.1 (criterion 2)', () => {
    assert.deepEqual(packYaml('fragments/bindings.yaml'), BINDINGS);
  });

  it('(3) "Install and update" names each extra with its target, in one list item (criterion 8)',
    () => {
      const manifest = packYaml('pack.yaml');
      const contents = isRecord(manifest) ? manifest['contents'] : undefined;
      const extras = isRecord(contents) && Array.isArray(contents['extras'])
        ? contents['extras'] as string[] : [];
      assert.deepEqual([...extras].sort(), Object.keys(TARGETS).sort());
      const items = listItems(section(readFileSync(join(PACK_DIR, 'README.md'), 'utf8'),
        'Install and update'));
      for (const extra of extras) {
        const target = TARGETS[extra] ?? '';
        assert.ok(items.some((item) => item.includes(`\`extras/${extra}\``)
          && item.includes(`\`${target}\``)), `a list item names \`extras/${extra}\` and `
          + `\`${target}\``);
      }
    });

  for (const id of IDS) {
    describe(id, () => {
      it('(4) the composed roles.yaml holds pull-request-merge in global (criterion 2)', () => {
        const global = compose(id).roles['global'];
        assert.ok(Array.isArray(global) && global.includes('pull-request-merge'),
          `global: ${JSON.stringify(global)}`);
      });

      it('(5) the composed bindings.yaml binds the three tokens as §6.1 does', () => {
        const actions = compose(id).bindings?.['actions'];
        assert.ok(isRecord(actions), 'the composed bindings have actions');
        for (const [token, binding] of Object.entries(BINDINGS.actions)) {
          assert.deepEqual(actions[token], binding, token);
        }
        const merge = actions['forge.merge_pr'];
        assert.ok(isRecord(merge) && Array.isArray(merge['run'])
          && merge['run'].includes('--merge'), 'forge.merge_pr\'s vector holds --merge');
      });
    });
  }

  describe('(6) the CI file and the pull request template (criterion 5)', () => {
    const FILE = 'extras/github/workflows/pull-request-gate.yml';
    const text = readFileSync(join(PACK_DIR, FILE), 'utf8');
    const workflow = packYaml(FILE);

    interface Step {
      uses?: string;
      run?: string;
      with?: Doc;
      env?: Doc;
    }

    function steps(): Step[] {
      const jobs = isRecord(workflow) ? workflow['jobs'] : undefined;
      assert.ok(isRecord(jobs), 'jobs is a mapping');
      const all = Object.values(jobs);
      assert.equal(all.length, 1, 'one job');
      const [job] = all;
      assert.ok(isRecord(job) && Array.isArray(job['steps']), 'the job has steps');
      return job['steps'] as Step[];
    }

    it('runs on pull requests into main and on pushes to main, never pull_request_target', () => {
      const on = isRecord(workflow) ? workflow['on'] : undefined;
      assert.ok(isRecord(on), 'on is a mapping');
      assert.deepEqual(on['pull_request'], {
        types: ['opened', 'synchronize', 'reopened', 'edited'], branches: ['main'],
      });
      assert.deepEqual(on['push'], { branches: ['main'] });
      assert.ok(!text.includes('pull_request_target'), 'never pull_request_target');
    });

    it('reads the contents and the pull requests only', () => {
      assert.ok(isRecord(workflow));
      assert.deepEqual(workflow['permissions'], { 'contents': 'read', 'pull-requests': 'read' });
    });

    it('writes the WingFoil version once, in env:, beside the integration branch', () => {
      assert.ok(isRecord(workflow));
      const env = workflow['env'];
      assert.ok(isRecord(env), 'a workflow env:');
      assert.equal(String(env['WINGFOIL_VERSION']), '0.3.2');
      assert.equal(env['GATE_BRANCH'], 'main');
      assert.equal(text.split('0.3.2').length - 1, 1, '0.3.2 written once');
      const install = steps().find((step) => step.run?.includes('npm install --global') === true);
      assert.ok(install !== undefined, 'a step installs the WingFoil CLI');
      assert.ok(install.run?.includes('"wingfoil@${WINGFOIL_VERSION}"'), install.run);
    });

    it('checks out the head SHA with its full history, on Node.js 22.21.0', () => {
      const checkout = steps().find((step) => step.uses?.startsWith('actions/checkout@') === true);
      assert.ok(checkout !== undefined, 'a checkout step');
      assert.deepEqual(checkout.with, {
        'fetch-depth': 0, 'ref': '${{ github.event.pull_request.head.sha || github.sha }}',
      });
      const setup = steps().find((step) => step.uses?.startsWith('actions/setup-node@') === true);
      assert.ok(setup !== undefined, 'a setup-node step');
      assert.equal(String(setup.with?.['node-version']), '22.21.0');
    });

    it('pins every action by a 40-hex SHA with its version in a comment', () => {
      const lines = text.split('\n').filter((line) => /^\s*(-\s+)?uses:/.test(line));
      assert.ok(lines.length >= 2, 'checkout and setup-node at least');
      for (const line of lines) {
        assert.match(line, /uses: [a-z0-9-]+\/[a-z0-9-]+@[0-9a-f]{40} # v[0-9]+\.[0-9]+\.[0-9]+$/,
          line);
      }
    });

    it('runs the script with the texts and the token in env:, never in a run: line', () => {
      const all = steps();
      for (const step of all) {
        assert.ok(!(step.run ?? '').includes('${{'), `a run: line holds \${{: ${step.run}`);
      }
      const gate = all.find((step) => step.run?.trim() === 'node scripts/pull-request-gate.mjs');
      assert.ok(gate !== undefined, 'a step runs node scripts/pull-request-gate.mjs');
      assert.ok(isRecord(gate.env), 'the step has env:');
      assert.equal(gate.env['GH_TOKEN'], '${{ github.token }}');
      for (const name of ['GH_REPO', 'GATE_EVENT', 'GATE_TITLE', 'GATE_BODY', 'GATE_BEFORE',
        'GATE_AFTER']) {
        assert.ok(Object.hasOwn(gate.env, name), `${name} in the step's env:`);
      }
    });

    it('the template holds an Implements: line naming no item, and a checklist', () => {
      const template = readFileSync(join(PACK_DIR, 'extras', 'github',
        'pull_request_template.md'), 'utf8');
      const lines = template.split('\n');
      assert.ok(lines.includes('Implements: task-<n>-<slug>'), 'the Implements: line');
      assert.doesNotMatch(template, /\b(task|bug)-[0-9]+/, 'an unfilled template names no item');
      const checklist = lines.filter((line) => line.startsWith('- [ ] '));
      assert.ok(checklist.length >= 4, `${checklist.length} checklist lines`);
      for (const word of [/approve/i, /finalize/i, /title/i, /merge commit/i]) {
        assert.ok(checklist.some((line) => word.test(line)), `a checklist line on ${word}`);
      }
    });

    it('the template\'s first checklist line says what may follow the approve (task-134)', () => {
      const template = readFileSync(join(PACK_DIR, 'extras', 'github',
        'pull_request_template.md'), 'utf8');
      const [first] = listItems(template).filter((item) => item.startsWith('- [ ] '));
      assert.equal(first, '- [ ] The approve is recorded on the item\'s branch and pushed; nothing '
        + 'but the integration branch, merged by git alone, came after it.');
    });
  });
});
