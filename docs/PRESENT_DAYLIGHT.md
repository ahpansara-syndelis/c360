# Present · Daylight (2026-12-13)

Built as DEV `c24953c67b1e6b047ffe090d6d8b54ad`; the current DEV is `422a1124ca00412cbb55d5c8d14be95e`, which adds the tooltip cards (`PRESENT_TOOLTIP_CARDS.md`), the several-accounts and territory decks (`PRESENT_PORTFOLIO_DECKS.md`), the studio home (`PRESENT_STUDIO_HOME.md`) and the Reliability repaint. Mockup mode, pending review by the user and then George. PROD
`e86c76dbd18626dc997df6c3f347838e` is unchanged. Nothing was promoted, released, merged or committed to git.

## What this is

The user liked the uniform slide structure (one big number, an 8-quarter chart, two supporting numbers, 4-5 KPI figures, a
2-3 part breakup) but not its look. He was shown three directions for the Bookings slide
(`context/design-options-20261213/`) and chose **A, Daylight**, asking for the company mesh and its load animation to stay
and for a richer, modern finish. Daylight is now built into the real deck: all 13 full-account slides, plus the shared parts
of the brief, several-accounts and territory decks.

Structure, content, order, figures and data are the uniform header's (`docs/PRESENT_EX3_PILOTS.md`). Daylight changes paint,
scale and zone heights only. Evidence: `out/shots/present-daylight-all-slides.png`, `out/media/present-daylight-motion.mp4`
(animation clock stepped at 40 ms; not wall-clock or FPS evidence).

## The slide (box px, 1760 x 990)

| Zone | Before | Daylight |
|---|---|---|
| Title / subtitle | 90 (700 50 px) / 150 (26 px) | 82 (600 46 px) / 134 (22 px) |
| Lead: figure, chart, supports | 204-344 (140 tall) | **184-408 (224 tall)**; columns unchanged: figure 0-352, chart 392-1240, supports 1280-1568 |
| Period line | 348 | 414 |
| KPI figures | 372-492, separate plates with icons | **440-540, one raised strip**, hairlines between figures, no icons |
| Breakup | 512-910 (398 tall) | **560-910 (350 tall)** |
| Band | Whisper tint, 432, hard edge | same Balanced A tint, deeper behind the mesh corner, fading out downward |

`DCH = { v: 2, band: 432, leadW: 600, leadH: 140, low: 350, x3H: 224 }` in `dk2-master.js`. Slides carry the class `dlx`
beside `dch-slide`; every Daylight rule hangs off it, so removing the class restores the previous look.

- **Big figure**: Archivo 600, sized by its length (`data-dlx-big` = l 122 px, m 106, s 90, xs 74) so the longest
  (`$550.5M`, `1,012 PB`) stay inside the 352 column. Set at build, so thumbnails and print agree.
- **Primary chart** (`x3Q12`, 848 x 224): stands on a raised glass tray (`.dch-chart`). Columns are 50 px, rounded, with a
  gloss line and a soft shadow. A single-series column for the marked quarter is orange with its figure on a pill; the tinted
  window, quiet runs said once and Today (now a dashed ink line, which stops above a figure it would cross) are as before.
- **Supports**: two rows of 112, Archivo 600 42 px values; a long note wraps to two lines.
- **KPI strip**: title 15 px, value Archivo 600 32 px, note 13.5 px. Six figures (brief and aggregate slides) use a tighter
  figure and a two-line note. Titles get a capital first letter.
- **Numbers** everywhere in the lead, strip and breakup are Archivo (already embedded); words stay in Familjen Grotesk.

## Paint

One set of gradients, defined once for the page in `#dlx-defs` (appended to `document.body` by `x3Defs`, never inside a
slide). `x3Fill` / `x3Sw` / `x3Grad` map the chart palette to them, so every `x3Col` / `x3HBar` mark and every key swatch
wears the same paint:

| Role | Gradient |
|---|---|
| Series (was `#006BA2` / `#4F8DBD`) | `#7DBBF2` to `#2B7FD9` |
| The one marked figure | `#FFA466` to `#FF6A1F` |
| Second series, pale (was `#B6D0E3`) | `#CFE2F6` to `#A6C9EE` |
| Free / empty (was `#DCE9F2`) | `#E9F1F9` to `#D6E5F4` |
| Petrol, good, warn, bad, sage, cyan | lighter top to the palette colour (meaning unchanged) |

Older HTML marks are repainted in CSS only (same data, same order): the Lifetime value bridge (revenue blue, costs cool
grey, Net orange because it is the slide's figure), Renewals and aggregate composition bands (colour read from each
segment's own style; warm neutrals become the deck's cool neutral), Deals stage columns, days-in-stage bars and diverging
won/lost bars, Fleet family bars, Capacity meters, the Service category table (deck type instead of mono) and the
Lifecycle line and area. Bookings type colours in the size field are now `#2B7FD9` Expansion, `#0FB5A0` Renewal,
`#F0A31C` New to product (validated for colour-vision separation in the options round).

**Reliability's breakup is not repainted** (protected content); it only moved to the new zone.

## Motion

- The **company mesh** keeps its Cell Form geometry and the approved Clean build (`pbm-script.js`, about 1.1 s on open
  and on each normal slide change). Daylight did not change it; the band's corner is deeper so the cells read more clearly.
