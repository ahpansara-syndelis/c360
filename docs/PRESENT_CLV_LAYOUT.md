# Present · Lifetime value (CLV) in the shared metric layout · DEV review pending

Updated 2026-12-10. DEV only, not approved, not promoted. PROD `20261209T091532Z-approved-presentation-finalization` (e86c76db…) is frozen.
Evidence: `qa-evidence/clv-layout.json` (`preview_clv_layout.py`). Sheets: `out/shots/present-clv-layout-2x.png`, `out/shots/present-clv-layout-compare-2x.png` (old / new).
DEV 89e6284cdc2361055de9ae649decb2f9 -> 45e02c16ea01d84de7a649299cd2a45d. Archive of the changed canonical files and the old DEV: `out/archive/before-clv-layout-20261210/`.

## What changed

Before: the account-deck Lifetime value slide was the only metric family left in the old unified format (no adapter was registered for `ltv`, so the master returned the native slide: big figure, three facts, two full-width bands, caption, old footer).
After: `ltv` is a dch master metric slide like the other families: rounded subtle frame, header (crumb, account), title, native claim, lead (figure | primary chart | one support), KPI row, a taller bottom breakdown, Everpure / Powered by D&A footer with source, as-of, page and View drill-down. Mesh and motion are the master's (unchanged).

## Native fields used (P-002, Self default = native Sales leadership)

| Zone | Content | Native source |
|---|---|---|
| Title | Lifetime value | `PRS_EX ltv` name |
| Summary | "Modelled lifetime value is $550.5M net of cost, the highest of 49 accounts." (native h1, its `.prs-fig` kept); the native second line stays in the DOM, hidden as on every master metric slide | native claim |
| Figure | $550.5M, label "Modelled lifetime value · net of cost", line "Costs are modelled, not booked" | `__unfxFigure` + unfx basis; native caption's first clause |
| Primary chart (600 x 140) | "What is left of it · of $1.22B revenue": Net $550.5M (45%), Cost to deliver $391.5M, Cost to win $9.1M, Cost to keep $174.3M, Overhead $97.9M as one whole (`ui.mini.band`, widths on native values) | native row 2 band parts (`readBand`), = M.ltv total / cogs / cac / crc / oh |
| Support (1) | Revenue $1.22B · realised, contracted and expected | native row 1 key (em) |
| KPI row (3) | Paid back FY19 · Renewal rate, modelled 93% · Win rate 52% (27 decided deals) | the slide's three native facts (no tab strip; no filler fourth) |
| Breakdown (one view, 1568 x 398) | "Revenue less modelled costs · one $ scale": a bridge. Revenue $1.22B stacked by its native parts (Realised $614.3M 50%, Contracted $342.3M 28%, Expected $266.7M 22% dashed as natively), each modelled cost floating in native order, Net $550.5M on the floor; the native caption under it: "Costs are modelled, not booked: gross margin 68% · acquisition 30% · retention 2.5% · overhead 8%" | native rows 1 and 2 (both sum to the same modelled revenue; checked to 0.2% or no chart), native caption |
| Footer | Source · Overview lifetime value, a model: rates are inputs, not register data · As of 18 Aug 2026 · 05 / 19 · View drill-down -> Financials › CLV | native footer nodes, `d.ex.drill` |

Modelled basis: the Overview's lifetime value model (`lifetimeValue`, via the native slide part `M.ltv`): revenue realised + contracted + expected less four modelled costs. Not recorded lifetime bookings and not actual revenue; the rates are model inputs. The full CLV tab shows the same $1,223M / $551M at its own rounding; its Foundation / Forever / EG1 split is on the $614M booked (realised) portfolio value, marked mock, a different whole: it is not on the slide and is not combined with the slide's shares. The rates are not charted (different bases).

## Master interface used

