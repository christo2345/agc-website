# Client Flow (the new client portal, vendor portal twin)

Desk 4.4 (Archibald), started Dec 18 2026. Live by Jan 4 2027 after Chris's yes. Test client only until then (Test Testerson, reckgKTMZzDhuCFKN).

- `index.html`: the page. BUILT, do not edit by hand. `python3 build.py` makes it from the vendor portal (`partner-portal/index.html`: its stylesheet, header, menu scripts, sign-in card, sky) plus `src/`.
- `src/body.html`, `src/app.css`, `src/app.js`, `src/menu.html`: the client views, data layer and menu tiles. `VERSION`: the Client Flow version.
- `wix/clientFlowSession.js`, `wix/clientFlow.web.js`, `wix/clientFlowApi.js`: Wix backend files of the same names (sign-in, session, client data with the server allow-list). Wired in `backend/http-functions.js` as `clientFlow` and `clientFlowGate`.
- `test/api-mock.test.mjs`: backend leak test on mock data (`python3 make_api_copy.py && node api-mock.test.mjs`). `test/shots.py`: page screenshots on mock answers, 3 sizes.
- Open: `https://christo2345.github.io/agc-website/client-portal/flow/?client=<AGC CLIENTS record>&code=<PORTAL CODE>`. No link or a wrong code shows "This link is no longer working". `&agcdev=1` talks to /_functions-dev (saved, unpublished backend; only while DEV_OPEN_UNTIL is set in the saved copy).

Versions: 0.1.0 (Dec 18 2026): first preview for Chris. Sign-in (temporary password, create password, sign in, forgotten password), Home, My Projects, one project (overview, scope, files, pricing with currency, shipping, confirmed installation items with dynamic columns, approved photos), My Statement (one balance per currency, Pay), My Account. English only.
0.1.1 (Dec 18 2026): English, French, Spanish (EN · FR · ES switch in the top bar and on the sign-in card; ?lang=, then the last choice, then the browser language). Status, progress and dates follow the language; AGC's own wording from the backend (action lines, service names, item column names) stays English for now. Phones: the menu is one grid like the vendor portal's 6.257 (no Sign out tile on phones, as on the vendor portal; Sign out is at the bottom of My Account). Checked 3 sizes x 3 languages on mock data, no errors.
