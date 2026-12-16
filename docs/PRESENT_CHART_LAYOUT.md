# Present chart layout (dch) · DEV review pending

Updated 2026-12-09. DEV only; PROD `20261209T091532Z-approved-presentation-finalization` (e86c76db…) is unchanged and is the approved reference.
Not approved, not promoted. Evidence: `qa-evidence/chart-layout.json`, `preview_chart_layout.py`.

## Before / After / Why

| Before (PROD) | After (DEV) | Why |
|---|---|---|
| Bookings alone had a header chart: 8 quarters at 456 x 212 with a two-tier axis, plus a ruler, between three 56-136 px figures; band 520, tiles 450-590 | Bookings uses the common lead: $138.1M on record, the 8 quarters as a 600 x 140 bar chart, $80.1M and $21.6M stacked as supports; band 432 | The quarters chart was as tall as the whole exhibit and competed with the record figure; the bottom kept 306 px |
| Other metric slides: a big figure and one or two facts; Pipeline, Fleet, Lifecycle, Capacity, Service had no header chart (Renewals had a 212 px series) | Every metric family: figure (0-500) / primary chart (556-1156) / supports (1204-1568) | One reading order on every slide: figure, its primary evidence, what stands beside it |
| Exhibit 212-424, period 421, tiles 450-590 (140 tall), breakdown 610-916 (306 px) | Lead 204-344, period 348, tiles 372-492 (120 tall) on the seam of a 432 band, breakdown 512-910 (398 px) | +92 px for the breakdown; the top is 88 px shorter |
| The ruler under $138.1M (customer since / records begin) | The same two native dates as the record's line: "Customer since Jul 2018 · records begin May 2023" | The ruler needed 212 px; the crown's ruler, chart and leader stay in the slide, hidden |

## Geometry (box 1760 x 990, content x 95-1663)

Header strip 0-72, title 90, subtitle 150 unchanged. Lead 204-344: label 0, figure 100 px at 28, line at 118; chart box 600 x 140 (caption 0-20, plot 34-120); supports one column (two-up when more than two). Period 348. Tiles 372-492 (36 px figure). Breakdown 512-910. Footer unchanged (918-988 inside the border). Story, cover, divider, close, Reliability keep 520 / 990 / 447; the band moves between them with the existing counter-scaled mesh.

## Per family: primary (lead) vs breakdown (bottom)

| Slide | Lead chart (native) | Breakdown (native) |
|---|---|---|
| bk | 8 fiscal quarters from the crown's own model (`s.__crx.q8`), last marked; zero quarters say No bookings | Product lines (last 12 / the 12 before) and the change register, taller bands |
| rn | Due by quarter (native series) | Status by value and outcomes by count, two bands on their own bases |
| pipe | Growth and renewal cut (one $ base) | Stage and quality cuts + largest open deals ledger |
| wl (authorized only) | Every decided bid by value, oldest to newest, won/lost colour | Bid register |
| pr (authorized only) | Every-booking discount on the native 0-70% track | Discount by deal size, three tracks (the reference repeats; thin) |
| fleet | Support status as one whole (1,214 / 444 / 122) | 1,780 marks, one per array, taller field |
| lc | Support windows in time order with Today | The marks per window, with Today |
| cp | Fill band (counts only) | One mark per reporting array by how full; a non-count band stays as the breakdown and the lead is empty |
| svc | Every open escalation as a dot on the native days axis | Every escalation row by days open |
| brief areas | The lead row's own native evidence, compact | The next area row whose evidence reads (Finance: Renewals; Deals: Win/loss; Install base: Lifecycle; Service: Experience) |
| aggregate metrics | The aggregate's native "in all" strip as one whole | Each member account's band (two) or the member register (more); tiles are the member accounts |

## Exceptions and thin states

- Reliability: frame only, content untouched; it keeps band 447. Cover, overview, health, chapters, close keep their own geometry (not financial charts).
- Aggregate rate / track / days slides (win/loss, pricing, service) are account-by-account by nature: no lead chart; the supports stand beside the figure and the member chart stays below. Portfolio book / look-at / aggregate brief areas keep 520.
- A brief area with one readable chart shows it in the lead and no second breakdown (none is made up).
- Pipeline with a lone cut and no ledger keeps the cut below (no lead chart). Locked, partial and no-record slides keep their native state.
- Duplication left as found: pipeline tiles (advanced stages, quality, renewal share) restate cut shares; the territory band legend can list a thin part twice (pre-existing aggregate band logic).

## Implementation

`dk2-master.js`: `DCH`, `ui.mini` (bars, band, dots, track), `leadOf`, metric / adopt (`dchBk`) / story hook (`P.dch`), record `lead` + `dch` in `s.__dk2`. `dk2-adapters.js`: `lead()` for pipe pr wl fleet lc cp svc; rn uses its series; taller breakdown parameters when `H > 320`. `dk2b-brief.js`: `miniOf`, lead + next-row breakdown. `dk2a-script.js`: aggregate "in all" lead, members below. CSS: `.dch-*` in `dk2-style.css` (incl. scoped Bookings overrides on bpx/crx/clm/tlx nodes), `dk2b-style.css`. No template, native, prod or other layer changes. Moved nodes keep their identities; new marks carry `data-dk2-part`/`data-dk2-num`, so comments, pins and alert mode reach the lead and the breakdown. Motion: the lead chart and supports read with the exhibit group, then tiles, then the breakdown (transform/opacity only, the existing sequence); no new count-up, no new tab render.

## Readability pass (type only)

DEV 7c5eb8eedb10459ed45468355dd2d538: compact-chart quarter labels 12 -> 16 px, fiscal-year labels 12 -> 14 px (two-level native FY/Q labels). The 600 x 140 box, periods and data are unchanged. Focused Bookings recheck (`qa-evidence/chart-layout.json` `current`): zones, $138.1M / $80.1M / $21.6M, eight 16 px quarter labels and three 14 px FY labels inside the box with no overlap, the mesh present, alert targets in the lead (5) and the breakdown (23), comment parts in both. PROD unchanged. The wider QA below ran on 5185cdd9 (`prior_5185cdd9`) before this type change.

## QA (focused, not a sweep)

DEV 5185cdd9e9d80c3b3a8e70b5fd7246cd: findings [] errors [] in `qa-evidence/chart-layout.json` (zones, lead/breakdown traces, motion walk/rapid/reduced, alerts and comment parts, docked 1440/1280, 390, drill, brief x4, portfolio 17/9, territory 16/9, Pricing on sales.ld, save/reopen 16). Bookings compare and Pricing sheets were produced but not opened. Skipped: 83/70 sweep, full role matrix, save/reopen round trip (pwlc/psav unchanged), video, CVD, real devices. Prior canonical QA counts remain current; refresh them after the design is approved.
