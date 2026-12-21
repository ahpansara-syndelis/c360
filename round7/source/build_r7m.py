"""Round 7 (mockup): adds the R7M block (the motion layer) to a page that already has R7B and R7X.

usage: python3 build_r7m.py BASE_PAGE OUT_PAGE
r7m.js goes inside the app script (<script type="c360/app">), just before the app's first draw and after R7B; r7m.css goes last
on the page as <style id="r7m-style">. Nothing else changes; the base page is not modified.
Build order for the Round 7 page: build_r7.py (questions) on the round 5 page, build_r7h.py with present-ink, build_r7b.py,
build_r7x.py, then this.
"""
import hashlib, pathlib, subprocess, sys, tempfile
here = pathlib.Path(__file__).resolve().parent
base, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
page = base.read_text(encoding='utf-8')
css = (here / 'r7m.css').read_text(encoding='utf-8'); js = (here / 'r7m.js').read_text(encoding='utf-8')
for name, text in (('r7m.css', css), ('r7m.js', js)):
    assert '</script' not in text.lower() and '</style' not in text.lower(), name + ' carries a closing tag'
with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False) as f:
    f.write(js)
subprocess.run(['node', '--check', f.name], check=True)
app0 = page.index('<script type="c360/app" id="c360app">'); app1 = page.index('</script>', app0)
first = '\ncomputeSegments(); render();\n'
assert page.count(first) == 1 and app0 < page.index(first) < app1, 'first-render anchor not found once inside the app'
assert 'R7B:BEGIN' in page and 'R7X:BEGIN' in page, 'the base page needs the R7B and R7X blocks first'
assert 'R7M:BEGIN' not in page, 'the base page already has the block'
at = page.index(first); page2 = page[:at] + '\n' + js + page[at:]
end = '</style></body>'
assert page2.count(end) == 1, 'closing anchor not found once'
new = page2.replace(end, '</style>\n<style id="r7m-style">\n' + css + '</style></body>', 1)
out.write_text(new, encoding='utf-8')
print('%s: %s characters (+%s), md5 %s' % (out.name, format(len(new), ','), format(len(new) - len(page), ','), hashlib.md5(out.read_bytes()).hexdigest()))
