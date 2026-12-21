/* R7H:BEGIN · Round 7 header and footer (mockup). One block: the bar, the band behind it carrying the Everpure Cell Form
   mesh as Present draws it (the brand lattice's own six cells, uniformly scaled, drawn once on the right, white cells on a
   tinted band, left-edge fade only, built in from the top-right corner), the frosted state once the page has scrolled, and
   the closing band. It acts only under the Everpure theme and on screen; the previous layout and print are untouched.
   The look is chosen by data-r7h on <html>. Nothing below the bar moves: the bar is --gutter + --bar-h tall, the space the
   page already keeps at the top, so the docked strip, the drawers and the sticky table heads keep their offsets. */
(function () {
  'use strict';
  var VARIANT = '@@VARIANT@@', LABEL = '@@LABEL@@';
  var LOOK = VARIANT.split('-')[0], BTN = VARIANT.split('-')[1] || '';        /* 'stone-ink' = the stone band + the whole page restyled, chosen buttons in ink */
  var CFG = { stone: { stage: true }, stonebar: { stage: false }, daylight: { stage: true }, skyline: { stage: true, crisp: true }, peach: { stage: true }, iris: { stage: true }, present: { stage: true } }[LOOK] || { stage: true };
  var CW = 12192, CH = 6858, LW = 600, K = LW / CW, LH = CH * K;
  var PLANES = {"51":"M12191.6 4780C12123.5 4844.8 12062.8 4921.1 12012.2 5009.1L11209.7 6404.2C11128.5 6545.3 11084.5 6701.3 11077.6 6858.5L12191.6 6858.5L12191.6 4780Z","52":"M9486.4 3475C9127.6 3473.8 8795.7 3665.1 8616.8 3976.1L7811.7 5375.6C7458.5 5989.8 7839.5 6744.8 8504 6858.6L10507.3 6858.6C10785.1 6802 11029.5 6628.9 11174 6377.7L11979.1 4978.1C12361.6 4313.2 11883.3 3483.1 11116.2 3480.5L9486.4 3475Z","53":"M0 6857.5L6734.8 6857.5C6729.6 6695.2 6684.8 6533.9 6600.6 6388.6L5188.6 3952.8C5010.5 3645.5 4682.6 3455.8 4327.4 3454.7L932.1 3443.3C924.2 3443.3 916.9 3439 912.9 3432.2L0 1857.4L0 6857.5Z","54":"M7486.4 19.1C7127.6 17.9 6795.7 209.1 6616.8 520.1L5227.4 2935.4C5049.3 3244.9 5050 3625.9 5229.1 3934.9L6047.9 5347.5C6433.7 6013 7395.2 6011.4 7778.7 5344.6L8874.6 3439.8C8878.5 3432.9 8885.9 3428.6 8893.8 3428.6L11098.5 3436C11870 3438.6 12353.4 2603 11966.4 1935.5L11149.7 526.6C10971.6 219.3 10643.7 29.6 10288.5 28.4L7486.4 19.1Z","55":"M11055.4 0C11054.4 175 11099.4 350.1 11190.1 506.7L12192.3 2235.6L12192.3 0L11055.4 0Z","56":"M0 1769.4L657.2 2903.1C835.4 3210.5 1163.2 3400.1 1518.5 3401.3L4320.7 3410.7C4679.5 3411.9 5011.4 3220.6 5190.3 2909.6L6579.7 494.3C6667.8 341.3 6712.1 170.7 6712.8 0L0 0L0 1769.4Z"};
  var root = document.documentElement, NS = 'http://www.w3.org/2000/svg', uid = 0;
  var REF = { '51': [1726.8, 334.3], '52': [1624.8, 297.3], '53': [1273.5, 267.3], '54': [1538.4, 150.5], '55': [1694.5, 13.9], '56': [1275.4, 125.3] };
  var PBM = { T0: 160, NAV_T0: 120, SPREAD: 420, DUR: 520, EASE: 'cubic-bezier(.16,1,.3,1)' }, S60 = Math.sqrt(3) / 2;   /* Present's numbers (pbm-script.js, version 3) */
  var REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !Element.prototype.animate;
  root.classList.add('r7h'); root.setAttribute('data-r7h', LOOK); if (BTN) { root.setAttribute('data-r7b', BTN); root.setAttribute('data-r7p', '1'); }
  if (LABEL) document.title = LABEL + ' · ' + document.title;
  var LAND = (!location.hash || location.hash === '#') ? '#a/P-002?s=revenue&v=Bookings' : '';   /* a review build: opened bare, it goes to Kentworth's Bookings once the app has drawn */
  function el(tag, attrs, kids) { var e = document.createElement(tag), k; for (k in attrs || {}) e.setAttribute(k, attrs[k]); (kids || []).forEach(function (c) { e.appendChild(c); }); return e; }
  function sv(tag, attrs, kids) { var e = document.createElementNS(NS, tag), k; for (k in attrs || {}) e.setAttribute(k, attrs[k]); (kids || []).forEach(function (c) { e.appendChild(c); }); return e; }
  function lattice() {
    var id = 'r7h-m' + (++uid), fade = (180 * LW / 707.23).toFixed(1), far = 1, list = [], sc = LW / 707.23;
    Object.keys(PLANES).sort().forEach(function (p) {          /* the order of arrival: distance of Present's own reference point for the cell from the top-right corner */
      var g = REF[p] || [1404, 200], dist = Math.hypot(LW - (g[0] - 1050.77) * sc, g[1] * sc);
      far = Math.max(far, dist); list.push([p, dist]);
    });
    var cells = list.map(function (c) { return sv('g', { 'class': 'r7h-c', 'data-d': (c[1] / far).toFixed(3) }, [sv('path', { d: PLANES[c[0]], transform: 'scale(' + K.toFixed(7) + ')' })]); });
    return sv('svg', { 'class': 'r7h-mesh', viewBox: '0 0 ' + LW + ' ' + LH.toFixed(1), width: LW, height: LH.toFixed(1), 'aria-hidden': 'true', focusable: 'false' }, [
      sv('defs', {}, [
        sv('linearGradient', { id: id + 'g', gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: LW + 60, y2: 0 }, [sv('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': 0 }), sv('stop', { offset: (fade / (LW + 60)).toFixed(5), 'stop-color': '#fff', 'stop-opacity': 1 }), sv('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 1 })]),
        sv('mask', { id: id, maskUnits: 'userSpaceOnUse', x: 0, y: -80, width: LW + 60, height: LH + 160 }, [sv('rect', { x: 0, y: -80, width: LW + 60, height: LH + 160, fill: 'url(#' + id + 'g)' })])   /* one rect: two met at a hairline seam */
      ]),
      sv('g', { mask: 'url(#' + id + ')' }, cells)
    ]);
  }
  /* The brand mesh motion exactly as Present plays it (pbm-script.js, "Mesh Animations: Clean"): the field is already there;
     whole opaque cells arrive one after another from the top-right corner. A cell on the top edge travels down-left along the
     lattice's 60-degree edge from above the frame; a cell on the right edge travels along the horizontal from beyond it; an
     interior cell grows from its corner nearest the origin. No fade, no rotation, a strong ease-out, about 1.1 s in all.
     While it builds, the cells are opaque inside one group at the cells' own opacity, so a travelling cell never shows a
     brighter overlap with a settled neighbour (the r7h-build class). */
  function plan(g, W) {
    var b; try { b = g.getBBox(); } catch (e) { b = null; }
    if (!b || !(b.width > 0) || !(b.height > 0)) return null;
    if (b.y <= 2) { var D = (b.y + b.height) / S60 + 6; return { kind: 'slide', from: Math.round(D * 0.5) + 'px ' + Math.round(-D * S60) + 'px' }; }
    if (b.x + b.width >= W - 2) return { kind: 'slide', from: Math.round(W - b.x + 6) + 'px 0px' };
    return { kind: 'scale', origin: Math.round(b.x + b.width) + 'px ' + Math.round(b.y) + 'px' };
  }
  function cellsIn(svg, t0) {
    if (!svg) return 0;
    if (REDUCED) { svg.classList.remove('r7h-wait'); return 0; }
    var my = (svg.__tok = (svg.__tok || 0) + 1), list = [];
    Array.prototype.forEach.call(svg.querySelectorAll('.r7h-c'), function (g) {
      g.getAnimations().forEach(function (a) { try { a.cancel(); } catch (e) { /* none */ } });
      var p = plan(g, LW); if (!p) return;
      var o = { delay: (t0 || 0) + Math.round((+g.getAttribute('data-d') || 0) * PBM.SPREAD), duration: PBM.DUR, easing: PBM.EASE, fill: 'backwards' }, a;
      try {
        a = p.kind === 'slide' ? g.animate([{ translate: p.from }, { translate: '0px 0px' }], o)
          : g.animate([{ scale: '0.08', opacity: 0, transformOrigin: p.origin }, { scale: '0.1', opacity: 1, transformOrigin: p.origin, offset: 0.004 }, { scale: '1', opacity: 1, transformOrigin: p.origin }], o);
      } catch (e) { a = null; }
      if (a) list.push(a);
    });
    svg.classList.remove('r7h-wait');
    if (!list.length) return 0;
    svg.classList.add('r7h-build');
    var clear = function () { if (svg.__tok === my) svg.classList.remove('r7h-build'); };
    Promise.all(list.map(function (a) { return a.finished; })).then(clear, clear);
    setTimeout(clear, (t0 || 0) + PBM.SPREAD + PBM.DUR + 250);
    return list.length;
  }
  /* the page's own rule: what sits under the welcome waits, and makes its entrance as the welcome leaves */
  function welcoming() { return root.classList.contains('ep-welcoming') || !!document.getElementById('c360loading'); }
  /* Where the page is, as the app itself would write it (pfHashBuild, from its own state), not as the browser's address bar says: a preview
     frame refuses history.pushState, so location.hash can stand still while the page moves from tab to tab. Before the first draw the app's
     state is not yet read, so the address bar is used. */
  function addr() { if (window.__c360FirstRender === true) { try { if (typeof pfHashBuild === 'function') { var h = pfHashBuild(); if (typeof h === 'string' && h) return h; } } catch (e) { /* fall back */ } } return location.hash || ''; }
  function acct() { var m = /^#a\/([^?\/]+)/.exec(addr()); return m ? m[1] : ''; }
  function fit() {
    var bar = document.getElementById('topbar'), nav = document.getElementById('nav'); if (!bar) return;
    var bh = bar.offsetHeight, stage = 0;
    if (CFG.stage) {
      var ok = nav && nav.offsetParent !== null && nav.offsetHeight > 0, bottom = ok ? Math.round(nav.getBoundingClientRect().bottom + (window.pageYOffset || 0)) : 0;
      stage = ok && bottom > bh && bottom < bh + 420 ? bottom - bh : (CFG.crisp ? 0 : 72);
    }
    root.style.setProperty('--r7h-stage', stage + 'px'); root.style.setProperty('--r7h-bandh', (bh + stage) + 'px');
  }
  var headMesh = null, ro = window.ResizeObserver ? new ResizeObserver(fit) : null;
  function watch() { if (ro) ['topbar', 'rechead', 'nav'].forEach(function (id) { var e = document.getElementById(id); if (e) ro.observe(e); }); }
  function build() {
    if (document.getElementById('r7h-band')) return;
    headMesh = lattice(); if (!CFG.stage) headMesh.style.top = (-Math.round(LH * 0.59)) + 'px';
    if (!REDUCED && welcoming()) headMesh.classList.add('r7h-wait');           /* held back under the welcome, so it is never seen settled and then built again */
    var band = el('div', { id: 'r7h-band', 'aria-hidden': 'true' }, [el('div', { 'class': 'r7h-tone' }), headMesh]), glass = el('div', { id: 'r7h-glass', 'aria-hidden': 'true' });
    document.body.insertBefore(glass, document.body.firstChild); document.body.insertBefore(band, glass);
  }
  function foot() {
    var f = document.getElementById('ep-foot'); if (!f) return false; if (f.querySelector('#r7h-fband')) return true;
    var m = lattice(), fb = el('div', { id: 'r7h-fband', 'aria-hidden': 'true' }, [el('div', { 'class': 'r7h-tone' }), m]); f.insertBefore(fb, f.firstChild);
    if (window.IntersectionObserver) { var io = new IntersectionObserver(function (es) { if (!welcoming() && es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); cellsIn(m, PBM.NAV_T0); } }, { threshold: 0.35 }); io.observe(f); }
    return true;
  }
  function themed() { return root.getAttribute('data-theme') === 'everpure'; }
  /* the main chart's range becomes its subtitle (full-page looks): "· FY24 Q3 – FY27 Q3" is drawn afresh by the app each time, so it is re-read each time */
  function subtitle() {
    if (!BTN) return; var e = document.querySelector('#r3-hero .r3-bkq-rng'); if (!e) return;
    var t = (e.textContent || '').replace(/^\s*·\s*/, '').replace(/\s+/g, ' ').trim(); if (!t) return;
    var s = t + ' · booked each quarter, against the pipeline at the quarter\u2019s start';
    if (e.getAttribute('data-r7s') !== s) e.setAttribute('data-r7s', s);
  }
  /* which section this is, from the address (the tabs carry no key): the band takes that section's colour, as a chapter does in Present */
  var SEC = { '': 'ov', overview: 'ov', company: 'ov', revenue: 'fin', deals: 'deals', 'install-base': 'ib', service: 'svc' };
  function section() { var m = /[?&]s=([^&]+)/.exec(addr()), k = SEC[m ? decodeURIComponent(m[1]) : ''] || 'ov'; if (root.getAttribute('data-r7sec') !== k) root.setAttribute('data-r7sec', k); return k; }
  /* the Company tab is taken out of the row (hidden, not deleted; its page is still reachable by address) */
  function company() { var n = document.getElementById('nav'); if (!n) return; Array.prototype.forEach.call(n.querySelectorAll('.tab'), function (t) { if (/^\s*Company\s*$/.test(t.textContent || '') && t.getAttribute('data-r7x') !== 'company') t.setAttribute('data-r7x', 'company'); }); }
  /* The frame on every account page. The app turns its new frame on only for the pages it has redesigned (it looks for a marker in the panel);
     Overview and a few inner views are still George's own pages, so they showed the old dark bar and no section colour. The same marker is
     laid on those pages, so the header and footer follow the section everywhere. The page's own content is not touched. Not on Portfolio, and
     not while "previous layout" is chosen. */
  function classic() { try { return typeof PL2 !== 'undefined' && !!PL2.classic; } catch (e) { return false; } }
  function frame() {
    var p = document.getElementById('panel'); if (!p) return;
    if (!p.__r7f && typeof MutationObserver !== 'undefined') { p.__r7f = 1; new MutationObserver(function () { try { frame(); section(); rebuild(); settle(); } catch (e) { /* the page still draws */ } }).observe(p, { childList: true }); }
    if (!acct() || classic() || !p.firstElementChild || p.querySelector('.pl2-classicbar') || p.querySelector(':scope > .pl2, :scope > .pl2-themed')) return;
    var i = document.createElement('i'); i.className = 'pl2-themed r7h-framed'; i.hidden = true; p.appendChild(i);
    try { epTheme(true); epChrome(); } catch (e) { /* the page keeps its own bar */ }
    fit();
  }
  /* the app redraws the tab row; the mark is put back the moment it does, so the tab never flashes */
  function navWatch() { var n = document.getElementById('nav'); if (!n) return; company(); if (n.__r7x || typeof MutationObserver === 'undefined') return; n.__r7x = 1; new MutationObserver(function () { try { company(); section(); rebuild(); settle(); } catch (e) { /* the row still draws */ } }).observe(n, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-selected'] }); }   /* the row's own redraw is the signal that works everywhere, address or no address */
  function onScroll() { root.classList.toggle('r7h-stuck', (window.pageYOffset || 0) > 6); }
  build(); section(); navWatch(); fit(); watch(); onScroll();
  window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', fit);
  /* the app changes the address with history.pushState on a tab press (no hashchange fires), so the route is read from all four doors */
  var routeT = 0;
  /* Another account or another section is another page, so the mesh builds again, as it does on each slide in Present. It has to clear in
     the same frame as the colour changes and then build: the first version waited 450 ms for the page to settle before it started, so the
     mesh sat there fully drawn in the new colour and only then vanished and built (Ankur, 18 Dec). Now the cells are hidden the moment the
     change is seen (r7h-wait) and the build starts as soon as the frame is on, with no wait. */
  var lastKey = '', buildT = 0;
  function rebuild() {
    if (!played || !headMesh) return;
    if (!acct()) { lastKey = ''; return; }                 /* Portfolio: coming back to an account is a new page too */
    if (welcoming()) return;
    var k = acct() + '|' + section(); if (k === lastKey) return;
    lastKey = k; if (REDUCED) return;
    headMesh.classList.add('r7h-wait');
    var n = 0, done = false, go = function () {
      if (done) return;
      if (themed()) { done = true; clearInterval(buildT); fit(); cellsIn(headMesh, PBM.NAV_T0); }
      else if (++n > 16) { done = true; clearInterval(buildT); headMesh.classList.remove('r7h-wait'); }   /* previous layout: nothing to build, never leave it hidden */
    };
    clearInterval(buildT); go();                         /* frame already on (most tab changes): armed in the same task, so the first frame drawn is already the build */
    if (!done) { buildT = setInterval(go, 40); setTimeout(go, 0); }   /* Overview: the frame comes on a moment later */
  }
  function settle() { clearTimeout(routeT); routeT = setTimeout(function () { section(); frame(); watch(); fit(); foot(); company(); rebuild(); }, 450); }   /* housekeeping once the page has settled; the build itself no longer waits for it */
  function route() { section(); navWatch(); rebuild(); setTimeout(function () { section(); frame(); watch(); fit(); foot(); company(); rebuild(); }, 0); settle(); }
  window.addEventListener('hashchange', route); window.addEventListener('popstate', route);
  ['pushState', 'replaceState'].forEach(function (k) { var o = history[k]; if (typeof o !== 'function') return; try { history[k] = function () { var r = o.apply(this, arguments); try { route(); } catch (e) { /* the address still changed */ } return r; }; } catch (e) { /* leave the browser's own */ } });
  var tries = 0, played = false, t = setInterval(function () {          /* the footer is drawn by the app; the first draw sets the account head's height */
    var done = foot(); watch(); fit(); subtitle(); section(); navWatch(); frame();
    if (window.__c360FirstRender === true && LAND) { var go = LAND; LAND = ''; location.hash = go; }
    if (window.__c360FirstRender === true && !LAND && !played && themed() && !welcoming()) { played = true; lastKey = acct() + '|' + section(); cellsIn(headMesh, PBM.T0); }
    if (!played && tries > 280 && headMesh) headMesh.classList.remove('r7h-wait');       /* never leave the mesh hidden if the welcome did not clear */
    if ((done && played) || ++tries > 600) clearInterval(t);
  }, 100);
  if (window.MutationObserver) { var sh = document.getElementById('shell'); if (sh) new MutationObserver(function () { foot(); watch(); fit(); }).observe(sh, { childList: true }); }
  if (window.MutationObserver && BTN) { var pn = document.getElementById('panel'), due = false; if (pn) new MutationObserver(function () { if (due) return; due = true; requestAnimationFrame(function () { due = false; subtitle(); }); }).observe(pn, { childList: true, subtree: true }); }
  document.addEventListener('keydown', function (e) {                    /* "/" goes to the search, as the key hint in the field says */
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || root.getAttribute('data-theme') !== 'everpure') return;
    var x = e.target, tag = x && x.tagName; if (x && (x.isContentEditable || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT')) return;
    var s = document.getElementById('search'); if (s) { e.preventDefault(); s.focus(); }
  });
  window.__r7h = { variant: VARIANT, fit: fit, replay: function () { return cellsIn(headMesh, PBM.T0); } };
})();
/* R7H:END */
