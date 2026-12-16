# One slide per area on the uniform format

Built as DEV `a590983da0b0c1a0835bdfb44afdddeb`; the current DEV is `422a1124ca00412cbb55d5c8d14be95e` (adds the business snapshot, `PRESENT_BUSINESS_SNAPSHOT.md`). 2026-12-13, mockup mode, pending review by the user and then George. PROD `e86c76dbd18626dc997df6c3f347838e` unchanged.
Earlier layers: `context/before-area-slides-20261213/` (DEV `c1c106813b683fe72e4ffa6a95fc3e31`).

## What was asked

The user: the "one slide per area" deck was not as good as "one slide per metric", for one account, several accounts and a
territory. He approved a mockup (`out/shots/present-area-slides-proposal.png`) and chose three redrawn panels for Install base.

## How an area slide is made now

`AX3` in `presentation-src/layers/dk2b-brief.js` (styles: the `AX3` block in `dk2b-style.css`). At brief depth the chapter
slides `ch-fin`, `ch-deals`, `ch-ib`, `ch-svc` are composed from the area's own metric slides, which are built on the spot
at full depth and harvested. Every figure and chart is therefore exactly the metric slide's, in all three scopes.

- **Header:** the lead metric as on its own slide (Finance: Bookings; Deals: Pipeline; Install base: Fleet; Service: Service):
  big number, its 8 quarters, two supports. The title is the area's name.
- **KPI strip:** the lead's first tiles, then the first KPI of each other metric (never the same label twice).
- **Breakup:** each other metric as a panel: name, caption and colour key, its figure, its own 8 quarters. Two panels use the
  chart as drawn; with three (Install base) the charts are drawn narrower (`X3G.cw` 600 for those builds only) at the same type size.
- **Service** has one metric, so its own slide is the area slide.
- Left out: a metric outside the profile, held only in part, not on file, or not chosen. With none left, or if anything fails,
  the earlier native area slide is drawn (for example P-008's Service, which has no cases on file).
- Entrance: the header animates as on the metric slide; the panels rise in turn. Tooltip cards work on every panel mark.

## Checks

`verify_present_workflow.py` PASS; `verify_ex3_save.py`, `verify_tooltip_toggle.py` findings []. `preview_tooltip_cards.py` on the
three brief decks: 669 marks hovered, 0 problems. `preview_daylight.py --depth=brief` 0 flags on P-002, P-101, three accounts,
five accounts and APJ (the check now counts the new panels). Live with motion on: enters and settles, arrow keys work, and a full
deck opened afterwards in the same page is unchanged (19 slides, chart width 848, chapter dividers kept). No page errors.
Not rerun: the full suite, the brief layer's older focused checks, print.

## Open, for review

- The native alert presets that pointed at an area row (`row:<metric>`) have no row to point at on the new slide.
- The drill-down button opens the lead metric's tab.
- The lead metric's own breakup (for example "What do they buy?") is not on the area slide.
- P-008 Service falls back to the earlier area slide, which carries an older text overflow.
- Evidence: `out/shots/present-area-slides-all-decks.png`.
