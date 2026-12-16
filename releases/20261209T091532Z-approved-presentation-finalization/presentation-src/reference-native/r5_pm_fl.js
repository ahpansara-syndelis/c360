/* ══ Round 5 (R5-86, draft) · Present v2: the studio ═════════════════════════════════════════════════════════════════════
   Four places, and the stage they open into (r5_pm_ui.js):
   HOME     who is presenting (a team, then a role: fifteen personas), the metrics that persona may open as cards to choose from, and
            the rest as a list to ask for. Nothing a persona cannot open is drawn: a locked metric is a line of text, never a figure.
   PREBUILT a ready-made review for each team, shown as the slides it would play, as far as this persona may open them.
   BUILD    your own: choose, add, take out and arrange (drag, or Alt and the arrow keys), tag a teammate on a slide.
   SHARE    a sheet: people from the account team (the team register) and a labelled sample directory; each person sees what THEIR role
            may open, and sharing never widens it. All of it is a prototype: nothing is sent, and nothing is saved beyond this window. ══ */

/* ── What a metric is called, who owns it, who approves a request for it ─────────────────────────────────────────────── */
const PRS_MET = {
  since:  { th: 'Activity', src: 'Cases, escalations and systems', apv: null, own: ['cx', 'sales'] },
  health: { th: 'Health', src: 'Overview health model', apv: null, own: ['cx'] },
  bk:     { th: 'Revenue', src: 'Bookings register', apv: 'Sales Operations', own: ['sales', 'fin'] },
  pipe:   { th: 'Pipeline', src: 'Opportunities register', apv: 'Sales Operations', own: ['sales', 'fin'] },
  ltv:    { th: 'Value', src: 'Lifetime value model', apv: 'Finance leadership', own: ['fin'] },
  fleet:  { th: 'Installed base', src: 'Systems register', apv: 'Technical operations', own: ['tech', 'ops'] },
  rel:    { th: 'Reliability', src: 'Cases, outages and upgrades', apv: 'Technical operations', own: ['tech', 'ops'] },
  svc:    { th: 'Service', src: 'Escalations and cases', apv: 'CX operations', own: ['cx', 'tech'] }
};
/* the prebuilt reviews: which metrics, in which order. What plays is what the persona may open of them. */
const PRS_REC = [
  { id: 'sales-acct', team: 'sales', n: 'Account review', ids: ['since', 'health', 'bk', 'pipe', 'fleet', 'svc'], roles: ['sales.ae', 'sales.dm'] },
  { id: 'sales-exec', team: 'sales', n: 'Executive brief', ids: ['health', 'bk', 'pipe', 'ltv'], roles: ['sales.ld'] },
  { id: 'cx-health', team: 'cx', n: 'Customer health review', ids: ['since', 'health', 'svc', 'rel'], roles: ['cx.csm', 'cx.mgr'] },
  { id: 'cx-svc', team: 'cx', n: 'Service and reliability review', ids: ['svc', 'rel', 'fleet', 'since'], roles: ['cx.ld'] },
  { id: 'tech-ib', team: 'tech', n: 'Installed base review', ids: ['since', 'fleet', 'rel', 'svc'], roles: ['tech.se', 'tech.mgr'] },
  { id: 'tech-rel', team: 'tech', n: 'Reliability deep-dive', ids: ['rel', 'svc', 'fleet'], roles: ['tech.ld'] },
  { id: 'fin-comm', team: 'fin', n: 'Commercial performance', ids: ['bk', 'pipe', 'since'], roles: ['fin.an', 'fin.mgr'] },
  { id: 'fin-val', team: 'fin', n: 'Value review', ids: ['health', 'bk', 'ltv', 'pipe'], roles: ['fin.ld'] },
  { id: 'ops-ren', team: 'ops', n: 'Renewals and fleet desk', ids: ['since', 'pipe', 'fleet', 'rel'], roles: ['ops.an', 'ops.mgr', 'ops.ld'] }
];
const PRS_WHY = ['Customer review', 'Quarterly business review', 'Renewal planning', 'Executive request'];
/* an account-team role is read as the persona that holds it, so what a teammate sees is decided by their own role. The team register has no managers,
   leaders or Finance, so a short SAMPLE directory stands in for them; the product reads the real directory. */
const PRS_RMAP = { 'Account executive': 'sales.ae', 'Systems engineer': 'tech.se', 'Domain SE - block': 'tech.se', 'Domain SE - file': 'tech.se', 'Customer success manager': 'cx.csm', 'Renewals specialist': 'ops.an', 'Executive sponsor': 'sales.ld' };
const PRS_SAMPLE = [
  { name: 'Priya Raman', role: 'District manager', pk: 'sales.dm' }, { name: 'Marcus Hale', role: 'Sales leadership', pk: 'sales.ld' },
  { name: 'Elena Brooks', role: 'CX manager', pk: 'cx.mgr' }, { name: 'Tomas Weber', role: 'CX leadership', pk: 'cx.ld' },
  { name: 'Aiko Tanaka', role: 'Technical manager', pk: 'tech.mgr' }, { name: 'Owen Gallagher', role: 'Tech leadership', pk: 'tech.ld' },
  { name: 'Nadia Farouk', role: 'Finance analyst', pk: 'fin.an' }, { name: 'Daniel Osei', role: 'Finance manager', pk: 'fin.mgr' }, { name: 'Clara Jensen', role: 'Finance leadership', pk: 'fin.ld' },
  { name: 'Ravi Menon', role: 'Operations analyst', pk: 'ops.an' }, { name: 'Hannah Lindqvist', role: 'Operations manager', pk: 'ops.mgr' }, { name: 'Isaac Moreau', role: 'Operations leadership', pk: 'ops.ld' }
];
const prsClamp = (v, a, b) => Math.max(a, Math.min(b, v));
const prsExOf = id => PRS_EX.find(e => e.id === id);
const prsQ = s => (PRS.root ? PRS.root.querySelector(s) : null);

/* ── Glyphs, avatars, people ──────────────────────────────────────────────────────────────────────────────────────── */
const prsTeamGlyph = k => prsSvg('svg', { viewBox: '0 0 24 24', width: 20, height: 20, class: 'prs-lg', 'aria-hidden': 'true' }, ({
  cx: [prsSvg('circle', { cx: 12, cy: 12, r: 8 }), prsSvg('circle', { cx: 12, cy: 12, r: 3 })],
  sales: [prsSvg('path', { d: 'M12 3.6l7.4 8.4-7.4 8.4L4.6 12z' }), prsSvg('path', { d: 'M12 8.6v6.8' })],
  tech: [prsSvg('rect', { x: 6, y: 6, width: 12, height: 12, rx: 3 }), prsSvg('rect', { x: 9.6, y: 9.6, width: 4.8, height: 4.8, rx: 1 }), prsSvg('path', { d: 'M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3' })],
  fin: [prsSvg('path', { d: 'M3.6 9L12 4.6 20.4 9 12 13.4z' }), prsSvg('path', { d: 'M3.6 13L12 17.4 20.4 13' }), prsSvg('path', { d: 'M3.6 17L12 21.4 20.4 17' })],
  ops: [prsSvg('path', { d: 'M12 3.2l7.6 4.4v8.8L12 20.8l-7.6-4.4V7.6z' }), prsSvg('circle', { cx: 12, cy: 12, r: 2.6 })]
})[k] || []);
const prsChev = () => prsSvg('svg', { viewBox: '0 0 24 24', width: 18, height: 18, class: 'prs-lg', 'aria-hidden': 'true' }, [prsSvg('path', { d: 'M6 9l6 6 6-6' })]);
const prsCheckSvg = () => prsSvg('svg', { viewBox: '0 0 24 24', width: 14, height: 14, class: 'prs-ck', 'aria-hidden': 'true' }, [prsSvg('path', { d: 'M5.5 12.5l4.2 4.2L18.5 7.8' })]);
const prsLockSvg = () => prsSvg('svg', { viewBox: '0 0 24 24', width: 20, height: 20, class: 'prs-lg prs-lk-s', 'aria-hidden': 'true' }, [prsSvg('path', { class: 'prs-lk-sh', d: 'M8 11V8a4 4 0 0 1 8 0v3' }), prsSvg('rect', { x: 5, y: 11, width: 14, height: 9, rx: 2 })]);
const PRS_AVC = ['#758D99', '#9A607F', '#006BA2', '#379A8B', '#D1B07C', '#B4BA39', '#3EBCD2'];
function prsAv(p, cls) {
  let h = 0; String(p.name).split('').forEach(ch => { h = (h * 31 + ch.charCodeAt(0)) >>> 0; });
  const c = PRS_AVC[h % PRS_AVC.length], ini = String(p.name).split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  return prsE('span', 'prs-av' + (cls ? ' ' + cls : ''), ini, { style: `background:${c};color:${prsInk(c)}`, title: p.name + (p.role ? ' · ' + p.role : ''), 'aria-hidden': 'true' });
}
function prsPeople() {
  const A = state.accountId; if (PRS.people && PRS.people.A === A) return PRS.people.list;
  let rows = []; try { rows = forAccount('team', A) || []; } catch (e) { rows = []; }
  const by = new Map();
  rows.forEach(r => {
    const nm = String(r.name || '').trim(); if (!nm) return;
    const sub = (IX.accounts.get(r.account_id) || {}).name || r.account_id, k = nm.toLowerCase();
    if (!by.has(k)) by.set(k, { id: 'T:' + k, name: nm, role: r.role || 'Account team', pk: PRS_RMAP[r.role] || null, src: 'team', accts: [sub], since: r.since });
    else if (by.get(k).accts.indexOf(sub) < 0) by.get(k).accts.push(sub);
  });
  const list = [...by.values()].concat(PRS_SAMPLE.map(s => ({ id: 'S:' + s.name, name: s.name, role: s.role, pk: s.pk, src: 'sample', accts: [], since: null })));
  PRS.people = { A, list }; return list;
}
const prsTeamOf = p => (p.pk ? prsRole(p.pk).tn : 'Account team');
const prsTeamK = p => (p.pk ? prsRole(p.pk).team : '');
/* what a person may open of a set of metrics: decided by their own role, never by the person sharing */
function prsSees(p, ids) {
  const has = p.pk ? prsRole(p.pk).has : {}, ok = [], no = [];
  ids.forEach(id => { const ex = prsExOf(id); if (!ex) return; (prsAccess(ex, has) !== 'none' ? ok : no).push(ex); });
  return { ok, no };
}

