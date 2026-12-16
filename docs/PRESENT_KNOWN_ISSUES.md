# Present known issues

Updated 2026-12-07. Applies to the verified welcome lineage and its canonical local-reference packaging.
See `PRESENT_QA.md` for exact evidence/fixtures. No full suite or browser rerun occurred during this docs pass.
Paths below are relative to `present-gpt/`.

## How to read status

Labels describe observed impact or approval scope, not guessed incident severity.
- **Production-merge blocker**: the local mechanism must be replaced or validated before real-app integration.
- **Decision pending**: user selection/review is outstanding; copying the reference does not settle it.
- **Known limitation**: behavior is documented and retained; acceptance depends on the target use.
- **Untested**: no supporting test evidence; not a demonstrated defect.
- **Historical / fixed**: an older candidate had the issue; do not misreport it as current.

Local PROD means an approved/reference checkpoint only. It does not convert these limits into production acceptance.
DEV builds must not update PROD; a later checkpoint promotion needs an explicit approval record.
Canonical data embedding and offline/six-mode workflow smoke passed; evidence is hash-bound in `qa-evidence/workflow-latest.json`. This does not clear the production-contract blockers below.

## Decisions and visual/accessibility limits

### Domain palette — Balanced finalized

The user explicitly finalized A · Balanced on2026-12-09. B/C controls are removed and stale settings revert to A.
Overview blue, Finance seafoam, Deals apricot, Install base lilac and Service rose are header-only identity colours.
Chart/status colours remain native; this does not resolve the inherited CVD/accessibility limits below.
Evidence: qa-evidence/finalization.json and current workflow/release records; prior palette comparison is historical.

### Inherited chart palettes — Known limitation / production accessibility gate

Earlier native palette validation reported failures; later header tests did not recertify chart encoding.
Examples from `out/editorial-full-palette.json` / WORKLOG Phase 1 preflight:
Reliability teal/slate normal separation 7.6 and deutan 1.9 fail; Lifecycle tritan floor 5.2; Capacity CVD floor 8.0.
Other inherited fills have lightness/chroma/normal-separation failures or low-fill contrast warnings.
Direct labels, counts, gaps, icons, registers, and hover/focus mitigate ambiguity but are not certification.
Do not claim WCAG/CVD accessibility for the whole deck from text/header contrast checks.

### Phone stage scaling — Known limitation

The native 1920×1080 stage scales down; it is not true Stage Reflow or a phone-readable document layout.
No-horizontal-overflow at 390 px does not prove readable text, touch targets, or chart inspection.
Scope/Depth/Metrics setup and welcome do reflow; do not generalize that success to the slides.
Real-device/Safari/phone-stage acceptance remains untested.

### Sparse and no-record slides — Known limitation

Sparse native evidence stays sparse; no data is invented to fill chart zones.
Verified France territory Service is a no-record sentence, no chart/tiles/alert targets; this is not a render failure.
Brief technical-manager Deals can be a partial Pipeline figure without tiles/chart.
P-010 can choose a different Service lead/evidence when escalations are absent.

### Full aggregate cover title — Known naming issue

`prsDeckTitle()` currently returns “Portfolio brief” / “Territory brief” for aggregates regardless of Full depth.
The full portfolio cover therefore says “Portfolio brief”; layout layers did not silently correct native naming.
Reference: `source-round5/r5_pm_wz.js:88-96`, aggregate WORKLOG entry and report.

## Current future-merge note (2026-12-09)

The real stream now has12changes from the frozen base, including build.py; this parallel legacy stream also changed build.py.
This is a potential overlap, not a resolved/confirmed merge conflict. No combine ran here. Future authorized integration must inspect current build lists and preserve the newer real work; never overwrite the build script with the old copy.

## Production-contract blockers

### Frontend role gates and composite health — Production-merge blocker

PRS role/class proposals, audience rules, requests, and Simulate approval are frontend mock logic.
They are not authentication, authorization, or a security boundary; underlying HTML/model data exists locally.
The welcome health badge correctly reads native Overview **55/100**, not Fleet health **70/100**.
The native composite-health metric is not rebuilt from only each persona's permitted source domains.
Current health access/room checks preserve that native rule, not solve production RBAC for the composite.
The host must approve and enforce aggregate-score visibility server-side, including room/role changes.

### Comments, saved reviews, and alerts — Production-merge blocker

Comments are browser-local, single-user “You” records with memory fallback; no shared backend or synchronization.
Saved presentations and alerts also use localStorage; user/person labels are demo identities.
Alerts have UI conditions and mock schedules but no evaluator, delivery queue, email, push, or notification service.
Browser-local records can disappear with reload when blocked, cleared storage, another browser, or another origin.
These controls cannot be represented as real collaborative comments or delivered alerts.

