# PDF briefing

DEV `144b1cf3b415c0332cd8a3fc25691eca`, 2026-12-14, mockup mode, pending review by the user and then George. PROD
`e86c76dbd18626dc997df6c3f347838e` unchanged. Earlier layers: `context/before-pdf-20261214/` (DEV `422a1124ca00412cbb55d5c8d14be95e`).

## What was asked

The user, after Present: a PDF for people in a hurry who want the account on paper, to read before a meeting, print and
bring into the room. Configured like a presentation (single account, several accounts, a territory; summarised or detailed;
which areas), and as strong in design as Present. Paper has no hover, so nothing may depend on it and no chart may be too
small to read. A three-page mockup (account briefing, Finance at brief depth, APJ territory) was approved on 2026-12-14, with
three depths (One page, Brief, Full) and, for several accounts or a territory, a switch that adds each account's one-pager
(on by default). Ayushman's updated overview page was not received; page 1 follows the account snapshot's health layout.

## How to open it

For now (the overview-to-briefing flow is for the George review): a **PDF** button in the page header right after Present
(`#pdf-open`, mirrors `#prs-open`'s visibility), and one beside Present now on the studio home (`#sth-pdf`). From the header the
studio opens over the page, and Present is closed again after a build; from the studio home it is one of Present's own layers
(Escape and Tab behave as in any Present panel). `window.__pdfb.open()` opens it from the console.

- **Scope**: the account in view, several accounts (checklist, up to 8), or a territory (theatre chips, then all of it, one
  region or several).
- **Depth**: One page (the briefing, or the summary page of a set or territory); Brief (adds a page for each area); Full (adds
  account health and a page for every metric).
- **Areas**: Finance, Deals, Install base, Service (Brief and Full). Account health and the business figures are always in.
- **Paper**: A4 or US Letter, chosen from the browser's language (Letter for en-US, en-CA, es-MX), switchable.
- **Account pages**: for a set or a territory, each account's one-page briefing after the summary pages (default on).
- **Build PDF** composes the pages into the preview (about 4 s for an account, 8 s for APJ with 12 account pages);
  **Download PDF** opens the browser's print dialog (Save as PDF or a printer). Changing a choice marks the preview stale.

## The pages

| Page | What is on it |
|---|---|
| Account briefing (page 1) | Band with the Everpure lockup and mesh; name, segment, place, id. Opening paragraph from the review's own health sentence plus bookings, renewals and pipeline. Account health: score, its 8 quarter ends, the six dimensions as pills, where it sits among 48 accounts. What the checks found: not passing and passing, each with the check's own reading. The business: six figures with 8-quarter sparks, five more figures. Side column: company, storage spend with us, relationship, team, stated priorities |
| Area page (Brief) | The area's lead metric in full (figure, 8 quarters with every value printed, six figures), its breakdown (Finance: what they buy; Deals: the largest open deals; Install base: where the capacity sits; Service: open cases by severity and category), then the area's other metrics as panels |
| Account health (Full) | Score, its quarters, book position, then all checks by dimension with state, reading and what each check measures |
| Metric page (Full) | One per metric: figure and claim, 8 quarters, up to eight figures, quarter by quarter, the metric's breakdown where it has one (product families, capacity by product line, estate age, open deals, decided bids, renewal outcomes, cases) |
| Territory or set summary | Opening paragraph, the review's own six figures for the whole selection, where the bookings sit (largest five), account health spread with the lowest scores and largest falls, then one row an account. Over 14 rows (11 on Letter) the table continues on further pages |

Rules applied everywhere: every value is printed where it is read; empty quarters say "none"; the orange column is the last full
quarter (or the next one ahead); pills, marks and arrows carry meaning in black and white; type no smaller than about 6 pt;
pages fit their paper by tightening rhythm first and then dropping optional notes, never a figure (`data-opt`, the fit script
in the document); Sentinel reports and does not recommend, so sentences that only describe a slide's drawing are left out.

## Where the figures come from

- **The deck Present builds.** The composer opens the review for the scope at full depth and reads every slide as drawn: the
  lead figure, supports, KPI figures, chart description (the 8 values), claim and breakdown chart text. The PDF and Present
  therefore state the same numbers. The studio's scope, depth, step and selection are restored afterwards.
- **The review model** for health checks, company, team and the per-account rows and one-pagers of a set or territory
  (`prsModel` with `x3Bk`, `x3Pipe`, `x3Rn`, `x3Cp`, `sv3Model`).
- **Found on the way:** the review model of a sub-account repeats its parent's install base (1,780 arrays for every APJ
  account). Arrays per account are read from the systems register instead; APJ adds up to the review's 378. The same model's
  discount figure is the book's, so the one-pagers inside a territory leave discount out.

## Code

`presentation-src/layers/pwlc-script.js`, the `PDFB:BEGIN` to `PDFB:END` block at the end (reader, composer, paper layouts,
studio, entry). The print stylesheet and fonts travel inside each generated document; the studio's screen styles are injected
once as `#pdfb-ui-css`. Nothing else was edited. Going back: copy `context/before-pdf-20261214/layers/*` over
`presentation-src/layers/` and run `python3 build_present.py`.

## Checks (mockup mode)

`preview_pdf_briefing.py` composes one account (One page, Brief, Full), three accounts and APJ through the same `compose`
the studio uses, prints each to PDF and reports any page that does not fit: A4 and Letter, 0 overflowing pages, nothing cut,
no page errors. The studio was driven end to end (PDF button, Brief, territory, Escape back to the home, Present still opens
19 slides). `verify_present_workflow.py` PASS. Samples: `out/pdf/`. Not run: the full QA suite, contrast and forced colours on
the studio, printing on a physical printer.

## Open, for review

- Page 1 follows the account snapshot; align with Ayushman's overview page when it is shared.
- Download uses the browser's print dialog. A real product would render the PDF on the server for a direct download.
- Drill-down links or QR codes back to each Sentinel tab are not in yet (the flow is for the George review).
- Large territories: account one-pagers add one page each (about 0.3 s an account to compose).
