# Explore business snapshot: tabs and a stage

DEV `422a1124ca00412cbb55d5c8d14be95e`, 2026-12-13, mockup mode, pending review by the user and then George. PROD `e86c76dbd18626dc997df6c3f347838e` unchanged.
Earlier layers: `context/before-business-snapshot-20261213/` (DEV `a590983da0b0c1a0835bdfb44afdddeb`).

## What was asked and decided

The user: the Account snapshot improved, but Explore / Collapse business snapshot on the home had not been worked on. A first
mockup (cards with mini columns and a richer Details level) was declined ("try a different direction"). Three options were then
shown (`out/shots/present-business-snapshot-options.png`): A one board, B tabs and a stage, C colour tiles. He asked which was
recommended, was told B with the Present button, and said to go ahead.

## What it is now

`BSX` in the `STH` block (`pwlc-script.js`; styles under `BSX` in `studio-hero-style.css`; working copies `sth.js`, `sth.css`).

- **Tabs:** Finance, Deals, Install base, Service, each with its native label and figure, in its chapter tint. An area with
  nothing to draw is shown disabled.
- **Stage:** the chosen metric like its slide: label, figure, note, and its 8 quarters as columns with values (the lit column is
  the slide's, else the last complete quarter). Beside it, the area's other metrics with a small 8-quarter chart; pressing one
  puts it on the stage. Service has one metric, so its two supports stand beside it.
- **Present <area>:** starts the full deck at that area (it presses the run of show's own chapter line).
- **Data:** `bsData` builds each metric slide once per account, role and audience at full depth, never shows it, and reads its
  figure, caption, quarters and supports, so the figures are the deck's. About 0.9 s on first Explore, then cached.
- The native cards and Details level stay in the DOM, hidden; they show again if this cannot be drawn. Not drawn for a customer
  audience or a set/territory in view. The chosen area and metric are kept while the page is open.
- Motion: tabs and stage rise on Explore; columns grow on open and on every switch. None with reduced motion.

## Checks

Live with motion on: Explore, every tab, a metric onto the stage, Enter on a tab, collapse and reopen (area kept), Present
(19 slides, opens at the area's chapter). P-002, P-008 and P-101 at 1600 wide; P-002 at 1280, 820 and 390: nothing outside the
box, no page-wide overflow, no page errors. `verify_present_workflow.py` PASS; `verify_ex3_save.py`, `verify_tooltip_toggle.py`
findings []. Not rerun: the full suite, the welcome's older focused checks (they expect the native cards to be visible).

## Open, for review

- Arrow keys do not move between tabs: the page takes them first. Each tab is its own Tab stop (Enter or Space).
- One area at a time; the four lead figures remain on the tabs.
- The native Details level (text facts and its breadcrumb) is no longer reachable from the home.
- Evidence: `out/shots/present-business-snapshot.png`.
