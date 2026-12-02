import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, unlinkSync, writeFileSync }
  from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { parse, stringify } from 'yaml';

import { loadCatalog } from '../src/catalog';
import { runCheckComposition } from '../src/check-composition';
import type { CheckCompositionResult } from '../src/check-composition';
import { composeDocuments } from '../src/compose-documents';
import { planOutput } from '../src/output';
import type { TestRepo } from './support/git-repo';
import { FOUNDATION_COMPOSABLE, KANBAN } from './support/pack-tree';
import type { PackSpec } from './support/pack-tree';
import { publishByHand, treeRepo } from './support/published-repo';

type Doc = Record<string, unknown>;

const [BASE_PACK, SOFTWARE_PACK] = FOUNDATION_COMPOSABLE as [PackSpec, PackSpec];

/** base with a parameter, a directive, an agents section and a keyed list in its DNA. */
const BASE: PackSpec = {
  ...BASE_PACK,
  directives: ['claims'],
  agentsSection: true,
  manifest: { parameters: { project_name: { type: 'string', description: 'The name.' } } },
  extraFiles: {
    ...BASE_PACK.extraFiles,
    'agents/section.md': '# Base\n\nWork by the rules.\n',
    'fragments/dna.yaml': 'format: 1\nproject:\n  name: "{{project_name}}"\nteam:\n  agents:\n'
      + '    - { name: bot, executes_as: [developer] }\n',
  },
};
const PACKS = ['base', 'software', 'methodology/kanban'];
const ADDED = '.wingfoil/directives/built-in/testing.md';
const ADDED_TEXT = '# Testing\n\nThe built-in init wrote.\n';
const PASS = /^check:composition: 3 packs, the configuration matches$/;

function sha256(text: string): string {
  return createHash('sha256').update(text).digest('hex');
}

function baseRecord(): Doc {
  return {
    format: 1,
    packs: [{ id: 'base', version: '1.0.0' }, { id: 'software', version: '1.0.0' },
      { id: 'methodology/kanban', version: '1.0.0' }],
    parameters: { project_name: 'demo' },
    additions: [{ file: ADDED, sha256: sha256(ADDED_TEXT), decision: 'dl-001' }],
    overrides: [],
  };
}

function writeRecord(repo: TestRepo, record: Doc, path = 'composition.yaml'): void {
  repo.write(path, stringify(record));
}

function record(repo: TestRepo): Doc {
  return parse(readFileSync(join(repo.dir, 'composition.yaml'), 'utf8')) as Doc;
}

/** Edits the record and commits it. */
function editRecord(repo: TestRepo, edit: (record: Doc) => void): void {
  const current = record(repo);
  edit(current);
  writeRecord(repo, current);
  repo.commitAll('record edited');
}

function additions(current: Doc): Doc[] {
  return current['additions'] as Doc[];
}

function overrides(current: Doc): Doc[] {
  return current['overrides'] as Doc[];
}

function yamlOf(repo: TestRepo, file: string): Doc {
  return parse(readFileSync(join(repo.dir, '.wingfoil', file), 'utf8')) as Doc;
}

/** Edits a YAML file of `.wingfoil/` as data and commits it. */
function editYaml(repo: TestRepo, file: string, edit: (doc: Doc) => void): void {
  const doc = yamlOf(repo, file);
  edit(doc);
  repo.write(join('.wingfoil', file), stringify(doc));
  repo.commitAll(`${file} edited`);
}

const REGION_TEXT = '<!-- wingfoil:generated:begin -->\n# Base\n\nWork by the rules.\n'
  + '<!-- wingfoil:generated:end -->\n';

/**
 * The baseline that passes: the three packs published by hand, composed as `npm run compose`
 * would, the output copied into `.wingfoil/` and `AGENTS.md`, init's `testing.md` added, the
 * record committed.
 */
