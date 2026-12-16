# Present · Deals slides (ddl) · simple hierarchy · DEV review pending

Updated 2026-12-09. DEV `6bf92ca9c7e2b7822d4b45c7768c551a`. Earlier DEV rounds: `517ef931` (suggestion strip), `6f8309e5` (facts only, dense header). PROD `e86c76dbd18626dc997df6c3f347838e` (release `20261209T091532Z-approved-presentation-finalization`) is unchanged and frozen. Not approved, not promoted.
Evidence: `qa-evidence/deals-decisions.json` (this hash), `preview_deals_decisions.py`. Sheets: `out/shots/present-deals-simple-2x.png` (the three slides, Sales leadership), `out/shots/present-deals-simple-compare-2x.png` (Pipeline 6f8309e5 vs now; not opened), `out/shots/present-deals-native-vs-slide-2x.png` (native tabs above the slides).

## Current hierarchy (user, latest: "too much info … header should be main summary + primary chart only; bottom for breakup / other analysis")

- **Header (lead 204–344):** native title, one short factual summary line, the critical figure, and ONE primary chart (1012 × 140, the supports column removed). No drivers, stage/slipping/rival records, cuts, spreads or model mix up there.
- **Tiles:** reduced to native KPI cells that neither header nor bottom repeats.
- **Bottom (512–910):** at most two focused views. Everything else stays in the full tab (footer View drill-down). Facts only: no suggestion, advice or plan note (a later AI mode).
- Geometry, band 432, mesh and the master are unchanged; the three slides share one composition.

| Slide | Summary line | Primary chart (header) | Tiles | Bottom (2 views) | Kept only in the full tab |
|---|---|---|---|---|---|
| Pipeline | Open pipeline is $16.6M across 9 deals; $13.1M of it is dated to close in FY27 Q4. | Open pipeline by close quarter, FY27 Q3 (now) to FY28 Q2, advanced / earlier stages on one $ scale ($13.1M FY27 Q4, 7 deals; $3.5M FY28 Q1, 2 deals) | Conversion 26%, renewal share 28% | 1. Slipping deals, top 3 of 5 (native counts in the view: $9.2M across 5 of 9; pushed twice or more 3; stalled 4), with flags, days in stage against the usual, close date. 2. Lost by stage, last 3 years ($4.1M; most at Negotiating, $2.2M) | Composition cuts, the other 2 slipping deals, every deal, days created-to-decided, rival named totals |
| Pricing | 30–40% off was the most common discount: 64 of the 234 bookings in the last 4 quarters. | Bookings by discount off list, the tab's own bands (R3BD_NAME via `r3bdOf`), last 4 quarters: 3 / 41 / 64 / 61 / 43 / 22 = 234 | Every booking on record (the tab's KPI strip, labelled as a different window): $564 net per TiB, 41.9% off list | 1. Deal size, 12.7 pts apart: small 47.5% (+5.9 pts, $2.0M more off list), mid 40.9%, large 34.8% ($1.5M less). 2. Business type, 4.2 pts apart: renewal 45.2% ($711K more), existing 41.1%, new to product 41.0% | Product family and deal source cuts, the model price map, the $/TiB-by-band hero (priced opportunities), the priced-deal register |
| Win/loss | Kentworth has won 5 of its 9 decided bids since FY24 (56%) — $5.9M of the $10.1M bid. (native claim) | Decided bids by the quarter they closed, FY24 Q1 to FY27 Q3: won value above the line, lost below | Native: win rate growth bids 50%, median days 145 / 242, renewal win rate 100% | 1. By product model, lost left / won right ($ and bids; FA-X70R3 $3.2M lost, 3 bids). 2. The 4 bids lost, newest first, rival named and the reason as recorded | Rival cards (decided and open now), reason groupings, family rows, every decided bid |

**Density, before → now (6f8309e5 → 6bf92ca9).** Header: figure + chart + 2 big supports (3 big values, 2 subsets) → figure + 1 chart. Tiles: Pipeline 3 → 2, Pricing 4 cut spreads → 2 record tiles, Win/loss 3 (unchanged). Bottom views: Pipeline 2 (5-row register + chart) → 2 (3-row register + chart); Pricing 2 (4-cut scale + table) → 2 single-cut views; Win/loss 3 (composition band + rival table + loss list) → 2. Visible text runs in the three bottoms dropped (rival table, 4th cut row, 2 slipping rows, composition labels removed).

