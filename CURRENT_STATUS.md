# Current status · 2026-12-11

## Purpose and safe continuation

Present is a premium executive presentation mode over a fictional customer-360 prototype. This transfer contains the latest working candidate, not only the older approved checkpoint. The user will give new slide work in a new thread on a personal system. No real app was merged/deployed; no new visual/role/device universal sign-off is inferred from this packaging request.

- **DEV 144b1cf3b415c0332cd8a3fc25691eca (2026-12-14):** adds the **PDF briefing** (PDF button next to Present in the page header and on the studio home; account, several accounts or a territory; One page, Brief or Full; A4 or US Letter; `docs/PRESENT_PDF_BRIEFING.md`). Mockup mode, pending review. Everything below is unchanged in it; the previous DEV 422a1124 rebuilds from `context/before-pdf-20261214/`.
- **DEV422a1124ca00412cbb55d5c8d14be95e:** the build before the PDF briefing, since 2026-12-13 the several-accounts and territory decks on the uniform format for any selection (2 to 8 accounts tested; a theatre, several regions or one region; `docs/PRESENT_PORTFOLIO_DECKS.md`) and the rebuilt studio home with one-press Present now (`docs/PRESENT_STUDIO_HOME.md`), all recent slide/content/motion/tooltip work, the uniform header on all 13 full-account slides (one figure, 8 quarters, two supports, 4–5 figures in one strip, 2–3 bottom parts; `docs/PRESENT_EX3_PILOTS.md`) and, since 2026-12-13, the **Daylight** look the user chose from three directions (raised chart tray, gradient marks, one orange marked figure, Archivo numerals, the mesh and its build kept, the big figure counting up): `docs/PRESENT_DAYLIGHT.md`. Built in mockup mode and pending review. The uniform header without Daylight (DEV `a1b91b68f7a23b53a3b150357d0da81b`) can be rebuilt from `context/before-daylight-20261213/`. The previous DEV `70c2ac6f88746c30b32dc897b08dd156` can be rebuilt from `context/before-ex3-pilots-20261211/`. Tooltip cards on every chart since 2026-12-13 (`docs/PRESENT_TOOLTIP_CARDS.md`); Tooltips still open Off. Account snapshot on the home rebuilt 2026-12-13 (`docs/PRESENT_ACCOUNT_SNAPSHOT.md`). One slide per area rebuilt on the uniform format 2026-12-13 (`docs/PRESENT_AREA_SLIDES.md`). Explore business snapshot on the home rebuilt as tabs and a stage 2026-12-13 (`docs/PRESENT_BUSINESS_SNAPSHOT.md`).
- **PRODe86c76dbd18626dc997df6c3f347838e:** frozen approved2026-12-09 reference; release snapshot included. It does NOT contain the later chart/Deals/CLV/mark/tooltip/default-profile refinements.
- Current Self defaults to Sales leadership, internal single-account reviews include Account health at both depths. Counts19/8 account,19/8 several accounts,18/8 default territory (EMEA · France; a full theatre such as APJ is19): aggregate decks open with Overview and Account health in place of the two older portfolio slides. District-manager demo restrictions remain separately selectable.

## Current UX

### Welcome/setup/reuse

Dossier account snapshot: identity+native health55/100, then Explore opens Finance/Deals/Install base/Service, then native metric detail. This is navigation, not mathematical contribution to the health score. Role panel/Focus lens/Focus depth/Chapter folios remain. Setup uses one shared window and original open horizontal Scope→Depth→Metrics rail, original typography, surface-only wash.

Available/Locked metric lists only, no repeated domain-number cards. District-manager example: CLV and demo-only Pricing/Reliability locks;8/11open, not company RBAC. Request metric+required reason records locally, never delivers/unlocks. No approval simulator.

Your presentations opens/edits saved records without forcing a new configuration each visit. Save prominent in Metrics and stage/fullscreen; first save names, changes update same id, clean Save permits rename/copy. Storage readback determines Saved; failure is Not stored. No autosave/shared backend. Current profile never changes to reopen a saved review.

### Slides

Light rounded1760×990 box on1920×1080 canvas, subtle depth, account/chapter context, native source/as-of/page, Everpure/Powered by D&A footer and drill. Balanced A only: Overview whisper-blue, Finance seafoam, Deals apricot, Install base lilac, Service rose. No in-slide progress rail, What moved(`since`) or floating top review toolbar.

