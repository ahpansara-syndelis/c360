#!/usr/bin/env python3
"""Tooltip cards hover test (mockup-mode check, 2026-12-13). Hovers the marks of every slide in a deck with Tooltips switched on and
checks each card: it opens, stays inside the stage and the view, stands clear of its mark, points at it, carries content, is not
too tall, and leaves when the pointer does. Prints totals, the kind of visual on each card, and the first problems.

Needs the loopback server: python3 serve_handoff.py (port 8772).
Usage: preview_tooltip_cards.py '<scope-json>' <full|brief> [--w 1600 --h 1000] [--max 40]
  e.g. '{"kind":"acct"}' full   '{"kind":"multi","ids":["P-002","P-008","P-001"]}' full   '{"kind":"terr","th":"APJ"}' brief"""
import sys, json
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(Path(__file__).resolve().parent))
from preview_clv_layout import open_page
a = sys.argv; sj = json.loads(a[1]); depth = a[2]; W = int(a[a.index('--w') + 1]) if '--w' in a else 1600; H = int(a[a.index('--h') + 1]) if '--h' in a else 1000; MAX = int(a[a.index('--max') + 1]) if '--max' in a else 40
LIST = '''(max)=>{const T=__pht3.targets().filter(n=>!n.matches('.dch-chart,.dk2-chart,.bpx-ev,.dk2-hd,.dk2-cv,.dk2-dv,.dk2-relbody')); const out=[]; window.__T=[];
  T.forEach(n=>{const h=n.querySelector(':scope > .ex3-hit')||n; const b=h.getBoundingClientRect(); if(b.width<2||b.height<2)return; let x=b.x+Math.min(b.width/2,220), y=b.y+b.height/2; let u=document.elementFromPoint(x,y);
    if(!(u&&(n.contains(u)||u===n))){ const kids=[n,...n.querySelectorAll('*')]; for(const k of kids){const r=k.getBoundingClientRect(); if(r.width<2||r.height<2)continue; const cx=r.x+r.width/2, cy=r.y+r.height/2, v=document.elementFromPoint(cx,cy); if(v&&(n.contains(v)||v===n)){x=cx;y=cy;u=v;break;}} }
    if(!(u&&(n.contains(u)||u===n)))return; window.__T.push(n); out.push({x,y,r:[b.x,b.y,b.width,b.height]}); });
  if(out.length>max){const step=out.length/max, pick=[]; for(let i=0;i<max;i++)pick.push(Math.floor(i*step)); window.__T=pick.map(i=>window.__T[i]); return {n:T.length, pts:pick.map(i=>out[i])};} return {n:T.length, pts:out}; }'''
CARD = '''(i)=>{const t=document.getElementById('pht3-tooltip'); const n=window.__T[i]; if(!t||t.hidden)return {open:false, name:n.dataset.dk2Name||n.className&&String(n.className.baseVal||n.className).slice(0,30)};
  const own0=document.querySelector('#prs-canvas [aria-describedby~="pht3-tooltip"]')||n; const b=t.getBoundingClientRect(), h=(own0.querySelector(':scope > .ex3-hit')||own0).getBoundingClientRect(), st=document.querySelector('.prs-stage').getBoundingClientRect();
  const hit=!(b.right<=h.left+1||b.left>=h.right-1||b.bottom<=h.top+1||b.top>=h.bottom-1), side=t.dataset.side, c=parseFloat(getComputedStyle(t).getPropertyValue('--pht4-c'))||0;
  const cp=side==='top'||side==='bottom'?b.left+c:b.top+c, lo=side==='top'||side==='bottom'?h.left:h.top, hi=side==='top'||side==='bottom'?h.right:h.bottom;
  const own=__pht3.state().name, viz=t.querySelector('.pht4-viz'); 
  return {open:true, w:Math.round(b.width), h:Math.round(b.height), side, inView:b.left>=0&&b.top>=0&&b.right<=Math.min(innerWidth,st.right)+1&&b.bottom<=innerHeight+1, covers:hit&&Math.min(h.width,h.height)>6, points:cp>=lo-26&&cp<=hi+26, title:!!own, kind:viz?viz.className.replace(/pht4-viz|pht3-plot|pht4-v-/g,'').trim():'text', rows:t.querySelectorAll('.pht3-evidence > div').length, value:!!t.querySelector('.pht3-value'), tall:b.height>431,
    sameTarget:t.getAttribute('aria-hidden')==='false'}; }'''
