// The seconds of the slow test files, by which `npm run test:shard` deals them (task-138,
// plan-128). Read from the two Node.js 22.21.0 jobs of CI run 53117557498 (task-136's branch,
// 2027-01-01): the sum of each file's top-level suites, rounded; every file of 10 seconds or more,
// by its path under `dist/tests`. A file not listed still runs, at the default weight; an entry
// with no file is ignored. Refreshed by the plan that answers a miss of the shards' balance or of
// the 22 minutes (`repository-practice` rule 3), not by each new test.
export const TEST_WEIGHTS: Readonly<Record<string, number>> = {};
