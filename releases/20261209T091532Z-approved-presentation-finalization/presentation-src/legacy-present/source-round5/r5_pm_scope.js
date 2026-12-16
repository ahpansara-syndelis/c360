/* Approved local Step 1: add Focus lens presentation, without replacing native scope behavior. */
(() => {
  const original = prsWzScope;
  prsWzScope = function (...args) {
    const node = original.apply(this,args);
    node.classList.add('prs-scf'); node.dataset.scope = (PRS.scope || {}).kind || 'acct';
    return node;
  };
})();