with sync_playwright() as pw:
    b = pw.chromium.launch(); c, p, e = open_page(b, url='http://127.0.0.1:8772/present-dev.html?quick#a/P-002', w=W, h=H, reduced=True)
    p.wait_for_function('typeof window.__presentScopeOpen==="function"', timeout=60000); seq = p.evaluate('async v=>await __presentScopeOpen(...v)', [sj, depth]); p.wait_for_timeout(1000)
    p.evaluate('__pht3.setEnabled(true)'); tot = {'slides': 0, 'targets': 0, 'hovered': 0, 'opened': 0, 'no_card': 0, 'off_view': 0, 'covers_mark': 0, 'not_pointing': 0, 'empty': 0, 'too_tall': 0, 'stuck': 0}; kinds = {}; bad = []; texts = {}
    for i, sid in enumerate(seq):
        if sid in ('cover', 'close') or sid.startswith('ch-') and depth == 'full': continue
        p.evaluate('i=>prsShow(i,1)', i); p.wait_for_timeout(650); p.mouse.move(5, 5); p.wait_for_timeout(150)
        L = p.evaluate(LIST, MAX); tot['slides'] += 1; tot['targets'] += L['n']
        for k, pt in enumerate(L['pts']):
            p.mouse.move(pt['x'] - 2, pt['y'] - 1); p.mouse.move(pt['x'], pt['y']); p.wait_for_timeout(210 if k else 320); C = p.evaluate(CARD, k); tot['hovered'] += 1
            if not C['open']: tot['no_card'] += 1; bad.append((sid, 'no card', C.get('name'))); continue
            tot['opened'] += 1; kinds[C['kind']] = kinds.get(C['kind'], 0) + 1
            if C['kind'] == 'text': key = sid + ':' + p.evaluate('(i)=>{const n=window.__T[i];return (n.tagName+"."+String(n.className.baseVal||n.className).split(" ")[0]).slice(0,26);}', k); texts[key] = texts.get(key, 0) + 1
            if not C['inView']: tot['off_view'] += 1; bad.append((sid, 'off view', pt['r']))
            if C['covers']: tot['covers_mark'] += 1; bad.append((sid, 'covers', C['side'], [round(v) for v in pt['r']], p.evaluate('(i)=>{const n=window.__T[i];return n.tagName+"."+String(n.className.baseVal||n.className).slice(0,40);}', k)))
            if not C['points']: tot['not_pointing'] += 1; bad.append((sid, 'pointer off', C['side'], [round(v) for v in pt['r']]))
            if not C['title'] or (C['kind'] == 'text' and not C['rows'] and not C['value']): tot['empty'] += 1; bad.append((sid, 'empty', p.evaluate('(i)=>{const n=window.__T[i];return (n.tagName+"."+String(n.className.baseVal||n.className).slice(0,40)+" | "+document.getElementById("pht3-tooltip").innerText.replace(/\\n+/g," / ").slice(0,120));}', k)))
            if C['tall']: tot['too_tall'] += 1; bad.append((sid, 'tall', C['h']))
            if k % 7 == 6:
                p.mouse.move(5, 5); p.wait_for_timeout(300)
                if p.evaluate('__pht3.state().open'): tot['stuck'] += 1; bad.append((sid, 'stuck'))
        p.mouse.move(5, 5); p.wait_for_timeout(300)
        if p.evaluate('__pht3.state().open'): tot['stuck'] += 1; bad.append((sid, 'stuck at end'))
    print('TOTAL', json.dumps(tot)); print('kinds', json.dumps(kinds)); print('text cards', json.dumps(dict(sorted(texts.items(), key=lambda x: -x[1])[:26]))); print('problems', json.dumps(bad[:14])); print('errors', e); c.close(); b.close()
