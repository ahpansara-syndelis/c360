# Actual data-mark motion

Updated 2026-12-10. DEV-only response to the user's correction: container entrances alone do not animate the data visuals. Supersedes the earlier container-only motion policy; no native data, layout, palette or protected Reliability content changes. Current DEV/QA: presentation-state.json and qa-evidence/mark-motion.json; PROD remains frozen.

## What visibly builds

- SVG bars grow from their baseline. Negative Win/loss bars build downward; severity widths build horizontally. Native chart values, axes and hit targets remain intact.
- HTML bands, Bookings product segments, model-comparison bars and CLV columns build their fill only. Temporary paint planes sit behind native labels so numbers are never shrunk or stretched.
- Data dots appear with a short opacity/scale settle, not a pulsing or bouncing loop.
- Comparison stems draw toward their native endpoints; bridge connectors fade in. Reference axes/grids do not animate.
- Dense installed-array fields reveal by semantic group, not one animation per thousands of rectangles.

Builds are intentionally observable but restrained: bars440ms, dots280ms, lines280/360ms, grouped fields320ms. Per-plot stagger is28ms capped at140ms, with120maximum mark targets per slide. Normal navigation starts marks after their content containers become visible; Replay/open coordinates the frame and mark builds. Approved Cell Form motion remains unchanged. No perpetual drift, decorative loop or second content-animation queue.

## Ownership and accessibility

All jobs use the existing master anim/jobs/finish owner. Only active plot roots are scanned; hidden retained sources, mesh cells, hit rectangles and guide lines are excluded. Finish/cancel removes paint planes/classes/metadata and restores SVG transform-origin/box/dash styling. Rapid and reduced-motion paths are instant with no leftover marks. Protected Reliability receives only existing field-group motion, never content/model edits.

Native data text is unchanged during a build. Labels remain readable from their own content entrance, native tooltips and keyboard targets are retained, and no count-up is introduced. This is a finite chart reveal, not changed data or a forecast.

## Verified evidence

- preview_mark_motion.py --shots: all ten editable P-002 metric slides have actual progressing mark jobs at450ms; total jobs/stagger/end are bounded; native text is identical before/after; no leftover planes/styles/jobs. All84slide instances and84Replays across six native modes pass cleanup; direct finish, rapid navigation and reduced motion checked.
- verify_present_workflow.py: current exact-hash offline workbook/six-mode/mesh/targets/narrow/reduced smoke passed.
- qa-evidence/mark-motion.json, mark-motion-media-full.json and controlled-mark-frames-synced.json contain the tested hash, mark types/counts/timings and media details.
- Video: out/media/present-data-mark-build-full.webm, approximately5.9seconds of NORMAL incoming Capacity/Pricing/Service/CLV builds, setup trimmed out.
- Controlled timeline strip: out/shots/present-data-mark-controlled-synced.png at450/650/1150ms on paused native animation timelines (CP and Pricing). Unlike the older normal-navigation strip, these samples exclude screenshot overhead from timing labels. Numeric geometry confirms the first CP fill grows135→266→270CSSpx; a41.2px comparison line's dash offset falls41.2→5.6→0px; native dot scale/opacity changes to its final state.
- Follow-up: the old strip's weak evidence exposed a real selection gap—aria-hidden decorative fills were excluded. The mark selector now permits visible decorative data paint while still excluding retained hidden sources, mesh/icons/hit/grid/axes. The new regression requires actual IB quant fill planes, not just header mark jobs. Older failed/weak evidence is retained, not relabelled.
- Capture follow-up: the earlier incoming-only paused strip left the outgoing layer on wall-clock time, creating mixed-clock doubled text at its labelled450ms sample. The synchronized capture now controls BOTH outgoing/incoming animations. Outgoing-body opacity is0 at controlled450/650ms, retired by1150ms; separate REAL unpaused450ms checks on Capacity/Pricing find no outgoing nodes. This fixes evidence, not an observed live-transition defect; app source is unchanged. Old mixed-clock sheet/JSON remain historical invalid transition evidence.
- Final synchronized-sheet independent review found no concrete remaining visual defect: staged CP bar growth and Pricing mark appearance are clear, labels remain proportionate, no doubled text/overlap/clipped or lingering missing marks. Still frames alone do not certify continuous line trajectories; native dash-offset samples and live video provide separate evidence. This review is not user approval or FPS/device certification.

No70-account/full-role/real-device/FPS/CVD certification or production promotion/real-project merge is implied. Only dk2-master.js and scoped dk2-style.css implement the new data-mark build; existing native motion families and tooltip layers remain intact.
