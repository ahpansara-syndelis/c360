/* ══ Round 5 (R5-93, draft) · Present: alerts, set on the slide's own figures ════════════════════════════════════════════════════
   Ankur, 30 Nov: "let's build alert functionality more robust ... while not on full screen there will be button on bottom tool bar ...
   rounds coming out and highlighting where they can choose metric they want to set alert on, what kind of alert, value going down or
   going up ... and they can enter mails they want to be alert send ... make it awesome".
   ALERT MODE (Alerts on the stage's bar, key A; not in full screen, where the room is watching): the slide is veiled and each figure
   that can carry an alert is lit through the veil, with rings that leave it one after another: the headline's figure, the facts at the
   side, an area's rows, the health score. The arrows still move through the deck, and the figures follow. A figure that already
   carries an alert shows a solid mark.
   THE ALERT: a figure opens a panel on the far side of the slide, joined to the figure by a line. One sentence says it ("Tell me when
   open pipeline falls below $15.0M"); a track shows today against the line; it says plainly whether the condition holds today. How
   often (as it happens, a daily or a weekly summary), once or every time, and who hears: you, the account team and the directory by
   name, or any address. Access is kept: a person whose role does not open the metric, and an address outside Everpure, get the notice
   without the figure. A live preview shows the email, the slide in it with the figure ringed.
   YOUR ALERTS: their count on the bar's button; a list to pause, edit or delete. Kept for the person signed in, in this browser (a
   prototype: nothing is checked or sent; the product checks them at each data refresh and sends from Sentinel). ══ */

