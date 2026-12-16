/* ══ Round 5 (R5-87, draft) · Present: Sentinel's chapters ═════════════════════════════════════════════════════════════════
   Phase 1 of Sentinel in its own order: the Overview (the company and the account), then Finance (CLV, Bookings, Renewals),
   Deals (Pipeline, Pricing, Win/loss), Install base (Fleet, Lifecycle, Capacity, Reliability) and Service. Each area is one
   combined slide, a panel a tab with that tab's own headline and arithmetic, and at full depth a slide a tab. The five tabs that
   had no exhibit (Renewals, Pricing, Win/loss, Lifecycle, Capacity) get one here. Every figure is read from the model its tab
   reads (D-R87); a panel outside the persona draws no data. ══ */

const PRS_CH = [
  { k: 'ov', n: 'Overview', d: 'The company and the account', ids: ['ov', 'since', 'health'] },
  { k: 'fin', n: 'Finance', d: 'CLV · Bookings · Renewals', open: 'ch-fin', ids: ['ltv', 'bk', 'rn'] },
  { k: 'deals', n: 'Deals', d: 'Pipeline · Pricing · Win/loss', open: 'ch-deals', ids: ['pipe', 'pr', 'wl'] },
  { k: 'ib', n: 'Install base', d: 'Fleet · Lifecycle · Capacity · Reliability', open: 'ch-ib', ids: ['fleet', 'lc', 'cp', 'rel'] },
  { k: 'svc', n: 'Service', d: 'Escalations · Cases · Experience', open: 'ch-svc', ids: ['svc'] }
];
const PRS_CHOF = { cover: 'ov', close: 'end', 'p-book': 'ov', 'p-look': 'ov' };   /* R5-91: the portfolio's own slides */
PRS_CH.forEach((c, i) => { c.i = i + 1; c.ids.forEach(id => { PRS_CHOF[id] = c.k; }); if (c.open) PRS_CHOF[c.open] = c.k; });
const prsChOf = id => PRS_CH.find(c => c.k === PRS_CHOF[id]) || null;
/* the tab names as Sentinel shows them */
const PRS_TABN = { ltv: 'CLV', bk: 'Bookings', rn: 'Renewals', pipe: 'Pipeline', pr: 'Pricing', wl: 'Win/loss', fleet: 'Fleet', lc: 'Lifecycle', cp: 'Capacity', rel: 'Reliability', svc: 'Service',
  since: 'What moved', health: 'Account health', ov: 'Company', cover: 'Cover', close: 'Where this review is thin', 'p-book': 'Where the book sits', 'p-look': 'What needs a look' };
const PRS_YR = 365 * 864e5;
const prsMB = v => { if (v == null || !isFinite(v)) return '—'; const a = Math.abs(v); return a >= 1e9 ? '$' + (v / 1e9).toFixed(1) + 'B' : prsM(v); };
const prsTB = tb => (tb >= 1e6 ? (tb / 1e6).toFixed(2) + ' EB' : tb >= 1e3 ? (tb / 1e3).toFixed(1) + ' PB' : Math.round(tb) + ' TB');
const prsPct1 = v => (v == null || !isFinite(v) ? '—' : (Math.round(v * 10) / 10).toFixed(Math.abs(v) >= 10 ? 0 : 1) + '%');
const prsMonY = t => { const d = new Date(t); return isNaN(d) ? '' : PRS_MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); };
const prsQn = k => { const fy = Math.floor((k - 1) / 4), q = k - fy * 4; return 'Q' + q + ' FY' + String(fy).slice(-2); };

/* ── The model's further parts: read once per account, from the models the tabs read ─────────────────────────────────── */
function prsModelX(M, A, sc, part) {
  const t0 = M.t0, DAY = 864e5, ISO = ms => new Date(ms).toISOString().slice(0, 10);

  /* the company (D&B firmographics, the Company tab's profile) and the account with us */
  part('co', () => {
    const acc = IX.accounts.get(A) || {}, par = acc.parent_id ? IX.accounts.get(acc.parent_id) || null : null;
    const co = (D.company || []).find(c => c.account_id === A) || (par && (D.company || []).find(c => c.account_id === par.id)) || null;
    let subs = []; try { subs = isParent(A) ? subsOf(A) : []; } catch (e) { subs = []; }
    const pool = subs.length ? subs : [acc], uniq = xs => [...new Set(xs)];
    const th = uniq(pool.map(s => s.theatre).filter(x => x && x !== 'Multiple')), rg = uniq(pool.map(s => s.region).filter(x => x && !/sub accounts|—/.test(x)));
    const tm = forAccount('team', A) || [], who = r => { const p = tm.find(t => t.role === r); return p ? p.name : null; };
    const fp = acc.first_purchase || (par && par.first_purchase) || null, n = x => (x == null || x === '' ? null : Number(x));
    return { legal: co ? co.legal_name : acc.name, what: co ? co.what_they_do : null, rev: co ? n(co.revenue_musd) * 1e6 : null, growth: co ? n(co.revenue_growth_pct) : null,
      emp: co ? n(co.employees) : null, hq: co ? co.hq : null, countries: co ? n(co.countries) : null, it: co ? n(co.it_spend_musd) * 1e6 : null, stor: co ? n(co.storage_spend_musd) * 1e6 : null,
      ours: co ? n(co.our_annual_musd) * 1e6 : null, itPct: co && co.revenue_musd ? co.it_spend_musd / co.revenue_musd * 100 : null, sectorIt: co ? n(co.sector_it_median_pct) : null,
      posture: co && co.dc_posture ? co.dc_posture.name : null, cloud: co && co.cloud_stance ? co.cloud_stance.name : null, cloudPct: co ? n(co.cloud_share_pct) : null, clouds: co ? (co.hyperscalers || []) : [],
      sites: co ? n(co.dc_sites) : null, owned: co ? n(co.dc_owned_pct) : null, own: co ? co.ownership : null, fyEnd: co ? co.fy_end : null, mode: co ? co.growth_mode : null,
      pri: co ? (co.priorities || []).slice(0, 3) : [], risks: co ? (co.risks || []).map(r => r.name).slice(0, 4) : [], src: co ? co.source_name : null, conf: co ? co.confidence : null,
      seg: acc.segment || (par && par.segment) || null, tier: acc.tier || (par && par.tier) || null, vertical: acc.vertical || (par && par.vertical) || null, industry: acc.industry || (par && par.industry) || null,
      g2000: !!(acc.g2000 || (par && par.g2000)), since: fp, yrs: fp ? Math.max(0, Math.floor((t0 - Date.parse(fp)) / (365.25 * DAY))) : null, subs: subs.length, theatres: th, regions: rg,
      ae: who('Account executive'), se: who('Systems engineer'), csm: who('Customer success manager'), team: new Set(tm.map(t => t.name)).size };
  });

  /* Renewals: the tab's own records (r3RnModel, on the systems the tab keeps) */
  part('rn', () => {
    if (typeof r3RnModel !== 'function') return null;
    const bks = forAccount('bookings', A), R = (typeof r3RnScoped === 'function' ? r3RnScoped(() => r3RnModel(A, bks)) : r3RnModel(A, bks)), T0 = R.T0, y1 = T0 + PRS_YR, b1 = T0 - PRS_YR;
    const nx = R.recs.filter(r => !r.past && r.t <= y1), pa = R.recs.filter(r => r.past && r.t > b1);
    if (!nx.length && !pa.length) return null;
    const grp = (rows, f) => { const m = new Map(); rows.forEach(r => { const k = f(r), g = m.get(k) || { k, n: 0, v: 0 }; g.n++; g.v += r.v; m.set(k, g); }); return m; };
    const NX = grp(nx, r => r.st), PA = grp(pa, r => r.out), g = (m, k) => m.get(k) || { k, n: 0, v: 0 };
    const ren = g(PA, 'Renewed'), lost = g(PA, 'Lost'), over = g(PA, 'Overdue'), eol = g(PA, 'End of life'), dec = ren.n + lost.n + over.n;
    const live = nx.filter(r => r.st !== 'Not available to renew'), big = live.slice().sort((a, b) => b.v - a.v)[0] || null, in90 = nx.filter(r => r.t <= T0 + 90 * DAY);
    const qs = []; for (let k = R.cur; k < R.cur + 4; k++) { const xs = nx.filter(r => r.q === k); qs.push({ k, l: prsQn(k), n: xs.length, v: xs.reduce((t, r) => t + r.v, 0) }); }
    return { nNext: nx.length, vNext: nx.reduce((t, r) => t + r.v, 0), next: ['Not started', 'Quote in progress', 'Quote delivered', 'Not available to renew'].map(k => g(NX, k)),
      n90: in90.length, v90: in90.reduce((t, r) => t + r.v, 0), ren, lost, over, eol, dec, rate: dec ? ren.n / dec : null,
      ontime: pa.filter(r => r.out === 'Renewed' && (r.tm === 'Early' || r.tm === 'On time')).length, qs,
      big: big ? { sys: big.sys, t: big.t, v: big.v, st: big.st, site: big.site } : null };
  });

  /* Pricing: the tab's own KPI row (pr2Model, then pr4KpiModel) */
  part('pr', () => {
    if (typeof pr2Model !== 'function' || typeof pr4KpiModel !== 'function') return null;
    const PM = pr2Model(forAccount('opportunities', A), forAccount('win_loss', A)); if (!PM) return null;
    const K = pr4KpiModel(PM, (typeof PR4 !== 'undefined' && PR4.kw) || 'y4'); if (!K || !K.cells || !K.cells.length) return null;
    const c = k => { const x = K.cells.find(y => y.key === k); return x ? { l: x.label, fig: x.fig, line: x.line ? x.line.t : '', share: x.share } : null; };
    return { cells: K.cells.map(x => ({ k: x.key, l: x.label, fig: x.fig, line: x.line ? x.line.t : '', share: x.share })), tib: c('tib'), disc: c('disc'), lg: c('lg'), sm: c('sm'),
      list: Number(PM.listTotal) || 0, net: Number(PM.netTotal) || 0, appr: (PM.approvals || []).length };
  });

  /* Win/loss: the tab's own model (wl4Model) over all history, with its own headline */
  part('wl', () => {
    if (typeof wl4Model !== 'function') return null;
    const W = wl4Model(A, 'all'); if (!W || !W.rate || !W.rate.n) return null;
    const k = W.k || {};
    return { n: W.rate.n, w: W.rate.w, l: W.rate.l, r: W.rate.r, v: W.rate.v, wv: W.rate.wv, lv: W.rate.lv, t1: W.head ? W.head.t1 : '', t2: W.head ? W.head.t2 : '',
      top: k.lost ? k.lost.top : null, topN: k.lost ? k.lost.topN : 0, lead: !!(k.lost && k.lost.lead), dWon: k.days ? k.days.won : null, dLost: k.days ? k.days.lost : null,
      bids: (W.dec || []).map(x => ({ st: x.st, v: Number(x.v) || 0, t: x.clT, n: x.n || '', rv: x.rv || null, why: x.why || null, prod: x.prod || '' })) };
  });

  /* Lifecycle: the tab's own runway (r3lcModel): when each array's support ends, and whether its hardware ends first */
  part('lc', () => {
    if (typeof r3lcModel !== 'function') return null;
    const L = r3lcModel(sc), R = L.recs; if (!R.length) return null;
    const cnt = f => R.filter(f).length, arr = f => R.filter(f).reduce((t, r) => t + r.arr, 0);
    return { n: R.length, lapsed: cnt(r => r.st === 'lapsed'), hw: cnt(r => r.st === 'hw'), m6: cnt(r => r.m6), y1: cnt(r => r.due12), a12: arr(r => r.due12), a6: arr(r => r.m6),
      hwDue: cnt(r => r.due12 && r.st === 'hw'), aLap: arr(r => r.st === 'lapsed'), later: cnt(r => r.stand === 'in'),
      seq: R.map(r => r.stand) };
  });

  /* Capacity: the tab's own instrument (r3cpModel): the arrays that report, how full their usable capacity is */
  part('cp', () => {
    if (typeof r3cpModel !== 'function') return null;
    const C = r3cpModel(sc); if (!C.recs.length && !C.dark.length) return null;
    const U = C.useT, used = C.recs.reduce((t, c) => t + c.usable * Math.min(100, c.u) / 100, 0), b = (lo, hi) => C.recs.filter(c => c.u >= lo && c.u < hi).length;
    return { n: C.recs.length + C.dark.length, rep: C.recs.length, dark: C.dark.length, sites: C.nSites, raw: C.rawT, usable: U, used, fill: U ? used / U * 100 : null,
      n80: C.recs.filter(c => c.u >= 80).length, n90: C.recs.filter(c => c.u >= 90).length, grow: C.recs.filter(c => c.g != null && c.g > 0).length,
      bands: [{ k: 'lo', l: 'Under 60%', n: b(-1, 60) }, { k: 'mid', l: '60 to 79%', n: b(60, 80) }, { k: 'hi', l: '80 to 89%', n: b(80, 90) }, { k: 'top', l: '90% or more', n: b(90, 1e9) }] };
  });

  /* Service: the case book over 90 days, and case satisfaction over 12 months */
  part('cs', () => {
    const cs = forAccount('cases', A) || [], b90 = ISO(t0 - 90 * DAY), y1 = ISO(t0 - PRS_YR);
    const sv = (forAccount('surveys', A) || []).filter(s => String(s.date || '').slice(0, 10) >= y1 && s.score != null && /CSAT/i.test(s.instrument || ''));
    if (!cs.length && !sv.length) return null;
    return { op: cs.filter(c => String(c.created || '').slice(0, 10) >= b90).length, cl: cs.filter(c => c.closed && String(c.closed).slice(0, 10) >= b90).length, open: cs.filter(c => !c.closed).length,
      csat: sv.length ? sv.reduce((t, s) => t + Number(s.score), 0) / sv.length : null, nS: sv.length, hi: sv.filter(s => Number(s.score) >= 4).length };
  });
}

