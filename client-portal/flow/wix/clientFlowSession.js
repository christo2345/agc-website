// ─────────────────────────────────────────────────────────────────────────
//  backend/clientFlowSession.js — CLIENT FLOW (client portal, vendor portal twin), Dec 18 2026, desk 4.4.
//  Made from partner-portal/wix/partnerSession.js (same session
//  system), pointed at AGC CLIENTS. Shared by clientFlow.web.js (sign-in) and the clientFlow* endpoints in
//  http-functions.js. Its own Airtable token (AGCClientPortalWix), its own signing key (AGC_CLIENT_SESSION_KEY)
//  and its own staff secret (AGCClientPortalStaff, view only). Nothing here reaches the browser but the token.
//  Projects a client sees (Chris, Dec 18 2026): where they are the CLIENT + where they are copied
//  (RELATED CLIENT CONTACT(s), kept current from the Missive To / CC). Hidden: test projects, hands-off projects.
// ─────────────────────────────────────────────────────────────────────────
import crypto from 'crypto';
import { getSecret } from 'wix-secrets-backend';
import { fetch } from 'wix-fetch';

export const AIRTABLE_SECRET_NAME = 'AGCClientPortalWix';   // the client portal's own Airtable token (TEAM AGC base only)
export const STAFF_SECRET_NAME = 'AGCClientPortalStaff';   // optional: staff password that opens any client's portal, VIEW ONLY
export const SESSION_SECRET_NAME = 'AGC_CLIENT_SESSION_KEY';   // its own signing key; until it exists the key comes from AGCClientPortalWix
export const BASE = 'app7LeveIY3JoIqBp';
export const CLIENTS = 'tbluPxLbv2umXMK01';   // AGC CLIENTS
export const SESSION_DAYS = 1;
export const OPEN_WITHOUT_PASSWORD_UNTIL = '';   // always off for clients
export const openWithoutPassword = () => !!OPEN_WITHOUT_PASSWORD_UNTIL && Date.now() < Date.parse(OPEN_WITHOUT_PASSWORD_UNTIL + 'T00:00:00-08:00');

// Field IDs on AGC CLIENTS (renaming a column changes nothing here)
export const IF = {
  firstName: 'fldrUn9yebdxfX4B7',      // NAME
  email: 'fldpi1M74PzpRsBWW',          // EMAIL ADDRESS
  password: 'fldT1jFyOy4oFdAsN',       // PORTAL PASSWORD (ENCRYPTED)
  passwordSetOn: 'fldId6dQooXxiSGyU',  // PORTAL PASSWORD SET ON
  projects: 'fldzQMhCPPyEudeas',       // AGC PROJECTS. (projects where they are the CLIENT)
  copiedProjects: 'fldZx25siR6dXxWEO', // AGC PROJECTS (projects where they are a RELATED CLIENT CONTACT, i.e. copied)
  tempPassword: 'fldLWC2f7fQkq2obI',   // PORTAL TEMP PASSWORD
  tempIssuedOn: 'flds6RkCU5zLHUX70',   // TEMP PASSWORD ISSUED ON (unused temporary passwords last 30 days)
  tempRequested: 'fldWo8xW8s3DjNpLw',  // TEMP PASSWORD REQUESTED (an Airtable automation emails the code)
  portalCode: 'fldMX0cbjQPdab5oq',     // PORTAL CODE (the &code= of the personal link)
  signInFails: 'fldYTjNMmQuIk11EU',    // 🔒 PORTAL SIGN-IN FAILS ('count|first try')
  signedOutAt: 'fldMqNEYYGSZbZAAN',    // 🔒 PORTAL SIGNED OUT AT (sessions made before it stop working)
  salutation: 'fldOTHK6hELfDupDY',     // SALUTATION ('Mr Patrick'; blank = first name)
  business: 'fld2SmWWJA3BAqZyC',       // BUSINESS
  emailPending: 'fldESGuiWR2KgN9XR'    // ✉️ EMAIL CHANGE PENDING
};