function baseline(): TestRepo {
  const repo = treeRepo([BASE, SOFTWARE_PACK, KANBAN]);
  for (const id of PACKS) publishByHand(repo, id);
  const catalog = loadCatalog(join(repo.dir, 'catalog.yaml'));
  const composed = composeDocuments(repo.dir, catalog, PACKS, { project_name: 'demo' },
    { givenAsText: true });
  for (const file of planOutput(composed, catalog)) {
    if (file.path === 'AGENTS.region.md') {
      assert.equal(file.text, REGION_TEXT);
      repo.write('AGENTS.md', `# Demo\n\nIntro.\n\n${file.text}\nTail.\n`);
    } else {
      repo.write(file.path, file.text);
    }
  }
  repo.write(ADDED, ADDED_TEXT);
  writeRecord(repo, baseRecord());
  repo.commitAll('adopted');
  return repo;
}

function withBaseline(body: (repo: TestRepo) => void): void {
  const repo = baseline();
  try {
    body(repo);
  } finally {
    repo.dispose();
  }
}

function check(repo: TestRepo, ...argv: string[]): CheckCompositionResult {
  return runCheckComposition(['--tree', repo.dir, ...argv]);
}

/** Exit 1, and each pattern matched by a line of its own. */
function fails(result: CheckCompositionResult, ...patterns: RegExp[]): void {
  assert.equal(result.code, 1, result.lines.join('\n'));
  for (const pattern of patterns) {
    assert.ok(result.lines.some((line) => pattern.test(line)),
      `no line matches ${String(pattern)}:\n${result.lines.join('\n')}`);
  }
}

function passes(result: CheckCompositionResult): void {
  assert.equal(result.code, 0, result.lines.join('\n'));
  assert.equal(result.lines.length, 1);
  assert.match(result.lines[0] ?? '', PASS);
}

function state(repo: TestRepo): string {
  return [repo.git(['rev-parse', 'HEAD']), repo.git(['status', '--porcelain']),
    repo.git(['tag', '-l']), repo.git(['branch', '-a']), repo.git(['stash', 'list'])].join('|');
}

function temporaries(): string[] {
  return readdirSync(tmpdir()).filter((name) => name.startsWith('check-composition-'));
}

