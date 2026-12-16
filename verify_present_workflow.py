#!/usr/bin/env python3
"""Packaging/regression smoke check. Historical full-phase evidence is not re-run here."""
import argparse
import hashlib
from playwright.sync_api import sync_playwright
from present_workflow import ROOT, OUT, STATE, digests, read_json, source_hashes, utc, write_json

MODES=[('acct','full',19),('acct','brief',9),('multi','full',19),('multi','brief',9),('terr','full',18),('terr','brief',9)]
# DEV role-demo override (prototype only, not product RBAC): when the page carries __pwlc.demoAccess with the Sales · District
# manager locks pr + rel, that profile's decks drop Pricing and Reliability. PROD keeps the product baseline above (19/9/19/9/18/9).
DEMO_MODES=[('acct','full',17),('acct','brief',9),('multi','full',17),('multi','brief',9),('terr','full',16),('terr','brief',9)]
# DEV finalization (2026-12-09, pending promotion): a page carrying __pfin.removed with 'since' drops What moved from the single-account
# decks (full 17->16, brief 9->8); portfolio and territory decks never held it. Pages without the flag (current PROD) keep the counts above.
FINAL_DEMO_MODES=[('acct','full',16),('acct','brief',8),('multi','full',17),('multi','brief',9),('terr','full',16),('terr','brief',9)]
# The requested Self/Sales leadership default includes native Health on new internal account reviews.
LEADERSHIP_MODES=[('acct','full',19),('acct','brief',8),('multi','full',20),('multi','brief',9),('terr','full',19),('terr','brief',9)]
# DEV 2026-12-13 (multi-account and territory decks on the uniform slide): a page carrying __pfxBoot plays Overview and Account health
# in place of the two older portfolio slides (Where the book sits, What needs a look), so each aggregate deck is one slide shorter.
PFX_LEADERSHIP_MODES=[('acct','full',19),('acct','brief',8),('multi','full',19),('multi','brief',8),('terr','full',18),('terr','brief',8)]


