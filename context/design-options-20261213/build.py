"""Assemble the self-contained options page from the template, the real data and the product's own fonts and artwork."""
import json, sys
from pathlib import Path
H = Path(__file__).parent
s = (H / 'template.html').read_text(encoding='utf-8')
for k, v in [('/*__FONTS__*/', (H / 'fonts.css').read_text()), ('/*__DATA__*/null', json.dumps(json.load(open(H / 'data.json')), separators=(',', ':'))),
             ('/*__MARK__*/', (H / 'mark.svg').read_text()), ('/*__LOGO__*/', (H / 'logo.svg').read_text())]:
    assert s.count(k) == 1, k; s = s.replace(k, v)
out = H / 'out' / 'Present design options.html'; out.parent.mkdir(exist_ok=True); out.write_text(s, encoding='utf-8'); print(out, len(s))
