# Multi-account and territory decks on the uniform slide

Built as DEV `580c2029186572d5ca19505d05917f0f`; the current DEV is `422a1124ca00412cbb55d5c8d14be95e` (adds the tooltip cards, `PRESENT_TOOLTIP_CARDS.md`). 2026-12-13, mockup mode, pending review by the user and then George. PROD `e86c76dbd18626dc997df6c3f347838e` unchanged.
Earlier layers: `context/before-portfolio-20261213/` (DEV `c24953c67b1e6b047ffe090d6d8b54ad`).

## What was asked

The user, after approving the single-account Daylight deck: build the same for **several accounts** (2, 3, 4, 5 or more chosen
together) and for a **territory** (a whole theatre such as APJ, several regions together such as India + Australia, or one region),
covering Overview, Account health, Lifetime value, Bookings, Renewals, Pipeline, Pricing, Win/loss, Fleet, Lifecycle, Capacity,
Reliability and Service. Different visuals are expected, the format is not: title, one big number, a primary chart, two supports,
4–5 KPIs, then the breakup.

## What an aggregate slide is now

Every one of the 13 slides is composed by the `PFX` engine (inside `presentation-src/layers/dk2a-script.js`, between
`PFX:BEGIN` and `PFX:END`; its styles are the `pfx ·` block in `dk2a-style.css`). It runs through the same master as the
single-account deck (story family), so the zones, the mesh build, the count-up, mark motion, tooltips (Off by default) and
Replay are the shared ones.

- **One grouping on every slide.** Several accounts: by account. A territory inside one region: by account. A territory across
  regions: by region. Groups are ordered by bookings weight and keep their colour and place on every slide
  (`#2B7FD9 #0FB5A0 #F0A31C #E0607E #7A6CE0`, a sixth in neutral `#A7B4BF`); past six, the smallest fold into one neutral group
  ("3 other accounts"). The colour key sits at the right of the period line. The palette was run through the dataviz validator;
  every figure also carries a label or a table row, so colour is never the only carrier.
- **Lead chart.** 8 fiscal quarters (the next 8 for Renewals, Pipeline and Lifecycle), each column the groups stacked in their
  colours. A ratio or a score cannot be stacked, so Account health, Pricing and Win/loss draw one series (Win/loss: won and lost).
- **Breakup.** Accounts or one region: a wide comparison (name, 8-quarter spark, the measure as a bar or a 0–100 track, up to
  four figures) and one composition panel. A territory across regions: three panels: the regions, the five largest accounts,
  the composition. Every selected account or region keeps its row on every slide; with nothing on record the row says so.
- **Rows grow with the room**: two accounts get tall rows and larger sparks; five get compact ones.

| Slide | Big number | Lead chart | Right-hand panel |
|---|---|---|---|
| Overview | Bookings, last 12 months | bookings by quarter | who they are (company profile, our share of storage spend) or, by region, accounts by vertical |
| Account health | average score | average per quarter (the current quarter is each account's stated score) | share of each dimension's checks that pass |
| Lifetime value | modelled lifetime value | value at each quarter end | realised, contracted, expected |
| Bookings | last 8 quarters | bookings by quarter | what they buy (product family) |
| Renewals | due in the next 12 months | renewal events due by quarter | where the next 12 months stand |
| Open pipeline | open pipeline | by expected close quarter | the largest open deals |
| Pricing | discount off list, last 4 quarters | discount by quarter, value-weighted | discount by product family |
| Win/loss | win rate, last 8 quarters | decided bids, won and lost | loss reasons on record |
| Installed base | arrays installed | arrays at each quarter end | what is installed (family) |
| Lifecycle | arrays ending support, next 12 months | when support ends | where support stands |
| Capacity | usable capacity | usable capacity at each quarter end | how full the arrays are |
| Reliability | licences that kept every promise | outages and disruptive events | how the promises went |
| Service | cases open now | cases opened by quarter | open cases by severity |

## Where the figures come from

Each member account's own review model and registers, added up (sums; ratios are value-weighted; health is the average with the
median beside it). This supersedes ADR 0013 ("native aggregate strings only") for these slides, at the user's request; the note is
in the code comment. Spot checks: an account's rows in the combined Pricing slide equal its own Pricing tab (Kentworth: 1,794
rows, 41.89% all records; 234 bookings and 41.59% in the window). If a topic cannot be built, the slide falls back to the older
adapter.

## Territory scope

The host knew one theatre or one region. `sc.rgs` adds several regions of a theatre: on Step 1 the region chips are a
multi-select (a chip toggles; "All of <theatre>" clears; choosing every region is the whole theatre). The name reads
"APJ · India + ANZ". The fixture has no Australia region: ANZ stands in for it.

## Sequence

Aggregate decks open with Overview and Account health, then the areas. The two older portfolio slides (Where the book sits, What
needs a look) are covered by those two and are no longer in new decks; a saved deck that lists them still plays them. Full decks
are one slide shorter than before (several accounts 19, a full-theatre territory 19, the default EMEA · France 18); briefs are 8.
`verify_present_workflow.py` carries the new counts for a page with `__pfxBoot`.

## Thin selections

India alone has no bookings in 8 quarters. The Overview then leads with what is ahead (renewals due in the next 12 months, by
quarter) and says so under the figure; KPIs come from whatever is on record (usable capacity, win rate, discount) so the strip
always holds five. A territory of six or more accounts shows how much the three largest hold as its second support.

## Brief decks

Overview and Account health are the new slides. The four area slides remain the older chapter summaries (as in a single-account
brief), now in the same account colours (`prsPtCol` is wrapped while an aggregate deck is open).

## Checks on this build

`preview_daylight.py --scope-json='{...}'` (new option; opens any scope): 0 flags and no page errors on two, three, five and eight
accounts, three thin accounts, APJ, India + ANZ, India alone, EMEA and Americas. Motion on a three-account deck and on APJ: jobs
run and settle to 0, the mesh builds, the count-up ends on the stated figure, Replay rebuilds, six rapid keys land on one slide.
The region multi-select was driven in the live wizard through to the stage. `verify_present_workflow.py` PASS;
`verify_tooltip_toggle.py` and `verify_ex3_save.py` findings []. Not rerun: the full suite, contrast, print, forced colours.

## Open, for review

- The whole direction (stacked columns by account or region, the three-panel territory breakup, the colours) is the first cut.
- Brief decks: the four area slides are not on the uniform format.
- The slide count changed (see Sequence); the cover's agenda is the host's own and still lists the five chapters.
- Evidence: `out/shots/present-multi-account-deck.png`, `present-territory-deck-apj.png`, `present-territory-deck-india-anz.png`,
  `out/media/present-studio-territory-motion.mp4` (real time, 53 s).
