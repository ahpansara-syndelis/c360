import json, time
from playwright.sync_api import sync_playwright
DEV='/home/claude/handoff/x/present-personal-handoff-20261211/out/present-dev.html'
OUT='/home/claude/pdfwork/out/ui'
import os; os.makedirs(OUT, exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(); c=b.new_context(viewport={'width':1600,'height':960}, device_scale_factor=1); q=c.new_page(); errs=[]
    q.on('pageerror',lambda e: errs.append(str(e)))
    q.goto('file://'+DEV+'#a/P-002')
    q.wait_for_function('!!window.__pht3 && PRS.M && PRS.mode==="flow" && window.__pcfgReady',timeout=120000); q.wait_for_timeout(2500)
    q.wait_for_selector('#sth-pdf', timeout=20000)
    bx=q.locator('#sth-now').bounding_box(); q.screenshot(path=OUT+'/1-home-button.png', clip={'x':max(0,bx['x']-420),'y':max(0,bx['y']-260),'width':900,'height':380})
    q.click('#sth-pdf'); q.wait_for_selector('#pdfb', state='visible'); q.wait_for_timeout(300)
    q.screenshot(path=OUT+'/2-studio-empty.png')
    q.click('#pdfb .op[data-v="brief"]'); q.click('#pdfb .go')
    q.wait_for_function('document.querySelector("#pdfb .pb").style.visibility!=="hidden" && document.querySelector("#pdfb .em").style.display==="none"', timeout=120000); q.wait_for_timeout(600)
    print('acct brief:', q.inner_text('#pdfb .pb .info'))
    q.screenshot(path=OUT+'/3-studio-brief.png')
    q.click('#pdfb .op[data-v="terr"]'); q.wait_for_timeout(150); q.click('#pdfb .op[data-v="one"]'); q.wait_for_timeout(100)
    q.screenshot(path=OUT+'/4-studio-terr-setup.png')
    q.click('#pdfb .go')
    q.wait_for_function('document.querySelector("#pdfb .em").style.display==="none" && !document.querySelector("#pdfb .go").disabled', timeout=180000); q.wait_for_timeout(600)
    print('terr one + accounts:', q.inner_text('#pdfb .pb .info'))
    q.screenshot(path=OUT+'/5-studio-terr.png')
    q.keyboard.press('Escape'); q.wait_for_timeout(600)
    q.wait_for_timeout(400)
    print('closed:', q.evaluate('(()=>{const r=document.getElementById("pdfb"); return r? getComputedStyle(r).display : "removed"})()'), '| mode', q.evaluate('PRS.mode'), '| step', q.evaluate('PRS.step'), '| scope', q.evaluate('JSON.stringify(PRS.scope)'), '| M', q.evaluate('PRS.M&&PRS.M.A'), '| home button', q.evaluate('!!document.getElementById("sth-pdf")'))
    # Present still opens and plays
    q.click('#sth-now'); q.wait_for_function('PRS.mode==="stage"', timeout=60000); q.wait_for_timeout(800)
    print('present after pdf: slides', q.evaluate('PRS.seq.length'))
    print('ERRORS', errs[:6])
    b.close()
