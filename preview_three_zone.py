#!/usr/bin/env python3
"""Focused P-002 three-zone exhibit QA; no whole-account/role/performance suite."""
from pathlib import Path
import json,sys
from playwright.sync_api import sync_playwright
from present_workflow import digests
from preview_clv_layout import open_page,deck,go,SCAN
HERE=Path(__file__).resolve().parent
IDS=['bk','rn','ltv','pipe','pr','wl','fleet','lc','cp','svc']
REC=r'''()=>{const s=document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)'),R=s.__dk2||{},box=s.querySelector('.dk2-box'),lead=s.querySelector('.dch-lead'),plot=lead&&lead.querySelector('.dch-chart'),sup=lead&&lead.querySelector('.dch-sups'),kp=s.querySelector('.dk2-tiles,.tlx-row'),low=s.querySelector('.dk2-body>.dk2-chart,.bpx-ev');
 const T=n=>n?n.innerText:null,visible=n=>n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden'&&getComputedStyle(n).display!=='none';
 const g=n=>{if(!n||!box)return null;const b=n.getBoundingClientRect(),B=box.getBoundingClientRect(),k=B.width/1760;return [Math.round((b.left-B.left)/k),Math.round((b.top-B.top)/k),Math.round(b.width/k),Math.round(b.height/k)];};
 const leaves=box?[...box.querySelectorAll('.dk2-body>:not(.dk2-keep) *, .bpx-body>:not(.dk2-keep) *')].filter(n=>visible(n)&&[...n.childNodes].some(c=>c.nodeType===3&&c.textContent.trim())):[];
 const over=leaves.filter(n=>{const c=getComputedStyle(n);return n.textContent.trim()!=='·'&&n.clientWidth>0&&n.scrollWidth>n.clientWidth+2&&(c.overflow==='hidden'||c.textOverflow==='ellipsis');}).map(n=>n.textContent.trim().slice(0,65));
 const bounds=leaves.filter(n=>!(n instanceof SVGElement)&&!n.closest('.dk2-keep')).map(n=>{const r=document.createRange();r.selectNodeContents(n);return {n,b:r.getBoundingClientRect()};}).filter(x=>x.b.width>0&&x.b.height>0);
 const hits=[];for(let i=0;i<bounds.length;i++)for(let j=i+1;j<bounds.length;j++){const a=bounds[i],b=bounds[j];if(a.n.contains(b.n)||b.n.contains(a.n)||a.n.closest('.dk2-big,.crx-rec')&&b.n.closest('.dk2-big,.crx-rec'))continue;let x=Math.min(a.b.right,b.b.right)-Math.max(a.b.left,b.b.left),y=Math.min(a.b.bottom,b.b.bottom)-Math.max(a.b.top,b.b.top);if(x>3&&y>3)hits.push(a.n.textContent.trim().slice(0,35)+' | '+b.n.textContent.trim().slice(0,35));}
 const nums=z=>z?[...z.querySelectorAll('[data-dk2-value]')].filter(visible).map(n=>({label:n.dataset.dk2Name,value:n.dataset.dk2Value})):[];
 return {id:s.dataset.dk2,cls:s.className,record:R,frame:!!box,mesh:!!s.querySelector('.dk2-mesh'),footer:!!s.querySelector('.dk2-ft'),drill:!!s.querySelector('.dk2-drill'),primary:T(s.querySelector('.dk2-bigv,.crx-rec>.crx-v')),summary:T(s.querySelector('.dk2-sub,.bpx-claim')),
 primaryVisual:!!plot&&visible(plot)&&!plot.classList.contains('dch-chart-none')&&!!plot.querySelector('svg,.dch-bd,.dch-trk,[role="img"],[role="group"]'),primaryKind:R.lead&&R.lead.kind,
 supports:sup?[...sup.children].filter(visible).map(n=>T(n)):[],kpis:kp?[...kp.querySelectorAll('.dk2-tile,.tlx-tile')].map(n=>({label:T(n.querySelector('.dk2-tile-t,.tlx-t')),value:T(n.querySelector('.dk2-tile-v,.tlx-v')),context:T(n.querySelector('.dk2-tile-s,.tlx-s'))})):[],
 bottom:low&&visible(low)?T(low):null,bottomKind:R.chart&&R.chart.kind,views:low?low.querySelectorAll(':scope>.dk2-cap,:scope>.ex3-panel,:scope .ex3-ev>.ex3-panel').length:0,headFacts:nums(lead),bottomFacts:nums(low),over,hits:hits.slice(0,12),geometry:{lead:g(lead),tiles:g(kp),bottom:g(low)},text:s.innerText};}'''

