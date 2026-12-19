# Friction inventory — pack-governance-pull-request-merge, 2026-12-19

Phase `explore` of `pack-cycle` › `retrospective` (WingFoil's built-in `retrospective` v1, included
by `pack-cycle` v10), under plan-114. It covers the cycle of `governance/pull-request-merge` alone
(plan-114 point 1): `charter` (plan-104), `design` (plan-105, spec-004), the format's two tooling
plans (plan-106, plan-107), `author` (plan-108, with plan-109), `first-release` and `activate`
(plan-110, with plan-113, prel-013). It is not the periodic retrospective (dl-036 R1).

- **Period:** 2026-12-10 (plan-103's close, `b352f495`) → 2026-12-19 (plan-110 `done`,
  `4c949d65`); 401 commits.
- **Sources read:** plan-104 … plan-110 and plan-113 (outlines, rulings, Execution Notes,
  stage-close logs, closes); task-122 … task-128, task-130 and task-131 with their reviews;
  spec-004 and its fold-backs (spec-001 at plan-105 step 7, ruling C's errata at plan-106 and
  plan-107, the errata of plan-110 step 4); prel-013; the charter
  `pack-governance-pull-request-merge` (body, Open points, Execution Notes); dl-049; F-057, F-058,
  and F-056 which W-22 shares; W-17, W-22; `docs/owed-items.md` at both ends of the period; the
  sequencer; the git log; the public CI runs of `main` and of the task branches recorded in the
  plans' notes; the measures (§1); WingFoil 0.3.2's `memory --help` for the `WF` candidates (§7).
- **Cited, not mined:** plan-111 and plan-112 (bug-019, the `semver` advisory), which held plan-110
  for about seven hours on 2026-12-16 (`9e689b39` … `7a2d4ca5`); the inventory of 2026-12-09 where a
  point repeats one of its own.
- **Method:** two read-only strands, (a) `charter`, `design` and the tooling plans, (b) `author`,
  `first-release`, `activate` and plan-113, merged here; the measures, the register and the
  `WF` reads by claude.
- **Legend:** `+` went well · `−` friction · `?` not confirmed in the sources · `WF` WingFoil-side
  (§7) · `GOV` candidate change of this repository's governance (§8) · `DEBT` an owed item (§9) ·
  *(unrecorded)* observed during the work and written in no element: kept only if the approver
  confirms it at `additional-points` (plan-114 point 3). Candidate numbers (`WF-n`, `GOV-n`) are
  this inventory's.

Each point cites its source as element id and section, a commit, or a CI run id; a commit of
another repository is named with it. Times are commit times (UTC+1).

## 1. The measures

`npm run -s measures -- --since b352f495 --until 4c949d65`, hours (median, 85th percentile,
maximum); selected rows.

| Type | State | Count | Median | 85th percentile | Maximum |
|---|---|---|---|---|---|
| pack | proposed (gate) | 1 | 0.4 | 0.4 | 0.4 |
| pack | accepted | 1 | 199.3 | 199.3 | 199.3 |
| pack-release | validating | 1 | 3.6 | 3.6 | 3.6 |
| pack-release | releasing (gate) | 1 | 0.5 | 0.5 | 0.5 |
| plan | draft | 10 | 0.7 | 1.7 | 7.7 |
| plan | active | 10 | 8.9 | 65.8 | 96.1 |
| task | pending (gate) | 10 | 1.0 | 2.6 | 46.1 |
| task | backlog | 10 | 0.1 | 0.2 | 47.3 |
| task | in-progress | 10 | 1.8 | 3.6 | 3.7 |
| task | in-review (gate) | 10 | 1.4 | 7.4 | 11.4 |
| tech-spec | pending (gate) | 1 | 0.1 | 0.1 | 0.1 |

