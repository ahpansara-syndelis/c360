/* ══ Round 5 (R5-86, draft) · Present v2: the studio ═══════════════════════════════════════════════════════════════════
   Ankur, 29 Nov: "any person who has logged in ... a presentation mode ... the highest level will have all access, account owners
   might not have access to margin, technical leaders only install base and service ... they can bring it to their meetings, quarterly
   business reviews, internal team review, even with the customer". Then, 30 Nov: "we will set people for their roles: a drop down of
   teams CX, Sales, Tech, Finance, Ops, then under each team roles like manager, account executive, leadership ... on the first screen
   the metrics they have access to, and an option to choose other metrics from a list or request access ... two modes: a prebuilt
   presentation and build your own ... then share with the team, tag team members".
   The shape (D-R88, proposed): a PERSONA (a team and a role: fifteen of them) decides what a person may open: six classes of data
   (bookings and pipeline, discount, margin-derived value, forecast and commit, install base, service) and the renewals slice of the
   first. A METRIC is an exhibit one page registers (r5_pm_ex.js); the first screen shows the ones the persona may open, as cards to
   choose from, and the rest as a list to request. A REVIEW is a chosen, ordered list of metrics, prebuilt or built; the ROOM decides
   what the audience may see (internal, or a customer preview). A review is shared with people, and a slide can be tagged to one:
   what a person sees of it is decided by THEIR role, never widened by the share.
   Facts, not recommendations (ADR 0013): the titles state what the register says, and nothing else.
   This file: the state, the personas and classes, the model (every figure read from the same helpers the tabs read), access and the deck.
   r5_pm_ex.js: the exhibits. r5_pm_ui.js: open and close, the slide and the stage. r5_pm_fl.js: the studio (the first screen, prebuilt,
   build your own, share, tag). ══ */
const PRS = { open: false, mode: null, role: 'sales.dm', team: 'sales', detected: 'sales.dm', aud: 'internal', sel: new Set(), seeded: false, order: [], custom: false, req: {}, shared: [], title: '', recipe: null, from: 'home',
  idx: 0, notes: false, grid: false, M: null, mkey: '', cache: new Map(), root: null, view: null, deck: [], seq: [], hud: 0, keys: null, lastFocus: null, layer: null, acct: null, people: null, depth: 'brief', person: null, scope: { kind: 'acct' }, pm: null, portTok: 0, pres: false, t0: 0 };
const PRS_CLS = [['bk', 'Bookings and pipeline'], ['px', 'Discount'], ['mg', 'Margin-derived value'], ['fc', 'Forecast and commit'], ['ib', 'Install base'], ['sv', 'Service']];
/* what each persona may open, as the data classes it holds. `ren` is the renewals slice of bookings and pipeline: a persona with it
   and not `bk` sees the pipeline as renewals only. Teams in the order Ankur named them; three roles each. A starting proposal from his
   examples (an account owner has no margin; a technical role has install base and service, no bookings and pipeline), not policy:
   the RBAC track (tasks 6.1 to 6.3) owns the real answer. `dflt` is the review a persona starts from. */
