# Present product guide

Updated 2026-12-09. Read `../README.md` first, then this guide and `PRESENT_KNOWN_ISSUES.md`.
Paths below are relative to the `present-gpt/` workspace unless stated otherwise.

## What this checkpoint is

Present turns the local Sentinel mockup's account registers into a review deck.
It supports setup, an audience stage, speaker notes, browser-local comments, and mock alerts.
The HTML contains fictional/demo data and frontend role simulation, not production authentication.

There are two canonical entrypoints under the new workflow:
- `out/present-dev.html`: working preview; future builds write DEV only.
- `out/present-prod.html`: LOCAL APPROVED/REFERENCE CHECKPOINT, frozen until explicit promotion approval.

Both initialize from `out/present-welcome.html`, verified MD5 `08dcd0b184181ae4b598042174ba8feb`.
The canonical builder embeds the same fictional native workbook via a narrowly scoped local GET fetch bootstrap.
This packaging transformation changes HTML hashes; the original app/layer code and source workbook are preserved.
Blocked-network file:// rendering, workbook SHA-256 parity, six-mode counts and representative interactions passed in `qa-evidence/workflow-latest.json`.
The initialization request authorizes the checkpoint; it does not approve every pending design option.
“Prod” is not a live deployment, secure application, or permission to merge into another workspace.
Use `presentation-state.json` and the release manifest to identify the actual current checkpoint.
Use the implemented workflow in README and `PRESENT_WORKFLOW.md`; read actual state/release records before running commands.
Older `out/present-*.html` files are historical candidates and evidence, not additional canonical entrypoints.

## User journey

1. Open the canonical page over the workspace's loopback HTTP server, on account P-002.
2. Welcome shows account context, **Account snapshot**, and **Your access**; Scope must not flash first.
3. Review the current profile, authorized areas, and mock access-request controls.
4. Open/Edit an existing record from Your presentations (All saved for the rest), or create a new presentation; no repeated New/Saved chooser.
5. **Scope** selects this account, a portfolio of accounts, or a theatre/region territory.
6. **Depth** selects Full or Brief using the existing Focus depth cards.
7. **Metrics** selects available areas/tabs using the existing Chapter folios and optional opening slides.
8. Continue/Back and the Scope–Depth–Metrics rail operate one persistent setup window.
9. Start opens the native computed deck; empty selection disables Start.
10. Setup returns from the stage with scope, depth, and selections retained; Back reaches welcome.

The footer's live deck map reads the deck that will actually play, grouped Opening / domains / Close.
It does not grant access or add locked CLV slides. It updates when depth or metrics change.
The map hides below 760 px; its deck title appears at 1360 px and above.
Setup reflows at phone width. The stage remains a scaled 1920×1080 slide, not phone reflow.
The floating review operator (quick scope/depth, Replay, Go to, colour selector) is removed. Its page APIs remain for tests/internal use.
The product header and native stage bottom toolbar remain, including prominent Save, Alerts and Comments. What moved is not offered or played.

## Welcome figures and access

The Account snapshot reads the first authorized native metric in each domain, not a separately invented KPI.
For District manager (`sales.dm`) on P-002, with registers as of **18 Aug 2026**:

| Plate | Native source | Figure | Basis |
|---|---|---:|---|
| Finance | Bookings tab | $55.2M net bookings | Last 12 months; 162 bookings |
| Deals | Pipeline tab | $16.6M open pipeline | As of date; 9 open deals |
| Install base | Fleet tab | 1,780 arrays installed | As of date; 122 support lapsed |
| Service | Service tab | 14 open escalations | As of date; oldest open 491 days |

Account health is **55/100**, from the Overview account-health model, labelled **Overview score**.
It is not Fleet health (70/100), a new calculation, or an invented Healthy/At risk verdict.
The health-led Dossier hero uses native55/100 with account context; missing health says No score on record, legitimate zero remains valid, and the customer room shows an Internal-only notice without the score.
The native composite-health access caveat is retained, not resolved by the new badge.

Dossier progressively expands account health → four business-domain leads → specific native numbers, in place. The large health hero also shows native account context and source captions.
Your access now contains Available/Locked metric lists only, without duplicate area-number cards. Native CLV plus explicit demo-only Pricing/Reliability restrictions give District manager8of11 open; these are not company RBAC policy.
Locked figures are not shown in the snapshot/stage. Partial access uses the authorized native figure; missing is not fabricated zero. Customer-room internal exclusions apply at both snapshot detail levels.
Request access selects a locked metric and requires a reason. It records in this browser (memory fallback), never delivers or unlocks; no On request/Simulate approval states are shown. See PRESENT_ACCESS_REQUESTS.md.

