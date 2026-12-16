/* ══ Round 5 (R5-91, R5-92, draft) · Present: a portfolio's own story ════════════════════════════════════════════════════════════
   Ankur, 30 Nov: "still multi account or territory presentations I am not liking", then, of the directions offered, the portfolio
   story: who carries the book, what needs a look, each area split by account. Facts only (ADR 0013): no ranking of who matters, no
   advice. Access is read first: a figure the role may not open is neither drawn nor used to order (an order by bookings only for a
   role that opens bookings). An account wears one colour from George's palette on every slide.
   R5-92 (Ankur: "On the first slide it has the bubble chart, it doesn't make sense, doesn't look good at all. Then comes the company
   account overall, that is also just number. So have some icons, some proper iconography, cinematography ... the bookings, then
   again two account, you have just a table ... every account in this presentation, largest booking first, that you don't need"):
   THE COVER: the portfolio's estate, a mark an array, each account its colour (else its bookings, a mark a sum), with its key.
   THE PORTFOLIO: six figures, each with its own line icon that draws itself, its count, and a strip of who holds it; account health as
   a scale, each account a dot on it. WHERE THE BOOK SITS: bookings as a treemap, an account a tile, renewals due and open pipeline as
   two smaller ones beside it. Account by account is gone. ONE SLIDE PER METRIC (the full depth, new for a portfolio): the metric,
   account by account, as ranked bars, with its total and how concentrated it is. ══ */

const PRS_PTC = ['#006BA2', '#3EBCD2', '#B4BA39', '#D1B07C', '#9A607F', '#758D99'];   /* George's palette, without the verdict colours */
const PRS_PTO = '#D8D1C5';                                                            /* the rest, together */
/* what each additive figure is, per account */
const PRS_PTF = {
  bk: { f: m => (m.bk ? m.bk.v : 0), fmt: v => prsMB(v), w: 'bookings' },
  rn: { f: m => (m.rn ? m.rn.vNext : 0), fmt: v => prsMB(v), w: 'renewals due' },
  pipe: { f: m => (m.pipe ? m.pipe.v : 0), fmt: v => prsMB(v), w: 'open pipeline' },
  ltv: { f: m => (m.ltv ? m.ltv.total : 0), fmt: v => prsMB(v), w: 'lifetime value' },
  fleet: { f: m => (m.fleet ? m.fleet.n : 0), fmt: v => prsN(v), w: 'arrays' },
  lc: { f: m => (m.lc ? m.lc.y1 : 0), fmt: v => prsN(v), w: 'arrays whose support ends within 12 months' },
  esc: { f: m => (m.svc ? m.svc.esc.length : 0), fmt: v => prsN(v), w: 'open escalations' },
  cases: { f: m => (m.cs ? m.cs.op : 0), fmt: v => prsN(v), w: 'cases opened' }
};
/* the six facts, as the alert rules read them (r5_pm_sv.js), in the order a look runs: money first, then the estate, then service */
const PRS_PTK = [
  { k: 'ren-90', l: 'Renewal due in 90 days', s: 'renewal due', cell: r => prsN(r.n) + (r.val ? ' · ' + prsMB(r.val) : '') },
  { k: 'deal-slip', l: 'Deal slipping', s: 'deal slipping', cell: r => prsN(r.n) + (r.val ? ' · ' + prsMB(r.val) : '') },
  { k: 'bk-drop', l: 'Bookings down a fifth or more', s: 'bookings down', cell: r => '−' + Math.abs(Math.round(r.val)) + '%' },
  { k: 'lc-6', l: 'Support ends in 6 months', s: 'support ending', cell: r => prsPl(r.n, 'array') },
  { k: 'cp-90', l: 'Array 90% full', s: 'array full', cell: r => prsPl(r.n, 'array') },
  { k: 'sev1', l: 'Sev 1 open', s: 'Sev 1 open', cell: r => prsPl(r.n, 'case') }
];
const prsPtHas = (X, c) => !!(X.has && X.has[c]);
/* the order of the accounts on every portfolio slide: by bookings where the role opens them, else by arrays, else by name */
function prsPtRank(M, X) {
  const xs = M.port.ms.slice(), byName = (a, b) => String(a.name).localeCompare(String(b.name));
  if (prsPtHas(X, 'bk')) return xs.sort((a, b) => PRS_PTF.bk.f(b.M) - PRS_PTF.bk.f(a.M) || byName(a, b));
  if (prsPtHas(X, 'ib')) return xs.sort((a, b) => PRS_PTF.fleet.f(b.M) - PRS_PTF.fleet.f(a.M) || byName(a, b));
  return xs.sort(byName);
}
/* an account's colour: the same on every slide of the deck */
function prsPtCol(M, X) {
  const m = new Map(); prsPtRank(M, X).forEach((x, i) => m.set(x.id, i < PRS_PTC.length ? PRS_PTC[i] : PRS_PTO)); return m;
}
const prsPtShort = n => { const w = String(n).split(/\s+/); return w.length > 2 && String(n).length > 18 ? w.slice(0, 2).join(' ') : String(n); };
/* a figure split by account: the five largest, then the rest together */
function prsPtParts(M, X, k) {
  const F = PRS_PTF[k], col = prsPtCol(M, X), xs = M.port.ms.map(x => ({ x, v: Number(F.f(x.M)) || 0 })).filter(o => o.v > 0).sort((a, b) => b.v - a.v);
  const top = xs.slice(0, 5), rest = xs.slice(5), parts = top.map(o => ({ v: o.v, t: F.fmt(o.v), l: prsPtShort(o.x.name), s: o.x.name, c: col.get(o.x.id) || PRS_PTO, k: o.x.id }));
  if (rest.length) { const v = rest.reduce((t, o) => t + o.v, 0); parts.push({ v, t: F.fmt(v), l: prsPl(rest.length, 'other'), s: prsPl(rest.length, 'other account'), c: PRS_PTO }); }
  return parts;
}
/* how concentrated a figure is: the top three's share, and how many accounts hold none */
function prsPtConc(M, k) {
  const F = PRS_PTF[k], vs = M.port.ms.map(x => Number(F.f(x.M)) || 0).sort((a, b) => b - a), tot = vs.reduce((t, v) => t + v, 0), n = vs.length, zero = vs.filter(v => !v).length;
  if (!tot) return null;
  const t3 = vs.slice(0, 3).reduce((t, v) => t + v, 0);
  return (n > 3 ? 'The largest three hold ' + Math.round(t3 / tot * 100) + '%' : 'Across ' + prsPl(n, 'account')) + (zero ? '; ' + prsPl(zero, 'account') + ' ' + (zero === 1 ? 'holds' : 'hold') + ' none' : '');
}
/* the six facts for every account, read once for a portfolio */
function prsPtFacts(M) {
  if (M.port._pf) return M.port._pf;
  const out = new Map();
  M.port.ms.forEach(x => {
    const fs = {};
    PRS_PTK.forEach(K => { const R = prsRuleOf(K.k); let r = null; try { r = prsRuleAcct(R, R.dv != null ? R.dv : null, x.id, x.name, x.M); } catch (e) { r = null; } fs[K.k] = r && r.hit ? r : null; });
    out.set(x.id, fs);
  });
  return (M.port._pf = out);
}
const prsPtCols = X => PRS_PTK.map(K => Object.assign({ R: prsRuleOf(K.k), ok: prsTabAccess(X, prsRuleOf(K.k).tab).ok }, K));
const prsPtSevC = s => (s === 'bad' ? PRS_C.bad : PRS_C.warn);
const prsPtNone = (t, d) => ({ raw: prsE('div', 'prs-pt', prsE('div', 'prs-claim', [prsE('h1', 'prs-r', t, { style: '--i:0' }), prsE('p', 'prs-r', d, { style: '--i:1' })])), frame: true, title: t, src: 'Each account’s own review model', notes: {} });
const prsPtTot = (M, k) => M.port.ms.reduce((t, x) => t + (Number(PRS_PTF[k].f(x.M)) || 0), 0);