The counts include the work outside the cycle: the 10 plans include plan-111 and plan-112, the 10
tasks task-129 (bug-019's fix); the `bug` rows are bug-019's; cited, not mined.

- `+` Kanban's SLE: 10 tasks done in the period, all within 10 days (100%), the cycle's own 9
  among them.
- `+` The charter from `proposed` to `active` in about 8.3 days (`e1e9303f` 12-10 15:54 →
  `cbff4f2e` 12-18 23:38), through `design`, two tooling plans, `author` and `first-release`.
- `−` The longest waits fall over the weekend of 2026-12-12 … 12-14: task-126's `pending` gate
  (46.1 h, `0ccac653` 12-12 10:50 → `0aaddb1f` 12-14 08:54); task-125 waited 47.3 h in `backlog`,
  a pull, not a gate (`fbd964f0` 12-12 10:29 → `1b81a9e3` 12-14 09:47). Overnight: task-127's
  approval 11.4 h, task-131's 7.4 h; every other gate waited minutes to about two hours (§6.2).

## 2. `charter` (plan-104)

- `+` Step 2's run on the engine (a draft overlay on 0.3.0 and 0.3.2, scratch repositories A and B)
  showed option 4 (a) holding on 0.3.2, no ownership refusal; its four findings (i) … (iv), ruled
  the same day, became two acceptance criteria (plan-104 › Execution Notes, step 2 and the ruling).
- `+` The names checked against WingFoil 0.3.2, `.wingfoil/` and `packs/`: no clash (plan-104 ›
  step 1).
- `−` The leg composing `base` with `software` could not run: WingFoil refuses `software` without a
  methodology; point 8's composition replaced (plan-104 › step 2 and the ruling).
- `−` The outline needed three review rounds: four major at the first (one, point 3 (a) letting the
  matrix accept a warning `pack-compatibility` refuses), one more at the re-review (plan-104 ›
  Execution Notes 2026-12-10).
- `WF` (W-17) One transient entry in `engine-practice`, added (1.3.1) and removed (1.3.2), the
  `proposed` charter listed as ungated (plan-104 › steps 4 and 5).
- `DEBT` Finding (iv) widened the ungated-bug row to a task or a bug a governance pack's main
  carries (`00c32c8c`; §9).
- `−` The charter's Open points still read "For the `design` phase … an amendment of spec-001";
  only its Execution Note of 2026-12-10 says spec-004 answers points 1 … 5 (the charter › Open
  points, Execution Notes); its body left stale on purpose at `author` ("format 2, the old tokens,
  'its preset'", as plan-086 did) (plan-108 › Execution Notes 2026-12-15, the close's review).
  `DEBT` (§9).

## 3. `design` (plan-105, spec-004, F-057)

- `+` Step 2's probe found, before spec-004 was written, that `memory history --format json` shows
  no `workflow finalize` (an empty commit carrying trailers): the gate contract reads the approve
  from `memory history`, the finalize from `git log`'s trailers (plan-105 › step 2 and the ruling).
- `+` plan-104's untracked draft reused for the probes, the results equal on 0.3.0 (WingFoil's
  `cc31d7a8`) and 0.3.2 (WingFoil's `6de2e13c`) (plan-105 › Preconditions, step 2).
- `−` The outline's first review found six major, changing points 1, 2, 3, 6 and 7, three review
  rounds; spec-004's review three major and eight medium, with three decisions beyond the outline
  back to the approver (`compat.yaml` at format 2, `catalog.yaml` at format 3, `--body-file`)
  (plan-105 › Execution Notes; spec-004 › Execution Notes).
- `−` The gate contract (spec-004 §6.4) under-specified: task-125 needed four dl-019 readings to
  tighten it at `author`, folded back only at plan-110 step 4 (spec-004 › Execution Notes
  2026-12-17; the charter › Execution Notes 2026-12-15).
- `−` A departure at the fold-back: spec-004 §8.1 asked spec-001's "version bumped", spec-001 has
  no version line (plan-105 › step 7).
- `−` F-057's opening line fixed to the inbox's format in a later commit (`2572f859`).
- `−` plan-105 … plan-107's Handoff "Gates" still read every gate "open" at `done`, plan-108's
  and plan-109's "the outline (open)"; only plan-104's close review fixed its own (plan-105 …
  plan-109 › Handoff; plan-104 › Execution Notes, the close's review). `GOV` (§8, GOV-5).
- `WF` (F-057) A sub's step stays finalizable after its item leaves the `where` (finding (iii),
  W-22's Note too).
- `WF` (not covered) 0.3.2 neither requires an `args` pattern for each `run` placeholder nor applies
  the patterns it compiles; spec-004's lint makes up for it here (plan-105 › Context, step 2) (§7,
  WF-1).
- `−` dl-049 has no Execution Note in the period: the departure from its Q3 (a) ("merged like
  `roles.yaml`" became one owner per token), ruled at plan-105 point 2, is recorded only in plan-105
  and spec-004 (`git log b352f495..4c949d65` on dl-049 is empty). `DEBT`: plan-114 point 7's note
  on dl-049.

## 4. The format's tooling plans (plan-106, plan-107, task-122 … task-124)

- `+` The tester's red commits first in all three tasks, each with its marker and failing count
  (task-122 284 of 1795, task-123 82 of 1874, task-124 20 of 1882); task-123's build review added
  red cases (`6f448995`) before its fixes (each task › Execution Notes).
- `+` The `bindings-exit` overlay showed the format against the real 0.3.0 and 0.3.2 before
  `author`: no `W_WORKFLOW_UNBOUND_TOKEN`, 34 runs, 0 failed (task-123 › build; plan-106).
- `+` task-122's interim refusal, lifted by task-123, let the formats merge first with no pack
  shipping half a format (plan-106 point 2; task-123 › build).
- `−` plan-106's ruling B, "the catalog bumped by hand in the first format-3 release; `publish`
  refuses until then", was not reconciled with spec-001 §11 and spec-004 §3.5 ("when it first
  lists"): plan-110's dry run failed on it and an erratum was needed (plan-106 ruling B; plan-110 ›
  Reads, point 2; spec-004 › Execution Notes 2026-12-17).
- `−` task-122 moved the index to format 3 (ruling C) but left `llms.txt` and its test at "format
  2", and its own test (`2296fe52`) pinned the repository's state rather than a rule: found at
  plan-110 (the rehearsal the test, plan-113's review `llms.txt`), fixed by plan-113 (plan-113 ›
  Context, "Two defects, one cause"). `GOV` (§8, GOV-6).
- `−` task-124's shards missed ruling C at its first attempt (28%, one slow runner); criterion 7
  met only summed over the re-run (19.5%) (task-124 › criterion 7; plan-107 › steps 3 … 5).
- `−` `check:texts` reads only the added lines of `.md` files: code lines over 100 characters were
  caught by three build reviews (`src/layout-rules.ts` task-122, `src/parameters.ts` task-123,
  `nodeLines` task-124) (each task's build review). `GOV` (§8, GOV-7).
- `−` `feedback:note`'s listing counts only tracked files: the schema files staged first; F-058's
  generated line wrapped by hand for the hook (task-122 › build).
- `−` F-058, sent upstream, said the catalog "stays at format 2": stale at `891fc9fe`, corrected in
  the note itself on 2026-12-18 (`d0d7104e`), nothing owed: the inbox sync only pulls WingFoil's
  answers (plan-110 › Execution Notes 2026-12-18, the close's review, medium 1).

## 5. `author`, `first-release` and `activate` (plan-108 … plan-110, plan-113)

### 5.1 `author` (plan-108, plan-109)

- `+` Three pack tasks, and task-126 in its own tooling plan (plan-109) because the README and
  layout rules would fail any pack branch before it; no task met a format gap (plan-108 point 1,
  Context; the charter › Execution Notes 2026-12-15).
- `+` Red first in every code task (task-125 `302f3dfe`, `8966e52c`, `32f64732`; task-126
  `e3b9a7b5`; task-127 `6484821e`, `3bec746a`, `322bbac4`; task-128 `ac5a56b7`); the build reviews'
  mutations caught 14 of 20 then 6 of 7 (task-125), 5 of 5 (task-126), 28 of 31 (task-127) (each
  task › Execution Notes).
- `+` A real bug in the gate's script, `--exclude=refs/remotes/...` excluding nothing so that a
  new branch's range read empty, found while fixing the build review's minor on `origin/HEAD` and
  covered by the tester's finding 4, fixed in `d9d41f7c` (task-125 › Execution Notes 2026-12-14).
- `−` task-128 claims no red for the end-to-end script, the code under test already merged (its
  criterion 4); its 284 s weigh on a shard (task-128 › Execution Notes 2026-12-15).
- `−` task-125's body changed one of plan-108's rulings (the presets' profiles "Code reviewer" and
  "Team developer", a dl-019 reading); four more readings tightened spec-004 §6.4, each to the
  approver in chat, the fold-back owed to `first-release` (task-125 › Execution Notes 2026-12-12,
  2026-12-14; plan-108 › Execution Notes 2026-12-16).
- `−` plan-108's close review found a major: dl-020's list missed the four readings, the
  approver's ruling written before it was given (plan-108 › Execution Notes 2026-12-15).

### 5.2 `first-release` (plan-110, plan-113)

- `−` The outline's dry run failed: `publish:pack` does not move `catalog.yaml` to format 3;
  settled as an erratum of spec-001 §5, §11 and spec-004 §3.5, the catalog moved in `891fc9fe`
  before its first format-3 entry (plan-110 › Reads, point 2 and its ruling; §4).
- `−` plan-110 held about seven hours on 2026-12-16 by bug-019 (`9e689b39` 09:43 → `7a2d4ca5`
  16:55) (plan-110 › Execution Notes 2026-12-16; cited, not mined).
- `−` Step 2's departure, the approver's: the sandbox's protection and CODEOWNERS set after the
  first gate run; the archive's timing read as after `publish` (plan-110 › Execution Notes
  2026-12-17; task-130).
- `−` The sandbox's setup took several fixes, none WingFoil's: the token approved by the
  organization twice (two 403s, the second after the `workflow` scope), the protection redone with
  `gh api -X PUT` after the web form did not save, the CODEOWNERS team given write access, the
  approver's clone without HTTPS credentials (task-130 › Execution Notes 2026-12-17).
- `+` The live run passed at its first try against GitHub, after two review rounds on its Design
  (one blocker, tasks run one after the other so their ids do not collide, and five major): both
  tasks merged with merge commits, the squash refused, a merged pull request warned with exit 0;
  the fake forge needed no code change, one recording difference (nullable repository fields) led
  to `c1c710c7` (task-130 › Execution Notes).
- `+` The two owed rows task-127 and task-128 left (the fake forge checked against GitHub, the
  README's claims on the push's forge path) settled by task-130 and ruled at `310d82e4`, closed in
  `0aefd1d5` (plan-110 › Execution Notes 2026-12-17).
- `−` One push skipped the `git log` identity check (the sandbox's `11e6b2b`, the agent's
  own), recorded as a
  lapse of criterion 1 and ruled met as reading (a) (task-130 › Execution Notes 2026-12-17, step 7).
- `−` Point 5 named `wingfoil memory audit`, which 0.3.2 does not have ("unknown command 'audit'");
  the authors read with `git log`, reading (b), accepted by the approver (task-130 and plan-110 ›
  Execution Notes 2026-12-17). The audit trail's verb is `memory history` (`memory --help`) (§7).
- `+` Step 4's fold-back red first (`fcf8ad0b`); its review found a blocker (the fixture catalog
  left at format 2) and a minor (a line over 100 characters) (plan-110 › Execution Notes
  2026-12-17).
- `+` The rehearsal (`35c6eebb`) caught `tests/index.test.ts` pinning the root index at format 2
  (2027 of 2028 passing) before `publish`'s catalog commit could fail `main` (plan-110 › Execution
  Notes 2026-12-17).
- `+` plan-113 submitted 13 minutes after the rehearsal's failure (23:38 → 23:51), with a review
  and a re-review; the review brought `llms.txt`'s "(format 2)" into scope, which no test or
  rehearsal would have caught; task-131's red a true failing run (2 of 39), its characterization
  case checked by mutation, a first wrongly patterned run discarded and recorded (plan-113 ›
  Context, Execution Notes; task-131 › Execution Notes 2026-12-18).
- `−` plan-113 closed the shards row (`b66c4305`) on three runs (3.0%, 10.9%, 16.4%), not counting
  2026-12-17's misses (task-130's branch 31.4%, 27.7%; `main` 35.4%, 33.5%); plan-110 reopened it
  the same day (`1add54fa`) (plan-113 › Execution Notes 2026-12-18; plan-110 › Execution Notes
  2026-12-17, 2026-12-18). `DEBT` (§9).