def main():
    parser=argparse.ArgumentParser();parser.add_argument('--prod',action='store_true');args=parser.parse_args()
    target=OUT/('present-prod.html' if args.prod else 'present-dev.html')
    report={'schema':1,'checked_at':utc(),'target':str(target.relative_to(ROOT)),**digests(target),'findings':[],'errors':[],
            'scope':'Packaging/offline and representative interaction smoke; not a fresh full account/role/performance suite.'}
    manifest=read_json(ROOT/'presentation-src/manifest.json');report['source_sha256']=source_hashes(manifest)
    page=target.read_text();import re
    app=re.search(r'<script[^>]*id="c360app"[^>]*>(.*?)</script>',page,re.S).group(1)
    assert hashlib.sha256(app.encode()).hexdigest()==manifest['native_app_sha256'],'Host app changed.'
    with sync_playwright() as pw:
        b=pw.chromium.launch()
        c=b.new_context(viewport={'width':1440,'height':1000},offline=True)
        p=c.new_page();p.on('pageerror',lambda e:report['errors'].append(str(e)))
        p.goto(target.as_uri())
        p.wait_for_function('window.__pwlcInstalled&&PRS.M&&!!document.querySelector(".pwlc-health")',timeout=120000)
        p.wait_for_timeout(1600)
        report['offline']=p.evaluate('()=>({embedded:window.__presentEmbeddedWorkbook,account:PRS.M.A,score:PRS.M.health.score,health:document.querySelector(".pwlc-health").dataset.healthScore,step:PRS.step,plates:[...document.querySelectorAll(".pwlc-pl")].map(n=>n.textContent),meshVersion:__pbm.version})')
        assert report['offline']['embedded'] and report['offline']['score']==55 and report['offline']['health']=='55' and report['offline']['step']=='welcome'
        datahash=p.evaluate('async()=>{const a=await (await fetch("c360-registers.xlsx")).arrayBuffer();return [...new Uint8Array(await crypto.subtle.digest("SHA-256",a))].map(x=>x.toString(16).padStart(2,"0")).join("");}')
        assert datahash==digests(ROOT/'presentation-src/assets/c360-registers.xlsx')['sha256'];report['embedded_workbook_sha256']=datahash
        demo=p.evaluate('()=>{const d=window.__pwlc&&__pwlc.demoAccess;return d&&PRS.role==="sales.dm"&&d.locks&&d.locks["sales.dm"]?{role:PRS.role,locks:d.locks["sales.dm"],kind:d.kind}:null}')
        fin=p.evaluate('()=>window.__pfin?{removed:__pfin.removed,palette:__pfin.palette,operator:__pfin.operator}:null');report['finalization']=fin
        report['demo_access']=demo;expected=DEMO_MODES if demo and sorted(demo['locks'])==['pr','rel'] else MODES
        if expected is DEMO_MODES and fin and 'since' in (fin.get('removed') or []): expected=FINAL_DEMO_MODES
        leadership=p.evaluate('()=>!!window.__selfPresent&&PRS.role==="sales.ld"')
        if leadership: expected=PFX_LEADERSHIP_MODES if p.evaluate('()=>!!window.__pfxBoot') else LEADERSHIP_MODES
        report['expected_counts']='self-sales-leadership' if leadership else 'dev-role-demo-finalized' if expected is FINAL_DEMO_MODES else 'dev-role-demo' if expected is DEMO_MODES else 'product-baseline'
        report['profile']=p.evaluate('()=>({role:PRS.role,self:prsUser().src,health:PRS.extra.has("health")})')
        if leadership: assert report['profile']['health'],'New leadership review lost Health.'
        report['modes']=[]
        for scope,depth,count in expected:
            p.evaluate('async v=>await __presentAllOpen(...v)',[scope,depth]);p.wait_for_timeout(1800)
            info=p.evaluate('()=>({scope:PRS.scope.kind,depth:PRS.depth,count:PRS.seq.length,master:!!document.querySelector("#prs-canvas .dk2-box"),comments:!!document.getElementById("pcx-panel")})')
            assert info=={'scope':scope,'depth':depth,'count':count,'master':True,'comments':True},info
            if fin: assert not p.evaluate('PRS.seq.some(d=>d.ex.id==="since")'),'since played'
            report['modes'].append(info)
        p.evaluate('async()=>await __presentAllOpen("acct","full")');p.wait_for_timeout(1800)
        p.evaluate('()=>{const i=PRS.seq.findIndex(x=>x.ex.id==="bk");prsShow(i,1);}')
        p.wait_for_timeout(1800);p.evaluate('__dk2.replay()')
        p.wait_for_function('__dk2.jobs()===0&&document.querySelectorAll("#prs-canvas .prs-slide").length===1',timeout=6000)
        assert p.evaluate('__pcx.parts().length>0&&__pcx.nums().length>0');report['collaboration_targets']=True
        # The review does not pretend these mock role gates are server security.
        report['role_smoke']=p.evaluate('()=>{const old=PRS.role;try{PRS.role="tech.mgr";const t=__pwlc.read(prsAreas().find(c=>c.k==="fin"),PRS.M);PRS.role="fin.an";const f=__pwlc.read(prsAreas().find(c=>c.k==="ib"),PRS.M);return {technicalFinance:t,financeInstallBase:f};}finally{PRS.role=old;}}')
        assert report['role_smoke']['technicalFinance']['id']=='rn' and report['role_smoke']['financeInstallBase']['st']=='locked'
        c.close()
        c=b.new_context(viewport={'width':390,'height':800},offline=True,reduced_motion='reduce');p=c.new_page()
        p.on('pageerror',lambda e:report['errors'].append(str(e)));p.goto(target.as_uri()+'?quick#a/P-002')
        p.wait_for_function('window.__pwlcInstalled&&!!document.querySelector(".pwlc-health")',timeout=120000);p.wait_for_timeout(200)
        assert not p.evaluate('document.documentElement.scrollWidth>innerWidth+1');report['mobile_welcome']=True
        p.wait_for_function('typeof window.__presentAllOpen==="function"',timeout=60000)
        p.evaluate('async()=>await __presentAllOpen("acct","full")');p.wait_for_timeout(100);p.evaluate('__dk2.replay()')
        assert p.evaluate('__dk2.jobs()===0');report['reduced_motion']=True;c.close();b.close()
    assert not report['errors'],report['errors']
    name='workflow-prod.json' if args.prod else 'workflow-latest.json'
    write_json(ROOT/'qa-evidence'/name,report)
    print('PASS',report['target'],'offline file://, workbook parity, six modes, mesh/targets, narrow welcome, reduced motion;',report['md5'])

if __name__=='__main__':main()
