#!/usr/bin/env python3
"""Finite, visible data-mark builds in the six native P-002 decks; not account/device/FPS certification."""
from pathlib import Path
import json,sys,shutil
from playwright.sync_api import sync_playwright
from present_workflow import digests
from preview_clv_layout import open_page,deck,SCAN
HERE=Path(__file__).resolve().parent
IDS=['bk','rn','ltv','pipe','pr','wl','fleet','lc','cp','svc']
REC=r'''()=>{const s=document.querySelector('#prs-canvas .prs-slide:not(.prs-leave):not(.dk2-out)'),A=s?s.getAnimations({subtree:true}):[];return {id:s&&s.dataset.dk2,stats:__dk2.marks(),jobs:__dk2.jobs(),outs:__dk2.outs(),builds:A.filter(a=>a.effect&&a.effect.target&&a.effect.target.dataset.dk2MotionMark).map(a=>({kind:a.effect.target.dataset.dk2MotionMark,target:a.effect.target.tagName,progress:a.effect.getComputedTiming().progress,transform:getComputedStyle(a.effect.target).transform})),planes:s?s.querySelectorAll('.dk2-mark-fill').length:0,quantFills:s?s.querySelectorAll('.iz3-quant-row > span > i > .dk2-mark-fill').length:0,ex3Low:s?s.querySelectorAll('.ex3-panel [data-dk2-motion-mark],.ex3-panel .dk2-mark-fill').length:0,text:s&&s.innerText};}'''
def run(shots=False):
    out={'dev':digests(HERE/'out/present-dev.html'),'prod':digests(HERE/'out/present-prod.html'),'marks':[],'modes':[],'errors':[],'findings':[],'skipped':['70-account sweep','full-role matrix','real-device/FPS certification','Reliability content edits']}
    need=lambda ok,msg:out['findings'].append(msg) if not ok else None
    with sync_playwright() as pw:
        b=pw.chromium.launch();ctx,p,errs=open_page(b,reduced=False,dsf=2 if shots else 1);deck(p)
        for sid in IDS:
            i=p.evaluate('id=>PRS.seq.findIndex(d=>d.ex.id===id)',sid);p.evaluate('i=>prsShow(i,1)',i);p.wait_for_timeout(450);r=p.evaluate(REC)
            need(r['stats']['slide']==sid and r['stats']['marks']>0,sid+': no data-mark animation')
            need(r['stats']['marks']<=120 and r['stats']['end']<=1600,sid+': unbounded data build')
            if sid in ['fleet','lc','cp']:need(r['quantFills']>0 or (sid!='fleet' and r['ex3Low']>0),sid+': decorative breakdown fills were incorrectly excluded')
            # Entering from the cover adds the cover's 100 ms exit to every mark delay; sample once more before calling it a snap.
            if not any(x['progress'] is not None and 0<x['progress']<1 for x in r['builds']) and r['builds']:p.wait_for_timeout(150);r['builds']=p.evaluate(REC)['builds'];r['sampledAt']=600
            need(any(x['progress'] is not None and 0<x['progress']<1 for x in r['builds']),sid+': no progressing mark at450ms')
            p.wait_for_function('__dk2.jobs()===0 && __dk2.outs()===0',timeout=12000);p.wait_for_timeout(30);end=p.evaluate(REC)
            need(end['planes']==0 and not end['builds'],sid+': mark cleanup')
            need(r['text']==end['text'],sid+': labels/values changed during mark build')
            need(not p.evaluate(SCAN),sid+': invalid values')
            r['end']={k:end[k] for k in ['planes','jobs','outs']};out['marks'].append(r)
        # Actual intermediate paint frames, no locator stability wait that would hide the build.
        if shots:
            i=p.evaluate('PRS.seq.findIndex(d=>d.ex.id==="cp")');p.evaluate('i=>prsShow(i,1)',i);p.wait_for_function('__dk2.jobs()===0');box=p.locator('.dk2-box').bounding_box()
            p.evaluate('__dk2.replay()');frames=[];at=0
            for ms in [400,1050,1600]:
                p.wait_for_timeout(ms-at);at=ms;f=HERE/('out/shots/present-mark-build-'+str(ms)+'ms-2x.png');p.screenshot(path=str(f),clip=box);frames.append(f)
            from PIL import Image,ImageDraw
            w,h=1280,760;sheet=Image.new('RGB',(w*3,h+38),'#eef0f3');d=ImageDraw.Draw(sheet)
            for j,(f,ms) in enumerate(zip(frames,[400,1050,1600])):
                im=Image.open(f).convert('RGB');im.thumbnail((w,h));sheet.paste(im,(w*j,38));d.text((w*j+16,10),str(ms)+' ms',fill='#121317')
            sheet.save(HERE/'out/shots/present-data-mark-motion-2x.png')
        for scope,depth,n in [('acct','full',19),('acct','brief',8),('multi','full',20),('multi','brief',9),('terr','full',19),('terr','brief',9)]:
            seq=deck(p,scope,depth);need(len(seq)==n,scope+'/'+depth+': count');m={'scope':scope,'depth':depth,'slides':[]}
            for i,sid in enumerate(seq):
                p.evaluate('i=>prsShow(i,1)',i);p.wait_for_function('__dk2.jobs()===0 && __dk2.outs()===0',timeout=12000);p.wait_for_timeout(25)
                a=p.evaluate(REC);need(a['planes']==0 and not a['builds'] and not p.evaluate(SCAN),scope+'/'+depth+'/'+sid+': stale mark/values')
                p.evaluate('__dk2.replay()');p.wait_for_function('__dk2.jobs()===0 && __dk2.outs()===0',timeout=12000);p.wait_for_timeout(25);a=p.evaluate(REC)
                need(a['planes']==0 and not a['builds'],scope+'/'+depth+'/'+sid+': Replay cleanup');m['slides'].append({'id':sid,'stats':a['stats'],'jobs':a['jobs'],'planes':a['planes']})
            out['modes'].append(m);print('Completed',scope,depth,len(seq),flush=True)
        deck(p);p.evaluate('prsShow(PRS.seq.findIndex(d=>d.ex.id==="cp"),1)');p.wait_for_timeout(320);p.evaluate('__dk2.finish()')
        need(p.evaluate('document.querySelectorAll("#prs-canvas .dk2-mark-fill,[data-dk2-motion-mark]").length===0 && __dk2.jobs()===0'),'cancel cleanup')
        p.evaluate('()=>{for(let i=0;i<7;i++)prsShow(Math.min(PRS.seq.length-1,PRS.idx+1),1);}');p.wait_for_function('__dk2.jobs()===0 && __dk2.outs()===0',timeout=12000)
        need(p.evaluate('document.querySelectorAll("#prs-canvas .dk2-mark-fill,[data-dk2-motion-mark]").length===0'),'rapid cleanup')
        p.emulate_media(reduced_motion='reduce');p.evaluate('__dk2.replay()')
        need(p.evaluate('__dk2.jobs()===0 && document.querySelectorAll("#prs-canvas .dk2-mark-fill").length===0'),'reduced mark motion')
        out['errors']=errs;ctx.close();b.close()
    out['instances']=sum(len(m['slides']) for m in out['modes']);target=HERE/'qa-evidence/mark-motion.json';target.write_text(json.dumps(out,indent=2))
    print('instances',out['instances'],'errors',out['errors'],'findings',out['findings']);print(target)
    if out['errors'] or out['findings']:raise SystemExit(1)
if __name__=='__main__':run('--shots' in sys.argv)
