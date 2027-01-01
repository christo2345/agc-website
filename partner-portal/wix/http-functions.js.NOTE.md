# backend/http-functions.js mirror

This file mirrors the **portal part** of the published Wix `backend/http-functions.js` (up to the AGC-PORTAL-PART-END marker).
The live Wix file also holds the LiveKit / office / ATLAS AI / Alfred rating part (see `http-functions.atlas-part.js`).
Never paste this mirror over the whole Wix file: merge changes into it, or the LiveKit, ATLAS and rating endpoints disappear.

Dec 5 2026: published portal 6.343 backend (new jobs only after the PM TO INSTALLER request, AGC UPDATES, getItems, estimateLatest),
merged into the live file with the LiveKit / ATLAS part kept.

Dec 6 2026: published the security fixes (see security-fixes-dec6.md): dev guard (DEV_OPEN_UNTIL), staff view only, banking change alert,
sign-up closed, closeouts filtered, schema / invoice-field need sign-in, partnerGate passes the link code + signs out everywhere.

Dec 7 2026: published the security audit fixes (desk Alfred): VOID CHECK: goes out as "on file: yes / no" only (a stand-in entry, never the
picture; the stand-in is dropped on save), post_alfredAsk 10-per-hour limit for which=client too, and canWriteProject() (ownsProject +
visibleTo(), so hands-off by id or AGC # and unsent new jobs) on post_patchProject, post_uploadInvoiceAttachment and post_upsertCloseout.
Cloudflare agc-speech: origins limited to AGC's own (no *.wixsite.com / *.filesusr.com), deployed as version 824954bb.
Dec 7 2026 (fix 4, Chris: temp passwords only): AGC INSTALLERS has TEMP PASSWORD ISSUED ON (fldK4jjx2xsAMlXsO). partnerPortal.web.js refuses a
temporary password 30 days after it (empty = Dec 7 2026); "Email me my temporary password" then writes a fresh code + stamps and the email
automation sends it. The two temp-password automations stamp the date too. Link codes do not expire. Test accounts stay as they are (Chris).

Dec 10 2026 (desk Alfred 4.3, portal 6.396): published the banking change alert fix. Only the BANK DETAILS OR EMAIL CHANGED block was
swapped in the live file (checked byte for byte against this mirror before and after; the rest of the live file untouched): the
"task already waiting?" read no longer asks for fields[] on a single record (Airtable refused it, so every save made a task + email),
one alert per completed save with a 10 minute cooldown per partner, payment hold stamp always set.

Dec 17 2026 (desk Alfred, Chris approved the preview, relay rec6PI5HPadYn2dON): the portal visit labels for job changes now carry the
project record: 'Shipment report updated for a job [recXXX]' and 'Invoice uploaded for a job [recXXX]' (post_patchProject and
post_uploadInvoiceAttachment). Only those 3 strings were edited in the live file (matched once each, checked before and after), then
published. PORTAL VISIT SUMMARY (wflN1xmwRsJCtAafL) reads the tag and drafts the confirmation as a reply in that job's own Missive thread.

Dec 22 2026 (desk Alfred P2, portal 6.403, relays recHeNePYOYdTCRMB + rechN2YygK7WLV6p6, Chris yes): PARTNER VIEW PRIVACY block added before
cleanProject (partnerView(out) called at its end) and the same filter on the closeout lookups (PROJECT SCOPE / LAYOUTS & PLANS from RELATED
PROJECT) in cleanCloseout. Only those 3 places were changed in the live file (each anchor matched once, applied in the Wix editor model).
IMPORTANT NOTES FOR INSTALLER is never filtered. Nothing is deleted in Airtable; it is the partner's view only.

Dec 23 2026 (desk Alfred P2, portal 6.404, relay rechcgLIsyi3mPK3k, Chris yes): banking alert wording (no phone call: update Plooto, then mark the
task done; hold kept until done), new first-time banking task (BANKING ADDED, no hold) and the needVoidCheque flag on post_patchInstaller.
Only those 5 places were changed in the live file (each anchor matched once, applied in the Wix editor model, no editor errors in the new lines), then published.

Dec 27 2026 (P1, relay rec8nAyQbWXK59QOs, Chris yes): INSTALLER_WRITABLE gets '🎂 BIRTHDAY (DAY + MONTH)' (one name added in the live file, nothing else), published 3:23 PM Mexico City, with portal 6.406 (optional Birthday in My Profile, Notes part).

Dec 29 2026 (Humphrey, relay recLUpco7l2zXXpFf): INSTALLER_READABLE gets '🧾 ALL CLEAR' + '🧾 STILL OPEN', and cleanInstaller sends only the
"- item" lines of STILL OPEN (never "still being checked" / "can't tell"). Two lines added in the Wix editor (everything else identical), SAVED,
NOT PUBLISHED: a publish would also put the new credit application page live, which is not approved yet.

Dec 31 2026 (Humphrey, relay rect26dYgJibW5HKp): Mission Rank endpoints added at the end of this mirror (GET missionRank, POST missionRankAlias).
PUBLISHED Dec 31 2026, 5:50 PM Mexico City (Chris's typed yes), appended at the very end of the live file, nothing else changed or waiting in the editor.
Answers only Test Testerson (RANK_ON); every other partner gets on: false. Goes with AGC Flow 6.415.

Dec 31 2026, evening (Humphrey, relays recmyxhjAXUKoOWWp, rec0mWcRtp3Ga83Mj, rec43Fz98H7NDnKZt): Mission Rank part of this mirror (AGC Flow 6.416).
Captain (75) opens the board, one decimal rounded down, the partner's own name for his own screen, no project counts for others, and scores worked out
right away (rankFresh: only the companies that changed since the last look). PUBLISHED Dec 31 2026, 6:28 PM Mexico City, on Chris's typed yes.
The live file also holds a small list of company names that are on file twice (SAME / RANK_SAME); it is left empty here on purpose.

Jan 1 2027 (Humphrey, relay reckMC9LnAHYBLEKu): Mission Rank answers at once from the saved scores and works out changes behind it; only right after an
action (now=1) it waits. The signed-in record is read by field id: the partner's own first and last name come back, and his own name, company, email and
address are really refused as an alias. PUBLISHED Jan 1 2027, 10:27 AM Mexico City, on Chris's typed yes.
