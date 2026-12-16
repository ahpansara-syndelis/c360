/* ══ Round 5 (R5-87, draft) · Present: the portfolio, the cover, the reviews and the order ════════════════════════════════════
   A review covers one account, several, or a territory (a theatre, or a region in it: the registers have no district). A
   portfolio reads each account's own model, exactly as one account's review does, and adds them up; nothing is estimated.
   The cover carries the brand (Sentinel · Everpure, by Data & Analytics) and the agenda. ══ */

/* ── Scope ─────────────────────────────────────────────────────────────────────────────────────────────────────────────── */
const PRS_THEATRES = ['Americas', 'EMEA', 'APJ', 'Public Sector', 'Strategics'];
const prsParents = () => D.accounts.filter(a => a.level === 'parent');
const prsTerrIds = (th, rg) => D.accounts.filter(a => a.level !== 'parent' && a.theatre === th && (!rg || a.region === rg)).map(a => a.id);
function prsTerrRegions(th) {
  const m = new Map(); D.accounts.filter(a => a.level !== 'parent' && a.theatre === th && a.region && a.region !== '—').forEach(a => m.set(a.region, (m.get(a.region) || 0) + 1));
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([k, n]) => ({ k, n }));
}
/* a person's own book: the accounts the team register names them on, as their customer parents */
function prsBookOf(name) {
  const ids = new Set(); (D.team || []).filter(t => t.name === name).forEach(t => { const a = IX.accounts.get(t.account_id); if (a) ids.add(a.parent_id || a.id); });
  return [...ids];
}
/* every account in a scope, with no account counted twice (a parent already holds its sub-accounts) */
function prsScopeIds(sc) {
  if (!sc || sc.kind === 'acct') return [state.accountId];
  if (sc.kind === 'terr') return prsTerrIds(sc.th, sc.rg);
  const ids = (sc.ids || []).slice(), set = new Set(ids);
  return ids.filter(id => { const a = IX.accounts.get(id); return !(a && a.parent_id && set.has(a.parent_id)); });
}
function prsScopeName(sc) {
  if (!sc || sc.kind === 'acct') return (IX.accounts.get(state.accountId) || {}).name || state.accountId;
  if (sc.kind === 'terr') return sc.rg ? sc.th + ' · ' + sc.rg : sc.th;
  if (sc.label) return sc.label;
  const ns = prsScopeIds(sc).map(id => (IX.accounts.get(id) || {}).name || id);
  return ns.length <= 2 ? ns.join(' and ') : ns.length + ' accounts';
}

