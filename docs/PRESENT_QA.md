# Present QA guide

Updated 2026-12-07. Paths are relative to `present-gpt/`; see `../WORKLOG.md` for dated execution notes.
The documentation review read reports/code without rerunning a full suite. A separate canonical packaging smoke run
then verified offline file:// execution, workbook parity, all six fixture deck counts, representative targets/mesh,
narrow welcome and reduced motion. See `qa-evidence/workflow-latest.json` for its exact hash and scope.
A report's presence is not evidence that a later page or a real production host passed the same checks.

## Evidence hierarchy

1. `presentation-state.json` and immutable `releases/<id>/release.json` identify the current source/output hashes.
2. `qa-evidence/workflow-latest.json` records canonical workflow checks and their exact target hash.
3. Historical `out/*-verification.json` reports prove only their named candidate/fixture/checks; selected frozen copies travel in `qa-evidence/` in the package.
4. WORKLOG supplies execution dates; many historical JSON reports have no independent timestamp field.
5. Screenshots/video support visual review only where a recorded reader actually reviewed them.

The historical native-health welcome is MD5 `08dcd0b184181ae4b598042174ba8feb`.
Canonical packaging may add an embedded workbook bootstrap; those HTML hashes will differ.
Require current workflow evidence for data/UI parity; do not report hash inequality alone as a UX regression.
Current workflow checks are recorded separately from historical evidence; promotion/package checks are recorded in the release metadata and WORKLOG.
No fresh full-account/full-role suite is implied by the packaging pass.

## Current finalization evidence (2026-12-09)

`qa-evidence/finalization.json` and current `workflow-latest.json` cover the approved cleanup: no What moved on six native paths or old saved records, fixed Balanced A, no floating review bar, native bottom Save/Alerts/Comments, setup widths1440/390 and save/edit/reopen. Counts16/8 account,17/9 portfolio,16/9 territory under the explicit demo profile. PROD copy is separately checked by `workflow-prod.json`; package integrity/rebuild/offline opening by `package-check.json`.

This is not a new75/83-slide full traversal or a full role/account matrix. Earlier Save tests had17single/full; the finalization tests cover16after removing What moved. Do not relabel earlier reports.

## Historical evidence actually inspected

All reports listed below have empty `findings` and `errors` arrays; their coverage is narrower than “everything passed.”
Dates come from the corresponding WORKLOG entries, not a fresh run today.

| Date | Report under `out/` | Scope of recorded checks |
|---|---|---|
| 2026-12-04 | `present-collab-verification.json` | Comments/pins/edit/resolve/delete/storage fallback; extra alerts; focused full-screen drawer |
| 2026-12-05 | `present-motion-verification.json` | Earlier master parity; normal-motion tile fix; interrupt/rapid/held-key checks |
| 2026-12-05 | `present-full-verification.json` | P-002 full, 19 slides; facts, geometry, contrast, drill, roles, reduced-motion samples |
| 2026-12-05 | `present-brief-verification.json` | P-002 brief, 9 slides; native area rows/tiles/drill; role locks; normal/reduced |
| 2026-12-05 | `present-agg-verification.json` | Four aggregate decks, 55 slide instances; two-member scopes; 62 member drill routes |
| 2026-12-05 | `present-all-verification.json` | All six decks, 83 instances; parity with phase pages; integrated controls/tools |
| 2026-12-05 | `present-domain-colours-verification.json` | Three header-only palettes; 15 samples; source/chart/mesh preservation |
| 2026-12-05 | `present-brand-motion-verification.json` | Latest every-slide Clean motion, all six decks; counts below |
| 2026-12-07 | `present-config-verification.json` | Connected setup shell, native selections/validation, focused Starts and three widths |
| 2026-12-07 | `present-config-refined-verification.json` | Same setup plus live footer map and rail/card refinement |
| 2026-12-07 | `present-welcome-verification.json` | Pre-health snapshot, six role profiles, request/flow/retention, four layouts |
| 2026-12-07 | `present-welcome-health-verification.json` | Focused health patch: native 55, six profiles, absent/zero/customer, three layouts |

The welcome report still names **pre-health** page hash `e6e692e9c9d0b6af3be11743f503a870`.
The health report complements it; it is not a fresh full welcome/deck regression report for `08dcd0...`.
Do not silently relabel the earlier report as having tested the later canonical HTML.

## What normal and reduced checks cover

Latest mesh report: **83 rest-state comparisons**, **83 normal Replays**, **77 actual normal next-slide transitions**,
a focused backward transition, and **83 reduced-motion slide/Replays**.
77 = 83 instances minus six initial covers; it is not a bidirectional traversal of every possible edge.
Rest parity checks mesh geometry/fills/transforms, visible text/figures, and chart markup against the domain-colour page.
Normal navigation checks incoming cells actually start; Replay/rest checks check completion and no leftover jobs/outgoing slides.
Focused interruptions/double Replay/rapid keys must end with one slide, zero jobs/outs/build classes.
Reduced motion checks zero stage animations/instant final state, not subjective normal-motion quality.
Open mesh nominal end is 1100 ms, navigation 1060 ms; first-open sampled mesh build was about 1134 ms.

