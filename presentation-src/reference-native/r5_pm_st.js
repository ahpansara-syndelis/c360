/* ══ Round 5 (R5-87, draft) · Present: the studio ═══════════════════════════════════════════════════════════════════════════
   One screen to compose a review, in the order a person thinks it: who is presenting (a team, a role, a person), what it covers
   (this account, several accounts, or a territory), and which prebuilt review; the deck it makes is drawn live beside it, chapter
   by chapter, with what the profile opens. Build your own and customer-ready reviews are Phase 2. ══ */

/* ── People: the team register's, read as the persona that holds each role, and the sample directory for the rest ───────── */
function prsPersonsFor(role) {
  const by = new Map();
  (D.team || []).forEach(t => { if (PRS_RMAP[t.role] !== role || by.has(t.name)) return; by.set(t.name, { id: 'T:' + t.name.toLowerCase(), name: t.name, role: t.role, pk: role, src: 'team' }); });
  const list = [...by.values()].map(p => Object.assign(p, { book: prsBookOf(p.name) })).sort((a, b) => b.book.length - a.book.length || a.name.localeCompare(b.name));
  PRS_SAMPLE.filter(s => s.pk === role).forEach(s => list.push({ id: 'S:' + s.name, name: s.name, role: s.role, pk: s.pk, src: 'sample', book: [] }));
  return list;
}
/* the label of a person's own accounts: the first name, or the whole name when another person in the register shares it */
function prsBookLabel(p) {
  const f = p.name.split(' ')[0], dup = new Set((D.team || []).map(t => t.name).filter(n => n.split(' ')[0] === f)).size > 1;
  return (dup ? p.name : f) + '’s accounts';
}
function prsDefaultPerson(role) {
  const list = prsPersonsFor(role), here = new Set((forAccount('team', state.accountId) || []).map(t => t.name));
  return list.find(p => here.has(p.name)) || list[0] || null;
}

