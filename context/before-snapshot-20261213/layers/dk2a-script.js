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

  /* PFX:BEGIN ── pfx (2026-12-13, DEV, mockup mode): the multi-account and territory decks on the uniform slide.
     The user's rule for every slide (one figure, an 8-quarter chart, two supports, 4-5 KPI figures, a 2-3 part breakup) now holds
     for the aggregate scopes too. Unlike the adapters above (ADR 0013: native aggregate strings only), these slides ADD UP the
     member accounts' own models and registers, the same ones each account's single-account slide reads (PRS.M.port.ms[i].M,
     x3Bk / x3Rn / x3Pipe / x3Cp / sv3Model, r3flModel, r3lcModel, healthHistory, clvHistory, outages). The user asked for this
     on 2026-12-13; figures are sums or value-weighted ratios of those, never a new definition.
     One grouping on every slide: an account (multi-account, or a territory inside one region) or a region (a territory across
     regions); at most five colours, the rest folded into one neutral group. A group keeps its colour and its place on every slide. */
  const PFX = (() => {
    const X3 = () => (window.__dk2Adapters && window.__dk2Adapters.__x3) || null;
    const GC = ['#2B7FD9', '#0FB5A0', '#F0A31C', '#E0607E', '#7A6CE0'], GO = '#A7B4BF', GOOD = '#379A8B', WARN = '#EBB434', BAD = '#DB444B', BLUE = '#006BA2', PALE = '#DCE9F2';
    const sum = (xs, f) => xs.reduce((t, x) => t + (Number(f ? f(x) : x) || 0), 0);
    const cache = new WeakMap();
    const mm = (M, k, f) => { let o = cache.get(M); if (!o) cache.set(M, o = {}); if (!(k in o)) { try { o[k] = f(); } catch (e) { o[k] = null; } } return o[k]; };
    const acct = (A, f) => (typeof prsWithAcct === 'function' ? prsWithAcct(A, f) : f());
    const N = v => (typeof prsN === 'function' ? prsN(Math.round(v || 0)) : String(Math.round(v || 0)));
    const $ = v => X3().x3Money(v || 0);
    const CAP = v => X3().iz3Cap(v || 0);
    const pc = (a, b, d) => (!b ? '—' : (a / b * 100).toFixed(d || 0) + '%');
    const pl = (n, w) => (typeof prsPl === 'function' ? prsPl(n, w) : n + ' ' + w + (n === 1 ? '' : 's'));
    const short = (t, n) => { t = clean(t); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; };
    const day = t => X3().x3Day(t);
    const st3 = v => (v >= 70 ? GOOD : v >= 55 ? WARN : BAD);
    const regOf = m => { const r = m.a && m.a.region; return r && !/sub accounts|^—$/.test(r) ? r : 'No region on file'; };

    /* ── the scope: members, the grouping and its colours ── */
    function scope() {
      const M = PRS.M;
      return mm(M, 'pfx-scope', () => {
        const H = X3(), ms = M.port.ms, terr = PRS.scope.kind === 'terr', regs = terr ? [...new Set(ms.map(regOf))] : [], byRegion = regs.length > 1;
        const weight = xs => sum(xs, m => (m.M.bk ? m.M.bk.v : 0)) + sum(xs, m => (m.M.fleet ? m.M.fleet.n : 0)) / 1e3;
        const where = m => { const r = (M.port.rows || []).find(x => x.id === m.id); return terr ? [m.a && m.a.industry, m.a && m.a.segment].filter(Boolean).join(' · ') : (r && r.where) || ''; };
        let G = byRegion ? regs.map(r => ({ key: r, name: r, ms: ms.filter(m => regOf(m) === r) })) : ms.map(m => ({ key: m.id, name: m.name, ms: [m] }));
        G.forEach(g => { g.w = weight(g.ms); });
        G.sort((a, b) => b.w - a.w || a.name.localeCompare(b.name));
        if (G.length > 6) { const rest = G.slice(5); G = G.slice(0, 5).concat([{ key: '~other', name: rest.length + (byRegion ? ' other regions' : ' other accounts'), ms: rest.flatMap(g => g.ms), other: true }]); }
        G.forEach((g, i) => { g.c = g.other || i > 4 ? GO : GC[i]; g.sub = g.other ? '' : byRegion ? pl(g.ms.length, 'account') : where(g.ms[0]); });
        const n = ms.length, nm = terr ? M.name : null;
        const ql = xs => xs.map(x => ({ l: 'Q' + x.qn, fy: x.fyl, cur: !!x.cur }));   /* the quarters a row's 8-quarter trend is labelled with */
        return { M, ms, n, terr, byRegion, G, T: H.x3Today(), unit: byRegion ? 'region' : 'account', name: M.name, qb: ql(H.x3Spine(H.x3Today())), qf: ql(H.x3SpineFwd(H.x3Today())),
          across: terr ? 'across ' + nm + '’s ' + pl(n, 'account') : 'across ' + pl(n, 'account'),
          below: byRegion ? 'by region, with the largest accounts below' : 'with the accounts side by side below',
          gOf: m => G.find(g => g.ms.indexOf(m) >= 0) || G[G.length - 1], where };
      });
    }

    /* ── each member's own records, read once ── */
    const D_ = {
      bk: m => mm(m.M, 'pfx-bk', () => { const BM = X3().x3Bk(m.M); return BM && BM.all ? BM.all : []; }),
      bkq: m => mm(m.M, 'pfx-bkq', () => { const by = new Map(); D_.bk(m).forEach(r => { const o = by.get(r.q) || { v: 0, n: 0, L: 0 }; o.v += r.v; o.n++; o.L += +r.list || 0; by.set(r.q, o); }); return by; }),
      pr: m => mm(m.M, 'pfx-pr', () => { const H = X3(); return ((typeof forAccount === 'function' && forAccount('bookings', m.M.A)) || []).map(r => { const t = Date.parse(r.date); return { t, q: H.x3QOf(t), list: +r.list_price || 0, v: +r.net_bookings || 0, fam: r.family || 'Other' }; }).filter(r => r.list > 0 && Number.isFinite(r.t)); }),
      prq: m => mm(m.M, 'pfx-prq', () => { const by = new Map(); D_.pr(m).forEach(r => { const o = by.get(r.q) || { v: 0, n: 0, L: 0 }; o.v += r.v; o.n++; o.L += r.list; by.set(r.q, o); }); return by; }),
      rn: m => mm(m.M, 'pfx-rn', () => { const H = X3(), G = m.M.rn ? H.x3Rn(m.M) : null, by = new Map();
        if (G) G.Q.forEach(x => by.set(x.q, x.v)); else { const q0 = H.x3QOf(H.x3Today()); ((m.M.rn && m.M.rn.qs) || []).forEach((x, i) => by.set(q0 + i, x.v)); } return by; }),
      pipe: m => mm(m.M, 'pfx-pipe', () => { const G = m.M.pipe ? X3().x3Pipe(m.M) : null, by = new Map(); if (G) G.Q.forEach(x => by.set(x.q, x.v)); return by; }),
      fl: m => mm(m.M, 'pfx-fl', () => { if (!m.M.fleet || typeof r3flModel !== 'function') return []; const F = acct(m.M.A, () => r3flModel(m.M.A));
        return F && F.recs ? F.recs.map(r => ({ t: Date.parse(String(r.s.installed || '')), fam: typeof r3FamOf === 'function' ? r3FamOf(r.s.model) : r.s.family })).filter(r => Number.isFinite(r.t)) : []; }),
      lc: m => mm(m.M, 'pfx-lc', () => { if (!m.M.lc || typeof r3lcModel !== 'function') return []; const L = acct(m.M.A, () => r3lcModel(m.M.A));
        return L && L.recs ? L.recs.filter(r => r.st !== 'lapsed').map(r => (r.ck === 'L' ? r.q : /^A\d+$/.test(String(r.ck)) ? +String(r.ck).slice(1) : null)).filter(k => k != null) : []; }),
      cp: m => mm(m.M, 'pfx-cp', () => { const G = X3().x3Cp(m.M), by = new Map(); if (G) G.Q.forEach(x => by.set(x.q, { u: x.u || 0, d: x.d || 0, m: x.m })); return by; }),
      out: m => mm(m.M, 'pfx-out', () => ((typeof forAccount === 'function' && forAccount('outages', m.M.A)) || []).map(o => ({ t: Date.parse(o.date), mins: +o.duration_mins || 0 })).filter(o => Number.isFinite(o.t))),
      sv: m => mm(m.M, 'pfx-sv', () => (m.M.svc ? X3().sv3Model(m.M) : null)),
      hh: m => mm(m.M, 'pfx-hh', () => (typeof healthHistory === 'function' ? healthHistory(m.M.A) : []).filter(p => p.score != null).map(p => ({ t: Date.parse(p.asOf), s: p.score })).sort((a, b) => a.t - b.t)),
      clv: m => mm(m.M, 'pfx-clv', () => (typeof clvHistory === 'function' ? clvHistory(m.M.A) || [] : []).map(p => ({ t: Date.parse(p.date), v: p.total })).filter(p => Number.isFinite(p.t)).sort((a, b) => a.t - b.t))
    };
    const lastIn = (pts, x, T) => { const H = X3(), a = H.x3QStart(x.q), b = H.x3QStart(x.q + 1); let p = null; for (const q of pts) { if (q.t >= a && q.t < b && q.t <= T) p = q; } return p; };

    /* ── the lead chart: 8 quarters, each column the groups stacked in their own colours ── */
    function stackLead(ui, S, o) {
      const H = X3(), Q = o.fwd ? H.x3SpineFwd(S.T) : H.x3Spine(S.T);
      Q.forEach((x, i) => {
        x.parts = S.G.map(g => ({ g, v: sum(g.ms, m => o.vec(m, x, i)) })); x.v = sum(x.parts, p => p.v);
        x.segs = x.v > 0 ? x.parts.filter(p => p.v > 0).map(p => ({ v: p.v, c: p.g.c })) : null;
        const top = x.parts.filter(p => p.v > 0).sort((a, b) => b.v - a.v).slice(0, 3);
        x.facts = top.length ? top.map(p => ({ k: short(p.g.name, 24), v: o.fmt(p.v) })) : [{ k: o.noun || 'On record', v: 'None' }];
        x.note = o.note ? o.note(x, i) : pl(S.n, 'account') + ' together' + (x.cur ? (o.fwd ? ', from today' : ', to ' + day(S.T)) : '');
        x.line = top.length > 1 ? short(top[0].g.name, 22) + ' ' + pc(top[0].v, x.v) : '';
      });
      const LC = H.x3Q12(ui, { Q, fwd: o.fwd, fmt: o.fmt, win: o.win || null, none: o.none, T0: S.T, cap: o.cap, sub: o.sub || ((o.fwd ? 'the next ' : 'the last ') + Q.length),
        aria: o.cap + ', ' + (o.fwd ? 'the next ' : 'the last ') + Q.length + ' fiscal quarters, by ' + S.unit, kind: 'pfx-q8-' + o.id, src: o.src });
      return { Q, LC };
    }
    /* a single series (a ratio or a score cannot be stacked) */
    function oneLead(ui, S, o) {
      const H = X3(), Q = H.x3Spine(S.T); o.fill(Q);
      const LC = H.x3Q12(ui, { Q, fmt: o.fmt, win: o.win || null, mark: o.mark, none: o.none, T0: S.T, cap: o.cap, sub: o.sub || 'the last ' + Q.length, keyIn: o.keyIn || null,
        aria: o.cap + ', the last ' + Q.length + ' fiscal quarters', kind: 'pfx-q8-' + o.id, src: o.src });
      return { Q, LC };
    }

    /* ── the breakup's building blocks ── */
    const H2 = () => X3();
    function sparkPath(vals, x, y, w, h) {
      const mx = Math.max(...vals, 0); if (!(mx > 0)) return null; const n = vals.length, slot = w / n, bw = Math.max(3, slot - 3); let d = '';
      vals.forEach((v, i) => { const bh = v > 0 ? Math.max(2, h * v / mx) : 1.2, x0 = x + i * slot + (slot - bw) / 2, y0 = y + h - bh; d += `M${x0.toFixed(1)},${(y + h).toFixed(1)}V${y0.toFixed(1)}H${(x0 + bw).toFixed(1)}V${(y + h).toFixed(1)}Z`; });
      return d;
    }
    /* rows that compare the groups (or rank the accounts): name, 8 quarters, the measure as a bar, a few figures */
    function cmpPanel(ui, S, x, w, o) {
      const H = H2(), rows = o.rows.filter(Boolean), n = rows.length; if (!n) return null;
      const compact = w < 700, cols = (o.colH || []).slice(0, compact ? 1 : 4), nc = cols.length, cw = compact ? 86 : nc > 3 ? 96 : 108;
      const nw = compact ? 184 : 236, sw = compact || !o.spark ? 0 : (o.rows.filter(Boolean).length <= 2 ? 132 : 92), bx = nw + (sw ? sw + 22 : 8), valW = compact ? 70 : 84, bw = Math.max(60, w - bx - valW - nc * cw);
      const rh = Math.min(compact ? 86 : 112, Math.floor(258 / Math.max(n, 2))), y0 = 24, mx = o.track || Math.max(...rows.map(r => r.main || 0)) || 1, sc = bw / mx, kids = [], bh = rh >= 100 ? 28 : rh >= 64 ? 22 : 16, sh = rh >= 100 ? 58 : rh >= 64 ? 38 : 24;
      kids.push(H.x3T(ui, 18, 11, o.rowH || (S.byRegion && !o.rank ? 'Region' : 'Account'), 'ex3-th'));
      if (sw) kids.push(H.x3T(ui, nw + 10, 11, o.sparkH || 'Last 8 quarters', 'ex3-th'));
      kids.push(H.x3T(ui, bx, 11, o.mainH, 'ex3-th'));
      cols.forEach((h, i) => kids.push(H.x3T(ui, w - (nc - 1 - i) * cw, 11, h, 'ex3-th', 'end')));
      rows.forEach((r, i) => {
        const y = y0 + i * rh, mid = y + (rh - 6) / 2, g = ui.sv('g', H.x3Id({ class: 'ex3-row' }, r.name, r.mainText, (r.facts || (o.colH || []).slice(0, 3).map((h, k) => ({ k: h, v: (r.cols || [])[k] == null ? '—' : r.cols[k] }))).slice(0, 3), o.note || null, o.part || (o.rank ? 'Account' : S.byRegion ? 'Region' : 'Account'), true,
          r.viz || (r.spark && Math.max(...r.spark) > 0 ? { k: 'trend', c: r.c, cap: o.sparkCap || (o.sparkH || 'Last 8 quarters'), pts: r.spark.map((v, k) => { const q = (/^Next/.test(o.sparkH || '') ? S.qf : S.qb)[k] || {}; return { l: q.l || '', fy: q.fy || '', v, t: v > 0 && o.fmt ? o.fmt(v) : '', cur: !!q.cur }; }) }
            : o.track && r.main > 0 ? { k: 'scale', v: r.main, hi: mx, was: r.was, c: r.bc || r.c, cap: o.mainH, t: r.mainText } : null)));
        g.append(ui.sv('rect', { class: 'ex3-hit', x: 0, y: y - 5, width: w, height: rh - 2 }), ui.sv('line', { class: 'ex3-rule', x1: 0, y1: y - 6.5, x2: w, y2: y - 6.5 }),
          ui.sv('circle', { class: 'pfx-dot', cx: 6, cy: mid, r: 5, fill: r.c }));
        const nmax = compact ? 19 : 26;
        if (r.sub) g.append(H.x3T(ui, 18, mid - 1, short(r.name, nmax), 'ex3-rn'), H.x3T(ui, 18, mid + 15, short(r.sub, compact ? 25 : 34), 'ex3-rs'));
        else g.append(H.x3T(ui, 18, mid + 5, short(r.name, nmax), 'ex3-rn'));
        if (sw && r.spark) { const d = sparkPath(r.spark, nw + 10, mid - sh / 2, sw - 10, sh); if (d) g.append(ui.sv('path', { class: 'pfx-spark', d, fill: r.c })); else g.append(H.x3T(ui, nw + 10, mid + 4, 'None', 'ex3-none')); }
        if (o.track) g.append(ui.sv('path', { class: 'pfx-track', d: `M${bx + 5},${mid - 5}H${bx + bw - 5}a5,5 0 0 1 0,10H${bx + 5}a5,5 0 0 1 0,-10Z` }));
        if (r.main > 0) {
          const b = H.x3HBar(ui, bx, mid - (o.track ? 5 : bh / 2), o.track ? 10 : bh, r.segs || [{ v: r.main, c: r.bc || r.c }], sc); g.append(b.g);
          if (o.track && r.was != null) g.append(ui.sv('circle', { class: 'pfx-was', cx: (bx + Math.min(mx, r.was) * sc).toFixed(1), cy: mid, r: 5 }));
          g.append(H.x3T(ui, (o.track ? bx + bw : b.end) + 9, mid + 5, r.mainText, 'ex3-rv'));
        } else g.append(H.x3T(ui, bx, mid + 5, r.mainText || 'None', 'ex3-none'));
        cols.forEach((h, k) => g.append(H.x3T(ui, w - (nc - 1 - k) * cw, mid + 5, (r.cols || [])[k] == null ? '—' : r.cols[k], 'ex3-rd pfx-col', 'end')));
        kids.push(g);
      });
      kids.push(ui.sv('line', { class: 'ex3-rule', x1: 0, y1: y0 + n * rh - 6.5, x2: w, y2: y0 + n * rh - 6.5 }));
      if (o.more) kids.push(H.x3T(ui, 0, y0 + n * rh + 12, o.more, 'ex3-none'));
      return H.x3Panel(ui, x, w, o.title, o.sub, null, [ui.at(H.x3Svg(ui, w, 286, o.title + ' ' + o.sub, null, kids), 0, 64)]);
    }
    /* rows of one measure split by group (a product family, a status, a severity): each bar the groups end to end */
    function stackPanel(ui, S, x, w, o) {
      const H = H2(), rows = o.rows.filter(r => r && (r.total > 0 || o.keepZero)), n = rows.length;
      if (!n) return H.x3Panel(ui, x, w, o.title, o.sub, null, [ui.at(ui.el('p', 'ex3-empty', o.empty || 'Nothing of this kind is on record for this selection.'), 0, 80)]);
      const lw = Math.min(o.lw || 176, Math.round(w * .36)), valW = o.valW || 78, bw = w - lw - valW, rh = Math.min(62, Math.floor(278 / Math.max(n, 3))), bh = rh >= 54 ? 24 : 18, mx = o.max || Math.max(...rows.map(r => r.total)) || 1, sc = bw / mx, kids = [];
      rows.forEach((r, i) => {
        const y = 6 + i * rh, mid = y + (rh - 6) / 2, parts = (r.parts || []).filter(p => p.v > 0).sort((a, b) => b.v - a.v).slice(0, 3);
        const all = (r.parts || []).filter(p => p.v > 0);
        const g = ui.sv('g', H.x3Id({ class: 'ex3-row' }, r.name, r.text, r.facts || (all.length > 3 ? [] : parts.map(p => ({ k: short(p.name || '', 24), v: (o.fmt || N)(p.v) }))), o.note || null, o.part || 'Part', true,
          r.viz || (all.length > 1 ? { k: 'split', cap: 'By ' + S.unit, parts: all.map(p => ({ n: p.name || '', v: p.v, t: (o.fmt || N)(p.v), c: p.c })) } : null)));
        g.append(ui.sv('rect', { class: 'ex3-hit', x: 0, y: y - 4, width: w, height: rh - 2 }));
        if (r.sub) g.append(H.x3T(ui, 0, mid - 1, short(r.name, Math.floor(lw / 8.2)), 'ex3-rn'), H.x3T(ui, 0, mid + 15, short(r.sub, Math.floor(lw / 6.4)), 'ex3-rs'));
        else g.append(H.x3T(ui, 0, mid + 5, short(r.name, Math.floor(lw / 8.2)), 'ex3-rn'));
        if (o.track) g.append(ui.sv('path', { class: 'pfx-track', d: `M${lw + 5},${mid - 5}H${lw + bw - 5}a5,5 0 0 1 0,10H${lw + 5}a5,5 0 0 1 0,-10Z` }));
        if (r.total > 0) { const b = H.x3HBar(ui, lw, mid - (o.track ? 5 : bh / 2), o.track ? 10 : bh, (r.parts || []).filter(p => p.v > 0).map(p => ({ v: p.v, c: p.c })), sc); g.append(b.g, H.x3T(ui, (o.track ? lw + bw : b.end) + 9, mid + 5, r.text, 'ex3-rv')); }
        else g.append(H.x3T(ui, lw, mid + 5, r.text || 'None', 'ex3-none'));
        kids.push(g);
      });
      return H.x3Panel(ui, x, w, o.title, o.sub, null, [ui.at(H.x3Svg(ui, w, 286, o.title + ' ' + o.sub, null, kids), 0, 64)]);
    }
    /* a short register: a name with a line under it, one fact in the middle, one figure at the right */
    function listPanel(ui, S, x, w, o) {
      const H = H2(), rows = o.rows.filter(Boolean).slice(0, 6), n = rows.length;
      if (!n) return H.x3Panel(ui, x, w, o.title, o.sub, null, [ui.at(ui.el('p', 'ex3-empty', o.empty || 'Nothing of this kind is on record for this selection.'), 0, 80)]);
      const rh = Math.min(n <= 2 ? 112 : 60, Math.floor(258 / Math.max(n, 2))), kids = [], rw = o.rw || 86, mw = o.mw || 0;
      if (o.midH) kids.push(H.x3T(ui, w - rw - 12, 11, o.midH, 'ex3-th', 'end')); if (o.rightH) kids.push(H.x3T(ui, w, 11, o.rightH, 'ex3-th', 'end'));
      const y0 = o.midH || o.rightH ? 24 : 6;
      rows.forEach((r, i) => {
        const y = y0 + i * rh, mid = y + (rh - 6) / 2, g = ui.sv('g', H.x3Id({ class: 'ex3-row' }, r.name, r.right, r.facts || [], r.note || null, o.part || 'Record', true, r.viz || null)), room = Math.floor((w - rw - mw - 40) / 7.6);
        g.append(ui.sv('rect', { class: 'ex3-hit', x: 0, y: y - 5, width: w, height: rh - 2 }), ui.sv('line', { class: 'ex3-rule', x1: 0, y1: y - 6.5, x2: w, y2: y - 6.5 }), ui.sv('circle', { class: 'pfx-dot', cx: 6, cy: mid, r: 5, fill: r.c }),
          H.x3T(ui, 18, mid - 1, short(r.name, room), 'ex3-rn'), H.x3T(ui, 18, mid + 15, short(r.sub || '', Math.floor(room * 1.22)), 'ex3-rs'));
        if (mw && r.mid) g.append(H.x3T(ui, w - rw - 12, mid + 5, r.mid, 'ex3-rv2 pfx-mid', 'end'));
        g.append(H.x3T(ui, w, mid + 5, r.right, 'ex3-rd', 'end'));
        kids.push(g);
      });
      kids.push(ui.sv('line', { class: 'ex3-rule', x1: 0, y1: y0 + n * rh - 6.5, x2: w, y2: y0 + n * rh - 6.5 }));
      return H.x3Panel(ui, x, w, o.title, o.sub, null, [ui.at(H.x3Svg(ui, w, 286, o.title + ' ' + o.sub, null, kids), 0, 64)]);
    }
    /* the breakup: two panels for accounts (or one region), three when the territory spans regions */
    function breakup(ui, S, o) {
      const row = (ms, base) => { let r = null; try { r = o.mk(ms); } catch (e) { r = null; } return r ? Object.assign(base, r) : null; };
      const byG = S.G.map(g => row(g.ms, { name: g.name, sub: g.sub, c: g.c }) || { name: g.name, sub: g.sub, c: g.c, main: 0, mainText: 'Nothing on record', spark: null, cols: [], facts: [{ k: o.mainH || 'On record', v: 'Nothing on record' }] });
      if (S.byRegion) {
        const top = S.ms.map(m => row([m], { name: m.name, sub: regOf(m), c: S.gOf(m).c })).filter(Boolean).sort((a, b) => (b.rank != null ? b.rank : b.main) - (a.rank != null ? a.rank : a.main)).slice(0, 5);
        return [cmpPanel(ui, S, 0, 496, Object.assign({}, o, { rows: byG, title: o.title[1], sub: o.sub, spark: false })),
          cmpPanel(ui, S, 536, 496, Object.assign({}, o, { rows: top, title: o.title[2], sub: o.rankSub || 'The five largest of ' + N(S.n) + ' accounts', rank: true, spark: false })), o.right(1072, 496)].filter(Boolean);
      }
      return [cmpPanel(ui, S, 0, 944, Object.assign({}, o, { rows: byG, title: o.title[0], sub: o.sub, spark: true })), o.right(1008, 560)].filter(Boolean);
    }
    const byGroup = (S, f, name) => S.G.map(g => ({ c: g.c, v: sum(g.ms, f), name: g.name }));
    const largest = (S, f, fmt) => { const rows = S.G.map(g => ({ g, v: sum(g.ms, f) })).sort((a, b) => b.v - a.v), t = sum(rows, r => r.v); return t > 0 && rows.length > 1 ? { k: 'Largest ' + S.unit, v: pc(rows[0].v, t), d: short(rows[0].g.name, 24) + ' · ' + fmt(rows[0].v) } : null; };
    const conc = (S, f, fmt) => { if (!S.terr || S.n < 6) return largest(S, f, fmt); const xs = S.ms.map(m => ({ m, v: Number(f(m)) || 0 })).sort((a, b) => b.v - a.v), t = sum(xs, x => x.v), top = xs.slice(0, 3);
      return t > 0 ? { k: 'Three largest accounts', v: pc(sum(top, x => x.v), t), d: 'of ' + pl(S.n, 'account') + ' · ' + fmt(sum(top, x => x.v)) } : null; };
    const having = (S, f) => S.ms.filter(m => { try { return !!f(m.M); } catch (e) { return false; } }).length;
    const TITLE = (what, S) => ['How do the accounts compare?', 'How do the regions compare?', 'Which accounts are largest?'];
    const famName = k => (typeof R3BK_PLN !== 'undefined' && R3BK_PLN[k]) || k;

    /* ── the slides ── */
    const TOP = {};
    const bkLead = (ui, S, id, cap) => { const H = X3(), q8 = H.x3Spine(S.T), i1 = q8.length - 2, i0 = i1 - 3;
      return Object.assign(stackLead(ui, S, { id, vec: (m, x) => (D_.bkq(m).get(x.q) || { v: 0 }).v, fmt: $, none: 'No bookings', cap, win: [i0, i1], noun: 'Bookings', src: 'each account’s Bookings register by fiscal quarter (x3Bk), added up' }), { i0, i1 }); };
    TOP.ov = (S, ui) => {
      const M = S.M, hs = S.ms.filter(m => m.M.health).map(m => m.M.health.score);
      let L = bkLead(ui, S, 'ov', 'Bookings by fiscal quarter'), ahead = false;
      const qN = (() => { const q = X3().x3Spine(S.T); return q[q.length - 1]; })(), capU = sum(S.ms, m => (m.M.cp ? (D_.cp(m).get(qN.q) || { u: 0 }).u : 0)), capD = sum(S.ms, m => (m.M.cp ? (D_.cp(m).get(qN.q) || { d: 0 }).d : 0));   /* the Capacity slide's own figure */
      if (!(sum(L.Q, x => x.v) > 0) && M.rn && M.rn.vNext > 0) {   /* nothing booked in 8 quarters: lead with the renewals ahead */
        L = stackLead(ui, S, { id: 'ov', fwd: true, vec: (m, x) => D_.rn(m).get(x.q) || 0, fmt: $, none: 'None due', cap: 'Renewal events due by fiscal quarter', win: [0, 3], noun: 'Renewal events', src: 'each account’s renewal events by due quarter (x3Rn), added up' }); ahead = true; }
      const mk = ms => { const v = sum(ms, m => (m.M.bk ? m.M.bk.v : 0)), h = ms.filter(m => m.M.health).map(m => m.M.health.score);
        if (ahead) { const r = sum(ms, m => (m.M.rn ? m.M.rn.vNext : 0)); return { main: r, mainText: r ? $(r) : 'None due', spark: L.Q.map(x => sum(ms, m => D_.rn(m).get(x.q) || 0)),
          cols: [h.length ? String(Math.round(sum(h) / h.length)) : '—', $(sum(ms, m => (m.M.pipe ? m.M.pipe.v : 0))), $(sum(ms, m => (m.M.ltv ? m.M.ltv.total : 0))), N(sum(ms, m => (m.M.fleet ? m.M.fleet.n : 0)))] }; }
        return { main: v, mainText: v ? $(v) : 'None', spark: L.Q.map(x => sum(ms, m => (D_.bkq(m).get(x.q) || { v: 0 }).v)),
          cols: [h.length ? String(Math.round(sum(h) / h.length)) : '—', $(sum(ms, m => (m.M.pipe ? m.M.pipe.v : 0))), $(sum(ms, m => (m.M.rn ? m.M.rn.vNext : 0))), N(sum(ms, m => (m.M.fleet ? m.M.fleet.n : 0)))] }; };
      const right = (x, w) => (S.byRegion
        ? (() => { const by = new Map(); S.ms.forEach(m => { const k = (m.a && (m.a.vertical || m.a.industry)) || 'Not on file'; (by.get(k) || by.set(k, []).get(k)).push(m); });
            const rows = [...by].map(([k, xs]) => ({ name: k, total: xs.length, text: N(xs.length), parts: S.G.map(g => ({ c: g.c, v: xs.filter(m => g.ms.indexOf(m) >= 0).length, name: g.name })) })).sort((a, b) => b.total - a.total).slice(0, 6);
            return stackPanel(ui, S, x, w, { title: 'Who is in it?', sub: 'Accounts by industry vertical', rows, part: 'Vertical' }); })()
        : listPanel(ui, S, x, w, { title: 'Who are they?', sub: 'Each account’s company profile · our share of its storage spend', rightH: 'Our share', midH: 'Revenue', mw: 96, rw: 80, part: 'Account',
            rows: S.G.map(g => { const m = g.ms[0], co = (m && m.M.co) || {}; return g.other ? { c: g.c, name: g.name, sub: '', mid: '', right: '' }
              : { c: g.c, name: g.name, sub: [co.industry || (m.a && m.a.industry), co.hq].filter(Boolean).join(' · '), mid: co.rev ? $(co.rev) : '—', right: co.stor ? pc(co.ours || 0, co.stor) : '—',
                facts: [{ k: 'Revenue', v: co.rev ? $(co.rev) : '—' }, { k: 'Industry', v: co.industry || (m.a && m.a.industry) || '—' }],
                viz: co.stor > 0 ? { k: 'meter', cap: 'Our share of its storage spend', v: co.ours || 0, hi: co.stor, c: g.c, lt: $(co.ours || 0) + ' a year with us', rt: $(co.stor) + ' storage spend' } : null }; }) }));
      return { title: S.terr ? 'Our footprint in ' + S.name : 'Our footprint across these accounts', claim: (S.terr ? S.name + ': ' + pl(S.n, 'account') : pl(S.n, 'account')) + ' read together, ' + S.below + '.',
        big: ahead ? { label: 'Renewals due · next 12 months', value: $(M.rn.vNext), foot: pl(S.n, 'account') + ' · ' + N(M.rn.nNext) + ' renewal events · no bookings in the last 8 quarters' }
          : M.bk ? { label: 'Bookings · last 12 months', value: $(M.bk.v), foot: pl(S.n, 'account') + ' · ' + N(M.bk.n) + ' bookings' } : { label: 'Accounts in this review', value: N(S.n), foot: S.name },
        sups: (ahead ? [M.pipe ? { k: 'Open pipeline', v: $(M.pipe.v), d: pl(M.pipe.n, 'open deal') } : null, M.ltv ? { k: 'Lifetime value', v: $(M.ltv.total), d: 'modelled, net of cost' } : null]
          : [M.pipe ? { k: 'Open pipeline', v: $(M.pipe.v), d: pl(M.pipe.n, 'open deal') } : null, M.rn ? { k: 'Renewals due', v: $(M.rn.vNext), d: N(M.rn.nNext) + ' events · next 12 months' } : null]).filter(Boolean),
        tiles: [M.health ? { k: 'Account health', v: String(Math.round(sum(hs) / Math.max(1, hs.length))), s: 'average of ' + N(hs.length) + ' · ' + N(M.health.bad) + ' under 55' } : null,
          M.ltv && !ahead ? { k: 'Lifetime value', v: $(M.ltv.total), s: 'modelled, net of cost' } : null, M.fleet ? { k: 'Installed arrays', v: N(M.fleet.n), s: N(M.fleet.by.lapsed) + ' with support lapsed' } : null,
          M.svc ? { k: 'Open cases', v: N(M.svc.open), s: N(M.svc.cases) + ' on record' } : null, M.svc ? { k: 'Open escalations', v: N(M.svc.esc.length), s: N(M.svc.sev1) + ' Sev 1 cases open' } : null,
          capU > 0 ? { k: 'Usable capacity', v: CAP(capU), s: pc(capD, capU) + ' in use' } : null,
          M.wl && M.wl.n ? { k: 'Win rate', v: Math.round(M.wl.r * 100) + '%', s: N(M.wl.w) + ' of ' + pl(M.wl.n, 'decided bid') } : null,
          M.pr && M.pr.share != null ? { k: 'Discount off list', v: M.pr.share.toFixed(1) + '%', s: 'all records, value-weighted' } : null].filter(Boolean).slice(0, 5),
        period: 'The whole selection · as of ' + day(S.T), lead: L.LC,
        panels: breakup(ui, S, ahead ? { mk, title: ['The accounts side by side', 'The regions side by side', 'Which accounts are largest?'], sub: 'Renewals due in the next 12 months, with health, pipeline, lifetime value and arrays', mainH: 'Renewals due · 12 months', sparkH: 'Next 8 quarters', colH: ['Health', 'Pipeline', 'Lifetime value', 'Arrays'], right, fmt: $, sparkCap: 'Renewals due by quarter · the next 8' }
          : { mk, title: ['The accounts side by side', 'The regions side by side', 'Which accounts are largest?'], sub: 'Bookings in the last 12 months, with health, pipeline, renewals due and arrays', mainH: 'Bookings · 12 months', colH: ['Health', 'Pipeline', 'Renewals due', 'Arrays'], right, fmt: $, sparkCap: 'Bookings by quarter · the last 8' }) };
    };
    TOP.health = (S, ui) => {
      const M = S.M, H = X3(), hm = S.ms.filter(m => m.M.health), sc = hm.map(m => m.M.health.score), avg = sum(sc) / Math.max(1, sc.length);
      const yr = hm.filter(m => m.M.health.yr && m.M.health.yr.score != null), yrAvg = yr.length ? sum(yr, m => m.M.health.yr.score) / yr.length : null;
      const lo = hm.slice().sort((a, b) => a.M.health.score - b.M.health.score)[0], hi = hm.slice().sort((a, b) => b.M.health.score - a.M.health.score)[0];
      const qAvg = (ms, x) => { const ps = ms.map(m => (x.cur ? { s: m.M.health.score } : lastIn(D_.hh(m), x, S.T))).filter(Boolean); return ps.length ? sum(ps, p => p.s) / ps.length : 0; };   /* now = the account's own score */
      const L = oneLead(ui, S, { id: 'health', fmt: v => String(Math.round(v)), none: 'No history', cap: 'Average account health at each quarter end', sub: 'the last 8 · of 100', src: 'healthHistory of each account, last point in each quarter, averaged',
        fill: Q => { Q.forEach(x => { const v = qAvg(hm, x), k = x.cur ? hm.length : hm.filter(m => lastIn(D_.hh(m), x, S.T)).length; Object.assign(x, { v, ro: v ? String(Math.round(v)) : null, line: v ? 'of 100' : '', note: k ? 'Average of ' + pl(k, 'account') + ' with a score' : 'Before the history starts',
          facts: v ? [{ k: 'Average', v: Math.round(v) + ' of 100' }, { k: 'Accounts scored', v: N(k) }] : [{ k: 'History', v: 'None yet' }] }); }); }, mark: 7 });
      const mk = ms => { const h = ms.filter(m => m.M.health); if (!h.length) return null; const v = sum(h, m => m.M.health.score) / h.length, y = h.filter(m => m.M.health.yr && m.M.health.yr.score != null), was = y.length ? sum(y, m => m.M.health.yr.score) / y.length : null;
        const dims = {}; h.forEach(m => (m.M.health.dims || []).forEach(d => { (dims[d.k] = dims[d.k] || []).push(d.s); })); const weak = Object.entries(dims).map(([k, xs]) => ({ k, s: sum(xs) / xs.length })).sort((a, b) => a.s - b.s)[0];
        return { main: v, rank: 100 - v, mainText: String(Math.round(v)), bc: st3(v), was, spark: L.Q.map(x => qAvg(h, x)),
          cols: [was == null ? '—' : String(Math.round(was)), N(sum(h, m => m.M.health.fails || 0)), weak ? cap1(weak.k) + ' ' + Math.round(weak.s) : '—'],
          facts: [{ k: 'Now', v: Math.round(v) + ' of 100' }, { k: 'A year ago', v: was == null ? '—' : String(Math.round(was)) }, { k: 'Checks failing', v: N(sum(h, m => m.M.health.fails || 0)) }] }; };
      const right = (x, w) => { const dims = new Map(); hm.forEach(m => (m.M.health.dims || []).forEach(d => { (dims.get(d.k) || dims.set(d.k, []).get(d.k)).push(d.s); }));
        const rows = [...dims].map(([k, xs]) => { const v = sum(xs) / xs.length; return { name: cap1(k), total: Math.max(v, .5), text: String(Math.round(v)), parts: [{ c: st3(v), v: Math.max(v, .5), name: 'Average' }], facts: [{ k: 'Average share passing', v: Math.round(v) + '%' }, { k: 'Lowest', v: Math.round(Math.min(...xs)) + '%' }, { k: 'Highest', v: Math.round(Math.max(...xs)) + '%' }] }; });
        return stackPanel(ui, S, x, w, { title: 'Which dimensions pass?', sub: 'Average share of each dimension’s checks that pass', rows, max: 100, track: true, valW: 46, lw: 150, part: 'Dimension', keepZero: true }); };
      return { title: 'Account health', claim: 'Average health ' + S.across + ' over the last 8 quarters, ' + (S.byRegion ? 'by region, with the lowest scores below.' : 'with each account’s score and the six dimensions below.'),
        big: { label: 'Average account health · of 100', value: String(Math.round(avg)), foot: pl(sc.length, 'account') + ' scored · median ' + N(M.health.score) },
        sups: [{ k: 'A year ago', v: yrAvg == null ? '—' : String(Math.round(yrAvg)), d: 'Average of the same accounts' }, lo ? { k: 'Lowest score', v: String(Math.round(lo.M.health.score)), d: short(lo.name, 30) } : null].filter(Boolean),
        tiles: [{ k: '70 and over', v: N(M.health.good), s: pl(M.health.good, 'account') }, { k: '55 to 69', v: N(M.health.warn), s: pl(M.health.warn, 'account') }, { k: 'Under 55', v: N(M.health.bad), s: pl(M.health.bad, 'account') },
          { k: 'Checks failing', v: N(sum(hm, m => m.M.health.fails || 0)), s: 'across ' + pl(hm.length, 'account') }, hi ? { k: 'Highest score', v: String(Math.round(hi.M.health.score)), s: short(hi.name, 30) } : null].filter(Boolean),
        period: 'Each account’s composite of six dimensions · as of ' + day(S.T), lead: L.LC,
        panels: breakup(ui, S, { mk, title: ['Where does each account stand?', 'Where does each region stand?', 'Which accounts score lowest?'], sub: 'Health now, with the score a year ago marked on the same line', rankSub: 'The five lowest scores of ' + N(S.n) + ' accounts',
          mainH: 'Health · of 100', colH: ['A year ago', 'Failing', 'Weakest'], track: 100, sparkH: 'Last 8 quarters', right, fmt: v => String(Math.round(v)), sparkCap: 'Health at each quarter end · the last 8' }) };
    };
    TOP.ltv = (S, ui) => {
      const M = S.M, lm = S.ms.filter(m => m.M.ltv), vec = (m, x) => { const p = m.M.ltv ? lastIn(D_.clv(m), x, S.T) : null; return p ? p.v : 0; };
      const L = stackLead(ui, S, { id: 'ltv', vec, fmt: $, none: 'No model history', cap: 'Modelled lifetime value at each quarter end', noun: 'Model history', src: 'clvHistory of each account, last point in each quarter, added up' });
      const mk = ms => { const xs = ms.filter(m => m.M.ltv); if (!xs.length) return null; const v = sum(xs, m => m.M.ltv.total);
        return { main: Math.max(0, v), mainText: $(v), spark: L.Q.map(x => sum(xs, m => vec(m, x))), cols: [$(sum(xs, m => m.M.ltv.revenue)), pc(sum(xs, m => m.M.ltv.renRate || 0), xs.length), pc(sum(xs, m => m.M.ltv.winRate || 0), xs.length)] }; };
      const right = (x, w) => stackPanel(ui, S, x, w, { title: 'Where does the revenue come from?', sub: 'Modelled revenue by stage', fmt: $, part: 'Revenue',
        rows: [['Realised', 'realised'], ['Contracted', 'contracted'], ['Expected', 'expected']].map(([l, k]) => ({ name: l, total: M.ltv[k], text: $(M.ltv[k]), parts: byGroup(S, m => (m.M.ltv ? m.M.ltv[k] : 0)) })) });
      const rev = sum(lm, m => m.M.ltv.revenue);
      return { title: 'Lifetime value', claim: 'Modelled lifetime value ' + S.across + ' over the last 8 quarters, ' + S.below + '.',
        big: { label: 'Modelled lifetime value · net of cost', value: $(M.ltv.total), foot: 'Modelled costs · ' + pl(lm.length, 'account') + ' with a model' },
        sups: [{ k: 'Model revenue', v: $(rev), d: 'Realised, contracted and expected' }, conc(S, m => (m.M.ltv ? m.M.ltv.total : 0), $)].filter(Boolean),
        tiles: [{ k: 'Realised', v: $(M.ltv.realised), s: pc(M.ltv.realised, rev) + ' of model revenue' }, { k: 'Contracted', v: $(M.ltv.contracted), s: pc(M.ltv.contracted, rev) + ' of model revenue' }, { k: 'Expected', v: $(M.ltv.expected), s: pc(M.ltv.expected, rev) + ' of model revenue' },
          { k: 'Renewal rate, modelled', v: pc(sum(lm, m => m.M.ltv.renRate || 0), lm.length), s: 'average of the accounts’ model inputs' }, { k: 'Net share', v: pc(M.ltv.total, rev), s: 'of modelled lifetime revenue' }],
        period: 'A model: rates are inputs, not register data', lead: L.LC,
        panels: breakup(ui, S, { mk, title: TITLE(), sub: 'Modelled lifetime value, net of cost', mainH: 'Lifetime value', colH: ['Model revenue', 'Renewal rate', 'Win rate'], right, fmt: $, sparkCap: 'Lifetime value at each quarter end · the last 8' }) };
    };
    TOP.bk = (S, ui) => {
      const M = S.M, L = bkLead(ui, S, 'bk', 'Bookings by fiscal quarter'), Q = L.Q, qs = new Set(Q.map(x => x.q)), tot = sum(Q, x => x.v), n8 = sum(S.ms, m => D_.bk(m).filter(r => qs.has(r.q)).length);
      const w4 = sum(Q.slice(L.i0, L.i1 + 1), x => x.v), qa = Q[L.i0].q - 4, p4 = sum(S.ms, m => sum(D_.bk(m).filter(r => r.q >= qa && r.q < qa + 4), r => r.v));
      const bigs = S.ms.filter(m => m.M.bk && m.M.bk.big).sort((a, b) => b.M.bk.big.v - a.M.bk.big.v)[0];
      const mk = ms => { const v = sum(Q, x => sum(ms, m => (D_.bkq(m).get(x.q) || { v: 0 }).v)), a = sum(ms, m => (m.M.bk ? m.M.bk.v : 0)), b = sum(ms, m => (m.M.bk ? m.M.bk.pv : 0));
        return { main: v, mainText: v ? $(v) : 'None', spark: Q.map(x => sum(ms, m => (D_.bkq(m).get(x.q) || { v: 0 }).v)), cols: [a ? $(a) : 'None', b ? (a >= b ? '+' : '−') + Math.abs(Math.round((a - b) / b * 100)) + '%' : '—', N(sum(ms, m => (m.M.bk ? m.M.bk.n : 0)))] }; };
      const right = (x, w) => { const by = new Map(); S.G.forEach(g => g.ms.forEach(m => D_.bk(m).forEach(r => { if (!qs.has(r.q)) return; const o = by.get(r.fam) || by.set(r.fam, new Map()).get(r.fam); o.set(g, (o.get(g) || 0) + r.v); })));
        const rows = [...by].map(([k, o]) => { const t = sum([...o.values()]); return { name: famName(k), total: t, text: $(t), parts: S.G.map(g => ({ c: g.c, v: o.get(g) || 0, name: g.name })) }; }).sort((a, b) => b.total - a.total).slice(0, 6);
        return stackPanel(ui, S, x, w, { title: 'What do they buy?', sub: 'Net bookings by product family · the last 8 quarters', rows, fmt: $, part: 'Product family' }); };
      return { title: 'Bookings', claim: 'Bookings ' + S.across + ' over the last 8 quarters, ' + S.below + '.',
        big: { label: 'Bookings · last 8 quarters', value: $(tot), foot: N(n8) + ' bookings · ' + Q[0].label + ' to ' + Q[Q.length - 1].label + ' to date' },
        sups: [{ k: 'Last 4 quarters', v: $(w4), d: p4 > 0 ? 'against ' + $(p4) + ' in the 4 before' : 'none in the 4 before', sw: 'win' }, conc(S, m => sum(Q, x => (D_.bkq(m).get(x.q) || { v: 0 }).v), $)].filter(Boolean),
        tiles: [{ k: 'Bookings', v: $(M.bk.v), s: 'against ' + $(M.bk.pv) + ' the 12 months before' }, { k: 'Booking count', v: N(M.bk.n), s: pl(having(S, m => m.bk && m.bk.n), 'account') + ' with a booking' }, { k: 'Average booking', v: $(M.bk.n ? M.bk.v / M.bk.n : 0), s: 'net value' },
          bigs ? { k: 'Largest booking', v: $(bigs.M.bk.big.v), s: short(bigs.name, 22) + ' · ' + (bigs.M.bk.big.mdl || '') } : null,
          (M.bk.pv ? { k: 'Against the 12 before', v: (M.bk.v >= M.bk.pv ? '+' : '−') + Math.abs(Math.round((M.bk.v - M.bk.pv) / M.bk.pv * 100)) + '%', s: (M.bk.v >= M.bk.pv ? '+' : '−') + $(Math.abs(M.bk.v - M.bk.pv)) } : { k: 'Against the 12 before', v: '+' + $(M.bk.v), s: 'none in the 12 months before' })].filter(Boolean),
        period: 'Bookings KPIs · last 12 months', lead: L.LC,
        panels: breakup(ui, S, { mk, title: TITLE(), sub: 'Net bookings over the last 8 quarters', mainH: 'Bookings · 8 quarters', colH: ['Last 12 months', 'Against 12 before', 'Bookings'], right, fmt: $, sparkCap: 'Bookings by quarter · the last 8' }) };
    };
    TOP.rn = (S, ui) => {
      const M = S.M, R = M.rn, vec = (m, x) => D_.rn(m).get(x.q) || 0;
      const L = stackLead(ui, S, { id: 'rn', fwd: true, vec, fmt: $, none: 'None due', cap: 'Renewal events due by fiscal quarter', win: [0, 3], noun: 'Renewal events', src: 'each account’s renewal events by due quarter (x3Rn), added up' });
      const mk = ms => { const xs = ms.filter(m => m.M.rn); if (!xs.length) return null; const v = sum(xs, m => m.M.rn.vNext), dec = sum(xs, m => m.M.rn.dec || 0);
        return { main: v, mainText: v ? $(v) : 'None', spark: L.Q.map(x => sum(xs, m => vec(m, x))), cols: [N(sum(xs, m => m.M.rn.nNext)), dec ? pc(sum(xs, m => m.M.rn.ren.n), dec) : '—', N(sum(xs, m => m.M.rn.over.n))] }; };
      const right = (x, w) => stackPanel(ui, S, x, w, { title: 'Where do the next 12 months stand?', sub: 'Renewal value due, by where its quote stands', fmt: $, part: 'Status', lw: 196,
        rows: (R.next || []).map(s => ({ name: s.k, sub: pl(s.n, 'system'), total: s.v, text: $(s.v), parts: byGroup(S, m => (m.M.rn ? (m.M.rn.next.find(y => y.k === s.k) || {}).v : 0)) })) });
      return { title: 'Renewals', claim: 'Renewal events due ' + S.across + ' over the next 8 quarters, ' + S.below + '.',
        big: { label: 'Renewal events due · next 12 months', value: $(R.vNext), foot: N(R.nNext) + ' events · event register, not forecast revenue' },
        sups: [{ k: 'Due in the next 90 days', v: $(R.v90), d: N(R.n90) + ' events' }, conc(S, m => (m.M.rn ? m.M.rn.vNext : 0), $)].filter(Boolean),
        tiles: [{ k: 'Renewal rate', v: R.dec ? pc(R.ren.n, R.dec) : '—', s: N(R.ren.n) + ' of ' + N(R.dec) + ' kept' }, { k: 'Renewed', v: $(R.ren.v), s: N(R.ren.n) + ' events' }, { k: 'Overdue', v: N(R.over.n), s: $(R.over.v) + ' not yet renewed' },
          { k: 'Lost', v: N(R.lost.n), s: $(R.lost.v) }, { k: 'Not started', v: N((R.next[0] || {}).n), s: $((R.next[0] || {}).v) + ' due in the next 12 months' }],
        period: 'Renewal KPIs · decided in the last 12 months, due in the next 12', lead: L.LC,
        panels: breakup(ui, S, { mk, title: TITLE(), sub: 'Renewal value due in the next 12 months', mainH: 'Due · 12 months', colH: ['Events', 'Renewal rate', 'Overdue'], sparkH: 'Next 8 quarters', right, fmt: $, sparkCap: 'Renewals due by quarter · the next 8' }) };
    };
    TOP.pipe = (S, ui) => {
      const M = S.M, P = M.pipe, pm = S.ms.filter(m => m.M.pipe), vec = (m, x) => D_.pipe(m).get(x.q) || 0;
      const L = stackLead(ui, S, { id: 'pipe', fwd: true, vec, fmt: $, none: 'None closing', cap: 'Open pipeline by expected close quarter', noun: 'Open deals', src: 'each account’s open deals by close date (x3Pipe), added up' });
      const deals = pm.flatMap(m => (m.M.pipe.deals || []).map(d => ({ d, m }))).sort((a, b) => b.d.v - a.d.v);
      const mk = ms => { const xs = ms.filter(m => m.M.pipe); if (!xs.length) return null; const v = sum(xs, m => m.M.pipe.v);
        return { main: v, mainText: v ? $(v) : 'None', spark: L.Q.map(x => sum(xs, m => vec(m, x))), cols: [N(sum(xs, m => m.M.pipe.n)), pc(sum(xs, m => (m.M.pipe.adv ? m.M.pipe.adv.v : 0)), v), $(sum(xs, m => m.M.pipe.growth || 0))] }; };
      const right = (x, w) => listPanel(ui, S, x, w, { title: 'Which deals are largest?', sub: 'The largest open deals in the selection', rightH: 'Value', midH: 'Close date', mw: 110, part: 'Deal',
        rows: deals.slice(0, 5).map(({ d, m }) => ({ c: S.gOf(m).c, name: d.n, sub: [short(m.name, 22), d.kind, d.st].filter(Boolean).join(' · '), mid: d.cl ? day(Date.parse(d.cl)) : '—', right: $(d.v), facts: [{ k: 'Account', v: m.name }, { k: 'Stage', v: d.st || '—' }, { k: 'Close date', v: d.cl ? day(Date.parse(d.cl)) : '—' }],
          viz: P.v > 0 ? { k: 'meter', cap: 'Of the open pipeline', v: d.v, hi: P.v, c: S.gOf(m).c, lt: pc(d.v, P.v), rt: $(P.v) + ' open' } : null })) });
      const adv = sum(pm, m => (m.M.pipe.adv ? m.M.pipe.adv.v : 0)), advN = sum(pm, m => (m.M.pipe.adv ? m.M.pipe.adv.n : 0)), ql = sum(pm, m => (m.M.pipe.qual ? m.M.pipe.qual.v : 0)), cw = sum(pm, m => (m.M.pipe.conv ? m.M.pipe.conv.nWon : 0)), cn = sum(pm, m => (m.M.pipe.conv ? m.M.pipe.conv.n : 0));
      return { title: 'Open pipeline', claim: 'Open deals ' + S.across + ' by expected close quarter, ' + S.below + '.',
        big: { label: 'Open pipeline', value: $(P.v), foot: N(P.n) + ' open deals · ' + pl(pm.length, 'account') },
        sups: [{ k: 'Growth', v: $(P.growth), d: 'New business and expansion' }, { k: 'Renewal', v: $(P.ren), d: 'Renewal deals in the pipeline' }],
        tiles: [{ k: 'In advanced stages', v: pc(adv, P.v), s: $(adv) + ' · ' + pl(advN, 'deal') }, { k: 'Quality pipeline', v: pc(ql, P.v), s: $(ql) }, { k: 'Pipeline to booking conversion', v: cn ? pc(cw, cn) : '—', s: N(cw) + ' of ' + N(cn) + ' deals won' },
          { k: 'Average open deal', v: $(P.n ? P.v / P.n : 0), s: N(P.n) + ' deals' }, deals[0] ? { k: 'Largest open deal', v: $(deals[0].d.v), s: short(deals[0].m.name, 24) } : null].filter(Boolean),
        period: 'Pipeline KPIs · the opportunities registers as they stand', lead: L.LC,
        panels: breakup(ui, S, { mk, title: TITLE(), sub: 'Open pipeline, all close dates', mainH: 'Open pipeline', colH: ['Deals', 'Advanced', 'Growth'], sparkH: 'Next 8 quarters', right, fmt: $, sparkCap: 'Open pipeline by close quarter · the next 8' }) };
    };
    TOP.pr = (S, ui) => {
      const H = X3(), all = m => D_.pr(m), q8 = H.x3Spine(S.T), i1 = q8.length - 2, i0 = i1 - 3, qa = q8[i0].q, qb = q8[i1].q;
      const dOf = rs => { const L = sum(rs, r => +r.list), Nn = sum(rs, r => r.v); return { L, N: Nn, n: rs.length, d: L > 0 ? 1 - Nn / L : null }; };
      const f1 = d => (d == null ? '—' : (d * 100).toFixed(1) + '%'), recs = S.ms.flatMap(all), inWin = r => r.q >= qa && r.q <= qb, W = dOf(recs.filter(inWin)), Pv = dOf(recs.filter(r => r.q >= qa - 4 && r.q < qa)), A = dOf(recs);
      const qD = (ms, x) => { const o = { L: 0, v: 0 }; ms.forEach(m => { const e = D_.prq(m).get(x.q); if (e) { o.L += e.L; o.v += e.v; } }); return o.L > 0 ? Math.max(1e-6, 1 - o.v / o.L) : 0; };
      const L = oneLead(ui, S, { id: 'pr', fmt: v => (v * 100).toFixed(1) + '%', none: 'No bookings', cap: 'Discount off list by fiscal quarter', sub: 'the last 8 · value-weighted', win: [i0, i1], mark: i1, src: 'each account’s bookings register (the Pricing tab’s rows): 1 − net ÷ list by quarter, all accounts together',
        fill: Q => Q.forEach(x => { const v = qD(S.ms, x), n = sum(S.ms, m => (D_.prq(m).get(x.q) || { n: 0 }).n); Object.assign(x, { v, n, line: n ? N(n) + ' bookings' : '', note: 'Value-weighted: 1 − net ÷ list', facts: n ? [{ k: 'Bookings', v: N(n) }] : [{ k: 'Bookings', v: 'None' }] }); }) });
      const lg = dOf(recs.filter(r => r.v >= 750000)), sm = dOf(recs.filter(r => r.v < 250000));
      const mk = ms => { const rs = ms.flatMap(all); if (!rs.length) return null; const w = dOf(rs.filter(inWin)), a = dOf(rs), g = dOf(rs.filter(r => r.v >= 750000));
        return { main: w.d == null ? 0 : w.d * 100, rank: a.N, mainText: f1(w.d), spark: L.Q.map(x => qD(ms, x)), cols: [f1(a.d), f1(g.d), $(a.n ? a.N / a.n : 0)], facts: [{ k: 'Last 4 quarters', v: f1(w.d) }, { k: 'All records', v: f1(a.d) }, { k: 'Bookings', v: N(a.n) }] }; };
      const right = (x, w) => { const by = new Map(); recs.filter(inWin).forEach(r => { (by.get(r.fam) || by.set(r.fam, []).get(r.fam)).push(r); });
        const rows = [...by].map(([k, rs]) => { const o = dOf(rs); return { name: String(k).replace(/([a-z])([A-Z])/g, '$1 $2'), sub: pl(o.n, 'booking'), total: (o.d || 0) * 100, text: f1(o.d), parts: [{ c: BLUE, v: (o.d || 0) * 100, name: 'Discount' }], n: o.n, facts: [{ k: 'Bookings', v: N(o.n) }, { k: 'List value', v: $(o.L) }, { k: 'Net', v: $(o.N) }] }; }).sort((a, b) => b.n - a.n).slice(0, 5);
        return stackPanel(ui, S, x, w, { title: 'How does it vary by product?', sub: 'Discount off list by product family · last 4 quarters', rows, max: Math.max(60, ...rows.map(r => r.total)), track: true, valW: 64, part: 'Product family' }); };
      const mxd = Math.ceil(Math.max(50, ...S.G.map(g => { const w = dOf(g.ms.flatMap(all).filter(inWin)); return (w.d || 0) * 100; })) / 10) * 10;
      return { title: 'Pricing', claim: 'Discount off list ' + S.across + ' over the last 8 quarters, ' + (S.byRegion ? 'by region, with the largest accounts below.' : 'with each account and product family below.'),
        big: { label: 'Discount off list · last 4 quarters', value: f1(W.d), foot: 'Value-weighted · ' + $(W.L - W.N) + ' off ' + $(W.L) + ' at list' },
        sups: [{ k: 'Bookings in window', v: N(W.n), d: 'last 4 quarters', sw: 'win' }, { k: 'Change vs prior window', v: W.d != null && Pv.d != null ? ((W.d - Pv.d) * 100 >= 0 ? '+' : '−') + Math.abs((W.d - Pv.d) * 100).toFixed(1) + ' pts' : '—', d: 'the 4 quarters before' }],
        tiles: [{ k: 'Discount off list', v: f1(A.d), s: $(A.L - A.N) + ' off ' + $(A.L) + ' at list' }, { k: 'On large deals', v: f1(lg.d), s: N(lg.n) + ' bookings, $750K and over' }, { k: 'On small deals', v: f1(sm.d), s: N(sm.n) + ' bookings, under $250K' },
          { k: 'Average deal size', v: $(A.n ? A.N / A.n : 0), s: N(A.n) + ' bookings · ' + $(A.N) + ' net' }, { k: 'Accounts priced', v: N(S.ms.filter(m => all(m).length).length), s: 'of ' + pl(S.n, 'account') }],
        period: 'All-record KPIs · independent of the four-quarter chart', lead: L.LC,
        panels: breakup(ui, S, { mk, title: ['How does each account price?', 'How does each region price?', 'How do the largest accounts price?'], sub: 'Discount off list, last 4 quarters · value-weighted', rankSub: 'The five accounts with the most net bookings', mainH: 'Discount · 4 quarters', colH: ['All records', 'Large deals', 'Avg deal'], track: mxd, right, fmt: v => (v * 100).toFixed(1) + '%', sparkCap: 'Discount off list by quarter · the last 8' }) };
    };
    TOP.wl = (S, ui) => {
      const M = S.M, W = M.wl, H = X3(), wm = S.ms.filter(m => m.M.wl), bids = m => (m.M.wl ? m.M.wl.bids || [] : []);
      const qv = (ms, x, st) => sum(ms, m => sum(bids(m).filter(b => b.st === st && H.x3QOf(b.t) === x.q), b => b.v)), qn = (ms, x, st) => sum(ms, m => bids(m).filter(b => b.st === st && H.x3QOf(b.t) === x.q).length);
      const L = oneLead(ui, S, { id: 'wl', fmt: $, none: 'No decided bids', cap: 'Decided bids by quarter closed', keyIn: [{ c: GOOD, l: 'Won' }, { c: H.x3Mix(BAD, .4), l: 'Lost' }], src: 'each account’s decided bids by close quarter, added up',
        fill: Q => Q.forEach(x => { const wv = qv(wm, x, 'won'), lv = qv(wm, x, 'lost'), w = qn(wm, x, 'won'), l = qn(wm, x, 'lost'); Object.assign(x, { w, l, wv, lv, v: wv + lv, ro: w + l ? $(wv + lv) : null, segs: w + l ? [{ v: wv, c: GOOD }, { v: lv, c: H.x3Mix(BAD, .4) }] : null,
          line: w + l ? w + ' won, ' + l + ' lost' : '', note: 'Bids decided in ' + x.label, facts: w + l ? [{ k: 'Bids won', v: N(w) }, { k: 'Bids lost', v: N(l) }] : [{ k: 'Decided bids', v: 'None' }],
          viz: w + l ? { k: 'split', cap: 'Decided bid value', parts: [{ n: 'Won', v: wv, t: $(wv), c: GOOD }, { n: 'Lost', v: lv, t: $(lv), c: BAD }] } : null }); }) });
      const nW = sum(L.Q, x => x.w), nD = nW + sum(L.Q, x => x.l), vW = sum(L.Q, x => x.wv), vD = vW + sum(L.Q, x => x.lv), bigWin = wm.flatMap(m => bids(m).filter(b => b.st === 'won').map(b => ({ b, m }))).sort((a, b) => b.b.v - a.b.v)[0];
      const mk = ms => { const xs = ms.filter(m => m.M.wl); if (!xs.length) return null; const n = sum(xs, m => m.M.wl.n), w = sum(xs, m => m.M.wl.w);
        return { main: n ? w / n * 100 : 0, rank: n, mainText: n ? pc(w, n) : '—', bc: GOOD, spark: L.Q.map(x => qv(xs, x, 'won') + qv(xs, x, 'lost')), cols: [N(n), $(sum(xs, m => m.M.wl.wv)), $(sum(xs, m => m.M.wl.lv))], facts: [{ k: 'Won value', v: $(sum(xs, m => m.M.wl.wv)) }, { k: 'Lost value', v: $(sum(xs, m => m.M.wl.lv)) }],
          viz: n ? { k: 'split', cap: 'Decided bids · all history', parts: [{ n: 'Won', v: w, t: N(w), c: GOOD }, { n: 'Lost', v: n - w, t: N(n - w), c: BAD }] } : null }; };
      const right = (x, w) => { const by = new Map(); S.G.forEach(g => g.ms.forEach(m => bids(m).filter(b => b.st === 'lost').forEach(b => { const k = b.why || 'No reason recorded', o = by.get(k) || by.set(k, new Map()).get(k); o.set(g, (o.get(g) || 0) + 1); })));
        const rows = [...by].map(([k, o]) => { const t = sum([...o.values()]); return { name: k, total: t, text: N(t), parts: S.G.map(g => ({ c: g.c, v: o.get(g) || 0, name: g.name })) }; }).sort((a, b) => b.total - a.total).slice(0, 5);
        return stackPanel(ui, S, x, w, { title: 'What reasons are recorded on lost bids?', sub: 'Lost bids by the reason on record · all history', rows, lw: 190, valW: 44, part: 'Reason', empty: 'No lost bid is on record for this selection.' }); };
      return { title: 'Win/loss', claim: 'Decided bids ' + S.across + ' over the last 8 quarters, ' + (S.byRegion ? 'by region, with the accounts that decide the most bids below.' : 'with each account’s win rate and the loss reasons on record below.'),
        big: { label: 'Win rate · last 8 quarters', value: nD ? pc(nW, nD) : '—', foot: N(nW) + ' of ' + N(nD) + ' decided bids won · ' + $(vW) + ' of ' + $(vD) },
        sups: [{ k: 'Decided bids', v: N(nD), d: 'Last 8 quarters' }, { k: 'Decided bid value', v: $(vD), d: 'Won and lost · last 8 quarters' }],
        tiles: [{ k: 'Win rate, all history', v: W.n ? pc(W.w, W.n) : '—', s: N(W.w) + ' of ' + N(W.n) + ' decided bids' }, { k: 'Won value', v: $(W.wv), s: pc(W.wv, W.v) + ' of the ' + $(W.v) + ' decided' }, { k: 'Lost value', v: $(W.lv), s: pl(W.l, 'bid') },
          { k: 'Accounts with a decided bid', v: N(wm.filter(m => m.M.wl.n).length), s: 'of ' + pl(S.n, 'account') }, bigWin ? { k: 'Largest win', v: $(bigWin.b.v), s: short(bigWin.m.name, 24) } : null].filter(Boolean),
        period: 'All history · ' + N(W.n) + ' decided bids', lead: L.LC,
        panels: breakup(ui, S, { mk, title: ['How often does each account win?', 'How often does each region win?', 'Which accounts decide the most bids?'], sub: 'Share of decided bids won · all history', rankSub: 'The five accounts with the most decided bids', mainH: 'Win rate', colH: ['Decided', 'Won', 'Lost'], track: 100, right }) };
    };
    TOP.fleet = (S, ui) => {
      const M = S.M, F = M.fleet, H = X3(), fm = S.ms.filter(m => m.M.fleet), end = x => Math.min(H.x3QStart(x.q + 1), S.T + 864e5), vec = (m, x) => { const e = end(x); return D_.fl(m).filter(r => r.t < e).length; };
      const L = stackLead(ui, S, { id: 'fleet', vec, fmt: N, none: 'None installed', cap: 'Installed arrays at each quarter end', noun: 'Arrays', src: 'each account’s systems register by install date (r3flModel), added up' });
      const q0 = H.x3QStart(L.Q[0].q), before = sum(fm, m => D_.fl(m).filter(r => r.t < q0).length), now = sum(fm, m => D_.fl(m).length), fy = H.x3Fq(L.Q[L.Q.length - 1].q).fy + 1;
      const mk = ms => { const xs = ms.filter(m => m.M.fleet); if (!xs.length) return null; const n = sum(xs, m => m.M.fleet.n);
        return { main: n, mainText: N(n), spark: L.Q.map(x => sum(xs, m => vec(m, x))), cols: [pc(sum(xs, m => m.M.fleet.by.ok), n), N(sum(xs, m => m.M.fleet.by.eol)), N(sum(xs, m => m.M.fleet.by.lapsed))] }; };
      const right = (x, w) => { const by = new Map(); S.G.forEach(g => g.ms.forEach(m => D_.fl(m).forEach(r => { const o = by.get(r.fam) || by.set(r.fam, new Map()).get(r.fam); o.set(g, (o.get(g) || 0) + 1); })));
        const rows = [...by].map(([k, o]) => { const t = sum([...o.values()]); return { name: famName(k) || 'Other', total: t, text: N(t), parts: S.G.map(g => ({ c: g.c, v: o.get(g) || 0, name: g.name })) }; }).sort((a, b) => b.total - a.total).slice(0, 6);
        return stackPanel(ui, S, x, w, { title: 'What is installed?', sub: 'Installed arrays by product family', rows, valW: 60, part: 'Product family' }); };
      const med = sum(fm, m => (m.M.fleet.med || 0) * m.M.fleet.n) / Math.max(1, sum(fm, m => m.M.fleet.n));
      return { title: 'Installed base', claim: 'The installed base ' + S.across + ' over the last 8 quarters, ' + S.below + '.',
        big: { label: 'Arrays installed', value: N(F.n), foot: 'Systems registers · installed today' },
        sups: [{ k: 'Added · last 8 quarters', v: '+' + N(now - before), d: 'From ' + N(before) + ' before ' + L.Q[0].label }, conc(S, m => (m.M.fleet ? m.M.fleet.n : 0), N)].filter(Boolean),
        tiles: [{ k: 'In support', v: N(F.by.ok), s: pc(F.by.ok, F.n) + ' of the arrays' }, { k: 'End of life by FY' + String(fy).slice(2), v: N(F.by.eol), s: pc(F.by.eol, F.n) + ' of the arrays' }, { k: 'Support lapsed', v: N(F.by.lapsed), s: pc(F.by.lapsed, F.n) + ' of the arrays' },
          { k: 'Median age', v: med.toFixed(1) + ' yrs', s: 'average of the accounts’ medians, by arrays' }, { k: 'Not reporting', v: N(sum(fm, m => m.M.fleet.dark || 0)), s: 'no call home or no capacity reading' }],
        period: 'Fleet KPIs · the systems registers as they stand', lead: L.LC,
        panels: breakup(ui, S, { mk, title: TITLE(), sub: 'Arrays installed today', mainH: 'Arrays', colH: ['In support', 'End of life', 'Lapsed'], right, fmt: N, sparkCap: 'Arrays installed at each quarter end · the last 8' }) };
    };
    TOP.lc = (S, ui) => {
      const M = S.M, C = M.lc, lm = S.ms.filter(m => m.M.lc), vec = (m, x) => { const k = x.q - 1; return D_.lc(m).filter(q => q === k).length; };
      const L0 = X3().x3SpineFwd(S.T), first4 = sum(L0.slice(0, 4), x => sum(lm, m => vec(m, x)));
      const L = stackLead(ui, S, { id: 'lc', fwd: true, vec, fmt: N, none: 'None ending', cap: 'When support ends', win: first4 === C.y1 ? [0, 3] : null, noun: 'Arrays', src: 'each account’s support end quarters (r3lcModel, not lapsed), added up' });
      const mk = ms => { const xs = ms.filter(m => m.M.lc); if (!xs.length) return null; const v = sum(xs, m => m.M.lc.y1);
        return { main: v, mainText: v ? N(v) : 'None', spark: L.Q.map(x => sum(xs, m => vec(m, x))), cols: [$(sum(xs, m => m.M.lc.a12)), N(sum(xs, m => m.M.lc.lapsed)), N(sum(xs, m => m.M.lc.hw))] }; };
      const right = (x, w) => stackPanel(ui, S, x, w, { title: 'Where does support stand?', sub: 'Arrays by when their support ends', valW: 60, part: 'Support',
        rows: [['Within 6 months', m => m.lc.m6], ['6 to 12 months', m => m.lc.y1 - m.lc.m6], ['Later', m => m.lc.later], ['Already lapsed', m => m.lc.lapsed]].map(([l, f]) => { const t = sum(lm, m => f(m.M)); return { name: l, total: t, text: N(t), parts: byGroup(S, m => (m.M.lc ? f(m.M) : 0)) }; }) });
      return { title: 'Lifecycle', claim: 'When support ends ' + S.across + ' over the next 8 quarters, ' + S.below + '.',
        big: { label: 'Arrays ending support · next 12 months', value: N(C.y1), foot: 'Non-lapsed contracts · from today' },
        sups: [{ k: 'Support ARR due', v: $(C.a12), d: 'On the ' + N(C.y1) + ' arrays ending support' }, { k: 'Within 6 months', v: N(C.m6), d: $(C.a6) + ' support ARR' }],
        tiles: [{ k: 'Under support', v: N(C.n - C.lapsed), s: 'of ' + N(C.n) + ' arrays' }, { k: 'Hardware ends first', v: N(C.hw), s: 'model end of life before support ends' }, { k: 'Systems already lapsed', v: N(C.lapsed), s: $(C.aLap) + ' support ARR on record' },
          { k: 'Ending later', v: N(C.later), s: 'after the next 12 months' }, { k: 'Accounts with endings', v: N(lm.filter(m => m.M.lc.y1 > 0).length), s: 'in the next 12 months · of ' + N(S.n) }],
        period: 'Lifecycle KPIs · support contracts as they stand', lead: L.LC,
        panels: breakup(ui, S, { mk, title: TITLE(), sub: 'Arrays whose support ends in the next 12 months', mainH: 'Ending · 12 months', colH: ['ARR due', 'Lapsed', 'Hardware first'], sparkH: 'Next 8 quarters', right, fmt: N, sparkCap: 'Arrays ending support by quarter · the next 8' }) };
    };
    TOP.cp = (S, ui) => {
      const M = S.M, C = M.cp, cm = S.ms.filter(m => m.M.cp), vec = (m, x) => (D_.cp(m).get(x.q) || { u: 0 }).u, used = (m, x) => (D_.cp(m).get(x.q) || { d: 0 }).d;
      const L = stackLead(ui, S, { id: 'cp', vec, fmt: CAP, none: 'No history', cap: 'Usable capacity at each quarter end', noun: 'Capacity history', src: 'each account’s capacity history, last month of each quarter (x3Cp), added up' });
      const last = L.Q[L.Q.length - 1], U = last.v, Dd = sum(cm, m => used(m, last));
      const mk = ms => { const xs = ms.filter(m => m.M.cp); if (!xs.length) return null; const u = sum(xs, m => vec(m, last)), d = sum(xs, m => used(m, last)), g = S.G.find(q => q.ms.indexOf(xs[0]) >= 0) || S.G[0];
        return { main: u, mainText: u ? CAP(u) : 'None', segs: u ? [{ v: d, c: g.c }, { v: Math.max(0, u - d), c: PALE }] : null, spark: L.Q.map(x => sum(xs, m => vec(m, x))), cols: [u ? pc(d, u) : '—', N(sum(xs, m => m.M.cp.n80 || 0)), N(sum(xs, m => m.M.cp.rep || 0))],
          viz: u ? { k: 'meter', cap: 'Used of usable', v: d, hi: u, c: g.c, lt: CAP(d) + ' used · ' + pc(d, u), rt: CAP(u) + ' usable', hide: ['Usable', 'Used'] } : null,
          facts: [{ k: 'Usable', v: CAP(u) }, { k: 'Used', v: CAP(d) + ' · ' + pc(d, u) }, { k: 'Reporting arrays', v: N(sum(xs, m => m.M.cp.rep || 0)) }] }; };
      const right = (x, w) => stackPanel(ui, S, x, w, { title: 'How full are the arrays?', sub: 'Reporting arrays by how much of their capacity is used', valW: 60, part: 'Fullness',
        rows: (C.bands || []).map(b => ({ name: b.l, total: b.n, text: N(b.n), parts: byGroup(S, m => (m.M.cp ? (m.M.cp.bands.find(y => y.k === b.k) || {}).n : 0)) })) });
      return { title: 'Capacity', claim: 'Usable capacity ' + S.across + ' over the last 8 quarters, ' + S.below + '.',
        big: { label: 'Usable capacity · ' + day(S.T).replace(/^\d+\s/, ''), value: CAP(U), foot: 'Capacity history, all sites · ' + CAP(Dd) + ' in use' },
        sups: [{ k: 'In use', v: U ? pc(Dd, U) : '—', d: 'Used of usable' }, { k: 'Arrays 80% full or more', v: N(C.n80), d: 'of ' + N(C.rep) + ' reporting arrays' }],
        tiles: [{ k: 'Reporting arrays', v: N(C.rep), s: N(C.dark) + ' not reporting' }, { k: '90% full or more', v: N(C.n90), s: 'reporting arrays' }, { k: 'Filling up', v: N(C.grow), s: 'arrays more used than 30 days ago' },
          { k: 'Raw capacity', v: CAP(C.raw), s: CAP(C.usable) + ' usable on the reporting arrays' }, { k: 'Sites', v: N(C.sites), s: pl(cm.length, 'account') }],
        period: 'Capacity KPIs · the reporting arrays as they stand', lead: L.LC,
        panels: breakup(ui, S, { mk, title: TITLE(), sub: 'Usable capacity, with the part in use in full colour', mainH: 'Usable capacity', colH: ['In use', '80% or more', 'Arrays'], right }) };
    };
    TOP.rel = (S, ui) => {
      const M = S.M, H = X3(), side = M.rel.sub ? 'sub' : 'own', P = M.rel[side], rm = S.ms.filter(m => m.M.rel && m.M.rel[side]), unit = side === 'sub' ? 'subscription licences' : 'owned arrays';
      const vec = (m, x) => { const a = H.x3QStart(x.q), b = H.x3QStart(x.q + 1); return D_.out(m).filter(o => o.t >= a && o.t < b && o.t <= S.T).length; };
      const L = stackLead(ui, S, { id: 'rel', vec, fmt: N, none: 'No outages', cap: 'Outages and disruptive events by fiscal quarter', noun: 'Events', src: 'each account’s outages register by date, added up' });
      const f = k => sum(rm, m => m.M.rel[side][k] || 0);
      const mk = ms => { const xs = ms.filter(m => m.M.rel && m.M.rel[side]); if (!xs.length) return null; const U = sum(xs, m => m.M.rel[side].U), kept = sum(xs, m => m.M.rel[side].kept);
        return { main: U ? kept / U * 100 : 0, rank: U, mainText: U ? pc(kept, U) : '—', bc: GOOD, spark: L.Q.map(x => sum(xs, m => vec(m, x))), cols: [N(U), N(sum(xs, m => m.M.rel[side].miss)), N(sum(xs, m => m.M.rel[side].lost || 0))],
          facts: [{ k: 'Minutes lost', v: N(sum(xs, m => m.M.rel[side].lost || 0)) }, { k: 'Outages and events · 8 quarters', v: N(sum(L.Q, x => sum(xs, m => vec(m, x)))) }],
          viz: U ? (() => { const miss = sum(xs, m => m.M.rel[side].miss || 0), rest = Math.max(0, U - kept - miss);
            return { k: 'split', cap: cap1(unit) + ' · last 12 months', parts: [{ n: 'Kept every promise', v: kept, t: N(kept), c: GOOD }, { n: 'Missed at least one', v: miss, t: N(miss), c: BAD }].concat(rest ? [{ n: 'Not reporting', v: rest, t: N(rest), c: GO }] : []) }; })() : null }; };
      const right = (x, w) => stackPanel(ui, S, x, w, { title: 'How did the promises go?', sub: cap1(unit) + ' by what happened · last 12 months', valW: 60, lw: 190, part: 'Outcome',
        rows: [['Kept every promise', r => r.kept - r.close], ['Kept, but came close', r => r.close], ['Not reporting', r => r.unk], ['Missed at least one', r => r.miss]].map(([l, g]) => { const t = sum(rm, m => g(m.M.rel[side])); return { name: l, total: t, text: N(t), parts: byGroup(S, m => (m.M.rel && m.M.rel[side] ? g(m.M.rel[side]) : 0)) }; }) });
      return { title: 'Reliability', claim: N(P.kept) + ' of ' + N(P.U) + ' ' + unit + ' ' + S.across + ' kept every promise; ' + N(P.miss) + ' missed at least one.',
        big: { label: 'Kept every promise · last 12 months', value: P.U ? pc(P.kept, P.U) : '—', foot: N(P.kept) + ' of ' + N(P.U) + ' ' + unit },
        sups: [{ k: 'Minutes lost', v: N(f('lost')), d: N(f('hit')) + ' arrays lost time' }, { k: 'Missed at least one promise', v: N(P.miss), d: 'of ' + N(P.U) + ' ' + unit }],
        tiles: [{ k: 'Kept, but came close', v: N(P.close), s: 'of ' + N(P.U) + ' ' + unit }, { k: 'Not reporting', v: N(P.unk), s: 'no reading to judge a promise by' }, { k: 'Safemode off', v: N(f('smOff')), s: 'of ' + N(f('N')) + ' arrays' },
          { k: 'On end-of-life Purity', v: N(f('pur')), s: 'of ' + N(f('N')) + ' arrays' }, { k: 'Outages and events', v: N(sum(L.Q, x => x.v)), s: 'last 8 quarters' }],
        period: 'Last 12 months, as each account’s Reliability tab counts them', lead: L.LC,
        panels: breakup(ui, S, { mk, title: ['How reliable is each account?', 'How reliable is each region?', 'Which accounts have the most licences?'], sub: 'Share of ' + unit + ' that kept every promise', rankSub: 'The five accounts with the most ' + unit, mainH: 'Kept every promise', colH: ['Licences', 'Missed', 'Minutes lost'], track: 100, right }) };
    };
    TOP.svc = (S, ui) => {
      const M = S.M, V = M.svc, sm = S.ms.filter(m => m.M.svc), vec = (m, x) => { const v = D_.sv(m); return v ? v.C.filter(c => c.q === x.q - 1).length : 0; };
      const L = stackLead(ui, S, { id: 'svc', vec, fmt: N, none: 'No cases on record', cap: 'Cases opened by fiscal quarter', noun: 'Cases', src: 'each account’s cases by created quarter (sv3Model), added up' });
      const vs = sm.map(m => D_.sv(m)).filter(Boolean), lastN = sum(vs, v => v.lastN), arrays = sum(vs, v => v.arrays), cust = sum(vs, v => v.customerOpen), lq = L.Q[L.Q.length - 2];
      const mk = ms => { const xs = ms.filter(m => m.M.svc); if (!xs.length) return null; const v = sum(xs, m => m.M.svc.open);
        return { main: v, mainText: v ? N(v) : 'None', spark: L.Q.map(x => sum(xs, m => vec(m, x))), cols: [N(sum(xs, m => m.M.svc.esc.length)), N(sum(xs, m => m.M.svc.sev1)), N(sum(xs, m => { const q = D_.sv(m); return q ? q.customerOpen : 0; }))] }; };
      const right = (x, w) => { const rows = [1, 2, 3, 4].map(n => { const g = m => { const q = D_.sv(m); return q ? (q.severities.find(s => s.n === n) || {}).nOpen || 0 : 0; }, t = sum(sm, g); return { name: 'Severity ' + n, total: t, text: N(t), parts: byGroup(S, g) }; });
        return stackPanel(ui, S, x, w, { title: 'How severe are the open cases?', sub: 'Open cases by severity · as of ' + day(S.T), rows, valW: 60, lw: 120, part: 'Severity', keepZero: true }); };
      const cs = M.cs;
      return { title: 'Service', claim: 'Cases opened ' + S.across + ' over the last 8 quarters, ' + S.below + '.',
        big: { label: 'Cases open now', value: N(V.open), foot: 'Current workbook · as of ' + String(M.T).slice(0, 10) },
        sups: [{ k: 'Cases on record', v: N(V.cases), d: 'All severities' }, { k: 'Open escalations', v: N(V.esc.length), d: N(V.sev1) + ' Sev 1 cases open' }],
        tiles: [{ k: 'Cases opened', v: N(lastN), s: (lq ? lq.label : 'Last full quarter') + ' · last full quarter' }, { k: 'Cases per array', v: arrays ? (lastN / arrays).toFixed(2) : '—', s: N(arrays) + ' installed arrays' }, { k: 'Raised by customer', v: N(cust), s: 'of the open cases' },
          { k: 'Sev 1 cases open', v: N(V.sev1), s: pl(sm.filter(m => m.M.svc.sev1).length, 'account') }, cs && cs.csat != null ? { k: 'Satisfaction', v: cs.csat.toFixed(2), s: N(cs.nS) + ' surveys' } : { k: 'Accounts with an escalation', v: N(sm.filter(m => m.M.svc.esc.length).length), s: 'of ' + N(S.n) }],
        period: 'Service KPIs · the cases and escalations registers as they stand', lead: L.LC,
        panels: breakup(ui, S, { mk, title: TITLE(), sub: 'Cases open now', mainH: 'Open cases', colH: ['Escalations', 'Sev 1 open', 'By customer'], right, fmt: N, sparkCap: 'Cases opened by quarter · the last 8' }) };
    };

    /* ── the key (one colour a group on every slide) and the composed slide ── */
    function keyOf(ui, S) {
      const H = X3();
      return ui.el('span', 'pfx-key', S.G.map(g => ui.el('span', null, [ui.el('i', null, null, { style: 'background:' + H.x3Sw(g.c) }), short(g.name, 22)])), { role: 'img', 'aria-label': 'Colours: ' + S.G.map(g => g.name).join(', ') });
    }
    const on = () => !!(X3() && X3().x3Rn && typeof PRS !== 'undefined' && PRS.M && PRS.M.port && PRS.M.port.ms && PRS.M.port.ms.length);
    const has = id => !!TOP[id];
    const adapter = (id, old) => ({ family: 'story', compose: a => {
      let P = null;
      try { const S = scope(); if (S && S.G.length && a.leadOf && a.ui.dch) P = TOP[id](S, a.ui); } catch (e) { P = null; try { c360Err(e, 'present:pfx:' + id); } catch (e2) { /* none */ } }
      if (!P || !P.lead) return old && old.compose ? old.compose(a) : null;
      const { ui, bigFigure, supFigure, tilesFrom, leadOf } = a, H = X3(), S = scope();
      const title = ui.el('h1', 'unfx-title dk2-title', P.title), sub = subOf(ui, ui.el('p', null, P.claim));
      const big = bigFigure(P.big.label, P.big.value, P.big.foot), sups = P.sups.slice(0, 2).map(f => { const n = supFigure(f.k, f.v, f.d); if (f.sw) { const k = n.querySelector('.dk2-supk'); if (k) k.prepend(ui.el('i', 'ex3-sw ex3-sw-' + f.sw, null, { 'aria-hidden': 'true' })); } return n; });
      const ex = leadOf(big, P.lead, sups); ex.classList.add('ex3-lead'); ['bw', 'cl', 'cw', 'sl', 'sw'].forEach(k => ex.style.setProperty('--ex3-' + k, H.X3G[k] + 'px'));
      const tl = P.tiles.slice(0, 5), tiles = tl.length ? tilesFrom(tl.map(t => ({ k: t.k, v: t.v, s: t.s, icon: 'avg' })), 'Figures for the whole selection') : null;
      const period = ui.el('p', 'dk2-period pfx-period', [ui.el('span', null, P.period || ''), keyOf(ui, S)]);
      const chart = ui.el('div', 'dk2-chart pfx-chart', P.panels, { role: 'group', 'aria-label': 'The ' + S.unit + 's side by side and what the figure is made of' });
      a.s.classList.add('pfx-slide');
      return { title, sub, ex, period, tiles, chart, band: ui.dch.band, dch: true, keep: [],
        record: { agg: 'uniform', pfx: 1, unit: S.unit, groups: S.G.map(g => g.name), big: P.big, sup: P.sups.slice(0, 2).map(f => ({ k: f.k, v: f.v })), tiles: tl.map(t => ({ k: t.k, v: t.v, s: t.s })),
          lead: { kind: P.lead.kind, trace: P.lead.trace || [] }, chart: { kind: 'pfx-breakup', panels: P.panels.length }, dch: 2, bandH: ui.dch.band } };
    } });
    return { on, has, adapter, scope, TOP, GC };
  })();
  /* PFX:END */
  /* ── the master's hooks ── */
  function eligible(s, d, X, ADAPT) {
    if (!isAgg() || !d || !d.ex || !s || !s.classList || (X.thumb && !X.print) || !s.classList.contains('unfx-' + d.ex.id)) return null;
    const id = d.ex.id;
    if (id === 'cover') return ADAPT.cover ? COVER(ADAPT.cover) : null;
    if (id === 'close') return ADAPT.close || null;
    if (/^ch-/.test(id)) return PRS.depth === 'brief' ? AREA : (ADAPT[id] || null);
    /* pfx: the uniform slide for every topic it covers (a locked metric keeps its native state); the older adapter is its fallback */
    if (PFX.on() && PFX.has(id) && (PRS.depth !== 'brief' || id === 'ov' || id === 'health')) {   /* a brief deck: the two opening slides only; its four area slides stay the chapter summaries */
      if (id === 'ov') return PFX.adapter(id, s.classList.contains('unfx-portfolio-portrait') ? OV : null);
      if (id === 'health') return PFX.adapter(id, null);
      if (!prsTabAccess(X, id).ok) return null;
      if (id === 'rel') return PFX.adapter(id, null);
      if (s.classList.contains('unfx-portfolio-metric') && s.__unfxPortfolioFigure) return PFX.adapter(id, MET);
    }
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
    /* pfx: a selection the host names only by its count ('3 accounts') is named by its largest account and how many more */
    let name = PRS.M.name; if (/^\d+ accounts$/.test(name) && PRS.M.port.rows && PRS.M.port.rows[0]) name = PRS.M.port.rows[0].name + ' and ' + (n - 1) + ' more';
    return [ui.el('small', 'dk2a-kind', scopeWord()), ui.el('b', null, name), ui.el('small', null, typeof prsPl === 'function' ? prsPl(n, 'account') : n + ' accounts')];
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

  window.__dk2Agg = Object.freeze({ eligible, acct, act, version: 2, adapters: { MET, OV, BOOK, LOOK, AREA, EMPTY }, pfx: PFX });
  window.__dk2aInstalled = true;
})();

