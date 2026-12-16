# Present merge handoff

Updated 2026-12-07. For the later human/AI integrating the LOCAL APPROVED/REFERENCE CHECKPOINT.
This document is not permission to merge. **Obtain explicit future user authorization; do not combine now.**
Paths below are relative to `present-gpt/` unless a different workspace is explicitly named.

## Start here

1. Read root `README.md`, current workspace instructions, `presentation-state.json`, and `presentation-src/manifest.json`.
2. Read `PRESENT_PRODUCT.md`, `PRESENT_ARCHITECTURE.md`, `PRESENT_QA.md`, and `PRESENT_KNOWN_ISSUES.md` in this directory.
3. Read root `PRESENT_HANDOFF.md` and the relevant dated WORKLOG entries for historical evidence/approval context.
4. Check the immutable release's `release.json`, source snapshot, approval record, and `qa-evidence/workflow-latest.json`.
5. Use `out/present-prod.html` as the reviewed UX reference; `out/present-dev.html` is a working preview only.
6. Verify output/source hashes from the actual manifests; do not infer the latest approval from filenames or mtimes.

The parent owns `build_present.py`, `promote_present.py`, `package_present.py`, manifests, and root instructions.
Chosen release location: `releases/<UTCstamp>-<slug>/`, including `present-prod.html`, source snapshot, `release.json`, docs, and QA evidence.
Chosen portable package: **`out/present-prod-handoff.zip`**, populated from a whitelist.
Use README and `PRESENT_WORKFLOW.md` for the implemented CLI; use actual state/release manifests for schema values.
Do not invent approval fields or use historical candidate builders to overwrite the canonical PROD page.

## What “production” means here

PROD is a local frozen approved/reference checkpoint, **not** the deployed production application or secure production build.
Both canonical pages initialize from health-welcome `08dcd0b184181ae4b598042174ba8feb`.
Canonical packaging embeds the same native fictional workbook; resulting HTML hashes differ from the seed.
Blocked-network file://, workbook SHA-256 parity and six-mode smoke passed; require current hash-bound evidence, not an incorrect claim of HTML byte identity.
Initialization was authorized by the workflow request; it is not blanket approval of palette A/B/C or every pending option.
Future DEV builds must leave PROD/releases unchanged. Later promotion needs the user's explicit approval record.
Separate approval is required to integrate into the real workspace or production host.

## Integration boundaries

The real `redesign-real-data/source-round5/`, real mockups/docs/tools, `redesign/`, and original prototype are not write targets now.
The real application's Reliability and other workstreams can be newer than this parallel snapshot.
Do not run `pg.py combine`, overwrite a production HTML, copy an entire source tree, commit, push, or deploy without authorization.
Never replace current `r3_*`, `ay5_*`, `fin3.*`, Reliability, tab implementations, or private frontend/backend files.
Never read/copy `.env*`, credentials, private browser-runtime material, or `sentinel/backend/.rehearsal/`.
Never disable TLS verification, unset HTTPS_PROXY, bypass a policy denial, or import real customer data for a mock port.
The portable ZIP must not distribute unrelated historical files, private runtime state, or a downloaded directory wholesale.

## Inspect the target host before planning a merge

- Identify the target repository/framework, current commit or version, build pipeline, data sources, and deployment ownership.
- Find the latest native Present and Reliability changes; compare the target's model/DOM/API signatures with this snapshot.
- Determine whether the host is this concatenated prototype or a production React/TypeScript application.
- Locate the production equivalents of account scope, identity, authorization, native models, tab routing, and room filtering.
- Check whether concurrent streams changed native r5 functions that Present wrappers capture.
- Record conflicts and unsupported assumptions before proposing any edits; preserve the target's latest functionality.

The local `c360app` body was reported identical between saved `present-gpt.html` and latest welcome.
That is evidence about the local lineage only, not proof that the current real host has the same APIs.
A source master is not a substitute for new `r3_*` tab code; do not import stale tab code to make it compile.

## Two separate source inputs

### A. Legacy Present delta against frozen R5-93

Use `presentation-src/legacy-present/source-round5/` and modified-file ancestors under `legacy-present/base/`.
Original common base is `base/source-round5/` with `base/MD5SUMS`; keep it frozen.
The 14 differences are 12 additions and 2 modifications:
- Additions: `r5_pm_{morph,access,scope,depth,metrics,slides}.{css,js}`.
- Modifications: `r5_pm_ui.js` and `build.py`.

Compare only this Present delta against its common ancestors and the current host version.
Integrate local hooks into the correct current **r5 native functions**, preserving newer host behavior.
Translate build-list additions to the target build system rather than replacing `build.py` wholesale.
Reassess old morph hooks at their endpoints; newer editorial/master rendering supersedes some visual paths.
A previous “no files touched on both sides” status is dated history, not a current conflict guarantee.

