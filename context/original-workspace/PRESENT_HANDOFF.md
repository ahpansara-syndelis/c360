# Present · approved checkpoint handoff

Updated **2026-12-10**. Start with README, `presentation-state.json`, `presentation-src/manifest.json` and the relevant docs.
Workspace: `redesign-real-data/parallel/present-gpt/`. No real-project merge or deployment has occurred. Current local PROD is `e86c76dbd18626dc997df6c3f347838e`, release `20261209T091532Z-approved-presentation-finalization`; its handoff ZIP remains the frozen approved snapshot. Current DEV (hash in presentation-state.json) contains the compact layout, simplified Deals, Self/Health fix, CLV master and latest distinct-metric/KPI/breakdown correction, under review and not promoted. Latest real-stream status shows `build.py` touched by both streams—inspect/resolve that potential overlap during a future authorized merge, never replace the real build script wholesale.

## Two official HTMLs

- **DEV:** `out/present-dev.html` — new work goes here through canonical source/build.
- **PROD:** `out/present-prod.html` — frozen local approved/reference checkpoint, promoted after approval.
- Current approved finalization source hash: `e86c76dbd18626dc997df6c3f347838e`; actual current PROD/release ID is in state.
- `python3 build_present.py` writes DEV only; `verify_present_workflow.py` checks its actual hash; `--prod` checks PROD.
- `promote_present.py --approval "Actual user approval" --label name` freezes a source/docs/QA release.
- `package_present.py` generates `out/present-prod-handoff.zip` from frozen PROD, not unapproved DEV.

The canonical HTMLs embed the fictional70-account workbook, fonts and assets. Plain offline file:// opening is supported.
The old host app body matches the saved native app; the mock-data/default quick-P-002 bootstrap is packaging only.
Omit it in a real-host integration. Earlier HTMLs and builder chains remain historical, not active versions.

## Latest Tooltips bottom toggle (DEV only, review pending)

User requested a bottom enable option OFF by default. Current70c2ac6f88746c30b32dc897b08dd156 adds native labelled Tooltips switch beside Alerts, stage/fullscreen. Off disables rich pointer/focus/touch detail, closes active/pending UI and suppresses native data-title/SVG popups (metadata/ARIA preserved); On continues through navigation/fullscreen, new Present open resetsOff. No storage/preset/data/motion/role change. verify_tooltip_toggle.py and canonical exact-hash smoke passed; prior detail verifiers opt-in explicitly. docs/PRESENT_TOOLTIP_TOGGLE.md, tooltip-toggle.json. PROD/ZIP unchanged; no promotion/merge/device certificate.

## Earlier breakup-mark tooltip coverage (retained; now opt-in)

User reported missing breakup chart details. Browser repro found adopted Bookings native .prs-bp/.bpx-reg-r were not rich targets and adopted bottom trace is absent. Currentb63688d5cc6e8a5b5df50ff0863f0efe wires native/modern bottom marks/rows/cells directly, extracts exact segment/period/share/change information, allows visible decorative SVGs through semantic targets, and enables existing field painted marks/legend labels without changing protected data/content. Legacy financial Escape keyup fallback and re-arm prevent swallowed/reopened details. verify_breakdown_tooltips.py --shots passed84slides/128actualhovers/32keyboardchecks; pointer-path regression+canonical exact-hash smoke pass. docs/PRESENT_BREAKDOWN_TOOLTIPS.md, breakdown-tooltips.json and present-breakdown-tooltip-coverage.png. Onlypcxscriptchanged; compact styling/motion/data/roles/PROD/ZIP unchanged. No universal device/role/FPS certificate.

## Earlier pointer and relevance repair (still retained behavior; coverage now extended)

User again reported sticky/wrongly placed/unrelated tooltips. Reproduced focused CP card staying open after mouse exit and FY32 EOL tooltip using purchase-year caption, then repaired pht3 behavior rather than styling. Currentb8e5d7149d28720be9ebd670ecefd37a uses explicit input ownership,120msoutside dismissal independent of old focus, actual mark/card anchoring and cursor clearance, proper panel/source/unit comparisons, normalized abbreviated counts, pending-title restoration, relevant CLV net cost drivers and Service NOW-column summaries. Unresolved mixed panels do not invent a comparison. Actual pointer/focus/adjacent-card/handoff/EOL/scalar/touch-title/fullscreen/390/Escape tests and canonical smoke passed. Source onlypcx; motion/data/role/PROD remain unchanged. Docs/PRESENT_TOOLTIP_POINTER_REPAIR.md and tooltip-pointer-paths.json take precedence over earlier functional assurances. Preview present-tooltip-pointer-repair.png. No universal browser/device/FPS certificate or promotion.

## Earlier compact native data hovercards (superseded interaction; review history)

