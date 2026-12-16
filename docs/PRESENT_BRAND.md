# Present brand and motion contract

Updated 2026-12-07. This describes the approved local implementation and its references, not a new brand certification.

## Reference material

User-provided files remain in Downloads:
- `Everpure Brand Presentation Template.pptx`.
- Brand-guide captures ending `2026-12-04-18_40_31.pdf`, `18_41_09.pdf`, `18_41_48.pdf`.

Original workspace studies: `out/brand-template/TEMPLATE-NOTES.md`, `MESH-SPEC.md`, and `out/brand-reference/motion.json`.
Actual Clean motion reference: `out/brand-reference/downloads/motion-004/reference.mp4`.
These source studies include earlier implementation audits; do not treat an earlier one-cell placement as the current design.
Private SSO/browser profiles, tokens and process logs are never release assets.

## Current visual language

- Sentinel light surfaces and data colours; Familjen Grotesk; rounded slide box with Subtle depth only.
- No in-slide progress rail; the stage already provides its navigation rail.
- Everpure mark/wordmark and Powered by D&A in the footer; native source/as-of/page/drill action retained.
- No product photos in the active presentation breakdown.
- Balanced A is finalized; Overview keeps Whisper blue, Finance seafoam, Deals apricot, Install base lilac and Service rose. No palette selector remains.
- Domain header colour is navigation identity, not a chart series or good/bad status.
- Current categorical/status fills remain native; header contrast checks do not certify chart CVD accessibility.

## Mesh geometry and construction

The cell paths come from the template's own lattice, not a generic hexagon texture.
Cell Form uses filled, rounded cells with channels between them and recognisable Y-forks.
The current slide mesh uses hex height about400px within the990px slide box; full covers/dividers have their own native crop.
It bleeds from the top-right and follows the rounded slide edge; the regular header shows multiple cells, not a single stray line.
Settled white cells use78% opacity over the Whisper/domain band, with the approved inner-edge treatment.
Do not recreate it by tracing each cell with two outlines, cut holes around every word, rotate arbitrarily or change its proportions.
Keep readable text and source/scale labels; never imply that text contrast proves full brand-rule compliance.

## Mesh loading motion

Observed Clean reference: opaque cells arrive sequentially from a corner, slide along horizontal/60-degree lattice directions
or grow from a point; the channels open during motion and close at rest. No whole-pattern drift or rotating cells.
The guide does not prescribe the durations/easing used here.

Approved local adaptations:
- Top-right entry (the reference video uses bottom-right).
- Current first cell160ms on open/Replay,120ms on normal next/back.
- Stagger420ms; per-cell duration520ms; mesh completes1100ms on open/Replay and1060ms on navigation.
- `cubic-bezier(.16,1,.3,1)` is an estimated/adapted ease-out, not a published official curve.
- Every normal slide change rebuilds incoming cells; outgoing mesh is hidden to prevent old cells obscuring the new build.
- Reduced motion and rapid/repeated navigation are instant; no loop or queued builds.
- Frame/content entrances remain separate;1.1s describes the mesh, not the full loading/data/render pipeline.

Current source: `presentation-src/layers/pbm-script.js`, `pbm-style.css`, and the effective hooks inside `dk2-master.js`.
One animation owner (`__dk2` jobs/finish) controls the mesh; do not add a second independent queue or replay the old fade.
Geometry/figures must return to the identical settled state after Replay or interruption.

## Setup/welcome

The welcome snapshot uses domain-tinted plates and a neutral native Account health badge.
The connected setup uses a Whisper header/rail and native Focus lens, Focus depth and Chapter folios.
No additional mesh motif was added to the form: it did not improve continuity.
Preserve this separation instead of filling setup/card backgrounds with an unapproved decorative pattern.

Before changing brand behavior, compare with the source guide/video, distinguish observation from adaptation,
record the user decision, and recheck geometry/contrast/normal/reduced/interrupt behavior. Do not claim exact compliance from a guessed animation.