/* ── Drawing: panels, tracks and the chapter slide ───────────────────────────────────────────────────────────────────────── */
/* is a tab open to this persona, and what to say when it is not */
function prsTabAccess(X, id) {
  const ex = prsExOf(id); if (!ex) return { ok: false, why: 'Not available', st: 'none' };
  const has = prsHasFor(X.role, ex), a = prsAccess(ex, has), q = prsReq(X.role, id);
  if (a === 'none') return { ok: false, st: q && q.st === 'pending' ? 'pending' : 'locked', why: prsWhy(ex, has) };
  return { ok: true, form: a, st: 'open' };
}
/* a dot on a track: a figure on its own scale, with marks for what it is read against */
function prsTrack(o) {
  const W = o.w || 360, H = 34, x = v => Math.max(0, Math.min(1, (v - o.min) / (o.max - o.min))) * W;
  const svg = prsSvg('svg', { class: 'prs-trk', viewBox: `0 -6 ${W} ${H + 8}`, width: W, height: H + 8, 'aria-hidden': 'true' });
  svg.append(prsSvg('line', { x1: 0, x2: W, y1: 17, y2: 17, class: 'prs-trk-l' }));
  (o.marks || []).forEach(m => { svg.append(prsSvg('line', { x1: x(m.v), x2: x(m.v), y1: 7, y2: 27, class: 'prs-trk-m' })); if (m.t) svg.append(prsSvg('text', { x: Math.min(W - 2, Math.max(2, x(m.v))), y: H + 1, class: 'prs-trk-t', 'text-anchor': x(m.v) < 30 ? 'start' : x(m.v) > W - 30 ? 'end' : 'middle' }, [m.t])); });
  svg.append(prsSvg('circle', { cx: Math.max(8, Math.min(W - 8, x(o.v))), cy: 17, r: 8, fill: o.c || PRS_C.ink, class: 'prs-trk-d' }));   /* a dot at either end stays inside the track */
  return svg;
}
/* a small field for a panel: a mark a unit, in up to four groups */
function prsMiniField(seq, colors, o) {
  o = o || {}; const n = seq.length; if (!n) return null;
  const W = o.w || 360, Hh = o.h || 78, g = prsPack(n, W, Hh, 3, n <= 24 ? 34 : 22, .24);
  return prsField(seq.map(k => ({ g: k, c: colors[k] || PRS_C.ash })), { cols: g.cols, size: g.size, gap: g.gap, r: Math.max(1, g.size * .22), groups: Object.keys(colors), label: o.label || '' });
}
const prsAnd = xs => prsList(xs.filter(Boolean));
const prsCap1 = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

