"""Live checks: operator bar fits, the build animates and settles, hover cards and flow tracing work."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
URL = (Path(__file__).parent / 'out' / 'Present design options.html').as_uri()
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for vw, vh in [(1440, 900), (1920, 1080)]:
        pg = b.new_page(viewport={'width': vw, 'height': vh}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
        pg.goto(URL); pg.wait_for_selector('.slide.on'); pg.wait_for_timeout(3200)
        bar = pg.evaluate('''()=>{const o=document.querySelector('.op'); const kids=[...o.children].filter(n=>n.getClientRects().length); const last=kids[kids.length-1].getBoundingClientRect();
          const f=document.querySelector('#fit').getBoundingClientRect(); return {barOverflow:o.scrollWidth>o.clientWidth, lastRight:Math.round(last.right), fit:[f.x,f.y,f.width,f.height].map(Math.round)};}''')
        print(vw, vh, bar)
        for o in 'ABC':
            pg.click(f'.op .tab[data-o="{o}"]'); seq = []
            for t in (250, 450, 500, 600, 1200):
                pg.wait_for_timeout(t); seq.append(pg.evaluate('''()=>{const s=document.querySelector('.slide.on'); return [s.querySelector('.big .num').textContent, s.getAnimations({subtree:true}).filter(a=>a.playState==='running').length];}'''))
            # hover a quarter with bookings, then leave
            box = pg.evaluate('''()=>{const s=document.querySelector('.slide.on'); const h=s.querySelectorAll('.hc .hit')[6].getBoundingClientRect(); return [h.x+h.width/2,h.y+h.height/2];}''')
            pg.mouse.move(box[0], box[1], steps=4); pg.wait_for_timeout(200); tipt = pg.evaluate("()=>{const t=document.getElementById('tip');return t.classList.contains('on')?t.innerText.replace(/\\s+/g,' '):null;}")
            pg.mouse.move(8, vh - 8); pg.wait_for_timeout(200); off = pg.evaluate("()=>document.getElementById('tip').classList.contains('on')")
            extra = None
            if o == 'C':
                nb = pg.evaluate('''()=>{const n=document.querySelectorAll('.slide.on .fl .node')[2].querySelector('.hit').getBoundingClientRect(); return [n.x+60,n.y+n.height/2];}''')
                pg.mouse.move(nb[0], nb[1], steps=4); pg.wait_for_timeout(250)
                extra = pg.evaluate('''()=>{const f=document.querySelector('.slide.on .fl'); return {dim:f.classList.contains('dim'), on:f.querySelectorAll('.link.on').length, links:f.querySelectorAll('.link').length, chips:f.querySelectorAll('.chipbg').length, tip:document.getElementById('tip').innerText.replace(/\\s+/g,' ')};}''')
                pg.mouse.move(8, vh - 8); pg.wait_for_timeout(200)
            print(' ', o, 'number/running', seq, '| tip', tipt, '| tip after leave', off, '|', extra)
        print('  errors', errs); pg.close()
    b.close()