const PRS_ALRK = 'sentinel.alerts.v1';
const PRS_ALRSC = { K: 1e3, M: 1e6, B: 1e9 };
const PRS_ALRDOM = /@everpure\.com$/i;
/* the headline's figure, by tab: its name, and which figure of the sentence is it */
const PRS_ALRHEAD = {
  ltv: { n: 'Modelled lifetime value', u: 'money' }, bk: { n: 'Net bookings, last 12 months', u: 'money' }, rn: { n: 'Renewals due in 12 months', u: 'money' },
  pipe: { n: 'Open pipeline', u: 'money' }, pr: { n: 'Discount off list', u: 'pct', last: true }, wl: { n: 'Win rate', u: 'pct' },
  fleet: { n: 'Arrays', u: 'count' }, lc: { n: 'Support ARR ending in 12 months', u: 'money' }, cp: { n: 'Capacity used', u: 'pct' },
  rel: { n: 'Licenses that kept every promise', u: 'count' }, svc: { n: 'Open escalations', u: 'count' }
};
const PRS_ALRCOND = [
  { k: 'below', n: 'Falls below', s: 'falls below', ic: 'M12 5v13M6.5 12.5L12 18l5.5-5.5' },
  { k: 'above', n: 'Rises above', s: 'rises above', ic: 'M12 19V6M6.5 11.5L12 6l5.5 5.5' },
  { k: 'drop', n: 'Drops by', s: 'drops by', ic: 'M5 7l6.5 6.5 3-3L20 16M20 10.5V16h-5.5' },
  { k: 'rise', n: 'Rises by', s: 'rises by', ic: 'M5 17l6.5-6.5 3 3L20 8M14.5 8H20v5.5' },
  { k: 'move', n: 'Moves by', s: 'moves by', ic: 'M12 3.5v17M8 7.5l4-4 4 4M8 16.5l4 4 4-4' }
];
const PRS_ALRFREQ = [{ k: 'live', n: 'As it happens', d: 'checked at each data refresh' }, { k: 'daily', n: 'Daily summary', d: 'each morning at 08:00' }, { k: 'weekly', n: 'Weekly summary', d: 'Mondays at 08:00' }];
const prsAlrCond = k => PRS_ALRCOND.find(c => c.k === k) || PRS_ALRCOND[0];
const prsAlrChg = k => k === 'drop' || k === 'rise' || k === 'move';
const prsAlrIcon = (d, w, cls) => prsSvg('svg', { viewBox: '0 0 24 24', width: w || 16, height: w || 16, class: 'prs-lg' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true' }, (Array.isArray(d) ? d : [d]).map(x => typeof x === 'string' ? prsSvg('path', { d: x }) : prsSvg(x[0], x[1])));
const prsAlrRadar = cls => prsAlrIcon([['circle', { cx: 12, cy: 12, r: 2 }], 'M7.8 16.2a6 6 0 0 1 0-8.4M16.2 7.8a6 6 0 0 1 0 8.4', 'M4.9 19.1a10 10 0 0 1 0-14.2M19.1 4.9a10 10 0 0 1 0 14.2'], 18, cls);
const prsAlrBell = (w, cls) => prsAlrIcon(['M6 9.5a6 6 0 0 1 12 0c0 4.6 1.6 6.4 2.4 7.2H3.6C4.4 15.9 6 14.1 6 9.5z', 'M10 20a2.2 2.2 0 0 0 4 0'], w || 14, cls);

/* ── The store: this browser, per person signed in ──────────────────────────────────────────────────────────────────────────── */
function prsAlrStore() {
  if (PRS.alrS) return PRS.alrS;
  let s = null; try { s = JSON.parse(window.localStorage.getItem(PRS_ALRK) || 'null'); } catch (e) { s = null; }
  if (!s || typeof s !== 'object') s = {};
  s.v = 1; s.by = s.by || {};
  return (PRS.alrS = s);
}
function prsAlrKeep() { try { window.localStorage.setItem(PRS_ALRK, JSON.stringify(prsAlrStore())); return true; } catch (e) { return false; } }
const prsAlrMine = () => { const s = prsAlrStore(), u = prsUser().id; return (s.by[u] = s.by[u] || []); };
/* where the presentation open now is: one account, or a portfolio as its scope names it */
const prsAlrWhere = () => { const M = PRS.M || {}; return M.port ? { key: 'p:' + (PRS.mkey || M.name), name: M.name || 'Portfolio' } : { key: 'a:' + state.accountId, name: M.name || ((IX.accounts.get(state.accountId) || {}).name) || state.accountId }; };
const prsAlrHere = () => { const w = prsAlrWhere().key; return prsAlrMine().filter(a => a.where && a.where.key === w); };

/* ── A figure read back from the slide: a sum of money, a share, a count, or a number with its unit ───────────────────────────── */
function prsAlrParse(t) {
  const s = String(t == null ? '' : t).trim().replace(/−/g, '-').replace(/\s+/g, ' '); let m;
  const dec = n => (n.split('.')[1] || '').length;
  if ((m = /^([+-]?)\$(\d[\d,]*(?:\.\d+)?)\s?([KMB])?$/.exec(s))) return { u: 'money', v: (m[1] === '-' ? -1 : 1) * Number(m[2].replace(/,/g, '')) * (PRS_ALRSC[m[3]] || 1), sc: m[3] || '', dec: dec(m[2]), signed: !!m[1] };
  if ((m = /^([+-]?)(\d[\d,]*(?:\.\d+)?)%$/.exec(s))) return { u: 'pct', v: (m[1] === '-' ? -1 : 1) * Number(m[2].replace(/,/g, '')), sc: '', dec: dec(m[2]), signed: !!m[1] };
  if ((m = /^(\d[\d,]*(?:\.\d+)?) (days?|years?|PB|EB|TB|TiB|min)$/.exec(s))) return { u: 'unit', v: Number(m[1].replace(/,/g, '')), sfx: m[2], sc: '', dec: dec(m[1]) };
  if ((m = /^(\d[\d,]*(?:\.\d+)?)$/.exec(s))) return { u: 'count', v: Number(m[1].replace(/,/g, '')), sc: '', dec: dec(m[1]) };
  return null;
}
/* a value written the way the figure is written (its scale, its decimals, its unit) */
function prsAlrFmt(v, P) {
  if (v == null || !isFinite(v)) return '—';
  const neg = v < 0, a = Math.abs(v);
  if (P.u === 'money') { if (a === 0) return '$0'; const sc = P.sc, n = a / (PRS_ALRSC[sc] || 1); return (neg ? '−' : '') + '$' + (sc === 'M' || sc === 'B' ? n.toFixed(1) : sc === 'K' ? prsN(Math.round(n)) : prsN(Math.round(n))) + sc; }
  if (P.u === 'pct') return (neg ? '−' : P.signed && a > 0 ? '+' : '') + a.toFixed(Math.min(2, P.dec)) + '%';
  if (P.u === 'unit') return (P.dec ? a.toFixed(P.dec) : prsN(Math.round(a))) + ' ' + P.sfx;
  return (neg ? '−' : '') + (P.dec ? a.toFixed(P.dec) : prsN(Math.round(a)));
}
/* the input's own scale: millions for a figure in millions; a share in points; a count as it is */
const prsAlrIn = (v, P) => (P.u === 'money' ? v / (PRS_ALRSC[P.sc] || 1) : v);
const prsAlrOut = (n, P) => (P.u === 'money' ? n * (PRS_ALRSC[P.sc] || 1) : n);
const prsAlrStep = (P, v) => (P.u === 'money' ? (P.sc === 'M' || P.sc === 'B' ? .1 : 1) : P.u === 'pct' ? (P.dec ? .1 : 1) : P.dec ? Math.pow(10, -P.dec) : Math.max(1, Math.pow(10, Math.floor(Math.log10(Math.max(1, Math.abs(v)))) - 2)));
const prsAlrRound = (n, st) => { const d = Math.max(0, -Math.floor(Math.log10(st) + 1e-9)); return Number((Math.round(n / st) * st).toFixed(d)); };
const prsAlrInTxt = (n, st) => { const d = Math.max(0, -Math.floor(Math.log10(st) + 1e-9)); return Number(n).toFixed(d); };

/* ── The figures of a slide that can carry an alert ─────────────────────────────────────────────────────────────────────────── */
function prsAlrBox(el, slide) {
  let x = 0, y = 0, e = el;
  while (e && e !== slide) { x += e.offsetLeft || 0; y += e.offsetTop || 0; e = e.offsetParent; }
  return e === slide && el.offsetWidth ? { x, y, w: el.offsetWidth, h: el.offsetHeight } : null;
}
function prsAlrTargets(slide, d) {
  const out = [], seen = new Set(), id = d.ex.id; if (!slide || /^(cover|close|ov|since)$/.test(id)) return out;
  const add = (el, key, name, ctx, tab, box, px, py) => {
    if (!el) return; const txt = el.textContent.trim(), P = prsAlrParse(txt); if (!P) return;
    const sig = name.toLowerCase() + '|' + txt; if (seen.has(sig)) return; const b = prsAlrBox(box || el, slide), fb = prsAlrBox(el, slide); if (!b || !fb) return;
    seen.add(sig); out.push({ el, key, name, ctx: ctx || '', txt, P, v0: P.v, tab: tab || id, b, fb, px: px == null ? 14 : px, py: py == null ? 14 : py, ex: id });
  };
  const H = PRS_ALRHEAD[id], h1 = slide.querySelector('.prs-claim h1');
  if (H && h1) { const fs = [...h1.querySelectorAll('b.prs-fig')].filter(b => { const P = prsAlrParse(b.textContent); return P && P.u === H.u; }); add(H.last ? fs[fs.length - 1] : fs[0], 'head', H.n, h1.textContent.trim(), null, null, 12, 0); }
  const hero = slide.querySelector('.prs-h-hero b'); if (hero) add(hero, 'hero', 'Account health', h1 ? h1.textContent.trim() : '', 'health', null, 18, 4);
  slide.querySelectorAll('.prs-ar-row').forEach(r => { const f = r.querySelector('.prs-ar-fig'), k = r.querySelector('.prs-ar-k span'), c = r.querySelector('.prs-ar-cap'); if (f && k) add(f, 'row:' + k.textContent.trim(), k.textContent.trim(), c ? c.textContent.trim() : '', r.dataset.tab, r.querySelector('.prs-ar-a'), 16, 12); });
  slide.querySelectorAll('.prs-fact').forEach(f => { const dt = f.querySelector('dt'), dd = f.querySelector('dd'), sm = f.querySelector('small'); if (dt && dd && !PRS_ALRPAST.test(dt.textContent.trim())) add(dd, 'fact:' + dt.textContent.trim(), dt.textContent.trim(), sm ? sm.textContent.trim() : '', null, f, 10, -6); });   /* the facts touch: a lit block keeps inside its own */
  return out;
}
const PRS_ALRPAST = /^(a year ago|start of\b)|\bago$|^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* \d{4}$/i;
const prsAlrSlide = () => document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)');
const prsAlrOf = t => { const w = prsAlrWhere().key; return prsAlrMine().find(a => a.where && a.where.key === w && a.ex === t.ex && a.key === t.key) || null; };
/* a sentence for an alert: "falls below $15.0M", "drops by 10% or more" */
function prsAlrSay(a, P) {
  const c = prsAlrCond(a.cond);
  if (a.cond === 'below' || a.cond === 'above') return c.s + ' ' + prsAlrFmt(a.x, P);
  return c.s + ' ' + prsN(a.x) + '%' + (a.cond === 'move' ? ' either way' : ' or more');
}
/* which way is bad news for a figure: up for escalations, lapses, discounts, days; down for the rest */
const PRS_ALRUP = /escalat|sev 1|lapsed|overdue|\blost\b|capacity used|at 90%|filling|discount|off list|end of life|end-of-life|minutes lost|days|not phoning|safemode|oldest|open cases|hardware ends|missed|failing|ending|within 6 months|within 12 months/i;
const prsAlrBadUp = t => PRS_ALRUP.test(t.name + ' ' + (t.ctx || ''));
const prsAlrLow = n => (/^(Sev|FY|CLV|ARR|TiB|SafeMode|Purity)\b|^[A-Z0-9]{2,}/.test(n) ? n : n.charAt(0).toLowerCase() + n.slice(1));
const prsAlrNow = (a, v0) => (a.cond === 'below' ? v0 < a.x : a.cond === 'above' ? v0 > a.x : false);

/* ── The bar's button: its count, and gone in full screen ───────────────────────────────────────────────────────────────────── */
function prsAlrHudBtn() {
  const b = prsE('button', 'prs-hb prs-alr-hb', [prsAlrRadar('prs-alr-hi'), prsE('span', null, 'Alerts'), prsE('em', 'prs-alr-n', null, { hidden: true }), prsE('kbd', null, 'A')], { type: 'button', id: 'prs-hal', 'aria-label': 'Alerts (A)', title: 'Set an alert on a figure of this slide (A)' });
  b.addEventListener('click', () => prsAlrMode());
  return b;
}
function prsAlrSync() {
  const n = prsAlrHere().filter(a => !a.paused).length, b = document.getElementById('prs-hal');
  if (b) { let em = b.querySelector('em.prs-alr-n'); if (!em) { em = prsE('em', 'prs-alr-n'); b.insertBefore(em, b.querySelector('kbd')); } em.textContent = String(n); em.hidden = !n; b.setAttribute('aria-label', 'Alerts' + (n ? ', ' + n + ' set' : '') + ' (A)'); }
  const c = document.querySelector('#prs-alr-bar .prs-alr-mine em'); if (c) { c.textContent = String(prsAlrHere().length); }
}
function prsAlrFs() {
  const fs = !!document.fullscreenElement; if (PRS.root) PRS.root.classList.toggle('prs-fs', fs);
  if (fs && PRS.alr && PRS.alr.on) prsAlrMode(false);
}
document.addEventListener('fullscreenchange', prsAlrFs);

/* ── Alert mode: the veil, the lit figures, their rings, and the bar that says what to do ──────────────────────────────────────── */
function prsAlrMode(on) {
  if (PRS.mode !== 'stage') return;
  on = on == null ? !(PRS.alr && PRS.alr.on) : !!on;
  if (on && document.fullscreenElement) return;   /* in full screen the room is watching: no alerts */
  PRS.alr = PRS.alr || {};
  if (!on) {
    PRS.alr.on = false; if (PRS.layer && (PRS.layer.type === 'alert' || PRS.layer.type === 'alerts')) prsLayerClose(true);
    PRS.root.classList.remove('prs-alr-on'); const ov = document.getElementById('prs-alr-ov'), bar = document.getElementById('prs-alr-bar');
    [ov, bar].forEach(x => { if (x) { x.classList.add('off'); setTimeout(() => x.remove(), prsReduced() ? 0 : 260); } });
    prsPing(); return;
  }
  if (PRS.notes) prsToggleNotes(); if (PRS.grid) prsToggleGrid(); prsLayerClose(true);
  PRS.alr.on = true; PRS.root.classList.add('prs-alr-on');
  prsAlrBar(); prsAlrPlace(true);
}
/* the bar at the foot while alert mode is on */
function prsAlrBar() {
  const stage = PRS.root && PRS.root.querySelector('.prs-stage'); if (!stage) return;
  let bar = document.getElementById('prs-alr-bar'); if (bar) bar.remove();
  const prev = prsE('button', 'prs-alr-nb', prsArrowL(), { type: 'button', 'aria-label': 'Previous slide' }), next = prsE('button', 'prs-alr-nb', prsArrow(), { type: 'button', 'aria-label': 'Next slide' });
  prev.addEventListener('click', () => prsGo(-1)); next.addEventListener('click', () => prsGo(1));
  const mine = prsE('button', 'prs-alr-mine', [prsAlrBell(15), prsE('span', null, 'Your alerts'), prsE('em', null, String(prsAlrHere().length))], { type: 'button' });
  mine.addEventListener('click', () => prsAlrList(mine));
  const done = prsE('button', 'prs-alr-done', [prsE('span', null, 'Done'), prsE('kbd', null, 'Esc')], { type: 'button' }); done.addEventListener('click', () => prsAlrMode(false));
  bar = prsE('div', 'prs-alr-bar', [prsE('span', 'prs-alr-bt', [prsAlrRadar('prs-alr-rd'), prsE('b', null, 'Alerts')]), prsE('span', 'prs-alr-hint', null, { id: 'prs-alr-hint', 'aria-live': 'polite' }), prsE('i', 'prs-alr-sep'),
    prev, prsE('span', 'prs-alr-pg', null, { id: 'prs-alr-pg' }), next, prsE('i', 'prs-alr-sep'), mine, done], { id: 'prs-alr-bar', role: 'toolbar', 'aria-label': 'Alerts' });
  stage.append(bar); requestAnimationFrame(() => bar.classList.add('on'));
}
function prsAlrScale() { const ov = document.getElementById('prs-alr-ov'); if (ov && PRS.fit) ov.style.setProperty('--k', (1 / PRS.fit).toFixed(4)); }
/* the slide's figures, lit (after the slide's figures have stopped counting) */
function prsAlrPlace(first) {
  if (!PRS.alr || !PRS.alr.on) return;
  clearTimeout(PRS.alr.pt);
  const old = document.getElementById('prs-alr-ov'); if (old && !first) old.classList.add('stale');
  PRS.alr.pt = setTimeout(() => requestAnimationFrame(() => prsAlrDraw(first)), 40);
}
function prsAlrDraw(first) {
  if (!PRS.alr || !PRS.alr.on) return;
  const cv = document.getElementById('prs-canvas'), slide = prsAlrSlide(), d = PRS.seq[PRS.idx]; if (!cv || !slide || !d) return;
  slide.querySelectorAll('[data-to]').forEach(el => { el.__ct = (el.__ct || 0) + 1; const to = parseFloat(el.dataset.to); if (isFinite(to)) el.textContent = (prsFmt[el.dataset.f] || prsFmt.int)(to); });   /* the figures as they end, not mid-count */
  const ts = prsAlrTargets(slide, d); PRS.alr.ts = ts;
  let ov = document.getElementById('prs-alr-ov'); if (ov) ov.remove();
  const mask = prsSvg('mask', { id: 'prs-alr-m', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 1920, height: 1080 }, [prsSvg('rect', { x: 0, y: 0, width: 1920, height: 1080, fill: '#fff' })]);
  ts.forEach((t, i) => mask.append(prsSvg('rect', { x: t.b.x - t.px, y: t.b.y - t.py, width: t.b.w + t.px * 2, height: t.b.h + t.py * 2, rx: 14, fill: '#000', class: 'prs-alr-hole', style: '--d:' + (i * 90) + 'ms', 'data-i': String(i) })));
  const veil = prsSvg('svg', { class: 'prs-alr-veil', viewBox: '0 0 1920 1080', width: 1920, height: 1080, 'aria-hidden': 'true' }, [prsSvg('defs', null, [mask]), prsSvg('rect', { x: 0, y: 0, width: 1920, height: 1080, mask: 'url(#prs-alr-m)', class: 'prs-alr-vr' })]);
  ov = prsE('div', 'prs-alr-ov' + (first ? ' first' : ''), [veil], { id: 'prs-alr-ov' });
  ts.forEach((t, i) => {
    const a = prsAlrOf(t), x = t.b.x - t.px, y = t.b.y - t.py, w = t.b.w + t.px * 2, h = t.b.h + t.py * 2, top = y < 120;
    const lb = prsE('span', 'prs-alr-lb' + (top ? ' dn' : ''), [prsE('b', null, t.name), prsE('span', null, a ? (a.paused ? 'Paused · ' : '') + prsCap(prsAlrSay(a, t.P)) : t.txt + ' today'), prsE('em', null, a ? 'Edit' : 'Set alert')]);
    const btn = prsE('button', 'prs-alr-t' + (a ? ' set' : '') + (a && a.paused ? ' paused' : ''), [prsE('i', 'prs-alr-b', a ? prsAlrBell(11) : null), lb],
      { type: 'button', style: `left:${x}px;top:${y}px;width:${w}px;height:${h}px;--d:${i * 90}ms`, 'aria-label': (a ? 'Edit the alert on ' : 'Set an alert on ') + t.name + ', ' + t.txt + (a ? ': ' + prsAlrSay(a, t.P) : ''), 'data-i': String(i) });
    btn.addEventListener('click', () => prsAlrOpen(i, btn));
    ov.append(btn);
  });
  cv.append(ov); prsAlrScale();
  const hint = document.getElementById('prs-alr-hint'), n = ts.length, set = ts.filter(prsAlrOf).length;
  if (hint) hint.replaceChildren(...(n ? [prsE('b', null, 'Choose a figure'), prsE('span', null, ' · ' + prsPl(n, 'figure') + ' on this slide' + (set ? ', ' + set + ' with an alert' : ''))] : [prsE('span', null, 'No figure on this slide takes an alert · → for the next')]));
  const pg = document.getElementById('prs-alr-pg'); if (pg) pg.textContent = String(PRS.idx + 1).padStart(2, '0') + ' / ' + String(PRS.seq.length).padStart(2, '0');
  prsAlrSync();
}

/* ── The alert: a panel on the far side of the slide, joined to its figure ─────────────────────────────────────────────────── */
function prsAlrOpen(i, trigger, edit) {
  const t = (PRS.alr && PRS.alr.ts || [])[i]; if (!t) return;
  const old = edit || prsAlrOf(t), u = prsUser(), d = PRS.seq[PRS.idx], W = prsAlrWhere(), P = t.P, v0 = t.v0;
  const st = old ? prsClone(old) : { cond: prsAlrBadUp(t) ? 'above' : 'below', x: null, freq: 'live', once: false, to: [{ k: 'me', id: u.id, name: u.name }], name: t.name, paused: false };
  if (st.x == null) { const s0 = prsAlrOut(prsAlrStep(P, prsAlrIn(v0, P)), P), x0 = prsAlrRound(v0 * (st.cond === 'above' ? 1.1 : .9), s0); st.x = x0 === v0 ? v0 + (st.cond === 'above' ? s0 : -s0) : x0; }
  const side = t.b.x + t.b.w / 2 > 960 ? 'l' : 'r';
  const el = prsE('aside', 'prs-alr-sh prs-lyr side-' + side, null, { role: 'dialog', 'aria-modal': 'true', 'aria-label': (old ? 'Edit the alert on ' : 'Set an alert on ') + t.name });
  const head = prsE('header', 'prs-alr-hd'), body = prsE('div', 'prs-alr-bd'), foot = prsE('footer', 'prs-alr-ft');
  el.append(head, body, foot);
  const x = prsE('button', 'prs-alr-x', prsXSvg(), { type: 'button', 'aria-label': 'Close' }); x.addEventListener('click', () => prsLayerClose());
  /* the figure: its name (yours to change), its value today, the sentence it sits in */
  const nm = prsE('input', 'prs-alr-nm', null, { type: 'text', value: st.name, maxlength: '60', 'aria-label': 'The alert’s name', spellcheck: 'false' });
  nm.addEventListener('input', () => { st.name = nm.value.trim() || t.name; prev(); });
  const quote = t.ctx && t.key === 'head' ? prsE('p', 'prs-alr-q', (() => { const k = t.ctx.indexOf(t.txt); return k < 0 ? [t.ctx] : [t.ctx.slice(0, k), prsE('mark', null, t.txt), t.ctx.slice(k + t.txt.length)]; })()) : t.ctx ? prsE('p', 'prs-alr-q prs-alr-q2', t.ctx) : null;
  head.append(prsE('div', 'prs-alr-eb', [prsAlrRadar(), prsE('span', null, (old ? 'Alert · ' : 'New alert · ') + ((typeof PRS_TABN !== 'undefined' && PRS_TABN[t.tab]) || d.ex.name) + ' · ' + W.name)]), x, nm,
    prsE('div', 'prs-alr-now', [prsE('b', null, t.txt), prsE('span', null, ['today', prsE('i', null, ' · as of ' + prsDay(PRS.M.T, true))])]), quote || prsE('span', 'prs-alr-q0'));
  /* WHEN: a sentence, the five kinds, the line, the track, the truth today */
  const sent = prsE('p', 'prs-alr-sent', null, { 'aria-live': 'polite' });
  const kinds = prsE('div', 'prs-alr-kinds', PRS_ALRCOND.map(c => { const b = prsE('button', 'prs-alr-kd', [prsAlrIcon(c.ic, 17), prsE('span', null, c.n)], { type: 'button', 'aria-pressed': String(st.cond === c.k), 'data-k': c.k });
    b.addEventListener('click', () => { if (st.cond === c.k) return; const wasChg = prsAlrChg(st.cond); st.cond = c.k; if (prsAlrChg(c.k) !== wasChg) st.x = prsAlrChg(c.k) ? 10 : prsAlrRound(prsAlrOut(prsAlrIn(v0, P) * (c.k === 'above' ? 1.1 : .9), P), prsAlrOut(prsAlrStep(P, prsAlrIn(v0, P)), P)); else if (!prsAlrChg(c.k)) st.x = prsAlrRound(prsAlrOut(prsAlrIn(v0, P) * (c.k === 'above' ? 1.1 : .9), P), prsAlrOut(prsAlrStep(P, prsAlrIn(v0, P)), P)); all(); });
    return b; }), { role: 'group', 'aria-label': 'When' });
  const inp = prsE('input', 'prs-alr-in', null, { type: 'text', inputmode: 'decimal', 'aria-label': 'The line', autocomplete: 'off', spellcheck: 'false' });
  const pre = prsE('span', 'prs-alr-af'), suf = prsE('span', 'prs-alr-af');
  const dn = prsE('button', 'prs-alr-sp', '−', { type: 'button', 'aria-label': 'Lower' }), upb = prsE('button', 'prs-alr-sp', '+', { type: 'button', 'aria-label': 'Higher' });
  const field = prsE('label', 'prs-alr-fd', [pre, inp, suf]), picks = prsE('div', 'prs-alr-pk');
  const stepNow = () => (prsAlrChg(st.cond) ? 1 : prsAlrStep(P, prsAlrIn(v0, P)));
  const nudge = s => { const stp = stepNow(); if (prsAlrChg(st.cond)) st.x = Math.max(1, Math.min(95, Math.round(st.x + s * stp))); else st.x = prsAlrOut(prsAlrRound(prsAlrIn(st.x, P) + s * stp, stp), P); all(true); };
  dn.addEventListener('click', () => nudge(-1)); upb.addEventListener('click', () => nudge(1));
  inp.addEventListener('input', () => { const n = Number(String(inp.value).replace(/[^\d.\-]/g, '')); if (!isFinite(n) || inp.value.trim() === '') { field.classList.add('bad'); return; } field.classList.remove('bad');
    st.x = prsAlrChg(st.cond) ? Math.max(.1, Math.min(99, n)) : prsAlrOut(n, P); all(false, true); });
  inp.addEventListener('keydown', e => { if (e.key === 'ArrowUp') { e.preventDefault(); nudge(1); } if (e.key === 'ArrowDown') { e.preventDefault(); nudge(-1); } if (e.key === 'Enter') { e.preventDefault(); go.click(); } });
  const track = prsE('div', 'prs-alr-tr', null, { 'aria-hidden': 'true' }), truth = prsE('p', 'prs-alr-tru');
  /* HOW OFTEN */
  const freq = prsE('div', 'prs-alr-seg', PRS_ALRFREQ.map(f => { const b = prsE('button', null, [prsE('b', null, f.n), prsE('span', null, f.d)], { type: 'button', 'aria-pressed': String(st.freq === f.k) });
    b.addEventListener('click', () => { st.freq = f.k; freq.querySelectorAll('button').forEach(y => y.setAttribute('aria-pressed', String(y === b))); prev(); }); return b; }), { role: 'group', 'aria-label': 'How often' });
  const once = prsE('button', 'prs-alr-sw', prsE('i'), { type: 'button', role: 'switch', 'aria-checked': String(!!st.once), 'aria-label': 'Pause after the first email' });
  once.addEventListener('click', () => { st.once = !st.once; once.setAttribute('aria-checked', String(st.once)); prev(); });
  /* WHO HEARS: chips, a field, suggestions; the access each one keeps */
  const chips = prsE('div', 'prs-alr-chips'), who = prsE('input', 'prs-alr-who', null, { type: 'text', placeholder: 'Add a name or an email address', 'aria-label': 'Add a recipient', autocomplete: 'off', spellcheck: 'false' });
  const sug = prsE('div', 'prs-alr-sug', null, { role: 'listbox', 'aria-label': 'People' }), whoBox = prsE('div', 'prs-alr-to', [chips, who]), whoNote = prsE('p', 'prs-alr-tn');
  whoBox.addEventListener('click', e => { if (e.target === whoBox || e.target === chips) who.focus(); });
  const people = prsPeople(), canOpen = p => { if (!p.pk) return true; try { return prsSees(p, [t.tab]).ok.length > 0; } catch (e) { return true; } };
  const flags = r => r.k === 'e' ? { ext: !PRS_ALRDOM.test(r.email) } : r.k === 'p' ? { lock: !canOpen(r) } : {};
  const addTo = r => { if (st.to.some(y => (y.id && y.id === r.id) || (y.email && r.email && y.email.toLowerCase() === r.email.toLowerCase()))) return; st.to.push(r); who.value = ''; fillTo(); fillSug(); prev(); };
  const fillTo = () => {
    chips.replaceChildren(...st.to.map((r, j) => { const f = flags(r), lab = r.k === 'me' ? 'You' : r.k === 'e' ? r.email : r.name;
      const rm = prsE('button', 'prs-alr-cx', '×', { type: 'button', 'aria-label': 'Remove ' + lab }); rm.addEventListener('click', e => { e.stopPropagation(); st.to.splice(j, 1); fillTo(); prev(); });
      return prsE('span', 'prs-alr-chip' + (f.ext ? ' ext' : '') + (f.lock ? ' lk' : ''), [r.k === 'e' ? prsE('i', 'prs-alr-at', '@') : prsAv({ name: r.name }, 'prs-av-s'), prsE('span', null, lab), f.ext ? prsE('em', null, 'outside') : null, f.lock ? prsLockSvg() : null, rm], { title: f.ext ? 'Outside Everpure: they get the notice without the figure' : f.lock ? r.name + '’s role does not open ' + (PRS_TABN[t.tab] || t.tab) + ': the notice comes without the figure' : '' }); }));
    const ext = st.to.filter(r => flags(r).ext).length, lk = st.to.filter(r => flags(r).lock);
    whoNote.replaceChildren(...(ext || lk.length ? [prsLockSvg(), prsE('span', null, [ext ? prsPl(ext, 'address') + ' outside Everpure' : '', ext && lk.length ? '; ' : '', lk.length ? prsList(lk.map(r => r.name.split(' ')[0])) + (lk.length === 1 ? '’s role does' : '’s roles do') + ' not open ' + (PRS_TABN[t.tab] || t.tab) : '', '. They get the notice without the figure.'])] : []));
    whoNote.hidden = !(ext || lk.length);
    go.disabled = !st.to.length || field.classList.contains('bad');
  };
  const fillSug = () => {
    const q = who.value.trim().toLowerCase(); if (!q) { sug.replaceChildren(); sug.hidden = true; return; }
    const isMail = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(q), rows = [];
    if (isMail) { const b = prsE('button', 'prs-alr-sr', [prsE('i', 'prs-alr-at', '@'), prsE('span', 'prs-pr-n', [prsE('b', null, who.value.trim()), prsE('i', null, PRS_ALRDOM.test(q) ? 'Everpure address' : 'Outside Everpure: the notice comes without the figure')])], { type: 'button', role: 'option' });
      b.addEventListener('click', () => addTo({ k: 'e', email: who.value.trim() })); rows.push(b); }
    people.filter(p => (p.name + ' ' + p.role).toLowerCase().indexOf(q) >= 0 && !st.to.some(y => y.id === p.id)).slice(0, 5).forEach(p => {
      const ok = canOpen(p), b = prsE('button', 'prs-alr-sr', [prsAv(p, 'prs-av-s'), prsE('span', 'prs-pr-n', [prsE('b', null, p.name), prsE('i', null, p.role + ' · ' + prsTeamOf(p) + (ok ? '' : ' · gets it without the figure'))]), ok ? null : prsLockSvg()], { type: 'button', role: 'option' });
      b.addEventListener('click', () => addTo({ k: 'p', id: p.id, name: p.name, role: p.role, pk: p.pk })); rows.push(b); });
    if (!rows.length) rows.push(prsE('p', 'prs-alr-sn', 'No one by that name. An email address works too.'));
    sug.replaceChildren(...rows); sug.hidden = false;
  };
  who.addEventListener('input', fillSug);
  who.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ',' || e.key === 'Tab') && who.value.trim()) { const v = who.value.trim().replace(/,$/, ''); if (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v)) { e.preventDefault(); addTo({ k: 'e', email: v }); return; } const f = sug.querySelector('.prs-alr-sr'); if (f && e.key !== ',') { e.preventDefault(); f.click(); } return; }
    if (e.key === 'Backspace' && !who.value && st.to.length) { st.to.pop(); fillTo(); prev(); }
  });
  /* WHAT THEY RECEIVE: the email, live */
  const mail = prsE('div', 'prs-alr-mail');
  body.append(prsE('section', 'prs-alr-sec', [prsE('p', 'prs-eb', 'Tell me when'), sent, kinds, prsE('div', 'prs-alr-line', [dn, field, upb, picks]), track, truth]),
    prsE('section', 'prs-alr-sec', [prsE('p', 'prs-eb', 'How often'), freq, prsE('div', 'prs-alr-once', [prsE('span', null, [prsE('b', null, 'Pause after the first email'), prsE('i', null, 'Otherwise it tells you every time it happens')]), once])]),
    prsE('section', 'prs-alr-sec', [prsE('p', 'prs-eb', 'Who hears'), whoBox, sug, whoNote]),
    prsE('section', 'prs-alr-sec', [prsE('p', 'prs-eb', 'What they receive'), mail]));
  const go = prsE('button', 'prs-pb prs-alr-go', old ? 'Save changes' : 'Set alert', { type: 'button' }), cancel = prsE('button', 'prs-tb2', 'Cancel', { type: 'button' });
  cancel.addEventListener('click', () => prsLayerClose());
  const del = old ? prsE('button', 'prs-alr-del', 'Delete', { type: 'button' }) : null;
  if (del) del.addEventListener('click', () => { if (!del.dataset.arm) { del.dataset.arm = '1'; del.textContent = 'Delete this alert?'; setTimeout(() => { if (del.isConnected) { delete del.dataset.arm; del.textContent = 'Delete'; } }, 2600); return; }
    const L = prsAlrMine(), k = L.findIndex(a => a.id === old.id); if (k >= 0) L.splice(k, 1); prsAlrKeep(); prsLayerClose(true); prsToast('Alert deleted: ' + old.name); prsAlrPlace(); });
  foot.append(...(del ? [del] : []), prsE('span', 'prs-alr-fs'), cancel, go);
  go.addEventListener('click', () => {
    if (go.disabled) return;
    const L = prsAlrMine(), now = Date.now(), rec = old ? L.find(a => a.id === old.id) : null, a = rec || { id: 'al' + now.toString(36) + Math.floor(Math.random() * 1296).toString(36), created: now, owner: u.id, v0, txt0: t.txt };
    Object.assign(a, { where: W, ex: t.ex, tab: t.tab, key: t.key, name: st.name || t.name, P, cond: st.cond, x: st.x, freq: st.freq, once: !!st.once, to: prsClone(st.to), paused: !!st.paused, updated: now, slide: d.ex.name });
    if (!rec) L.unshift(a);
    const ok = prsAlrKeep(); PRS.alr.just = t.key; prsLayerClose(true);
    prsToast((rec ? 'Alert updated: ' : 'Alert set: ') + a.name + ' ' + prsAlrSay(a, P) + ' · ' + prsPl(a.to.length, 'recipient') + (ok ? '' : ' · this browser keeps nothing, so for this session only'));
    prsAlrPlace();
  });
  /* everything that follows from the state */
  const fillWhen = (typing) => {
    const chg = prsAlrChg(st.cond), c = prsAlrCond(st.cond);
    kinds.querySelectorAll('.prs-alr-kd').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === st.cond)));
    pre.textContent = chg ? '' : P.u === 'money' ? '$' : ''; suf.textContent = chg ? '%' : P.u === 'money' ? P.sc : P.u === 'pct' ? '%' : P.u === 'unit' ? P.sfx : '';
    if (!typing) inp.value = chg ? String(st.x) : prsAlrInTxt(prsAlrIn(st.x, P), stepNow());
    inp.style.width = Math.max(2, String(inp.value).length + .4) + 'ch';
    sent.replaceChildren('Tell me when ', prsE('b', null, prsAlrLow(st.name || t.name)), ' ', prsE('em', null, c.s), ' ', prsE('b', 'prs-alr-x2', chg ? prsN(st.x) + '%' + (st.cond === 'move' ? ' either way' : ' or more') : prsAlrFmt(st.x, P)), chg ? ' from today’s ' + t.txt + '.' : '.');
    /* quick lines: a little, more, a lot, in the direction chosen */
    const sg = st.cond === 'above' ? 1 : -1, small = (P.u === 'count' || P.u === 'unit') && Math.abs(v0) < 60;
    const opts = (chg ? [5, 10, 25].map(p => ({ l: p + '%', x: p }))
      : P.u === 'pct' ? [2, 5, 10].map(p => ({ l: (sg > 0 ? '+' : '−') + p + ' pts', x: v0 + sg * p }))
      : small ? [1, 2, 5].map(p => ({ l: (sg > 0 ? '+' : '−') + p, x: v0 + sg * p }))
      : [5, 10, 20].map(p => ({ l: (sg > 0 ? '+' : '−') + p + '%', x: prsAlrOut(prsAlrRound(prsAlrIn(v0 * (1 + sg * p / 100), P), stepNow()), P) }))).filter(o => chg || o.x >= 0);
    picks.replaceChildren(...opts.map(o => { const b = prsE('button', 'prs-alr-q1' + (Math.abs(o.x - st.x) < 1e-9 ? ' on' : ''), o.l, { type: 'button', title: chg ? o.l : prsAlrFmt(o.x, P) }); b.addEventListener('click', () => { st.x = o.x; all(); }); return b; }));
    fillTrack(); fillTruth();
  };
  const dom = () => {
    const chg = prsAlrChg(st.cond);
    if (chg) { const p = st.x / 100, lo = v0 * (1 - Math.max(.3, p * 2)), hi = v0 * (1 + Math.max(.3, p * 2)); return [Math.min(lo, hi), Math.max(lo, hi)]; }
    let lo = Math.min(0, v0, st.x), hi = Math.max(v0, st.x) * 1.3 || 1; if (P.u === 'pct' && !P.signed && Math.max(v0, st.x) <= 100) hi = Math.min(100, hi); if (hi <= lo) hi = lo + 1; return [lo, hi];
  };
  const fillTrack = () => {
    const [lo, hi] = PRS.alr.drag || dom(), pc = v => Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100)), chg = prsAlrChg(st.cond);
    const zones = [], marks = [];
    if (!chg) { const L = pc(st.x); zones.push(st.cond === 'below' ? [0, L] : [L, 100]); marks.push({ v: st.x, l: 'Your line', t: prsAlrFmt(st.x, P), drag: true }); }
    else { const dlo = v0 * (1 - st.x / 100), dhi = v0 * (1 + st.x / 100); if (st.cond !== 'rise') { zones.push([0, pc(dlo)]); marks.push({ v: dlo, l: '−' + prsN(st.x) + '%', t: prsAlrFmt(dlo, P), drag: st.cond === 'drop' }); } if (st.cond !== 'drop') { zones.push([pc(dhi), 100]); marks.push({ v: dhi, l: '+' + prsN(st.x) + '%', t: prsAlrFmt(dhi, P), drag: st.cond === 'rise' }); } }
    track.replaceChildren(prsE('div', 'prs-alr-rail', [...zones.map(z => prsE('i', 'prs-alr-zone', null, { style: `left:${z[0]}%;width:${Math.max(0, z[1] - z[0])}%` })),
      prsE('span', 'prs-alr-today', [prsE('i'), prsE('b', null, t.txt), prsE('em', null, 'Today')], { style: 'left:' + pc(v0) + '%' }),
      ...marks.map(m => prsE('span', 'prs-alr-mk' + (m.drag ? ' dg' : ''), [prsE('i'), prsE('b', null, m.t), prsE('em', null, m.l)], { style: 'left:' + pc(m.v) + '%' }))]),
      prsE('div', 'prs-alr-ends', [prsE('span', null, prsAlrFmt(lo, P)), prsE('span', null, prsAlrFmt(hi, P))]));
  };
  /* the line is dragged along the track */
  track.addEventListener('pointerdown', e => {
    const rail = track.querySelector('.prs-alr-rail'); if (!rail) return; e.preventDefault();
    const [lo, hi] = dom(); PRS.alr.drag = [lo, hi]; const chg = prsAlrChg(st.cond);
    const at = ev => { const rl = track.querySelector('.prs-alr-rail') || rail, r = rl.getBoundingClientRect(), f = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)), v = lo + f * (hi - lo);
      if (chg) st.x = Math.max(1, Math.min(95, Math.round(Math.abs(v - v0) / Math.max(1e-9, Math.abs(v0)) * 100))); else st.x = prsAlrOut(prsAlrRound(prsAlrIn(v, P), stepNow()), P); all(); };
    at(e); track.classList.add('drag');
    const mv = ev => at(ev), upf = () => { PRS.alr.drag = null; track.classList.remove('drag'); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', upf); all(); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', upf);
  });
  const fillTruth = () => {
    const chg = prsAlrChg(st.cond); let ok = false, txt;
    if (chg) txt = 'Measured from today’s ' + t.txt + ': it fires ' + (st.cond === 'drop' ? 'at ' + prsAlrFmt(v0 * (1 - st.x / 100), P) + ' or less' : st.cond === 'rise' ? 'at ' + prsAlrFmt(v0 * (1 + st.x / 100), P) + ' or more' : 'below ' + prsAlrFmt(v0 * (1 - st.x / 100), P) + ' or above ' + prsAlrFmt(v0 * (1 + st.x / 100), P)) + '.';
    else { ok = prsAlrNow(st, v0); const gap = Math.abs(v0 - st.x), rel = v0 ? Math.round(gap / Math.abs(v0) * 100) : null;
      txt = ok ? 'True today: it is ' + t.txt + ', ' + (st.cond === 'below' ? 'under' : 'over') + ' your line. The first email goes out at the next refresh.'
        : 'Not true today: ' + t.txt + ' is ' + (P.u === 'pct' ? prsN(Math.round(gap * 10) / 10) + ' pts' : prsAlrFmt(gap, P)) + (rel != null && P.u !== 'pct' ? ' (' + rel + '%)' : '') + ' ' + (st.cond === 'below' ? 'above' : 'below') + ' the line.'; }
    truth.replaceChildren(prsE('i', ok ? 'now' : null), prsE('span', null, txt)); truth.classList.toggle('now', ok);
  };
  /* the email, as it would arrive: an example value past the line */
  const prev = () => {
    const chg = prsAlrChg(st.cond), c = st.cond, name = st.name || t.name;
    const ex = c === 'below' ? st.x - Math.abs(st.x) * .04 - (st.x === 0 ? 1 : 0) : c === 'above' ? st.x + Math.max(Math.abs(st.x) * .04, prsAlrOut(stepNow(), P)) : c === 'rise' ? v0 * (1 + (st.x + 3) / 100) : v0 * (1 - (st.x + 3) / 100);
    const down = c === 'below' || c === 'drop' || c === 'move', exT = prsAlrFmt(ex, P);
    const subj = W.name + ' · ' + name + (chg ? (down ? ' fell ' : ' rose ') + prsN(st.x + 3) + '%' : down ? ' fell below ' + prsAlrFmt(st.x, P) : ' rose above ' + prsAlrFmt(st.x, P));
    const toN = st.to.map(r => r.k === 'me' ? 'You' : r.k === 'e' ? r.email : r.name.split(' ')[0]), anyCut = st.to.some(r => flags(r).ext || flags(r).lock);
    const th = prsE('span', 'prs-th prs-alr-mth', prsThumbNode(d, PRS.idx + 1, PRS.seq.length).cloneNode(true));
    th.append(prsE('i', 'prs-alr-ring', null, { style: `left:${(t.b.x - t.px - 6) / 19.2}%;top:${(t.b.y - t.py - 6) / 10.8}%;width:${(t.b.w + t.px * 2 + 12) / 19.2}%;height:${(t.b.h + t.py * 2 + 12) / 10.8}%` }));
    mail.replaceChildren(
      prsE('div', 'prs-alr-mh', [prsE('p', null, [prsE('em', null, 'From'), 'Sentinel alerts']), prsE('p', null, [prsE('em', null, 'To'), toN.length ? (toN.length > 3 ? toN.slice(0, 3).join(', ') + ' and ' + (toN.length - 3) + ' more' : prsList(toN)) : 'No one yet']), prsE('p', 'prs-alr-subj', [prsE('em', null, 'Subject'), subj])]),
      prsE('div', 'prs-alr-mb', [prsE('div', 'prs-alr-mbrand', [typeof prsLockup === 'function' ? prsLockup('prs-mk2-s', false) : prsE('span'), prsE('span', null, 'Alert')]),
        prsE('p', 'prs-alr-mk1', ((PRS_TABN[t.tab] || d.ex.name) + ' · ' + W.name).toUpperCase()),
        prsE('p', 'prs-alr-mh1', [name + (down ? ' fell to ' : ' rose to '), prsE('b', down !== prsAlrBadUp(t) ? 'bad' : 'good', exT)]),
        prsE('p', 'prs-alr-mt', chg ? (down ? 'Down ' : 'Up ') + prsN(st.x + 3) + '% from ' + t.txt + ', past the ' + prsN(st.x) + '% you asked about.' : (down ? 'Below' : 'Above') + ' your line of ' + prsAlrFmt(st.x, P) + '. It was ' + t.txt + ' when the alert was set, ' + prsDay(new Date().toISOString(), true) + '.'),
        th, prsE('span', 'prs-alr-mbtn', 'Open the slide in Sentinel'),
        prsE('p', 'prs-alr-mf', [PRS_ALRFREQ.find(f => f.k === st.freq).n + (st.once ? ', then paused' : '') + ' · set by ' + u.name + ' · example values', anyCut ? prsE('span', null, ' · recipients outside the figure’s access get this without the figure, the slide or the values') : null])]));
    prsObs(th);
  };
  const all = (keepInput, typing) => { fillWhen(typing || false); prev(); if (!keepInput) { /* none */ } fillTo(); };
  fillTo(); all();
  /* the figure stays lit and the others step back; the line joins them */
  const ov = document.getElementById('prs-alr-ov'); if (ov) { ov.classList.add('pick'); ov.querySelectorAll('.prs-alr-t, .prs-alr-hole').forEach(b => b.classList.toggle('sel', b.getAttribute('data-i') === String(i))); }
  PRS.alr.sel = i;
  prsLayerOpen({ type: 'alert', el, trigger, keys: () => true, focus: () => { const k = el.querySelector('.prs-alr-kd[aria-pressed="true"]'); if (k) k.focus({ preventScroll: true }); },
    onClose: () => { PRS.alr.sel = null; const o = document.getElementById('prs-alr-ov'); if (o) { o.classList.remove('pick'); o.querySelectorAll('.sel').forEach(b => b.classList.remove('sel')); } const cx = document.getElementById('prs-alr-cx'); if (cx) cx.remove(); } });
  setTimeout(() => prsAlrLink(true), prsReduced() ? 0 : 60);
}
/* the line from the lit figure to the panel */
function prsAlrLink(draw) {
  const L = PRS.layer, cv = document.getElementById('prs-canvas'); let cx = document.getElementById('prs-alr-cx');
  if (!L || L.type !== 'alert' || PRS.alr.sel == null || !cv) { if (cx) cx.remove(); return; }
  const t = (PRS.alr.ts || [])[PRS.alr.sel]; if (!t) return;
  const r = cv.getBoundingClientRect(), f = PRS.fit || 1, s = L.el.getBoundingClientRect(), left = L.el.classList.contains('side-l');
  const fx = r.left + (left ? t.b.x - t.px : t.b.x + t.b.w + t.px) * f, fy = r.top + (t.b.y + t.b.h / 2) * f, sx = left ? s.right : s.left, sy = Math.max(s.top + 56, Math.min(s.bottom - 56, fy));
  const mx = (fx + sx) / 2, path = `M${fx.toFixed(1)} ${fy.toFixed(1)} C ${mx.toFixed(1)} ${fy.toFixed(1)}, ${mx.toFixed(1)} ${sy.toFixed(1)}, ${sx.toFixed(1)} ${sy.toFixed(1)}`;
  if (!cx) { cx = prsSvg('svg', { id: 'prs-alr-cx', class: 'prs-alr-cx' + (draw ? ' draw' : ''), 'aria-hidden': 'true' }, [prsSvg('path', { class: 'prs-alr-cxl', pathLength: 1 }), prsSvg('circle', { class: 'prs-alr-cxd', r: 4 }), prsSvg('circle', { class: 'prs-alr-cxe', r: 3 })]); PRS.root.append(cx); }
  cx.setAttribute('width', window.innerWidth); cx.setAttribute('height', window.innerHeight);
  cx.querySelector('path').setAttribute('d', path); const c1 = cx.querySelector('.prs-alr-cxd'), c2 = cx.querySelector('.prs-alr-cxe');
  c1.setAttribute('cx', fx); c1.setAttribute('cy', fy); c2.setAttribute('cx', sx); c2.setAttribute('cy', sy);
}

