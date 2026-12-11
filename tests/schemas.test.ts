import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import Ajv2020 from 'ajv/dist/2020';

import {
  FROZEN_FORMATS, SCHEMA_KINDS, frozenFormat, loadSchemas, frozenFormatOf, schemaFile,
} from '../src/schemas';
import type { SchemaKind } from '../src/schemas';
import { parseYaml } from '../src/yaml-load';
import { FIXTURES, REPO_ROOT } from './support/paths';

/** task-082's base commit: the schemas of format 1, as they were before format 2 (Acceptance 2). */
const BASE = '493651fe3d57e40e23523ad01350c453085ab949';
/** task-122's base commit: pack and catalog at format 2, compat at format 1, the index at 2. */
const BASE_122 = '9630781e';
const ID_ROOT = 'https://github.com/wingfoil/wingfoil-templates/';

/** The thirteen schema files, relative to the root (task-082 Acceptance 5, task-122 4). */
const SCHEMA_FILES = [
  'schema/catalog.schema.json', 'schema/catalog.v1.schema.json', 'schema/catalog.v2.schema.json',
  'schema/compat.schema.json', 'schema/compat.v1.schema.json',
  'schema/pack.schema.json', 'schema/pack.v1.schema.json', 'schema/pack.v2.schema.json',
  'schema/preset.schema.json', 'schema/transition.schema.json',
  'index/catalog-index.schema.json', 'index/catalog-index.v1.schema.json',
  'index/catalog-index.v2.schema.json',
];

/**
 * Each frozen copy, the file it was copied from, the section its $comment names, the format it
 * freezes and the base commit it equals (task-082 Acceptance 2, task-122 1 … 3, 5).
 */
const FROZEN = [
  ['schema/pack.v1.schema.json', 'schema/pack.schema.json', 'spec-001 §5', 1, BASE],
  ['schema/catalog.v1.schema.json', 'schema/catalog.schema.json', 'spec-001 §5', 1, BASE],
  ['index/catalog-index.v1.schema.json', 'index/catalog-index.schema.json', 'spec-002 §3.3', 1,
    BASE],
  ['schema/pack.v2.schema.json', 'schema/pack.schema.json', 'spec-001 §5', 2, BASE_122],
  ['schema/catalog.v2.schema.json', 'schema/catalog.schema.json', 'spec-001 §5', 2, BASE_122],
  ['schema/compat.v1.schema.json', 'schema/compat.schema.json', 'spec-001 §5', 1, BASE_122],
  ['index/catalog-index.v2.schema.json', 'index/catalog-index.schema.json', 'spec-002 §3.3', 2,
    BASE_122],
] as const;

const schemas = loadSchemas();

function fixtures(kind: string, group: 'valid' | 'invalid'): string[] {
  const dir = join(FIXTURES, 'schema', kind, group);
  return readdirSync(dir).sort().map((name) => join(dir, name));
}

/** `# expect: <keyword> <instance path>`, the first line of an invalid fixture. */
function expectation(text: string): { keyword: string; instancePath: string } {
  const match = /^# expect: (.+) (\/\S*)\n/.exec(text);
  assert.ok(match, 'invalid fixture without an expect line');
  const [, keyword = '', path = ''] = match;
  return { keyword, instancePath: path === '/' ? '' : path };
}

