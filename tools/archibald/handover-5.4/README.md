# Handover, Archibald 5.4 to 6.4 (Dec 29, 2026)

No partner data, portal codes or real emails in here (public repo). Test data comes from Airtable.

## 1. Holiday reply counted as an AGC answer (relay recAasbQFqd3I4cQ9). Not live.
Copy the filter SMART REPLY already uses (wfl10OYVWJLYZZxkx, step wactOHS2wYkMd1n5q, line 755) into:
- ESTIMATE FOLLOW-UP wflkxamJLRGjR10A9, step wac4SZ8lLvel9IIos, lines 544-545. FIRST: it sends by itself. Must be live before Jan 7, 2027.
- ONBOARDING DOC FINDER wflbIcp3e39ldnxpN: line 933 (receipt reply; for signNow forms count only accounting@ emails) and line 700 (tax form question).
- INSURANCE READER wflRnSxM66LmkhAAp, step wacuGbzt1DAINrfm0, line 826. Humphrey has this one open, see relay recrTc3Qrpen0YZ5M.

    .filter(m => !(AGC.test(address of m) && /●\s*Holiday hours|Happy Holidays from all of us at American Graphic Contractors|We are closed for the holidays/i.test(String(m.subject || '') + ' ' + String(m.preview || ''))))

## 2. LEARNING marks untouched emails as edited (relay recPRYIfxL34iuNWd). Not live.
wflXWepS3bcIo8W2e, step wacxm9JkRu0hYRclv, function cmpText. The two lines behind `fix` in learning_count_test.js.
Test: export DRAFT LOG pairs as pairs.json ([{t, ours, sent, s}]), then `node learning_count_test.js`. Dec 29: 26 of 26 = sent as is, planted rewrite = 83.

## 3. Mission request with the partner tracker (relay recdU7sdbMvSNTnVp). Waits on Chris's look approval.
mission_request_tracker_preview.js: needs req1.js + req2.js (the two script steps of wflrZbYs7KXA4oUcM) and p1kit.js next to it (KIT=path). screenshots.py: 1200 and 390 px, adjust its paths.

## 4. Invoice sent step (relay recBDzIhiQXbpTyZA)
The script itself is saved in Airtable as an unpublished draft: wfl0jKlklyhaHxv7k, step act2DGF3owEWVHwqb.
`node invoice_sent_test.js <that script>.js` runs 13 made-up cases.

## 5. Others
compare_drafts.py: what PMs changed, from a DRAFT LOG export. tax_receipt_preview.js: renders the tax form receipt from kit.js + partner.json.
