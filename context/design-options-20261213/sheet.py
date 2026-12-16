"""Comparison sheet: the three directions, stacked, each with its idea in one line."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
H = Path(__file__).parent / 'out'; F = '/usr/share/fonts/opentype/inter/Inter-%s.otf'; font = lambda w, s: ImageFont.truetype(F % w, s)
BG, INK, GREY = (21, 25, 29), (240, 243, 246), (160, 168, 178)
OPTS = [('A', 'Daylight', 'The same forms, lit: a raised chart tray, glossy columns and one orange quarter. The safest step from today.'),
        ('B', 'Data hall', 'A dark petrol stage. Charts are built from blades (one blade is $1M) that light up while the number counts.'),
        ('C', 'Flow', 'The big number runs down the margin into one flow: what they bought, why, and how big. Hover traces a path.')]
W, M = 2400, 56; iw = W - 2 * M
ims = [Image.open(H / f'option-{o}.png').convert('RGB') for o, _, _ in OPTS]; ims = [im.resize((iw, round(im.height * iw / im.width)), Image.LANCZOS) for im in ims]
Ht = M + 150 + sum(i.height + 164 for i in ims) + 30
sh = Image.new('RGB', (W, Ht), BG); d = ImageDraw.Draw(sh)
d.text((M, M), 'Bookings slide, three directions', font=font('SemiBold', 52), fill=INK)
d.text((M, M + 76), 'Same structure in all three: big number, 8-quarter chart, two supporting numbers, KPI tiles, breakup. Kentworth Biosciences, real figures. Settled frames; the live page shows each build.', font=font('Regular', 23), fill=GREY)
y = M + 150
for (o, name, line), im in zip(OPTS, ims):
    d.text((M, y), f'{o} · {name}', font=font('SemiBold', 36), fill=INK); d.text((M, y + 52), line, font=font('Regular', 23), fill=GREY); y += 100
    mask = Image.new('L', im.size, 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, im.width - 1, im.height - 1], radius=28, fill=255); sh.paste(im, (M, y), mask); y += im.height + 64
sh = sh.crop((0, 0, W, y - 10)); sh.save(H / 'Present design options.png'); print(sh.size)
sh.resize((1400, round(sh.height * 1400 / W)), Image.LANCZOS).save(H / 'sheet-preview.jpg', quality=88)
