"""Simple, classic emblems for the section banners (18 Dec, late): one flat, front-on emblem per section, a few strokes each,
   shown four ways. Ankur turned down the isometric scenes ("more simple classic awesome").
     line  : a crisp line emblem
     water : a large faint watermark, cut by the banner's edges
     seal  : the emblem inside fine engraved rings
     echo  : a crisp emblem with its own faint echo behind
   Run:  python3 illo3.py   -> out5/*.png (the sheets) and out5/illo3.json (the SVG bodies, for r7b.js)."""
import math, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
BLUE, ORG = '#1F6FBF', '#FF7023'

# ── the five emblems, on a 100 x 100 field. Each part: (tag, attributes, role). Roles: b body (closed, white inside), d detail
#    line, af the one orange part, bd a small solid blue part ──
def pt(r, deg, c=50): t = math.radians(deg); return (c + r * math.cos(t), c + r * math.sin(t))
def e_compass():
    p = [('circle', dict(cx=50, cy=50, r=44), 'b')]
    for a in (0, 90, 180, 270): x0, y0 = pt(44, a); x1, y1 = pt(36.5, a); p.append(('line', dict(x1=x0, y1=y0, x2=x1, y2=y1), 'd'))
    p.append(('path', dict(d='M28 72 L44.4 44.4 L55.6 55.6Z'), 'b')); p.append(('path', dict(d='M72 28 L44.4 44.4 L55.6 55.6Z'), 'af'))
    p.append(('circle', dict(cx=50, cy=50, r=3.2), 'b'))
    return p
def e_coins():                                                     # one coin: the plainest sign for money
    return [('circle', dict(cx=50, cy=50, r=44), 'b'), ('circle', dict(cx=50, cy=50, r=36.5), 'd'),
            ('path', dict(d='M59.5 40.5 C58 34 53.5 31.5 49.5 31.5 C44 31.5 40 35 40 40 C40 46 45 48 50 50 C55.5 52 60.5 54.5 60.5 60 C60.5 65.5 56 68.5 50 68.5 C45 68.5 40.5 66 39.5 59.5'), 'a'),
            ('line', dict(x1=50, y1=25.5, x2=50, y2=74.5), 'a')]
def e_funnel():
    return [('path', dict(d='M12 10 H88 L61 44 V74 L39 82 V44Z'), 'b'), ('line', dict(x1=21.5, y1=22, x2=78.5, y2=22), 'd'), ('line', dict(x1=30.3, y1=33, x2=69.7, y2=33), 'd'),
            ('circle', dict(cx=50, cy=92.5, r=3.8), 'af')]
def e_rack():
    p = []
    for i, y in enumerate((12, 39, 66)):
        p.append(('rect', dict(x=10, y=y, width=80, height=22, rx=4), 'b')); p.append(('circle', dict(cx=22.5, cy=y + 11, r=3.1), 'af' if i == 1 else 'bd'))
        p.append(('line', dict(x1=56, y1=y + 11, x2=64, y2=y + 11), 'd')); p.append(('line', dict(x1=70, y1=y + 11, x2=78, y2=y + 11), 'd'))
    return p
def e_buoy():
    R, r = 44, 18.5
    p = [('path', dict(d=f'M{50 - R} 50 A{R} {R} 0 1 0 {50 + R} 50 A{R} {R} 0 1 0 {50 - R} 50Z M{50 - r} 50 A{r} {r} 0 1 0 {50 + r} 50 A{r} {r} 0 1 0 {50 - r} 50Z', **{'fill-rule': 'evenodd'}), 'b')]
    for a in (45, 135, 225, 315):
        (ax, ay), (bx, by), (cx, cy), (dx, dy) = pt(r, a - 12), pt(R, a - 12), pt(R, a + 12), pt(r, a + 12)
        p.append(('path', dict(d=f'M{ax:.2f} {ay:.2f} L{bx:.2f} {by:.2f} A{R} {R} 0 0 1 {cx:.2f} {cy:.2f} L{dx:.2f} {dy:.2f} A{r} {r} 0 0 0 {ax:.2f} {ay:.2f}Z'), 'af'))
    return p
EMBLEM = {'ov': e_compass, 'fin': e_coins, 'deals': e_funnel, 'ib': e_rack, 'svc': e_buoy}

