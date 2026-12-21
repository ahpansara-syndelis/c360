"""Round 7 (mockup): the Round 7 page plus the R7H block (header and footer), one look per output page.

usage: python3 build_r7h.py BASE_PAGE OUT_PAGE LOOK "TAB LABEL"
LOOK is a band look (stone, stonebar, daylight, skyline, peach, iris, present), header and footer only; or a band look plus a button
style (ink, thumb, orange), for example stone-ink, which also restyles the whole page.
r7h.js goes inside the app script (<script type="c360/app">), just before the app's first draw; r7h.css goes last on the
page as <style id="r7h-style">. Nothing else changes; the base page is not modified.
"""
import hashlib, pathlib, subprocess, sys, tempfile
here = pathlib.Path(__file__).resolve().parent
base, out, look = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3]
label = sys.argv[4] if len(sys.argv) > 4 else ''
assert look.split('-')[0] in ('stone', 'stonebar', 'daylight', 'skyline', 'peach', 'iris', 'present') and (look.split('-') + [''])[1] in ('', 'ink', 'thumb', 'orange'), look
page = base.read_text(encoding='utf-8')
css = (here / 'r7h.css').read_text(encoding='utf-8')
js = (here / 'r7h.js').read_text(encoding='utf-8').replace('@@VARIANT@@', look).replace('@@LABEL@@', label.replace("'", ''))
for name, text in (('r7h.css', css), ('r7h.js', js)):
    assert '</script' not in text.lower() and '</style' not in text.lower(), f'{name} carries a closing tag'
with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False) as f: f.write(js)
subprocess.run(['node', '--check', f.name], check=True)
app0 = page.index('<script type="c360/app" id="c360app">'); app1 = page.index('</script>', app0)
first = '\ncomputeSegments(); render();\n'
assert page.count(first) == 1 and app0 < page.index(first) < app1, 'first-render anchor not found once inside the app'
assert 'R7H:BEGIN' not in page, 'the base page already has the block'
at = page.index(first); page2 = page[:at] + '\n' + js + page[at:]
end = '</style></body>'
assert page2.count(end) == 1, 'closing anchor not found once'
new = page2.replace(end, f'</style>\n<style id="r7h-style">\n{css}</style></body>', 1)
out.write_text(new, encoding='utf-8')
print(f'{out.name}: {len(new):,} characters (+{len(new) - len(page):,}), md5 {hashlib.md5(out.read_bytes()).hexdigest()}')
