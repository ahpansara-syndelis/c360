/* Sentinel · Present · deck master v2, BRIEF depth (dk2b): the single-account brief (one slide per area) on the master.
   Phase 2 of 3. A layer over present-full: it loads after out/deck2-story.js and out/deck2-master.js and changes neither.
   It replaces only the four chapter adapters (ch-fin ch-deals ch-ib ch-svc) with one that, at PRS.depth 'brief', composes
   the native area slide (prsChapterSlide's ledger) into the master's zones; at full depth it hands the slide to Phase 1's
   divider unchanged, and an area with nothing open to the profile is drawn as that divider (its folios show the locks).
     title     the area's native name (h1)                 sub      the area's native claim
     exhibit   the native area rows moved, not redrawn: the lead metric (the first row the profile holds) as the big figure,
               its chip as the line under it; the next one or two rows as supports (plus a protected Reliability exception). The rows keep
               .prs-ar-row/.prs-ar-fig, so the native alert presets ('row:<metric>') and the saved alerts keep resolving.
     period    the area's native index: each tab and its state (a lock and "Outside this profile" where the role is gated)
     tiles     from the KPI strips of the area's tabs the profile holds in full (the master's off-screen tab render),
               round-robin from the lead, never a header figure, never the same KPI twice; CLV (a mock strip) and
               Reliability (another stream's) give none; none in a customer room
     chart     the lead's native compact visual above; one different metric's native evidence below: product
               lines as bars on one $ scale (Bookings), a band on its one $ base (CLV, Renewals, Pipeline), a field of
               marks for counts (Fleet, Lifecycle, Capacity, Reliability), the escalations by days open, a track (Pricing,
               Experience), the decided bids (Win/loss)
     drill     View drill-down opens the lead metric's own tab through its native ex.drill (the area slide has none)
   Native facts only (ADR 0013): every figure is a native node moved or a native string; widths come from native values.
   Idle work computes the area tabs' strips ahead (nearest area first). To move into source-round5 as r5_pm_d2b.js. */
