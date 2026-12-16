/* Present · collab candidate (present-collab). Loaded after bookings-mesh2's stack, unchanged. Ankur, 4 Dec:
   1. "Not have the rail on the PPT slide itself, as we already have it at the top of the screen" (CSS only: the in-slide rail goes).
   2. Comments and notes: a general note on the slide, or a comment tagged to any part of it. Stage mode: a panel on the right,
      always there (Comments | Speaker notes; Speaker notes is the native notes node, moved in). Full screen: a Comments button on
      the native bottom toolbar opens the same panel as a drawer.
   3. Alerts on any number: every number of a slide can take an alert, in alert mode and from a small bell on hover.
   Mock: kept in this browser (localStorage, try/catch everywhere, memory when storage is blocked); nothing is sent.
   Hooks (wrappers, no native edits): prsFit (dock + re-fit), prsShow (per slide), prsBack (Esc: edit, field, drawer), prsNotesFill
   (the claim in the moved notes), prsAlrTargets (every number), prsAlrDraw (extras quieter, their own popover). Native layers
   (PRS.layer) carry tag mode and the popover, so Esc, Tab and focus-return behave like every other Present popover. */
(() => {
  'use strict';
  const KEY = 'sentinel.present.comments.v1';
  const S = { tab: 'comments', drawer: false, comp: null, edit: null, showRes: false, mem: new Map(), ok: null, nums: null, hov: null, hovT: 0, hideT: 0, paintT: 0, seq: 0, tagHide: false };
  const E = (t, c, k, a) => prsE(t, c, k, a);
  const err = (e, w) => { try { c360Err(e, 'present:pcx' + (w ? ':' + w : '')); } catch (e2) { /* none */ } };
  const safe = (f, w) => function () { try { return f.apply(this, arguments); } catch (e) { err(e, w); return undefined; } };
  const active = () => document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)');
  const cur = () => (PRS.seq && PRS.seq[PRS.idx]) || null;
  const reduced = () => { try { return prsReduced(); } catch (e) { return false; } };
  const clean = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const short = (s, n) => { s = clean(s); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };
  const ic = (d, w, cls) => prsSvg('svg', { viewBox: '0 0 24 24', width: w || 16, height: w || 16, class: 'pcx-ic' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true', focusable: 'false' },
    (Array.isArray(d) ? d : [d]).map(x => (typeof x === 'string' ? prsSvg('path', { d: x }) : prsSvg(x[0], x[1]))));
  const I = {
    bubble: 'M5 5.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7.5L7 21v-3.5H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z',
    tag: [['circle', { cx: 12, cy: 12, r: 6.5 }], ['circle', { cx: 12, cy: 12, r: 1.4 }], 'M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3'],
    check: 'M5 12.5l4.5 4.5L19 7.5', edit: 'M14.5 5.5l4 4L9 19H5v-4z', del: 'M5 7h14M10 7V5h4v2M7 7l1 12.5h8L17 7',
    note: ['M7 3.5h7l4 4v13H7z', 'M14 3.5v4h4', 'M9.5 12h5M9.5 15.5h5'], chev: 'M9 6l6 6-6 6', undo: 'M9 7L5 11l4 4M5 11h9.5a4.5 4.5 0 0 1 0 9H12',
    bell: ['M6 9.5a6 6 0 0 1 12 0c0 4.6 1.6 6.4 2.4 7.2H3.6C4.4 15.9 6 14.1 6 9.5z', 'M10 20a2.2 2.2 0 0 0 4 0']
  };

  /* ── Storage: one entry per account + deck + slide; memory first, so it works with storage blocked ────────────────────── */
  const whereKey = () => { try { return prsAlrWhere().key; } catch (e) { return 'a:' + (window.state && state.accountId); } };
  const deckKey = () => (PRS.savedId ? 'saved:' + PRS.savedId : 'deck:' + (PRS.recipe || 'custom'));
  const skey = id => KEY + ':' + whereKey() + ':' + deckKey() + ':' + id;
  const valid = c => c && typeof c === 'object' && typeof c.id === 'string' && typeof c.text === 'string';
  function probe() { try { const k = KEY + ':probe'; window.localStorage.setItem(k, '1'); window.localStorage.removeItem(k); S.ok = true; } catch (e) { S.ok = false; } }
  function load(id) {
    const k = skey(id); if (S.mem.has(k)) return S.mem.get(k);
    let v = []; try { const raw = window.localStorage.getItem(k); v = raw ? JSON.parse(raw) : []; } catch (e) { v = []; S.ok = false; }
    v = Array.isArray(v) ? v.filter(valid) : []; S.mem.set(k, v); return v;
  }
  function keep(id) {
    const k = skey(id), v = S.mem.get(k) || [];
    try { if (v.length) window.localStorage.setItem(k, JSON.stringify(v)); else window.localStorage.removeItem(k); S.ok = true; return true; } catch (e) { S.ok = false; return false; }
  }
  const storeNote = () => (S.ok === false ? 'This browser blocks storage · kept until you reload' : 'Saved in this browser');

  /* ── The parts of a slide that a comment can be tagged to (canvas units, 1920 × 1080) ──────────────────────────────────── */
  function geo(slide) {
    const sr = slide.getBoundingClientRect(), k = sr.width / 1920;
    const box = r => (r && (r.width > 0.5 || r.height > 0.5) ? { x: (r.left - sr.left) / k, y: (r.top - sr.top) / k, w: r.width / k, h: r.height / k } : null);
    const of = el => (el ? box(el.getBoundingClientRect()) : null);
    const union = els => { const bs = els.filter(Boolean).map(of).filter(Boolean); if (!bs.length) return null; const x = Math.min(...bs.map(b => b.x)), y = Math.min(...bs.map(b => b.y));
      return { x, y, w: Math.max(...bs.map(b => b.x + b.w)) - x, h: Math.max(...bs.map(b => b.y + b.h)) - y }; };
    return { k, box, of, union };
  }
  const seen = el => { try { return el.checkVisibility ? el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : true; } catch (e) { return true; } };
  const txt = el => (el ? clean(el.textContent) : '');
  const own = el => (el ? clean([...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ')) : '');
  const figName = el => clean(own(el) || txt(el)).replace(/\s·\s(since|from)\b.*$/i, '');
  const basis = el => clean(txt(el).split(' · ')[0].replace(/\s*\([^)]*\)/g, ''));
  const quarters = svg => (svg.getAttribute('aria-label') || '').split(':').slice(1).join(':').match(/FY\d\d Q\d/g) || [];   /* after the colon: the range in the title is not a bar */
  function parts(slide) {
    if (!slide) return [];
    const G = geo(slide), out = [], used = new Set(), n = {}, q = s => [...slide.querySelectorAll(s)];
    const add = (el, kind, name, value, b) => {
      if (!el || used.has(el) || !seen(el)) return; name = clean(name); if (!name) return;
      b = b || G.of(el); if (!b || b.w < 4 || b.h < 4) return;
      const base = kind + ':' + name; n[base] = (n[base] || 0) + 1;
      used.add(el); out.push({ el, kind, name, label: short(name + (value ? ' ' + value : ''), 52), key: base + (n[base] > 1 ? '#' + n[base] : ''), b });
    };
    q('.bpx-title, [data-unfx-zone="title"]').forEach(el => add(el, 'Title', txt(el)));
    if (!out.length) { const h = slide.querySelector('h1, h2'); if (h) add(h, 'Title', short(txt(h), 48)); }
    q('[data-unfx-zone="subtitle"]').forEach(el => add(el, 'Subtitle', short(txt(el.querySelector('h1, p') || el), 40)));
    const id = (cur() || { ex: {} }).ex.id, H = typeof PRS_ALRHEAD !== 'undefined' ? PRS_ALRHEAD[id] : null;
    const figs = q('.prs-claim b.prs-fig'), head = H ? (() => { const fs = figs.filter(b => { const P = prsAlrParse(b.textContent); return P && P.u === H.u; }); return H.last ? fs[fs.length - 1] : fs[0]; })() : null;
    q('.crx-rec').forEach(el => { const k = el.querySelector('.crx-k'), v = el.querySelector('.crx-big'); add(el, 'Figure', figName(k), txt(v), G.union([k, v])); });
    q('.crx-q8, .crx-lq').forEach(el => { const k = el.querySelector('.crx-k'), v = el.querySelector('.crx-v'); add(el, 'Figure', figName(k), txt(v), G.union([k, v, el.querySelector('.crx-d')])); });
    q('.unfx-total').forEach(el => add(el, 'Figure', basis(el.parentElement && el.parentElement.querySelector('.unfx-basis')) || 'Total', txt(el)));
    figs.forEach(el => { const nm = el === head && H ? H.n : 'Subtitle figure'; add(el, 'Figure', out.some(x => x.kind === 'Figure' && x.name === nm) ? nm + ', in the subtitle' : nm, txt(el)); });
    q('.prs-fact').forEach(el => { const dt = el.querySelector('dt'), dd = el.querySelector('dd'); if (dt && dd) add(el, 'Figure', txt(dt), txt(dd)); });
    q('.prs-h-hero').forEach(el => add(el, 'Figure', 'Account health', txt(el.querySelector('b'))));
    q('.unfx-cut-label').forEach(el => add(el, 'Figure', txt(el.querySelector('i')).split(' · ')[0], txt(el.querySelector('b'))));
    q('.tlx-tile').forEach(el => add(el, 'Tile', txt(el.querySelector('.tlx-t'))));
    q('[data-dkm-part]').forEach(el => add(el, el.dataset.dkmPart, el.dataset.dkmName, el.dataset.dkmValue || null));   /* present-deck: the master's parts */
    q('[data-dk2-part]').forEach(el => add(el, el.dataset.dk2Part, el.dataset.dk2Name, el.dataset.dk2Value || null));   /* present-full: the master's parts */
    q('svg.crx-chart').forEach(svg => { const Q = quarters(svg); [...svg.querySelectorAll('g.crx-b')].forEach((g, i) => add(g, 'Bar', Q[i] || 'Quarter ' + (i + 1), null, G.union([...g.querySelectorAll('path.crx-bar, text.crx-ax')].filter(seen)))); });
    q('.prs-bp').forEach(el => { const row = el.closest('.prs-row'), rk = row && row.querySelector('.prs-row-k'), nm = clean((el.getAttribute('aria-label') || el.title || '').split(':')[0]); if (!nm) return;
      const rt = own(rk) || txt(rk); add(el, 'Bar', nm + (rt ? ', ' + rt.charAt(0).toLowerCase() + rt.slice(1) : '')); });
    q('li.bpx-reg-r, .prs-key li[data-hl]').forEach(el => add(el, 'Register', txt(el.querySelector('span'))));
    q('.prs-led-r').forEach(el => add(el, 'Register', own(el.querySelector('b')) || txt(el.querySelector('b'))));
    q('.prs-ar-row').forEach(el => add(el, 'Register', txt(el.querySelector('.prs-ar-k span') || el.querySelector('span'))));
    q('.prs-wl-r, .prs-trow, .prs-esc').forEach(el => add(el, 'Register', short(txt(el.querySelector('b, span') || el), 40)));
    q('svg.crx-ruler').forEach(el => add(el, 'Ruler', txt(el.querySelector('text.crx-rl')), null, G.union([...el.querySelectorAll('line, text')])));
    q('.prs-fld').forEach(el => { const s = el.querySelector('svg'); add(el, 'Chart', short((s && s.getAttribute('aria-label')) || 'The field', 40)); });
    if (out.length < 4) q('[data-unfx-zone="primary"], [data-unfx-zone="support"], [data-unfx-zone="evidence"]').forEach(el => add(el, 'Section', { primary: 'The figure', support: 'The facts', evidence: 'The evidence' }[el.dataset.unfxZone]));
    q('.bpx-src, .prs-ft-src').forEach(el => add(el, 'Source', short(txt(el).replace(/^Source\s·\s/, ''), 40)));
    const rank = [...out].sort((a, b) => b.b.w * b.b.h - a.b.w * a.b.h); rank.forEach((p, i) => { p.z = i + 1; });
    return out.sort((a, b) => Math.round(a.b.y / 16) - Math.round(b.b.y / 16) || a.b.x - b.b.x);
  }
  const partOf = (ps, comp) => (comp ? ps.find(p => p.key === comp.key) || ps.find(p => p.kind === comp.kind && p.name === comp.name) || null : null);

  /* ── Every number of a slide, for alerts: the native figures first, then the known value nodes, then text that reads as one ─ */
  const SKIP = '.dk2b-ix,.dk2b-row .prs-ar-k,.dk2b-row .prs-ar-cap,.dk2a-ax,.dk2a-trk-t,.dk2a-hz-t,.dk2a-th,.dk2a-ix,.dk2a-lead,.dk2a-acc-id,.dk2a-pop,.dk2a-em-k,.dk2a-tnote,.dk2a-acc-r,.dk2a-tl small,.dk2a-em-l small,.dk2-hd,.dk2-ft,.dk2-k,.dk2-tile-t,.dk2-period,.dk2-fy,.dk2-mesh,.dk2-keep,.dk2-cap,.dk2-rk,.dk2-ax,.dk2-key,.dk2-dv-n,.dk2-ag i,.dk2-ag em,.dk2-fo em,.dk2-cv-a,.dk2-cv-eb,.dk2-share-k,.dk2-days-d,.dk2-fg-l span,.dk2-today-l,.dkm-hd,.dkm-ft,.dkm-k,.dkm-tile-t,.dkm-period,.dkm-fy,.dkm-mesh,.dkm-keep,.bpx-hd,.prs-hd,.bpx-ft,.prs-ft,.unfx-footer,.bpx-axis,.bpx-tick,.crx-ax,.crx-fy,.crx-rl,.prs-nn,.prs-nt,.bpx-pg,.prs-ft-pg,.crx-k,.tlx-t,dt,.clm-cap,.clm-period,.prs-cap,.unfx-register-context,.prs-eb,.unfx-basis,.bpx-tip,.bpx-sr,.prs-sr,title,desc,.mx2-mesh,script,style';
  const RX = /(?<![\w$.,/+−-])([+−-]?\$\d[\d,]*(?:\.\d+)?\s?[KMB]?(?![\w])|[+−-]?\d[\d,]*(?:\.\d+)?%|\d[\d,]*(?:\.\d+)?\s(?:days?|years?|PB|EB|TB|TiB|min)\b|\d[\d,]*(?:\.\d+)?(?![\w%]))/g;
  const MON = /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/i, MONE = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s*$/i;
  function numOk(c, before, after) {
    if (/^\d{4}$/.test(c) && +c >= 1900 && +c <= 2099) return false;
    if (/^\d+$/.test(c) && (MON.test(after.trimStart()) || MONE.test(before))) return false;
    if (/^[\d,.]+$/.test(c) && /\b(last|next|past|the|within|over|every|first|in|for)\s*$/i.test(before) && /^\s*(months?|quarters?|weeks?|years?|days?|before|after)\b/i.test(after)) return false;
    return !!prsAlrParse(c);
  }
  function extras(slide, d, nat) {
    const id = d.ex.id; if (/^(cover|close)$/.test(id)) return [];
    const G = geo(slide), out = [], covered = nat.map(t => t.el).filter(Boolean), ps = parts(slide), cnt = {};
    const clash = b => out.concat(nat).some(t => { const o = t.b; const ix = Math.max(0, Math.min(o.x + o.w, b.x + b.w) - Math.max(o.x, b.x)), iy = Math.max(0, Math.min(o.y + o.h, b.y + b.h) - Math.max(o.y, b.y)); return ix * iy > 0.5 * Math.min(o.w * o.h, b.w * b.h); });
    const nameAt = node => {
      const own_ = ps.filter(p => p.el.contains(node)).sort((a, b) => a.b.w * a.b.h - b.b.w * b.b.h)[0]; if (own_) return own_.name;
      const dk = node.parentElement && node.parentElement.closest('[data-k]'), row = dk && dk.closest('.prs-row'), bar = row && row.querySelector('.prs-bp[data-k="' + CSS.escape(dk.dataset.k) + '"]'), bp = bar && ps.find(p => p.el === bar);
      if (bp) return bp.name;   /* a thin bar's label sits beside it */
      for (let e = node.parentElement, i = 0; e && e !== slide && i < 3; e = e.parentElement, i++) { const o = own(e).replace(new RegExp(RX.source, 'g'), '').replace(/^[\s·:,]+|[\s·:,]+$/g, ''); if (/[a-z]/i.test(o)) return short(o, 36); }
      return '';
    };
    const push = (el, txt0, name, ctx, b) => {
      const v = clean(txt0), P = prsAlrParse(v); if (!P || !b || b.w < 2 || clash(b)) return false;
      name = clean(name) || 'Figure'; cnt[name] = (cnt[name] || 0) + 1;
      out.push({ el, key: 'pcx:' + name + (cnt[name] > 1 ? '#' + cnt[name] : ''), name, ctx: short(ctx || '', 140), txt: v, P, v0: P.v, tab: id, b, fb: b, px: 7, py: 5, ex: id, pcx: true });
      covered.push(el); return true;
    };
    const known = (sel, nameOf, ctxOf) => slide.querySelectorAll(sel).forEach(el => { if (!seen(el) || covered.some(c => c === el || c.contains(el) || el.contains(c))) return; push(el, el.textContent, nameOf(el), ctxOf ? ctxOf(el) : '', G.of(el)); });
    known('.crx-big', el => figName(el.closest('.crx-rec') && el.closest('.crx-rec').querySelector('.crx-k')));
    known('.crx-v', el => { const p = el.parentElement; return figName(p && p.querySelector('.crx-k')); }, el => txt(el.parentElement && el.parentElement.querySelector('.crx-d')));
    known('.tlx-v', el => txt(el.closest('.tlx-tile') && el.closest('.tlx-tile').querySelector('.tlx-t')), el => txt(el.closest('.tlx-tile') && el.closest('.tlx-tile').querySelector('.tlx-s')));
    known('[data-dkm-num]', el => el.dataset.dkmNum, el => el.dataset.dkmCtx || '');   /* present-deck: the master's figures */
    known('[data-dk2-num]', el => el.dataset.dk2Num, el => el.dataset.dk2Ctx || '');   /* present-full: the master's figures */
    known('.prs-claim b.prs-fig', () => 'Subtitle figure', el => txt(el.closest('.prs-claim h1, .prs-claim')));
    known('.prs-fact dd', el => txt(el.parentElement && el.parentElement.querySelector('dt')), el => txt(el.parentElement && el.parentElement.querySelector('small')));
    known('.unfx-total', el => basis(el.parentElement && el.parentElement.querySelector('.unfx-basis')) || 'Total');
    known('.unfx-cut-label b', el => txt(el.parentElement && el.parentElement.querySelector('i')).split(' · ')[0]);
    known('.prs-led-r em', el => { const b = el.parentElement && el.parentElement.querySelector('b'); return own(b) || txt(b); });
    slide.querySelectorAll('svg.crx-chart').forEach(svg => { const Q = quarters(svg); [...svg.querySelectorAll('g.crx-b')].forEach((g, i) => { const t = g.querySelector('text.crx-ro'); if (t && seen(t) && prsAlrParse(t.textContent)) push(t, t.textContent, Q[i] || 'Quarter ' + (i + 1), 'Bookings in ' + (Q[i] || 'the quarter'), G.of(t)); }); });
    /* text that reads as a number, inside the slide's content */
    const w = document.createTreeWalker(slide, NodeFilter.SHOW_TEXT); let tn;
    while ((tn = w.nextNode())) {
      const s = tn.textContent; if (!/\d/.test(s)) continue;
      const pe = tn.parentElement; if (!pe || pe.closest(SKIP) || !seen(pe) || covered.some(c => c.contains(tn))) continue;
      const rx = new RegExp(RX.source, 'g'); let m, guard = 0;   /* its own regex: nameAt must never reset this scan */
      while ((m = rx.exec(s)) && guard++ < 200) {
        const c = m[1], i0 = m.index, before = s.slice(Math.max(0, i0 - 24), i0), after = s.slice(i0 + c.length, i0 + c.length + 24);
        if (!numOk(c, before, after)) continue;
        const r = document.createRange(); r.setStart(tn, i0); r.setEnd(tn, i0 + c.length);
        const b = G.box(r.getBoundingClientRect()); if (!b) continue;
        if (push(pe, c, nameAt(tn) || short(txt(pe).replace(c, '').replace(/^[\s·:,]+|[\s·:,]+$/g, ''), 36), txt(pe.closest('p, li, dd, div') || pe), b)) covered.pop();   /* a node may hold more than one number */
      }
    }
    return out;
  }
  function nums(slide) {
    const d = cur(); if (!slide || !d) return [];
    if (slide.__pcxN) return slide.__pcxN.list;
    let list = []; try { list = prsAlrTargets(slide, d); } catch (e) { err(e, 'nums'); }
    slide.__pcxN = { at: Date.now(), list }; return list;
  }

  /* ── The panel: Comments | Speaker notes; docked in stage mode, a drawer in full screen and on narrow screens ────────────── */
  const W = () => (innerWidth >= 1600 ? 392 : innerWidth >= 1360 ? 380 : 360);
  function mode() {
    if (!PRS.open || PRS.mode !== 'stage') return 'off';
    if (document.fullscreenElement) return 'fs';
    if (PRS.notes) return 'console';
    return innerWidth >= 1100 ? 'dock' : 'narrow';
  }
  const P_ = () => document.getElementById('pcx-panel');
  function build() {
    const tabC = E('button', null, [E('span', null, 'Comments'), E('em', 'pcx-cnt', '0', { id: 'pcx-cnt' })], { type: 'button', id: 'pcx-tab-c', 'aria-pressed': 'true', 'aria-controls': 'pcx-pc' });
    const tabN = E('button', null, E('span', null, 'Speaker notes'), { type: 'button', id: 'pcx-tab-n', 'aria-pressed': 'false', 'aria-controls': 'pcx-pn' });
    tabC.addEventListener('click', () => setTab('comments')); tabN.addEventListener('click', () => setTab('notes'));
    const x = E('button', 'pcx-x', prsXSvg(), { type: 'button', 'aria-label': 'Close comments (Esc)', title: 'Close (Esc)' }); x.addEventListener('click', () => drawer(false, true));
    const ta = E('textarea', 'pcx-ta', null, { id: 'pcx-ta', rows: '2', maxlength: '1200', placeholder: 'Add a note to this slide…', 'aria-label': 'Write a note or a comment' });
    const tag = E('button', 'pcx-tagb', [ic(I.tag, 15), E('span', null, 'Tag a part')], { type: 'button', id: 'pcx-tagb', title: 'Choose a part of the slide to comment on' });
    const add = E('button', 'pcx-add', 'Add note', { type: 'button', id: 'pcx-add', disabled: true });
    const att = E('div', 'pcx-att', null, { id: 'pcx-att', hidden: true });
    ta.addEventListener('input', () => { grow(ta); add.disabled = !ta.value.trim(); });
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); post(); } });
    tag.addEventListener('click', () => tagStart(tag)); add.addEventListener('click', () => post());
    const p = E('aside', 'pcx-panel', [
      E('header', 'pcx-ph', [E('div', 'pcx-seg', [tabC, tabN], { role: 'group', 'aria-label': 'Panel' }), x]),
      E('p', 'pcx-ctx', null, { id: 'pcx-ctx' }),
      E('section', 'pcx-pc', [E('div', 'pcx-list', null, { id: 'pcx-list' }),
        E('div', 'pcx-cmp', [att, ta, E('div', 'pcx-cmp-f', [tag, E('span', 'pcx-st', storeNote(), { id: 'pcx-st' }), add])])], { id: 'pcx-pc', 'aria-label': 'Comments on this slide' }),
      E('section', 'pcx-pn', E('div', 'pcx-pn-b', null, { id: 'pcx-pn-b' }), { id: 'pcx-pn', 'aria-label': 'Speaker notes', hidden: true }),
      E('p', 'pcx-sr', null, { id: 'pcx-sr', 'aria-live': 'polite' })], { id: 'pcx-panel', 'aria-label': 'Comments and speaker notes' });
    return p;
  }
  const grow = ta => { ta.style.height = 'auto'; ta.style.height = Math.min(180, Math.max(64, ta.scrollHeight + 2)) + 'px'; };
  const say = t => { const sr = document.getElementById('pcx-sr'); if (sr) { sr.textContent = ''; setTimeout(() => { sr.textContent = t; }, 30); } };
  function hudBtn() {
    const b = E('button', 'prs-hb pcx-hb', [ic(I.bubble, 16), E('span', null, 'Comments'), E('em', 'pcx-n', null, { hidden: true }), E('kbd', null, 'C')],
      { type: 'button', id: 'pcx-hb', 'aria-label': 'Comments (C)', title: 'Comments and speaker notes (C)', 'aria-pressed': 'false' });
    b.addEventListener('click', () => toggle(b)); return b;
  }
  function overlay() {
    const cv = document.getElementById('prs-canvas'); if (!cv) return null;
    let ov = document.getElementById('pcx-ov'); if (!ov || ov.parentNode !== cv) { if (ov) ov.remove(); ov = E('div', 'pcx-ov', null, { id: 'pcx-ov' }); cv.append(ov); }
    if (!cv.__pcx) {
      cv.__pcx = true;
      cv.addEventListener('pointermove', safe(hover, 'hover'), { passive: true });
      cv.addEventListener('pointerleave', () => hoverOff(220));
    }
    ov.style.setProperty('--k', (1 / (PRS.fit || 1)).toFixed(4));
    return ov;
  }
  function ensure() {
    if (PRS.mode !== 'stage' || !PRS.view || !PRS.root) return;
    let p = P_(); if (!p || p.parentNode !== PRS.view) { if (p) p.remove(); p = build(); PRS.view.append(p); setTab(S.tab, true); }
    const hud = PRS.root.querySelector('.prs-hud'); if (hud && !hud.querySelector('#pcx-hb')) { const after = hud.querySelector('#prs-hnotes'); const b = hudBtn(); if (after) after.after(b); else hud.append(b); }
    overlay();
  }
  function sync() {
    const r = PRS.root; if (!r) return;
    const m = mode(); if (m === 'off') { r.classList.remove('pcx-dock', 'pcx-drawer-on', 'pcx-fs'); return; }
    ensure();
    const dock = m === 'dock', w = W(); if (m !== 'fs' && m !== 'narrow') S.drawer = false;
    r.style.setProperty('--pcx-w', w + 'px');
    r.classList.toggle('pcx-dock', dock); r.classList.toggle('pcx-drawer-on', S.drawer); r.classList.toggle('pcx-fs', m === 'fs');
    const sw = dock ? innerWidth - w : innerWidth;
    r.classList.toggle('pcx-sw-m', dock && sw <= 1360); r.classList.toggle('pcx-sw-s', dock && sw <= 1180); r.classList.toggle('pcx-sw-xs', dock && sw <= 1000);
    const nc = document.getElementById('prs-notes-c'), home = document.getElementById('prs-notes'), mine = document.getElementById('pcx-pn-b');
    if (nc && home && mine) { if (PRS.notes) { if (nc.parentNode !== home) home.append(nc); } else if (nc.parentNode !== mine) mine.append(nc); }
    const b = document.getElementById('pcx-hb'); if (b) b.setAttribute('aria-pressed', String(!!S.drawer));
    const x = document.querySelector('#pcx-panel .pcx-x'); if (x) x.hidden = !S.drawer;
  }
  function refit() {
    const cv = document.getElementById('prs-canvas'); if (!cv) return;
    const aw = Math.max(1, innerWidth - W()), top = 46, bottom = innerWidth < 600 ? 110 : 72, ah = Math.max(1, innerHeight - top - bottom), s = Math.min(aw / 1920, ah / 1080);   /* the stage fit's own constants (unfx) */
    PRS.fit = s; cv.style.transform = `translate(${Math.round((aw - 1920 * s) / 2)}px,${Math.round(top + (ah - 1080 * s) / 2)}px) scale(${s})`;
    if (PRS.alr && PRS.alr.on && typeof prsAlrScale === 'function') { prsAlrScale(); prsAlrLink(); }
  }
  function setTab(t, quiet) {
    S.tab = t === 'notes' ? 'notes' : 'comments';
    const c = document.getElementById('pcx-tab-c'), n = document.getElementById('pcx-tab-n'); if (!c || !n) return;
    c.setAttribute('aria-pressed', String(S.tab === 'comments')); n.setAttribute('aria-pressed', String(S.tab === 'notes'));
    document.getElementById('pcx-pc').hidden = S.tab !== 'comments'; document.getElementById('pcx-pn').hidden = S.tab !== 'notes';
    if (!quiet) (S.tab === 'comments' ? c : n).focus({ preventScroll: true });
  }
  function drawer(on, back) {
    const m = mode(); if (on && m !== 'fs' && m !== 'narrow') return;
    S.drawer = !!on; sync();
    if (on) { setTab('comments', true); setTimeout(() => { const ta = document.getElementById('pcx-ta'); if (ta) ta.focus({ preventScroll: true }); }, 30); }
    else if (back) { const b = document.getElementById('pcx-hb'); if (b && b.offsetParent) b.focus({ preventScroll: true }); else try { PRS.root.focus({ preventScroll: true }); } catch (e) { /* none */ } }
    try { prsPing(); } catch (e) { /* none */ }
  }
  function toggle() {
    const m = mode();
    if (m === 'console') { prsToggleNotes(); if (mode() === 'narrow') drawer(true); else { setTab('comments', true); focusComposer(); } return; }
    if (m === 'dock') { setTab('comments', true); focusComposer(); return; }
    if (m === 'fs' || m === 'narrow') drawer(!S.drawer, S.drawer);
  }
  const focusComposer = () => { const ta = document.getElementById('pcx-ta'); if (ta) ta.focus({ preventScroll: true }); };

  /* ── The list: this slide's notes and comments ───────────────────────────────────────────────────────────────────────────── */
  function me() { let u = {}, r = {}; try { u = prsUser() || {}; } catch (e) { /* none */ } try { r = prsRole(PRS.role) || {}; } catch (e) { /* none */ } return { id: u.id || 'me', name: u.name || 'You', rn: r.n || '', rf: r.full || '' }; }
  function ago(t) {
    const s = Math.max(0, (Date.now() - t) / 1000); if (s < 45) return 'just now';
    const m = Math.round(s / 60); if (m < 60) return m + ' min ago'; const h = Math.round(m / 60); if (h < 24) return h + ' h ago';
    const d = Math.round(h / 24); if (d === 1) return 'yesterday'; if (d < 7) return d + ' days ago';
    return new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  }
  const chip = (comp, cls) => E('span', 'pcx-chip' + (cls ? ' ' + cls : ''), [E('em', null, comp.kind), E('b', null, comp.label || comp.name)]);
  function render() {
    const d = cur(), list = document.getElementById('pcx-list'); if (!d || !list) return;
    const id = d.ex.id, items = load(id), open = items.filter(c => !c.res), res = items.filter(c => c.res);
    const slide = active(), ps = parts(slide);
    const ctx = document.getElementById('pcx-ctx'); if (ctx) ctx.replaceChildren(E('b', null, String(PRS.idx + 1).padStart(2, '0')), E('span', null, (typeof PRS_TABN !== 'undefined' && PRS_TABN[id]) || d.ex.name), E('i', null, open.length ? open.length + ' open' + (res.length ? ' · ' + res.length + ' resolved' : '') : res.length ? res.length + ' resolved' : ''));
    let pin = 0; const nums_ = new Map(); open.forEach(c => { if (c.comp) nums_.set(c.id, ++pin); });
    const row = c => {
      const p = c.comp ? partOf(ps, c.comp) : null, n = nums_.get(c.id), mine = c.by && c.by.id === me().id;
      const head = E('div', 'pcx-it-h', [c.comp ? (n ? E('span', 'pcx-pin-s', String(n), { 'aria-hidden': 'true' }) : E('span', 'pcx-pin-s pcx-pin-o', null, { 'aria-hidden': 'true' })) : E('span', 'pcx-note-s', ic(I.note, 13), { 'aria-hidden': 'true' }),
        c.comp ? E('button', 'pcx-chipb' + (p ? '' : ' gone'), chip(c.comp), { type: 'button', title: p ? 'Show it on the slide' : 'Not on this slide now', 'aria-label': (p ? 'Show on the slide: ' : 'Not on this slide now: ') + c.comp.kind + ' · ' + (c.comp.label || c.comp.name) }) : E('span', 'pcx-chip pcx-chip-n', E('b', null, 'Slide note'))]);
      const cb = head.querySelector('.pcx-chipb'); if (cb && p) cb.addEventListener('click', () => flash(p));
      const t = S.edit === c.id ? editBox(c) : E('p', 'pcx-it-t', c.text);
      const acts = E('span', 'pcx-acts', [
        actBtn(c.res ? I.undo : I.check, c.res ? 'Reopen' : 'Resolve', () => resolve(c)),
        actBtn(I.edit, 'Edit', () => { S.edit = c.id; render(); const ta = document.querySelector('#pcx-list .pcx-eta'); if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } }),
        delBtn(c)]);
      const meta = E('div', 'pcx-it-m', [E('span', 'pcx-by', [E('b', null, mine ? 'You' : (c.by && c.by.name) || 'Someone'), c.by && c.by.rn ? ' · ' + c.by.rn : ''], { title: c.by && c.by.rf ? (mine ? 'You' : c.by.name) + ' · ' + c.by.rf : null }),
        E('time', 'pcx-t', ago(c.at), { datetime: new Date(c.at).toISOString(), 'data-at': String(c.at), title: new Date(c.at).toLocaleString('en-GB') }), c.ed ? E('span', 'pcx-ed', 'edited') : null, c.res ? E('span', 'pcx-rs', [ic(I.check, 12), 'Resolved']) : null, S.edit === c.id ? null : acts]);
      const it = E('article', 'pcx-it' + (c.res ? ' res' : ''), [head, t, meta], { 'data-cid': c.id, tabindex: '-1', 'aria-label': (n ? 'Comment ' + n + ' on ' + c.comp.kind + ' · ' + (c.comp.label || c.comp.name) : c.comp ? 'Comment on ' + c.comp.kind : 'Note') + (c.res ? ', resolved' : '') });
      if (p && !c.res) { const on = () => { hl(p, true); pinOn(c.id, true); }, off = () => { hl(null); pinOn(c.id, false); };
        it.addEventListener('pointerenter', on); it.addEventListener('pointerleave', off); it.addEventListener('focusin', on); it.addEventListener('focusout', e => { if (!it.contains(e.relatedTarget)) off(); }); }
      return it;
    };
    const kids = [];
    if (!items.length) kids.push(E('div', 'pcx-empty', [E('b', null, 'Nothing on this slide yet'), E('p', null, 'Write a note for the whole slide, or press Tag a part to comment on one figure, tile, bar or row.')]));
    else if (!open.length) kids.push(E('div', 'pcx-empty pcx-empty-s', [E('b', null, 'All resolved'), E('p', null, 'Nothing open on this slide.')]));
    open.forEach(c => kids.push(row(c)));
    if (res.length) {
      const tg = E('button', 'pcx-rg', [ic(I.chev, 14, S.showRes ? 'open' : ''), E('span', null, 'Resolved'), E('em', null, String(res.length))], { type: 'button', 'aria-expanded': String(S.showRes) });
      tg.addEventListener('click', () => { S.showRes = !S.showRes; render(); const b = document.querySelector('#pcx-list .pcx-rg'); if (b) b.focus({ preventScroll: true }); });
      kids.push(tg); if (S.showRes) res.forEach(c => kids.push(row(c)));
    }
    list.replaceChildren(...kids);
    counts(open.length); composer();
    const st = document.getElementById('pcx-st'); if (st) st.textContent = storeNote();
  }
  function actBtn(d, label, fn) { const b = E('button', 'pcx-ab', ic(d, 15), { type: 'button', 'aria-label': label, title: label }); b.addEventListener('click', fn); return b; }
  function delBtn(c) {
    const b = E('button', 'pcx-ab', ic(I.del, 15), { type: 'button', 'aria-label': 'Delete', title: 'Delete' });
    b.addEventListener('click', () => {
      if (!b.dataset.arm) { b.dataset.arm = '1'; b.classList.add('arm'); b.replaceChildren('Delete?'); b.setAttribute('aria-label', 'Press again to delete'); setTimeout(() => { if (b.isConnected && b.dataset.arm) { delete b.dataset.arm; b.classList.remove('arm'); b.replaceChildren(ic(I.del, 15)); b.setAttribute('aria-label', 'Delete'); } }, 2600); return; }
      const id = cur().ex.id, L = load(id), k = L.findIndex(x => x.id === c.id); if (k >= 0) L.splice(k, 1); keep(id);
      render(); paint(); say(c.comp ? 'Comment deleted' : 'Note deleted'); focusComposer();
    });
    return b;
  }
  function editBox(c) {
    const ta = E('textarea', 'pcx-ta pcx-eta', null, { rows: '2', maxlength: '1200', 'aria-label': 'Edit the text' }); ta.value = c.text;
    const save = E('button', 'pcx-add', 'Save', { type: 'button' }), cancel = E('button', 'pcx-ghost', 'Cancel', { type: 'button' });
    const done = ok => { if (ok) { const v = ta.value.trim(); if (!v) return; c.text = v; c.ed = Date.now(); keep(cur().ex.id); say('Saved'); } const id = c.id; S.edit = null; render(); const it = document.querySelector('#pcx-list [data-cid="' + id + '"] .pcx-ab[aria-label="Edit"]'); if (it) it.focus({ preventScroll: true }); };
    save.addEventListener('click', () => done(true)); cancel.addEventListener('click', () => done(false));
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); done(true); } });
    ta.addEventListener('input', () => { grow(ta); save.disabled = !ta.value.trim(); });
    setTimeout(() => grow(ta), 0);
    S.editDone = done;
    return E('div', 'pcx-edit', [ta, E('div', 'pcx-edit-f', [cancel, save])]);
  }
  function resolve(c) {
    const id = cur().ex.id; c.res = !c.res; c.resAt = c.res ? Date.now() : null; keep(id);
    render(); paint(); say(c.res ? 'Resolved' : 'Reopened');
    const it = document.querySelector('#pcx-list [data-cid="' + c.id + '"]'); if (it) it.focus({ preventScroll: true }); else focusComposer();
  }
  function counts(n) {
    const c = document.getElementById('pcx-cnt'); if (c) c.textContent = String(n);
    const b = document.getElementById('pcx-hb'); if (b) { const em = b.querySelector('em.pcx-n'); em.textContent = String(n); em.hidden = !n; b.setAttribute('aria-label', 'Comments' + (n ? ', ' + n + ' open on this slide' : '') + ' (C)'); }
  }
  function composer() {
    const ta = document.getElementById('pcx-ta'), att = document.getElementById('pcx-att'), add = document.getElementById('pcx-add'); if (!ta || !att || !add) return;
    if (S.comp) {
      const x = E('button', 'pcx-ab pcx-attx', prsXSvg(), { type: 'button', 'aria-label': 'Remove the tag', title: 'Remove the tag' });
      x.addEventListener('click', () => { S.comp = null; composer(); focusComposer(); });
      att.replaceChildren(E('span', 'pcx-att-l', 'On'), chip(S.comp), x); att.hidden = false;
      ta.placeholder = 'Comment on ' + S.comp.kind.toLowerCase() + ' · ' + (S.comp.label || S.comp.name) + '…'; add.textContent = 'Add comment';
    } else { att.replaceChildren(); att.hidden = true; ta.placeholder = 'Add a note to this slide…'; add.textContent = 'Add note'; }
    add.disabled = !ta.value.trim();
  }
  function post() {
    const ta = document.getElementById('pcx-ta'), d = cur(); if (!ta || !d) return; const v = ta.value.trim(); if (!v) return;
    const u = me(), c = { id: 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), text: v, comp: S.comp ? { key: S.comp.key, kind: S.comp.kind, name: S.comp.name, label: S.comp.label } : null, by: { id: u.id, name: u.name, rn: u.rn, rf: u.rf }, at: Date.now(), res: false };
    load(d.ex.id).push(c); const ok = keep(d.ex.id);
    ta.value = ''; grow(ta); S.comp = null; render(); paint(true, c.id);
    say((c.comp ? 'Comment added' : 'Note added') + (ok ? '' : ' · kept until you reload'));
    const it = document.querySelector('#pcx-list [data-cid="' + c.id + '"]'); if (it) { it.scrollIntoView({ block: 'nearest' }); it.classList.add('new'); setTimeout(() => it.classList.remove('new'), 900); }
    ta.focus({ preventScroll: true });
  }
  function focusItem(cid) {
    const m = mode(); if (m === 'fs' || m === 'narrow') { if (!S.drawer) { S.drawer = true; sync(); } }
    else if (m === 'console') prsToggleNotes();
    setTab('comments', true);
    const it = document.querySelector('#pcx-list [data-cid="' + cid + '"]'); if (!it) return;
    it.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); it.focus({ preventScroll: true });
    it.classList.add('flash'); setTimeout(() => it.classList.remove('flash'), 900);
  }

  /* ── On the slide: pins (numbered, at a corner clear of every number), the highlight, the alert bells ───────────────────── */
  function hl(p, soft) {
    const ov = overlay(); if (!ov) return; let h = ov.querySelector('.pcx-hl');
    if (!p) { if (h) h.classList.remove('on'); return; }
    if (!h) { h = E('i', 'pcx-hl', null, { 'aria-hidden': 'true' }); ov.prepend(h); }
    const pad = 8; h.style.cssText = `left:${p.b.x - pad}px;top:${p.b.y - pad}px;width:${p.b.w + pad * 2}px;height:${p.b.h + pad * 2}px`;
    h.classList.toggle('soft', !!soft); requestAnimationFrame(() => h.classList.add('on'));
  }
  function flash(p) { hl(p); clearTimeout(S.flashT); S.flashT = setTimeout(() => hl(null), 1400); }
  const pinOn = (cid, on) => { const p = document.querySelector('#pcx-ov .pcx-pin[data-cid="' + cid + '"]'); if (p) p.classList.toggle('on', on); };
  function paint(fresh, newId) {
    const ov = overlay(), slide = active(), d = cur(); if (!ov || !slide || !d) return;
    ov.querySelectorAll('.pcx-pin, .pcx-bell').forEach(n => n.remove());
    if (slide.__pcxN) slide.__pcxN = null;
    const ps = parts(slide), ns = nums(slide), k = 1 / (PRS.fit || 1), sz = 24 * k, gap = 4 * k;
    const taken = ns.map(t => t.b);
    /* the bells: every alert of this person on this slide, on its number */
    let here = []; try { here = prsAlrHere().filter(a => a.ex === d.ex.id); } catch (e) { here = []; }
    here.forEach(a => { const t = ns.find(x => x.key === a.key); if (!t) return;
      const bx = t.b.x + t.b.w, by = t.b.y; taken.push({ x: bx - 10 * k, y: by - 10 * k, w: 20 * k, h: 20 * k });
      const b = E('button', 'pcx-bell' + (a.paused ? ' paused' : ''), ic(I.bell, 11), { type: 'button', style: `left:${bx}px;top:${by}px`, 'data-key': a.key, 'aria-label': 'Alert on ' + t.name + ', ' + t.txt + ': ' + prsAlrSay(a, t.P) + (a.paused ? ', paused' : '') + '. Edit it', title: prsCap(prsAlrSay(a, t.P)) + (a.paused ? ' · paused' : '') });
      b.addEventListener('click', e => { e.stopPropagation(); alertOpen(t, b); }); ov.append(b); });
    /* the pins */
    let n = 0;
    load(d.ex.id).filter(c => !c.res).forEach(c => {
      if (!c.comp) return; n++; const p = partOf(ps, c.comp); if (!p) return;
      const B = p.b, cs = [[B.x + B.w + gap, B.y - gap], [B.x - gap, B.y - gap], [B.x + B.w + gap, B.y + B.h + gap], [B.x - gap, B.y + B.h + gap], [B.x + B.w + sz * .8, B.y + sz * .2]];
      const hit = ([x, y]) => taken.some(o => x + sz / 2 > o.x && x - sz / 2 < o.x + o.w && y + sz / 2 > o.y && y - sz / 2 < o.y + o.h) || x < sz / 2 || y < sz / 2 || x > 1920 - sz / 2 || y > 1080 - sz / 2;
      const at = cs.find(c_ => !hit(c_)) || cs[0]; taken.push({ x: at[0] - sz / 2, y: at[1] - sz / 2, w: sz, h: sz });
      const pin = E('button', 'pcx-pin' + (fresh && c.id === newId && !reduced() ? ' fresh' : ''), String(n), { type: 'button', style: `left:${at[0]}px;top:${at[1]}px`, 'data-cid': c.id, 'aria-label': 'Comment ' + n + ': ' + p.kind + ' · ' + p.label, title: n + ' · ' + p.kind + ' · ' + p.label });
      pin.addEventListener('click', e => { e.stopPropagation(); focusItem(c.id); flash(p); });
      pin.addEventListener('pointerenter', () => { hl(p, true); const it = document.querySelector('#pcx-list [data-cid="' + c.id + '"]'); if (it) it.classList.add('on'); });
      pin.addEventListener('pointerleave', () => { hl(null); const it = document.querySelector('#pcx-list [data-cid="' + c.id + '"]'); if (it) it.classList.remove('on'); });
      ov.append(pin);
    });
  }
  function settle(slide, cap) {
    if (reduced() || !slide) return Promise.resolve();
    const as = slide.getAnimations({ subtree: true }).filter(a => { try { return a.effect && a.effect.getTiming().iterations !== Infinity; } catch (e) { return false; } });
    return Promise.race([Promise.allSettled(as.map(a => a.finished)), new Promise(r => setTimeout(r, cap || 1400))]);
  }
  function after() {
    const ov = overlay(); if (ov) ov.querySelectorAll('.pcx-pin, .pcx-bell, .pcx-hb2').forEach(n => n.remove());
    hl(null); S.hov = null; if (S.edit) S.edit = null;
    render();
    const my = ++S.seq;
    setTimeout(() => { const s = active(); settle(s).then(() => { if (my === S.seq) paint(); }); }, reduced() ? 0 : 40);
  }

  /* ── Hover outside alert mode: a small bell beside a number, to set an alert on it ──────────────────────────────────────── */
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  function hover(e) {
    if (mode() === 'fs' || mode() === 'off' || PRS.layer || (PRS.alr && PRS.alr.on) || PRS.grid || !fine.matches) { hoverOff(0); return; }
    if (e.target && e.target.closest && e.target.closest('.pcx-hb2, .pcx-bell, .pcx-pin')) { clearTimeout(S.hideT); return; }
    const cv = document.getElementById('prs-canvas'), slide = active(); if (!cv || !slide) return;
    const r = cv.getBoundingClientRect(), f = PRS.fit || 1, x = (e.clientX - r.left) / f, y = (e.clientY - r.top) / f;
    const ns = nums(slide), pad = 4;
    const t = ns.filter(n => x >= n.b.x - pad && x <= n.b.x + n.b.w + pad && y >= n.b.y - pad && y <= n.b.y + n.b.h + pad).sort((a, b) => a.b.w * a.b.h - b.b.w * b.b.h)[0];
    if (t) {
      clearTimeout(S.hideT);
      if (S.hov && S.hov.key === t.key) return;
      clearTimeout(S.hovT); S.hovT = setTimeout(() => hoverOn(t), S.hov ? 0 : 260);
    } else if (S.hov) { const b = S.hov.b; if (!(x >= b.x - 30 && x <= b.x + b.w + 40 && y >= b.y - 40 && y <= b.y + b.h + 10)) hoverOff(200); }
    else clearTimeout(S.hovT);
  }
  function hoverOn(t) {
    const ov = overlay(); if (!ov || PRS.layer) return;
    let a = null; try { a = prsAlrOf(t); } catch (e) { a = null; }
    ov.querySelectorAll('.pcx-hb2').forEach(n => n.remove()); S.hov = t; if (a) return;   /* it carries a bell already */
    const b = E('button', 'pcx-hb2', [ic(I.bell, 12), E('span', null, 'Alert')], { type: 'button', style: `left:${t.b.x + t.b.w}px;top:${t.b.y + t.b.h / 2}px`, 'aria-label': 'Set an alert on ' + t.name + ', ' + t.txt, title: 'Set an alert on ' + t.name + ' · ' + t.txt });
    b.addEventListener('click', e => { e.stopPropagation(); alertOpen(t, b); });
    b.addEventListener('pointerleave', () => hoverOff(220)); ov.append(b);
  }
  function hoverOff(ms) {
    clearTimeout(S.hovT); clearTimeout(S.hideT);
    S.hideT = setTimeout(() => { if (PRS.layer && PRS.layer.type === 'pcx-alert') return; const ov = document.getElementById('pcx-ov'); if (ov) ov.querySelectorAll('.pcx-hb2').forEach(n => n.remove()); S.hov = null; }, ms || 0);
  }

  /* ── Tag mode (a native layer): every part focusable in reading order; Tab or the arrows move, Enter attaches, Esc cancels ── */
  function tagStart(trigger) {
    const slide = active(); if (!slide || PRS.mode !== 'stage') return;
    if (PRS.alr && PRS.alr.on) prsAlrMode(false);
    const ps = parts(slide); if (!ps.length) { prsToast('Nothing on this slide can be tagged'); return; }
    const el = E('div', 'pcx-tag', null, { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Tag a part of the slide' });
    const field = E('div', 'pcx-tag-f');
    ps.forEach((p, i) => {
      const b = E('button', 'pcx-tg', E('span', 'pcx-tg-l', [E('em', null, p.kind), ' ', E('b', null, p.label)]), { type: 'button', 'data-i': String(i), 'aria-label': p.kind + ' · ' + p.label, style: 'z-index:' + p.z });
      b.addEventListener('click', () => pick(p)); b.addEventListener('pointerenter', () => b.focus({ preventScroll: true })); field.append(b);
    });
    const cancel = E('button', 'pcx-tag-c', 'Cancel', { type: 'button' }); cancel.addEventListener('click', () => prsLayerClose());
    const hint = E('div', 'pcx-tag-h', [ic(I.tag, 16), E('b', null, 'Choose a part to comment on'), E('span', null, [E('kbd', null, 'Tab'), ' moves', E('i'), E('kbd', null, 'Enter'), ' attaches', E('i'), E('kbd', null, 'Esc'), ' cancels']), cancel]);
    el.append(field, hint);
    const place = () => {
      const cv = document.getElementById('prs-canvas'), rr = PRS.root.getBoundingClientRect(), cr = cv.getBoundingClientRect(), f = PRS.fit || 1;
      [...field.children].forEach((b, i) => { const p = ps[i], pad = 6; b.style.left = (cr.left - rr.left + (p.b.x - pad) * f) + 'px'; b.style.top = (cr.top - rr.top + (p.b.y - pad) * f) + 'px'; b.style.width = ((p.b.w + pad * 2) * f) + 'px'; b.style.height = ((p.b.h + pad * 2) * f) + 'px';
        b.classList.toggle('lb-dn', (p.b.y - pad) * f < 44); });
    };
    S.tagHide = S.drawer; if (S.drawer) PRS.root.classList.add('pcx-tag-hide');
    PRS.root.classList.add('pcx-tagging'); hoverOff(0);
    const TL = { type: 'pcx-tag', el, trigger, place,
      keys: e => {
        const bs = [...field.querySelectorAll('.pcx-tg')], i = bs.indexOf(document.activeElement), k = e.key, go = j => { e.preventDefault(); const b = bs[(j + bs.length) % bs.length]; if (b) b.focus({ preventScroll: true }); };
        if (k === 'ArrowRight' || k === 'ArrowDown') { go(i + 1); return true; }
        if (k === 'ArrowLeft' || k === 'ArrowUp') { go(i < 0 ? bs.length - 1 : i - 1); return true; }
        if (k === 'Home') { go(0); return true; } if (k === 'End') { go(bs.length - 1); return true; }
        if ((k === 'Enter' || k === ' ') && i >= 0) { e.preventDefault(); bs[i].click(); return true; }
        return true;
      },
      focus: () => { if (PRS.layer !== TL) return; const b = field.querySelector('.pcx-tg'); if (b) b.focus({ preventScroll: true }); },
      onClose: () => { PRS.root.classList.remove('pcx-tagging', 'pcx-tag-hide'); S.tagHide = false; } };
    prsLayerOpen(TL);
  }
  function pick(p) {
    S.comp = { key: p.key, kind: p.kind, name: p.name, label: p.label };
    prsLayerClose(true); setTab('comments', true); composer(); focusComposer(); flash(p);
  }

  /* ── The alert popover: Alert on <label> · <value>; saved into the native store, so the bar, the bells and Your alerts see it ── */
  const CONDS = [{ k: 'above', n: 'Rises above' }, { k: 'below', n: 'Falls below' }, { k: 'move', n: 'Changes by %' }];
  function alertOpen(t, trigger) {
    if (!t || !t.P || PRS.mode !== 'stage') return;
    let old = null; try { old = prsAlrOf(t); } catch (e) { old = null; }
    if (old && (old.cond === 'drop' || old.cond === 'rise')) { more(t); return; }
    const P = t.P, v0 = t.v0, step = prsAlrOut(prsAlrStep(P, prsAlrIn(v0, P)), P);
    const st = { cond: old ? old.cond : prsAlrBadUp(t) ? 'above' : 'below', x: old ? old.x : v0, pct: old && old.cond === 'move' ? old.x : 10, note: (old && old.note) || '' };
    if (old && old.cond === 'move') st.x = v0;
    const el = E('div', 'pcx-pop', null, { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pcx-pop-h' });
    const x = E('button', 'pcx-x', prsXSvg(), { type: 'button', 'aria-label': 'Close (Esc)' }); x.addEventListener('click', () => prsLayerClose());
    const quote = t.ctx && t.ctx !== t.name ? (() => { const k = t.ctx.indexOf(t.txt); return E('p', 'pcx-pop-q', k < 0 ? t.ctx : [t.ctx.slice(0, k), E('mark', null, t.txt), t.ctx.slice(k + t.txt.length)]); })() : null;
    const seg = E('div', 'pcx-pop-seg', CONDS.map(c => { const b = E('button', null, c.n, { type: 'button', 'data-k': c.k, 'aria-pressed': String(st.cond === c.k) }); b.addEventListener('click', () => { st.cond = c.k; fill(); }); return b; }), { role: 'group', 'aria-label': 'When' });
    const pre = E('span', 'pcx-pop-pre'), suf = E('span', 'pcx-pop-suf'), inp = E('input', 'pcx-pop-in', null, { type: 'text', inputmode: 'decimal', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Threshold', id: 'pcx-pop-in' });
    const today = E('span', 'pcx-pop-today', ['today ', E('b', null, t.txt)]), sent = E('p', 'pcx-pop-sent', null, { 'aria-live': 'polite' }), bad = E('p', 'pcx-pop-bad', null, { hidden: true });
    const note = E('textarea', 'pcx-pop-note', null, { rows: '2', maxlength: '240', placeholder: 'Why it matters (optional)', 'aria-label': 'Note, optional' }); note.value = st.note;
    const moreB = E('button', 'pcx-pop-more', [E('span', null, 'More options'), E('i', null, 'how often, who hears')], { type: 'button' }); moreB.addEventListener('click', () => more(t));
    const del = old ? E('button', 'pcx-pop-del', 'Delete', { type: 'button' }) : null, cancel = E('button', 'pcx-ghost', 'Cancel', { type: 'button' }), save = E('button', 'pcx-add', old ? 'Save alert' : 'Set alert', { type: 'button' });
    cancel.addEventListener('click', () => prsLayerClose());
    const parse = () => { const n = Number(String(inp.value).replace(/[,\s$%]/g, '').replace(/−/g, '-')); return isFinite(n) && String(inp.value).trim() !== '' ? n : null; };
    const value = () => { const n = parse(); if (n == null) return null; if (st.cond === 'move') return n > 0 && n <= 1000 ? n : null; return prsAlrOut(n, P); };
    function fill(typing) {
      const chg = st.cond === 'move';
      seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === st.cond)));
      pre.textContent = chg ? '' : P.u === 'money' ? '$' : ''; suf.textContent = chg ? '%' : P.u === 'money' ? P.sc : P.u === 'pct' ? '%' : P.u === 'unit' ? P.sfx : '';
      if (!typing) inp.value = chg ? String(st.pct) : prsAlrInTxt(prsAlrIn(st.x, P), prsAlrStep(P, prsAlrIn(v0, P)));
      inp.style.width = Math.max(3, String(inp.value).length + 1) + 'ch';
      const v = value(); bad.hidden = v != null; bad.textContent = chg ? 'Enter a percentage above 0.' : 'Enter a number.'; save.disabled = v == null;
      const a = { cond: st.cond, x: v == null ? (chg ? st.pct : st.x) : v };
      sent.replaceChildren('Tell me when ', E('b', null, prsAlrLow(t.name)), ' ', prsAlrSay(a, P) + (chg ? ' from today’s ' + t.txt : '') + '.');
    }
    inp.addEventListener('input', () => { const n = value(); if (n != null) { if (st.cond === 'move') st.pct = n; else st.x = n; } fill(true); });
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); if (!save.disabled) save.click(); return; }
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); const sg = e.key === 'ArrowUp' ? 1 : -1;
        if (st.cond === 'move') st.pct = Math.max(1, Math.min(1000, (st.pct || 0) + sg)); else st.x = prsAlrRound((st.x || 0) + sg * step, step); fill(); }
    });
    note.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); if (!save.disabled) save.click(); } });
    save.addEventListener('click', () => {
      const v = value(); if (v == null) return;
      let L = []; try { L = prsAlrMine(); } catch (e) { L = []; }
      const u = me(), now = Date.now(), d = cur(), rec = old ? L.find(a => a.id === old.id) : null;
      const a = rec || { id: 'al' + now.toString(36) + Math.floor(Math.random() * 1296).toString(36), created: now, owner: u.id, v0, txt0: t.txt, freq: 'live', once: false, to: [{ k: 'me', id: u.id, name: u.name }], paused: false, src: 'present-collab' };
      Object.assign(a, { where: prsAlrWhere(), ex: t.ex, tab: t.tab, key: t.key, name: t.name, P, cond: st.cond, x: v, note: note.value.trim(), updated: now, slide: d ? d.ex.name : '' });
      if (!rec) L.unshift(a);
      let ok = false; try { ok = prsAlrKeep(); } catch (e) { ok = false; }
      const key = t.key; prsLayerClose(true);
      prsToast((rec ? 'Alert updated · ' : 'Alert set · ') + t.name + ' ' + prsAlrSay(a, P) + (ok ? ' · saved in this browser' : ' · this browser keeps nothing, so for this session only'));
      try { prsAlrSync(); } catch (e) { /* none */ }
      refocus(key);
    });
    if (del) del.addEventListener('click', () => {
      if (!del.dataset.arm) { del.dataset.arm = '1'; del.textContent = 'Delete this alert?'; setTimeout(() => { if (del.isConnected) { delete del.dataset.arm; del.textContent = 'Delete'; } }, 2600); return; }
      let L = []; try { L = prsAlrMine(); } catch (e) { L = []; } const k = L.findIndex(a => a.id === old.id); if (k >= 0) L.splice(k, 1); try { prsAlrKeep(); } catch (e) { /* none */ }
      const key = t.key; prsLayerClose(true); prsToast('Alert deleted · ' + old.name); try { prsAlrSync(); } catch (e) { /* none */ } refocus(key, true);
    });
    el.append(
      E('header', 'pcx-pop-hd', [E('div', null, [E('p', 'pcx-pop-eb', [ic(I.bell, 13), old ? 'Edit the alert on' : 'Alert on']), E('h3', null, [E('span', null, t.name), E('i', null, ' · '), E('b', null, t.txt)], { id: 'pcx-pop-h' })]), x]),
      quote || E('span', 'pcx-pop-q0'),
      E('div', 'pcx-pop-bd', [seg, E('label', 'pcx-pop-row', [E('span', 'pcx-pop-lb', 'Threshold'), E('span', 'pcx-pop-box', [pre, inp, suf]), today], { for: 'pcx-pop-in' }), bad, sent, note, moreB]),
      E('footer', 'pcx-pop-ft', [del, E('span', 'pcx-pop-st', [E('b', null, S.ok === false ? 'This browser blocks storage' : 'Saved in this browser'), E('span', null, 'Mock: nothing is sent')]), cancel, save]));
    fill();
    const place = () => {
      const tr = trigger && trigger.isConnected ? trigger.getBoundingClientRect() : null, cv = document.getElementById('prs-canvas').getBoundingClientRect(), f = PRS.fit || 1;
      const r = { left: cv.left + t.b.x * f, top: cv.top + t.b.y * f, right: cv.left + (t.b.x + t.b.w) * f, bottom: cv.top + (t.b.y + t.b.h) * f };
      const vw = innerWidth - (PRS.root.classList.contains('pcx-dock') ? W() : 0), vh = innerHeight, w = Math.min(344, vw - 24); el.style.width = w + 'px';
      const h = el.offsetHeight || 380; let top = r.bottom + 12, below = true; if (top + h > vh - 12) { top = r.top - h - 12; below = false; } if (top < 12) top = Math.max(12, vh - h - 12);
      const left = Math.max(12, Math.min(vw - w - 12, r.left)); el.style.left = left + 'px'; el.style.top = top + 'px';
      el.style.transformOrigin = `${Math.max(0, Math.min(w, (tr ? tr.left : r.left) - left + 10))}px ${below ? '0' : '100%'}`;
    };
    hoverOff(0); if (S.hov) S.hov = null;
    const L = { type: 'pcx-alert', el, trigger, place, keys: e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); if (!save.disabled) save.click(); } return true; },
      focus: () => { if (PRS.layer !== L) return; inp.focus({ preventScroll: true }); inp.select(); },   /* the native focus timer can outlive a fast Esc */
      onClose: () => {   /* focus goes back to the number's own control: the alert-mode target, its bell, or the stage */
        if (!L.trigger || !L.trigger.isConnected || L.trigger.classList.contains('pcx-hb2')) L.trigger = document.querySelector('#pcx-ov .pcx-bell[data-key="' + CSS.escape(t.key) + '"]') || PRS.root;
        const ov = document.getElementById('pcx-ov'); if (ov) ov.querySelectorAll('.pcx-hb2').forEach(n => n.remove()); S.hov = null; } };
    prsLayerOpen(L);
    requestAnimationFrame(place);
  }
  /* after a save or a delete: redraw, then give focus back to the number's own control */
  function refocus(key, gone) {
    const inMode = PRS.alr && PRS.alr.on;
    if (inMode) { try { prsAlrPlace(); } catch (e) { /* none */ } }
    paint();
    setTimeout(() => {
      let t = null;
      if (inMode) { const k = (PRS.alr.ts || []).findIndex(x => x.key === key); t = document.querySelector('#prs-alr-ov .prs-alr-t[data-i="' + k + '"]'); }
      else if (!gone) t = document.querySelector('#pcx-ov .pcx-bell[data-key="' + CSS.escape(key) + '"]');
      try { (t || PRS.root).focus({ preventScroll: true }); } catch (e) { /* none */ }
    }, reduced() ? 90 : 140);
  }
  /* the native editor for the same number: how often, who hears, the email */
  function more(t) {
    prsLayerClose(true);
    const go = () => { const k = (PRS.alr && PRS.alr.ts || []).findIndex(x => x.key === t.key); if (k < 0) return; const b = document.querySelector('#prs-alr-ov .prs-alr-t[data-i="' + k + '"]'); prsAlrOpen(k, b); };
    if (!PRS.alr || !PRS.alr.on) { prsAlrMode(true); setTimeout(go, reduced() ? 120 : 380); } else go();
  }

  /* ── Install: wrappers only ─────────────────────────────────────────────────────────────────────────────────────────────── */
  function install() {
    if (window.__pcxInstalled) return; window.__pcxInstalled = true; probe();
    const prev = { fit: prsFit, show: prsShow, back: prsBack, notes: prsNotesFill, targets: prsAlrTargets, draw: prsAlrDraw };
    prsFit = function () { try { sync(); } catch (e) { err(e, 'sync'); } const r = prev.fit.apply(this, arguments); try { if (PRS.root && PRS.root.classList.contains('pcx-dock') && PRS.mode === 'stage') refit(); overlay(); if (PRS.layer && PRS.layer.place && /^pcx-/.test(PRS.layer.type)) PRS.layer.place(); } catch (e) { err(e, 'fit'); } return r; };
    prsShow = function () { const r = prev.show.apply(this, arguments); try { if (PRS.mode === 'stage') after(); } catch (e) { err(e, 'show'); } return r; };
    prsBack = function () {
      try {
        if (!PRS.layer && PRS.mode === 'stage') {
          const ae = document.activeElement;
          if (S.edit && S.editDone) { S.editDone(false); return undefined; }
          if (S.drawer) { drawer(false, true); return undefined; }   /* the drawer closes at once; a draft stays in its field */
          if (ae && ae.closest && ae.closest('#pcx-panel') && /^(TEXTAREA|INPUT)$/.test(ae.tagName)) { ae.blur(); try { PRS.root.focus({ preventScroll: true }); } catch (e) { /* none */ } return undefined; }
        }
      } catch (e) { err(e, 'back'); }
      return prev.back.apply(this, arguments);
    };
    prsNotesFill = function () {
      const r = prev.notes.apply(this, arguments);
      try { const el = document.getElementById('prs-notes-c'), h = el && el.querySelector('h3'), cl = PRS.cur && PRS.cur.claim; if (h && cl) h.after(E('div', 'pcx-claim', [E('span', null, 'The claim'), E('p', null, cl)])); } catch (e) { err(e, 'notes'); }
      return r;
    };
    prsAlrTargets = function (slide, d) { const nat = prev.targets.apply(this, arguments); try { return slide && d ? nat.concat(extras(slide, d, nat)) : nat; } catch (e) { err(e, 'targets'); return nat; } };
    prsAlrDraw = function () {
      const r = prev.draw.apply(this, arguments);
      try {
        const ov = document.getElementById('prs-alr-ov'), ts = (PRS.alr && PRS.alr.ts) || [], nat = ts.filter(t => !t.pcx).length; if (!ov) return r;
        ov.querySelectorAll('[data-i]').forEach(n => { const i = +n.getAttribute('data-i'), t = ts[i]; if (!t || !t.pcx) return; n.classList.add('pcx-x'); n.style.setProperty('--d', Math.round(Math.min(nat * 90 + (i - nat) * 12, 640)) + 'ms'); });
        ov.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.prs-alr-t.pcx-x'); if (!b) return; e.stopPropagation(); e.preventDefault(); const t = ts[+b.dataset.i]; if (t) alertOpen(t, b); }, true);
      } catch (e) { err(e, 'draw'); }
      return r;
    };
    window.addEventListener('keydown', e => {
      if (!PRS.open || PRS.mode !== 'stage' || PRS.layer || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target; if (t && ((t.tagName && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) || t.isContentEditable)) return;
      if (e.key === 'c' || e.key === 'C') { e.preventDefault(); toggle(); }
    }, true);
    document.addEventListener('fullscreenchange', () => { try { if (PRS.mode === 'stage') { sync(); setTimeout(() => { if (PRS.mode === 'stage') paint(); }, 120); } } catch (e) { err(e, 'fs'); } });
    setInterval(() => { document.querySelectorAll('#pcx-list time.pcx-t[data-at]').forEach(n => { n.textContent = ago(+n.dataset.at); }); }, 30000);
    window.__pcx = { parts: () => parts(active()), nums: () => nums(active()), mode, state: () => ({ tab: S.tab, drawer: S.drawer, comp: S.comp, ok: S.ok }), key: skey, toggle, tag: () => tagStart(document.getElementById('pcx-tagb')), alertOpen, paint };
    if (PRS.open && PRS.mode === 'stage') { prsFit(); after(); }
  }
  const until = Date.now() + 120000;
  (function boot() { if (window.__c360FirstRender && window.__mx2Installed && typeof prsAlrTargets === 'function') install(); else if (Date.now() < until) setTimeout(boot, 100); })();
})();