The user rejected big-font text dumps and unstable hover. CurrentDEV885e7354a75e70d7e64b58fe7bdebce7 replaces them with310px cards,13px title/18px inline value, short note,3native support rows and one compatible native mini visual/scale. No generic heading text cards. Stable chart/row anchors,140ms first hover, instant transfer/focus, explicit suspension after navigation until movement/focus; portal/ARIA/keyboard/fullscreen retained. Primary evidence and same-window Pricing cuts supply visuals; current Service cells supply exact other NOW facts, no mixed units/periods/guessed values. Onlypcxscript/style changed; master/adapters/mesh hashes equal the before-compact snapshot. preview_compact_tooltips.py --shots findings[]errors[] and canonical current-hash smoke passed. See docs/PRESENT_COMPACT_TOOLTIPS.md, compact-tooltips.json and present-compact-data-tooltips.png. Older tooltip sizes and reports below are superseded/historical; no promotion or device certification.

## Latest actual data-mark motion (DEV only, review pending)

The user explicitly rejected container-only reveals. Current DEV35f3dce6f5307648c550e0b900b02654 adds real baseline growth for SVG bars/HTML fills, dot settles, line draws and grouped-field reveals via the SAME master owner; labels/data/axes remain native, no hidden-source marks or perpetual loops. Per-plot28ms stagger capped140ms, maximum120mark targets; open/nav timings coordinate with container visibility; finish restores styling/removes paint planes. Rapid/reducedinstant. All10metric progressing-mark probes and84slides/84Replays plus canonical exact-hash smoke passed. See docs/PRESENT_DATA_MARK_MOTION.md, qa-evidence/mark-motion.json, actual normal-navigation video out/media/present-data-mark-build-full.webm (~5.9s), and present-data-mark-controlled-synced.png. This supersedes the earlier deliberate no-per-mark policy below, without reintroducing its unbounded/hidden animations. PROD/release/ZIP unchanged; no promotion or device/FPS certification.

## Earlier rich details and container motion (DEVa687b789; mark policy superseded)

pcx-script/style now include pht3: one ephemeral native-context tooltip for header figures/charts, KPI cards, breakdown marks/rows, summary/period and editorial components. Hover220ms/140ms reveal, adjacent/focusinstant, hoverable/selectable, Esc closes detail before native back, long-press450ms, viewport-edge/fullscreen placement; no private hidden-data scraping or backend. No native value changes. verify_motion_tooltips.py covers all84slide instances+84Replays across six native modes; hash-labelled traversal baseline469b18c0 passed. Currenta687b789UI-only interactions and canonical smoke passed; reuse explicitly preserves the earlier traversal hash, not a fabricated rerun. See qa-evidence/motion-tooltips.json, docs/PRESENT_TOOLTIPS_MOTION.md and present-detail-tooltips-2x.png. Independent motion handback and one-sheet tooltip visual review completed: master8eb4aff7 removes per-bar/hidden Replay jobs, reveals bounded exhibit containers, clears rapid/open/moving states and preserves Clean timing. Tooltip review was readable/no clipping; its suspected Service ‘Median close’ was verified as native Median age, then made explicit as open-case age. Provenance text increased to12px. No second image/device certification. PROD/ZIP unchanged; no merge or device/FPS certification.

## Latest required three-zone exhibits (DEV only, review pending)

The user corrected the removal of primary header visuals. Required format: big primary number + genuine primary visual +1–2 supports; complete relevant native KPI row (4–6); bottom1–2 DIFFERENT relevant charts/table/breakdown. Current DEVb775b035c43a691833431214dc265763 implements the ten editable full-account metric exhibits, full secondary native page KPIs, and restored brief/aggregate leads. Fleet family/model mix, lifecycle purchase/EOL cohorts, capacity product/data-reduction evidence and Service category/quarter history replace repeated bottom charts. Service uses bounded R5 KPI definitions on CURRENT unshaped fictional registers, not the newer whole Service renderer/data. CP hero is native raw-weighted, not the earlier usable-weighted primary. Sparse aggregate and protected Reliability/navigational-family exceptions remain explicit. QA: preview_three_zone.py --shots and qa-evidence/three-zone.json findings[] errors[]; canonical verify passed the exact hash. Docs/PRESENT_THREE_ZONE_LAYOUT.md takes precedence over the earlier no-primary-chart correction below. No promotion/ZIP regeneration/real merge. Contact sheets: present-three-zone-install-2x.png, present-three-zone-finance-deals-2x.png.

## Earlier metric hierarchy (superseded; DEV393f770c)

