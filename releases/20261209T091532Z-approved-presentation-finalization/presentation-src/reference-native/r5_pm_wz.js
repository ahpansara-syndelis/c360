/* ══ Round 5 (R5-88, draft) · Present: the welcome and the guided setup ═════════════════════════════════════════════════════
   Ankur, 30 Nov: "show me as I am the person ... a setting gear left top ... just for me where I can change user profile, but once a
   user logs in he or she won't have that option ... consider I logged in, Ankur Pansara: first a nice greeting of me, then show me on
   top what metrics I have access to and give me start configuration ... current account, multi account or territory, then areas to
   choose from, finance / deals / install base / service, and in each area all or select metrics ... then depth, one slide per area or
   one slide per metric, and start presentation".
   The flow, one decision a screen: WELCOME (who is signed in, what they may present, with this account's own figures) → 01 SCOPE →
   02 CONTENT (areas, and the metrics in them) → 03 DEPTH → READY (the deck, share, tag, download, start). A dock at the foot keeps the
   deck's length in view the whole way. The gear at the top left is a DEMO control: sign in as someone else, change the role. The
   product has no such control; a profile comes from sign-in. Access is read first, as everywhere in Present: a metric outside the
   profile draws no figure and no mark.
   R5-92 (Ankur, 30 Nov: "from the home start new presentation, click this several account or territory. After that, the depth ...
   then comes the metrics to select and then start the presentation"): WELCOME → 01 SCOPE → 02 DEPTH → 03 METRICS → the stage. Ready
   is gone: its tools (presenter view, PDF, share, tag, save) are on the stage's bar. A set or a territory has both depths. The top
   bar is the product, the bell and the profile; Back, the steps and Close sit in the bar at the foot (r5_pm_wc.js).
   R5-93: tagging and its threads are parked (redesign-real-data/parked/tag-and-threads/): no Tag on the stage's bar, no bell. ══ */

const PRS_ME = { id: 'U:ankur', name: 'Ankur Pansara', role: 'Data & Analytics', src: 'self', pk: null, book: [] };
const PRS_STEPS = [['scope', 'Scope'], ['depth', 'Depth'], ['content', 'Metrics']];
const PRS_FLOW = ['welcome', 'saved', 'scope', 'depth', 'content'];
/* a tile's few words under its figure (the full caption is the tile's hover and the content step's line) */
const PRS_SCAP = { ltv: 'lifetime value', bk: 'booked, 12 months', rn: 'due, 12 months', pipe: 'open', pr: 'off list', wl: 'of bids won', fleet: 'arrays', lc: 'support ends, 12 mo', cp: 'capacity used', rel: 'kept every promise', svc: 'open escalations' };

