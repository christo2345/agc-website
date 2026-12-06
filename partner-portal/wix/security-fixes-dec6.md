# Partner Portal security fixes (PUBLISHED Dec 6 2026 · Wix backend + Vendor Portal page code + portal 6.348)

Chris, Dec 6 2026: full security check of the partner portal, then "lets fix it all". His four calls:
take over the PARTNER PORTAL build lock; bank changes = save + alert Flavz + hold pay; close public sign-up;
staff password stays but view only.

## What changed

| # | Problem found | Fix | Where |
|---|---|---|---|
| 1 | The password typed in the portal was posted to `'*'` and the portal obeyed messages from any window, so a page that embedded the portal could read it | Messages go only to `https://www.americangraphiccontractors.com` / `https://americangraphiccontractors.com`; only our own parent on that address is listened to | `index.html` (6.348) |
| 2 | Bank details and emails could be changed with no alert | A change to details already on file stamps **🏦 BANKING CHANGED (VERIFY BEFORE PAYING)** (`fld589tFtZiTHywqZ`) and makes ONE task for Flavz (TASK LIST, 🔥🔥 ASAP, BANKING): last 4 digits only, the phone on file BEFORE the change, what to do. No new task while the stamp is set. First-time entries are onboarding, not alerts | `http-functions.js` post_patchInstaller |
| 3 | Anyone could create partner records (open sign-up) | `createInstaller` answers 403; no brand-new-profile shortcut in sign-in; the sign-up button is gone; a record id sent by the page no longer starts a profile | `http-functions.js`, `partnerPortal.web.js`, page code, `index.html` |
| 4 | The link code was only checked when opening the link | Sign-in, temporary password check, "email me my temporary password", create password and forgotten password all need the link's `&code=` | `partnerPortal.web.js`, page code, partnerGate |
| 5 | Lockouts lived in each Wix server's memory | Wrong passwords / temporary passwords / link codes are counted on the partner's record: **🔒 PORTAL SIGN-IN FAILS** (`fldKtXN8ODoaLsOYl`, `count|first try`). 8 in 15 min = locked on every server. Clearing the cell unlocks. Phone gate also limits one visitor (IP, counted only) to 30 tries per 15 min | `partnerPortal.web.js`, partnerGate |
| 6 | The staff password opened any portal with full edit rights | Staff sessions are view only: every write endpoint answers 403; staff questions are not logged as the partner's; the notice says "view only" | `http-functions.js`, `partnerPortal.web.js` |
| 7 | Closeouts came back whole; on shared jobs one installer could edit / delete another's | Only my own closeouts (or rows with no installer named), allow-listed fields (PHOTO AGENT kept: the portal shows it); edit / delete only my own; STATUS can only be NEW SUBMISSION / SUBMITTED (never REVIEWED) | `http-functions.js` |
| 8 | Saved-but-unpublished code (`/_functions-dev`) served partner data to anyone | Partner endpoints refuse dev calls unless `DEV_OPEN_UNTIL` (top of the portal part of `http-functions.js`) holds a future UTC time; the phone gate and phone page answer 404 on dev | `http-functions.js` |
| 9 | Outside scripts unpinned / unchecked (Turf `@7`) | Pinned + integrity hashes, each verified against what the CDN serves | `index.html` |
| 10 | Partners could tick COMPLETED EFT APPLICATION, LLC CONTRACT SIGNED? and set INSURANCE STATUS themselves | The two ticks are read only (still shown). INSURANCE STATUS is worked out on the server (no certificate or no expiry = INCOMPLETE, past = EXPIRED, 30 days = EXPIRING SOON, else ACTIVE) when the certificate / expiry changes or the page tries to change it; a status AGC set by hand is not touched by ordinary saves | `http-functions.js` |
| 11 | Schema and invoice-field endpoints answered without sign-in; store names for any store id | Both need a sign-in; store names only for stores linked to the partner's own visible jobs or their items | `http-functions.js`, bridge in `index.html` |
| 12 | Signing out only cleared the browser | Sign out stamps **🔒 PORTAL SIGNED OUT AT** (`fldebVXppJ2y3wAIV`): every token made before it stops working, on every device (up to 60 s on another Wix server). Staff signing out does not sign the partner out. Setting the field to now by hand signs a partner out everywhere | `partnerSession.js`, `partnerPortal.web.js`, page code, partnerGate |
| 13 | Session signing key comes from the Airtable token | Optional Wix secret **AGC_PORTAL_SESSION_KEY** (32+ characters) is used when it exists; until then nothing changes. Creating it signs everyone out once | `partnerSession.js` |

## Testing with unpublished code

Set `const DEV_OPEN_UNTIL = '2026-12-06T23:00:00Z';` (a time an hour or two ahead, UTC) in the SAVED copy of
`backend/http-functions.js`, test with `?agcdev=1`, then put it back to `''` and Publish. A published file must always say `''`.

## Checks (Dec 6 2026)

- Node test harness with a fake Airtable: 51 checks pass (code on every linked call, lock kept on the record and holding on a
  fresh server, sign out everywhere, staff view only, banking task with last 4 digits + old phone and no duplicate, ticks read only,
  insurance status, sign-up closed, dev refused, closeouts, store names, phone gate).
- Saved code in Wix before publishing: `/_functions-dev/getInstallerSchema` 401, `createInstaller` 403, dev `partnerGate` and
  `partnerPortal` 404 (dev guard recognises Wix's dev address).
- Live after publishing: see the AGENTS row (PARTNER PORTAL) for the results of the day.

## Still for Chris (not code)

- Turn on two-step sign-in on the GitHub account and the Wix account: whoever controls `main` controls the portal page.
- Check the scopes of the Airtable token in the Wix secret AIRTABLE_TOKEN (records + schema on the AGC base only).
- Optional: create the Wix secret AGC_PORTAL_SESSION_KEY (a long random value). I can't type keys.
- Payment runs: PARTNER ONBOARDING does not know about 🏦 BANKING CHANGED yet. The hold is Flavz's task until an agent checks the stamp.

## Dec 6 2026, later: email to Flavz

Chris: Flavz doesn't look at TASK LIST, send her an email (automatic, to her own address, as an exception to the click-to-send rule).
New Airtable automation **🏦 BANKING CHANGED → email Flavz** (`wflsshsPImcYyDtbH`): when a TASK LIST row's TASK contains
"🏦 BANKING CHANGED", Airtable emails flavz@abiggerbottom-line.com (sender name Team AGC) with the task details and its link.
Saved switched OFF; Chris turns it on in Airtable. Live portal test (Chris, Test Testerson): the task was created at 1:42 PM MT.
