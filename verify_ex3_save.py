#!/usr/bin/env python3
"""Save round trip with the pilot slides: save the full-account deck, reload, present it from 'Your presentations'.

Checks that the saved deck reopens with the same slides, that the three pilot slides (Bookings, Lifecycle,
Capacity) draw their new header and lower zone, and that nothing logs a page error. Browser-local only.
"""
import json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from preview_clv_layout import open_page, deck, go, READY
from present_workflow import digests

HERE = Path(__file__).resolve().parent
NAME = 'EX3 pilot save check'


def run():
    q = {'dev': digests(HERE / 'out/present-dev.html'), 'prod': digests(HERE / 'out/present-prod.html'), 'checks': {}, 'findings': [], 'errors': []}
    need = lambda ok, msg: q['findings'].append(msg) if not ok else None
    with sync_playwright() as pw:
        b = pw.chromium.launch(); c, p, e = open_page(b, reduced=True)
        seq = deck(p); q['checks']['deck'] = len(seq)
        p.locator('#prs-hsave').click(); p.wait_for_timeout(250)
        layer = p.locator('.prs-wc-snm'); need(layer.count() == 1, 'save layer did not open')
        layer.fill(NAME); p.locator('button.prs-pb', has_text='Save').last.click(); p.wait_for_timeout(250)
        saved = p.evaluate('()=>({id:PRS.savedId, mine:prsMine().map(x=>({id:x.id,name:x.name,n:x.n}))})'); q['checks']['saved'] = saved
        need(saved['id'] and any(x['name'] == NAME and x['n'] == len(seq) for x in saved['mine']), 'presentation not saved with its slides')
        p.evaluate('prsClose()'); p.reload(); p.wait_for_function(READY, timeout=120000); p.wait_for_timeout(900)
        p.evaluate('prsOpen()'); p.wait_for_timeout(600)
        # the user's path: the welcome lists 'Your presentations' (psav layer) → Open presentation
        btn = p.locator('.psav-card button[aria-label^="Open presentation: ' + NAME + '"]')
        need(btn.count() == 1, 'saved presentation missing after reload')
        if btn.count():
            btn.click(); p.wait_for_function('PRS.mode==="stage"', timeout=30000); p.wait_for_timeout(1500)
            again = p.evaluate('PRS.seq.map(d=>d.ex.id)'); q['checks']['reopened'] = len(again)
            need(again == seq, 'reopened deck differs: ' + str(again))
            for sid in ('bk', 'lc', 'cp'):
                if not go(p, sid, 500): need(False, sid + ': missing after reopen'); continue
                r = p.evaluate('''()=>{const s=document.querySelector('#prs-canvas .prs-slide:not(.prs-leave)');
                  return {lead:!!s.querySelector('.ex3-lead'), panels:s.querySelectorAll('.ex3-panel').length, title:PRS.title};}''')
                q['checks'][sid] = r; need(r['lead'] and r['panels'] == 2, sid + ': pilot zones missing after reopen')
        p.evaluate('()=>{const x=prsMine().find(v=>v.name===' + json.dumps(NAME) + '); if (x) prsDeletePres(x.id);}')
        q['errors'] = e; c.close(); b.close()
    (HERE / 'qa-evidence/ex3-save.json').write_text(json.dumps(q, indent=2))
    print('errors', q['errors'], 'findings', q['findings'], 'checks', json.dumps({k: q['checks'][k] for k in ('deck', 'reopened') if k in q['checks']}))
    if q['errors'] or q['findings']: raise SystemExit(1)


if __name__ == '__main__':
    run()
