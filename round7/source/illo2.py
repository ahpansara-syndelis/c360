"""Lighter illustrations for the section banners: three treatments to choose from (18 Dec, late).
   1  line : the same scenes as before, drawn lighter: a thinner, paler line, white faces, fewer parts, no ground grid
   2  soft : the same scenes with soft graded faces, a soft shadow on the floor and a glow under the orange accent
   3  hero : one large object per section with one or two small companions, soft graded faces
   Run:  python3 illo2.py   -> out4/*.png (the sheets) and out4/illo2.json (the SVG bodies, for r7b.js)."""
import math, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
C30, S30 = math.cos(math.radians(30)), .5
ORG = '#FF7023'
EX, EY = math.sqrt(2) * C30, math.sqrt(2) * S30
STY = {
    'line': dict(stroke='#6FA2DA', sw=1.0, soft=False, det=.7, acc=1.3,
                 face=dict(top='#FFFFFF', left='#FFFFFF', right='#F0F5FC', cyl='#FFFFFF'),
                 hot=dict(top='#FFFFFF', left='#E9F1FB', right='#D9E7F8', cyl='#E9F1FB')),
    'soft': dict(stroke='#5B95D6', sw=.9, soft=True, det=.6, acc=1.4,
                 face=dict(top='url(#r7i-t)', left='url(#r7i-l)', right='url(#r7i-r)', cyl='url(#r7i-c)'),
                 hot=dict(top='url(#r7i-ht)', left='url(#r7i-hl)', right='url(#r7i-hr)', cyl='url(#r7i-hc)')),
}
def _lg(i, a, b, c=None, horiz=False):
    stops = f'<stop offset="0" stop-color="{a}"/>' + (f'<stop offset=".42" stop-color="{c}"/>' if c else '') + f'<stop offset="1" stop-color="{b}"/>'
    return f'<linearGradient id="r7i-{i}" x1="0" y1="0" x2="{1 if horiz or i in ("t", "ht") else 0}" y2="{0 if horiz else 1}">{stops}</linearGradient>'
DEFS = ('<defs>' + _lg('t', '#FFFFFF', '#EDF4FD') + _lg('l', '#DCEAFA', '#F5F9FE') + _lg('r', '#C2DAF4', '#EAF2FC') + _lg('c', '#E3EEFB', '#C9DEF5', '#FBFDFF', True)
        + _lg('ht', '#FFFFFF', '#DCEBFB') + _lg('hl', '#BCD7F4', '#E2EEFB') + _lg('hr', '#93BEEC', '#CFE2F8') + _lg('hc', '#BCD7F4', '#9CC4EE', '#EAF3FD', True)
        + '<filter id="r7i-b" x="-20%" y="-80%" width="140%" height="260%"><feGaussianBlur stdDeviation="6"/></filter>'
        + '<filter id="r7i-g" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="5"/></filter></defs>')

