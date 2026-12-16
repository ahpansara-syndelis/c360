#!/usr/bin/env python3
"""Native six-deck breakdown tooltip coverage, actual mark hover plus keyboard. No70-account/device suite."""
from pathlib import Path
import json,sys
from playwright.sync_api import sync_playwright,TimeoutError
from present_workflow import digests
from preview_clv_layout import open_page,deck,SCAN
HERE=Path(__file__).resolve().parent
# 2026-12-13: aggregate decks follow the portfolio engine (overview + health in place of the two legacy book slides).
MODES=[('acct','full',19),('acct','brief',8),('multi','full',19),('multi','brief',8),('terr','full',18),('terr','brief',8)]
SELECT=r'''()=>{const s=document.querySelector('#prs-canvas .prs-slide:not(.prs-leave):not(.dk2-out)'),visible=n=>n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden'&&getComputedStyle(n).display!=='none';
 const roots=[...s.querySelectorAll('.dk2-body>.dk2-chart,.bpx-ev,.dk2-relbody')].filter(visible),all=[];
 roots.forEach((root,ri)=>{const nodes=[...root.querySelectorAll('[data-pht-breakdown],[data-ex3-facts]')].filter(n=>visible(n)&&!n.closest('.dk2-keep,[hidden]')&&!n.matches('[data-pht-none]'));   // data-pht-none: a sentence already on the slide in full has no card (tooltip cards, 2026-12-13)
 const preferred=nodes.filter(n=>n.matches('[data-ex3-facts],.prs-bp,.bpx-reg-r,.iz3-quant-row,.dk2-rr,.dk2-sg,.clvx-col,.ddl-dv-r2,circle,g[data-g],g[data-dk2-part],td[data-dk2-num],li[data-dk2-part]'));
 const list=preferred.length?preferred:nodes;
 list.forEach((n,i)=>{n.dataset.phtTest=ri+'-'+i;const d=__pht3.describe(n);all.push({key:n.dataset.phtTest,tag:n.tagName,cls:n.getAttribute('class'),label:d&&d.name,value:d&&d.value,detail:!!d,root:ri,thin:n.getBoundingClientRect().width<3||n.getBoundingClientRect().height<2});});});
 return {id:s.dataset.dk2,kind:s.__dk2&&s.__dk2.kind,roots:roots.length,candidates:all};}'''
