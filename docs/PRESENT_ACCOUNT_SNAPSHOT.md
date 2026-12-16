# Account snapshot on the studio home

Built as DEV `c1c106813b683fe72e4ffa6a95fc3e31`; the current DEV is `422a1124ca00412cbb55d5c8d14be95e` (adds the area slides, `PRESENT_AREA_SLIDES.md`). 2026-12-13, mockup mode, pending review by the user and then George. PROD `e86c76dbd18626dc997df6c3f347838e` unchanged.
Earlier layers: `context/before-snapshot-20261213/` (DEV `14ecd8bd51689fa8454e0be4b8c7ac61`).

## What was asked

The user liked the first home screen but said the Account snapshot had not been improved. He approved a mockup drawn on the real
page (`out/shots/present-account-snapshot-proposal.png`) and chose to keep the four business figures behind "Explore business snapshot".

## What it shows now

Source: the `SNX` part of the `STH` block (`pwlc-script.js`, styles in `studio-hero-style.css`; working copies `sth.js`, `sth.css`).
It dresses the native snapshot after it renders; the native nodes stay in the DOM, hidden, and show again if this cannot be drawn.

- **Identity:** the name, one line about the company (vertical and industry, headquarters, countries, people), then Segment,
  Customer since with years, Sub-accounts and Revenue with growth (`M.co`). Industry moved into the line.
- **Storage spend with us:** our share of the account's storage spend as a bar, with both amounts (the same figures as the
  Overview slide's "Who are they?").
- **Account health:** the stated score; its three readings on record (first, a year ago, now); every check as a pip, by
  dimension, filled when passing; hovering or focusing a dimension lists its checks with what was observed (`M.health.last.dims`);
  the 48 accounts of the book on a 0–100 line with this account marked, and a hover that counts the accounts at a score.
- **Entrance** (not with reduced motion, not on a quiet redraw): pips fill in turn, the trend draws, the dots drop, the spend bar grows, the score counts up.

Not drawn for a customer audience, for a set or a territory in view, or when the health panel is locked or has no score: the native snapshot shows.

## Checks

Live on P-002, P-008, P-004, P-101 at 1600 wide and on P-002 at 1280, 820 and 390: nothing outside the panel, no page-wide
overflow, no page errors. Driven live with motion on: entrance runs and settles, Explore opens and closes with the snapshot
intact, keyboard focus opens a dimension, Present now still opens 19 slides. `verify_present_workflow.py` PASS;
`verify_tooltip_toggle.py`, `verify_ex3_save.py` findings []. Not rerun: the full suite, the welcome's older focused checks.

## Open, for review

- "growth" is the company profile's growth field as given; its period is not stated in the data.
- The health score is also in the run of show at the top of the home.
- Passing and not passing are told apart by filled against hollow, in one blue; no red or green.
- Evidence: `out/shots/present-account-snapshot.png`.