/* ── Panel figures, one function a tab: shared by the chapter slides of an account and of a portfolio ─────────────────── */
const PRS_RNC = { 'Not started': '#D3CCBF', 'Quote in progress': '#EBB434', 'Quote delivered': '#379A8B', 'Not available to renew': '#B9B2A6' };
const PRS_LCC = { m6: '#EBB434', y1: '#D1B07C', in: '#D3CCBF', past: '#DB444B' };
const PRS_CPC = { lo: '#D3CCBF', mid: '#8CBCD5', hi: '#EBB434', top: '#DB444B' };
function prsPanelFig(id, M, X) {
  const ok = v => !!v, form = (prsTabAccess(X, id) || {}).form;
  if (id === 'ltv') { const l = M.ltv; if (!l) return { ok: false };
    return { ok: true, to: l.total, f: 'money', t: prsMB(l.total), cap: 'modelled lifetime value, net of cost', mini: prsBand([{ v: l.realised, t: prsMB(l.realised), l: 'Realised', c: PRS_C.good }, { v: l.contracted, t: prsMB(l.contracted), l: 'Contracted', c: PRS_C.blue }, { v: l.expected, t: prsMB(l.expected), l: 'Expected', c: PRS_C.lblue, dash: true }].filter(p => p.v > 0), { cls: 'prs-band-s prs-band-pn', px: 380, min: .3 }),
      lines: [M.port ? null : (l.rank === 1 ? 'The highest of ' : 'Ranks ' + prsOrd(l.rank) + ' of ') + prsN(l.of) + ' accounts', l.pb ? 'Pays back in ' + l.pb : null, M.port ? prsN(M.port.nLtv) + ' accounts modelled' : null] }; }
  if (id === 'bk') { const b = M.bk; if (!b) return { ok: false, why: 'No bookings in the last 12 months.' };
    const ch = b.pv > 0 ? (b.v - b.pv) / b.pv * 100 : null;
    return { ok: true, to: b.v, f: 'money', t: prsMB(b.v), cap: 'net bookings, last 12 months', mini: prsBand((b.mix || []).slice(0, 5).map(m => ({ v: m.v, t: prsMB(m.v), l: prsPlN(m.k), c: prsPlC(m.k) })), { cls: 'prs-band-s prs-band-pn', px: 380, min: .3 }),
      lines: [prsPl(b.n, 'booking'), b.pv > 0 ? prsMB(b.pv) + ' the 12 months before' + (ch != null ? ' (' + (ch >= 0 ? '+' : '−') + Math.abs(Math.round(ch)) + '%)' : '') : 'nothing booked the 12 months before', prsPortTop(M, r => r.bk, prsMB)] }; }
  if (id === 'rn') { const r = M.rn; if (!r) return { ok: false, why: 'No renewal in the window.' };
    return { ok: true, to: r.vNext, f: 'money', t: prsMB(r.vNext), cap: 'of renewals due in the next 12 months', mini: prsBand(r.next.filter(x => x.n).map(x => ({ v: x.v || x.n, t: prsN(x.n), l: x.k, c: PRS_RNC[x.k], dash: x.k === 'Not available to renew' })), { cls: 'prs-band-s prs-band-pn', px: 380, min: .3 }),
      lines: [prsPl(r.nNext, 'renewal') + ' · ' + prsN(r.n90) + ' within 90 days', r.dec ? 'Last 12 months: ' + prsN(r.ren.n) + ' of ' + prsN(r.dec) + ' renewed' + (r.over.n ? ', ' + prsN(r.over.n) + ' overdue' : '') : null, prsPortTop(M, x => x.rn, prsMB)] }; }
  if (id === 'pipe') { const p = M.pipe; if (!p) return { ok: false, why: 'No open deals on file.' };
    const part = form === 'part';
    return { ok: true, to: part ? p.ren : p.v, f: 'money', t: prsMB(part ? p.ren : p.v), cap: part ? 'open renewals' : 'open pipeline', mini: part ? null : prsBand([{ v: p.growth || 0, t: prsMB(p.growth || 0), l: 'Growth', c: PRS_C.blue }, { v: p.ren || 0, t: prsMB(p.ren || 0), l: 'Renewals', c: PRS_C.lblue }].filter(x => x.v > 0), { cls: 'prs-band-s prs-band-pn', px: 380, min: .3 }),
      lines: [prsPl(p.n, 'open deal'), p.next && !M.port ? 'Next renewal closes ' + prsDay(p.next.cl) : null, prsPortTop(M, r => r.pipe, prsMB)] }; }
  if (id === 'pr') { const p = M.pr; if (!p || !p.disc) return { ok: false, why: 'Too few bookings with a list price.' };
    const d = M.port ? p.share : p.disc.share;
    return { ok: true, to: d, f: 'pct', t: prsPct1(d), cap: 'discount off list, every booking', mini: prsTrack({ v: d, min: 0, max: 70, w: 380, c: PRS_C.ink, marks: [p.lg && p.lg.share != null ? { v: p.lg.share, t: 'large deals ' + p.lg.fig } : null, { v: 0, t: '0%' }, { v: 70, t: '70%' }].filter(Boolean) }),
      lines: [p.tib && !M.port ? 'Net ' + p.tib.fig + ' a TiB · ' + p.tib.line : null, M.port ? prsMB(p.list - p.net) + ' off ' + prsMB(p.list) + ' at list' : (p.lg ? p.lg.fig + ' off list on large deals' : null), p.appr ? prsPl(p.appr, 'approval') + ' in flight' : null] }; }
  if (id === 'wl') { const w = M.wl; if (!w) return { ok: false, why: 'No decided bids on file.' };
    const seq = (w.bids || []).map(b => (b.st === 'won' ? 'won' : 'lost'));
    return { ok: true, to: w.r * 100, f: 'pct', t: Math.round(w.r * 100) + '%', cap: 'of decided bids won', mini: seq.length ? prsMiniField(seq, { won: PRS_C.good, lost: PRS_C.bad }, { w: 380, h: 70, label: 'Every decided bid' }) : null,
      lines: [prsN(w.w) + ' won, ' + prsN(w.l) + ' lost · ' + prsMB(w.wv) + ' of ' + prsMB(w.v), w.top && w.lead && !M.port ? 'Lost most often on ' + w.top.toLowerCase() : null] }; }
  if (id === 'fleet') { const f = M.fleet; if (!f) return { ok: false, why: 'No arrays on record.' };
    return { ok: true, to: f.n, f: 'int', t: prsN(f.n), cap: 'arrays installed', mini: prsBand([{ v: f.by.ok || 0, t: prsN(f.by.ok || 0), l: 'In support', c: '#D3CCBF' }, { v: f.by.eol || 0, t: prsN(f.by.eol || 0), l: 'End of life by FY28', c: PRS_C.warn }, { v: f.by.lapsed || 0, t: prsN(f.by.lapsed || 0), l: 'Support lapsed', c: PRS_C.bad }].filter(p => p.v > 0), { cls: 'prs-band-s prs-band-pn', px: 380, min: .3 }),
      lines: [prsN(f.by.lapsed || 0) + ' with support lapsed', prsN(f.by.eol || 0) + ' reach end of life by FY28', prsPortTop(M, r => r.arr, prsN)] }; }
  if (id === 'lc') { const l = M.lc; if (!l) return { ok: false, why: 'No support terms on record.' };
    return { ok: true, to: l.y1, f: 'int', t: prsN(l.y1), cap: 'arrays whose support ends within 12 months', mini: prsBand([{ v: l.m6, t: prsN(l.m6), l: 'Within 6 months', c: PRS_LCC.m6 }, { v: l.y1 - l.m6, t: prsN(l.y1 - l.m6), l: '6 to 12 months', c: PRS_LCC.y1 }, { v: l.later, t: prsN(l.later), l: 'Later', c: PRS_LCC.in }, { v: l.lapsed, t: prsN(l.lapsed), l: 'Lapsed', c: PRS_LCC.past }].filter(p => p.v > 0), { cls: 'prs-band-s prs-band-pn', px: 380, min: .3 }),
      lines: [prsMB(l.a12) + ' of support ARR due in 12 months', prsN(l.hwDue) + ' of them on hardware that ends first'] }; }
  if (id === 'cp') { const c = M.cp; if (!c || !c.rep) return { ok: false, why: 'No array reports its capacity.' };
    return { ok: true, to: c.fill, f: 'pct', t: Math.round(c.fill) + '%', cap: 'of usable capacity used', mini: prsBand(c.bands.filter(b => b.n).map(b => ({ v: b.n, t: prsN(b.n), l: b.l, c: PRS_CPC[b.k] })), { cls: 'prs-band-s prs-band-pn', px: 380, min: .3 }),
      lines: [prsN(c.n80) + ' arrays at 80% or more', prsN(c.dark) + ' do not report'] }; }
  if (id === 'rel') { const r = M.rel; const s = r && (r.sub || r.own); if (!s) return { ok: false, why: 'No reliability record.' };
    const k = s.U ? s.kept / s.U * 100 : null;
    return { ok: true, to: k, f: 'pct', t: Math.round(k) + '%', cap: r.sub ? 'of licenses kept every promise' : 'of arrays with no disruption all year', mini: prsBand([{ v: s.kept - (s.close || 0), t: prsN(s.kept - (s.close || 0)), l: 'Kept', c: PRS_C.good }, { v: s.close || 0, t: prsN(s.close || 0), l: 'Close call', c: PRS_C.warn }, { v: s.miss || 0, t: prsN(s.miss || 0), l: 'Missed', c: PRS_C.bad }, { v: s.unk || 0, t: prsN(s.unk || 0), l: 'Unknown', c: '#D3CCBF' }].filter(p => p.v > 0), { cls: 'prs-band-s prs-band-pn', px: 380, min: .3 }),
      lines: [s.upS ? 'Uptime ' + s.upS : null, prsPl(s.U, r.sub ? 'license' : 'array') + ' read'] }; }
  if (id === 'esc') { const s = M.svc; if (!s) return { ok: false, why: 'No open escalation or Sev 1 case.' };
    const old = s.esc && s.esc.length ? s.esc[0].days : null;
    return { ok: true, to: (s.esc || []).length, f: 'int', t: prsN((s.esc || []).length), cap: 'open escalations', mini: prsEscTrack(s.esc || []),
      lines: [old != null ? 'The oldest open ' + prsN(old) + ' days' + (M.port && s.esc[0].a ? ', ' + s.esc[0].a : '') : null, prsPl(s.sev1 || 0, 'Sev 1 case') + ' open', prsPortTop(M, r => r.esc, prsN)] }; }
  if (id === 'cases') { const c = M.cs; if (!c) return { ok: false, why: 'No cases on record.' };
    return { ok: true, to: c.op, f: 'int', t: prsN(c.op), cap: 'cases opened in the last 90 days', mini: prsBand([{ v: c.op, t: prsN(c.op), l: 'Opened', c: PRS_C.slate }, { v: c.cl, t: prsN(c.cl), l: 'Closed', c: PRS_C.good }].filter(p => p.v > 0), { cls: 'prs-band-s prs-band-pn', px: 380, min: .3 }),
      lines: [prsN(c.cl) + ' closed in the same 90 days', prsN(c.open) + ' open today'] }; }
  if (id === 'cx') { const c = M.cs; if (!c || c.csat == null) return { ok: false, why: 'No case survey in the last 12 months.' };
    return { ok: true, to: null, t: c.csat.toFixed(1), u: '/ 5', cap: 'case satisfaction, last 12 months', mini: prsTrack({ v: c.csat, min: 1, max: 5, w: 380, c: c.csat >= 4 ? PRS_C.good : c.csat >= 3 ? PRS_C.warn : PRS_C.bad, marks: [{ v: 1, t: '1' }, { v: 3, t: '3' }, { v: 5, t: '5' }] }),
      lines: [prsPl(c.nS, 'survey') + ' · ' + (c.nS ? Math.round(c.hi / c.nS * 100) : 0) + '% scored 4 or 5'] }; }
  return { ok: false };
}
/* the open escalations on one track, each a dot at how long it has been open */
function prsEscTrack(esc, W0) {
  if (!esc.length) return null;
  const W = W0 || 380, H = 44, mx = Math.max(30, ...esc.map(e => e.days)), x = d => 8 + d / mx * (W - 16), svg = prsSvg('svg', { class: 'prs-dtk', viewBox: `0 0 ${W} ${H + 14}`, width: W, height: H + 14, 'aria-hidden': 'true' });
  svg.append(prsSvg('line', { x1: 0, x2: W, y1: H / 2, y2: H / 2, class: 'prs-trk-l' }));
  esc.slice(0, 40).forEach((e, i) => svg.append(prsSvg('circle', { cx: x(e.days), cy: H / 2 + ((i % 3) - 1) * 9, r: 6, fill: e.days > 180 ? PRS_C.bad : e.days > 60 ? PRS_C.warn : PRS_C.slate, 'fill-opacity': .9 })));
  svg.append(prsSvg('text', { x: 0, y: H + 12, class: 'prs-trk-t' }, ['0 days']), prsSvg('text', { x: W, y: H + 12, class: 'prs-trk-t', 'text-anchor': 'end' }, [prsN(mx) + ' days open']));
  return svg;
}
/* the panel's tab for access: the three Service panels are the Service tab's */
const PRS_PNTAB = { esc: 'svc', cases: 'svc', cx: 'svc' };
const PRS_PNN = { esc: 'Escalations', cases: 'Cases', cx: 'Experience' };
/* ── R5-88 · The area slide: a ledger, not a row of cards. The chapter on the left in large type, with its sentence and its index;
   a row a metric on the right: the figure its tab leads with, what it is read against, one whole in parts, two facts. Only the metrics
   the presentation holds are drawn; a metric outside the role is named in the index, never drawn (Ankur, 30 Nov: "one slide per area
   slides also I didn't like"). ── */
