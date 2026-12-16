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