/* ── Layers: a menu, a popover or the sheet; one at a time, Esc closes it, focus returns ──────────────────────────── */
function prsLayerOpen(L) {
  prsLayerClose(true);
  PRS.layer = L; L.prev = document.activeElement;
  if (L.scrim) PRS.root.append(L.scrim);
  PRS.root.append(L.el);
  if (L.place) L.place();
  requestAnimationFrame(() => { L.el.classList.add('on'); if (L.scrim) L.scrim.classList.add('on'); });
  if (L.focus) setTimeout(() => { try { L.focus(); } catch (e) { /* none */ } }, prsReduced() ? 0 : 40);
  if (PRS.mode === 'stage') prsPing();
}
function prsLayerClose(quiet) {
  const L = PRS.layer; if (!L) return;
  PRS.layer = null;
  L.el.classList.remove('on'); L.el.classList.add('off');
  setTimeout(() => L.el.remove(), prsReduced() ? 0 : 240);
  if (L.scrim) { const s = L.scrim; s.classList.remove('on'); setTimeout(() => s.remove(), prsReduced() ? 0 : 240); }
  if (L.onClose) { try { L.onClose(); } catch (e) { /* none */ } }
  if (!quiet) { try { const t = L.trigger && L.trigger.isConnected ? L.trigger : L.prev; if (t && t.focus) t.focus({ preventScroll: true }); } catch (e) { /* none */ } }
}
function prsPlace(el, trigger, w) {
  const vw = window.innerWidth, vh = window.innerHeight, ww = Math.min(w, vw - 24);
  const r = trigger && trigger.getBoundingClientRect ? trigger.getBoundingClientRect() : { left: vw / 2 - ww / 2, right: vw / 2, top: vh / 2, bottom: vh / 2 };
  el.style.width = ww + 'px';
  const h = el.offsetHeight || 320;
  const left = prsClamp(r.left, 12, vw - ww - 12);
  let top = r.bottom + 8;
  if (top + h > vh - 12) top = r.top - h - 8;
  if (top < 12) top = Math.max(12, vh - h - 12);
  el.style.left = left + 'px'; el.style.top = top + 'px';
}
/* the move of the elements of a list to their new places (First, Last, Invert, Play) */
function prsFlip(els, first) {
  if (prsReduced()) return;
  els.forEach(t => {
    const a = first.get(t.dataset.id); if (!a) return;
    const b = t.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) { try { t.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.22,.8,.2,1)' }); } catch (e) { /* none */ } }
  });
}

/* ── Shared pieces of the screens ─────────────────────────────────────────────────────────────────────────────────── */
const prsAutoTitle = () => (typeof prsDeckTitle === 'function' ? prsDeckTitle() : PRS.recipe ? (PRS_REC.find(r => r.id === PRS.recipe) || {}).n || 'Account review' : 'Account review') + ' · ' + PRS.M.name;
function prsTop(o) {
  const L = o.back
    ? (() => { const b = prsE('button', 'prs-bk', [prsE('i', null, '‹'), prsE('span', null, o.back)], { type: 'button', 'aria-label': 'Back to ' + o.back + ' (Esc)' }); b.addEventListener('click', () => prsBack());
      return [b, o.title ? prsE('span', 'prs-tp-t', o.title) : null, o.mid || null]; })()
    : [prsE('span', 'prs-mk', ['Present', prsE('i', null, 'Review studio')])];
  const x = prsE('button', 'prs-x', [prsE('span', null, 'Close'), o.back ? null : prsE('kbd', null, 'Esc')], { type: 'button', 'aria-label': 'Close Present' });
  x.addEventListener('click', prsClose);
  return prsE('div', 'prs-top', [prsE('div', 'prs-top-l', L), prsE('div', 'prs-top-r', (o.right || []).concat([x]))]);
}
function prsPersonaChip() {
  const r = prsRole(PRS.role), b = prsE('button', 'prs-pc', [prsTeamGlyph(r.team), prsE('span', null, r.tn + ' · ' + r.n), prsChev()], { type: 'button', 'aria-label': 'Presenting as ' + r.full + ': change' , title: 'Change who is presenting' });
  b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false'); b.title = 'Change who is presenting: preview another role';
  b.addEventListener('click', () => prsPersonaMenu(b));
  return b;
}
function prsShareBadge() {
  const box = prsE('span', 'prs-shb', null, { id: 'prs-sb' }); prsShareBadgeFill(box); return box;
}
function prsShareBadgeFill(box) {
  box = box || prsQ('#prs-sb'); if (!box) return;
  box.replaceChildren(); const s = PRS.shared;
  if (!s.length) { box.hidden = true; return; }
  box.hidden = false;
  box.append(prsE('span', 'prs-av-st', s.slice(0, 3).map(p => prsAv(p, 'prs-av-s'))), prsE('em', null, 'Shared · ' + s.length));
  box.title = 'Shared with ' + s.map(p => p.name).join(', ');
}
/* a segmented control for the room */
function prsRoomSeg(onChange) {
  const seg = prsE('div', 'prs-seg-c', [['internal', 'Internal'], ['customer', 'Customer preview']].map(([k, l]) => {
    const b = prsE('button', null, l, { type: 'button', 'data-a': k, 'aria-pressed': String(PRS.aud === k) });
    b.addEventListener('click', () => { PRS.aud = k; seg.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.a === k))); onChange(); }); return b;
  }), { role: 'group', 'aria-label': 'Who is in the room' });
  return seg;
}
const prsRefresh = () => { ({ home: prsStudioSync, prebuilt: prsStudioSync, build: prsBuildSync, flow: prsFlowSync }[PRS.mode] || (() => {}))(); };