/* the figures in a sentence, set in ink and heavier than the words around them */
const PRS_FIGRX = /(−?\$\d[\d,]*(?:\.\d+)?[KMB]?|\d[\d,]*(?:\.\d+)?%|\d\.\d(?=\s(?:out of|\/))|(?<![\w.$,])(?:\d{1,3}(?:,\d{3})+|\d{2,3})(?![\d,.%]|\s(?:months?|days?|weeks?|years?|quarters?|before)\b))/g;
function prsEm(s) {
  s = String(s == null ? '' : s); const out = []; let last = 0, m;
  PRS_FIGRX.lastIndex = 0;
  while ((m = PRS_FIGRX.exec(s))) { if (m.index > last) out.push(s.slice(last, m.index)); out.push(prsE('b', 'prs-fig', m[0])); last = m.index + m[0].length; }
  if (last < s.length) out.push(s.slice(last));
  return out;
}
/* one whole in parts, as a slim strip: each part named under itself when the name fits, the rest named after it */
function prsStrip(parts, o) {
  o = o || {}; parts = parts.filter(p => p && p.v > 0); if (!parts.length) return null;
  const tot = parts.reduce((t, p) => t + p.v, 0) || 1, W = (o.px || 620) - 3 * (parts.length - 1), bar = prsE('div', 'prs-sp-b'), lab = prsE('div', 'prs-sp-l'), rest = [];
  parts.forEach((p, i) => {
    const share = p.v / tot, room = share * W - 12, fits = Math.max(prsMeas(p.t, 19), prsMeas(p.l, 15)) <= room;
    bar.append(prsE('i', p.dash ? 'd' : null, null, { style: `flex:${p.v} 1 0;background:${p.c};--sd:${i * 110}ms`, title: p.l + ': ' + p.t + (p.s ? ' · ' + p.s : ''), 'data-k': p.k || null }));
    lab.append(prsE('span', null, fits ? [prsE('b', null, p.t), prsE('em', null, p.l)] : null, { style: `flex:${p.v} 1 0` }));
    if (!fits) rest.push(p);
  });
  const box = prsE('div', 'prs-sp', [bar, lab]);
  if (rest.length) box.append(prsE('p', 'prs-sp-r', rest.map(p => prsE('span', null, [prsE('i', null, null, { style: 'background:' + p.c }), p.l + ' ', prsE('b', null, p.t)]))));
  return box;
}
/* each metric's row: its figure, what it is read against (the chip), its parts, two facts */
function prsAreaSpec(id, M, X) {   /* R5-91: a portfolio's row shows who carries its figure (prsPtArea, r5_pm_pt.js) */
  const sp = prsAreaSpec0(id, M, X);
  return sp && M.port && typeof prsPtArea === 'function' ? prsPtArea(id, sp, M, X) : sp;
}
function prsAreaSpec0(id, M, X) {
  const port = !!M.port, form = (prsTabAccess(X, PRS_PNTAB[id] || id) || {}).form, top = (f, fmt) => prsPortTop(M, f, fmt), SP = { px: 620 };
  if (id === 'ltv') { const l = M.ltv; if (!l) return null;
    return { t: prsMB(l.total), to: l.total, f: 'money', cap: 'modelled lifetime value, net of cost', chip: { t: port ? prsPl(M.port.nLtv, 'account') + ' modelled' : (l.rank === 1 ? 'The highest of ' : prsOrd(l.rank) + ' of ') + prsN(l.of) + ' accounts' },
      viz: prsStrip([{ v: l.realised, t: prsMB(l.realised), l: 'Realised', c: PRS_C.good }, { v: l.contracted, t: prsMB(l.contracted), l: 'Contracted', c: PRS_C.blue }, { v: l.expected, t: prsMB(l.expected), l: 'Expected', c: PRS_C.lblue, dash: true }], SP),
      facts: [!port && l.pb ? 'Pays back in ' + l.pb : null, !port && l.renRate != null ? Math.round(l.renRate * 100) + '% renewal rate modelled' : null] }; }
  if (id === 'bk') { const b = M.bk; if (!b) return null;
    const ch = b.pv > 0 ? (b.v - b.pv) / b.pv * 100 : null;
    return { t: prsMB(b.v), to: b.v, f: 'money', cap: 'net bookings, last 12 months', chip: ch != null ? { t: (ch >= 0 ? '▲ ' : '▼ ') + Math.abs(Math.round(ch)) + '% on the 12 months before', tone: ch >= 0 ? 'up' : 'down' } : { t: 'Nothing booked the 12 months before' },
      viz: prsStrip((b.mix || []).slice(0, 6).map(m => ({ v: m.v, t: prsMB(m.v), l: prsPlN(m.k), c: prsPlC(m.k) })), SP),
      facts: [prsPl(b.n, 'booking'), b.pv > 0 ? prsMB(b.pv) + ' the 12 months before' : null, port ? top(r => r.bk, prsMB) : b.big ? 'Largest ' + prsMB(b.big.v) + ', ' + prsDay(b.big.day) : null] }; }
  if (id === 'rn') { const r = M.rn; if (!r) return null;
    return { t: prsMB(r.vNext), to: r.vNext, f: 'money', cap: 'renewals due in the next 12 months', chip: r.dec ? { t: prsN(r.ren.n) + ' of ' + prsN(r.dec) + ' renewed, last 12 months' } : null,
      viz: prsStrip(r.next.filter(x => x.n).map(x => ({ v: x.v || x.n, t: prsMB(x.v), l: x.k, s: prsPl(x.n, 'renewal'), c: PRS_RNC[x.k], dash: x.k === 'Not available to renew' })), SP),
      facts: [prsPl(r.nNext, 'renewal') + ', ' + prsN(r.n90) + ' within 90 days', r.over.n ? prsN(r.over.n) + ' overdue' : null, top(x => x.rn, prsMB)] }; }
  if (id === 'pipe') { const p = M.pipe; if (!p) return null;
    const part = form === 'part';
    return { t: prsMB(part ? p.ren : p.v), to: part ? p.ren : p.v, f: 'money', cap: part ? 'open renewals' : 'open pipeline', chip: { t: prsPl(p.n, 'open deal') },
      viz: part ? null : prsStrip([{ v: p.growth || 0, t: prsMB(p.growth || 0), l: 'Growth', c: PRS_C.blue }, { v: p.ren || 0, t: prsMB(p.ren || 0), l: 'Renewals', c: PRS_C.lblue }], SP),
      facts: [!port && p.next ? 'Next renewal closes ' + prsDay(p.next.cl) : null, top(r => r.pipe, prsMB)] }; }
  if (id === 'pr') { const p = M.pr; if (!p || !p.disc) return null;
    const d = port ? p.share : p.disc.share;
    return { t: prsPct1(d), to: d, f: 'pct', cap: 'off list, every booking', chip: !port && p.lg ? { t: 'Large deals ' + p.lg.fig + ' off list' } : null,
      viz: prsTrack({ v: d, min: 0, max: 70, w: 620, c: PRS_C.ink, marks: [{ v: 0, t: '0%' }, !port && p.lg && p.lg.share != null ? { v: p.lg.share, t: 'large deals' } : null, { v: 70, t: '70%' }].filter(Boolean) }),
      facts: [!port && p.tib ? 'Net ' + p.tib.fig + ' a TiB, ' + p.tib.line : port ? prsMB(p.list - p.net) + ' off ' + prsMB(p.list) + ' at list' : null, p.appr ? prsPl(p.appr, 'approval') + ' in flight' : null] }; }
  if (id === 'wl') { const w = M.wl; if (!w) return null;
    const seq = (w.bids || []).map(b => (b.st === 'won' ? 'won' : 'lost'));
    return { t: Math.round(w.r * 100) + '%', to: w.r * 100, f: 'pct', cap: 'of decided bids won', chip: { t: prsN(w.w) + ' won · ' + prsN(w.l) + ' lost' },
      viz: seq.length ? prsMiniField(seq, { won: PRS_C.good, lost: PRS_C.bad }, { w: 620, h: 58, label: 'Every decided bid, won or lost' }) : null,
      facts: [prsMB(w.wv) + ' won of ' + prsMB(w.v) + ' bid', !port && w.top && w.lead ? 'Lost most often on ' + w.top.toLowerCase() : null] }; }
  if (id === 'fleet') { const f = M.fleet; if (!f) return null;
    return { t: prsN(f.n), to: f.n, f: 'int', cap: 'arrays installed', chip: !port && f.med != null ? { t: 'Median age ' + (Math.round(f.med * 10) / 10) + ' years' } : null,
      viz: prsStrip([{ v: f.by.ok || 0, t: prsN(f.by.ok || 0), l: 'In support', c: '#CFC7BA' }, { v: f.by.eol || 0, t: prsN(f.by.eol || 0), l: 'End of life by FY28', c: PRS_C.warn }, { v: f.by.lapsed || 0, t: prsN(f.by.lapsed || 0), l: 'Support lapsed', c: PRS_C.bad }], SP),
      facts: [!port && f.dark ? prsN(f.dark) + ' not reporting to Pure1' : null, top(r => r.arr, prsN)] }; }
  if (id === 'lc') { const l = M.lc; if (!l) return null;
    return { t: prsN(l.y1), to: l.y1, f: 'int', cap: 'arrays whose support ends within 12 months', chip: { t: prsMB(l.a12) + ' of support ARR' },
      viz: prsStrip([{ v: l.m6, t: prsN(l.m6), l: 'Within 6 months', c: PRS_LCC.m6 }, { v: l.y1 - l.m6, t: prsN(l.y1 - l.m6), l: '6 to 12 months', c: PRS_LCC.y1 }, { v: l.later, t: prsN(l.later), l: 'Later', c: PRS_LCC.in }, { v: l.lapsed, t: prsN(l.lapsed), l: 'Lapsed', c: PRS_LCC.past }], SP),
      facts: [prsN(l.hwDue) + ' on hardware that ends first', prsMB(l.a6) + ' due within 6 months'] }; }
  if (id === 'cp') { const c = M.cp; if (!c || !c.rep) return null;
    return { t: Math.round(c.fill) + '%', to: c.fill, f: 'pct', cap: 'of usable capacity used', chip: { t: prsN(c.n80) + ' arrays at 80% or more' },
      viz: prsStrip(c.bands.filter(b => b.n).map(b => ({ v: b.n, t: prsN(b.n), l: b.l, c: PRS_CPC[b.k] })), SP),
      facts: [prsTB(c.used) + ' used of ' + prsTB(c.usable), prsN(c.dark) + ' do not report'] }; }
  if (id === 'rel') { const r = M.rel, s = r && (r.sub || r.own); if (!s || !s.U) return null;
    const k = s.kept / s.U * 100;
    return { t: Math.round(k) + '%', to: k, f: 'pct', cap: r.sub ? 'of licenses kept every promise' : 'of arrays with no disruption all year', chip: s.upS ? { t: 'Uptime ' + s.upS } : null,
      viz: prsStrip([{ v: s.kept - (s.close || 0), t: prsN(s.kept - (s.close || 0)), l: 'Kept', c: PRS_C.good }, { v: s.close || 0, t: prsN(s.close || 0), l: 'Close call', c: PRS_C.warn }, { v: s.miss || 0, t: prsN(s.miss || 0), l: 'Missed', c: PRS_C.bad }, { v: s.unk || 0, t: prsN(s.unk || 0), l: 'Unknown', c: '#D3CCBF' }], SP),
      facts: [prsPl(s.U, r.sub ? 'license' : 'array') + ' read', s.dark ? prsN(s.dark) + ' not reporting' : null] }; }
  if (id === 'esc') { const s = M.svc; if (!s) return null;
    const old = s.esc && s.esc.length ? s.esc[0].days : null;
    return { t: prsN((s.esc || []).length), to: (s.esc || []).length, f: 'int', cap: 'open escalations', chip: { t: prsPl(s.sev1 || 0, 'Sev 1 case') + ' open' }, viz: prsEscTrack(s.esc || [], 620),
      facts: [old != null ? 'The oldest open ' + prsN(old) + ' days' + (port && s.esc[0].a ? ', ' + s.esc[0].a : '') : null, top(r => r.esc, prsN)] }; }
  if (id === 'cases') { const c = M.cs; if (!c) return null;
    return { t: prsN(c.op), to: c.op, f: 'int', cap: 'cases opened in the last 90 days', chip: { t: prsN(c.open) + ' open today' }, viz: null, facts: [prsN(c.cl) + ' closed in the same 90 days'] }; }
  if (id === 'cx') { const c = M.cs; if (!c || c.csat == null) return null;
    return { t: c.csat.toFixed(1), to: null, u: '/ 5', cap: 'case satisfaction, last 12 months', chip: { t: prsPl(c.nS, 'survey') },
      viz: prsTrack({ v: c.csat, min: 1, max: 5, w: 620, c: c.csat >= 4 ? PRS_C.good : c.csat >= 3 ? PRS_C.warn : PRS_C.bad, marks: [{ v: 1, t: '1' }, { v: 3, t: '3' }, { v: 5, t: '5' }] }),
      facts: [(c.nS ? Math.round(c.hi / c.nS * 100) : 0) + '% scored 4 or 5'] }; }
  return null;
}
function prsAreaRow(id, sp, X, i, n) {
  const tab = PRS_PNTAB[id] || id;
  /* the figure as large as its row allows, and never wider than its column (330px, a unit beside it) */
  const base = n <= 2 ? 104 : n === 3 ? 80 : 64, room = sp.u ? 250 : 322, fs = Math.min(base, Math.floor(room / Math.max(.1, prsMeas(sp.t, 100) / 100 * 1.02)));
  const fig = prsE('b', 'prs-ar-fig', sp.t, { style: 'font-size:' + fs + 'px' }); if (sp.to != null && isFinite(sp.to)) prsC(fig, sp.to, sp.f);
  return prsE('article', 'prs-ar-row prs-r', [
    prsE('div', 'prs-ar-a', [prsE('p', 'prs-ar-k', [prsE('span', null, PRS_PNN[id] || PRS_TABN[id] || id)]),
      prsE('div', 'prs-ar-v', [fig, sp.u ? prsE('i', null, sp.u) : null]), prsE('p', 'prs-ar-cap', sp.cap)]),
    prsE('div', 'prs-ar-b', [prsE('div', 'prs-ar-top', [sp.chip ? prsE('span', 'prs-ar-ch' + (sp.chip.tone ? ' ' + sp.chip.tone : ''), sp.chip.t) : null,
      prsE('p', 'prs-ar-f', (sp.facts || []).filter(Boolean).slice(0, 2).map(t => prsE('span', null, t)))]), sp.viz ? prsE('div', 'prs-ar-viz', sp.viz) : null])], { style: '--i:' + (i + 3), 'data-tab': tab });
}
/* the panel's tab for access: the three Service rows are the Service tab's */
function prsChapterSlide(k, M, X) {
  const C = PRS_CH.find(c => c.k === k), ids = { fin: ['ltv', 'bk', 'rn'], deals: ['pipe', 'pr', 'wl'], ib: ['fleet', 'lc', 'cp', 'rel'], svc: ['esc', 'cases', 'cx'] }[k];
  const tabOf = id => PRS_PNTAB[id] || id, pick = PRS.pick && C.ids.some(id => PRS.pick.has(id)) ? PRS.pick : null, inDeck = tab => !pick || pick.has(tab);
  const cust = X.aud === 'customer', forRoom = tab => !cust || !!(prsExOf(tab) || {}).cust;   /* R5-90: a customer sees only what is marked for a customer */
  const rows = [];
  ids.forEach(id => { const tab = tabOf(id); if (!prsTabAccess(X, tab).ok || !inDeck(tab) || !forRoom(tab)) return; let sp = null; try { sp = prsAreaSpec(id, M, X); } catch (e) { sp = null; } if (sp) rows.push({ id, sp }); });
  const s = id => rows.find(r => r.id === id), who = M.port ? 'Across ' + prsPl(M.port.n, 'account') + ': ' : '';
  let claim = '';
  if (k === 'fin') claim = prsAnd([s('bk') && prsMB(M.bk.v) + ' booked in the last 12 months', s('rn') && prsMB(M.rn.vNext) + ' of renewals due in the next 12', s('ltv') && 'a modelled lifetime value of ' + prsMB(M.ltv.total)]);
  if (k === 'deals') claim = prsAnd([s('pipe') && s('pipe').sp.t + ' of ' + s('pipe').sp.cap, s('wl') && s('wl').sp.t + ' of decided bids won', s('pr') && s('pr').sp.t + ' off list']);
  if (k === 'ib') claim = prsAnd([s('fleet') && prsPl(M.fleet.n, 'array'), s('lc') && prsN(M.lc.y1) + ' with support ending within 12 months', s('cp') && s('cp').sp.t + ' of usable capacity used', s('rel') && s('rel').sp.t + ' ' + s('rel').sp.cap]);
  if (k === 'svc') claim = prsAnd([s('esc') && prsPl(M.svc.esc.length, 'open escalation'), s('cases') && prsN(M.cs.op) + ' cases opened in 90 days', s('cx') && 'case satisfaction of ' + M.cs.csat.toFixed(1) + ' out of 5']);
  claim = claim ? who + (who ? claim : prsCap1(claim)) + '.' : 'Nothing in this area is open to this profile, or on record.';
  /* the index: every tab of the area, and where it is in this presentation */
  const idx = C.ids.filter(tab => !cust || (forRoom(tab) && prsTabAccess(X, tab).ok && inDeck(tab))).map(tab => { const A = prsTabAccess(X, tab), j = PRS.seq ? PRS.seq.findIndex(d => d.ex.id === tab) : -1, has = rows.some(r => tabOf(r.id) === tab);
    const st = !A.ok ? (A.st === 'pending' ? 'req' : 'lk') : !inDeck(tab) ? 'out' : !has ? 'na' : 'on';
    return prsE('li', 'prs-ar-ix-' + st, [prsE('span', null, [PRS_TABN[tab], st === 'lk' ? prsLockSvg() : null]), prsE('em', null, st === 'on' ? (j >= 0 && !X.thumb && !X.print && PRS.depth === 'full' ? 'Slide ' + String(j + 1).padStart(2, '0') : 'On this slide') : st === 'lk' ? 'Outside this profile' : st === 'req' ? 'Requested' : st === 'out' ? 'Not in this presentation' : 'Nothing on record')]); });
  return prsE('div', 'prs-ar prs-ar-n' + Math.max(1, rows.length) + (C.n.length > 9 ? ' prs-ar-long' : ''), [
    prsE('div', 'prs-ar-l', [prsE('p', 'prs-ar-eb prs-r', cust ? C.ids.filter(forRoom).map(t => PRS_TABN[t] || t).join(' · ') : C.d, { style: '--i:0' }), prsE('h1', 'prs-ar-t prs-r', C.n, { style: '--i:1' }),
      prsE('p', 'prs-ar-c prs-r', prsEm(claim), { style: '--i:2' }), prsE('ol', 'prs-ar-ix prs-r', idx, { style: '--i:' + (rows.length + 3) })]),
    prsE('div', 'prs-ar-r', rows.length ? rows.map((r, i) => prsAreaRow(r.id, r.sp, X, i, rows.length)) : [prsE('p', 'prs-ar-none prs-r', 'Nothing in this area is open to this profile, or on record.', { style: '--i:3' })])]);
}
function prsChapterNotes(k) {
  const C = PRS_CH.find(c => c.k === k);
  return { read: C.n + ' in one slide: a row for each metric of ' + C.d.replace(/ · /g, ', ') + ' that this presentation holds, each the figure its tab leads with, what it is read against and its parts, from the same model.', leaves: 'A metric outside this profile is named in the index and never drawn. The detail is a slide a metric at full depth.', from: 'The ' + C.n + ' tabs: ' + C.d.replace(/ · /g, ', ') };
}
['fin', 'deals', 'ib', 'svc'].forEach(k => {
  const C = PRS_CH.find(c => c.k === k);
  PRS_EX.push({ id: 'ch-' + k, name: C.n, kind: 'chapter', ch: k, need: [], cust: true, drill: null,   /* R5-90: for a customer, with its customer metrics only (prsDeck, prsChapterSlide) */
    build(M, X) { const d = X.aud === 'customer' ? C.ids.filter(t => (prsExOf(t) || {}).cust).map(t => PRS_TABN[t] || t).join(', ') : C.d.replace(/ · /g, ', ');
      return { raw: prsChapterSlide(k, M, X), frame: true, title: C.n, src: 'Sentinel · ' + d, notes: prsChapterNotes(k) }; } });
});