class Scene:
    def __init__(s, sty, k=15): s.sty = STY[sty]; s.k = k; s.items = []; s.sh = []; s.op = 1
    def P(s, x, y, z=0): return ((x - y) * C30 * s.k, (x + y) * S30 * s.k - z * s.k)
    def _add(s, kind, geo, cls, **a): a['op'] = a.get('op', 1) * s.op; s.items.append((kind, geo, a, cls))
    def poly(s, pts3, fill='none', cls='s', close=True, **a): s._add('p', [s.P(*p) for p in pts3], cls, fill=fill, close=close, **a)
    def raw(s, pts2, fill='none', cls='s', close=False, **a): s._add('p', list(pts2), cls, fill=fill, close=close, **a)
    def line(s, a, b, **kw): s.poly([a, b], close=False, **kw)
    def det(s, a, b, **kw): s.line(a, b, sw=.9, op=s.sty['det'], **kw)                          # a detail line
    def acc(s, a, b, dash=None): s.line(a, b, stroke=ORG, sw=s.sty['acc'], dash=dash, cls='a')  # an orange line
    def ell(s, c, r, fill='none', cls='s', a0=0, a1=360, **a): cx, cy = s.P(*c); s._add('e', (cx, cy, EX * r * s.k, EY * r * s.k, a0, a1), cls, fill=fill, **a)
    def on(s, c, r, deg): cx, cy = s.P(*c); t = math.radians(deg); return (cx + EX * r * s.k * math.cos(t), cy + EY * r * s.k * math.sin(t))
    def glow(s, c2, rpx):
        if s.sty['soft']: s._add('gl', (c2[0], c2[1], rpx), 'a')
    def dot(s, c, rpx=2.2, fill=ORG, glow=False):
        c2 = s.P(*c)
        if glow: s.glow(c2, rpx * 3.4)
        s._add('c', (c2[0], c2[1], rpx), 'a', fill=fill)
    def shadow(s, kind, geo, op=1):
        if s.sty['soft']: s.sh.append((kind, geo, op * s.op))
    def box(s, x, y, z, w, d, h, hot=False, shadow=True):
        F = s.sty['hot' if hot else 'face']
        if shadow: s.shadow('p', [s.P(x, y), s.P(x + w, y), s.P(x + w, y + d), s.P(x, y + d)], 1 if z < .6 else .5)
        s.poly([(x, y, z + h), (x + w, y, z + h), (x + w, y + d, z + h), (x, y + d, z + h)], F['top'], cls='f')
        s.poly([(x, y + d, z + h), (x + w, y + d, z + h), (x + w, y + d, z), (x, y + d, z)], F['left'], cls='f')
        s.poly([(x + w, y, z + h), (x + w, y + d, z + h), (x + w, y + d, z), (x + w, y, z)], F['right'], cls='f')
    def cyl(s, x, y, z, r, h, rings=(), hot=False, shadow=True):
        F = s.sty['hot' if hot else 'face']; cx, cy0 = s.P(x, y, z); _, cy1 = s.P(x, y, z + h); rx, ry = EX * r * s.k, EY * r * s.k
        if shadow: g = s.P(x, y, 0); s.shadow('e', (g[0], g[1], rx, ry), 1 if z < .6 else .5)
        s._add('cb', (cx, cy0, cy1, rx, ry), 'f', fill=F['cyl'])
        for t in rings: _, cyr = s.P(x, y, z + h * t); s._add('e', (cx, cyr, rx, ry, 0, 180), 's', fill='none', sw=.8, op=s.sty['det'] * .8)
        s._add('e', (cx, cy1, rx, ry, 0, 360), 'f', fill=F['top'])
    def flag(s, c, h=2.2):
        x, y, z = c; s.line((x, y, z), (x, y, z + h)); a = s.P(x, y, z + h); s.raw([a, (a[0] + 13, a[1] + 4.5), (a[0], a[1] + 9)], fill=ORG, close=True, cls='a', stroke=ORG, sw=1)
    def arrow(s, a, b, head=9):
        dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy); ux, uy = dx / L, dy / L; px, py = -uy, ux; w = s.sty['acc'] + .25
        s.raw([a, b], stroke=ORG, sw=w, cls='a'); s.raw([(b[0] - head * ux + head * .5 * px, b[1] - head * uy + head * .5 * py), b, (b[0] - head * ux - head * .5 * px, b[1] - head * uy - head * .5 * py)], stroke=ORG, sw=w, cls='a')

    def svg(s, W, H, pad=10, maxw=560, right=18, cap=1.0):
        """Serialise: the scene is scaled to fit the banner's height, set against the right edge and centred on the height. Each
           drawn part carries --i, its place in the build order, and pathLength 1 so that it can be drawn in."""
        xs, ys = [], []
        for kind, g, a, cls in s.items:
            if a.get('nobb') or kind == 'gl': continue
            if kind == 'p': xs += [p[0] for p in g]; ys += [p[1] for p in g]
            elif kind == 'e': xs += [g[0] - g[2], g[0] + g[2]]; ys += [g[1] - g[3], g[1] + g[3]]
            elif kind == 'c': xs += [g[0] - g[2], g[0] + g[2]]; ys += [g[1] - g[2], g[1] + g[2]]
            elif kind == 'cb': xs += [g[0] - g[3], g[0] + g[3]]; ys += [g[2] - g[4], g[1] + g[4]]
        sc = min(cap, (H - 2 * pad) / (max(ys) - min(ys)), maxw / (max(xs) - min(xs)))
        tx, ty = W - right - max(xs) * sc, (H - (max(ys) - min(ys)) * sc) / 2 - min(ys) * sc
        X = lambda v: f'{v * sc + tx:.1f}'; Y = lambda v: f'{v * sc + ty:.1f}'; R = lambda v: f'{v * sc:.1f}'
        out = []; i = 1; st0 = s.sty
        if st0['soft']:
            sh = ''
            for kind, g, op in s.sh:
                o = f' opacity="{op:.2f}"' if op != 1 else ''
                if kind == 'p': sh += '<path d="M' + ' L'.join(f'{X(x + 3)} {Y(y + 4)}' for x, y in g) + f'Z"{o}/>'
                else: sh += f'<ellipse cx="{X(g[0] + 3)}" cy="{Y(g[1] + 4)}" rx="{R(g[2])}" ry="{R(g[3])}"{o}/>'
            out.append(DEFS + f'<g class="a" style="--i:0" stroke="none" fill="#2A6FBF" opacity=".17" filter="url(#r7i-b)">{sh}</g>')
        def attrs(a, cls, i):
            dashed = bool(a.get('dash')); c = 'a' if dashed else cls
            t = f' class="{c}" style="--i:{i}"'
            if a.get('fill', 'none') != 'none': t += f' fill="{a["fill"]}"'
            if a.get('stroke'): t += f' stroke="{a["stroke"]}"'
            if a.get('sw') and a['sw'] != st0['sw']: t += f' stroke-width="{a["sw"]}"'
            if dashed: t += f' stroke-dasharray="{a["dash"]}"'
            if a.get('op', 1) != 1: t += f' opacity="{a["op"]:.2f}"'
            return t + ('' if c == 'a' else ' pathLength="1"')
        for kind, g, a, cls in s.items:
            if kind == 'p': out.append('<path d="M' + ' L'.join(f'{X(x)} {Y(y)}' for x, y in g) + ('Z' if a['close'] else '') + f'"{attrs(a, cls, i)}/>')
            elif kind == 'e':
                cx, cy, rx, ry, a0, a1 = g
                if a1 - a0 >= 360: out.append(f'<ellipse cx="{X(cx)}" cy="{Y(cy)}" rx="{R(rx)}" ry="{R(ry)}"{attrs(a, cls, i)}/>')
                else:
                    p0 = (cx + rx * math.cos(math.radians(a0)), cy + ry * math.sin(math.radians(a0))); p1 = (cx + rx * math.cos(math.radians(a1)), cy + ry * math.sin(math.radians(a1)))
                    out.append(f'<path d="M{X(p0[0])} {Y(p0[1])} A{R(rx)} {R(ry)} 0 {1 if a1 - a0 > 180 else 0} 1 {X(p1[0])} {Y(p1[1])}"{attrs(a, cls, i)}/>')
            elif kind == 'c': out.append(f'<circle cx="{X(g[0])}" cy="{Y(g[1])}" r="{max(1.2, g[2] * sc):.1f}" class="a" style="--i:{i}" fill="{a["fill"]}" stroke="none"' + (f' opacity="{a["op"]:.2f}"' if a.get('op', 1) != 1 else '') + '/>')
            elif kind == 'gl': out.append(f'<circle cx="{X(g[0])}" cy="{Y(g[1])}" r="{R(g[2])}" class="a" style="--i:{i}" fill="{ORG}" stroke="none" opacity=".34" filter="url(#r7i-g)"/>')
            elif kind == 'cb':
                cx, cy0, cy1, rx, ry = g
                out.append(f'<path d="M{X(cx - rx)} {Y(cy1)} L{X(cx - rx)} {Y(cy0)} A{R(rx)} {R(ry)} 0 0 0 {X(cx + rx)} {Y(cy0)} L{X(cx + rx)} {Y(cy1)}"{attrs(a, cls, i)}/>')
            i += 1
        return ''.join(out), i