- `+` `check:release` passed on Node.js 22.21.0 and 22.12.0; the digest `c3a4efdf…` and the range
  `>=0.3.0 <=0.3.2` equal across both rehearsals, the dry run and the report (plan-110 › Execution
  Notes 2026-12-18; prel-013 › Publication).
- `+` The first `approve-publication` on SA-2 (`df314ab4`, 29 minutes after `releasing`); prel-013
  the only pack-release citing it; CB-6's live check passing at its first read, for the pack and
  for the presets after `ee69082f` (prel-013 › Publication; plan-110 › Execution Notes 2026-12-18).

### 5.3 `activate`

- `+` The charter's note first (`98d9cfb1`), then `accepted → active` by the approver
  (`cbff4f2e`); the tag and `origin/main`'s catalog read again (plan-110 › step 9; the charter ›
  Execution Notes 2026-12-18).
- `WF` The charter's Open point 3 (the move to WingFoil's governance-check verb, dl-049 D5) is
  answered by no WingFoil release; dl-049 Q4 (b) cites WingFoil's own dl-222 for it (§7, WF-4).
  Open point 4's requests are F-058's items 1 and 2 and F-057's finding (iii).
- `−` The sequencer's W17 row still reads "not started" after F4.12's publication (`docs/01_vision/
  07_sequencer.md`, the waves' table). `DEBT` (§9).

## 6. Cross-cutting themes

### 6.1 Reviews (dl-017)

As counted by the two strands from the elements' Execution Notes:

| Strand | Reviews | Blocker | Major | Medium | Re-reviews |
|---|---|---|---|---|---|
| (a) plan-104 … plan-107, spec-004, task-122 … task-124 | 30 | 0 | 25 | 58 | 13 |
| (b) plan-108 … plan-110, plan-113, task-125 … task-131, prel-013 | not counted | 3 | 33 | not counted | not counted |

- By element, strand (a) (major / medium): plan-104 7 / 13, plan-105 9 / 19, plan-106 2 / 7,
  task-122 2 / 5, task-123 2 / 6, plan-107 2 / 6, task-124 1 / 2.
- Strand (b)'s major: plan-108 4, task-125 6, task-127 3, task-128 3, plan-110 3, task-130 9,
  prel-013 1, plan-113 4; none in plan-109, task-126 or task-131. Its three blockers: task-128's
  body (no `memory show` in 0.3.2, a sub has no instance of its own), task-130's Design, plan-110
  step 4.
- `−` The majors cluster on the outlines' first reviews (plan-104 4, plan-105 6, spec-004 3) and
  on the live run's Design (task-130 9): the design-heavy steps.
- `+` Every review recorded with its counts and fixing commit (`engine-practice` rule 5); a
  re-review whenever a decision changed (rule 6).

### 6.2 The approver's waits

From commit times: plan-104's outline 20 min, the charter's acceptance 24 min, its merge 15 min;
plan-105's outline 19 min, three points 43 min, spec-004's approval 3 min, its merge 46 min;
plan-106's outline 87 min; task-122's and task-123's `backlog` 30 and 59 min, approvals 6 and 19
min; task-124's `backlog` 61 min, its approval 108 min; plan-108's outline 38 min; task-130 from
`backlog` to `approved` 5 h 13 min with the live run between. Overnight or over the weekend:
plan-107's dl-020 (00:17 → 08:21), plan-108's dl-020 (about 18 h), plan-110's dl-020 (about 11 h),
task-126's `backlog` (about 46 h, 12-12 → 12-14), task-127's approval (11.4 h), task-131's (7.4 h).

### 6.3 dl-020's rulings

plan-104 … plan-108's and plan-110's dl-020 rulings were chat replies recorded in a docs commit
("Confermo, niente", "Il piano shard", "Fold-back al first-release", "Confermo", "Come raccomandi":
`4744ceac`, `ad2b9daa`, `36f6243e`, `4280e869`, `32c3431c`, `a246f8e2`); plan-109's and plan-113's
rulings too ("Confermo", "Come raccomandi"); no WingFoil verb records them. *(unrecorded)* At
plan-110's close the ruling was asked as a command, which does not exist.

### 6.4 The pushes of `main`

Since plan-087 every push of `main` is the approver's (dl-052; `engine-practice` rule 7); each is
read with `git ls-remote` before its
CI. *(unrecorded)* Two pushes the approver reported made had not reached origin, found by `git
ls-remote` (at plan-110 step 7 and at its `done`); the approver pushed again. This clone's
reflog of `origin/main` is consistent with it (`d0d7104e`, committed 12-18 23:58, on origin at
12-19 10:51; `ee69082f`, committed 18:50, at 22:41) but does not prove a failed push; for step 7
(`36aa7a95` committed 16:33, pushed 16:43) it is `?`. `GOV` (§8, GOV-2).

### 6.5 Scripted edits and long lines

- Recorded: the hook's refusals of lines over 100 characters fixed before each commit (task-130 ›
  Execution Notes); a minor for a long line at plan-110 step 4's review; task-126's header rewrapped
  (`37ba8765`); outside the cycle, bug-019's frontmatter joined by a scripted rewrap and restored
  (`b3c035a8`, plan-111), whose row is Open (§9).
