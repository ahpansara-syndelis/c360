# Tooltips bottom toggle

Updated2026-12-10. DEV-only user request: bottom option to enable tooltips, OFF by default. PROD/release/ZIP unchanged.

- Native bottom presentation HUD contains a labelled Tooltips switch, visible state Off/On and aria-pressed. It sits beside Alerts and is available in fullscreen as well.
- Default Off on initial page/Present open; reopening Present resets Off. This is an ephemeral presentation preference, not saved in localStorage or presentation records. On persists through slide navigation and fullscreen.
- Off closes any open/pending detail immediately and disables rich hover/focus/touch detail. Native data title/SVG popups are suppressed too; exact native strings remain in metadata and semantic ARIA. Navigation/action labels remain native.
- On enables the existing compact data hovercards, native breakdown target coverage, placement and dismissal. No chart facts, motion, permissions or source data change.

Source: pht3 block in pcx-script.js and scoped pht3-toggle styles in pcx-style.css. Before snapshot: out/archive/before-tooltip-toggle-20261210/.

verify_tooltip_toggle.py passed: labelled defaultOff control, no hover/focus popup whileOff, no data-title leak, On native Bookings breakdown/KPI, Off closes active detail, navigation preservesOn, fullscreen control/Off, keyboard activation and reopened stageOff. Canonical offline/workbook/six-mode/mesh/narrow/reduced smoke passed current exact hash. Existing detail test scripts explicitly opt-in before verifying details; no new full-role/device/84-traversal certificate is claimed.

Current state/QA: presentation-state.json and qa-evidence/tooltip-toggle.json. No promotion, real merge, ZIP regeneration or backend settings change.
