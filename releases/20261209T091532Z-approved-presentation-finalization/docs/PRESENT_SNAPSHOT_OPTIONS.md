# Present · approved Dossier account snapshot

Updated 2026-12-09. **Status: Dossier and its hero accepted, with availability-only metric lists and local reason-based requests. Included in the approved finalization checkpoint; see state/release records for current PROD. Historical versions below retain their original hashes.**

## Current state · Dossier locked; availability lists + DEV demo access policy (DEV 933bb4aad01a0d61cfdb29b40ac75033)

**Current access behavior (accepted as part of the9Dec checkpoint; earlier bullets remain historical):** Your access now keeps only the native count heading ("8 of 11 metrics are open to you." for Sales · District manager) and two lists, **Available** and **Locked**, with one **Request access** button. The native area-card grid (`.prs-wc-acg`), blue role lead, "on request" legend/footer and Simulate approval are gone; the Dossier above carries the domain numbers. A **DEV prototype demo policy** locks Pricing and Reliability for Sales · District manager beside native CLV (8 of 11, not 10 of 11). This is not a company RBAC change; current local checkpoint keeps the labelled demo policy. Native19/19/18 counts are historical; final default counts are16/17/16 full after What moved is removed. Requests open a reason form, are recorded in this browser only, never delivered and never unlock. The snapshot's "Request in Your access" link now focuses that one button. Details, guards and checks: [`PRESENT_ACCESS_REQUESTS.md`](PRESENT_ACCESS_REQUESTS.md). Evidence: `qa-evidence/metric-access.json`; sheets `out/shots/present-metric-access-2x.png`, `out/shots/present-metric-request-states-2x.png`.

### Previous state (DEV 5e4e654b9c56092467eb83e9fbbfc732, historical for the access bullets)

