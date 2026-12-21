"""Navigation and header, 15 options: the PDF for George. Pictures come from shoot15.py (nav/f15).
usage: python3 pdf15.py OUT.pdf"""
import asyncio, pathlib, sys, html as H
from PIL import Image
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).parent; F = HERE / 'f15'; IMG = HERE / 'pdfimg'; IMG.mkdir(exist_ok=True)
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / 'send' / 'options.pdf'
FONTS = (HERE.parent / 'bp' / 'fonts.css').read_text(encoding='utf-8')
_n = [0]


def pic(name, box, w):
    """Crop box (x, y, w, h in page px) from a 2x frame, save as JPEG twice the shown width; return the tag at shown width w."""
    x, y, bw, bh = box; im = Image.open(F / (name + '.png')).convert('RGB').crop((x * 2, y * 2, (x + bw) * 2, (y + bh) * 2))
    h = round(w * bh / bw); im = im.resize((w * 2, h * 2), Image.LANCZOS)
    _n[0] += 1; p = IMG / ('p%02d.jpg' % _n[0]); im.save(p, quality=88, subsampling=0)
    return '<img src="file://%s" width="%d" height="%d">' % (p, w, h)


def fig(cap, tag): return '<figure><figcaption>%s</figcaption>%s</figure>' % (H.escape(cap), tag)