/* ═══ HOME ═══════════════════════════════════════════════════════════════════════════════════════════════════════════ */
/* the figure a card leads with, and the two lines under it: each one the same arithmetic the slide uses */
function prsHead(id, M, form) {
  const none = { t: '—', c: '', d: '' };
  try {
    if (id === 'since') { const s = M.since; return { to: s.opened, f: 'int', t: prsN(s.opened), c: 'cases opened since ' + prsDay(s.since), d: prsN(s.closed) + ' closed' + (s.esc ? ' · ' + prsPl(s.esc, 'escalation') + ' open' : '') }; }
    if (id === 'health') { const h = M.health; return { to: h.score, f: 'int', t: String(h.score), u: '/ 100', c: h.pct != null ? 'ahead of ' + h.pct + '% of ' + prsN(h.of) + ' accounts' : 'the account’s health score', d: prsN(h.evaluable) + ' checks' + (h.fails ? ' · ' + prsN(h.fails) + ' not passing' : ' · all passing') }; }
    if (id === 'bk') { const b = M.bk; return { to: b.v, f: 'money', t: prsM(b.v), c: 'net bookings, last 12 months', d: prsPl(b.n, 'booking') + (b.pn ? ' · ' + prsM(b.pv) + ' the 12 months before' : '') }; }
    if (id === 'pipe') {
      const p = M.pipe;
      if (form === 'part') return { to: p.ren, f: 'money', t: prsM(p.ren), c: 'open renewals', d: prsPl(p.rsh.n, 'deal') + (p.next ? ' · next closes ' + prsDay(p.next.cl) : '') };
      return { to: p.v, f: 'money', t: prsM(p.v), c: 'open pipeline', d: prsPl(p.n, 'deal') + (p.next ? ' · next renewal closes ' + prsDay(p.next.cl) : '') };
    }
    if (id === 'ltv') { const l = M.ltv; return { to: l.total, f: 'money', t: prsM(l.total), c: 'modelled lifetime value, net of cost', d: (l.rank === 1 ? 'the highest' : 'ranks ' + prsOrd(l.rank)) + ' of ' + prsN(l.of) + ' accounts' }; }
    if (id === 'fleet') {
      const f = M.fleet, lap = f.by.lapsed || 0, eol = f.by.eol || 0, bits = [lap ? prsN(lap) + ' support lapsed' : null, eol ? prsN(eol) + ' end of life by FY28' : null].filter(Boolean);
      return { to: f.n, f: 'int', t: prsN(f.n), c: f.n === 1 ? 'array installed' : 'arrays installed', d: bits.length ? bits.join(' · ') : 'all in support' };
    }
    if (id === 'rel') {
      const R = M.rel, p = R.sub || R.own, subs = !!R.sub, v = p.kept / p.U * 100;
      return { to: v, f: 'pct', t: Math.round(v) + '%', c: subs ? 'of licenses kept every promise' : 'of arrays had no disruption', d: 'uptime ' + p.upS + (p.lost ? ' · ' + prsN(p.lost) + ' minutes lost' : '') };
    }
    if (id === 'svc') {
      const v = M.svc, n = v.esc.length, old = v.esc[0];
      return { to: n, f: 'int', t: prsN(n), c: n === 1 ? 'open escalation' : 'open escalations', d: (n ? 'the oldest ' + prsPl(old.days, 'day') + ' open' : 'none open') + (v.sev1 ? ' · ' + prsPl(v.sev1, 'Sev 1 case') + ' open' : '') };
    }
  } catch (e) { try { c360Err(e, 'present:head:' + id); } catch (e2) { /* none */ } }
  return none;
}
/* the small drawing on a card: the same vocabulary as the slides (a mark a unit, one whole in parts, a dot on a track) */
function prsMnBand(parts) { return prsE('span', 'prs-mnb', parts.filter(p => p.v > 0).map(p => prsE('i', null, null, { style: `flex:${p.v};background:${p.c}`, title: p.t || null }))); }
function prsMini(id, M, form) {
  const box = prsE('span', 'prs-mn', null, { 'aria-hidden': 'true' });
  try {
    if (id === 'since') {
      const s = M.since, mo = Math.max(1, ...s.days.map(d => d.o)), mc = Math.max(1, ...s.days.map(d => d.c));
      box.append(prsE('span', 'prs-mnd', s.days.map(d => prsE('i', null, null, { style: `--a:${(d.o / mo).toFixed(2)}`, title: prsDay(d.day) + ': ' + d.o + ' opened, ' + d.c + ' closed' }))),
        prsE('span', 'prs-mnd prs-mnd-c', s.days.map(d => prsE('i', null, null, { style: `--a:${(d.c / mc).toFixed(2)}` }))));
    } else if (id === 'health') {
      box.append(prsE('span', 'prs-mnh', M.health.dims.map(x => prsE('i', x.s == null ? 'prs-nil' : null, null, { style: x.s == null ? null : `background:${prsTone(x.s)}`, title: prsCap(String(x.k)) + ': ' + (x.s == null ? 'not evaluable' : x.s) }))));
    } else if (id === 'bk') {
      const mx = M.bk.mix, top = mx.slice(0, 4), rest = mx.slice(4).reduce((t, x) => t + x.v, 0);
      box.append(prsMnBand(top.map(x => ({ v: x.v, c: prsPlC(x.k), t: prsPlN(x.k) + ' · ' + prsM(x.v) })).concat(rest > 0 ? [{ v: rest, c: PRS_C.slate, t: 'Other · ' + prsM(rest) }] : [])));
    } else if (id === 'pipe') {
      const p = M.pipe;
      box.append(form === 'part' ? prsMnBand([{ v: p.ren, c: PRS_C.lblue, t: 'Renewals · ' + prsM(p.ren) }]) : prsMnBand([{ v: p.growth, c: PRS_C.blue, t: 'Growth · ' + prsM(p.growth) }, { v: p.ren, c: PRS_C.lblue, t: 'Renewal · ' + prsM(p.ren) }]));
    } else if (id === 'ltv') {
      const l = M.ltv; box.append(prsMnBand([{ v: l.realised, c: PRS_C.cyan, t: 'Realised · ' + prsM(l.realised) }, { v: l.contracted, c: PRS_C.blue, t: 'Contracted · ' + prsM(l.contracted) }, { v: l.expected, c: PRS_C.ash, t: 'Expected · ' + prsM(l.expected) }]));
    } else if (id === 'fleet') {
      const f = M.fleet, NC = 60, ks = ['ok', 'eol', 'lapsed'], col = { ok: 'rgba(55,154,139,.55)', eol: PRS_C.warn, lapsed: PRS_C.bad }, vals = ks.map(k => f.by[k] || 0), raw = vals.map(v => v / f.n * NC);
      const cnt = raw.map((r, i) => (vals[i] > 0 ? Math.max(1, Math.floor(r)) : 0));
      let diff = NC - cnt.reduce((a, b) => a + b, 0);
      const frac = raw.map((r, i) => ({ i, f: r - Math.floor(r) })).filter(x => vals[x.i] > 0).sort((a, b) => b.f - a.f);
      for (let g = 0; diff > 0 && g < 200; g++) { cnt[frac[g % frac.length].i]++; diff--; }
      for (let g = 0; diff < 0 && g < 200; g++) { const j = cnt.indexOf(Math.max(...cnt)); if (cnt[j] > 1) { cnt[j]--; diff++; } else break; }
      box.append(prsE('span', 'prs-mnw', ks.flatMap((k, i) => Array.from({ length: Math.max(0, cnt[i]) }, () => prsE('i', null, null, { style: `background:${col[k]}`, title: k === 'ok' ? 'In support' : k === 'eol' ? 'End of life by FY28' : 'Support lapsed' })))));
    } else if (id === 'rel') {
      const p = M.rel.sub || M.rel.own;
      box.append(prsMnBand([{ v: p.kept - p.close, c: PRS_C.good, t: 'Kept every promise' }, { v: p.close, c: PRS_C.warn, t: 'Kept, but came close' }, { v: p.unk, c: PRS_C.slate, t: 'Unknown' }, { v: p.miss, c: PRS_C.bad, t: 'Missed at least one' }]));
    } else if (id === 'svc') {
      const E = M.svc.esc.slice(0, 14), mxd = Math.max(60, Math.ceil((E[0] ? E[0].days : 0) / 50) * 50), LV = { Executive: PRS_C.bad, 'Level 2': PRS_C.warn, 'Level 1': PRS_C.slate };
      box.append(prsE('span', 'prs-mnt', E.map(e => prsE('i', null, null, { style: `left:${Math.min(100, e.days / mxd * 100).toFixed(1)}%;background:${LV[e.lv] || PRS_C.slate}`, title: (e.lv || 'Open') + ' · ' + e.days + ' days' }))));
    }
  } catch (e) { try { c360Err(e, 'present:mini:' + id); } catch (e2) { /* none */ } }
  return box;
}

