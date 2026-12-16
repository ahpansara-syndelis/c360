# Present architecture

Updated 2026-12-07. Paths are relative to `present-gpt/`; start with `../README.md` and `presentation-src/manifest.json`.
This describes the local prototype contract, not APIs already available in a production service.

## Canonical workflow contract

| Path | Ownership / purpose |
|---|---|
| `out/present-dev.html` | Reproducible working preview; `build_present.py` writes DEV only |
| `out/present-prod.html` | Frozen LOCAL APPROVED/REFERENCE CHECKPOINT; never a live-deployment claim |
| `presentation-state.json` | Actual dev/prod hashes, checkpoints, and release pointers |
| `presentation-src/manifest.json` | Source slots, assets, preserved load order, and actual hashes |
| `presentation-src/page.template` | Immutable legacy/base prototype shell with source slots |
| `presentation-src/layers/<id>.css\|js` | Extracted, fully patched Present-only named blocks |
| `presentation-src/assets/c360-registers.xlsx` | Native fictional workbook for the reference's data bootstrap |
| `presentation-src/legacy-present/source-round5/` | The 14 legacy Present source differences |
| `presentation-src/legacy-present/base/` | Common ancestors for modified legacy files |
| `presentation-src/reference-native/` | 22 read-only Present API/style references; do not overwrite the current host with them |
| `releases/<UTCstamp>-<slug>/release.json` | Approval record and immutable release/source snapshot metadata |
| `qa-evidence/workflow-latest.json` | Current workflow/hash evidence, distinguished from historical phase QA |
| `out/present-prod-handoff.zip` | Whitelisted portable handoff from `package_present.py` |

The canonical source/build/promotion/package workflow is implemented. Exact source-slot filenames, content hashes,
approval-record fields and release ID come from the actual manifests, not this prose.
There are 37 source slots (36 retained runtime/style/asset blocks plus the mock-data bootstrap).
Initial DEV/PROD use welcome seed `08dcd0b184181ae4b598042174ba8feb`; embedded-data packaging changes their hashes.
`present-data-bootstrap` is at the earliest script slot; blocked-network file:// and workbook byte parity passed. Later promotions still require approval and hash-bound QA.
The initial copy does not choose palette A/B/C or authorize a real-app merge.

## Native source map

The original workspace paths below have readable copies in `presentation-src/reference-native/` in the portable package.
Those copies document dependencies; only the compatible legacy delta/runtime layers are merge inputs, never the entire old host.

| Source in `source-round5/` | Responsibilities |
|---|---|
| `r5_pm.js` | PRS, role/class proposal, model assembly, access, deck eligibility/order, drawing helpers |
| `r5_pm_ex.js` | PRS_EX registry: slide IDs, data requirements, room rules, native render/drill definitions |
| `r5_pm_ch.js`, `r5_pm_pf.js` | Chapter/area facts and compositions, access helper, prebuilt reviews |
| `r5_pm_ui.js` | Open/close, stage, slide nodes/navigation, fit, notes, keyboard, full screen, drill |
| `r5_pm_fl.js`, `r5_pm_st.js` | Earlier studio, people/directory, review/scope tools |
| `r5_pm_wz.js`, `r5_pm_wc.js` | Guided welcome/scope/depth/metrics, deck calculation, welcome access/cards |
| `r5_pm_sv.js`, `r5_pm_nv.js` | Browser-local saved presentations; navigation and stage-return helpers |
| `r5_pm_pt.js`, `r5_pm_al.js` | Aggregate models/slides and browser-local mock alert UI/store |
| Paired `r5_pm*.css` | Native Present layouts and interaction styles |

Legacy delta is **12 added files + 2 modified files**, not 14 modified ancestors.
Added: `r5_pm_{morph,access,scope,depth,metrics,slides}.{css,js}`.
Modified: `build.py`, `r5_pm_ui.js`; compare each with its frozen R5-93 ancestor.
New master/collaboration/domain/motion/setup/welcome work is runtime-layer work, not native-source promotion.
Protected `r3_*`, `ay5_*`, `fin3.*`, Reliability, and other host tabs are dependencies, never overwrite targets.

## Preserved runtime order and hook ownership

Native build order is recorded in `source-round5/build.py:77-84`; Present follows host tab code.
Native JS: `r5_pm`, `ex`, `ch`, `pf`, `ui`, `fl`, `st`, `wz`, `sv`, `nv`, `wc`, `pt`, `al`, then legacy extensions above.
The verified welcome contains the following additional named blocks; use the manifest for exact source paths/order.
- Historical Bookings chain: `bpx-script`, `ebx-script`, `slx-script`, `blx-script`, `tnx-script`, `pnx-script`, `skx-script`, `crx-script`, `tlx-script`, `clm-script`, `mx2-script`.
- Asset blocks: `ebx-assets`, `mx2-assets`, and later `dk2-assets` (`window.__DK2_ASSETS`).
- Collaboration: `pcx-style` / `pcx-script`; wraps fit/show/back/notes and alert targets/drawing.
- Master: `dk2-style`; `dk2-adapters`, `dk2-story`, then `dk2-master`.
- Aggregates: `dk2a-style` / `dk2a-script`; Brief: `dk2b-style` / `dk2b-brief`, after aggregate hooks.
- Mesh: `pbm-script` before `pdc-script`; domain tint: `pdc-script`.
- Setup/API bootstrap: `pcfg-script` (no visible review operator); refinement: `pcfr-script`; Dossier/health/access-demo/reason requests/save-resume/finalization: `pwlc-script`, last. Palette A is fixed by `pdc-script`; the finalizer removes since from native/saved paths.
- Domain/motion/setup/refinement/welcome styles retain their actual head positions; other styles retain their body slots.

