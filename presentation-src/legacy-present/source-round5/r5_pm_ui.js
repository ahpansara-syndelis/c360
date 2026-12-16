/* ══ Round 5 (R5-86, draft) · Present v2: open and close, the slide, the stage, the keys ══════════════════════════════════
   The studio (r5_pm_fl.js) is where a review is chosen, built, shared and tagged; this file is what it opens into. THE STAGE: one
   1920 x 1080 canvas scaled to the window, a slide at a time, keys for presenting. A slide is drawn from the same models the tabs read.
   Nothing here writes anywhere. ══ */

/* ── The button ───────────────────────────────────────────────────────────────────────────────────────────────────── */
/* renderFreshness rebuilds the bar's right side on every render, so it is wrapped (as the r3 files wrap revBookings) */
function prsMountButton() {
  const host = document.getElementById('freshness'); if (!host) return;
  let b = host.querySelector('#prs-open');
  if (!b) {
    b = prsE('button', 'iabell', prsE('span', null, 'Present'), { type: 'button', id: 'prs-open', 'data-tip': 'Build a review for your role and present it', 'aria-label': 'Present: build a review for your role' });
    b.addEventListener('click', () => prsOpen());
    host.insertBefore(b, host.firstChild);
  }
  b.hidden = !!state.home || !state.accountId || !!state.contactId;
}
(function () {
  const base = renderFreshness;
  renderFreshness = function () { const r = base.apply(this, arguments); try { prsMountButton(); } catch (e) { c360Err(e, 'present:button'); } return r; };
  setTimeout(() => { try { prsMountButton(); } catch (e) { /* the next render mounts it */ } }, 0);
})();

/* the persona the app already holds (the Role setting in the user menu); Support Leader reads as a systems engineer */
const prsDetect = () => { let p = 'dm'; try { p = personaGet(); } catch (e) { /* none */ } return ({ dm: 'sales.dm', exec: 'sales.ld', ae: 'sales.ae', csm: 'cx.csm', support: 'tech.se' })[p] || 'sales.dm'; };

