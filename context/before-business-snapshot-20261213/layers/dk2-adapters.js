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
    ins({ M, s, facts }) {
      const f = facts.find(n => txt(n.querySelector('dt')).toLowerCase() === 'largest coming up'), r = M.rn, fig = s.__unfxFigure;
      if (!r || !fig) return null;
      return { sups: [{ k: 'Renewal events due', v: prsN(r.nNext), d: 'Within the next 12 months' }].concat(f ? [{ k: txt(f.querySelector('dt')), v: txt(f.querySelector('dd')), d: txt(f.querySelector('small')) }] : []),
        big: { label: 'Renewal events due · next 12 months', value: fig.t, foot: 'Event register · not forecast revenue' },
        period: 'KPIs · native support-system coverage and renewal metrics', basis: 'Native renewal-event model M.rn; support-system KPI bases remain labelled separately', trace: [{ shown: prsN(r.nNext), label: 'Renewal events due', src: 'M.rn.nNext' }] };
    },
    sup: ['Largest coming up'],
    period: s => span(s),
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
    chart: ({ evin, ui, H }) => {
      const rows = [...evin.querySelectorAll('.prs-row')]; if (rows.length !== 2) return null;
      const R = rows.map(r => { const k = r.querySelector('.prs-row-k'), b = r.querySelector('.prs-band'); return { k: own(k), em: txt(k && k.querySelector(':scope > em')), parts: b ? ui.readBand(b) : [] }; });
      if (R.some(r => !r.k || !r.parts.length)) return null;
      const nodes = [ui.at(ui.cap('Renewals by status'), 0, 0)];
      /* two bands, each its own whole: the first by value, the second by count; no shared axis, no percentages */
      const T = H > 320 ? { y0: 44, h0: 116, y1: 222, h1: 88 } : { y0: 36, h0: 84, y1: 176, h1: 66 };   /* dch: the taller breakdown zone */
      nodes.push(ui.at(ui.rk(R[0].k, R[0].em), 0, T.y0), ...ui.band(R[0].parts, { w: 1568, h: T.h0, top: T.y0 + 28, thinTop: T.y0, line: p => p.l + (p.s ? ' · ' + p.s : ''), aria: R[0].k + ' by value', part: 'Status' }));
      nodes.push(ui.at(ui.rk(R[1].k, R[1].em), 0, T.y1), ...ui.band(R[1].parts, { w: 1568, h: T.h1, top: T.y1 + 28, thinTop: T.y1, line: p => p.l, aria: R[1].k + ' by count', part: 'Outcome' }));
      return { nodes, kind: 'status-bands', aria: 'Renewals by status: ' + R.map(r => r.k + ' ' + r.em).join(', '),
        trace: R.flatMap(r => r.parts.map(p => ({ shown: p.t, label: p.l, line: p.s, src: 'native band part (title)' }))) };
    } };

  /* ── Open pipeline: one pipeline cut three ways on one $ base, and the largest open deals ── */
  const V1pipe = { family: 'metric', tab: ['deals', 'Pipeline'], tabName: 'Deals › Pipeline',
    sup: ['Start of FY27'],
    tiles: { pick: ['in advanced stages', 'quality pipeline', 'pipeline to booking conversion', 'renewal share'],
      icons: { 'in advanced stages': 'steps', 'quality pipeline': 'shieldok', 'pipeline to booking conversion': 'funnel', 'renewal share': 'cycle' } },
    /* dch: the first native cut (what the pipeline is made of, by kind) is the lead chart, on its one $ base */
    lead: ({ evin, ui }) => {
      const cuts = [...evin.querySelectorAll('.unfx-cut')], led = evin.querySelector('.prs-led');
      if (!cuts.length || cuts.length > 3 || (cuts.length < 2 && !led)) return null;   /* the breakdown keeps a lone cut */
      const k = txt(cuts[0].querySelector('.prs-row-k')), parts = ui.readBand(cuts[0].querySelector('.prs-band')); if (!parts.length) return null;
      return ui.mini.band(parts, { cap: k + ' · one $ base', aria: k + ', one $ base', part: 'Cut', kind: 'cut', src: 'native cut band part (title)' });
    },
    chart: ({ evin, ui, lead }) => {
      const cuts0 = [...evin.querySelectorAll('.unfx-cut')], led = evin.querySelector('.prs-led');
      if ((!cuts0.length && !led) || cuts0.length > 3) return null;   /* a thin pipeline: fewer cuts, or the one open deal alone */
      const cuts = lead && lead.kind === 'cut' ? cuts0.slice(1) : cuts0, tall = !!lead;
      const C = cuts.map(c => ({ k: txt(c.querySelector('.prs-row-k')), parts: ui.readBand(c.querySelector('.prs-band')) }));
      if (C.some(c => !c.parts.length)) return null;
      const LX = C.length ? 1064 : 0, LW = C.length ? 504 : 1000;
      const nodes = C.length ? [ui.at(ui.cap(tall ? 'The same pipeline by stage and quality' : C.length === 3 ? 'Cut three ways' : 'Cut by kind', 'one $ base'), 0, 0)] : [];
      /* the cuts are the same open pipeline, so the bands share one scale (each the full width) */
      C.forEach((c, i) => {
        const y = tall ? 44 + i * 150 : 36 + i * 90;
        nodes.push(ui.at(ui.rk(c.k), 0, y), ...ui.band(c.parts, { w: 1000, h: tall ? 92 : 58, top: y + (tall ? 28 : 24), thinTop: y, line: p => p.l + (p.s ? ' · ' + p.s : ''), aria: c.k, part: 'Cut' }));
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
  const V1pr = { family: 'metric', tab: ['deals', 'Pricing'], tabName: 'Deals › Pricing',
    sup: ['Net $ per TiB'],
    tiles: { pick: ['on small deals', 'on large deals', 'average deal size'], icons: { 'on small deals': 'tag', 'on large deals': 'tag', 'average deal size': 'avg' } },
    period: s => span(s),
    lead: ({ evin, ui, M }) => {
      const rows = [...evin.querySelectorAll('.prs-trow')], svg0 = rows[0] && rows[0].querySelector('svg.prs-trk'), ticks = svg0 ? [...svg0.querySelectorAll('text')].map(t => txt(t)) : [];
      const max = parseFloat((ticks[ticks.length - 1] || '').replace('%', '')), ref = rows.find(r => /every booking/i.test(txt(r.querySelector('.prs-row-k'))));
      if (!ref || !(max > 0)) return null;
      const v = txt(ref.querySelector(':scope > b')), c = ((M.pr && M.pr.cells) || []).find(x => x.fig === v && x.share != null), n = c ? c.share : parseFloat(v);
      if (!(n >= 0)) return null;
      return ui.mini.track(v, n, max, ticks, { name: txt(ref.querySelector('.prs-row-k')), cap: txt(evin.querySelector(':scope > p.prs-row-k')) || 'Discount off list' });
    },
    chart: ({ evin, ui, M, H }) => {
      const rows = [...evin.querySelectorAll('.prs-trow')]; if (!rows.length) return null;
      const svg0 = rows[0].querySelector('svg.prs-trk'), ticks = svg0 ? [...svg0.querySelectorAll('text')].map(t => txt(t)) : [];
      const max = parseFloat((ticks[ticks.length - 1] || '').replace('%', '')); if (!(max > 0)) return null;
      const cells = (M.pr && M.pr.cells) || [];
      const R = rows.map(r => { const v = txt(r.querySelector(':scope > b')), c = cells.find(x => x.fig === v && x.share != null); return { l: txt(r.querySelector('.prs-row-k')), v, n: c ? c.share : parseFloat(v), ref: /every booking/i.test(txt(r.querySelector('.prs-row-k'))) }; }).filter(r => !r.ref);
      if (!R.length) return null;   // the account-wide reference already leads the slide; compare only the distinct deal-size cuts
      if (R.some(r => !(r.n >= 0))) return null;
      const cap = txt(evin.querySelector(':scope > p.prs-row-k')) || 'Discount off list, by deal size', x0 = 360, W = 1568 - x0 - 110;
      const nodes = [ui.at(ui.cap(cap), 0, 0)];
      R.forEach((r, i) => {
        const y = 44 + i * (H > 320 ? 100 : 76), w = W * r.n / max;
        nodes.push(ui.at(ui.el('p', 'dk2-trk-l', r.l), 0, y + 2));
        const t = ui.at(ui.el('div', 'dk2-trk-t', ui.el('i', null, null, { style: `width:${w.toFixed(2)}px;background:${r.ref ? '#006BA2' : 'rgba(0,107,162,.42)'}` }), { role: 'img', 'aria-label': r.l + ': ' + r.v, tabindex: '0', 'data-dk2-part': 'Track', 'data-dk2-name': r.l, 'data-dk2-value': r.v }), x0, y - 2, W, 28);
        t.style.right = 'auto';
        nodes.push(t, ui.at(ui.el('p', 'dk2-trk-v', r.v, { 'data-dk2-num': r.l, 'data-dk2-ctx': cap }), x0 + w + 14, y - 2));
      });
      nodes.push(ui.axis(ticks.map((t, i) => ({ t, x: W * i / (ticks.length - 1) })), { x: x0, top: 44 + R.length * (H > 320 ? 100 : 76) - 8, w: W }));
      return { nodes, kind: 'discount-tracks', aria: cap + ', one scale from 0 to ' + ticks[ticks.length - 1], trace: R.map(r => ({ shown: r.v, label: r.l, src: 'native track row' })).concat(ticks.map(t => ({ shown: t, label: 'axis', src: 'native track axis' }))) };
    } };

  /* ── Win/loss: every decided bid as a register, newest first (the native order), with its value on one $ scale ── */
  const V1wl = { family: 'metric', tab: ['deals', 'Win/loss'], tabName: 'Deals › Win/loss',
    sup: ['Won', 'Lost'],
    tiles: { pick: ['win rate, growth bids', 'median days to close', 'renewal win rate'], icons: { 'win rate, growth bids': 'won', 'median days to close': 'clock', 'renewal win rate': 'cycle' } },
    period: s => span(s),
    lead: ({ evin, ui, M }) => {
      const rows = [...evin.querySelectorAll('.prs-wl-r')]; if (rows.length < 2 || rows.length > 10) return null;
      const bids = ((M.wl && M.wl.bids) || []).slice().reverse();
      const R = rows.map((r, i) => { const name = txt(r.querySelector('.prs-wl-n b')), v = txt(r.querySelector('.prs-wl-v')), won = r.classList.contains('won');
        return { q: name + ', ' + txt(r.querySelector('.prs-wl-d')), v: bids[i] && String(bids[i].n).endsWith(name) ? bids[i].v : money(v), ro: v, c: won ? '#379A8B' : 'rgba(219,68,75,.78)', aria: [name, txt(r.querySelector('.prs-wl-w')), txt(r.querySelector('.prs-wl-d')), v].join(' · ') }; });
      if (R.some(r => !(r.v > 0))) return null;
      return ui.mini.bars(R.reverse(), { cap: 'Every decided bid · oldest to newest, by value', aria: 'Every decided bid by value, oldest to newest; won teal, lost red', part: 'Bid', kind: 'bids', src: 'native bid row', bw: 26 });
    },
    chart: ({ evin, ui, M, H }) => {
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
      if (H > 320) grid.classList.add('dch-bids');
      nodes.push(grid);
      return { nodes, kind: 'bid-register', aria: 'Every decided bid, newest first', trace: R.map(r => ({ shown: r.v, label: r.name, line: r.out + ' · ' + r.date, src: 'native bid row' })) };
    } };

  /* ══ ddl · Deals decisions (2026-12-09, DEV review pending). Pipeline, Pricing and Win/loss read the full tab's own pure
     models (pl4Model + pl4Flags; r3drWin / r3drRows / r3drCut / r3drSt; wl4Model + wl4Rivals) once per Present model, the
     page's state put back in finally; no tab render, no DOM copy. Each slide: one factual takeaway, the native figure on the
     window it reads, a compact primary chart, one or two supports, then the strongest native drivers / records below. Facts
     only: no advice or suggested action (that is for a later AI mode); the master footer's View drill-down is the only way
     out. A thin, partial or aggregate slide keeps the v1 adapter (no takeaway is made up). ══ */
  const DDL = new WeakMap();
  const memo = (M, k, f) => { let o = DDL.get(M); if (!o) DDL.set(M, o = {}); if (!(k in o)) o[k] = f(); return o[k]; };
  const single = (M, X) => !!M && !M.port && !!PRS.scope && PRS.scope.kind === 'acct' && !(X && X.form === 'part');
  const sumV = (xs, f) => xs.reduce((t, x) => t + (f ? f(x) : x.v), 0);
  const pc = v => (typeof r3sxPc === 'function' ? r3sxPc(v) : (v * 100).toFixed(1) + '%');
  const pts = v => Math.abs(v * 100).toFixed(1) + ' pts';
  const sgn = v => (v >= 0 ? '+' : '−') + pts(v);
  const arrow = v => (v == null || Math.abs(v) < 0.0005 ? '' : (v > 0 ? '▲' : '▼') + Math.abs(v * 100).toFixed(1));
  const q = t => '“' + String(t).toLowerCase() + '”';
  const E = (ui, tag, cls, kids, attrs) => ui.el(tag, cls, kids, attrs);

  /* ── Pipeline: the open deals with their native warning flags, the close windows, losses by stage ── */
  function pipeModel(M) {
    if (typeof pl4Model !== 'function' || typeof pl4Flags !== 'function' || typeof PL4_DATA === 'undefined') return null;
    const P = pl4Model(M.A); if (!P || !P.k1 || !P.k1.n || P.few || !P.watch) return null;
    const T = P.T, SN = PL4_DATA.stageNames || [], SD = PL4_DATA.stageDays || [], N = P.k1.n, tot = P.k1.v;
    if (Math.abs(tot - M.pipe.v) > 1 || N !== M.pipe.n) return null;                         /* the slide's own figure, the same model */
    const rows = P.open.map(x => ({ x, f: pl4Flags(x, T) }));
    const cnt = k => (P.watch.counts || []).find(c => c.k === k) || { n: 0, v: 0 };
    const adv = rows.filter(r => r.x.sg >= 4), advV = sumV(adv, r => r.x.v), advOk = !!P.k2 && adv.length === P.k2.n && Math.abs(advV - P.k2.v) < 1;
    const stl = r => r.f.find(f => f.k === 'stalled') || null;
    const slip = rows.filter(r => r.f.some(f => f.warn)).sort((a, b) => b.x.v - a.x.v);
    const slipOk = slip.length === P.watch.list.length && Math.abs(sumV(slip, r => r.x.v) - P.watch.v) < 1;
    const lose = P.lose && P.lose.byStage ? P.lose : null, top = lose ? lose.byStage.slice().sort((a, b) => b.v - a.v)[0] : null;
    const atTop = top ? rows.filter(r => r.x.sg === top.s) : [];
    return { P, T, SN, SD, N, tot, rows, adv, advV, advOk, advStalled: adv.filter(stl), stl, slip, slipOk, pushed: cnt('pushed'), stalled: cnt('stalled'), past: cnt('pastdue'), rival: cnt('rival'),
      fut: (P.future || []).filter(f => f.n > 0), lose, top: top && top.v > 0 ? top : null, atTop };
  }
  const stageShort = n => (/^Awaiting/.test(n) ? n : String(n).split(' ')[0]);
  A.pipe = Object.assign({}, V1pipe, {
    ins({ M, X }) {
      if (!single(M, X) || typeof r3QKey !== 'function' || typeof r3QName !== 'function') return null;
      const Q = memo(M, 'pipe', () => pipeModel(M)); if (!Q || !Q.slipOk) return null;
      /* the open pipeline by close quarter, as the tab's own hero groups it (r3QKey of each open deal's close date) */
      const m = prsM, cur = r3QKey(Q.T), qk = x => r3QKey(x.clT), keys = Q.rows.map(r => qk(r.x)), k0 = Math.min(cur, ...keys), k1 = Math.max(cur + 3, ...keys), qs = [];
      for (let k = k0; k <= k1; k++) { const xs = Q.rows.filter(r => qk(r.x) === k).map(r => r.x), a = xs.filter(x => x.sg >= 4);
        qs.push({ k, l: r3QName(k), now: k === cur, n: xs.length, v: sumV(xs, x => x.v), adv: sumV(a, x => x.v), nAdv: a.length }); }
      if (Math.abs(sumV(qs, q => q.v) - Q.tot) > 1) return null;
      const big = qs.slice().sort((a, b) => b.v - a.v)[0];
      return { Q, qs, wide: false, sups: [{ k: 'Open deals', v: prsN(Q.N), d: 'Current opportunity register' }, { k: 'Start of FY' + String(M.pipe.fy).slice(-2), v: m(M.pipe.start), d: 'Open pipeline when the year began' }],
        claim: [`Open pipeline is ${m(Q.tot)} across ${Q.N} deals; ${m(big.v)} of it is dated to close in ${big.l}.`, `${m(Q.tot)} open across ${Q.N} deals; ${m(big.v)} dated to close in ${big.l}.`],
        basis: 'Opportunities register through pl4Model (the Pipeline tab’s model), open deals as of ' + Q.P.P.asOf + ', grouped by the fiscal quarter of their close date (r3QKey)',
        trace: [{ shown: m(Q.tot), label: 'Open pipeline', n: Q.N, src: 'pl4Model k1.v (= M.pipe.v)' }].concat(qs.filter(q => q.n).map(q => ({ shown: m(q.v), label: q.l, n: q.n, adv: m(q.adv), src: 'pl4Model open by r3QKey(close date); advanced = stage ≥ 4' })),
          [{ shown: m(Q.P.watch.v), label: 'Slipping', n: Q.slip.length, src: 'pl4Model watch' }, { shown: String(Q.pushed.n), label: 'Pushed twice or more', src: 'pl4Model watch.counts' }, { shown: String(Q.stalled.n), label: 'Stalled in its stage', src: 'pl4Model watch.counts' }]) };
    },
    lead(ctx) {
      const I = ctx.ins, ui = ctx.ui; if (!I || !I.qs) return V1pipe.lead(ctx);
      const m = prsM, W = 600, qs = I.qs, slot = Math.min(168, W / qs.length), bw = 76, floor = 104, top = 56, max = Math.max(...qs.map(q => q.v)) || 1, kids = [ui.sv('line', { class: 'dk2-floor', x1: 0, y1: floor + .5, x2: slot * qs.length, y2: floor + .5 })];
      qs.forEach((q, i) => {
        const x = i * slot + (slot - bw) / 2, hA = (floor - top) * q.adv / max, hE = (floor - top) * (q.v - q.adv) / max, cx = x + bw / 2;
        const g = [ui.sv('rect', { class: 'dk2-hit', x: i * slot, y: 10, width: slot, height: floor + 30 })];
        if (q.v > 0) {
          if (hE > 0) g.push(ui.sv('rect', { x, y: floor - hA - hE, width: bw, height: Math.max(2, hE), rx: 3, fill: '#8CBCD5' }));
          if (hA > 0) g.push(ui.sv('rect', { x, y: floor - hA, width: bw, height: Math.max(2, hA), rx: 3, fill: '#006BA2' }));
          g.push(ui.sv('text', { class: 'ddl-qv', x: cx, y: floor - hA - hE - 8, 'text-anchor': 'middle' }, [m(q.v)]));
        } else g.push(ui.sv('text', { class: 'ddl-q0', x: cx, y: floor - 8, 'text-anchor': 'middle' }, ['no deals']));
        g.push(ui.sv('text', { class: 'ddl-qx' + (q.now ? ' ddl-qnow' : ''), x: cx, y: floor + 22, 'text-anchor': 'middle' }, [q.l + (q.now ? ' · now' : '')]));
        kids.push(ui.sv('g', { tabindex: '0', role: 'img', 'data-dk2-part': 'Quarter', 'data-dk2-name': q.l, 'data-dk2-v': q.v, 'aria-label': `${q.l}: ${q.n ? m(q.v) + ', ' + prsPl(q.n, 'deal') + '; advanced ' + m(q.adv) : 'no deals'}` }, g));
      });
      const key = ui.el('ul', 'dch-key ddl-key2', [ui.el('li', null, [ui.el('i', null, null, { style: 'background:#006BA2' }), 'Advanced · negotiating on']), ui.el('li', null, [ui.el('i', null, null, { style: 'background:#8CBCD5' }), 'Earlier stages'])], { 'aria-hidden': 'true' });
      const svg = ui.sv('svg', { class: 'dch-svg ddl-qsvg', viewBox: `0 0 ${W} 140`, width: W, height: 140, role: 'group', 'aria-label': 'Open pipeline by close quarter, advanced and earlier stages' }, kids);
      return { nodes: [ui.el('p', 'dk2-k dch-cap', ['Open pipeline by close quarter', ui.el('span', 'dk2-k-sub', ' · one $ scale')]), svg, key], aria: 'Open pipeline by close quarter', kind: 'ddl-quarters',
        trace: qs.map(q => ({ shown: q.n ? m(q.v) : 'no deals', label: q.l, src: 'pl4Model open by r3QKey' })) };
    },
    chart(ctx) {
      const I = ctx.ins, ui = ctx.ui; if (!I || !I.Q.slip.length) return V1pipe.chart(ctx);
      const Q = I.Q, m = prsM, at = ui.at, FC = typeof PL4_FC !== 'undefined' ? PL4_FC : {}, KIND = typeof PL4_KIND !== 'undefined' ? PL4_KIND : {}, sub = a => (typeof pl4SubName === 'function' ? pl4SubName(Q.P.P, a) : a);
      /* view 1: the three largest slipping deals (of the tab's own slipping list), with what flags them and how long they have sat */
      const list = Q.slip.slice(0, 3), AW = 220, RH = 88, dmax = Math.max(1, ...list.map(r => Math.max(r.x.dis || 0, Q.SD[r.x.sg - 1] || 0)));
      const nodes = [at(ui.cap(`Slipping deals · the ${list.length === Q.slip.length ? list.length : 'top ' + list.length + ' of ' + Q.slip.length}, largest first`), 0, 0),
        at(E(ui, 'p', 'ddl-cnt', [E(ui, 'b', null, m(Q.P.watch.v)), ` across ${prsPl(Q.slip.length, 'deal')} of ${Q.N} · pushed twice or more: ${Q.pushed.n} · stalled in stage: ${Q.stalled.n}` + (Q.past.n ? ` · past close date: ${Q.past.n}` : '')]), 0, 30)];
      const ul = at(E(ui, 'ul', 'ddl-reg ddl-reg-big', null, { 'aria-label': 'The largest slipping deals' }), 0, 74, 1000);
      list.forEach(r => {
        const x = r.x, st = Q.stl(r), usual = Q.SD[x.sg - 1], days = Math.round((x.clT - Q.T) / 864e5), chips = [];
        r.f.forEach(f => { if (f.k === 'pushed') chips.push(E(ui, 'span', 'ddl-chip ddl-bad', `Pushed ×${x.pu}`)); else if (f.k === 'stalled') chips.push(E(ui, 'span', 'ddl-chip ddl-warn', 'Stalled'));
          else if (f.k === 'pastdue') chips.push(E(ui, 'span', 'ddl-chip ddl-bad', 'Past close date')); else if (f.k === 'rival') chips.push(E(ui, 'span', 'ddl-chip', 'Rival · ' + x.rv)); });
        const nm = pl4Short(x.n), stage = Q.SN[x.sg - 1] || '';
        const age = x.dis != null && usual ? E(ui, 'span', 'ddl-age ddl-age-w', [E(ui, 'i', 'ddl-age-d' + (st ? ' ddl-age-st' : ''), null, { style: `width:${Math.max(3, AW * x.dis / dmax).toFixed(1)}px` }), E(ui, 'i', 'ddl-age-u', null, { style: `left:${(AW * usual / dmax).toFixed(1)}px` })], { 'aria-hidden': 'true' }) : null;
        ul.append(E(ui, 'li', 'ddl-rr ddl-rr-b', [E(ui, 'span', 'ddl-c-n', [E(ui, 'b', null, nm), E(ui, 'small', null, [sub(x.a), KIND[x.k], FC[x.fc]].filter(Boolean).join(' · ')), E(ui, 'span', 'ddl-c-f', chips)]),
          E(ui, 'span', 'ddl-c-s', [E(ui, 'b', null, stage), age, E(ui, 'small', null, x.dis != null ? `${x.dis} days · usually ${usual}` : '')]),
          E(ui, 'span', 'ddl-c-d', [E(ui, 'b', null, prsDay(x.cl, true)), E(ui, 'small', null, days >= 0 ? `close date, in ${days} days` : `${-days} days past`)]),
          E(ui, 'b', 'ddl-c-v', m(x.v), { 'data-dk2-num': nm, 'data-dk2-ctx': [stage, FC[x.fc], prsDay(x.cl, true)].filter(Boolean).join(' · ') })],
          { style: `height:${RH}px`, tabindex: '0', 'data-dk2-part': 'Deal', 'data-dk2-name': nm + ', ' + x.id, 'data-dk2-value': m(x.v), 'aria-label': [nm, x.id, stage, x.dis != null ? x.dis + ' days in stage, usually ' + usual : '', r.f.map(f => f.t).join(', '), m(x.v), 'closes ' + prsDay(x.cl, true)].filter(Boolean).join(' · ') }));
      });
      nodes.push(ul);
      const trace = list.map(r => ({ shown: m(r.x.v), label: pl4Short(r.x.n), id: r.x.id, line: r.f.map(f => f.t).join(' · '), days: r.x.dis, usual: Q.SD[r.x.sg - 1], src: 'pl4Model open + pl4Flags; usual = PL4_DATA.stageDays' }));
      /* view 2: where value was lost, by stage (the tab's own three years) */
      if (Q.top && Q.lose) {
        const X0 = 1080, WW = 488, bys = Q.lose.byStage, mx = Math.max(...bys.map(b => b.v)) || 1, slot = WW / bys.length, bw = 46, floor = 310, top = 112;
        nodes.push(at(ui.cap('Lost by stage', 'the last 3 years'), X0, 0), at(E(ui, 'p', 'ddl-cnt', [E(ui, 'b', null, m(Q.lose.lostV)), ` lost · most at ${Q.SN[Q.top.s - 1]}`]), X0, 30));
        bys.forEach((b, i) => {
          const h = b.v > 0 ? Math.max(3, (floor - top) * b.v / mx) : 0, x = X0 + i * slot + (slot - bw) / 2, isTop = b.s === Q.top.s, nm = Q.SN[b.s - 1] || '';
          if (h) nodes.push(at(E(ui, 'i', 'ddl-vb' + (isTop ? ' ddl-vb-top' : ''), null, { tabindex: '0', role: 'img', 'data-dk2-part': 'Stage', 'data-dk2-name': nm, 'data-dk2-value': m(b.v), 'aria-label': `Lost at ${nm}: ${m(b.v)}, ${prsPl(b.n, 'deal')}` }), x, floor - h, bw, h),
            at(E(ui, 'p', 'ddl-vb-v', [E(ui, 'b', null, m(b.v), { 'data-dk2-num': 'Lost at ' + nm, 'data-dk2-ctx': 'the last 3 years' }), E(ui, 'small', null, prsPl(b.n, 'deal'))]), x + bw / 2, floor - h - 46));
          nodes.push(at(E(ui, 'p', 'ddl-vb-l' + (isTop ? ' ddl-on' : ''), stageShort(nm)), X0 + i * slot + slot / 2, floor + 10));
        });
        nodes.push(at(E(ui, 'i', 'ddl-floor', null, { 'aria-hidden': 'true' }), X0, floor, WW, 1));
        trace.push({ shown: m(Q.top.v), label: 'Lost at ' + Q.SN[Q.top.s - 1], src: 'pl4Model lose.byStage' }, { shown: m(Q.lose.lostV), label: 'Lost, 3 years', src: 'pl4Model lose.lostV' });
      }
      return { nodes, kind: 'ddl-pipe', aria: 'The largest slipping deals, and losses by stage', trace };
    } });

  /* ── Pricing: the tab's own drivers (last four quarters against the four before), the KPI strip as the record ── */
  function prModel(M) {
    if (typeof r3drWin !== 'function' || typeof r3drRows !== 'function' || typeof r3drCut !== 'function' || typeof R3DR_CUTS === 'undefined' || typeof R3DR_DIMS === 'undefined') return null;
    const keep = { sc: state.scopeId, ac: state.accountId };
    try {
      state.scopeId = M.A; state.accountId = M.A;
      const W = r3drWin(), base = r3drRows(R3DR_DIMS), FYS = base.FYS, acct = r3drSt('*', base.rows, W, FYS, 1), vb = acct.now.d;
      if (vb == null || acct.now.n < R3_MIN) return null;
      const main = s => s.k != null && s.now.n >= R3_MIN && s.share >= 0.05 && s.now.d != null;
      const avg4 = s => { const ys = s.years.filter(y => y.n && y.d != null).map(y => y.d); return ys.length ? ys.reduce((a, b) => a + b, 0) / ys.length : null; };
      const mv = s => (s.then.n >= R3_MIN && s.now.n >= R3_MIN && s.then.d != null ? s.now.d - s.then.d : null);
      const usd = s => s.now.L * (s.now.d - vb);                                            /* r3drBody: the list at the account's own rate */
      const cuts = R3DR_CUTS.map(C => r3drCut(C, base.rows, W, FYS)).filter(c => c.d.gap != null).sort((a, b) => b.d.gap - a.d.gap)
        .map(c => ({ C: c.C, gap: c.d.gap, segs: c.segs.filter(main).sort((a, b) => b.now.d - a.now.d), all: c.segs.filter(s => s.now.d != null).sort((a, b) => b.now.d - a.now.d) }));
      if (!cuts.length || cuts[0].segs.length < 2) return null;
      let who = 'the account'; try { who = r3drWho(); } catch (e) { /* the short name */ }
      return { W, FYS, acct, vb, cuts, who, main, avg4, mv, usd };
    } finally { state.scopeId = keep.sc; state.accountId = keep.ac; }
  }
  const prLab = (c, s, lower) => { const t = c.C.lab(s.k); return lower && c.C.k === 'size' ? t.toLowerCase() : t; };
  A.pr = Object.assign({}, V1pr, {
    ins({ M, X }) {
      if (!single(M, X) || !M.pr || typeof r3bdOf !== 'function' || typeof R3BD_NAME === 'undefined') return null;
      const Q = memo(M, 'pr', () => prModel(M)); if (!Q) return null;
      /* the primary: the window's own bookings (the 234 the 41.6% is on) by the tab's discount bands (r3bdOf, R3BD_NAME) */
      const rows = memo(M, 'prRows', () => { const keep = { sc: state.scopeId, ac: state.accountId };
        try { state.scopeId = M.A; state.accountId = M.A; return r3drRows(R3DR_DIMS).rows.filter(r => r3InWin(r.t, Q.W.now)); } finally { state.scopeId = keep.sc; state.accountId = keep.ac; } });
      const bands = R3BD_NAME.map((l, i) => ({ i, l, n: 0, L: 0 })); rows.forEach(r => { const b = r3bdOf(1 - r.N / r.L); if (b != null) { bands[b].n++; bands[b].L += r.L; } });
      if (sumV(bands, b => b.n) !== Q.acct.now.n) return null;                                   /* every booking of the figure in a band */
      let lo = bands.findIndex(b => b.n), hi = bands.length - 1 - bands.slice().reverse().findIndex(b => b.n); const shown = bands.slice(lo, hi + 1), mode = shown.slice().sort((a, b) => b.n - a.n)[0];
      const mvA = Q.mv(Q.acct), cap = t => t.charAt(0).toUpperCase() + t.slice(1);
      return { Q, bands: shown, wide: false, sups: [{ k: 'Bookings in window', v: prsN(Q.acct.now.n), d: Q.W.nowShort }].concat(mvA != null ? [{ k: 'Change vs prior window', v: (mvA > 0 ? '+' : mvA < 0 ? '−' : '') + pts(mvA), d: Q.W.thenShort }] : []),
        claim: [`${cap(R3BD_LONG[mode.i])} was the most common discount: ${mode.n} of the ${prsN(Q.acct.now.n)} bookings in the ${Q.W.nowShort}.`, `${cap(R3BD_LONG[mode.i])}: ${mode.n} of ${prsN(Q.acct.now.n)} bookings, ${Q.W.nowShort}.`],
        big: { label: 'Discount off list · ' + Q.W.nowShort, value: pc(Q.vb), foot: 'Weighted off the window’s recorded list value' },
        period: 'All-record KPIs · independent of the four-quarter charts',
        basis: `Bookings register through r3drRows (no page chips), ${Q.W.nowShort} (${prsN(Q.acct.now.n)} bookings) against ${Q.W.thenShort}; bands r3bdOf; tiles: the tab's KPI strip, every booking`,
        trace: [{ shown: pc(Q.vb), label: 'Kentworth, all deals', n: Q.acct.now.n, src: 'r3drSt(*).now.d = 1 − net/list' }].concat(shown.map(b => ({ shown: String(b.n), label: b.l + ' off', src: 'bookings in the window by r3bdOf(1 − net/list)' })),
          Q.cuts.slice(0, 2).map(c => ({ shown: pts(c.gap), label: c.C.name, src: 'r3drCut d.gap' }))) };
    },
    lead(ctx) {
      const I = ctx.ins, ui = ctx.ui; if (!I || !I.bands) return V1pr.lead(ctx);
      const W = 600, bs = I.bands, slot = Math.min(150, W / bs.length), bw = Math.min(96, slot * .62), floor = 104, top = 56, max = Math.max(...bs.map(b => b.n)) || 1, tot = sumV(bs, b => b.n), kids = [ui.sv('line', { class: 'dk2-floor', x1: 0, y1: floor + .5, x2: slot * bs.length, y2: floor + .5 })];
      bs.forEach((b, i) => {
        const x = i * slot + (slot - bw) / 2, h = b.n ? Math.max(3, (floor - top) * b.n / max) : 0, cx = x + bw / 2, g = [ui.sv('rect', { class: 'dk2-hit', x: i * slot, y: 10, width: slot, height: floor + 30 })];
        if (h) g.push(ui.sv('rect', { x, y: floor - h, width: bw, height: h, rx: 3, fill: b.n === max ? '#006BA2' : '#8CBCD5' }), ui.sv('text', { class: 'ddl-qv', x: cx, y: floor - h - 8, 'text-anchor': 'middle' }, [String(b.n)]));
        else g.push(ui.sv('text', { class: 'ddl-q0', x: cx, y: floor - 8, 'text-anchor': 'middle' }, ['none']));
        g.push(ui.sv('text', { class: 'ddl-qx', x: cx, y: floor + 22, 'text-anchor': 'middle' }, [b.l]));
        kids.push(ui.sv('g', { tabindex: '0', role: 'img', 'data-dk2-part': 'Band', 'data-dk2-name': b.l + ' off', 'data-dk2-v': b.n, 'aria-label': `${b.l} off list: ${prsPl(b.n, 'booking')} of ${tot}` }, g));
      });
      const svg = ui.sv('svg', { class: 'dch-svg ddl-qsvg', viewBox: `0 0 ${W} 140`, width: W, height: 140, role: 'group', 'aria-label': 'Bookings by discount band, ' + I.Q.W.nowShort }, kids);
      return { nodes: [ui.el('p', 'dk2-k dch-cap', ['Bookings by discount off list', ui.el('span', 'dk2-k-sub', ` · ${I.Q.W.nowShort}`)]), svg], aria: 'Bookings by discount band', kind: 'ddl-bands',
        trace: bs.map(b => ({ shown: String(b.n), label: b.l, src: 'r3bdOf band of each booking in the window' })) };
    },
    chart(ctx) {
      const I = ctx.ins, ui = ctx.ui; if (!I || !I.bands) return V1pr.chart(ctx);
      const Q = I.Q, at = ui.at, m = prsM, cuts = ['prod', 'ptype'].map(k => Q.cuts.find(c => c.C.k === k)).filter(c => c && c.segs.length).slice(0, 2), trace = [], nodes = [];
      if (!cuts.length) return V1pr.chart(ctx);   // native product/business evidence only; do not repeat size KPIs as the main breakdown
      /* two views: the two cuts that move the discount most, each segment on one % scale against the account */
      const vals = cuts.flatMap(c => c.segs.map(s => s.now.d)).concat([Q.vb]);
      const lo = Math.floor((Math.min(...vals) - 0.02) / 0.05) * 0.05, hi = Math.ceil((Math.max(...vals) + 0.02) / 0.05) * 0.05;
      cuts.forEach((c, ci) => {
        const X0 = ci * 808, VW = 760, LW = 228, PW = 300, PX = LW, X = v => PX + PW * (v - lo) / (hi - lo), RH = Math.min(64, Math.floor((ctx.H - 100) / Math.max(1, c.segs.length))), Y0 = 76;
        nodes.push(at(ui.cap(c.C.name, `${pts(c.gap)} apart · ${Q.W.nowShort}`), X0, 0));
        const segs = c.segs, kids = [];
        for (let t = lo; t <= hi + 1e-9; t += 0.05) kids.push(ui.sv('line', { class: 'ddl-grid', x1: X(t).toFixed(1), x2: X(t).toFixed(1), y1: Y0 - 30, y2: Y0 + segs.length * RH - 30 }),
          ui.sv('text', { class: 'ddl-tick', x: X(t).toFixed(1), y: Y0 + segs.length * RH - 10, 'text-anchor': 'middle' }, [Math.round(t * 100) + '%']));
        kids.push(ui.sv('line', { class: 'ddl-ref', x1: X(Q.vb).toFixed(1), x2: X(Q.vb).toFixed(1), y1: Y0 - 40, y2: Y0 + segs.length * RH - 28 }), ui.sv('text', { class: 'ddl-ref-t', x: X(Q.vb).toFixed(1), y: Y0 - 46, 'text-anchor': 'middle' }, [Q.who]));
        segs.forEach((s, i) => {
          const y = Y0 + i * RH, nm = prLab(c, s), dv = s.now.d - Q.vb, u = Q.usd(s), sub = c.C.sub(s.k);
          kids.push(ui.sv('line', { class: 'ddl-trk2', x1: PX, x2: PX + PW, y1: y, y2: y }), ui.sv('line', { class: 'ddl-stem', x1: X(Q.vb).toFixed(1), x2: X(s.now.d).toFixed(1), y1: y, y2: y }),
            ui.sv('circle', { class: 'ddl-seg ddl-seg-end', cx: X(s.now.d).toFixed(1), cy: y, r: 7, tabindex: '0', role: 'img', 'data-dk2-part': 'Segment', 'data-dk2-name': c.C.name + ': ' + nm, 'data-dk2-value': pc(s.now.d), 'aria-label': `${nm}: ${pc(s.now.d)} off, ${prsPl(s.now.n, 'booking')}, ${sgn(dv)} against ${Q.who}` }));
          nodes.push(at(E(ui, 'p', 'ddl-sl', [E(ui, 'b', null, nm), E(ui, 'small', null, [sub, prsPl(s.now.n, 'booking')].filter(Boolean).join(' · '))]), X0, y - 19, LW - 12));
          nodes.push(at(E(ui, 'p', 'ddl-sv', [E(ui, 'b', null, pc(s.now.d), { 'data-dk2-num': nm + ', discount', 'data-dk2-ctx': c.C.name + ', ' + Q.W.nowShort }), E(ui, 'small', 'ddl-mvt' + (Q.mv(s) > 0 ? ' ddl-up' : ''), arrow(Q.mv(s)))]), X0 + PX + PW + 18, y - 19),
            at(E(ui, 'p', 'ddl-su', [E(ui, 'b', null, `${m(Math.abs(u))} ${u >= 0 ? 'more' : 'less'}`, { 'data-dk2-num': nm + ', off list against ' + Q.who, 'data-dk2-ctx': 'at ' + Q.who + '’s rate, ' + Q.W.nowShort }), E(ui, 'small', null, `off list · ${sgn(dv)}`)]), X0 + VW - 150, y - 19, 150));
          trace.push({ shown: pc(s.now.d), label: c.C.name + ': ' + nm, line: `${sgn(dv)} · ${m(Math.abs(u))}`, src: 'r3drCut + r3drBody usd formula' });
        });
        kids.forEach(n => { if (n.getAttribute('class') === 'ddl-tick') trace.push({ shown: n.textContent, label: 'axis', src: 'axis tick' }); });
        nodes.push(at(ui.sv('svg', { class: 'ddl-db', viewBox: `0 0 ${LW + PW + 10} ${Y0 + segs.length * RH}`, width: LW + PW + 10, height: Y0 + segs.length * RH, role: 'group', 'aria-label': `${c.C.name}: % off list by segment, ${Q.W.nowShort}; dashed ${Q.who}` }, kids), X0, 0));
      });
      return { nodes, kind: 'ddl-pr', aria: 'The two cuts that move the discount most, against the account', trace };
    } });

  /* ── Win/loss: the decided bids since FY24 by product model, against whom, and the losses as recorded ── */
  function wlModel(M) {
    if (typeof wl4Model !== 'function' || typeof wl4Rivals !== 'function') return null;
    const W = wl4Model(M.A, 'all'); if (!W || !W.rate || W.rate.n < 3 || !W.lost || !W.lost.length) return null;
    if (!M.wl || M.wl.n !== W.rate.n || M.wl.w !== W.rate.w) return null;                   /* the slide's own figure, the same model */
    const by = new Map();
    W.dec.forEach(x => { const k = x.mdl || x.fam || '—', g = by.get(k) || { k, fam: x.fam, w: 0, l: 0, wv: 0, lv: 0, lost: [] }; if (x.st === 'won') { g.w++; g.wv += x.v; } else if (x.st === 'lost') { g.l++; g.lv += x.v; g.lost.push(x); } by.set(k, g); });
    const mods = [...by.values()].sort((a, b) => (b.wv + b.lv) - (a.wv + a.lv)), R = wl4Rivals(W);
    return { W, mods, R, rivals: R.rows.filter(r => !r.none && r.k !== '__others'), worst: mods.slice().sort((a, b) => b.lv - a.lv)[0] };
  }
  A.wl = Object.assign({}, V1wl, {
    ins({ M, X }) {
      if (!single(M, X) || typeof r3QKey !== 'function' || typeof r3QName !== 'function') return null;
      const Q = memo(M, 'wl', () => wlModel(M)); if (!Q) return null;
      /* the primary: the decided bids by the fiscal quarter they closed in, won value above, lost below (the tab's hero) */
      const qk = x => r3QKey(x.clT), cur = r3QKey(Q.W.T), k0 = Q.W.firstFY ? Q.W.firstFY * 4 + 1 : Math.min(...Q.W.dec.map(qk)), qs = [];
      for (let k = k0; k <= cur; k++) { const xs = Q.W.dec.filter(x => qk(x) === k), w = xs.filter(x => x.st === 'won'), l = xs.filter(x => x.st === 'lost');
        qs.push({ k, l: r3QName(k), w: w.length, wv: sumV(w, x => x.v), n: l.length, lv: sumV(l, x => x.v) }); }
      if (sumV(qs, q => q.w) !== Q.W.rate.w || sumV(qs, q => q.n) !== Q.W.rate.l) return null;
      return { Q, qs, wide: false, sups: [{ k: 'Decided bids', v: prsN(Q.W.rate.n), d: Q.W.since }, { k: 'Decided bid value', v: prsM(Q.W.rate.wv + Q.W.rate.lv), d: 'Won and lost · same record window' }], basis: `Opportunities and win/loss registers through wl4Model(${M.A}, 'all'): ${Q.W.rate.n} decided bids ${Q.W.since} by the fiscal quarter they closed (r3QKey); no-decision bids left out`,
        trace: [{ shown: prsM(Q.W.rate.wv), label: 'Won', n: Q.W.rate.w, src: 'wl4Model rate.wv' }, { shown: prsM(Q.W.rate.lv), label: 'Lost', n: Q.W.rate.l, src: 'wl4Model rate.lv' }]
          .concat(qs.filter(q => q.w || q.n).map(q => ({ shown: [q.wv ? prsM(q.wv) : '', q.lv ? prsM(q.lv) : ''].filter(Boolean).join(' / '), label: q.l, src: 'wl4Model dec by r3QKey(close date)' })),
          Q.mods.map(g => ({ shown: prsM(g.lv) + ' / ' + prsM(g.wv), label: g.k, n: g.l + ' lost, ' + g.w + ' won', src: 'wl4Model dec grouped by model' }))) };
    },
    lead(ctx) {
      const I = ctx.ins, ui = ctx.ui; if (!I || !I.qs) return V1wl.lead(ctx);
      const m = prsM, W = 600, qs = I.qs, slot = W / qs.length, bw = Math.min(34, slot * .56), mid = 78, hh = 34, max = Math.max(...qs.map(q => Math.max(q.wv, q.lv))) || 1;
      const kids = [ui.sv('line', { class: 'dk2-floor', x1: 0, y1: mid + .5, x2: W, y2: mid + .5 })];
      let fy0 = null;
      qs.forEach((q, i) => {
        const x = i * slot + (slot - bw) / 2, cx = x + bw / 2, hw = q.wv ? Math.max(3, hh * q.wv / max) : 0, hl = q.lv ? Math.max(3, hh * q.lv / max) : 0, g = [ui.sv('rect', { class: 'dk2-hit', x: i * slot, y: 18, width: slot, height: 116 })];
        if (hw) g.push(ui.sv('rect', { x, y: mid - hw, width: bw, height: hw, rx: 3, fill: '#379A8B' }), ui.sv('text', { class: 'ddl-wv', x: cx, y: mid - hw - 6, 'text-anchor': 'middle' }, [m(q.wv)]));
        if (hl) g.push(ui.sv('rect', { x, y: mid + 1, width: bw, height: hl, rx: 3, fill: 'rgba(219,68,75,.84)' }), ui.sv('text', { class: 'ddl-wv', x: cx, y: mid + hl + 16, 'text-anchor': 'middle' }, [m(q.lv)]));
        kids.push(ui.sv('g', { tabindex: '0', role: 'img', 'data-dk2-part': 'Quarter', 'data-dk2-name': q.l, 'data-dk2-v': q.wv + q.lv,
          'aria-label': `${q.l}: ${q.w || q.n ? `won ${q.w}, ${m(q.wv)}; lost ${q.n}, ${m(q.lv)}` : 'no decided bid'}` }, g));
        const fy = q.l.split(' ')[0]; if (fy !== fy0) { fy0 = fy; const x0 = Math.round(i * slot) + .5; kids.push(ui.sv('line', { class: 'dk2-fyt', x1: x0, y1: 112, x2: x0, y2: 138 }), ui.sv('text', { class: 'ddl-fy', x: x0 + 7, y: 134 }, [fy])); }
      });
      const key = ui.el('ul', 'dch-key ddl-key2', [ui.el('li', null, [ui.el('i', null, null, { style: 'background:#379A8B' }), 'Won']), ui.el('li', null, [ui.el('i', null, null, { style: 'background:rgba(219,68,75,.84)' }), 'Lost'])], { 'aria-hidden': 'true' });
      const svg = ui.sv('svg', { class: 'dch-svg ddl-qsvg', viewBox: `0 0 ${W} 140`, width: W, height: 140, role: 'group', 'aria-label': 'Decided bids by quarter closed: won value above the line, lost below' }, kids);
      return { nodes: [ui.el('p', 'dk2-k dch-cap', ['Decided bids by quarter closed', ui.el('span', 'dk2-k-sub', ' · $ won above, lost below')]), svg, key], aria: 'Decided bids by quarter closed', kind: 'ddl-wlq',
        trace: qs.filter(q => q.w || q.n).map(q => ({ shown: [q.wv ? m(q.wv) : '', q.lv ? m(q.lv) : ''].filter(Boolean).join(' / '), label: q.l, src: 'wl4Model dec by r3QKey' })) };
    },
    chart(ctx) {
      const I = ctx.ins, ui = ctx.ui; if (!I || !I.qs) return V1wl.chart(ctx);
      const Q = I.Q, at = ui.at, m = prsM, L = Q.W.lost.length, trace = [];
      /* view 1: by product model, lost to the left and won to the right on one $ scale */
      const mods = Q.mods.slice(0, 5), more = Q.mods.length - mods.length, max = Math.max(...mods.map(g => Math.max(g.wv, g.lv))) || 1, LW = 150, C = LW + (760 - LW) / 2, HALF = (760 - LW) / 2 - 104, RH = 58, Y0 = 70;
      const nodes = [at(ui.cap('By product model', 'decided bids · lost and won, $ and bids' + (more > 0 ? ` · top ${mods.length} of ${Q.mods.length}` : '')), 0, 0),
        at(E(ui, 'p', 'ddl-dv-k2', [E(ui, 'span', null, 'Lost'), E(ui, 'span', null, 'Won')], { 'aria-hidden': 'true' }), C, 40),
        at(E(ui, 'i', 'ddl-dv-ax2', null, { 'aria-hidden': 'true' }), C, Y0 - 8, 1, mods.length * RH)];
      mods.forEach((g, i) => {
        const y = Y0 + i * RH, wl = HALF * g.lv / max, ww = HALF * g.wv / max;
        nodes.push(at(E(ui, 'div', 'ddl-dv-r2', [E(ui, 'span', 'ddl-dv-n2', g.k),
          g.lv ? E(ui, 'i', 'ddl-dv-l', null, { style: `left:${(C - 2 - wl).toFixed(1)}px;width:${wl.toFixed(1)}px` }) : null,
          g.lv ? E(ui, 'b', 'ddl-dv-lv2', [m(g.lv), E(ui, 'small', null, prsPl(g.l, 'bid'))], { style: `right:${(760 - (C - 2 - wl) + 10).toFixed(1)}px`, 'data-dk2-num': g.k + ', lost', 'data-dk2-ctx': prsPl(g.l, 'bid') + ' lost' }) : null,
          g.wv ? E(ui, 'i', 'ddl-dv-w', null, { style: `left:${(C + 2).toFixed(1)}px;width:${ww.toFixed(1)}px` }) : null,
          g.wv ? E(ui, 'b', 'ddl-dv-wv2', [m(g.wv), E(ui, 'small', null, prsPl(g.w, 'bid'))], { style: `left:${(C + 2 + ww + 10).toFixed(1)}px`, 'data-dk2-num': g.k + ', won', 'data-dk2-ctx': prsPl(g.w, 'bid') + ' won' }) : null],
          { tabindex: '0', role: 'img', 'data-dk2-part': 'Model', 'data-dk2-name': g.k, 'data-dk2-value': m(g.lv) + ' lost · ' + m(g.wv) + ' won', 'aria-label': `${g.k}: lost ${g.l}, ${m(g.lv)}; won ${g.w}, ${m(g.wv)}` }), 0, y, 760, RH - 14));
        trace.push({ shown: m(g.lv) + ' / ' + m(g.wv), label: g.k, src: 'wl4Model dec by model' });
      });
      /* view 2: every bid lost, newest first, with the rival named and the reason as recorded */
      const lost = Q.W.lost.slice().sort((a, b) => b.clT - a.clT).slice(0, 5);
      nodes.push(at(ui.cap(lost.length === L ? `The ${prsPl(L, 'bid')} lost` : `The ${lost.length} latest of ${L} bids lost`, 'newest first · the reason as recorded'), 808, 0));
      const ur = at(E(ui, 'ul', 'ddl-reg ddl-reg-l2', null, { 'aria-label': 'The bids lost, newest first' }), 808, 40, 760);
      lost.forEach(x => { const nm = pl4Short(x.n), when = typeof prsMonY === 'function' ? prsMonY(x.clT) : prsDay(x.cl, true);
        ur.append(E(ui, 'li', 'ddl-rr ddl-rr-l2', [E(ui, 'span', 'ddl-c-n', [E(ui, 'b', null, nm), E(ui, 'small', null, [x.mdl, x.rv ? 'vs ' + x.rv : 'no rival named', when].filter(Boolean).join(' · '))]),
          E(ui, 'span', 'ddl-c-q', x.why ? q(x.why) : 'no reason recorded'), E(ui, 'b', 'ddl-c-v', m(x.v), { 'data-dk2-num': nm + ', lost', 'data-dk2-ctx': [x.why, when].filter(Boolean).join(' · ') })],
          { tabindex: '0', 'data-dk2-part': 'Bid', 'data-dk2-name': nm + ', ' + when, 'data-dk2-value': m(x.v), 'aria-label': [nm, x.id, 'lost', x.mdl, x.rv ? 'against ' + x.rv : '', x.why ? 'reason: ' + x.why : 'no reason recorded', when, m(x.v)].filter(Boolean).join(' · ') }));
        trace.push({ shown: m(x.v), label: nm, id: x.id, line: [x.why, x.rv].filter(Boolean).join(' · '), src: 'wl4Model lost' }); });
      nodes.push(ur);
      return { nodes, kind: 'ddl-wl', aria: 'Decided bids by product model, and the bids lost with their recorded reasons', trace };
    } });

  /* ── Installed base: the array field, 1,780 marks in three status groups ── */
  const groupsFromKey = (evin, sel) => {
    const keys = [...evin.querySelectorAll(sel + ' li')].map(l => ({ l: txt(l.querySelector('span')), b: txt(l.querySelector('b')), c: (l.querySelector('i') || {}).style ? l.querySelector('i').style.background : '' })).filter(k => k.l && k.b);
    return keys;
  };
  function fleetGroups(s, evin, ui) {
    const recs = s.__unfxRecords || [], keys = groupsFromKey(evin, '.prs-key'), order = ['ok', 'eol', 'lapsed'], by = {};
    recs.forEach(r => { (by[r.status] = by[r.status] || []).push(r); });
    const G = order.filter(k => by[k] && by[k].length).map((k, i) => { const key = keys[order.indexOf(k)] || keys[i] || {}, [t, sh] = (key.b || '').split(' · ');
      return { k, n: by[k].length, c: by[k][0].color, l: key.l, t, s: sh }; });
    return !G.length || G.some(g => !g.l || ui.clean(g.t).replace(/,/g, '') !== String(g.n)) ? null : G;
  }
  A.fleet = { family: 'metric', tab: ['install-base', 'Fleet'], tabName: 'Install base › Fleet',
    sup: ['Support lapsed', 'End of life by FY28'],
    tiles: { pick: ['install base health', 'raw capacity', 'median age', 'not reporting'], icons: { 'install base health': 'pulse', 'raw capacity': 'stack', 'median age': 'hourglass', 'not reporting': 'signal' } },
    lead: ({ s, evin, ui }) => {
      const G = fleetGroups(s, evin, ui); if (!G) return null;
      return ui.mini.band(G.map(g => ({ v: g.n, c: g.c, l: g.l, t: g.t, s: g.s })), { cap: 'Support status · one native whole', aria: 'Support status: ' + G.map(g => g.l + ' ' + g.t).join(', '), part: 'Status', kind: 'status-band', src: 'native key + native records' });
    },
    chart: ({ s, evin, ui, H }) => {
      const recs = s.__unfxRecords || [], keys = groupsFromKey(evin, '.prs-key'), order = ['ok', 'eol', 'lapsed'];
      const by = {}; recs.forEach(r => { (by[r.status] = by[r.status] || []).push(r); });
      const G = order.filter(k => by[k] && by[k].length).map((k, i) => { const key = keys[order.indexOf(k)] || keys[i] || {}, [t, sh] = (key.b || '').split(' · ');
        return { k, n: by[k].length, c: by[k][0].color, l: key.l, t, s: sh }; });
      if (!G.length || G.some(g => !g.l || ui.clean(g.t).replace(/,/g, '') !== String(g.n))) return null;   /* the key's count is the marks' count */
      const f = ui.field(G, { w: 1568, h: H > 320 ? 300 : 222, top: 76, labTop: 36, gap: 80, pmax: 18, aria: 'Support status, one mark an array: ' + G.map(g => g.l + ' ' + g.t).join(', ') });
      if (!f) return null;
      return { nodes: [ui.at(ui.cap('Support status', 'one mark an array'), 0, 0)].concat(f.nodes), kind: 'array-field', aria: 'Support status, one mark an array',
        trace: G.map(g => ({ shown: g.t, label: g.l, line: g.s, marks: g.n, src: 'native key + native records' })) };
    } };

  /* ── Lifecycle: the runway, every array by when its support ends, in time order from lapsed to later; Today between ── */
  function lcGroups(evin, ui) {
    const svg = evin.querySelector('svg.prs-field'); if (!svg) return null;
    const groups = [...svg.querySelectorAll(':scope > g[data-g]')].map(g => ({ k: g.dataset.g, n: g.children.length, c: g.firstElementChild ? g.firstElementChild.getAttribute('fill') : '#D3CCBF' }));
    const keys = [...evin.querySelectorAll('.prs-key li')].map(l => ({ l: txt(l.querySelector('span')), t: txt(l.querySelector('b')), c: l.querySelector('i') ? l.querySelector('i').style.background : '' }));
    const toRgb = h => { const m = /^#([0-9a-f]{6})$/i.exec(h || ''); if (!m) return h; const v = parseInt(m[1], 16); return `rgb(${v >> 16 & 255},${v >> 8 & 255},${v & 255})`; };
    const byColor = c => keys.find(k => k.c && ui.clean(k.c).replace(/\s/g, '') === ui.clean(c).replace(/\s/g, '')) || null;
    const G = ['past', 'm6', 'y1', 'in'].map(k => groups.find(g => g.k === k)).filter(Boolean).map(g => { const key = byColor(toRgb(g.c)) || {}; return { k: g.k, n: g.n, c: g.c, l: key.l, t: key.t }; });
    return !G.length || G.some(g => !g.l || ui.clean(g.t).replace(/,/g, '') !== String(g.n)) ? null : G;
  }
  A.lc = { family: 'metric', tab: ['install-base', 'Lifecycle'], tabName: 'Install base › Lifecycle',
    sup: ['Within 6 months', 'Hardware ends first'],
    tiles: { pick: ['install base health', 'support coverage', 'systems already lapsed', 'on evergreen'], icons: { 'install base health': 'pulse', 'support coverage': 'shield', 'systems already lapsed': 'lapse', 'on evergreen': 'leaf' } },
    lead: ({ evin, ui }) => {
      const G = lcGroups(evin, ui); if (!G) return null;
      const iPast = G.findIndex(g => g.k === 'past');
      return ui.mini.band(G.map(g => ({ v: g.n, c: g.c, l: g.l, t: g.t })), { cap: 'When support ends · in time order', aria: 'Support ends, in time order: ' + G.map(g => g.l + ' ' + g.t).join(', '), part: 'Window', kind: 'runway-band', today: iPast === 0 && G.length > 1 ? 1 : null, src: 'native key + native field group' });
    },
    chart: ({ evin, ui, H }) => {
      const svg = evin.querySelector('svg.prs-field'); if (!svg) return null;
      const groups = [...svg.querySelectorAll(':scope > g[data-g]')].map(g => ({ k: g.dataset.g, n: g.children.length, c: g.firstElementChild ? g.firstElementChild.getAttribute('fill') : '#D3CCBF' }));
      const keys = [...evin.querySelectorAll('.prs-key li')].map(l => ({ l: txt(l.querySelector('span')), t: txt(l.querySelector('b')), c: l.querySelector('i') ? l.querySelector('i').style.background : '' }));
      const byColor = c => keys.find(k => k.c && ui.clean(k.c).replace(/\s/g, '') === ui.clean(c).replace(/\s/g, '')) || null;
      const toRgb = h => { const m = /^#([0-9a-f]{6})$/i.exec(h || ''); if (!m) return h; const v = parseInt(m[1], 16); return `rgb(${v >> 16 & 255},${v >> 8 & 255},${v & 255})`; };
      const order = ['past', 'm6', 'y1', 'in'];
      const G = order.map(k => groups.find(g => g.k === k)).filter(Boolean).map(g => { const key = byColor(toRgb(g.c)) || {}; return { k: g.k, n: g.n, c: g.c, l: key.l, t: key.t }; });
      if (!G.length || G.some(g => !g.l || ui.clean(g.t).replace(/,/g, '') !== String(g.n))) return null;
      const f = ui.field(G, { w: 1568, h: H > 320 ? 262 : 188, top: 76, labTop: 36, gap: 64, pmax: 18, aria: 'Support ends, one mark an array, in time order: ' + G.map(g => g.l + ' ' + g.t).join(', ') });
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
    lead: ({ evin, ui }) => {
      const row = evin.querySelector(':scope > .prs-row'), k = row && row.querySelector('.prs-row-k'), b = row && row.querySelector('.prs-band');
      if (!k || !b) return null;
      const parts = ui.readBand(b); if (!parts.length || !parts.every(p => /^\d[\d,]*$/.test(p.t))) return null;   /* counts only: the marks below are the breakdown */
      return ui.mini.band(parts, { cap: own(k) + ' · ' + txt(k.querySelector(':scope > em')), aria: own(k), part: 'Fill band', kind: 'capacity-band', src: 'native band part (title)' });
    },
    chart: ({ evin, ui, lead, H }) => {
      const row = evin.querySelector(':scope > .prs-row'), k = row && row.querySelector('.prs-row-k'), b = row && row.querySelector('.prs-band');
      if (!k || !b) return null;
      const parts = ui.readBand(b); if (!parts.length) return null;
      if (parts.every(p => /^\d[\d,]*$/.test(p.t))) {   // the reporting-array field belongs below even when there is no lead chart
        const G = parts.filter(p => p.v > 0).map(p => ({ k: p.l, n: parseInt(p.t.replace(/,/g, ''), 10), c: p.c, l: p.l, t: p.t, s: p.s }));
        const f = G.every(g => g.n > 0) ? ui.field(G, { w: 1568, h: H - 110, top: 76, labTop: 36, gap: 72, pmax: 22, swatch: true, aria: own(k) + ', one mark a reporting array: ' + G.map(g => g.l + ' ' + g.t).join(', ') }) : null;
        if (f) return { nodes: [ui.at(ui.cap(own(k), 'one mark a reporting array'), 0, 0)].concat(f.nodes), kind: 'capacity-field', aria: own(k) + ', one mark a reporting array',
          trace: G.map(g => ({ shown: g.t, label: g.l, line: g.s, marks: g.n, src: 'native band part (title)' })) };
      }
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
    lead: ({ evin, ui }) => {
      const rows = [...evin.querySelectorAll('.prs-esc')], ax = evin.querySelector('.prs-esc-a'); if (!rows.length || !ax) return null;
      const ticks = [...ax.querySelectorAll('i')].map(i => txt(i));
      const R = rows.map(r => { const pill = r.querySelector('.prs-pill'), b = r.querySelector('.prs-esc-t b'); return { name: txt(r.querySelector('.prs-esc-s')), t: txt(b), d: parseFloat(txt(b)), c: pill && pill.style.getPropertyValue('--c'), aria: [txt(pill), txt(r.querySelector('.prs-esc-s')), txt(b)].join(' · ') }; });
      if (R.some(r => !(r.d >= 0) || !r.c)) return null;
      return ui.mini.dots(R, ticks, { cap: 'Open escalations · days open, one dot each', aria: 'Every open escalation by days open, coloured by level', kind: 'escalation-dots', src: 'native escalation row' });
    },
    chart: ({ evin, ui, H }) => {
      const rows = [...evin.querySelectorAll('.prs-esc')], ax = evin.querySelector('.prs-esc-a'); if (!rows.length || !ax) return null;
      const ticks = [...ax.querySelectorAll('i')].map(i => txt(i)), max = parseFloat(ticks[ticks.length - 1]); if (!(max > 0)) return null;
      const R = rows.map(r => { const t = r.querySelector('.prs-esc-t'), b = t && t.querySelector('b'), d = parseFloat(txt(b));
        return { lv: txt(r.querySelector('.prs-pill')), c: (r.querySelector('.prs-pill') || {}).style ? r.querySelector('.prs-pill').style.getPropertyValue('--c') : '', sum: txt(r.querySelector('.prs-esc-s')), t: txt(b), d }; });
      if (R.some(r => !(r.d >= 0) || !r.c)) return null;
      const key = [...evin.querySelectorAll('.prs-key li')].filter(l => txt(l.querySelector('b'))).map(l => ({ l: txt(l.querySelector('span')), b: txt(l.querySelector('b')), c: l.querySelector('i').style.background }));
      const more = txt(evin.querySelector(':scope > p.prs-cap'));
      const half = Math.ceil(R.length / 2), CW = 752, LW = 404, TW = CW - LW - 64, PI = H > 320 ? Math.max(38, Math.min(46, Math.floor((H - 84) / half))) : 38;
      const nodes = [ui.at(ui.cap('Open escalations', 'days open'), 0, 0),
        ui.at(ui.el('ul', 'dk2-key', key.map(k => ui.el('li', null, [ui.el('i', null, null, { style: 'background:' + k.c }), k.l, ui.el('b', null, k.b, { 'data-dk2-num': k.l, 'data-dk2-ctx': 'open escalations' })]))
          .concat(more ? [ui.el('li', null, more)] : [])), 0, 1)];
      nodes[1].style.left = 'auto'; nodes[1].style.right = '0px';
      [R.slice(0, half), R.slice(half)].forEach((col, ci) => {
        const x = ci * (CW + 64), plot = ui.at(ui.el('div', 'dk2-plot', null, { role: 'list', style: `--dk2-pl:${LW}px` }), x, 36, CW, half * PI);
        col.forEach((r, i) => {
          const w = TW * Math.min(r.d, max) / max;
          plot.append(ui.at(ui.el('div', 'dk2-pr', [ui.el('span', 'dk2-pr-s', [ui.el('i', 'dk2-pr-dot', null, { style: 'background:' + r.c, 'aria-hidden': 'true' }), r.sum]),
            ui.el('span', 'dk2-pr-t', [ui.el('i', null, null, { style: `width:${Math.max(4, w).toFixed(1)}px;background:${r.c}` }), ui.el('b', null, r.t, { style: `left:${w.toFixed(1)}px`, 'data-dk2-num': r.sum, 'data-dk2-ctx': r.lv })])],
            { role: 'listitem', tabindex: '0', 'data-dk2-part': 'Escalation', 'data-dk2-name': r.sum + ', ' + r.t, 'data-dk2-value': r.t, 'aria-label': `${r.lv} · ${r.sum} · ${r.t}`, title: `${r.lv} · ${r.sum} · ${r.t}` }), 0, i * PI));
        });
        nodes.push(plot, ui.axis(ticks.map((t, i) => ({ t, x: TW * i / (ticks.length - 1) })), { x: x + LW, top: 36 + half * PI + 8, w: TW }));
      });
      return { nodes, kind: 'escalation-plot', aria: 'Every open escalation by the days it has been open, coloured by its level',
        trace: R.map(r => ({ shown: r.t, label: r.sum, line: r.lv, src: 'native escalation row' })).concat(key.map(k => ({ shown: k.b, label: k.l, src: 'native key' }))).concat(ticks.map(t => ({ shown: t, label: 'axis', src: 'native axis' }))) };
    } };

  /* ── Lifetime value (clvx, 2026-12-10, DEV review pending): the Overview's MODELLED lifetime value in the dch master.
     Native slide facts only: its two native rows (Revenue by realised / contracted / expected; What is left of it: net and
     the four modelled costs, both on the same modelled revenue), its caption (the model's rates, inputs) and its three facts.
     No tab render (no `tab`, so no strip and no idle sandbox), no new figure, no other basis (the CLV tab's Foundation /
     Forever split is on $614M booked, a different whole, and is left to the tab). A row that does not read, or two rows
     that are not one whole, give no chart: the master keeps the native evidence. ── */
  function clvRead(evin, ui) {
    const rows = [...evin.querySelectorAll(':scope > .prs-row')]; if (rows.length !== 2) return null;
    const R = rows.map(r => { const k = r.querySelector('.prs-row-k'), b = r.querySelector('.prs-band'); return { k: own(k), em: txt(k && k.querySelector(':scope > em')), parts: b ? ui.readBand(b) : [] }; });
    if (R.some(r => !r.k || r.parts.length < 2 || r.parts.some(p => !(p.v > 0) || !p.l || !p.t)) || !R[0].em) return null;
    const alpha = c => { const m = /rgba\([^)]*,\s*([\d.]+)\)/.exec(c || ''); return m ? parseFloat(m[1]) : 1; };
    R.forEach(r => r.parts.forEach(p => { if (alpha(p.c) < .2) p.dash = true; }));   /* the native dashed part (Expected): near-clear fill */
    const sum = ps => ps.reduce((t, p) => t + p.v, 0), a = sum(R[0].parts), b = sum(R[1].parts);
    if (!(a > 0) || Math.abs(a - b) / a > .002) return null;                           /* one whole, or no bridge */
    const capEl = evin.querySelector(':scope > .prs-cap'), cap = txt(capEl);
    return { rev: R[0], net: R[1], cap, total: a };
  }
  /* the bridge: modelled revenue (its three native parts stacked) less each modelled cost, in the native order, to Net; one $ scale */
  function clvxFall(V, ui, H, Wd) {
    const el = ui.el, at = ui.at, W = Wd || 1568, n = 2 + V.net.parts.length - 1, slot = W / n, bw = Math.min(176, Math.round(slot * .6)), top = 58, floor = H >= 390 ? 296 : H > 320 ? 250 : 214, ph = floor - top;
    const y = v => ph * v / V.total, netP = V.net.parts[0], costs = V.net.parts.slice(1);
    const nodes = [at(ui.cap('Revenue less modelled costs', 'one $ scale'), 0, 0)], trace = [];
    const col = (i, h, yTop, kids, attrs) => at(el('div', 'clvx-col', kids, attrs), Math.round(i * slot + (slot - bw) / 2), Math.round(yTop), bw, Math.max(3, Math.round(h * 10) / 10));
    const val = (i, yTop, t, name, ctx) => at(el('p', 'clvx-v', t, { 'data-dk2-num': name, 'data-dk2-ctx': ctx }), Math.round(i * slot), Math.round(yTop) - 30, Math.round(slot));
    const lab = (i, name, line) => at(el('p', 'clvx-l', [el('span', null, name), line ? el('em', null, line) : null]), Math.round(i * slot), floor + 12, Math.round(slot));
    /* Revenue composition is the primary chart above. Here it is one starting whole, not a second copy of its parts. */
    const stack = el('div', 'clvx-stack clvx-start', null, { tabindex: '0', role: 'img', title: V.rev.k + ': ' + V.rev.em,
      'aria-label': 'Starting modelled revenue ' + V.rev.em, 'data-dk2-part': 'Revenue', 'data-dk2-name': V.rev.k, 'data-dk2-value': V.rev.em, style: 'background:#006BA2' });
    nodes.push(at(stack, Math.round((slot - bw) / 2), top, bw, ph), val(0, top, V.rev.em, V.rev.k, 'Bridge starting value'), lab(0, 'Model revenue', null));
    trace.push({ shown: V.rev.em, label: V.rev.k, src: 'native revenue whole; parts shown once in primary chart' });
    /* each cost floats from where the previous step left the revenue; Net stands on the floor */
    let level = V.total;
    costs.forEach((p, j) => {
      const i = j + 1, yTop = floor - y(level), h = y(p.v);
      nodes.push(at(el('i', 'clvx-link', null, { 'aria-hidden': 'true' }), Math.round((i - 1) * slot + (slot + bw) / 2), Math.round(yTop), Math.round(slot - bw)));
      nodes.push(col(i, h, yTop, null, { tabindex: '0', role: 'img', title: p.l + ': ' + p.t + (p.s ? ' · ' + p.s : ''), 'aria-label': p.l + ': ' + p.t + (p.s ? ' · ' + p.s : '') + ', modelled', 'data-dk2-part': 'Cost', 'data-dk2-name': p.l, 'data-dk2-value': p.t, style: 'background:' + p.c }));
      nodes.push(val(i, yTop, p.t, p.l, V.net.k + ' · ' + p.s), lab(i, p.l, p.s));
      trace.push({ shown: p.t, label: p.l, line: p.s, src: 'native band part (title)' });
      level -= p.v;
    });
    const iN = n - 1, hN = y(netP.v);
    nodes.push(at(el('i', 'clvx-link', null, { 'aria-hidden': 'true' }), Math.round((iN - 1) * slot + (slot + bw) / 2), Math.round(floor - y(level)), Math.round(slot - bw)));
    nodes.push(col(iN, hN, floor - hN, null, { tabindex: '0', role: 'img', title: netP.l + ': ' + netP.t + (netP.s ? ' · ' + netP.s : ''), 'aria-label': netP.l + ': ' + netP.t + (netP.s ? ' · ' + netP.s : ''), 'data-dk2-part': 'Net', 'data-dk2-name': netP.l, 'data-dk2-value': netP.t, style: 'background:' + netP.c }));
    // Intrinsic chart endpoint labels make the bridge self-contained; this is not a second net/composition exhibit.
    nodes.push(val(iN, floor - hN, netP.t, netP.l, 'Bridge ending value'), lab(iN, netP.l, null));
    trace.push({ shown: netP.t, label: netP.l, line: netP.s, src: 'native band part (title)' });
    nodes.push(at(el('i', 'clvx-floor', null, { 'aria-hidden': 'true' }), 0, floor, W));
    if (V.cap) {
      const inputs = V.cap.replace(/^Costs are modelled, not booked:\s*/i, 'Model inputs · ').replace(/gross margin\s+[\d.]+%\s*·\s*/i, '').replace(/\s*·\s*overhead\s+[\d.]+%\s*$/i, '');   // overhead's exact share is already labelled on its cost column
      const horizon = typeof fiscalYearOf === 'function' && typeof TODAY !== 'undefined'
        ? 'Model periods · contract terms and remaining useful life; retention cost through FY' + String(fiscalYearOf(TODAY) + 4).slice(-2) : null;
      nodes.push(at(el('p', 'clvx-note', [inputs, horizon ? el('br') : null, horizon]), 0, floor + 56, W));
      trace.push({ shown: inputs, raw: V.cap, label: 'model inputs', src: 'native caption (.prs-cap), qualification printed once beneath primary' });
      if (horizon) trace.push({ shown: horizon, label: 'model periods', src: 'native lifetimeValue: contract terms; USEFUL_LIFE_YEARS - age; endFy = fiscalYearOf(TODAY) + 4' });
    }
    return { nodes, kind: 'clvx-bridge', aria: V.rev.k + ' ' + V.rev.em + ' less ' + costs.map(p => p.l + ' ' + p.t).join(', ') + ' leaves ' + netP.l + ' ' + netP.t + '; costs are modelled', trace };
  }
  A.ltv = { family: 'metric', tabName: 'Financials › CLV', chartLabel: 'Revenue less modelled costs',
    ins({ M, s, facts }) {
      const evin = s.querySelector(':scope > .prs-ev > .prs-ev-in'), ui = window.__dk2 && window.__dk2.ui;
      const V = evin && ui ? clvRead(evin, ui) : null, fig = s.__unfxFigure;
      if (!V || !fig || V.net.parts[0].t !== fig.t) return null;                        /* the figure is the native Net part */
      const IC = { 'paid back': 'flag', 'renewal rate, modelled': 'cycle', 'win rate': 'won' };
      const tiles = facts.map(f => ({ k: txt(f.querySelector('dt')), v: txt(f.querySelector('dd')), s: txt(f.querySelector('small')) || null })).filter(t => t.k && t.v).slice(0, 4)
        .map(t => Object.assign(t, { rawContext: t.s, s: t.k.toLowerCase() === 'renewal rate, modelled' ? 'Modelled support retention' : t.s, icon: IC[t.k.toLowerCase()] || 'avg' }));
      const capHead = V.cap ? V.cap.split(':')[0] : '', L = M.ltv;
      if (V.net.parts[0].s) tiles.push({ k: 'Net share', v: V.net.parts[0].s, s: 'Of modelled lifetime revenue', icon: 'avg' });
      if (L && L.rates && Number.isFinite(L.rates.gm)) tiles.push({ k: 'Model gross margin', v: prsP(L.rates.gm / 100), s: 'Model input · not booked margin', icon: 'tag' });
      return { V, sups: [{ k: 'Model revenue', v: V.rev.em, d: 'Realised, contracted and expected' }].concat(L && L.rank ? [{ k: 'Account rank', v: prsN(L.rank) + ' of ' + prsN(L.of), d: 'Native model · operating accounts' }] : []),
        big: capHead ? { label: bigLabelOf(s), value: fig.t + (fig.u ? ' ' + fig.u : ''), foot: capHead } : null, basis: 'Overview lifetime value, a model (native slide M.ltv = lifetimeValue): ' + V.rev.k + ' ' + V.rev.em + ' = ' + V.rev.parts.map(p => p.l + ' ' + p.t).join(' + ') + '; ' + V.net.k + ' = ' + V.net.parts.map(p => p.l + ' ' + p.t).join(' + ') + ' on the same revenue; rates are model inputs',
        tiles, tilesAria: 'the slide’s own facts',
        trace: [{ shown: V.rev.em, label: V.rev.k, src: 'native row key (em)' }].concat(tiles.map(t => ({ shown: t.v, label: t.k, line: t.s, src: 'native fact' }))) };
    },
    lead({ ins, evin, ui }) {
      const V = (ins && ins.V) || clvRead(evin, ui); if (!V) return null;
      return ui.mini.band(V.rev.parts, { cap: 'Model revenue composition', aria: 'Modelled revenue: ' + V.rev.parts.map(p => p.l + ' ' + p.t).join(', '), part: 'Revenue', kind: 'clvx-revenue', src: 'native revenue band part (title)' });
    },
    chart({ ins, evin, ui, H }) {
      const V = (ins && ins.V) || clvRead(evin, ui); return V ? clvxFall(V, ui, H) : null;
    } };
  /* the figure's label from the native basis, as the master says it (bigLabel): "Modelled lifetime value · net of cost" */
  function bigLabelOf(s) {
    const b = txt(s.querySelector(':scope > .unfx-primary .unfx-basis'));
    return span(b.replace(/\s*\((?:\$|%)\)/g, ''));
  }

  /* Required three-zone exhibit (2026-12-10): the primary NUMBER + genuine PRIMARY VISUAL + 1–2 supports always
     lead. All native page KPIs are accounted for in the header/row, with explicit periods/populations. The bottom adds
     different native evidence. Never solve repetition by deleting the required primary visual. */
  /* iz3 · Installed base: one headline + compact native primary, all other page KPIs, then distinct native evidence.
     DRAFT: insert inside the adapter IIFE, immediately before HIERARCHY; parent removes the old IB primaryOnly/tiles
     policies. No native host/tab edits. Full single-account forms only; unsupported populations retain the old adapter. */
  const iz3Old = { fleet: A.fleet, lc: A.lc, cp: A.cp }, iz3Memo = new WeakMap();
  const iz3N = v => typeof prsN === 'function' ? prsN(v) : String(v);
  const iz3Money = v => typeof prsMB === 'function' ? prsMB(v) : fmtMoney(v);
  const iz3Cap = v => typeof r3cpPB === 'function' ? r3cpPB(v) : ib7TB(v);
  const iz3Key = v => clean(v).toLowerCase();
  const iz3Number = v => Number(clean(v).replace(/,/g, ''));
  function iz3Cache(M, k, build) {
    let c = iz3Memo.get(M); if (!c) iz3Memo.set(M, c = {});
    if (!Object.prototype.hasOwnProperty.call(c, k)) c[k] = build();
    return c[k];
  }
  function iz3Native(M, fn) {
    const a = state.accountId, s = state.scopeId;
    try { state.accountId = M.A; state.scopeId = M.A; return fn({ ids: [M.A] }); }
    finally { state.accountId = a; state.scopeId = s; }
  }
  function iz3Strip(M, id) {
    return iz3Cache(M, 'strip-' + id, () => {
      if (!window.__dk2 || typeof window.__dk2.strip !== 'function') return null;
      const S = iz3Native(M, () => window.__dk2.strip(id));
      return S && !S.err && S.cells && S.cells.length ? S : null;
    });
  }
  const iz3Cell = (S, k) => S.cells.find(c => iz3Key(c.k) === iz3Key(k));
  const iz3Icons = { 'install base health': 'pulse', 'raw capacity': 'stack', 'median age': 'hourglass',
    'not reporting': 'signal', 'support coverage': 'shield', 'systems already lapsed': 'lapse', 'on evergreen': 'leaf',
    'run-out, 12 months': 'hourglass', 'array load': 'gauge', 'usable capacity free': 'box', 'filling up': 'stack' };
  function iz3Tile(c, shown) {
    /* The visible context is ownership-aware; exact native text remains on the value's tooltip and in trace metadata.
       vNode is supported by the existing tilesFrom contract; no rewritten native label/value or guessed KPI. */
    const vNode = document.createElement('p'); vNode.textContent = c.v;
    vNode.title = [c.k + ': ' + c.v, c.s, c.tip].filter(Boolean).join(' · ');
    vNode.dataset.iz3NativeContext = c.s || ''; vNode.dataset.iz3NativeLabel = c.k;
    return { k: c.k, v: c.v, vNode, s: shown == null ? c.s || '' : shown, icon: iz3Icons[iz3Key(c.k)] || 'avg',
      native: { k: c.k, v: c.v, s: c.s || '', tip: c.tip || '' } };
  }
  function iz3Tiles(S, omit, context) {
    return S.cells.filter(c => !omit.includes(iz3Key(c.k))).map(c => iz3Tile(c, context ? context(c) : c.s));
  }
  const iz3StripTrace = (S, primary) => S.cells.map(c => ({ shown: c.v, label: c.k, line: c.s || '',
    tooltip: c.tip || '', home: iz3Key(c.k) === iz3Key(primary) ? 'hero' : 'secondary KPI', src: 'full native page KPI strip' }));
  function iz3Groups(recs, key, label, value) {
    const m = new Map();
    recs.forEach(r => { const k = key(r); if (k == null || k === '') return;
      let g = m.get(k); if (!g) m.set(k, g = { k, name: label(k), n: 0, v: 0, records: [] });
      g.n++; g.v += value ? value(r) : 1; g.records.push(r);
    });
    return [...m.values()];
  }
  function iz3Meta(name, value, detail, part) {
    return { tabindex: '0', role: 'group', title: [name + ': ' + value, detail].filter(Boolean).join(' · '),
      'aria-label': [name + ': ' + value, detail].filter(Boolean).join(' · '), 'data-dk2-part': part || 'Native group',
      'data-dk2-name': name, 'data-dk2-value': value };
  }
  function iz3Quant(ui, rows, o) {
    if (!rows.length) return null;
    const columns = o.columns || (rows.length > 8 ? 2 : 1), per = Math.ceil(rows.length / columns),
      gap = 28, cw = (o.w - gap * (columns - 1)) / columns, max = Math.max(1, ...rows.map(r => r.v)),
      rh = Math.min(52, 304 / per), lw = Math.min(o.labelW || 168, cw * .36), vw = o.valueW || 100,
      bw = Math.max(24, cw - lw - vw - 22), size = columns > 1 ? 16 : 18;
    const host = ui.at(ui.el('div', 'iz3-quant', null, { role: 'group', 'aria-label': o.caption,
      style: 'height:308px' }), o.x || 0, 42, o.w, 308);
    rows.forEach((r, i) => {
      const col = Math.floor(i / per), row = i % per, fig = o.format ? o.format(r.v) : iz3N(r.v), detail = r.detail || o.unit,
        li = ui.el('div', 'iz3-quant-row', null, Object.assign(iz3Meta(r.name, fig, detail, o.part), {
          style: `position:absolute;left:${col * (cw + gap)}px;top:${row * rh}px;width:${cw}px;height:${rh}px;display:grid;grid-template-columns:${lw}px ${bw}px 1fr;gap:10px;align-items:center;border-top:1px solid var(--dk2-rule);font:${size}px/20px var(--prs-sans);color:var(--dk2-ink)` }));
      li.append(ui.el('span', null, r.name, { style: 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis' }),
        ui.el('span', null, ui.el('i', null, null, { style: `display:block;width:${(bw * r.v / max).toFixed(2)}px;height:14px;border-radius:7px;background:linear-gradient(90deg,#2B7FD9,#7DBBF2)` }), { 'aria-hidden': 'true' }),
        ui.el('b', null, fig, { 'data-dk2-num': r.name, 'data-dk2-ctx': detail || '', style: 'font-weight:500;white-space:nowrap;text-align:right;font-variant-numeric:tabular-nums' }));
      host.append(li);
    });
    return { nodes: [ui.at(ui.cap(o.caption, o.unit), o.x || 0, 0), host], trace: rows.map(r => ({ shown: o.format ? o.format(r.v) : iz3N(r.v), label: r.name, n: r.n, src: o.src })) };
  }
  function iz3Register(ui, rows, o) {
    if (!rows.length) return null;
    const columns = rows.length > 8 ? 2 : 1, per = Math.ceil(rows.length / columns), gap = 30, cw = (o.w - gap * (columns - 1)) / columns,
      rh = Math.min(46, 304 / per), nodes = [ui.at(ui.cap(o.caption, o.sub), o.x || 0, 0)];
    for (let j = 0; j < columns; j++) {
      const list = ui.reg(rows.slice(j * per, (j + 1) * per), { x: (o.x || 0) + j * (cw + gap), top: 42, w: cw, aria: o.caption, part: o.part || 'Model' });
      [...list.children].forEach((li, i) => {
        const r = rows[j * per + i]; li.style.height = rh + 'px'; li.title = [r.name, r.fig, r.sub, r.figSub, r.ctx].filter(Boolean).join(' · ');
        const label = li.querySelector(':scope > span'), figure = li.querySelector(':scope > b');
        if (label) { label.style.fontSize = '17px'; label.style.lineHeight = '21px'; }
        if (figure) { figure.style.fontSize = '17px'; figure.style.lineHeight = '21px'; }
      });
      nodes.push(list);
    }
    return { nodes, trace: rows.map(r => ({ shown: r.fig, label: r.name, line: r.ctx || '', src: o.src })) };
  }

  A.fleet = Object.assign({}, iz3Old.fleet, {
    ins({ M, X }) {
      if (!single(M, X) || !M.fleet || typeof r3flModel !== 'function' || typeof r3FamOf !== 'function') return null;
      return iz3Cache(M, 'fleet', () => {
        const F = iz3Native(M, r3flModel), S = iz3Strip(M, 'fleet'); if (!S || !F || !F.recs.length) return null;
        const primary = iz3Cell(S, 'systems in service');
        if (!primary || iz3Number(primary.v) !== M.fleet.n || F.recs.length !== M.fleet.n) return null;
        const fm = /([\d,]+) families\s*·\s*([\d,]+) models/i.exec(primary.s); if (!fm) return null;
        const models = iz3Groups(F.recs, r => r.s.model, k => k, r => r.tb).map(g => Object.assign(g, {
          f: r3FamOf(g.k), p: (R3FL_PROD.find(p => p[1](r3FamOf(g.k))) || ['Other'])[0]
        })).sort((a, b) => b.n - a.n || b.v - a.v);
        const families = iz3Groups(F.recs, r => r3FamOf(r.s.model), k => k).sort((a, b) => b.n - a.n);
        return { F, S, models, families,
          big: { label: 'Arrays installed', value: primary.v, foot: 'Systems register · installed today' },
          sups: [{ k: 'Product families', v: fm[1], d: 'Native systems-in-service KPI' }, { k: 'Models', v: fm[2], d: 'Native systems-in-service KPI' }],
          tiles: iz3Tiles(S, ['systems in service']), kpiSource: S.cells.map(c => c.k), kpiOmitted: [primary.k],
          claim: ['The installed footprint by support status, with its family and model mix below.'],
          basis: 'r3flModel installed-date records; matches full native systems-in-service KPI. Not reporting below is the native KPI: phoning_home plus a capacity reading, not M.fleet.dark.',
          trace: iz3StripTrace(S, primary.k).concat([{ shown: fm[1], label: 'Product families', src: 'native systems-in-service KPI caption' }, { shown: fm[2], label: 'Models', src: 'native systems-in-service KPI caption' }]) };
      });
    },
    lead(ctx) { return iz3Old.fleet.lead(ctx); },
    chart(ctx) {
      const I = ctx.ins, ui = ctx.ui; if (!I) return iz3Old.fleet.chart(ctx);
      const left = iz3Quant(ui, I.families.map(g => ({ name: g.name, n: g.n, v: g.n, detail: 'Installed arrays · native r3FamOf(model)' })), {
        x: 0, w: 620, caption: 'Installed arrays by family', unit: 'arrays · one count scale', src: 'r3flMix native grouping: r3FamOf(s.model)' });
      const right = iz3Register(ui, I.models.map(g => ({ name: g.name, fig: iz3N(g.n), figSub: iz3Cap(g.v), num: g.name,
        ctx: `${g.p} · ${g.f} · ${iz3N(g.n)} installed arrays · ${iz3Cap(g.v)} raw capacity` })), {
        x: 704, w: 864, caption: 'Every installed model', sub: 'arrays · raw capacity', src: 'r3flMix native model records: count and sum(raw_tb)' });
      if (!left || !right) return null;
      return { nodes: left.nodes.concat(right.nodes), kind: 'iz3-family-model', aria: 'Installed arrays by family, and every model with its array count and raw capacity', trace: left.trace.concat(right.trace) };
    }
  });

  A.lc = Object.assign({}, iz3Old.lc, {
    ins({ M, X }) {
      if (!single(M, X) || !M.lc || typeof r3lcModel !== 'function') return null;
      return iz3Cache(M, 'lc', () => {
        const L = iz3Native(M, r3lcModel), S = iz3Strip(M, 'lc'); if (!S || !L || !L.recs.length) return null;
        const due = L.recs.filter(r => r.due12), hardware = L.recs.filter(r => r.st === 'hw'), primary = iz3Cell(S, 'systems ending support, next 12 mo');
        if (!primary || iz3Number(primary.v) !== M.lc.y1 || due.length !== M.lc.y1 || hardware.length !== M.lc.hw) return null;
        const last = Math.max(L.tq + 3, ...due.map(r => r.q)), qs = [];
        for (let k = L.tq; k <= last; k++) { const a = due.filter(r => r.q === k); qs.push({ k, q: r3flQl(k), v: a.length,
          ro: iz3N(a.length), tick: 'Q' + ((k & 3) + 1), fy: r3lcFy(k >> 2), c: '#006BA2', aria: `${r3flQl(k)}: ${iz3N(a.length)} arrays ending support within the next 12 months` }); }
        if (qs.reduce((t, q) => t + q.v, 0) !== due.length) return null;
        const bought = iz3Groups(L.recs, r => r.k4.bought, k => k.slice(1)).sort((a, b) => a.k.localeCompare(b.k));
        const eol = iz3Groups(L.recs, r => r.k4.eol, k => k === 'none' ? 'Not set' : 'FY' + k.slice(1)).sort((a, b) => a.k === 'none' ? 1 : b.k === 'none' ? -1 : Number(a.k.slice(1)) - Number(b.k.slice(1)));
        const tiles = iz3Tiles(S, ['systems ending support, next 12 mo'], c => iz3Key(c.k) === 'support coverage'
          ? (c.s || '').split(' · ').filter(t => !/\bending in 12 months\b|\blapsed\b/i.test(t)).join(' · ') : c.s);
        return { L, S, qs, bought, eol, big: { label: 'Arrays ending support · next 12 months', value: primary.v, foot: 'Non-lapsed contracts · from today' },
          sups: [{ k: 'Support ARR due', v: iz3Money(M.lc.a12), d: 'These next-12-month support records' },
            { k: 'Hardware ends first', v: iz3N(hardware.length), d: 'All non-lapsed records · all horizons' }], tiles,
          kpiSource: S.cells.map(c => c.k), kpiOmitted: [primary.k],
          claim: ['Support ending ahead by fiscal quarter, with purchase-year and model end-of-life cohorts below.'],
          basis: 'r3lcModel due12 (non-lapsed, native Within 6 months or 6–12 months); quarter of native contract end. a12 is exactly M.lc.a12. Hardware-first is all st=hw records, not only due12. Purchase/EOL cohorts cover all contract-bearing records, including lapsed.',
          trace: iz3StripTrace(S, primary.k).concat([{ shown: iz3Money(M.lc.a12), label: 'Support ARR due', src: 'M.lc.a12: sum native r3lcModel arr where due12' },
            { shown: iz3N(hardware.length), label: 'Hardware ends first', population: 'all non-lapsed contract-bearing arrays', src: 'r3lcModel st=hw (= M.lc.hw)' }]) };
      });
    },
    lead(ctx) {
      if (!ctx.ins) return iz3Old.lc.lead(ctx);
      return ctx.ui.mini.bars(ctx.ins.qs, { cap: 'Due within 12 months · by fiscal quarter', aria: 'Future support ends by fiscal quarter, native due12 population only',
        part: 'Support-end quarter', kind: 'iz3-future-due', src: 'r3lcModel due12 grouped by native q', bw: 34 });
    },
    chart(ctx) {
      const I = ctx.ins, ui = ctx.ui; if (!I) return iz3Old.lc.chart(ctx);
      const a = iz3Quant(ui, I.bought.map(g => ({ name: g.name, v: g.n, n: g.n, detail: 'Contract-bearing arrays · native purchase-year cohort' })), {
        x: 0, w: 736, caption: 'When each system was bought', unit: 'arrays · installed calendar year', labelW: 106, src: 'R3LC_Q bought: r3lcModel recs k4.bought' });
      const b = iz3Quant(ui, I.eol.map(g => ({ name: g.name, v: g.n, n: g.n, detail: 'Contract-bearing arrays · model end-of-life fiscal year on record' })), {
        x: 832, w: 736, caption: 'When each model reaches end of life', unit: 'arrays · model EOL fiscal year', labelW: 106, src: 'R3LC_Q eol: r3lcModel recs k4.eol; none = Not set' });
      if (!a && !b) return null;
      return { nodes: (a ? a.nodes : []).concat(b ? b.nodes : []), kind: 'iz3-purchase-eol-cohorts', aria: 'All contract-bearing arrays grouped by purchase calendar year and model end-of-life fiscal year; separate count scales', trace: (a ? a.trace : []).concat(b ? b.trace : []) };
    }
  });

  A.cp = Object.assign({}, iz3Old.cp, {
    ins({ M, X, facts }) {
      if (!single(M, X) || !M.cp || typeof r3cpModel !== 'function' || typeof r3BkPl !== 'function') return null;
      return iz3Cache(M, 'cp', () => {
        const C = iz3Native(M, r3cpModel), S = iz3Strip(M, 'cp'); if (!S || !C || !C.recs.length || C.recs.length !== M.cp.rep) return null;
        const primary = iz3Cell(S, 'Capacity in use'); if (!primary || !/^\d.*%$/.test(primary.v) || !/raw-capacity weighted/i.test(primary.s || '')) return null;
        const lines = iz3Groups(C.recs.filter(c => c.usable > 0), c => r3BkPl(c.model), k => k, c => c.usable)
          .map(g => Object.assign(g, { family: (R3CPF.find(f => f[1](g.k)) || ['Other'])[0] })).sort((a, b) => b.v - a.v);
        const drr = iz3Groups(C.recs.filter(c => c.usable > 0), c => c.model, k => k).map(g => {
          const known = g.records.map(c => c.drr).filter(v => v != null); return Object.assign(g, {
            known: known.length, mean: known.length ? known.reduce((t, v) => t + v, 0) / known.length : null,
            family: (R3CPF.find(f => f[1](r3BkPl(g.k))) || ['Other'])[0], line: r3BkPl(g.k)
          });
        }).sort((a, b) => a.name.localeCompare(b.name));
        const tiles = iz3Tiles(S, ['capacity in use'], c => iz3Key(c.k) === 'usable capacity free' ? 'On reporting arrays'
          : iz3Key(c.k) === 'run-out, 12 months' ? 'Modelled projection · next 12 months'
          : iz3Key(c.k) === 'array load' ? 'Controller peak above 90%' : c.s);
        const filling = (facts || []).find(f => iz3Key(txt(f.querySelector('dt'))) === 'filling up');
        if (filling) tiles.push(iz3Tile({ k: txt(filling.querySelector('dt')), v: txt(filling.querySelector('dd')), s: txt(filling.querySelector('small')) }));
        return { C, S, lines, drr, big: { label: primary.k + ' · raw-capacity weighted', value: primary.v, foot: 'Native page KPI · raw-weighted telemetry' },
          sups: [{ k: 'Reporting raw capacity', v: iz3Cap(C.rawT), d: 'r3cpModel reporting arrays' }, { k: 'Reporting usable capacity', v: iz3Cap(C.useT), d: 'r3cpModel reporting arrays' }], tiles,
          kpiSource: S.cells.map(c => c.k), kpiOmitted: [primary.k],
          claim: ['Reporting fill bands above, with the product-capacity mix and native data-reduction evidence below.'],
          basis: 'Primary = exact full native Capacity in use KPI: live arrays with used_pct and positive raw_tb, raw-TB weighted (ibHealthCalc). NOT M.cp.fill / usable-weighted. Compact fill counts = M.cp.bands on r3cpModel reporting arrays. Supports = C.rawT/useT. Product tree excludes nonpositive usable, as native r3cpModels; data reduction is native per-model unweighted mean of recorded drr.',
          trace: iz3StripTrace(S, primary.k).concat([{ shown: iz3Cap(C.rawT), label: 'Reporting raw capacity', src: 'r3cpModel rawT' },
            { shown: iz3Cap(C.useT), label: 'Reporting usable capacity', src: 'r3cpModel useT' }], filling ? [{ shown: txt(filling.querySelector('dd')), label: 'Filling up', line: txt(filling.querySelector('small')), src: 'native Present fact: reporting arrays with positive 30-day util_change_30d' }] : []) };
      });
    },
    lead(ctx) { return iz3Old.cp.lead(ctx); },
    chart(ctx) {
      const I = ctx.ins, ui = ctx.ui; if (!I) return iz3Old.cp.chart(ctx);
      const a = iz3Quant(ui, I.lines.map(g => ({ name: g.name, v: g.v, n: g.n, detail: `${g.family} · ${iz3N(g.n)} reporting arrays · usable capacity` })), {
        x: 0, w: 736, caption: 'Usable capacity by product line', unit: 'reporting arrays · one capacity scale', valueW: 116,
        format: iz3Cap, src: 'r3cpModels native family → r3BkPl(model) → model tree; sum usable' });
      const b = iz3Register(ui, I.drr.map(g => ({ name: g.name, fig: g.mean == null ? '—' : g.mean.toFixed(1) + '×', num: 'Data reduction · ' + g.name,
        ctx: `${g.family} · ${g.line} · ${iz3N(g.known)} of ${iz3N(g.n)} reporting arrays with a recorded data-reduction ratio · unweighted mean` })), {
        x: 832, w: 736, caption: 'Data reduction by model', sub: 'mean recorded ratio · not capacity fill', src: 'r3cpModels native agg mean(drr), non-null readings; per-model reporting arrays' });
      if (!a && !b) return null;
      return { nodes: (a ? a.nodes : []).concat(b ? b.nodes : []), kind: 'iz3-product-capacity-data-reduction',
        aria: 'Usable capacity by native product line, and every model’s mean recorded data-reduction ratio; distinct capacity and ratio measures, no shared axis', trace: (a ? a.trace : []).concat(b ? b.trace : []) };
    }
  });

  /* Service · three-zone Present adapter only (sv3, 2026-12-10).
     Insert inside dk2-adapters' existing IIFE, before HIERARCHY. No renderer/data import.
     Bounded formulas from R5-109 r3_cs.js: Model, QStats, Kpis, Mekko, Ledger and ChartQ.
     Deliberately reads this host's CURRENT fictional workbook and its as-of, NOT R5's thinned data.
     Native eligibility, thin-account fallback, customer gating and footer/drill remain owned by Present.
     The model contains categorical/aggregate evidence only: no case subjects, owners or escalation summaries. */
  const sv3Day = 864e5;
  const sv3Sev = [
    { n: 1, l: 'Severity 1', c: '#DB444B' },
    { n: 2, l: 'Severity 2', c: '#EBB434' },
    { n: 3, l: 'Severity 3', c: '#758D99' },
    { n: 4, l: 'Severity 4', c: '#B4C3CD' }
  ];
  const sv3Cats = ['HW', 'Networking', 'SW', 'Rest', 'SW Upgrade', 'HW Upgrade'];
  const sv3Promise = { 1: 15, 2: 30, 3: 60, 4: 120 };
  const sv3Yes = v => v === true || v === 1 || v === 'true' || v === 'TRUE';
  const sv3Num = v => v == null || v === '' || !Number.isFinite(+v) ? null : +v;
  const sv3Med = xs => {
    const a = xs.filter(v => v != null && Number.isFinite(v)).sort((p, q) => p - q), m = a.length >> 1;
    return !a.length ? null : a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
  };
  const sv3Fq = ms => {
    const d = new Date(ms), y = d.getUTCFullYear(), m = d.getUTCMonth();
    return (m >= 1 ? y + 1 : y) * 4 + Math.floor(((m + 11) % 12) / 3);
  };
  const sv3Qs = k => Date.UTC((k >> 2) - 1, 1 + 3 * (k & 3), 1);
  const sv3Ql = k => 'FY' + String(k >> 2).slice(-2) + ' Q' + ((k & 3) + 1);
  // EXACT r3csKind rules/order. The current register has no category field; no private text escapes this function.
  const sv3Kind = subj => {
    const s = String(subj || '').replace(/CH\d\.\w+\d?/g, '…').replace(/\s*\[\d+\]/, '');
    return /drive|\bfan\b|power supply|temperature|fabric module|ssd wear|memory controller/i.test(s) ? 'HW'
      : /ethernet|unable to connect/i.test(s) ? 'Networking'
      : /performance|latency/i.test(s) ? 'Rest'
      : /upgrade/i.test(s) ? 'SW Upgrade' : 'SW';
  };
  function sv3Model(M) {
    if (!M || !M.A || M.port || !M.svc || typeof forAccount !== 'function' || typeof D === 'undefined') return null;
    const T = Date.parse(String(D.meta && D.meta.today || M.T || ''));
    if (!Number.isFinite(T)) return null; // never substitute the machine's current clock
    const raw = forAccount('cases', M.A), sys = forAccount('systems', M.A), esc = forAccount('escalations', M.A);
    if (!Array.isArray(raw) || !raw.length || !Array.isArray(sys) || !Array.isArray(esc)) return null;
    const C = raw.map(c => {
      const t = Date.parse(String(c.created || '')), sev = ['Sev 1', 'Sev 2', 'Sev 3', 'Sev 4'].indexOf(String(c.severity || '')) + 1;
      const fr = sv3Num(c.first_response_mins), promise = sv3Promise[sev], slaK = c.met_first_response_sla != null;
      return { t, q: Number.isFinite(t) ? sv3Fq(t) : null, open: !!c.open, sev,
        cust: c.origin === 'Reactive', age: Number.isFinite(t) && c.open ? Math.round((T - t) / sv3Day) : null,
        kind: sv3Kind(c.subject), fr, ttc: sv3Num(c.time_to_close_days), slaK,
        // r3csModel.kept: recorded SLA eligibility; recompute from actual minutes where available.
        sla: slaK && fr != null && promise ? fr <= promise : sv3Yes(c.met_first_response_sla) };
    });
    // Unknown severities cannot be silently dropped from a whole-open-queue chart. Keep native fallback instead.
    if (C.some(c => !c.sev || !Number.isFinite(c.t))) return null;
    const E = esc.map(e => {
      const t = Date.parse(String(e.opened || ''));
      return { t, q: Number.isFinite(t) ? sv3Fq(t) : null, active: sv3Yes(e.active), kind: sv3Kind(e.summary) };
    });
    const open = C.filter(c => c.open), qNow = sv3Fq(T), last = qNow - 1, inst = sys
      .map(s => Date.parse(String(s.installed || ''))).filter(Number.isFinite);
    const arrays = inst.filter(t => t < Math.min(sv3Qs(last + 1), T + sv3Day)).length;
    const xs = C.filter(c => c.q === last), cu = xs.filter(c => c.cust), sl = cu.filter(c => c.slaK);
    // Missing timing observations are not coerced into zero; valid workbook numbers match R5's definition.
    const ttc = sv3Med(cu.filter(c => !c.open).map(c => c.ttc));
    const Q = Array.from({ length: 8 }, (_, i) => qNow - 7 + i);
    const recent = C.filter(c => c.q < qNow && c.q >= qNow - 4);
    const cats = sv3Cats.map(k => {
      const op = open.filter(c => c.kind === k), rec = recent.filter(c => c.kind === k);
      return { k, open: op.length, age: sv3Med(op.map(c => c.age)), n: rec.length,
        p1: rec.filter(c => c.sev === 1).length,
        esc: E.filter(e => e.kind === k && e.q < qNow && e.q >= qNow - 4).length };
    });
    const quarters = Q.map(k => {
      const x = C.filter(c => c.q === k);
      return { k, n: x.length, open: x.filter(c => c.open).length, now: k === qNow };
    });
    return { T, asof: String(D.meta && D.meta.today || M.T).slice(0, 10), C, open, E, qNow, last, arrays,
      lastN: xs.length, per: arrays ? xs.length / arrays : null, sla: sl.length ? sl.filter(c => c.sla).length / sl.length : null,
      slaN: sl.length, timingN: cu.filter(c => !c.open && c.ttc != null).length, ttc,
      escalationOpen: E.filter(e => e.active).length, customerOpen: open.filter(c => c.cust).length,
      severities: sv3Sev.map(s => Object.assign({}, s, { nOpen: open.filter(c => c.sev === s.n).length,
        customer: open.filter(c => c.sev === s.n && c.cust).length })), cats, quarters,
      recentLabel: sv3Ql(qNow - 4) + '–' + sv3Ql(qNow - 1), quarterLabel: sv3Ql(Q[0]) + '–' + sv3Ql(Q[7]) };
  }
  function sv3Ins({ M }) {
    const V = sv3Model(M); if (!V) return null;
    const q = sv3Ql(V.last), tiles = [
      { k: 'Cases opened', v: prsN(V.lastN), s: q + ' · last full quarter', icon: 'inbox' },
      { k: 'Cases per array', v: V.per == null ? '—' : V.per.toFixed(2),
        s: q + ' · ' + (V.arrays ? prsN(V.arrays) + ' installed arrays' : 'No installed-array dates'), icon: 'server' },
      { k: 'First response in SLA', v: V.sla == null ? '—' : prsP(V.sla),
        s: q + ' · ' + (V.slaN ? 'Customer cases · n=' + prsN(V.slaN) : 'No recorded customer SLA observations'), icon: 'clock' },
      { k: 'Median time to close', v: V.ttc == null ? '—' : V.ttc.toFixed(1) + ' days',
        s: q + ' · ' + (V.timingN ? 'Customer closed cases · n=' + prsN(V.timingN) : 'No customer close-time observations'), icon: 'hourglass' },
      { k: 'Escalations open', v: prsN(V.escalationOpen), s: prsN(V.E.length) + ' in the current register', icon: 'flag' }
    ];
    const sups = [
      { k: 'Cases on record', v: prsN(V.C.length), d: 'All severities · current workbook' },
      { k: 'Raised by customer', v: prsN(V.customerOpen), d: 'Of the open cases · Reactive origin' }
    ];
    const trace = [
      { shown: prsN(V.open.length), label: 'Cases open now', src: 'r3csModel.open: scoped cases.open (CS1.csOf)' },
      { shown: sups[0].v, label: sups[0].k, src: 'r3csModel.C: all scoped case rows, current workbook' },
      { shown: sups[1].v, label: sups[1].k, src: 'r3csKpis: open cases with Reactive origin' },
      { shown: tiles[0].v, label: tiles[0].k, line: q, src: 'r3csQStats.n: cases created in last full fiscal quarter' },
      { shown: tiles[1].v, label: tiles[1].k, line: q, src: 'r3csQStats.per: quarter cases / systems installed before quarter end' },
      { shown: tiles[2].v, label: tiles[2].k, line: q, src: 'r3csModel.kept + QStats.sla: Reactive cases with met_first_response_sla present; severity promise 15/30/60/120 minutes' },
      { shown: tiles[3].v, label: tiles[3].k, line: q, src: 'r3csQStats.ttc: median time_to_close_days on closed Reactive cases with recorded timing' },
      { shown: tiles[4].v, label: tiles[4].k, src: 'r3csModel.escOpen: scoped escalations.active; no inferred case link' }
    ];
    return { big: { label: 'Cases open now', value: prsN(V.open.length), foot: 'Current workbook · as of ' + V.asof },
      sups, tiles, tilesAria: 'All native R5 Cases KPIs: open cases in the header, five secondary measures here',
      kpiSource: 'R5-109 r3csKpis: six native metrics; bounded Model/QStats formulas on current fictional scoped cases, systems and escalations; no shaping or external data',
      kpiOmitted: [],
      kpiPlacement: { header: ['Open cases'], row: tiles.map(t => t.k) },
      claim: 'The open case queue, with its severity and recorded case-book context.',
      period: 'Quarterly KPIs: ' + q + ' (last full quarter). Open cases and escalations: as of ' + V.asof + '.',
      basis: 'R5 Cases definitions on the current fictional workbook, unthinned. Cases.open drives the queue; escalation.active drives escalations. '
        + 'Quarterly metrics use ' + q + '; cases per array counts systems installed before quarter end. SLA uses customer cases only and recorded eligibility. '
        + 'Missing timings stay absent. Category is subject-derived, not a native category field. Escalations have no case id. No CSAT KPI is fabricated.',
      trace, model: V };
  }
  function sv3Lead({ ins, M, ui }) {
    const V = ins && ins.model || sv3Model(M); if (!V) return null;
    if (!V.open.length) return { nodes: [ui.el('p', 'dk2-k dch-cap', 'Open cases · by severity'),
      ui.el('p', null, 'No open cases in the current register', { style: 'margin-top:32px;font-size:20px;color:#3C3F47' })],
      kind: 'sv3-empty-queue', aria: 'No open cases', trace: [] };
    const W = 600, top = 36, h = 48, trace = [], kids = [];
    const live = V.severities.filter(s => s.nOpen), scale = W - 2 * (live.length - 1);
    const widths = live.map(s => scale * s.nOpen / V.open.length), extra = widths.reduce((t, w) => t + Math.max(0, 3 - w), 0);
    const imax = widths.indexOf(Math.max(...widths)); let x = 0;
    live.forEach((s, i) => {
      const w = widths[i] < 3 ? 3 : i === imax ? widths[i] - extra : widths[i];
      const ch = h * s.customer / s.nOpen, syh = h - ch;
      const aria = s.l + ': ' + prsN(s.nOpen) + ' open; ' + prsN(s.customer) + ' raised by the customer';
      const g = ui.sv('g', { tabindex: '0', role: 'img', 'aria-label': aria, 'data-dk2-part': 'Severity',
        'data-dk2-name': s.l, 'data-dk2-value': prsN(s.nOpen) }, [ui.sv('title', null, [aria])]);
      // Native mekko: width = severity's share of open cases; height splits system/customer origin.
      if (syh > 0) g.append(ui.sv('rect', { x, y: top, width: w, height: syh, fill: s.c, opacity: .2 }));
      if (ch > 0) g.append(ui.sv('rect', { x, y: top + syh + (syh > 0 ? 2 : 0), width: w,
        height: Math.max(0, ch - (syh > 0 ? 2 : 0)), fill: s.c }));
      g.append(ui.sv('rect', { x, y: top, width: w, height: h, fill: 'transparent', stroke: '#FCFCFB', 'stroke-width': 1 }));
      if (w > 55) g.append(ui.sv('text', { x: x + w / 2, y: 27, 'text-anchor': 'middle',
        style: 'font-size:17px;fill:#121317;font-family:inherit' }, [prsN(s.nOpen)]));
      kids.push(g); x += w + 2;
      trace.push({ shown: prsN(s.nOpen), label: s.l, line: prsN(s.customer) + ' customer-raised', src: 'r3csMekko: current open cases by severity/origin' });
    });
    const key = ui.el('ul', 'dch-key', V.severities.map(s => ui.el('li', null, [
      ui.el('i', null, null, { style: 'background:' + s.c }), ui.el('span', null, 'Sev ' + s.n), s.nOpen === 0 || scale * s.nOpen / V.open.length <= 55 ? ui.el('b', null, prsN(s.nOpen)) : null
    ])), { 'aria-label': 'Open cases by severity, including zero counts', style: 'top:94px' });
    const svg = ui.sv('svg', { class: 'dch-svg', viewBox: '0 0 600 100', width: 600, height: 100,
      role: 'group', 'aria-label': 'Open cases by severity. Solid fill: customer-raised. Pale fill: system-raised.' }, kids);
    return { nodes: [ui.el('p', 'dk2-k dch-cap', 'Open cases · severity and origin'), svg, key,
      ui.el('p', null, 'Solid: customer · pale: systems', { style: 'top:120px;margin:0;font-size:12px;color:#3C3F47' })],
      kind: 'sv3-native-severity-mekko', aria: 'Current open cases by severity and customer/system origin', trace };
  }
  function sv3Chart({ ins, M, ui }) {
    const V = ins && ins.model || sv3Model(M); if (!V) return null;
    const nodes = [], trace = [], LW = 912, RX = 976, RW = 592;
    nodes.push(ui.at(ui.cap('Cases by category', 'open now and last four full quarters'), 0, 0, LW));
    const table = ui.el('table', null, null, { style: 'width:100%;border-collapse:collapse;font-size:18px;line-height:22px;color:#121317;table-layout:fixed',
      'aria-label': 'Native category ledger. Category is inferred from the case subject. Open queue now; cases and P1s in last four full quarters.' });
    const widths = [30, 16, 18, 18, 18], heads = ['Category', 'Open now', 'Median age', 'Opened', 'P1 cases'];
    table.append(ui.el('colgroup', null, widths.map(w => ui.el('col', null, null, { style: 'width:' + w + '%' }))));
    table.append(ui.el('thead', null, ui.el('tr', null, heads.map((h, i) => ui.el('th', null, h,
      { scope: 'col', style: 'text-align:' + (i ? 'right' : 'left') + ';font:500 13.5px/18px var(--prs-sans);text-transform:none;letter-spacing:0;padding:8px 8px 9px;border-bottom:1px solid rgba(18,19,23,.16);color:#676E78' })))));
    const tbody = ui.el('tbody');
    V.cats.forEach(c => {
      const vals = [c.k, prsN(c.open), c.age == null ? '—' : prsN(c.age) + ' d', prsN(c.n), prsN(c.p1)];
      const tr = ui.el('tr', null, vals.map((v, i) => ui.el(i ? 'td' : 'th', null, v, { scope: i ? null : 'row',
        style: 'text-align:' + (i ? 'right' : 'left') + ';padding:8px 8px;border-bottom:1px solid rgba(18,19,23,.08);color:#121317;text-transform:none;letter-spacing:0;font:' + (i === 0 ? '500 16.5px/22px var(--prs-sans)' : (i === 1 ? '600' : '400') + " 16px/22px 'Archivo', var(--prs-sans)") + ';font-variant-numeric:tabular-nums',
        'data-dk2-num': i ? c.k + ' · ' + heads[i] : null,
        'data-dk2-ctx': i === 1 || i === 2 ? 'Open now · as of ' + V.asof : V.recentLabel })),
        { tabindex: '0', title: vals.join(' · '), 'aria-label': c.k + ': ' + vals.slice(1).map((v, i) => heads[i + 1] + ' ' + v).join('; ') });
      tbody.append(tr);
      vals.slice(1).forEach((v, i) => trace.push({ shown: v, label: c.k + ' · ' + heads[i + 1],
        line: i < 2 ? 'Open now' : V.recentLabel, src: 'r3csLedger: same subject-derived category rules and native count/median definitions' }));
    });
    table.append(tbody);
    nodes.push(ui.at(ui.el('div', null, table, { style: 'position:absolute' }), 0, 34, LW));
    nodes.push(ui.at(ui.el('p', null, 'Opened / P1 columns: ' + V.recentLabel + '. Category inferred from subject.',
      { style: 'position:absolute;margin:0;font-size:13px;line-height:1.45;color:#676E78' }), 0, 326, LW));
    // A DIFFERENT native view: recorded cases opened by fiscal quarter, closed versus still open at this workbook's as-of.
    nodes.push(ui.at(ui.cap('Cases opened by quarter', 'current quarter is partial'), RX, 0, RW));
    const svg = ui.sv('svg', { viewBox: '0 0 592 310', width: RW, height: 310, role: 'group',
      style: 'font-family:inherit', 'aria-label': 'Native last-eight-quarter recorded cases: still open in blue at the foot, closed in grey' });
    const B = 242, top = 50, max = Math.max(1, ...V.quarters.map(q => q.n)), sc = (B - top) / (max * 1.04), slot = RW / 8, bw = 34;
    svg.append(ui.sv('line', { x1: 0, x2: RW, y1: B + .5, y2: B + .5, stroke: '#C8D6DF', 'stroke-width': 1 }));
    const imax = V.quarters.reduce((best, q, i) => q.n > V.quarters[best].n ? i : best, 0);
    V.quarters.forEach((q, i) => {
      const x = slot * i + (slot - bw) / 2, cx = x + bw / 2, ho = q.open * sc, hd = (q.n - q.open) * sc;
      const gap = ho > .5 && hd > .5 ? 2 : 0, y = B - ho - hd - gap;
      const aria = sv3Ql(q.k) + (q.now ? ' so far' : '') + ': ' + prsN(q.n) + ' opened; ' + prsN(q.open) + ' still open; ' + prsN(q.n - q.open) + ' closed';
      const g = ui.sv('g', { tabindex: '0', role: 'img', 'aria-label': aria, 'data-dk2-part': 'Quarter',
        'data-dk2-name': sv3Ql(q.k) + (q.now ? ' so far' : ''), 'data-dk2-value': prsN(q.n) }, [ui.sv('title', null, [aria])]);
      g.append(ui.sv('rect', { x: slot * i, y: top - 30, width: slot, height: B - top + 68, fill: 'transparent' }));
      if (hd > 0) g.append(ui.sv('rect', { x, y, width: bw, height: hd, rx: 3, fill: '#C8D6DF' }));
      if (ho > 0) g.append(ui.sv('rect', { x, y: B - ho, width: bw, height: ho, rx: 3, fill: '#006BA2' }));
      if (i === imax || q.now) g.append(ui.sv('text', { x: cx, y: y - 9, 'text-anchor': 'middle',
        style: 'font-size:18px;fill:#121317' }, [prsN(q.n)]));
      g.append(ui.sv('text', { x: cx, y: B + 23, 'text-anchor': 'middle', style: 'font-size:14px;fill:#3C3F47' }, ['Q' + ((q.k & 3) + 1)]));
      if (!(q.k & 3) || i === 0) g.append(ui.sv('text', { x: cx, y: B + 43, 'text-anchor': 'middle',
        style: 'font-size:13px;fill:#3C3F47' }, ['FY' + String(q.k >> 2).slice(-2)]));
      if (q.now) g.append(ui.sv('text', { x: cx, y: top - 28, 'text-anchor': 'middle',
        style: 'font-size:12px;fill:#3C3F47' }, ['So far']));
      svg.append(g);
      trace.push({ shown: prsN(q.n), label: sv3Ql(q.k), line: prsN(q.open) + ' still open; ' + prsN(q.n - q.open) + ' closed',
        src: 'r3csChartQ: created in each fiscal quarter, status as of current workbook' });
    });
    nodes.push(ui.at(ui.el('div', null, svg, { style: 'position:absolute' }), RX, 44, RW, 310));
    nodes.push(ui.at(ui.el('ul', 'dk2-key', [
      ui.el('li', null, [ui.el('i', null, null, { style: 'background:#006BA2' }), 'Still open']),
      ui.el('li', null, [ui.el('i', null, null, { style: 'background:#C8D6DF' }), 'Closed'])
    ], { style: 'position:absolute;justify-content:flex-start;right:auto;gap:24px', 'aria-label': 'Quarter chart key' }), RX, 358, RW));
    return { nodes, kind: 'sv3-category-ledger-quarter-book',
      aria: 'Category ledger: current open queue and ' + V.recentLabel + '. Recorded case history: ' + V.quarterLabel + ', with status at ' + V.asof + '.', trace };
  }
  A.svc = Object.assign({}, A.svc, { ins: sv3Ins, lead: sv3Lead, chart: sv3Chart });


  /* ══ ex3 · three pilot exhibits (2026-12-11, DEV pilot for review, not promoted): Bookings, Lifecycle, Capacity.
     Art direction, "evidence you can point to": every header figure points at its marks (a tinted window is the span a figure
     sums, the one dark mark is the figure marked, orange is Today and nothing else); one time spine on every chronology (past at
     the left, Today, ahead at the right; an empty run is said once); the form follows the question (chronology → columns,
     composition → stacks and unit marks, distribution → a histogram or a dot field, recorded detail → a ledger); chart colours stay
     chart colours (Balanced A stays on the header band). Native records only, read through the same native models the tabs read
     (the crown's r3BkModel chain, r3lcModel, r3cpModel); every count shown is a count of those records. Marks carry
     data-dk2-part/name/value (comments, alerts) and data-ex3-facts (the compact tooltip's three facts). Motion goes through the
     master's one owner: columns grow as one from their floor (g.ex3-col), dense fields settle by group (svg.ex3-settle), lines
     draw (path.dk2-line), meters fill (.ex3-meter > i). Anything that cannot be read exactly falls back to the previous adapter. ══ */
  const X3 = { blue: '#006BA2', blueS: '#4F8DBD', blueL: '#B6D0E3', blueF: '#DCE9F2', petrol: '#005A6C', good: '#379A8B', warn: '#EBB434', bad: '#DB444B',
    sage: '#758D99', cyan: '#3EBCD2' };
  const X3G = { bw: 352, cl: 392, cw: 848, sl: 1280, sw: 288 };   /* the lead: figure 0–352 | primary chart 392–1240 | supports 1280–1568 */
  const x3Sum = (xs, f) => xs.reduce((t, r) => t + (f ? f(r) : r.v), 0);
  const x3Money = v => (typeof prsM === 'function' ? prsM(v) : iz3Money(v));
  const x3Pct = (a, b) => (!b ? '—' : a > 0 && a / b < .01 ? '<1%' : Math.round(a / b * 100) + '%');
  const x3Day = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  function x3T(ui, x, y, t, cls, anchor, attrs) {
    return ui.sv('text', Object.assign({ class: cls || null, x: +(+x).toFixed(1), y: +(+y).toFixed(1), 'text-anchor': anchor || 'start' }, attrs || {}), [String(t)]);
  }
  /* one mark's identity: comments/alerts (part) or tooltip-only (breakdown), its compact facts and note, its accessible label */
  function x3Id(o, name, value, facts, note, part, focus, viz) {
    if (part) o['data-dk2-part'] = part; else o['data-pht-breakdown'] = 'true';
    o['data-dk2-name'] = name; o['data-dk2-value'] = value;
    if (facts && facts.length) o['data-ex3-facts'] = JSON.stringify(facts.slice(0, 3));
    if (note) o['data-ex3-note'] = note;
    if (viz) o['data-ex3-viz'] = JSON.stringify(viz);   /* the card's one visual, from figures this mark already shows (docs/PRESENT_TOOLTIP_CARDS.md) */
    o['aria-label'] = [name + ': ' + value].concat((facts || []).slice(0, 3).map(f => f.k + ' ' + f.v)).join(' · ');
    if (focus) { o.tabindex = '0'; o.role = 'img'; }
    return o;
  }
  function x3Cap(ui, t, sub) { return ui.el('p', 'dk2-k dch-cap', sub ? [t, ui.el('span', 'dk2-k-sub', ' · ' + sub)] : [t]); }
  function x3Key(ui, items) {
    return ui.el('ul', 'ex3-key', items.map(it => ui.el('li', null, [ui.el('i', it.cls || null, null, { style: it.c ? 'background:' + x3Sw(it.c) : null }),
      ui.el('span', null, it.l), it.n != null ? ui.el('b', null, it.n) : null])), { 'aria-hidden': 'true' });
  }
  /* a lower panel: its question, what is drawn, its key at the right; the exhibit itself starts at 64 */
  function x3Panel(ui, x, w, q, sub, key, kids) {
    const head = ui.el('header', 'ex3-ph', [ui.el('p', 'ex3-q', q), ui.el('p', 'ex3-qs', sub)].concat(key ? [key] : []));
    return ui.at(ui.el('section', 'ex3-panel', [head].concat(kids), { 'aria-label': q + ' ' + sub }), x, 0, w, (ui.dch && ui.dch.low) || 398);
  }
  function x3Svg(ui, w, h, aria, cls, kids) {
    return ui.sv('svg', { class: 'ex3-svg' + (cls ? ' ' + cls : ''), viewBox: `0 0 ${w} ${h}`, width: w, height: h, role: 'group', 'aria-label': aria }, kids);
  }
  /* Daylight (2026-12-13): one set of paints for every chart mark, defined once for the page (never inside a slide, so a slide that
     leaves cannot take them with it). The series blue and the one marked figure are gradients; other colours keep their meaning. */
  function x3Defs(ui) {
    if (document.getElementById('dlx-defs')) return;
    const g = (id, a, b, h) => ui.sv('linearGradient', Object.assign({ id }, h ? { x1: 0, y1: 0, x2: 1, y2: 0 } : { x1: 0, y1: 0, x2: 0, y2: 1 }), [ui.sv('stop', { offset: 0, 'stop-color': a }), ui.sv('stop', { offset: 1, 'stop-color': b })]);
    const P = X3PG;
    document.body.append(ui.sv('svg', { id: 'dlx-defs', width: 0, height: 0, 'aria-hidden': 'true', focusable: 'false', style: 'position:absolute;width:0;height:0;overflow:hidden' },
      [ui.sv('defs', null, Object.keys(P).reduce((a, k) => a.concat([g('dlx-' + k, P[k][0], P[k][1]), g('dlx-' + k + '-h', P[k][1], P[k][0], true)]), [])
        .concat([ui.sv('linearGradient', { id: 'dlx-area', x1: 0, y1: 0, x2: 0, y2: 1 }, [ui.sv('stop', { offset: 0, 'stop-color': '#2B7FD9', 'stop-opacity': .26 }), ui.sv('stop', { offset: 1, 'stop-color': '#2B7FD9', 'stop-opacity': .02 })])]))]));
  }
  const X3P = { '#006BA2': 'blue', '#4F8DBD': 'blue', '#005A6C': 'petrol', '#379A8B': 'good', '#EBB434': 'warn', '#DB444B': 'bad', '#B6D0E3': 'pale', '#DCE9F2': 'free', '#758D99': 'sage', '#3EBCD2': 'cyan' };
  const X3PG = { blue: ['#7DBBF2', '#2B7FD9'], orange: ['#FFA466', '#FF6A1F'], petrol: ['#2A93A8', '#005A6C'], good: ['#62C6B4', '#2F9483'], warn: ['#F6D06F', '#E4A91F'], bad: ['#EE7B80', '#D2393F'], pale: ['#CFE2F6', '#A6C9EE'], free: ['#E9F1F9', '#D6E5F4'], sage: ['#9AAEB8', '#6F8793'], cyan: ['#77D4E4', '#2FAFC6'] };
  /* pfx: one colour a group (account or region) in the aggregate decks; validated for colour-vision separation, a sixth and later fold into the neutral */
  Object.assign(X3PG, { g2: ['#5FD6C6', '#0FB5A0'], g3: ['#F8C766', '#F0A31C'], g4: ['#F097AC', '#E0607E'], g5: ['#A99DF0', '#7A6CE0'], g0: ['#C9D3DB', '#A7B4BF'] });
  Object.assign(X3P, { '#2B7FD9': 'blue', '#0FB5A0': 'g2', '#F0A31C': 'g3', '#E0607E': 'g4', '#7A6CE0': 'g5', '#A7B4BF': 'g0' });
  const x3Sw = c => { const k = X3P[String(c).toUpperCase()]; return k ? `linear-gradient(180deg,${X3PG[k][0]},${X3PG[k][1]})` : c; };   /* a key's swatch: its mark's paint */
  const x3Grad = (c, deg) => { const k = X3P[String(c).toUpperCase()]; return k ? `linear-gradient(${deg == null ? 90 : deg}deg,${X3PG[k][1]},${X3PG[k][0]})` : c; };
  const x3Fill = (c, on, h) => { const k = on ? 'orange' : X3P[String(c).toUpperCase()]; return k ? `url(#dlx-${k}${h ? '-h' : ''})` : c; };
  const x3RR = (x, y, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); const f = v => +v.toFixed(1);
    return `M${f(x + r)},${f(y)}H${f(x + w - r)}Q${f(x + w)},${f(y)} ${f(x + w)},${f(y + r)}V${f(y + h - r)}Q${f(x + w)},${f(y + h)} ${f(x + w - r)},${f(y + h)}H${f(x + r)}Q${f(x)},${f(y + h)} ${f(x)},${f(y + h - r)}V${f(y + r)}Q${f(x)},${f(y)} ${f(x + r)},${f(y)}Z`; };
  /* a column on a floor, one path a segment (the top one rounded), grown as one; `on` paints a single-series column as the marked figure */
  function x3Col(ui, x, w, floor, segs, scale, on) {
    x3Defs(ui);
    const g = ui.sv('g', { class: 'ex3-col', 'data-ex3-dir': 'v' }), live = segs.filter(s => s.v > 0), R = Math.min(9, w / 4 + 2); let y = floor;
    live.forEach((s, i) => {
      const last = i === live.length - 1, h = Math.max(last ? 3 : 1.5, s.v * scale), yt = y - h, yb = i && h > 3.5 ? y - 2 : y, r = last ? Math.min(R, yb - yt) : 0, f = v => v.toFixed(1);
      g.append(ui.sv('path', { class: 'ex3-seg', d: `M${f(x)},${f(yb)}V${f(yt + r)}Q${f(x)},${f(yt)} ${f(x + r)},${f(yt)}H${f(x + w - r)}Q${f(x + w)},${f(yt)} ${f(x + w)},${f(yt + r)}V${f(yb)}Z`, fill: x3Fill(s.c, on && live.length === 1) }));
      y = yt;
    });
    if (floor - y > 16 && w >= 16) g.append(ui.sv('path', { class: 'ex3-gloss', d: `M${(x + R * .7).toFixed(1)},${(y + 1.6).toFixed(1)}H${(x + w - R * .7).toFixed(1)}` }));
    return { g, top: y };
  }
  /* a horizontal bar from x, its segments end to end, grown as one from the left */
  function x3HBar(ui, x, y, h, segs, scale) {
    x3Defs(ui);
    const g = ui.sv('g', { class: 'ex3-col', 'data-ex3-dir': 'h' }), live = segs.filter(s => s.v > 0); let xx = x;
    live.forEach((s, i) => {
      const w = Math.max(1.5, s.v * scale), a = i && w > 3.5 ? xx + 2 : xx, b = xx + w, r0 = i === 0 ? Math.min(h / 2, 5, (b - a) / 2) : 0, r1 = i === live.length - 1 ? Math.min(h / 2, 5, (b - a) / 2) : 0;
      g.append(ui.sv('path', { class: 'ex3-seg', fill: x3Fill(s.c, false, true), d: `M${(a + r0).toFixed(1)},${y}H${(b - r1).toFixed(1)}Q${b.toFixed(1)},${y} ${b.toFixed(1)},${y + r1}V${y + h - r1}Q${b.toFixed(1)},${y + h} ${(b - r1).toFixed(1)},${y + h}H${(a + r0).toFixed(1)}Q${a.toFixed(1)},${y + h} ${a.toFixed(1)},${y + h - r0}V${y + r0}Q${a.toFixed(1)},${y} ${(a + r0).toFixed(1)},${y}Z` }));
      xx = b;
    });
    return { g, end: xx };
  }

  /* ── Bookings (adopt): the crown's own records — every fiscal quarter on record; what they buy; how big a booking is ── */
  function x3Bk(M) {
    return iz3Cache(M, 'x3-bk', () => {
      if (typeof r3BkModel !== 'function' || typeof forAccount !== 'function') return null;
      return iz3Native(M, () => {
        const A0 = M.A; let rows = forAccount('bookings', A0);
        if (typeof R3BK !== 'undefined' && R3BK.sync && typeof r3BkSync === 'function') rows = r3BkSync(A0, rows);
        if (typeof r3BkThin === 'function') rows = r3BkThin(A0, rows);
        const BM = r3BkModel(A0, rows); return BM && BM.all && BM.all.length ? BM : null;
      });
    });
  }
  const x3Fq = q => { const fy = Math.floor((q - 1) / 4), qn = q - fy * 4; return { fy, qn, fyl: 'FY' + String(fy).slice(2), label: 'FY' + String(fy).slice(2) + ' Q' + qn }; };   /* the crown's names (bkFq: February year) */
  function x3FqFrac(q, T0) { const { fy, qn } = x3Fq(q), a = Date.UTC(fy - 1, 1 + 3 * (qn - 1), 1), b = Date.UTC(fy - 1, 1 + 3 * qn, 1); return Math.max(0, Math.min(1, (T0 - a) / (b - a))); }
  /* ── The uniform header (2026-12-11): one big number · the last 8 fiscal quarters on one spine · two supports.
        Every slide's primary chart goes through x3Q12, so its spine, scale, labels, window, petrol mark and Today read the same. ── */
  const X3N = 8;   /* the user's rule (2026-12-11): the header chart shows the last 8 quarters, or the next 8 for what is coming */
  function x3Spine(T0) {   /* the last X3N fiscal quarters, ending with the one that holds the registers' as-of (February year) */
    const d = new Date(T0), m = d.getUTCMonth(), fy = d.getUTCFullYear() + (m >= 1 ? 1 : 0), q1 = fy * 4 + Math.floor(((m + 11) % 12) / 3) + 1;
    return Array.from({ length: X3N }, (_, i) => Object.assign(x3Fq(q1 - (X3N - 1) + i), { q: q1 - (X3N - 1) + i, cur: i === X3N - 1 }));
  }
  const x3QStart = q => { const { fy, qn } = x3Fq(q); return Date.UTC(fy - 1, 1 + 3 * (qn - 1), 1); };
  const x3Mix = (hex, t) => { const v = parseInt(String(hex).slice(1), 16), c = k => Math.round(((v >> k) & 255) * (1 - t) + 255 * t); return `rgb(${c(16)},${c(8)},${c(0)})`; };
  const X3H = 224;   /* Daylight: the header chart's tray is 848 x 224 */
  function x3Q12(ui, o) {
    x3Defs(ui);
    const Q = o.Q, W = X3G.cw, H = X3H, n = Q.length, px = 26, slot = (W - 2 * px) / n, bw = Math.min(50, Math.round(slot * .5)), floor = H - 52, top = 80, fmt = o.fmt || iz3N, X = i => px + i * slot;
    const tot = x => (x.segs ? x3Sum(x.segs) : x.v || 0), vmax = Math.max(...Q.map(tot)) || 1, sc = (floor - top) / vmax, mark = new Set([].concat(o.mark == null ? [] : o.mark)), kids = [];
    const icur = Q.findIndex(x => x.cur), now = o.fwd ? 'from today' : 'to date';
    if (o.win) kids.push(ui.sv('path', { class: 'ex3-win', d: x3RR(X(o.win[0]) + 5, 46, (o.win[1] - o.win[0] + 1) * slot - 10, floor - 46, 14) }));
    kids.push(ui.sv('line', { class: 'ex3-floor', x1: 14, y1: floor + .5, x2: W - 14, y2: floor + .5 }));
    const xt = o.T0 && icur >= 0 && !o.fwd ? X(icur) + x3FqFrac(Q[icur].q, o.T0) * slot : null;
    for (let i = 0; i < n; i++) {   /* a quiet run is said once */
      if (tot(Q[i]) > 0 || Q[i].cur) continue; let j = i; while (j + 1 < n && tot(Q[j + 1]) === 0 && !Q[j + 1].cur) j++;
      const k = j - i + 1; kids.push(x3T(ui, (X(i) + X(j + 1)) / 2, floor - 17, k > 1 ? `${o.none}, ${k} quarters` : 'None', 'ex3-none', 'middle')); i = j;
    }
    if (xt != null) {   /* Today: a quiet dashed line through the current quarter, named above it; it stops above a figure it would cross */
      const end = xt > W - 40, vc = tot(Q[icur]); let y2 = floor;
      if (vc > 0) { const on = mark.has(icur), ro = String(Q[icur].ro || fmt(vc)), half = Math.max(bw / 2, on ? Math.max(56, ro.length * 9 + 24) / 2 : ro.length * 4.6) + 6;
        if (Math.abs(xt - (X(icur) + slot / 2)) < half) y2 = floor - Math.max(3, vc * sc) - (on ? 35 : 27) - 5; }
      if (y2 - 46 >= 8) kids.push(ui.sv('line', { class: 'ex3-today', x1: xt.toFixed(1), y1: 46, x2: xt.toFixed(1), y2: y2.toFixed(1) }));
      kids.push(x3T(ui, end ? xt - 5 : xt, 38, 'Today', 'ex3-today-l', end ? 'end' : 'middle'));
    }
    let fy0 = null;
    Q.forEach((x, i) => {
      const v = tot(x), cx = X(i) + slot / 2, on = mark.has(i), ro = v ? (x.ro || fmt(v)) : x.cur ? (o.fwd ? 'None' : 'None yet') : o.none;
      const viz = x.viz || (x.segs && x.parts && v > 0 ? { k: 'split', cap: 'How ' + (x.label) + ' splits', parts: x.parts.filter(q => q.v > 0).map(q => ({ n: q.g.name, v: q.v, t: fmt(q.v), c: q.g.c })) }
        : x.segs && v > 0 && o.keyIn && o.keyIn.length >= x.segs.length ? { k: 'split', cap: 'How ' + (x.label) + ' splits', parts: x.segs.map((sg, j) => ({ n: o.keyIn[j].l, v: sg.v, t: fmt(sg.v), c: sg.c })) }   /* a stacked column: its own key names the parts */
        : { k: 'trend', at: i, hot: on && !x.segs, cap: (o.fwd ? 'The next ' : 'The last ') + n + ' quarters', pts: Q.map(y => ({ l: 'Q' + y.qn, fy: y.fyl, v: tot(y), t: tot(y) ? String(y.ro || fmt(tot(y))) : '', cur: !!y.cur })) });
      const g = ui.sv('g', x3Id({ class: 'ex3-slot' + (on ? ' ex3-on' : '') + (on && !x.segs ? ' ex3-hot' : '') }, x.label + (x.cur ? ' ' + now : ''), ro, x.facts || [], x.note || null, o.part || 'Quarter', true, viz));
      g.append(ui.sv('rect', { class: 'ex3-hit', x: X(i).toFixed(1), y: 44, width: slot.toFixed(1), height: floor - 44 + 46 }));
      if (v > 0) {
        const c = x3Col(ui, cx - bw / 2, bw, floor, x.segs || [{ v, c: X3.blueS }], sc, on && !x.segs), pw = Math.max(56, String(ro).length * 9 + 24);
        if (on) g.append(ui.sv('path', { class: 'ex3-pill', d: x3RR(cx - pw / 2, c.top - 35, pw, 26, 13) }));
        g.append(c.g, x3T(ui, cx, on ? c.top - 17 : c.top - 10, ro, 'ex3-v' + (on ? ' ex3-v-on' : ''), 'middle'));
      } else if (!x.cur) g.append(ui.sv('path', { class: 'ex3-stub', d: x3RR(cx - bw / 2, floor - 5, bw, 5, 2.5) }));
      else if (xt != null) g.append(x3T(ui, Math.min(xt + 9, X(i) + slot - 58), floor - 17, 'None yet', 'ex3-none'));
      g.append(x3T(ui, cx, floor + 22, x.cur && o.fwd ? 'Q' + x.qn + ' now' : x.cur && x.qn === 1 ? 'Q1 to date' : 'Q' + x.qn, 'ex3-qx', 'middle'));
      if (x.cur && x.qn !== 1 && !o.fwd) g.append(x3T(ui, cx, floor + 41, now, 'ex3-qx ex3-qx-s', 'middle'));
      kids.push(g);
      if (x.fy !== fy0) { fy0 = x.fy; const x0 = Math.round(X(i)) + .5; kids.push(ui.sv('line', { class: 'ex3-fyt', x1: x0, y1: floor + 8, x2: x0, y2: floor + 44 }), x3T(ui, x0 + 7, floor + 42, x.fyl, 'ex3-fy')); }
    });
    const aria = (o.aria || o.cap) + ': ' + Q.map(x => x.label + (x.cur ? ' ' + now : '') + ' ' + (tot(x) ? (x.ro || fmt(tot(x))) : 'none')).join('; ');
    const cap = x3Cap(ui, o.cap, o.sub);   /* a key rides on the caption line, clear of Today at the right */
    if (o.keyIn) cap.append(ui.el('span', 'ex3-key-in', o.keyIn.map(it => ui.el('span', null, [ui.el('i', null, null, { style: 'background:' + x3Sw(it.c) }), it.l, it.n != null ? ui.el('b', null, it.n) : null])), { 'aria-hidden': 'true' }));
    return { nodes: [cap, x3Svg(ui, W, H, aria, 'ex3-q12', kids)], aria, kind: o.kind || 'ex3-q12', geo: X3G, ex3: true,
      trace: Q.map(x => ({ shown: tot(x) ? (x.ro || fmt(tot(x))) : o.none, label: x.label + (x.cur ? ' ' + now : ''), line: x.line || '', src: o.src || '' })) };
  }
  const x3Today = () => Date.parse(String(typeof D !== 'undefined' && D.meta && D.meta.today || ''));
  const x3QOf = ms => { const d = new Date(ms), m = d.getUTCMonth(), fy = d.getUTCFullYear() + (m >= 1 ? 1 : 0); return fy * 4 + Math.floor(((m + 11) % 12) / 3) + 1; };
  function x3SpineFwd(T0) { const q0 = x3QOf(T0); return Array.from({ length: X3N }, (_, i) => Object.assign(x3Fq(q0 + i), { q: q0 + i, cur: i === 0 })); }   /* what is coming: the current quarter first */
  A.bk.lead = function ({ s, C, ui, M }) {
    const BM = x3Bk(M); if (!BM || !C || !C.q8 || !C.last || !C.record) return null;
    if (Math.abs(x3Sum(BM.all) - C.record.v) > .5 || BM.all.length !== C.record.n) return null;   /* exactly the crown's record */
    const T0 = BM.T0, Q = x3Spine(T0); if (Q[Q.length - 1].q !== BM.cur) return null;
    const by = new Map(); BM.all.forEach(r => { let a = by.get(r.q); if (!a) by.set(r.q, a = []); a.push(r); });
    Q.forEach(x => { x.rs = by.get(x.q) || []; x.v = x3Sum(x.rs); x.n = x.rs.length; });
    if (C.q8.some(x => { const k = Q.find(y => y.q === x.q); return k && Math.abs(k.v - x.v) > .5; })) return null;   /* the crown's quarters inside the chart are these */
    const i1 = Q.findIndex(x => x.q === C.last.q), i0 = i1 - 3; if (i0 < 0) return null;   /* the shaded window: the last four complete quarters */
    Q.forEach((x, i) => {
      x.facts = x.n ? [{ k: 'Bookings', v: iz3N(x.n) }, { k: 'Largest', v: x3Money(Math.max(...x.rs.map(r => r.v))) }] : [{ k: 'Bookings', v: 'None' }];
      x.note = x.cur ? 'Current quarter, to ' + x3Day(T0) : i === i1 ? 'Last complete quarter' : i >= i0 && i <= i1 ? 'In the last 4 quarters' : 'Before the last 4 quarters';
      x.line = x.n ? iz3N(x.n) + ' bookings' : '';
    });
    const L = x3Q12(ui, { Q, fmt: x3Money, win: [i0, i1], mark: i1, none: 'No bookings', T0, cap: 'By fiscal quarter', sub: 'the last ' + X3N,
      aria: 'Net bookings by fiscal quarter, the last ' + X3N, kind: 'ex3-q12-bookings', src: 'Bookings register by fiscal quarter (crown chain)' });
    const v12 = x3Sum(Q), n12 = x3Sum(Q, x => x.n), since = new Date(BM.all[0].t).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
    if (s) s.__x3q12 = true;
    return Object.assign(L, {
      big: { k: 'Bookings · last ' + X3N + ' quarters', v: v12, d: (n12 === 1 ? 'One booking' : iz3N(n12) + ' bookings') + ' · ' + Q[0].label + ' to ' + Q[Q.length - 1].label + ' to date' },   /* nothing older than the chart */
      claim: 'Bookings over the last ' + X3N + ' quarters, with what they buy and how big a booking is below.',
      sups: (q8, lq) => {
        const k8 = q8.querySelector('.crx-k'), kl = lq.querySelector('.crx-k'), v8 = q8.querySelector('.crx-v'), d8 = q8.querySelector('.crx-d');
        /* the crown's 8-quarter figure counts one quarter the chart no longer shows: say the shaded last four instead */
        const w4 = x3Sum(Q.slice(i0, i1 + 1)), p4 = x3Sum(BM.all.filter(r => r.q >= Q[i0].q - 4 && r.q < Q[i0].q)), span = Q[i0].label + ' to ' + Q[i1].label, mm = /^([^\d]*)([\d.,]+)([KMB]?)$/.exec(x3Money(w4));
        if (k8) k8.replaceChildren('Last 4 quarters', ui.el('span', 'clm-k-sub', ' · ' + span));
        if (v8 && mm) v8.replaceChildren(ui.el('span', 'crx-u crx-cur', mm[1]), mm[2], ui.el('span', 'crx-u crx-mag', mm[3]));
        if (d8) d8.textContent = p4 > 0 ? 'against ' + x3Money(p4) + ' in the 4 before' : 'none in the 4 before';
        q8.setAttribute('aria-label', 'Last 4 quarters, ' + span + ': ' + x3Money(w4));
        if (k8) k8.prepend(ui.el('i', 'ex3-sw ex3-sw-win', null, { 'aria-hidden': 'true' }));
        if (kl) kl.prepend(ui.el('i', 'ex3-sw ex3-sw-mark', null, { 'aria-hidden': 'true' }));
      } });
  };
  A.bk.chart = function ({ s, ui, M }) {
    if (s && s.__x3q12 && !s.querySelector('.tlx-row')) {   /* small accounts have no native KPI strip: the slide's own side facts become its 4–5 tiles */
      const body = s.querySelector('.bpx-body'), F = [...s.querySelectorAll('.prs-side .prs-fact')].slice(0, 5);
      if (body && F.length >= 4) {
        const row = ui.el('div', 'tlx-row', F.map((f, i) => { const k = txt(f.querySelector('dt')), v = txt(f.querySelector('dd')), d = txt(f.querySelector('small'));
          return ui.el('div', 'tlx-tile', [ui.el('span', 'tlx-well', null, { 'aria-hidden': 'true' }), ui.el('p', 'tlx-t', k), ui.el('p', 'tlx-p', 'Last 12 months'), ui.el('p', 'tlx-v', v), ui.el('p', 'tlx-s', d)],
            { tabindex: '0', role: 'group', 'aria-label': k + ': ' + v + (d ? ' · ' + d : ''), 'data-dk2-part': 'KPI', 'data-dk2-name': k, 'data-dk2-value': v, style: '--i:' + (i + 1) }); }),
          { style: `--tlx-n:${F.length};grid-template-columns:repeat(${F.length}, minmax(0, 1fr))` });
        body.insertBefore(row, body.querySelector(':scope > .dk2-keep')); s.classList.add('tlx-slide', 'ex3-tlx-made');
      }
    }
    if (s && s.__x3q12) {   /* uniform header owns the 3-year total: drop the 36-month Booked tile, keep the row even */
      const bt = [...s.querySelectorAll('.tlx-tile')].find(t => /^\s*Booked(?=[^a-z]|$)/.test(t.textContent || '')), row = bt && bt.parentElement;
      if (bt) { bt.remove(); row.style.gridTemplateColumns = `repeat(${row.children.length}, minmax(0, 1fr))`; }
    }
    const per = s && s.querySelector('.clm-period'); if (per && /^last \d+ months$/i.test(ui.clean(per.textContent))) per.textContent = 'Bookings KPIs · ' + ui.clean(per.textContent).toLowerCase();
    const BM = x3Bk(M), mb = M && M.bk; if (!BM || !mb || !Array.isArray(mb.mix) || !mb.mix.length || Math.abs(x3Sum(mb.mix) - mb.v) > .5) return null;
    const PLN = typeof R3BK_PLN !== 'undefined' ? R3BK_PLN : {}, pm = Array.isArray(mb.pmix) ? mb.pmix : [];
    const F = [...new Set(mb.mix.map(r => r.k).concat(pm.map(r => r.k)))].map(k => {
      const a = mb.mix.find(r => r.k === k), b = pm.find(r => r.k === k); return { k, name: PLN[k] || k, v: a ? a.v : 0, pv: b ? b.v : 0 };
    }).filter(f => f.v > 0 || f.pv > 0).sort((a, b) => b.v - a.v || b.pv - a.pv).slice(0, 6);
    /* 1 · what they buy: each family once, the last 12 months over the 12 before, the change at the right */
    const PW = 744, nR = F.length, rh = Math.min(52, Math.floor(262 / nR)), lx = 190, tw = PW - lx - 96 - 112, mx = Math.max(...F.map(f => Math.max(f.v, f.pv))) || 1, sc = tw / mx;
    const k1 = [x3T(ui, PW, 9, 'Change', 'ex3-th', 'end')], tr = [];
    F.forEach((f, i) => {
      const y = 22 + i * rh, d = f.v - f.pv, ds = (d > 0 ? '+' : d < 0 ? '−' : '') + x3Money(Math.abs(d)), my = y + (rh - 8) / 2;
      const g = ui.sv('g', x3Id({ class: 'ex3-row' }, f.name, x3Money(f.v), [{ k: 'Last 12 months', v: f.v ? x3Money(f.v) : 'None' }, { k: '12 months before', v: f.pv ? x3Money(f.pv) : 'None' }, { k: 'Change', v: ds }], 'Net bookings by product family', 'Product family', true));
      g.append(ui.sv('rect', { class: 'ex3-hit', x: 0, y: y - 5, width: PW, height: rh - 2 }), ui.sv('line', { class: 'ex3-rule', x1: 0, y1: y - 6.5, x2: PW, y2: y - 6.5 }), x3T(ui, 0, my + 5, f.name, 'ex3-rn'));
      const a = x3HBar(ui, lx, my - 13, 16, [{ v: f.v, c: X3.blue }], sc), b = x3HBar(ui, lx, my + 8, 6, [{ v: f.pv, c: X3.blueL }], sc);
      g.append(a.g, x3T(ui, (f.v ? a.end : lx) + 10, my, f.v ? x3Money(f.v) : 'None', 'ex3-rv'), b.g, x3T(ui, (f.pv ? b.end : lx) + 8, my + 15, f.pv ? x3Money(f.pv) : 'None', 'ex3-rv2'), x3T(ui, PW, my + 5, ds, 'ex3-rd', 'end'));
      if (d) { const tx = PW - 92, ty = my - 5; g.append(ui.sv('path', { class: 'ex3-chg ' + (d > 0 ? 'ex3-chg-up' : 'ex3-chg-dn'), d: d > 0 ? `M${tx},${ty + 9}L${tx + 5.5},${ty}L${tx + 11},${ty + 9}Z` : `M${tx},${ty}L${tx + 11},${ty}L${tx + 5.5},${ty + 9}Z` })); }
      k1.push(g); tr.push({ shown: x3Money(f.v), label: f.name, line: '12 months before ' + (f.pv ? x3Money(f.pv) : 'none') + ' · change ' + ds, src: 'M.bk.mix / M.bk.pmix (native product families)' });
    });
    if (nR) k1.push(ui.sv('line', { class: 'ex3-rule', x1: 0, y1: 22 + nR * rh - 6.5, x2: PW, y2: 22 + nR * rh - 6.5 }));
    const p1 = x3Panel(ui, 0, PW, 'What do they buy?', 'Net bookings by product family · the last 12 months against the 12 before',
      x3Key(ui, [{ c: X3.blue, l: 'Last 12 months' }, { c: X3.blueL, l: '12 months before' }]), [ui.at(x3Svg(ui, PW, 286, 'Net bookings by product family, last 12 months against the 12 before', null, k1), 0, 64)]);
    /* 2 · how big a booking is: every booking in the KPI strip's window, one unit each, on one money scale (log), by business type */
    const R = BM.recs.filter(r => r.v > 0), TY = [['Expansion', '#2B7FD9'], ['Renewal', '#0FB5A0'], ['New to product', '#F0A31C']];
    const tyI = k => { const i = TY.findIndex(t => t[0] === k); return i < 0 ? 9 : i; }, tyC = k => (TY.find(t => t[0] === k) || [null, '#AEB6BD'])[1];
    let p2;
    if (R.length) {
      const vmin = Math.min(...R.map(r => r.v)), vmax = Math.max(...R.map(r => r.v)), lo = vmin / 1.18, hi = Math.max(vmax * 1.18, lo * 4), L0 = Math.log(lo), L1 = Math.log(hi);
      const pw = PW - 16, X = v => 8 + pw * (Math.log(v) - L0) / (L1 - L0), base = 236, room = 184, binOf = (r, n) => Math.max(0, Math.min(n - 1, Math.floor((Math.log(r.v) - L0) / (L1 - L0) * n)));
      /* the field fills its zone: the largest unit (at most 12 px apart) whose tallest bin fits, over 22–34 bins of two or three columns */
      const lay = [[34, 2], [30, 2], [26, 2], [22, 2], [26, 3], [22, 3]].map(([n, c]) => { const cnt = new Array(n).fill(0); R.forEach(r => cnt[binOf(r, n)]++);
        const rows = Math.ceil(Math.max(...cnt) / c), p = Math.min(12, pw / n / c, room / rows); return { n, c, p }; }).sort((a, b) => b.p - a.p || b.n - a.n)[0];
      const nb = lay.n, cols = lay.c, bwid = pw / nb, bins = Array.from({ length: nb }, () => []);
      R.forEach(r => bins[binOf(r, nb)].push(r));
      bins.forEach(b => b.sort((p, q) => tyI(p.type) - tyI(q.type) || p.v - q.v));
      const p = Math.max(3.4, lay.p), sq = Math.max(2.6, p * .8), k2 = [ui.sv('line', { class: 'ex3-floor', x1: 0, y1: base + .5, x2: PW, y2: base + .5 })];
      [10e3, 25e3, 50e3, 100e3, 250e3, 500e3, 1e6, 2.5e6, 5e6, 10e6].filter(v => v >= lo && v <= hi).forEach(v => { const x = X(v);
        k2.push(ui.sv('line', { class: 'ex3-tick', x1: x.toFixed(1), y1: base + 1, x2: x.toFixed(1), y2: base + 6 }), x3T(ui, x, base + 23, v >= 1e6 ? '$' + (v / 1e6) + 'M' : '$' + (v / 1e3) + 'K', 'ex3-ax', 'middle')); });
      bins.forEach((b, bi) => {
        if (!b.length) return;
        /* the size band is one keyboard stop (its count by business type); each unit inside answers the pointer with its own booking */
        const e0 = Math.exp(L0 + bi * (L1 - L0) / nb), e1 = Math.exp(L0 + (bi + 1) * (L1 - L0) / nb);
        const byT = TY.map(([k]) => ({ k, n: b.filter(r => r.type === k).length })).filter(t => t.n), oth = b.length - x3Sum(byT, t => t.n);
        if (oth) byT.push({ k: 'Other', n: oth });
        const g = ui.sv('g', x3Id({ class: 'ex3-bin' }, 'Bookings of ' + x3Money(e0) + ' to ' + x3Money(e1), b.length === 1 ? 'One booking' : iz3N(b.length) + ' bookings',
          byT.slice(0, 3).map(t => ({ k: t.k, v: iz3N(t.n) })), 'Net value band · ' + BM.win.label, null, true)), x0 = 8 + bi * bwid + (bwid - cols * p) / 2;
        b.forEach((r, j) => g.append(ui.sv('rect', x3Id({ class: 'ex3-dot', x: (x0 + (j % cols) * p + (p - sq) / 2).toFixed(1), y: (base - 2 - (Math.floor(j / cols) + 1) * p + (p - sq) / 2).toFixed(1), width: sq.toFixed(2), height: sq.toFixed(2), rx: (sq * .28).toFixed(2), fill: tyC(r.type) },
          'Booking · ' + x3Day(r.t), x3Money(r.v), [{ k: 'Business type', v: r.type }, { k: 'Deal source', v: r.src }, { k: 'Fiscal quarter', v: x3Fq(r.q).label }], null, null, false))));
        k2.push(g);
      });
      if (R.length > 1) {   /* the strip's average, placed on the same scale */
        const avg = x3Sum(R) / R.length, ax = X(avg), end = ax > PW - 130;
        k2.push(ui.sv('line', { class: 'ex3-avg', x1: ax.toFixed(1), y1: base - room - 6, x2: ax.toFixed(1), y2: base }), x3T(ui, end ? ax - 7 : ax + 7, base - room - 2, 'Average ' + x3Money(avg), 'ex3-avg-l', end ? 'end' : 'start'));
      }
      const T = TY.map(([k, c]) => ({ k, c, n: R.filter(r => r.type === k).length })).filter(t => t.n), other = R.length - x3Sum(T, t => t.n);
      if (other) T.push({ k: 'Other', c: '#AEB6BD', n: other });
      T.forEach(t => tr.push({ shown: iz3N(t.n) + ' bookings', label: t.k, src: 'r3BkModel window records by business type (' + BM.win.label + ')' }));
      p2 = x3Panel(ui, 824, PW, 'How big is a booking?', (R.length === 1 ? `The one booking in the ${BM.win.label}` : `Each of the ${iz3N(R.length)} bookings in the ${BM.win.label}`) + ' · net value, log scale',
        x3Key(ui, T.map(t => ({ c: t.c, l: t.k, n: iz3N(t.n) }))), [ui.at(Object.assign(x3Svg(ui, PW, 286, `Each booking in the ${BM.win.label} as a unit on one money scale, coloured by business type`, 'ex3-settle', k2), {}), 0, 64)]);
    } else {
      p2 = x3Panel(ui, 824, PW, 'How big is a booking?', `No booking in the ${BM.win.label}`, null, [ui.at(ui.el('p', 'ex3-empty', 'The register holds no booking in this window; the quarters above show when the last ones were.'), 0, 80)]);
    }
    return { nodes: [p1, p2], kind: 'ex3-family-change-booking-sizes', aria: 'What they buy, by product family against the 12 months before; and how big each booking in the ' + BM.win.label + ' is', trace: tr };
  };

  /* ── Lifecycle: the native runway (every array by when its support ends, lapsed to later, Today between), the estate by year
     installed (one square an array, by where its support stands), and when the hardware reaches end of life (running total) ── */
  const x3LcPrev = { ins: A.lc.ins, lead: A.lc.lead, chart: A.lc.chart };
  A.lc.ins = function (ctx) {
    const I = x3LcPrev.ins.call(this, ctx); if (!I || !I.L || !I.sups) return I;
    return iz3Cache(ctx.M, 'x3-lc', () => {
      const live = I.L.recs.filter(r => r.st !== 'lapsed').length;
      const sups = [Object.assign({}, I.sups[0], { d: 'On the ' + iz3N(ctx.M.lc.y1) + ' arrays ending support · next 12 months' }),
        Object.assign({}, I.sups[1], { d: 'Of ' + iz3N(live) + ' under support · the amber marks' })];
      return Object.assign({}, I, { sups, tiles: x3Cap1(I.tiles) });
    });
  };
  function x3Cap1(tiles) { return (tiles || []).map(t => Object.assign({}, t, { k: t.k ? t.k.charAt(0).toUpperCase() + t.k.slice(1) : t.k })); }
  A.lc.lead = function (ctx) {
    const I = ctx.ins, ui = ctx.ui, M = ctx.M; if (!I || !I.L || !I.L.recs.length || typeof r3flQl !== 'function' || typeof r3lcFy !== 'function') return x3LcPrev.lead.call(this, ctx);
    const L = I.L, R = L.recs, tq = L.tq, qE = L.qE; if (!(qE >= tq) || qE - tq > 30) return x3LcPrev.lead.call(this, ctx);
    const cnt = (xs, st) => xs.filter(r => r.st === st).length, arr = xs => x3Sum(xs, r => r.arr);
    const lap = R.filter(r => r.st === 'lapsed'), later = R.filter(r => r.ck === 'L'), fut = [];
    for (let q = tq; q <= qE; q++) { const a = R.filter(r => r.ck === 'A' + q); fut.push({ q, label: r3flQl(q), tick: 'Q' + ((q & 3) + 1), fy: r3lcFy(q >> 2), rs: a, n: a.length, sup: cnt(a, 'sup'), hw: cnt(a, 'hw') }); }
    if (lap.length + later.length + x3Sum(fut, f => f.n) !== R.length) return x3LcPrev.lead.call(this, ctx);   /* every array in exactly one column */
    const due = R.filter(r => r.due12), dueQ = x3Sum(fut.slice(0, 4), f => f.n), win = due.length === dueQ && due.every(r => r.ck !== 'L' && r.q >= tq && r.q <= tq + 3);
    const W = X3G.cw, H = 140, floor = 100, top = 40, nQ = fut.length, wide = 1.3, gap = 12, slot = (W - 2 * gap) / (nQ + 2 * wide);
    const bw = Math.min(24, Math.round(slot * .56)), bwW = Math.round(bw * 1.25), xQ0 = wide * slot + gap, xLt = xQ0 + nQ * slot + gap;
    const vmax = Math.max(lap.length, later.length, ...fut.map(f => f.n)) || 1, sc = (floor - top) / vmax, kids = [];
    if (win) kids.push(ui.sv('path', { class: 'ex3-win', d: `M${(xQ0 + 2).toFixed(1)},22H${(xQ0 + 4 * slot - 2).toFixed(1)}V${floor}H${(xQ0 + 2).toFixed(1)}Z` }), x3T(ui, xQ0 + 7, 35, 'Next 12 months', 'ex3-win-l'));
    kids.push(ui.sv('line', { class: 'ex3-floor', x1: 0, y1: floor + .5, x2: W, y2: floor + .5 }));
    const col = (cx, w, segs, name, value, facts, note, part, lab, sub) => {
      const g = ui.sv('g', x3Id({ class: 'ex3-slot' }, name, value, facts, note, part, true)), tot = x3Sum(segs);
      g.append(ui.sv('rect', { class: 'ex3-hit', x: (cx - Math.max(w, slot) / 2).toFixed(1), y: 18, width: Math.max(w, slot).toFixed(1), height: floor - 16 }));
      if (tot > 0) { const c = x3Col(ui, cx - w / 2, w, floor, segs, sc); g.append(c.g, x3T(ui, cx, c.top - 6, iz3N(tot), 'ex3-v', 'middle')); }
      if (lab) g.append(x3T(ui, cx, floor + 17, lab, 'ex3-qx', 'middle'));
      if (sub) g.append(x3T(ui, cx, floor + 36, sub, 'ex3-qx ex3-qx-s', 'middle'));
      return g;
    };
    kids.push(col(wide * slot / 2, bwW, [{ v: lap.length, c: X3.bad }], 'Support lapsed', iz3N(lap.length) + ' arrays',
      [{ k: 'Support ARR on record', v: iz3Money(arr(lap)) }], 'Support ended before today', 'Window', 'Lapsed', 'before today'));
    let fy0 = null;
    fut.forEach((f, i) => {
      const cx = xQ0 + (i + .5) * slot, inW = win && i < 4;
      kids.push(col(cx, bw, [{ v: f.sup, c: X3.good }, { v: f.hw, c: X3.warn }], f.label, iz3N(f.n) + ' arrays',
        [{ k: 'Support ends first', v: iz3N(f.sup) }, { k: 'Hardware ends first', v: iz3N(f.hw) }, { k: 'Support ARR', v: iz3Money(arr(f.rs)) }], inW ? 'Within the next 12 months' : 'Support ends in this quarter', 'Quarter', f.tick));
      if (!f.n && inW) kids.push(x3T(ui, cx, floor - 9, 'None', 'ex3-none', 'middle'));
      if (f.fy !== fy0) { fy0 = f.fy; const x0 = Math.round(xQ0 + i * slot) + .5; kids.push(ui.sv('line', { class: 'ex3-fyt', x1: x0, y1: floor + 1, x2: x0, y2: floor + 38 }), x3T(ui, x0 + 6, floor + 36, f.fy, 'ex3-fy')); }
    });
    const lt = r3lcFy((qE >> 2) + 1);
    kids.push(col(xLt + wide * slot / 2, bwW, [{ v: cnt(later, 'sup'), c: X3.good }, { v: cnt(later, 'hw'), c: X3.warn }], lt + ' and later', iz3N(later.length) + ' arrays',
      [{ k: 'Support ends first', v: iz3N(cnt(later, 'sup')) }, { k: 'Hardware ends first', v: iz3N(cnt(later, 'hw')) }, { k: 'Support ARR', v: iz3Money(arr(later)) }], 'Support ends ' + lt + ' or later', 'Window', 'Later', lt + '+'));
    const xt = xQ0 - gap / 2;   /* Today: where what has lapsed meets what is still to come */
    kids.push(ui.sv('line', { class: 'ex3-today', x1: xt.toFixed(1), y1: 22, x2: xt.toFixed(1), y2: floor }), x3T(ui, xt - 5, 35, 'Today', 'ex3-today-l', 'end'));
    const aria = 'Every array by when its support ends, by fiscal quarter: lapsed ' + iz3N(lap.length) + '; ' + fut.map(f => f.label + ' ' + iz3N(f.n)).join('; ') + '; ' + lt + ' and later ' + iz3N(later.length);
    return { nodes: [x3Cap(ui, 'When support ends', 'every array, by fiscal quarter'), x3Key(ui, [{ c: X3.good, l: 'Support ends first' }, { c: X3.warn, l: 'Hardware ends first' }, { c: X3.bad, l: 'Lapsed' }]), x3Svg(ui, W, H, aria, null, kids)],
      aria, kind: 'ex3-lifecycle-runway', geo: X3G,
      trace: [{ shown: iz3N(lap.length) + ' arrays', label: 'Support lapsed', src: 'r3lcModel st=lapsed' }].concat(fut.map(f => ({ shown: iz3N(f.n) + ' arrays', label: f.label, line: iz3N(f.sup) + ' support first · ' + iz3N(f.hw) + ' hardware first', src: 'r3lcModel ck=A' + f.q })),
        [{ shown: iz3N(later.length) + ' arrays', label: lt + ' and later', src: 'r3lcModel ck=L' }]) };
  };
  A.lc.chart = function (ctx) {
    const I = ctx.ins, ui = ctx.ui; if (!I || !I.L || !I.L.recs.length || typeof r3lcFy !== 'function') return x3LcPrev.chart.call(this, ctx);
    const L = I.L, R = L.recs, PW = 744, tr = [], ST = [['lapsed', X3.bad, 'Lapsed'], ['hw', X3.warn, 'Hardware ends first'], ['sup', X3.good, 'Support ends first']];
    /* 1 · how old the estate is: every array by the year it was installed, one square an array, by where its support stands */
    const Y = iz3Groups(R.filter(r => r.k4 && r.k4.bought), r => r.k4.bought, k => k.slice(1)).sort((a, b) => a.k.localeCompare(b.k)), noY = R.length - x3Sum(Y, g => g.n);
    let p1 = null;
    if (Y.length) {
      const base = 236, nY = Y.length, slot = PW / nY, mx = Math.max(...Y.map(g => g.n));
      /* the squares as large as the tallest year allows (at most 22 px apart): a small estate reads as large units, a big one as a field */
      const fit = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(k => ({ per: k, p: Math.min(22, (slot - 14) / k, 186 / Math.ceil(mx / k)) })).sort((x, y) => y.p - x.p)[0];
      const per = fit.per, p = Math.max(2.6, fit.p);
      const sz = Math.max(1.6, p - Math.max(1, p * .2)), k1 = [ui.sv('line', { class: 'ex3-floor', x1: 0, y1: base + .5, x2: PW, y2: base + .5 })];
      Y.forEach((y, i) => {
        const by = ST.map(([k]) => y.records.filter(r => r.st === k).length), x0 = i * slot + (slot - per * p) / 2, rows = Math.ceil(y.n / per);
        const g = ui.sv('g', x3Id({ class: 'ex3-year' }, 'Installed ' + y.name, iz3N(y.n) + ' arrays', [{ k: 'Support ends first', v: iz3N(by[2]) }, { k: 'Hardware ends first', v: iz3N(by[1]) }, { k: 'Lapsed', v: iz3N(by[0]) }], 'Calendar year installed', 'Installed year', true));
        g.append(ui.sv('rect', { class: 'ex3-hit', x: (i * slot + 2).toFixed(1), y: base - rows * p - 30, width: (slot - 4).toFixed(1), height: rows * p + 58 }));
        let j = 0; ST.forEach(([k, c], si) => { for (let m = 0; m < by[si]; m++, j++) g.append(ui.sv('rect', { class: 'ex3-unit', x: (x0 + (j % per) * p).toFixed(2), y: (base - 1 - (Math.floor(j / per) + 1) * p).toFixed(2), width: sz.toFixed(2), height: sz.toFixed(2), rx: Math.min(1.2, sz / 4).toFixed(2), fill: c })); });
        g.append(x3T(ui, i * slot + slot / 2, base - rows * p - 9, iz3N(y.n), 'ex3-v ex3-v-l', 'middle'), x3T(ui, i * slot + slot / 2, base + 22, y.name, 'ex3-ax', 'middle'));
        k1.push(g); tr.push({ shown: iz3N(y.n) + ' arrays', label: 'Installed ' + y.name, line: ST.map(([, , l], si) => iz3N(by[si]) + ' ' + l.toLowerCase()).join(' · '), src: 'r3lcModel k4.bought by st' });
      });
      p1 = x3Panel(ui, 0, PW, 'How old is the estate?', `Every array by the year it was installed · one square an array${noY ? ' · ' + iz3N(noY) + ' without a year' : ''}`,
        x3Key(ui, ST.slice().reverse().map(([, c, l]) => ({ c, l }))), [ui.at(x3Svg(ui, PW, 286, 'Every array by calendar year installed, one square an array, coloured by where its support stands', 'ex3-settle', k1), 0, 64)]);
    }
    /* 2 · when the hardware reaches end of life: the arrays still under support, a running total by model end-of-life fiscal year */
    const live = R.filter(r => r.st !== 'lapsed'), E = new Map(); let none = 0;
    live.forEach(r => { const k = r.k4 && r.k4.eol; if (!k || k === 'none') { none++; return; } const fy = 2000 + Number(k.slice(1)); if (!isFinite(fy)) { none++; return; } E.set(fy, (E.get(fy) || 0) + 1); });
    const fys = [...E.keys()].sort((a, b) => a - b); let p2 = null;
    if (fys.length >= 2) {
      const f0 = fys[0], f1 = fys[fys.length - 1], tot = live.length - none, pts = [{ fy: f0 - 1, add: 0, c: 0 }]; let c = 0;
      for (let fy = f0; fy <= f1; fy++) { const add = E.get(fy) || 0; c += add; pts.push({ fy, add, c }); }
      const x0 = 44, x1 = PW - 20, base = 236, ty = 56, X = i => x0 + (x1 - x0) * i / (pts.length - 1), Yv = v => base - (base - ty) * v / tot, k2 = [];
      const step = tot > 1500 ? 500 : tot > 600 ? 200 : tot > 150 ? 50 : 10;
      for (let v = step; v < tot; v += step) k2.push(ui.sv('line', { class: 'ex3-grid', x1: x0, y1: Yv(v).toFixed(1), x2: x1, y2: Yv(v).toFixed(1) }), x3T(ui, x0 - 8, Yv(v) + 4, iz3N(v), 'ex3-ax', 'end'));
      k2.push(ui.sv('line', { class: 'ex3-floor', x1: x0, y1: base + .5, x2: x1, y2: base + .5 }));
      const lineD = pts.map((pt, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ',' + Yv(pt.c).toFixed(1)).join('');
      k2.push(ui.sv('path', { class: 'ex3-area', d: lineD + `L${X(pts.length - 1).toFixed(1)},${base}L${X(0).toFixed(1)},${base}Z` }), ui.sv('path', { class: 'dk2-line ex3-line', d: lineD }));
      const T0 = L.T0, fyT = L.fy0, iT = pts.findIndex(pt => pt.fy === fyT);
      if (iT > 0) { const a = Date.UTC(fyT - 1, 1, 1), b = Date.UTC(fyT, 1, 1), xt = X(iT - 1) + (X(iT) - X(iT - 1)) * Math.max(0, Math.min(1, (T0 - a) / (b - a)));
        k2.push(ui.sv('line', { class: 'ex3-today', x1: xt.toFixed(1), y1: ty - 22, x2: xt.toFixed(1), y2: base }), x3T(ui, xt + 5, ty - 12, 'Today', 'ex3-today-l')); }
      const hz = fyT + 1;   /* the horizon the Fleet slide reports: end of life by the next fiscal year */
      pts.forEach((pt, i) => {
        if (i) k2.push(x3T(ui, (X(i - 1) + X(i)) / 2, base + 22, r3lcFy(pt.fy), 'ex3-ax', 'middle'));
        if (!i) return;
        const g = ui.sv('g', x3Id({ class: 'ex3-pt' }, 'By the end of ' + r3lcFy(pt.fy), iz3N(pt.c) + ' arrays', [{ k: 'Reach end of life in ' + r3lcFy(pt.fy), v: pt.add ? '+' + iz3N(pt.add) : 'None' }, { k: 'Share of ' + iz3N(tot), v: x3Pct(pt.c, tot) }], 'Model end of life on record · arrays under support', 'End of life', true));
        g.append(ui.sv('circle', { class: 'ex3-hit', cx: X(i).toFixed(1), cy: Yv(pt.c).toFixed(1), r: 16 }),
          ui.sv('circle', { class: 'ex3-dotp' + (pt.fy === hz ? ' ex3-dotp-on' : ''), cx: X(i).toFixed(1), cy: Yv(pt.c).toFixed(1), r: pt.fy === hz ? 5.5 : 4.5 }));
        if (pt.add || i === pts.length - 1) g.append(x3T(ui, X(i) - 8, Yv(pt.c) - 11, iz3N(pt.c) + (pt.fy === hz ? ' · ' + x3Pct(pt.c, tot) : ''), 'ex3-v' + (pt.fy === hz ? ' ex3-v-on' : ''), 'end'));
        k2.push(g); tr.push({ shown: iz3N(pt.c) + ' arrays', label: 'By the end of ' + r3lcFy(pt.fy), line: (pt.add ? '+' + iz3N(pt.add) : 'none') + ' in ' + r3lcFy(pt.fy), src: 'r3lcModel k4.eol, st≠lapsed, running total' });
      });
      p2 = x3Panel(ui, 824, PW, 'When does the hardware reach end of life?', `Running total of the ${iz3N(tot)} arrays under support, by the fiscal year their model ends${none ? ' · ' + iz3N(none) + ' without a year' : ''}`,
        null, [ui.at(x3Svg(ui, PW, 286, 'Arrays under support reaching model end of life, running total by fiscal year', null, k2), 0, 64)]);
    }
    if (!p1 && !p2) return x3LcPrev.chart.call(this, ctx);
    return { nodes: [p1, p2].filter(Boolean), kind: 'ex3-installed-years-eol-running-total', aria: 'How old the estate is, by year installed; and when the hardware under support reaches end of life', trace: tr };
  };

  /* ── Capacity: the Capacity tab's own reading — every reporting array by how full (its 85% line), where the capacity sits by product
     line (used, free, data reduction), and the fullest arrays by name ── */
  const x3CpPrev = { ins: A.cp.ins, lead: A.cp.lead, chart: A.cp.chart };
  A.cp.ins = function (ctx) {
    const I = x3CpPrev.ins.call(this, ctx); if (!I || !I.C || !I.C.recs.length) return I;
    return iz3Cache(ctx.M, 'x3-cp', () => {
      const C = I.C, N = C.recs.length, p85 = C.recs.filter(c => c.u > 85), s85 = new Set(p85.map(c => c.sid)).size;
      const sups = [p85.length ? { k: 'Past 85% full', v: iz3N(p85.length) + (p85.length === 1 ? ' array' : ' arrays'), d: 'at ' + iz3N(s85) + ' of ' + iz3N(C.nSites) + ' sites' }
        : { k: 'Past 85% full', v: 'None', d: 'no reporting array is past 85%' },
        { k: 'Usable capacity', v: iz3Cap(C.useT), d: 'raw ' + iz3Cap(C.rawT) + ' on the same arrays' }];
      return Object.assign({}, I, { sups, x3: { p85: p85.length, s85 }, tiles: x3Cap1(I.tiles),
        big: Object.assign({}, I.big, { foot: 'Across the ' + iz3N(N) + ' of ' + iz3N(N + C.dark.length) + ' arrays that report fill' }),
        trace: (I.trace || []).filter(t => !/^Reporting (raw|usable) capacity$/.test(t.label)).concat([
          { shown: sups[0].v, label: 'Past 85% full', line: sups[0].d, src: 'r3cpModel used_pct > 85, as the Capacity tab’s instrument' },
          { shown: sups[1].v, label: 'Usable capacity', line: sups[1].d, src: 'r3cpModel useT / rawT' }]) });
    });
  };
  A.cp.lead = function (ctx) {
    const I = ctx.ins, ui = ctx.ui; if (!I || !I.C || !I.C.recs.length || !I.C.rawT) return x3CpPrev.lead.call(this, ctx);
    const C = I.C, recs = C.recs, N = recs.length, nb = 40, st = 100 / nb, B = Array.from({ length: nb }, () => ({ n: 0, use: 0 }));
    recs.forEach(c => { const u = Math.max(0, Math.min(100, c.u)), k = u <= 0 ? 0 : Math.min(nb - 1, Math.ceil(u / st) - 1); B[k].n++; B[k].use += c.usable; });
    const pct = x3Sum(recs, c => c.raw * Math.max(0, Math.min(100, c.u))) / C.rawT, shown = I.big && I.big.value;
    const W = X3G.cw, H = 140, floor = 100, top = 40, slot = W / nb, bw = Math.max(3, slot - 3.5), mx = Math.max(...B.map(b => b.n)) || 1, sc = (floor - top) / mx, X = u => W * u / 100, k85 = Math.round(85 / st);
    const band = u => (typeof r3cpBand === 'function' && typeof R3CP_B !== 'undefined' ? R3CP_B[r3cpBand(u)] : '');
    const kids = [ui.sv('path', { class: 'ex3-win ex3-win-bad', d: `M${X(85).toFixed(1)},22H${W}V${floor}H${X(85).toFixed(1)}Z` }), x3T(ui, W - 2, 35, 'Past 85%', 'ex3-win-l ex3-bad-l', 'end'),
      ui.sv('line', { class: 'ex3-floor', x1: 0, y1: floor + .5, x2: W, y2: floor + .5 })];
    B.forEach((b, k) => {
      if (!b.n) return; const lo = +(k * st).toFixed(1), hi = +((k + 1) * st).toFixed(1), mid = (lo + hi) / 2;
      const g = ui.sv('g', x3Id({ class: 'ex3-slot' }, `${lo}–${hi}% full`, iz3N(b.n) + (b.n === 1 ? ' array' : ' arrays'), [{ k: 'Share of reporting arrays', v: x3Pct(b.n, N) }, { k: 'Usable capacity', v: iz3Cap(b.use) }, { k: 'Capacity band', v: band(mid) }], null, null, false));
      g.append(ui.sv('rect', { class: 'ex3-hit', x: (k * slot).toFixed(1), y: 18, width: slot.toFixed(1), height: floor - 16 }), x3Col(ui, k * slot + (slot - bw) / 2, bw, floor, [{ v: b.n, c: k >= k85 ? X3.bad : X3.blueS }], sc).g);
      kids.push(g);
    });
    [0, 25, 50, 75, 85, 100].forEach(u => { const x = X(u), red = u === 85;
      kids.push(ui.sv('line', { class: 'ex3-tick' + (red ? ' ex3-tick-bad' : ''), x1: x.toFixed(1), y1: floor + 1, x2: x.toFixed(1), y2: floor + 6 }), x3T(ui, x, floor + 19, u + '%', 'ex3-ax' + (red ? ' ex3-bad-l' : ''), u === 0 ? 'start' : u === 100 ? 'end' : 'middle')); });
    const xn = X(pct);   /* the needle: in use, raw-capacity weighted, as the tab's row and the figure beside */
    kids.push(ui.sv('line', { class: 'ex3-needle', x1: xn.toFixed(1), y1: 26, x2: xn.toFixed(1), y2: floor }),
      ui.sv('text', { class: 'ex3-needle-l', x: (xn + 6).toFixed(1), y: 35 }, [ui.sv('tspan', null, ['In use ']), ui.sv('tspan', { class: 'ex3-needle-v' }, [shown || Math.round(pct) + '%'])]));
    const aria = `${iz3N(N)} reporting arrays by how full they are, in 2.5-point steps; in use ${shown || Math.round(pct) + '%'} raw-capacity weighted; ${iz3N(I.x3 ? I.x3.p85 : 0)} past 85%`;
    const trace = R3CP_TR(B, st).concat([{ shown: shown || Math.round(pct) + '%', label: 'In use', src: 'r3cpModel raw-weighted used_pct (needle)' }]);
    return { nodes: [x3Cap(ui, 'Arrays by how full they are', iz3N(N) + ' reporting arrays · 2.5-point steps'), x3Svg(ui, W, H, aria, null, kids)], aria, kind: 'ex3-capacity-histogram', geo: X3G, trace };
  };
  function R3CP_TR(B, st) {   /* the bands the tab names, for the trace (each bin's own count is in its card) */
    if (typeof R3CP_E === 'undefined' || typeof R3CP_B === 'undefined') return [];
    return R3CP_B.map((l, i) => ({ shown: iz3N(x3Sum(B.filter((b, k) => (k + .5) * st > R3CP_E[i] && (k + .5) * st <= R3CP_E[i + 1]), b => b.n)) + ' arrays', label: l, src: 'r3cpModel by R3CP_E bands' }));
  }
  A.cp.chart = function (ctx) {
    const I = ctx.ins, ui = ctx.ui; if (!I || !I.C || !I.C.recs.length || typeof r3BkPl !== 'function') return x3CpPrev.chart.call(this, ctx);
    const C = I.C, recs = C.recs, PW = 744, PLN = typeof R3BK_PLN !== 'undefined' ? R3BK_PLN : {}, tr = [], clamp = u => Math.max(0, Math.min(100, u));
    /* 1 · where the capacity sits: usable capacity by product line, used and free, and each line's recorded data reduction */
    const lines = iz3Groups(recs.filter(c => c.usable > 0), c => r3BkPl(c.model), k => k, c => c.usable).map(g => {
      const used = x3Sum(g.records, c => c.usable * clamp(c.u) / 100), d = g.records.map(c => c.drr).filter(v => v != null);
      return Object.assign(g, { used, free: Math.max(0, g.v - used), drr: d.length ? x3Sum(d, v => v) / d.length : null, nd: d.length });
    }).sort((a, b) => b.v - a.v).slice(0, 7);
    const nL = lines.length, rh = Math.min(50, Math.floor(258 / Math.max(1, nL))), lx = 196, tw = PW - lx - 132 - 96, mx = Math.max(...lines.map(l => l.v)) || 1, sc = tw / mx;
    const k1 = [x3T(ui, lx, 11, 'Usable capacity', 'ex3-th'), x3T(ui, PW, 11, 'Data reduction', 'ex3-th', 'end')];
    lines.forEach((l, i) => {
      const y = 26 + i * rh, name = PLN[l.k] || l.k, us = x3Pct(l.used, l.v), dr = l.drr == null ? '—' : l.drr.toFixed(1) + '×';
      const g = ui.sv('g', x3Id({ class: 'ex3-row' }, name, iz3Cap(l.v), [{ k: 'Used', v: us + ' · ' + iz3Cap(l.used) }, { k: 'Free', v: iz3Cap(l.free) }, { k: 'Data reduction', v: dr + (l.nd ? ' · mean of ' + iz3N(l.nd) + ' readings' : '') }], iz3N(l.n) + ' reporting arrays · usable capacity', 'Product line', true,
        l.v > 0 ? { k: 'meter', cap: 'Used of usable', v: l.used, hi: l.v, lt: iz3Cap(l.used) + ' used · ' + us, rt: iz3Cap(l.v) + ' usable', hide: ['Used'] } : null));
      g.append(ui.sv('rect', { class: 'ex3-hit', x: 0, y: y - 5, width: PW, height: rh - 2 }), ui.sv('line', { class: 'ex3-rule', x1: 0, y1: y - 6.5, x2: PW, y2: y - 6.5 }),
        x3T(ui, 0, y + 15, name, 'ex3-rn'), x3T(ui, 0, y + 33, iz3N(l.n) + (l.n === 1 ? ' array' : ' arrays'), 'ex3-rs'));
      const b = x3HBar(ui, lx, y + 4, 20, [{ v: l.used, c: X3.blue }, { v: l.free, c: X3.blueF }], sc);
      g.append(b.g, x3T(ui, b.end + 10, y + 15, iz3Cap(l.v), 'ex3-rv'), x3T(ui, b.end + 10, y + 32, us + ' used', 'ex3-rv2'), x3T(ui, PW, y + 19, dr, 'ex3-rd', 'end'));
      k1.push(g); tr.push({ shown: iz3Cap(l.v), label: name, line: us + ' used · ' + iz3Cap(l.free) + ' free · data reduction ' + dr, src: 'r3cpModel by r3BkPl(model): usable, used = usable × used_pct, mean drr' });
    });
    if (nL) k1.push(ui.sv('line', { class: 'ex3-rule', x1: 0, y1: 26 + nL * rh - 6.5, x2: PW, y2: 26 + nL * rh - 6.5 }));
    const p1 = x3Panel(ui, 0, PW, 'Where does the capacity sit?', 'Usable capacity by product line, used and free · data reduction is the mean recorded ratio',
      x3Key(ui, [{ c: X3.blue, l: 'Used' }, { c: X3.blueF, l: 'Free', cls: 'ex3-k-free' }]), [ui.at(x3Svg(ui, PW, 286, 'Usable capacity by product line, used and free, with data reduction', null, k1), 0, 64)]);
    /* 2 · the fullest arrays, by name: the register's own fields */
    const topA = recs.slice().sort((a, b) => b.u - a.u || b.usable - a.usable).slice(0, 6), tb = v => (typeof r3cpTB === 'function' ? r3cpTB(v) : iz3Cap(v));
    const head = ui.el('div', 'ex3-led-h', [ui.el('span', null, 'Array'), ui.el('span', null, 'How full'), ui.el('span', null, 'Last 30 days'), ui.el('span', null, 'Usable free')], { 'aria-hidden': 'true' });
    const rows = topA.map(c => {
      const u = clamp(c.u), us = Math.round(u) + '%', gs = c.g == null ? '—' : (c.g > 0 ? '+' : c.g < 0 ? '−' : '') + Math.abs(c.g).toFixed(1) + ' pts', fr = tb(c.usable * (100 - u) / 100), hot = c.u > 85;
      const meter = ui.el('span', 'ex3-meter', [ui.el('i', null, null, { style: `width:${u.toFixed(1)}%;background:${x3Grad(hot ? X3.bad : X3.blue)}` }), ui.el('em', null, null, { style: 'left:85%' })], { 'aria-hidden': 'true' });
      tr.push({ shown: us, label: c.host, line: [c.model, c.site].filter(Boolean).join(' · '), src: 'r3cpModel record: used_pct, util_change_30d, usable_tb' });
      return ui.el('div', 'ex3-led-r', [ui.el('span', 'ex3-led-a', [ui.el('b', null, c.host), ui.el('small', null, [c.model, c.site].filter(Boolean).join(' · '))]),
        ui.el('span', 'ex3-led-f', [meter, ui.el('b', null, us, { 'data-dk2-num': c.host + ', how full', 'data-dk2-ctx': 'Used share of usable capacity' })]),
        ui.el('span', 'ex3-led-g' + (c.g > 0 ? ' ex3-up' : ''), gs), ui.el('span', 'ex3-led-u', fr)],
        x3Id({}, c.host, us + ' full', [{ k: 'Model', v: c.model || '—' }, { k: 'Site', v: c.site || '—' }, { k: 'Usable', v: tb(c.usable) }], (c.g == null ? '' : gs + ' in 30 days · ') + fr + ' free', 'Array', true));
    });
    const p2 = x3Panel(ui, 824, PW, 'Which arrays are closest to full?', `The six fullest of the ${iz3N(recs.length)} reporting arrays, from the register`, null,
      [ui.at(ui.el('div', 'ex3-led', [head].concat(rows), { role: 'group', 'aria-label': 'The six fullest reporting arrays' }), 0, 64, PW)]);
    return { nodes: [p1, p2], kind: 'ex3-product-capacity-fullest-arrays', aria: 'Where the capacity sits by product line, and the fullest reporting arrays', trace: tr };
  };


  /* ── Service, uniform header: cases opened in each of the last 8 quarters; the ones still open sit at the foot in petrol (with any older open cases in the key) and add up to
        the open queue. The severity split moves below, beside the category ledger, in place of the 8-quarter case book. ── */
  function x3SvLead({ ins, M, ui }) {
    const V = ins && ins.model || sv3Model(M); if (!V) return null;
    const Q = x3Spine(V.T); if (Q[Q.length - 1].q - 1 !== V.qNow) return null;   /* sv3 keys a quarter as fy*4 + (qn − 1) */
    Q.forEach(x => {
      const cs = V.C.filter(c => c.q === x.q - 1), o = cs.filter(c => c.open).length;
      Object.assign(x, { n: cs.length, o, v: cs.length, segs: cs.length ? [{ v: o, c: X3.petrol }, { v: cs.length - o, c: X3.blueL }] : null,
        facts: cs.length ? [{ k: 'Opened', v: iz3N(cs.length) }, { k: 'Still open', v: iz3N(o) }, { k: 'Closed since', v: iz3N(cs.length - o) }] : [{ k: 'Cases', v: 'None on record' }],
        note: (x.cur ? 'Current quarter, to ' + x3Day(V.T) : 'Opened in ' + x.label) + ' · status as of ' + x3Day(V.T), line: cs.length ? iz3N(o) + ' still open' : '' });
    });
    const inQ = x3Sum(Q, x => x.o || 0), older = V.open.length - inQ;
    return x3Q12(ui, { Q, fmt: iz3N, none: 'No cases on record', T0: V.T, cap: 'Cases opened by fiscal quarter', sub: 'the last ' + X3N,
      keyIn: [{ c: X3.petrol, l: 'Still open', n: iz3N(inQ) }, { c: X3.blueL, l: 'Closed' }].concat(older > 0 ? [{ c: X3.blueF, l: 'Opened earlier, still open', n: iz3N(older) }] : []),
      aria: 'Cases opened by fiscal quarter, the last ' + X3N + ', with the ones still open', kind: 'ex3-q12-cases', src: 'sv3Model: cases by created quarter; status as of the workbook' });
  }
  const x3SvChart0 = A.svc.chart;
  function x3SvChart(ctx) {
    const base = x3SvChart0(ctx), V = ctx.ins && ctx.ins.model || sv3Model(ctx.M), ui = ctx.ui; if (!base || !V || !V.open.length || base.nodes.length < 4) return base;
    const RX = 976, RW = 592, rows = V.severities, max = Math.max(1, ...rows.map(r => r.nOpen)), x0 = 128, room = RW - x0 - 70, rh = 62, kids = [];
    const trace = base.trace.filter(t => /^r3csLedger/.test(t.src || ''));
    rows.forEach((r, i) => {
      const y = 8 + i * rh, sys = r.nOpen - r.customer;
      const g = ui.sv('g', x3Id({ class: 'ex3-row' }, r.l, iz3N(r.nOpen) + ' open', [{ k: 'Raised by customer', v: iz3N(r.customer) }, { k: 'Raised by systems', v: iz3N(sys) }, { k: 'Share of the open queue', v: x3Pct(r.nOpen, V.open.length) }],
        'Open cases as of ' + x3Day(V.T), 'Severity', true));
      g.append(ui.sv('rect', { class: 'ex3-hit', x: 0, y: y - 6, width: RW, height: rh - 4 }), x3T(ui, 0, y + 21, r.l, 'ex3-rn'));
      if (r.nOpen) { const b = x3HBar(ui, x0, y + 6, 22, [{ v: r.customer, c: r.c }, { v: sys, c: x3Mix(r.c, .62) }], room / max); g.append(b.g, x3T(ui, b.end + 10, y + 23, iz3N(r.nOpen), 'ex3-v', 'start')); }
      else g.append(x3T(ui, x0, y + 23, 'None open', 'ex3-none', 'start'));
      kids.push(g); trace.push({ shown: iz3N(r.nOpen), label: r.l, line: iz3N(r.customer) + ' raised by the customer', src: 'sv3Model: open cases by severity and origin' });
    });
    const aria = 'Open cases by severity, raised by the customer or by systems: ' + rows.map(r => r.l + ' ' + iz3N(r.nOpen)).join('; ');
    const nodes = base.nodes.slice(0, 3).concat([ui.at(ui.cap('Open cases by severity', 'solid: raised by the customer · pale: by systems'), RX, 0, RW),
      ui.at(ui.el('div', null, x3Svg(ui, RW, 8 + rows.length * rh, aria, null, kids), { style: 'position:absolute' }), RX, 48, RW, 8 + rows.length * rh)]);
    return { nodes, kind: 'ex3-category-ledger-severity', aria: 'Cases by category, and the open queue by severity and origin', trace };
  }
  A.svc.lead = x3SvLead; A.svc.chart = x3SvChart;

  /* ── Fleet, uniform header: today's arrays counted at the end of each of the last 8 quarters by install date ── */
  function x3Fl(I) {
    const T = Date.parse(String(typeof D !== 'undefined' && D.meta && D.meta.today || '')); if (!Number.isFinite(T) || !I || !I.F || !I.F.recs) return null;
    const ts = I.F.recs.map(r => Date.parse(String(r.s && r.s.installed || ''))); if (!ts.length || ts.some(t => !Number.isFinite(t))) return null;
    const Q = x3Spine(T), end = q => Math.min(x3QStart(q + 1), T + 864e5);
    Q.forEach(x => { x.v = ts.filter(t => t < end(x.q)).length; x.add = ts.filter(t => t >= x3QStart(x.q) && t < end(x.q)).length; });
    return { T, Q, n: ts.length, base0: ts.filter(t => t < x3QStart(Q[0].q)).length };
  }
  const x3FlIns0 = A.fleet.ins, x3FlLead0 = A.fleet.lead;
  A.fleet.ins = function (ctx) {
    const I = x3FlIns0.call(this, ctx); if (!I) return I; const G = x3Fl(I); if (!G || G.Q[G.Q.length - 1].v !== G.n) return I;
    const last = G.Q[G.Q.length - 2], sups = [{ k: 'Added · last ' + X3N + ' quarters', v: '+' + iz3N(G.n - G.base0), d: 'From ' + iz3N(G.base0) + ' before ' + G.Q[0].label },
      { k: 'Added · ' + last.label, v: last.add ? '+' + iz3N(last.add) : 'None', d: 'The last full quarter' }];
    return Object.assign({}, I, { x3: G, sups, claim: ['The installed base over the last ' + X3N + ' quarters, with its family and model mix below.'],
      trace: (I.trace || []).filter(t => t.label !== 'Product families' && t.label !== 'Models').concat(sups.map(x => ({ shown: x.v, label: x.k, src: 'r3flModel install dates' }))) });
  };
  A.fleet.lead = function (ctx) {
    const G = ctx.ins && ctx.ins.x3; if (!G) return x3FlLead0.call(this, ctx);
    G.Q.forEach(x => { x.facts = [{ k: 'Installed by then', v: iz3N(x.v) }, { k: 'Added in the quarter', v: x.add ? '+' + iz3N(x.add) : 'None' }];
      x.note = x.cur ? 'Today, ' + x3Day(G.T) : 'At the end of ' + x.label; x.line = x.add ? '+' + iz3N(x.add) + ' in the quarter' : ''; });
    return x3Q12(ctx.ui, { Q: G.Q, fmt: iz3N, mark: G.Q.length - 1, none: 'None installed', T0: G.T, cap: 'Installed arrays at each quarter end', sub: 'the last ' + X3N,
      aria: 'Installed arrays at the end of each fiscal quarter, the last ' + X3N, kind: 'ex3-q12-installed', src: 'r3flModel install dates: arrays installed by each quarter end' });
  };

  /* ── Uniform header, rollout (2026-12-11): every metric slide on the same 12-quarter spine; what is coming looks forward ── */
  /* Win/loss: decided bids by the quarter they closed, won at the foot, lost above; the rate is on the same 12 quarters */
  const x3WlIns0 = A.wl.ins, x3WlLead0 = A.wl.lead;
  A.wl.ins = function (ctx) {
    const I = x3WlIns0.call(this, ctx); if (!I || !I.Q || !I.Q.W || !I.Q.W.dec) return I;
    const T = x3Today(); if (!Number.isFinite(T)) return I;
    const Q = x3Spine(T), a = x3QStart(Q[0].q), b = x3QStart(Q[Q.length - 1].q + 1), dec = I.Q.W.dec.filter(x => x.clT >= a && x.clT < b && (x.st === 'won' || x.st === 'lost'));
    Q.forEach(x => { const xs = dec.filter(d => x3QOf(d.clT) === x.q), w = xs.filter(d => d.st === 'won'), l = xs.filter(d => d.st === 'lost');
      Object.assign(x, { w: w.length, l: l.length, wv: x3Sum(w), lv: x3Sum(l), segs: xs.length ? [{ v: x3Sum(w), c: X3.good }, { v: x3Sum(l), c: x3Mix(X3.bad, .4) }] : null }); });
    const nW = x3Sum(Q, x => x.w), nD = nW + x3Sum(Q, x => x.l), vW = x3Sum(Q, x => x.wv), vD = vW + x3Sum(Q, x => x.lv); if (!nD) return I;
    return Object.assign({}, I, { x3: { Q, T },
      big: { label: 'Win rate · last ' + X3N + ' quarters', value: x3Pct(nW, nD), foot: `${nW} of ${nD} decided bids won · ${x3Money(vW)} of ${x3Money(vD)}` },
      sups: [{ k: 'Decided bids', v: iz3N(nD), d: 'Last ' + X3N + ' quarters' }, { k: 'Decided bid value', v: x3Money(vD), d: 'Won and lost · last ' + X3N + ' quarters' }] });
  };
  A.wl.lead = function (ctx) {
    const G = ctx.ins && ctx.ins.x3; if (!G) return x3WlLead0.call(this, ctx);
    G.Q.forEach(x => { const n = x.w + x.l; x.ro = n ? x3Money(x.wv + x.lv) : null; x.note = 'Bids decided in ' + x.label; x.line = n ? x.w + ' won, ' + x.l + ' lost' : '';
      x.facts = n ? [{ k: 'Bids won', v: iz3N(x.w) }, { k: 'Bids lost', v: iz3N(x.l) }] : [{ k: 'Decided bids', v: 'None' }]; });
    return x3Q12(ctx.ui, { Q: G.Q, fmt: x3Money, none: 'No decided bids', T0: G.T, cap: 'Decided bids by quarter closed', sub: 'the last ' + X3N,
      keyIn: [{ c: X3.good, l: 'Won' }, { c: x3Mix(X3.bad, .4), l: 'Lost' }], aria: 'Decided bid value by quarter closed, won and lost, the last ' + X3N, kind: 'ex3-q12-winloss', src: 'wl4Model decided bids by close quarter' });
  };
  /* Pricing: discount off list in each quarter (value-weighted, the figure's own rows); the window the figure is on is tinted */
  const x3PrIns0 = A.pr.ins, x3PrLead0 = A.pr.lead;
  A.pr.ins = function (ctx) {
    const I = x3PrIns0.call(this, ctx), M = ctx.M; if (!I || !I.Q || typeof r3drRows !== 'function' || typeof r3InWin !== 'function') return I;
    const T = x3Today(); if (!Number.isFinite(T)) return I;
    const rows = memo(M, 'x3prAll', () => { const keep = { sc: state.scopeId, ac: state.accountId };
      try { state.scopeId = M.A; state.accountId = M.A; return r3drRows(R3DR_DIMS).rows; } finally { state.scopeId = keep.sc; state.accountId = keep.ac; } });
    const win = rows.filter(r => r3InWin(r.t, I.Q.W.now)); if (!win.length) return I;
    const Q = x3Spine(T); Q.forEach(x => { const xs = rows.filter(r => x3QOf(r.t) === x.q), L = x3Sum(xs, r => r.L), N = x3Sum(xs, r => r.N); Object.assign(x, { n: xs.length, L, N, v: L > 0 ? Math.max(1e-6, 1 - N / L) : 0 }); });
    const qw = new Set(win.map(r => x3QOf(r.t))), idx = Q.map((x, i) => (qw.has(x.q) ? i : -1)).filter(i => i >= 0);
    return Object.assign({}, I, { x3: { Q, T, win: idx.length ? [Math.min(...idx), Math.max(...idx)] : null } });
  };
  A.pr.lead = function (ctx) {
    const G = ctx.ins && ctx.ins.x3; if (!G) return x3PrLead0.call(this, ctx);
    const fmt = v => (v * 100).toFixed(1) + '%';
    G.Q.forEach((x, i) => { x.line = x.n ? iz3N(x.n) + ' bookings' : ''; x.note = G.win && i >= G.win[0] && i <= G.win[1] ? 'Counts in the headline figure · 1 − net ÷ list' : 'Value-weighted: 1 − net ÷ list';
      x.facts = x.n ? [{ k: 'Bookings', v: iz3N(x.n) }, { k: 'List value', v: x3Money(x.L) }, { k: 'Net', v: x3Money(x.N) }] : [{ k: 'Bookings', v: 'None' }];
      x.viz = x.n && x.L > 0 ? { k: 'meter', cap: 'Net against list', v: x.N, hi: x.L, lt: x3Money(x.N) + ' net', rt: x3Money(x.L) + ' at list', hide: ['List value', 'Net'] } : null; });
    return x3Q12(ctx.ui, { Q: G.Q, fmt, win: G.win, mark: G.win ? G.win[1] : null, none: 'No bookings', T0: G.T, cap: 'Discount off list by fiscal quarter', sub: 'the last ' + X3N + ' · value-weighted',
      aria: 'Discount off list by fiscal quarter, the last ' + X3N, kind: 'ex3-q12-discount', src: 'r3drRows: 1 − net ÷ list by booking quarter' });
  };
  /* the master's own bars when a forward chart cannot be drawn */
  const x3Series = ctx => (ctx.series && ctx.ui.mini ? ctx.ui.mini.bars(ctx.series.bars.map(b => Object.assign({}, b, { tick: b.q.split(' ')[0] })), { cap: ctx.series.label, aria: ctx.series.aria, mark: ctx.series.mark, kind: 'series' }) : null);
  /* Renewals: the next 8 quarters of renewal events (the figure is the tinted first four, as the tab counts them) */
  function x3Rn(M) {
    if (typeof r3RnModel !== 'function' || typeof forAccount !== 'function' || !M || !M.rn) return null;
    const A0 = M.A, bks = forAccount('bookings', A0), R = typeof r3RnScoped === 'function' ? r3RnScoped(() => r3RnModel(A0, bks)) : r3RnModel(A0, bks);
    if (!R || !R.recs || !Number.isFinite(R.T0)) return null;
    const Q = x3SpineFwd(R.T0); if (Q[0].q !== R.cur) return null;
    Q.forEach(x => { const xs = R.recs.filter(r => !r.past && r.q === x.q); Object.assign(x, { rs: xs, n: xs.length, v: x3Sum(xs) }); });
    if (!(M.rn.qs || []).every((m, i) => Q[i] && Q[i].n === m.n && Math.abs(Q[i].v - m.v) < 1)) return null;   /* the tab's four quarters are these */
    return { Q, T: R.T0, later: R.recs.filter(r => !r.past && r.q > Q[Q.length - 1].q) };
  }
  A.rn.lead = function (ctx) {
    const G = x3Rn(ctx.M); if (!G) return x3Series(ctx);
    G.Q.forEach((x, i) => { x.line = x.n ? iz3N(x.n) + ' events' : ''; x.note = i < 4 ? 'Within the next 12 months' : 'Due after the next 12 months';
      x.facts = x.n ? [{ k: 'Renewal events', v: iz3N(x.n) }, { k: 'Largest', v: x3Money(Math.max(...x.rs.map(r => r.v))) }] : [{ k: 'Renewal events', v: 'None' }]; });
    return x3Q12(ctx.ui, { Q: G.Q, fwd: true, fmt: x3Money, win: [0, 3], none: 'None due', T0: G.T, cap: 'Renewal events due by fiscal quarter',
      sub: 'the next ' + X3N + (G.later.length ? ' · ' + iz3N(G.later.length) + ' due later' : ''), aria: 'Renewal value due by fiscal quarter, the next ' + X3N, kind: 'ex3-q12-renewals', src: 'r3RnModel events by due quarter (not past)' });
  };
  /* Pipeline: open deals by the quarter they are expected to close, the next 12 (a past close date counts in the current quarter) */
  function x3Pipe(M) {
    if (typeof pl4Model !== 'function' || !M || !M.A) return null; const P = pl4Model(M.A); if (!P || !P.open || !P.k1) return null;
    const T = x3Today(); if (!Number.isFinite(T)) return null; const Q = x3SpineFwd(T), q0 = Q[0].q, rows = P.open.map(x => ({ x, q: x3QOf(Date.parse(x.cl)) }));
    if (rows.some(r => !Number.isFinite(r.q))) return null;
    Q.forEach((y, i) => { const xs = rows.filter(r => (i === 0 ? r.q <= q0 : r.q === y.q)); Object.assign(y, { rs: xs, n: xs.length, v: x3Sum(xs, r => r.x.v), late: xs.filter(r => r.q < q0).length }); });
    const later = rows.filter(r => r.q > Q[Q.length - 1].q); if (Math.abs(x3Sum(Q) + x3Sum(later, r => r.x.v) - P.k1.v) > 1) return null;
    return { Q, T, later };
  }
  const x3PipeLead0 = A.pipe.lead;
  A.pipe.lead = function (ctx) {
    const G = x3Pipe(ctx.M); if (!G) return x3PipeLead0.call(this, ctx);
    G.Q.forEach(x => { x.line = x.n ? iz3N(x.n) + ' deals' : ''; x.note = x.late ? iz3N(x.late) + ' with a close date already past' : 'Expected to close in ' + x.label;
      x.facts = x.n ? [{ k: 'Open deals', v: iz3N(x.n) }, { k: 'Largest', v: x3Money(Math.max(...x.rs.map(r => r.x.v))) }] : [{ k: 'Open deals', v: 'None' }]; });
    return x3Q12(ctx.ui, { Q: G.Q, fwd: true, fmt: x3Money, none: 'None closing', T0: G.T, cap: 'Open pipeline by expected close quarter',
      sub: 'the next ' + X3N + (G.later.length ? ' · ' + iz3N(G.later.length) + ' later' : ''), aria: 'Open pipeline by expected close quarter, the next ' + X3N, kind: 'ex3-q12-pipeline', src: 'pl4Model open deals by close date' });
  };
  /* Lifecycle: the next 8 quarters of support endings (the tinted first four are the figure); lapsed is a tile, later is said once */
  const x3LcLead1 = A.lc.lead;
  A.lc.lead = function (ctx) {
    const I = ctx.ins, T = x3Today(); if (!I || !I.L || !I.L.recs || !I.L.recs.length || !Number.isFinite(T)) return x3LcLead1.call(this, ctx);
    const L = I.L, R = L.recs, tq = L.tq, Q = x3SpineFwd(T); if (Q[0].q - 1 !== tq) return x3LcLead1.call(this, ctx);   /* lifecycle keys: fy*4 + (qn − 1) */
    const live = R.filter(r => r.st !== 'lapsed'), cnt = (xs, st) => xs.filter(r => r.st === st).length;
    Q.forEach(x => { const k = x.q - 1, xs = live.filter(r => r.ck === 'A' + k || (r.ck === 'L' && r.q === k));
      Object.assign(x, { rs: xs, n: xs.length, v: xs.length, sup: cnt(xs, 'sup'), hw: cnt(xs, 'hw'), segs: xs.length ? [{ v: cnt(xs, 'sup'), c: X3.good }, { v: cnt(xs, 'hw'), c: X3.warn }] : null }); });
    const inQ = x3Sum(Q, x => x.n), later = live.length - inQ; if (later < 0) return x3LcLead1.call(this, ctx);
    const due = R.filter(r => r.due12), win = due.length === x3Sum(Q.slice(0, 4), x => x.n) ? [0, 3] : null;
    Q.forEach((x, i) => { x.line = x.n ? iz3N(x.sup) + ' support first · ' + iz3N(x.hw) + ' hardware first' : ''; x.note = i < 4 ? 'Within the next 12 months' : 'Support ends in this quarter';
      x.facts = x.n ? [{ k: 'Support ends first', v: iz3N(x.sup) }, { k: 'Hardware ends first', v: iz3N(x.hw) }, { k: 'Support ARR', v: iz3Money(x3Sum(x.rs, r => r.arr)) }] : [{ k: 'Arrays', v: 'None' }]; });
    return x3Q12(ctx.ui, { Q, fwd: true, fmt: iz3N, win, none: 'None ending', T0: T, cap: 'When support ends', sub: 'the next ' + X3N + ' quarters' + (later ? ' · ' + iz3N(later) + ' later' : ''),
      keyIn: [{ c: X3.good, l: 'Support ends first' }, { c: X3.warn, l: 'Hardware ends first' }], aria: 'Arrays whose support ends, by fiscal quarter, the next ' + X3N, kind: 'ex3-q12-lifecycle', src: 'r3lcModel end quarter (ck/q), not lapsed' });
  };
  /* Capacity: usable capacity at each quarter end from the monthly capacity history, the used part at the foot in petrol */
  function x3Cp(M) {
    if (typeof forAccount !== 'function' || !M || !M.A) return null; const H = forAccount('capacity_history', M.A); if (!H || !H.length) return null;
    const T = x3Today(); if (!Number.isFinite(T)) return null; const Q = x3Spine(T), byM = new Map();
    H.forEach(r => { const k = String(r.month).slice(0, 7), o = byM.get(k) || { u: 0, d: 0 }; o.u += +r.usable_tb || 0; o.d += +r.used_tb || 0; byM.set(k, o); });
    const months = [...byM.keys()].sort();
    Q.forEach(x => { const a = x3QStart(x.q), b = x3QStart(x.q + 1), inQ = months.filter(m => { const t = Date.parse(m + '-01'); return t >= a && t < b && t <= T; }), m = inQ[inQ.length - 1];
      if (m) { const o = byM.get(m); Object.assign(x, { m, u: o.u, d: o.d, v: o.u, segs: [{ v: o.d, c: X3.petrol }, { v: Math.max(0, o.u - o.d), c: X3.blueL }] }); } else x.v = 0; });
    const last = Q[Q.length - 1]; if (!last.u) return null;
    return { Q, T, last, mon: new Date(Date.parse(last.m + '-01')).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }) };
  }
  const x3CpIns1 = A.cp.ins, x3CpLead1 = A.cp.lead;
  A.cp.ins = function (ctx) {
    const I = x3CpIns1.call(this, ctx); if (!I) return I; const G = x3Cp(ctx.M); if (!G) return I;
    const past = (I.sups || []).find(x => /^Past 85%/.test(x.k));
    return Object.assign({}, I, { x3: G,
      big: { label: 'Usable capacity · ' + G.mon, value: iz3Cap(G.last.u), foot: 'Capacity history, all sites · ' + iz3Cap(G.last.d) + ' in use' },
      sups: [{ k: 'In use', v: x3Pct(G.last.d, G.last.u), d: 'Used of usable · ' + G.mon }].concat(past ? [past] : []) });
  };
  A.cp.lead = function (ctx) {
    const G = ctx.ins && ctx.ins.x3; if (!G) return x3CpLead1.call(this, ctx);
    G.Q.forEach(x => { x.line = x.u ? x3Pct(x.d, x.u) + ' in use' : ''; x.note = x.m ? 'Capacity history, ' + new Date(Date.parse(x.m + '-01')).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }) : null;
      x.facts = x.u ? [{ k: 'Usable', v: iz3Cap(x.u) }, { k: 'Used', v: iz3Cap(x.d) + ' · ' + x3Pct(x.d, x.u) }, { k: 'Free', v: iz3Cap(Math.max(0, x.u - x.d)) }] : [{ k: 'Capacity history', v: 'None' }]; });
    return x3Q12(ctx.ui, { Q: G.Q, fmt: iz3Cap, none: 'No history', T0: G.T, cap: 'Usable capacity at each quarter end', sub: 'the last ' + X3N,
      keyIn: [{ c: X3.petrol, l: 'Used' }, { c: X3.blueL, l: 'Free' }], aria: 'Usable capacity at the end of each fiscal quarter, used and free, the last ' + X3N, kind: 'ex3-q12-capacity', src: 'capacity_history: usable and used, all sites, last month of each quarter' });
  };
  /* Lifetime value: the model's own monthly history, read at each quarter end; revenue composition moves below, beside the bridge */
  const x3LtvLead0 = A.ltv.lead, x3LtvChart0 = A.ltv.chart;
  A.ltv.lead = function (ctx) {
    const M = ctx.M, T = x3Today(); let H = null; try { H = typeof clvHistory === 'function' ? clvHistory(M.A) : null; } catch (e) { H = null; }
    if (!H || !H.length || !Number.isFinite(T)) return x3LtvLead0.call(this, ctx);
    const Q = x3Spine(T); Q.forEach(x => { const pts = H.filter(p => { const t = Date.parse(p.date); return t <= T && x3QOf(t) === x.q; }), p = pts[pts.length - 1]; Object.assign(x, { p, v: p ? p.total : 0 }); });
    if (!Q[Q.length - 1].v) return x3LtvLead0.call(this, ctx);
    Q.forEach(x => { x.note = x.p ? 'Model as of ' + x3Day(Date.parse(x.p.date)) : null; x.facts = x.p ? [{ k: 'Modelled lifetime value', v: x3Money(x.v) }] : [{ k: 'Model history', v: 'None' }]; });
    if (ctx.ins) ctx.ins.x3 = true;
    return x3Q12(ctx.ui, { Q, fmt: x3Money, mark: Q.length - 1, none: 'No model history', T0: T, cap: 'Modelled lifetime value at each quarter end', sub: 'the last ' + X3N,
      aria: 'Modelled lifetime value at the end of each fiscal quarter, the last ' + X3N, kind: 'ex3-q12-ltv', src: 'clvHistory: monthly model totals, last point in each quarter' });
  };
  A.ltv.chart = function (ctx) {
    const V = ctx.ins && ctx.ins.V; if (!V || !ctx.ins.x3) return x3LtvChart0.call(this, ctx);
    const B = clvxFall(V, ctx.ui, ctx.H, 1000); if (!B) return x3LtvChart0.call(this, ctx);
    const ui = ctx.ui, parts = V.rev.parts, tot = x3Sum(parts), RX = 1064, RW = 504, x0 = 0, rh = 66, kids = [], C = [X3.blue, X3.blueS, X3.blueL];
    parts.forEach((p, i) => { const y = 14 + i * rh, g = ui.sv('g', x3Id({ class: 'ex3-row' }, p.l, p.t, [{ k: 'Share of model revenue', v: x3Pct(p.v, tot) }].concat(p.s ? [{ k: 'Basis', v: p.s }] : []), 'Modelled revenue part', 'Revenue', true));
      g.append(ui.sv('rect', { class: 'ex3-hit', x: 0, y: y - 8, width: RW, height: rh - 4 }), x3T(ui, x0, y + 8, p.l, 'ex3-rn'), x3T(ui, RW, y + 8, p.t + ' · ' + x3Pct(p.v, tot), 'ex3-v', 'end'));
      const b = x3HBar(ui, x0, y + 18, 20, [{ v: p.v, c: C[i] || X3.blueL }], RW / Math.max(...parts.map(q => q.v))); g.append(b.g); kids.push(g); });
    const nodes = B.nodes.concat([ui.at(ui.cap('Where the revenue comes from', 'modelled revenue, ' + V.rev.em), RX, 0, RW),
      ui.at(ui.el('div', null, x3Svg(ui, RW, 14 + parts.length * rh, 'Modelled revenue by part: ' + parts.map(p => p.l + ' ' + p.t).join(', '), null, kids), { style: 'position:absolute' }), RX, 48, RW, 14 + parts.length * rh)]);
    return { nodes, kind: 'ex3-bridge-composition', aria: B.aria + '; and modelled revenue by part', trace: B.trace.concat(parts.map(p => ({ shown: p.t, label: p.l, src: 'native revenue band part' }))) };
  };
  /* small accounts: the tab's own models decline (too few deals), the registers still give 12 quarters and two supports */
  const x3WlIns1 = A.wl.ins;
  A.wl.ins = function (ctx) {
    const I = x3WlIns1.call(this, ctx); if (I) return I;
    const T = x3Today(), W = typeof forAccount === 'function' ? forAccount('win_loss', ctx.M.A) || [] : []; if (!Number.isFinite(T) || !W.length) return I;
    const Q = x3Spine(T), a = x3QStart(Q[0].q), b = x3QStart(Q[Q.length - 1].q + 1);
    const dec = W.map(r => ({ st: String(r.status || '').toLowerCase(), v: +r.value || 0, clT: Date.parse(r.date) })).filter(x => (x.st === 'won' || x.st === 'lost') && x.clT >= a && x.clT < b && x.clT <= T);
    Q.forEach(x => { const xs = dec.filter(d => x3QOf(d.clT) === x.q), w = xs.filter(d => d.st === 'won'), l = xs.filter(d => d.st === 'lost');
      Object.assign(x, { w: w.length, l: l.length, wv: x3Sum(w), lv: x3Sum(l), segs: xs.length ? [{ v: x3Sum(w), c: X3.good }, { v: x3Sum(l), c: x3Mix(X3.bad, .4) }] : null }); });
    const nW = x3Sum(Q, x => x.w), nD = nW + x3Sum(Q, x => x.l), vW = x3Sum(Q, x => x.wv), vD = vW + x3Sum(Q, x => x.lv); if (!nD) return I;
    return { x3: { Q, T }, big: { label: 'Win rate · last ' + X3N + ' quarters', value: x3Pct(nW, nD), foot: `${nW} of ${nD} decided bids won · ${x3Money(vW)} of ${x3Money(vD)}` },
      sups: [{ k: 'Decided bids', v: iz3N(nD), d: 'Last ' + X3N + ' quarters' }, { k: 'Decided bid value', v: x3Money(vD), d: 'Won and lost · last ' + X3N + ' quarters' }] };
  };
  const x3PrIns1 = A.pr.ins;
  A.pr.ins = function (ctx) {
    const I = x3PrIns1.call(this, ctx); if (I) return I;
    const T = x3Today(), B = typeof forAccount === 'function' ? forAccount('bookings', ctx.M.A) || [] : []; if (!Number.isFinite(T) || !B.length) return I;
    const Q = x3Spine(T), rows = B.map(r => ({ t: Date.parse(r.date), L: +r.list_price || 0, N: +r.net_bookings || 0 })).filter(r => Number.isFinite(r.t) && r.L > 0 && r.t <= T);
    Q.forEach(x => { const xs = rows.filter(r => x3QOf(r.t) === x.q), L = x3Sum(xs, r => r.L), N = x3Sum(xs, r => r.N); Object.assign(x, { n: xs.length, L, N, v: L > 0 ? Math.max(1e-6, 1 - N / L) : 0 }); });
    const n = x3Sum(Q, x => x.n), L = x3Sum(Q, x => x.L), N = x3Sum(Q, x => x.N); if (!n || !(L > 0)) return I;
    const last4 = rows.filter(r => x3QOf(r.t) >= Q[Q.length - 5].q && x3QOf(r.t) <= Q[Q.length - 2].q), L4 = x3Sum(last4, r => r.L), N4 = x3Sum(last4, r => r.N), top = rows.filter(r => x3QOf(r.t) >= Q[0].q).sort((a, b) => (1 - b.N / b.L) - (1 - a.N / a.L))[0];
    const tiles = (ctx.facts || []).map(f => ({ k: txt(f.querySelector('dt')), v: txt(f.querySelector('dd')), s: txt(f.querySelector('small')), icon: 'tag' })).filter(t => t.k && t.v).slice(0, 3)
      .concat([L4 > 0 ? { k: 'Discount · last 4 quarters', v: (100 * (1 - N4 / L4)).toFixed(1) + '%', s: iz3N(last4.length) + ' bookings', icon: 'tag' } : null,
        top ? { k: 'Largest discount', v: (100 * (1 - top.N / top.L)).toFixed(1) + '%', s: 'One booking · ' + x3Day(top.t), icon: 'tag' } : null,
        (() => { const ds = rows.filter(r => x3QOf(r.t) >= Q[0].q).map(r => 1 - r.N / r.L).sort((a, b) => a - b); if (!ds.length) return null; const m = ds.length % 2 ? ds[(ds.length - 1) / 2] : (ds[ds.length / 2 - 1] + ds[ds.length / 2]) / 2;
          return { k: 'Median discount', v: (100 * m).toFixed(1) + '%', s: 'Per booking · ' + iz3N(ds.length) + ' bookings', icon: 'tag' }; })(),
        (() => { const r = rows.filter(x => x3QOf(x.t) >= Q[0].q).sort((a, b) => b.t - a.t)[0]; return r ? { k: 'Latest booking', v: (100 * (1 - r.N / r.L)).toFixed(1) + '% off', s: x3Day(r.t) + ' · ' + x3Money(r.N), icon: 'tag' } : null; })()].filter(Boolean)).slice(0, 5);
    return { x3: { Q, T, win: null }, big: { label: 'Discount off list · last ' + X3N + ' quarters', value: (100 * (1 - N / L)).toFixed(1) + '%', foot: 'Weighted off recorded list value' },
      sups: [{ k: 'Bookings', v: iz3N(n), d: 'Last ' + X3N + ' quarters' }, { k: 'Net of list', v: x3Money(N), d: 'Of ' + x3Money(L) + ' list · last ' + X3N + ' quarters' }], tiles: tiles.length >= 4 ? tiles : undefined };
  };
  /* two supports on every account: a slide whose own facts give one gets a second read from the same chart */
  const x3PipeIns0 = A.pipe.ins;
  A.pipe.ins = function (ctx) {
    const I = x3PipeIns0 ? x3PipeIns0.call(this, ctx) : null; if (I && I.sups && I.sups.length >= 2) return I;
    const G = x3Pipe(ctx.M); if (!G) return I; const n4 = x3Sum(G.Q.slice(0, 4), x => x.n), v4 = x3Sum(G.Q.slice(0, 4)), n = x3Sum(G.Q, x => x.n) + G.later.length;
    const sups = [{ k: 'Open deals', v: iz3N(n), d: 'In the pipeline today' }, { k: 'Closing in the next 4 quarters', v: x3Money(v4), d: iz3N(n4) + ' deals' }];
    return I ? Object.assign({}, I, { sups }) : { sups };
  };
  const x3RnIns0 = A.rn.ins;
  A.rn.ins = function (ctx) {
    const I = x3RnIns0.call(this, ctx), r = ctx.M && ctx.M.rn; if (!I || !I.sups || I.sups.length >= 2 || !r) return I;
    return Object.assign({}, I, { sups: I.sups.concat([{ k: 'Due in the next 90 days', v: x3Money(+r.v90 || 0), d: prsN(+r.n90 || 0) + ' events' }]) });
  };
  /* shared with the story slides (Overview, Account health, Reliability) */
  A.__x3 = { x3Q12, x3Spine, x3SpineFwd, x3QOf, x3QStart, x3Today, x3Fq, x3Money, x3Day, x3Pct, x3Sum, x3Mix, x3Id, x3T, x3Svg, x3HBar, x3Cap, x3Bk, X3, X3G,
    x3Rn, x3Pipe, x3Cp, sv3Model, iz3N, iz3Money, iz3Cap, x3Panel, x3Key, x3Col, x3Defs, x3Fill, x3Grad, x3Sw, x3RR, X3N };   /* pfx: the aggregate decks read each member with the same helpers */

  const HIERARCHY = {
    rn: { claim: 'Renewal events due over the next 8 quarters, with their status and recent outcomes.' },   /* uniform header */
    ltv: { claim: 'Modelled lifetime value over the last 8 quarters, with the bridge from revenue and where the revenue comes from.' },   /* uniform header */
    pipe: { claim: 'Open deals by expected close quarter, with slipping deals and recorded stage losses below.' },   /* uniform header */
    pr: { claim: 'Discount off list over the last 8 quarters, with product-family and business-type comparisons below.' },   /* uniform header */
    wl: { claim: 'Decided bids over the last 8 quarters, with product models and recorded losses below.' },   /* uniform header */
    fleet: { claim: 'The installed base over the last 8 quarters, with its family and model mix below.' },   /* uniform header */
    lc: { claim: 'When support ends over the next 8 quarters, with the estate\'s age and hardware end of life below.' },   /* uniform header */
    cp: { claim: 'Usable capacity over the last 8 quarters and how much is in use, with where it sits and the fullest arrays below.' },   /* uniform header */
    svc: { claim: 'Cases opened over the last 8 quarters and the ones still open, with category and severity below.' }   /* uniform header */
  };
  const OMIT_KPI = { pipe: ['total open pipeline'], fleet: ['systems in service'], lc: ['systems ending support, next 12 mo'], cp: ['capacity in use'] };
  Object.keys(HIERARCHY).forEach(id => {
    if (!A[id]) return;
    A[id].hierarchy = HIERARCHY[id]; A[id].allKpis = true; A[id].omitKpis = OMIT_KPI[id] || [];
  });
  A.pr.keepPeriodKpis = true;   // lifetime discount is NOT the primary four-quarter discount; preserve its explicit period
  A.rn.tiles.titles = { 'up for renewal, 12 mo': 'Systems up for renewal' };   // native system-coverage KPI, not the primary renewal-event register

  /* ── Reliability: the frame only (box, header strip, band and mesh, footer). Its content is another stream's. ── */
  /* (2026-12-11, the user reopened Reliability for the uniform header) the tab's own model and facts in the metric zones:
     the figure is the native primary, supports are uptime and minutes lost, the other facts are tiles, outages by quarter lead,
     the native field of licenses stays as the evidence below */
  A.rel = { family: 'metric', tab: ['install-base', 'Reliability'], tabName: 'Install base › Reliability', bandH: 447,
    ins({ M, s, facts }) {
      const R = M && M.rel, p = R && (R.sub || R.own); if (!p) return null;
      const fig = txt(s && s.querySelector(':scope > .unfx-primary .unfx-total')), unit = R.sub ? 'licenses' : 'arrays';
      const f = k => facts.find(n => txt(n.querySelector('dt')).toLowerCase() === k), dd = n => txt(n.querySelector('dd')), sm = n => txt(n.querySelector('small'));
      const up = f('uptime'), ml = f('minutes lost'); if (!up || !ml) return null;
      const IC = ['server', 'shield', 'pulse', 'flag'], noun = R.sub ? 'licenses' : 'arrays';
      const tiles = facts.filter(n => n !== up && n !== ml).map((n, i) => ({ k: span(txt(n.querySelector('dt')).toLowerCase()), v: dd(n), s: sm(n), icon: IC[i % IC.length] }))
        .concat([{ k: 'Missed at least one promise', v: prsN(p.miss), s: 'of ' + prsN(p.U) + ' ' + noun + ' · last 12 months', icon: 'flag' },
          { k: 'Kept, but came close', v: prsN(p.close), s: 'of ' + prsN(p.U) + ' ' + noun + ' · last 12 months', icon: 'clock' },
          { k: 'Arrays that lost time', v: prsN(p.hit || 0), s: 'to outages and disruptive upgrades', icon: 'server' },
          { k: 'Not reporting', v: prsN(p.unk || 0), s: 'of ' + prsN(p.U) + ' ' + noun, icon: 'pulse' }]).slice(0, 5);   /* four or five, on every account */
      return { big: fig ? { label: 'Kept every promise · last 12 months', value: fig, foot: prsN(p.kept) + ' of ' + prsN(p.U) + ' ' + unit } : null,
        sups: [{ k: 'Uptime', v: dd(up), d: sm(up) }, { k: 'Minutes lost', v: dd(ml), d: sm(ml).replace(/\s+to outages.*$/i, '') }], tiles, tilesAria: 'Reliability: the tab’s own facts',
        period: 'Last 12 months, as the tab counts them', trace: [{ shown: dd(up), label: 'Uptime', src: 'native fact' }, { shown: dd(ml), label: 'Minutes lost', src: 'native fact' }].concat(tiles.map(t => ({ shown: t.v, label: t.k, src: 'native fact / M.rel' }))) };
    },
    lead(ctx) {
      const T = x3Today(), O = typeof forAccount === 'function' ? forAccount('outages', ctx.M.A) || [] : []; if (!Number.isFinite(T)) return null;
      const Q = x3Spine(T);
      Q.forEach(x => { const xs = O.filter(o => { const t = Date.parse(o.date); return t <= T && x3QOf(t) === x.q; }), mins = x3Sum(xs, o => +o.duration_mins || 0);
        Object.assign(x, { rs: xs, n: xs.length, v: xs.length, line: xs.length ? iz3N(mins) + ' minutes' : '', note: 'Outages and disruptive events recorded in ' + x.label,
          facts: xs.length ? [{ k: 'Events', v: iz3N(xs.length) }, { k: 'Minutes', v: iz3N(mins) }, { k: 'Longest', v: iz3N(Math.max(...xs.map(o => +o.duration_mins || 0))) + ' min' }] : [{ k: 'Events', v: 'None' }] }); });
      return x3Q12(ctx.ui, { Q, fmt: iz3N, none: 'No outages', T0: T, cap: 'Outages and disruptive events by fiscal quarter', sub: 'the last ' + X3N,
        aria: 'Outages and disruptive events by fiscal quarter, the last ' + X3N, kind: 'ex3-q12-outages', src: 'outages register by date' });
    } };
})();
