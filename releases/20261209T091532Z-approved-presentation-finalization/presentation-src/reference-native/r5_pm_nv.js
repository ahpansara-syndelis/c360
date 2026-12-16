/* ══ Round 5 (R5-90, draft) · Present: the way in, through and out ═══════════════════════════════════════════════════════════
   Ankur, 30 Nov: "confusing between back and escape button, no back button ... build proper in and out flow like a software tool",
   then "think like a product owner, business owner, business leader and C level ... work on improvement from start to end".
   TWO VERBS, NEVER MIXED. Back goes up one level and says where to (top left in the setup, the left end of the stage's bar); Esc is
   Back, and so is the browser's Back. The cross at the top right leaves Present from anywhere. A level is, from the top: a panel
   (a menu or a sheet), then on the stage the blank screen, the notes or the overview, then the stage itself (to Ready, the
   place kept), then each step, then the welcome, then out.
   IN: the welcome leads with the account in three figures and one button that presents the review written for the role (Enter);
   composing is the second way, the prebuilt reviews the third. Leaving keeps your place for as long as the page is open: the welcome
   then offers "Continue where you left off". READY is the room before the room: the audience (internal, or a customer, which leaves
   out what is marked internal), the run of the show, and Start, or Resume at the slide you left. OUT: the stage's bar carries Back
   and the cross; the notes become the presenter's console, the bar inside them; ? shows every key.
   R5-92: Ready, the prebuilt reviews and the audience switch are gone (Ankur: "after content ... directly start the presentation");
   the stage returns to Metrics, or to Saved when a saved presentation was played from there. ══ */

