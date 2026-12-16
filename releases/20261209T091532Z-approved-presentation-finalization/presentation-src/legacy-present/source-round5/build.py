"""Build sentinel-redesign.html: George's prototype, untouched, plus

  · the Everpure token sheet and its fonts, at the top of <head>
    (theme_tokens.py is the single source; fonts/ the OFL woff2 files),
  · the chrome theme (ep_theme.css) and the Pipeline, Pricing and Win/loss
    recompositions (pl2.css, pr2.css, wl2.css; pl2_/pr2_/wl2_model/view/wire.js;
    ep_chrome.js), and Install base, the estate arranged on one page with every tab in brief
    (ib3.css, ib4.css, ib5.css, ib5_atlas.css, ib5_brief.css; ib3_sections.js, ib5_estate.js,
    ib5_atlas.js, ib5_brief.js, ib5_page.js), and Install base › Fleet, the fleet model by model
    (fl1.css; fl1.js), Install base › Lifecycle, the renewal year (lf3.css; lf3.js),
    Install base › Capacity, every array on one 0–100% ruler (cp1.css; cp1.js),
    Install base › Reliability, the waterline and a chapter for each reader (rl2.css; rl2.js),
    Install base › Renewals, the renewal runway and five chapters in order: the calendar, the
    renewal pipeline, the risk on the year's renewals, the renewal record and every contract (rn5.css; rn5.js),
    and Service › Cases, one home for the case record: the open queue and five chapters (cs1.css; cs1.js),
  · the Everpure mark in the top bar, and five small hooks,
  · the THEME NOTES comment at the end of the file, and source/THEME.md,
  · source/PORT_NOTES.md, the notes for the governed port, written from
    declared.py — the same file the parity checker reads its declared
    additions and repeats from, so the two cannot drift apart.

Every anchor is asserted to occur exactly once, so a changed prototype
fails loudly instead of building something half-patched.

And, in redesign-real-data only (2026-10-15): the forms a Deals section takes when it holds few records (rd1.css; rd1.js;
docs/RULES.md), and the hook that keeps an account with no opportunity in the redesign's frame (7, below).
Round 2 (2026-10-20): the Pipeline page rebuilt from the approved wireframe on year-based dummy data, for Kentworth
(pl4.css; pl4_data.js, pl4_model.js, pl4_view.js, pl4_wire.js). pl4_wire.js wraps pl2Render by name, as rd1 does;
every other account, and the page's "Reviewed version" switch, get the reviewed Pipeline.
Round 2, Win/loss v1 (2026-10-23): the Win/loss page rebuilt from Ankur's wireframe on the same frame and the same deals
(wl4.css; wl4_model.js, wl4_view.js, wl4_wire.js). wl4_wire.js wraps wl2Render by name, as rd1 does; an account the round's
data does not hold, and the "Reviewed version" switch, get the reviewed Win/loss.

Not built, kept for reference: ib4_campus.js and ib4_page.js (D-IB01), rn2.js and rn2.css (D-RN01),
rn4.js and rn4.css (D-RN02).

usage (from the source folder, beside theme_tokens.py and fonts/):
  python3 build.py "<George's prototype>.html" ../sentinel-redesign.html
writes the page, and THEME.md and PORT_NOTES.md beside this script."""
import base64, sys, pathlib

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE))
import theme_tokens as T
import declared

SRC = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parent / 'orig' / 'sentinel.html'
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else HERE / 'sentinel-redesign.html'
FONTS = HERE / 'fonts'

html = SRC.read_text(encoding='utf-8')
# 0a · round 5 (R5-04, Ankur, 4 Nov: "combine Ayushman's pages into ours: Financials, CLV, Bookings, Renewals"): his changes to
#      George's own code — his team's v2 Financials pages, George's Phase 1 scrub (it replaces R5-03's own block) and his v3
#      edits inside George's functions — as hunks against George's original (george_v3.json). George's file is not
#      touched: the hunks are applied here, bottom up, each checked against George's lines first.
import json as _json
_G = _json.loads((HERE / 'george_v3.json').read_text(encoding='utf-8'))
_ln = html.split('\n')
for _h in sorted(_G['hunks'], key=lambda h: (h['at'], h['kind'] == 'a'), reverse=True):
    if _h['kind'] == 'a':
        _ln[_h['at']:_h['at']] = _h['new']
    else:
        if _ln[_h['at'] - 1:_h['to']] != _h['old']:
            sys.exit(f"george_v3.json: George's lines {_h['at']}-{_h['to']} are not what the patch expects")
        _ln[_h['at'] - 1:_h['to']] = _h['new']
