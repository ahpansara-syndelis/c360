/* Bookings band candidate: bookings-split (Solid band, tiles On seam; out/bookings-split.js and its bases loaded unchanged
   before this file) with the band in a colour nothing else in Sentinel uses. The colour audit (band_colours.py,
   CIEDE2000 against every colour the studio and these layers render, and against the palettes that carry meaning)
   leaves one free family: deep violet to purple-magenta. Three candidates from it, set outside the canvas: A Imperial
   violet #570093 (recommended), B Byzantium #87008D, C Mulberry #7B0069. The band is translucent: the colour at 94% at the top
   left easing to 84% at the bottom right over the white paper. The Field lattice is redrawn inside the band as light
   channel lines only (the planes are left out, so the translucent band shows through them). Nothing native is moved or
   rewritten. Motion: bpx's entrance and the band wipe as before, plus one slow settle of the lattice; keys and reduced
   motion are instant; nothing loops. */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const el = (t, c, k, a) => prsE(t, c, k, a);
  const sv = (t, a, k) => { const n = document.createElementNS(NS, t); if (a) for (const x in a) if (a[x] != null) n.setAttribute(x, String(a[x])); (k || []).forEach(c => { if (c != null) n.append(c); }); return n; };
  const active = () => document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)');
  const COLOURS = ['a', 'b', 'c'];
  const qm = (location.search.match(/[?&]colour=([abc])\b/) || [])[1];
  const S = { colour: qm || 'a' };
  let jobs = [], kb = false, uid = 0;

  /* The cover lattice (layout 3), channels only: a white wash cut by the planes, faded toward the text and the seam. */
  function lattice() {
    const M = window.__EBX_ASSETS && window.__EBX_ASSETS.cover; if (!M) return null;
    const id = 'blx' + (++uid), W = M.w, H = M.h;
    const fadeX = sv('linearGradient', { id: id + 'x', x1: 0, x2: 1, y1: 0, y2: 0 }, [sv('stop', { offset: 0, 'stop-color': '#000' }), sv('stop', { offset: .3, 'stop-color': '#fff' })]);
    const fadeY = sv('linearGradient', { id: id + 'y', x1: 0, x2: 0, y1: 0, y2: 1 }, [sv('stop', { offset: .55, 'stop-color': '#fff' }), sv('stop', { offset: 1, 'stop-color': '#000' })]);
    const box = { x: 0, y: 0, width: W, height: H, maskUnits: 'userSpaceOnUse' };
    const chan = sv('mask', { id: id + 'c', ...box }, [sv('rect', { x: 0, y: 0, width: W, height: H, fill: '#fff' }), ...M.paths.map(d => sv('path', { d, fill: '#000' }))]);
    const mx = sv('mask', { id: id + 'mx', ...box }, [sv('rect', { x: 0, y: 0, width: W, height: H, fill: `url(#${id}x)` })]);
    const my = sv('mask', { id: id + 'my', ...box }, [sv('rect', { x: 0, y: 0, width: W, height: H, fill: `url(#${id}y)` })]);
    const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMaxYMin meet', class: 'blx-lat-svg', 'aria-hidden': 'true', focusable: 'false' },
      [sv('defs', null, [fadeX, fadeY, chan, mx, my]), sv('g', { mask: `url(#${id}mx)` }, [sv('g', { mask: `url(#${id}my)` }, [sv('rect', { class: 'blx-chan', x: 0, y: 0, width: W, height: H, mask: `url(#${id}c)` })])])]);
    return el('div', 'blx-lat', svg, { 'aria-hidden': 'true' });
  }

  function colour(s) {
    const band = s.querySelector('.slx-band'), lat = lattice();
    if (!band || !lat || !s.classList.contains('slx-slide')) return false;
    band.after(lat);
    s.dataset.slxBand = 'solid'; s.dataset.slxTiles = 'seam';
    s.classList.add('blx-slide'); s.dataset.blxColour = S.colour; s.__blx = true;
    return true;
  }

  function finish() { jobs.forEach(a => a.cancel()); jobs = []; }
  function anim(n, kf, delay, duration, easing) {
    if (!n) return; const a = n.animate(kf, { delay, duration, easing: easing || 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    jobs.push(a); a.onfinish = () => { jobs = jobs.filter(x => x !== a); };
  }
  function settle(s) {
    finish();
    if (!s || !s.classList.contains('blx-slide') || prsReduced() || s.classList.contains('prs-still')) return;
    anim(s.querySelector('.blx-lat'), [{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], 300, 1350);
  }
  function setColour(k) {
    if (!COLOURS.includes(k)) return S.colour;
    S.colour = k; document.querySelectorAll('#prs-canvas .blx-slide').forEach(n => { n.dataset.blxColour = k; });
    return k;
  }

  function install() {
    if (window.__blxInstalled) return; window.__blxInstalled = true;
    const prev = { node: prsSlideNode, show: prsShow, fit: prsFit };
    prsSlideNode = function (d, X) {
      const s = prev.node(d, X);
      if (s && s.classList && s.classList.contains('slx-slide') && !s.__blx) { try { colour(s); } catch (e) { try { c360Err(e, 'present:blx'); } catch (e2) { /* none */ } } }
      return s;
    };
    prsShow = function () { finish(); const r = prev.show.apply(this, arguments), s = active(); if (s && s.classList.contains('blx-slide')) { if (kb) finish(); else settle(s); } return r; };
    prsFit = function () { finish(); return prev.fit.apply(this, arguments); };
    window.addEventListener('keydown', () => { if (PRS.mode !== 'stage') return; kb = true; finish(); setTimeout(() => { kb = false; }, 0); }, true);
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', finish);
    window.__blx = { replay: () => settle(active()), finish, jobs: () => jobs.length, colour: setColour, getColour: () => S.colour };
  }
  const until = Date.now() + 120000;
  (function boot() { if (window.__c360FirstRender && window.__slxInstalled) install(); else if (Date.now() < until) setTimeout(boot, 100); })();
})();
