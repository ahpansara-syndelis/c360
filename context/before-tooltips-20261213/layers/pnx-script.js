/* Bookings petrol candidate: bookings-tone fixed to Petrol (loaded unchanged before this file) with a Lightness setting
   outside the canvas. 1 Light: Petrol #006074 at 92% -> 80%, white text (the lightest petrol white text holds AA on).
   2 Lighter (recommended, opens here): #7CC0F0 at 88% -> 72%, Sentinel inks. 3 Lightest: #7CD8FC at 72% -> 56%, inks.
   Steps 2 and 3 move the hue toward blue (petrol h 224 -> 252 / 233 in CIELAB) because a lighter petrol at that hue
   falls within ΔE00 12 of George cyan #3EBCD2 and slate #758D99; every step clears 12 to every status, selection and
   product-line colour at both ends of its fall-off. This layer only marks the slide and switches the step; colours,
   text tones and the lattice lines are CSS. Nothing native moves; motion is bookings-band's. */
(() => {
  'use strict';
  const STEPS = ['1', '2', '3'];
  const q = (location.search.match(/[?&]light=([123])\b/) || [])[1];
  const S = { step: q || '2' };
  function mark(s) { s.classList.add('pnx-slide'); s.dataset.pnxStep = S.step; s.dataset.blxColour = 'a'; s.__pnx = true; return true; }
  function install() {
    if (window.__pnxInstalled) return; window.__pnxInstalled = true;
    if (window.__blx) window.__blx.colour('a');
    const prev = prsSlideNode;
    prsSlideNode = function (d, X) {
      const s = prev(d, X);
      if (s && s.classList && s.classList.contains('tnx-slide') && !s.__pnx) { try { mark(s); } catch (e) { try { c360Err(e, 'present:pnx'); } catch (e2) { /* none */ } } }
      return s;
    };
    window.__pnx = { step: k => { if (!STEPS.includes(String(k))) return S.step; S.step = String(k); document.querySelectorAll('#prs-canvas .pnx-slide').forEach(n => { n.dataset.pnxStep = S.step; }); return S.step; }, get: () => S.step };
  }
  const until = Date.now() + 120000;
  (function boot() { if (window.__c360FirstRender && window.__tnxInstalled) install(); else if (Date.now() < until) setTimeout(boot, 100); })();
})();
