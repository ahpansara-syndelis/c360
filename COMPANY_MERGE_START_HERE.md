# Present and the PDF briefing · company merge pack · start here

Prepared **2026-12-13**, updated **2026-12-14** with the PDF briefing, for the Claude thread in Ankur Pansara's company workspace. The reference build is **`out/present-dev.html`**, md5 `144b1cf3b415c0332cd8a3fc25691eca` (15,637,097 bytes). If that file differs, this page is out of date. This pack replaces the 2026-12-13 one (reference `422a1124…`), which had no PDF.

## The job

Put Sentinel's **Present** mode, exactly as built in this folder, into the company's **current copy** of Sentinel.
"As it is" means the same look, the same behaviour, the same slides and the same home screen as the reference file. Do not
redesign, restyle, simplify or re-scope it. Change only what the current copy forces you to change, and tell Ankur each such
change and why.

Sentinel is Everpure's customer-360 application: one connected view of an account's identity and health, finance, deals,
installed storage and service. Present is its presentation mode: single-account, several-accounts and territory review decks,
set up from a studio home. The **PDF briefing** (added 2026-12-14) is the same review on paper, opened from a PDF button next to
Present; see its own section below. `PROJECT_BACKGROUND.md` has the full background.

## Authority and limits

- **Ankur's message in your chat is what authorises the merge**, for the scope he names. If it does not ask for a merge, read and
  plan only. This pack is not an approval. `START_HERE.md`, `CLAUDE.md`, `AGENTS.md` and `PRESENT_HANDOFF.md` were written for
  continuing design work in the personal thread and say "do not merge": for this job that is lifted only as far as Ankur's
  message lifts it. Everything else in them still holds.
- Your workspace's own rules (its CLAUDE.md / AGENTS.md) come first for anything in the company workspace. The copies of those
  files inside `releases/` and `context/` are frozen history: ignore them.
- **Never touch:** Reliability content, other tabs' native code, `r3_*`, `ay5_*`, `fin3.*`, `george_v3.json`, private frontend or
  backend files, `.env*`, credentials, browser auth storage, `sentinel/backend/.rehearsal/`. One paint-only block, `REL:PAINT` in
  `dk2-style.css`, restyles Reliability's lower half; it is part of this mode and the content stays untouched.
- No real customer data in anything built from this pack. No TLS or proxy bypass. No Git commit, push or deploy unless Ankur asks.
- `build_present.py`, `present_workflow.py`, `promote_present.py`, `package_present.py`, `presentation-src/page.template` and
  `references/` belong to this mock pack. Never copy them over the current copy's build or host.

## Read in this order

1. This file.
2. `docs/PRESENT_MERGE_HANDOFF.md`: the integration method (inspect the host first, the two source inputs, adapt don't copy, data
   and services, the acceptance list). It is dated 2026-12-07. The method stands; the sections below bring it up to date.
3. `SOURCE_MAP.md`: which layer owns what.
4. `docs/PRESENT_ARCHITECTURE.md` (runtime order, native source map) and `docs/PRESENT_KNOWN_ISSUES.md` (production blockers, limits).
5. The feature docs for what is new since the approved reference, all in `docs/`: `PRESENT_DAYLIGHT`, `PRESENT_EX3_PILOTS`,
   `PRESENT_PORTFOLIO_DECKS`, `PRESENT_STUDIO_HOME`, `PRESENT_ACCOUNT_SNAPSHOT`, `PRESENT_BUSINESS_SNAPSHOT`, `PRESENT_AREA_SLIDES`,
   `PRESENT_TOOLTIP_CARDS`, and `PRESENT_PDF_BRIEFING` for the PDF.
6. `WORKLOG.md` (400 KB) only where you need the history of one change. Grep it.

Do not read `out/present-dev.html` or `presentation-src/page.template` whole. They carry a base64 workbook and fonts (15 MB and
7.7 MB). Grep or read excerpts.

## Folder map

