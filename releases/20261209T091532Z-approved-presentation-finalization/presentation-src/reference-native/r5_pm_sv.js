/* ══ Round 5 (R5-89, draft) · Present: saved presentations, alerts and threads ═════════════════════════════════════════════════
   Ankur, 30 Nov: "give option to save configuration ... so it will be users saved presentation view or start new presentation: first
   time they will select everything, then it will be saved and it will show on top; next time, if they say new, again all steps ... in
   saved configuration, once they start, there will be messages / alerts / notifications on the top right corner: say they set an alert
   if bookings go down, or an opportunity does not close, or for a Sev 1 case; and if they have tagged someone for install base, then
   that thread".
   SAVED: a presentation is its scope, its areas and metrics, its depth, its tags and its alerts, kept for the person signed in (this
   browser, a prototype; the product keeps them on the server). They sit at the top of the welcome: Present or Open; New runs the steps.
   ALERTS: rules a person turns on for a saved presentation, each read from the register its tab reads, and each a fact that holds now
   (the registers stand at one date): bookings fall more than a share, an open deal slips (the Pipeline tab's own flags: its close date
   passed, pushed twice or more, stalled in its stage), a Sev 1 case is open, and more. A rule is offered only for a metric the
   presentation holds and the role may open, so an alert never shows what the role cannot see.
   THREADS: a tag is the start of a thread with the person tagged; a reply is typed here, and a teammate's reply is a labelled prototype.
   The bell at the top right holds them; starting a saved presentation brings its alerts into the corner, then folds them into the bell.
   Nothing is sent anywhere.
   R5-92 (Ankur: "in the messaging, only the threads will be there, alerts you get rid of ... alerts we'll have the second phase"):
   the bell holds threads only; the corner and Ready's Keep it / Tell me when are gone; a presentation is saved from the stage's bar
   (r5_pm_wc.js) and listed on the welcome's Saved presentations. The rules stay: What needs a look reads them for a portfolio, and
   the alerts come back on them in phase 2.
   R5-93 (Ankur: "let's not have this tag and chat functionality, remove that, we will see in future, keep it somewhere"): tags,
   threads and the bell are parked in redesign-real-data/parked/tag-and-threads/ (the sources, a patch to bring them back, the
   screens); a saved presentation keeps its scope, metrics, depth, room and alert rules. ══ */

const PRS_SVK = 'sentinel.present.v1';
const PRS_RULES = [
  { k: 'bk-drop', tab: 'bk', sev: 'bad', dv: 20, opts: [10, 20, 30], t: v => 'Bookings fall by more than ' + v + '%', d: 'The last 12 months against the 12 before' },
  { k: 'deal-slip', tab: 'pipe', sev: 'bad', t: () => 'An open deal slips', d: 'Its close date passes, it is pushed twice or more, or it stalls in its stage' },
  { k: 'sev1', tab: 'svc', sev: 'bad', t: () => 'A Sev 1 case is open', d: 'Any Sev 1 case not yet closed' },
  { k: 'esc-age', tab: 'svc', sev: 'warn', dv: 60, opts: [30, 60, 90], t: v => 'An escalation stays open longer than ' + v + ' days', d: 'Counted from the day it was opened' },
  { k: 'ren-90', tab: 'rn', sev: 'warn', t: () => 'A renewal comes due within 90 days', d: 'Any renewal in the next quarter' },
  { k: 'lc-6', tab: 'lc', sev: 'warn', t: () => 'Support ends within 6 months on an array', d: 'The support term as the Lifecycle tab reads it' },
  { k: 'cp-90', tab: 'cp', sev: 'warn', t: () => 'An array is 90% full or more', d: 'Of the arrays that report their capacity' },
  { k: 'rel-miss', tab: 'rel', sev: 'bad', t: () => 'A license misses a promise', d: 'A missed promise this year, as Reliability reads it' }
];
const prsRuleOf = k => PRS_RULES.find(r => r.k === k);
const prsWhen = ts => { const d = new Date(ts), now = new Date(), hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  if (d.toDateString() === now.toDateString()) return 'today, ' + hm;
  const y = new Date(now); y.setDate(now.getDate() - 1); if (d.toDateString() === y.toDateString()) return 'yesterday, ' + hm;
  return d.getDate() + ' ' + PRS_MON[d.getMonth()] + ', ' + hm; };
/* a card's age, short enough for its header: today, yesterday, 3 days ago, 28 Nov */
const prsAgo = ts => { const d = new Date(ts), now = new Date(), t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime(), days = Math.ceil((t0 - new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()) / 864e5);
  return days <= 0 ? 'today' : days === 1 ? 'yesterday' : days < 7 ? days + ' days ago' : d.getDate() + ' ' + PRS_MON[d.getMonth()]; };

