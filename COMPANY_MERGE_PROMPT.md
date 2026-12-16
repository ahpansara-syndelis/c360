# Paste this into the company Claude thread

Two blocks. Use the first if the current copy does not have the new Present yet (it covers Present and the PDF). Use the
second if Present from the 2026-12-13 pack is already merged and only the PDF is new.

Unzip this folder (`present-for-company`) next to the current copy of Sentinel in the company folder, open the thread there, and
paste the block below. If you renamed the folder, change its name in the second paragraph.

```text
Sentinel is Everpure's customer-360 application. Present is its presentation mode: single-account, several-account and territory review decks, set up from a studio home. I have finished a new version of Present in a personal mockup workspace and I want it in this workspace's current copy of Sentinel, as it is.

That finished work is the folder present-for-company, unzipped next to the current copy. Start with COMPANY_MERGE_START_HERE.md in it, then docs/PRESENT_MERGE_HANDOFF.md. The reference is out/present-dev.html (md5 144b1cf3b415c0332cd8a3fc25691eca): open it in a browser and use it as the picture of how the merged copy must look and behave. Don't read it whole into context (15 MB with an embedded workbook); grep or read excerpts.

What I'm asking: put the Present mode into the current copy so it looks and behaves like the reference. No redesign, no restyling, no cuts. Change only what the current copy forces you to change, and tell me each change and why.

How to go about it:
1. Find out what the current copy is: framework, build, how Present sits in it today, and whether it already has an earlier Present. Compare its native Present functions and data fields with the list in COMPANY_MERGE_START_HERE.md.
2. Tell me what you found, your plan and any conflict. If something can only be resolved by changing how Present looks or behaves, stop and ask me. Otherwise carry on.
3. Make a backup (or a branch) of the current copy before you change anything, then apply the merge following docs/PRESENT_MERGE_HANDOFF.md.
4. Run the checks listed in COMPANY_MERGE_START_HERE.md and report what passed, what you skipped and what is still open.

Don't touch Reliability or the other tabs' native code (r3_*, ay5_*, fin3.*, george_v3.json), real customer data, secrets or .env files, or anything outside this workspace. Leave out the mock workbook and the data bootstrap unless the current copy has no data source of its own. No Git commit, push or deploy unless I ask. The new work was built in mockup mode and is pending review, so don't describe the result as approved or live.
```

## Only the PDF (Present already merged)

```text
Next: add the PDF briefing to this workspace's copy of Sentinel, as it is. It is in the updated folder present-for-company (unzipped next to the current copy; it replaces the 2026-12-13 pack). Read the section "The PDF briefing (added 2026-12-14)" in COMPANY_MERGE_START_HERE.md, then docs/PRESENT_PDF_BRIEFING.md. Reference: out/present-dev.html (md5 144b1cf3b415c0332cd8a3fc25691eca); sample PDFs in out/pdf/.

The PDF is one self-contained block at the end of presentation-src/layers/pwlc-script.js, from PDFB:BEGIN to PDFB:END; nothing else changed since the 2026-12-13 pack. It reads the deck Present builds, so it needs the new Present in place.

For now the only entry points are a PDF button in the page header right after Present, and one beside Present now on the studio home. The flow from the account overview to the briefing and the drill-down is still being designed: do not build it.

Keep the pages, look, options and wording exactly as built. Make a backup or a branch first, tell me every change the current copy forces and why, run the PDF checks in COMPANY_MERGE_START_HERE.md and report what passed and what is open. No Git commit, push or deploy unless I ask. It was built in mockup mode and is pending review, so don't describe it as approved or live.
```
