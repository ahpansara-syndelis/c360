# dev: PDF briefing working scripts

Claude's working scripts from building the PDF briefing (2026-12-14). They are not part of the handoff or the company pack.

- `pdfb.js`: the editing copy of the PDF code. The build itself uses the block between `PDFB:BEGIN` and `PDFB:END` at the end of `presentation-src/layers/pwlc-script.js`; that block is the canonical source.
- `relayer.sh`: writes `pdfb.js` into that block (and refuses a raw closing script tag), then runs `build_present.py`.
- `test_all.py`: composes the sample PDFs (one page, Brief, Full, three accounts, APJ territory) from the DEV HTML, prints them and reports fit. Usage: `python3 test_all.py DEV_HTML [inject.js|-] [a4|letter] [names...]`
- `ui_test.py`: the studio flow from the Present studio home.
- `header_test.py`: the PDF button in the page header, next to Present.
- `mock.py`: the driver for the approved 3-page mockup.

The scripts use absolute paths from the cloud workspace (`/home/claude/handoff/x/present-personal-handoff-20261211` and `/home/claude/pdfwork`); change them to run anywhere else. The Python ones need Playwright with Chromium.