function prsHome() {
  const root = PRS.root, view = PRS.view, M = PRS.M; if (!root || !view) return;
  prsLayerClose(true);
  PRS.mode = 'home'; PRS.grid = false; PRS.notes = false; root.dataset.mode = 'home'; root.dataset.grid = '0'; root.dataset.notes = '0';
  view.textContent = '';
  const hm = prsE('div', 'prs-hm'), wrap = prsE('div', 'prs-wrap');
  /* the installed base, one mark an array, as the room's ambient: a few marks breathe */
  if (M.fleet && M.fleet.seq && M.fleet.seq.length) {
    const col = { ok: '#E3DDD2', eol: 'rgba(235,180,52,.78)', lapsed: 'rgba(219,68,75,.82)' };
    const nM = M.fleet.seq.length, pM = nM >= 900 ? 18 : nM >= 300 ? 24 : 34, sM = Math.round(pM * .72), cM = Math.min(46, Math.max(6, Math.ceil(Math.sqrt(nM * 2.2))));
    const fld = prsField(M.fleet.seq.map(k => ({ g: 'all', c: col[k] || col.ok })), { cols: cM, size: sM, gap: pM - sM, r: 3, groups: ['all'], label: '' });
    [...fld.querySelectorAll('rect')].filter((r, i) => i % 53 === 11).forEach((r, i) => { r.classList.add('prs-tw'); r.style.setProperty('--tw', (i * 610 % 5600) + 'ms'); });
    hm.append(prsE('div', 'prs-mos' + (nM >= 300 ? '' : ' prs-mos-s'), fld, { 'aria-hidden': 'true' }));
  }
  wrap.append(prsTop({}));
  wrap.append(prsE('header', 'prs-hh', [prsE('p', 'prs-eb prs-r', 'Account review' + (M.fq ? ' · ' + M.fq : ''), { style: '--i:0' }), prsE('h1', 'prs-hh-h prs-r', M.name, { style: '--i:1' }),
    prsE('p', 'prs-hh-s prs-r', 'Registers as of ' + prsDay(M.T, true) + (M.subs ? ' · the account and its ' + prsPl(M.subs, 'sub-account') : ''), { style: '--i:2' })]));
  /* the lens: who is presenting, and what that opens */
  const trig = prsE('button', 'prs-pz', [prsE('span', 'prs-pz-g', null, { id: 'prs-pz-g' }), prsE('span', 'prs-pz-t', [prsE('i', null, 'Presenting as'), prsE('b', null, null, { id: 'prs-pz-n' }), prsE('em', null, null, { id: 'prs-pz-s' })]), prsE('span', 'prs-pz-c', prsChev())],
    { type: 'button', id: 'prs-pz', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-label': 'Presenting as: choose a team and a role (P)' });
  trig.addEventListener('click', () => prsPersonaMenu(trig));
  const accs = prsAcc(PRS.role);
  const band = prsE('div', 'prs-ab', accs.map((a, i) => prsE('i', 'prs-ab-c', null, { 'data-id': a.ex.id, style: '--i:' + i })), { id: 'prs-ab', role: 'img' });
  const lens = prsE('section', 'prs-lens prs-r', [trig, prsE('div', 'prs-ac', [
    prsE('p', 'prs-ac-h', [prsE('b', null, null, { id: 'prs-ac-n' }), prsE('span', null, null, { id: 'prs-ac-t' })]), band,
    prsE('ul', 'prs-ac-k', [['yours', 'Open to you'], ['pending', 'Requested'], ['locked', 'On request']].map(([k, l]) => prsE('li', null, [prsE('i', 'prs-ab-c', null, { 'data-s': k }), l])))])], { style: '--i:3' });
  wrap.append(lens);
  wrap.append(prsE('section', 'prs-sc', [prsE('div', 'prs-sc-h prs-r', [prsE('h2', null, 'Your metrics'), prsE('span', null, null, { id: 'prs-my-n' })], { style: '--i:5' }), prsE('div', 'prs-cards', null, { id: 'prs-cards' })]));
  wrap.append(prsE('section', 'prs-sc', [prsE('div', 'prs-sc-h prs-r', [prsE('h2', null, 'More metrics'), prsE('span', null, null, { id: 'prs-more-n' })], { style: '--i:6' }), prsE('div', 'prs-more', null, { id: 'prs-more' })]));
  /* the dock: how much is chosen, the room, and the two ways in */
  const bPre = prsE('button', 'prs-md', [prsE('span', 'prs-md-t', 'Prebuilt reviews'), prsE('em', null, null, { id: 'prs-md-n' })], { type: 'button', id: 'prs-md-pre' });
  const bBld = prsE('button', 'prs-md prs-md-p', [prsE('span', 'prs-md-t', 'Build your own'), prsE('em', null, null, { id: 'prs-md-b' }), prsE('i', null, '→')], { type: 'button', id: 'prs-md-bld' });
  bPre.addEventListener('click', () => prsMode('prebuilt'));
  bBld.addEventListener('click', () => { if (PRS.seq.some(d => !d.ex.fixed)) prsMode('build'); });
  const bar = prsE('div', 'prs-dock prs-r', [prsE('div', 'prs-dock-s', [prsE('b', null, null, { id: 'prs-bar-n' }), prsE('span', null, null, { id: 'prs-bar-t' })]), prsRoomSeg(() => prsHomeSync()), prsE('span', 'prs-dock-sp'), bPre, bBld], { style: '--i:8' });
  hm.append(wrap, prsE('div', 'prs-dock-w', bar));
  view.append(hm);
  prsHomeSync(true);
  try { trig.focus({ preventScroll: true }); } catch (e) { /* none */ }
}
const prsHomePersona = () => { const t = prsQ('#prs-pz'); if (t && PRS.mode === 'home') prsPersonaMenu(t); };

function prsHomeSync(first) {
  const root = PRS.root, M = PRS.M; if (!root || PRS.mode !== 'home') return;
  PRS.deck = prsDeck(M, PRS.role, PRS.aud); PRS.seq = prsPlays(PRS.deck);
  const role = prsRole(PRS.role), accs = prsAcc(PRS.role), nOpen = accs.filter(a => a.st === 'yours').length, nReq = accs.filter(a => a.st === 'pending').length, nTot = accs.length;
  prsQ('#prs-pz-g').replaceChildren(prsTeamGlyph(role.team));
  prsQ('#prs-pz-n').textContent = role.tn + ' · ' + role.n;
  prsQ('#prs-pz-s').textContent = role.k === PRS.detected ? 'Your profile' : 'Previewing this role';
  accs.forEach(a => {
    const c = prsQ('#prs-ab .prs-ab-c[data-id="' + a.ex.id + '"]');
    if (c) { c.dataset.s = a.st; c.title = a.ex.name + ': ' + (a.st === 'yours' ? 'open to you' : a.st === 'pending' ? 'requested' : 'on request'); }
  });
  prsQ('#prs-ab').setAttribute('aria-label', nOpen + ' of ' + nTot + ' metrics are open to this role' + (nReq ? ', ' + nReq + ' requested' : ''));
  prsCountUp(prsQ('#prs-ac-n'), nOpen, 'int', 0);
  prsQ('#prs-ac-t').textContent = ' of ' + nTot + ' metrics open to you' + (nReq ? ' · ' + nReq + ' requested' : '');
  /* the metrics the persona may open, and those it may not */
  const cards = prsQ('#prs-cards'), more = prsQ('#prs-more'); cards.textContent = ''; more.textContent = '';
  const open = PRS.deck.filter(d => !d.ex.fixed && d.st !== 'locked'), lock = PRS.deck.filter(d => d.st === 'locked');
  open.forEach((d, i) => cards.append(prsCard(d, i)));
  lock.forEach((d, i) => more.append(prsLockRow(d, i)));
  if (!lock.length) more.append(prsE('p', 'prs-more-e prs-r', 'Every metric on this page is open to this role: there is nothing to request.', { style: '--i:7' }));
  prsHomeBar();
}
/* the counts that change when a card is chosen: no need to redraw the cards for them */
function prsHomeBar() {
  const root = PRS.root; if (!root || PRS.mode !== 'home') return;
  PRS.deck = prsDeck(PRS.M, PRS.role, PRS.aud); PRS.seq = prsPlays(PRS.deck);
  const nSel = PRS.seq.filter(d => !d.ex.fixed).length, open = PRS.deck.filter(d => !d.ex.fixed && d.st !== 'locked' && d.st !== 'none').length, lock = PRS.deck.filter(d => d.st === 'locked').length;
  prsQ('#prs-my-n').textContent = nSel + ' of ' + open + ' in your review';
  prsQ('#prs-more-n').textContent = lock ? prsPl(lock, 'metric') + ' on request' : '';
  prsQ('#prs-bar-n').textContent = String(nSel);
  prsQ('#prs-bar-t').textContent = (nSel === 1 ? ' metric' : ' metrics') + ' · about ' + prsMinutes(nSel) + ' min';
  prsQ('#prs-md-n').textContent = PRS_REC.length + ' ready-made';
  prsQ('#prs-md-b').textContent = nSel ? nSel + ' chosen' : 'choose a metric';
  prsQ('#prs-md-bld').disabled = !nSel;
}
function prsCard(d, i) {
  const ex = d.ex, M = PRS.M, mt = PRS_MET[ex.id] || {}, none = d.st === 'none', hid = d.st === 'hidden', dead = none || hid, on = !dead && PRS.sel.has(ex.id);
  const card = prsE('button', 'prs-mc prs-r' + (on ? ' on' : '') + (dead ? ' off' : '') + (PRS.unlocked === ex.id ? ' prs-fresh' : ''), null,
    { type: 'button', 'data-id': ex.id, style: '--i:' + (i + 4), 'aria-pressed': dead ? null : String(on), 'aria-disabled': dead ? 'true' : null });
  const sw = prsE('span', 'prs-mc-sw', prsCheckSvg(), { 'aria-hidden': 'true' });
  card.append(prsE('span', 'prs-mc-t', [prsE('span', 'prs-eb', mt.th), dead ? null : sw]), prsE('span', 'prs-mc-n', ex.name + (d.form === 'part' ? ' · renewals' : '')));
  if (dead) {
    card.append(prsE('span', 'prs-mc-x', [prsGhostSvg(hid ? 'hidden' : 'none'), prsE('span', null, hid ? 'Internal only: left out of the customer preview' : d.why)]));
  } else {
    const h = prsHead(ex.id, M, d.form), fig = prsE('b', null, h.t);
    if (h.to != null) prsC(fig, h.to, h.f);
    card.append(prsE('span', 'prs-mc-v', [fig, h.u ? prsE('i', null, h.u) : null]), prsE('span', 'prs-mc-c', h.c), prsE('span', 'prs-mc-d', h.d), prsMini(ex.id, M, d.form),
      prsE('span', 'prs-mc-s', [prsE('span', null, mt.src || '', { title: mt.src || null }), prsE('em', null, ex.cust ? '' : 'Internal', ex.cust ? null : { title: 'Internal only: left out of the customer preview' })]));
    card.addEventListener('click', () => {
      prsSelToggle(ex.id); const now = PRS.sel.has(ex.id);
      card.classList.toggle('on', now); card.setAttribute('aria-pressed', String(now)); prsHomeBar();
    });
    card.addEventListener('pointermove', e => { const r = card.getBoundingClientRect(); card.style.setProperty('--mx', (e.clientX - r.left) + 'px'); card.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
    requestAnimationFrame(() => prsCounts(card));
  }
  return card;
}
/* a metric the persona may not open: a line of text and a way to ask. No figure, no mark, nothing of its data is drawn. */
function prsLockRow(d, i) {
  const ex = d.ex, mt = PRS_MET[ex.id] || {}, pend = d.ask === 'pending', need = (ex.need || []).map(c => (PRS_CLS.find(x => x[0] === c) || [c, c])[1].toLowerCase()).join(' and ');
  const row = prsE('div', 'prs-lr prs-r' + (pend ? ' pend' : ''), null, { 'data-id': ex.id, style: '--i:' + (i + 7) });
  row.append(prsE('span', 'prs-lk', prsLockSvg()), prsE('span', 'prs-lr-n', [prsE('b', null, ex.name), prsE('i', null, (mt.th || '') + ' · needs ' + need)]),
    prsE('span', 'prs-lr-a', pend ? 'Requested from ' + (mt.apv || 'the data owner') : 'Approved by ' + (mt.apv || 'the data owner')), prsLockActions(ex, pend));
  return row;
}
function prsLockActions(ex, pend) {
  const box = prsE('span', 'prs-lr-b');
  if (!pend) {
    const b = prsE('button', 'prs-sb2', 'Request access', { type: 'button', 'aria-label': 'Request access to ' + ex.name }); b.addEventListener('click', () => prsAsk(ex, b)); box.append(b);
  } else {
    const a = prsE('button', 'prs-sb2 prs-sb2-p', 'Simulate approval', { type: 'button', 'aria-label': 'Prototype: simulate the approver granting access to ' + ex.name, title: 'Prototype only: stands in for the approver’s answer' });
    const w = prsE('button', 'prs-tb2', 'Withdraw', { type: 'button' });
    a.addEventListener('click', () => prsApprove(ex, a.closest('.prs-lr, .prs-nin-r, .prs-tr') || null));
    w.addEventListener('click', () => { delete PRS.req[PRS.role + '|' + ex.id]; prsRefresh(); prsToast('Request withdrawn: ' + ex.name); });
    box.append(prsE('span', 'prs-pend', 'Pending'), a, w);
  }
  return box;
}
/* where an approved tab plays: this review if it carries the tab, else the prebuilt reviews that do */
function prsWherePlays(ex) {
  if (PRS.mode === 'flow') return ' · added to this presentation';
  const ch = PRS_CHOF[ex.id]; if (!ch || !PRS_REV.length) return '';
  const has = PRS_REV.filter(r => r.ch.indexOf(ch) >= 0 && (!r.tabs || r.tabs.indexOf(ex.id) >= 0));
  if (has.some(r => r.id === PRS.recipe)) return ' · now in this review';
  if (!has.length) return '';
  const n = has.map(r => r.n);
  return ' · plays in the ' + (n.length > 2 ? n[0] + ', the ' + n[1] + ' and ' + (n.length - 2) + ' more' : n.length === 2 ? n[0] + ' and the ' + n[1] : n[0]);
}
function prsApprove(ex, row) {
  const key = PRS.role + '|' + ex.id, q = PRS.req[key]; if (!q) return;
  const done = () => { q.st = 'ok'; prsSelToggle(ex.id, true); if (PRS.pick) { PRS.pick.add(ex.id); PRS.quick = null; } PRS.unlocked = ex.id; prsRefresh(); prsToast('Access granted: ' + ex.name + prsWherePlays(ex) + ' (prototype)'); setTimeout(() => { if (PRS.unlocked === ex.id) PRS.unlocked = null; }, 1600); };
  if (row && !prsReduced()) { row.classList.add('prs-unl'); setTimeout(done, 520); } else done();
}
/* ask for access: who approves, why, one line; nothing is sent */
function prsAsk(ex, trigger) {
  const mt = PRS_MET[ex.id] || {}, role = prsRole(PRS.role); let why = null;
  const chips = PRS_WHY.map(w => { const b = prsE('button', 'prs-ch', w, { type: 'button', 'aria-pressed': 'false' }); b.addEventListener('click', () => { why = why === w ? null : w; chips.forEach(c => c.setAttribute('aria-pressed', String(c.textContent === why))); }); return b; });
  const note = prsE('input', 'prs-inp', null, { type: 'text', placeholder: 'A line for the approver (optional)', maxlength: '140', 'aria-label': 'A line for the approver' });
  const send = prsE('button', 'prs-pb', 'Send request', { type: 'button' }), cancel = prsE('button', 'prs-tb2', 'Cancel', { type: 'button' });
  const el = prsE('div', 'prs-pop prs-lyr', [
    prsE('p', 'prs-eb', 'Request access'), prsE('h3', null, ex.name),
    prsE('p', 'prs-pop-d', ['Goes to ', prsE('b', null, mt.apv || 'the data owner'), ' as ' + role.full + '. Prototype: nothing is sent.']),
    prsE('p', 'prs-pop-k', 'What is it for'), prsE('div', 'prs-chs', chips), note, prsE('div', 'prs-pop-f', [cancel, send])], { role: 'dialog', 'aria-label': 'Request access to ' + ex.name });
  const L = { type: 'pop', el, trigger, place: () => prsPlace(el, trigger, 380), focus: () => chips[0].focus() };
  cancel.addEventListener('click', () => prsLayerClose());
  send.addEventListener('click', () => {
    PRS.req[PRS.role + '|' + ex.id] = { st: 'pending', why, note: note.value.trim(), at: Date.now() };
    prsLayerClose(true); prsRefresh(); prsToast('Requested: ' + ex.name + ' · to ' + (mt.apv || 'the data owner') + ' (prototype, nothing sent)');
  });
  prsLayerOpen(L);
}

/* ── The persona menu: a team, then a role; each role shows what it opens ───────────────────────────────────────────── */
function prsMiniBand(role) {
  return prsE('span', 'prs-ab prs-ab-s', prsAcc(role).map(a => prsE('i', 'prs-ab-c', null, { 'data-s': a.st === 'pending' ? 'locked' : a.st })));
}
function prsPersonaMenu(trigger) {
  if (PRS.layer && PRS.layer.type === 'menu') { prsLayerClose(); return; }
  let team = prsRole(PRS.role).team;
  const tcol = prsE('div', 'prs-pm-t', null, { role: 'group', 'aria-label': 'Team' }), rcol = prsE('div', 'prs-pm-r', null, { role: 'group', 'aria-label': 'Role' });
  const el = prsE('div', 'prs-pm prs-lyr', [tcol, rcol, prsE('p', 'prs-pm-f', 'In the product your profile sets this. Choosing another role previews what that role can open.')], { role: 'dialog', 'aria-label': 'Presenting as' });
  const fillRoles = () => {
    const T = PRS_TEAMS.find(t => t.k === team);
    rcol.replaceChildren(prsE('p', 'prs-eb', T.n + ' · ' + T.roles.length + ' roles'), ...T.roles.map(r => {
      const open = prsAcc(r.k).filter(a => a.st === 'yours').length, cur = r.k === PRS.role;
      const b = prsE('button', 'prs-pm-ri' + (cur ? ' on' : ''), [prsE('span', 'prs-pm-rn', [prsE('b', null, r.n), r.k === PRS.detected ? prsE('i', null, 'Your profile') : null]), prsMiniBand(r.k), prsE('em', null, open + ' of ' + prsAcc(r.k).length)],
        { type: 'button', 'data-r': r.k, 'aria-pressed': String(cur) });
      b.addEventListener('click', () => { prsLayerClose(); prsSetRole(r.k); });
      return b;
    }));
  };
  const fillTeams = () => {
    tcol.replaceChildren(prsE('p', 'prs-eb', 'Team'), ...PRS_TEAMS.map(t => {
      const b = prsE('button', 'prs-pm-ti' + (t.k === team ? ' on' : ''), [prsE('span', 'prs-pm-g', prsTeamGlyph(t.k)), prsE('span', 'prs-pm-tn', [prsE('b', null, t.n), prsE('i', null, t.d)]), prsE('em', null, String(t.roles.length))],
        { type: 'button', 'data-t': t.k, 'aria-pressed': String(t.k === team) });
      const act = () => { if (team === t.k) return; team = t.k; tcol.querySelectorAll('.prs-pm-ti').forEach(x => { const o = x.dataset.t === team; x.classList.toggle('on', o); x.setAttribute('aria-pressed', String(o)); }); fillRoles(); };
      b.addEventListener('pointerenter', act); b.addEventListener('focus', act);
      b.addEventListener('click', () => { act(); const f = rcol.querySelector('.prs-pm-ri'); if (f) f.focus(); });
      return b;
    }));
  };
  fillTeams(); fillRoles();
  const L = { type: 'menu', el, trigger, place: () => prsPlace(el, trigger, 660), onClose: () => { trigger.setAttribute('aria-expanded', 'false'); },
    focus: () => { const f = rcol.querySelector('.prs-pm-ri.on') || rcol.querySelector('.prs-pm-ri'); if (f) f.focus(); },
    keys: e => {
      const k = e.key, a = document.activeElement, inT = a && a.closest && a.closest('.prs-pm-t'), inR = a && a.closest && a.closest('.prs-pm-r');
      const items = c => [...c.querySelectorAll('button')], mv = (c, d) => { const it = items(c), i = it.indexOf(a); it[(i + d + it.length) % it.length].focus(); };
      if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); mv(inR ? rcol : tcol, k === 'ArrowDown' ? 1 : -1); return true; }
      if (k === 'ArrowRight' && inT) { e.preventDefault(); const f = rcol.querySelector('.prs-pm-ri.on') || rcol.querySelector('.prs-pm-ri'); if (f) f.focus(); return true; }
      if (k === 'ArrowLeft' && inR) { e.preventDefault(); const f = tcol.querySelector('.prs-pm-ti.on'); if (f) f.focus(); return true; }
      if (k === 'Home' || k === 'End') { e.preventDefault(); const it = items(inR ? rcol : tcol); it[k === 'Home' ? 0 : it.length - 1].focus(); return true; }
      return false;
    } };
  trigger.setAttribute('aria-expanded', 'true');
  prsLayerOpen(L);
}
function prsChipSync() {
  const r = prsRole(PRS.role), root = PRS.root; if (!root) return;
  root.querySelectorAll('.prs-pc').forEach(b => { b.replaceChildren(prsTeamGlyph(r.team), prsE('span', null, r.tn + ' · ' + r.n), prsChev()); b.setAttribute('aria-label', 'Presenting as ' + r.full + ': change'); });
  const t = prsQ('.prs-ttl'); if (t && document.activeElement !== t) t.value = PRS.title || prsAutoTitle();
}
function prsSetRole(k) {
  if (k === PRS.role) return;
  if (PRS.mode === 'flow' && typeof prsFlowRole === 'function') { prsFlowRole(k); return; }
  PRS.role = k; PRS.team = prsRole(k).team; PRS.title = ''; PRS.unlocked = null;
  PRS.recipe = prsRevFor(k).id; PRS.depth = prsRevOf(PRS.recipe).depth; PRS.person = prsDefaultPerson(k);
  if (PRS.mode === 'home') { prsStudioLeft(); if (PRS.scope && PRS.scope.kind === 'multi' && PRS.scope.label) prsStudioScope(); else prsStudioSync(); } else { prsRefresh(); prsChipSync(); }
}

/* ═══ PREBUILT ═══════════════════════════════════════════════════════════════════════════════════════════════════════ */
/* a recipe, drawn for this persona: the slides it would play, and the ones outside the profile */
function prsRecDeck(rec) {
  const sel = new Set(rec.ids), deck = prsDeck(PRS.M, PRS.role, PRS.aud, sel), seq = prsPlays(deck, rec.ids);
  const of = st => deck.filter(d => d.st === st && sel.has(d.ex.id));
  return { deck, seq, locked: of('locked'), none: of('none'), hidden: of('hidden'), plays: seq.filter(d => !d.ex.fixed) };
}
function prsPickRecipe() {
  const role = prsRole(PRS.role);
  if (!PRS_REC.find(r => r.id === PRS.recipe)) PRS.recipe = (PRS_REC.find(r => r.roles.indexOf(role.k) >= 0) || PRS_REC.find(r => r.team === role.team) || PRS_REC[0]).id;
}
function prsPrebuilt() {
  const root = PRS.root, view = PRS.view; if (!root || !view) return;
  prsLayerClose(true);
  PRS.mode = 'prebuilt'; PRS.grid = false; PRS.notes = false; root.dataset.mode = 'prebuilt'; view.textContent = '';
  prsPickRecipe();
  const pg = prsE('div', 'prs-pg');
  pg.append(prsTop({ back: 'Studio', title: 'Prebuilt reviews', right: [prsRoomSeg(prsPrebuiltSync), prsPersonaChip(), prsShareBadge()] }));
  pg.append(prsE('div', 'prs-pb-b', [prsE('nav', 'prs-pb-l', null, { id: 'prs-rl', 'aria-label': 'Prebuilt reviews' }), prsE('section', 'prs-pb-r', null, { id: 'prs-pv', 'aria-live': 'polite' })]));
  view.append(pg);
  prsPrebuiltSync(true);
}
function prsPrebuiltSync(first) {
  if (PRS.mode !== 'prebuilt') return;
  prsPickRecipe();
  const role = prsRole(PRS.role), host = prsQ('#prs-rl'); if (!host) return;
  host.textContent = '';
  const groups = [role.team].concat(PRS_TEAMS.map(t => t.k).filter(k => k !== role.team));
  groups.forEach((tk, gi) => {
    const T = PRS_TEAMS.find(t => t.k === tk), rs = PRS_REC.filter(r => r.team === tk); if (!rs.length) return;
    host.append(prsE('p', 'prs-eb prs-pb-g', gi === 0 ? T.n + ' · your team' : T.n));
    rs.forEach((r, i) => {
      const R = prsRecDeck(r), mine = r.roles.indexOf(role.k) >= 0, on = r.id === PRS.recipe;
      const b = prsE('button', 'prs-rc prs-r' + (on ? ' on' : ''), [prsE('span', 'prs-rc-n', [prsE('b', null, r.n), mine ? prsE('i', null, 'For your role') : null]),
        prsE('span', 'prs-rc-m', R.seq.length + ' slides · about ' + prsMinutes(R.plays.length) + ' min' + (R.locked.length ? ' · ' + R.locked.length + ' of ' + r.ids.length + ' metrics outside your profile' : '') + (R.hidden.length ? ' · ' + R.hidden.length + ' left out for the customer' : ''))],
        { type: 'button', 'data-id': r.id, 'aria-pressed': String(on), style: '--i:' + (gi * 2 + i) });
      b.addEventListener('click', () => { PRS.recipe = r.id; host.querySelectorAll('.prs-rc').forEach(x => { const o = x.dataset.id === r.id; x.classList.toggle('on', o); x.setAttribute('aria-pressed', String(o)); }); prsPvFill(); });
      host.append(b);
    });
  });
  prsPvFill(first);
}
function prsUseRecipe(rec) {
  const R = prsRecDeck(rec), ids = R.plays.map(d => d.ex.id);
  PRS.sel = new Set(ids); PRS.order = ids.slice(); PRS.custom = true; PRS.seeded = true; PRS.recipe = rec.id; PRS.title = '';
}
function prsPvFill() {
  const host = prsQ('#prs-pv'), rec = PRS_REC.find(r => r.id === PRS.recipe); if (!host || !rec) return;
  const R = prsRecDeck(rec), N = R.seq.length, T = PRS_TEAMS.find(t => t.k === rec.team), nP = R.plays.length;
  host.textContent = '';
  const desc = nP ? 'Covers ' + prsList(R.plays.map(d => d.ex.name.toLowerCase())) + '.' : 'Nothing in this review is open to this role.';
  const go = prsE('button', 'prs-pb prs-pb-big', [prsE('span', null, 'Present'), prsE('i', null, '▸')], { type: 'button', disabled: !nP }), cu = prsE('button', 'prs-sb', 'Customise', { type: 'button', disabled: !nP }), sh = prsE('button', 'prs-sb', 'Share', { type: 'button', disabled: !nP });
  go.addEventListener('click', () => { prsUseRecipe(rec); prsStart(0, 'prebuilt'); });
  cu.addEventListener('click', () => { prsUseRecipe(rec); prsMode('build'); });
  sh.addEventListener('click', () => prsShareOpen(R.plays.map(d => d.ex.id), sh));
  host.append(prsE('div', 'prs-pv-h prs-r', [prsE('p', 'prs-eb', T.n + ' · prebuilt review'), prsE('h2', null, rec.n), prsE('p', 'prs-pv-d', desc),
    prsE('p', 'prs-pv-s', N + ' slides · about ' + prsMinutes(nP) + ' min · ' + (PRS.aud === 'customer' ? 'Customer preview' : 'Internal')), prsE('div', 'prs-pv-a', [go, cu, sh])], { style: '--i:0' }));
  const film = prsE('div', 'prs-film');
  R.seq.forEach((d, i) => {
    const th = prsE('span', 'prs-th', prsThumbNode(d, i + 1, N)), t = prsE('div', 'prs-fm prs-r', [th, prsE('span', 'prs-fm-l', [prsE('b', null, String(i + 1).padStart(2, '0')), ' ' + d.ex.name + (d.form === 'part' ? ' · renewals' : '')])], { style: '--i:' + (i + 2) });
    film.append(t); prsObs(th);
  });
  host.append(film);
  const out = R.locked.concat(R.hidden, R.none);
  if (out.length) {
    const lst = prsE('div', 'prs-nin');
    lst.append(prsE('p', 'prs-eb', 'Not in this review'));
    out.forEach(d => {
      const ex = d.ex, r = prsE('div', 'prs-nin-r', [d.st === 'locked' ? prsE('span', 'prs-lk', prsLockSvg()) : prsE('span', 'prs-lk', prsGhostSvg(d.st)), prsE('span', 'prs-lr-n', [prsE('b', null, ex.name), prsE('i', null, d.st === 'locked' ? d.why : d.why)])]);
      if (d.st === 'locked') r.append(prsLockActions(ex, d.ask === 'pending'));
      lst.append(r);
    });
    host.append(lst);
  }
  prsFitThumbs();
}

/* ═══ BUILD YOUR OWN ═════════════════════════════════════════════════════════════════════════════════════════════════ */
function prsBuild() {
  const root = PRS.root, view = PRS.view; if (!root || !view) return;
  prsLayerClose(true);
  PRS.mode = 'build'; PRS.grid = false; PRS.notes = false; PRS.tiles = new Map(); root.dataset.mode = 'build'; view.textContent = '';
  const ttl = prsE('input', 'prs-ttl', null, { type: 'text', value: PRS.title || prsAutoTitle(), maxlength: '60', 'aria-label': 'Review title', spellcheck: 'false' });
  ttl.addEventListener('input', () => { PRS.title = ttl.value; });
  ttl.addEventListener('keydown', e => { if (e.key === 'Enter') ttl.blur(); });
  const sh = prsE('button', 'prs-sb', 'Share', { type: 'button', id: 'prs-bd-sh' }), go = prsE('button', 'prs-pb', [prsE('span', null, 'Present'), prsE('i', null, '▸')], { type: 'button', id: 'prs-bd-go' });
  sh.addEventListener('click', () => prsShareOpen(PRS.order.slice(), sh));
  go.addEventListener('click', () => { if (PRS.seq.length) prsStart(0, 'build'); });
  const pg = prsE('div', 'prs-pg prs-bd');
  pg.append(prsTop({ back: 'Studio', mid: ttl, right: [prsRoomSeg(() => prsBuildSync(true)), prsShareBadge(), sh, go] }));
  pg.append(prsE('div', 'prs-bd-b', [prsE('aside', 'prs-tray', null, { id: 'prs-tray', 'aria-label': 'Metrics' }),
    prsE('section', 'prs-bd-m', [prsE('p', 'prs-bd-s', null, { id: 'prs-bd-s' }), prsE('div', 'prs-board', null, { id: 'prs-board' })])]));
  view.append(pg);
  prsBuildSync(false);
}
function prsBuildSync(anim) {
  if (PRS.mode !== 'build') return;
  PRS.deck = prsDeck(PRS.M, PRS.role, PRS.aud); PRS.seq = prsPlays(PRS.deck);
  prsTrayFill(); prsBoardFill(anim); prsBdStats();
}
function prsBdStats() {
  const s = prsQ('#prs-bd-s'); if (!s) return;
  const nP = PRS.seq.filter(d => !d.ex.fixed).length;
  s.textContent = PRS.seq.length + ' slides · about ' + prsMinutes(nP) + ' min' + ' · drag a slide to move it, or focus it and press Alt with an arrow key';
  const go = prsQ('#prs-bd-go'); if (go) go.disabled = !PRS.seq.length;
  const sh = prsQ('#prs-bd-sh'); if (sh) sh.disabled = !PRS.order.length;
}
function prsTrayFill() {
  const host = prsQ('#prs-tray'); if (!host) return;
  host.textContent = '';
  const open = PRS.deck.filter(d => !d.ex.fixed && d.st !== 'locked'), lock = PRS.deck.filter(d => d.st === 'locked');
  host.append(prsE('p', 'prs-eb', 'Presenting as'), prsPersonaChip(), prsE('p', 'prs-eb prs-tr-g', 'Open to you'));
  open.forEach(d => {
    const ex = d.ex, mt = PRS_MET[ex.id] || {}, dead = d.st === 'none' || d.st === 'hidden', on = PRS.sel.has(ex.id) && !dead;
    const b = prsE('button', 'prs-tr' + (on ? ' on' : ''), [prsE('span', 'prs-tr-n', [prsE('b', null, ex.name + (d.form === 'part' ? ' · renewals' : '')), prsE('i', null, dead ? (d.st === 'hidden' ? 'Internal only' : d.why) : mt.th)]), prsE('span', 'prs-tr-s', dead ? '' : on ? prsCheckSvg() : '+')],
      { type: 'button', 'data-id': ex.id, 'aria-pressed': dead ? null : String(on), disabled: dead });
    b.addEventListener('click', () => { prsSelToggle(ex.id); prsBuildSync(true); });
    host.append(b);
  });
  if (lock.length) {
    host.append(prsE('p', 'prs-eb prs-tr-g', 'On request'));
    lock.forEach(d => { const ex = d.ex, pend = d.ask === 'pending', mt = PRS_MET[ex.id] || {};
      host.append(prsE('div', 'prs-tr prs-tr-l', [prsE('span', 'prs-lk', prsLockSvg()), prsE('span', 'prs-tr-n', [prsE('b', null, ex.name), prsE('i', null, pend ? 'Requested from ' + (mt.apv || 'the data owner') : (mt.th || ''))]), prsLockActions(ex, pend)])); });
  }
}
/* the storyboard: the slides as they will play, the cover first and the closing slide last, the rest in the order they are arranged */
function prsBoardFill(anim) {
  const host = prsQ('#prs-board'); if (!host) return;
  const ids = ['cover'].concat(PRS.order, ['close']), N = PRS.seq.length, map = PRS.tiles || (PRS.tiles = new Map()), first = new Map();
  if (anim) [...host.children].forEach(c => first.set(c.dataset.id, c.getBoundingClientRect()));
  const keep = new Set(ids);
  [...map.keys()].forEach(k => { if (!keep.has(k)) { map.get(k).remove(); map.delete(k); } });
  let play = 0;
  ids.forEach(id => {
    const d = PRS.deck.find(x => x.ex.id === id); if (!d) return;
    const num = d.st === 'in' ? ++play : null;
    let t = map.get(id), isNew = false;
    if (!t) { t = prsTileNode(id); map.set(id, t); isNew = true; }
    prsTileFill(t, d, num, N);
    host.append(t);
    if (isNew && anim && !prsReduced()) { t.classList.add('prs-popin'); setTimeout(() => t.classList.remove('prs-popin'), 520); }
  });
  if (anim) prsFlip([...host.children].filter(c => c.dataset.id), first);
  prsFitThumbs();
}
function prsTileNode(id) {
  const ex = prsExOf(id), fixed = !!ex.fixed;
  const h = prsE('button', 'prs-bt-h', prsE('span', 'prs-th'), { type: 'button' });
  const t = prsE('article', 'prs-bt', [h, prsE('span', 'prs-bt-m', [prsE('b', null), prsE('span', 'prs-bt-n')]), prsE('span', 'prs-bt-a')], { 'data-id': id, 'data-fixed': fixed ? '1' : null });
  prsObs(h.firstChild);
  h.addEventListener('click', () => { if (t.__dragged) { t.__dragged = false; return; } const j = PRS.seq.findIndex(d => d.ex.id === id); if (j >= 0) prsStart(j, 'build'); });
  if (!fixed) {
    const a = t.querySelector('.prs-bt-a'), mk = (cls, label, txt, fn) => { const b = prsE('button', 'prs-bt-i ' + cls, txt, { type: 'button', 'aria-label': label, title: label }); b.addEventListener('click', e => { e.stopPropagation(); fn(); }); return b; };
    a.append(mk('', 'Move earlier', '‹', () => prsMove(id, -1)), mk('', 'Move later', '›', () => prsMove(id, 1)),
      mk('prs-bt-x', 'Take ' + ex.name + ' out of the review', '×', () => { prsSelToggle(id, false); prsBuildSync(true); }));
    t.addEventListener('pointerdown', e => prsDragStart(e, t));
  }
  return t;
}
function prsTileFill(t, d, num, N) {
  const ex = d.ex, st = d.st, th = t.querySelector('.prs-th'), key = [ex.id, st, PRS.role, PRS.aud, d.form].join('|');
  t.dataset.st = st;
  if (t.dataset.key !== key) {
    t.dataset.key = key; th.textContent = '';
    if (st === 'in') th.append(prsThumbNode(d, num, N));
    else th.append(prsE('div', 'prs-ghost', [prsGhostSvg(st), prsE('span', null, st === 'hidden' ? 'Internal only · left out of the customer preview' : ex.name)]));
  } else if (st === 'in') prsThumbNode(d, num, N);
  const h = t.querySelector('.prs-bt-h');
  h.setAttribute('aria-label', (num ? 'Slide ' + num + ': ' : '') + ex.name + (ex.fixed ? ' (fixed)' : '. Opens the slide; Alt and an arrow key moves it'));
  t.querySelector('.prs-bt-m b').textContent = num ? String(num).padStart(2, '0') : '–';
  t.querySelector('.prs-bt-n').textContent = ex.name + (d.form === 'part' ? ' · renewals' : '');
  const ab = t.querySelector('.prs-bt-a [aria-label^="Move earlier"]'), al = t.querySelector('.prs-bt-a [aria-label^="Move later"]');
  if (ab) { const i = PRS.order.indexOf(ex.id); ab.disabled = i <= 0; al.disabled = i < 0 || i >= PRS.order.length - 1; }
}
function prsMove(id, delta) {
  const i = PRS.order.indexOf(id), j = i + delta; if (i < 0 || j < 0 || j >= PRS.order.length) return;
  const o = PRS.order; [o[i], o[j]] = [o[j], o[i]]; PRS.custom = true;
  prsBuildSync(true);
  const h = prsQ('.prs-bt[data-id="' + id + '"] .prs-bt-h'); if (h) h.focus({ preventScroll: true });
  prsToast('Moved ' + prsExOf(id).name + ' to place ' + (j + 2));
}
function prsBuildKeys(e) {
  const t = e.target && e.target.closest && e.target.closest('.prs-bt'); if (!t || t.dataset.fixed === '1') return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); prsMove(t.dataset.id, -1); }
  else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); prsMove(t.dataset.id, 1); }
}
/* drag a slide to a new place: the others make room (they move, they do not jump) and the slide settles where it was dropped */
function prsDragStart(e, tile) {
  if (e.button !== 0 || e.target.closest('.prs-bt-a')) return;
  const host = tile.parentNode, r0 = tile.getBoundingClientRect(), sx = e.clientX, sy = e.clientY; let drag = null;
  const finish = ok => {
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cancel);
    if (!drag) return;
    setTimeout(() => { tile.__dragged = false; }, 60);
    const ph = drag.ph, pr = ph.getBoundingClientRect(), land = () => {
      Object.assign(tile.style, { position: '', left: '', top: '', width: '', height: '', zIndex: '', pointerEvents: '', margin: '', transition: '' });
      tile.classList.remove('drag'); host.insertBefore(tile, ph); ph.remove(); host.classList.remove('dragging');
      if (ok) { PRS.order = [...host.children].map(c => c.dataset.id).filter(id => id && id !== 'cover' && id !== 'close'); PRS.custom = true; }
      prsBuildSync(false);
    };
    if (prsReduced()) { land(); return; }
    tile.style.transition = 'left .2s var(--prs-ease), top .2s var(--prs-ease), transform .2s var(--prs-ease)';
    tile.style.left = pr.left + 'px'; tile.style.top = pr.top + 'px'; tile.style.transform = 'none';
    setTimeout(land, 210);
  };
  const move = ev => {
    if (!drag) {
      if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
      const ph = prsE('div', 'prs-bt prs-bt-ph'); ph.style.height = r0.height + 'px'; ph.dataset.ph = '1';
      host.insertBefore(ph, tile); host.classList.add('dragging'); tile.__dragged = true;
      tile.classList.add('drag'); Object.assign(tile.style, { position: 'fixed', left: r0.left + 'px', top: r0.top + 'px', width: r0.width + 'px', height: r0.height + 'px', zIndex: '30', pointerEvents: 'none', margin: '0' });
      drag = { ph, ox: sx - r0.left, oy: sy - r0.top };
    }
    tile.style.left = (ev.clientX - drag.ox) + 'px'; tile.style.top = (ev.clientY - drag.oy) + 'px'; tile.style.transform = 'scale(1.04) rotate(-.6deg)';
    const kids = [...host.children].filter(c => c !== tile);
    const hit = kids.find(c => c !== drag.ph && c.dataset.id && (() => { const r = c.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom; })());
    if (hit && hit.dataset.fixed !== '1') {
      const first = new Map(); kids.forEach(c => { if (c.dataset.id) first.set(c.dataset.id, c.getBoundingClientRect()); });
      const pi = kids.indexOf(drag.ph), hi = kids.indexOf(hit);
      host.insertBefore(drag.ph, pi < hi ? hit.nextSibling : hit);
      prsFlip(kids.filter(c => c.dataset.id), first);
    }
  };
  const up = () => finish(true), cancel = () => finish(false);
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', cancel);
}

