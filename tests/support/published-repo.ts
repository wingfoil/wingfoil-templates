import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse, stringify } from 'yaml';

import { packDigest } from '../../src/digest';
import { rootOutputs, runIndex } from '../../src/index';
import { workingTree } from '../../src/index-source';
import { TestRepo } from './git-repo';
import { writeExamples } from './examples';
import { FOUNDATION_COMPOSABLE as FOUNDATION, KANBAN, writePack } from './pack-tree';
import type { PackSpec } from './pack-tree';
import { FIXTURE_CATALOG } from './paths';

type Doc = Record<string, unknown>;

/** A fictional WingFoil release with format_key: true, in fixture compat files only (task-014). */
export const STUB_RELEASE = '9.0.0';

/**
 * This repository's compat.yaml as it stood with WingFoil 0.2.2 alone, frozen so that the fixture
 * ranges do not move when the real file gains a release (task-035); a test holds it a byte prefix
 * of the real file. At format 2, with the bindings kind, which 0.2.2 does not read (task-122).
 */
export const FROZEN_COMPAT = `format: 2
kinds:
  dna: ".wingfoil/dna.yaml"
  memory: ".wingfoil/memory.yaml"
  roles: ".wingfoil/roles.yaml"
  workflows: ".wingfoil/workflows.yaml"
  workflow: "a workflow file"
  directive: "a directive file"
  memory-template: "a Memory template"
  bindings: ".wingfoil/workflows/bindings.yaml"
capabilities:
  pack-install: "init, pack add and upgrade install packs from this repository"
  workflow-engine: "WingFoil executes workflows"
releases:
  - wingfoil: 0.2.2
    format_key: false
    reads: { dna: [1], memory: [1], roles: [1], workflows: [1], workflow: [1], directive: [1], memory-template: [1] }
    capabilities: []
    notes: "Predates dl-149: reads format 1 but warns on the format: key."
`;

/**
 * FROZEN_COMPAT with a fictional release appended: by default STUB_RELEASE, from WingFoil 1.0 on;
 * a release below 1.0.0 keeps the tree before it (the line policy, task-016). It reads bindings,
 * as every release from 0.3.0 does (task-122).
 */
export function fixtureCompat(release = STUB_RELEASE): string {
  return `${FROZEN_COMPAT}  - wingfoil: ${release}
    format_key: true
    reads: { dna: [1], memory: [1], roles: [1], workflows: [1], workflow: [1], directive: [1], memory-template: [1], bindings: [1] }
    capabilities: []
`;
}

/** A scratch repository holding packs, this repository's catalog and the fixture compat file. */
export function treeRepo(specs: PackSpec[] = [...FOUNDATION, KANBAN],
  release = STUB_RELEASE, { examples = true } = {}): TestRepo {
  const repo = new TestRepo();
  for (const spec of specs) writePack(repo.dir, spec);
  if (examples) writeExamples(repo.dir, specs);
  repo.write('catalog.yaml', readFileSync(FIXTURE_CATALOG, 'utf8'));
  repo.write('compat.yaml', fixtureCompat(release));
  repo.write('.gitignore', '.cache/\nnode_modules/\n');
  // The index outputs belong to the tree, as in this repository (task-019).
  writeIndex(repo);
  repo.commitAll('the tree');
  return repo;
}

/**
 * Publishes one pack version by hand, as spec-001 §11 orders it: tag, then the catalog commit,
 * with the regenerated index unless `index` is false (a test of an index that cannot be built).
 */
export function publishByHand(repo: TestRepo, packId: string, { index = true } = {}): Doc {
  const manifest = parse(readFileSync(join(repo.dir, 'packs', packId, 'pack.yaml'), 'utf8')) as Doc;
  const version = String(manifest['version']);
  repo.tag(`${packId}@${version}`);
  const commit = repo.git(['rev-parse', 'HEAD']).trim();
  const entry: Doc = {
    version, commit, digest: packDigest(repo.dir, `refs/tags/${packId}@${version}`, packId).digest,
    formats: manifest['formats'], requires_capabilities: manifest['requires_capabilities'],
    requires: manifest['requires'] ?? [], conflicts: manifest['conflicts'] ?? [],
    wingfoil: STUB_RELEASE,
  };
  // A conditional part is copied with its with only (spec-001 §11).
  const conditional = manifest['conditional'];
  if (Array.isArray(conditional)) {
    entry['conditional'] = conditional.map((part) => ({ with: (part as Doc)['with'] }));
  }
  const catalog = parse(readFileSync(join(repo.dir, 'catalog.yaml'), 'utf8')) as Doc;
  // From catalog.yaml format 2 on, the pack.yaml's format, as publish:pack writes it (task-083).
  if (catalog['format'] !== 1) entry['pack_format'] = manifest['format'] ?? 1;
  const packs = catalog['packs'] as Doc[];
  const existing = packs.find((pack) => pack['id'] === packId);
  if (existing === undefined) {
    packs.push({ id: packId, path: `packs/${packId}`, catalog: 'official', status: 'active',
      versions: [entry] });
  } else {
    (existing['versions'] as Doc[]).push(entry);
  }
  repo.write('catalog.yaml', stringify(catalog));
  // The catalog commit carries the regenerated index, as publish:pack's does (task-020).
  if (index) {
    for (const [path, text] of rootOutputs(repo.dir, workingTree(repo.dir))) repo.write(path, text);
  }
  repo.commitAll(`catalog: ${packId}@${version}`);
  return entry;
}

/** Runs npm run index on the repository's working tree (task-019), without committing. */
export function writeIndex(repo: TestRepo): void {
  const result = runIndex(['--tree', repo.dir]);
  if (result.code !== 0) throw new Error(result.lines.join('\n'));
}

/** Runs the index and commits its outputs, for a commit that is not a publication. */
export function reindex(repo: TestRepo, message = 'index'): void {
  writeIndex(repo);
  repo.commitAll(message);
}
