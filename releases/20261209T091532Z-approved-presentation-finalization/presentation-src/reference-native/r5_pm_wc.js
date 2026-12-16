/* ══ Round 5 (R5-92, draft) · Present: the top bar, the bar at the foot, the welcome, Saved, and the save ═════════════════════════
   Ankur, 30 Nov: "The header should always be just a header, like the product logo, then user profile and notification. This back
   button, this progress bar, close button should not be part of header, should be at the bottom" · "it should be you are viewing
   Kentworth Biosciences, and then on the right hand side itself put these numbers" · "have the start presentation ... start new
   presentation or continue viewing the saved presentation ... If there is no presentation saved, then again there also new
   presentation, and message like this presentation you can save, so it will show here" · "what you can access, have it properly nice".
   THE TOP BAR: Sentinel · Everpure | Present (the way home) and the profile (the demo controls behind it, key P). R5-93: the bell
   went with the tags and threads (parked: redesign-real-data/parked/tag-and-threads/).
   THE BAR AT THE FOOT, as in any guided tool: Close and Back at the left, the three steps in the middle, what is being built and the
   way on at the right (Continue; on Metrics, Start presentation).
   THE WELCOME: the greeting and one Start presentation, which opens two ways: New presentation, or Saved presentations. On the right,
   the account being viewed: its three figures (as far as the role opens them) and its estate. Below, what the role may present, an
   area a card, each metric with this account's own figure, a metric outside the role with its request.
   SAVED: the presentations saved for the person signed in, Edit (to Metrics) or Present; none yet says where they will come from.
   SAVE: on the stage's bar (and Ctrl or ⌘ S): a name, Save or Update, Save as new. ══ */