/* R5-93: TAG (a teammate on a slide) is parked: redesign-real-data/parked/tag-and-threads/ */

/* ═══ SHARE ══════════════════════════════════════════════════════════════════════════════════════════════════════════ */
function prsShareOpen(ids, trigger) {
  ids = (ids || []).filter(Boolean); if (!ids.length) return;
  const people = prsPeople(), picked = new Map(), st = { perm: 'view', rep: 'once' }, exs = ids.map(prsExOf).filter(Boolean);
  const scrim = prsE('div', 'prs-scrim'); scrim.addEventListener('click', () => prsLayerClose());
  const qi = prsE('input', 'prs-inp', null, { type: 'text', placeholder: 'Add people by name, role or team', 'aria-label': 'Add people', autocomplete: 'off' });
  const res = prsE('div', 'prs-pp', null, { role: 'listbox', 'aria-label': 'People' }), pk = prsE('div', 'prs-sh-pk'), warn = prsE('div', 'prs-sh-w'), send = prsE('button', 'prs-pb', 'Share', { type: 'button', disabled: true });
  const msg = prsE('textarea', 'prs-inp prs-ta', null, { rows: '3', placeholder: 'A message to go with it (optional)', 'aria-label': 'Message', maxlength: '300' });
  const seesBand = p => { const s = prsSees(p, ids), okIds = new Set(s.ok.map(e => e.id)); return prsE('span', 'prs-ab prs-ab-s', exs.map(e => prsE('i', 'prs-ab-c', null, { 'data-s': okIds.has(e.id) ? 'yours' : 'locked', title: e.name + (okIds.has(e.id) ? ': can open' : ': stays locked') }))); };
  const person = (p, picked_) => {
    const s = prsSees(p, ids), b = prsE(picked_ ? 'div' : 'button', 'prs-pr prs-pr-s' + (picked_ ? ' sel' : ''), [prsAv(p),
      prsE('span', 'prs-pr-n', [prsE('b', null, p.name), prsE('i', null, p.role + ' · ' + prsTeamOf(p) + (p.src === 'team' && p.accts.length ? ' · ' + p.accts[0] + (p.accts.length > 1 ? ' +' + (p.accts.length - 1) : '') : p.src === 'sample' ? ' · sample' : '')),
        picked_ && s.no.length ? prsE('small', 'prs-lkn', prsList(s.no.map(e => e.name)) + (s.no.length === 1 ? ' stays' : ' stay') + ' locked for them') : null]),
      prsE('span', 'prs-pr-v', [seesBand(p), prsE('em', null, 'Sees ' + s.ok.length + ' of ' + exs.length)])], picked_ ? null : { type: 'button', role: 'option' });
    if (picked_) { const x = prsE('button', 'prs-pr-x', '×', { type: 'button', 'aria-label': 'Remove ' + p.name }); x.addEventListener('click', () => { picked.delete(p.id); fill(); }); b.append(x); }
    else b.addEventListener('click', () => { picked.set(p.id, p); qi.value = ''; fill(); });
    return b;
  };
  const fill = () => {
    const q = qi.value.trim().toLowerCase(), pool = people.filter(p => !picked.has(p.id) && (!q || (p.name + ' ' + p.role + ' ' + prsTeamOf(p) + ' ' + p.accts.join(' ')).toLowerCase().indexOf(q) >= 0));
    const team = pool.filter(p => p.src === 'team'), smp = pool.filter(p => p.src === 'sample');
    res.replaceChildren();
    const nT = people.filter(p => p.src === 'team').length;
    if (!q && nT && !people.filter(p => p.src === 'team').every(p => picked.has(p.id))) {
      const all = prsE('button', 'prs-ch prs-ch-w', 'Add the whole account team · ' + nT, { type: 'button' });
      all.addEventListener('click', () => { people.filter(p => p.src === 'team').forEach(p => picked.set(p.id, p)); fill(); }); res.append(all);
    }
    if (team.length) { res.append(prsE('p', 'prs-eb', 'Account team' + (team.length > (q ? 8 : 4) ? ' · ' + team.length : ''))); team.slice(0, q ? 8 : 4).forEach(p => res.append(person(p))); }
    if (smp.length) { res.append(prsE('p', 'prs-eb', 'Sample directory · not real people')); smp.slice(0, q ? 8 : 4).forEach(p => res.append(person(p))); }
    if (!team.length && !smp.length) res.append(prsE('p', 'prs-pp-e', picked.size ? 'Everyone matching is already added.' : 'No one matches.'));
    pk.replaceChildren();
    if (picked.size) { pk.append(prsE('p', 'prs-eb', 'Sharing with · ' + picked.size)); [...picked.values()].forEach(p => pk.append(person(p, true))); }
    const lockedP = [...picked.values()].filter(p => prsSees(p, ids).no.length);
    warn.replaceChildren();
    if (lockedP.length) {
      const rq = prsE('button', 'prs-tb2', 'Request access for them', { type: 'button' });
      rq.addEventListener('click', () => { prsToast('Access requested for ' + prsPl(lockedP.length, 'person', 'people') + ' (prototype, nothing sent)'); });
      warn.append(prsE('span', 'prs-lk', prsLockSvg()), prsE('div', 'prs-sh-wt', [prsE('p', null, [prsE('b', null, lockedP.length + ' of ' + picked.size + (picked.size === 1 ? ' person' : ' people') + ' cannot open every slide. '), 'A slide outside someone’s role stays locked for them: sharing never widens access.']), rq]));
    }
    send.disabled = !picked.size; send.textContent = picked.size ? 'Share with ' + picked.size : 'Share';
  };
  qi.addEventListener('input', fill);
  const seg = (items, key) => { const box = prsE('div', 'prs-seg-c prs-seg-3', null, { role: 'group' }); items.forEach(([k, l]) => { const b = prsE('button', null, l, { type: 'button', 'aria-pressed': String(st[key] === k) }); b.addEventListener('click', () => { st[key] = k; box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x.textContent === l))); }); box.append(b); }); return box; };
  const rep = prsE('select', 'prs-inp prs-sel', [['once', 'Share once'], ['week', 'Send again every week'], ['month', 'Send again every month'], ['qbr', 'Send again before each quarterly review']].map(([v, l]) => prsE('option', null, l, { value: v })), { 'aria-label': 'Repeat' });
  rep.addEventListener('change', () => { st.rep = rep.value; });
  const copy = prsE('button', 'prs-sb', 'Copy link', { type: 'button' });
  copy.addEventListener('click', () => { try { if (navigator.clipboard) navigator.clipboard.writeText('Prototype link: no review is stored'); } catch (e) { /* none */ } prsToast('Link copied (prototype: no review is stored)'); });
  const x = prsE('button', 'prs-x prs-x-s', 'Close', { type: 'button', 'aria-label': 'Close the share sheet' }); x.addEventListener('click', () => prsLayerClose());
  const title = PRS.title || prsAutoTitle();
  const el = prsE('aside', 'prs-sheet prs-lyr', [
    prsE('header', 'prs-sh-h', [prsE('div', null, [prsE('p', 'prs-eb', 'Share this review'), prsE('h3', null, title), prsE('p', 'prs-sh-m', exs.length + ' metrics · ' + (PRS.aud === 'customer' ? 'Customer preview' : 'Internal'))]), x]),
    prsE('div', 'prs-sh-b', [qi, res, pk, warn, prsE('p', 'prs-eb', 'What they can do'), seg([['view', 'View'], ['comment', 'Comment'], ['edit', 'Edit']], 'perm'), msg, prsE('p', 'prs-eb', 'Repeat'), rep]),
    prsE('footer', 'prs-sh-f', [copy, send])], { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Share this review' });
  send.addEventListener('click', () => {
    if (!picked.size) return;
    picked.forEach(p => { PRS.shared = PRS.shared.filter(s => s.id !== p.id); PRS.shared.push({ id: p.id, name: p.name, role: p.role, pk: p.pk, perm: st.perm, rep: st.rep, at: Date.now() }); });
    const n = picked.size; prsLayerClose(true); prsShareBadgeFill();
    prsToast('Shared with ' + prsPl(n, 'person', 'people') + ' · can ' + st.perm + ' (prototype, nothing sent)');
  });
  fill();
  prsLayerOpen({ type: 'sheet', el, scrim, trigger, focus: () => qi.focus() });
}
