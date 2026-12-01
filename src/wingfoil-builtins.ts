// The built-in directive ids of the pinned WingFoil 0.3.2, read from the files its `init` writes in
// .wingfoil/directives/built-in/ (a scratch repository with a local identity; task-112, W-11): the
// same six as 0.2.2's, first read from its dist/storage/builtin-directives.js. WingFoil publishes
// no interface for them (spec-001 O5, O12); a feedback note reports this copy (task-006, F-019).
export const BUILTIN_DIRECTIVE_IDS: readonly string[] = [
  'architecture',
  'code-quality',
  'code-review',
  'documentation',
  'security',
  'testing',
];
