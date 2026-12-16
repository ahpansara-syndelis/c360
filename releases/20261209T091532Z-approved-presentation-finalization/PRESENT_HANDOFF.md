# Present · approved checkpoint handoff

Updated **2026-12-09**. Start with README, `presentation-state.json`, `presentation-src/manifest.json` and the relevant docs.
Workspace: `redesign-real-data/parallel/present-gpt/`. No real-project merge or deployment has occurred.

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
