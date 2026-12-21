"""Five static Blueprint illustrations for the section banners (18 Dec, evening). Not data: each is a small isometric scene
   that says what the section is about. Same vocabulary as the Blueprint look George liked: 30-degree boxes, white tops, two
   blue-grey sides, a thin blue line, a faint ground grid, orange for the one thing to notice.
   Run:  python3 illo.py   -> out3/illo.json (the SVG bodies, for r7b.js) and out3/illo.png (all five on their banners)."""
import math, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
C30, S30 = math.cos(math.radians(30)), .5
LINE, ORG = '#1F6FBF', '#FF7023'
TOP, LEFT, RIGHT, WASH = '#FFFFFF', '#EAF2FB', '#D7E6F7', '#CDE1F7'
EX, EY = math.sqrt(2) * C30, math.sqrt(2) * S30          # a circle on the ground becomes an ellipse with these half-axes per unit radius

class Scene:
    def __init__(s, k=15): s.k = k; s.items = []      # (kind, geometry, attributes, class): s = drawn line, f = filled face, a = accent
    def P(s, x, y, z=0): return ((x - y) * C30 * s.k, (x + y) * S30 * s.k - z * s.k)
    def path(s, pts, fill='none', close=True, cls='s', stroke=LINE, sw=1.3, dash=None, op=1):
        s.items.append(('p', [s.P(*p) for p in pts], dict(fill=fill, close=close, stroke=stroke, sw=sw, dash=dash, op=op), cls))
    def raw(s, pts2, fill='none', close=False, cls='s', stroke=LINE, sw=1.3, dash=None, op=1):
        s.items.append(('p', list(pts2), dict(fill=fill, close=close, stroke=stroke, sw=sw, dash=dash, op=op), cls))
    def line(s, a, b, **kw): s.path([a, b], close=False, **kw)
    def ell(s, c, r, fill='none', cls='s', stroke=LINE, sw=1.3, dash=None, op=1, a0=0, a1=360):
        cx, cy = s.P(*c); s.items.append(('e', (cx, cy, EX * r * s.k, EY * r * s.k, a0, a1), dict(fill=fill, stroke=stroke, sw=sw, dash=dash, op=op), cls))
    def dot(s, c, rpx=2.6, fill=ORG): cx, cy = s.P(*c); s.items.append(('c', (cx, cy, rpx), dict(fill=fill), 'a'))
    def on(s, c, r, deg, z=None):                                 # a point on a ground circle: deg is measured on screen, 0 = right, 90 = towards the viewer
        cx, cy = s.P(c[0], c[1], c[2] if z is None else z); t = math.radians(deg); return (cx + EX * r * s.k * math.cos(t), cy + EY * r * s.k * math.sin(t))
    def box(s, x, y, z, w, d, h, fills=(TOP, LEFT, RIGHT), dash=None, sw=1.3):
        s.path([(x, y, z + h), (x + w, y, z + h), (x + w, y + d, z + h), (x, y + d, z + h)], fills[0], cls='f', dash=dash, sw=sw)
        s.path([(x, y + d, z + h), (x + w, y + d, z + h), (x + w, y + d, z), (x, y + d, z)], fills[1], cls='f', dash=dash, sw=sw)
        s.path([(x + w, y, z + h), (x + w, y + d, z + h), (x + w, y + d, z), (x + w, y, z)], fills[2], cls='f', dash=dash, sw=sw)
    def cyl(s, x, y, z, r, h, fills=(TOP, LEFT), rings=(), sw=1.3):
        cx, cy0 = s.P(x, y, z); _, cy1 = s.P(x, y, z + h); rx, ry = EX * r * s.k, EY * r * s.k
        s.items.append(('cylbody', (cx, cy0, cy1, rx, ry), dict(fill=fills[1], stroke=LINE, sw=sw, dash=None, op=1), 'f'))
        for t in rings:                                              # the visible front half of a ring round the body
            _, cyr = s.P(x, y, z + h * t); s.items.append(('e', (cx, cyr, rx, ry, 0, 180), dict(fill='none', stroke=LINE, sw=1, dash=None, op=.75), 's'))
        s.items.append(('e', (cx, cy1, rx, ry, 0, 360), dict(fill=fills[0], stroke=LINE, sw=sw, dash=None, op=1), 'f'))
    def grid(s, x0, x1, y0, y1, step=2, op=.15):
        x = x0
        while x <= x1 + 1e-6: s.path([(x, y0), (x, y1)], close=False, cls='g', sw=.7, op=op); x += step
        y = y0
        while y <= y1 + 1e-6: s.path([(x0, y), (x1, y)], close=False, cls='g', sw=.7, op=op); y += step
    def marker(s, c, r=.34):
        n = len(s.items); s.ell(c, r, sw=1.2); s.dot(c, 1.5)
        for it in s.items[n:]: it[2]['nobb'] = True
    def flag(s, c, h=2.2):                                         # a pole with an orange pennant, standing at c
        x, y, z = c; s.line((x, y, z), (x, y, z + h)); a = s.P(x, y, z + h); s.raw([a, (a[0] + 13, a[1] + 4.5), (a[0], a[1] + 9)], fill=ORG, close=True, cls='a', stroke=ORG, sw=1)

    def svg(s, W, H, right=14, bottom=12):
        """Serialise, moved so the scene sits against the right and the bottom of a W x H box. Each drawn element carries --i, its place in the build order."""
        xs, ys = [], []
        for kind, g, a, cls in s.items:
            if cls == 'g' or a.get('nobb'): continue
            if kind == 'p': xs += [p[0] for p in g]; ys += [p[1] for p in g]
            elif kind == 'e': xs += [g[0] - g[2], g[0] + g[2]]; ys += [g[1] - g[3], g[1] + g[3]]
            elif kind == 'c': xs += [g[0] - g[2], g[0] + g[2]]; ys += [g[1] - g[2], g[1] + g[2]]
            elif kind == 'cylbody': xs += [g[0] - g[3], g[0] + g[3]]; ys += [g[2] - g[4], g[1] + g[4]]
        sc = min(1.0, (H - 2 * bottom) / (max(ys) - min(ys)), 540 / (max(xs) - min(xs)))        # shrink to fit; never enlarge
        tx, ty = W - right - max(xs) * sc, (H - (max(ys) - min(ys)) * sc) / 2 - min(ys) * sc + 2; out = []; i = 0
        def T(g, kind):
            if kind == 'p': return [(x * sc, y * sc) for x, y in g]
            if kind == 'e': return (g[0] * sc, g[1] * sc, g[2] * sc, g[3] * sc, g[4], g[5])
            if kind == 'c': return (g[0] * sc, g[1] * sc, g[2])
            return (g[0] * sc, g[1] * sc, g[2] * sc, g[3] * sc, g[4] * sc)
        s.items = [(kind, T(g, kind), a, cls) for kind, g, a, cls in s.items]
        def st(a, cls, i):
            d = f' stroke-dasharray="{a["dash"]}"' if a.get('dash') else ''; o = f' opacity="{a["op"]}"' if a.get('op', 1) != 1 else ''
            base = (f' fill="{a["fill"]}"' if a.get('fill', 'none') != 'none' else '') + (f' stroke="{a["stroke"]}"' if a.get('stroke', LINE) != LINE else '') + (f' stroke-width="{a["sw"]}"' if a.get('sw', 1.3) != 1.3 else '')
            c = cls if not a.get('dash') else 'a'                  # dashed lines cannot be drawn in with the dash trick: they fade in instead
            return f' class="{c}" style="--i:{i}"' + base + d + o + ('' if c in ('a', 'g') else ' pathLength="1"')
        def f(v): return f'{v:.1f}'
        for kind, g, a, cls in s.items:
            if a.get('nobb') and kind in ('e', 'c') and not (10 < g[0] + tx < W - 10 and 10 < g[1] + ty < H - 8): continue      # a ground marker that would be cut by the banner's edge is left out
            if kind == 'p': dd = 'M' + ' L'.join(f'{f(x + tx)} {f(y + ty)}' for x, y in g) + ('Z' if a['close'] else ''); out.append(f'<path d="{dd}"{st(a, cls, i)}/>')
            elif kind == 'e':
                cx, cy, rx, ry, a0, a1 = g; cx += tx; cy += ty
                if a1 - a0 >= 360: out.append(f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(rx)}" ry="{f(ry)}"{st(a, cls, i)}/>')
                else:
                    p0 = (cx + rx * math.cos(math.radians(a0)), cy + ry * math.sin(math.radians(a0))); p1 = (cx + rx * math.cos(math.radians(a1)), cy + ry * math.sin(math.radians(a1)))
                    out.append(f'<path d="M{f(p0[0])} {f(p0[1])} A{f(rx)} {f(ry)} 0 {1 if a1 - a0 > 180 else 0} 1 {f(p1[0])} {f(p1[1])}"{st(a, cls, i)}/>')
            elif kind == 'c': out.append(f'<circle cx="{f(g[0] + tx)}" cy="{f(g[1] + ty)}" r="{g[2]}" class="a" style="--i:{i}" fill="{a["fill"]}" stroke="none"/>')
            elif kind == 'cylbody':
                cx, cy0, cy1, rx, ry = g; cx += tx; cy0 += ty; cy1 += ty
                out.append(f'<path d="M{f(cx - rx)} {f(cy1)} L{f(cx - rx)} {f(cy0)} A{f(rx)} {f(ry)} 0 0 0 {f(cx + rx)} {f(cy0)} L{f(cx + rx)} {f(cy1)}"{st(a, cls, i)}/>')
            if cls != 'g': i += 1
        return ''.join(out), i

