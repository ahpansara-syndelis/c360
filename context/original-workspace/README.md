# Present · DEV / PROD workspace

Updated **2026-12-10**. This is the presentation-only parallel workspace for the Sentinel mockup.

## Start here: only two official HTMLs

| File | Purpose |
|---|---|
| [`out/present-dev.html`](out/present-dev.html) | Current development preview. All new work goes here through the canonical builder. |
| [`out/present-prod.html`](out/present-prod.html) | Frozen local presentation checkpoint. Changes only after explicit approval/promotion. |

Both start from the latest verified welcome + Account snapshot + native health score + connected setup + six-mode deck + mesh motion. They embed the **same fictional 70-account workbook**, fonts and runtime assets; blocked-network `file://` rendering has been tested. You can open either HTML directly. No real customer data or backend is supplied.

**PROD here is a local reference, not a live deployment or a merge into the real project.** The user finalized Balanced A on2026-12-09; alternative colour controls are removed. Future approval must cover the change being promoted; do not sweep unrelated unapproved DEV experiments into PROD.

The current build/release IDs, hashes, approval and QA pointers are in [`presentation-state.json`](presentation-state.json). Do not use file dates or a remembered hash as the source of truth.

**Current approved checkpoint:** Dossier health → domains → native details; Account snapshot hero; Available/Locked metric lists with explicit prototype restrictions and a reason-based local request form; original horizontal setup header with a surface-only refinement; and prominent Save/reuse. **What moved is removed from all decks, Balanced A is fixed, and the floating top review toolbar is gone.** Native product navigation and bottom Save/Alerts/Comments remain. Default demo-profile counts are16/8 account,17/9 portfolio and16/9 territory. Source/QA/release hashes are in state and manifests; no real-company RBAC or backend delivery is implied. See [`docs/PRESENT_FINALIZATION.md`](docs/PRESENT_FINALIZATION.md), [`docs/PRESENT_SAVE_RESUME.md`](docs/PRESENT_SAVE_RESUME.md), [`docs/PRESENT_SNAPSHOT_OPTIONS.md`](docs/PRESENT_SNAPSHOT_OPTIONS.md) and [`docs/PRESENT_ACCESS_REQUESTS.md`](docs/PRESENT_ACCESS_REQUESTS.md). Both lanes were initialized/promoted from the verified approved checkpoint; subsequent work is DEV only until approved.

**Current DEV layout review:** compact critical-number/primary-chart/supports, KPI row and a taller bottom breakdown. Bookings' header chart is reduced; metric/brief/aggregate variants use native evidence with explicit thin/no-record/protected exceptions. See [`docs/PRESENT_CHART_LAYOUT.md`](docs/PRESENT_CHART_LAYOUT.md). PROD remains on the approved previous layout; current review is not promoted.

**Current DEV Deals review:** simplified headers contain one factual summary/critical figure and one primary chart only, with at most two bottom breakup/analysis views. Pipeline and Win/loss use native quarter primaries; Pricing uses the234-booking last4quarter discount bands, not its different-basis priced-opportunity hero. Supporting grids, excess tiles/tables/rows and all recommendations are removed; native footer View drill-down stays. To present Pricing, choose Sales leadership in the welcome profile chip's Demo controls; default locks stay. See [`docs/PRESENT_DEALS_DECISIONS.md`](docs/PRESENT_DEALS_DECISIONS.md). Not promoted.

**Latest DEV profile fix:** signed-in Self defaults to native Sales leadership; new internal account reviews include Account health at both depths. Saved exclusions/manual deselection remain intact. Current Self fixture counts19/8 account,20/9 portfolio,19/9 territory; District-manager demo counts remain16/8,17/9,16/9 when selected. See [`docs/PRESENT_SELF_PROFILE.md`](docs/PRESENT_SELF_PROFILE.md). PROD remains the older approved checkpoint; pending Deals/chart changes were not promoted.

**Earlier DEV CLV review (45e02c16):** CLV joined the shared master with its native modelled net figure and revenue-less-costs bridge. That build also repeated the net/cost chart above; the new hierarchy correction below supersedes that duplication. The tab's Foundation/Forever split (a different, booked basis) remains excluded. [`docs/PRESENT_CLV_LAYOUT.md`](docs/PRESENT_CLV_LAYOUT.md) and its QA retain their historical target; not promoted.

