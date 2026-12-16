#!/usr/bin/env python3
"""Verify initial transfer and current canonical source; optional offline runtime smoke. Never promotes/merges."""
from pathlib import Path
import argparse,json,hashlib,re
from present_workflow import ROOT,OUT,SRC,STATE,read_json,digests,source_hashes,assemble,validate_html

def main():
 p=argparse.ArgumentParser();p.add_argument('--runtime',action='store_true');p.add_argument('--skip-manifest',action='store_true',help='Preparation-only: manifest not finalized yet; report this explicitly.');a=p.parse_args()
 report={'kind':'portable-handoff-verification','root':'self-contained','manifest_skipped':a.skip_manifest,'errors':[]}
 m=read_json(ROOT/'HANDOFF_MANIFEST.json')
 if not a.skip_manifest:
  assert m,'Missing handoff manifest'
  for name,h in m['files'].items():
   f=ROOT/name;assert not f.is_symlink() and f.resolve().is_relative_to(ROOT.resolve()),'Unsafe path '+name
   assert f.is_file() and digests(f)['sha256']==h['sha256'],'Transfer changed/missing '+name
  report['transfer_files']=len(m['files'])
 s=read_json(STATE);manifest=read_json(SRC/'manifest.json')
 assert digests(OUT/'present-dev.html')['sha256']==s['dev']['sha256'],'Generated DEV changed outside builder'
 assert source_hashes(manifest)==s['dev']['source_sha256'],'Current source differs from DEV state'
 assert digests(OUT/'present-prod.html')['sha256']==s['prod']['sha256'],'Frozen PROD changed'
 page,_,fixture=assemble();assert hashlib.sha256(page.encode()).hexdigest()==s['dev']['sha256'],'Canonical build not byte-identical to DEV'
 report['inline_scripts']=validate_html(page);report['fixture']=fixture;report['dev']=digests(OUT/'present-dev.html');report['prod']=digests(OUT/'present-prod.html')
 app=re.search(r'<script[^>]*id="c360app"[^>]*>(.*?)</script>',page,re.S).group(1)
 assert hashlib.sha256(app.encode()).hexdigest()==manifest['native_app_sha256'],'Retained native host changed'
 rid=s['prod']['release_id'];rd=ROOT/'releases'/rid;release=read_json(rd/'release.json');assert release,'Missing frozen release'
 assert release['html']['sha256']==s['prod']['sha256']
 for name,sha in release['files'].items():assert digests(rd/name)['sha256']==sha,'Frozen release changed '+name
 report['release_files']=len(release['files']);report['reference_round5']=digests(ROOT/'references/round5/sentinel-round5.html')['md5']
 assert report['reference_round5']=='fb927a494154ddeac1b7f1a982b0b1c1'
 if a.runtime:
  from playwright.sync_api import sync_playwright
  with sync_playwright() as pw:
   b=pw.chromium.launch();c=b.new_context(viewport={'width':1600,'height':1000},offline=True,reduced_motion='reduce');q=c.new_page();errs=[];q.on('pageerror',lambda e:errs.append(str(e)))
   q.goto((OUT/'present-dev.html').as_uri()+'?quick#a/P-002');q.wait_for_function('!!window.__pht3 && !!window.__selfPresent && PRS.M && PRS.mode==="flow"',timeout=120000)
   report['offline']=q.evaluate('()=>({account:PRS.M.A,health:PRS.M.health.score,role:PRS.role,embedded:!!window.__presentEmbeddedWorkbook,tooltips:__pht3.enabled()})')
   assert report['offline']=={'account':'P-002','health':55,'role':'sales.ld','embedded':True,'tooltips':False},report['offline']
   q.wait_for_function('typeof window.__presentAllOpen==="function" && window.__pcfgReady',timeout=60000);q.wait_for_timeout(500)
   q.evaluate('async()=>await __presentAllOpen("acct","full")');q.wait_for_timeout(250)
   assert q.evaluate('PRS.seq.length===19 && document.getElementById("pht3-toggle").getAttribute("aria-pressed")==="false"')
   q.evaluate('prsShow(PRS.seq.findIndex(d=>d.ex.id==="bk"),1)');q.wait_for_timeout(100)
   n=q.locator('#prs-canvas .prs-slide:not(.prs-leave) .bpx-ev .ex3-ev g.ex3-row').first
   if not n.count():n=q.locator('#prs-canvas .prs-slide:not(.prs-leave) .bpx-ev .prs-bp').first
   n.hover();q.wait_for_timeout(220);assert q.evaluate('!__pht3.state().open')
   q.locator('#pht3-toggle').click();n.hover();q.wait_for_timeout(220);assert q.evaluate('__pht3.state().open')
   q.mouse.move(10,10);q.wait_for_timeout(180);assert q.evaluate('!__pht3.state().open')
   assert not errs,errs;report['runtime']={'offline_file':True,'full_account_slides':19,'tooltips_default_off':True,'enabled_native_breakdown':True,'mouse_exit':True,'page_errors':errs};c.close();b.close()
 print(json.dumps(report,indent=2));print('PASS portable source/build/PROD/reference'+(' and offline runtime' if a.runtime else ''))
if __name__=='__main__':main()
