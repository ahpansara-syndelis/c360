# Present motion and rich details

> Superseded in part on 2026-12-13 by `PRESENT_TOOLTIP_CARDS.md` (the card look). Kept as history; the Off-by-default switch and the ownership rules still hold.

Updated 2026-12-10. DEV-only; PROD/release/ZIP unchanged. Actual DEV hash is in presentation-state.json and qa-evidence/motion-tooltips.json.

## Detail on demand

One light native-ink tooltip covers semantic header figures, primary charts/marks, KPI cards, bottom charts/rows/cells, titles, summary/period, account context and editorial components. Concise slide content is retained; exact native KPI context, chart-point values, source/as-of and up to six chart evidence rows are available on demand. No generated recommendations or new model facts.

- First hover:220ms delay;140ms opacity/small-transform entry. Adjacent targets and keyboard focus: instant, no replayed reveal.
- Accessible focus targets, tooltip role/aria-describedby; Escape closes only the tooltip before native Present back. Native description/title metadata is restored when details close.
- Tooltip can be hovered/selected; native child title popups are temporarily suppressed to avoid duplicate browser tooltips. Native stage focus/scroll does not cancel a pending/active detail; anchor is repositioned, outside-viewport targets are dismissed.
- Placement prefers an available side and clamps16px from viewport edges; long content scrolls. Portal lives outside the scaled canvas and follows fullscreen ownership.
- Touch long-press450ms; movement cancels, next synthetic click suppressed only for the consumed gesture. Touch checked via simulation, not a physical device.
- Navigation, close/profile changes and fullscreen exit dismiss stale details. Print/thumbnail nodes do not expose detail UI. Tooltip is ephemeral, no storage/backend.
- No hidden-node/notes scraping. Details use permitted visible semantic nodes/native traces; private case subjects, owners, ids and hidden role-gated metrics are not expanded. All text is created with textContent, not evaluated HTML.

## Motion ownership

The shared master retains approved Clean mesh on normal incoming slides and its finite native content motion. Rapid/reduced paths remain instant. Tooltip UI has a separate finite UI reveal outside the canvas and is not counted as a presentation content job. No indefinitely looping slide animation or extra content queue is introduced.

Source loading checks cover the six P-002 native modes: account19full/8brief, multi20/9, territory19/9:84instances and84Replays. First-frame values, settled visibility, master frame, zero orphan/running Present jobs and tooltip descriptors checked. This is not a70-account/full-role/real-device/FPS suite; Reliability content stays protected.

## Implementation and evidence

- pcx-script.js: pht3 isolated IIFE, semantic native detail descriptors, delegated hover/focus/touch, viewport/fullscreen placement, lifecycle/back wrappers. Existing comments/alerts unchanged.
- pcx-style.css: pht3-only light tooltip styles, typography, evidence rows, source footer, print/forced-colour handling.
- dk2-master.js (md5 8eb4aff7eafa49b02b0961b1a4fd76dc): complete plots animate once; no per-bar/hidden-source jobs; bounded direct exhibit/container reveals; rapid/open and nonmaster moving guards; synchronous cancelled mesh cleanup. pbm-script.js and approved Clean timings/geometry unchanged.
- verify_motion_tooltips.py --shots: full traversal plus rich interaction checks. --reuse-traversal retains an explicitly hash-labelled passed84-instance loading/motion baseline while rerunning UI-only interactions; never rebrands the baseline as a new traversal.
- qa-evidence/motion-tooltips.json: actual UI target and traversal_baseline hashes, all mode results and checked interactions. Canonical verify_present_workflow.py remains offline/workbook/six-mode smoke.
- out/shots/present-detail-tooltips-2x.png and present-detail-{ltv,lc,svc}-2x.png: actual current detail examples. Visual review is not user approval.

Independent one-sheet tooltip review confirmed restrained readable hierarchy and no visible clipping; temporary adjacent-content occlusion is not treated as a defect. Verified its suspected Service ‘Median close’ label against actual data: it is Median age of currently open cases. The tooltip now states that creation-to-as-of definition, and source/date text uses12px. Final UI-only interaction checks and canonical smoke passed after those changes; no second image review is implied.

Known limits: stage scales on phones rather than truly reflowing; touch and fullscreen checked in Chromium, not every device/browser; source role gates/local comments/alerts remain prototype behavior. No promotion or real merge is implied.
