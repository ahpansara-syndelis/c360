"""Round 7 (mockup): adds the R7B block (George's frame, the left rail, the Blueprint banner) to a page that already has R7H.

usage: python3 build_r7b.py BASE_PAGE OUT_PAGE
r7b.js goes inside the app script (<script type="c360/app">), just before the app's first draw and after R7H; r7b.css goes last
on the page as <style id="r7b-style">. Nothing else changes; the base page is not modified.
Build order for the Round 7 page: build_r7.py (questions) on the round 5 page, then build_r7h.py with present-ink, then this.
"""
import hashlib, pathlib, subprocess, sys, tempfile
here = pathlib.Path(__file__).resolve().parent
base, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
page = base.read_text(encoding='utf-8')
css = (here / 'r7b.css').read_text(encoding='utf-8'); js = (here / 'r7b.js').read_text(encoding='utf-8')
for name, text in (('r7b.css', css), ('r7b.js', js)):
    assert '</script' not in text.lower() and '</style' not in text.lower(), f'{name} carries a closing tag'
with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False) as f: f.write(js)
subprocess.run(['node', '--check', f.name], check=True)
app0 = page.index('<script type="c360/app" id="c360app">'); app1 = page.index('</script>', app0)
first = '\ncomputeSegments(); render();\n'
assert page.count(first) == 1 and app0 < page.index(first) < app1, 'first-render anchor not found once inside the app'
assert 'R7H:BEGIN' in page, 'the base page needs the R7H block first'
assert 'R7B:BEGIN' not in page, 'the base page already has the block'
at = page.index(first); page2 = page[:at] + '\n' + js + page[at:]
end = '</style></body>'
assert page2.count(end) == 1, 'closing anchor not found once'
new = page2.replace(end, f'</style>\n<style id="r7b-style">\n{css}</style></body>', 1)
out.write_text(new, encoding='utf-8')
print(f'{out.name}: {len(new):,} characters (+{len(new) - len(page):,}), md5 {hashlib.md5(out.read_bytes()).hexdigest()}')