describe('loadSchemas', () => {
  it('compiles the five schemas in strict mode with no warning', () => {
    const kinds = [...SCHEMA_KINDS].sort();
    assert.deepEqual(kinds, ['catalog', 'compat', 'pack', 'preset', 'transition']);
    assert.deepEqual(schemas.warnings, []);
  });

  it('compiles each of the thirteen schema files on its own, in strict mode, with no warning',
    () => {
    const listed = readdirSync(join(REPO_ROOT, 'schema')).filter((name) => name.endsWith('.json'))
      .map((name) => `schema/${name}`).sort();
    assert.deepEqual(listed, SCHEMA_FILES.filter((file) => file.startsWith('schema/')));
    for (const file of SCHEMA_FILES) {
      assert.ok(existsSync(join(REPO_ROOT, file)), `${file} exists`);
      const warnings: string[] = [];
      const record = (...args: unknown[]): void => {
        warnings.push(args.map(String).join(' '));
      };
      const ajv = new Ajv2020({ strict: true, allowUnionTypes: true, allErrors: true,
        logger: { log: () => undefined, warn: record, error: record } });
      ajv.compile(JSON.parse(readFileSync(join(REPO_ROOT, file), 'utf8')) as object);
      assert.deepEqual(warnings, [], file);
    }
    });

  it('drops the if meta-errors and keeps the then error', () => {
    const errors = schemas.validate('pack', {
      format: 1, id: 'base', axis: 'methodology', name: 'base', title: 'B', description: 'd',
      version: '1.0.0', formats: {}, requires_capabilities: [], contents: {},
    });
    assert.ok(errors.length > 0);
    assert.ok(errors.every((error) => error.keyword !== 'if'), JSON.stringify(errors));
  });

  it('names the missing or extra key, at the mapping that holds it', () => {
    const data = { kinds: {}, capabilities: {}, releases: [], extra: 1 };
    const errors = schemas.validate('compat', data);
    const required = errors.find((error) => error.keyword === 'required');
    const additional = errors.find((error) => error.keyword === 'additionalProperties');
    assert.equal(required?.instancePath, '');
    assert.match(required?.message ?? '', /'format'/);
    assert.equal(additional?.instancePath, '');
    assert.match(additional?.message ?? '', /\(extra\)$/);
  });
});

describe('the frozen formats (task-082 Acceptance 2, task-122 Acceptance 1 … 3, 5)', () => {
  for (const [copy, source, section, format, base] of FROZEN) {
    it(`${copy} equals ${source} at ${base.slice(0, 8)} but its $id and $comment`, () => {
      assert.ok(existsSync(join(REPO_ROOT, copy)), `${copy} exists`);
      const frozen = JSON.parse(readFileSync(join(REPO_ROOT, copy), 'utf8')) as
        Record<string, unknown>;
      const before = JSON.parse(execFileSync('git', ['show', `${base}:${source}`],
        { cwd: REPO_ROOT, encoding: 'utf8' })) as Record<string, unknown>;
      assert.equal(frozen['$id'], `${ID_ROOT}${copy}`);
      assert.ok(String(frozen['$comment']).startsWith(`Format ${format}, frozen (${section})`),
        copy);
      const rest = (schema: Record<string, unknown>): string[] => Object.keys(schema)
        .filter((key) => key !== '$id' && key !== '$comment');
      assert.deepEqual(rest(frozen), rest(before), 'the same keys, in the same order');
      for (const key of rest(before)) assert.deepEqual(frozen[key], before[key], key);
    });
  }
});

