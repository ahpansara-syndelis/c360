/* Approved Editorial scaffold over every native scope/depth. Native builders remain authoritative. */
(() => {
  'use strict';
  const metricIds = new Set(['bk','rn','pipe','pr','wl','ltv','fleet','lc','cp','rel','svc']);
  const el = (tag,cls,kids,attrs) => prsE(tag,cls,kids,attrs);
  const cap = t => el('p','unfx-cap',t);
  const active = () => document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)');
  let motion=null,keyboard=false;
  const eligible = (d,X) => !!PRS.M && (!X.thumb || X.print);
  function metricFrame(s,d,subtitle,primary,support,evidence) {
    const title=el('h1','unfx-zone unfx-title',d.ex.name,{'data-unfx-zone':'title'});
    subtitle.classList.add('unfx-zone','unfx-subtitle');subtitle.dataset.unfxZone='subtitle';subtitle.querySelector('h1')?.setAttribute('role','paragraph');
    primary.classList.add('unfx-zone','unfx-primary');primary.dataset.unfxZone='primary';
    support.classList.add('unfx-zone','unfx-support');support.dataset.unfxZone='support';
    evidence.classList.add('unfx-zone','unfx-evidence');evidence.dataset.unfxZone='evidence';
    s.append(title,subtitle,primary,support,evidence);
  }
  function portfolioMetric(s,d,X) {
    // The portfolio figure/rate is already computed by its native builder, not the single-account helper.
    const raw=s.querySelector('.prs-pt-met'),subtitle=raw?.querySelector('.prs-claim'),chart=raw?.querySelector('.prs-pt-mc'),side=raw?.querySelector('.prs-pt-mside'),total=side?.querySelector('.prs-pt-mf'),amount=total?.querySelector(':scope > b');
    if(d.form!=='full'||!prsTabAccess(X,d.ex.id).ok||!amount||!chart||!subtitle)return false;
    const nativeTotal=Object.freeze({text:amount.textContent,to:amount.dataset.to,f:amount.dataset.f});
    const basis=el('div','unfx-basis',[...total.children].filter(n=>n!==amount));amount.classList.add('unfx-total');
    const viz=side.querySelector('.prs-pt-mfv'),facts=[...side.children].filter(n=>n!==total&&n!==viz);
    const support=el('aside','unfx-port-support',facts,{'aria-label':'Native supporting numbers','style':'--unfx-facts:'+Math.max(1,facts.length)});
    const chartBox=el('div','unfx-port-chart',[cap('Account contribution · native scale'),chart],{'tabindex':'0','aria-label':'Account figures and contributions; scroll for additional records'});
    const detail=el('div','unfx-port-detail',viz,{'tabindex':'0','aria-label':'Native aggregate breakdown and qualifications'});
    const evidence=el('div','prs-ev',[el('div','prs-ev-in',[chartBox,detail])],{'aria-label':'Account contribution and native aggregate breakdown'});
    // Move the exact native nodes. Empty raw shell remains for native result identity; no source/model change.
    metricFrame(s,d,subtitle,el('div',null,[amount,basis]),support,evidence);
    raw.remove();s.classList.add('unfx-portfolio-metric');s.__unfxPortfolioFigure=nativeTotal;
    chart.style.setProperty('--unfx-account-rows',chart.querySelectorAll('.prs-pt-mr').length);
    return true;
  }
  function footer(s) {
    const ft=s.querySelector('.prs-ft'),tag=s.querySelector('.prs-tag'),pg=s.querySelector('.prs-ft-pg');
    if(!ft)return;
    ft.classList.add('unfx-zone','unfx-footer');ft.dataset.unfxZone='footer';
    ft.append(el('div','unfx-footer-meta',[pg,tag]));
  }
  function bookings(s) {
    const ev=s.querySelector('.prs-ev-in'),rows=[...ev.querySelectorAll(':scope > .prs-row')],key=ev.querySelector('.prs-key');
    if(!rows.length||!key)return;
    key.classList.add('unfx-product-key');
    const amount=rows[0].querySelector('.prs-row-k em');
    if(amount)amount.classList.add('unfx-total');
    ev.replaceChildren(el('div','unfx-book-bands',[cap('Product lines · both periods share one monetary scale'),...rows]),el('div','unfx-book-register',[cap('Product-line register'),el('p','unfx-register-context',rows.length>1?'Last 12 months · change against the 12 before':'Last 12 months'),key]));
    return amount;
  }
  function pipeline(s) {
    const ev=s.querySelector('.prs-ev-in'),rows=[...ev.querySelectorAll(':scope > .prs-row')],ledger=ev.querySelector('.prs-led');
    if(rows.length!==3||!ledger)return;
    rows.forEach((row,i)=>{
      const band=row.querySelector('.prs-band'),heading=row.querySelector('.prs-row-k');
      const labels=[...band.children].map(p=>el('div','unfx-cut-label',[
        el('span','unfx-swatch',null,{style:'background:'+p.style.background}),...p.children
      ],{'data-hl':p.dataset.k,'data-unfx-label':'1',title:p.title}));
      row.classList.add('unfx-cut','unfx-cut-'+i);row.replaceChildren(heading,el('div','unfx-cut-labels',labels),band);
    });
    ledger.classList.add('unfx-ledger');ev.replaceChildren(el('div','unfx-pipe-cuts',rows),ledger);
  }
  function fleet(s) {
    const ev=s.querySelector('.prs-ev-in'),field=ev.querySelector('.prs-fld'),key=ev.querySelector('.prs-key'),svg=field?.querySelector('svg');
    if(!field||!key||!svg)return;
    const records=[...svg.querySelectorAll('rect')].map((node,index)=>Object.freeze({index,node,status:node.parentNode.dataset.g,color:node.getAttribute('fill'),attrs:Object.freeze(Object.fromEntries([...node.attributes].map(a=>[a.name,a.value])))}));
    s.__unfxRecords=Object.freeze(records);
    const grid={ok:{x:0,cols:67},eol:{x:956,cols:29},lapsed:{x:1430,cols:18}},seen={ok:0,eol:0,lapsed:0};
    const fits=Object.keys(grid).every(k=>(Math.ceil(records.filter(r=>r.status===k).length/grid[k].cols)-1)*13+10<=244);
    if(!fits)return; // Larger native fields retain their exact native geometry in the general evidence adapter.
    // Equal-unit status grouping approved in the prototype. No status, fill, identity or count changes.
    records.forEach(r=>{const g=grid[r.status],i=seen[r.status]++;r.node.setAttribute('x',String(g.x+(i%g.cols)*13));r.node.setAttribute('y',String(Math.floor(i/g.cols)*13));r.node.setAttribute('width','10');r.node.setAttribute('height','10');r.node.setAttribute('rx','1.8');});
    svg.setAttribute('viewBox','0 0 1696 244');svg.setAttribute('width','1696');svg.setAttribute('height','244');
    key.classList.add('unfx-status-key');ev.replaceChildren(el('div','unfx-fleet-plate',[field,key]));
  }
  function nativeEvidence(s,id) {
    const ev=s.querySelector('.prs-ev-in');if(!ev)return;
    ev.classList.add('unfx-native-evidence');
    if(id==='rn') {
      const rows=[...ev.querySelectorAll(':scope > .prs-row')],qs=ev.querySelector('.prs-qs');
      if(qs)ev.replaceChildren(el('div','unfx-renewal-bands',rows),qs);
    }
    if(id==='svc') {
      const rows=ev.querySelector('.prs-escs'),axis=ev.querySelector('.prs-esc-ax');
      if(rows&&axis&&rows.children.length>6) {
        // Repack the exact native shown rows into two equal scale columns. Repeat the native axis, not data.
        const list=[...rows.children],cut=Math.ceil(list.length/2),left=el('div','unfx-esc-column',list.slice(0,cut)),right=el('div','unfx-esc-column',list.slice(cut));
        rows.replaceChildren(left,right);rows.classList.add('unfx-esc-two');
        const axes=el('div','unfx-esc-axes',[axis,axis.cloneNode(true)]);ev.insertBefore(axes,rows.nextSibling);
      }
    }
    if(id==='wl') {
      const list=ev.querySelector('.prs-wl');if(list&&list.children.length>5){list.classList.add('unfx-wl-two');list.style.setProperty('--unfx-rows',Math.ceil(list.children.length/2));}
    }
  }
  function metric(s,d,X) {
    // Access is checked before even requesting a figure. A locked or partial metric never gets a new figure.
    if(!prsTabAccess(X,d.ex.id).ok)return false;
    const F=prsWzFig(d.ex.id,PRS.M);if(!F?.ok)return false;
    let amount=null;
    if(d.ex.id==='bk')amount=bookings(s);
    else if(d.ex.id==='pipe')pipeline(s);
    else if(d.ex.id==='fleet')fleet(s);
    if(!s.querySelector('.unfx-book-bands,.unfx-pipe-cuts,.unfx-fleet-plate'))nativeEvidence(s,d.ex.id);
    amount=amount||el('b','unfx-total',F.t+(F.u?' '+F.u:''));
    const basis={bk:'Net bookings ($) · last 12 months',pipe:'Open pipeline ($) · as of '+prsDay(PRS.M.T,true),fleet:'Installed arrays · as of '+prsDay(PRS.M.T,true),rn:'Renewals ($) · due in the next 12 months',pr:'Discount (%) · off list, every booking on record',wl:'Win rate (%) · all decided bids on record',ltv:'Modelled lifetime value ($) · net of cost',lc:'Arrays · support ends within 12 months',cp:'Usable capacity (%) · used on reporting arrays, as of '+prsDay(PRS.M.T,true),rel:F.cap+' · last 12 months',svc:F.cap+' · as of '+prsDay(PRS.M.T,true)}[d.ex.id];
    const title=el('h1','unfx-zone unfx-title',d.ex.name,{'data-unfx-zone':'title'}),subtitle=s.querySelector('.prs-claim');
    subtitle.classList.add('unfx-zone','unfx-subtitle');subtitle.dataset.unfxZone='subtitle';subtitle.querySelector('h1').setAttribute('role','paragraph');
    s.insertBefore(title,subtitle);s.insertBefore(el('div','unfx-zone unfx-primary',[amount,el('span','unfx-basis',basis)],{'data-unfx-zone':'primary'}),s.querySelector('.prs-ev'));
    const support=s.querySelector('.prs-side'),facts=s.querySelector('.prs-facts'),evidence=s.querySelector('.prs-ev');
    support.classList.add('unfx-zone','unfx-support');support.dataset.unfxZone='support';
    if(facts){facts.setAttribute('aria-label','Supporting numbers');facts.style.setProperty('--unfx-facts',Math.max(1,facts.children.length));}
    evidence.classList.add('unfx-zone','unfx-evidence');evidence.dataset.unfxZone='evidence';evidence.setAttribute('aria-label',d.ex.id==='fleet'?'Support status · one mark = one array':'Native breakdown and records');
    s.insertBefore(support,evidence);s.__unfxFigure=Object.freeze({t:F.t,u:F.u,cap:F.cap,to:F.to,f:F.f});
    return true;
  }
  function overviewIcon(k) { return el('div','unfx-ov-icon',prsPtIcon(k)); }
  function iconFact(n,k,cls) {
    if(!n)return null;n.classList.add('unfx-ov-fact');if(cls)n.classList.add(cls);n.prepend(overviewIcon(k));return n;
  }
  function companyPortrait(s) {
    const root=s.querySelector('.prs-co'),body=root?.querySelector('.prs-co-body');if(!body)return false;
    const c=PRS.M.co||{},claim=root.querySelector('.prs-claim'),context=claim?.querySelector('p');
    const tiles=[...root.querySelectorAll('.prs-co-t')],byLabel=k=>tiles.find(n=>n.querySelector(':scope > span')?.textContent===k);
    const left=root.querySelector('.prs-co-l'),middle=root.querySelector('.prs-co-g'),right=root.querySelector('.prs-co-r');
    const priority=root.querySelector('.prs-co-p')?.parentNode,risk=root.querySelector('.prs-co-ch')?.parentNode;
    const modules=el('div','unfx-ov-agenda',[priority,risk].filter(Boolean),{'aria-label':'Their stated priorities and named risks'});
    if(priority){priority.classList.add('unfx-ov-priorities');priority.querySelectorAll('li').forEach((n,i)=>n.prepend(overviewIcon(['fleet','health','rn'][i%3])));}
    if(risk){risk.classList.add('unfx-ov-risks');risk.querySelectorAll('.prs-co-ch > span').forEach(n=>n.prepend(overviewIcon('esc')));}
    // Every firmographic value and context node is the native Company builder's own node.
    const revenue=iconFact(byLabel('Revenue'),'bk','unfx-ov-anchor'),it=iconFact(byLabel('IT spend'),'bk');
    left.replaceChildren(...[revenue,it].filter(Boolean));left.classList.add('unfx-ov-economics');
    const operations=el('div','unfx-ov-operations',[iconFact(byLabel('Employees'),'acct'),iconFact(byLabel('Headquarters'),'acct')].filter(Boolean));
    const sites=Number(c.sites),units=Number.isInteger(sites)&&sites>0&&sites<=48?sites:0;
    const field=el('div','unfx-ov-site-field',Array.from({length:units},(_,i)=>el('div','unfx-site-unit',prsPtIcon('fleet'),{tabindex:'0',title:'Data centre symbol '+(i+1)+' of '+sites+' · schematic; no site identity or location','aria-label':'Data centre symbol '+(i+1)+' of '+sites+' · schematic; no site identity or location'})),{'aria-label':units?sites+' data centres · one symbol per data centre, schematic only':'Data-centre context'});
    const footprint=el('figure','unfx-ov-footprint',[el('figcaption','unfx-cap',units?'Operating footprint · '+sites+' data centres':'Operating footprint'),field,el('p','unfx-ov-diagram-note',units?'One symbol = one data centre · schematic, not a location map':'Firmographic operating context · schematic')]);
    const storage=iconFact(byLabel('Storage spend'),'fleet'),share=iconFact(byLabel('Everpure share'),'fleet');
    // The native builder already computed this share. Use its exact field, never a new ratio or a combined pie.
    const nativeShare=share?.querySelector('b[data-to]');
    if(nativeShare)share.append(el('div','unfx-ov-meter',el('i',null,null,{style:'width:'+nativeShare.dataset.to+'%'}),{role:'img','aria-label':'Everpure share of storage spend: '+nativeShare.textContent,title:nativeShare.textContent+' · '+share.querySelector('small').textContent}));
    middle.replaceChildren(operations,footprint,el('div','unfx-ov-storage',[storage,share].filter(Boolean)));middle.classList.add('unfx-ov-estate');
    const contextModule=context?el('div','unfx-ov-context',[overviewIcon('health'),context],{'aria-label':'Company operating context'}):null;
    right.replaceChildren(...[contextModule,iconFact(byLabel('Data centres'),'fleet'),iconFact(byLabel('Cloud'),'rn')].filter(Boolean));right.classList.add('unfx-ov-posture');
    body.replaceChildren(left,middle,right);body.classList.add('unfx-ov-portrait');root.append(modules);
    const strip=root.querySelector('.prs-co-us');strip?.classList.add('unfx-ov-relationship');
    strip?.querySelectorAll('.prs-co-u').forEach((n,i)=>iconFact(n,['rn','acct','acct','acct','health'][i%5]));
    s.classList.add('unfx-visual-overview','unfx-company-portrait');return true;
  }
  function portfolioPortrait(s,X) {
    const root=s.querySelector('.prs-pt-ov'),grid=root?.querySelector('.prs-pt-kg');if(!grid)return false;
    const P=PRS.M.port,claim=root.querySelector('.prs-claim'),context=claim?.querySelector('p'),facts=[...grid.children];
    const byLabel=k=>facts.find(n=>n.querySelector('.prs-pt-kl')?.textContent===k),anchor=byLabel('Accounts');
    if(!anchor)return false;anchor.classList.add('unfx-ov-anchor');
    const economics=el('div','unfx-ov-economics',[anchor,...(context?[el('div','unfx-ov-context',[overviewIcon('acct'),context])]:[])]);
    const colors=prsPtCol(PRS.M,X);
    const nodes=P.ms.map(x=>{
      const c=x.M.co||{},h=x.M.health?.score,children=Number.isInteger(c.subs)&&c.subs>0&&c.subs<=24?c.subs:0;
      return el('article','unfx-account-node',[
        el('div','unfx-ov-account-emblem',[el('i','unfx-ov-account-swatch',null,{style:'background:'+(colors.get(x.id)||PRS_PTO)}),prsPtIcon('acct')]),
        el('b','unfx-ov-account-name',x.name),el('span','unfx-ov-account-id',x.id),
        el('div','unfx-ov-industry',[overviewIcon('acct'),el('span',null,[c.vertical||'Account',...(c.industry?[el('small',null,c.industry)]:[])])]),
        c.subs!=null?el('div','unfx-ov-subaccounts',[el('span',null,prsPl(c.subs,'sub-account')),el('div','unfx-ov-child-nodes',Array.from({length:children},()=>prsPtIcon('acct')))]):null,
        h!=null?el('div','unfx-ov-account-health',[overviewIcon('health'),el('span',null,'Account health '+h+' / 100')]):null
      ].filter(Boolean),{tabindex:'0',title:x.name+' · '+x.id+' · '+(c.vertical||'Account')+(c.industry?' · '+c.industry:''),'aria-label':x.name+' · '+x.id+' · account composition',style:'--unfx-account-color:'+(colors.get(x.id)||PRS_PTO)});
    });
    const composition=el('figure','unfx-ov-composition',[el('figcaption','unfx-cap','Account composition · one node per selected account'),el('div','unfx-ov-account-nodes',nodes)],{tabindex:'0','aria-label':'Source account composition; schematic, not a geography or priority ranking'});
    const support=el('div','unfx-ov-port-support');
    [byLabel('Arrays installed'),byLabel('Open escalations')].filter(Boolean).forEach(n=>support.append(n));
    grid.classList.add('unfx-ov-finance');grid.replaceChildren(...facts.filter(n=>n!==anchor&&!support.contains(n)));
    const portrait=el('div','unfx-ov-portrait',[economics,composition,grid]);root.append(portrait,support);
    root.querySelectorAll('.prs-pt-ms i').forEach(n=>{n.tabIndex=0;n.setAttribute('aria-label',n.title);});
    s.classList.add('unfx-visual-overview','unfx-portfolio-portrait');return true;
  }
  function family(s,d,X) {
    s.classList.add('unfx-family');
    const claim=s.querySelector('.prs-claim');
    if(claim){
      const title=el('h1','unfx-zone unfx-title',PRS.M.port&&d.ex.id==='ov'?s.__res.title:d.ex.name,{'data-unfx-zone':'title'});s.prepend(title);
      claim.classList.add('unfx-family-claim');claim.querySelector('h1')?.setAttribute('role','paragraph');
    }
    // Only Overview gets a visual company/account portrait; all other families stay byte-identical.
    if(d.ex.id==='ov') { if(PRS.M.port)portfolioPortrait(s,X);else companyPortrait(s); }
    // Chapter/cover keep their truthful native multimetric/narrative structures. No invented headline KPI.
    if(d.ex.id==='cover') {
      const pad=v=>String(v).padStart(2,'0');
      const ft=el('footer','prs-ft',[prsLockup('prs-mk2-s',true),el('span','prs-ft-src','Source · '+s.__res.src),el('span','prs-ft-pg','As of '+prsDay(PRS.M.T,true)+' · '+pad(X.n)+' / '+pad(X.N))]);
      // Same native confidentiality phrase already on the cover; no narrative or data changes.
      ft.append(el('em','prs-tag','Internal · Confidential'));s.append(ft);
    }
    const support=s.querySelector('.prs-side'),facts=s.querySelector('.prs-facts');
    if(support&&facts){support.classList.add('unfx-family-support');facts.style.setProperty('--unfx-facts',Math.max(1,facts.children.length));}
  }
  function decorate(s,d,X) {
    if(!eligible(d,X))return s;
    // Keep an identity checkpoint of native factual/mark nodes, including all protected Reliability nodes.
    s.__unfxNativeNodes=[...s.querySelectorAll('*')].filter(n=>n.matches('.prs-claim,.prs-claim > *,.prs-fact,.prs-fact > *,.prs-field,.prs-field *,.prs-bp,.prs-bp > *,.prs-key,.prs-key *,.prs-led,.prs-led-r,.prs-led-r > *,.prs-row,.prs-row-k,.prs-row-k *,.prs-tag,.prs-ft-src,.prs-ft-pg,.prs-esc,.prs-esc *,.prs-trow,.prs-trow *,.prs-q,.prs-q *,.prs-wl-r,.prs-wl-r *,.prs-co *, .prs-ar *,.prs-cv-txt *'));
    const wantsMetric=metricIds.has(d.ex.id),rawMetric=!!s.querySelector('.prs-pt-met');
    const isMetric=wantsMetric&&d.form==='full'&&(rawMetric?portfolioMetric(s,d,X):!s.__res.raw&&metric(s,d,X));
    s.classList.add('unfx-slide','unfx-'+d.ex.id);
    s.dataset.unfxMode=(PRS.M.port?(PRS.scope?.kind==='terr'?'territory':'portfolio'):'account')+'-'+PRS.depth;
    if(PRS.M.port)s.classList.add('unfx-portfolio');
    if(!isMetric){family(s,d,X);if(wantsMetric)s.classList.add('unfx-native-state');}
    if(PRS.M.port&&d.ex.id!=='cover')s.querySelector('.prs-ft-pg')?.prepend(prsPl(PRS.M.port.n,'account')+' · ');
    footer(s);
    s.querySelectorAll('[data-to]').forEach(n=>{const to=Number(n.dataset.to);if(Number.isFinite(to))n.textContent=(prsFmt[n.dataset.f]||prsFmt.int)(to);});
    s.querySelectorAll('[data-hl],.prs-bp').forEach(n=>{
      n.tabIndex=0;n.setAttribute('aria-label',n.title||n.textContent);
      n.addEventListener('focus',()=>{if(s===active()){finish();prsHl(n.dataset.hl||n.dataset.k);}});
      n.addEventListener('blur',()=>{if(s===active())prsHl(null);});
    });
    return s;
  }
  function finish(){if(motion){motion.cancel();motion=null;}}
  function begin(s,animate=true) {
    finish();const evidence=s?.querySelector('.unfx-evidence');
    if(!animate||prsReduced()||!evidence||s.classList.contains('prs-still'))return;
    motion=evidence.animate([{opacity:.18,transform:'translateX(18px)'},{opacity:1,transform:'translateX(0px)'}],{duration:520,easing:'cubic-bezier(.23,1,.32,1)'});
    const a=motion;a.onfinish=()=>{if(motion===a)motion=null;};
  }
  function install() {
    if(window.__unfxInstalled)return;window.__unfxInstalled=true;
    const original={node:prsSlideNode,count:prsCountUp,show:prsShow,fit:prsFit,morph:prsMorphShow,hl:prsHl};
    window.__unfxOriginalNode=original.node;
    prsSlideNode=function(d,X){return decorate(original.node(d,X),d,X);};
    prsCountUp=function(n,to,f){if(n.closest('.unfx-slide')){n.__ct=(n.__ct||0)+1;n.textContent=(prsFmt[f]||prsFmt.int)(to);return;}return original.count.apply(this,arguments);};
    // Repacked/scaled new endpoints are not safe for the old per-mark B-18 transport. Native fallback remains elsewhere.
    prsMorphShow=function(cv,old,node){if(node.classList.contains('unfx-slide')||old.some(n=>n.classList.contains('unfx-slide')))return false;return original.morph.apply(this,arguments);};
    prsHl=function(k){if(k!=null)finish();return original.hl.apply(this,arguments);};
    prsFit=function(){
      finish();
      if(PRS.mode!=='stage'){PRS.root?.classList.remove('unfx-stage');return original.fit.apply(this,arguments);}
      PRS.root?.classList.add('unfx-stage');const cv=document.getElementById('prs-canvas');if(!cv)return;
      const aw=innerWidth-(PRS.notes?600:0),top=46,bottom=innerWidth<600?110:72,ah=Math.max(1,innerHeight-top-bottom),scale=Math.min(aw/1920,ah/1080);PRS.fit=scale;
      cv.style.transform=`translate(${Math.round((aw-1920*scale)/2)}px,${Math.round(top+(ah-1080*scale)/2)}px) scale(${scale})`;
      if(PRS.alr?.on&&typeof prsAlrScale==='function'){prsAlrScale();prsAlrLink();}
    };
    prsShow=function(){
      finish();const was=active()?.classList.contains('unfx-slide'),result=original.show.apply(this,arguments),s=active();
      if(s?.classList.contains('unfx-slide')||was){document.querySelectorAll('#prs-canvas .prs-slide.prs-leave').forEach(n=>n.remove());if(s?.classList.contains('unfx-slide'))s.classList.add('prs-enter');}
      begin(s,!keyboard);return result;
    };
    window.addEventListener('keydown',e=>{
      if(PRS.mode!=='stage')return;keyboard=true;finish();
      const region=e.target.closest?.('.unfx-port-chart,.unfx-port-detail');
      if(region&&!e.metaKey&&!e.ctrlKey&&['ArrowDown','ArrowUp','PageDown','PageUp',' ','Home','End'].includes(e.key)){
        e.preventDefault();e.stopImmediatePropagation();
        if(e.key==='Home')region.scrollTop=0;
        else if(e.key==='End')region.scrollTop=region.scrollHeight;
        else region.scrollTop+=(['ArrowUp','PageUp'].includes(e.key)?-1:1)*(e.key.startsWith('Arrow')?40:region.clientHeight*.8);
      }
      const n=e.target.closest?.('.unfx-slide [data-hl][tabindex="0"],.unfx-slide .prs-bp[tabindex="0"]');
      if(n&&['Enter',' ','Escape'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();prsHl(e.key==='Escape'?null:n.dataset.hl||n.dataset.k);}
      setTimeout(()=>{keyboard=false;},0);
    },true);
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',finish);
    window.__unfx={finish,replay:()=>begin(active()),moving:()=>!!motion,animation:()=>motion};
    // Do not touch setup state, thumbnail caches, profile, scope, selection or launch behavior.
  }
  const until=Date.now()+120000;
  function boot(){if(!window.__c360FirstRender){if(Date.now()<until)setTimeout(boot,100);return;}install();}
  boot();
})();
