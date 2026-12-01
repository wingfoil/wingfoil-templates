// Exact-pin check (adr-002, determinism directive): every dependency in package.json is pinned to
// an exact version, and package-lock.json resolves it to that same version; every `overrides` entry
// likewise (task-112). The same holds for each release of the compatibility matrix,
// `src/matrix/wingfoil-<version>/` (task-011), whose only dependency is wingfoil at the version its
// folder names.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const DEPENDENCY_FIELDS = [
  'dependencies',
  'devDependencies',
  'optionalDependencies',
  'peerDependencies',
] as const;

const EXACT_VERSION = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const NPM_ALIAS = /^npm:((?:@[^/@]+\/)?[^@]+)@(.+)$/;

interface Pin {
  packageName: string;
  version: string;
}

export interface CheckResult {
  code: number;
  messages: string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** The package and exact version a dependency spec pins, or undefined if it pins none. */
function parsePin(name: string, spec: string): Pin | undefined {
  const alias = NPM_ALIAS.exec(spec);
  if (alias) {
    const [, packageName = '', version = ''] = alias;
    return EXACT_VERSION.test(version) ? { packageName, version } : undefined;
  }
  return EXACT_VERSION.test(spec) ? { packageName: name, version: spec } : undefined;
}

function checkLocked(field: string, name: string, pin: Pin, lockfile: unknown): string | undefined {
  const packages = isRecord(lockfile) ? lockfile['packages'] : undefined;
  const entry = isRecord(packages) ? packages[`node_modules/${name}`] : undefined;
  if (!isRecord(entry)) {
    return `${field}.${name}: missing from package-lock.json`;
  }
  const lockedName = typeof entry['name'] === 'string' ? entry['name'] : name;
  if (lockedName !== pin.packageName || entry['version'] !== pin.version) {
    return `${field}.${name}: package-lock.json has ${lockedName}@${String(entry['version'])}, `
      + `package.json pins ${pin.packageName}@${pin.version}`;
  }
  return undefined;
}

/**
 * `overrides` (bug-009, task-071): each entry an exact version, and every lockfile entry of that
 * package, top-level or nested, resolving to it. A nested override object is not supported, and an
 * override with no lockfile entry pins nothing. A `$<dependency>` reference is reported as not an
 * exact version; a selector key (`name@range`) and an aliased install are not supported.
 */
function checkOverrides(manifest: unknown, lockfile: unknown): string[] {
  const overrides = isRecord(manifest) ? manifest['overrides'] : undefined;
  if (!isRecord(overrides)) return [];
  const packages = isRecord(lockfile) && isRecord(lockfile['packages']) ? lockfile['packages'] : {};
  const problems: string[] = [];
  for (const [name, spec] of Object.entries(overrides)) {
    if (typeof spec !== 'string') {
      problems.push(`overrides.${name}: a nested override object is not supported`);
      continue;
    }
    if (!EXACT_VERSION.test(spec)) {
      problems.push(`overrides.${name}: ${JSON.stringify(spec)} is not an exact version`);
      continue;
    }
    const keys = Object.keys(packages)
      .filter((key) => key === `node_modules/${name}` || key.endsWith(`/node_modules/${name}`));
    if (keys.length === 0) {
      problems.push(`overrides.${name}: no package-lock.json entry resolves it`);
    }
    for (const key of keys) {
      const entry = packages[key];
      const version = isRecord(entry) ? entry['version'] : undefined;
      if (version !== spec) {
        problems.push(`overrides.${name}: package-lock.json has ${String(version)} at ${key}, `
          + `overrides pins ${spec}`);
      }
    }
  }
  return problems;
}

/** Every problem found, sorted so that the output does not depend on key order. */
export function checkPins(manifest: unknown, lockfile: unknown): string[] {
  const problems: string[] = [...checkOverrides(manifest, lockfile)];
  for (const field of DEPENDENCY_FIELDS) {
    const deps = isRecord(manifest) ? manifest[field] : undefined;
    if (!isRecord(deps)) continue;
    for (const [name, spec] of Object.entries(deps)) {
      const pin = typeof spec === 'string' ? parsePin(name, spec) : undefined;
      const problem = pin
        ? checkLocked(field, name, pin, lockfile)
        : `${field}.${name}: ${JSON.stringify(spec)} is not an exact version`;
      if (problem) problems.push(problem);
    }
  }
  return problems.sort();
}

function readJson(dir: string, file: string): unknown {
  return JSON.parse(readFileSync(join(dir, file), 'utf8'));
}

/** One manifest and its lockfile; `where` prefixes every message (empty for the root). */
function checkDir(dir: string, where: string): CheckResult & { manifest?: Record<string, unknown> } {
  let manifest: unknown;
  let lockfile: unknown;
  try {
    manifest = readJson(dir, 'package.json');
    lockfile = readJson(dir, 'package-lock.json');
  } catch (error) {
    return { code: 2, messages: [`${where}${error instanceof Error ? error.message : String(error)}`] };
  }
  if (!isRecord(manifest)) {
    return { code: 2, messages: [`${where}package.json: not a JSON object`] };
  }
  if (!isRecord(lockfile) || !isRecord(lockfile['packages'])) {
    return { code: 2,
      messages: [`${where}package-lock.json: no \`packages\` map (lockfileVersion < 2)`] };
  }
  const messages = checkPins(manifest, lockfile).map((message) => `${where}${message}`);
  return { code: messages.length > 0 ? 1 : 0, messages, manifest };
}

const RELEASE_DIR = /^wingfoil-((?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*))$/;

/** A matrix release pins wingfoil, at its folder's version, and nothing else. */
function checkRelease(manifest: Record<string, unknown>, version: string, where: string): string[] {
  const deps = DEPENDENCY_FIELDS.flatMap((field) => {
    const value = manifest[field];
    return isRecord(value) ? Object.entries(value).map(([name, spec]) => ({ field, name, spec })) : [];
  });
  const problems = deps
    .filter((dep) => dep.name !== 'wingfoil' || dep.field !== 'dependencies')
    .map((dep) => `${where}${dep.field}.${dep.name}: a matrix release depends on wingfoil only`);
  const wingfoil = deps.find((dep) => dep.name === 'wingfoil' && dep.field === 'dependencies');
  if (wingfoil === undefined || wingfoil.spec !== version) {
    problems.push(`${where}dependencies.wingfoil: must be ${version}, the version of its folder`);
  }
  return problems;
}

export function runCheckPins(dir: string): CheckResult {
  const root = checkDir(dir, '');
  if (root.code === 2) return { code: 2, messages: root.messages };
  let code = root.code;
  const messages = [...root.messages];
  const matrix = join(dir, 'src', 'matrix');
  const releases = existsSync(matrix)
    ? readdirSync(matrix, { withFileTypes: true }).filter((entry) => entry.isDirectory())
      .map((entry) => entry.name).sort()
    : [];
  for (const name of releases) {
    const where = `src/matrix/${name}/`;
    const version = RELEASE_DIR.exec(name)?.[1];
    if (version === undefined) {
      code = Math.max(code, 1);
      messages.push(`src/matrix/${name}: not wingfoil-<MAJOR.MINOR.PATCH>`);
      continue;
    }
    const release = checkDir(join(matrix, name), where);
    const problems = release.manifest === undefined ? []
      : checkRelease(release.manifest, version, where);
    code = Math.max(code, release.code, problems.length > 0 ? 1 : 0);
    messages.push(...release.messages, ...problems);
  }
  return { code, messages };
}

if (require.main === module) {
  const result = runCheckPins(process.cwd());
  for (const message of result.messages) process.stderr.write(`${message}\n`);
  process.exitCode = result.code;
}