const prsGreet = () => { const h = new Date().getHours(); return h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
const prsTodayLabel = () => { try { return new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return ''; } };
const prsGearSvg = () => prsSvg('svg', { viewBox: '0 0 24 24', width: 18, height: 18, class: 'prs-lg prs-gear', 'aria-hidden': 'true' }, [prsSvg('circle', { cx: 12, cy: 12, r: 3.2 }),
  prsSvg('path', { d: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z' })]);
const prsArrow = () => prsSvg('svg', { viewBox: '0 0 24 24', width: 18, height: 18, class: 'prs-lg prs-arw', 'aria-hidden': 'true' }, [prsSvg('path', { d: 'M5 12h14M13 6l6 6-6 6' })]);
const prsPlay = () => prsSvg('svg', { viewBox: '0 0 24 24', width: 16, height: 16, class: 'prs-play', 'aria-hidden': 'true' }, [prsSvg('path', { d: 'M8 5.5v13l10.5-6.5z' })]);

/* ── Who is signed in, and who presents ─────────────────────────────────────────────────────────────────────────────────── */
function prsUser() { if (!PRS.user) PRS.user = Object.assign({}, PRS_ME); return PRS.user; }
/* the person presenting is the person signed in: the cover and a share carry their name */
function prsPresenter() {
  const u = prsUser(), r = prsRole(PRS.role);
  return { id: u.id, name: u.name, role: r.n, pk: PRS.role, src: u.src === 'self' ? 'team' : u.src, book: u.book || [] };
}
/* DEMO: sign in as someone else. A teammate's role comes from their profile; Ankur's role is whatever the gear sets */
function prsSignIn(p) {
  PRS.user = p.src === 'self' ? Object.assign({}, PRS_ME) : { id: p.id, name: p.name, role: p.role, src: p.src, pk: p.pk, book: prsBookOf(p.name) };
  PRS.savedId = null; PRS.title = '';
  if (p.pk && p.pk !== PRS.role) prsFlowRole(p.pk, true); else prsFlowSync();
}
function prsFlowRole(k, keepUser) {
  if (!keepUser && PRS.user && PRS.user.src !== 'self') PRS.user = Object.assign({}, PRS_ME);
  PRS.role = k; PRS.team = prsRole(k).team; PRS.unlocked = null;
  prsSeedPick(true);
  prsFlowSync();
}

/* ── What the deck holds: the metrics chosen, by area, at a depth ─────────────────────────────────────────────────────────── */
const prsAreas = () => PRS_CH.filter(c => c.k !== 'ov');
const prsOpenIds = role => prsAreas().flatMap(c => c.ids).filter(id => prsTabAccess({ role }, id).ok);
/* a persona starts from the review written for its role, as far as it may open it */
function prsSeedPick(force) {
  if (PRS.pick && !force) return;
  const rev = prsRevFor(PRS.role), open = new Set(prsOpenIds(PRS.role));
  const ids = rev.ch.flatMap(k => PRS_CH.find(c => c.k === k).ids).filter(id => (!rev.tabs || rev.tabs.indexOf(id) >= 0) && open.has(id));
  PRS.pick = new Set(ids.length ? ids : [...open]);
  PRS.extra = new Set(rev.depth === 'full' ? ['since', 'health'] : []);
  PRS.depth = rev.depth; PRS.quick = rev.id; PRS.recipe = rev.id;
}
/* the slides, in Sentinel's order: the company (or the portfolio and its accounts), the opening slides chosen, then each area that has a
   metric chosen: its summary slide and, a slide a metric, each metric chosen */
function prsFlowIds(depth) {
  depth = depth || PRS.depth;
  const port = !!(PRS.M && PRS.M.port), ids = ['ov'];
  if (port) ids.push('p-book', 'p-look');   /* R5-91: the portfolio's own slides */
  else ['since', 'health'].forEach(id => { if (PRS.extra && PRS.extra.has(id)) ids.push(id); });
  prsAreas().forEach(C => {
    const on = C.ids.filter(id => PRS.pick.has(id));
    if (!on.length) return;
    ids.push('ch-' + C.k);
    if (depth === 'full') on.forEach(id => ids.push(id));   /* R5-92: a portfolio too, each metric account by account (r5_pm_pt.js) */
  });
  return ids;
}
function prsFlowDeck() {
  if (!PRS.M) { PRS.deck = []; PRS.seq = []; return []; }
  const ids = prsFlowIds(); PRS.sel = new Set(ids); PRS.order = ids.slice(); PRS.custom = true; PRS.seeded = true;
  if (PRS.aud !== 'customer' || PRS.M.port) PRS.aud = 'internal';   /* R5-92: no audience switch; a presentation saved for a customer keeps its room */
  PRS.deck = prsDeck(PRS.M, PRS.role, PRS.aud); PRS.seq = prsPlays(PRS.deck);
  return PRS.seq;
}
const prsFlowSeq = (depth, aud) => { const ids = prsFlowIds(depth); return PRS.M ? prsPlays(prsDeck(PRS.M, PRS.role, aud || 'internal', new Set(ids)), ids) : []; };
const prsLen = n => n + ' slides · about ' + prsMinutes(Math.max(0, n - 2)) + ' min';
/* the deck's name: a prebuilt review's while it is untouched, else what it covers */
function prsDeckTitle() {
  const M = PRS.M, port = !!(M && M.port), on = prsAreas().filter(c => c.ids.some(id => PRS.pick && PRS.pick.has(id)));
  if (PRS.savedId && PRS.title) return PRS.title;
  if (PRS.quick && !port) return prsRevOf(PRS.quick).n;
  if (port) return (PRS.scope && PRS.scope.kind === 'terr' ? 'Territory brief' : 'Portfolio brief');
  if (!on.length) return 'Account review';
  const names = on.length === 4 ? null : on.map(c => c.n).join(on.length === 2 ? ' and ' : ', ');
  if (PRS.depth === 'brief') return names ? names + ' brief' : 'Executive brief';
  return names ? names + ' review' : 'Account review';
}
/* a figure for a metric, the one its area slide leads with (Service: its open escalations, else its cases, else its survey) */
function prsWzFig(id, M) {
  if (!M) return null;
  const X = { role: PRS.role }, ids = id === 'svc' ? ['esc', 'cases', 'cx'] : [id];
  for (const k of ids) { let F = null; try { F = prsPanelFig(k, M, X); } catch (e) { F = null; } if (F && F.ok) return F; }
  return null;
}

/* ── The shell: the top bar (the product and the profile), the screen, the bar at the foot (Back, the steps, the way on) ── */
function prsFlow(step) {
  const root = PRS.root, view = PRS.view; if (!root || !view) return;
  prsLayerClose(true);
  prsUser();
  if (!PRS.M) prsEnsure();
  if (PRS.M && !PRS.M.port) PRS.MA = PRS.M;
  prsSeedPick(false);
  PRS.mode = 'flow'; PRS.grid = false; PRS.notes = false; root.dataset.mode = 'flow';
  if (step) { PRS.flowDir = PRS_FLOW.indexOf(step) >= PRS_FLOW.indexOf(PRS.step || 'welcome') ? 1 : -1; PRS.step = step; }
  if (!PRS.step) PRS.step = 'welcome';
  view.textContent = '';
  view.append(prsE('div', 'prs-wz', [prsWzTop(), prsE('main', 'prs-wz-main', null, { id: 'prs-wz-main' }), prsE('footer', 'prs-wz-dock prs-bb', null, { id: 'prs-wz-dock', 'aria-label': 'Close, Back, the steps and the way on' })], { id: 'prs-wz' }));
  prsFlowRender(false);
}
const prsFlowSync = () => { if (PRS.mode === 'flow') prsFlowRender(true); };
function prsFlowGo(step, dir) {
  if (PRS.mode !== 'flow' || !prsFlowCan(step)) return;
  PRS.flowDir = dir != null ? dir : (PRS_FLOW.indexOf(step) >= PRS_FLOW.indexOf(PRS.step) ? 1 : -1);
  PRS.step = step; prsLayerClose(true); prsFlowRender(false);
}
/* can a step be reached yet: the depth and the metrics need the scope read; the stage a metric chosen and a slide to play */
function prsFlowCan(step) {
  if (step === 'welcome' || step === 'saved' || step === 'scope') return true;
  if (!PRS.M) return false;
  if (step === 'depth' || step === 'content') return true;
  if (step === 'run') return [...PRS.pick].length + (PRS.extra ? PRS.extra.size : 0) > 0 && prsFlowSeq().length > 2;
  return false;
}
/* Enter is the main button of the screen: on the welcome, Start presentation (the choice of new or saved); then Continue; on
   Metrics, start the presentation */
function prsFlowNext() {
  if (PRS.step === 'welcome') { prsWcChoose(true); return; }
  if (PRS.step === 'saved') { prsNewPres(); return; }
  if (PRS.step === 'content') { prsFlowRun(); return; }
  const nx = PRS_FLOW[PRS_FLOW.indexOf(PRS.step) + 1];
  if (prsFlowCan(nx)) prsFlowGo(nx, 1);
}
/* the stage, from the metrics: from the first slide, or from the one the last run stopped at */
function prsFlowRun(at) {
  if (!prsFlowCan('run')) return;
  prsFlowDeck(); if (!PRS.seq.length) return;
  prsStart(at != null && at >= 0 ? at : 0, 'content');
}
/* the screen Back goes to: none from the welcome, where Esc folds the choice away and then leaves Present */
function prsFlowPrev() {
  if (!PRS.step || PRS.step === 'welcome') return null;
  if (PRS.step === 'saved' || PRS.step === 'scope') return 'welcome';
  return PRS_FLOW[PRS_FLOW.indexOf(PRS.step) - 1];
}
function prsFlowBack() {
  if (PRS.step === 'welcome' && PRS.wcOpen) { prsWcChoose(false); return; }
  const pv = prsFlowPrev(); if (!pv) { prsClose(); return; } prsFlowGo(pv, -1);
}
function prsFlowRender(quiet) {
  const main = prsQ('#prs-wz-main'), shell = prsQ('#prs-wz'); if (!main || !shell) return;
  PRS.person = prsPresenter();
  if (PRS.M) prsFlowDeck();
  shell.dataset.step = PRS.step;
  prsWzTopSync();
  let node;
  try { node = ({ welcome: prsWzWelcome, saved: prsWcSaved, scope: prsWzScope, content: prsWzContent, depth: prsWzDepth })[PRS.step](); }
  catch (e) { try { c360Err(e, 'present:flow:' + PRS.step); } catch (e2) { /* none */ } node = prsE('section', 'prs-wz-step', prsE('p', 'prs-wz-err', 'This step could not be drawn from the registers.')); }
  node.classList.add('prs-wz-pg');
  const keepY = quiet ? main.scrollTop : 0;
  if (quiet) { main.replaceChildren(node); node.classList.add('prs-wz-on', 'prs-wz-still'); main.scrollTop = keepY; }
  else {
    node.style.setProperty('--dir', String(PRS.flowDir || 1));
    [...main.children].forEach(o => { o.classList.add('prs-wz-out'); o.style.setProperty('--dir', String(PRS.flowDir || 1)); setTimeout(() => o.remove(), prsReduced() ? 0 : 260); });
    main.append(node); main.scrollTop = 0;
    requestAnimationFrame(() => { node.classList.add('prs-wz-on'); prsCounts(node); });
  }
  prsWzDockSync();
  prsFitThumbs();
}
/* a step's heading */
const prsWzHead = (n, of, t, d) => prsE('header', 'prs-wz-sh', [prsE('p', 'prs-eb prs-wq', typeof n === 'string' ? n : 'Step ' + n + ' of ' + of, { style: '--i:0' }), prsE('h2', 'prs-wq', t, { style: '--i:1' }), d ? prsE('p', 'prs-wq', d, { style: '--i:2' }) : null]);

/* ═══ 01 · SCOPE ═════════════════════════════════════════════════════════════════════════════════════════════════════════ */
function prsWzScope() {
  const sc = PRS.scope || { kind: 'acct' }, MA = PRS.MA || PRS.M, c = (MA && MA.co) || {}, nPar = prsParents().length;
  const opt = (k, title, sub, small, viz, i) => {
    const on = sc.kind === k, b = prsE('button', 'prs-wz-opt prs-wq' + (on ? ' on' : ''), [prsE('span', 'prs-wz-ov', viz), prsE('span', 'prs-wz-ok', prsCheckSvg()), prsE('b', null, title), prsE('span', 'prs-wz-os', sub), prsE('small', null, small)],
      { type: 'button', 'aria-pressed': String(on), style: '--i:' + (i + 3), 'data-k': k });
    b.addEventListener('click', () => { const was = (PRS.scope || {}).kind; prsFlowScope(k); if (k !== 'acct' && was !== k) setTimeout(() => { const d = prsQ('.prs-wz-sd'); if (d && d.scrollIntoView) d.scrollIntoView({ behavior: prsReduced() ? 'auto' : 'smooth', block: 'nearest' }); }, 60); }); return b; };
  const terrN = PRS_THEATRES.map(t => prsTerrIds(t).length).reduce((a, b) => a + b, 0);
  return prsE('section', 'prs-wz-step', [prsWzHead(1, 3, 'What are we presenting?', 'One account, a set of accounts, or a territory. A set or a territory reads each account as its own review reads it, then adds them up.'),
    prsE('div', 'prs-wz-opts prs-wz-opts3', [
      opt('acct', 'This account', MA ? MA.name : '', [c.seg, c.tier, c.subs ? prsPl(c.subs, 'sub-account') : null].filter(Boolean).join(' · ') || 'The account you are on', prsWzVizAcct(MA), 0),
      opt('multi', 'Several accounts', 'Choose from ' + nPar + ' customers', sc.kind === 'multi' && (sc.ids || []).length ? prsPl(prsScopeIds(sc).length, 'account') + ' chosen' : 'Or start from your own book', prsWzVizMulti(sc), 1),
      opt('terr', 'A territory', 'A theatre, then a region', prsPl(terrN, 'account') + ' across ' + PRS_THEATRES.length + ' theatres', prsWzVizTerr(sc), 2)]),
    sc.kind !== 'acct' ? prsWzScopeDetail() : null]);
}
/* the three pictures: the account and its sub-accounts; every customer, the chosen ones darker; every theatre, an account a dot */
function prsWzVizAcct(M) {
  const W = 260, H = 120, svg = prsSvg('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: 'prs-wz-vz', 'aria-hidden': 'true' });
  let subs = []; try { subs = isParent(state.accountId) ? subsOf(state.accountId) : []; } catch (e) { subs = []; }
  const cx = W / 2, cy = H / 2, n = Math.min(subs.length, 8);
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n, x = cx + Math.cos(a) * 84, y = cy + Math.sin(a) * 40;
    svg.append(prsSvg('line', { x1: cx, y1: cy, x2: x, y2: y, class: 'prs-wz-vl', style: '--k:' + i }), prsSvg('circle', { cx: x, cy: y, r: 9, class: 'prs-wz-vs', style: '--k:' + i }, [prsSvg('title', {}, [subs[i].name])])); }
  svg.append(prsSvg('circle', { cx, cy, r: n ? 22 : 30, class: 'prs-wz-vc' }));
  return svg;
}
function prsWzVizMulti(sc) {
  const ps = prsParents(), on = new Set(sc.kind === 'multi' ? sc.ids || [] : []), cols = 11, W = 260, H = 120, p = 22, svg = prsSvg('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: 'prs-wz-vz', 'aria-hidden': 'true' });
  const rows = Math.ceil(ps.length / cols), x0 = (W - (cols - 1) * p) / 2, y0 = (H - (rows - 1) * p) / 2;
  ps.forEach((a, i) => svg.append(prsSvg('circle', { cx: x0 + (i % cols) * p, cy: y0 + Math.floor(i / cols) * p, r: on.has(a.id) ? 8 : 6, class: on.has(a.id) ? 'prs-wz-vc' : 'prs-wz-vs', style: '--k:' + i }, [prsSvg('title', {}, [a.name])])));
  return svg;
}
function prsWzVizTerr(sc) {
  const W = 260, H = 120, svg = prsSvg('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, class: 'prs-wz-vz', 'aria-hidden': 'true' }), cw = W / PRS_THEATRES.length;
  PRS_THEATRES.forEach((t, ti) => { const n = prsTerrIds(t).length, on = sc.kind === 'terr' && sc.th === t;
    for (let i = 0; i < n; i++) svg.append(prsSvg('circle', { cx: cw * ti + cw / 2 + ((i % 2) ? 7 : -7), cy: H - 26 - Math.floor(i / 2) * 13, r: 5, class: on ? 'prs-wz-vc' : 'prs-wz-vs', style: '--k:' + (ti * 3 + i) }));
    svg.append(prsSvg('text', { x: cw * ti + cw / 2, y: H - 4, 'text-anchor': 'middle', class: 'prs-wz-vt' + (on ? ' on' : '') }, [t === 'Public Sector' ? 'Public' : t === 'Strategics' ? 'Strat.' : t])); });
  return svg;
}
/* a set's own controls, or a territory's */
function prsWzScopeDetail() {
  const sc = PRS.scope, L = PRS.loading;
  const ld = L ? prsE('div', 'prs-wz-ld', [prsE('span', 'prs-wz-dl', [prsE('i', null, null, { id: 'prs-wz-ldb', style: 'transform:scaleX(' + (L.n ? L.i / L.n : 0) + ')' })]), prsE('span', null, L.n ? 'Reading ' + (L.name || 'the registers') + ' · ' + L.i + ' of ' + L.n : 'Choose at least one account', { id: 'prs-wz-ldt' })]) : null;
  if (sc.kind === 'multi') {
    const sel = new Set(sc.ids || []), q = prsE('input', 'prs-inp prs-wz-srch', null, { type: 'text', placeholder: 'Search ' + prsParents().length + ' customers', 'aria-label': 'Search customers', autocomplete: 'off', value: PRS.wzQ || '' });
    const list = prsE('div', 'prs-wz-al', null, { role: 'listbox', 'aria-multiselectable': 'true', 'aria-label': 'Customers' });
    const fill = () => { const t = (q.value || '').trim().toLowerCase(); PRS.wzQ = q.value;
      list.replaceChildren(...prsParents().filter(a => !t || (a.name + ' ' + (a.segment || '') + ' ' + (a.vertical || '')).toLowerCase().indexOf(t) >= 0).map(a => {
        const on = sel.has(a.id), b = prsE('button', 'prs-wz-ar' + (on ? ' on' : ''), [prsE('i', 'prs-wz-cb', on ? prsCheckSvg() : null), prsE('span', null, [prsE('b', null, a.name), prsE('em', null, [a.segment, a.vertical].filter(Boolean).join(' · '))])],
          { type: 'button', role: 'option', 'aria-selected': String(on) });
        b.addEventListener('click', () => { if (on) sel.delete(a.id); else sel.add(a.id); sc.ids = [...sel]; sc.label = null; PRS.quick = null; prsFlowLoad(); });
        return b; })); };
    q.addEventListener('input', fill); fill();
    const u = prsUser(), book = u.book && u.book.length ? u.book : null;
    const mine = prsE('button', 'prs-sb', book ? 'Start from my accounts · ' + book.length : 'My accounts', { type: 'button', disabled: !book });
    mine.addEventListener('click', () => { sc.ids = book.slice(); sc.label = prsBookLabel({ name: u.name }); prsFlowLoad(); });
    const chosen = prsScopeIds(sc).map(id => IX.accounts.get(id) || { id, name: id });
    const chips = prsE('div', 'prs-wz-chips', chosen.map(a => { const x = prsE('button', 'prs-wz-chip', [prsE('span', null, a.name), prsE('i', null, '×')], { type: 'button', 'aria-label': 'Remove ' + a.name });
      x.addEventListener('click', () => { sc.ids = (sc.ids || []).filter(y => y !== a.id); sc.label = null; prsFlowLoad(); }); return x; }));
    return prsE('div', 'prs-wz-sd prs-wq', [prsE('div', 'prs-wz-sdl', [q, list]), prsE('div', 'prs-wz-sdr', [prsE('p', 'prs-eb', chosen.length ? prsPl(chosen.length, 'account') + ' in this presentation' : 'No account chosen yet'), chips, prsE('div', 'prs-wz-sda', [mine]),
      !book ? prsE('p', 'prs-wz-note', u.name + (u.src === 'sample' ? ' is a sample person, with' : ' has') + ' no accounts in the team register, so there is no book to start from.') : null, ld])], { style: '--i:6' });
  }
  const th = sc.th || 'EMEA', rgs = prsTerrRegions(th);
  const ths = prsE('div', 'prs-wz-th', PRS_THEATRES.map(t => { const n = prsTerrIds(t).length, on = t === th;
    const b = prsE('button', 'prs-wz-tt' + (on ? ' on' : ''), [prsE('b', null, t), prsE('span', null, prsPl(n, 'account')), prsE('em', null, prsPl(prsTerrRegions(t).length, 'region'))], { type: 'button', 'aria-pressed': String(on), disabled: !n });
    b.addEventListener('click', () => { if (on) return; sc.th = t; sc.rg = null; prsFlowLoad(); }); return b; }));
  const rr = prsE('div', 'prs-wz-chips', [['', 'All of ' + th, prsTerrIds(th).length]].concat(rgs.map(r => [r.k, r.k, r.n])).map(([k, l, n]) => {
    const on = (sc.rg || '') === k, b = prsE('button', 'prs-wz-rgc' + (on ? ' on' : ''), [prsE('span', null, l), prsE('em', null, String(n))], { type: 'button', 'aria-pressed': String(on) });
    b.addEventListener('click', () => { if (on) return; sc.rg = k || null; prsFlowLoad(); }); return b; }));
  return prsE('div', 'prs-wz-sd prs-wz-sdt prs-wq', [prsE('p', 'prs-eb', 'Theatre'), ths, prsE('p', 'prs-eb', 'Region'), rr, prsE('p', 'prs-wz-note', 'The registers hold theatre and region; district is not in them yet.'), ld], { style: '--i:6' });
}
function prsFlowScope(k) {
  const sc0 = PRS.scope || { kind: 'acct' }; if (sc0.kind === k) return;
  const acc = IX.accounts.get(state.accountId) || {}, u = prsUser();
  if (k === 'acct') PRS.scope = { kind: 'acct' };
  else if (k === 'multi') PRS.scope = { kind: 'multi', ids: u.book && u.book.length ? u.book.slice() : [state.accountId], label: u.book && u.book.length ? prsBookLabel({ name: u.name }) : null };
  else PRS.scope = { kind: 'terr', th: PRS_THEATRES.indexOf(acc.theatre) >= 0 ? acc.theatre : 'EMEA', rg: null };
  prsFlowLoad();
}
/* one account is read at once; a set or a territory account by account, the dock showing each arrive */
function prsFlowLoad(done) {
  const sc = PRS.scope;
  if (sc.kind === 'acct') {
    PRS.portTok = (PRS.portTok || 0) + 1; PRS.loading = null;
    if (!PRS.M || PRS.M.port) { PRS.M = PRS.MA || null; PRS.mkey = PRS.M ? PRS.mkey : ''; if (!PRS.M) prsEnsure(); PRS.cache.clear(); }
    prsFlowSync(); if (done) done(); return;
  }
  const ids = prsScopeIds(sc);
  PRS.M = null; PRS.cache.clear(); PRS.loading = { i: 0, n: ids.length, name: '' };
  prsFlowSync();
  if (!ids.length) { PRS.portTok = (PRS.portTok || 0) + 1; return; }
  prsPortLoad(sc, (i, n, name) => { if (PRS.scope !== sc) return; PRS.loading = { i, n, name }; prsWzLoadTick(); },
    M => { if (PRS.scope !== sc) return; PRS.loading = null; PRS.M = M; PRS.mkey = 'port|' + ids.join(','); PRS.cache.clear(); prsFlowSync(); if (done) done(); });
}
function prsWzLoadTick() {
  const L = PRS.loading; if (!L) return;
  [['#prs-wz-ldb', '#prs-wz-ldt'], ['#prs-wz-dlb', '#prs-wz-dlt']].forEach(([b, t], i) => { const bb = prsQ(b), tt = prsQ(t); if (bb) bb.style.transform = 'scaleX(' + (L.n ? L.i / L.n : 0) + ')';
    if (tt) tt.textContent = i ? L.i + ' of ' + prsPl(L.n, 'account') : 'Reading ' + (L.name || 'the registers') + ' · ' + L.i + ' of ' + L.n; });
}

/* ═══ 03 · METRICS ═══════════════════════════════════════════════════════════════════════════════════════════════════════ */
function prsWzContent() {
  const M = PRS.M, port = !!(M && M.port);
  const head = prsWzHead(3, 3, 'Which metrics?', 'Choose whole areas, or only the metrics you want inside them. A metric outside your role can be requested. Then start the presentation.');
  if (!M) return prsE('section', 'prs-wz-step', [head, prsE('div', 'prs-wz-wait prs-wq', [prsE('span', 'prs-wz-dl', [prsE('i', null, null, { id: 'prs-wz-ldb', style: 'transform:scaleX(' + (PRS.loading && PRS.loading.n ? PRS.loading.i / PRS.loading.n : 0) + ')' })]), prsE('p', null, 'Reading the registers for this scope…', { id: 'prs-wz-ldt' })], { style: '--i:3' })]);
  const all = new Set(prsAreas().flatMap(c => c.ids)), deck = prsDeck(M, PRS.role, 'internal', all), stOf = id => (deck.find(d => d.ex.id === id) || {}).st;
  /* the opening: the cover and the company always play; What moved and Account health are a choice (one account) */
  const fixed = (t, d) => prsE('span', 'prs-wz-op prs-wz-op-f', [prsE('i', 'prs-wz-cb', prsCheckSvg()), prsE('span', null, [prsE('b', null, t), d ? prsE('em', null, d) : null])], { title: 'Always in the presentation' });
  const xtra = (id, t, d) => { const on = PRS.extra.has(id), ok = stOf(id) !== 'none';
    const b = prsE('button', 'prs-wz-op' + (on && ok ? ' on' : ''), [prsE('i', 'prs-wz-cb', on && ok ? prsCheckSvg() : null), prsE('span', null, [prsE('b', null, t), prsE('em', null, ok ? d : 'Nothing on record')])], { type: 'button', 'aria-pressed': String(on && ok), disabled: !ok });
    b.addEventListener('click', () => { if (on) PRS.extra.delete(id); else PRS.extra.add(id); PRS.quick = null; prsFlowSync(); }); return b; };
  const opening = prsE('div', 'prs-wz-open prs-wq', [prsE('p', 'prs-eb', port ? 'Always in it' : 'Opening'), fixed('Cover', 'with the agenda'), port ? fixed('The portfolio', 'where the book sits, what needs a look') : fixed('The company', 'and the account'),
    port ? null : xtra('since', 'What moved', 'the last two weeks'), port ? null : xtra('health', 'Account health', 'six dimensions')], { style: '--i:3' });
  const cards = prsAreas().map((C, ci) => {
    const avail = C.ids.filter(id => prsTabAccess({ role: PRS.role }, id).ok && stOf(id) !== 'none'), on = avail.filter(id => PRS.pick.has(id)), every = avail.length && on.length === avail.length;
    const allB = prsE('button', 'prs-wz-all' + (every ? ' on' : ''), [prsE('i', 'prs-wz-cb', every ? prsCheckSvg() : null), prsE('span', null, 'All')], { type: 'button', 'aria-pressed': String(!!every), disabled: !avail.length, 'aria-label': 'All of ' + C.n });
    allB.addEventListener('click', () => { avail.forEach(id => { if (every) PRS.pick.delete(id); else PRS.pick.add(id); }); PRS.quick = null; prsFlowSync(); });
    const rows = C.ids.map(id => {
      const A = prsTabAccess({ role: PRS.role }, id), ex = prsExOf(id), nm = PRS_TABN[id];
      if (!A.ok) {
        const row = prsE('div', 'prs-wz-m prs-wz-m-lk', [prsLockSvg(), prsE('span', null, [prsE('b', null, nm), prsE('em', null, A.st === 'pending' ? 'Requested' : String(A.why || '').replace(/^Outside your profile: /, 'Needs '))])]);
        const act = prsE('button', 'prs-wz-tb', A.st === 'pending' ? 'Simulate approval' : 'Request', { type: 'button', 'aria-label': (A.st === 'pending' ? 'Simulate approval of ' : 'Request access to ') + nm });
        act.addEventListener('click', () => { if (A.st === 'pending') prsApprove(ex, row); else prsAsk(ex, act); }); row.append(act); return row; }
      if (stOf(id) === 'none') return prsE('div', 'prs-wz-m prs-wz-m-na', [prsE('i', 'prs-wz-cb'), prsE('span', null, [prsE('b', null, nm), prsE('em', null, 'Nothing on record')])]);
      const F = prsWzFig(id, M), sel = PRS.pick.has(id);
      const b = prsE('button', 'prs-wz-m' + (sel ? ' on' : '') + (PRS.unlocked === id ? ' prs-unl' : ''), [prsE('i', 'prs-wz-cb', sel ? prsCheckSvg() : null), prsE('span', null, [prsE('b', null, nm), prsE('em', null, F ? F.cap : '')]), prsE('strong', null, F ? F.t + (F.u ? ' ' + F.u : '') : '')],
        { type: 'button', role: 'checkbox', 'aria-checked': String(sel) });
      b.addEventListener('click', () => { if (sel) PRS.pick.delete(id); else PRS.pick.add(id); PRS.quick = null; prsFlowSync(); });
      return b; });
    const nLk = C.ids.filter(id => !prsTabAccess({ role: PRS.role }, id).ok).length;
    return prsE('div', 'prs-wz-ac prs-wq' + (on.length ? ' on' : ''), [prsE('header', null, [prsE('i', null, String(C.i).padStart(2, '0')), prsE('b', null, C.n), allB]), prsE('div', 'prs-wz-ml', rows),
      prsE('footer', null, on.length ? on.length + ' of ' + C.ids.length + ' in the presentation' + (nLk ? ' · ' + nLk + ' on request' : '') : 'Not in the presentation')], { style: '--i:' + (ci + 4) });
  });
  return prsE('section', 'prs-wz-step', [head, opening, prsE('div', 'prs-wz-cards', cards)]);
}

/* ═══ 02 · DEPTH ═════════════════════════════════════════════════════════════════════════════════════════════════════════ */
/* the deck as a strip of frames: an area's summary slide solid, a metric's slide in outline, grouped by chapter */
function prsWzFilm(seq) {
  const groups = []; seq.forEach(d => { const k = PRS_CHOF[d.ex.id] || 'end'; let g = groups[groups.length - 1]; if (!g || g.k !== k) { g = { k, ds: [] }; groups.push(g); } g.ds.push(d); });
  let j = 0;
  return prsE('div', 'prs-wz-strip', groups.map(g => { const C = PRS_CH.find(c => c.k === g.k);
    return prsE('div', 'prs-wz-sg', [prsE('div', 'prs-wz-sgf', g.ds.map(d => prsE('i', d.ex.kind === 'chapter' ? 'ch' : d.ex.fixed ? 'fx' : null, null, { style: '--j:' + (j++), title: PRS_TABN[d.ex.id] || d.ex.name }))), prsE('span', null, C ? C.n : 'Close')]); }));
}
/* three real slides of the deck, fanned: the area slides of the brief, or an area's summary and its first metrics. R5-92: both fans
   move ("one slide per area is not animated"): they deal out of a stack as the step arrives, and open under the pointer, the chosen
   one too (it used to sit open already, so only the other answered) */
function prsWzFan(seq, depth) {
  const ch = seq.filter(d => d.ex.kind === 'chapter'), first = ch[0] ? seq.indexOf(ch[0]) : -1;
  const pick = depth === 'full' && first >= 0 ? seq.slice(first, first + 3) : ch.slice(0, 3);
  if (!pick.length) return null;
  return prsE('div', 'prs-wz-fan', pick.map((d, i) => { const f = i - (pick.length - 1) / 2, th = prsE('span', 'prs-th', prsThumbNode(d, seq.indexOf(d) + 1, seq.length).cloneNode(true)); prsObs(th);   /* a copy: the same slide can sit in both fans */
    return prsE('span', 'prs-wz-fc', th, { style: '--f:' + f + ';--k:' + i + ';z-index:' + (10 - Math.abs(Math.round(f * 2))) }); }));
}
function prsWzDepth() {
  const M = PRS.M, port = !!(M && M.port), sB = prsFlowSeq('brief'), sF = prsFlowSeq('full');
  const card = (k, t, d, seq, i) => { const on = PRS.depth === k;
    const b = prsE('button', 'prs-wz-opt prs-wz-dp prs-wq' + (on ? ' on' : ''), [prsE('span', 'prs-wz-ok', prsCheckSvg()), prsE('span', 'prs-wz-ov prs-wz-ovd', [prsWzFan(seq, k), prsWzFilm(seq)]), prsE('b', null, t), prsE('span', 'prs-wz-os', d),
      prsE('small', null, prsLen(seq.length))], { type: 'button', 'aria-pressed': String(on), style: '--i:' + (i + 3), 'data-k': k });
    b.addEventListener('click', () => { if (PRS.depth === k) return; PRS.depth = k; PRS.quick = null; prsFlowSync(); }); return b; };
  return prsE('section', 'prs-wz-step', [prsWzHead(2, 3, 'How deep should it go?', port ? 'The same areas either way. The brief keeps each area to one slide; the full review gives every metric its own slide, account by account.' : 'The same areas either way. The brief keeps each area to one slide; the full review gives every metric its own.'),
    prsE('div', 'prs-wz-opts prs-wz-opts2', [
      card('brief', 'One slide per area', port ? 'The brief. Each area in a single slide, each of its metrics split by account. For leadership and the board.' : 'The brief. Each area in a single slide, its metrics side by side with the figure each tab leads with. For leadership and the board.', sB, 0),
      card('full', 'One slide per metric', port ? 'The full review. Each area opens with its summary, then a slide for every metric you chose: who carries it, account by account.' : 'The full review. Each area opens with its summary, then a slide for every metric you chose, in Sentinel’s own order.', sF, 1)])]);
}

/* ═══ THE GEAR: demo controls (not in the product) ══════════════════════════════════════════════════════════════════════════ */
function prsDemoOpen(trigger) {
  if (PRS.layer && PRS.layer.type === 'demo') { prsLayerClose(); return; }
  trigger = trigger || prsQ('#prs-wc-me'); if (!trigger) return;
  const el = prsE('div', 'prs-pop prs-lyr prs-wz-demo', null, { role: 'dialog', 'aria-label': 'Demo controls' });
  const fill = () => {
    const u = prsUser(), self = u.src === 'self', q = PRS.demoQ || '';
    const people = [Object.assign({}, PRS_ME)].concat(prsPeople().filter(p => p.pk && p.src === 'team').slice(0, 12), PRS_SAMPLE.map(s => ({ id: 'S:' + s.name, name: s.name, role: s.role, pk: s.pk, src: 'sample' })));
    const inp = prsE('input', 'prs-inp', null, { type: 'text', placeholder: 'Find a person', 'aria-label': 'Find a person to sign in as', autocomplete: 'off', value: q });
    const list = prsE('div', 'prs-wz-dpl', null, { role: 'listbox', 'aria-label': 'Sign in as' });
    const rows = () => { const t = (PRS.demoQ || '').trim().toLowerCase();
      list.replaceChildren(...people.filter(p => !t || (p.name + ' ' + p.role).toLowerCase().indexOf(t) >= 0).map(p => {
        const on = u.id === p.id, b = prsE('button', 'prs-pr' + (on ? ' sel' : ''), [prsAv(p), prsE('span', 'prs-pr-n', [prsE('b', null, p.name + (p.src === 'self' ? ' · you' : '')), prsE('i', null, p.src === 'self' ? 'Data & Analytics · any role below' : p.role + (p.src === 'sample' ? ' · sample' : ' · account team'))]), on ? prsE('span', 'prs-pr-c', prsCheckSvg()) : null],
          { type: 'button', role: 'option', 'aria-selected': String(on) });
        b.addEventListener('click', () => { prsSignIn(p); fill(); }); return b; })); };
    inp.addEventListener('input', () => { PRS.demoQ = inp.value; rows(); }); rows();
    const grid = prsE('div', 'prs-wz-drg', PRS_TEAMS.map(T => prsE('div', 'prs-wz-drt', [prsE('span', 'prs-wz-drn', [prsTeamGlyph(T.k), T.n])].concat(T.roles.map(R => {
      const n = prsAcc(R.k).filter(a => a.st === 'yours').length, of = prsAcc(R.k).length, on = R.k === PRS.role;
      const b = prsE('button', 'prs-wz-drr' + (on ? ' on' : ''), [prsE('b', null, R.n), prsE('em', null, n + '/' + of)], { type: 'button', 'aria-pressed': String(on), disabled: !self && !on ? true : null, title: self ? 'Present as ' + T.n + ' · ' + R.n : 'Signed in as ' + u.name + ': the role comes from their profile' });
      b.addEventListener('click', () => { prsFlowRole(R.k); fill(); }); return b; })))));
    const reset = prsE('button', 'prs-tb2', 'Reset to Ankur Pansara · ' + prsRole(PRS.detected).n, { type: 'button' });
    reset.addEventListener('click', () => { PRS.user = Object.assign({}, PRS_ME); prsFlowRole(PRS.detected); fill(); });
    el.replaceChildren(prsE('header', 'prs-wz-dh', [prsGearSvg(), prsE('b', null, 'Demo controls'), prsE('em', null, 'Not in the product')]),
      prsE('p', 'prs-wz-dt', 'In Sentinel your profile comes from sign-in and no one switches it. These controls exist so the prototype can show what each person would see.'),
      prsE('p', 'prs-eb', 'Signed in as'), inp, list, prsE('p', 'prs-eb', self ? 'Role · ' + prsRole(PRS.role).full : 'Role · from ' + u.name.split(' ')[0] + '’s profile'), grid, prsE('div', 'prs-pop-f', [reset]));
    if (document.activeElement === document.body || !el.contains(document.activeElement)) { /* focus stays where it was */ }
  };
  fill();
  prsLayerOpen({ type: 'demo', el, trigger, place: () => prsPlace(el, trigger, 620), focus: () => { const f = el.querySelector('input'); if (f) f.focus(); } });
}