Order matters: wrappers capture previous functions and install only after dependency-ready flags.
The old `dkm`/`pmo` master blocks and old auto-open operators were removed from the later page, not their historical files.
Bookings still adopts its 11-layer body. Do not delete the chain because a newer master exists.
Standalone `out/deck2-master.js` and `out/present-collab.js` are NOT the final patched inline code.
`build_present_agg.py:29-44` patches eligibility/as-of/header/drill/idle work and collaboration skips.
`build_present_full.py:29-37` adds master comment/numeric hooks; Brief/All combine their own skip selectors.
`build_present_brand_motion.py:22-31` patches open, cellsIn, no-nudge, and every-slide rebuild.
Extraction must preserve those effective patches, not just concatenate the earlier standalone files.

## State, model, and deck contracts

`PRS` is the native mutable singleton (`r5_pm.js:18-19`), not a backend/session identity.
Important fields: `open`, `mode`, `step`, `role`, `aud`, `scope`, `M`, `mkey`, `pick`, `extra`, `depth`, `deck`, `seq`, `idx`, `layer`.
`PRS.seq[i].ex.id` identifies the playing slide; `prsShow(i, dir, redo)` navigates.
`prsModel(A)` reads the helpers the host tabs read; `prsEnsure()` caches by account + `D.meta.today` and clears PRS.cache.
`prsFlowIds()` chooses area/metric IDs; `prsFlowDeck()` uses `prsDeck()` and `prsPlays()` to calculate the actual sequence.
`prsFlowGo()` / `prsFlowCan()` own step reachability; `prsFlowRun()` calls native Start after validation.
`prsFlowRole()`, `prsHasFor()`, `prsAccess()`, and `prsTabAccess()` own mock full/part/locked/pending decisions.
`prsDeck()` checks access before data presence; `prsLayerClose()` owns native popover dismissal/focus handling.
Single-account `prsDrill(d)` opens `hmOpenView(account, section, view)`; aggregate code selects a member ID first.
See `r5_pm_wz.js:65-148`, `r5_pm.js:198-254`, and `r5_pm_ch.js:121-125`.

## Master renderer and caches

Actual extension registry: `window.__dk2Adapters[id]`; families include metric/adopt/frame/story/cover/divider.
Metric adapters use native facts/evidence plus optional `chart(ctx)`; story adapters use `compose(ctx)`.
Use `out/deck2-adapters.js`, `out/deck2-story.js`, and the effective extracted master as the signature reference.
Do not assume this DOM adapter contract exists in a React/TypeScript host.
The master moves native nodes; failed composition redraws fresh native content instead of leaving half-moved nodes.
Reliability is frame-only: content nodes remain native. Bookings adopts the legacy composed body.
KPI strips use `RENDERERS[section]` in a detached host with temporary state/view/theme/motion changes restored in finally.
`matchMedia` is forced to reduced for that one call, avoiding captured zero/count-up tiles (`deck2-master.js:90-142`).
Strips use a WeakMap keyed by PRS.M and account/tab; neighbour nodes use model identity and role/room/form/page/scope/depth signatures.
Idle work precomputes strips/neighbours; non-neighbour jumps may still build synchronously.
The frame is visually persistent during swaps, not proof of one forever-reused DOM frame.
The master owns animation jobs/outgoing nodes/finish; `__pbm.cellsIn(P,t0,anim)` uses that owner, not a second queue.
`__dk2.replay()`, `finish()`, `jobs()`, and `outs()` are local debug/runtime hooks, not service APIs.

## Data, events, and browser records

Historical pages fetch local `c360-registers.xlsx`; `exec_preview_server.py:24-34` proxies it from loopback 8771.
Canonical packaging embeds the same 4.73 MB fictional workbook (70 accounts; parent reported zero real-data markers).
`present-data-bootstrap` handles only the intended local GET workbook request, leaving unrelated fetches native.
For plain opening of the two canonical filenames with no query/hash, it also initializes the demo URL to quick/P-002; explicit choices remain unchanged. Omit this standalone launcher along with the mock-data shim in the real host.
Offline/file:// support passed the blocked-network workflow check; omit this bootstrap/asset in a real-host port.
`D`/`IX`, `forAccount`, and native domain helpers remain authoritative; no new production data service is implied.
Current register as-of is 18 Aug 2026. Native fiscal years start in February (`george_v3.json:4273-4277`, bkFq).
Role proposals are in PRS_TEAMS/PRS_ROLES; team register plus sample directory supplies presenters, not real authentication.
Overview health uses `modelFor(A).comp.score`; PRS.M.health rounds it; the welcome badge reads that value.

| Storage key | Actual use |
|---|---|
| `sentinel.present.v1` | Native saved-presentation store (`r5_pm_sv.js:24,47-52`) |
| `sentinel.alerts.v1` | Mock alerts, `by[prsUser().id]`, scope key from prsAlrWhere (`r5_pm_al.js:17,41-53`) |
| `sentinel.present.comments.v1:<where>:<deck>:<slide>` | Single-user comments; memory fallback; `out/present-collab.js:33-48` |

Comments use `where = a:<account>` or `p:<model-key/name>` and `deck = saved:<savedId>` or `deck:<recipe/custom>`.
Example: `sentinel.present.comments.v1:a:P-002:deck:qbr:bk`; it is not a shared multi-user database.
Native events include keydown, pointer/click, resize, and afterprint; the master listens for reduced-motion changes.
Setup refinement uses a MutationObserver to re-place its footer map after native redraws.
No comment BroadcastChannel/postMessage/shared-storage synchronization contract is implemented.
A production port needs authorized data contracts, server-side RBAC/room filtering, real identity/approvals, durable comments/tags,
versioned deck records, and separate alert evaluation/scheduling/delivery/audit services. Frontend gates are not a security boundary.
