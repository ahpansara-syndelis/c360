#!/usr/bin/env python3
"""Daylight layout check (mockup-mode check, not the full suite). For every slide of a deck that carries the Daylight layout:
text collisions measured on the text itself (Range extents for HTML, bounding boxes for SVG), anything past the breakup zone's foot
(910) or outside the content width, clipped text, the zone geometry, 8 header quarters / 2 supports / 4-5 KPI figures on
full-account decks, and page errors.

Needs the loopback server: python3 serve_handoff.py (port 8772).
Usage: preview_daylight.py [ACCT ...] [--scope=acct|multi|terr] [--depth=full|brief] [--scope-json='{...}']     default P-002, acct, full

Note (2026-12-13): the first version of this check compared SVG text only; HTML text had no width/height and was skipped, which
is how a wrapped Reliability key and a thin-pipeline repeat went unnoticed. Fixed here; keep the Range-based measure."""
import sys, json
from playwright.sync_api import sync_playwright
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from preview_clv_layout import open_page, deck, go
args = [a for a in sys.argv[1:] if not a.startswith('--')]; accts = args or ['P-002']
scope = next((a.split('=')[1] for a in sys.argv if a.startswith('--scope=')), 'acct'); depth = next((a.split('=')[1] for a in sys.argv if a.startswith('--depth=')), 'full')
SJ = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--scope-json=')), None)   # any scope object, e.g. --scope-json='{"kind":"terr","th":"APJ","rg":null}'
if SJ: scope = json.loads(SJ)['kind']
JS = r'''()=>{const s=document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)'); if(!s.classList.contains('dlx')) return {skip:true};
 const box=s.querySelector('.dk2-box').getBoundingClientRect(), k=1760/box.width, Y=v=>Math.round((v-box.y)*k), Xp=v=>Math.round((v-box.x)*k);
 const ext=n=>{const r=document.createRange(); r.selectNodeContents(n); const rs=[...r.getClientRects()].filter(q=>q.width>0.5&&q.height>0.5); if(!rs.length) return null;
   const x0=Math.min(...rs.map(q=>q.left)),x1=Math.max(...rs.map(q=>q.right)),y0=Math.min(...rs.map(q=>q.top)),y1=Math.max(...rs.map(q=>q.bottom)); return {x:x0,y:y0,w:x1-x0,h:y1-y0};};
 const leaf=n=>[...n.childNodes].some(c=>c.nodeType===3&&c.textContent.trim());
 const T=[...s.querySelectorAll('.dk2-body *, .bpx-body *')].filter(n=>!n.closest('.dk2-keep')&&!n.closest('defs')&&leaf(n)&&n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden'&&getComputedStyle(n).opacity!=='0');
 const R=T.map(n=>{const svg=n instanceof SVGElement; const r=svg?n.getBoundingClientRect():ext(n); return r&&{t:n.textContent.trim().replace(/\s+/g,' ').slice(0,26),x:r.x,y:r.y,w:(r.width==null?r.w:r.width),h:(r.height==null?r.h:r.height),n};}).filter(r=>r&&r.w>0&&r.h>0);
 const hits=[]; for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i],b=R[j]; if(a.n.contains(b.n)||b.n.contains(a.n))continue;
   const ox=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x), oy=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y); if(ox>1.5*box.width/1760&&oy>2.5*box.width/1760) hits.push(a.t+' × '+b.t);}
 const foot=box.y+911/k, past=R.filter(r=>r.y+r.h>foot+1).map(r=>r.t+'@'+Y(r.y+r.h));
 const out=R.filter(r=>r.x<box.x+90/k||r.x+r.w>box.x+1670/k).map(r=>r.t+'@x'+Xp(r.x)+'-'+Xp(r.x+r.w));
 const clip=T.filter(n=>!(n instanceof SVGElement)&&n.scrollWidth>n.clientWidth+1&&getComputedStyle(n).overflow!=='visible').map(n=>n.textContent.trim().slice(0,30)+' ('+n.scrollWidth+'>'+n.clientWidth+')');
 const q=x=>{const n=s.querySelector(x); if(!n) return null; const r=n.getBoundingClientRect(); return [Y(r.y),Math.round(r.height*k)];};
 const marksPast=[...s.querySelectorAll('.dk2-chart *, .bpx-ev *')].filter(n=>!n.closest('.dk2-keep')&&!n.closest('defs')&&!/hit/.test(n.getAttribute('class')||'')&&['rect','path','circle','line','i','div','li','tr'].includes(n.tagName.toLowerCase())&&n.getClientRects().length&&n.getBoundingClientRect().bottom>foot+2&&n.getBoundingClientRect().height<300/k).length;
 const big=s.querySelector('.dch-lead .dk2-bigv, .dch-lead .crx-big'), bw=big?Math.round(ext(big).w*k):0;
 return {hits:hits.slice(0,8), past:past.slice(0,6), marksPast, out:out.slice(0,4), clip:clip.slice(0,6), lead:q('.dch-lead'), tiles:q('.dk2-tiles, .tlx-row'), zone:q('.dk2-body > .dk2-chart, .bpx-body > .bpx-ev'), bigW:bw, slots:s.querySelectorAll('.dch-chart .ex3-slot').length, nt:s.querySelectorAll('.dk2-tile, .tlx-tile').length, sups:s.querySelectorAll('.dch-sups > *').length, pfx:s.classList.contains('pfx-slide'), panels:s.querySelectorAll('.dk2-chart > .ex3-panel, .bpx-ev .ex3-panel, .ax3-ev > .ax3-p').length};}'''
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for acct in accts:
        c, p, e = open_page(b, url='http://127.0.0.1:8772/present-dev.html?quick#a/' + acct, reduced=True)
        if SJ: p.wait_for_function('typeof window.__presentScopeOpen==="function"', timeout=60000); p.evaluate('async v=>await __presentScopeOpen(...v)', [json.loads(SJ), depth]); p.wait_for_function('PRS.mode==="stage"', timeout=30000); p.wait_for_timeout(1200)
        else: deck(p, scope, depth)
        seq = p.evaluate('()=>PRS.seq.map(d=>d.ex&&d.ex.id)'); bad = 0
        for sid in seq:
            go(p, sid, 250); r = p.evaluate(JS)
            if r.get('skip'): continue
            flags = {k: r[k] for k in ('hits', 'past', 'out', 'clip') if r[k]}
            if r['marksPast']: flags['marksPast'] = r['marksPast']
            if r['bigW'] > 352: flags['bigW'] = r['bigW']
            if r['slots'] not in (8,) and (scope == 'acct' or r.get('pfx')): flags['slots'] = r['slots']
            if r['sups'] != 2 and (scope == 'acct' or r.get('pfx')): flags['sups'] = r['sups']
            if not 4 <= r['nt'] <= 5 and (scope == 'acct' or r.get('pfx')): flags['tiles'] = r['nt']
            if r.get('pfx') and not 2 <= r['panels'] <= 3: flags['panels'] = r['panels']
            if flags: bad += 1
            print(acct, sid, 'lead', r['lead'], 'tiles', r['tiles'], 'zone', r['zone'], 'big', r['bigW'], ('!! ' + json.dumps(flags, ensure_ascii=False)[:700]) if flags else 'ok')
        print(acct, 'slides with flags:', bad, 'page errors:', e); c.close()
    b.close()