### Host wrappers, off-screen renderers, and mock data — Production-merge blocker

Bookings still adopts 11 legacy body layers; master/setup/welcome code wraps global native functions.
KPI strips run protected host renderers in detached DOM, temporarily stubbing motion/theme and restoring globals.
This couples adapters to the prototype's state/model/DOM/function versions, not a stable production API.
The final inline master has page-only patches missing from earlier standalone master/collab files.
A future React/TypeScript host needs a deliberate port, compatible data contracts, lifecycle teardown, and regression QA.
Canonical HTMLs may embed the fictional workbook via `present-data-bootstrap`; omit that shim/data in real integration.
Do not replace current host `r3_*`, `ay5_*`, `fin3.*`, Reliability, tab code, or the whole production HTML.

## Untested or narrowly tested

- **3+ aggregate members — Untested**: only P-002+P-008 and A-0003+A-0034 scopes were verified.
  Larger lists have fallback/register code, not certified dense-scope geometry, labels, or drill routes.
- **Fully pending locked welcome plate — Untested**: request/pending controls ran, but no area with every metric pending was exercised.
  `out/present-welcome-verification.json` has an empty `pending_plates` result; do not call it a pass.
- **Latest full-screen/presenter ownership — Untested**: collab had a focused full-screen check earlier.
  The newest setup/welcome/health lineage did not rerun full screen, Presenter, export, or multi-monitor workflows.
- **Multiple independent windows — Untested / no shared contract**: labels/counters read each window's PRS and cached local records.
  Comments have no cross-window invalidation/shared-write protocol; no reliable same-deck multi-window concurrency claim.
  Keys omit an explicit full/brief discriminator; validate intended record identity before introducing a shared service.
- **Performance — Known measurement limit**: older headless 4× profile had atomic idle work up to 229 ms and synchronous jumps up to 87.1 ms.
  Newer mesh samples are not universal frame-pacing/60 fps certification; Safari/real devices remain untested.
- **Reference packaging/offline execution — Verified local smoke**: embedded workbook bytes and blocked-network file:// behavior passed in
  `qa-evidence/workflow-latest.json`. That is not production-host integration, real-device or full-role certification.

## Target exclusions and historical fixes

- **Cover/close alert targets — Known intentional exclusion**: collaboration extras skip these slides, despite other numeric targets.
  Dates, years, periods, ticks, identifiers, header/footer labels are also skipped; no-record Service has no numeric target.
- **Fallback alert names / discoverability — Known limitation**: some extra targets have generic labels; hover Alert pill is mouse-only.
  A is the keyboard alert route. The historical key sheet does not list the collaboration C shortcut.
- **Normal-motion zero KPI tiles — Historical / fixed**: `present-deck.html` captured off-screen count-ups at zero.
  `present-motion` fixed quiet strip rendering; full/brief/motion checks verified normal and reduced values agree.
  Do not list accidental $0/0% tiles as a current welcome/master defect; genuine native zero remains valid.
- **Welcome Service “13” before screenshot — Historical observation, not current data bug**:
  a native count-up was captured mid-animation; settled native total and current snapshot are 14.
- **Health verifier Date serialization/archive-workbook timeout — Harness issues, fixed**, not application defects.
  The probe was made JSON-safe and routed the archived test page's workbook to the same dependency.

## Added 2026-12-11 · pilot exhibits (Bookings, Lifecycle, Capacity)

- **Pilot exhibits — Decision pending**: three slides rebuilt in DEV `5deaf73bf9a8384eaae693722f4d1469`; see `PRESENT_EX3_PILOTS.md` for the four basis changes
  the user should confirm (Capacity bands, data-reduction per line, end-of-life population, Bookings type colours). Other slides unchanged.
- **`verify_motion_tooltips.py` focus/fullscreen/touch findings — Known limitation, pre-existing**: nine findings (keyboard focus detail on
  bk/ltv/pipe/lc/cp/svc, fullscreen tooltip portal, touch long-press detail, narrow tooltip bounds) appear identically on the previous DEV
  `70c2ac6f`. The tooltip engine does not reopen a card on a node whose card was dismissed with Escape until focus lands on another data
  target; the test refocuses the same node. Decide whether the rule or the test is right before changing either.
- **First-visit build time on Lifecycle and Capacity — Known limitation**: about 0.5–0.7 s on a cold visit in headless Chromium, as before
  (pilots add about 60 ms; measured jumping from another slide). Not a device/FPS certification.

