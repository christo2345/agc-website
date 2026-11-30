// backend/portalUploads.js · Nov 30 2026 (Chris: "send uploads straight to Airtable and drop ImgBB ... okay fix it")
//
// Files a signed-in partner uploads in the Partner Portal (void cheque, US tax form, certificate of insurance, signature,
// profile photo, project and shipment photos) used to go to ImgBB, a public image host, where every copy stayed forever at
// an open link with no login. Now each file goes into AGC's own Airtable: one row in the private table 🔒 PORTAL UPLOADS,
// tagged with the partner's record id. The portal gets back Airtable's own link to that file (it only works for a few hours)
// and saves it into the real field exactly as before, so Airtable keeps its own copy there. Nothing else in the portal changes.
// The daily job cleanPortalUploadsJob (jobs.config) deletes holding rows once they are a day old.
//
// Limits: pictures (JPG, PNG, GIF, WEBP, HEIC) and PDF only, checked from the file itself, 5 MB a file (Airtable's limit for
// direct uploads; ImgBB allowed 8 MB). The Airtable token comes from Secrets Manager (AIRTABLE_TOKEN), never from the page.
import { getSecret } from 'wix-secrets-backend';
import { fetch } from 'wix-fetch';

const BASE = 'app7LeveIY3JoIqBp';
const TABLE = 'tblgzJLjpbPk9NTFy';            // 🔒 PORTAL UPLOADS
const F_NAME = 'fldG4qZnCVRXlizTy';           // FILE NAME
const F_FILE = 'fldEjIoq64OH5YJVO';           // FILE (attachments)
const F_INST = 'fldjnff3qBijKOQK4';           // INSTALLER ID
const F_AT = 'flddrZxc1au575MVs';             // UPLOADED AT
const API = 'https://api.airtable.com/v0';
const CONTENT = 'https://content.airtable.com/v0';
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

// What the file really is, from its first bytes (the name can say anything).
export function fileKind(b64, filename) {
  let head = '';
  try { head = Buffer.from(String(b64 || '').slice(0, 32), 'base64').toString('latin1'); } catch (e) { head = ''; }
  if (head.indexOf('%PDF') === 0) return { type: 'application/pdf', ext: 'pdf' };
  if (head.charCodeAt(0) === 0xff && head.charCodeAt(1) === 0xd8) return { type: 'image/jpeg', ext: 'jpg' };
  if (head.indexOf('\x89PNG') === 0) return { type: 'image/png', ext: 'png' };
  if (head.indexOf('GIF8') === 0) return { type: 'image/gif', ext: 'gif' };
  if (head.indexOf('RIFF') === 0 && head.slice(8, 12) === 'WEBP') return { type: 'image/webp', ext: 'webp' };
  if (head.slice(4, 8) === 'ftyp' && /^(heic|heix|hevc|mif1|msf1|heif)/.test(head.slice(8, 12))) {
    const ext = /\.heif$/i.test(String(filename || '')) ? 'heif' : 'heic';
    return { type: 'image/' + ext, ext };
  }
  return null;
}

function cleanName(filename, ext) {
  let name = String(filename || 'upload').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 150) || 'upload';
  const extRe = ext === 'jpg' ? /\.(jpe?g)$/i : new RegExp('\\.' + ext + '$', 'i');
  if (!extRe.test(name)) name += '.' + ext;
  return name;
}

async function headers() {
  const token = await getSecret('AIRTABLE_TOKEN');
  return { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' };
}

// Puts one file in 🔒 PORTAL UPLOADS for this partner. Answers in the same shape the portal already reads
// ({ url, display_url, thumb_url, delete_url }), or { error, status }.
export async function storeUpload(installerId, b64, filename) {
  const data = String(b64 || '');
  const kind = fileKind(data, filename);
  if (!kind) return { error: 'only pictures and PDF files can be uploaded', status: 400 };
  if (Math.floor(data.length * 0.75) > MAX_UPLOAD_BYTES) return { error: 'file too large (5 MB max)', status: 400 };
  const name = cleanName(filename, kind.ext);
  const H = await headers();
  const cr = await fetch(API + '/' + BASE + '/' + TABLE, {
    method: 'POST', headers: H,
    body: JSON.stringify({ fields: { [F_NAME]: name, [F_INST]: String(installerId || ''), [F_AT]: new Date().toISOString() } })
  });
  const cj = await cr.json().catch(() => ({}));
  if (!cr.ok || !cj.id) { console.warn('portal upload: row not created', cr.status); return { error: 'upload failed', status: 500 }; }
  const up = await fetch(CONTENT + '/' + BASE + '/' + cj.id + '/' + F_FILE + '/uploadAttachment', {
    method: 'POST', headers: H,
    body: JSON.stringify({ contentType: kind.type, file: data, filename: name })
  });
  const uj = await up.json().catch(() => ({}));
  const list = (uj && uj.fields && (uj.fields[F_FILE] || uj.fields['FILE'])) || [];
  const a = list[list.length - 1];
  if (!up.ok || !a || !a.url) {
    console.warn('portal upload: file not stored', up.status);
    try { await fetch(API + '/' + BASE + '/' + TABLE + '/' + cj.id, { method: 'DELETE', headers: H }); } catch (e) {}
    return { error: 'upload failed', status: 500 };
  }
  const th = a.thumbnails && (a.thumbnails.large || a.thumbnails.small);
  return { url: a.url, display_url: a.url, thumb_url: th && th.url ? th.url : a.url, delete_url: '', filename: name };
}

// Deletes holding rows made more than a day ago (the real fields keep their own copies). Returns how many went.
export async function cleanPortalUploads(maxRows = 1000) {
  const H = await headers();
  const formula = encodeURIComponent("IS_BEFORE(CREATED_TIME(), DATEADD(NOW(), -1, 'days'))");
  let gone = 0;
  while (gone < maxRows) {
    const r = await fetch(API + '/' + BASE + '/' + TABLE + '?pageSize=100&fields%5B%5D=' + F_NAME + '&filterByFormula=' + formula, { headers: H });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { console.warn('cleanPortalUploads: list failed', r.status); break; }
    const ids = (j.records || []).map((x) => x.id);
    if (!ids.length) break;
    for (let i = 0; i < ids.length; i += 10) {
      const q = ids.slice(i, i + 10).map((id) => 'records%5B%5D=' + id).join('&');
      const d = await fetch(API + '/' + BASE + '/' + TABLE + '?' + q, { method: 'DELETE', headers: H });
      if (!d.ok) { console.warn('cleanPortalUploads: delete failed', d.status); return gone; }
      gone += Math.min(10, ids.length - i);
    }
  }
  return gone;
}

export async function cleanPortalUploadsJob() {
  try { const n = await cleanPortalUploads(); console.log('cleanPortalUploads: ' + n + ' old holding rows deleted'); }
  catch (e) { console.error('cleanPortalUploads', e); }
}