CSS = FONTS + """
@page { size:1280px 720px; margin:0; }
* { box-sizing:border-box; }
body { margin:0; font-family:"Familjen Grotesk",sans-serif; color:#0E2238; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
.pg { position:relative; width:1280px; height:720px; padding:26px 30px 0; overflow:hidden; page-break-after:always; background:#fff; }
.top { display:flex; gap:28px; align-items:flex-start; height:84px; }
.code { flex:none; width:52px; height:52px; display:flex; align-items:center; justify-content:center; background:#0E2238; color:#fff; font:600 21px/1 "Familjen Grotesk",sans-serif; border-radius:2px; }
.code.S { background:#1F6FBF; } .code.H { background:#FF7023; }
.tt { flex:1; min-width:0; } .tt h1 { margin:0; font:600 25px/1.15 "Familjen Grotesk",sans-serif; letter-spacing:-.3px; } .tt h1 small { margin-left:10px; font:400 13px/1 "Familjen Grotesk",sans-serif; color:#627990; letter-spacing:0; }
.tt p { margin:6px 0 0; font:400 14px/1.4 "Familjen Grotesk",sans-serif; color:#2C4159; max-width:640px; }
.gc { flex:none; width:430px; display:grid; grid-template-columns:48px 1fr; gap:5px 10px; padding-top:3px; font:400 12.5px/1.38 "Familjen Grotesk",sans-serif; color:#2C4159; }
.gc b { font-weight:600; color:#0E2238; } .gc b.c { color:#B4530B; }
.body { margin-top:8px; }
.two { display:flex; gap:12px; }
figure { margin:0 0 7px; } figcaption { margin:0 0 4px; font:600 11px/1.2 "Familjen Grotesk",sans-serif; color:#566B82; }
img { display:block; box-shadow:0 0 0 1px #D5DBE3; }
.ft { position:absolute; left:30px; right:30px; bottom:9px; display:flex; justify-content:space-between; font:400 10px/1 "Familjen Grotesk",sans-serif; color:#7C8DA3; }
.cover h1 { margin:8px 0 0; font:600 38px/1.1 "Familjen Grotesk",sans-serif; letter-spacing:-.6px; } .cover .bar { width:40px; height:4px; background:#FF7023; }
.cover .sub { margin:10px 0 0; font:400 15px/1.45 "Familjen Grotesk",sans-serif; color:#2C4159; max-width:1100px; }
.cols { display:flex; gap:30px; margin-top:20px; }
.left { flex:none; width:400px; } .left h2 { margin:0 0 7px; font:600 12.5px/1.2 "Familjen Grotesk",sans-serif; color:#566B82; }
.grp { margin-bottom:13px; } .grp div { display:flex; gap:10px; align-items:baseline; padding:2.5px 0; font:400 13.5px/1.25 "Familjen Grotesk",sans-serif; color:#2C4159; } .grp div b { flex:none; width:26px; font-weight:600; color:#0E2238; }
.note { margin-top:10px; padding-top:10px; border-top:1px solid #DDE1E6; font:400 11.5px/1.45 "Familjen Grotesk",sans-serif; color:#566B82; }
.grid { display:grid; grid-template-columns:604px 604px; gap:8px 12px; }
"""
OPTS = [
 ('L1', 'Index tabs', 'The five sections are named tabs on the left edge of the page. The open one is navy with an orange edge. Pointing at a tab opens a contents list of its pages.',
  'The names are always in view. The tabs belong to the page, not to the window.', 'The contents list covers the left third of the page while it is open.'),
 ('L2', 'Spine tabs', 'The same tabs, slimmer: the section names run up the edge of the page like the spines of files. Pointing at one opens the same contents list.',
  'The slimmest option at 36 px. A classic binder look.', 'Sideways text reads slower. There is no room for the icons.'),
 ('L3', 'Account map', 'The dock stays as it is today. Pointing at it opens a map of the whole account in place of the menu: every page, with its headline figure.',
  'The numbers before you press. One place that shows the whole account.', 'Twelve figures to keep correct on every account. It covers 370 px of the page while open.'),
 ('L4', 'Full-height rail', 'A white rail runs down the left edge of the window with the named icons. Pointing at it widens it into the full list of pages.',
  'The pattern most business tools use. Nothing floats over the grey.', "The left grey margin of George's frame becomes white."),
 ('L5', 'Open sidebar', 'The sections and their pages are always on screen, with the logo above them. Nothing has to be pointed at.',
  "Every page is one press away at all times. The banner's tabs could then go.", 'The page is 112 px narrower at this window size (1,280 to 1,168 px).'),
 ('S1', 'Headline', "The pages are the banner's headline, and the open one is underlined in orange. The section drops to a small line above them.",
  'The page you are on is the biggest word on the banner.', "Install base's four names need about 610 px: fine here, tight on a small window."),
 ('S2', 'Underlined tabs', "Plain tabs on the banner's lower edge. The open one is bold with a navy line. The 12/36/60 switch becomes light.",
  'The quietest change and the lightest look.', 'The least visible difference from today.'),
 ('S3', 'One line', "The section, its pages and the window share one 72 px line. The banner's large title and its tagline go.",
  'The first number moves up 100 px.', 'The watermark is cropped to a sliver, and the section has less presence.'),
 ('S4', 'Figure tabs', "Each page's tab carries its headline figure, so a section's three numbers are in view before anything is pressed.",
  'A preview of every page of the section.', "The open page's figure appears twice, on the tab and in the KPI row. More figures to maintain."),
 ('S5', 'One switch', 'The pages become one square switch, the same kind of control as the 12/36/60 switch beside it.',
  'Compact, and one control style for both choices.', 'Two switches side by side can be mistaken for each other.'),
 ('S6', 'Title menu', "The banner's title names the section and the page. The page is changed from a menu on the title.",
  'The cleanest banner, with room for long names and many pages.', 'The other pages are hidden until the menu is opened: one press more.'),
 ('H1', 'Command bar', 'The path and the account and sub account switches move up beside the logo. Search becomes "search or jump to".',
  'One row less on the page (34 px). Where you are is always in the same place.', 'A crowded header, with little room left for Present, PDF, Alerts and Actions in phase 2.'),
 ('H2', 'Account in the header', "The account's name and tags move into the header, and the account line leaves the page.",
  'The first number moves up 95 px. The account stays in view while scrolling.', "The account's name is smaller (17.5 px, was 24 px). The same squeeze for phase 2."),
 ('H3', 'Vital signs', 'The header stays as it is today. The account line gains four figures that stay in view on every page.',
  'Health, lifetime value, arrays and open pipeline on every tab.', 'Four more figures to keep correct. They repeat figures shown on Overview.'),
 ('H4', 'Context bar', 'A second, slim row under the header carries the path, the switches and the data date.',
  'A calm first row with room for the phase 2 buttons. The context has one fixed strip.', '38 px more header. The page starts 4 px lower than today.')]
GROUP = {'L': 'Left navigation', 'S': 'Second level', 'H': 'Header and account line'}


def body(k):
    if k in ('L1', 'L2', 'L4'):
        cap = {'L1': 'Pointing at Deals', 'L2': 'Pointing at Deals', 'L4': 'Pointing at the rail'}[k]
        return '<div class="two">' + fig('At rest', pic(k + '-rest', (0, 64, 720, 664), 604)) + fig(cap, pic(k + '-open', (0, 64, 720, 664), 604)) + '</div>'
    if k == 'L3': return '<div class="two">' + fig('At rest: the dock as it is today', pic(k + '-rest', (0, 96, 720, 664), 604)) + fig('Pointing at the dock (figures read from each page of this account)', pic(k + '-open', (0, 96, 720, 664), 604)) + '</div>'
    if k == 'L5': return fig('Always open', pic(k + '-rest', (0, 0, 1440, 660), 1210))
    if k == 'S6': return fig('At rest', pic(k + '-rest', (0, 72, 1440, 250), 1220)) + fig('The menu on the title, open', pic(k + '-open', (80, 183, 1000, 270), 1220))
    if k[0] == 'S': return fig('On the page', pic(k + '-rest', (0, 72, 1440, 316), 1220)) + fig('Close-up', pic(k + '-rest', (80, 183, 920 if k == 'S4' else 800, 198 if k == 'S4' else 172), 1220))
    if k == 'H3': return fig('On the page', pic(k + '-rest', (0, 0, 1440, 400), 1220)) + fig('Close-up of the account line', pic(k + '-rest', (600, 98, 760, 80), 1220))
    if k == 'H4': return fig('On the page', pic(k + '-rest', (0, 0, 1440, 230), 1220)) + fig('Close-up, left', pic(k + '-rest', (80, 0, 760, 102), 1200)) + fig('Close-up, right', pic(k + '-rest', (600, 0, 760, 102), 1200))
    return fig('On the page', pic(k + '-rest', (0, 0, 1440, 270), 1220)) + fig('Close-up, left', pic(k + '-rest', (80, 0, 640, 68), 1220)) + fig('Close-up, right', pic(k + '-rest', (720, 0, 640, 68), 1220))


