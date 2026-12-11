// `npm run compose -- --tree <dir> --out <dir> [--param <name>=<value>]…
// [--bindings-map <path>] <entry>…`: the reference composer (adr-001) from the command line. The
// catalog is the tree's catalog.yaml; --bindings-map names the project map (spec-004 §3.3), a
// YAML file merged last into .wingfoil/workflows/bindings.yaml and never substituted. Exit 0; 1 on
// a composition, resolution or catalog error, or a map with a YAML syntax error or that breaks a
// rule; 2 on an I/O error (a map missing or unreadable included) or a non-empty --out; 3 on bad
// usage.
import { join } from 'node:path';
import { parseArgs } from 'node:util';

import { CatalogError, loadCatalog } from './catalog';
import { composeDocuments } from './compose-documents';
import { CompositionError } from './composition-error';
import { OutputError, planOutput, writeOutput } from './output';
import { ResolveError } from './resolve';
import { YamlError, loadYamlFile } from './yaml-load';

const USAGE = 'usage: compose --tree <dir> --out <dir> [--param <name>=<value>]... '
  + '[--bindings-map <path>] <entry>...';

class UsageError extends Error {}

interface Outcome {
  code: number;
  message?: string;
  /** The notices of a composition that succeeded: the tensions', then the map's (§17 step 8). */
  notices?: string[];
}

function parameters(raw: string[]): Record<string, string> {
  const values: Record<string, string> = {};
  for (const entry of raw) {
    const at = entry.indexOf('=');
    if (at <= 0) throw new UsageError(`--param ${JSON.stringify(entry)} is not <name>=<value>`);
    const name = entry.slice(0, at);
    if (Object.hasOwn(values, name)) throw new UsageError(`--param ${name} is given twice`);
    values[name] = entry.slice(at + 1);
  }
  return values;
}

function parseCompose(argv: string[]) {
  return parseArgs({
    args: argv,
    options: {
      tree: { type: 'string' },
      out: { type: 'string' },
      param: { type: 'string', multiple: true },
      'bindings-map': { type: 'string' },
    },
    allowPositionals: true,
    strict: true,
  });
}

function compose(argv: string[]): string[] {
  let parsed: ReturnType<typeof parseCompose>;
  try {
    parsed = parseCompose(argv);
  } catch (error) {
    throw new UsageError(error instanceof Error ? error.message : String(error));
  }
  const { tree, out, param, 'bindings-map': mapPath } = parsed.values;
  if (tree === undefined || out === undefined || parsed.positionals.length === 0) {
    throw new UsageError('--tree, --out and at least one entry are required');
  }
  const given = parameters(param ?? []);
  // A map missing or unreadable is an I/O error (exit 2), one that does not parse a syntax error.
  const bindingsMap = mapPath === undefined ? undefined : loadYamlFile(mapPath, mapPath).data;
  const catalog = loadCatalog(join(tree, 'catalog.yaml'));
  const composed = composeDocuments(tree, catalog, parsed.positionals, given,
    { givenAsText: true, ...(bindingsMap === undefined ? {} : { bindingsMap }) });
  writeOutput(out, planOutput(composed, catalog));
  return composed.notices;
}

export function runCompose(argv: string[]): Outcome {
  try {
    const notices = compose(argv);
    return notices.length === 0 ? { code: 0 } : { code: 0, notices };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (error instanceof UsageError) return { code: 3, message: `${message}\n${USAGE}` };
    if (error instanceof OutputError) return { code: 2, message };
    if (error instanceof YamlError) return { code: error.reason === 'syntax' ? 1 : 2, message };
    if (error instanceof CompositionError || error instanceof ResolveError) {
      return { code: 1, message };
    }
    if (error instanceof CatalogError) return { code: 1, message };
    throw error;
  }
}

if (require.main === module) {
  const outcome = runCompose(process.argv.slice(2));
  for (const notice of outcome.notices ?? []) process.stderr.write(`${notice}\n`);
  if (outcome.message !== undefined) process.stderr.write(`${outcome.message}\n`);
  process.exitCode = outcome.code;
}
