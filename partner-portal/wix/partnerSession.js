// ─────────────────────────────────────────────────────────────────────────
//  backend/partnerSession.js — shared by partnerPortal.web.js (sign-in)
//  and http-functions.js (the portal's data endpoints).
//
//  One installer session = a signed token made at sign-in:
//      base64url({ c: installerRecordId, x: expiresAt, f: passwordFingerprint }) . HMAC
//  The HMAC key is the Wix secret AGC_PORTAL_SESSION_KEY when it exists (Dec 6 2026),
//  otherwise it is derived from the AIRTABLE_TOKEN secret; changing either signs every
//  installer out. The fingerprint
//  of the stored password rides in the token, so clearing or changing the
//  password in Airtable ends every session for that installer.
//  Nothing here is ever sent to the browser except the token itself.
//  Dec 6 2026 (security fixes, Chris: "lets fix it all"): tokens carry the time they were made (i);
//  signing out stamps 🔒 PORTAL SIGNED OUT AT and every older token stops working; staff
//  sessions are view only (http-functions.js refuses their writes).
// ─────────────────────────────────────────────────────────────────────────
import crypto from 'crypto';
import { getSecret } from 'wix-secrets-backend';
import { fetch } from 'wix-fetch';

export const AIRTABLE_SECRET_NAME = 'AIRTABLE_TOKEN';
export const STAFF_SECRET_NAME = 'AGCPartnerPortalStaff';   // optional: staff password that opens any installer's portal, VIEW ONLY (Dec 6 2026)
export const SESSION_SECRET_NAME = 'AGC_PORTAL_SESSION_KEY';   // optional (Dec 6 2026): its own signing key; until it exists the key comes from AIRTABLE_TOKEN
export const BASE = 'app7LeveIY3JoIqBp';
export const INSTALLERS = 'tblMBJZ7INhXhjDAC';
export const SESSION_DAYS = 1;
// Nov 29 2026 (Chris): for mobile edits, a personal portal link opens without a password until this date (Pacific).
// No installer has access before then. Set it to '' to switch this off at once.
export const OPEN_WITHOUT_PASSWORD_UNTIL = '';
export const openWithoutPassword = () => !!OPEN_WITHOUT_PASSWORD_UNTIL && Date.now() < Date.parse(OPEN_WITHOUT_PASSWORD_UNTIL + 'T00:00:00-08:00');

// Field IDs on AGC INSTALLERS (renaming a column changes nothing here)
export const IF = {
  firstName: 'fldy6FqMqAnbn3aAY',      // FIRST NAME
  email: 'fldNqCuxttmg4GsWn',          // EMAIL 1
  password: 'fldsx2u4ucwBjXC4b',       // PORTAL PASSWORD (ENCRYPTED)
  passwordSetOn: 'fldQJhr3FWg9RDsqT',  // PORTAL PASSWORD SET ON
  projects: 'fldOwk1SeW6c3SNTQ',       // AGC PROJECTS (installer = INSTALLER(S) on the project)
  extraProjects: 'fldQLlvtjUIBKvRnN',  // projects where they are an ADDITIONAL INSTALLER
  tempPassword: 'fldSkkuV12oeX0xBe',   // PORTAL TEMP PASSWORD (one-time code from AGC, Nov 20 2026)
  tempIssuedOn: 'fldK4jjx2xsAMlXsO',   // TEMP PASSWORD ISSUED ON (Dec 7 2026: temporary passwords last 30 days)
  tempRequested: 'fldZNyv4DwBaImmpW', portalCode: 'fld865OUvQ7ZhibTQ',   // TEMP PASSWORD REQUESTED (stamped by 'Email me my temporary password'; an Airtable automation emails the code, Nov 21 2026)
  signInFails: 'fldKtXN8ODoaLsOYl',    // 🔒 PORTAL SIGN-IN FAILS ('count|first try', Dec 6 2026: lockouts survive server restarts)
  signedOutAt: 'fldebVXppJ2y3wAIV',    // 🔒 PORTAL SIGNED OUT AT (Dec 6 2026: sessions made before it stop working)
  bankingChanged: 'fld589tFtZiTHywqZ'  // 🏦 BANKING CHANGED (VERIFY BEFORE PAYING) (Dec 6 2026)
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

// Installer record by FIELD ID (cached 60 s; sign-in always reads fresh)
const installerById = new Map();
export async function getInstallerRecord(id, freshRead) {
  if (!isRecId(id)) return null;
  const hit = installerById.get(id);
  if (!freshRead && hit && Date.now() - hit.at < 60000) return hit.rec;
  let rec = null;
  try { rec = await airtable(`${BASE}/${INSTALLERS}/${id}?returnFieldsByFieldId=true`); } catch (e) { if (e.status !== 404) throw e; }
  if (rec) installerById.set(id, { rec, at: Date.now() });
  return rec;
}
export function forgetInstaller(id) { installerById.delete(id); }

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
    _signKey = crypto.createHash('sha256').update('agc-partner-portal-session|' + secret).digest();
    _signFrom = secret;
  }
  return _signKey;
}
const b64u = (buf) => Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => Buffer.from(String(s).replace(/-/g, '+').replace(/_/g, '/'), 'base64');
export const fingerprint = (stored) => crypto.createHash('sha256').update('pw|' + String(stored || '')).digest('hex').slice(0, 16);

