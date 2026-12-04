# Pending Wix backend change (not published yet)

`http-functions.6343.js` = the published `backend/http-functions.js` (mirror in `../http-functions.js`, Dec 3 2026) plus:

1. **New jobs only after the request went out.** A job at PROJECT STATUS NEW PROJECT / READY FOR ESTIMATE, or INSTALLER STATUS NEED QUOTE,
   reaches an installer only once AGC PROJECTS "📨 PM TO INSTALLER" has a block tagged `i:<that installer's record id>`
   (written hourly by the Airtable automation "📨 PM TO INSTALLER", wflYzGxHu40JT23hw). Applies to getProjects, getProject,
   findProjectByAgcNum, alfredAiContext and getItems.
2. **AGC UPDATES** on each project: only this installer's blocks, tags cut, owner's name replaced with "AGC", money sentences dropped.
   The raw field never goes out. Plus `AGC HAS ITEMS` (yes / no).
3. **GET /_functions/getItems?projectId=rec…**: the job's INSTALLATION ITEMS assigned to this installer (or unassigned when they are the
   only installer). Allow-listed fields only: no prices, budgets, hours, client, AGC comments or internal notes.

Publish: Wix editor → Code → backend/http-functions.js → paste this file → Save → test with the portal opened with `?agcdev=1`
(/_functions-dev) → Publish. Then copy it over `../http-functions.js` so the mirror matches.

Portal 6.343 already shows the phone "Updates" tab once the backend sends AGC UPDATES / AGC HAS ITEMS; until then nothing changes.

4. **GET /_functions/estimateLatest?n=<AGC #>&h=<check code>** (Dec 4 2026, estimates): tells the estimate page on GitHub Pages
   whether its link has been replaced by a newer rev that was SENT to the client (🧾 ESTIMATE VERSIONS). Only a real check code of
   that project gets an answer, and only a SENT rev's link ever comes back. Until this is published the page simply shows no banner.