class Out:
    """Collects markup and numbers each drawn part (--i) so that the page can draw it in."""
    def __init__(s): s.t = []; s.i = 0
    def add(s, markup, cls='s'):
        s.t.append(markup.replace('<@', f'<').replace('@>', f' class="{cls}" style="--i:{s.i}"' + (' pathLength="1"' if cls in ('s', 'f') else '') + '/>')); s.i += 1
def draw(o, k, cx, cy, size, sw, faint=0, crisp=True):
    """One emblem, size px across, centred on (cx, cy). faint > 0 draws it as a watermark of that opacity: one colour, no inside."""
    sc = size / 100; ox, oy = cx - size / 2, cy - size / 2
    o.t.append(f'<g transform="translate({ox:.1f} {oy:.1f}) scale({sc:.4f})" stroke-width="{sw / sc:.3f}"' + (f' opacity="{faint}"' if faint else '') + '>')
    for tag, at, role in EMBLEM[k]():
        a = ' '.join(f'{n}="{v:.2f}"' if isinstance(v, float) else f'{n}="{v}"' for n, v in at.items())
        if faint: sty = f' fill="{BLUE}"' if role in ('af', 'bd') else ''; cls = 'f' if role in ('af', 'bd') else 's'      # a watermark is drawn in like any other line
        elif role == 'b': sty = ' fill="#FFFFFF"'; cls = 'f'
        elif role == 'd': sty = ''; cls = 's'
        elif role == 'a': sty = f' stroke="{ORG}"'; cls = 'a'
        elif role == 'af': sty = f' fill="{ORG}" stroke="{ORG}"'; cls = 'a'
        else: sty = f' fill="{BLUE}" stroke="none"'; cls = 'a'
        o.add(f'<@{tag} {a}{sty}@>', cls)
    o.t.append('</g>')
def rosette(o, cx, cy, R0=61.5, A=7.6, k=20, M=6, n=360):
    """Engraved rings: M copies of one wavy ring, each a step out of phase, so that they weave into a band."""
    for j in range(M):
        ph = 2 * math.pi * j / M; pts = []
        for i in range(n):
            t = 2 * math.pi * i / n; r = R0 + A * math.sin(k * t + ph); pts.append(f'{cx + r * math.cos(t):.1f} {cy + r * math.sin(t):.1f}')
        o.add(f'<@path d="M{" L".join(pts)}Z" stroke-width=".55" opacity=".5"@>', 'a')

W, H = 600, 172
def t_line(k):
    o = Out(); draw(o, k, W - 76, H / 2, 108, 1.7); return o
def t_water(k, strength=.13):
    o = Out(); draw(o, k, W - 128, H / 2 + 8, 236, 2.6, faint=strength); return o
def t_seal(k):
    o = Out(); cx, cy = W - 96, H / 2
    o.add(f'<@circle cx="{cx}" cy="{cy}" r="73.5" fill="#FFFFFF" fill-opacity=".55"@>', 'f'); o.add(f'<@circle cx="{cx}" cy="{cy}" r="71.2" stroke-width=".55" opacity=".6"@>', 'a')
    rosette(o, cx, cy); o.add(f'<@circle cx="{cx}" cy="{cy}" r="51.8" stroke-width=".55" opacity=".6"@>', 'a'); o.add(f'<@circle cx="{cx}" cy="{cy}" r="49.2" fill="#FFFFFF"@>', 'f')
    draw(o, k, cx, cy, 56, 1.5); return o
def t_echo(k):
    o = Out(); draw(o, k, W - 62, H / 2 + 22, 250, 2.6, faint=.09); draw(o, k, W - 262, H / 2, 92, 1.7); return o
SETS = {'line': ('Line emblem', 'One crisp line emblem for the section, one orange detail', t_line),
        'water': ('Watermark', 'The emblem very large and very faint, cut by the banner, like a watermark on paper', t_water),
        'seal': ('Seal', 'The emblem inside fine engraved rings, like the seal on a certificate', t_seal),
        'echo': ('Emblem and echo', 'A crisp emblem with the same emblem large and faint behind it', t_echo)}
