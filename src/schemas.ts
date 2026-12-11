// The JSON Schemas of schema/ (spec-001 §5, §6, §11, §12, §14, §15): one per kind, plus the frozen
// copies of its earlier formats (pack and catalog 1 and 2, compat 1), compiled once with Ajv2020
// as adr-003 fixes it: strict, union types allowed, every error reported.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Ajv2020 from 'ajv/dist/2020';
import type { ErrorObject, ValidateFunction } from 'ajv';

export const SCHEMA_KINDS = ['pack', 'catalog', 'compat', 'preset', 'transition'] as const;
export type SchemaKind = (typeof SCHEMA_KINDS)[number];

/**
 * Each kind's frozen formats, each kept as `<kind>.v<n>.schema.json` (spec-001 §5, spec-004 §3.5):
 * pack and catalog 1 and 2, compat 1.
 */
export const FROZEN_FORMATS: Readonly<Partial<Record<SchemaKind, readonly number[]>>> = {
  pack: [1, 2],
  catalog: [1, 2],
  compat: [1],
};

/**
 * spec-001 §5's rule, shared with the index's schema: the frozen format `data` reads, its `format`
 * when that is one of `frozen`; undefined, for the current schema, for any other value, absent
 * included.
 */
export function frozenFormatOf(frozen: readonly number[], data: unknown): number | undefined {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return undefined;
  const format = (data as Record<string, unknown>)['format'];
  return typeof format === 'number' && frozen.includes(format) ? format : undefined;
}

/** The frozen format `data` of `kind` reads, or undefined for the current schema. */
export function frozenFormat(kind: SchemaKind, data: unknown): number | undefined {
  return frozenFormatOf(FROZEN_FORMATS[kind] ?? [], data);
}

/** Whether a file reads format 1's frozen schema: its `format` is 1. */
export function readsFormatOne(data: unknown): boolean {
  return frozenFormatOf([1], data) === 1;
}

/** The file under schema/ that validates `data` of `kind`, by the rule of `frozenFormat`. */
export function schemaFile(kind: SchemaKind, data: unknown): string {
  const frozen = frozenFormat(kind, data);
  return `${kind}${frozen === undefined ? '' : `.v${frozen}`}.schema.json`;
}

export interface SchemaError {
  keyword: string;
  /** JSON pointer of the offending value, or of the mapping for a key error; '' is the root. */
  instancePath: string;
  message: string;
}

export interface SchemaSet {
  /** What Ajv logged while compiling; strict mode makes any of it a defect of the schemas. */
  warnings: string[];
  validate(kind: SchemaKind, data: unknown): SchemaError[];
}

/** schema/ at the repository root, from the compiled module under dist/src/. */
export const SCHEMA_DIR = join(__dirname, '..', '..', 'schema');

function describe(error: ErrorObject): string {
  const params = error.params as Record<string, unknown>;
  // Ajv's `required` message names the key already; `additionalProperties` does not.
  const name = params['additionalProperty'];
  const message = error.message ?? error.keyword;
  return typeof name === 'string' ? `${message} (${name})` : message;
}

let shared: SchemaSet | undefined;

/** The schemas of this repository, compiled once per process. */
export function repositorySchemas(): SchemaSet {
  shared ??= loadSchemas();
  return shared;
}

export function loadSchemas(dir: string = SCHEMA_DIR): SchemaSet {
  const warnings: string[] = [];
  const record = (...args: unknown[]): void => {
    warnings.push(args.map(String).join(' '));
  };
  const ajv = new Ajv2020({
    strict: true,
    allowUnionTypes: true,
    allErrors: true,
    logger: { log: () => undefined, warn: record, error: record },
  });
  // Keyed by file name: a kind with frozen formats has one per format, chosen by `schemaFile`.
  const validators = new Map<string, ValidateFunction>();
  const files = SCHEMA_KINDS.flatMap((kind) => [`${kind}.schema.json`,
    ...(FROZEN_FORMATS[kind] ?? []).map((format) => `${kind}.v${format}.schema.json`)]);
  for (const file of files) {
    const schema = JSON.parse(readFileSync(join(dir, file), 'utf8')) as object;
    validators.set(file, ajv.compile(schema));
  }
  return {
    warnings,
    validate(kind, data) {
      if (!(SCHEMA_KINDS as readonly string[]).includes(kind)) {
        throw new Error(`unknown schema kind: ${kind}`);
      }
      const validator = validators.get(schemaFile(kind, data));
      if (validator === undefined) throw new Error(`no compiled schema for ${kind}`);
      if (validator(data)) return [];
      // An `if` error only says that its `then` failed; that error is reported on its own.
      return (validator.errors ?? [])
        .filter((error) => error.keyword !== 'if')
        .map((error) => ({
          keyword: error.keyword,
          instancePath: error.instancePath,
          message: describe(error),
        }));
    },
  };
}
