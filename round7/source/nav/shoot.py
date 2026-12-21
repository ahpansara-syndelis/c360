"""Navigation and header options: draw each direction on the real Round 7 page and take its pictures (at rest, and while pointing).
usage: python3 shoot.py [OPTIONS e.g. ABC] [HEIGHT]"""
import asyncio, sys, json, pathlib
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).parent
OPTS = sys.argv[1] if len(sys.argv) > 1 else 'ABC'
H = int(sys.argv[2]) if len(sys.argv) > 2 else 760
W = 1440
MEAS = """() => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; };
  const k = document.querySelector('.pl4-kpis .pl4-kpi-v');
  const over = []; document.querySelectorAll('#nx-head .nx-in > *').forEach((e) => { const b = e.getBoundingClientRect(); over.push([e.className.split(' ')[0], Math.round(b.left), Math.round(b.right)]); });
  return { firstNumberTop: k ? Math.round(k.getBoundingClientRect().top) : null, banner: r('#r7b-sb'), head: over, sw: document.documentElement.scrollWidth }; }"""


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2)
        for o in OPTS:
            pg = await ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.goto('http://127.0.0.1:8777/sentinel-round7.html?quick#a/P-002?s=revenue&v=Bookings', wait_until='load', timeout=120000)
            await pg.wait_for_function("window.__c360FirstRender === true && !document.getElementById('c360loading')", timeout=120000)
            await pg.wait_for_timeout(3000)
            await pg.evaluate("() => window.__pl2RevealAll && window.__pl2RevealAll()")
            await pg.add_style_tag(path=str(HERE / 'opts.css')); await pg.add_script_tag(path=str(HERE / 'opts.js'))
            if o == '0':
                await pg.mouse.move(900, 720); await pg.wait_for_timeout(1200)
                await pg.screenshot(path=str(HERE / 'out' / 'now-rest.png'), clip={'x': 0, 'y': 0, 'width': W, 'height': H})
                await pg.locator('#r7b-dock .r7b-it').nth(2).hover(); await pg.wait_for_timeout(900)
                await pg.screenshot(path=str(HERE / 'out' / 'now-open.png'), clip={'x': 0, 'y': 0, 'width': W, 'height': H})
                print('0', json.dumps(await pg.evaluate(MEAS))); await pg.close(); continue
            await pg.evaluate("(o) => window.__nx(o)", o); await pg.mouse.move(900, 720); await pg.wait_for_timeout(1500)
            print(o, json.dumps(await pg.evaluate(MEAS)), 'errors', len(errs))
            await pg.screenshot(path=str(HERE / 'out' / (o + '-rest.png')), clip={'x': 0, 'y': 0, 'width': W, 'height': H})
            await pg.evaluate("() => document.documentElement.classList.add('nx-open')"); await pg.wait_for_timeout(400)
            await pg.screenshot(path=str(HERE / 'out' / (o + '-open.png')), clip={'x': 0, 'y': 0, 'width': W, 'height': H})
            await pg.close()
        await b.close()

asyncio.run(main())
