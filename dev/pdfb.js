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
