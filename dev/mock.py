#!/usr/bin/env python3
"""Mockup driver: build the three proposal pages from the real prototype data and print them to PDF + PNG previews.
usage: mock.py [a4|letter]"""
import json, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

DEV = '/home/claude/handoff/x/present-personal-handoff-20261211/out/present-dev.html'
HERE = Path(__file__).resolve().parent
PAPER = sys.argv[1] if len(sys.argv) > 1 else 'a4'
OUT = HERE / 'out'; OUT.mkdir(exist_ok=True)

with sync_playwright() as pw:
    b = pw.chromium.launch()
    c = b.new_context(viewport={'width': 1800, 'height': 1100}, reduced_motion='reduce')
    q = c.new_page(); errs = []
    q.on('pageerror', lambda e: errs.append(str(e)))
    q.goto('file://' + DEV + '?quick#a/P-002')
    q.wait_for_function('!!window.__pht3 && PRS.M && PRS.mode==="flow" && window.__pcfgReady', timeout=120000)
    q.wait_for_timeout(300)
    q.add_script_tag(path=str(HERE / 'pdfb.js'))
    t0 = time.time()
    res = q.evaluate('''async (paper) => {
      const H = await __pdfb.harvest({ scope: { kind: 'acct' } });
      const A = __pdfb.account(PRS.M);
      const sc = { kind: 'terr', th: 'APJ', rg: null };
      const HT = await __pdfb.harvest({ scope: sc });
      let ids = []; try { ids = prsScopeIds(PRS.scope || sc) || []; } catch (e) { ids = []; }
      if (!ids.length) ids = [...IX.accounts.values()].filter(a => a.theatre === 'APJ' && a.level !== 'parent').map(a => a.id);
      const rows = __pdfb.members(ids);
      HT.brand = HT.brand || H.brand; HT.mesh = HT.mesh || H.mesh;
      const printed = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      const P = __pdfb.PAPER[paper], N = 3;
      const regions = [...new Set(rows.map(r => r.region).filter(r => r && r !== '—'))];
      const pages = [
        __pdfb.pages.summary(H, A, { P, n: 1, N, printed, bt: 50 }),
        __pdfb.pages.area(H, A, 'fin', { P, n: 2, N, printed }),
        __pdfb.pages.territory(HT, rows, { P, n: 3, N, printed, kind: 'terr', title: 'APJ',
          desc: rows.length + ' accounts<i>/</i>' + regions.join(', ') + '<i>/</i>the whole theatre', where: 'APJ', span: 'FY25 Q4 to FY27 Q3 to date' })
      ];
      return { html: __pdfb.document({ pages, paper, title: 'Sentinel briefing · mockup' }), nSlides: Object.keys(H.slides).length, nT: Object.keys(HT.slides).length, ids, rows: rows.map(r => [r.A, r.name, r.health, Math.round(r.bk)]),
               scope: JSON.stringify(PRS.scope).slice(0, 200), sample: { bk: H.slides.bk && H.slides.bk.lead, tbk: HT.slides.bk && HT.slides.bk.lead, tser: HT.slides.bk && HT.slides.bk.chart && HT.slides.bk.chart.items.slice(0, 3) } };
    }''', PAPER)
    print('harvest+compose s', round(time.time() - t0, 1), '| acct slides', res['nSlides'], '| terr slides', res['nT'])
    print('scope', res['scope']); print('rows', res['rows']); print('sample', json.dumps(res['sample'], ensure_ascii=False)[:600])
    html = res['html']
    (OUT / f'mock-{PAPER}.html').write_text(html, encoding='utf-8')
    # print it
    c2 = b.new_context(viewport={'width': 1200, 'height': 1000}, device_scale_factor=2)
    p2 = c2.new_page()
    p2.on('pageerror', lambda e: errs.append('doc: ' + str(e)))
    p2.set_content(html, wait_until='load'); p2.wait_for_function('document.documentElement.dataset.fit==="done"', timeout=20000)
    p2.wait_for_timeout(200)
    over = p2.evaluate('''() => [...document.querySelectorAll('.pg')].map(pg => { const b = pg.querySelector('.body'), r = b.getBoundingClientRect();
        const bad = [...b.querySelectorAll('*')].filter(n => { const q = n.getBoundingClientRect(); return q.width && (q.bottom > r.bottom + 0.5 || q.right > r.right + 0.5); }).slice(0, 6).map(n => (n.className.baseVal ?? n.className) + ' ' + Math.round(n.getBoundingClientRect().bottom - r.bottom) + 'px');
        return { page: pg.dataset.page, fit: pg.className, cut: [...pg.querySelectorAll('.cut')].map(n=>n.className.replace(' cut','')), scroll: b.scrollHeight - b.clientHeight, bad }; })''')
    print('overflow', json.dumps(over))
    p2.pdf(path=str(OUT / f'mock-{PAPER}.pdf'), prefer_css_page_size=True, print_background=True)
    for i, el in enumerate(p2.query_selector_all('.pg')):
        el.screenshot(path=str(OUT / f'mock-{PAPER}-p{i + 1}.png'))
    print('errors', errs[:6])
    b.close()
