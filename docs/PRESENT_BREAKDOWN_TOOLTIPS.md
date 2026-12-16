# Breakdown tooltip coverage

> Superseded in part on 2026-12-13 by `PRESENT_TOOLTIP_CARDS.md` (the card look and what each mark shows). Kept as history; the Off-by-default switch and the ownership rules still hold.

Updated2026-12-10. DEV-only repair after the user reported missing breakup-chart tooltips. Current hash/QA in presentation-state.json and qa-evidence/breakdown-tooltips.json; PROD/release/ZIP unchanged.

## Actual missing hookup

Before-edit browser audit: Bookings' native `.prs-bp` segments and `.bpx-reg-r` change bars had no rich hover target. Rich chart-container fallback had no adopted-bottom trace, so a native title/descriptor did not guarantee an actual tooltip. Other modern chart types had direct data-part targets but decorative/native SVG groups needed consistent routing.

## Repair

- Wire actual bottom semantic marks/rows/cells, including legacy Bookings segments, thin labels and product registers; do not rely on a root chart hover.
- Native segment titles supply exact label/value/share/period. Peer values use retained title metadata while the hovered title is suppressed. Registers show exact current/previous12-month values and change; aggregate Bookings retains its own native period.
- Visible decorative breakdown graphics are allowed through their semantic target; hidden retained sources, hidden nodes, mesh, native support source and comments overlay remain excluded. No role/private-data scraping.
- Native field groups/legend keys use existing data-hl labels/counts; painted child marks receive pointer access, keyboard uses the group. Protected Reliability model/content/layout/facts are not rewritten.
- Legacy financial Escape can be consumed on keydown before Present; keyup fallback dismisses the rich tooltip. Dismissed native focus cannot immediately reopen it; a new real pointer movement or Tab focus re-arms details.
- Compact card size/meaningful native comparisons, actual-mark placement and pointer-away dismissal remain intact. No dataset, motion, role or backend change.

## Checks

verify_breakdown_tooltips.py --shots: all84slides across account19/8, multi20/9, territory19/9;128actual painted mark/row hovers,32native keyboard target paths; native labels/periods, outside dismissal, Escape, no missing semantic descriptors or page errors. Zero/no-data/navigational slides do not invent targets. Native keyboard check includes actual Tab release, not repeated programmatic refocus of an Escape-dismissed element.

verify_tooltip_pointer_paths.py and canonical offline/workbook/six-mode smoke also passed current exact hash. No70-account/role/device/FPS/PDF certification or new motion suite. Current examples: present-breakdown-tooltip-coverage.png and per-family bk/wl/rel screenshots. Archive: out/archive/before-breakdown-tooltip-coverage-20261210/.

Source change is pcx-script.js only. No promotion, real merge, ZIP regeneration or protected-tab edit.