- *(unrecorded)* Scripted edits that truncated a file twice before it was read, restored from git;
  lines over 100 characters refused by the hook after scripted reflows. `GOV` (§8, GOV-3).

### 6.6 The shards (plan-107 ruling C: each job under 22 minutes, shards within 20%)

Runs read in the period, in order: task-124's 28% at its first attempt and 19.5% summed over the
re-run (task-124 › Execution Notes 2026-12-11); then 17.9% (49283729401), 12.8% (49385074893), 6.7%
and 18.7% (49519241376, 49522724114), 12.7% (49551638292), 31.4% and 27.7% (50062720883, task-130's
branch), 35.4% (50096827203), 33.5% (50101084991), 14.9% (50169155513), 3.0% (50178342625), 10.9%
(50186842026), 16.4% (50254799628), 16.5% (50263171526), 37.2% (50289428366), 44.2% (50300981117),
17.3% (50394183221), 26.9% (50403333075), 36.3% (50473996279).

- `+` Every job under 22 minutes; the longest 20 min 19 s, 20 min 16 s, 20 min 3 s.
- `−` Twelve of twenty-one readings within 20%; shard 2 the heavier on the four misses of `main`
  since 12-18 (37.2%, 44.2%, 26.9%, 36.3%); the 37.2% run first read as one slow runner. `DEBT`
  (§9).

