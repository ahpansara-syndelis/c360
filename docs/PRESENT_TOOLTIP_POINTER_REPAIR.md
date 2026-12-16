# Tooltip pointer repair

> Superseded in part on 2026-12-13 by `PRESENT_TOOLTIP_CARDS.md` (the card look; the card no longer takes the pointer). Kept as history; the Off-by-default switch and the ownership rules still hold.

Updated2026-12-10. DEV-only correction after the user's repeated functional complaints. Supersedes the earlier compact-card interaction assurances. Current hash/QA is in state and qa-evidence/tooltip-pointer-paths.json. PROD/release/ZIP unchanged.

## Reproduced failures

Before editing, an actual focused Capacity card stayed open400ms after the mouse moved away. Lifecycle FY32 end-of-life detail also used a purchase-year caption. These were concrete interaction/meaning failures, not styling preferences.

## Corrected interaction

- Tooltip owns one explicit trigger: pointer, keyboard focus or touch. Mouse-triggered detail never stays open merely because the old element is focused.
- Leaving target AND tooltip dismisses after120ms. Actual pointer presence—not a stale flag or unrelated activeElement—retains the hover panel. Leaving the tooltip panel closes it too.
- Keyboard focus keeps detail until blur/Escape or deliberate pointer-mode switch. Native Mouse-down focus is not confused with keyboard focus.
- Placement uses the actual hovered mark/card rectangle and pointer horizontal location, not a remote entire-chart anchor. Prefer above/below the target's row to leave adjacent data targets reachable; use a free side and clamp16px at edges. Long content scrolls without covering the pointer.
- Navigation clears detail and requires a new real movement/focus before reopening. Pending native titles/SVG descriptions are restored on every replacement, including touch.
- Window blur, offscreen scroll targets and cancelled touch clear detail; scroll tracks still-visible anchors. No new motion queue, data/role/controller/Rel change.

## Relevant native data

Exact point source and owning panel determine comparison data/caption. Lifecycle purchase-year and EOL counts are not mixed simply because both are counts. Chart-container tooltips resolve panel membership; unresolved mixed-source containers omit the comparison instead of making a generic text popup. Service whole-table details use one current column, not a mixture of open counts/age/history. CLV net headline gets modelled COST drivers plus native supports, not an unrelated revenue-status mix. Non-money K/M/B values are normalized correctly; paired/percentage/zero semantics remain native.

## Verification

verify_tooltip_pointer_paths.py --shots passed: actual focused-card mouse exit; keyboard persistence/blur/mouse switch; target→tooltip→blank-space handoff; four adjacent reachable KPI targets; native EOL point/panel caption/data; placement near actual hover point without cursor coverage; CLV cost relevance; explicitly-labelled synthetic1.2K/120 scalar test; pending native title restoration on touch replacement; Escape, fullscreen,390px and no page errors. Canonical verify_present_workflow.py passed current exact-hash offline/workbook/six-mode/mesh/narrow/reduced smoke.

This is functional evidence, not a guarantee across every browser/device or a new84/70-account/motion suite. Independent scoped code review found the mixed-container, abbreviated-count and touch-restoration paths; fixes are covered by the tests. No promotion, real merge, fake data or user approval inferred.

Sources: pcx-script.js pht3-only changes; existing pcx-style.css compact styling remains. Archive before-tooltip-pointer-repair-20261210 and before-tooltip-pointer-state-20261210. Current focused context sheet: out/shots/present-tooltip-pointer-repair.png. Actual five-second pointer demo: out/media/present-tooltip-hover-repair.webm (labelled pointer overlay on actual DEV; focused-card hover/exit and EOL cohort/exit, setup trimmed). It supplements, not replaces, functional assertions.
