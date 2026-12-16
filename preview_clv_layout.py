#!/usr/bin/env python3
"""Focused DEV check of the Lifetime value (CLV) slide in the dch master (clvx-). Not an 83/70 sweep, no role matrix.

  python3 preview_clv_layout.py           checks + qa-evidence/clv-layout.json
  python3 preview_clv_layout.py --shots   also out/shots/present-clv-layout-2x.png and present-clv-layout-compare-2x.png

Profile: the signed-in Self default (native Sales leadership, set by the pwlc wrapper), not a debug control. Every figure on
the slide must be the native slide's own text (its two native rows, caption and facts; M.ltv behind them). The existing
loopback server (8772) serves the canonical DEV HTML; the old/new regression loads the archived DEV and DEV over file://."""
from pathlib import Path
import json, re, sys
from playwright.sync_api import sync_playwright
from present_workflow import digests

HERE = Path(__file__).resolve().parent; OUT = HERE / 'out'; SHOTS = OUT / 'shots'
ARCH = OUT / 'archive' / 'before-clv-layout-20261210'
DEV = 'http://127.0.0.1:8772/present-dev.html?quick#a/P-002'
FILE_NEW = (OUT / 'present-dev.html').as_uri() + '?quick#a/P-002'
FILE_OLD = (ARCH / 'present-dev-89e6284c.html').as_uri() + '?quick#a/P-002'
READY = 'window.__pcfgReady===true && window.__pfinInstalled===true && PRS.open && PRS.mode==="flow" && !!window.__dk2'
IDLE = '()=>window.__dk2 && __dk2.jobs()===0 && __dk2.outs()===0'
FORBID = re.compile(r'recommend|suggest|should|consider|next review|at risk|risk of|will (?:close|grow|reach)|forecast to|guarantee|opportunity to', re.I)
LEAK = re.compile(r'\$550\.5M|\$1\.22B|\$391\.5M|\$174\.3M')
SCAN = r"""()=>{const bad=[],w=document.createTreeWalker(PRS.root||document.body,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){if(/\b(?:null|undefined|NaN)\b/.test(n.textContent))bad.push(n.textContent.slice(0,80));}
 document.querySelectorAll('#prs-canvas *').forEach(e=>{for(const a of e.attributes){if(/^(?:null|undefined|NaN)$|NaN/.test(a.value)&&a.name!=='d')bad.push(e.tagName+'@'+a.name+'='+a.value.slice(0,40));}});return bad.slice(0,8);}"""