/* pht3 · One presentation detail tooltip: native context, hover/focus/touch, no private hidden-node scraping.
   Ephemeral UI only. It lives outside the scaled canvas, follows full-screen ownership and never changes native facts. */
(() => {
  'use strict';
  const BOTTOM='.dk2-body > .dk2-chart,.bpx-ev,.dk2-relbody';
  const EXTRA='.prs-bp,.bpx-thin-i,.bpx-reg-r,.dk2-rr,.iz3-quant-row,.ddl-dv-r2,.prs-pt-mr,g[data-g],.prs-key li[data-hl]';
  const META = new WeakMap(), RAW = new WeakMap(), SEL = '[data-dk2-part],[data-dk2-num],[data-pht-breakdown],.dk2-tile,.tlx-tile,.dch-chart,.dk2-chart,.bpx-ev,.dk2-big,.dk2-sup,.crx-rec,.crx-q8,.crx-lq,.dk2-hd,.dk2-cv,.dk2-dv,'+EXTRA;
  const clean = t => String(t == null ? '' : t).replace(/\s+/g, ' ').trim();
  const txt = n => clean(n && n.textContent), cut = (t, n) => t.length > n ? t.slice(0, n - 1) + '…' : t;
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  let tip = null, target = null, pending = null, timer = null, leaveTimer = null, warmUntil = 0, animation = null, touch = null, suppressClick = null, hovered = null, tipHover = false, suspendHover = false, lastPoint = null, owner = 'pointer', focusNode = null, lastInput = 'pointer', lastDown = -Infinity, anchorPoint = null, dismissedFocus = null;
  let tipsOn = false;
  const active = () => document.querySelector('#prs-canvas .prs-slide:not(.prs-leave):not(.dk2-out)');
  const enabled = () => tipsOn && typeof PRS !== 'undefined' && PRS.open && PRS.mode === 'stage' && !PRS.layer;
  const reduce = () => typeof prsReduced === 'function' ? prsReduced() : matchMedia('(prefers-reduced-motion: reduce)').matches;
  function remember(n) {
    if (!RAW.has(n)) RAW.set(n, { title: n.getAttribute('title'), svg: n.querySelector(':scope > title'), described: n.getAttribute('aria-describedby'), svgChildren: [...n.querySelectorAll('title')].filter(t=>t.ownerSVGElement), children: [...n.querySelectorAll('[title]')].map(el => ({ el, title: el.getAttribute('title') })) });
    return RAW.get(n);
  }
  function muteDataTitle(n) {
    if(!n||n.closest('.dk2-keep,button,a,input,textarea,select'))return;
    const r=remember(n);n.removeAttribute('title');
    r.children.forEach(v=>{if(!v.el.closest('button,a,input,textarea,select'))v.el.removeAttribute('title');});
    r.svgChildren.forEach(t=>{if(t.parentNode)t.remove();});
    if(r.svg){if(!n.hasAttribute('aria-label'))n.setAttribute('aria-label',txt(r.svg));if(r.svg.parentNode)r.svg.remove();}
  }
  function muteSlide(s) {
    if(!s)return;const nodes=[...s.querySelectorAll(SEL)].filter(n=>!n.closest('.dk2-keep,button,a,input,textarea,select'));
    nodes.forEach(remember);nodes.forEach(muteDataTitle);
  }
  function ensureToggle() {
    const hud=typeof PRS!=='undefined'&&PRS.root&&PRS.root.querySelector('.prs-hud');if(!hud)return;
    let b=hud.querySelector('#pht3-toggle');
    if(!b){b=el('button','prs-hb pht3-toggle');b.id='pht3-toggle';b.type='button';b.append(el('i','pht3-switch'),el('span',null,'Tooltips'),el('em','pht3-toggle-state'));b.addEventListener('click',()=>setTooltips(!tipsOn));
      const ref=hud.querySelector('#prs-hal');if(ref)hud.insertBefore(b,ref);else hud.append(b);}
    b.setAttribute('aria-pressed',String(tipsOn));b.setAttribute('aria-label','Tooltips '+(tipsOn?'on':'off')+': '+(tipsOn?'disable':'enable')+' chart and metric details');b.querySelector('.pht3-toggle-state').textContent=tipsOn?'On':'Off';
  }
  function setTooltips(on) {tipsOn=!!on;hide();suspendHover=false;dismissedFocus=null;ensureToggle();muteSlide(active());return tipsOn;}
  function eligible(n) {
    const s = n && n.closest('.prs-slide');
    if (!s || s !== active() || !enabled() || n.closest('.dk2-keep,[hidden],.bpx-support,.prs-leave,.dk2-out,.dk2-mesh,.pcx-ov')) return false;
    if(n.closest('[aria-hidden="true"]')&&!n.closest(BOTTOM))return false;   // visible decorative breakdown graphics use their semantic parent/label
    const m = META.get(s); if (m && (m.print || m.thumb)) return false;
    return !!n.getClientRects().length && getComputedStyle(n).visibility !== 'hidden';
  }
  function find(node) {
    if (!(node instanceof Element)) return null;
    if (node.closest('.pht3-tooltip,button,a,input,textarea,select,.pcx-panel,.prs-alr-ov')) return null;
    let n = node.closest(SEL);
    if(n&&n.matches('.dk2-chart,.bpx-ev,.dk2-relbody'))n=node.closest(EXTRA+',g[data-g],g[data-k],.iz3-quant,.dk2-reg,svg,table')||n;
    if(n&&n.closest(BOTTOM)&&n.closest('[aria-hidden="true"]'))n=n.closest('[data-dk2-part],'+EXTRA)||n;
    // Numeric children borrow the meaningful component identity; data-mark groups retain their own exact point.
    if (n && n.matches('[data-dk2-num]') && !n.matches('[data-dk2-part]')) n = n.closest('.dk2-tile,.tlx-tile,[data-dk2-part],.dk2-big,.dk2-sup') || n;
    return n && eligible(n) ? n : null;
  }
  // Only compatible native values become a mini exhibit; do not graph mixed periods/units or invent observations.
  function scalar(t) {
    const m = /^(\$?)([+−-]?\d[\d,]*(?:\.\d+)?)([KMB%]?)(?:\s*(PB|EB|TB|TiB|days?|years?|yrs|min|×))?$/.exec(clean(t));
    if (!m) return null; const v = Number(m[2].replace(/,/g, '').replace('−','-')); if (!Number.isFinite(v)) return null;
    const unit = m[1] ? 'money' : m[3] === '%' ? 'percent' : m[4] || 'count';
    const k = ({ K:1e3, M:1e6, B:1e9 }[m[3]] || 1);
    return { value:v*k, unit, text:clean(t) };
  }
  function compactFacts(strings) {
    const rows = [], seen = new Set(), push = (k,v) => { const key=k.toLowerCase()+'|'+v; if (!seen.has(key) && rows.length<3) { rows.push({k,v});seen.add(key); } };
    for (const line of strings) for (const part0 of line.split(/\s*[·;]\s*/)) {
      const part=clean(part0); let m;
      if ((m=/^(\d[\d,]*) of (\d[\d,]*) (.+)$/i.exec(part))) push(cut(m[3],38),m[1]+' / '+m[2]);
      else if ((m=/^n\s*=\s*(\d+)$/i.exec(part))) push('Observations',m[1]);
      else if ((m=/^(\d[\d,]*) (deals?|bids?|bookings?|systems?|arrays?|renewals?|cases?)\b/i.exec(part))) push(/^bookings?$/i.test(m[2])?'Booking count':m[2].charAt(0).toUpperCase()+m[2].slice(1),m[1]);
      else if (/^FY\d\d(?:\s*Q\d)?(?:[–-]FY\d\d)?$/.test(part)) push('Period',part);
      else if (/^(Watch|On track|At risk|Not recorded)$/i.test(part)) push('Status',part);
      else if (/^[+−-]?\d[\d,.]* pts$/i.test(part)) push('Difference',part);
      else if (/^\$[\d,.]+[KMB]?$/.test(part)) push('Recorded amount',part);
    }
    return rows;
  }
  function miniPlot(plot) {
    const ns='http://www.w3.org/2000/svg', sv=(tag,a,text) => { const n=document.createElementNS(ns,tag); for(const k in a)n.setAttribute(k,String(a[k]));if(text!=null)n.textContent=text;return n; };
    const data=plot.rows.slice(0,4), W=276, left=82, right=58, bw=W-left-right, H=data.length*25+20, max=Math.max(...data.map(r=>r.number.value))||1;
    const svg=sv('svg',{viewBox:'0 0 '+W+' '+H,class:'pht3-mini',role:'img','aria-label':plot.caption+': '+data.map(r=>r.k+' '+r.v).join('; ')});
    svg.append(sv('line',{x1:left,x2:left+bw,y1:H-9,y2:H-9,stroke:'#DCE5EB','stroke-width':1}));
    data.forEach((r,i)=>{const y=i*25+6;svg.append(sv('text',{x:0,y:y+11,class:'pht3-mini-label'},cut(r.k,13)),sv('rect',{x:left,y,width:r.number.value>0?Math.max(2,bw*r.number.value/max):0,height:12,rx:3,fill:'#006BA2',opacity:r.selected?1:.42,'data-pht-value':r.number.value,'data-pht-label':r.k}),sv('text',{x:W,y:y+11,'text-anchor':'end',class:'pht3-mini-value'},r.v));});
    const wrap=el('div','pht3-plot');wrap.append(el('p','pht3-plot-caption',plot.caption),svg);return wrap;
  }
  /* pht4 · the card's one visual. Drawn only from the figures the hovered mark carries; nothing is computed beyond a share of
     the parts shown. Kinds: trend (where a quarter sits in its 8), split (parts of a whole), meter, scale, pair. */
  const X3H=()=>window.__dk2Adapters&&window.__dk2Adapters.__x3||null;
  const grad=(c,deg)=>{const H=X3H();return H&&H.x3Grad?H.x3Grad(c,deg==null?90:deg):c;};
  const paint=(c,on)=>{const H=X3H();return H&&H.x3Fill&&document.getElementById('dlx-defs')?H.x3Fill(c,!!on):on?'#FF6A1F':c;};
  const pct=(v,t)=>{const x=t>0?100*v/t:0;return (x>0&&x<1?'<1':String(Math.round(x)))+'%';};
  function vizNode(v) {
    const ns='http://www.w3.org/2000/svg', sv=(tag,a,text)=>{const n=document.createElementNS(ns,tag);for(const k in a)n.setAttribute(k,String(a[k]));if(text!=null)n.textContent=text;return n;};
    const wrap=el('div','pht4-viz pht4-v-'+v.k);if(v.cap)wrap.append(el('p','pht3-plot-caption',v.cap));
    if(v.k==='trend'){
      const P=(v.pts||[]).slice(0,12),n=P.length;if(n<2)return null;
      const W=304,H=82,slot=W/n,bw=Math.min(22,slot*.58),floor=52,top=17,max=Math.max(...P.map(q=>q.v||0))||1,row=v.at==null;
      const svg=sv('svg',{viewBox:'0 0 '+W+' '+H,class:'pht4-trend',role:'img','aria-label':(v.cap||'Trend')+': '+P.map(q=>(q.fy||'')+' '+q.l+' '+(q.t||'none')).join('; ')});
      svg.append(sv('line',{x1:0,x2:W,y1:floor+.5,y2:floor+.5,class:'pht4-floor'}));
      const peak=row?P.reduce((b,q,i)=>(q.v>P[b].v?i:b),0):-1;let fy0=null;
      P.forEach((q,i)=>{const on=i===v.at,x=i*slot+(slot-bw)/2,h=q.v>0?Math.max(3,(floor-top)*q.v/max):0,r=Math.min(5,h/2);
        if(h>0)svg.append(sv('path',{d:`M${x.toFixed(1)},${floor}V${(floor-h+r).toFixed(1)}Q${x.toFixed(1)},${(floor-h).toFixed(1)} ${(x+r).toFixed(1)},${(floor-h).toFixed(1)}H${(x+bw-r).toFixed(1)}Q${(x+bw).toFixed(1)},${(floor-h).toFixed(1)} ${(x+bw).toFixed(1)},${(floor-h+r).toFixed(1)}V${floor}Z`,
          fill:row?paint(v.c||'#2B7FD9'):on?paint('#2B7FD9',v.hot):'#C9DDF2',class:'pht4-col'+(on?' pht4-on':''),'data-pht-value':q.v,'data-pht-label':(q.fy||'')+' '+q.l}));
        else svg.append(sv('rect',{x:x.toFixed(1),y:floor-2,width:bw.toFixed(1),height:2,rx:1,class:'pht4-stub'}));
        if((on||i===peak)&&q.t)svg.append(sv('text',{x:Math.max(18,Math.min(W-18,x+bw/2)).toFixed(1),y:(floor-h-5).toFixed(1),'text-anchor':'middle',class:'pht4-tv'},q.t));
        svg.append(sv('text',{x:(x+bw/2).toFixed(1),y:floor+14,'text-anchor':'middle',class:'pht4-tx'+(on?' pht4-on':'')},q.l+(q.cur&&!on?'':'')));
        if(q.fy&&q.fy!==fy0){fy0=q.fy;svg.append(sv('text',{x:(i*slot+2).toFixed(1),y:floor+27,class:'pht4-tfy'},q.fy));if(i)svg.append(sv('line',{x1:(i*slot).toFixed(1),x2:(i*slot).toFixed(1),y1:floor+4,y2:floor+28,class:'pht4-tick'}));}
      });
      wrap.append(svg);return wrap;
    }
    if(v.k==='split'){
      const parts=(v.parts||[]).filter(q=>q.v>0).slice(0,6),t=parts.reduce((a,q)=>a+q.v,0);if(!parts.length||!(t>0))return null;
      const bar=el('div','pht4-split');bar.setAttribute('role','img');bar.setAttribute('aria-label',(v.cap||'Split')+': '+parts.map(q=>q.n+' '+q.t+' ('+pct(q.v,t)+')').join('; '));
      parts.forEach(q=>{const i=el('i');i.style.flex=Math.max(q.v/t,.012)+' 1 0';i.style.background=grad(q.c);i.dataset.phtValue=q.v;i.dataset.phtLabel=q.n;bar.append(i);});
      const list=el('ul','pht4-legend');parts.forEach(q=>{const li=el('li',q.on?'pht4-on':null),d=el('i');d.style.background=grad(q.c,180);li.append(d,el('span',null,cut(q.n,26)),el('b',null,q.t),el('em',null,pct(q.v,t)));list.append(li);});
      wrap.append(bar,list);return wrap;
    }
    if(v.k==='meter'||v.k==='scale'){
      const hi=v.hi||v.max||100,x=Math.max(0,Math.min(100,100*(v.v||0)/hi)),tr=el('div','pht4-track'),f=el('i');f.style.width=x+'%';f.style.background=grad(v.c||'#2B7FD9');tr.append(f);
      if(v.k==='scale'){const m=el('b');m.style.left=x+'%';m.style.borderColor=v.c||'#2B7FD9';tr.append(m);if(v.was!=null){const w=el('em');w.style.left=Math.max(0,Math.min(100,100*v.was/hi))+'%';tr.append(w);}}
      tr.setAttribute('role','img');tr.setAttribute('aria-label',(v.cap||'Scale')+': '+(v.t||v.v)+' of '+hi);
      const ends=el('div','pht4-ends');ends.append(el('span',null,v.lt||(v.k==='scale'?'0':'')),el('span',null,v.rt||String(hi)));
      wrap.append(tr,ends);if(v.k==='scale'&&v.was!=null){const k=el('p','pht4-key');const o=el('i');k.append(o,document.createTextNode(' '+(v.wasL||'A year ago')+' '+Math.round(v.was)));wrap.append(k);}
      return wrap;
    }
    if(v.k==='pair'){
      const R=(v.rows||[]).slice(0,5),max=Math.max(...R.map(r=>r.v||0))||1;if(R.length<2)return null;
      const g=el('div','pht4-pair');g.setAttribute('role','img');g.setAttribute('aria-label',(v.cap||'Comparison')+': '+R.map(r=>r.n+' '+r.t).join('; '));
      R.forEach(r=>{const row=el('div',r.on?'pht4-on':null),tr=el('span','pht4-pb'),f=el('i');f.style.width=(r.v>0?Math.max(1.5,100*r.v/max):0)+'%';f.style.background=grad(r.c||'#2B7FD9');f.dataset.phtValue=r.v;f.dataset.phtLabel=r.n;tr.append(f);row.append(el('span','pht4-pl',cut(r.n,18)),tr,el('b',null,r.t));g.append(row);});
      wrap.append(g);return wrap;
    }
    return null;
  }
  function captionFor(n, primary) {
    const s=n.closest('.prs-slide');if(primary)return txt(s.querySelector('.dch-chart .dch-cap'))||'Primary chart';
    const root=n.closest('.dk2-chart,.bpx-ev');if(!root)return 'Supporting data';
    const caps=[...root.querySelectorAll(':scope > .dk2-cap')];if(!caps.length)return 'Supporting data';
    const host=n.closest('.iz3-quant,.dk2-reg,.dk2-plot,svg,table')||n;
    const x=host.getBoundingClientRect().left;
    return txt(caps.slice().sort((a,b)=>Math.abs(a.getBoundingClientRect().left-x)-Math.abs(b.getBoundingClientRect().left-x))[0]);
  }
  function detail(n) {
    const s=n.closest('.prs-slide'), R=s.__dk2||{}, raw=remember(n), chart=n.matches('.dch-chart,.dk2-chart,.bpx-ev,.iz3-quant,.dk2-reg,svg,table'), tile=n.matches('.dk2-tile,.tlx-tile'), hero=n.matches('.dk2-big,.crx-rec,.crx-q8,.crx-lq');
    const primary=!!n.closest('.dch-chart')||hero;
    let trace=primary?R.lead&&R.lead.trace||[]:R.chart&&R.chart.trace||[];
    if(hero&&s.dataset.dk2==='ltv')trace=(R.chart&&R.chart.trace||[]).filter(t=>/^Cost to |^Overhead$/i.test(t.label||''));
    let name=clean(n.dataset.dk2Name||n.dataset.dk2Num||txt(n.querySelector('.dk2-tile-t,.tlx-t,.dk2-k,.dk2-supk,dt,.crx-k,.dk2-cap')));
    let value=clean(n.dataset.dk2Value||txt(n.querySelector('.dk2-tile-v,.tlx-v,.dk2-bigv,.dk2-supv,dd,.crx-v,.crx-big'))||(n.matches('[data-dk2-num]')?txt(n):''));
    const aria=clean(n.getAttribute('aria-label')), native=clean(raw.title||aria), legacyBand=n.matches('.prs-bp,.bpx-thin-i'), legacyRow=n.matches('.bpx-reg-r');
    if(legacyBand){const m=/^([^:]+):\s*([^·]+)(?:\s*·\s*(.*))?$/.exec(native);if(m){name=clean(m[1]);value=clean(m[2]);}}
    if(legacyRow){name=txt(n.querySelector(':scope > span'))||name;value=txt(n.querySelector('.bpx-v'))||clean(txt(n.querySelector(':scope > b')).split(' · ')[0]);}
    if(n.matches('.prs-key li[data-hl]')){name=txt(n.querySelector('span'));value=txt(n.querySelector('b'));}
    if(n.matches('g[data-g]')){const root=n.closest(BOTTOM),key=root&&root.querySelector('.prs-key li[data-hl="'+CSS.escape(n.dataset.g)+'"]');if(key){name=txt(key.querySelector('span'));value=txt(key.querySelector('b'));}}
    const exact=trace.find(t=>clean(t.label)===name);
    if(exact&&!value)value=clean(exact.shown);
    if(!name)name=chart?'Chart detail':n.matches('.dk2-hd')?'Account review':cut(aria.split(':')[0]||txt(n),70);
    if(!name)return null;
    const strings=[],add=t=>{t=clean(t);if(t&&t!==name&&t!==value&&!strings.includes(t))strings.push(t);};
    if(tile){
      add(txt(n.querySelector('.dk2-tile-s,.tlx-s')));
      const v=n.querySelector('[data-iz3-native-context]');if(v)add(v.dataset.iz3NativeContext);
      raw.children.forEach(v=>add(v.title));
      const key=clean(n.querySelector('[data-iz3-native-label]')&&n.querySelector('[data-iz3-native-label]').dataset.iz3NativeLabel||name).toLowerCase();
      const c=R.strip&&R.strip.cells.find(c=>clean(c.k).toLowerCase()===key);if(c)add(c.s);
      if(s.__tlx){const c=s.__tlx.cells.find(c=>clean(c.l).toLowerCase().startsWith(name.toLowerCase()));if(c)add(c.d);add(s.__tlx.win&&s.__tlx.win.label);}
    }
    add(raw.title);add(raw.svg&&raw.svg.textContent);add(txt(n.querySelector('.dk2-d,.dk2-supd,small,.crx-d')));
    if(exact)add(exact.line);if(!chart)add(aria);
    let rows=compactFacts(strings), plot=null, ratio=null, note='';
    const current=scalar(value), pairs=tile?[...n.querySelectorAll('.dk2-pair')]:[];
    if(pairs.length>1){rows=pairs.map(p=>{const number=txt(p.querySelector('[data-dk2-num]')),word=txt(p.querySelector('.dk2-word'));return {k:word.split(' · ')[0],v:number+(/\bdays?\b/i.test(word)?' days':'')};});value='';note=strings.find(t=>/^similar\b/i.test(t))||'';}
    // A record cell gets the other NOW facts from the SAME native row, not a paragraph explaining the whole page.
    const cell=n.closest('.dk2-chart td'), tr=cell&&cell.closest('tr');
    if(tr){const table=tr.closest('table'),heads=[...table.querySelectorAll('thead th')].map(txt),cells=[...tr.children];
      rows=cells.slice(1,3).map((c,i)=>({k:heads[i+1],v:txt(c)})).filter(r=>!name.includes(r.k));
      note=/Median age/i.test(name)?'Age of currently open cases · at the as-of date':clean(cell.dataset.dk2Ctx);}
    if(chart)name=clean(txt(n.querySelector('.dch-cap,.dk2-cap'))||aria||name);
    const mixedBids=/won.*lost|lost.*won/i.test(aria)&&trace.some(t=>String(t.shown).includes('/'));
    let candidates=trace.filter(t=>t.label&&t.shown&&!/^(axis|caption|model inputs|model periods)$/i.test(clean(t.label)))
      .map(t=>({k:clean(t.label),v:clean(t.shown),number:scalar(t.shown),src:t.src||'',selected:clean(t.label)===name})).filter(r=>r.number&&r.number.value>=0);
    if(exact&&exact.src&&!chart)candidates=candidates.filter(r=>r.src===exact.src);
    if(chart&&!primary){
      let panel=n.matches('.iz3-quant,.dk2-reg,svg,table')?n:null;
      if(!panel&&lastPoint){const under=document.elementFromPoint(lastPoint.x,lastPoint.y);if(under&&n.contains(under))panel=under.closest('.iz3-quant,.dk2-reg,svg,table');}
      const labels=panel?new Set([...panel.querySelectorAll('[data-dk2-name]')].map(x=>clean(x.dataset.dk2Name))):null;
      if(labels&&labels.size)candidates=candidates.filter(r=>labels.has(r.k));
      else if(new Set(candidates.map(r=>r.src)).size>1)candidates=[];
      if(panel)name=captionFor(panel,false);
    }
    if(!tile&&!tr&&!mixedBids&&candidates.length>=2){
      const dim=name.includes(':')?name.split(':')[0]:null;if(dim&&!chart)candidates=candidates.filter(r=>r.k.startsWith(dim+':'));
      const unit=!hero&&current&&current.unit||candidates[0].number.unit;candidates=candidates.filter(r=>r.number.unit===unit);
      if(candidates.length>=2){const at=candidates.findIndex(r=>r.selected),start=at>=0?Math.max(0,Math.min(at-1,candidates.length-4)):0;
        plot={caption:captionFor(n,primary),rows:candidates.slice(start,start+4)};rows=[];}
    }
    if(plot&&s.dataset.dk2==='ltv'&&primary)plot.caption=hero?'Modelled cost drivers':'Model revenue by status';
    if(hero&&(R.sup||[]).length)rows=(R.sup||[]).slice(0,2).map(t=>({k:t.k,v:t.v}));
    if(chart&&n.querySelector('table')){
      const t=n.querySelector('table'),heading=txt(t.querySelector('thead th:nth-child(2)'));
      const data=[...t.querySelectorAll('tbody tr')].slice(0,4).map(row=>({k:txt(row.querySelector('th')),v:txt(row.querySelector('td')),number:scalar(txt(row.querySelector('td')))})).filter(r=>r.number&&r.number.value>=0);
      plot=data.length>=2?{caption:heading+' by category',rows:data}:null;rows=[];
    }
    // Discount cuts all use the SAME lifetime KPI window; never compare them with the four-quarter hero.
    if(tile&&s.dataset.dk2==='pr'&&/discount|small deals|large deals/i.test(name)&&R.strip){
      const peers=R.strip.cells.filter(c=>/^(discount off list|on small deals|on large deals)$/i.test(c.k)).map(c=>({k:/^discount off list$/i.test(c.k)?'All bookings':c.k.replace(/^on /i,'').replace(/^./,c=>c.toUpperCase()),v:c.v,number:scalar(c.v),selected:clean(c.k).toLowerCase()===name.toLowerCase()}));
      if(peers.length>=2&&peers.every(r=>r.number&&r.number.unit==='percent')){plot={caption:'Discount off list · all records',rows:peers};rows=compactFacts(strings).slice(0,2);}
    }
    if(!plot&&current&&current.unit==='percent'&&current.value>=0&&current.value<=100)ratio={value:current.value,label:'Native percentage scale',end:'100%'};
    if(n.matches('g[data-g]'))note=clean(n.closest('svg').getAttribute('aria-label'));
    const pair=/^(\d[\d,.]*) of (\d[\d,.]*)$/.exec(value);
    if(!plot&&pair&&+pair[2].replace(/,/g,'')>0)ratio={value:100*+pair[1].replace(/,/g,'')/+pair[2].replace(/,/g,''),label:'Recorded scale',end:pair[2]};
    if(!note){const short=strings.flatMap(t=>t.split(/\s*[·;]\s*/)).find(t=>t.length<=110&&t!==name&&t!==value&&!t.includes(name)&&!t.includes(value)&&!/^Source\b|\br3\w*|\bM\.|PRS_|__dk2/.test(t)&&!/^\d|^\$/.test(t));note=short||'';}
    if(legacyBand){
      const row=n.closest('.prs-row'),band=n.closest('.prs-band')||row&&row.querySelector('.prs-band');
      const peers=band?[...band.querySelectorAll(':scope > .prs-bp')].map(p=>{const m=/^([^:]+):\s*([^·]+)/.exec((RAW.get(p)&&RAW.get(p).title)||p.getAttribute('title')||'');return m?{k:clean(m[1]),v:clean(m[2]),number:scalar(m[2]),selected:clean(m[1])===name}:null;}).filter(p=>p&&p.number):[];
      const period=txt(row&&row.querySelector('.prs-row-k'))||'Native product-line breakdown';
      if(peers.length>=2){const at=peers.findIndex(p=>p.selected),start=at<0?0:Math.max(0,Math.min(at-1,peers.length-4));plot={caption:period,rows:peers.slice(start,start+4)};}
      const share=/(?:^|·)\s*([\d.]+%)/.exec(native);if(share)rows=[{k:'Share',v:share[1]}];note=plot?'':period;
    }
    if(legacyRow){
      const change=txt(n.querySelector('.bpx-d'));if(change)rows=[{k:'Change vs previous period',v:change}];
      const k=n.dataset.hl,M=typeof PRS!=='undefined'&&PRS.M;if(M&&M.bk&&!M.port&&k){
        const cur=(M.bk.mix||[]).find(r=>r.k===k),prev=(M.bk.pmix||[]).find(r=>r.k===k);
        const peers=[{k:'Last 12 months',v:cur?prsM(cur.v):'$0',number:{value:cur?cur.v:0,unit:'money'},selected:true},{k:'12 months before',v:prev?prsM(prev.v):'$0',number:{value:prev?prev.v:0,unit:'money'}}];
        if(cur||prev)plot={caption:'Native bookings by period',rows:peers};
      }note='Native Bookings product-line register';
    }
    if(s.dataset.dk2==='bk'&&!legacyBand&&!legacyRow&&R.big&&R.big.label)note=R.big.label.split(' · ')[0];
    if(n.matches('.dk2-hd')){value='';rows=[{k:'Scope',v:PRS.scope&&PRS.scope.kind==='acct'?'Single account':'Aggregate scope'},{k:'Audience',v:PRS.aud==='customer'?'Customer':'Internal'}];note='';}
    // ex3 pilot marks carry their own compact native facts (at most three) and a short note; they replace the generic rows/plot
    const fx=n.dataset&&n.dataset.ex3Facts;if(fx){try{const F=JSON.parse(fx);if(Array.isArray(F)&&F.length){rows=F.slice(0,3).map(r=>({k:clean(r.k),v:clean(r.v)}));plot=null;ratio=null;note=clean(n.dataset.ex3Note||'');}}catch(e){/* the generic card stands */}}
    // pht4: a mark may carry one visual for its card (data-ex3-viz, written by the slide from figures it already shows)
    let viz=null;const vz=n.dataset&&n.dataset.ex3Viz;if(vz){try{viz=JSON.parse(vz);}catch(e){viz=null;}}
    if(viz){plot=null;ratio=null;if(!fx){rows=[];note=clean(n.dataset.ex3Note||'');}
      if(viz.k==='split'){const names=new Set((viz.parts||[]).map(q=>clean(q.n).toLowerCase()));rows=rows.filter(r=>{const k=clean(r.k).toLowerCase().replace(/…$/,'');return !names.has(k)&&![...names].some(x=>x.startsWith(k)||k.startsWith(x));});}
      if(Array.isArray(viz.hide)){const H=new Set(viz.hide.map(x=>clean(x).toLowerCase()));rows=rows.filter(r=>!H.has(clean(r.k).toLowerCase()));}}
    // pht4: a card with no visual of its own draws one from its own figures, and only where the reading is certain:
    // a percentage on its scale; facts of the figure's unit that add up to it; the figure's 8 quarters behind a headline number;
    // or, for a bare figure, where it stands beside its neighbours in the same list.
    const num=x=>{const m=/^\$?(\d[\d,]*(?:\.\d+)?)\s*([KMB]?)(%?)/.exec(clean(x));if(!m)return null;const v=Number(m[1].replace(/,/g,''))*({K:1e3,M:1e6,B:1e9}[m[2]]||1);return Number.isFinite(v)?{v,u:/^\$/.test(clean(x))?'money':m[3]?'percent':'count'}:null;};
    if(!viz&&hero&&s.dataset.dk2!=='ltv'){
      const T=(R.lead&&R.lead.trace||[]).map(t=>{const m=/^(FY\d\d)\s+(Q\d)(.*)$/.exec(clean(t.label)),q=num(t.shown);return m?{l:m[2],fy:m[1],v:q?q.v:0,t:q?clean(t.shown):'',cur:/to date|from today/.test(m[3]),u:q?q.u:null}:null;}).filter(Boolean);
      const us=new Set(T.filter(q=>q.u).map(q=>q.u));
      if(T.length>=4&&us.size===1&&T.some(q=>q.v>0)){viz={k:'trend',cap:txt(s.querySelector('.dch-chart .dch-cap'))||'By fiscal quarter',pts:T};plot=null;ratio=null;}
    }
    if(!viz&&!plot&&!ratio){
      const PAL=['#2B7FD9','#0FB5A0','#F0A31C','#E0607E'], whole=num(value);
      if(whole&&whole.u==='percent'&&whole.v<=100)viz={k:'meter',cap:'On its scale, 0 to 100%',v:whole.v,hi:100,lt:'0',rt:'100%'};
      else if(whole&&whole.v>0&&rows.length>=2){
        const same=rows.map(r=>({n:r.k,t:r.v,q:num(r.v)})).filter(r=>r.q&&r.q.u===whole.u&&!/[·/]| of /.test(r.t)),sum=same.reduce((a,r)=>a+r.q.v,0);
        if(same.length>=2&&Math.abs(sum-whole.v)<=Math.max(whole.u==='count'?0.5:0,whole.v*.012)){viz={k:'split',cap:'What it is made of',parts:same.map((r,i)=>({n:r.n,v:r.q.v,t:r.t,c:PAL[i%4]}))};}
      }
      if(!viz){const om=/^(\d[\d,]*(?:\.\d+)?) of (\d[\d,]*(?:\.\d+)?)$/.exec(value);if(om){const a=+om[1].replace(/,/g,''),b2=+om[2].replace(/,/g,'');if(b2>0&&a<=b2)viz={k:'meter',cap:note||'Of '+om[2],v:a,hi:b2,lt:'0',rt:om[2]};}}
      if(!viz){const wl=/^(\$[\d.,]+[KMB]?) lost · (\$[\d.,]+[KMB]?) won$/.exec(value);if(wl){const L0=num(wl[1]),W0=num(wl[2]);if(L0&&W0&&L0.v+W0.v>0)viz={k:'split',cap:'Won and lost',parts:[{n:'Won',v:W0.v,t:wl[2],c:'#379A8B'},{n:'Lost',v:L0.v,t:wl[1],c:'#DB444B'}]};}}
      if(!viz){const sh=rows.find(r=>/^share\b/i.test(r.k)&&/^<?\d[\d.]*%$/.test(r.v));if(sh)viz={k:'meter',cap:sh.k,v:sh.v[0]==='<'?.5:parseFloat(sh.v),hi:100,lt:'0',rt:'100%'};}
      if(!viz&&n.matches('.prs-key li[data-hl],g[data-g]')){   // a field keyed by its native legend: the key's own counts are the parts
        const root=n.closest(BOTTOM),keys=root?[...root.querySelectorAll('.prs-key li')]:[];
        const P=keys.map(li=>({n:txt(li.querySelector('span')),t:txt(li.querySelector('b')),q:num(txt(li.querySelector('b'))),c:li.querySelector('i')&&li.querySelector('i').style.background||'#2B7FD9'})).filter(q=>q.q&&q.q.u==='count');
        if(P.length>=2&&P.length===keys.length)viz={k:'split',cap:'All of them',parts:P.map(q=>({n:q.n,v:q.q.v,t:q.t,c:q.c,on:q.n===name}))};
      }
      if(!viz&&!rows.length&&!tile&&!hero&&n.matches('[data-dk2-name][data-dk2-value]')&&n.parentNode){
        const cls=n.getAttribute('class'),sibs=[...n.parentNode.children].filter(x=>x.matches&&x.matches('[data-dk2-name][data-dk2-value]')&&x.getAttribute('class')===cls);
        const L=sibs.map(x=>({n:clean(x.dataset.dk2Name),t:clean(x.dataset.dk2Value),q:num(x.dataset.dk2Value),on:x===n}));
        if(L.length>=2&&L.length<=40&&L.every(r=>r.q&&r.q.u===L[0].q.u)){const at=L.findIndex(r=>r.on),st=Math.max(0,Math.min(at-2,L.length-5));viz={k:'pair',cap:captionFor(n,primary)||'Beside the others',rows:L.slice(st,st+5).map(r=>({n:r.n,v:r.q.v,t:r.t,on:r.on}))};}
      }
      if(viz&&viz.k==='split'){const names=new Set(viz.parts.map(q=>clean(q.n).toLowerCase()));rows=rows.filter(r=>!names.has(clean(r.k).toLowerCase()));}
      if(viz&&viz.k==='meter'&&viz.cap===note)note='';
    }
    const source=clean(txt(s.querySelector('.dk2-src,.prs-ft-src'))).replace(/^Source\s*·\s*/i,'');
    if(rows.some(r=>r.v===note||r.k===note))note='';
    if(chart&&!value&&!plot&&!rows.length&&!ratio)return null;   // no generic text popup when there is no resolved native data
    if(!value&&!plot&&!rows.length&&!ratio&&!viz&&!note&&!n.matches('.dk2-hd'))return null;   // a bare label gets no card (it would only repeat itself)
    return {name:cut(name,88),value:cut(value,70),note:cut(note,110),lines:note?[cut(note,110)]:[],rows:rows.slice(0,3),plot,ratio,viz,part:clean(n.dataset&&n.dataset.dk2Part||''),chip:viz&&viz.c||null,source:cut(source||'Native records',110),asof:clean(R.asof),slide:R.id||s.dataset.dk2};
  }
  function portal() {
    if (!tip) { tip = el('aside', 'pht3-tooltip'); tip.id = 'pht3-tooltip'; tip.setAttribute('role', 'tooltip'); tip.hidden = true; tip.setAttribute('aria-hidden', 'true');
      tip.addEventListener('pointerenter', () => { tipHover = true; clearTimeout(leaveTimer); tip.classList.remove('pht4-leaving'); }); tip.addEventListener('pointerleave', e => { tipHover = false; hovered = find(e.relatedTarget); if (hovered) request(hovered, false); else deferHide(); });
      tip.addEventListener('pointerdown', e => e.stopPropagation()); }
    const host = document.fullscreenElement || PRS.root || document.body; if (tip.parentNode !== host) host.append(tip);
    { const ov = document.getElementById('pcx-ov'); if (ov && !ov.__pht4) { ov.__pht4 = true; new MutationObserver(() => { if (tip && !tip.hidden && target) place(); }).observe(ov, { childList: true }); } }
    return tip;
  }
  function place() {
    if (!tip || tip.hidden || !target || !eligible(target)) { if (target && !eligible(target)) hide(); return; }
    const hit=target.querySelector(':scope > .ex3-hit'), rect=(hit||target).getBoundingClientRect(), narrow=rect.width<=260;   // a column or a dot: the card stands on the mark, not on the pointer
    const point=(owner==='pointer'||owner==='touch')&&!narrow?anchorPoint:null;
    const b=point?{left:point.x,right:point.x,top:rect.top,bottom:rect.bottom,width:0,height:rect.height}:rect;
    const st=typeof PRS!=='undefined'&&PRS.root&&PRS.root.querySelector('.prs-stage'), sr=st?st.getBoundingClientRect():null;
    const w = sr ? Math.min(innerWidth, sr.right) : innerWidth, h = innerHeight, gap = 14;
    tip.style.maxHeight = Math.min(430, h - 32) + 'px'; let r = tip.getBoundingClientRect(), side = 'bottom', x, y;
    const up = b.top - 16 - gap, down = h - b.bottom - 16 - gap, tall = narrow && rect.height >= rect.width * 1.05 && rect.height >= 60, x0 = sr ? Math.max(16, sr.left + 8) : 16;
    if (tall && rect.right + gap + r.width <= w - 16) side = 'right';
    else if (tall && rect.left - gap - r.width >= x0) side = 'left';
    else if (r.height <= up || r.height <= down) { side = r.height <= up ? 'top' : 'bottom'; }
    else if (rect.right + gap + r.width <= w - 16) side = 'right';
    else if (rect.left - gap - r.width >= 16) side = 'left';
    else { side = up >= down ? 'top' : 'bottom'; tip.style.maxHeight = Math.max(100, Math.max(up, down)) + 'px'; r = tip.getBoundingClientRect(); }
    if (side === 'right' || side === 'left') { x = side === 'right' ? rect.right + gap : rect.left - r.width - gap; y = rect.top + rect.height / 2 - r.height / 2; }
    else { x = b.left + b.width / 2 - r.width / 2; y = side === 'top' ? b.top - r.height - gap : b.bottom + gap; }
    x = Math.max(16, Math.min(w - r.width - 16, x)); y = Math.max(16, Math.min(h - r.height - 16, y));
    { const chip = document.querySelector('#pcx-ov .pcx-hb2'); if (chip) chip.classList.toggle('pht4-in', tall);   /* on a column the Alert button tucks inside the column's own slot (icon only), so it never lies over the next column */
      const cr = chip ? chip.getBoundingClientRect() : null;   /* and the card stands clear of it */
      if (cr && cr.width > 0 && !(x + r.width <= cr.left || x >= cr.right || y + r.height <= cr.top || y >= cr.bottom)) {
        if (side === 'right') { if (cr.right + 8 + r.width <= w - 16) x = cr.right + 8; else if (rect.left - gap - r.width >= x0) { side = 'left'; x = rect.left - r.width - gap; tip.dataset.side = side; } }
        else if (side === 'top') y = Math.max(16, cr.top - r.height - 8);
        else if (side === 'bottom') y = Math.min(h - r.height - 16, cr.bottom + 8);
      } }
    tip.style.left = Math.round(x) + 'px'; tip.style.top = Math.round(y) + 'px';
    const cx = side === 'left' || side === 'right' ? Math.max(18, Math.min(r.height - 18, rect.top + rect.height / 2 - y)) : Math.max(22, Math.min(r.width - 22, b.left + b.width / 2 - x));
    tip.style.setProperty('--pht4-c', Math.round(cx) + 'px'); tip.classList.toggle('pht4-scroll', r.height >= parseFloat(tip.style.maxHeight) - .5);
    tip.style.transformOrigin = side === 'left' ? '100% 50%' : side === 'right' ? '0% 50%' : Math.max(16, Math.min(r.width - 16, b.left + b.width / 2 - x)) + 'px ' + (side === 'top' ? '100%' : '0%');
    tip.dataset.side = side;
  }
  function restore(n) {
    const r = n && RAW.get(n); if (!r) return;
    if (r.title != null) n.setAttribute('title', r.title); r.children.forEach(v => { if (v.title != null) v.el.setAttribute('title', v.title); });
    if (r.svg && !r.svg.parentNode) n.prepend(r.svg);
    if (r.described == null) n.removeAttribute('aria-describedby'); else n.setAttribute('aria-describedby', r.described);
    muteDataTitle(n);   // the toggle owns data details; no browser title popup leaks while Off
  }
  function hide() {
    clearTimeout(timer); clearTimeout(leaveTimer); timer = leaveTimer = null; restore(pending); pending = null;
    if (animation) { animation.cancel(); animation = null; }
    restore(target); target = null; hovered = null; tipHover = false; focusNode = null; anchorPoint = null; owner = 'pointer';
    if (tip) { tip.hidden = true; tip.setAttribute('aria-hidden', 'true'); tip.replaceChildren(); tip.classList.remove('pht4-leaving', 'pht4-glide'); }
  }
  function show(n, instant, mode='pointer') {
    if (!eligible(n)) {restore(pending);pending=null;return;} const d = detail(n); if (!d) {restore(n);hide();return;}
    clearTimeout(timer); clearTimeout(leaveTimer); restore(pending); pending = null;
    if (animation) animation.cancel(); restore(target); target = n; owner=mode;
    anchorPoint=mode==='touch'&&touch?{x:touch.x,y:touch.y}:mode==='pointer'&&lastPoint?{x:lastPoint.x,y:lastPoint.y}:null;
    const t = portal(), raw = remember(n); if (raw.title != null) n.removeAttribute('title'); raw.children.forEach(v => v.el.removeAttribute('title')); if (raw.svg && raw.svg.parentNode) raw.svg.remove();
    n.setAttribute('aria-describedby', [raw.described, t.id].filter(Boolean).join(' '));
    const was=!t.hidden;
    const head=el('div','pht3-head'),top=el('div','pht4-top');
    if(d.chip){const c=el('i','pht4-chip');c.style.background=grad(d.chip,180);top.append(c);}
    top.append(el('h3','pht3-title',d.name));if(d.part&&!/^(native|figure|tile|chart|panel|mark|part|record)\b/i.test(d.part))top.append(el('span','pht4-part',d.part));
    head.append(top);if(d.value)head.append(el('span','pht3-value',d.value));t.replaceChildren(head);
    if(d.note)t.append(el('p','pht3-context',d.note));
    const V=d.viz?vizNode(d.viz):null;
    if(V)t.append(V);
    else if(d.plot){const P=vizNode({k:'pair',cap:d.plot.caption,rows:d.plot.rows.slice(0,4).map(r=>({n:r.k,v:r.number.value,t:r.v,on:!!r.selected}))});if(P){P.classList.add('pht3-plot');t.append(P);}else t.append(miniPlot(d.plot));}
    else if(d.ratio){const M=vizNode({k:'meter',cap:d.ratio.label,v:d.ratio.value,hi:100,lt:'0',rt:d.ratio.end,t:d.value});M.querySelector('.pht4-track').classList.add('pht3-ratio');t.append(M);}
    t.classList.toggle('pht4-glide',was&&instant&&!reduce());t.classList.remove('pht4-leaving');
    if (d.rows.length) { const list = el('dl', 'pht3-evidence'); d.rows.forEach(row => { const wrap = el('div'); wrap.append(el('dt', null, row.k), el('dd', null, row.v)); list.append(wrap); }); t.append(list); }
    if (d.asof || d.source) { const foot = el('footer', 'pht3-foot'), src = clean(String(d.source||'').split(/\s+·\s+|,\s|\s\(/)[0]);foot.append(el('p',null,[d.asof,cut(src,44)].filter(Boolean).join(' · ')));foot.firstChild.title='';t.append(foot); }
    t.hidden = false; t.setAttribute('aria-hidden', 'false'); t.dataset.slide = d.slide || ''; t.dataset.instant = instant ? 'true' : 'false';
    { const sl = n.closest('.prs-slide'), dom = sl && sl.dataset.pdcDomain; t.style.setProperty('--pht4-tint', ({ ov: '#7CD8FC', fin: '#99DCC4', deals: '#F5C289', ib: '#BFB5EF', svc: '#ECB1C7' })[dom] || '#7CD8FC'); }
    place(); warmUntil = performance.now() + 1200;
    if (!instant && !reduce()) animation = t.animate([{ opacity: 0, transform: 'translateY(' + (t.dataset.side === 'top' ? '3' : '-3') + 'px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 140, easing: 'cubic-bezier(.23,1,.32,1)' });
  }
  function request(n, focus) {
    if (!n || suspendHover && !focus) return; clearTimeout(leaveTimer); if (tip) tip.classList.remove('pht4-leaving');
    const mode=focus?'focus':'pointer';
    if(n===target){owner=mode;if(tip)tip.classList.remove('pht4-leaving');if(focus)anchorPoint=null;else if(lastPoint)anchorPoint={x:lastPoint.x,y:lastPoint.y};place();return;}
    if(n===pending&&!focus)return;
    clearTimeout(timer);restore(pending);pending=null;
    const instant=focus||target!=null||performance.now()<warmUntil;
    if(instant)show(n,true,mode);
    else{const raw=remember(n);if(raw.title!=null)n.removeAttribute('title');raw.children.forEach(v=>v.el.removeAttribute('title'));if(raw.svg&&raw.svg.parentNode)raw.svg.remove();pending=n;timer=setTimeout(()=>{if(pending===n&&hovered===n)show(n,false,'pointer');},140);}
  }
  function deferHide() {
    clearTimeout(leaveTimer);
    if(tipHover||owner==='focus'&&lastInput==='keyboard'&&focusNode===target&&target||owner!=='focus'&&hovered===target&&target||pending&&hovered===pending)return;
    clearTimeout(timer);restore(pending);pending=null;if(tip&&!tip.hidden&&!reduce())tip.classList.add('pht4-leaving');leaveTimer=setTimeout(hide,120);
  }
  // PHT4: a mark whose card would be empty (a sentence already on the slide in full: company priorities, risks, closing limits; a chart
  // frame whose marks each have their own card) is not a keyboard stop. Flagged marks are tagged data-pht-none; the tab stop is parked
  // at -1 (still focusable from script) and comes back if the mark later has something to show.
  function prune() {
    const s=active();if(!s)return;
    const park=(n,off)=>{
      if(off){if(n.getAttribute('tabindex')==='0'){n.dataset.phtWas='0';n.setAttribute('tabindex','-1');}}
      else if(n.dataset.phtWas!=null){n.setAttribute('tabindex',n.dataset.phtWas);delete n.dataset.phtWas;}
    };
    s.querySelectorAll('[data-pht-breakdown]').forEach(n=>{
      let t=n;if(t.matches('[data-dk2-num]')&&!t.matches('[data-dk2-part]'))t=t.closest('.dk2-tile,.tlx-tile,[data-dk2-part],.dk2-big,.dk2-sup')||t;
      let d=1;try{d=detail(t);}catch(e){}
      if(d)delete n.dataset.phtNone;else n.dataset.phtNone='true';park(n,!d);
    });
    s.querySelectorAll('[data-pht-tab]:not([data-pht-breakdown])').forEach(n=>{let d=1;try{d=detail(n);}catch(e){}park(n,!d);});
  }
  function decorate(s, X) {
    if (!s) return s; META.set(s, { print: !!(X && X.print), thumb: !!(X && X.thumb), aud: X && X.aud });
    if (X && (X.print || X.thumb)) return s;
    s.querySelectorAll(BOTTOM).forEach(root=>root.querySelectorAll(EXTRA+',[data-dk2-part],[data-dk2-num]').forEach(n=>{
      if(n.closest('.dk2-keep,[hidden],.pcx-ov'))return;n.dataset.phtBreakdown='true';
      if(!n.hasAttribute('tabindex')){n.setAttribute('tabindex','0');n.dataset.phtTab='1';}
      if(n.matches('g[data-g]')){n.style.pointerEvents='all';n.querySelectorAll('rect,circle,path').forEach(mark=>{mark.style.pointerEvents='all';});}
    }));
    s.querySelectorAll('.dch-chart,.dk2-body>.dk2-chart,.dk2-big,.dk2-sup,.crx-rec,.crx-q8,.crx-lq,.dk2-hd,.dk2-cv,.dk2-dv').forEach(n => {
      if (!n.closest('.dk2-keep,[aria-hidden="true"]') && !n.hasAttribute('tabindex')) { n.setAttribute('tabindex', '0'); n.dataset.phtTab = '1'; }
    });muteSlide(s);return s;
  }
  function install() {
    if (window.__pht3) return;
    const node = prsSlideNode; prsSlideNode = function(d, X) { return decorate(node.apply(this, arguments), X); };
    const open=prsOpen;prsOpen=function(){if(!PRS.open)setTooltips(false);const r=open.apply(this,arguments);return r;};
    const back = prsBack; prsBack = function() { if (target || pending) { dismissedFocus=target||pending; suspendHover=true; hide(); return undefined; } return back.apply(this, arguments); };
    ['prsShow','prsClose','prsStageOut','prsFlowRole'].forEach(k => {
      const original = k === 'prsShow' ? prsShow : k === 'prsClose' ? prsClose : k === 'prsStageOut' ? prsStageOut : prsFlowRole;
      const f = function() { if(k==='prsClose')tipsOn=false;suspendHover = true; hide();const r=original.apply(this,arguments);if(PRS.mode==='stage')ensureToggle();if(k==='prsShow'){setTimeout(prune,0);setTimeout(prune,1500);}return r; };
      if (k === 'prsShow') prsShow = f; else if (k === 'prsClose') prsClose = f; else if (k === 'prsStageOut') prsStageOut = f; else prsFlowRole = f;
    });
    const pointer = e => {
      if(!tipsOn||touch||e.pointerType==='touch')return;
      lastInput='pointer';tipHover=!!(tip&&!tip.hidden&&tip.contains(e.target));
      if(tipHover){clearTimeout(leaveTimer);return;}
      if(target&&e.target instanceof Element&&e.target.closest('#pcx-ov .pcx-hb2')){clearTimeout(leaveTimer);if(tip)tip.classList.remove('pht4-leaving');hovered=target;return;}   // the mark's own Alert button
      hovered=find(e.target);
      if(hovered)request(hovered,false);
      else{if(target)owner='pointer';deferHide();}
    };
    document.addEventListener('pointerover',e=>{if(!tipsOn||suspendHover||touch||e.pointerType==='touch')return;lastPoint={x:e.clientX,y:e.clientY};pointer(e);});
    document.addEventListener('pointerout',e=>{
      if(!tipsOn||touch||e.pointerType==='touch')return;lastInput='pointer';
      tipHover=!!(tip&&!tip.hidden&&e.relatedTarget instanceof Node&&tip.contains(e.relatedTarget));
      if(target&&e.relatedTarget instanceof Element&&e.relatedTarget.closest('#pcx-ov .pcx-hb2')){hovered=target;return;}
      hovered=tipHover?null:find(e.relatedTarget);
      if(tipHover){clearTimeout(leaveTimer);return;}
      if(hovered&&hovered!==target)request(hovered,false);else if(!hovered)deferHide();
    });
    document.addEventListener('focusin',e=>{
      focusNode=find(e.target);if(!focusNode||focusNode===dismissedFocus||touch||performance.now()-lastDown<250)return;dismissedFocus=null;
      lastInput='keyboard';request(focusNode,true);
    });
    document.addEventListener('focusout',e=>{focusNode=find(e.relatedTarget);if(owner==='focus'&&focusNode!==target)hide();else deferHide();});
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && target) { dismissedFocus=target; suspendHover=true; hide(); e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    window.addEventListener('keyup',e=>{if(e.key==='Escape'&&target){dismissedFocus=target;suspendHover=true;hide();e.preventDefault();e.stopImmediatePropagation();return;}if(e.key==='Tab'&&enabled()){dismissedFocus=null;const n=find(document.activeElement);if(n){lastInput='keyboard';request(n,true);}}},true);
    document.addEventListener('click', e => { if (suppressClick && e.target instanceof Element && suppressClick.contains(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); suppressClick = null; return; } if (!(e.target instanceof Element && e.target.closest('.pht3-tooltip'))) hide(); }, true);
    document.addEventListener('pointerdown',e=>{
      suppressClick=null;lastDown=performance.now();lastInput=e.pointerType==='touch'?'touch':'pointer';
      if(e.pointerType!=='touch')return;const n=find(e.target);if(!n)return;
      clearTimeout(timer);restore(pending);pending=null;touch={n,x:e.clientX,y:e.clientY};timer=setTimeout(()=>{if(touch&&touch.n===n){show(n,true,'touch');suppressClick=n;}},450);
    },{passive:true});
    document.addEventListener('pointermove',e=>{
      if(!tipsOn)return;
      if(touch&&e.pointerType==='touch'&&(Math.abs(e.clientX-touch.x)>8||Math.abs(e.clientY-touch.y)>8)){clearTimeout(timer);touch=null;return;}
      if(e.pointerType==='touch'||touch)return;
      const moved=!lastPoint||Math.abs(e.clientX-lastPoint.x)>1||Math.abs(e.clientY-lastPoint.y)>1;
      lastPoint={x:e.clientX,y:e.clientY};if(suspendHover&&!moved)return;suspendHover=false;if(moved)dismissedFocus=null;
      pointer(e);
      if(target&&owner==='pointer'&&!tipHover&&anchorPoint&&Math.hypot(lastPoint.x-anchorPoint.x,lastPoint.y-anchorPoint.y)>48){anchorPoint={...lastPoint};place();}
    },{passive:true});
    document.addEventListener('pointerup',e=>{if(e.pointerType==='touch'){clearTimeout(timer);touch=null;}},{passive:true});
    document.addEventListener('pointercancel',e=>{if(e.pointerType==='touch'){clearTimeout(timer);touch=null;hide();}},{passive:true});
    window.addEventListener('blur',hide);window.addEventListener('resize', hide);
    document.addEventListener('scroll',e=>{
      if(tip&&tip.contains(e.target))return;if(!target)return;
      const r=target.getBoundingClientRect();
      if(r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth){hide();return;}
      if(owner==='pointer'&&lastPoint){const under=document.elementFromPoint(lastPoint.x,lastPoint.y);if(!(tip&&tip.contains(under))&&find(under)!==target){hide();return;}}
      place();
    },true);
    document.addEventListener('fullscreenchange', () => { hide(); if (tip && typeof PRS !== 'undefined' && PRS.root) portal(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) hide(); });
    decorate(active(), { aud: PRS.aud });ensureToggle();
    window.__pht3 = { version: 3, cards: 4, hide, setEnabled:setTooltips, enabled:()=>tipsOn, describe: n => eligible(n) ? detail(n) : null,
      state: () => ({ enabled:tipsOn, open: !!target, trigger: owner, pending: !!pending, slide: tip && !tip.hidden ? tip.dataset.slide : null, name: tip && !tip.hidden ? txt(tip.querySelector('.pht3-title')) : null }),
      targets: () => { const s = active(); return s ? [...s.querySelectorAll(SEL)].filter(n=>eligible(n)&&!!detail(n)) : []; } };
  }
  const deadline = Date.now() + 120000;
  (function ready() { if (window.__pfinInstalled && window.__pdcInstalled && typeof prsSlideNode === 'function') install(); else if (Date.now() < deadline) setTimeout(ready, 100); })();
})();
