"""The headline figure of every page of an account, read from the page itself (for a navigation mockup that previews figures).
usage: python3 n2.py [PAGE] [PID]"""
import asyncio, sys, json
from playwright.async_api import async_playwright
PAGE = sys.argv[1] if len(sys.argv) > 1 else 'sentinel-round7.html'
PID = sys.argv[2] if len(sys.argv) > 2 else 'P-002'
PAGES = [('ov', ''), ('fin', 'CLV'), ('fin', 'Bookings'), ('fin', 'Renewals'), ('deals', 'Pipeline'), ('deals', 'Pricing'), ('deals', 'Win/loss'),
         ('ib', 'Fleet'), ('ib', 'Lifecycle'), ('ib', 'Capacity'), ('ib', 'Reliability'), ('svc', 'Cases')]
BIG = """() => { const out = []; const seen = new Set();
  document.querySelectorAll('#kpiband *, #head *, #panel *').forEach((e) => { if (out.length >= 4 || e.children.length > 2) return; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return;
    const fs = parseFloat(cs.fontSize); const t = (e.textContent || '').trim(); if (fs < 24 || !/\\d/.test(t) || t.length > 18 || seen.has(t)) return; const b = e.getBoundingClientRect(); if (!b.width || b.top > 900) return; seen.add(t);
    let lab = ''; let p = e.parentElement; for (let i = 0; i < 3 && p && !lab; i++) { const all = (p.innerText || '').replace(/\\s+/g, ' ').trim(); if (all.length > t.length + 3) lab = all.slice(0, 90); p = p.parentElement; }
    out.push([t, Math.round(fs), lab]); });
  const sel = document.querySelector('#panel > .viewtabs > .viewtab[aria-selected="true"]');
  return { sec: document.documentElement.getAttribute('data-r7sec'), tab: sel ? sel.textContent.trim() : '', tabs: [...document.querySelectorAll('#panel > .viewtabs > .viewtab')].map((x) => x.textContent.trim()), big: out }; }"""


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await (await b.new_context(viewport={'width': 1440, 'height': 1000})).new_page()
        await pg.goto('http://127.0.0.1:8777/' + PAGE + '?quick#a/' + PID + '?s=revenue&v=Bookings', wait_until='load', timeout=120000)
        await pg.wait_for_function("window.__c360FirstRender === true && !document.getElementById('c360loading')", timeout=120000)
        await pg.wait_for_timeout(2500)
        for k, v in PAGES:
            await pg.evaluate("([k, v]) => window.__r7b.go(k, v)", [k, v]); await pg.wait_for_timeout(2600)
            if v:
                await pg.evaluate("([k, v]) => window.__r7b.go(k, v)", [k, v]); await pg.wait_for_timeout(1800)
            print(k, v, json.dumps(await pg.evaluate(BIG))[:700])
        await b.close()

asyncio.run(main())