**Earlier DEV metric hierarchy (superseded):** primary metric → distinct KPIs → complementary breakdown, with each fact shown once. Installed base, Lifecycle, Capacity, Service and CLV no longer redraw the same evidence in the header and bottom; their primary metric leads, native KPIs are distinct, and one breakdown remains below. Numeric summaries, Bookings' repeated last-quarter support, Pricing's repeated discount KPI/baseline values and Renewals' duplicate quarter/support figure are removed. Equivalent brief/aggregate ownership is applied without importing the newer locked Round 5 host/data or changing Reliability. See [`docs/PRESENT_METRIC_HIERARCHY.md`](docs/PRESENT_METRIC_HIERARCHY.md), current state and `qa-evidence/metric-hierarchy.json`. PROD/release/ZIP unchanged; visual review pending.

**Latest DEV — required three-zone exhibits:** every editable full-account metric now has a big primary number, genuine primary visual and two supporting figures; four or five native KPI cards (up to six supported); one/two complementary bottom exhibits. All five Bookings/Pricing/Win-loss page cells are restored, Pipeline's four secondary cells, full native IB cards, modelled CLV metrics and all six R5 Service metrics accounted across hero/row. Fleet adds family/model evidence, Lifecycle purchase/EOL cohorts, Capacity product/data-reduction evidence, Service categories/quarter history—not a second header chart. Brief/aggregate headers are restored with explicit sparse/protected exceptions. Current DEVb775b035c43a691833431214dc265763 passed focused three-zone and canonical six-mode/offline checks; PROD/ZIP untouched. See [`docs/PRESENT_THREE_ZONE_LAYOUT.md`](docs/PRESENT_THREE_ZONE_LAYOUT.md) and `qa-evidence/three-zone.json`. Visual approval is pending.

**Latest DEV — rich details and motion:** semantic header/plot/KPI/breakdown components now expose native detail on hover, keyboard focus or touch long-press; one viewport-clamped light tooltip follows fullscreen, supports rapid target transfer and closes on navigation/Escape without leaving the stage. All84native slide instances and84Replays passed loading/motion/descriptor checks; UI interactions passed after the isolated touch/hover fixes (the exact earlier traversal hash is explicitly recorded, not relabelled). Current DEVa687b78997c1d5f316fc448db0d1c744; PROD unchanged. See [`docs/PRESENT_TOOLTIPS_MOTION.md`](docs/PRESENT_TOOLTIPS_MOTION.md) and `qa-evidence/motion-tooltips.json`. No real-device/FPS/full-account certification.

**Latest DEV — actual data marks build:** user corrected the container-only entrance. Bars now grow from native baselines, HTML fills build behind readable labels, dots settle, comparison lines draw, and dense fields reveal by group. One master owner,120target/140ms-stagger caps, clean cancellation, rapid/reducedinstant; no hidden-source or mesh mark jobs. Current DEV35f3dce6f5307648c550e0b900b02654 passed ten progressing-mark probes plus all84slides/84Replays and canonical smoke. See [`docs/PRESENT_DATA_MARK_MOTION.md`](docs/PRESENT_DATA_MARK_MOTION.md), `qa-evidence/mark-motion.json`, `out/media/present-data-mark-build-full.webm` and `present-data-mark-controlled-synced.png`. PROD/ZIP unchanged; visual approval pending.

**Latest DEV — compact data hovercards:** user rejected large, paragraph-heavy tooltips. Current885e7354a75e70d7e64b58fe7bdebce7 uses310px cards,13px title/18px inline value, one short note, up to3support facts and a native mini exhibit when compatible data exists. Primary points show related values; Pricing compares SAME all-record discount cuts; scores show native scale/count context; Service cells show current-row data. Chart anchoring is stable and navigation no longer reopens details without a new movement/focus. Plain headings no longer produce generic text tooltips. Focused native-data/hover/focus/fullscreen/390px and canonical smoke passed; source motion/adapters/mesh unchanged. See [`docs/PRESENT_COMPACT_TOOLTIPS.md`](docs/PRESENT_COMPACT_TOOLTIPS.md), `qa-evidence/compact-tooltips.json` and `present-compact-data-tooltips.png`. PROD/ZIP unchanged; user visual review pending.