### 6.7 Branches left on origin

`task/task-130-live-run` and `task/task-131-llms-format` are still on origin
(`git ls-remote origin 'refs/heads/task/*'`, 2026-12-19); task-122 … task-128's are gone. No row
holds their removal. `DEBT` (§9).

## 7. WingFoil-side candidates (feedback notes)

| Id | Candidate | Covered? | Proposed |
|---|---|---|---|
| WF-1 | 0.3.2 neither requires an `args` pattern per `run` placeholder nor applies the patterns it compiles (plan-105 › Context, step 2) | no: F-056 … F-058 and the W- entries do not hold it | a note, reproduced on 0.3.2 alone at `capture` (plan-114 point 6), next free `F-` |
| WF-2 | `memory history` omits the `workflow finalize` commits (plan-105 › step 2) | no | none: a finalize is the run's commit, not the element's; spec-004 reads `git log`'s trailers, which works; observed |
| WF-3 | `memory audit` and `memory show` absent (task-130, task-128) | — | none: not WingFoil's; the verbs are `memory history` and `memory search` (`memory --help`); plan-110 point 5 and task-128's body named verbs that do not exist (observed, §8) |
| WF-4 | The governance-check verb (the charter's Open point 3, dl-049 D5) | WingFoil's dl-222 (dl-049 Q4 (b)) | none |
| WF-5 | The `forge.*` token family, the deduction on a forge's merge commit (the charter's Open point 4) | F-058 items 1, 2; F-057 | none; F-058's correction made in the note itself (§4) |

