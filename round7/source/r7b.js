/* R7B:BEGIN · Round 7 mockup, 18 Dec · George's frame, a floating dock, a banner for each section (see r7b.css for the brief)
   Runs inside the app script, after R7H, so it reads the app's own registers (D) and state. It adds and changes nothing of the
   app's: a white bar behind the header; a dock that presses the page's own (now unseen) section tabs, with a menu of every
   second-level page; one line of account facts beside the name; and a banner for the section with the section's emblem as a
   watermark (18 Dec, late: the isometric illustrations were taken out for something simpler; see bp/illo3.py and bp/wm.py). */
(function () {
  var root = document.documentElement; root.classList.add('r7b');
  var SEC = [['ov', 'Overview'], ['fin', 'Financials'], ['deals', 'Deals'], ['ib', 'Install base'], ['svc', 'Service']];
  var NAME = {}; SEC.forEach(function (s) { NAME[s[0]] = s[1]; });
  var SID = { ov: 'overview', fin: 'revenue', deals: 'deals', ib: 'install-base', svc: 'service' };
  var LINE3 = { ov: 'Health, value and what to watch', fin: 'Bookings, renewals and lifetime value', deals: 'Pipeline, pricing and win/loss', ib: 'Fleet, lifecycle, capacity and reliability', svc: 'Cases, escalations and response' };
  var SUBS = { ov: [], fin: ['CLV', 'Bookings', 'Renewals'], deals: ['Pipeline', 'Pricing', 'Win/loss'], ib: ['Fleet', 'Lifecycle', 'Capacity', 'Reliability'], svc: ['Cases'] };   /* what the pages show today; each list is re-read from the page whenever that section is open */
  var ICON = {
    ov: '<rect x="2.5" y="2.5" width="4.5" height="4.5"/><rect x="9" y="2.5" width="4.5" height="4.5"/><rect x="2.5" y="9" width="4.5" height="4.5"/><rect x="9" y="9" width="4.5" height="4.5"/>',
    fin: '<path d="M3.5 13V8.5M8 13V3.5M12.5 13v-3"/><path d="M2 13.5h12"/>',
    deals: '<path d="M2.5 3h11l-4.2 5.2V13L6.7 11.6V8.2Z"/>',
    ib: '<path d="M8 2.2l5.8 2.9L8 8 2.2 5.1Z"/><path d="M2.2 8l5.8 2.9L13.8 8"/><path d="M2.2 10.9l5.8 2.9 5.8-2.9"/>',
    svc: '<circle cx="8" cy="8" r="5.8"/><circle cx="8" cy="8" r="2.4"/><path d="M3.9 3.9l2.4 2.4M9.7 9.7l2.4 2.4M12.1 3.9L9.7 6.3M6.3 9.7l-2.4 2.4"/>' };
  function icon(k, size) { return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 16 16" fill="none" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[k] + '</svg>'; }
  function themed() { return root.getAttribute('data-theme') === 'everpure'; }
  function sec() { return root.getAttribute('data-r7sec') || 'ov'; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function tabs() { return Array.prototype.slice.call(document.querySelectorAll('#panel > .viewtabs > .viewtab')); }
  function label(e) { return (e.textContent || '').trim(); }

  /* ── going somewhere: the page's own tabs do the work, so every rule the app has for a change still runs ── */
  function go(k, view) {
    var here = sec() === k;
    if (view && here) { var t = tabs().filter(function (x) { return label(x) === view; })[0]; if (t && t.getAttribute('aria-selected') !== 'true') t.click(); return; }
    if (view) { try { if (state.view) state.view[SID[k]] = view; } catch (e) { /* the section opens on its usual page */ } }
    if (here) return;
    var n = document.getElementById('nav'); if (!n) return;
    var b = Array.prototype.filter.call(n.querySelectorAll('.tab'), function (x) { return label(x) === NAME[k]; })[0]; if (b) b.click();
  }

  /* ── the white bar behind the header, and the dock with its menu ── */
  var bar = document.createElement('div'); bar.id = 'r7b-bar'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
  var dock = document.createElement('nav'); dock.id = 'r7b-dock'; dock.setAttribute('aria-label', 'Sections');
  var dk = document.createElement('div'); dk.className = 'r7b-dk'; var fly = document.createElement('div'); fly.className = 'r7b-fly'; var fl = document.createElement('div'); fl.className = 'r7b-fl'; fly.appendChild(fl);
  SEC.forEach(function (s) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'r7b-it'; b.setAttribute('data-k', s[0]); b.setAttribute('aria-label', s[1]); b.innerHTML = icon(s[0], 20);
    b.addEventListener('click', function () { go(s[0]); }); dk.appendChild(b);
  });
  dock.appendChild(dk); dock.appendChild(fly); document.body.appendChild(dock);
  fl.addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('[data-go]') : null; if (!b) return; go(b.getAttribute('data-go'), b.getAttribute('data-view') || ''); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
  var flyKey = '';
  function markDock() {
    var k = sec(), now = tabs(); if (now.length) SUBS[k] = now.map(label);
    var cur = (now.filter(function (x) { return x.getAttribute('aria-selected') === 'true'; })[0]), curName = cur ? label(cur) : '';
    Array.prototype.forEach.call(dk.children, function (b) { if (b.getAttribute('data-k') === k) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    var key = k + '|' + curName + '|' + JSON.stringify(SUBS); if (key === flyKey) return; flyKey = key;
    fl.innerHTML = SEC.map(function (s) {
      var subs = SUBS[s[0]].length ? SUBS[s[0]].map(function (v) { return '<button type="button" class="r7b-sub' + (s[0] === k && v === curName ? ' on' : '') + '" data-go="' + s[0] + '" data-view="' + esc(v) + '">' + esc(v) + '</button>'; }).join(', ') : esc(LINE3[s[0]]);
      return '<div class="r7b-row' + (s[0] === k ? ' on' : '') + '">' + icon(s[0], 18) + '<div><button type="button" class="r7b-nm" data-go="' + s[0] + '">' + s[1] + '</button><div class="r7b-subs">' + subs + '</div></div></div>';
    }).join('');
  }

  /* ── the account's one line of facts, beside its name ── */
  function meta() {
    var row = document.querySelector('#rechead .titlerow'); if (!row || typeof D === 'undefined' || typeof state === 'undefined') return;
    var a = D.accounts.filter(function (x) { return x.id === state.accountId; })[0]; if (!a) return;
    var kids = D.accounts.filter(function (x) { return x.parent_id === a.id; }).length;
    var bits = [kids ? kids + ' sub account' + (kids === 1 ? '' : 's') : '', a.tier, a.segment, a.industry, a.g2000 ? 'G2000' : ''].filter(Boolean), html = bits.map(esc).join('<i>·</i>');
    var m = row.querySelector('.r7b-meta'); if (!m) { m = document.createElement('span'); m.className = 'r7b-meta'; row.appendChild(m); }
    if (m.getAttribute('data-h') !== html) { m.innerHTML = html; m.setAttribute('data-h', html); }
  }

  /* ── the emblems: one flat emblem per section (compass, coin, funnel, server rack, lifebuoy), drawn large and faint as a
     watermark on the banner; fixed pictures, not data. Written by bp/illo3.py and bp/wm.py ── */
  var ART_W = 600, ART_H = 172, ART = {
    ov: "<g transform=\"translate(354.0 -24.0) scale(2.3600)\" stroke-width=\"1.102\" opacity=\"0.21\"><circle cx=\"50\" cy=\"50\" r=\"44\" class=\"s\" style=\"--i:0\" pathLength=\"1\"/><line x1=\"94.00\" y1=\"50.00\" x2=\"86.50\" y2=\"50.00\" class=\"s\" style=\"--i:1\" pathLength=\"1\"/><line x1=\"50.00\" y1=\"94.00\" x2=\"50.00\" y2=\"86.50\" class=\"s\" style=\"--i:2\" pathLength=\"1\"/><line x1=\"6.00\" y1=\"50.00\" x2=\"13.50\" y2=\"50.00\" class=\"s\" style=\"--i:3\" pathLength=\"1\"/><line x1=\"50.00\" y1=\"6.00\" x2=\"50.00\" y2=\"13.50\" class=\"s\" style=\"--i:4\" pathLength=\"1\"/><path d=\"M28 72 L44.4 44.4 L55.6 55.6Z\" class=\"s\" style=\"--i:5\" pathLength=\"1\"/><path d=\"M72 28 L44.4 44.4 L55.6 55.6Z\" fill=\"#1F6FBF\" class=\"f\" style=\"--i:6\" pathLength=\"1\"/><circle cx=\"50\" cy=\"50\" r=\"3.20\" class=\"s\" style=\"--i:7\" pathLength=\"1\"/></g>",
    fin: "<g transform=\"translate(354.0 -24.0) scale(2.3600)\" stroke-width=\"1.102\" opacity=\"0.21\"><circle cx=\"50\" cy=\"50\" r=\"44\" class=\"s\" style=\"--i:0\" pathLength=\"1\"/><circle cx=\"50\" cy=\"50\" r=\"36.50\" class=\"s\" style=\"--i:1\" pathLength=\"1\"/><path d=\"M59.5 40.5 C58 34 53.5 31.5 49.5 31.5 C44 31.5 40 35 40 40 C40 46 45 48 50 50 C55.5 52 60.5 54.5 60.5 60 C60.5 65.5 56 68.5 50 68.5 C45 68.5 40.5 66 39.5 59.5\" class=\"s\" style=\"--i:2\" pathLength=\"1\"/><line x1=\"50\" y1=\"25.50\" x2=\"50\" y2=\"74.50\" class=\"s\" style=\"--i:3\" pathLength=\"1\"/></g>",
    deals: "<g transform=\"translate(354.0 -24.0) scale(2.3600)\" stroke-width=\"1.102\" opacity=\"0.21\"><path d=\"M12 10 H88 L61 44 V74 L39 82 V44Z\" class=\"s\" style=\"--i:0\" pathLength=\"1\"/><line x1=\"21.50\" y1=\"22\" x2=\"78.50\" y2=\"22\" class=\"s\" style=\"--i:1\" pathLength=\"1\"/><line x1=\"30.30\" y1=\"33\" x2=\"69.70\" y2=\"33\" class=\"s\" style=\"--i:2\" pathLength=\"1\"/><circle cx=\"50\" cy=\"92.50\" r=\"3.80\" fill=\"#1F6FBF\" class=\"f\" style=\"--i:3\" pathLength=\"1\"/></g>",
    ib: "<g transform=\"translate(354.0 -24.0) scale(2.3600)\" stroke-width=\"1.102\" opacity=\"0.21\"><rect x=\"10\" y=\"12\" width=\"80\" height=\"22\" rx=\"4\" class=\"s\" style=\"--i:0\" pathLength=\"1\"/><circle cx=\"22.50\" cy=\"23\" r=\"3.10\" fill=\"#1F6FBF\" class=\"f\" style=\"--i:1\" pathLength=\"1\"/><line x1=\"56\" y1=\"23\" x2=\"64\" y2=\"23\" class=\"s\" style=\"--i:2\" pathLength=\"1\"/><line x1=\"70\" y1=\"23\" x2=\"78\" y2=\"23\" class=\"s\" style=\"--i:3\" pathLength=\"1\"/><rect x=\"10\" y=\"39\" width=\"80\" height=\"22\" rx=\"4\" class=\"s\" style=\"--i:4\" pathLength=\"1\"/><circle cx=\"22.50\" cy=\"50\" r=\"3.10\" fill=\"#1F6FBF\" class=\"f\" style=\"--i:5\" pathLength=\"1\"/><line x1=\"56\" y1=\"50\" x2=\"64\" y2=\"50\" class=\"s\" style=\"--i:6\" pathLength=\"1\"/><line x1=\"70\" y1=\"50\" x2=\"78\" y2=\"50\" class=\"s\" style=\"--i:7\" pathLength=\"1\"/><rect x=\"10\" y=\"66\" width=\"80\" height=\"22\" rx=\"4\" class=\"s\" style=\"--i:8\" pathLength=\"1\"/><circle cx=\"22.50\" cy=\"77\" r=\"3.10\" fill=\"#1F6FBF\" class=\"f\" style=\"--i:9\" pathLength=\"1\"/><line x1=\"56\" y1=\"77\" x2=\"64\" y2=\"77\" class=\"s\" style=\"--i:10\" pathLength=\"1\"/><line x1=\"70\" y1=\"77\" x2=\"78\" y2=\"77\" class=\"s\" style=\"--i:11\" pathLength=\"1\"/></g>",
    svc: "<g transform=\"translate(354.0 -24.0) scale(2.3600)\" stroke-width=\"1.102\" opacity=\"0.21\"><path d=\"M6 50 A44 44 0 1 0 94 50 A44 44 0 1 0 6 50Z M31.5 50 A18.5 18.5 0 1 0 68.5 50 A18.5 18.5 0 1 0 31.5 50Z\" fill-rule=\"evenodd\" class=\"s\" style=\"--i:0\" pathLength=\"1\"/><path d=\"M65.52 60.08 L86.90 73.96 A44 44 0 0 1 73.96 86.90 L60.08 65.52 A18.5 18.5 0 0 0 65.52 60.08Z\" fill=\"#1F6FBF\" class=\"f\" style=\"--i:1\" pathLength=\"1\"/><path d=\"M39.92 65.52 L26.04 86.90 A44 44 0 0 1 13.10 73.96 L34.48 60.08 A18.5 18.5 0 0 0 39.92 65.52Z\" fill=\"#1F6FBF\" class=\"f\" style=\"--i:2\" pathLength=\"1\"/><path d=\"M34.48 39.92 L13.10 26.04 A44 44 0 0 1 26.04 13.10 L39.92 34.48 A18.5 18.5 0 0 0 34.48 39.92Z\" fill=\"#1F6FBF\" class=\"f\" style=\"--i:3\" pathLength=\"1\"/><path d=\"M60.08 34.48 L73.96 13.10 A44 44 0 0 1 86.90 26.04 L65.52 39.92 A18.5 18.5 0 0 0 60.08 34.48Z\" fill=\"#1F6FBF\" class=\"f\" style=\"--i:4\" pathLength=\"1\"/></g>"
  };

  /* ── the section's banner ── */
  var sb = document.createElement('div'); sb.id = 'r7b-sb'; sb.innerHTML = '<div class="r7b-tt"></div><div class="r7b-ln"></div><svg aria-hidden="true" fill="none" stroke="#1F6FBF" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"></svg>'; var sbKey = '', drawT = 0;
  function banner() {
    var plate = document.querySelector('#main > .plate'); if (!plate || typeof state === 'undefined' || !state.accountId || state.home) return;
    if (sb.parentNode !== plate) plate.appendChild(sb);
    var sc = document.getElementById('scope'), h = sc ? Math.round(sc.getBoundingClientRect().height) : 0; if (root.style.getPropertyValue('--r7b-scope-h') !== h + 'px') root.style.setProperty('--r7b-scope-h', h + 'px');
    var k = sec(); if (k === sbKey) return;                    /* the picture belongs to the section: it changes with the section and with nothing else */
    var svg = sb.querySelector('svg');
    sb.querySelector('.r7b-tt').textContent = NAME[k]; sb.querySelector('.r7b-ln').textContent = LINE3[k];
    svg.setAttribute('width', ART_W); svg.setAttribute('height', ART_H); svg.setAttribute('viewBox', '0 0 ' + ART_W + ' ' + ART_H); svg.innerHTML = ART[k] || '';
    svg.setAttribute('class', 'r7b-draw'); clearTimeout(drawT); drawT = setTimeout(function () { svg.setAttribute('class', ''); }, 2200);   /* it draws itself once when the section opens, then it is a still picture */
    sbKey = k;
  }

  /* ── keep it in step with the page ── */
  var t = 0;
  function sync() { if (!themed()) return; try { markDock(); meta(); banner(); } catch (e) { /* the page still works without the extras */ } }
  function soon() { clearTimeout(t); t = setTimeout(sync, 0); setTimeout(sync, 120); }
  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(soon).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-r7sec'] });
    var seen = null, watch = function () {                      /* the panel and the account header are redrawn by the app; each redraw is the signal */
      var p = document.getElementById('panel'), h = document.getElementById('rechead'); if (!p || !h || p === seen) return; seen = p;
      new MutationObserver(soon).observe(p, { childList: true }); new MutationObserver(soon).observe(h, { childList: true, subtree: true, characterData: true });
    };
    watch(); var w = setInterval(function () { watch(); sync(); if (seen && window.__c360FirstRender === true) clearInterval(w); }, 200);
  }
  window.addEventListener('hashchange', soon); window.addEventListener('popstate', soon);
  var rz = 0; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(sync, 120); });
  window.__r7b = { sync: sync, go: go };
})();
/* R7B:END */