def chassis(s, x, y, n, w=6, d=4, h=1.05, step=1.3, dash=None):
    for i in range(n):
        s.box(x, y, i * step, w, d, h, dash=dash)
        if not dash: s.dot((x + w * .12, y + d, i * step + h * .5), 2.4); s.line((x + w * .26, y + d, i * step + h * .5), (x + w * .62, y + d, i * step + h * .5), sw=1, op=.55)

def scene_ib():                                                    # racks of arrays, wired together, and a tank for capacity
    s = Scene(); s.grid(-6, 34, -22, 20)
    s.line((6, 14, 0), (9.5, 7, 0), stroke=ORG, dash='4 5', sw=1.4); s.line((15.5, 5, 0), (18, -3, 0), stroke=ORG, dash='4 5', sw=1.4); s.line((24, -3.5, 0), (25.2, -11.2, 0), stroke=ORG, dash='4 5', sw=1.4)
    chassis(s, 0, 12, 3); chassis(s, 9.5, 3, 5); chassis(s, 18, -5.5, 2)
    s.cyl(27.5, -13.5, 0, 2.3, 4.4, rings=(.34, .67))
    for c in ((-3, 8, 0), (8, -3, 0), (17, 2.5, 0), (30, -8, 0)): s.marker(c)
    return s
