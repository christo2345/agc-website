# Client Flow 0.2.x: the vendor portal, for clients (P1, Dec 21 2026)

Chris, Dec 21 2026: the client portal must be almost identical to the vendor portal, so "copy the vendor file".
Not live anywhere yet. 0.1.4 (`../index.html`) stays as it is until this one is ready.

- `build.py` makes `index.html` from `partner-portal/index.html` (vendor 6.401) with a list of patches. A patch that no longer matches stops the build.
- `bridge.client.js` replaces the vendor bridge: the vendor pages' Airtable calls are answered from `/_functions/clientFlow` only
  (the Client Flow backend and its server allow-list). Every write, upload and installer-only call is refused in the browser.
- Sign-in: the shell always talks to `/_functions/clientFlowGate` (its `agc_partner_*` messages become `agc_client_*` and back),
  with `?client=` / `&code=` from the address or from the Wix box (`window.__CF_PARAMS`).
- ALFRED: client data only; no AI service, no installer context, time off or ratings calls.
  0.2.4 (Dec 28 2026, Humphrey, relay recrt7TVy9YDrRI0y): ALFRED for Clients is his own now (alfred.client.js, patch 14). Before, only his data source
  was swapped, so he still showed Field Ops ALFRED's installer buttons, welcome and answers. Client buttons, client answers (status, install dates,
  balance, how to pay, Client Success Manager, POs, files, shipping, store address, scope, price, invoice, details, terms), EN / FR / ES, every
  question logged in ALFRED Q&A as ALFRED for Clients (/_functions/alfredAsk). The build is pinned to vendor 6.401 (2df375c).
  0.2.5 (Dec 28 2026, relay recvTUIsKB9BdKp1t): AI step. A typed question the fixed answers don't understand goes to P3's alfredforclients worker
  (v1.0.0, branch desk-p3-previews tools/alfredforclients/worker.js) with the client's own token; it reads only that client's portal data, no web search,
  daily limit. Test Testerson only (AI_CLIENTS in alfred.client.js). Off / no key / error = the fixed reply stays.
  0.2.7 (Dec 28 2026, Humphrey, relay recDBOBivDrEF9UsW, live test on Test Testerson): Shipping hides the installer's Received / Issues
  buttons, Date shipped no longer shows the day before, Edit shipping shows the plain tracking number and saves only what changed,
  My Team leaves out cancelled projects and shows the PM as Client Success Manager without the phone and dash in the name,
  ALFRED answers both halves of a two-part question and never shows emojis or em / en dashes.
  0.2.8 (Dec 28 2026, Humphrey): the page hands its sign-in up to the Wix page so a reload keeps it (works once PUBLISH-LIST 0b is on Wix).
  0.2.9 (Dec 28 2026, Humphrey): the link (client + code) is remembered in the box window name, so a reload inside the box no longer shows "This link is no longer working".
  0.3.0 (Dec 28 2026, Humphrey): My Account on a tablet (701 to 900 px) shows the menu names again, not bare numbers.
  0.3.1 (Dec 28 2026, Humphrey): tablet My Account names in full (two lines if needed); My Team says Client Success Manager everywhere.
  0.3.2 (Dec 28 2026, Humphrey): the Photos button only shows when the project has photos (on phones it showed and did nothing).
  0.3.3 (Dec 28 2026, Humphrey, relay recivmAfoyHGfSpWW): Sign out is back in the phone menu for clients (last tile, only while signed in; desktop unchanged; partner portal unchanged).
  0.3.4 (Dec 29 2026, Humphrey, relay rec6nL5c5WRXSWWy8, Chris's security rule): a refresh or leaving signs the client out, like the partner portal; the 0.2.7 'reload keeps the sign-in' code is removed.
  0.3.5 (Dec 30 2026, Archibald, relay recT2XdGkFSPH6CRb + recIcH6SX5oMdIqle): My Projects has a filter by person (my projects, a colleague, everyone at my company),
  EN / FR / ES; it shows once the backend in wix/PUBLISH-LIST.md 0c is published. Every AGC logo is the dimensional spinning mark.
  0.3.7 (Dec 31 2026, Humphrey, relay rec0uk77fCfp2p91H): My Account step 6, Credit Application. Not started = the credit form itself, inside the portal: the same file as
  the standalone page (credit-application/index.html), loaded from GitHub, so both stay the same. Submitted / Approved = a short line, no form. The server part is clientFlow
  actions creditInit / creditSubmit (wix/clientFlowApi.js), on the client's own sign-in. Test Testerson only until CREDIT_LIVE in build.py. 0.3.6 is Archibald's, not in main yet.
  0.3.8 (Dec 31 2026, Humphrey, relay recGlKg9UUjZCAz9I): INSTALL PHOTOS in My Projects (photos.client.js, in its own shadow root). The server action `photos`
  (wix/clientFlowApi.js, Test Testerson only until PHOTOS_LIVE) gives a sealed pass for one project, the photo worker (../../photos) brings the pictures.
  Needs before it works: the worker deployed, secret CLIENT_PHOTOS_PASS in Wix = PASS_SECRET in Cloudflare, DRIVE_KEY in Cloudflare. Without them the page is as before.
  0.4.2 (Jan 1 2027, Archibald, relay recMeoDj9YKeHSaPQ): the filter by person of 0.3.5 is out again (Chris). A client sees their own + copied projects in one list.
  It also starts quiet on every visit: only a press on the sound switch turns the sound on (relay recuRTv8OtHBLcvBp).
- `VERSION` = Client Flow version; `version.json` is written by the build for the vendor-style fresh-copy check.

Progress (Dec 21): shell, sign-in, Home, My Projects (Items, Pricing, Photos), My Account (details, team, statement, payment, locations), English / French / Spanish (menu switch + sign-in card, browser language by default). Mock tested desktop / iPad / phone; no installer calls leave the page.
Next: backend phone page (clientFlowPage), publish list, live Test Testerson sign-in, SECURITY SHIELD.
  0.3.9 (Dec 31 2026, Humphrey, relay recOKMYCSpYgzQR3D): CREDIT APPLICATION shows the form only to a company without payment terms (A/R, TERMS: with any number of days = Approved card) that has not applied yet. The server refuses too.
  0.4.0 (Dec 31 2026, Humphrey, relay recgcowEpq4ZdUfoE): sign-in logo without the flickering square; mini-cards and the next view grow as one (smooth.diff, the same change as AGC Flow 6.420). LIVE Jan 1 2027 with 0.3.6 to 0.3.9; credit application and install photos for Test Testerson only.
  0.4.1 (Jan 1 2027, Humphrey, live): the five My Account cards on Home open on a computer and iPad (they were blocked by a partner-portal style).
  0.4.3 (Jan 1 2027, Humphrey): never published. The sign-in notice for staff view shows in the top bar. The test view of a real client's projects was dropped by Chris and is not in the code.
  0.4.4 (Jan 1 2027, Humphrey): credit application: In review and Approved stand in the middle; three test views for Test Testerson only (AGC_CF_TESTER).
  0.5.0 (Jan 1 2027, Humphrey, relay recnCbfMuCA4eW7iE + recGPujVXGaVFUOQv): My Calendar for clients (home.client.html, the vendor calendar with the
       client's own dates; tentative = amber; opens a project by record id). View Calendar back on Home, My Calendar in the menu. My Team is gone.
       Five sections, same order and names on Home and in My Account: 1 My Details, 2 My Statement, 3 Make a Payment, 4 My Locations, 5 Credit Application
       (four while the credit step is off: My Account then takes two places). My Details is AGC Flow's Contact Info card and saves by itself
       (server action saveMe: own name, phones, website, address only). Staff view: saveMe, shipping and creditSubmit are refused by the server.
