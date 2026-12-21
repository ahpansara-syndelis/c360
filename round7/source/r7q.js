/* R7Q:BEGIN · Round 7 (mockup, 2026-12-16, second design): Financials › Bookings asks five questions in place of its
   two sections. Ankur, 16 Dec, after George's review: the KPI row and the primary chart stay; under them the top five
   critical questions side by side, each a chart on the left and the same figures as a table on the right; three or four
   answered now, one or two AI questions marked coming soon; Every booking stays at the bottom.
   The deck: five cards on a tray, each a live preview of its chart and its answer; a white glider slides to the open
   one. The stage under it: the answer as a headline, the chart, the table.
   Each question is a block of the r3 frame, so a press is the page's chip and Every booking narrows to it.
   window.__r7q.on = false (then a redraw) gives round 5's two sections back. */
(function () {
  'use strict';
  if (typeof r3BkSpec !== 'function' || typeof r3BkShape !== 'function' || typeof R3 === 'undefined') return;
  const R7Q = window.__r7q = window.__r7q || { on: true, open: 0, live: false };

  const E = (t, c, k, a) => r3E(t, c, k, a);
  const sum = xs => r3Sum(xs, r => r.v);
  const M$ = v => r3BkM(v);
  const m$ = v => M$(v).replace(/\.0(?=[MK])/, '');
  const share = (v, t) => { if (!(t > 0)) return '—'; const p = (v / t) * 100; return p > 0 && p < 0.5 ? '<1%' : Math.round(p) + '%'; };
  const QSPAN = ['Feb–Apr', 'May–Jul', 'Aug–Oct', 'Nov–Jan'];
  const FM = ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'];
  const qnOf = k => ((k - 1) % 4) + 1;
  const fyOf = k => Math.floor((k - 1) / 4);
  const qName = k => r3BkQName(k);
  const fyName = fy => r3BkFY(fy);
  const fmOf = day => (+String(day).slice(5, 7) + 10) % 12;                 /* the fiscal month, Feb = 0 */
  const ymOf = (fy, fm) => `${fm === 11 ? fy : fy - 1}-${String(((fm + 1) % 12) + 1).padStart(2, '0')}`;
  const monName = ym => `${R3_MON[+ym.slice(5, 7) - 1]} ${ym.slice(0, 4)}`;
  const group = (xs, f) => { const m = new Map(); xs.forEach(r => { const k = f(r); const g = m.get(k) || { k, xs: [], v: 0 }; g.xs.push(r); g.v += r.v; m.set(k, g); }); return m; };
  const desc = m => [...m.values()].sort((a, b) => b.v - a.v);
  const tip = (...ls) => ls.filter(s => s != null && s !== '').join('|');
  const famOfLine = l => (/^FA/.test(l) ? 'FA' : /^FB/.test(l) ? 'FB' : 'Others');
  const lineCol = l => R3BK_PLC[l] || '#758D99';
  const srcCol = k => r3BkSrcCol(k);
  const typeCol = k => r3BkTypeCol(k);
  const med = vs => { if (!vs.length) return 0; const s = vs.slice().sort((a, b) => a - b), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
  const short$ = v => (v >= 1e6 ? `$${+(v / 1e6).toFixed(v >= 1e7 ? 0 : 1)}M` : `$${Math.round(v / 1e3)}K`);
  const f2 = v => (+v).toFixed(2);
  const RAMP = ['#D6ECE7', '#A9D6CD', '#73B9AC', '#3F9A8A', '#21685C'];     /* money in a month: one hue, light to dark */
  const step = (v, vmax) => (v > 0 ? Math.max(0, Math.min(4, Math.ceil((v / vmax) * 5) - 1)) : -1);
  const quietNow = () => R3.still || pl2Reduced();
  /* a block's chart builds as the block arrives or opens, not on a press's redraw */
  const entering = b => { const on = !!b.__in && !quietNow(); b.__in = false; return on ? ' r7q-enter' : ''; };
  function onArrive() { this.__in = true; }
  const none = (b, M) => { b.rail = null;
    return { answer: R3.chips.length ? 'No booking on this path.' : `No booking in the ${M.win.label}.`,
      body: r3None(R3.chips.length ? 'Nothing on this path. Take off the last chip to widen it.' : 'A wider window shows earlier bookings.') }; };
  const quarters = M => { const ks = []; for (let k = M.first; k <= M.cur; k++) ks.push(k); return ks; };
  const years = M => { const ys = []; for (let fy = fyOf(M.first); fy <= M.cfy; fy++) ys.push(fy); return ys; };
  const yearNote = (M, fy) => (fy === M.cfy ? 'so far' : fy === fyOf(M.first) && qnOf(M.first) > 1 ? `Q${qnOf(M.first)}–Q4` : '');
  const span = M => `${r3Day(Date.parse(M.fromDay))} – ${r3Day(M.T0)}`;
  const yLab = (M, fy, cls, st) => { const note = yearNote(M, fy); return E('span', cls, [E('b', null, fyName(fy)), note ? E('small', null, note) : null], st ? { style: st } : null); };
  const body2 = (b, viz, side, extra) => E('div', 'r7q-body' + (extra || '') + entering(b), [viz, side]);
  const cap = (l, r) => E('div', 'r7q-cap', [E('span', null, l), r == null ? null : r instanceof Node ? r : E('span', 'r7q-cap-r', r)]);
  function shareCell(v, t, c) { const p = t > 0 ? v / t : 0;
    return E('span', 'r7q-sh', [E('i', null, null, { style: `--w:${(p * 100).toFixed(1)}%;--c:${c}`, 'aria-hidden': 'true' }), share(v, t)]); }
  function table(heads, body, foot) {
    return E('table', 'r7q-tbl', [E('thead', null, E('tr', null, heads.map((h, i) => E('th', i ? 'n' : null, h, { scope: 'col' })))),
      E('tbody', null, body), foot ? E('tfoot', null, E('tr', null, foot.map((f, i) => E('td', i ? 'n' : null, f)))) : null]);
  }
  const row = (cls, cells, key, dim, v, label, lit) => E('tr', cls + (lit ? ' r7q-lit' : ''), cells.map((c, i) => E('td', i ? 'n' : null, c)),
    { 'data-key': key, 'data-dim': dim, 'data-v': v, 'data-label': label, tabindex: '0', 'aria-pressed': String(!!lit) });
  /* the answer, written out (Ankur, 17 Dec): the question's tab already carries the lead figure, so the panel does not set it
     large again. It says it in three lines: the sentence; how it splits, each share beside the colour the chart gives it;
     and three things worth knowing. Every number is set in bold. */
  const ans = (b, a, split, F) => { const R = b.rail || {}, out = [E('span', 'r7q-sum-a', r3BkRich(a))];
    if (R.soon) out.push(E('span', 'r7q-sum-f', [E('span', null, [E('b', null, 'Coming soon'), ' · Phase 2'])]));
    if (split && split.items.length) out.push(E('span', 'r7q-sum-d', [E('em', null, split.label)].concat(split.items.map(x =>
      E('span', null, [E('i', null, null, { style: `--c:${x[0]}`, 'aria-hidden': 'true' }), x[1], ' ', E('b', null, x[2]), x[3] ? E('small', null, x[3]) : null])))));
    if (F && F.length) out.push(E('span', 'r7q-sum-f', F.map(f => E('span', null, [f[0], ' ', E('b', null, f[1])]))));
    return [E('span', 'r7q-sum', out, { style: `--qc:${b.col}` })]; };
  const facts = F => E('div', 'r7q-facts', F.map((f, i) => E('div', null, [E('span', null, f[0]), E('b', null, f[1]), E('small', null, f[2])], { style: `--i:${i}` })));
  const nm = (sw, c, name) => E('span', 'r7q-nm', [E('i', sw, null, { style: `--c:${c}` }), E('b', null, name)]);

  /* ── 1 · What do they buy? The quarters they booked in as columns split by product line, a ribbon carrying each line
     from one booked quarter to the next; the quarters with no deal narrow. The lines and their families as a table ── */
  const qWhat = {
    onArrive, kicker: 'what they buy', q: 'What do they buy?', own: ['pg', 'pl'],
    draw(xs, sel) {
      const M = R7Q.M;
      if (!xs.length) return none(this, M);
      const tot = sum(xs), ks = quarters(M), PH = 330;   /* PH: the plot's usual height, for the labels' room */
      const fams = desc(group(xs, r => r3BkPg(r.mdl)));
      const rank = { FA: 0, FB: 1, Others: 2 };
      const lines = desc(group(xs, r => r3BkPl(r.mdl))).sort((a, b) => rank[famOfLine(a.k)] - rank[famOfLine(b.k)] || b.v - a.v);
      const order = lines.map(l => l.k);
      const byQ = group(xs, r => r.q), bq = ks.filter(k => byQ.get(k)), nq = bq.length;
      const pick = sel.pl || null, pickF = sel.pg || null;
      const dimOf = l => ((pick && pick !== l) || (pickF && pickF !== famOfLine(l)) ? ' r7q-dim' : '');
      const vmax = Math.max(1, ...bq.map(k => byQ.get(k).v));
      const chipped = R3.chips.some(c => !this.own.includes(c.dim));
      const W = ks.map(k => (byQ.get(k) ? 1 : 0.36)), WT = W.reduce((a, b) => a + b, 0); let acc = 0;
      const slot = ks.map((k, i) => { const o = { k, i, x: (acc / WT) * 100, w: (W[i] / WT) * 100, g: byQ.get(k) }; acc += W[i]; return o; });
      const BW = 0.62, geo = new Map(), els = [], mini = [];
      slot.forEach(s => {
        if (!s.g) { mini.push(E('i', 'r7q-m-nil')); return; }
        const ls = group(s.g.xs, r => r3BkPl(r.mdl)), x0 = s.x + (s.w * (1 - BW)) / 2, x1 = x0 + s.w * BW, live = s.k === M.cur, segs = new Map(); let b = 0;
        const kids = order.filter(l => ls.has(l)).map(l => { const e = ls.get(l), h = (e.v / vmax) * 84, px = (h / 100) * PH, c = lineCol(l); segs.set(l, { b, h });
          const el = E('span', 'r7q-seg r7q-mark' + dimOf(l), px >= 17 ? [E('b', null, l), px >= 36 ? E('i', null, m$(e.v)) : null] : null, {
            style: `bottom:${f2(b)}%;height:${f2(h)}%;--c:${c};--t:${r3InkOn(c)}`, 'data-key': l, 'data-keys': `${l} fam:${famOfLine(l)}`, 'data-dim': 'pl', 'data-v': l, 'data-label': l,
            'data-r3tip': tip(`${qName(s.k)}${live ? ' to date' : ''} · ${R3BK_PLN[l] || l}`, `${M$(e.v)} booked`, _pl(e.xs.length, 'booking'), `${share(e.v, s.g.v)} of the quarter`, `Press to keep only ${l}`) });
          b += h; return el; });
        geo.set(s.k, { x0, x1, segs });
        els.push(E('div', 'r7q-col', kids.concat([E('b', 'r7q-colv', M$(s.g.v), { style: `bottom:calc(${f2(b)}% + 8px)` })]), { style: `left:${f2(x0)}%;width:${f2(x1 - x0)}%;--i:${s.i}` }));
        mini.push(E('i', null, [...segs].map(([l, o]) => E('u', null, null, { style: `flex-grow:${f2(o.h)};background:${lineCol(l)}` })), { style: `height:${f2((b / 84) * 100)}%` }));
      });
      const svg = r3S('svg', { class: 'r7q-rib', viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
      for (let j = 1; j < bq.length; j++) { const A = geo.get(bq[j - 1]), B = geo.get(bq[j]), xm = (A.x1 + B.x0) / 2;
        order.forEach(l => { const a = A.segs.get(l), b = B.segs.get(l); if (!a || !b) return;
          const a0 = 100 - a.b - a.h, a1 = 100 - a.b, b0 = 100 - b.b - b.h, b1 = 100 - b.b;
          svg.append(r3S('path', { class: 'r7q-rb r7q-mark' + dimOf(l), fill: lineCol(l), 'data-keys': `${l} fam:${famOfLine(l)}`, style: `--i:${j}`,
            d: `M${f2(A.x1)},${f2(a0)} C${f2(xm)},${f2(a0)} ${f2(xm)},${f2(b0)} ${f2(B.x0)},${f2(b0)} L${f2(B.x0)},${f2(b1)} C${f2(xm)},${f2(b1)} ${f2(xm)},${f2(a1)} ${f2(A.x1)},${f2(a1)} Z` })); }); }
      const runs = []; slot.forEach(s => { if (s.g) return; const r = runs[runs.length - 1]; if (r && r.e === s.i - 1) { r.e = s.i; r.w += s.w; r.n++; } else runs.push({ e: s.i, x: s.x, w: s.w, n: 1, k: s.k }); });
      const runEls = runs.map(r => { const hd = M.dq && M.dq.has(r.k), w = chipped ? 'none on this path' : hd && r.n === 1 ? 'nothing booked' : 'no deals';
        return E('span', 'r7q-run', r.w >= 13 && r.n >= 3 ? E('span', null, `${w} · ${r.n} quarters`) : r.w >= 7.5 ? E('span', null, w) : null, { style: `left:${f2(r.x)}%;width:${f2(r.w)}%`, title: `${w} · ${_pl(r.n, 'quarter')}` }); });
      const groups = []; slot.forEach(s => { const fy = fyOf(s.k), g = groups[groups.length - 1]; if (g && g.fy === fy) g.w += s.w; else groups.push({ fy, x: s.x, w: s.w }); });
      const axq = E('div', 'r7q-ax-q', slot.map(s => E('span', (s.k === M.cur ? 'r7q-ax-now' : '') + (s.g ? '' : ' r7q-ax-nil'), `Q${qnOf(s.k)}`, { style: `left:${f2(s.x)}%;width:${f2(s.w)}%` })));
      const axy = E('div', 'r7q-ax-y', groups.map(g => E('span', null, fyName(g.fy) + (g.fy === M.cfy && g.w > 9 ? ' so far' : ''), { style: `left:${f2(g.x)}%;width:${f2(g.w)}%` })));
      const seps = groups.slice(1).map(g => E('span', 'r7q-sep', null, { style: `left:${f2(g.x)}%`, 'aria-hidden': 'true' }));
      const viz = E('div', 'r7q-viz', [cap('Bookings by quarter · by product line', span(M)),
        E('div', 'r7q-cols', [E('div', 'r7q-plot', [svg].concat(runEls, els, seps)), axq, axy])]);
      const spark = (ys, c) => { const m = group(ys, r => r.q), mx = Math.max(1, ...[...m.values()].map(g => g.v));
        return E('span', 'r7q-spk', bq.map(k => { const g = m.get(k); return E('i', g ? null : 'r7q-spk-0', null, { style: g ? `height:${Math.max(16, (g.v / mx) * 100).toFixed(0)}%;background:${c}` : null, title: `${qName(k)} · ${g ? M$(g.v) : 'none'}` }); })); };
      const lastQ = ys => qName(Math.max(...ys.map(r => r.q)));
      const famOrder = ['FA', 'FB', 'Others'].map(k => fams.find(f => f.k === k)).filter(Boolean);
      const rowsT = famOrder.flatMap(f => [row('r7q-fam', [nm('r7q-sq', R3BK_PGC[f.k], R3BK_PGN[f.k]), M$(f.v), shareCell(f.v, tot, R3BK_PGC[f.k]), spark(f.xs, R3BK_PGC[f.k]), lastQ(f.xs)], 'fam:' + f.k, 'pg', f.k, R3BK_PGN[f.k], pickF === f.k)]
        .concat(lines.filter(l => famOfLine(l.k) === f.k).map(l => row('r7q-sub' + dimOf(l.k), [nm('r7q-sw', lineCol(l.k), l.k), M$(l.v), shareCell(l.v, tot, lineCol(l.k)), spark(l.xs, lineCol(l.k)), lastQ(l.xs)], l.k, 'pl', l.k, l.k, pick === l.k))));
      const side = E('div', 'r7q-side', [cap('By product line', _pl(xs.length, 'booking')),
        table(['Product line', 'Booked', 'Share', 'By quarter', 'Last'], rowsT, ['All', M$(tot), '100%', '', ''])]);
      const top = fams[0], second = fams[1], tl = desc(group(xs, r => r3BkPl(r.mdl)))[0], nqT = new Set(tl.xs.map(r => r.q)).size;
      let a = fams.length === 1 ? `**${R3BK_PGN[top.k]}** is all of the **${M$(tot)}**` : `**${R3BK_PGN[top.k]}** is **${share(top.v, tot)}** of the **${M$(tot)}**, ${R3BK_PGN[second.k]} **${share(second.v, tot)}**`;
      a += `; **${tl.k}** leads with **${M$(tl.v)}**, ${nqT === nq ? 'in every quarter they booked' : `in ${nqT} of the ${nq} quarters they booked`}.`;
      const lq = byQ.get(bq[nq - 1]), lql = desc(group(lq.xs, r => r3BkPl(r.mdl)))[0];
      const byV = lines.slice().sort((p, q) => q.v - p.v), sp = { label: 'By product line', items: byV.slice(0, byV.length > 6 ? 5 : 6).map(l => [lineCol(l.k), l.k, share(l.v, tot)]) };
      if (byV.length > 6) sp.items.push(['#C9C4BC', `${byV.length - 5} more`, share(byV.slice(5).reduce((t, l) => t + l.v, 0), tot)]);
      const F = [['Product lines bought', `${lines.length} across ${fams.length} ${fams.length === 1 ? 'family' : 'families'}`],
        ['Latest quarter booked', `${qName(bq[nq - 1])} · ${M$(lq.v)}`], ['Led that quarter', `${lql.k} · ${M$(lql.v)}`]];
      this.rail = { fig: share(top.v, tot), name: R3BK_PGN[top.k], mini: E('span', 'r7q-m r7q-m1', mini) };
      return { answer: ans(this, a, sp, F), body: [body2(this, viz, side)], few: xs.length < R3_MIN };
    }
  };

  /* ── 2 · When do they buy? The year's rhythm on top (each fiscal month, every year together), then the calendar under
     it, a cell a month; the quarters of the year as a table ── */
  const qWhen = {
    onArrive, kicker: 'when they buy', q: 'When do they buy?', own: ['mon', 'fqn'],
    draw(xs, sel) {
      const M = R7Q.M;
      if (!xs.length) return none(this, M);
      const tot = sum(xs), ks = quarters(M), fys = years(M);
      const byMon = group(xs, r => String(r.day).slice(0, 7)), byQ = group(xs, r => r.q);
      const vmax = Math.max(1, ...[...byMon.values()].map(g => g.v));
      const tYm = String(D.meta.today || '').slice(0, 7);
      const pickM = sel.mon || null, pickQ = sel.fqn ? +sel.fqn : null;
      const moy = FM.map((m, fm) => sum(xs.filter(r => fmOf(r.day) === fm))), mmax = Math.max(1, ...moy);
      const q0 = fm => (fm % 3 === 0 && fm ? ' r7q-q0' : '');
      const head = [E('span')].concat([1, 2, 3, 4].map(qn => E('span', 'r7q-cal-qh' + (qn > 1 ? ' r7q-q0' : ''), [E('b', null, `Q${qn}`), ` ${QSPAN[qn - 1]}`], { style: `grid-column:${2 + (qn - 1) * 3} / span 3` })), [E('span', 'r7q-cal-mt', 'Booked')]);
      const rhythm = [E('span', 'r7q-cal-y', [E('b', null, 'All'), E('small', null, 'years')])].concat(moy.map((v, fm) => { const qn = Math.floor(fm / 3) + 1;
        return E('span', 'r7q-mb r7q-mark' + q0(fm) + (pickQ && pickQ !== qn ? ' r7q-dim' : ''), v ? [E('em', null, m$(v)), E('i', null, null, { style: `--h:${Math.max(0.04, v / mmax).toFixed(3)};background:${RAMP[step(v, mmax)]}` })] : E('i', 'r7q-mb-0'),
          { style: `--i:${fm}`, 'data-key': 'fq:' + qn, 'data-keys': 'fq:' + qn, 'data-dim': 'fqn', 'data-v': String(qn), 'data-label': `Q${qn} · ${QSPAN[qn - 1]}`,
            'data-r3tip': tip(`${FM[fm]} · every year · Q${qn}, month ${(fm % 3) + 1}`, v ? `${M$(v)} booked` : 'No booking', v ? `${share(v, tot)} of the window` : null, `Press to keep only Q${qn}`) }); }), [E('span', 'r7q-cal-t', M$(tot))]);
      const mhead = [E('span')].concat(FM.map((m, i) => E('span', 'r7q-cal-m' + q0(i), m))).concat([E('span')]);
      const rows = fys.flatMap(fy => {
        const cells = FM.map((m, fm) => { const ym = ymOf(fy, fm), qn = Math.floor(fm / 3) + 1, q = fy * 4 + qn, inWin = q >= M.first && q <= M.cur && ym <= tYm;
          const g = byMon.get(ym), cls = 'r7q-cell' + q0(fm);
          if (!inWin) return E('span', cls + ' r7q-cell-out', null, { 'aria-hidden': 'true' });
          const now = ym === tYm, dim = (pickM && pickM !== ym) || (pickQ && pickQ !== qn) ? ' r7q-dim' : '';
          if (!g) return E('span', cls + ' r7q-cell-nil' + (now ? ' r7q-cell-now' : '') + dim, null, { 'data-keys': `fq:${qn}`, 'data-r3tip': tip(`${monName(ym)} · ${fyName(fy)} Q${qn}${now ? ' · to date' : ''}`, 'No booking') });
          const c = RAMP[step(g.v, vmax)];
          return E('span', cls + ' r7q-mark' + (now ? ' r7q-cell-now' : '') + (pickM === ym ? ' r7q-on' : '') + dim, m$(g.v), {
            style: `--c:${c};--t:${r3InkOn(c)};--i:${fm}`, 'data-key': 'mon:' + ym, 'data-keys': `mon:${ym} fq:${qn}`, 'data-dim': 'mon', 'data-v': ym, 'data-label': monName(ym),
            'data-r3tip': tip(`${monName(ym)} · ${fyName(fy)} Q${qn}, month ${(fm % 3) + 1}${now ? ' · to date' : ''}`, `${M$(g.v)} booked`, _pl(g.xs.length, 'booking'), `Press to keep only ${monName(ym)}`) }); });
        const ys = xs.filter(r => r.fy === fy);
        return [yLab(M, fy, 'r7q-cal-y')].concat(cells, [E('span', 'r7q-cal-t', ys.length ? M$(sum(ys)) : E('small', null, 'no deals'))]); });
      const key = E('span', 'r7q-ramp', [E('span', null, 'Less')].concat(RAMP.map(c => E('i', null, null, { style: `background:${c}` })), [E('span', null, 'More'), E('i', 'r7q-ramp-nil'), E('span', null, 'No booking')]), { 'aria-hidden': 'true' });
      const viz = E('div', 'r7q-viz', [cap('Bookings by fiscal month', key), E('div', 'r7q-cal', head.concat(rhythm, mhead, rows), { style: `--yn:${fys.length}` })]);
      const inst = qn => ks.filter(k => qnOf(k) === qn && (k !== M.cur || byQ.get(k)));
      const QS = [1, 2, 3, 4].map(qn => { const ys = xs.filter(r => r.qn === qn), all = inst(qn);
        return { qn, v: sum(ys), last: sum(ys.filter(r => fmOf(r.day) % 3 === 2)), years: all.filter(k => byQ.get(k)).length, of: all.length }; });
      const months = qn => E('span', 'r7q-mm', [0, 1, 2].map(j => { const fm = (qn - 1) * 3 + j, v = moy[fm];
        return E('span', j === 2 ? 'r7q-mm-l' : null, [E('i', null, null, { style: v ? `height:${Math.max(10, (v / mmax) * 100).toFixed(0)}%;background:${RAMP[step(v, mmax)]}` : null }), E('em', null, FM[fm].charAt(0))],
          { title: `${FM[fm]}${j === 2 ? ', the quarter’s last month' : ''} · ${v ? M$(v) : 'no booking'}` }); }));
      const rowsT = QS.map(o => row(pickQ && pickQ !== o.qn ? 'r7q-dim' : '', [E('span', 'r7q-nm', [E('b', null, `Q${o.qn}`), E('small', null, QSPAN[o.qn - 1])]), o.v ? M$(o.v) : '—', shareCell(o.v, tot, '#3F9A8A'), `${o.years} of ${o.of}`, months(o.qn), o.v ? share(o.last, o.v) : '—'],
        'fq:' + o.qn, 'fqn', String(o.qn), `Q${o.qn} · ${QSPAN[o.qn - 1]}`, pickQ === o.qn));
      const lastAll = sum(xs.filter(r => fmOf(r.day) % 3 === 2));
      const side = E('div', 'r7q-side', [cap('By quarter of the fiscal year', 'Years: booked in, of the window’s'),
        table(['Fiscal quarter', 'Booked', 'Share', 'Years', 'Months', 'Last month'], rowsT, ['All', M$(tot), '100%', '', '', share(lastAll, tot)])]);
      const nqB = ks.filter(k => byQ.get(k)).length, top = QS.slice().sort((a, b) => b.v - a.v)[0];
      const a = `They booked in **${nqB} of ${ks.length}** quarters; **Q${top.qn}** (${QSPAN[top.qn - 1]}) carries the most, **${share(top.v, tot)}**, and **${share(lastAll, tot)}** of the money came in a quarter’s last month.`;
      const bm = desc(byMon)[0];
      const qmax = Math.max(1, ...QS.map(o => o.v)), sp = { label: 'By fiscal quarter', items: QS.map(o => [o.v ? RAMP[step(o.v, qmax)] : '#E4E1DC', `Q${o.qn} · ${QSPAN[o.qn - 1]}`, o.v ? share(o.v, tot) : '—']) };
      const F = [['Busiest month', `${monName(bm.k)} · ${M$(bm.v)}`], ['Quarters with no deal', `${ks.length - nqB} of ${ks.length}`], ['In a quarter’s last month', `${M$(lastAll)} of the ${M$(tot)}`]];
      this.rail = { fig: share(top.v, tot), name: `Q${top.qn} · ${QSPAN[top.qn - 1]}`,
        mini: E('span', 'r7q-m r7q-m2', moy.map(v => E('i', null, null, { style: v ? `height:${Math.max(8, (v / mmax) * 100).toFixed(0)}%;background:${RAMP[step(v, mmax)]}` : null }))) };
      return { answer: ans(this, a, sp, F), body: [body2(this, viz, side)], few: xs.length < R3_MIN };
    }
  };

  /* ── 3 · Who brings in their deals? Each fiscal year one bar split by deal source, a ribbon carrying each source's share
     from one year to the next; the sources as a table ── */
  const qWho = {
    onArrive, kicker: 'who brings them', q: 'Who brings in their deals?', own: ['src'],
    draw(xs, sel) {
      const M = R7Q.M;
      if (!xs.length) return none(this, M);
      const tot = sum(xs), fys = years(M), srcs = desc(group(xs, r => r.src)), order = srcs.map(s => s.k), pick = sel.src || null;
      const chipped = R3.chips.some(c => c.dim !== 'src'), RH = 44, RN = 24, GAP = fys.length > 4 ? 26 : 38; let y = 0;
      const R = fys.map((fy, i) => { const ys = xs.filter(r => r.fy === fy), o = { fy, i, ys, v: sum(ys), y, h: ys.length ? RH : RN, seg: new Map() }; y += o.h + GAP; return o; }), H = y - GAP;
      const left = [], right = [], track = [], mini = [], pc = v => ((v / H) * 100).toFixed(3);
      R.forEach(o => {
        left.push(yLab(M, o.fy, 'r7q-fl-y', `top:${pc(o.y)}%;height:${pc(o.h)}%`));
        right.push(E('span', 'r7q-fl-t', o.v ? M$(o.v) : '—', { style: `top:${pc(o.y)}%;height:${pc(o.h)}%` }));
        if (!o.v) { track.push(E('span', 'r7q-fl-nil', E('span', null, chipped ? 'none on this path' : 'no deals'), { style: `top:${pc(o.y)}%;height:${pc(o.h)}%` })); mini.push(E('i', 'r7q-m-nil')); return; }
        const g = group(o.ys, r => r.src); let x = 0;
        const note = yearNote(M, o.fy);
        mini.push(E('i', null, order.filter(k => g.has(k)).map(k => E('u', null, null, { style: `flex-grow:${g.get(k).v.toFixed(0)};background:${srcCol(k)}` }))));
        order.filter(k => g.has(k)).forEach((k, j) => { const e = g.get(k), w = (e.v / o.v) * 100, c = srcCol(k); o.seg.set(k, { x0: x, x1: x + w });
          track.push(E('span', 'r7q-hseg r7q-mark' + (pick && pick !== k ? ' r7q-dim' : ''), w >= 15 ? [E('b', null, k), ` ${Math.round(w)}%`] : w >= 6 ? `${Math.round(w)}%` : null, {
            style: `top:${pc(o.y)}%;height:${pc(o.h)}%;left:${f2(x)}%;width:${f2(w)}%;--c:${c};--t:${r3InkOn(c)};--i:${o.i};--j:${j}`, 'data-key': 'src:' + k, 'data-keys': 'src:' + k, 'data-dim': 'src', 'data-v': k, 'data-label': k,
            'data-r3tip': tip(`${fyName(o.fy)}${note ? ' ' + note : ''} · ${k}`, `${M$(e.v)} booked`, _pl(e.xs.length, 'booking'), `${share(e.v, o.v)} of ${fyName(o.fy)}`, `Press to keep only ${k}`) })); x += w; });
      });
      const svg = r3S('svg', { class: 'r7q-rib', viewBox: `0 0 100 ${H}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' });
      const bk = R.filter(o => o.v);
      for (let j = 1; j < bk.length; j++) { const A = bk[j - 1], B = bk[j], ya = A.y + A.h, yb = B.y, ym = (ya + yb) / 2;
        order.forEach(k => { const a = A.seg.get(k), b = B.seg.get(k); if (!a || !b) return;
          svg.append(r3S('path', { class: 'r7q-rb r7q-mark' + (pick && pick !== k ? ' r7q-dim' : ''), fill: srcCol(k), 'data-keys': 'src:' + k, style: `--i:${j}`,
            d: `M${f2(a.x0)},${ya} C${f2(a.x0)},${ym} ${f2(b.x0)},${ym} ${f2(b.x0)},${yb} L${f2(b.x1)},${yb} C${f2(b.x1)},${ym} ${f2(a.x1)},${ym} ${f2(a.x1)},${ya} Z` })); }); }
      const viz = E('div', 'r7q-viz', [cap('Bookings by fiscal year · by deal source', 'each year 100%'),
        E('div', 'r7q-fl', [E('div', null, left), E('div', 'r7q-fl-tr', [svg].concat(track)), E('div', null, right)], { style: `min-height:${H}px` })]);
      const shareIn = (k, o) => ((o.seg.get(k) ? o.seg.get(k).x1 - o.seg.get(k).x0 : 0));
      const trend = k => E('span', 'r7q-spk r7q-spk-w', bk.map(o => { const p = shareIn(k, o); return E('i', p ? null : 'r7q-spk-0', null, { style: p ? `height:${Math.max(14, p).toFixed(0)}%;background:${srcCol(k)}` : null, title: `${fyName(o.fy)} · ${Math.round(p)}%` }); }));
      const rowsT = srcs.map(s => row(pick && pick !== s.k ? 'r7q-dim' : '', [nm('r7q-sw', srcCol(s.k), s.k), M$(s.v), shareCell(s.v, tot, srcCol(s.k)), trend(s.k), String(s.xs.length), M$(s.v / s.xs.length)], 'src:' + s.k, 'src', s.k, s.k, pick === s.k));
      const side = E('div', 'r7q-side', [cap('By deal source', _pl(xs.length, 'booking')),
        table(['Deal source', 'Booked', 'Share', 'By year', 'Deals', 'Average'], rowsT, ['All', M$(tot), '100%', '', String(xs.length), M$(tot / xs.length)])]);
      const top = srcs[0]; let a = `**${top.k}** brings **${share(top.v, tot)}** of the **${M$(tot)}**`;
      const cp = srcs.filter(s => s.k === 'Channel' || s.k === 'Partner');
      if (cp.length === 2 && top.k !== 'Channel' && top.k !== 'Partner') a += `; channel and partners **${share(cp[0].v + cp[1].v, tot)}**`;
      if (bk.length >= 2 && bk[0].ys.length >= R3_MIN && bk[bk.length - 1].ys.length >= R3_MIN) { const A = bk[0], B = bk[bk.length - 1];
        const mv = order.map(k => ({ k, a: shareIn(k, A), b: shareIn(k, B) })).sort((p, q) => Math.abs(q.b - q.a) - Math.abs(p.b - p.a))[0];
        if (mv && Math.abs(mv.b - mv.a) >= 5) a += `; ${mv.k}’s share moved from **${Math.round(mv.a)}%** in ${fyName(A.fy)} to **${Math.round(mv.b)}%** in ${fyName(B.fy)}${B.fy === M.cfy ? ' so far' : ''}`; }
      a += '.';
      const sp = { label: 'By source', items: srcs.map(x => [srcCol(x.k), x.k, share(x.v, tot)]) };
      const F = [['Largest source', `${top.k} · ${M$(top.v)}`], ['Its deals', `${top.xs.length} · ${M$(top.v / top.xs.length)} average`], ['Sources that brought a deal', String(srcs.length)]];
      this.rail = { fig: share(top.v, tot), name: top.k, mini: E('span', 'r7q-m r7q-m3', mini) };
      return { answer: ans(this, a, sp, F), body: [body2(this, viz, side)], few: xs.length < R3_MIN };
    }
  };

  /* ── 4 · How big are their deals? Every booking a dot on one money scale (log), stacked where they crowd, a row a fiscal
     year, coloured by its business type; the three deal sizes Pricing and Win/loss use behind; the sizes as a table ── */
  const qSize = {
    onArrive, kicker: 'deal size', q: 'How big are their deals?', own: ['bs', 'bt'],
    draw(xs, sel) {
      const M = R7Q.M;
      if (!xs.length) return none(this, M);
      const tot = sum(xs), fys = years(M), vs = xs.map(r => Math.max(1, r.v));
      const lo = Math.max(5e3, Math.min(...vs) * 0.8), hi = Math.max(lo * 4, Math.max(...vs) * 1.25), L0 = Math.log(lo), L1 = Math.log(hi);
      const X = v => Math.max(0, Math.min(1, (Math.log(Math.max(v, lo)) - L0) / (L1 - L0))) * 100;
      const pickB = sel.bs || null, pickT = sel.bt || null, m0 = med(xs.map(r => r.v));
      const types = desc(group(xs, r => r.type)), tRank = new Map(types.map((t, i) => [t.k, i]));
      const bands = R3BK_DS.map(b => { const ys = xs.filter(r => r3BkDs(r.v) === b), vv = ys.map(r => r.v); return { b, v: sum(ys), n: ys.length, md: med(vv), lo: vv.length ? Math.min(...vv) : 0, hi: vv.length ? Math.max(...vv) : 0 }; });
      const edges = { small: [lo, 250e3], mid: [250e3, 750e3], large: [750e3, hi] }, ZS = { small: 'Under $250K', mid: '$250K–750K', large: '$750K+' };
      const zones = bands.map(o => { const [a, z] = edges[o.b]; if (z <= lo || a >= hi) return null;
        return E('span', 'r7q-zone' + (pickB && pickB !== o.b ? ' r7q-dim' : ''), E('span', 'r7q-zone-l', [E('b', null, ZS[o.b]), ` ${share(o.v, tot)}`]), { style: `left:${f2(X(a))}%;width:${f2(X(z) - X(a))}%;--c:${R3BK_DSC[o.b]}`, 'data-keys': 'bs:' + o.b }); }).filter(Boolean);
      /* the rows share the panel's room (310 px under the caption, the zone labels and the axis); where a row would stack
         too high, the scale splits into finer bins, so the dots stay round and the chart keeps its height */
      const rowH = Math.max(44, Math.floor(310 / fys.length));
      const binOf = nb => fys.map(fy => { const ys = xs.filter(r => r.fy === fy), bins = new Map();
        ys.forEach(r => { const b = Math.min(nb - 1, Math.floor((X(r.v) / 100) * nb)); if (!bins.has(b)) bins.set(b, []); bins.get(b).push(r); });
        return { fy, ys, bins, mx: Math.max(0, ...[...bins.values()].map(a => a.length)) }; });
      let BINS = 64, RD = null, mxAll = 1, DD = 8.5;
      for (const nb of [64, 96, 128]) { BINS = nb; RD = binOf(nb); mxAll = Math.max(1, ...RD.map(o => o.mx)); DD = Math.min(8.5, (rowH - 12) / mxAll); if (DD >= 5) break; }
      DD = Math.max(3.5, DD);
      const RH = Math.min(rowH, Math.ceil(mxAll * DD + 12));
      const rows = RD.flatMap((o, i) => { const dots = [];
        [...o.bins].forEach(([b, rs]) => rs.sort((p, q) => tRank.get(p.type) - tRank.get(q.type) || q.v - p.v).forEach((r, j) => { const bd = r3BkDs(r.v), c = typeCol(r.type);
          dots.push(E('span', 'r7q-dot r7q-mark' + ((pickB && pickB !== bd) || (pickT && pickT !== r.type) ? ' r7q-dim' : ''), null, {
            style: `left:${f2(((b + 0.5) / BINS) * 100)}%;top:calc(50% + ${((j - (rs.length - 1) / 2) * DD).toFixed(1)}px);--c:${c};--d:${(DD - 1).toFixed(1)}px;--i:${Math.round((b * 64) / BINS)}`,
            'data-key': 'bs:' + bd, 'data-keys': `bs:${bd} bt:${r.type}`, 'data-dim': 'bs', 'data-v': bd, 'data-label': R3BK_DSN[bd],
            'data-r3tip': tip(`${r.mdl || r.fam} · ${r3Day(r.t)}`, M$(r.v), `${r.type} · via ${r.src}`, `Press to keep only ${R3BK_DSN[bd].toLowerCase()}`) })); }));
        return [yLab(M, o.fy, 'r7q-dp-y', `grid-row:${i + 1}`), E('span', 'r7q-dp-row' + (o.ys.length ? '' : ' r7q-dp-nil'), dots.length ? dots : E('small', null, R3.chips.some(c => !this.own.includes(c.dim)) ? 'none on this path' : 'no deals'), { style: `grid-row:${i + 1}` })]; });
      const ticks = [10e3, 25e3, 50e3, 100e3, 250e3, 500e3, 750e3, 1e6, 2e6, 5e6].filter(v => v > lo * 1.05 && v < hi * 0.95);
      const keys = E('span', 'r7q-keys', types.map(t => E('button', 'r7q-key' + (pickT === t.k ? ' r7q-lit' : '') + (pickT && pickT !== t.k ? ' r7q-dim' : ''), [E('i', null, null, { style: `--c:${typeCol(t.k)}` }), t.k],
        { type: 'button', 'data-dim': 'bt', 'data-v': t.k, 'data-label': t.k, 'data-key': 'bt:' + t.k, 'aria-pressed': String(pickT === t.k), 'data-r3tip': tip(t.k, `${M$(t.v)} booked`, _pl(t.xs.length, 'booking'), `Press to keep only ${t.k}`) })));
      const viz = E('div', 'r7q-viz', [cap('Every booking by size · a dot each', keys),
        E('div', 'r7q-dp', [E('span', 'r7q-dp-zones', zones.concat([E('span', 'r7q-dp-med', E('span', null, `median ${M$(m0)}`), { style: `left:${f2(X(m0))}%` })]), { style: `grid-row:1 / span ${fys.length}` })].concat(rows,
          [E('span', 'r7q-dp-ax', ticks.map(v => E('span', null, short$(v), { style: `left:${f2(X(v))}%` })), { style: `grid-row:${fys.length + 1}` })]), { style: `grid-template-rows:repeat(${fys.length}, minmax(${RH}px, 1fr)) 24px` })]);
      const sizeNm = o => E('span', 'r7q-nm r7q-nm2', [E('i', 'r7q-sq', null, { style: `--c:${R3BK_DSC[o.b]}` }),
        E('span', null, [E('b', null, R3BK_DSN[o.b]), E('small', null, !o.n ? 'none' : o.n === 1 ? M$(o.lo) : `${M$(o.lo)} – ${M$(o.hi)}`)])]);
      const dual = o => E('span', 'r7q-dual', [
        E('span', null, [E('i', null, E('u', null, null, { style: `width:${((o.n / xs.length) * 100).toFixed(1)}%` })), E('b', null, share(o.n, xs.length))], { title: `${share(o.n, xs.length)} of the deals` }),
        E('span', 'r7q-dual-m', [E('i', null, E('u', null, null, { style: `width:${((o.v / tot) * 100).toFixed(1)}%;background:${R3BK_DSC[o.b]}` })), E('b', null, share(o.v, tot))], { title: `${share(o.v, tot)} of the money` })]);
      const rowsT = bands.map(o => row(pickB && pickB !== o.b ? 'r7q-dim' : '', [sizeNm(o), String(o.n), o.v ? M$(o.v) : '—', dual(o), o.n ? M$(o.md) : '—'], 'bs:' + o.b, 'bs', o.b, R3BK_DSN[o.b], pickB === o.b));
      const dkey = E('span', 'r7q-dkey', [E('i'), 'of deals', E('i', 'r7q-dkey-m'), 'of money']);
      /* the largest bookings in reach: a press opens the booking from the right, as Every booking's rows do */
      const tops = xs.slice().sort((p, q) => q.v - p.v).slice(0, 3);
      const topRow = r => E('tr', 'r7q-bk', [
        E('td', null, E('span', 'r7q-nm', [E('i', 'r7q-sw', null, { style: `--c:${lineCol(r3BkPl(r.mdl))}` }), E('b', null, r.mdl || r.fam), E('small', null, r3Day(r.t))])),
        E('td', null, E('span', 'r7q-bk-t', [E('i', null, null, { style: `background:${typeCol(r.type)}` }), r.type, E('small', null, `via ${r.src}`)])),
        E('td', 'n', E('b', null, M$(r.v)))],
        { 'data-r7bk': r.id, 'data-key': 'bs:' + r3BkDs(r.v), tabindex: '0', 'aria-label': `${r.mdl || r.fam}, ${M$(r.v)}, ${r3Day(r.t)}: open the booking` });
      const side = E('div', 'r7q-side r7q-side3', [cap('By deal size', dkey),
        table(['Deal size', 'Deals', 'Booked', 'Share', 'Median'], rowsT, ['All', String(xs.length), M$(tot), '', M$(m0)]),
        E('div', 'r7q-tops', [cap('The largest bookings', 'press one to open it'), E('table', 'r7q-tbl r7q-tbl-bk', E('tbody', null, tops.map(topRow)))])]);;
      const top = bands.slice().sort((a, b) => b.v - a.v)[0], big = bands.find(o => o.b === 'large');
      let a = `The typical booking is **${M$(m0)}**; bookings ${R3BK_DSW[top.b]} carry **${share(top.v, tot)}** of the money`;
      if (big && big.n && top.b !== 'large') a += `, and **${big.n}** ${big.n === 1 ? 'booking' : 'bookings'} of $750K and over carry **${share(big.v, tot)}**`;
      a += '.';
      const srt = xs.slice().sort((p, q) => q.v - p.v), bigR = srt[0], smallR = srt[srt.length - 1];
      const sp = { label: 'By deal size, share of the money', items: bands.map(o => [R3BK_DSC[o.b], R3BK_DSN[o.b], o.v ? share(o.v, tot) : 'none', o.n ? ` · ${_pl(o.n, 'deal')}` : null]) };
      const F = [['Smallest to largest', `${M$(smallR.v)} – ${M$(bigR.v)}`], ['Largest booking', `${bigR.mdl || bigR.fam} · ${r3Day(bigR.t)}`], ['Bookings', String(xs.length)]];
      const MB = 26, hist = new Array(MB).fill(0); xs.forEach(r => { hist[Math.min(MB - 1, Math.floor((X(r.v) / 100) * MB))]++; }); const hmax = Math.max(1, ...hist);
      const vAt = b => Math.exp(L0 + ((b + 0.5) / MB) * (L1 - L0));
      this.rail = { fig: M$(m0), name: 'typical booking', mini: E('span', 'r7q-m r7q-m2', hist.map((n, b) => E('i', null, null, { style: n ? `height:${Math.max(8, (n / hmax) * 100).toFixed(0)}%;background:${R3BK_DSC[r3BkDs(vAt(b))]}` : null }))) };
      return { answer: ans(this, a, sp, F), body: [body2(this, viz, side)], few: xs.length < R3_MIN };
    }
  };

  /* ── 5 · What will they book next? Phase 2 (AI): coming soon; the last four quarters as booked, the next four empty ── */
  const qNext = {
    onArrive, kicker: 'what next', q: 'What will they book next?', own: [], soon: true,
    draw() {
      const M = R7Q.M, past = [M.cur - 4, M.cur - 3, M.cur - 2, M.cur - 1], next = [M.cur, M.cur + 1, M.cur + 2, M.cur + 3];
      const pv = past.map(k => sum(M.recs.filter(r => r.q === k))), pmax = Math.max(1, ...pv);
      const cols = past.map((k, i) => (pv[i] ? E('span', 'r7q-gcol', E('b', null, M$(pv[i])), { style: `height:${((pv[i] / pmax) * 62).toFixed(1)}%;--i:${i}` })
          : E('span', 'r7q-gcol r7q-gcol-nil', E('b', null, 'no deals'), { style: `--i:${i}` })))
        .concat(next.map((k, j) => E('span', 'r7q-gcol r7q-gcol-f', E('b', null, '?'), { style: `--i:${j + 4}` })));
      const ax = E('div', 'r7q-gax', past.concat(next).map(k => E('span', null, qName(k))));
      const pill = E('span', 'r7q-soonpill', [E('i', null, null, { 'aria-hidden': 'true' }), 'Coming soon · Phase 2']);
      const viz = E('div', 'r7q-viz', [cap('The last four quarters, then the next four', pill),
        E('div', 'r7q-cols', [E('div', 'r7q-gplot', [E('div', 'r7q-gbars', cols), E('span', 'r7q-gnow', 'today', { 'aria-hidden': 'true' })]), ax])]);
      const will = [['What they are likely to buy next', 'by product line'], ['When', 'the quarter it is likely to land in'], ['How much', 'a range, not a single figure'], ['Why', 'the renewals, arrays and capacity behind it']];
      const side = E('div', 'r7q-side', [cap('What it will answer'), E('div', 'r7q-will', will.map(w => E('div', null, [E('b', null, w[0]), E('span', null, w[1]), E('i', null, null, { 'aria-hidden': 'true' })])))]);
      this.rail = { soon: true, mini: E('span', 'r7q-m r7q-m5', [38, 62, 30, 52].map(h => E('i', null, null, { style: `height:${h}%` })).concat([0, 1, 2, 3].map(() => E('i', 'r7q-m5-f')))) };
      return { answer: ans(this, 'What they are likely to book in the **next four quarters**, and on what, read from their install base, the renewals coming due and their buying rhythm.'),
        body: body2(this, viz, side, ' r7q-body-soon') };
    }
  };

  /* the cards' icons (24 px line icons) and each question's accent */
  const ICON = {
    what: ['M12 2 2 7l10 5 10-5-10-5z', 'M2 12l10 5 10-5', 'M2 17l10 5 10-5'],
    when: ['M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z', 'M16 2v4', 'M8 2v4', 'M3 10h18', 'M8 14h.01', 'M12 14h.01', 'M16 14h.01', 'M8 18h.01', 'M12 18h.01'],
    who: ['M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M23 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
    size: ['M15 3h6v6', 'M9 21H3v-6', 'M21 3l-7 7', 'M3 21l7-7'],
    next: ['M11 3l1.9 5.6 5.6 1.9-5.6 1.9L11 18l-1.9-5.6-5.6-1.9 5.6-1.9z', 'M19 14l.8 2.2 2.2.8-2.2.8L19 20l-.8-2.2-2.2-.8 2.2-.8z']
  };
  const icon = k => { const g = r3S('svg', { viewBox: '0 0 24 24', width: 22, height: 22, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });
    ICON[k].forEach(d => g.append(r3S('path', { d }))); return g; };
  qWhat.ic = 'what'; qWhat.col = '#006BA2'; qWhen.ic = 'when'; qWhen.col = '#2F8C7D'; qWho.ic = 'who'; qWho.col = '#9A607F'; qSize.ic = 'size'; qSize.col = '#7E8424'; qNext.ic = 'next'; qNext.col = '#FF7023';

  /* ── the spec: Bookings' own, its two sections replaced by the five questions ── */
  function r7qSpec(S, M) {
    R7Q.M = M;
    S.dims.mon = { test: (r, v) => String(r.day).slice(0, 7) === v };
    S.dims.fqn = { test: (r, v) => r.qn === +v };
    S.blocks = [qWhat, qWhen, qWho, qSize, qNext];
    S.__r7q = true;
    const light0 = S.light;
    S.light = function () { if (light0) light0.apply(this, arguments); try { rail(); } catch (e) { if (typeof c360Err === 'function') c360Err(e, 'r7q:rail'); } };
    return S;
  }

  /* ── the deck: five cards on a tray, each its question, a live preview of its chart and its answer ── */
  function rail() {
    const S = R3.spec, root = R3.root, qs = root && root.querySelector('#r3-qs');
    if (!S || !S.__r7q || !qs) return;
    qs.classList.add('r7q-on');
    const n = S.blocks.length;
    if (!(R7Q.open >= 0 && R7Q.open < n)) R7Q.open = 0;
    let rl = qs.querySelector(':scope > .r7q-rail');
    if (!rl) {
      rl = E('div', 'r7q-rail', [E('span', 'r7q-glide', null, { 'aria-hidden': 'true' })].concat(S.blocks.map((b, i) => E('button', 'r7q-tab' + (b.soon ? ' r7q-tab-soon' : ''),
        [E('span', 'r7q-qq', [E('span', 'r7q-ic', icon(b.ic)), E('span', 'r7q-tq', b.q)]), E('span', 'r7q-ta')], { type: 'button', role: 'tab', id: 'r7q-t' + i, 'aria-controls': 'r3-b' + i, 'data-r7q': String(i), style: `--j:${i};--qc:${b.col}` }))),
        { role: 'tablist', 'aria-label': 'Five questions about their bookings' });
      qs.prepend(E('div', 'r7q-head', [E('h3', null, 'Bookings, in five questions'), E('span', null, 'Press a bar, a dot or a row to filter the page')]), rl);
      wire(root, rl);
    }
    const tabs = rl.querySelectorAll('.r7q-tab');
    S.blocks.forEach((b, i) => { const t = tabs[i], R = b.rail, ta = t.querySelector('.r7q-ta');
      if (b.soon) ta.replaceChildren(E('span', 'r7q-ai', 'AI'), E('span', null, 'Coming soon'));
      else if (!R) ta.replaceChildren(E('b', null, '—'), E('span', null, 'No booking'));
      else ta.replaceChildren(E('b', null, R.fig), E('span', null, R.name));
      t.classList.toggle('r7q-has-pick', b.own.some(d => r3Val(d) != null));
      t.setAttribute('aria-label', `${b.q} ${b.soon ? 'Coming soon' : R ? `${R.fig} ${R.name}` : ''}`.trim()); });
    qs.querySelectorAll(':scope > .r3-q').forEach((sec, i) => { sec.setAttribute('role', 'tabpanel'); sec.setAttribute('aria-labelledby', 'r7q-t' + i);
      sec.classList.toggle('r7q-soon', !!(S.blocks[i] && S.blocks[i].soon)); });
    setOpen(R7Q.open, false, false);
    if (!rl.classList.contains('r7q-in')) {
      if (quietNow() || typeof IntersectionObserver === 'undefined') rl.classList.add('r7q-in');
      else { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { rl.classList.add('r7q-in'); io.disconnect(); } }, { threshold: 0.3 }); io.observe(rl); }
    }
  }
  function setOpen(i, focus, replay) {
    const root = R3.root, qs = root && root.querySelector('#r3-qs'), rl = qs && qs.querySelector(':scope > .r7q-rail');
    if (!rl) return;
    R7Q.open = i; rl.style.setProperty('--sel', String(i)); rl.style.setProperty('--gc', R3.spec.blocks[i].col);
    rl.querySelectorAll('.r7q-tab').forEach((t, j) => { const on = j === i; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    qs.querySelectorAll(':scope > .r3-q').forEach((sec, j) => sec.classList.toggle('r7q-off', j !== i));
    if (replay && !quietNow()) { const b = R3.spec.blocks[i], sec = qs.querySelector('#r3-b' + i); b.__in = true; r3DrawBlock(i, false);
      if (sec) { sec.classList.remove('r7q-swap'); void sec.offsetWidth; sec.classList.add('r7q-swap'); } }
  }
  function wire(root, rl) {
    rl.addEventListener('click', e => { const t = e.target.closest('.r7q-tab'); if (!t) return; e.stopPropagation(); if (+t.dataset.r7q !== R7Q.open) setOpen(+t.dataset.r7q, false, true); });
    rl.addEventListener('keydown', e => { const t = e.target.closest('.r7q-tab'); if (!t) return;
      const n = rl.querySelectorAll('.r7q-tab').length, i = +t.dataset.r7q;
      const j = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
      if (j < 0) return; e.preventDefault(); setOpen(j, true, true); });
    if (root.__r7qhl) return;
    root.__r7qhl = true;
    /* a row and its marks light together: the pointer on either lights both, the rest step back */
    let cur = null;
    const light = (body, key) => {
      if (cur && (cur.body !== body || cur.key !== key)) { cur.body.classList.remove('r7q-hl'); cur.body.querySelectorAll('.r7q-hot').forEach(n => n.classList.remove('r7q-hot')); cur = null; }
      if (!body || !key || cur) return;
      const k = CSS.escape(key);
      body.querySelectorAll(`[data-keys~="${k}"], [data-key="${k}"]`).forEach(n => n.classList.add('r7q-hot'));
      body.classList.add('r7q-hl'); cur = { body, key };
    };
    root.addEventListener('click', e => { const t = e.target.closest('[data-r7bk]'); if (t && typeof r3BktOpen === 'function') r3BktOpen(t.dataset.r7bk, t); });
    root.addEventListener('keydown', e => { const t = e.target.closest('[data-r7bk]'); if (t && (e.key === 'Enter' || e.key === ' ') && typeof r3BktOpen === 'function') { e.preventDefault(); r3BktOpen(t.dataset.r7bk, t); } });
    root.addEventListener('pointerover', e => { const n = e.target.closest('.r7q-body [data-key]'); light(n ? n.closest('.r7q-body') : null, n ? n.dataset.key : null); });
    root.addEventListener('pointerleave', () => light(null, null));
    root.addEventListener('focusin', e => { const n = e.target.closest('.r7q-body tr[data-key]'); light(n ? n.closest('.r7q-body') : null, n ? n.dataset.key : null); });
  }

  /* ── the hooks: only the tab's own drawing takes the questions (Present and the PDF read the models, not this spec) ── */
  const shape0 = r3BkShape;
  r3BkShape = function () { R7Q.live = true; try { return shape0.apply(this, arguments); } finally { R7Q.live = false; } };
  const spec0 = r3BkSpec;
  r3BkSpec = function (M) {
    const S = spec0(M);
    if (!R7Q.on || !R7Q.live) return S;
    try { return r7qSpec(S, M); } catch (e) { if (typeof c360Err === 'function') c360Err(e, 'r7q'); return S; }
  };
})();
/* R7Q:END */
