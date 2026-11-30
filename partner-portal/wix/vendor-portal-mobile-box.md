# Vendor Portal on phones: the mobile-only box (PUBLISHED · live on Wix, checked Nov 29 2026)

Why: some phones and networks cannot open github.io addresses, so the portal's box (`#html3`, loaded by address)
stays black there. The main page solved this on Nov 16 with a second, mobile-only HTML box (`mobileHtml1`) that
fetches the file through GitHub's data service, plus the full-screen custom code. This is the same setup for the
Vendor Portal page. Tested only on a mock Wix page (github.io blocked; GitHub's data service down), not on the live site.

Four changes in Wix, then Publish:

1. **Mobile box.** Vendor Portal page, mobile editor: hide the existing HTML box (hides it on phones only). Add
   Embed Code, Embed HTML, "Code", and paste all of [`vendor-portal-mobile-box.html`](vendor-portal-mobile-box.html).
   Its ID must be `mobileHtml1`. Stretch it over the page.
2. **Page code** (`public/pages/etip3.js`), in `findPortal()`: replace the line that starts `const ids = [HTML_ID,` with
   ```js
   let onPhone = false; try { onPhone = wixWindowFrontend.formFactor === 'Mobile'; } catch (e) { /* desktop box */ }
   const ids = (onPhone ? ['#mobileHtml1'] : []).concat([HTML_ID, '#partnerPortal', '#mobileHtml1', '#html1', '#html2', '#html4', '#html5', '#htmlComponent1']);
   ```
3. **Backend** (`backend/http-functions.js`), in `ALLOWED_ORIGINS`: add a comma after
   `'https://americangraphiccontractors.com'` and these two lines under it (the address Wix serves pasted-code boxes from):
   ```js
     'https://www-americangraphiccontractors-com.filesusr.com',
     'https://americangraphiccontractors-com.filesusr.com'
   ```
   Not confirmed on the live site: if a phone signs in but shows no projects, open the box's frame address and check its host.
4. **Full screen.** Dashboard, Settings, Custom Code, `agc-fullscreen-code.html`, Add Code to Pages: add Vendor Portal. Apply.

Notes
- Updates still only need a push to GitHub: the box fetches the newest `partner-portal/index.html` each time it opens.
- Sources, in order (Nov 30 2026): GitHub's raw file address (no hourly limit, copy up to 5 minutes old), GitHub's data service (60 requests an hour per network address: a phone that reloads a lot ran out on Nov 30 and the portal stopped loading), then jsDelivr (copy can lag some hours).
- Unlike the main page's box, this one holds no built-in copy of the portal (an old portal signing people in is worse than a "try again" button).
- ALFRED's mic is off inside the mobile box (the Wix dictation helper only answers the github.io address).
- When this is live, update the repo copies of `vendor-portal.page.js` and `http-functions.js` and this file's first line.

## For the Alfred doing this in Chrome (handoff from the chat "AGC - VENDOR PORTAL 2.0", Nov 28 2026)

Mr Chris approved these four changes and the publish in that chat. That chat could not reach his computer, so nothing is on Wix yet.

- Wix site: AGC, site id `55f0f0e6-19cb-4440-b0ff-5bac2f1ad939`. Page ids: Vendor Portal `etip3`, main page `awv3a`, Client Portal `c8mpt`.
- Editor: `https://admin298443-american-graphic-con.editor.wix.com/html/editor/web/renderer/edit/dca325f3-2e8c-4d21-a029-6dec16560d27?metaSiteId=55f0f0e6-19cb-4440-b0ff-5bac2f1ad939`
- Code files in the editor (Monaco models): `file:///public/pages/etip3.js` (step 2) and `file:///backend/http-functions.js` (step 3).
  The way that worked on Nov 24: find the model with `monaco.editor.getModels()`, check the anchor line is there exactly once,
  apply the edit with `pushEditOperations`, Save, reload and read it back, then Publish once.
  The live page code holds the Mapbox public key: edit the one line, never paste the repo copy over it.
- Step 1 is done by hand in the mobile editor (phone icon): look at how the main page's `mobileHtml1` box is set up and do the same on Vendor Portal.
- Step 4: the full-screen snippet is custom embed `31539303-7957-46b7-9346-0aa96e0ee845`. Its page list cannot be changed through the Wix
  connection (read-only), only in the dashboard: Settings, Custom Code.
- After Publish, check on the live site with `/vendor-portal?showMobileView=true`:
  1. the mobile box's frame address (its host must be one of the two lines added in step 3; if it is different, fix step 3 and publish again),
  2. sign-in works and projects load (the backend answers 401 without a session, which is right),
  3. the box fills the window (step 4), and desktop still loads the portal by address.
- Then update this repo: `vendor-portal.page.js`, `http-functions.js`, this file's first line (to PUBLISHED with the date), and the "The Wix side" part of `partner-portal/README.md`.
- Mr Chris's phone shows a black screen on the Vendor Portal today (his phone cannot open github.io addresses). Ask him to check his phone at the end.

## Live check, Nov 29 2026 (desk Alfred, Chrome)

All four changes were already in the Wix editor and on the live site when this check ran, so nothing was changed or republished.
- Step 1: `mobileHtml1` (comp-mx0ti98n) is on the Vendor Portal page; its code is byte-for-byte this repo's `vendor-portal-mobile-box.html`. The desktop box is hidden on mobile.
- Step 2: the `onPhone` line is in `public/pages/etip3.js`.
- Step 3: both filesusr lines are in `ALLOWED_ORIGINS` in `backend/http-functions.js`.
- Step 4: `agc-fullscreen-code.html` is applied on VENDOR PORTAL, CLIENT PORTAL and HOME NEW.
- Live, `/vendor-portal?showMobileView=true`: the box's frame host is `www-americangraphiccontractors-com.filesusr.com` (one of the step 3 lines), it fills the window and shows the sign-in screen. Desktop `/vendor-portal` still loads the portal from github.io.
- Not checked: a real sign-in with projects loading (no installer password is used by Alfred). Chrome showed a safety warning on the box's raw filesusr address, so the 401 test from that address was not run. Mr Chris to check on his phone.
