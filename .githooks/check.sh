#!/bin/sh
# The staged checks of `repository-practice` rules 2 and 5, run by the pre-commit and commit-msg
# hooks (task-120, dl-061 R1 ... R3): `check:texts` from the build, its arguments passed on. It
# never builds: a missing or stale build refuses the commit, naming the command to run.
# Installed once per clone by `npm run hooks:install` (`core.hooksPath`).

# The check's TypeScript sources: the import closure of src/check-texts-cli.ts, one line, read by
# tests/hooks.test.ts.
SOURCES="src/check-texts-cli.ts src/check-texts.ts src/check-texts-paths.ts src/git.ts src/markdown-lines.ts src/region-markers.ts"
CLI=dist/src/check-texts-cli.js

refuse() {
  echo "check:texts hook: $1; the commit is refused (repository-practice rules 2 and 5)." >&2
  exit 1
}

top=$(git rev-parse --show-toplevel) || refuse "not inside a git working tree"
cd "$top" || refuse "cannot enter the top of the working tree"

command -v node >/dev/null 2>&1 \
  || refuse "node is not on the PATH (load it, for example through fnm)"
[ -d node_modules ] || refuse "node_modules/ is missing: run npm ci && npm run build"
[ -f "$CLI" ] || refuse "the check is not built: run npm run build"
if [ -n "$(find -L package-lock.json -newer "$CLI" 2>/dev/null)" ]; then
  refuse "package-lock.json is newer than the build: run npm ci && npm run build"
fi
# shellcheck disable=SC2086 # the sources' list is split on purpose
if [ -n "$(find -L $SOURCES tsconfig.json -newer "$CLI" 2>/dev/null)" ]; then
  refuse "the build is older than the check's sources: run npm run build"
fi

node "$CLI" "$@"
status=$?
[ "$status" -eq 0 ] && exit 0
[ "$status" -eq 1 ] && refuse "check:texts exited 1: its findings or its error above"
refuse "check:texts failed (exit $status)"