# ── the objects ──
def at(u, v): return (v + u, v - u)                               # u runs level across the banner, v runs towards the viewer
def chassis(s, x, y, n, w=6, d=4, h=1.05, step=1.3, hot=None):
    for i in range(n):
        z = i * step; s.box(x, y, z, w, d, h, hot=(hot == i), shadow=(i == 0))
        s.dot((x + w * .12, y + d, z + h * .5), 2.0, glow=(hot == i)); s.det((x + w * .26, y + d, z + h * .5), (x + w * .55, y + d, z + h * .5))
def coins(s, x, y, r, h, hot=False, every=.55):
    n = max(1, int(round(h / every))); s.cyl(x, y, 0, r, h, rings=[i / n for i in range(1, n)], hot=hot); s.ell((x, y, h), r * .6, sw=.9, op=s.sty['det'])
def ledger(s, x, y, w=7.5, d=5.2):
    s.box(x, y, 0, w, d, .25)
    for j in range(3): yy = y + 1 + j * 1.05; s.det((x + 1, yy, .25), (x + (w - 2.9 if j % 2 else w - 2), yy, .25))
    s.acc((x + w - 2.9, y + d - .8, .25), (x + w - 1, y + d - .8, .25))
def tickets(s, x, y, n=3):
    for i in range(n): s.box(x + i * .38, y - i * .22, i * .5, 6, 3.9, .3, shadow=(i == 0))
    z = (n - 1) * .5 + .3; x0, y0 = x + (n - 1) * .38, y - (n - 1) * .22
    for j, yy in enumerate((.8, 1.6, 2.4)): s.det((x0 + .7, y0 + yy, z), (x0 + (3.4 if j == 1 else 4.3), y0 + yy, z))
    c = s.P(x0 + 5.2, y0 + 3.1, z); s.glow(c, 11); s._add('c', (c[0], c[1], 4.6), 'a', fill=ORG); s.raw([(c[0] - 2.2, c[1]), (c[0] - .6, c[1] + 1.7), (c[0] + 2.3, c[1] - 1.6)], stroke='#fff', sw=1.3, cls='a')
