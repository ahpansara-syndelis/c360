#!/usr/bin/env python3
"""Controlled WAAPI timeline samples, not FPS claims or wall-clock screenshot labels."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
from preview_clv_layout import open_page,deck,go
from present_workflow import digests
HERE=Path(__file__).resolve().parent
TIMES=[450,650,1150]
SET=r'''ms=>{for(const a of window.__captureAnims){a.pause();a.currentTime=ms;}return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));}'''
READ=r'''()=>{const s=document.querySelector('#prs-canvas .prs-slide:not(.prs-leave):not(.dk2-out)'),rect=n=>{const r=n.getBoundingClientRect();return {w:r.width,h:r.height};};
return {id:s.dataset.dk2,outgoing:[...document.querySelectorAll('#prs-canvas .dk2-out')].map(o=>{const n=o.querySelector('.dk2-body,.bpx-body,.dk2-relbody');return {id:o.dataset.dk2,opacity:n?+getComputedStyle(n).opacity:0};}),bars:[...s.querySelectorAll('.iz3-quant-row > span > i > .dk2-mark-fill,.ex3-meter > i > .dk2-mark-fill')].map(n=>({transform:getComputedStyle(n).transform,parent:rect(n.parentElement),paint:rect(n)})),lines:[...s.querySelectorAll('line.ddl-stem')].map(n=>({length:n.getTotalLength(),dash:getComputedStyle(n).strokeDasharray,offset:getComputedStyle(n).strokeDashoffset})),dots:[...s.querySelectorAll('circle.ddl-seg')].map(n=>({transform:getComputedStyle(n).transform,opacity:getComputedStyle(n).opacity,r:n.getAttribute('r')}))};}'''
report={'dev':digests(HERE/'out/present-dev.html'),'kind':'controlled-native-animation-timeline-samples','times_ms':TIMES,'samples':[],'findings':[]}
paths=[]
with sync_playwright() as pw:
    b=pw.chromium.launch();ctx,p,errs=open_page(b,reduced=False,dsf=2);deck(p)
    for sid in ['cp','pr']:
        go(p,'fleet',1800);box=p.locator('.dk2-box').bounding_box()
        p.evaluate('id=>{prsShow(PRS.seq.findIndex(d=>d.ex.id===id),1);window.__captureAnims=document.getElementById("prs-canvas").getAnimations({subtree:true});for(const a of __captureAnims){a.pause();a.currentTime=0;}}',sid)
        for ms in TIMES:
            p.evaluate(SET,ms);sample=p.evaluate(READ);sample['ms']=ms;report['samples'].append(sample)
            if any(o['opacity']>.01 for o in sample['outgoing']): report['findings'].append(sid+': outgoing content visible at controlled '+str(ms)+'ms')
            path=HERE/('out/shots/present-controlled-synced-'+sid+'-'+str(ms)+'ms-2x.png');p.screenshot(path=str(path),clip=box);paths.append((sid,ms,path))
        p.evaluate('__dk2.finish()')
        # Independently check actual unpaused navigation; the outgoing180ms exit must be gone by450ms.
        go(p,'fleet',1800);p.evaluate('id=>prsShow(PRS.seq.findIndex(d=>d.ex.id===id),1)',sid);p.wait_for_timeout(450)
        live=p.evaluate(READ);live['sample_type']='unpaused wall-clock450ms check';report.setdefault('live_checks',[]).append(live)
        if any(o['opacity']>.01 for o in live['outgoing']): report['findings'].append(sid+': actual outgoing content remains at450ms')
        p.wait_for_function('__dk2.jobs()===0 && __dk2.outs()===0',timeout=12000)
    report['errors']=errs;ctx.close();b.close()
from PIL import Image,ImageDraw
w,h=1280,760;sheet=Image.new('RGB',(w*3,(h+42)*2),'#eef0f3');d=ImageDraw.Draw(sheet)
for i,(sid,ms,path) in enumerate(paths):
    im=Image.open(path).convert('RGB');im.thumbnail((w,h));x=(i%3)*w;y=(i//3)*(h+42);sheet.paste(im,(x,y+42));d.text((x+16,y+12),sid+' · controlled '+str(ms)+' ms',fill='#121317')
sheet.save(HERE/'out/shots/present-data-mark-controlled-synced.png')
cp=[s for s in report['samples'] if s['id']=='cp'];pr=[s for s in report['samples'] if s['id']=='pr']
if not cp or not cp[0]['bars'] or not (cp[0]['bars'][0]['paint']['w'] < cp[1]['bars'][0]['paint']['w'] < cp[2]['bars'][0]['paint']['w']): report['findings'].append('Capacity fill progression not established')
if not pr or not pr[0]['lines'] or not (float(pr[0]['lines'][0]['offset'].replace('px','')) > float(pr[1]['lines'][0]['offset'].replace('px','')) >= float(pr[2]['lines'][0]['offset'].replace('px',''))):report['findings'].append('Comparison line progression not established')
if not pr or not pr[0]['dots'] or pr[0]['dots']==pr[2]['dots']:report['findings'].append('Data dot progression not established')
(HERE/'qa-evidence/controlled-mark-frames-synced.json').write_text(json.dumps(report,indent=2))
print('errors',report['errors'],'findings',report['findings'])
for s in report['samples']:print(s['id'],s['ms'],'firstbar',s['bars'][:1],'firstline',s['lines'][:1],'firstdot',s['dots'][:1])
if report['errors'] or report['findings']:raise SystemExit(1)