User reiterated primary metric → distinct KPIs → breakup/important information; no repeated header/bottom facts. The locked Round 5 page is read-only metric evidence, not a host/data replacement. Fleet/Lifecycle/Capacity/Service/CLV keep their single native evidence view below, without a duplicate compact chart or duplicated supports above. Generic repeated Install base health tiles are replaced by pertinent native metrics; lifecycle uses exact native support ARR/hardware-first/Evergreen facts. Summaries no longer repeat figures; Bookings' last-quarter support and Pricing's primary-discount duplication are removed. Brief/aggregate content follows the same semantic ownership rule. Source: dk2-adapters/master/style + dk2a/dk2b; QA preview_metric_hierarchy.py and qa-evidence/metric-hierarchy.json. See docs/PRESENT_METRIC_HIERARCHY.md. PROD/release/ZIP unchanged. Earlier reports below are historical evidence, not tests of this latest source.

## Earlier CLV layout (DEV 45e02c16, not promoted; hierarchy now superseded)

Lifetime value (`ltv`) is now a dch master metric slide (adapter `A.ltv` + local bridge primitive `clvxFall` in `dk2-adapters.js`, `.clvx-*` in `dk2-style.css`; no tab render, master/template/native untouched). Native modelled facts only: $550.5M net figure, Net/costs whole as the primary chart, Revenue $1.22B support, three native facts as tiles, one revenue-less-modelled-costs bridge below. Brief Finance area (dk2b) and aggregates (dk2a) unchanged. QA: qa-evidence/clv-layout.json; doc docs/PRESENT_CLV_LAYOUT.md. DEV 45e02c16ea01d84de7a649299cd2a45d; PROD e86c76db unchanged.

## Latest Self/Sales leadership fix (DEV only)

Signed-in Self's default presentation profile is Sales leadership; native identity/job context is preserved. Native Executive brief seeding omitted optional Health, so switching to Full did not restore it. New internal account reviews now include Health by default at either depth, but explicit manual/saved exclusions remain. Customer-room health stays out; aggregates keep native portfolio openings. Explicit later role choices persist using a safe browser key; other teammates are not assigned Self's profile. QA passed native default, all six scope/depth paths, saved/manual/customer cases and storage-blocked fallback. Self fixture counts19/8 account,20/9 portfolio,19/9 territory; previous SDM demo unchanged when chosen. See docs/PRESENT_SELF_PROFILE.md and qa-evidence/self-profile-health.json. No real-company role/auth change or promotion.

## Current DEV chart-layout review (not promoted)

Metric lead bands shrink520→432; critical number100px, compact600×140 primarychart and1–2supports. KPIrow372–492, tallerbreakdown512–910(398px,+92). Bookings8-quarter chart reduced, quarterlabels16px/FY14px; nativevalues/periods preserved. Othermetrics use compact nativeprimaryevidence andrelatedbottombreakdown. Brieflead primary+nextreadablemetric below; aggregatesnativewhole+members whereavailable.
Exceptions: Reliabilityframe-only; story/cover/overview/health/divider/close keepfamilylayout. Aggregatewin/loss/pricing/service lackleadchart, p-book/p-look/aggregatebriefkeep520; thinareaswithonereadablechartmakenofakebreakdown. PipelineKPIduplicationsremain.
Evidence qa-evidence/chart-layout.json: widerchecks target5185cdd9; current7c5eb8ee addsfocusedBookingslabel/geometry/facts/mesh/targetsrecheck. No fullrole/account/CVD/realdevice/video suite. See docs/PRESENT_CHART_LAYOUT.md; shots out/shots/present-chart-layout-metrics-2x.png, -areas-2x.png and -bookings-compare-2x.png. PROD unchanged.

## Current DEV Deals decision review (not promoted)

User found the factual version too dense and requested summary/primary only in the header, breakup/analysis below. Current three slides: one factual summary/critical figure and primary chart, no supports/driver panels; at most two bottom views. Pipeline close-quarter primary, top3slipping deals +stage losses below. Pricing234-booking discount-band primary on the last4quarter basis, deal-size/business-type comparisons below; lifetime tiles explicitly marked a different window. Win/loss decided-bid quarter primary reconciles5won/4lost, product-model breakdown +four recorded losses below. No recommendations/AI strip; footer View drill-down remains. Default locks preserved; Pricing viewed via native profile/Demo controls/Sales leadership. Thin/partial/aggregate adapters stay unchanged/fallback. Current QA qa-evidence/deals-decisions.json passes native facts/geometry/collab/rapid/reduced/drills/save16; fullrole/account/aggregate/renewals-only checks skipped. Other slides unchanged against7c5eb8ee. Shots out/shots/present-deals-simple-2x.png and -simple-compare-2x.png; docPRESENT_DEALS_DECISIONS.md. PROD unchanged.

## Current approved behavior

- **Account snapshot:** Dossier is fixed. Native health55/100 and source captions, account identity/firmographics/customer-since context;
  Explore reveals Finance/Deals/Install base/Service, then native metric details inline. No mathematical health-contribution claim.