- The **big figure counts up** while its chart builds (`countUp` in `dk2-master.js`). It is owned by the same jobs and
  cleanups as every other mark: `finish()`, rapid keys, Replay, reduced motion and print show the exact final text at once.
  (Counting was off before; it was in the plan the user was sent for this round.)
- **Header columns rise in time order** (55 ms apart), each figure and pill landing after its column.
- The **KPI strip arrives as one plate** with its period line; figures follow inside it.
- Repainted HTML bars still grow from their paint planes (checked on Renewals, Lifetime value, Pipeline, Fleet, Win/loss).

Measured on P-002 (headless, not a device certification): everything settles in about 1.2 s; `__dk2.jobs()` returns to 0.

## Per slide: what changed in the breakup

| Slide | Change |
|---|---|
| Bookings | Rebuilt for 350: families as a 16 px bar over a 6 px bar for the year before, a change column with an up/down mark; the size field as rounded squares with the strip's average marked on the same scale |
| Lifetime value | Bridge floor 250 so the model notes fit; repainted |
| Lifecycle, Capacity | Panels refitted to 350 (unit field 186 tall, running total, row heights 42) |
| Fleet | Lists refitted (rows from 304), gradient bars |
| Service | Table rows 39, note at 326; deck type |
| Renewals, Pipeline, Pricing, Win/loss, Account health, Overview | Paint and type only |
| Reliability | Unchanged content; see fixes |

## Fixes found on the way (all present before Daylight)

1. **Reliability on a small fleet** (P-004): the native key wrapped into a narrow column across the KPI strip. The field now
   keeps 640 px and the key is laid out two by two. CSS in `dk2-style.css`; native nodes untouched.
2. **Thin pipeline** (P-004, P-006, P-009): the tab's own panel repeated the big number in the breakup. The repeat is hidden;
   the open-deals ledger takes the deck's type.
3. **Small Renewals** (P-007, P-105): the tab's quarter cards repeated the header chart's quarters. Hidden; the status band
   uses the full width.
4. **Small-account Bookings** (P-101, P-105): the adopted body lacks the strip classes, so header rules written against the
   full class chain did not reach it. Daylight's Bookings rules now need only `.bpx-slide.dch-slide.dlx`.
5. **The layout check itself**: the first checker compared SVG text only (HTML text had no width or height and was
   skipped). `preview_daylight.py` measures HTML text with Range extents. Items 1-3 were found once this was fixed.

## Code

- `presentation-src/layers/dk2-master.js`: `DCH`, the `dlx` class and `dlxBig`, `countUp`, time-ordered header columns
  with their figures, the strip as one plate in `partsOf`, `.ddl-vb` added to the paint-plane marks.
- `presentation-src/layers/dk2-adapters.js`: `x3Defs`, `X3PG`, `x3Sw`, `x3Grad`, `x3Fill`, `x3RR`, `x3Col`, `x3HBar`,
  `x3Q12` (224 tall), Bookings breakup, refits in `clvxFall`, `iz3Quant`, `iz3Register`, `sv3Chart`, Lifecycle, Capacity.
- `presentation-src/layers/dk2-style.css`: the `dlx · Daylight` block and the blocks after it (appended; nothing above
  them was edited).
- `preview_daylight.py` (new, root): the mockup-mode layout check.
- Not touched: `page.template`, native tab code, `pbm-*`, `pdc-*`, PROD, releases, references.

## Checks on this build (mockup mode)

- `verify_present_workflow.py` PASS; `verify_tooltip_toggle.py` and `verify_ex3_save.py` findings [] errors [].
- `preview_daylight.py` on P-002, P-006, P-007, P-001, P-004, P-009, P-101, P-105, P-112: 0 flags, no page errors.
  Several-accounts and territory decks (full and brief): 0 flags. Brief account deck: no collisions; its four area slides are
  not on the uniform header (never converted), so the 8-quarter rule does not apply to them.
- Motion sampled live on Overview, Lifetime value, Bookings, Pipeline, Lifecycle, Service: counts, builds in order, settles,
  Replay rebuilds, rapid keys and reduced motion are immediate.
- Tooltips: Off by default; On shows the compact card on a header column and on a KPI figure.

## Not done

- The full QA suite was not rerun. `verify_ex3_pilots.py` still expects the pilot headers and needs updating;
  `verify_motion_tooltips.py` keeps its nine earlier findings.
- Contrast, print, forced-colours and narrow-width passes were not repeated for the new paint.
- Brief, several-accounts and territory slides take the shared parts (tray, strip, type, bands) but keep their older header
  charts; they are not on the 8-quarter spine.
- Reliability's breakup keeps its older flat paint (protected).
- Open from before: Capacity mixes two bases (history, all sites 1,012 PB; tiles, reporting arrays 899 PB); Service shows
  530 open cases where round5's tab shows 8.

## Going back

`context/before-daylight-20261213/` holds the layers and state of DEV `a1b91b68f7a23b53a3b150357d0da81b` (uniform
header, 8 quarters). Copy its `layers/*` over `presentation-src/layers/`, run `python3 build_present.py`, and the
build is that DEV again. The user's folder has that file as `archive/present-dev-20261213-before-daylight.html`.