/* ── Icons: a line icon a figure, on a 24 grid, each stroke 1 long so it draws itself in as the slide arrives ─────────────────── */
const PRS_PTI = {
  acct: ['M4.5 20.5V6l7.5-2.5L19.5 6v14.5', 'M2.8 20.5h18.4', 'M8.6 9.2h1.2M14.2 9.2h1.2M8.6 13h1.2M14.2 13h1.2', 'M10.4 20.5v-3.6h3.2v3.6'],
  bk: ['M3.5 16.8l5.6-5.6 4 4 7.4-7.4', 'M15.2 7.8h5.3v5.3'],
  pipe: ['M3.8 5h16.4l-6.3 7.4v5.5l-3.8 1.9v-7.4z'],
  rn: ['M19.6 9.2A8 8 0 0 0 5.4 6.9L4 8.5', 'M4 4.4v4.1h4.1', 'M4.4 14.8a8 8 0 0 0 14.2 2.3l1.4-1.6', 'M20 19.6v-4.1h-4.1'],
  fleet: ['M5.6 4.5h12.8c.9 0 1.6.7 1.6 1.6v2.8c0 .9-.7 1.6-1.6 1.6H5.6c-.9 0-1.6-.7-1.6-1.6V6.1c0-.9.7-1.6 1.6-1.6z', 'M5.6 13.5h12.8c.9 0 1.6.7 1.6 1.6v2.8c0 .9-.7 1.6-1.6 1.6H5.6c-.9 0-1.6-.7-1.6-1.6v-2.8c0-.9.7-1.6 1.6-1.6z', 'M7.6 7.5h.4M7.6 16.5h.4M11 7.5h5.4M11 16.5h5.4'],
  esc: ['M12 3.8l9 15.6H3z', 'M12 9.8v4.4', 'M12 16.9v.4'],
  health: ['M3 12.6h4.2l2.3-5.4 4 10.5 2.4-5.1H21']
};
const prsPtIcon = k => prsSvg('svg', { viewBox: '0 0 24 24', width: 30, height: 30, class: 'prs-pt-icn', 'aria-hidden': 'true' }, (PRS_PTI[k] || []).map((d, i) => prsSvg('path', { d, pathLength: 1, style: '--p:' + i })));
/* a slim strip of who holds a figure (or of good, fair and poor health), growing in from the left */
const prsPtMini = parts => { parts = (parts || []).filter(p => p && p.v > 0); if (!parts.length) return null;
  return prsE('span', 'prs-pt-ms', parts.map((p, i) => prsE('i', null, null, { style: `flex:${p.v} 1 0;background:${p.c};--s:${i}`, title: (p.s || p.l || '') + (p.t ? ': ' + p.t : '') }))); };

/* ── The cover's art: the estate, a mark an array, each account its colour; else the bookings, a mark a sum; and its key ──────── */
function prsPtCover(M, X) {
  const P = M.port; if (!P || !P.ms.length) return null;
  const rank = prsPtRank(M, X), col = prsPtCol(M, X), nArr = prsPtTot(M, 'fleet'), vBk = prsPtTot(M, 'bk');
  let per, cap, fig;
  if (prsPtHas(X, 'ib') && nArr > 0) { const k = Math.max(1, Math.ceil(nArr / 2400)); per = x => Math.round(PRS_PTF.fleet.f(x.M) / k); fig = x => prsPl(PRS_PTF.fleet.f(x.M), 'array'); cap = prsPl(nArr, 'array') + (k > 1 ? ', a mark for every ' + k : ', a mark each') + ', by account'; }
  else if (prsPtHas(X, 'bk') && vBk > 0) { const k = [1e5, 2.5e5, 5e5, 1e6, 2.5e6, 5e6, 1e7].find(u => vBk / u <= 1800) || 2.5e7; per = x => Math.round(PRS_PTF.bk.f(x.M) / k); fig = x => prsMB(PRS_PTF.bk.f(x.M)); cap = prsMB(vBk) + ' booked in 12 months, a mark for every ' + prsMB(k) + ', by account'; }
  else { per = () => 1; fig = () => ''; cap = prsPl(P.n, 'account') + ', a mark each'; }
  const cells = []; rank.forEach(x => { const n = Math.max(0, per(x)); for (let i = 0; i < n; i++) cells.push({ g: x.id, c: col.get(x.id) || PRS_PTO }); });
  if (!cells.length) return null;
  const g = prsPack(cells.length, 760, 600, 6, cells.length <= 40 ? 96 : 44, .26);
  const fld = prsField(cells, { cols: g.cols, size: g.size, gap: g.gap, r: Math.max(1.5, g.size * .28), dly: cells.length > 900 ? 2 : 6, groups: rank.map(x => x.id), label: cap });
  [...fld.querySelectorAll('g[data-g]')].forEach((gr, i) => gr.style.setProperty('--gd', Math.min(i, 7) * 170 + 'ms'));   /* each account in turn, quickly */
  [...fld.querySelectorAll('rect')].forEach((rc, i) => { if (i % 29 === 13) { rc.classList.add('prs-tw'); rc.style.setProperty('--tw', ((i * 211) % 5200) + 'ms'); } });
  const named = rank.slice(0, PRS_PTC.length), others = P.n - named.length;
  const key = prsE('ul', 'prs-pt-cvk', named.map(x => prsE('li', null, [prsE('i', null, null, { style: 'background:' + col.get(x.id) }), prsE('span', null, [prsE('b', null, x.name), fig(x) ? prsE('em', null, fig(x)) : null])]))
    .concat(others > 0 ? [prsE('li', null, [prsE('i', null, null, { style: 'background:' + PRS_PTO }), prsE('span', null, [prsE('b', null, prsPl(others, 'other account'))])])] : []));
  return prsE('div', 'prs-pt-cv prs-r', [prsE('div', 'prs-pt-cvf', fld), prsE('p', 'prs-pt-cvc', cap), key], { style: '--i:4' });
}