/* ── The portfolio model: each account read as its own review reads it, then added up ──────────────────────────────────── */
function prsWithAcct(A, fn) {
  const a0 = state.accountId, s0 = state.scopeId; state.accountId = A; state.scopeId = A;
  try { return fn(); } finally { state.accountId = a0; state.scopeId = s0; }
}
function prsAcctModel(A) {
  PRS.pm = PRS.pm || new Map();
  const key = A + '|' + (D.meta.today || ''); let m = PRS.pm.get(key);
  if (!m) { m = prsWithAcct(A, () => prsModel(A)); PRS.pm.set(key, m); }
  return m;
}
/* reads the accounts one at a time, so the page stays alive and the studio can show each arrive */
function prsPortLoad(sc, onStep, done) {
  const ids = prsScopeIds(sc), out = [], tok = (PRS.portTok = (PRS.portTok || 0) + 1);
  let i = 0;
  const step = () => {
    if (tok !== PRS.portTok) return;                        /* a newer scope was chosen: this read stops */
    if (i >= ids.length) { done(prsPortAgg(sc, out)); return; }
    const id = ids[i], a = IX.accounts.get(id) || {};
    let M = null; try { M = prsAcctModel(id); } catch (e) { try { c360Err(e, 'present:portfolio:' + id); } catch (e2) { /* none */ } }
    if (M) out.push({ id, name: a.name || id, a, M });
    i++; if (onStep) onStep(i, ids.length, a.name || id);
    setTimeout(step, 0);
  };
  setTimeout(step, 0);
}
function prsPortAgg(sc, ms) {
  const T = String(D.meta.today || '').slice(0, 10), t0 = Date.parse(T), sum = f => ms.reduce((t, x) => t + (Number(f(x.M)) || 0), 0), with_ = f => ms.filter(x => { try { return !!f(x.M); } catch (e) { return false; } });
  let fq = ''; try { const f = bkFq(T); fq = 'FY' + String(f.fy).slice(-2) + ' Q' + f.q; } catch (e) { /* none */ }
  const M = { A: 'portfolio', T, t0, name: prsScopeName(sc), fq, subs: 0, bad: {}, port: { n: ms.length, sc, ms } };
  const merge = (xs, kf, vf) => { const m = new Map(); xs.forEach(x => { const k = kf(x); m.set(k, (m.get(k) || 0) + vf(x)); }); return m; };
  let L = with_(m => m.bk);
  if (L.length) { const mix = merge(L.flatMap(x => x.M.bk.mix || []), p => p.k, p => p.v);
    M.bk = { v: sum(m => m.bk && m.bk.v), pv: sum(m => m.bk && m.bk.pv), n: sum(m => m.bk && m.bk.n), mix: [...mix].map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v) }; }
  L = with_(m => m.pipe); if (L.length) M.pipe = { v: sum(m => m.pipe && m.pipe.v), n: sum(m => m.pipe && m.pipe.n), growth: sum(m => m.pipe && m.pipe.growth), ren: sum(m => m.pipe && m.pipe.ren) };
  L = with_(m => m.ltv); if (L.length) { M.ltv = { total: sum(m => m.ltv && m.ltv.total), realised: sum(m => m.ltv && m.ltv.realised), contracted: sum(m => m.ltv && m.ltv.contracted), expected: sum(m => m.ltv && m.ltv.expected) }; M.port.nLtv = L.length; }
  L = with_(m => m.rn);
  if (L.length) { const g = k => ({ k, n: sum(m => m.rn && (m.rn.next.find(x => x.k === k) || {}).n), v: sum(m => m.rn && (m.rn.next.find(x => x.k === k) || {}).v) }), o = k => ({ k, n: sum(m => m.rn && m.rn[k].n), v: sum(m => m.rn && m.rn[k].v) });
    const ren = o('ren'), lost = o('lost'), over = o('over'), eol = o('eol'), dec = ren.n + lost.n + over.n;
    M.rn = { nNext: sum(m => m.rn && m.rn.nNext), vNext: sum(m => m.rn && m.rn.vNext), next: ['Not started', 'Quote in progress', 'Quote delivered', 'Not available to renew'].map(g), n90: sum(m => m.rn && m.rn.n90), v90: sum(m => m.rn && m.rn.v90),
      ren, lost, over, eol, dec, rate: dec ? ren.n / dec : null, ontime: sum(m => m.rn && m.rn.ontime), qs: [], big: null }; }
  L = with_(m => m.pr && m.pr.list > 0);
  if (L.length) { const list = sum(m => m.pr && m.pr.list), net = sum(m => m.pr && m.pr.net); M.pr = { list, net, share: list ? (list - net) / list * 100 : null, disc: { share: list ? (list - net) / list * 100 : null }, lg: null, tib: null, appr: sum(m => m.pr && m.pr.appr), cells: [] }; }
  L = with_(m => m.wl);
  if (L.length) { const n = sum(m => m.wl && m.wl.n), w = sum(m => m.wl && m.wl.w); M.wl = { n, w, l: sum(m => m.wl && m.wl.l), r: n ? w / n : 0, v: sum(m => m.wl && m.wl.v), wv: sum(m => m.wl && m.wl.wv), lv: sum(m => m.wl && m.wl.lv), bids: L.flatMap(x => x.M.wl.bids).sort((a, b) => a.t - b.t) }; }
  L = with_(m => m.fleet); if (L.length) M.fleet = { n: sum(m => m.fleet && m.fleet.n), by: { ok: sum(m => m.fleet && m.fleet.by.ok), eol: sum(m => m.fleet && m.fleet.by.eol), lapsed: sum(m => m.fleet && m.fleet.by.lapsed) } };
  L = with_(m => m.lc); if (L.length) M.lc = ['n', 'lapsed', 'hw', 'm6', 'y1', 'a12', 'a6', 'hwDue', 'aLap', 'later'].reduce((o, k) => { o[k] = sum(m => m.lc && m.lc[k]); return o; }, { seq: [] });
  L = with_(m => m.cp && m.cp.rep);
  if (L.length) { const usable = sum(m => m.cp && m.cp.usable), used = sum(m => m.cp && m.cp.used);
    M.cp = { n: sum(m => m.cp && m.cp.n), rep: sum(m => m.cp && m.cp.rep), dark: sum(m => m.cp && m.cp.dark), sites: sum(m => m.cp && m.cp.sites), raw: sum(m => m.cp && m.cp.raw), usable, used, fill: usable ? used / usable * 100 : null,
      n80: sum(m => m.cp && m.cp.n80), n90: sum(m => m.cp && m.cp.n90), grow: sum(m => m.cp && m.cp.grow), bands: ['lo', 'mid', 'hi', 'top'].map((k, i) => ({ k, l: ['Under 60%', '60 to 79%', '80 to 89%', '90% or more'][i], n: sum(m => m.cp && (m.cp.bands.find(b => b.k === k) || {}).n) })) }; }
  const side = k => { const xs = ms.map(x => x.M.rel && x.M.rel[k]).filter(Boolean); if (!xs.length) return null; const s = f => xs.reduce((t, x) => t + (x[f] || 0), 0); return { U: s('U'), kept: s('kept'), close: s('close'), miss: s('miss'), unk: s('unk'), upS: null, dark: s('dark') }; };
  const sub = side('sub'), own = side('own'); if (sub || own) M.rel = { sub, own };
  L = with_(m => m.svc); if (L.length) M.svc = { esc: L.flatMap(x => x.M.svc.esc.map(e => Object.assign({ a: x.name }, e))).sort((a, b) => b.days - a.days), sev1: sum(m => m.svc && m.svc.sev1), total: sum(m => m.svc && m.svc.total), cases: sum(m => m.svc && m.svc.cases), open: sum(m => m.svc && m.svc.open) };
  L = with_(m => m.cs);
  if (L.length) { const nS = sum(m => m.cs && m.cs.nS); M.cs = { op: sum(m => m.cs && m.cs.op), cl: sum(m => m.cs && m.cs.cl), open: sum(m => m.cs && m.cs.open), nS, hi: sum(m => m.cs && m.cs.hi), csat: nS ? sum(m => m.cs && m.cs.csat != null ? m.cs.csat * m.cs.nS : 0) / nS : null }; }
  const hs = ms.filter(x => x.M.health).map(x => x.M.health.score).sort((a, b) => a - b);
  if (hs.length) M.health = { score: hs[Math.floor(hs.length / 2)], n: hs.length, good: hs.filter(s => s >= 70).length, warn: hs.filter(s => s >= 55 && s < 70).length, bad: hs.filter(s => s < 55).length };
  M.thin = { unkLic: M.rel && M.rel.sub ? M.rel.sub.unk : 0, darkSub: M.rel && M.rel.sub ? M.rel.sub.dark : 0, darkOwn: M.rel && M.rel.own ? M.rel.own.dark : 0, mocked: (D.meta.mocked_registers || []).slice() };
  M.port.rows = ms.map(x => ({ id: x.id, name: x.name, where: [x.a.theatre && x.a.theatre !== 'Multiple' ? x.a.theatre : null, x.a.region && !/sub accounts|—/.test(x.a.region) ? x.a.region : (x.a.level === 'parent' ? (x.M.subs ? prsPl(x.M.subs, 'sub-account') : null) : null)].filter(Boolean).join(' · '),
    h: x.M.health ? x.M.health.score : null, bk: x.M.bk ? x.M.bk.v : 0, pipe: x.M.pipe ? x.M.pipe.v : 0, rn: x.M.rn ? x.M.rn.vNext : 0, arr: x.M.fleet ? x.M.fleet.n : 0, esc: x.M.svc ? x.M.svc.esc.length : 0 }))
    .sort((a, b) => b.bk - a.bk || b.arr - a.arr);
  return M;
}
/* the account that contributes most to a panel's figure, said once on a portfolio's chapter slide */
function prsPortTop(M, f, fmt) {
  if (!M.port || !M.port.rows.length) return null;
  const r = M.port.rows.slice().sort((a, b) => f(b) - f(a))[0];
  return r && f(r) > 0 ? 'Largest: ' + r.name + ', ' + fmt(f(r)) : null;
}

