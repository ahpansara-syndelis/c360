# Pilot exhibits · Bookings, Lifecycle, Capacity

2026-12-11 · DEV `5deaf73bf9a8384eaae693722f4d1469` · pending the user's review. PROD `e86c76dbd18626dc997df6c3f347838e` is unchanged; nothing was promoted, packaged as a release or merged into a real app.

> **2026-12-13:** the look of these slides is now Daylight (`PRESENT_DAYLIGHT.md`): zone heights, paint, type and motion changed there. The structure, figures and bases described below still hold; pixel positions and colours in this file are the earlier ones.

## What this is

Three full-account slides rebuilt as exhibits under one art direction, so the user can judge the direction before any wider rollout. The reference account is Kentworth Biosciences (P-002); P-006 and P-007 were used as the smaller and sparser cases. Every other slide, the brief depth and the multi-account and territory decks are unchanged.

## Uniform header on every slide (2026-12-11, DEV `dbfa64d887939290de7c66617564d5d6`, mockup mode, pending review)

The user's rule for every slide: **one big number → a chart of 12 quarters → two supporting numbers → 4–5 KPI tiles → 2–3 bottom parts**. It replaces the pilots' headers (all quarters on record, the support runway, the fill histogram).

- `x3Q12` in `dk2-adapters.js` draws every header chart: 12 fiscal quarters on one spine, one scale, value labels, a tinted window for the span a figure sums, one petrol mark, empty runs said once, Today above the values. `x3Spine` ends in the current quarter (to date); `x3SpineFwd` starts with it. Story slides reach the same helpers through `__dk2Adapters.__x3`.
- The user's choices: **Renewals, Pipeline and Lifecycle look forward** (the next 12 quarters; the tint marks the next four the figure counts). **Capacity** shows usable capacity at each quarter end with the used part in petrol, from `capacity_history` (monthly, Aug 2023 onwards); its figure is usable capacity and "in use" became a support. **Overview, Account health and Reliability** follow the rule too (Reliability reopened by the user; it is now a metric slide over its own native facts).

**Update, same evening: 8 quarters.** The user then asked for only the last 8 quarters. `X3N = 8` in `dk2-adapters.js` sets the span: FY25 Q4 → FY27 Q3 to date, and FY27 Q3 → FY29 Q2 for Renewals, Pipeline and Lifecycle. Bookings' shaded window is now the last 4 complete quarters, and its 8-quarter support became 'Last 4 quarters'; the big-number note no longer cites the record since May 2023. DEV `a1b91b68f7a23b53a3b150357d0da81b`; the 12-quarter layers are in `context/before-8-quarters-20261211/`. The table below still describes each series; read 12 as 8.

| Slide | Header chart (12 quarters) | Source |
|---|---|---|
| Overview | Everpure bookings, last complete quarter marked | crown chain (`x3Bk`) |
| Account health | score at each quarter end (history from Feb 2025) | `healthHistory` |
| Lifetime value | modelled value at each quarter end (history from Mar 2025) | `clvHistory` |
| Bookings | net bookings; figure = the 12 quarters' total; tint = last 8 | crown chain |
| Renewals | renewal value due, next 12; tint = next 4 (= figure) | `r3RnModel`, checked against `M.rn.qs` |
| Pipeline | open pipeline by expected close quarter, next 12 | `pl4Model` |
| Pricing | value-weighted discount; tint = the figure's 4-quarter window | `r3drRows` (small accounts: bookings register) |
| Win/loss | decided value won / lost; rate on the same 12 quarters | `wl4Model` (small accounts: win_loss register) |
| Fleet | installed arrays at each quarter end | `r3flModel` install dates |
| Lifecycle | arrays whose support ends, next 12; tint = next 4 (= figure) | `r3lcModel` |
| Capacity | usable capacity, used in petrol | `capacity_history` |
| Reliability | outages and disruptive events | outages register |
| Service | cases opened, still-open in petrol (= the open queue) | `sv3Model` |

Checked in mockup mode on P-002, P-006, P-007, P-001, P-004, P-009, P-101, P-105, P-112: 12 quarters, 2 supports, 4–5 tiles, no header text collisions, no cut-off labels in the header, no page errors; `verify_present_workflow.py` PASS. Full suite not rerun.

Known gaps: on the tiniest accounts Pricing and Lifecycle fall back to a single bottom part; Capacity's history covers all sites (1,012 PB usable on P-002) while its tiles count reporting arrays (899 PB); Overview's chart repeats the Bookings evidence at relationship level; `verify_ex3_pilots.py` still expects the pilot headers and must be updated before a full check. Pre-change layers: `context/before-uniform-header-20261211/`.

## Art direction: evidence you can point to

- **A window, a mark, Today.** A tinted window marks the span that a header figure sums. One petrol mark is the figure the slide is about. Orange is used only for Today.
- **One time spine per chart.** Empty runs are labelled once ("No bookings · 3 quarters"), never drawn as a row of zero bars.
- **Form follows the question.** Lower panels are titled as the question they answer, and each panel answers a different question from the header.
- **Chart colours:** blue `#006BA2` and light blue `#4F8DBD`, petrol `#005A6C`, status good `#379A8B`, warn `#EBB434`, bad `#DB444B`. Balanced A stays on the header band only. Light Sentinel palette, Cell Form and the rounded slide depth are unchanged.

## The three exhibits

Each keeps the slide contract: header = big number + primary visual + 1–2 supporting figures; KPI strip = the native page metrics; bottom = two visuals answering different questions.