- **Access:** Available/Locked metric lists only, no duplicate area-number grid or on-request/simulator legend.
  Native CLV plus explicit demo-only Pricing/Reliability restrictions give District manager8of11 open; not company policy.
  Requests require metric/reason, record in this browser, never deliver or unlock. Source labels and role/customer filtering remain.
- **Setup:** one window, original open horizontal Scope→Depth→Metrics rail,32px question/guidance-right composition,
  surface-only near-white/pale-cyan wash. Focus lens/Focus depth/Chapter folios and native validation retained.
- **Save/reuse:** welcome directly Open/Edit saved records, All saved for others, New secondary; first-time Create.
  Visible Save in Metrics and native stage/fullscreen. First save names; changed saves update same ID; storage readback controls Saved.
  Failure says Not stored; clean Save offers native rename/copy. No autosave/backend. Current profile never changes on saved load.
- **Finalization:** What moved (`since`) removed from all decks/settings/presets/old saved records; native Overview/health/portfolio opening retained.
  Balanced A is the only palette: blue/seafoam/apricot/lilac/rose; stale B/C reverts. No floating top review toolbar.
  Product header and native bottom Save/Alerts/Comments/navigation tools remain; helper APIs remain for tests.
- **Stage:** rounded Subtle-depth frame, Everpure footer/drill, native charts, exact Cell Form geometry.
  Clean cell build occurs on each normal next/back (1100ms open/Replay,1060ms navigation); rapid/reduced motion instant.
- **Comments/alerts:** general notes/tagged parts/pins/resolve +native speaker notes and fullscreen drawer, browser-local single-user records;
  mock thresholds/alerts list/bells, no real notifications or shared service.

## Fixture counts and evidence

Default District-manager demo profile: account16full/8brief; portfolio17/9; EMEA-France16/9 (75instances).
Other profiles/selections/data can change counts. Native historical19/9,19/9,18/9 and pre-finalization demo17/9 counts stay in dated reports.

Current: `qa-evidence/finalization.json`, `workflow-latest.json`, `workflow-prod.json`, `package-check.json` target their actual hashes.
Finalization covers six native paths, old saved What moved records, fixed palette, no review toolbar, bottom tools, widths1440/390,
and save/edit/reopen. It is not a new75/83-instance full traversal, full account/role/performance suite, or real-device certification.
Earlier detailed phase evidence remains available: 83rest/Replays,77normal changes, roles/geometry/native figures and member drills.
Save/hero/access/header reports retain earlier code/count targets; do not relabel them as fresh finalization tests.

## Sources / developer start

- `presentation-src/page.template`: immutable old host shell, NOT a replacement production app.
- `presentation-src/layers/`:37effective source slots; edit only the requested layer, then build DEV.
- `presentation-src/assets/c360-registers.xlsx`: fictional source embedded on build.
- `presentation-src/legacy-present/`:12native additions +2modifications, with R5-93 ancestors and patch.
- `presentation-src/reference-native/`:22read-only native API/style references; do not overwrite a newer host with them.
- `releases/<UTCstamp>-<label>/`:immutable approved HTML/source/docs/QA and release.json approval/file hashes.
- `WORKLOG.md`:dated changes/results/user decisions. `pg.py status` covers legacy changes, not all modern source layers.

No reset to old R5-93 hashes or old B-18 startup assignment. Root CLAUDE/AGENTS current workflow takes precedence over historical sections.

## Docs

`docs/PRESENT_WORKFLOW.md`, `PRESENT_PRODUCT.md`, `PRESENT_ARCHITECTURE.md`, `PRESENT_BRAND.md`, `PRESENT_QA.md`,
`PRESENT_KNOWN_ISSUES.md`, `PRESENT_MERGE_HANDOFF.md` describe the core contract and boundaries.
Feature/history: `PRESENT_SNAPSHOT_OPTIONS.md`, `PRESENT_ACCESS_REQUESTS.md`, `PRESENT_CONFIG_HEADER.md`,
`PRESENT_SAVE_RESUME.md`, `PRESENT_FINALIZATION.md`.

Outstanding limits: native chart palette/CVD, phone-stage scaling,3+members, latest full role/real-device/fullscreen regression,
aggregate save round-trips, fully pending locked area, native full aggregate cover title, real auth/RBAC/comments/alert services.

## Future real merge

PROD is the UX reference, not permission to merge now. Obtain explicit target/scope authorization.
Inspect the target's current versions; preserve newer Reliability/other tabs. Do not copy the whole HTML/source tree or replace
protected r3/ay5/fin3/tab code. Integrate compatible Present deltas/layers, omit mock data/launcher, port wrappers if the host uses
React/TypeScript, and enforce actual identity/data/RBAC/storage/delivery contracts server-side.
Run native targeted regressions and compare before release. No secrets, auth/browser runtime, real-data import or TLS/proxy bypass.