REC = r"""()=>{const s=document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)');if(!s)return null;const R=s.__dk2||{},box=s.querySelector('.dk2-box');if(!box)return {master:false,cls:s.className};
 const k=box.getBoundingClientRect().width/1760,B0=box.getBoundingClientRect(),B={left:B0.left+box.clientLeft*k,top:B0.top+box.clientTop*k},r=n=>{if(!n)return null;const b=n.getBoundingClientRect();return [Math.round((b.left-B.left)/k),Math.round((b.top-B.top)/k),Math.round(b.width/k),Math.round(b.height/k)];};
 const rf=n=>{const b=n.getBoundingClientRect();return {x:(b.left-B.left)/k,y:(b.top-B.top)/k,w:b.width/k,h:b.height/k};};
 const vis=n=>n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden'&&getComputedStyle(n).opacity!=='0';
 const lead=s.querySelector('.dch-lead'),tiles=s.querySelector('.dk2-tiles'),low=s.querySelector('.dk2-body > .dk2-chart');
 const leaves=[...s.querySelectorAll('.dk2-body > :not(.dk2-keep) *')].filter(n=>vis(n)&&[...n.childNodes].some(c=>c.nodeType===3&&c.textContent.trim()));
 const over=leaves.filter(n=>{const cs=getComputedStyle(n);return n.scrollWidth>n.clientWidth+1&&n.clientWidth>0&&(cs.overflow==='hidden'||cs.textOverflow==='ellipsis'||cs.webkitLineClamp!=='none');}).map(n=>n.textContent.trim().slice(0,50));
 const bx=leaves.map(n=>{const rr=document.createRange();rr.selectNodeContents(n);const b=rr.getBoundingClientRect();return {n,b};}).filter(o=>o.b.width>0);
 const hits=[];for(let i=0;i<bx.length;i++)for(let j=i+1;j<bx.length;j++){const a=bx[i].b,c=bx[j].b;if(bx[i].n.contains(bx[j].n)||bx[j].n.contains(bx[i].n)||(bx[i].n.closest('.dk2-big')&&bx[j].n.closest('.dk2-big')))continue;const ox=Math.min(a.right,c.right)-Math.max(a.left,c.left),oy=Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top);if(ox>2&&oy>2)hits.push(bx[i].n.textContent.trim().slice(0,30)+' | '+bx[j].n.textContent.trim().slice(0,30));}
 let inkB=0,inkR=0;(low?[...low.querySelectorAll('*')]:[]).forEach(n=>{if(!vis(n))return;const b=n.getBoundingClientRect();if(!b.width)return;inkB=Math.max(inkB,(b.bottom-B.top)/k);inkR=Math.max(inkR,(b.right-B.left)/k);});
 const small=leaves.filter(n=>parseFloat(getComputedStyle(n).fontSize)<12).map(n=>n.textContent.trim().slice(0,30));
 const T=n=>n?n.textContent.replace(/\s+/g,' ').trim():null;
 const segs=[...s.querySelectorAll('.dch-lead .dch-bd > .dch-sg')].map(n=>({name:n.dataset.dk2Name,value:n.dataset.dk2Value,w:rf(n).w}));
 const stack=[...s.querySelectorAll('.clvx-stack > .clvx-seg')].map(n=>({name:n.dataset.dk2Name,value:n.dataset.dk2Value,dash:n.classList.contains('clvx-seg-d'),...rf(n)}));
 const cols=[...s.querySelectorAll('.dk2-chart > .clvx-col')].map(n=>({part:n.dataset.dk2Part,name:n.dataset.dk2Name,value:n.dataset.dk2Value,...rf(n)}));
 const st=s.querySelector('.clvx-stack'),fl=s.querySelector('.clvx-floor');
 const parts=z=>z?z.querySelectorAll('[data-dk2-part]').length:0,nums=z=>z?z.querySelectorAll('[data-dk2-num]').length:0;
 const nat=s.querySelector('.dk2-keep');
 return {master:true,id:R.id,kind:R.kind,dch:s.classList.contains('dch-slide'),title:T(s.querySelector('.dk2-title')),claim:T(s.querySelector('.dk2-sub h1')),nativeSubInDom:!!s.querySelector('.dk2-sub > p'),
  big:R.big,bigText:T(s.querySelector('.dk2-bigv')),bigLabel:T(s.querySelector('.dk2-big > .dk2-k')),bigFoot:T(s.querySelector('.dk2-big > .dk2-d')),sup:R.sup,tiles:R.tiles,tileN:s.querySelectorAll('.dk2-tiles > .dk2-tile').length,tileCharts:s.querySelectorAll('.dk2-tiles svg:not(.dk2-ic)').length,
  lead:R.lead,chart:R.chart&&{kind:R.chart.kind,native:R.chart.native,trace:R.chart.trace||[]},ddl:R.ddl,leadCap:T(s.querySelector('.dch-lead .dch-chart > .dch-cap')),leadSegs:segs,stack,stackBox:st?rf(st):null,floorY:fl?rf(fl).y:null,cols,
  views:low?low.querySelectorAll(':scope > .dk2-cap').length:0,note:T(s.querySelector('.clvx-note')),src:T(s.querySelector('.dk2-ft .dk2-src')),asof:R.asof,page:R.page,crumb:R.crumb,notes:s.__res&&s.__res.notes,
  keepNative:{claim:!!s.querySelector('.dk2-sub h1 .prs-fig'),ev:!!(nat&&nat.querySelector('.prs-ev')),facts:nat?nat.querySelectorAll('.prs-fact').length:0},
  drill:!!s.querySelector('.dk2-ft .dk2-drill'),sups:s.querySelectorAll('.dch-lead .dch-sups > *').length,actions:s.querySelectorAll('.dk2-body button').length,mesh:!!s.querySelector('.dk2-mesh'),frame:!!s.querySelector('.dk2-bevel'),
  geo:{lead:r(lead),tiles:r(tiles),low:r(low),inkBottom:Math.round(inkB),inkRight:Math.round(inkR)},over,hits:hits.slice(0,8),small:small.slice(0,8),parts:{lead:parts(lead),low:parts(low),nums:nums(lead)+nums(low)},
  text:[...s.querySelectorAll('.dk2-body > :not(.dk2-keep)')].map(n=>n.innerText).join('\n')};}"""


