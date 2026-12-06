# Partner Portal: open without a password (SWITCHED OFF Dec 6 2026, passwords are back · was published Nov 29 2026)

Why: Mr Chris wants to make mobile edits with real data and no sign-in window. No installer has access yet, so for now a
personal portal link (`/vendor-portal?id=rec...`) opens straight into that installer's real portal with no password.
It switches itself off on **Jan 4 2027** (the day the portals open to installers); clearing the date switches it off sooner.
The portal file (GitHub) does not change: only three Wix files do. Then Publish.

How it stays contained: the server gives a signed token marked `open` only while the switch is on. When the date passes or
the date is cleared, every such token stops working at once and the normal sign-in comes back. A link with no `?id=` still asks for a password.

## 1. `backend/partnerSession.js`

a) Under the line `export const SESSION_DAYS = 1;` add:
```js
// Nov 29 2026 (Chris): for mobile edits, a personal portal link opens without a password until this date (Pacific).
// No installer has access before then. Set it to '' to switch this off at once.
export const OPEN_WITHOUT_PASSWORD_UNTIL = '2027-01-04';
export const openWithoutPassword = () => !!OPEN_WITHOUT_PASSWORD_UNTIL && Date.now() < Date.parse(OPEN_WITHOUT_PASSWORD_UNTIL + 'T00:00:00-08:00');
```
b) In `sessionInstaller`, right after the line `if (!rec) return null;`, add:
```js
  if (d.f === 'open') { if (!openWithoutPassword()) return null; rec.__staff = false; return rec; }
```

## 2. `backend/partnerPortal.web.js`

a) In the import from `'backend/partnerSession'`, add `openWithoutPassword` after `sessionInstaller`:
```js
  getInstallerRecord, forgetInstaller, makeToken, fingerprint, staffPassword, sessionInstaller, openWithoutPassword
```
b) Right above the line `// Sign in: password from a personal link, or email + password without one.` add:
```js
// Nov 29 2026 (Chris): open a personal link without a password while openWithoutPassword() is on (see partnerSession.js).
export const partnerOpen = webMethod(Permissions.Anyone, async ({ partner } = {}) => {
  try {
    if (!openWithoutPassword() || !isRecId(partner)) return {};
    const rec = await getInstallerRecord(partner, true);
    if (!rec) return {};
    return { token: await makeToken(rec.id, 'open'), ...initData(rec) };
  } catch (e) { return { error: explain(e) }; }
});

```

## 3. Vendor Portal page code (`public/pages/etip3.js`)

a) In the first import line, add `partnerOpen` after `partnerInit`:
```js
import { partnerLookup, partnerLogin, partnerCheckTemp, partnerSendTemp, partnerCreatePassword, partnerForgotPassword, partnerInit, partnerOpen } from 'backend/partnerPortal.web';
```
b) In `askToSignIn(message)`, right after the line `let who = {};` add:
```js
    if (LINK) { try { const o = await partnerOpen({ partner: LINK }); if (o && o.token) { signedIn(o); return; } } catch (e) { /* the sign-in window, as before */ } }
```
The live page code holds the Mapbox public key: edit these lines only, never paste the repo copy over the file.

## Check after Publish
- Open a personal link (`/vendor-portal?id=rec...`) on desktop and on a phone: the portal opens on Home with that installer's real projects, no password asked.
- `/vendor-portal` with no `?id=` still shows the sign-in window.
- A data call with no token still answers 401.
- Then update the repo copies (`partnerSession.js`, `partnerPortal.web.js`, `vendor-portal.page.js`) and this file's first line (PUBLISHED, with the date).

## Switching it off
Set `OPEN_WITHOUT_PASSWORD_UNTIL = ''` in `backend/partnerSession.js` and Publish. Otherwise it ends by itself on Jan 4 2027.

## Live check, Nov 29 2026 (desk Alfred, Chrome)

Edited in the Wix editor (only the lines above, the Mapbox key untouched), saved, read back after a reload, then published.
- Personal link (Test Testerson's Installation Company - Canada): opens straight on Home, no password, 7 projects; View Projects loads the real list. Same with `&showMobileView=true`.
- `/vendor-portal` with no `?id=`: the sign-in window.
- `/_functions/getProjects` with no token: 401.
- Not done: a test on a real phone (Mr Chris).

## Dec 3 2026: personal links need their code (PUBLISHED Dec 3 2026, portal 6.342)

Chris: lock the portal so old links stop working; passwords stay OFF (`OPEN_WITHOUT_PASSWORD_UNTIL` unchanged).
- `partnerOpen({ partner, code })` and `partnerLookup({ partner, code })` only answer when `code` exactly matches the installer's
  link code (AGC INSTALLERS `fld865OUvQ7ZhibTQ`, the `&code=` on the newest link). No code or a wrong code returns `{ badLink: true }`.
  A profile made in the last 2 hours (a brand-new partner who just signed up in the portal) needs no code. 8 wrong codes on one link
  lock that link for 15 minutes.
- Link-opened tokens are now marked `open2`; every older `open` token stopped working.
- Vendor Portal page code reads `q.code`, passes it to both calls and adds `&code=` to the phone redirect. `post_partnerGate` reads
  `body.code`. The portal (6.342) sends the code from the phone page and shows "This link is no longer working. Please use the latest
  link from AGC or contact your AGC project manager." with no sign-in fields and no name (`agc_partner_bad_link`).
- The Cloudflare `agc-portal` worker needed no change: it already forwards the whole query string.
- Live check (Test Testerson, desktop page and phone gate): new link with code opens; old link without code and a wrong code show the error.

## Dec 6 2026: switched off, passwords are back (PUBLISHED Dec 6 2026)

Chris: end the password-free opening of personal links now (instead of waiting for Jan 4 2027).
- Wix `backend/partnerSession.js`: `OPEN_WITHOUT_PASSWORD_UNTIL = ''` (was `'2027-01-04'`). Only that line changed; saved and published from the Wix editor.
  `openWithoutPassword()` is now false, so `partnerOpen` answers `{}` and every link-opened `open2` token stops working at once.
- The link code check from Dec 3 is unchanged: a link still needs its `&code=`, and now also the password.
- Before publishing: Site History showed nothing saved since the Dec 5 publish, and `/_functions/getItems` already answered 401 (live),
  so the Dec 3 PM TO INSTALLER / getItems backend was already live and nothing else went out with this publish.
- Live check (Test Testerson, desktop): the personal link with its code shows "Welcome back" and asks for the password.
- Repo copy of `partnerSession.js` matches the live Wix file exactly (same SHA-256).
- To turn it back on: put a date back in `OPEN_WITHOUT_PASSWORD_UNTIL` and Publish (the rest of the code above is still in place).