/* ── The store: this browser, per person signed in; in memory when the browser keeps nothing ─────────────────────────────── */
function prsStore() {
  if (PRS.store) return PRS.store;
  let s = null; try { s = JSON.parse(window.localStorage.getItem(PRS_SVK) || 'null'); } catch (e) { s = null; }
  if (!s || typeof s !== 'object') s = {};
  s.v = 1; s.saved = s.saved || {};
  return (PRS.store = s);
}
function prsStoreSave() { try { window.localStorage.setItem(PRS_SVK, JSON.stringify(prsStore())); return true; } catch (e) { return false; } }
const prsMine = () => { const s = prsStore(), u = prsUser().id; return (s.saved[u] = s.saved[u] || []); };
const prsSavedCur = () => (PRS.savedId ? prsMine().find(p => p.id === PRS.savedId) || null : null);
const prsClone = o => JSON.parse(JSON.stringify(o == null ? null : o));

/* ── The presentation being built, as it would be saved ───────────────────────────────────────────────────────────────────── */
const prsAlertsDefault = () => PRS_RULES.map(r => ({ k: r.k, on: ['bk-drop', 'deal-slip', 'sev1'].indexOf(r.k) >= 0, v: r.dv != null ? r.dv : null }));
const prsAl = () => (PRS.alerts = PRS.alerts || prsAlertsDefault());
function prsCfg() {
  return { scope: prsClone(PRS.scope || { kind: 'acct' }), acct: state.accountId, acctName: (IX.accounts.get(state.accountId) || {}).name || state.accountId,
    pick: [...(PRS.pick || [])], extra: [...(PRS.extra || [])], depth: PRS.depth, quick: PRS.quick || null, alerts: prsClone(prsAl()),
    aud: PRS.aud === 'customer' ? 'customer' : 'internal' };   /* R5-90: the audience is part of a presentation */
}
const prsCfgSig = c => JSON.stringify([c.scope, (c.pick || []).slice().sort(), (c.extra || []).slice().sort(), c.depth, c.aud || 'internal', (c.alerts || []).filter(a => a.on).map(a => a.k + ':' + a.v)]);
function prsDirty() { const p = prsSavedCur(); return !p || prsCfgSig(prsCfg()) !== prsCfgSig(p); }
function prsSavePres(name, asNew) {
  const list = prsMine(), now = Date.now(), c = prsCfg(), seq = PRS.seq || [];
  let p = !asNew && PRS.savedId ? list.find(x => x.id === PRS.savedId) : null;
  if (!p) { p = { id: 'pr' + now.toString(36) + Math.floor(Math.random() * 1296).toString(36), created: now, owner: prsUser().id }; list.unshift(p); }
  Object.assign(p, c, { name: String(name || '').trim() || prsDeckTitle(), role: PRS.role, updated: now, n: seq.length });
  PRS.savedId = p.id; PRS.title = p.name; PRS.svName = null;
  const ok = prsStoreSave();
  return { p, ok };
}
function prsDeletePres(id) {
  const s = prsStore(), u = prsUser().id; s.saved[u] = prsMine().filter(p => p.id !== id);
  if (PRS.savedId === id) { PRS.savedId = null; PRS.title = ''; }
  prsStoreSave();
}
/* a new presentation: the steps again, from the role's own review */
function prsNewPres() {
  PRS.wcOpen = false; PRS.savedId = null; PRS.title = ''; PRS.svName = null; PRS.alerts = prsAlertsDefault(); PRS.aud = 'internal'; PRS.cont = null;
  prsSeedPick(true);
  if (PRS.scope && PRS.scope.kind !== 'acct') { PRS.scope = { kind: 'acct' }; prsFlowLoad(); }
  prsFlowGo('scope', 1);
}
/* open a saved presentation: its account first when it is another one (the page goes there, then Present opens on it) */
function prsOpenPres(id, run, at) {
  const p = prsMine().find(x => x.id === id); if (!p) return;
  if (p.scope.kind === 'acct' && p.acct && p.acct !== state.accountId) {
    PRS.pendingOpen = { id, run, at, role: PRS.role };
    prsClose();
    setTimeout(() => { try { hmOpenView(p.acct, 'overview'); } catch (e) { try { c360Err(e, 'present:open-saved'); } catch (e2) { /* none */ } }
      setTimeout(() => { try { prsOpen(); } catch (e) { /* none */ } }, 450); }, 280);
    return;
  }
  prsApplyPres(p, run, at);
}
function prsApplyPres(p, run, at) {
  PRS.savedId = p.id; PRS.title = p.name; PRS.svName = null; PRS.quick = p.quick || null; PRS.aud = p.aud === 'customer' ? 'customer' : 'internal'; PRS.cont = null;
  PRS.pick = new Set(p.pick || []); PRS.extra = new Set(p.extra || []); PRS.depth = p.depth || 'full';
  PRS.alerts = prsClone(p.alerts || prsAlertsDefault());
  PRS.scope = p.scope.kind === 'acct' ? { kind: 'acct' } : prsClone(p.scope);
  p.opened = Date.now(); prsStoreSave();
  prsFlowLoad(() => {   /* R5-92: Edit opens it at Metrics; Present plays it, and Back returns to Saved */
    if (!run) { prsFlowGo('content', 1); return; }
    prsFlowDeck(); if (!PRS.seq.length) { prsFlowGo('content', 1); return; }
    const i = at ? Math.max(0, prsSlideFor(at)) : 0; prsStart(i, 'saved');
  });
}
/* the slide an alert points at, or a saved presentation opens at: the metric's own, else its area's */
function prsSlideFor(tab) {
  const seq = PRS.seq || []; let i = seq.findIndex(d => d.ex.id === tab);
  if (i < 0) { const ch = PRS_CHOF[tab]; i = seq.findIndex(d => d.ex.id === 'ch-' + ch); }
  return i;
}

