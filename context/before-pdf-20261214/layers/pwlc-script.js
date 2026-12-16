/* Present · the welcome's Account snapshot (pwlc-), with a three-level progressive disclosure under review (pwsx-).
   A page-only wrapper over the native welcome section, after the approved Role-panel wrapper (r5_pm_access.js).
   - Level 1: the account (name, context) led by the native Overview account-health score (PRS.M.health.score, out of 100) and
     its native caption; one explicit action, "Explore business snapshot". No verdict is invented; a missing score, a customer
     room or a locked profile shows no number.
   - Level 2: the four areas (Finance, Deals, Install base, Service), each the figure its tab leads with (prsWzFig, the welcome's
     own read) with its measure, basis and source tab. These are navigation through the account, not parts of the health score.
   - Level 3: one area opened in place: the lead metric's own native lines and the area's other open metrics (prsPanelFig), each
     with its window and source tab; locked metrics are named, never counted. Facts are cached a model, role, room and access.
   Three review layouts share one state (level, area): Dossier (plates, a dossier beneath), Ledger (rows that open in place) and
   Focus (a strip that becomes a rail beside the area). Dossier was chosen (7 Dec); the other two are not selectable.
   Esc steps back one level (via a prsBack wrapper), focus returns to the control that opened it. The presentation's selection,
   scope and depth are never written. Your access keeps the native count heading, then Available and Locked lists and one Request
   access button (a reason form; recorded in this browser only, never delivered, never unlocks). The native area cards are removed.
   DEV demo policy (pwar-): Sales · District manager also holds Pricing and Reliability locked (prototype only, not company RBAC). */
