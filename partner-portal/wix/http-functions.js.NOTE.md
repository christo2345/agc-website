# backend/http-functions.js mirror

This file mirrors the **portal part** of the published Wix `backend/http-functions.js` (up to the AGC-PORTAL-PART-END marker).
The live Wix file also holds the LiveKit / office / ATLAS AI / Alfred rating part (see `http-functions.atlas-part.js`).
Never paste this mirror over the whole Wix file: merge changes into it, or the LiveKit, ATLAS and rating endpoints disappear.

Dec 5 2026: published portal 6.343 backend (new jobs only after the PM TO INSTALLER request, AGC UPDATES, getItems, estimateLatest),
merged into the live file with the LiveKit / ATLAS part kept.

Dec 6 2026: published the security fixes (see security-fixes-dec6.md): dev guard (DEV_OPEN_UNTIL), staff view only, banking change alert,
sign-up closed, closeouts filtered, schema / invoice-field need sign-in, partnerGate passes the link code + signs out everywhere.
