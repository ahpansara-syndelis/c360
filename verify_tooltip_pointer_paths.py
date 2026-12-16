#!/usr/bin/env python3
"""Actual pointer/focus/placement/relevance regression paths. No motion/data/role redesign."""
from pathlib import Path
import json,sys
from playwright.sync_api import sync_playwright
from present_workflow import digests
from preview_clv_layout import open_page,deck,go,SCAN
HERE=Path(__file__).resolve().parent
READ=r'''()=>{const n=document.querySelector('#pht3-tooltip');if(!n||n.hidden)return {open:false};const b=n.getBoundingClientRect();return {open:true,state:__pht3.state(),text:n.innerText,x:b.x,y:b.y,w:b.width,h:b.height,within:b.x>=15&&b.y>=15&&b.right<=innerWidth-15&&b.bottom<=innerHeight-15};}'''
def run(shots=False):
    q={'dev':digests(HERE/'out/present-dev.html'),'prod':digests(HERE/'out/present-prod.html'),'checks':{},'findings':[],'errors':[],'skipped':['70-account/role matrix','real devices/FPS','new motion kernel traversal']}
    need=lambda ok,msg:q['findings'].append(msg) if not ok else None
    paths=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch();ctx,p,errs=open_page(b,reduced=True,dsf=2 if shots else 1);p.wait_for_function('!!window.__pht3');p.evaluate('if(__pht3.setEnabled)__pht3.setEnabled(true)');deck(p)
        go(p,'cp',100);card=p.locator('#prs-canvas .prs-slide:not(.prs-leave) .dk2-tile').first
        card.focus();card.hover();p.wait_for_timeout(220);q['checks']['pointerWithFocus']=p.evaluate(READ)
        need(q['checks']['pointerWithFocus']['open'] and q['checks']['pointerWithFocus']['state']['trigger']=='pointer','mouse ownership over focused card')
        p.mouse.move(10,10);p.wait_for_timeout(250);q['checks']['mouseAwayFocused']=p.evaluate(READ)
        need(not q['checks']['mouseAwayFocused']['open'],'BUG: focused old card keeps mouse tooltip open')
        # Keyboard focus remains until blur, but deliberate mouse movement still dismisses it.
        p.evaluate('()=>PRS.root.focus()');card.focus();p.wait_for_timeout(30);need(p.evaluate('__pht3.state().open && __pht3.state().trigger==="focus"'),'keyboard detail')
        p.wait_for_timeout(300);need(p.evaluate('__pht3.state().open'),'focus-only persistence')
        p.mouse.move(25,25);p.wait_for_timeout(250);need(p.evaluate('!__pht3.state().open'),'deliberate mouse-away dismisses focus tooltip')
        p.evaluate('()=>PRS.root.focus()');card.focus();p.wait_for_timeout(30);p.evaluate('()=>PRS.root.focus()');p.wait_for_timeout(160);need(p.evaluate('!__pht3.state().open'),'focus blur dismissal')
        # Real hover -> tooltip -> empty space path; no stale tipHover flag or old focus lock.
        card.hover();p.wait_for_timeout(220);need(p.evaluate('__pht3.state().open'),'pointer reopen')
        # 2026-12-13 (tooltip cards): the card no longer takes the pointer, so the marks under it stay reachable; it is not a hover target itself.
        need(p.evaluate('getComputedStyle(document.querySelector("#pht3-tooltip")).pointerEvents')=='none' and p.evaluate('__pht3.state().open'),'card must not take the pointer')
        p.mouse.move(10,10);p.wait_for_timeout(250);need(p.evaluate('!__pht3.state().open'),'leave tooltip dismissal')
        # Adjacent cards must not be blocked by the prior panel; no giant/far-off popup.
        cards=p.locator('#prs-canvas .prs-slide:not(.prs-leave) .dk2-tile')
        for i in range(4):
            cards.nth(i).hover(timeout=5000);p.wait_for_timeout(170);v=p.evaluate(READ);need(v['open'] and v['within'] and v['w']<=337,'adjacent KPI hover/placement '+str(i))   # 336 px since the 2026-12-13 tooltip cards (was 310)
        q['checks']['adjacent']=p.evaluate(READ)
        p.evaluate('prsShow(PRS.idx+1,1)');p.wait_for_timeout(80);need(p.evaluate('!__pht3.state().open'),'navigation stale detail')
        # Correct native panel sources and captions, not mixed year/EOL comparisons.
        go(p,'lc',100);ex3=p.locator('#prs-canvas .prs-slide:not(.prs-leave) g.ex3-pt').count()>0
        row=p.locator('#prs-canvas .prs-slide:not(.prs-leave) g.ex3-pt').last if ex3 else p.locator('#prs-canvas .prs-slide:not(.prs-leave) .iz3-quant').last.locator('.iz3-quant-row').last
        row.hover();p.wait_for_timeout(220);v=p.evaluate(READ);q['checks']['eolPoint']=v
        need(v['open'] and ('end of life' in v['text'] and 'Installed' not in v['text'] if ex3 else 'reaches end of life' in v['text'] and 'When each system was bought' not in v['text']),'EOL point has wrong panel caption')
        if ex3:
         d=p.evaluate('()=>({eol:[...document.querySelectorAll("#prs-canvas .prs-slide:not(.prs-leave) g.ex3-pt")].map(n=>__pht3.describe(n).name),age:[...document.querySelectorAll("#prs-canvas .prs-slide:not(.prs-leave) g.ex3-year")].map(n=>__pht3.describe(n).name)})');q['checks']['eolPanelData']=d
         need(d['eol'] and all(x.startswith('By the end of FY') for x in d['eol']) and d['age'] and all(x.startswith('Installed') for x in d['age']),'mixed purchase/EOL panel data')
        else:
         d=p.evaluate('()=>__pht3.describe(document.querySelectorAll("#prs-canvas .prs-slide:not(.prs-leave) .iz3-quant")[1])');q['checks']['eolPanelData']=d
         need(d and d['plot'] and all(r['k'].startswith('FY') or r['k']=='Not set' for r in d['plot']['rows']),'mixed purchase/EOL panel data')
        # Cursor clearance and distance to the actual hovered mark, not the whole chart edge.
        for sid,sel in [('rn','.dch-chart g.dk2-b'),('lc',':is(.iz3-quant:last-child .iz3-quant-row, g.ex3-pt)'),('pr','.dch-chart g')]:
            go(p,sid,100);n=p.locator('#prs-canvas .prs-slide:not(.prs-leave) '+sel).first
            if not n.count():continue
            box=n.bounding_box();x=box['x']+box['width']/2;y=box['y']+box['height']/2;n.hover();p.wait_for_timeout(220);v=p.evaluate(READ)
            need(v['open'] and v['within'],sid+': point visible/bounds')
            if v['open']:
                covers=v['x']<=x<=v['x']+v['w'] and v['y']<=y<=v['y']+v['h'];dx=max(v['x']-x,x-v['x']-v['w'],0);dy=max(v['y']-y,y-v['y']-v['h'],0)
                need(not covers and (dx*dx+dy*dy)**.5<110,sid+': tooltip covers/far from hovered mark')
                q['checks'].setdefault('positions',[]).append({'id':sid,'cursor':[x,y],'distance':(dx*dx+dy*dy)**.5,**v})
                if shots:
                    f=HERE/('out/shots/present-pointer-tooltip-'+sid+'-2x.png');p.screenshot(path=str(f));paths.append(f)
            p.keyboard.press('Escape');need(p.evaluate('PRS.mode==="stage" && !__pht3.state().open'),sid+': Escape stage')
        # Hero details must be actually relevant: net CLV gets cost drivers, not an unrelated revenue mix.
        go(p,'ltv',100);n=p.locator('#prs-canvas .prs-slide:not(.prs-leave) .dk2-big').first;n.hover();p.wait_for_timeout(220);v=p.evaluate(READ);q['checks']['netDrivers']=v
        need(v['open'] and 'Modelled cost drivers' in v['text'] and 'Cost to' in v['text'] and 'Realised' not in v['text'],'net figure has unrelated mini exhibit')
        # Clearly-labelled synthetic scalar fixture: never published/captured as actual account data.
        q['checks']['synthetic']=p.evaluate('()=>{const s=document.querySelector("#prs-canvas .prs-slide:not(.prs-leave)"),old=s.__dk2,root=s.querySelector(".dch-chart"),n=document.createElement("div");n.dataset.dk2Part="Bar";n.dataset.dk2Name="A";n.dataset.dk2Value="1.2K";n.style="width:60px;height:60px";root.append(n);s.__dk2={...old,lead:{trace:[{label:"A",shown:"1.2K",src:"fixture"},{label:"B",shown:"120",src:"fixture"}]}};const d=__pht3.describe(n);s.__dk2=old;n.remove();return {type:"synthetic unit fixture",values:d.plot.rows.map(r=>r.number.value)}}')
        need(q['checks']['synthetic']['values']==[1200,120],'abbreviated count scaling')
        # Pending mouse title must be restored if replaced by touch.
        go(p,'cp',100);p.mouse.move(10,10);a=cards.nth(0);original=a.get_attribute('title');a.hover();p.wait_for_timeout(25)
        p.evaluate('()=>{const n=document.querySelectorAll("#prs-canvas .prs-slide:not(.prs-leave) .dk2-tile")[1],r=n.getBoundingClientRect();n.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true,pointerType:"touch",clientX:r.x+10,clientY:r.y+10}));}');p.wait_for_timeout(500)
        need(a.get_attribute('title')==original,'pending native title lost during touch replacement');p.evaluate('document.dispatchEvent(new PointerEvent("pointerup",{bubbles:true,pointerType:"touch"}));__pht3.hide()')
        # Fullscreen/narrow focus ownership remains accessible.
        p.evaluate('()=>PRS.root.requestFullscreen()');p.wait_for_timeout(200);p.evaluate('()=>PRS.root.focus()');cards.nth(2).focus();p.wait_for_timeout(40)
        need(p.evaluate('document.fullscreenElement.contains(document.querySelector("#pht3-tooltip")) && __pht3.state().open'),'fullscreen detail')
        p.evaluate('()=>document.exitFullscreen()');p.wait_for_timeout(80);p.set_viewport_size({'width':390,'height':800});p.wait_for_timeout(300);p.evaluate('()=>PRS.root.focus()');cards.nth(2).focus();p.wait_for_timeout(40)
        need(p.evaluate(READ)['open'] and p.evaluate(READ)['within'],'narrow detail bounds')
        need(not p.evaluate(SCAN),'invalid values');q['errors']=errs;ctx.close();b.close()
    if paths:
        from PIL import Image
        w,h=1280,850;sheet=Image.new('RGB',(w*len(paths),h),'#eef2f5')
        for i,f in enumerate(paths):im=Image.open(f).convert('RGB');im.thumbnail((w,h));sheet.paste(im,(i*w,0))
        sheet.save(HERE/'out/shots/present-tooltip-pointer-repair.png')
    (HERE/'qa-evidence/tooltip-pointer-paths.json').write_text(json.dumps(q,indent=2));print('errors',q['errors'],'findings',q['findings'])
    if q['errors'] or q['findings']:raise SystemExit(1)
if __name__=='__main__':run('--shots' in sys.argv)