/* ── The portfolio's overview: prsPortOverview, with the portfolio's other slides (r5_pm_pt.js, R5-92) ─────────────────── */
function prsHealthC(s) { return s == null ? '#D3CCBF' : s >= 70 ? PRS_C.good : s >= 55 ? PRS_C.warn : PRS_C.bad; }
/* R5-91: The accounts (a table by bookings) gave way to the portfolio's own slides (r5_pm_pt.js); R5-92 dropped Account by account */

/* ── The cover: the brand, the review, who it is for, and the agenda ───────────────────────────────────────────────────── */
const PRS_MARK = '<svg viewBox="0 0 64 64" fill="none" stroke="#FCFCFB" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#FF7023" stroke="none"/><path d="M19 36 C19 27, 25 22, 32 22 C39 22, 45 27, 45 36 C45 42, 39 46, 32 46 C25 46, 19 42, 19 36 Z"/><circle cx="27" cy="19" r="2.2" fill="#FCFCFB" stroke="none"/><circle cx="37" cy="19" r="2.2" fill="#FCFCFB" stroke="none"/><path d="M19 32 C14 31, 11 26, 13 20"/><path d="M45 32 C50 31, 53 26, 51 20"/></svg>';
/* the lockup: Sentinel's own mark (the product header's), Sentinel · Everpure, and the team that built it */
function prsLockup(cls, team) {
  const m = prsE('i', 'prs-mk-i'); m.innerHTML = PRS_MARK;
  return prsE('span', 'prs-mk2' + (cls ? ' ' + cls : ''), [m, prsE('b', null, 'Sentinel'), prsE('span', null, '· Everpure'), team ? prsE('em', null, 'Data & Analytics') : null]);
}
(() => {
  const cv = PRS_EX.find(e => e.id === 'cover'), base = cv.build;
  cv.build = function (M, X) {
    const rev = typeof prsRevOf === 'function' ? prsRevOf(PRS.recipe) : null, role = prsRole(X.role), node = prsE('div', 'prs-cover prs-cv2');
    /* the hero: the account's estate, a mark an array; a portfolio's estate, a mark an array, each account its colour (R5-92) */
    if (M.port) { const c = prsPtCover(M, X); if (c) node.append(c); }
    else { const b = base.call(this, M, X); const fld = b && b.raw ? b.raw.querySelector('.prs-cv-field') : null; if (fld) node.append(fld); }
    /* the agenda: the chapters this review plays, where each starts */
    const seq = (PRS.seq && PRS.seq.length ? PRS.seq : []), ag = PRS_CH.map(C => { const j = seq.findIndex(d => PRS_CHOF[d.ex.id] === C.k && d.ex.id !== 'cover'); return j >= 0 ? { C, j } : null; }).filter(Boolean);
    const agenda = ag.length && !X.thumb ? prsE('ol', 'prs-cv2-ag prs-r', ag.map(a => prsE('li', null, [prsE('i', null, String(a.C.i).padStart(2, '0')), prsE('b', null, a.C.n), prsE('span', null, a.C.k === 'ov' && M.port ? 'The portfolio and where to look' : a.C.d), prsE('em', null, String(a.j + 1).padStart(2, '0'))])), { style: '--i:5' }) : null;
    const pn = PRS.person && PRS.person.name ? PRS.person.name : null;
    node.append(prsE('div', 'prs-cv-txt prs-cv2-txt', [
      prsE('p', 'prs-eb prs-r', (typeof prsDeckTitle === 'function' && PRS.pick ? prsDeckTitle() : rev ? rev.n : 'Account review') + (M.fq ? ' · ' + M.fq : ''), { style: '--i:0' }),
      prsE('h1', 'prs-cv-h prs-r', M.name, { style: '--i:1' }),
      prsE('p', 'prs-cv-s prs-r', 'Presented by ' + (pn ? pn + ', ' : '') + role.tn + ' · ' + role.n, { style: '--i:2' }),
      prsE('p', 'prs-cv-a prs-r', (M.port ? prsPl(M.port.n, 'account') + ' · ' : M.subs ? prsPl(M.subs, 'sub-account') + ' · ' : '') + 'Registers as of ' + prsDay(M.T, true) + ' · Internal · Confidential', { style: '--i:3' }),
      agenda]));
    node.append(prsE('div', 'prs-cv2-brand prs-r', [prsLockup('prs-mk2-l', false), prsE('span', 'prs-cv2-by', ['Prepared by ', prsE('b', null, 'Data & Analytics')])], { style: '--i:6' }));
    return { raw: node, title: 'Cover', src: 'Sentinel registers as of ' + prsDay(M.T, true),
      notes: { read: M.port ? 'The portfolio, who presents it and the date the registers stand at. The mosaic is the portfolio’s estate, a mark an array, each account in its own colour (its bookings where the role does not open the estate); the agenda lists the chapters and where each starts.' : 'The account, the review, who presents it and the date the registers stand at. The mosaic is the installed base, a mark an array; the agenda lists the chapters and where each starts.',
        leaves: 'Nothing outside the chosen profile appears on the cover.', from: 'Systems and accounts registers' } };
  };
})();

