# Primary metric, distinct KPIs, complementary breakdown

Updated 2026-12-10. DEV-only correction, pending visual review. PROD/release/ZIP stay frozen. The latest built HTML hash is in presentation-state.json and qa-evidence/metric-hierarchy.json; older chart/Deals/CLV reports retain their tested hashes.

## User's rule

Every metric slide reads in this order:

1. Primary metric and its period/basis. A primary chart is optional: retain it only if it gives a different view from the breakdown.
2. Distinct native KPIs. Do not repeat the primary metric, support figures or breakdown groups as tiles.
3. Breakdown and important context. Each fact has one visible home. Changing the chart style does not make a duplicate a new insight.

This is a content correction, not a new visual theme or AI/recommendation mode. Equal numbers do not imply equal facts: identity, entity, period and basis determine duplication. Native tooltip/accessibility values may identify a chart mark even when its number is already the headline; duplicate headline numerals are not printed again as visible endpoint labels.

## Reference and data boundary

The user supplied the locked Round 5 page: ../../mocks/round5/sentinel-round5.html, R5-109, md5 fb927a494154ddeac1b7f1a982b0b1c1. It is read-only. The Present host and fictional workbook remain unchanged; newer Round 5 tab content/data must not be copied wholesale into this older embedded host. Preserve native model expressions and explicit modelled/period labels. No real data, protected tab sources or Reliability content are edited.

## Single-account metric ownership

| Slide | Primary / optional distinct primary chart | Distinct KPIs | Breakdown |
|---|---|---|---|
| Bookings | Bookings on record; eight fiscal quarters; eight-quarter total | Native Bookings KPI strip | Product-line / business-type evidence. Last-quarter support removed because chart already carries it. |
| Renewals | Next-12-month due value; due by quarter; largest coming up | Support coverage, renewal rate, on-time rate, already-lapsed value | Next-12-month status by value and last-12-month outcome by count. Due-within-90-days support removed because it duplicates the first quarter. |
| Lifetime value | Modelled net CLV, no duplicate net/cost band above | Native paid-back year, model renewal rate and win rate | Modelled revenue less costs bridge, one money scale. Revenue total appears here only; Net endpoint keeps native hover/ARIA but not another visible headline number. |
| Pipeline | Open pipeline and close-quarter primary | Native conversion and renewal-share KPIs | Slipping deal records and losses by stage |
| Pricing | Last-four-quarter discount and booking-band primary | Net price/TiB and average deal size on their native lifetime window | Deal-size and business-type comparisons. Account baseline lines remain but do not reprint primary discount. |
| Win/loss | Native win rate and decided-bid quarter primary | Growth-bid win rate, median close days, renewal win rate | Product-model comparison and recorded lost deals |
| Installed base | Installed-array count, no second status chart | Raw capacity, median age, not reporting | Support status, one mark per array |
| Lifecycle | Arrays ending support in next 12 months, no second runway | Exact native M.lc.a12 support ARR due in 12 months; hardware-first across non-lapsed records; Evergreen-tier share | Support expiry groups, one mark per array |
| Capacity | Usable capacity used, no second fill-band chart | Native modelled run-out, array load, usable capacity free, filling-up count | Fill thresholds, one mark per reporting array |
| Service | Open escalations, no second days-open plot | Native open case count, customer-raised share, median close time | Escalation record by days open and level |

Summaries describe the evidence without repeating its figures. Removed native summary/fact/evidence nodes or text remain available in hidden source nodes/datasets or existing native notes; this is not deletion from the model. The shared frame, palette, Cell Form motion, footer/drill, profile gates, saved settings and account-health defaults are retained.

## Source and verification

- dk2-adapters.js: explicit per-metric hierarchy policies; distinct native lifecycle/capacity tile selection; CLV visible endpoint and Pricing baseline-label corrections.
- dk2-master.js: applies the policy while composing the slide (not a regex that hides numbers after rendering); adopted Bookings support correction.
- dk2-style.css: spacious primary-only headline layout; no empty plot rendered on these slides.
- dk2a-script.js / dk2b-brief.js: equivalent ownership for aggregate and brief-area content (see final WORKLOG entry for exact implemented scope).
- preview_metric_hierarchy.py: P-002's ten editable full-account metric slides and representative metrics/chapters in the five other native scope/depth paths; exact hash-bound report, native-value invariance, semantic fact ownership, frame/mesh/drill and page-error checks. Normal/rapid/Replay check is scoped to Present.

## Completed Round 5 reference audit

The selected facts exist in the exact R5-109 reference and the embedded host; no newer tab engine or data import is required. Lifecycle and Capacity pure models are identical in both. Keep these population distinctions:

- Fleet's native KPI-strip Not reporting requires phoning_home plus a capacity reading. Do not silently substitute M.fleet.dark (installed-date records, phoning_home only).
- Lifecycle a12 is support ARR due within 12 months, not total fleet ARR. Hardware-first is all non-lapsed contract-bearing records, not already-EOL hardware or only the due12 subset. Evergreen tier share uses broader live-system rows.
- Capacity's primary uses the Present model's usable-weighted fill, not the full tab's raw-weighted ruler. Run-out counts modelled projections; array load is the controller-busyness-over-90% share. Those populations differ from reporting-only usable/free capacity and 30-day filling-up records.
- Pricing lifetime KPI windows differ from its four-quarter analysis; Bookings' native hero can be 36/60 months rather than Present's record/trailing-year periods; Win/loss all-record figures differ from shorter tab windows. Do not align them by relabelling. Renewal-system retained coverage and last-year renewal-event outcomes are different identities; native on-time classifiers also differ between these paths, so no cross-path parity certification is made.

Native additional product/model, purchase-year/EOL and product-capacity evidence already exists for future user-requested expansion. Newer Fleet city/version/Total-Cumulative-Absolute and latest Service shaping engines are absent from the embedded host and were not copied.

Final audit follow-up also removes portfolio-book concentration/whole-value repetitions. Brief/aggregate Install base summaries isolate and preserve Reliability's exact native clause while removing other metrics' repeated clauses; if a future native clause cannot be isolated safely, it falls back unchanged rather than rewriting protected content. The focused checker covers both fixes.

No full role/account/CVD/performance/real-device certification or real-project merge is implied. Reliability remains frame-only/protected. Screenshots are current DEV review evidence, not approval.
