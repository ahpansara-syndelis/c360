"""Navigation and header, 15 options: draw each on the real Round 7 page and take its pictures (at rest, and while pointing).
usage: python3 shoot15.py [NAMES ...]   (no names: all of them)"""
import asyncio, sys, json, pathlib
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).parent; OUT = HERE / 'f15'; OUT.mkdir(exist_ok=True)
W, H = 1440, 760
SHOTS = [('today', None),
         ('L1', {'L': 'index'}), ('L2', {'L': 'spine'}), ('L3', {'L': 'map'}), ('L4', {'L': 'rail'}),
         ('S1', {'S': 'headline'}), ('S2', {'S': 'underline'}), ('S3', {'S': 'line'}), ('S4', {'S': 'figures'}), ('S5', {'S': 'segment'}), ('S6', {'S': 'title'}),
         ('H1', {'H': 'command'}), ('H2', {'H': 'account'}), ('H3', {'H': 'vitals'}), ('H4', {'H': 'context'}),
         ('X1', {'L': 'index', 'S': 'headline'}), ('X2', {'L': 'map', 'S': 'underline', 'H': 'command', 'vitals': True}), ('X3', {'L': 'rail', 'S': 'line', 'H': 'account'}),
         ('L5', {'L': 'side'})]
MEAS = """() => { const k = document.querySelector('.pl4-kpis .pl4-kpi-v'); const rows = [...document.querySelectorAll('#nx-head .nx-in')].map((row) => { let prev = -1, bad = 0; const kids = [...row.children]; kids.forEach((e) => { const b = e.getBoundingClientRect(); if (b.left < prev - .5) bad++; prev = b.right; });
    const last = kids.length ? kids[kids.length - 1].getBoundingClientRect().right : 0; return [Math.round(last), bad]; });
  const sb = document.querySelector('#r7b-sb'); return { first: k ? Math.round(k.getBoundingClientRect().top) : null, banner: sb ? [Math.round(sb.getBoundingClientRect().top), Math.round(sb.getBoundingClientRect().height)] : null, head: rows, sw: document.documentElement.scrollWidth }; }"""


async def main():
    want = sys.argv[1:]
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:8777/sentinel-round7.html?quick#a/P-002?s=revenue&v=Bookings', wait_until='load', timeout=120000)
        await pg.wait_for_function("window.__c360FirstRender === true && !document.getElementById('c360loading')", timeout=120000)
        await pg.wait_for_timeout(3000)
        await pg.evaluate("() => window.__pl2RevealAll && window.__pl2RevealAll()")
        await pg.add_style_tag(path=str(HERE / 'opt15.css')); await pg.add_script_tag(path=str(HERE / 'opt15.js'))
        await pg.mouse.move(900, 730); await pg.wait_for_timeout(1500)
        clip = {'x': 0, 'y': 0, 'width': W, 'height': H}
        for name, o in SHOTS:
            if want and name not in want: continue
            if o is None:
                await pg.screenshot(path=str(OUT / 'today-rest.png'), clip=clip)
                await pg.locator('#r7b-dock .r7b-it').nth(2).hover(); await pg.wait_for_timeout(900)
                await pg.screenshot(path=str(OUT / 'today-open.png'), clip=clip)
                await pg.mouse.move(900, 730); await pg.wait_for_timeout(600)
                print('today', json.dumps(await pg.evaluate(MEAS))); continue
            await pg.evaluate("(o) => window.__nx(o)", o); await pg.wait_for_timeout(900 if name != 'L5' else 2500)
            print(name, json.dumps(await pg.evaluate(MEAS)))
            await pg.screenshot(path=str(OUT / (name + '-rest.png')), clip=clip)
            await pg.evaluate("() => document.documentElement.classList.add('nx-open')"); await pg.wait_for_timeout(350)
            await pg.screenshot(path=str(OUT / (name + '-open.png')), clip=clip)
            await pg.evaluate("() => document.documentElement.classList.remove('nx-open')")
        print('errors', len(errs), errs[:2])
        await b.close()

asyncio.run(main())