def clock(s, cx, cy, r=2.7, h=1.0):
    s.cyl(cx, cy, 0, r, h)
    for d in range(0, 360, 30): s.raw([s.on((cx, cy, h), r * .82, d), s.on((cx, cy, h), r * .94, d)], sw=.9, op=s.sty['det'])
    o = s.P(cx, cy, h); s.raw([o, s.on((cx, cy, h), r * .62, 250)], sw=1.3); s.raw([o, s.on((cx, cy, h), r * .46, 340)], stroke=ORG, sw=1.5, cls='a'); s.dot((cx, cy, h), 1.7, fill=s.sty['stroke'])
def buoy(s, bx, by, R=2.8, r=1.45, h=.7):
    s.cyl(bx, by, 0, R, h); s.ell((bx, by, h), r, fill=s.sty['face']['right'], cls='f')
    for d in (25, 115, 205, 295):
        pts = [s.on((bx, by, h), r, d + 4)] + [s.on((bx, by, h), R, d + 4 + t) for t in (0, 6, 12, 18)] + [s.on((bx, by, h), r, d + 22)]
        s.raw(pts, fill=ORG, close=True, cls='a', stroke=ORG, sw=.8, op=.88)
def funnel(s, fx, fy, R, r, z0, z1, z2):
    s.cyl(fx, fy, z0, r, z1 - z0)
    l0, r0 = s.on((fx, fy, z2), R, 180), s.on((fx, fy, z2), R, 0); l1, r1 = s.on((fx, fy, z1), r, 180), s.on((fx, fy, z1), r, 0)
    s.raw([l0, l1, r1, r0], fill=s.sty['face']['cyl'], close=True, cls='f'); s.ell((fx, fy, (z1 + z2) / 2), (R + r) / 2, a0=0, a1=180, sw=.8, op=s.sty['det'])
    s.ell((fx, fy, z2), R, fill=s.sty['face']['top'], cls='f'); s.ell((fx, fy, z2), R * .72, sw=.9, op=s.sty['det']); s.ell((fx, fy, z2), R * .2, fill=s.sty['face']['right'], cls='f', sw=.8)
