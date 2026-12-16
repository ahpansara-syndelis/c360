# Present setup header

## Current decision (2026-12-07): original header restored, only the surface changed. Accepted in the9Dec checkpoint; earlier evidence below retains its original hash

The user approved this correction ("go ahead"). An independent review found the original header was better than the masthead, ledger and art rounds: the open horizontal rail with the question on the left and the guidance on the right.

- DEV `out/present-dev.html` md5 **4321c74eeb322bf3cb23d028142f8095**. PROD 351eb5ab and its release are unchanged.
- URL: http://127.0.0.1:8772/present-dev.html?quick#a/P-002 (welcome, then New presentation).
- Source: canonical `presentation-src/layers/pcfr-script.js` and `pcfr-style.css` were restored byte-for-byte from `out/archive/before-config-header-20261207/` (sha256 80eb28eb… / 5e12f463…, the approved connected and refined horizontal flow). One small override is appended to the end of `pcfr-style.css`:
  `.prs.pcfr .pcfg-head { background:linear-gradient(180deg, #FBFEFF 0%, #EEF9FE 52%, #E1F5FD 100%); box-shadow:inset 0 -1px 0 rgba(117,141,153,.34); }`
  That is a near-white to pale-cyan wash with a fine blue-grey (slate) foot hairline. Nothing else changed: the open rail, the 32px question, the guidance on the right, the step states, the values and their placement, spacing, the body and the footer. `pcfg-*`, `pwlc`, the template, `source-round5` and PROD are untouched. The masthead, ledger, plate and art code is not kept.
- The change is visually subtle on purpose: the approved scope was the fill and the foot rule only.
- The versions this replaced are archived in `out/archive/before-config-restore-20261207/`.
- Sheets: `out/shots/present-config-restored-compare-2x.png` (the original refined Scope shot next to the restored one) and `out/shots/present-config-restored-steps-2x.png`.
- QA: `python3 preview_config_restore.py` gave findings [] and errors [] (`qa-evidence/config-restored.json`).
  - At 1440, the header, rail, question, body, footer, primary button and rail-step rects equal the original run (`qa-evidence/present-config-refined-verification.json`) within 1px: header [61,87,1318,165], rails at x 97, 517 and 937, y 103, width 406. The same holds at 1280 and 390 for the window, header, rail and footer.
  - Type is the original: question 32px/500, note 14px, rail label 14px, value 12px, marker 10.5px, 2px bars. There are no masthead, ledger or art nodes.
  - The rest is as before: 1→2→3→2→1 and rail jumps with choices and focus kept; the deck strip shows 17 full and 9 brief with no CLV, Pricing or Reliability; the quiet metric toggle keeps focus; Start is disabled with nothing chosen. The request form preselects the metric, needs a reason, shows "Request recorded" and does not unlock.
  - SDM single/full started 17 slides and portfolio/brief 9. Setup returns, the quick deck and the welcome still work, keyboard and reduced motion are instant, and there are no page errors or NaN.
  - Skipped: 83/70, full roles and PROD.

## History of the rounds set aside (kept for the record)

