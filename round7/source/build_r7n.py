"""Round 7 (mockup): adds the R7N block (a tidy-up of the header and navigation, same design) to a page that already has R7M.

usage: python3 build_r7n.py BASE_PAGE OUT_PAGE
r7n.css goes last on the page as <style id="r7n-style">. Styles only; nothing else changes and the base page is not modified.
Build order for the Round 7 page: build_r7.py (questions) on the round 5 page, build_r7h.py with present-ink, build_r7b.py,
build_r7x.py, build_r7m.py, then this.
"""
import hashlib, pathlib, sys
here = pathlib.Path(__file__).resolve().parent
base, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
page = base.read_text(encoding='utf-8')
css = (here / 'r7n.css').read_text(encoding='utf-8')
assert '</style' not in css.lower() and '</script' not in css.lower(), 'r7n.css carries a closing tag'
assert 'R7B:BEGIN' in page and 'R7M:BEGIN' in page, 'the base page needs the R7B and R7M blocks first'
assert 'R7N:BEGIN' not in page, 'the base page already has the block'
end = '</style></body>'
assert page.count(end) == 1, 'closing anchor not found once'
new = page.replace(end, '</style>\n<style id="r7n-style">\n' + css + '</style></body>', 1)
out.write_text(new, encoding='utf-8')
print('%s: %s characters (+%s), md5 %s' % (out.name, format(len(new), ','), format(len(new) - len(page), ','), hashlib.md5(out.read_bytes()).hexdigest()))
