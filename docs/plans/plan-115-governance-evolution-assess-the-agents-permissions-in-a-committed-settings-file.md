---
id: plan-115-governance-evolution-assess-the-agents-permissions-in-a-committed-settings-file
type: plan
title: "governance-evolution assess: the agents' permissions in a committed settings file"
status: draft
workflow: "governance-evolution"
phase: "assess"
tags: ["governance","permissions","security"]
---

## Context

dl-062 C1, the first of the two changes of governance the pack retrospective of
`governance/pull-request-merge` kept (plan-114, dl-062 approved at `535a42bf`): the agents'
permissions in a committed `.claude/settings.json`, as the register's row asks (Source "asked by the
approver on 2026-12-18; dl-062 C1"; trigger "the first `governance-evolution` after
`governance/pull-request-merge`'s retrospective, between two waves"). A change of the files that set
what the agents of this repository may run is a governance change, so it runs through `base`'s
`governance-evolution` (`engine-practice` rule 1): `assess` (this plan), `propose` (the
decision-log), `approve` (the approver), `apply`. As plan-100 and plan-101, this plan was added with
`memory add` and its `workflow` and `phase` edited by hand (F-038, rule 1). `main` at `65ab35a2`
(plan-114's `active → done`), pushed by the approver; its CI read in step 1.

**The inventory** (read on `65ab35a2`):
- **What the approver asked on 2026-12-18:** every software repository of WingFoil holds in
  `.claude/settings.json` (shared, committed) the base of its group plus its own extras; in
  `.claude/settings.local.json` only paths of the machine, never working rules; no rule in the
  machine's global files. The base of the software group, the same for its four repositories, has
  98 rules as last given on 2026-12-18:
  - **allow** (43): WingFoil's CLI (`npm run -s wingfoil -- *`, `npm run wingfoil -- *`, `npx
    --no-install wingfoil *`); git's reads (`status`, `log`, `show`, `diff`, `rev-parse`,
    `rev-list`, `merge-base`, `ls-files`, `ls-tree`, `grep`, `branch --show-current`, `worktree
    list`, `fetch`, `ls-remote`); `git add`, `git commit`; `npm run [-s] build*`, `test*`, `lint*`,
    `typecheck*`, `npm test*`; `npm ci --ignore-scripts*`, `npm view`, `npm audit*`; `node --test`,
    `node scripts/checks/*`; `gh run list`, `view`, `watch`; `ls`, `date`, `wc`;
  - **ask** (11): `git commit --amend`, `git rebase`, `git stash`, `git push`, `npm audit fix`,
    `workflow end` in the CLI's four forms;
  - **deny** (44): `memory approve`, `reject`, `deprecate` and `amend` and `workflow rekey` in the
    CLI's four forms; `git reset --hard`, `git clean`; `npm publish`, `npm run [-s] publish*` (which
    covers `publish:pack`), `gh release create`, `delete`; the runner's scripts (`run.mjs`,
    `gate.mjs`, `sync.mjs`, in each form) and their edit, and the read of `**/runner.local.yaml`;
    `git diff` and `git grep` with `--no-index`;
  - `enabledMcpjsonServers: ["wingfoil"]`.
  Everything else asks, as today.
- **The extras proposed for this repository:** `git push` stays in **ask** until the runner's
  adoption (then deny, the approver pushing through the runner); allow `npm run -s check:*`,
  `validate*`, `index`, `compose*`, `measures*`, `digest*`, `node dist/tests/*`, `npx --no-install
  eslint *`; ask `npm run -s intake:apply*` and `migrate:states*` (they write the catalog); whether
  to add `.mcp.json`, without which `enabledMcpjsonServers` has no effect.
- **The questions asked with it:** (1) whether something the agents use every day is missing from
  the common base; (2) whether `git checkout`/`switch`, `git merge` and `git worktree add` stay in
  ask; (3) which extras this repository keeps, and whether it adds `.mcp.json`. The answers go back
  once the change is applied.
- **The commit signature, given on the same day for the same `governance-evolution`:** an
  interactive agent's commit authored by the approver's global git identity (never `git config
  user.*` in the repository), its message ending with one pair, `Co-Authored-By: Claude Code
  <352896614+wingfoil-dev@users.noreply.github.com>` and `AI-Model: <the model's id>`; an approval
  act (approve, reject, amend, a `workflow:` record, a gate's decision) carrying neither; `dna.yaml`
  `team.agents`' `claude` entry renamed `Claude Code` on that address, `approval_authority: false`,
  the model never in the name; the history never rewritten. Later the same day the approver's
  answer on the runner's model said the signature is adopted in the `governance-evolution` that
  adopts the runner, "or before if needed".
- **Today:** this repository has no `.claude/` directory and no `.mcp.json`; `.gitignore` names
  neither (`settings.local.json` is ignored only by this machine's global git ignore); every
  commit of this repository's agent ends with `Co-Authored-By: Claude Opus 5.5
  <noreply@anthropic.com>`, the address `dna.yaml` `team.agents` gives (`engine-practice` rule 7,
  dl-056 E6); the `commit-msg` hook (`.githooks/commit-msg`, dl-061) checks the message's lines, not
  its trailers.
- **The scripts this repository has** (`package.json`): `check:pins`, `check:schemas`,
  `check:packs`, `check:runs`, `check:texts`, `check:release`, `check:composition`, `validate`,
  `validate:publication`, `index`, `compose`, `digest`, `measures`, `migrate:states`,
  `feedback:note`, `hooks:install`, `site`, `intake:detect`, `intake:prepare`, `intake:collect`,
  `intake:apply`, `intake:rehearse`, `intake:report`, `publish:pack`.
- **WingFoil 0.3.2** has `wingfoil mcp`, a read-only MCP server.
- **How the agents run commands:** Node.js through fnm, each command prefixed by `export PATH=…
  && eval "$(fnm env …)" && fnm use 22.21.0`, and `gh` through a `PATH` prefix; a command so
  prefixed matches none of the base's rules, so it keeps asking.
- **Who may write the file:** `.claude/settings.json` sets what the agent itself may run without
  asking. An agent never writes, edits or commits the settings that govern its own permissions,
  even at the approver's request: it drafts them, and the approver writes and commits the file.
  The same holds for `.claude/settings.local.json` and `.mcp.json`.

## Proposed outline (ruled by the approver before `submit`)

Each point has a recommendation.

1. **Scope.** *Recommended:* the permissions (the base, the extras, `settings.local.json`,
   `.mcp.json`, `.gitignore`) and the commit signature in one decision-log, since the approver gave
   both for the same `governance-evolution` and the signature changes `dna.yaml` and
   `engine-practice` rule 7, both governance; the runner's model and its configuration stay for the
   runner's adoption. *Alternative:* the permissions only, the signature at the runner's adoption.
2. **The base.** *Recommended:* copied as given (98 rules, `enabledMcpjsonServers`), with no rule
   removed or loosened; the decision-log holds the full JSON, so that the approver writes the
   committed file from it.
3. **The extras.** *Recommended:* the proposed ones: `git push` in ask; allow `npm run -s check:*`,
   `npm run -s validate*`, `npm run -s index`, `npm run -s compose*`, `npm run -s measures*`, `npm
   run -s digest*`, `node dist/tests/*`, `npx --no-install eslint *`; ask `npm run -s
   intake:apply*`, `npm run -s migrate:states*`. Not added, so they keep asking: `feedback:note`,
   `hooks:install`, `site` and the other `intake:*` scripts; `publish:pack` and
   `validate:publication` stay as the base and `validate*` place them (deny, allow).
4. **The answers to the three questions.** *Recommended:* (1) nothing missing from the base; the
   prefix of Node.js through fnm is this machine's, answered by point 5, not by a rule; (2) `git
   checkout`, `switch`, `merge` and `worktree add` stay in ask (the main checkout is never switched,
   a merge into `main` is `--no-ff` with the approver's OK, worktrees go under a scratch folder);
   (3) the extras of point 3, and `.mcp.json` added (point 6).
5. **`settings.local.json`.** *Recommended:* only this machine's paths, as the rule says: an `env`
   `PATH` naming the fnm Node.js 22.21.0 directory and `gh`'s directory before the system's, so the
   commands run bare and the rules see them; written by the approver on the approver's machine,
   never committed; `.gitignore` gains `.claude/settings.local.json`.
6. **`.mcp.json`.** *Recommended:* added, as in the other three repositories, with the `wingfoil`
   server run by `npx --no-install wingfoil mcp` (WingFoil 0.3.2, read-only), so that
   `enabledMcpjsonServers` takes effect.
7. **The signature** (if point 1 keeps it). *Recommended:* `engine-practice` rule 7 restated: the
   author the approver's global identity; the agent's commits end with `Co-Authored-By: Claude Code
   <352896614+wingfoil-dev@users.noreply.github.com>` and `AI-Model: claude-opus-5-5` (the model's
   id the agent reports); an approval act with neither; `dna.yaml` `team.agents`' entry `claude`
   renamed `Claude Code`, its `email` the address above, `approval_authority: false`; in force from
   the commit after the decision-log's application; the history not rewritten.
8. **Where the rule lives.** *Recommended:* a new rule of `repository-practice` (1.7 → 1.8): the
   committed settings hold the software group's base plus this repository's extras, the local
   settings only machine paths; each is changed only through `governance-evolution`; the agent
   drafts, the approver writes and commits; `AGENTS.md` unchanged (its generated region comes from
   the packs).
9. **Who applies.** *Recommended:* at `apply`, claude commits the `.wingfoil/` changes
   (`repository-practice`, `engine-practice`, `dna.yaml`) and `.gitignore`; the approver writes and
   commits `.claude/settings.json` and `.mcp.json` from the decision-log's text, and writes the
   local settings; claude then reads the committed files against the decision-log (`jq` on the JSON)
   and records the reading. No tooling task: nothing is coded.
10. **Where the work runs.** *Recommended:* on `main`, every push of `main` the approver's, read
    with `git ls-remote` before its CI; a `governance-evolution` run between two waves (W17's second
    pack not started), opening no wave; the answers sent back once applied.

## Steps

Before every commit, the privacy check and `check:texts` (`repository-practice` rules 2 and 5);
after every push to `main`, its CI read (rule 3); after every commit under `docs/memory/`,
`docs/plans/` or `.wingfoil/`, `workflow list`, `lint` and `check:composition` exit 0. Files staged
by name.

1. **This plan** (facilitator, `assess`): `memory add` (`38b91c36`), its `workflow` and `phase`
   filled by hand (F-038), body; `main`'s CI on `65ab35a2` read; an independent review (dl-017),
   amended, re-reviewed if a decision changes (`engine-practice` rule 6); the outline ruled by the
   approver; `submit` (`draft → active`); `workflow status` read against `engine-practice` rule 9;
   `main` pushed by the approver and its CI read.
2. **`propose`** (facilitator): the decision-log (`memory add --type decision-log`, the printed id
   checked, body by hand with the files' full text as ruled), an independent review, amended,
   `submit` (`draft → in-discussion`); `workflow status` read (a listing of the run as rule 9's
   `governance-evolution` row says, or a finding).
3. **`approve`** (approver): claude hands the approver `memory approve <id> --reason "…"`; a
   rejection goes back to `propose`.
4. **`apply`** (facilitator, with the approver's part): as point 9; the versions bumped
   (`doc-versioning`); an independent review of the application; the register's row moved to
   Closed.
5. **Close:** dl-020 (no tech-spec touched); the answers to the three questions sent; the next
   plans named (dl-062 C2's, on its row's trigger); `active → done`.

## Handoff

- **claude** (`dna.yaml` `team.agents`): facilitator of `assess`, `propose` and `apply`; never
  `memory approve` or `memory reject`, never pushes `main`, never writes or commits the settings
  that set its own permissions. The reviewers are independent subagents (dl-017).
- **The approver:** rules this outline and the decision-log, writes and commits
  `.claude/settings.json` and `.mcp.json`, writes the local settings, pushes `main`.
- **Done when** the decision-log is `ready`, the files are committed and read against it, the rules
  of `repository-practice` (and of `engine-practice` and `dna.yaml` if point 1 keeps the signature)
  applied, the register's row in Closed and the answers sent.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-19: added (`38b91c36`); `workflow` and `phase` set by hand to `governance-evolution` and
  `assess` (F-038, `engine-practice` rule 1).
- 2026-12-19: `main`'s CI on `65ab35a2` (plan-114's `done`), pushed by the approver, read on origin
  with `git ls-remote`: run 50508942836 `success`: `validate (22.21.0, 2)` 19 min 18 s, `(22.12.0,
  2)` 14 min 49 s, `(22.21.0, 1)` 13 min 8 s, `(22.12.0, 1)` 9 min 49 s, each under 22 minutes;
  the shards' step times 1342 s and 2007 s, 33.1% apart, past plan-107 ruling C's 20%, the miss
  the Open shards row holds; Pages 50508942722 `success`.
