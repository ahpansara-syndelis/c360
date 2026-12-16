/* Approved local Step 3: Chapter folios. Keep native heading, opening, rows and handlers. */
(() => {
  const original = prsWzContent;
  prsWzContent = function (...args) {
    const node = original.apply(this,args); node.classList.add('prs-mtf');
    const board = node.querySelector('.prs-wz-cards'); if (!board) return node;
    const areas = prsAreas();
    [...board.children].forEach((card,i) => {
      const C = areas[i]; if (!C) return;
      card.dataset.mtfArea = C.k; card.setAttribute('role','group'); card.setAttribute('aria-label',C.n);
      const h = card.querySelector(':scope > header'); if (h) h.prepend(prsWcIcon(C.k,'prs-mtf-area-icon'));
      card.querySelectorAll('.prs-wz-m').forEach((row,j) => { if (C.ids[j]) row.dataset.mtfMetric = C.ids[j]; });
    });
    return node;
  };
  const render = prsFlowRender;
  const activePage = () => [...(document.getElementById('prs-wz-main')?.children || [])].find(e => !e.classList.contains('prs-wz-out'));
  prsFlowRender = function (...args) {
    const f = document.activeElement, metric = f?.closest('[data-mtf-metric]')?.dataset.mtfMetric,
      all = f?.closest('.prs-wz-all')?.closest('[data-mtf-area]')?.dataset.mtfArea,
      extra = f?.closest('.prs-wz-op:not(.prs-wz-op-f)')?.querySelector('b')?.textContent;
    const result = render.apply(this,args);
    if (args[0] && PRS.step === 'content' && document.activeElement === document.body) {
      const pg = activePage(); let target = metric ? pg?.querySelector('[data-mtf-metric="' + metric + '"]') :
        all ? pg?.querySelector('[data-mtf-area="' + all + '"] .prs-wz-all') :
        extra ? [...(pg?.querySelectorAll('button.prs-wz-op') || [])].find(b => b.querySelector('b')?.textContent === extra) : null;
      if (target && target.tagName !== 'BUTTON') target = target.querySelector('button');
      if (target) target.focus({ preventScroll:true });
    }
    return result;
  };
})();