/* ── Open and close ───────────────────────────────────────────────────────────────────────────────────────────────── */
function prsOpen() {
  if (PRS.open || state.home || !state.accountId) return;
  PRS.detected = prsDetect();
  if (PRS.acct !== state.accountId) {   /* a different account: nothing carries over */
    PRS.acct = state.accountId; PRS.req = {}; PRS.shared = []; PRS.title = ''; PRS.recipe = null; PRS.people = null; PRS.seeded = false;
    PRS.pick = null; PRS.extra = null; PRS.quick = null; PRS.MA = null; PRS.loading = null; PRS.savedId = null; PRS.alerts = null; PRS.svName = null;
    /* R5-88: the signed-in person stays; Ankur's role is the app's, a teammate's (demo) is their own */
    PRS.role = PRS.user && PRS.user.src !== 'self' && PRS.user.pk ? PRS.user.pk : PRS.detected; PRS.team = prsRole(PRS.role).team; PRS.aud = 'internal';
    PRS.person = null; PRS.scope = { kind: 'acct' }; PRS.depth = 'brief'; PRS.M = null; PRS.mkey = '';
  }
  if (PRS.pendingOpen && PRS.pendingOpen.role) PRS.role = PRS.pendingOpen.role;   /* a saved presentation on another account keeps the role it was opened with */
  PRS.wcOpen = false;   /* R5-92: the welcome opens with Start presentation folded */
  if (PRS.scope && PRS.scope.kind === 'acct' && PRS.M && PRS.M.port) { PRS.M = null; PRS.mkey = ''; }
  PRS.lastFocus = document.activeElement;
  const view = prsE('div', 'prs-view', prsE('p', 'prs-load', 'Reading the registers…'));
  const root = prsE('div', 'prs', [view, prsE('div', 'prs-toast', null, { id: 'prs-toast', role: 'status' }), prsE('div', 'prs-sr', null, { id: 'prs-sr', 'aria-live': 'polite' })],
    { id: 'prs', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Present', tabindex: '-1', 'data-mode': 'load' });
  if (prsReduced()) root.classList.add('prs-quiet');
  document.body.append(root);
  PRS.root = root; PRS.view = view; PRS.open = true; PRS.mode = 'load'; PRS.notes = false; PRS.grid = false; PRS.layer = null; PRS.from = 'home';
  PRS.inerted = [...document.body.children].filter(n => n !== root && !/^(SCRIPT|STYLE|LINK)$/.test(n.tagName) && !n.hasAttribute('inert'));
  PRS.inerted.forEach(n => n.setAttribute('inert', ''));
  document.documentElement.classList.add('prs-lock');
  window.addEventListener('keydown', prsKeys, true);
  window.addEventListener('resize', prsResize);
  root.addEventListener('pointerdown', prsOutside, true);
  prsHistOpen();   /* R5-90: the browser's Back is Back while Present is open */
  try { root.focus({ preventScroll: true }); } catch (e) { /* none */ }
  requestAnimationFrame(() => root.classList.add('prs-in'));
  setTimeout(() => {
    if (!PRS.open || PRS.root !== root) return;
    try { prsEnsure(); if (PRS.M && !PRS.M.port) PRS.MA = PRS.M; const po = PRS.pendingOpen; PRS.pendingOpen = null; prsFlow('welcome'); if (po && typeof prsApplyPres === 'function') { const p = prsMine().find(x => x.id === po.id); if (p) prsApplyPres(p, po.run, po.at); } } catch (e) { try { c360Err(e, 'present:open'); } catch (e2) { /* none */ } prsClose(); }
  }, prsReduced() ? 0 : 70);
}
function prsClose() {
  if (!PRS.open) return;
  const r = PRS.root;
  prsLayerClose(true);
  try { prsContNote(); } catch (e) { /* none */ }   /* R5-90: the place kept, for "Continue where you left off" */
  prsHistClose();
  window.removeEventListener('keydown', prsKeys, true);
  window.removeEventListener('resize', prsResize);
  document.documentElement.classList.remove('prs-lock');
  (PRS.inerted || []).forEach(n => n.removeAttribute('inert'));
  try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* none */ }
  try { if (PRS.ro) { PRS.ro.disconnect(); PRS.ro = null; } } catch (e) { /* none */ }
  clearTimeout(PRS.hud); clearTimeout(PRS.toastT);
  PRS.open = false; PRS.mode = null; PRS.root = null; PRS.view = null; PRS.notes = false; PRS.grid = false;
  if (r) { r.classList.remove('prs-in'); r.classList.add('prs-out'); setTimeout(() => r.remove(), prsReduced() ? 0 : 240); }
  try { if (PRS.lastFocus && document.contains(PRS.lastFocus)) PRS.lastFocus.focus({ preventScroll: true }); } catch (e) { /* none */ }
}
function prsResize() { if (!PRS.open) return; if (PRS.mode === 'stage') prsFit(); else prsFitThumbs(); }
/* a click outside an open popover or menu closes it (a sheet has its own scrim) */
function prsOutside(e) {
  const L = PRS.layer; if (!L || L.type === 'sheet') return;
  if (L.el.contains(e.target) || (L.trigger && L.trigger.contains(e.target))) return;
  prsLayerClose(true);
}
/* the stage returns to the screen it was started from: Metrics, or Saved when a saved presentation was played from there (R5-92) */
function prsMode(m) {
  prsLayerClose(true); clearTimeout(PRS.hud);
  if (PRS.alr) PRS.alr.on = false; if (PRS.root) PRS.root.classList.remove('prs-alr-on');   /* R5-93: alert mode ends with the stage */
  if (PRS.root) PRS.root.classList.remove('prs-hud-on');
  prsFlow(m === 'saved' ? 'saved' : 'content');
}

/* ── Slides ───────────────────────────────────────────────────────────────────────────────────────────────────────── */
function prsX(d, thumb, n, N) {
  const i = PRS.seq.indexOf(d);
  /* a thumbnail is given its place by whoever draws it; the stage's slide takes its place in the play order */
  return { role: PRS.role, has: prsHasFor(PRS.role, d.ex), aud: PRS.aud, form: d.form, thumb: !!thumb, n: n || (i < 0 ? PRS.deck.indexOf(d) + 1 : i + 1), N: N || PRS.seq.length || PRS.deck.length };
}
function prsSlideNode(d, X) {
  const ex = d.ex, M = PRS.M; let res;
  try { res = ex.build(M, X); } catch (e) { try { c360Err(e, 'present:' + ex.id); } catch (e2) { /* none */ } res = { claim: ex.name, sub: 'This exhibit could not be drawn from the registers.', ev: prsE('div', 'prs-ev-in'), facts: null, notes: {}, src: '' }; }
  const still = X.thumb || X.print, cust = X.aud === 'customer', pad = v => String(v).padStart(2, '0');
  const sec = prsE('section', 'prs-slide' + (still ? ' prs-still' : '') + (ex.kind ? ' prs-k-' + ex.kind : ''), null, { 'data-ex': ex.id, 'aria-label': X.thumb ? null : ex.name, 'aria-hidden': X.thumb ? 'true' : null });
  sec.__res = res;
  /* Sentinel's frame: the chapter and the tab, the account, the brand and the page; the cover carries its own */
  const C = typeof prsChOf === 'function' ? prsChOf(ex.id) : null, tabn = (typeof PRS_TABN !== 'undefined' && PRS_TABN[ex.id]) || ex.name;
  const where = C && ex.kind !== 'chapter' && ex.kind !== 'overview' ? C.n + ' › ' + tabn : C ? C.n : tabn;
  const hd = prsE('header', 'prs-hd', [prsE('span', 'prs-hd-l', [prsE('i', 'prs-tick'), prsE('span', 'prs-eb', [prsE('i', 'prs-nn', pad(X.n)), ' · ' + where])]),
    prsE('span', 'prs-hd-r', [M.name, prsE('em', 'prs-tag' + (cust ? ' prs-tag-c' : ''), cust ? 'Confidential' : 'Internal · Confidential')   /* R5-90: a customer's copy is confidential between us, not internal */])]);
  const ft = prsE('footer', 'prs-ft', [typeof prsLockup === 'function' ? prsLockup('prs-mk2-s', true) : prsE('span'), prsE('span', 'prs-ft-src', res.src ? 'Source · ' + res.src : ''),
    prsE('span', 'prs-ft-pg', ['As of ' + prsDay(M.T, true) + ' · ', prsE('i', 'prs-nn', pad(X.n)), ' / ', prsE('i', 'prs-nt', pad(X.N))])]);
  if (res.raw) { sec.append(res.raw); if (res.frame) sec.append(hd, ft); }
  else {
    const cl = String(res.claim || '').length, cfs = cl <= 100 ? 60 : cl <= 108 ? 54 : cl <= 118 ? 48 : cl <= 128 ? 44 : 40;
    sec.append(hd,
      /* a long claim steps down a size rather than running into the evidence: two lines at most */
      prsE('div', 'prs-claim', [prsE('h1', 'prs-r', typeof prsEm === 'function' ? prsEm(res.claim) : res.claim, { style: '--i:0' + (cfs < 60 ? ';font-size:' + cfs + 'px' : '') }), res.sub ? prsE('p', 'prs-r', res.sub, { style: '--i:1' }) : null]),
      prsE('div', 'prs-ev', res.ev), prsE('aside', 'prs-side', res.facts || null), ft);
  }
  return sec;
}
/* a thumbnail is the slide itself at one-eighteenth the size, built once for a persona and a room; it is renumbered where it is placed */
function prsThumbNode(d, n, N) {
  const hs = prsHasFor(PRS.role, d.ex), sig = Object.keys(hs).filter(k => hs[k]).join(''), key = ['t', d.ex.id, PRS.role, PRS.aud, d.form, sig, PRS.M.A, PRS.mkey].join('|');
  let t = PRS.cache.get(key);
  if (!t) { t = prsE('div', 'prs-thumb-in', prsSlideNode(d, prsX(d, true, n, N))); PRS.cache.set(key, t); }
  else if (n) prsRenumber(t, n, N);
  return t;
}
function prsRenumber(node, n, N) {
  const pad = v => String(v).padStart(2, '0');
  node.querySelectorAll('.prs-nn').forEach(i => { i.textContent = pad(n); });
  node.querySelectorAll('.prs-nt').forEach(i => { i.textContent = pad(N); });
}
/* the ghost's glyph says why: a lock (outside this profile), an eye crossed out (not for a customer), a dashed ring (too little on file) */
const prsGhostSvg = k => prsSvg('svg', { viewBox: '0 0 24 24', width: 22, height: 22, class: 'prs-lg', 'aria-hidden': 'true' },
  k === 'hidden' ? [prsSvg('path', { d: 'M3 3l18 18' }), prsSvg('path', { d: 'M6.4 7.6A12.4 12.4 0 0 0 2.5 12c1 1.8 4.5 6 9.5 6 1.4 0 2.6-.3 3.7-.8M10.6 6.1A9.9 9.9 0 0 1 12 6c5 0 8.5 4.2 9.5 6a12.6 12.6 0 0 1-2.6 3.2' }), prsSvg('path', { d: 'M9.9 10a3 3 0 0 0 4.1 4.1' })]
  : k === 'none' ? [prsSvg('circle', { cx: 12, cy: 12, r: 8, 'stroke-dasharray': '3 3' }), prsSvg('path', { d: 'M8.5 12h7' })]
  : [prsSvg('rect', { x: 5, y: 11, width: 14, height: 9, rx: 2 }), prsSvg('path', { d: 'M8 11V8a4 4 0 0 1 8 0v3' })]);

/* count a figure up to what it says (a later count on the same figure takes over from an earlier one) */
function prsCountUp(el, to, f, wait) {
  const fmt = prsFmt[f] || prsFmt.int, tok = (el.__ct = (el.__ct || 0) + 1);
  if (prsReduced()) { el.textContent = fmt(to); return; }
  const t0 = performance.now() + (wait || 0), dur = 1000;
  el.textContent = fmt(0);
  const step = now => { if (!el.isConnected || el.__ct !== tok) return; const k = Math.max(0, Math.min(1, (now - t0) / dur)), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(to * e); if (k < 1) requestAnimationFrame(step); else el.textContent = fmt(to); };
  requestAnimationFrame(step);
}
const prsCounts = node => node.querySelectorAll('[data-to]').forEach((el, i) => { const to = parseFloat(el.dataset.to); if (isFinite(to)) prsCountUp(el, to, el.dataset.f, 380 + i * 70); });

const prsList = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
const prsCap = s => s.charAt(0).toUpperCase() + s.slice(1);
/* a thumbnail frame is scaled to its own width, so it stays true wherever the layout puts it */
function prsObs(el) {
  try {
    if (!window.ResizeObserver) { prsFitThumbs(); return; }
    PRS.ro = PRS.ro || new ResizeObserver(es => es.forEach(en => { const w = en.contentRect.width; if (w) en.target.style.setProperty('--ts', (w / 1920).toFixed(5)); }));
    PRS.ro.observe(el);
  } catch (e) { prsFitThumbs(); }
}
function prsFitThumbs() {
  const r = PRS.root; if (!r) return;
  r.querySelectorAll('.prs-th, .prs-ov-th').forEach(t => { const w = t.clientWidth; if (w) t.style.setProperty('--ts', (w / 1920).toFixed(5)); });
}

/* ── The stage ────────────────────────────────────────────────────────────────────────────────────────────────────── */
function prsStart(i0, from) {
  const root = PRS.root, view = PRS.view; if (!root || !view) return;
  if (PRS.alr) PRS.alr.on = false; root.classList.remove('prs-alr-on');
  prsLayerClose(true);
  PRS.deck = prsDeck(PRS.M, PRS.role, PRS.aud); PRS.seq = prsPlays(PRS.deck);
  if (!PRS.seq.length) return;
  if (from) PRS.from = from;
  PRS.mode = 'stage'; PRS.idx = -1; PRS.notes = false; PRS.grid = false; PRS.seen = new Set();
  root.dataset.mode = 'stage'; root.dataset.notes = '0'; root.dataset.grid = '0'; view.textContent = '';
  const hb = (id, label, key, fn, pressed) => { const b = prsE('button', 'prs-hb', [typeof label === 'string' ? prsE('span', null, label) : label, key ? prsE('kbd', null, key) : null], { type: 'button', id, 'aria-label': (typeof label === 'string' ? label : id === 'prs-hp' ? 'Previous slide' : 'Next slide') + (key ? ' (' + key + ')' : '') });
    if (pressed != null) b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', fn); return b; };
  const r = prsRole(PRS.role);
  /* R5-90: Back (the place kept) at the left end, the cross at the right; the slide arrows are arrows, Back is a chevron. R5-92: Back
     goes to Metrics, or to Saved when the presentation was played from there */
  const to = PRS_STEPN[PRS.from === 'saved' ? 'saved' : 'content'];
  const bk = prsE('button', 'prs-hb', [prsE('i', null, '‹'), prsE('span', null, to), prsE('kbd', null, 'Esc')], { type: 'button', id: 'prs-hback', 'aria-label': 'Back to ' + to + ' (Esc)', title: 'Back to ' + to + ': your place is kept' });
  bk.addEventListener('click', () => prsBack());
  const keys = prsE('button', 'prs-hb', '?', { type: 'button', id: 'prs-hkeys', 'aria-label': 'Every key (?)', title: 'Every key (?)' }); keys.addEventListener('click', () => prsNvKeys(keys));
  const hx = prsE('button', 'prs-hb', prsXSvg(), { type: 'button', id: 'prs-hx', 'aria-label': 'Close Present', title: 'Close Present' }); hx.addEventListener('click', () => prsClose());
  const hud = prsE('div', 'prs-hud', [bk, prsE('i', 'prs-hs'),
    hb('prs-hp', prsArrowL(), null, () => prsGo(-1)), prsE('span', 'prs-hc', null, { id: 'prs-hc' }), hb('prs-hn', prsArrow(), null, () => prsGo(1)), prsE('i', 'prs-hs'),
    prsE('span', 'prs-hp-chip', [prsTeamGlyph(r.team), r.tn + ' · ' + r.n + (PRS.aud === 'customer' ? ' · Customer' : '')], { title: 'Presenting as ' + r.full + (PRS.aud === 'customer' ? ', to a customer' : '') }), prsE('i', 'prs-hs prs-hs-c'),
    hb('prs-hnotes', 'Presenter', 'N', prsToggleNotes, false), hb('prs-hov', 'Overview', 'O', prsToggleGrid, false), hb('prs-hpdf', 'Download', 'D', () => prsPdf()),
    hb('prs-hfull', 'Full screen', 'F', prsFull), prsE('i', 'prs-hs'), typeof prsAlrHudBtn === 'function' ? prsAlrHudBtn() : null, hb('prs-hshare', 'Share', 'S', prsStageShare), hb('prs-hsave', 'Save', null, () => prsStageSave()), prsE('i', 'prs-hs'),
    keys, hx]);
  const stage = prsE('div', 'prs-stage', [
    prsE('nav', 'prs-rail', null, { id: 'prs-rail', 'aria-label': 'Chapters' }), prsE('div', 'prs-canvas', null, { id: 'prs-canvas' }), hud,
    prsE('aside', 'prs-notes', prsE('div', 'prs-notes-c', null, { id: 'prs-notes-c' }), { id: 'prs-notes', 'aria-label': 'Presenter notes' }), prsE('div', 'prs-grid', null, { id: 'prs-grid', 'aria-label': 'All slides' })]);
  view.append(stage);
  const cv = stage.querySelector('#prs-canvas');
  cv.addEventListener('pointerover', e => { const t = e.target.closest && e.target.closest('[data-hl],[data-g],[data-k]'); prsHl(t ? (t.dataset.hl || t.dataset.g || t.dataset.k) : null); });
  cv.addEventListener('pointerleave', () => prsHl(null));
  stage.addEventListener('pointermove', prsPing);
  PRS.t0 = Date.now(); clearInterval(PRS.tmI); PRS.tmI = setInterval(prsTick, 1000);
  prsRailBuild(); prsFit(); prsShow(Math.max(0, Math.min(PRS.seq.length - 1, i0 || 0)), 1);
  prsPing(); prsStageSaveSync(); if (typeof prsAlrSync === 'function') { prsAlrSync(); prsAlrFs(); }   /* R5-93: alerts */
  try { root.focus({ preventScroll: true }); } catch (e) { /* none */ }
}
function prsFit() {
  const cv = document.getElementById('prs-canvas'); if (!cv) return;
  const aw = window.innerWidth - (PRS.notes ? 600 : 0), ah = window.innerHeight, s = Math.min(aw / 1920, ah / 1080);
  PRS.fit = s;
  cv.style.transform = `translate(${Math.round((aw - 1920 * s) / 2)}px, ${Math.round((ah - 1080 * s) / 2)}px) scale(${s})`;
  if (PRS.alr && PRS.alr.on && typeof prsAlrScale === 'function') { prsAlrScale(); prsAlrLink(); }
}
function prsShow(i, dir, redo) {
  const seq = PRS.seq, cv = document.getElementById('prs-canvas'); if (!cv || !seq.length) return;
  i = Math.max(0, Math.min(seq.length - 1, i));
  if (i === PRS.idx && !redo) return;
  const carried = !redo && typeof prsMorphTake === 'function' ? prsMorphTake(seq[i].ex.id) : null;   /* B-18: reverse the live scene */
  if (!carried && typeof prsMorphFinish === 'function') prsMorphFinish();
  PRS.idx = i; if (PRS.seen) PRS.seen.add(i);
  const d = seq[i], node = carried || prsSlideNode(d, prsX(d, false)), old = [...cv.querySelectorAll('.prs-slide')];
  node.dataset.dir = String(dir || 0); node.style.setProperty('--dir', String(dir || 0));
  if (!carried && !(typeof prsMorphShow === 'function' && prsMorphShow(cv, old, node))) {
    old.forEach(o => { o.classList.add('prs-leave'); o.style.setProperty('--dir', String(dir || 0)); setTimeout(() => o.remove(), prsReduced() ? 0 : 340); });
    cv.append(node);
    requestAnimationFrame(() => { if (node.isConnected && !node.classList.contains('prs-leave')) { node.classList.add('prs-enter'); prsCounts(node); } });
  }
  PRS.cur = node.__res;
  const pad = v => String(v).padStart(2, '0');
  prsRailMark();
  document.getElementById('prs-hc').textContent = pad(i + 1) + ' / ' + pad(seq.length);
  document.getElementById('prs-hp').disabled = i === 0; document.getElementById('prs-hn').disabled = i === seq.length - 1;
  document.getElementById('prs-sr').textContent = (i + 1) + ' of ' + seq.length + ': ' + (node.__res.claim || d.ex.name);
  prsNotesFill(); prsGridMark();
  if (PRS.alr && PRS.alr.on && typeof prsAlrPlace === 'function') prsAlrPlace();   /* R5-93: alert mode follows the slides */
}
const prsGo = n => {
  if (PRS.mode !== 'stage') return;
  if (PRS.grid) prsToggleGrid();
  if (n > 0 && PRS.idx >= PRS.seq.length - 1) { prsToast('The last slide · Esc goes back to ' + PRS_STEPN[PRS.from === 'saved' ? 'saved' : 'content']); return; }   /* R5-90: the end says so */
  prsShow(PRS.idx + n, n);
};
function prsHl(k) {
  const s = document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)'); if (!s) return;
  s.classList.toggle('prs-hling', k != null);
  s.querySelectorAll('[data-g],[data-k],[data-hl]').forEach(n => { const v = n.dataset.hl || n.dataset.g || n.dataset.k; n.classList.toggle('prs-on', k != null && v === k); });
}
function prsPing() {
  const r = PRS.root; if (!r || PRS.mode !== 'stage') return;
  r.classList.add('prs-hud-on'); clearTimeout(PRS.hud);
  if (!/[?&]still\b/.test(location.search)) PRS.hud = setTimeout(() => { if (PRS.root && !PRS.notes && !PRS.grid && !PRS.layer) PRS.root.classList.remove('prs-hud-on'); }, 2600);
}
function prsToast(t) { const el = document.getElementById('prs-toast'); if (!el) return; el.textContent = t; el.classList.add('on'); clearTimeout(PRS.toastT); PRS.toastT = setTimeout(() => el.classList.remove('on'), 2400); }
const prsStageShare = () => { if (PRS.mode === 'stage') prsShareOpen(PRS.seq.filter(d => !d.ex.fixed).map(d => d.ex.id), document.getElementById('prs-hshare')); };

/* the notes: what a slide reads, what it leaves out, where from, and the way into the product (R5-93: who is tagged is parked with the tags) */
function prsToggleNotes() {
  if (PRS.mode !== 'stage') return;
  if (PRS.alr && PRS.alr.on && typeof prsAlrMode === 'function') prsAlrMode(false);
  PRS.notes = !PRS.notes; if (PRS.notes && PRS.grid) prsToggleGrid();
  PRS.root.dataset.notes = PRS.notes ? '1' : '0';
  /* R5-90: the notes are the presenter's console: the bar moves into them, so it never covers them */
  const hud = PRS.root.querySelector('.prs-hud'), nt = document.getElementById('prs-notes');
  if (hud && nt) { if (PRS.notes) nt.prepend(hud); else if (hud.parentNode === nt) nt.parentNode.insertBefore(hud, nt); }
  const b = document.getElementById('prs-hnotes'); if (b) b.setAttribute('aria-pressed', String(PRS.notes));
  prsFit(); prsPing();
}
function prsNotesFill() {
  const el = document.getElementById('prs-notes-c') || document.getElementById('prs-notes'), d = PRS.seq[PRS.idx]; if (!el || !d) return;
  const n = (PRS.cur && PRS.cur.notes) || {}, sec = (h, t) => (t ? [prsE('h4', null, h), prsE('p', null, t)] : []);
  const nd = PRS.seq[PRS.idx + 1], nx = nd ? prsE('span', 'prs-th', prsThumbNode(nd, PRS.idx + 2, PRS.seq.length)) : null;
  el.replaceChildren(prsE('div', 'prs-pv2', [prsE('div', 'prs-pv2-t', [prsE('span', null, [prsE('b', null, '00:00', { id: 'prs-tm' }), prsE('i', null, 'of about ' + prsMinutes(Math.max(0, PRS.seq.length - 2)) + ' min')]), prsE('span', null, [prsE('b', null, prsClock(), { id: 'prs-ck' }), prsE('i', null, 'now')]), prsE('span', null, [prsE('b', null, (PRS.idx + 1) + ' / ' + PRS.seq.length), prsE('i', null, 'slide')])]),
      prsE('p', 'prs-eb', nd ? 'Next · ' + ((typeof PRS_TABN !== 'undefined' && PRS_TABN[nd.ex.id]) || nd.ex.name) : 'The last slide'), nx]),
    prsE('p', 'prs-pv2-k', 'Hold L for a spotlight · B blanks the screen · 1 to 9 jump · Esc goes back · ? every key'),
    prsE('p', 'prs-eb', 'Notes · ' + (PRS.idx + 1) + ' of ' + PRS.seq.length), prsE('h3', null, (typeof PRS_TABN !== 'undefined' && PRS_TABN[d.ex.id]) || d.ex.name), ...sec('What this reads', n.read), ...sec('What it leaves out', n.leaves), ...sec('Where from', n.from));
  if (nx) prsObs(nx); prsTick();
  if (d.ex.drill) {
    const b = prsE('button', 'prs-open-in', [prsE('span', null, 'Open in Sentinel'), prsE('i', null, '→')], { type: 'button' });
    b.addEventListener('click', () => prsDrill(d)); el.append(b);
  }
}
function prsDrill(d) {
  const [sec, view] = d.ex.drill || [], A = state.accountId; if (!sec) return;
  prsClose(); setTimeout(() => { try { hmOpenView(A, sec, view || undefined); } catch (e) { c360Err(e, 'present:drill'); } }, 180);   /* after Present's history entry is taken back */
}
/* the overview: every slide that plays, to jump to */
function prsToggleGrid() {
  if (PRS.mode !== 'stage') return;
  if (PRS.alr && PRS.alr.on && typeof prsAlrMode === 'function') prsAlrMode(false);
  PRS.grid = !PRS.grid; if (PRS.grid && PRS.notes) prsToggleNotes();
  const g = document.getElementById('prs-grid'); PRS.root.dataset.grid = PRS.grid ? '1' : '0';
  const b = document.getElementById('prs-hov'); if (b) b.setAttribute('aria-pressed', String(PRS.grid));
  if (PRS.grid) {
    g.textContent = '';
    PRS.seq.forEach((d, j) => {
      const th = prsE('span', 'prs-ov-th', prsThumbNode(d, j + 1, PRS.seq.length)), it = prsE('button', 'prs-ov', [th, prsE('span', 'prs-ov-l', [prsE('b', null, String(j + 1).padStart(2, '0')), ' ' + d.ex.name])], { type: 'button', style: '--i:' + j, 'aria-label': (j + 1) + ' ' + d.ex.name });
      it.addEventListener('click', () => { prsToggleGrid(); prsShow(j, j > PRS.idx ? 1 : -1); });
      g.append(it); prsObs(th);
    });
    prsFitThumbs(); prsGridMark();
  }
  prsPing();
}
function prsGridMark() { document.querySelectorAll('#prs-grid .prs-ov').forEach((b, j) => b.classList.toggle('on', j === PRS.idx)); }
/* the room, switched on the stage */
function prsStageAud() {
  if (PRS.mode !== 'stage') return;
  const cur = PRS.seq[PRS.idx], id = cur && cur.ex.id, order = ['cover'].concat(PRS.order, ['close']);
  PRS.aud = PRS.aud === 'customer' ? 'internal' : 'customer';
  PRS.deck = prsDeck(PRS.M, PRS.role, PRS.aud); PRS.seq = prsPlays(PRS.deck);
  let i = PRS.seq.findIndex(d => d.ex.id === id);
  if (i < 0) { const p = order.indexOf(id); i = PRS.seq.findIndex(d => order.indexOf(d.ex.id) > p); if (i < 0) i = PRS.seq.length - 1; }
  const b = document.getElementById('prs-hcust'); if (b) b.setAttribute('aria-pressed', String(PRS.aud === 'customer'));
  prsToast(PRS.aud === 'customer' ? 'Customer preview · ' + PRS.seq.length + ' of ' + PRS.deck.filter(d => d.st === 'in' || d.st === 'hidden').length + ' slides' : 'Internal · ' + PRS.seq.length + ' slides');
  prsShow(i, 0, true); if (PRS.grid) { prsToggleGrid(); prsToggleGrid(); }
}
function prsFull() { try { if (document.fullscreenElement) document.exitFullscreen(); else if (PRS.root && PRS.root.requestFullscreen) PRS.root.requestFullscreen(); } catch (e) { /* none */ } }
/* back out one level (R5-90): a popover or sheet, then on the stage the blank screen, the notes or the overview, then the stage itself
   (to Ready, the place kept), then each step, then the welcome, then out of Present. Esc, the Back control and the browser's Back all
   come here. */
function prsBack() {
  if (PRS.layer) return prsLayerClose();
  const ae = document.activeElement; if (ae && ae.classList && ae.classList.contains('prs-ttl')) { ae.blur(); return; }   /* Esc leaves the title field first */
  if (PRS.mode === 'stage') {
    if (PRS.alr && PRS.alr.on && typeof prsAlrMode === 'function') return prsAlrMode(false);   /* R5-93: Esc leaves alert mode first */
    if (PRS.root && PRS.root.querySelector('.prs-blank')) return prsBlank();
    if (PRS.notes) return prsToggleNotes();
    if (PRS.grid) return prsToggleGrid();
    return prsStageOut();
  }
  if (PRS.mode === 'prebuilt' || PRS.mode === 'build') return prsMode('home');
  if (PRS.mode === 'flow' && typeof prsFlowBack === 'function') return prsFlowBack();
  prsClose();
}

/* ── Keys: handled only while Present is open; typing reaches its field, and nothing reaches the page beneath ───────── */
function prsKeys(e) {
  if (!PRS.open) return;
  const k = e.key, t = e.target, typing = !!(t && ((t.tagName && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) || t.isContentEditable));
  if (typing && k !== 'Escape' && k !== 'Tab') return;
  e.stopPropagation();
  const take = () => { e.preventDefault(); };
  if (k === 'Tab') {   /* focus stays inside: in the open layer if there is one */
    const box = PRS.layer ? PRS.layer.el : PRS.root;
    const f = [...box.querySelectorAll('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex="0"]')].filter(n => n.offsetParent !== null || n === document.activeElement);
    if (!f.length) { take(); return; }
    const i = f.indexOf(document.activeElement), j = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i < 0 || i === f.length - 1 ? 0 : i + 1);
    take(); f[j].focus(); return;
  }
  if (k === 'Escape') { take(); prsBack(); return; }
  if (PRS.layer && PRS.layer.keys && PRS.layer.keys(e)) return;
  if ((e.metaKey || e.ctrlKey) && (k === 's' || k === 'S') && PRS.mode === 'stage') { take(); prsStageSave(); return; }   /* R5-92: save */
  if (e.metaKey || e.ctrlKey) return;
  if (k === '?' && PRS.mode !== 'load') { take(); prsNvKeys(); return; }   /* R5-90: every key */
  if (e.altKey) { if (PRS.mode === 'build' && typeof prsBuildKeys === 'function') prsBuildKeys(e); return; }
  const onBtn = t && t.closest && t.closest('button');
  if (PRS.mode === 'home') { if (k === 'p' || k === 'P') { take(); prsHomePersona(); } return; }
  if (PRS.mode === 'flow') { if (k === 'p' || k === 'P') { take(); prsDemoOpen(); } else if (k === 'Enter' && !onBtn) { take(); prsFlowNext(); } return; }
  if (PRS.mode !== 'stage') return;
  if (k === 'a' || k === 'A') { take(); if (typeof prsAlrMode === 'function') prsAlrMode(); return; }   /* R5-93: alerts (not in full screen) */
  if (PRS.alr && PRS.alr.on && !/^(Arrow|Page|Home$|End$|Backspace$)/.test(k) && !/^[1-9 ]$/.test(k) && k !== 'Enter' && typeof prsAlrMode === 'function') prsAlrMode(false);   /* another tool leaves alert mode */
  if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !onBtn) || (k === 'Enter' && !onBtn)) { take(); prsGo(1); }
  else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp' || k === 'Backspace') { take(); prsGo(-1); }
  else if (k === 'Home') { take(); if (PRS.grid) prsToggleGrid(); prsShow(0, -1); }
  else if (k === 'End') { take(); if (PRS.grid) prsToggleGrid(); prsShow(PRS.seq.length - 1, 1); }
  else if (/^[1-9]$/.test(k)) { take(); if (PRS.grid) prsToggleGrid(); const j = +k - 1; if (j < PRS.seq.length) prsShow(j, j > PRS.idx ? 1 : -1); }
  else if (k === 'n' || k === 'N') { take(); prsToggleNotes(); }
  else if (k === 'o' || k === 'O') { take(); prsToggleGrid(); }
  else if (k === 'd' || k === 'D') { take(); prsPdf(); }
  else if (k === 'l' || k === 'L') { take(); prsSpot(true); return; }
  else if (k === 'b' || k === 'B') { take(); prsBlank(); return; }
  else if (k === 'f' || k === 'F') { take(); prsFull(); }
  else if (k === 's' || k === 'S') { take(); prsStageShare(); }
  prsPing();
}