const prsH = s => { const o = { bk: 0, px: 0, mg: 0, fc: 0, ib: 0, sv: 0, ren: 0 }; s.split(',').forEach(k => { if (k) o[k] = 1; }); return o; };
const PRS_TEAMS = [
  { k: 'cx', n: 'CX', d: 'Customer success and support', roles: [
    { k: 'cx.csm', s: 'CSM', n: 'Customer success manager', has: prsH('ib,sv,ren'), dflt: 'since,health,svc,rel,fleet,pipe' },
    { k: 'cx.mgr', s: 'CXM', n: 'CX manager', has: prsH('bk,ib,sv,ren'), dflt: 'since,health,svc,rel,bk,pipe' },
    { k: 'cx.ld', s: 'CXL', n: 'CX leadership', has: prsH('bk,ib,sv,ren'), dflt: 'health,svc,rel,bk,fleet' }] },
  { k: 'sales', n: 'Sales', d: 'Accounts, districts and theatres', roles: [
    { k: 'sales.ae', s: 'AE', n: 'Account executive', has: prsH('bk,px,fc,ren,ib,sv'), dflt: 'since,health,bk,pipe,fleet,svc' },
    { k: 'sales.dm', s: 'DM', n: 'District manager', has: prsH('bk,px,fc,ren,ib,sv'), dflt: 'since,health,bk,pipe,svc' },
    { k: 'sales.ld', s: 'SL', n: 'Sales leadership', has: prsH('bk,px,mg,fc,ren,ib,sv'), dflt: 'health,bk,pipe,ltv,fleet' }] },
  { k: 'tech', n: 'Tech', d: 'Systems engineering', roles: [
    { k: 'tech.se', s: 'SE', n: 'Systems engineer', has: prsH('ib,sv'), dflt: 'since,fleet,rel,svc' },
    { k: 'tech.mgr', s: 'TM', n: 'Technical manager', has: prsH('ib,sv,ren'), dflt: 'since,health,fleet,rel,svc' },
    { k: 'tech.ld', s: 'TL', n: 'Tech leadership', has: prsH('ib,sv,ren'), dflt: 'health,fleet,rel,svc,pipe' }] },
  { k: 'fin', n: 'Finance', d: 'Commercial finance', roles: [
    { k: 'fin.an', s: 'FA', n: 'Finance analyst', has: prsH('bk,px,ren'), dflt: 'since,health,bk,pipe' },
    { k: 'fin.mgr', s: 'FM', n: 'Finance manager', has: prsH('bk,px,mg,ren'), dflt: 'health,bk,pipe,ltv' },
    { k: 'fin.ld', s: 'FL', n: 'Finance leadership', has: prsH('bk,px,mg,fc,ren,ib,sv'), dflt: 'health,bk,pipe,ltv' }] },
  { k: 'ops', n: 'Ops', d: 'Operations and renewals', roles: [
    { k: 'ops.an', s: 'OA', n: 'Operations analyst', has: prsH('ib,ren'), dflt: 'since,pipe,fleet,rel' },
    { k: 'ops.mgr', s: 'OM', n: 'Operations manager', has: prsH('ib,sv,ren'), dflt: 'since,pipe,fleet,rel,svc' },
    { k: 'ops.ld', s: 'OL', n: 'Operations leadership', has: prsH('bk,ib,sv,ren'), dflt: 'health,bk,pipe,fleet,rel,svc' }] }
];
const PRS_ROLES = PRS_TEAMS.flatMap(t => t.roles.map(r => Object.assign({}, r, { team: t.k, tn: t.n, full: t.n + ' · ' + r.n, dflt: r.dflt.split(',') })));
const PRS_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const PRS_EX = [];   /* the registry, in deck order: r5_pm_ex.js fills it */
const prsRole = k => PRS_ROLES.find(r => r.k === k) || PRS_ROLES.find(r => r.k === 'sales.dm');
const prsReduced = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]still\b/.test(location.search); } catch (e) { return false; } };
const prsDay = (iso, yr) => { const d = new Date(String(iso).slice(0, 10) + 'T00:00:00Z'); return isNaN(d) ? String(iso) : d.getUTCDate() + ' ' + PRS_MON[d.getUTCMonth()] + (yr ? ' ' + d.getUTCFullYear() : ''); };
const prsMon = iso => { const d = new Date(String(iso).slice(0, 10) + 'T00:00:00Z'); return isNaN(d) ? String(iso) : PRS_MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); };
const prsN = v => (typeof fmtNum === 'function' ? fmtNum(Math.round(v)) : String(Math.round(v)));
const prsM = v => { const a = Math.abs(v); return (v < 0 ? '−' : '') + '$' + (a >= 1e9 ? (a / 1e9).toFixed(2).replace(/0$/, '') + 'B' : a >= 1e6 ? (a / 1e6).toFixed(1) + 'M' : a >= 1e3 ? Math.round(a / 1e3) + 'K' : Math.round(a)); };
const prsP = v => (v > 0 && v < .01 ? '<1%' : Math.round(v * 100) + '%');
const prsPl = (n, one, many) => prsN(n) + ' ' + (n === 1 ? one : (many || one + 's'));
function prsE(tag, cls, kids, attrs) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (attrs) for (const k in attrs) { if (attrs[k] != null && attrs[k] !== false) n.setAttribute(k, attrs[k] === true ? '' : attrs[k]); }
  (Array.isArray(kids) ? kids : kids == null ? [] : [kids]).forEach(c => { if (c != null && c !== false) n.append(c instanceof Node ? c : document.createTextNode(String(c))); });
  return n;
}
const prsSvg = (tag, attrs, kids) => {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  if (attrs) for (const k in attrs) { if (attrs[k] != null) n.setAttribute(k, attrs[k]); }
  (kids || []).forEach(c => n.append(c));
  return n;
};

