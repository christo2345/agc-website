# Client Flow on Wix: the /client-flow page (step 5, phones and iPads). NOT DONE YET: needs Chris's go to publish.

Why: phones that cannot open github.io addresses (Chris's phone included) can still open americangraphiccontractors.com. Same idea as the
vendor portal's mobile box (partner-portal/wix/vendor-portal-mobile-box.md), but one box for every screen size.

Steps in the Wix editor (desk Alfred):
1. New page "Client Flow", URL /client-flow. Hidden from the menu, no SEO indexing (noindex), no header or footer.
2. One Embed HTML box, "Code", ID html1, stretched to the full page (desktop and mobile editor). Paste all of client-flow-box.html.
3. Page code: paste client-flow.page.js.
4. Full screen: Dashboard, Settings, Custom Code, agc-fullscreen-code.html, Add Code to Pages: add Client Flow (like Vendor Portal).
5. Publish only with Chris's go, and only when no other desk has unpublished Wix work.
6. Check: /client-flow?client=reckgKTMZzDhuCFKN&code=<PORTAL CODE> on desktop, iPad and phone (Test Testerson only). Without a link or
   with a wrong code it must say "This link is no longer working".
The box's frame is served from the filesusr addresses already on the backend's allow-list.