def open_page(b, url=DEV, w=1600, h=1000, dsf=1, reduced=False):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dsf, reduced_motion='reduce' if reduced else 'no-preference')
    p = ctx.new_page(); errs = []
    p.on('pageerror', lambda e: errs.append('pageerror ' + str(e)[:200]))
    p.on('console', lambda m: errs.append('console ' + m.text[:200]) if m.type == 'error' else None)
    p.goto(url); p.wait_for_function(READY, timeout=120000); p.wait_for_timeout(900)
    return ctx, p, errs


def deck(p, scope='acct', depth='full'):
    p.evaluate('async v=>await __presentAllOpen(...v)', [scope, depth]); p.wait_for_function('PRS.mode==="stage"', timeout=30000); p.wait_for_timeout(1500)
    return p.evaluate('PRS.seq.map(d=>d.ex.id)')


def go(p, sid, wait=1800):
    i = p.evaluate('id=>PRS.seq.findIndex(d=>d.ex.id===id)', sid)
    if i < 0: return False
    p.evaluate('i=>prsShow(i,1)', i); p.wait_for_timeout(wait); p.wait_for_function(IDLE, timeout=8000); p.mouse.move(4, 4); p.wait_for_timeout(120)
    return True


def near(a, b, tol): return abs(a - b) <= tol


