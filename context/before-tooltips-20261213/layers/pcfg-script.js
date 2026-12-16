/* Present · one setup window (pcfg-). A placement layer over the native setup: prsFlowRender still builds every step, the
   native dock still holds Close/Back/the summary/Continue/Start, and every choice stays in PRS. This layer wraps the native
   body and dock in one persistent window, adds a top rail whose buttons call the native prsFlowGo (validated by prsFlowCan),
   lifts each step's own heading into the window header, and keeps focus on the control that was used. */
(() => {
  const STEPS = [['scope', 'Scope'], ['depth', 'Depth'], ['content', 'Metrics']];
  const idxOf = s => STEPS.findIndex(x => x[0] === s);
  let lastStep = null, cameFromStage = false, reached = 0, input = 'pointer';
  window.addEventListener('keydown', e => { if (!['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) input = 'key'; }, true);
  window.addEventListener('pointerdown', () => { input = 'pointer'; }, true);
  const el = (tag, cls, attrs) => { const n = document.createElement(tag); if (cls) n.className = cls; Object.entries(attrs || {}).forEach(([k, v]) => n.setAttribute(k, v)); return n; };

  function railValue(k) {
    const M = PRS.M, L = PRS.loading;
    if (k === 'scope') return L ? 'Reading the registers' : M ? (M.port ? prsScopeName(PRS.scope) : M.name) : 'Choose at least one account';
    if (k === 'depth') return PRS.depth === 'full' ? 'One slide per metric' : 'One slide per area';
    if (!PRS.pick) return '';
    const areas = prsAreas().filter(c => c.ids.some(id => PRS.pick.has(id))), nm = [...PRS.pick].filter(id => prsTabAccess({ role: PRS.role }, id).ok).length;
    return areas.length ? prsPl(areas.length, 'area') + ' · ' + prsPl(nm, 'metric') : 'No metric chosen';
  }
  function build(wz) {
    const top = wz.querySelector(':scope > .prs-wz-top'), main = wz.querySelector('#prs-wz-main'), dock = wz.querySelector('#prs-wz-dock');
    if (!main || !dock) return null;
    const stage = el('div', 'pcfg-stage'), win = el('section', 'pcfg-win', { 'aria-labelledby': 'pcfg-title-sr' });
    const head = el('header', 'pcfg-head'), nav = el('nav', 'pcfg-rail', { 'aria-label': 'Setup steps' }), ol = el('ol');
    STEPS.forEach(([k, label], i) => {
      const li = el('li'), b = el('button', 'pcfg-st', { type: 'button', 'data-step': k });
      b.append(el('i'), Object.assign(el('b'), { textContent: label }), el('span'));
      b.addEventListener('click', () => { if (PRS.step !== k) prsFlowGo(k); });   /* the native step change and its own check */
      li.append(b); ol.append(li);
    });
    nav.append(ol);
    const q = el('div', 'pcfg-q', { tabindex: '-1' }), sr = el('p', 'pcfg-sr', { id: 'pcfg-title-sr', 'aria-live': 'polite' });
    head.append(nav, q, sr); win.append(head, main, dock); stage.append(win);
    wz.replaceChildren(...[top, stage].filter(Boolean));
    main.querySelectorAll(':scope > .prs-wz-out').forEach(o => o.remove());   /* nothing from the welcome inside the window */
    return win;
  }
  function unbuild(wz) {
    const win = wz.querySelector('.pcfg-win'); if (!win) return;
    const top = wz.querySelector(':scope > .prs-wz-top'), main = win.querySelector('#prs-wz-main'), dock = win.querySelector('#prs-wz-dock');
    main.querySelectorAll(':scope > .prs-wz-out').forEach(o => o.remove());
    wz.replaceChildren(...[top, main, dock].filter(Boolean));
  }
  function sync(win, stepChanged) {
    const at = idxOf(PRS.step);
    win.querySelectorAll('.pcfg-st').forEach((b, i) => {
      const k = STEPS[i][0], now = i === at, done = i < at;
      b.classList.toggle('is-now', now); b.classList.toggle('is-done', done);
      if (now) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      b.disabled = !now && !prsFlowCan(k);
      const ic = b.querySelector('i'); if (done) { if (!ic.querySelector('svg')) ic.replaceChildren(prsCheckSvg()); } else ic.textContent = String(i + 1).padStart(2, '0');
      const v = i <= reached ? railValue(k) : '';
      b.querySelector('span').textContent = v;
      b.setAttribute('aria-label', STEPS[i][1] + (done ? ', done' : now ? ', current step' : '') + (v ? ': ' + v : ''));
    });
    const q = win.querySelector('.pcfg-q'), page = [...win.querySelector('#prs-wz-main').children].find(n => !n.classList.contains('prs-wz-out'));
    const sh = page && page.querySelector('.prs-wz-sh');
    if (sh) q.replaceChildren(sh); else if (stepChanged) q.replaceChildren();
    if (stepChanged) win.querySelector('#pcfg-title-sr').textContent = 'Step ' + (at + 1) + ' of 3, ' + STEPS[at][1] + (sh && sh.querySelector('h2') ? ': ' + sh.querySelector('h2').textContent : '');
  }

  function install() {
    if (window.__pcfgInstalled) return; window.__pcfgInstalled = true;
    const base = prsFlowRender;
    prsFlowRender = function (quiet) {
      const ae = document.activeElement, dockId = ae && ae.id && ae.closest && ae.closest('#prs-wz-dock') ? ae.id : null;
      const result = base.apply(this, arguments);
      const root = PRS.root, wz = prsQ('#prs-wz');
      if (!root || !wz) return result;
      const at = idxOf(PRS.step);
      if (at < 0) { root.classList.remove('pcfg'); unbuild(wz); lastStep = PRS.step; cameFromStage = false; return result; }
      const prev = lastStep; lastStep = PRS.step;
      if (cameFromStage) { reached = 2; cameFromStage = false; } else if (idxOf(prev) < 0) reached = at;
      reached = Math.max(reached, at);
      root.classList.add('pcfg');
      const win = wz.querySelector('.pcfg-win') || build(wz);
      if (!win) return result;
      const changed = prev !== PRS.step;
      if (changed && !quiet && (input === 'key' || prsReduced())) {   /* keyboard and reduced motion: the new step at once */
        win.querySelectorAll('#prs-wz-main > .prs-wz-out').forEach(o => o.remove());
        const pg = win.querySelector('#prs-wz-main > .prs-wz-pg'); if (pg) pg.classList.add('prs-wz-on', 'prs-wz-still');
      }
      sync(win, changed);
      if (dockId && (!document.activeElement || document.activeElement === document.body)) {   /* the dock is redrawn: keep focus on its control */
        const t = prsQ('#' + dockId);
        if (t && !t.disabled) t.focus({ preventScroll: true }); else win.querySelector('.pcfg-q').focus({ preventScroll: true });
      }
      return result;
    };
    const start = prsStart;
    prsStart = function () { const r = start.apply(this, arguments); if (PRS.mode === 'stage') { cameFromStage = true; lastStep = null; if (PRS.root) PRS.root.classList.remove('pcfg'); } return r; };
    window.__pcfg = { steps: STEPS.map(s => s[0]), reached: () => reached };
  }
  const until = Date.now() + 120000;
  (function boot() {
    if (window.__c360FirstRender && window.__pshInstalled && typeof prsFlowRender === 'function') install();
    else if (Date.now() < until) setTimeout(boot, 100);
  })();
})();

/* The outside review controls (in place of present-all's): Setup and Present use the native step change and the native Start;
   the quick scope/depth deck, Replay and Go to stay as page functions only (no bar since 2026-12-09). Opens on the welcome. */
(() => {
  const until = Date.now() + 120000, wait = f => new Promise(r => { (function w() { f() || Date.now() > until ? r() : setTimeout(w, 80); })(); });
  const pad = v => String(v).padStart(2, '0');
  let tok = 0, bar = null;
  const want = { scope: 'acct', depth: 'full' };
  function scopeOf(k) {
    if (k === 'acct') return { kind: 'acct' };
    if (k === 'multi') return { kind: 'multi', ids: ['P-002', 'P-008'].map(id => IX.accounts.get(id)).filter(Boolean).map(a => a.parent_id || a.id).filter((id, i, a) => a.indexOf(id) === i) };
    const a = IX.accounts.get('P-002'), th = a && PRS_THEATRES.includes(a.theatre) ? a.theatre : 'EMEA', rg = prsTerrRegions(th);
    return { kind: 'terr', th, rg: rg[0] ? rg[0].k : null };
  }
  const busy = on => { if (bar) { bar.setAttribute('aria-busy', String(on)); bar.querySelectorAll('select,button').forEach(n => { n.disabled = on; }); if (!on) sync(); } };
  async function ensureOpen() {
    if (!PRS.open) { prsOpen(); await wait(() => PRS.M && PRS.open && PRS.mode === 'flow' && document.querySelector('#prs-wz-main')); await new Promise(r => setTimeout(r, 250)); }
  }
  /* the quick deck (present-all's): the native scope, the native Depth card's own handler, the native Start */
  async function open(k, depth) {
    const t = ++tok; want.scope = k; want.depth = depth; busy(true);
    await ensureOpen(); if (t !== tok) return false;
    prsFlow('scope'); PRS.scope = scopeOf(k); await new Promise(r => prsFlowLoad(r)); if (t !== tok) return false;
    prsFlow('depth'); [...prsWzDepth().querySelectorAll('.prs-wz-dp')][depth === 'brief' ? 0 : 1]?.click();
    prsFlowDeck(); await document.fonts.ready; if (t !== tok) return false;
    prsStart(0, 'content'); window.__presentAllMode = { scope: k, depth }; busy(false); window.__dk2aReady = t; return true;
  }
  async function setup() {
    if (!PRS.open) { await ensureOpen(); }
    if (PRS.mode === 'stage') prsStageOut();                       /* the native way back: Metrics, every choice kept */
    else if (PRS.mode === 'flow' && (PRS.step === 'welcome' || PRS.step === 'saved')) prsFlowGo('scope', 1);
    sync();
  }
  function present() { if (PRS.mode === 'flow' && prsFlowCan('run')) prsFlowRun(); sync(); }
  async function go(id) {
    if (!PRS.open || PRS.mode !== 'stage' || !PRS.M) return;
    const i = PRS.seq.findIndex(d => d.ex.id === id); if (i >= 0 && i !== PRS.idx) prsShow(i, i > PRS.idx ? 1 : -1);
    try { PRS.root && PRS.root.focus({ preventScroll: true }); } catch (e) { /* none */ }
  }
  function sync() {
    if (!bar) return;
    if (PRS.open) bar.inert = false;   /* Present marks the page inert; this outside review control is the one exception */
    const stage = PRS.open && PRS.mode === 'stage', flow = PRS.open && PRS.mode === 'flow';
    const sc = (PRS.scope && PRS.scope.kind) || want.scope, dp = PRS.depth === 'brief' ? 'brief' : 'full';
    bar.querySelector('#dk2a-scope').value = sc; bar.querySelector('#dk2a-depth').value = dp;
    if (bar.getAttribute('aria-busy') === 'true') return;
    const su = bar.querySelector('#pcfg-setup'), pr = bar.querySelector('#pcfg-present');
    su.setAttribute('aria-pressed', String(flow)); pr.setAttribute('aria-pressed', String(stage));
    pr.disabled = !(stage || (flow && prsFlowCan('run')));
    bar.querySelector('#dk2a-replay').disabled = !stage;
    bar.querySelector('output').textContent = stage && PRS.seq ? PRS.seq.length + ' slides' : '';
  }
  /* 2026-12-09 (DEV, pending promotion): the floating local review bar (Setup, Present, scope/depth, Replay, Go to, the colour set)
     is no longer rendered. Its functions stay as the page API (__presentAllOpen, __pcfgOpen, __pcfgSetup, __dk2aGo). */
  (async function boot() {
    if (!(window.__unfxInstalled && window.__bpxInstalled && window.__ebxInstalled && window.__slxInstalled && window.__blxInstalled && window.__tnxInstalled && window.__pnxInstalled && window.__skxInstalled && window.__crxInstalled && window.__tlxInstalled && window.__clmInstalled && window.__mx2Installed && window.__pcxInstalled && window.__dk2Installed && window.__dk2aInstalled && window.__dk2bInstalled && window.__pcfgInstalled)) { if (Date.now() < until) setTimeout(boot, 100); return; }
    const ren = prsFlowRender; prsFlowRender = function () { const r = ren.apply(this, arguments); sync(); return r; };
    const st = prsStart; prsStart = function () { const r = st.apply(this, arguments); sync(); return r; };
    await ensureOpen();
    if (PRS.mode === 'flow' && (PRS.step === 'welcome' || !PRS.step)) prsNewPres();   /* the welcome's own New presentation: Step 1, Scope */
    sync();
    window.__bpxReady = true; window.__mx2Ready = true; window.__dk2Ready = true;
    window.__dk2aGo = go; window.__dk2aOpen = open; window.__dk2aBoot = true; window.__presentAllOpen = open; window.__presentAllReady = true;
    window.__pcfgOpen = open; window.__pcfgSetup = setup; window.__pcfgReady = true;
  })();
})();