/* ── Overview · the company ───────────────────────────────────────────────────────────────────────────────────────────── */
PRS_EX.push({ id: 'ov', name: 'The company', kind: 'overview', ch: 'ov', need: [], cust: true, drill: ['company', 'Company profile'],
  build(M, X) {
    if (M.port) return prsPortOverview(M, X);
    const c = M.co || {}, node = prsE('div', 'prs-co');
    const claim = c.rev ? M.name + ' is a ' + prsMB(c.rev) + ' ' + (c.vertical ? c.vertical.toLowerCase() + ' ' : '') + 'business' + (c.growth != null ? ', growing ' + c.growth + '% a year' : '') + '.'
      : M.name + (c.seg ? ', a ' + c.seg.toLowerCase() + ' account' : '') + (c.since ? ' since ' + c.since.slice(0, 4) : '') + '.';
    const tile = (k, v, d, i, to, f) => { const b = prsE('b', null, v); if (to != null && isFinite(to)) prsC(b, to, f); return prsE('div', 'prs-co-t prs-r' + (/^[A-Za-z]/.test(String(v)) && String(v).length > 9 ? ' prs-co-tx' : ''), [prsE('span', null, k), b, d ? prsE('small', null, d) : null], { style: '--i:' + (i + 3) }); };
    const pen = c.stor && c.ours ? c.ours / c.stor * 100 : null;
    const tiles = [
      c.rev != null ? tile('Revenue', prsMB(c.rev), c.growth != null ? (c.growth >= 0 ? '+' : '−') + Math.abs(c.growth) + '% a year' : null, 0) : null,
      c.emp != null ? tile('Employees', prsN(c.emp), c.countries ? 'in ' + c.countries + ' countries' : null, 1, c.emp, 'int') : null,
      c.hq ? tile('Headquarters', c.hq, c.own ? c.own + (c.fyEnd ? ' · year ends ' + c.fyEnd : '') : null, 2) : null,
      c.it != null ? tile('IT spend', prsMB(c.it), c.itPct != null ? c.itPct.toFixed(1) + '% of revenue' + (c.sectorIt != null ? ' · sector ' + c.sectorIt + '%' : '') : null, 3) : null,
      c.stor != null ? tile('Storage spend', prsMB(c.stor), c.sites ? prsPl(c.sites, 'data centre') + (c.owned != null ? ' · ' + c.owned + '% owned' : '') : null, 4) : null,
      pen != null ? tile('Everpure share', Math.round(pen) + '%', prsMB(c.ours) + ' a year of their storage spend', 5, pen, 'pct') : null,
      c.posture ? tile('Data centres', c.posture, null, 6) : null,
      c.cloud ? tile('Cloud', c.cloud, (c.cloudPct != null ? c.cloudPct + '% in cloud' : '') + (c.clouds && c.clouds.length ? ' · ' + c.clouds.join(', ') : ''), 7) : null].filter(Boolean);
    const left = prsE('div', 'prs-co-l', [prsE('div', 'prs-co-g', tiles)]);
    const right = prsE('div', 'prs-co-r', [
      c.pri && c.pri.length ? prsE('div', 'prs-co-b prs-r', [prsE('p', 'prs-eb', 'Their priorities'), prsE('ol', 'prs-co-p', c.pri.map(p => prsE('li', null, p)))], { style: '--i:6' }) : null,
      c.risks && c.risks.length ? prsE('div', 'prs-co-b prs-r', [prsE('p', 'prs-eb', 'Risks they name'), prsE('div', 'prs-co-ch', c.risks.map(r => prsE('span', null, r)))], { style: '--i:7' }) : null]);
    const us = [c.since ? ['With Everpure since', prsMonY(Date.parse(c.since)), c.yrs ? prsPl(c.yrs, 'year') : null] : null,
      [c.seg || 'Account', [c.tier, c.g2000 ? 'G2000' : null].filter(Boolean).join(' · ') || '—', c.industry || null],
      c.subs ? [prsPl(c.subs, 'sub-account'), c.theatres.join(', ') || '—', c.regions.slice(0, 3).join(', ') || null] : null,
      c.ae || c.csm ? ['Account team', c.ae || '—', [c.se ? 'SE ' + c.se : null, c.csm ? 'CSM ' + c.csm : null].filter(Boolean)] : null,
      M.health && X.has ? ['Account health', M.health.score + ' / 100', M.health.pct != null ? 'ahead of ' + M.health.pct + '% of accounts' : null] : null].filter(Boolean);
    const strip = prsE('div', 'prs-co-us', us.map((u, i) => prsE('div', 'prs-co-u prs-r', [prsE('span', null, u[0]), prsE('b', null, u[1])].concat([].concat(u[2] || []).map(t => prsE('small', null, t))), { style: '--i:' + (i + 8) })));
    node.append(prsE('div', 'prs-claim prs-co-claim', [prsE('h1', 'prs-r', prsEm(claim), { style: '--i:0' }), c.what ? prsE('p', 'prs-r', c.what, { style: '--i:1' }) : null]), prsE('div', 'prs-co-body', [left, right]), strip);
    return { raw: node, frame: true, title: 'The company', src: (c.src ? c.src + (c.conf ? ' (confidence ' + c.conf + ')' : '') + ' · ' : '') + 'Accounts and team registers',
      notes: { read: 'Who the customer is (the Company tab’s profile: revenue, people, spend, posture, priorities and named risks) and the account with us: since when, its segment, sub-accounts, team and health.', leaves: 'No view on what the company should do. Firmographics are third-party estimates; the share is our annual business over their storage spend, as the Company tab reads it.', from: 'Company › Company profile; the accounts and team registers' } };
  } });

