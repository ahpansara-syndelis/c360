"""Round 7 (mockup): adds the R7X block (the polish pass on Financials > Bookings) to a page that already has R7B.

usage: python3 build_r7x.py BASE_PAGE OUT_PAGE
r7x.css goes last on the page as <style id="r7x-style">. Styles only; nothing else changes and the base page is not modified.
Build order for the Round 7 page: build_r7.py (questions) on the round 5 page, build_r7h.py with present-ink, build_r7b.py, then this.
"""
import hashlib, pathlib, sys
here = pathlib.Path(__file__).resolve().parent
base, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
page = base.read_text(encoding='utf-8')
css = (here / 'r7x.css').read_text(encoding='utf-8')
assert '</style' not in css.lower() and '</script' not in css.lower(), 'r7x.css carries a closing tag'
assert 'R7B:BEGIN' in page, 'the base page needs the R7B block first'
assert 'R7X:BEGIN' not in page, 'the base page already has the block'
end = '</style></body>'
assert page.count(end) == 1, 'closing anchor not found once'
new = page.replace(end, '</style>\n<style id="r7x-style">\n' + css + '</style></body>', 1)
out.write_text(new, encoding='utf-8')
print('%s: %s characters (+%s), md5 %s' % (out.name, format(len(new), ','), format(len(new) - len(page), ','), hashlib.md5(out.read_bytes()).hexdigest()))