(() => {
  'use strict';
  const ORDER = { fin: ['bk', 'rn', 'ltv'], deals: ['pipe', 'wl', 'pr'], ib: ['fleet', 'lc', 'cp', 'rel'], svc: ['svc'] };
  /* the native caption (prsPanelFig .cap) -> the measure and basis; a null basis is a figure as of the registers' date */
  const CAP = {
    'net bookings, last 12 months': ['Net bookings', 'Last 12 months'],
    'of renewals due in the next 12 months': ['Renewals due', 'Next 12 months'],
    'modelled lifetime value, net of cost': ['Modelled lifetime value', 'Net of cost'],
    'open pipeline': ['Open pipeline', null],
    'open renewals': ['Open renewals', null],
    'of decided bids won': ['Decided bids won', null],
    'discount off list, every booking': ['Discount off list', 'Every booking'],
    'arrays installed': ['Arrays installed', null],
    'arrays whose support ends within 12 months': ['Arrays whose support ends', 'Within 12 months'],
    'of usable capacity used': ['Usable capacity used', null],
    'of licenses kept every promise': ['Licenses that kept every promise', null],
    'of arrays with no disruption all year': ['Arrays with no disruption', 'All year'],
    'open escalations': ['Open escalations', null],
    'cases opened in the last 90 days': ['Cases opened', 'Last 90 days'],
    'case satisfaction, last 12 months': ['Case satisfaction', 'Last 12 months']
  };
  /* a native line's window where it is not the metric's own ('@' = as of the registers' date) */
  const LW = { bk: [null, 'Prior 12 months'], rn: [null, 'Last 12 months'], lc: ['Next 12 months', null], cases: [null, '@'], cx: [null, null] };
  const DOMAINS = ['fin', 'deals', 'ib', 'svc'];
  const LAYOUTS = [
    { k: 'dossier', n: 'Dossier', d: 'Four plates; an area opens a dossier beneath them' },
    { k: 'ledger', n: 'Ledger', d: 'One list; an area opens in its own row' },
    { k: 'focus', n: 'Focus', d: 'One strip; an area opens beside a rail of the four' }];
  const cap1 = s => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
  const low1 = s => String(s || '').charAt(0).toLowerCase() + String(s || '').slice(1);
  const bad = s => s == null || String(s) === '' || /NaN|undefined|\bnull\b/.test(String(s));
  const tabN = id => PRS_TABN[id] || id;
  const glyph = (d, cls) => prsSvg('svg', { viewBox: '0 0 24 24', width: 16, height: 16, class: 'prs-lg ' + (cls || ''), 'aria-hidden': 'true' }, [prsSvg('path', { d })]);
  const CHEV = 'M6 9.5l6 6 6-6', CLOSE = 'M7 7l10 10M17 7L7 17', NEXT = 'M9.5 6l6 6-6 6';

  /* one state for the live snapshot; a new account, role, room or portfolio starts again at Level 1 */
  /* Dossier is the chosen layout (user, 7 Dec); Ledger and Focus stay in the code as history, not selectable, and an old
     'pwsx-layout' browser value is ignored */
  const S = { layout: 'dossier', key: '', level: 1, dom: null };
  let introUntil = 0;
  const keyOf = M => [(M && M.A) || '', PRS.role, PRS.aud, M && M.port ? 'port' : ''].join('|');
  let uid = 0;

  /* the area's lead, from the native access test and the native figure */
  function read(C, M) {
    const X = { role: PRS.role }, ids = (ORDER[C.k] || []).filter(id => C.ids.includes(id)).concat(C.ids.filter(id => !(ORDER[C.k] || []).includes(id)));
    const acc = C.ids.map(id => ({ id, A: prsTabAccess(X, id) })), auth = ids.filter(id => prsTabAccess(X, id).ok);
    /* a customer room drops the internal-only tabs (the native PRS_EX cust flag, as prsDeck does) before a lead is read */
    const inRoom = id => { if (PRS.aud !== 'customer') return true; const ex = typeof prsExOf === 'function' ? prsExOf(id) : null; return !(ex && !ex.cust); };
    const open = auth.filter(inRoom), hid = auth.filter(id => !inRoom(id));
    for (const id of open) {
      let F = null; try { F = prsWzFig(id, M); } catch (e) { F = null; }
      if (F && F.ok && F.t != null && String(F.t) !== '' && !/NaN|undefined|null/.test(String(F.t))) return { st: 'fig', id, F, form: prsTabAccess(X, id).form, acc };
    }
    return open.length ? { st: 'none', id: open[0], acc } : hid.length ? { st: 'hidden', hid, acc } : { st: 'locked', acc };
  }
  function lead(C, M, asOf) {
    const R = read(C, M), held = R.acc.filter(a => !a.A.ok);
    if (R.st === 'fig') { const F = R.F, m = CAP[F.cap] || [cap1(F.cap), null]; return { C, R, st: 'fig', label: m[0], t: String(F.t), u: F.u || '', basis: m[1] || asOf, src: tabN(R.id) + ' tab' }; }
    if (R.st === 'none') { const m = CAP[PRS_SCAP[R.id]] || null; return { C, R, st: 'none', label: m ? m[0] : tabN(R.id), basis: asOf, src: tabN(R.id) + ' tab' }; }
    if (R.st === 'hidden') return { C, R, st: 'hidden', label: 'Internal only', basis: prsList(R.hid.map(tabN)) + ' not shown to a customer', src: '' };
    const names = held.map(a => tabN(a.id));   /* a request never changes the state: locked stays locked */
    return { C, R, st: 'locked', label: 'Outside your access', src: '', names, basis: prsList(names) + (names.length === 1 ? ' is locked' : ' are locked') };
  }
  const leadFig = (L, cls) => L.st === 'fig' ? prsE('span', cls, [L.t, L.u ? prsE('i', null, L.u) : null])
    : L.st === 'none' ? prsE('span', cls + ' pwlc-na', 'Nothing on record') : L.st === 'hidden' ? prsE('span', cls + ' pwlc-na', 'Customer room') : prsE('span', cls + ' pwlc-lk', prsLockSvg());
  const leadAria = L => L.st === 'fig' ? L.C.n + ': ' + L.label + ', ' + L.t + (L.u ? ' ' + L.u : '') + ', ' + low1(L.basis) + '. From the ' + L.src
    : L.st === 'none' ? L.C.n + ': ' + L.label + ', nothing on record' : L.st === 'hidden' ? L.C.n + ': internal only. ' + L.basis : L.C.n + ': outside your access. ' + L.basis;

  /* Level 3: the lead's own native lines and the area's other open metrics, each with its window and source tab.
     Only a tab the role opens is read; a customer room drops the internal-only tabs; partial access reads only what it opens. */
  const CACHE = new WeakMap();
  function facts(C, M, asOf) {
    const X = { role: PRS.role }, cust = PRS.aud === 'customer';
    const ids = (ORDER[C.k] || []).filter(id => C.ids.includes(id)).concat(C.ids.filter(id => !(ORDER[C.k] || []).includes(id)));
    const sig = ids.map(id => { const A = prsTabAccess(X, id); return id + ':' + (A.ok ? A.form : A.st); }).join(',');
    let bucket = CACHE.get(M); if (!bucket) { bucket = new Map(); CACHE.set(M, bucket); }
    const ck = [C.k, PRS.role, PRS.aud, sig, asOf].join('|');
    if (bucket.has(ck)) return bucket.get(ck);
    const R = read(C, M), out = { lines: [], figs: [], locked: [], none: [], hidden: [], tabs: [], part: [] };
    const win = (id, i, basis) => { const o = LW[id] && LW[id][i]; return o === '@' ? asOf : o || basis; };
    for (const id of ids) {
      const A = prsTabAccess(X, id);
      if (!A.ok) { out.locked.push({ n: tabN(id), pend: A.st === 'pending' }); continue; }
      const ex = typeof prsExOf === 'function' ? prsExOf(id) : null;
      if (cust && ex && !ex.cust) { out.hidden.push(tabN(id)); continue; }
      const full = A.form === 'full' && !(M && M.port), src = tabN(id) + ' tab';
      let any = false;
      for (const pid of (id === 'svc' ? ['esc', 'cases', 'cx'] : [id])) {
        let F = null; try { F = prsPanelFig(pid, M, X); } catch (e) { F = null; }
        if (!F || !F.ok || bad(F.t)) continue;
        any = true;
        const m = CAP[F.cap] || [cap1(F.cap), null], basis = m[1] || asOf;
        if (R.st === 'fig' && R.id === id && R.F && R.F.cap === F.cap) {
          let ls = [];
          if (full) ls = (F.lines || []).map((x, i) => ({ x, i })).filter(o => typeof o.x === 'string' && !bad(o.x));
          else if (A.form === 'part' && id === 'pipe' && typeof prsHead === 'function') {   /* the native partial line: renewal deals only */
            const h = prsHead(id, M, 'part'); if (h && typeof h.d === 'string' && !bad(h.d)) ls = [{ x: cap1(h.d), i: -1 }];
          }
          ls.slice(0, 2).forEach(o => out.lines.push({ text: o.x, win: o.i < 0 ? asOf : win(pid, o.i, basis), src }));
        } else {
          const sub = full ? ((F.lines || []).filter(x => typeof x === 'string' && !bad(x))[0] || null) : null;
          out.figs.push({ id: pid, t: String(F.t), u: F.u || '', label: m[0], win: basis, src, sub });
        }
      }
      if (any) out.tabs.push(tabN(id)); else out.none.push(tabN(id));
      if (A.form === 'part') out.part.push(tabN(id));
    }
    out.figs = out.figs.slice(0, 3);
    if (out.lines.length + out.figs.length >= 4) out.figs.forEach(f => { f.sub = null; });
    bucket.set(ck, out);
    return out;
  }

  /* ── Level 1: the account hero. Identity and native firmographics (M.co) on the left; the native health score on the Whisper
     pane with the template Cell Form lattice in its corner (exact __DK2_ASSETS path data, as the slides' band draws it). ── */
  function cellForm() {
    const P = window.__DK2_ASSETS && window.__DK2_ASSETS.mesh && window.__DK2_ASSETS.mesh.planes; if (!P) return null;
    return prsE('span', 'pwsx-cf', prsSvg('svg', { viewBox: '0 0 12192 6858', preserveAspectRatio: 'xMaxYMid slice', 'aria-hidden': 'true', focusable: 'false' },
      Object.keys(P).sort().map(k => prsSvg('path', { d: P[k], class: 'pwsx-cfc' }))), { 'aria-hidden': 'true' });
  }
  function health(M, asOf) {
    const A = prsTabAccess({ role: PRS.role }, 'health'), score = M && M.health && M.health.score;
    const quiet = why => prsE('div', 'pwsx-hp pwsx-hq', [cellForm(), prsE('span', 'pwsx-hk', [prsE('b', null, 'Account health'), prsE('small', null, 'Overview score')]), prsE('p', 'pwsx-hw', why)],
      { role: 'group', 'aria-label': 'Account health: ' + low1(why) });
    if (PRS.aud === 'customer') return quiet('Internal only: not shown to a customer.');
    if (!A.ok) return quiet('Outside your access.');
    if (score == null || !Number.isFinite(Number(score))) return quiet('No score on record for this account.');
    let H = null; try { H = typeof prsHead === 'function' ? prsHead('health', M) : null; } catch (e) { H = null; }
    const ctx = H ? [H.c, H.d].filter(x => typeof x === 'string' && !bad(x)).map(cap1) : [];
    return prsE('div', 'pwlc-health pwsx-hp pwsx-hl', [cellForm(),
      prsE('span', 'pwlc-health-label', [prsE('b', null, 'Account health'), prsE('small', null, 'Overview score · ' + low1(asOf))]),
      prsE('span', 'pwlc-health-value', [prsE('strong', null, String(score)), prsE('small', null, '/ 100')]),
      ctx.length ? prsE('span', 'pwsx-hc', ctx.map(x => prsE('span', null, prsEm(x)))) : null
    ], { role: 'group', 'aria-label': 'Account health: ' + score + ' out of 100. Source: Overview account-health model' + (ctx.length ? '. ' + ctx.join('. ') : '') + '.',
      'data-health-score': String(score) });
  }
  function slab(M, asOf, lv, id2, intro) {
    const c = (M && M.co) || {}, name = (M && M.name) || '';
    const ini = name.split(/\s+/).filter(w => /^[A-Za-z]/.test(w)).slice(0, 2).map(w => w.charAt(0).toUpperCase()).join('');
    let since = null; try { since = c.since && typeof prsMon === 'function' ? prsMon(c.since) : null; } catch (e) { since = null; }
    const firm = [['Segment', [c.seg, c.tier].filter(Boolean).join(' · ')], ['Industry', c.vertical], ['Sub-accounts', c.subs ? prsN(c.subs) : null], ['Customer since', since]]
      .filter(f => f[1] && !bad(f[1]));
    const idn = prsE('div', 'pwlc-id pwsx-idn', [
      prsE('div', 'pwsx-idt', [ini ? prsE('span', 'pwsx-mono', ini, { 'aria-hidden': 'true' }) : null, prsE('h2', null, 'Account snapshot')]),
      name ? prsE('p', 'pwsx-nm', name) : null,
      firm.length ? prsE('dl', 'pwsx-fmg', firm.map(f => prsE('div', null, [prsE('dt', null, f[0]), prsE('dd', null, f[1])]))) : null]);
    const keys = prsE('span', 'pwsx-keys', DOMAINS.map(d => prsE('i', null, null, { 'data-area': d })), { 'aria-hidden': 'true' });
    const ex = prsE('button', 'pwsx-ex', [keys, prsE('span', null, lv > 1 ? 'Collapse business snapshot' : 'Explore business snapshot'), glyph(CHEV, 'pwsx-chv')],
      { type: 'button', 'aria-expanded': String(lv > 1), 'aria-controls': id2, 'data-pwsx': 'ex', 'data-pwsx-f': 'explore' });
    return prsE('div', 'pwsx-slab' + (intro ? ' pwsx-intro' : ''), [
      prsE('div', 'pwsx-hero', [idn, health(M, asOf)]),
      prsE('div', 'pwsx-act', [ex, prsE('p', 'pwsx-hint', 'Finance, Deals, Install base and Service, each read from its own tab. They are not parts of the health score.')])]);
  }

  /* ── Level 3: one area, in place ── */
  function factList(Fx) {
    const items = Fx.lines.map(f => prsE('li', 'pwsx-f pwsx-fl', [prsE('p', 'pwsx-ft', prsEm(f.text)), prsE('span', 'pwsx-fw', f.win + ' · ' + f.src)]))
      .concat(Fx.figs.map(f => prsE('li', 'pwsx-f pwsx-ff', [prsE('span', 'pwsx-fv', [f.t, f.u ? prsE('i', null, f.u) : null]), prsE('span', 'pwsx-fm', f.label),
        prsE('span', 'pwsx-fw', f.win + ' · ' + f.src), f.sub ? prsE('p', 'pwsx-fs', prsEm(f.sub)) : null])));
    return items.length ? prsE('ul', 'pwsx-fx', items, { 'data-n': String(items.length) }) : null;
  }
  function dossier(C, M, asOf, L, hid) {
    const Fx = facts(C, M, asOf), notes = [];
    const lockN = Fx.locked.map(x => x.n);
    if (L.st !== 'locked' && lockN.length) notes.push(prsE('li', null, [prsLockSvg(), prsList(lockN) + ' outside your access']));
    if (Fx.part.length) notes.push(prsE('li', null, prsList(Fx.part) + ': renewals only on your profile'));
    const onlyHidden = Fx.hidden.length && !Fx.tabs.length && !Fx.none.length;
    if (Fx.hidden.length && !onlyHidden) notes.push(prsE('li', null, prsList(Fx.hidden) + ': internal only, not shown to a customer'));
    if (Fx.none.length && L.st !== 'none') notes.push(prsE('li', null, prsList(Fx.none) + ': nothing on record'));
    const sep = () => prsE('span', 'pwsx-sep', '/', { 'aria-hidden': 'true' });
    const crumbs = prsE('nav', 'pwsx-cr', [
      prsE('button', 'pwsx-crb', 'Account snapshot', { type: 'button', 'data-pwsx': 'go', 'data-v': '1' }), sep(),
      prsE('button', 'pwsx-crb', 'Business snapshot', { type: 'button', 'data-pwsx': 'go', 'data-v': '2' }), sep(),
      prsE('span', 'pwsx-crc', C.n, { 'aria-current': 'location' })], { 'aria-label': 'Snapshot levels' });
    const close = prsE('button', 'pwsx-x', [glyph(CLOSE), prsE('span', null, 'Back to areas')], { type: 'button', 'data-pwsx': 'go', 'data-v': '2', 'aria-label': 'Close ' + C.n + ', back to the four areas' });
    const from = L.st === 'locked' ? 'Outside your access' : Fx.tabs.length ? 'From the ' + prsList(Fx.tabs) + (Fx.tabs.length === 1 ? ' tab' : ' tabs') : onlyHidden ? 'Internal only' : 'Nothing on record';
    let body;
    if (L.st === 'locked') body = prsE('p', 'pwsx-msg', [prsLockSvg(), C.n + ' is outside your access. ' + L.basis + '.']);
    else body = factList(Fx) || prsE('p', 'pwsx-msg', onlyHidden ? 'Internal only: ' + prsList(Fx.hidden) + ' ' + (Fx.hidden.length === 1 ? 'is' : 'are') + ' not shown to a customer.' : L.st === 'none' ?'Nothing on record in ' + prsList(Fx.none.length ? Fx.none : [C.n]) + ', ' + low1(asOf) + '.' : 'No further figures on record for ' + C.n + '.');
    const acc = Fx.locked.length || L.st === 'locked' ? prsE('button', 'pwsx-acc', [prsE('span', null, 'Request in Your access'), glyph(NEXT)], { type: 'button', 'data-pwsx': 'acc', 'data-v': C.k }) : null;
    return [prsE('div', 'pwsx-dh', [crumbs, close]),
      prsE('div', 'pwsx-dt', [prsE('span', 'pwsx-di', prsWcIcon(C.k, 'pwsx-ic')), prsE('div', null, [prsE('h3', null, C.n, { id: hid }), prsE('p', null, from)])]),
      body, notes.length || acc ? prsE('div', 'pwsx-nb', [notes.length ? prsE('ul', 'pwsx-nt', notes) : null, acc]) : null];
  }

  /* ── Level 2 and 3 in the three layouts ── */
  const trig = (L, cls, kids, id3, open) => prsE('button', cls, kids, { type: 'button', 'data-area': L.C.k, 'data-state': L.st, 'data-src': L.st === 'fig' || L.st === 'none' ? L.R.id : null,
    'aria-expanded': String(open), 'aria-controls': id3, 'aria-label': leadAria(L) + '. ' + (open ? 'Close ' + L.C.n : 'Open ' + L.C.n + ' details'), 'data-pwsx': 'dom', 'data-v': L.C.k, 'data-pwsx-f': 'dom-' + L.C.k });
  const head = (L, small) => prsE('span', 'pwlc-ph', [prsE('span', 'pwlc-pi', prsWcIcon(L.C.k, 'pwlc-ic')), prsE('span', 'pwlc-an', L.C.n), small === false ? null : prsE('span', 'pwlc-ps', L.src)]);
  const region = (C, id3, hid, cls, kids, anim) => prsE('div', cls + (anim ? ' ' + anim : ''), kids, { id: id3, role: 'region', 'aria-labelledby': hid, 'data-area': C.k });

  function dossierLayout(Ls, M, asOf, o) {
    const sel = S.level === 3 ? S.dom : null, i = Ls.findIndex(L => L.C.k === sel);
    const plates = Ls.map((L, j) => {
      const open = L.C.k === sel;
      const b = trig(L, 'pwlc-pl pwsx-pl' + (open ? ' pwsx-on' : ''), [head(L),
        prsE('span', 'pwlc-pb', [prsE('span', 'pwlc-lb', L.label), leadFig(L, 'pwlc-fg'), prsE('span', 'pwlc-bs', L.basis)]),
        prsE('span', 'pwlc-pf', [prsE('span', 'pwlc-nt', open ? 'Close details' : L.st === 'locked' ? 'Access and requests' : 'Details'), prsE('span', 'pwlc-go', glyph(CHEV))])], o.id3, open);
      b.style.order = String(j * 2);
      if (o.anim === 'pwsx-in') b.style.setProperty('--pwsx-i', String(j));
      return b;
    });
    const kids = plates.slice();
    if (i >= 0) { const d = region(Ls[i].C, o.id3, o.hid, 'pwsx-dz', dossier(Ls[i].C, M, asOf, Ls[i], o.hid), o.anim3); d.style.order = String(i * 2 + 1); kids.push(d); }
    return [prsE('div', 'pwlc-g pwsx-g' + (o.anim === 'pwsx-in' ? ' pwsx-in' : ''), kids)];
  }
  function ledgerLayout(Ls, M, asOf, o) {
    const sel = S.level === 3 ? S.dom : null;
    return [prsE('div', 'pwsx-lg' + (o.anim === 'pwsx-in' ? ' pwsx-in' : ''), Ls.map((L, j) => {
      const open = L.C.k === sel;
      const row = trig(L, 'pwsx-lr' + (open ? ' pwsx-on' : ''), [
        prsE('span', 'pwsx-lc1', [prsE('span', 'pwlc-pi', prsWcIcon(L.C.k, 'pwlc-ic')), prsE('span', 'pwsx-ln', [prsE('b', null, L.C.n), prsE('small', null, L.src || (L.st === 'hidden' ? 'Customer room' : 'Access'))])]),
        prsE('span', 'pwsx-lc2', [prsE('span', 'pwsx-lm', L.label), prsE('span', 'pwsx-lw', L.basis)]),
        leadFig(L, 'pwsx-lv'), prsE('span', 'pwlc-go', glyph(CHEV))], o.id3, open);
      const wrap = prsE('div', 'pwsx-li', [row, open ? region(L.C, o.id3, o.hid, 'pwsx-lx', dossier(L.C, M, asOf, L, o.hid), o.anim3) : null], { 'data-area': L.C.k });
      if (o.anim === 'pwsx-in') wrap.style.setProperty('--pwsx-i', String(j));
      return wrap;
    }))];
  }
  function focusLayout(Ls, M, asOf, o) {
    const sel = S.level === 3 ? S.dom : null, i = Ls.findIndex(L => L.C.k === sel);
    if (i < 0) return [prsE('div', 'pwsx-st' + (o.anim === 'pwsx-in' ? ' pwsx-in' : ''), Ls.map((L, j) => {
      const b = trig(L, 'pwsx-sg', [head(L, false), prsE('span', 'pwsx-sl', L.label), leadFig(L, 'pwsx-sv'), prsE('span', 'pwsx-sb', [prsE('span', null, L.basis), prsE('span', 'pwsx-ss', L.src)]),
        prsE('span', 'pwsx-so', [prsE('span', null, L.st === 'locked' ? 'Access' : 'Open'), glyph(NEXT)])], o.id3, false);
      if (o.anim === 'pwsx-in') b.style.setProperty('--pwsx-i', String(j));
      return b;
    }))];
    const rail = prsE('div', 'pwsx-rl', Ls.map(L => {
      const open = L.C.k === sel;
      return trig(L, 'pwsx-rb' + (open ? ' pwsx-on' : ''), [prsE('span', 'pwlc-pi', prsWcIcon(L.C.k, 'pwlc-ic')),
        prsE('span', 'pwsx-rn', [prsE('b', null, L.C.n), prsE('small', null, L.label)]), leadFig(L, 'pwsx-rv')], o.id3, open);
    }), { role: 'group', 'aria-label': 'Areas' });
    return [prsE('div', 'pwsx-fc' + (o.anim3 === 'pwsx-in' ? ' pwsx-grow' : ''), [rail, region(Ls[i].C, o.id3, o.hid, 'pwsx-fp', dossier(Ls[i].C, M, asOf, Ls[i], o.hid), o.anim3)])];
  }

  function fill(root, o) {
    o = o || {};
    const M = root.__M, asOf = root.__asOf, n = ++uid, id2 = 'pwsx-' + n + '-l2', id3 = 'pwsx-' + n + '-l3', hid = 'pwsx-' + n + '-h3';
    const key = keyOf(M); if (S.key !== key) { S.key = key; S.level = 1; S.dom = null; }
    if (S.level === 3 && !DOMAINS.includes(S.dom)) S.level = 2;
    root.dataset.layout = S.layout; root.dataset.level = String(S.level); root.dataset.dom = S.level === 3 ? S.dom : '';
    const l2 = prsE('div', 'pwsx-l2', null, { id: id2, role: 'region', 'aria-label': 'Business snapshot' });
    if (S.level < 2) l2.hidden = true;
    else {
      const Ls = prsAreas().map(C => lead(C, M, asOf)), oo = { id3, hid, anim: o.anim === 'l2' ? 'pwsx-in' : null, anim3: o.anim === 'l3' ? 'pwsx-in' : o.anim === 'sw' ? 'pwsx-sw' : null };
      l2.append(...({ dossier: dossierLayout, ledger: ledgerLayout, focus: focusLayout }[S.layout] || dossierLayout)(Ls, M, asOf, oo));
    }
    /* the first entry reveal: only the first welcome renders of the page load (boot may draw twice), never on Explore or Back */
    const now = Date.now(); if (!introUntil) introUntil = now + 1500;
    const intro = !o.anim && !o.focus && now < introUntil && S.level === 1 && !prsReduced();
    root.replaceChildren(slab(M, asOf, S.level, id2, intro), l2);
    if (o.focus) {
      const f = root.querySelector('[data-pwsx-f="' + o.focus + '"]');
      if (f) { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }
    }
    if (o.anim === 'l3' || o.reveal) {
      const r = root.querySelector('#' + id3) || root.querySelector('#' + id2);
      if (r && r.getBoundingClientRect().bottom > window.innerHeight) { try { r.scrollIntoView({ behavior: o.kbd || prsReduced() ? 'auto' : 'smooth', block: 'nearest' }); } catch (e) { /* none */ } }
    }
  }

  function go(root, level, dom, kbd, focus) {
    const prev = S.level;
    S.level = level; S.dom = level === 3 ? dom : null;
    const still = kbd || prsReduced();
    const anim = still ? null : level === 2 && prev === 1 ? 'l2' : level === 3 && prev < 3 ? 'l3' : level === 3 ? 'sw' : null;
    fill(root, { anim, focus, kbd, reveal: level === 3 });
  }
  function back(root) {
    if (S.level === 3) { const d = S.dom; go(root, 2, null, true, 'dom-' + d); return true; }
    if (S.level === 2) { go(root, 1, null, true, 'explore'); return true; }
    return false;
  }

  /* Link to Your access's one Request access button (the area cards are gone) without changing selection, depth or role. */
  function reveal(from) {
    const sec = from.closest('.prs-wc-acs'), card = sec && (sec.querySelector('.prs-acp .pwar-cta:not([disabled])') || sec.querySelector('.prs-acp')); if (!card) return;
    if (!card.hasAttribute('tabindex')) card.setAttribute('tabindex', '-1');
    try { card.scrollIntoView({ behavior: prsReduced() ? 'auto' : 'smooth', block: 'center' }); } catch (e) { card.scrollIntoView(); }
    try { card.focus({ preventScroll: true }); } catch (e) { /* none */ }
    card.classList.remove('pwlc-hit'); void card.offsetWidth; card.classList.add('pwlc-hit');
    clearTimeout(card.__pwlcT); card.__pwlcT = setTimeout(() => card.classList.remove('pwlc-hit'), 1600);
  }

  function onClick(e) {
    const root = e.currentTarget, t = e.target.closest('[data-pwsx]'); if (!t || !root.contains(t)) return;
    const a = t.dataset.pwsx, v = t.dataset.v, kbd = e.detail === 0;
    if (a === 'ex') go(root, S.level > 1 ? 1 : 2, null, kbd, 'explore');
    else if (a === 'dom') { if (S.level === 3 && S.dom === v) go(root, 2, null, kbd, 'dom-' + v); else go(root, 3, v, kbd, 'dom-' + v); }
    else if (a === 'go') { const d = S.dom; go(root, +v, null, kbd, +v === 1 ? 'explore' : 'dom-' + d); }
    else if (a === 'acc') reveal(root);
  }

  /* the current domain set (A, B or C), from the colour study's own registry */
  function tint(snap) {
    const k = document.documentElement.dataset.pdcPalette || 'A', P = window.__pdc && window.__pdc.palettes && window.__pdc.palettes[k];
    if (!P) return false;
    DOMAINS.forEach(d => { const t = P.tones[d]; if (t) snap.style.setProperty('--pwlc-' + d, t[1]); });
    snap.dataset.palette = k; return true;
  }
  const tintAll = () => document.querySelectorAll('.pwlc-snap').forEach(tint);

  function snapshot(M) {
    const root = prsE('div', 'pwlc-snap pwsx', null, { role: 'region', 'aria-label': 'Account snapshot' });
    root.__M = M; root.__asOf = M && M.T ? 'As of ' + prsDay(M.T, true) : 'From the registers';
    root.addEventListener('click', onClick);
    fill(root);
    tint(root);
    return root;
  }

  /* ── DEV demo access policy (pwar-). PROTOTYPE ONLY, not a company RBAC change: the Sales · District manager profile also
     holds Pricing and Reliability locked, beside its natively locked CLV (no margin class). It is applied once, at the native
     access source (prsHasFor), so prsAccess / prsAcc / prsTabAccess / prsDeck, and with them the counts, the snapshot, setup,
     the deck, the stage and the thumbnail cache key, all read the same answer. A data class that only a demo-locked metric
     needs (Pricing's discount class) is withheld from the profile's other slides too, so no discount figure leaks. A native
     grant cannot lift a demo lock. Other profiles keep their native classes untouched. ── */
  const DEMO_LOCKS = { 'sales.dm': ['pr', 'rel'] };
  const demoLocked = (role, id) => !!(DEMO_LOCKS[role] && DEMO_LOCKS[role].indexOf(id) >= 0);
  const SOLE = {};
  function soleFor(role) {   /* the classes only a demo-locked metric needs, read from the native registry */
    if (SOLE[role]) return SOLE[role];
    const L = DEMO_LOCKS[role] || [], keep = new Set(), out = [];
    PRS_EX.forEach(e => { if (e.need && e.need.length && L.indexOf(e.id) < 0) e.need.concat(e.alt || []).forEach(c => keep.add(c)); });
    L.forEach(id => { const e = prsExOf(id); (e && e.need || []).forEach(c => { if (!keep.has(c) && out.indexOf(c) < 0) out.push(c); }); });
    return (SOLE[role] = out);
  }
  function installPolicy() {
    const nativeHas = prsHasFor;
    prsHasFor = function (role, ex) {
      const has = nativeHas.apply(this, arguments);
      if (!DEMO_LOCKS[role]) return has;
      soleFor(role).forEach(c => { has[c] = 0; });
      if (ex && demoLocked(role, ex.id)) (ex.need || []).concat(ex.alt || []).forEach(c => { has[c] = 0; });
      return has;
    };
    /* a person on a share or an alert: their own profile decides, with the same demo locks */
    if (typeof prsSees === 'function') {
      const nativeSees = prsSees;
      prsSees = function (p) {
        const r = nativeSees.apply(this, arguments), L = p && p.pk && DEMO_LOCKS[p.pk];
        if (L && r && r.ok) { const lk = r.ok.filter(ex => L.indexOf(ex.id) >= 0); if (lk.length) { r.ok = r.ok.filter(ex => lk.indexOf(ex) < 0); r.no = (r.no || []).concat(lk); } }
        return r;
      };
    }
    /* the cover's figure row reads Reliability straight from the model where the install-base class is held: a demo-locked
       Reliability is masked there (a view of the model without it), never shown */
    const cov = typeof prsExOf === 'function' ? prsExOf('cover') : null;
    if (cov && typeof cov.build === 'function' && !cov.__pwar) {
      const nb = cov.build;
      cov.build = function (M, X) { if (M && M.rel && X && demoLocked(X.role, 'rel')) { const V = Object.create(M); V.rel = null; return nb.call(this, V, X); } return nb.apply(this, arguments); };
      cov.__pwar = true;
    }
    /* every native "Request access" entry (Your access, setup's Metrics, the lens, the stage poster) opens the reason form for a
       locked metric; nothing is ever pending, so no approval simulator can appear */
    const nativeAsk = prsAsk;
    prsAsk = function (ex, trigger) {
      try { if (ex && !prsTabAccess({ role: PRS.role }, ex.id).ok) return askForm(ex.id, trigger); } catch (e) { /* the native ask */ }
      return nativeAsk.apply(this, arguments);
    };
    const nativeApprove = prsApprove;
    prsApprove = function (ex) { if (ex && demoLocked(PRS.role, ex.id)) return; return nativeApprove.apply(this, arguments); };
    try { if (PRS.cache && PRS.cache.clear) PRS.cache.clear(); } catch (e) { /* none */ }   /* nothing drawn before the policy is reused */
  }

  /* ── Requests: recorded in this browser only (localStorage, with a memory fallback). Nothing is sent anywhere. ── */
  const RQ_KEY = 'pwar-access-requests-v1', RQ_MEM = {};
  function rqRead() { let s = {}; try { s = JSON.parse(localStorage.getItem(RQ_KEY) || '{}') || {}; } catch (e) { s = {}; } return Object.assign({}, s, RQ_MEM); }
  function rqPut(o) {
    const k = [o.account, o.person, o.role, o.metric].join('|'); RQ_MEM[k] = o;
    try { const s = JSON.parse(localStorage.getItem(RQ_KEY) || '{}') || {}; s[k] = o; localStorage.setItem(RQ_KEY, JSON.stringify(s)); return 'local'; } catch (e) { return 'memory'; }
  }
  const lockedNow = () => prsAcc(PRS.role).filter(a => a.st !== 'yours').map(a => a.ex.id);
  const RQ_MAX = 600;
  let fuid = 0;
  function askForm(pre, trigger) {
    const ids = lockedNow(); if (!ids.length) return;
    const n = ++fuid, hid = 'pwar-' + n + '-h', did = 'pwar-' + n + '-d', sid = 'pwar-' + n + '-m', tid = 'pwar-' + n + '-r', cid = 'pwar-' + n + '-c';
    const r = prsRole(PRS.role), M = PRS.M, acct = M && !M.port ? M.name : M && M.port ? prsPl(M.port.n, 'account') : '';
    const sel = prsE('select', 'pwar-sel', [prsE('option', null, 'Choose a locked metric', { value: '' })].concat(ids.map(id => prsE('option', null, tabN(id), { value: id }))),
      { id: sid, required: '', 'aria-required': 'true' });
    sel.value = ids.indexOf(pre) >= 0 ? pre : '';
    const ta = prsE('textarea', 'pwar-ta', null, { id: tid, required: '', 'aria-required': 'true', maxlength: String(RQ_MAX), rows: '4', 'aria-describedby': cid,
      placeholder: 'The business purpose, e.g. the customer review it is for' });
    const cnt = prsE('span', 'pwar-cnt', '0 / ' + RQ_MAX, { id: cid });
    const send = prsE('button', 'prs-pb pwar-send', 'Send request', { type: 'submit', disabled: '' }), cancel = prsE('button', 'prs-tb2 pwar-cancel', 'Cancel', { type: 'button' });
    const x = prsE('button', 'pwar-x', glyph(CLOSE), { type: 'button', 'aria-label': 'Close' });
    const form = prsE('form', 'pwar-f', [
      prsE('div', 'pwar-fd', [prsE('label', null, 'Metric', { for: sid }), sel]),
      prsE('div', 'pwar-fd', [prsE('span', 'pwar-lb', [prsE('label', null, 'Why do you need access?', { for: tid }), cnt]), ta]),
      prsE('p', 'pwar-note', [prsLockSvg(), 'Prototype · recorded in this browser, not delivered']),
      prsE('div', 'pwar-ft', [cancel, send])], { novalidate: '' });
    const el = prsE('div', 'prs-lyr pwar-dlg', [
      prsE('div', 'pwar-hd', [prsE('h3', null, 'Request access', { id: hid }), x]),
      prsE('p', 'pwar-ctx', [acct ? prsE('b', null, acct) : null, (acct ? ' · ' : '') + 'as ' + r.full], { id: did }), form],
      { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': hid, 'aria-describedby': did });
    const scrim = prsE('div', 'pwar-scrim', null, { 'aria-hidden': 'true' });
    const valid = () => !!sel.value && ids.indexOf(sel.value) >= 0 && ta.value.trim().length > 0;
    const sync = () => { send.disabled = !valid(); cnt.textContent = ta.value.length + ' / ' + RQ_MAX; };
    sel.addEventListener('change', sync); ta.addEventListener('input', sync);
    [x, cancel].forEach(b => b.addEventListener('click', () => prsLayerClose()));
    scrim.addEventListener('click', () => prsLayerClose());
    form.addEventListener('submit', e => {
      e.preventDefault(); if (!valid()) return;
      let person = ''; try { const u = prsUser(); person = String(u.id || u.email || u.name || ''); } catch (e2) { person = ''; }
      const metric = sel.value, at = Date.now();
      const where = rqPut({ account: (M && M.A) || '', person, role: PRS.role, metric, reason: ta.value.trim().slice(0, RQ_MAX), at, delivered: false });
      const done = prsE('button', 'prs-pb pwar-done', 'Done', { type: 'button' }); done.addEventListener('click', () => prsLayerClose());
      const st = prsE('div', 'pwar-ok', [
        prsE('p', 'pwar-okt', [prsCheckSvg(), 'Request recorded']),
        prsE('p', null, tabN(metric) + ' stays locked. Nothing was sent: no admin has received this request.'),
        prsE('p', 'pwar-note', [prsLockSvg(), where === 'local' ? 'Prototype · recorded in this browser, not delivered' : 'Prototype · kept for this session only (browser storage unavailable), not delivered']),
        prsE('div', 'pwar-ft', [done])], { role: 'status' });
      form.replaceWith(st); el.dataset.state = 'recorded'; el.dataset.store = where;
      setTimeout(() => { try { done.focus({ preventScroll: true }); } catch (e3) { done.focus(); } }, 0);
    });
    prsLayerOpen({ type: 'pwar', el, scrim, trigger,
      keys: e => (e.key === 'Enter' || e.key === ' ') && el.contains(document.activeElement),   /* a button in the form takes its own key */
      focus: () => (sel.value ? ta : sel).focus() });
  }

  /* Your access: the native count heading, then two lists only (Available, Locked) and one Request access button. The
     native area cards below it are removed; the Dossier above already carries each area's figures. */
  function accessBody(acp) {
    const acc = prsAcc(PRS.role), open = acc.filter(a => a.st === 'yours'), held = acc.filter(a => a.st !== 'yours');
    const chip = (a, lk) => prsE('li', lk ? 'pwar-lk' : null, [lk ? prsLockSvg() : prsCheckSvg(), prsE('span', null, tabN(a.ex.id))], { 'data-tab': a.ex.id });
    const demo = held.filter(a => demoLocked(PRS.role, a.ex.id)).map(a => tabN(a.ex.id));
    const cta = prsE('button', 'prs-acp-request pwar-cta', [prsLockSvg(), prsE('span', null, 'Request access')], { type: 'button', 'aria-haspopup': 'dialog' });
    if (!held.length) cta.disabled = true; else cta.addEventListener('click', () => askForm(null, cta));
    const col = (cls, h, list, extra) => prsE('div', 'pwar-col ' + cls, [prsE('h3', null, h), list].concat(extra || []));
    const panel = prsE('div', 'prs-acp-panel pwar-panel', [
      col('pwar-av', 'Available', open.length ? prsE('ul', 'prs-acp-chips pwar-chips', open.map(a => chip(a, false))) : prsE('p', 'pwar-none', 'No metric is open to this profile.')),
      col('pwar-hl', 'Locked', held.length ? prsE('ul', 'prs-acp-chips pwar-chips', held.map(a => chip(a, true))) : prsE('p', 'pwar-none', 'Nothing is locked.'),
        [demo.length ? prsE('p', 'pwar-demo', prsList(demo) + (demo.length === 1 ? ' is' : ' are') + ' locked for this demo profile only: a prototype restriction, not company access policy.') : null,
          held.length ? cta : null].filter(Boolean))]);
    const old = acp.querySelector('.prs-acp-panel'); if (old) old.replaceWith(panel); else acp.append(panel);
    acp.querySelectorAll('.prs-acp-foot').forEach(f => f.remove());
  }

  function install() {
    installPolicy();
    const prev = prsWcAccess;
    prsWcAccess = function (M) {
      const sec = prev.apply(this, arguments);
      try {
        const acp = sec.querySelector('.prs-acp'); if (!acp || sec.querySelector('.pwlc-snap')) return sec;
        const eb = acp.querySelector('.prs-acp-head > p'); if (eb) eb.textContent = 'Your access';
        acp.setAttribute('role', 'region'); acp.setAttribute('aria-label', 'Your access');
        accessBody(acp);
        sec.querySelectorAll('.prs-wc-acg').forEach(g => g.remove());
        sec.classList.add('pwlc-on'); sec.insertBefore(snapshot(M), sec.firstChild);
      } catch (e) { sec.querySelectorAll('.pwlc-snap').forEach(n => n.remove()); }
      return sec;
    };
    /* Esc on the welcome steps the snapshot back one level before the native Back runs */
    const nativeBack = prsBack;
    prsBack = function () {
      try {
        const root = PRS.root && PRS.root.querySelector('.pwsx[data-level="2"], .pwsx[data-level="3"]'), ae = document.activeElement;
        if (root && PRS.open && PRS.mode === 'flow' && PRS.step === 'welcome' && !PRS.layer && (!ae || ae === document.body || root.contains(ae)) && back(root)) return;
      } catch (e) { /* the native Back */ }
      return nativeBack.apply(this, arguments);
    };
    /* the page boot's one call to New presentation (present-config's operator) is held: the page opens on the welcome */
    const nativeNew = prsNewPres; let held = false;
    prsNewPres = function () {
      if (!held && !window.__pcfgReady && PRS.open && PRS.mode === 'flow' && (PRS.step === 'welcome' || !PRS.step)) { held = true; window.__pwlcHeldBoot = true; return; }
      return nativeNew.apply(this, arguments);
    };
    new MutationObserver(tintAll).observe(document.documentElement, { attributes: true, attributeFilter: ['data-pdc-palette'] });
    const until = Date.now() + 120000;
    (function wait() { if (window.__pdc) tintAll(); else if (Date.now() < until) setTimeout(wait, 120); })();
    window.__pwlc = { read, CAP, ORDER, lead, facts, layouts: LAYOUTS.map(l => l.k), state: () => ({ layout: S.layout, level: S.level, dom: S.dom, key: S.key }),
      demoAccess: { kind: 'dev-prototype-demo', note: 'Not company RBAC; DEV only', locks: JSON.parse(JSON.stringify(DEMO_LOCKS)), withheld: role => soleFor(role).slice() },
      requests: { key: RQ_KEY, list: () => Object.values(rqRead()).map(o => ({ account: o.account, role: o.role, metric: o.metric, at: o.at, chars: String(o.reason || '').length, delivered: false })) } };
    window.__pwlcInstalled = true;
  }
  /* the app's script arrives after this one (as the other page layers wait for it); install as soon as it has run, before the
     operator's boot opens Present (it waits on the other layers first) */
  const until = Date.now() + 120000;
  (function boot() {
    if (typeof prsWcAccess === 'function' && typeof prsNewPres === 'function' && typeof prsWzFig === 'function' && typeof prsBack === 'function' && typeof prsHasFor === 'function' && typeof prsAsk === 'function' && typeof prsApprove === 'function' && typeof PRS !== 'undefined') {
      install();
      if (PRS.open && PRS.mode === 'flow' && PRS.step === 'welcome' && !document.querySelector('.pwlc-snap')) prsFlowSync();
    } else if (Date.now() < until) setTimeout(boot, 16);
  })();
})();

/* Present · Save and reuse (psav-). DEV, review pending (docs/PRESENT_SAVE_RESUME.md). A layer over the native saved presentations:
   r5_pm_sv.js's store (sentinel.present.v1, per person signed in, this browser), prsCfg / prsDirty / prsSavePres / prsOpenPres /
   prsApplyPres, and r5_pm_wc.js's stage Save (#prs-hsave, Ctrl or Cmd S, its name dialog) and Saved step. No second store.
   - Welcome: the start box shows "Your presentations": the latest saved record (this account first) with Open presentation (native
     prsOpenPres, played) and Edit setup (native, at Metrics); New presentation is secondary; All saved opens the native Saved step.
     Nothing saved: Create presentation goes straight to Scope. Enter is the box's primary. No New/Saved chooser.
   - Metrics: Save presentation beside Start (the native record: the first save names it, a changed saved deck updates the same
     savedId in place, a clean one opens rename / Save as new). Ctrl or Cmd S does the same. Start stays the quick unsaved run.
   - Stage: the native Save on the bar reads Save presentation / Save changes / Saved; a changed saved deck updates in place.
   - Truth: a write counts only when the record reads back from localStorage; else the deck shows Not stored (this page only).
   - Access: a saved record never switches the profile (native). Metrics it holds that the current profile cannot open (the DEV
     demo locks included) are held aside: never selected, drawn or counted, and kept in the record when it is updated. */
(() => {
  'use strict';
  const MEM = new Set();   /* records whose latest write did not read back */
  const DROP = ['since'];  /* finalization (pfin-, below): openings no deck plays */
  let held = null;         /* { id, pick } the opened record's metrics outside the current profile */
  const q = s => (PRS.root || document).querySelector(s);
  const locked = id => { try { return !prsTabAccess({ role: PRS.role }, id).ok; } catch (e) { return true; } };
  const roleName = k => { try { const r = prsRole(k); return r.tn + ' · ' + r.n; } catch (e) { return String(k); } };
  function canStore() {
    try { const k = PRS_SVK + '.psav-probe'; window.localStorage.setItem(k, '1'); window.localStorage.removeItem(k); return true; } catch (e) { return false; }
  }
  function readsBack(p) {
    try {
      const s = JSON.parse(window.localStorage.getItem(PRS_SVK) || 'null'), L = s && s.saved && s.saved[prsUser().id];
      return !!(L && L.some(x => x && x.id === p.id && x.updated === p.updated && x.name === p.name && prsCfgSig(x) === prsCfgSig(p)));
    } catch (e) { return false; }
  }
  function stateOf() {
    const p = prsSavedCur();
    if (!p) return { k: 'new', p: null };
    return { k: prsDirty() ? 'dirty' : MEM.has(p.id) ? 'memory' : 'saved', p };
  }
  const LBL = { new: ['Save', ' presentation'], dirty: ['Save', ' changes'], saved: ['Saved', ''], memory: ['Not stored', ''] };
  function tip(S) {
    if (S.k === 'new') return 'Save presentation: keep this setup to open again (Ctrl S)';
    if (S.k === 'dirty') return 'Save changes to ' + S.p.name + ' (Ctrl S)';
    if (S.k === 'memory') return 'Not stored: ' + S.p.name + ' is kept for this page only, this browser is not storing presentations';
    return 'Saved: ' + S.p.name + ', ' + prsWhen(S.p.updated) + '. Rename it or save a copy';
  }
  const icon = k => k === 'saved' ? prsCheckSvg() : prsSvg('svg', { viewBox: '0 0 16 16', width: 16, height: 16, class: 'psav-ic', 'aria-hidden': 'true' },
    [prsSvg('path', { d: 'M3 2.5h7.6L13 4.9v8.6H3z' }), prsSvg('path', { d: 'M5.5 2.5v3h4.5v-3M5.5 13.5V9.5h5v4' })]);
  function paint(b, S) {
    b.dataset.psav = S.k;
    const L = LBL[S.k];
    b.replaceChildren(icon(S.k), prsE('span', 'psav-l', [L[0], L[1] ? prsE('em', null, L[1]) : null]));
    b.title = tip(S); b.setAttribute('aria-label', tip(S));
  }
  const scopeOf = p => p.scope.kind === 'acct' ? (p.acctName || p.acct) : p.scope.kind === 'terr' ? (p.scope.rg ? p.scope.th + ' · ' + p.scope.rg : p.scope.th) + ' territory' : prsPl(prsScopeIds(p.scope).length, 'account');
  const outOf = p => (p.pick || []).filter(locked).length;   /* metrics in the record this profile cannot open */
  const metaOf = (p, short) => [short && p.scope.kind === 'acct' && !other(p) ? null : scopeOf(p), p.depth === 'full' ? 'Full' : 'Brief', p.n && !outOf(p) ? p.n + ' slides' : null, p.aud === 'customer' ? 'Customer room' : null].filter(Boolean).join(' · ');
  const other = p => p.scope.kind === 'acct' && p.acct && p.acct !== state.accountId;
  function listed() {
    const L = prsMine().slice().sort((a, b) => (b.opened || b.updated) - (a.opened || a.updated));
    return L.filter(p => !other(p)).concat(L.filter(other));
  }

  /* ── the welcome's start box ── */
  function welcome(box, anim) {
    const L = listed(), c = prsContOf(), kids = [], ok = canStore();
    box.classList.remove('open'); box.classList.toggle('prs-wc-anim', !!anim); box.classList.add('psav-box');
    const where = prsE('span', 'psav-where' + (ok ? '' : ' psav-warn'), ok ? 'Saved in this browser' : 'This browser is not storing presentations');
    if (L.length) {
      const p = L[0];
      const open = prsE('button', 'prs-pb psav-open', [prsPlay(), prsE('span', null, 'Open presentation')], { type: 'button', id: 'psav-open', 'aria-label': 'Open presentation: ' + p.name + ' (Enter)', title: 'Open presentation (Enter)' });
      open.addEventListener('click', () => prsOpenPres(p.id, true));
      const edit = prsE('button', 'prs-sb psav-edit', 'Edit setup', { type: 'button', id: 'psav-edit', 'aria-label': 'Edit setup: ' + p.name, title: 'Opens it at Metrics, to change it before you present' });
      edit.addEventListener('click', () => prsOpenPres(p.id, false));
      const out = outOf(p);
      const notes = [p.role && p.role !== PRS.role ? 'Saved as ' + roleName(p.role) + ': opens with your current access' : null, out ? prsPl(out, 'metric') + ' outside your access stay out' : null, other(p) ? 'Opens on its own account' : null,
        MEM.has(p.id) ? 'Not stored: this page only' : null].filter(Boolean);
      const card = prsE('article', 'psav-card', [prsE('div', 'psav-ct', [prsE('b', null, p.name, { title: p.name }), prsE('span', 'psav-meta', metaOf(p, true), { title: metaOf(p) }),
        prsE('span', 'psav-when', 'Saved ' + prsWhen(p.updated), { title: 'Saved ' + prsWhen(p.updated) + (p.opened ? ' · opened ' + prsWhen(p.opened) : '') }), notes.length ? prsE('span', 'psav-nt', notes.join(' · ')) : null]),
        prsE('div', 'psav-ca', [edit, open])], { 'data-pid': p.id });
      const nw = prsE('button', 'prs-sb psav-new', [prsE('i', null, '+'), prsE('span', null, 'New presentation')], { type: 'button', id: 'psav-new' });
      nw.addEventListener('click', () => prsNewPres());
      let all = null;
      if (L.length > 1) { all = prsE('button', 'prs-tb2 psav-all', 'All saved · ' + L.length, { type: 'button', id: 'psav-all' }); all.addEventListener('click', () => prsFlowGo('saved', 1)); }
      kids.push(prsE('section', 'psav-wel', [prsE('header', 'psav-wh', [prsE('h2', null, 'Your presentations', { id: 'psav-wh' }), where]), card, prsE('div', 'psav-wf', [nw, all])], { 'aria-labelledby': 'psav-wh' }));
    } else {
      const go = prsE('button', 'prs-pb prs-wz-go prs-wc-go psav-create', [prsPlay(), prsE('span', null, 'Create presentation'), prsE('kbd', null, 'Enter')], { type: 'button', id: 'psav-create' });
      go.addEventListener('click', () => prsNewPres());
      kids.push(go, prsE('p', 'psav-empty', [prsE('b', null, 'No saved presentations yet.'), ' Save one from Metrics or the presentation bar and it opens from here next time.', where]));
    }
    if (c) {   /* the native in-session place, said plainly */
      const unsaved = !PRS.savedId || prsDirty();
      const cont = prsE('button', 'prs-nv-cont prs-wc-cont', [prsE('i', null, prsWcIcon('resume')), prsE('span', null, [prsE('b', null, 'Continue where you left off'),
        prsE('em', null, [c.title, c.st ? 'slide ' + (c.idx + 1) + ' of ' + c.n : 'at ' + PRS_STEPN[c.step], prsAgoShort(c.at), unsaved ? 'not saved, this session only' : null].filter(Boolean).join(' · '))]), prsArrow()], { type: 'button', id: 'prs-nv-cont' });
      cont.addEventListener('click', prsContGo); kids.push(cont);
    }
    box.replaceChildren(...kids);
  }

  /* ── the save itself: the native write, then the read-back ── */
  function after(r, verb, refocus) {
    prsLayerClose(true);
    syncAll();
    prsToast(r.ok ? verb + r.p.name + ' · on the welcome, under Your presentations' : 'Not stored: ' + r.p.name + ' · this browser keeps nothing, so for this page only');
    const b = q(refocus); if (b) try { b.focus({ preventScroll: true }); } catch (e) { /* none */ }
  }
  function syncAll() {
    const b = q('#psav-save'); if (b) { paint(b, stateOf()); b.disabled = !prsFlowCan('run'); }
    if (PRS.mode === 'stage') prsStageSaveSync();
  }
  function dialog(trigger) {
    const p = prsSavedCur(), u = prsUser(), ok = canStore(), mem = !!(p && MEM.has(p.id));
    const name = prsE('input', 'prs-inp prs-wc-snm', null, { type: 'text', value: p ? p.name : prsDeckTitle(), maxlength: '80', 'aria-label': 'The presentation’s name', id: 'psav-name' });
    const go = prsE('button', 'prs-pb psav-go', p ? 'Update' : 'Save', { type: 'button', id: 'psav-go' });
    const asNew = p ? prsE('button', 'prs-tb2', 'Save as new', { type: 'button', id: 'psav-copy' }) : null;
    const sync = () => { if (p && !mem) go.disabled = !prsDirty() && name.value.trim() === p.name; };
    name.addEventListener('input', sync);
    name.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (!go.disabled) go.click(); } });
    go.addEventListener('click', () => after(prsSavePres(name.value, false), p ? 'Updated: ' : 'Saved: ', '#psav-save'));
    if (asNew) asNew.addEventListener('click', () => after(prsSavePres(name.value.trim() === p.name ? name.value.trim() + ' (copy)' : name.value, true), 'Saved as new: ', '#psav-save'));
    const M = PRS.M, n = (PRS.seq || []).length;
    const meta = [M ? (M.port ? prsScopeName(PRS.scope) : M.name) : null, PRS.depth === 'full' ? 'Full' : 'Brief', n ? n + ' slides' : null, PRS.aud === 'customer' ? 'Customer room' : null].filter(Boolean).join(' · ');
    const st = p ? (mem ? 'Not stored: kept for this page only.' : prsDirty() ? 'Changed since you saved it ' + prsWhen(p.updated) + '.' : 'Saved ' + prsWhen(p.updated) + '.') : 'Not saved yet.';
    const el = prsE('div', 'prs-pop prs-lyr prs-wc-save psav-dlg', [prsE('p', 'prs-eb', 'Save presentation'), prsE('h3', null, p ? 'Your saved presentation' : 'Name this presentation'), name,
      prsE('p', 'psav-dm', meta), prsE('div', 'prs-wc-sva', asNew ? [go, asNew] : [go]), prsE('p', 'prs-wc-svs', st + ' It opens from Your presentations on the welcome.'),
      prsE('p', 'prs-wz-note' + (ok ? '' : ' psav-warn'), ok ? 'Kept for ' + u.name + ' in this browser (prototype; the product keeps them with your profile).' : 'This browser is not storing presentations: a save lasts only until this page closes.')],
      { role: 'dialog', 'aria-label': 'Save presentation', id: 'psav-dlg' });
    sync();
    prsLayerOpen({ type: 'psav', el, trigger, place: () => prsPlace(el, trigger, 390), focus: () => { name.focus(); name.select(); } });
  }
  function flowSave(trigger) {
    if (PRS.layer && PRS.layer.type === 'psav') { prsLayerClose(); return; }
    if (!prsFlowCan('run')) return;
    const S = stateOf();
    if (S.k === 'dirty') { after(prsSavePres(S.p.name, false), 'Updated: ', '#psav-save'); return; }
    dialog(trigger || q('#psav-save'));
  }
  function dockBtn() {
    if (!PRS.open || PRS.mode !== 'flow' || PRS.step !== 'content' || PRS.loading) return;
    const right = q('#prs-wz-dock .prs-bb-r'), go = q('#prs-wz-nx');
    if (!right || !go || right.querySelector('#psav-save')) return;
    const b = prsE('button', 'prs-sb psav-fs', null, { type: 'button', id: 'psav-save' });
    b.addEventListener('click', () => flowSave(b));
    right.insertBefore(b, go); paint(b, stateOf()); b.disabled = !prsFlowCan('run');
  }
  /* the native dialog on the stage, with its two lines made true for this flow */
  function patchStage() {
    const L = PRS.layer; if (!L || L.type !== 'save' || !L.el) return;
    const p = prsSavedCur(), mem = !!(p && MEM.has(p.id)), svs = L.el.querySelector('.prs-wc-svs'), nt = L.el.querySelector('.prs-wz-note');
    if (svs) svs.textContent = (p ? (mem ? 'Not stored: kept for this page only.' : prsDirty() ? 'Changed since you saved it ' + prsWhen(p.updated) + '.' : 'Saved ' + prsWhen(p.updated) + '.') : 'Not saved yet.') + ' It opens from Your presentations on the welcome.';
    if (nt && !canStore()) { nt.textContent = 'This browser is not storing presentations: a save lasts only until this page closes.'; nt.classList.add('psav-warn'); }
    if (mem) { const go = L.el.querySelector('.prs-wc-sva .prs-pb'), nm = L.el.querySelector('.prs-wc-snm'); if (go) { go.disabled = false; if (nm) nm.addEventListener('input', () => { go.disabled = false; }); } }
  }

  function install() {
    if (window.__psavInstalled) return; window.__psavInstalled = true;
    const nSave = prsSavePres;
    prsSavePres = function () {
      const r = nSave.apply(this, arguments);
      const ok = !!(r && r.p && r.ok && readsBack(r.p));
      if (r && r.p) { if (ok) MEM.delete(r.p.id); else MEM.add(r.p.id); r.ok = ok; }
      return r;
    };
    const nCfg = prsCfg;
    prsCfg = function () {
      const c = nCfg.apply(this, arguments);
      c.extra = (c.extra || []).filter(id => DROP.indexOf(id) < 0);   /* finalization: What moved is out of every deck */
      if (held && held.id === PRS.savedId) held.pick.forEach(id => { if (locked(id) && c.pick.indexOf(id) < 0) c.pick.push(id); });
      return c;
    };
    const nApply = prsApplyPres;
    prsApplyPres = function (p, run, at) {
      if (!p || !Array.isArray(p.pick)) return nApply.apply(this, arguments);
      const lk = p.pick.filter(locked), dx = (p.extra || []).filter(id => DROP.indexOf(id) >= 0);
      held = lk.length ? { id: p.id, pick: lk } : null;
      if (!lk.length && !dx.length) return nApply.apply(this, arguments);
      const v = Object.assign({}, p, { pick: p.pick.filter(id => !locked(id)), extra: (p.extra || []).filter(id => DROP.indexOf(id) < 0) });   /* the native apply, on the record as this profile may draw it */
      const r = nApply.call(this, v, run, at);
      p.opened = v.opened; prsStoreSave();
      return r;
    };
    /* an older record that still lists What moved is not "changed" for that alone; its next save drops it */
    prsDirty = function () { const p = prsSavedCur(); return !p || prsCfgSig(prsCfg()) !== prsCfgSig(Object.assign({}, p, { extra: (p.extra || []).filter(id => DROP.indexOf(id) < 0) })); };
    const nFill = prsWcStartFill;
    prsWcStartFill = function (box, anim) {
      if (PRS.wcOpen) { box.classList.remove('psav-box'); return nFill.apply(this, arguments); }
      return welcome(box, anim);
    };
    const nNext = prsFlowNext;
    prsFlowNext = function () {
      if (PRS.mode === 'flow' && PRS.step === 'welcome' && !PRS.wcOpen && !PRS.layer) { const L = listed(); if (L.length) prsOpenPres(L[0].id, true); else prsNewPres(); return; }
      return nNext.apply(this, arguments);
    };
    const nDock = prsWzDockSync;
    prsWzDockSync = function () { const r = nDock.apply(this, arguments); try { dockBtn(); } catch (e) { /* the native dock */ } return r; };
    const nStage = prsStageSave;
    prsStageSave = function () {
      if (PRS.mode === 'stage' && !(PRS.layer && PRS.layer.type === 'save')) {
        const S = stateOf();
        if (S.k === 'dirty') { after(prsSavePres(S.p.name, false), 'Updated: ', '#prs-hsave'); return; }
      }
      const r = nStage.apply(this, arguments);
      try { patchStage(); } catch (e) { /* the native dialog */ }
      return r;
    };
    prsStageSaveSync = function () {
      const b = document.getElementById('prs-hsave'); if (!b) return;
      b.classList.add('psav-hb'); b.classList.remove('prs-hb-ok'); paint(b, stateOf());
    };
    const nToast = prsToast;
    prsToast = function (t) {   /* the native save toast, made true for this flow (a write that did not read back is not "Saved") */
      t = String(t).replace(' · in Start presentation, Saved presentations', ' · on the welcome, under Your presentations')
        .replace(/^(?:Saved as new|Updated|Saved): (.*) · this browser keeps nothing, so for this session only$/, 'Not stored: $1 · this browser keeps nothing, so for this page only');
      return nToast.call(this, t);
    };
    window.addEventListener('keydown', e => {
      if (!PRS.open || PRS.mode !== 'flow' || PRS.step !== 'content' || PRS.layer || e.altKey || !(e.metaKey || e.ctrlKey) || (e.key !== 's' && e.key !== 'S')) return;
      e.preventDefault(); const b = q('#psav-save'); if (b && !b.disabled) flowSave(b);
    }, true);
    window.__psav = { state: () => { const S = stateOf(); return { k: S.k, id: S.p ? S.p.id : null, name: S.p ? S.p.name : null, held: held ? held.pick.slice() : [], mem: [...MEM] }; }, canStore, listed: () => listed().map(p => p.id) };
    if (PRS.open && PRS.mode === 'flow') prsFlowSync();
  }
  const until = Date.now() + 120000;
  (function boot() {
    if (window.__pwlcInstalled && typeof prsSavePres === 'function' && typeof prsApplyPres === 'function' && typeof prsCfg === 'function' && typeof prsWcStartFill === 'function' &&
      typeof prsWzDockSync === 'function' && typeof prsStageSave === 'function' && typeof prsStageSaveSync === 'function' && typeof prsFlowNext === 'function' && typeof prsToast === 'function') install();
    else if (Date.now() < until) setTimeout(boot, 16);
  })();
})();