### B. Effective runtime layers

Use `presentation-src/layers/` and its manifest's ordered source slots, not raw earlier standalone `out/*.js` files.
The portable package includes `reference-native/` to inspect old API contracts; do not copy those files over the target host.
Native setup/editorial source changes and newer runtime master/collab/motion/setup/welcome layers are distinct inputs.
The effective extraction must include the page-only patches to master eligibility/as-of/header/drill/idle work,
comment/numeric target hooks and combined skip selectors, plus every-slide mesh delegation/no-nudge hooks.
Reference patch definitions: `build_present_full.py`, `build_present_agg.py`, `build_present_all.py`, `build_present_brand_motion.py`.

Preserve the effective order: native r5 code → approved Bookings body chain → collaboration → master adapters/story/master
→ aggregate → brief → mesh/domain → connected setup/operator → refinement → welcome/health.
Keep assets before their consumers and preserve manifest CSS slots; wrapper installation order is functional behavior.
Do not delete the 11-layer Bookings chain until a compatible adapter port has replaced its adopted body with parity proof.
Reliability remains frame-only; retain its latest native model, claims, notes, values, and chart content.

## Adapt, do not blindly copy

Check compatibility for `PRS`, `prsSlideNode`, `prsShow`, `prsStart`, `prsFit`, `prsFlowRender`, `prsWcAccess`, and `prsNewPres`.
Check `prsModel`/native domain helpers, `prsTabAccess`, `prsDeck`, `prsPlays`, `prsLayerClose`, and `hmOpenView` contracts.
The master relies on native DOM metadata/facts; adapter fallback must not leave partially moved nodes.
Its KPI strips call off-screen `RENDERERS` while temporarily changing state/view/theme/motion globals.
In production, prefer authorized structured KPI/evidence contracts over rendering an entire protected tab in a sandbox.
Translate PRS state, wrappers, DOM movement, caches, and animation jobs into the target framework's lifecycle and cleanup model.
Setup/operator preview code, hardcoded fixture shortcuts, modal-inert exemptions, and debug-ready hooks may need removal/replacement.
Retain the approved welcome/setup/deck behavior, not necessarily the prototype's global implementation structure.
Do not present a static frontend permission check as production security.

## Separate production data and services

- **Mock workbook/bootstrap**: omit `present-data-bootstrap` and `presentation-src/assets/c360-registers.xlsx` in a real merge.
  The narrowly scoped local GET fetch shim and default quick/P-002 standalone launcher are for the self-contained fictional reference, not production data loading/navigation.
  Avoid reading the entire embedded workbook/base64 into an AI context; use the source layers, manifests, native API references and targeted excerpts.
- **Data contracts**: use authorized host APIs; retain account/member scope, units, source period/as-of, missing versus zero, fiscal February start.
- **Identity/RBAC**: use real identity and server-side authorization/room filtering; approve composite-health access explicitly.
- **Access requests**: replace Request/Requested/Simulate approval with audited production approval workflows.
- **Comments/tags**: define durable user/deck/slide/part identity, permissions, concurrency, resolution history, and synchronization.
- **Saved presentations**: use versioned records and access-aware replay instead of browser-local state as the source of truth.
- **Alerts**: define metric identity/units, thresholds/change bases, evaluations, schedules, delivery, retries, audit, and user preferences.
- **Privacy**: never import real data/secrets into the portable mock reference to demonstrate those integrations.

Current browser stores are `sentinel.present.v1`, `sentinel.alerts.v1`, and `sentinel.present.comments.v1:<where>:<deck>:<slide>`.
No shared comments backend, real notification delivery, or secure pipeline/data service is supplied by this handoff.

## Acceptance before a future merge/release

1. Obtain explicit authorization for the target workspace and proposed integration scope.
2. Archive/branch according to the target's rules; retain frozen bases and the immutable local reference.
3. Apply only compatible Present changes, with a reviewable diff and no protected-tab replacement.
4. Run targeted native RBAC/data/Reliability regressions and the checklist in `PRESENT_QA.md`.
5. Compare six fixture deck counts/figures, source periods, sparse states, member drill, comments/alerts, setup retention, and health 55.
6. Check normal/reduced/rapid motion, first-frame values, cache refresh, full screen/Presenter, focus/Back, and lifecycle cleanup.
7. Revisit palette choice/CVD, phone stage readability, 3+ members, multi-window records, and fully pending locked plates.
8. Report exact target/source hashes, checks run/skipped, unresolved issues, and approval decisions before releasing.

Do not claim merge completion, live deployment, secure production readiness, or resolution of pending decisions from the HTML alone.