## Six verified fixture decks

Counts are for these fixtures/profile/selections; other accounts, permissions, and choices can change them.

| Scope | Fixture | Full | Brief |
|---|---|---:|---:|
| Single account | P-002, District manager, explicit demo restrictions | 16 | 8 |
| Portfolio | P-002 + P-008, two parent accounts | 17 | 9 |
| Territory | EMEA / France: A-0003 + A-0034 | 16 | 9 |

Single/full: `cover ov health ch-fin bk rn ch-deals pipe wl ch-ib fleet lc cp ch-svc svc close`.
Single/brief: `cover ov health ch-fin ch-deals ch-ib ch-svc close`.
Historical native-policy counts19/9,19/9,18/9 and later pre-finalization demo counts17/9,17/9,16/9 remain in their dated QA reports; do not relabel them as current.
Brief uses one substantive slide per selected area; Full uses chapter dividers plus selected metrics.
Aggregates have their own portfolio opening slides. France has no Win/loss metric; Service is a no-record slide.
The full portfolio cover's native “Portfolio brief” title remains a known naming issue.

## Slide language, figures, and motion

The checkpoint retains the saved editorial slide direction; rejected number-led/showcase studies are history.
One shared master frames stories, metric slides, area summaries, covers, dividers, and closing slides.
Bookings adopts its approved legacy body stack. Reliability receives a frame, not replacement content.
A primary figure, supporting facts, KPI tiles, chart, source, period, and page number come from native inputs.
Different figures have different periods: last 12 months, fiscal quarters, all history, or the register's as-of date.
Do not relabel every number “current,” sum unlike bases, or replace thin evidence with invented content.

Approved Cell Form Clean choreography rebuilds cells from the top-right on EVERY normal next/back change.
Cells slide along lattice angles or grow from a corner; channels open in motion and close at rest.
The slide frame stays steady. Open/Replay mesh timing is 160 + 420 + 520 = 1100 ms.
Navigation uses 120 + 420 + 520 = 1060 ms; rapid/repeated navigation and reduced motion are instant.
This is an adaptation of the reference composition/timing, not certified exact brand-guide compliance.
**Balanced A is final and the only set:** Overview blue, Finance seafoam, Deals apricot, Install base lilac, Service rose. No colour selector is shown and stale B/C query/settings revert to A. Chart/status colours are unchanged.
Header contrast checks do not certify the inherited chart palettes for colour-vision deficiency.

## Stage tools and local records

Single-account View/Open in Sentinel goes to that slide's actual tab/view.
Aggregate View opens a member-account popover, then drills into the selected member, never the ambient account.
Popover keyboard navigation, focus return, and native layer dismissal are part of the interaction contract.
Comments support general notes, tagged parts, numbered pins, edit/delete, resolve, and folded resolved items.
Pins and comment items link both ways; Speaker notes moves the native notes content into the side panel.
At full screen the panel becomes a Comments drawer; pins stay, alert bells hide. C opens Comments; N opens Presenter.
F toggles full screen; arrows/Page keys navigate; Home/End and 1–9 jump; Esc backs out one layer at a time.
Latest welcome/setup patches have not received a fresh full-screen/presenter recertification.

Comments are single-user “You” records saved in this browser, with memory fallback when storage is blocked.
Alerts offer Rises above / Falls below / Changes by % for extra numeric targets, plus native More options.
Dates, ticks, identifiers, header/footer labels, and cover/close are deliberately excluded from extra targets.
Native presets and the Your alerts/HUD list share the browser-local alert store.
**No threshold evaluation, email, push, scheduled summary, or notification delivery service runs here.**
Save is prominent in Metrics and the native stage/fullscreen bar. First save names a record; changed saves update the same ID, while clean Save offers native rename/copy. Saved is shown only after storage readback; failures say Not stored. Welcome directly opens/edits saved records without creating a new one. Profile never changes on load; blocked IDs stay out even when held in the saved record.
See PRESENT_SAVE_RESUME.md, PRESENT_FINALIZATION.md, PRESENT_ARCHITECTURE.md and PRESENT_QA.md for contracts and dated evidence.