Seen again, already noted: `workflow` and `phase` filled by hand (F-038) in plan-108 … plan-110,
plan-113, plan-114; prel-013's fields filled by editing the draft (W-02); the ungated `proposed`
charter (W-17).

## 8. Candidate changes of governance

Each kept candidate is a decision-log under `governance-evolution`, opened by its own plan after
this one (plan-114 point 5); none ruled or applied here.

| Id | Candidate | Source | Proposed |
|---|---|---|---|
| GOV-1 | The agents' permissions in a committed `.claude/settings.json` | its Open row (§9), the approver's request of 2026-12-18 | keep: the first `governance-evolution` after this retrospective, as the row's trigger says |
| GOV-2 | A push of `main` confirmed by `git ls-remote` in the approver's packet: the packet asks for it, claude reads it before the CI (`engine-practice` rule 4 or `repository-practice` rule 3) | §6.4 *(unrecorded)* | keep if the approver confirms §6.4; one decision-log |
| GOV-3 | Scripted edits in `repository-practice`: a file read before it is written, a dry run of a reflow, the frontmatter left to the CLI | §6.5, the frontmatter row (§9) | the approver's choice: its own decision-log (point 5), or the existing frontmatter row extended and left to the periodic retrospective |
| GOV-4 | A verb named in an outline checked against WingFoil's `--help` before it is ruled | §5.2 (`memory audit`), §6.1 (`memory show`) | observed, not proposed: two cases, both caught by review or at the step |
| GOV-5 | A plan's Handoff "Gates" brought to its state at the close | §3 | observed: the close's review checks it; no rule |
| GOV-6 | A test that pins the repository's state rather than a rule, and a rule's every reader (`llms.txt`) found in one task | §4, plan-113 | observed: a lesson for the conversation pack (plan-114 point 7) |
| GOV-7 | Code lines over 100 characters: `check:texts` reads Markdown only, three code lines caught by review | §4 | the approver's choice: a row, owner claude, trigger the next `tooling-change` plan (whether `check:texts` or ESLint's `max-len` covers `src/` and `tests/`), or observed |