/* ── Your alerts: every alert of the person signed in, here first ───────────────────────────────────────────────────────────── */
function prsAlrList(trigger) {
  if (PRS.layer && PRS.layer.type === 'alerts') { prsLayerClose(); return; }
  const el = prsE('aside', 'prs-alr-sh prs-alr-ls prs-lyr side-r', null, { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Your alerts' });
  const fill = () => {
    const W = prsAlrWhere(), all = prsAlrMine(), here = all.filter(a => a.where && a.where.key === W.key), else_ = all.filter(a => !a.where || a.where.key !== W.key);
    const x = prsE('button', 'prs-alr-x', prsXSvg(), { type: 'button', 'aria-label': 'Close' }); x.addEventListener('click', () => prsLayerClose());
    const row = a => {
      const P = a.P || { u: 'count', dec: 0 }, inDeck = a.where && a.where.key === W.key ? PRS.seq.findIndex(d => d.ex.id === a.ex) : -1, now = a.v0 != null && !prsAlrChg(a.cond) && prsAlrNow(a, a.v0);
      const sw = prsE('button', 'prs-alr-sw', prsE('i'), { type: 'button', role: 'switch', 'aria-checked': String(!a.paused), 'aria-label': (a.paused ? 'Resume ' : 'Pause ') + a.name });
      sw.addEventListener('click', e => { e.stopPropagation(); a.paused = !a.paused; prsAlrKeep(); fill(); prsAlrPlace(); prsAlrSync(); });
      const del = prsE('button', 'prs-alr-rx', '×', { type: 'button', 'aria-label': 'Delete ' + a.name });
      del.addEventListener('click', e => { e.stopPropagation(); if (!del.dataset.arm) { del.dataset.arm = '1'; del.textContent = 'Delete?'; del.classList.add('arm'); setTimeout(() => { if (del.isConnected) { delete del.dataset.arm; del.textContent = '×'; del.classList.remove('arm'); } }, 2600); return; }
        const L = prsAlrMine(), k = L.findIndex(y => y.id === a.id); if (k >= 0) L.splice(k, 1); prsAlrKeep(); fill(); prsAlrPlace(); prsAlrSync(); prsToast('Alert deleted: ' + a.name); });
      const b = prsE(inDeck >= 0 ? 'button' : 'div', 'prs-alr-row' + (a.paused ? ' paused' : ''), [prsE('i', 'prs-alr-st' + (a.paused ? ' off' : now ? ' now' : '')),
        prsE('span', 'prs-alr-rm', [prsE('b', null, a.name), prsE('span', null, ((typeof PRS_TABN !== 'undefined' && PRS_TABN[a.tab]) || a.slide || '') + ' · ' + prsAlrSay(a, P) + (a.txt0 ? ' · ' + a.txt0 + ' when set' : '')),
          prsE('span', 'prs-alr-rmeta', [prsE('span', 'prs-av-st', (a.to || []).slice(0, 3).map(r => r.k === 'e' ? prsE('i', 'prs-alr-at prs-alr-ats', '@') : prsAv({ name: r.name }, 'prs-av-s'))), prsE('em', null, prsPl((a.to || []).length, 'recipient') + ' · ' + (PRS_ALRFREQ.find(f => f.k === a.freq) || PRS_ALRFREQ[0]).n.toLowerCase() + (a.paused ? ' · paused' : now ? ' · true today' : ''))])]), sw, del],
        inDeck >= 0 ? { type: 'button', 'aria-label': 'Go to ' + a.name + ' and edit it' } : null);
      if (inDeck >= 0) b.addEventListener('click', () => { prsLayerClose(true); if (!PRS.alr || !PRS.alr.on) prsAlrMode(true); prsShow(inDeck, inDeck >= PRS.idx ? 1 : -1); setTimeout(() => { const k = (PRS.alr.ts || []).findIndex(t => t.key === a.key); const btn = document.querySelector('#prs-alr-ov .prs-alr-t[data-i="' + k + '"]'); if (k >= 0) prsAlrOpen(k, btn, a); }, prsReduced() ? 120 : 360); });
      return b;
    };
    const grp = (t, xs) => xs.length ? [prsE('p', 'prs-alr-gh', [prsE('b', null, t), prsE('em', null, String(xs.length))]), ...xs.map(row)] : [];
    el.replaceChildren(prsE('header', 'prs-alr-hd', [prsE('div', 'prs-alr-eb', [prsAlrBell(14), prsE('span', null, 'Your alerts')]), x, prsE('h3', 'prs-alr-lt', all.length ? prsPl(all.length, 'alert') + ', ' + all.filter(a => !a.paused).length + ' on' : 'No alerts yet')]),
      prsE('div', 'prs-alr-bd', all.length ? [...grp(W.name, here), ...grp('Elsewhere', else_)] : [prsE('div', 'prs-alr-e', [prsAlrRadar(), prsE('b', null, 'Nothing is being watched'), prsE('p', null, 'Press A on any slide, choose a figure, and say when you want to hear about it.')])]),
      prsE('footer', 'prs-alr-ft', [prsE('p', 'prs-alr-fn', 'Checked at each data refresh and sent from Sentinel. Prototype: kept in this browser, nothing is sent.')]));
  };
  fill();
  prsLayerOpen({ type: 'alerts', el, trigger, keys: () => true, focus: () => { const f = el.querySelector('.prs-alr-row, .prs-alr-x'); if (f) f.focus({ preventScroll: true }); } });
}