export async function makeToken(installerId, fp) {
  const body = b64u(JSON.stringify({ c: installerId, x: Date.now() + SESSION_DAYS * 864e5, f: fp, i: Date.now() }));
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

// The signed-in installer for a token, or null. A token stops working when it
// expires, when the password in Airtable is cleared or changed, or when the
// staff password changes (for staff sessions).
export async function sessionInstaller(token) {
  const d = await readToken(token);
  if (!d) return null;
  const rec = await getInstallerRecord(d.c);
  if (!rec) return null;
  rec.__issued = Number(d.i) || 0;
  // Dec 6 2026: signed out (on any device) after this token was made = this token is over. Staff tokens are not the partner's.
  const out = Date.parse((rec.fields && rec.fields[IF.signedOutAt]) || '');
  if (out && !String(d.f || '').startsWith('staff:') && (Number(d.i) || 0) < out) return null;
  // Dec 3 2026: 'open2' = opened by a link with its right &code= ('open' tokens from links without a code no longer work)
  if (d.f === 'open2') { if (!openWithoutPassword()) return null; rec.__staff = false; rec.__mateProjects = await companyMateProjects(rec); return rec; }
  const staff = String(d.f || '').startsWith('staff:');
  const fp = staff ? 'staff:' + fingerprint(await staffPassword()) : fingerprint(pwOf(rec));
  if (d.f !== fp) return null;
  if (staff && fp === 'staff:' + fingerprint('')) return null;
  if (!staff && !pwOf(rec)) return null;
  rec.__staff = staff;
  rec.__mateProjects = await companyMateProjects(rec);   // Dec 21 2026: same company, same jobs
  return rec;
}

// The projects an installer may see: INSTALLER(S) + ADDITIONAL INSTALLER(S),
// plus (Dec 21 2026) the jobs of their company mates (rec.__mateProjects, see companyMateProjects).
function ownProjectIds(rec) {
  const f = (rec && rec.fields) || {};
  const a = Array.isArray(f[IF.projects]) ? f[IF.projects] : [];
  const b = Array.isArray(f[IF.extraProjects]) ? f[IF.extraProjects] : [];
  return [...new Set([...a, ...b].filter(isRecId))];
}
export function installerProjectIds(rec) {
  const mates = Array.isArray(rec && rec.__mateProjects) ? rec.__mateProjects : [];
  return [...new Set([...ownProjectIds(rec), ...mates].filter(isRecId))];
}

// ─── SAME COMPANY, SAME JOBS (Chris, Dec 21 2026: "if there's two people from the same company, like Zeebon's,
// they should each see all of Zeebon's jobs with AGC in the portal. We only connect them in the portal, not in Airtable.") ───
// Two installer records are company mates when BOTH are true:
//   1) the same COMPANY (trimmed, any case), and
//   2) AGC has linked them to at least one job together (INSTALLER(S) / ADDITIONAL INSTALLER(S)).
// Rule 2 is the lock: COMPANY is editable by the partner in My Profile, project links are not, so a partner cannot
// type another company's name and see its jobs. A brand-new co-worker shows the company's jobs once AGC puts them on one job.
// Nothing is written to Airtable. Cached 5 minutes per company.
const COMPANY_FIELD = 'fld1tWSQG0N6eUkAy';   // COMPANY (AGC INSTALLERS)
const mateCache = new Map();
const normCompany = (v) => String(v || '').trim().replace(/\s+/g, ' ').toLowerCase();
export async function companyMateProjects(rec) {
  try {
    const company = normCompany(rec && rec.fields && rec.fields[COMPANY_FIELD]);
    if (!company || company.length < 3) return [];
    const hit = mateCache.get(company);
    let mates = hit && Date.now() - hit.at < 300000 ? hit.recs : null;
    if (!mates) {
      const esc = company.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
      const formula = `LOWER(TRIM({COMPANY}))="${esc}"`;
      const fq = [COMPANY_FIELD, IF.projects, IF.extraProjects].map((f) => 'fields%5B%5D=' + f).join('&');
      const res = await airtable(`${BASE}/${INSTALLERS}?maxRecords=20&returnFieldsByFieldId=true&${fq}&filterByFormula=${encodeURIComponent(formula)}`);
      mates = (res.records || []).filter((m) => normCompany(m.fields && m.fields[COMPANY_FIELD]) === company);
      mateCache.set(company, { recs: mates, at: Date.now() });
    }
    const mine = new Set(ownProjectIds(rec));
    const out = new Set();
    for (const m of mates) {
      if (!m || m.id === rec.id) continue;
      const theirs = ownProjectIds(m);
      if (!theirs.some((id) => mine.has(id))) continue;   // rule 2: no job together, not a mate
      for (const id of theirs) if (!mine.has(id)) out.add(id);
    }
    return [...out];
  } catch (e) { console.warn('companyMateProjects', e && e.message); return []; }
}