/* Present · finalization (pfin-). DEV, pending parent promotion (docs/PRESENT_FINALIZATION.md). "What moved" (native slide id
   since) is out of every deck: the native deck marks it out on every path (setup, quick decks, prebuilt reviews, saved records),
   the seed and the saved-record apply never carry it in PRS.extra, and Metrics' Opening no longer offers it. Overview, Account
   health and the portfolio's own opening (p-book, p-look) are unchanged. Palette A is final (pdc-script.js); the floating local
   review bar is not rendered (pcfg-script.js). */
(() => {
  'use strict';
  const OUT = ['since'];
  const name = () => { try { return prsExOf('since').name; } catch (e) { return 'What moved'; } };
  function strip() {
    if (!PRS.root) return;
    const nm = name();
    PRS.root.querySelectorAll('.prs-wz-open button.prs-wz-op').forEach(b => { const t = b.querySelector('b'); if (t && t.textContent === nm) b.remove(); });
  }
  function install() {
    if (window.__pfinInstalled) return; window.__pfinInstalled = true;
    const nDeck = prsDeck;
    prsDeck = function () {
      const D = nDeck.apply(this, arguments);
      (D || []).forEach(d => { if (d && d.ex && OUT.indexOf(d.ex.id) >= 0 && d.st !== 'locked' && d.st !== 'none') { d.st = 'out'; d.why = 'Not in Present'; } });
      return D;
    };
    const nSeed = prsSeedPick;
    prsSeedPick = function () { const r = nSeed.apply(this, arguments); if (PRS.extra) OUT.forEach(id => PRS.extra.delete(id)); return r; };
    const nRender = prsFlowRender;
    prsFlowRender = function () { const r = nRender.apply(this, arguments); try { strip(); } catch (e) { /* the native step */ } return r; };
    if (PRS.extra) OUT.forEach(id => PRS.extra.delete(id));
    window.__pfin = { removed: OUT.slice(), palette: 'A', operator: false };
  }
  const until = Date.now() + 120000;
  (function boot() {
    if (window.__psavInstalled && typeof prsDeck === 'function' && typeof prsSeedPick === 'function' && typeof prsFlowRender === 'function' && typeof prsExOf === 'function') install();
    else if (Date.now() < until) setTimeout(boot, 16);
  })();
})();