**Bases and traces.** Pipeline's quarters group the tab's own open deals (pl4Model) by the fiscal quarter of their close date (`r3QKey`, `r3QName`), the same grouping as the tab's "Pipeline by quarter" hero; the quarters sum to $16.6M (checked). Pricing's primary is the same 234 bookings as its 41.6% (r3drRows in the last-4-quarters window, no page chips), each in the tab's discount band; the bands sum to 234 (checked). The tab's own hero ($ per TiB by discount band) is on priced opportunities and a different basis, so it is not used. The KPI strip (FY19–FY27, 1,794 bookings) appears only as the two labelled tiles. Win/loss quarters group `wl4Model` decided bids by close quarter; won/lost counts equal the rate (checked). Every $ / % / pts token on the slides is in the native tab text or the slide's trace (0 untraced).

## Previous round: three visual improvements (6f8309e5, superseded in part)



| Slide | Before (517ef931) | Now | Native basis |
|---|---|---|---|
| Pipeline | 52 px register rows; days in stage as text; stage-loss bars 152 px tall; header Slipping / Rival named; tiles repeated the advanced figure | 64 px rows with a **days-in-stage bar per deal** on one scale, the stage's usual days as a tick (stalled bars mustard); stage-loss chart 204 px with 14 px stage labels and "none" where nothing was lost; header supports **Advanced stages $7.9M** (4 of 9, all stalled) and **Slipping $9.2M** (5 of 9) — two overlapping subsets of $16.6M, each with its own "of 9 open deals" line; tiles keep the native quality / conversion / renewal share (advanced no longer repeated) | pl4Model open deals (`dis`, `sg`), `PL4_DATA.stageDays`, pl4Flags; `lose.byStage` (3 years); rival named stays as a record chip |
| Pricing | Deal-size table and a text list of the deepest segment in each other cut | **Every cut on one % axis** (last 4 quarters, 234 bookings): each cut's counting segments as dots, its spread as a bar, firmest named left, deepest right, Kentworth 41.6% dashed; at the right the deepest segment's $ more off list against Kentworth; below it the deal-size table (discount, 4-year average, against it, against Kentworth, $) across the full width | r3drCut / r3drSt (segments with 5+ bookings and 5% of list); `$` = list × (segment − account discount), r3drBody's formula, "off list" only |
| Win/loss | Rival table with decided and open columns side by side; 50 px loss rows | **Lost value by product model as one whole** ($3.2M FA-X70R3, 3 bids of 4 · $1.1M FB-S200, 1 bid); rival table with **Decided bids** and **Open now** as separate column groups (rule and divider); 56 px loss rows with recorded reasons; the window said once (takeaway and period line) | wl4Model lost grouped by model; wl4Rivals (decided W–L; open deals naming the rival, never in a rate) |

Figures, periods and traces are the same as the previous round except the removed advice: every $ / % / pts token on the three slides is in the native tab's text or the slide's ddl trace (0 untraced).

## Review: what the slides showed against the native tabs

Native tabs reviewed through the UI (`?quick#a/P-002?s=deals`, Present closed with `prsClose`, the Deals view tabs, Reset pressed; as of 18 Aug 2026, all of Kentworth Biosciences).

| Tab | The native tab holds | The old slide showed | Gap |
|---|---|---|---|
| Pipeline | KPI strip; pipeline by close quarter (advanced / early); what it is made of; losses by stage (3 years); warning cohorts (pushed twice or more 3 deals $5.2M, stalled 4 deals $7.9M, rival named 5 deals $11.1M); every deal with flags, days in stage, forecast category | $16.6M, the same pipeline cut three ways (growth/renewal, stage, quality), top 3 deals; tiles restated the cut shares | No stage weakness, no flags per deal, no losses, no next step |
| Pricing | KPI strip (every booking FY19–FY27); "What is driving the discount?" (last 4 quarters vs the 4 before, 4 cuts, segment vs account, 4-year average, $ more/less off list); product-model price map; priced-deal register | 42% every booking; three tracks (small / every / large) | No driver, no movement, no stakes; one window only |
| Win/loss | KPI strip; won/lost by quarter; rivals (decided W–L and open now); reasons; family & model; every decided bid with its reason | 56%; nine bids by value; the bid register | No product concentration, no rival exposure, reasons only as row text |

