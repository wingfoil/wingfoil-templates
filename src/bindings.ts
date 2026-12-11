// The bindings of spec-004 §3 (spec-001 §7.9, §18): a pack's `fragments/bindings.yaml` and the
// project map, their shape and rules, and their merge into `.wingfoil/workflows/bindings.yaml`.
// Stubs (task-123 design): filled by the build.
import type { Problem } from './problems';
import type { ResolvedPack } from './resolve';

/** One binding: exactly one of `run` (with `args`, and a check's `severity`) or `manual: true`. */
export interface BindingEntry {
  run?: string[];
  args?: Record<string, string>;
  severity?: string;
  manual?: boolean;
}

/** A fragment or the project map, as read: `format: 1`, `actions` and `checks`. */
export interface BindingsSource {
  /** The pack id, or `project map`, for messages and notices. */
  owner: string;
  data: unknown;
}

/** The composed file's content and the notices of the project map's replacements. */
export interface MergedBindings {
  /** `format`, `version`, `actions`, `checks`; undefined when no token is bound (no file). */
  doc: Record<string, unknown> | undefined;
  notices: string[];
}

/** A workflow token's name: the text before its first `(` or `:` (spec-004 §2). */
export function tokenName(token: string): string {
  void token;
  throw new Error('tokenName: not implemented (task-123)');
}

/** Whether a pattern anchors both ends: `^` first, an unescaped `$` last. */
export function isAnchored(pattern: string): boolean {
  void pattern;
  throw new Error('isAnchored: not implemented (task-123)');
}

/**
 * The rules a fragment and the project map share: the keys, each entry's form, no built-in token,
 * whole-element placeholders with anchored `args` patterns that compile. One message per breach.
 */
export function bindingsShapeMessages(source: BindingsSource): string[] {
  void source;
  return [];
}

/**
 * The pack-scoped rules of a pack's fragment (spec-001 §18): its tokens used by its own workflows
 * (`actions` by actions, `checks` by checks, its conditional entries' included), and its
 * parameters only as whole quoted scalars, declaring a `match` their default passes. Shared by the
 * lint and the composer.
 */
export function bindingsProblems(tree: string, pack: ResolvedPack): Problem[] {
  void tree;
  void pack;
  return [];
}

/** spec-004 §3.2, §3.3: the packs' fragments in composition order, then the project map. */
export function mergeBindings(fragments: BindingsSource[], map?: BindingsSource): MergedBindings {
  void fragments;
  void map;
  throw new Error('mergeBindings: not implemented (task-123)');
}
