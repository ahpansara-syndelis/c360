# Present · DEV / PROD workspace

Updated **2026-12-07**. This is the presentation-only parallel workspace for the Sentinel mockup.

## Start here: only two official HTMLs

| File | Purpose |
|---|---|
| [`out/present-dev.html`](out/present-dev.html) | Current development preview. All new work goes here through the canonical builder. |
| [`out/present-prod.html`](out/present-prod.html) | Frozen local presentation checkpoint. Changes only after explicit approval/promotion. |

Both start from the latest verified welcome + Account snapshot + native health score + connected setup + six-mode deck + mesh motion. They embed the **same fictional 70-account workbook**, fonts and runtime assets; blocked-network `file://` rendering has been tested. You can open either HTML directly. No real customer data or backend is supplied.

**PROD here is a local reference, not a live deployment or a merge into the real project.** The user finalized Balanced A on2026-12-09; alternative colour controls are removed. Future approval must cover the change being promoted; do not sweep unrelated unapproved DEV experiments into PROD.

The current build/release IDs, hashes, approval and QA pointers are in [`presentation-state.json`](presentation-state.json). Do not use file dates or a remembered hash as the source of truth.

**Current approved checkpoint:** Dossier health → domains → native details; Account snapshot hero; Available/Locked metric lists with explicit prototype restrictions and a reason-based local request form; original horizontal setup header with a surface-only refinement; and prominent Save/reuse. **What moved is removed from all decks, Balanced A is fixed, and the floating top review toolbar is gone.** Native product navigation and bottom Save/Alerts/Comments remain. Default demo-profile counts are16/8 account,17/9 portfolio and16/9 territory. Source/QA/release hashes are in state and manifests; no real-company RBAC or backend delivery is implied. See [`docs/PRESENT_FINALIZATION.md`](docs/PRESENT_FINALIZATION.md), [`docs/PRESENT_SAVE_RESUME.md`](docs/PRESENT_SAVE_RESUME.md), [`docs/PRESENT_SNAPSHOT_OPTIONS.md`](docs/PRESENT_SNAPSHOT_OPTIONS.md) and [`docs/PRESENT_ACCESS_REQUESTS.md`](docs/PRESENT_ACCESS_REQUESTS.md). Both lanes are initialized/promoted from the verified approved checkpoint; subsequent work is DEV only until approved.

## Preview