/* ── The portfolio: six figures with their icons, who holds each, and account health on its scale ──────────────────────────────── */
function prsPortOverview(M, X) {
  const P = M.port, has = c => prsPtHas(X, c), H = M.health;
  const ch = has('bk') && M.bk && M.bk.pv > 0 ? (M.bk.v - M.bk.pv) / M.bk.pv * 100 : null, who = P.sc.kind === 'terr' ? M.name + '’s ' + prsPl(P.n, 'account') : prsPl(P.n, 'account');
  const claim = has('bk') && M.bk ? prsCap(who) + ' booked ' + prsMB(M.bk.v) + ' in 12 months' + (ch != null ? ', ' + Math.abs(Math.round(ch)) + '% ' + (ch >= 0 ? 'more' : 'less') + ' than the 12 months before' : '') + '.'
    : has('ib') && M.fleet ? prsCap(who) + ', ' + prsPl(M.fleet.n, 'array') + ' installed, ' + prsN(M.fleet.by.lapsed || 0) + ' with support lapsed.' : prsCap(who) + (H ? ', median health ' + H.score : '') + '.';
  const kp = (ic, l, to, f, t, sub, mini) => ({ ic, l, to, f, t, sub, mini });
  const ks = [kp('acct', 'Accounts', P.n, 'int', prsN(P.n), H ? 'median health ' + H.score : P.sc.kind === 'terr' ? 'in ' + M.name : 'in this presentation', H ? prsPtMini([{ v: H.good, c: PRS_C.good, l: '70 and over', t: prsN(H.good) }, { v: H.warn, c: PRS_C.warn, l: '55 to 69', t: prsN(H.warn) }, { v: H.bad, c: PRS_C.bad, l: 'Under 55', t: prsN(H.bad) }]) : null),
    has('bk') && M.bk ? kp('bk', 'Bookings, 12 months', M.bk.v, 'money', prsMB(M.bk.v), ch != null ? (ch >= 0 ? '▲ ' : '▼ ') + Math.abs(Math.round(ch)) + '% on the 12 months before' : prsPl(M.bk.n, 'booking'), prsPtMini(prsPtParts(M, X, 'bk'))) : null,
    has('bk') && M.pipe ? kp('pipe', 'Open pipeline', M.pipe.v, 'money', prsMB(M.pipe.v), prsPl(M.pipe.n, 'open deal'), prsPtMini(prsPtParts(M, X, 'pipe'))) : null,
    (has('ren') || has('bk')) && M.rn ? kp('rn', 'Renewals due, 12 months', M.rn.vNext, 'money', prsMB(M.rn.vNext), prsPl(M.rn.nNext, 'renewal') + (M.rn.n90 ? ' · ' + prsN(M.rn.n90) + ' within 90 days' : ''), prsPtMini(prsPtParts(M, X, 'rn'))) : null,
    has('ib') && M.fleet ? kp('fleet', 'Arrays installed', M.fleet.n, 'int', prsN(M.fleet.n), prsN(M.fleet.by.lapsed || 0) + ' with support lapsed', prsPtMini(prsPtParts(M, X, 'fleet'))) : null,
    has('sv') && M.svc ? kp('esc', 'Open escalations', M.svc.esc.length, 'int', prsN(M.svc.esc.length), prsPl(M.svc.sev1 || 0, 'Sev 1 case') + ' open', prsPtMini(prsPtParts(M, X, 'esc'))) : null].filter(Boolean);
  const n = ks.length, cols = n <= 3 ? n : n === 4 ? 2 : 3;
  const grid = prsE('div', 'prs-pt-kg', ks.map((k, i) => { const b = prsE('b', null, k.t); if (k.to != null && isFinite(k.to)) prsC(b, k.to, k.f);
    return prsE('div', 'prs-pt-kp prs-r', [prsE('span', 'prs-pt-ki', prsPtIcon(k.ic)), prsE('div', 'prs-pt-kt', [prsE('span', 'prs-pt-kl', k.l), b, prsE('small', null, k.sub), k.mini])], { style: '--i:' + (i + 2) + ';--k:' + i }); }), { style: '--c:' + cols + ';height:' + (Math.ceil(n / cols) === 1 ? 300 : 420) + 'px' });
  const node = prsE('div', 'prs-pt prs-pt-ov', [prsE('div', 'prs-claim', [prsE('h1', 'prs-r', prsEm(claim), { style: '--i:0' }),
    prsE('p', 'prs-r', P.sc.kind === 'terr' ? 'Every account the registers place in ' + M.name + ', each read as its own review reads it, then added up. The strips show who holds each figure.' : 'Each account read as its own review reads it, then added up. The strips show who holds each figure.', { style: '--i:1' })]),
    grid, prsPtHealth(M, X, n)]);
  return { raw: node, frame: true, title: 'The portfolio', src: 'Each account’s own review model, added up · accounts register',
    notes: { read: 'The portfolio in one slide: how many accounts and how healthy, what they booked, what is open, what renews, how big the estate is and what is escalated. Each strip shows who holds the figure, an account in its colour; the scale places every account by its health score.', leaves: 'No ranking of who matters most, and no advice: what to do stays with the people in the room.', from: 'The account models behind each tab, one account at a time' } };
}
/* account health as a scale: three bands, each account a dot at its score (named when there are few), the median marked */
function prsPtHealth(M, X, nK) {
  const rows = M.port.ms.map(x => ({ id: x.id, name: x.name, h: x.M.health ? x.M.health.score : null })).filter(r => r.h != null).sort((a, b) => a.h - b.h);
  if (!rows.length) return null;
  const W = 1696, Hh = 150, L = 8, R = W - 8, ax = 92, xs = v => L + (R - L) * Math.max(0, Math.min(100, v)) / 100, r = rows.length > 24 ? 8 : 11;
  const svg = prsSvg('svg', { viewBox: `0 0 ${W} ${Hh}`, width: W, height: Hh, class: 'prs-pt-hzs', role: 'img', 'aria-label': 'Every account by its health score' });
  [[0, 55, PRS_C.bad, 'Under 55'], [55, 70, PRS_C.warn, '55 to 69'], [70, 100, PRS_C.good, '70 and over']].forEach(([a, b, c, l], i) => {
    svg.append(prsSvg('rect', { x: xs(a) + (i ? 2 : 0), y: ax - 4, width: xs(b) - xs(a) - (i ? 2 : 0), height: 8, rx: 4, fill: c, 'fill-opacity': .22, class: 'prs-pt-hzb', style: '--b:' + i }),
      prsSvg('text', { x: (xs(a) + xs(b)) / 2, y: ax + 36, 'text-anchor': 'middle', class: 'prs-pt-hzt' }, [l + ' · ' + prsN(rows.filter(o => o.h >= a && (b === 100 ? o.h <= b : o.h < b)).length)])); });
  /* the dots, stacked where two would touch */
  const placed = [];
  rows.forEach((o, i) => { const x = xs(o.h); let lv = 0; while (placed.some(p => p.lv === lv && Math.abs(p.x - x) < r * 2 + 3)) lv++; placed.push({ x, lv, o, i }); });
  /* the median is on the Accounts figure above; the scale keeps to the accounts and their bands */
  /* names: all of them when few, else the lowest and the highest; each kept clear of the others */
  const tag = rows.length <= 7 ? placed : placed.filter(p => p.i === 0 || p.i === rows.length - 1), boxes = [];
  placed.forEach(p => { const cy = ax - p.lv * (r * 2 + 3), top = Math.max(...placed.filter(q => Math.abs(q.x - p.x) < r * 2 + 3).map(q => q.lv)), cyT = ax - top * (r * 2 + 3);
    const g = prsSvg('g', { class: 'prs-pt-hzd', style: '--d:' + (p.i * Math.min(90, 900 / rows.length)) + 'ms' }, [prsSvg('circle', { cx: p.x, cy, r, fill: prsHealthC(p.o.h) }), prsSvg('title', {}, [p.o.name + ' · health ' + p.o.h])]);
    if (tag.indexOf(p) >= 0) {
      const t = prsPtShort(p.o.name) + ' · ' + p.o.h, w = prsMeas(t, 17) + 8; let tx = Math.max(L, Math.min(R - w, p.x - w / 2)), ty = cyT - r - 14;   /* above the column's top dot */
      for (let k = 0; k < 6 && boxes.some(b => b.y === ty && tx < b.x + b.w + 14 && tx + w > b.x - 14); k++) ty -= 24;
      boxes.push({ x: tx, y: ty, w }); g.append(prsSvg('text', { x: tx + w / 2, y: ty, 'text-anchor': 'middle', class: 'prs-pt-hzn' }, [t]));
    }
    svg.append(g); });
  return prsE('div', 'prs-pt-hz prs-r', [prsE('p', 'prs-pt-hzh', [prsE('span', 'prs-pt-hzi', prsPtIcon('health')), 'Account health, each account on the scale']), svg], { style: '--i:' + (nK + 2) });
}

