// `SHARD=<n> npm run test:shard`: the built test files of one shard, run by `node --test`
// (task-138).
import { runTestShard } from './test-shard';

if (require.main === module) {
  void runTestShard({ cwd: process.cwd(), env: process.env })
    .then((code) => { process.exitCode = code; });
}