/* ── The prebuilt reviews: which chapters, at which depth ──────────────────────────────────────────────────────────────── */
const PRS_REV = [
  { id: 'brief', n: 'Executive brief', d: 'Every area in one slide each: the account in minutes, for leadership and the board.', depth: 'brief', ch: ['fin', 'deals', 'ib', 'svc'], roles: ['sales.ld', 'cx.ld', 'tech.ld', 'fin.ld', 'ops.ld'] },
  { id: 'qbr', n: 'Quarterly business review', d: 'Every area and every tab, in Sentinel’s own order.', depth: 'full', ch: ['fin', 'deals', 'ib', 'svc'], roles: ['sales.dm', 'sales.ae', 'cx.mgr'] },
  { id: 'comm', n: 'Commercial review', d: 'Finance and Deals: what was booked, what renews, what is open and how it is priced.', depth: 'full', ch: ['fin', 'deals'], roles: ['fin.an', 'fin.mgr'] },
  { id: 'estate', n: 'Install base and service', d: 'The estate and how it is served: fleet, lifecycle, capacity, reliability and cases.', depth: 'full', ch: ['ib', 'svc'], roles: ['tech.se', 'tech.mgr', 'ops.an', 'cx.csm'] },
  { id: 'renew', n: 'Renewal readiness', d: 'What comes due and what stands behind it: renewals, pipeline, lifecycle and fleet.', depth: 'full', ch: ['fin', 'deals', 'ib'], tabs: ['rn', 'pipe', 'lc', 'fleet'], roles: ['ops.mgr', 'ops.ld'] }
];
const prsRevOf = id => PRS_REV.find(r => r.id === id) || PRS_REV[0];
const prsRevFor = role => PRS_REV.find(r => r.roles.indexOf(role) >= 0) || PRS_REV[0];
/* the slides a review plays, in order, before access: the cover and the close are added by the deck */
function prsRevIds(rev, depth, port) {
  const ids = ['ov'];
  if (port) ids.push('p-book', 'p-look');
  else if (depth === 'full') ids.push('since', 'health');
  rev.ch.forEach(k => { ids.push('ch-' + k); if (depth === 'full') PRS_CH.find(c => c.k === k).ids.filter(id => !rev.tabs || rev.tabs.indexOf(id) >= 0).forEach(id => ids.push(id)); });
  return ids;
}
function prsApplyRev() {
  const rev = prsRevOf(PRS.recipe), ids = prsRevIds(rev, PRS.depth, !!(PRS.M && PRS.M.port));
  PRS.sel = new Set(ids); PRS.order = ids.slice(); PRS.custom = true; PRS.seeded = true;
}

/* ── The order of the registry: Sentinel's ────────────────────────────────────────────────────────────────────────────── */
(() => {
  const ord = ['cover', 'ov', 'since', 'health', 'ch-fin', 'ltv', 'bk', 'rn', 'ch-deals', 'pipe', 'pr', 'wl', 'ch-ib', 'fleet', 'lc', 'cp', 'rel', 'ch-svc', 'svc', 'close'];
  PRS_EX.sort((a, b) => ord.indexOf(a.id) - ord.indexOf(b.id));
  PRS_EX.forEach(e => { if (!e.ch) e.ch = PRS_CHOF[e.id] || null; });
})();
