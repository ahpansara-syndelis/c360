"""Navigation and header options: lay the frames out as pictures for review (one per option, plus all three beside today's).
usage: python3 sheet.py"""
import asyncio, pathlib
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).parent; OUT = HERE / 'send'; OUT.mkdir(exist_ok=True)
FONTS = (HERE.parent / 'bp' / 'fonts.css').read_text(encoding='utf-8')
CSS = FONTS + """
body{margin:0;width:1440px;background:#fff;font-family:"Familjen Grotesk",sans-serif;color:#0E2238}
.cap{padding:26px 40px 22px;border-bottom:1px solid #DDE1E6}
.cap h1{margin:0;font:600 30px/1.15 "Familjen Grotesk",sans-serif;letter-spacing:-.3px}
.cap p{margin:8px 0 0;font:400 17px/1.4 "Familjen Grotesk",sans-serif;color:#2C4159;max-width:1180px}
.lab{padding:14px 40px;background:#0E2238;color:#fff;font:600 17px/1.2 "Familjen Grotesk",sans-serif}
.lab span{font-weight:400;color:#C7D3E0;margin-left:12px}
.fr{display:block;width:1440px;background-repeat:no-repeat;background-size:1440px auto;background-position:0 0}
.zm{display:block;width:1440px;background-repeat:no-repeat}
.row .lab{display:flex;align-items:baseline}
"""
OPT = [('A', 'Index', 'The five sections become index tabs on the edge of the page, each with its name. The pages (CLV, Bookings, Renewals) become the headline of the banner, and the section drops to a small line above them.',
        'Pointing at Deals: the tab opens into a contents list', (0, 132, 720, 420)),
       ('B', 'Live', 'The dock opens in place into a map of the whole account, and every page shows its headline figure before you press it. The account line carries four vital signs on every page. The header becomes a command bar with the account switch beside the logo.',
        'Pointing at the dock: the map of the account, with figures read from each page', (0, 138, 720, 616)),
       ('C', 'Lean', 'The account moves into the header, and the section shares one line with its pages. Labelled icons sit in the margin. The first number is 195 px higher, so the first chart is on screen without scrolling.',
        'Pointing at Install base: a short list of its pages', (0, 0, 720, 540))]


def frame(name, h): return f'<div class="fr" style="height:{h}px;background-image:url(file://{HERE}/out/{name}.png)"></div>'
def zoom(name, box):
    x, y, w, h = box; k = 1440 / w
    return f'<div class="zm" style="height:{round(h * k)}px;background-image:url(file://{HERE}/out/{name}.png);background-size:{round(1440 * k)}px auto;background-position:{-round(x * k)}px {-round(y * k)}px"></div>'


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=2)
        pg = await ctx.new_page()
        for k, nm, text, cap2, box in OPT:
            html = (f'<!doctype html><meta charset="utf-8"><style>{CSS}</style><div class="cap"><h1>Option {k} · {nm}</h1><p>{text}</p></div>' + frame(k + '-rest', 600)
                    + f'<div class="lab">{cap2}</div>' + zoom(k + '-open', box))
            f = HERE / 'tmp.html'; f.write_text(html, encoding='utf-8')
            await pg.goto('file://' + str(f)); await pg.wait_for_timeout(700)
            await pg.screenshot(path=str(OUT / f'Navigation option {k} - {nm}.png'), full_page=True)
        rows = [('now-rest', 'Today', 'the page as it is'), ('A-rest', 'A · Index', 'index tabs on the page edge, pages as the headline'), ('B-rest', 'B · Live', 'command bar, vital signs, a dock that opens into a map with figures'), ('C-rest', 'C · Lean', 'account in the header, one line for section and pages')]
        html = f'<!doctype html><meta charset="utf-8"><style>{CSS}</style><div class="cap"><h1>Navigation and header · three directions</h1><p>Kentworth Biosciences, Financials, Bookings at 1,440 px. Each is drawn on the real page; only the header, the left navigation, the account line and the banner differ.</p></div>' + ''.join(
            f'<div class="row"><div class="lab">{t}<span>{s}</span></div>{frame(n, 470)}</div>' for n, t, s in rows)
        f = HERE / 'tmp.html'; f.write_text(html, encoding='utf-8')
        await pg.goto('file://' + str(f)); await pg.wait_for_timeout(700)
        await pg.screenshot(path=str(OUT / 'Navigation options - all three.png'), full_page=True)
        await b.close()

asyncio.run(main())
