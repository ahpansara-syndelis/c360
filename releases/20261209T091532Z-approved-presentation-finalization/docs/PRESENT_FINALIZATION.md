# Present · approved finalization checkpoint

Status: the user approved save/reuse and requested these three final choices. Approved source/HTML `e86c76dbd18626dc997df6c3f347838e`,2026-12-09. This is the local PROD promotion checkpoint; actual release ID/hash is in presentation-state.json. It is not a real-project merge/deployment. Earlier PROD351eb5ab remains immutable history.
Evidence: `qa-evidence/finalization.json` (`python3 preview_finalization.py`, findings [] errors []), `qa-evidence/workflow-latest.json` (`verify_present_workflow.py` PASS, `dev-role-demo-finalized`), sheet `out/shots/present-finalized-2x.png` (normal welcome, clean stage).
Archive: `out/archive/before-finalization-20261209/` (pcfg-script.js, pdc-script.js, pdc-style.css, pwlc-script.js, manifest.json, verify_present_workflow.py, PRESENT_PRODUCT.md).

## 1. What moved (native slide `since`) is out of every deck

- `pwlc-script.js`, `pfin-` IIFE: the native `prsDeck` marks `since` out on every path (setup, quick decks/presets, prebuilt reviews, saved records). `prsSeedPick` never seeds it into `PRS.extra`. Metrics' Opening no longer offers it; Cover, The company and Account health stay.
- `psav-`: `prsCfg` never writes it, and `prsApplyPres` applies an older record without it. Such a record is not counted as changed for that alone (`prsDirty`), and its next save drops it. Locked metrics stay held as before.
- Unchanged: Overview, Account health, the portfolio opening (`p-book`, `p-look`), native order, and the customer/role gates.
- Native counts, Sales · District manager (DEV demo locks CLV/Pricing/Reliability):

| Scope · depth | Before | Now |
|---|---|---|
| Single account · full | 17 | 16 |
| Single account · brief | 9 | 8 |
| Portfolio · full | 17 | 17 |
| Portfolio · brief | 9 | 9 |
| Territory · full | 16 | 16 |
| Territory · brief | 9 | 9 |

- `window.__pfin = { removed: ['since'], palette: 'A', operator: false }` is the flag. `verify_present_workflow.py` expects the counts above only when the flag is present; PROD, which has no flag, keeps 17/9/17/9/16/9 (demo) or 19/9/19/9/18/9 (product baseline).

## 2. Domain palette A · Balanced is final

- `pdc-script.js` has a single set: Overview whisper blue #7CD8FC, Finance seafoam #99DCC4, Deals apricot #F5C289, Install base lilac #BFB5EF, Service rose #ECB1C7. The selector is gone. `?palette=` is ignored, and a stale `data-pdc-palette` is put back to A. `pdc-style.css` keeps only the A rules. The pwsx welcome tints read the same set.
- Chart and status colours are unchanged.

## 3. The floating local review bar is not rendered

- `pcfg-script.js` no longer creates `#dk2a-op` (Setup, Present, scope/depth, Replay, Go to, colour set). The page API stays for tests and internal use: `__presentAllOpen`, `__pcfgOpen`, `__pcfgSetup`, `__dk2aGo`, `__dk2.replay`.
- Kept: the native product bar and profile, setup Back/Continue/Start with Save presentation, and the stage's bottom bar (Save, Alerts, Share, Presenter, Overview, Download, Full screen). The Comments button gives way to the docked panel, as before, and C focuses its composer.

## QA (focused)

- Welcome: no `#dk2a-op`, palette select or review controls. The middle of the product bar is the product bar, no fixed nav, and all 4 API functions exist. Palette A, Dossier and health present, no sideways scroll.
- Setup path: Opening = Cover, The company, Account health. Header rects within 1px of `config-restored.json`. Full gives 16 slides (ov and health kept, no since, no locked metrics); Brief gives 8. Bands for the five domains equal A. A stale attribute C reverts to A, and `?palette=B` stays A with A bands.
- Six native paths give 16/8/17/9/16/9, with no since and no locked metrics; p-book and p-look are kept for portfolio and territory.
- Bottom bar: Save writes a record with no since (n 16) and shows Saved. Alerts turn on and Esc leaves them; comments via C.
- An older record with since plus ltv/pr/rel opens at 16 slides as Saved, with no since and role sales.dm. Edit shows no What moved. Updating it drops since and keeps the held locked ids (n 15 after Win/loss off; 1 record).
- 390: no bar, no scroll, Opening without What moved, 16 slides; scan clean at 1440 and 390.
- Skipped: 83/70 sweep, P-010/P-008, full role matrix, PROD verify, video. `preview_save_resume.py` still expects the earlier single-account full count of 17; it now reads 16 and needs that number updated before it is rerun.