/* ── The model: every figure from the helper its own tab reads, once per account and as-of date ───────────────────── */
function prsModel(A) {
  const T = String(D.meta.today || '').slice(0, 10), t0 = Date.parse(T), DAY = 864e5, ISO = ms => new Date(ms).toISOString().slice(0, 10);
  const acc = IX.accounts.get(A) || {}, sc = { id: A, level: 'account', narrowed: false };
  let subs = 0; try { subs = isParent(A) ? subsOf(A).length : 0; } catch (e) { /* none */ }
  let fq = ''; try { const f = bkFq(T); fq = 'FY' + String(f.fy).slice(-2) + ' Q' + f.q; } catch (e) { /* none */ }
  const M = { A, T, t0, name: acc.name || A, fq, subs, bad: {} };
  const part = (k, f) => { try { M[k] = f(); } catch (e) { M[k] = null; M.bad[k] = String((e && e.message) || e).slice(0, 140); try { c360Err(e, 'present:' + k); } catch (e2) { /* none */ } } };

  /* the week (the Overview's "since" block and Ask's get_delta read the same window) */
  part('since', () => {
    const since = hmSince(), nd = Math.max(1, Math.round((t0 - Date.parse(since)) / DAY)), d = askRunTool('get_delta', { days: nd });
    const sys = forAccount('systems', A), lim = ISO(t0 + 90 * DAY), cs = forAccount('cases', A), days = [];
    for (let i = 0; i <= nd; i++) {
      const day = ISO(Date.parse(since) + i * DAY);
      days.push({ day, o: cs.filter(c => String(c.created).slice(0, 10) === day).length, c: cs.filter(c => c.closed && String(c.closed).slice(0, 10) === day).length });
    }
    const out = { since, opened: d.cases_opened || 0, closed: d.cases_closed || 0, moved: d.deals_moved || 0, talks: d.conversations || 0, esc: d.escalations_open || 0, days,
      lapsed: sys.filter(x => x.contract_end && String(x.contract_end) >= since && String(x.contract_end) < T).length,
      ren90: sys.filter(x => x.contract_end && String(x.contract_end) >= T && String(x.contract_end) <= lim).length };
    return (out.opened || out.closed || out.esc || out.lapsed || out.ren90) ? out : null;
  });

  /* health: the Overview's own model, its six dimensions and its history */
  part('health', () => {
    const H = modelFor(A), dims = H.dims || {}, score = (H.comp || {}).score;
    if (score == null) return null;
    const hist = healthHistory(A).filter(p => p.score != null);
    const ops = D.accounts.filter(a => a.level !== 'parent'), all = ops.map(a => (modelFor(a.id).comp || {}).score).filter(x => x != null);
    const dm = AH_DIMS.map(k => ({ k, s: dims[k] && dims[k].score != null ? Math.round(dims[k].score) : null, fails: dims[k] ? ahFails(dims[k]).map(t => t.label) : [], n: dims[k] ? (dims[k].checks || dims[k].tests || []).length : 0 }));
    return { score: Math.round(score), evaluable: (H.comp || {}).evaluable || dm.reduce((t, d) => t + d.n, 0), first: hist[0] || null, last: hist[hist.length - 1] || null,
      yr: hist.length > 12 ? hist[hist.length - 13] : null, months: hist.length,
      pct: all.length ? Math.round(all.filter(x => x < score).length / all.length * 100) : null, of: all.length, book: all.map(x => Math.round(x)), dims: dm, fails: dm.reduce((t, d) => t + d.fails.length, 0) };
  });

  /* bookings: the Bookings tab's own records (thinned and synced to the Deals tab as that tab does), the last twelve months against the twelve before.
     Net, by product line as the tab reports it (hardware line of the model); the discount is the register's own */
  part('bk', () => {
    let rows = forAccount('bookings', A);
    if (typeof R3BK !== 'undefined' && R3BK.sync && typeof r3BkSync === 'function') rows = r3BkSync(A, rows);
    if (typeof r3BkThin === 'function') rows = r3BkThin(A, rows);
    const BM = r3BkModel(A, rows), all = BM.all, to = BM.T0, from = BM.win.from12, d0 = new Date(from); d0.setUTCMonth(d0.getUTCMonth() - 12);
    const pf = d0.getTime(), cur = all.filter(r => r.t >= from && r.t <= to), prev = all.filter(r => r.t >= pf && r.t < from);
    if (!cur.length) return null;
    const sumv = xs => xs.reduce((t, r) => t + r.v, 0), mix = xs => { const g = new Map(); xs.forEach(r => { const k = r3BkPl(r.mdl); g.set(k, (g.get(k) || 0) + r.v); });
      return [...g].map(([k, v]) => ({ k, v })).filter(x => x.v > 0).sort((a, b) => b.v - a.v); };
    const disc = cur.map(r => r.disc).filter(x => x != null && isFinite(x)).sort((a, b) => a - b), big = cur.slice().sort((a, b) => b.v - a.v)[0];
    return { n: cur.length, v: sumv(cur), pn: prev.length, pv: sumv(prev), mix: mix(cur), pmix: mix(prev), med: disc.length ? disc[Math.floor(disc.length / 2)] : null, from, to,
      big: big ? { v: big.v, day: big.day, mdl: big.mdl } : null };
  });

  /* pipeline: the Deals tab's own model, its five figures, and its five largest open deals */
  part('pipe', () => {
    if (typeof pl4Group === 'function' && !pl4Group(A)) return null;      /* an account with no deals on file: the Deals tab's own guard */
    const P = pl4Model(A);
    if (!P || !P.k1 || !P.k1.n) return null;
    const nx = P.k5 && P.k5.next, SN = (typeof PL4_DATA !== 'undefined' && PL4_DATA.stageNames) || [];
    return { v: P.k1.v, n: P.k1.n, growth: P.k1.growth, ren: P.k1.ren, start: P.k1.start, ratio: P.k1.ratio, fy: P.curFY, few: !!P.few,
      adv: P.k2, qual: P.k3, conv: P.k4, rsh: P.k5, next: nx ? { n: pl4Short(nx.n), v: nx.v, cl: nx.cl } : null,
      deals: P.open.slice().sort((a, b) => b.v - a.v).slice(0, 5).map(x => ({ n: pl4Short(x.n), v: x.v, sg: x.sg, st: SN[x.sg - 1] || '', cl: x.cl, k: x.k, kind: PL4_KIND[x.k] || '', warn: !!x.warn })),
      rdeals: P.open.filter(x => x.k === 'ren').sort((a, b) => a.clT - b.clT).slice(0, 5).map(x => ({ n: pl4Short(x.n), v: x.v, sg: x.sg, st: SN[x.sg - 1] || '', cl: x.cl, k: x.k, kind: PL4_KIND[x.k] || '', warn: !!x.warn })) };
  });

  /* lifetime value: the Overview's own, its rank in the book (the same arithmetic, so the same rank), and the costs and rates it is modelled from:
     none of it is booked anywhere */
  part('ltv', () => {
    const lv = lifetimeValue(A), ops = D.accounts.filter(a => a.level !== 'parent');
    if (!(lv && lv.total > 0)) return null;
    const all = ops.map(a => { try { return lifetimeValue(a.id).total; } catch (e) { return null; } }).filter(x => x != null);
    let pb = null; try { pb = ((netValueSeries(A) || {}).rows || []).find(r => Number(r.net) >= 0) || null; } catch (e) { /* none */ }
    const t = typeof tcoInputs === 'function' ? tcoInputs() : {};
    return { total: lv.total, revenue: lv.revenue, realised: lv.realised, contracted: lv.contracted, expected: lv.expected, cogs: lv.cogs, cac: lv.cac, crc: lv.crc, oh: lv.oh,
      rank: all.filter(x => x > lv.total).length + 1, of: all.length + 1, pb: pb ? (pb.label || 'FY' + String(pb.fy).slice(-2)) : null,
      renRate: lv.renewalRate, winRate: lv.winRate, winN: forAccount('win_loss', A).length, rates: { gm: t.grossMargin, acq: t.acquisitionRate, ret: t.retentionRate, oh: t.overheadRate } };
  });

  /* the fleet: Install base › Fleet's own records, one status each */
  part('fleet', () => {
    const F = r3flModel(sc), by = { ok: 0, eol: 0, lapsed: 0 };
    F.recs.forEach(r => { by[r.st] = (by[r.st] || 0) + 1; });
    if (!F.recs.length) return null;
    const ages = F.recs.map(r => r.age).filter(x => x != null).sort((a, b) => a - b);
    return { n: F.recs.length, by, order: F.recs.map(r => r.st).sort((a, b) => R3FL_ORD[a] - R3FL_ORD[b]), seq: F.recs.map(r => r.st), med: ages.length ? ages[Math.floor(ages.length / 2)] : null,
      max: ages.length ? ages[ages.length - 1] : null, dark: F.recs.filter(r => r.dark).length };
  });

  /* reliability: Install base > Reliability's own units, both fleets, one state a unit for the year (a licence a unit on the subscription side, an array
     on the owned): the same arithmetic as the tab's five figures (r3rlKpis) */
  part('rel', () => {
    const R = r3rlModel(sc), side = k => {
      const m = R[k], US = m.units, rows = US.flatMap(u => u.rows), U = US.length, N = rows.length;
      if (!U) return null;
      const cls = u => (u.st.some(v => v === 2) ? 'miss' : u.unk ? 'unk' : u.st.some(v => v === 1) ? 'close' : 'kept');
      const units = US.map(cls), cnt = c => units.filter(x => x === c).length, miss = cnt('miss'), unk = cnt('unk'), close = cnt('close'), kept = cnt('kept') + close;
      const lost = rows.reduce((t, r) => t + (R.lost.get(r.id) || 0), 0), up = N ? 1 - lost / (N * R.win) : 1;
      return { U, N, miss, unk, close, kept, lost: Math.round(lost), up, nines: -Math.log10(Math.max(1e-12, 1 - up)),
        upS: lost ? (Math.floor(up * 1e6) / 1e4).toFixed(4) + '%' : '100%', hit: rows.filter(r => R.lost.get(r.id)).length,
        pur: rows.filter(r => r.pur === 'Outside support').length, dark: rows.filter(r => r.rep !== 'Reporting').length, smOff: rows.filter(r => r.sm === 'Off').length, units };
    };
    const sub = side('sub'), own = side('own');
    return (sub || own) ? { sub, own } : null;
  });

  /* service: the open escalations, by how long each has been open, and the case book behind them */
  part('svc', () => {
    const E = forAccount('escalations', A), cs = forAccount('cases', A);
    const esc = E.filter(e => !e.closed).map(e => ({ lv: e.level, days: Math.max(0, Math.round((t0 - Date.parse(e.opened)) / DAY)), s: e.summary })).sort((a, b) => b.days - a.days);
    const sev1 = cs.filter(c => !c.closed && c.severity === 'Sev 1').length;
    return (esc.length || sev1) ? { esc, sev1, total: E.length, cases: cs.length, open: cs.filter(c => !c.closed).length } : null;
  });

  /* Sentinel's other tabs and the company (r5_pm_ch.js) */
  if (typeof prsModelX === 'function') prsModelX(M, A, sc, part);

  /* what the review cannot see: read from the same registers, so the closing exhibit is as true as the others */
  M.thin = { unkLic: M.rel && M.rel.sub ? M.rel.sub.unk : 0, darkSub: M.rel && M.rel.sub ? M.rel.sub.dark : 0, darkOwn: M.rel && M.rel.own ? M.rel.own.dark : 0, mocked: (D.meta.mocked_registers || []).slice() };
  return M;
}
function prsEnsure() {
  if (PRS.M && PRS.M.port && PRS.scope && PRS.scope.kind !== 'acct') return PRS.M;   /* a portfolio is read by prsPortLoad */
  const A = state.accountId, key = A + '|' + (D.meta.today || '');
  if (PRS.M && PRS.mkey === key) return PRS.M;
  PRS.M = prsModel(A); PRS.mkey = key; PRS.cache.clear();
  return PRS.M;
}
/* ── Access and the deck: for a persona and a room, what each metric is ────────────────────────────────────────────── */
/* a request is kept per persona and metric: pending until the approver answers, then ok. An approved metric lifts the classes it needs
   for ITS slide only, so approving Bookings does not open the Pipeline */