/* ── Treemaps: an account a tile, its area its share ─────────────────────────────────────────────────────────────────────────── */
function prsPtSquarify(vals, x, y, w, h) {
  const out = [], tot = vals.reduce((t, v) => t + v, 0); if (!tot || w <= 0 || h <= 0) return out;
  const sc = vals.map(v => v / tot * w * h), worst = (row, side) => { const s = row.reduce((t, v) => t + v, 0); return Math.max(side * side * Math.max(...row) / (s * s), (s * s) / (side * side * Math.min(...row))); };
  let i = 0;
  while (i < sc.length) {
    const side = Math.min(w, h), row = [sc[i]]; let j = i + 1;
    while (j < sc.length && worst(row.concat(sc[j]), side) <= worst(row, side)) { row.push(sc[j]); j++; }
    const s = row.reduce((t, v) => t + v, 0);
    if (w >= h) { const cw = s / h; let yy = y; row.forEach(v => { out.push({ x, y: yy, w: cw, h: v / cw }); yy += v / cw; }); x += cw; w -= cw; }
    else { const chh = s / w; let xx = x; row.forEach(v => { out.push({ x: xx, y, w: v / chh, h: chh }); xx += v / chh; }); y += chh; h -= chh; }
    i = j;
  }
  return out;
}
function prsPtTree(M, X, k, W, H, o) {
  o = o || {};
  const F = PRS_PTF[k], col = prsPtCol(M, X), xs = M.port.ms.map(x => ({ x, v: Number(F.f(x.M)) || 0 })).filter(q => q.v > 0).sort((a, b) => b.v - a.v);
  if (!xs.length) return null;
  const cap = 23, top = xs.slice(0, cap), rest = xs.slice(cap), tot = xs.reduce((t, q) => t + q.v, 0);
  const parts = top.map(q => ({ v: q.v, name: q.x.name, c: col.get(q.x.id) || PRS_PTO, id: q.x.id }));
  if (rest.length) parts.push({ v: rest.reduce((t, q) => t + q.v, 0), name: prsPl(rest.length, 'other account'), c: PRS_PTO, id: '' });
  const g = o.gap || 6, rs = prsPtSquarify(parts.map(p => p.v), -g / 2, -g / 2, W + g, H + g), big = o.big || 1;
  const box = prsE('div', 'prs-pt-tm', null, { style: `width:${W}px;height:${H}px`, role: 'img', 'aria-label': (o.label || F.w) + ' by account' });
  parts.forEach((p, i) => {
    const rc = rs[i]; if (!rc) return;
    const w = rc.w - g, h = rc.h - g, sh = Math.round(p.v / tot * 100), ink = prsInk(p.c), fs = Math.max(.72, Math.min(1, Math.sqrt(w * h) / (300 * big)));
    const tier = w >= 200 * big && h >= 120 * big ? 3 : w >= 120 && h >= 74 ? 2 : w >= 70 && h >= 42 ? 1 : 0, rad = Math.max(3, Math.min(10, Math.min(w, h) / 4));
    const fpx = 20 * fs * big, room = w - 32 * fs * big, nm = prsMeas(p.name, fpx) <= room ? p.name : prsMeas(prsPtShort(p.name), fpx) <= room ? prsPtShort(p.name) : null;   /* a name that does not fit is left to the key */
    const kids = tier ? [tier >= 2 && nm ? prsE('span', 'prs-pt-tn2', nm, { title: p.name }) : null, prsE('b', null, F.fmt(p.v)), tier >= 2 && h >= 96 ? prsE('em', null, sh + '%') : null] : [];
    box.append(prsE('div', 'prs-pt-tl prs-pt-t' + tier, kids, { style: `left:${(rc.x + g / 2).toFixed(1)}px;top:${(rc.y + g / 2).toFixed(1)}px;width:${Math.max(0, w).toFixed(1)}px;height:${Math.max(0, h).toFixed(1)}px;background:${p.c};color:${ink};--k:${i};--fs:${(fs * big).toFixed(3)};--rad:${rad.toFixed(1)}px`,
      title: p.name + ': ' + F.fmt(p.v) + ' · ' + sh + '%', 'data-k': p.id || null }));
  });
  return box;
}

