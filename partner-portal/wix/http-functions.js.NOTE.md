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
