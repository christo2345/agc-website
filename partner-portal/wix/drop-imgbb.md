# Partner Portal: uploads go into Airtable, ImgBB dropped (Nov 30 2026)

Why (Chris: "okay fix it"): every file a partner uploaded in the portal (void cheque, US tax form, certificate of
insurance, signature, profile and project photos) went through Wix to **ImgBB**, a public image host, and every copy
stayed there forever at an open link with no login. A void cheque shows full bank numbers and a W-9 / W-8BEN shows a tax ID.

Now each file goes into AGC's own Airtable: one row in the private table **🔒 PORTAL UPLOADS** (`tblgzJLjpbPk9NTFy`,
created Nov 30), and the portal gets Airtable's own link to it. That link only works for a few hours, which is all it needs:
the portal saves it into the real field right away and Airtable keeps its own permanent copy there (same as today).
A daily job deletes holding rows older than a day. **The portal file on GitHub does not change.**

Limits: pictures (JPG, PNG, GIF, WEBP, HEIC) and PDF only, checked from the file itself; 5 MB a file (Airtable's limit
for direct uploads; ImgBB allowed 8 MB).

## In Wix (Dev Mode, Backend). Then Save, test, Publish.

1. **New file `backend/portalUploads.js`**: paste the whole of `partner-portal/wix/portalUploads.js` from the repo.
2. **`backend/http-functions.js`**:
   a) under the line `import { rulesForPortal, writeLog, aiEnabledFor } from 'backend/fieldOpsAlfred';` add
      ```js
      import { storeUpload } from 'backend/portalUploads';   // portal uploads into Airtable, not ImgBB (Nov 30 2026)
      ```
   b) replace the whole `export async function post_uploadFile(request) { ... }` with the one in the repo copy
      (`partner-portal/wix/http-functions.js`, section "FILE UPLOADS (into AGC's own Airtable ...)").
   c) delete the line `const IMGBB_UPLOAD = 'https://api.imgbb.com/1/upload';` (nothing uses it any more).
3. **`backend/jobs.config`**: add this entry to `"jobs"` (the repo copy already has it):
   ```json
   { "functionLocation": "/portalUploads.js", "functionName": "cleanPortalUploadsJob",
     "description": "Every day: delete 🔒 PORTAL UPLOADS holding rows older than a day (the real fields keep their own copies)",
     "executionConfig": { "cronExpression": "41 9 * * *" } }
   ```
4. **Test before publishing**: Save, then in the live portal (open without a password until Jan 4) open a partner that
   is not a hands-off project partner, or a test partner, go to My Profile > Insurance and upload a small PDF.
   Check: a row appears in 🔒 PORTAL UPLOADS, the PDF lands in that partner's Insurance Document PDF, and nothing goes
   to api.imgbb.com (browser Network tab). Then put that partner's real file back and remove the test file.
   If the upload fails, Wix Logs shows `portal upload: ...` with the Airtable status.
5. **Publish.**
6. Wix Secrets Manager: leave `IMGBB_KEY` in place until step 7 is done, then delete it. The client portal does not
   upload (its key is empty), and nothing else in the backend reads it.

## 7. Delete the old copies on ImgBB

ImgBB has no list or delete API for an account key, so this is done in the ImgBB dashboard (signed in as the account
that owns the key): imgbb.com > sign in > your profile > the uploaded images.

**Keep** logos and brand pictures: `AGC-LOGO.png` (`https://i.ibb.co/PGXhzkSC/AGC-LOGO.png`) is still used by the
client portal and may be used in emails. **Delete** everything partners uploaded: void cheques, tax forms (W-9, W-8BEN,
W-8BEN-E), certificates of insurance, signatures, profile photos, project / shipment / closeout photos. Airtable already
has its own copy of each, so nothing in Airtable or the portals breaks.