**Latest DEV — reproduced pointer/relevance repair:** currentb8e5d7149d28720be9ebd670ecefd37a fixes the focused-card mouse-exit lock and Lifecycle EOL/purchase-caption mismatch. Explicit pointer/focus/touch ownership,120msoutside dismissal, actual-target placement/cursor clearance and adjacent-card access; no focus-based sticky mouse popup. Native source/panel/unit grouping is exact, K/M/B counts normalized, pending titles restored on touch, unresolved mixed-data containers omitted. CLV net details use cost drivers; Service table summary uses one NOW column. verify_tooltip_pointer_paths.py --shots and canonical smoke pass; no data/motion/role/PROD changes. See [`docs/PRESENT_TOOLTIP_POINTER_REPAIR.md`](docs/PRESENT_TOOLTIP_POINTER_REPAIR.md), `qa-evidence/tooltip-pointer-paths.json`, `present-tooltip-pointer-repair.png`. Previous interaction claims below are historical, not a reason to ignore a reproduced defect.

**Latest DEV — breakup-mark tooltip coverage:** native Bookings segments/change registers and decorative/field SVG marks now have direct rich-detail targets, not merely a chart-container fallback. Currentb63688d5cc6e8a5b5df50ff0863f0efe passes all84native slide instances with128actual bottom mark/row hovers and32keyboard paths, native values/periods, outside dismissal/Escape; pointer-path regression and canonical smoke also pass. Compact placement/data/role/motion remain unchanged. See [`docs/PRESENT_BREAKDOWN_TOOLTIPS.md`](docs/PRESENT_BREAKDOWN_TOOLTIPS.md), `qa-evidence/breakdown-tooltips.json` and `present-breakdown-tooltip-coverage.png`. No role/device/FPS/full-account certificate or promotion; PROD/ZIP unchanged.

**Latest DEV — Tooltips Off by default:** native bottom HUD now has a labelled Tooltips On/Off switch beside Alerts, available in stage/fullscreen. Off disables rich hover/focus/touch and native data-title popups; turningOff closes any active detail. On persists across navigation/fullscreen, but reopening Present startsOff. Current70c2ac6f88746c30b32dc897b08dd156 passed focused toggle/reopen/keyboard/fullscreen checks and canonical smoke; earlier detail verifiers explicitly opt-in. No stored preference, source data/motion/role/PROD change. See [`docs/PRESENT_TOOLTIP_TOGGLE.md`](docs/PRESENT_TOOLTIP_TOGGLE.md) and `qa-evidence/tooltip-toggle.json`.

## Preview

