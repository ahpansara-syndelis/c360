#!/usr/bin/env python3
"""Focused compact native data hovercard QA. Motion/kernel unchanged; not a full role/device suite."""
from pathlib import Path
import json,sys
from playwright.sync_api import sync_playwright
from present_workflow import digests
from preview_clv_layout import open_page,deck,go,SCAN
HERE=Path(__file__).resolve().parent
CASES=[('rn','.dch-chart'),('cp','.dk2-tile'),('pr','.dk2-tile:nth-child(3)'),('ltv','.dch-sg'),('svc','.dk2-chart tbody tr'),('wl','.dk2-tile:nth-child(4)')]
def run(shots=False):
    r={'dev':digests(HERE/'out/present-dev.html'),'prod':digests(HERE/'out/present-prod.html'),'cases':[],'modes':[],'findings':[],'errors':[],'skipped':['70-account sweep','full-role/FPS/device certification','new motion/content redesign']}
    need=lambda ok,msg:r['findings'].append(msg) if not ok else None
    paths=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch();ctx,p,errs=open_page(b,reduced=True,dsf=2 if shots else 1);p.wait_for_function('!!window.__pht3');p.evaluate('if(__pht3.setEnabled)__pht3.setEnabled(true)');deck(p)
        for sid,sel in CASES:
            go(p,sid,100);n=p.locator('#prs-canvas .prs-slide:not(.prs-leave) '+sel).first;n.hover();p.wait_for_timeout(300)
            state=p.evaluate('__pht3.state()');need(state['open'],sid+': hover missing')
            info=p.evaluate('()=>{const n=document.querySelector("#pht3-tooltip"),v=n.querySelector(".pht3-value"),t=n.querySelector(".pht3-title"),b=n.getBoundingClientRect();return {text:n.innerText,w:b.width,h:b.height,x:b.x,y:b.y,valueSize:v?parseFloat(getComputedStyle(v).fontSize):null,titleSize:t?parseFloat(getComputedStyle(t).fontSize):null,mini:n.querySelectorAll("svg.pht3-mini").length,ratio:n.querySelectorAll(".pht3-ratio").length,notes:n.querySelectorAll(".pht3-context").length,rows:n.querySelectorAll(".pht3-evidence>div").length,within:b.x>=15&&b.y>=15&&b.right<=innerWidth-15&&b.bottom<=innerHeight-15};}')
            info['id']=sid;r['cases'].append(info)
            need(info['w']<=311 and info['h']<=340 and info['within'],sid+': oversized/outside viewport '+str(info))
            need(info['titleSize']<=14 and (info['valueSize'] is None or info['valueSize']<=18),sid+': giant text')
            need(info['notes']<=1 and info['rows']<=3,sid+': too much paragraph/row content')
            if sid in ['rn','pr','ltv']:need(info['mini']==1,sid+': native supporting mini plot missing')
            if sid=='rn':need(p.evaluate('()=>{const z=[...document.querySelectorAll("#pht3-tooltip rect[data-pht-value]")].filter(n=>+n.dataset.phtValue===0);return z.length===1 && z.every(n=>+n.getAttribute("width")===0 && n.getBBox().width===0);}'),'Renewal zero value has a quantitative sliver')
            if sid=='ltv':need('Model revenue by status' in info['text'],'LTV status caption')
            if sid=='cp':need(info['ratio']==1 and '3 / 5' in info['text'],sid+': native score/context missing')
            if sid=='pr':need('Discount off list · all records' in info['text'] and 'All bookings' in info['text'] and 'Booking count' in info['text'] and '31.5%' in info['text'] and '47.0%' in info['text'] and '41.6%' not in info['text'],'Pricing wrong-window comparison')
            if sid=='svc':need('Open now' in info['text'] and '324 d' in info['text'],'Service native current-row info')
            if shots and state['open']:
                f=HERE/('out/shots/present-compact-tooltip-'+sid+'-2x.png');p.locator('#pht3-tooltip').screenshot(path=str(f));paths.append((sid,f))
                p.screenshot(path=str(HERE/('out/shots/present-compact-context-'+sid+'-2x.png')))
            p.keyboard.press('Escape');need(p.evaluate('PRS.mode==="stage" && !__pht3.state().open'),sid+': Escape changed stage')
            p.evaluate('()=>PRS.root.focus()');n.focus();p.wait_for_timeout(40);need(p.evaluate('__pht3.state().open'),sid+': keyboard focus missing');p.evaluate('__pht3.hide()')
            need(not p.evaluate(SCAN),sid+': invalid data')
        # Stable placement across neighbouring native points and hoverable panel.
        go(p,'rn',100);pts=p.locator('#prs-canvas .prs-slide:not(.prs-leave) .dch-chart g.dk2-b');positions=[]
        for i in range(3):
            pts.nth(i).hover();p.wait_for_timeout(200 if i==0 else 40);positions.append(p.locator('#pht3-tooltip').bounding_box());need(p.evaluate('__pht3.state().open'),'neighbour point details missing')
        need(max(x['x'] for x in positions)-min(x['x'] for x in positions)<=2,'chart tooltip position chases marks')
        p.locator('#pht3-tooltip').hover();p.wait_for_timeout(200);need(p.locator('#pht3-tooltip').is_visible(),'not hoverable')
        p.evaluate('prsShow(PRS.idx+1,1)');p.wait_for_timeout(30);need(p.evaluate('!__pht3.state().open'),'stale tooltip on navigation')
        # Source/descriptor coverage in representative native variants. No generic fake plot on sparse data.
        for scope,depth,count in [('acct','brief',8),('multi','full',20),('multi','brief',9),('terr','full',19),('terr','brief',9)]:
            seq=deck(p,scope,depth);need(len(seq)==count,scope+'/'+depth+': count');m={'scope':scope,'depth':depth,'slides':[]}
            for sid in (['ch-fin','ch-ib','ch-svc'] if depth=='brief' else ['fleet','lc','cp','rn','svc']):
                if not go(p,sid,100):continue
                d=p.evaluate('()=>({count:__pht3.targets().length,invalid:__pht3.targets().filter(n=>!__pht3.describe(n)).length})');m['slides'].append({'id':sid,**d});need(d['count']>0 and d['invalid']==0,scope+'/'+depth+'/'+sid+': descriptors')
            r['modes'].append(m)
        deck(p);go(p,'pr',100);p.evaluate('()=>PRS.root.requestFullscreen()');p.wait_for_timeout(180);p.locator('#prs-canvas .prs-slide:not(.prs-leave) .dk2-tile').nth(2).focus();p.wait_for_timeout(40)
        need(p.evaluate('document.fullscreenElement.contains(document.querySelector("#pht3-tooltip")) && __pht3.state().open'),'fullscreen portal')
        p.evaluate('()=>document.exitFullscreen()');p.wait_for_timeout(80);p.set_viewport_size({'width':390,'height':800});p.wait_for_timeout(300)
        p.evaluate('()=>PRS.root.focus()');p.locator('#prs-canvas .prs-slide:not(.prs-leave) .dk2-tile').nth(2).focus();p.wait_for_timeout(40)
        need(p.evaluate('()=>{const n=document.querySelector("#pht3-tooltip"),b=n.getBoundingClientRect();return !n.hidden&&b.width<=311&&b.x>=15&&b.right<=innerWidth-15&&b.bottom<=innerHeight-15}'),'narrow compact bounds')
        r['errors']=errs;ctx.close();b.close()
    if paths:
        from PIL import Image,ImageDraw
        w,h=680,640;sheet=Image.new('RGB',(w*3,h*2),'#eef2f5');d=ImageDraw.Draw(sheet)
        for i,(sid,f) in enumerate(paths):
            im=Image.open(f).convert('RGB');im.thumbnail((w-40,h-70));x=(i%3)*w;y=(i//3)*h;sheet.paste(im,(x+20,y+50));d.text((x+20,y+15),sid+' · compact native detail',fill='#121317')
        sheet.save(HERE/'out/shots/present-compact-data-tooltips.png')
    (HERE/'qa-evidence/compact-tooltips.json').write_text(json.dumps(r,indent=2));print('errors',r['errors'],'findings',r['findings'])
    if r['errors'] or r['findings']:raise SystemExit(1)
if __name__=='__main__':run('--shots' in sys.argv)