def run(shots=False):
    report={'dev':digests(HERE/'out/present-dev.html'),'prod':digests(HERE/'out/present-prod.html'),'slides':[],'modes':[],'findings':[],'errors':[],'skipped':['70-account sweep','full role matrix','CVD certification','real devices','performance certification','protected Reliability/content redesign','all story/cover/divider conversion']}
    need=lambda ok,msg: report['findings'].append(msg) if not ok else None
    paths=[]
    with sync_playwright() as pw:
        b=pw.chromium.launch();ctx,p,errs=open_page(b,reduced=True,dsf=2 if shots else 1)
        ids=deck(p);need(len(ids)==19 and 'health' in ids,'default leadership/account deck')
        for sid in IDS:
            need(go(p,sid,100),sid+': missing from full deck');r=p.evaluate(REC);report['slides'].append(r)
            need(r['frame'] and r['mesh'] and r['footer'] and r['drill'],sid+': master frame/tools missing')
            need(r['primaryVisual'],sid+': REQUIRED primary visual missing')
            need(1<=len(r['supports'])<=2,sid+': requires1–2 supports, got '+str(r['supports']))
            need(4<=len(r['kpis'])<=6,sid+': full native secondary KPI count '+str(len(r['kpis'])))
            need(bool(r['bottom']),sid+': further breakdown missing')
            if sid!='bk':need(1<=r['views']<=2,sid+': lower views '+str(r['views']))
            need(r['primaryKind']!=r['bottomKind'] or sid=='bk',sid+': same chart kind above and below')
            need(not r['over'],sid+': clipped text '+str(r['over']))
            need(not r['hits'],sid+': text collisions '+str(r['hits']))
            need(not p.evaluate(SCAN),sid+': invalid text/attrs')
            if sid in ['bk','rn','lc']:
                labels=p.evaluate('()=>[...document.querySelectorAll("#prs-canvas .dch-chart g.dk2-b, #prs-canvas .dch-chart g.ex3-slot:has(g.ex3-col)")].map(g=>{const n=g.querySelector(".dk2-ro,.ex3-v");return {text:n&&n.textContent,visible:!!n&&getComputedStyle(n).visibility!=="hidden"&&getComputedStyle(n).opacity!=="0"};})')   # ex3 pilots: every drawn column carries its value
                need(bool(labels) and all(x['text'] and x['visible'] for x in labels),sid+': missing visible quarter values')
            if sid=='ltv':
                vals=p.evaluate('[...document.querySelectorAll("#prs-canvas .dk2-chart > .clvx-v")].map(n=>n.textContent)')
                need(len(vals)==6 and vals[0]=='$1.22B' and vals[-1]=='$550.5M','CLV bridge endpoint labels '+str(vals))
            if sid=='svc':need(p.evaluate('document.querySelectorAll("#prs-canvas .dk2-chart table thead th").length===5'),'Service category table hierarchy')
            if sid=='pr':need(p.evaluate('(document.querySelector("#prs-canvas .dk2-period")||{}).textContent.startsWith("All-record KPIs")'),'Pricing all-record KPI heading')
            if r['record'].get('kpiCoverage',{}).get('available'):report.setdefault('kpiSources',{})[sid]=r['record']['kpiCoverage']
            if shots and r['frame']:
                path=HERE/('out/shots/present-three-zone-'+sid+'-2x.png');p.locator('.dk2-box').screenshot(path=str(path));paths.append((sid,path))
        for scope,depth,n in [('acct','brief',8),('multi','full',20),('multi','brief',9),('terr','full',19),('terr','brief',9)]:
            seq=deck(p,scope,depth);need(len(seq)==n,scope+'/'+depth+': count')
            m={'scope':scope,'depth':depth,'count':len(seq),'slides':[]}
            picks=['ch-fin','ch-deals','ch-ib','ch-svc'] if depth=='brief' else ['fleet','lc','cp','rn','svc']
            for sid in picks:
                if not go(p,sid,100):continue
                r=p.evaluate(REC);m['slides'].append(r);need(r['frame'] and r['footer'],scope+'/'+depth+'/'+sid+': frame')
                need(not p.evaluate(SCAN),scope+'/'+depth+'/'+sid+': invalid text')
                # Native sparse aggregate no-record exceptions are recorded, not fabricated into a chart.
                if r['record'].get('big') and not r['primaryVisual']:m.setdefault('nativeExceptions',[]).append(sid)
            report['modes'].append(m)
        p.emulate_media(reduced_motion='no-preference');deck(p);go(p,'fleet');p.evaluate('()=>{prsShow(PRS.idx+1,1);prsShow(PRS.idx+1,1);prsShow(PRS.idx-1,-1);}');p.wait_for_timeout(1800)
        need(p.evaluate('__dk2.jobs()===0 && __dk2.outs()===0'),'rapid navigation stuck')
        p.evaluate('__dk2.replay()');p.wait_for_timeout(1800);need(p.evaluate('__dk2.jobs()===0'),'Replay stuck')
        report['errors']=errs;ctx.close();b.close()
    if paths:
        from PIL import Image,ImageDraw
        for name,sids in [('install',['fleet','lc','cp','ltv','bk','svc']),('finance-deals',['rn','pipe','pr','wl'])]:
            picks=[(s,p) for s,p in paths if s in sids];w,h=1440,850;rows=(len(picks)+1)//2;sheet=Image.new('RGB',(w*2,(h+40)*rows),'#eef0f3');d=ImageDraw.Draw(sheet)
            for i,(sid,path) in enumerate(picks):
                im=Image.open(path).convert('RGB');im.thumbnail((w,h));x=(i%2)*w;y=(i//2)*(h+40);sheet.paste(im,(x,y+40));d.text((x+16,y+10),sid,fill='#121317')
            sheet.save(HERE/('out/shots/present-three-zone-'+name+'-2x.png'))
    target=HERE/'qa-evidence/three-zone.json';target.write_text(json.dumps(report,indent=2))
    for s in report['slides']:print(json.dumps({'id':s['id'],'primary':s['primary'],'visual':s['primaryKind'],'supports':len(s['supports']),'kpis':[(k['label'],k['value']) for k in s['kpis']],'bottom':s['bottomKind'],'views':s['views']},ensure_ascii=False))
    print('errors',report['errors'],'findings',report['findings']);print('QA',target)
    if report['errors'] or report['findings']:raise SystemExit(1)
if __name__=='__main__':run('--shots' in sys.argv)
