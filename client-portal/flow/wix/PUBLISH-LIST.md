# Client portal (Client Flow 0.2.x): what goes on Wix, and the phone address

Draft for Chris's publish decision (Dec 29 2026). P3, Dec 25 2026. Nothing below is done yet. Nothing is published without Chris's yes.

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

## 5. Phone address (`portal.americangraphiccontractors.com/client`)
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

## 6. Tests (GitHub, Dec 25)
- `test/api-mock.test.mjs`: every check passes. It covers own and copied projects only, refuses hands-off projects, and confirms no internal, installer, password or credit field leaves.
- `test/page.test.mjs`: 7 of 7 PASS (phone page).


Dec 28 2026 (Humphrey): clientFlowApi.js now also has action 'aiContext' (the clientAlfredAiContext endpoint for ALFRED for Clients' AI step,
alfred-clients worker). No new http-functions lines: it rides on the existing /_functions/clientFlow endpoint. Test Testerson only (CLIENT_AI_ALL = false).