# 0a2 · round 5 (R5-49, Ankur, 25 Nov: "bring the Install base tabs from Ayushman's new file"): his Install base edits to George's
#       code (ay5_ib.json, from his sentinel-mockup-dev-v5.html of 25 Nov), after george_v3.json; every hunk's old lines must occur
#       exactly once, or the build stops. His feed of the 10 real accounts is customer data and is not taken.
_A = _json.loads((HERE / 'ay5_ib.json').read_text(encoding='utf-8'))
for _h in _A['hunks']:
    _k = len(_h['old'])
    _at = [i for i in range(len(_ln) - _k + 1) if _ln[i:i + _k] == _h['old']]
    if len(_at) != 1:
        sys.exit(f"ay5_ib.json: '{_h['what'][:60]}' found {len(_at)} times, expected 1")
    _ln[_at[0]:_at[0] + _k] = _h['new']
html = '\n'.join(_ln)
css = '\n'.join((HERE / f).read_text(encoding='utf-8') for f in ('ep_theme.css', 'pl2.css', 'ep_head.css', 'pr2.css', 'wl2.css', 'ep_welcome.css', 'ib3.css', 'ib4.css', 'ib5.css', 'ib5_atlas.css', 'ib5_brief.css', 'fl1.css', 'lf3.css', 'cp1.css', 'rl2.css', 'rn5.css', 'cs1.css', 'rd1.css', 'pl4.css', 'pr4.css', 'wl4.css', 'r3.css', 'r3_fl.css', 'r3_lc.css', 'r3_cp.css', 'r3_rl.css', 'r5_pm.css', 'r5_pm_fl.css', 'r5_pm_ch.css', 'r5_pm_wz.css', 'r5_pm_sv.css', 'r5_pm_nv.css', 'r5_pm_wc.css', 'r5_pm_pt.css', 'r5_pm_al.css', 'r5_pm_morph.css', 'r5_pm_access.css', 'r5_pm_scope.css', 'r5_pm_depth.css', 'r5_pm_metrics.css', 'r5_pm_slides.css'))
js = '\n'.join((HERE / f).read_text(encoding='utf-8') for f in ('pl2_model.js', 'ep_head.js', 'pl2_view.js', 'pl2_wire.js', 'ep_chrome.js',
                                                               'pr2_model.js', 'pr2_view.js', 'pr2_wire.js',
                                                               'wl2_model.js', 'wl2_view.js', 'wl2_wire.js',
                                                               'ib3_sections.js', 'ib5_estate.js', 'ib5_atlas.js', 'ib5_brief.js', 'ib5_page.js', 'fl1.js', 'lf3.js', 'cp1.js', 'rl2.js', 'rn5.js', 'cs1.js', 'rd1.js',
                                                               'pl4_data.js', 'pl4_model.js', 'pl4_view.js', 'pl4_wire.js', 'pr4.js', 'pr4_hero.js', 'pr4_ln.js', 'pr4_wd.js', 'pr4_pt.js',
                                                               'wl4_model.js', 'wl4_view.js', 'wl4_wire.js',
                                                               'r3_core.js', 'r3_pl.js', 'r3_pr.js', 'r3_wl.js', 'r3_bk.js', 'r3_rn.js', 'r3_clv.js', 'r3_ib.js', 'r3_fl.js', 'r3_lc.js', 'r3_cp.js', 'r3_rl.js', 'r5_pm.js', 'r5_pm_ex.js', 'r5_pm_ch.js', 'r5_pm_pf.js', 'r5_pm_ui.js', 'r5_pm_fl.js', 'r5_pm_st.js', 'r5_pm_wz.js', 'r5_pm_sv.js', 'r5_pm_nv.js', 'r5_pm_wc.js', 'r5_pm_pt.js', 'r5_pm_al.js', 'r5_pm_morph.js', 'r5_pm_access.js', 'r5_pm_scope.js', 'r5_pm_depth.js', 'r5_pm_metrics.js', 'r5_pm_slides.js'))