/* ── Where the book sits: bookings as a treemap, renewals due and open pipeline beside it ──────────────────────────────────────── */
function prsPtBook(M, X) {
  const P = M.port; if (!P) return prsPtNone('Where the book sits', 'A portfolio slide.');
  const ms = [prsPtHas(X, 'bk') && M.bk ? ['bk', 'Bookings, 12 months', M.bk.v, prsPl(M.bk.n, 'booking')] : null,
    (prsPtHas(X, 'ren') || prsPtHas(X, 'bk')) && M.rn ? ['rn', 'Renewals due, next 12 months', M.rn.vNext, prsPl(M.rn.nNext, 'renewal')] : null,
    prsPtHas(X, 'bk') && M.pipe ? ['pipe', 'Open pipeline', M.pipe.v, prsPl(M.pipe.n, 'open deal')] : null,
    prsPtHas(X, 'ib') && M.fleet ? ['fleet', 'Arrays installed', M.fleet.n, prsN(M.fleet.by.lapsed || 0) + ' with support lapsed'] : null].filter(m => m && m[2] > 0).slice(0, 3);
  if (!ms.length) return prsPtNone('Where the book sits', 'Nothing this profile opens can be split by account.');
  /* the claim: who holds the first figure, and how much of the second they hold */
  const share = (k, ids) => { const tot = prsPtTot(M, k); return tot ? Math.round(P.ms.filter(x => ids.indexOf(x.id) >= 0).reduce((t, x) => t + (Number(PRS_PTF[k].f(x.M)) || 0), 0) / tot * 100) : 0; };
  const k0 = ms[0][0], top = P.ms.slice().sort((a, b) => PRS_PTF[k0].f(b.M) - PRS_PTF[k0].f(a.M)), s1 = share(k0, [top[0].id]);
  const who = s1 >= 45 || P.n <= 2 ? [top[0]] : top.slice(0, 2), ids = who.map(x => x.id), names = who.map(x => x.name).join(' and ');
  const second = ms[1] ? ' and ' + share(ms[1][0], ids) + '% of the ' + PRS_PTF[ms[1][0]].w : '';
  const claim = names + (who.length === 1 ? ' alone holds ' : ' hold ') + share(k0, ids) + '% of the ' + PRS_PTF[k0].w + second + '.';
  const head = ([k, l, tot, d], sz) => { const b = prsE('b', null, PRS_PTF[k].fmt(tot)); prsC(b, tot, k === 'fleet' ? 'int' : 'money'); return prsE('div', 'prs-pt-bh' + (sz ? ' prs-pt-bh-' + sz : ''), [prsE('span', null, l), b, prsE('small', null, d + ' · ' + (prsPtConc(M, k) || ''))]); };
  const side = ms.slice(1), MW = side.length ? 1040 : 1696, MH = 452;
  const main = prsE('div', 'prs-pt-bm prs-r', [head(ms[0], 'l'), prsPtTree(M, X, k0, MW, MH, { big: 1.25, gap: 6, label: ms[0][1] })], { style: '--i:2;width:' + MW + 'px' });
  const sh = side.length === 1 ? MH : 168;
  const rest = side.length ? prsE('div', 'prs-pt-bsd', side.map((m, i) => prsE('div', 'prs-pt-bs2 prs-r', [head(m), prsPtTree(M, X, m[0], 604, sh, { big: .8, gap: 5, label: m[1] })], { style: '--i:' + (i + 3) }))) : null;
  const col = prsPtCol(M, X), named = prsPtRank(M, X).slice(0, PRS_PTC.length), others = Math.max(0, P.n - named.length);
  const legend = prsE('div', 'prs-pt-lg prs-r', named.map(x => prsE('span', null, [prsE('i', null, null, { style: 'background:' + col.get(x.id) }), x.name]))
    .concat(others ? [prsE('span', null, [prsE('i', null, null, { style: 'background:' + PRS_PTO }), prsPl(others, 'other account')])] : []), { style: '--i:6' });
  const node = prsE('div', 'prs-pt prs-pt-book', [prsE('div', 'prs-claim', [prsE('h1', 'prs-r', prsEm(claim), { style: '--i:0' }),
    prsE('p', 'prs-r', 'Each figure as a field split by account: a tile an account, its area its share, an account the same colour on every slide.', { style: '--i:1' })]), main, rest, legend]);
  return { raw: node, frame: true, title: 'Where the book sits', src: 'Each account’s own review model: bookings, renewals and pipeline registers' + (ms.some(m => m[0] === 'fleet') ? ', systems' : ''),
    notes: { read: 'Who carries the portfolio: bookings as a treemap, an account a tile sized by its share, and renewals due and open pipeline the same way beside it, with how much the largest three hold.', leaves: 'No account is ranked by importance; the order is the figure’s own. A figure outside this profile is not drawn and does not order the accounts.', from: 'The account models behind each tab, one account at a time' } };
}

