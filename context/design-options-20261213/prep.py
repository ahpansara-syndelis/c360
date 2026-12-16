"""Prepare the real Kentworth (P-002) Bookings data for the design-option mockups."""
import json, re, collections
bk = json.load(open('bk.json')); R = bk['recs']; Q = bk['quarters']; R36 = json.load(open('bk36.json'))['recs']
NAMES = {'FA-X': 'FlashArray//X', 'FB': 'FlashBlade', 'FA-XL': 'FlashArray//XL', 'CBS': 'Cloud Block Store', 'FB-S': 'FlashBlade//S', 'FB-E': 'FlashBlade//E'}
FAMS = ['FA-X', 'FB', 'FA-XL', 'CBS']; TYPES = ['Expansion', 'Renewal', 'New to product']
BANDS = [(0, 1e5, 'Under $100K'), (1e5, 2.5e5, '$100K to $250K'), (2.5e5, 5e5, '$250K to $500K'), (5e5, 1e6, '$500K to $1M'), (1e6, 1e15, '$1M and over')]
band = lambda v: next(i for i, (lo, hi, _) in enumerate(BANDS) if lo <= v < hi)
quarters = []
for q in Q:
    rs = [r for r in R if r['q'] == q['q']]
    quarters.append({'label': q['label'], 'fy': q['fyl'] if 'fyl' in q else 'FY%02d' % (q['fy'] % 100), 'qn': q['qn'], 'cur': q['cur'], 'v': sum(r['v'] for r in rs), 'n': len(rs),
                     'largest': max([r['v'] for r in rs], default=0), 'fam': {f: sum(r['v'] for r in rs if r['fam'] == f) for f in FAMS}})
tot = sum(r['v'] for r in R)
agg = lambda key, order: [{'k': k, 'v': sum(r['v'] for r in R if key(r) == k), 'n': sum(1 for r in R if key(r) == k)} for k in order]
fams = [dict(x, name=NAMES[x['k']]) for x in agg(lambda r: r['fam'], FAMS)]
types = [dict(x, name=x['k']) for x in agg(lambda r: r['type'], TYPES)]
sizes = [dict(x, name=BANDS[x['k']][2]) for x in agg(lambda r: band(r['v']), range(5))]
l2 = collections.defaultdict(float); l3 = collections.defaultdict(float)
for r in R:
    l2[(FAMS.index(r['fam']), TYPES.index(r['type']))] += r['v']; l3[(TYPES.index(r['type']), band(r['v']), FAMS.index(r['fam']))] += r['v']
m = json.load(open('mix.json')) if False else None
MIX = {'mix': [['FA-X', 24065423], ['FB-S', 18313300], ['FA-XL', 7499110], ['FB-E', 4324000], ['CBS', 972500]], 'pmix': {'FA-XL': 11942500, 'FA-X': 11455500, 'FB-S': 968900, 'FB-E': 517800}}
mix = [{'k': k, 'name': NAMES[k], 'v': v, 'pv': MIX['pmix'].get(k, 0)} for k, v in MIX['mix']]
field = sorted([[r['v'], TYPES.index(r['type'])] for r in R36])
data = {'account': 'Kentworth Biosciences', 'id': 'P-002', 'asof': '18 Aug 2026', 'total': tot, 'n': len(R), 'todayFrac': 17 / 92,
        'quarters': quarters, 'fams': fams, 'types': types, 'sizes': sizes,
        'l2': [[a, b, v] for (a, b), v in sorted(l2.items())], 'l3': [[a, b, c, v] for (a, b, c), v in sorted(l3.items())],
        'mix': mix, 'field': field, 'fieldTypes': [{'name': t, 'n': sum(1 for r in R36 if r['type'] == t)} for t in TYPES],
        'sups': [{'k': 'Last 4 quarters', 'v': sum(q['v'] for q in quarters[3:7]), 'd': 'FY26 Q3 to FY27 Q2'}, {'k': 'Last quarter, FY27 Q2', 'v': quarters[6]['v'], 'd': 'against $17.5M in FY27 Q1'}],
        'tiles': [{'t': 'Won deals', 'v': '334', 's': 'about 111 a year'}, {'t': 'Average booking', 'v': '$339K', 's': 'from $49K to $1.2M'},
                  {'t': 'Partner-sourced bookings', 'v': '20%', 's': '68 of 334 bookings'}, {'t': 'To close a booking', 'v': '135', 'u': 'days', 's': 'the median of 14 bookings'}]}
json.dump(data, open('data.json', 'w'))
M = lambda v: '$%.1fM' % (v / 1e6) if v >= 999500 else '$%dK' % round(v / 1e3)
print('total', M(tot), len(R), [(q['label'], M(q['v']) if q['v'] else '-') for q in quarters]); print('sups', [(s['k'], M(s['v'])) for s in data['sups']])
print('fams', [(f['name'], M(f['v']), f['n']) for f in fams]); print('types', [(t['name'], M(t['v']), t['n']) for t in types]); print('sizes', [(s['name'], M(s['v']), s['n']) for s in sizes])
print('l2', len(data['l2']), 'l3', len(data['l3']), 'field', len(field), data['fieldTypes'])
# fonts and artwork from the product's own build
s = open('/home/claude/handoff/x/present-personal-handoff-20261211/out/present-dev.html', encoding='utf-8').read()
faces = [f for f in re.findall(r'@font-face\s*\{[^}]*\}', s) if ("'Familjen Grotesk'" in f or "'Archivo'" in f) and 'italic' not in f]
seen, keep = set(), []
for f in faces:
    fam = re.search(r"font-family:\s*([^;]+);", f).group(1)
    if fam not in seen: seen.add(fam); keep.append(f)
open('fonts.css', 'w').write('\n'.join(keep)); print('fonts', [re.search(r"font-family:\s*([^;]+);", f).group(1) for f in keep], sum(len(f) for f in keep))
open('mark.svg', 'w').write(bk['svgs']['mark']); open('logo.svg', 'w').write(bk['svgs']['logo'].replace('fill="#2D2A27"', 'fill="currentColor"').replace(' class="dk2-lockup-svg"', ''))
