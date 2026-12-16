#!/usr/bin/env python3
"""Every slide of the six native P-002 Present decks; no70-account/role/device sweep."""
from pathlib import Path
import json,sys
from playwright.sync_api import sync_playwright
from present_workflow import digests
from preview_clv_layout import open_page,deck,SCAN
HERE=Path(__file__).resolve().parent
MODES=[('acct','full',19),('acct','brief',8),('multi','full',20),('multi','brief',9),('terr','full',19),('terr','brief',9)]
REC=r'''()=>{const s=document.querySelector('#prs-canvas .prs-slide:not(.prs-leave):not(.dk2-out)'),R=s&&s.__dk2||{},visible=n=>n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden'&&+getComputedStyle(n).opacity>0;
 const groups=s?[...s.querySelectorAll('.dk2-body>:not(.dk2-keep),.bpx-body>:not(.dk2-keep)')]:[];
 const invisible=groups.filter(n=>n.textContent.trim()&&getComputedStyle(n).display!=='none'&&!visible(n)).map(n=>n.className);
 const targets=window.__pht3?__pht3.targets():[],details=targets.map(n=>__pht3.describe(n)).filter(Boolean);
 return {id:s&&s.dataset.dk2,kind:R.kind,master:!!(s&&s.querySelector('.dk2-box')),children:s?groups.length:0,invisible,jobs:__dk2.jobs(),outs:__dk2.outs(),animations:s?s.getAnimations({subtree:true}).filter(a=>a.playState==='running'||a.playState==='pending').length:0,
 tooltipTargets:targets.length,tooltipDetails:details.length,tooltipKinds:[...new Set(details.map(d=>d.kind))],missing:targets.filter(n=>!__pht3.describe(n)).length,invalid:typeof PRS==='undefined'?[]:[],text:s?s.innerText:null};}'''

