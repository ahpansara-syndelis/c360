#!/bin/bash
# put the current pdfb.js into the PDFB block of pwlc-script.js and rebuild DEV
set -e
python3 - <<'PY'
from pathlib import Path
L=Path('/home/claude/handoff/x/present-personal-handoff-20261211/presentation-src/layers/pwlc-script.js')
s=L.read_text(); a=s.index('\n/* PDFB:BEGIN'); s=s[:a]
code=Path('/home/claude/pdfwork/pdfb.js').read_text()
assert '</script' not in code.replace('<\\/script','')
s+="\n/* PDFB:BEGIN · the printable briefing: PDF studio (scope, depth, areas, paper), the composer and the paper layouts. Mockup mode, 2026-12-14. See docs/PRESENT_PDF_BRIEFING.md */\n"+code+"\n/* PDFB:END */\n"
L.write_text(s)
PY
cd /home/claude/handoff/x/present-personal-handoff-20261211 && PYTHONDONTWRITEBYTECODE=1 python3 -B build_present.py 2>&1 | tail -1