Six-deck fixture counts: account P-002 19/9; portfolio P-002 + P-008 19/9; France A-0003 + A-0034 18/9.
Full/brief phase checks also sampled P-010 and P-008; this is not all-account certification.
Welcome profiles: `sales.dm`, `sales.ae`, `tech.mgr`, `fin.an`, `tech.se`, `fin.ld`.
Snapshot checks compare native role-aware values, including text/title/ARIA leakage and first-frame stability.
Welcome flow covers welcome→Scope→Depth→Metrics→19-slide Start→Setup→welcome, with choices retained.
Fully pending locked plates were not exercised (`pending_plates` is empty).
Refined setup widths are **1440×900, 1280×800, 390×800**; welcome adds an 1100 px layout.
Health checks cover 1440/1280/390 placement, missing/zero/customer states, and unchanged four domain plates.
Setup width success does not imply phone-readable stage content.

## Performance and accessibility limits

`present-motion-profile-after_1x.json` and `present-motion-profile-after_4x.json` concern the older motion candidate.
At 1×, nine sampled changes had prsShow median 10.5 ms, maximum 29.8 ms, and zero sampled long tasks.
At 4×, maximum synchronous prsShow was 87.1 ms; three long tasks total, one within 800 ms of a change; largest 229 ms.
Idle tab renders are atomic and can delay input; non-neighbour jumps can build synchronously.
Latest mesh report samples Replay at 1.4 ms and one change at 12 ms, with no long tasks in those samples.
These are **headless approximations**, not real-device, Safari, universal latency, or 60 fps certification.
Earlier profile improvement does not certify every newer welcome/setup layer.

Header palette report measures minimum header contrast 7.72:1; health badge minimum is 5.61:1.
Inherited native chart palettes have known lightness/chroma/separation/CVD limitations; they were not recertified.
Geometry checks use DOM boxes and can miss visual problems; prior visual review caught a selector blind spot.
The integration checker excludes protected Bookings-tab ambient animations outside `PRS.root`; it checks the stage.
Latest welcome patch has no fresh full-screen/presenter/export/real-device certification.

## Focused checkpoint checklist

Run only checks authorized for the current change; a full suite requires a separate request.
- [ ] Verify DEV/PROD hashes and the exact evidence target; build DEV twice and compare bytes/source manifest.
- [ ] Confirm a DEV build cannot alter PROD or an immutable release; rejected/missing promotion approval must not write.
- [ ] Verify the canonical embedded workbook matches its source bytes and all 70 fictional account records.
- [ ] Test canonical file:// with network blocked, including plain double-click/no query and explicit account links, before claiming offline/self-contained execution.
- [ ] Confirm the fetch bootstrap matches only the intended local GET workbook request; unrelated requests remain native.
- [ ] Open welcome without Scope flash; assert 55/100, native plate values, role states, zero/absent/customer handling.
- [ ] Walk setup both ways, focus/keyboard/reduced paths, CLV request/pending, empty Start, and live deck-map parity.
- [ ] Sample all six decks under normal motion AND reduced; confirm nonzero captured tiles and finite cell builds.
- [ ] Check single/member drill targets, comments/tags/pins, local alerts, Esc, and storage-blocked fallback.
- [ ] Recheck latest full screen, Presenter/Comments ownership, close/reopen, and browser Back.
- [ ] Inspect portable zip contents against the whitelist; no secrets/private browser state or real-account data.
- [ ] Record what ran, what was skipped, exact hash, fixtures, findings/errors, and known limits.

## Separate future combine/production regression gate

This gate is not a claim that it ran here, and not permission to merge now.
- [ ] Inspect the current host/base versions and preserve latest Reliability and every other stream.
- [ ] Compare only Present legacy deltas with R5-93 ancestors; verify native APIs before adding effective runtime layers.
- [ ] Run the host's native RBAC/data/reliability regression, including restricted profiles and customer-room filtering.
- [ ] Validate real authorized model totals, fiscal windows, aggregate/member scoping, sparse/no-record states, and data refresh.
- [ ] Recheck updated cache invalidation, runtime teardown, keyboard/focus, full screen, and normal/reduced performance.
- [ ] Revalidate native chart palettes/CVD and stage readability; do not inherit a blanket accessibility certificate.
- [ ] Replace mock auth/approval/comments/alerts/data bootstrap with production contracts/services and server-side enforcement.
- [ ] Obtain explicit user merge authorization and release acceptance after the integration diff and QA are reviewed.

## Added 2026-12-11 · pilot exhibits

- `verify_ex3_pilots.py [--shots]`: the three pilot slides on P-002, P-006 and P-007 — zones, Tooltips Off by default, mark growth and cleanup,
  Replay, rapid keys, 14 straight pointer paths with card placement, keyboard + Escape, fullscreen card, comment parts and alert numbers, drill-down.
- `verify_ex3_save.py`: save the full-account deck, reload, open it from *Your presentations*, and check the pilots draw.
- `verify_tooltip_toggle.py`, `verify_handoff.py --runtime`, `verify_tooltip_pointer_paths.py`, `verify_breakdown_tooltips.py`, `verify_motion_tooltips.py`,
  `preview_mark_motion.py`, `preview_three_zone.py` and `capture_mark_frames.py` target the pilot marks when present and fall back to the old selectors.
- `verify_motion_tooltips.py` reports nine findings on both the pilot DEV and the previous DEV `70c2ac6f` (see KNOWN_ISSUES); treat a tenth as new.