const prsReq = (role, id) => PRS.req[role + '|' + id] || null;
const prsGranted = (role, id) => { const q = prsReq(role, id); return !!(q && q.st === 'ok'); };
function prsHasFor(role, ex) {
  const has = Object.assign({}, prsRole(role).has);
  if (ex && prsGranted(role, ex.id)) (ex.need || []).forEach(c => { has[c] = 1; });
  return has;
}
function prsAccess(ex, has) {
  if (!ex.need || !ex.need.length) return 'full';
  if (ex.need.every(c => has[c])) return 'full';
  if (ex.alt && ex.alt.every(c => has[c])) return 'part';
  return 'none';
}
function prsWhy(ex, has) {
  const miss = (ex.need || []).filter(c => !has[c]).map(c => (PRS_CLS.find(x => x[0] === c) || [c, c])[1].toLowerCase());
  return 'Outside your profile' + (miss.length ? ': ' + miss.join(' and ') : '');
}
/* the access of one persona to every tab (a metric is a tab with a data class: not the cover, the closing slide, the Overview or a chapter): open (yours), pending (asked for), or locked */
function prsAcc(role) {
  return PRS_EX.filter(e => !e.fixed && e.need && e.need.length).map(ex => {
    const a = prsAccess(ex, prsHasFor(role, ex)), q = prsReq(role, ex.id);
    return { ex, st: a !== 'none' ? 'yours' : q && q.st === 'pending' ? 'pending' : 'locked', form: a };
  });
}
/* one entry per exhibit: st in (it plays), out (not in this review), locked (outside the persona), hidden (not for a customer),
   none (the register has too little on this account). Access is read first, so a locked metric says nothing about its data. */