**Bookings** (adopt family; the legacy bpx body stays in the DOM, hidden in `.dk2-keep`, for parity and older readers)
- Header: every quarter on record, from the first booking (or the start of the crown's 8-quarter window, if earlier) to the current quarter. The tinted window is the 8 quarters the KPI strip sums; petrol is the last full quarter; the current quarter is labelled "to date" with a Today line. The draw is checked against the crown's record and its 8 quarterly values; if they disagree, the previous chart is used.
- KPI strip: the native strip, its period relabelled "Bookings KPIs · last 36 months".
- Bottom: *What do they buy?* (net bookings by product family, last 12 months against the 12 before, with the change) and *How big is a booking?* (every booking in the 36-month window on one log money scale, coloured by business type). Each value band is one keyboard stop; its dots answer the pointer one booking at a time.

**Lifecycle** (metric family)
- Header: the support runway. Arrays already lapsed, then each coming quarter split by what ends first (support teal, hardware amber), then Later. The tinted window is the next 12 months and equals the headline (checked against the native `due12`).
- KPI strip: the native tiles, titles capitalised.
- Bottom: *How old is the estate?* (one square per array by calendar year installed, coloured lapsed / hardware ends first / support ends first) and *When does the hardware reach end of life?* (running total of arrays still under support, by end-of-life fiscal year; on P-002 the FY28 point is 444 · 27%, the same 444 the Fleet slide reports).

**Capacity** (metric family)
- Header: how full every reporting array is, in 2.5-point bins, red past 85%, with the in-use needle. Bands are the Capacity tab's own (`R3CP_B`: under 50, 50–70, 70–85, 85–90, over 90).
- KPI strip: the native tiles; supports read "Past 85% full · N arrays · at S of T sites" (or "None · no reporting array is past 85%") and usable against raw capacity on the same arrays.
- Bottom: *Where does the capacity sit?* (product lines, used and free, mean data-reduction ratio with its number of readings) and *Which arrays are closest to full?* (the six fullest arrays, a meter with the 85% tick, the last 30 days' change, usable free).

## Basis changes the user should confirm

1. Capacity now groups by the Capacity tab's bands and 85% line; Present previously grouped 60 / 80 / 90.
2. The 16-row data-reduction table is replaced by one mean ratio per product line (the card states how many readings).
3. The end-of-life chart counts arrays still under support, so its FY28 figure matches Fleet's 444.
4. Bookings' business-type colours (blue, sage, cyan) differ from the native tab's lime and clay.

## Code

- `dk2-adapters.js`: the `ex3` block before `const HIERARCHY` (helpers `x3*`; `A.bk.lead` / `A.bk.chart`; wrappers over `A.lc` and `A.cp` that keep the previous adapters as `x3LcPrev` / `x3CpPrev` fallbacks); two HIERARCHY claims.
- `dk2-master.js`: `x3Geo` (header column geometry), `x3AdoptChart` (Bookings bottom zone inside the bpx evidence), the `dchBk` lead hook, and `dataMarks` loops for `g.ex3-col`, `svg.ex3-settle > g`, `path.ex3-area` and `.ex3-meter > i` under the same owner, caps and cancellation.
- `pcx-script.js`: `detail()` reads `data-ex3-facts` / `data-ex3-note` (at most three rows) for the compact card.
- `dk2-style.css`: the `ex3` block at the end (lead columns, chart language, panels, ledger, hit areas, focus).
- Rows, slots and years answer the pointer through one full-size transparent hit area, so a card never flickers between a row's own marks.

## QA on this build

- `verify_present_workflow.py`, `verify_ex3_pilots.py --shots` (zones, Tooltips Off by default, mark growth at 300 → 480 ms, cleanup, Replay, rapid keys, 14 straight pointer paths, keyboard + Escape, fullscreen card, comment parts and alert numbers, drill to the native tab), `verify_ex3_save.py` (save, reload, present from *Your presentations*), `preview_three_zone.py`, `verify_tooltip_toggle.py`, `verify_tooltip_pointer_paths.py`, `verify_handoff.py --runtime`, `preview_mark_motion.py`, `verify_breakdown_tooltips.py`, `capture_mark_frames.py`. Results: WORKLOG 2026-12-11.
- Older tests that hovered the replaced Bookings bars (`.prs-bp`) and Lifecycle rows (`.iz3-quant-row`) now target the pilot marks when present and fall back to the old ones otherwise.
- `preview_mark_motion.py`: Bookings is entered from the cover, which adds the cover's exit to every mark delay; at 450 ms the previous DEV also showed no progressing mark in 2 of 3 runs. The check now samples once more at 600 ms before calling a build a snap.
- `verify_motion_tooltips.py`: its nine findings (keyboard focus after Escape on six slides, fullscreen title focus, touch long-press, narrow bounds) are identical on the previous DEV `70c2ac6f`; they come from the tooltip engine's Escape-dismissal rule, not from the pilots. Left as is; see KNOWN_ISSUES.

Evidence: `out/shots/present-ex3-contact-sheet.png` and `out/media/present-ex3-motion.mp4` (frames taken by stepping the page's animation clock at 40 ms; a Replay first clears the slide and re-enters the frame, so its segment runs 2 s).

## Not done

- Colour-vision, real devices and FPS, the 70-account sweep and the full role matrix are not certified.
- First visit to Lifecycle or Capacity builds in about 0.5–0.7 s, as before (about 60 ms more than the previous DEV); Bookings is slightly faster.
- Service (530 open cases on the slide vs 8 on the round5 tab) and Reliability (protected) are untouched.

## Rolling the language out

Reuse the helpers rather than restyling slides one by one: `x3Panel` for a question-titled panel, `x3Col` / `x3HBar` for columns that grow from their floor, `ex3-settle` groups for dense fields, `x3Id` for every mark a card or comment should reach (name, value, up to three facts, note, part, focus). Keep the window / petrol / Today grammar, label empty runs once, and give dense fields one keyboard stop per group.
