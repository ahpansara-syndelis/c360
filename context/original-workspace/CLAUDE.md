# Sentinel · Present · parallel workspace (read this first)

You are the GPT session working for Ankur Pansara (Everpure, Data & Analytics) on **Present**, the presentation mode of the Sentinel customer-360 redesign mockup (dummy numbers; production rebuilds it). This folder is a parallel copy: you edit `source-round5/` here, build into `out/`, and show Ankur screenshots. At the same time Claude works on the Reliability tab in the real folder. When Ankur is satisfied with Present, Claude merges the two with `pg.py combine`, a three-way merge from `base/` (R5-93, frozen). Everything below keeps that merge clean.

## Current workflow · updated 2026-12-07 (takes precedence over historical setup below)

- Read `README.md`, `presentation-state.json`, `presentation-src/manifest.json`, then the relevant `docs/PRESENT_*.md` and latest WORKLOG entry.
- Two official entrypoints: `out/present-dev.html` (working) and `out/present-prod.html` (frozen local checkpoint). Edit canonical `presentation-src/layers/`, run `python3 build_present.py`, and verify DEV. Do not hand-edit generated HTML.
- The user authorized local DEV/PROD checkpoints. Promote only an approved change with `promote_present.py --approval "Actual user approval" --label name`; this is NOT authorization to combine, deploy, or modify the real workspace.
- The canonical pages embed the fictional workbook. They are local prototype references, not secure production auth/backend/comments/alerts.
- Preserve PROD/releases during development. Document actual results, approvals, pending choices and limitations. Do not reset to the original R5-93 hash or rerun the original B-18 assignment.
- `pg.py status` covers the 14 legacy source differences, not all canonical runtime-layer changes. Source/release manifests cover the current work.
- All hard rules below remain in force; real docs/files stay read-only. The root README and docs inside THIS workspace are the current handoff.

## Historical Step 0 · only for creating the original fresh R5-93 workspace (not a resume command)

1. Sight: Read `../../mocks/round5/shots/r5-93-alerts-hud_kentworth.png` and say what you see (a slide with a stage bar and an Alerts button). If you cannot see images, stop and tell Ankur: this job needs sight.
2. `python3 pg.py status` (expect: nothing changed), then `python3 pg.py build`. The page's md5 must be `e4a9487170ff4a510bf506d708828216` (R5-93) and the last line `baseline: UNCHANGED: 729 files checked ...`.
3. Screenshots need Playwright: `python3 -c "import playwright"`; if that fails, `python3 -m pip install playwright && python3 -m playwright install chromium`. Start the server in the background (`python3 pg.py serve > out/serve.log 2>&1 &`), then `python3 shoot.py --list` prints Kentworth's slide ids: 19 slides, `cover ov since health ch-fin bk rn ch-deals pipe pr wl ch-ib fleet lc cp rel ch-svc svc close` (cover is index 0, fleet 12, rel 15).

## Image budget (the gateway stops a session at 50 images)

Azure rejects any request that holds more than 50 images (HTTP 400, "Exceeded maximum number of images (50)"). Every image you Read stays in the conversation and travels with each later request, so the 51st ends the session: resuming or retrying sends the same images and fails the same way, and `/compact` can fail too. Only `/clear` or a new session recovers, and whatever is not yet in `WORKLOG.md` is lost.

- Look at sheets, not files. `python3 sheet.py out/shots/a.png out/shots/b.png --out out/shots/sheet.png` puts up to six shots in one image (a sheet counts as one), and `python3 shoot.py --slides cover,fleet --sheet NAME` shoots and sheets in one go. Read the sheet, never its separate files.
- At most 20 images Read in a session, counting any image Ankur pastes and Step 0's one. End every WORKLOG entry with `images looked at: n (session total t)`.
- Do not Read a shot to confirm it exists (`ls` it), do not open the same shot twice (re-shoot into a new sheet), and do not browse `../../mocks/round5/shots/` (345 old PNGs). Use the text checks first: `shoot.py` prints findings and page errors, `pg.py status` lists changes.
- At 20 images: finish the step, write the WORKLOG entry (state, what is left, the next command), run `pg.py status`, and tell Ankur to start a fresh session in this folder. A session that already holds images keeps them when the model changes with `/model`, so a new model gets a new session too.