def build():
    N = len(OPTS) + 2; pages = []; foot = lambda n: '<div class="ft"><span>Sentinel · navigation and header · options for review · 21 December 2026 · mockups, nothing is built</span><span>%d / %d</span></div>' % (n, N)
    groups = ''.join('<div class="grp"><h2>%s</h2>%s</div>' % (GROUP[g], ''.join('<div><b>%s</b>%s</div>' % (o[0], H.escape(o[1])) for o in OPTS if o[0][0] == g)) for g in 'LSH')
    pages.append('<section class="pg cover"><div class="bar"></div><h1>Navigation and header: 15 options</h1><p class="sub">Sentinel, Round 7. Drawn on the real Bookings page of Kentworth Biosciences at 1,440 px. '
                 'There are three groups, and one can be picked from each, for example L1 + S1 + H3. In every picture only that one piece differs from today\'s version. The last page shows three combinations.</p>'
                 '<div class="cols"><div class="left">' + groups + '<div class="note">The figures in L3, S4 and H3 were read from this account\'s pages; their short labels are placeholders. The account switch and the Ctrl K key are drawn, not built. Other sections, accounts and window sizes are not drawn.</div></div>'
                 '<div>' + fig("Today's version, for reference", pic('today-rest', (0, 0, 1440, 760), 790)) + '</div></div>' + foot(1) + '</section>')
    for i, (k, nm, d, g, c) in enumerate(OPTS):
        pages.append('<section class="pg"><div class="top"><div class="code %s">%s</div><div class="tt"><h1>%s<small>%s</small></h1><p>%s</p></div><div class="gc"><b>Gives</b><span>%s</span><b class="c">Costs</b><span>%s</span></div></div><div class="body">%s</div>%s</section>'
                     % (k[0], k, H.escape(nm), GROUP[k[0]], H.escape(d), H.escape(g), H.escape(c), body(k), foot(i + 2)))
    box = (0, 0, 1440, 620)
    pages.append('<section class="pg"><div class="top" style="height:62px"><div class="tt"><h1>Three ways they combine</h1><p style="max-width:1100px">Examples only; any option from one group can go with any option from the others.</p></div></div><div class="grid">'
                 + fig("Today's version", pic('today-rest', box, 604)) + fig('L1 Index tabs + S1 Headline, header as today', pic('X1-rest', box, 604))
                 + fig('L3 Account map + S2 Underlined tabs + H1 Command bar + H3 Vital signs', pic('X2-rest', box, 604)) + fig('L4 Full-height rail + S3 One line + H2 Account in the header', pic('X3-rest', box, 604))
                 + '</div>' + foot(N) + '</section>')
    return '<!doctype html><meta charset="utf-8"><title>Sentinel: navigation and header, 15 options (21 December 2026, mockups)</title><style>' + CSS + '</style>' + ''.join(pages)


async def main():
    f = HERE / 'pdf15.html'; f.write_text(build(), encoding='utf-8')
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page()
        await pg.goto('file://' + str(f)); await pg.wait_for_timeout(1500)
        over = await pg.evaluate("() => [...document.querySelectorAll('.pg')].map((s, i) => { const b = s.querySelector('.body, .grid, .cols'); const bot = b ? b.getBoundingClientRect().bottom - s.getBoundingClientRect().top : 0; return [i + 1, Math.round(bot)]; }).filter((x) => x[1] > 700)")
        print('pages whose content passes 700 px:', over)
        OUT.parent.mkdir(exist_ok=True)
        await pg.pdf(path=str(OUT), width='1280px', height='720px', print_background=True, margin={'top': '0', 'right': '0', 'bottom': '0', 'left': '0'})
        await b.close()
    print(OUT, OUT.stat().st_size)

asyncio.run(main())
