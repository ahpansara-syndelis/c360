/* Approved Role panel access summary. Local wrapper only; native metric cards/access logic stay intact. */
(() => {
  const E = (tag,cls,text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = String(text); return e; };
  const original = prsWcAccess;
  prsWcAccess = function (...args) {
    const section = original.apply(this,args), old = section.querySelector('.prs-wc-ash'); if (!old) return section;
    const r = prsRole(PRS.role), acc = prsAcc(PRS.role), open = acc.filter(a => a.st === 'yours'), held = acc.filter(a => a.st !== 'yours');
    const name = a => PRS_TABN[a.ex.id] || a.ex.name;
    const root = E('div','prs-acp'), head = E('header','prs-acp-head');
    head.append(E('p',null,'What you can present'),E('h2',null,old.querySelector('h2').textContent));
    const panel = E('div','prs-acp-panel'), lead = E('div','prs-acp-lead'), title = E('h3'), body = E('div','prs-acp-body'), chips = E('div','prs-acp-chips');
    title.append(E('span',null,r.tn),E('span',null,r.n));
    lead.append(prsTeamGlyph(r.team),E('span',null,'Presenting as'),title,E('small',null,open.length + ' of ' + acc.length + ' metrics open'));
    open.forEach(a => { const chip = E('span'); chip.append(prsCheckSvg(),document.createTextNode(name(a))); chips.append(chip); });
    body.append(E('h3',null,'Available to your profile'),chips);
    const requestRow = E('div','prs-acp-held'), message = E('span'), action = E('button','prs-acp-request'); action.type = 'button';
    message.append(prsLockSvg(),document.createTextNode(held.length ? held.map(name).join(', ') + ' ' + (held.length === 1 ? 'is' : 'are') + ' on request.' : 'Nothing is on request.'));
    const a = held[0];
    if (a) {
      action.append(prsLockSvg(),document.createTextNode(a.st === 'pending' ? name(a) + ': requested' : 'Request ' + name(a)));
      action.setAttribute('aria-label',a.st === 'pending' ? name(a) + ' access requested' : 'Request access to ' + name(a));
      action.disabled = a.st === 'pending'; action.addEventListener('click',() => prsAsk(a.ex,action));
    } else { action.textContent = 'All metrics open'; action.disabled = true; }
    requestRow.append(message,action); body.append(requestRow); panel.append(lead,body);
    const foot = E('footer','prs-acp-foot'), key = E('div','prs-acp-key');
    [['open','Open'],['held','On request']].forEach(([cls,t]) => { const item = E('span'); item.append(E('i',cls),document.createTextNode(t)); key.append(item); });
    foot.append(E('span',null,old.querySelector('p:last-child').textContent),key); root.append(head,panel,foot); old.replaceWith(root);
    return section;
  };
})();
