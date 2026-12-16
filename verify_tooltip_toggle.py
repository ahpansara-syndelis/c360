#!/usr/bin/env python3
"""Default-Off native bottom Tooltips switch, stage/fullscreen/reopen; no full suite."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
from present_workflow import digests
from preview_clv_layout import open_page,deck,go
HERE=Path(__file__).resolve().parent
q={'findings':[],'errors':[],'checks':{},'dev':digests(HERE/'out/present-dev.html')}
need=lambda ok,msg:q['findings'].append(msg) if not ok else None
with sync_playwright() as pw:
 b=pw.chromium.launch();c,p,e=open_page(b,reduced=True);p.wait_for_function('!!window.__pht3');deck(p);go(p,'bk',100)
 switch=p.locator('#pht3-toggle');need(switch.count()==1 and switch.get_attribute('aria-pressed')=='false','bottom switch defaultOff')
 q['checks']['default']=p.evaluate('({enabled:__pht3.enabled(),text:document.getElementById("pht3-toggle").textContent})')
 n=p.locator('#prs-canvas .prs-slide:not(.prs-leave) .bpx-ev .ex3-ev g.ex3-row').first
 if not n.count():n=p.locator('#prs-canvas .prs-slide:not(.prs-leave) .bpx-ev .prs-bp').first
 n.hover();p.wait_for_timeout(300);need(p.evaluate('!__pht3.state().open'),'hover whileOff')
 need(n.get_attribute('title') is None,'native data title leaks whileOff')
 n.focus();p.wait_for_timeout(40);need(p.evaluate('!__pht3.state().open'),'focus whileOff')
 switch.click();need(switch.get_attribute('aria-pressed')=='true' and p.evaluate('__pht3.enabled()'),'switchOn')
 n.hover();p.wait_for_timeout(220);need(p.evaluate('__pht3.state().open'),'On enables native breakdown tooltip')
 switch.click();need(p.evaluate('!__pht3.enabled() && !__pht3.state().open'),'Off closes active tooltip')
 need(n.get_attribute('title') is None,'native data title restored whileOff')
 switch.click();go(p,'cp',100);need(p.evaluate('__pht3.enabled()') and p.locator('#pht3-toggle').get_attribute('aria-pressed')=='true','On survives navigation')
 p.locator('#prs-canvas .prs-slide:not(.prs-leave) .dk2-tile').first.hover();p.wait_for_timeout(220);need(p.evaluate('__pht3.state().open'),'On native KPI')
 p.evaluate('()=>PRS.root.requestFullscreen()');p.wait_for_timeout(180)
 need(p.evaluate('document.fullscreenElement.contains(document.getElementById("pht3-toggle"))') and p.locator('#pht3-toggle').is_visible(),'fullscreen bottom switch')
 p.locator('#pht3-toggle').click();need(p.evaluate('!__pht3.enabled() && !__pht3.state().open'),'fullscreenOff')
 p.evaluate('()=>document.exitFullscreen()');p.wait_for_timeout(80)
 p.locator('#pht3-toggle').focus();p.keyboard.press('Space');need(p.evaluate('__pht3.enabled()'),'keyboard toggle')
 p.evaluate('prsClose();prsOpen()');p.wait_for_timeout(250);need(p.evaluate('!__pht3.enabled()'),'new Present open defaultsOff')
 deck(p);need(p.locator('#pht3-toggle').get_attribute('aria-pressed')=='false','reopened stageOff')
 q['checks']['final']=p.evaluate('__pht3.state()');q['errors']=e;c.close();b.close()
q['prod']=digests(HERE/'out/present-prod.html');(HERE/'qa-evidence/tooltip-toggle.json').write_text(json.dumps(q,indent=2));print('errors',q['errors'],'findings',q['findings'])
if q['errors'] or q['findings']:raise SystemExit(1)
