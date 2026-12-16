/* Bookings tone candidate: bookings-band (translucent band, tiles On seam, Colour A/B/C; loaded unchanged before this
   file) with three new band colours. A Petrol #005A6C and C Deep ocean #004A5C sit in Sentinel's blue-teal family
   without being any colour it uses (CIEDE2000 >= 12 to George's palette, the product lines, status and selection, at
   every opacity the band renders). B Cinnamon #BD673D is the Everpure template's coloured cover: Cinnamon band, the
   lattice's planes in Pure Orange (toned to 34%) on Cinnamon channels, dark text for AA. This layer only adds the plane
   layer to the band's lattice and marks the slide; colours and text tones are CSS. Nothing native is moved or
   rewritten; motion is bookings-band's (finite; keys and reduced motion instant). */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const sv = (t, a, k) => { const n = document.createElementNS(NS, t); if (a) for (const x in a) if (a[x] != null) n.setAttribute(x, String(a[x])); (k || []).forEach(c => { if (c != null) n.append(c); }); return n; };

  function tone(s) {
    const inner = s.querySelector('.blx-lat svg > g > g'), M = window.__EBX_ASSETS && window.__EBX_ASSETS.cover;
    if (!inner || !M || !inner.querySelector('.blx-chan')) return false;
    inner.append(sv('g', { class: 'tnx-planes' }, M.paths.map(d => sv('path', { d }))));
    s.classList.add('tnx-slide'); s.__tnx = true;
    return true;
  }

  function install() {
    if (window.__tnxInstalled) return; window.__tnxInstalled = true;
    const prev = prsSlideNode;
    prsSlideNode = function (d, X) {
      const s = prev(d, X);
      if (s && s.classList && s.classList.contains('blx-slide') && !s.__tnx) { try { tone(s); } catch (e) { try { c360Err(e, 'present:tnx'); } catch (e2) { /* none */ } } }
      return s;
    };
    window.__tnx = { ok: true };
  }
  const until = Date.now() + 120000;
  (function boot() { if (window.__c360FirstRender && window.__blxInstalled) install(); else if (Date.now() < until) setTimeout(boot, 100); })();
})();
