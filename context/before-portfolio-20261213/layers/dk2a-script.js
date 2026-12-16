/* Sentinel · Present · deck master v2, aggregate scopes (dk2a): the PORTFOLIO and TERRITORY decks, FULL and BRIEF depth, in
   the master's family (Phase 3 of 3). Native aggregate facts only (ADR 0013): every figure shown is the aggregate slide's own
   native string (r5_pm_pt.js, r5_pm_ch.js, r5_pm_pf.js as rendered), moved or repeated as text; widths come from native
   values (flex values, bar widths, track positions) or the native aggregate model; nothing is added up here. What a slide
   does not show stays in it, hidden (.dk2-keep), and in its notes.
   Hooks the master calls (four one-line overrides in THIS page, build_present_agg.py; deck2-master.js is untouched):
     window.__dk2Agg.eligible(s, d, X, ADAPT)  the adapter for an aggregate slide, or null (the slide keeps its native state)
     window.__dk2Agg.acct()                    the header strip's scope: kind, name, number of accounts (native fields)
     window.__dk2Agg.act(s, d, X, F, from)     View drill-down: a popover of the member accounts, each opening that account's
                                               own tab for the slide's ex.drill (hmOpenView), never prsDrill on an aggregate
   Families reused from Phase 1: cover, divider (ch-* at full depth), close, frame (rel: content unchanged). New here: the
   aggregate metric slide, the portfolio, where the book sits, what needs a look, the brief area slide, the empty state.
   To move into source-round5 as r5_pm_d2g.js (prefix dk2a-, grepped free). */