function prsDeck(M, role, aud, sel) {
  sel = sel || PRS.sel;
  return PRS_EX.map(ex => {
    const has = prsHasFor(role, ex), d = { ex, st: 'in', why: '', form: 'full', ask: null }, a = prsAccess(ex, has);
    if (a === 'none') { d.st = 'locked'; d.why = prsWhy(ex, has); const q = prsReq(role, ex.id); d.ask = q ? q.st : null; return d; }
    if (ex.key && !M[ex.key]) { d.st = 'none'; d.why = M.bad[ex.key] ? 'Could not be read' : 'Too little on file for this account'; return d; }
    d.form = a;
    if (a === 'part' && ex.partOk && !ex.partOk(M)) { d.st = 'none'; d.why = 'Nothing of this kind on file for this account'; return d; }
    if (aud === 'customer' && !ex.cust) { d.st = 'hidden'; d.why = 'Internal only: not shown to a customer'; return d; }
    if (!ex.fixed && !sel.has(ex.id)) { d.st = 'out'; d.why = 'Not in this review'; }
    /* a chapter whose every tab is outside the persona, or a portfolio slide outside a portfolio, does not play */
    if (ex.kind === 'portfolio' && !M.port) { d.st = 'none'; d.why = 'A portfolio slide'; }
    if (ex.kind === 'chapter' && typeof PRS_CH !== 'undefined') {
      const C = PRS_CH.find(c => c.k === ex.ch), open = C ? C.ids.filter(id => { const e2 = prsExOf(id); return e2 && prsAccess(e2, prsHasFor(role, e2)) !== 'none'; }) : [];
      const data = open.filter(id => { const e2 = prsExOf(id); return !e2.key || M[e2.key] || (id === 'svc' && M.cs); });
      if (C && !open.length) { d.st = 'locked'; d.why = 'Every tab in ' + C.n + ' is outside this profile'; }
      else if (C && !data.length) { d.st = 'none'; d.why = 'Nothing in ' + C.n + ' on file for this account'; }
      /* R5-90: for a customer, an area plays only the metrics marked for a customer; an area with none of them chosen is left out */
      else if (C && aud === 'customer' && d.st === 'in' && !C.ids.some(id => { const e2 = prsExOf(id); return e2 && e2.cust && (PRS.pick && PRS.pick.size ? PRS.pick.has(id) : sel.has(id)) && open.indexOf(id) >= 0; })) { d.st = 'hidden'; d.why = 'Nothing in ' + C.n + ' is shown to a customer'; }
    }
    return d;
  });
}
/* the play order: the cover first, the closing slide last, the chosen metrics between them in the order they were arranged */
function prsPlays(deck, order) {
  order = order || PRS.order;
  const rank = id => (id === 'cover' ? -1 : id === 'close' ? 1e6 : (i => (i < 0 ? 5e5 : i))(order.indexOf(id)));
  return deck.filter(d => d.st === 'in').sort((a, b) => rank(a.ex.id) - rank(b.ex.id));
}
/* what is chosen: a set, and the order it plays in (the page's own order until the person arranges it) */
const prsRegOrder = sel => PRS_EX.filter(e => !e.fixed && sel.has(e.id)).map(e => e.id);
function prsSelSet(ids) { PRS.sel = new Set(ids); PRS.order = prsRegOrder(PRS.sel); PRS.custom = false; PRS.seeded = true; }
function prsSelToggle(id, on) {
  const had = PRS.sel.has(id); if (on == null) on = !had;
  if (on && !had) { PRS.sel.add(id); if (PRS.custom) PRS.order.push(id); else PRS.order = prsRegOrder(PRS.sel); }
  else if (!on && had) { PRS.sel.delete(id); PRS.order = PRS.order.filter(x => x !== id); }
}
/* the persona's own review: its default metrics, as far as it may open them and the register has them */
function prsDefaultSel() {
  const r = prsRole(PRS.role), open = prsDeck(PRS.M, PRS.role, 'internal', new Set()).filter(d => !d.ex.fixed && d.st === 'out').map(d => d.ex.id);
  let ids = r.dflt.filter(id => open.indexOf(id) >= 0);
  if (!ids.length) ids = open;
  prsSelSet(ids);
}
const prsMinutes = n => Math.max(1, Math.round((n + 2) * .75));


