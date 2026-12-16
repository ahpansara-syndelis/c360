# Tooltip cards on every chart

Built as DEV `14ecd8bd51689fa8454e0be4b8c7ac61`; the current DEV is `422a1124ca00412cbb55d5c8d14be95e` (adds the Account snapshot, `PRESENT_ACCOUNT_SNAPSHOT.md`). 2026-12-13, mockup mode, pending review by the user and then George. PROD `e86c76dbd18626dc997df6c3f347838e` unchanged.
Earlier layers: `context/before-tooltips-20261213/` (DEV `580c2029186572d5ca19505d05917f0f`).

## What was asked, and what was decided

The user: enhance the tooltip so that on hover every chart shows relevant information "be it in text or visual or combination",
and so that it functions properly (appears on hover, leaves, right place, right size), in every mode: single account, several
accounts, territory, one slide per metric or the brief. He was shown the new card on three real charts
(`out/shots/present-tooltip-cards-proposal.png`) and answered:

- **Roll it out** to every chart in the three decks, full and brief.
- **Tooltips stay Off when a presentation opens.** The switch in the bottom bar turns them on. Do not change this default.

The card is larger than the compact one of 2026-12-10 (336 px against 310, a 28 px figure against 18). That is his approval of the
proposal sheet, not a return to the rejected text-heavy card: one visual, one line of note, at most three facts.

## The card

One `aside#pht3-tooltip` portalled to `PRS.root` (so it works in full screen). Engine: the `pht3` block in
`presentation-src/layers/pcx-script.js`; look: the `PHT4:BEGIN…END` block in `pcx-style.css`.

Top to bottom: a wash in the chapter's tint (from the slide's `data-pdc-domain`), a colour chip when the mark has a colour, the
mark's name, what kind of thing it is (Quarter, Account, Region, Array…), the figure in Archivo, one line of note, **one visual**,
up to three facts, and a one-line foot ("As of … · source"). A caret points at the mark. Moving to a neighbour glides the card;
leaving fades it. The card never takes the pointer (`pointer-events: none`), so marks under it stay reachable.

## What each kind of mark shows

| Mark | Visual on the card |
|---|---|
| Header chart, a quarter (single account) | the 8 quarters as mini columns, this one lit; Pricing: net against list; Win/loss: won and lost; Capacity and others with parts: the parts of that quarter |
| Header chart, a quarter (several accounts, territory) | that quarter split by account or region, with shares |
| Big number and the two supports | the 8 quarters behind the figure |
| Breakup row for an account or a region | its own 8 quarters in its colour, or its place on a 0–100 scale |
| Composition row (product family, severity, stage…) | split by account or region |
| Win/loss rows | won and lost |
| Reliability rows and key | kept, missed, not reporting |
| Capacity rows, arrays | used of usable |
| Largest open deals | its share of the open pipeline |
| "Who are they?" rows | our share of the account's storage spend |
| Account health, a dot in the book | where that account sits on 0–100, with the account in view marked |
| A bare figure with comparable neighbours | up to five neighbours side by side |
| KPI tiles, single booking dots, service table cells | text only: the figure, its note, its facts (no honest picture to add) |

Sentences that are already on the slide in full (company priorities, risks, the closing limits) have **no card**: it would only
repeat them. They are tagged `data-pht-none` and are not keyboard stops.

## How a mark states its visual

`data-ex3-viz` (JSON) beside the existing `data-dk2-name`, `data-dk2-value`, `data-dk2-part`, `data-ex3-facts` (≤3), `data-ex3-note`.
Set through `x3Id(o, name, value, facts, note, part, focus, viz)` in `dk2-adapters.js`, or by the row builders of the aggregate
engine (`cmpPanel`, `stackPanel`, `listPanel` in the `PFX` block of `dk2a-script.js`).