READ=r'''()=>{const n=document.querySelector('#pht3-tooltip');return {open:__pht3.state().open,state:__pht3.state(),text:n&&!n.hidden?n.innerText:null,mini:n?n.querySelectorAll('svg').length:0};}'''
def run(shots=False):
 q={'dev':digests(HERE/'out/present-dev.html'),'prod':digests(HERE/'out/present-prod.html'),'modes':[],'findings':[],'errors':[],'hovered':0,'keyboard':0,'skipped':['70-account/full-role/device/FPS certification','motion or native-content edits']}
 need=lambda ok,msg:q['findings'].append(msg) if not ok else None
 paths=[];seen=set()
 with sync_playwright() as pw:
  b=pw.chromium.launch();ctx,p,errs=open_page(b,reduced=True,dsf=2 if shots else 1);p.wait_for_function('!!window.__pht3');p.evaluate('if(__pht3.setEnabled)__pht3.setEnabled(true)')
  for scope,depth,count in MODES:
   seq=deck(p,scope,depth);need(len(seq)==count,scope+'/'+depth+': native count');m={'scope':scope,'depth':depth,'slides':[]}
   for i,sid in enumerate(seq):
    p.evaluate('i=>prsShow(i,1)',i);p.wait_for_timeout(60);info=p.evaluate(SELECT);m['slides'].append(info)
    if not info['roots']:continue
    missing=[n for n in info['candidates'] if not n['detail']];need(not missing,scope+'/'+depth+'/'+sid+': missing semantic details '+str(missing[:4]))
    good=[n for n in info['candidates'] if n['detail'] and not n['thin']]
    # First/last actual mark for each native bottom root; not merely a chart-container hover.
    picks=[]
    for ri in range(info['roots']):
     rows=[n for n in good if n['root']==ri];picks.extend(rows[:1]+(rows[-1:] if len(rows)>1 else[]))
    for n in picks:
     loc=p.locator('#prs-canvas .prs-slide:not(.prs-leave) [data-pht-test="'+n['key']+'"]')
     actual=loc.locator(':scope > rect').first if n['tag'].lower()=='g' and loc.locator(':scope > rect').count() else loc
     try:actual.hover(timeout=4000);p.wait_for_timeout(220)
     except TimeoutError:need(False,scope+'/'+depth+'/'+sid+': mark cannot receive pointer '+str(n));continue
     r=p.evaluate(READ);need(r['open'] and r['state']['slide']==sid,scope+'/'+depth+'/'+sid+': actual mark hover missing '+str(n));q['hovered']+=1
     if r['open']:
      need(bool(r['text']),sid+': empty detail')
      if sid=='bk':need('$' in r['text'] and (scope!='acct' or '12 months' in r['text'] or 'Native bookings' in r['text'] or 'Fiscal quarter' in r['text']),sid+': legacy native value/period missing')   # the native register panel exists in the single-account deck only
      if shots and scope=='acct' and depth=='full' and sid in ['bk','wl','rel'] and sid not in seen:
       seen.add(sid);f=HERE/('out/shots/present-breakdown-tooltip-'+sid+'-2x.png');p.screenshot(path=str(f));paths.append(f)
     p.mouse.move(10,10);p.wait_for_timeout(160);need(p.evaluate('!__pht3.state().open'),sid+': tooltip stays after exit')
    # Each markup kind receives actual native focus once; plain axes and non-data captions are not invented data targets.
    for n in good:
     key=(n['tag'],n['cls'])
     if key in seen:continue
     seen.add(key);loc=p.locator('#prs-canvas .prs-slide:not(.prs-leave) [data-pht-test="'+n['key']+'"]')
     # A dense field's dots answer the pointer only; the keyboard reaches them through their focusable group (one stop per band).
     if not loc.evaluate('n=>n.tabIndex>=0') and loc.evaluate('n=>!!(n.parentElement&&n.parentElement.closest("[tabindex][data-ex3-facts]"))'):loc=loc.locator('xpath=ancestor::*[@tabindex][1]');q.setdefault('keyboard_via_group',[]).append(sid+' '+str(key))
     p.evaluate('()=>PRS.root.focus()');loc.focus();p.keyboard.up('Tab');p.wait_for_timeout(25)
     need(p.evaluate('__pht3.state().open'),sid+': keyboard native target missing '+str(n));q['keyboard']+=1
     if p.evaluate('__pht3.state().open'):p.keyboard.press('Escape')
     need(p.evaluate('PRS.mode==="stage" && !__pht3.state().open'),sid+': Escape broke stage '+str(n)+' '+str(p.evaluate('({mode:PRS.mode,tip:__pht3.state()})')))
    need(not p.evaluate(SCAN),scope+'/'+depth+'/'+sid+': invalid native values')
   q['modes'].append(m);print('Completed',scope,depth,len(seq),flush=True)
  q['errors']=errs;ctx.close();b.close()
 if paths:
  from PIL import Image
  w,h=1280,850;im=Image.new('RGB',(w*len(paths),h),'#eef2f5')
  for i,f in enumerate(paths):shot=Image.open(f).convert('RGB');shot.thumbnail((w,h));im.paste(shot,(i*w,0))
  im.save(HERE/'out/shots/present-breakdown-tooltip-coverage.png')
 q['instances']=sum(len(m['slides']) for m in q['modes']);(HERE/'qa-evidence/breakdown-tooltips.json').write_text(json.dumps(q,indent=2))
 print('instances',q['instances'],'hovered',q['hovered'],'keyboard',q['keyboard'],'errors',q['errors'],'findings',q['findings'])
 if q['errors'] or q['findings']:raise SystemExit(1)
if __name__=='__main__':run('--shots' in sys.argv)