/* ── What needs a look ─────────────────────────────────────────────────────────────────────────────────────────────────────── */
function prsPtLook(M, X) {
  const P = M.port; if (!P) return prsPtNone('What needs a look', 'A portfolio slide.');
  const cols = prsPtCols(X), open = cols.filter(c => c.ok);
  if (!open.length) return prsPtNone('What needs a look', 'None of the six facts is open to this profile.');
  const F = prsPtFacts(M), rank = prsPtRank(M, X), hits = x => open.filter(c => F.get(x.id)[c.k]).length;
  const flagged = rank.filter(x => hits(x) > 0).sort((a, b) => hits(b) - hits(a)), quiet = rank.filter(x => hits(x) === 0), max = flagged.length ? hits(flagged[0]) : 0;
  const lead = flagged.filter(x => hits(x) === max);
  const claim = flagged.length ? prsN(flagged.length) + ' of ' + prsPl(P.n, 'account') + ' carry at least one of these facts; ' + (lead.length === 1 ? lead[0].name + ' carries ' + prsN(max) : prsN(lead.length) + ' accounts carry ' + prsN(max) + ' each') + '.'
    : 'None of the ' + prsPl(P.n, 'account') + ' carries any of these facts today.';
  const head = prsE('div', 'prs-pt-tr prs-pt-th', [prsE('span', null, 'Account'), prsE('span', null, 'Health')].concat(cols.map(c => prsE('span', c.ok ? null : 'prs-pt-lk', c.ok ? c.l : c.l + ' · locked'))));
  const shown = flagged.slice(0, 11);
  const body = shown.map((x, i) => { const h = x.M.health ? x.M.health.score : null, fs = F.get(x.id);
    return prsE('div', 'prs-pt-tr prs-r', [prsE('span', 'prs-pt-tn', prsE('b', null, x.name, { title: x.name + ' · ' + prsPl(hits(x), 'fact') })),
      prsE('span', 'prs-pt-th2', h == null ? '—' : [prsE('i', null, null, { style: 'background:' + prsHealthC(h) }), prsE('b', null, String(h))])]
      .concat(cols.map(c => { if (!c.ok) return prsE('span', 'prs-pt-c prs-pt-c0', '—'); const r = fs[c.k];
        return r ? prsE('span', 'prs-pt-c', [prsE('i', null, null, { style: 'background:' + prsPtSevC(c.R.sev) }), prsE('b', null, c.cell(r))]) : prsE('span', 'prs-pt-c prs-pt-c0', '·'); })), { style: '--i:' + (i + 3) }); });
  const more = flagged.length > shown.length ? prsE('p', 'prs-pt-more prs-r', 'and ' + prsPl(flagged.length - shown.length, 'more account') + ' with fewer facts', { style: '--i:' + (shown.length + 3) }) : null;
  const none = quiet.length ? prsE('p', 'prs-pt-none prs-r', [prsE('b', null, prsPl(quiet.length, 'account') + ' ' + (quiet.length === 1 ? 'carries' : 'carry') + ' none of these: '), prsList(quiet.slice(0, 8).map(x => x.name).concat(quiet.length > 8 ? [prsN(quiet.length - 8) + ' more'] : [])) + '.'], { style: '--i:' + (shown.length + 4) }) : null;
  const node = prsE('div', 'prs-pt prs-pt-look', [prsE('div', 'prs-claim', [prsE('h1', 'prs-r', prsEm(claim), { style: '--i:0' }),
    prsE('p', 'prs-r', 'Each fact read from the register its tab reads, as of ' + prsDay(M.T, true) + '. A fact, not a judgement: what to do about it stays with the people in the room.', { style: '--i:1' })]),
    prsE('div', 'prs-pt-t', [head].concat(body, more ? [more] : [], none ? [none] : []))]);
  return { raw: node, frame: true, title: 'What needs a look', src: 'Renewals, pipeline, bookings, systems and cases registers, each account as its own tab reads it',
    notes: { read: 'Every account against six facts: a renewal due within 90 days, a deal slipping (the Pipeline tab’s own flags), bookings down by a fifth or more, support ending within 6 months, an array 90% full, a Sev 1 case open. Accounts with the most facts first.', leaves: 'No score and no advice; a fact outside this profile is locked and shows nothing.', from: 'The same rules the saved presentations’ alerts will read (r5_pm_sv.js), read for every account' } };
}