/* Self's default presentation profile and leadership opening-slide seed.
   Native Executive brief clears extras; changing depth does not restore Account health.
   Apply only on a real NEW seed; saved records/manual deselection stay untouched. */
(() => {
  'use strict';
  const DEFAULT = 'sales.ld', KEY = 'sentinel.present.selfRole.v1';
  const valid = k => typeof PRS_ROLES !== 'undefined' && PRS_ROLES.some(r => r.k === k);
  function install() {
    if (window.__selfPresent) return;
    let remembered = null;
    try { const k = localStorage.getItem(KEY); if (valid(k)) remembered = k; } catch (e) { /* native defaults without storage */ }
    PRS_ME.pk = remembered || DEFAULT;
    const user = prsUser(); if (user.src === 'self' && !user.pk) user.pk = PRS_ME.pk;
    const seed = prsSeedPick;
    prsSeedPick = function (force) {
      const didSeed = !PRS.pick || !!force;
      const r = seed.apply(this, arguments);
      if (didSeed && !PRS.savedId && PRS.role === DEFAULT && PRS.aud !== 'customer' &&
          (!PRS.scope || PRS.scope.kind === 'acct') && PRS.extra) PRS.extra.add('health');
      return r;
    };
    const role = prsFlowRole;
    prsFlowRole = function (k, keepUser) {
      const r = role.apply(this, arguments), u = prsUser();
      // The native handler may convert a sample presenter back to Self; remember the explicit choice after that.
      if (u.src === 'self' && valid(k)) {
        u.pk = k;
        try { localStorage.setItem(KEY, k); } catch (e) { /* session still works */ }
      }
      return r;
    };
    const open = prsOpen;
    prsOpen = function () {
      const wasOpen = PRS.open, u = prsUser(), preferred = u.src === 'self' ? u.pk || DEFAULT : null;
      const r = open.apply(this, arguments);
      if (!wasOpen && PRS.open && preferred && PRS.role !== preferred) prsFlowRole(preferred, true);
      return r;
    };
    window.__selfPresent = { defaultRole: DEFAULT, roleKey: KEY, healthSeed: true };
  }
  const until = Date.now() + 120000;
  (function boot() {
    if (window.__pfinInstalled && typeof prsUser === 'function' && typeof prsOpen === 'function' &&
        typeof prsSeedPick === 'function' && typeof prsFlowRole === 'function') install();
    else if (Date.now() < until) setTimeout(boot, 16);
  })();
})();