def run(shots=False):
    F, C = [], {}
    need = lambda ok, msg: (F.append(msg) if not ok else None) or ok
    rep = {'dev': digests(OUT / 'present-dev.html'), 'prod': digests(OUT / 'present-prod.html'), 'checks': C, 'findings': F, 'errors': [], 'skipped': []}
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        # ── the Self default (native Sales leadership), full account deck ──
        ctx, p, errs = open_page(b)
        C['default'] = p.evaluate('()=>({self:!!window.__selfPresent,role:PRS.role,health:PRS.extra.has("health"),aud:PRS.aud})')
        need(C['default']['role'] == 'sales.ld' and C['default']['health'] and C['default']['aud'] == 'internal', 'default profile ' + str(C['default']))
        ids = deck(p); C['deck'] = ids; need(len(ids) == 19 and 'ltv' in ids and 'health' in ids, 'full deck ' + str(ids))
        M = p.evaluate('()=>{const v=PRS.M.ltv;return {total:prsM(v.total),revenue:prsM(v.revenue),parts:[v.realised,v.contracted,v.expected].map(prsM),net:[v.total,v.cogs,v.cac,v.crc,v.oh].map(prsM),raw:v}}')
        C['model'] = M
        # first frame: the figures are static (no count-up), already their final text
        i = p.evaluate('PRS.seq.findIndex(d=>d.ex.id==="ltv")'); p.evaluate('i=>prsShow(i,1)', i)
        C['first_frame'] = p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>{const s=document.querySelector("#prs-canvas .prs-slide:not(.prs-leave)");r({big:(s.querySelector(".dk2-bigv")||{}).textContent,tiles:[...s.querySelectorAll(".dk2-tile-v")].map(n=>n.textContent),cols:[...s.querySelectorAll(".clvx-v")].map(n=>n.textContent)});}))')
        p.wait_for_timeout(1800); p.wait_for_function(IDLE, timeout=8000); p.mouse.move(4, 4); p.wait_for_timeout(150)
        r = p.evaluate(REC); C['slide'] = r; g = r['geo']
        need(r['master'] and r['kind'] == 'metric' and r['dch'] and r['mesh'] and r['frame'], 'master/dch ' + str((r.get('master'), r.get('kind'), r.get('dch'))))
        need(r['title'] == 'Lifetime value' and r['claim'].startswith('Modelled lifetime value is ' + M['total']), 'title/claim ' + str((r['title'], r['claim'])))
        need(r['bigText'] == M['total'] and 'Modelled' in (r['bigLabel'] or '') and r['bigFoot'] == 'Costs are modelled, not booked', 'figure ' + str((r['bigText'], r['bigLabel'], r['bigFoot'])))
        need(C['first_frame']['big'] == M['total'] and C['first_frame']['cols'] == [c for c in C['first_frame']['cols'] if c] and len(C['first_frame']['cols']) == 6, 'first frame ' + str(C['first_frame']))
        need(g['lead'] and g['lead'][1] == 204 and g['lead'][3] == 140, 'lead zone ' + str(g['lead']))
        need(g['tiles'] and g['tiles'][1] == 372 and g['tiles'][3] == 120, 'tiles zone ' + str(g['tiles']))
        need(g['low'] and g['low'][1] == 512 and g['low'][3] == 398 and g['inkBottom'] <= 911 and g['inkRight'] <= 1664, 'breakdown zone ' + str(g))
        need(not r['over'] and not r['hits'] and not r['small'], 'text fit ' + json.dumps([r['over'], r['hits'], r['small']])[:400])
        need(r['sups'] == 1 and r['sup'] and r['sup'][0]['k'] == 'Revenue' and r['sup'][0]['v'] == M['revenue'], 'support ' + str((r['sups'], r['sup'])))
        need(r['tileN'] == 3 and [t['v'] for t in r['tiles']] == ['FY19', '93%', '52%'] and r['tileCharts'] == 0, 'tiles ' + str(r['tiles']))
        # primary: the native Net + four modelled costs on the modelled revenue, widths on native values
        segs = r['leadSegs']; C['lead_ratio'] = None
        need(r['lead']['kind'] == 'clvx-net' and [s_['value'] for s_ in segs] == M['net'], 'lead parts ' + str((r['lead'].get('kind'), [s_['value'] for s_ in segs], M['net'])))
        if segs:
            tot = sum(s_['w'] for s_ in segs); C['lead_ratio'] = round(segs[0]['w'] / tot, 4); C['lead_span'] = round(tot + 2 * (len(segs) - 1), 1)
            need(near(C['lead_ratio'], M['raw']['total'] / M['raw']['revenue'], .004) and near(C['lead_span'], 600, 1), 'lead Net share / span ' + str((C['lead_ratio'], C['lead_span'])))
        need('What is left of it' in (r['leadCap'] or '') and M['revenue'] in (r['leadCap'] or ''), 'lead caption ' + str(r['leadCap']))
        # breakdown: one bridge on one $ scale (revenue stacked by its native parts, each cost floating, Net on the floor)
        st, cols, fy = r['stack'], r['cols'], r['floorY']
        need(r['chart']['kind'] == 'clvx-bridge' and r['views'] == 1, 'breakdown kind/views ' + str((r['chart']['kind'], r['views'])))
        need([x['value'] for x in st] == M['parts'][::-1] and [x['dash'] for x in st] == [True, False, False], 'revenue stack ' + str([(x['value'], x['dash']) for x in st]))
        need([c['value'] for c in cols] == M['net'][1:] + [M['net'][0]], 'bridge columns ' + str([c['value'] for c in cols]))
        bridge = {}
        if st and len(cols) == 5 and fy is not None:
            sb = r['stackBox']; scale = sb['h'] / M['raw']['revenue']
            bridge['stack_bottom_on_floor'] = near(sb['y'] + sb['h'], fy, 1.2)
            bridge['net_ratio'] = round(cols[-1]['h'] / sb['h'], 4)
            bridge['net_on_floor'] = near(cols[-1]['y'] + cols[-1]['h'], fy, 1.2)
            level, chain = sb['y'], []
            for c, v in zip(cols[:4], [M['raw'][k] for k in ('cogs', 'cac', 'crc', 'oh')]):
                chain.append(near(c['y'], level, 1.2) and (near(c['h'], v * scale, 1.2) or (v * scale < 3 and near(c['h'], 3, .6))))
                level = c['y'] + v * scale
            bridge['chain'] = chain; bridge['net_top_meets_chain'] = near(cols[-1]['y'], level, 1.5)
            C['bridge'] = bridge
            need(bridge['stack_bottom_on_floor'] and bridge['net_on_floor'] and all(chain) and bridge['net_top_meets_chain'] and near(bridge['net_ratio'], M['raw']['total'] / M['raw']['revenue'], .006), 'bridge geometry ' + str(bridge))
        need(r['note'] and r['note'].startswith('Costs are modelled, not booked:'), 'rates caption ' + str(r['note']))
        need(r['src'] and 'a model' in r['src'] and r['asof'].startswith('As of ') and r['page'] == '%02d / 19' % (ids.index('ltv') + 1) and r['drill'] and r['actions'] == 0, 'footer ' + str((r['src'], r['asof'], r['page'], r['drill'])))
        need(r['keepNative']['claim'] and r['keepNative']['ev'] and r['keepNative']['facts'] == 3 and r['notes'] and r['notes'].get('from') == 'Financials › CLV' and r['nativeSubInDom'], 'native kept ' + str(r['keepNative']))
        need(r['parts']['lead'] > 0 and r['parts']['low'] > 0 and r['parts']['nums'] > 0, 'comment parts ' + str(r['parts']))
        need(not FORBID.search(r['text']), 'forbidden wording ' + str(FORBID.findall(r['text'])))
        need('Foundation' not in r['text'] and 'Forever' not in r['text'], 'other basis mixed in (Foundation/Forever)')
        toks = sorted(set(re.findall(r'\$[\d.,]+[KMB]?|<?\d+(?:\.\d+)?%|FY\d\d', r['text'])))
        allowed = set(M['parts'] + M['net'] + [M['revenue']]) | set(re.findall(r'\$[\d.,]+[KMB]?|<?\d+(?:\.\d+)?%|FY\d\d', json.dumps([r['chart']['trace'], r['lead'].get('trace'), r['ddl'], r['tiles'], r['claim']], ensure_ascii=False)))
        C['tokens'] = {'n': len(toks), 'untraced': [t for t in toks if t not in allowed]}
        need(not C['tokens']['untraced'], 'untraced figures ' + str(C['tokens']['untraced']))
        rep['scan'] = p.evaluate(SCAN); need(not rep['scan'], 'scan ' + str(rep['scan']))
        # alert mode reaches the lead and the breakdown; the native preset head figure stays in the claim
        p.click('#prs-hal'); p.wait_for_timeout(450)
        al = p.evaluate('''()=>{const s=document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)');const on=!!(PRS.alr&&PRS.alr.on);
          const inn=z=>z?[...document.querySelectorAll('.prs-alr-t, .prs-alr-hole')].filter(n=>{const a=n.getBoundingClientRect(),c=z.getBoundingClientRect();return a.width>0&&a.left>=c.left-30&&a.right<=c.right+30&&a.top>=c.top-30&&a.bottom<=c.bottom+30;}).length:0;
          return {on,head:inn(s.querySelector('.dk2-sub')),lead:inn(s.querySelector('.dch-lead')),low:inn(s.querySelector('.dk2-body > .dk2-chart')),all:document.querySelectorAll('.prs-alr-t, .prs-alr-hole').length};}''')
        p.keyboard.press('Escape'); p.wait_for_timeout(300)
        C['alerts'] = al; need(al['on'] and al['lead'] > 0 and al['low'] > 0, 'alerts ' + str(al))
        # docked comments 1440 / 1280
        for w in (1440, 1280):
            p.set_viewport_size({'width': w, 'height': 900}); p.wait_for_timeout(500); go(p, 'ltv', 1400)
            if not p.evaluate('()=>document.querySelector("#prs").classList.contains("pcx-dock")'):
                p.keyboard.press('c'); p.wait_for_timeout(500); p.evaluate('document.activeElement&&document.activeElement.blur()')
            ov = p.evaluate('''()=>{const s=document.querySelector('#prs-canvas .prs-slide:not(.prs-leave) .dk2-box'),pn=document.getElementById('pcx-panel');if(!s||!pn)return {err:'none'};const a=s.getBoundingClientRect(),c=pn.getBoundingClientRect();
              return {overlap:c.width>0&&a.right>c.left+1,dock:document.querySelector('#prs').classList.contains('pcx-dock')};}''')
            C['dock_' + str(w)] = ov; need(not ov.get('overlap') and ov.get('dock'), 'dock %d %s' % (w, ov))
        p.set_viewport_size({'width': 1600, 'height': 1000}); p.wait_for_timeout(300)
        if p.evaluate('()=>document.querySelector("#prs").classList.contains("pcx-dock")'): p.keyboard.press('c'); p.wait_for_timeout(300)
        # walk the whole deck forward and back, rapid keys, replay: one slide, nothing left running
        p.evaluate('prsShow(0,-1)'); p.wait_for_timeout(900); p.wait_for_function(IDLE, timeout=8000); bad = []
        for k in range(1, len(ids)):
            p.keyboard.press('ArrowRight'); p.wait_for_timeout(650)
            n = p.evaluate('document.querySelectorAll("#prs-canvas .prs-slide:not(.prs-leave)").length')
            if n != 1: bad.append(('next', k, n))
        for k in range(4):
            p.keyboard.press('ArrowLeft'); p.wait_for_timeout(650)
            if p.evaluate('document.querySelectorAll("#prs-canvas .prs-slide:not(.prs-leave)").length') != 1: bad.append(('back', k))
        for _ in range(12): p.keyboard.press('ArrowLeft'); p.wait_for_timeout(35)
        p.wait_for_timeout(2400); go(p, 'ltv', 1500); p.evaluate('__dk2.replay()'); p.wait_for_timeout(2200); p.wait_for_function(IDLE, timeout=8000)
        C['walk'] = {'bad': bad, 'end': p.evaluate('()=>({jobs:__dk2.jobs(),outs:__dk2.outs(),slides:document.querySelectorAll("#prs-canvas .prs-slide").length,id:PRS.seq[PRS.idx].ex.id,big:(document.querySelector("#prs-canvas .prs-slide .dk2-bigv")||{}).textContent})')}
        need(not bad and C['walk']['end']['jobs'] == 0 and C['walk']['end']['outs'] == 0 and C['walk']['end']['slides'] == 1 and C['walk']['end']['big'] == M['total'], 'walk/rapid/replay ' + str(C['walk']))
        # Finance brief (8): its area leads with the CLV row when this profile's first native area metric is ltv
        bids = deck(p, 'acct', 'brief'); C['brief'] = {'ids': bids}
        if go(p, 'ch-fin', 1600):
            C['brief']['fin'] = p.evaluate('()=>{const s=document.querySelector("#prs-canvas .prs-slide:not(.prs-leave)"),R=s.__dk2||{};return {kind:R.kind,lead:R.lead,leadRow:R.leadRow,text:(s.querySelector(".dk2-body")||s).innerText.slice(0,600)}}')
        fin = C['brief'].get('fin') or {}
        need(len(bids) == 8 and (fin.get('lead') or {}).get('metric') == 'ltv' and not FORBID.search(fin.get('text', '')), 'brief ' + json.dumps(C['brief'])[:400])
        C['brief'].get('fin', {}).pop('text', None)
        # portfolio / territory counts (aggregate path untouched: no clvx node there)
        for sc, want in (('multi', (20, 9)), ('terr', (19, 9))):
            nf = deck(p, sc, 'full'); cl = 0
            if 'ltv' in nf: go(p, 'ltv', 1500); cl = p.evaluate('document.querySelectorAll("#prs-canvas .clvx-stack, #prs-canvas .clvx-col").length')
            nb = len(deck(p, sc, 'brief')); C[sc] = {'full': len(nf), 'brief': nb, 'clvx_nodes': cl}
            need((len(nf), nb) == want and cl == 0, sc + ' ' + str(C[sc]))
        # customer room: no CLV slide, no CLV figure
        deck(p); p.evaluate('prsStageAud()'); p.wait_for_timeout(900)
        C['customer'] = {'aud': p.evaluate('PRS.aud'), 'ltv': 'ltv' in p.evaluate('PRS.seq.map(d=>d.ex.id)'), 'leak': LEAK.findall(p.evaluate('document.querySelector("#prs-canvas").innerText'))}
        need(C['customer']['aud'] == 'customer' and not C['customer']['ltv'] and not C['customer']['leak'], 'customer ' + str(C['customer']))
        p.evaluate('prsStageAud()'); p.wait_for_timeout(500)
        ctx.close()
        # the footer's View drill-down opens Financials › CLV for P-002
        ctx, p, e2 = open_page(b); errs += e2
        deck(p); go(p, 'ltv'); p.click('#prs-canvas .prs-slide:not(.prs-leave) .dk2-drill'); p.wait_for_timeout(1200)
        C['drill'] = p.evaluate('({open:PRS.open,acct:state.accountId,sec:state.sectionId,view:(state.view||{})[state.sectionId]||null})')
        need(not C['drill']['open'] and C['drill']['acct'] == 'P-002' and C['drill']['sec'] == 'revenue' and C['drill']['view'] == 'CLV', 'drill ' + str(C['drill']))
        ctx.close()
        # SDM (demo) and Tech leadership: CLV locked or absent, no CLV number in any slide shown
        for role in ('sales.dm', 'tech.ld'):
            ctx, p, e3 = open_page(b); errs += e3
            p.evaluate('k=>prsFlowRole(k)', role); p.wait_for_timeout(300)
            rid = deck(p); leak = []
            if 'ltv' in rid:
                go(p, 'ltv'); leak = LEAK.findall(p.evaluate('document.querySelector("#prs-canvas").innerText'))
            C[role] = {'role': p.evaluate('PRS.role'), 'n': len(rid), 'ltv': 'ltv' in rid, 'leak': leak, 'clvx': p.evaluate('document.querySelectorAll("#prs-canvas .clvx-stack").length')}
            need(C[role]['role'] == role and not leak and C[role]['clvx'] == 0 and (role != 'sales.dm' or (C[role]['n'] == 16 and not C[role]['ltv'])), role + ' ' + str(C[role]))
            ctx.close()
        # reduced motion (instant), 390 once
        ctx, p, e4 = open_page(b, reduced=True); errs += e4
        deck(p); p.evaluate('id=>prsShow(PRS.seq.findIndex(d=>d.ex.id===id),1)', 'ltv'); p.wait_for_timeout(250)
        C['reduced'] = p.evaluate('()=>({jobs:__dk2.jobs(),outs:__dk2.outs(),clvx:!!document.querySelector("#prs-canvas .prs-slide:not(.prs-leave) .clvx-stack")})')
        need(C['reduced']['jobs'] == 0 and C['reduced']['outs'] == 0 and C['reduced']['clvx'], 'reduced ' + str(C['reduced'])); ctx.close()
        ctx, p, e5 = open_page(b, w=390, h=800); errs += e5
        deck(p); go(p, 'ltv'); rr = p.evaluate(REC)
        C['w390'] = {'scroll': p.evaluate('document.documentElement.scrollWidth>innerWidth+1'), 'low': rr['geo']['low'], 'over': rr['over']}
        need(not C['w390']['scroll'] and C['w390']['low'] and C['w390']['low'][1] == 512, '390 ' + str(C['w390'])); ctx.close()
        # save from the stage, reopen: 19, Sales leadership, the CLV slide in the master again
        ctx, p, e6 = open_page(b); errs += e6
        deck(p); go(p, 'ltv'); p.mouse.move(640, 700); p.wait_for_timeout(300)
        p.click('#prs-hsave'); p.wait_for_timeout(300); p.fill('.prs-wc-snm', 'Synthetic QA CLV layout'); p.keyboard.press('Enter'); p.wait_for_timeout(500)
        sv = {'saved': p.evaluate('()=>({k:__psav.state().k,rec:prsMine()[0]&&prsMine()[0].n})')}
        p.close(); p = ctx.new_page(); p.on('pageerror', lambda e: errs.append('pageerror ' + str(e)[:200]))
        p.goto(DEV); p.wait_for_function('window.__pcfgReady===true && PRS.open && PRS.step==="welcome"', timeout=120000); p.wait_for_timeout(900)
        p.click('#psav-open'); p.wait_for_function('PRS.mode==="stage"', timeout=20000); p.wait_for_timeout(1200)
        go(p, 'ltv'); sv['reopen'] = {'n': len(p.evaluate('PRS.seq.map(d=>d.ex.id)')), 'role': p.evaluate('PRS.role'), 'clvx': p.evaluate('()=>!!document.querySelector("#prs-canvas .prs-slide:not(.prs-leave) .clvx-stack")')}
        C['save'] = sv; need(sv['saved']['k'] == 'saved' and sv['saved']['rec'] == 19 and sv['reopen']['n'] == 19 and sv['reopen']['role'] == 'sales.ld' and sv['reopen']['clvx'], 'save/reopen ' + str(sv))
        ctx.close()
        # regression: archived DEV (89e6284c) vs DEV, both over file://, reduced motion: only ltv may differ
        C['regression'] = regress(b, errs); need(C['regression']['differ'] == ['ltv'] and C['regression']['n'] == 19, 'regression ' + str(C['regression']))
        if shots: sheets(b)
        b.close()
    rep['errors'] = errs
    C['slide'].pop('text', None)
    rep['skipped'] += ['83/70 sweep', 'full role matrix (sales.ld default, sales.dm, tech.ld, customer only)', 'other accounts (P-010 / P-008)', 'video', 'CVD (native palette inherited, not re-certified)', 'performance profile', 'real devices', 'phone stage reflow (390 checked once for page scroll only)']
    path = HERE / 'qa-evidence' / 'clv-layout.json'
    path.write_text(json.dumps(rep, indent=1, ensure_ascii=False))
    print('findings', json.dumps(F, indent=1)[:3000]); print('errors', errs[:8]); print('wrote', path)
    return 0 if not F and not errs else 1