const PRS_STEPN = { welcome: 'Home', saved: 'Saved', scope: 'Scope', depth: 'Depth', content: 'Metrics' };
/* a figure's few words on the welcome's account card (the tiles' are shorter: PRS_SCAP) */
const PRS_HCAP = { bk: 'booked, last 12 months', rn: 'renewals due, 12 months', pipe: 'open pipeline', fleet: 'arrays installed', lc: 'support ends within 12 months' };
const prsXSvg = () => prsSvg('svg', { viewBox: '0 0 16 16', 'aria-hidden': 'true' }, [prsSvg('path', { d: 'M3.5 3.5l9 9M12.5 3.5l-9 9' })]);
const prsArrowL = () => { const s = prsArrow(); s.style.transform = 'scaleX(-1)'; return s; };
const prsAgoShort = ts => { const m = Math.round((Date.now() - ts) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : Math.round(m / 60) + ' h ago'; };

/* ── The browser's Back is Back: one entry while Present is open, put back after every step that leaves it open ────────────── */
function prsHistOpen() {
  window.removeEventListener('popstate', prsPop);
  try { history.pushState({ prs: 1 }, ''); PRS.hist = true; } catch (e) { PRS.hist = false; }
  window.addEventListener('popstate', prsPop);
}
function prsPop() {
  if (!PRS.open) { window.removeEventListener('popstate', prsPop); return; }
  PRS.hist = false;                                   /* the browser has taken Present's entry */
  try { prsBack(); } catch (e) { try { c360Err(e, 'present:back'); } catch (e2) { /* none */ } }
  if (PRS.open && !PRS.hist) { try { history.pushState({ prs: 1 }, ''); PRS.hist = true; } catch (e) { /* none */ } }
}
function prsHistClose() {
  window.removeEventListener('popstate', prsPop);
  if (PRS.hist) { PRS.hist = false; try { history.back(); } catch (e) { /* none */ } }   /* the same address: the page beneath does not move */
}

/* ── A run of the stage: where it stopped, how much was shown, how long it took ─────────────────────────────────────────────── */
const prsSeqSig = () => (PRS.seq || []).map(d => d.ex.id).join(',') + '|' + (PRS.aud || 'internal') + '|' + (PRS.mkey || '');
function prsRunNote() {
  if (PRS.mode !== 'stage' || !PRS.seq || !PRS.seq.length) return;
  PRS.run = { idx: PRS.idx, n: PRS.seq.length, seen: PRS.seen ? PRS.seen.size : 1, ms: Date.now() - (PRS.t0 || Date.now()), at: Date.now(), sig: prsSeqSig() };
}
const prsRunOf = () => (PRS.run && PRS.run.sig === prsSeqSig() ? PRS.run : null);
const prsResumeAt = () => { const R = prsRunOf(), N = (PRS.seq || []).length; return R && R.idx > 0 && R.idx < N - 1 ? R.idx : -1; };
function prsStageOut() { prsRunNote(); prsMode(PRS.from || 'content'); }

/* ── Where you left off: kept for as long as the page is open, for this person and this account ─────────────────────────────── */
function prsContNote() {
  const st = PRS.mode === 'stage', fl = PRS.mode === 'flow' && PRS.step && PRS.step !== 'welcome' && PRS.step !== 'saved';
  if (!st && !fl) return;
  if (st) prsRunNote();
  PRS.cont = { st, step: st ? 'content' : PRS.step, idx: st ? PRS.idx : -1, A: state.accountId, u: prsUser().id, title: prsDeckTitle(), n: (PRS.seq || []).length, at: Date.now(), sig: prsSeqSig() };
}
const prsContOf = () => { const c = PRS.cont; return c && c.A === state.accountId && c.u === prsUser().id ? c : null; };
function prsContGo() {
  const c = prsContOf(); if (!c) return; PRS.cont = null;
  if (c.st && PRS.M) { prsFlowDeck(); if (prsSeqSig() === c.sig && PRS.seq.length) { prsStart(Math.max(0, Math.min(c.idx, PRS.seq.length - 1)), 'content'); return; } }
  prsFlowGo(c.st ? 'content' : c.step, 1);
}

/* ═══ ? · every key ══════════════════════════════════════════════════════════════════════════════════════════════════════════ */
function prsNvKeys(trigger) {
  if (PRS.layer && PRS.layer.type === 'keys') { prsLayerClose(); return; }
  const scrim = prsE('div', 'prs-scrim'); scrim.addEventListener('click', () => prsLayerClose());
  const grp = (t, rows) => prsE('section', null, [prsE('p', null, t), prsE('dl', null, rows.flatMap(([ks, d]) => [prsE('dt', null, ks.map(k => prsE('kbd', null, k))), prsE('dd', null, d)]))]);
  const x = prsE('button', 'prs-nv-x prs-nv-x-esc', [prsXSvg(), prsE('span', null, 'Close'), prsE('kbd', null, 'Esc')], { type: 'button', 'aria-label': 'Close the keys' });
  x.addEventListener('click', () => prsLayerClose());
  const el = prsE('div', 'prs-nv-keys prs-lyr', [
    prsE('header', null, [prsE('div', null, [prsE('p', 'prs-eb', 'Keys'), prsE('h3', null, 'Everything, from the keyboard')]), x]),
    prsE('div', 'prs-nv-kg', [
      prsE('div', null, [
        grp('Everywhere', [[['Esc'], 'Back one level: a panel, then the notes or the overview, then the step before. The browser’s Back does the same.'], [['?'], 'These keys']]),
        grp('Setting up', [[['Enter'], 'The main button: start, continue, start the presentation'], [['P'], 'Your profile and the demo controls (the prototype only)']])]),
      grp('Presenting', [[['→', 'Space'], 'Next slide'], [['←'], 'Previous slide'], [['1–9'], 'Go to a slide'], [['Home', 'End'], 'First or last slide'], [['N'], 'Presenter notes, with the controls'],
        [['O'], 'Every slide, to jump to'], [['B'], 'Blank the screen'], [['L'], 'Spotlight, while held'], [['F'], 'Full screen'], [['D'], 'Download as PDF'], [['A'], 'Alerts: set one on a figure of the slide (not in full screen)'], [['S'], 'Share'], [['Ctrl', 'S'], 'Save the presentation (⌘S on a Mac)']])])
  ], { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Keys' });
  prsLayerOpen({ type: 'keys', el, scrim, trigger, focus: () => x.focus() });
}
