#!/usr/bin/env python3
"""ex3 pilot check (Bookings, Lifecycle, Capacity · P-002 full account; DEV only). Focused, not a sweep.

  python3 verify_ex3_pilots.py          checks + qa-evidence/ex3-pilots.json
  python3 verify_ex3_pilots.py --shots  also out/shots/present-ex3-pointer-<id>.png (a real hovered card per pilot)

Needs serve_handoff.py on 8772 (as the other focused checks). It checks, on the live page:
  · zones: the pilot lead/lower kinds, 2 lower panels, 4–6 KPI tiles, no null/NaN text, no advice words;
  · motion: real mark jobs grow (sampled geometry), all jobs end and clean up; Replay; rapid keys and reduced motion instant;
  · tooltips: Off by default (no card); On → actual mark/row/cell/point hover cards with the mark's own facts, inside the
    viewport, near and not over the cursor; mouse-away dismissal; keyboard focus + Escape; fullscreen;
  · preserved: comment parts and alert figures include the pilot marks, the drill button still opens the native tab.
"""
from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright
from present_workflow import digests
from preview_clv_layout import open_page, deck, go, SCAN, FORBID

HERE = Path(__file__).resolve().parent
ACT = '#prs-canvas .prs-slide:not(.prs-leave) '
READ = r'''()=>{const n=document.querySelector('#pht3-tooltip');if(!n||n.hidden)return {open:false};const b=n.getBoundingClientRect();
  return {open:true,trigger:__pht3.state().trigger,text:n.innerText,x:b.x,y:b.y,w:b.width,h:b.height,within:b.x>=15&&b.y>=15&&b.right<=innerWidth-15&&b.bottom<=innerHeight-15};}'''
EXPECT = {
    'bk': {'lead': 'ex3-quarters-on-record', 'chart': 'ex3-family-change-booking-sizes'},
    'lc': {'lead': 'ex3-lifecycle-runway', 'chart': 'ex3-installed-years-eol-running-total'},
    'cp': {'lead': 'ex3-capacity-histogram', 'chart': 'ex3-product-capacity-fullest-arrays'},
}
# (pilot, selector, text the card must hold)
HOVERS = [
    ('bk', '.dch-chart g.ex3-slot.ex3-on', 'FY27 Q2'), ('bk', '.dch-chart g.ex3-slot[data-dk2-name="FY25 Q2"]', 'No bookings'),
    ('bk', '.bpx-ev g.ex3-row', 'Last 12 months'), ('bk', '.bpx-ev circle.ex3-dot', 'Business type'), ('bk', '.tlx-tile', ''),
    ('lc', '.dch-chart g.ex3-slot[data-dk2-part="Quarter"]', 'Support ends first'), ('lc', '.dch-chart g.ex3-slot[data-dk2-name="Support lapsed"]', 'Support ARR'),
    ('lc', '.dk2-chart g.ex3-year', 'Installed'), ('lc', '.dk2-chart g.ex3-pt', 'Reach end of life'), ('lc', '.dk2-tile', ''),
    ('cp', '.dch-chart g.ex3-slot', 'Share of reporting arrays'), ('cp', '.dk2-chart g.ex3-row', 'Data reduction'), ('cp', '.dk2-chart .ex3-led-r', 'Model'), ('cp', '.dk2-tile', ''),
]
SAMPLE = r'''()=>{const s=document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)'),m=n=>{if(!n)return null;const t=getComputedStyle(n).transform;const M=new DOMMatrix(t==='none'?undefined:t);return {sx:+M.a.toFixed(3),sy:+M.d.toFixed(3),op:+(+getComputedStyle(n).opacity).toFixed(2)};};
  return {jobs:__dk2.jobs(),lead:m(s.querySelector('.dch-chart g.ex3-col')),low:m(s.querySelector('.dk2-chart g.ex3-col,.bpx-ev g.ex3-col'))};}'''
CLEAN = r'''()=>{const s=document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)');return {jobs:__dk2.jobs(),outs:__dk2.outs(),marks:s.querySelectorAll('[data-dk2-motion-mark]').length,
  planes:s.querySelectorAll('.dk2-mark-fill').length,styled:[...s.querySelectorAll('g.ex3-col,svg.ex3-settle > g')].filter(n=>n.style.transformOrigin||n.style.transformBox).length};}'''