Required metric format: **big primary number+actual primary visual+1–2support figures → relevant native KPI cards4–6 →1–2further relevant visuals/tables/breakdowns**. Do not repeat the same header/bottom view. Native headline KPIs can live once in the hero; other page KPIs are in the row. Sparse aggregate/navigational/protected Reliability exceptions are explicit, not filler.

- Bookings: record/recent-quarter evidence, all five native page KPIs, native product-line/period comparison.
- Renewals: renewal-event due-by-quarter versus separately labelled system-support KPIs; status money/outcome counts are different periods/bases.
- CLV: $550.5M MODELLED net, revenue composition and supports, native/model KPI details, cost bridge; not booked revenue. Foundation/Forever different base excluded.
- Pipeline/Pricing/Win-loss: compact native primary, full secondary page metrics, selected recorded analysis below; no advice/AI actions. Pricing lifetime KPI41.9% differs from four-quarter41.6%, prominently labelled.
- Fleet: status+full page secondary metrics, product family/model mix. Lifecycle: future due12 quarters, ARR/hardware-first, purchase/EOL cohorts. Capacity: exact RAW-weighted page primary, reporting fill bands/supports, product-capacity/data-reduction evidence—not older usable-weighted primary relabelled.
- Service: bounded R5 native Cases KPI formulas on CURRENT unshaped registers, open cases530 primary/severity-origin, five secondary metrics, category/history evidence. No raw private case text or invented CSAT.

### Actual motion and detail

Correct Cell Form lattice/Clean choreography runs every normal incoming slide; no whole-pattern rotation/drift. Actual data marks build: baseline-growing SVG bars, HTML fill planes behind readable labels, settling dots, drawing comparison lines, grouped dense fields. Single owner;120target cap,28msper-plot stagger capped140ms; clean cancel/rapid/reducedinstant.

A real regression was found/fixed: aria-hidden decorative fills were being skipped. Exact controlled samples prove CP bar135→266→270CSSpx and Pricing line offset41.2→5.6→0px plus dot appearance. Earlier screenshot timing/overlapping-outgoing evidence was a capture-harness mixed-clock error; synchronized BOTH-layer samples and real450ms CP/PR checks show no outgoing content. Invalid old proof remains labelled history.

**Superseded 2026-12-13 by the tooltip cards (`docs/PRESENT_TOOLTIP_CARDS.md`): 336 px, one visual per card, on every chart of the three decks; the behaviour below (switch Off by default, focus, dismissal) still holds.** Earlier: compact310px data tooltips:13px label/18px inline value, one short note/three facts, native mini visuals only for exact compatible scope/source/unit/period. Actual legacy Bookings breakup marks/registers and field/SVG targets wired. Pointer/focus/touch ownership prevents old-focus retention, actual hover placement/cursor clearance,120msoutside dismissal, proper EOL caption, abbreviated units and pending native title restoration. **Bottom Tooltips switch OFF by default**, available fullscreen, closes active detail; On persists navigation, reopenOff. Native data popups suppressed while Off; no stored preference.

## Evidence discipline / remaining limits

- Latest toggle+canonical workflow QA matches DEV70c. Earlier84slide/84Replay mark checks match35f3, breakdown128actualhover/32keyboard checks matchb636, pointer repair matchesb8e; each report keeps its own hash. Do not relabel historical tests as latest full recertification.
- Native chart colour/CVD, true phone readability (stage scales),3+member layouts, exhaustive role/70-account/device/FPS/PDF and aggregate save round-trips are not fully certified.
- Comments/alerts/access requests/profile/saved decks are browser-local/frontend demos. No secure auth/RBAC, actual evaluation/notification/admin delivery/shared concurrency.
- Some aggregate models lack enough distinct native KPI facts; protected Reliability may retain a third brief support. No fake data.
- Older embedded host lacks newer Fleet city/version/history engine and latest Service shaping. Exact Round5 reference is included read-only; do not copy its entire app over current template.

## Next

Verify the transfer and rebuild current DEV; open it offline or with serve_handoff. Enable Tooltips only if testing detail. Then wait for the user's next slide brief. Do not automatically redesign, promote, reset to PROD or merge a real project.
