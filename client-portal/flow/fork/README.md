# Client Flow 0.2.x: the vendor portal, for clients (P1, Dec 21 2026)

Chris, Dec 21 2026: the client portal must be almost identical to the vendor portal, so "copy the vendor file".
Not live anywhere yet. 0.1.4 (`../index.html`) stays as it is until this one is ready.

- `build.py` makes `index.html` from `partner-portal/index.html` (vendor 6.401) with a list of patches. A patch that no longer matches stops the build.
- `bridge.client.js` replaces the vendor bridge: the vendor pages' Airtable calls are answered from `/_functions/clientFlow` only
  (the Client Flow backend and its server allow-list). Every write, upload and installer-only call is refused in the browser.
- Sign-in: the shell always talks to `/_functions/clientFlowGate` (its `agc_partner_*` messages become `agc_client_*` and back),
  with `?client=` / `&code=` from the address or from the Wix box (`window.__CF_PARAMS`).
- ALFRED: client data only; no AI service, no installer context, time off or ratings calls.
- `VERSION` = Client Flow version; `version.json` is written by the build for the vendor-style fresh-copy check.

Progress: 0.2.0 (Dec 21): shell, sign-in card, Home running on client data (mock tested, no installer calls leave the page).
Next: Home wording and tiles for clients (balance due, My Account, My Statement), My Projects sections, My Account page, EN/FR/ES, ALFRED client answers.