describe('the schema by format (task-082 Acceptance 5)', () => {
  it('reads format 1 only from a format of 1', () => {
    assert.equal(frozenFormatOf([1], { format: 1 }), 1);
    for (const data of [{ format: 2 }, { format: 3 }, {}, { format: '1' }, null, [], 1]) {
      assert.equal(frozenFormatOf([1], data), undefined, JSON.stringify(data));
    }
  });

  it('holds each kind\'s frozen formats: pack and catalog 1 and 2, compat 1 (task-122)', () => {
    const frozen = Object.fromEntries(SCHEMA_KINDS.map((kind) =>
      [kind, [...(FROZEN_FORMATS[kind] ?? [])]]));
    assert.deepEqual(frozen,
      { pack: [1, 2], catalog: [1, 2], compat: [1], preset: [], transition: [] });
  });

  /** Each kind, a format and the file it reads; absent and unknown formats read the current one. */
  const BY_FORMAT: [SchemaKind, unknown, number | undefined, string][] = [
    ['pack', { format: 1 }, 1, 'pack.v1.schema.json'],
    ['pack', { format: 2 }, 2, 'pack.v2.schema.json'],
    ['pack', { format: 3 }, undefined, 'pack.schema.json'],
    ['pack', { format: 4 }, undefined, 'pack.schema.json'],
    ['pack', {}, undefined, 'pack.schema.json'],
    ['pack', { format: '2' }, undefined, 'pack.schema.json'],
    ['catalog', { format: 1 }, 1, 'catalog.v1.schema.json'],
    ['catalog', { format: 2 }, 2, 'catalog.v2.schema.json'],
    ['catalog', { format: 3 }, undefined, 'catalog.schema.json'],
    ['catalog', {}, undefined, 'catalog.schema.json'],
    ['compat', { format: 1 }, 1, 'compat.v1.schema.json'],
    ['compat', { format: 2 }, undefined, 'compat.schema.json'],
    ['compat', {}, undefined, 'compat.schema.json'],
    ['preset', { format: 1 }, undefined, 'preset.schema.json'],
    ['transition', { format: 1 }, undefined, 'transition.schema.json'],
    ['pack', null, undefined, 'pack.schema.json'],
    ['catalog', [], undefined, 'catalog.schema.json'],
  ];

  it('chooses the frozen format a file reads, or none for the current schema (task-122)', () => {
    for (const [kind, data, format] of BY_FORMAT) {
      assert.equal(frozenFormat(kind, data), format, `${kind} ${JSON.stringify(data)}`);
    }
  });

  it('names the file of each kind at each format (task-122 Acceptance 4)', () => {
    for (const [kind, data, , file] of BY_FORMAT) {
      assert.equal(schemaFile(kind, data), file, `${kind} ${JSON.stringify(data)}`);
    }
  });

  it('validates each kind at each frozen format against its frozen copy (task-122)', () => {
    // A key only the current format has: refused at each frozen format, by that copy's own rule.
    const pack = (format: number): unknown => parseYaml(readFileSync(join(FIXTURES, 'schema',
      'pack', 'valid', 'f3-bindings-extras-match.yaml'), 'utf8').replace('format: 3',
      `format: ${format}`), 'pack').data;
    assert.deepEqual(schemas.validate('pack', pack(3)), []);
    for (const format of [1, 2]) {
      const errors = schemas.validate('pack', pack(format));
      assert.ok(errors.some((error) => error.instancePath === '/contents'
        && error.keyword === 'additionalProperties'), `${format}: ${JSON.stringify(errors)}`);
      assert.ok(!errors.some((error) => error.instancePath === '/format'),
        `${format}: ${JSON.stringify(errors)}`);
    }
  });

  it('reports a missing or unknown format against the current schema', () => {
    assert.equal(schemaFile('pack', { format: 4 }), 'pack.schema.json');
    const errors = schemas.validate('pack', { format: 4 });
    assert.ok(errors.some((error) => error.keyword === 'const' && error.instancePath === '/format'),
      JSON.stringify(errors));
  });
});

for (const kind of SCHEMA_KINDS) {
  describe(`schema ${kind}`, () => {
    for (const file of fixtures(kind, 'valid')) {
      it(`accepts ${file.slice(FIXTURES.length + 1)}`, () => {
        const data = parseYaml(readFileSync(file, 'utf8'), file).data;
        assert.deepEqual(schemas.validate(kind, data), []);
      });
    }
    for (const file of fixtures(kind, 'invalid')) {
      it(`rejects ${file.slice(FIXTURES.length + 1)}`, () => {
        const text = readFileSync(file, 'utf8');
        const errors = schemas.validate(kind, parseYaml(text, file).data);
        const expected = expectation(text);
        assert.ok(
          errors.some((error) => error.keyword === expected.keyword
            && error.instancePath === expected.instancePath),
          `expected ${JSON.stringify(expected)} among ${JSON.stringify(errors)}`,
        );
      });
    }
  });
}
