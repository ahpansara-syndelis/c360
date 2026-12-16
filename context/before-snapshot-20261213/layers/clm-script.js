/* Bookings calm candidate: bookings-tiles (loaded unchanged before this file) with presentation text taken out, a few
   labels merged, one family across the slide, and the Field lattice moved to the box's top-right corner.
   What changes (presentation only; every number stays exactly as the earlier layers draw it):
     header strip  the chapter ("Finance") moves next to the account; "› Bookings" and its icon go (the title says it);
                   the deck rule ends before the mesh; the mesh bleeds from the corner, behind the strip;
     header        ruler: "May 2023" (the label above says "since May 2023") and "Aug 2026" (the footer's as-of) go;
                   "Last 8 quarters" takes its period into the label; the eight quarter letters go (fiscal years stay;
                   each quarter is named on hover, in the chart's label and on the Bookings tab's chart);
     tiles         "Last 36 months" said once for the row; the lines shortened to their basis (the full lines stay in
                   each tile's label and on the tab's tiles);
     bottom zone   one caption a side; the bars keep value and share, their in-bar names go (the register is the key,
                   in the same colours); the register keeps name and change (its values are the bars' values); the
                   change bars go (they repeat the change); "$24.9M" beside "The 12 before" goes (the subtitle says it);
                   the axis keeps its ends.
   Nothing is rewritten in a native node: native nodes are hidden or moved; new short labels are new nodes. Motion: the
   new labels fade in once with the row they belong to; keys and reduced motion instant. */
(() => {
  'use strict';
  const el = (t, c, k, a) => prsE(t, c, k, a);
  const active = () => document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)');
  const LAT_VIEW = '0 0 12192.3 3661';   /* the template's lattice from its own top-right corner, at the mesh's 680 x 204 aspect */
  const SHORT = { won: s => s.split(' · ').slice(-1)[0], partner: s => s.replace(/ through partners$/, ''), close: s => s.replace(/, created to close$/, '') };
  let jobs = [], kb = false;

  function calm(s) {
    const q = x => s.querySelector(x), hl = q('.bpx-hd-l'), cr = q('.bpx-crumb'), lat = q('.blx-lat svg'), q8k = q('.crx-q8 .crx-k'), q8d = q('.crx-q8 .crx-d');
    const bands = q('.unfx-book-bands'), row = q('.tlx-row');
    if (!hl || !cr || !lat || !q8k || !q8d || !bands || !row) return false;
    /* header strip: brand | account | chapter */
    hl.append(el('i', 'bpx-vr clm-vr', null, { 'aria-hidden': 'true' }), cr);
    /* the mesh from the corner */
    lat.setAttribute('viewBox', LAT_VIEW); lat.setAttribute('preserveAspectRatio', 'xMaxYMin slice');
    /* the 8-quarter label takes its period; the fiscal years move up to the quarters' line */
    q8k.append(el('span', 'clm-k-sub', ' · ' + q8d.textContent));
    const G = window.__crx && window.__crx.G;
    s.querySelectorAll('.crx-fy').forEach(n => n.setAttribute('y', String(G ? G.lab1 : 184)));
    s.querySelectorAll('.crx-fyt').forEach(n => n.setAttribute('y2', String((G ? G.lab1 : 184) + 2)));
    /* the tiles: the window once for the row; each line to its basis */
    const per = q('.tlx-p'); if (per) row.before(el('p', 'clm-period', per.textContent));
    s.querySelectorAll('.tlx-tile').forEach(t => { const f = SHORT[t.dataset.tlxK], n = t.querySelector('.tlx-s'); if (f && n) n.textContent = f(n.textContent); });
    /* the bottom zone: one caption a side */
    bands.prepend(el('p', 'clm-cap', 'Product lines'));
    s.classList.add('clm-slide');
    s.__clm = true;
    return true;
  }

  function finish() { jobs.forEach(a => a.cancel()); jobs = []; }
  function settle(s) {
    finish();
    if (!s || !s.classList.contains('clm-slide') || prsReduced() || s.classList.contains('prs-still')) return;
    [[s.querySelector('.clm-period'), 600], [s.querySelector('.clm-cap'), 820]].forEach(([n, d]) => {
      if (!n) return; const a = n.animate([{ opacity: 0 }, { opacity: 1 }], { delay: d, duration: 420, easing: 'ease-out', fill: 'backwards' });
      jobs.push(a); a.onfinish = () => { jobs = jobs.filter(x => x !== a); };
    });
  }

  function install() {
    if (window.__clmInstalled) return; window.__clmInstalled = true;
    const prev = { node: prsSlideNode, show: prsShow, fit: prsFit };
    prsSlideNode = function (d, X) {
      const s = prev.node(d, X);
      if (s && s.classList && s.classList.contains('tlx-slide') && !s.__clm) { try { calm(s); } catch (e) { try { c360Err(e, 'present:clm'); } catch (e2) { /* none */ } } }
      return s;
    };
    prsShow = function () { finish(); const r = prev.show.apply(this, arguments), s = active(); if (s && s.classList.contains('clm-slide')) { if (kb) finish(); else settle(s); } return r; };
    prsFit = function () { finish(); return prev.fit.apply(this, arguments); };
    window.addEventListener('keydown', () => { if (PRS.mode !== 'stage') return; kb = true; finish(); setTimeout(() => { kb = false; }, 0); }, true);
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', finish);
    window.__clm = { replay: () => settle(active()), finish, jobs: () => jobs.length };
  }
  const until = Date.now() + 120000;
  (function boot() { if (window.__c360FirstRender && window.__tlxInstalled) install(); else if (Date.now() < until) setTimeout(boot, 100); })();
})();
