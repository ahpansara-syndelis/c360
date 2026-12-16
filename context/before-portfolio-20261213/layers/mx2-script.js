/* Bookings mesh2 candidate: bookings-calm (loaded unchanged before this file) with the Everpure mesh in Cell Form behind
   the header band's right side (out/brand-template/MESH-SPEC.md). Geometry: the template's layout 3 cover lattice (six
   planes, window.__MX2_MESH from mesh-cover.svg), uniformly scaled to a hex height of 400 px (box 990 / 2.5, inside the
   guide's 1.5-4 range) and anchored at the box's top-right corner; a second copy sits exactly two lattice rows (one hex
   height) below, a lattice translation, so the cells continue down to the seam. Nothing is redrawn, rotated or
   stretched. Cells white at 78%, channels the band; one linear fade on the inner (left) edge. Motion (guide, Clean mesh):
   the cells slide in from the top-right corner along the lattice's 60-degree axis, offset by their distance from the
   corner (no rotation), all in within 900 ms; keys, reduced motion and still frames show them in place at once. */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const M = window.__MX2_MESH;
  const active = () => document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)');
  const IN = { d: 56, duration: 520, stagger: 380, easing: 'cubic-bezier(.23,1,.32,1)' };
  let jobs = [], kb = false, seq = 0;
  const sv = (t, a, k) => { const n = document.createElementNS(NS, t); if (a) for (const x in a) if (a[x] != null) n.setAttribute(x, String(a[x])); (k || []).forEach(c => { if (c != null) n.append(c); }); return n; };

  function mesh(s) {
    const band = s.querySelector('.slx-band');
    if (!M || !band || !M.planes) return false;
    const id = 'mx2' + (++seq), W = M.band[0], H = M.band[1], x0 = M.copies[0].tx;
    const fade = sv('linearGradient', { id: id + 'f', gradientUnits: 'userSpaceOnUse', x1: x0, y1: 0, x2: x0 + M.fade, y2: 0 }, [
      sv('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': 0 }), sv('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 1 })]);
    const mask = sv('mask', { id: id + 'm', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H }, [
      sv('rect', { x: x0, y: 0, width: M.fade, height: H, fill: `url(#${id}f)` }), sv('rect', { x: x0 + M.fade, y: 0, width: W - x0 - M.fade, height: H, fill: '#fff' })]);
    const cells = [];
    M.copies.forEach((c, ci) => Object.keys(M.planes).sort().forEach(p => {
      const g = sv('g', { class: 'mx2-c', 'data-mx2': ci + ':' + p, 'data-mx2-d': M.order[ci + ':' + p] }, [
        sv('path', { class: 'mx2-cell', d: M.planes[p], transform: `translate(${c.tx} ${c.ty}) scale(${M.k})` })]);
      cells.push(g);
    }));
    const svg = sv('svg', { class: 'mx2-svg', viewBox: `0 0 ${W} ${H}`, width: W, height: H, 'aria-hidden': 'true', focusable: 'false' },
      [sv('defs', null, [fade, mask]), sv('g', { mask: `url(#${id}m)` }, cells)]);
    band.append(prsE('div', 'mx2-mesh', svg, { 'aria-hidden': 'true' }));
    s.classList.add('mx2-slide');
    s.__mx2 = { id };
    return true;
  }

  function finish() { jobs.forEach(a => a.cancel()); jobs = []; }
  function settle(s) {
    finish();
    if (!s || !s.classList.contains('mx2-slide') || prsReduced() || s.classList.contains('prs-still')) return;
    const dx = IN.d * 0.5, dy = -IN.d * 0.866;                     /* from the top-right corner, along the lattice's 60-degree edge */
    s.querySelectorAll('.mx2-c').forEach(g => {
      const t = +g.dataset.mx2D || 0;
      const a = g.animate([{ transform: `translate(${dx}px, ${dy}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
        { delay: Math.round(t * IN.stagger), duration: IN.duration, easing: IN.easing, fill: 'backwards' });
      jobs.push(a); a.onfinish = () => { jobs = jobs.filter(x => x !== a); };
    });
  }

  function install() {
    if (window.__mx2Installed) return; window.__mx2Installed = true;
    const prev = { node: prsSlideNode, show: prsShow, fit: prsFit };
    prsSlideNode = function (d, X) {
      const s = prev.node(d, X);
      if (s && s.classList && s.classList.contains('clm-slide') && !s.__mx2) { try { mesh(s); } catch (e) { try { c360Err(e, 'present:mx2'); } catch (e2) { /* none */ } } }
      return s;
    };
    prsShow = function () { finish(); const r = prev.show.apply(this, arguments), s = active(); if (s && s.classList.contains('mx2-slide')) { if (kb) finish(); else settle(s); } return r; };
    prsFit = function () { finish(); return prev.fit.apply(this, arguments); };
    window.addEventListener('keydown', () => { if (PRS.mode !== 'stage') return; kb = true; finish(); setTimeout(() => { kb = false; }, 0); }, true);
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', finish);
    window.__mx2 = { replay: () => settle(active()), finish, jobs: () => jobs.length, M, IN };
  }
  const until = Date.now() + 120000;
  (function boot() { if (window.__c360FirstRender && window.__clmInstalled) install(); else if (Date.now() < until) setTimeout(boot, 100); })();
})();