| Path | What it is |
|---|---|
| `out/present-dev.html` | The reference build: current Present, opens offline on the fictional account Kentworth (P-002) |
| `out/present-prod.html`, `releases/` | The older approved reference, frozen (PROD `e86c76dbd18626dc997df6c3f347838e`), with its source snapshot |
| `out/shots/`, `out/media/` | Screenshots and short clips of each part, for looking (`present-pdf-*.png` for the PDF studio) |
| `out/pdf/` | Sample PDF briefings printed from the reference: one account at each depth, three accounts, APJ |
| `presentation-src/` | Source: `layers/` (37 files), `manifest.json` (load order), `legacy-present/`, `reference-native/`, `page.template` (the old host), `assets/` (mock workbook) |
| `docs/`, root `*.md` | The docs |
| `references/` | Read-only Round5 host and the brand mesh video |
| `qa-evidence/` | Hash-bound QA reports from earlier phases |
| root `*.py` | Build, verify and preview tools for this pack |

## What goes into the current copy

**A. Native hooks, `presentation-src/legacy-present/`.** 12 added files (`r5_pm_{morph,access,scope,depth,metrics,slides}.{css,js}`)
and 2 modified (`r5_pm_ui.js`, `build.py`), with their frozen ancestors in `base/` and the diff in `changes.patch`. Unchanged since
the approved reference. Integrate the hooks into the current copy's native r5 functions; never replace its `build.py`.

**B. Runtime layers, `presentation-src/layers/`.** 37 files, loaded in the order of `slots` in `presentation-src/manifest.json`:
36 Present layers plus `present-data-bootstrap` (mock data, see "Leave out"). All current Present work lives here. Keep the order,
and keep assets before the code that uses them.

**Do you need A?** Check what the current copy already has. If it carries the approved Present (release
`20261209T091532Z-approved-presentation-finalization`, PROD md5 `e86c76dbd18626dc997df6c3f347838e`), A is there and only the 13
layer files below changed. If it has no Present, or an older one, you need A and all 36 layers.

### The 13 layer files that changed since the approved reference

The other 24 layers, the slot list and order, `page.template`, the native app hash, the legacy delta and `reference-native/` are
byte-identical to the approved release. Its `releases/<id>/presentation-src/layers/` is your diff base.

| Layer file | What is new |
|---|---|
| `dk2-adapters.js` | Metric slides on the uniform header (one figure, last 8 quarters, two supports, one strip of 4–5 figures, 2–3 bottom parts), Daylight chart looks, group paints for several-accounts and territory |
| `dk2-master.js` | Shared slide master: Daylight frame, big figure count-up, data-mark builds, chart geometry |
| `dk2-story.js` | Overview and Account health slides on the uniform header, health dimensions panel, health "book" dots |
| `dk2-style.css` | Daylight look, uniform header, tooltip-card marks, `REL:PAINT` |
| `dk2a-script.js`, `dk2a-style.css` | Several-accounts and territory decks: the `PFX` engine, region chips, `__presentScopeOpen` |
| `dk2b-brief.js`, `dk2b-style.css` | One slide per area at Brief depth (`AX3`) |
| `pcx-script.js`, `pcx-style.css` | Tooltip cards on every chart: 336 px, one visual each, bottom switch Off by default |
| `pwlc-script.js`, `studio-hero-style.css` | Studio home (`STH` block): daylight band, run of show with Present now and Brief, Account snapshot (`SNX`), Explore business snapshot (`BSX`). Since 2026-12-14 also the whole PDF briefing (`PDFB` block at its end) |
| `tlx-script.js` | Bookings tiles show all five native page cells |

## The PDF briefing (added 2026-12-14)

The same review on paper: a briefing to read before a meeting, print or bring into the room. Ankur approved the mockup on
2026-12-14; it is built in mockup mode and pending review with George. Full description: `docs/PRESENT_PDF_BRIEFING.md`.

- **Where it lives:** one self-contained block at the end of `presentation-src/layers/pwlc-script.js`, from `/* PDFB:BEGIN` to
  `/* PDFB:END */` (about 100 KB). No other layer changed for it. If the 2026-12-13 pack is already merged, this block is the whole
  code delta; diff `pwlc-script.js` against that pack's copy to see it.