def once(hay, needle, what):
    n = hay.count(needle)
    if n != 1:
        sys.exit(f'anchor for {what}: found {n} times, expected 1')

# 0b · round 5 (R5-04): Ayushman's Financials skin (fin3), his files as he wrote them, where his v3 placed them: the
#      stylesheet before our "Pipeline · three rows" block, the scripts before r3PlSpec
_a = '/* ══ Pipeline · three rows, each the full width (Ankur, 30 Oct)'
once(css, _a, 'fin3.css place')
css = css.replace(_a, (HERE / 'fin3.css').read_text(encoding='utf-8') + (HERE / 'ay5_ib.css').read_text(encoding='utf-8') + _a)   # R5-49: his Install base styles after his skin, in his order
_b = 'function r3PlSpec(M) {'
once(js, _b, 'fin3.js place')
js = js.replace(_b, (HERE / 'fin3.js').read_text(encoding='utf-8') + (HERE / 'ay5_ib.js').read_text(encoding='utf-8') + _b)   # R5-49: his helpers for his Install base

# 0 · the token sheet, its fonts and the early theme flag, at the top of <head>
LATIN = ('U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,'
         'U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD')
LATIN_EXT = ('U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,'
             'U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF')
FACES = [  # family, style, weight, file, range
    ('Familjen Grotesk', 'normal', '400 700', 'familjen-grotesk-latin-wght-normal.woff2', LATIN),
    ('Familjen Grotesk', 'normal', '400 700', 'familjen-grotesk-latin-ext-wght-normal.woff2', LATIN_EXT),
    ('Familjen Grotesk', 'italic', '400 700', 'familjen-grotesk-latin-wght-italic.woff2', LATIN),
    ('Familjen Grotesk', 'italic', '400 700', 'familjen-grotesk-latin-ext-wght-italic.woff2', LATIN_EXT),
    ('Space Mono', 'normal', '400', 'space-mono-latin-400-normal.woff2', LATIN),
    ('Space Mono', 'normal', '400', 'space-mono-latin-ext-400-normal.woff2', LATIN_EXT),
    ('Space Mono', 'normal', '700', 'space-mono-latin-700-normal.woff2', LATIN),
    ('Space Mono', 'normal', '700', 'space-mono-latin-ext-700-normal.woff2', LATIN_EXT),
]
faces = ['/* Familjen Grotesk (the brand\'s sanctioned equivalent of Pure Sans; variable, 400–700, with italics) and',
         '   Space Mono (400, 700), embedded as woff2 so nothing is fetched. SIL Open Font License 1.1 — see source/fonts. */']
for fam, style, weight, f, rng in FACES:
    b64 = base64.b64encode((FONTS / f).read_bytes()).decode()
    faces.append(f"@font-face {{ font-family: '{fam}'; font-style: {style}; font-weight: {weight}; font-display: swap; "
                 f"src: url(data:font/woff2;base64,{b64}) format('woff2'); unicode-range: {rng}; }}")
early = ('<script>/* Everpure theme: on before the first paint when the address opens Deals › Pipeline, Pricing or Win/loss, or Install base › Install Base; '
         'the page keeps it in step from then on (epSync). */\n'
         '(function () { try { var h = location.hash || \'\';\n'
         '  if ((/[?&]s=deals\\b/.test(h) && (!/[?&]v=/.test(h) || /[?&]v=(Pipeline|Conversion|Pricing|Win%2Floss)\\b/.test(h))) ||\n'
         '      (/[?&]s=install-base\\b/.test(h) && (!/[?&]v=/.test(h) || /[?&]v=Install%20Base\\b/.test(h))) ||\n'
         '      /[?&]s=revenue\\b/.test(h))   /* v3: the Financials tabs */\n'
         '    document.documentElement.setAttribute(\'data-theme\', \'everpure\'); } catch (e) {} })();\n</script>\n')