`A.ltv` in `dk2-adapters.js`: `family: 'metric'`, no `tab` (so no strip and no idle sandbox render of the tab), `ins` (reads the native rows/caption/facts once: support, figure line, tiles, basis, trace), `lead` (`ui.mini.band`), `chart` (new local primitive `clvxFall`, the bridge). Master and template untouched. CSS: `.clvx-*` block at the end of `dk2-style.css` plus one rule scoped to `[data-dk2="ltv"]` so a lead part too narrow for its figure carries no padding (Cost to win keeps its <1% width). Prefix `clvx` checked: no prior use in layers, template, reference-native or source-round5. The `ins` hook's record key is the shared `ddl` (named for Deals).

New marks carry `data-dk2-part` (Value, Revenue, Cost, Net) / `data-dk2-name` / `data-dk2-value` and their figures `data-dk2-num`, so comments, pins and alert mode reach the lead and the breakdown; the native alert preset's head figure (`.prs-fig` in the claim) keeps its identity. Every bridge part has a title / aria label (hover and keyboard). Native palette identities only (cyan, blue, dashed Expected, ash costs with a 1 px ink inset for legibility on white, the native mark for Net); text stays in ink. The palette is inherited, not CVD-recertified here.

## Exceptions / unchanged

- A row that does not read, or rows that are not one whole, give no lead or bridge: the master keeps the native evidence scaled into the zone (honest NoMatch fallback). Locked, partial or no-record CLV keeps its native state (master `eligible`).
- Brief (8): the Finance area already leads with the CLV row through `dk2b-brief.js` (its own native area strip, Realised / Contracted / Expected); unchanged, not redesigned.
- Portfolio / territory: the aggregate path (`dk2a-script.js`) does not use `A.ltv`; no clvx node there; counts unchanged.
- SDM demo (sales.dm), Tech leadership and the customer room: no CLV slide or CLV figure (native permissions unchanged).
- No other family, Reliability content, profile default, data, model, template, native or PROD change.

## QA (focused; 45e02c16ea01d84de7a649299cd2a45d)

findings [] errors [] on DEV 45e02c16ea01d84de7a649299cd2a45d (PROD e86c76db unchanged). Self default: role sales.ld, Health on, internal; full deck 19 with ltv at 05/19. Zones: lead 204/140, tiles 372/120, breakdown 512/398, ink inside (bottom <= 911, right <= 1664); master frame, mesh, footer drill; no text overflow, no overlap outside the big figure's own lines, nothing under 12 px. Figure $550.5M = prsM(M.ltv.total), label 'Modelled lifetime value · net of cost', line 'Costs are modelled, not booked'; static on the first frame (figure, 3 tiles, 6 bridge values already final). Primary: 5 native parts equal to M.ltv net/cogs/cac/crc/oh, Net width 0.450 of the band (model 0.450), band span 600. Support 1 (Revenue $1.22B). Tiles 3 (FY19, 93%, 52%), no tile charts. Bridge: Revenue stack = Expected (dashed) / Contracted / Realised on the floor; 4 costs chained top-to-bottom within 1.2 px on one scale (Cost to win at the 3 px minimum); Net on the floor, Net/Revenue height 0.450; one view; rates caption native. 24 figure tokens, 0 untraced; no Foundation/Forever, no advice wording; null/NaN scan clean. Alerts: on, head 2, lead 10, breakdown 21 targets; comment parts in lead and breakdown. Docked comments 1440 and 1280 no overlap. Walk 18 forward + 4 back one slide each, 12 rapid keys, replay: jobs 0, outs 0, 1 slide. Reduced motion: 0 jobs. 390: no page scroll, breakdown at 512. Footer View drill-down -> state revenue / CLV, P-002, Present closed. Brief 8: ch-fin area lead metric ltv (dk2b, unchanged). Portfolio 20/9, territory 19/9, no clvx node. SDM demo 16 without ltv, Tech leadership 14 without ltv, customer room without ltv: no CLV figure in the canvas. Save from stage 19, reopen 19, role sales.ld, CLV in the master. Regression: archived DEV 89e6284c vs DEV over file://, reduced motion, all 19 slides' text: only ltv differs.

Skipped: 83/70 sweep, full role matrix, other accounts (P-010 / P-008), video, CVD, performance profile, real devices; 390 checked once for page scroll only (no phone stage reflow claim).