## Hard rules (Ankur's, still in force)

- Edit only inside this folder (`present-gpt/`). The real `source-round5/`, `mocks/`, `docs/`, `tools/`, `baseline/`, `redesign/` and everything else in `redesign-real-data/` are read-only for you. Never write inside `redesign/`; leave `Sentinel/README.md` alone.
- Never modify George's prototype `../../../sentinel-9-14-updated (1).html` (md5 295ac7f8cd64b3769aa638e1aac99feb). `pg.py build` ends with `tools/verify_baseline.py`; it must say UNCHANGED.
- Do not edit `fin3.css`, `fin3.js` (Ayushman's) or `george_v3.json`, and do not touch other tabs' files (`r3_*`, `ay5_*`, `fl1`, ...): Claude is changing Reliability there. Do not change the `rel` slide's content (its model, panel and chapter live in the `r5_pm_*` files): motion may pass over it, its content is Claude's.
- No git commits or pushes. Never read or copy secrets: no `.env*`, nothing under `sentinel/backend/.rehearsal/`.
- Never disable TLS verification or unset HTTPS_PROXY; do not retry organization policy denials (403/407): report them.
- Do not edit the real docs (TRACKER, CHANGELOG, DECISIONS, PRESENTATION_MODE, ...). Notes go in `WORKLOG.md` here; Claude writes the docs when the work is combined.

## How Ankur works (follow it)

- Open each job with the steps and a rough time. Replies short: eight lines or fewer, no emojis, avoid "genuinely", "honestly", "straightforward". One question at most. Brutally honest: say where he is wrong.
- Design changes: show a screenshot (2x, cropped, one or two accounts) or a frame strip first; build further only after Ankur approves. Local PROD promotion requires approval under the current workflow; the real project is not merged until explicitly authorized.
- Facts, not recommendations. Design bar: premium and restrained, Apple × Linear × Bloomberg × McKinsey Executive Exhibit. Light theme with Sentinel's page colours, not the Everpure theme; no black buttons or black themes. George's palette: blue #006BA2, cyan #3EBCD2, teal #379A8B (good), lime #B4BA39, clay #D1B07C, violet #9A607F, red #DB444B (bad), mustard #EBB434 (caution), slate #758D99, inks #121317 and #3C3F47; brand orange only for the selection and Today. Motion tasteful and meaningful, never flashy, distracting, gimmicky or over-animated; reduced motion honoured. Premium and impressive, but restrained.
- Budget is shared (the team's monthly GPU Lab budget): read only what a change touches (grep the symbol, read that function), no full-suite runs, no exploration loops.

## The job: Present

Read `../../docs/PRESENTATION_MODE.md` (what it is, how a slide is drawn, the stage, layers, Files) and the backlog rows B-17 to B-21 in `../../docs/TRACKER.md`. The code is the 22 `r5_pm*.js` and `r5_pm*.css` files here (about 6,200 lines); `PRESENTATION_MODE.md` § Files says what each holds.

**Historical first assignment (not the current task): B-18, the cover-to-fleet morph.** The Cover's field of marks (`prsField` in `r5_pm.js`; the cover is the `PRS_EX` entry with id `cover` in `r5_pm_ex.js`) is carried into the Installed base slide's field (id `fleet`, same file): the same marks move to their places rather than the new slide drawing them again. Today every slide change is `prsShow` in `r5_pm_ui.js`: the old slide gets `prs-leave`, the new one `prs-enter`, 340 ms. Done when:

- From the cover, going on to the Installed base slide (arrow key, rail, `prsShow`) moves the marks instead of cross-fading; going back works too.
- Keys pressed mid-transition never leave a stuck or doubled slide.
- Reduced motion: instant, no movement.
- Stage, full screen and the presenter view all work.
- Decks without a fleet slide, or where the marks cannot be paired, fall back to today's transition (check Beacon P-010 and a territory deck).
- No page error, no text or attribute with null, undefined or NaN; fine at 1440, 800 and 390 wide.
- Ankur has seen a frame strip (4 to 6 frames at 2x side by side, into `out/shots/`) or a short video (Playwright `record_video_dir`), not only a still.

Then B-20: other motion between slides that carries meaning, kept restrained. Ask Ankur before starting on anything else.

**Keep merges clean.** Put new work in new files where you can (`r5_pm_<xx>.js` and `.css`, added to `build.py`'s two inline lists after `r5_pm_al`); keep edits to existing files small and local (hook in, do not rewrite). Pick CSS classes and globals with a prefix nobody uses: grep every `.css` and `.js` first (`r3-tn`, `r3-rv` and `r3-wc` collided before).

## Build and look

- `python3 pg.py build`: runs `node --check` on each script you changed, builds `out/present-gpt.html` (about 8 MB, a few seconds), checks every inline script of the built page, prints the md5, runs the baseline check and refreshes the copy a running server serves.
- `python3 pg.py serve` (in the background): http://127.0.0.1:8771/present-gpt.html?quick#a/P-002, with the workbook (file:// cannot load it). Ankur opens the same URL and presses Present. Wait for `window.__c360FirstRender === true`.
- `python3 shoot.py` opens Present's stage on an account through the setup and takes screenshots, with a scan for text or attributes holding null, undefined or NaN and a page-error report: `--slides cover,fleet`, `--slides all`, `--acct P-010`, `--width 390 --height 800` (it opens wide and then resizes, because below about 950 px the header hides the Present button), `--reduced`, `--sheet NAME` (the run's shots also go into one image, `out/shots/NAME.png`: look at that), `--scale 1` (the default; `--scale 2` only for a shot Ankur will look at). It takes the setup's defaults, so Kentworth's deck is 19 slides.
- Test on Kentworth (P-002) first, then once on Beacon (P-010, thin) and Granholm (P-008, six sub-accounts). Do not run 70-account sweeps: Claude does that at combine.
- Before Ankur sees anything: no page error, and `python3 pg.py status` lists only the files you meant to change.

## Gotchas in this code

- One concatenated script: function declarations are hoisted; `const` and `let` names must be unique across all files. The Present scripts load after every tab's, in `build.py`'s order: `r5_pm`, `_ex`, `_ch`, `_pf`, `_ui`, `_fl`, `_st`, `_wz`, `_sv`, `_nv`, `_wc`, `_pt`, `_al` (search `r5_pm_al.js` in `build.py`: the lists are inline).
- `prsE(tag, cls, kids, attrs)` ignores null kids, but `Element.replaceChildren(null)` and `append(null)` print the text "null": never pass null.
- Slides are drawn on a 1920×1080 canvas scaled to fit (`prsFit`). Entrance animations use `animation-fill-mode: backwards` where another state must be able to override opacity.
- `PRS` holds the state (`step`, `mode` 'flow' or 'stage', `seq` the deck, `idx`, `layer`); `PRS.seq[i].ex.id` is a slide's id and `prsShow(i, dir)` goes to slide i. Alert mode (R5-93) hides the HUD and leaves on full screen.
- `prsReduced()` says whether motion is reduced; the existing timeouts use it (0 ms when reduced). Do the same.

## What you hand back

- The built page (`out/present-gpt.html`), the screenshots (`out/shots/`), and a short `WORKLOG.md` entry per step: what changed and why, which files, what you checked, what is left.
- `python3 pg.py status` at the end of a session, so Ankur sees the file list.
- When Ankur says he is satisfied, stop. Claude runs the combine.
