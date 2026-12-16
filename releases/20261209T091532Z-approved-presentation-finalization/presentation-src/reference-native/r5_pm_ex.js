/* ══ Round 5 (R5-85, draft) · Present: the exhibits ═════════════════════════════════════════════════════════════════════
   An exhibit is one page's contribution to a review: the data classes it needs (and a thinner form for a role that has only some),
   whether a customer may see it, and a builder that returns the slide's pieces: a claim that states what the register says
   (ADR 0013: facts, not recommendations), the evidence, the facts beside it, notes for the presenter (what it reads, what it
   leaves out, where from) and where it opens in the product. A page joins the mode by adding an entry here; nothing else changes.
   The one drawing vocabulary: a FIELD (a mark a unit), a BAND (one whole in parts), a DOT ON A TRACK (a figure on its scale).
   No line charts, no columns of bars. ══ */
const PRS_C = { good: '#379A8B', warn: '#EBB434', bad: '#DB444B', slate: '#758D99', blue: '#006BA2', cyan: '#3EBCD2', lblue: '#8CBCD5', ink: '#2D2A27', ink3: '#68645D', mark: '#45433E', ash: '#D3CCBF', ash2: '#E7E2D9' };
const prsOrd = n => { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
const prsTone = v => (v >= 70 ? PRS_C.good : v >= 55 ? PRS_C.warn : PRS_C.bad);        /* the Overview's own bands (ahTone) */
const prsFmt = { int: v => prsN(v), money: v => prsM(v), pct: v => Math.round(v) + '%' };
const prsC = (el, to, f) => { el.dataset.to = String(to); el.dataset.f = f || 'int'; return el; };   /* a figure that counts up as its slide arrives */
const prsInk = c => (typeof r3InkOn === 'function' ? r3InkOn(c) : '#1A1816');
const prsPlN = k => (typeof R3BK_PLN !== 'undefined' && R3BK_PLN[k]) || k;
const prsPlC = k => (k === 'Other' || typeof R3BK_PLC === 'undefined' ? PRS_C.slate : R3BK_PLC[k] || PRS_C.slate);
const prsLock = (t) => prsE('span', 'prs-lock', t || 'Outside your profile');
/* the width of a figure as the band sets it, so a part never shows a number it has to cut */
const prsMeas = (() => { let c = null; return (t, px) => { try { c = c || document.createElement('canvas').getContext('2d'); c.font = `500 ${px}px 'Familjen Grotesk', system-ui, sans-serif`; return c.measureText(String(t)).width; } catch (e) { return String(t).length * px * .58; } }; })();

/* the facts beside the evidence: a label, a figure (counts up where it has a number), a line under it */
function prsFacts(list, X) {
  const dl = prsE('dl', 'prs-facts');
  list.filter(f => f && !(f.int && X.aud === 'customer')).forEach((f, i) => {
    const dd = prsE('dd', null, f.v);
    if (f.to != null && isFinite(f.to)) prsC(dd, f.to, f.f);
    dl.append(prsE('div', 'prs-fact prs-r', [prsE('dt', null, f.k), dd, f.d ? prsE('small', null, f.d) : null], { style: '--i:' + (i + 3) }));
  });
  return dl;
}
/* a band: one whole in parts, each part's figure and name inside it; a part with little room keeps them in its hover */
function prsBand(parts, o) {
  o = o || {};
  const tot = parts.reduce((t, p) => t + Math.max(0, p.v), 0) || 1, box = prsE('div', 'prs-band' + (o.cls ? ' ' + o.cls : '')), one = /prs-band-s/.test(o.cls || '');
  if (o.w != null) box.style.width = Math.max(4, o.w * 100).toFixed(2) + '%';
  const bw = (o.w != null ? Math.max(.04, o.w) : 1) * (o.px || 1196), fs = one ? 26 : 32;   /* the band's width on the 1920 canvas, and the size of its figures */
  const hid = [];
  parts.forEach((p, i) => {
    if (!(p.v > 0)) return;
    /* a part says its name inside itself when the name fits (the slim band on one line with its share, the other on up to two lines); when it does not fit, a cut name is never shown:
       the slim band keeps the share, and the row's key (prsRow) says the name, with the figure. The hover keeps all of it. */
    const share = p.v / tot, room = share * bw - 32, full = p.l + (p.s ? ' · ' + p.s : '');
    const line = !one || prsMeas(full, 15) <= room ? full : (p.s && prsMeas(p.s, 15) <= room ? p.s : '');
    const named = one ? line === full : prsMeas(p.l, 15) <= room * 2 - 8;
    const tiny = share < (o.min || .085) || share * bw < prsMeas(p.t, fs) + 22;
    if (tiny || !named) hid.push(p);
    const seg = prsE('div', 'prs-bp' + (p.dash ? ' prs-bp-d' : '') + (tiny ? ' prs-bp-t' : ''),
      one ? [prsE('b', null, p.t), prsE('i', null, line)] : [prsE('b', null, p.t), named ? prsE('i', null, p.l) : null, p.s ? prsE('em', null, p.s) : null], { 'data-k': p.k || null, title: p.l + ': ' + p.t + (p.s ? ' · ' + p.s : '') });
    seg.style.cssText = `flex:${p.v} 1 0;background:${p.c};color:${p.ink || prsInk(p.c)};--sd:${i * 130}ms;`;
    box.append(seg);
  });
  if (o.key !== false && hid.length) box.__hid = hid.slice().sort((a, b) => b.v - a.v);   /* the names the band could not hold, largest first */
  return box;
}
/* a field of marks: the largest mark that lets n of them fill the width and stay inside the height (the evidence area is 1196 x 590) */
function prsPack(n, W, H, pmin, pmax, gr) {
  const mc = Math.max(2, Math.ceil(Math.sqrt(n * W / H)));   /* a few marks stay a block shaped like the box, not a strip */
  const at = p => {
    const gap = Math.max(2, Math.round(p * gr)), c0 = Math.max(1, Math.min(n, mc, Math.floor((W + gap) / p))), rows = Math.ceil(n / c0), cols = Math.ceil(n / rows);   /* same rows, balanced: no lone mark on the last row */
    return { pitch: p, gap, size: p - gap, cols, h: rows * p - gap, w: cols * p - gap };
  };
  for (let p = pmax; p > pmin; p--) { const g = at(p); if (g.h <= H) return g; }
  return at(pmin);
}
/* a labelled row of bands that share one scale */
const prsRow = (k, band, tag) => { const h = band && band.__hid;
  const key = h && h.length ? prsE('span', 'prs-row-h', h.slice(0, 3).map(p => prsE('span', null, [prsE('i', null, null, { style: 'background:' + p.c + (p.dash ? ';border:1.5px dashed rgba(45,42,39,.5)' : '') }), p.l + ' ' + p.t + (p.s ? ' · ' + p.s : '')])).concat(h.length > 3 ? [prsE('span', null, '+' + (h.length - 3) + ' more')] : [])) : null;
  return prsE('div', 'prs-row prs-r', [prsE('span', 'prs-row-k', [k, tag ? prsE('em', null, tag) : null, key]), band]); };

/* ── 01 · Cover ──────────────────────────────────────────────────────────────────────────────────────────────────── */
PRS_EX.push({ id: 'cover', name: 'Cover', fixed: true, cust: true, need: [], drill: null,
  build(M, X) {
    const role = prsRole(X.role), cust = X.aud === 'customer', f = M.fleet, node = prsE('div', 'prs-cover');
    if (f && f.seq && f.seq.length) {
      const col = { ok: '#E6E1D8', eol: 'rgba(235,180,52,.82)', lapsed: 'rgba(219,68,75,.86)' };
      /* the mark keeps one size for a big base (so the area says how big it is) and grows for a small one, which stays a block rather than a strip */
      const nC = f.seq.length, pC = nC >= 900 ? 22 : nC >= 300 ? 28 : nC >= 80 ? 38 : 50, sC = Math.round(pC * .77), cC = Math.min(54, Math.max(6, Math.ceil(Math.sqrt(nC * 1.9))));
      const cells = f.seq.map(k => ({ g: 'all', c: col[k] || col.ok })), fld = prsField(cells, { cols: cC, size: sC, gap: pC - sC, r: Math.max(3, sC * .24), dly: 7, groups: ['all'], label: 'Every array, oldest first' });
      /* a few marks keep breathing: the account is alive, the page is not still */
      [...fld.querySelectorAll('rect')].filter((r, i) => i % 61 === 7).forEach((r, i) => { r.classList.add('prs-tw'); r.style.setProperty('--tw', (i * 570 % 5200) + 'ms'); });
      node.append(prsE('div', 'prs-cv-field' + (nC >= 900 ? '' : ' prs-cv-s'), fld));
      /* what the marks are, said once and quietly */
      const nEol = f.by.eol || 0, nLap = f.by.lapsed || 0;
      node.append(prsE('div', 'prs-cv-key prs-r', [prsE('p', 'prs-eb', 'Every array, oldest first'), prsKey([{ c: '#D3CCBF', l: 'In support' }, nEol ? { c: col.eol, l: 'End of life by FY28' } : null, nLap ? { c: col.lapsed, l: 'Support lapsed' } : null].filter(Boolean))], { style: '--i:7' }));
    }
    const kp = [];
    if (M.health && !cust) kp.push({ k: 'Health', to: M.health.score, f: 'int' });
    if (M.pipe && X.has.bk && !cust) kp.push({ k: 'Open pipeline', to: M.pipe.v, f: 'money' });
    if (f && X.has.ib) kp.push({ k: 'Arrays', to: f.n, f: 'int' });
    if (M.rel && M.rel.sub && X.has.ib && kp.length < 3) kp.push({ k: 'Licenses that kept every promise', to: M.rel.sub.kept / M.rel.sub.U * 100, f: 'pct' });
    const row = prsE('div', 'prs-cv-kp', kp.slice(0, 3).map((q, i) => { const b = prsE('b', null, prsFmt[q.f](q.to)); prsC(b, q.to, q.f); return prsE('div', 'prs-r', [b, prsE('span', null, q.k)], { style: '--i:' + (i + 4) }); }));
    node.append(prsE('div', 'prs-cv-txt', [
      prsE('p', 'prs-eb prs-r', 'Account review' + (M.fq ? ' · ' + M.fq : ''), { style: '--i:0' }),
      prsE('h1', 'prs-cv-h prs-r', M.name, { style: '--i:1' }),
      prsE('p', 'prs-cv-s prs-r', cust ? 'Prepared ' + prsDay(M.T, true) : 'Prepared for the ' + role.n.toLowerCase() + ' view · Internal', { style: '--i:2' }),
      prsE('p', 'prs-cv-a prs-r', 'Registers as of ' + prsDay(M.T, true) + (M.subs ? ' · ' + prsPl(M.subs, 'sub-account') : ''), { style: '--i:3' }), row]));
    return { raw: node, title: 'Cover', src: 'Sentinel registers as of ' + prsDay(M.T, true),
      notes: { read: 'The account, the period and the date the registers stand at. The mosaic is the installed base, one mark an array, oldest first; amber marks reach end of life by FY28, red have support lapsed.',
        leaves: cust ? 'Health and open pipeline are not shown to a customer.' : 'Figures outside the chosen profile are left off the cover.', from: 'Systems register (the mosaic); the pages each figure comes from' } };
  } });

/* ── 02 · What moved ─────────────────────────────────────────────────────────────────────────────────────────────── */
PRS_EX.push({ id: 'since', name: 'What moved', key: 'since', need: [], cust: true, drill: ['overview', null],
  build(M, X) {
    const s = M.since, has = X.has, day = prsDay(s.since), esc = s.esc ? `; ${prsPl(s.esc, 'escalation')} ${s.esc === 1 ? 'is' : 'are'} open` : '';
    const quiet = !s.opened && !s.closed, cust = X.aud === 'customer', mv = quiet && has.bk && !cust && s.moved ? `; ${prsPl(s.moved, 'deal')} changed stage` : '';
    const claim = (quiet ? `No case was opened or closed since ${day}` + mv : `${prsPl(s.opened, 'case')} opened and ${prsN(s.closed)} closed since ${day}`) + esc + '.';
    const W = 1200, H = 536, nd = s.days.length, col = W / nd, mu = Math.max(1, ...s.days.map(d => d.o)), md = Math.max(1, ...s.days.map(d => d.c));
    /* one pitch for both stacks, as large as the height allows; the axis sits where the opened stack clears the top and the closed stack clears the day labels */
    const lab = H - 46 - 17, room = lab - 8 - 8, pitch = Math.max(8, Math.min(27, Math.floor((room - 27) / (mu + md - 1)))), r = Math.max(3, Math.min(10.5, pitch / 2 - 2.5));
    const upX = 16 + (mu - 1) * pitch + r, dnX = 16 + (md - 1) * pitch + r, ax = Math.round((8 + upX + (lab - 8 - dnX)) / 2);
    const svg = prsSvg('svg', { class: 'prs-svg prs-days', viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img', 'aria-label': `Cases opened and closed each day since ${day}` });
    svg.append(prsSvg('line', { x1: 0, x2: W, y1: ax, y2: ax, class: 'prs-axis' }));
    s.days.forEach((d, i) => {
      const cx = col * i + col / 2, g = prsSvg('g', { class: 'prs-day', 'data-g': 'd' + i }), today = i === nd - 1;
      g.append(prsSvg('title', null, [document.createTextNode(`${prsDay(d.day)}: ${d.o} opened, ${d.c} closed`)]));
      for (let j = 0; j < d.o; j++) g.append(prsSvg('circle', { cx, cy: ax - 16 - j * pitch, r, class: 'prs-dot-o', style: `--dd:${i * 70 + j * 22}ms` }));
      for (let j = 0; j < d.c; j++) g.append(prsSvg('circle', { cx, cy: ax + 16 + j * pitch, r, class: 'prs-dot-c', style: `--dd:${i * 70 + j * 22 + 120}ms` }));
      if (quiet) g.append(prsSvg('circle', { cx, cy: ax, r: 5, class: 'prs-dot-n' }));
      const t = prsSvg('text', { x: cx, y: H - 46, 'text-anchor': 'middle', class: 'prs-tx' + (today ? ' prs-tx-now' : '') }, [document.createTextNode(prsDay(d.day))]);
      g.append(t);
      if (today) { g.append(prsSvg('text', { x: cx, y: H - 22, 'text-anchor': 'middle', class: 'prs-tx prs-tx-now' }, [document.createTextNode('TODAY')])); g.append(prsSvg('line', { x1: cx, x2: cx, y1: H - 40 - 22 - 14, y2: H - 40 - 22 - 4, class: 'prs-now-tick' })); }
      svg.append(g);
    });
    if (quiet) svg.append(prsSvg('text', { x: W / 2, y: ax - 74, 'text-anchor': 'middle', class: 'prs-tx-q' }, [document.createTextNode('No case was opened or closed on any of these days')]));
    const ev = prsE('div', 'prs-ev-in', [quiet ? null : prsKey([{ c: PRS_C.ink3, l: 'Opened', t: prsN(s.opened) }, { c: PRS_C.good, l: 'Closed', t: prsN(s.closed) }, { c: 'transparent', l: 'one mark a case' }]), svg]);
    const o = M.svc && M.svc.esc[0];
    return { claim, sub: quiet ? 'The case book from the last review to today, one mark a day.' : 'Cases by the day they were opened and the day they were closed, from the last review to today.', ev,
      facts: prsFacts([
        s.esc ? { k: 'Escalations open', v: prsN(s.esc), to: s.esc, f: 'int', d: o ? `the oldest has been open ${prsPl(o.days, 'day')}` : null } : null,
        s.lapsed ? { k: 'Support lapsed', v: prsN(s.lapsed), to: s.lapsed, f: 'int', d: `${s.lapsed === 1 ? 'array' : 'arrays'} whose support ended since ${day}` } : null,
        s.ren90 ? { k: 'Contracts renewing', v: prsN(s.ren90), to: s.ren90, f: 'int', d: 'inside the next 90 days' } : null,
        has.bk && s.moved ? { k: 'Deals moved', v: prsN(s.moved), to: s.moved, f: 'int', d: 'a stage changed', int: true } : null,
        s.talks ? { k: 'Conversations', v: prsN(s.talks), to: s.talks, f: 'int', d: 'logged', int: true } : null], X),
      src: 'Cases, escalations, systems, opportunities and interactions registers',
      notes: { read: 'Cases opened and closed by day, the escalations open now, arrays whose support ended in the window and contracts that renew in the next 90 days. The window runs from ' + day + ' to today, the Overview’s own.',
        leaves: 'Deals moved is left off for a profile without bookings and pipeline; deals moved and conversations are left off a customer view.', from: 'Overview › since ' + s.since } };
  } });

/* ── 03 · Health ─────────────────────────────────────────────────────────────────────────────────────────────────── */
PRS_EX.push({ id: 'health', name: 'Account health', key: 'health', need: [], cust: false, drill: ['overview', null],
  build(M, X) {
    const h = M.health, has = X.has, f0 = h.first, y1 = h.yr, ONE = { financial: 'Financial', commercial: 'Commercial', adoption: 'Adoption', service: 'Service', experience: 'Experience', relationship: 'Relationship' };
    const dirn = f0 && f0.score != null && Math.round(f0.score) !== h.score ? (h.score < Math.round(f0.score) ? 'down' : 'up') : null;
    const claim = `Account health is ${h.score}` + (dirn ? `, ${dirn} from ${Math.round(f0.score)} in ${prsMon(f0.asOf)}` : '') + (h.pct != null ? `, and sits at the ${prsOrd(h.pct)} percentile of ${h.of} accounts` : '') + '.';
    /* the book: every other account on one scale; a dot each, stacked where they meet; this account marked at its figure */
    const W = 560, pad = 16, rr = 6.4, xs = v => pad + (v / 100) * (W - 2 * pad);
    /* the dots first, measured from the axis, so the marker can stand above the tallest stack whatever the book looks like */
    const rel = [];
    h.book.slice().sort((a, b) => a - b).forEach(v => {
      const x = xs(v); let y = -rr;
      while (rel.some(q => (q.x - x) ** 2 + (q.y - y) ** 2 < (2 * rr + 1.4) ** 2)) y -= 1.5;
      rel.push({ x, y, v });
    });
    const rise = Math.max(110, -Math.min(-rr, ...rel.map(q => q.y)) + rr + 12), ax = rise + 58, HH = ax + 54;
    const sw = prsSvg('svg', { class: 'prs-svg', viewBox: `0 0 ${W} ${HH}`, width: W, height: HH, role: 'img', 'aria-label': `The ${h.of} accounts by health, this one at ${h.score}` });
    [55, 70].forEach(v => sw.append(prsSvg('line', { x1: xs(v), x2: xs(v), y1: ax - rise, y2: ax + 8, class: 'prs-thr' })));
    sw.append(prsSvg('line', { x1: pad, x2: W - pad, y1: ax + 8, y2: ax + 8, class: 'prs-axis' }));
    [0, 25, 50, 75, 100].forEach(v => sw.append(prsSvg('text', { x: xs(v), y: ax + 30, 'text-anchor': 'middle', class: 'prs-tx' }, [document.createTextNode(String(v))])));
    rel.forEach(q => sw.append(prsSvg('circle', { cx: q.x, cy: ax + q.y, r: rr, fill: prsTone(q.v), class: 'prs-sw', style: `--dd:${Math.round(q.x / W * 900)}ms` })));
    const mx = xs(h.score), top = ax - rise;
    sw.append(prsSvg('line', { x1: mx, x2: mx, y1: top - 10, y2: ax + 8, class: 'prs-me' }));
    sw.append(prsSvg('path', { d: `M${mx - 7} ${top - 24} L${mx + 7} ${top - 24} L${mx} ${top - 12} Z`, class: 'prs-me-t' }));
    sw.append(prsSvg('text', { x: Math.min(W - 10, Math.max(10, mx)), y: top - 34, 'text-anchor': mx > W - 90 ? 'end' : mx < 90 ? 'start' : 'middle', class: 'prs-tx prs-tx-now' }, [document.createTextNode(M.name.split(' ')[0].toUpperCase() + ' · ' + h.score)]));
    const hero = prsE('div', 'prs-h-hero prs-r', [prsC(prsE('b', null, String(h.score)), h.score, 'int'), prsE('span', null, [`of 100 · ${h.evaluable} checks`, h.fails ? ` · ${h.fails} fail` : ''])], { style: '--i:2' });
    const dims = prsE('div', 'prs-dims', h.dims.map((d, i) => {
      const locked = !has.bk && (d.k === 'financial' || d.k === 'commercial');
      if (d.s == null) return null;
      const t = prsE('span', 'prs-dim-t' + (locked ? ' prs-dim-x' : ''), locked ? null : [prsE('i', null, null, { style: `left:${d.s}%;background:${prsTone(d.s)}` })], { style: `--v:${d.s}%;--c:${prsTone(d.s)};--i:${i}` });
      return prsE('div', 'prs-dim prs-r', [prsE('span', 'prs-dim-k', ONE[d.k] || d.k), t, locked ? prsLock('Outside your profile') : prsE('b', 'prs-dim-v', String(d.s)),
        locked ? null : prsE('small', null, d.fails.length ? `${d.fails.length} of ${d.n} checks fail` : d.n ? `${d.n} checks pass` : '')], { style: '--i:' + (i + 3) });
    }));
    const ev = prsE('div', 'prs-h-grid', [prsE('div', 'prs-h-l', [hero, prsE('div', 'prs-r', [prsE('p', 'prs-cap', 'Where it sits among the book'), sw, prsKey([{ c: PRS_C.good, l: '70 and over' }, { c: PRS_C.warn, l: '55 to 69' }, { c: PRS_C.bad, l: 'under 55' }])], { style: '--i:3' })]), dims]);
    const mon = p => (p ? prsMon(p.asOf) : '');
    return { claim, sub: 'Six dimensions, each the share of its checks that pass; the score is their composite.', ev,
      facts: prsFacts([
        y1 && y1.score != null ? { k: 'A year ago', v: String(Math.round(y1.score)), to: Math.round(y1.score), f: 'int', d: mon(y1) } : null,
        f0 && f0.score != null && f0 !== y1 ? { k: mon(f0), v: String(Math.round(f0.score)), to: Math.round(f0.score), f: 'int', d: `${h.months - 1} months back, the start of the history` } : null,
        h.pct != null ? { k: 'Percentile', v: prsOrd(h.pct), d: `${prsN(h.book.filter(x => x < h.score).length)} of ${h.of} accounts score lower` } : null,
        { k: 'Checks failing', v: `${h.fails} of ${h.evaluable}`, d: 'across the six dimensions' }], X),
      src: 'Account health, the Overview’s own model',
      notes: { read: 'The composite and its six dimensions as the Overview scores them, the account against every other operating account, and the score on two earlier dates.',
        leaves: 'No verdict and no suggested action: the score and the checks that fail. ' + (has.bk ? '' : 'Financial and commercial are left off a profile without bookings and pipeline; the composite still includes them, and the RBAC track decides whether it should.'), from: 'Overview › Account health' } };
  } });

/* ── 04 · Bookings ───────────────────────────────────────────────────────────────────────────────────────────────── */
PRS_EX.push({ id: 'bk', name: 'Bookings', key: 'bk', need: ['bk'], cust: true, drill: ['revenue', 'Bookings'],
  build(M, X) {
    const b = M.bk, has = X.has, top = b.mix[0], chg = b.pv > 0 ? (b.v - b.pv) / b.pv : null, mx = Math.max(b.v, b.pv, 1);
    const claim = `Net bookings were ${prsM(b.v)} over the last 12 months` + (b.pv > 0 ? `, against ${prsM(b.pv)} in the 12 before` : '') + '.';
    const sub = prsPl(b.n, 'booking') + (b.pn ? `, against ${prsN(b.pn)}` : '') + (top ? `; ${prsPlN(top.k)} was ${prsP(top.v / b.v)} of the money` : '') + '.';
    const parts = (mix, tot) => mix.map(x => ({ k: x.k, v: x.v, c: prsPlC(x.k), t: prsM(x.v), l: prsPlN(x.k), s: prsP(x.v / tot) }));
    const keys = b.mix.map(x => { const p = (b.pmix.find(y => y.k === x.k) || { v: 0 }).v, d = x.v - p;
      return { k: x.k, c: prsPlC(x.k), l: prsPlN(x.k), t: prsM(x.v) + (b.pv > 0 ? ' · ' + (d >= 0 ? '+' : '−') + prsM(Math.abs(d)) : '') }; });
    const ev = prsE('div', 'prs-ev-in', [
      prsRow('Last 12 months', prsBand(parts(b.mix, b.v), { w: b.v / mx, min: .07, key: false }), prsM(b.v)),
      b.pv > 0 ? prsRow('The 12 before', prsBand(parts(b.pmix, b.pv), { w: b.pv / mx, min: .07, key: false }), prsM(b.pv)) : null,
      prsE('div', 'prs-r', prsKey(keys), { style: '--i:5' })]);
    return { claim, sub, ev,
      facts: prsFacts([
        chg != null ? { k: 'Against the 12 before', v: (chg >= 0 ? '+' : '−') + Math.abs(chg * 100).toFixed(1) + '%', d: (b.v >= b.pv ? '+' : '−') + prsM(Math.abs(b.v - b.pv)) } : null,
        { k: 'Bookings', v: prsN(b.n), to: b.n, f: 'int', d: b.pn ? `against ${prsN(b.pn)}` : null },
        { k: 'Average booking', v: prsM(b.v / b.n), d: 'net' },
        b.big ? { k: 'Largest booking', v: prsM(b.big.v), d: prsDay(b.big.day, true) } : null,
        has.px && b.med != null ? { k: 'Median discount', v: b.med.toFixed(1) + '%', d: 'off list, across the 12 months', int: true } : null], X),
      src: 'Bookings register, thinned to the Deals tab’s quarters as the Bookings tab shows it',
      notes: { read: 'Net bookings in the last 12 months and the 12 before, split by product line as the Bookings tab reports it. The bands share one scale, so their lengths compare.',
        leaves: 'Discount is left off a profile without it and off a customer view. Pipeline, forecast and margin are on their own slides.', from: 'Financials › Bookings' } };
  } });

/* ── 05 · Open pipeline ──────────────────────────────────────────────────────────────────────────────────────────── */
PRS_EX.push({ id: 'pipe', name: 'Open pipeline', key: 'pipe', need: ['bk'], alt: ['ren'], cust: false, drill: ['deals', 'Pipeline'], partOk: M => !!(M.pipe && M.pipe.rsh && M.pipe.rsh.n > 0),
  build(M, X) {
    const p = M.pipe, part = X.form === 'part', fyn = 'FY' + String(p.fy % 100).padStart(2, '0'), few = p.few, tot = p.v, nx = p.next;
    const cnt = (n) => `${prsN(n)} of ${prsPl(p.n, 'deal')}`, sh = (share, n) => (few ? cnt(n) : prsP(share));
    const ledger = (list, cap) => prsE('div', 'prs-led prs-r', [prsE('p', 'prs-cap', cap)].concat(list.map(d => prsE('div', 'prs-led-r', [
      prsE('b', null, [d.n, d.kind ? prsE('i', null, d.kind) : null]), prsE('span', 'prs-pips',[1, 2, 3, 4, 5, 6].map(i => prsE('i', i <= d.sg ? 'on' : null))), prsE('span', null, d.st),
      prsE('em', null, prsM(d.v)), prsE('span', null, prsDay(d.cl, true)), prsE('u', d.warn ? 'prs-flag' : 'prs-flag-n', null, d.warn ? { title: 'A warning flag is raised' } : null)]))), { style: '--i:6' });
    if (part) {
      const rs = p.rsh, claim = `Renewals are ${prsM(p.ren)} of the open pipeline across ${prsPl(rs.n, 'deal')}` + (nx ? `; the next closes ${prsDay(nx.cl)}` : '') + '.';
      const ev = prsE('div', 'prs-ev-in', [prsE('div', 'prs-h-hero prs-r', [prsC(prsE('b', null, prsM(p.ren)), p.ren, 'money'), prsE('span', null, `open renewals · ${prsPl(rs.n, 'deal')}`)], { style: '--i:2' }), ledger(p.rdeals, 'Open renewals, by close date')]);
      return { claim, sub: 'The renewals slice of the open pipeline; new business and expansion are outside this profile.', ev,
        facts: prsFacts([nx ? { k: 'Next renewal to close', v: prsM(nx.v), d: nx.n + ' · ' + prsDay(nx.cl, true) } : null, { k: 'Renewal share', v: sh(rs.share, rs.n), d: prsM(rs.v) + ' of ' + prsM(tot) }], X),
        src: 'Opportunities register, renewals only',
        notes: { read: 'The open renewals and when each closes.', leaves: 'New business, expansion, stage quality and conversion: outside a profile that has renewals only.', from: 'Deals › Pipeline' } };
    }
    if (p.n <= 3) {   /* a handful of deals: the three cuts would be the same bar three times, so the deals themselves are the evidence */
      const rt0 = p.ratio ? (p.ratio < 1 ? `${Math.round(p.ratio * 100)}% of where ${fyn} started` : `${p.ratio.toFixed(1)} times where ${fyn} started`) : '';
      const ev = prsE('div', 'prs-ev-in', [prsE('div', 'prs-h-hero prs-r', [prsC(prsE('b', null, prsM(tot)), tot, 'money'), prsE('span', null, `open pipeline · ${prsPl(p.n, 'deal')}`)], { style: '--i:2' }), ledger(p.deals, p.n === 1 ? 'The open deal' : 'The open deals')]);
      const cv0 = p.conv;
      return { claim: `Open pipeline is ${prsM(tot)} across ${prsPl(p.n, 'deal')}` + (rt0 ? ', ' + rt0 : '') + '.', sub: 'Each open deal with its stage and close date; a dot marks a warning flag.', ev,
        facts: prsFacts([
          p.start ? { k: `Start of ${fyn}`, v: prsM(p.start), to: p.start, f: 'money', d: 'open pipeline when the year began' } : null,
          cv0 && cv0.n ? { k: 'Conversion', v: cv0.n < 5 ? `${cv0.nWon} of ${cv0.n}` : prsP(cv0.share), d: `${prsN(cv0.nWon)} of ${prsN(cv0.n)} deals won · ${prsM(cv0.won)}` } : null,
          p.rsh.n ? { k: 'Renewal share', v: sh(p.rsh.share, p.rsh.n), d: prsM(p.rsh.v) + ' across ' + prsPl(p.rsh.n, 'deal') } : null,
          nx ? { k: 'Next renewal to close', v: prsM(nx.v), d: nx.n + ' · ' + prsDay(nx.cl, true) } : null], X),
        src: 'Opportunities register, the Deals tab’s own model',
        notes: { read: 'The open deals as the Deals tab counts them, each with its stage and close date. With three or fewer, a cut by kind, stage and flag would repeat the same bar, so the deals are listed.',
          leaves: 'Forecast calls, discount and margin. A customer does not see the pipeline.', from: 'Deals › Pipeline' } };
    }
    const adv = p.adv, q = p.qual, rtx = p.ratio ? (p.ratio < 1 ? `${Math.round(p.ratio * 100)}% of where ${fyn} started` : `${p.ratio.toFixed(1)} times where ${fyn} started`) : '';
    const claim = `Open pipeline is ${prsM(tot)} across ${prsPl(p.n, 'deal')}` + (rtx ? ', ' + rtx : '') + '.';
    const B = (k, a, b) => prsRow(k, prsBand([a, b], { min: .06, cls: 'prs-band-s' }));
    const ev = prsE('div', 'prs-ev-in prs-tight', [
      B('Growth and renewal', { k: 'g', v: p.growth, c: PRS_C.blue, t: prsM(p.growth), l: 'Growth', s: sh(p.growth / tot, p.n - p.rsh.n) }, { k: 'r', v: p.ren, c: PRS_C.lblue, t: prsM(p.ren), l: 'Renewal', s: sh(p.ren / tot, p.rsh.n) }),
      B('Stage', { k: 'a', v: adv.v, c: PRS_C.blue, t: prsM(adv.v), l: 'Advanced, negotiating on', s: sh(adv.share, adv.n) }, { k: 'e', v: tot - adv.v, c: PRS_C.lblue, t: prsM(tot - adv.v), l: 'Earlier stages', s: sh(1 - adv.share, p.n - adv.n) }),
      B('Quality', { k: 'q', v: q.v, c: PRS_C.blue, t: prsM(q.v), l: 'No warning flag', s: sh(q.share, q.n) }, { k: 'f', v: q.flaggedV, c: PRS_C.warn, t: prsM(q.flaggedV), l: 'Flagged', s: sh(1 - q.share, q.flagged) }),
      p.deals.length ? ledger(p.deals.slice(0, 3), 'Largest open deals') : null]);
    const cv = p.conv;
    return { claim, sub: 'One pipeline cut three ways: by kind, by stage and by whether a warning flag is raised.', ev,
      facts: prsFacts([
        p.start ? { k: `Start of ${fyn}`, v: prsM(p.start), to: p.start, f: 'money', d: 'open pipeline when the year began' } : null,
        cv && cv.n ? { k: 'Conversion', v: cv.n < 5 ? `${cv.nWon} of ${cv.n}` : prsP(cv.share), d: `${prsN(cv.nWon)} of ${prsN(cv.n)} deals won · ${prsM(cv.won)}` } : null,
        p.rsh.n ? { k: 'Renewal share', v: sh(p.rsh.share, p.rsh.n), d: prsM(p.rsh.v) + ' across ' + prsPl(p.rsh.n, 'deal') } : null,
        nx ? { k: 'Next renewal to close', v: prsM(nx.v), d: nx.n + ' · ' + prsDay(nx.cl, true) } : null], X),
      src: 'Opportunities register, the Deals tab’s own model',
      notes: { read: 'The open pipeline as the Deals tab counts it, cut by kind, by stage (negotiating on is advanced) and by warning flags (pushed, stalled, past due), and the three largest deals.',
        leaves: 'Forecast calls, discount and margin. A profile with renewals only sees the renewals slice; a customer does not see the pipeline.', from: 'Deals › Pipeline' } };
  } });

/* ── 06 · Lifetime value ─────────────────────────────────────────────────────────────────────────────────────────── */
PRS_EX.push({ id: 'ltv', name: 'Lifetime value', key: 'ltv', need: ['mg'], cust: false, drill: ['revenue', 'CLV'],
  build(M, X) {
    const v = M.ltv, rev = v.revenue || 1, S = x => prsP(x / rev), rt = v.rates || {};
    const claim = `Modelled lifetime value is ${prsM(v.total)} net of cost, ${v.rank === 1 ? 'the highest' : 'the ' + prsOrd(v.rank) + ' highest'} of ${v.of} accounts.`;
    const rev3 = prsBand([{ k: 'r', v: v.realised, c: PRS_C.cyan, t: prsM(v.realised), l: 'Realised', s: S(v.realised) }, { k: 'c', v: v.contracted, c: PRS_C.blue, t: prsM(v.contracted), l: 'Contracted', s: S(v.contracted) },
      { k: 'x', v: v.expected, c: 'rgba(45,42,39,.04)', ink: PRS_C.ink, dash: true, t: prsM(v.expected), l: 'Expected', s: S(v.expected) }], { min: .06 });
    const net5 = prsBand([{ k: 'n', v: v.total, c: PRS_C.mark, t: prsM(v.total), l: 'Net', s: S(v.total) }, { k: 'g', v: v.cogs, c: PRS_C.ash, t: prsM(v.cogs), l: 'Cost to deliver', s: S(v.cogs) },
      { k: 'a', v: v.cac, c: PRS_C.ash2, t: prsM(v.cac), l: 'Cost to win', s: S(v.cac) }, { k: 'k', v: v.crc, c: PRS_C.ash, t: prsM(v.crc), l: 'Cost to keep', s: S(v.crc) },
      { k: 'o', v: v.oh, c: PRS_C.ash2, t: prsM(v.oh), l: 'Overhead', s: S(v.oh) }], { min: .05 });
    const rl = [rt.gm != null ? `gross margin ${rt.gm}%` : null, rt.acq != null ? `acquisition ${rt.acq}%` : null, rt.ret != null ? `retention ${rt.ret}%` : null, rt.oh != null ? `overhead ${rt.oh}%` : null].filter(Boolean);
    const ev = prsE('div', 'prs-ev-in', [prsRow('Revenue', rev3, prsM(v.revenue)), prsRow('What is left of it', net5), prsE('p', 'prs-cap prs-r', 'Costs are modelled, not booked' + (rl.length ? ': ' + rl.join(' · ') : ''), { style: '--i:5' })]);
    return { claim, sub: 'Revenue already booked, contracted and expected, less what the model says it costs to deliver, win, keep and run.', ev,
      facts: prsFacts([
        v.pb ? { k: 'Paid back', v: String(v.pb), d: 'the year cumulative net turned positive' } : null,
        v.renRate != null ? { k: 'Renewal rate, modelled', v: prsP(v.renRate), d: 'arrays still in support, held between 30% and 95%' } : null,
        v.winRate != null ? { k: 'Win rate', v: prsP(v.winRate), d: `${prsN(v.winN)} decided deals` } : null], X),
      src: 'Overview lifetime value, a model: rates are inputs, not register data',
      notes: { read: 'The Overview’s lifetime value: revenue realised, contracted and expected, then the four modelled costs, and its rank among operating accounts.',
        leaves: 'Not shown to a profile without margin-derived value or to a customer: the figure is scaled by margin, so it inherits the margin restriction.', from: 'Financials › CLV' } };
  } });

/* ── 07 · Installed base ─────────────────────────────────────────────────────────────────────────────────────────── */
PRS_EX.push({ id: 'fleet', name: 'Installed base', key: 'fleet', need: ['ib'], cust: true, drill: ['install-base', 'Fleet'],
  build(M, X) {
    const f = M.fleet, by = f.by, ok = by.ok || 0, eol = by.eol || 0, lap = by.lapsed || 0;
    const ST = typeof R3FL_ST !== 'undefined' ? R3FL_ST : [{ k: 'ok', l: 'In support', c: PRS_C.good }, { k: 'eol', l: 'End of life by FY28', c: PRS_C.warn }, { k: 'lapsed', l: 'Support lapsed', c: PRS_C.bad }];
    const col = { ok: 'rgba(55,154,139,.6)', eol: PRS_C.warn, lapsed: PRS_C.bad };
    const cp = [`${prsN(ok)} in support`, eol ? `${prsN(eol)} ${eol === 1 ? 'reaches' : 'reach'} end of life by FY28` : null, lap ? `${prsN(lap)} ${lap === 1 ? 'has' : 'have'} support lapsed` : null].filter(Boolean);
    const claim = ok === f.n ? (f.n === 1 ? 'The one array is in support.' : `All ${prsN(f.n)} arrays are in support.`) : `${prsPl(f.n, 'array')}: ${prsList(cp)}.`;
    const { gap, size, cols, w: fw } = prsPack(f.n, 1190, 505, 8, 46, .24), compact = fw < 720;
    const field = prsField(f.order.map(k => ({ g: k, c: col[k] || col.ok })), { cols, size, gap, r: Math.max(1.5, size * .24), dly: 7, groups: ['ok', 'eol', 'lapsed'], label: `${f.n} arrays by support status` });
    const keys = ST.map(s => ({ k: s.k, c: s.k === 'ok' ? col.ok : s.c, l: s.l, t: prsN(by[s.k] || 0) + ' · ' + prsP((by[s.k] || 0) / f.n) }));
    const fld = prsE('div', 'prs-fld prs-r', field, { style: '--i:2' }), kk = prsE('div', 'prs-r' + (compact ? ' prs-keyv' : ''), prsKey(keys), { style: '--i:5' });
    const ev = prsE('div', 'prs-ev-in' + (compact ? ' prs-ev-row' : ''), [fld, kk]);
    return { claim, sub: 'One mark an array. Pointing at a status in the key isolates it.', ev,
      facts: prsFacts([
        f.med != null ? { k: 'Median age', v: f.med.toFixed(1) + ' years', d: f.max != null ? `the oldest is ${f.max.toFixed(1)} years` : null } : null,
        { k: 'Support lapsed', v: prsN(lap), to: lap, f: 'int', d: prsP(lap / f.n) + ' of the installed base' },
        { k: 'End of life by FY28', v: prsN(eol), to: eol, f: 'int', d: prsP(eol / f.n) + ' of the installed base' },
        f.dark ? { k: 'Not phoning home', v: prsN(f.dark), to: f.dark, f: 'int', d: 'not reporting to Pure1' } : null], X),
      src: 'Systems register, the Fleet tab’s own status for each array',
      notes: { read: 'Every installed array with its support status: support lapsed, end of life by FY28, or in support. Lapsed outranks end of life when an array is both.', leaves: 'Capacity, model mix and renewals are on their own pages.', from: 'Install base › Fleet' } };
  } });

/* ── 08 · Reliability ────────────────────────────────────────────────────────────────────────────────────────────── */
PRS_EX.push({ id: 'rel', name: 'Reliability', key: 'rel', need: ['ib'], cust: true, drill: ['install-base', 'Reliability'],
  build(M, X) {
    const R = M.rel, p = R.sub || R.own, subs = !!R.sub, noun = subs ? 'license' : 'array';
    const LAB = subs ? { kept: 'Kept every promise', close: 'Kept, but came close', unk: 'Unknown, not reporting', miss: 'Missed at least one' }
      : { kept: 'No disruption', close: 'No disruption, a close call', unk: 'Not reporting', miss: 'Felt a disruption' };
    const U = p.U, kp = p.kept, ms = p.miss;
    const claim = subs
      ? (U === 1 ? `The one subscription license ${kp ? 'kept every promise' : ms ? 'missed at least one' : 'cannot be measured'}.`
        : ms === 0 && kp === U ? `All ${prsN(U)} subscription licenses kept every promise.`
        : `${prsN(kp)} of ${prsN(U)} subscription licenses kept every promise; ${prsN(ms)} missed at least one.`)
      : (U === 1 ? `The one array ${kp ? 'had no disruption' : ms ? 'felt a disruption' : 'is not reporting'} over the last 12 months.`
        : ms === 0 && kp === U ? `All ${prsN(U)} arrays had no disruption over the last 12 months.`
        : `${prsN(kp)} of ${prsN(U)} arrays had no disruption over the last 12 months; ${prsN(ms)} felt one.`);
    const ORD = ['kept', 'close', 'unk', 'miss'], col = { kept: PRS_C.good, close: PRS_C.good, unk: PRS_C.slate, miss: PRS_C.bad };
    const cells = ORD.flatMap(g => p.units.filter(u => u === g).map(() => ({ g, c: col[g], ring: g === 'close' ? PRS_C.warn : null })));
    const { gap, size, cols, w: fw } = prsPack(p.U, 1190, R.sub && R.own ? 350 : 490, 14, 64, .32), compact = fw < 720;
    const field = prsField(cells, { cols, size, gap, r: size / 2, dly: 6, groups: ORD, label: `${p.U} ${noun}s by their record over the last 12 months` });
    const keys = ORD.filter(g => p[g === 'kept' ? 'kept' : g] != null && (g === 'kept' ? p.kept - p.close : p[g]) > 0).map(g => { const n = g === 'kept' ? p.kept - p.close : p[g];
      return { k: g, c: col[g], l: LAB[g], t: prsN(n) }; });
    const o = R.sub && R.own ? R.own : null, ob = o ? prsBand([{ k: 'kept', v: o.kept, c: PRS_C.good, t: prsN(o.kept), l: 'No disruption', s: prsP(o.kept / o.U) },
      { k: 'miss', v: o.miss, c: PRS_C.bad, t: prsN(o.miss), l: 'Felt a disruption', s: prsP(o.miss / o.U) }, { k: 'unk', v: o.unk, c: PRS_C.slate, t: prsN(o.unk), l: 'Not reporting' }], { min: .06, cls: 'prs-band-s' }) : null;
    const fld = prsE('div', 'prs-fld prs-r', field, { style: '--i:2' }), kk = prsE('div', 'prs-r' + (compact ? ' prs-keyv' : ''), prsKey(keys), { style: '--i:4' }), orow = o ? prsRow(`Owned fleet · ${prsPl(o.U, 'array')}`, ob) : null;
    const ev = prsE('div', 'prs-ev-in', compact ? [prsE('div', 'prs-ev-row', [fld, kk]), orow] : [fld, kk, orow]);
    return { claim, sub: subs ? 'Over the last 12 months, one mark a license. A ring marks a license that kept every promise but came close to missing one.' : 'One mark an array. A ring marks an array that came close to a disruption.', ev,
      facts: prsFacts([
        { k: 'Uptime', v: p.upS, d: `${p.nines.toFixed(1)} nines` + (subs ? ' · the promise is six (99.9999%)' : '') },
        { k: 'Minutes lost', v: prsN(p.lost), to: p.lost, f: 'int', d: `${prsPl(p.hit, 'array')} lost time to outages and disruptive upgrades` },
        { k: 'On end-of-life Purity', v: prsN(p.pur), to: p.pur, f: 'int', d: `of ${prsPl(p.N, 'array')}` },
        p.smOff ? { k: 'SafeMode off', v: prsN(p.smOff), to: p.smOff, f: 'int', d: `of ${prsPl(p.N, 'array')}` } : null,
        p.dark ? { k: 'Not phoning home', v: prsN(p.dark), to: p.dark, f: 'int', d: 'not reporting to Pure1' } : null], X),
      src: 'Cases, outages and upgrades registers, the Reliability tab’s own units',
      notes: { read: subs ? 'For each subscription license, whether the SLA clauses (uptime, performance, buffer capacity, energy efficiency) held in every one of the last 12 months, and the uptime and minutes lost across its arrays. The owned fleet is one band beneath.'
        : 'For each owned array, whether the customer felt a disruption (a Sev 1 case, an outage or a disruptive upgrade) in the last 12 months.',
        leaves: 'Energy efficiency is modelled (KI-70). The register has no flag for sites that are dark on purpose, and cannot separate routine controller handoffs from outages.', from: 'Install base › Reliability' } };
  } });

/* ── 09 · Service ────────────────────────────────────────────────────────────────────────────────────────────────── */
PRS_EX.push({ id: 'svc', name: 'Service', key: 'svc', need: ['sv'], cust: true, drill: ['service', null],
  build(M, X) {
    const v = M.svc, cust = X.aud === 'customer', E = v.esc, n = E.length, old = E[0];
    const claim = n ? `${prsPl(n, 'escalation')} ${n === 1 ? 'is' : 'are'} open; ${n === 1 ? 'it has' : 'the oldest has'} been open ${prsPl(old.days, 'day')}.` : 'No escalation is open' + (v.sev1 ? `; ${prsPl(v.sev1, 'Sev 1 case')} ${v.sev1 === 1 ? 'is' : 'are'} open` : '') + '.';
    const LV = { Executive: PRS_C.bad, 'Level 2': PRS_C.warn, 'Level 1': PRS_C.slate }, mxd = Math.max(120, Math.ceil((old ? old.days : 0) / 100) * 100), SHOW = 12, show = E.slice(0, SHOW);
    const ticks = []; for (let d = 0; d <= mxd; d += mxd > 300 ? 100 : 50) ticks.push(d);
    const rows = show.map((e, i) => { const x = Math.min(100, e.days / mxd * 100), c = LV[e.lv] || PRS_C.slate;
      return prsE('div', 'prs-esc prs-r' + (cust ? ' prs-esc-c' : ''), [prsE('span', 'prs-pill', e.lv || 'Open', { style: `--c:${c}` }), cust ? null : prsE('span', 'prs-esc-s', e.s || ''),
        prsE('span', 'prs-esc-t', [prsE('i', null, null, { style: `left:${x}%;background:${c}` }), prsE('b', x > 88 ? 'prs-l' : null, `${prsN(e.days)} d`, { style: `left:${x}%` })], { style: `--v:${x}%;--c:${c}` })], { style: '--i:' + (i + 2) }); });
    const ax = prsE('div', 'prs-esc-ax' + (cust ? ' prs-esc-c' : ''), [prsE('span'), cust ? null : prsE('span'), prsE('span', 'prs-esc-a', ticks.map(d => prsE('i', null, String(d), { style: `left:${d / mxd * 100}%` })))]);
    const ev = prsE('div', 'prs-ev-in prs-esc-box', [prsKey(Object.keys(LV).map(k => ({ c: LV[k], l: k, t: prsN(E.filter(e => e.lv === k).length) })).filter(i => i.t !== '0').concat([{ c: 'transparent', l: 'days open' }])), prsE('div', 'prs-escs', rows), ax,
      n > SHOW ? prsE('p', 'prs-cap prs-r', `and ${prsN(n - SHOW)} more, newer than these`, { style: '--i:15' }) : null]);
    return { claim, sub: 'Every open escalation, placed by how many days it has been open and coloured by its level.', ev,
      facts: prsFacts([
        v.sev1 ? { k: 'Sev 1 cases open', v: prsN(v.sev1), to: v.sev1, f: 'int', d: 'right now' } : null,
        { k: 'Open cases', v: prsN(v.open), to: v.open, f: 'int', d: `of ${prsN(v.cases)} on record, all severities` },
        n ? { k: n === 1 ? 'The escalation' : 'Oldest escalation', v: prsPl(old.days, 'day'), d: old.lv || null } : null,
        v.total ? { k: 'Escalations on record', v: prsN(v.total), d: `${prsN(n)} open now` } : null], X),
      src: 'Escalations and cases registers',
      notes: { read: 'The open escalations as the Service page lists them, each by the days since it opened, and the case book behind them.', leaves: 'Escalation summaries are left off a customer view. Response and resolution times are not shown: the first-response SLA reads differently on two pages (KI-81).', from: 'Service' } };
  } });

/* ── 10 · Where this review is thin ──────────────────────────────────────────────────────────────────────────────── */
PRS_EX.push({ id: 'close', name: 'Where this review is thin', fixed: true, cust: true, need: [], drill: null,
  build(M, X) {
    const cust = X.aud === 'customer', t = M.thin, rows = [];
    if (t.unkLic) rows.push([prsN(t.unkLic), `${prsPl(t.unkLic, 'subscription license')} cannot be measured: an array behind ${t.unkLic === 1 ? 'it is' : 'them is'} not reporting to Pure1.`]);
    if (t.darkSub + t.darkOwn) rows.push([prsN(t.darkSub + t.darkOwn), `arrays are not phoning home (${prsN(t.darkSub)} on subscription, ${prsN(t.darkOwn)} owned), so their health, fill and uptime go unseen.`]);
    if (M.rel && M.rel.sub) rows.push(['Modelled', 'Energy efficiency on subscription licenses is modelled: the register holds no reading of it (KI-70).']);
    if (!cust && t.mocked.length) rows.push([prsN(t.mocked.length), `registers are mocked in this prototype: ${t.mocked.map(x => String(x).replace(/_/g, ' ')).join(', ')}.`]);
    const claim = rows.length ? `${rows.length === 1 ? 'One thing limits' : prsN(rows.length) + ' things limit'} what this review can show.` : 'No gap was found in the registers this review reads.';
    const ev = prsE('div', 'prs-ev-in prs-thin', rows.map((r, i) => prsE('div', 'prs-thin-r prs-r', [prsE('b', null, r[0]), prsE('span', null, r[1])], { style: '--i:' + (i + 2) })));
    return { claim, sub: 'A review that says where it cannot see is one a room can rely on.', ev,
      facts: prsFacts([{ k: 'Registers as of', v: prsDay(M.T, true), d: M.fq || null }, { k: 'Account', v: M.name, d: M.subs ? prsPl(M.subs, 'sub-account') : null }], X),
      src: 'Sentinel registers as of ' + prsDay(M.T, true),
      notes: { read: 'What the registers cannot say about this account today, counted from the same models as the slides before it.', leaves: cust ? 'The list of mocked registers is left off a customer view.' : 'Nothing: this slide always plays.', from: 'The models behind each slide; the mocked registers are D.meta.mocked_registers' } };
  } });
