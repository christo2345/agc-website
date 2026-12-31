# Client Flow, install photos (relay recGlKg9UUjZCAz9I)
NOT DEPLOYED. Preview only until Chris says yes.
- `worker.js` = small Cloudflare worker between the portal and Google Drive. The photos stay in Drive, in the CLIENT PHOTOS folders the close-out email opens.
- `core.js` = cleaning (location, camera, author data out; picture untouched), zip written while it is sent, sealed passes.
- `node test.mjs <folder with photos>` = all checks plus a 1,500 photo, 60 store zip.
Still to build after the yes: the gallery in the project page, and one server action in Wix that checks the project is the client's own, applies the ONE rule for when photos show, and seals the pass.