## 9. The register

`docs/owed-items.md` at `4c949d65`, 33 open rows. Following dl-036 R1 and plan-114 point 4: one
line for each row this cycle touched, with its proposal; every other row "not touched", kept.

| Item (short) | Proposal | Reason |
|---|---|---|
| `governance/pull-request-merge`'s own retrospective | closed at plan-114's close | this retrospective |
| `wingfoil/pull-request-merge-sandbox` archived by the approver | closed at plan-114's close | read `archived: true` (plan-114 › Execution Notes 2026-12-19) |
| The CI's shards rebalanced again (reopened at plan-110) | keep, its text extended: the misses on `cbff4f2e` (26.9%) and `4c949d65` (36.3%); the row closed only on every run of `main` since the change, not a chosen three (§5.2, §6.6) | missed again after plan-113 closed it on three runs |
| The ungated-bug row (extended by plan-104, finding (iv)) | keep, trigger the next periodic retrospective | dl-031 R1, dl-036 R1; plan-114 point 4 |
| `check:runs`' full scrum and kanban scenarios (narrowed by plan-109) | keep | trigger "the next tooling task on `runs.ts` after plan-109" not met |
| The agents' permissions in a committed settings file | keep, its Source reworded "asked by the approver on 2026-12-18" (`repository-practice` rules 1, 2, 4) | GOV-1; added at `b25889c2` |
| The charter text drifts of `governance/feedback`, `governance/wingfoil-dogfood`, `software` and `methodology/kanban` | extended with `governance/pull-request-merge`'s: its Open points, which still read "an amendment of spec-001" though spec-004 answers points 1 … 5, and its body left stale at `author` (format 2, the old tokens, "its preset") | §2 |
| *(new)* The sequencer's W17 state | none if amended at plan-114's close (W17 done in part: F4.12 published, the conversation pack ahead), as plan-098's 1.11; a row only if the approver defers it | §5.3 |
| *(new)* `task/task-130-live-run` and `task/task-131-llms-format` removed from origin | none if removed at plan-114's close with the approver's OK; else a row, owner claude | §6.7 |
| *(new)* GOV-7, if kept as a row | add: owner claude, trigger the next `tooling-change` plan | §8 |
| The frontmatter broken by an edit (plan-111) | not touched by the cycle; extended by GOV-3 if the approver chooses it | §6.5 |