head_anchor = '<meta name="viewport" content="width=device-width,initial-scale=1">\n'
once(html, head_anchor, 'viewport meta')
html = html.replace(head_anchor, head_anchor +
                    '<style id="everpure-tokens">\n' + T.css_sheet() + '</style>\n' +
                    '<style id="everpure-fonts">\n' + '\n'.join(faces) + '\n</style>\n' + early)

# 0c · round 5 (R5-49): Ayushman's modelled telemetry for the made-up accounts (ay5_ib_model.js), in a script of its own before
#      George's loader, where his file has it: the loader calls it once the book is read (ay5_ib.json)
_m = '<script>\n/* \\u2500\\u2500 b236: promptless load.'
once(html, _m, 'loader script')
html = html.replace(_m, '<script id="ay5-ib-model">\n' + (HERE / 'ay5_ib_model.js').read_text(encoding='utf-8') + '</script>\n' + _m)

# 1 · the stylesheets, at the end of George's sheet
anchor_css = '</style>\n</head>'
once(html, anchor_css, 'stylesheet end')
html = html.replace(anchor_css, css + '\n</style>\n</head>')

# 2 · the Everpure mark beside George's creature in the top bar (CSS shows one or the other)
MARK = ('<svg class="ep-mark" viewBox="0 0 378.8 341.8" aria-hidden="true" focusable="false"><path d="' + T.MARK_PATH + '"/></svg>')
anchor_mark = '</svg></i><b class="wordmark">Sentinel</b>'
once(html, anchor_mark, 'top bar mark')
html = html.replace(anchor_mark, '</svg>' + MARK + '</i><b class="wordmark">Sentinel</b>')

# 2b · the welcome, played over George's loading page: its script right after that page's markup, so it holds his
#      two loading hooks before his loader defines them (ep_welcome.js)
anchor_welcome = '</div><a class="skiplink" href="#panel">Skip to section content</a>'
once(html, anchor_welcome, 'loading page end')
#      the greeting uses the name the prototype signs in with (George's top bar), read here so it is there from the first frame
import re as _re
_who = _re.search(r"'username',\s*'([^'<>\\]{1,40})'", html)
welcome_js = (HERE / 'ep_welcome.js').read_text(encoding='utf-8').replace('__EPW_WHO__', (_who.group(1) if _who else '__EPW_WHO__').replace("'", "\\'"))
html = html.replace(anchor_welcome, '</div>\n<script id="ep-welcome">\n' + welcome_js +
                    '</script>\n<a class="skiplink" href="#panel">Skip to section content</a>')

# 3 · the dispatch: Pipeline (and the old Conversion name) to the recomposition
old_dispatch = """  ({ Pipeline: dlPipelinePlus, Bridge: dlBridge, Pricing: dlPricing, 'Win/loss': dlWinLoss,
     Conversion: dlPipelinePlus })
    [view](panel, opps, wl);
}
"""
new_dispatch = """  /* Pipeline, Pricing and Win/loss, recomposed (pl2Render, pr2Render, wl2Render, below); PL2.classic
     is the arrangement above, kept one click away for all three. */
  const pipeline = (...a) => (PL2.classic ? pl2Classic(dlPipelinePlus, ...a) : pl2Render(...a));
  const pricing = (...a) => (PL2.classic ? pl2Classic(dlPricing, ...a) : pr2Render(...a));
  const winloss = (...a) => (PL2.classic ? pl2Classic(dlWinLoss, ...a) : wl2Render(...a));
  ({ Pipeline: pipeline, Bridge: dlBridge, Pricing: pricing, 'Win/loss': winloss,
     Conversion: pipeline })
    [view](panel, opps, wl);
}
""" + js + '\n'
once(html, old_dispatch, 'renderDeals dispatch')
html = html.replace(old_dispatch, new_dispatch)

