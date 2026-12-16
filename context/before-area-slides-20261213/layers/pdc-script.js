/* Domain header colours, never charts/statuses. Existing master geometry and motion stay intact.
   Finalized 2026-12-09 (DEV, pending parent promotion): set A · Balanced is the only set. B/C, the selector and the ?palette= query
   are retired; an old query or attribute value is ignored. */
(() => {
  'use strict';
  const domains = ['ov', 'fin', 'deals', 'ib', 'svc'];
  const names = { ov: 'Overview', fin: 'Finance', deals: 'Deals', ib: 'Install base', svc: 'Service' };
  const palettes = {
    A: { name: 'Balanced', tones: { ov: ['Whisper blue', '#7CD8FC'], fin: ['Seafoam', '#99DCC4'], deals: ['Apricot', '#F5C289'], ib: ['Lilac', '#BFB5EF'], svc: ['Rose', '#ECB1C7'] } },
  };
  const selected = 'A';
  document.documentElement.dataset.pdcPalette = selected;
  /* anything that sets another set (a stale attribute) is put back to A */
  new MutationObserver(() => { if (document.documentElement.dataset.pdcPalette !== selected) document.documentElement.dataset.pdcPalette = selected; })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-pdc-palette'] });
  function domain(id) {
    const k = typeof PRS_CHOF !== 'undefined' ? PRS_CHOF[id] : null;
    return domains.includes(k) ? k : 'ov';
  }
  function mark(s, d) {
    if (s && s.classList.contains('dk2-slide') && d && d.ex) s.dataset.pdcDomain = domain(d.ex.id);
    return s;
  }
  const select = k => k === selected;   /* kept for callers: A only */
  function install() {
    const prevNode = prsSlideNode;
    prsSlideNode = function (d, X) { return mark(prevNode.apply(this, arguments), d); };
    const prevShow = prsShow;
    prsShow = function () {
      const r = prevShow.apply(this, arguments);
      mark(document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)'), PRS.seq && PRS.seq[PRS.idx]);
      return r;
    };
    mark(document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)'), PRS.seq && PRS.seq[PRS.idx]);
    window.__pdc = { select, palettes, domains, names, domain, final: selected };
    window.__pdcInstalled = true;
  }
  const until = Date.now() + 120000;
  (function boot() {
    if (window.__dk2Installed && window.__dk2aInstalled && window.__dk2bInstalled) install();
    else if (Date.now() < until) setTimeout(boot, 100);
  })();
})();
