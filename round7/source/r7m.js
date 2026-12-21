/* R7M:BEGIN · Round 7 mockup, 20 Dec · the motion layer (see r7m.css for the thesis and what each part is for)
   Runs after R7B. It adds only its own unseen helper elements (a marker and a highlight in the dock, a highlight in its menu,
   a sliding block in the tab row and in the switches) and re-draws the dock's five icons in separate strokes so that each can
   move; it changes none of the page's figures, text or behaviour. If anything here fails, .r7m is never set and the page
   looks and works as before. */
(function () {
  var root = document.documentElement, dock = document.getElementById('r7b-dock');
  if (!root.classList.contains('r7b') || !dock) return;
  var dk = dock.querySelector('.r7b-dk'), fl = dock.querySelector('.r7b-fl'); if (!dk || !fl) return;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function el(tag, cls) { var e = document.createElement(tag); e.className = cls; e.setAttribute('aria-hidden', 'true'); return e; }
  function shown(e) { return !!(e && e.getClientRects().length); }

  /* ── the five icons, the same drawings as before with their strokes separated so that each part can move ── */
  var ICON = {
    ov: '<rect class="t1" x="2.5" y="2.5" width="4.5" height="4.5"/><rect class="t2" x="9" y="2.5" width="4.5" height="4.5"/><rect class="t3" x="2.5" y="9" width="4.5" height="4.5"/><rect class="t4" x="9" y="9" width="4.5" height="4.5"/>',
    fin: '<path class="b1" d="M3.5 13V8.5"/><path class="b2" d="M8 13V3.5"/><path class="b3" d="M12.5 13v-3"/><path d="M2 13.5h12"/>',
    deals: '<path d="M2.5 3h11l-4.2 5.2V13L6.7 11.6V8.2Z"/><circle class="dp" cx="8" cy="5" r=".95"/>',
    ib: '<path class="l1" d="M8 2.2l5.8 2.9L8 8 2.2 5.1Z"/><path d="M2.2 8l5.8 2.9L13.8 8"/><path class="l3" d="M2.2 10.9l5.8 2.9 5.8-2.9"/>',
    svc: '<g class="rot"><circle cx="8" cy="8" r="5.8"/><circle cx="8" cy="8" r="2.4"/><path d="M3.9 3.9l2.4 2.4M9.7 9.7l2.4 2.4M12.1 3.9L9.7 6.3M6.3 9.7l-2.4 2.4"/></g>' };
  function dress(svg, k) { if (svg && ICON[k] && svg.getAttribute('data-r7m') !== k) { svg.innerHTML = ICON[k]; svg.setAttribute('data-r7m', k); } }
  Array.prototype.forEach.call(dk.querySelectorAll('.r7b-it'), function (b) { dress(b.querySelector('svg'), b.getAttribute('data-k')); });

  /* ── the dock: a marker on the open section that glides when the section changes, and a highlight that follows the pointer ── */
  var mark = el('span', 'r7m-mark'), hov = el('span', 'r7m-hov'); dk.appendChild(hov); dk.appendChild(mark);
  var markY = null;
  function place() {
    if (!shown(dock)) return;                                    /* hidden (Portfolio, previous layout): keep the last place */
    var cur = dk.querySelector('.r7b-it[aria-current="page"]'); if (!cur) { mark.style.opacity = '0'; return; }
    var y = cur.offsetTop, to = 'translateY(' + y + 'px)'; mark.style.opacity = '1';
    if (markY !== null && y !== markY && !reduce && mark.animate) {
      var a = markY, d = y - a;                                   /* it stretches a little on the way, like something being moved */
      mark.animate([{ transform: 'translateY(' + a + 'px) scaleY(1)' }, { transform: 'translateY(' + (a + d * .55) + 'px) scaleY(1.18)', offset: .5 }, { transform: to + ' scaleY(1)' }], { duration: 460, easing: 'cubic-bezier(.3,0,.15,1)' });
    }
    mark.style.transform = to; markY = y;
  }
  new MutationObserver(place).observe(dk, { attributes: true, subtree: true, attributeFilter: ['aria-current'] });
  var hovOn = false;
  function glide(h, on, set) {                                    /* the first appearance is in place; after that it slides */
    if (!on) { var t = h.style.transition; h.style.transition = 'none'; set(); void h.offsetWidth; h.style.transition = t; } else set();
    h.style.opacity = '1';
  }
  dk.addEventListener('pointerover', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('.r7b-it') : null; if (!b) return;
    glide(hov, hovOn, function () { hov.style.transform = 'translateY(' + b.offsetTop + 'px)'; }); hovOn = true;
  });
  dk.addEventListener('pointerleave', function () { hov.style.opacity = '0'; hovOn = false; });
  /* a section pressed with the mouse lets go of the keyboard focus, so the menu closes when the pointer leaves (it stayed open
     before, held by the focus); a section chosen from the keyboard keeps the focus, and its menu, as it should */
  dk.addEventListener('click', function (e) { var b = e.detail && e.target && e.target.closest ? e.target.closest('.r7b-it') : null; if (b && b.blur) b.blur(); });

  /* ── its menu: the same icons, a place in the order for each row, and a highlight that follows the pointer between rows ── */
  var fhov = el('span', 'r7m-fhov'), fhovOn = false;
  function dressMenu() {
    Array.prototype.forEach.call(fl.querySelectorAll('.r7b-row'), function (r, i) {
      var nm = r.querySelector('.r7b-nm'); if (nm) dress(r.querySelector('svg'), nm.getAttribute('data-go'));
      if (r.style.getPropertyValue('--j') !== String(i)) r.style.setProperty('--j', String(i));
    });
    if (fhov.parentNode !== fl) { fl.appendChild(fhov); fhov.style.opacity = '0'; fhovOn = false; }
  }
  new MutationObserver(dressMenu).observe(fl, { childList: true });
  fl.addEventListener('pointerover', function (e) {
    var r = e.target && e.target.closest ? e.target.closest('.r7b-row') : null; if (!r) return;
    glide(fhov, fhovOn, function () { fhov.style.transform = 'translateY(' + r.offsetTop + 'px)'; fhov.style.height = r.offsetHeight + 'px'; }); fhovOn = true;
  });
  dock.addEventListener('pointerleave', function () { fhov.style.opacity = '0'; fhovOn = false; });

  /* ── selections that slide: the open tab on the banner (every section) and the switches (Bookings only) ── */
  var memo = {};
  function slide(box, sel, key) {
    var t = null, kids = box.children, i;
    for (i = 0; i < kids.length; i++) if (kids[i].classList && kids[i].classList.contains('r7m-thumb')) t = kids[i];
    if (!sel || !shown(sel)) { if (t) { box.removeChild(t); box.classList.remove('r7m-has'); } return; }
    var made = false; if (!t) { t = el('span', 'r7m-thumb'); box.appendChild(t); made = true; }
    if (!box.classList.contains('r7m-has')) box.classList.add('r7m-has');
    var b = box.getBoundingClientRect(), s = sel.getBoundingClientRect();
    var g = { x: Math.round((s.left - b.left - box.clientLeft) * 10) / 10, y: Math.round((s.top - b.top - box.clientTop) * 10) / 10, w: Math.round(s.width * 10) / 10, h: Math.round(s.height * 10) / 10 };
    var sig = g.x + '|' + g.y + '|' + g.w + '|' + g.h; if (!made && t.getAttribute('data-at') === sig) return;
    function put(v, move) { t.classList.toggle('r7m-move', !!move); t.style.width = v.w + 'px'; t.style.height = v.h + 'px'; t.style.transform = 'translate(' + v.x + 'px,' + v.y + 'px)'; }
    var from = made ? memo[key] : null;                           /* a block the page has just redrawn starts where the last one stood */
    if (reduce) put(g, false);
    else if (made && from && (from.x !== g.x || from.w !== g.w)) { put(from, false); void t.offsetWidth; put(g, true); }
    else put(g, !made);
    t.setAttribute('data-at', sig); memo[key] = g;
  }
  function sync() {
    var panel = document.getElementById('panel'); if (!panel || !root.classList.contains('r7b')) return;
    var vt = panel.querySelector(':scope > .viewtabs');
    if (vt && root.getAttribute('data-theme') === 'everpure') slide(vt, vt.querySelector(':scope > .viewtab[aria-selected="true"]'), 'tabs:' + (root.getAttribute('data-r7sec') || ''));
    var bookings = !!panel.querySelector('.r7q-rail');
    Array.prototype.forEach.call(panel.querySelectorAll('.pl4-seg'), function (seg) {
      var key = 'seg:' + (seg.classList.contains('fin3-win') ? 'window' : seg.classList.contains('r3bkt-st') ? 'type' : seg.getAttribute('aria-label') || 'other');
      slide(seg, bookings ? seg.querySelector(':scope > button[aria-pressed="true"]') : null, key);
    });
    place();
  }
  var raf = 0; function soon() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; try { sync(); } catch (e) { /* the page carries on without the motion */ } }); }
  var panel0 = document.getElementById('panel');
  if (panel0) new MutationObserver(soon).observe(panel0, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-selected', 'aria-pressed'] });
  new MutationObserver(soon).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-r7sec', 'class'] });
  window.addEventListener('resize', soon);
  if (document.fonts && document.fonts.ready && document.fonts.ready.then) document.fonts.ready.then(soon);

  /* ── the banner's emblem leans a little away from the pointer ── */
  var pr = 0, px = 0, py = 0;
  if (!reduce) document.addEventListener('pointermove', function (e) {
    var sb = document.getElementById('r7b-sb'); if (!sb || !shown(sb)) return;
    var r = sb.getBoundingClientRect(), inside = e.clientY >= r.top - 30 && e.clientY <= r.bottom + 30 && e.clientX >= r.left && e.clientX <= r.right;
    px = inside ? Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width * .78)) / (r.width * .5))) : 0; py = inside ? Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2))) : 0;
    if (!pr) pr = requestAnimationFrame(function () { pr = 0; sb.style.setProperty('--r7m-px', px.toFixed(3)); sb.style.setProperty('--r7m-py', py.toFixed(3)); });
  }, { passive: true });

  dressMenu(); root.classList.add('r7m'); sync(); soon();
  window.__r7m = { sync: sync };
})();
/* R7M:END */
