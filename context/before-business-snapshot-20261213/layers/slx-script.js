/* Bookings split candidate: bookings-field (out/bookings-ppt.js + out/bookings-field.js, both loaded unchanged before
   this file) in two zones inside the slide box. The top band (the deck header, title, statement, subtitle and the big
   number with its basis) sits on Sentinel blue with the Field lattice inside it on the right; the bottom zone stays
   light for the tiles, the bands chart, the register and the footer. Options, set outside the canvas: Band Solid
   (deep Sentinel blue, white text) or Soft (a light blue tint, dark text); Tiles Below the band or On seam (the tile row
   straddles the band's lower edge). The native nodes are not moved or rewritten: only a band layer is added under them,
   and the lattice is recoloured. Motion: the band wipes down once with the slide, the content keeps bpx's reading
   order; keys and reduced motion are instant; nothing loops. */
(() => {
  'use strict';
  const el = (t, c, k, a) => prsE(t, c, k, a);
  const active = () => document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)');
  const pick = (re, ok, d) => { const m = location.search.match(re); return m && ok.includes(m[1]) ? m[1] : d; };
  const BANDS = ['solid', 'soft'], TILES = ['below', 'seam'];
  const S = { band: pick(/[?&]band=(\w+)/, BANDS, 'solid'), tiles: pick(/[?&]tiles=(\w+)/, TILES, 'seam') };  // opens on the recommended Solid + On seam
  let jobs = [], kb = false;

  function split(s) {
    const box = s.querySelector('.bpx-box'), field = s.querySelector('.ebx-mesh-field'), lat = field && field.querySelector('svg > g > g > g');
    if (!box || !field || !lat || !s.classList.contains('ebx-slide') || !lat.querySelector('rect') || !lat.querySelector('path')) return false;
    lat.classList.add('slx-lat');
    box.prepend(el('i', 'slx-band', null, { 'aria-hidden': 'true' }));
    s.classList.add('slx-slide'); s.dataset.slxBand = S.band; s.dataset.slxTiles = S.tiles;
    s.__slx = true;
    return true;
  }

  function finish() { jobs.forEach(a => a.cancel()); jobs = []; }
  function anim(n, kf, delay, duration, easing) {
    if (!n) return; const a = n.animate(kf, { delay, duration, easing: easing || 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    jobs.push(a); a.onfinish = () => { jobs = jobs.filter(x => x !== a); };
  }
  /* The band settles first (a single wipe down from the top edge), ahead of bpx's reading-order reveal. */
  function settle(s) {
    finish();
    if (!s || !s.classList.contains('slx-slide') || prsReduced() || s.classList.contains('prs-still')) return;
    anim(s.querySelector('.slx-band'), [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], 40, 560, 'cubic-bezier(.65,0,.35,1)');
  }
  function set(key, list, k) {
    if (!list.includes(k)) return S[key];
    finish(); S[key] = k;
    document.querySelectorAll('#prs-canvas .slx-slide').forEach(n => { n.dataset[key === 'band' ? 'slxBand' : 'slxTiles'] = k; });
    return k;
  }

  function install() {
    if (window.__slxInstalled) return; window.__slxInstalled = true;
    const prev = { node: prsSlideNode, show: prsShow, fit: prsFit };
    prsSlideNode = function (d, X) {
      const s = prev.node(d, X);
      if (s && s.classList && s.classList.contains('ebx-slide') && !s.__slx) { try { split(s); } catch (e) { try { c360Err(e, 'present:slx'); } catch (e2) { /* none */ } } }
      return s;
    };
    prsShow = function () { finish(); const r = prev.show.apply(this, arguments), s = active(); if (s && s.classList.contains('slx-slide')) { if (kb) finish(); else settle(s); } return r; };
    prsFit = function () { finish(); return prev.fit.apply(this, arguments); };
    window.addEventListener('keydown', () => { if (PRS.mode !== 'stage') return; kb = true; finish(); setTimeout(() => { kb = false; }, 0); }, true);
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', finish);
    window.__slx = { replay: () => settle(active()), finish, jobs: () => jobs.length, band: k => set('band', BANDS, k), tiles: k => set('tiles', TILES, k), get: () => ({ ...S }) };
  }
  const until = Date.now() + 120000;
  (function boot() { if (window.__c360FirstRender && window.__ebxInstalled) install(); else if (Date.now() < until) setTimeout(boot, 100); })();
})();
