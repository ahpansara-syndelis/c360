/* Bookings tiles candidate: bookings-crown (loaded unchanged before this file) with the row on the seam replaced by the
   Bookings tab's own KPI tiles. The figures are the tab's, computed by the tab's own code: George's bkWindowBand (the
   strip Financials › Bookings draws) run in a detached node over the rows the tab reads (forAccount -> r3BkSync ->
   r3BkThin, as r3_bk.js hands them to the page), with the tab's window (bkWindow) and its number format on (FIN_FMT, as
   renderRevenue sets it). All five native page cells are shown under their explicit page window; the record headline
   and last-eight-quarter supports keep their different periods. Latest user requirement supersedes the earlier
   four-cell reduction. Each tile: an icon (the Present 24-grid line family), the tab's label, the tab's window, the
   figure, the tab's line. No charts. The slide's native 12-month facts stay in the DOM, hidden. If the strip cannot be
   read, the row stays as bookings-crown drew it. Motion: one staggered reveal; values exact from the first frame; keys
   and reduced motion instant; nothing loops. */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const el = (t, c, k, a) => prsE(t, c, k, a);
  const sv = (t, a, k) => { const n = document.createElementNS(NS, t); if (a) for (const x in a) if (a[x] != null) n.setAttribute(x, String(a[x])); (k || []).forEach(c => { if (c != null) n.append(c); }); return n; };
  const active = () => document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)');
  /* line icons, 24 grid, round joins (the Present family; "avg" is bookings-ppt's own average glyph) */
  const ICO = {
    won: ['M6 3.8h12v16.4H6z', 'M9.2 12.6l2 2 3.7-4.1', 'M9 7.4h6'],
    avg: ['M4 20h16', 'M6.8 20v-5', 'M10.6 20v-9.2', 'M14.4 20v-6.6', 'M18.2 20v-3.6', 'M3.6 12.4h16.8'],
    partner: ['M9 11a3.1 3.1 0 1 0 0-6.2 3.1 3.1 0 0 0 0 6.2z', 'M3.6 19.6c.6-3.3 2.7-5.2 5.4-5.2s4.8 1.9 5.4 5.2', 'M15.6 4.9a3.1 3.1 0 0 1 0 6', 'M17 14.5c1.9.5 3.1 2.2 3.5 5.1'],
    close: ['M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16z', 'M12 7.6V12l3 1.9'] };
  const PICK = [['booked', 'won'], ['won deals', 'won'], ['average booking', 'avg'], ['partner sourced', 'partner'], ['to close', 'close']];
  let jobs = [], kb = false;

  /* ── the tab's strip, exactly as the tab computes it ── */
  function strip() {
    const A = state.accountId;
    if (!PRS.M || PRS.M.A !== A || typeof bkWindowBand !== 'function' || typeof bkWindow !== 'function' || typeof forAccount !== 'function') return null;
    const on = typeof R3BK !== 'undefined' && !R3BK.off && typeof fin3On === 'function' && fin3On() && typeof BK_V2 !== 'undefined' && !!BK_V2;
    if (!on) return null;
    let rows = forAccount('bookings', A);
    rows = r3BkThin(A, R3BK.sync ? r3BkSync(A, rows) : rows);                      /* r3_bk.js: what the page is handed */
    if (!rows.length) return null;
    const win = bkWindow(rows), host = document.createElement('div'), was = FIN_FMT;
    FIN_FMT = true;                                                                  /* renderRevenue's format, for this draw only */
    try { bkWindowBand(host, rows, win); } finally { FIN_FMT = was; }
    const cells = [...host.querySelectorAll('.bkkpi .ovcell')].map((c, i) => {
      const t = q => { const n = c.querySelector(q); return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; }, d = c.querySelector('.d');
      return { i, v: t('.v'), l: t('.l'), d: t('.d'), tone: d && d.dataset.tone ? d.dataset.tone : null };
    });
    const prov = (host.querySelector('.c-provenance') || {}).textContent || '';
    return cells.length === 5 ? { cells, win: { label: win.label, months: win.months, n: win.rows.length }, prov } : null;
  }

  /* a figure with reduced units, the header's numeral style; the text stays the tab's ("$339K", "20%", "135 days") */
  function figure(v) {
    let m;
    if ((m = v.match(/^(\$)([\d.,]+)([KMB]?)$/))) return [el('span', 'tlx-u tlx-cur', m[1]), m[2], m[3] ? el('span', 'tlx-u tlx-mag', m[3]) : null];
    if ((m = v.match(/^([\d.,]+)(%)$/))) return [m[1], el('span', 'tlx-u tlx-mag', m[2])];
    if ((m = v.match(/^([\d.,]+)( )([a-z]+)$/))) return [m[1], el('span', 'tlx-word', [m[2], m[3]])];
    return v;
  }
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const icon = k => sv('svg', { viewBox: '0 0 24 24', class: 'tlx-ic', 'aria-hidden': 'true', focusable: 'false' }, ICO[k].map(d => sv('path', { d, pathLength: 1 })));

  function row(s) {
    const body = s.querySelector('.bpx-body'), facts = s.querySelector('.bpx-support'), S = strip();
    if (!body || !facts || !S) return false;
    const suffix = ', ' + S.win.label, period = cap(S.win.label);
    const shown = PICK.map(([k, ic]) => { const c = S.cells.find(x => x.l.toLowerCase().startsWith(k)); return c && { ...c, ic }; });
    if (shown.some(x => !x || !x.v || x.v === '—')) return false;
    const tiles = shown.map(c => {
      const title = cap(c.l.endsWith(suffix) ? c.l.slice(0, -suffix.length) : c.l);
      return el('div', 'tlx-tile', [el('span', 'tlx-well', icon(c.ic), { 'aria-hidden': 'true' }), el('p', 'tlx-t', title), el('p', 'tlx-p', period),
        el('p', 'tlx-v', figure(c.v)), c.d ? el('p', 'tlx-s', c.d) : null],
        { tabindex: '0', role: 'group', 'aria-label': `${title}, ${S.win.label}: ${c.v}` + (c.d ? `; ${c.d}` : ''), 'data-tlx-k': c.ic, style: `--i:${shown.indexOf(c)}` });
    });
    const r = el('section', 'tlx-row', tiles, { 'aria-label': `Bookings, the Bookings tab's figures: ${S.win.label}`, style: `--tlx-n:${tiles.length}` });
    body.append(r);
    s.classList.add('tlx-slide');
    s.__tlx = Object.freeze({ cells: S.cells.map(c => ({ ...c })), shown: shown.map(c => c.i), left: S.cells.filter(c => !shown.some(x => x.i === c.i)).map(c => c.i), win: { ...S.win }, prov: S.prov });
    return true;
  }

  /* ── motion: the plates rise in a short stagger after the header, then each glyph draws once ── */
  function finish() { jobs.forEach(a => a.cancel()); jobs = []; }
  function anim(n, kf, delay, duration, easing) {
    if (!n) return; const a = n.animate(kf, { delay, duration, easing: easing || 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' });
    jobs.push(a); a.onfinish = () => { jobs = jobs.filter(x => x !== a); };
  }
  function settle(s) {
    finish();
    if (!s || !s.classList.contains('tlx-slide') || prsReduced() || s.classList.contains('prs-still')) return;
    [...s.querySelectorAll('.tlx-tile')].forEach((n, i) => {
      const t = 640 + i * 70;
      anim(n, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], t, 560);
      n.querySelectorAll('.tlx-ic path').forEach(p => anim(p, [{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], t + 180, 560, 'cubic-bezier(.65,0,.35,1)'));
    });
  }

  function install() {
    if (window.__tlxInstalled) return; window.__tlxInstalled = true;
    const prev = { node: prsSlideNode, show: prsShow, fit: prsFit };
    prsSlideNode = function (d, X) {
      const s = prev.node(d, X);
      if (s && s.classList && s.classList.contains('crx-slide') && !s.__tlx) { try { row(s); } catch (e) { try { c360Err(e, 'present:tlx'); } catch (e2) { /* none */ } } }
      return s;
    };
    prsShow = function () { finish(); const r = prev.show.apply(this, arguments), s = active(); if (s && s.classList.contains('tlx-slide')) { if (kb) finish(); else settle(s); } return r; };
    prsFit = function () { finish(); return prev.fit.apply(this, arguments); };
    window.addEventListener('keydown', () => { if (PRS.mode !== 'stage') return; kb = true; finish(); setTimeout(() => { kb = false; }, 0); }, true);
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', finish);
    window.__tlx = { replay: () => settle(active()), finish, jobs: () => jobs.length, strip };
  }
  const until = Date.now() + 120000;
  (function boot() { if (window.__c360FirstRender && window.__crxInstalled) install(); else if (Date.now() < until) setTimeout(boot, 100); })();
})();