Closed in the period, for the record: the `design` phase (`0806c069`); spec-004 §9's checks
(`0720af82`, `f42db51f`); `check-release`'s `bindings-exit` overlay (`f0fc6240`); ruling C's errata
(`f0fc6240`); the CI's shards (dl-059 C3, `f0fc6240`); the CI's shards again (plan-112's, closed
`b66c4305`); the fake forge checked against GitHub and the README's claims (`0aefd1d5`); spec-004
§6.4's fold-back (`8873e3ad`).

The other open rows, not touched, kept: among them the rows whose trigger is "the next
retrospective" (the frontmatter broken by an edit, plan-111; the `pre-merge-commit` hook, "or the
next change of `.githooks/`"), left to the periodic one (dl-036 R1).

## 10. What went well, in short

- The format designed and checked before `author` (spec-004, plan-106, plan-107): no format gap at
  `author`; the gaps found at `first-release` came from plan-106's rulings B and C, not from the
  design (§4).
- The fake forge and its contract test, then the live run in the sandbox at its first try: the
  hand-written outputs replaced, two owed rows settled (§5.2).
- The rehearsal in a scratch clone caught the index test before `main` could fail; plan-113
  written, reviewed and submitted in 13 minutes (§5.2).
- `check:release` on two Node.js versions; the digest and the range equal at every reading; the
  first `approve-publication` on SA-2; CB-6 at its first read (§5.2).
- Red first in every task, mutations in the build reviews; one real bug found while fixing a
  review's finding (§5.1).
- Kanban's SLE 100%, the cycle's 9 tasks among the 10; the charter to `active` in about 8.3 days
  (§1).

## For the approver (`additional-points`)

- **The *(unrecorded)* candidates:** the two pushes not on origin (§6.4), the scripted edits that
  truncated a file and the long lines after scripted reflows (§6.5), the dl-020 ruling asked as a
  command (§6.3): confirmed or dropped.
- **GOV-1 … GOV-7** (§8): which are kept, in which order their plans run; GOV-3 as its own
  decision-log or as the frontmatter row's extension; GOV-7 as a row or observed.
- **WF-1** (§7): a note, reproduced at `capture`; the others none.
- **The register** (§9): the sequencer's W17 state amended at the close; the two task branches
  removed at the close.
- Any point the approver adds.

Given by the approver on 2026-12-19, at the checkpoint, in chat: "Come raccomandi":

- **P1 — The *(unrecorded)* candidates confirmed**: the two pushes of `main` not on origin, found by
  `git ls-remote` (§6.4); the scripted edits that truncated a file and the lines over 100
  characters after scripted reflows (§6.5); the dl-020 ruling asked as a command (§6.3). plan-114
  is their source.
- **P2 — GOV-1 and GOV-2 kept**, each a decision-log under `governance-evolution` with its own
  plan, in that order. **GOV-3** as the frontmatter row's extension, left to the periodic
  retrospective; **GOV-7** as a row, owner claude, trigger the next `tooling-change` plan;
  **GOV-4 … GOV-6** observed.
- **P3 — WF-1 only**, a note reproduced on 0.3.2 alone at `capture`; no other note (§7).
- **P4 — At plan-114's close**, the sequencer's W17 state amended, and `task/task-130-live-run`
  and `task/task-131-llms-format` removed from origin (§9).
- No point added.