/* PFXB:BEGIN ── pfx boot (2026-12-13, DEV, mockup mode): what the aggregate decks play and which territory they cover.
   1. An aggregate deck plays Overview and Account health, then the areas (the two older portfolio slides, Where the book sits and
      What needs a look, are covered by those two; a saved deck that lists them still plays them).
   2. A territory can be one theatre, one region or several regions of a theatre (sc.rgs). The host's region chips become a
      multi-select: a chip toggles its region, 'All of <theatre>' clears the choice. sc.rg stays the host's single region (or null).
   3. window.__presentScopeOpen(scope, depth) opens a deck for any scope object (a page function for checks, like __presentAllOpen). */
(() => {
  'use strict';
  const until = Date.now() + 120000;
  function install() {
    if (window.__pfxBoot) return; window.__pfxBoot = true;
    const swap = ids => { const i = ids.indexOf('p-book'); if (i >= 0) { ids.splice(i, 1); const j = ids.indexOf('p-look'); if (j >= 0) ids.splice(j, 1, 'health'); else ids.splice(i, 0, 'health'); } return ids; };
    const f0 = prsFlowIds; prsFlowIds = function () { const ids = f0.apply(this, arguments); return PRS.M && PRS.M.port && Array.isArray(ids) ? swap(ids) : ids; };
    if (typeof prsRevIds === 'function') { const r0 = prsRevIds; prsRevIds = function (rev, depth, port) { const ids = r0.apply(this, arguments); return port && Array.isArray(ids) ? swap(ids) : ids; }; }
    /* one colour an account (or a region) on every slide of an aggregate deck, the older chapter summaries included */
    if (typeof prsPtCol === 'function') { const c0 = prsPtCol; prsPtCol = function () { const m = c0.apply(this, arguments);
      try { const P = window.__dk2Agg && window.__dk2Agg.pfx, S = P && P.on() ? P.scope() : null; if (S && m && typeof m.set === 'function') S.ms.forEach(x => m.set(x.id, S.gOf(x).c)); } catch (e) { /* the host's own colours */ }
      return m; }; }
    const many = sc => !!(sc && sc.kind === 'terr' && Array.isArray(sc.rgs) && sc.rgs.length > 1);
    const s0 = prsScopeIds; prsScopeIds = function (sc) { return many(sc) ? D.accounts.filter(a => a.level !== 'parent' && a.theatre === sc.th && sc.rgs.indexOf(a.region) >= 0).map(a => a.id) : s0.apply(this, arguments); };
    const n0 = prsScopeName; prsScopeName = function (sc) { return many(sc) ? sc.th + ' · ' + (sc.rgs.length > 3 ? sc.rgs.slice(0, 2).join(' + ') + ' + ' + (sc.rgs.length - 2) + ' more' : sc.rgs.join(' + ')) : n0.apply(this, arguments); };
    /* the region chips as a multi-select */
    const mark = () => {
      const sc = PRS.scope; if (!PRS.root || !sc || sc.kind !== 'terr') return;
      const chips = [...PRS.root.querySelectorAll('.prs-wz-sdt .prs-wz-rgc')]; if (!chips.length) return;
      const set = new Set(many(sc) ? sc.rgs : sc.rg ? [sc.rg] : []);
      chips.forEach((b, i) => { const k = i === 0 ? '' : (b.querySelector('span') || b).textContent, on = i === 0 ? !set.size : set.has(k); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.dataset.pfxRg = k; });
      const note = PRS.root.querySelector('.prs-wz-sdt .prs-wz-note'); if (note && !note.dataset.pfx) { note.dataset.pfx = '1'; note.textContent = 'Choose one region or several; they are read together. ' + note.textContent; }
    };
    document.addEventListener('click', e => {
      const b = e.target && e.target.closest && e.target.closest('.prs-wz-sdt .prs-wz-rgc'); if (!b || !PRS.root || !PRS.root.contains(b) || !PRS.scope || PRS.scope.kind !== 'terr') return;
      e.stopImmediatePropagation(); e.preventDefault();
      const sc = PRS.scope, k = b.dataset.pfxRg != null ? b.dataset.pfxRg : '', set = new Set(many(sc) ? sc.rgs : sc.rg ? [sc.rg] : []);
      if (!k) set.clear(); else if (set.has(k)) set.delete(k); else set.add(k);
      const all = typeof prsTerrRegions === 'function' ? prsTerrRegions(sc.th).map(r => r.k) : [], rgs = all.filter(r => set.has(r));
      if (rgs.length === all.length && all.length > 1) { sc.rg = null; delete sc.rgs; } else if (rgs.length > 1) { sc.rg = null; sc.rgs = rgs; } else { sc.rg = rgs[0] || null; delete sc.rgs; }
      PRS.quick = null; prsFlowLoad();
    }, true);
    const fr0 = prsFlowRender; prsFlowRender = function () { const r = fr0.apply(this, arguments); try { mark(); } catch (e) { /* the host's own chips */ } return r; };
    const wait = f => new Promise(r => { (function w() { f() || Date.now() > until ? r() : setTimeout(w, 80); })(); });
    window.__presentScopeOpen = async function (sc, depth) {
      if (!PRS.open) prsOpen(); else if (PRS.mode === 'stage') prsStageOut();   // called with a deck on stage: step back to the studio first (it used to sit out the whole boot deadline here)
      await wait(() => PRS.M && PRS.open && PRS.mode === 'flow' && document.querySelector('#prs-wz-main')); await new Promise(r => setTimeout(r, 250));
      prsFlow('scope'); PRS.scope = sc; await new Promise(r => prsFlowLoad(r));
      prsFlow('depth'); const dp = [...prsWzDepth().querySelectorAll('.prs-wz-dp')][depth === 'brief' ? 0 : 1]; if (dp) dp.click();
      prsFlowDeck(); await document.fonts.ready; prsStart(0, 'content'); return PRS.seq.map(d => d.ex.id);
    };
  }
  (function boot() {
    if (typeof prsFlowIds === 'function' && typeof prsScopeIds === 'function' && typeof prsFlowRender === 'function' && typeof PRS !== 'undefined' && window.__c360FirstRender) install();
    else if (Date.now() < until) setTimeout(boot, 100);
  })();
})();
/* PFXB:END */
