# The studio's front of house

Built as DEV `580c2029186572d5ca19505d05917f0f`; the current DEV is `422a1124ca00412cbb55d5c8d14be95e` (adds the tooltip cards, `PRESENT_TOOLTIP_CARDS.md`). 2026-12-13, mockup mode, pending review. Source: the `STH` block at the end of
`presentation-src/layers/pwlc-script.js` and of `studio-hero-style.css`. Earlier layers: `context/before-portfolio-20261213/`.

## What was asked

"At least home screen, there's a lot chance to improve ... to make a first impression, I want to uplift this entire presentation
studio experience." The three setup steps (scope, depth, metrics) "look okay": they are restyled to match and nothing in them moved.

## The home

- **Daylight band.** A full-width band behind the hero in the Overview tint, carrying the Cell Form mesh (the cover lattice, two
  rows). It builds once on arrival with the brand's own choreography (`__pbm.cellsIn`, the one every slide uses) and then stays
  still. The lattice's left edge dissolves inside the drawing, as on a slide.
- **Ready to present.** The account in view as a run of show on a glass panel: Overview and the four areas, each with its chapter
  tint and its native lead figure (`__pwlc.lead` → `prsWzFig`, so access, the customer room and "nothing on record" read as in
  the snapshot), the slide count and minutes of the full review (`prsFlowSeq`, `prsMinutes`). **Present now** opens the full deck
  in one press, **Brief** the brief; a line opens the full deck at that chapter. All three go through the page's own
  `__presentAllOpen`. It replaces the "You are viewing" card with the fleet dot matrix, which stays in the DOM and returns if the
  run of show cannot be drawn.
- **Create presentation** keeps its place, its Enter key and its behaviour. Under it, **Several accounts** and **A territory**
  go straight to Step 1 with that scope chosen (they run the native New presentation and press the native option).
- **Saved presentations**, the **account snapshot** with its health panel and **Your access** keep their order and behaviour, on
  the new neutrals.
- **One entrance**: the band, then the panel rising, its lines in turn, the slide count and the health score counting up, the mesh
  cells arriving. About 1.7 s; none of it on a quiet re-render or with reduced motion.

## Paint

Cool neutrals replace the cream in flow mode (variables overridden on `.prs.psh.sth[data-mode="flow"]`), Archivo for figures,
one blue for actions (`#3D8FE8 → #1F6FD0`), orange only for the chosen option and the brand mark, the mono label face retired in
the studio. The stage's surround takes the same cool surface (background only; no slide rule or variable is touched).
On the Metrics step of a set or a territory, the "always in it" note reads "overview and account health".

## Checks

Every action driven in a live page with no page errors: Present now (19 slides), Brief (8), a line (opens at that chapter),
both shortcuts (Step 1 with the scope chosen), Enter, Escape back to the home, a saved territory presentation listed and styled.
No horizontal overflow at 390, 820, 1280 and 1920 wide. `verify_present_workflow.py` PASS (it includes the narrow welcome and
reduced motion). Not rerun: the welcome's older focused checks, contrast, forced colours (the band is hidden there).

## Open, for review

- The fleet dot matrix is no longer on the home. Say so if George wants it back; it is one CSS rule.
- The run of show repeats the health score the snapshot states below it.
- The setup steps and the stage chrome were recoloured only; their layouts are the earlier ones.
- Evidence: `out/shots/present-studio-home.png`, `out/media/present-studio-territory-motion.mp4`.