/* ── The studio ───────────────────────────────────────────────────────────────────────────────────────────────────────── */
function prsStudio() {
  if (typeof prsFlow === 'function') { prsFlow(PRS.step || 'welcome'); return; }   /* R5-88: the guided setup (r5_pm_wz.js) */
  const root = PRS.root, view = PRS.view; if (!root || !view) return;
  prsLayerClose(true);
  PRS.mode = 'home'; PRS.grid = false; PRS.notes = false; root.dataset.mode = 'home'; view.textContent = '';
  if (!PRS.recipe || !PRS_REV.find(r => r.id === PRS.recipe)) { PRS.recipe = prsRevFor(PRS.role).id; PRS.depth = prsRevOf(PRS.recipe).depth; }
  if (!PRS.person || PRS.person.pk !== PRS.role) PRS.person = prsDefaultPerson(PRS.role);
  if (!PRS.scope) PRS.scope = { kind: 'acct' };
  const close = prsE('button', 'prs-x', [prsE('span', null, 'Close'), prsE('kbd', null, 'Esc')], { type: 'button', 'aria-label': 'Close Present' }); close.addEventListener('click', prsClose);
  const top = prsE('div', 'prs-top prs-st-top', [prsE('div', 'prs-top-l', [prsLockup('prs-mk2-t', false), prsE('i', 'prs-st-sep'), prsE('span', 'prs-st-ttl', 'Review studio')]),
    prsE('div', 'prs-top-r', [prsShareBadge(), prsE('span', 'prs-st-by', ['by ', prsE('b', null, 'Data & Analytics')]), close])]);
  const left = prsE('aside', 'prs-st-l', null, { id: 'prs-st-l', 'aria-label': 'Compose the review' });
  const right = prsE('section', 'prs-st-r', null, { id: 'prs-st-r', 'aria-live': 'polite' });
  const stEl = prsE('div', 'prs-st prs-st-in', [top, prsE('div', 'prs-st-b', [left, right])]);
  view.append(stEl); setTimeout(() => stEl.classList.remove('prs-st-in'), 2200);   /* the entrance plays once; later changes redraw quietly */
  prsStudioLeft(); prsStudioScope(true);
}
/* the left column: three steps, then what is coming */
function prsStudioLeft() {
  const host = prsQ('#prs-st-l'); if (!host) return;
  const role = prsRole(PRS.role), p = PRS.person, step = (n, t, kids, i) => prsE('div', 'prs-st-step prs-r', [prsE('p', 'prs-st-k', [prsE('i', null, n), t])].concat(kids), { style: '--i:' + i });
  /* 01 · who */
  const pz = prsE('button', 'prs-st-pz', [prsE('span', 'prs-st-g', prsTeamGlyph(role.team)), prsE('span', 'prs-st-pn', [prsE('b', null, role.tn + ' · ' + role.n), prsE('i', null, role.k === PRS.detected ? 'Your profile' : 'Previewing this role')]), prsChev()],
    { type: 'button', id: 'prs-pz', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', title: 'Choose the team and the role (P)' });
  pz.addEventListener('click', () => prsPersonaMenu(pz));
  const who = prsE('button', 'prs-st-pp', [p ? prsAv(p) : null, prsE('span', 'prs-st-pn', [prsE('b', null, p ? p.name : 'No one in this role'), prsE('i', null, p ? p.role + (p.src === 'sample' ? ' · sample' : p.book.length ? ' · ' + prsPl(p.book.length, 'account') : '') : '—')]), prsChev()],
    { type: 'button', id: 'prs-who', 'aria-haspopup': 'listbox', title: 'Choose the person presenting' });
  who.addEventListener('click', () => prsPersonPick(who));
  /* 02 · what it covers */
  const sc = PRS.scope, seg = prsE('div', 'prs-seg-c prs-seg-3 prs-st-seg', [['acct', 'This account'], ['multi', 'Accounts'], ['terr', 'Territory']].map(([k, l]) => {
    const b = prsE('button', null, l, { type: 'button', 'aria-pressed': String(sc.kind === k) }); b.addEventListener('click', () => prsSetScope(k)); return b; }), { role: 'group', 'aria-label': 'What the review covers' });
  const detail = prsE('div', 'prs-st-sd', null, { id: 'prs-st-sd' });
  /* 03 · the review */
  const port = sc.kind !== 'acct', revs = prsE('div', 'prs-st-revs', PRS_REV.map(r => {
    const mine = r.roles.indexOf(PRS.role) >= 0, on = r.id === PRS.recipe;
    const b = prsE('button', 'prs-st-rv' + (on ? ' on' : ''), [prsE('span', 'prs-st-rvh', [prsE('b', null, r.n), mine ? prsE('em', null, 'For your role') : null]), prsE('span', 'prs-st-rvd', r.d), prsE('span', 'prs-st-rvm', null, { 'data-rv': r.id })],
      { type: 'button', 'aria-pressed': String(on), 'data-id': r.id });
    b.addEventListener('click', () => { PRS.recipe = r.id; PRS.depth = r.depth; prsStudioLeft(); prsStudioSync(); });
    return b; }));
  const dep = prsE('div', 'prs-seg-c prs-st-seg' + (port ? ' prs-off' : ''), [['brief', 'One slide per area'], ['full', 'Every tab']].map(([k, l]) => {
    const b = prsE('button', null, l, { type: 'button', 'aria-pressed': String((port ? 'brief' : PRS.depth) === k), disabled: port }); b.addEventListener('click', () => { PRS.depth = k; prsStudioLeft(); prsStudioSync(); }); return b; }), { role: 'group', 'aria-label': 'Depth' });
  const soon = prsE('div', 'prs-st-soon prs-r', [prsE('p', 'prs-st-k', [prsE('i', null, '·'), 'Phase 2']),
    prsE('div', 'prs-st-sn', [prsE('span', null, [prsE('b', null, 'Build your own'), prsE('i', null, 'Coming soon')]), prsE('span', null, [prsE('b', null, 'Customer-ready reviews'), prsE('i', null, 'Coming soon')])])], { style: '--i:4' });
  host.replaceChildren(step('01', 'Who is presenting', [pz, who], 0), step('02', 'What it covers', [seg, detail], 1),
    step('03', 'The review', [revs, prsE('div', 'prs-st-dep', [prsE('span', null, 'Depth'), dep]), port ? prsE('p', 'prs-st-note', 'A portfolio plays one slide per area, with its accounts.') : null], 2), soon);
  prsStudioScopeDetail();
}
/* the scope's own controls: an account card, a set of accounts, or a theatre and its regions */
function prsStudioScopeDetail() {
  const host = prsQ('#prs-st-sd'); if (!host) return;
  const sc = PRS.scope, acc = IX.accounts.get(state.accountId) || {};
  if (sc.kind === 'acct') {
    let subs = 0; try { subs = isParent(state.accountId) ? subsOf(state.accountId).length : 0; } catch (e) { subs = 0; }
    host.replaceChildren(prsE('div', 'prs-st-ac', [prsE('b', null, acc.name || state.accountId), prsE('i', null, [acc.segment, acc.tier, subs ? prsPl(subs, 'sub-account') : null].filter(Boolean).join(' · '))]));
    return;
  }
  if (sc.kind === 'multi') {
    const ids = sc.ids || [], chips = prsE('div', 'prs-st-chips', ids.map(id => { const a = IX.accounts.get(id) || {};
      const x = prsE('button', 'prs-st-chip', [prsE('span', null, a.name || id), prsE('i', null, '×')], { type: 'button', 'aria-label': 'Remove ' + (a.name || id) });
      x.addEventListener('click', () => { sc.ids = ids.filter(y => y !== id); sc.label = null; prsStudioScope(); }); return x; }));
    const add = prsE('button', 'prs-sb2', 'Add accounts', { type: 'button' }); add.addEventListener('click', () => prsAcctPick(add));
    const book = PRS.person && PRS.person.book && PRS.person.book.length ? PRS.person.book : null;
    const mine = prsE('button', 'prs-sb2', book ? 'My accounts · ' + book.length : 'My accounts', { type: 'button', disabled: !book, title: book ? 'The accounts the team register names ' + PRS.person.name + ' on' : 'A sample person has no accounts in the team register' });
    mine.addEventListener('click', () => { sc.ids = book.slice(); sc.label = prsBookLabel(PRS.person); prsStudioScope(); });
    host.replaceChildren(ids.length ? chips : prsE('p', 'prs-st-note', book ? 'Choose the accounts, or start from the person’s own.' : 'Choose the accounts.'), prsE('div', 'prs-st-acts', [mine, add]),
      !book && PRS.person ? prsE('p', 'prs-st-note', PRS.person.name + (PRS.person.src === 'sample' ? ' is a sample person, with no accounts in the team register.' : ' has no accounts in the team register.')) : null);
    return;
  }
  const th = sc.th || 'EMEA', ths = prsE('div', 'prs-st-chips', PRS_THEATRES.map(t => { const n = prsTerrIds(t).length;
    const b = prsE('button', 'prs-st-chip prs-st-t' + (t === th ? ' on' : ''), [prsE('span', null, t), prsE('em', null, String(n))], { type: 'button', 'aria-pressed': String(t === th), disabled: !n });
    b.addEventListener('click', () => { sc.th = t; sc.rg = null; prsStudioScope(); }); return b; }));
  const rgs = prsTerrRegions(th), rr = prsE('div', 'prs-st-chips prs-st-rgs', [prsE('button', 'prs-st-chip' + (!sc.rg ? ' on' : ''), [prsE('span', null, 'All of ' + th)], { type: 'button', 'aria-pressed': String(!sc.rg) })]
    .concat(rgs.map(r => prsE('button', 'prs-st-chip' + (sc.rg === r.k ? ' on' : ''), [prsE('span', null, r.k), prsE('em', null, String(r.n))], { type: 'button', 'aria-pressed': String(sc.rg === r.k), 'data-rg': r.k }))));
  rr.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { sc.rg = b.dataset.rg || null; prsStudioScope(); }));
  host.replaceChildren(prsE('p', 'prs-st-sub', 'Theatre'), ths, prsE('p', 'prs-st-sub', 'Region'), rr, prsE('p', 'prs-st-note', 'District is not in the registers yet; theatre and region are.'));
}
function prsSetScope(k) {
  const sc = PRS.scope; if (sc.kind === k) return;
  if (k === 'acct') PRS.scope = { kind: 'acct' };
  else if (k === 'multi') PRS.scope = { kind: 'multi', ids: sc.kind === 'multi' ? sc.ids : (PRS.person && PRS.person.book.length ? PRS.person.book.slice() : [state.accountId]), label: PRS.person && PRS.person.book.length ? prsBookLabel(PRS.person) : null };
  else PRS.scope = { kind: 'terr', th: (IX.accounts.get(state.accountId) || {}).theatre && PRS_THEATRES.indexOf((IX.accounts.get(state.accountId) || {}).theatre) >= 0 ? IX.accounts.get(state.accountId).theatre : 'EMEA', rg: null };
  prsStudioLeft(); prsStudioScope();
}
/* the scope changed: one account is read at once; a portfolio is read account by account, and the preview shows each arrive */
function prsStudioScope(first) {
  prsStudioScopeDetail();
  const sc = PRS.scope;
  if (sc.kind === 'acct') {
    PRS.portTok = (PRS.portTok || 0) + 1;
    if (!PRS.M || PRS.M.port) { PRS.M = null; PRS.mkey = ''; PRS.cache.clear(); prsEnsure(); }
    prsStudioLeft(); prsStudioSync(first); return;
  }
  const ids = prsScopeIds(sc), host = prsQ('#prs-st-r');
  if (!ids.length) { PRS.M = null; host.replaceChildren(prsE('div', 'prs-st-empty', [prsE('p', 'prs-eb', 'Nothing to read'), prsE('h2', null, 'Choose at least one account.')])); return; }
  const list = prsE('ol', 'prs-st-ld-l'), bar = prsE('i', 'prs-st-ld-b'), cnt = prsE('b', null, '0');
  host.replaceChildren(prsE('div', 'prs-st-ld', [prsE('p', 'prs-eb', 'Reading the registers'), prsE('h2', null, [cnt, ' of ' + prsPl(ids.length, 'account')]), prsE('div', 'prs-st-ld-t', bar), list]));
  prsPortLoad(sc, (i, n, name) => { cnt.textContent = String(i); bar.style.transform = 'scaleX(' + (i / n) + ')'; list.append(prsE('li', null, [prsE('i', null, prsCheckSvg()), name])); if (list.children.length > 9) list.firstChild.remove(); },
    M => { if (PRS.scope !== sc) return; PRS.M = M; PRS.mkey = 'port|' + ids.join(','); PRS.cache.clear(); PRS.depth = 'brief'; prsStudioLeft(); prsStudioSync(true); });
}
/* the preview: the review as it will play, live */
function prsStudioSync(first) {
  if (PRS.mode !== 'home' || !PRS.M) return;
  const host = prsQ('#prs-st-r'); if (!host) return;
  prsApplyRev();
  PRS.deck = prsDeck(PRS.M, PRS.role, 'internal'); PRS.seq = prsPlays(PRS.deck);
  const M = PRS.M, rev = prsRevOf(PRS.recipe), role = prsRole(PRS.role), N = PRS.seq.length, port = !!M.port;
  /* each review's own length, for this persona and scope */
  prsQ('#prs-st-l') && prsQ('#prs-st-l').querySelectorAll('[data-rv]').forEach(el => { const r = prsRevOf(el.dataset.rv), ids = prsRevIds(r, port ? 'brief' : (r.id === PRS.recipe ? PRS.depth : r.depth), port);
    const n = prsPlays(prsDeck(M, PRS.role, 'internal', new Set(ids)), ids).length; el.textContent = n + ' slides · about ' + prsMinutes(Math.max(0, n - 2)) + ' min'; });
  const go = prsE('button', 'prs-pb prs-pb-big', [prsE('span', null, 'Present'), prsE('i', null, '▸')], { type: 'button', disabled: !N, id: 'prs-st-go' });
  go.addEventListener('click', () => prsStart(0, 'home'));
  const pdf = prsE('button', 'prs-sb', [prsE('span', null, 'Download PDF')], { type: 'button', disabled: !N }); pdf.addEventListener('click', () => prsPdf());
  const sh = prsE('button', 'prs-sb', 'Share', { type: 'button', disabled: !N }); sh.addEventListener('click', () => prsShareOpen(PRS.seq.filter(d => !d.ex.fixed).map(d => d.ex.id), sh));
  /* the art behind the title: the estate, a mark an array; or the portfolio's accounts */
  let art = null;
  if (port) { const c = typeof prsPtCover === 'function' ? prsPtCover(M, { role: PRS.role, has: prsRole(PRS.role).has }) : null; if (c) art = prsE('div', 'prs-st-art', c); }   /* R5-92: the portfolio's mosaic */
  else if (M.fleet && M.fleet.seq) { const col = { ok: '#E6E1D8', eol: 'rgba(235,180,52,.7)', lapsed: 'rgba(219,68,75,.7)' }, n = Math.min(M.fleet.seq.length, 1400), g = prsPack(n, 620, 360, 4, 16, .25);
    art = prsE('div', 'prs-st-art', prsField(M.fleet.seq.slice(0, n).map(k => ({ g: 'a', c: col[k] || col.ok })), { cols: g.cols, size: g.size, gap: g.gap, r: Math.max(1, g.size * .24), groups: ['a'], label: '' })); }
  const head = prsE('div', 'prs-st-h prs-r', [prsE('p', 'prs-eb', (PRS.person ? PRS.person.name + ' · ' : '') + role.tn + ' · ' + role.n + ' presents'), prsE('h1', null, M.name),
    prsE('p', 'prs-st-m', [prsE('b', null, rev.n), ' · ' + N + ' slides · about ' + prsMinutes(Math.max(0, N - 2)) + ' min · Internal · Registers as of ' + prsDay(M.T, true)]), prsE('div', 'prs-st-a', [go, pdf, sh])], { style: '--i:0' });
  /* the film, chapter by chapter */
  const groups = []; PRS.seq.forEach((d, i) => { const k = PRS_CHOF[d.ex.id] || 'end'; let g = groups[groups.length - 1]; if (!g || g.k !== k) { g = { k, ds: [] }; groups.push(g); } g.ds.push({ d, i }); });
  const film = prsE('div', 'prs-st-film prs-r', groups.map(g => { const C = PRS_CH.find(c => c.k === g.k);
    return prsE('div', 'prs-st-fg', [prsE('p', 'prs-st-fh', C ? [prsE('i', null, String(C.i).padStart(2, '0')), C.n, prsE('em', null, String(g.ds.length))] : [prsE('i', null, '··'), 'Close']),
      prsE('div', 'prs-st-fr', g.ds.map(({ d, i }) => { const th = prsE('span', 'prs-th', prsThumbNode(d, i + 1, N)), t = prsE('button', 'prs-st-fm', [th, prsE('span', 'prs-st-fl', [prsE('b', null, String(i + 1).padStart(2, '0')), ' ' + (d.ex.id === 'ov' && port ? 'Portfolio' : PRS_TABN[d.ex.id] || d.ex.name)])], { type: 'button', 'aria-label': 'Present from slide ' + (i + 1), style: '--j:' + i });
        t.addEventListener('click', () => prsStart(i, 'home'));
        prsObs(th); return t; }))]); }), { style: '--i:1' });
  /* what the persona opens, tab by tab, and the way to ask for the rest */
  const acc = prsE('div', 'prs-st-acc prs-r', [prsE('p', 'prs-eb', 'What ' + role.n.toLowerCase() + ' opens'), prsE('div', 'prs-st-ag', PRS_CH.filter(c => c.k !== 'ov').map(C => prsE('div', 'prs-st-agc', [prsE('b', null, C.n),
    prsE('div', 'prs-st-agt', C.ids.map(id => { const a = prsTabAccess({ role: PRS.role }, id), ex = prsExOf(id);
      const chip = prsE('span', 'prs-st-at prs-st-at-' + a.st, [a.st === 'open' ? prsCheckSvg() : prsLockSvg(), prsE('span', null, PRS_TABN[id])], { title: a.st === 'open' ? 'Open to this profile' : a.why });
      if (a.st === 'locked') { const rq = prsE('button', 'prs-st-rq', 'Request', { type: 'button', 'aria-label': 'Request access to ' + PRS_TABN[id] }); rq.addEventListener('click', () => prsAsk(ex, rq)); chip.append(rq); }
      if (a.st === 'pending') { const ok = prsE('button', 'prs-st-rq', 'Simulate approval', { type: 'button' }); ok.addEventListener('click', () => prsApprove(ex, chip)); chip.append(ok); }
      return chip; }))])))], { style: '--i:2' });
  host.replaceChildren(prsE('div', 'prs-st-poster', [art, head, film, acc].filter(Boolean)));
  prsFitThumbs();
}
/* the person presenting: the people who hold this role, the register's first */
function prsPersonPick(trigger) {
  const list = prsPersonsFor(PRS.role), el = prsE('div', 'prs-pop prs-lyr prs-st-pk', null, { role: 'listbox', 'aria-label': 'The person presenting' });
  el.append(prsE('p', 'prs-eb', prsRole(PRS.role).n + ' · ' + prsPl(list.length, 'person', 'people')));
  list.slice(0, 12).forEach(p => { const b = prsE('button', 'prs-pr' + (PRS.person && PRS.person.id === p.id ? ' sel' : ''), [prsAv(p), prsE('span', 'prs-pr-n', [prsE('b', null, p.name), prsE('i', null, p.role + (p.src === 'sample' ? ' · sample directory' : ' · ' + prsPl(p.book.length, 'account')))])], { type: 'button', role: 'option' });
    b.addEventListener('click', () => { PRS.person = p; prsLayerClose(); if (PRS.scope.kind === 'multi' && PRS.scope.label) { PRS.scope.ids = p.book.length ? p.book.slice() : PRS.scope.ids; PRS.scope.label = p.book.length ? prsBookLabel(p) : null; prsStudioLeft(); prsStudioScope(); } else { prsStudioLeft(); prsStudioSync(); } });
    el.append(b); });
  if (!list.length) el.append(prsE('p', 'prs-pp-e', 'No one holds this role in the registers.'));
  prsLayerOpen({ type: 'pop', el, trigger, place: () => prsPlace(el, trigger, 360), focus: () => { const f = el.querySelector('.prs-pr.sel') || el.querySelector('.prs-pr'); if (f) f.focus(); } });
}
/* several accounts: the customer parents, searchable */
function prsAcctPick(trigger) {
  const sc = PRS.scope, sel = new Set(sc.ids || []), el = prsE('div', 'prs-pop prs-lyr prs-st-pk', null, { role: 'dialog', 'aria-label': 'Choose accounts' });
  const q = prsE('input', 'prs-inp', null, { type: 'text', placeholder: 'Search accounts', 'aria-label': 'Search accounts', autocomplete: 'off' }), box = prsE('div', 'prs-pp');
  const fill = () => { const t = q.value.trim().toLowerCase(); box.replaceChildren(...prsParents().filter(a => !t || (a.name + ' ' + a.segment + ' ' + a.vertical).toLowerCase().indexOf(t) >= 0).map(a => {
    const b = prsE('button', 'prs-pr prs-st-ck' + (sel.has(a.id) ? ' sel' : ''), [prsE('span', 'prs-st-cb', sel.has(a.id) ? prsCheckSvg() : null), prsE('span', 'prs-pr-n', [prsE('b', null, a.name), prsE('i', null, [a.segment, a.vertical].filter(Boolean).join(' · '))])], { type: 'button', role: 'option', 'aria-selected': String(sel.has(a.id)) });
    b.addEventListener('click', () => { if (sel.has(a.id)) sel.delete(a.id); else sel.add(a.id); fill(); }); return b; })); };
  q.addEventListener('input', fill); fill();
  const done = prsE('button', 'prs-pb', 'Done', { type: 'button' }); done.addEventListener('click', () => { sc.ids = [...sel]; sc.label = null; prsLayerClose(); prsStudioScope(); });
  el.append(q, box, prsE('div', 'prs-pop-f', [done]));
  prsLayerOpen({ type: 'pop', el, trigger, place: () => prsPlace(el, trigger, 400), focus: () => q.focus() });
}