- Existing loopback server: [DEV](http://127.0.0.1:8772/present-dev.html?quick#a/P-002) · [PROD](http://127.0.0.1:8772/present-prod.html?quick#a/P-002).
- Or open the HTML directly; the embedded mock workbook removes the sibling-file dependency.
- Optional dedicated server: `python3 serve_present.py` → `http://127.0.0.1:8773/`. It serves only the two official HTMLs, never directories or private runtime files.

## Documentation map

| Read | What it covers |
|---|---|
| [`docs/PRESENT_WORKFLOW.md`](docs/PRESENT_WORKFLOW.md) | Development, approval, promotion, rollback, packaging and source ownership |
| [`docs/PRESENT_PRODUCT.md`](docs/PRESENT_PRODUCT.md) | Welcome, setup, deck modes, comments/notes, alerts, data meanings |
| [`docs/PRESENT_ARCHITECTURE.md`](docs/PRESENT_ARCHITECTURE.md) | Native APIs, layer order, source map, caches, browser storage and backend boundaries |
| [`docs/PRESENT_BRAND.md`](docs/PRESENT_BRAND.md) | Mesh geometry, guide evidence, approved motion adaptations and domain colour boundaries |
| [`docs/PRESENT_QA.md`](docs/PRESENT_QA.md) | Exact evidence, fixtures, passed checks, skipped checks and future integration gate |
| [`docs/PRESENT_KNOWN_ISSUES.md`](docs/PRESENT_KNOWN_ISSUES.md) | Pending decisions, limitations and production blockers |
| [`docs/PRESENT_MERGE_HANDOFF.md`](docs/PRESENT_MERGE_HANDOFF.md) | Instructions for a later human/AI to integrate Present safely |
| [`PRESENT_HANDOFF.md`](PRESENT_HANDOFF.md) | Current entrypoints and historical evolution |
| [`WORKLOG.md`](WORKLOG.md) | Dated work, verification and user decisions |

## Prerequisites

Viewing needs a modern browser only. Building needs Python3 and Node.js; the focused browser verifier also needs Playwright with Chromium. Build/promotion/packaging use Python's standard library and do not require a backend or login. Do not install libraries or change gateway/auth settings without a separate need.

## Daily work

1. Read `CLAUDE.md`, this README, `presentation-state.json`, the source manifest and the relevant product/architecture notes.
2. Edit only the relevant **`presentation-src/layers/`** file(s). Do not hand-edit generated DEV/PROD HTML.
3. `python3 build_present.py` — validates JavaScript and writes **DEV only**.
4. Run the focused checks relevant to the change; `python3 verify_present_workflow.py` checks packaging/offline, six-mode counts and selected interactions.
5. Show the change for approval. Update local docs/WORKLOG with actual results and limits.
6. Only after approval: `python3 promote_present.py --approval "Actual user approval" --label short-change-name`.
7. `python3 package_present.py` — creates the current PROD handoff ZIP from its immutable release, not unapproved DEV.

The first checkpoint uses `--initialize` with the user's workflow-initialization request. Later promotions do not use that flag. `--dry-run` checks the promotion gate without writing.

No Git repository/branch is created by this workflow. “Dev branch” means the DEV file/source lane; no commits or pushes occur here.

## Canonical source and history

- `presentation-src/page.template`: frozen legacy host shell, preserving the original app. **Not a replacement production application.**
- `presentation-src/layers/`: 37 extracted source slots, including the local mock-data bootstrap. The manifest preserves exact placement/order and patched effective code.
- `presentation-src/assets/c360-registers.xlsx`: fictional source workbook embedded on build.
- `presentation-src/legacy-present/`: 12 added / 2 modified native Present files and their relevant frozen ancestors, for later merge comparison.
- `presentation-src/reference-native/`: 22 read-only native Present API/style references; not replacement host code.
- `presentation-src/manifest.json`: seed/provenance, source slots and pending decisions.
- `releases/<UTCstamp>-<label>/`: immutable approved HTML/source/docs/QA snapshot and `release.json` approval/file hashes.
- `qa-evidence/`: preserved historical phase reports and current hash-bound workflow results.
- `out/present-prod-handoff.zip`: portable source/docs/PROD/release package. It contains no private browser state.

Older `out/present-*.html`, Bookings experiments and their builders remain **historical/build inputs**, not extra active versions. Do not delete or relocate them blindly. New work no longer uses that chain as its daily builder.

`source-round5/` still contains the earlier 14 native Present differences. `pg.py status` reports those legacy changes, **not** all canonical runtime layers. Do not mistake an unchanged legacy status for no DEV changes. Use the source/release manifests as well.

## Future merge: separate authorization

The real workspace, its Reliability/other tabs, and real docs remain read-only here. Do not run `pg.py combine` or overwrite the production project's HTML just because a local PROD checkpoint exists.

Give the later owner `out/present-prod-handoff.zip` and `docs/PRESENT_MERGE_HANDOFF.md`. The PROD HTML is the UX reference; integrate/port **only compatible Present changes**, preserve the target's current other tabs, and omit the mock-data bootstrap. Frontend mock roles/localStorage/alerts must not be represented as secure auth, shared comments or delivered notifications.

## Continue in another AI thread

> Read CLAUDE.md, README.md, presentation-state.json, presentation-src/manifest.json and the relevant docs. Continue in presentation-src and build DEV only. Keep PROD and immutable releases unchanged until the user approves promotion. Do not reset to R5-93, rerun the original initial assignment, edit real/protected files, read secrets, or perform a merge. Report the current DEV/PROD hashes, pending decisions and the focused next task.

Image budget: follow `CLAUDE.md`; use contact sheets and avoid old-shot browsing. No `.env*`, credentials, private browser runtime, `.rehearsal`, TLS/proxy bypass, real data import, commits, or unrequested deployment.