- `trend`: `{k:'trend', at, hot, cap, c?, pts:[{l, fy, v, t, cur}]}`
- `split`: `{k:'split', cap, parts:[{n, v, t, c, on?}]}`
- `meter`: `{k:'meter', cap, v, hi, lt, rt, c?, hide?}`; `scale`: `{k:'scale', v, hi, was, wasL, c, cap}`
- `pair`: `{k:'pair', cap, rows:[{n, v, t, c?, on?}]}`

`hide` lists fact keys the visual already states; a split's part names are dropped from the facts.

For marks with no `data-ex3-viz`, `detail()` derives one **only when the reading is certain**: a percentage becomes a meter;
facts in one unit that add up to the figure (±1.2%) become a split; "a of b" a meter; the big number takes the lead chart's trace;
a bare figure takes its comparable siblings. Nothing is estimated or invented; when no reading is certain the card is text.

## Placement and behaviour

- Geometry from the mark's `.ex3-hit` when it has one. Tall narrow marks (columns): the card stands beside the column, right
  first, else left. Rows: above or below, at the pointer. Narrow marks centre the card on the mark.
- Clamped inside the stage (clear of the comments panel) and the window; at most 430 px tall.
- Keyboard: every mark that has a card is a Tab stop and shows the same card on focus; Escape closes it without leaving the stage.
- Off by default; On persists across slides within the presentation; a hover with the switch off shows nothing.

## Found and fixed while testing

- **A real hover gap.** The collaboration layer's floating Alert button for a hovered column lay over the next column, so the
  card vanished there. The button now tucks inside the hovered column (icon only) and the card stands clear of it.
- **Empty stops.** Overview's priorities and risks and the closing limits showed a card that repeated the sentence, and chart
  frames were Tab stops with nothing to show. They are no longer stops (`prune()` in the engine).
- **Pricing quarter note** reworded ("Counts in the headline figure · 1 − net ÷ list").
- **Check helper.** `__presentScopeOpen` called with a deck already on stage sat out the page's whole boot deadline (about two
  minutes) before switching decks. It now steps back to the studio first. The user path through the setup steps was never
  affected (three accounts open in 0.1 s after Start).

## Checks on this build

- `preview_tooltip_cards.py` (new, the hover test): six decks, **1,934 marks hovered, 0 problems** (single account 487, three
  accounts 406, APJ 504; briefs 184, 176, 177). Also clean at 1280×720, 1366×768 with five accounts, 1920×1080.
- Pointer swept in 5 px steps along six header charts and breakups with motion on: the card never missing or lagging.
- Keyboard: eight slides tabbed through; every stop on a mark shows a card inside the view. Full screen, 390 and 820 wide: inside the view.
- The real path: single-account presentation, back to the studio, three accounts, Start, switch on, hover: works.
- `verify_present_workflow.py` PASS; `verify_tooltip_toggle.py`, `verify_tooltip_pointer_paths.py`, `verify_breakdown_tooltips.py`,
  `verify_ex3_save.py` findings []; `preview_daylight.py` 0 flags on P-002, three accounts and APJ; no page errors.
- Two older checks were brought up to date: `verify_tooltip_pointer_paths.py` (the card is 336 px and is not a hover target) and
  `verify_breakdown_tooltips.py` (aggregate deck counts 19/8 and 18/8, `data-pht-none`, the native-register wording in the
  single-account deck only).

Not rerun: the full suite. **Superseded, need rewriting if this card is approved:** `preview_compact_tooltips.py` (asserts the
310 px card and its old wording) and `verify_motion_tooltips.py` (already carried nine known findings).

## Open, for review

- With the comments panel open the slide is drawn smaller and the card keeps its size, so it covers more of the slide.
- KPI tiles, single booking dots and service table cells are text cards.
- A card beside a column covers the columns to its right while it is open (the pointer passes through it).
- The default stays Off: George will not see any of this unless the switch is turned on.
- Evidence: `out/shots/present-tooltip-cards-all-modes.png`, `out/media/present-tooltip-cards.mp4` (real time, about 50 s; the pointer is drawn for the film).
