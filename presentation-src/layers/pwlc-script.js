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

/* PDFB:BEGIN · the printable briefing: PDF studio (scope, depth, areas, paper), the composer and the paper layouts. Mockup mode, 2026-12-14. See docs/PRESENT_PDF_BRIEFING.md */
/* ══ PDFB · the printable briefing ══════════════════════════════════════════════════════════════════════════════════════════
   A PDF of the same review Present shows. Every figure, 8-quarter series and sentence is read from the deck the page itself
   builds (each slide's lead figure, supports, KPI tiles, chart description and claim) and from the review model (health
   checks, company, team), then laid out for paper: portrait A4 or US Letter, no hover, every value printed where it is read.
   Mockup mode, 2026-12-14, pending review by the user and then George. Sentinel reports, it does not recommend: no page here
   says what anyone should do. */
(() => {
  'use strict';
  const VERSION = 'pdfb-0.3';
  const PB = window.__pdfb = Object.assign(window.__pdfb || {}, { version: VERSION });

  /* ── small tools ── */
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const waitFor = async (f, ms = 30000) => {
    const t0 = Date.now();
    for (;;) { let ok = false; try { ok = f(); } catch (e) { ok = false; } if (ok) return ok; if (Date.now() - t0 > ms) throw new Error('pdfb: timed out'); await sleep(60); }
  };
  const T = n => (n ? n.textContent.replace(/\s+/g, ' ').trim() : '');
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const X3 = () => (window.__dk2Adapters && window.__dk2Adapters.__x3) || null;
  const cap1 = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const money = v => {
    if (v == null || !isFinite(v)) return '—';
    const a = Math.abs(v), s = v < 0 ? '−' : '';
    if (a >= 1e9) return s + '$' + (a / 1e9).toFixed(a >= 1e10 ? 1 : 2) + 'B';
    if (a >= 1e6) return s + '$' + (a / 1e6).toFixed(1) + 'M';
    if (a >= 1e3) return s + '$' + Math.round(a / 1e3) + 'K';
    return s + '$' + Math.round(a);
  };
  const int = v => (v == null || !isFinite(v) ? '—' : Math.round(v).toLocaleString('en-US'));
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dayLong = iso => { const d = new Date(String(iso).slice(0, 10) + 'T00:00:00Z'); return isFinite(d) ? d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear() : String(iso || ''); };
  const monYear = iso => { const d = new Date(String(iso).slice(0, 10) + 'T00:00:00Z'); return isFinite(d) ? MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear() : ''; };

  /* ── reading a slide as Present drew it ── */
  function numOf(t) {
    const m = /([−-])?\$?(\d[\d,]*\.?\d*)\s*([KMB])?/.exec(String(t || ''));
    if (!m) return null;
    let v = parseFloat(m[2].replace(/,/g, ''));
    v *= { K: 1e3, M: 1e6, B: 1e9 }[m[3]] || 1;
    return m[1] ? -v : v;
  }
  function parseSeries(a) {
    if (!a) return null;
    const i = a.indexOf(': ');
    if (i < 0) return null;
    const items = a.slice(i + 2).split('; ').map(s => {
      const m = /^(FY\d{2}) (Q\d)( to date| from today)?\s*(.*)$/.exec(s.trim());
      if (!m) return null;
      const t = m[4].trim(), none = !t || /^none\b/.test(t);
      return { fy: m[1], q: m[2], flag: (m[3] || '').trim(), t: none ? '' : t.replace(/\s*\(.*$/, ''), v: none ? null : numOf(t) };
    }).filter(Boolean);
    return items.length ? { label: a.slice(0, i), items } : null;
  }
  function readSlide(s, d) {
    const big = s.querySelector('.dk2-big'), crx = s.querySelector('.crx-rec');
    let lead = null;
    if (big) {
      const k = big.querySelector('.dk2-k'), sub = k && k.querySelector('.dk2-k-sub');
      lead = { label: T(k).replace(T(sub), '').trim(), sub: T(sub).replace(/^·\s*/, ''), value: T(big.querySelector('.dk2-bigv')), foot: T(big.querySelector('.dk2-d')) };
    } else if (crx) {
      const lab = T(crx.querySelector('.crx-k')).split(' · ');
      lead = { label: lab[0], sub: lab.slice(1).join(' · '), value: T(crx.querySelector('.crx-big')), foot: T(crx.querySelector('.crx-d')) };
    }
    const ch = s.querySelector('.dch-chart[aria-label]') || s.querySelector('svg.ex3-q12[aria-label]');
    let sups = [...s.querySelectorAll('.dch-sups .dk2-sup')].map(n => ({ k: T(n.querySelector('.dk2-supk')), v: T(n.querySelector('.dk2-supv')), d: T(n.querySelector('.dk2-supd')) })).filter(x => x.k || x.v);
    if (!sups.length) sups = [...s.querySelectorAll('.dch-sups > div')].map(n => ({ k: T(n.querySelector('.crx-k')), v: T(n.querySelector('.crx-v')), d: T(n.querySelector('.crx-d')) })).filter(x => x.k && x.v);
    let tiles = [...s.querySelectorAll('.dk2-tiles .dk2-tile')].map(n => ({ k: T(n.querySelector('.dk2-tile-t')), v: T(n.querySelector('.dk2-tile-v')), d: T(n.querySelector('.dk2-tile-s')) })).filter(x => x.k || x.v);
    if (!tiles.length) tiles = [...s.querySelectorAll('.bpx-tile')].map(n => ({ k: T(n.querySelector('dt')), v: T(n.querySelector('dd')), d: T(n.querySelector('small')) })).filter(x => x.k && x.v);
    const panels = [...s.querySelectorAll('.ex3-panel')].map(p => { const g = p.querySelector('svg[aria-label]'); return { q: T(p.querySelector('.ex3-q')), qs: T(p.querySelector('.ex3-qs')), aria: g ? g.getAttribute('aria-label') : '', texts: g ? [...g.querySelectorAll('text')].map(T).filter(Boolean).slice(0, 80) : [] }; });
    const h1 = s.querySelector('h1'), sub = h1 && h1.nextElementSibling;
    const parts = sub ? (sub.children.length ? [...sub.children].map(T) : [T(sub)]).filter(Boolean) : [];
    let chart = ch ? parseSeries(ch.getAttribute('aria-label')) : null;
    if (chart) { const cp = s.querySelector('.dch-cap'); if (cp) { const k = cp.cloneNode(true); k.querySelectorAll('[class*=key],[class*=sw],ul,li,i').forEach(n => n.remove()); chart.cap = T(k); } }
    return { id: d.ex.id, kind: d.ex.kind || null, title: T(h1), sub: parts, lead, chart, sups, tiles, panels, period: T(s.querySelector('.dk2-period')) };
  }

  /* ── harvest: open the review for a scope at full depth and read every slide ── */
  PB.harvest = async function ({ scope, onStep } = {}) {
    if (!scope || scope.kind === 'acct') await window.__presentAllOpen('acct', 'full');
    else await window.__presentScopeOpen(scope, 'full');
    await waitFor(() => PRS.mode === 'stage' && PRS.seq && PRS.seq.length, 60000);
    const out = { slides: {}, order: [] };
    for (let i = 0; i < PRS.seq.length; i++) {
      const d = PRS.seq[i];
      if (!d || !d.ex) continue;
      prsShow(i, 1); await sleep(150);
      try { window.__dk2.finish(); } catch (e) { /* none */ }
      const s = document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)');
      if (!s) continue;
      const r = readSlide(s, d);
      if (!out.slides[r.id]) { out.slides[r.id] = r; out.order.push(r.id); }
      if (!out.brand) { const b = s.querySelector('.dk2-lockup-svg'); if (b) out.brand = b.outerHTML; }
      if (!out.mesh) { const m = s.querySelector('.dk2-mesh-svg'); if (m && m.getAttribute('viewBox') === '0 0 1758 432') out.mesh = m.outerHTML; }
      if (onStep) onStep(i + 1, PRS.seq.length, r.title);
    }
    out.asof = String((typeof D !== 'undefined' && D.meta && D.meta.today) || '').slice(0, 10);
    return out;
  };

  /* ── the account itself, from the review model ── */
  const DIMS = [['financial', 'Financial'], ['commercial', 'Commercial'], ['adoption', 'Adoption'], ['service', 'Service'], ['experience', 'Experience'], ['relationship', 'Relationship']];
  PB.account = function (M) {
    M = M || PRS.M;
    const H = M.health || {}, L = H.last || {}, co = M.co || {};
    const dims = DIMS.map(([k, l]) => {
      const d = (L.dims || {})[k] || {};
      return { k, l, checks: (d.checks || []).map(c => ({ l: c.label, st: c.state, obs: c.observed, m: c.measures })), passed: d.passed, of: d.evaluable };
    });
    return {
      A: M.A, name: M.name, co, team: { ae: co.ae, se: co.se, csm: co.csm, n: co.team },
      health: { score: H.score, first: H.first && { label: H.first.label, score: H.first.score, at: H.first.asOf }, yr: H.yr && { label: H.yr.label, score: H.yr.score }, last: L.label, pct: H.pct, of: H.of, book: H.book || [], fails: H.fails, evaluable: H.evaluable, dims }
    };
  };

  /* ── accounts in a set or a territory, one row each, from their own review models ── */
  function bk8(M) {
    const X = X3(); if (!X) return null;
    let B = null; try { B = X.x3Bk(M); } catch (e) { B = null; }
    const T0 = Date.parse(String(D.meta.today));
    const sp = X.x3Spine(T0), by = new Map(sp.map(q => [q.q, 0]));
    if (B && B.recs) B.recs.forEach(r => { if (by.has(r.q)) by.set(r.q, by.get(r.q) + (r.v || 0)); });
    return sp.map(q => ({ fy: q.fyl, q: 'Q' + q.qn, flag: q.cur ? 'to date' : '', v: by.get(q.q) || null }));
  }
  PB.members = function (ids) {
    return ids.map(id => {
      let M = null; try { M = prsModel(id); } catch (e) { M = null; }
      if (!M) return null;
      const acc = (typeof IX !== 'undefined' && IX.accounts && IX.accounts.get(id)) || {}, H = M.health || {};
      let arrays = null; try { arrays = forAccount('systems', id).length; } catch (e) { arrays = null; }
      const b8 = bk8(M) || [];
      return { A: id, name: M.name || acc.name, region: acc.region, tier: acc.tier, seg: acc.segment,
        health: H.score, yr: H.yr && H.yr.score, fails: H.fails, evaluable: H.evaluable,
        bk8: b8, bk: b8.reduce((s, q) => s + (q.v || 0), 0), pipe: M.pipe && M.pipe.v, pipeN: M.pipe && M.pipe.n,
        rn: M.rn && M.rn.vNext, rnN: M.rn && M.rn.nNext, arrays, open: M.svc && M.svc.open, sev1: M.svc && M.svc.sev1, esc: M.svc && M.svc.esc ? M.svc.esc.length : null };
    }).filter(Boolean);
  };

  /* ══ drawing: SVG on a 0.1 mm grid, type in points ══ */
  const U = 10, PT = 0.352778 * U;
  const f1 = v => (Math.round(v * 10) / 10).toString();
  const svgOpen = (w, h, aria, cls) => `<svg class="${cls || ''}" width="${w}mm" height="${h}mm" viewBox="0 0 ${f1(w * U)} ${f1(h * U)}" role="img" aria-label="${E(aria || '')}">`;
  const tx = (x, y, s, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${f1((o.pt || 7.5) * PT)}"${o.a ? ` text-anchor="${o.a}"` : ''}${o.c ? ` class="${o.c}"` : ''}${o.w ? ` font-weight="${o.w}"` : ''}${o.fill ? ` fill="${o.fill}"` : ''}>${E(s)}</text>`;
  const topRounded = (x, y, w, h, r) => {
    r = Math.max(0, Math.min(r, w / 2, h));
    return `M${f1(x)},${f1(y + h)}V${f1(y + r)}Q${f1(x)},${f1(y)} ${f1(x + r)},${f1(y)}H${f1(x + w - r)}Q${f1(x + w)},${f1(y)} ${f1(x + w)},${f1(y + r)}V${f1(y + h)}Z`;
  };
  /* which quarter carries the orange mark: the last full one with a value (looking back), the nearest with a value (looking ahead) */
  const markOf = (items, fwd) => {
    if (fwd) return items.findIndex(d => d.v);
    for (let i = items.length - 1; i >= 0; i--) if (items[i].v && items[i].flag !== 'to date') return i;
    return -1;
  };
  const HATCH = id => `<defs><pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="#E3EEF9"/><line x1="0" y1="0" x2="0" y2="14" stroke="#7DB1E6" stroke-width="5"/></pattern></defs>`;
  let hid = 0;

  /* columns for 8 quarters, every value printed above its column, empty quarters said so */
  function cols(S, o) {
    const W = o.w * U, Hh = o.h * U, items = S.items, n = items.length;
    const padT = 5.2 * PT * 2.2, padB = o.ticks === false ? 0 : 7.5 * PT * 2.6;
    const plotH = Hh - padT - padB, base = padT + plotH, step = W / n, cw = Math.min(step * 0.58, o.maxCol ? o.maxCol * U : 1e9);
    const vmax = Math.max(1e-9, ...items.map(d => Math.abs(d.v || 0)));
    const mk = o.mark === undefined ? markOf(items, o.fwd) : o.mark, id = 'h' + (++hid), narrow = step < 9.5 * U;
    let imax = -1, ilast = -1; items.forEach((d, i) => { if (d.v && (imax < 0 || Math.abs(d.v) > Math.abs(items[imax].v))) imax = i; if (d.v) ilast = i; });
    const say = new Set(); if (narrow) [mk, ilast, imax].forEach(i => { if (i >= 0 && ![...say].some(j => Math.abs(j - i) === 1)) say.add(i); });
    const at = (i, cx) => (i === 0 ? { x: Math.max(cx - cw / 2, 0), a: 'start' } : i === n - 1 ? { x: Math.min(cx + cw / 2, W), a: 'end' } : { x: cx, a: 'middle' });
    let g = svgOpen(o.w, o.h, (o.aria || S.label || ''), 'pb-cols') + HATCH(id);
    g += `<line x1="0" y1="${f1(base)}" x2="${f1(W)}" y2="${f1(base)}" class="pb-base"/>`;
    items.forEach((d, i) => {
      const cx = i * step + step / 2, x = cx - cw / 2;
      if (d.v) {
        const h = Math.max(4, (Math.abs(d.v) / vmax) * plotH), y = base - h;
        const fill = i === mk ? 'var(--orange)' : d.flag === 'to date' ? `url(#${id})` : 'var(--blue)';
        g += `<path d="${topRounded(x, y, cw, h, 0.7 * U)}" fill="${fill}"/>`;
        if (!narrow || say.has(i)) { const p = narrow ? at(i, cx) : { x: cx, a: 'middle' }; g += tx(p.x, y - 1.2 * U, o.fmt ? o.fmt(d) : d.t, { pt: o.vpt || 7.4, a: p.a, c: 'pb-v' + (i === mk ? ' pb-vm' : '') }); }
      } else {
        g += `<line x1="${f1(x + cw * 0.18)}" y1="${f1(base - 0.6 * U)}" x2="${f1(x + cw * 0.82)}" y2="${f1(base - 0.6 * U)}" class="pb-none"/>`;
        if (!narrow) g += tx(cx, base - 2.0 * U, o.noneWord || 'none', { pt: 6.6, a: 'middle', c: 'pb-nw' });
      }
      if (o.ticks !== false) {
        g += tx(cx, base + 3.4 * U, d.q, { pt: narrow ? 6.4 : 7, a: 'middle', c: 'pb-tk' });
        const first = i === 0 || items[i - 1].fy !== d.fy;
        const sub = d.flag ? (narrow ? (d.flag === 'to date' ? 'to date' : 'today') : d.flag) : first ? d.fy : '';
        if (sub) { const p = narrow ? at(i, cx) : { x: cx, a: 'middle' }; g += tx(narrow && i > 0 && i < n - 1 ? cx : p.x, base + 6.4 * U, sub, { pt: 6.2, a: narrow && i > 0 && i < n - 1 ? 'middle' : p.a, c: 'pb-tk2' }); }
      }
    });
    return g + '</svg>';
  }
  /* the same eight quarters as a spark: no type, the marked quarter orange */
  function spark(S, w, h, o = {}) {
    const W = w * U, Hh = h * U, items = S.items, n = items.length, step = W / n, cw = step * 0.62, base = Hh - 0.3 * U;
    const vmax = Math.max(1e-9, ...items.map(d => Math.abs(d.v || 0))), mk = markOf(items, o.fwd), id = 'h' + (++hid);
    let g = svgOpen(w, h, S.label || '', 'pb-spark') + HATCH(id) + `<line x1="0" y1="${f1(base)}" x2="${f1(W)}" y2="${f1(base)}" class="pb-base"/>`;
    items.forEach((d, i) => {
      const x = i * step + (step - cw) / 2;
      if (d.v) { const hh = Math.max(3, (Math.abs(d.v) / vmax) * (Hh - 0.8 * U)); g += `<path d="${topRounded(x, base - hh, cw, hh, 0.45 * U)}" fill="${i === mk ? 'var(--orange)' : d.flag === 'to date' ? `url(#${id})` : 'var(--blue)'}"/>`; }
      else g += `<rect x="${f1(x)}" y="${f1(base - 0.45 * U)}" width="${f1(cw)}" height="${f1(0.45 * U)}" class="pb-gap"/>`;
    });
    return g + '</svg>';
  }
  /* account health over the 8 quarter ends: a step line on 0–100, first and last values said */
  function healthLine(S, w, h) {
    const W = w * U, Hh = h * U, it = S.items, n = it.length, step = W / n, padT = 3.2 * U, padB = 6.6 * U, plotH = Hh - padT - padB;
    const pts = it.map((d, i) => d.v == null ? null : [i * step + step / 2, padT + plotH * (1 - d.v / 100)]);
    let g = svgOpen(w, h, S.label || '', 'pb-hline');
    [0, 50, 100].forEach(v => { const y = padT + plotH * (1 - v / 100); g += `<line x1="0" y1="${f1(y)}" x2="${f1(W)}" y2="${f1(y)}" class="${v ? 'pb-grid' : 'pb-base'}"/>` + tx(0, y - 0.7 * U, String(v), { pt: 6.2, c: 'pb-tk2' }); });
    const seg = pts.filter(Boolean);
    if (seg.length > 1) g += `<polyline points="${seg.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ')}" class="pb-hl"/>`;
    const firstI = pts.findIndex(Boolean);
    pts.forEach((p, i) => {
      if (!p) return;
      const last = i === n - 1;
      g += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${last ? 9 : 6}" class="${last ? 'pb-hd pb-hdl' : 'pb-hd'}"/>`;
      if (i === firstI || last) g += tx(p[0], p[1] - 2.2 * U, String(it[i].v), { pt: last ? 8.2 : 7.2, a: 'middle', c: last ? 'pb-v pb-vm2' : 'pb-v', w: last ? 600 : null });
    });
    it.forEach((d, i) => { g += tx(i * step + step / 2, Hh - 3.4 * U, d.q, { pt: 6.6, a: 'middle', c: 'pb-tk' }); const first = i === 0 || it[i - 1].fy !== d.fy; if (first) g += tx(i * step + step / 2, Hh - 0.6 * U, d.fy, { pt: 6.2, a: 'middle', c: 'pb-tk2' }); });
    return g + '</svg>';
  }
  /* where an account sits among the book: one dot an account, stacked by score; this account orange, named above the stacks */
  function bookStrip(book, score, w, h, label) {
    const W = w * U, Hh = h * U, pad = 3 * U, x = v => pad + (W - 2 * pad) * v / 100, base = Hh - 5.2 * U, r = 0.55 * U, gap = 2.05 * r;
    const bins = new Map(); book.forEach(v => { const k = Math.round(v / 2) * 2; bins.set(k, (bins.get(k) || 0) + 1); });
    const mk = Math.round(score / 2) * 2, myTop = (bins.get(mk) || 1) - 1, tall = Math.max(...bins.values());
    let g = svgOpen(w, h, 'Where it sits in the book', 'pb-book');
    g += `<line x1="${f1(x(0))}" y1="${f1(base + r + 0.9 * U)}" x2="${f1(x(100))}" y2="${f1(base + r + 0.9 * U)}" class="pb-base"/>`;
    [0, 25, 50, 75, 100].forEach(v => { g += tx(x(v), Hh - 0.7 * U, String(v), { pt: 6.3, a: 'middle', c: 'pb-tk2' }); });
    bins.forEach((n, k) => { for (let j = 0; j < n; j++) { const me = k === mk && j === myTop; if (!me) g += `<circle cx="${f1(x(k))}" cy="${f1(base - j * gap)}" r="${f1(r)}" class="pb-bd"/>`; } });
    const my = base - myTop * gap, ly = Math.max(2.4 * U, base - tall * gap - 1.6 * U), lx = Math.min(Math.max(x(mk), 14 * U), W - 14 * U);
    g += `<line x1="${f1(x(mk))}" y1="${f1(ly + 0.8 * U)}" x2="${f1(x(mk))}" y2="${f1(my - r * 1.4)}" class="pb-bk"/>`;
    g += `<circle cx="${f1(x(mk))}" cy="${f1(my)}" r="${f1(r * 1.4)}" class="pb-bd pb-bdm"/>`;
    g += tx(lx, ly, label, { pt: 6.9, a: 'middle', c: 'pb-v pb-vm2', w: 600 });
    return g + '</svg>';
  }

  /* ══ type and paper ══ */
  const PAPER = { a4: { k: 'a4', w: 210, h: 297, name: 'A4' }, letter: { k: 'letter', w: 215.9, h: 279.4, name: 'US Letter' } };
  const TINT = { ov: '124,216,252', fin: '153,220,196', deals: '245,194,137', ib: '191,181,239', svc: '236,177,199' };
  function fonts() {
    const out = [];
    for (const sh of document.styleSheets) {
      let rules = null; try { rules = sh.cssRules; } catch (e) { rules = null; }
      if (!rules) continue;
      for (const r of rules) if (r.type === 5 && /Familjen Grotesk|Archivo/.test(r.style.getPropertyValue('font-family'))) out.push(r.cssText);
    }
    return out.join('\n');
  }
  const CSS = P => `
@page{size:${P.w}mm ${P.h}mm;margin:0}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
html,body{margin:0;padding:0}
:root{--ink:#0D1B2A;--ink2:#2C3B4E;--mute:#5E6E82;--faint:#93A1B1;--rule:#D5DDE6;--hair:#E5EAF0;--panel:#F3F6F9;
  --blue:#2B7FD9;--blue2:#7DBBF2;--pale:#D4E5F7;--orange:#FF6A1F;--good:#0E9E7B;--bad:#C93A52;
  --ft:'Familjen Grotesk','Helvetica Neue',Arial,sans-serif;--fn:'Archivo','Familjen Grotesk',Arial,sans-serif;--mx:15mm}
body{background:#DDE3E9;font-family:var(--ft);color:var(--ink);font-size:8.4pt;line-height:1.36;font-kerning:normal;text-rendering:geometricPrecision;-webkit-font-smoothing:antialiased}
.pg{width:${P.w}mm;height:${P.h}mm;position:relative;overflow:hidden;background:#fff;margin:0 auto 9mm;box-shadow:0 1mm 4mm rgba(13,27,42,.14)}
@media print{body{background:none}.pg{margin:0;box-shadow:none;break-after:page}.pg:last-child{break-after:auto}}
p,h1,h2,h3{margin:0}
.n{font-family:var(--fn);font-variant-numeric:lining-nums;letter-spacing:-.005em}

/* band: the chapter tint and the company mesh, as on the slides */
.band{position:absolute;left:0;top:0;right:0;height:var(--bh,46mm);padding:9mm var(--mx) 0;
  background:radial-gradient(150mm 62mm at 97% 0%,rgba(var(--t),.42),rgba(var(--t),0) 74%),linear-gradient(180deg,rgba(var(--t),.27) 0%,rgba(var(--t),.12) 62%,rgba(var(--t),0) 100%)}
.band .mesh{position:absolute;right:-2mm;top:-1mm;width:132mm;height:32.4mm;opacity:.8}
.band .mesh svg{width:100%;height:100%;display:block}
.band .mesh svg path{fill:#fff}
.mast{position:relative;display:flex;align-items:center;gap:3.2mm;height:5mm}
.mast .lock{height:3.7mm;display:block}
.mast .lock svg{height:100%;width:auto;display:block}
.mast .kick{font-size:7.6pt;font-weight:500;color:var(--ink2);padding-left:3.2mm;border-left:.25mm solid rgba(13,27,42,.22);line-height:1}
.mast .asof{margin-left:auto;font-size:7.4pt;color:var(--ink2);line-height:1;position:relative}
.title{position:relative;margin-top:7.6mm}
.title h1{font-size:27pt;line-height:1.02;font-weight:600;letter-spacing:-.016em;color:var(--ink)}
.title .desc{margin-top:2mm;font-size:8.8pt;color:var(--ink2)}
.title .desc b{font-weight:600}
.title .desc i{font-style:normal;color:var(--faint);padding:0 1.3mm}

/* frame */
.body{position:absolute;left:var(--mx);right:var(--mx);top:var(--bt,50mm);bottom:15.5mm}
.ft{position:absolute;left:var(--mx);right:var(--mx);bottom:6.5mm;height:5mm;display:flex;align-items:center;gap:3mm;font-size:6.6pt;color:var(--mute);border-top:.2mm solid var(--rule);padding-top:2.2mm}
.ft .lock{height:2.5mm}.ft .lock svg{height:100%;width:auto;display:block}
.ft .by{padding-left:2.6mm;border-left:.2mm solid var(--rule)}
.ft .mid{margin-left:auto;margin-right:auto}
.ft .pn{font-family:var(--fn);color:var(--ink2);font-weight:500}

/* section heads */
.h{display:flex;align-items:baseline;gap:2.2mm;padding-bottom:1.5mm;border-bottom:.25mm solid var(--ink);margin-bottom:2.5mm}
.h h2{font-size:9.4pt;font-weight:600;letter-spacing:-.003em;white-space:nowrap}
.h .hs{font-size:7.2pt;color:var(--mute)}
.h .hr{margin-left:auto;font-size:7.2pt;color:var(--mute);white-space:nowrap}
.h .hr b{color:var(--ink);font-weight:600}

/* summary page: two tiers, the second full width */
.sum .body{display:flex;flex-direction:column;justify-content:space-between}
.sum .top{display:grid;grid-template-columns:1fr 48mm;column-gap:8mm}
.lede{font-size:10.8pt;line-height:1.42;color:var(--ink);letter-spacing:-.004em;margin:0 0 4.6mm}
.lede b{font-weight:600}
.hl{display:grid;grid-template-columns:45mm 1fr;column-gap:6mm}
.score{display:flex;align-items:baseline;gap:1.4mm}
.score .big{font-family:var(--fn);font-size:44pt;line-height:.86;font-weight:600;letter-spacing:-.03em}
.score .of{font-family:var(--fn);font-size:10.5pt;color:var(--mute);font-weight:500}
.score-k{font-size:7.4pt;color:var(--mute);margin-top:2mm;line-height:1.35}
.score-k b{color:var(--ink);font-weight:600}
.dims{display:grid;grid-template-columns:19mm 1fr auto;row-gap:1.45mm;column-gap:2.4mm;align-items:center;font-size:7.9pt}
.dims .dl{color:var(--ink2)}
.dims .pills{display:flex;gap:1.1mm}
.pill{width:6mm;height:2.4mm;border-radius:1.2mm;background:var(--blue)}
.pill.no{background:#fff;box-shadow:inset 0 0 0 .3mm #8EA2B7}
.dims .dc{font-family:var(--fn);font-size:7.4pt;color:var(--mute);text-align:right}
.dims .dc b{color:var(--ink);font-weight:600}
.keyline{display:flex;gap:4mm;font-size:6.7pt;color:var(--mute);margin-top:2.1mm;align-items:center}
.keyline .pill{width:4.4mm;height:1.9mm;display:inline-block;vertical-align:middle;margin-right:1.1mm}
.bookrow{display:grid;grid-template-columns:1fr 21mm;align-items:end;margin-top:2.6mm;column-gap:2mm}
.bookrow .bk-k{font-size:7.2pt;color:var(--mute);line-height:1.28;text-align:right;padding-bottom:4.6mm}
.bookrow .bk-k b{display:block;font-family:var(--fn);font-size:13pt;color:var(--ink);font-weight:600;line-height:1.05}

.checks{display:grid;grid-template-columns:1fr 1fr;column-gap:6mm}
.ck-h{font-size:7.9pt;font-weight:600;display:flex;align-items:center;gap:1.6mm;margin-bottom:1.4mm}
.ck-h small{font-weight:400;color:var(--mute);font-size:7pt}
.ck{display:grid;grid-template-columns:3.4mm 1fr;column-gap:1.3mm;padding:1.05mm 0;border-top:.2mm solid var(--hair)}
.ck .m{width:2.5mm;height:2.5mm;margin-top:.5mm;border-radius:50%}
.ck .m.no{box-shadow:inset 0 0 0 .32mm var(--bad);background:#fff;position:relative}
.ck .m.no::after{content:'';position:absolute;left:.5mm;right:.5mm;top:1.1mm;height:.32mm;background:var(--bad)}
.ck .m.ok{background:var(--good)}
.ck .o{font-size:7.8pt;line-height:1.26;color:var(--ink);font-weight:500}
.ck .l{font-size:6.8pt;line-height:1.26;color:var(--mute)}
.ck-more{font-size:6.6pt;color:var(--mute);padding-top:1.1mm;border-top:.2mm solid var(--hair);line-height:1.32}
.ck-more b{font-weight:600;color:var(--ink2)}

.kpis6{display:grid;grid-template-columns:repeat(6,1fr);column-gap:4.4mm}
.kp{border-top:.2mm solid var(--rule);padding-top:1.7mm}
.kp .k{font-size:7.3pt;color:var(--ink2);font-weight:600;white-space:nowrap}
.kp .v{font-family:var(--fn);font-size:15.5pt;line-height:1.08;font-weight:600;letter-spacing:-.018em;margin-top:.8mm;white-space:nowrap}
.kp .s{font-size:6.6pt;color:var(--mute);margin-top:.2mm}
.kp .sp{margin-top:1.6mm}
.kp .sp .ax{display:flex;justify-content:space-between;font-size:6pt;color:var(--faint);margin-top:.4mm}
.kp .d{font-size:6.5pt;color:var(--mute);line-height:1.28;margin-top:1mm}
.also5{display:grid;grid-template-columns:repeat(5,1fr);column-gap:4.4mm;margin-top:3.6mm}
.also5 > div{border-top:.2mm solid var(--hair);padding-top:1.4mm}
.also5 .k{font-size:6.8pt;color:var(--ink2);font-weight:500;line-height:1.25}
.also5 .k i{font-style:normal;color:var(--mute);font-weight:400}
.also5 .v{font-family:var(--fn);font-size:11pt;font-weight:600;letter-spacing:-.01em;margin-top:.4mm}
.also5 .d{font-size:6.3pt;color:var(--mute);line-height:1.26;margin-top:.2mm}

/* rail */
.rail{border-left:.2mm solid var(--rule);padding-left:5mm;display:flex;flex-direction:column;gap:4.2mm;font-size:7.5pt}
.rail h3{font-size:7.7pt;font-weight:600;margin-bottom:1.3mm;color:var(--ink)}
.rl{display:grid;grid-template-columns:auto 1fr;column-gap:2mm;row-gap:1mm;margin:0}
.rl dt{color:var(--mute)}
.rl dd{margin:0;text-align:right;color:var(--ink);font-weight:500}
.rl dd .n{font-weight:600}
.rl dd small{display:block;font-size:6.4pt;color:var(--mute);font-weight:400}
.share{margin-top:2.2mm}
.share .bar{height:2.1mm;border-radius:1.05mm;background:var(--pale);overflow:hidden;margin:1mm 0 .8mm}
.share .bar i{display:block;height:100%;background:var(--blue);border-radius:1.05mm}
.share .sl{display:flex;justify-content:space-between;font-size:6.4pt;color:var(--mute)}
.share .sv{display:flex;justify-content:space-between;align-items:baseline}
.share .sv b{font-family:var(--fn);font-size:12pt;font-weight:600}
.team p{display:grid;grid-template-columns:7mm 1fr;padding:.5mm 0}
.team p span{color:var(--mute)}
.pri ol{margin:0;padding-left:3.6mm}
.pri li{margin:0 0 .9mm;line-height:1.3}
.pri small{display:block;font-size:6.2pt;color:var(--faint);margin-top:.5mm}
.drill{margin-top:auto;border-top:.2mm solid var(--rule);padding-top:2mm;font-size:6.8pt;color:var(--mute);line-height:1.35}
.drill b{display:block;color:var(--ink);font-weight:600;font-size:7.4pt}

/* area page */
.area .lead{display:grid;grid-template-columns:50mm 1fr;column-gap:7mm;align-items:start}
.fig .k{font-size:7.9pt;color:var(--ink2);font-weight:600}
.fig .k i{font-style:normal;color:var(--mute);font-weight:400}
.fig .v{font-family:var(--fn);font-size:38pt;line-height:.95;font-weight:600;letter-spacing:-.028em;margin-top:1.4mm}
.fig .d{font-size:7.1pt;color:var(--mute);margin-top:1.4mm;line-height:1.3}
.fig .claim{font-size:9pt;line-height:1.38;color:var(--ink);margin-top:3.4mm;padding-top:2.4mm;border-top:.2mm solid var(--rule)}
.chartcap{font-size:7.3pt;color:var(--mute);margin-bottom:1mm}
.chartcap b{color:var(--ink2);font-weight:500}
.ledger{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;border-top:.25mm solid var(--ink);margin-top:3.6mm}
.ledger > div{padding:1.9mm 2.4mm 0 0;border-right:.2mm solid var(--hair);margin-right:2.4mm}
.ledger > div:last-child{border-right:0;margin-right:0}
.ledger .k{font-size:6.9pt;color:var(--mute);line-height:1.25;min-height:2.5em}
.ledger .v{font-family:var(--fn);font-size:12.5pt;font-weight:600;letter-spacing:-.012em;margin-top:.5mm}
.ledger .d{font-size:6.5pt;color:var(--mute);line-height:1.28;margin-top:.3mm}
.ledger .sup .k{color:var(--ink2);font-weight:600}
.brk{margin-top:5.6mm}
.fam{display:grid;grid-template-columns:30mm 1fr 18mm 18mm 18mm;column-gap:3mm;align-items:center;font-size:7.6pt}
.fam .fh{font-size:6.7pt;color:var(--mute);text-align:right;padding-bottom:1mm;border-bottom:.2mm solid var(--rule)}
.fam .fh:first-child,.fam .fh:nth-child(2){text-align:left}
.fam .fn{padding:1.25mm 0;border-bottom:.2mm solid var(--hair);font-weight:500;color:var(--ink)}
.fam .fb{padding:1.25mm 0;border-bottom:.2mm solid var(--hair);display:flex;flex-direction:column;gap:.55mm}
.fam .fb i{display:block;height:2.3mm;border-radius:0 1.1mm 1.1mm 0;background:var(--blue)}
.fam .fb i.pr{height:1.05mm;background:#A9C6E5;border-radius:0 .5mm .5mm 0}
.fam .fv{padding:1.25mm 0;border-bottom:.2mm solid var(--hair);text-align:right;font-family:var(--fn);font-variant-numeric:tabular-nums}
.fam .fv.mu{color:var(--mute)}
.fam .fv.up{color:var(--good)}.fam .fv.dn{color:var(--bad)}
.legend{display:flex;gap:4mm;font-size:6.6pt;color:var(--mute);margin-top:1.6mm}
.legend i{display:inline-block;width:5mm;height:2mm;border-radius:0 1mm 1mm 0;background:var(--blue);margin-right:1.2mm;vertical-align:middle}
.legend i.pr{height:1mm;background:#A9C6E5}
.pair{display:grid;grid-template-columns:1fr 1fr;column-gap:8mm;margin-top:6.4mm}
.panel .ph{display:flex;align-items:baseline;gap:2mm;border-bottom:.25mm solid var(--ink);padding-bottom:1.4mm;margin-bottom:2.4mm}
.panel .ph h2{font-size:9.8pt;font-weight:600}
.panel .ph .hs{font-size:7pt;color:var(--mute)}
.panel .pv{display:flex;align-items:baseline;gap:2.2mm}
.panel .pv b{font-family:var(--fn);font-size:21pt;font-weight:600;letter-spacing:-.02em;line-height:1}
.panel .pv span{font-size:7.2pt;color:var(--mute);line-height:1.25}
.panel .claim{font-size:8.1pt;line-height:1.36;margin:2mm 0 2.6mm;color:var(--ink)}
.mini{display:grid;grid-template-columns:repeat(3,1fr);column-gap:3.4mm;row-gap:2mm;margin-top:2.4mm}
.mini > div{border-top:.2mm solid var(--hair);padding-top:1.2mm}
.mini .k{font-size:6.8pt;color:var(--mute);line-height:1.25}
.mini .v{font-family:var(--fn);font-size:10.8pt;font-weight:600;margin-top:.3mm}
.mini .d{font-size:6.4pt;color:var(--mute);line-height:1.25}

/* territory page */
.terr .body{display:flex;flex-direction:column}
.tlede{font-size:10.8pt;line-height:1.42;margin-bottom:4.4mm}
.tlede b{font-weight:600}
.two{display:grid;grid-template-columns:1fr 1fr;column-gap:8mm;margin-top:4.6mm}
.conc .bar{display:flex;height:6mm;border-radius:1mm;overflow:hidden;gap:.5mm;margin:1mm 0 2.2mm}
.conc .bar i{display:block;height:100%}
.conc ol{list-style:none;margin:0;padding:0;font-size:7.4pt}
.conc li{display:grid;grid-template-columns:3.2mm 1fr auto auto;column-gap:2mm;padding:.7mm 0;border-top:.2mm solid var(--hair);align-items:center}
.conc li i{width:2.6mm;height:2.6mm;border-radius:.6mm;display:block}
.conc li b{font-family:var(--fn);font-weight:600}
.conc li span.p{font-family:var(--fn);color:var(--mute);width:10mm;text-align:right}
.hist{display:grid;grid-template-columns:auto 1fr;column-gap:4mm;align-items:end}
.hx{font-size:7.2pt;line-height:1.4}
.hx p{display:grid;grid-template-columns:1fr auto;column-gap:2mm;padding:.55mm 0;border-top:.2mm solid var(--hair)}
.hx p b{font-family:var(--fn);font-weight:600}
.hx p.hh{border-top:0;color:var(--mute);font-size:6.8pt;padding-top:0}
.tbl{width:100%;border-collapse:collapse;font-size:7.5pt;table-layout:fixed}
.tbl td.nm{overflow:hidden;text-overflow:ellipsis}
.tbl td.rg{font-family:var(--ft);font-size:6.6pt;color:var(--mute);text-align:left;overflow:hidden;text-overflow:ellipsis}
.tbl th{font-size:6.6pt;font-weight:500;color:var(--mute);text-align:right;padding:0 0 1.3mm 2mm;border-bottom:.25mm solid var(--ink);vertical-align:bottom;line-height:1.2}
.tbl th:first-child,.tbl td:first-child{text-align:left;padding-left:0}
.tbl td{padding:.85mm 0 .85mm 2mm;border-bottom:.2mm solid var(--hair);text-align:right;vertical-align:middle;font-family:var(--fn);font-variant-numeric:tabular-nums lining-nums;white-space:nowrap}
.tbl td.nm{font-family:var(--ft);white-space:normal}
.tbl td.nm b{font-weight:600;font-size:7.7pt;color:var(--ink)}
.tbl td.nm span{font-size:6.4pt;color:var(--mute);padding-left:1.4mm}
.tbl td .z{color:var(--faint);font-family:var(--ft)}
.tbl .hs{display:inline-flex;align-items:center;gap:1.4mm}
.tbl .hs i{display:inline-block;height:1.8mm;border-radius:.9mm;background:var(--blue)}
.tbl .hs i.lo{background:#9DB4CB}
.tbl .dl{font-size:6.6pt;color:var(--mute)}
.tbl .up{color:var(--good)}.tbl .dn{color:var(--bad)}
.tbl tfoot td{border-bottom:0;border-top:.25mm solid var(--ink);font-weight:600;padding-top:1.5mm}
.note{font-size:6.4pt;color:var(--mute);line-height:1.35;margin-top:2mm}

/* svg type */
svg text{font-family:var(--fn)}
.pb-v{fill:var(--ink2);font-weight:500}
.pb-vm{fill:#C2410C;font-weight:600}
.pb-vm2{fill:var(--ink)}
.pb-tk{fill:var(--mute);font-family:var(--ft)}
.pb-tk2{fill:var(--faint);font-family:var(--ft)}
.pb-nw{fill:var(--faint);font-family:var(--ft);font-style:italic}
.pb-base{stroke:#B8C4D0;stroke-width:2.2}
.pb-grid{stroke:#E3E8EE;stroke-width:1.6;stroke-dasharray:6 8}
.pb-none{stroke:#B8C4D0;stroke-width:3}
.pb-gap{fill:#D5DDE6}
.pb-hl{fill:none;stroke:var(--blue);stroke-width:4.4;stroke-linejoin:round}
.pb-hd{fill:#fff;stroke:var(--blue);stroke-width:3.4}
.pb-hdl{fill:var(--blue)}
.pb-bd{fill:#9CC3EB}
.pb-bdm{fill:var(--orange)}
.pb-hb{fill:var(--blue)}
.pb-hbl{fill:#A9C3DD}
/* health page */
.htop{display:grid;grid-template-columns:44mm 1.25fr 1fr;column-gap:6mm;align-items:end;margin-bottom:5mm}
.hgrid{display:grid;grid-template-columns:1fr 1fr;column-gap:8mm;row-gap:4.2mm}
.hd-h{display:grid;grid-template-columns:1fr auto auto;column-gap:3mm;align-items:center;border-bottom:.25mm solid var(--ink);padding-bottom:1.3mm;margin-bottom:.4mm}
.hd-h h3{font-size:9.2pt;font-weight:600}
.hd-h .pills{display:flex;gap:1mm}
.hd-h .dc{font-family:var(--fn);font-size:7.5pt;color:var(--mute)}
.hd-h .dc b{color:var(--ink)}
.hd .ck .o{font-weight:600;font-size:7.7pt}
.hd .ck .ob{font-size:7.7pt;color:var(--ink);line-height:1.26}
/* metric page */
.ledger.two-row{grid-auto-flow:row;grid-template-columns:repeat(4,1fr);row-gap:2.4mm}
.ledger.two-row > div:nth-child(4n){border-right:0;margin-right:0}
.qt{margin-top:4.4mm}
.qrow{display:grid;grid-template-columns:repeat(8,1fr);border-top:.2mm solid var(--rule)}
.qrow > div{padding:1.3mm 1.4mm 0 0;border-right:.2mm solid var(--hair);margin-right:1.4mm}
.qrow > div:last-child{border-right:0}
.qk{font-size:6.4pt;color:var(--mute)}.qk i{font-style:normal;color:var(--faint)}
.qv{font-family:var(--fn);font-size:9pt;font-weight:600;margin-top:.3mm}
.qv .z{color:var(--faint);font-family:var(--ft);font-weight:400;font-size:7.4pt}
.tb2 td.tx{font-family:var(--ft);white-space:normal}
.wf{color:var(--orange)}.won{color:var(--good);font-weight:600;font-family:var(--ft)}.lost{color:var(--bad);font-weight:600;font-family:var(--ft)}
.two2{display:grid;grid-template-columns:1fr 1.45fr;column-gap:8mm}
.pair.p3{grid-template-columns:repeat(3,1fr);column-gap:6mm}
.pair.p3 .panel .pv{flex-direction:column;align-items:flex-start;gap:.8mm}
.pair.p3 .panel .pv b{font-size:18pt}
.pair.p3 .panel .chartcap{margin-top:2.4mm}
.mini.m2{grid-template-columns:1fr 1fr}
.tbl tr.cont td{font-family:var(--ft);color:var(--mute);font-size:6.8pt;text-align:left;border-bottom:0;padding-top:1.6mm}
@media screen{body{padding:6mm 0}.pg{zoom:var(--z,1)}}
/* fitting a page to its paper: tighter rhythm first, then optional parts drop out, never a figure */
.fit1 .h{margin-bottom:1.9mm;padding-bottom:1.2mm}
.fit1 .lede,.fit1 .tlede{font-size:10.2pt;margin-bottom:3.4mm}
.fit1 .two{margin-top:3.6mm}.fit1 .pair{margin-top:5mm}.fit1 .brk{margin-top:4.4mm}.fit1 .also5{margin-top:2.6mm}
.fit2 .band{height:calc(var(--bh) - 4mm)}.fit2 .title{margin-top:6mm}.fit2 .body{top:calc(var(--bt) - 4mm)}
.fit2 .ck{padding:.7mm 0}.fit2 .tbl td{padding:.55mm 0 .55mm 2mm}.fit2 .ledger .k{min-height:0}.fit2 .kp .d{margin-top:.5mm}
.cut{display:none !important}
`;

  /* ══ page parts ══ */
  const meshHTML = H => (H.mesh ? `<div class="mesh" aria-hidden="true">${H.mesh.replace(/class="[^"]*"/, 'class="pb-mesh"')}</div>` : '');
  const band = (H, o) => `<header class="band" style="--t:${o.tint};--bh:${o.bh || 46}mm">${meshHTML(H)}
    <div class="mast"><span class="lock">${H.brand || '<b>Everpure</b>'}</span><span class="kick">${E(o.kick)}</span><span class="asof">${E(o.right || '')}</span></div>
    <div class="title"><h1>${E(o.title)}</h1>${o.desc ? `<p class="desc">${o.desc}</p>` : ''}</div></header>`;
  const foot = (H, o) => `<footer class="ft"><span class="lock">${H.brand || ''}</span><span class="by">Sentinel · Powered by D&amp;A</span><span class="mid">${E(o.mid || 'Internal · Confidential')}</span><span>Data as of ${E(dayLong(H.asof))} · Printed ${E(o.printed || '')}</span><span class="pn">${o.n == null ? '@@PN@@' : o.n} / ${o.N == null ? '@@PT@@' : o.N}</span></footer>`;
  const sl = (H, id) => (H.slides && H.slides[id]) || null;
  const seriesOf = (H, id) => { const s = sl(H, id); return s && s.chart ? s.chart : null; };
  const leadOf = (H, id) => { const s = sl(H, id); return s && s.lead ? s.lead : null; };
  const supOf = (H, id, re) => { const s = sl(H, id); return s ? (s.sups || []).find(x => re.test(x.k)) || null : null; };
  const firstSentence = t => { const m = /^(.+?[.!?])(\s|$)/.exec(String(t || '')); return m ? m[1] : String(t || ''); };
  const DESCRIBES = /(below\.?$|one mark|pointing at|coloured by|colored by|placed by|a ring marks|cut three ways|isolates it|one square|one symbol)/i;
  const insightOf = s => { if (!s || !s.sub || !s.sub.length) return ''; const c = (s.sub.length > 1 ? [s.sub[1], s.sub[0]] : [s.sub[0]]).map(t => String(t || '').split(/(?<=\.)\s+/).filter(x => x && !DESCRIBES.test(x)).join(' ')).filter(Boolean); return c[0] || ''; };

  /* one business figure: its name, value, period, the 8 quarters as a spark, one line of context */
  function kpiCell(H, id, o) {
    const L = leadOf(H, id), S = seriesOf(H, id);
    if (!L) return `<div class="kp"><p class="k">${E(o.k)}</p><p class="v" style="color:var(--faint)">—</p><p class="s">not on record</p></div>`;
    const fwd = S ? /next/i.test(S.label) : false, a = S && S.items[0], z = S && S.items[S.items.length - 1];
    return `<div class="kp"><p class="k">${E(o.k || L.label)}</p><p class="v">${E(L.value)}</p><p class="s">${E(o.s || L.sub || '')}</p>
      ${S ? `<div class="sp">${spark(S, o.w, 7.6, { fwd })}<div class="ax"><span>${E(a.q + ' ' + a.fy)}</span><span>${E(z.q + ' ' + z.fy)}</span></div></div>` : ''}
      <p class="d">${E(o.d == null ? L.foot : o.d)}</p></div>`;
  }
  const bizRow = (H, w) => [
    kpiCell(H, 'bk', { w, k: 'Bookings', d: (leadOf(H, 'bk') || {}).foot ? String(leadOf(H, 'bk').foot).split(' · ')[0] : '' }),
    kpiCell(H, 'pipe', { w, k: 'Open pipeline', s: 'by expected close', d: supOf(H, 'pipe', /open deals/i) ? supOf(H, 'pipe', /open deals/i).v + ' open deals' : '' }),
    kpiCell(H, 'rn', { w, k: 'Renewals due', d: supOf(H, 'rn', /events due/i) ? supOf(H, 'rn', /events due/i).v + ' renewal events · not forecast' : 'event register' }),
    kpiCell(H, 'fleet', { w, k: 'Arrays installed', s: 'installed today', d: supOf(H, 'fleet', /last 8/i) ? supOf(H, 'fleet', /last 8/i).v + ' in the last 8 quarters' : '' }),
    kpiCell(H, 'cp', { w, k: 'Usable capacity', d: supOf(H, 'cp', /in use/i) ? supOf(H, 'cp', /in use/i).v + ' in use' + (supOf(H, 'cp', /85%/) ? ' · ' + supOf(H, 'cp', /85%/).v + ' past 85%' : '') : '' }),
    kpiCell(H, 'svc', { w, k: 'Cases open now', s: 'opened per quarter', d: supOf(H, 'svc', /on record/i) ? supOf(H, 'svc', /on record/i).v + ' on record' : '' })
  ].join('');

  const ORD = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  const longMon = l => String(l || '').replace(/^([A-Z][a-z]{2}) (\d\d)$/, (m, a, b) => a + ' 20' + b);
  function healthSentence(h) {
    if (!h || h.score == null) return '';
    const ref = h.first || h.yr, dir = ref && ref.score != null ? (h.score < ref.score ? `down from ${ref.score} in ${longMon(ref.label)}` : h.score > ref.score ? `up from ${ref.score} in ${longMon(ref.label)}` : `level with ${longMon(ref.label)}`) : '';
    return `Account health is ${h.score}${dir ? ', ' + dir : ''}${h.pct != null && h.of ? `, and sits at the ${ORD(h.pct)} percentile of ${h.of} accounts` : ''}.`;
  }
  /* page 1: the briefing */
  function pageSummary(H, A, ctx) {
    const h = A.health, co = A.co, P = ctx.P, W = P.w - 30;
    const hs = sl(H, 'health');
    const claimH = (hs && hs.sub ? (hs.sub.find(t => /health is/i.test(t)) || '') : '') || healthSentence(h);
    const bkL = leadOf(H, 'bk'), rnL = leadOf(H, 'rn'), pipeL = leadOf(H, 'pipe');
    const lede = [E(firstSentence(claimH)),
      bkL ? `${/^none$/i.test(bkL.value) ? 'It booked nothing with us over the last 8 quarters' : `Over the last 8 quarters it booked <b>${E(bkL.value)}</b> with us`}${rnL ? (/^none$/i.test(rnL.value) ? '; no renewal events fall due in the next 12 months' : `; <b>${E(rnL.value)}</b> of renewal events fall due in the next 12 months`) : ''}${pipeL ? (/^none$/i.test(pipeL.value) ? ' and nothing is open in pipeline' : ` and <b>${E(pipeL.value)}</b> is open in pipeline`) : ''}.` : ''].filter(Boolean).join(' ');
    const fails = [], passes = [];
    h.dims.forEach(d => d.checks.forEach(c => { if (c.st === 'fail') fails.push(Object.assign({ dim: d.l }, c)); else if (c.st === 'pass') passes.push(Object.assign({ dim: d.l }, c)); }));
    const spreadPick = (arr, n) => { const by = new Map(); arr.forEach(c => { if (!by.has(c.dim)) by.set(c.dim, []); by.get(c.dim).push(c); }); const out = []; while (out.length < Math.min(n, arr.length)) for (const l of by.values()) if (l.length && out.length < n) out.push(l.shift()); return out; };
    const NF = P.k === 'letter' ? 4 : 5, NP = P.k === 'letter' ? 3 : 4, fShow = spreadPick(fails, NF), pShow = spreadPick(passes, NP);
    const ckItem = (c, no) => `<div class="ck"><i class="m ${no ? 'no' : 'ok'}" aria-hidden="true"></i><div><p class="o">${E(cap1(c.obs || c.l))}</p><p class="l">${E(c.l)} · ${E(c.dim)}</p></div></div>`;
    const more = (all, shown, word) => { const rest = all.filter(c => !shown.includes(c)); return rest.length ? `<p class="ck-more" data-opt="2"><b>${rest.length} more ${word}:</b> ${E(rest.map(c => c.l.charAt(0).toLowerCase() + c.l.slice(1)).join('; '))}.</p>` : ''; };
    const hsS = seriesOf(H, 'health'), mainW = W - 48 - 8;
    const shareV = co.stor ? co.ours / co.stor : null;
    const alsoIds = [['ltv', 'Lifetime value'], ['wl', 'Win rate'], ['pr', 'Discount off list'], ['rel', 'Kept every promise'], ['lc', 'Arrays ending support']];
    const also = alsoIds.map(([id, k]) => { const L = leadOf(H, id); if (!L) return ''; return `<div><p class="k">${E(k)}${L.sub ? ` <i>· ${E(L.sub)}</i>` : ''}</p><p class="v">${E(L.value)}</p><p class="d">${E(L.foot || '')}</p></div>`; }).join('');
    const yr = h.yr ? ` · <b>${E(h.yr.score)}</b> a year ago` : '';
    return `<section class="pg sum" data-page="summary">
      ${band(H, { tint: TINT.ov, kick: 'Sentinel · ' + (ctx.kicker || 'Account briefing'), right: 'Data as of ' + dayLong(H.asof), title: A.name,
        desc: [co.vertical && co.industry ? `${E(co.vertical)} · ${E(co.industry)}` : '', co.seg ? `<b>${E(co.seg)}</b> · ${E(co.tier || '')}${co.g2000 ? ' · G2000' : ''}` : '', co.hq ? `${E(co.hq)} · ${int(co.countries)} countries · ${int(co.emp)} people` : '', E(A.A)].filter(Boolean).join('<i>/</i>') })}
      <div class="body" style="--bt:${ctx.bt || 50}mm">
        <div class="top">
          <main>
            <p class="lede">${lede}</p>
            <div class="h"><h2>Account health</h2><span class="hs">${E(h.evaluable)} checks across six dimensions; the score is their composite</span></div>
            <div class="hl">
              <div>
                <div class="score"><span class="big">${E(h.score)}</span><span class="of">/ 100</span></div>
                <p class="score-k"><b>${E(h.fails)} of ${E(h.evaluable)}</b> checks not passing${yr}${h.first ? ` · <b>${E(h.first.score)}</b> in ${E(h.first.label.replace(/ (\d\d)$/, ' 20$1'))}` : ''}</p>
                <div style="margin-top:2.2mm">${hsS ? healthLine(hsS, 45, 22) : trend3(h, 45, 22)}</div>
              </div>
              <div>
                <div class="dims">${h.dims.map(d => `<span class="dl">${E(d.l)}</span><span class="pills">${d.checks.map(c => `<i class="pill${c.st === 'pass' ? '' : ' no'}"></i>`).join('')}</span><span class="dc"><b>${E(d.passed)}</b> of ${E(d.of)}</span>`).join('')}</div>
                <p class="keyline"><span><i class="pill"></i>passing</span><span><i class="pill no"></i>not passing</span></p>
                <div class="bookrow">${bookStrip(h.book, h.score, mainW - 45 - 6 - 23, 17, A.name.split(' ')[0] + ' · ' + h.score)}<p class="bk-k">Ahead of<b>${E(h.pct)}%</b>of ${E(h.of)} accounts</p></div>
              </div>
            </div>
            <div class="h" style="margin-top:4.6mm"><h2>What the checks found</h2><span class="hs">each line is a check's own reading of the registers</span></div>
            <div class="checks">
              <div><p class="ck-h">Not passing <small>${fails.length} of ${h.evaluable}</small></p>${fShow.map(c => ckItem(c, true)).join('')}${more(fails, fShow, 'not passing')}</div>
              <div><p class="ck-h">Passing <small>${passes.length} of ${h.evaluable}</small></p>${pShow.map(c => ckItem(c, false)).join('')}${more(passes, pShow, 'passing')}</div>
            </div>
          </main>
          <aside class="rail">
            <div><h3>The company</h3><dl class="rl">
              <dt>Revenue</dt><dd><span class="n">${money(co.rev)}</span><small>growing ${E(co.growth)}% a year</small></dd>
              <dt>IT spend</dt><dd><span class="n">${money(co.it)}</span><small>${co.itPct ? co.itPct.toFixed(1) + '% of revenue · sector ' + co.sectorIt + '%' : ''}</small></dd>
              <dt>Estate</dt><dd>${E(co.posture || '')}<small>${E(co.cloud || '')}${co.cloudPct ? ' · ' + co.cloudPct + '% in cloud' : ''}</small></dd>
            </dl>
            ${shareV != null ? `<div class="share"><p class="sv"><span>Storage spend with us</span><b>${Math.round(shareV * 100)}%</b></p><div class="bar"><i style="width:${(shareV * 100).toFixed(1)}%"></i></div><p class="sl"><span>${money(co.ours)} a year with us</span><span>${money(co.stor)} in all</span></p></div>` : ''}
            </div>
            <div><h3>The relationship</h3><dl class="rl">
              <dt>Customer since</dt><dd>${E(monYear(co.since))}<small>${E(co.yrs)} year${co.yrs === 1 ? '' : 's'}</small></dd>
              <dt>Sub-accounts</dt><dd><span class="n">${E(co.subs)}</span><small>${E((co.theatres || []).join(', '))}</small></dd>
            </dl>
            <div class="team" style="margin-top:1.8mm">${co.ae ? `<p><span>AE</span>${E(co.ae)}</p>` : ''}${co.se ? `<p><span>SE</span>${E(co.se)}</p>` : ''}${co.csm ? `<p><span>CSM</span>${E(co.csm)}</p>` : ''}</div></div>
            ${(co.pri || []).length ? `<div class="pri" data-opt="4"><h3>Their stated priorities</h3><ol>${co.pri.slice(0, 3).map(t => `<li>${E(t)}</li>`).join('')}</ol><small>${E(co.src || '')}${co.conf ? ' · ' + E(co.conf) + ' confidence' : ''}</small></div>` : ''}
            <p class="drill"><b>Go deeper in Sentinel</b>Each figure here is on its own tab, under Financials, Deals, Install base and Service.</p>
          </aside>
        </div>
        <section class="biz">
          <div class="h"><h2>The business</h2><span class="hs">each read from its own tab; none of it is part of the health score</span><span class="hr">the orange column is the last full quarter, or the next one ahead</span></div>
          <div class="kpis6">${bizRow(H, (W - 22) / 6)}</div>
          <div class="also5">${also}</div>
        </section>
      </div>
      ${foot(H, { n: ctx.n, N: ctx.N, printed: ctx.printed })}
    </section>`;
  }

  /* an area page at brief depth: the lead metric in full with its breakdown, the others as panels */
  const AREAS = { fin: { n: 'Finance', ids: ['bk', 'ltv', 'rn'], tint: TINT.fin, d: 'Lifetime value · Bookings · Renewals' }, deals: { n: 'Deals', ids: ['pipe', 'pr', 'wl'], tint: TINT.deals, d: 'Pipeline · Pricing · Win/loss' }, ib: { n: 'Install base', ids: ['fleet', 'lc', 'cp', 'rel'], tint: TINT.ib, d: 'Fleet · Lifecycle · Capacity · Reliability' }, svc: { n: 'Service', ids: ['svc'], tint: TINT.svc, d: 'Escalations · Cases · Experience' } };
  function panel(H, id, w, compact, ch) {
    const s = sl(H, id); if (!s || !s.lead) return '';
    const S = s.chart, fwd = S && /next/i.test(S.label);
    const tl = (s.sups || []).slice(0, 2).concat(compact ? [] : (s.tiles || []).slice(0, 1));
    return `<section class="panel"><div class="ph"><h2>${E(s.title)}</h2>${compact ? '' : `<span class="hs">${E(s.lead.label)}${s.lead.sub ? ' · ' + E(s.lead.sub) : ''}</span>`}</div>
      <div class="pv"><b>${E(s.lead.value)}</b><span>${E(compact ? s.lead.label + (s.lead.sub ? ' · ' + s.lead.sub : '') : s.lead.foot)}</span></div>
      ${compact ? '' : `<p class="claim">${E(insightOf(s) || (s.sub || [])[0] || '')}</p>`}
      ${S ? `<p class="chartcap"><b>${E(S.cap || S.label)}</b></p>${cols(S, { w, h: ch || 28, fwd, vpt: compact ? 6.2 : 6.8 })}` : ''}
      <div class="mini${compact ? ' m2' : ''}" data-opt="3">${tl.map(x => `<div><p class="k">${E(x.k)}</p><p class="v">${E(x.v)}</p><p class="d">${E(x.d)}</p></div>`).join('')}</div></section>`;
  }
  /* "What do they buy?": read from the Bookings slide's own chart (family, last 12 months, the 12 before, change) */
  function famRows(s) {
    const p = s && (s.panels || []).find(x => /what do they buy/i.test(x.q));
    if (!p || !p.texts) return null;
    const t = p.texts.slice(p.texts[0] === 'Change' ? 1 : 0), rows = [];
    for (let i = 0; i + 3 < t.length + 1; i += 4) { if (!t[i]) break; rows.push({ n: t[i], v: numOf(t[i + 1]) || 0, t: t[i + 1], pv: /none/i.test(t[i + 2]) ? 0 : numOf(t[i + 2]) || 0, pt: t[i + 2], ch: t[i + 3] }); }
    return rows.length ? { q: p.q, qs: p.qs, rows } : null;
  }
  function famBlock(F) {
    const mx = Math.max(1, ...F.rows.map(r => Math.max(r.v, r.pv)));
    return `<section class="brk"><div class="h"><h2>${E(F.q)}</h2><span class="hs">${E(F.qs)}</span></div>
      <div class="fam"><span class="fh">Product family</span><span class="fh"></span><span class="fh">Last 12 months</span><span class="fh">12 before</span><span class="fh">Change</span>
      ${F.rows.map(r => `<span class="fn">${E(r.n)}</span><span class="fb"><i style="width:${(r.v / mx * 100).toFixed(1)}%"></i><i class="pr" style="width:${(r.pv / mx * 100).toFixed(1)}%"></i></span><span class="fv">${E(r.t)}</span><span class="fv mu">${E(/none/i.test(r.pt) ? 'none' : r.pt)}</span><span class="fv ${/^\+/.test(r.ch) ? 'up' : /^[−-]/.test(r.ch) ? 'dn' : ''}">${E(r.ch)}</span>`).join('')}</div>
      <p class="legend" data-opt="1"><span><i></i>Last 12 months</span><span><i class="pr"></i>The 12 months before</span></p></section>`;
  }
  const AREA_BRK = { fin: 'bk', deals: 'pipe', ib: 'cp', svc: 'svc' };
  function pageArea(H, A, key, ctx) {
    const ar = AREAS[key], P = ctx.P, W = P.w - 30, s = sl(H, ar.ids[0]);
    if (!s || !s.lead) return '';
    const S = s.chart, fwd = S && /next/i.test(S.label);
    const led = (s.sups || []).map(x => Object.assign({ sup: true }, x)).concat(s.tiles || []).slice(0, 6);
    const others = ar.ids.slice(1).filter(id => sl(H, id) && sl(H, id).lead), n = others.length;
    const brk = breakdowns(H, AREA_BRK[key], ctx.M, W);
    return `<section class="pg area" data-page="${key}">
      ${band(H, { tint: ar.tint, bh: 40, kick: 'Sentinel · ' + (ctx.kicker || 'Account briefing') + ' · ' + A.name, right: 'Data as of ' + dayLong(H.asof), title: ar.n, desc: E(ar.d) })}
      <div class="body" style="--bt:42mm">
        <div class="h"><h2>${E(s.title)}</h2><span class="hs">the lead figure for ${E(ar.n.toLowerCase())}</span></div>
        <div class="lead">
          <div class="fig"><p class="k">${E(s.lead.label)}${s.lead.sub ? ` <i>· ${E(s.lead.sub)}</i>` : ''}</p><p class="v">${E(s.lead.value)}</p><p class="d">${E(s.lead.foot)}</p>${insightOf(s) && key !== 'fin' ? `<p class="claim">${E(insightOf(s))}</p>` : ''}</div>
          <div>${S ? `<p class="chartcap"><b>${E(S.cap || S.label)}</b></p>${cols(S, { w: W - 57, h: brk ? (key === 'svc' ? 50 : 44) : 58, fwd, maxCol: 11 })}` : ''}</div>
        </div>
        ${led.length ? `<div class="ledger">${led.map(x => `<div class="${x.sup ? 'sup' : ''}"><p class="k">${E(x.k)}</p><p class="v">${E(x.v)}</p><p class="d">${E(x.d)}</p></div>`).join('')}</div>` : ''}
        ${brk}
        ${key === 'svc' ? qTable(S) : ''}
        ${n ? `<div class="pair${n > 2 ? ' p3' : ''}">${others.slice(0, 3).map(id => panel(H, id, (W - (n > 2 ? 6 : 8) * (n - 1)) / n, n > 2, brk ? 28 : 40)).join('')}</div>` : ''}
      </div>
      ${foot(H, { n: ctx.n, N: ctx.N, printed: ctx.printed })}
    </section>`;
  }

  /* a territory or a set of accounts: the review's own totals, then one row an account */
  const GROUP = ['#2B7FD9', '#0FB5A0', '#F0A31C', '#E0607E', '#7A6CE0', '#A7B4BF'];
  function healthHist(rows, w, h) {
    const W = w * U, Hh = h * U, bins = [], base = Hh - 4.6 * U;
    for (let b = 0; b < 10; b++) bins.push(rows.filter(r => r.health != null && Math.min(9, Math.floor(r.health / 10)) === b).length);
    const mx = Math.max(1, ...bins), step = W / 10, bw = step * 0.7;
    let g = svgOpen(w, h, 'Accounts by health score, in steps of ten', 'pb-hist');
    g += `<line x1="0" y1="${f1(base)}" x2="${f1(W)}" y2="${f1(base)}" class="pb-base"/>`;
    bins.forEach((n, b) => { const x = b * step + (step - bw) / 2, hh = n ? n / mx * (base - 3.6 * U) : 0;
      if (n) { g += `<path d="${topRounded(x, base - hh, bw, hh, 0.5 * U)}" class="${b < 5 ? 'pb-hbl' : 'pb-hb'}"/>` + tx(x + bw / 2, base - hh - 1 * U, String(n), { pt: 6.8, a: 'middle', c: 'pb-v' }); }
      if (b % 2 === 0) g += tx(b * step + (b ? 0 : 1.2 * U), Hh - 0.8 * U, String(b * 10), { pt: 6.2, a: 'middle', c: 'pb-tk2' }); });
    g += tx(W, Hh - 0.8 * U, '100', { pt: 6.2, a: 'end', c: 'pb-tk2' });
    return g + '</svg>';
  }
  const terrSorted = rows => rows.slice().sort((a, b) => (b.bk || 0) - (a.bk || 0) || (b.pipe || 0) - (a.pipe || 0) || String(a.name).localeCompare(b.name));
  const TCOLS = `<colgroup><col style="width:42mm"><col style="width:15mm"><col style="width:15mm"><col style="width:12mm"><col style="width:15mm"><col style="width:14mm"><col style="width:19mm"><col style="width:14mm"><col style="width:13mm"><col style="width:9mm"><col style="width:12mm"></colgroup>`;
  const THEAD = `<thead><tr><th>Account</th><th style="text-align:left">Region</th><th>Health</th><th>vs a<br>year ago</th><th>Checks<br>failing</th><th>Bookings<br>8 quarters</th><th></th><th>Open<br>pipeline</th><th>Renewals<br>due</th><th>Arrays</th><th>Cases<br>open</th></tr></thead>`;
  function terrRow(r) {
    const d = r.yr != null && r.health != null ? r.health - r.yr : null;
    return `<tr><td class="nm"><b>${E(r.name)}</b></td><td class="rg">${E([r.region, (r.tier || '').replace('Tier ', 'T')].filter(x => x && x !== '—').join(' · '))}</td>
      <td><span class="hs"><i class="${r.health < 50 ? 'lo' : ''}" style="width:${(Math.max(0, r.health || 0) / 100 * 12).toFixed(2)}mm"></i>${r.health == null ? '<span class="z">no score</span>' : E(r.health)}</span></td>
      <td class="dl ${d > 0 ? 'up' : d < 0 ? 'dn' : ''}">${d == null ? '<span class="z">—</span>' : d === 0 ? '0' : (d > 0 ? '▲ ' : '▼ ') + Math.abs(d)}</td>
      <td>${r.fails == null ? '' : E(r.fails) + '<span class="z"> of ' + E(r.evaluable) + '</span>'}</td>
      <td>${r.bk ? money(r.bk) : '<span class="z">none</span>'}</td>
      <td>${r.bk ? spark({ items: r.bk8, label: 'Bookings by quarter' }, 17, 4.4) : ''}</td>
      <td>${r.pipe ? money(r.pipe) : '<span class="z">none</span>'}</td>
      <td>${r.rn ? money(r.rn) : '<span class="z">none</span>'}</td>
      <td>${r.arrays ? int(r.arrays) : '<span class="z">none</span>'}</td>
      <td>${r.open ? int(r.open) : '<span class="z">none</span>'}</td></tr>`;
  }
  function pageTerrMore(H, rows, ctx) {
    const sorted = terrSorted(rows), part = sorted.slice(ctx.from, ctx.to);
    return `<section class="pg terr" data-page="territory-more">
      ${band(H, { tint: TINT.ov, bh: 34, kick: 'Sentinel · ' + (ctx.kind === 'terr' ? 'Territory briefing' : 'Accounts briefing') + ' · ' + ctx.title, right: 'Data as of ' + dayLong(H.asof), title: 'The accounts, continued', desc: E((ctx.from + 1) + ' to ' + Math.min(ctx.to, sorted.length) + ' of ' + sorted.length + ', in the same order') })}
      <div class="body" style="--bt:37mm"><table class="tbl">${TCOLS}${THEAD}<tbody>${part.map(terrRow).join('')}</tbody></table></div>
      ${foot(H, { n: ctx.n, N: ctx.N, printed: ctx.printed })}
    </section>`;
  }
  function pageTerritory(H, rows, ctx) {
    const P = ctx.P, W = P.w - 30, kw = (W - 22) / 6;
    const hs = sl(H, 'health'), scored = rows.filter(r => r.health != null);
    const avg = scored.reduce((s, r) => s + r.health, 0) / Math.max(1, scored.length);
    const sorted = terrSorted(rows), cap = ctx.cap || sorted.length, more = sorted.length - cap;
    const tot = k => rows.reduce((s, r) => s + (r[k] || 0), 0), bkT = tot('bk');
    const bkL = leadOf(H, 'bk'), pipeL = leadOf(H, 'pipe'), rnL = leadOf(H, 'rn');
    const withBk = rows.filter(r => r.bk > 0).length, under50 = scored.filter(r => r.health < 50).length;
    const lede = `${rows.length} accounts${ctx.where ? ' in ' + E(ctx.where) : ''} booked <b>${E(bkL ? bkL.value : money(bkT))}</b> over the last 8 quarters; ${withBk} of them booked at all. Average account health is <b>${avg.toFixed(0)}</b>${under50 ? `, with ${under50} account${under50 > 1 ? 's' : ''} under 50` : ''}. ${pipeL ? `<b>${E(pipeL.value)}</b> is open in pipeline` : ''}${rnL ? ` and <b>${E(rnL.value)}</b> of renewal events fall due in the next 12 months` : ''}.`;
    const top = sorted.filter(r => r.bk > 0).slice(0, 4), rest = bkT - top.reduce((s, r) => s + r.bk, 0);
    const segs = top.map((r, i) => ({ n: r.name, v: r.bk, c: GROUP[i] })).concat(rest > 0 ? [{ n: (withBk - top.length) + ' others', v: rest, c: GROUP[5] }] : []);
    const top3 = top.slice(0, 3).reduce((s, r) => s + r.bk, 0) / Math.max(1, bkT);
    const low = scored.slice().sort((a, b) => a.health - b.health).slice(0, 3);
    const falls = rows.filter(r => r.yr != null && r.health != null && r.health < r.yr).sort((a, b) => (a.health - a.yr) - (b.health - b.yr)).slice(0, 3);
    const row = terrRow;
    return `<section class="pg terr" data-page="territory">
      ${band(H, { tint: TINT.ov, kick: 'Sentinel · ' + (ctx.kind === 'terr' ? 'Territory briefing' : 'Accounts briefing'), right: 'Data as of ' + dayLong(H.asof), title: ctx.title, desc: ctx.desc })}
      <div class="body" style="--bt:50mm">
        <p class="tlede">${lede}</p>
        <div class="h"><h2>The business</h2><span class="hs">the review's own figures for the whole ${ctx.kind === 'terr' ? 'territory' : 'set'}</span><span class="hr">the orange column is the last full quarter, or the next one ahead</span></div>
        <div class="kpis6">${bizRow(H, kw)}</div>
        <div class="two">
          <div class="conc"><div class="h"><h2>Where the bookings sit</h2><span class="hs">8 quarters</span><span class="hr"><b>${Math.round(top3 * 100)}%</b> in the largest 3</span></div>
            <div class="bar">${segs.map(sg => `<i style="flex:${sg.v.toFixed(0)};background:${sg.c}"></i>`).join('')}</div>
            <ol>${segs.map(sg => `<li><i style="background:${sg.c}"></i><span>${E(sg.n)}</span><b>${money(sg.v)}</b><span class="p">${Math.round(sg.v / bkT * 100)}%</span></li>`).join('')}</ol></div>
          <div><div class="h"><h2>Account health</h2><span class="hs">accounts by score</span><span class="hr">average <b>${avg.toFixed(0)}</b>${hs && hs.lead ? ` · the review's ${E(hs.lead.value)}` : ''}</span></div>
            <div class="hist">${healthHist(rows, (W - 8) / 2 - 47, 21)}<div class="hx">
              <p class="hh"><span>Lowest scores</span><span></span></p>${low.map(r => `<p><span>${E(r.name)}</span><b>${E(r.health)}</b></p>`).join('')}
              ${falls.length ? `<p class="hh" style="padding-top:1.4mm"><span>Largest falls, 12 months</span><span></span></p>${falls.map(r => `<p><span>${E(r.name)}</span><b style="color:var(--bad)">▼ ${E(r.yr - r.health)}</b></p>`).join('')}` : ''}</div></div></div>
        </div>
        <div class="h" style="margin-top:5.4mm"><h2>The accounts</h2><span class="hs">ordered by bookings over the last 8 quarters; each read from its own review</span></div>
        <table class="tbl">${TCOLS}${THEAD}
          <tbody>${sorted.slice(0, cap).map(row).join('')}${more > 0 ? `<tr class="cont"><td colspan="11">${more} more account${more > 1 ? 's' : ''} on the next page; the total row counts every account</td></tr>` : ''}</tbody>
          <tfoot><tr><td class="nm">${rows.length} accounts</td><td></td><td>${avg.toFixed(0)}<span class="z"> average</span></td><td></td><td></td><td>${money(bkT)}</td><td></td><td>${money(tot('pipe'))}</td><td>${money(tot('rn'))}</td><td>${int(tot('arrays'))}</td><td>${int(tot('open'))}</td></tr></tfoot></table>
        <p class="note" data-opt="1">Health: each account's own score of 100, against a year before. Bookings: the last 8 fiscal quarters, ${E(ctx.span || '')}. Renewals due: events in the next 12 months from the event register, not forecast revenue. The total row adds the rows; the figures at the top are the review's own.</p>
      </div>
      ${foot(H, { n: ctx.n, N: ctx.N, printed: ctx.printed })}
    </section>`;
  }

  /* ══ account pages built from the review model alone (the one-pagers inside a set or a territory) ══
     The same sources the slides use: bookings x3Bk, pipeline M.pipe + x3Pipe, renewals M.rn + x3Rn, arrays the systems
     register (a sub-account's model repeats its parent's install base), capacity x3Cp, cases sv3Model, health M.health. */
  const qKeyItem = (k, asofQ) => { const fy = Math.floor(k / 4), qn = (k % 4) + 1; return { fy: 'FY' + String(fy).slice(-2), q: 'Q' + qn, flag: k === asofQ ? 'to date' : '' }; };
  const qEnd = (fy, qn) => new Date(Date.UTC(fy - 1, 1 + (qn - 1) * 3 + 3, 0));
  PB.fromModel = function (M, asof, look) {
    const X = X3(), T0 = Date.parse(asof), slides = {}, sp = X ? X.x3Spine(T0) : [];
    const fmtPB = v => int(v / 1000) + ' PB';
    const b8 = bk8(M) || [];
    if (b8.length) {
      let n = 0; try { const B = X.x3Bk(M), qs = new Set(sp.map(q => q.q)); n = B && B.recs ? B.recs.filter(r => qs.has(r.q)).length : 0; } catch (e) { n = 0; }
      const sum = b8.reduce((s, q) => s + (q.v || 0), 0);
      slides.bk = { id: 'bk', title: 'Bookings', lead: { label: 'Bookings', sub: 'last 8 quarters', value: sum ? money(sum) : 'None', foot: n + ' bookings' }, chart: { label: 'Net bookings by fiscal quarter, the last 8', items: b8.map(q => Object.assign({}, q, { t: q.v ? money(q.v) : '' })) }, sups: [], tiles: [] };
    }
    const fwd = (Q, val, fmt) => (Q || []).map((q, i) => { const v = val(q); return { fy: q.fyl, q: 'Q' + q.qn, flag: i === 0 ? 'from today' : '', v: v || null, t: v ? fmt(v) : '' }; });
    try { const P = X.x3Pipe(M); if (M.pipe) slides.pipe = { id: 'pipe', title: 'Open pipeline', lead: { label: 'Open pipeline', sub: '', value: M.pipe.v ? money(M.pipe.v) : 'None', foot: '' }, chart: P ? { label: 'Open pipeline by expected close quarter, the next 8', items: fwd(P.Q, q => q.v, money) } : null, sups: [{ k: 'Open deals', v: int(M.pipe.n) }], tiles: [] }; } catch (e) { /* none */ }
    try { const R = X.x3Rn(M); if (M.rn) slides.rn = { id: 'rn', title: 'Renewals', lead: { label: 'Renewal events due', sub: 'next 12 months', value: M.rn.vNext ? money(M.rn.vNext) : 'None', foot: '' }, chart: R ? { label: 'Renewal value due by fiscal quarter, the next 8', items: fwd(R.Q, q => q.v, money) } : null, sups: [{ k: 'Renewal events due', v: int(M.rn.nNext) }], tiles: [] }; } catch (e) { /* none */ }
    try {
      const S = forAccount('systems', M.A) || [], at = d => S.filter(s => s.installed && Date.parse(s.installed) <= d).length;
      const items = sp.map(q => { const v = at(q.cur ? T0 : qEnd(q.fy, q.qn).getTime()); return { fy: q.fyl, q: 'Q' + q.qn, flag: q.cur ? 'to date' : '', v: v || null, t: v ? int(v) : '' }; });
      const now = at(T0), was = items[0] && items[0].v || 0;
      slides.fleet = { id: 'fleet', title: 'Installed base', lead: { label: 'Arrays installed', sub: '', value: int(now), foot: 'Systems register' }, chart: { label: 'Installed arrays at the end of each fiscal quarter, the last 8', items }, sups: [{ k: 'Added · last 8 quarters', v: (now - was >= 0 ? '+' : '') + int(now - was) }], tiles: [] };
    } catch (e) { /* none */ }
    try { const C = X.x3Cp(M); if (C && C.last) { const pct = C.last.u ? Math.round(C.last.d / C.last.u * 100) : null; slides.cp = { id: 'cp', title: 'Capacity', lead: { label: 'Usable capacity', sub: C.mon || '', value: fmtPB(C.last.u), foot: '' }, chart: { label: 'Usable capacity at the end of each fiscal quarter, the last 8', items: C.Q.map(q => ({ fy: q.fyl, q: 'Q' + q.qn, flag: q.cur ? 'to date' : '', v: q.u || null, t: q.u ? fmtPB(q.u) : '' })) }, sups: pct == null ? [] : [{ k: 'In use', v: pct + '%' }], tiles: [] }; } } catch (e) { /* none */ }
    try { const V = X.sv3Model(M); if (V) { const now = V.quarters.find(q => q.now); slides.svc = { id: 'svc', title: 'Service', lead: { label: 'Cases open now', sub: '', value: int(V.open.length), foot: '' }, chart: { label: 'Cases opened by fiscal quarter, the last 8', items: V.quarters.map(q => Object.assign(qKeyItem(q.k, now && now.k), { v: q.n || null, t: q.n ? int(q.n) : '' })) }, sups: [{ k: 'Cases on record', v: int(V.C.length) }], tiles: [] }; } } catch (e) { /* none */ }
    if (M.ltv && M.ltv.total) slides.ltv = { id: 'ltv', title: 'Lifetime value', lead: { label: 'Lifetime value', sub: 'net of cost', value: money(M.ltv.total), foot: 'Costs are modelled, not booked' }, sups: [], tiles: [] };
    if (M.wl && M.wl.n) slides.wl = { id: 'wl', title: 'Win/loss', lead: { label: 'Win rate', sub: 'all history', value: Math.round(M.wl.w / M.wl.n * 100) + '%', foot: M.wl.w + ' of ' + M.wl.n + ' decided bids won' }, sups: [], tiles: [] };
    return { slides, order: Object.keys(slides), asof, brand: look && look.brand, mesh: look && look.mesh, model: true };
  };
  /* health over three readings (start of the history, a year ago, now) when the quarterly line is not at hand */
  function trend3(h, w, hh) {
    const pts = [h.first, h.yr, { label: 'Now', score: h.score }].filter(p => p && p.score != null);
    if (pts.length < 2) return '';
    const W = w * U, Hh = hh * U, padT = 3.4 * U, padB = 5 * U, plotH = Hh - padT - padB, x = i => 4 * U + (W - 8 * U) * i / (pts.length - 1), y = v => padT + plotH * (1 - v / 100);
    let g = svgOpen(w, hh, 'Account health over time', 'pb-hline');
    g += `<line x1="0" y1="${f1(y(0))}" x2="${f1(W)}" y2="${f1(y(0))}" class="pb-base"/><line x1="0" y1="${f1(y(50))}" x2="${f1(W)}" y2="${f1(y(50))}" class="pb-grid"/>`;
    g += `<polyline points="${pts.map((p, i) => f1(x(i)) + ',' + f1(y(p.score))).join(' ')}" class="pb-hl"/>`;
    pts.forEach((p, i) => { const last = i === pts.length - 1; g += `<circle cx="${f1(x(i))}" cy="${f1(y(p.score))}" r="${last ? 9 : 6}" class="${last ? 'pb-hd pb-hdl' : 'pb-hd'}"/>` + tx(x(i), y(p.score) - 2.2 * U, String(p.score), { pt: last ? 8 : 7.2, a: 'middle', c: last ? 'pb-v pb-vm2' : 'pb-v', w: last ? 600 : null }) + tx(x(i), Hh - 1.2 * U, String(p.label || ''), { pt: 6.4, a: 'middle', c: 'pb-tk' }); });
    return g + '</svg>';
  }

  /* ══ the full depth: account health on its own page, then a page for every metric ══ */
  function pageHealth(H, A, ctx) {
    const h = A.health, P = ctx.P, W = P.w - 30, hsS = seriesOf(H, 'health');
    const dim = d => `<section class="hd"><div class="hd-h"><h3>${E(d.l)}</h3><span class="pills">${d.checks.map(c => `<i class="pill${c.st === 'pass' ? '' : ' no'}"></i>`).join('')}</span><span class="dc"><b>${E(d.passed)}</b> of ${E(d.of)}</span></div>
      ${d.checks.map(c => `<div class="ck"><i class="m ${c.st === 'pass' ? 'ok' : 'no'}" aria-hidden="true"></i><div><p class="o">${E(c.l)}</p><p class="ob">${E(cap1(c.obs || ''))}</p>${c.m ? `<p class="l">${E(c.m)}</p>` : ''}</div></div>`).join('')}</section>`;
    return `<section class="pg hpg" data-page="health">
      ${band(H, { tint: TINT.ov, bh: 40, kick: 'Sentinel · Account briefing · ' + A.name, right: 'Data as of ' + dayLong(H.asof), title: 'Account health', desc: `${E(h.score)} of 100<i>/</i>${E(h.fails)} of ${E(h.evaluable)} checks not passing<i>/</i>ahead of ${E(h.pct)}% of ${E(h.of)} accounts` })}
      <div class="body" style="--bt:42mm">
        <div class="htop"><div><div class="score"><span class="big">${E(h.score)}</span><span class="of">/ 100</span></div><p class="score-k">${h.yr ? `<b>${E(h.yr.score)}</b> a year ago · ` : ''}${h.first ? `<b>${E(h.first.score)}</b> in ${E(h.first.label.replace(/ (\d\d)$/, ' 20$1'))}, the start of the history` : ''}</p></div>
          <div>${hsS ? `<p class="chartcap"><b>${E(hsS.cap || 'Account health at each quarter end')}</b></p>${healthLine(hsS, (W - 50) * 0.55, 30)}` : trend3(h, (W - 50) * 0.55, 30)}</div>
          <div><p class="chartcap"><b>Where it sits in the book</b></p>${bookStrip(h.book, h.score, (W - 50) * 0.45 - 6, 26, A.name.split(' ')[0] + ' · ' + h.score)}</div></div>
        <div class="hgrid">${h.dims.map(dim).join('')}</div>
        <p class="note">Each check reads the registers on its own; a check passes or it does not. A dimension's share of passing checks is its score; the account's score is their composite. The checks are the health model's own words; none of them is a recommendation.</p>
      </div>
      ${foot(H, { n: ctx.n, N: ctx.N, printed: ctx.printed })}
    </section>`;
  }
  const AREA_OF = { ltv: 'fin', bk: 'fin', rn: 'fin', pipe: 'deals', pr: 'deals', wl: 'deals', fleet: 'ib', lc: 'ib', cp: 'ib', rel: 'ib', svc: 'svc' };
  const tableBlock = (title, sub, head, rows, al) => rows.length ? `<section class="brk"><div class="h"><h2>${E(title)}</h2><span class="hs">${E(sub || '')}</span></div><table class="tbl tb2"><thead><tr>${head.map((x, i) => `<th style="text-align:${al[i] || 'right'}">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td style="text-align:${al[i] || 'right'}"${al[i] === 'left' ? ' class="tx"' : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></section>` : '';
  function capRows(s) {
    const p = s && (s.panels || []).find(x => /capacity sit/i.test(x.q)); if (!p) return null;
    const t = p.texts.filter(x => !/^(Usable capacity|Data reduction)$/.test(x)), rows = [];
    for (let i = 0; i + 4 < t.length + 1; i += 5) if (t[i] && /arrays/.test(t[i + 1] || '')) rows.push([E(t[i]), E(t[i + 1].replace(' arrays', '')), E(t[i + 2]), E(t[i + 3].replace(' used', '')), E(t[i + 4])]);
    return rows.length ? { q: p.q, qs: p.qs, rows } : null;
  }
  function ageBars(s, w) {
    const p = s && (s.panels || []).find(x => /how old is the estate/i.test(x.q)); if (!p) return '';
    const items = []; for (let i = 0; i + 1 < p.texts.length; i += 2) if (/^\d{4}$/.test(p.texts[i + 1])) items.push({ fy: '', q: p.texts[i + 1], flag: '', v: numOf(p.texts[i]), t: p.texts[i] });
    return items.length ? `<section class="brk"><div class="h"><h2>${E(p.q)}</h2><span class="hs">${E(p.qs)}</span></div>${cols({ items, label: p.qs }, { w, h: 34, mark: -1, vpt: 6.8 })}</section>` : '';
  }
  function breakdowns(H, id, M, W) {
    const s = sl(H, id); let out = '';
    if (id === 'bk') { const F = famRows(s); if (F) out += famBlock(F); }
    if (id === 'cp') { const C = capRows(s); if (C) out += tableBlock(C.q, C.qs, ['Product line', 'Arrays', 'Usable', 'In use', 'Data reduction'], C.rows, ['left']); }
    if (id === 'lc') out += ageBars(s, W);
    if (id === 'pipe' && M && M.pipe && M.pipe.deals && !M.port) out += tableBlock('The largest open deals', 'from the opportunity register', ['Deal', 'Kind', 'Stage', 'Expected close', 'Value'], M.pipe.deals.map(d => [`${d.warn ? '<span class="wf">▲</span> ' : ''}${E(d.n)}`, E(d.kind || d.k || ''), E(d.st || ''), E(d.cl ? dayLong(d.cl) : ''), money(d.v)]), ['left', 'left', 'left']);
    if (id === 'wl' && M && M.wl && M.wl.bids && !M.port) out += tableBlock('Decided bids', 'every decided bid on record, newest first', ['Bid', 'Product', 'Outcome', 'Rival', 'Reason recorded', 'Value'], M.wl.bids.slice().sort((a, b) => (b.t || 0) - (a.t || 0)).slice(0, 10).map(b => [E(b.n || ''), E(b.prod || ''), /won/i.test(b.st) ? '<span class="won">Won</span>' : '<span class="lost">Lost</span>', E(b.rv || '—'), E(b.why || '—'), money(b.v)]), ['left', 'left', 'left', 'left', 'left']);
    if (id === 'rn' && M && M.rn && M.rn.ren && !M.port) { const r = M.rn, st = [r.ren, r.over, r.lost, r.eol].filter(Boolean); out += tableBlock('The last 12 months, by outcome', r.big ? `largest coming up: ${r.big.sys} · ${money(r.big.v)} · ${dayLong(new Date(r.big.t).toISOString())} · ${r.big.st}` : '', ['Outcome', 'Events', 'Value'], st.map(x => [E(x.k), int(x.n), money(x.v)]), ['left']); }
    if (id === 'svc' && M && !M.port) { let V = null; try { V = X3().sv3Model(M); } catch (e) { V = null; } if (V) { out += `<div class="two2">` + tableBlock('Open cases by severity', 'as of ' + dayLong(V.asof), ['Severity', 'Open', 'Raised by customer'], V.severities.map(x => [E(x.l), int(x.nOpen), int(x.customer)]), ['left']) + tableBlock('Cases by category', V.recentLabel || '', ['Category', 'Open', 'Opened', 'Priority 1', 'Escalated'], V.cats.map(x => [E(x.k), int(x.open), int(x.n), int(x.p1), int(x.esc)]), ['left']) + `</div>`; } }
    return out;
  }
  function qTable(S) {
    if (!S) return '';
    return `<div class="qt"><p class="chartcap"><b>Quarter by quarter</b></p><div class="qrow">${S.items.map(d => `<div><p class="qk">${E(d.q + ' ' + d.fy)}${d.flag ? ` <i>${E(d.flag)}</i>` : ''}</p><p class="qv">${d.v ? E(d.t) : '<span class="z">none</span>'}</p></div>`).join('')}</div></div>`;
  }
  function pageMetric(H, A, id, M, ctx) {
    const s = sl(H, id), P = ctx.P, W = P.w - 30; if (!s || !s.lead) return '';
    const ar = AREAS[AREA_OF[id]], S = s.chart, fwd = S && /next/i.test(S.label);
    const led = (s.sups || []).map(x => Object.assign({ sup: true }, x)).concat(s.tiles || []).slice(0, 8);
    const two = led.length > 5, brk = breakdowns(H, id, M, W);
    return `<section class="pg area metric" data-page="${id}">
      ${band(H, { tint: ar.tint, bh: 40, kick: 'Sentinel · ' + (ctx.kicker || 'Account briefing') + ' · ' + A.name + ' · ' + ar.n, right: 'Data as of ' + dayLong(H.asof), title: s.title, desc: E(s.lead.label + (s.lead.sub ? ' · ' + s.lead.sub : '')) })}
      <div class="body" style="--bt:42mm">
        <div class="lead">
          <div class="fig"><p class="k">${E(s.lead.label)}${s.lead.sub ? ` <i>· ${E(s.lead.sub)}</i>` : ''}</p><p class="v">${E(s.lead.value)}</p><p class="d">${E(s.lead.foot)}</p>${insightOf(s) ? `<p class="claim">${E(insightOf(s))}</p>` : ''}</div>
          <div>${S ? `<p class="chartcap"><b>${E(S.cap || S.label)}</b></p>${cols(S, { w: W - 57, h: brk ? 50 : 70, fwd, maxCol: 11 })}` : ''}</div>
        </div>
        ${led.length ? `<div class="ledger${two ? ' two-row' : ''}">${led.map(x => `<div class="${x.sup ? 'sup' : ''}"><p class="k">${E(x.k)}</p><p class="v">${E(x.v)}</p><p class="d">${E(x.d)}</p></div>`).join('')}</div>` : ''}
        ${qTable(S)}
        ${brk}
        ${s.period ? `<p class="note" data-opt="1">${E(s.period)}</p>` : ''}
      </div>
      ${foot(H, { n: ctx.n, N: ctx.N, printed: ctx.printed })}
    </section>`;
  }

  /* ══ the document ══ */
  PB.document = function ({ pages, paper, title }) {
    const P = PAPER[paper] || PAPER.a4;
    const FIT = `(function(){function over(pg){var b=pg.querySelector('.body');return b?b.scrollHeight-b.clientHeight>1:false}
function fit(){document.querySelectorAll('.pg').forEach(function(pg){var steps=[function(){pg.classList.add('fit1')},function(){pg.classList.add('fit2')}];
var i=0;while(over(pg)&&i<steps.length){steps[i++]()}
var opts=[].slice.call(pg.querySelectorAll('[data-opt]')).sort(function(a,b){return a.dataset.opt-b.dataset.opt});
while(over(pg)&&opts.length){opts.shift().classList.add('cut')}
pg.dataset.over=over(pg)?'1':'0'});document.documentElement.dataset.fit='done'}
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){requestAnimationFrame(fit)})})();`;
    return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${E(title || 'Sentinel briefing')}</title><style>${fonts()}\n${CSS(P)}</style></head><body>${pages.join('\n')}<script>${FIT}<\/script></body></html>`;
  };
  /* ══ composing a briefing: what goes in, in which order ══ */
  const AREA_KEYS = ['fin', 'deals', 'ib', 'svc'];
  const terrName = sc => sc ? (sc.th || 'Territory') + (sc.rgs && sc.rgs.length ? ' · ' + sc.rgs.join(' + ') : sc.rg ? ' · ' + sc.rg : '') : 'Territory';
  const spanOf = H => { const S = seriesOf(H, 'bk') || seriesOf(H, 'ov'); if (!S) return 'the last 8 fiscal quarters'; const a = S.items[0], z = S.items[S.items.length - 1]; return `${a.fy} ${a.q} to ${z.fy} ${z.q}${z.flag ? ' ' + z.flag : ''}`; };
  PB.estimate = function (cfg, nAcc) {
    const a = (cfg.areas || AREA_KEYS).length, nm = (cfg.areas || AREA_KEYS).reduce((s, k) => s + AREAS[k].ids.length, 0);
    const cap = cfg.paper === 'letter' ? 11 : 14, per = cfg.paper === 'letter' ? 30 : 34, lead = cfg.scope && cfg.scope.kind !== 'acct' ? 1 + ((nAcc || 0) <= cap + 2 ? 0 : Math.ceil(((nAcc || 0) - cap) / per)) : 1;
    const body = cfg.depth === 'brief' ? a : cfg.depth === 'full' ? nm + (cfg.scope && cfg.scope.kind !== 'acct' ? 0 : 1) : 0;
    return lead + body + (cfg.scope && cfg.scope.kind !== 'acct' && cfg.accounts ? (nAcc || 0) : 0);
  };
  PB.compose = async function (cfg, onStep) {
    const step = (t, i, n) => { try { if (onStep) onStep(t, i, n); } catch (e) { /* none */ } };
    const P = PAPER[cfg.paper] || PAPER.a4, depth = cfg.depth || 'one', areas = (cfg.areas || AREA_KEYS).filter(k => AREAS[k]);
    const printed = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const specs = []; let title = '', H = null;
    const wasOpen = !!PRS.open;
    const mine = typeof PRS !== 'undefined' && PRS.layer && PRS.layer.el && PRS.layer.el.id === 'pdfb' ? PRS.layer : null; if (mine) PRS.layer = null;
    const keep = {}; ['scope', 'depth', 'step', 'sel', 'order', 'custom', 'req', 'title', 'recipe'].forEach(k => { try { keep[k] = structuredClone(PRS[k]); } catch (e) { keep[k] = PRS[k]; } });
    try {
      if (!cfg.scope || cfg.scope.kind === 'acct') {
        H = await PB.harvest({ scope: { kind: 'acct' }, onStep: (i, n) => step('Reading the review', i, n) });
        const M = PRS.M, A = PB.account(M);
        title = A.name + ' · Account briefing';
        specs.push(c => pageSummary(H, A, c));
        if (depth === 'brief') areas.forEach(k => specs.push(c => pageArea(H, A, k, Object.assign({ M }, c))));
        if (depth === 'full') { specs.push(c => pageHealth(H, A, c)); areas.forEach(k => AREAS[k].ids.forEach(id => specs.push(c => pageMetric(H, A, id, M, c)))); }
      } else {
        H = await PB.harvest({ scope: cfg.scope, onStep: (i, n) => step('Reading the review', i, n) });
        const sc = PRS.scope || cfg.scope, kind = cfg.scope.kind; let ids = [];
        try { ids = prsScopeIds(sc) || []; } catch (e) { ids = []; }
        step('Reading each account', 0, ids.length);
        const rows = PB.members(ids), tt = kind === 'terr' ? terrName(sc) : rows.length + ' accounts';
        title = tt + ' · ' + (kind === 'terr' ? 'Territory' : 'Accounts') + ' briefing';
        const regions = [...new Set(rows.map(r => r.region).filter(r => r && r !== '—'))];
        const desc = kind === 'terr' ? `${rows.length} accounts<i>/</i>${E(regions.join(', ') || 'the whole theatre')}` : rows.map(r => E(r.name)).join('<i>/</i>');
        let cap = P.k === 'letter' ? 11 : 14; const per = P.k === 'letter' ? 30 : 34, kick = kind === 'terr' ? 'Territory briefing' : 'Accounts briefing';
        if (rows.length <= cap + 2) cap = rows.length;   /* two or three rows more fit by tightening the page; never a page for a stray row */
        const base = { kind, title: tt, desc, where: kind === 'terr' ? tt : '', span: spanOf(H), kicker: kick };
        specs.push(c => pageTerritory(H, rows, Object.assign({}, base, c, { cap })));
        for (let f = cap; f < rows.length; f += per) { const from = f, to = f + per; specs.push(c => pageTerrMore(H, rows, Object.assign({}, base, c, { from, to }))); }
        const AG = { name: tt, A: '' }, M = PRS.M;
        if (depth === 'brief') areas.forEach(k => specs.push(c => pageArea(H, AG, k, Object.assign({ M, kicker: kick }, c))));
        if (depth === 'full') areas.forEach(k => AREAS[k].ids.forEach(id => specs.push(c => pageMetric(H, AG, id, M, Object.assign({ kicker: kick }, c)))));
        if (cfg.accounts) {
          const look = { brand: H.brand, mesh: H.mesh }, order = terrSorted(rows);
          for (let i = 0; i < order.length; i++) {
            step('Composing account pages', i + 1, order.length); await sleep(0);
            let Mi = null; try { Mi = prsModel(order[i].A); } catch (e) { Mi = null; }
            if (!Mi || !Mi.health) continue;
            const Hi = PB.fromModel(Mi, H.asof, look), Ai = PB.account(Mi);
            specs.push(c => pageSummary(Hi, Ai, Object.assign({ kicker: 'Account briefing · in ' + tt }, c)));
          }
        }
      }
    } finally {
      /* hand the studio back as it was: the account in view, its scope, depth and step */
      try { if (PRS.mode === 'stage') prsStageOut(); } catch (e) { /* none */ }
      try {
        const moved = JSON.stringify(PRS.scope) !== JSON.stringify(keep.scope);
        Object.keys(keep).forEach(k => { if (k !== 'step') PRS[k] = keep[k]; });
        if (moved && typeof prsFlowLoad === 'function') await new Promise(r => { try { prsFlowLoad(r); } catch (e) { r(); } setTimeout(r, 4000); });
        prsFlow(keep.step || 'welcome');
      } catch (e) { /* none */ }
      if (!wasOpen && PRS.open) { try { prsClose(); } catch (e) { /* none */ } }   /* asked for from the page header: back to the page */
      if (mine && document.getElementById('pdfb')) PRS.layer = mine;
    }
    step('Laying out the pages', 1, 1);
    let pages = specs.map(f => { try { return f({ P, printed }); } catch (e) { try { c360Err(e, 'present:pdfb'); } catch (e2) { /* none */ } return ''; } }).filter(Boolean);
    pages = pages.map((h, i) => h.replace('@@PN@@', i + 1).replace('@@PT@@', pages.length));
    const name = title + ' · ' + dayLong(H && H.asof);
    return { html: PB.document({ pages, paper: P.k, title: name }), n: pages.length, title: name, paper: P, brand: H && H.brand };
  };

  /* ══ the PDF studio: set it up like a presentation, see every page, save or print ══ */
  const UI_CSS = `
#pdfb.off{display:none !important}
#pdfb{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;background:#EEF2F6;font-family:'Familjen Grotesk',system-ui,sans-serif;color:#0D1B2A;-webkit-font-smoothing:antialiased;letter-spacing:normal;text-transform:none;line-height:1.35}
#pdfb .pb.stale .info{color:#C2410C}
#pdfb *{box-sizing:border-box}
#pdfb .pt{height:66px;flex:none;display:flex;align-items:center;gap:16px;padding:0 26px;background:#fff;border-bottom:1px solid #DCE3EA}
#pdfb .pt .lk{height:22px}#pdfb .pt .lk svg{height:100%;width:auto;display:block}
#pdfb .pt .tt{border-left:1px solid #DCE3EA;padding-left:16px}
#pdfb .pt .tt b{display:block;font-size:17px;font-weight:600;letter-spacing:-.005em}
#pdfb .pt .tt span{font-size:12.5px;color:#5E6E82}
#pdfb .px{margin-left:auto;width:40px;height:40px;border-radius:20px;border:1px solid #D5DDE6;background:#fff;font-size:20px;line-height:1;cursor:pointer;color:#2C3B4E}
#pdfb .px:hover{background:#F3F6F9}
#pdfb .pm{flex:1;display:grid;grid-template-columns:392px 1fr;min-height:0}
#pdfb .pc{background:#fff;border-right:1px solid #DCE3EA;overflow:auto;display:flex;flex-direction:column}
#pdfb .pcs{padding:6px 24px 24px;flex:1}
#pdfb .pc h3{font-size:12.5px;font-weight:600;color:#2C3B4E;margin:20px 0 9px;display:flex;gap:8px;align-items:baseline}
#pdfb .pc h3 i{font-style:normal;font-family:Archivo,sans-serif;color:#93A1B1;font-weight:500}
#pdfb .pc h3 small{font-weight:400;color:#93A1B1;margin-left:auto;font-size:11.5px}
#pdfb .seg{display:grid;gap:7px}
#pdfb .op{display:grid;grid-template-columns:18px 1fr auto;gap:11px;align-items:center;border:1px solid #D5DDE6;border-radius:12px;padding:11px 14px;cursor:pointer;background:#fff;text-align:left;font:inherit;color:inherit;width:100%}
#pdfb .op:hover{border-color:#AEBBC9}
#pdfb .op[aria-checked="true"]{border-color:#FF6A1F;box-shadow:inset 0 0 0 1px #FF6A1F;background:#FFFBF8}
#pdfb .op b{font-size:14px;font-weight:600;display:block}
#pdfb .op small{font-size:12px;color:#5E6E82;display:block;margin-top:1px}
#pdfb .op .n{font-family:Archivo,sans-serif;font-size:12px;color:#5E6E82;white-space:nowrap}
#pdfb .op .d{width:16px;height:16px;border-radius:50%;border:1.5px solid #9AA9B9;background:#fff}
#pdfb .op[aria-checked="true"] .d{border:5px solid #FF6A1F}
#pdfb .sub{margin:8px 0 2px 29px}
#pdfb .chips{display:flex;flex-wrap:wrap;gap:6px}
#pdfb .ch{border:1px solid #D5DDE6;border-radius:999px;padding:5px 11px;font:inherit;font-size:12.5px;background:#fff;cursor:pointer;color:#2C3B4E}
#pdfb .ch[aria-pressed="true"]{background:#0D1B2A;color:#fff;border-color:#0D1B2A}
#pdfb .acl{max-height:196px;overflow:auto;border:1px solid #E3E8EE;border-radius:10px;margin-top:8px}
#pdfb .acl label{display:flex;gap:9px;align-items:center;padding:7px 11px;font-size:13px;border-bottom:1px solid #EEF2F6;cursor:pointer}
#pdfb .acl label span{margin-left:auto;font-size:11.5px;color:#93A1B1}
#pdfb .hint{font-size:11.5px;color:#93A1B1;margin-top:6px}
#pdfb .ar label{display:flex;align-items:center;gap:10px;padding:8px 2px;font-size:14px;border-bottom:1px solid #EEF2F6;cursor:pointer;white-space:nowrap}
#pdfb .ar label small{overflow:hidden;text-overflow:ellipsis}
#pdfb .ar label i{width:12px;height:12px;border-radius:3px;display:block}
#pdfb .ar label small{margin-left:auto;color:#93A1B1;font-size:12px}
#pdfb .ar.off{opacity:.45;pointer-events:none}
#pdfb .sw{display:flex;align-items:center;gap:10px;font-size:13.5px;cursor:pointer;padding:6px 0}
#pdfb .sw input{width:16px;height:16px;accent-color:#1F6FD0}
#pdfb .pp{display:inline-flex;border:1px solid #D5DDE6;border-radius:999px;padding:3px}
#pdfb .pp button{border:0;background:none;font:inherit;font-size:13px;padding:6px 14px;border-radius:999px;cursor:pointer;color:#2C3B4E}
#pdfb .pp button[aria-pressed="true"]{background:#0D1B2A;color:#fff}
#pdfb .pa{position:sticky;bottom:0;background:#fff;border-top:1px solid #DCE3EA;padding:14px 24px;display:flex;gap:10px;align-items:center}
#pdfb .bt{height:44px;border-radius:22px;padding:0 22px;font:inherit;font-size:14px;font-weight:600;border:0;cursor:pointer;display:inline-flex;align-items:center;gap:8px;white-space:nowrap;flex:none}
#pdfb .bt.pri{background:linear-gradient(#3D8FE8,#1F6FD0);color:#fff;box-shadow:0 1px 2px rgba(31,111,208,.3)}
#pdfb .bt.pri:disabled{opacity:.55;cursor:default}
#pdfb .bt.sec{background:#fff;border:1px solid #C9D3DD;color:#0D1B2A}
#pdfb .pa .est{font-size:12px;color:#5E6E82;margin-left:auto;text-align:right;line-height:1.3}
#pdfb .pv{position:relative;min-width:0;display:flex;flex-direction:column}
#pdfb .pb{height:58px;flex:none;display:flex;align-items:center;gap:12px;padding:0 22px;border-bottom:1px solid #DCE3EA;background:#F7F9FB;font-size:13px;color:#5E6E82}
#pdfb .pb b{color:#0D1B2A;font-weight:600}
#pdfb .pb .bt{margin-left:auto}
#pdfb .pb .note{font-size:11.5px;color:#93A1B1;max-width:250px;line-height:1.3;text-align:right}
#pdfb iframe{flex:1;border:0;width:100%;background:#E3E8EE;display:block}
#pdfb .em{position:absolute;inset:58px 0 0;display:grid;place-items:center;text-align:center;color:#5E6E82;background:#E9EEF2}
#pdfb .em b{display:block;font-size:20px;color:#0D1B2A;font-weight:600;margin-bottom:6px}
#pdfb .em p{font-size:14px;max-width:360px;line-height:1.45;margin:0 auto}
#pdfb .em .pg{display:flex;gap:14px;justify-content:center;margin-bottom:22px}
#pdfb .em .pg i{width:68px;height:92px;border-radius:4px;background:#fff;box-shadow:0 2px 8px rgba(13,27,42,.12);display:block;position:relative;overflow:hidden}
#pdfb .em .pg i::before{content:'';position:absolute;left:0;right:0;top:0;height:24px;background:linear-gradient(180deg,rgba(124,216,252,.45),rgba(124,216,252,0))}
#pdfb .em .pg i::after{content:'';position:absolute;left:9px;right:24px;top:30px;height:44px;background:repeating-linear-gradient(180deg,#DCE3EA 0 3px,transparent 3px 8px)}
#pdfb .pr{width:300px;height:4px;background:#D5DDE6;border-radius:2px;overflow:hidden;margin:16px auto 0}
#pdfb .pr i{display:block;height:100%;background:#1F6FD0;width:0;transition:width .25s}
@media (prefers-reduced-motion:reduce){#pdfb .pr i{transition:none}}
.sth-pdf{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 18px;border-radius:22px;border:1px solid #C9D3DD;background:#fff;color:#0D1B2A;font:inherit;font-size:14px;font-weight:600;cursor:pointer;margin-left:8px}
.sth-pdf:hover{background:#F3F6F9}
.sth-pdf svg{width:18px;height:18px}
`;
  const el = (tag, attrs, html) => { const n = document.createElement(tag); if (attrs) for (const k in attrs) { if (attrs[k] != null) n.setAttribute(k, attrs[k]); } if (html != null) n.innerHTML = html; return n; };
  const DOC_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h6"/></svg>';
  const st = { scope: 'acct', depth: 'one', areas: AREA_KEYS.slice(), paper: null, accounts: true, multi: null, th: null, rgs: [], busy: false, last: null };
  const look = { brand: null };
  function accountsList() { try { return [...IX.accounts.values()].filter(a => a.level === 'parent' || !a.parent_id).sort((a, b) => String(a.name).localeCompare(b.name)); } catch (e) { return []; } }
  function theatres() { try { const m = new Map(); [...IX.accounts.values()].filter(a => a.level !== 'parent' && a.theatre && a.theatre !== 'Multiple').forEach(a => { if (!m.has(a.theatre)) m.set(a.theatre, new Set()); if (a.region && a.region !== '—') m.get(a.theatre).add(a.region); }); return m; } catch (e) { return new Map(); } }
  function scopeObj() {
    if (st.scope === 'multi') return { kind: 'multi', ids: st.multi.slice() };
    if (st.scope === 'terr') return st.rgs.length > 1 ? { kind: 'terr', th: st.th, rg: null, rgs: st.rgs.slice() } : { kind: 'terr', th: st.th, rg: st.rgs[0] || null };
    return { kind: 'acct' };
  }
  const cfgKey = () => JSON.stringify([scopeObj(), st.depth, st.areas, st.paper, st.scope === 'acct' ? 0 : st.accounts]);
  function membersN() {
    try { if (st.scope === 'acct') return 1; return (prsScopeIds(scopeObj()) || []).length; } catch (e) { return 0; }
  }
  function render(root) {
    const inView = typeof state !== 'undefined' && state.accountId && typeof IX !== 'undefined' ? (IX.accounts.get(state.accountId) || {}).name : null;
    const c = root.querySelector('.pcs'), acctName = inView || (PRS.M && !PRS.M.port && PRS.M.name) || 'This account', TH = theatres();
    if (!st.th) st.th = TH.has('APJ') ? 'APJ' : [...TH.keys()][0];
    if (!st.multi) st.multi = ['P-002', 'P-008'].filter(id => IX.accounts.has(id)).concat(PRS.M && PRS.M.A && !/^P-00[28]$/.test(PRS.M.A) ? [PRS.M.A] : []).slice(0, 5);
    const nA = membersN(), est = PB.estimate({ scope: { kind: st.scope }, depth: st.depth, areas: st.areas, accounts: st.accounts, paper: st.paper }, nA);
    const opt = (grp, v, b, sm, n) => `<button type="button" class="op" role="radio" aria-checked="${st[grp] === v}" data-g="${grp}" data-v="${v}"><i class="d"></i><span><b>${E(b)}</b><small>${E(sm)}</small></span><span class="n">${E(n || '')}</span></button>`;
    const regions = [...(TH.get(st.th) || [])].sort();
    c.innerHTML = `
      <h3><i>1</i>Scope</h3><div class="seg" role="radiogroup" aria-label="Scope">
        ${opt('scope', 'acct', acctName, 'The account in view')}
        ${opt('scope', 'multi', 'Several accounts', 'Two or more, side by side')}
        ${opt('scope', 'terr', 'A territory', 'A theatre, one region or several')}</div>
      ${st.scope === 'multi' ? `<div class="sub"><div class="acl">${accountsList().map(a => `<label><input type="checkbox" data-acc="${E(a.id)}" ${st.multi.includes(a.id) ? 'checked' : ''}>${E(a.name)}<span>${E(a.tier || '')}</span></label>`).join('')}</div><p class="hint">${st.multi.length} chosen · up to 8</p></div>` : ''}
      ${st.scope === 'terr' ? `<div class="sub"><div class="chips" aria-label="Theatre">${[...TH.keys()].sort().map(t => `<button type="button" class="ch" data-th="${E(t)}" aria-pressed="${t === st.th}">${E(t)}</button>`).join('')}</div>
        <div class="chips" style="margin-top:8px" aria-label="Regions"><button type="button" class="ch" data-rg="" aria-pressed="${!st.rgs.length}">All of ${E(st.th)}</button>${regions.map(r => `<button type="button" class="ch" data-rg="${E(r)}" aria-pressed="${st.rgs.includes(r)}">${E(r)}</button>`).join('')}</div><p class="hint">${nA} accounts</p></div>` : ''}
      <h3><i>2</i>Depth</h3><div class="seg" role="radiogroup" aria-label="Depth">
        ${opt('depth', 'one', 'One page', st.scope === 'acct' ? 'The briefing on a single page' : 'The summary page', '')}
        ${opt('depth', 'brief', 'Brief', 'Adds a page for each area', '')}
        ${opt('depth', 'full', 'Full', st.scope === 'acct' ? 'Adds account health and a page for every metric' : 'Adds a page for every metric', '')}</div>
      <h3><i>3</i>Areas<small>${st.depth === 'one' ? 'all are summarised on the first page' : 'account health is always in'}</small></h3>
      <div class="ar${st.depth === 'one' ? ' off' : ''}">${AREA_KEYS.map(k => `<label><input type="checkbox" data-area="${k}" ${st.areas.includes(k) ? 'checked' : ''}><i style="background:rgb(${AREAS[k].tint})"></i>${E(AREAS[k].n)}<small>${E(AREAS[k].d)}</small></label>`).join('')}</div>
      <h3><i>4</i>Paper${st.scope !== 'acct' ? ' and account pages' : ''}</h3>
      <div class="pp" role="group" aria-label="Paper"><button type="button" data-paper="a4" aria-pressed="${st.paper === 'a4'}">A4</button><button type="button" data-paper="letter" aria-pressed="${st.paper === 'letter'}">US Letter</button></div>
      ${st.scope !== 'acct' ? `<label class="sw" style="margin-top:10px"><input type="checkbox" data-accounts ${st.accounts ? 'checked' : ''}>Add each account's one-page briefing</label>` : ''}`;
    root.querySelector('.est').innerHTML = `About <b>${est}</b> page${est === 1 ? '' : 's'}<br>${E(PAPER[st.paper].name)}, portrait`;
    const bar = root.querySelector('.pb'); if (bar && st.last) { const stale = cfgKey() !== st.lastKey; bar.classList.toggle('stale', stale); bar.querySelector('.info').innerHTML = stale ? 'The pages shown are from the earlier choices: build again to update them' : st.lastInfo; }
  }
  function wire(root) {
    root.querySelector('.pcs').addEventListener('click', e => {
      const o = e.target.closest('.op'), th = e.target.closest('[data-th]'), rg = e.target.closest('[data-rg]'), pp = e.target.closest('[data-paper]');
      if (o) { st[o.dataset.g] = o.dataset.v; render(root); }
      else if (th) { st.th = th.dataset.th; st.rgs = []; render(root); }
      else if (rg) { const r = rg.dataset.rg; if (!r) st.rgs = []; else st.rgs = st.rgs.includes(r) ? st.rgs.filter(x => x !== r) : st.rgs.concat(r); render(root); }
      else if (pp) { st.paper = pp.dataset.paper; render(root); }
    });
    root.querySelector('.pcs').addEventListener('change', e => {
      const t = e.target;
      if (t.dataset.acc) { const id = t.dataset.acc; st.multi = t.checked ? st.multi.concat(id).slice(0, 8) : st.multi.filter(x => x !== id); render(root); }
      else if (t.dataset.area) { st.areas = AREA_KEYS.filter(k => k === t.dataset.area ? t.checked : st.areas.includes(k)); if (!st.areas.length) st.areas = [t.dataset.area]; render(root); }
      else if ('accounts' in t.dataset) { st.accounts = t.checked; render(root); }
    });
    root.querySelector('.px').addEventListener('click', close);
    root.querySelector('.go').addEventListener('click', () => build(root));
    root.querySelector('.dl').addEventListener('click', () => { const f = root.querySelector('iframe'); try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { /* none */ } });
  }
  async function build(root) {
    if (st.busy) return;
    if (st.scope === 'multi' && st.multi.length < 2) { root.querySelector('.est').textContent = 'Choose at least two accounts'; return; }
    st.busy = true; const go = root.querySelector('.go'), em = root.querySelector('.em'), f = root.querySelector('iframe'), bar = root.querySelector('.pb');
    go.disabled = true; go.textContent = 'Building…'; em.style.display = ''; bar.style.visibility = 'hidden';
    em.innerHTML = `<div><b>Composing the briefing</b><p class="msg">Reading the review</p><div class="pr"><i></i></div></div>`;
    const msg = em.querySelector('.msg'), pr = em.querySelector('.pr i');
    try {
      const out = await PB.compose({ scope: scopeObj(), depth: st.depth, areas: st.areas, paper: st.paper, accounts: st.accounts }, (t, i, n) => { msg.textContent = t + (n > 1 ? ` · ${i} of ${n}` : ''); pr.style.width = Math.round(Math.min(1, i / Math.max(1, n)) * 100) + '%'; });
      st.last = out;
      await new Promise(res => { f.onload = res; f.srcdoc = out.html; });
      const d = f.contentDocument;
      await new Promise(res => { const t0 = Date.now(); (function w() { if (d.documentElement.dataset.fit === 'done' || Date.now() - t0 > 8000) res(); else setTimeout(w, 60); })(); });
      const pw = out.paper.w * 96 / 25.4, z = Math.max(0.35, Math.min(1.1, (f.clientWidth - 72) / pw));
      d.documentElement.style.setProperty('--z', z.toFixed(3));
      st.lastKey = cfgKey(); st.lastInfo = `<b>${out.n} page${out.n === 1 ? '' : 's'}</b> · ${E(out.paper.name)} · ${E(out.title)}`;
      bar.classList.remove('stale'); root.querySelector('.pb .info').innerHTML = st.lastInfo;
      if (out.brand && !root.querySelector('.pt .lk')) { look.brand = out.brand; root.querySelector('.pt').insertAdjacentHTML('afterbegin', `<span class="lk">${out.brand}</span>`); }
      em.style.display = 'none'; bar.style.visibility = '';
    } catch (e) {
      em.innerHTML = `<div><b>The briefing could not be built</b><p>${E(String(e && e.message || e))}</p></div>`;
      try { c360Err(e, 'present:pdfb'); } catch (e2) { /* none */ }
    } finally {
      st.busy = false; go.disabled = false; go.textContent = 'Build again';
    }
  }
  function open(preset) {
    if (!document.getElementById('pdfb-ui-css')) document.head.append(el('style', { id: 'pdfb-ui-css' }, UI_CSS));
    let root = document.getElementById('pdfb');
    if (root && root.classList.contains('off')) { root.remove(); root = null; }
    if (preset) Object.assign(st, preset);
    if (!st.paper) st.paper = /^en-US|^en-CA|^es-MX/i.test(navigator.language || '') ? 'letter' : 'a4';
    if (!look.brand) { const b = document.querySelector('.dk2-lockup-svg'); if (b) look.brand = b.outerHTML; }
    if (!root) {
      root = el('div', { id: 'pdfb', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'PDF briefing' }, `
        <div class="pt">${look.brand ? `<span class="lk">${look.brand}</span>` : ''}<div class="tt"><b>PDF briefing</b><span>The review on paper: to read before the meeting, print, or bring into the room</span></div><button type="button" class="px" aria-label="Close">×</button></div>
        <div class="pm"><aside class="pc"><div class="pcs"></div><div class="pa"><button type="button" class="bt pri go">Build PDF</button><p class="est"></p></div></aside>
          <section class="pv"><div class="pb" style="visibility:hidden"><span class="info"></span><span class="note">Opens your browser's print dialog: choose Save as PDF, or a printer</span><button type="button" class="bt pri dl">${DOC_ICON}Download PDF</button></div>
            <iframe title="Briefing preview"></iframe>
            <div class="em"><div><div class="pg"><i></i><i></i><i></i></div><b>Choose what goes in, then Build PDF</b><p>The same review as Present, laid out for paper: every value printed where it is read, readable in black and white.</p></div></div></section></div>`);
      document.body.append(root); wire(root);
    }
    root.style.display = ''; render(root); layerOn(root);
    setTimeout(() => { try { root.querySelector('.go').focus(); } catch (e) { /* none */ } }, 30);
    return root;
  }
  function close() { const r = document.getElementById('pdfb'); if (!r) return; if (typeof PRS !== 'undefined' && PRS.layer && PRS.layer.el === r) prsLayerClose(); else r.classList.add('off'); }
  function layerOn(root) {
    if (typeof PRS === 'undefined' || !PRS.open) return;
    if (PRS.layer && PRS.layer.el !== root) { try { prsLayerClose(true); } catch (e) { /* none */ } }
    PRS.layer = { el: root, keys: e => e.key === 'Enter' || e.key === ' ' || /^Arrow/.test(e.key), onClose: () => root.classList.add('off'), trigger: document.getElementById('sth-pdf'), prev: document.activeElement };
  }
  PB.open = open; PB.close = close; PB.state = () => Object.assign({}, st);

  /* the way in: a PDF button beside Present now on the studio home */
  function entry() {
    const hp = document.getElementById('prs-open');
    if (hp) {
      let pb = document.getElementById('pdf-open');
      if (!pb) {
        pb = el('button', { type: 'button', id: 'pdf-open', class: 'iabell', 'data-tip': 'A briefing of this account to read, print or save as PDF', 'aria-label': 'PDF: a briefing of this account to read, print or save' }, '<span>PDF</span>');
        pb.addEventListener('click', () => open({ scope: 'acct' }));
      }
      if (pb.previousElementSibling !== hp) hp.after(pb);
      if (pb.hidden !== hp.hidden) pb.hidden = hp.hidden;
    }
    const now = document.getElementById('sth-now');
    if (!now || document.getElementById('sth-pdf')) return;
    if (!document.getElementById('pdfb-ui-css')) document.head.append(el('style', { id: 'pdfb-ui-css' }, UI_CSS));
    const b = el('button', { type: 'button', id: 'sth-pdf', class: 'sth-pdf', title: 'A briefing of this review for paper: one page, brief or full' }, DOC_ICON + '<span>PDF</span>');
    b.addEventListener('click', () => open({ scope: 'acct' }));
    now.parentNode.insertBefore(b, now.nextSibling);
  }
  let pend = 0;
  try { entry(); } catch (e) { /* none */ }
  /* Escape on the page (Present closed): Present's own keys handle it when the studio is one of its layers */
  window.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const r = document.getElementById('pdfb');
    if (!r || r.classList.contains('off') || (typeof PRS !== 'undefined' && PRS.open) || st.busy) return;
    e.preventDefault(); e.stopPropagation(); close();
  }, true);
  new MutationObserver(() => { if (pend) return; pend = requestAnimationFrame(() => { pend = 0; try { entry(); } catch (e) { /* none */ } }); }).observe(document.documentElement, { childList: true, subtree: true });

  PB.pages = { summary: pageSummary, area: pageArea, territory: pageTerritory, health: pageHealth, metric: pageMetric };
  PB.PAPER = PAPER;
  PB.util = { parseSeries, money, dayLong };
})();

/* PDFB:END */
