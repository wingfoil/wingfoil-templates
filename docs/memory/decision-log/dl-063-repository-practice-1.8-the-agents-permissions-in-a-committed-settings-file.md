---
id: dl-063-repository-practice-1.8-the-agents-permissions-in-a-committed-settings-file
type: decision-log
title: "repository-practice 1.8: the agents' permissions in a committed settings file"
status: ready
tags: ["governance","permissions","security"]
---

## Context

dl-062 C1 (the pack retrospective of `governance/pull-request-merge`, GOV-1): the agents'
permissions in a committed `.claude/settings.json`, as asked by the approver on 2026-12-18.
Assessed by plan-115 (`governance-evolution` › `assess`), its outline ruled by the approver on
2026-12-19, "Come raccomandi" (as recommended): the questions below are proposed as plan-115
recommends. A change of the files that set what the agents of this repository may run, so a
governance change (`engine-practice` rule 1).

What it answers (plan-115 › Context, read on `65ab35a2`):
- The approver's request: every software repository of WingFoil holds in `.claude/settings.json`
  (shared, committed) the base of its group plus its own extras; in `.claude/settings.local.json`
  only paths of the machine, never working rules; no rule in the machine's global files. The base
  of the software group, the same for its four repositories, has 98 rules (allow 43, ask 11, deny
  44) and `enabledMcpjsonServers: ["wingfoil"]`; the approver asked three questions with it (Q7).
- Today this repository has no `.claude/` and no `.mcp.json`; `.gitignore` names neither. Almost
  every command the agent runs asks, unless the machine's own settings allow it.
- The agent runs Node.js through fnm and `gh` through a `PATH` prefix; a compound command is
  allowed only if each of its parts is, and the prefix's parts match no rule, so such a command
  keeps asking whatever the rules say.
- The base's CLI wildcard (`npm run -s wingfoil -- *`) also allows `workflow adopt … --apply`, the
  approver's (`engine-practice` rule 3), and a `workflow finalize` of an approver's phase; a global
  option before the verb (`--format json memory approve …`) escapes the base's deny patterns.
- Some scripts write or install: `check:release` runs `npm ci` without `--ignore-scripts` in a
  fresh clone; `validate:publication --evidence` writes a pack-release's Validation;
  `intake:apply` and `migrate:states` write the catalog. Without `--evidence`,
  `validate:publication` only reads.
- WingFoil 0.3.2 has `wingfoil mcp`, a read-only MCP server (Resources and role Prompts over
  stdio); `enabledMcpjsonServers` has no effect without a `.mcp.json` that defines the server.
- `.claude/settings.json` sets what the agent itself may run without asking: an agent never writes,
  edits or commits the settings that govern its own permissions, even at the approver's request.
  The same holds for `.claude/settings.local.json` and `.mcp.json`. When the agent answers "don't
  ask again" to a permission prompt, the harness writes an allow rule into the local settings.