/* ── The five tabs that had no exhibit ──────────────────────────────────────────────────────────────────────────────────── */
PRS_EX.push({ id: 'rn', name: 'Renewals', key: 'rn', ch: 'fin', need: ['ren'], cust: true, drill: ['revenue', 'Renewals'],
  build(M, X) {
    const r = M.rn, ns = r.next.find(x => x.k === 'Not started') || { n: 0, v: 0 };
    const rowN = r.next.filter(x => x.n).map(x => ({ v: x.v || x.n, t: prsMB(x.v), l: x.k, s: prsPl(x.n, 'system'), c: PRS_RNC[x.k], dash: x.k === 'Not available to renew' }));
    const rowP = [{ v: r.ren.n, t: prsN(r.ren.n), l: 'Renewed', c: PRS_C.good }, { v: r.over.n, t: prsN(r.over.n), l: 'Overdue', c: PRS_C.warn }, { v: r.lost.n, t: prsN(r.lost.n), l: 'Lost', c: PRS_C.bad }, { v: r.eol.n, t: prsN(r.eol.n), l: 'End of life', c: '#B9B2A6' }].filter(p => p.v > 0);
    const qmax = Math.max(1, ...r.qs.map(q => q.v));
    const qrow = prsE('div', 'prs-qs prs-r', r.qs.map(q => prsE('div', 'prs-q', [prsE('span', null, q.l), prsE('b', null, prsMB(q.v)), prsE('i', null, prsPl(q.n, 'renewal')), prsE('em', null, null, { style: 'width:' + Math.max(2, q.v / qmax * 100).toFixed(1) + '%' })])), { style: '--i:5' });
    const ev = prsE('div', 'prs-ev-in', [prsRow('Next 12 months', prsBand(rowN, { min: .1 }), 'by value'), rowP.length ? prsRow('Last 12 months', prsBand(rowP, { min: .1 }), 'by count') : null, qrow]);
    return { claim: prsMB(r.vNext) + ' of renewals come due in the next 12 months, across ' + prsPl(r.nNext, 'system') + '; ' + prsN(ns.n) + ' have not started.',
      sub: r.dec ? 'In the last 12 months ' + prsN(r.ren.n) + ' of ' + prsN(r.dec) + ' came in renewed, ' + prsN(r.ontime) + ' of them early or on time.' : 'Nothing came due in the last 12 months.', ev,
      facts: prsFacts([{ k: 'Due within 90 days', v: prsMB(r.v90), to: r.v90, f: 'money', d: prsPl(r.n90, 'renewal') }, r.big ? { k: 'Largest coming up', v: prsMB(r.big.v), to: r.big.v, f: 'money', d: r.big.sys + ' · ' + prsDay(new Date(r.big.t).toISOString()) + ' · ' + r.big.st.toLowerCase() } : null,
        { k: 'Overdue', v: prsN(r.over.n), to: r.over.n, f: 'int', d: r.over.n ? prsMB(r.over.v) + ' past its date, not renewed' : 'none past its date' }, { k: 'Lost, last 12 months', v: prsN(r.lost.n), to: r.lost.n, f: 'int', d: r.lost.n ? prsMB(r.lost.v) : 'none lost' }], X),
      src: 'Financials › Renewals', notes: { read: 'The Renewals tab’s own records: what comes due in the next 12 months by where each stands, the last 12 months by outcome, and the next four quarters.', leaves: 'No likelihood and no forecast: the status is the register’s. Systems not available to renew are end of life.', from: 'Financials › Renewals (r3RnModel)' } };
  } });