/* ── One slide per metric (the full depth): the metric, account by account ───────────────────────────────────────────────────── */
const prsPtPct = v => Math.round(v) + '%';
const prsPtRel = m => m.rel && (m.rel.sub || m.rel.own);
const PRS_PTM = {
  ltv: { l: 'Lifetime value', u: 'of modelled lifetime value', f: m => (m.ltv ? m.ltv.total : 0), fmt: prsMB, ff: 'money', sub: m => (m.ltv ? prsMB(m.ltv.realised) + ' realised so far' : ''), w: 'of the lifetime value', tot: M => [M.ltv.total, 'modelled lifetime value, net of cost'] },
  bk: { l: 'Bookings, last 12 months', u: 'booked in 12 months', f: m => (m.bk ? m.bk.v : 0), fmt: prsMB, ff: 'money', sub: m => { const b = m.bk; if (!b) return ''; const c = b.pv > 0 ? (b.v - b.pv) / b.pv * 100 : null; return c != null ? (c >= 0 ? '▲ ' : '▼ ') + Math.abs(Math.round(c)) + '% on the 12 months before' : prsPl(b.n, 'booking'); }, w: 'of the bookings', tot: M => [M.bk.v, prsPl(M.bk.n, 'booking') + ' in 12 months'] },
  rn: { l: 'Renewals due, next 12 months', u: 'of renewals due in the next 12 months', f: m => (m.rn ? m.rn.vNext : 0), fmt: prsMB, ff: 'money', sub: m => (m.rn ? prsPl(m.rn.nNext, 'renewal') + (m.rn.n90 ? ' · ' + prsN(m.rn.n90) + ' within 90 days' : '') : ''), w: 'of the renewals due', tot: M => [M.rn.vNext, prsPl(M.rn.nNext, 'renewal') + ' due in the next 12 months'] },
  pipe: { l: 'Open pipeline', u: 'of open pipeline', f: m => (m.pipe ? m.pipe.v : 0), fmt: prsMB, ff: 'money', sub: m => (m.pipe ? prsPl(m.pipe.n, 'open deal') : ''), w: 'of the open pipeline', tot: M => [M.pipe.v, prsPl(M.pipe.n, 'open deal')] },
  pr: { l: 'Off list, every booking', ratio: true, max: 70, f: m => (m.pr && m.pr.list > 0 ? (m.pr.list - m.pr.net) / m.pr.list * 100 : null), fmt: prsPtPct, ff: 'pct', sub: m => (m.pr && m.pr.list > 0 ? prsMB(m.pr.net) + ' net of ' + prsMB(m.pr.list) + ' at list' : ''), w: 'off list', tot: M => [M.pr.share, prsMB(M.pr.list - M.pr.net) + ' off ' + prsMB(M.pr.list) + ' at list'] },
  wl: { l: 'Decided bids won', ratio: true, max: 100, f: m => (m.wl && m.wl.n ? m.wl.w / m.wl.n * 100 : null), fmt: prsPtPct, ff: 'pct', sub: m => (m.wl ? prsN(m.wl.w) + ' won · ' + prsN(m.wl.l) + ' lost' : ''), w: 'of decided bids won', tot: M => [M.wl.r * 100, prsN(M.wl.w) + ' won, ' + prsN(M.wl.l) + ' lost'] },
  fleet: { l: 'Arrays installed', u: 'arrays installed', f: m => (m.fleet ? m.fleet.n : 0), fmt: prsN, ff: 'int', sub: m => (m.fleet ? (m.fleet.med != null ? 'Median age ' + (Math.round(m.fleet.med * 10) / 10) + ' years' : prsN(m.fleet.by.lapsed || 0) + ' with support lapsed') : ''), w: 'of the arrays', tot: M => [M.fleet.n, prsN(M.fleet.by.lapsed || 0) + ' with support lapsed'] },
  lc: { l: 'Support ends within 12 months', u: 'arrays whose support ends within 12 months', f: m => (m.lc ? m.lc.y1 : 0), fmt: prsN, ff: 'int', sub: m => (m.lc ? prsN(m.lc.m6) + ' within 6 months' : ''), w: 'of the arrays whose support ends within 12 months', tot: M => [M.lc.y1, prsN(M.lc.m6) + ' within 6 months'] },
  cp: { l: 'Usable capacity used', ratio: true, max: 100, f: m => (m.cp && m.cp.usable ? m.cp.used / m.cp.usable * 100 : null), fmt: prsPtPct, ff: 'pct', sub: m => (m.cp ? prsPl(m.cp.n90, 'array') + ' 90% full or more' : ''), w: 'of usable capacity used', tot: M => [M.cp.fill, prsPl(M.cp.n90, 'array') + ' 90% full or more'] },
  rel: { l: 'Kept every promise', ratio: true, max: 100, f: m => { const s = prsPtRel(m); return s && s.U ? s.kept / s.U * 100 : null; }, fmt: prsPtPct, ff: 'pct', sub: m => { const s = prsPtRel(m); return s ? prsN(s.miss || 0) + ' missed · ' + prsPl(s.U, m.rel.sub ? 'license' : 'array') : ''; }, w: 'kept every promise', tot: M => { const s = prsPtRel(M); return [s && s.U ? s.kept / s.U * 100 : null, s ? prsPl(s.U, M.rel.sub ? 'license' : 'array') + ' read' : '']; } },
  svc: { l: 'Open escalations', u: 'open escalations', f: m => (m.svc ? m.svc.esc.length : 0), fmt: prsN, ff: 'int', sub: m => (m.svc ? prsPl(m.svc.sev1 || 0, 'Sev 1 case') + ' open' : ''), w: 'of the open escalations', tot: M => [M.svc.esc.length, prsPl(M.svc.sev1 || 0, 'Sev 1 case') + ' open'] }
};
function prsPtMetric(id, M, X) {
  const S = PRS_PTM[id], P = M.port, nm = PRS_TABN[id] || id; if (!S || !P) return prsPtNone(nm, 'A portfolio slide.');
  const col = prsPtCol(M, X);
  let rows = P.ms.map(x => { let v = null; try { v = S.f(x.M); } catch (e) { v = null; } return { x, v: v == null || !isFinite(v) ? null : v }; });
  const withV = rows.filter(r => r.v != null && (S.ratio || r.v > 0)).sort((a, b) => b.v - a.v), none = rows.filter(r => !(r.v != null && (S.ratio || r.v > 0)));
  let tot = null, totSub = ''; try { [tot, totSub] = S.tot(M); } catch (e) { tot = null; }
  if (!withV.length || tot == null || !isFinite(tot)) return prsPtNone(nm, 'Nothing of this kind on file for these accounts.');
  const sum = withV.reduce((t, r) => t + r.v, 0), lead = withV[0], sh = !S.ratio && sum ? Math.round(lead.v / sum * 100) : null;
  const claim = S.ratio ? nm + ': ' + S.fmt(tot) + ' ' + S.w + ' across ' + prsPl(withV.length, 'account') + (withV.length > 1 ? '; ' + lead.x.name + ' ' + S.fmt(lead.v) + ', ' + withV[withV.length - 1].x.name + ' ' + S.fmt(withV[withV.length - 1].v) : '') + '.'
    : nm + ': ' + S.fmt(tot) + ' ' + S.u + ' across ' + prsPl(withV.length, 'account') + (withV.length > 1 ? '; ' + lead.x.name + ' holds ' + sh + '%' : '') + '.';
  /* the bars: the largest nine, then the rest together (a sum) or named after it (a rate). Two accounts (or one): each row also
     shows what its figure is made of (its own tab's parts), so two accounts read as two pictures, not two lines of a table */
  const spec = id === 'svc' ? 'esc' : id, vizOf = m => { let sp = null; try { sp = prsAreaSpec0(spec, m, X); } catch (e) { sp = null; } return sp && sp.viz ? sp.viz : null; };
  const rich = withV.length <= 2, cap = withV.length > 10 ? 9 : 10, shown = withV.slice(0, cap), rest = withV.slice(cap), max = S.ratio ? Math.max(S.max, ...withV.map(r => r.v)) : Math.max(...withV.map(r => r.v));
  const BW = rich ? 840 : 560, rh = rich ? null : Math.max(50, Math.min(96, 580 / (shown.length + (rest.length ? 1 : 0))));
  const bar = (name, v, c, sub, i, extra, m) => {
    const w = Math.max(3, v / max * BW), fig = prsE('b', null, S.fmt(v));
    const mb = prsE('span', 'prs-pt-mb', [prsE('i', null, null, { style: `width:${w.toFixed(1)}px;background:${c};--s:${i}` }), fig, extra || null]);
    if (rich) { const vz = m ? vizOf(m) : null;
      return prsE('div', 'prs-pt-mr prs-pt-mrr prs-r', [prsE('span', 'prs-pt-mn', [prsE('i', null, null, { style: 'background:' + c }), prsE('span', null, [prsE('b', null, name), sub ? prsE('small', null, sub) : null])]), mb, vz ? prsE('div', 'prs-pt-mx', vz) : null], { style: '--i:' + (i + 3) }); }
    return prsE('div', 'prs-pt-mr prs-r', [prsE('span', 'prs-pt-mn', [prsE('i', null, null, { style: 'background:' + c }), prsE('span', null, [prsE('b', null, name), sub ? prsE('small', null, sub) : null])]), mb], { style: '--i:' + (i + 3) + ';height:' + rh + 'px' });
  };
  const list = shown.map((r, i) => bar(r.x.name, r.v, col.get(r.x.id) || PRS_PTO, S.sub(r.x.M), i, !S.ratio && sum ? prsE('em', null, Math.round(r.v / sum * 100) + '%') : null, r.x.M));
  if (rest.length && !S.ratio) { const v = rest.reduce((t, r) => t + r.v, 0); list.push(bar(prsPl(rest.length, 'other account'), v, PRS_PTO, prsList(rest.slice(0, 2).map(r => prsPtShort(r.x.name)).concat(rest.length > 2 ? [prsN(rest.length - 2) + ' more'] : [])), shown.length, sum ? prsE('em', null, Math.round(v / sum * 100) + '%') : null, null)); }
  const refX = S.ratio ? Math.min(BW, tot / max * BW) : null;
  const chart = prsE('div', 'prs-pt-mc' + (rich ? ' prs-pt-mcr' : ''), list.concat(rest.length && S.ratio ? [prsE('p', 'prs-pt-more prs-r', 'and ' + prsPl(rest.length, 'more account') + ', from ' + S.fmt(rest[0].v) + ' to ' + S.fmt(rest[rest.length - 1].v), { style: '--i:' + (cap + 3) })] : []), { style: refX != null ? '--ref:' + refX.toFixed(1) + 'px' : null });
  if (refX != null) chart.append(prsE('span', 'prs-pt-mref', prsE('em', null, 'All ' + S.fmt(tot))));
  /* beside it: the total, what the portfolio's figure is made of, and how concentrated (a sum) or how spread (a rate) */
  const b = prsE('b', null, S.fmt(tot)); prsC(b, tot, S.ff);
  const t3 = withV.slice(0, 3).reduce((t, r) => t + r.v, 0), pv = id !== 'pr' ? vizOf(M) : null;
  const facts = [prsE('div', 'prs-pt-mf prs-r', [prsE('span', null, S.ratio ? 'Across the portfolio' : 'In all'), b, prsE('small', null, totSub)], { style: '--i:3' }),
    pv ? prsE('div', 'prs-pt-mf prs-pt-mfv prs-r', [prsE('span', null, 'What it is made of'), prsE('div', 'prs-pt-mz', pv)], { style: '--i:4' }) : null,
    S.ratio ? (withV.length > 1 ? prsE('div', 'prs-pt-mf prs-r', [prsE('span', null, 'The spread'), prsE('b', null, prsPl(Math.round(lead.v - withV[withV.length - 1].v), 'point')), prsE('small', null, 'from ' + S.fmt(withV[withV.length - 1].v) + ' to ' + S.fmt(lead.v))], { style: '--i:5' }) : null)
      : prsE('div', 'prs-pt-mf prs-r', [prsE('span', null, withV.length > 3 ? 'The largest three' : withV.length > 1 ? 'The largest' : 'One account'), prsE('b', null, sum ? Math.round((withV.length > 3 ? t3 : lead.v) / sum * 100) + '%' : '—'), prsE('small', null, withV.length > 3 ? prsList(withV.slice(0, 3).map(r => prsPtShort(r.x.name))) : lead.x.name)], { style: '--i:5' }),
    none.length ? prsE('div', 'prs-pt-mf prs-r', [prsE('span', null, 'None on file'), prsE('b', null, prsN(none.length)), prsE('small', null, prsList(none.slice(0, 4).map(r => prsPtShort(r.x.name)).concat(none.length > 4 ? [prsN(none.length - 4) + ' more'] : [])))], { style: '--i:6' }) : null].filter(Boolean);
  const node = prsE('div', 'prs-pt prs-pt-met', [prsE('div', 'prs-claim', [prsE('h1', 'prs-r', prsEm(claim), { style: '--i:0' }), prsE('p', 'prs-r', S.l + ', account by account, each read as its own ' + nm + ' tab reads it; an account the same colour on every slide.', { style: '--i:1' })]),
    chart, prsE('aside', 'prs-pt-mside', facts)]);
  return { raw: node, frame: true, title: nm, src: 'Each account’s own ' + nm + ' tab, as its review reads it',
    notes: { read: nm + ' across the portfolio: every account’s own figure as a bar, largest first, with ' + (S.ratio ? 'the portfolio’s rate marked, and how far apart the accounts are.' : 'its share, how much the largest hold, and who has none on file.'), leaves: 'No account is ranked by importance; the order is the figure’s own. Nothing is estimated: an account with nothing on file is named, not filled in.', from: 'The account models behind the ' + nm + ' tab, one account at a time' } };
}

