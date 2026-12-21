"""Round 7 (mockup): Round 5's page plus the R7Q block (Bookings' five questions).

usage: python3 build_r7.py BASE_PAGE OUT_PAGE
Puts r7q.js inside the app script (<script type="c360/app">, evaluated once the workbook has loaded), just before the
app's first draw (`computeSegments(); render();`), after the r3 frame and the Bookings code, as a file appended to
build.py's JS list would sit; r7q.css goes last on the page as <style id="r7q-style">. Nothing else changes.
"""
import hashlib, pathlib, subprocess, sys

here = pathlib.Path(__file__).resolve().parent
base, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
page = base.read_text(encoding='utf-8')
css = (here / 'r7q.css').read_text(encoding='utf-8')
js = (here / 'r7q.js').read_text(encoding='utf-8')
for name, text in (('r7q.css', css), ('r7q.js', js)):
    assert '</script' not in text.lower() and '</style' not in text.lower(), f'{name} carries a closing tag'
subprocess.run(['node', '--check', str(here / 'r7q.js')], check=True)

app0 = page.index('<script type="c360/app" id="c360app">')
app1 = page.index('</script>', app0)
first = '\ncomputeSegments(); render();\n'                 # the app's first draw: the block goes in just before it
assert page.count(first) == 1 and app0 < page.index(first) < app1, 'first-render anchor not found once inside the app'
assert 'R7Q:BEGIN' not in page, 'the base page already has the block'
at = page.index(first)
page2 = page[:at] + '\n' + js + page[at:]
end = '</script></body>'
assert page2.count(end) == 1, 'closing anchor not found once'
new = page2.replace(end, f'</script>\n<style id="r7q-style">\n{css}</style></body>', 1)
out.write_text(new, encoding='utf-8')
md5 = hashlib.md5(out.read_bytes()).hexdigest()
print(f'{out.name}: {len(new):,} characters (+{len(new) - len(page):,}), md5 {md5}')