PRS_EX.push({ id: 'pr', name: 'Pricing', key: 'pr', ch: 'deals', need: ['px'], cust: false, drill: ['deals', 'Pricing'],
  build(M, X) {
    const p = M.pr, d = p.disc, t = p.tib, lg = p.lg;
    const trk = (k, v, o) => prsE('div', 'prs-trow prs-r', [prsE('span', 'prs-row-k', k), prsTrack(Object.assign({ v, w: 760 }, o)), prsE('b', null, o.fig)], { style: '--i:' + (o.i || 4) });
    const mk = [{ v: 0, t: '0%' }, { v: 35, t: '35%' }, { v: 70, t: '70%' }], sm = p.sm;
    const rows = [sm && sm.share != null ? trk('Small deals, under $250K', sm.share, { min: 0, max: 70, fig: sm.fig, c: PRS_C.slate, marks: mk, i: 4 }) : null,
      d ? trk('Every booking', d.share, { min: 0, max: 70, fig: d.fig, marks: mk, i: 5 }) : null,
      lg && lg.share != null ? trk('Large deals, $750K and over', lg.share, { min: 0, max: 70, fig: lg.fig, c: PRS_C.slate, marks: mk, i: 6 }) : null];
    const others = p.cells.filter(c => ['disc', 'lg', 'sm'].indexOf(c.k) < 0);
    return { claim: (t ? M.name + ' pays ' + t.fig + ' a TiB net, ' + t.line + ', ' : M.name + ' buys ') + 'at ' + (d ? d.fig : '—') + ' off list.',
      sub: 'Every booking on record, at its own list price' + (lg ? '; large deals, $750K and over, at ' + lg.fig + ' off list.' : '.'),
      ev: prsE('div', 'prs-ev-in', [prsE('p', 'prs-row-k prs-r', 'Discount off list, by deal size', { style: '--i:3' })].concat(rows.filter(Boolean))),
      facts: prsFacts(others.slice(0, 4).map(c => ({ k: prsCap1(c.l), v: c.fig, d: c.line }))
        .concat(p.appr ? [{ k: 'Approvals in flight', v: prsN(p.appr), to: p.appr, f: 'int', d: 'open deals waiting on a pricing exception' }] : []), X),
      src: 'Deals › Pricing', notes: { read: 'The Pricing tab’s KPI row: the discount off list on every booking, on large deals, and what the account pays a TiB against the book.', leaves: 'No verdict on whether the discount is right. A customer never sees this slide.', from: 'Deals › Pricing (pr2Model, pr4KpiModel)' } };
  } });

