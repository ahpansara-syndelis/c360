# Source map

Use relative paths in this extracted folder. The old Mac path in historical docs is not a live dependency.

## Active source

- `presentation-src/manifest.json`:37ordered template slots +41support files; source/provenance and immutable host/native hashes.
- `presentation-src/page.template`:frozen concatenated older host, fonts/assets included. Builder rejects host-shell changes. Do not read giant base64 into model context or replace this with reference HTML.
- `presentation-src/layers/`:current editable CSS/JS/assets. `build_present.py` injects exact slot order and the fictional workbook; writes DEV only.
- `presentation-src/assets/c360-registers.xlsx`:fictional70-account source, no real-feed markers; embedded by build. Native as-of18Aug2026, FY startsFebruary.
- `presentation-state.json`:current DEV/PROD hashes/release pointers, not browser-local state.

## Common edits

| Area | Primary layer |
|---|---|
| Metric facts/visual/KPI/bottom allocation | `dk2-adapters.js` |
| Shared master/frame/families/animation owner | `dk2-master.js`, `dk2-style.css` |
| Aggregate / brief area variants | `dk2a-script.js`, `dk2b-brief.js` and matching style layers |
| Brand cell choreography | `pbm-script.js`, `pbm-style.css`; SVG assets in dk2 assets |
| Domain tints | `pdc-script.js`, `pdc-style.css` |
| Compact tooltips, bottom toggle, local comments/alerts | `pcx-script.js`, `pcx-style.css` |
| Pilot exhibits (Bookings, Lifecycle, Capacity) | `dk2-adapters.js` ex3 block; `dk2-master.js` `x3Geo` / `x3AdoptChart` / `dataMarks`; `pcx-script.js` `detail()`; `dk2-style.css` ex3 block · `docs/PRESENT_EX3_PILOTS.md` |
| Daylight look (2026-12-13) | `dk2-master.js` `DCH`, `dlxBig`, `countUp`, `partsOf`, `dataMarks`; `dk2-adapters.js` `x3Defs` / `x3Fill` / `x3Sw` / `x3Grad` / `x3Col` / `x3HBar` / `x3Q12` and the refitted breakups; `dk2-style.css` from the `dlx · Daylight` block to the end; root `preview_daylight.py`; `docs/PRESENT_DAYLIGHT.md` |
| Welcome/Dossier/access/default Self profile | `pwlc-script.js`, `pwlc-style.css` |
| Shared configuration window/original rail | `pcfg-script.js`, `pcfr-script.js` + styles |
| Adopted Bookings body | existing bpx/ebx/slx/blx/tnx/pnx/skx/crx/tlx/clm/mx2 chain; don't delete old layers just because the master exists |
| Standalone fictional workbook/default quickP-002 launcher | `present-data-bootstrap.js`; omit in a separately authorized real-host merge |

Native Present APIs are in the retained host (`PRS`, `prsSlideNode`, `prsShow`, `prsDeck`, `prsSeedPick`, scope/depth/role/saved helpers). Modern layers wrap those APIs; native reference copies are explanatory, not overwrite targets.

## Read-only/history

- `presentation-src/reference-native/`:22native Present API/style references.
- `presentation-src/legacy-present/`:14earlier additions/modifications, relevant R5-93 ancestors and patch. Do not run its old builder against this package.
- `references/round5/sentinel-round5.html`:exactR5-109 MD5fb927a494154ddeac1b7f1a982b0b1c1 user-provided reference; not editable host/template.
- `releases/<release-id>/`:immutable older approved PRODe86/source/docs/QA; current DEV is newer.
- `docs/`:all feature/core docs. Newer decision docs take precedence over rejected/historical candidate descriptions. `WORKLOG.md` preserves actual sequence/failures/fixes/hashes.
- `qa-evidence/`:historical hash-bound reports. `workflow-latest.json`/`tooltip-toggle.json` target70c; older mark/breakdown/compact reports keep their actual earlier hashes.
- `context/original-workspace/`:old root instructions for historical provenance only. Do not execute old outside-folder paths or Step0 there.
- `presentation-src/layers/dk2a-script.js` `PFX:BEGIN…PFX:END`: the several-accounts and territory slides (scope, groups, member readers, lead and breakup builders, `TOP.<slide>`); `PFXB:BEGIN…END`: sequence swap, several regions (`sc.rgs`), region chips as a multi-select, `__presentScopeOpen`. Styles: `pfx ·` block in `dk2a-style.css`. Group paints `g2…g5`, `g0` in `dk2-adapters.js`.
- `presentation-src/layers/pwlc-script.js` and `studio-hero-style.css` `STH:BEGIN…STH:END`: the studio home (band and mesh, run of show, Present now, scope shortcuts) and the studio's neutrals. `dk2-style.css` `REL:PAINT`: Reliability's lower half, paint only.
- Tooltip cards: engine in the `pht3` block of `presentation-src/layers/pcx-script.js` (`detail`, `vizNode`, `show`, `place`, `prune`); look in `pcx-style.css` `PHT4:BEGIN…END`; marks state their visual in `data-ex3-viz` through `x3Id` (`dk2-adapters.js`) and the `PFX` row builders (`dk2a-script.js`); health book dots in `dk2-story.js`, `PHT4:MARKS` in `dk2-style.css`. See `docs/PRESENT_TOOLTIP_CARDS.md`.
- Account snapshot on the home: the `SNX` functions (`sxIdentity`, `sxHealth`, `snx`) inside the `STH` block of `pwlc-script.js`; styles under `SNX · Account snapshot` in `studio-hero-style.css`. See `docs/PRESENT_ACCOUNT_SNAPSHOT.md`.
- Area slides at brief depth: `AX3` (`ax3`, `ax3Parts`) in `presentation-src/layers/dk2b-brief.js`, installed as a wrap of `prsSlideNode`; styles in the `AX3` block of `dk2b-style.css`. See `docs/PRESENT_AREA_SLIDES.md`.
- Explore business snapshot on the home: `BSX` (`bsData`, `bsCols`, `bsx`) inside the `STH` block of `pwlc-script.js`; styles under `BSX` in `studio-hero-style.css`. See `docs/PRESENT_BUSINESS_SNAPSHOT.md`.

## Tools

`build_present.py` / `present_workflow.py`:portable exact canonical build. `verify_present_workflow.py`:offline packaging/native six-mode smoke. `verify_handoff.py`:transfer inventory/build/runtime checks. `serve_handoff.py`:loopback8772 only public handoff/reference assets. `serve_present.py`:two official HTMLs only, default8773.

`preview_daylight.py` (layout check for the Daylight slides; `--scope-json` opens any several-accounts or territory scope), `preview_tooltip_cards.py` (hover test for the tooltip cards, any scope), `verify_tooltip_toggle.py`, `preview_compact_tooltips.py` (superseded by the 2026-12-13 card), `verify_tooltip_pointer_paths.py`, `verify_breakdown_tooltips.py`, `preview_three_zone.py`, `preview_mark_motion.py`, `capture_mark_frames.py` are current focused tools. Existing imports from `preview_clv_layout.py` are required; its older direct comparison mode expects omitted historical archives. Run only the focused checks relevant to new changes.

`promote_present.py` requires actual approval and current source/DEV/QA hashes; `package_present.py` exports frozen PROD only. This personal transfer includes CURRENT DEV separately and does not imply approval or deployment.