Highest-value native evidence chosen: **Pipeline**, every advanced-stage deal is stalled (pl4Flags) and where value was lost by stage; **Pricing**, the tab's own driver ranking with $ against the account; **Win/loss**, losses concentrated on one model and the rival named on losses who is named on an open deal now.

## Before / After / Why (first ddl round, 517ef931; history)

The headers below were simplified in 6bf92ca9: their supports, drivers and records moved to the bottom views or stay in the full tab (see Current hierarchy).

| Slide | Before (7c5eb8ee) | After (DEV) | Why |
|---|---|---|---|
| Pipeline | "Open pipeline is $16.6M across 9 deals, 5.3 times where FY27 started."; lead: growth/renewal cut; supports Start of FY27; breakdown: stage + quality cuts and 3 largest deals | Takeaway: **"All 4 deals in advanced stages, $7.9M of the $16.6M, have sat in their stage at least twice as long as usual."** Lead: $16.6M · primary: open pipeline by close window (Rest of FY27 $13.1M, 7 deals, $7.9M advanced; FY28 $3.5M, 2 deals) · supports: Advanced stages $7.9M (4 of 9, all stalled), Slipping $9.2M (5 of 9). Tiles: native KPI strip (45%, 26%, 28%). Breakdown: the 5 slipping deals with native flag chips, stage, days in stage vs usual, close date, value; lost by stage, 3 years ($4.1M; Negotiating $2.2M) and open now in Negotiating (2 deals, $4.0M) | The tab's flags say the near-term, advanced money is the stalled money; the cut bands said nothing a decision needs |
| Pricing | "pays $564 a TiB net ... at 41.9% off list"; 42% every booking; tracks small 47.0% / every 41.9% / large 31.5% | Takeaway: **"Deal size moves the discount most: small deals took 47.5% off in the last 4 quarters, large deals 34.8%, 12.7 pts apart."** Lead: 41.6% off list, last 4 quarters (234 bookings, down 0.4 pts on the 4 before) · primary: dot plot by deal size, ring = the 4 quarters before, dashed = Kentworth 41.6% · supports: every booking FY19–FY27 41.9% ($442.9M off $1.06B), net $ per TiB FY19–FY27 $564. Tiles: each cut's spread (12.7 / 4.2 / 3.1 / 2.9 pts). Breakdown: every cut on one scale with the deepest segment's $ against Kentworth; deal size against Kentworth (discount, 4-year average, against it, pts, $ more/less off list) | The tab's own answer to "what is driving the discount", with direction and $ stakes, on one window; the lifetime record stays as labelled supports |
| Win/loss | "Kentworth has won 5 of its 9 decided bids since FY24 (56%) — $5.9M of the $10.1M bid."; lead: every bid by value; breakdown: bid register | Takeaway: **"3 of the 4 bids lost since FY24 were FA-X70R3: $3.2M of the $4.3M lost."** Lead: 56% · primary: won (right) and lost (left) by product model on one $ scale · supports: Won $5.9M (5), Lost $4.3M (4). Tiles: native KPI strip (50% growth, 145/242 days, 100% renewal). Breakdown: lost value by model as one whole; against whom (decided W–L, won $, lost $ | open deals naming them now); the 4 bids lost with the reason as recorded | Losses concentrate on one model; one rival on two losses is named on an open deal now |

## Fact traces (every displayed figure)

The verifier collects every $, % and pts token on the three slides and requires it in the native tab's own text (filters reset) or in the slide's ddl trace with its source. Result: 0 untraced (pipe 21 tokens, pr 51, wl 19). Not literal in the native text, traced: pipe $3.5M (pl4Model future, FY28 window), $4.0M (sum of the 2 open deals in stage 4); pr axis ticks 25/35/45%; wl 56% (the native Present figure, M.wl), $3.5M / $3.3M / $2.2M (wl4Rivals; shown on the native rival cards, split across nodes).

