/* Sentinel · Present · deck master v2 (dk2): ONE master for every slide of the single-account deck (Phase 1 of 3).
   Replaces present-motion's deck master (dkm) and motion (pmo) in this candidate only; their files are untouched.
   The master draws the frame of every slide (box, header strip, Whisper band with the Everpure Cell Form mesh, footer)
   and composes the slide's zones from what its adapter hands it (out/deck2-adapters.js, out/deck2-story.js):
     metric   title, the native statement, the exhibit (native primary + one or two native facts + a native series), tiles
              from the full tab's own KPI strip, and the chart: native data redrawn in bk's chart language (ui.* below);
     adopt    bk: its approved body (crown header, tiles, product chart) is adopted whole into the master's frame;
     frame    rel: frame only, its content nodes set into the box by one uniform scale (another stream's content);
     story    ov, since, health, close: the same zones, filled by the adapter from the slide's native nodes;
     cover    the band fills the box; the mesh at the cover's scale; identity, deck title, presenter, as-of, agenda;
     divider  ch-*: the band fills the box; chapter number and name; its metrics as folios from the native chapter model.
   Native facts only (ADR 0013): native nodes are moved, never rewritten; new text nodes carry native strings only; every
   figure is traced by the verifier. Anything not shown stays in the slide, hidden (.dk2-keep), on its tab or in the notes.
   Motion (one system): deck open; between any two slides the frame persists and only the content changes; a band that
   changes height (dividers, cover, rel) grows or shrinks by transform (its mesh counter-scaled, never stretched); held or
   rapid keys and reduced motion are instant. Idle work precomputes the tab strips and the neighbouring slides.
   API for later phases: window.__dk2Adapters[id] = { family, ... } (see out/deck2-adapters.js), window.__dk2.ui (chart
   primitives), window.__dk2 (replay, finish, stats). To move into source-round5 as r5_pm_d2.js. */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const el = (t, c, k, a) => prsE(t, c, Array.isArray(k) ? k.filter(x => x != null && x !== false) : k, a);
  const sv = (t, a, k) => { const n = document.createElementNS(NS, t); if (a) for (const x in a) if (a[x] != null) n.setAttribute(x, String(a[x])); (k || []).forEach(c => { if (c != null) n.append(c instanceof Node ? c : document.createTextNode(String(c))); }); return n; };
  const AS = window.__DK2_ASSETS || {};
  const ADAPT = window.__dk2Adapters = window.__dk2Adapters || {};
  const active = () => document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)');
  const pad = v => String(v).padStart(2, '0');
  const clean = t => String(t == null ? '' : t).replace(/\s+/g, ' ').trim();
  const cap1 = t => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);
  const txt = n => clean(n && n.textContent);
  const K = 1568 / 1696;
  const EASE = 'cubic-bezier(.23,1,.32,1)', EASE_IO = 'cubic-bezier(.77,0,.175,1)', EASE_SOFT = 'cubic-bezier(.22,1,.36,1)';
  const RAPID = 240;
  const LAYERS = ['__unfx', '__bpx', '__ebx', '__slx', '__blx', '__crx', '__tlx', '__clm', '__mx2'];
  let prev = null, seq = 0;

  /* ── icons: the Present 24-grid line family ── */
  const ICO = {
    won: ['M6 3.8h12v16.4H6z', 'M9.2 12.6l2 2 3.7-4.1', 'M9 7.4h6'],
    avg: ['M4 20h16', 'M6.8 20v-5', 'M10.6 20v-9.2', 'M14.4 20v-6.6', 'M18.2 20v-3.6', 'M3.6 12.4h16.8'],
    clock: ['M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16z', 'M12 7.6V12l3 1.9'],
    pulse: ['M3.5 12.5h4l2.2-5.5 4 11 2.4-5.5h4.4'],
    shield: ['M12 3.6l7 2.7v5.2c0 4.3-2.9 7.6-7 8.9-4.1-1.3-7-4.6-7-8.9V6.3z'],
    shieldok: ['M12 3.6l7 2.7v5.2c0 4.3-2.9 7.6-7 8.9-4.1-1.3-7-4.6-7-8.9V6.3z', 'M9.1 12.1l2 2 3.8-4'],
    cycle: ['M19.4 12.6a7.5 7.5 0 0 1-13 4.4', 'M4.6 11.4a7.5 7.5 0 0 1 13-4.4', 'M17.8 3.9V7h-3.1', 'M6.2 20.1V17h3.1'],
    lapse: ['M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16z', 'M12 8v4.8', 'M12 16h.01'],
    steps: ['M4 19.5h4.5v-4.2H13V11h4.5V6.5H20'],
    funnel: ['M4 5h16l-6.2 7.4V19l-3.6-1.6v-5z'],
    tag: ['M3.8 11.6V5.4c0-.9.7-1.6 1.6-1.6h6.2l8.6 8.6-7.8 7.8z', 'M8.2 8.2h.01'],
    stack: ['M12 4l8 4-8 4-8-4z', 'M4 12l8 4 8-4', 'M4 16l8 4 8-4'],
    hourglass: ['M7 3.8h10', 'M7 20.2h10', 'M8.2 3.8c0 4.2 3.8 5.3 3.8 8.2s-3.8 4-3.8 8.2', 'M15.8 3.8c0 4.2-3.8 5.3-3.8 8.2s3.8 4 3.8 8.2'],
    signal: ['M4.6 9.6a10.4 10.4 0 0 1 14.8 0', 'M7.6 12.8a6.2 6.2 0 0 1 8.8 0', 'M12 16.6h.01', 'M4.5 4.5l15 15'],
    leaf: ['M5.2 18.8C5 10.6 10.2 5.4 19 5c-.4 8.8-5.6 14-13.8 13.8z', 'M5.2 18.8l7.6-7.6'],
    gauge: ['M4.6 16.8a7.9 7.9 0 1 1 14.8 0', 'M12 13.2l3.6-4'],
    box: ['M4 7.6l8-3.8 8 3.8v8.8L12 20.2l-8-3.8z', 'M4 7.6l8 3.8 8-3.8', 'M12 11.4v8.8'],
    inbox: ['M4 13.4l2.4-7.6h11.2l2.4 7.6v5.2H4z', 'M4 13.4h4.4l1.3 2.3h4.6l1.3-2.3H20'],
    person: ['M12 11.4a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', 'M5.2 20c.7-3.8 3.4-5.9 6.8-5.9s6.1 2.1 6.8 5.9'],
    people: ['M9 11a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 11z', 'M3.4 19.4c.6-3.4 2.9-5.3 5.6-5.3s5 1.9 5.6 5.3', 'M15.6 5.2a3.2 3.2 0 0 1 0 5.8', 'M17.2 14.4c1.8.5 3 2.2 3.4 5'],
    pin: ['M12 20.6s-6-5.3-6-9.9a6 6 0 0 1 12 0c0 4.6-6 9.9-6 9.9z', 'M12 12.6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'],
    flag: ['M5.5 20.5V4', 'M5.5 4.6h11l-2.4 3.7 2.4 3.7h-11'],
    chat: ['M4.5 6.2c0-1 .8-1.7 1.7-1.7h11.6c1 0 1.7.8 1.7 1.7v8.1c0 1-.8 1.7-1.7 1.7H10l-4.3 3.5V16h-.5c-.4 0-.7-.3-.7-.7z'],
    calendar: ['M5 6h14v13.5H5z', 'M5 10h14', 'M9 3.8v4', 'M15 3.8v4'],
    globe: ['M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16z', 'M4 12h16', 'M12 4c2.4 2.4 3.4 5.1 3.4 8s-1 5.6-3.4 8c-2.4-2.4-3.4-5.1-3.4-8S9.6 6.4 12 4z'],
    building: ['M5 20.2V4.6h9.4v15.6', 'M14.4 9.4H19v10.8', 'M3.6 20.2h16.8', 'M8 8h3.4', 'M8 11.6h3.4', 'M8 15.2h3.4'],
    server: ['M4.6 4.6h14.8v5.6H4.6z', 'M4.6 13.8h14.8v5.6H4.6z', 'M8 7.4h.01', 'M8 16.6h.01', 'M11.6 7.4h4.6', 'M11.6 16.6h4.6'],
    cloud: ['M7.4 18.4a4 4 0 0 1-.6-8 5.6 5.6 0 0 1 10.8 1.5 3.3 3.3 0 0 1-.4 6.5z'],
    coin: ['M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16z', 'M14.6 9.3c-.4-.9-1.4-1.4-2.6-1.4-1.6 0-2.6.8-2.6 1.9 0 2.6 5.4 1.4 5.4 4.2 0 1.1-1.1 2-2.8 2-1.3 0-2.4-.6-2.8-1.6', 'M12 6.4v1.5', 'M12 16v1.5'],
    heart: ['M12 19.4s-7.2-4.4-7.2-9.6a4 4 0 0 1 7.2-2.4 4 4 0 0 1 7.2 2.4c0 5.2-7.2 9.6-7.2 9.6z'],
    star: ['M12 4.2l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4L4.2 9.9l5.4-.8z'],
    branch: ['M7 4.6v14.8', 'M7 9.6c5.4 0 10-1.2 10-5', 'M7 14.4c5.4 0 10 1.2 10 5'],
    lock: ['M6.4 10.6h11.2v9H6.4z', 'M8.8 10.6V8a3.2 3.2 0 0 1 6.4 0v2.6'],
    check: ['M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16z', 'M8.6 12.2l2.3 2.3 4.6-4.9'],
    arrow: ['M5 12h13', 'M13 7l5 5-5 5'] };
  const icon = (k, cls) => sv('svg', { viewBox: '0 0 24 24', class: cls || 'dk2-ic', 'aria-hidden': 'true', focusable: 'false' }, (ICO[k] || ICO.avg).map(d => sv('path', { d, pathLength: 1 })));

  /* ── a figure, the header's numeral style: superior $, reduced K/M/B/%, a smaller unit word; the text stays as given ── */
  const FIG = /^([+−-]?)(\$?)(\d[\d,]*(?:\.\d+)?)([KMB%]?)(?:\s+(.+))?$/;
  function figNodes(t) {
    const m = FIG.exec(clean(t)); if (!m) return [clean(t)];
    return [m[1] || null, m[2] ? el('span', 'dk2-u dk2-cur', m[2]) : null, m[3], m[4] ? el('span', 'dk2-u dk2-mag', m[4]) : null, m[5] ? el('span', 'dk2-word', ' ' + m[5]) : null].filter(x => x != null);
  }
  function figInto(n) {
    if (!n) return; const t = n.textContent, parts = figNodes(t); if (parts.length < 2) return;
    n.replaceChildren(...parts); if (n.textContent !== t) n.textContent = t;
  }

  /* ── the full tab's own KPI strip: the tab's renderer run once in a detached node, the page's state put back; under
     normal motion the tab's count-up would start at 0 in a detached node, so the render takes the tab's own reduced
     branch (matchMedia answers "reduce" for that one call) and its motion globals are put back after ── */
  const STRIPS = new WeakMap();
  function sandbox(sec, view) {
    if (typeof RENDERERS !== 'object' || !RENDERERS || typeof RENDERERS[sec] !== 'function' || typeof SECTIONS === 'undefined' || typeof effectiveScope !== 'function') return { host: null, err: 'no renderer' };
    const section = SECTIONS.find(x => x.id === sec); if (!section) return { host: null, err: 'no section' };
    const host = document.createElement('div'), snap = Object.assign({}, state), vObj = state.view || (state.view = {}), vSnap = Object.assign({}, vObj);
    const fmt = typeof FIN_FMT !== 'undefined' ? FIN_FMT : undefined, painted = typeof FIN3_PAINTED !== 'undefined' ? new Set(FIN3_PAINTED) : null;
    const de = document.documentElement, theme = de.getAttribute('data-theme'), stub = {};
    ['epTheme', 'epChrome'].forEach(k => { if (typeof window[k] === 'function') { stub[k] = window[k]; window[k] = function () {}; } });
    const mm = window.matchMedia, keep = {}, G = ['__fin3Ghost', '__pl4RevealAll', '__pl2RevealAll', '__fin3Still', '__fin3io', '__fin3kt', '__fin3StateSig'];
    G.forEach(k => { keep[k] = window[k]; }); window.__fin3io = [];
    window.matchMedia = function (q) { const r = mm.call(window, q); return /prefers-reduced-motion:\s*reduce/.test(q) ? { matches: true, media: r.media, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false; } } : r; };
    let err = null;
    try {
      state.sectionId = sec; if (view) vObj[sec] = view;
      const v = view || currentView(section);
      if (typeof renderViewTabs === 'function') host.append(renderViewTabs(section));
      RENDERERS[sec](host, effectiveScope(section), v);
    } catch (e) { err = String(e && e.message || e).slice(0, 200); }
    finally {
      window.matchMedia = mm;
      (window.__fin3io || []).forEach(o => { try { o.disconnect(); } catch (e) { /* none */ } });
      G.forEach(k => { if (keep[k] === undefined) delete window[k]; else window[k] = keep[k]; });
      Object.keys(state).forEach(k => { if (!(k in snap)) delete state[k]; }); Object.assign(state, snap);
      Object.keys(vObj).forEach(k => { if (!(k in vSnap)) delete vObj[k]; }); Object.assign(vObj, vSnap); state.view = vObj;
      if (fmt !== undefined) FIN_FMT = fmt;
      if (painted) [...FIN3_PAINTED].forEach(k => { if (!painted.has(k)) FIN3_PAINTED.delete(k); });
      Object.keys(stub).forEach(k => { window[k] = stub[k]; });
      if (de.getAttribute('data-theme') !== theme) { if (theme == null) de.removeAttribute('data-theme'); else de.setAttribute('data-theme', theme); }
    }
    return { host: err ? null : host, err };
  }
  function valueOf(vEl) {
    const dd = [...vEl.querySelectorAll('.wl4-dd')];
    if (dd.length) return { v: dd.map(x => clean((x.querySelector('.wl4-n') || {}).textContent) + ' ' + clean((x.querySelector('small') || {}).textContent)).join(' '),
      pairs: dd.map(x => ({ n: clean((x.querySelector('.wl4-n') || {}).textContent), w: clean((x.querySelector('small') || {}).textContent) })) };
    const of = vEl.querySelector('.pl4-of');
    if (of) { const main = clean([...vEl.childNodes].filter(n => n !== of).map(n => n.textContent).join('')); return { v: main + ' ' + clean(of.textContent), main, of: clean(of.textContent) }; }
    return { v: clean(vEl.textContent) };
  }
  function pl4Cells(host) {
    const row = host && host.querySelector('.pl4-kpis'); if (!row) return null;
    const cells = [...row.querySelectorAll(':scope > .pl4-kpi')].map((c, i) => {
      const vEl = c.querySelector('.pl4-kpi-v'), kEl = c.querySelector('.pl4-kpi-k'), sEl = c.querySelector('.pl4-kpi-s');
      const line = sEl ? clean([...sEl.childNodes].filter(n => !(n.nodeType === 1 && n.matches('button, a'))).map(n => n.textContent).join(' ')) : '';
      return Object.assign({ i, k: clean(kEl && kEl.textContent), s: line, tip: clean(c.getAttribute('title') || (c.dataset.tip || '').split('|').join(' · ')) }, vEl ? valueOf(vEl) : { v: '' });
    });
    return { cells, span: clean(row.dataset.span || ''), kind: 'pl4' };
  }
  const stripDone = ad => { const per = PRS.M && STRIPS.get(PRS.M); return !!(per && per.has(state.accountId + '|' + ad.tab.join('|'))); };
  function strip(ad) {
    if (!ad.tab || !PRS.M) return null;
    let per = STRIPS.get(PRS.M); if (!per) STRIPS.set(PRS.M, per = new Map());
    const key = state.accountId + '|' + ad.tab.join('|');
    if (per.has(key)) return per.get(key);
    const t0 = performance.now(), sb = sandbox(ad.tab[0], ad.tab[1]);
    let S = null; try { S = sb.host ? (ad.cells ? ad.cells(sb.host) : pl4Cells(sb.host)) : null; } catch (e) { S = null; }
    if (S) { S.ms = Math.round(performance.now() - t0); S.err = null; } else S = { cells: [], err: sb.err || 'no strip', ms: Math.round(performance.now() - t0) };
    per.set(key, S); return S;
  }

  /* ── text that must fit a width (canvas measure, Familjen) ── */
  let mctx = null;
  const tw = (t, font) => { if (!mctx) mctx = document.createElement('canvas').getContext('2d'); mctx.font = font; return mctx.measureText(String(t)).width; };
  const fw = (t, px, w) => tw(t, `${w || 500} ${px}px "Familjen Grotesk"`);
  function fitLine(t, w) {
    const f = '400 15px "Familjen Grotesk"';
    if (!t || tw(t, f) <= w) return t;
    const cl = t.split(' · '); let a = cl[0];
    for (let i = 1; i < cl.length && tw(a + ' · ' + cl[i], f) <= w; i++) a += ' · ' + cl[i];
    if (tw(a, f) <= w) return a;
    const b = t.split('; ')[0]; if (b !== t && tw(b, f) <= w) return b;
    const m = /^(\$?[\d.,]+[KMB%]?\s(?:of|in)\s(?:the\s)?\$?[\d.,]+[KMB%]?)/.exec(t); if (m && tw(m[1], f) <= w) return m[1];
    return cl[0];
  }

  /* ── the frame: header strip, band + mesh, footer ── */
  function header(crumb, o) {
    const mark = el('i', 'dk2-mark', null, { 'aria-hidden': 'true' }); mark.innerHTML = PRS_MARK;
    const kids = [el('span', 'dk2-brand', [mark, el('b', null, 'Sentinel')])];
    if (!(o && o.brandOnly)) kids.push(el('i', 'dk2-vr', null, { 'aria-hidden': 'true' }), el('span', 'dk2-acct', (window.__dk2Agg && window.__dk2Agg.acct()) || [el('b', null, PRS.M.name), el('small', null, PRS.M.A)]));
    if (crumb && crumb[0]) kids.push(el('i', 'dk2-vr', null, { 'aria-hidden': 'true' }), el('span', 'dk2-ch', crumb[0], { 'aria-label': 'Chapter ' + crumb[0] + (crumb[1] ? ', ' + crumb[1] : '') }));
    return el('header', 'dk2-hd', [el('div', 'dk2-hd-l', kids)]);
  }
  /* the mesh: the template cover lattice's own path data (out/brand-template/mesh-cover.svg), uniformly scaled; Cell Form */
  function mesh(H, variant) {
    const M = AS.mesh && AS.mesh[variant || 'std']; if (!M || !AS.mesh.planes) return null;
    const id = 'dk2m' + (++seq), W = M.w, x0 = M.copies[0].tx, cells = [], vis = [];
    const fade = sv('linearGradient', { id: id + 'f', gradientUnits: 'userSpaceOnUse', x1: x0, y1: 0, x2: x0 + M.fade, y2: 0 }, [
      sv('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': 0 }), sv('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 1 })]);
    const mask = sv('mask', { id: id + 'm', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H }, [
      sv('rect', { x: x0, y: 0, width: M.fade, height: H, fill: `url(#${id}f)` }), sv('rect', { x: x0 + M.fade, y: 0, width: W - x0 - M.fade, height: H, fill: '#fff' })]);
    M.copies.forEach((c, ci) => Object.keys(AS.mesh.planes).sort().forEach(p => {
      const g = M.cells[ci + ':' + p]; if (!g || g[2] >= H) return;           /* [cx, cy, ymin, ymax] in box px */
      vis.push([ci + ':' + p, g]);
    }));
    const far = Math.max(1, ...vis.map(([, g]) => Math.hypot(W - g[0], Math.min(g[1], H))));
    vis.forEach(([key, g]) => {
      const [ci, p] = key.split(':'), c = M.copies[+ci];
      cells.push(sv('g', { class: 'dk2-c', 'data-dk2-d': Math.round(Math.hypot(W - g[0], Math.min(g[1], H)) / far * 1000) / 1000 },
        [sv('path', { class: 'dk2-cell', d: AS.mesh.planes[p], transform: `translate(${c.tx} ${c.ty}) scale(${M.k})` })]));
    });
    return el('div', 'dk2-mesh', sv('svg', { class: 'dk2-mesh-svg', viewBox: `0 0 ${W} ${H}`, width: W, height: H, 'aria-hidden': 'true', focusable: 'false' },
      [sv('defs', null, [fade, mask]), sv('g', { mask: `url(#${id}m)` }, cells)]), { 'aria-hidden': 'true', 'data-dk2-mesh': variant || 'std' });
  }
  function lockup() {
    const L = AS.lockup; if (!L) return el('b', null, 'Everpure');
    return el('span', 'dk2-lockup', [sv('svg', { viewBox: L.viewBox, class: 'dk2-lockup-svg', 'aria-hidden': 'true', focusable: 'false' }, L.paths.map(p => sv('path', { d: p.d, fill: p.fill }))), el('span', 'dk2-sr', 'Everpure')], { title: 'Everpure' });
  }
  function drill(d) {
    // An aggregate model has no single account to open: never call prsDrill with state.accountId there.
    if (!PRS.M || PRS.M.port || !PRS.scope || PRS.scope.kind !== 'acct' || !d.ex.drill) return;
    finish(); prsDrill(d);
  }
  function footer(s, d, X, F) {
    const can = !X.print && !!d.ex.drill && !PRS.M.port && PRS.scope.kind === 'acct';   /* only where the native drill exists */
    const from = clean(((s.__res && s.__res.notes && s.__res.notes.from) || 'Sentinel').replace(/\s*\([^)]*\)\s*$/, ''));
    let act = null;
    if (can) {
      const tip = 'dk2-tip-' + d.ex.id;
      const btn = el('button', 'dk2-drill', [el('span', null, 'View drill-down'), el('i', 'dk2-drill-ar', icon('arrow', 'dk2-icn'), { 'aria-hidden': 'true' })],
        { type: 'button', 'aria-label': `View drill-down: open ${from} for ${PRS.M.name}`, 'aria-describedby': tip });
      btn.addEventListener('pointerdown', e => e.stopPropagation());
      btn.addEventListener('click', e => { e.stopPropagation(); drill(d); });
      act = el('div', 'dk2-act', [btn, el('span', 'dk2-tip', ['Opens ', el('b', null, from), ' for ' + PRS.M.name], { id: tip, role: 'tooltip' })]);
    }
    if (!act && window.__dk2Agg) act = window.__dk2Agg.act(s, d, X, F, from) || null;   /* present-agg: member-account drill-down */
    if (F.src) { F.src.classList.remove('bpx-src', 'dkm-src'); F.src.classList.add('dk2-src'); }
    if (F.tag) { F.tag.classList.remove('bpx-tag', 'dkm-tag'); F.tag.classList.add('dk2-tag'); }
    return el('footer', 'dk2-ft', [
      el('div', 'dk2-ft-brand', [lockup(), el('i', 'dk2-vr', null, { 'aria-hidden': 'true' }), el('span', null, ['Powered by ', el('abbr', null, 'D&A', { title: 'Data & Analytics' })])]),
      el('div', 'dk2-ft-meta', [F.src, el('p', 'dk2-ft-asof', [el('span', null, F.asof), F.tag])]),
      act || el('span', 'dk2-noact', null, { 'aria-hidden': 'true' }),
      el('span', 'dk2-pg', [el('b', 'prs-nn', pad(X.n)), el('span', null, ' / '), el('span', 'prs-nt', pad(X.N))], { 'aria-label': `Page ${X.n} of ${X.N}` })]);
  }
  /* the frame's native inputs: chapter crumb from the native eyebrow, source and confidentiality tag nodes, the as-of */
  function frameInfo(s, hd, ft) {
    const src = ft && ft.querySelector('.prs-ft-src'), tag = s.querySelector('.prs-tag'), pg = ft && ft.querySelector('.prs-ft-pg'), eb = hd && hd.querySelector('.prs-eb');
    if (!src || !tag || !pg || typeof PRS_MARK !== 'string') return null;
    const crumb = eb ? [...eb.childNodes].filter(n => !(n.nodeType === 1 && n.classList.contains('prs-nn'))).map(n => n.textContent).join('').replace(/^\s*·\s*/, '').split(' › ').map(clean) : [];
    const asof = clean((pg.textContent || '').split(' · ').find(t => /^\s*As of \d/.test(t)) || '');   /* present-agg: an aggregate footer leads with its accounts */
    if (!/^As of \d/.test(asof)) return null;
    return { crumb, asof, src, tag };
  }
  function assemble(s, F, d, X, body, o) {
    const H = o.band || 520, variant = o.mesh || 'std';
    const band = el('i', 'dk2-band', mesh(H, variant), { 'aria-hidden': 'true' });
    const box = el('article', 'dk2-box', [band, header(o.crumb === undefined ? F.crumb : o.crumb, o.head), body, footer(s, d, X, F), el('i', 'dk2-bevel', null, { 'aria-hidden': 'true' })]);
    s.replaceChildren(el('i', 'dk2-pool', null, { 'aria-hidden': 'true' }), el('div', 'dk2-deck', [el('i', 'dk2-sheet dk2-sheet-2', null, { 'aria-hidden': 'true' }), el('i', 'dk2-sheet dk2-sheet-1', null, { 'aria-hidden': 'true' }), box]));
    s.classList.add('dk2-slide', 'dk2-' + o.family); if (H >= 990) s.classList.add('dk2-full');
    s.dataset.dk2 = d.ex.id; s.style.setProperty('--dk2-band-h', H + 'px');
  }

  /* ── the exhibit: big figure | supporting figure(s) | a native series ── */
  function bigLabel(basis, asof) {
    const date = asof.replace(/^As of\s*/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return cap1(clean(basis.replace(/\s*\((?:\$|%)\)/g, '').replace(new RegExp('(?:,|\\s·)?\\s*as of ' + date + '$', 'i'), '')));
  }
  function labelNodes(t) { const i = t.indexOf(' · '); return i < 0 ? [t] : [t.slice(0, i), el('span', 'dk2-k-sub', t.slice(i))]; }
  function series(S) {
    const n = S.bars.length, slot = S.slot || 76, bw = S.bw || 34, floor = 160, top = 62, W = n * slot;
    const max = Math.max(...S.bars.map(b => b.v), 0) || 1, kids = [sv('line', { class: 'dk2-floor', x1: 0, y1: floor + .5, x2: W, y2: floor + .5 })];
    let fy0 = null;
    S.bars.forEach((b, i) => {
      const x = Math.round((i * slot + (slot - bw) / 2) * 10) / 10, h = b.v > 0 ? Math.max(3, Math.round((floor - top) * b.v / max * 10) / 10) : 2, yb = floor - h, r = Math.min(4, h / 2), cx = x + bw / 2;
      const bar = sv('path', { class: 'dk2-bar', d: `M${x},${floor}V${yb + r}Q${x},${yb} ${x + r},${yb}H${x + bw - r}Q${x + bw},${yb} ${x + bw},${yb + r}V${floor}Z` });
      kids.push(sv('g', { class: 'dk2-b' + (b.v > 0 ? '' : ' dk2-b-zero') + (S.mark === i ? ' dk2-b-mark' : ''), tabindex: '0', role: 'img', 'aria-label': b.aria, 'data-dk2-part': 'Bar', 'data-dk2-name': b.q, 'data-dk2-v': b.v },
        [sv('rect', { class: 'dk2-hit', x: i * slot, y: top - 34, width: slot, height: floor - top + 50 }), bar, sv('text', { class: 'dk2-ro', x: cx, y: yb - 10, 'text-anchor': 'middle' }, [b.ro])]));
      if (b.fy && b.fy !== fy0) { fy0 = b.fy; const x0 = i * slot + 1; kids.push(sv('line', { class: 'dk2-fyt', x1: x0, y1: floor + 1, x2: x0, y2: 206 }), sv('text', { class: 'dk2-fy', x: x0 + 7, y: 204 }, [b.fy])); }
    });
    const svg = sv('svg', { class: 'dk2-chart-svg', viewBox: `0 0 ${W} 212`, width: W, height: 212, role: 'group', 'aria-label': S.aria }, kids);
    return el('div', 'dk2-series', [el('p', 'dk2-k', labelNodes(S.label)), svg], { style: `width:${W}px` });
  }
  /* a big figure from native text: label, the value in the header's numeral style, an optional native line under it */
  function bigFigure(label, value, foot, extra) {
    const v = el('p', 'dk2-bigv', figNodes(value), { 'data-dk2-num': label.split(' · ')[0], 'data-dk2-ctx': label });
    return el('div', 'dk2-big', [el('p', 'dk2-k', labelNodes(label)), v, foot ? el('p', 'dk2-d', foot) : null, extra || null], { 'data-dk2-part': 'Figure', 'data-dk2-name': label.split(' · ')[0], 'data-dk2-value': value });
  }
  /* a supporting figure from native text (when the native node is not a .prs-fact) */
  function supFigure(k, v, d, o) {
    const words = o && o.words;
    return el('div', 'dk2-sup', [el('p', 'dk2-supk', k), el('p', 'dk2-supv' + (words ? ' dk2-txt' : ''), words ? v : figNodes(v), words ? null : { 'data-dk2-num': k, 'data-dk2-ctx': d || '' }), d ? el('p', 'dk2-supd', d) : null],
      { 'data-dk2-part': 'Figure', 'data-dk2-name': k, 'data-dk2-value': v });
  }
  function useFact(f) { f.classList.add('dk2-sup'); figInto(f.querySelector('dd')); return f; }

  /* ── dch (2026-12-09, DEV review pending): ONE chart layout for metric, Bookings, brief area and aggregate metric slides.
     A compact lead (the native figure | its primary chart | one or two native supports) over a smaller band, the KPI tiles on
     the seam, and a taller lower zone for the native breakdown. Box px: lead 204-344, period 348, tiles 372-492 (band 432),
     breakdown 512-910. The lead chart is native data at its native scale in a 600 x 140 box (ui.mini). ── */
  const DCH = { v: 2, band: 432, leadW: 600, leadH: 140, low: 350, x3H: 224 };   /* Daylight (2026-12-13): the lead is 224 tall, the breakup 350 */
  /* a short label from a native figure: "$1.2M" stays, words stay */
  const mini = {
    /* vertical bars on one floor (native values), the marked bar in petrol, max and marked values shown, the rest on hover */
    bars(bars, o) {
      const W = o.w || DCH.leadW, n = bars.length; if (n < 2) return null;
      const floor = 100, top = 46, slot = W / n, bw = Math.min(o.bw || 30, Math.round(slot * .52)), max = Math.max(...bars.map(b => b.v), 0) || 1;
      const imax = bars.reduce((m, b, i) => (b.v > bars[m].v ? i : m), 0), kids = [sv('line', { class: 'dk2-floor', x1: 0, y1: floor + .5, x2: W, y2: floor + .5 })];
      let fy0 = null;
      bars.forEach((b, i) => {
        const x = Math.round((i * slot + (slot - bw) / 2) * 10) / 10, h = b.v > 0 ? Math.max(3, Math.round((floor - top) * b.v / max * 10) / 10) : 2, yb = floor - h, r = Math.min(3, h / 2), cx = x + bw / 2;
        const on = i === o.mark || (o.mark == null && i === imax) || i === imax;
        const bar = sv('path', { class: 'dk2-bar' + (b.cls ? ' ' + b.cls : ''), d: `M${x},${floor}V${yb + r}Q${x},${yb} ${x + r},${yb}H${x + bw - r}Q${x + bw},${yb} ${x + bw},${yb + r}V${floor}Z`, style: b.c ? 'fill:' + b.c : null });
        kids.push(sv('g', { class: 'dk2-b' + (b.v > 0 ? '' : ' dk2-b-zero') + (o.mark === i ? ' dk2-b-mark' : '') + (on ? ' dch-on' : ''), tabindex: '0', role: 'img', 'aria-label': b.aria, 'data-dk2-part': o.part || 'Bar', 'data-dk2-name': b.q, 'data-dk2-v': b.v },
          [sv('title', null, [b.aria || b.q + ': ' + b.ro]), sv('rect', { class: 'dk2-hit', x: i * slot, y: 18, width: slot, height: floor - 2 }), bar, sv('text', { class: 'dk2-ro', x: cx, y: yb - 8, 'text-anchor': 'middle', style: 'visibility:visible;opacity:1;transform:none;font-size:' + Math.min(14, Math.max(12, Math.floor((slot - 8) / 5))) + 'px' }, [b.v > 0 ? b.ro : '0']),
            b.tick ? sv('text', { class: 'dch-qx', x: cx, y: floor + 17, 'text-anchor': 'middle' }, [b.tick]) : null]));
        if (b.fy && b.fy !== fy0) { fy0 = b.fy; const x0 = Math.round(i * slot) + .5; kids.push(sv('line', { class: 'dk2-fyt', x1: x0, y1: floor + 1, x2: x0, y2: floor + 38 }), sv('text', { class: 'dk2-fy', x: x0 + 6, y: floor + 37 }, [b.fy])); }
      });
      const svg = sv('svg', { class: 'dk2-chart-svg dch-svg', viewBox: `0 0 ${W} ${DCH.leadH}`, width: W, height: DCH.leadH, role: 'group', 'aria-label': o.aria }, kids);
      return { nodes: [el('p', 'dk2-k dch-cap', labelNodes(o.cap)), svg], aria: o.aria, kind: o.kind || 'bars', trace: bars.map(b => ({ shown: b.ro, label: b.q, src: o.src || 'native series' })) };
    },
    /* one native whole as a band (widths on native values), the figure inside where it fits, every part named under it */
    band(parts, o) {
      const W = o.w || DCH.leadW, live = parts.filter(p => p.v > 0), tot = live.reduce((t, p) => t + p.v, 0) || 1; if (!live.length) return null;
      const scale = W - 2 * Math.max(0, live.length - 1), ws = live.map(p => Math.max(3, scale * p.v / tot)), big = ws.indexOf(Math.max(...ws)), over = ws.reduce((t, w) => t + w, 0) - scale;
      ws[big] -= over;
      const bd = el('div', 'dch-bd', live.map((p, i) => el('div', 'dch-sg' + (p.dash ? ' dk2-sg-d' : ''), fw(p.t, 17) <= ws[i] - 16 ? el('b', null, p.t, { 'data-dk2-num': p.l, 'data-dk2-ctx': [o.cap, p.s].filter(Boolean).join(' · ') }) : null,
        { tabindex: '0', title: p.l + ': ' + p.t + (p.s ? ' · ' + p.s : ''), 'aria-label': p.l + ': ' + p.t + (p.s ? ' · ' + p.s : ''), 'data-dk2-part': o.part || 'Part', 'data-dk2-name': p.l, 'data-dk2-value': p.t,
          style: `flex:0 0 ${ws[i].toFixed(2)}px;background:${p.c};color:${p.ink || '#121317'}` })), { role: 'group', 'aria-label': o.aria || o.cap });
      const key = el('ul', 'dch-key', live.map((p, i) => el('li', null, [el('i', null, null, { style: 'background:' + p.c + (p.dash ? ';box-shadow:inset 0 0 0 1.5px rgba(45,42,39,.45)' : '') }), el('span', null, p.l), fw(p.t, 17) > ws[i] - 16 ? el('b', null, p.t) : null])), { 'aria-hidden': 'true' });   // each part's number appears once, inside the mark or in its key
      const out = [el('p', 'dk2-k dch-cap', labelNodes(o.cap)), bd, key];
      if (o.today != null) key.classList.add('dch-key-t');
      if (o.today != null && o.today > 0 && o.today < live.length) {
        const x = ws.slice(0, o.today).reduce((t, w) => t + w + 2, 0) - 1;
        out.push(el('i', 'dk2-today dch-today', null, { 'aria-hidden': 'true', style: `left:${x.toFixed(1)}px` }), el('p', 'dk2-today-l dch-today-l', 'Today', { style: `left:${x.toFixed(1)}px` }));
      }
      return { nodes: out, aria: o.aria || o.cap, kind: o.kind || 'band', trace: live.map(p => ({ shown: p.t, label: p.l, line: p.s || '', src: o.src || 'native band part' })) };
    },
    /* things on a native axis (Service: days open): one dot each, coloured by its native level; stacked where they meet */
    dots(items, ticks, o) {
      const W = o.w || DCH.leadW, max = parseFloat(ticks[ticks.length - 1]); if (!(max > 0) || !items.length) return null;
      const y0 = 92, X = v => 8 + (W - 16) * Math.min(v, max) / max, lanes = [], kids = [sv('line', { class: 'dch-ax', x1: 0, y1: y0 + 10.5, x2: W, y2: y0 + 10.5 })];
      ticks.forEach((t, i) => kids.push(sv('text', { class: 'dch-tx', x: i === 0 ? 0 : i === ticks.length - 1 ? W : 8 + (W - 16) * i / (ticks.length - 1), y: y0 + 30, 'text-anchor': i === 0 ? 'start' : i === ticks.length - 1 ? 'end' : 'middle' }, [t])));
      items.slice().sort((a, b) => a.d - b.d).forEach(it => {
        const x = X(it.d); let lane = 0; while ((lanes[lane] || -99) > x - 15) lane++; lanes[lane] = x;
        kids.push(sv('circle', { class: 'dch-dot', cx: x.toFixed(1), cy: y0 - lane * 15, r: 6.5, fill: it.c, tabindex: '0', role: 'img', 'aria-label': it.aria, 'data-dk2-part': o.part || 'Escalation', 'data-dk2-name': it.name, 'data-dk2-value': it.t }));
      });
      const svg = sv('svg', { class: 'dch-svg', viewBox: `0 0 ${W} ${DCH.leadH}`, width: W, height: DCH.leadH, role: 'group', 'aria-label': o.aria }, kids);
      return { nodes: [el('p', 'dk2-k dch-cap', labelNodes(o.cap)), svg], aria: o.aria, kind: o.kind || 'dots', trace: items.map(it => ({ shown: it.t, label: it.name, src: o.src || 'native row' })).concat(ticks.map(t => ({ shown: t, label: 'axis', src: 'native axis' }))) };
    },
    /* one figure on its native scale (Pricing 0-70%) */
    track(v, n, max, ticks, o) {
      const W = o.w || DCH.leadW, w = (W - 90) * Math.min(n, max) / max;
      const t = el('div', 'dch-trk', [el('i', null, null, { style: `width:${w.toFixed(1)}px` })], { tabindex: '0', role: 'img', 'aria-label': o.name + ': ' + v, 'data-dk2-part': 'Track', 'data-dk2-name': o.name, 'data-dk2-value': v });
      const val = el('b', 'dch-trk-v', v, { style: `left:${(w + 12).toFixed(1)}px`, 'data-dk2-num': o.name, 'data-dk2-ctx': o.cap });
      const ax = el('div', 'dch-trk-ax', ticks.map((x, i) => el('span', null, x, { style: `left:${((W - 90) * i / (ticks.length - 1)).toFixed(1)}px` })), { 'aria-hidden': 'true' });
      return { nodes: [el('p', 'dk2-k dch-cap', labelNodes(o.cap)), el('p', 'dch-trk-n', o.name), t, val, ax], aria: o.cap, kind: 'track', trace: [{ shown: v, label: o.name, src: 'native track row' }] };
    }
  };
  /* the lead: the big figure, the lead chart, the supports (a column, two-up when there are more than two) */
  function leadOf(big, LC, sups, aria) {
    const chart = LC ? el('div', 'dch-chart', LC.nodes, { role: 'group', 'aria-label': LC.aria || '' }) : el('div', 'dch-chart dch-chart-none', null, { 'aria-hidden': 'true' });
    const col = el('div', 'dch-sups' + (sups.length > 2 ? ' dch-sups-2' : ''), sups);
    return el('section', 'dk2-ex dch-lead', [big, chart, col], { 'aria-label': aria || 'The figure, its primary chart and what stands beside it' });
  }
  /* Daylight: the big figure's size follows its length (set at build, so thumbnails and print agree) */
  function dlxBig(s) {
    const v = s.querySelector('.dch-lead .dk2-bigv, .dch-lead .crx-big'); if (!v) return;
    const w = [...v.childNodes].reduce((t, n) => { const x = clean(n.textContent || ''); if (!x) return t;
      const unit = n.nodeType === 1 && /dk2-u|crx-u|dk2-word/.test(n.className || ''), word = n.nodeType === 1 && /dk2-word/.test(n.className || '');
      return t + [...x].reduce((a, ch) => a + (/[.,]/.test(ch) ? .3 : ch === ' ' ? .25 : 1), 0) * (word ? .42 : unit ? .5 : 1); }, 0);
    s.dataset.dlxBig = w > 6.2 ? 'xs' : w > 5.35 ? 's' : w > 4.6 ? 'm' : 'l';   /* about .58 em a unit, inside the 352 column */
  }
  /* ex3 pilot (2026-12-11): a lead with its own columns; the figure, the primary chart and the supports keep their order */
  function x3Geo(lead, g) {
    lead.classList.add('ex3-lead');
    ['bw', 'cl', 'cw', 'sl', 'sw'].forEach(k => { if (g[k] != null) lead.style.setProperty('--ex3-' + k, g[k] + 'px'); });
  }
  /* ex3 pilot: the adopted Bookings body keeps its evidence host (.bpx-ev, the motion and tooltip root); the adapter's lower
     zone replaces what is drawn in it, the approved native bands and register stay in the slide, hidden */
  function x3AdoptChart(s, body, ad) {
    const ev = body.querySelector(':scope > .bpx-ev'), evin = ev && ev.querySelector(':scope > .prs-ev-in'); if (!evin) return null;
    const C = ad.chart({ s, ui, M: PRS.M, W: 1568, H: DCH.low, crx: s.__crx }); if (!C || !C.nodes || !C.nodes.length) return null;
    const keep = el('div', 'dk2-keep', [...evin.children], { 'aria-hidden': 'true' });
    evin.replaceChildren(el('div', 'ex3-ev', C.nodes, { role: 'group', 'aria-label': C.aria || 'The evidence' }));
    body.append(keep); ev.classList.add('ex3-host');
    return C;
  }
  function exhibit(s, ad, F, facts) {
    const fig = s.__unfxFigure, basis = clean(s.querySelector(':scope > .unfx-primary .unfx-basis').textContent);
    const label = ad.label ? ad.label(basis, F) : bigLabel(basis, F.asof), value = clean(fig.t + (fig.u ? ' ' + fig.u : ''));
    const foot = ad.foot ? ad.foot(fig, PRS.M, facts) : null;
    const big = bigFigure(label, value, foot);
    const sups = (ad.sup || []).map(k => facts.find(f => clean((f.querySelector('dt') || {}).textContent).toLowerCase() === k.toLowerCase())).filter(Boolean);
    const S = ad.series ? ad.series(s, PRS.M) : null;
    const order = [big]; const used = [];
    sups.forEach((f, i) => { if (i === 1 && S) order.push(series(S)); order.push(f); used.push(f); });
    if (S && sups.length < 2) order.push(series(S));
    return { node: el('section', 'dk2-ex', order, { 'aria-label': 'The figure and what stands beside it' }), used, label, value, foot, series: S };
  }
  /* the tiles: the tab's KPI figures, in the adapter's order, never a header figure */
  function tiles(ad, S, heads) {
    if (!S || !S.cells.length || !ad.tiles) return { node: null, shown: [], left: S ? S.cells : [] };
    const candidates = ad.allKpis ? S.cells : ad.tiles.pick.map(p => S.cells.find(c => c.k.toLowerCase() === p.toLowerCase())).filter(Boolean);
    const omit = (ad.omitKpis || []).map(k => clean(k).toLowerCase());
    const want = candidates.filter(c => c.v && (ad.allKpis || c.v !== '—') && !omit.includes(clean(c.k).toLowerCase()) && (ad.keepPeriodKpis || !heads.includes(clean(c.k).toLowerCase())));
    const n = Math.min(6, want.length); if (!n) return { node: null, shown: [], left: S.cells };
    const tileW = (1568 - 24 * (n - 1)) / n, shown = want.slice(0, n);
    const nodes = shown.map((c, i) => {
      const title = (ad.tiles.titles || {})[c.k.toLowerCase()] || cap1(c.k), line = ad.tiles.line ? ad.tiles.line(c) : c.s, fit = fitLine(line, tileW - 36);
      const val = c.pairs ? c.pairs.map(p => el('span', 'dk2-pair', [el('span', null, p.n, { 'data-dk2-num': title + ', ' + p.w.split(' · ')[0], 'data-dk2-ctx': line }), el('span', 'dk2-word', ' ' + p.w)]))
        : c.of ? [c.main, el('span', 'dk2-word', ' ' + c.of)] : figNodes(c.v);
      const vAttrs = c.pairs ? null : { 'data-dk2-num': title, 'data-dk2-ctx': line };
      c.shownLine = fit; c.title = title;
      return el('div', 'dk2-tile', [el('span', 'dk2-well', icon((ad.tiles.icons || {})[c.k.toLowerCase()] || 'avg'), { 'aria-hidden': 'true' }), el('p', 'dk2-tile-t', title),
        el('p', 'dk2-tile-v' + (c.pairs ? ' dk2-tile-v-pairs' : ''), val, vAttrs), fit ? el('p', 'dk2-tile-s', fit) : null],
        { tabindex: '0', role: 'group', 'aria-label': `${title}: ${c.v}` + (line ? `; ${line}` : ''), title: [c.v + ' ' + c.k, line, c.tip].filter(Boolean).join(' · '),
          'data-dk2-part': 'Tile', 'data-dk2-name': title, style: `--i:${i}` });
    });
    return { node: el('section', 'dk2-tiles', nodes, { 'aria-label': `${ad.tabName || 'The tab'}: its own figures`, style: `--dk2-n:${n}` }), shown, left: S.cells.filter(c => !shown.includes(c)) };
  }
  /* tiles from native nodes (story slides): the node's own label, figure and line, moved into a plate */
  function tilesFrom(items, aria) {
    const n = items.length; if (!n) return null;
    const nodes = items.map((it, i) => {
      const t = el('p', 'dk2-tile-t', it.k), v = it.vNode || el('p', null, it.words ? it.v : figNodes(it.v));
      v.classList.add('dk2-tile-v'); if (!it.words) { v.dataset.dk2Num = clean(t.textContent); v.dataset.dk2Ctx = it.s || ''; }
      if (it.words) { const room = (1568 - 24 * (n - 1)) / n - 40, vt = clean(v.textContent), px = [26, 22, 19, 17].find(z => fw(vt, z) <= room) || 17; if (px !== 26) v.style.fontSize = px + 'px'; }
      const tw0 = (1568 - 24 * (n - 1)) / n - 36, sEl = it.s != null ? el('p', 'dk2-tile-s' + (fw(it.s, 15, 400) > tw0 ? ' dk2-tile-s-t' : ''), it.s) : null;
      return el('div', 'dk2-tile' + (it.words ? ' dk2-tile-w' : ''), [el('span', 'dk2-well', icon(it.icon || 'avg'), { 'aria-hidden': 'true' }), t, v, sEl],
        { tabindex: '0', role: 'group', 'aria-label': `${clean(t.textContent)}: ${clean(v.textContent)}` + (it.s ? `; ${it.s}` : ''), title: [clean(v.textContent), clean(t.textContent), it.s].filter(Boolean).join(' · '),
          'data-dk2-part': 'Tile', 'data-dk2-name': clean(t.textContent), style: `--i:${i}` });
    });
    return el('section', 'dk2-tiles', nodes, { 'aria-label': aria || 'Figures', style: `--dk2-n:${n}` });
  }

  /* ── the chart language (bk's): primitives the adapters compose the chart zone from (1568 x 306, box coordinates
     relative to the zone). Every value comes in as native text; widths come from native values. ── */
  const at = (n, x, y, w, h) => { if (!n) return n; n.style.left = x + 'px'; n.style.top = y + 'px'; if (w != null) n.style.width = w + 'px'; if (h != null) n.style.height = h + 'px'; return n; };
  const ui = {
    el, sv, icon, clean, txt, figNodes, fw, at,
    cap: (t, sub) => el('p', 'dk2-cap', [t, sub ? el('em', null, ' · ' + sub) : null]),
    rk: (t, sub) => el('p', 'dk2-rk', [t, sub ? el('em', null, ' · ' + sub) : null]),
    /* the native band's parts: value (flex grow), colours, name, figure, line (its title "name: figure · line") */
    readBand(band) {
      return [...band.querySelectorAll(':scope > .prs-bp')].map(p => {
        const t = p.getAttribute('title') || '', i = t.indexOf(': '), name = i < 0 ? clean((p.querySelector('i') || {}).textContent) : t.slice(0, i), rest = i < 0 ? '' : t.slice(i + 2), j = rest.indexOf(' · ');
        return { v: parseFloat(p.style.flexGrow) || 0, c: p.style.backgroundColor, ink: p.style.color, l: name, t: j < 0 ? rest || clean((p.querySelector('b') || {}).textContent) : rest.slice(0, j), s: j < 0 ? '' : rest.slice(j + 3), dash: p.classList.contains('prs-bp-d'), k: p.dataset.k || null };
      });
    },
    /* a band: one native whole; each part's figure and line inside when they fit, else named beside (thin row above) */
    band(parts, o) {
      const W = o.w, H = o.h || 84, tot = o.total || parts.reduce((t, p) => t + Math.max(0, p.v), 0) || 1, small = H < 70, fs = small ? 20 : 24;
      const live = parts.filter(p => p.v > 0), gaps = 2 * Math.max(0, live.length - 1), scale = (o.scaleW || W) - gaps;
      /* widths on the native values; a part under 3 px is drawn at 3 px and the largest part gives the difference back,
         so the band ends exactly at its scale */
      const ws = live.map(p => scale * p.v / tot), extra = ws.reduce((t, w) => t + Math.max(0, 3 - w), 0), big = ws.indexOf(Math.max(...ws));
      const wOf = live.map((p, i) => (ws[i] < 3 ? 3 : i === big ? ws[i] - extra : ws[i]));
      const bd = at(el('div', 'dk2-bd' + (small ? ' dk2-bd-s' : ''), null, { role: 'group', 'aria-label': o.aria || '' }), 0, o.top, null, H), thin = [];
      live.forEach((p, li) => {
        const w = wOf[li], inner = w - (small ? 20 : 24), line = o.line ? o.line(p) : p.l;
        const fits = fw(p.t, fs) <= inner && (!line || fw(line, 14, 400) <= inner);
        const fitsFig = fw(p.t, fs) <= inner;
        const seg = el('div', 'dk2-sg' + (fitsFig ? '' : ' dk2-sg-t') + (p.dash ? ' dk2-sg-d' : ''), [el('b', null, p.t, { 'data-dk2-num': p.l, 'data-dk2-ctx': [p.l, p.s].filter(Boolean).join(' · ') }), fits && line ? el('em', null, line) : (fitsFig && p.s && fw(p.s, 14, 400) <= inner ? el('em', null, p.s) : null)],
          { tabindex: '0', title: p.l + ': ' + p.t + (p.s ? ' · ' + p.s : ''), 'aria-label': p.l + ': ' + p.t + (p.s ? ' · ' + p.s : ''), 'data-dk2-part': o.part || 'Band', 'data-dk2-name': p.l, 'data-dk2-value': p.t,
            style: `flex:0 0 ${w.toFixed(2)}px;background:${p.c};color:${p.ink || '#121317'}` });
        bd.append(seg);
        if (!fits) thin.push(p);
      });
      bd.style.width = (wOf.reduce((t, w) => t + w, 0) + gaps).toFixed(2) + 'px';
      const out = [bd];
      if (thin.length && o.thinTop != null) {
        const row = at(el('div', 'dk2-thin', thin.map(p => el('span', 'dk2-thin-i', [el('i', null, null, { style: `background:${p.c}` + (p.dash ? ';box-shadow:inset 0 0 0 1.5px rgba(45,42,39,.45)' : '') }), el('b', null, p.l), el('span', null, p.t + (p.s ? ' · ' + p.s : ''))]))), 0, o.thinTop);
        row.style.right = (W - parseFloat(bd.style.width)) + 'px'; row.style.left = 'auto'; out.push(row);
      }
      return out;
    },
    /* the register: one row a line (swatch, name, figures right-aligned), bk's table */
    reg(rows, o) {
      const ul = at(el('ul', 'dk2-reg' + (o.cls ? ' ' + o.cls : ''), null, { 'aria-label': o.aria || '' }), o.x || 0, o.top, o.w);
      rows.forEach(r => ul.append(el('li', 'dk2-rr' + (r.sw ? '' : ' dk2-rr-n'), [r.sw ? el('i', null, null, { style: 'background:' + r.sw }) : null, el('span', null, [r.name, r.sub ? el('small', null, r.sub) : null]),
        el('b', null, [el('span', null, r.fig, r.num ? { 'data-dk2-num': r.num, 'data-dk2-ctx': r.ctx || '' } : null), r.figSub ? el('small', null, r.figSub) : null])],
        { tabindex: '0', 'data-dk2-part': o.part || 'Row', 'data-dk2-name': r.name, 'data-dk2-value': r.fig, 'aria-label': [r.name, r.sub, r.fig, r.figSub].filter(Boolean).join(' · ') })));
      return ul;
    },
    axis(ticks, o) {
      const ax = at(el('div', 'dk2-ax', [el('i', 'dk2-ax-l')].concat(ticks.map(t => el('span', null, t.t, { style: `left:${t.x}px` }))), { 'aria-hidden': 'true' }), o.x || 0, o.top, o.w);
      return ax;
    },
    /* a field of marks: groups side by side, one mark a thing, each group named above with its native count */
    field(groups, o) {
      const W = o.w, Hmax = o.h, gapMin = o.gap || 72, labW = g => Math.max(fw(g.t, 24) + 10 + fw(g.l, 15) + (g.s ? 8 + fw(g.s, 15, 400) : 0) + (o.swatch ? 17 : 0), 60);
      let lay = null;
      for (let p = o.pmax || 14; p >= 5; p--) {
        const R = Math.max(1, Math.floor((Hmax + 2) / p));
        const cols = groups.map(g => Math.max(1, Math.ceil(g.n / R)));
        const ws = groups.map((g, i) => cols[i] * p - 2), lab = groups.map(labW);
        const span = groups.reduce((t, g, i) => t + Math.max(ws[i], i === groups.length - 1 ? lab[i] : 0), 0) + groups.slice(0, -1).reduce((t, g, i) => t + Math.max(gapMin, lab[i] - ws[i] + 36), 0);
        if (span <= W) { lay = { p, R, cols, ws, lab }; break; }
      }
      if (!lay) return null;
      const { p, cols, ws, lab } = lay, size = Math.max(3, p - Math.max(2, Math.round(p * .22))), rx = Math.max(1, size * .2);
      let x = 0; const xs = groups.map((g, i) => { const xi = x; x += ws[i] + (i < groups.length - 1 ? Math.max(gapMin, lab[i] - ws[i] + 36) : 0); return xi; });
      const rows = groups.map((g, i) => Math.ceil(g.n / cols[i])), hh = Math.max(...rows) * p;
      const svg = sv('svg', { class: 'dk2-fld-svg', viewBox: `0 0 ${W} ${hh}`, width: W, height: hh, role: 'img', 'aria-label': o.aria || '' });
      groups.forEach((g, gi) => {
        const gg = sv('g', { 'data-g': g.k, 'data-dk2-part': 'Group', 'data-dk2-name': g.l, fill: g.c });
        for (let i = 0; i < g.n; i++) gg.append(sv('rect', { x: xs[gi] + (i % cols[gi]) * p, y: Math.floor(i / cols[gi]) * p, width: size, height: size, rx }));
        svg.append(gg);
      });
      const fld = at(el('div', 'dk2-fld', [svg]), 0, o.top, W, hh);
      const labels = groups.map((g, gi) => at(el('p', 'dk2-fg-l', [o.swatch ? el('i', null, null, { style: 'background:' + g.c }) : null, el('b', null, g.t, { 'data-dk2-num': g.l, 'data-dk2-ctx': g.s || '' }), el('span', null, g.l), g.s ? el('em', null, g.s) : null],
        { tabindex: '0', 'data-dk2-part': 'Group', 'data-dk2-name': g.l, 'data-dk2-value': g.t, 'aria-label': [g.l, g.t, g.s].filter(Boolean).join(' · ') }), xs[gi], o.labTop));
      return { nodes: [fld].concat(labels), xs, ws, p, h: hh };
    }
  };

  ui.mini = mini; ui.dch = DCH; ui.leadOf = leadOf;
  ui.sup = supFigure;

  /* ── families ── */
  function metric(s, d, X, ad) {
    const q = x => s.querySelector(x);
    const hd = q(':scope > .prs-hd'), ft = q(':scope > .prs-ft'), title = q(':scope > .unfx-title'), claim = q(':scope > .prs-claim'), primary = q(':scope > .unfx-primary');
    const support = q(':scope > .prs-side'), factsEl = support && support.querySelector('.prs-facts'), ev = q(':scope > .prs-ev'), evin = ev && ev.querySelector(':scope > .prs-ev-in');
    if (![hd, ft, title, claim, primary, support, factsEl, ev, evin].every(Boolean)) return null;
    if ([...s.children].some(n => ![hd, ft, title, claim, primary, support, ev].includes(n))) return null;
    if (!claim.querySelector('h1') || !primary.querySelector('.unfx-total') || !primary.querySelector('.unfx-basis')) return null;
    const F = frameInfo(s, hd, ft); if (!F) return null;
    const facts = [...factsEl.querySelectorAll(':scope > .prs-fact')];
    /* ddl (2026-12-09, DEV review pending): a Deals adapter may read the full tab's own pure models once (ins) and give the
       slide a factual takeaway, a figure on the window it reads, its supports and tiles (facts only, no advice) */
    let I = null, iErr = null;
    if (ad.ins) { try { I = ad.ins({ s, d, X, M: PRS.M, facts }); } catch (e) { iErr = String(e && e.message || e).slice(0, 160); I = null; } }
    const H = Object.assign({}, ad.hierarchy || {});
    if (H.flatFallback && !I) H.primaryOnly = true;   /* thin Pricing/Win-loss must not redraw the same native reference/bids twice */
    const eAd = H.primaryOnly || (I && I.sups) ? Object.assign({}, ad, { sup: [] }) : H.supports ? Object.assign({}, ad, { sup: H.supports }) : ad;
    const E = exhibit(s, eAd, F, facts);
    if (I && I.big) { const nb = bigFigure(I.big.label, I.big.value, I.big.foot); E.node.querySelector(':scope > .dk2-big').replaceWith(nb); E.label = I.big.label; E.value = I.big.value; E.foot = I.big.foot; }
    if (Object.prototype.hasOwnProperty.call(H, 'foot')) { const f = E.node.querySelector(':scope > .dk2-big > .dk2-d'); if (f) f.remove(); E.foot = H.foot; }
    const supN = H.primaryOnly ? [] : I && I.sups ? I.sups.map(x => supFigure(x.k, x.v, x.d)) : null;
    // Deduplicate metric identities, not equal values: different native facts can legitimately share a number.
    const headerFigs = [E.label.split(' · ')[0], ...E.used.map(f => clean((f.querySelector('dt') || {}).textContent))]
      .concat(supN && I && I.sups && !H.primaryOnly ? I.sups.map(x => clean(x.k)) : []).map(k => clean(k).toLowerCase());
    const S = H.tiles ? strip(ad) : I && I.tiles ? null : strip(ad);
    const items = H.tiles ? H.tiles({ M: PRS.M, facts, strip: S }) : I && I.tiles ? I.tiles : null;
    const picks = H.pick || (I && I.pick);
    const T = items ? { node: tilesFrom(items, `${ad.tabName || 'The tab'}: distinct native KPIs`), shown: items.map(c => ({ k: c.k, title: c.k, v: c.v, s: c.s, shownLine: c.s })), left: [] }
      : tiles(picks ? Object.assign({}, ad, { tiles: Object.assign({}, ad.tiles, { pick: picks }) }) : ad, S, headerFigs);
    if (H.claim || (I && I.claim)) {
      const h1 = claim.querySelector('h1'), pick = [].concat(H.claim || I.claim).find(t => fw(t, 26, 400) <= 1560) || null;
      if (h1 && pick) { h1.dataset.ddlNative = clean(h1.textContent); h1.replaceChildren(pick); if (I) I.claimShown = pick; }
    }
    /* dch: the lead chart (the adapter's, else the native series as bars), then the breakdown below on the taller zone */
    let LC = null, lErr = null;
    try {
      LC = H.primaryOnly ? null : ad.lead ? ad.lead({ s, d, X, M: PRS.M, ev, evin, facts, ui, W: DCH.leadW, H: DCH.leadH, series: E.series, ins: I })
        : E.series ? mini.bars(E.series.bars.map(b => Object.assign({}, b, { tick: b.q.split(' ')[0] })), { cap: E.series.label, aria: E.series.aria, mark: E.series.mark, kind: 'series' }) : null;
    } catch (e) { lErr = String(e && e.message || e).slice(0, 160); LC = null; }
    const big = E.node.querySelector(':scope > .dk2-big');
    E.node = leadOf(big, LC, supN || E.used);
    if (LC && LC.geo) x3Geo(E.node, LC.geo);   /* ex3 pilot: the lead's columns (figure | primary chart | supports) */
    if (I && I.wide) E.node.classList.add('ddl-lead');   /* ddl: the figure and one primary chart, no supports column */
    if (H.primaryOnly) E.node.classList.add('dch-primary-only');   /* one evidence view below, not another copy above */
    let C = null, cErr = null;
    try { C = ad.chart ? ad.chart({ s, d, X, M: PRS.M, ev, evin, facts, ui, W: 1568, H: DCH.low, dch: true, lead: LC, ins: I }) : null; } catch (e) { cErr = String(e && e.message || e).slice(0, 160); C = null; }
    const chart = el('div', 'dk2-chart', C ? C.nodes : [ev], { role: 'group', 'aria-label': (C && C.aria) || ad.chartLabel || 'The evidence' });
    if (!C) { ev.classList.add('dk2-ev-native'); ev.style.cssText = 'position:absolute;left:0;top:0;width:1696px;height:318px;transform:scale(' + K + ');transform-origin:0 0'; }
    E.used.forEach(useFact);
    title.classList.remove('unfx-zone'); title.classList.add('dk2-title');
    claim.classList.remove('unfx-zone'); claim.classList.add('dk2-sub');
    const period = T.node && I && I.period ? el('p', 'dk2-period', I.period) : T.node && S && S.span && ad.period ? el('p', 'dk2-period', ad.period(S.span)) : null;
    const body = el('div', 'dk2-body', [title, claim, E.node, period, T.node, chart, el('div', 'dk2-keep', C ? [primary, support, ev] : [primary, support], { 'aria-hidden': 'true' })]);
    assemble(s, F, d, X, body, { family: 'metric', band: DCH.band });
    s.classList.add('dch-slide', 'dlx'); dlxBig(s);
    s.__dk2 = Object.freeze({ id: d.ex.id, kind: 'metric', big: { label: E.label, value: E.value, foot: E.foot, basis: I && I.big ? I.basis : clean(primary.querySelector('.unfx-basis').textContent) },
      sup: H.primaryOnly ? [] : supN ? I.sups.map(x => ({ k: x.k, v: x.v, d: x.d || '' })) : E.used.map(f => ({ k: clean(f.querySelector('dt').textContent), v: clean(f.querySelector('dd').textContent), d: clean((f.querySelector('small') || {}).textContent) })),
      hierarchy: { v: 1, primaryOnly: !!H.primaryOnly, claim: H.claim || null },
      ddl: ad.ins ? (I ? { v: 1, claim: I.claimShown || null, nativeClaim: (claim.querySelector('h1') || {}).dataset ? claim.querySelector('h1').dataset.ddlNative || null : null, basis: I.basis || null,
        trace: (I.trace || []).slice(0, 60) } : { v: 1, off: true, err: iErr }) : null,
      series: E.series ? { label: E.series.label, bars: E.series.bars.map(b => ({ q: b.q, v: b.v, ro: b.ro })) } : null,
      tab: ad.tab, strip: S ? { err: S.err, ms: S.ms, span: S.span || '', cells: S.cells.map(c => ({ k: c.k, v: c.v, s: c.s })) } : null,
      tiles: T.shown.map(c => ({ k: c.k, title: c.title, v: c.v, line: c.s, shown: c.shownLine })), left: T.left.map(c => ({ k: c.k, v: c.v })),
      kpiCoverage: { all: !!ad.allKpis, available: I && I.kpiSource ? I.kpiSource : S ? S.cells.map(c => c.k) : [], omitted: I && I.kpiOmitted ? I.kpiOmitted : ad.omitKpis || [], shown: T.shown.map(c => c.k) },
      chart: C ? { native: true, kind: C.kind || d.ex.id, trace: C.trace || [] } : { native: false, err: cErr }, bandH: DCH.band,
      lead: LC ? { kind: LC.kind, trace: LC.trace || [] } : { kind: null, err: lErr }, dch: DCH.v,
      period: period ? period.textContent : null, crumb: F.crumb.join(' › '), asof: F.asof, page: pad(X.n) + ' / ' + pad(X.N) });
    return s;
  }
  /* bk: the approved body (crown header, tiles, product chart; the 11 approved layers compose it) adopted whole into the
     master's frame. The approved frame (bpx box, header, band, mesh, footer) is replaced by the master's, which was measured
     from it; the verifier proves the slide identical to present-motion's bk (text, geometry, pixels). */
  function adopt(s, d, X, ad) {
    const box = s.querySelector(':scope > .bpx-deck > .bpx-box'), body = box && box.querySelector(':scope > .bpx-body'), hd = box && box.querySelector(':scope > .bpx-hd'), ft = box && box.querySelector(':scope > .bpx-ft');
    if (!box || !body || !hd || !ft) return null;
    const src = ft.querySelector('.prs-ft-src'), tag = ft.querySelector('.prs-tag'), asofEl = ft.querySelector('.bpx-ft-asof > span'), ch = hd.querySelector('.bpx-crumb-ch');
    if (!src || !tag || !asofEl || !ch) return null;
    const F = { crumb: [clean(ch.textContent)], asof: clean(asofEl.textContent), src, tag };
    if (!/^As of \d/.test(F.asof)) return null;
    let L = null; try { L = dchBk(s, body, ad); } catch (e) { L = null; }
    let C3 = null; if (L && ad && ad.chart) { try { C3 = x3AdoptChart(s, body, ad); } catch (e) { C3 = null; } }   /* ex3 pilot: the lower zone */
    const H = L ? DCH.band : 520;
    assemble(s, F, d, X, body, { family: 'adopt', band: H });
    if (L) { s.classList.add('dch-slide', 'dch-adopt', 'dlx'); dlxBig(s); }
    s.__dk2 = Object.freeze({ id: d.ex.id, kind: 'adopt', bandH: H, crumb: F.crumb.join(' › '), asof: F.asof, page: pad(X.n) + ' / ' + pad(X.N), lead: L, dch: L ? DCH.v : 0,
      chart: C3 ? { native: true, kind: C3.kind || 'ex3', trace: C3.trace || [] } : undefined, ex3: !!(L && L.ex3) });
    return s;
  }
  /* dch on the adopted Bookings body: the same three native figures (record, last 8 quarters, last quarter), the eight quarters
     redrawn as the compact lead chart from the crown's own model (s.__crx), the ruler's dates said as the record's line; the
     crown's chart, leader and ruler stay in the slide, hidden */
  function dchBk(s, body, ad) {
    const ex = body.querySelector(':scope > .crx-ex'), rec = ex && ex.querySelector(':scope > .crx-rec'), q8 = ex && ex.querySelector(':scope > .crx-q8'), lq = ex && ex.querySelector(':scope > .crx-lq'), C = s.__crx;
    const ch0 = ex && ex.querySelector(':scope > .crx-chart'), ld = ex && ex.querySelector(':scope > .crx-lead'), ru = rec && rec.querySelector(':scope > .crx-ruler');
    if (!ex || !rec || !q8 || !lq || !ch0 || !C || !C.q8 || C.q8.length < 2 || !C.last || typeof prsM !== 'function') return null;
    const iLast = C.q8.findIndex(q => q.q === C.last.q);
    let X3L = null; if (ad && ad.lead) { try { X3L = ad.lead({ s, C, ui, M: PRS.M, W: DCH.leadW, H: DCH.leadH }); } catch (e) { X3L = null; } }   /* ex3 pilot */
    const bars = C.q8.map(q => ({ q: q.label, v: q.v, ro: q.v ? prsM(q.v) : 'No bookings', tick: 'Q' + q.qn, fy: q.fyl, aria: q.label + ': ' + (q.v ? prsM(q.v) : 'no bookings') }));
    const LC = X3L || mini.bars(bars, { cap: 'By fiscal quarter', aria: ch0.getAttribute('aria-label') || 'Bookings by fiscal quarter', mark: iLast, kind: 'quarters', src: 'Bookings tab quarters (crown model)', part: 'Quarter' });
    if (!LC) return null;
    const rl = ru ? [...ru.querySelectorAll('text.crx-rl')] : [], first = rl[0] ? clean(rl[0].textContent) : '';
    if (X3L && X3L.big) {   /* uniform header: the figure the 12-quarter chart adds up to */
      const k = rec.querySelector(':scope > .crx-k'), bg = rec.querySelector(':scope > .crx-big'), mm = /^([^\d]*)([\d.,]+)([KMB]?)$/.exec(prsM(X3L.big.v));
      if (k) k.textContent = X3L.big.k;
      if (bg && mm) bg.replaceChildren(el('span', 'crx-u crx-cur', mm[1]), mm[2], el('span', 'crx-u crx-mag', mm[3]));
      rec.setAttribute('aria-label', X3L.big.k + ': ' + prsM(X3L.big.v) + '; ' + X3L.big.d);
    }
    const foot = X3L && X3L.big ? X3L.big.d : X3L && X3L.foot ? [X3L.foot, first ? first.charAt(0).toLowerCase() + first.slice(1) : ''].filter(Boolean).join(' · ') : first;   /* the record-start date is already in the primary label; keep customer-since context once */
    if (foot) rec.append(el('p', 'crx-d dch-recd', foot));
    const keep = el('div', 'dk2-keep', [ch0, ld, ru].filter(Boolean), { 'aria-hidden': 'true' });
    // Every quarter keeps its readable intrinsic value, including the marked last quarter.
    const qsvg = LC.nodes.find(n => n.tagName && n.tagName.toLowerCase() === 'svg'), marks = qsvg ? [...qsvg.querySelectorAll('g.dk2-b')] : [];
    const other = C.q8.reduce((best, q, i) => i !== iLast && (best < 0 || q.v > C.q8[best].v) ? i : best, -1);
    if (marks[other] && !X3L) marks[other].classList.add('dch-on');
    const h1 = body.querySelector('.bpx-claim h1');
    if (h1) { h1.dataset.hierarchyNative = clean(h1.textContent); h1.replaceChildren((X3L && X3L.claim) || 'Bookings on record, with fiscal-quarter and product-line detail.'); }
    ex.replaceChildren(rec, el('div', 'dch-chart', LC.nodes, { role: 'group', 'aria-label': LC.aria }), el('div', 'dch-sups', [q8, lq]));
    ex.classList.add('dch-lead'); body.append(keep);
    if (X3L) { if (X3L.geo) x3Geo(ex, X3L.geo); if (X3L.sups) X3L.sups(q8, lq); }
    return { kind: LC.kind, trace: LC.trace, foot, ex3: !!X3L };
  }
  /* rel: frame only; its content nodes are not changed, only set into the box */
  function frameOnly(s, d, X, ad) {
    const q = x => s.querySelector(x);
    const hd = q(':scope > .prs-hd'), ft = q(':scope > .prs-ft');
    if (!hd || !ft) return null;
    const content = [...s.children].filter(n => n !== hd && n !== ft);
    if (!content.length || !content.every(n => n.classList.contains('unfx-zone') || n.matches('.prs-ev,.prs-side,.prs-claim'))) return null;
    const bandH = ad.bandH || 447, F = frameInfo(s, hd, ft); if (!F) return null;
    const tx = 95 - 112 * K, ty = 90 - 132 * K;
    const body = el('div', 'dk2-relbody', content, { style: `transform:translate(${tx.toFixed(3)}px,${ty.toFixed(3)}px) scale(${K.toFixed(6)})` });
    assemble(s, F, d, X, body, { family: 'frame', band: bandH });
    s.__dk2 = Object.freeze({ id: d.ex.id, kind: 'frame', nodes: content.length, k: K, tx, ty, bandH, crumb: F.crumb.join(' › '), asof: F.asof, page: pad(X.n) + ' / ' + pad(X.N) });
    return s;
  }
  /* story, cover, divider: the adapter composes the zones from the slide's native nodes */
  function story(s, d, X, ad) {
    const hd = s.querySelector(':scope > .prs-hd'), ft = s.querySelector(':scope > .prs-ft');
    const F = frameInfo(s, hd, ft); if (!F) return null;
    const P = ad.compose({ s, d, X, M: PRS.M, F, ui, bigFigure, supFigure, useFact, tilesFrom, figInto, icon, dch: DCH, leadOf });
    if (!P) return null;
    const used = new Set([hd, ft]);
    const parts = P.face ? [P.face] : [P.title, P.sub, P.ex, P.period, P.tiles, P.chart];
    const left = [...s.children].filter(n => !used.has(n) && !parts.includes(n));
    const body = el('div', P.face ? 'dk2-body dk2-body-face' : 'dk2-body', parts.concat([el('div', 'dk2-keep', left.concat(P.keep || []), { 'aria-hidden': 'true' })]));
    assemble(s, F, d, X, body, { family: P.family || ad.family, band: P.band || 520, mesh: P.mesh, crumb: P.crumb, head: P.head });
    if (P.dch) { s.classList.add('dch-slide', 'dlx'); dlxBig(s); }
    s.__dk2 = Object.freeze(Object.assign({ id: d.ex.id, kind: P.family || ad.family, bandH: P.band || 520, crumb: (P.crumb === undefined ? F.crumb : (P.crumb || [])).join(' › '), asof: F.asof, page: pad(X.n) + ' / ' + pad(X.N) }, P.record || {}));
    return s;
  }
  function eligible(s, d, X) {
    if (window.__dk2Agg && PRS.M && (PRS.M.port || (PRS.scope && PRS.scope.kind !== 'acct'))) return window.__dk2Agg.eligible(s, d, X, ADAPT);   /* present-agg: aggregate scopes */
    const ad = d && d.ex && ADAPT[d.ex.id];
    if (!ad || !PRS.M || PRS.M.port || !PRS.scope || PRS.scope.kind !== 'acct' || !(ad.forms || ['full']).includes(d.form) || (X.thumb && !X.print)) return null;
    if (!s || !s.classList || !s.classList.contains('unfx-' + d.ex.id)) return null;
    if (ad.family === 'metric' || ad.family === 'adopt' || ad.family === 'frame') {
      if (!prsTabAccess(X, d.ex.id).ok || !s.__unfxFigure || !s.__res || s.__res.raw) return null;   /* a locked or partial slide keeps its native state */
    }
    if (ad.family === 'adopt' && !s.classList.contains('bpx-slide')) return null;
    return ad;
  }
  const FAM = { metric, adopt, frame: frameOnly, story, cover: story, divider: story };
  function decorate(s, d, X) {
    const ad = eligible(s, d, X); if (!ad) return s;
    try { const r = FAM[ad.family](s, d, X, ad); if (r) return r; } catch (e) { try { c360Err(e, 'present:dk2'); } catch (e2) { /* none */ } }
    return prev.node(d, X);                                  /* draw the slide afresh rather than a half-moved one */
  }
  const build = (d, X) => decorate(prev.node(d, X), d, X);

  /* ── motion: one system ───────────────────────────────────────────────────────────────────────────────────────────── */
  let jobs = [], outs = [], lastShow = 0, openAt = 0, hold = 0;
  const markCleanups = new Set();
  const markStats = { slide: null, marks: 0, bars: 0, dots: 0, lines: 0, fields: 0, end: 0 };
  const stats = { changes: 0, instant: 0, swap: 0, band: 0, plain: 0, open: 0, prebuilt: 0, built: 0 };
  const isMaster = s => !!(s && s.classList && s.classList.contains('dk2-slide'));
  const busy = () => jobs.length > 0 || outs.length > 0;
  // Motion owns visible exhibit containers, never the retained native source or individual field/chart marks.
  const motionNode = n => !!(n && !n.closest('.dk2-keep, .bpx-support, [hidden], .dch-chart-none'));
  function exhibitParts(n) {
    if (!motionNode(n)) return [];
    const children = [...n.children].filter(motionNode);
    // Native quant/register and Service table/history wrappers have no shared class. Reveal their direct containers;
    // keep bridges, dense charts and native fallbacks whole so labels, links and marks cannot separate.
    if (children.length > 1 && children.length <= 12 && !n.querySelector('.clvx-col, .dk2-ev-native') && n.querySelector('.iz3-quant, .dk2-reg, table, svg')) return children;
    return [n];
  }
  const stagger = (i, step) => Math.min(i * step, 140);
  function partsOf(s) {
    const q = x => s.querySelector(x), qa = x => [...s.querySelectorAll(x)].filter(motionNode), k = (s.__dk2 && s.__dk2.kind) || 'metric';
    const P = { box: q('.dk2-box'), sheets: qa('.dk2-sheet'), pool: q('.dk2-pool'), band: q('.dk2-band'), mesh: q('.dk2-mesh'), cells: qa('.dk2-c'),
      head: qa('.dk2-hd-l > *'), ch: q('.dk2-ch'), acct: q('.dk2-acct'), nn: q('.dk2-pg .prs-nn'), meta: q('.dk2-ft-meta'), foot: qa('.dk2-ft > *'),
      bandH: (s.__dk2 && s.__dk2.bandH) || 520, meshV: (q('.dk2-mesh') || { dataset: {} }).dataset.dk2Mesh || 'std', kind: k };
    if (k === 'adopt') Object.assign(P, { body: q('.bpx-body'), seq: [[q('.bpx-title')], [q('.bpx-claim')], [q('.crx-rec')], qa('.crx-ex > :not(.crx-rec)'), [q('.clm-period'), s.classList.contains('dlx') ? q('.tlx-row') : null], qa('.tlx-tile'), exhibitParts(q('.bpx-ev'))] });
    else if (k === 'frame') Object.assign(P, { body: q('.dk2-relbody'), seq: [[q('.dk2-relbody')]] });
    else if (k === 'cover') Object.assign(P, { body: q('.dk2-cv'), seq: [[q('.dk2-cv-eb')], [q('.dk2-cv-h')], [q('.dk2-cv-s')], [q('.dk2-cv-a')], [], qa('.dk2-ag li'), []] });
    else if (k === 'divider') Object.assign(P, { body: q('.dk2-dv'), seq: [[q('.dk2-dv-n')], [q('.dk2-dv-h')], [q('.dk2-dv-eb')], [q('.dk2-dv-c')], [], qa('.dk2-fo'), []] });
    else Object.assign(P, { body: q('.dk2-body'), seq: [[q('.dk2-title')], [q('.dk2-sub')], [q('.dk2-big')], qa('.dk2-ex > :not(.dk2-big)'), [q('.dk2-period'), s.classList.contains('dlx') ? q('.dk2-tiles') : null], qa('.dk2-tile'), exhibitParts(q('.dk2-chart'))] });
    const seen = new Set();
    P.seq = P.seq.map(group => group.filter(n => { if (!motionNode(n) || seen.has(n)) return false; seen.add(n); return true; }));
    // Covers, sparse/empty and aggregate/brief stories can have different selectors. Keep any unmatched direct
    // content in the same finite reveal; never hide it or traverse its offstage/native descendants.
    if (P.body && k !== 'frame') {
      const rest = [...P.body.children].filter(n => motionNode(n) && ![...seen].some(t => t === n || n.contains(t) || t.contains(n)));
      if (rest.length) { while (P.seq.length < 7) P.seq.push([]); P.seq[6].push(...rest); }
    }
    return P;
  }
  function anim(n, kf, delay, duration, easing, fill) {
    if (!n || !n.animate) return null;
    const a = n.animate(kf, { delay: delay || 0, duration, easing: easing || EASE, fill: fill || 'backwards' });
    jobs.push(a);
    a.onfinish = () => { jobs = jobs.filter(x => x !== a); if (!busy()) idleAfter(); };
    a.oncancel = () => { jobs = jobs.filter(x => x !== a); };
    return a;
  }
  function quietLayers() { LAYERS.forEach(k => { try { if (window[k] && window[k].finish) window[k].finish(); } catch (e) { /* none */ } }); }
  function finish() {
    jobs.slice().forEach(a => { try { a.cancel(); } catch (e) { /* none */ } }); jobs = [];
    [...markCleanups].forEach(f => f()); markCleanups.clear();
    outs.forEach(n => n.remove()); outs = [];
    document.querySelectorAll('#prs-canvas .dk2-moving').forEach(n => n.classList.remove('dk2-moving'));
    document.querySelectorAll('#prs-canvas .pbm-build').forEach(n => { n.classList.remove('pbm-build'); n.__pbmTok = 0; });
  }
  function idleAfter() { document.querySelectorAll('#prs-canvas .dk2-moving').forEach(n => n.classList.remove('dk2-moving')); hold = performance.now() + 380; schedule(true); }
  /* the cubic-bezier as a function, to sample a counter-scale that keeps the mesh unstretched while its band grows */
  function bez(x1, y1, x2, y2) {
    const A = (a, b) => 1 - 3 * b + 3 * a, B = (a, b) => 3 * b - 6 * a, C = a => 3 * a, f = (t, a, b) => ((A(a, b) * t + B(a, b)) * t + C(a)) * t;
    return x => { let t = x; for (let i = 0; i < 8; i++) { const v = f(t, x1, x2) - x, dv = (3 * A(x1, x2) * t + 2 * B(x1, x2)) * t + C(x1); if (Math.abs(v) < 1e-5 || !dv) break; t -= v / dv; } return f(Math.max(0, Math.min(1, t)), y1, y2); };
  }
  const EBAND = bez(.65, 0, .25, 1);
  function bandMove(P, from, to, delay, dur) {
    const a = from / to, N = 18, kb = [], km = [];
    for (let i = 0; i <= N; i++) { const t = i / N, s = a + (1 - a) * EBAND(t); kb.push({ offset: t, scale: `1 ${s}` }); km.push({ offset: t, scale: `1 ${1 / s}` }); }
    anim(P.band, kb, delay, dur, 'linear'); anim(P.mesh, km, delay, dur, 'linear');
  }

  /* Data-mark build: one bounded pass through actual plots, on the SAME animation owner.
     Labels/axes stay intact; HTML fills get a paint plane so their text is never scaled. Field groups, not thousands
     of native array cells, reveal together. Hidden sources, mesh, hit areas and guides never become mark jobs. */
  function markJob(n, frames, delay, duration, kind, cleanup) {
    let live = true; const done = () => { if (!live) return; live = false; delete n.dataset.dk2MotionMark; if (cleanup) cleanup(); markCleanups.delete(done); };
    markCleanups.add(done); n.dataset.dk2MotionMark = kind;
    const a = anim(n, frames, delay, duration, EASE);
    if (!a) { done(); return; }
    const end = a.onfinish, cancel = a.oncancel;
    const clear = () => { delete n.dataset.dk2MotionMark; done(); };
    a.onfinish = e => { clear(); if (end) end(e); }; a.oncancel = e => { clear(); if (cancel) cancel(e); };
    markStats.marks++; markStats[kind]++; markStats.end = Math.max(markStats.end, delay + duration);
  }
  function dataMarks(s, primaryAt, lowerAt) {
    if (!isMaster(s) || prsReduced() || s.classList.contains('prs-still')) return;
    Object.assign(markStats, { slide: s.dataset.dk2, marks: 0, bars: 0, dots: 0, lines: 0, fields: 0, end: 0 });
    const roots = [...s.querySelectorAll('.dch-chart,.dk2-body > .dk2-chart,.bpx-ev,.dk2-relbody')].filter(motionNode), seen = new Set();
    let count = 0;
    roots.forEach(root => {
      const top = root.classList.contains('dch-chart'), base = top ? primaryAt : root.classList.contains('dk2-relbody') ? primaryAt : lowerAt;
      let index = 0;
      const next = () => base + (top ? Math.min(index++ * 55, 440) : Math.min(index++ * 28, 140));   /* Daylight: the header's columns rise in time order */
      const allowed = n => motionNode(n) && !seen.has(n) && count < 120 && !n.closest('.dk2-mesh,.dk2-keep,.dk2-ic');   // aria-hidden decorative data fills are still visible marks; their labels live in the semantic row
      // A whole semantic field group is a small finite reveal, not an animation per installed array.
      root.querySelectorAll('svg g.ex3-col').forEach(n => {   /* ex3: a column (or a bar) grows as one, its segments never apart */
        if (!allowed(n)) return; let b; try { b = n.getBBox(); } catch (e) { return; } if (b.width < 2 || b.height < 2) return;
        seen.add(n); count++; const h = n.dataset.ex3Dir === 'h', oldBox = n.style.transformBox, oldOrigin = n.style.transformOrigin;
        n.style.transformBox = 'fill-box'; n.style.transformOrigin = h ? '0% 50%' : '50% 100%';
        const at = next();
        markJob(n, [{ transform: h ? 'scaleX(.035)' : 'scaleY(.035)', opacity: 0 }, { transform: 'none', opacity: 1 }], at, 440, 'bars', () => { n.style.transformBox = oldBox; n.style.transformOrigin = oldOrigin; });
        const slot = top ? n.closest('.ex3-slot') : null;   /* Daylight: the figure lands after its column */
        if (slot) slot.querySelectorAll(':scope > .ex3-pill, :scope > .ex3-v').forEach(t => { if (!allowed(t)) return; seen.add(t); count++;
          markJob(t, [{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], at + 250, 260, 'bars'); });
      });
      root.querySelectorAll('svg.ex3-settle > g').forEach(n => {   /* ex3: a dense field settles by group (a bin, a year), not a mark at a time */
        if (!allowed(n) || !n.children.length) return; seen.add(n); count++;
        markJob(n, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], next(), 320, 'fields');
      });
      root.querySelectorAll('svg path.ex3-area').forEach(n => { if (!allowed(n)) return; seen.add(n); count++; markJob(n, [{ opacity: 0 }, { opacity: 1 }], next(), 360, 'lines'); });
      root.querySelectorAll('svg.dk2-fld-svg > g,svg.prs-field > g[data-g]').forEach(n => {
        if (!allowed(n) || !n.children.length) return; seen.add(n); count++;
        markJob(n, [{ opacity: 0 }, { opacity: 1 }], next(), 320, 'fields');
      });
      root.querySelectorAll('.dch-sg,.dk2-sg,.bpx-band .prs-bp,.clvx-col,.clvx-start,.ddl-vb,.ddl-dv-l,.ddl-dv-w,.iz3-quant-row > span > i,.dk2-trk-t > i,.dk2-pr-t > i,.ex3-meter > i').forEach(n => {
        if (!allowed(n)) return; const c = getComputedStyle(n); if (c.display === 'none') return;
        const b = n.getBoundingClientRect(); if (!b.width || !b.height) return; seen.add(n); count++;
        const vertical = n.matches('.clvx-col,.clvx-start,.ddl-vb'), plane = el('i', 'dk2-mark-fill', null, { 'aria-hidden': 'true' });
        plane.style.background = c.backgroundImage !== 'none' ? c.backgroundImage : c.backgroundColor;
        n.classList.add('dk2-mark-paint'); n.prepend(plane);
        markJob(plane, [{ transform: vertical ? 'scaleY(.035)' : 'scaleX(.035)', opacity: .35 }, { transform: 'none', opacity: 1 }], next(), 440, 'bars', () => { plane.remove(); n.classList.remove('dk2-mark-paint'); });
        plane.style.transformOrigin = vertical ? '50% 100%' : n.matches('.ddl-dv-l') ? '100% 50%' : '0% 50%';
      });
      root.querySelectorAll('svg path.dk2-bar,svg rect').forEach(n => {
        if (!allowed(n) || n.closest('.dk2-fld-svg,.prs-field,g.ex3-col,svg.ex3-settle') || /hit|grid|floor|fyt|axis|ex3-pill|ex3-stub|ex3-win|ex3-track/i.test(n.getAttribute('class') || '')) return;
        const c = getComputedStyle(n), fill = n.getAttribute('fill'); if (fill === 'transparent' || fill === 'none' || c.fill === 'none' || c.fill === 'rgba(0, 0, 0, 0)') return;
        let b; try { b = n.getBBox(); } catch (e) { return; } if (b.width < 3 || b.height < 2) return;
        seen.add(n); count++; const oldBox = n.style.transformBox, oldOrigin = n.style.transformOrigin;
        const horizontal = !!n.closest('g[data-dk2-part="Severity"]'), lost = !!n.closest('svg[aria-label*="won value above"],svg[aria-label*="won above"]') && +n.getAttribute('y') >= 78;
        n.style.transformBox = 'fill-box'; n.style.transformOrigin = horizontal ? '0% 50%' : lost ? '50% 0%' : '50% 100%';
        markJob(n, [{ transform: horizontal ? 'scaleX(.035)' : 'scaleY(.035)', opacity: 0 }, { transform: 'none', opacity: +c.opacity || 1 }], next(), 440, 'bars', () => { n.style.transformBox = oldBox; n.style.transformOrigin = oldOrigin; });
      });
      root.querySelectorAll('svg circle,.dch-dot,.dk2-pr-dot').forEach(n => {
        if (!allowed(n) || n.closest('.dk2-fld-svg,.prs-field,.dk2-ic,svg.ex3-settle') || /(^|\s)ex3-hit(\s|$)/.test(n.getAttribute('class') || '') || n.tagName.toLowerCase() === 'circle' && +n.getAttribute('r') < 3) return;
        seen.add(n); count++; const oldBox = n.style.transformBox, oldOrigin = n.style.transformOrigin, c = getComputedStyle(n);
        n.style.transformBox = 'fill-box'; n.style.transformOrigin = '50% 50%';
        markJob(n, [{ transform: 'scale(.75)', opacity: 0 }, { transform: 'none', opacity: +c.opacity || 1 }], next(), 280, 'dots', () => { n.style.transformBox = oldBox; n.style.transformOrigin = oldOrigin; });
      });
      root.querySelectorAll('svg line.ddl-stem,svg path.dk2-line,svg polyline').forEach(n => {
        if (!allowed(n) || getComputedStyle(n).stroke === 'none') return; let length; try { length = n.getTotalLength(); } catch (e) { return; } if (!(length > 2)) return;
        seen.add(n); count++; const dash = n.style.strokeDasharray, offset = n.style.strokeDashoffset;
        n.style.strokeDasharray = String(length); n.style.strokeDashoffset = '0';
        markJob(n, [{ strokeDashoffset: String(length), opacity: .4 }, { strokeDashoffset: '0', opacity: 1 }], next(), 360, 'lines', () => { n.style.strokeDasharray = dash; n.style.strokeDashoffset = offset; });
      });
      root.querySelectorAll('.clvx-link').forEach(n => { if (!allowed(n)) return; seen.add(n); count++; markJob(n, [{ opacity: 0 }, { opacity: 1 }], next(), 280, 'lines'); });
    });
  }

  /* Daylight: the big figure counts up while its chart builds. The text is restored exactly on finish or cancel. */
  function countUp(s, delay, dur) {
    const v = s.querySelector('.dlx .dch-lead .dk2-bigv, .dlx .dch-lead .crx-big') || (s.classList.contains('dlx') && s.querySelector('.dch-lead .dk2-bigv, .dch-lead .crx-big')); if (!v || !motionNode(v)) return;
    const tn = [...v.childNodes].find(n => n.nodeType === 3 && /\d/.test(n.nodeValue)); if (!tn) return;
    const full = tn.nodeValue, mm = /^(\D*?)(\d[\d,]*\.?\d*)(.*)$/.exec(full); if (!mm) return;
    const num = parseFloat(mm[2].replace(/,/g, '')), dec = (mm[2].split('.')[1] || '').length, comma = mm[2].includes(','); if (!(num > 0)) return;
    const fmt = x => mm[1] + (comma ? x.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : x.toFixed(dec)) + mm[3];
    let live = true, raf = 0; const done = () => { if (!live) return; live = false; cancelAnimationFrame(raf); tn.nodeValue = full; markCleanups.delete(done); };
    markCleanups.add(done);
    const a = anim(v, [{ opacity: 1 }, { opacity: 1 }], 0, delay + dur, 'linear', 'none'); if (!a) { done(); return; }
    const end = a.onfinish, cancel = a.oncancel; a.onfinish = e => { done(); if (end) end(e); }; a.oncancel = e => { done(); if (cancel) cancel(e); };
    tn.nodeValue = fmt(0);
    const step = () => { if (!live) return; const t = Math.max(0, Math.min(1, ((+a.currentTime || 0) - delay) / dur)); tn.nodeValue = fmt(num * (1 - Math.pow(1 - t, 3))); raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  }
  /* the deck open: the frame and the mesh carry the moment, then the content reads in order (about 1.5 s) */
  function open(s) {
    finish(); quietLayers();
    if (!isMaster(s) || prsReduced() || s.classList.contains('prs-still')) return;
    stats.open++; s.classList.add('dk2-moving');
    const P = partsOf(s), up = (px) => [{ opacity: 0, translate: `0 ${px}px` }, { opacity: 1, translate: '0 0' }];
    anim(P.box, [{ opacity: 0, translate: '0 22px', scale: '.986' }, { opacity: 1, translate: '0 0', scale: '1' }], 0, 640, EASE);
    P.sheets.slice().reverse().forEach((n, i) => anim(n, [{ opacity: 0, translate: '0 -12px' }, { opacity: 1, translate: '0 0' }], 140 + i * 70, 560, EASE));
    anim(P.pool, [{ opacity: 0 }, { opacity: 1 }], 100, 640, 'ease-out');
    if (!window.__pbm) anim(P.band, [{ opacity: 0 }, { opacity: 1 }], 180, 520, EASE_SOFT);
    cellsIn(P, window.__pbm ? window.__pbm.T0 : 360);
    P.head.forEach((n, i) => anim(n, up(6), 480 + i * 40, 420));
    const t = 560;
    P.seq.forEach((group, gi) => group.forEach((n, i) => anim(n, up(gi === 2 ? 10 : 8), t + gi * 60 + stagger(i, gi === 5 ? 55 : gi === 6 ? 25 : 45), gi === 6 ? 520 : 460)));
    dataMarks(s, 790, 1100); countUp(s, 700, 900);
    P.foot.forEach((n, i) => anim(n, [{ opacity: 0 }, { opacity: 1 }], 980 + i * 40, 420, 'ease-out'));
  }
  /* Everpure Clean: cells move in from the top-right corner along the lattice's 60-degree edge, offset by distance */
  function cellsIn(P, t0) {
    if (window.__pbm) return window.__pbm.cellsIn(P, t0, anim);
    const dx = 56 * 0.5, dy = -56 * 0.866;
    P.cells.forEach(g => anim(g, [{ opacity: 0, translate: `${dx}px ${dy}px` }, { opacity: 1, translate: '0 0' }], t0 + Math.round((+g.dataset.dk2D || 0) * 420), 560, EASE));
  }
  /* any slide to any slide: the frame stays; the content changes; a band that changes height grows or shrinks */
  function swap(s, old, dir) {
    const N = partsOf(s), O = partsOf(old), d = dir < 0 ? -1 : 1;
    const chChanged = !!(N.ch && O.ch ? N.ch.textContent !== O.ch.textContent : (N.ch || O.ch)), srcChanged = !!(N.meta && O.meta && N.meta.textContent !== O.meta.textContent);
    const acctChanged = !!N.acct !== !!O.acct, bandChanged = Math.abs(N.bandH - O.bandH) > 1, meshChanged = N.meshV !== O.meshV;
    stats.swap++; if (bandChanged) stats.band++;
    old.classList.add('prs-leave', 'dk2-out'); old.classList.toggle('dk2-o-ch', chChanged); old.classList.toggle('dk2-o-src', srcChanged); old.classList.toggle('dk2-o-acct', acctChanged);
    old.classList.toggle('dk2-o-all', meshChanged && O.meshV !== 'std');      /* the cover leaves whole, over the next slide */
    old.setAttribute('aria-hidden', 'true'); old.inert = true;
    document.getElementById('prs-canvas').append(old); outs.push(old);
    s.classList.add('dk2-moving'); old.classList.add('dk2-moving');
    let ex;
    if (old.classList.contains('dk2-o-all')) ex = anim(old, [{ opacity: 1 }, { opacity: 0 }], 0, 360, 'cubic-bezier(.4,0,.6,1)', 'forwards');
    else {
      ex = anim(O.body, [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 -6px' }], 0, 180, 'cubic-bezier(.4,0,.6,1)', 'forwards');
      if (O.nn) anim(O.nn, [{ opacity: 1 }, { opacity: 0 }], 0, 160, EASE, 'forwards');
      if (chChanged && O.ch) anim(O.ch, [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 -60%' }], 0, 180, EASE, 'forwards');
      if (srcChanged) anim(O.meta, [{ opacity: 1 }, { opacity: 0 }], 0, 160, 'ease-out', 'forwards');
      if (acctChanged) O.head.slice(1).forEach(n => anim(n, [{ opacity: 1 }, { opacity: 0 }], 0, 160, 'ease-out', 'forwards'));
    }
    retire(old, ex);
    /* the frame */
    if (bandChanged) bandMove(N, O.bandH, N.bandH, 0, 620);
    else if (!meshChanged && !window.__pbm) anim(N.mesh, [{ translate: '0 0' }, { translate: `${-16 * d}px 0`, offset: .42, easing: EASE_IO }, { translate: '0 0' }], 0, 460, EASE_SOFT, 'none');
    if (window.__pbm && window.__pbm.everySlide) cellsIn(N, window.__pbm.NAV_T0);
    else if (meshChanged && N.meshV !== 'std') cellsIn(N, 120); else if (meshChanged) cellsIn(N, 180);
    if (N.nn) anim(N.nn, [{ opacity: 0 }, { opacity: 1 }], 90, 260, EASE);
    if (chChanged && N.ch) anim(N.ch, [{ opacity: 0, translate: '0 60%' }, { opacity: 1, translate: '0 0' }], 90, 260, EASE);
    if (srcChanged) anim(N.meta, [{ opacity: 0 }, { opacity: 1 }], 80, 260, 'ease-out');
    if (acctChanged) N.head.slice(1).forEach(n => anim(n, [{ opacity: 0 }, { opacity: 1 }], 120, 260, 'ease-out'));
    /* the content: a tight stagger from the direction of travel; after a band move, from below (it settles with the band) */
    const D = [0, 30, 70, 110, 150, 150, 240], STEP = [0, 0, 0, 40, 0, 30, 0], t0 = bandChanged ? 220 : 120;
    const from = bandChanged ? [{ opacity: 0, translate: '0 18px' }, { opacity: 1, translate: '0 0' }] : [{ opacity: 0, translate: `${22 * d}px 0` }, { opacity: 1, translate: '0 0' }];
    N.seq.forEach((group, gi) => group.forEach((n, i) => anim(n, from, t0 + (D[gi] || 0) + stagger(i, STEP[gi] || (gi === 6 ? 25 : gi === 5 ? 30 : 0)), bandChanged ? 460 : 380, EASE)));
    dataMarks(s, t0 + 145, t0 + 420); countUp(s, t0 + 60, 820);
  }
  function retire(old, a) {
    const done = () => { const i = outs.indexOf(old); if (i >= 0) { outs.splice(i, 1); old.remove(); if (!busy()) idleAfter(); } };
    if (a) a.finished.then(done, done); else done();
    setTimeout(done, 2000);                                   /* a safety net only */
  }

  /* ── idle work: the tab strips behind the tiles, then the neighbours built ahead ── */
  const ric = window.requestIdleCallback ? (f, t) => window.requestIdleCallback(f, { timeout: t || 900 }) : (f) => setTimeout(() => f({ timeRemaining: () => 8, didTimeout: true }), 60);
  const cache = new Map();
  let queued = false;
  const sigOf = (d, X) => [PRS.M && PRS.M.A, PRS.role, PRS.aud, d.form, X.n, X.N, PRS.scope && PRS.scope.kind, PRS.depth].join('|');
  function schedule(after) {
    if (queued || !PRS.open || !PRS.M) return; queued = true;
    const go = () => ric(function step() {
      queued = false;
      if (busy() || !PRS.open || !PRS.M || performance.now() < hold) { if (PRS.open) schedule(true); return; }
      const todo = work(); if (!todo) return;
      if (busy()) return;
      try { todo(); } catch (e) { /* the slide is built normally when asked for */ }
      schedule();
    }, 700);
    if (after) setTimeout(go, 160); else go();
  }
  function work() {
    const sq = (PRS.seq && PRS.seq.length ? PRS.seq : PRS.deck) || [], i0 = Math.max(0, PRS.idx), order = sq.map((d, i) => i).sort((a, b) => Math.abs(a - i0) - Math.abs(b - i0) || b - a);
    const ids = (sq.length ? order.map(i => sq[i].ex.id) : Object.keys(ADAPT)).filter(id => ADAPT[id] && ADAPT[id].tab && !(PRS.M && PRS.M.port) && !stripDone(ADAPT[id]));
    if (ids.length) return () => strip(ADAPT[ids[0]]);
    if (PRS.mode !== 'stage') return null;
    for (const i of [i0 + 1, i0 - 1]) {
      const d = sq[i]; if (!d) continue;
      const X = prsX(d, false), c = cache.get(d);
      if (c && c.M === PRS.M && c.sig === sigOf(d, X)) continue;
      return () => { const node = build(d, X); cache.set(d, { node, M: PRS.M, sig: sigOf(d, X) }); };
    }
    return null;
  }

  function install() {
    if (window.__dk2Installed) return; window.__dk2Installed = true;
    prev = { node: prsSlideNode, show: prsShow, start: prsStart, fit: prsFit, open: prsOpen, count: prsCountUp };
    prsSlideNode = function (d, X) {
      if (d && X && !X.thumb && !X.print) {
        const c = cache.get(d);
        if (c) { cache.delete(d); if (c.M === PRS.M && c.sig === sigOf(d, X) && !c.node.isConnected) { stats.prebuilt++; return c.node; } }
        stats.built++;
      }
      return build(d, X);
    };
    /* figures are exact from the first frame: a master slide's figure is never counted up (its unit spans stay) */
    prsCountUp = function (n) { if (n && n.closest && n.closest('.dk2-slide')) { n.__ct = (n.__ct || 0) + 1; return; } return prev.count.apply(this, arguments); };
    prsOpen = function () { const r = prev.open.apply(this, arguments); setTimeout(() => schedule(true), 300); return r; };
    prsStart = function () { finish(); cache.clear(); lastShow = -Infinity; openAt = performance.now(); return prev.start.apply(this, arguments); };
    prsFit = function () { const r = prev.fit.apply(this, arguments); return r; };
    prsShow = function (i, dir, redo) {
      const now = performance.now(), ev = window.event, old = active();
      const rapid = (ev && ev.type === 'keydown' && ev.repeat) || (now - lastShow < RAPID) || !!redo;
      finish(); lastShow = now;
      const r = prev.show.apply(this, arguments), s = active();
      quietLayers();
      if (!s || s === old) return r;
      stats.changes++;
      const opening = openAt && now - openAt < 400; openAt = 0;   /* consumed by the first changed slide only */
      if (prsReduced() || s.classList.contains('prs-still') || rapid) { stats.instant++; schedule(); return r; }
      if (opening) { open(s); return r; }
      if (!old) { stats.instant++; schedule(); return r; }
      if (isMaster(s) && isMaster(old)) swap(s, old, dir || 1);
      else { stats.plain++; schedule(); }            /* no dissolve: a slide outside the master (never in a full single-account deck) changes at once */
      return r;
    };
    window.addEventListener('keydown', e => { if (PRS.mode === 'stage' && e.repeat && (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === ' ' || e.key === 'PageDown' || e.key === 'PageUp')) finish(); }, true);
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', finish);
    window.__dk2 = { replay: () => open(active()), open: () => open(active()), finish, jobs: () => jobs.length, outs: () => outs.length, moving: busy, stats: () => Object.assign({}, stats), marks: () => Object.assign({}, markStats),
      cached: () => cache.size, schedule, adapters: () => Object.keys(ADAPT), strip: id => (ADAPT[id] && ADAPT[id].tab ? strip(ADAPT[id]) : null),
      strips: () => (PRS.M && STRIPS.get(PRS.M) ? STRIPS.get(PRS.M).size : 0), sandbox, figNodes, fitLine, ui, K, version: 2 };
    schedule();
  }
  const until = Date.now() + 120000;
  (function boot() { if (window.__c360FirstRender && window.__unfxInstalled && window.__mx2Installed && window.__pcxInstalled) install(); else if (Date.now() < until) setTimeout(boot, 100); })();
})();