/* ── Drawing helpers ──────────────────────────────────────────────────────────────────────────────────────────────── */
/* a field of units: one cell each, grouped (a group is one wipe), colours by group */
function prsField(cells, o) {
  const cols = o.cols, size = o.size, gap = o.gap, pitch = size + gap, rows = Math.ceil(cells.length / cols), W = cols * pitch - gap, H = rows * pitch - gap;
  const svg = prsSvg('svg', { class: 'prs-field', viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img', 'aria-label': o.label || '' });
  const gs = new Map();
  cells.forEach((c, i) => {
    let g = gs.get(c.g); if (!g) { g = prsSvg('g', { 'data-g': c.g, style: `--gd:${(o.groups || []).indexOf(c.g) * 380}ms` }); gs.set(c.g, g); }
    const x = (i % cols) * pitch, y = Math.floor(i / cols) * pitch;
    const r = prsSvg('rect', { x, y, width: size, height: size, rx: o.r != null ? o.r : size * .22, fill: c.c });
    if (c.ring) { r.setAttribute('stroke', c.ring); r.setAttribute('stroke-width', Math.max(1.5, size * .14)); }
    if (o.dly) r.style.setProperty('--dd', Math.round(((i % cols) + Math.floor(i / cols)) * o.dly) + 'ms');
    g.append(r);
  });
  (o.groups || [...gs.keys()]).forEach(k => { if (gs.has(k)) svg.append(gs.get(k)); });
  return svg;
}
const prsKey = items => prsE('ul', 'prs-key', items.map(i => prsE('li', null, [prsE('i', null, null, { style: `background:${i.c}` }), prsE('span', null, i.l), i.t ? prsE('b', null, i.t) : null], { 'data-hl': i.k || null })));