- The Review layout selector is gone. Dossier is fixed, and any old `pwsx-layout` value saved in the browser is ignored. The Ledger and Focus code stays as history; neither can be selected.
- Level 1 hero: a white slab with two light panes.
  - Left pane: the account. Text-initials monogram, "Account snapshot", the account name at 56 px, then the native firmographics from `M.co`: Segment, Industry, Sub-accounts, and Customer since. Customer since is `prsMon(M.co.since)` = Jul 2018; `co.since` matches the account's `first_purchase`, 2018-07-23.
  - Right pane: the native score 55 / 100 at 120 px (96 px on a phone), with its label and as-of date, on Whisper (white 78% over #7CD8FC). The native captions run at 15 px: "Ahead of 21% of 48 accounts" and "22 checks · 10 not passing". The template Cell Form lattice sits in the corner, drawn from the exact `__DK2_ASSETS.mesh.planes` path data with the slides' white-78% cells and a left-edge fade.
  - Not added: a gauge, a verdict, a count-up, a dark surface, a logo, or any new health calculation.
- First-entry reveal: on the first welcome render only, the left pane's three blocks rise in turn (240 ms each, up to 60 ms delay), then the health pane (260 ms) and the lattice fade (260 ms). It never replays on Explore or Back. It is still for keyboard and reduced motion. The score is the correct text from the first frame.
- Explore, domain cards/detail numbers, setup and stage are unchanged. Native Your access counts, open metric chips, locked metrics, area cards and request controls are retained. Only `.prs-acp-foot > span` (the copied team/role: CLV-on-request sentence) is omitted. Detail links again scroll/focus the native Your access area without changing selection. CLV remains locked/on request; requests also remain in native Metrics setup. Snapshot customer-room filtering remains unchanged.
- Current access-restoration checks: one native access panel and area-card group,10open chips and10of11count, CLV blocked/request dialog intact, only the copied role-summary span absent; snapshot access link preserves selections and health55. Evidence: qa-evidence/welcome-access-restored.json. The broader block-removal/canonical checks target the previous f9acc5c3 build and remain historical.
- Check this round with `python3 preview_snapshot_options.py --hero`; results go to `qa-evidence/snapshot-options.json` under `hero`. The default mode still clicks the removed selector, so it is historical evidence for the earlier hashes only.

## Before the choice (historical)

**Status then: experiment, review pending.** DEV only; PROD (`351eb5abaaa218d867ed8de6a7561f1b`) and the immutable release are unchanged.
This file does not change `PRESENT_PRODUCT.md`; nothing here is approved product behaviour until the user picks a layout.

## What it is

- **Level 1 · Account.** Account name and context, led by the native **Account health 55 / 100** (`PRS.M.health.score`, Overview score, as of the registers' date) and its two native captions (`prsHead('health')`: "Ahead of 21% of 48 accounts", "22 checks · 10 not passing"). One action: **Explore business snapshot**. The hint says the four areas are read from their own tabs and are **not parts of the health score** (it is the Overview's six-dimension model). No verdict, no domain scores, no contribution percentages.
- **Level 2 · Business snapshot.** Finance, Deals, Install base, Service: icon, the figure the area's tab leads with (`prsWzFig`, unchanged from the approved welcome), measure, basis/period, source tab. Health and account stay visible.
- **Level 3 · One area, in place.** Up to two native lines of the lead metric (`prsPanelFig(..).lines`, full access only) plus the area's other open metrics (figure + native caption), at most five facts, each with its window and source tab. The lead figure is not repeated. Locked tabs are named only; a fully locked area offers an explicit **Request in Your access** link (the native card, scrolled and focused).

## Concepts explored (13, curated)

| # | Concept | Spatial / drill behaviour | Strength | Risk | Decision |
|---|---|---|---|---|---|
| 1 | **Dossier** | Four plates in a row; the chosen area opens a full-width dossier under the row (dense grid keeps the row whole; on a phone it lands under the plate) | Keeps the approved plate design; all four leads + health visible at L3; detail gets full width | Pushes Your access down; DOM vs visual order differs on phones | **Finalist · default** |
| 2 | **Ledger** | One list of four rows; the chosen row opens in place (accordion), facts on the same right edge as the lead figures | Calmest, densest, Bloomberg-like alignment; best phone behaviour | Long rows feel empty at 1440; less "presentation" feel | **Finalist** |
| 3 | **Focus** | A joined strip of four; choosing an area turns the strip into a rail beside a focus pane | Strong master–detail model, fast switching, app-like | Layout jump L2→L3; rail duplicates the leads in small type; highest CSS cost | **Finalist** |
| 4 | Domain tabs under health | L2 is a tablist; each panel holds the lead and expands to L3 | Familiar | Hides three of four leads; tabs-in-a-welcome | Rejected |
| 5 | Breadcrumb zoom | One surface swaps content per level | Maximum decluttering | Loses the other leads at L3; feels like navigation away | Rejected |
| 6 | Miller columns | Account → areas → facts as columns | Whole path visible | Width-hungry at 1280; collapses badly at 390 | Rejected |
| 7 | Expanding bento | Chosen plate grows to 2–3 columns, others shrink | Visual drama | Reflow jank; generic bento; text moves while reading | Rejected |
| 8 | Side sheet | L3 slides in from the right over the welcome | Familiar | Covers context; modal by another name | Rejected |
| 9 | Health-centred radial / orbit | Areas around the score | Memorable | Gimmicky, tiny radial labels, implies health composition | Rejected |
| 10 | Card flip / stack | Plate flips to its back for L3 | Playful | Hides the lead, motion-heavy, a11y cost | Rejected |
| 11 | Narrative sentence | L1 a sentence whose phrases expand | Editorial | Hard to scan; numbers buried | Rejected |
| 12 | Tree-grid table | L2 a table; rows expand into metric sub-rows | Dense, exact | Heavy ARIA tree-grid; reads as a report, not a welcome | Folded into Ledger |
| 13 | Window-grouped timeline | Facts grouped by As of / last 12 / next 12 | Makes periods explicit | Breaks the area hierarchy the user asked for | Rejected (windows kept as labels instead) |

Evaluated on clarity, context preservation, decluttering, premium feel, keyboard/phone, cost. The three finalists differ in information architecture (separate plates + shared detail region / single list + in-place disclosure / strip + persistent rail), not in border colour.

**Recommendation: Dossier** — it keeps the approved four-plate Level 2 intact, keeps health and all four leads visible at Level 3, and gives the facts full width; on a phone the dossier lands directly under the chosen plate. Selection pending the user's choice.

Independent visual review of the three-option sheet also preferred Dossier: the middle level stays explicit and the detail has room. No clipping/overlap was visible. Follow-up polish after selection: balance small booking-count/prior-period facts against the larger renewal figure, strengthen caption readability, and revisit generous empty account-header space. Focus is more compact but demotes domain leads in its rail; Ledger pushes sibling domains below the expanded row. This is a review of the pictured internal state, not unseen interaction/data certification.

## Native fact trace (Kentworth P-002, District manager, as of 18 Aug 2026)

| Area (lead at L2) | Level 3 facts shown | Native source |
|---|---|---|
| Finance ($55.2M net bookings, last 12 months) | 162 bookings · last 12 months; $24.9M the 12 months before (+122%) · prior 12 months; $9.1M renewals due · next 12 months (92 renewals · 40 within 90 days); CLV named as outside access | `prsPanelFig('bk').lines[0..1]`, `prsPanelFig('rn')` |
| Deals ($16.6M open pipeline) | 9 open deals; Next renewal closes 11 Nov; 56% decided bids won; 42% discount off list, every booking | `pipe.lines`, `wl`, `pr` |
| Install base (1,780 arrays installed) | 122 with support lapsed; 444 reach end of life by FY28; 399 arrays whose support ends within 12 months; 43% usable capacity used; 76% licenses kept every promise | `fleet.lines`, `lc`, `cp`, `rel` |
| Service (14 open escalations) | The oldest open 491 days; 5 Sev 1 cases open; 698 cases opened, last 90 days; 3.8 / 5 case satisfaction, last 12 months | `esc.lines`, `cases`, `cx` |

Roles: Technical manager sees Deals as **open renewals** with the native partial line "2 deals · next closes 11 Nov" (`prsHead('pipe', M, 'part')`), never the 9-deal or $16.6M full figures; Win/loss and Pricing named only. Finance analyst: Install base and Service locked (names + request state, no numbers in text, title or ARIA). Customer room: internal-only tabs (CLV, Pipeline, Win/loss, Pricing; native `PRS_EX` `cust:false`) drop out of Level 2 and Level 3 alike: Deals reads "Internal only · Customer room" with no figure in text/title/ARIA, Finance keeps its allowed Bookings lead; health shows no score. This covers the snapshot only, not the native Your access panel or any production security. Missing health: "No score on record"; zero stays 0. Thin Beacon P-010 shows fewer facts, native zero (0% bids won) kept, nothing invented.

## Controls and behaviour

- Review selector (dashed, "Review layout · Dossier / Ledger / Focus"): local review aid in the welcome only, never in the stage; remembered per browser (`localStorage pwsx-layout`, wrapped in try/catch). Palette A/B/C stays on the native `__pdc` controls; the snapshot follows it.
- Triggers are buttons with `aria-expanded` / `aria-controls`; L3 is a `region` labelled by its heading; breadcrumb "Account snapshot / Business snapshot / Area", **Back to areas**, and **Collapse business snapshot**. Enter/Space open; **Esc steps back one level** (L3→L2→L1, via a `prsBack` wrapper) with focus returned to the control that opened it; a further Esc is the native Back.
- One state (layout, level, area) shared by the three layouts: switching layout keeps the level and area; a new account, role, room or portfolio resets to Level 1. Returning from the deck keeps the state.
- Facts are cached per model × role × room × access signature (a request approval recomputes). No off-screen tab render, no workbook reload.
- Motion: pointer-opened content rises 6 px / fades in 200–220 ms (plates staggered 20 ms); an area switch cross-fades 180 ms; no motion for keyboard or reduced motion; no count-up, loops or bounce. Numbers are final on the first frame.
- Not built: optional "View full tab" leaf link.

## Files

- Source: `presentation-src/layers/pwlc-script.js`, `pwlc-style.css` (prefix `pwsx-`; manifest and template unchanged). Previous files and DEV page archived in `out/archive/before-snapshot-options-2026-12-07/`.
- Verifier: `python3 preview_snapshot_options.py` → `qa-evidence/snapshot-options.json` (DEV hash bound), sheets `out/shots/present-snapshot-options-2x.png`, `out/shots/present-snapshot-levels-2x.png`.

## QA scope (focused, not a sweep)

Checked: real clicks L1→L2→Finance→Deals→Install base→Service→Back→crumbs→L1 in all three layouts; identical L3 facts across layouts; every L3 figure/line equals a native `prsPanelFig` figure/line, lead not repeated, 1–5 facts; DM/TM/FA/SE × three layouts leak scan (text, title, ARIA); missing/zero/customer health; customer Level 3; keyboard Enter/Tab/Space/Esc/Esc with focus; reduced motion; layout switching (state kept, no duplicate ids/snapshots/listeners); palette B/C/A; 1440/1280/390 overflow/clipping/overlap; Present-wide null/undefined/NaN scan; pick/depth unchanged; native Scope→Depth→Metrics→Start (19 slides, no review UI on stage)→Setup→welcome; PROD and 110 release files unchanged; only the two pwlc sources differ from PROD's sources.
Skipped: 70/83-account sweep, the other 11 roles, a pending request inside Level 3, video, "View full tab". Any source change invalidates this DEV QA.
Customer-room fix (DEV a4e7c8d0e36d6cfc311f13210ac5f03f): Level 2 leads now apply the same native customer exclusion as Level 3. Re-checked by `python3 preview_snapshot_options.py --customer` (customer snapshot in all three layouts for DM, Dossier for Finance lead; internal leads/leaves identical to the prior run; one Scope→Depth→Metrics→Start 19→Setup→welcome flow). The wider checks above (keyboard, reduced motion, roles, palette, geometry, P-010) ran on prior DEV 2adf48ffade5e52ac3449b1ba56b1fe6; only `read()` changed since, CSS unchanged.
