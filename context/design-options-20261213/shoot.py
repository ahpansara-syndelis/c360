"""Render the three options (settled) and check them: page errors, text collisions, anything outside the slide. Usage: shoot.py [dsf]"""
import sys, json
from pathlib import Path
from playwright.sync_api import sync_playwright
H = Path(__file__).parent; URL = (H / 'out' / 'Present design options.html').as_uri(); DSF = float(sys.argv[1]) if len(sys.argv) > 1 else 1
CHECK = r'''()=>{const s=document.querySelector('.slide.on'); const out={hits:[],outside:[],tiny:[]};
 const leaf=[...s.querySelectorAll('p,h2,h3,span,b,text')].filter(n=>n.getClientRects().length&&n.textContent.trim()&&![...n.children].some(c=>c.tagName!=='tspan'&&c.textContent.trim()&&c.getClientRects().length&&!['SPAN','B','I'].includes(c.tagName)));
 const R=leaf.map(n=>{let r=n.getBoundingClientRect(); if(!(n instanceof SVGElement)){const g=document.createRange(); g.selectNodeContents(n); r=g.getBoundingClientRect();}return {t:n.textContent.trim().slice(0,26),x:r.x,y:r.y,w:r.width,h:r.height,n};});
 for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i],b=R[j]; if(a.n.contains(b.n)||b.n.contains(a.n))continue;
   const ox=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x), oy=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y); if(ox>2&&oy>3) out.hits.push(a.t+' × '+b.t+' ['+Math.round(ox)+','+Math.round(oy)+']');}
 R.forEach(r=>{ if(r.x<40||r.x+r.w>1720||r.y<20||r.y+r.h>975) out.outside.push(r.t+' @'+[r.x,r.y,r.w,r.h].map(Math.round)); });
 for (const n of s.querySelectorAll('p,span,b')) { if (n.scrollWidth > n.clientWidth + 2 && getComputedStyle(n).display !== 'inline') out.tiny.push('overflow: ' + n.textContent.trim().slice(0, 40)); }
 return out;}'''
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for o in 'ABC':
        pg = b.new_page(viewport={'width': 1760, 'height': 990}, device_scale_factor=DSF); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
        pg.goto(URL + f'?shot={o}&static=1'); pg.wait_for_selector('.slide.on', timeout=15000); pg.wait_for_timeout(500)
        r = pg.evaluate(CHECK); pg.screenshot(path=str(H / 'out' / f'option-{o}.png'))
        print(o, 'errors', errs, '| collisions', r['hits'][:12], '| outside', r['outside'][:6], '|', r['tiny'][:6]); pg.close()
    b.close()