def notes(s, pts, w=2.5):
    for i, (x, y) in enumerate(pts):
        s.box(x, y, 0, w, w, .35); s.line((x + .5, y + .9, .35), (x + w - .5, y + .9, .35), sw=.9, op=1 if i == 1 else s.sty['det'], stroke=ORG if i == 1 else None, cls='a' if i == 1 else 's')
        s.det((x + .5, y + 1.6, .35), (x + w - 1, y + 1.6, .35))
def radar(s, cx, cy, R=6.3):
    q = R / 6.3; s.shadow('e', s.P(cx, cy) + (EX * R * s.k * .96, EY * R * s.k * .96), .7)
    s.ell((cx, cy, 0), R, fill=s.sty['face']['top'], cls='f')
    s.raw([s.P(cx, cy, 0), s.on((cx, cy, 0), R, 205), s.on((cx, cy, 0), R, 228), s.on((cx, cy, 0), R, 250)], fill='#CDE1F7', close=True, cls='a', stroke='none', op=.55)
    for r in (4.3 * q, 2.3 * q): s.ell((cx, cy, 0), r, sw=.9, op=s.sty['det'])
    s.det((cx - R, cy, 0), (cx + R, cy, 0)); s.det((cx, cy - R, 0), (cx, cy + R, 0))
    for (dx, dy, h) in ((-5.2, -1.4, 1.0), (3.6, -2.6, 1.6), (-2.8, 3.6, .8)): s.box(cx + dx * q, cy + dy * q, 0, 1.1 * q, 1.1 * q, h * q, shadow=False)
    s.cyl(cx, cy, 0, .8 * q, 3.0 * q, rings=(.5,), shadow=False); s.dot((cx, cy, 3.0 * q), 3.0, glow=True); t = s.P(cx, cy, 3.0 * q)
    for r in (9, 15): s._add('e', (t[0], t[1], r, r, 215, 325), 'a', fill='none', stroke=ORG, sw=1.2, op=.9 if r < 10 else .55, nobb=True)
    s.box(cx + 2.6 * q, cy + 2.2 * q, 0, 1.1 * q, 1.1 * q, 1.3 * q, hot=True, shadow=False); s.flag((cx + 3.15 * q, cy + 2.75 * q, 1.3 * q), 1.9 * q)

# ── treatments 1 and 2: three small groups in a level row, as before but with fewer parts ──
def row_ov(st):
    s = Scene(st); cx, cy = 19, -4
    notes(s, ((0.4, 14.6), (3.4, 11.6), (6.4, 8.6))); s.acc((9.4, 9.6, 0), (cx - 4.6, cy + 4.9, 0), dash='4 5'); radar(s, cx, cy)
    return s
def row_fin(st):
    s = Scene(st); ledger(s, -1, 11.5)
    for (x, y, h) in ((11, 4.5, 1.6), (14.6, 1.6, 3.2), (18.2, -1.3, 4.8)): coins(s, x, y, 1.55, h, every=.8)
    for i, h in enumerate((1.4, 2.5, 3.7)): s.box(23 + i * 2.7, -8 - i * 2.7, 0, 2.1, 2.1, h, hot=(i == 2))
    s.arrow(s.P(23.4, -7.6, 2.7), s.P(30.9, -13.6, 5.9))
    return s