def regress(b, errs):
    texts = {}
    for tag, url in (('old', FILE_OLD), ('new', FILE_NEW)):
        ctx, p, e = open_page(b, url=url, reduced=True); errs += [tag + ' ' + x for x in e]
        ids = deck(p); t = {}
        for k, sid in enumerate(ids):
            p.evaluate('i=>prsShow(i,1)', k); p.wait_for_timeout(350); p.wait_for_function(IDLE, timeout=8000)
            t[sid] = p.evaluate('()=>document.querySelector("#prs-canvas .prs-slide:not(.prs-leave)").innerText')
        texts[tag] = t; ctx.close()
    o, n = texts['old'], texts['new']
    return {'n': len(n), 'same_ids': list(o) == list(n), 'differ': [k for k in n if o.get(k) != n[k]]}


def sheets(b):
    from sheet import make_sheet
    ctx = b.new_context(viewport={'width': 1600, 'height': 900}, device_scale_factor=2); p = ctx.new_page()
    p.goto(DEV); p.wait_for_function(READY, timeout=120000); p.wait_for_timeout(900); deck(p)
    go(p, 'ltv', 2000); f = SHOTS / 'clvx-slide-ltv-2x.png'; p.locator('#prs-canvas .prs-slide:not(.prs-leave)').screenshot(path=str(f))
    make_sheet([f], SHOTS / 'present-clv-layout-2x.png', cols=1, width=2400, browser=b)
    old = ARCH / 'present-clv-layout-old-2x.png'
    if old.exists(): make_sheet([old, f], SHOTS / 'present-clv-layout-compare-2x.png', cols=2, width=3200, browser=b)
    ctx.close()


if __name__ == '__main__':
    sys.exit(run('--shots' in sys.argv))
