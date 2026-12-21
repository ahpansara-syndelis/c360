"""The chosen treatment: the section emblem as a watermark, a step stronger than first shown (18 Dec, late).
   Run: python3 wm.py -> out6/wm.json (the SVG bodies for r7b.js) and out6/Watermark strength.png (three strengths to compare)."""
import json, os, asyncio
from playwright.async_api import async_playwright
import illo3 as I
HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(os.path.join(HERE, 'out6'), exist_ok=True)
STRENGTH = .21
art = {k: ''.join(I.t_water(k, STRENGTH).t) for k in I.NAMES}
json.dump({'w': I.W, 'h': I.H, 'strength': STRENGTH, 'art': art}, open(os.path.join(HERE, 'out6/wm.json'), 'w')); print({k: len(v) for k, v in art.items()})
css = open(os.path.join(HERE, 'fonts.css')).read()
def banner(k, body):
    return (f'<div class="sb" style="background:{I.PAPER}"><div class="tt">{I.NAMES[k][0]}</div><div class="ln">{I.NAMES[k][1]}</div>'
            f'<svg width="{I.W}" height="{I.H}" viewBox="0 0 {I.W} {I.H}" fill="none" stroke="{I.BLUE}" stroke-linejoin="round" stroke-linecap="round">{body}</svg></div>')
html = (f'<!doctype html><meta charset="utf-8"><style>{css} body{{margin:0;padding:22px 24px 10px;width:1280px;background:#fff;font-family:"Familjen Grotesk",sans-serif}}'
        ' .sb{position:relative;width:1280px;height:172px;margin:0 0 12px;overflow:hidden;border-bottom:1px solid #C9D8EA} .tt{position:absolute;left:28px;top:26px;font:600 26px/1.1 "Familjen Grotesk";color:#0E2238}'
        ' .ln{position:absolute;left:28px;top:62px;font:400 13.5px "Familjen Grotesk";color:#4A6079} svg{position:absolute;right:20px;top:0;overflow:visible}'
        ' .cap{margin:20px 0 10px;font:400 17px/1.3 "Familjen Grotesk";color:#4A6079} .cap b{font-weight:600;font-size:21px;color:#0E2238;margin-right:12px} h1{font:600 28px/1.2 "Familjen Grotesk";color:#0E2238;margin:0 0 2px}</style>'
        '<h1>Watermark: three strengths</h1>')
for name, what, st in (('Lighter', 'What you saw in the options', .13), ('In the page now', 'A step stronger', STRENGTH), ('Stronger', 'One more step, if you want it', .30)):
    html += f'<div class="cap"><b>{name}</b><span>{what}</span></div>' + banner('fin', ''.join(I.t_water('fin', st).t))
f = os.path.join(HERE, 'out6/_strength.html'); open(f, 'w').write(html)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await (await b.new_context(viewport={'width': 1328, 'height': 700}, device_scale_factor=1.5)).new_page(); await pg.goto('file://' + f); await pg.evaluate('document.fonts.ready'); await pg.wait_for_timeout(250)
        await pg.screenshot(path=os.path.join(HERE, 'out6/Watermark strength.png'), full_page=True); await b.close()
asyncio.run(main())