def scene_fin():                                                   # a ledger, stacks of coin, and blocks that climb
    s = Scene(); s.grid(-6, 34, -22, 22)
    s.box(-1, 11.5, 0, 7.5, 5.2, .25)
    for j, yy in enumerate((12.5, 13.5, 14.5, 15.5)): s.line((0, yy, .25), (4.6 if j % 2 else 5.5, yy, .25), sw=1, op=.6)
    s.line((3.6, 15.9, .25), (5.5, 15.9, .25), stroke=ORG, sw=1.6)
    for (x, y, h) in ((11, 4.5, 1.6), (14.6, 1.6, 3.2), (18.2, -1.3, 4.8)): s.cyl(x, y, 0, 1.55, h, rings=[t / (h / .4) for t in range(1, int(h / .4 + .01))])
    for i, h in enumerate((1.4, 2.5, 3.7)): s.box(23 + i * 2.7, -8 - i * 2.7, 0, 2.1, 2.1, h, fills=(TOP, LEFT, RIGHT) if i < 2 else (TOP, WASH, '#A6C9EE'))
    a, b = s.P(23.4, -7.6, 2.7), s.P(30.9, -13.6, 5.9)
    s.raw([a, b], stroke=ORG, sw=1.6, cls='a'); s.raw([(b[0] - 9, b[1] + .2), b, (b[0] - 4.2, b[1] + 8)], stroke=ORG, sw=1.6, cls='a')
    for c in ((8.5, 9.5, 0), (21, 1.5, 0), (32, -9, 0)): s.marker(c)
    return s
