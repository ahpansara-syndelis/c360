# Present development and release workflow

Updated 2026-12-07. This workflow is local to `parallel/present-gpt`; it performs no Git commit, deployment or real-project merge.

## The two lanes

- **DEV:** `out/present-dev.html`. Built from `presentation-src`; current work may include pending review choices.
- **PROD:** `out/present-prod.html`. An approved/reference checkpoint, frozen until the user approves promotion.
- First initialization takes the latest verified welcome-with-health implementation. Both lanes begin with the same HTML.
- The initialization request was not a blanket approval of palette choices. The user subsequently finalized Balanced A on2026-12-09; local PROD still does not mean an actual deployment.
- Other candidate HTMLs are historical; do not use them as new active versions or delete build history blindly.

## Where to change code

`presentation-src/manifest.json` lists the ordered source slots and support files.
`presentation-src/layers/` contains the current fully patched Present CSS/JS, not earlier unpatched candidates.
`presentation-src/page.template` preserves the old host app and places those slots. Treat it as frozen.
`presentation-src/assets/c360-registers.xlsx` is the fictional native register embedded into each build.
`presentation-src/legacy-present/` contains the 14 native Present differences and relevant ancestors for a later merge.

Edit only the layer(s) for the requested feature. Do not change protected host code or put real data/credentials into this mock.
An intentional template/data rebase needs review; do not alter other tabs to make a Present change work.

## Build DEV

```sh
python3 build_present.py
```

The builder:
1. Checks the legacy template hash and fictional-workbook real-account markers.
2. Assembles source slots in their original locations and embeds only the local workbook GET bootstrap.
3. Syntax-checks inline JavaScript (including the native app).
4. Writes DEV and its source/output hashes to `presentation-state.json`.
5. Asserts that PROD did not change.

If generated DEV was manually edited, the builder stops. Inspect those edits and bring them into canonical source first.
Changing DEV source invalidates earlier QA; a report must match both current HTML and source hashes.

## Verify and review

```sh
python3 verify_present_workflow.py
```

This is a packaging/representative smoke check, not a full-account or full-role suite:
- blocked-network `file://` rendering with embedded-workbook byte parity;
- welcome health 55/100, six fixture deck counts, master/comment/alert targets and mesh completion;
- narrow welcome/reduced motion and selected role rules.

Run additional focused checks for the actual feature and record them in WORKLOG and QA notes.
Show a visual change before claiming approval. Historical reports stay labelled with their original target hashes.

## Promote only after approval

```sh
python3 promote_present.py --approval "Actual user approval" --label short-change-name
```

The first requested baseline uses `--initialize`; later promotions do not.
`--dry-run` checks the same gate and writes nothing. Missing/empty approval, stale QA, changed source, changed PROD or incomplete docs stop promotion.

Promotion creates `releases/<UTCstamp>-<label>/` with approved HTML, source, docs, QA, actual approval and SHA-256 file hashes.
Only after that snapshot is complete does it replace PROD and update state/history.
No subsequent DEV build changes this snapshot. Never edit a release in place.
Do not promote unrelated unapproved changes along with a feature the user liked.

## Package the approved checkpoint

```sh
python3 package_present.py
```

Output: `out/present-prod-handoff.zip`.
The packager reads the immutable PROD release, verifies listed files/hashes and rejects unexpected files/symlinks.
It does not collect the working DEV, browser storage, private brand-browser runtime, whole Downloads or a whole project tree.
The ZIP preserves editable source/docs/tools plus the frozen release and `out/present-prod.html`.
Its `out/present-dev.html` is seeded from that approved PROD snapshot, never copied from unapproved working DEV.
Matching post-copy PROD QA is included when its HTML/source hashes agree with the frozen release.
The HTML embeds its fictional workbook and works without a sibling data file; the source workbook is also in the source snapshot.

After extraction, open `out/present-prod.html`, then read README/state/manifests before making changes.
An extracted package can rebuild DEV from its source; keep the frozen PROD until a new approved release.
The package carries the current frozen release, not every prior checkpoint/experiment; keep the original workspace for older history.
The original source/historical candidate tree is not necessary for the canonical builder.

## Reproducibility and rollback

Build twice without source changes: DEV bytes/hash must match. Build after a promotion: PROD bytes/hash must remain unchanged.
Do not alter a protected file just to satisfy a dated legacy candidate guard.

For a rollback, obtain approval and identify the exact immutable release. Archive current canonical DEV source first.
Restore the approved `presentation-src` snapshot into the DEV lane, rebuild, verify, then promote it as a new release.
This keeps audit history and avoids hand-editing PROD. There is no automatic rollback/deployment service.

## Tracking and ownership

- `presentation-state.json`: current dev/prod hashes, release IDs and history pointers.
- `releases/<id>/release.json`: approval scope, HTML/source hashes, pending decisions and frozen file map.
- `qa-evidence/workflow-latest.json`: current DEV hash-bound smoke evidence; `workflow-prod.json` verifies the copied PROD.
- `WORKLOG.md`: decisions, code/doc changes, actual tests, failures/fixes and skipped checks.
- `docs/PRESENT_KNOWN_ISSUES.md`: unresolved limitations; do not silently turn them into production acceptance.

Update relevant docs when behavior/data/contracts change, and handoff/status pointers after promotion.
A documentation-only change does not prove a code change passed QA.

## Future real-project integration

Read `PRESENT_MERGE_HANDOFF.md`. PROD is the reference, not permission to replace the host application.
Omit the fictional workbook fetch shim; preserve the target's current Reliability and all other tabs.
Production identity, server RBAC, durable comments and actual alert evaluation/delivery are separate implementation work.