# 3b · Install base › Install Base: the estate, arranged, on one page (ib5_page.js ib5Render); PL2.classic is George's page, one click away as on Deals
old_ib = "    'Install Base': ibEstate, Fleet: ibFleet, Lifecycle: ibLifecycle, Capacity: ibCapacity,\n"
once(html, old_ib, 'renderInstallBase dispatch')
old_rel = "    Reliability: ibPosture, Renewals: ibRenewals,\n"
once(html, old_rel, 'renderInstallBase dispatch, Reliability')
html = html.replace(old_ib, "    'Install Base': (PL2.classic ? (...a) => pl2Classic(ibEstate, ...a) : ib5Render), Fleet: (PL2.classic ? (...a) => pl2Classic(ibFleet, ...a) : fl1Render), Lifecycle: (PL2.classic ? (...a) => pl2Classic(ibLifecycle, ...a) : lf3Render), Capacity: (PL2.classic ? (...a) => pl2Classic(ibCapacity, ...a) : cp1Render),\n")
html = html.replace(old_rel, "    Reliability: (PL2.classic ? (...a) => pl2Classic(ibPosture, ...a) : rl2Render), Renewals: (PL2.classic ? (...a) => pl2Classic(ibRenewals, ...a) : rn5Render),\n")

# 3c · Service › Cases: one home for the case record (cs1.js cs1Render); PL2.classic is George's page, one click away
old_svc = "  ({ Cases: svcCases, Escalations: svcEscalations, Issues: svcIssues, Voice: svcVoice })\n"
once(html, old_svc, 'renderService dispatch')
html = html.replace(old_svc, "  ({ Cases: (PL2.classic ? (...a) => pl2Classic(svcCases, ...a) : cs1Render), Escalations: svcEscalations, Issues: svcIssues, Voice: svcVoice })\n")

# 4 · applyFold: the recomposed page holds its own disclosure
old_fold = "  if (!p || p.querySelector('.foldbtn')) return;\n"
once(html, old_fold, 'applyFold guard')
html = html.replace(old_fold, old_fold + "  if (p.querySelector(':scope > .pl2')) return;   /* the redesigned views arrange themselves */\n")

# 5 · rationalise: the recomposed page keeps its finding, method and provenance where it put them
old_rat = "  if (!panel || state.home || state.sectionId === 'qbr') return;\n  /* 1 · one finding */"
once(html, old_rat, 'rationalise guard')
html = html.replace(old_rat, "  if (!panel || state.home || state.sectionId === 'qbr') return;\n"
                    "  if (panel.querySelector(':scope > .pl2')) return;   /* the redesigned views arrange themselves */\n  /* 1 · one finding */")

# 7 · real data, round 1 (redesign-real-data, 2026-10-15): an account with no opportunity keeps the redesign's frame
#     (rd1.js rd1Empty: Pricing from its bookings, or one card); PL2.classic keeps George's line
old_empty = "    panel.append(viewEmpty('No opportunity history on this account.'));\n    return;\n"
once(html, old_empty, 'renderDeals, no opportunity history')
html = html.replace(old_empty, "    if (!PL2.classic && typeof rd1Empty === 'function' && rd1Empty(panel, view)) return;\n" + old_empty)

# 8 · round 5 (R5-55, Ankur, 26 Nov: "for Kentworth Biosciences make sure we have gaps in count and size both"): the install
#     dates made realistic on the book as George's app reads it, before his indices (r3_fl.js r3flGaps; that file sits above
#     this line in the same script, so its top level cannot reach D); R5-70 (Ankur, 27 Nov: "every quarter won't have data as we
#     discussed"): the support ends ahead of today co-termed to their sites' renewal dates, as Renewals' (r3_rn.js r3RnCotermBook)
old_d = "\nconst D = window.__C360__;\n"
once(html, old_d, "George's app reading the book")
html = html.replace(old_d, old_d + "r3flGaps();   /* R5-55: the install dates, made realistic, before the indices (r3_fl.js) */\n"
                  "r3RnCotermBook();   /* R5-70: the support ends ahead of today on their sites' renewal dates, as Renewals (r3_rn.js) */\n")

# 6 · the THEME NOTES, at the very end of the file
html = html.rstrip('\n') + '\n' + T.html_comment()

OUT.write_text(html, encoding='utf-8')
(HERE / 'THEME.md').write_text(T.markdown(), encoding='utf-8')
(HERE / 'PORT_NOTES.md').write_text(declared.port_notes(), encoding='utf-8')
print(f'built {OUT.name}: {len(html):,} bytes, {html.count(chr(10)) + 1:,} lines '
      f'(+{len(html) - len(SRC.read_text(encoding="utf-8")):,} bytes)')
