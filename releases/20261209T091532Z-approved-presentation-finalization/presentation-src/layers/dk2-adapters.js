/* Sentinel · Present · deck master v2, metric adapters (dk2): what each metric slide puts into the master's zones.
   Native facts only (ADR 0013). The exhibit and tiles are present-motion's (the slide's native primary and facts; the
   full tab's own KPI strip). The chart is NEW here: each slide's native evidence redrawn in bk's chart language from the
   slide's own native nodes (their text, as shown) and the model values behind them (widths only); the native evidence node
   stays in the slide, hidden. A chart builder that cannot read its native evidence returns null and the master falls back
   to the native evidence scaled into the zone (thin accounts). Never two different % bases in one 100% chart.
   Adapter API (for later phases): A[id] = { family: 'metric' | 'adopt' | 'frame' | 'story' | 'cover' | 'divider',
     forms: ['full'] (default), tab: [section, view], tabName, sup: [native fact labels], series(s, M), label(basis, F),
     foot(fig, M, facts), tiles: { pick: [tab KPI labels], icons: {label: icon} }, period(span),
     chart(ctx) -> { nodes, aria, kind, trace } | null    ctx = { s, d, X, M, ev, evin, facts, ui, W: 1568, H: 306 } }.
   To move into source-round5 as r5_pm_d2a.js. */