/* ── An area's rows, for a portfolio: who carries each figure (prsAreaSpec in r5_pm_ch.js calls this) ─────────────────────────── */
function prsPtArea(id, sp, M, X) {
  if (!M.port || !PRS_PTF[id] || !sp) return sp;
  const parts = prsPtParts(M, X, id); if (!parts.length) return sp;
  sp.viz = prsStrip(parts, { px: 620 });
  const conc = prsPtConc(M, id), keep = (sp.facts || []).filter(t => t && !/^Largest: /.test(t));
  sp.facts = [keep[0] || null, conc].filter(Boolean);
  return sp;
}

['p-book', 'p-look'].forEach((id, i) => PRS_EX.push({ id, name: ['Where the book sits', 'What needs a look'][i], kind: 'portfolio', ch: PRS_CHOF[id], need: [], cust: false, drill: null,
  build(M, X) { return [prsPtBook, prsPtLook][i](M, X); } }));
/* a metric's own slide, on a portfolio: the metric account by account (R5-92, the full depth) */
Object.keys(PRS_PTM).forEach(id => { const ex = PRS_EX.find(e => e.id === id); if (!ex) return; const base = ex.build;
  ex.build = function (M, X) { return M && M.port ? prsPtMetric(id, M, X) : base.call(this, M, X); }; });