def scene_deals():                                                 # deals drop into a funnel, cross the stages, and one reaches the podium
    s = Scene(); s.grid(-6, 34, -22, 22)
    fx, fy = 2.5, 11.5
    for i in range(5): x, y = 8 + i * 2.9, 6.6 - i * 2.9; s.box(x, y, 0, 1.9, 1.9, .28, fills=(TOP, LEFT, RIGHT) if i != 2 else (WASH, '#A6C9EE', '#8AB7E7'))
    s.line((fx + 1.2, fy - 1.2, 0), (8, 8.5, 0), stroke=ORG, dash='4 5', sw=1.4); s.line((21.6, -5.4, 0), (23.4, -7.2, 0), stroke=ORG, dash='4 5', sw=1.4)
    s.box(8 + 2 * 2.9 + .4, 6.6 - 2 * 2.9 + .4, .28, 1.1, 1.1, 1.1)
    for (dx, dy, z) in ((-1.7, -.3, 5.5), (.3, .9, 6.3), (1.6, -1.2, 7.0)): s.box(fx + dx, fy + dy, z, 1.0, 1.0, 1.0)
    s.cyl(fx, fy, .2, .75, 1.3)
    l0, r0 = s.on((fx, fy, 4.4), 3.2, 180), s.on((fx, fy, 4.4), 3.2, 0); l1, r1 = s.on((fx, fy, 1.5), .75, 180), s.on((fx, fy, 1.5), .75, 0)
    s.raw([l0, l1, r1, r0], fill=LEFT, close=True, cls='f'); s.ell((fx, fy, 3.0), 2.0, a0=0, a1=180, sw=1, op=.7); s.ell((fx, fy, 4.4), 3.2, fill=TOP, cls='f'); s.ell((fx, fy, 4.4), 2.3, sw=1, op=.6)
    px, py = 24, -10.5
    for i, h in enumerate((1.3, 2.3, .8)): s.box(px + i * 2.3, py - i * 2.3, 0, 2.3, 2.3, h)
    s.flag((px + 2.3 + 1.15, py - 2.3 + 1.15, 2.3)); s.dot((px + 2.3 + 1.15, py - 2.3 + 1.15, 2.3), 2)
    for c in ((-2.5, 7, 0), (15, 6.5, 0), (31, -8, 0)): s.marker(c)
    return s
def scene_svc():                                                   # a pile of tickets, a clock for response time, a lifebuoy
    s = Scene(); s.grid(-6, 34, -22, 22)
    s.line((6.5, 12.5, 0), (10.5, 6.5, 0), stroke=ORG, dash='4 5', sw=1.4); s.line((16, 2.5, 0), (20, -4, 0), stroke=ORG, dash='4 5', sw=1.4)
    for i in range(4): s.box(0 + i * .38, 11 - i * .22, i * .5, 6, 3.9, .3)
    z = 1.8; x0, y0 = 1.14, 10.34
    for j, yy in enumerate((.8, 1.6, 2.4)): s.line((x0 + .7, y0 + yy, z), (x0 + (3.4 if j == 1 else 4.3), y0 + yy, z), sw=1, op=.6)
    c = s.P(x0 + 5.2, y0 + 3.1, z); s.items.append(('c', (c[0], c[1], 4.6), dict(fill=ORG), 'a')); s.raw([(c[0] - 2.2, c[1]), (c[0] - .6, c[1] + 1.7), (c[0] + 2.3, c[1] - 1.6)], stroke='#fff', sw=1.3, cls='a')
    cx, cy = 13, 4.5; s.cyl(cx, cy, 0, 2.7, 1.0)
    for d in range(0, 360, 30): a, b = s.on((cx, cy, 1.0), 2.7 * .82, d), s.on((cx, cy, 1.0), 2.7 * .95, d); s.raw([a, b], sw=1, op=.7)
    o = s.P(cx, cy, 1.0); s.raw([o, s.on((cx, cy, 1.0), 1.7, 250)], sw=1.4); s.raw([o, s.on((cx, cy, 1.0), 1.25, 340)], stroke=ORG, sw=1.6, cls='a'); s.dot((cx, cy, 1.0), 1.8, LINE)
    bx, by = 23, -6; s.cyl(bx, by, 0, 2.8, .7); s.ell((bx, by, .7), 1.45, fill=LEFT, cls='f')
    for d in (25, 115, 205, 295): a, b = s.on((bx, by, .7), 1.45, d), s.on((bx, by, .7), 2.8, d); a2, b2 = s.on((bx, by, .7), 1.45, d + 26), s.on((bx, by, .7), 2.8, d + 26); s.raw([a, b, b2, a2], fill=ORG, close=True, cls='a', stroke=ORG, sw=.8)
    for c in ((-3, 9, 0), (9.5, 11, 0), (20, 2, 0), (29, -2, 0)): s.marker(c)
    return s
