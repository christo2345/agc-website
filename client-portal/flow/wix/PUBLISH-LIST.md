# Client portal (Client Flow 0.2.x): what goes on Wix, and the phone address

Draft for Chris's publish decision (Dec 29 2026). P3, Dec 25 2026; updated to Client Flow 0.2.5 by Humphrey (4.3), Dec 28 2026 (relay recDBOBivDrEF9UsW). Nothing below is done yet. Nothing is published without Chris's yes.

Hard date (Chris, Dec 28): live, tested and signed off before Tue Jan 12, 10 AM Mexico City, when the January client email goes out with an 'Open my client portal' button.

## LAUNCH LIST, Jan 29 2027: the February 2 client email (Barnaby, Chris on relay rec9stoStvnWkzhwQ, Dec 31 2026)
Words and design are approved (preview 4). Before Chris ticks APPROVED BY CHRIS on MARKETING SENDS recnhhNovRVdJUKOW:
- [ ] The client portal is really live.
- [ ] Every line of the email checked once more against the live portal, the eight crew lines included.
- [ ] Every client's own link checked.
- [ ] Install photos show in the portal (relay recGlKg9UUjZCAz9I)? Then ask Chris if the photo line goes back in, with a new preview.
- Ticked, the email sends itself to all clients on February 2. Only Chris ticks it. No desk does.

## 0. STATUS CHECK, Dec 28 2026 (Humphrey, read only, nothing changed)
- The Client Flow Wix part is ALREADY LIVE. The published site serves `/_functions/clientFlowPage`, and www.americangraphiccontractors.com/client-portal shows the Client Flow sign-in.
- The editor's backend files `clientFlow.web.js`, `clientFlowApi.js` and `clientFlowSession.js` match GitHub main line for line.
- Site History: the last publish was Dec 27, 3:21 PM. Since then there is ONE save: Dec 27, 5:16 PM, P1's new credit application page (relay recC8QTYYAQ44Jxi5).
  - It adds a hidden page, CREDIT APPLICATION NEW (/credit-application), plus `creditApp.web.js`, `agcCreditPdf.js` and the @wix/captcha package.
  - It waits for P3's Test Testerson run.
  - Any Wix publish would put it live too: the page is hidden, the old page is untouched and there is no redirect yet.
- So sections 1 to 3 below are done already. What is left for launch: the live tests on the personal link (computer, tablet, phone).

## 0c. WAITING FOR A WIX PUBLISH, Dec 30 2026 (Archibald, relay recT2XdGkFSPH6CRb): company projects + filter by person (decision 1)
- One backend file: `backend/clientFlowApi.js` = `wix/clientFlowApi.js`. Nothing else changes on Wix. Not saved in the editor yet.
- A colleague = same LINKED COMPANY and same work email domain. gmail and the like never count. Shipping can only be edited on your own projects.
- The page (0.3.5) is on GitHub already and shows the filter only when the backend sends colleagues, so nothing changes for clients before the publish.
- Test: `python3 make_api_copy.py && node team.test.mjs` (15 checks).

## 0b. WITHDRAWN, Dec 29 2026: "a reload keeps the sign-in"
Chris: NO, security rule. A refresh or leaving the client portal signs the client out, exactly like the partner portal.
- It was never published on Wix and never saved in the editor. The two Wix files here are back to the published version.
- Client Flow 0.3.4 took the unused half out of the page. Test: `test/reload-signout.test.py`.
- So nothing of Client Flow waits for a Wix publish.

## 1. Wix backend files (new, client portal only)
- `backend/clientFlowSession.js` = `wix/clientFlowSession.js`
- `backend/clientFlow.web.js` = `wix/clientFlow.web.js`
- `backend/clientFlowApi.js` = `wix/clientFlowApi.js`

These are new files. No existing file is replaced.

## 2. `backend/http-functions.js` (live file, merge only, never paste over it)
Add one import line and five endpoint lines. Nothing else in the file changes:

    import { clientFlowPreflight, clientFlowHandle, clientFlowGate, clientFlowPage } from 'backend/clientFlowApi';
    export function options_clientFlow(request) { return clientFlowPreflight(request); }
    export function post_clientFlow(request) { return clientFlowHandle(request); }
    export function options_clientFlowGate(request) { return clientFlowPreflight(request); }
    export function post_clientFlowGate(request) { return clientFlowGate(request); }
    export function get_clientFlowPage(request) { return clientFlowPage(request); }

Each line is checked to be absent before it is added and present once after. The live file's LiveKit, ATLAS and rating part stays untouched.

## 3. Wix page `/client-portal` (desktop, inside the website)
- One HTML box with `wix/client-flow-box.html`.
- Page code `wix/client-flow.page.js`.
- Hidden from the menu, no indexing, full screen code like the Vendor Portal page (see `client-flow-page.md`).

