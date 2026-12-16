/* Sentinel · Present · deck master v2, story adapters (dk2): the cover, the Overview chapter (ov, since, health), the four
   chapter dividers and the close, in the master's family. Native facts only (ADR 0013): every node shown is the slide's own
   native node moved into a zone, or a new node carrying a native string; what is not shown stays in the slide, hidden, and
   on its tab or in its notes. compose(ctx) returns the zones: { title, sub, ex, period, tiles, chart } or { face } (cover,
   divider), plus band (520 | 990), mesh ('std' | 'cover'), crumb, head, keep, record. To move into source-round5 as
   r5_pm_d2s.js. */
(() => {
  'use strict';
  const A = window.__dk2Adapters = window.__dk2Adapters || {};
  const clean = t => String(t == null ? '' : t).replace(/\s+/g, ' ').trim();
  const txt = n => clean(n && n.textContent);
  const own = n => clean([...(n ? n.childNodes : [])].filter(c => c.nodeType === 3).map(c => c.textContent).join(''));
  const pad = v => String(v).padStart(2, '0');
  /* a moved native node takes the master's class; its native presentation classes go (its text and attributes stay) */
  const as = (n, cls, drop) => { if (!n) return n; (drop || ['prs-r', 'unfx-zone']).forEach(c => n.classList.remove(c)); cls.split(' ').forEach(c => n.classList.add(c)); return n; };
  const zone = (ui, n, x, y, w) => ui.at(n, x, y, w);

  /* ── the cover: the band fills the box; the mesh at the cover's scale; identity, deck title, presenter, as-of, agenda ── */
  A.cover = { family: 'cover', compose: ({ s, ui }) => {
    const cv = s.querySelector(':scope > .prs-cover'), t = cv && cv.querySelector('.prs-cv-txt');
    const eb = t && t.querySelector('.prs-eb'), h = t && t.querySelector('.prs-cv-h'), sub = t && t.querySelector('.prs-cv-s'), a = t && t.querySelector('.prs-cv-a'), ag = t && t.querySelector('.prs-cv2-ag');
    if (!eb || !h || !sub || !a) return null;
    as(eb, 'dk2-cv-eb', ['prs-r', 'prs-eb']); as(h, 'dk2-cv-h', ['prs-r', 'prs-cv-h']); as(sub, 'dk2-cv-s', ['prs-r', 'prs-cv-s']); as(a, 'dk2-cv-a', ['prs-r', 'prs-cv-a']);
    h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '1');
    if (ag) { as(ag, 'dk2-ag', ['prs-r', 'prs-cv2-ag']); ag.style.setProperty('--dk2-n', ag.children.length); [...ag.children].forEach(li => { li.tabIndex = 0; const em = li.querySelector('em'); if (em) li.setAttribute('aria-label', [txt(li.querySelector('i')), txt(li.querySelector('b')), txt(li.querySelector('span')), 'slide ' + txt(em)].join(' · ')); }); }
    const face = ui.el('div', 'dk2-cv', [eb, h, sub, a, ag]);
    return { face, band: 990, mesh: 'cover', crumb: null, head: { brandOnly: true }, family: 'cover',
      record: { identity: txt(h), deck: txt(eb), presenter: txt(sub), asof_line: txt(a), agenda: ag ? [...ag.children].map(li => txt(li)) : [] } };
  } };

  /* ── a chapter divider: number and name, the chapter's own line and figures, its metrics as folios ── */
  const FO_ICON = { CLV: 'star', Bookings: 'coin', Renewals: 'cycle', Pipeline: 'funnel', Pricing: 'tag', 'Win/loss': 'won', Fleet: 'server', Lifecycle: 'hourglass', Capacity: 'gauge', Reliability: 'shieldok', Escalations: 'flag', Cases: 'inbox', Experience: 'heart', Service: 'inbox' };
  const divider = { family: 'divider', compose: ({ s, d, ui, icon }) => {
    const ar = s.querySelector(':scope > .prs-ar'), l = ar && ar.querySelector('.prs-ar-l');
    const eb = l && l.querySelector('.prs-ar-eb'), h = l && l.querySelector('.prs-ar-t'), c = l && l.querySelector('.prs-ar-c'), ix = l && l.querySelector('.prs-ar-ix');
    const C = (typeof PRS_CH !== 'undefined' ? PRS_CH : []).find(x => x.open === d.ex.id);
    if (!eb || !h || !ix || !C) return null;
    const rows = [...ar.querySelectorAll('.prs-ar-row')].map(r => ({ k: txt(r.querySelector('.prs-ar-k')), fig: txt(r.querySelector('.prs-ar-fig')), cap: txt(r.querySelector('.prs-ar-cap')) }));
    const folios = ui.el('ol', 'dk2-fol', [...ix.children].map(li => {
      const nameEl = li.querySelector('span'), name = own(nameEl) || txt(nameEl), em = li.querySelector('em'), locked = li.classList.contains('prs-ar-ix-lk'), r = rows.find(x => x.k === name);
      return ui.el('li', 'dk2-fo' + (locked ? ' dk2-fo-lk' : ''), [ui.el('span', 'dk2-fo-ic', icon(locked ? 'lock' : (FO_ICON[name] || 'avg'), 'dk2-foi'), { 'aria-hidden': 'true' }),
        ui.el('b', null, [name, r && r.fig && !locked ? ui.el('small', null, [ui.el('span', null, r.fig, { 'data-dk2-num': name, 'data-dk2-ctx': r.cap }), ' ' + r.cap]) : null]), em ? as(em, 'dk2-fo-at', []) : null],
        { tabindex: '0', 'data-dk2-part': 'Folio', 'data-dk2-name': name, 'aria-label': [name, r && !locked ? r.fig + ' ' + r.cap : '', txt(em)].filter(Boolean).join(' · ') });
    }));
    as(eb, 'dk2-dv-eb', ['prs-r', 'prs-ar-eb']); as(h, 'dk2-dv-h', ['prs-r', 'prs-ar-t']); if (c) as(c, 'dk2-dv-c', ['prs-r', 'prs-ar-c']);
    h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '1');
    const n = ui.el('p', 'dk2-dv-n', pad(C.i), { 'aria-label': 'Chapter ' + C.i });
    const face = ui.el('div', 'dk2-dv', [n, h, eb, c, folios]);
    return { face, band: 990, mesh: 'std', family: 'divider',
      record: { chapter: C.i, name: txt(h), metrics: txt(eb), line: txt(c), folios: [...folios.children].map(li => li.getAttribute('aria-label')) } };
  } };
  ['ch-fin', 'ch-deals', 'ch-ib', 'ch-svc'].forEach(id => { A[id] = divider; });

  /* ── What moved: cases opened and closed since the last review; the window's other movements as tiles ── */
  A.since = { family: 'story', compose: ({ s, ui, bigFigure, supFigure, tilesFrom, figInto }) => {
    const title = s.querySelector(':scope > .unfx-title'), claim = s.querySelector(':scope > .prs-claim'), ev = s.querySelector(':scope > .prs-ev'), side = s.querySelector(':scope > .prs-side');
    const svg = ev && ev.querySelector('svg.prs-days'), keys = ev ? [...ev.querySelectorAll('.prs-key li')] : [];
    if (!title || !claim || !svg) return null;
    const key = k => keys.find(li => txt(li.querySelector('span')) === k);
    const op = key('Opened'), cl = key('Closed'), sinceDay = (/since (\d{1,2} \w{3})/.exec(txt(claim.querySelector('h1'))) || [])[1];
    if (!sinceDay || (!!op !== !!cl)) return null;   /* a quiet window has no key: no case opened or closed, said by the claim */
    const days = [...svg.querySelectorAll('g.prs-day')].map(g => { const m = /^(.+?): (\d+) opened, (\d+) closed$/.exec(txt(g.querySelector('title'))); return m ? { day: m[1], o: +m[2], c: +m[3] } : null; });
    if (!days.length || days.some(x => !x)) return null;
    as(title, 'dk2-title'); as(claim, 'dk2-sub');
    const lead = claim.querySelector(':scope > p');
    const ex = op ? ui.el('section', 'dk2-ex', [bigFigure('Cases opened · since ' + sinceDay, txt(op.querySelector('b'))), supFigure('Cases closed', txt(cl.querySelector('b')), 'since ' + sinceDay)], { 'aria-label': 'The figure and what stands beside it' }) : null;
    const facts = side ? [...side.querySelectorAll('.prs-fact')] : [];
    const ICON = { 'Escalations open': 'flag', 'Support lapsed': 'lapse', 'Contracts renewing': 'cycle', 'Deals moved': 'steps', 'Conversations': 'chat' };
    const tiles = tilesFrom(facts.map(f => { const dt = f.querySelector('dt'), dd = f.querySelector('dd'), sm = f.querySelector('small'); figInto(dd); return { k: txt(dt), vNode: dd, s: txt(sm), icon: ICON[txt(dt)] || 'avg' }; }), 'What else moved in the window');
    /* the chart: one mark a case, opened and closed by day (the native mosaic's own encoding, redrawn) */
    const co = op ? op.querySelector('i').style.background : '#68645D', cc = cl ? cl.querySelector('i').style.background : '#379A8B';   /* the native key's colours (PRS_C ink3 / good) */
    const maxN = Math.max(1, ...days.flatMap(x => [x.o, x.c])), W = 1568, slot = W / days.length, pitch = Math.max(8, Math.min(17, Math.floor(210 / maxN))), size = Math.round(pitch * .8), base = 36 + 18 + maxN * pitch;
    const nodes = [ui.at(ui.cap(lead ? txt(lead) : 'Cases by day'), 0, 0),
      ui.at(ui.el('ul', 'dk2-key', [ui.el('li', null, [ui.el('i', null, null, { style: 'background:' + co }), 'Opened']), ui.el('li', null, [ui.el('i', null, null, { style: 'background:' + cc }), 'Closed']), ui.el('li', null, txt(keys[2] && keys[2].querySelector('span')) || null)]), 0, 1)];
    nodes[1].style.left = 'auto'; nodes[1].style.right = '0px';
    const svgN = ui.sv('svg', { class: 'dk2-days-svg', viewBox: `0 0 ${W} ${base + 30}`, width: W, height: base + 30, role: 'img', 'aria-label': days.map(x => `${x.day}: ${x.o} opened, ${x.c} closed`).join('; ') });
    svgN.append(ui.sv('line', { x1: 0, x2: W, y1: base + .5, y2: base + .5, stroke: 'rgba(60,63,71,.24)', 'shape-rendering': 'crispEdges' }));
    days.forEach((x, i) => {
      const cx = i * slot + slot / 2, g = ui.sv('g', { 'data-dk2-part': 'Day', 'data-dk2-name': x.day, tabindex: '0', role: 'img', 'aria-label': `${x.day}: ${x.o} opened, ${x.c} closed` });
      [[x.o, co, cx - size - 3], [x.c, cc, cx + 3]].forEach(([n, col, x0]) => {
        for (let j = 0; j < n; j++) g.append(ui.sv('rect', { x: x0, y: base - 4 - size - j * pitch, width: size, height: size, rx: 2.6, fill: col }));
        g.append(ui.sv('text', { x: x0 + size / 2, y: base - 4 - size - Math.max(0, n - 1) * pitch - 8, 'text-anchor': 'middle', class: 'dk2-days-n' }, [String(n)]));
      });
      g.append(ui.sv('text', { x: cx, y: base + 22, 'text-anchor': 'middle', class: 'dk2-days-d' }, [x.day]));
      svgN.append(g);
    });
    nodes.push(ui.at(ui.el('div', 'dk2-days', svgN), 0, 0, W, base + 30));
    return { title, sub: claim, ex, tiles, chart: ui.el('div', 'dk2-chart', nodes, { role: 'group', 'aria-label': 'Cases opened and closed by day' }), keep: lead ? [] : [],
      record: { big: op ? { label: 'Cases opened · since ' + sinceDay, value: txt(op.querySelector('b')) } : null, sup: cl ? [{ k: 'Cases closed', v: txt(cl.querySelector('b')) }] : [], quiet: !op, days, tiles: facts.map(f => txt(f)) } };
  } };

  /* ── Uniform header (2026-12-11): story slides take the same lead as the metric slides, figure | 8 quarters | two supports ── */
  const X3U = () => (window.__dk2Adapters && window.__dk2Adapters.__x3) || null;
  function x3Lead(leadOf, big, LC, sups) {
    const ex = leadOf(big, LC, sups), G = X3U().X3G; ex.classList.add('ex3-lead');
    ['bw', 'cl', 'cw', 'sl', 'sw'].forEach(k => ex.style.setProperty('--ex3-' + k, G[k] + 'px'));
    return ex;
  }
  /* the six health dimensions as one panel (they were the tiles) */
  function x3Dims(ui, D6) {
    const H3 = X3U(), RW = 504, rh = 40, x0 = 132, room = RW - x0 - 44, kids = [];
    D6.forEach((d, i) => {
      const y = 6 + i * rh, c = d.v >= 75 ? H3.X3.good : d.v >= 50 ? H3.X3.warn : H3.X3.bad;
      const g = ui.sv('g', H3.x3Id({ class: 'ex3-row' }, d.k, d.v + ' of 100', d.s ? [{ k: 'Checks', v: d.s }] : [], 'Share of its checks that pass', 'Dimension', true));
      g.append(ui.sv('rect', { class: 'ex3-hit', x: 0, y: y - 4, width: RW, height: rh - 2 }), H3.x3T(ui, 0, y + 15, d.k, 'ex3-rn'), ui.sv('rect', { x: x0, y: y + 4, width: room, height: 14, rx: 3, fill: '#EEF2F5' }));
      if (d.v > 0) g.append(H3.x3HBar(ui, x0, y + 4, 14, [{ v: d.v, c }], room / 100).g);
      g.append(H3.x3T(ui, RW, y + 16, String(d.v), 'ex3-v', 'end')); kids.push(g);
    });
    return [ui.at(ui.cap('The six dimensions', 'share of each one’s checks that pass'), 1064, 0, RW),
      ui.at(ui.el('div', null, H3.x3Svg(ui, RW, 6 + D6.length * rh, 'The six dimensions of account health: ' + D6.map(d => d.k + ' ' + d.v).join(', '), null, kids), { style: 'position:absolute' }), 1064, 40, RW, 6 + D6.length * rh)];
  }
  /* ── Account health: the composite, two earlier dates, the six dimensions as tiles, the account among the book ── */
  A.health = { family: 'story', compose: ({ s, ui, bigFigure, useFact, tilesFrom, leadOf }) => {
    const title = s.querySelector(':scope > .unfx-title'), claim = s.querySelector(':scope > .prs-claim'), ev = s.querySelector(':scope > .prs-ev'), side = s.querySelector(':scope > .prs-side');
    const hero = ev && ev.querySelector('.prs-h-hero'), dims = ev ? [...ev.querySelectorAll('.prs-dim')] : [], book = ev && ev.querySelector('.prs-h-l svg');
    if (!title || !claim || !hero || dims.length < 3 || !book) return null;
    const facts = side ? [...side.querySelectorAll('.prs-fact')] : [], fact = k => facts.find(f => txt(f.querySelector('dt')) === k);
    const span = txt(hero.querySelector('span')), i = span.indexOf(' · ');
    as(title, 'dk2-title'); as(claim, 'dk2-sub');
    const lead = claim.querySelector(':scope > p');
    const sups = facts.filter(f => !/^(Percentile|Checks failing)$/.test(txt(f.querySelector('dt')))).slice(0, 2).map(useFact);
    const bigN = bigFigure('Account health · ' + (i < 0 ? span : span.slice(0, i)), txt(hero.querySelector('b')), i < 0 ? null : span.slice(i + 3));
    /* uniform header: the composite at the end of each of the last 8 quarters (the history starts in Feb 2025) */
    let LC = null; const H3 = X3U();
    if (H3 && leadOf && typeof healthHistory === 'function') { try {
      const T = H3.x3Today(), hist = healthHistory(PRS.M.A).filter(p => p.score != null), Q = H3.x3Spine(T);
      Q.forEach(x => { const pts = hist.filter(p => { const t = Date.parse(p.asOf); return t <= T && H3.x3QOf(t) === x.q; }), p = pts[pts.length - 1];
        Object.assign(x, { p, v: p ? p.score : 0, ro: p ? String(Math.round(p.score)) : null, line: p ? 'of 100' : '', note: p ? 'As of ' + H3.x3Day(Date.parse(p.asOf)) : 'Before the history starts',
          facts: p ? [{ k: 'Score', v: Math.round(p.score) + ' of 100' }] : [{ k: 'History', v: 'None yet' }] }); });
      /* the current quarter is the score the slide states (a parent's composite can differ from its history's last monthly point) */
      { const last = Q[Q.length - 1], now = PRS.M.health && Number.isFinite(Number(PRS.M.health.score)) ? Number(PRS.M.health.score) : null;
        if (last.p && now != null && Math.round(last.p.score) !== Math.round(now)) Object.assign(last, { v: now, ro: String(Math.round(now)), note: 'As of ' + H3.x3Day(T) + ', the current composite', facts: [{ k: 'Score', v: Math.round(now) + ' of 100' }] }); }
      if (Q[Q.length - 1].p) LC = H3.x3Q12(ui, { Q, fmt: v => String(Math.round(v)), mark: Q.length - 1, none: 'No history', T0: T, cap: 'Account health at each quarter end', sub: 'the last ' + Q.length + ' · of 100',
        aria: 'Account health at the end of each fiscal quarter, the last ' + Q.length, kind: 'ex3-q12-health', src: 'healthHistory: monthly composite, last point in each quarter' });
    } catch (e) { LC = null; } }
    const ex = LC ? x3Lead(leadOf, bigN, LC, sups) : ui.el('section', 'dk2-ex', [bigN, ...sups], { 'aria-label': 'The figure and what stands beside it' });
    const ICON = { Financial: 'coin', Commercial: 'tag', Adoption: 'stack', Service: 'inbox', Experience: 'heart', Relationship: 'people' };
    const D6 = dims.map(dm => ({ k: txt(dm.querySelector('.prs-dim-k')), v: Number(txt(dm.querySelector('.prs-dim-v'))), s: txt(dm.querySelector('small')) }));
    const fx = k => facts.find(f => txt(f.querySelector('dt')) === k), byV = D6.filter(d => Number.isFinite(d.v)).sort((a, b) => a.v - b.v), lo = byV[0], hi = byV[byV.length - 1];
    const fTile = (k, icon) => { const f = fx(k); return f ? { k, v: txt(f.querySelector('dd')), s: txt(f.querySelector('small')), icon } : null; };
    const tiles = LC ? tilesFrom([fTile('Checks failing', 'flag'), fTile('Percentile', 'people'),
        lo ? { k: 'Weakest dimension', v: lo.k + ' · ' + lo.v, words: true, s: lo.s, icon: ICON[lo.k] || 'pulse' } : null,
        hi ? { k: 'Strongest dimension', v: hi.k + ' · ' + hi.v, words: true, s: hi.s, icon: ICON[hi.k] || 'pulse' } : null].filter(Boolean), 'Account health: four measures')
      : tilesFrom(dims.map(dm => { const k = dm.querySelector('.prs-dim-k'), v = dm.querySelector('.prs-dim-v'), sm = dm.querySelector('small'); return { k: txt(k), vNode: v, s: txt(sm), icon: ICON[txt(k)] || 'pulse' }; }), 'The six dimensions');
    const period = lead ? as(ui.el('p', null, txt(lead)), 'dk2-period') : null;
    /* the book: every operating account on the native 0-100 axis (its own dots, colours and swarm), this account marked */
    const ticks = [...book.querySelectorAll('text.prs-tx:not(.prs-tx-now)')].map(t => ({ x: +t.getAttribute('x'), t: txt(t) })), x0 = ticks[0] && ticks[0].x, x1 = ticks.length && ticks[ticks.length - 1].x;
    const v0 = ticks.length ? +ticks[0].t : 0, v1 = ticks.length ? +ticks[ticks.length - 1].t : 100;
    const dots = [...book.querySelectorAll('circle')].map(c => ({ x: +c.getAttribute('cx'), y: +c.getAttribute('cy'), f: c.getAttribute('fill') }));
    const me = book.querySelector('line.prs-me'), thr = [...book.querySelectorAll('line.prs-thr')].map(l => +l.getAttribute('x1'));
    if (!(x1 > x0) || !dots.length || !me) return null;
    const BW = 1000, BX = 8, sx = v => BX + (v - x0) / (x1 - x0) * (BW - 2 * BX), ys = dots.map(d => d.y), ymin = Math.min(...ys), ymax = Math.max(...ys), base = 218, sy = y => base - 14 - (ymax - y) * Math.min(1, 120 / Math.max(1, ymax - ymin));
    const meX = +me.getAttribute('x1'), score = txt(hero.querySelector('b'));
    const bsvg = ui.sv('svg', { class: 'dk2-book', viewBox: `0 0 ${BW} 250`, width: BW, height: 250, role: 'img', 'aria-label': `${txt(ev.querySelector('.prs-cap'))}: ${dots.length} accounts; ${PRS.M.name} at ${score}` });
    thr.forEach(x => bsvg.append(ui.sv('line', { class: 'dk2-book-thr', x1: sx(x), x2: sx(x), y1: 40, y2: base })));
    bsvg.append(ui.sv('line', { class: 'dk2-book-ax', x1: BX, x2: BW - BX, y1: base + .5, y2: base + .5 }));
    /* each dot is one operating account at its score on the chart's own axis (the native swarm carries no names); its card says the score and its band */
    const bkeys = [...ev.querySelectorAll('.prs-key li')].map(li => ({ l: txt(li.querySelector('span')), c: String(li.querySelector('i').style.background || '').replace(/\s+/g, '').toLowerCase() }));
    const bandOf = f => { const k = String(f || '').replace(/\s+/g, '').toLowerCase(), probe = document.createElement('i'); probe.style.background = f; const c = String(probe.style.background || '').replace(/\s+/g, '').toLowerCase(); const hit = bkeys.find(x => x.c === k || x.c === c); return hit ? hit.l : null; };
    const X3B = X3U(), mine = Number(score);
    dots.forEach(d => { const v = Math.round(v0 + (d.x - x0) / (x1 - x0) * (v1 - v0)), band = bandOf(d.f);
      const at = { cx: sx(d.x), cy: sy(d.y), r: 7.5, fill: d.f, 'fill-opacity': .9, class: 'dk2-book-dot' };
      bsvg.append(ui.sv('circle', X3B && X3B.x3Id && Number.isFinite(v) ? X3B.x3Id(at, 'An operating account', String(v), band ? [{ k: 'Band', v: band }] : [], 'One of ' + dots.length + ' accounts in the book · score of 100', 'Account in the book', false,
        { k: 'scale', cap: 'Health, 0 to 100', v, hi: 100, c: d.f, was: Number.isFinite(mine) ? mine : null, wasL: PRS.M.name }) : at)); });
    bsvg.append(ui.sv('line', { class: 'dk2-book-mel', x1: sx(meX), x2: sx(meX), y1: 30, y2: base }), ui.sv('text', { class: 'dk2-book-me', x: sx(meX), y: 22, 'text-anchor': 'middle' }, [PRS.M.name + ' · ' + score]));
    ticks.forEach((t, j) => bsvg.append(ui.sv('text', { x: sx(t.x), y: base + 22, 'text-anchor': j === 0 ? 'start' : j === ticks.length - 1 ? 'end' : 'middle' }, [t.t])));
    const hkeys = [...ev.querySelectorAll('.prs-key li')].map(li => ({ l: txt(li.querySelector('span')), c: li.querySelector('i').style.background }));
    const rest = facts.filter(f => /^(Percentile|Checks failing)$/.test(txt(f.querySelector('dt'))));
    const nodes = [ui.at(ui.cap(txt(ev.querySelector('.prs-cap')) || 'Where it sits among the book'), 0, 0),
      ui.at(ui.el('ul', 'dk2-key', hkeys.map(k => ui.el('li', null, [ui.el('i', null, null, { style: 'background:' + k.c + ';border-radius:50%' }), k.l]))), 0, 1),
      ui.at(ui.el('div', 'dk2-bookw', bsvg, { style: 'position:absolute' }), 0, 40, BW, 250),
      ui.at(ui.cap('Against the book'), 1064, 0),
      ui.reg(rest.map(f => ({ name: txt(f.querySelector('dt')), fig: txt(f.querySelector('dd')), num: txt(f.querySelector('dt')), ctx: txt(f.querySelector('small')), sub: null, figSub: null })), { x: 1064, top: 36, w: 504, aria: 'Against the book', part: 'Figure' })];
    nodes[1].style.left = 'auto'; nodes[1].style.right = (1568 - BW) + 'px';
    /* the register's line under each figure: the native fact's own line */
    rest.forEach((f, j) => { const li = nodes[4].children[j]; if (li) li.querySelector('span').append(ui.el('small', null, txt(f.querySelector('small')))); });
    if (LC) nodes.splice(3, 2, ...x3Dims(ui, D6));   /* uniform header: Percentile and Checks failing are tiles now; the six dimensions sit beside the book */
    return { title, sub: claim, ex, period, tiles, dch: !!LC, chart: ui.el('div', 'dk2-chart', nodes, { role: 'group', 'aria-label': 'Account health among the book' }), keep: rest,
      record: { big: score, dims: dims.map(dm => txt(dm)), dots: dots.length } };
  } };

  /* ── Overview, "Our relationship footprint": Everpure's share of their storage spend, the tenure, the relationship strip,
     the company context; the saved visual Overview correction's native facts in the master's zones ── */
  A.ov = { family: 'story', compose: ({ s, ui, bigFigure, supFigure, tilesFrom, icon, leadOf }) => {
    const co = s.querySelector(':scope > .prs-co'), title0 = s.querySelector(':scope > .unfx-title'), claim = co && co.querySelector('.prs-co-claim');
    if (!co || !claim) return null;
    const unit = k => [...co.querySelectorAll('.prs-co-t, .prs-co-u')].find(n => txt(n.querySelector(':scope > span')) === k || (k instanceof RegExp && k.test(txt(n.querySelector(':scope > span')))));
    const share = unit('Everpure share'), stor = unit('Storage spend'), since = unit('With Everpure since');
    if (!share || !stor) return null;
    const sb = share.querySelector('b[data-to]'), pct = sb ? Number(sb.dataset.to) : NaN;
    const title = ui.el('h1', 'dk2-title', 'Our relationship footprint');
    as(claim, 'dk2-sub', ['prs-co-claim', 'unfx-family-claim']);
    /* the share on its own native base: the full bar is their storage spend, the filled part Everpure's share */
    const bar = Number.isFinite(pct) ? ui.el('div', 'dk2-share', [ui.el('div', 'dk2-share-t', ui.el('i', null, null, { style: `width:${pct.toFixed(3)}%` }), { role: 'img', 'aria-label': `Everpure share of storage spend: ${txt(sb)} of ${txt(stor.querySelector('b'))}` }),
      ui.el('div', 'dk2-share-k', [ui.el('span', null, 'Everpure ' + txt(sb)), ui.el('span', null, 'Storage spend ' + txt(stor.querySelector('b')))])]) : null;
    const shareLine = txt(share.querySelector('small'));
    const big = bigFigure('Everpure share of storage spend', txt(sb), shareLine.replace(/\s*of their storage spend\s*$/i, '') || null, bar);   /* uniform header: the label fits the figure's column */
    const sups = [since ? supFigure(txt(since.querySelector(':scope > span')), txt(since.querySelector('b')), txt(since.querySelector('small')), { words: true }) : null,
      supFigure('Storage spend', txt(stor.querySelector('b')), txt(stor.querySelector('small')))].filter(Boolean);
    /* uniform header: Everpure bookings in each of the last 8 quarters (the crown's own records), the last complete one marked */
    let LC = null; const H3 = X3U();
    if (H3 && leadOf) { try {
      const BM = H3.x3Bk(PRS.M);
      if (BM && BM.all && BM.all.length) {
        const Q = H3.x3Spine(BM.T0), by = new Map(); BM.all.forEach(r => { let a = by.get(r.q); if (!a) by.set(r.q, a = []); a.push(r); });
        Q.forEach(x => { const rs = by.get(x.q) || []; Object.assign(x, { v: H3.x3Sum(rs), n: rs.length, line: rs.length ? rs.length + ' bookings' : '', note: x.cur ? 'Current quarter, to date' : 'Net bookings in ' + x.label,
          facts: rs.length ? [{ k: 'Bookings', v: String(rs.length) }, { k: 'Largest', v: H3.x3Money(Math.max(...rs.map(r => r.v))) }] : [{ k: 'Bookings', v: 'None' }] }); });
        if (Q[Q.length - 1].q === BM.cur) LC = H3.x3Q12(ui, { Q, fmt: H3.x3Money, mark: Q.length - 2, none: 'No bookings', T0: BM.T0, cap: 'Everpure bookings by fiscal quarter', sub: 'the last ' + Q.length,
          aria: 'Everpure net bookings by fiscal quarter, the last ' + Q.length, kind: 'ex3-q12-ov-bookings', src: 'Bookings register by fiscal quarter (crown chain)' });
        if (LC) LC.__v4 = H3.x3Sum(Q.slice(Q.length - 5, Q.length - 1));   /* the last four complete quarters, for a small account's fourth tile */
      }
    } catch (e) { LC = null; } }
    const ex = LC ? x3Lead(leadOf, big, LC, sups) : ui.el('section', 'dk2-ex', [big, ...sups], { 'aria-label': 'The figure and what stands beside it' });
    /* the relationship strip (native units), as tiles; words stay words */
    const ICON = { Strategic: 'star', 'Account team': 'people', 'Account health': 'pulse' };
    const strip = [...co.querySelectorAll('.prs-co-u')].filter(u => u !== since);
    const items0 = strip.map(u => { const k = txt(u.querySelector(':scope > span')), sm = [...u.querySelectorAll(':scope > small')].map(txt); return { k, v: txt(u.querySelector(':scope > b')), words: true, s: sm.join(' · '), icon: ICON[k] || (/sub-account/.test(k) ? 'branch' : 'avg') }; });
    const tiles = tilesFrom(items0.length < 4 && LC && LC.__v4 != null ? items0.concat([{ k: 'Bookings · last 4 quarters', v: X3U().x3Money(LC.__v4), s: 'Everpure net bookings', icon: 'coin' }]) : items0, 'The relationship');
    /* the company context (secondary): six native units on one grid, their own lines; priorities and named risks */
    const CTX = [['Revenue', 'coin'], ['IT spend', 'coin'], ['Employees', 'people'], ['Headquarters', 'building'], ['Data centres', 'server'], ['Cloud', 'cloud']];
    const sites = Number((PRS.M.co || {}).sites), fp = co.querySelector('.unfx-ov-footprint figcaption');
    const ctx = ui.el('div', 'dk2-ctx', CTX.map(([k, ic]) => {
      const u = unit(k); if (!u) return null;
      const v = txt(u.querySelector(':scope > b')), sm = [...u.querySelectorAll(':scope > small')].map(txt).join(' · ');
      const words = !/\d/.test(v);
      const dcs = k === 'Data centres' && Number.isInteger(sites) && sites > 0 && sites <= 24 ? ui.el('span', 'dk2-dcs', Array.from({ length: sites }, () => ui.el('i')), { role: 'img', 'aria-label': (fp ? txt(fp) : sites + ' data centres') + ' · one mark a data centre, schematic', title: txt(co.querySelector('.unfx-ov-diagram-note')) || '' }) : null;
      return ui.el('div', 'dk2-cf', [ui.el('span', 'dk2-cfi', icon(ic, 'dk2-cfic'), { 'aria-hidden': 'true' }), ui.el('span', null, k), ui.el('b', words ? 'dk2-txt' : null, v, words ? null : { 'data-dk2-num': k, 'data-dk2-ctx': sm }),
        dcs ? ui.el('small', null, (fp ? txt(fp).replace(/^.*·\s*/, '') : '')) : (sm ? ui.el('small', null, sm) : null), dcs],
        { tabindex: '0', 'data-dk2-part': 'Company', 'data-dk2-name': k, 'data-dk2-value': v, 'aria-label': [k, v, sm].filter(Boolean).join(' · ') });
    }).filter(Boolean));
    const pri = [...co.querySelectorAll('.prs-co-p li')].map(li => own(li) || txt(li)), risks = [...co.querySelectorAll('.prs-co-ch > span')].map(sp => own(sp) || txt(sp));
    const ebP = co.querySelector('.unfx-ov-priorities .prs-eb'), ebR = co.querySelector('.unfx-ov-risks .prs-eb');
    const src = (PRS.M.co || {}).src, conf = (PRS.M.co || {}).conf;
    const nodes = [ui.at(ui.cap('The company', src ? src + (conf ? ' · confidence ' + conf : '') : null), 0, 0), zone(ui, ctx, 0, 36, 1000),
      ui.at(ui.cap(txt(ebP) || 'Their priorities'), 1064, 0), ui.at(ui.el('ol', 'dk2-pri', pri.map(p => ui.el('li', null, p, { tabindex: '0', 'data-dk2-part': 'Priority', 'data-dk2-name': p }))), 1064, 30, 504),
      ui.at(ui.cap(txt(ebR) || 'Risks they name'), 1064, 178), ui.at(ui.el('div', 'dk2-risks', risks.map(r => ui.el('span', null, r, { tabindex: '0', 'data-dk2-part': 'Risk', 'data-dk2-name': r }))), 1064, 206, 504)];
    return { title, sub: claim, ex, tiles, dch: !!LC, chart: ui.el('div', 'dk2-chart', nodes, { role: 'group', 'aria-label': 'The company, their priorities and the risks they name' }), keep: title0 ? [title0] : [],
      record: { title: 'Our relationship footprint', big: txt(sb), share_pct: pct, base: txt(stor.querySelector('b')), tiles: strip.map(u => txt(u)), ctx: CTX.map(c => c[0]), pri, risks } };
  } };

  /* ── The close: what the registers cannot say today, from the same models as the slides before it ── */
  A.close = { family: 'story', compose: ({ s, ui, useFact }) => {
    const title = s.querySelector(':scope > .unfx-title'), claim = s.querySelector(':scope > .prs-claim'), ev = s.querySelector(':scope > .prs-ev'), side = s.querySelector(':scope > .prs-side');
    const rows = ev ? [...ev.querySelectorAll('.prs-thin-r')] : [];
    if (!title || !claim || !rows.length) return null;
    as(title, 'dk2-title'); as(claim, 'dk2-sub');
    const lead = claim.querySelector(':scope > p');
    const facts = side ? [...side.querySelectorAll('.prs-fact')] : [];
    facts.forEach(f => { useFact(f); f.querySelector('dd').classList.add('dk2-txt'); });
    const ex = facts.length ? ui.el('section', 'dk2-ex dk2-ex-close', facts, { 'aria-label': 'What this review stands on' }) : null;
    const lims = ui.el('div', 'dk2-lims', rows.map(r => { const b = r.querySelector('b'), sp = r.querySelector('span'); if (b && !/\d/.test(txt(b))) b.classList.add('dk2-txt'); as(r, 'dk2-lim', ['prs-r', 'prs-thin-r']); r.tabIndex = 0; r.dataset.dk2Part = 'Limit'; r.dataset.dk2Name = txt(sp).slice(0, 48); if (b && /\d/.test(txt(b))) { b.dataset.dk2Num = txt(sp).slice(0, 40); b.dataset.dk2Ctx = txt(sp); } return r; }));
    const chart = ui.el('div', 'dk2-chart dk2-chart-close', [lead ? ui.at(as(ui.el('p', null, txt(lead)), 'dk2-cap dk2-cap-l'), 0, 0) : null, zone(ui, lims, 0, 104, 1568)], { role: 'group', 'aria-label': 'Where this review is thin' });
    return { title, sub: claim, ex, chart, crumb: null,             /* the close is no chapter: its native eyebrow repeats the title, so the strip ends at the account */
      record: { limits: rows.map(r => txt(r)), facts: facts.map(f => txt(f)) } };
  } };
})();