def row_deals(st):
    s = Scene(st); fx, fy = 2.5, 11.5
    s.acc((fx + 1.2, fy - 1.2, 0), (8, 8.5, 0), dash='4 5'); s.acc((21.6, -5.4, 0), (23.4, -7.2, 0), dash='4 5')
    for i in range(5): s.box(8 + i * 2.9, 6.6 - i * 2.9, 0, 1.9, 1.9, .28, hot=(i == 2))
    s.box(8 + 2 * 2.9 + .4, 6.6 - 2 * 2.9 + .4, .28, 1.1, 1.1, 1.1, shadow=False)
    for (dx, dy, z) in ((-1.7, -.3, 5.5), (.3, .9, 6.3), (1.6, -1.2, 7.0)): s.box(fx + dx, fy + dy, z, 1.0, 1.0, 1.0, shadow=False)
    funnel(s, fx, fy, 3.2, .75, .2, 1.5, 4.4); px, py = 24, -10.5
    for i, h in enumerate((1.3, 2.3, .8)): s.box(px + i * 2.3, py - i * 2.3, 0, 2.3, 2.3, h, hot=(i == 1))
    s.flag((px + 2.3 + 1.15, py - 2.3 + 1.15, 2.3))
    return s
def row_ib(st):
    s = Scene(st)
    s.acc((6, 14, 0), (9.5, 7, 0), dash='4 5'); s.acc((15.5, 5, 0), (18, -3, 0), dash='4 5'); s.acc((24, -3.5, 0), (25.2, -11.2, 0), dash='4 5')
    chassis(s, 0, 12, 2); chassis(s, 9.5, 3, 3, hot=2); chassis(s, 18, -5.5, 1); s.cyl(27.5, -13.5, 0, 2.3, 3.8, rings=(.5,))
    return s
def row_svc(st):
    s = Scene(st)
    s.acc((6.5, 12.5, 0), (10.5, 6.5, 0), dash='4 5'); s.acc((16, 2.5, 0), (20, -4, 0), dash='4 5'); tickets(s, 0, 11, 3); clock(s, 13, 4.5); buoy(s, 23, -6)
    return s

# ── treatment 3: one large object, one or two small companions ──
def hero_ov(st):
    s = Scene(st, k=15); s.op = .85
    notes(s, [(a[0] - 1.25, a[1] - 1.25) for a in (at(-13.2, 1.2), at(-10.6, 1.2))]); s.op = 1
    s.acc(at(-9.2, 1.2) + (0,), at(-6.4, .6) + (0,), dash='4 5'); radar(s, 0, 0, 7)
    return s
def hero_fin(st):
    s = Scene(st, k=16); s.op = .85; x, y = at(-6.6, 0); ledger(s, x - 3.2, y - 2.2, w=6.4, d=4.4); s.op = 1
    for i, h in enumerate((.9, 1.8, 2.9, 4.2)): x, y = at(i * 3.7, 0); coins(s, x, y, 2.3, h, hot=(i == 3))
    s.arrow(s.P(.8, -.8, 3.3), s.P(12.9, -12.9, 7.0), head=11)
    return s
def hero_deals(st):
    s = Scene(st, k=14)
    s.acc(at(1.2, .6) + (0,), at(4.6, 1.5) + (0,), dash='4 5')
    funnel(s, 0, 0, 4.4, 1.0, .4, 2.4, 6.3)
    for (dx, dy, z) in ((-2.6, -1.4, 7.0), (.9, -1.9, 8.1), (-.6, .6, 7.3)): s.box(dx, dy, z, 1.25, 1.25, 1.25, shadow=False, hot=(z == 7.3))
    for i in range(4): x, y = at(5.6 + i * 2.9, 1.5); s.box(x - 1.05, y - 1.05, 0, 2.1, 2.1, .3, hot=(i == 2))
    x, y = at(5.6 + 2 * 2.9, 1.5); s.box(x - .6, y - .6, .3, 1.2, 1.2, 1.2, shadow=False)
    s.acc(at(15.6, 1.5) + (0,), at(17.0, 1.5) + (0,), dash='4 5'); px, py = at(18.6, 1.5)
    for i, h in enumerate((1.3, 2.4, .8)): s.box(px - 1.2 + i * 2.4, py - 1.2 - i * 2.4, 0, 2.4, 2.4, h, hot=(i == 1))
    s.flag((px + 2.4, py - 2.4, 2.4), 2.4)
    return s