NAMES = {'ov': ('Overview', 'Health, value and what to watch'), 'fin': ('Financials', 'Bookings, renewals and lifetime value'), 'deals': ('Deals', 'Pipeline, pricing and win/loss'), 'ib': ('Install base', 'Fleet, lifecycle, capacity and reliability'), 'svc': ('Service', 'Cases, escalations and response')}
PAPER = 'radial-gradient(ellipse 44% 130% at 79% 58%,rgba(255,255,255,.92),rgba(255,255,255,0) 72%),radial-gradient(#C9D8EA 1.1px,transparent 1.3px) 0 0/18px 18px,linear-gradient(180deg,#F4F8FD,#EAF1FA)'

if __name__ == '__main__':
    import asyncio
    from playwright.async_api import async_playwright
    os.makedirs(os.path.join(HERE, 'out5'), exist_ok=True); data = {}
    for key, (name, what, fn) in SETS.items():
        art = {}
        for k in NAMES: o = fn(k); art[k] = ''.join(o.t)
        data[key] = {'w': W, 'h': H, 'stroke': BLUE, 'art': art}; print(key, {k: len(v) for k, v in art.items()})
    json.dump(data, open(os.path.join(HERE, 'out5/illo3.json'), 'w'))
    css = open(os.path.join(HERE, 'fonts.css')).read()
    def banner(k, body, cls='sb'):
        return (f'<div class="{cls}" style="background:{PAPER}"><div class="tt">{NAMES[k][0]}</div><div class="ln">{NAMES[k][1]}</div>'
                f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" fill="none" stroke="{BLUE}" stroke-linejoin="round" stroke-linecap="round">{body}</svg></div>')
    head = (f'<!doctype html><meta charset="utf-8"><style>{css} body{{margin:0;padding:22px 24px 10px;width:1280px;background:#fff;font-family:"Familjen Grotesk",sans-serif}}'
            ' .sb{position:relative;width:1280px;height:172px;margin:0 0 12px;overflow:hidden;border-bottom:1px solid #C9D8EA} .tt{position:absolute;left:28px;top:26px;font:600 26px/1.1 "Familjen Grotesk";color:#0E2238}'
            ' .ln{position:absolute;left:28px;top:62px;font:400 13.5px "Familjen Grotesk";color:#4A6079} svg{position:absolute;right:20px;top:0;overflow:visible}'
            ' .cap{margin:22px 0 10px;font:400 17px/1.3 "Familjen Grotesk";color:#4A6079} .cap b{font-weight:600;font-size:21px;color:#0E2238;margin-right:12px} h1{font:600 28px/1.2 "Familjen Grotesk";color:#0E2238;margin:0 0 2px}'
            ' .four{display:grid;grid-template-columns:634px 634px;gap:12px;margin:0 0 6px} .half{width:634px;height:86px;overflow:hidden} .half .sb{transform:scale(.4953);transform-origin:0 0;margin:0}</style>')
    pages = {}; one = head + '<h1>Section emblems: four simple ways</h1>'
    for n, key in enumerate(SETS, 1):
        name, what = SETS[key][0], SETS[key][1]; d = data[key]
        one += f'<div class="cap"><b>Option {n}: {name}</b><span>{what}</span></div>' + banner('fin', d['art']['fin']) + '<div class="four">' + ''.join(f'<div class="half">{banner(k, d["art"][k])}</div>' for k in ('ov', 'deals', 'ib', 'svc')) + '</div>'
        pages[f'Emblem option {n} - {name}'] = head + f'<h1>Option {n}: {name}</h1><div class="cap" style="margin-top:4px"><span>{what}</span></div>' + ''.join(banner(k, d['art'][k]) for k in NAMES)
    pages['Emblem options - all four'] = one
    async def shots():
        async with async_playwright() as p:
            b = await p.chromium.launch(); pg = await (await b.new_context(viewport={'width': 1328, 'height': 900}, device_scale_factor=1.5)).new_page()
            for name, html in pages.items():
                f = os.path.join(HERE, 'out5', name + '.html'); open(f, 'w').write(html); await pg.goto('file://' + f); await pg.evaluate('document.fonts.ready'); await pg.wait_for_timeout(250)
                await pg.screenshot(path=os.path.join(HERE, 'out5', name + '.png'), full_page=True)
            await b.close()
    asyncio.run(shots())
