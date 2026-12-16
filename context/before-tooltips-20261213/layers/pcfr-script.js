/* Present · one setup window, refined (pcfr-). A layer over present-config (pcfg-): it adds the deck strip to the native footer
   and marks how the window was last driven (pointer or key) for the CSS. The strip reads only what the native render has already
   computed (PRS.seq after prsFlowDeck, prsDeckTitle, PRS_CHOF/PRS_CH): it never calls a function that changes PRS.pick, extra,
   depth or scope. PRS.seq holds only the slides that play (st 'in'), so a metric outside the role (CLV for sales.dm) never shows. */
(() => {
  const OPEN = { cover: 1, ov: 1, since: 1, health: 1, 'p-book': 1, 'p-look': 1 };
  const STEP = { scope: 1, depth: 1, content: 1 };
  let strip = null, groupsEl = null, titleEl = null, sig = '', built = false, input = 'pointer', obs = null, dockSeen = null;
  const tiles = new Map();
  const el = (tag, cls, attrs) => { const n = document.createElement(tag); if (cls) n.className = cls; Object.entries(attrs || {}).forEach(([k, v]) => n.setAttribute(k, v)); return n; };
  const markInput = k => { if (input === k) return; input = k; if (PRS.root) PRS.root.dataset.pcfrInput = k; };
  window.addEventListener('keydown', e => { if (!['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) markInput('key'); }, true);
  window.addEventListener('pointerdown', () => markInput('pointer'), true);

  const tabName = id => (typeof PRS_TABN !== 'undefined' && PRS_TABN[id]) || (typeof prsExOf === 'function' && prsExOf(id) && prsExOf(id).name) || id;
  /* the deck that plays, in its play order, as chapter groups: Opening, each area (its summary first), Close */
  function groups() {
    const out = [];
    (PRS.seq || []).forEach(d => {
      const id = d && d.ex && d.ex.id; if (!id) return;
      const ch = OPEN[id] ? 'open' : id === 'close' ? 'end' : (PRS_CHOF[id] || 'open');
      const C = PRS_CH.find(c => c.k === ch);
      const label = ch === 'open' || ch === 'ov' ? 'Opening' : ch === 'end' ? 'Close' : C ? C.n : 'Opening';
      const key = ch === 'ov' ? 'open' : ch;
      let g = out[out.length - 1];
      if (!g || g.key !== key) { g = { key, label, ids: [] }; out.push(g); }
      g.ids.push({ id, kind: /^ch-/.test(id) ? 'sum' : (OPEN[id] || id === 'close') ? 'frame' : 'ex' });
    });
    return out;
  }
  function ensure() {
    if (strip) return strip;
    strip = el('figure', 'pcfr-deck', { id: 'pcfr-deck', role: 'img' });
    titleEl = el('figcaption', 'pcfr-deck-t');
    groupsEl = el('div', 'pcfr-deck-g', { 'aria-hidden': 'true' });
    strip.append(titleEl, groupsEl);
    return strip;
  }
  function tile(id, kind, animate) {
    let t = tiles.get(id);
    if (!t) {
      t = el('i', 'pcfr-tl'); tiles.set(id, t);
      if (animate) t.animate([{ opacity: 0, transform: 'translateY(3px) scaleY(.6)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.23,1,.32,1)' });
    }
    t.dataset.k = kind; t.title = tabName(id);
    return t;
  }
  function update() {
    const s = ensure(), G = groups(), n = G.reduce((a, g) => a + g.ids.length, 0);
    const title = PRS.loading ? 'Reading the registers' : (PRS.M ? prsDeckTitle() : 'Choose at least one account');
    const next = title + '|' + G.map(g => g.key + ':' + g.ids.map(x => x.id).join(',')).join('/');
    s.hidden = !PRS.M || !!PRS.loading || !n;
    if (next === sig) return;
    const animate = built && input === 'pointer' && !prsReduced();
    sig = next; built = true;
    titleEl.textContent = title;
    s.dataset.n = String(n);
    s.style.setProperty('--pcfr-tw', (n > 30 ? 6 : n > 24 ? 9 : 12) + 'px');
    const keep = new Set();
    const nodes = G.map(g => {
      const box = el('span', 'pcfr-g', { 'data-ch': g.key });
      const row = el('span', 'pcfr-g-t');
      g.ids.forEach(x => { keep.add(x.id); row.append(tile(x.id, x.kind, animate)); });
      box.append(el('b'), row); box.firstChild.textContent = g.label;
      return box;
    });
    [...tiles.keys()].forEach(id => { if (!keep.has(id)) tiles.delete(id); });
    groupsEl.replaceChildren(...nodes);
    s.setAttribute('aria-label', 'The deck as it will play: ' + title + ', ' + prsPl(n, 'slide') + '. ' + G.map(g => g.label + ' ' + g.ids.length).join(', '));
  }
  /* the native footer redraws its children; the strip goes back in, between its left and right groups, in the same task */
  function place() {
    const dock = document.querySelector('.pcfg-win #prs-wz-dock');
    if (!dock || !STEP[PRS.step] || PRS.mode !== 'flow') return;
    update();
    const r = dock.querySelector(':scope > .prs-bb-r');
    if (strip.parentNode !== dock || strip.nextElementSibling !== r) dock.insertBefore(strip, r || null);
  }
  function watch() {
    const dock = document.querySelector('.pcfg-win #prs-wz-dock');
    if (!dock || dock === dockSeen) return;
    if (obs) obs.disconnect();
    dockSeen = dock;
    obs = new MutationObserver(() => { if (strip && strip.parentNode !== dock) place(); else if (PRS.root && PRS.root.classList.contains('pcfg')) update(); });
    obs.observe(dock, { childList: true });
  }

  function install() {
    if (window.__pcfrInstalled) return; window.__pcfrInstalled = true;
    const base = prsFlowRender;
    prsFlowRender = function () {
      const r = base.apply(this, arguments);
      const root = PRS.root;
      if (root) {
        root.classList.toggle('pcfr', root.classList.contains('pcfg'));
        root.dataset.pcfrInput = input;
        if (root.classList.contains('pcfg')) { watch(); place(); }
        else if (strip && strip.parentNode) strip.remove();
      }
      return r;
    };
    const start = prsStart;
    prsStart = function () { const r = start.apply(this, arguments); if (PRS.mode === 'stage' && PRS.root) { PRS.root.classList.remove('pcfr'); if (strip && strip.parentNode) strip.remove(); } return r; };
    if (PRS.root && PRS.root.classList.contains('pcfg')) { PRS.root.classList.add('pcfr'); PRS.root.dataset.pcfrInput = input; watch(); place(); }
    window.__pcfr = { groups, sig: () => sig };
    window.__pcfrReady = true;
  }
  const until = Date.now() + 120000;
  (function boot() {
    if (window.__pcfgReady && window.__pcfgInstalled && typeof prsFlowRender === 'function' && typeof PRS_CHOF !== 'undefined') install();
    else if (Date.now() < until) setTimeout(boot, 100);
  })();
})();