def hero_ib(st):
    s = Scene(st, k=14); W, Dp, Hh, gap = 9, 6, 1.0, 2.0
    s.op = .85; x, y = at(-9.2, 3.5); chassis(s, x - 2.6, y - 1.7, 2, w=5.2, d=3.4); s.op = 1
    s.acc(at(-6.2, 5.2) + (0,), at(-3.6, 5.6) + (0,), dash='4 5'); s.acc(at(6.4, 4.4) + (0,), at(9.4, 4.2) + (0,), dash='4 5')
    s.shadow('p', [s.P(0, 0), s.P(W, 0), s.P(W, Dp), s.P(0, Dp)])
    for i in range(3):                                           # the hero: one array taken apart, its three shelves floating
        z = i * gap
        if i:
            for (cx, cy) in ((0, Dp), (W, Dp), (W, 0)): s.line((cx, cy, z - gap + Hh), (cx, cy, z), dash='2 3', sw=.8, op=.8)
        s.box(0, 0, z, W, Dp, Hh, hot=(i == 1), shadow=False)
        s.dot((W * .1, Dp, z + Hh * .5), 2.2, glow=(i == 1)); s.det((W * .2, Dp, z + Hh * .5), (W * .5, Dp, z + Hh * .5))
        for j in range(3): s.det((W, Dp * (.2 + j * .14), z + Hh * .3), (W, Dp * (.2 + j * .14), z + Hh * .7))
    z = 2 * gap + Hh; s.poly([(1, 1, z), (W - 1, 1, z), (W - 1, Dp - 1, z), (1, Dp - 1, z)], sw=.9, op=s.sty['det'])
    s.op = .9; x, y = at(11.6, 3.5); s.cyl(x, y, 0, 2.1, 1.9, hot=True); s.cyl(x, y, 1.9, 2.1, 1.7, shadow=False); s.op = 1
    return s
def hero_svc(st):
    s = Scene(st, k=16); s.op = .88; x, y = at(-8.4, .8); tickets(s, x - 3, y - 2, 3); s.op = 1
    s.acc(at(-5.6, 1.6) + (0,), at(-4.2, 1.4) + (0,), dash='4 5'); s.acc(at(4.3, .9) + (0,), at(5.6, .9) + (0,), dash='4 5')
    buoy(s, 0, 0, 5, 2.7, 1.0); s.op = .88; x, y = at(8.2, .8); clock(s, x, y, 2.5); s.op = 1
    return s

SETS = {'line': ('Lighter line', 'The same drawings, drawn lighter: a thinner, paler line, white faces, fewer parts, no ground grid', 'line', {'ov': row_ov, 'fin': row_fin, 'deals': row_deals, 'ib': row_ib, 'svc': row_svc}, 1.0),
        'soft': ('Soft', 'The same scenes with soft graded faces, a soft shadow on the floor and a glow under the orange', 'soft', {'ov': row_ov, 'fin': row_fin, 'deals': row_deals, 'ib': row_ib, 'svc': row_svc}, 1.0),
        'hero': ('One big object', 'One large object for each section with small companions beside it, soft faces', 'soft', {'ov': hero_ov, 'fin': hero_fin, 'deals': hero_deals, 'ib': hero_ib, 'svc': hero_svc}, 2.0)}
NAMES = {'ov': ('Overview', 'Health, value and what to watch'), 'fin': ('Financials', 'Bookings, renewals and lifetime value'), 'deals': ('Deals', 'Pipeline, pricing and win/loss'), 'ib': ('Install base', 'Fleet, lifecycle, capacity and reliability'), 'svc': ('Service', 'Cases, escalations and response')}
W, H = 600, 172
PAPER = 'radial-gradient(ellipse 44% 130% at 79% 58%,rgba(255,255,255,.92),rgba(255,255,255,0) 72%),radial-gradient(#C9D8EA 1.1px,transparent 1.3px) 0 0/18px 18px,linear-gradient(180deg,#F4F8FD,#EAF1FA)'
PAPER0 = 'radial-gradient(#C9D8EA 1.1px,transparent 1.3px) 0 0/18px 18px,linear-gradient(180deg,#F4F8FD,#EAF1FA)'

