/* Bookings Field candidate (working base): bookings-brand exactly, with the mesh fixed to Field and no product images.
   On the Bookings PPT slide (out/bookings-ppt.js, loaded unchanged before this file), in Sentinel's colours:
   - the official Everpure lockup (orange mark + Ash Gray wordmark, vector geometry from the template's light cover)
     in the footer, where the plain "Everpure" text was;
   - the template's mesh as the Field: its cover lattice in the empty right of the title zone;
   - the template's interior title style (Familjen Grotesk Bold).
   Product lines keep their names only; bars and register keep their bookings-ppt widths (1000 / 504).
   Facts are not touched: this layer only adds marks around the native nodes bpx already placed. If anything it expects
   is missing it leaves the bpx slide as it is. Motion: one slow settle of the Field on entrance; keys and reduced motion
   are instant; nothing loops. */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const el = (t, c, k, a) => prsE(t, c, k, a);
  const sv = (t, a, k) => { const n = document.createElementNS(NS, t); if (a) for (const x in a) if (a[x] != null) n.setAttribute(x, String(a[x])); (k || []).forEach(c => { if (c != null) n.append(c); }); return n; };
  const active = () => document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)');
  const S = { mesh: 'field' };
  let jobs = [], kb = false, uid = 0;

  /* ── assets: path data, injected by the build from out/brand-template (checked there) ── */
  const A = () => window.__EBX_ASSETS;
  const paths = (list, fill) => list.map(d => sv('path', { d, fill }));

  function lockup() {
    const L = A().lockup;
    const svg = sv('svg', { viewBox: L.viewBox, class: 'ebx-lockup-svg', 'aria-hidden': 'true', focusable: 'false' }, L.paths.map(p => sv('path', { d: p.d, fill: p.fill })));
    return el('span', 'ebx-lockup', [svg, el('span', 'bpx-sr', 'Everpure')], { title: 'Everpure' });
  }

  /* Field: the template's cover lattice (layout 3: rounded-hexagon planes, channels that fork with a soft fillet) drawn
     whole and small in the empty right of the title zone, hanging from the header rule and bleeding off the box's right
     edge, as the template's big-number slide (layout 75) sets its lattice beside the figure. Planes are the paper, the
     channels are the only marks; it fades out toward the text and the tiles. */
  function field() {
    const M = A().cover, id = 'ebx' + (++uid), W = M.w, H = M.h;
    const fadeX = sv('linearGradient', { id: id + 'x', x1: 0, x2: 1, y1: 0, y2: 0 }, [sv('stop', { offset: 0, 'stop-color': '#000' }), sv('stop', { offset: .34, 'stop-color': '#fff' })]);
    const fadeY = sv('linearGradient', { id: id + 'y', x1: 0, x2: 0, y1: 0, y2: 1 }, [sv('stop', { offset: .5, 'stop-color': '#fff' }), sv('stop', { offset: 1, 'stop-color': '#000' })]);
    const tone = sv('linearGradient', { id: id + 't', x1: 1, x2: 0, y1: 0, y2: 1 }, [sv('stop', { offset: 0, 'stop-color': '#BCD6E5' }), sv('stop', { offset: .62, 'stop-color': '#E3DED5' })]);
    const mx = sv('mask', { id: id + 'mx', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H }, [sv('rect', { x: 0, y: 0, width: W, height: H, fill: `url(#${id}x)` })]);
    const my = sv('mask', { id: id + 'my', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H }, [sv('rect', { x: 0, y: 0, width: W, height: H, fill: `url(#${id}y)` })]);
    const lat = sv('g', null, [sv('rect', { x: 0, y: 0, width: W, height: H, fill: `url(#${id}t)` }), ...paths(M.paths, '#FFFFFF')]);
    const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMaxYMin meet', class: 'ebx-mesh-svg', 'aria-hidden': 'true', focusable: 'false' },
      [sv('defs', null, [fadeX, fadeY, tone, mx, my]), sv('g', { mask: `url(#${id}mx)` }, [sv('g', { mask: `url(#${id}my)` }, [lat])])]);
    return el('div', 'ebx-mesh ebx-mesh-field', svg, { 'aria-hidden': 'true', 'data-ebx-mesh': 'field' });
  }

  /* ── compose: build everything first, attach only if every target is present ── */
  function brand(s) {
    const box = s.querySelector('.bpx-box'), ftb = s.querySelector('.bpx-ft-brand > b'), title = s.querySelector('.bpx-title');
    if (!box || !ftb || ftb.textContent !== 'Everpure' || !title || !A()) return false;
    const logo = lockup(), mesh = field();
    ftb.replaceWith(logo);
    box.prepend(mesh);
    title.classList.add('ebx-title');
    s.classList.add('ebx-slide'); s.dataset.ebxMesh = S.mesh;
    s.__ebx = Object.freeze({ mesh: S.mesh });
    return true;
  }

  /* ── motion: one slow settle of the shown mesh; keys and reduced motion instant ── */
  function finish() { jobs.forEach(a => a.cancel()); jobs = []; }
  function anim(n, kf, delay, duration, easing) {
    if (!n) return; const a = n.animate(kf, { delay, duration, easing: easing || 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    jobs.push(a); a.onfinish = () => { jobs = jobs.filter(x => x !== a); };
  }
  function settle(s) {
    finish();
    if (!s || !s.classList.contains('ebx-slide') || prsReduced() || s.classList.contains('prs-still')) return;
    const m = s.querySelector(`.ebx-mesh[data-ebx-mesh="${s.dataset.ebxMesh}"]`); if (!m) return;
    const k = s.dataset.ebxMesh;
    if (k === 'field') anim(m, [{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], 300, 1350);
  }
  function install() {
    if (window.__ebxInstalled) return; window.__ebxInstalled = true;
    const prev = { node: prsSlideNode, show: prsShow, fit: prsFit };
    prsSlideNode = function (d, X) {
      const s = prev.node(d, X);
      if (s && s.classList && s.classList.contains('bpx-slide') && !s.__ebx) { try { brand(s); } catch (e) { try { c360Err(e, 'present:ebx'); } catch (e2) { /* none */ } } }
      return s;
    };
    prsShow = function () { finish(); const r = prev.show.apply(this, arguments), s = active(); if (s && s.classList.contains('ebx-slide')) { if (kb) finish(); else settle(s); } return r; };
    prsFit = function () { finish(); return prev.fit.apply(this, arguments); };
    window.addEventListener('keydown', () => { if (PRS.mode !== 'stage') return; kb = true; finish(); setTimeout(() => { kb = false; }, 0); }, true);
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', finish);
    window.__ebx = { replay: () => settle(active()), finish, jobs: () => jobs.length, getMesh: () => S.mesh };
  }
  const until = Date.now() + 120000;
  (function boot() { if (window.__c360FirstRender && window.__bpxInstalled) install(); else if (Date.now() < until) setTimeout(boot, 100); })();
})();
