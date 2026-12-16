# Present · Save and reuse (DEV, review pending)

Status: the user accepted save/reuse on2026-12-09. It is included in the approved finalization checkpoint; current PROD/release comes from presentation-state.json. The tests below retain their original0f0bcb44 target/counts; finalization adds removal of What moved (single full16/brief8).
DEV `0f0bcb447c654a026af03557319298d9` (built 2026-12-09). Evidence: `qa-evidence/save-resume.json`, sheet `out/shots/present-save-resume-2x.png`.

User ask: the Save option was hard to find, and having to configure a new presentation every time was bad.

## Native API reused (nothing new stored)

- Store: `sentinel.present.v1` in localStorage, `{v:1, saved:{<userId>:[record…]}}`, one list per signed-in person (`prsMine`). Memory fallback when the browser keeps nothing (`prsStore`, `prsStoreSave` returns false).
- Record (native `prsCfg` + `prsSavePres`): `id`, `created`, `owner`, `name`, `role`, `updated`, `opened`, `n` (slides at save), `scope`, `acct`, `acctName`, `pick`, `extra`, `depth`, `quick`, `alerts`, `aud`.
- Dirty: `prsDirty()` compares `prsCfgSig` (scope, pick, extra, depth, aud, alerts on) against the saved record `PRS.savedId`.
- Save: `prsSavePres(name, asNew)` updates the record with `PRS.savedId` in place, or creates one (asNew or no savedId).
- Open: `prsOpenPres(id, run)` goes to the record's own account when it is another one, then `prsApplyPres` restores scope, depth, pick, extra, room and alerts and either plays it (`prsStart(…, 'saved')`) or opens Metrics. The role is never restored from the record: the current profile stays.
- Stage: `#prs-hsave` on the native bar (the same bar in full screen and in the presenter notes), Ctrl/Cmd S, the native name dialog (`prsStageSave`: Save, or Update plus Save as new).
- In-session place: `PRS.cont` / "Continue where you left off" (page lifetime, not stored).

## What changed (canonical `pwlc-script.js` + `pwlc-style.css`, one appended `psav-` IIFE and style block)

Archived first: `out/archive/before-save-resume-20261209/`. Native app, `page.template`, `source-round5`, the manifest and the setup header are untouched.

1. **Welcome.** When the person has saved records, the start box shows **Your presentations**. A card holds the latest record: this account's records come first, then the most recently opened or saved. It shows name, Full/Brief, slide count and "Saved <native prsWhen>". Its actions are **Open presentation** (primary, plays it; Enter) and **Edit setup** (opens it at Metrics). **New presentation** is the secondary action below, and **All saved · n** opens the native Saved step when there is more than one record. A quiet "Saved in this browser" note sits on the right. With nothing saved, the box shows **Create presentation** (straight to Scope; Enter) and "No saved presentations yet …". The New/Saved chooser is no longer shown. The native in-session Continue gets "not saved, this session only" when the deck is unsaved or changed.
2. **Metrics.** A secondary **Save presentation** button sits beside Start, at the same height. Its label carries the state: Save presentation / Save changes / Saved / Not stored. On the first press it opens a name dialog with native default `prsDeckTitle()`, the meta line (scope · depth · slides) and Save. Enter saves and Esc closes, with focus returned to the button. Saving does not start the presentation. On a saved deck that has changed, the press updates the same record in place with no dialog. On a clean saved deck, it opens rename / Save as new. Ctrl/Cmd S does the same. Start stays the quick unsaved run. While Save is in the dock the summary gives way, as it does for the native Resume, so the deck map keeps its width. Its figures are still in the rail (areas, metrics) and in the dialog (slides). On phones the button is icon-only, with its label in aria-label.
3. **Stage.** The native `#prs-hsave` is filled and labelled: Save presentation / Save changes (petrol), Saved (teal check), Not stored (mustard). A changed saved deck updates on one press. A new or clean deck opens the native dialog, with its two lines corrected to point at Your presentations. Full screen uses the same bar. No in-slide button and no second toolbar.
4. **Truth.** A write counts only when the record reads back from localStorage with the same id, updated time, name and signature. If it does not read back, the deck shows Not stored and the toast reads "Not stored: … this browser keeps nothing, so for this page only". The dialog and the welcome say "This browser is not storing presentations". Nothing remains after a reload.
5. **Access.** A saved record never switches the profile; that is native behaviour. Metrics in a record that the current profile cannot open are held aside: never selected, drawn or counted. That includes native locks and the DEV demo locks (sales.dm: CLV native, Pricing and Reliability demo). Held ids are put back into the record when it is updated, so a later profile with access still finds them. A record with held ids shows no stale slide count. Instead it shows "n metrics outside your access stay out". A record saved under another role says "Saved as <role>: opens with your current access". The customer room is restored natively and gated natively.

## QA (`python3 preview_save_resume.py`, findings [] errors [])

- Empty storage: Create presentation; Metrics Save presentation; the first save names the record and creates 1 record (17 slides, SDM). Win/loss off then Ctrl S, and Brief then Save, each update the same id (record count 1, n 16, then 9). Back to Full + Win/loss, Start, stage Save changes, one press updates (n 17, Saved). Clean Save and Ctrl S open the native dialog (Update disabled, Save as new). Esc returns focus.
- Full screen: the bar's Save is visible inside the fullscreen element and opens the dialog. Presenter N, alerts A on/off and comments C are representative and still work, with no extra records.
- Setup return keeps savedId and name. After a reload, the welcome card appears with no chooser. Enter plays it: same id, 17 slides, Saved, role sales.dm, no ltv/pr/rel. Back goes to the native Saved step. Edit setup restores Full + picks at Metrics with Saved. New presentation gives an unsaved deck and leaves the record count at 1.
- Legacy synthetic record holding ltv/pr/rel (n 19): the card shows no 19, plus "3 metrics outside your access stay out". When opened, it plays 17 slides with none of the locked three, which are held aside, and stays Saved (not dirty). At Metrics none of the three are checked or tiled. On update, ltv/pr/rel are kept in the record. A record saved as sales.ae opens as sales.dm with 17 slides and carries the "Saved as" note.
- Storage blocked (get/set throw) and setItem failing: Not stored on Metrics and the stage, a failure toast, a dialog note, and nothing after reload.
- Geometry at 1440/1280/390: the setup header, dock and Start rects are within 1px of `config-restored.json`. The deck map is at least the baseline width (615 vs 579, 511 vs 475) with the same title state. No overlap, no sideways scroll. Reduced motion gives 0s. Scan clean.
- Skipped: 83/70 sweep, P-010/P-008, the portfolio/territory save round trip (scope restore is native `prsApplyPres`), PROD verify, video.

## Limits

- Records stay in this browser per signed-in demo person (prototype); there is no server, sharing or email. No autosave was added, because the native app has none.
- The card's slide count is the native `n` from the last save. It is hidden when the record holds metrics outside the current profile.
- The welcome shows the latest record only; the rest are under All saved (the native Saved step, with Present / Edit / Delete).
- Existing older verifiers that click `#prs-wz-go` → `#prs-wc-new` on the welcome need `#psav-create` / `#psav-new` instead.