PRS_EX.push({ id: 'wl', name: 'Win/loss', key: 'wl', ch: 'deals', need: ['bk'], cust: false, drill: ['deals', 'Win/loss'],
  build(M, X) {
    const w = M.wl, seq = w.bids.map(b => (b.st === 'won' ? 'won' : 'lost'));
    let body;
    if (w.bids.length <= 12) {
      /* a few bids: each one named, in the order it closed, with its rival and, where it was lost, the reason recorded */
      const short = n => String(n || '').replace(/^[^—]*—\s*/, '') || 'Bid';
      body = prsE('div', 'prs-wl', w.bids.slice().sort((a, b) => b.t - a.t).map((b, i) => prsE('div', 'prs-wl-r prs-r' + (b.st === 'won' ? ' won' : ' lost'), [prsE('i'), prsE('span', 'prs-wl-n', [prsE('b', null, short(b.n)), prsE('em', null, [b.prod, b.rv ? 'against ' + b.rv : null].filter(Boolean).join(' · '))]),
        prsE('span', 'prs-wl-w', b.st === 'won' ? 'Won' : 'Lost' + (b.why ? ' · ' + b.why.toLowerCase() : '')), prsE('span', 'prs-wl-d', prsMonY(b.t)), prsE('b', 'prs-wl-v', prsMB(b.v))], { style: '--i:' + (i + 4) })));
    } else {
      const g = prsPack(seq.length, 1196, 360, 6, 64, .22);
      body = prsE('div', 'prs-ev-row prs-r', [prsE('div', 'prs-fld', prsField(seq.map(k => ({ g: k, c: k === 'won' ? PRS_C.good : PRS_C.bad })), { cols: g.cols, size: g.size, gap: g.gap, r: Math.max(2, g.size * .2), dly: 18, groups: ['won', 'lost'], label: 'Every decided bid, in the order it closed' }))], { style: '--i:4' });
    }
    const ev = prsE('div', 'prs-ev-in', [body, w.bids.length > 12 ? prsE('div', 'prs-r', prsKey([{ c: PRS_C.good, l: 'Won', t: prsN(w.w) }, { c: PRS_C.bad, l: 'Lost', t: prsN(w.l) }]), { style: '--i:5' }) : null]);
    return { claim: w.t1 || (M.name + ' has won ' + w.w + ' of ' + w.n + ' decided bids.'), sub: w.t2 || '', ev,
      facts: prsFacts([{ k: 'Won', v: prsMB(w.wv), to: w.wv, f: 'money', d: prsPl(w.w, 'bid') }, { k: 'Lost', v: prsMB(w.lv), to: w.lv, f: 'money', d: prsPl(w.l, 'bid') },
        w.top ? { k: 'Lost most often on', v: w.top, d: prsPl(w.topN, 'bid') + (w.lead ? '' : ', level with another reason') } : null, w.dWon != null ? { k: 'Days to a win', v: prsN(w.dWon), to: w.dWon, f: 'int', d: 'the median, from open to close' } : null], X),
      src: 'Deals › Win/loss', notes: { read: 'The Win/loss tab’s own headline and its decided bids, a mark a bid in the order each closed.', leaves: 'Open bids and bids with no decision are not counted. A customer never sees this slide.', from: 'Deals › Win/loss (wl4Model)' } };
  } });

PRS_EX.push({ id: 'lc', name: 'Lifecycle', key: 'lc', ch: 'ib', need: ['ib'], cust: true, drill: ['install-base', 'Lifecycle'],
  build(M, X) {
    const l = M.lc, g = prsPack(l.seq.length, 1196, 400, 3, 40, .24), order = { m6: 0, y1: 1, in: 2, past: 3 }, seq = l.seq.slice().sort((a, b) => order[a] - order[b]);
    const fld = prsField(seq.map(k => ({ g: k, c: PRS_LCC[k] })), { cols: g.cols, size: g.size, gap: g.gap, r: Math.max(1, g.size * .22), dly: seq.length > 600 ? 1.2 : 6, groups: ['m6', 'y1', 'in', 'past'], label: 'Every array, by when its support ends' });
    const ev = prsE('div', 'prs-ev-in', [prsE('div', 'prs-ev-row prs-r', [prsE('div', 'prs-fld', fld)], { style: '--i:4' }),
      prsE('div', 'prs-r', prsKey([{ c: PRS_LCC.m6, l: 'Within 6 months', t: prsN(l.m6) }, { c: PRS_LCC.y1, l: '6 to 12 months', t: prsN(l.y1 - l.m6) }, { c: PRS_LCC.in, l: 'Later', t: prsN(l.later) }, { c: PRS_LCC.past, l: 'Lapsed', t: prsN(l.lapsed) }]), { style: '--i:5' })]);
    return { claim: 'Support ends within 12 months on ' + prsPl(l.y1, 'array') + ', ' + prsMB(l.a12) + ' of support ARR; ' + prsN(l.lapsed) + ' have already lapsed.',
      sub: prsN(l.hwDue) + ' of those ' + prsN(l.y1) + ' run on hardware that reaches end of life before its support does.', ev,
      facts: prsFacts([{ k: 'Within 6 months', v: prsN(l.m6), to: l.m6, f: 'int', d: prsMB(l.a6) + ' of support ARR' }, { k: 'Lapsed', v: prsN(l.lapsed), to: l.lapsed, f: 'int', d: prsMB(l.aLap) + ' of support ARR lapsed' },
        { k: 'Hardware ends first', v: prsN(l.hw), to: l.hw, f: 'int', d: 'end of life before the support term' }, { k: 'Later than 12 months', v: prsN(l.later), to: l.later, f: 'int', d: 'support runs past the next year' }], X),
      src: 'Install base › Lifecycle', notes: { read: 'The Lifecycle tab’s runway: every array by when its support term ends, and whether its hardware reaches end of life first.', leaves: 'No refresh plan: the dates are the register’s.', from: 'Install base › Lifecycle (r3lcModel)' } };
  } });

PRS_EX.push({ id: 'cp', name: 'Capacity', key: 'cp', ch: 'ib', need: ['ib'], cust: true, drill: ['install-base', 'Capacity'],
  build(M, X) {
    const c = M.cp, parts = c.bands.filter(b => b.n).map(b => ({ v: b.n, t: prsN(b.n), l: b.l, s: Math.round(b.n / c.rep * 100) + '%', c: PRS_CPC[b.k] }));
    const ev = prsE('div', 'prs-ev-in', [prsRow('Arrays by how full', prsBand(parts, { min: .08 }), prsPl(c.rep, 'reporting array')),
      prsE('div', 'prs-trow prs-r', [prsE('span', 'prs-row-k', 'Usable capacity used'), prsTrack({ v: c.fill, min: 0, max: 100, w: 760, c: c.fill >= 80 ? PRS_C.bad : c.fill >= 60 ? PRS_C.warn : PRS_C.good, marks: [{ v: 0, t: '0%' }, { v: 80, t: '80%' }, { v: 100, t: '100%' }] }), prsE('b', null, Math.round(c.fill) + '%')], { style: '--i:5' })]);
    return { claim: prsPl(c.rep, 'array') + ' report ' + Math.round(c.fill) + '% of their usable capacity used; ' + prsN(c.n80) + ' are at 80% or more.',
      sub: prsN(c.dark) + ' more do not report their capacity, across ' + prsPl(c.sites, 'site') + '.', ev,
      facts: prsFacts([{ k: 'Usable capacity', v: prsTB(c.usable), d: prsTB(c.used) + ' of it used' }, { k: 'Raw capacity', v: prsTB(c.raw), d: 'on the arrays that report' }, { k: 'At 90% or more', v: prsN(c.n90), to: c.n90, f: 'int', d: 'arrays' }, { k: 'Filling up', v: prsN(c.grow), to: c.grow, f: 'int', d: 'arrays more used than 30 days ago' }], X),
      src: 'Install base › Capacity', notes: { read: 'The Capacity tab’s instrument: the arrays that report, how full their usable capacity is, and how many are near full.', leaves: 'No projection of when an array fills. Arrays that do not phone home are counted, not read.', from: 'Install base › Capacity (r3cpModel)' } };
  } });
