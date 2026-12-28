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
  0.2.5 (Dec 28 2026, relay recvTUIsKB9BdKp1t): AI step. A typed question the fixed answers don't understand goes to the alfred-clients worker
  (../cloudflare/alfred-clients.js) with the client's own token; the worker reads only that client's data (clientFlowApi.js action aiContext,
  Test Testerson only while CLIENT_AI_ALL = false), no web search, 30 questions a day per client. Off / no key / error = the fixed reply stays.
- `VERSION` = Client Flow version; `version.json` is written by the build for the vendor-style fresh-copy check.

Progress (Dec 21): shell, sign-in, Home, My Projects (Items, Pricing, Photos), My Account (details, team, statement, payment, locations), English / French / Spanish (menu switch + sign-in card, browser language by default). Mock tested desktop / iPad / phone; no installer calls leave the page.
Next: backend phone page (clientFlowPage), publish list, live Test Testerson sign-in, SECURITY SHIELD.