def scene_ov():                                                    # a lookout over the whole account: rings on the ground, a beacon, one thing flagged, and the notes beside it
    s = Scene(); s.grid(-12, 34, -22, 26)
    cx, cy = 19, -4
    for i, (x, y) in enumerate(((0.4, 14.6), (3.4, 11.6), (6.4, 8.6))): s.box(x, y, 0, 2.5, 2.5, .35); s.line((x + .5, y + .9, .35), (x + 2, y + .9, .35), sw=1, op=.6, stroke=ORG if i == 1 else LINE); s.line((x + .5, y + 1.6, .35), (x + 1.5, y + 1.6, .35), sw=1, op=.45)
    s.line((9.4, 9.6, 0), (cx - 4.6, cy + 4.9, 0), stroke=ORG, dash='4 5', sw=1.4)
    a = s.on((cx, cy, 0), 6.3, 205); b = s.on((cx, cy, 0), 6.3, 250); o = s.P(cx, cy, 0)
    s.items.append(('p', [o, a, b], dict(fill=WASH, close=True, stroke='none', sw=0, dash=None, op=.6), 'a'))
    for r in (6.3, 4.3, 2.3): s.ell((cx, cy, 0), r, sw=1.3 if r > 6 else 1, op=1 if r > 6 else .7)
    s.line((cx - 6.3, cy, 0), (cx + 6.3, cy, 0), sw=1, op=.45); s.line((cx, cy - 6.3, 0), (cx, cy + 6.3, 0), sw=1, op=.45)
    for (dx, dy, h) in ((-5.2, -1.4, 1.0), (3.6, -2.6, 1.6), (-2.8, 3.6, .8)): s.box(cx + dx, cy + dy, 0, 1.1, 1.1, h)
    s.cyl(cx, cy, 0, .8, 3.0, rings=(.5,)); s.dot((cx, cy, 3.0), 3.2); t = s.P(cx, cy, 3.0)
    for r in (9, 15): s.items.append(('e', (t[0], t[1], r, r, 215, 325), dict(fill='none', stroke=ORG, sw=1.3, dash=None, op=.9 if r < 10 else .55, nobb=True), 'a'))
    s.box(cx + 2.6, cy + 2.2, 0, 1.1, 1.1, 1.3, fills=(TOP, WASH, '#A6C9EE')); s.flag((cx + 3.15, cy + 2.75, 1.3), 1.9)
    for c in ((30, -14, 0), (27, 3, 0), (10, 3, 0)): s.marker(c)
    return s

SCENES = {'ov': scene_ov, 'fin': scene_fin, 'deals': scene_deals, 'ib': scene_ib, 'svc': scene_svc}
W, H = 600, 164
if __name__ == '__main__':
    import asyncio
    from playwright.async_api import async_playwright
    os.makedirs(os.path.join(HERE, 'out3'), exist_ok=True); art = {}
    for k, fn in SCENES.items(): body, n = fn().svg(W, H); art[k] = body; print(k, n, 'elements', len(body), 'chars')
    json.dump({'w': W, 'h': H, 'art': art}, open(os.path.join(HERE, 'out3/illo.json'), 'w'))
    NAMES = {'ov': ('Overview', 'Health, value and what to watch'), 'fin': ('Financials', 'Bookings, renewals and lifetime value'), 'deals': ('Deals', 'Pipeline, pricing and win/loss'), 'ib': ('Install base', 'Fleet, lifecycle, capacity and reliability'), 'svc': ('Service', 'Cases, escalations and response')}
    css = open(os.path.join(HERE, 'fonts.css')).read()
    rows = ''.join(f'<div class="sb"><div class="tt">{NAMES[k][0]}</div><div class="ln">{NAMES[k][1]}</div><svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" fill="none" stroke="#1F6FBF" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round">{art[k]}</svg></div>' for k in SCENES)
    html = f'<!doctype html><meta charset="utf-8"><style>{css} body{{margin:0;background:#fff;font-family:"Familjen Grotesk",sans-serif}} .sb{{position:relative;width:1280px;height:172px;margin:0 0 14px;overflow:hidden;border-bottom:1px solid #C9D8EA;background:radial-gradient(#C9D8EA 1.1px,transparent 1.3px) 0 0/18px 18px,linear-gradient(180deg,#F4F8FD,#EAF1FA)}} .tt{{position:absolute;left:28px;top:26px;font:600 26px/1.1 "Familjen Grotesk";color:#0E2238}} .ln{{position:absolute;left:28px;top:62px;font:400 13.5px "Familjen Grotesk";color:#4A6079}} svg{{position:absolute;right:20px;top:4px;overflow:visible}}</style>{rows}'
    open(os.path.join(HERE, 'illo.html'), 'w').write(html)
    async def shot():
        async with async_playwright() as p:
            b = await p.chromium.launch(); pg = await (await b.new_context(viewport={'width': 1280, 'height': 940})).new_page(); await pg.goto('file://' + os.path.join(HERE, 'illo.html')); await pg.evaluate('document.fonts.ready'); await pg.wait_for_timeout(300)
            await pg.screenshot(path=os.path.join(HERE, 'out3/illo.png'), full_page=True); await b.close()
    asyncio.run(shot())
