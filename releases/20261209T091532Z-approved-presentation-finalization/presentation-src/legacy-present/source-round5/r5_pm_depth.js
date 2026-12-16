/* Approved local Step 2: Focus depth styling, with original depth builder and controls. */
(() => {
  const original = prsWzDepth;
  prsWzDepth = function (...args) {
    const node = original.apply(this,args);
    node.classList.add('prs-dpf'); node.dataset.depth = PRS.depth || 'full';
    return node;
  };
})();