if __name__ == '__main__':
    import asyncio
    from playwright.async_api import async_playwright
    os.makedirs(os.path.join(HERE, 'out4'), exist_ok=True); data = {}
    for key, (name, what, sty, fns, cap) in SETS.items():
        art = {}
        for k, fn in fns.items(): body, n = fn(sty).svg(W, H, cap=cap); art[k] = body; print(key, k, n, 'parts', len(body), 'chars')
        data[key] = {'w': W, 'h': H, 'stroke': STY[sty]['stroke'], 'sw': STY[sty]['sw'], 'art': art}
    json.dump(data, open(os.path.join(HERE, 'out4/illo2.json'), 'w'))
    now = json.load(open(os.path.join(HERE, 'out3/illo.json')))
    css = open(os.path.join(HERE, 'fonts.css')).read()
    def banner(k, body, stroke, sw, h=H, top=0, paper=PAPER):
        return (f'<div class="sb" style="background:{paper}"><div class="tt">{NAMES[k][0]}</div><div class="ln">{NAMES[k][1]}</div>'
                f'<svg width="{W}" height="{h}" viewBox="0 0 {W} {h}" style="top:{top}px" fill="none" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round">{body}</svg></div>')
    def cap_(n, name, what): return f'<div class="cap"><b>{("Option " + str(n) + ": ") if n else ""}{name}</b><span>{what}</span></div>'
    head = f'<!doctype html><meta charset="utf-8"><style>{css} body{{margin:0;padding:22px 24px 8px;width:1280px;background:#fff;font-family:"Familjen Grotesk",sans-serif}} .sb{{position:relative;width:1280px;height:172px;margin:0 0 12px;overflow:hidden;border-bottom:1px solid #C9D8EA}} .tt{{position:absolute;left:28px;top:26px;font:600 26px/1.1 "Familjen Grotesk";color:#0E2238}} .ln{{position:absolute;left:28px;top:62px;font:400 13.5px "Familjen Grotesk";color:#4A6079}} svg{{position:absolute;right:20px;overflow:visible}} .cap{{margin:18px 0 10px;font:400 17px/1.3 "Familjen Grotesk";color:#4A6079}} .cap b{{font-weight:600;font-size:21px;color:#0E2238;margin-right:12px}} h1{{font:600 28px/1.2 "Familjen Grotesk";color:#0E2238;margin:0 0 2px}}</style>'
    pages = {}
    side = head + '<h1>Section illustrations: three lighter treatments</h1>' + cap_(0, 'Now', 'What is in the page today') + banner('fin', now['art']['fin'], '#1F6FBF', 1.3, 164, 4, PAPER0)
    for n, key in enumerate(SETS, 1):
        name, what = SETS[key][0], SETS[key][1]; d = data[key]
        side += cap_(n, name, what) + banner('fin', d['art']['fin'], d['stroke'], d['sw']) + banner('ib', d['art']['ib'], d['stroke'], d['sw'])
        pages[f'Illustration option {n} - {name}'] = head + f'<h1>Option {n}: {name}</h1><div class="cap" style="margin-top:4px"><span>{what}</span></div>' + ''.join(banner(k, d['art'][k], d['stroke'], d['sw']) for k in NAMES)
    pages['Illustration options - side by side'] = side
    async def shots():
        async with async_playwright() as p:
            b = await p.chromium.launch(); pg = await (await b.new_context(viewport={'width': 1328, 'height': 900}, device_scale_factor=1.5)).new_page()
            for name, html in pages.items():
                f = os.path.join(HERE, 'out4', name + '.html'); open(f, 'w').write(html); await pg.goto('file://' + f); await pg.evaluate('document.fonts.ready'); await pg.wait_for_timeout(250)
                await pg.screenshot(path=os.path.join(HERE, 'out4', name + '.png'), full_page=True)
            await b.close()
    asyncio.run(shots())
