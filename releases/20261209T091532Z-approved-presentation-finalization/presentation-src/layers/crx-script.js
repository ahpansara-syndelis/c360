/* Bookings crown candidate: bookings-sky fixed to Whisper (loaded unchanged before this file) with a new header exhibit.
   Order (Ankur, 4 Dec): title; one line as the subtitle (the slide's own native statement); the big number; next to it,
   smaller, the last quarter and the last 8 quarters. Every figure is read from the Bookings tab's own records exactly as
   the tab reads them (forAccount -> r3BkSync -> r3BkThin -> r3BkModel, the chain Present's model uses):
     - Bookings on record: every booking the tab holds (r3BkModel(...).all), the tab's own peer row "Lifetime bookings ·
       every booking to date". Its records begin in May 2023 and the customer has bought since Jul 2018, so it is labelled
       as on record, not lifetime (ADR 0013). A native lifetime field, when one exists (LIFE_KEYS), drops into the same
       slot: the label reads "Lifetime bookings" and the ruler fills from customer-since;
     - Last 8 quarters: the tab's "Bookings by quarter" values (bkFq: the fiscal year starts in February) for the eight
       complete quarters before the current one, and their sum;
     - Last quarter: the last of those eight, against the quarter before it (both bars of the tab's chart).
   If any figure cannot be read, or the 12-month total differs from the slide's own, the band stays as bookings-sky drew
   it. Motion: finite; values are right from the first frame; keys and reduced motion are instant; nothing loops. */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const el = (t, c, k, a) => prsE(t, c, k, a);
  const sv = (t, a, k) => { const n = document.createElementNS(NS, t); if (a) for (const x in a) if (a[x] != null) n.setAttribute(x, String(a[x])); (k || []).forEach(c => { if (c != null) n.append(c); }); return n; };
  const active = () => document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)');
  const LAT_VIEW = '0 2750 12192.3 2296';   /* the lattice band where its channels run and fork (most channel length for a 680 x 128 canopy) */
  const LIFE_KEYS = ['lifetime_bookings', 'bookings_lifetime', 'lifetime_net_bookings'];   /* none of these exists in the data today */
  const G = { floor: 160, top: 62, chartX: 848, chartW: 456, slots: 8, bw: 30, rulerW: 520, lab1: 184, lab2: 204, q8X: 640, lqX: 1344 };   /* exhibit px: numbers hang from y 44, bars stand on the floor */
  let jobs = [], kb = false;

  /* ── the Bookings tab's own numbers ── */
  const qName = q => { const fy = Math.floor((q - 1) / 4), qn = q - fy * 4; return { fy, qn, fyl: 'FY' + String(fy).slice(2), label: 'FY' + String(fy).slice(2) + ' Q' + qn }; };
  const mon = day => new Date(day + 'T00:00:00Z').toLocaleString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
  function lifetime(A) {
    const a = IX.accounts.get(A) || {};
    for (const k of LIFE_KEYS) if (a[k] != null && isFinite(+a[k])) return { v: +a[k], key: k };
    return null;
  }
  function facts() {
    const M = PRS.M, A = M && M.A; if (!A || !M.bk || typeof r3BkModel !== 'function' || typeof forAccount !== 'function') return null;
    let rows = forAccount('bookings', A);
    if (typeof R3BK !== 'undefined' && R3BK.sync && typeof r3BkSync === 'function') rows = r3BkSync(A, rows);
    if (typeof r3BkThin === 'function') rows = r3BkThin(A, rows);
    const BM = r3BkModel(A, rows), sum = xs => xs.reduce((t, r) => t + r.v, 0);
    if (!BM.all.length) return null;
    const v12 = sum(BM.all.filter(r => r.t >= BM.win.from12 && r.t <= BM.T0));
    if (Math.abs(v12 - M.bk.v) > .5) return null;                                   /* must be the slide's own figure */
    const inQ = (xs, q) => sum(xs.filter(r => r.q === q));
    const last = BM.cur - 1, q8 = [];
    for (let q = last - 7; q <= last; q++) {
      const v = inQ(BM.recs, q);                                                     /* the tab's chart: the window's rows */
      if (q < BM.first || Math.abs(v - inQ(BM.all, q)) > .5) return null;           /* a quarter the chart does not hold whole */
      q8.push({ q, ...qName(q), v });
    }
    const acc = IX.accounts.get(A) || {}, par = acc.parent_id ? IX.accounts.get(acc.parent_id) : null, fp = acc.first_purchase || (par && par.first_purchase) || null;
    const today = String(D.meta.today || new Date(BM.T0).toISOString()).slice(0, 10);
    return { record: { v: sum(BM.all), n: BM.all.length, first: BM.all[0].day, lastDay: BM.all[BM.all.length - 1].day },
      life: lifetime(A), win: { months: BM.win.months, v: sum(BM.recs), n: BM.recs.length },
      q8, q8v: sum(q8), last: q8[7], prev: q8[6], cur: qName(BM.cur).label, since: fp, today };
  }

  /* a figure as an exhibit numeral: "$" superior and "M" reduced; the text stays "$138.1M" */
  function money(v, cls) {
    const t = prsM(v), m = t.match(/^(-?)(\$)([\d.,]+)([KMB]?)$/);
    if (!m) return el('p', cls, t);
    return el('p', cls, [m[1] || null, el('span', 'crx-u crx-cur', m[2]), m[3], m[4] ? el('span', 'crx-u crx-mag', m[4]) : null]);
  }

  /* ── the record and its ruler: customer since -> records begin -> today ── */
  function record(F) {
    const life = F.life, t0 = Date.parse(F.since ? F.since + 'T00:00:00Z' : F.record.first + 'T00:00:00Z'), t1 = Date.parse(F.today + 'T00:00:00Z'),
      r0 = life ? t0 : Date.parse(F.record.first + 'T00:00:00Z'), X = t => Math.round((t - t0) / Math.max(1, t1 - t0) * G.rulerW * 10) / 10, xr = X(r0), y = G.floor;
    const kids = [];
    if (xr > 0) kids.push(sv('line', { class: 'crx-pre', x1: 0, y1: y, x2: xr, y2: y }));
    kids.push(sv('line', { class: 'crx-span', x1: xr, y1: y, x2: G.rulerW, y2: y }));
    kids.push(sv('line', { class: 'crx-tk', x1: 0, y1: y - 5, x2: 0, y2: y + 5 }), sv('line', { class: 'crx-tk', x1: G.rulerW, y1: y - 5, x2: G.rulerW, y2: y + 5 }));
    if (xr > 0) kids.push(sv('line', { class: 'crx-tk crx-tk-rec', x1: xr, y1: y - 8, x2: xr, y2: y + 6 }));
    kids.push(sv('text', { class: 'crx-rl', x: 0, y: G.lab1 }, [F.since ? 'Customer since ' + mon(F.since) : mon(F.record.first)]));
    if (xr > 0) kids.push(sv('text', { class: 'crx-rl crx-rl-rec', x: xr, y: G.lab1 }, [mon(F.record.first)]));
    kids.push(sv('text', { class: 'crx-rl', x: G.rulerW, y: G.lab1, 'text-anchor': 'end' }, [mon(F.today)]));
    const label = life ? `Lifetime bookings · since ${mon(F.since)}` : `Bookings on record · since ${mon(F.record.first)}`;
    const v = life ? life.v : F.record.v;
    return el('div', 'crx-rec', [el('p', 'crx-k', label), money(v, 'crx-big'),
      sv('svg', { class: 'crx-ruler', width: G.rulerW + 4, height: 212, viewBox: `0 0 ${G.rulerW + 4} 212`, 'aria-hidden': 'true', focusable: 'false' }, kids)],
      { role: 'group', 'aria-label': `${label}: ${prsM(v)}` + (F.since ? `; customer since ${mon(F.since)}` : '') + (life ? '' : `; records begin ${mon(F.record.first)}`) });
  }

  /* ── the eight quarters: bars on the floor, the last one marked; a two-tier fiscal axis ── */
  function chart(F) {
    const slot = G.chartW / G.slots, top = Math.max(...F.q8.map(s => s.v)) || 1, span = G.floor - G.top, kids = [];
    kids.push(sv('line', { class: 'crx-floor', x1: G.q8X - G.chartX, y1: G.floor + .5, x2: G.chartW, y2: G.floor + .5 }));   /* the total stands on its quarters' floor */
    F.q8.forEach((s, i) => {
      const x = Math.round((i * slot + (slot - G.bw) / 2) * 10) / 10, h = s.v > 0 ? Math.max(3, Math.round(span * s.v / top * 10) / 10) : 2, yb = G.floor - h, cx = x + G.bw / 2;
      const isLast = s.q === F.last.q, isCmp = s.q === F.prev.q, r = Math.min(3, h / 2);
      const bar = sv('path', { class: 'crx-bar', d: `M${x},${G.floor}V${yb + r}Q${x},${yb} ${x + r},${yb}H${x + G.bw - r}Q${x + G.bw},${yb} ${x + G.bw},${yb + r}V${G.floor}Z` });
      const g = sv('g', { class: 'crx-b' + (isLast ? ' crx-b-last' : '') + (isCmp ? ' crx-b-cmp' : '') + (s.v ? '' : ' crx-b-zero'), 'data-crx-q': s.label, 'data-crx-v': s.v },
        [sv('rect', { class: 'crx-hit', x: i * slot, y: G.top - 34, width: slot, height: G.lab1 - G.top + 40 }), bar,
          isLast ? null : sv('text', { class: 'crx-ro', x: cx, y: (s.v ? yb : G.floor - 2) - 10, 'text-anchor': 'middle' }, [s.v ? prsM(s.v) : 'No bookings']),
          sv('text', { class: 'crx-ax', x: cx, y: G.lab1, 'text-anchor': 'middle' }, ['Q' + s.qn])]);
      kids.push(g);
      if (i === 0 || s.qn === 1) {
        const x0 = Math.round(i * slot) + .5;
        kids.push(sv('line', { class: 'crx-fyt', x1: x0, y1: G.floor + 1, x2: x0, y2: G.lab2 + 2 }), sv('text', { class: 'crx-fy', x: x0 + 7, y: G.lab2 }, [s.fyl]));
      }
    });
    return sv('svg', { class: 'crx-chart', width: G.chartW, height: 212, viewBox: `0 0 ${G.chartW} 212`, role: 'img',
      'aria-label': `Bookings by fiscal quarter, ${F.q8[0].label} to ${F.last.label}: ` + F.q8.map(s => `${s.label} ${s.v ? prsM(s.v) : 'none'}`).join(', ') + `; ${F.last.label}, the last quarter, marked` }, kids);
  }

  /* the leader: from the last bar's top to its figure (an elbow when the bar ends below the figure) */
  function leader(F) {
    const slot = G.chartW / G.slots, top = Math.max(...F.q8.map(s => s.v)) || 1, h = F.last.v > 0 ? Math.max(3, Math.round((G.floor - G.top) * F.last.v / top * 10) / 10) : 2;
    const xb = G.chartX + 7 * slot + (slot + G.bw) / 2 + 5, yb = G.floor - h, xe = G.lqX - 14, ye = G.top + 8;
    const d = Math.abs(yb - ye) <= 22 ? `M${xb},${yb}H${xe}` : `M${xb},${yb}H${xb + 12}V${ye}H${xe}`;
    return sv('svg', { class: 'crx-lead', width: 1568, height: 212, viewBox: '0 0 1568 212', 'aria-hidden': 'true', focusable: 'false' },
      [sv('path', { class: 'crx-ln', d, pathLength: 1 }), sv('circle', { class: 'crx-dot', cx: xb, cy: yb, r: 3 })]);
  }

  function fig(cls, k, v, d) { return el('div', cls, [el('p', 'crx-k', k), money(v, 'crx-v'), el('p', 'crx-d', d)]); }

  function crown(s) {
    const body = s.querySelector('.bpx-body'), lat = s.querySelector('.blx-lat svg'), F = facts();
    if (!body || !lat || !F || !s.querySelector('.bpx-claim h1') || !s.querySelector('.bpx-primary')) return false;
    const q8 = fig('crx-q8', 'Last 8 quarters', F.q8v, `${F.q8[0].label} to ${F.last.label}`);
    const lq = fig('crx-lq', `Last quarter · ${F.last.label}`, F.last.v, `against ${prsM(F.prev.v)} in ${F.prev.label}`);
    const ex = el('section', 'crx-ex', [record(F), q8, chart(F), leader(F), lq], { 'aria-label': 'Bookings over time' });
    body.append(ex);
    s.classList.add('crx-slide');
    lat.setAttribute('viewBox', LAT_VIEW); lat.setAttribute('preserveAspectRatio', 'xMaxYMid slice');
    s.__crx = Object.freeze({ ...F, q8: F.q8.map(x => ({ ...x })), record: { ...F.record }, win: { ...F.win } });
    return true;
  }

  /* ── motion: the long view first, then the recent quarters, then the last one ── */
  function finish() { jobs.forEach(a => a.cancel()); jobs = []; }
  function anim(n, kf, delay, duration, easing) {
    if (!n) return; const a = n.animate(kf, { delay, duration, easing: easing || 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' });
    jobs.push(a); a.onfinish = () => { jobs = jobs.filter(x => x !== a); };
  }
  function settle(s) {
    finish();
    if (!s || !s.classList.contains('crx-slide') || prsReduced() || s.classList.contains('prs-still')) return;
    const q = x => s.querySelector(x), qa = x => [...s.querySelectorAll(x)];
    const up = d => [{ opacity: 0, transform: `translateY(${d}px)` }, { opacity: 1, transform: 'none' }];
    qa('.crx-ex .crx-k').forEach((n, i) => anim(n, up(6), 470 + i * 50, 420));
    anim(q('.crx-big'), [{ opacity: 0, transform: 'translateY(12px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], 500, 640);
    anim(q('.crx-ruler'), [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], 600, 760, 'cubic-bezier(.77,0,.175,1)');
    [q('.crx-q8 .crx-v'), q('.crx-q8 .crx-d'), q('.crx-lq .crx-v'), q('.crx-lq .crx-d')].forEach((n, i) => anim(n, up(8), 640 + [0, 50, 260, 310][i], 480));
    anim(q('.crx-floor'), [{ opacity: 0 }, { opacity: 1 }], 600, 360, 'ease-out');
    qa('.crx-bar').forEach((n, i) => anim(n, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 660 + i * 55, 520));
    qa('.crx-ax, .crx-fy, .crx-fyt').forEach(n => anim(n, [{ opacity: 0 }, { opacity: 1 }], 720, 420, 'ease-out'));
    anim(q('.crx-ln'), [{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], 1240, 300);
    anim(q('.crx-dot'), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], 1200, 260);
  }

  function install() {
    if (window.__crxInstalled) return; window.__crxInstalled = true;
    if (window.__skx) window.__skx.step('whisper');
    const prev = { node: prsSlideNode, show: prsShow, fit: prsFit };
    prsSlideNode = function (d, X) {
      const s = prev.node(d, X);
      if (s && s.classList && s.classList.contains('skx-slide') && !s.__crx) {
        s.dataset.skxStep = 'whisper';
        try { crown(s); } catch (e) { try { c360Err(e, 'present:crx'); } catch (e2) { /* none */ } }
      }
      return s;
    };
    prsShow = function () { finish(); const r = prev.show.apply(this, arguments), s = active(); if (s && s.classList.contains('crx-slide')) { if (kb) finish(); else settle(s); } return r; };
    prsFit = function () { finish(); return prev.fit.apply(this, arguments); };
    window.addEventListener('keydown', () => { if (PRS.mode !== 'stage') return; kb = true; finish(); setTimeout(() => { kb = false; }, 0); }, true);
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', finish);
    window.__crx = { replay: () => settle(active()), finish, jobs: () => jobs.length, facts, G };
  }
  const until = Date.now() + 120000;
  (function boot() { if (window.__c360FirstRender && window.__skxInstalled) install(); else if (Date.now() < until) setTimeout(boot, 100); })();
})();