const AT = 'https://api.airtable.com/v0/';
let _key = null, _keyAt = 0;
export async function airtableKey() {
  if (!_key || Date.now() - _keyAt > 300000) { _key = await getSecret(AIRTABLE_SECRET_NAME); _keyAt = Date.now(); }
  return _key;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function airtable(path, opts = {}) {
  for (let attempt = 0; ; attempt++) {
    try { return await airtableOnce(path, opts); }
    catch (e) { if (e.status !== 429 || attempt >= 2) throw e; await sleep(1200 * (attempt + 1)); }
  }
}
async function airtableOnce(path, { method = 'GET', body } = {}) {
  const key = await airtableKey();
  const res = await fetch(AT + path, {
    method,
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (json.error && (json.error.message || json.error.type)) || ('Airtable error ' + res.status);
    const err = new Error(msg); err.status = res.status; throw err;
  }
  return json;
}

export const isRecId = (v) => /^rec[A-Za-z0-9]{14}$/.test(String(v || ''));
export const pwOf = (rec) => String((rec && rec.fields && rec.fields[IF.password]) || '').trim();
export const firstNameOf = (rec) => String((rec && rec.fields && rec.fields[IF.firstName]) || '').trim();
export const tempOf = (rec) => String((rec && rec.fields && rec.fields[IF.tempPassword]) || '').trim();
export const emailOf = (rec) => String((rec && rec.fields && rec.fields[IF.email]) || '').trim();

// Client record by FIELD ID (cached 60 s; sign-in always reads fresh)
const clientById = new Map();
export async function getClientRecord(id, freshRead) {
  if (!isRecId(id)) return null;
  const hit = clientById.get(id);
  if (!freshRead && hit && Date.now() - hit.at < 60000) return hit.rec;
  let rec = null;
  try { rec = await airtable(`${BASE}/${CLIENTS}/${id}?returnFieldsByFieldId=true`); } catch (e) { if (e.status !== 404) throw e; }
  if (rec) clientById.set(id, { rec, at: Date.now() });
  return rec;
}
export function forgetClient(id) { clientById.delete(id); }

let _signKey = null, _signFrom = '', _ownKey = null, _ownAt = 0;
async function ownSessionKey() {
  if (_ownKey === null || Date.now() - _ownAt > 300000) {
    try { _ownKey = String(await getSecret(SESSION_SECRET_NAME) || '').trim(); } catch (e) { _ownKey = ''; }
    _ownAt = Date.now();
  }
  return _ownKey;
}
async function signKey() {
  const own = await ownSessionKey();
  const secret = own.length >= 32 ? 'own|' + own : await airtableKey();
  if (!_signKey || _signFrom !== secret) {
    _signKey = crypto.createHash('sha256').update('agc-client-flow-session|' + secret).digest();
    _signFrom = secret;
  }
  return _signKey;
}
const b64u = (buf) => Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => Buffer.from(String(s).replace(/-/g, '+').replace(/_/g, '/'), 'base64');
export const fingerprint = (stored) => crypto.createHash('sha256').update('pw|' + String(stored || '')).digest('hex').slice(0, 16);

export async function makeToken(clientId, fp) {
  const body = b64u(JSON.stringify({ c: clientId, x: Date.now() + SESSION_DAYS * 864e5, f: fp, i: Date.now() }));
  return body + '.' + b64u(crypto.createHmac('sha256', await signKey()).update(body).digest());
}
export async function readToken(token) {
  const [body, sig] = String(token || '').split('.');
  if (!body || !sig) return null;
  const want = b64u(crypto.createHmac('sha256', await signKey()).update(body).digest());
  if (want.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(want), Buffer.from(sig))) return null;
  try { const d = JSON.parse(unb64u(body).toString('utf8')); return d && isRecId(d.c) && d.x > Date.now() ? d : null; } catch (e) { return null; }
}
export async function staffPassword() { try { return String(await getSecret(STAFF_SECRET_NAME) || '').trim(); } catch (e) { return ''; } }

// The signed-in client for a token, or null. A token stops working when it
// expires, when the password in Airtable is cleared or changed, or when the
// staff password changes (for staff sessions).
export async function sessionClient(token) {
  const d = await readToken(token);
  if (!d) return null;
  const rec = await getClientRecord(d.c);
  if (!rec) return null;
  rec.__issued = Number(d.i) || 0;
  // Dec 6 2026: signed out (on any device) after this token was made = this token is over. Staff tokens are not the client's.
  const out = Date.parse((rec.fields && rec.fields[IF.signedOutAt]) || '');
  if (out && !String(d.f || '').startsWith('staff:') && (Number(d.i) || 0) < out) return null;
  // Dec 3 2026: 'open2' = opened by a link with its right &code= ('open' tokens from links without a code no longer work)
  if (d.f === 'open2') { if (!openWithoutPassword()) return null; rec.__staff = false; return rec; }
  const staff = String(d.f || '').startsWith('staff:');
  const fp = staff ? 'staff:' + fingerprint(await staffPassword()) : fingerprint(pwOf(rec));
  if (d.f !== fp) return null;
  if (staff && fp === 'staff:' + fingerprint('')) return null;
  if (!staff && !pwOf(rec)) return null;
  rec.__staff = staff;
  return rec;
}

// The projects a client may see (Chris, Dec 18 2026): where they are the CLIENT + where they are copied.
export function clientProjectIds(rec) {
  const f = (rec && rec.fields) || {};
  const a = Array.isArray(f[IF.projects]) ? f[IF.projects] : [];
  const b = Array.isArray(f[IF.copiedProjects]) ? f[IF.copiedProjects] : [];
  return [...new Set([...a, ...b].filter(isRecId))];
}
export const HANDS_OFF = ['17329', '17334', '19043', '19072'];
