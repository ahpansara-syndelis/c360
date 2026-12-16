#!/usr/bin/env python3
"""PDF briefing check (mockup mode): compose one account (One page, Brief, Full), three accounts and APJ through __pdfb.compose,
the same path the studio uses; print each to PDF in out/pdf/ and report pages that do not fit, tightening used and page errors.
usage: preview_pdf_briefing.py [a4|letter] [names...]   (names: acct-one acct-brief acct-full multi3 apj)"""
import json, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent
DEV = str(ROOT / 'out' / 'present-dev.html'); INJ = '-'; PAPER = sys.argv[1] if len(sys.argv) > 1 else 'a4'
ONLY = set(sys.argv[2:])
OUT = ROOT / 'out' / 'pdf'; OUT.mkdir(parents=True, exist_ok=True)
CFG = {
  'acct-one':   {'scope': {'kind': 'acct'}, 'depth': 'one'},
  'acct-brief': {'scope': {'kind': 'acct'}, 'depth': 'brief'},
  'acct-full':  {'scope': {'kind': 'acct'}, 'depth': 'full'},
  'multi3':     {'scope': {'kind': 'multi', 'ids': ['P-002', 'P-008', 'P-006']}, 'depth': 'brief', 'accounts': True},
  'apj':        {'scope': {'kind': 'terr', 'th': 'APJ', 'rg': None}, 'depth': 'brief', 'accounts': True},
}
with sync_playwright() as pw:
    b = pw.chromium.launch()
    c = b.new_context(viewport={'width': 1600, 'height': 1000}, reduced_motion='reduce'); q = c.new_page(); errs = []
    q.on('pageerror', lambda e: errs.append(str(e)))
    q.goto('file://' + DEV + '?quick#a/P-002')
    q.wait_for_function('!!window.__pht3 && PRS.M && PRS.mode==="flow" && window.__pcfgReady', timeout=120000); q.wait_for_timeout(300)
    if INJ != '-': q.add_script_tag(path=INJ)
    q.wait_for_function('!!(window.__pdfb && window.__pdfb.compose)', timeout=30000)
    q.wait_for_timeout(600)
    print('entry button on the home:', q.evaluate('!!document.getElementById("sth-pdf")'))
    c2 = b.new_context(viewport={'width': 1200, 'height': 1000}, device_scale_factor=1.5); p2 = c2.new_page()
    p2.on('pageerror', lambda e: errs.append('doc: ' + str(e)))
    res = {}
    for name, cfg in CFG.items():
        if ONLY and name not in ONLY: continue
        cfg = dict(cfg, paper=PAPER); t0 = time.time()
        out = q.evaluate('async c => { const r = await __pdfb.compose(c); return { html: r.html, n: r.n, title: r.title }; }', cfg)
        dt = round(time.time() - t0, 1)
        p2.set_content(out['html'], wait_until='load'); p2.wait_for_function('document.documentElement.dataset.fit==="done"', timeout=20000); p2.wait_for_timeout(150)
        fit = p2.evaluate('''() => [...document.querySelectorAll('.pg')].map(pg => ({ p: pg.dataset.page, over: pg.dataset.over, fit: [...pg.classList].filter(c => /^fit/.test(c)).join(','), cut: [...pg.querySelectorAll('.cut')].length }))''')
        pdf = OUT / f'{name}-{PAPER}.pdf'; p2.pdf(path=str(pdf), prefer_css_page_size=True, print_background=True)
        bad = [x for x in fit if x['over'] == '1']
        res[name] = {'pages': out['n'], 'sec': dt, 'over': bad, 'tight': [x['p'] + ':' + x['fit'] + (':cut' + str(x['cut']) if x['cut'] else '') for x in fit if x['fit'] or x['cut']], 'title': out['title']}
        print(name, json.dumps(res[name], ensure_ascii=False))
    print('stage mode after:', q.evaluate('PRS.mode'))
    print('ERRORS', errs[:8])
    b.close()