/* STH:BEGIN ── Present · the studio's front of house (sth-). DEV 2026-12-13, mockup mode (user: "at least home screen, there's a
   lot chance to improve ... to make a first impression, I want to uplift this entire presentation studio experience").
   It adds to the welcome and never replaces a native behaviour:
   1. a full-width daylight band behind the hero carrying the Cell Form mesh, built once with the brand's own choreography
      (__pbm.cellsIn, the same one every slide uses) and then still;
   2. "Ready to present": the account in view as a run of show. Overview and the four areas, each with its native lead figure
      (__pwlc.lead -> prsWzFig, so access, the customer room and "nothing on record" read as they do in the snapshot), the slide
      count and minutes of the full review (prsFlowSeq / prsMinutes), and Present now, which opens that deck through the page's
      own __presentAllOpen('acct', depth). The native "You are viewing" card stays in the DOM, hidden only while this is drawn;
   3. two ways straight into Step 1 with the scope already chosen (Several accounts, A territory): they run the native New
      presentation and press the native option.
   On the Metrics step of a set or a territory, the "always in it" note names the two slides those decks now open with. */
(() => {
  'use strict';
  const TONE = { ov: '#7CD8FC', fin: '#99DCC4', deals: '#F5C289', ib: '#BFB5EF', svc: '#ECB1C7' };
  const reduced = () => { try { return typeof prsReduced === 'function' ? prsReduced() : matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const ok = id => { try { return prsTabAccess({ role: PRS.role }, id).ok; } catch (e) { return false; } };
  const bad = s => s == null || String(s) === '' || /NaN|undefined|\bnull\b/.test(String(s));
  let built = 0;                                   /* when the band last began to build (ms) */
  let seq = 0;

  /* ── the band and its mesh (the cover lattice, two rows deep) ── */
  function band() {
    const b = prsE('div', 'sth-band', null, { 'aria-hidden': 'true' }), A = window.__DK2_ASSETS && window.__DK2_ASSETS.mesh, M = A && A.cover;
    if (!M || !A.planes) return b;
    const W = M.w, H = 720, vis = [], cells = [];
    [0, 1].forEach(ci => Object.keys(A.planes).sort().forEach(p => { const g = M.cells['0:' + p]; if (!g) return; const o = ci * M.hex; if (g[2] + o >= H) return; vis.push([ci, p, [g[0], g[1] + o]]); }));
    const far = Math.max(1, ...vis.map(([, , q]) => Math.hypot(W - q[0], Math.min(q[1], H))));
    vis.forEach(([ci, p, q]) => cells.push(prsSvg('g', { class: 'sth-c', 'data-dk2-d': Math.round(Math.hypot(W - q[0], Math.min(q[1], H)) / far * 1000) / 1000 },
      [prsSvg('path', { class: 'sth-cell', d: A.planes[p], transform: `translate(${M.copies[0].tx} ${M.copies[0].ty + ci * M.hex}) scale(${M.k})` })])));
    /* the lattice's left edge dissolves in the drawing's own units, as on a slide (the frame may crop the drawing at any width) */
    const id = 'sthm' + (++seq), x0 = M.copies[0].tx, fw = 320;
    const defs = prsSvg('defs', null, [prsSvg('linearGradient', { id: id + 'f', gradientUnits: 'userSpaceOnUse', x1: x0, y1: 0, x2: x0 + fw, y2: 0 }, [prsSvg('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': 0 }), prsSvg('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 1 })]),
      prsSvg('mask', { id: id + 'm', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H }, [prsSvg('rect', { x: x0, y: 0, width: fw, height: H, fill: `url(#${id}f)` }), prsSvg('rect', { x: x0 + fw, y: 0, width: W - x0 - fw, height: H, fill: '#fff' })])]);
    const mesh = prsE('div', 'sth-mesh', prsSvg('svg', { class: 'sth-mesh-svg', viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMaxYMin slice', 'aria-hidden': 'true', focusable: 'false' }, [defs, prsSvg('g', { mask: `url(#${id}m)` }, cells)]));
    b.append(mesh); b.__mesh = mesh; b.__cells = cells; return b;
  }
  function build(b, t0) {
    if (!b || !b.__mesh || !window.__pbm || typeof window.__pbm.cellsIn !== 'function') return;
    const anim = (g, frames, delay, dur, ease) => { try { return g.animate(frames, { delay, duration: dur, easing: ease, fill: 'backwards' }); } catch (e) { return null; } };
    try { window.__pbm.cellsIn({ mesh: b.__mesh, cells: b.__cells }, t0, anim); } catch (e) { /* the mesh stays as drawn */ }
  }

  /* ── Ready to present: the run of show ── */
  const play = () => prsSvg('svg', { viewBox: '0 0 24 24', width: 14, height: 14, 'aria-hidden': 'true', class: 'sth-play' }, [prsSvg('path', { d: 'M7 4.5v15l12.5-7.5z' })]);
  const chev = () => prsSvg('svg', { viewBox: '0 0 24 24', width: 16, height: 16, 'aria-hidden': 'true', class: 'sth-chev' }, [prsSvg('path', { d: 'M9 5l7 7-7 7' })]);
  function rows(M) {
    const asOf = M.T ? 'As of ' + prsDay(M.T, true) : 'From the registers', out = [];
    const hs = M.health && Number.isFinite(Number(M.health.score)) && PRS.aud !== 'customer' && ok('health') ? Number(M.health.score) : null;
    out.push({ k: 'ov', id: 'ov', n: 'Overview', sub: hs != null ? 'The company · Account health' : 'The company', t: hs != null ? String(hs) : null, u: hs != null ? '/ 100' : '', cap: hs != null ? 'Account health' : '', num: hs });
    prsAreas().forEach(C => {
      let L = null; try { L = window.__pwlc && window.__pwlc.lead(C, M, asOf); } catch (e) { L = null; }
      const ids = (C.ids || []).filter(ok), names = ids.map(id => PRS_TABN[id] || id);
      const one = names.length === 1 && names[0] === C.n ? (C.k === 'svc' ? 'Escalations · Cases · Experience' : typeof C.d === 'string' && C.d ? C.d : names[0]) : names.join(' · ');
      const r = { k: C.k, n: C.n, id: 'ch-' + C.k, sub: names.length ? one : 'Outside your access', t: null, u: '', cap: '', dim: !names.length };
      if (L && L.st === 'fig' && !bad(L.t)) { r.t = L.t; r.u = L.u || ''; r.cap = L.label + (L.basis && !/^As of|^From the/.test(L.basis) ? ' · ' + String(L.basis).toLowerCase() : ''); }
      else if (L && L.st === 'none') r.cap = 'Nothing on record';
      else if (L && L.st === 'hidden') r.cap = 'Internal only';
      else if (names.length) r.cap = '';
      out.push(r);
    });
    return out;
  }
  function show(M, meta) {
    const acct = !(M && M.port) && (!PRS.scope || PRS.scope.kind === 'acct');
    let nFull = 0, nBrief = 0, mins = 0;
    if (acct) { try { nFull = prsFlowSeq('full').length; nBrief = prsFlowSeq('brief').length; mins = prsMinutes(Math.max(0, nFull - 2)); } catch (e) { nFull = nBrief = 0; } }
    const from = id => async () => { try { if (!(typeof window.__presentAllOpen === 'function' && window.__presentAllReady)) { prsNewPres(); return; }
      const okOpen = await window.__presentAllOpen('acct', 'full'); if (okOpen === false || !PRS.seq) return; const i = PRS.seq.findIndex(d => d.ex.id === id);
      if (i > 0 && typeof prsShow === 'function') setTimeout(() => { try { if (PRS.mode === 'stage' && PRS.idx !== i) prsShow(i, 1); } catch (e) { /* the deck stays on its cover */ } }, 420); } catch (e) { /* the native button remains */ } };
    const R = rows(M), go = depth => () => { try { if (typeof window.__presentAllOpen === 'function' && window.__presentAllReady) window.__presentAllOpen('acct', depth); else prsNewPres(); } catch (e) { /* the native button remains */ } };
    const head = prsE('header', 'sth-show-h', [
      prsE('div', null, [prsE('p', 'sth-eb', 'Ready to present'), prsE('h3', null, M.name || ''), meta ? prsE('p', 'sth-meta', meta) : null]),
      nFull > 2 ? prsE('p', 'sth-count', [prsE('b', null, String(nFull), { 'data-sth-n': String(nFull) }), prsE('span', null, ['slides', prsE('small', null, 'about ' + mins + ' min')])], { 'aria-label': nFull + ' slides, about ' + mins + ' minutes' }) : null]);
    const list = prsE('ol', 'sth-run', R.map((r, i) => {
      const kids = [prsE('i', null, null, { 'aria-hidden': 'true' }),
        prsE('span', 'sth-ch-n', [prsE('b', null, r.n), prsE('small', null, r.sub)]),
        prsE('span', 'sth-ch-v', r.t ? [prsE('strong', null, [r.t, r.u ? prsE('em', null, r.u) : null], r.num != null ? { 'data-sth-n': String(r.num) } : null), prsE('small', null, r.cap)] : [prsE('small', 'sth-na', r.cap || (r.dim ? 'Locked' : ''))]),
        r.dim || !acct ? null : chev()];
      const li = prsE('li', 'sth-ch' + (r.dim ? ' sth-dim' : ''), null, { style: '--t:' + (TONE[r.k] || TONE.ov) + ';--i:' + i, 'data-ch': r.k });
      if (r.dim || !acct) { li.append(prsE('span', 'sth-ch-b', kids)); return li; }
      const b = prsE('button', 'sth-ch-b', kids, { type: 'button', 'aria-label': 'Present from ' + r.n + (r.t ? ': ' + r.cap + ', ' + r.t + (r.u ? ' ' + r.u : '') : '') }); b.addEventListener('click', from(r.id)); li.append(b); return li;
    }), { 'aria-label': 'What the review covers; a line opens the review there' });
    const now = prsE('button', 'sth-now', [play(), prsE('span', null, 'Present now')], { type: 'button', id: 'sth-now' }); now.addEventListener('click', go('full'));
    const kids = [now];
    if (nBrief > 2) { const br = prsE('button', 'sth-alt', ['Brief, ' + nBrief + ' slides'], { type: 'button', id: 'sth-brief' }); br.addEventListener('click', go('brief')); kids.push(br); }
    kids.push(prsE('p', 'sth-how', 'The full review of every metric your role can open.' + (acct ? ' A line above starts it there.' : '')));
    return prsE('div', 'sth-show', [head, list, prsE('footer', 'sth-show-f', kids)], { role: 'region', 'aria-label': 'Ready to present: ' + (M.name || 'this account') });
  }

  /* ── straight into Step 1 with the scope chosen ── */
  const GL = {
    multi: () => prsSvg('svg', { viewBox: '0 0 36 24', width: 42, height: 28, 'aria-hidden': 'true' }, [prsSvg('circle', { cx: 10, cy: 12, r: 8, fill: '#2B7FD9' }), prsSvg('circle', { cx: 18, cy: 12, r: 8, fill: '#0FB5A0', stroke: '#fff', 'stroke-width': 2 }), prsSvg('circle', { cx: 26, cy: 12, r: 8, fill: '#F0A31C', stroke: '#fff', 'stroke-width': 2 })]),
    terr: () => prsSvg('svg', { viewBox: '0 0 36 24', width: 42, height: 28, 'aria-hidden': 'true' }, [[3, 12, 10, '#2B7FD9'], [11, 5, 17, '#0FB5A0'], [19, 9, 13, '#F0A31C'], [27, 15, 7, '#E0607E']].map(([x, y, h, c]) => prsSvg('rect', { x, y, width: 6, height: h, rx: 2, fill: c })))
  };
  function quick() {
    const mk = (k, t, d, idx) => { const b = prsE('button', 'sth-q', [prsE('span', 'sth-q-g', GL[k]()), prsE('span', 'sth-q-t', [prsE('b', null, t), prsE('small', null, d)]), chev()], { type: 'button', 'data-k': k, id: 'sth-q-' + k });
      b.addEventListener('click', () => { try { prsNewPres(); const pick = () => { const o = PRS.root && [...PRS.root.querySelectorAll('.prs-wz-opts .prs-wz-opt, .prs-wz-opt')][idx]; if (o && !o.classList.contains('on')) o.click(); }; requestAnimationFrame(pick); } catch (e) { /* the native Create presentation remains */ } });
      return b; };
    return prsE('div', 'sth-quick', [prsE('p', null, 'Or go straight to'),
      prsE('div', null, [mk('multi', 'Several accounts', 'Up to five, side by side', 1), mk('terr', 'A territory', 'A theatre, one region or several', 2)])],
      { role: 'group', 'aria-label': 'Start from another scope' });
  }

  function countUp(root) {
    root.querySelectorAll('[data-sth-n]').forEach(n => {
      const to = Number(n.dataset.sthN), tn = [...n.childNodes].find(c => c.nodeType === 3); if (!tn || !Number.isFinite(to) || to <= 0) return;
      const t0 = performance.now() + 380, dur = 760, fin = tn.textContent;
      tn.textContent = '0';
      const step = t => { if (!n.isConnected) return; const x = Math.min(1, Math.max(0, (t - t0) / dur)), e = 1 - Math.pow(1 - x, 3); tn.textContent = x >= 1 ? fin : String(Math.round(to * e)); if (x < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }

  /* ── SNX · Account snapshot (2026-12-13): the company in a line, revenue and our share of its storage spend; the health score with
     its three readings, every check as a pip by dimension, and the account's place among the book. Figures are the account's own
     (M.co, M.health); the native nodes stay in the DOM (hidden) and return if this cannot be drawn. Not drawn for a customer audience. */
  const sxEsc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sxMoney = v => v >= 1e9 ? '$' + (v / 1e9).toFixed(1) + 'B' : v >= 1e6 ? '$' + (v / 1e6).toFixed(1) + 'M' : '$' + Math.round(v / 1e3) + 'K';
  const sxCap = t => String(t).charAt(0).toUpperCase() + String(t).slice(1);
  const sxEl = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  function sxIdentity(idn, C) {
    const nm = idn.querySelector('.pwsx-nm'), dl = idn.querySelector('.pwsx-fmg'); if (!nm || !dl) return false;
    const line = [[C.vertical, C.industry].filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).join(' · '), C.hq, C.countries > 1 ? C.countries + ' countries' : null, C.emp > 0 ? Number(C.emp).toLocaleString('en-US') + ' people' : null].filter(Boolean);
    if (line.length) nm.after(sxEl('p', 'snx-desc', line.map(sxEsc).join('<i></i>')));
    const nat = {}; dl.querySelectorAll(':scope > div').forEach(d => { const k = d.querySelector('dt'), v = d.querySelector('dd'); if (k && v) nat[k.textContent.trim()] = v.textContent.trim(); });
    const facts = [];
    if (nat.Segment) facts.push(['Segment', nat.Segment]);
    if (nat['Customer since']) facts.push(['Customer since', nat['Customer since'], C.yrs > 0 ? C.yrs + (C.yrs === 1 ? ' year' : ' years') : '']);
    if (nat['Sub-accounts']) facts.push(['Sub-accounts', nat['Sub-accounts']]);
    if (C.rev > 0) facts.push(['Revenue', sxMoney(C.rev), Number.isFinite(C.growth) && C.growth ? 'growth ' + (C.growth > 0 ? '+' : '−') + Math.abs(C.growth) + '%' : '']);
    else if (nat.Industry) facts.push(['Industry', nat.Industry]);
    if (facts.length < 3) return true;
    const fx = sxEl('dl', 'snx-facts', facts.map(f => '<div><dt>' + sxEsc(f[0]) + '</dt><dd>' + sxEsc(f[1]) + (f[2] ? '<small>' + sxEsc(f[2]) + '</small>' : '') + '</dd></div>').join(''));
    dl.after(fx); dl.classList.add('snx-off');
    if (C.stor > 0 && C.ours >= 0 && C.ours <= C.stor) {
      const sh = Math.round(C.ours / C.stor * 100);
      fx.after(sxEl('div', 'snx-wal', '<div class="snx-wal-h"><span>Storage spend with us</span><b>' + sh + '<small>%</small></b></div><div class="snx-wal-t"><i style="width:' + Math.max(1, sh) + '%"></i></div><div class="snx-wal-f"><span>' + sxMoney(C.ours) + ' a year with us</span><span>' + sxMoney(C.stor) + ' storage spend</span></div>'));
    }
    return true;
  }
  function sxHealth(hp, H, M) {
    const dims = H.dims.filter(d => d && d.k && d.n > 0 && Array.isArray(d.fails)); if (!dims.length) return false;
    const lab = hp.querySelector('.pwlc-health-label'), head = sxEl('div', 'snx-hh', '<b>' + sxEsc(lab && lab.querySelector('b') ? lab.querySelector('b').textContent : 'Account health') + '</b><small>' + sxEsc(lab && lab.querySelector('small') ? lab.querySelector('small').textContent : '') + '</small>');
    /* three readings on record: the first, a year ago, now (now is the stated score, as on the slide) */
    const seen = {}, pts = [H.first, H.yr, H.last].filter(p => p && Number.isFinite(p.score) && p.label && !seen[p.label] && (seen[p.label] = 1)).map((p, i, a) => ({ l: p.label, s: i === a.length - 1 ? H.score : p.score }));
    let trend = '';
    if (pts.length >= 2) {
      const lo = Math.min(...pts.map(p => p.s)) - 6, hi = Math.max(...pts.map(p => p.s)) + 6, X = i => 26 + i * (160 / (pts.length - 1)), Y = v => 46 - (v - lo) / (hi - lo) * 34;
      trend = '<svg class="snx-tr" viewBox="0 0 212 74" width="212" height="74" role="img" aria-label="' + sxEsc(pts.map(p => p.l + ' ' + p.s).join(', ')) + '"><path pathLength="1" d="M' + pts.map((p, i) => X(i).toFixed(1) + ' ' + Y(p.s).toFixed(1)).join(' L') + '"/>' +
        pts.map((p, i) => '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(p.s).toFixed(1) + '" r="' + (i === pts.length - 1 ? 5 : 3.5) + '" class="' + (i === pts.length - 1 ? 'now' : '') + '"/><text x="' + X(i).toFixed(1) + '" y="' + (Y(p.s) - 9).toFixed(1) + '" text-anchor="middle" class="snx-tv">' + p.s + '</text><text x="' + X(i).toFixed(1) + '" y="68" text-anchor="middle" class="snx-tl">' + sxEsc(p.l) + '</text>').join('') + '</svg>';
    }
    const big = sxEl('div', 'snx-big', '<p class="snx-score"><strong data-sth-n="' + H.score + '">' + H.score + '</strong><small>/ 100</small></p>' + trend);
    const total = dims.reduce((a, d) => a + d.n, 0), fails = dims.reduce((a, d) => a + d.fails.length, 0);
    const mat = sxEl('div', 'snx-mat', '<p class="snx-mh"><b>' + total + '</b> checks · <b>' + fails + '</b> not passing</p>' +
      dims.map((d, r) => { const ok = d.n - d.fails.length; return '<div class="snx-dr" tabindex="0" data-k="' + sxEsc(d.k) + '" style="--r:' + r + '" aria-label="' + sxEsc(sxCap(d.k) + ': ' + ok + ' of ' + d.n + ' checks passing') + '"><span>' + sxEsc(sxCap(d.k)) + '</span><i aria-hidden="true">' + Array.from({ length: d.n }, (_, i) => '<b class="' + (i < ok ? 'on' : '') + '" style="--i:' + i + '"></b>').join('') + '</i><em>' + ok + ' of ' + d.n + '</em></div>'; }).join('') +
      '<p class="snx-key" aria-hidden="true"><span><b class="on"></b>passing</span><span><b></b>not passing</span></p><div class="snx-pop" role="status" hidden></div>');
    /* a dimension's own checks, as the health model states them */
    const pop = mat.querySelector('.snx-pop'), last = H.last && H.last.dims || {};
    const open = row => { const d = last[row.dataset.k], cs = d && Array.isArray(d.checks) ? d.checks.filter(c => c && c.label) : []; if (!cs.length) return;
      pop.innerHTML = '<b>' + sxEsc(sxCap(row.dataset.k)) + '</b>' + cs.map(c => '<p class="' + (c.state === 'pass' ? 'on' : c.state === 'fail' ? 'no' : 'un') + '"><i></i><span>' + sxEsc(c.label) + (c.observed ? '<small>' + sxEsc(c.observed) + '</small>' : '') + '</span></p>').join('');
      pop.hidden = false; const up = row.offsetTop > mat.clientHeight / 2; pop.style.top = up ? 'auto' : (row.offsetTop + row.offsetHeight + 4) + 'px'; pop.style.bottom = up ? (mat.clientHeight - row.offsetTop + 4) + 'px' : 'auto'; mat.querySelectorAll('.snx-dr').forEach(n => n.classList.toggle('is-on', n === row)); };
    const shut = () => { pop.hidden = true; mat.querySelectorAll('.snx-dr.is-on').forEach(n => n.classList.remove('is-on')); };
    mat.querySelectorAll('.snx-dr').forEach(row => { row.addEventListener('pointerenter', () => open(row)); row.addEventListener('focus', () => open(row)); row.addEventListener('pointerleave', shut); row.addEventListener('blur', shut); });
    const body = sxEl('div', 'snx-body'); body.append(big, mat);
    const kids = [head, body];
    /* the book: every account's score on 0–100, equal scores stacked; this account marked once */
    const bk = Array.isArray(H.book) ? H.book.filter(Number.isFinite) : [];
    if (bk.length >= 4) {
      const W = 700, x = v => 16 + (v / 100) * (W - 32), st = {}; let mine = false; bk.forEach(v => { st[v] = (st[v] || 0) + 1; });
      const tall = Math.max(...Object.values(st)), step = Math.min(10, 70 / Math.max(1, tall - 1)), seenS = {}, cy = k => 88 - (k - 1) * step;
      const dots = bk.slice().sort((a, b) => a - b).map((v, i) => { const k = seenS[v] = (seenS[v] || 0) + 1, me = !mine && v === H.score && (mine = true); return '<circle cx="' + x(v).toFixed(1) + '" cy="' + cy(k).toFixed(1) + '" r="' + (me ? 6.5 : 4) + '" class="' + (me ? 'me' : '') + '" data-s="' + v + '" style="--i:' + i + '"/>'; }).join('');
      const top = v => cy(st[v] || 1) - 9, nameAt = Number.isFinite(H.score) ? H.score : bk[0], nm = sxEsc(M.name) + ' · ' + H.score;
      const book = sxEl('div', 'snx-book', '<p class="snx-bh"><span>Where it sits in the book</span>' + (Number.isFinite(H.pct) && H.of ? '<em>Ahead of <b>' + H.pct + '%</b> of <b>' + H.of + '</b> accounts</em>' : '') + '</p><svg viewBox="0 0 ' + W + ' 122" role="img" aria-label="' + sxEsc(bk.length + ' accounts by health score, 0 to 100; ' + M.name + ' at ' + H.score) + '"><line x1="16" x2="' + (W - 16) + '" y1="98" y2="98" class="ax"/>' +
        [0, 25, 50, 75, 100].map(t => '<line x1="' + x(t) + '" x2="' + x(t) + '" y1="98" y2="103" class="ax"/><text x="' + x(t) + '" y="117" text-anchor="middle" class="snx-tl">' + t + '</text>').join('') + dots +
        '<line class="lead" x1="' + x(nameAt) + '" x2="' + x(nameAt) + '" y1="' + (top(nameAt) - 14) + '" y2="' + top(nameAt) + '"/><text class="snx-tv snx-bl" x="' + x(nameAt) + '" y="' + (top(nameAt) - 19) + '" text-anchor="middle">' + nm + '</text></svg>');
      const svg = book.querySelector('svg'), lead = svg.querySelector('.lead'), tx = svg.querySelector('.snx-bl');
      const put = (v, text) => { const xx = Math.min(W - 90, Math.max(90, x(v))); lead.setAttribute('x1', x(v)); lead.setAttribute('x2', x(v)); lead.setAttribute('y1', top(v) - 14); lead.setAttribute('y2', top(v)); tx.setAttribute('x', xx); tx.setAttribute('y', top(v) - 19); tx.textContent = text; };
      put(nameAt, M.name + ' · ' + H.score);
      svg.addEventListener('pointerover', e => { const c = e.target.closest && e.target.closest('circle[data-s]'); if (!c) return; const v = Number(c.dataset.s), n = st[v]; put(v, v === H.score ? M.name + ' · ' + H.score + (n > 1 ? ' · ' + n + ' accounts at ' + v : '') : (n === 1 ? '1 account at ' : n + ' accounts at ') + v); svg.classList.add('is-on'); });
      svg.addEventListener('pointerleave', () => { put(nameAt, M.name + ' · ' + H.score); svg.classList.remove('is-on'); });
      kids.push(book);
    }
    hp.append(...kids); hp.classList.add('snx-hp'); return true;
  }
  function snx(main, fresh) {
    const snap = main.querySelector('.pwlc-snap.pwsx'), hero = snap && snap.querySelector('.pwsx-hero'); if (!hero || hero.dataset.snx) return;   // the hero is rebuilt on every redraw of the snapshot; the marker goes with it
    const M = PRS.MA || PRS.M; if (!M || M.port || PRS.aud === 'customer') return;
    const nm = snap.querySelector('.pwsx-nm'); if (!nm || nm.textContent.trim() !== String(M.name).trim()) return;
    hero.dataset.snx = '1';
    const idn = snap.querySelector('.pwsx-idn'), hp = snap.querySelector('.pwlc-health.pwsx-hl[data-health-score]'), H = M.health;
    let a = false, b = false;
    try { a = !!idn && sxIdentity(idn, M.co || {}); } catch (e) { a = false; }
    try { b = !!hp && !!H && Array.isArray(H.dims) && Number.isFinite(H.score) && String(H.score) === hp.dataset.healthScore && sxHealth(hp, H, M); } catch (e) { b = false; if (hp) { hp.querySelectorAll('.snx-hh,.snx-body,.snx-book').forEach(n => n.remove()); hp.classList.remove('snx-hp'); } }
    if (a || b) { snap.classList.add('snx'); snap.classList.toggle('snx-in', !!fresh); if (b && fresh) countUp(hp); }
  }

  /* ── BSX · Business snapshot as tabs and a stage (2026-12-13, the user's pick of three options) ─────────────────────────────
     Explore opens four area tabs and one stage. The stage shows the chosen metric like its slide: its figure, its 8 quarters,
     and the area's other metrics beside it (press one to put it on the stage). Present <area> starts the deck at that area.
     Everything is read from the metric slides themselves, built once per account at full depth and never shown, so the
     figures are the deck's. The native cards stay in the DOM, hidden, and show again if this cannot be drawn. */
  const bsCache = new WeakMap(), bsState = { area: null, metric: {}, open: false };
  const bsNum = t => { const m = /(-?[\d,]+(?:\.\d+)?)\s*([KMB]?)/.exec(String(t || '').replace('−', '-')); if (!m) return 0; const v = Number(m[1].replace(/,/g, '')); return Number.isFinite(v) ? v * ({ K: 1e3, M: 1e6, B: 1e9 }[m[2]] || 1) : 0; };
  const bsTxt = n => n ? n.textContent.replace(/\s+/g, ' ').trim() : '';
  const bsList = xs => xs.length <= 1 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1];
  function bsData(M) {
    const key = PRS.role + '|' + PRS.aud; let per = bsCache.get(M); if (per && per.key === key) return per.out;
    const out = {}, CH = PRS_CH.filter(c => c.open), ids = CH.flatMap(c => c.ids), deck = prsDeck(M, PRS.role, PRS.aud, new Set(ids)), depth0 = PRS.depth;
    try { PRS.depth = 'full';
      CH.forEach(C => { out[C.k] = C.ids.map(id => { const d = deck.find(q => q.ex.id === id); if (!d || d.st !== 'in' || d.form !== 'full') return null;
        let s = null; try { s = prsSlideNode(d, prsX(d, false, 1, 1)); } catch (e) { return null; }
        const rec = s && s.querySelector('.dch-lead .crx-rec, .dch-lead .dk2-big'); if (!rec) return null;
        const q = sel => rec.querySelector(sel), capN = s.querySelector('.dch-lead .dch-cap'), cap = capN ? capN.cloneNode(true) : null; if (cap) cap.querySelectorAll('.ex3-key-in').forEach(n => n.remove());
        const slots = [...s.querySelectorAll('.dch-lead .dch-chart .ex3-slot')].map(g => ({ l: (g.dataset.dk2Name || '').trim(), t: g.dataset.dk2Value || '', v: bsNum(g.dataset.dk2Value), on: g.classList.contains('ex3-on') }));
        const sups = [...s.querySelectorAll('.dch-lead .dch-sups > *')].map(n => { const k = n.querySelector('.crx-k, .dk2-supk'), v = n.querySelector('.crx-v, .dk2-supv'), dd = [...n.querySelectorAll('p')].filter(x => x !== k && x !== v).pop(); return { k: bsTxt(k), v: bsTxt(v), d: bsTxt(dd) }; }).filter(x => x.k && x.v);
        return { id, name: (typeof PRS_TABN !== 'undefined' && PRS_TABN[id]) || id, k: bsTxt(q('.crx-k, .dk2-k')), big: bsTxt(q('.crx-big, .dk2-bigv')), d: bsTxt(q('.crx-d, .dk2-d')), cap: bsTxt(cap), slots, sups };
      }).filter(m => m && m.big); });
    } finally { PRS.depth = depth0; }
    bsCache.set(M, { key, out }); return out;
  }
  /* 8 quarters as columns; the lit one is the slide's, else the last complete quarter (none when the quarters lie ahead) */
  function bsCols(m, W, H, o) {
    const S = m.slots, n = S.length; if (n < 2) return ''; o = o || {};
    const max = Math.max(...S.map(s => s.v)) || 1, px = 4, slot = (W - 2 * px) / n, bw = Math.min(o.bw || 34, slot * .56), top = o.vals ? 22 : 4, base = H - (o.q === 'none' ? 3 : 20);
    let lit = S.findIndex(s => s.on); const fwd = /now/.test(S[0].l); if (lit < 0 && !fwd) { for (let i = n - 1; i >= 0; i--) if (S[i].v > 0 && !/to date/.test(S[i].l)) { lit = i; break; } }
    const qn = s => (/Q\d/.exec(s.l) || [''])[0], fy = s => (/FY\d+/.exec(s.l) || [''])[0];
    return '<svg class="bsx-cols" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + sxEsc((m.cap || m.name) + ': ' + S.map(s => s.l + ' ' + s.t).join('; ')) + '"><line class="ax" x1="0" x2="' + W + '" y1="' + (base + .5) + '" y2="' + (base + .5) + '"/>' +
      S.map((s, i) => { const h = s.v > 0 ? Math.max(3, s.v / max * (base - top)) : 2.5, x = px + i * slot + (slot - bw) / 2;
        return '<g class="' + (i === lit ? 'lit' : '') + (s.v > 0 ? '' : ' nil') + '" style="--i:' + i + '"><rect x="' + x.toFixed(1) + '" y="' + (base - h).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + Math.min(5, bw / 3).toFixed(1) + '"><title>' + sxEsc(s.l + ': ' + s.t) + '</title></rect>' +
          (o.vals && s.v > 0 ? '<text class="v" x="' + (x + bw / 2).toFixed(1) + '" y="' + (base - h - 6).toFixed(1) + '" text-anchor="middle">' + sxEsc(s.t) + '</text>' : '') +
          (o.q === 'none' ? '' : '<text class="q" x="' + (x + bw / 2).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle">' + sxEsc(qn(s) + (i === 0 || qn(s) === 'Q1' ? " '" + fy(s).slice(2) : '')) + '</text>') + '</g>'; }).join('') + '</svg>';
  }
  function bsx(main) {
    const snap = main.querySelector('.pwlc-snap.pwsx'), l2 = snap && snap.querySelector('.pwsx-l2'); if (!l2) return;
    if (l2.hidden) { bsState.open = false; return; }
    const M = PRS.MA || PRS.M; if (!M || M.port || PRS.aud === 'customer' || l2.querySelector(':scope > .bsx-box')) return;
    const grid = l2.querySelector('.pwsx-g'), cards = grid ? [...grid.querySelectorAll('.pwsx-pl[data-area]')] : []; if (!cards.length) return;
    let D; try { D = bsData(M); } catch (e) { return; }
    const A = cards.map(b => ({ k: b.dataset.area, name: bsTxt(b.querySelector('.pwlc-an')), lb: bsTxt(b.querySelector('.pwlc-lb')), fg: bsTxt(b.querySelector('.pwlc-fg')), bs: bsTxt(b.querySelector('.pwlc-bs')), icon: (b.querySelector('.pwlc-pi') || {}).innerHTML || '', src: b.dataset.src, fig: b.dataset.state === 'fig', ms: D[b.dataset.area] || [] }));
    if (!A.some(a => a.ms.length)) return;
    const box = sxEl('div', 'bsx-box' + (bsState.open ? '' : ' bsx-go')); bsState.open = true;
    const draw = quick => {
      if (!A.find(a => a.k === bsState.area && a.ms.length)) bsState.area = (A.find(a => a.ms.length) || A[0]).k;
      const a = A.find(x => x.k === bsState.area), lead = a.ms.find(m => m.id === bsState.metric[a.k]) || a.ms.find(m => m.id === a.src) || a.ms[0], rest = a.ms.filter(m => m !== lead).slice(0, 3);
      const side = rest.length ? rest.map(m => '<button type="button" class="bsx-m" data-m="' + sxEsc(m.id) + '" aria-label="' + sxEsc(m.name + ': ' + m.k + ', ' + m.big + '. Put it on the stage') + '"><span class="bsx-mt"><b>' + sxEsc(m.name) + '</b><small>' + sxEsc(m.k) + '</small><strong>' + sxEsc(m.big) + '</strong></span><span class="bsx-ms">' + bsCols(m, 120, 52, { bw: 9, q: 'none' }) + '</span></button>').join('')
        : lead.sups.slice(0, 3).map(u => '<div class="bsx-m bsx-m-s"><span class="bsx-mt"><b>' + sxEsc(u.k) + '</b><strong>' + sxEsc(u.v) + '</strong>' + (u.d ? '<small>' + sxEsc(u.d) + '</small>' : '') + '</span></div>').join('');
      box.innerHTML = '<div class="bsx-tabs" role="tablist" aria-label="Business areas">' + A.map(x => '<button type="button" role="tab" class="bsx-tab" data-a="' + x.k + '" aria-selected="' + (x.k === a.k) + '"' + (x.ms.length ? '' : ' aria-disabled="true"') + ' style="--bsx-t:var(--pwlc-' + x.k + ', #CFE3F6)"><span class="bsx-ti" aria-hidden="true">' + x.icon + '</span><span class="bsx-tt"><b>' + sxEsc(x.name) + '</b><small>' + sxEsc(x.lb || x.bs) + (x.fig && x.fg ? ' · <i>' + sxEsc(x.fg) + '</i>' : '') + '</small></span></button>').join('') + '</div>' +
        '<div class="bsx-stage' + (quick ? ' bsx-sw' : '') + '" role="tabpanel" aria-label="' + sxEsc(a.name) + '" style="--bsx-t:var(--pwlc-' + a.k + ', #CFE3F6)"><div class="bsx-grid"><div class="bsx-big' + (lead.big.length > 8 ? ' bsx-big-xs' : lead.big.length > 6 ? ' bsx-big-s' : '') + '"><small>' + sxEsc(lead.k) + '</small><b>' + sxEsc(lead.big) + '</b>' + (lead.d ? '<em>' + sxEsc(lead.d) + '</em>' : '') + '</div>' +
        '<div class="bsx-chart"><small>' + sxEsc(lead.cap || lead.name) + '</small>' + (lead.slots.length >= 2 ? bsCols(lead, 620, rest.length >= 3 ? 252 : 172, { vals: true, bw: 44 }) : '<p class="bsx-none">No quarters on record</p>') + '</div>' +
        '<div class="bsx-side">' + side + '</div></div>' +
        '<div class="bsx-foot"><small>From the ' + sxEsc(bsList(a.ms.map(m => m.name))) + (a.ms.length > 1 ? ' tabs' : ' tab') + (rest.length ? ' · press a metric on the right to put it on the stage' : '') + '</small><button type="button" class="bsx-go-b" data-present="' + a.k + '"><svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>Present ' + sxEsc(a.name) + '</button></div></div>';
    };
    draw(false);
    box.addEventListener('click', e => {
      const t = e.target.closest('.bsx-tab'), m = e.target.closest('button.bsx-m'), go = e.target.closest('.bsx-go-b');
      if (t && t.getAttribute('aria-disabled') !== 'true' && t.dataset.a !== bsState.area) { bsState.area = t.dataset.a; box.classList.remove('bsx-go'); draw(true); const f = box.querySelector('.bsx-tab[aria-selected="true"]'); if (f) f.focus(); }
      else if (m) { bsState.metric[bsState.area] = m.dataset.m; box.classList.remove('bsx-go'); draw(true); }
      else if (go) { const line = main.querySelector('.sth-ch[data-ch="' + go.dataset.present + '"] button'); if (line) line.click(); else if (typeof window.__presentAllOpen === 'function') window.__presentAllOpen('acct', 'full'); }
    });
    /* the page takes the arrow keys before they reach here, so every tab is its own Tab stop (Enter or Space chooses it) */
    l2.append(box); l2.classList.add('bsx'); snap.classList.add('bsx-on');
  }

  function dress(quiet) {
    const root = PRS.root; if (!root) return;
    root.classList.add('sth');
    const main = root.querySelector('#prs-wz-main'), wel = main && main.querySelector('.prs-wc-wel');
    if (PRS.mode !== 'flow') return;
    if (PRS.step === 'content') { try { always(root); } catch (e) { /* the native note */ } }
    if (!wel || PRS.step !== 'welcome') return;
    const now = Date.now(), still = !!quiet || reduced(), running = now - built < 1700, fresh = !still && !running;
    if (!main.querySelector(':scope > .sth-band')) {
      const b = band(); main.insertBefore(b, main.firstChild);
      if (fresh) { built = now; requestAnimationFrame(() => build(b, 180)); }
      else if (!still && running) requestAnimationFrame(() => build(b, 180 - (Date.now() - built)));
    }
    wel.classList.toggle('sth-in', fresh); wel.classList.toggle('sth-still', !fresh);
    try { snx(main, fresh); } catch (e) { /* the native snapshot */ }
    try { bsx(main); } catch (e) { /* the native cards */ }
    /* the snapshot redraws itself (Explore, a level change) without a flow render: dress the new node, quietly */
    if (!main.__snxObs && typeof MutationObserver === 'function') { main.__snxObs = new MutationObserver(() => { const n = main.querySelector('.pwlc-snap.pwsx .pwsx-hero'); if (n && !n.dataset.snx && PRS.mode === 'flow' && PRS.step === 'welcome') { try { snx(main, false); } catch (e) { /* the native snapshot */ } } if (PRS.mode === 'flow' && PRS.step === 'welcome') { try { bsx(main); } catch (e) { /* the native cards */ } } }); main.__snxObs.observe(main, { childList: true, subtree: true }); }
    const hi = wel.querySelector('.prs-wc-hi'), scene = wel.querySelector('.psh-scene') || (wel.querySelector('.prs-wc-view') || {}).parentNode;
    if (hi && !hi.querySelector('.sth-quick')) hi.append(quick());
    const M = PRS.MA || PRS.M;
    if (scene && M && !M.port && !scene.querySelector('.sth-show')) {
      let node = null; try { const meta = scene.querySelector('.prs-wz-accm'); node = show(M, meta ? meta.textContent : ''); } catch (e) { node = null; }
      if (node) { scene.append(node); scene.classList.add('sth-on'); if (fresh) countUp(node); }
    }
  }
  /* Metrics step, a set or a territory: the deck opens with Overview and Account health */
  function always(root) {
    if (!(PRS.M && PRS.M.port)) return;
    root.querySelectorAll('#prs-wz-main *').forEach(n => { if (n.children.length || n.dataset.sth) return; const t = n.textContent;
      if (/where the book sits/i.test(t)) { n.dataset.sth = '1'; n.textContent = 'overview and account health'; } });
  }

  function install() {
    if (window.__sthInstalled) return; window.__sthInstalled = true;
    /* after every layer's own pass over the fresh welcome (they wrap the same render), and before the frame is painted */
    const r0 = prsFlowRender; prsFlowRender = function (quiet) { const r = r0.apply(this, arguments); queueMicrotask(() => { try { dress(quiet); } catch (e) { /* the native welcome */ } }); return r; };
    window.__sth = { dress, version: 3, snapshot: true, business: true };
    try { if (PRS.open && PRS.mode === 'flow') dress(true); } catch (e) { /* next render */ }
  }
  const until = Date.now() + 120000;
  (function boot() {
    if (window.__selfPresent && window.__pwlcInstalled && typeof prsFlowRender === 'function' && typeof prsAreas === 'function' && typeof prsFlowSeq === 'function' && typeof prsMinutes === 'function' && typeof prsNewPres === 'function') install();
    else if (Date.now() < until) setTimeout(boot, 16);
  })();
})();
/* STH:END */
