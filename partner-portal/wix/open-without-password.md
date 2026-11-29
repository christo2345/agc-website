# Partner Portal: open without a password, for now (PUBLISHED Nov 29 2026 · ends by itself Jan 4 2027)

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