/* line icons on a 24 grid, each stroke 1 long (pathLength) so it can draw itself in */
const PRS_WCI = {
  fin: [['path', 'M12 4.5c4.1 0 7.5 1.2 7.5 2.8S16.1 10.1 12 10.1 4.5 8.9 4.5 7.3 7.9 4.5 12 4.5z'], ['path', 'M4.5 7.3v4.6c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8V7.3'], ['path', 'M4.5 11.9v4.6c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8v-4.6']],
  deals: [['path', 'M3.8 5h16.4l-6.3 7.4v5.5l-3.8 1.9v-7.4z']],
  ib: [['rect', { x: 4, y: 4.5, width: 16, height: 6, rx: 1.6 }], ['rect', { x: 4, y: 13.5, width: 16, height: 6, rx: 1.6 }], ['path', 'M7.6 7.5h.4M7.6 16.5h.4M11 7.5h5.4M11 16.5h5.4']],
  svc: [['circle', { cx: 12, cy: 12, r: 8 }], ['circle', { cx: 12, cy: 12, r: 3.4 }], ['path', 'M6.4 6.4l3.2 3.2M14.4 14.4l3.2 3.2M17.6 6.4l-3.2 3.2M9.6 14.4l-3.2 3.2']],
  new: [['rect', { x: 3.5, y: 4.5, width: 17, height: 12, rx: 2 }], ['path', 'M12 7.8v5.4M9.3 10.5h5.4'], ['path', 'M8.5 20h7M12 16.5V20']],
  saved: [['rect', { x: 7, y: 7.5, width: 13, height: 9.5, rx: 1.8 }], ['path', 'M4 14.5V6.3c0-.9.7-1.6 1.6-1.6h10.6'], ['path', 'M12.3 10v4l3-2z']],
  resume: [['path', 'M4.5 12a7.5 7.5 0 1 0 2.2-5.3'], ['path', 'M4.5 4.5v4h4']]
};
const prsWcIcon = (k, cls) => prsSvg('svg', { viewBox: '0 0 24 24', width: 24, height: 24, class: 'prs-lg prs-wc-ic' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true' },
  (PRS_WCI[k] || []).map(([t, a]) => prsSvg(t, typeof a === 'string' ? { d: a, pathLength: 1 } : Object.assign({ pathLength: 1 }, a))));

/* ═══ THE TOP BAR: the product and the profile ═════════════════════════════════════════════════════════════════════════════════════ */
function prsWzTop() {
  const home = prsE('button', 'prs-wc-home', [prsLockup('prs-mk2-t', false), prsE('i', 'prs-st-sep'), prsE('span', 'prs-wz-app', 'Present')], { type: 'button', id: 'prs-wz-home', 'aria-label': 'Present: home', title: 'Present: home' });
  home.addEventListener('click', () => { if (PRS.step !== 'welcome') prsFlowGo('welcome', -1); else if (PRS.wcOpen) prsWcChoose(false); });
  const me = prsE('button', 'prs-wz-me prs-wc-me', null, { type: 'button', id: 'prs-wc-me', 'aria-haspopup': 'dialog' });
  me.addEventListener('click', () => prsDemoOpen(me));
  return prsE('header', 'prs-wz-top prs-wc-top', [home, prsE('div', 'prs-wz-tr', [me])]);
}
function prsWzTopSync() {
  const me = prsQ('#prs-wc-me'), u = prsUser(), r = prsRole(PRS.role); if (!me) return;
  me.replaceChildren(prsAv(u, 'prs-av-m'), prsE('span', null, [prsE('b', null, u.name), prsE('i', null, r.tn + ' · ' + r.n)]), prsChev());
  me.title = 'Signed in as ' + u.name + ', presenting as ' + r.full + '. Demo controls (P)';
  me.setAttribute('aria-label', u.name + ', ' + r.full + ': profile and demo controls (P)');
}

/* ═══ THE BAR AT THE FOOT: Close and Back, the steps, the way on ═════════════════════════════════════════════════════════════════ */
function prsWzDockSync() {
  const bb = prsQ('#prs-wz-dock'); if (!bb) return;
  const step = PRS.step, to = prsFlowPrev(), M = PRS.M, at = PRS_STEPS.findIndex(s => s[0] === step);
  /* Close leaves Present from anywhere (Esc only on the welcome, where nothing is behind); Back goes one screen up (Esc) */
  const x = prsE('button', 'prs-bb-x' + (to ? '' : ' wide'), [prsXSvg(), prsE('span', null, 'Close'), to ? null : prsE('kbd', null, 'Esc')], { type: 'button', id: 'prs-nv-x', 'aria-label': 'Close Present' + (to ? '' : ' (Esc)'), title: 'Close Present' });
  x.addEventListener('click', () => prsClose());
  let bk = null;
  if (to) { bk = prsE('button', 'prs-bb-bk', [prsE('i', null, '‹'), prsE('span', null, 'Back'), prsE('kbd', null, 'Esc')], { type: 'button', id: 'prs-nv-bk', 'aria-label': 'Back to ' + PRS_STEPN[to] + ' (Esc)', title: 'Back to ' + PRS_STEPN[to] + ' (Esc)' }); bk.addEventListener('click', () => prsBack()); }
  /* the three steps: where you are, what is done (a press goes back to it), what is next */
  const mid = prsE('nav', 'prs-bb-st', at < 0 ? [] : PRS_STEPS.map(([k, l], i) => {
    const b = prsE('button', 'prs-wz-sp' + (i === at ? ' on' : i < at ? ' done' : ''), [prsE('i', null, i < at ? prsCheckSvg() : String(i + 1).padStart(2, '0')), prsE('span', null, l)],
      { type: 'button', 'aria-current': i === at ? 'step' : null, disabled: i !== at && !prsFlowCan(k) ? true : null, title: l });
    b.addEventListener('click', () => { if (i !== at) prsFlowGo(k); }); return b; }), { id: 'prs-wz-steps', 'aria-label': 'Steps' });
  const right = prsE('div', 'prs-bb-r');
  if (step === 'welcome') right.append(prsE('span', 'prs-bb-note', M ? 'Registers as of ' + prsDay(M.T, true) : ''));
  else if (step === 'saved') { const nw = prsE('button', 'prs-pb prs-wz-nx', [prsE('span', null, 'New presentation'), prsArrow()], { type: 'button', id: 'prs-wz-nx' }); nw.addEventListener('click', prsNewPres); right.append(nw); }
  else {
    const L = PRS.loading, N = PRS.seq.length, run = step === 'content';
    const areas = prsAreas().filter(c => c.ids.some(id => PRS.pick.has(id))), nm = [...PRS.pick].filter(id => prsTabAccess({ role: PRS.role }, id).ok).length;
    const dp = PRS.depth === 'full' ? 'One slide per metric' : 'One slide per area', sc = M ? (M.port ? prsScopeName(PRS.scope) : M.name) : 'Choose at least one account';
    /* what is being built, in two short lines: the scope, then the depth, then the metrics, each as its step settles it */
    const sum = L ? prsE('div', 'prs-wz-ds', [prsE('span', 'prs-wz-dl', [prsE('i', null, null, { id: 'prs-wz-dlb', style: 'transform:scaleX(' + (L.n ? L.i / L.n : 0) + ')' })]), prsE('b', null, 'Reading the registers'), prsE('span', null, L.n ? L.i + ' of ' + prsPl(L.n, 'account') : 'Choose at least one account', { id: 'prs-wz-dlt' })])
      : prsE('div', 'prs-bb-sum', step === 'scope' ? [prsE('b', null, sc), prsE('span', null, M ? (M.port ? prsPl(M.port.n, 'account') + ', each read as its own review' : 'This account') : 'A set needs at least one account')]
        : step === 'depth' ? [prsE('b', null, dp), prsE('span', null, M ? (N ? prsLen(N) : '—') + ' · ' + (M.port ? prsPl(M.port.n, 'account') : M.name) : '')]
        : [prsE('b', null, areas.length ? prsPl(areas.length, 'area') + ' · ' + prsPl(nm, 'metric') : 'No metric chosen'), prsE('span', null, (N ? prsLen(N) : '—') + ' · ' + dp.toLowerCase())]);
    const can = run ? prsFlowCan('run') : prsFlowCan(PRS_FLOW[PRS_FLOW.indexOf(step) + 1]);
    const go = prsE('button', 'prs-pb prs-wz-nx', run ? [prsPlay(), prsE('span', null, 'Start presentation'), prsE('kbd', null, 'Enter')] : [prsE('span', null, 'Continue'), prsArrow()], { type: 'button', disabled: !can, id: 'prs-wz-nx' });
    go.addEventListener('click', prsFlowNext);
    const res = run && can ? prsResumeAt() : -1;
    let rb = null;
    if (res >= 0) { rb = prsE('button', 'prs-sb prs-bb-res', [prsE('span', null, 'Resume at slide ' + (res + 1) + ' of ' + N)], { type: 'button', id: 'prs-nv-res', title: 'Where the last run stopped' }); rb.addEventListener('click', () => prsFlowRun(res)); }
    [rb ? null : sum, rb, go].filter(Boolean).forEach(n => right.append(n));   /* with Resume the two actions need the room; the steps still say where you are */
  }
  bb.replaceChildren(prsE('div', 'prs-bb-l', bk ? [x, bk] : [x]), mid, right);
}

/* ═══ THE WELCOME ════════════════════════════════════════════════════════════════════════════════════════════════════════════ */
function prsWzWelcome() {
  const u = prsUser(), M = PRS.MA || PRS.M, first = String(u.name).split(/\s+/)[0];
  const hi = prsE('div', 'prs-wz-hi prs-wc-hi', [
    prsE('p', 'prs-wz-today prs-wq', [prsE('i'), 'Today · ' + prsTodayLabel()], { style: '--i:0' }),
    prsE('h1', 'prs-wz-hello', [prsE('span', 'prs-wz-g prs-wq', prsGreet() + ',', { style: '--i:1' }), prsE('span', 'prs-wz-n prs-wq', first + '.', { style: '--i:2' })]),
    prsE('p', 'prs-wc-lede prs-wq', 'Present this account, a set of accounts or a territory, straight from the registers. Every figure comes from its own tab, and nothing outside your role is drawn.', { style: '--i:3' }),
    prsWcStart()]);
  return prsE('section', 'prs-wz-wel prs-wc-wel', [prsE('div', 'prs-wz-hero prs-wc-hero', [hi, prsWcView(M)]), prsWcAccess(M)]);
}
/* Start presentation, then its two ways: a new presentation, or the saved ones (shown whether or not any is saved) */
function prsWcStart() { const box = prsE('div', 'prs-wc-start prs-wq', null, { id: 'prs-wc-start', style: '--i:4' }); prsWcStartFill(box, false); return box; }
function prsWcChoose(open) {
  PRS.wcOpen = !!open;
  const box = prsQ('#prs-wc-start'); if (!box) return;
  prsWcStartFill(box, true); prsWzDockSync();
  setTimeout(() => { const f = box.querySelector(open ? '.prs-wc-opt' : '#prs-wz-go'); if (f) try { f.focus({ preventScroll: true }); } catch (e) { /* none */ } }, prsReduced() ? 0 : 60);
}
function prsWcStartFill(box, anim) {
  const open = !!PRS.wcOpen, list = prsMine(), n = list.length, c = prsContOf(), kids = [];
  box.classList.toggle('open', open); box.classList.toggle('prs-wc-anim', !!anim);
  if (!open) {
    const go = prsE('button', 'prs-wz-go prs-wc-go', [prsPlay(), prsE('span', null, 'Start presentation'), prsE('kbd', null, 'Enter')], { type: 'button', id: 'prs-wz-go', 'aria-expanded': 'false' });
    go.addEventListener('click', () => prsWcChoose(true));
    kids.push(go);
  } else {
    const last = n ? list.slice().sort((a, b) => (b.opened || b.updated) - (a.opened || a.updated))[0] : null;
    const opt = (k, t, d, meta, fn, i) => { const b = prsE('button', 'prs-wc-opt', [prsE('span', 'prs-wc-oi', prsWcIcon(k)), prsE('span', 'prs-wc-ot', [prsE('b', null, t), prsE('em', null, d)]), prsE('small', null, meta), prsArrow()], { type: 'button', style: '--k:' + i, 'data-k': k, id: 'prs-wc-' + k });
      b.addEventListener('click', fn); return b; };
    kids.push(prsE('div', 'prs-wc-opts', [
      opt('new', 'New presentation', 'Choose the scope, the depth and the metrics, in three steps.', 'This account, several accounts or a territory', () => prsNewPres(), 0),
      opt('saved', 'Saved presentations', n ? 'Continue with a presentation you saved.' : 'None saved yet: the ones you save will show here.', n ? prsPl(n, 'presentation') + ' · last ' + prsAgo(last.opened || last.updated) : 'Save one from the presentation’s bar', () => prsFlowGo('saved', 1), 1)], { role: 'group', 'aria-label': 'Start presentation' }));
    const fold = prsE('button', 'prs-wc-fold', [prsE('span', null, 'Back'), prsE('kbd', null, 'Esc')], { type: 'button', 'aria-label': 'Back (Esc)' }); fold.addEventListener('click', () => prsWcChoose(false));
    kids.push(fold);
  }
  if (c) {   /* where you left off, for as long as the page is open */
    const cont = prsE('button', 'prs-nv-cont prs-wc-cont', [prsE('i', null, prsWcIcon('resume')), prsE('span', null, [prsE('b', null, 'Continue where you left off'),
      prsE('em', null, [c.title, c.st ? 'slide ' + (c.idx + 1) + ' of ' + c.n : 'at ' + PRS_STEPN[c.step], prsAgoShort(c.at)].filter(Boolean).join(' · '))]), prsArrow()], { type: 'button', id: 'prs-nv-cont' });
    cont.addEventListener('click', prsContGo); kids.push(cont);
  }
  box.replaceChildren(...kids);
}
/* the account being viewed: its three figures, as far as the role opens them, and its estate (a mark an array) or the company */
function prsWcView(M) {
  if (!M) return prsE('aside', 'prs-wz-acc prs-wc-view');
  const c = M.co || {}, f = M.fleet, ib = !!prsRole(PRS.role).has.ib;
  const meta = [c.seg, c.tier, c.subs ? prsPl(c.subs, 'sub-account') : null, c.vertical].filter(Boolean).join(' · ');
  let art, cap = null;
  if (ib && f && f.seq && f.seq.length) {
    const col = { ok: '#DCD5C9', eol: '#EBB434', lapsed: '#DB444B' }, n = Math.min(f.seq.length, 1800), g = prsPack(n, 540, 172, 3, 16, .3);
    art = prsField(f.seq.slice(0, n).map(k => ({ g: k, c: col[k] || col.ok })), { cols: g.cols, size: g.size, gap: g.gap, r: Math.max(1, g.size * .3), dly: 5, groups: ['ok', 'eol', 'lapsed'], label: 'The installed base, one mark an array' });
    [...art.querySelectorAll('rect')].forEach((rc, i) => { if (i % 31 === 11) { rc.classList.add('tw'); rc.style.animationDelay = ((i * 137) % 6000) + 'ms'; } });
    cap = [prsPl(f.n, 'array') + ', a mark each', prsN(f.by.eol || 0) + ' reach end of life by FY28', prsN(f.by.lapsed || 0) + ' with support lapsed'];
  } else {
    art = prsE('dl', 'prs-wz-cf', [c.rev != null ? ['Revenue', prsMB(c.rev)] : null, c.emp != null ? ['Employees', prsN(c.emp)] : null, c.hq ? ['Headquarters', c.hq] : null,
      c.since ? ['With Everpure since', c.since.slice(0, 4)] : null].filter(Boolean).map(([k, v]) => prsE('div', null, [prsE('dt', null, k), prsE('dd', null, v)])));
  }
  return prsE('aside', 'prs-wz-acc prs-wc-view prs-wq', [prsE('p', 'prs-eb', 'You are viewing'), prsE('h3', null, M.name), meta ? prsE('p', 'prs-wz-accm', meta) : null, prsWcFigs(M),
    prsE('div', 'prs-wz-accf', art), prsE('p', 'prs-wz-accc', (cap || ['Registers as of ' + prsDay(M.T, true)]).map(t => prsE('span', null, t)))], { style: '--i:2' });
}
function prsWcFigs(M) {
  const out = [];
  ['bk', 'rn', 'pipe', 'fleet', 'lc', 'svc'].filter(id => prsTabAccess({ role: PRS.role }, id).ok).forEach(id => { if (out.length >= 3) return; const F = prsWzFig(id, M); if (F && F.ok) out.push([id, F]); });
  if (!out.length) return null;
  return prsE('div', 'prs-wc-figs', out.map(([id, F]) => {
    const v = prsE('b', null, F.t); if (F.to != null && isFinite(F.to)) prsC(v, F.to, F.f);
    const cap = id === 'svc' || (id === 'pipe' && F.cap === 'open renewals') ? F.cap : PRS_HCAP[id] || PRS_SCAP[id] || F.cap;
    return prsE('div', 'prs-wc-fig', [prsE('span', 'prs-nv-v', [v, F.u ? prsE('i', null, F.u) : null]), prsE('small', null, cap)], { title: (PRS_TABN[id] || id) + ': ' + F.t + (F.u ? ' ' + F.u : '') + ' ' + F.cap });
  }));
}
/* what the role may present: an area a card, each metric with this account's own figure; a metric outside the role, its request */
function prsWcAccess(M) {
  const r = prsRole(PRS.role), acc = prsAcc(PRS.role), open = acc.filter(a => a.st === 'yours'), lk = acc.filter(a => a.st !== 'yours');
  const head = prsE('header', 'prs-wc-ash', [prsE('p', 'prs-eb', 'What you can present'),
    prsE('h2', null, open.length === acc.length ? 'Every metric is open to you.' : prsN(open.length) + ' of ' + prsN(acc.length) + ' metrics are open to you.'),
    prsE('p', null, [prsE('b', null, r.tn + ' · ' + r.n), lk.length ? ': ' + prsList(lk.map(a => PRS_TABN[a.ex.id])) + (lk.length === 1 ? ' is' : ' are') + ' on request.' : ': nothing is on request.'])]);
  let j = 0;
  const cards = prsAreas().map((C, ci) => {
    const nOpen = C.ids.filter(id => prsTabAccess({ role: PRS.role }, id).ok).length, all = nOpen === C.ids.length;
    return prsE('article', 'prs-wc-ac' + (nOpen ? '' : ' lk'), [prsE('header', null, [prsE('span', 'prs-wc-ai', prsWcIcon(C.k)), prsE('span', 'prs-wc-an', [prsE('b', null, C.n), prsE('em', null, all ? (C.ids.length === 1 ? 'Open to you' : 'All ' + C.ids.length + ' open') : nOpen + ' of ' + C.ids.length + ' open')])]),
      prsE('ul', null, C.ids.map(id => prsWcRow(id, M, j++)))], { style: '--k:' + ci, 'data-area': C.k });
  });
  return prsE('section', 'prs-wc-acs prs-wq', [head, prsE('div', 'prs-wc-acg', cards)], { style: '--i:5' });
}
function prsWcRow(id, M, j) {
  const A = prsTabAccess({ role: PRS.role }, id), ex = prsExOf(id), nm = PRS_TABN[id];
  if (!A.ok) {
    const row = prsE('li', 'prs-wc-m lk', [prsLockSvg(), prsE('span', 'prs-wc-mn', [prsE('b', null, nm), prsE('small', null, A.st === 'pending' ? 'Requested' : String(A.why || '').replace(/^Outside your profile: /, 'Needs '))])], { style: '--j:' + j, 'data-tab': id });
    const act = prsE('button', 'prs-wc-rq', A.st === 'pending' ? 'Simulate approval' : 'Request access', { type: 'button', 'aria-label': (A.st === 'pending' ? 'Simulate approval of ' : 'Request access to ') + nm, title: A.st === 'pending' ? 'Prototype only: stands in for the approver' : null });
    act.addEventListener('click', () => { if (A.st === 'pending') prsApprove(ex, row); else prsAsk(ex, act); });
    row.append(act); return row;
  }
  const F = prsWzFig(id, M), v = prsE('b', null, F ? F.t : '—');
  if (F && F.to != null && isFinite(F.to)) prsC(v, F.to, F.f);
  const cap = F ? (id === 'pipe' && F.cap === 'open renewals' ? 'open renewals' : id === 'svc' ? F.cap : PRS_SCAP[id] || F.cap) : 'Nothing on record';
  return prsE('li', 'prs-wc-m' + (F ? '' : ' na') + (PRS.unlocked === id ? ' prs-unl' : ''), [prsE('span', 'prs-wc-mn', [prsE('b', null, nm), prsE('small', null, cap)]), prsE('strong', null, [v, F && F.u ? prsE('i', null, F.u) : null])],
    { style: '--j:' + j, 'data-tab': id, title: nm + (F ? ': ' + F.t + (F.u ? ' ' + F.u : '') + ' ' + F.cap : ': nothing on record') });
}

/* ═══ SAVED PRESENTATIONS ════════════════════════════════════════════════════════════════════════════════════════════════════ */
function prsWcSaved() {
  const u = prsUser(), list = prsMine().slice().sort((a, b) => (b.opened || b.updated) - (a.opened || a.updated));
  const head = prsWzHead('Your presentations', 0, 'Saved presentations', list.length ? 'Saved for ' + u.name + ' in this browser. Present one as it is, or edit it first.' : null);
  const nwBtn = () => { const b = prsE('button', 'prs-pb prs-wc-newb', [prsE('span', null, 'New presentation'), prsArrow()], { type: 'button' }); b.addEventListener('click', prsNewPres); return b; };
  if (!list.length) return prsE('section', 'prs-wz-step prs-wc-sv', [head, prsE('div', 'prs-wc-empty prs-wq', [prsE('span', 'prs-wc-ei', prsWcIcon('saved')), prsE('b', null, 'No saved presentations yet'),
    prsE('p', null, 'Presentations you save will show here. Start a new one, then press Save on the presentation’s bar (or Ctrl S) while you present it.'), nwBtn()], { style: '--i:3' })]);
  const nw = prsE('button', 'prs-sv-new prs-wq', [prsE('i', null, '+'), prsE('b', null, 'New presentation'), prsE('span', null, 'Scope, depth and metrics, in three steps')], { type: 'button', style: '--i:' + (list.length + 3) });
  nw.addEventListener('click', prsNewPres);
  return prsE('section', 'prs-wz-step prs-wc-sv', [head, prsE('div', 'prs-sv-cs prs-wc-svg', list.map(prsWcCard).concat([nw]))]);
}
function prsWcCard(p, i) {
  const sc = p.scope.kind === 'acct' ? (p.acctName || p.acct) : p.scope.kind === 'terr' ? (p.scope.rg ? p.scope.th + ' · ' + p.scope.rg : p.scope.th) + ' · territory' : prsPl(prsScopeIds(p.scope).length, 'account');
  const areas = PRS_CH.filter(c => c.k !== 'ov' && c.ids.some(id => (p.pick || []).indexOf(id) >= 0)).map(c => c.n);
  const play = prsE('button', 'prs-pb prs-sv-pl', [prsPlay(), prsE('span', null, 'Present')], { type: 'button', 'aria-label': 'Present ' + p.name }); play.addEventListener('click', e => { e.stopPropagation(); prsOpenPres(p.id, true); });
  const edit = prsE('button', 'prs-sb prs-sv-op', 'Edit', { type: 'button', 'aria-label': 'Edit ' + p.name, title: 'Opens it at Metrics, to change it before you present' }); edit.addEventListener('click', e => { e.stopPropagation(); prsOpenPres(p.id, false); });
  const del = prsE('button', 'prs-sv-del', '×', { type: 'button', 'aria-label': 'Delete ' + p.name, title: 'Delete this saved presentation' });
  del.addEventListener('click', e => { e.stopPropagation(); if (del.dataset.arm) { prsDeletePres(p.id); prsToast('Deleted: ' + p.name); prsFlowSync(); } else { del.dataset.arm = '1'; del.textContent = 'Delete?'; del.classList.add('arm'); setTimeout(() => { if (del.isConnected) { delete del.dataset.arm; del.textContent = '×'; del.classList.remove('arm'); } }, 2600); } });
  const other = p.scope.kind === 'acct' && p.acct && p.acct !== state.accountId;
  return prsE('article', 'prs-sv-c prs-wq', [prsE('header', null, [prsE('span', 'prs-sv-sc', sc), prsE('span', 'prs-sv-ago', (p.opened ? 'Opened ' : 'Saved ') + prsAgo(p.opened || p.updated), { title: p.opened ? 'Opened ' + prsWhen(p.opened) : 'Saved ' + prsWhen(p.updated) }), del]), prsE('h3', null, p.name),
    prsE('p', 'prs-sv-m', [(p.n ? p.n + ' slides · ' : '') + (p.depth === 'full' ? 'a slide a metric' : 'a slide an area'), areas.length ? ' · ' + (areas.length === 4 ? 'every area' : areas.join(', ')) : '']),
    prsE('footer', null, [prsE('div', 'prs-sv-pp', [prsE('i', null, other ? 'Opens on its own account' : '')]), prsE('div', 'prs-sv-ca', [edit, play])])],
    { 'data-pid': p.id, style: '--i:' + (i + 3) });
}

/* ═══ SAVE, on the stage's bar (and Ctrl or ⌘ S) ═════════════════════════════════════════════════════════════════════════════════ */
function prsStageSave(trigger) {
  if (PRS.mode !== 'stage') return;
  if (PRS.layer && PRS.layer.type === 'save') { prsLayerClose(); return; }
  trigger = trigger || document.getElementById('prs-hsave'); if (!trigger) return;
  const p = prsSavedCur(), u = prsUser();
  const name = prsE('input', 'prs-inp prs-wc-snm', null, { type: 'text', value: p ? p.name : prsDeckTitle(), maxlength: '80', 'aria-label': 'The presentation’s name' });
  const go = prsE('button', 'prs-pb', p ? 'Update' : 'Save', { type: 'button' });
  const asNew = p ? prsE('button', 'prs-tb2', 'Save as new', { type: 'button' }) : null;
  const sync = () => { if (p) go.disabled = !prsDirty() && name.value.trim() === p.name; };
  name.addEventListener('input', sync);
  name.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (!go.disabled) go.click(); } });
  const done = (r, nw) => { prsLayerClose(true); prsStageSaveSync();
    prsToast((nw ? 'Saved as new: ' : p ? 'Updated: ' : 'Saved: ') + r.p.name + (r.ok ? ' · in Start presentation, Saved presentations' : ' · this browser keeps nothing, so for this session only')); };
  go.addEventListener('click', () => done(prsSavePres(name.value, false), false));
  if (asNew) asNew.addEventListener('click', () => done(prsSavePres(name.value.trim() === p.name ? name.value.trim() + ' (copy)' : name.value, true), true));
  const st = p ? (prsDirty() ? 'Changed since you saved it ' + prsWhen(p.updated) + '.' : 'Saved ' + prsWhen(p.updated) + '.') : 'Not saved yet.';
  const el = prsE('div', 'prs-pop prs-lyr prs-wc-save', [prsE('p', 'prs-eb', 'Save presentation'), prsE('h3', null, p ? 'Your saved presentation' : 'Keep this presentation'), name, prsE('div', 'prs-wc-sva', asNew ? [go, asNew] : [go]),
    prsE('p', 'prs-wc-svs', st + ' Saved presentations open from Start presentation on the welcome.'), prsE('p', 'prs-wz-note', 'Kept for ' + u.name + ' in this browser (prototype; the product keeps them with your profile).')], { role: 'dialog', 'aria-label': 'Save presentation' });
  sync();
  prsLayerOpen({ type: 'save', el, trigger, place: () => prsPlace(el, trigger, 390), focus: () => { name.focus(); name.select(); } });
}
function prsStageSaveSync() {
  const b = document.getElementById('prs-hsave'); if (!b) return;
  const p = prsSavedCur(), saved = !!(p && !prsDirty()), sp = b.querySelector('span');
  if (sp) sp.textContent = saved ? 'Saved' : 'Save';
  b.classList.toggle('prs-hb-ok', saved);
  b.title = saved ? 'Saved: ' + p.name : p ? 'Changed since you saved it: update it (Ctrl S)' : 'Save this presentation (Ctrl S)';
  b.setAttribute('aria-label', b.title);
}
