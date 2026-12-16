# Compact native data cards

> Superseded in part on 2026-12-13 by `PRESENT_TOOLTIP_CARDS.md` (the card look and content). Kept as history; the Off-by-default switch and the ownership rules still hold.

Updated2026-12-10. DEV-only correction after the user rejected oversized, text-heavy tooltips and unstable hover. Supersedes the earlier 360px/30px-value tooltip presentation. Actual source/QA hashes are in state and qa-evidence/compact-tooltips.json; PROD/release/ZIP unchanged.

## Shape and information

- 310px card; 13px title and18px value share a compact header. No generic uppercase eyebrow or headline-sized value.
- At most one110-character note, three native fact rows and one small supporting visual. Paired KPI values such as won/lost median days use compact native fact rows, not a long oversized header string. Footer is a short as-of/source line, not another paragraph.
- Native primary/breakdown traces provide a four-row mini quantitative exhibit only when units and dimensions match. Hovered points are emphasized; unknown/mixed values never become fabricated observations.
- Pricing KPI comparison uses the same ALL-record discount cells (overall/small/large), not the different four-quarter hero. Counts/amounts and relevant native period facts remain separate.
- Score/percentage cards can use a simple native scale track plus exact support counts/status. Service record cells show the other current-row facts, such as open count beside median OPEN-case age—not a long explanation.
- Zero observations have zero-width marks. No new model facts, forecasts, recommendations or dataset/field changes.

**Interaction correction:** the later user repro found the focus lock and remote/mislabeled context despite the checks recorded here. docs/PRESENT_TOOLTIP_POINTER_REPAIR.md takes precedence: explicit pointer/focus ownership, actual-mark placement and exact panel/source grouping replace the earlier whole-chart anchoring described below. This document retains the compact-size history, not a universal functional guarantee.

## Earlier stable-interaction design (superseded where noted)

Place beside the hovered component where space permits. All points within a primary chart anchor to the same chart rectangle, so the card does not chase individual bars/dots. Native rows anchor to their row. First hover140ms; neighboring/focus instant. Navigation suspends automatic hover reopening until a real pointer movement or focus action; hidden-tooltip pointerleave cannot reopen stale/new content by itself. Existing Escape, hoverable detail, native title/ARIA restoration, fullscreen and narrow-edge clamping are preserved.

## Checks and scope

preview_compact_tooltips.py --shots passed six detailed native cases, small typography/310px bounds, native mini visuals/score facts, correct Pricing window, stable three-neighbor positioning, hoverability, no stale navigation card, focus/Escape/fullscreen/390px, source descriptors in representative five other native scope/depth paths and no page errors. Canonical offline/workbook/six-mode/mesh/reduced smoke passed the current exact hash. Existing master/adapters/data-mark motion are unchanged by this correction; no new84/70-account/device/FPS suite is claimed.

Source: pcx-script.js and pht3-only pcx-style.css. Source data/markup/motion/role gates unchanged. Before snapshot: out/archive/before-compact-data-tooltips-20261210/. Current examples: out/shots/present-compact-data-tooltips.png; tooltip and full-context PNGs present-compact-tooltip-{rn,cp,pr,ltv,svc}-2x.png / present-compact-context-{id}-2x.png.

Completed independent one-image review found the compact hierarchy/mini visuals useful and no label/value collisions. Follow-up clarifies Pricing's overall row as All bookings under Discount off list · all records, labels Booking count, and uses Model revenue by status. Realised/contracted/expected are additive in the native model; no arithmetic changed. The reported zero sliver came from an earlier image: the current zero rect has width0 AND getBBox().width0, now explicitly required by the focused regression. Final six-case UI and canonical checks passed; no second image review or device certification is implied. Automated/peer review is not user approval. No promotion or real-project merge.