| Figure | Source | Basis / formula |
|---|---|---|
| $16.6M, 9 deals | `pl4Model(A).k1` (= native `M.pipe`) | open as of 18 Aug 2026 |
| Advanced $7.9M, 4 deals | open deals with stage ≥ 4; equals `pl4Model.k2` (checked) | Negotiating, Finalising, Awaiting PO |
| Stalled | `pl4Flags`: days in stage ≥ 2 × the stage's usual days (`PL4_DATA.stageDays`) | native flag |
| Slipping $9.2M, 5 of 9 | `pl4Model.watch` (pushed ×2+, stalled, past due) | equals the per-deal flags (checked) |
| Rival named | `pl4Flags` rival (record chip) | a fact, not a warning |
| Days in stage, usual | open deal `dis`; `PL4_DATA.stageDays[sg − 1]` | bar on one scale for the rows; tick = usual |
| Close windows | `pl4Model.future` | Rest of FY27 to 31 Jan; FY28 Feb–Jan |
| Lost by stage, $4.1M | `pl4Model.lose.byStage`, `lostV` | the tab's last 3 years |
| Discount 41.6%, 234 bookings | `r3drSt('*', r3drRows(R3DR_DIMS).rows, r3drWin())` | 1 − net/list, last 4 quarters (no page chips) |
| Segment %, ▲▼ | `r3drCut` segments: now vs then (5 bookings each side) | the tab's own rule |
| 4-year average | mean of the segment's FY24–FY27 yearly discounts | r3drBody's `avg4` |
| $ more / less off list | list × (segment discount − account discount) | r3drBody's `usd`; "off list", not margin or revenue |
| Spreads 12.7 / 4.2 / 3.1 / 2.9 pts | `r3drCut.d.gap` (segments with 5+ bookings and 5% of list) | ranked as the tab ranks |
| 41.9%, $564 (FY19–FY27) | native `M.pr.cells` (pr4KpiModel), span from pr4KpiModel | the KPI strip, labelled with its span |
| 56%, $5.9M, $4.3M | native `M.wl` / `wl4Model(A,'all').rate` | 9 decided since FY24; no-decision left out |
| By product model; lost value whole | `wl4Model.dec` / `lost` grouped by model | equals the tab's family & model rows |
| Rivals | `wl4Rivals(W)` | decided W–L; open = deals naming the rival now (not in any rate) |
| Reasons | `wl4Model.lost[].why`, quoted as recorded | each checked in the native tab text |

## Source / basis conflicts (traced, not mixed)

- **Pricing has three native bases.** KPI strip: every booking FY19–FY27, 1,794 bookings, 41.9%. Drivers: last 4 quarters, 234 bookings, 41.6%. Priced-deal register: 18 opportunities since FY24 (quoted/booked discount). The slide's body (figure, chart, tiles, breakdown) is the driver basis; the KPI strip appears only as two supports labelled "FY19–FY27". The register is not used. The old slide's 42% headline is now a labelled support (41.9%); the Overview/alert/aggregate pricing figures are untouched (lifetime).
- **Win/loss reasons.** The tab's reasons chapter leads with timing ($1.3M), `wl4Why` groups "the offer" ($1.8M), and the KPI says "no one reason leads" (4 bids, one reason each). The slide makes no group claim: each lost bid shows its recorded reason.
- **Lost value.** Pipeline's losses by stage use the tab's last 3 years ($4.1M, pl4); Win/loss uses since FY24 ($4.3M, wl4). Different windows on different slides, each labelled; never combined.

## History: the suggestion strip (517ef931, removed)

517ef931 carried a "Suggested next review" strip on each slide (what to inspect, anchored to one fact, its button the native drill). Rejected by the user for now: suggestions belong to a later AI mode. Removed from UI and code; kept only in `out/archive/before-deals-factual-20261209/` (sources, doc, evidence, sheet). Facts that strip quoted are already on the slides as records (the stalled deals with their days and close dates; the small-deal $ against the account; the Cloud native losses and the open deal naming them).