describe('check:composition (task-114)', () => {
  describe('the command (criterion 1)', () => {
    it('passes on a configuration that matches its composition, with one line', () => {
      withBaseline((repo) => passes(check(repo)));
    });

    it('refuses an unknown option, a repeated one and a positional, exit 3', () => {
      withBaseline((repo) => {
        assert.equal(check(repo, '--force').code, 3);
        assert.equal(check(repo, '--tree', repo.dir).code, 3);
        assert.equal(check(repo, '--record', 'a.yaml', '--record', 'b.yaml').code, 3);
        assert.equal(check(repo, 'extra').code, 3);
      });
    });

    it('refuses a --tree that is not a repository\'s top level, exit 3', () => {
      withBaseline((repo) => {
        assert.equal(runCheckComposition(['--tree', join(repo.dir, 'packs')]).code, 3);
        const plain = mkdtempSync(join(tmpdir(), 'not-a-repo-'));
        try {
          assert.equal(runCheckComposition(['--tree', plain]).code, 3);
        } finally {
          rmSync(plain, { recursive: true, force: true });
        }
      });
    });

    it('defaults --tree to the working directory and --record to composition.yaml', () => {
      withBaseline((repo) => passes(runCheckComposition([], { cwd: repo.dir })));
    });

    it('resolves a relative --record against the tree', () => {
      withBaseline((repo) => {
        writeRecord(repo, record(repo), 'config/kept.yaml');
        unlinkSync(join(repo.dir, 'composition.yaml'));
        repo.commitAll('record moved');
        passes(runCheckComposition(['--tree', repo.dir, '--record', 'config/kept.yaml'],
          { cwd: tmpdir() }));
      });
    });

    it('accepts a linked worktree as the tree', () => {
      withBaseline((repo) => {
        const linked = join(repo.home, 'linked');
        repo.git(['worktree', 'add', '--quiet', '-b', 'linked', linked]);
        passes(runCheckComposition(['--tree', linked]));
      });
    });
  });

  describe('the record (criterion 2)', () => {
    it('fails on a missing record, exit 1, one line', () => {
      withBaseline((repo) => {
        unlinkSync(join(repo.dir, 'composition.yaml'));
        repo.commitAll('no record');
        const result = check(repo);
        fails(result, /composition\.yaml/);
      });
    });

    it('fails on a record that is not YAML, exit 1', () => {
      withBaseline((repo) => {
        repo.write('composition.yaml', 'format: 1\npacks: [\n');
        repo.commitAll('broken');
        fails(check(repo), /composition\.yaml/);
      });
    });

    it('refuses a missing format, an unknown field and an addition with no decision', () => {
      withBaseline((repo) => {
        editRecord(repo, (current) => {
          delete current['format'];
          current['extra'] = true;
          delete additions(current)[0]?.['decision'];
        });
        fails(check(repo), /format/, /extra/, /decision/);
      });
    });

    it('refuses a decision that is not an element id', () => {
      withBaseline((repo) => {
        editRecord(repo, (current) => {
          const first = additions(current)[0];
          if (first !== undefined) first['decision'] = 'as discussed';
        });
        fails(check(repo), /as discussed/);
      });
    });

    it('refuses a pack, an addition and an override given twice', () => {
      withBaseline((repo) => {
        editRecord(repo, (current) => {
          (current['packs'] as Doc[]).push({ id: 'base', version: '1.0.0' });
          additions(current).push({ ...additions(current)[0] });
          const override = { yaml: 'memory.yaml', key: 'types.release.path', value: 'x/{id}.md',
            decision: 'dl-001' };
          overrides(current).push(override, { ...override });
        });
        fails(check(repo), /base/, /testing\.md/, /types\.release\.path/);
      });
    });

    it('refuses an override with both value and remove, and a key of bad syntax', () => {
      withBaseline((repo) => {
        editRecord(repo, (current) => {
          overrides(current).push(
            { yaml: 'memory.yaml', key: 'types.release.path', value: 'x', remove: true,
              decision: 'dl-001' },
            { yaml: 'memory.yaml', key: 'types..path', value: 'x', decision: 'dl-001' });
        });
        fails(check(repo), /types\.release\.path/, /types\.\.path/);
      });
    });

    it('refuses a key both added and overridden, an unknown YAML file, a file outside built-in/',
      () => {
        withBaseline((repo) => {
          editRecord(repo, (current) => {
            additions(current).push(
              { yaml: 'memory.yaml', key: 'types.note', decision: 'dl-001' },
              { yaml: 'other.yaml', key: 'a', decision: 'dl-001' },
              { file: '.wingfoil/directives/custom/x.md', sha256: sha256(''),
                decision: 'dl-001' });
            overrides(current).push(
              { yaml: 'memory.yaml', key: 'types.note', value: {}, decision: 'dl-001' });
          });
          fails(check(repo), /types\.note/, /other\.yaml/, /custom\/x\.md/);
        });
      });

    it('refuses a parameter given twice (a duplicate key)', () => {
      withBaseline((repo) => {
        repo.write('composition.yaml', readFileSync(join(repo.dir, 'composition.yaml'), 'utf8')
          .replace('project_name: demo', 'project_name: demo\n  project_name: other'));
        repo.commitAll('twice');
        fails(check(repo), /^composition\.yaml:\d+:\d+: DUPLICATE_KEY/);
      });
    });

    it('refuses overlapping keys: an override or addition under another override', () => {
      withBaseline((repo) => {
        editRecord(repo, (current) => {
          overrides(current).push(
            { yaml: 'memory.yaml', key: 'defaults.states', remove: true, decision: 'dl-001' },
            { yaml: 'memory.yaml', key: 'defaults.states.sequence', value: ['a'],
              decision: 'dl-001' },
            { yaml: 'dna.yaml', key: 'team.agents', value: [{ name: 'a' }], decision: 'dl-001' });
          additions(current).push({ yaml: 'dna.yaml', key: 'team.agents[b]', decision: 'dl-001' });
        });
        const result = check(repo);
        fails(result, /overrides\[1\]: memory\.yaml defaults\.states\.sequence.*defaults\.states/,
          /additions\[1\]: dna\.yaml team\.agents\[b\].*team\.agents/);
      });
    });

    it('refuses a .gitkeep file addition', () => {
      withBaseline((repo) => {
        editRecord(repo, (current) => {
          additions(current).push({ file: '.wingfoil/workflows/built-in/.gitkeep',
            sha256: sha256(''), decision: 'dl-001' });
        });
        fails(check(repo), /\.gitkeep/);
      });
    });

    it('labels a record outside the tree by its absolute path', () => {
      withBaseline((repo) => {
        const outside = mkdtempSync(join(tmpdir(), 'record-outside-'));
        try {
          const path = join(outside, 'r.yaml');
          writeFileSync(path, 'format: 2\n');
          const result = check(repo, '--record', path);
          fails(result);
          assert.ok(result.lines.every((line) => !line.startsWith('..')), result.lines.join('\n'));
          assert.ok(result.lines.some((line) => line.startsWith(path)), result.lines.join('\n'));
        } finally {
          rmSync(outside, { recursive: true, force: true });
        }
      });
    });

    it('lists every problem of the record in one run', () => {
      withBaseline((repo) => {
        editRecord(repo, (current) => {
          delete current['format'];
          current['extra'] = true;
        });
        const result = check(repo);
        fails(result, /format/, /extra/);
        assert.ok(result.lines.length >= 3, result.lines.join('\n'));
      });
    });
  });

  describe('the packs (criterion 3)', () => {
    it('fails on a version the catalog does not record', () => {
      withBaseline((repo) => {
        editRecord(repo, (current) => {
          const first = (current['packs'] as Doc[])[0];
          if (first !== undefined) first['version'] = '9.9.9';
        });
        fails(check(repo), /base@9\.9\.9/);
      });
    });

    it('fails on a missing tag, naming the pack', () => {
      withBaseline((repo) => {
        repo.git(['tag', '-d', 'software@1.0.0']);
        fails(check(repo), /software@1\.0\.0: the tag does not exist/);
      });
    });

    it('fails on a lightweight tag (dl-004)', () => {
      withBaseline((repo) => {
        const commit = repo.git(['rev-parse', 'refs/tags/base@1.0.0^{commit}']).trim();
        repo.git(['tag', '-d', 'base@1.0.0']);
        repo.git(['tag', 'base@1.0.0', commit]);
        fails(check(repo), /base@1\.0\.0: the tag is not annotated/);
      });
    });

    it('fails on a tag moved off the catalog\'s commit', () => {
      withBaseline((repo) => {
        repo.git(['tag', '-d', 'base@1.0.0']);
        repo.git(['tag', '-a', '-m', 'moved', 'base@1.0.0', 'HEAD']);
        fails(check(repo), /base@1\.0\.0: commit [0-9a-f]+ is not the tag's target/);
      });
    });

    it('fails on a digest that does not recompute', () => {
      withBaseline((repo) => {
        const file = join(repo.dir, 'catalog.yaml');
        const catalog = parse(readFileSync(file, 'utf8')) as Doc;
        const base = (catalog['packs'] as Doc[]).find((pack) => pack['id'] === 'base');
        const entry = (base?.['versions'] as Doc[])[0];
        if (entry !== undefined) entry['digest'] = `sha256:${'0'.repeat(64)}`;
        writeFileSync(file, stringify(catalog));
        repo.commitAll('digest edited');
        fails(check(repo), /base@1\.0\.0: the digest recomputes/);
      });
    });

    it('fails on a catalog that is not YAML at HEAD, exit 1', () => {
      withBaseline((repo) => {
        repo.write('catalog.yaml', 'format: 2\npacks: [\n');
        repo.commitAll('broken catalog');
        const result = check(repo);
        fails(result, /catalog\.yaml/);
        assert.ok(result.lines.every((line) => !/tags/.test(line)), result.lines.join('\n'));
      });
    });

    it('lists every pack that fails before the exit', () => {
      withBaseline((repo) => {
        repo.git(['tag', '-d', 'base@1.0.0']);
        repo.git(['tag', '-d', 'methodology/kanban@1.0.0']);
        fails(check(repo), /base@1\.0\.0: the tag does not exist/,
          /methodology\/kanban@1\.0\.0: the tag does not exist/);
      });
    });

    it('reads each pack from its tag: a pack changed after its release passes', () => {
      withBaseline((repo) => {
        repo.write('packs/base/directives/claims.md', '# Claims\n\nMoved on.\n');
        repo.commitAll('base moves past its release');
        passes(check(repo));
      });
    });

    it('fails with compose\'s message on a composition error', () => {
      withBaseline((repo) => {
        editRecord(repo, (current) => {
          current['parameters'] = {};
        });
        fails(check(repo), /project_name/);
      });
    });
  });

  describe('built-in/ (criterion 4)', () => {
    it('names a file neither composed nor added, and a composed file missing', () => {
      withBaseline((repo) => {
        repo.write('.wingfoil/directives/built-in/extra.md', '# Extra\n');
        unlinkSync(join(repo.dir, '.wingfoil/workflows/built-in/delivery.yaml'));
        repo.commitAll('changed');
        fails(check(repo),
          /^\.wingfoil\/directives\/built-in\/extra\.md: not composed and not a recorded addition$/,
          /^\.wingfoil\/workflows\/built-in\/delivery\.yaml: composed, missing$/);
      });
    });

    it('names a composed file whose bytes differ', () => {
      withBaseline((repo) => {
        repo.write('.wingfoil/directives/built-in/claims.md', 'edited by hand\n');
        repo.commitAll('edited');
        fails(check(repo),
          /^\.wingfoil\/directives\/built-in\/claims\.md: the bytes differ from the composition$/);
      });
    });

    it('names an addition whose bytes differ from its recorded sha256', () => {
      withBaseline((repo) => {
        repo.write(ADDED, 'changed\n');
        repo.commitAll('edited');
        fails(check(repo), /^\.wingfoil\/directives\/built-in\/testing\.md: the bytes differ from its recorded sha256$/);
      });
    });

    it('names a recorded file addition that is absent', () => {
      withBaseline((repo) => {
        unlinkSync(join(repo.dir, ADDED));
        repo.commitAll('removed');
        fails(check(repo), /testing\.md: a recorded addition, missing/);
      });
    });

    it('ignores .gitkeep files', () => {
      withBaseline((repo) => {
        mkdirSync(join(repo.dir, '.wingfoil/memory/templates/built-in'), { recursive: true });
        repo.write('.wingfoil/memory/templates/built-in/.gitkeep', '');
        repo.write('.wingfoil/directives/built-in/.gitkeep', '');
        repo.commitAll('kept');
        passes(check(repo));
      });
    });

    it('reads the working tree: an uncommitted edit is reported', () => {
      withBaseline((repo) => {
        repo.write('.wingfoil/workflows/built-in/retrospective.yaml', 'format: 1\n');
        fails(check(repo), /retrospective\.yaml: the bytes differ from the composition/);
      });
    });

    it('refuses a composed file listed as an addition', () => {
      withBaseline((repo) => {
        const path = '.wingfoil/directives/built-in/claims.md';
        editRecord(repo, (current) => {
          additions(current).push({ file: path, sha256: sha256(readFileSync(join(repo.dir, path),
            'utf8')), decision: 'dl-001' });
        });
        fails(check(repo), /claims\.md/);
      });
    });
  });

  describe('the YAML files (criterion 4)', () => {
    it('names a nested key whose value differs, and a composed key missing', () => {
      withBaseline((repo) => {
        editYaml(repo, 'memory.yaml', (doc) => {
          const release = (doc['types'] as Doc)['release'] as Doc;
          release['path'] = 'elsewhere/{id}.md';
          delete release['id_pattern'];
        });
        fails(check(repo), /^\.wingfoil\/memory\.yaml: types\.release\.path: differs from the composition$/,
          /^\.wingfoil\/memory\.yaml: types\.release\.id_pattern: composed, missing$/);
      });
    });

    it('names a key neither composed nor added', () => {
      withBaseline((repo) => {
        editYaml(repo, 'memory.yaml', (doc) => {
          (doc['types'] as Doc)['extra'] = { path: 'docs/extra/{id}.md' };
        });
        fails(check(repo), /^\.wingfoil\/memory\.yaml: types\.extra: not composed and not a recorded addition$/);
      });
    });

    it('passes an override of a value and an override that removes a key', () => {
      withBaseline((repo) => {
        editYaml(repo, 'memory.yaml', (doc) => {
          const release = (doc['types'] as Doc)['release'] as Doc;
          release['path'] = 'elsewhere/{id}.md';
          delete release['id_pattern'];
        });
        editRecord(repo, (current) => {
          overrides(current).push(
            { yaml: 'memory.yaml', key: 'types.release.path', value: 'elsewhere/{id}.md',
              decision: 'dl-001' },
            { yaml: 'memory.yaml', key: 'types.release.id_pattern', remove: true,
              decision: 'dl-001' });
        });
        passes(check(repo));
      });
    });

    it('names a value that differs from its override', () => {
      withBaseline((repo) => {
        editRecord(repo, (current) => {
          overrides(current).push({ yaml: 'memory.yaml', key: 'types.release.path',
            value: 'elsewhere/{id}.md', decision: 'dl-001' });
        });
        fails(check(repo), /^\.wingfoil\/memory\.yaml: types\.release\.path: differs from its override$/);
      });
    });

    it('refuses an override of a key the composition does not have', () => {
      withBaseline((repo) => {
        editRecord(repo, (current) => {
          overrides(current).push({ yaml: 'memory.yaml', key: 'types.ghost.path', value: 'x',
            decision: 'dl-001' });
        });
        fails(check(repo), /types\.ghost\.path/);
      });
    });

    it('addresses a list item by its name', () => {
      withBaseline((repo) => {
        editYaml(repo, 'dna.yaml', (doc) => {
          const agents = (doc['team'] as Doc)['agents'] as Doc[];
          if (agents[0] !== undefined) agents[0]['executes_as'] = ['reviewer'];
        });
        fails(check(repo), /^\.wingfoil\/dna\.yaml: team\.agents\[bot\]\.executes_as: differs from the composition$/);
      });
    });

    it('compares items addressed by name with their order aside', () => {
      withBaseline((repo) => {
        editYaml(repo, 'dna.yaml', (doc) => {
          const agents = (doc['team'] as Doc)['agents'] as Doc[];
          agents.unshift({ name: 'helper', executes_as: ['reviewer'] });
        });
        editRecord(repo, (current) => {
          additions(current).push({ yaml: 'dna.yaml', key: 'team.agents[helper]',
            decision: 'dl-001' });
        });
        passes(check(repo));
      });
    });

    it('passes list members added after the composed ones, and fails them placed first', () => {
      withBaseline((repo) => {
        const member = 'workflows/custom/local.yaml';
        editRecord(repo, (current) => {
          additions(current).push({ yaml: 'workflows.yaml', key: 'include', members: [member],
            decision: 'dl-001' });
        });
        editYaml(repo, 'workflows.yaml', (doc) => {
          (doc['include'] as string[]).push(member);
        });
        passes(check(repo));
        editYaml(repo, 'workflows.yaml', (doc) => {
          const include = doc['include'] as string[];
          include.pop();
          include.unshift(member);
        });
        fails(check(repo), /^\.wingfoil\/workflows\.yaml: include: differs from the composition$/);
      });
    });

    it('passes a list overridden whole', () => {
      withBaseline((repo) => {
        const sequence = ['draft', 'review', 'done'];
        editYaml(repo, 'memory.yaml', (doc) => {
          ((doc['defaults'] as Doc)['states'] as Doc)['sequence'] = sequence;
        });
        editRecord(repo, (current) => {
          overrides(current).push({ yaml: 'memory.yaml', key: 'defaults.states.sequence',
            value: sequence, decision: 'dl-001' });
        });
        passes(check(repo));
      });
    });

    it('passes an addition under a composed parent, its subtree not walked', () => {
      withBaseline((repo) => {
        editYaml(repo, 'memory.yaml', (doc) => {
          (doc['types'] as Doc)['note'] = { path: 'docs/note/{id}.md', extra: { deep: [1, 2] } };
        });
        editRecord(repo, (current) => {
          additions(current).push({ yaml: 'memory.yaml', key: 'types.note', decision: 'dl-001' });
        });
        passes(check(repo));
      });
    });

    it('names a recorded key addition that is absent, and a recorded member absent', () => {
      withBaseline((repo) => {
        editRecord(repo, (current) => {
          additions(current).push(
            { yaml: 'memory.yaml', key: 'types.owner', decision: 'dl-001' },
            { yaml: 'workflows.yaml', key: 'include', members: ['workflows/custom/x.yaml'],
              decision: 'dl-001' });
        });
        fails(check(repo), /^\.wingfoil\/memory\.yaml: types\.owner: a recorded addition, missing$/,
          /^\.wingfoil\/workflows\.yaml: include/);
      });
    });

    it('refuses an addition whose parent the composition does not have', () => {
      withBaseline((repo) => {
        editYaml(repo, 'roles.yaml', (doc) => {
          doc['newtop'] = { x: 1 };
        });
        editRecord(repo, (current) => {
          additions(current).push({ yaml: 'roles.yaml', key: 'newtop.x', decision: 'dl-001' });
        });
        const result = check(repo);
        fails(result, /roles\.yaml newtop\.x.*newtop/);
        assert.ok(result.lines.every((line) => !/not composed and not a recorded/.test(line)),
          result.lines.join('\n'));
      });
    });

    it('refuses an item addition whose list is not composed, and one under a scalar', () => {
      withBaseline((repo) => {
        editYaml(repo, 'dna.yaml', (doc) => {
          (doc['team'] as Doc)['helpers'] = [{ name: 'h' }];
          (doc['project'] as Doc)['name'] = { sub: 1 };
        });
        editRecord(repo, (current) => {
          additions(current).push(
            { yaml: 'dna.yaml', key: 'team.helpers[h]', decision: 'dl-001' },
            { yaml: 'dna.yaml', key: 'project.name.sub', decision: 'dl-001' });
        });
        const result = check(repo);
        fails(result, /dna\.yaml team\.helpers\[h\]: .*team\.helpers/,
          /dna\.yaml project\.name\.sub: .*project\.name/);
        assert.ok(result.lines.every((line) => !/not composed and not a recorded/.test(line)),
          result.lines.join('\n'));
      });
    });

    it('fails on a YAML syntax error in a compared file, one line', () => {
      withBaseline((repo) => {
        repo.write('.wingfoil/roles.yaml', 'format: 1\nglobal: [\n');
        repo.commitAll('broken');
        const result = check(repo);
        fails(result, /roles\.yaml/);
        assert.equal(result.lines.filter((line) => line.includes('roles.yaml')).length, 1);
      });
    });

    it('lists the differences in a fixed order: by file, then by key', () => {
      withBaseline((repo) => {
        repo.write('.wingfoil/directives/built-in/zz.md', '# Z\n');
        repo.write('.wingfoil/directives/built-in/aa.md', '# A\n');
        editYaml(repo, 'memory.yaml', (doc) => {
          (doc['types'] as Doc)['zz'] = {};
          (doc['defaults'] as Doc)['extra'] = 1;
        });
        editRecord(repo, (current) => {
          additions(current).push({ yaml: 'memory.yaml', key: 'types.b', decision: 'dl-001' });
        });
        repo.write('AGENTS.md', '# Demo\n');
        repo.commitAll('several');
        assert.deepEqual(check(repo).lines, [
          '.wingfoil/directives/built-in/aa.md: not composed and not a recorded addition',
          '.wingfoil/directives/built-in/zz.md: not composed and not a recorded addition',
          '.wingfoil/memory.yaml: defaults.extra: not composed and not a recorded addition',
          '.wingfoil/memory.yaml: types.b: a recorded addition, missing',
          '.wingfoil/memory.yaml: types.zz: not composed and not a recorded addition',
          'AGENTS.md: no generated region',
          'check:composition: 6 difference(s)',
        ]);
      });
    });

    it('refuses a composed key listed as an addition', () => {
      withBaseline((repo) => {
        editRecord(repo, (current) => {
          additions(current).push({ yaml: 'memory.yaml', key: 'types.release',
            decision: 'dl-001' });
        });
        fails(check(repo), /types\.release/);
      });
    });

    it('refuses members on a key not composed as a plain list, and a member already composed',
      () => {
        withBaseline((repo) => {
          editRecord(repo, (current) => {
            additions(current).push(
              { yaml: 'memory.yaml', key: 'types', members: ['x'], decision: 'dl-001' },
              { yaml: 'workflows.yaml', key: 'include',
                members: ['workflows/built-in/delivery.yaml'], decision: 'dl-001' });
          });
          fails(check(repo), /memory\.yaml.*types/, /delivery\.yaml/);
        });
      });

    it('ignores the top-level version, comments and key order', () => {
      withBaseline((repo) => {
        const file = join(repo.dir, '.wingfoil/dna.yaml');
        const doc = parse(readFileSync(file, 'utf8')) as Doc;
        doc['version'] = 7;
        const reordered: Doc = { team: doc['team'], ...doc };
        writeFileSync(file, `# A comment the composition does not have.\n${stringify(reordered)}`);
        repo.commitAll('version bumped');
        passes(check(repo));
      });
    });
  });

  describe('AGENTS.md (criterion 4)', () => {
    it('names a missing AGENTS.md', () => {
      withBaseline((repo) => {
        unlinkSync(join(repo.dir, 'AGENTS.md'));
        repo.commitAll('removed');
        fails(check(repo), /^AGENTS\.md: missing$/);
      });
    });

    it('names an AGENTS.md with no generated region', () => {
      withBaseline((repo) => {
        repo.write('AGENTS.md', '# Demo\n\nNo region.\n');
        repo.commitAll('no region');
        fails(check(repo), /^AGENTS\.md: no generated region$/);
      });
    });

    it('names an AGENTS.md with two generated regions', () => {
      withBaseline((repo) => {
        repo.write('AGENTS.md', `# Demo\n\n${REGION_TEXT}\n${REGION_TEXT}`);
        repo.commitAll('two regions');
        fails(check(repo), /^AGENTS\.md: more than one generated region$/);
      });
    });

    it('names a region that differs, and ignores the text around it', () => {
      withBaseline((repo) => {
        repo.write('AGENTS.md', `# Other title\r\n\r\nOther intro.\n\n${REGION_TEXT}`);
        repo.commitAll('outside changed');
        passes(check(repo));
        repo.write('AGENTS.md', REGION_TEXT.replace('Work by', 'Ignore'));
        repo.commitAll('region changed');
        fails(check(repo), /^AGENTS\.md: the generated region differs from the composition$/);
      });
    });
  });

  describe('side effects (criterion 3)', () => {
    it('leaves the tree as it was and removes its temporary directory, on a pass and a failure',
      () => {
        withBaseline((repo) => {
          const before = temporaries();
          const was = state(repo);
          passes(check(repo));
          assert.equal(state(repo), was);
          repo.write('.wingfoil/directives/built-in/extra.md', '# Extra\n');
          repo.commitAll('stray');
          const failing = state(repo);
          fails(check(repo), /extra\.md/);
          assert.equal(state(repo), failing);
          assert.deepEqual(temporaries(), before);
        });
      });
  });
});