def run(shots=False,reuse=False):
    baseline=json.loads((HERE/'qa-evidence/motion-tooltips.json').read_text()) if reuse else None
    if baseline:
        assert sum(len(m['slides']) for m in baseline['modes'])==84
        assert all(s['master'] and not s['invisible'] and s['animations']==0 and s['missing']==0 and not s['replay']['invisible'] and s['replay']['animations']==0 for m in baseline['modes'] for s in m['slides'])
    out={'dev':digests(HERE/'out/present-dev.html'),'prod':digests(HERE/'out/present-prod.html'),'modes':[],'interactions':{},'findings':[],'errors':[],'skipped':['70-account sweep','full role matrix','real-device/FPS certification','content edits to Reliability','PDF export certification']}
    need=lambda ok,msg:out['findings'].append(msg) if not ok else None
    with sync_playwright() as pw:
        b=pw.chromium.launch();ctx,p,errors=open_page(b,reduced=False,dsf=2 if shots else 1)
        p.wait_for_function('!!window.__pht3',timeout=120000);p.evaluate('if(__pht3.setEnabled)__pht3.setEnabled(true)')
        if baseline: out['modes']=baseline['modes'];out['traversal_baseline']=baseline.get('traversal_baseline',baseline['dev'])
        for scope,depth,n in ([] if baseline else MODES):
            seq=deck(p,scope,depth);need(len(seq)==n,scope+'/'+depth+': count')
            mode={'scope':scope,'depth':depth,'count':len(seq),'slides':[]}
            for i,sid in enumerate(seq):
                p.evaluate('i=>prsShow(i,1)',i)
                p.wait_for_timeout(120)
                first=p.evaluate('()=>{const s=document.querySelector("#prs-canvas .prs-slide:not(.prs-leave):not(.dk2-out)");return {id:s&&s.dataset.dk2,jobs:__dk2.jobs(),figures:s?[...s.querySelectorAll(".dk2-bigv,.tlx-v,.dk2-tile-v")].map(n=>n.textContent):[]};}')
                need(not any(v=='null' or v=='undefined' or v=='NaN' for v in first['figures']),scope+'/'+depth+'/'+sid+': first frame values')
                p.wait_for_function('__dk2.jobs()===0 && __dk2.outs()===0',timeout=12000)
                p.wait_for_timeout(40);r=p.evaluate(REC);r['first']=first
                need(r['id']==sid and r['master'] and not r['invisible'],scope+'/'+depth+'/'+sid+': loading '+str(r.get('invisible')))
                need(r['animations']==0,scope+'/'+depth+'/'+sid+': ambient/stuck Present animation '+str(r['animations']))
                need(r['tooltipTargets']>0 and r['missing']==0,scope+'/'+depth+'/'+sid+': tooltip coverage '+str((r['tooltipTargets'],r['missing'])))
                need(not p.evaluate(SCAN),scope+'/'+depth+'/'+sid+': invalid source values')
                # Each slide's Replay must settle with no invisible content or orphan owners.
                p.evaluate('__dk2.replay()');p.wait_for_function('__dk2.jobs()===0 && __dk2.outs()===0',timeout=12000);p.wait_for_timeout(30)
                replay=p.evaluate(REC);need(not replay['invisible'] and replay['animations']==0,scope+'/'+depth+'/'+sid+': Replay did not finish')
                r['replay']={'invisible':replay['invisible'],'jobs':replay['jobs'],'animations':replay['animations']};mode['slides'].append(r)
            out['modes'].append(mode)
            (HERE/'qa-evidence/motion-tooltips-progress.json').write_text(json.dumps(out,indent=2))
            print('Completed',scope,depth,len(mode['slides']),flush=True)
        # Detailed rich hover/focus cases on header, plot/mark, KPI, bottom chart/row.
        p.emulate_media(reduced_motion='reduce');deck(p)
        cases=[('bk','.crx-rec'),('rn','.dch-chart'),('ltv','.dch-chart .dch-sg'),('pipe','.dk2-tile'),('lc','.dk2-chart :is(.iz3-quant-row, g.ex3-pt, g.ex3-year)'),('cp','.dk2-tiles .dk2-tile'),('svc','.dk2-chart table tbody tr')]
        shot_paths=[]
        for sid,sel in cases:
            i=p.evaluate('id=>PRS.seq.findIndex(d=>d.ex.id===id)',sid);p.evaluate('i=>prsShow(i,1)',i);p.wait_for_timeout(80)
            target=p.locator('#prs-canvas .prs-slide:not(.prs-leave) '+sel).first
            target.hover();p.wait_for_timeout(400)
            state=p.evaluate('__pht3.state()');tip=p.locator('#pht3-tooltip')
            need(state['open'] and tip.is_visible() and state['slide']==sid,sid+': rich hover '+str(state))
            if state['open']:
                t=p.evaluate('()=>{const n=document.querySelector("#pht3-tooltip"),r=n.getBoundingClientRect();return {text:n.innerText,rows:n.querySelectorAll(".pht3-evidence>div").length,x:r.x,y:r.y,w:r.width,h:r.height,within:r.x>=15&&r.y>=15&&r.right<=innerWidth-15&&r.bottom<=innerHeight-15};}')
                out['interactions'][sid]=t;need(t['within'],sid+': tooltip outside viewport')
                if shots and sid in ['ltv','lc','svc']:
                    path=HERE/('out/shots/present-detail-'+sid+'-2x.png');p.screenshot(path=str(path));shot_paths.append(path)
            if p.evaluate('__pht3.state().open'): p.keyboard.press('Escape')
            need(p.evaluate('PRS.mode==="stage" && !__pht3.state().open'),sid+': Escape closed stage or failed tooltip')
            # Focus is an actual focus transition; refocusing an already-focused element emits no focusin.
            p.evaluate('()=>PRS.root.focus()')
            target.focus();p.wait_for_timeout(25)
            need(p.evaluate('__pht3.state().open'),sid+': keyboard focus detail')
            p.evaluate('__pht3.hide()')
        # Fast target transfer (no220ms restart) and hoverable tooltip.
        i=p.evaluate('PRS.seq.findIndex(d=>d.ex.id==="cp")');p.evaluate('i=>prsShow(i,1)',i);p.wait_for_timeout(80)
        cards=p.locator('#prs-canvas .prs-slide:not(.prs-leave) .dk2-tile');cards.nth(0).hover();p.wait_for_timeout(350);cards.nth(1).hover();p.wait_for_timeout(25)
        need(p.evaluate('__pht3.state().open && document.querySelector("#pht3-tooltip").dataset.instant==="true"'),'fast neighbouring tooltip transfer')
        tip=p.locator('#pht3-tooltip');tip.hover();p.wait_for_timeout(250);need(tip.is_visible(),'tooltip not hoverable')
        p.evaluate('prsShow(PRS.idx+1,1)');p.wait_for_timeout(40);need(p.evaluate('!__pht3.state().open'),'stale tooltip on slide change')
        # Rapid and reduced motion are finite; no extra motion queue or hidden new content.
        p.emulate_media(reduced_motion='no-preference');p.evaluate('()=>{for(let i=0;i<7;i++)prsShow(Math.min(PRS.seq.length-1,PRS.idx+1),1);}');p.wait_for_function('__dk2.jobs()===0 && __dk2.outs()===0',timeout=12000)
        need(not p.evaluate(REC)['invisible'],'rapid key loading')
        p.emulate_media(reduced_motion='reduce');p.evaluate('__dk2.replay()');need(p.evaluate('__dk2.jobs()===0'),'reduced Replay has motion')
        # Fullscreen portal ownership and viewport clamp; real device gestures are not certified.
        p.evaluate('()=>PRS.root.requestFullscreen()');p.wait_for_timeout(200)
        p.locator('#prs-canvas .prs-slide:not(.prs-leave) .dk2-title').first.focus();p.wait_for_timeout(40)
        need(p.evaluate('!!document.fullscreenElement && document.fullscreenElement.contains(document.querySelector("#pht3-tooltip")) && __pht3.state().open'),'fullscreen tooltip portal')
        p.evaluate('()=>document.exitFullscreen()');p.wait_for_timeout(80);need(p.evaluate('!__pht3.state().open'),'fullscreen exit stale tooltip')
        # Touch long-press via PointerEvent (simulation only), then width390 bounds.
        p.evaluate('prsShow(PRS.seq.findIndex(d=>d.ex.id==="cp"),1)');p.wait_for_timeout(80)
        p.set_viewport_size({'width':390,'height':800});p.wait_for_timeout(300)
        p.evaluate('()=>{const n=document.querySelector("#prs-canvas .prs-slide:not(.prs-leave) .dk2-title"),r=n.getBoundingClientRect();n.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true,pointerType:"touch",clientX:r.x+10,clientY:r.y+10}));}');p.wait_for_timeout(650)
        need(p.evaluate('__pht3.state().open'),'touch long-press detail')
        need(p.evaluate('()=>{const n=document.querySelector("#pht3-tooltip"),r=n.getBoundingClientRect();return r.x>=15&&r.right<=innerWidth-15&&r.y>=15&&r.bottom<=innerHeight-15;}'),'narrow tooltip bounds')
        p.evaluate('document.dispatchEvent(new PointerEvent("pointerup",{bubbles:true,pointerType:"touch"}));__pht3.hide();')
        out['errors']=errors;ctx.close();b.close()
    if shots and shot_paths:
        from PIL import Image,ImageDraw
        imgs=[Image.open(f).convert('RGB') for f in shot_paths];w,h=1280,850;sheet=Image.new('RGB',(w*len(imgs),h),'#eef0f3')
        for i,im in enumerate(imgs):im.thumbnail((w,h));sheet.paste(im,(i*w,0))
        sheet.save(HERE/'out/shots/present-detail-tooltips-2x.png')
    out['instances']=sum(len(m['slides']) for m in out['modes']);target=HERE/'qa-evidence/motion-tooltips.json';target.write_text(json.dumps(out,indent=2))
    print('instances',out['instances'],'errors',out['errors'],'findings',out['findings']);print(target)
    if out['findings'] or out['errors']:raise SystemExit(1)
if __name__=='__main__':run('--shots' in sys.argv,'--reuse-traversal' in sys.argv)
