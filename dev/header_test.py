import json
from playwright.sync_api import sync_playwright
DEV='/home/claude/handoff/x/present-personal-handoff-20261211/out/present-dev.html'
OUT='/home/claude/pdfwork/out/ui'
with sync_playwright() as pw:
    b=pw.chromium.launch(); c=b.new_context(viewport={'width':1600,'height':960}); q=c.new_page(); errs=[]
    q.on('pageerror',lambda e: errs.append(str(e)))
    q.goto('file://'+DEV+'#a/P-002')
    q.wait_for_function('!!window.__pht3 && PRS.M && window.__pcfgReady',timeout=120000); q.wait_for_timeout(1200)
    q.evaluate('prsClose()'); q.wait_for_timeout(600)
    q.wait_for_selector('#pdf-open', timeout=15000)
    info=q.evaluate('''()=>{const a=document.getElementById('prs-open'),b=document.getElementById('pdf-open');return {next:a.nextElementSibling===b, aHidden:a.hidden, bHidden:b.hidden, aBox:a.getBoundingClientRect().toJSON(), bBox:b.getBoundingClientRect().toJSON()}}''')
    print('header:', json.dumps({k:info[k] for k in ('next','aHidden','bHidden')}), 'Present at', [round(info['aBox'][k]) for k in ('x','y','width','height')], 'PDF at', [round(info['bBox'][k]) for k in ('x','y','width','height')])
    x=max(0,info['aBox']['x']-520); y=max(0,info['aBox']['y']-14)
    q.screenshot(path=OUT+'/6-header.png', clip={'x':x,'y':y,'width':min(1600-x,760),'height':64})
    q.screenshot(path=OUT+'/6b-page.png')
    q.click('#pdf-open'); q.wait_for_selector('#pdfb', state='visible'); q.wait_for_timeout(200)
    print('studio scope label:', q.inner_text('#pdfb .op[data-v="acct"] b'))
    q.click('#pdfb .op[data-v="brief"]'); q.click('#pdfb .go')
    q.wait_for_function('document.querySelector("#pdfb .em").style.display==="none" && !document.querySelector("#pdfb .go").disabled', timeout=120000); q.wait_for_timeout(500)
    print('built from header:', q.inner_text('#pdfb .pb .info'), '| Present open after:', q.evaluate('PRS.open'), '| studio inert:', q.evaluate('document.getElementById("pdfb").inert'))
    q.screenshot(path=OUT+'/7-header-build.png')
    q.keyboard.press('Escape'); q.wait_for_timeout(400)
    print('after Escape: studio', q.evaluate('(()=>{const r=document.getElementById("pdfb");return r? (r.classList.contains("off")?"hidden":"shown"):"removed"})()'), '| Present open', q.evaluate('PRS.open'), '| header PDF', q.evaluate('!!document.getElementById("pdf-open")'))
    q.click('#prs-open'); q.wait_for_function('PRS.open && PRS.mode==="flow"', timeout=60000); q.wait_for_timeout(900)
    print('Present opens after:', q.evaluate('PRS.mode'), '| studio-home PDF button', q.evaluate('!!document.getElementById("sth-pdf")'))
    print('ERRORS', errs[:6])
    b.close()
