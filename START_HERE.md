# Present · start here

> **Merging Present into the company's current copy?** Read `COMPANY_MERGE_START_HERE.md` first. The rest of this file was written for continuing design work in the personal thread.

Prepared **2026-12-11** for continuing slide work on another personal system/new Claude Code thread. This folder is self-contained. No deployed application, real-project merge or new PROD promotion occurred.

## Project in one minute

**Sentinel is Everpure's customer-360 application:** one connected account view of identity/health, financials, deals, installed storage/lifecycle/capacity/reliability and service cases/escalations. Intended internal users include Sales/account teams, technical/engineering teams, customer-success/service, finance and leadership. Customer-facing reviews are deliberately restricted audiences.

**Present is its presentation mode:** native account data becomes single-account/portfolio/territory review decks with Scope→Depth→Metrics setup, stage/fullscreen, source drill-down, Save/reuse and optional compact detail. This folder is the presentation-only fictional-data mockup—not the separate real application/backend.

**Your task in the new thread is to continue slide UX/interaction work from current DEV**, under the user's next specific brief. Do not merge/deploy, replace native tabs or promote older/newer checkpoints automatically. Read **[PROJECT_BACKGROUND.md](PROJECT_BACKGROUND.md)** for audiences, project purpose, wider context, current task and working boundaries before touching code.

## Current checkpoint — do not lose newer DEV

| Lane | File | MD5 | Meaning |
|---|---|---|---|
| **DEV** | `out/present-dev.html` | `422a1124ca00412cbb55d5c8d14be95e` | Current editable candidate (several-accounts and territory decks on the uniform format, `docs/PRESENT_PORTFOLIO_DECKS.md`; rebuilt studio home, `docs/PRESENT_STUDIO_HOME.md`), including slide/mark motion/compact tooltips, default-Off bottom toggle, the uniform header on all 13 full-account slides (`docs/PRESENT_EX3_PILOTS.md`) and the Daylight look (pending review: `docs/PRESENT_DAYLIGHT.md`) | Tooltip cards on every chart since 2026-12-13 (`docs/PRESENT_TOOLTIP_CARDS.md`); Tooltips still open Off. Account snapshot on the home rebuilt 2026-12-13 (`docs/PRESENT_ACCOUNT_SNAPSHOT.md`). One slide per area rebuilt on the uniform format 2026-12-13 (`docs/PRESENT_AREA_SLIDES.md`). Explore business snapshot on the home rebuilt as tabs and a stage 2026-12-13 (`docs/PRESENT_BUSINESS_SNAPSHOT.md`).
| **PROD** | `out/present-prod.html` | `e86c76dbd18626dc997df6c3f347838e` | Older frozen approved local UX reference, **not** deployed production |

**Continue from DEV, not PROD.** `package_present.py` intentionally exports approved PROD only; it is not the tool that made this current-DEV transfer. The exact frozen PROD release is included in `releases/20261209T091532Z-approved-presentation-finalization/`.

## First five minutes on the new machine

1. Unzip/copy the whole folder to a normal working directory. Keep its internal layout unchanged. Do not nest edits under `releases/` or references.
2. Read `PROJECT_BACKGROUND.md`, `CLAUDE.md`, `CURRENT_STATUS.md`, `DECISIONS_AND_REJECTIONS.md`, `SOURCE_MAP.md`, then the relevant feature doc. Read `WORKLOG.md` only where a change needs its history.
3. `python3 verify_handoff.py` checks the transfer checksum/file inventory. On Windows, replace `python3` with `py -3`.
4. Open `out/present-dev.html` directly in a modern browser. It embeds the fictional workbook/assets and works offline. Or run `python3 serve_handoff.py` and open `http://127.0.0.1:8772/present-dev.html?quick#a/P-002`.
5. To build: `python3 build_present.py`. Requires Python3 and Node.js on PATH. It must reproduce the current DEV bytes from canonical source and leave PROD unchanged.

Present opens at fictional **Kentworth (P-002)**. Self defaults to native **Sales leadership**. For the full deck, choose single account/internal/full. Expected current Self deck counts: account **19/8** full/brief, multi **20/9**, territory **19/9**. Scope/picks/profile/data can change these.

**Tooltips are OFF by default.** Enable the labelled **Tooltips** switch in the bottom stage controls beside Alerts before testing hover/focus detail. Turning Off closes active detail; a new Present open starts Off. This choice is page/session UI, not stored in a saved presentation.

## Optional QA setup

Viewing/building do not need a backend, login, API key or LLM SDK. Browser QA needs Chromium/Playwright:

```sh
python3 -m venv .venv
# Activate the venv using the normal command for your OS.
python3 -m pip install -r requirements-qa.txt
python3 -m playwright install chromium
python3 verify_present_workflow.py
python3 verify_handoff.py --runtime
```

For focused interaction scripts, keep `serve_handoff.py` running on **8772**; existing helper scripts use that port. `verify_tooltip_toggle.py` checks default-Off/on/navigation/fullscreen/reopen. `verify_breakdown_tooltips.py` explicitly opts in and traverses the six native decks. Do not start full-account/role/device/performance suites unless the user asks.

`preview_clv_layout.py` is retained because current QA helpers import its browser functions. **Do not run that older CLV comparison entrypoint directly** without its historical archive; those large candidate archives are deliberately not transferred. Media-regeneration tools tied to the old Mac/ffmpeg are not required; the latest recordings are already included.

## What is included

- Canonical editable `presentation-src/`, exact embedded fictional workbook, native/base/reference sources and legacy delta/patch.
- Current DEV, frozen PROD and its immutable release/source/doc/hash snapshot.
- All24 local feature/core docs, complete `WORKLOG.md`, historical hash-labelled QA JSON and current native verification tools.
- Selected latest slide/tooltip/motion sheets and two short review videos in `out/`.
- Exact read-only fictional Round5 reference in `references/round5/`, plus workbook beside it; sanitized Clean-mesh video reference if available.
- Original old-machine root docs under `context/original-workspace/` as **history**, not executable instructions for this machine.
- `NEW_THREAD_PROMPT.md`: paste-ready kickoff for the new thread. No skill installation is required to understand the operational rules here.

## What is intentionally NOT included

Secrets/env/credentials/cookies/browser profiles/auth storage/private brand logs, backend/real-data feeds, Git/venv/node_modules, raw task transcripts, giant obsolete candidate chains/raw video captures. **Old-browser saved presentations, comments, alerts and access requests do not migrate with source files.** They are browser-local demo state. No export of browser storage was performed.

The user has not granted a real-project merge or universal visual/role/device sign-off. Inspect `HANDOFF_PROVENANCE.json`, `HANDOFF_MANIFEST.json` and `HANDOFF_VERIFICATION.json` for transfer facts. Before any future promotion, get explicit approval for its exact DEV scope and refresh matching QA; do not infer approval from an automated task message.
