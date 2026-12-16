/* Bookings PPT candidate: the saved editorial Bookings slide (single account, full depth) set as a physical slide.
   A rounded slide box with stacked sheets behind it; a header band (Sentinel, the account, the native "Finance ›
   Bookings" crumb, the deck's progress as the band's own rule); the saved body in the saved order (title, subtitle,
   summary, figure, tiles, bands, register); a footer band (Everpure, Powered by D&A, the native source and as-of, the
   page, View drill-down through the native prsDrill). The saved slide's own nodes are moved, never rewritten. Extra
   marks are drawn only on a native base (the model's own counts, dates, rates and product-line sums) and only after the
   native text has been checked against that base. Any missing node or mismatch leaves the saved slide.
   Every other slide, thumbnail and the setup are untouched. */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const el = (t, c, k, a) => prsE(t, c, k, a);
  const sv = (t, a, k) => { const n = document.createElementNS(NS, t); if (a) for (const x in a) if (a[x] != null) n.setAttribute(x, String(a[x])); (k || []).forEach(c => { if (c != null) n.append(c instanceof Node ? c : document.createTextNode(String(c))); }); return n; };
  const active = () => document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)');
  const pad = v => String(v).padStart(2, '0');
  const r1 = v => Math.round(v * 10) / 10;
  const S = { depth: 'subtle' };   /* present-collab: Subtle only (Ankur, 5 Dec) */
  let jobs = [], kb = false, prev = null;

  /* Icons: the native family (24 grid, 1.5 stroke, round joins). Bookings' own glyph is the native PRS_PTI.bk. */
  const ICO = {
    trend: (typeof PRS_PTI !== 'undefined' && PRS_PTI.bk) || ['M3.5 16.8l5.6-5.6 4 4 7.4-7.4', 'M15.2 7.8h5.3v5.3'],
    count: ['M6 3.8h12v16.4H6z', 'M9 8.2h6', 'M9 11.6h6', 'M9 15h3.6'],
    avg: ['M4 20h16', 'M6.8 20v-5', 'M10.6 20v-9.2', 'M14.4 20v-6.6', 'M18.2 20v-3.6', 'M3.6 12.4h16.8'],
    peak: ['M4 20h16', 'M7 20v-4.4', 'M12 20V9.2', 'M17 20v-6.4', 'M9.8 5.8L12 3.6l2.2 2.2'],
    tag: ['M3.8 11.6V5.4c0-.9.7-1.6 1.6-1.6h6.2l8.6 8.6-7.8 7.8z', 'M8.2 8.2h.01'],
    arrow: ['M5 12h13', 'M13 7l5 5-5 5'] };
  const icon = (k, cls) => sv('svg', { viewBox: '0 0 24 24', class: 'bpx-icn' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true', focusable: 'false' }, (ICO[k] || ICO.trend).map(d => sv('path', { d })));
  const TILE = { 'Against the 12 before': 'trend', 'Bookings': 'count', 'Average booking': 'avg', 'Largest booking': 'peak', 'Median discount': 'tag' };
  const sr = t => el('span', 'bpx-sr', t);

  /* ── eligibility: the native single-account full-depth Bookings slide on the stage (or its print), nothing else ── */
  function eligible(s, d, X) {
    return !!(d && d.ex && d.ex.id === 'bk' && PRS.M && !PRS.M.port && PRS.M.bk && PRS.scope && PRS.scope.kind === 'acct' && d.form === 'full'
      && (!X.thumb || X.print) && prsTabAccess(X, 'bk').ok && s && s.classList.contains('unfx-bk') && s.__unfxFigure && s.__res && !s.__res.raw);
  }

  /* ── micro-visuals: each only on its own native base, after the tile's native text is checked against it ── */
  function microPair(b, f) {
    if (f.dd !== prsN(b.n) || f.sm !== 'against ' + prsN(b.pn) || !(b.n > 0) || !(b.pn >= 0)) return null;
    const m = Math.max(b.n, b.pn), W = 140;
    return sv('svg', { viewBox: `0 0 ${W} 40`, width: W, height: 40, class: 'bpx-micro bpx-micro-pair', role: 'img', 'aria-label': `${prsN(b.n)} bookings in the last 12 months against ${prsN(b.pn)} in the 12 before, on one scale` }, [
      sv('rect', { x: 0, y: 9, width: r1(W * b.n / m), height: 8, rx: 4, class: 'bpx-mp-now', 'data-bpx-v': b.n }),
      sv('rect', { x: 0, y: 23, width: r1(W * b.pn / m), height: 8, rx: 4, class: 'bpx-mp-before', 'data-bpx-v': b.pn })]);
  }
  function microWhen(b, f) {
    const big = b.big; if (!big || !big.day || f.dd !== prsM(big.v) || f.sm !== prsDay(big.day, true)) return null;
    const t = Date.parse(big.day + 'T00:00:00Z'), p = (t - b.from) / (b.to - b.from);
    if (!(p >= 0 && p <= 1)) return null;
    const W = 140, x = r1(W * p), D = v => new Date(v), mo = v => D(v).toLocaleString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }), ab = v => D(v).toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' }) + ' ’' + String(D(v).getUTCFullYear()).slice(2);
    return sv('svg', { viewBox: `0 0 ${W} 40`, width: W, height: 40, class: 'bpx-micro bpx-micro-when', role: 'img', 'aria-label': `Largest booking on ${f.sm}, within the 12 months ${mo(b.from)} to ${mo(b.to)}` }, [
      sv('path', { d: `M0 20H${W}`, class: 'bpx-mw-track' }),
      sv('path', { d: [.5, W * .25, W * .5, W * .75, W - .5].map(x0 => `M${r1(x0)} 16v8`).join(''), class: 'bpx-mw-ticks' }),
      sv('path', { d: `M0 20H${x}`, class: 'bpx-mw-run' }),
      sv('circle', { cx: x, cy: 20, r: 4.5, class: 'bpx-mw-dot', 'data-bpx-p': p.toFixed(4) }),
      sv('text', { x: 0, y: 38, class: 'bpx-mt' }, [ab(b.from)]), sv('text', { x: W, y: 38, class: 'bpx-mt', 'text-anchor': 'end' }, [ab(b.to)])]);
  }
  function microMeter(b, f) {
    const v = parseFloat(f.dd); if (b.med == null || !/%$/.test(f.dd) || !(Math.abs(v - b.med) < 1e-9) || !(v >= 0 && v <= 100)) return null;
    const W = 140, x = r1(W * v / 100);
    return sv('svg', { viewBox: `0 0 ${W} 40`, width: W, height: 40, class: 'bpx-micro bpx-micro-meter', role: 'img', 'aria-label': `Median discount ${f.dd} on a 0 to 100% scale` }, [
      sv('rect', { x: 0, y: 15, width: W, height: 8, rx: 4, class: 'bpx-mm-track' }),
      sv('rect', { x: 0, y: 15, width: x, height: 8, rx: 4, class: 'bpx-mm-fill', 'data-bpx-v': v }),
      sv('text', { x: 0, y: 38, class: 'bpx-mt' }, ['0%']), sv('text', { x: W, y: 38, class: 'bpx-mt', 'text-anchor': 'end' }, ['100%'])]);
  }

  /* ── tiles: the native facts, each given its native-style icon, hierarchy and (where real) its micro-visual ── */
  function tiles(facts, b) {
    const nodes = [...facts.querySelectorAll(':scope > .prs-fact')];
    nodes.forEach(n => {
      const dt = n.querySelector('dt'), dd = n.querySelector('dd'), sm = n.querySelector('small');
      const f = { dt: dt ? dt.textContent : '', dd: dd ? dd.textContent : '', sm: sm ? sm.textContent : '' };
      const mv = f.dt === 'Bookings' ? microPair(b, f) : f.dt === 'Largest booking' ? microWhen(b, f) : f.dt === 'Median discount' ? microMeter(b, f) : null;
      n.classList.add('bpx-tile'); if (mv) n.classList.add('bpx-has-micro');
      n.prepend(el('span', 'bpx-chip', icon(TILE[f.dt] || 'trend'), { 'aria-hidden': 'true' }));
      if (mv) n.append(el('span', 'bpx-tile-mv', mv));
      n.tabIndex = 0; n.setAttribute('aria-label', f.dt + ': ' + f.dd + (f.sm ? ', ' + f.sm : ''));
      n.dataset.bpxTile = f.dt;
    });
    facts.style.setProperty('--bpx-n', String(Math.max(1, nodes.length)));
    return nodes.length;
  }

  /* ── the evidence: native bands on their shared scale and the native register, typeset for legibility ── */
  const niceStep = v => { const r = v / 6, e = Math.pow(10, Math.floor(Math.log10(r))), m = r / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * e; };
  const tickLabel = t => t === 0 ? '$0' : t >= 1e6 ? '$' + (+(t / 1e6).toFixed(1)) + 'M' : '$' + (+(t / 1e3).toFixed(0)) + 'K';
  function bandsCraft(bands, b) {
    const rows = [...bands.querySelectorAll(':scope > .prs-row')];
    if (!rows.length || rows.length > 2) return false;
    rows.forEach((row, i) => {
      row.classList.add('bpx-row', 'bpx-row-' + i);
      const band = row.querySelector('.prs-band'); if (!band) return;
      band.classList.add('bpx-band');
      /* Segments too narrow for their own labels: named beside the band from the segment's own native title. */
      const thin = [...band.querySelectorAll(':scope > .prs-bp-t')].map(p => {
        const t = p.getAttribute('title') || '', j = t.indexOf(': '); if (j < 0) return null;
        return el('span', 'bpx-thin-i', [el('i', null, null, { style: 'background:' + p.style.background }), el('b', null, t.slice(0, j)), el('span', null, t.slice(j + 2))], { 'data-k': p.dataset.k, title: t });
      }).filter(Boolean);
      if (thin.length) {
        const w = band.style.width || '100%';
        row.append(el('span', 'bpx-thin bpx-thin-' + (w === '100%' ? 'top' : 'side'), thin, { style: w === '100%' ? null : `left:calc(${w} + 18px)`, 'aria-label': 'Smaller product lines in this period' }));
      }
    });
    /* One shared monetary scale: the full row is the last 12 months' total (native band width 100%). */
    const top = rows[0].querySelector('.prs-band');
    if (top && top.style.width === '100%' && b.v > 0) {
      const step = niceStep(b.v), ticks = [];
      for (let t = 0; t <= b.v + 1e-6; t += step) ticks.push(t);
      bands.append(el('div', 'bpx-axis', ticks.map(t => el('span', 'bpx-tick', tickLabel(t), { style: `left:${(t / b.v * 100).toFixed(3)}%`, 'data-bpx-t': t })), { 'aria-label': 'Shared monetary scale for both periods', role: 'img' }));
    }
    return true;
  }
  function registerCraft(key, b) {
    const lis = [...key.querySelectorAll(':scope > li')];
    const mix = new Map((b.mix || []).map(x => [x.k, x.v])), pmix = new Map((b.pmix || []).map(x => [x.k, x.v]));
    const sgn = d => (d >= 0 ? '+' : '−') + prsM(Math.abs(d));
    const rows = lis.map(li => {
      const k = li.dataset.hl, bn = li.querySelector(':scope > b'); if (!k || !bn) return null;
      const v = mix.get(k) || 0, pv = pmix.get(k) || 0, dlt = v - pv;
      return { li, bn, k, dlt, ok: bn.textContent === prsM(v) + ' · ' + sgn(dlt) };
    });
    if (rows.some(r => !r)) return false;
    const exact = rows.every(r => r.ok), mx = Math.max(...rows.map(r => Math.abs(r.dlt)), 1);
    rows.forEach(r => {
      const parts = r.bn.textContent.split(' · ');
      if (parts.length === 2) r.bn.replaceChildren(el('span', 'bpx-v', parts[0]), el('span', 'bpx-sr', ' · '), el('span', 'bpx-d', parts[1]));
      r.li.classList.add('bpx-reg-r');
      if (exact) {
        const c = r.li.querySelector(':scope > i')?.style.background || '#758D99', w = r1(38 * Math.abs(r.dlt) / mx);
        r.li.append(sv('svg', { viewBox: '0 0 88 24', width: 88, height: 24, class: 'bpx-chg', 'aria-hidden': 'true' }, [
          sv('path', { d: 'M44 1v22', class: 'bpx-chg-zero' }),
          sv('rect', { x: r.dlt >= 0 ? 44 : r1(44 - w), y: 8, width: Math.max(1, w), height: 8, rx: 2, style: 'fill:' + c, 'data-bpx-d': Math.round(r.dlt) })]));
      }
    });
    key.classList.add('bpx-reg'); if (exact) key.classList.add('bpx-reg-bars');
    return true;
  }

  /* ── header and footer bands (the slide master) ── */
  function rail(d, X) {
    const seq = PRS.seq && PRS.seq.length ? PRS.seq : null; if (!seq) return null;
    const chOf = e => e.ex.ch || (typeof PRS_CHOF !== 'undefined' && PRS_CHOF[e.ex.id]) || e.ex.id;
    const groups = []; seq.forEach((e, j) => { const k = chOf(e); if (!groups.length || groups[groups.length - 1].k !== k) groups.push({ k, js: [] }); groups[groups.length - 1].js.push(j); });
    const cur = X.n - 1;
    return el('div', 'bpx-rail', groups.map(g => el('span', 'bpx-rail-g' + (g.js.includes(cur) ? ' bpx-rail-here' : ''), g.js.map(j => el('i', j < cur ? 'bpx-past' : j === cur ? 'bpx-now' : null)), { style: 'flex:' + g.js.length + ' 1 0' })),
      { role: 'img', 'aria-label': `Slide ${X.n} of ${X.N}`, 'data-bpx-groups': groups.length });
  }
  function header(s, d, X, crumb) {
    const mark = el('i', 'bpx-mark', null, { 'aria-hidden': 'true' }); mark.innerHTML = PRS_MARK;
    return el('header', 'bpx-hd', [
      el('div', 'bpx-hd-l', [el('span', 'bpx-brand', [mark, el('b', null, 'Sentinel')]), el('i', 'bpx-vr', null, { 'aria-hidden': 'true' }),
        el('span', 'bpx-acct', [el('b', null, PRS.M.name), el('small', null, PRS.M.A)])]),
      el('nav', 'bpx-crumb', [el('span', 'bpx-crumb-ic', icon('trend'), { 'aria-hidden': 'true' }), el('span', 'bpx-crumb-ch', crumb[0]), el('i', null, '›', { 'aria-hidden': 'true' }), el('b', null, crumb[1])],
        { 'aria-label': 'Chapter ' + crumb[0] + ', ' + crumb[1] }),
      rail(d, X)]);
  }
  function drill(d) {
    // An aggregate model has no single account to open: never call prsDrill with state.accountId there.
    if (!PRS.M || PRS.M.port || !PRS.scope || PRS.scope.kind !== 'acct' || !d.ex.drill) return;
    finish(); prsDrill(d);
  }
  function footer(s, d, X, src, tag, asof) {
    const can = !X.print && !!d.ex.drill && !PRS.M.port && PRS.scope.kind === 'acct';
    const from = (s.__res.notes && s.__res.notes.from) || 'Sentinel';
    let act = null;
    if (can) {
      const btn = el('button', 'bpx-drill', [el('span', null, 'View drill-down'), el('i', 'bpx-drill-ar', icon('arrow'), { 'aria-hidden': 'true' })],
        { type: 'button', 'aria-label': `View drill-down: open ${from} for ${PRS.M.name}`, 'aria-describedby': 'bpx-tip' });
      btn.addEventListener('pointerdown', e => e.stopPropagation());
      btn.addEventListener('click', e => { e.stopPropagation(); drill(d); });
      act = el('div', 'bpx-act', [btn, el('span', 'bpx-tip', ['Opens ', el('b', null, from), ' for ' + PRS.M.name], { id: 'bpx-tip', role: 'tooltip' })]);
    }
    src.classList.add('bpx-src'); tag.classList.add('bpx-tag');
    return el('footer', 'bpx-ft', [
      el('div', 'bpx-ft-brand', [el('b', null, 'Everpure'), el('i', 'bpx-vr', null, { 'aria-hidden': 'true' }), el('span', null, ['Powered by ', el('abbr', null, 'D&A', { title: 'Data & Analytics' })])]),
      el('div', 'bpx-ft-meta', [src, el('p', 'bpx-ft-asof', [el('span', null, asof), tag])]),
      act,
      el('span', 'bpx-pg', [el('b', 'prs-nn', pad(X.n)), el('span', null, ' / '), el('span', 'prs-nt', pad(X.N))], { 'aria-label': `Page ${X.n} of ${X.N}` })]);
  }

  /* ── compose ── */
  function build(s, d, X) {
    const q = x => s.querySelector(x), M = PRS.M, b = M.bk;
    const hd = q(':scope > .prs-hd'), ft = q(':scope > .prs-ft'), title = q(':scope > .unfx-title'), claim = q(':scope > .prs-claim'), primary = q(':scope > .unfx-primary');
    const support = q(':scope > .prs-side'), facts = support && support.querySelector('.prs-facts'), ev = q(':scope > .prs-ev'), evin = ev && ev.querySelector(':scope > .prs-ev-in');
    const bands = evin && evin.querySelector(':scope > .unfx-book-bands'), reg = evin && evin.querySelector(':scope > .unfx-book-register'), key = reg && reg.querySelector('.prs-key');
    const src = ft && ft.querySelector('.prs-ft-src'), tag = s.querySelector('.prs-tag'), pg = ft && ft.querySelector('.prs-ft-pg'), eb = hd && hd.querySelector('.prs-eb');
    if (![hd, ft, title, claim, primary, support, facts, ev, evin, bands, reg, key, src, tag, pg, eb].every(Boolean)) return null;
    if ([...s.children].some(n => ![hd, ft, title, claim, primary, support, ev].includes(n))) return null;
    if (!claim.querySelector('h1') || !primary.querySelector('.unfx-total') || !(typeof PRS_MARK === 'string')) return null;
    const crumb = [...eb.childNodes].filter(n => !(n.nodeType === 1 && n.classList.contains('prs-nn'))).map(n => n.textContent).join('').replace(/^\s*·\s*/, '').split(' › ');
    const asof = (pg.textContent || '').split(' · ')[0];
    if (crumb.length !== 2 || !crumb[0] || !crumb[1] || !/^As of \d/.test(asof)) return null;
    if (!(b.v > 0) || primary.querySelector('.unfx-total').textContent !== s.__unfxFigure.t) return null;

    const n = tiles(facts, b);
    if (!bandsCraft(bands, b) || !registerCraft(key, b)) return null;
    [title, claim, primary, support].forEach(z => z.classList.remove('unfx-zone'));
    ev.classList.remove('unfx-zone', 'unfx-evidence'); ev.classList.add('bpx-ev'); ev.setAttribute('aria-label', 'Product lines in both periods on one scale, and the product-line register');
    title.classList.add('bpx-title'); claim.classList.add('bpx-claim'); primary.classList.add('bpx-primary'); support.classList.add('bpx-support');
    const body = el('div', 'bpx-body', [title, claim, primary, support, ev]);
    const box = el('article', 'bpx-box', [header(s, d, X, crumb), body, footer(s, d, X, src, tag, asof), el('i', 'bpx-bevel', null, { 'aria-hidden': 'true' })]);
    const deck = el('div', 'bpx-deck', [el('i', 'bpx-sheet bpx-sheet-2', null, { 'aria-hidden': 'true' }), el('i', 'bpx-sheet bpx-sheet-1', null, { 'aria-hidden': 'true' }), box]);
    s.replaceChildren(el('i', 'bpx-pool', null, { 'aria-hidden': 'true' }), deck);
    s.classList.add('bpx-slide'); s.dataset.bpxDepth = S.depth; s.dataset.bpxTiles = String(n);
    s.__bpx = Object.freeze({ figure: s.__unfxFigure.t, crumb: crumb.join(' › '), asof, page: pad(X.n) + ' / ' + pad(X.N), tiles: n });
    return s;
  }
  function decorate(s, d, X) {
    if (!eligible(s, d, X)) return s;
    try { const r = build(s, d, X); if (r) return r; } catch (e) { try { c360Err(e, 'present:bpx'); } catch (e2) { /* none */ } }
    // Something did not hold: draw the saved slide afresh rather than a half-moved one.
    return prev.node(d, X);
  }

  /* ── motion: one entrance; the frame settles, then the content reads in order. Keys and reduced motion are instant. ── */
  function finish() { jobs.forEach(a => a.cancel()); jobs = []; }
  function anim(n, kf, delay, duration, easing) {
    if (!n) return; const a = n.animate(kf, { delay, duration, easing: easing || 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    jobs.push(a); a.onfinish = () => { jobs = jobs.filter(x => x !== a); };
  }
  function reveal(s) {
    finish();
    if (!s || !s.classList.contains('bpx-slide') || prsReduced() || s.classList.contains('prs-still')) return;
    if (window.__unfx) window.__unfx.finish();
    const q = x => s.querySelector(x), qa = x => [...s.querySelectorAll(x)], E = 'cubic-bezier(.22,1,.36,1)', up = [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }];
    // The frame: the slide lands flat on the stage, the sheets beneath it fan out to rest, the pool settles.
    anim(q('.bpx-box'), [{ opacity: 0, transform: 'perspective(2400px) translateY(30px) rotateX(7deg) scale(.972)' }, { opacity: 1, offset: .38 }, { opacity: 1, transform: 'perspective(2400px) translateY(0) rotateX(0deg) scale(1)' }], 0, 760, E);
    qa('.bpx-sheet').reverse().forEach((n, i) => anim(n, [{ opacity: 0, transform: 'translateY(-16px)' }, { opacity: 1, transform: 'none' }], 200 + i * 70, 620, E));
    anim(q('.bpx-pool'), [{ opacity: 0 }, { opacity: 1 }], 120, 700, 'ease-out');
    // The deck rule advances one slide.
    anim(q('.bpx-rail .bpx-now'), [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 520, 460, E);
    // The content, in reading order.
    let t = 340;
    [q('.bpx-title'), q('.bpx-claim h1'), q('.bpx-claim p'), q('.bpx-primary .unfx-total'), q('.bpx-primary .unfx-basis')].forEach((n, i) => anim(n, up, t + [0, 60, 110, 170, 220][i], 520));
    t = 620; qa('.bpx-tile').forEach((n, i) => anim(n, up, t + i * 45, 480));
    t = 820; anim(q('.unfx-book-bands > .unfx-cap'), [{ opacity: 0 }, { opacity: 1 }], t, 360);
    qa('.bpx-row').forEach((r, i) => {
      anim(r.querySelector('.prs-row-k'), [{ opacity: 0 }, { opacity: 1 }], t + 40 + i * 90, 360);
      anim(r.querySelector('.bpx-band'), [{ clipPath: 'inset(0 100% 0 0 round 8px)' }, { clipPath: 'inset(0 0% 0 0 round 8px)' }], t + 60 + i * 90, 640, E);
      anim(r.querySelector('.bpx-thin'), [{ opacity: 0 }, { opacity: 1 }], t + 420 + i * 90, 360);
    });
    anim(q('.bpx-axis'), [{ opacity: 0 }, { opacity: 1 }], t + 300, 380);
    anim(q('.unfx-book-register > .unfx-cap'), [{ opacity: 0 }, { opacity: 1 }], t + 60, 360);
    anim(q('.unfx-register-context'), [{ opacity: 0 }, { opacity: 1 }], t + 100, 360);
    qa('.bpx-reg-r').forEach((n, i) => anim(n, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], t + 140 + i * 45, 420));
  }
  function setDepth(k) {
    if (k !== 'subtle') return S.depth;
    S.depth = k; document.querySelectorAll('#prs-canvas .bpx-slide').forEach(n => { n.dataset.bpxDepth = k; });
    return k;
  }

  function install() {
    if (window.__bpxInstalled) return; window.__bpxInstalled = true;
    prev = { node: prsSlideNode, show: prsShow, fit: prsFit };
    prsSlideNode = function (d, X) { return decorate(prev.node(d, X), d, X); };
    prsShow = function () { finish(); const r = prev.show.apply(this, arguments), s = active(); if (s && s.classList.contains('bpx-slide')) { if (kb) finish(); else reveal(s); } return r; };
    prsFit = function () { finish(); return prev.fit.apply(this, arguments); };
    window.addEventListener('keydown', () => { if (PRS.mode !== 'stage') return; kb = true; finish(); setTimeout(() => { kb = false; }, 0); }, true);
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', finish);
    window.__bpx = { replay: () => reveal(active()), finish, jobs: () => jobs.length, depth: setDepth, getDepth: () => S.depth, saved: (d, X) => prev.node(d, X) };
  }
  const until = Date.now() + 120000;
  (function boot() { if (window.__c360FirstRender && window.__unfxInstalled) install(); else if (Date.now() < until) setTimeout(boot, 100); })();
})();