/* ── The chapter rail: Sentinel's areas across the top of the stage, each as long as its slides; a press goes to its first ── */
function prsRailBuild() {
  const rail = document.getElementById('prs-rail'); if (!rail) return;
  const groups = []; PRS.seq.forEach((d, i) => { const k = (typeof PRS_CHOF !== 'undefined' && PRS_CHOF[d.ex.id]) || 'end'; let g = groups[groups.length - 1]; if (!g || g.k !== k) { g = { k, n: 0, i0: i }; groups.push(g); } g.n++; });
  rail.replaceChildren(...groups.map(g => { const C = typeof PRS_CH !== 'undefined' ? PRS_CH.find(c => c.k === g.k) : null;
    const b = prsE('button', 'prs-rl' + (g.k === 'end' ? ' prs-rl-end' : ''), [prsE('span', null, C ? C.n : ''), prsE('i', null, prsE('em'))], { type: 'button', style: 'flex:' + g.n + ' 1 0', 'data-i0': g.i0, 'data-n': g.n, 'aria-label': C ? C.n + ', from slide ' + (g.i0 + 1) : 'The close', tabindex: '-1' });
    b.addEventListener('click', e => { e.stopPropagation(); if (PRS.grid) prsToggleGrid(); prsShow(g.i0, g.i0 > PRS.idx ? 1 : -1); prsPing(); }); return b; }));
}
function prsRailMark() {
  const rail = document.getElementById('prs-rail'); if (!rail) return;
  rail.querySelectorAll('.prs-rl').forEach(b => { const i0 = +b.dataset.i0, n = +b.dataset.n, f = Math.max(0, Math.min(1, (PRS.idx - i0 + 1) / n));
    b.classList.toggle('on', PRS.idx >= i0 && PRS.idx < i0 + n); b.querySelector('em').style.transform = 'scaleX(' + f + ')'; });
}
/* ── The presenter's clock ── */
const prsClock = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
function prsTick() {
  if (PRS.mode !== 'stage' || !PRS.open) { clearInterval(PRS.tmI); return; }
  const t = document.getElementById('prs-tm'), c = document.getElementById('prs-ck'); if (!t) return;
  const s = Math.max(0, Math.floor((Date.now() - (PRS.t0 || Date.now())) / 1000)); t.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); if (c) c.textContent = prsClock();
}
/* ── Download: the review as a PDF, a page a slide at 1920 by 1080, in Sentinel's frame (the browser's own Save as PDF) ── */
function prsPdf() {
  if (!PRS.M) return;
  if (PRS.mode !== 'stage') { PRS.deck = prsDeck(PRS.M, PRS.role, PRS.aud); PRS.seq = prsPlays(PRS.deck); }
  const seq = PRS.seq; if (!seq.length) return;
  const old = document.getElementById('prs-print'); if (old) old.remove();
  const box = prsE('div', 'prs-print', null, { id: 'prs-print', 'aria-hidden': 'true' });
  seq.forEach((d, i) => { const X = Object.assign(prsX(d, false, i + 1, seq.length), { print: true }); const sl = prsSlideNode(d, X); sl.classList.add('prs-enter'); box.append(prsE('div', 'prs-pslide', sl)); });
  document.body.append(box); document.documentElement.classList.add('prs-printing');
  const done = () => { document.documentElement.classList.remove('prs-printing'); const b = document.getElementById('prs-print'); if (b) b.remove(); window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  prsToast('Download: ' + prsPl(seq.length, 'slide') + ', one a page · choose Save as PDF');
  if (window.__prsNoPrint) return box;                     /* a check prints the pages itself */
  setTimeout(() => { try { window.print(); } catch (e) { done(); } }, 450);
  return box;
}

/* ── A presenter's two tools: a spotlight while L is held (the room looks where the pointer is), and a blank screen (B) ── */
function prsSpot(on) {
  const st = PRS.root && PRS.root.querySelector('.prs-stage'); if (!st || PRS.mode !== 'stage') return;
  let sp = st.querySelector('.prs-spot');
  if (on && !sp) {
    sp = prsE('div', 'prs-spot', null, { 'aria-hidden': 'true' }); st.append(sp);
    const mv = e => { sp.style.setProperty('--sx', e.clientX + 'px'); sp.style.setProperty('--sy', e.clientY + 'px'); };
    const up = e => { if (e.key === 'l' || e.key === 'L') { window.removeEventListener('keyup', up, true); window.removeEventListener('pointermove', mv, true); sp.classList.remove('on'); setTimeout(() => sp.remove(), 260); } };
    sp.style.setProperty('--sx', (PRS.px || window.innerWidth / 2) + 'px'); sp.style.setProperty('--sy', (PRS.py || window.innerHeight / 2) + 'px');
    window.addEventListener('pointermove', mv, true); window.addEventListener('keyup', up, true);
    requestAnimationFrame(() => sp.classList.add('on'));
  }
}
function prsBlank() {
  const st = PRS.root && PRS.root.querySelector('.prs-stage'); if (!st || PRS.mode !== 'stage') return;
  const b = st.querySelector('.prs-blank');
  if (b) { b.classList.remove('on'); setTimeout(() => b.remove(), 300); return; }
  const n = prsE('button', 'prs-blank', [prsLockup('prs-mk2-l', false), prsE('span', null, ['Press ', prsE('kbd', null, 'B'), ', ', prsE('kbd', null, 'Esc'), ' or click to return'])], { type: 'button', 'aria-label': 'Return to the slide' });
  n.addEventListener('click', prsBlank); st.append(n); requestAnimationFrame(() => n.classList.add('on'));
}
window.addEventListener('pointermove', e => { PRS.px = e.clientX; PRS.py = e.clientY; }, { passive: true });