(() => {
  'use strict';
  const A = window.__dk2Adapters = window.__dk2Adapters || {};
  const clean = t => String(t == null ? '' : t).replace(/\s+/g, ' ').trim();
  const own = n => clean([...(n ? n.childNodes : [])].filter(c => c.nodeType === 3).map(c => c.textContent).join(''));
  const txt = n => clean(n && n.textContent);
  const span = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const money = t => { const m = /^([+−-]?)\$([\d.,]+)([KMB]?)$/.exec(clean(t)); if (!m) return NaN; return (m[1] ? -1 : 1) * parseFloat(m[2].replace(/,/g, '')) * ({ K: 1e3, M: 1e6, B: 1e9 }[m[3]] || 1); };

  /* ── Bookings: the approved slide, adopted whole (its body is the approved crown header, tiles and product chart) ── */
  A.bk = { family: 'adopt' };

  /* ── Renewals: the next 12 months by value and the last 12 by count, each its own band on its own base ── */
  A.rn = { family: 'metric', tab: ['revenue', 'Renewals'], tabName: 'Financials › Renewals',
    sup: ['Due within 90 days', 'Largest coming up'],
    series: (s, M) => {
      const qs = [...s.querySelectorAll('.prs-qs .prs-q')], m = (M.rn && M.rn.qs) || [];
      if (qs.length < 2 || qs.length !== m.length) return null;
      const bars = qs.map((q, i) => {
        const l = txt(q.querySelector('span')), v = txt(q.querySelector('b')), n = txt(q.querySelector('i'));
        return l === m[i].l ? { q: l, v: m[i].v, ro: v, fy: (/FY\d\d/.exec(l) || [''])[0], aria: `${l}: ${v}, ${n}` } : null;
      });
      if (bars.some(b => !b)) return null;
      return { label: 'Due by quarter · ' + bars[0].q + ' to ' + bars[bars.length - 1].q, bars, mark: null, slot: 70, bw: 34, aria: 'Renewals due by quarter: ' + bars.map(b => b.aria).join('; ') };
    },
    tiles: { pick: ['install base under support', 'renewal rate', 'on-time renewal rate', 'already lapsed'],
      icons: { 'install base under support': 'shield', 'renewal rate': 'cycle', 'on-time renewal rate': 'clock', 'already lapsed': 'lapse' } },
    chart: ({ evin, ui }) => {
      const rows = [...evin.querySelectorAll('.prs-row')]; if (rows.length !== 2) return null;
      const R = rows.map(r => { const k = r.querySelector('.prs-row-k'), b = r.querySelector('.prs-band'); return { k: own(k), em: txt(k && k.querySelector(':scope > em')), parts: b ? ui.readBand(b) : [] }; });
      if (R.some(r => !r.k || !r.parts.length)) return null;
      const nodes = [ui.at(ui.cap('Renewals by status'), 0, 0)];
      /* two bands, each its own whole: the first by value, the second by count; no shared axis, no percentages */
      nodes.push(ui.at(ui.rk(R[0].k, R[0].em), 0, 36), ...ui.band(R[0].parts, { w: 1568, h: 84, top: 64, thinTop: 36, line: p => p.l + (p.s ? ' · ' + p.s : ''), aria: R[0].k + ' by value', part: 'Status' }));
      nodes.push(ui.at(ui.rk(R[1].k, R[1].em), 0, 176), ...ui.band(R[1].parts, { w: 1568, h: 66, top: 204, thinTop: 176, line: p => p.l, aria: R[1].k + ' by count', part: 'Outcome' }));
      return { nodes, kind: 'status-bands', aria: 'Renewals by status: ' + R.map(r => r.k + ' ' + r.em).join(', '),
        trace: R.flatMap(r => r.parts.map(p => ({ shown: p.t, label: p.l, line: p.s, src: 'native band part (title)' }))) };
    } };

  /* ── Open pipeline: one pipeline cut three ways on one $ base, and the largest open deals ── */
  A.pipe = { family: 'metric', tab: ['deals', 'Pipeline'], tabName: 'Deals › Pipeline',
    sup: ['Start of FY27'],
    tiles: { pick: ['in advanced stages', 'quality pipeline', 'pipeline to booking conversion', 'renewal share'],
      icons: { 'in advanced stages': 'steps', 'quality pipeline': 'shieldok', 'pipeline to booking conversion': 'funnel', 'renewal share': 'cycle' } },
    chart: ({ evin, ui }) => {
      const cuts = [...evin.querySelectorAll('.unfx-cut')], led = evin.querySelector('.prs-led');
      if ((!cuts.length && !led) || cuts.length > 3) return null;   /* a thin pipeline: fewer cuts, or the one open deal alone */
      const C = cuts.map(c => ({ k: txt(c.querySelector('.prs-row-k')), parts: ui.readBand(c.querySelector('.prs-band')) }));
      if (C.some(c => !c.parts.length)) return null;
      const LX = C.length ? 1064 : 0, LW = C.length ? 504 : 1000;
      const nodes = C.length ? [ui.at(ui.cap(C.length === 3 ? 'Cut three ways' : 'Cut by kind', 'one $ base'), 0, 0)] : [];
      /* the three cuts are the same open pipeline, so the three bands share one scale (each the full width) */
      C.forEach((c, i) => {
        const y = 36 + i * 90;
        nodes.push(ui.at(ui.rk(c.k), 0, y), ...ui.band(c.parts, { w: 1000, h: 58, top: y + 24, thinTop: y, line: p => p.l + (p.s ? ' · ' + p.s : ''), aria: c.k, part: 'Cut' }));
      });
      const rows = [...(led ? led.querySelectorAll('.prs-led-r') : [])].map(r => {
        const b = r.querySelector(':scope > b'), spans = [...r.querySelectorAll(':scope > span:not(.prs-pips)')], pips = r.querySelectorAll('.prs-pips i'), on = r.querySelectorAll('.prs-pips i.on');
        return { name: own(b), kind: txt(b && b.querySelector('i')), stage: txt(spans[0]), v: txt(r.querySelector(':scope > em')), date: txt(spans[1]), warn: !!r.querySelector('.prs-flag'), pips: pips.length, on: on.length };
      });
      if (!rows.length && !C.length) return null;
      const ul = ui.at(ui.el('ul', 'dk2-reg dk2-led', null, { 'aria-label': txt(led && led.querySelector('.prs-cap')) }), LX, 36, LW);
      rows.forEach(r => {
        const pip = ui.el('span', 'dk2-pips', Array.from({ length: r.pips }, (_, i) => ui.el('i', i < r.on ? 'on' : null)), { 'aria-hidden': 'true' });
        ul.append(ui.el('li', 'dk2-rr dk2-rr-n', [ui.el('span', null, [r.name, ui.el('small', null, [pip, [r.kind, r.stage, r.date].filter(Boolean).join(' · '), r.warn ? ui.el('i', 'dk2-wf', null, { title: 'A warning flag is raised', 'aria-label': 'A warning flag is raised' }) : null])]),
          ui.el('b', null, ui.el('span', null, r.v, { 'data-dk2-num': r.name, 'data-dk2-ctx': [r.kind, r.stage, r.date].join(' · ') }))],
          { tabindex: '0', 'data-dk2-part': 'Deal', 'data-dk2-name': r.name, 'data-dk2-value': r.v, 'aria-label': [r.name, r.kind, r.stage, r.v, r.date, r.warn ? 'a warning flag is raised' : ''].filter(Boolean).join(' · ') }));
      });
      if (rows.length) nodes.push(ui.at(ui.cap(txt(led.querySelector('.prs-cap')) || 'Largest open deals'), LX, 0), ul);
      return { nodes, kind: 'cuts-ledger', aria: 'One pipeline cut three ways, and the largest open deals',
        trace: C.flatMap(c => c.parts.map(p => ({ shown: p.t, label: p.l, line: p.s, src: 'native cut band part (title)' }))).concat(rows.map(r => ({ shown: r.v, label: r.name, line: r.date, src: 'native ledger row' }))) };
    } };

  /* ── Pricing (thin: two native facts): the discount off list on three sets of bookings, one 0-70% scale (the native
     track's own), every booking the reference ── */
  A.pr = { family: 'metric', tab: ['deals', 'Pricing'], tabName: 'Deals › Pricing',
    sup: ['Net $ per TiB'],
    tiles: { pick: ['on small deals', 'on large deals', 'average deal size'], icons: { 'on small deals': 'tag', 'on large deals': 'tag', 'average deal size': 'avg' } },
    period: s => span(s),
    chart: ({ evin, ui, M }) => {
      const rows = [...evin.querySelectorAll('.prs-trow')]; if (!rows.length) return null;
      const svg0 = rows[0].querySelector('svg.prs-trk'), ticks = svg0 ? [...svg0.querySelectorAll('text')].map(t => txt(t)) : [];
      const max = parseFloat((ticks[ticks.length - 1] || '').replace('%', '')); if (!(max > 0)) return null;
      const cells = (M.pr && M.pr.cells) || [];
      const R = rows.map(r => { const v = txt(r.querySelector(':scope > b')), c = cells.find(x => x.fig === v && x.share != null); return { l: txt(r.querySelector('.prs-row-k')), v, n: c ? c.share : parseFloat(v), ref: /every booking/i.test(txt(r.querySelector('.prs-row-k'))) }; });
      if (R.some(r => !(r.n >= 0))) return null;
      const cap = txt(evin.querySelector(':scope > p.prs-row-k')) || 'Discount off list, by deal size', x0 = 360, W = 1568 - x0 - 110;
      const nodes = [ui.at(ui.cap(cap), 0, 0)];
      R.forEach((r, i) => {
        const y = 44 + i * 76, w = W * r.n / max;
        nodes.push(ui.at(ui.el('p', 'dk2-trk-l', r.l), 0, y + 2));
        const t = ui.at(ui.el('div', 'dk2-trk-t', ui.el('i', null, null, { style: `width:${w.toFixed(2)}px;background:${r.ref ? '#006BA2' : 'rgba(0,107,162,.42)'}` }), { role: 'img', 'aria-label': r.l + ': ' + r.v, tabindex: '0', 'data-dk2-part': 'Track', 'data-dk2-name': r.l, 'data-dk2-value': r.v }), x0, y - 2, W, 28);
        t.style.right = 'auto';
        nodes.push(t, ui.at(ui.el('p', 'dk2-trk-v', r.v, { 'data-dk2-num': r.l, 'data-dk2-ctx': cap }), x0 + w + 14, y - 2));
      });
      nodes.push(ui.axis(ticks.map((t, i) => ({ t, x: W * i / (ticks.length - 1) })), { x: x0, top: 44 + R.length * 76 - 8, w: W }));
      return { nodes, kind: 'discount-tracks', aria: cap + ', one scale from 0 to ' + ticks[ticks.length - 1], trace: R.map(r => ({ shown: r.v, label: r.l, src: 'native track row' })).concat(ticks.map(t => ({ shown: t, label: 'axis', src: 'native track axis' }))) };
    } };

  /* ── Win/loss: every decided bid as a register, newest first (the native order), with its value on one $ scale ── */
  A.wl = { family: 'metric', tab: ['deals', 'Win/loss'], tabName: 'Deals › Win/loss',
    sup: ['Won', 'Lost'],
    tiles: { pick: ['win rate, growth bids', 'median days to close', 'renewal win rate'], icons: { 'win rate, growth bids': 'won', 'median days to close': 'clock', 'renewal win rate': 'cycle' } },
    period: s => span(s),
    chart: ({ evin, ui, M }) => {
      const rows = [...evin.querySelectorAll('.prs-wl-r')]; if (!rows.length || rows.length > 10) return null;
      const bids = ((M.wl && M.wl.bids) || []).slice().reverse();
      const R = rows.map((r, i) => { const name = txt(r.querySelector('.prs-wl-n b')), v = txt(r.querySelector('.prs-wl-v')), m = bids[i] && String(bids[i].n).endsWith(name) ? bids[i].v : money(v);
        return { st: r.classList.contains('won') ? 'won' : 'lost', name, sub: txt(r.querySelector('.prs-wl-n em')), out: txt(r.querySelector('.prs-wl-w')), date: txt(r.querySelector('.prs-wl-d')), v, n: m }; });
      if (R.some(r => !(r.n > 0))) return null;
      const max = Math.max(...R.map(r => r.n)), half = Math.ceil(R.length / 2);
      const nodes = [ui.at(ui.cap('Every decided bid', 'newest first'), 0, 0),
        ui.at(ui.el('ul', 'dk2-key', [ui.el('li', null, [ui.el('i', null, null, { style: 'background:#379A8B;border-radius:50%' }), 'Won']), ui.el('li', null, [ui.el('i', null, null, { style: 'box-shadow:inset 0 0 0 2px #DB444B;border-radius:50%' }), 'Lost']), ui.el('li', null, 'Line: the bid’s value, one $ scale')], { 'aria-hidden': 'true' }), 0, 0)];
      nodes[1].style.left = 'auto'; nodes[1].style.right = '0px';
      const grid = ui.el('div', 'dk2-bids', R.map((r, i) => ui.el('div', 'dk2-bid ' + r.st, [ui.el('i', null, null, { 'aria-hidden': 'true' }), ui.el('span', null, [r.name, ui.el('small', null, r.sub)]), ui.el('em', null, [r.out, ui.el('small', null, r.date)]),
        ui.el('b', null, r.v, { 'data-dk2-num': r.name, 'data-dk2-ctx': [r.out, r.date].join(' · ') }), ui.el('span', 'dk2-bid-bar', ui.el('i', null, null, { style: `width:${(100 * r.n / max).toFixed(2)}%` }), { 'aria-hidden': 'true' })],
        { tabindex: '0', role: 'group', style: `grid-row:${(i % half) + 1};grid-column:${i < half ? 1 : 2}`, 'data-dk2-part': 'Bid', 'data-dk2-name': r.name + ', ' + r.date, 'data-dk2-value': r.v, 'aria-label': [r.name, r.sub, r.out, r.date, r.v].join(' · ') })));
      nodes.push(grid);
      return { nodes, kind: 'bid-register', aria: 'Every decided bid, newest first', trace: R.map(r => ({ shown: r.v, label: r.name, line: r.out + ' · ' + r.date, src: 'native bid row' })) };
    } };

  /* ── Installed base: the array field, 1,780 marks in three status groups ── */
  const groupsFromKey = (evin, sel) => {
    const keys = [...evin.querySelectorAll(sel + ' li')].map(l => ({ l: txt(l.querySelector('span')), b: txt(l.querySelector('b')), c: (l.querySelector('i') || {}).style ? l.querySelector('i').style.background : '' })).filter(k => k.l && k.b);
    return keys;
  };
  A.fleet = { family: 'metric', tab: ['install-base', 'Fleet'], tabName: 'Install base › Fleet',
    sup: ['Support lapsed', 'End of life by FY28'],
    tiles: { pick: ['install base health', 'raw capacity', 'median age', 'not reporting'], icons: { 'install base health': 'pulse', 'raw capacity': 'stack', 'median age': 'hourglass', 'not reporting': 'signal' } },
    chart: ({ s, evin, ui }) => {
      const recs = s.__unfxRecords || [], keys = groupsFromKey(evin, '.prs-key'), order = ['ok', 'eol', 'lapsed'];
      const by = {}; recs.forEach(r => { (by[r.status] = by[r.status] || []).push(r); });
      const G = order.filter(k => by[k] && by[k].length).map((k, i) => { const key = keys[order.indexOf(k)] || keys[i] || {}, [t, sh] = (key.b || '').split(' · ');
        return { k, n: by[k].length, c: by[k][0].color, l: key.l, t, s: sh }; });
      if (!G.length || G.some(g => !g.l || ui.clean(g.t).replace(/,/g, '') !== String(g.n))) return null;   /* the key's count is the marks' count */
      const f = ui.field(G, { w: 1568, h: 222, top: 76, labTop: 36, gap: 80, pmax: 18, aria: 'Support status, one mark an array: ' + G.map(g => g.l + ' ' + g.t).join(', ') });
      if (!f) return null;
      return { nodes: [ui.at(ui.cap('Support status', 'one mark an array'), 0, 0)].concat(f.nodes), kind: 'array-field', aria: 'Support status, one mark an array',
        trace: G.map(g => ({ shown: g.t, label: g.l, line: g.s, marks: g.n, src: 'native key + native records' })) };
    } };

  /* ── Lifecycle: the runway, every array by when its support ends, in time order from lapsed to later; Today between ── */
  A.lc = { family: 'metric', tab: ['install-base', 'Lifecycle'], tabName: 'Install base › Lifecycle',
    sup: ['Within 6 months', 'Hardware ends first'],
    tiles: { pick: ['install base health', 'support coverage', 'systems already lapsed', 'on evergreen'], icons: { 'install base health': 'pulse', 'support coverage': 'shield', 'systems already lapsed': 'lapse', 'on evergreen': 'leaf' } },
    chart: ({ evin, ui }) => {
      const svg = evin.querySelector('svg.prs-field'); if (!svg) return null;
      const groups = [...svg.querySelectorAll(':scope > g[data-g]')].map(g => ({ k: g.dataset.g, n: g.children.length, c: g.firstElementChild ? g.firstElementChild.getAttribute('fill') : '#D3CCBF' }));
      const keys = [...evin.querySelectorAll('.prs-key li')].map(l => ({ l: txt(l.querySelector('span')), t: txt(l.querySelector('b')), c: l.querySelector('i') ? l.querySelector('i').style.background : '' }));
      const byColor = c => keys.find(k => k.c && ui.clean(k.c).replace(/\s/g, '') === ui.clean(c).replace(/\s/g, '')) || null;
      const toRgb = h => { const m = /^#([0-9a-f]{6})$/i.exec(h || ''); if (!m) return h; const v = parseInt(m[1], 16); return `rgb(${v >> 16 & 255},${v >> 8 & 255},${v & 255})`; };
      const order = ['past', 'm6', 'y1', 'in'];
      const G = order.map(k => groups.find(g => g.k === k)).filter(Boolean).map(g => { const key = byColor(toRgb(g.c)) || {}; return { k: g.k, n: g.n, c: g.c, l: key.l, t: key.t }; });
      if (!G.length || G.some(g => !g.l || ui.clean(g.t).replace(/,/g, '') !== String(g.n))) return null;
      const f = ui.field(G, { w: 1568, h: 188, top: 76, labTop: 36, gap: 64, pmax: 18, aria: 'Support ends, one mark an array, in time order: ' + G.map(g => g.l + ' ' + g.t).join(', ') });
      if (!f) return null;
      const nodes = [ui.at(ui.cap('When support ends', 'one mark an array, in time order'), 0, 0)].concat(f.nodes);
      /* Today: the registers' as-of, between what has lapsed and what is still to come (brand orange: Today only) */
      const iPast = G.findIndex(g => g.k === 'past');
      if (iPast === 0 && G.length > 1) {
        const x = Math.round((f.xs[0] + f.ws[0] + f.xs[1]) / 2);
        nodes.push(ui.at(ui.el('i', 'dk2-today', null, { 'aria-hidden': 'true', style: 'position:absolute;width:2px;height:' + (f.h + 46) + 'px;background:#FF7023;border-radius:1px' }), x - 1, 30),
          ui.at(ui.el('p', 'dk2-today-l', 'Today', { style: 'position:absolute;margin:0;font:600 14px/18px var(--prs-sans);color:#C2470A;transform:translateX(-50%);white-space:nowrap' }), x, 76 + f.h + 10));
      }
      return { nodes, kind: 'runway', aria: 'Every array by when its support ends', trace: G.map(g => ({ shown: g.t, label: g.l, marks: g.n, src: 'native key + native field group' })) };
    } };

  /* ── Capacity: the reporting arrays by how full, one band on the reporting base ── */
  A.cp = { family: 'metric', tab: ['install-base', 'Capacity'], tabName: 'Install base › Capacity',
    foot: (F, M, facts) => { const f = (facts || []).find(n => clean((n.querySelector('dt') || {}).textContent).toLowerCase() === 'filling up');
      return f ? clean(clean((f.querySelector('dd') || {}).textContent) + ' ' + clean((f.querySelector('small') || {}).textContent)) : (F.lines && F.lines[0] ? clean(F.lines[0]) : null); },
    sup: ['Usable capacity', 'Raw capacity'],
    tiles: { pick: ['install base health', 'run-out, 12 months', 'array load', 'usable capacity free'], icons: { 'install base health': 'pulse', 'run-out, 12 months': 'hourglass', 'array load': 'gauge', 'usable capacity free': 'box' } },
    chart: ({ evin, ui }) => {
      const row = evin.querySelector(':scope > .prs-row'), k = row && row.querySelector('.prs-row-k'), b = row && row.querySelector('.prs-band');
      if (!k || !b) return null;
      const parts = ui.readBand(b); if (!parts.length) return null;
      const nodes = [ui.at(ui.cap(own(k), txt(k.querySelector(':scope > em'))), 0, 0), ...ui.band(parts, { w: 1568, h: 120, top: 84, thinTop: 44, line: p => p.l + (p.s ? ' · ' + p.s : ''), aria: own(k), part: 'Fill band' })];
      return { nodes, kind: 'capacity-band', aria: own(k) + ', ' + txt(k.querySelector(':scope > em')), trace: parts.map(p => ({ shown: p.t, label: p.l, line: p.s, src: 'native band part (title)' })) };
    } };

  /* ── Service: every open escalation by days open, on the native 0-500 scale, coloured by level ── */
  A.svc = { family: 'metric', tab: ['service', null], tabName: 'Service',
    sup: ['Oldest escalation', 'Escalations on record'],
    cells: host => {
      const hd = host.querySelector('.cs1-hd'); if (!hd) return null;
      const f3 = hd.querySelector('.cs1-f3'), out = [];
      if (f3) { const k = clean((f3.querySelector('.cs1-f3k') || {}).textContent), i = k.indexOf(' · ');
        out.push({ i: 0, k: i < 0 ? k : k.slice(0, i), v: clean((f3.querySelector('.cs1-f3v') || {}).textContent), s: i < 0 ? '' : k.slice(i + 3), tip: clean((f3.querySelector('.cs1-f3s') || {}).textContent) }); }
      hd.querySelectorAll('.cs1-f2').forEach((b, j) => {
        const k = clean((b.querySelector('.cs1-f2k') || {}).textContent).replace(/^\d+\s·\s/, ''), l = clean((b.querySelector('.cs1-f2l') || {}).textContent), x = clean((b.querySelector('.cs1-f2s') || {}).textContent);
        out.push({ i: j + 1, k, v: clean((b.querySelector('.cs1-f2v') || {}).textContent), s: [l, x].filter(Boolean).join(' · '), tip: '' });
      });
      return out.length ? { cells: out, span: '', kind: 'cs1' } : null;
    },
    tiles: { pick: ['open today', 'open now', 'who raises them', 'how fast'], icons: { 'open today': 'inbox', 'open now': 'hourglass', 'who raises them': 'person', 'how fast': 'clock' } },
    chart: ({ evin, ui }) => {
      const rows = [...evin.querySelectorAll('.prs-esc')], ax = evin.querySelector('.prs-esc-a'); if (!rows.length || !ax) return null;
      const ticks = [...ax.querySelectorAll('i')].map(i => txt(i)), max = parseFloat(ticks[ticks.length - 1]); if (!(max > 0)) return null;
      const R = rows.map(r => { const t = r.querySelector('.prs-esc-t'), b = t && t.querySelector('b'), d = parseFloat(txt(b));
        return { lv: txt(r.querySelector('.prs-pill')), c: (r.querySelector('.prs-pill') || {}).style ? r.querySelector('.prs-pill').style.getPropertyValue('--c') : '', sum: txt(r.querySelector('.prs-esc-s')), t: txt(b), d }; });
      if (R.some(r => !(r.d >= 0) || !r.c)) return null;
      const key = [...evin.querySelectorAll('.prs-key li')].filter(l => txt(l.querySelector('b'))).map(l => ({ l: txt(l.querySelector('span')), b: txt(l.querySelector('b')), c: l.querySelector('i').style.background }));
      const more = txt(evin.querySelector(':scope > p.prs-cap'));
      const half = Math.ceil(R.length / 2), CW = 752, LW = 404, TW = CW - LW - 64;
      const nodes = [ui.at(ui.cap('Open escalations', 'days open'), 0, 0),
        ui.at(ui.el('ul', 'dk2-key', key.map(k => ui.el('li', null, [ui.el('i', null, null, { style: 'background:' + k.c }), k.l, ui.el('b', null, k.b, { 'data-dk2-num': k.l, 'data-dk2-ctx': 'open escalations' })]))
          .concat(more ? [ui.el('li', null, more)] : [])), 0, 1)];
      nodes[1].style.left = 'auto'; nodes[1].style.right = '0px';
      [R.slice(0, half), R.slice(half)].forEach((col, ci) => {
        const x = ci * (CW + 64), plot = ui.at(ui.el('div', 'dk2-plot', null, { role: 'list', style: `--dk2-pl:${LW}px` }), x, 36, CW, half * 38);
        col.forEach((r, i) => {
          const w = TW * Math.min(r.d, max) / max;
          plot.append(ui.at(ui.el('div', 'dk2-pr', [ui.el('span', 'dk2-pr-s', [ui.el('i', 'dk2-pr-dot', null, { style: 'background:' + r.c, 'aria-hidden': 'true' }), r.sum]),
            ui.el('span', 'dk2-pr-t', [ui.el('i', null, null, { style: `width:${Math.max(4, w).toFixed(1)}px;background:${r.c}` }), ui.el('b', null, r.t, { style: `left:${w.toFixed(1)}px`, 'data-dk2-num': r.sum, 'data-dk2-ctx': r.lv })])],
            { role: 'listitem', tabindex: '0', 'data-dk2-part': 'Escalation', 'data-dk2-name': r.sum + ', ' + r.t, 'data-dk2-value': r.t, 'aria-label': `${r.lv} · ${r.sum} · ${r.t}`, title: `${r.lv} · ${r.sum} · ${r.t}` }), 0, i * 38));
        });
        nodes.push(plot, ui.axis(ticks.map((t, i) => ({ t, x: TW * i / (ticks.length - 1) })), { x: x + LW, top: 36 + half * 38 + 8, w: TW }));
      });
      return { nodes, kind: 'escalation-plot', aria: 'Every open escalation by the days it has been open, coloured by its level',
        trace: R.map(r => ({ shown: r.t, label: r.sum, line: r.lv, src: 'native escalation row' })).concat(key.map(k => ({ shown: k.b, label: k.l, src: 'native key' }))).concat(ticks.map(t => ({ shown: t, label: 'axis', src: 'native axis' }))) };
    } };

  /* ── Reliability: the frame only (box, header strip, band and mesh, footer). Its content is another stream's. ── */
  A.rel = { family: 'frame', bandH: 447 };
})();