**Status: superseded by the Current decision above.** Then-latest DEV `out/present-dev.html` md5 b71355b7e9ca81af4509e5f81fc36bc5 (the horizontal rail restored; see the last section). Earlier rounds: 2b40999e (vertical ledger) and 452854c1 (surface). PROD 351eb5ab is unchanged.
URL: http://127.0.0.1:8772/present-dev.html?quick#a/P-002 (welcome, then New presentation).
Sheets: `out/shots/present-config-header-compare-2x.png` (PROD's previous header next to DEV, Scope step, full window) and `out/shots/present-config-header-steps-2x.png` (all three steps).
Evidence: `qa-evidence/config-header.json` (from `python3 preview_config_header.py`).

Files changed: canonical `presentation-src/layers/pcfr-style.css` and `pcfr-script.js` only. `pcfg-*`, the manifest, the template and the native source are unchanged. The previous files are in `out/archive/before-config-header-20261207/`.

## Three weaknesses in the previous header

1. It used generic wizard grammar. Three equal top bars with small numbered dots, then a 32px question below them, made two unrelated strips. Nothing tied where you are to what you are being asked.
2. The progress said little. The bars changed colour, and each step value was a 12px ellipsised line under its label. The current step had no shape of its own.
3. There was no masthead context. The header never said what was being made or how current the data was. The question was small for a 1320px window, and the note sat in a separate block.

## Before / After / Why

| Before | After | Why |
| --- | --- | --- |
| Rail across the top, then a 32px question, then the note in a separate right-hand column | One masthead: on the left, a single context line, the native question at 48px (42px below 1180px, 30px on a phone) and its note under it at 14.5px. On the right, the step ledger. Header height is still 166px | One reading order: what is being made, then the question, then how to answer it. The question gets display scale without making the header taller, and Scope, Depth and Metrics look the same |
| No context | `New presentation · Internal · Registers as of 18 Aug 2026`, from native fields only: the saved title if there is one, `PRS.aud`, `prsDay(M.T)`. No account name, because the ledger's Scope row has it | Says what is being made, for which room and how fresh the data is, in one line, without repeating the account |
| Three equal bars with 24px dots and 12px values | Ledger rows `01 Scope / 02 Depth / 03 Metrics`, each with its label on the left and its native value on the right (`Kentworth Biosciences`, `One slide per metric`, `4 areas · 8 metrics`). A row shows its value only once that step has been reached, as before | Reads like a dossier contents list. The values are pcfg's own expressions, so under the DEV demo policy Metrics says 8 metrics, the same as the footer |
| Bars recoloured | One white card behind the current row (a shared element, translateY 200ms ease-out) and a petrol line through the markers that fills to the current step (scaleY 200ms). Done steps show a check, the current marker is filled, later markers are outlined | Visible progress: the card and the line move together, and the rows never move or resize |
| Question swapped instantly | With a pointer, the new question and note fade in place (opacity and 4px, 180ms) | Continuity inside the same fixed region. Keyboard and reduced motion are instant (`data-pcfr-input`, reduced-motion media), using no pcfg animation classes |
| Hover underlined the label | Hover gives the row a faint white tint (fine pointers only); pressing shrinks the marker to .92; focus shows a 2px petrol ring | Clear states without decoration |

Left out on purpose: a Cell Form corner. The ledger takes the header's right edge, so any corner art would sit behind the rail, which the brief rules out. No new sidebar, ornament or dark surface. The body (Focus lens, Focus depth, Chapter folios) and the footer deck map are unchanged; the full-window sheets show them.

## Checked (`preview_config_header.py`, DEV, sales.dm demo policy, Kentworth P-002 plus P-008)

- Welcome, then New presentation, Scope, Depth, Metrics, back to Depth, back to Scope, and rail jumps. The header (`[61,87,1318,166]` at 1440), rail, question, body and footer rects are identical at every step, and the primary button's right edge stays put. Choices and focus are kept. There is one masthead, one context line and one card, and the card sits on the current row.
- The question is 48px and not cut off; the note is not clamped. The ledger values equal the native ones (8 metrics). Rows not yet reached are empty on the first visit.
- The deck strip equals the native deck: 17 full, 9 brief, 16 after the quiet Bookings toggle (focus kept on Bookings), with no CLV, Pricing or Reliability. Start is disabled with nothing chosen.
- Request form: Reliability is preselected, Send stays disabled until a reason is given, then "Request recorded". The pick is unchanged, Reliability stays locked, three rows remain locked, and the window does not move.
- Native starts: single/full 17 and portfolio/brief 9. Quick territory/brief 9. Replay and next slide work. Setup returns to Metrics with choices kept. The welcome is unchanged.
- 1440, 1280 and 390: no overlap, clipping or truncation, and the header has the same height on all three steps (at 390 it stacks to 196px). Keyboard and reduced motion are instant. No page or console errors, and no null/undefined/NaN.
- Skipped: the 83/70 sweep, `verify_present_workflow.py`, PROD verify, and P-010.

## Surface round (user clarification, 2026-12-07)

The user said: "vertical progress rail was good; just plain color in header wasn't looking good." The layout is kept exactly: the vertical ledger, the 48px question, the context line, the native values and the 166px header. At 1440 and 1280 the ledger rows, header, body and footer rects match the 2b build to the pixel. Only the header's surface changed, in `pcfr-style.css` and `pcfr-script.js`. The previous files are in `out/archive/before-config-surface-20261207/`.

| Before (2b) | After | Why |
| --- | --- | --- |
| One flat Whisper wash (sky .36 to .26) | A layered face: white base, Whisper rising from .14 at the text to .36 toward the ledger, a white sheen fading from the top, a white top hairline and the existing petrol hairline at the foot | Depth and direction without a dark colour or a heavy shadow; the text sits on the lightest part |
| No brand surface | The template Cell Form: the six `__DK2_ASSETS.mesh.planes` paths unchanged, one uniform scale (0.7 × the band's std k), translate only, Whisper-filled cells (.42), no strokes, no new shapes, no mirroring. It sits in the gutter between the text and the ledger (from 640px, with a plain fade over its first 26%), so two of the lattice's three-way forks (56/53/54 and 54/52) sit on the mid-line. It ends under the ledger's plate and is hidden below 1240px | A recognisable brand surface in otherwise empty space, kept off every line of text |
| The ledger sat on the wash | The same ledger on its own opaque near-white plate (white mixed with 10% Whisper, a 1px petrol ring at .10 and a soft 10px shadow), drawn as a pseudo-element 8px outside the list, so the rows and line do not move | No cell can pass under a marker, the progress line or a label |

Provenance: the same path data and the same white-and-Whisper Cell Form vocabulary as the slides' band (`dk2-master.js` `mesh()`) and the welcome health pane (`pwlc` `cellForm()`). The one correction after the first sheet: at std k only one fork showed in the gutter, which read as a single curve. The tile now uses 0.7 × k with Whisper cells.

Checked (`python3 preview_config_header.py`, evidence `qa-evidence/config-surface.json`, DEV 452854c1): all header, ledger and request checks above still pass. The ledger rows and the header, body and footer rects at 1440 and 1280 equal 2b. There is exactly one Cell Form (planes 51 to 56, scale 0.7 × std k, no strokes) and it ends under the plate. No text glyph reaches the art (the text ends at 639px against art from 701px at 1440, and 611 against 673 at 1280). Contrast on the face: context line 5.3, question 16.5, note 6.7 (AA). At 390 there is no art and no plate. Keyboard and reduced motion are instant, with no new motion. SDM 17/9 starts, Setup return, quick deck, welcome, no errors or NaN. Skipped: 83/70, palette, full roles, `verify_present_workflow.py`, PROD.

## Orientation corrected (user, 2026-12-07): horizontal rail restored. This is the current state

The user corrected himself: "sorry I meant horizontal were looking good progress rail." The vertical ledger is gone. Scope, Depth and Metrics run across the top of the header again, built from the same pcfg nodes, state, validation, focus and values. The surface and the question typography are kept. Only `pcfr-style.css` and `pcfr-script.js` changed; the previous files are in `out/archive/before-config-horizontal-20261207/`.

- Rail: three equal steps in one row (all markers at the same y). Each has a 2px progress bar on top, filled for the steps reached and full for the current one (220ms). Markers show native 01/02/03 or a check, the current one filled. Label on the left, native value on the right. One white card moves horizontally to the current step (200ms). The rail sits on its own opaque near-white plate. On phones the three steps stay in one row with labels that wrap and values hidden.
- Under the rail: the 48px question and its 14.5px note, as before.
- The context line ("New presentation · Internal · Registers as of …") now shows **on phones only**. On desktop it would have sat on the art, so it is hidden there.
- Surface: the same layered white / Whisper face. The Cell Form uses the same six `__DK2_ASSETS.mesh.planes` paths at the band's own scale (std k 0.058), translate only, Whisper .42 fills, no strokes. Its top band (plane 54's rounded top edge between the 56/54 and 54/55 gaps) hangs from the rail plate's foot, right of the question, with a plain left-edge fade.
- **Height change:** the header goes from 166 to 172px (+6) at 1440 and 1280, so the body is 546 instead of 552 at 1440 and 446 instead of 452 at 1280. At 390 the header is 218px. The footer does not move.
- Limitation: the horizontal rail leaves only a short, wide strip below it for the art (about 115 × 700px). At the band's scale the lattice there reads as one or two large cells with a diagonal gap, not a full cluster of forks. At a smaller scale the gaps become hairlines. The first try in this round, a mid-band crop, read as a stripe; one correction moved it to the tile's top band.

Checked (`python3 preview_config_header.py`, evidence `qa-evidence/config-horizontal.json`, DEV b71355b7). The rail is horizontal at all three steps, the marker y values are equal, and the white card sits on the current step after Scope→Depth→Metrics, Back twice and rail jumps. Native values match, including "4 areas · 8 metrics", and the shell and footer are stable across steps. Choices, focus and validation are kept; Start is disabled with nothing chosen; the request form records with a reason and never unlocks. One Cell Form (planes 51 to 56, std k, no strokes) starts at the plate's foot, and the text never reaches it. Contrast passes AA (question 16.5, note 6.7). 1440, 1280 and 390 have no overlap, clipping or sideways scroll. Keyboard and reduced motion are instant. SDM starts are 17 full and 9 brief, Setup returns, and there are no errors or NaN. Skipped: 83/70, full suites, PROD.