- The commit signature the approver gave on the same day (`Co-Authored-By: Claude Code …` with
  `AI-Model:`, `dna.yaml`'s `claude` renamed) is left to the `governance-evolution` that adopts the
  runner, as the approver's later answer said; the name `claude` is the composition's parameter
  `agent_name`, the key of its additions, `AGENTS.md`'s generated region,
  `wingfoil-release-intake`'s text and the owner of register rows.

## Options

**Q1, the scope:**
1. **The permissions only:** the base, the extras, the local settings, `.mcp.json`, `.gitignore`;
   the signature left to the runner's adoption.
2. The signature too, keeping the id `claude` and changing its `email` and the `Co-Authored-By`
   pair (`engine-practice` rule 7); the commits WingFoil writes left without it on 0.3.2.
3. The signature too, renaming `claude` to `Claude Code` with the composition's parameter, its
   additions, `AGENTS.md`'s region regenerated and the references.

**Q2, the base:**
1. **Copied as given:** its 98 rules and `enabledMcpjsonServers`, none removed or loosened.
2. Copied without the rules this repository has no use for (the runner's, absent here).

**Q3, this repository's extras,** each script rule in both forms (`npm run -s …` and `npm run …`),
as the base writes its own:
1. **As follows:**
   - **allow (30):** `check:pins*`, `check:schemas*`, `check:packs*`, `check:runs*`,
     `check:texts*`, `check:composition*`, `validate`, `validate -- *`, `validate:publication`,
     `validate:publication -- *`, `index*`, `compose*`, `measures*`, `digest*`; `node
     dist/tests/*`; `npx --no-install eslint *`;
   - **ask (8):** `check:release*` (`npm ci` with scripts in a clone); `validate:publication
     *--evidence*` (it writes the Validation; an ask beats an allow); `intake:apply*`,
     `migrate:states*` (they write the catalog). The criterion: a script that writes Memory or the
     catalog, or installs with scripts, asks; the generated `catalog-index.json` (`index`) and
     `compose`'s `--out` folder are outputs the checks regenerate, not the catalog;
   - **deny (14), tightening the base:** `Edit(.claude/**)`, `Write(.claude/**)`,
     `Edit(.mcp.json)`, `Write(.mcp.json)`; `workflow adopt *--apply*` in the CLI's four forms;
     `git push origin main*`, `git push * main`, `git push *:main*`, `git push
     *refs/heads/main*`; `git add .claude*`, `git add .mcp.json*`;
   - not listed, so they keep asking: `clean`, `feedback:note`, `hooks:install`, `site`, the other
     `intake:*` scripts; `publish:pack` stays denied by the base (`npm run [-s] publish*`); `git
     push` stays asked by the base until the runner's adoption, when it moves to deny and the
     approver pushes through the runner (the runner's register row carries it).
2. Only the allow rules, no tightening.

**Q4, the local settings:**
1. **An `env` `PATH` only,** written in full (no expansion in the settings), naming fnm's
   installation directory of Node.js 22.21.0 (not the temporary one `fnm env` makes) and `gh`'s
   directory before the system's, so that commands run bare and the rules see them; no
   `permissions` key, no "don't ask again" answer; `.gitignore` gains
   `.claude/settings.local.json`. If the agent's shell does not keep the `PATH` (R8's check), the
   prefixes stay and those commands keep asking.
2. No local settings: the prefixes stay.

**Q5, `.mcp.json`:**
1. **Added,** the `wingfoil` server run by `npx --no-install wingfoil mcp`, so that
   `enabledMcpjsonServers` takes effect; it needs `node` on Q4's `PATH`.
2. Not added; `enabledMcpjsonServers` kept as the base's, without effect.

**Q6, where the rule lives:**
1. **A new `repository-practice` rule 10,** the directive 1.7 → 1.8, `Precedence: governance`
   kept: the rule only adds obligations, and the settings' own deny rules carry the security part;
   dl-061 R6 kept `governance` for rule 2 likewise.
2. A `custom/` directive of its own with `Precedence: security` (classes 1 … 3 follow the
   subject), as dl-061 Q6 option 2 offered for rule 2.

**Q7, the answers to the approver's three questions:** no option; given back once applied:
- (1) whether something used every day is missing from the base: nothing this repository cannot
  live with; `git branch` as a list, `git worktree add` and `remove`, `git tag -l`, `git config
  --get`, `jq`, `head`, `grep` and `npm ci` without `--ignore-scripts` (after every clean
  worktree) keep asking, accepted; reported: a global option before the verb escapes the deny
  patterns, and the CLI's wildcard allows `workflow adopt … --apply` and a finalize of an
  approver's phase, which this repository denies (Q3) or keeps by discipline;
- (2) `git checkout`, `switch`, `merge` and `worktree add` stay in ask: the main checkout is never
  switched, a merge into `main` is `--no-ff` with the approver's OK, worktrees go under a scratch
  folder;
- (3) the extras of Q3, and `.mcp.json` added (Q5).

## Decision

The points below are **proposed**; they become rulings when the approver approves this element.

- **R1 — Q1, Option 1.**
- **R2 — Q2, Option 1.**
- **R3 — Q3, Option 1.**
- **R4 — Q4, Option 1.**
- **R5 — Q5, Option 1.**
- **R6 — Q6, Option 1.** Rule 10's text:

  > 10. **The agents' permissions.** `.claude/settings.json`, committed, holds the permissions of
  >     the agents that work here: the software group's base as the approver gives it, plus this
  >     repository's extras; `.mcp.json`, committed, the MCP servers it enables;
  >     `.claude/settings.local.json`, never committed, only this machine's paths (an `env` `PATH`),
  >     no `permissions` key. Each changes only through `governance-evolution`. An agent never
  >     writes, edits, stages or commits these files, even at the approver's request: it drafts them
  >     in the decision-log, the approver writes and commits them, and the agent reads them against
  >     it. Their deny rules cover the agent's edit tools in this checkout and a `git add` whose
  >     first argument names them; any other staging (an option or `--` before them, `-A`, `.`,
  >     `-u`, `-f`, `git commit -a` or with paths), a write through the shell, and a worktree's
  >     copies of these files are not covered and are kept by this rule. An agent does not answer
  >     "don't ask again" to a permission prompt (it writes an allow rule into the local settings);
  >     a rule one leaves is removed, or moved through `governance-evolution`, and each
  >     retrospective reads that the local file holds no `permissions` key. An agent's worktrees go
  >     under a scratch folder, never under `.claude/`. An agent never asks to push `main`, a bare
  >     `git push` from `main` included. In force since <1.8's commit date>, its files from the
  >     approver's commit of them (dl-063 R3 … R6).

  The directive's opening paragraph names rule 10 ("its rule 10 to every role that runs an agent
  here or changes its settings (dl-063)"), its title and name gain "agents' permissions", its
  Version 1.8 and Date set at the application.
- **R7 — Q7** as stated.
- **R8 — Applied after approval** by plan-115's `apply`, on `main`, no tooling task, in this order:
  - claude commits `repository-practice` 1.8 (R6) and `.gitignore` with
    `.claude/settings.local.json`;
  - the approver writes `.claude/settings.json` and `.mcp.json` as below, byte for byte, and
    commits them; the approver writes `.claude/settings.local.json` (Q4), never committed;
  - claude reads the committed files against this element (the JSON compared key by key) and, at the
    agent's next start, checks: bare `node --version` and `gh --version`; the hooks running on a
    commit; the `wingfoil` server connected; each extra allow and ask rule acting as written; each
    deny tried only on an inert target (`workflow adopt <a plan id that does not exist> --apply`),
    the file denies tried by the approver from the root and from a subfolder; the local settings
    holding no `permissions` key. The readings are recorded below; a failure goes back to the
    approver with a fix;
  - `docs/owed-items.md`: the permissions row moved to Closed; the runner's row gains `git push`'s
    move to deny;
  - the sequencer's Notes record this run between W17's two pack cycles, opening no wave;
  - `AGENTS.md` unchanged (R1 keeps the name `claude`);
  - every push of `main` the approver's, read with `git ls-remote` before its CI;
  - the answers of Q7 given back to the approver.

**`.claude/settings.json`** (the base, then this repository's extras, in each list):

```json
{
  "enabledMcpjsonServers": [
    "wingfoil"
  ],
  "permissions": {
    "allow": [
      "Bash(npm run -s wingfoil -- *)",
      "Bash(npm run wingfoil -- *)",
      "Bash(npx --no-install wingfoil *)",
      "Bash(git status)",
      "Bash(git status *)",
      "Bash(git log *)",
      "Bash(git show *)",
      "Bash(git diff *)",
      "Bash(git rev-parse *)",
      "Bash(git rev-list *)",
      "Bash(git merge-base *)",
      "Bash(git ls-files *)",
      "Bash(git ls-tree *)",
      "Bash(git grep *)",
      "Bash(git branch --show-current)",
      "Bash(git worktree list *)",
      "Bash(git fetch)",
      "Bash(git fetch *)",
      "Bash(git ls-remote *)",
      "Bash(git add *)",
      "Bash(git commit *)",
      "Bash(npm run -s build*)",
      "Bash(npm run build*)",
      "Bash(npm run -s test*)",
      "Bash(npm run test*)",
      "Bash(npm test*)",
      "Bash(npm run -s lint*)",
      "Bash(npm run lint*)",
      "Bash(npm run -s typecheck*)",
      "Bash(npm run typecheck*)",
      "Bash(npm ci --ignore-scripts*)",
      "Bash(npm view *)",
      "Bash(npm audit*)",
      "Bash(node --test *)",
      "Bash(node scripts/checks/*)",
      "Bash(gh run list *)",
      "Bash(gh run view *)",
      "Bash(gh run watch *)",
      "Bash(ls)",
      "Bash(ls *)",
      "Bash(date)",
      "Bash(date *)",
      "Bash(wc *)",
      "Bash(npm run -s check:pins*)",
      "Bash(npm run check:pins*)",
      "Bash(npm run -s check:schemas*)",
      "Bash(npm run check:schemas*)",
      "Bash(npm run -s check:packs*)",
      "Bash(npm run check:packs*)",
      "Bash(npm run -s check:runs*)",
      "Bash(npm run check:runs*)",
      "Bash(npm run -s check:texts*)",
      "Bash(npm run check:texts*)",
      "Bash(npm run -s check:composition*)",
      "Bash(npm run check:composition*)",
      "Bash(npm run -s validate)",
      "Bash(npm run validate)",
      "Bash(npm run -s validate -- *)",
      "Bash(npm run validate -- *)",
      "Bash(npm run -s validate:publication)",
      "Bash(npm run validate:publication)",
      "Bash(npm run -s validate:publication -- *)",
      "Bash(npm run validate:publication -- *)",
      "Bash(npm run -s index*)",
      "Bash(npm run index*)",
      "Bash(npm run -s compose*)",
      "Bash(npm run compose*)",
      "Bash(npm run -s measures*)",
      "Bash(npm run measures*)",
      "Bash(npm run -s digest*)",
      "Bash(npm run digest*)",
      "Bash(node dist/tests/*)",
      "Bash(npx --no-install eslint *)"
    ],
    "ask": [
      "Bash(git commit --amend *)",
      "Bash(git rebase *)",
      "Bash(git stash)",
      "Bash(git stash *)",
      "Bash(git push)",
      "Bash(git push *)",
      "Bash(npm audit fix*)",
      "Bash(npm run -s wingfoil -- workflow end *)",
      "Bash(npm run wingfoil -- workflow end *)",
      "Bash(npx --no-install wingfoil workflow end *)",
      "Bash(npx wingfoil workflow end *)",
      "Bash(npm run -s check:release*)",
      "Bash(npm run check:release*)",
      "Bash(npm run -s validate:publication *--evidence*)",
      "Bash(npm run validate:publication *--evidence*)",
      "Bash(npm run -s intake:apply*)",
      "Bash(npm run intake:apply*)",
      "Bash(npm run -s migrate:states*)",
      "Bash(npm run migrate:states*)"
    ],
    "deny": [
      "Bash(npm run -s wingfoil -- memory approve *)",
      "Bash(npm run -s wingfoil -- memory reject *)",
      "Bash(npm run -s wingfoil -- memory deprecate *)",
      "Bash(npm run wingfoil -- memory approve *)",
      "Bash(npm run wingfoil -- memory reject *)",
      "Bash(npm run wingfoil -- memory deprecate *)",
      "Bash(npx --no-install wingfoil memory approve *)",
      "Bash(npx --no-install wingfoil memory reject *)",
      "Bash(npx --no-install wingfoil memory deprecate *)",
      "Bash(npx wingfoil memory approve *)",
      "Bash(npx wingfoil memory reject *)",
      "Bash(npx wingfoil memory deprecate *)",
      "Bash(git reset --hard *)",
      "Bash(git clean *)",
      "Bash(npm publish*)",
      "Bash(npm run -s publish*)",
      "Bash(npm run publish*)",
      "Bash(gh release create *)",
      "Bash(gh release delete *)",
      "Bash(node scripts/runner/run.mjs)",
      "Bash(node scripts/runner/run.mjs *)",
      "Bash(node scripts/runner/gate.mjs *)",
      "Bash(node scripts/runner/sync.mjs *)",
      "Edit(scripts/runner/**)",
      "Write(scripts/runner/**)",
      "Bash(npm run -s wingfoil -- workflow rekey *)",
      "Bash(npm run wingfoil -- workflow rekey *)",
      "Bash(npx --no-install wingfoil workflow rekey *)",
      "Bash(npx wingfoil workflow rekey *)",
      "Bash(npm run -s wingfoil -- memory amend *)",
      "Bash(npm run wingfoil -- memory amend *)",
      "Bash(npx --no-install wingfoil memory amend *)",
      "Bash(npx wingfoil memory amend *)",
      "Bash(node scripts/runner/gate.mjs)",
      "Bash(node scripts/runner/sync.mjs)",
      "Bash(scripts/runner/run.mjs*)",
      "Bash(scripts/runner/gate.mjs*)",
      "Bash(scripts/runner/sync.mjs*)",
      "Bash(./scripts/runner/*)",
      "Read(**/runner.local.yaml)",
      "Bash(git diff --no-index*)",
      "Bash(git diff * --no-index*)",
      "Bash(git grep --no-index*)",
      "Bash(git grep * --no-index*)",
      "Edit(.claude/**)",
      "Write(.claude/**)",
      "Edit(.mcp.json)",
      "Write(.mcp.json)",
      "Bash(npm run -s wingfoil -- workflow adopt *--apply*)",
      "Bash(npm run wingfoil -- workflow adopt *--apply*)",
      "Bash(npx --no-install wingfoil workflow adopt *--apply*)",
      "Bash(npx wingfoil workflow adopt *--apply*)",
      "Bash(git push origin main*)",
      "Bash(git push * main)",
      "Bash(git push *:main*)",
      "Bash(git push *refs/heads/main*)",
      "Bash(git add .claude*)",
      "Bash(git add .mcp.json*)"
    ]
  }
}
```

**`.mcp.json`:**

```json
{
  "mcpServers": {
    "wingfoil": {
      "command": "npx",
      "args": [
        "--no-install",
        "wingfoil",
        "mcp"
      ]
    }
  }
}
```

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-19: written under plan-115 (`propose`), from its ruled outline.
- 2026-12-19: independent review (dl-017, `f0b4c74d`): approve after amendments; no blocker or
  major; two medium (rule 10's uncovered staging forms listed; the file denies' paths relative to
  the working folder, so a worktree's copies named in rule 10 and the approver's try made from a
  subfolder too), four minor (rule 10 in force from 1.8's commit, its files from the approver's
  commit; R8's checks limited to the extras, as point 9 ruled; R8 naming `AGENTS.md` unchanged and
  the push of `main` read by `git ls-remote`; the generated index and `compose`'s output named as
  not the catalog) and four nits (a bare push from `main` named; R3 … R6 cited; "almost every
  command"; the local `PATH` bound to `governance-evolution`, kept as ruled), applied in the
  commit that records this note; no ruling changed, so no re-review (`engine-practice` rule 6).
  Two options the review raised, left to the approver at `approve`: the file denies spelled
  `/.claude/**` and `/.mcp.json` (from the project's root), and `index` moved to ask.
- 2026-12-19: R8, the approver's commit `8d019a12` (`.claude/settings.json`, `.mcp.json`), pushed
  and read with `git ls-remote`; the local settings written by the approver. The readings at the
  agent's first start with them:
  - **the files:** both byte for byte equal to the JSON blocks above, and key by key (allow 73,
    ask 19, deny 58; `enabledMcpjsonServers` and `mcpServers.wingfoil` as written); only these
    two tracked under `.claude/` and at the root; `.claude/settings.local.json` ignored by
    `.gitignore` line 5, its only key `env`, no `permissions`;
  - **the `wingfoil` server:** connected, its four Resources listed (`dna`, `workflows`, the
    active instance's next step, `status`);
  - **bare `node` and `gh`:** both run bare; `gh` 2.45.0 from the system's folder; `node`
    v22.23.5, not R4's 22.21.0: the agent's shell loads the approver's shell profile, whose `fnm
    env` puts fnm's default version (v22.23.5) before the local `PATH`. A failure of R4's check,
    sent to the approver with a fix of the machine's profile (skip `fnm env` in an agent's
    shell); that fix reaches every project's agent sessions on the machine, so the approver ruled on
    2026-12-20 to accept v22.23.5, a departure from R4 recorded here: `node` runs bare at fnm's
    default version, within `engines` (`>=22.12.0`), the CI keeping 22.12.0 and 22.21.0; the local
    `PATH` left as written, no global file changed;
  - **the extra allow rules:** `check:pins`, `check:composition`, `validate:publication`,
    `measures`, `digest`, `node dist/tests/*` and `npx --no-install eslint` ran; whether one
    asked, and whether `intake:apply` (an inert run: no argument, its usage, exit 2) asked, is
    read by the approver, who sees the prompts;
  - **the deny rules, on inert targets:** `workflow adopt plan-999-does-not-exist --apply` in the
    CLI's four forms, `git add .claude/probe-does-not-exist` and `git push --dry-run origin main`
    each refused by the rules before running;
  - **the file denies** (`Edit`, `Write` on `.claude/**` and `.mcp.json`): tried by the approver
    from the root and from a subfolder, not by the agent.
- 2026-12-21: R8, the rest of the readings:
  - **the extra allow and ask rules:** the approver saw no prompt but for `intake:apply`: each
    allow and ask rule tried acts as written;
  - **the file denies, tried by the approver** in a new session from the root and from `docs/`:
    from the root, the agent's `Write` of `.claude/probe.txt` and `Edit` of `.mcp.json` refused
    ("File is in a directory that is denied by your permission settings"); from `docs/`, both
    done, each allowed by the harness's auto mode, and undone by the approver: the `Write` reached
    `docs/.claude/probe.txt` (not the root's `.claude/`); the edit of the root's `.mcp.json`, not
    refused, shows the failure. A failure of R8's check, read against the
    harness's documentation: a session reads `.claude/settings.json` from its working folder
    only, so started in a subfolder it reads none of R3's rules, and no pattern a committed file
    can hold (none naming this machine's paths) reaches the root from there; a hook would sit in
    the same unread file. The harness also warned that a path-scoped `Write(...)` rule never
    matches: `Edit(...)` rules cover every edit tool, so R3's `Write(.claude/**)`,
    `Write(.mcp.json)` and the base's `Write(scripts/runner/**)` are inert;
  - **the fix, ruled by the approver on 2026-12-21** (A and B as proposed): R3's two inert denies
    `Write(.claude/**)` and `Write(.mcp.json)` removed from `.claude/settings.json` by the
    approver's commit `c645a2d4` (deny 56); the base's `Write(scripts/runner/**)` kept as given
    (R2), reported with Q7's answers; rule 10 of R6 gains "An agent's session starts at the root
    of its checkout" and names a session started in a subfolder among what the denies do not
    cover, `repository-practice` 1.8 → 1.9. R3's JSON block above stays as approved; the
    committed file differs from it by those two lines. R6's quoted text stays as approved; the
    directive's rule 10 differs from it by the session's root and the uncovered case of a
    subfolder;
  - **the hooks**, read at the first start and missing from the 2026-12-19 note: a first commit
    refused by `check:texts` (a 101-character line), the line fixed, the commit then accepted;
  - **a claim corrected** (`repository-practice` rule 6): the 2026-12-19 note's "tried by the
    approver from the root and from a subfolder" was then still to be done; it was tried on
    2026-12-21, as above.