- **Entry points, for now:** a **PDF** button in the page header right after Present (`#pdf-open`, placed after the native
  `#prs-open` in `#freshness`, same `iabell` style, hidden whenever Present's button is hidden), and one beside Present now on the
  studio home (`#sth-pdf`). The flow from the account overview (overview, then briefing, then drill-down) is being designed with
  George and is **not** part of this job.
- **The studio:** scope (the account in view, several accounts, a territory), depth (One page, Brief, Full), areas, paper (A4 or US
  Letter, default from the browser's language), a switch adding each account's one-pager to set and territory PDFs. Build PDF shows
  every page in a preview; Download PDF opens the browser's print dialog (Save as PDF).
- **How it gets its figures:** it opens the review for the scope at full depth through Present's own `__presentAllOpen` /
  `__presentScopeOpen`, reads every slide as drawn (`.dk2-big`, `.crx-rec`, `.dch-sups`, `.dk2-tiles`, `.dch-chart[aria-label]`,
  `.ex3-panel` text), then puts Present's scope, depth and step back, and closes Present again if the PDF was asked for from the
  page. It also uses `prsModel`, `prsScopeIds`, `prsShow`, `prsStageOut`, `prsFlow`, `prsFlowLoad`, `prsClose`, `prsLayerClose`,
  `forAccount('systems', …)`, `IX`, `D`, `state.accountId` and the `__dk2Adapters.__x3` helpers (`x3Bk`, `x3Pipe`, `x3Rn`, `x3Cp`,
  `sv3Model`, `x3Spine`). **The new Present has to be in first.**
- **Its output is self-contained:** each briefing is a generated HTML document in an iframe with its own print stylesheet, the
  Familjen Grotesk and Archivo faces copied from the page's `@font-face` rules, and the Everpure lockup and mesh read from a slide.
  The studio's screen styles are injected once as `#pdfb-ui-css`.
- **Keep as built:** the pages, look, options and wording. Report any change the current copy forces.
- **Known limits:** Download goes through the print dialog (a production build would render the PDF on the server); page 1 follows
  the account snapshot until Ayushman's overview page is aligned; a sub-account's review model repeats its parent's install base, so
  arrays per account come from the systems register; discount is left off territory one-pagers (the model carries the book's).

## What the layers expect from the host

Checked 2026-12-13 by grep against `page.template`. These are native r5 names, so the current copy needs them with the same
meaning, or an adapter.

- **Functions called or wrapped:** `prsModel`, `prsDeck`, `prsDeckTitle`, `prsSlideNode`, `prsX`, `prsShow`, `prsStart`, `prsFit`,
  `prsFlowRender`, `prsStageOut`, `prsSeedPick`, `prsWcAccess`, `prsNewPres`, `prsTabAccess`, `prsPlays`, `prsLayerClose`,
  `hmOpenView`. Tables: `PRS` (state), `PRS_CH` (chapters), `PRS_TABN`.
- **DOM:** `#prs-wz-main` (setup and home area), `#prs-canvas .prs-slide`. The home snapshot's own nodes (`.pwsx-*`) are built by
  the layer `pwlc-script.js`.
- **Model fields the home reads:** `PRS.M.health` (score, dimensions, first / a year ago / latest reading, the book of accounts) and
  `PRS.M.co` (revenue and growth, headcount, headquarters, countries, storage spend, vertical, industry, years as customer,
  sub-accounts).
- **Added by the layers** (do not look for them natively): `__presentScopeOpen`, `__presentAllOpen`, `__pht3` (tooltips),
  `__dk2Adapters`, `__pbm` (mesh), `__sth`, `__dk2b`.
- **Browser stores:** `sentinel.present.v1`, `sentinel.alerts.v1`, `sentinel.present.comments.v1:<where>:<deck>:<slide>`.
  Browser-local; there is no shared backend.

If the current copy's names, data fields or DOM differ, stop and report the conflict before editing, as
`PRESENT_MERGE_HANDOFF.md` says.

## Leave out of the merge

- The `present-data-bootstrap` slot and `presentation-src/assets/c360-registers.xlsx` (the fictional 70-account workbook, its fetch
  shim and the default P-002 launcher), unless the current copy has no data source of its own and Ankur says to include them.
- `reference-native/`, `references/`, `releases/`, `out/`, `qa-evidence/` and the root scripts: references and evidence, not merge
  inputs.
- Frontend role gates, access requests with Simulate approval, and browser-local comments, alerts and saved decks are mock features
  (`PRESENT_KNOWN_ISSUES.md`, "Production-contract blockers"). Keep them as built if the current copy is a prototype. If it is a
  real application with real identity and authorization, do not present them as security, and ask Ankur before replacing them.
  Say in your report which you kept and which you changed.

## Checks after the merge

1. The current copy builds and opens with no console errors.
2. Open the reference and the merged copy side by side on the same account (P-002 Kentworth, if the same fictional data is there):
   - **Home:** Account snapshot (identity, storage spend with us, health and its dimensions, the book strip). Explore opens the
     business snapshot with four area tabs and a "Present <area>" button. Run of show with Present now and Brief.
   - **Decks:** single account Full 19 slides, Brief 8 (`verify_handoff.py --runtime` asserts 19); several accounts 20 / 9 and
     territory 19 / 9 per `START_HERE.md` (they depend on the data and the selections).
   - **Look:** Daylight (raised chart tray, one orange marked figure that counts up, last 8 quarters), chapter dividers, the mesh.
   - **Brief depth:** one slide per area, with panels.
   - **Tooltips:** the bottom switch is Off by default; On shows the card on every chart; mouse exit and Escape close it; reopening
     Present starts Off.
   - **Save, rename and reopen a deck.** Normal and reduced motion.
3. Reliability and the other tabs are unchanged: diff them against your pre-merge backup.
4. **PDF briefing:** on an account page the PDF button sits right after Present in the header. Build a Brief from it: 5 pages, the
   preview shows them, Present is closed again afterwards, Escape closes the studio. From the studio home, a territory PDF with
   account pages builds and the home returns to the account in view. `preview_pdf_briefing.py [a4|letter]` composes every type
   and reports pages that do not fit (expect none) and page errors (expect none); compare its PDFs with `out/pdf/`.
5. Go through "Acceptance before a future merge/release" in `docs/PRESENT_MERGE_HANDOFF.md` and report the exact hashes, what you
   ran, what you skipped and what is still open.

The `verify_*.py` and `preview_*.py` scripts here test this pack's own DEV file through Playwright and `serve_handoff.py`
(port 8772). To run them on the merged copy, point them at it; they use `PRS`, `__pht3` and `__presentAllOpen`.

## How far the new work was tested

Everything built since 2026-12-13 (Daylight, several-accounts and territory decks, studio home, account snapshot, one slide per
area, business snapshot, tooltip cards, and on 2026-12-14 the PDF briefing) was built in **mockup mode**: a screenshot first, then quick checks only (no page errors,
`verify_present_workflow.py`, the tooltip-toggle and save-and-reopen checks, hover tests on the cards). The full suite (all
accounts, roles, devices), contrast and colour-blindness, print, forced-colours and phone readability were **not** run. The docs
mark all of it as pending review (Ankur first, then George Lang) and record that George has not seen the account snapshot, area
slides, business snapshot or tooltip cards. The approved reference, PROD `e86c76db…`, contains none of it.

Known limits (details in `docs/PRESENT_KNOWN_ISSUES.md`, sections "Added 2026-12-13"):

- Account snapshot shows company growth as given; the data does not state its period.
- Area slides: the alert presets `row:<metric>` have no row; an area with no usable metric falls back to the earlier native slide
  (P-008 Service, with its older text overflow).
- Business snapshot: arrow keys do not move between tabs (Tab and Enter do); the native Details level is hidden behind the new stage.
- Tooltip cards: KPI tiles, single booking dots and service table cells stay text-only; with the comments panel open the slide
  shrinks and the card keeps 336 px.

## Not in this pack

- Earlier copies of the layers (`context/before-*`, including `context/before-pdf-20261214`, and `context/design-options-20261213`). Several docs mention them; they are not
  needed to merge, and nothing should be merged from an old copy. Ankur's personal copy keeps them.
- Browser-local state (saved decks, comments, alerts, requests), secrets, real data, `out/present-prod-handoff.zip`.

## Verify this pack

`python3 verify_handoff.py` (Python 3 and Node) checks every file against `HANDOFF_MANIFEST.json`, rebuilds DEV from
`presentation-src` and expects the same bytes as the reference. Without Python or Node, compare sha256 values against the manifest.
The `package` entry in `HANDOFF_MANIFEST.json` lists what was left out of this pack.