## Access: how to see Pricing

The default demo profile (District manager, `sales.dm`) keeps CLV, Pricing and Reliability locked (8 of 11; DM deck 16 / brief 8). To present Pricing, use the native profile control: on the Present welcome, press the profile chip at the top right (your name · Sales · District manager, or press P) → Demo controls → under Sales choose **Sales leadership** (or sign in as Marcus Hale, Sales leadership) → close → Start. That profile is authorized natively (11 of 11). No lock was removed or weakened, no default changed, no new selector added. The demo locks are a prototype restriction, not company RBAC. District manager still sees Pipeline and Win/loss with the same takeaways and no discount detail (checked). The customer room holds no Deals slide.

## Implementation

- `dk2-adapters.js`: `ddl` block. `A.pipe` / `A.pr` / `A.wl` extend the v1 adapters (kept as `V1pipe` / `V1pr` / `V1wl`) with `ins` (the tab's pure models, memoised per Present model in a WeakMap; Pricing sets `state.scopeId/accountId` to the account and restores both in `finally`), `lead`, `chart`. Without `ins` (aggregate, partial `X.form === 'part'`, thin `few`, a model that does not equal the slide's own figure) every hook returns the v1 output.
- `dk2-master.js` `metric()`: optional `ins` → claim (first candidate that fits 1560 px at 26 px; the native text kept on `data-ddl-native`), big figure, supports (`supFigure`), tiles (`tilesFrom`, or the native strip with an `ins.pick`), period; `ins` passed to lead/chart; record `s.__dk2.ddl` {claim, nativeClaim, basis, trace}. `ui.sup`. No advice helper. Other families untouched.
- `dk2-style.css`: `.ddl-*` only (prefix checked: no collision in template, layers or source-round5).
- Moved/new marks carry `data-dk2-part` / `data-dk2-num`, so comments, pins and alert mode reach the lead and the breakdown (alert targets: pipe 4/37, pr 13/45, wl 12/39). No tab render (Pricing tiles no longer need the sandboxed strip), no new loops, filter animations, count-up or backend writes.
- Not changed: page.template, PROD, releases, source-round5, other layers, r3_*/wl4/pl4/pr4 sources (read only).

## QA (focused, `python3 preview_deals_decisions.py`, DEV 6bf92ca9)

findings [] errors []: native profile path (welcome chip → Demo controls → Sales leadership) → sales.ld deck 18 with pipe/pr/wl; header = figure + one primary chart (no supports, no table), bottom 1–2 views, primary kind ≠ breakdown kind; no advice strip, no action buttons in the slide body, footer View drill-down present; wording scan (no suggest / next review / recorded plan / check / validate / inspect / should / consider / recommend, no risk / margin / profit / leak / forecast / will close); zones (lead 204/140, tiles 372/120, breakdown 512/398, ink ≤ 911); no clipped, overlapping or < 12 px text in lead/breakdown; figures never 0 / NaN; every figure traced; quoted reasons native; alerts in lead and breakdown; docked comments 1440/1280 no overlap; customer room without Deals and without ddl nodes; SDM deck 16 (no pr), brief 8, pipe/wl same takeaways and no discount wording; walk + rapid keys (1 slide, 0 jobs); reduced motion (0 jobs); 390 no horizontal scroll; the footer drill lands on P-002 › deals › Pipeline / Pricing / Win/loss with Present closed; save from stage 16 → reopen 16 as sales.dm with the ddl slide. Regression: archived sources rebuilt to 7c5eb8ee byte-exact, every other slide identical (SDM full 16, sales.ld full 18, brief 8). Thin: P-010 all v1; P-008 pipe v1 (tab's few mode), pr/wl ddl. Skipped: 83/70 sweep, full role matrix, portfolio/territory decks, the partial renewals-only Pipeline form (not reachable through the deck API for ops.an / cx.csm; guarded in code), video, CVD, real devices.

## Caveats

Fictional workbook. The footer drill opens the tab, not a filtered row. Claims are templates over native facts; another account gets its own facts or the v1 slide, never an invented takeaway.
