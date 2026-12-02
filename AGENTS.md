# AGENTS.md

The instructions for the agents working in this repository. The region below is written by the
composition of the packs `composition.yaml` records (dl-055 A7) and checked by `npm run
check:composition`: change it through the packs, never by hand. Of the workflows it names, those
`engine-practice` rule 11 lists (`sw-life-cycle` among them) are composed and never started here:
this repository's life cycle is `templates-life-cycle`.

<!-- wingfoil:generated:begin -->
# wingfoil-templates

This project is governed by WingFoil. Its configuration is in `.wingfoil/`; its decisions, tasks
and plans are its Memory.

- **Approvals are the approver's.** An agent never approves or rejects: it hands the approver the
  exact command to run.
- **Memory changes only through the WingFoil CLI** (`memory add`, `memory submit`, `memory park`,
  …; `memory approve` is the approver's), never by editing an element's state by hand.
- **Which workflow to start:**
  - a decision that changes no governance: `decision-log-ingest`;
  - a change of the project's governance (its `.wingfoil/`, this file outside its generated
    region, the roles, the Memory types): `governance-evolution`;
  - a retrospective: `retrospective-periodic`, which runs `retrospective`.
- Read the directives that apply to the role you act in before you change anything.
- **Precedence of directives.** The stricter rule always wins: a pack never loosens what another
  ships, and a directive only adds or tightens obligations. Precedence decides only between two
  rules that are not comparable by strictness (they ask for different things and neither contains
  the other); then, from the strongest:

  | Class | Directives |
  |---|---|
  | 1 `law` | directives that implement a law, whatever pack ships them |
  | 2 `standard` | directives that implement a safety or sector standard, whatever pack ships them |
  | 3 `security` | every directive whose subject is security, whatever ships it: `base`'s `security-secrets`, WingFoil's built-in `security`, a pack's security directives |
  | 4 `foundation` | the other directives of `base` and `software`, and WingFoil's other built-in directives |
  | 5 `governance` | `governance` and `blueprint` packs |
  | 6 `method` | the methodology and the phase packs |
  | 7 `overlay` | `team-mode` and `stage` |

  - Each directive states its class on its first line (`Precedence: <class>`). Classes 1 … 3
    follow the directive's subject, the others its pack or axis (`foundation` has no axis); a
    class-1 or class-2 directive names the law or standard it implements (`Precedence: law
    (<act>)`).
  - A bridge directive (a pack's directive that reconciles two packs) takes the highest class
    among the stricter pack's directives it reconciles.
  - The project's `custom/` directives declare their class, only add or tighten, never claim
    classes 1 … 3 to override a pack's rule of those classes, and never reuse a pack's directive
    id.
  - An agent that still meets a contradiction stops, does not choose, and opens a decision-log
    through `decision-log-ingest`; the approver rules, and a ruling that becomes a `custom/`
    directive is applied through `governance-evolution`.

## The software life cycle

This project runs `sw-life-cycle`: inception, specification, delivery and end of life. Each of
these is a slot: its workflow is a phase pack's or `software`'s default, and `delivery` is the
methodology's. `delivery` creates the releases and runs `release` over each one: `submit` (the
checks, `releasing`, the approval), then `publishing` (commit, rehearsal, tag, publication,
`released`).

- **Which workflow to start:**
  - an architecture decision: `adr-ingest`;
  - a bug found: `bug-ingest`.
- **claude acts in the roles `dna.yaml` › `team.agents` gives it** (its `executes_as`),
  and never approves: it hands the approver the exact command. A `bug` moves through the gates
  `memory.yaml` declares for it, including one parked back by its `returns`, only by the
  approver's `approve`.
- **The release approvals:** until a WingFoil release in the pack's range binds a gate's approval to
  the phase that owns it, the approvals stay in `release-submit` › `approve-release` and
  `release-publishing` › `publish`. A project not running the engine follows those steps by hand:
  the approver's OK is recorded at `approve-release` (in `releasing`, before the release commit) and
  at `publish` (after the tag, before the publication), and a release never moves past `releasing`
  by `submit` alone.
- **End of life:** `announce` passes `--tags end-of-life` to `memory add`, since `approve` selects
  the announcement by that tag.

## Kanban

This project runs Kanban (the Kanban Guide, May 2025) as the `delivery` of its life cycle.

- **Pull within the limits:** at most 2 tasks `in-progress` and
  2 `in-review` in the whole repository. WingFoil refuses a move past a limit; a
  state a reject pushed over its limit is brought back within it before anything else moves in.
- **One item's flow** is `work-item`: start, build, review, the approver's approval, done.
- **Service Level Expectation:** 85% of work items finish within 10 days; an older item is handled first.
- **A task's `release` field** holds the version of the release it is delivered in, or
  `n/a — <reason>` until it is planned.
- **Releases** are decided by the Product Owner, one kept `in-development` to carry the flow; a
  release moves to `releasing` only once its tasks are done or moved to the next release.
- **claude** works for the developers, as their tool, and never approves: it hands the
  approver the exact command.

## Feedback

This project collects feedback as `feedback` elements and routes it into its governance.

- **Capture** each item through `feedback-ingest`, one item per run, with its source and context;
  its kind is one of defect, gap, request, observation.
- **Only the approver triages** (`pending → triaged`); a reject sends the item back to `draft`.
- **`feedback-review`** routes each triaged item as the `feedback` directive's table says and
  closes it once the facilitator has written `resulting`.
- **With `software` only**, the directive `feedback-bug-route` is present and routes the items
  whose outcome is `bug`.
- **claude** captures and routes as the facilitator and never approves: it hands the
  approver the exact command.
<!-- wingfoil:generated:end -->