/* ── Alerts: each rule read per account from the same models the slides read ─────────────────────────────────────────────── */
function prsRuleAcct(rule, v, A, name, m) {
  const k = rule.k, T0 = m.t0 || Date.parse(String(D.meta.today || '').slice(0, 10)), DAY = 864e5;
  if (k === 'bk-drop') { const b = m.bk; if (!b || !(b.pv > 0)) return null; const ch = (b.v - b.pv) / b.pv * 100;
    return { hit: ch <= -v, A, name, n: 1, val: ch, pv: b.pv, v: b.v, line: name + ' ' + (ch >= 0 ? '+' : '−') + Math.abs(Math.round(ch)) + '%' }; }
  if (k === 'deal-slip') { let ds = [];
    prsWithAcct(A, () => { if (typeof pl4Group === 'function' && !pl4Group(A)) return; const P = pl4Model(A); if (!P) return;
      ds = P.open.map(x => ({ x, f: pl4Flags(x, P.T || T0).filter(f => f.warn) })).filter(d => d.f.length).sort((a, b) => b.x.v - a.x.v); });
    return { hit: ds.length > 0, A, name, n: ds.length, val: ds.reduce((t, d) => t + d.x.v, 0), top: ds[0] ? { n: pl4Short(ds[0].x.n), v: ds[0].x.v, f: ds[0].f[0].t } : null,
      pushed: ds.filter(d => d.f.some(f => f.k === 'pushed')).length, stalled: ds.filter(d => d.f.some(f => f.k === 'stalled')).length, past: ds.filter(d => d.f.some(f => f.k === 'pastdue')).length, line: name }; }
  if (k === 'sev1') { const cs = (forAccount('cases', A) || []).filter(c => !c.closed && c.severity === 'Sev 1'), old = cs.length ? Math.max(...cs.map(c => Math.round((T0 - Date.parse(c.created)) / DAY))) : null;
    return { hit: cs.length > 0, A, name, n: cs.length, old, line: name }; }
  if (k === 'esc-age') { const es = m.svc ? m.svc.esc.filter(e => e.days > v) : []; return { hit: es.length > 0, A, name, n: es.length, old: es.length ? es[0].days : null, line: name }; }
  if (k === 'ren-90') { const r = m.rn; return { hit: !!(r && r.n90 > 0), A, name, n: r ? r.n90 : 0, val: r ? r.v90 : 0, line: name }; }
  if (k === 'lc-6') { const l = m.lc; return { hit: !!(l && l.m6 > 0), A, name, n: l ? l.m6 : 0, val: l ? l.a6 : 0, line: name }; }
  if (k === 'cp-90') { const c = m.cp; return { hit: !!(c && c.n90 > 0), A, name, n: c ? c.n90 : 0, line: name }; }
  if (k === 'rel-miss') { const s = m.rel && (m.rel.sub || m.rel.own); return { hit: !!(s && s.miss > 0), A, name, n: s ? s.miss : 0, lic: !!(m.rel && m.rel.sub), line: name }; }
  return null;
}
/* phase 2 (R5-92): the alerts a saved presentation raises, read on these rules; nothing calls them until the alerts come back */
/* the rules a presentation can carry: its metrics, as far as the role opens them */
const prsRulesFor = pick => PRS_RULES.filter(r => (pick.has ? pick.has(r.tab) : pick.indexOf(r.tab) >= 0) && prsTabAccess({ role: PRS.role }, r.tab).ok);
function prsAlertOf(rule, v, rows, nAcc) {
  const hits = []; rows.forEach(({ A, name, m }) => { let h = null; try { h = prsRuleAcct(rule, v, A, name, m); } catch (e) { h = null; } if (h && h.hit) hits.push(h); });
  if (!hits.length) return null;
  const port = nAcc > 1, N = hits.reduce((t, h) => t + (h.n || 0), 0), h0 = hits[0], at = port ? (hits.length === 1 ? ' at ' + h0.name : ' across ' + prsPl(hits.length, 'account')) : '', k = rule.k;
  let title = '', detail = '';
  if (k === 'bk-drop') { if (port) { title = 'Bookings fell more than ' + v + '% at ' + hits.length + ' of ' + prsPl(nAcc, 'account'); detail = hits.sort((a, b) => a.val - b.val).slice(0, 3).map(h => h.line).join(' · '); }
    else { title = 'Bookings fell ' + Math.abs(Math.round(h0.val)) + '% against the 12 months before'; detail = prsMB(h0.pv) + ' then, ' + prsMB(h0.v) + ' in the last 12 months'; } }
  if (k === 'deal-slip') { const P = hits.reduce((t, h) => t + h.pushed, 0), S = hits.reduce((t, h) => t + h.stalled, 0), Q = hits.reduce((t, h) => t + h.past, 0), big = hits.filter(h => h.top).sort((a, b) => b.top.v - a.top.v)[0];
    title = prsPl(N, 'open deal') + (N === 1 ? ' is' : ' are') + ' slipping' + at; detail = [Q ? Q + ' past the close date' : null, P ? P + ' pushed twice or more' : null, S ? S + ' stalled in stage' : null].filter(Boolean).join(', ') + (big ? '. Largest: ' + big.top.n + ', ' + prsMB(big.top.v) + (port ? ' (' + big.name + ')' : '') + ', ' + big.top.f : ''); }
  if (k === 'sev1') { const old = Math.max(...hits.map(h => h.old || 0)); title = prsPl(N, 'Sev 1 case') + (N === 1 ? ' is' : ' are') + ' open' + at; detail = (N === 1 ? 'Opened ' : 'The oldest opened ') + prsPl(old, 'day') + ' ago' + (port && hits.length > 1 ? '; ' + hits.slice(0, 3).map(h => h.name + ' ' + h.n).join(', ') : ''); }
  if (k === 'esc-age') { const old = Math.max(...hits.map(h => h.old || 0)); title = prsPl(N, 'escalation') + ' open longer than ' + v + ' days' + at; detail = 'The oldest ' + prsPl(old, 'day'); }
  if (k === 'ren-90') { const V = hits.reduce((t, h) => t + (h.val || 0), 0); title = prsPl(N, 'renewal') + ' come' + (N === 1 ? 's' : '') + ' due within 90 days' + at; detail = prsMB(V) + ' in all' + (port ? '; ' + hits.sort((a, b) => b.val - a.val).slice(0, 2).map(h => h.name).join(', ') + ' the largest' : ''); }
  if (k === 'lc-6') { const V = hits.reduce((t, h) => t + (h.val || 0), 0); title = 'Support ends within 6 months on ' + prsPl(N, 'array') + at; detail = prsMB(V) + ' of support ARR'; }
  if (k === 'cp-90') { title = prsPl(N, 'array') + (N === 1 ? ' is' : ' are') + ' 90% full or more' + at; detail = 'Of the arrays that report their capacity'; }
  if (k === 'rel-miss') { title = prsPl(N, h0.lic ? 'license' : 'array') + ' missed a promise this year' + at; detail = 'As the Reliability tab reads the year'; }
  return { kind: 'alert', rule: k, sev: rule.sev, tab: rule.tab, title, detail, ruleText: rule.t(v), sig: k + ':' + v + ':' + N + ':' + hits.map(h => h.A).join(',') };
}
/* every alert a presentation raises now, from the accounts' own models */
function prsAlertsOf(alerts, pick, rows, nAcc) {
  const on = (alerts || []).filter(a => a.on), out = [];
  prsRulesFor(pick).forEach(r => { const a = on.find(x => x.k === r.k); if (!a) return; const it = prsAlertOf(r, a.v, rows, nAcc); if (it) out.push(it); });
  return out;
}
/* the rows of the presentation open now: its account, or a portfolio's accounts as the portfolio read them */
function prsRowsNow() {
  const M = PRS.M; if (!M) return [];
  return M.port ? M.port.ms.map(x => ({ A: x.id, name: x.name, m: x.M })) : [{ A: state.accountId, name: M.name, m: M }];
}