## Added 2026-12-13 · Daylight

- **Daylight look — Decision pending**: DEV `c24953c67b1e6b047ffe090d6d8b54ad`; see `PRESENT_DAYLIGHT.md` for what is new and what George should confirm.
- **Mockup-mode build — Known limitation**: the full suite, contrast, print, forced-colours and narrow-width passes were not repeated for the new paint; `verify_ex3_pilots.py` still expects the pilot headers.
- **Brief, several-accounts and territory decks — Superseded 2026-12-13** for the full several-accounts and territory decks (now on the uniform format, see below); brief decks keep their four older area slides.
- **Reliability breakup — Repainted 2026-12-13** (`REL:PAINT` in `dk2-style.css`; paint only, content untouched).
- **Earlier layout checks missed HTML text — Fixed**: the checker used in the uniform-header rounds compared SVG text only. `preview_daylight.py` measures HTML text too; it found, and this build fixes, a wrapped Reliability key on small fleets, a repeated headline figure on thin pipelines and repeated quarter cards on small Renewals.

## Added 2026-12-13 · Portfolio decks and studio home

- **Several-accounts and territory decks — Decision pending**: DEV `580c2029186572d5ca19505d05917f0f`; first cut of the direction, see `PRESENT_PORTFOLIO_DECKS.md` (grouping, colours, three-panel territory breakup, sequence change).
- **Aggregate figures add up member models — Decision recorded**: supersedes ADR 0013 for these slides at the user's request. Sums and value-weighted ratios; not reconciled against the native portfolio strings line by line.
- **Brief aggregate decks — Superseded 2026-12-13**: the four area slides are on the uniform format (`PRESENT_AREA_SLIDES.md`).
- **Slide counts changed — Known**: aggregate decks are one slide shorter (Where the book sits and What needs a look are not in new decks).
- **No Australia region in the fixture — Known**: ANZ stands in for the user's "India and Australia" example.
- **Studio home — Decision pending**: `PRESENT_STUDIO_HOME.md`. The fleet dot matrix is hidden on the home; the setup steps and stage chrome are recoloured only.
- **Mockup-mode build — Known limitation**: full suite, `verify_ex3_pilots.py`, `verify_motion_tooltips.py`, contrast, print and forced-colours passes not rerun.

## Added 2026-12-13 · Tooltip cards

- **Tooltip cards — Decision pending**: DEV `14ecd8bd51689fa8454e0be4b8c7ac61`; the user approved the card and the rollout, George has not seen it. See `PRESENT_TOOLTIP_CARDS.md`.
- **Tooltips Off by default — Decision recorded** (the user, 2026-12-13): the richer cards do not change the default.
- **Card size with the comments panel open — Known limitation**: the slide is drawn smaller, the card keeps its 336 px.
- **Text-only cards — Known**: KPI tiles, single booking dots, service table cells.
- **`preview_compact_tooltips.py`, `verify_motion_tooltips.py` — Superseded**: they assert the 310 px card; rewrite if the new card is approved.
- **Mockup-mode build — Known limitation**: full suite, contrast, print and forced-colours passes not rerun.

## Added 2026-12-13 · Account snapshot

- **Account snapshot on the home — Decision pending**: DEV `c1c106813b683fe72e4ffa6a95fc3e31`; approved by the user from a mockup, not yet seen by George. See `PRESENT_ACCOUNT_SNAPSHOT.md`.
- **Company growth figure — Known limitation**: shown as given; the data does not state its period.
- **Mockup-mode build — Known limitation**: full suite not rerun.

## Added 2026-12-13 · Area slides

- **One slide per area — Decision pending**: DEV `a590983da0b0c1a0835bdfb44afdddeb`; approved by the user from a mockup, not yet seen by George. See `PRESENT_AREA_SLIDES.md`.
- **Area-row alert presets — Known limitation**: `row:<metric>` presets have no row on the new area slide.
- **Fallback slide — Known limitation**: an area with no usable metric shows the earlier native area slide (P-008 Service, with its older overflow).
- **Mockup-mode build — Known limitation**: full suite and print not rerun.

## Added 2026-12-13 · Business snapshot

- **Explore business snapshot — Decision pending**: DEV `422a1124ca00412cbb55d5c8d14be95e`; option B chosen by the user, not yet seen by George. See `PRESENT_BUSINESS_SNAPSHOT.md`.
- **Arrow keys on the tabs — Known limitation**: the page takes them first; tabs are separate Tab stops.
- **Native Details level — Known**: hidden behind the new stage.
- **Mockup-mode build — Known limitation**: full suite not rerun.