(() => {
  'use strict';
  const clean = t => String(t == null ? '' : t).replace(/\s+/g, ' ').trim();
  const txt = n => clean(n && n.textContent);
  const own = n => clean([...(n ? n.childNodes : [])].filter(c => c.nodeType === 3).map(c => c.textContent).join(''));
  const cap1 = t => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);
  const pad = v => String(v).padStart(2, '0');
  const as = (n, cls, drop) => { if (!n) return n; (drop || ['prs-r', 'unfx-zone']).forEach(c => n.classList.remove(c)); cls.split(' ').forEach(c => c && n.classList.add(c)); return n; };
  const isAgg = () => !!(typeof PRS !== 'undefined' && PRS.M && PRS.M.port && PRS.scope && PRS.scope.kind !== 'acct');
  const scopeWord = () => (PRS.scope && PRS.scope.kind === 'terr' ? 'Territory' : 'Portfolio');
  const W = 1568;
  const METRIC = new Set(['bk', 'rn', 'pipe', 'pr', 'wl', 'fleet', 'lc', 'cp', 'svc', 'ltv']);
  const STRIP = new Set(['bk', 'rn', 'pipe', 'fleet', 'lc', 'cp', 'ltv']);
  const ICON = { CLV: 'star', Bookings: 'coin', Renewals: 'cycle', Pipeline: 'funnel', Pricing: 'tag', 'Win/loss': 'won', Fleet: 'server', Lifecycle: 'hourglass', Capacity: 'gauge', Reliability: 'shieldok', Escalations: 'flag', Cases: 'inbox', Experience: 'heart', Service: 'inbox' };

  /* ── native readers ── */
  const hexOf = n => (/background:\s*(#[0-9A-Fa-f]{3,8})/.exec((n && n.getAttribute('style')) || '') || [])[1] || (n && n.style.backgroundColor) || '#D8D1C5';
  /* the ink a part's figure takes: whichever of Sentinel's ink and white reads better on it (WCAG relative luminance) */
  const lum = hex => { const h = String(hex || '').replace('#', ''), f = h.length === 3 ? h.split('').map(x => x + x).join('') : h.slice(0, 6), v = [0, 2, 4].map(i => parseInt(f.slice(i, i + 2), 16) / 255).map(c => (c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4))); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const inkOf = c => (/^#[0-9A-Fa-f]{3,6}$/.test(c) ? (ratio(c, '#121317') >= ratio(c, '#FFFFFF') ? '#121317' : '#FFFFFF') : '#121317');
  const legible = p => !/^#[0-9A-Fa-f]{3,6}$/.test(p.c) || ratio(p.c, p.ink) >= 4.5;
  /* a native strip (prsStrip): its parts, each { v: native flex value, c, ink, l, t, s } from the part's own title */
  function readStrip(sp) {
    if (!sp) return [];
    return [...sp.querySelectorAll(':scope > .prs-sp-b > i')].map(i => {
      const t = i.getAttribute('title') || '', j = t.indexOf(': '), name = j < 0 ? t : t.slice(0, j), rest = j < 0 ? '' : t.slice(j + 2), k = rest.indexOf(' · ');
      const c = hexOf(i), s = k < 0 ? '' : rest.slice(k + 3);
      return { v: parseFloat(i.style.flexGrow) || 0, c, ink: inkOf(c), l: name, t: k < 0 ? rest : rest.slice(0, k), s: s === name ? '' : s, dash: i.classList.contains('d'), k: i.dataset.k || null };
    }).filter(p => p.v > 0 && p.t);
  }
  /* the native account rows of a portfolio metric slide (prsPtMetric): name, line, figure, share, colour, native bar width, viz */
  function readRows(chart) {
    return [...chart.querySelectorAll(':scope > .prs-pt-mr')].map(r => {
      const mn = r.querySelector('.prs-pt-mn'), mb = r.querySelector('.prs-pt-mb'), bar = mb && mb.querySelector(':scope > i');
      return { r, name: txt(mn && mn.querySelector('b')), sub: txt(mn && mn.querySelector('small')), fig: txt(mb && mb.querySelector(':scope > b')), share: txt(mb && mb.querySelector(':scope > em')),
        c: hexOf(mn && mn.querySelector(':scope > i')), bw: bar ? parseFloat(bar.style.width) || 0 : 0, viz: r.querySelector('.prs-pt-mx') };
    }).filter(x => x.name && x.fig);
  }
  const memberColour = (X) => { try { return prsPtCol(PRS.M, X); } catch (e) { return new Map(); } };
  const swatch = c => (window.__dk2.ui.el('i', 'dk2a-sw', null, { style: 'background:' + c, 'aria-hidden': 'true' }));
  /* a native sentence that leads with a figure, split for a tile: the figure, then the rest of the same words */
  const LEAD = /^((?:[▲▼]\s)?[+−-]?\$?\d[\d,]*(?:\.\d+)?[KMB%]?(?:\sof\s\$?\d[\d,]*(?:\.\d+)?[KMB%]?)?)\s+(\S.*)$/;
  const splitLead = t => { const m = LEAD.exec(clean(t)); return m ? { v: m[1], s: m[2] } : null; };
  /* the subtitle: one line at 26 px, else smaller, else two lines (never past the content edge) */
  function fitSub(ui, node, text) {
    const t = clean(text), sizes = [26, 23, 21];
    const px = sizes.find(z => ui.fw(t, z, 400) <= W - 4);
    if (px && px !== 26) node.classList.add('dk2a-sub-' + px);
    else if (!px) node.classList.add('dk2a-sub-2');
    return node;
  }
  const subOf = (ui, inner) => { inner.classList.add('dk2-subt'); return fitSub(ui, ui.el('div', 'dk2-sub', inner), txt(inner)); };
  const claimSub = (ui, claim) => { as(claim, 'dk2-sub'); const h = claim.querySelector('h1'); if (h) fitSub(ui, claim, txt(h)); return claim; };

  /* ── a band row: a caption (with a swatch) and the native whole in parts; each band its own whole ── */
  function bandRow(ui, b, y, h) {
    const rk = ui.rk(b.k, b.em); if (b.sw) rk.prepend(swatch(b.sw));
    const out = ui.band(b.parts, { w: W, h, top: y + 24, thinTop: y, line: p => p.l + (p.s ? ' · ' + p.s : ''), aria: b.k + (b.em ? ' · ' + b.em : ''), part: b.part || 'Part' });
    /* a part whose colour leaves its text under AA keeps the colour and is named beside the band, as a thin part is */
    const bd = out[0], live = b.parts.filter(p => p.v > 0); let thin = out.find(n => n.classList.contains('dk2-thin')) || null;
    [...bd.children].forEach((sg, i) => { const p = live[i]; if (!p || sg.classList.contains('dk2-sg-t') || legible(p)) return;
      sg.classList.add('dk2-sg-t');
      if (!thin) { thin = ui.at(ui.el('div', 'dk2-thin'), 0, y); thin.style.left = 'auto'; thin.style.right = (W - parseFloat(bd.style.width)) + 'px'; out.push(thin); }
      thin.append(ui.el('span', 'dk2-thin-i', [ui.el('i', null, null, { style: 'background:' + p.c }), ui.el('b', null, p.l), ui.el('span', null, p.t + (p.s ? ' · ' + p.s : ''))])); });
    return [ui.at(rk, 0, y), ...out];
  }
  function bands(ui, list, top, room) {
    const n = list.length; if (!n) return [];
    const step = room / n, h = Math.max(46, Math.min(84, step - 40));
    return list.flatMap((b, i) => bandRow(ui, b, Math.round(top + i * step), Math.round(h)));
  }

  /* The existing aggregate model is authoritative. No off-screen single-account strip or state switch is safe here. */
  function aggregateFacts(id, M) {
    const out = [], add = (key, label, v, fmt, line, icon) => {
      if (v != null && Number.isFinite(v)) out.push({ identity: id + ':' + key, k: label, v: fmt(v), d: line, icon: icon || 'avg', src: 'native prsPortAgg: ' + id + '.' + key });
    };
    const n = prsN, money = prsMB, tb = prsTB, C = M[id]; if (!C) return out;
    if (id === 'bk') { add('n:12m', 'Booking count', C.n, n, 'Last 12 months', 'coin'); add('pv:prior12m', 'Bookings before', C.pv, money, 'The 12 months before', 'coin'); }
    if (id === 'rn') {
      add('nNext:next12m', 'Renewals due', C.nNext, n, 'Next 12 months', 'cycle');
      add('v90:next90d', 'Due within 90 days', C.v90, money, 'Next 90 days', 'clock');
      add('n90:next90d', 'Renewals within 90 days', C.n90, n, 'Next 90 days', 'cycle');
      add('rate:event12m', 'Event renewal rate', C.rate == null ? null : C.rate * 100, prsPtPct, 'Decided renewal events · last 12 months', 'cycle');
      add('ontime:event12m', 'Renewed on time', C.ontime, n, 'Early or on time · last 12 months', 'clock');
      add('dec:event12m', 'Decided renewal events', C.dec, n, 'Renewed, lost or overdue · last 12 months', 'cycle');
      ['ren', 'lost', 'over', 'eol'].forEach((key, i) => add(key + ':events12m', ['Renewed events', 'Lost events', 'Overdue events', 'End-of-life events'][i], C[key] && C[key].n, n, 'Last 12 months · event count', 'cycle'));
    }
    if (id === 'pipe') add('n:open', 'Open deals', C.n, n, 'Current open pipeline', 'funnel');
    if (id === 'pr') { add('net:all-bookings', 'Net at booking', C.net, money, 'Every booking · native pricing basis', 'tag'); add('list:all-bookings', 'At list', C.list, money, 'Every booking · native pricing basis', 'tag'); add('appr:current', 'Approvals in flight', C.appr, n, 'Current approval records', 'clock'); }
    if (id === 'wl') { add('wv:all-decided', 'Won value', C.wv, money, 'All decided bids on record', 'won'); add('lv:all-decided', 'Lost value', C.lv, money, 'All decided bids on record', 'coin'); add('n:all-decided', 'Decided bids', C.n, n, 'All bids on record', 'won'); add('v:all-decided', 'Bid value', C.v, money, 'All decided bids on record', 'coin'); }
    if (id === 'ltv') add('modelled-accounts', 'Accounts modelled', M.port.nLtv, n, 'Native lifetime-value model', 'building');
    if (id === 'lc') {
      add('a12:next12m', 'Support ARR due', C.a12, money, 'Next 12 months', 'cycle');
      add('hwDue:next12m', 'Hardware ends first', C.hwDue, n, 'Among support ends due in 12 months', 'hourglass');
      add('a6:next6m', 'Support ARR due soon', C.a6, money, 'Within 6 months', 'cycle');
      add('hw:all-records', 'Hardware-first records', C.hw, n, 'All non-lapsed support records', 'hourglass');
      add('aLap:current', 'Lapsed support ARR', C.aLap, money, 'Already-lapsed support records', 'lapse');
      add('n:all-records', 'Support records', C.n, n, 'All native support-term records', 'shield');
    }
    if (id === 'cp') {
      add('usable:reporting', 'Usable capacity', C.usable, tb, 'Reporting arrays · native usable basis', 'box');
      add('used:reporting', 'Capacity used', C.used, tb, 'Reporting arrays · native usable basis', 'gauge');
      add('raw:native', 'Raw capacity', C.raw, tb, 'Native capacity-model fleet', 'stack');
      add('dark:current', 'Not reporting', C.dark, n, 'Arrays without a capacity reading', 'signal');
      add('sites:current', 'Sites', C.sites, n, 'Native capacity-model sites', 'building');
      add('grow:30d', 'Filling up', C.grow, n, 'Reporting arrays · positive 30-day growth', 'gauge');
      add('n80:current', 'At least 80% full', C.n80, n, 'Reporting arrays', 'gauge');
      add('n:current', 'Arrays in scope', C.n, n, 'Reporting and non-reporting arrays', 'server');
    }
    if (id === 'svc') {
      add('sev1:open', 'Sev 1 cases', C.sev1, n, 'Open now', 'flag'); add('open:current', 'Cases open', C.open, n, 'Current case queue', 'inbox');
      add('total:all-records', 'Escalations on record', C.total, n, 'Open and closed escalation records', 'flag'); add('cases:all-records', 'Cases on record', C.cases, n, 'All native case records', 'inbox');
      if (M.cs) {
        add('surveys:12m', 'Case surveys', M.cs.nS, n, 'CSAT surveys · last 12 months', 'heart');
        add('csat:12m', 'Case satisfaction', M.cs.csat, v => v.toFixed(1) + ' / 5', 'CSAT surveys · last 12 months', 'heart');
        add('cases-opened:90d', 'Cases opened', M.cs.op, n, 'Last 90 days', 'inbox'); add('cases-closed:90d', 'Cases closed', M.cs.cl, n, 'Last 90 days', 'inbox');
      }
    }
    return out;
  }
  function aggregatePrimary(ui, id, S, value, parts, ev) {
    if (parts.length) return ui.mini.band(parts, { cap: 'What it is made of · native total', aria: 'The native aggregate composition', part: 'Part', kind: 'agg-whole', src: 'native strip part (title, flex value)' });
    const M = PRS.M, C = M[id];
    if (id === 'wl' && C && C.n) return ui.mini.band([{ v: C.w, t: prsN(C.w), l: 'Won', c: PRS_C.good }, { v: C.l, t: prsN(C.l), l: 'Lost', c: PRS_C.bad }],
      { cap: 'Decided bids · won and lost', aria: 'The native decided-bid counts, not a sum of account rates', kind: 'agg-bids', src: 'native aggregate decided-bid counts' });
    if (id === 'pr' && C && Number.isFinite(C.share)) {
      const P = ui.mini.track(value, C.share, S.max || 70, ['0%', '35%', '70%'], { name: 'Off list', cap: 'Every booking · native pricing basis' });
      P.nodes = P.nodes.filter(node => !node.classList.contains('dch-trk-v')); return P; // headline owns the visible rate
    }
    if (id === 'cx' && M.cs && Number.isFinite(M.cs.csat)) {
      const native = ev.querySelector('svg.prs-trk'), dot = native && native.querySelector('circle');
      const x = 10 + (M.cs.csat - 1) / 4 * 580, g = ui.sv('svg', { class: 'dch-svg', viewBox: '0 0 600 140', width: 600, height: 140, role: 'img', 'aria-label': 'Native case satisfaction: ' + value + ', on the 1 to 5 survey scale' });
      g.append(ui.sv('line', { class: 'dch-ax', x1: 10, x2: 590, y1: 80, y2: 80 }), ui.sv('circle', { class: 'dch-dot', cx: x, cy: 80, r: 11, fill: dot ? dot.getAttribute('fill') : PRS_C.slate }));
      [1, 3, 5].forEach(t => g.append(ui.sv('text', { class: 'dch-tx', x: 10 + (t - 1) / 4 * 580, y: 110, 'text-anchor': t === 1 ? 'start' : t === 5 ? 'end' : 'middle' }, [String(t)])));
      return { nodes: [ui.el('p', 'dk2-k dch-cap', 'Case satisfaction · last 12 months'), g], aria: 'Case satisfaction on its native 1 to 5 scale', kind: 'agg-survey-track', trace: [{ shown: value, src: 'native aggregate CSAT and survey scale' }] };
    }
    if (id === 'svc' && C && C.esc.length) {
      const svg = ev.querySelector('.unfx-port-detail svg.prs-dtk'), ticks = svg ? [...svg.querySelectorAll('text')].map(txt) : [];
      if (ticks.length > 1) return ui.mini.dots(C.esc.slice(0, 40).map(e => ({ d: e.days, t: prsN(e.days) + ' days', name: e.s, c: e.days > 180 ? PRS_C.bad : e.days > 60 ? PRS_C.warn : PRS_C.slate, aria: e.s + ': ' + prsN(e.days) + ' days open' })), ticks,
        { cap: 'Open escalations · days open', aria: 'Each native open escalation by days open', kind: 'agg-escalation-days', src: 'native escalation records and days axis' });
    }
    const line = 'No primary breakdown on file for this metric';
    return { nodes: [ui.el('p', 'dk2-k dch-cap', 'Native record'), ui.el('p', 'dk2-note', line)], aria: line, kind: 'native-absence', trace: [{ shown: line, src: 'native aggregate has no primary breakdown' }] };
  }

  /* ── the aggregate metric slide (bk rn pipe pr wl fleet lc cp svc): the native total, the native supporting figures, the
     member accounts as tiles, and what the figure is made of (or the accounts on one native scale) as the chart ── */
  const MET = { family: 'story', compose: ({ s, d, X, ui, bigFigure, supFigure, tilesFrom, leadOf }) => {
    const id = d.ex.id, S = (typeof PRS_PTM !== 'undefined' && PRS_PTM[id]) || {};
    const title = s.querySelector(':scope > .unfx-title'), claim = s.querySelector(':scope > .prs-claim'), primary = s.querySelector(':scope > .unfx-primary');
    const support = s.querySelector(':scope > .unfx-port-support'), ev = s.querySelector(':scope > .prs-ev'), chart = ev && ev.querySelector('.prs-pt-mc');
    const total = primary && primary.querySelector('.unfx-total'), basis = primary && primary.querySelector('.unfx-basis');
    if (!title || !claim || !claim.querySelector('h1') || !total || !basis || !chart) return null;
    const lead = claim.querySelector(':scope > p'), L = txt(lead), cut = L.indexOf(', account by account');
    const name = cut > 0 ? L.slice(0, cut) : (S.l || d.ex.name), period = cut > 0 ? cap1(L.slice(cut + 2).split(';')[0]) : null;
    const value = txt(total), bSpan = txt(basis.querySelector('span')), bSmall = txt(basis.querySelector('small'));
    as(title, 'dk2-title');
    /* The native claim repeats the total and member figures. Its own nonnumeric lead supplies the summary instead. */
    const sub = subOf(ui, ui.el('p', null, L));
    const facts = support ? [...support.querySelectorAll(':scope > .prs-pt-mf:not(.prs-pt-mfv)')] : [];
    const F = facts.map(f => ({ k: txt(f.querySelector(':scope > span')), v: txt(f.querySelector(':scope > b')), d: txt(f.querySelector(':scope > small')) }))
      .filter(f => f.k && f.v && !/^(In all|Across the portfolio|The largest(?: three)?|One account)$/i.test(f.k));
    /* Numeric qualifications become native supports/KPIs rather than repeating total-composition labels. */
    const big = bigFigure(name + (bSpan ? ' · ' + bSpan : ''), value, null);
    const DCH = !!(ui.mini && leadOf), allParts = STRIP.has(id) && ev ? readStrip(ev.querySelector('.unfx-port-detail .prs-sp')) : [];
    let LC = null;
    if (DCH) { try { LC = aggregatePrimary(ui, id, S, value, allParts, ev); } catch (e) { LC = null; } }
    const nativeFacts = aggregateFacts(id, PRS.M), distinct = new Set(nativeFacts.map(f => f.identity));
    F.forEach(f => { const identity = id + ':native-fact:' + clean(f.k).toLowerCase(); if (!distinct.has(identity)) { distinct.add(identity); nativeFacts.push(Object.assign({}, f, { identity, src: 'native portfolio supporting fact' })); } });
    const scopeMatch = /across\s+([\d,]+)\s+accounts?/.exec(txt(claim.querySelector('h1')));
    if (scopeMatch && id !== 'ltv') nativeFacts.push({ k: 'Accounts with a record', v: scopeMatch[1], d: 'Native ' + d.ex.name + ' model', identity: id + ':accounts-with-record', icon: 'building', src: 'native portfolio claim' });
    const rows = readRows(chart);
    /* the chart */
    const kind = id === 'pr' ? 'track' : id === 'wl' ? 'rate' : id === 'svc' ? 'days' : STRIP.has(id) ? 'strip' : null;
    let C = null;
    try { C = kind === 'strip' ? chartStrip(ui, ev, rows, bSpan, value, !!LC) : kind === 'track' ? chartTrack(ui, ev, rows, s) : kind === 'rate' ? chartRate(ui, ev, rows) : null; } catch (e) { C = null; }
    /* A member register complements the total/day visual; it is never repeated as account KPI cards. */
    if (!C && rows.length) C = chartMembers(ui, rows);
    const chartEl = C ? ui.el('div', 'dk2-chart', C.nodes, { role: 'group', 'aria-label': C.aria }) : null;
    const supportFacts = nativeFacts.slice(0, 2), sups = supportFacts.map(f => supFigure(f.k, f.v, /^The spread$/i.test(f.k) ? null : f.d));
    const ex = DCH ? leadOf(big, LC, sups) : ui.el('section', 'dk2-ex', [big, ...sups], { 'aria-label': 'The figure and what stands beside it' });
    const items = nativeFacts.slice(supportFacts.length, supportFacts.length + 6).map(f => ({ k: f.k, v: f.v,
      s: /^The spread$/i.test(f.k) ? null : f.d, identity: f.identity, icon: f.icon || (/^None on file$/i.test(f.k) ? 'inbox' : 'avg') }));
    const tiles = items.length ? narrow(tilesFrom(items, 'Distinct native aggregate facts')) : null;
    const per = tiles && period ? ui.el('p', 'dk2-period', period) : null;
    return { title, sub, ex, period: per, tiles, chart: chartEl, band: DCH ? ui.dch.band : 520, dch: DCH, keep: [claim],
      record: { agg: 'metric', big: { label: name + (bSpan ? ' · ' + bSpan : ''), value, foot: null }, nativeFoot: bSmall,
        sup: supportFacts, tiles: items.map(t => ({ k: t.k, v: t.v, s: t.s, identity: t.identity })),
        nativeFacts: nativeFacts.map(f => ({ identity: f.identity, src: f.src })), chart: C ? { kind: C.kind, trace: C.trace } : null,
        lead: LC ? { kind: LC.kind, trace: LC.trace } : null, dch: DCH ? 1 : 0, bandH: DCH ? ui.dch.band : 520 } };
  } };
  function chartMembers(ui, rows) {
    return { nodes: [ui.at(ui.cap('Account by account', 'native member figures and context'), 0, 0),
      ui.reg(rows.slice(0, 7).map(r => ({ sw: r.c, name: r.name, sub: r.sub, fig: r.fig, num: r.name, ctx: r.sub })),
        { x: 0, top: 44, w: W, aria: 'Native account figures', part: 'Account' })], kind: 'member-register', aria: 'Native account figures and context',
      trace: rows.map(r => ({ account: r.name, shown: r.fig, src: 'native portfolio member row' })) };
  }
  function chartStrip(ui, ev, rows, bSpan, value, led) {
    const all = readStrip(ev.querySelector('.unfx-port-detail .prs-sp')), per = rows.map(r => ({ k: r.name, em: r.fig, sw: r.c, parts: readStrip(r.viz && r.viz.querySelector('.prs-sp')) })).filter(b => b.parts.length);
    const list = [];
    if (all.length && !led) list.push({ k: bSpan || 'In all', parts: all });   /* dch: the whole leads; the members below */
    if (per.length && per.length <= 2) list.push(...per);
    const reg = rows.length > 2 || (!per.length && rows.length);
    if (!list.length && !(led && reg)) return null;
    const nodes = [ui.at(ui.cap(led ? 'Account by account' : 'What it is made of', list.length > 1 ? 'each band its own whole' : null), 0, 0), ...bands(ui, list, 34, led ? 340 : 272)];
    if (reg) {   /* many accounts: their figures as a register under the whole (dch: the register is the breakdown) */
      nodes.push(ui.reg(rows.slice(0, led ? 7 : 3).map(r => ({ sw: r.c, name: r.name, sub: r.sub, fig: r.fig, figSub: null, num: r.name, ctx: r.sub })), { x: 0, top: led && !list.length ? 40 : 150, w: W, aria: 'Account by account', part: 'Account' }));
    }
    return { nodes, kind: 'composition', aria: 'What it is made of: ' + list.map(b => b.k + (b.em ? ' ' + b.em : '')).join(', '),
      trace: list.flatMap(b => b.parts.map(p => ({ band: b.k, shown: p.t, label: p.l, src: 'native strip part (title, flex value)' }))) };
  }
  /* one native % scale (the native track, 0% to 70%): each account's dot, its large-deals mark, the portfolio's own rate */
  function chartTrack(ui, ev, rows, s) {
    const R = rows.map(r => ({ r, svg: r.viz && r.viz.querySelector('svg.prs-trk') })).filter(x => x.svg);
    if (!R.length || R.length > 3) return null;
    const LX = 420, TW = W - LX - 60, ref = ev.querySelector('.prs-pt-mref'), fig = s.__unfxPortfolioFigure;
    const first = R[0].svg, W0 = (first.viewBox && first.viewBox.baseVal && first.viewBox.baseVal.width) || 620;
    const ends = [...first.querySelectorAll('text')].map(t => txt(t)), lo = parseFloat(ends[0]), hi = parseFloat(ends[ends.length - 1]);
    const nodes = [ui.at(ui.cap('Off list, one scale', ends[0] + ' to ' + ends[ends.length - 1]), 0, 0)], trace = [];
    R.forEach(({ r, svg }, i) => {
      const y = 46 + i * 92, g = ui.sv('svg', { class: 'dk2a-trk', viewBox: `0 0 ${TW} 64`, width: TW, height: 64, role: 'img', 'aria-label': r.name + ': ' + r.fig + ' off list' });
      g.append(ui.sv('line', { class: 'dk2a-trk-l', x1: 0, x2: TW, y1: 22.5, y2: 22.5 }));
      [...svg.querySelectorAll('line.prs-trk-m')].forEach((m, j) => { const x = +m.getAttribute('x1') / W0 * TW; g.append(ui.sv('line', { class: 'dk2a-trk-m', x1: x, x2: x, y1: 12, y2: 33 })); });
      [...svg.querySelectorAll('text')].forEach(t => { const x = +t.getAttribute('x') / W0 * TW, a = t.getAttribute('text-anchor') || 'start'; g.append(ui.sv('text', { class: 'dk2a-trk-t', x: Math.max(0, Math.min(TW, x)), y: 54, 'text-anchor': a }, [txt(t)])); });
      const dot = svg.querySelector('circle'), dx = dot ? +dot.getAttribute('cx') / W0 * TW : 0;
      g.append(ui.sv('rect', { class: 'dk2a-trk-b', x: 0, y: 18, width: Math.max(2, dx), height: 9, rx: 4.5, fill: r.c }), ui.sv('circle', { cx: dx, cy: 22.5, r: 10, fill: r.c, stroke: '#FFFFFF', 'stroke-width': 3 }));
      const lab = ui.el('div', 'dk2a-tl', [swatch(r.c), ui.el('b', null, r.name), ui.el('small', null, r.sub)]);
      const val = ui.el('b', 'dk2a-trk-v', r.fig, { 'data-dk2-num': r.name, 'data-dk2-ctx': r.sub, style: `left:${Math.round(LX + dx + 18)}px;top:${y + 4}px` });
      nodes.push(ui.at(lab, 0, y), ui.at(ui.el('div', 'dk2a-trkw', g, { tabindex: '0', 'data-dk2-part': 'Account', 'data-dk2-name': r.name, 'data-dk2-value': r.fig, 'aria-label': r.name + ' · ' + r.fig + ' · ' + r.sub }), LX, y, TW, 64), val);
      trace.push({ account: r.name, shown: r.fig, x: Math.round(dx), src: 'native track (dot cx, marks, labels)' });
    });
    if (ref && fig && Number.isFinite(+fig.to) && Number.isFinite(lo) && hi > lo) {
      const x = LX + (+fig.to - lo) / (hi - lo) * TW, h = 46 + R.length * 92 - 30;
      nodes.push(ui.at(ui.el('i', 'dk2a-ref', null, { 'aria-hidden': 'true' }), Math.round(x), 30, null, h - 30));
      trace.push({ shown: txt(ref), x: Math.round(x - LX), src: 'native total (data-to) on the native track scale' });
    }
    return { nodes, kind: 'track', aria: 'Off list, account by account, on one scale', trace };
  }
  /* decided bids won: the native bars on one % scale (their native widths), the portfolio's rate, every bid as a mark */
  function chartRate(ui, ev, rows) {
    const chart = ev.querySelector('.prs-pt-mc'), BW = chart.classList.contains('prs-pt-mcr') ? 840 : 560, ref = ev.querySelector('.prs-pt-mref');
    const refPx = parseFloat(chart.style.getPropertyValue('--ref'));
    if (!rows.length || rows.length > 3) return null;
    const LX = 420, TW = 760, MX = LX + TW + 56, nodes = [ui.at(ui.cap('Decided bids won, one scale', 'every bid a mark'), 0, 0)], trace = [];
    rows.forEach((r, i) => {
      const y = 46 + i * 92, w = Math.max(3, r.bw / BW * TW);
      nodes.push(ui.at(ui.el('div', 'dk2a-tl', [swatch(r.c), ui.el('b', null, r.name), ui.el('small', null, r.sub)]), 0, y),
        ui.at(ui.el('div', 'dk2a-rt', [ui.el('i', null, null, { style: `width:${w.toFixed(1)}px;background:${r.c}` })], { tabindex: '0', 'data-dk2-part': 'Account', 'data-dk2-name': r.name, 'data-dk2-value': r.fig, 'aria-label': r.name + ' · ' + r.fig + ' · ' + r.sub }), LX, y + 8, TW, 30),
        ui.at(ui.el('b', 'dk2a-rt-v', r.fig, { 'data-dk2-num': r.name, 'data-dk2-ctx': r.sub }), Math.round(LX + w + 14), y + 6));
      const marks = r.viz ? [...r.viz.querySelectorAll('svg rect')].sort((a, b) => (+a.getAttribute('y') - +b.getAttribute('y')) || (+a.getAttribute('x') - +b.getAttribute('x'))) : [];
      if (marks.length) nodes.push(ui.at(ui.el('div', 'dk2a-mk', marks.slice(0, Math.floor((W - MX) / 24)).map(m => ui.el('i', null, null, { style: 'background:' + m.getAttribute('fill') })), { role: 'img', 'aria-label': r.sub }), MX, y + 6));
      trace.push({ account: r.name, shown: r.fig, width: Math.round(w), marks: marks.length, src: 'native bar width / native field marks' });
    });
    if (ref && refPx > 0) {
      const x = LX + refPx / BW * TW;
      nodes.push(ui.at(ui.el('i', 'dk2a-ref', null, { 'aria-hidden': 'true' }), Math.round(x), 30, null, rows.length * 92 - 14));
      trace.push({ shown: txt(ref), src: 'native reference (--ref px on the native bar scale)' });
    }
    return { nodes, kind: 'rate', aria: 'Decided bids won, account by account, on one scale', trace };
  }
  /* open escalations by days open: the portfolio's own track (one scale), each escalation a dot in its account's row */
  function chartDays(ui, ev, rows) {
    const svg = ev.querySelector('.unfx-port-detail svg.prs-dtk'), esc = (PRS.M.svc && PRS.M.svc.esc) || [];
    if (!svg) return null;
    const W0 = (svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width) || 620, dots = [...svg.querySelectorAll('circle')], labels = [...svg.querySelectorAll('text')].map(txt);
    const names = rows.map(r => r.name), LX = 420, TW = W - LX - 40, trace = [];
    const nodes = [ui.at(ui.cap('Open escalations by days open', 'one scale, each a dot'), 0, 0)];
    const rowsShown = rows.slice(0, 3);
    rowsShown.forEach((r, i) => {
      const y = 46 + i * 84, g = ui.sv('svg', { class: 'dk2a-trk', viewBox: `0 0 ${TW} 56`, width: TW, height: 56, role: 'img', 'aria-label': r.name + ': ' + r.fig + ' open escalations' });
      g.append(ui.sv('line', { class: 'dk2a-trk-l', x1: 0, x2: TW, y1: 26.5, y2: 26.5 }));
      dots.forEach((c, j) => { const e = esc[j]; if (!e || e.a !== r.name) return; const x = (+c.getAttribute('cx') - 8) / (W0 - 16) * (TW - 16) + 8, lane = ((j % 3) - 1) * 13;
        g.append(ui.sv('circle', { cx: x, cy: 26.5 + lane, r: 7.5, fill: c.getAttribute('fill'), 'fill-opacity': .92 })); });
      nodes.push(ui.at(ui.el('div', 'dk2a-tl', [swatch(r.c), ui.el('b', null, [r.name, ' ', ui.el('span', 'dk2a-tl-n', r.fig, { 'data-dk2-num': r.name, 'data-dk2-ctx': r.sub })]), ui.el('small', null, r.sub)]), 0, y),
        ui.at(ui.el('div', 'dk2a-trkw', g, { tabindex: '0', 'data-dk2-part': 'Account', 'data-dk2-name': r.name, 'data-dk2-value': r.fig, 'aria-label': r.name + ' · ' + r.fig + ' · ' + r.sub }), LX, y, TW, 56));
      trace.push({ account: r.name, shown: r.fig, dots: esc.filter((e, j) => j < dots.length && e.a === r.name).length, src: 'native portfolio track (cx, fill) with the model escalation order (account)' });
    });
    const ay = 46 + rowsShown.length * 84 + 2;
    nodes.push(ui.at(ui.el('i', 'dk2a-ax-l', null, { 'aria-hidden': 'true' }), LX, ay, TW), ui.at(ui.el('p', 'dk2a-ax', labels[0] || ''), LX, ay + 6), ui.at(ui.el('p', 'dk2a-ax dk2a-ax-r', labels[labels.length - 1] || '', { style: `left:auto;right:${W - LX - TW}px` }), LX, ay + 6));
    nodes[nodes.length - 1].style.left = 'auto';
    return { nodes, kind: 'days', aria: 'Open escalations by days open, account by account', trace };
  }

  /* ── the portfolio (ov): bookings as the figure, the accounts beside it, the rest of the six as tiles, the member accounts
     and their health on the native scale as the chart ── */
  const OV = { family: 'story', compose: ({ s, X, ui, bigFigure, supFigure, tilesFrom, icon }) => {
    const root = s.querySelector(':scope > .prs-pt-ov'), title = s.querySelector(':scope > .unfx-title'), claim = root && root.querySelector('.prs-claim');
    if (!root || !title || !claim || !claim.querySelector('h1')) return null;
    const kps = [...root.querySelectorAll('.prs-pt-kp')].map(n => ({ n, l: txt(n.querySelector('.prs-pt-kl')), v: txt(n.querySelector('.prs-pt-kt > b')), s: txt(n.querySelector('.prs-pt-kt > small')) })).filter(k => k.l && k.v);
    const kp = l => kps.find(k => k.l === l), acc = kp('Accounts');
    const lead = ['Bookings, 12 months', 'Arrays installed', 'Open escalations'].map(kp).find(Boolean) || acc;
    if (!lead) return null;
    as(title, 'dk2-title'); claimSub(ui, claim);
    const ex = ui.el('section', 'dk2-ex', [bigFigure(lead.l, lead.v, lead.s || null), acc && acc !== lead ? supFigure(acc.l, acc.v, acc.s) : null].filter(Boolean), { 'aria-label': 'The figure and what stands beside it' });
    const IC = { 'Open pipeline': 'funnel', 'Renewals due, 12 months': 'cycle', 'Arrays installed': 'server', 'Open escalations': 'flag', 'Bookings, 12 months': 'coin' };
    const rest = kps.filter(k => k !== lead && k !== acc);
    const tiles = rest.length ? tilesFrom(rest.slice(0, 5).map(k => ({ k: k.l, v: k.v, s: k.s, icon: IC[k.l] || 'avg' })), 'The portfolio') : null;
    /* the chart: one card an account (the native composition nodes), then account health on the native 0-100 scale */
    const nodesA = [...root.querySelectorAll('.unfx-account-node')], cap0 = txt(root.querySelector('.unfx-ov-composition figcaption')) || 'The accounts';
    const cards = nodesA.slice(0, 4).map(n => {
      const c = n.style.getPropertyValue('--unfx-account-color') || '#D8D1C5', ind = n.querySelector('.unfx-ov-industry > span'), sub = txt(n.querySelector('.unfx-ov-subaccounts > span')), h = txt(n.querySelector('.unfx-ov-account-health > span'));
      return ui.el('div', 'dk2a-acc', [swatch(c.trim()), ui.el('b', null, txt(n.querySelector('.unfx-ov-account-name'))), ui.el('small', 'dk2a-acc-id', txt(n.querySelector('.unfx-ov-account-id'))),
        ui.el('span', 'dk2a-acc-l', [ind ? own(ind) : null, ind && ind.querySelector('small') ? ' · ' + txt(ind.querySelector('small')) : null].filter(Boolean).join('')), ui.el('span', 'dk2a-acc-r', [sub, h].filter(Boolean).join(' · '))],
        { tabindex: '0', 'data-dk2-part': 'Account', 'data-dk2-name': txt(n.querySelector('.unfx-ov-account-name')), 'aria-label': n.getAttribute('title') || txt(n) });
    });
    const nodes = [ui.at(ui.cap(cap0), 0, 0)];
    const cw = (W - 24 * (Math.max(1, cards.length) - 1)) / Math.max(1, cards.length);
    cards.forEach((c, i) => nodes.push(ui.at(c, Math.round(i * (cw + 24)), 30, Math.round(cw), 82)));
    const hz = root.querySelector('.prs-pt-hz'), hsvg = hz && hz.querySelector('svg.prs-pt-hzs');
    if (hsvg) {
      const W0 = 1696, L0 = 8, R0 = 1688, sx = x => (x - L0) / (R0 - L0) * (W - 16) + 8, base = 92;
      const g = ui.sv('svg', { class: 'dk2a-hz', viewBox: `0 0 ${W} 150`, width: W, height: 150, role: 'img', 'aria-label': hsvg.getAttribute('aria-label') || '' });
      [...hsvg.querySelectorAll('rect.prs-pt-hzb')].forEach(rc => g.append(ui.sv('rect', { x: sx(+rc.getAttribute('x')), y: base - 5, width: +rc.getAttribute('width') / (R0 - L0) * (W - 16), height: 10, rx: 5, fill: rc.getAttribute('fill'), 'fill-opacity': .26 })));
      [...hsvg.querySelectorAll('text.prs-pt-hzt')].forEach(t => g.append(ui.sv('text', { class: 'dk2a-hz-t', x: sx(+t.getAttribute('x')), y: base + 38, 'text-anchor': 'middle' }, [txt(t)])));
      /* the dots and their names at the native heights (the native svg is the same 150 px tall), x on the wider scale */
      [...hsvg.querySelectorAll('g.prs-pt-hzd')].forEach(gd => { const c = gd.querySelector('circle'), t = gd.querySelector('text'); if (!c) return;
        g.append(ui.sv('circle', { cx: sx(+c.getAttribute('cx')), cy: +c.getAttribute('cy'), r: 11, fill: c.getAttribute('fill'), stroke: '#FFFFFF', 'stroke-width': 2.5 }));
        if (t) g.append(ui.sv('text', { class: 'dk2a-hz-n', x: Math.max(130, Math.min(W - 130, sx(+t.getAttribute('x')))), y: +t.getAttribute('y'), 'text-anchor': 'middle' }, [txt(t)])); });
      nodes.push(ui.at(ui.cap(own(hz.querySelector('.prs-pt-hzh')) || 'Account health'), 0, 134), ui.at(ui.el('div', 'dk2a-hzw', g, { tabindex: '0', 'data-dk2-part': 'Chart', 'data-dk2-name': 'Account health', 'aria-label': hsvg.getAttribute('aria-label') || 'Account health' }), 0, 150, W, 150));
    }
    return { title, sub: claim, ex, tiles, chart: ui.el('div', 'dk2-chart', nodes, { role: 'group', 'aria-label': 'The accounts and their health' }),
      record: { agg: 'portfolio', big: { label: lead.l, value: lead.v, foot: lead.s }, sup: acc && acc !== lead ? [acc] : [], tiles: rest.map(k => ({ k: k.l, v: k.v, s: k.s })), accounts: nodesA.length } };
  } };

  /* ── where the book sits: the first figure, the two beside it, each split by account as a band (its own whole) ── */
  const BOOK = { family: 'story', compose: ({ s, ui, bigFigure, supFigure }) => {
    const root = s.querySelector(':scope > .prs-pt-book'), title = s.querySelector(':scope > .unfx-title'), claim = root && root.querySelector('.prs-claim');
    if (!root || !title || !claim || !claim.querySelector('h1')) return null;
    const heads = [...root.querySelectorAll('.prs-pt-bm, .prs-pt-bs2')].map(box => {
      const h = box.querySelector('.prs-pt-bh'), tm = box.querySelector('.prs-pt-tm');
      return h && tm ? { l: txt(h.querySelector('span')), v: txt(h.querySelector('b')), d: txt(h.querySelector('small')), tls: [...tm.querySelectorAll('.prs-pt-tl')] } : null;
    }).filter(Boolean);
    if (!heads.length) return null;
    as(title, 'dk2-title');
    const sub = subOf(ui, ui.el('p', null, txt(claim.querySelector(':scope > p'))));
    heads.forEach(h => { h.d = h.d.split(' · ')[0]; });   // concentration is already visible in the member breakdown
    const ex = ui.el('section', 'dk2-ex', [bigFigure(heads[0].l, heads[0].v, heads[0].d), ...heads.slice(1, 3).map(h => supFigure(h.l, h.v, h.d))], { 'aria-label': 'The figure and what stands beside it' });
    const K = { 'Bookings, 12 months': 'bk', 'Renewals due, next 12 months': 'rn', 'Open pipeline': 'pipe', 'Arrays installed': 'fleet' };
    const list = heads.map(h => {
      const k = K[h.l], F = (typeof PRS_PTF !== 'undefined' && PRS_PTF[k]) || null;
      const parts = h.tls.map(tl => { const t = tl.getAttribute('title') || '', i = t.indexOf(': '), rest = t.slice(i + 2), j = rest.indexOf(' · '), m = (PRS.M.port.ms || []).find(x => x.id === tl.dataset.k), c = hexOf(tl);
        return { v: F && m ? Number(F.f(m.M)) || 0 : 0, c, ink: inkOf(c), l: t.slice(0, i), t: j < 0 ? rest : rest.slice(0, j), s: j < 0 ? '' : rest.slice(j + 3), k: tl.dataset.k || null }; }).filter(p => p.v > 0 && p.l);
      return parts.length ? { k: h.l, em: null, parts, part: 'Account' } : null;   // the whole value is already in the exhibit, members are new information
    }).filter(Boolean);
    const lg = root.querySelector('.prs-pt-lg'), key = lg ? ui.el('ul', 'dk2-key', [...lg.children].map(sp => ui.el('li', null, [ui.el('i', null, null, { style: 'background:' + hexOf(sp.querySelector('i')) }), own(sp)]))) : null;
    const nodes = [ui.at(ui.cap('Each figure split by account', 'each band its own whole'), 0, 0)].concat(bands(ui, list, 40, 400));
    if (key) { ui.at(key, 0, 1); key.style.left = 'auto'; key.style.right = '0px'; nodes.push(key); }
    return { title, sub, ex, keep: [claim], chart: ui.el('div', 'dk2-chart dk2a-tall', nodes, { role: 'group', 'aria-label': 'Each figure split by account' }),
      record: { agg: 'book', big: { label: heads[0].l, value: heads[0].v, foot: heads[0].d }, sup: heads.slice(1, 3).map(h => ({ k: h.l, v: h.v, d: h.d })), chart: { kind: 'account-bands', trace: list.flatMap(b => b.parts.map(p => ({ band: b.k, shown: p.t, share: p.s, label: p.l, src: 'native treemap tile title; width from PRS_PTF on the member model' }))) } } };
  } };

  /* ── what needs a look: the six facts for every account, the native register on a plate ── */
  const LOOK = { family: 'story', compose: ({ s, ui }) => {
    const root = s.querySelector(':scope > .prs-pt-look'), title = s.querySelector(':scope > .unfx-title'), claim = root && root.querySelector('.prs-claim'), tb = root && root.querySelector('.prs-pt-t');
    if (!root || !title || !claim || !claim.querySelector('h1') || !tb) return null;
    const head = tb.querySelector('.prs-pt-th'), body = [...tb.querySelectorAll('.prs-pt-tr:not(.prs-pt-th)')];
    if (!head) return null;
    as(title, 'dk2-title'); claimSub(ui, claim);
    const lead = claim.querySelector(':scope > p'), cols = [...head.children].map(c => ({ t: txt(c), lk: c.classList.contains('prs-pt-lk') }));
    const hr = ui.el('div', 'dk2a-tr dk2a-th', cols.map((c, i) => ui.el('span', c.lk ? 'dk2a-lk' : null, [c.lk ? ui.icon('lock', 'dk2a-lki') : null, c.t])), { role: 'row' });
    const rows = body.map(r => {
      const cells = [...r.children], nm = txt(cells[0]);
      return ui.el('div', 'dk2a-tr', cells.map((c, i) => {
        if (i === 0) return ui.el('span', 'dk2a-tn', nm, { title: (c.querySelector('b') || c).getAttribute('title') || nm });
        const dot = c.querySelector('i'), v = txt(c.querySelector('b')) || txt(c), none = c.classList.contains('prs-pt-c0') || !c.querySelector('b');
        return ui.el('span', none ? 'dk2a-c0' : 'dk2a-c', none ? v : [dot ? ui.el('i', null, null, { style: 'background:' + hexOf(dot) }) : null, ui.el('b', null, v, { 'data-dk2-num': cols[i] ? cols[i].t : 'Fact', 'data-dk2-ctx': nm })]);
      }), { role: 'row', tabindex: '0', 'data-dk2-part': 'Account', 'data-dk2-name': nm, 'aria-label': cells.map((c, i) => (cols[i] ? cols[i].t + ': ' : '') + txt(c)).join(' · ') });
    });
    const notes = [...tb.querySelectorAll(':scope > .prs-pt-more, :scope > .prs-pt-none')].map(p => ui.el('p', 'dk2a-tnote', txt(p)));
    /* rows as tall as a few accounts allow; the plate as tall as its register (no empty plate under two rows) */
    const rh = Math.round(Math.max(64, Math.min(104, 440 / Math.max(1, rows.length)))), ch = Math.min(680, 70 + 56 + rows.length * rh + notes.length * 40 + 44);
    const plate = ui.el('div', 'dk2a-tb', [hr, ...rows, ...notes], { role: 'table', 'aria-label': 'Six facts, account by account', style: '--dk2a-rh:' + rh + 'px' });
    const nodes = [lead ? ui.at(ui.el('p', 'dk2-cap dk2a-lead', txt(lead)), 32, 26) : null, ui.at(plate, 32, 70, W - 64)].filter(Boolean);
    return { title, sub: claim, chart: ui.el('div', 'dk2-chart dk2a-card', nodes, { role: 'group', 'aria-label': 'What needs a look, account by account', style: 'height:' + ch + 'px' }),
      record: { agg: 'look', cols: cols.map(c => c.t), rows: body.map(r => txt(r)) } };
  } };

  /* ── the brief area slide (ch-* at brief depth): the area's lead metric as the figure, the next two beside it, the area's
     other native figures and facts as tiles (no repeats), and who holds each figure as the one chart ── */
  const AREA = { family: 'story', compose: ({ s, ui, bigFigure, supFigure, tilesFrom, icon }) => {
    const ar = s.querySelector(':scope > .prs-ar'), l = ar && ar.querySelector('.prs-ar-l');
    const eb = l && l.querySelector('.prs-ar-eb'), h = l && l.querySelector('.prs-ar-t'), c = l && l.querySelector('.prs-ar-c'), ix = l && l.querySelector('.prs-ar-ix');
    if (!h || !c || !ix) return null;
    const rows = [...ar.querySelectorAll('.prs-ar-row')].map(r => ({ r, tab: r.dataset.tab, k: txt(r.querySelector('.prs-ar-k')), fig: txt(r.querySelector('.prs-ar-fig')), u: txt(r.querySelector('.prs-ar-v > i')), cap: txt(r.querySelector('.prs-ar-cap')),
      chip: txt(r.querySelector('.prs-ar-ch')), facts: [...r.querySelectorAll('.prs-ar-f > span')].map(txt).filter(Boolean), viz: r.querySelector('.prs-ar-viz') })).filter(x => x.k && x.fig);
    rows.forEach(x => { x.id = ({ Escalations: 'svc', Cases: 'cases', Experience: 'cx' })[x.k] || x.tab; });
    as(h, 'dk2-title', ['prs-r', 'prs-ar-t']); h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '1');
    /* Isolate Reliability's exact native clause without rewriting it; remove only repeated non-rel clauses. */
    const relRow = rows.find(x => x.tab === 'rel'), relClause = relRow ? clean(relRow.fig + ' ' + relRow.cap) : null;
    const canIsolateRel = !!relClause && txt(c).includes(relClause);
    const sub = subOf(ui, relRow && !canIsolateRel ? as(c, '', ['prs-r', 'prs-ar-c']) : ui.el('p', null, canIsolateRel ? relClause + '.' : txt(eb) || rows.map(x => x.k).join(' · ')));
    /* the index: every tab of the area and where it is (native states; a locked one keeps its lock) */
    const items = [...ix.children].map(li => { const st = (/prs-ar-ix-(\w+)/.exec(li.className) || [])[1] || 'on', nm = own(li.querySelector('span')) || txt(li.querySelector('span'));
      return ui.el('span', 'dk2a-ix-i dk2a-ix-' + st, [st === 'lk' ? ui.icon('lock', 'dk2a-lki') : null, ui.el('b', null, nm), ui.el('em', null, txt(li.querySelector('em')))]); });
    const period = ui.el('p', 'dk2-period dk2a-ix', items, { 'aria-label': 'In this area: ' + [...ix.children].map(txt).join('; ') });
    if (!rows.length) {   /* nothing in the area is open or on record: the native sentence, said once */
      return { title: h, sub, period, chart: emptyPlate(ui, icon, txt(ar.querySelector('.prs-ar-none')) || txt(c), null), record: { agg: 'area', rows: 0 } };
    }
    const val = x => x.fig + (x.u ? ' ' + x.u : '');
    s.__dk2aLead = rows[0].tab || null;
    const big = bigFigure(x0(rows).k + ' · ' + x0(rows).cap, val(x0(rows)), x0(rows).chip || null);
    const supportRows = rows.slice(1, 3);
    rows.slice(3).filter(x => x.tab === 'rel').forEach(x => supportRows.push(x)); // protected Reliability formatting exception
    const sups = supportRows.map(x => supFigure(x.k, val(x), x.cap));
    const DCH = !!(ui.mini && ui.leadOf), leadRow = rows[0], leadParts = readStrip(leadRow.viz && leadRow.viz.querySelector(':scope > .prs-sp'));
    let LC = null;
    if (DCH && leadRow.tab !== 'rel') LC = aggregatePrimary(ui, leadRow.id, (typeof PRS_PTM !== 'undefined' && PRS_PTM[leadRow.id]) || {}, val(leadRow), leadParts, ar);
    const ex = DCH && LC ? ui.leadOf(big, LC, sups) : ui.el('section', 'dk2-ex', [big, ...sups], { 'aria-label': 'The figure and what stands beside it' });
    /* Only the next metric(s) appear below: never a second copy of the lead's member composition. */
    const bottomRows = rows.slice(1).filter(x => x.tab !== 'rel'), list = bottomRows.map(x => {
      const parts = readStrip(x.viz && x.viz.querySelector(':scope > .prs-sp'));
      return parts.length && parts.every(p => p.k) ? { k: x.k, em: null, parts, part: 'Account' } : null;
    }).filter(Boolean).slice(0, 2);
    let chart = list.length ? ui.el('div', 'dk2-chart', [ui.at(ui.cap('Who holds the other figures', list.length > 1 ? 'each band its own whole' : 'by account'), 0, 0), ...bands(ui, list, 34, 340)], { role: 'group', 'aria-label': 'Who holds the other figures: ' + list.map(b => b.k).join(', ') }) : null;
    let nextTrace = [];
    if (!chart && bottomRows.length && DCH) {
      const x = bottomRows[0], parts = readStrip(x.viz && x.viz.querySelector(':scope > .prs-sp'));
      const next = aggregatePrimary(ui, x.id, (typeof PRS_PTM !== 'undefined' && PRS_PTM[x.id]) || {}, val(x), parts, ar);
      if (next.kind !== 'native-absence') { nextTrace = next.trace; chart = ui.el('div', 'dk2-chart', [ui.at(ui.cap(x.k + ' · ' + x.cap), 0, 0), ui.at(ui.el('div', 'dch-chart', next.nodes, { role: 'group', 'aria-label': next.aria, style: 'position:absolute;left:0;top:48px;width:600px;height:140px' }), 0, 48)], { role: 'group', 'aria-label': x.k + ' · complementary native evidence' }); }
    }
    const tl = [], seen = new Set();
    /* Preserve existing protected Reliability fact strings; all other candidates come from already aggregated fields. */
    rows.filter(x => x.tab === 'rel').forEach(x => x.facts.map(splitLead).filter(Boolean).forEach(p => {
      const identity = 'rel:' + clean(p.s).toLowerCase(); seen.add(identity); tl.push({ k: x.k, v: p.v, s: p.s, identity, icon: ICON[x.k] || 'avg' });
    }));
    const queues = rows.filter(x => x.tab !== 'rel').map(x => aggregateFacts(x.id, PRS.M));
    if (leadRow.chip) {
      const owned = { ltv: ['ltv:modelled-accounts'], lc: ['lc:a12:next12m'], cp: ['cp:n80:current'],
        svc: ['svc:sev1:open'], rn: ['rn:ren:events12m', 'rn:dec:event12m'] }[leadRow.id] || [];
      owned.forEach(identity => seen.add(identity));
    }
    if ([leadRow, ...supportRows].some(x => x.k === 'Cases')) seen.add('svc:cases-opened:90d');
    if ([leadRow, ...supportRows].some(x => x.k === 'Experience')) seen.add('svc:csat:12m');
    for (let round = 0; tl.length < 6 && queues.some(q => q.length); round++) queues.forEach(q => {
      while (tl.length < 6 && q.length) { const f = q.shift(); if (seen.has(f.identity)) continue; seen.add(f.identity);
        tl.push({ k: f.k, v: f.v, s: f.d, identity: f.identity, icon: f.icon }); break; }
    });
    const tiles = tl.length ? narrow(tilesFrom(tl.slice(0, 6), 'The area’s distinct native figures')) : null;
    return { title: h, sub, ex, period, tiles, chart, keep: [eb, sub.contains(c) ? null : c].filter(Boolean), band: DCH ? ui.dch.band : 520, dch: DCH,
      record: { agg: 'area', big: { label: x0(rows).k + ' · ' + x0(rows).cap, value: val(x0(rows)), foot: x0(rows).chip }, sup: supportRows.map(x => ({ k: x.k, v: val(x), d: x.cap })),
        tiles: tl.slice(0, 6).map(t => ({ k: t.k, v: t.v, s: t.s, identity: t.identity })), index: [...ix.children].map(txt),
        lead: LC ? { kind: LC.kind, metric: leadRow.id, trace: LC.trace } : null, dch: DCH ? 1 : 0, bandH: DCH ? ui.dch.band : 520,
        exceptions: supportRows.length > 2 ? ['Protected Reliability row retained as a third support'] : [],
        chart: { kind: list.length ? 'account-bands' : chart ? 'native-next-metric' : 'native-absence', trace: list.length ? list.flatMap(b => b.parts.map(p => ({ band: b.k, shown: p.t, label: p.l, src: 'native strip part (prsPtArea)' }))) : nextTrace } } };
  } };
  const x0 = rows => rows[0];
  const narrow = t => { if (t && t.children.length === 1) t.style.setProperty('--dk2-n', 3); return t; };

  /* ── the empty state: a slide whose native builder found nothing on file (prsPtNone): said plainly, the accounts read ── */
  function emptyPlate(ui, icon, line, accounts) {
    const kids = [ui.el('span', 'dk2a-em-ic', icon('inbox', 'dk2a-em-i'), { 'aria-hidden': 'true' }), ui.el('p', 'dk2a-em-t', line)];
    if (accounts && accounts.length) kids.push(ui.el('p', 'dk2a-em-k', accounts.label), ui.el('ul', 'dk2a-em-l', accounts.map(a => ui.el('li', null, [swatch(a.c), ui.el('b', null, a.name)], { tabindex: '0', 'data-dk2-part': 'Account', 'data-dk2-name': a.name, 'aria-label': a.name }))));
    return ui.el('div', 'dk2-chart dk2a-card dk2a-empty', [ui.el('div', 'dk2a-em', kids)], { role: 'group', 'aria-label': line });
  }
  const EMPTY = { family: 'story', compose: ({ s, X, ui, icon }) => {
    const title = s.querySelector(':scope > .unfx-title'), raw = s.querySelector(':scope > .prs-pt'), claim = raw && raw.querySelector('.prs-claim'), p = claim && claim.querySelector('p');
    if (!title || !p) return null;
    as(title, 'dk2-title');
    const line = txt(p), sub = subOf(ui, as(p, '', ['prs-r']));
    const col = memberColour(X), pg = s.querySelector('.prs-ft-pg'), nAcc = (/^(\d+ accounts?)/.exec(txt(pg)) || [])[1];
    const acc = (PRS.M.port.ms || []).map(m => ({ name: m.name, id: m.id, c: col.get(m.id) || '#D8D1C5' })); acc.label = nAcc ? nAcc + ' read' : '';
    return { title, sub, chart: emptyPlate(ui, icon, line, acc), keep: [raw], record: { agg: 'empty', line, accounts: acc.map(a => a.name) } };
  } };

  /* ── the cover: Phase 1's adapter as is; a name longer than two lines of the cover's 104 px title is set at 72 px ── */
  const COVER = base => ({ family: 'cover', compose: ctx => { const P = base.compose(ctx); if (!P || !P.face) return P; const h = P.face.querySelector('.dk2-cv-h');
    if (h && ctx.ui.fw(txt(h), 104, 700) > 1400) P.face.classList.add('dk2a-cv-long'); P.face.classList.add('dk2a-cv'); return P; } });

  /* ── the master's hooks ── */
  function eligible(s, d, X, ADAPT) {
    if (!isAgg() || !d || !d.ex || !s || !s.classList || (X.thumb && !X.print) || !s.classList.contains('unfx-' + d.ex.id)) return null;
    const id = d.ex.id;
    if (id === 'cover') return ADAPT.cover ? COVER(ADAPT.cover) : null;
    if (id === 'close') return ADAPT.close || null;
    if (/^ch-/.test(id)) return PRS.depth === 'brief' ? AREA : (ADAPT[id] || null);
    if (id === 'ov') return s.classList.contains('unfx-portfolio-portrait') ? OV : null;
    if (id === 'p-book') return BOOK;
    if (id === 'p-look') return LOOK;
    if (id === 'rel') return prsTabAccess(X, 'rel').ok ? ADAPT.rel || null : null;          /* frame only: rel's content unchanged */
    if (METRIC.has(id)) {
      if (!prsTabAccess(X, id).ok) return null;                                              /* a locked metric keeps its native state */
      if (s.classList.contains('unfx-portfolio-metric') && s.__unfxPortfolioFigure) return MET;
      if (s.classList.contains('unfx-native-state') && s.querySelector(':scope > .prs-pt')) return EMPTY;
    }
    return null;
  }
  function acct() {
    if (!isAgg()) return null;
    const ui = window.__dk2.ui, n = PRS.M.port.n;
    return [ui.el('small', 'dk2a-kind', scopeWord()), ui.el('b', null, PRS.M.name), ui.el('small', null, typeof prsPl === 'function' ? prsPl(n, 'account') : n + ' accounts')];
  }

  /* ── View drill-down on an aggregate: a popover of the member accounts; each opens that account's own tab and view ── */
  function act(s, d, X, F) {
    if (!isAgg() || X.print || X.thumb) return null;
    /* the slide's own ex.drill; a brief area slide has none, so its lead metric's (as the brief deck does) */
    const lx = !d.ex.drill && s.__dk2aLead && typeof prsExOf === 'function' ? prsExOf(s.__dk2aLead) : null, drill = d.ex.drill || (lx && lx.drill) || null;
    if (!drill) return null;
    const ui = window.__dk2.ui, ms = PRS.M.port.ms || []; if (!ms.length) return null;
    const tab = drill[1] || (typeof PRS_TABN !== 'undefined' && PRS_TABN[lx ? s.__dk2aLead : d.ex.id]) || d.ex.name, tip = 'dk2a-tip-' + d.ex.id;
    const btn = ui.el('button', 'dk2-drill dk2a-drill', [ui.el('span', null, 'View drill-down'), ui.el('i', 'dk2-drill-ar', ui.icon('arrow', 'dk2-icn'), { 'aria-hidden': 'true' })],
      { type: 'button', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-label': `View drill-down: choose an account to open ${tab} for`, 'aria-describedby': tip });
    btn.addEventListener('pointerdown', e => e.stopPropagation());
    btn.addEventListener('click', e => { e.stopPropagation(); pop(btn, drill, X, tab); });
    return ui.el('div', 'dk2-act', [btn, ui.el('span', 'dk2-tip', ['Opens ', ui.el('b', null, tab), ' for one of the ' + (typeof prsPl === 'function' ? prsPl(ms.length, 'account') : ms.length + ' accounts')], { id: tip, role: 'tooltip' })]);
  }
  function go(id, sec, view) {
    try { if (window.__dk2 && window.__dk2.finish) window.__dk2.finish(); } catch (e) { /* none */ }
    prsClose(); setTimeout(() => { try { hmOpenView(id, sec, view || undefined); } catch (e) { try { c360Err(e, 'present:dk2a-drill'); } catch (e2) { /* none */ } } }, 180);   /* as prsDrill, with the member's own id */
  }
  function pop(btn, drill, X, tab) {
    if (PRS.layer && PRS.layer.type === 'dk2a-drill') { prsLayerClose(); return; }
    const ui = window.__dk2.ui, ms = (PRS.M.port.ms || []).slice(), col = memberColour(X), [sec, view] = drill;
    const items = ms.map(m => { const b = ui.el('button', 'dk2a-pop-a', [swatch(col.get(m.id) || '#D8D1C5'), ui.el('span', null, [ui.el('b', null, m.name), ui.el('small', null, m.id)]), ui.el('i', 'dk2a-pop-ar', ui.icon('arrow', 'dk2-icn'), { 'aria-hidden': 'true' })],
      { type: 'button', 'data-dk2a-id': m.id, 'aria-label': `Open ${tab} for ${m.name} (${m.id})` });
      b.addEventListener('click', e => { e.stopPropagation(); prsLayerClose(true); go(m.id, sec, view); }); return ui.el('li', null, b); });
    const el = ui.el('div', 'dk2a-pop', [ui.el('p', 'dk2a-pop-h', ['Open ', ui.el('b', null, tab), ' in Sentinel']), ui.el('p', 'dk2a-pop-s', scopeWord() + ' · ' + PRS.M.name), ui.el('ul', null, items)],
      { role: 'dialog', 'aria-label': `Open ${tab} for one account` });
    const scrim = ui.el('div', 'dk2a-scrim'); ['pointerdown', 'click'].forEach(t => scrim.addEventListener(t, e => { e.stopPropagation(); if (t === 'click') prsLayerClose(); }));
    el.addEventListener('pointerdown', e => e.stopPropagation()); el.addEventListener('click', e => e.stopPropagation());
    const place = () => { const r = btn.getBoundingClientRect(), w = Math.min(340, innerWidth - 24); el.style.width = w + 'px'; const h = el.offsetHeight || 200;
      let top = r.top - h - 12; if (top < 12) top = Math.min(innerHeight - h - 12, r.bottom + 12); el.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.right - w)) + 'px'; el.style.top = Math.max(12, top) + 'px'; };
    const L = { type: 'dk2a-drill', el, scrim, trigger: btn, place,
      keys: e => { const bs = [...el.querySelectorAll('.dk2a-pop-a')], i = bs.indexOf(document.activeElement);
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const j = e.key === 'ArrowDown' ? (i + 1) % bs.length : (i <= 0 ? bs.length - 1 : i - 1); bs[j].focus(); } return true; },
      focus: () => { if (PRS.layer !== L) return; const b = el.querySelector('.dk2a-pop-a'); if (b) b.focus({ preventScroll: true }); },
      onClose: () => btn.setAttribute('aria-expanded', 'false') };
    btn.setAttribute('aria-expanded', 'true'); prsLayerOpen(L); requestAnimationFrame(place);
  }

  window.__dk2Agg = Object.freeze({ eligible, acct, act, version: 1, adapters: { MET, OV, BOOK, LOOK, AREA, EMPTY } });
  window.__dk2aInstalled = true;
})();
