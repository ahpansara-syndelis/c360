# Present · portable working rules

> **Merge job?** If you are here to merge Present into the company's current copy (`COMPANY_MERGE_START_HERE.md`), read that file first. The rules below were written for editing this pack in the personal thread. "Edit only inside this folder" covers edits to the pack itself; changes to the current copy are governed by Ankur's instruction in your chat and your workspace's own rules. "No real merge" is lifted only as far as Ankur's message lifts it. Everything else below (protected Reliability and native tabs, no secrets, no real customer data, no TLS or proxy bypass, no Git unless asked, Tooltips Off by default) still applies.

This is the CURRENT-DEV personal-system handoff, prepared2026-12-11. Read `PROJECT_BACKGROUND.md`, `START_HERE.md`, `CURRENT_STATUS.md`, `DECISIONS_AND_REJECTIONS.md`, `SOURCE_MAP.md`, state and source manifest first. This root file takes precedence over old-machine rules under `context/` and frozen releases.

## Work boundary

- Edit only inside this extracted handoff folder, primarily `presentation-src/layers/`. Root build/QA/docs tools may be maintained when needed. Do not write to another Sentinel workspace or parent directory.
- `out/present-dev.html` is generated current work. Edit canonical source and run `python3 build_present.py`; never hand-edit generated DEV/PROD HTML.
- `out/present-prod.html` and `releases/` are frozen local approved references. Promote only with explicit user approval, current matching QA and `promote_present.py`. Packaging/transfer is NOT promotion, deployment or permission to merge a real app.
- `presentation-src/page.template` is an immutable older host shell; hash guarded. Do not replace it/the entire app with Round5/reference HTML. Native reference/legacy base and `references/` are read-only inputs, not active code to overwrite.
- Keep Reliability CONTENT/model/panel/chapter protected until the user explicitly reopens that scope. Motion/metadata may pass over it. Do not modify finance/other-tab native code embedded in the host or protected reference `r3_*`, `ay5_*`, `fin3.*`, `george_v3.json`. All current Present adaptations live in modern layers.
- No secrets/.env/credentials/private browser/auth storage/backend `.rehearsal`, no real customer imports, TLS/proxy bypass or policy-denial retries. No Git commits/pushes unless asked. Do not export browser-local private state.

## User's current design requirements

Premium restrained executive presentation: Apple × Linear × Bloomberg × McKinsey exhibit, light Sentinel palette, not flashy/fake product imagery/generic BI card clutter. Native facts, readable type, meaningful visuals and intentional motion.

Every editable METRIC slide: **header big primary number + genuine primary visual +1–2 supports; complete relevant native KPI row (normally4–6); bottom1–2 different relevant visuals/table/breakdown.** Do NOT solve duplication by deleting the primary visual. Native headline KPI may be owned once by the header; periods/populations stay explicit. No repeated analysis, invented trend, recommendations or AI action strip.

Animate actual visible data bars/lines/dots, not just containers. Use short bounded builds through the shared master owner; keep labels/data intact, dense fields by group, no hidden/keep marks, thousands of cell jobs, loops or a second queue. Preserve approved Clean Cell Form builds and rapid/reduced instant paths.

Details are compact native data hovercards, not big-font prose. Actual marks/rows/cells have targets; use meaningful exact-panel/source/unit data and mini visuals only where relevant. Mouse exit closes detail even if old target stays focused; keyboard/Escape/fullscreen/edge placement must work. **Tooltips bottom toggle is OFF by default**, On survives navigation/fullscreen, reopening startsOff. No saved/backend setting.

## How to work

- Open each job with exact steps and rough time; concise replies, at most one question only when it changes implementation.
- P-002 first. Show actual visual/interaction evidence before broader rollout. Fresh screenshots/short video for motion; do not claim quality from final stills alone.
- Shared budget: read scoped functions, no full70-account/role/device/performance suite unless requested. Native six-mode/all-slide traversal only when the requested change warrants it.
- Max20 image Reads per session, contact sheets not old image browsing. Log actual changes/tests/limits in `WORKLOG.md`; distinguish user approval from agent/automated events.
- Facts/frames never certified as60FPS, CVD-safe or real-device-safe without measured checks. Prototype roles/requests/comments/alerts are NOT secure auth/shared delivery.
- Preserve bad/rejected history as history; do not restore container-only headers, omit KPIs, resurrect What moved or alternate palette controls.

## First action on a new thread

Verify `HANDOFF_MANIFEST.json`, reproduce DEV via canonical build, optionally run offline/native smoke, summarize the actual current DEV/PROD hashes and wait for the user's NEW slide brief. Do not rerun the old R5-93 Step0/B-18 assignment, real `pg.py` combine/build scripts, or treat old paths as valid on this machine. Root `verify_handoff.py`/`serve_handoff.py` are portable; old root docs under `context/` are historical.