- Existing loopback server: [DEV](http://127.0.0.1:8772/present-dev.html?quick#a/P-002) · [PROD](http://127.0.0.1:8772/present-prod.html?quick#a/P-002).
- Or open the HTML directly; the embedded mock workbook removes the sibling-file dependency.
- Optional dedicated server: `python3 serve_present.py` → `http://127.0.0.1:8773/`. It serves only the two official HTMLs, never directories or private runtime files.

## Documentation map

| Read | What it covers |
|---|---|
| [`docs/PRESENT_WORKFLOW.md`](docs/PRESENT_WORKFLOW.md) | Development, approval, promotion, rollback, packaging and source ownership |
| [`docs/PRESENT_PRODUCT.md`](docs/PRESENT_PRODUCT.md) | Welcome, setup, deck modes, comments/notes, alerts, data meanings |
| [`docs/PRESENT_ARCHITECTURE.md`](docs/PRESENT_ARCHITECTURE.md) | Native APIs, layer order, source map, caches, browser storage and backend boundaries |
| [`docs/PRESENT_BRAND.md`](docs/PRESENT_BRAND.md) | Mesh geometry, guide evidence, approved motion adaptations and domain colour boundaries |
| [`docs/PRESENT_QA.md`](docs/PRESENT_QA.md) | Exact evidence, fixtures, passed checks, skipped checks and future integration gate |
| [`docs/PRESENT_KNOWN_ISSUES.md`](docs/PRESENT_KNOWN_ISSUES.md) | Pending decisions, limitations and production blockers |
| [`docs/PRESENT_MERGE_HANDOFF.md`](docs/PRESENT_MERGE_HANDOFF.md) | Instructions for a later human/AI to integrate Present safely |
| [`PRESENT_HANDOFF.md`](PRESENT_HANDOFF.md) | Current entrypoints and historical evolution |
| [`WORKLOG.md`](WORKLOG.md) | Dated work, verification and user decisions |

## Prerequisites

Viewing needs a modern browser only. Building needs Python3 and Node.js; the focused browser verifier also needs Playwright with Chromium. Build/promotion/packaging use Python's standard library and do not require a backend or login. Do not install libraries or change gateway/auth settings without a separate need.

## Daily work

1. Read `CLAUDE.md`, this README, `presentation-state.json`, the source manifest and the relevant product/architecture notes.
2. Edit only the relevant **`presentation-src/layers/`** file(s). Do not hand-edit generated DEV/PROD HTML.
3. `python3 build_present.py` — validates JavaScript and writes **DEV only**.
4. Run the focused checks relevant to the change; `python3 verify_present_workflow.py` checks packaging/offline, six-mode counts and selected interactions.
5. Show the change for approval. Update local docs/WORKLOG with actual results and limits.
6. Only after approval: `python3 promote_present.py --approval "Actual user approval" --label short-change-name`.
7. `python3 package_present.py` — creates the current PROD handoff ZIP from its immutable release, not unapproved DEV.

The first checkpoint uses `--initialize` with the user's workflow-initialization request. Later promotions do not use that flag. `--dry-run` checks the promotion gate without writing.

No Git repository/branch is created by this workflow. “Dev branch” means the DEV file/source lane; no commits or pushes occur here.

## Canonical source and history

- `presentation-src/page.template`: frozen legacy host shell, preserving the original app. **Not a replacement production application.**
- `presentation-src/layers/`: 37 extracted source slots, including the local mock-data bootstrap. The manifest preserves exact placement/order and patched effective code.
- `presentation-src/assets/c360-registers.xlsx`: fictional source workbook embedded on build.
- `presentation-src/legacy-present/`: 12 added / 2 modified native Present files and their relevant frozen ancestors, for later merge comparison.
- `presentation-src/reference-native/`: 22 read-only native Present API/style references; not replacement host code.
- `presentation-src/manifest.json`: seed/provenance, source slots and pending decisions.
- `releases/<UTCstamp>-<label>/`: immutable approved HTML/source/docs/QA snapshot and `release.json` approval/file hashes.
- `qa-evidence/`: preserved historical phase reports and current hash-bound workflow results.
- `out/present-prod-handoff.zip`: portable source/docs/PROD/release package. It contains no private browser state.

Older `out/present-*.html`, Bookings experiments and their builders remain **historical/build inputs**, not extra active versions. Do not delete or relocate them blindly. New work no longer uses that chain as its daily builder.

`source-round5/` still contains the earlier 14 native Present differences. `pg.py status` reports those legacy changes, **not** all canonical runtime layers. Do not mistake an unchanged legacy status for no DEV changes. Use the source/release manifests as well.

## Future merge: separate authorization

The real workspace, its Reliability/other tabs, and real docs remain read-only here. Do not run `pg.py combine` or overwrite the production project's HTML just because a local PROD checkpoint exists.

Give the later owner `out/present-prod-handoff.zip` and `docs/PRESENT_MERGE_HANDOFF.md`. The PROD HTML is the UX reference; integrate/port **only compatible Present changes**, preserve the target's current other tabs, and omit the mock-data bootstrap. Frontend mock roles/localStorage/alerts must not be represented as secure auth, shared comments or delivered notifications.

## Continue in another AI thread

> Read CLAUDE.md, README.md, presentation-state.json, presentation-src/manifest.json and the relevant docs. Continue in presentation-src and build DEV only. Keep PROD and immutable releases unchanged until the user approves promotion. Do not reset to R5-93, rerun the original initial assignment, edit real/protected files, read secrets, or perform a merge. Report the current DEV/PROD hashes, pending decisions and the focused next task.

Image budget: follow `CLAUDE.md`; use contact sheets and avoid old-shot browsing. No `.env*`, credentials, private browser runtime, `.rehearsal`, TLS/proxy bypass, real data import, commits, or unrequested deployment.
