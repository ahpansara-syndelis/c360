/* Bookings sky candidate: bookings-petrol (loaded unchanged before this file) lighter than its Lightest step, in two
   steps set outside the canvas: Airy (recommended, opens here) and Whisper. Both keep the Lightest hue #7CD8FC at a lower
   opacity (Airy 50% -> 38%, Whisper 36% -> 26%), Sentinel inks, petrol lattice lines. This layer pins bookings-petrol to
   its ink step and marks the slide; the rest is CSS. Nothing native moves; motion is bookings-band's. */
(() => {
  'use strict';
  const STEPS = ['airy', 'whisper'];
  const q = (location.search.match(/[?&]sky=(airy|whisper)\b/) || [])[1];
  const S = { step: q || 'airy' };
  function mark(s) { s.classList.add('skx-slide'); s.dataset.skxStep = S.step; s.dataset.pnxStep = '3'; s.__skx = true; return true; }
  function install() {
    if (window.__skxInstalled) return; window.__skxInstalled = true;
    if (window.__pnx) window.__pnx.step('3');
    const prev = prsSlideNode;
    prsSlideNode = function (d, X) {
      const s = prev(d, X);
      if (s && s.classList && s.classList.contains('pnx-slide') && !s.__skx) { try { mark(s); } catch (e) { try { c360Err(e, 'present:skx'); } catch (e2) { /* none */ } } }
      return s;
    };
    window.__skx = { step: k => { if (!STEPS.includes(k)) return S.step; S.step = k; document.querySelectorAll('#prs-canvas .skx-slide').forEach(n => { n.dataset.skxStep = k; n.dataset.pnxStep = '3'; }); return k; }, get: () => S.step };
  }
  const until = Date.now() + 120000;
  (function boot() { if (window.__c360FirstRender && window.__pnxInstalled) install(); else if (Date.now() < until) setTimeout(boot, 100); })();
})();