(() => {
  'use strict';
  const A = window.__dk2Adapters = window.__dk2Adapters || {};
  const clean = t => String(t == null ? '' : t).replace(/\s+/g, ' ').trim();
  const txt = n => clean(n && n.textContent);
  const own = n => clean([...(n ? n.childNodes : [])].filter(c => c.nodeType === 3).map(c => c.textContent).join(''));
  const cap1 = t => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);
  const as = (n, cls, drop) => { if (!n) return n; (drop || ['prs-r', 'unfx-zone']).forEach(c => n.classList.remove(c)); cls.split(' ').forEach(c => n.classList.add(c)); return n; };
  const ROW = { Escalations: 'esc', Cases: 'cases', Experience: 'cx' };          /* the Service rows (PRS_PNN), all the Service tab's */
  const AREA_OF = { 'ch-fin': 'fin', 'ch-deals': 'deals', 'ch-ib': 'ib', 'ch-svc': 'svc' };

  /* the tab strip behind each tab's tiles: the master's own (the full tab's KPI row rendered off-screen, cached per model).
     bk is adopted whole in the full deck, so its strip is named here; no slide has this id */
  A['dk2b:bk'] = { tab: ['revenue', 'Bookings'] };
  const STRIP = { bk: 'dk2b:bk', rn: 'rn', pipe: 'pipe', pr: 'pr', wl: 'wl', fleet: 'fleet', lc: 'lc', cp: 'cp', svc: 'svc' };
  /* each tab's KPIs, in the order an area slide takes them; left out: a KPI that is the row's own figure on another basis
     (booked 36 months, up for renewal 12 mo, total open pipeline, discount off list, systems in service, systems ending
     support, capacity in use), a figure pair that needs its own layout (median days to close), and Service's Where */
  const PICK = {
    bk: ['average booking', 'partner sourced bookings %', 'to close a booking', 'won deals, last 36 months'],
    rn: ['renewal rate', 'on-time renewal rate', 'install base under support', 'already lapsed'],
    pipe: ['in advanced stages', 'quality pipeline', 'pipeline to booking conversion', 'renewal share'],
    pr: ['net $ per tib', 'on large deals', 'on small deals', 'average deal size'],
    wl: ['win rate, growth bids', 'won value', 'renewal win rate', 'lost value'],
    fleet: ['install base health', 'median age', 'raw capacity', 'not reporting'],
    lc: ['support coverage', 'systems already lapsed', 'on evergreen', 'install base health'],
    cp: ['run-out, 12 months', 'array load', 'usable capacity free', 'install base health'],
    svc: ['open now', 'who raises them', 'how fast', 'open today'] };
  const TICON = { 'average booking': 'avg', 'partner sourced bookings %': 'people', 'to close a booking': 'clock', 'won deals, last 36 months': 'won',
    'renewal rate': 'cycle', 'on-time renewal rate': 'clock', 'install base under support': 'shield', 'already lapsed': 'lapse',
    'in advanced stages': 'steps', 'quality pipeline': 'shieldok', 'pipeline to booking conversion': 'funnel', 'renewal share': 'cycle',
    'net $ per tib': 'tag', 'on large deals': 'tag', 'on small deals': 'tag', 'average deal size': 'avg',
    'win rate, growth bids': 'won', 'won value': 'coin', 'renewal win rate': 'cycle', 'lost value': 'coin',
    'install base health': 'pulse', 'median age': 'hourglass', 'raw capacity': 'stack', 'not reporting': 'signal',
    'support coverage': 'shield', 'systems already lapsed': 'lapse', 'on evergreen': 'leaf',
    'run-out, 12 months': 'hourglass', 'array load': 'gauge', 'usable capacity free': 'box',
    'open now': 'hourglass', 'who raises them': 'person', 'how fast': 'clock', 'open today': 'inbox' };
  const FO_ICON = { CLV: 'star', Bookings: 'coin', Renewals: 'cycle', Pipeline: 'funnel', Pricing: 'tag', 'Win/loss': 'won', Fleet: 'server', Lifecycle: 'hourglass', Capacity: 'gauge', Reliability: 'shieldok', Service: 'inbox' };
  const TABN = id => (typeof PRS_TABN !== 'undefined' && PRS_TABN[id]) || id;

  /* ── reading the native area slide (everything is read before anything moves) ── */
  function readRow(r) {
    const k = r.querySelector('.prs-ar-a .prs-ar-k span'), fig = r.querySelector('.prs-ar-a .prs-ar-fig'), cap = r.querySelector('.prs-ar-a .prs-ar-cap');
    if (!k || !fig || !cap || !r.dataset.tab) return null;
    const name = own(k) || txt(k), chip = r.querySelector('.prs-ar-ch'), unit = r.querySelector('.prs-ar-v > i');
    return { el: r, tab: r.dataset.tab, id: ROW[name] || r.dataset.tab, k: name, fig: txt(fig), unit: unit ? txt(unit) : '', cap: txt(cap),
      chip: chip ? txt(chip) : '', facts: [...r.querySelectorAll('.prs-ar-f > span')].map(txt).filter(Boolean), viz: r.querySelector('.prs-ar-viz'), figEl: fig, kEl: k, capEl: cap };
  }
  /* the native strip (.prs-sp): each part's value (flex), colour, name, figure and line, from its own title "name: figure · line" */
  function spParts(viz) {
    const bar = viz && viz.querySelector('.prs-sp > .prs-sp-b'); if (!bar) return null;
    const ps = [...bar.children].map(i => {
      const t = i.getAttribute('title') || '', j = t.indexOf(': '); if (j < 0) return null;
      const rest = t.slice(j + 2), m = rest.indexOf(' · ');
      return { v: parseFloat(i.style.flexGrow) || 0, c: i.style.backgroundColor, l: t.slice(0, j), t: m < 0 ? rest : rest.slice(0, m), s: m < 0 ? '' : rest.slice(m + 3), dash: i.classList.contains('d'), k: i.dataset.k || null };
    });
    return ps.length && ps.every(p => p && p.v > 0 && p.t) ? ps : null;
  }
  /* text on a part: ink where it reads at AA, else white */
  const lum = c => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return 1; const v = m[1].split(',').map(x => parseFloat(x) / 255).slice(0, 3).map(x => (x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4))); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const inkOn = c => { const L = lum(c); return (L + .05) / (0.0065 + .05) >= 4.5 ? '#121317' : '#FFFFFF'; };

  /* ── the chart: the first row (lead first) whose native evidence reads; one chart, one base ── */
  const SUB = { ltv: 'by stage, one $ base', rn: 'by status, one $ base', pipe: 'by kind, one $ base', fleet: 'by support status, one mark an array', lc: 'by when support ends, one mark an array',
    cp: 'by how full, one mark a reporting array', rel: 'by outcome, one mark each', esc: 'one mark an escalation, by days open', pr: 'on the native scale', cx: 'on the survey scale' };
  function chartBars(R, parts, ui) {
    const n = parts.length, max = Math.max(...parts.map(p => p.v)); if (n < 2 || n > 6 || !(max > 0)) return null;
    const LW = 300, x0 = LW + 24, VW = 132, W = 1568 - x0 - VW, pitch = Math.min(52, Math.floor(260 / n)), top = 44;
    const nodes = [ui.at(ui.cap(R.k + ' · ' + R.cap, 'by product line, one $ scale'), 0, 0)];
    parts.forEach((p, i) => {
      const w = Math.max(3, W * p.v / max);
      nodes.push(ui.at(ui.el('div', 'dk2b-br', [ui.el('span', 'dk2b-bl', [ui.el('i', null, null, { style: 'background:' + p.c }), p.l]),
        ui.el('span', 'dk2b-bt', ui.el('i', null, null, { style: `width:${w.toFixed(2)}px;background:${p.c}` }), { style: `left:${x0}px;width:${W}px` }),
        ui.el('b', 'dk2b-bv', p.t, { style: `left:${(x0 + w + 14).toFixed(1)}px`, 'data-dk2-num': p.l, 'data-dk2-ctx': R.k + ' · ' + R.cap })],
        { tabindex: '0', role: 'group', 'aria-label': p.l + ': ' + p.t, title: p.l + ': ' + p.t, 'data-dk2-part': 'Bar', 'data-dk2-name': p.l, 'data-dk2-value': p.t }), 0, top + i * pitch, 1568, pitch - 8));
    });
    return { nodes, kind: 'product-bars', aria: R.k + ' by product line, one $ scale', trace: parts.map(p => ({ shown: p.t, label: p.l, src: 'native area strip part (title)' })) };
  }
  function chartBand(R, parts, ui) {
    const P = parts.map(p => Object.assign({}, p, { ink: inkOn(p.c) }));
    const nodes = [ui.at(ui.cap(R.k + ' · ' + R.cap, SUB[R.id] || 'one $ base'), 0, 0)].concat(ui.band(P, { w: 1568, h: 120, top: 84, thinTop: 44, line: p => p.l + (p.s ? ' · ' + p.s : ''), aria: R.k + ' · ' + R.cap, part: 'Part' }));
    return { nodes, kind: 'band', aria: R.k + ' · ' + R.cap + ', one whole on its own base', trace: parts.map(p => ({ shown: p.t, label: p.l, line: p.s, src: 'native area strip part (title)' })) };
  }
  function chartField(R, parts, ui) {
    const G = parts.map(p => ({ k: p.k || p.l, n: parseInt(p.t.replace(/,/g, ''), 10), c: p.c, l: p.l, t: p.t, s: p.s || '' }));
    if (G.some(g => !/^\d[\d,]*$/.test(g.t) || !(g.n > 0)) || G.reduce((t, g) => t + g.n, 0) > 6000) return null;
    const f = ui.field(G, { w: 1568, h: 222, top: 76, labTop: 36, gap: 80, pmax: 18, swatch: true, aria: R.k + ', one mark each: ' + G.map(g => g.l + ' ' + g.t).join(', ') });
    if (!f) return null;
    return { nodes: [ui.at(ui.cap(R.k + ' · ' + R.cap, SUB[R.id] || 'one mark each'), 0, 0)].concat(f.nodes), kind: 'field', aria: R.k + ', one mark each',
      trace: G.map(g => ({ shown: g.t, label: g.l, marks: g.n, src: 'native area strip part (title)' })) };
  }
  /* the open escalations on the native days axis (the row's own track: its marks, colours and end labels) */
  function chartPlot(R, svg, ui) {
    const vb = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number), W0 = vb[2], H0 = vb[3] - 14;
    const cs = [...svg.querySelectorAll('circle')].map(c => ({ x: +c.getAttribute('cx'), y: +c.getAttribute('cy'), f: c.getAttribute('fill') })), tx = [...svg.querySelectorAll('text')].map(txt);
    if (!cs.length || tx.length < 2 || !(W0 > 16) || cs.some(c => !isFinite(c.x) || !isFinite(c.y))) return null;
    const PW = 1528, X0 = 20, fx = x => X0 + Math.max(0, Math.min(1, (x - 8) / (W0 - 16))) * PW, mid = H0 / 2, base = 124, lane = 34, r = 13, AX = 192;
    const g = ui.sv('svg', { class: 'dk2b-esc', viewBox: '0 0 1568 210', width: 1568, height: 210, role: 'img', 'aria-label': R.k + ': ' + R.fig + ' ' + R.cap + ', each at its days open, from ' + tx[0] + ' to ' + tx[tx.length - 1] });
    cs.forEach(c => g.append(ui.sv('circle', { cx: fx(c.x).toFixed(1), cy: base + Math.max(-1, Math.min(1, Math.round((c.y - mid) / 9))) * lane, r, fill: c.f, 'fill-opacity': .92, class: 'dk2b-esc-d' })));
    const old = R.facts.find(f => /oldest/i.test(f)), xr = fx(Math.max(...cs.map(c => c.x)));
    const nodes = [ui.at(ui.cap(R.k + ' · ' + R.cap, SUB.esc), 0, 0), ui.at(ui.el('div', 'dk2b-escw', g, { tabindex: '0', 'data-dk2-part': 'Chart', 'data-dk2-name': R.k + ' by days open' }), 0, 0, 1568, 210),
      ui.axis([{ t: tx[0], x: X0 }, { t: tx[tx.length - 1], x: X0 + PW }], { x: 0, top: AX + 6, w: 1568 })];
    if (old) { const n = ui.at(ui.el('p', 'dk2b-esc-o', old, { 'data-dk2-num': R.k + ', the oldest', 'data-dk2-ctx': old }), 0, 44); n.style.left = 'auto'; n.style.right = Math.max(0, 1568 - xr - r).toFixed(1) + 'px'; nodes.push(n); }
    return { nodes, kind: 'escalation-days', aria: R.k + ' by days open', trace: [{ shown: tx[0] + ' … ' + tx[tx.length - 1], label: 'axis', src: 'native track labels' }, { shown: cs.length + ' marks', label: R.k, src: 'native track marks (count = ' + R.fig + ')' }].concat(old ? [{ shown: old, label: 'oldest', src: 'native row fact' }] : []) };
  }
  /* a figure on its native track (Pricing 0-70%, Experience 1-5): the native marks and labels, the dot at its native place */
  function chartTrack(R, svg, ui) {
    const vb = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number), W0 = vb[2], dot = svg.querySelector('circle');
    const marks = [...svg.querySelectorAll('line.prs-trk-m')].map(l => +l.getAttribute('x1')), labs = [...svg.querySelectorAll('text.prs-trk-t')].map(t => ({ x: +t.getAttribute('x'), t: txt(t) }));
    if (!dot || !(W0 > 0) || !labs.length) return null;
    const fx = x => 12 + Math.max(0, Math.min(1, x / W0)) * 1544, y = 150;
    const g = ui.sv('svg', { class: 'dk2b-trk', viewBox: '0 0 1568 200', width: 1568, height: 200, role: 'img', 'aria-label': R.k + ': ' + R.fig + (R.unit ? ' ' + R.unit : '') + ' ' + R.cap + ' · ' + labs.map(l => l.t).join(', ') });
    g.append(ui.sv('line', { class: 'dk2b-trk-l', x1: 12, x2: 1556, y1: y, y2: y }));
    marks.forEach(x => g.append(ui.sv('line', { class: 'dk2b-trk-m', x1: fx(x), x2: fx(x), y1: y - 16, y2: y + 16 })));
    labs.forEach(l => g.append(ui.sv('text', { class: 'dk2b-trk-t', x: fx(l.x), y: y + 42, 'text-anchor': fx(l.x) < 60 ? 'start' : fx(l.x) > 1508 ? 'end' : 'middle' }, [l.t])));
    g.append(ui.sv('circle', { cx: fx(+dot.getAttribute('cx')), cy: y, r: 18, fill: dot.getAttribute('fill') || '#121317', class: 'dk2b-trk-d' }));
    return { nodes: [ui.at(ui.cap(R.k + ' · ' + R.cap, SUB[R.id] || 'on its scale'), 0, 0), ui.at(ui.el('div', 'dk2b-trkw', g, { tabindex: '0', 'data-dk2-part': 'Chart', 'data-dk2-name': R.k + ' on its scale' }), 0, 44, 1568, 200)],
      kind: 'track', aria: R.k + ' on its native scale', trace: labs.map(l => ({ shown: l.t, label: 'track label', src: 'native track' })) };
  }
  /* every decided bid as a mark, won and lost (the row's own field; its counts named by the row's chip) */
  function chartBids(R, svg, ui) {
    const gs = [...svg.querySelectorAll(':scope > g[data-g]')].map(g => ({ k: g.dataset.g, n: g.querySelectorAll('rect').length, c: (g.querySelector('rect') || { getAttribute: () => '' }).getAttribute('fill') }));
    const parts = R.chip.split(' · ');
    const G = gs.map(g => { const p = parts.find(x => new RegExp('^\\d[\\d,]*\\s' + g.k + '$').test(x)); return p ? { k: g.k, n: g.n, c: g.c, t: p.split(' ')[0], l: g.k } : null; });
    if (!G.length || G.some(g => !g || +g.t.replace(/,/g, '') !== g.n)) return null;
    const f = ui.field(G, { w: 1568, h: 150, top: 76, labTop: 36, gap: 80, pmax: 40, swatch: true, aria: (svg.getAttribute('aria-label') || R.k) + ': ' + G.map(g => g.t + ' ' + g.l).join(', ') });
    if (!f) return null;
    return { nodes: [ui.at(ui.cap(R.k + ' · ' + R.cap, clean(svg.getAttribute('aria-label') || '').toLowerCase() || 'every decided bid'), 0, 0)].concat(f.nodes), kind: 'bids', aria: svg.getAttribute('aria-label') || R.k,
      trace: G.map(g => ({ shown: g.t, label: g.l, marks: g.n, src: 'native field + row chip' })) };
  }
  function chartOf(R, ui) {
    if (R.id === 'cases' && PRS.M.cs) {
      const C = PRS.M.cs, data = [
        { name: 'Closed', fig: prsN(C.cl), sub: 'Last 90 days', identity: 'svc:cases-closed:90d' },
        { name: 'Open today', fig: prsN(C.open), sub: 'Current case queue', identity: 'svc:cases-open:today' }];
      return { nodes: [ui.at(ui.cap('The case book', 'closed in 90 days and still open today'), 0, 0),
        ui.reg(data, { x: 0, top: 44, w: 1568, aria: 'The native case book', part: 'Case measure' })],
        kind: 'case-register', aria: 'Cases closed in 90 days, and open today', identities: data.map(x => x.identity),
        trace: data.map(x => ({ shown: x.fig, label: x.name, src: 'native Present case model: ' + x.identity })) };
    }
    const v = R.viz; if (!v) return null;
    const ps = spParts(v);
    if (ps) return R.id === 'bk' ? chartBars(R, ps, ui) : (chartField(R, ps, ui) || chartBand(R, ps, ui));
    const svg = v.querySelector(':scope > svg'); if (!svg) return null;
    if (svg.classList.contains('prs-dtk')) return chartPlot(R, svg, ui);
    if (svg.classList.contains('prs-trk')) return chartTrack(R, svg, ui);
    if (svg.classList.contains('prs-field')) return chartBids(R, svg, ui);
    return null;
  }

  /* dch (2026-12-09, DEV review pending): the lead row's native evidence as the compact lead chart (600 x 140) */
  function miniOf(R, ui) {
    const v = R.viz, M = ui.mini; if (!v || !M) return null;
    const ps = spParts(v), cap = cap1(SUB[R.id] || (R.id === 'bk' ? 'by product line, one $ base' : 'one native whole'));
    if (ps) return M.band(ps.map(p => Object.assign({}, p, { ink: inkOn(p.c) })), { cap, aria: R.k + ' · ' + R.cap + ', ' + cap, part: 'Part', kind: 'area-band', src: 'native area strip part (title)' });
    const svg = v.querySelector(':scope > svg'); if (!svg) return null;
    const vb = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number), W0 = vb[2];
    if (svg.classList.contains('prs-dtk')) {           /* the escalations: the native marks on the native days track */
      const cs = [...svg.querySelectorAll('circle')].map(c => ({ x: +c.getAttribute('cx'), f: c.getAttribute('fill') })), tx = [...svg.querySelectorAll('text')].map(txt);
      if (!cs.length || tx.length < 2 || !(W0 > 16) || cs.some(c => !isFinite(c.x))) return null;
      const g = ui.sv('svg', { class: 'dch-svg', viewBox: '0 0 600 140', width: 600, height: 140, role: 'img', 'aria-label': R.k + ': ' + R.fig + ' ' + R.cap + ', each at its days open, from ' + tx[0] + ' to ' + tx[tx.length - 1] });
      const fx = x => 8 + Math.max(0, Math.min(1, (x - 8) / (W0 - 16))) * 584, lanes = [];
      g.append(ui.sv('line', { class: 'dch-ax', x1: 0, x2: 600, y1: 102.5, y2: 102.5 }), ui.sv('text', { class: 'dch-tx', x: 0, y: 122 }, [tx[0]]), ui.sv('text', { class: 'dch-tx', x: 600, y: 122, 'text-anchor': 'end' }, [tx[tx.length - 1]]));
      cs.slice().sort((a, b) => a.x - b.x).forEach(c => { const x = fx(c.x); let l = 0; while ((lanes[l] || -99) > x - 15) l++; lanes[l] = x; g.append(ui.sv('circle', { class: 'dch-dot', cx: x.toFixed(1), cy: 92 - l * 15, r: 6.5, fill: c.f })); });
      return { nodes: [ui.el('p', 'dk2-k dch-cap', cap1(SUB.esc)), ui.el('div', 'dch-w', g, { tabindex: '0', 'data-dk2-part': 'Chart', 'data-dk2-name': R.k + ' by days open', style: 'top:0' })], aria: R.k + ' by days open', kind: 'area-dots', trace: [{ shown: cs.length + ' marks', label: R.k, src: 'native track marks' }, { shown: tx[0] + ' … ' + tx[tx.length - 1], label: 'axis', src: 'native track labels' }] };
    }
    if (svg.classList.contains('prs-trk')) {           /* a figure on its native track */
      const dot = svg.querySelector('circle'), marks = [...svg.querySelectorAll('line.prs-trk-m')].map(l => +l.getAttribute('x1')), labs = [...svg.querySelectorAll('text.prs-trk-t')].map(x => ({ x: +x.getAttribute('x'), t: txt(x) }));
      if (!dot || !(W0 > 0) || !labs.length) return null;
      const fx = x => 10 + Math.max(0, Math.min(1, x / W0)) * 580, y = 80;
      const g = ui.sv('svg', { class: 'dch-svg dk2b-trk', viewBox: '0 0 600 140', width: 600, height: 140, role: 'img', 'aria-label': R.k + ': ' + R.fig + (R.unit ? ' ' + R.unit : '') + ' ' + R.cap + ' · ' + labs.map(l => l.t).join(', ') });
      g.append(ui.sv('line', { class: 'dk2b-trk-l', x1: 10, x2: 590, y1: y, y2: y }));
      marks.forEach(x => g.append(ui.sv('line', { class: 'dk2b-trk-m', x1: fx(x), x2: fx(x), y1: y - 10, y2: y + 10 })));
      labs.forEach(l => g.append(ui.sv('text', { class: 'dch-tx', x: fx(l.x), y: y + 30, 'text-anchor': fx(l.x) < 40 ? 'start' : fx(l.x) > 560 ? 'end' : 'middle' }, [l.t])));
      g.append(ui.sv('circle', { cx: fx(+dot.getAttribute('cx')), cy: y, r: 11, fill: dot.getAttribute('fill') || '#121317', class: 'dk2b-trk-d' }));
      return { nodes: [ui.el('p', 'dk2-k dch-cap', cap), ui.el('div', 'dch-w', g, { tabindex: '0', 'data-dk2-part': 'Chart', 'data-dk2-name': R.k + ' on its scale', style: 'top:0' })], aria: R.k + ' on its native scale', kind: 'area-track', trace: labs.map(l => ({ shown: l.t, label: 'track label', src: 'native track' })) };
    }
    if (svg.classList.contains('prs-field')) {         /* the decided bids: won and lost, one native whole by count */
      const gs = [...svg.querySelectorAll(':scope > g[data-g]')].map(g => ({ k: g.dataset.g, n: g.querySelectorAll('rect').length, c: (g.querySelector('rect') || { getAttribute: () => '' }).getAttribute('fill') }));
      const parts = R.chip.split(' · ');
      const G = gs.map(g => { const q = parts.find(x => new RegExp('^\\d[\\d,]*\\s' + g.k + '$').test(x)); return q ? { v: g.n, c: g.c, t: q.split(' ')[0], l: cap1(g.k) } : null; });
      if (!G.length || G.some(g => !g || +g.t.replace(/,/g, '') !== g.v)) return null;
      return M.band(G, { cap: cap1(clean(svg.getAttribute('aria-label') || '').toLowerCase() || 'every decided bid'), aria: svg.getAttribute('aria-label') || R.k, part: 'Part', kind: 'area-bids', src: 'native field + row chip' });
    }
    return null;
  }

  function primaryOf(R, ui) {
    const native = miniOf(R, ui); if (native) return native;
    if (R.id === 'cases' && PRS.M.cs) {
      const C = PRS.M.cs;
      return ui.mini.bars([{ q: 'Opened', tick: 'Opened', v: C.op, ro: prsN(C.op), c: PRS_C.slate, aria: prsN(C.op) + ' cases opened in 90 days' },
        { q: 'Closed', tick: 'Closed', v: C.cl, ro: prsN(C.cl), c: PRS_C.good, aria: prsN(C.cl) + ' cases closed in 90 days' }],
        { cap: 'Cases, last 90 days · separate flows', aria: 'Opened and closed cases on one count scale; not additive parts', kind: 'area-case-flows', src: 'native Present case model' });
    }
    if (R.id === 'pipe' && (prsTabAccess({ role: PRS.role }, R.tab) || {}).form === 'part') {
      const deals = (PRS.M.pipe && PRS.M.pipe.rdeals) || [];
      if (deals.length) return ui.mini.band(deals.filter(x => x.v > 0).map(x => ({ l: x.n, v: x.v, t: prsMB(x.v), c: PRS_C.lblue })),
        { cap: 'Recorded open renewals · largest deals on file', aria: 'The native open renewal deal records, not the whole pipeline', kind: 'area-renewal-records', src: 'native permitted renewal-deal records' });
    }
    const line = R.id === 'esc' ? 'No open escalation marks on file' : 'No primary breakdown on file for this metric';
    return { nodes: [ui.el('p', 'dk2-k dch-cap', 'Native record'), ui.el('p', 'dk2-note', line)], aria: line, kind: 'native-absence', trace: [{ shown: line, src: 'native row has no readable primary evidence' }] };
  }

  /* Identities include the native period/population. Equal values are never deduplicated. */
  const KPI_ID = {
    'install base health': 'ib:health:today', 'median age': 'fleet:median-age:today', 'not reporting': 'ib:not-reporting:today',
    'systems already lapsed': 'lc:support-lapsed:today', 'renewal rate': 'rn:system-renewal-rate:all-support-records',
    'on large deals': 'pr:large-discount:native-kpi-window', 'open today': 'svc:cases-open:today' };
  const kpiIdentity = (tab, key) => KPI_ID[key] || tab + ':kpi:' + key;
  const headlineIdentity = R => ({ rn: 'rn:kpi:up for renewal, 12 mo', pipe: 'pipe:kpi:total open pipeline', pr: 'pr:kpi:discount off list',
    fleet: 'fleet:kpi:systems in service', lc: 'lc:kpi:systems ending support, next 12 mo', cp: 'cp:kpi:capacity in use', esc: 'svc:kpi:open now' }[R.id]) || R.id + ':headline:' + R.cap;
  /* These native context lines restate an exhibit total, a chart part, or the cell's own figure. The KPI stays intact. */
  const CONTEXT_REPEAT = new Set(['in advanced stages', 'quality pipeline', 'install base health', 'raw capacity', 'not reporting', 'systems already lapsed']);
  const kpiLine = c => CONTEXT_REPEAT.has(c.k.toLowerCase()) ? null : c.s;
  function occupied(rows, lead, chartRow, CH) {
    const used = new Set(rows.map(headlineIdentity));
    if (lead.id !== 'rel' && lead.chip) {
      const id = { pr: 'pr:large-discount:native-kpi-window', fleet: 'fleet:median-age:today' }[lead.id];
      if (id) used.add(id);
    }
    [lead, chartRow].filter(R => R && R.id !== 'rel').forEach(R => {
      const parts = spParts(R.viz) || [];
      /* Fleet's lapsed state and Lifecycle's lapsed contracts are different populations. */
      if (R.id === 'lc' && parts.some(p => /^Lapsed$/i.test(p.l))) used.add('lc:support-lapsed:today');
      if (parts.some(p => /^Not reporting$/i.test(p.l))) used.add('ib:not-reporting:today');
    });
    (CH && CH.identities || []).forEach(id => used.add(id));
    return used;
  }

  /* ── tiles: the area tabs' own KPI strips, round-robin from the lead, never a header/chart fact twice ── */
  function tileItems(rows, X, used) {
    if (X.aud === 'customer' || !window.__dk2 || !__dk2.strip) return { items: [], from: [], errs: [] };
    const tabs = []; rows.forEach(r => { if (STRIP[r.tab] && !tabs.includes(r.tab) && (prsTabAccess(X, r.tab) || {}).form === 'full') tabs.push(r.tab); });
    const S = {}, errs = []; tabs.forEach(t => { const s = __dk2.strip(STRIP[t]); if (!s || s.err || !s.cells.length) errs.push(t + ': ' + (s ? s.err || 'no cells' : 'none')); else S[t] = s.cells; });
    const queues = tabs.filter(t => S[t]).map(t => {
      const first = (PICK[t] || []).map(k => S[t].find(c => c.k.toLowerCase() === k)).filter(Boolean);
      return { t, q: [...first, ...S[t].filter(c => !first.includes(c))].filter(c => c && c.v && c.v !== '—') };
    });
    const out = [], seen = new Set(used);
    for (let round = 0; out.length < 6 && queues.some(q => q.q.length); round++) {
      for (const Q of queues) {
        while (Q.q.length) { const c = Q.q.shift(), key = c.k.toLowerCase(), identity = kpiIdentity(Q.t, key); if (seen.has(identity)) continue;
          seen.add(identity); out.push({ c, tab: Q.t, identity }); break; }
        if (out.length >= 6) break;
      }
    }
    return { items: out, from: tabs, errs };
  }

  /* ── the area slide ── */
  function area(ctx) {
    const { s, d, X, ui, tilesFrom, figInto } = ctx;
    const ar = s.querySelector(':scope > .prs-ar'), l = ar && ar.querySelector(':scope > .prs-ar-l'), r = ar && ar.querySelector(':scope > .prs-ar-r');
    const h = l && l.querySelector('.prs-ar-t'), c = l && l.querySelector('.prs-ar-c'), ix = l && l.querySelector('.prs-ar-ix');
    const C = (typeof PRS_CH !== 'undefined' ? PRS_CH : []).find(x => x.open === d.ex.id);
    if (!h || !c || !ix || !C || !r) return null;
    const els = [...r.querySelectorAll(':scope > .prs-ar-row')], rows = els.map(readRow);
    if (!rows.length || rows.some(x => !x)) return null;                       /* nothing open here: the divider draws it */
    const index = [...ix.children].map(li => { const sp = li.querySelector('span'), em = li.querySelector('em'); return { name: own(sp) || txt(sp), st: (/prs-ar-ix-(\w+)/.exec(li.className) || [])[1] || 'on', em: txt(em) }; });
    const lead = rows[0], sups = rows.slice(1, 3);
    /* Reliability's native row stays visible even when it is the third support: a protected formatting exception. */
    rows.slice(3).filter(R => R.id === 'rel').forEach(R => sups.push(R));
    const shownRows = [lead, ...sups];
    /* The primary always has its own native visual; below, a different metric supplies complementary evidence. */
    let CH = null, chartRow = null, cErr = null, LC = null;
    const DCH = !!(ui.mini && ui.leadOf);
    if (DCH) { try { LC = lead.id === 'rel' ? miniOf(lead, ui) : primaryOf(lead, ui); } catch (e) { cErr = String(e && e.message || e).slice(0, 160); LC = null; } }
    for (const R of rows.slice(1)) { try { CH = chartOf(R, ui); } catch (e) { cErr = String(e && e.message || e).slice(0, 160); CH = null; } if (CH) { chartRow = R; break; } }
    if (CH && chartRow.id !== 'rel') {
      /* The header already names the metric and its period; the breakdown caption names only the native cut. */
      const cut = chartRow.id === 'bk' ? 'By product line, one $ scale' : cap1(SUB[chartRow.id] || 'one native whole');
      CH.nodes[0] = ui.at(ui.cap(cut), 0, 0);
    }
    const TI = tileItems(rows, X, occupied(shownRows, lead, chartRow, CH));
    const drill = (typeof prsExOf === 'function' && prsExOf(lead.tab) || {}).drill || null;

    /* title and claim (native nodes, the master's classes) */
    as(h, 'dk2-title', ['prs-r', 'prs-ar-t']); h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '1');
    const relRow = rows.find(R => R.id === 'rel'), relClause = relRow ? clean(relRow.fig + ' ' + relRow.cap) : null;
    // Keep Reliability's exact native clause; omit only other metrics' repeated clauses. If it cannot be isolated, retain the native claim.
    const canIsolateRel = !!relClause && txt(c).includes(relClause), protectedClaim = !!relRow && !canIsolateRel;
    const summary = protectedClaim ? c : ui.el('p', null, canIsolateRel ? relClause + '.' : txt(l.querySelector('.prs-ar-eb')) || rows.map(R => R.k).join(' · '));
    as(summary, 'dk2-subt', ['prs-r', 'prs-ar-c']);
    const room = 1568, w0 = ui.fw(txt(summary), 26, 400);
    if (w0 > room) summary.style.setProperty('font-size', Math.max(19, Math.floor(26 * room / w0 * 10) / 10) + 'px', 'important');
    const sub = ui.el('div', 'dk2-sub', [summary]);
    /* The native row identity is retained; only a won/lost chip already named by the bid chart leaves the visible header. */
    const repeatedChip = lead.id === 'wl' && LC && LC.kind === 'area-bids' ? lead.el.querySelector('.prs-ar-ch') : null;
    if (repeatedChip) repeatedChip.remove();

    /* the exhibit: the native rows themselves */
    const fwv = (t, px) => ui.fw(t, px, 500) * .97;
    const bigW = Math.round(Math.max(380, Math.min(560, Math.max(fwv(lead.fig, 136) + (lead.unit ? ui.fw(lead.unit, 57) : 0), ui.fw(lead.k, 18, 500) + 18 + ui.fw(lead.cap, 18, 400), lead.chip ? ui.fw(lead.chip, 16, 400) : 0) + 28)));
    const supW = sups.map(x => Math.ceil(Math.max(ui.fw(x.k, 18, 500), fwv(x.fig, 56) + (x.unit ? 8 + ui.fw(x.unit, 24) : 0), ui.fw(x.cap, 16, 400))) + 2);
    let gap = 64, tight = false; const total = g => bigW + 16 + supW.reduce((t, w) => t + w, 0) + g * sups.length;
    if (total(gap) > room) gap = Math.max(36, Math.floor((room - bigW - 16 - supW.reduce((t, w) => t + w, 0)) / Math.max(1, sups.length)));
    if (total(gap) > room) { tight = true; gap = 36; }
    rows.forEach((R, i) => {
      const lead0 = i === 0;
      as(R.el, 'dk2b-row ' + (lead0 ? 'dk2-big dk2b-lead' : 'dk2-sup'), ['prs-r']);
      R.el.dataset.dk2Part = 'Figure'; R.el.dataset.dk2Name = R.k; R.el.dataset.dk2Value = clean(R.fig + (R.unit ? ' ' + R.unit : ''));
      R.figEl.dataset.dk2Num = R.k; R.figEl.dataset.dk2Ctx = R.cap; figInto(R.figEl);
      if (lead0) { R.el.style.setProperty('--dk2b-kw', Math.ceil(ui.fw(R.k, 18, 500)) + 'px'); if (!DCH) { R.el.style.flex = `0 0 ${bigW}px`; R.el.style.width = bigW + 'px'; } }
      R.el.setAttribute('aria-label', [R.k, R.fig + (R.unit ? ' ' + R.unit : ''), R.cap, lead0 && !repeatedChip ? R.chip : ''].filter(Boolean).join(' · '));
    });
    const ex = DCH ? ui.leadOf(lead.el, LC, sups.map(x => x.el), C.n + ': the figure each tab leads with, and its primary chart')
      : ui.el('section', 'dk2-ex dk2b-ex' + (tight ? ' dk2b-tight' : ''), rows.map(x => x.el), { 'aria-label': C.n + ': the figure each tab leads with', style: `gap:${gap}px` });
    if (DCH) ex.classList.add('dk2b-ex');

    /* the index: every tab of the area and where it is (native strings) */
    const ixN = ui.el('ul', 'dk2-period dk2b-ix', index.map(it => ui.el('li', 'dk2b-ixi' + (it.st === 'on' ? '' : ' dk2b-ixi-off'),
      [ui.el('span', 'dk2b-ixic', ui.icon(it.st === 'lk' ? 'lock' : (FO_ICON[it.name] || 'avg'), 'dk2b-ixi-svg'), { 'aria-hidden': 'true' }), ui.el('b', null, it.name), it.st === 'on' ? null : ui.el('em', null, it.em)],
      { tabindex: '0', 'data-dk2-part': 'Tab', 'data-dk2-name': it.name, 'aria-label': it.name + ' · ' + it.em })), { 'aria-label': C.n + ': its tabs in this presentation' });

    /* the tiles */
    const n = TI.items.length, tileW = n ? (1568 - 24 * (n - 1)) / n : 0;
    const tiles = n ? tilesFrom(TI.items.map(({ c: cl, tab }) => ({ k: cap1(cl.k), v: cl.v, s: __dk2.fitLine(kpiLine(cl), tileW - 36), icon: TICON[cl.k.toLowerCase()] || 'avg', tab })), C.n + ': figures from its tabs') : null;
    if (tiles) [...tiles.children].forEach((tl, i) => { const it = TI.items[i]; tl.dataset.dk2bTab = it.tab; tl.setAttribute('aria-label', TABN(it.tab) + ' · ' + tl.getAttribute('aria-label')); tl.title = TABN(it.tab) + ' · ' + tl.title; });

    const chart = CH ? ui.el('div', 'dk2-chart dk2b-chart dk2b-ch-' + CH.kind, CH.nodes, { role: 'group', 'aria-label': CH.aria }) : null;
    const record = { area: AREA_OF[d.ex.id], lead: lead.tab, leadRow: lead.id, drill,
      rows: rows.map((x, i) => ({ id: x.id, tab: x.tab, k: x.k, fig: x.fig, unit: x.unit, cap: x.cap, chip: i === 0 && !repeatedChip ? x.chip : '', role: i === 0 ? 'big' : sups.includes(x) ? 'sup' : 'native-preserved' })),
      exceptions: sups.length > 2 ? ['Protected Reliability row retained as a third support'] : [],
      index: index.map(it => ({ name: it.name, st: it.st, em: it.em })),
      tiles: TI.items.map(({ c: cl, tab }) => ({ tab, k: cl.k, v: cl.v, line: cl.s, shown: __dk2.fitLine(kpiLine(cl), tileW - 36) })), tile_tabs: TI.from, strip_errors: TI.errs,
      chart: CH ? { native: true, kind: CH.kind, metric: chartRow.id, trace: CH.trace } : { native: false, err: cErr || (LC ? 'one chart in this area: it leads, no further breakdown' : 'no row with readable native evidence') },
      lead: LC ? { kind: LC.kind, metric: lead.id, trace: LC.trace } : null, dch: DCH ? 1 : 0, bandH: DCH ? ui.dch.band : 520,
      exhibit: { bigW, gap, tight } };
    return { title: h, sub, ex, period: ixN, tiles, chart, keep: [protectedClaim ? null : c, repeatedChip, ...rows.filter(R => !shownRows.includes(R)).map(R => R.el)].filter(Boolean), band: DCH ? ui.dch.band : 520, mesh: 'std', family: 'area', record, dch: DCH };
  }

  /* the chapter adapters: brief = the area slide; full (or nothing open) = Phase 1's divider, unchanged */
  const divider = A['ch-fin'];
  const brief = { family: 'story', forms: ['full'], brief: true, compose: ctx => {
    if (PRS.depth === 'brief') { const P = area(ctx); if (P) return P; }
    return divider && divider.compose ? divider.compose(ctx) : null;
  } };
  if (divider && divider.family === 'divider') ['ch-fin', 'ch-deals', 'ch-ib', 'ch-svc'].forEach(id => { A[id] = brief; });

  /* ── View drill-down on an area slide: the lead tab's native ex.drill (never on an aggregate) ── */
  function addDrill(s, X) {
    const R = s.__dk2, ft = s.querySelector('.dk2-ft'), slot = ft && ft.querySelector(':scope > .dk2-noact');
    if (!slot || !R || !R.drill || X.print || X.thumb || !PRS.M || PRS.M.port || !PRS.scope || PRS.scope.kind !== 'acct') return;
    const ex = prsExOf(R.lead); if (!ex || !ex.drill) return;
    const ui = __dk2.ui, name = TABN(R.lead), tip = 'dk2-tip-' + R.id;
    const btn = ui.el('button', 'dk2-drill', [ui.el('span', null, 'View drill-down'), ui.el('i', 'dk2-drill-ar', ui.icon('arrow', 'dk2-icn'), { 'aria-hidden': 'true' })],
      { type: 'button', 'aria-label': `View drill-down: open ${name} for ${PRS.M.name}`, 'aria-describedby': tip, 'data-dk2b-drill': R.lead });
    btn.addEventListener('pointerdown', e => e.stopPropagation());
    btn.addEventListener('click', e => { e.stopPropagation(); if (!PRS.M || PRS.M.port || !PRS.scope || PRS.scope.kind !== 'acct') return; __dk2.finish(); prsDrill({ ex }); });
    slot.replaceWith(ui.el('div', 'dk2-act', [btn, ui.el('span', 'dk2-tip', ['Opens ', ui.el('b', null, name), ' for ' + PRS.M.name], { id: tip, role: 'tooltip' })]));
  }

  /* ── idle: the area tabs' strips, nearest area first (each is one off-screen tab render) ── */
  const asked = new WeakMap(); let queued = false;
  const ric = window.requestIdleCallback ? f => window.requestIdleCallback(f, { timeout: 900 }) : f => setTimeout(f, 60);
  function needed() {
    if (!PRS.M || PRS.M.port || PRS.depth !== 'brief' || !PRS.seq || !PRS.seq.length) return [];
    const sq = PRS.seq, i0 = Math.max(0, PRS.idx), order = sq.map((x, i) => i).sort((a, b) => Math.abs(a - i0) - Math.abs(b - i0) || a - b), out = [];
    order.forEach(i => { const C = PRS_CH.find(c => c.open === sq[i].ex.id); if (!C) return;
      C.ids.forEach(tab => { const sid = STRIP[tab]; if (sid && !out.includes(sid) && (prsTabAccess({ role: PRS.role }, tab) || {}).form === 'full') out.push(sid); }); });
    return out;
  }
  function schedule() {
    if (queued) return; queued = true;
    ric(() => {
      queued = false; if (!PRS.open || !PRS.M) return;
      if (__dk2.moving()) { setTimeout(schedule, 200); return; }
      let per = asked.get(PRS.M); if (!per) asked.set(PRS.M, per = new Set());
      const todo = needed().filter(id => !per.has(id)); if (!todo.length) return;
      per.add(todo[0]); try { __dk2.strip(todo[0]); } catch (e) { /* the slide reads it when built */ }
      if (todo.length > 1) schedule();
    });
  }

  /* ── AX3 · the area slide on the uniform format (2026-12-13, mockup mode) ─────────────────────────────────────────────────────
     One slide per area, for one account, several accounts or a territory. The slide is composed from the area's own metric
     slides, built here at full depth and harvested, so every figure and chart is exactly the metric slide's:
       header   the area's lead metric as it stands on its own slide (big number, its quarters, two supports)
       tiles    the lead's first KPIs, then the first KPI of each other metric
       breakup  each other metric as a panel: its name, its figure, its own quarters (redrawn narrower when three share the row)
     A metric the profile does not hold in full, or that is not on file, or not chosen, is left out; with none left the native
     area slide is drawn. One metric in the area (Service): its own slide is the area slide. */
  const AX3_LEAD = { fin: 'bk', deals: 'pipe', ib: 'fleet', svc: 'svc' };
  let ax3Busy = false;
  const axE = (tag, cls, kids, attrs) => { const n = document.createElement(tag); if (cls) n.className = cls; (kids == null ? [] : [].concat(kids)).forEach(k => { if (k != null) n.append(k); }); if (attrs) Object.keys(attrs).forEach(k => { if (attrs[k] != null) n.setAttribute(k, attrs[k]); }); return n; };
  const axTxt = n => n ? n.textContent.replace(/\s+/g, ' ').trim() : '';
  const axName = id => (typeof PRS_TABN !== 'undefined' && PRS_TABN[id]) || id;
  const axList = xs => xs.length <= 1 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1];
  function ax3Parts(s) {
    const rec = s.querySelector('.dch-lead .crx-rec, .dch-lead .dk2-big'), ch = s.querySelector('.dch-lead .dch-chart'), q = (r, sel) => r ? r.querySelector(sel) : null;
    const tiles = [...s.querySelectorAll('.tlx-row .tlx-tile, .dk2-tiles .dk2-tile')].map(t => ({ t: axTxt(q(t, '.tlx-t, .dk2-tile-t')), v: q(t, '.tlx-v, .dk2-tile-v'), d: axTxt([...t.querySelectorAll('p')].filter(n => !n.matches('.tlx-t,.dk2-tile-t,.tlx-v,.dk2-tile-v')).pop()) })).filter(t => t.t && t.v);
    return { k: axTxt(q(rec, '.crx-k, .dk2-k')), big: q(rec, '.crx-big, .dk2-bigv'), d: axTxt(q(rec, '.crx-d, .dk2-d')), cap: (() => { const c = q(ch, '.dch-cap'); if (!c) return ''; const k = c.cloneNode(true); k.querySelectorAll('.ex3-key-in').forEach(n => n.remove()); return axTxt(k); })(), key: q(ch, '.dch-cap .ex3-key-in'), svg: q(ch, 'svg'), tiles };
  }
  function ax3(self, node, d, X) {
    const C = typeof PRS_CH !== 'undefined' ? PRS_CH.find(c => c.open === d.ex.id) : null, G = window.__dk2Adapters && window.__dk2Adapters.__x3 && window.__dk2Adapters.__x3.X3G;
    if (!C || !G || !PRS.M) return null;
    const chosen = id => !(PRS.pick && PRS.pick.size) || PRS.pick.has(id);
    const deck = prsDeck(PRS.M, PRS.role, X.aud || PRS.aud, new Set(C.ids)), ok = C.ids.filter(chosen).map(id => deck.find(q => q.ex.id === id)).filter(q => q && q.st === 'in' && q.form === 'full');
    if (!ok.length) return null;
    const lead = ok.find(q => q.ex.id === AX3_LEAD[C.k]) || ok[0], rest = ok.filter(q => q !== lead).slice(0, 3);
    const depth0 = PRS.depth, cw0 = G.cw; let s = null, parts = [];
    ax3Busy = true;
    try {
      PRS.depth = 'full';
      s = node.call(self, lead, X);
      if (rest.length >= 3) G.cw = 600;   /* three panels share the row: their quarters are drawn narrower, at the same type size */
      parts = rest.map(q => { try { const n = node.call(self, q, Object.assign({}, X)); return n ? Object.assign(ax3Parts(n), { id: q.ex.id }) : null; } catch (e) { return null; } }).filter(p => p && (p.svg || p.big));
    } finally { PRS.depth = depth0; G.cw = cw0; ax3Busy = false; }
    if (!s || !s.querySelector('.dch-lead')) return null;
    s.setAttribute('data-ex', d.ex.id); s.classList.add('ax3-slide', 'prs-k-chapter'); s.dataset.ax3 = C.k; s.dataset.ax3Lead = lead.ex.id;
    if (!X.thumb) s.setAttribute('aria-label', d.ex.name);
    if (!parts.length) return s;   /* one metric in the area: its own slide */
    const title = s.querySelector('.unfx-title'), claim = s.querySelector('.dk2-sub .dk2-subt') || s.querySelector('.prs-claim .prs-r') || s.querySelector('.prs-claim');
    if (title) title.textContent = C.n;
    if (claim) claim.textContent = axName(lead.ex.id) + ' first, then ' + axList(parts.map(p => axName(p.id).toLowerCase() === 'clv' ? 'CLV' : axName(p.id).charAt(0).toLowerCase() + axName(p.id).slice(1))) + ', each on its own quarters.';
    /* tiles: the lead keeps its first ones; each other metric gives its first KPI not already on the row */
    const row = [...s.querySelectorAll('.tlx-row .tlx-tile, .dk2-tiles .dk2-tile')], used = new Set(row.slice(0, Math.max(1, row.length - parts.length)).map(t => axTxt(t.querySelector('.tlx-t, .dk2-tile-t'))));
    parts.forEach((p, i) => {
      const t = row[row.length - parts.length + i], pick = p.tiles.find(x => !used.has(x.t)); if (!t || !pick || row.length - parts.length + i < 1) return; used.add(pick.t);
      const a = t.querySelector('.tlx-t, .dk2-tile-t'), v = t.querySelector('.tlx-v, .dk2-tile-v'), sub = [...t.querySelectorAll('p')].filter(n => !n.matches('.tlx-t,.dk2-tile-t,.tlx-v,.dk2-tile-v')).pop();
      if (!a || !v) return;
      [...t.attributes].forEach(at => { if (/^data-(ex3|dk2)-|^aria-label$|^title$/.test(at.name)) t.removeAttribute(at.name); });
      a.textContent = pick.t; v.innerHTML = pick.v.innerHTML; if (sub) sub.textContent = pick.d || axName(p.id);
      t.dataset.dk2Name = pick.t; t.dataset.dk2Value = axTxt(pick.v); t.dataset.ex3Note = axName(p.id) + (pick.d ? ' · ' + pick.d : ''); t.dataset.ax3From = p.id;
    });
    const per = s.querySelector('.clm-period, .dk2-period'); if (per) (per.querySelector(':scope > span:not(.pfx-key)') || per).textContent = C.n + ' KPIs · ' + axList([lead].concat(rest).map(q => axName(q.ex.id)));   /* the colour key on the same line stays */
    /* breakup: one panel a metric */
    const host = [...s.querySelectorAll('.bpx-ev, .dk2-chart, .dk2-relbody')].find(n => !n.closest('.dch-lead') && !n.classList.contains('dch-chart')); if (!host) return s;
    const ev = axE('div', 'ax3-ev ax3-n' + parts.length);
    parts.forEach((p, i) => {
      const fig = axE('p', 'ax3-big', null, { tabindex: '0', 'data-dk2-part': 'Figure', 'data-dk2-name': p.k || axName(p.id), 'data-dk2-value': axTxt(p.big), 'data-ex3-note': p.d || null }); if (p.big) fig.innerHTML = p.big.innerHTML;
      if (p.svg) { p.svg.removeAttribute('width'); p.svg.removeAttribute('height'); p.svg.classList.add('ax3-svg'); }
      ev.append(axE('section', 'ax3-p', [
        axE('header', 'ax3-h', [axE('div', 'ax3-hl', [axE('p', 'ax3-t', axName(p.id)), axE('p', 'ax3-s', p.cap || p.k), p.key ? axE('p', 'ax3-key', p.key) : null]), p.big ? axE('div', 'ax3-hr', [fig, p.d ? axE('p', 'ax3-d', p.d) : null]) : null]),
        axE('div', 'ax3-c', p.svg || axE('p', 'ax3-none', 'No quarters on record'))], { 'data-ax3': p.id, style: '--i:' + i, 'aria-label': axName(p.id) }));
    });
    host.replaceChildren(ev); host.classList.add('ax3-host');
    return s;
  }

  function install() {
    if (window.__dk2bInstalled) return; window.__dk2bInstalled = true;
    const prevNode = prsSlideNode, prevStart = prsStart, prevShow = prsShow;
    prsSlideNode = function (d, X) {
      const s = prevNode.apply(this, arguments);
      try { if (s && s.__dk2 && s.__dk2.kind === 'area' && X) addDrill(s, X); } catch (e) { try { c360Err(e, 'present:dk2b'); } catch (e2) { /* none */ } }
      return s;
    };
    /* AX3: at brief depth an area slide is the uniform one; anything it cannot compose falls through to the slide above */
    const node1 = prsSlideNode;
    prsSlideNode = function (d, X) {
      if (d && d.ex && d.ex.kind === 'chapter' && PRS.depth === 'brief' && X && !ax3Busy) {
        let s = null; try { s = ax3(this, node1, d, X); } catch (e) { s = null; ax3Busy = false; try { c360Err(e, 'present:ax3'); } catch (e2) { /* none */ } }
        if (s) return s;
      }
      return node1.apply(this, arguments);
    };
    prsStart = function () { const r = prevStart.apply(this, arguments); setTimeout(schedule, 120); return r; };
    prsShow = function () { const r = prevShow.apply(this, arguments); schedule(); return r; };
    window.__dk2b = { version: 2, ax3: true, needed, schedule, area: id => AREA_OF[id] || null, picks: PICK };
    schedule();
  }
  const until = Date.now() + 120000;
  (function boot() { if (window.__dk2Installed && window.__dk2 && window.__dk2.strip) install(); else if (Date.now() < until) setTimeout(boot, 100); })();
})();