## 4. Other desks' saved Wix work that would publish with it
Publishing Wix publishes everything saved in the editor, not only these files. Before the publish request, the desk opens the editor and lists every saved-but-unpublished change: page by page, and backend file by backend file, compared with the published version.
- Anything that isn't Client Flow is named in the request, with its desk and relay row.
- If such a change isn't approved, the publish waits.
- List as of Dec 25: not taken yet. It needs the Wix editor in Chrome, which is blocked by a Chrome extension today. It is checked on Dec 29, right before the request.
- Dec 28: still to take, in the Wix editor on Dec 29 (Humphrey), right before the QUESTION row to Chris.
- Dec 29, 7:55 AM Mexico City (Humphrey, Site History, read only): nothing new since Dec 28. The only save after the last publish (Dec 27, 3:21 PM) is still P1's credit application save of Dec 27, 5:16 PM (relay recC8QTYYAQ44Jxi5): hidden page CREDIT APPLICATION NEW (/credit-application), backend creditApp.web.js + agcCreditPdf.js, package @wix/captcha. No other desk has saved Wix work.
- Section 0b is withdrawn, so a Wix publish would now only put live P1's hidden credit application page. The old /creditapplication page stays, no redirect, nothing changes for clients there.

## 5. Phone address (`portal.americangraphiccontractors.com/client`): DROPPED
- Chris, Dec 28: not wanted. Every client keeps the personal link from the client record (`/client-portal?client=...&code=...`). Branch `client-route` stays unmerged. The launch test checks that personal link on phone and tablet instead.

Old notes:
- The Cloudflare `agc-portal` worker gets one route: `/client` and `/client-portal` go to `/_functions/clientFlowPage`.
- The change sits on branch `client-route` (commit 9600d90). It is not on main, because the worker could deploy from main.
- Tested locally:
  - `/client?client=...&code=...` goes to the client page with the query kept.
  - `?agcdev=1` goes to the unpublished code.
  - The partner portal `/` is unchanged.
  - Unknown paths go to the website.
  - Wix's page policy header is removed, as for the partner portal.
- Deploy: through the Cloudflare dashboard for the `agc-portal` Pages project, the same way as the partner portal route.
- Chris needs to: give one yes. No new DNS: `portal.` already points to `agc-portal`.
- Order: Wix backend first (step 2), then the worker. Before that, `/client` would show "could not be loaded".

## 6. What changed since Dec 25 (0.2.3 to 0.2.5)
- The Wix files in sections 1 to 3 are unchanged since this list was written (git diff a9ae132..HEAD on `wix/` is empty). The backend already has the `statement` action that ALFRED for Clients uses.
- Everything else in 0.2.4 and 0.2.5 is on GitHub only (the page Wix loads), so it needs no Wix publish:
  - 0.2.4: ALFRED for Clients is client-only (own buttons, answers, welcome and jokes, EN / FR / ES, logged as ALFRED for Clients).
  - 0.2.5: questions the fixed answers don't understand go to P3's `alfredforclients` worker (already deployed, key already in). For Test Testerson only (`AI_CLIENTS` in `fork/alfred.client.js`). Open question for launch: switch it on for every client or keep it off at launch.
  - The build is pinned to vendor 6.401 plus the 6.405 banking line, so later partner portal changes don't reach clients by accident.

## 7. Tests (GitHub, Dec 25; rerun Dec 28)
- `test/api-mock.test.mjs`: every check passes. It covers own and copied projects only, refuses hands-off projects, and confirms no internal, installer, password or credit field leaves.
- `test/page.test.mjs`: 7 of 7 PASS (phone page).
- Dec 28 rerun: `api-mock.test.mjs` passes (no leaks), `page.test.mjs` passes, `contact-sync.test.mjs` passes (hands-off untouched).

## Install photos (Humphrey, Dec 31 2026, relay recGlKg9UUjZCAz9I), not saved in Wix yet
- backend/clientFlowApi.js: action `photos` (new import: crypto). PHOTOS_LIVE = false = Test Testerson only.
- Secrets Manager: CLIENT_PHOTOS_PASS, the same value as PASS_SECRET of the Cloudflare worker client-photos. Chris makes and types it, nobody else.

## PUBLISHED Jan 1 2027, 10:39 AM Mexico City (Humphrey, Chris's typed yes for Client Flow 0.4.0)
- backend/clientFlowApi.js in Wix = the version of Dec 28 + creditInit / creditSubmit + `photos` (Test Testerson only, off until CLIENT_PHOTOS_PASS and the worker are there).
- NOT in it: the filter by person / colleagues (relay recT2XdGkFSPH6CRb, teamOf). It waits for its own yes. The file in this folder has it, the live one has `const teamOf = async () => [];` instead.
