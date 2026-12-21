---
id: plan-115-governance-evolution-assess-the-agents-permissions-in-a-committed-settings-file
type: plan
title: "governance-evolution assess: the agents' permissions in a committed settings file"
status: active
workflow: "governance-evolution"
phase: "assess"
tags: ["governance","permissions","security"]
---

## Context

dl-062 C1, the first of the two changes of governance the pack retrospective of
`governance/pull-request-merge` kept (plan-114, dl-062 approved at `535a42bf`): the agents'
permissions in a committed `.claude/settings.json`, as the register's row asks (Source "asked by the
approver on 2026-12-18; dl-062 C1"; trigger "the first `governance-evolution` after
`governance/pull-request-merge`'s retrospective, between two waves"; its first clause holds; W17 is
in progress, its first pack's cycle closed and its second not started, so "between two waves" is
read as between two pack cycles, a reading the approver confirms with the outline). A change of the
files that set what the agents of this repository may run is a governance change, so it runs through
`base`'s `governance-evolution` (`engine-practice` rule 1): `assess` (this plan), `propose` (the
decision-log), `approve` (the approver), `apply`. As plan-100 and plan-101, this plan was added with
`memory add` and its `workflow` and `phase` edited by hand (F-038, rule 1). `main` at `65ab35a2`
(plan-114's `active → done`), pushed by the approver; its CI read in step 1.

**The inventory** (read on `65ab35a2`):
- **What the approver asked on 2026-12-18:** every software repository of WingFoil holds in
  `.claude/settings.json` (shared, committed) the base of its group plus its own extras; in
  `.claude/settings.local.json` only paths of the machine, never working rules; no rule in the
  machine's global files. The base of the software group, the same for its four repositories, has
  98 rules as last given on 2026-12-18 (the other three repositories of the group hold it, as the
  approver's request says):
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
- **Today:** this repository has no `.claude/` directory and no `.mcp.json`; `.gitignore` holds
  `node_modules/`, `.cache/`, `dist/` and `_site/` (`settings.local.json` is ignored only by this
  machine's global git ignore); the agent's own `git commit`s end with `Co-Authored-By: Claude Opus
  5.5 <noreply@anthropic.com>`, the address `dna.yaml` `team.agents` gives (`engine-practice` rule
  7, dl-056 E6), while the commits WingFoil writes when the agent runs it (`memory add`, `submit`,
  `workflow finalize`) carry only `WingFoil-Version:`; the `commit-msg` hook
  (`.githooks/commit-msg`, dl-061) runs the path rule on the message, trailers included, and checks
  no trailer's presence or form.
- **The name `claude`** is the composition's parameter `agent_name` (`composition.yaml`), the key of
  its additions (`team.agents[claude].executes_as`, `.email`), the generated region of `AGENTS.md`,
  `wingfoil-release-intake`'s text and the owner of register rows: renaming it reaches all of them.
- **The scripts this repository has** (`package.json`): `clean`, `build`, `test`, `test:shard`,
  `lint`, `wingfoil` (the base's `build*`, `test*`, `lint*` and CLI forms cover them but `clean`),
  `check:pins`, `check:schemas`,
  `check:packs`, `check:runs`, `check:texts`, `check:release`, `check:composition`, `validate`,
  `validate:publication`, `index`, `compose`, `digest`, `measures`, `migrate:states`,
  `feedback:note`, `hooks:install`, `site`, `intake:detect`, `intake:prepare`, `intake:collect`,
  `intake:apply`, `intake:rehearse`, `intake:report`, `publish:pack`.
- **What some scripts do:** `check:release` runs `npm ci` without `--ignore-scripts` in a fresh
  clone, then the whole suite (`src/check-release.ts`); `validate:publication --evidence` writes
  into a pack-release's Validation; `intake:apply` and `migrate:states` write the catalog.
- **WingFoil 0.3.2** has `wingfoil mcp`, a read-only MCP server (Resources and role Prompts over
  stdio).
- **The base's CLI wildcard** (`npm run -s wingfoil -- *`) also allows what this repository keeps
  for the approver: `workflow adopt … --apply` (`engine-practice` rule 3) and a `workflow finalize`
  of an approver's phase; and a global option before the verb (`--format json memory approve …`)
  escapes the base's deny patterns, which name the verb right after the CLI.
- **How the agents run commands:** Node.js through fnm, each command prefixed by `export PATH=…
  && eval "$(fnm env …)" && fnm use 22.21.0`, and `gh` through a `PATH` prefix; a compound
  command is allowed only if each of its parts is, and the prefix's parts match no rule, so such a
  command keeps asking.
- **Who may write the file:** `.claude/settings.json` sets what the agent itself may run without
  asking. An agent never writes, edits or commits the settings that govern its own permissions,
  even at the approver's request: it drafts them, and the approver writes and commits the file.
  The same holds for `.claude/settings.local.json` and `.mcp.json`. Today this holds by
  discipline only: `git add *` and `git commit *` are allowed by the base; the deny rules of point 4
  narrow it, but writes through the shell and `git add` and `git commit` of those files stay
  allowed, a residual the rule states.

## Proposed outline (ruled by the approver before `submit`)

Each point has a recommendation.

1. **The run, on the engine,** as plan-100's and plan-101's: this plan carries the whole run;
   `workflow finalize` records `assess` once this plan is `active`; the decision-log is added bound
   to the run (`memory add --type decision-log --workflow <this plan's id> --step
   governance-evolution.propose`), its `created` evidence completing `propose` once it is
   `in-discussion`; the approver's `memory approve` completes `approve`; `apply` reads complete at
   `approve` (W-20, `engine-practice` rule 9's row); this plan closes by `memory submit` (W-21).
2. **Scope.** *Recommended:* the permissions only (the base, the extras, the local settings,
   `.mcp.json`, `.gitignore`), in one decision-log (the next number `memory add` gives); the
   commit signature left to the `governance-evolution` that adopts the runner, as the approver's
   later answer says, since nothing needs it sooner and the name `claude` reaches the composition's
   parameter, its additions' keys, `AGENTS.md`'s generated region, `wingfoil-release-intake` and
   the register's owners. *Alternative:* the signature too, keeping the id `claude` and changing
   its `email` and the `Co-Authored-By` pair (`engine-practice` rule 7), the commits WingFoil writes
   left without it on 0.3.2; or renaming it, with the parameter, the additions, the region
   regenerated and the references.
3. **The base.** *Recommended:* copied as given (98 rules, `enabledMcpjsonServers`), with no rule
   removed or loosened; the decision-log holds the full JSON, from which the approver writes the
   committed file.
4. **The extras,** each in both forms (`npm run -s …` and `npm run …`), as the base writes its own.
   *Recommended:*
   - **allow:** `check:pins*`, `check:schemas*`, `check:packs*`, `check:runs*`, `check:texts*`,
     `check:composition*`, `validate`, `validate -- *`, `index*`, `compose*`, `measures*`,
     `digest*`; `node dist/tests/*`; `npx --no-install eslint *`;
   - **allow, too:** `validate:publication` and `validate:publication -- *`, read-only without
     `--evidence`;
   - **ask:** `git push` (as the base, until the runner's adoption, when it moves to deny and the
     approver pushes through the runner, added to the runner's register row at `apply`);
     `check:release*` (`npm ci` with scripts in a clone); `*--evidence*` on `validate:publication`
     (it writes the Validation; ask beats allow); `intake:apply*`, `migrate:states*` (they write the
     catalog). The criterion: a script that writes Memory or the catalog, or installs with scripts,
     asks;
   - **deny, tightening the base:** `Edit(.claude/**)`, `Write(.claude/**)`, `Edit(.mcp.json)`,
     `Write(.mcp.json)` (the agent never changes its own permissions); `workflow adopt` with
     `--apply` in the CLI's four forms (the approver's, rule 3); `git push` to `main` in the forms a
     pattern can name (`git push origin main*`, `git push * main`, `git push *:main*`, `git push
     *refs/heads/main*`); `git add .claude*` and `git add .mcp.json*`;
   - not listed, so they keep asking: `clean`, `feedback:note`, `hooks:install`, `site`, the other
     `intake:*` scripts. `publish:pack` stays denied by the base (`npm run [-s] publish*`).
   Each rule is tried in the approver's environment at `apply` (point 9), a deny only on an inert
   target. The agent never asks to push `main`, whatever the rules allow.
5. **The answers to the three questions.** *Recommended:* (1) the base misses nothing this
   repository cannot live with: `git branch` as a list, `git worktree add` and `remove`, `git tag
   -l`, `git config --get`, `jq`, `head`, `grep` and `npm ci` without `--ignore-scripts` (after
   every clean worktree) keep asking, accepted; reported back: a global
   option before the verb escapes the deny patterns, and the CLI's wildcard allows `workflow adopt
   … --apply` and a finalize of an approver's phase, which this repository denies or keeps by
   discipline; (2) `git checkout`, `switch`, `merge` and `worktree add` stay in ask (the main
   checkout is never switched, a merge into `main` is `--no-ff` with the approver's OK, worktrees
   go under a scratch folder); (3) the extras of point 4, and `.mcp.json` added (point 7).
6. **`settings.local.json`.** *Recommended:* only this machine's paths, as the rule says: an `env`
   `PATH`, written in full (no expansion), naming fnm's install directory of Node.js 22.21.0 (not
   the temporary one `fnm env` makes) and `gh`'s directory before the system's, so that commands run
   bare and the rules see them; written by the approver, never committed; `.gitignore` gains
   `.claude/settings.local.json`. If the agent's shell does not keep the `PATH` (point 9's check
   fails), the prefixes stay and those commands keep asking. A "don't ask again" answer to a
   permission prompt is not used: it writes an allow rule into the local settings; any rule one
   leaves is removed, or moved through `governance-evolution`; point 9's reading and each later
   retrospective check that the local file holds no `permissions` key.
7. **`.mcp.json`.** *Recommended:* added, as the approver's request proposes, with the `wingfoil`
   server run by `npx --no-install wingfoil mcp` (WingFoil 0.3.2, read-only), so that
   `enabledMcpjsonServers` takes effect; it needs `node` on the `PATH` point 6 sets.
8. **Where the rule lives.** *Recommended:* a new rule of `repository-practice` (1.7 → 1.8): the
   committed settings hold the software group's base plus this repository's extras, the local
   settings only machine paths; each changed only through `governance-evolution`; the agent
   drafts, the approver writes and commits; no "don't ask again" answer (point 6); the residual
   of point 4's denies stated, and the agent's worktrees kept under a scratch folder, never under
   `.claude/`. Its class stays `governance`: the rule only adds obligations, and the settings' own
   deny rules carry the security part. *Alternative:* its own `custom/` directive with
   `Precedence: security`, as dl-061 Q6 option 2 offered for rule 2; R6 kept `governance`, this
   recommendation's precedent.
   `AGENTS.md` unchanged (point 2 keeps the name).
9. **Who applies.** *Recommended:* at `apply`, first claude commits `repository-practice` and
   `.gitignore`; then the approver writes and commits `.claude/settings.json` and `.mcp.json` from
   the decision-log's text, and writes the local settings; claude then reads the committed files
   against the decision-log (the JSON compared key by key) and, at the agent's next start, checks:
   bare `node --version` and `gh --version`; the hooks running on a commit; the `wingfoil` server
   connected; each extra allowing or asking as written, each deny tried only on an inert target
   (`workflow adopt <a plan id that does not exist> --apply`) and the file denies tried by the
   approver; the local settings holding no `permissions` key. The readings recorded; a failure goes
   back to the approver with a fix. No tooling task: nothing is coded.
10. **Where the work runs.** *Recommended:* on `main`, every push of `main` the approver's, read
    with `git ls-remote` before its CI; between W17's two pack cycles, opening no wave (the
    register's trigger read as in Context); the sequencer's Notes record it, as 1.11 did for
    dl-059's runs; the answers sent back once applied.

## Steps

On `main`. Before every commit, `repository-practice` rules 2 and 5; after every commit under
`.wingfoil/`, `docs/memory/` or `docs/plans/`, `engine-practice` rule 9's reads (`workflow list`,
`lint`, `check:composition` exit 0; `workflow status` against the known-noise table); after every
push of `main`, its CI read (`repository-practice` rule 3). Files staged by name.

1. **`assess`, this plan:** `memory add` (`38b91c36`), its `workflow` and `phase` filled by hand
   (F-038), body; `main`'s CI on `65ab35a2` read; an independent review (dl-017), amended,
   re-reviewed if a decision changes (`engine-practice` rule 6); the outline ruled by the approver;
   submitted (`draft → active`) and `assess` recorded with `workflow finalize`; `main` pushed by the
   approver and its CI read.
2. **`propose`:** the decision-log added bound to this run (point 1), its body committed with the
   files' full text as ruled, reviewed and amended, submitted (`draft → in-discussion`).
3. **`approve`:** the approver given the `memory approve` command (with `cd`, `--reason` and the
   full id) or `memory reject`; a reject goes back to `propose`.
4. **`apply`:** point 9, as ruled; the versions bumped (`doc-versioning`); the sequencer's note
   (point 10); an independent review of the application; the register's row moved to Closed.
5. **Close:** dl-020 (no tech-spec touched); the answers to the three questions sent; the privacy
   check of this plan's commits recorded; the close review (dl-017); `memory submit` (this plan
   `active → done`, the run closed); the next plan named (dl-062 C2's, on its row's trigger).

## Handoff

- **claude** (facilitator of `assess`, `propose` and `apply`): steps 1, 2, 4 and 5; never `memory
  approve` or `memory reject`, never a `workflow finalize` of an approver's phase, never pushes
  `main`, never writes, edits or commits the settings that set its own permissions.
- **Reviewers (subagents, dl-017):** this plan; the decision-log; the application; the close. Each
  record: the verdict, the count per severity, what was applied, or not and why (`engine-practice`
  rule 5).
- **The approver:** rules this outline and the trigger's reading, and the decision-log; writes and
  commits `.claude/settings.json` and `.mcp.json`, writes the local settings; pushes `main`.
- **Done when** the decision-log is `ready`, the files are committed and read against it, point 9's
  checks recorded, `repository-practice` applied, the register's row in Closed, the answers sent,
  this plan `done`.

## Execution Notes

<!-- An owed item gets its row in docs/owed-items.md (repository-practice rule 4). -->
- 2026-12-19: added (`38b91c36`); `workflow` and `phase` set by hand to `governance-evolution` and
  `assess` (F-038, `engine-practice` rule 1).
- 2026-12-19: `main`'s CI on `65ab35a2` (plan-114's `done`), pushed by the approver, read on origin
  with `git ls-remote`: run 50508942836 `success`: `validate (22.21.0, 2)` 19 min 18 s, `(22.12.0,
  2)` 14 min 49 s, `(22.21.0, 1)` 13 min 8 s, `(22.12.0, 1)` 9 min 49 s, each under 22 minutes;
  the shards' step times 1342 s and 2007 s, 33.1% apart, past plan-107 ruling C's 20%, the miss
  the Open shards row holds; Pages 50508942722 `success`.
- 2026-12-19: independent review of the outline (dl-017, `485d8334`): approve after amendments; no
  blocker; four major (the run put on the engine as plan-100's and plan-101's, point 1 restored
  with Steps 1, 2 and 5; the rename of `claude` reaching the composition's parameter, its
  additions, `AGENTS.md`'s region and the references, so the signature recommended for the runner's
  adoption, point 2; `check:release` and `validate:publication` asking, the checks listed one by
  one; each extra in both forms, `index*`, tried at `apply`), seven medium (deny rules on `.claude/`
  and `.mcp.json` so the safety rule is not discipline only; tightening extras for `workflow adopt
  --apply` and pushes to `main`, the global-option bypass reported in answer (1); what keeps asking
  listed in answer (1); the trigger read as between two pack cycles, put to the approver; the
  signature's need; the false claim on the agent's commits corrected, WingFoil's commits named;
  point 9's checks of the local `PATH` and the MCP server, with a fallback), four minor (point 8's
  class with an alternative; the scripts listed in full; `.mcp.json`'s source; the close review,
  the privacy record and "never a finalize of an approver's phase") and two nits (the Steps'
  preamble citing rules 2, 5 and 9; the hook's wording), all applied in the commit that records
  this note. The majors change points 1 … 4: re-review (`engine-practice` rule 6).
- 2026-12-19: re-review of the amended outline (`engine-practice` rule 6, `d7316639`): approve
  after amendments; the first review's 17 findings applied in full; no blocker or major; two medium
  (each deny tried only on an inert target, the file denies by the approver, point 9; no "don't
  ask again" answer, the local settings checked for a `permissions` key, points 6, 8 and 9), six
  minor (the denies' residual and the worktrees' place stated, `git add` denies added; the push
  patterns for `HEAD:main` and `refs/heads/main`; `validate:publication` allowed and
  `--evidence` asking, the criterion stated; dl-061 Q6 option 2 and R6 cited; `git push`'s later
  move to deny carried to the runner's row at `apply`; `npm ci` without `--ignore-scripts` in
  answer (1)) and three nits (no session named; `repository-practice` rule 3 in the Steps; the
  order of point 9), all applied in the commit that records this note with the reviewer's wording:
  no further re-review (rule 6).

- 2026-12-19: the outline ruled by the approver, "Come raccomandi" (`0a006a1d`): points 1 … 10 as
  recommended (the permissions only, the signature left to the runner's adoption;
  `repository-practice` 1.8 in class `governance`); the register's trigger read as between two pack
  cycles.
- 2026-12-19: `main` pushed by the approver at `207f38b8` (plan-115 `draft → active`), read with
  `git ls-remote`; its CI run 50529242866 `success`, shards 1254 s and 1527 s (17.9%, within the
  ruling's 20% on this run). `assess` recorded with `workflow finalize` (`56988d3c`); dl-063 added
  bound to the run (`6aab66a3`), its body (`f0b4c74d`), its review applied (`7566b112`, recorded in
  dl-063), submitted (`3eb017a3`): `propose` complete, `approve` current.
- 2026-12-19: dl-063 approved by the approver (`0b8117a1`, `in-discussion → ready`), `main` pushed
  at `0b8117a1` and read with `git ls-remote`; `workflow status` reads `approve` and `apply`
  complete (W-20, the known-noise table). `apply`, R8's first item: `repository-practice` 1.8 with
  rule 10 and `.gitignore` naming `.claude/settings.local.json` (`f1aa07e2`). One departure of form
  from R6: the directive's name, title and heading shortened to "Repository practice: origin,
  privacy, CI, owed items, lines, corrections, permissions", so that the heading keeps rule 5's 100
  characters; and the commit's subject took the `wf(` prefix WingFoil's own commits use, left as
  it is (no history rewritten). `gh` is in a system folder already on the `PATH`, so the local
  `PATH` adds only fnm's Node.js folder (dl-063 Q4). Next: the approver writes and commits the
  files (R8's second item).
- 2026-12-19: the approver's `.claude/settings.json` and `.mcp.json` committed (`8d019a12`) and
  pushed, read with `git ls-remote`; its CI run 50537876370 `success`: `validate (22.21.0, 2)` 19
  min 13 s, `(22.21.0, 1)` 14 min 53 s, `(22.12.0, 2)` 13 min 40 s, `(22.12.0, 1)` 10 min 52 s,
  each under 22 minutes; the shards' step times 815 s and 1018 s, 19.9% apart, within plan-107
  ruling C's 20%; Pages 50537876406 `success`. The run on `0b8117a1` was cancelled by the
  workflow's concurrency, superseded by this one.
- 2026-12-19: dl-063 R8's checks at the agent's first start with the files, recorded in dl-063
  (`6b85588f`, with the sequencer 1.13's note, dl-063 R8): the files equal to dl-063, the
  `wingfoil` server connected, the hooks running (a first commit refused by `check:texts`, the
  line fixed), the denies refused on inert targets. Bare `node` ran at v22.23.5, not R4's 22.21.0;
  on 2026-12-20 the approver accepted it, a departure from R4 recorded in dl-063.
- 2026-12-21: dl-063 R8's last readings, recorded in dl-063: the extra allow and ask rules act as
  written (the approver saw only `intake:apply`'s prompt); the file denies hold from the root and
  fail from `docs/`, where a session reads none of `.claude/settings.json`'s rules, and the
  `Write(...)` path rules never match. The approver's ruling on the fix (A and B): the two inert
  `Write` denies removed from `.claude/settings.json` by the approver (`c645a2d4`, deny 56);
  `repository-practice` 1.9, rule 10 asking an agent's session to start at the root of its
  checkout. R8's other items: `docs/owed-items.md`'s permissions row moved to Closed and the
  runner's row gaining `git push`'s move to deny; the sequencer 1.13's note (`6b85588f`);
  `AGENTS.md` unchanged.
- 2026-12-21: independent review of the application (dl-017, `aef3e868` and the approver's
  `c645a2d4`): approve after amendments; no blocker or major; three medium (the hooks' reading
  missing from dl-063; rule 10's new sentence ambiguous, "their deny rules" no longer pointing to
  the files; the `Write` denies' removal recorded before the approver's commit, now cited), three
  minor (the 2026-12-19 note's file-deny claim corrected by a new bullet, rule 6; this note's
  "next"; R6's quoted text against the directive's rule 10) and two nits (the probe's `Write`
  landing in `docs/.claude/`; the root of a worktree's checkout), all applied in the commit that
  records this note. Rule 10's wording changes, not its ruling: no re-review (`engine-practice`
  rule 6). Next: Q7's answers given back to the approver, with the base's inert
  `Write(scripts/runner/**)`; the close (dl-020, the privacy check, the close review, `memory
  submit`); `main` pushed by the approver, read with `git ls-remote`, then its CI.
- 2026-12-21: close.
  - **The run:** `governance-evolution` with `assess` (`56988d3c`), `propose` (`3eb017a3`),
    `approve` (`0b8117a1`) and `apply` complete; dl-063 `ready`. Applied: `repository-practice`
    1.8 (`f1aa07e2`) and 1.9 (`aef3e868`, reworded `b99ef937`); `.gitignore`; the approver's
    `.claude/settings.json` and `.mcp.json` (`8d019a12`, `c645a2d4`); the local settings, written
    by the approver, never committed. R8's checks recorded in dl-063, with two departures ruled by
    the approver: bare `node` at fnm's default version (2026-12-20); the file denies failing from
    a subfolder, answered by rule 10's session at the root and the two inert `Write` denies
    removed (2026-12-21). Open: the close review, dl-020's ruling, `active → done`, the push of
    `main`.
  - **dl-020:** no tech-spec amended by this plan; *recommended:* no erratum, the approver's
    ruling recorded before `active → done`.
  - **Q7's answers (dl-063 R7):** given back to the approver with this close (2026-12-21), for
    the request of 2026-12-18, with what `apply` added: the base's `Write(scripts/runner/**)`
    never matches (`Edit(...)` rules cover every edit tool), and a session started in a subfolder
    reads none of the committed rules.
  - **The register:** the permissions row in Closed; the runner's row with `git push`'s move to
    deny; the row of dl-062 C2 (a push of `main` confirmed by `git ls-remote`) has its trigger met
    by this close.
  - **The sequencer:** 1.12 → 1.13, the note on dl-062 C1 and C2 between W17's pack cycles.
  - **Numbers:** dl-063 used; none reserved.
  - **Privacy:** every commit of this plan checked before it was made (no local or scratch path, no
    private repository or project, no session, the requester of 2026-12-18 not named); the only
    personal identity is the approver's: the commits' author (the approver's global git identity)
    and the approval record WingFoil writes (`0b8117a1`).
  - **Next plans,** *recommended:* dl-062 C2's `governance-evolution` (its row's trigger met);
    the shards' `tooling-change` on its row's trigger; then `governance/pull-request-conversation`
    (dl-049 D8, W17's second pack).
  - Done: dl-063 `ready`, the files committed and read against it, R8's checks recorded,
    `repository-practice` 1.9 applied, the permissions row in Closed, Q7's answers given back (the
    Handoff's "Done when"); `active → done` by the commit after this note's; the close's CI left
    to the next plan.
- 2026-12-21: the close review (dl-017, `d3f4886f`): approve after amendments; no blocker, major
  or medium; three minor (the "Done" line and the close's CI; the privacy record naming the
  commits' author; Q7's answers given with this close) and three nits (the close review among
  what stays open; "the approver's shell profile" in dl-063; 1.9's hash in the register), all
  applied in the commit that records this note; no ruling changed, no re-review (`engine-practice`
  rule 6).
- 2026-12-21: the approver's ruling on the close, "Come raccomandi" (as recommended): dl-020, no
  tech-spec erratum. Q7's answers given back to the approver with this close. Next: `memory
  submit` (`active → done`) by the approver, then the push of `main`, read with `git ls-remote`.
