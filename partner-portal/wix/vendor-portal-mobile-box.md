# Vendor Portal on phones: the mobile-only box (READY, NOT ON WIX YET · Nov 28 2026)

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
- GitHub's data service allows 60 requests an hour per network address; past that the box uses jsDelivr, whose copy can lag some hours.
- Unlike the main page's box, this one holds no built-in copy of the portal (an old portal signing people in is worse than a "try again" button).
- ALFRED's mic is off inside the mobile box (the Wix dictation helper only answers the github.io address).
- When this is live, update the repo copies of `vendor-portal.page.js` and `http-functions.js` and this file's first line.
