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
  function clvxFall(V, ui, H) {
    const el = ui.el, at = ui.at, W = 1568, n = 2 + V.net.parts.length - 1, slot = W / n, bw = 176, top = 58, floor = H > 320 ? 296 : 214, ph = floor - top;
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
      rh = Math.min(52, 318 / per), lw = Math.min(o.labelW || 168, cw * .36), vw = o.valueW || 100,
      bw = Math.max(24, cw - lw - vw - 22), size = columns > 1 ? 16 : 18;
    const host = ui.at(ui.el('div', 'iz3-quant', null, { role: 'group', 'aria-label': o.caption,
      style: 'height:350px' }), o.x || 0, 42, o.w, 350);
    rows.forEach((r, i) => {
      const col = Math.floor(i / per), row = i % per, fig = o.format ? o.format(r.v) : iz3N(r.v), detail = r.detail || o.unit,
        li = ui.el('div', 'iz3-quant-row', null, Object.assign(iz3Meta(r.name, fig, detail, o.part), {
          style: `position:absolute;left:${col * (cw + gap)}px;top:${row * rh}px;width:${cw}px;height:${rh}px;display:grid;grid-template-columns:${lw}px ${bw}px 1fr;gap:10px;align-items:center;border-top:1px solid var(--dk2-rule);font:${size}px/20px var(--prs-sans);color:var(--dk2-ink)` }));
      li.append(ui.el('span', null, r.name, { style: 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis' }),
        ui.el('span', null, ui.el('i', null, null, { style: `display:block;width:${(bw * r.v / max).toFixed(2)}px;height:12px;border-radius:0 4px 4px 0;background:var(--dk2-petrol,#006BA2)` }), { 'aria-hidden': 'true' }),
        ui.el('b', null, fig, { 'data-dk2-num': r.name, 'data-dk2-ctx': detail || '', style: 'font-weight:500;white-space:nowrap;text-align:right;font-variant-numeric:tabular-nums' }));
      host.append(li);
    });
    return { nodes: [ui.at(ui.cap(o.caption, o.unit), o.x || 0, 0), host], trace: rows.map(r => ({ shown: o.format ? o.format(r.v) : iz3N(r.v), label: r.name, n: r.n, src: o.src })) };
  }
  function iz3Register(ui, rows, o) {
    if (!rows.length) return null;
    const columns = rows.length > 8 ? 2 : 1, per = Math.ceil(rows.length / columns), gap = 30, cw = (o.w - gap * (columns - 1)) / columns,
      rh = Math.min(46, 316 / per), nodes = [ui.at(ui.cap(o.caption, o.sub), o.x || 0, 0)];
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
      { scope: 'col', style: 'text-align:' + (i ? 'right' : 'left') + ';font-size:15px;line-height:20px;font-weight:600;text-transform:none;letter-spacing:0;padding:10px 8px;border-bottom:1px solid #C8D6DF;color:#121317' })))));
    const tbody = ui.el('tbody');
    V.cats.forEach(c => {
      const vals = [c.k, prsN(c.open), c.age == null ? '—' : prsN(c.age) + ' d', prsN(c.n), prsN(c.p1)];
      const tr = ui.el('tr', null, vals.map((v, i) => ui.el(i ? 'td' : 'th', null, v, { scope: i ? null : 'row',
        style: 'text-align:' + (i ? 'right' : 'left') + ';padding:10px 8px;border-bottom:1px solid #E6EBEE;color:#121317;text-transform:none;letter-spacing:0;font-weight:' + (i === 0 || i === 1 ? '600' : '400') + ';font-variant-numeric:tabular-nums',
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
      { style: 'position:absolute;margin:0;font-size:13px;line-height:1.45;color:#3C3F47' }), 0, 348, LW));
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


  const HIERARCHY = {
    rn: { claim: 'Renewal events due ahead, with their status and recent outcomes.' },
    ltv: { claim: 'Modelled lifetime value, with revenue composition and the costs beneath it.' },
    pipe: { claim: 'Open deals by close quarter, with slipping deals and recorded stage losses below.' },
    pr: { claim: 'Discount distribution, with product-family and business-type comparisons below.' },
    wl: { claim: 'Decided bids by quarter, with product models and recorded losses below.' },
    fleet: { claim: 'The installed footprint, with product and software context below.' },
    lc: { claim: 'Support expiry ahead, with purchase cohorts and hardware horizons below.' },
    cp: { claim: 'Capacity in use, with product capacity and operating context below.' },
    svc: { claim: 'The current service queue, with its category and case context below.' }
  };
  const OMIT_KPI = { pipe: ['total open pipeline'], fleet: ['systems in service'], lc: ['systems ending support, next 12 mo'], cp: ['capacity in use'] };
  Object.keys(HIERARCHY).forEach(id => {
    if (!A[id]) return;
    A[id].hierarchy = HIERARCHY[id]; A[id].allKpis = true; A[id].omitKpis = OMIT_KPI[id] || [];
  });
  A.pr.keepPeriodKpis = true;   // lifetime discount is NOT the primary four-quarter discount; preserve its explicit period
  A.rn.tiles.titles = { 'up for renewal, 12 mo': 'Systems up for renewal' };   // native system-coverage KPI, not the primary renewal-event register

  /* ── Reliability: the frame only (box, header strip, band and mesh, footer). Its content is another stream's. ── */
  A.rel = { family: 'frame', bandH: 447 };
})();