def run(shots=False):
    q = {'dev': digests(HERE / 'out/present-dev.html'), 'prod': digests(HERE / 'out/present-prod.html'), 'checks': {}, 'findings': [], 'errors': [],
         'scope': 'ex3 pilots on P-002 full account only; not a 70-account/role/device/FPS/CVD certification'}
    need = lambda ok, msg: q['findings'].append(msg) if not ok else None
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        # 1 · zones, text and records (reduced motion: final state)
        c, p, e = open_page(b, reduced=True, w=1920, h=1080); deck(p)
        for sid, ex in EXPECT.items():
            go(p, sid, 300)
            r = p.evaluate('''()=>{const s=document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)'),R=s.__dk2||{};return {lead:R.lead&&R.lead.kind,chart:R.chart&&R.chart.kind,
              panels:s.querySelectorAll('.ex3-panel').length,tiles:s.querySelectorAll('.dk2-tile,.tlx-tile').length,text:s.innerText}}''')
            need(r['lead'] == ex['lead'] and r['chart'] == ex['chart'], f'{sid}: pilot lead/lower not drawn ({r["lead"]}, {r["chart"]})')
            need(r['panels'] == 2 and 4 <= r['tiles'] <= 6, f'{sid}: zones {r["panels"]} panels / {r["tiles"]} tiles')
            need(not FORBID.search(r['text']), f'{sid}: advice wording')
            bad = p.evaluate(SCAN); need(not bad, f'{sid}: null/NaN text {bad}')
            q['checks'].setdefault('zones', {})[sid] = {k: v for k, v in r.items() if k != 'text'}
        # Off by default: no card on a pilot mark
        go(p, 'bk', 300); n = p.locator(ACT + '.dch-chart g.ex3-slot.ex3-on'); n.hover(); p.wait_for_timeout(260)
        need(not p.evaluate('__pht3.state().open') and p.locator('#pht3-toggle').get_attribute('aria-pressed') == 'false', 'Tooltips not Off by default')
        q['errors'] += e; c.close()
        # 2 · motion on normal navigation (real timing), Replay, rapid keys
        c, p, e = open_page(b, w=1920, h=1080); deck(p)
        for sid in EXPECT:
            i = p.evaluate('k=>PRS.seq.findIndex(d=>d.ex.id===k)', sid); p.evaluate('i=>prsShow(i-1,1)', i); p.wait_for_timeout(1600)
            p.keyboard.press('ArrowRight'); p.wait_for_timeout(300); a = p.evaluate(SAMPLE); p.wait_for_timeout(180); b2 = p.evaluate(SAMPLE); p.wait_for_timeout(1300); z = p.evaluate(CLEAN)
            grow = a['lead'] and b2['lead'] and a['lead']['sy'] < b2['lead']['sy'] <= 1 and a['jobs'] > 0
            need(grow, f'{sid}: lead marks do not visibly grow ({a["lead"]} → {b2["lead"]})')
            need(z == {'jobs': 0, 'outs': 0, 'marks': 0, 'planes': 0, 'styled': 0}, f'{sid}: motion did not clean up {z}')
            p.evaluate('__dk2.replay()'); p.wait_for_timeout(100); rj = p.evaluate('__dk2.jobs()'); p.wait_for_timeout(2000); rz = p.evaluate(CLEAN)
            need(rj > 0 and rz['jobs'] == 0 and rz['marks'] == 0, f'{sid}: Replay')
            q['checks'].setdefault('motion', {})[sid] = {'t300': a, 't480': b2, 'after': z, 'replayJobs': rj}
        go(p, 'ch-ib', 1500)
        for _ in range(4): p.keyboard.down('ArrowRight'); p.wait_for_timeout(40)
        p.keyboard.up('ArrowRight'); p.wait_for_timeout(80); rp = p.evaluate(CLEAN); need(rp['jobs'] == 0 and rp['marks'] == 0, 'rapid keys not instant')
        q['checks']['rapid'] = rp; q['errors'] += e; c.close()
        # 3 · pointer paths with Tooltips On (reduced motion so a card never waits for a build)
        c, p, e = open_page(b, reduced=True, w=1920, h=1080); deck(p); go(p, 'bk', 300); p.locator('#pht3-toggle').click(); p.wait_for_timeout(60)
        cards = []
        for sid, sel, want in HOVERS:
            go(p, sid, 300); n = p.locator(ACT + sel).first
            if not n.count(): need(False, f'{sid}: no target {sel}'); continue
            n.scroll_into_view_if_needed(); bx = n.bounding_box(); x, y = bx['x'] + bx['width'] / 2, bx['y'] + bx['height'] / 2
            p.mouse.move(x, y); p.wait_for_timeout(240); v = p.evaluate(READ)   # straight to the mark: a diagonal path can open (and sit over) a crossed card
            ok = v['open'] and v['within'] and (want in v['text'])
            covers = v['open'] and v['x'] <= x <= v['x'] + v['w'] and v['y'] <= y <= v['y'] + v['h']
            dx = max(v.get('x', 0) - x, x - v.get('x', 0) - v.get('w', 0), 0); dy = max(v.get('y', 0) - y, y - v.get('y', 0) - v.get('h', 0), 0)
            need(ok, f'{sid}: hover {sel} → {v.get("text", "")[:80]!r}'); need(not covers and (dx * dx + dy * dy) ** .5 < 140, f'{sid}: card over/far from cursor {sel}')
            need(v.get('w', 0) <= 311, f'{sid}: card wider than compact ({v.get("w")})')
            if shots and sel.endswith(('.ex3-on', 'g.ex3-year', '.ex3-led-r')): f = HERE / f'out/shots/present-ex3-pointer-{sid}.png'; p.screenshot(path=str(f)); cards.append(f.name)
            p.mouse.move(8, 8, steps=3); p.wait_for_timeout(260); need(not p.evaluate('__pht3.state().open'), f'{sid}: mouse-away did not dismiss {sel}')
            cards.append({'id': sid, 'sel': sel, 'text': v.get('text', '')[:160], 'w': v.get('w'), 'h': v.get('h')})
        q['checks']['cards'] = cards
        # keyboard focus, Escape, and the old focus not holding a mouse card
        go(p, 'lc', 300); n = p.locator(ACT + '.dch-chart g.ex3-slot[data-dk2-part="Quarter"]').first
        p.evaluate('()=>PRS.root.focus()'); n.focus(); p.wait_for_timeout(60); v = p.evaluate(READ)
        need(v['open'] and v['trigger'] == 'focus', 'keyboard focus card'); p.keyboard.press('Escape'); p.wait_for_timeout(60)
        need(p.evaluate('PRS.mode==="stage" && !__pht3.state().open'), 'Escape closes the card, stage stays')
        n2 = p.locator(ACT + '.dk2-chart g.ex3-year').first; n2.focus(); n2.hover(); p.wait_for_timeout(240); p.mouse.move(8, 8, steps=3); p.wait_for_timeout(260)
        need(not p.evaluate('__pht3.state().open'), 'focused mark keeps a mouse card open')
        # fullscreen: the card lives inside the fullscreen element
        go(p, 'cp', 300); p.evaluate('()=>PRS.root.requestFullscreen()'); p.wait_for_timeout(250)
        n = p.locator(ACT + '.dk2-chart g.ex3-row').first; n.hover(); p.wait_for_timeout(240)
        need(p.evaluate('__pht3.state().open && !!document.fullscreenElement && document.fullscreenElement.contains(document.getElementById("pht3-tooltip"))'), 'fullscreen card')
        p.evaluate('()=>document.exitFullscreen()'); p.wait_for_timeout(120)
        # preserved: comment parts, alert figures and the native drill
        for sid, part in (('bk', 'Quarter'), ('lc', 'Installed year'), ('cp', 'Array')):
            go(p, sid, 300)
            k = p.evaluate('()=>({parts:__pcx.parts().map(x=>x.kind),nums:__pcx.nums().length})')
            need(part in k['parts'] and k['nums'] > 0, f'{sid}: comment parts/alert figures miss the pilot marks')
            q['checks'].setdefault('collab', {})[sid] = {'parts': len(k['parts']), 'pilotParts': k['parts'].count(part), 'nums': k['nums']}
        go(p, 'cp', 300); p.locator(ACT + '.dk2-drill').click(); p.wait_for_timeout(700)
        d = p.evaluate('()=>({mode:PRS.mode,open:PRS.open,section:typeof state!=="undefined"?state.sectionId:null,view:typeof state!=="undefined"&&state.view?state.view[state.sectionId]:null})')
        need(d['section'] == 'install-base', f'drill did not open the native tab {d}'); q['checks']['drill'] = d
        q['errors'] += e; c.close(); b.close()
    (HERE / 'qa-evidence' / 'ex3-pilots.json').write_text(json.dumps(q, indent=2))
    print('errors', q['errors'], 'findings', q['findings'])
    return q


if __name__ == '__main__':
    r = run('--shots' in sys.argv)
    if r['errors'] or r['findings']: raise SystemExit(1)
