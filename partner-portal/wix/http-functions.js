// ═══════════════════════════════════════════════════════════════════════════
//  backend/http-functions.js  —  PARTNER PORTAL SECURE BACKEND (+ virtual office)
// ═══════════════════════════════════════════════════════════════════════════
//
//  Nov 13 2026 rebuild (security review): every Partner Portal endpoint now
//  needs a signed-in installer.
//    • The portal signs in through backend/partnerPortal.web.js (password
//      checked HERE on the server, never in the browser). It gets a session
//      token and sends it as   Authorization: Bearer <token>   on every call.
//    • WHO the installer is comes from the token, never from the request:
//      an installer can only read and change their own record, their own
//      projects (INSTALLER(S) or ADDITIONAL INSTALLER(S)), their own
//      closeouts and uploads.
//    • Answers never contain the password hash, banking numbers (shown masked
//      as ••••1234), AGC prices, profit, client details or internal notes.
//      Masked banking values sent back are ignored, so a save never
//      overwrites the real numbers with the mask.
//    • CORS only answers the AGC site and the portal's own address.
//    • The portal password can only be created or checked by
//      partnerPortal.web.js; these endpoints refuse to touch it.
//
//  Wix Secrets: AIRTABLE_TOKEN (records read/write + schema read on the AGC
//  base), TEAMSPACE + teamspacesecret (LiveKit). IMGBB_KEY is no longer used (Nov 30 2026).
//  After editing: Save → Publish (the /_functions/ endpoints update on publish;
//  /_functions-dev/ runs the saved-but-unpublished code).
// ═══════════════════════════════════════════════════════════════════════════

import { getSecret } from 'wix-secrets-backend';
import { fetch } from 'wix-fetch';
import { ok, created, badRequest, notFound, serverError, response } from 'wix-http-functions';
import { AccessToken } from 'livekit-server-sdk';
import { OFFICE_HTML } from 'backend/officeHtml';
import { sessionInstaller, installerProjectIds } from 'backend/partnerSession';
import { rulesForPortal, writeLog, writeQA, aiEnabledFor } from 'backend/fieldOpsAlfred';   // FIELD OPS ALFRED steps 2 + 3 (Nov 23 2026)
import { storeUpload } from 'backend/portalUploads';   // portal uploads into Airtable, not ImgBB (Nov 30 2026)
import { partnerLookup, partnerLogin, partnerCheckTemp, partnerSendTemp, partnerCreatePassword, partnerForgotPassword, partnerInit, partnerOpen, partnerLogout } from 'backend/partnerPortal.web';   // phone portal sign-in (Dec 1 2026, portal 6.296; sign out everywhere Dec 6 2026)

// ─── CONFIG ──────────────────────────────────────────────────────────────────
const BASE = 'app7LeveIY3JoIqBp';
const INSTALLERS_TABLE = 'tblMBJZ7INhXhjDAC';
const PROJECTS_TABLE = 'tblziZ2NmNH2m3HfJ';
const CLOSEOUTS_TABLE = 'tblHPffa25hrjdf03';
const STORES_TABLE = 'tblmO5352IqyYu7Pd';

const AIRTABLE_API = 'https://api.airtable.com/v0';
const AIRTABLE_CONTENT = 'https://content.airtable.com/v0';
const MAX_FILE_BYTES = 8 * 1024 * 1024;

const LIVEKIT_ROOM = 'agc-virtual-office';
const LIVEKIT_TOKEN_TTL = 60 * 60 * 6;

// ─── CORS ────────────────────────────────────────────────────────────────────
// Only the AGC site and the Partner Portal's own address get an answer the
// browser will accept. (The portal's pages run inside the GitHub Pages
// document, so their origin is the GitHub Pages address.)
const ALLOWED_ORIGINS = [
  'https://christo2345.github.io',
  'https://www.americangraphiccontractors.com',
  'https://americangraphiccontractors.com',
  'https://www-americangraphiccontractors-com.filesusr.com',
  'https://americangraphiccontractors-com.filesusr.com',
  'https://portal.americangraphiccontractors.com',   // phone portal + virtual office (Cloudflare Pages agc-portal, Dec 1 2026)
  'https://agc-portal-etm.pages.dev'
];
function corsFor(request) {
  const h = (request && request.headers) || {};
  const origin = String(h.origin || h.Origin || '');
  const allow = ALLOWED_ORIGINS.indexOf(origin) >= 0 ? origin : ALLOWED_ORIGINS[1];
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '600',
    'Vary': 'Origin',
    'Content-Type': 'application/json'
  };
}
// The virtual office (same origin) keeps its original open CORS.
const OPEN_CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json'
};

function preflight(request) { return response({ status: 204, headers: corsFor(request) }); }
function okJson(body, request) { return ok({ headers: request ? corsFor(request) : OPEN_CORS, body }); }
function createdJson(body, request) { return created({ headers: request ? corsFor(request) : OPEN_CORS, body }); }
function badRequestJson(msg, request) { return badRequest({ headers: request ? corsFor(request) : OPEN_CORS, body: { error: msg } }); }
function notFoundJson(msg, request) { return notFound({ headers: request ? corsFor(request) : OPEN_CORS, body: { error: msg || 'not found' } }); }
function serverErrorJson(msg, request) { return serverError({ headers: request ? corsFor(request) : OPEN_CORS, body: { error: msg || 'server error' } }); }
function authJson(request) { return response({ status: 401, headers: corsFor(request), body: { error: 'Please sign in again.', auth: true } }); }
function forbiddenJson(request) { return response({ status: 403, headers: corsFor(request), body: { error: 'This is not one of your projects.' } }); }

// ─── INPUT VALIDATION HELPERS ────────────────────────────────────────────────
const RECORD_ID_RE = /^rec[A-Za-z0-9]{14,17}$/;
const LK_IDENTITY_RE = /^[A-Za-z0-9_-]{1,64}$/;
function isRecordId(s) { return typeof s === 'string' && RECORD_ID_RE.test(s); }
function isLkIdentity(s) { return typeof s === 'string' && LK_IDENTITY_RE.test(s); }
function isStr(v, max) { return typeof v === 'string' && v.length <= (max || 5000); }

function pickFields(fields, whitelist) {
  if (!fields || typeof fields !== 'object') return {};
  const out = {};
  for (const key of whitelist) {
    if (Object.prototype.hasOwnProperty.call(fields, key)) out[key] = fields[key];
  }
  return out;
}

// ─── SESSION ─────────────────────────────────────────────────────────────────
// The signed-in installer for this request (from "Authorization: Bearer …").
async function signedIn(request) {
  if (devBlocked(request)) return null;   // Dec 6 2026: unpublished code does not serve partners' data
  const h = (request && request.headers) || {};
  const raw = String(h.authorization || h.Authorization || '');
  const m = raw.match(/^Bearer\s+([A-Za-z0-9_\-.]{20,2000})$/);
  if (!m) return null;
  try { return await sessionInstaller(m[1]); } catch (e) { console.warn('session check failed', e && e.message); return null; }
}
async function ownsProject(inst, projectId) {
  return isRecordId(projectId) && !HANDS_OFF_IDS.has(projectId) && installerProjectIds(inst).indexOf(projectId) >= 0;
}
// Dec 7 2026 (security audit): every write on a job uses the same gate as the reads: the installer's own job, visibleTo() (not
// hands-off by record id or AGC #, not a new job AGC's PM has not sent them yet).
async function canWriteProject(inst, projectId) {
  if (!(await ownsProject(inst, projectId))) return false;
  const r = await airtableGET('/' + BASE + '/' + PROJECTS_TABLE + '/' + projectId);
  return !!(r && r.ok && r.body && visibleTo(r.body, inst));
}
// STEP 1 (Chris, Nov 20 2026): the four hands-off projects never reach any portal (by record id, and by AGC # as a second check).
const HANDS_OFF_IDS = new Set(['recLQXSTZshZiSTkf', 'recQMIMQCdHZTQuQw', 'rec2Rb4zGnPjsqk0D', 'recqnnavmbIOU8K8Y']);   // 17329, 17334, 19043, 19072
const HANDS_OFF_AGC = new Set(['17329', '17334', '19043', '19072']);
function isHandsOff(rec) {
  if (!rec) return true;
  if (HANDS_OFF_IDS.has(rec.id)) return true;
  const f = rec.fields || {};
  const n = String(Array.isArray(f['AGC #']) ? f['AGC #'][0] : (f['AGC #'] == null ? '' : f['AGC #'])).replace(/\D/g, '')
    || ((String(f['PROJECT NAME:'] || '').match(/^\s*(\d{5})\b/) || [])[1] || '');
  return HANDS_OFF_AGC.has(n);
}

// ─── SAVED-BUT-UNPUBLISHED CODE (/_functions-dev) · Dec 6 2026 security fixes ─────────
// Wix answers /_functions-dev/ for anyone, with the code that is saved but not yet published. The portal endpoints
// below refuse those calls unless DEV_OPEN_UNTIL holds a time in the future (UTC, e.g. '2026-12-06T23:00:00Z').
// Desk Alfred sets it in the SAVED copy while testing with ?agcdev=1 and puts it back to '' before publishing.
const DEV_OPEN_UNTIL = '';
function isDevCall(request) {
  const u = String((request && (request.baseUrl || '')) || '') + ' ' + String((request && request.url) || '');
  return /\/_functions-dev(\/|\b)/.test(u);
}
function devBlocked(request) { return isDevCall(request) && !(DEV_OPEN_UNTIL && Date.now() < Date.parse(DEV_OPEN_UNTIL)); }
function devClosedJson(request) { return response({ status: 404, headers: corsFor(request), body: { error: 'not found' } }); }
// Dec 6 2026 (Chris: staff access is view only): a staff session reads like the partner but can never change anything.
function staffJson(request) { return response({ status: 403, headers: corsFor(request), body: { error: 'AGC staff access is view only. Nothing was changed.', staff: true } }); }

// ─── WHAT AN INSTALLER MAY WRITE ─────────────────────────────────────────────
const INSTALLER_WRITABLE = new Set([
  // Step 1 — Profile
  'FIRST NAME', 'LAST NAME', 'EMAIL 1', 'PHONE', 'WEBSITE', 'ADDRESS', 'COMPANY',
  'FACEBOOK', 'INSTAGRAM', 'LINKED IN', 'PROFILE PHOTO', 'SERVICE AREA',
  // Step 2 — Contract
  'Contract First Name', 'Contract Last Name', 'Contract Date', 'Contract Company',
  'DATE SIGNED', 'I AGREE', 'SIGNATURE',
  // Step 3 — Banking / EFT
  'FIRST NAME:', 'LAST NAME:', 'ACCOUNTING EMAIL:', 'BILLING ADDRESS:',
  'NAME OF BANK:', 'BANK COUNTRY:', 'CURRENCY:', 'ACCOUNT NAME:', 'ACCOUNT TYPE:',
  'ACCOUNT NUMBER:', 'TRANSIT NUMBER:', 'INSTITUTION NUMBER:', 'ACH ROUTING NUMBER:', 'VOID CHECK:',
  // Step 4 — Pricing / Skills / Notes
  'HOURLY', 'PRORATED', 'MIN CHARGE', 'CANCELLATION FEE', 'CANCELLATION WINDOW', 'PORTAL NOTES', '🎂 BIRTHDAY (DAY + MONTH)', 'SKILLS',
  'UNIONIZED', 'Unionized', 'AVAILABILITY', 'Availability', 'AVAILABILITY:',
  // Step 5 — Insurance + tax
  'INSURANCE STATUS', 'Liability Insurance Expiry Date', 'Amount Covered:',
  'Insurance Document PDF', 'US TAX FORMS',
  // Step tracking the form sets itself
  'Steps Completed'
  // Dec 6 2026: COMPLETED EFT APPLICATION and LLC CONTRACT SIGNED? are AGC's own ticks (legacy paperwork on file). The portal still
  // reads them but can no longer set them. INSURANCE STATUS is still accepted, but the server works it out from the expiry date
  // and the certificate on file (insuranceStatusFor below), so a partner cannot mark themselves insured.
]);
// The readable list keeps showing AGC's two ticks to the portal.
const AGC_TICKS = ['COMPLETED EFT APPLICATION', 'LLC CONTRACT SIGNED?'];
const PROJECT_WRITABLE = new Set(['INSTALLER INVOICE', 'INVOICE', 'Invoice', 'SHIPMENT CONDITION', 'SHIPMENT NOTES', 'SHIPMENT PHOTOS']);
const CLOSEOUT_WRITABLE = new Set(['RELATED PROJECT', 'STORE', 'INSTALLER', 'CLOSEOUT NOTES', 'CLOSEOUT PHOTOS', 'STATUS', 'SUBMITTED AT:']);
// Dec 6 2026: a partner can only file a closeout (NEW SUBMISSION / SUBMITTED); REVIEWED is AGC's. What a closeout sends back:
const CLOSEOUT_STATUS_OK = new Set(['NEW SUBMISSION', 'SUBMITTED']);
const CLOSEOUT_READABLE = ['ID', 'RELATED PROJECT', 'AGC # (from RELATED PROJECT)', 'LAYOUTS & PLANS (from RELATED PROJECT)',
  'IMPORTANT NOTES FOR INSTALLER (from RELATED PROJECT)', 'PROJECT SCOPE: (from RELATED PROJECT)', 'STORE', 'STATUS', 'CLOSEOUT NOTES',
  'CLOSEOUT PHOTOS', 'SUBMITTED AT:', 'INSTALLER', 'STORES & LOCATIONS', 'PHOTO AGENT'];   // PHOTO AGENT: the photo review the portal shows the installer
function cleanCloseout(rec, inst) {
  const f = (rec && rec.fields) || {}, out = {};
  for (const k of CLOSEOUT_READABLE) if (f[k] !== undefined) out[k] = f[k];
  if (out['INSTALLER'] !== undefined) out['INSTALLER'] = linkIds(out['INSTALLER']).filter((x) => x === inst.id);   // never the other installers
  // 6.403 (Dec 22 2026): the project's scope and files looked up here get the same partner view as cleanProject
  const pvAny = (v, fn) => (Array.isArray(v) && v.length && typeof v[0] === 'string' ? v.map(fn) : (typeof v === 'string' ? fn(v) : v));
  if (out['PROJECT SCOPE: (from RELATED PROJECT)'] !== undefined) out['PROJECT SCOPE: (from RELATED PROJECT)'] = pvAny(out['PROJECT SCOPE: (from RELATED PROJECT)'], pvCleanText);
  if (out['LAYOUTS & PLANS (from RELATED PROJECT)'] !== undefined) out['LAYOUTS & PLANS (from RELATED PROJECT)'] = pvCleanFiles(out['LAYOUTS & PLANS (from RELATED PROJECT)']);
  return { id: rec.id, createdTime: rec.createdTime, fields: out };
}
// Mine = I filed it; a closeout nobody is named on counts for every installer on that job (older rows).
function closeoutIsMine(rec, inst, projectId) {
  const f = (rec && rec.fields) || {};
  const who = linkIds(f['INSTALLER']);
  if (who.length) return who.indexOf(inst.id) >= 0;
  return !projectId || linkIds(f['RELATED PROJECT']).indexOf(projectId) >= 0;
}

// ─── WHAT AN INSTALLER MAY SEE (allow-lists: anything not named here stays out) ───
// Installer record: what My Profile, Home and the sign-in screen show.
const INSTALLER_READABLE = new Set([...INSTALLER_WRITABLE, ...AGC_TICKS,
  'SHIPPING TO:', 'STATE / PROVINCE', 'Country', 'SERVICE AREAS',
  'Added AGC to Insurance Policy', 'CONTRACT 2.0', 'VENDOR PORTAL URL',   // STEP 1: no partner STATUS, no INSURANCE AGENT AI text
  'SALUTATION',   // Mr / Miss for ALFRED (Nov 20 2026)
  // 6.156 (Chris, Nov 24 2026: OK): onboarding status and what is missing, the tax form on file, WCB, licences, height training, delivery instructions
  '🤝 ONBOARDING', '🤝 MISSING', '🤝 TAX FORM', '🤝 TAX FORM SIGNED', '🤝 TAX FORM VALID UNTIL',
  '🦺 WORKERS COMP / WCB VALID UNTIL', '🦺 WORKERS COMP / WCB FILES', 'Vendor has WCB',
  '🪪 LICENCES', '🪪 LICENCE FILES', '🦺 HEIGHT TRAINING', 'DELIVERY INSTRUCTIONS',
  '🧾 ALL CLEAR', '🧾 STILL OPEN',   // Dec 29 2026 (relay recLUpco7l2zXXpFf): the shared all clear check, so the portal never says 'all set' while something is open
  'AGC PROJECTS 3', 'AGC PROJECTS 4'
]);
// Project: what the installer needs for the job. Never prices, profit, margins, client details,
// internal notes, PO numbers or AGC's ratings.
const PROJECT_READABLE = new Set([
  'PROJECT NAME:', 'AGC #', 'ID', 'INSTALLER STATUS', '.',
  'DATE SCHEDULED:', 'DATE & TIME SCHEDULED', 'TIME:', 'TIME', 'DUE DATE:', 'DUE DATE.', 'DATE SHIPPED',
  'STORE NAME(s) & ADDRESS(es)', 'STORE NAME(s)', 'STORE ADDRESS', 'ADDRESS: (from STORE NAME(s) & ADDRESS(es))',
  'LOGO (from STORE NAME(s) & ADDRESS(es))', 'STORE CLOSEOUTS',
  'PROJECT SCOPE:', 'IMPORTANT NOTES FOR INSTALLER', 'AGC DIRECTIVES:', 'AGC Photo Requirements', 'AGC REQUIREMENTS',
  'INVOICING REQUIREMENTS PDF', 'PROJECT BRIEF', 'GRAPHIC LOCATION', 'REACH', 'PPE REQUIRED', 'QTY WORKERS', 'Total FT2',
  'SERVICE TYPE', 'PRODUCT / SERVICE 1', 'PRODUCT / SERVICE 2', 'PRODUCT / SERVICE 3', 'PRODUCT / SERVICE 4', 'PRODUCT / SERVICE 5',
  'DATA SHEET', 'LAYOUTS & PLANS', 'PROJECT FILES - INSTALLER', 'INSTALLER PHOTOS', 'INSTALLER CLOSEOUT NOTES',
  'TOTAL BUDGET', 'BUDGET 1', 'BUDGET 2', 'BUDGET 3', 'BUDGET 4', 'BUDGET 5',
  // Dec 22 2026 (P2, Chris, relay recbMATBrTttRz0Lc): DETAILS 1 to 5 never go to the partner side (portal or Field Ops ALFRED). Internal notes, stay in Airtable.
  'BUDGET TYPE', 'BUDGET TYPE 2', 'BUDGET TYPE 3', 'BUDGET TYPE 4', 'BUDGET TYPE 5', 'INSTALLER CURRENCY',
  'SHIPPING TO:', 'SHIPPING CO.', 'TRACKING NUMBER', 'Number of PKGS', 'SHIPPING ADDRESS:', 'ONSITE CONTACT',
  'SHIPMENT CONDITION', 'SHIPMENT NOTES', 'SHIPMENT PHOTOS', ' INVOICE FOR REVIEW',
  'AGC PROJECT MANAGER', 'AGC PROJECT MANAGER:', 'PM Name', 'PM Direct',
  // 6.156 (Chris, Nov 24 2026: yes): how firm the date is, revisits, why it is delayed, the lift, AGC's install-day weather note,
  // per-store tracking, the manifest, the site survey and the linked data sheets. Never lift prices.
  '📅 DATE STATUS', '📅 DATE NOTE', 'REASON PROJECT IS DELAYED',
  'REVISIT DATE 1:', 'REVISIT DATE 2:', 'REVISIT DATE 3:', 'REVISIT DATE 4:', 'REVISIT DATE 5:',
  'REVISIT DATE 6:', 'REVISIT DATE 7:', 'REVISIT DATE 8:', 'REVISIT DATE 9:', 'REVISIT DATE 10:',
  'LIFT STATUS', 'Aerial Lift Type (from Aerial Lifts)', 'Supplier (from Aerial Lifts)', 'AERIAL LIFT DETAILS', 'TOTAL DAYS REQUIRED',
  '🌦️ WEATHER', '📦 TRACKING BY STORE', '📦 SHIPPING MANIFEST',
  'SURVEYS', 'Data Sheet (from Data Sheets)', 'Product Name (from Data Sheets)'
  // STEP 1: PROJECT STATUS and STATUS (QuickBooks / client invoice states), the other installers (INSTALLER(S),
  // ADDITIONAL INSTALLER(S), INSTALLER, NAME, PHONE), VENDOR INVOICES and INSTALLER UPDATES are no longer sent.
  // cleanProject adds INSTALLER(S) = this installer only, AGC SHARED JOB (yes / no) and AGC DELAYED (yes / no).
]);

const MASKED_INSTALLER_FIELDS = ['ACCOUNT NUMBER:', 'TRANSIT NUMBER:', 'INSTITUTION NUMBER:', 'ACH ROUTING NUMBER:'];
const mask = (v) => { const s = String(v == null ? '' : v).replace(/\s+/g, ''); return s ? '••••' + s.slice(-4) : ''; };
const isMasked = (v) => typeof v === 'string' && v.indexOf('•') >= 0;
// Dec 7 2026 (security audit): the void check picture shows the full account number, which defeats the ••••1234 mask. The portal only
// learns "on file: yes / no": yes = one stand-in entry with no link and no picture (so the Banking step still counts it as uploaded),
// no = empty. The stand-in is never written back to Airtable (post_patchInstaller drops it).
const VOID_ON_FILE = 'agc:void-check-on-file';
const voidOnFile = (v) => (Array.isArray(v) && v.length ? [{ id: 'onfile', url: VOID_ON_FILE, filename: 'Void check on file' }] : []);

function cleanInstaller(fields) {
  const out = {};
  for (const k of Object.keys(fields || {})) {
    if (!INSTALLER_READABLE.has(k)) continue;
    out[k] = MASKED_INSTALLER_FIELDS.indexOf(k) >= 0 ? mask(fields[k]) : fields[k];
    if (k === 'VOID CHECK:') out[k] = voidOnFile(fields[k]);   // Dec 7 2026: on file yes / no only, never the picture
    if (k === '🤝 MISSING') out[k] = String(fields[k] || '').split(' \u00b7 ').filter((x) => x.trim() && !/duplicate/i.test(x)).join(' \u00b7 ');   // 6.156: never 'possible duplicate of <another partner>'
    if (k === '🧾 STILL OPEN') out[k] = String(fields[k] || '').split('\n').filter((x) => /^- /.test(x) && !/still being checked|can't tell/i.test(x)).join('\n');   // only what the partner may read
    if ((k === 'AGC PROJECTS 3' || k === 'AGC PROJECTS 4') && Array.isArray(out[k])) out[k] = out[k].filter((x) => !HANDS_OFF_IDS.has(typeof x === 'string' ? x : (x && x.id)));   // STEP 1
  }
  return out;
}
// The budget of a job shared by several installers is the whole job's, not this installer's: it is never sent.
const SHARED_JOB_HIDDEN = ['TOTAL BUDGET', 'BUDGET 1', 'BUDGET 2', 'BUDGET 3', 'BUDGET 4', 'BUDGET 5',
  'DETAILS 1', 'DETAILS 2', 'DETAILS 3', 'DETAILS 4', 'DETAILS 5', 'BUDGET TYPE', 'BUDGET TYPE 2', 'BUDGET TYPE 3', 'BUDGET TYPE 4', 'BUDGET TYPE 5'];
const linkIds = (a) => (Array.isArray(a) ? a : []).map((x) => (typeof x === 'string' ? x : (x && x.id) || '')).filter(Boolean);
const selName = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? String(v.name || '') : String(v == null ? '' : v));
// ─── PARTNER VIEW PRIVACY (portal privacy parts 1 to 4, Chris Dec 22 2026, relays recHeNePYOYdTCRMB + rechN2YygK7WLV6p6) ───
// Applied in cleanProject only, so the PORTAL and Field Ops ALFRED never see these bits. Nothing is deleted in Airtable:
// the client still sees his own terms on the estimate. IMPORTANT NOTES FOR INSTALLER is NEVER filtered (the partner's own terms live there).
// 1) Our money in DETAILS 1 to 5 and PROJECT SCOPE: / AGC REQUIREMENTS: retail prices, profit / margin, AGC's own rate or price next to
//    the partner's, client terms (billed at / charged at rate / per hour / per visit cancellations / minimum charges / night or rush rate),
//    client PO amounts, "no profit" talk, the client's price card Q&A. Only the bad bit goes; the rest of the line stays word for word.
// 2) Files: quotes, estimates, pricing sheets, bid forms, purchase orders and BOM quotes are not sent in LAYOUTS & PLANS, PROJECT BRIEF
//    or PROJECT FILES - INSTALLER.
// 3) INSTALLER CLOSEOUT NOTES: blocks copied from client emails ('CLIENT TO AGC', 'AGC TO CLIENT', 'Client update') are not sent.
const PV_TEXT_FIELDS = ['DETAILS 1', 'DETAILS 2', 'DETAILS 3', 'DETAILS 4', 'DETAILS 5', 'PROJECT SCOPE:', 'AGC REQUIREMENTS'];
const PV_DROP_LINE = [
  /\bretail\s*price\b|\btotal\s+retail\b|^\W*#*\s*RETAIL\s*:|\bRETAIL\s*&\s*BUDGET\b/i,      // retail prices (never store names like 'Labatt Retail')
  /\bgross\s+profit\b|\bprofit\s+margin\b|\bmargin\s*:\s*\d/i,                                   // profit / margin
  /^\W*AGC\s*(rate\b|[-–:]?\s*\(?\$|[-–]\s*\d|x\s*\$)/i,                                          // a line that IS AGC's price ('AGC - 213 sq/ft x $4.00', 'AGC $5.00', 'AGC rate - $125')
  /\(AGC\s+rate\b/i,                                                                             // '... (AGC rate $130)'
  /\bpricing\s+card\b|\bwhat\s+ICON\s+is\s+charging\b|\bcharging\s+to\s+CFL\b/i                 // the client's price card Q&A (17288 group)
];
const PV_HAS_MONEY = /\$\s?\d|\d\s?%/;                                                        // a terms line goes only when it carries an amount
const PV_TERMS_LINE = [
  /\bbilled\s+(at|hourly|back|on\s+actual)\b|\bwill\s+be\s+billed\b|\bcharged\s*(@|at)\s*(an\s+hourly\s+)?rate\b|\bcharged\s+@/i, // client terms
  /\$\s?\d[\d,.]*\s*(\/\s*|\s+per\s+|\s*p\/|\s*x\s*\d+\s*hrs?\s+per\s+)(hr|hour|h|man[- ]?hour|technician)\b|\$\d[\d,.]*\s*hr\b|\bp\/hr\b/i,
  /\bcancell?ations?\b[^\n]*\$\d|\$\d[\d,.]*\s*per\s+visit\b/i,
  /\bmin(imum)?\.?\s+(site\s+survey\s+)?charge\b|\bmin(imum)?\s+site\s+survey\b|\bminimum\s+charge\b/i,
  /\b(night|rush|overtime|weekend)\s+rate\b/i,
];
const PV_KEEP_LINE = /\binstaller\s*(budget|:)|\bvendor\s+rate\b/i;                               // the partner's own budget line always stays
const PV_CUT = [                                                                                 // only this piece goes, the rest of the line stays
  [/\s*\/\s*\$[\d.,]+\s*\/\s*h(r|our)?\s*\(AGC\s+rate\s+to\s+client\)/ig, ''],                   // 17343 '/ $90/h (AGC rate to client)'
  [/\s*\/\s*AGC\s*[-–]?\s*\$[\d,.]+/ig, ''],                                                     // 17737 '$375 / AGC - $525'
  [/\bAGC\s*\$[\d,.]+\s*\/\s*/ig, ''],                                                            // 17078 / 17778 'AGC $400.00 / PETER - $150'
  [/(\bPO\s*#?\s*\d+\W*)\s*\(\$[\d,.]+\)/ig, '$1'],                                               // 18975 'PO #98251 ($2,700)'
  [/[^.!?\n]*\bno\s+profit\b[^.!?\n]*[.!?]?/ig, '']                                               // 18356 'AGC is doing this project at no profit ...'
];
function pvCleanText(v) {
  if (v == null || typeof v !== 'string') return v;
  const out = [];
  for (let line of v.split('\n')) {
    for (const [re, to] of PV_CUT) line = line.replace(re, to);
    if (!PV_KEEP_LINE.test(line) && (PV_DROP_LINE.some((re) => re.test(line)) || (PV_HAS_MONEY.test(line) && PV_TERMS_LINE.some((re) => re.test(line))))) continue;
    out.push(line);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n');
}
const PV_FILE_FIELDS = ['LAYOUTS & PLANS', 'PROJECT BRIEF', 'PROJECT FILES - INSTALLER'];
const PV_BAD_FILE = /\bquote\b|\bquotation\b|\bestimate\b|\bpricing\b|\bprice\s*(response|list|sheet)\b|\bbid\s*form\b|\bpurchase\s*order\b|\bBOM\b|\bcosting\b/i;
function pvCleanFiles(a) { return Array.isArray(a) ? a.filter((x) => !PV_BAD_FILE.test(String((x && x.filename) || '').replace(/[_+.\-]+/g, ' '))) : a; }
const PV_CLIENT_BLOCK = /^\W*(CLIENT\s+TO\s+AGC|AGC\s+TO\s+CLIENT|CLIENT\s+UPDATE|AGC\s+TO\s+(THE\s+)?CLIENT)\b/i;
const PV_HEADING = /^\s*(-\s*)?(\*\*[^*]|#{1,6}\s)/;
const PV_OTHER_BLOCK = /^\W*(AGC\s+TO\s+INSTALLER|INSTALLER\s+TO\s+AGC|INSTALLER\s+UPDATE|AGC\s+TO\s+[A-Z][a-z]+|UPDATE\s+FROM)\b/i;
function pvCleanCloseout(v) {
  if (v == null || typeof v !== 'string') return v;
  const out = []; let skip = false;
  for (const line of v.split('\n')) {
    if (PV_CLIENT_BLOCK.test(line)) { skip = true; continue; }
    if (skip && (PV_OTHER_BLOCK.test(line) || PV_HEADING.test(line))) skip = false;   // the next heading ends the client block
    if (!skip) out.push(line);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n');
}
function partnerView(out) {
  for (const k of PV_TEXT_FIELDS) if (out[k] != null) out[k] = pvCleanText(out[k]);
  for (const k of PV_FILE_FIELDS) if (out[k] != null) out[k] = pvCleanFiles(out[k]);
  if (out['INSTALLER CLOSEOUT NOTES'] != null) out['INSTALLER CLOSEOUT NOTES'] = pvCleanCloseout(out['INSTALLER CLOSEOUT NOTES']);
  return out;
}
// ─── PARTNER VIEW PRIVACY END ───
function cleanProject(rec, inst) {
  const f = (rec && rec.fields) || {};
  const out = {};
  for (const k of Object.keys(f)) if (PROJECT_READABLE.has(k)) out[k] = f[k];
  const me = inst && inst.id;
  const all = new Set([...linkIds(f['INSTALLER(S)']), ...linkIds(f['ADDITIONAL INSTALLER(S)'])]);
  const shared = all.size > 1;
  out['INSTALLER(S)'] = linkIds(f['INSTALLER(S)']).filter((x) => x === me);     // this installer only, never the others
  out['AGC SHARED JOB'] = shared;
  out['AGC DELAYED'] = /delay/i.test(selName(f['PROJECT STATUS']));            // only "delayed or not", never the status itself
  if (shared) for (const k of SHARED_JOB_HIDDEN) delete out[k];
  // 6.156: these texts are written for the office too. The office-only log lines are cut here, so they never reach the browser or
  // Field Ops ALFRED ('card sent for', 'PDF ... drafted to ...'), and a text that names the owner is not sent at all.
  const keepLines156 = (v, drop) => String(v == null ? '' : v).split('\n').filter((l) => l.trim() && !drop.test(l)).join('\n').trim();
  if (out['🌦️ WEATHER'] != null) out['🌦️ WEATHER'] = keepLines156(out['🌦️ WEATHER'], /^\s*\u{1F514}/u);
  if (out['📦 TRACKING BY STORE'] != null) out['📦 TRACKING BY STORE'] = keepLines156(out['📦 TRACKING BY STORE'], /^\s*\u{1F4C4}|drafted to/iu);
  for (const k of ['📅 DATE NOTE', 'REASON PROJECT IS DELAYED', '🌦️ WEATHER', '📦 TRACKING BY STORE', '📦 SHIPPING MANIFEST', 'AERIAL LIFT DETAILS'])
    if (out[k] != null && (!String(out[k]).trim() || OWNER_NAME.test(String(out[k])))) delete out[k];
  // Nov 23 2026 (Chris: "my name should never be mentioned"): a job Chris manages goes out with no PM name and no PM phone,
  // so the portal and Field Ops ALFRED say "your AGC project manager" and offer Call AGC instead.
  if (PM_FIELDS.some((k) => OWNER_NAME.test(JSON.stringify(out[k] == null ? '' : out[k])))) for (const k of PM_FIELDS) delete out[k];
  const upd = pmUpdatesFor(f, me);   // Dec 3 2026: this installer's own "Updates from AGC" (the raw field never goes out)
  if (upd.length) out['AGC UPDATES'] = upd;
  out['AGC HAS ITEMS'] = linkIds(f['INSTALLATION ITEMS']).length > 0;   // yes / no only (a count would hint at other installers' items)
  partnerView(out);   // 6.403 (Dec 22 2026): our money, quote files and client email blocks never reach the partner (see PARTNER VIEW PRIVACY)
  return { id: rec.id, createdTime: rec.createdTime, fields: out };
}
const PM_FIELDS = ['AGC PROJECT MANAGER', 'AGC PROJECT MANAGER:', 'PM Name', 'PM Direct'];
const OWNER_NAME = /maassen|\bchristian\b|\bchris\b/i;

// ─── NEW JOBS ONLY AFTER THE REQUEST WENT OUT + "UPDATES FROM AGC" (Chris, Dec 3 2026: "go") ───
// A job at NEW PROJECT / READY FOR ESTIMATE (PROJECT STATUS) or NEED QUOTE (INSTALLER STATUS) reaches an installer only once
// AGC's PM has actually emailed that installer about it in Missive. The 📨 PM TO INSTALLER automation (hourly) writes one block per
// PM email:  ### UPDATE n - <when> · <PM> to <company> ⟦m:<message id> i:<installer record id>⟧  then the PM's own words.
// A job counts as sent to an installer when one block carries i:<their record id>. Each installer gets only their own blocks,
// tags cut, the owner's name replaced, and (second lock) no sentence about money.
const PM_LOG_FIELD = '📨 PM TO INSTALLER';
const EARLY_PROJECT = /NEW PROJECT|READY FOR ESTIMATE/i;
const EARLY_INSTALLER = /NEED QUOTE/i;
function isEarly(f) { return EARLY_PROJECT.test(selName(f['PROJECT STATUS'])) || EARLY_INSTALLER.test(selName(f['INSTALLER STATUS'])); }
function visibleTo(rec, inst) {
  if (!rec || !inst || isHandsOff(rec)) return false;
  const f = rec.fields || {};
  return !isEarly(f) || String(f[PM_LOG_FIELD] || '').indexOf('i:' + inst.id) >= 0;
}
const MONEY_SENTENCE = /\$\s?\d|\d\s?\$|\b(budget|pric(e|es|ing)|cost|costs|quote(d)? (at|of))\b/i;
function pmUpdatesFor(f, me) {
  const raw = String((f && f[PM_LOG_FIELD]) || '');
  if (!raw || !me) return [];
  const out = [];
  for (const block of raw.split(/^\s*#{1,6}\s*UPDATE\s+\d+\s*[-\u2013\u2014]\s*/m).slice(1)) {
    const nl = block.indexOf('\n');
    const head = nl >= 0 ? block.slice(0, nl) : block;
    const tag = head.match(/\u27E6\s*m:\S+\s+i:(rec[A-Za-z0-9]{14,17})\s*\u27E7/);
    if (!tag || tag[1] !== me) continue;
    const parts = head.replace(/\u27E6[^\u27E7]*\u27E7/g, '').split(' \u00b7 ');
    const when = String(parts[0] || '').replace(/\\/g, '').trim();
    let from = String(parts[1] || '').replace(/\s+to\s+.*$/i, '').replace(/\\/g, '').trim();
    if (!from || OWNER_NAME.test(from)) from = 'AGC';
    const text = String(nl >= 0 ? block.slice(nl + 1) : '').replace(/\\([*_#>\[\]()`~-])/g, '$1').split('\n')
      .map((l) => l.split(/(?<=[.!?])\s+/).filter((x) => !MONEY_SENTENCE.test(x)).join(' ').trimEnd())
      .join('\n').replace(/\b(christian|chris)\s+maassen\b|\bmaassen\b|\bchristian\b|\bchris\b/gi, 'AGC').replace(/\n{3,}/g, '\n\n').trim();
    if (text) out.push({ when, from, text });
  }
  return out.reverse();   // newest first
}

// ─── AIRTABLE HELPERS ────────────────────────────────────────────────────────
async function airtableHeaders() {
  const token = await getSecret('AIRTABLE_TOKEN');
  return { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' };
}
async function airtableGET(path) {
  const headers = await airtableHeaders();
  const res = await fetch(AIRTABLE_API + path, { headers });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body };
}
async function airtablePATCH(path, fields) {
  const headers = await airtableHeaders();
  const res = await fetch(AIRTABLE_API + path, { method: 'PATCH', headers, body: JSON.stringify({ fields, typecast: true }) });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body };
}
async function airtablePOST(path, fields) {
  const headers = await airtableHeaders();
  const res = await fetch(AIRTABLE_API + path, { method: 'POST', headers, body: JSON.stringify({ fields, typecast: true }) });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body };
}
async function fetchByIds(tableId, ids) {
  const all = [];
  for (let i = 0; i < ids.length; i += 50) {
    const slice = ids.slice(i, i + 50);
    const formula = 'OR(' + slice.map((id) => 'RECORD_ID()="' + id + '"').join(',') + ')';
    const url = '/' + BASE + '/' + tableId + '?pageSize=100&filterByFormula=' + encodeURIComponent(formula);
    let offset = null;
    do {
      const r = await airtableGET(url + (offset ? '&offset=' + encodeURIComponent(offset) : ''));
      if (!r.ok) break;
      if (Array.isArray(r.body.records)) all.push(...r.body.records);
      offset = r.body.offset || null;
    } while (offset);
  }
  return all;
}

// ═══════════════════════════════════════════════════════════════════════════
// CORS PREFLIGHT
// ═══════════════════════════════════════════════════════════════════════════
export function options_getInstaller(request) { return preflight(request); }
export function options_patchInstaller(request) { return preflight(request); }
export function options_createInstaller(request) { return preflight(request); }
export function options_getProjects(request) { return preflight(request); }
export function options_getProject(request) { return preflight(request); }
export function options_patchProject(request) { return preflight(request); }
export function options_getCloseouts(request) { return preflight(request); }
export function options_upsertCloseout(request) { return preflight(request); }
export function options_deleteCloseout(request) { return preflight(request); }
export function options_getStoreNames(request) { return preflight(request); }
export function options_getInstallerSchema(request) { return preflight(request); }
export function options_uploadFile(request) { return preflight(request); }
export function options_uploadInvoiceAttachment(request) { return preflight(request); }
export function options_findProjectByAgcNum(request) { return preflight(request); }
export function options_getProjectInvoiceField(request) { return preflight(request); }
export function options_lkToken() { return response({ status: 204, headers: OPEN_CORS }); }
export function options_office() { return response({ status: 204, headers: OPEN_CORS }); }

// ═══════════════════════════════════════════════════════════════════════════
// INSTALLER
// ═══════════════════════════════════════════════════════════════════════════

// GET /_functions/getInstaller        (the signed-in installer; any ?id= is ignored)
export async function get_getInstaller(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    const r = await airtableGET('/' + BASE + '/' + INSTALLERS_TABLE + '/' + inst.id);
    if (r.status === 404) return notFoundJson('installer not found', request);
    if (!r.ok) { console.warn('getInstaller airtable error', r.status); return serverErrorJson('airtable read failed', request); }
    const fields = cleanInstaller(r.body.fields);
    // Dec 21 2026 (same company, same jobs): the company mates' jobs join this installer's job list, so My Projects shows them.
    const mates = (Array.isArray(inst.__mateProjects) ? inst.__mateProjects : []).filter((id) => !HANDS_OFF_IDS.has(id));
    if (mates.length) for (const k of ['AGC PROJECTS 3', 'AGC PROJECTS 4']) {
      if (!Array.isArray(fields[k])) continue;
      const have = new Set(fields[k].map((x) => (typeof x === 'string' ? x : (x && x.id))));
      fields[k] = fields[k].concat(mates.filter((id) => !have.has(id)));
    }
    return okJson({ id: r.body.id, createdTime: r.body.createdTime, fields }, request);
  } catch (e) { console.error('getInstaller', e); return serverErrorJson(null, request); }
}

// POST /_functions/patchInstaller   body: { fields }   (the record is the signed-in installer's)
// 4xx errors from Airtable are passed through so My Profile's self-heal can drop an unknown field.
export async function post_patchInstaller(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    if (inst.__staff) return staffJson(request);
    const body = await request.body.json();
    const fields = pickFields(body && body.fields, INSTALLER_WRITABLE);
    for (const k of Object.keys(fields)) if (isMasked(fields[k])) delete fields[k];   // never write the mask over the real number
    if (fields['VOID CHECK:'] !== undefined && JSON.stringify(fields['VOID CHECK:']).indexOf(VOID_ON_FILE) >= 0) delete fields['VOID CHECK:'];   // Dec 7 2026: the stand-in never goes back
    if (Object.keys(fields).length === 0) return okJson({ id: inst.id, fields: {}, unchanged: true }, request);
    // Dec 6 2026: read the record as it is now, to see what this save changes (bank details, emails) and to work out INSURANCE STATUS.
    const before = await airtableGET('/' + BASE + '/' + INSTALLERS_TABLE + '/' + inst.id);
    if (!before.ok) return serverErrorJson('airtable read failed', request);
    const old = (before.body && before.body.fields) || {};
    // INSURANCE STATUS: worked out on the server when the certificate or expiry changes, or when the page tries to change the status
    // itself. A status sent back unchanged is left alone (so a status AGC set by hand is not touched by an ordinary save).
    const insChanged = ['Liability Insurance Expiry Date', 'Insurance Document PDF'].some((k) => k in fields && plainVal(fields[k]) !== plainVal(old[k]));
    const statusSent = Object.prototype.hasOwnProperty.call(fields, 'INSURANCE STATUS');
    if (insChanged || (statusSent && selName(fields['INSURANCE STATUS']) !== selName(old['INSURANCE STATUS']))) fields['INSURANCE STATUS'] = insuranceStatusFor(Object.assign({}, old, fields));
    else if (statusSent) delete fields['INSURANCE STATUS'];
    const changed = bankingChanges(old, fields);
    const added = bankingFirstTime(old, fields);   // Dec 23 2026: first-time bank details
    const r = await airtablePATCH('/' + BASE + '/' + INSTALLERS_TABLE + '/' + inst.id, fields);
    if (!r.ok) {
      console.warn('patchInstaller airtable error', r.status);
      if (r.status >= 400 && r.status < 500) return response({ status: r.status, headers: corsFor(request), body: r.body });
      return serverErrorJson('airtable write failed', request);
    }
    await noteVisit(inst.id, visitLabelsFor(old, fields));   // 🧭 PORTAL VISITS (Dec 11 2026)
    if (changed.length) { try { await flagBankingChange(inst.id, old, fields, changed); } catch (e) { console.error('banking change alert failed', e && e.message); } }
    if (added.length) { try { await flagBankingFirstTime(inst.id, old, fields, added); } catch (e) { console.error('first-time banking alert failed', e && e.message); } }
    // Dec 23 2026 (Chris): numbers changed without a new void cheque in the same save = the portal asks for one now
    const needVoidCheque = changed.some((k) => BANK_NUMBER_FIELDS.indexOf(k) >= 0) && changed.indexOf('VOID CHECK:') < 0;
    return okJson({ id: r.body.id, fields: cleanInstaller(r.body.fields), needVoidCheque }, request);
  } catch (e) { console.error('patchInstaller', e); return serverErrorJson(null, request); }
}

// ─── INSURANCE STATUS, worked out on the server (Dec 6 2026) ─────────────────
// No certificate or no expiry date = INCOMPLETE; expiry in the past = EXPIRED; within 30 days = EXPIRING SOON; else ACTIVE.
// (N/A is AGC's own choice and is never set from the portal.)
function insuranceStatusFor(f) {
  const docs = Array.isArray(f['Insurance Document PDF']) ? f['Insurance Document PDF'].filter((a) => a && (a.id || a.url)) : [];
  const exp = Date.parse(String(f['Liability Insurance Expiry Date'] || '').slice(0, 10) + 'T23:59:59Z');
  if (!docs.length || !exp) return 'INCOMPLETE';
  const days = (exp - Date.now()) / 864e5;
  return days < 0 ? 'EXPIRED' : days <= 30 ? 'EXPIRING SOON' : 'ACTIVE';
}

// ─── BANK DETAILS OR EMAIL CHANGED IN THE PORTAL (Dec 6 2026, Chris: save + alert Flavz + hold pay) ─────────
// A change to details that were ALREADY on file (first-time entries are onboarding, not a change) stamps
// 🏦 BANKING CHANGED (VERIFY BEFORE PAYING) and makes ONE task for Flavz per completed save (10 min cooldown, Dec 10). Flavz phones the partner on the
// number on file BEFORE the change, then clears the stamp. Account numbers are never written in the task (last 4 digits only).
const BANK_NUMBER_FIELDS = ['ACCOUNT NUMBER:', 'TRANSIT NUMBER:', 'INSTITUTION NUMBER:', 'ACH ROUTING NUMBER:'];
const BANK_OTHER_FIELDS = ['NAME OF BANK:', 'ACCOUNT NAME:', 'ACCOUNT TYPE:', 'BANK COUNTRY:', 'CURRENCY:', 'VOID CHECK:', 'EMAIL 1', 'ACCOUNTING EMAIL:'];
const BANK_CHANGED_FIELD = 'fld589tFtZiTHywqZ';   // 🏦 BANKING CHANGED (VERIFY BEFORE PAYING) on AGC INSTALLERS
const TASKS_TABLE = 'tblnJd0q9GTsfYDyq';           // TASK LIST
const FLAVZ_TEAM = 'rec09HebRDqqalgfo', FLAVZ_USER = 'usri9zn349bGTDTS7';
const plainVal = (v) => {
  if (v == null) return '';
  if (Array.isArray(v)) return v.map((x) => (x && typeof x === 'object') ? (x.id || x.url || x.name || '') : String(x)).filter(Boolean).sort().join(',');
  if (typeof v === 'object') return String(v.name || v.id || '');
  return String(v).replace(/\s+/g, ' ').trim().toLowerCase();
};
function bankingChanges(old, next) {
  const out = [];
  for (const k of BANK_NUMBER_FIELDS.concat(BANK_OTHER_FIELDS)) {
    if (!Object.prototype.hasOwnProperty.call(next, k)) continue;
    const a = plainVal(old[k]), b = plainVal(next[k]);
    if (!a || a === b) continue;   // nothing on file before, or no real change
    if (BANK_NUMBER_FIELDS.indexOf(k) >= 0 && a.replace(/\D/g, '') === b.replace(/\D/g, '')) continue;
    out.push(k);
  }
  return out;
}
// Dec 23 2026 (Chris, relay recfA0rbJDV9JiTtA): FIRST-TIME bank details are flagged too (a flag only, no payment hold).
// First time = no bank NUMBER was on file before this save, and this save brings at least one.
function bankingFirstTime(old, next) {
  const hadAny = BANK_NUMBER_FIELDS.some((k) => plainVal(old[k]).replace(/\D/g, ''));
  if (hadAny) return [];
  return BANK_NUMBER_FIELDS.filter((k) => Object.prototype.hasOwnProperty.call(next, k) && plainVal(next[k]).replace(/\D/g, ''));
}
const longDay = (ms) => { try { return new Date(ms).toLocaleDateString('en-US', { timeZone: 'America/Mexico_City', month: 'short', day: 'numeric', year: 'numeric' }); } catch (e) { return new Date(ms).toISOString().slice(0, 10); } };
const last4 = (v) => { const d = String(v == null ? '' : v).replace(/\s+/g, ''); return d ? '••••' + d.slice(-4) : '(empty)'; };
// Dec 10 2026 (Chris: 22 alert emails in one minute while By SQFT - Maryland edited banking, portal 6.396):
//  • the "is a task already waiting?" read asked Airtable for fields[] on a single record, which Airtable refuses, so it always
//    read "nothing waiting" and every save made a new task (= a new email). It now reads the whole record by field id.
//  • ONE alert (task + email) per completed save, then a 10 minute cooldown per partner: a save inside the cooldown keeps the
//    payment hold (the stamp stays set, or is set if Flavz cleared it) but makes no new task. In-memory guard first, so two saves
//    arriving at the same moment cannot both pass. The page itself now saves banking only on "Save banking details".
const BANK_ALERT_COOLDOWN_MS = 10 * 60 * 1000;
const _bankAlertAt = new Map();   // partner record id -> ms of the last alert from this server
async function flagBankingChange(instId, old, next, changed) {
  const nowMs = Date.now(), now = new Date(nowMs).toISOString();
  const memHot = nowMs - (_bankAlertAt.get(instId) || 0) < BANK_ALERT_COOLDOWN_MS;
  if (!memHot) _bankAlertAt.set(instId, nowMs);   // claimed before any await
  const cur = await airtableGET('/' + BASE + '/' + INSTALLERS_TABLE + '/' + instId + '?returnFieldsByFieldId=true');
  const pending = (cur.ok && cur.body && cur.body.fields && cur.body.fields[BANK_CHANGED_FIELD]) || '';
  const stampHot = !!pending && nowMs - (Date.parse(pending) || 0) < BANK_ALERT_COOLDOWN_MS;
  const headers = await airtableHeaders();
  const stamp = async () => {
    const r = await fetch(AIRTABLE_API + '/' + BASE + '/' + INSTALLERS_TABLE + '/' + instId, { method: 'PATCH', headers, body: JSON.stringify({ fields: { [BANK_CHANGED_FIELD]: now } }) });
    if (!r.ok) console.error('banking change stamp not set', r.status);
  };
  if (memHot || stampHot) { if (!pending) await stamp(); return; }   // cooldown: hold kept, no second alert
  await stamp();   // the payment hold: set (or moved to this change) before the alert
  const who = [old['COMPANY'], [old['FIRST NAME'], old['LAST NAME']].filter(Boolean).join(' ')].map((x) => String(x || '').trim()).filter(Boolean).join(' · ') || 'Installation partner';
  // Dec 23 2026 (Chris, relay recfA0rbJDV9JiTtA): no phone call. Flavz updates Plooto, then marks the task done; marking it done
  // clears the payment hold by itself (BANKING CHANGED automation). The alert says whether a new void cheque came with the change.
  const numbersChanged = changed.some((k) => BANK_NUMBER_FIELDS.indexOf(k) >= 0);
  const newDoc = changed.indexOf('VOID CHECK:') >= 0;
  const lines = changed.filter((k) => k !== 'VOID CHECK:').map((k) => BANK_NUMBER_FIELDS.indexOf(k) >= 0
    ? '- **' + k.replace(/:$/, '') + '**: ' + last4(old[k]) + ' → ' + last4(next[k])
    : '- **' + k.replace(/:$/, '') + '**: ' + (plainVal(old[k]) || '(empty)') + ' → ' + (plainVal(next[k]) || '(empty)'));
  const docLine = newDoc ? '- New void cheque attached.' : numbersChanged ? '- Numbers changed, no new void cheque yet. The portal asked the partner to upload one.' : '';
  const details = '**' + who + '** changed banking details in the Partner Portal on ' + longDay(nowMs) + '.\n\n' +
    lines.concat(docLine ? [docLine] : []).join('\n') + '\n\n**Update it in Plooto before the next payment, then mark this task done.** Payments to this partner stay on hold until it is done.';
  const today = now.slice(0, 10);
  const task = { fields: {
    'fldXJVLGXZjvRMkLM': ('🏦 BANKING CHANGED · ' + who).slice(0, 200),
    'fldGVwaKbbsAk4cea': details,
    'fldg7azRhBZTsixKN': '🎯 TO DO',
    'fldiQJqg0fyb2DAyM': '🔥🔥 ASAP',
    'fldrlJJTHPXjANJkH': 'BANKING',
    'fld0nYElmjeRIzPoa': today,
    'flddIZv2nRPZpJyTe': today,
    'fld1o6wbfTzMs4pnf': [FLAVZ_TEAM],
    'fldudYmKtg4aOfCA9': [{ id: FLAVZ_USER }],
    'fldsumEq0CP3ygPGu': true,
    'fldj9vuceoZ1uY9Hk': [instId],
    'fldsZl3j82mV91xAi': '🧑‍🔧 PARTNER PORTAL · banking change alert (Dec 6, 2026)'
  } };
  const r = await fetch(AIRTABLE_API + '/' + BASE + '/' + TASKS_TABLE, { method: 'POST', headers, body: JSON.stringify({ records: [task], typecast: true }) });
  if (!r.ok) console.error('banking change task not created', r.status);
}

// Dec 23 2026 (Chris, relay recfA0rbJDV9JiTtA): FIRST-TIME bank details make the same kind of task and alert for Flavz and Chris,
// worded as new. A flag only: no payment hold. Last 4 digits at most. Same 10 minute cooldown per partner as changes.
async function flagBankingFirstTime(instId, old, next, added) {
  const nowMs = Date.now(), now = new Date(nowMs).toISOString(), key = 'new:' + instId;
  if (nowMs - (_bankAlertAt.get(key) || 0) < BANK_ALERT_COOLDOWN_MS) return;
  _bankAlertAt.set(key, nowMs);   // claimed before any await
  const headers = await airtableHeaders();
  const who = [old['COMPANY'], [old['FIRST NAME'], old['LAST NAME']].filter(Boolean).join(' ')].map((x) => String(x || '').trim()).filter(Boolean).join(' · ') || 'Installation partner';
  const lines = added.map((k) => '- **' + k.replace(/:$/, '') + '**: ' + last4(next[k]));
  const hasDoc = !!plainVal(next['VOID CHECK:'] !== undefined ? next['VOID CHECK:'] : old['VOID CHECK:']);
  const details = '**' + who + '** added banking details for the first time in the Partner Portal on ' + longDay(nowMs) + '.\n\n' +
    lines.concat([hasDoc ? '- Void cheque on file.' : '- No void cheque uploaded yet.']).join('\n') +
    '\n\n**Set them up in Plooto before the first payment, then mark this task done.**';
  const today = now.slice(0, 10);
  const task = { fields: {
    'fldXJVLGXZjvRMkLM': ('🏦 BANKING ADDED · ' + who).slice(0, 200),
    'fldGVwaKbbsAk4cea': details,
    'fldg7azRhBZTsixKN': '🎯 TO DO',
    'fldiQJqg0fyb2DAyM': '🔥🔥 ASAP',
    'fldrlJJTHPXjANJkH': 'BANKING',
    'fld0nYElmjeRIzPoa': today,
    'flddIZv2nRPZpJyTe': today,
    'fld1o6wbfTzMs4pnf': [FLAVZ_TEAM],
    'fldudYmKtg4aOfCA9': [{ id: FLAVZ_USER }],
    'fldsumEq0CP3ygPGu': true,
    'fldj9vuceoZ1uY9Hk': [instId],
    'fldsZl3j82mV91xAi': '🧑‍🔧 PARTNER PORTAL · first-time banking alert (Dec 23, 2026)'
  } };
  const r = await fetch(AIRTABLE_API + '/' + BASE + '/' + TASKS_TABLE, { method: 'POST', headers, body: JSON.stringify({ records: [task], typecast: true }) });
  if (!r.ok) console.error('first-time banking task not created', r.status);
}

// POST /_functions/createInstaller
// Dec 6 2026 (Chris: close public sign-up): new partners come in only through a personal link AGC sends. Nothing is created here.
export async function post_createInstaller(request) {
  return response({ status: 403, headers: corsFor(request), body: { error: 'New partner profiles are set up by AGC. Please ask your AGC project manager for your personal portal link, or call 1 (877) 395-7435.', closed: true } });
}

// ═══════════════════════════════════════════════════════════════════════════
// PROJECTS (only the signed-in installer's)
// ═══════════════════════════════════════════════════════════════════════════

// GET /_functions/getProjects
export async function get_getProjects(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    const ids = installerProjectIds(inst);
    if (!ids.length) return okJson({ records: [] }, request);
    const recs = await fetchByIds(PROJECTS_TABLE, ids.filter((id) => !HANDS_OFF_IDS.has(id)));
    return okJson({ records: recs.filter((r) => visibleTo(r, inst)).map((r) => cleanProject(r, inst)), linkedFieldName: 'AGC PROJECTS' }, request);
  } catch (e) { console.error('getProjects', e); return serverErrorJson(null, request); }
}

// GET /_functions/getProject?id=recXXX
export async function get_getProject(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    const id = request.query && request.query.id;
    if (!isRecordId(id)) return badRequestJson('invalid project id', request);
    if (!(await ownsProject(inst, id))) return forbiddenJson(request);
    const r = await airtableGET('/' + BASE + '/' + PROJECTS_TABLE + '/' + id);
    if (r.status === 404) return notFoundJson('project not found', request);
    if (!r.ok) return serverErrorJson('airtable read failed', request);
    if (!visibleTo(r.body, inst)) return forbiddenJson(request);
    return okJson(cleanProject(r.body, inst), request);
  } catch (e) { console.error('getProject', e); return serverErrorJson(null, request); }
}

// GET /_functions/getItems?projectId=recXXX   (Dec 3 2026, Chris: "Only theirs")
// The job's INSTALLATION ITEMS that are this installer's: INSTALLER ASSIGNED names them, or nobody is assigned and they are the
// job's only installer. Only the fields below; never prices, budgets, hours, the client, AGC's comments or internal notes.
const ITEMS_TABLE = 'tblhu16nLPnZm4VaD';
const ITEM_READABLE = ['ITEM', 'STATUS', 'PRIORITY DOOR', 'LOCATION', 'SPACE', 'Install location inside store?', 'WIDTH (INCHES)', 'HEIGHT (INCHES)', 'FT2',
  'QTY:', 'SETS', 'PAGE', 'ID#', 'ID', 'ROOM ID', 'FLOOR', 'TYPE', 'OPTION', 'PART', 'ZONE', 'WET / DRY APPLICATION',
  'INSTALL DATE', 'REVISIT DATE 1', 'REVISIT DATE 2', 'REVISIT DATE 3', 'TRACKING INFO', 'Store Address (from 🏪 STORES & LOCATIONS)',
  'Store access hours/day restrictions?', 'SITE CONTACT', 'PHONE NUMBER', 'TV size', 'Mount', 'TV orientation', 'Install Height',
  'PHOTO LINK', 'VIDEO LINK', 'MAP LINK', 'IMAGE', 'INSTALLER PHOTOS', 'INSTALLERS NOTES'];
function cleanItem(rec, storeName) {
  const f = (rec && rec.fields) || {};
  const out = {};
  for (const k of ITEM_READABLE) if (f[k] != null && f[k] !== '' && !(Array.isArray(f[k]) && !f[k].length)) out[k] = f[k];
  const stores = linkIds(f['🏪 STORES & LOCATIONS']).map((id) => storeName.get(id)).filter(Boolean);
  if (stores.length) out['STORE'] = stores;
  for (const k of Object.keys(out)) if (typeof out[k] === 'string' && OWNER_NAME.test(out[k]) && /NOTES|CONTACT/.test(k)) delete out[k];
  return { id: rec.id, fields: out };
}
export function options_getItems(request) { return preflight(request); }
export async function get_getItems(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    const id = request.query && request.query.projectId;
    if (!isRecordId(id)) return badRequestJson('invalid project id', request);
    if (!(await ownsProject(inst, id))) return forbiddenJson(request);
    const pr = await airtableGET('/' + BASE + '/' + PROJECTS_TABLE + '/' + id);
    if (pr.status === 404) return notFoundJson('project not found', request);
    if (!pr.ok) return serverErrorJson('airtable read failed', request);
    if (!visibleTo(pr.body, inst)) return forbiddenJson(request);
    const pf = pr.body.fields || {};
    const shared = new Set([...linkIds(pf['INSTALLER(S)']), ...linkIds(pf['ADDITIONAL INSTALLER(S)'])]).size > 1;
    const itemIds = linkIds(pf['INSTALLATION ITEMS']).slice(0, 600);
    const recs = itemIds.length ? await fetchByIds(ITEMS_TABLE, itemIds) : [];
    const mine = recs.filter((r) => { const a = linkIds((r.fields || {})['INSTALLER ASSIGNED']); return a.length ? a.indexOf(inst.id) >= 0 : !shared; });
    const stIds = [...new Set([].concat(...mine.map((r) => linkIds((r.fields || {})['🏪 STORES & LOCATIONS']))))];
    const stRecs = stIds.length ? await fetchByIds(STORES_TABLE, stIds) : [];
    const storeName = new Map(stRecs.map((x) => [x.id, String((x.fields || {})['Store Name'] || '').trim()]));
    const order = new Map(itemIds.map((x, i) => [x, i]));
    const items = mine.sort((a, b) => (order.get(a.id) || 0) - (order.get(b.id) || 0)).map((r) => cleanItem(r, storeName));
    return okJson({ projectId: id, items }, request);
  } catch (e) { console.error('getItems', e); return serverErrorJson(null, request); }
}

// POST /_functions/patchProject   body: { id, fields }
export async function post_patchProject(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    if (inst.__staff) return staffJson(request);   // Dec 6 2026: staff access is view only
    const body = await request.body.json();
    if (!body || !isRecordId(body.id)) return badRequestJson('invalid project id', request);
    if (!(await canWriteProject(inst, body.id))) return forbiddenJson(request);   // Dec 7 2026: same gate as the reads
    const fields = pickFields(body.fields, PROJECT_WRITABLE);
    if (Object.keys(fields).length === 0) return badRequestJson('no writable fields', request);
    const r = await airtablePATCH('/' + BASE + '/' + PROJECTS_TABLE + '/' + body.id, fields);
    if (!r.ok) { console.warn('patchProject airtable error', r.status); return serverErrorJson('airtable write failed', request); }
    await noteVisit(inst.id, [Object.keys(fields).some((k) => /INVOICE/i.test(k)) ? 'Invoice uploaded for a job [' + body.id + ']' : '', Object.keys(fields).some((k) => /SHIPMENT/i.test(k)) ? 'Shipment report updated for a job [' + body.id + ']' : ''].filter(Boolean));   // 🧭
    return okJson(cleanProject(r.body, inst), request);
  } catch (e) { console.error('patchProject', e); return serverErrorJson(null, request); }
}

// ═══════════════════════════════════════════════════════════════════════════
// CLOSEOUTS (only on the signed-in installer's projects)
// ═══════════════════════════════════════════════════════════════════════════

// GET /_functions/getCloseouts?projectId=recXXX
export async function get_getCloseouts(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    const projectId = request.query && request.query.projectId;
    if (!isRecordId(projectId)) return badRequestJson('invalid project id', request);
    if (!(await ownsProject(inst, projectId))) return forbiddenJson(request);
    const formula = 'FIND("' + projectId + '", ARRAYJOIN({RELATED PROJECT}))';
    const url = '/' + BASE + '/' + CLOSEOUTS_TABLE + '?pageSize=100&filterByFormula=' + encodeURIComponent(formula);
    const all = [];
    let offset = null;
    do {
      const r = await airtableGET(url + (offset ? '&offset=' + encodeURIComponent(offset) : ''));
      if (!r.ok) return serverErrorJson('airtable read failed', request);
      if (Array.isArray(r.body.records)) all.push(...r.body.records);
      offset = r.body.offset || null;
    } while (offset);
    // Dec 6 2026: only this job's closeouts that are this installer's, and only the fields above.
    const mine = all.filter((x) => linkIds((x.fields || {})['RELATED PROJECT']).indexOf(projectId) >= 0 && closeoutIsMine(x, inst, projectId));
    return okJson({ records: mine.map((x) => cleanCloseout(x, inst)) }, request);
  } catch (e) { console.error('getCloseouts', e); return serverErrorJson(null, request); }
}

async function closeoutProjects(closeoutId) {
  const r = await airtableGET('/' + BASE + '/' + CLOSEOUTS_TABLE + '/' + closeoutId);
  if (!r.ok) return null;
  const f = (r.body && r.body.fields) || {};
  return { projects: Array.isArray(f['RELATED PROJECT']) ? f['RELATED PROJECT'] : [], installers: Array.isArray(f['INSTALLER']) ? f['INSTALLER'] : [] };
}
async function ownsCloseout(inst, closeoutId) {
  if (!isRecordId(closeoutId)) return false;
  const c = await closeoutProjects(closeoutId);
  if (!c) return false;
  // Dec 6 2026: a closeout another installer filed is theirs, even on a shared job.
  const who = linkIds(c.installers);
  if (who.length) return who.indexOf(inst.id) >= 0;
  const mine = installerProjectIds(inst);
  return linkIds(c.projects).some((p) => mine.indexOf(p) >= 0);
}

// POST /_functions/upsertCloseout   body: { id?, fields }
export async function post_upsertCloseout(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    if (inst.__staff) return staffJson(request);   // Dec 6 2026: staff access is view only
    const body = await request.body.json();
    const fields = pickFields(body && body.fields, CLOSEOUT_WRITABLE);
    if (Object.keys(fields).length === 0) return badRequestJson('no writable fields', request);
    // The closeout is always this installer's, on one of this installer's projects.
    fields['INSTALLER'] = [inst.id];
    if (fields['STATUS'] !== undefined && !CLOSEOUT_STATUS_OK.has(selName(fields['STATUS']))) fields['STATUS'] = 'SUBMITTED';   // Dec 6 2026: never REVIEWED from the portal
    if (fields['RELATED PROJECT'] !== undefined) {
      const rel = (Array.isArray(fields['RELATED PROJECT']) ? fields['RELATED PROJECT'] : [fields['RELATED PROJECT']]).map((x) => (x && x.id) || x);
      const mine = installerProjectIds(inst);
      if (!rel.length || rel.some((p) => mine.indexOf(p) < 0)) return forbiddenJson(request);
      for (const p of rel) if (!(await canWriteProject(inst, p))) return forbiddenJson(request);   // Dec 7 2026: same gate as the reads
      fields['RELATED PROJECT'] = rel;
    }
    if (body && body.id) {
      if (!isRecordId(body.id)) return badRequestJson('invalid closeout id', request);
      if (!(await ownsCloseout(inst, body.id))) return forbiddenJson(request);
      { const c = await closeoutProjects(body.id); for (const p of linkIds(c && c.projects)) if (!(await canWriteProject(inst, p))) return forbiddenJson(request); }   // Dec 7 2026
      const r = await airtablePATCH('/' + BASE + '/' + CLOSEOUTS_TABLE + '/' + body.id, fields);
      if (!r.ok) { console.warn('upsertCloseout PATCH error', r.status); return serverErrorJson('airtable write failed', request); }
      await noteVisit(inst.id, ['Closeout photos and notes updated for a job']);   // 🧭
      return okJson(cleanCloseout(r.body, inst), request);
    }
    if (fields['RELATED PROJECT'] === undefined) return badRequestJson('which project is this closeout for?', request);
    const r = await airtablePOST('/' + BASE + '/' + CLOSEOUTS_TABLE, fields);
    if (!r.ok) { console.warn('upsertCloseout POST error', r.status); return serverErrorJson('airtable write failed', request); }
    await noteVisit(inst.id, ['Closeout submitted for a job']);   // 🧭
    return createdJson(cleanCloseout(r.body, inst), request);
  } catch (e) { console.error('upsertCloseout', e); return serverErrorJson(null, request); }
}

// POST /_functions/deleteCloseout   body: { id }
export async function post_deleteCloseout(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    if (inst.__staff) return staffJson(request);   // Dec 6 2026: staff access is view only
    const body = await request.body.json();
    if (!body || !isRecordId(body.id)) return badRequestJson('invalid closeout id', request);
    if (!(await ownsCloseout(inst, body.id))) return forbiddenJson(request);
    const headers = await airtableHeaders();
    const res = await fetch(AIRTABLE_API + '/' + BASE + '/' + CLOSEOUTS_TABLE + '/' + body.id, { method: 'DELETE', headers });
    if (!res.ok) { console.warn('deleteCloseout error', res.status); return serverErrorJson('airtable delete failed', request); }
    return okJson({ ok: true, id: body.id }, request);
  } catch (e) { console.error('deleteCloseout', e); return serverErrorJson(null, request); }
}

// ═══════════════════════════════════════════════════════════════════════════
// INVOICE UPLOAD
// ═══════════════════════════════════════════════════════════════════════════

// POST /_functions/findProjectByAgcNum   body: { agcNum }   → { projectId }, only for the installer's own projects
export async function post_findProjectByAgcNum(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    const body = await request.body.json();
    const agcNum = String((body && body.agcNum) || '').trim();
    if (!/^[0-9]{3,7}$/.test(agcNum)) return badRequestJson('invalid agc number', request);
    const mine = installerProjectIds(inst);
    if (!mine.length) return notFoundJson('no project with that AGC #', request);
    const recs = (await fetchByIds(PROJECTS_TABLE, mine.filter((id) => !HANDS_OFF_IDS.has(id)))).filter((r) => visibleTo(r, inst));
    const hit = recs.find((r) => String((r.fields || {})['AGC #'] || '') === agcNum);
    if (!hit) return notFoundJson('no project with that AGC #', request);
    return okJson({ projectId: hit.id }, request);
  } catch (e) { console.error('findProjectByAgcNum', e); return serverErrorJson(null, request); }
}

let _invoiceField = null;
async function invoiceField() {
  if (_invoiceField) return _invoiceField;
  const r = await airtableGET('/meta/bases/' + BASE + '/tables');
  if (!r.ok) return null;
  const tbl = ((r.body && r.body.tables) || []).find((t) => t.id === PROJECTS_TABLE);
  const fld = tbl && (tbl.fields || []).find((f) => (f.name || '').trim().toUpperCase() === 'INVOICE FOR REVIEW');
  if (fld && fld.type === 'multipleAttachments') _invoiceField = { fieldId: fld.id, fieldName: fld.name };
  return _invoiceField;
}

// GET /_functions/getProjectInvoiceField   → { fieldId, fieldName } of INVOICE FOR REVIEW
export async function get_getProjectInvoiceField(request) {
  try {
    if (!(await signedIn(request))) return authJson(request);   // Dec 6 2026: signed-in partners only
    const f = await invoiceField();
    if (!f) return notFoundJson('field not found', request);
    return okJson(f, request);
  } catch (e) { console.error('getProjectInvoiceField', e); return serverErrorJson(null, request); }
}

// POST /_functions/uploadInvoiceAttachment   body: { projectId, contentType, file (base64), filename }
// Always goes to the project's INVOICE FOR REVIEW field, only on the installer's own project.
export async function post_uploadInvoiceAttachment(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    if (inst.__staff) return staffJson(request);   // Dec 6 2026: staff access is view only
    const body = await request.body.json();
    if (!body || !isRecordId(body.projectId)) return badRequestJson('invalid project id', request);
    if (!(await canWriteProject(inst, body.projectId))) return forbiddenJson(request);   // Dec 7 2026: same gate as the reads
    if (!isStr(body.file, 16 * 1024 * 1024)) return badRequestJson('missing file', request);
    if (!isStr(body.contentType, 200)) return badRequestJson('invalid contentType', request);
    if (!isStr(body.filename, 300)) return badRequestJson('invalid filename', request);
    if (Math.floor(body.file.length * 0.75) > MAX_FILE_BYTES) return badRequestJson('file too large', request);
    const f = await invoiceField();
    if (!f) return serverErrorJson('invoice field missing', request);
    const token = await getSecret('AIRTABLE_TOKEN');
    const r = await fetch(AIRTABLE_CONTENT + '/' + BASE + '/' + body.projectId + '/' + f.fieldId + '/uploadAttachment', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ contentType: body.contentType, file: body.file, filename: body.filename })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { console.warn('uploadInvoiceAttachment error', r.status); return serverErrorJson('attachment upload failed', request); }
    await noteVisit(inst.id, ['Invoice uploaded for a job [' + body.projectId + ']']);   // 🧭
    return okJson({ id: j.id, ok: true }, request);
  } catch (e) { console.error('uploadInvoiceAttachment', e); return serverErrorJson(null, request); }
}

// ═══════════════════════════════════════════════════════════════════════════
// STORE NAMES (for the installer's projects)
// ═══════════════════════════════════════════════════════════════════════════

// POST /_functions/getStoreNames   body: { ids: [...] }   → { names: { recId: "Store name" } }
export async function post_getStoreNames(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    const body = await request.body.json();
    const ids = (body && body.ids) || [];
    if (!Array.isArray(ids)) return badRequestJson('ids must be an array', request);
    if (ids.length > 200) return badRequestJson('too many ids (max 200)', request);
    let clean = ids.filter(isRecordId);
    if (!clean.length) return okJson({ names: {} }, request);
    // Dec 6 2026: only stores linked to this installer's own (visible) projects or their items.
    const myIds = installerProjectIds(inst).filter((id) => !HANDS_OFF_IDS.has(id));
    const myRecs = myIds.length ? (await fetchByIds(PROJECTS_TABLE, myIds)).filter((x) => visibleTo(x, inst)) : [];
    const allowed = new Set((JSON.stringify(myRecs.map((x) => x.fields || {})).match(/rec[A-Za-z0-9]{14,17}/g) || []));
    if (clean.some((id) => !allowed.has(id))) {
      const itemIds = [...new Set([].concat(...myRecs.map((x) => linkIds((x.fields || {})['INSTALLATION ITEMS']))))].slice(0, 600);
      const items = itemIds.length ? await fetchByIds(ITEMS_TABLE, itemIds) : [];
      for (const it of items) for (const id of linkIds((it.fields || {})['🏪 STORES & LOCATIONS'])) allowed.add(id);
    }
    clean = clean.filter((id) => allowed.has(id));
    if (!clean.length) return okJson({ names: {} }, request);
    const recs = await fetchByIds(STORES_TABLE, clean);
    const out = {};
    for (const rec of recs) {
      const f = rec.fields || {};
      const name = f['Name'] || f['STORE NAME'] || f['Store Name'] || f['NAME'] || f['Store'] || f['STORE'] || Object.values(f)[0];
      out[rec.id] = typeof name === 'string' ? name : String(name == null ? '' : name);
    }
    return okJson({ names: out }, request);
  } catch (e) { console.error('getStoreNames', e); return serverErrorJson(null, request); }
}

// ═══════════════════════════════════════════════════════════════════════════
// SCHEMA (SKILLS choices + union / availability options only)
// ═══════════════════════════════════════════════════════════════════════════
export async function get_getInstallerSchema(request) {
  try {
    if (!(await signedIn(request))) return authJson(request);   // Dec 6 2026: signed-in partners only
    const r = await airtableGET('/meta/bases/' + BASE + '/tables');
    if (!r.ok) return serverErrorJson('schema fetch failed', request);
    const inst = ((r.body && r.body.tables) || []).find((t) => t.id === INSTALLERS_TABLE);
    if (!inst) return serverErrorJson('installers table missing', request);
    const fields = inst.fields || [];
    const skills = fields.find((f) => f.name === 'SKILLS');
    const skillOptions = skills && skills.options && skills.options.choices ? skills.options.choices.map((c) => c.name) : [];
    const info = (fld) => fld ? { name: fld.name, type: fld.type, options: (fld.type === 'singleSelect' && fld.options && fld.options.choices) ? fld.options.choices.map((c) => c.name) : [] } : null;
    return okJson({ skills: skillOptions, union: info(fields.find((f) => /union/i.test(f.name))), availability: info(fields.find((f) => /^avail/i.test(f.name))) }, request);
  } catch (e) { console.error('getInstallerSchema', e); return serverErrorJson(null, request); }
}

// ═════════════════════════════════════════════════════════════════════
// FIELD OPS ALFRED (Installer Portal chat) · steps 2 + 3 (Chris, Nov 23 2026)
//   GET  /_functions/alfredRules   the ACTIVE rows of 🎛️ FIELD OPS ALFRED RULES + the built-in never-share list (backend/fieldOpsAlfred.js)
//   POST /_functions/alfredLog     one row in ALFRED Q&A (Which Alfred = Field Ops ALFRED, Dec 1 2026; was 💬 FIELD OPS ALFRED LOG): the installer comes from the session, the project is linked
//                                  only when it is one of theirs (hands-off projects never), every text is cut to a safe length
// ═════════════════════════════════════════════════════════════════════
// POST /_functions/alfredAsk   (Dec 1 2026, Chris: every question typed into any Alfred goes in ALFRED Q&A)
//   For the Alfreds with no sign-in (Webchat ALFRED on the website; ALFRED for Clients once his chat is on the client portal).
//   body: { which: 'webchat' | 'client', q, a, scope, page, lang }. Nothing else is stored: no name, email, account or IP.
//   Question cut to 600 characters, answer to 2000; anything with a link-heavy or empty question is ignored.
//   Spam limit (Dec 1 2026, Chris): Webchat ALFRED only, at most 10 logged questions per hour per visitor (counted by the
//   forwarded IP, which is used for counting only and never stored). Over the limit = the question is simply not logged.
//   No limit for Field Ops ALFRED or ALFRED for Clients.
const ASK_WINDOW_MS = 60 * 60 * 1000, ASK_MAX_WEBCHAT = 10;
const askHits = new Map();
function askLimited(request) {
  const h = (request && request.headers) || {};
  const ip = String(h['x-forwarded-for'] || h['X-Forwarded-For'] || 'anon').split(',')[0].trim();
  const now = Date.now(), e = askHits.get(ip);
  if (askHits.size > 5000) askHits.clear();
  if (!e || now - e.at > ASK_WINDOW_MS) { askHits.set(ip, { n: 1, at: now }); return false; }
  e.n += 1; return e.n > ASK_MAX_WEBCHAT;
}
export function options_alfredAsk(request) { return preflight(request); }
export async function post_alfredAsk(request) {
  try {
    const body = await request.body.json().catch(() => ({}));
    const which = ({ webchat: 'Webchat ALFRED', client: 'ALFRED for Clients' })[String((body && body.which) || '')];
    const q = String((body && body.q) || '').replace(/\s+/g, ' ').trim().slice(0, 600);
    if (!which || !q || (q.match(/https?:\/\//g) || []).length > 2) return badRequestJson('not logged', request);
    if (askLimited(request)) return response({ status: 429, headers: corsFor(request), body: { error: 'Too many questions logged, try later.' } });
    const r = await writeQA(which, { q, a: String((body && body.a) || '').slice(0, 2000),
      details: ['asked ' + new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
        body.scope ? 'scope ' + String(body.scope).slice(0, 30) : '', body.page ? 'page ' + String(body.page).slice(0, 60) : '',
        body.lang ? 'lang ' + String(body.lang).slice(0, 5) : ''] });
    return r.ok ? createdJson({ ok: true }, request) : serverErrorJson('log failed', request);
  } catch (e) { console.error('alfredAsk', e); return serverErrorJson(null, request); }
}
export function options_alfredRules(request) { return preflight(request); }
export function options_alfredLog(request) { return preflight(request); }
export async function get_alfredRules(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    return okJson(Object.assign({}, await rulesForPortal(), { ai: await aiEnabledFor(inst) }), request);   // ai: this installer is on the AI switch
  } catch (e) { console.error('alfredRules', e); return serverErrorJson(null, request); }
}
export async function post_alfredLog(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    if (inst.__staff) return createdJson({ ok: true, skipped: 'staff' }, request);   // Dec 6 2026: staff questions are not logged as the partner's
    const body = await request.body.json().catch(() => ({}));
    const pid = isRecordId(body && body.projectId) && await ownsProject(inst, body.projectId) ? body.projectId : '';
    const r = await writeLog(inst, body, pid);
    if (!r.ok) return r.status === 400 ? badRequestJson('missing question', request) : serverErrorJson('log failed', request);
    return createdJson({ ok: true }, request);
  } catch (e) { console.error('alfredLog', e); return serverErrorJson(null, request); }
}
// GET /_functions/alfredAiContext   (🤖 the installer AI service, field-ops-alfred on Cloudflare, calls this with the installer's own
//   sign-in; nothing the browser sends is used.) Off the switch = { enabled: false } and no data. On the switch = the rules plus exactly
//   what getInstaller and getProjects give this installer: the same allow-lists, the hands-off projects never.
export function options_alfredAiContext(request) { return preflight(request); }
export async function get_alfredAiContext(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    if (!(await aiEnabledFor(inst))) return okJson({ enabled: false }, request);
    const r = await airtableGET('/' + BASE + '/' + INSTALLERS_TABLE + '/' + inst.id);
    if (!r.ok) return serverErrorJson('airtable read failed', request);
    const ids = installerProjectIds(inst).filter((id) => !HANDS_OFF_IDS.has(id));
    const recs = (ids.length ? await fetchByIds(PROJECTS_TABLE, ids) : []).filter((x) => visibleTo(x, inst));
    const projects = recs.map((x) => aiProject(cleanProject(x, inst)));
    // services go to the AI by name, never as record ids
    const sIds = [...new Set(projects.flatMap((p) => AI_SERVICE_FIELDS.flatMap((k) => linkIds(p.fields[k]))))];
    const sRecs = sIds.length ? await fetchByIds(SERVICES_TABLE, sIds) : [];
    const sName = new Map(sRecs.map((x) => [x.id, String((x.fields || {})['SERVICE TYPE'] || '').trim()]));
    for (const p of projects) for (const k of AI_SERVICE_FIELDS) if (p.fields[k] != null) {
      const names = linkIds(p.fields[k]).map((id) => sName.get(id)).filter(Boolean);
      if (names.length) p.fields[k] = names; else delete p.fields[k];
    }
    // store hours (Chris, Nov 23 2026): each linked store by NAME with its STORE HOURS (the Google Maps hours, the trusted source);
    // the project's TIME / TIME: (install time or after-hours note) overrides them, and the AI is told so. Store ids never reach the AI.
    const stIds = [...new Set(projects.flatMap((p) => linkIds(p.fields[AI_STORE_FIELD])))];
    const stRecs = stIds.length ? await fetchByIds(STORES_TABLE, stIds) : [];
    const stBy = new Map(stRecs.map((x) => [x.id, x.fields || {}]));
    for (const p of projects) {
      const ids = linkIds(p.fields[AI_STORE_FIELD]);
      if (p.fields[AI_STORE_FIELD] != null) delete p.fields[AI_STORE_FIELD];
      const list = ids.map((id) => stBy.get(id)).filter(Boolean).map((f) => ({ store: String(f['Store Name'] || '').trim(),
        address: String(f['Store Address'] || '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
        hours: String(f['STORE HOURS'] || '').trim() || 'not on file' })).filter((x) => x.store);
      if (list.length) p.fields['STORES (Google Maps hours)'] = list;
    }
    // 🧰 equipment (Chris, Nov 23 2026: the PMs approved the rules): each job's 🧰 SUGGESTED EQUIPMENT rules that are ✅ APPROVED or
    // ✏️ CHANGED, as "rule: what to bring". 🟡 TO REVIEW and ❌ REMOVED rules never reach the AI.
    const eqOf = new Map(recs.map((x) => [x.id, linkIds((x.fields || {})['🧰 SUGGESTED EQUIPMENT'])]));
    const eqIds = [...new Set([].concat(...eqOf.values()))];
    const eqRecs = eqIds.length ? await fetchByIds(EQUIPMENT_TABLE, eqIds) : [];
    const eqBy = new Map(eqRecs.filter((x) => /APPROVED|CHANGED/.test(String(((x.fields || {}).STATUS || {}).name || (x.fields || {}).STATUS || ''))).map((x) => [x.id, x.fields || {}]));
    for (const p of projects) {
      const list = (eqOf.get(p.id) || []).map((id) => eqBy.get(id)).filter(Boolean)
        .map((f) => String(f['RULE'] || '').trim() + ': ' + String(f['WHAT TO BRING'] || '').replace(/\s+/g, ' ').trim()).filter((x) => x.length > 2);
      if (list.length) p.fields['EQUIPMENT TO BRING (approved by AGC)'] = list;
    }
    // STEP 4 (Chris, Nov 23 2026: "lets do it"): holidays, the installer's own bill, the directive PDF.
    //  - 🕘 HOURS + HOLIDAYS: the job's store-hours and public-holiday check, WITHOUT its "👥 AGC Holiday Calendar" line (it names people on leave).
    //  - 🧾 QBO BILL: only the lines whose vendor is this installer (QBO VENDOR NAME, else COMPANY), and only "paid" or "not paid yet":
    //    no amounts, no mismatch notes. The 📒 QBO fields, 💸 PAYMENT ON THE WAY and DATE PAID are the CLIENT's money and never go out.
    //  - AGC DIRECTIVES: the job's directive PDF (name + link; the AI service reads it when asked about the directive).
    const venNames = [r.body.fields['QBO VENDOR NAME'], r.body.fields['COMPANY']].map((n) => String(n || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()).filter(Boolean);
    const isMine = (vendor) => { const v = String(vendor || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      return !!v && venNames.some((n) => v === n || v.startsWith(n + ' ') || n.startsWith(v + ' ')); };
    const rawBy = new Map(recs.map((x) => [x.id, x.fields || {}]));
    for (const p of projects) {
      const f = rawBy.get(p.id) || {};
      const hh = String(f['🕘 HOURS + HOLIDAYS'] || '').split('\n').filter((l) => l.trim() && !/^\s*👥/.test(l)).join('\n').trim();
      if (hh) p.fields['STORE HOURS + HOLIDAY CHECK'] = hh;
      const bills = String(f['🧾 QBO BILL'] || '').split('\n').filter((l) => l.trim() && !/^\s*⚠/.test(l)).map((l) => l.split(' · ').map((x) => x.trim()))
        .filter((b) => b.length >= 3 && isMine(b[0])).map((b) => {
          // Nov 23 2026 (Chris: yes): status and due date are found by their label, not by position (a shared bill ends with
          // 'one bill for AGC ...', and unpaid bills now carry 'due <date>' from the QuickBooks bill). Amounts still never go out.
          const ref = (b.find((x) => /^ref\s/i.test(x)) || '').replace(/^ref\s*/i, ''), dated = b.find((x) => /^[A-Z][a-z]{2} \d{1,2}, \d{4}$/.test(x)) || '';
          const stx = b.find((x) => /^(PART PAID|PAID|OPEN)\b/i.test(x)) || '', due = (b.find((x) => /^due\s/i.test(x)) || '').replace(/^due\s*/i, '');
          const st = /^PART PAID/i.test(stx) ? 'partly paid' : /^OPEN/i.test(stx) ? 'not paid yet' : /^PAID/i.test(stx) ? 'paid' : 'status not clear, ask AGC accounting';
          return 'Your invoice' + (ref ? ' ' + ref : '') + (dated ? ' (dated ' + dated + ')' : '') + ': ' + st + (due && st !== 'paid' ? '; due date in AGC\'s books: ' + due : ''); });
      if (bills.length) p.fields['YOUR BILL TO AGC (payment status)'] = bills;
      const dirs = (Array.isArray(f['AGC DIRECTIVES:']) ? f['AGC DIRECTIVES:'] : []).filter((a) => a && a.url && /pdf/i.test(String(a.type || a.filename || '')));
      if (dirs.length) p.fields['DIRECTIVE PDF'] = dirs.slice(0, 2).map((a) => ({ name: String(a.filename || 'Directive.pdf'), url: a.url }));
    }
    // the days AGC's office is closed: AGC Holiday Calendar rows named "... AGC CLOSED" (never anyone's leave); a job that lands on one is flagged
    let agcClosed = [];
    try {
      const hq = '?pageSize=50&filterByFormula=' + encodeURIComponent("AND(FIND('AGC CLOSED',UPPER({Name})),IS_AFTER(IF({End Date},{End Date},{Start Date}),DATEADD(TODAY(),-1,'days')))");
      const hr = await airtableGET('/' + BASE + '/' + HOLIDAY_TABLE + hq);
      if (hr.ok) agcClosed = ((hr.body && hr.body.records) || []).map((x) => ({ name: String((x.fields || {})['Name'] || '').trim(), from: String((x.fields || {})['Start Date'] || ''),
        to: String((x.fields || {})['End Date'] || (x.fields || {})['Start Date'] || '') })).filter((x) => x.from).sort((a, b) => a.from.localeCompare(b.from)).slice(0, 12);
    } catch (e) { console.warn('alfredAiContext holidays', e && e.message); }
    for (const p of projects) { const d = String(p.fields['DATE SCHEDULED:'] || '').slice(0, 10), hit = d && agcClosed.find((c) => d >= c.from && d <= c.to);
      if (hit) p.fields['AGC CLOSED ON INSTALL DAY'] = hit.name + ' (' + hit.from + ' to ' + hit.to + ')'; }
    return okJson({ enabled: true, installerId: inst.id, staff: !!inst.__staff, rules: await rulesForPortal(),
      installer: aiInstaller(cleanInstaller(r.body.fields)), projects, agcClosed }, request);
  } catch (e) { console.error('alfredAiContext', e); return serverErrorJson(null, request); }
}
// The AI copy only (Chris, Nov 23 2026): the portal's allow-lists, then less. Banking, signature, portal link and profile photo stay
// out; and, as a second lock, any field whose name sounds like a rating, a score, a work style / people profile or an internal note
// is dropped even if someone adds it to an allow-list later. Notes that DO reach the AI: installer PORTAL NOTES (their own words);
// project IMPORTANT NOTES FOR INSTALLER, INSTALLER CLOSEOUT NOTES, SHIPMENT NOTES, PROJECT SCOPE:, PROJECT BRIEF, AGC DIRECTIVES:,
// AGC REQUIREMENTS, AGC Photo Requirements. DETAILS 1 to 5 never (Dec 22 2026, Chris: internal notes, not sent at all).
const SERVICES_TABLE = 'tblIA61JoHA5owTg2';   // ⚙️ SERVICE TYPES
const HOLIDAY_TABLE = 'tblN3LmMIb3auuWMQ';   // AGC Holiday Calendar (only the "AGC CLOSED" rows are read)
const EQUIPMENT_TABLE = 'tbla3ZKTLFAA13UnF';   // 🧰 EQUIPMENT RULES (RULE, WHAT TO BRING, STATUS)
const AI_STORE_FIELD = 'STORE NAME(s) & ADDRESS(es)';   // linked 🏬 STORES & LOCATIONS (Store Name, Store Address, STORE HOURS)
const AI_SERVICE_FIELDS = ['PRODUCT / SERVICE 1', 'PRODUCT / SERVICE 2', 'PRODUCT / SERVICE 3', 'PRODUCT / SERVICE 4', 'PRODUCT / SERVICE 5'];
const AI_INSTALLER_OUT = new Set(['FIRST NAME:', 'LAST NAME:', 'ACCOUNTING EMAIL:', 'BILLING ADDRESS:', 'NAME OF BANK:', 'BANK COUNTRY:', 'CURRENCY:',
  'ACCOUNT NAME:', 'ACCOUNT TYPE:', 'ACCOUNT NUMBER:', 'TRANSIT NUMBER:', 'INSTITUTION NUMBER:', 'ACH ROUTING NUMBER:', 'VOID CHECK:',
  'SIGNATURE', 'VENDOR PORTAL URL', 'PROFILE PHOTO']);
const AI_NEVER = /^DETAILS\s*\d|RATING|SCORE|STYLE|PEOPLE PROFILE|PERSONALITY|INTERNAL|PM NOTE|AGC NOTE|SENIOR PM|PARTNER STATUS|INSURANCE AGENT|^NOTES$|VENDOR PORTAL NOTES/i;
function aiInstaller(f) { const o = {}; for (const k of Object.keys(f || {})) if (!AI_INSTALLER_OUT.has(k) && !AI_NEVER.test(k)) o[k] = f[k]; return o; }
function aiProject(p) { const o = {}; for (const k of Object.keys(p.fields || {})) if (!AI_NEVER.test(k)) o[k] = p.fields[k]; return { id: p.id, createdTime: p.createdTime, fields: o }; }

// ═══════════════════════════════════════════════════════════════════════════
// TIME OFF (portal 6.157 · Chris, Nov 24 2026: "yes")
// An installer marks the days they are on holiday or not available, from My Calendar in the portal. Each range is ONE row in
// AGC Holiday Calendar linked to the installer (INSTALLER), so the PMs and the hours-and-holiday check see it where they already
// look. The row is named like the ones AGC already makes: "First Last (Company) - ON HOLIDAY" / "- NOT AVAILABLE".
//   GET  /_functions/timeOff         { records: [{ id, from, to, kind, note, mine }], agcClosed: [{ name, from, to }] }
//                                    the installer's own rows that end today or later (AGC-made rows: dates only), and the days AGC is closed
//   POST /_functions/timeOffAdd      body { from, to, kind: 'holiday' | 'unavailable', note }   creates one row for the signed-in installer
//   POST /_functions/timeOffDelete   body { id }   only a row THIS PORTAL made for THIS installer (never a row AGC made)
// The installer always comes from the session. Nothing the browser sends can name another installer or another table.
// ═══════════════════════════════════════════════════════════════════════════
const TIMEOFF_MARK = 'Added by the partner in the AGC Partner Portal';
const TIMEOFF_LINK = 'AGC Holiday Calendar 2';   // on AGC INSTALLERS: the calendar rows linked to that installer
const TIMEOFF_MAX_DAYS = 92, TIMEOFF_MAX_ROWS = 40;
const isYmd = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + 'T12:00:00Z'));
const ymdToday = () => new Date(Date.now() - 10 * 3600000).toISOString().slice(0, 10);   // still "today" late in the evening on the west coast
const ymdDays = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 86400000);
async function timeOffRows(inst) {
  const r = await airtableGET('/' + BASE + '/' + INSTALLERS_TABLE + '/' + inst.id);
  if (!r.ok) return null;
  const ids = linkIds((r.body.fields || {})[TIMEOFF_LINK]);
  const recs = ids.length ? await fetchByIds(HOLIDAY_TABLE, ids) : [];
  return { installer: r.body.fields || {}, rows: recs.filter((x) => linkIds((x.fields || {})['INSTALLER']).indexOf(inst.id) >= 0) };   // second check on the row itself
}
function timeOffOut(x) {
  const f = x.fields || {}, notes = String(f['NOTES'] || ''), mine = notes.indexOf(TIMEOFF_MARK) >= 0;
  const from = String(f['Start Date'] || '').slice(0, 10), to = String(f['End Date'] || f['Start Date'] || '').slice(0, 10);
  const note = mine ? notes.split('\n').filter((l) => l.trim() && l.indexOf(TIMEOFF_MARK) < 0).join(' ').replace(/\s+/g, ' ').trim().slice(0, 200) : '';   // AGC's own notes are never sent
  return { id: x.id, from, to, kind: /NOT AVAILABLE/i.test(String(f['Name'] || '')) ? 'unavailable' : 'holiday', note, mine };
}
async function agcClosedDays() {
  try {
    const q = '?pageSize=50&filterByFormula=' + encodeURIComponent("AND(FIND('AGC CLOSED',UPPER({Name})),IS_AFTER(IF({End Date},{End Date},{Start Date}),DATEADD(TODAY(),-1,'days')))");
    const r = await airtableGET('/' + BASE + '/' + HOLIDAY_TABLE + q);
    if (!r.ok) return [];
    return ((r.body && r.body.records) || []).map((x) => ({ name: String((x.fields || {})['Name'] || '').trim(), from: String((x.fields || {})['Start Date'] || ''),
      to: String((x.fields || {})['End Date'] || (x.fields || {})['Start Date'] || '') })).filter((x) => x.from).sort((a, b) => a.from.localeCompare(b.from)).slice(0, 12);
  } catch (e) { console.warn('agcClosedDays', e && e.message); return []; }
}
export function options_timeOff(request) { return preflight(request); }
export function options_timeOffAdd(request) { return preflight(request); }
export function options_timeOffDelete(request) { return preflight(request); }
export async function get_timeOff(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    const t = await timeOffRows(inst);
    if (!t) return serverErrorJson('airtable read failed', request);
    const today = ymdToday();
    const records = t.rows.map(timeOffOut).filter((x) => isYmd(x.from) && isYmd(x.to) && x.to >= today).sort((a, b) => a.from.localeCompare(b.from)).slice(0, 60);
    return okJson({ records, agcClosed: await agcClosedDays() }, request);
  } catch (e) { console.error('timeOff', e); return serverErrorJson(null, request); }
}
export async function post_timeOffAdd(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    if (inst.__staff) return staffJson(request);   // Dec 6 2026: staff access is view only
    const body = await request.body.json();
    const from = body && String(body.from || ''), to = body && String(body.to || body.from || '');
    const kind = body && body.kind === 'unavailable' ? 'unavailable' : 'holiday';
    const today = ymdToday();
    if (!isYmd(from) || !isYmd(to)) return badRequestJson('Pick a first day and a last day.', request);
    if (to < from) return badRequestJson('The last day is before the first day.', request);
    if (to < today) return badRequestJson('Those days are already past.', request);
    if (ymdDays(today, from) > 730) return badRequestJson('That is more than two years away.', request);
    if (ymdDays(from, to) + 1 > TIMEOFF_MAX_DAYS) return badRequestJson('One entry can cover up to ' + TIMEOFF_MAX_DAYS + ' days. Add a second entry for the rest.', request);
    const t = await timeOffRows(inst);
    if (!t) return serverErrorJson('airtable read failed', request);
    const upcoming = t.rows.map(timeOffOut).filter((x) => isYmd(x.to) && x.to >= today);
    if (upcoming.some((x) => x.from === from && x.to === to)) return badRequestJson('Those days are already on your calendar.', request);
    if (upcoming.length >= TIMEOFF_MAX_ROWS) return badRequestJson('You have a lot of time off on file already. Remove an old entry first, or call AGC.', request);
    const f = t.installer, person = [f['FIRST NAME'], f['LAST NAME']].map((v) => String(v || '').trim()).filter(Boolean).join(' '), company = String(f['COMPANY'] || '').trim();
    const who = (person && company && person.toLowerCase() !== company.toLowerCase()) ? person + ' (' + company + ')' : (person || company || 'Installation partner');
    const note = String((body && body.note) || '').replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200);
    const fields = { 'Name': (who + ' - ' + (kind === 'unavailable' ? 'NOT AVAILABLE' : 'ON HOLIDAY')).slice(0, 160), 'Start Date': from, 'End Date': to,
      'Status': from > today ? 'SOON' : 'IN PROGRESS', 'INSTALLER': [inst.id], 'NOTES': TIMEOFF_MARK + ' on ' + today + '.' + (note ? '\n' + note : '') };
    const r = await airtablePOST('/' + BASE + '/' + HOLIDAY_TABLE, fields);
    if (!r.ok) { console.warn('timeOffAdd airtable error', r.status); return serverErrorJson('could not save', request); }
    return createdJson({ ok: true, record: timeOffOut(r.body) }, request);
  } catch (e) { console.error('timeOffAdd', e); return serverErrorJson(null, request); }
}
export async function post_timeOffDelete(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    if (inst.__staff) return staffJson(request);   // Dec 6 2026: staff access is view only
    const body = await request.body.json();
    if (!body || !isRecordId(body.id)) return badRequestJson('invalid id', request);
    const t = await timeOffRows(inst);
    if (!t) return serverErrorJson('airtable read failed', request);
    const row = t.rows.find((x) => x.id === body.id);
    if (!row || String((row.fields || {})['NOTES'] || '').indexOf(TIMEOFF_MARK) < 0) return forbiddenJson(request);   // not theirs, or a row AGC made
    const headers = await airtableHeaders();
    const res = await fetch(AIRTABLE_API + '/' + BASE + '/' + HOLIDAY_TABLE + '/' + body.id, { method: 'DELETE', headers });
    if (!res.ok) { console.warn('timeOffDelete error', res.status); return serverErrorJson('airtable delete failed', request); }
    return okJson({ ok: true, id: body.id }, request);
  } catch (e) { console.error('timeOffDelete', e); return serverErrorJson(null, request); }
}

// ═══════════════════════════════════════════════════════════════════════════
// FILE UPLOADS (into AGC's own Airtable, signed-in installers only; ImgBB dropped Nov 30 2026)
// ═══════════════════════════════════════════════════════════════════════════
export async function post_uploadFile(request) {
  // Nov 30 2026 (Chris: "drop ImgBB"): the file goes into AGC's own Airtable (🔒 PORTAL UPLOADS, see backend/portalUploads.js),
  // never to ImgBB. The answer keeps the shape the portal already reads, so no page changes.
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    if (inst.__staff) return staffJson(request);   // Dec 6 2026: staff access is view only
    const body = await request.body.json();
    if (!body || !isStr(body.data, 16 * 1024 * 1024)) return badRequestJson('missing data', request);
    const r = await storeUpload(inst.id, body.data, body.filename);
    if (r.error) return r.status === 400 ? badRequestJson(r.error, request) : serverErrorJson(r.error, request);
    return okJson(r, request);
  } catch (e) { console.error('uploadFile', e); return serverErrorJson(null, request); }
}

// ─── PHONE PORTAL SIGN-IN (Dec 1 2026, portal 6.296) ───────────────────
// On phones the Partner Portal opens as its own page (GitHub Pages), outside the Wix page, so the Wix
// site engine is not in the phone's memory with it. Signing in then cannot go through the Vendor Portal
// page code, so it comes here: POST /_functions/partnerGate { type, partner, token, email, password, temp,
// recordId }. It does exactly what vendor-portal.page.js does for the same message, with the same
// backend/partnerPortal.web.js checks (the password is checked there, on the server), and answers with
// the messages the page code would have sent: { messages: [ ... ] }. Desktop keeps the Wix page and its
// page code, unchanged. Nothing here reads or returns anything the page code does not.
// Wix Secrets: MAPBOX_PUBLIC_KEY (the same public pk. map key the Vendor Portal page code holds).
function gateFriendly(e) {
  const msg = String((e && e.message) || e || '');
  if (/unable to handle the request/i.test(msg)) return 'The portal backend failed to start. Please try again in a minute.';
  return msg || 'Something went wrong. Please try again.';
}
export function options_partnerGate(request) { return preflight(request); }
// Dec 6 2026: at most 30 password / code tries per visitor (IP, counted only, never stored) every 15 minutes, on top of the per-account lock.
const GATE_TRIES = new Map(), GATE_MAX = 30, GATE_WINDOW_MS = 15 * 60 * 1000;
function gateLimited(request) {
  const h = (request && request.headers) || {};
  const ip = String(h['x-forwarded-for'] || h['X-Forwarded-For'] || 'anon').split(',')[0].trim();
  const now = Date.now(), e = GATE_TRIES.get(ip);
  if (GATE_TRIES.size > 5000) GATE_TRIES.clear();
  if (!e || now - e.at > GATE_WINDOW_MS) { GATE_TRIES.set(ip, { n: 1, at: now }); return false; }
  e.n += 1; return e.n > GATE_MAX;
}
export async function post_partnerGate(request) {
  if (devBlocked(request)) return devClosedJson(request);   // Dec 6 2026
  const out = [];
  const send = (m) => out.push(m);
  let body = {};
  try { body = (await request.body.json()) || {}; } catch (e) { body = {}; }
  if (/^agc_partner_(login|check_temp|create_password|send_temp|forgot_password)$/.test(String(body.type || '')) && gateLimited(request)) {
    return okJson({ messages: [{ type: String(body.type) === 'agc_partner_send_temp' ? 'agc_partner_temp_sent' : String(body.type) === 'agc_partner_forgot_password' ? 'agc_partner_forgot_sent' : 'agc_partner_login_failed', error: 'Too many attempts. Please wait 15 minutes and try again.' }] }, request);
  }
  let LINK = (String(body.partner || '').match(/rec[A-Za-z0-9]{14}/) || [''])[0];
  let CODE = String(body.code || '').slice(0, 100);   // Dec 3 2026: the personal link's &code=
  let token = String(body.token || '').slice(0, 400);
  async function askToSignIn(message) {
    let who = {};
    // Dec 3 2026 (Chris): a link with no code or a wrong code gets 'this link is no longer working' (no sign-in, no name).
    if (LINK) { let o = {}; try { o = (await partnerOpen({ partner: LINK, code: CODE })) || {}; } catch (e) { o = {}; }
      if (o.token) { signedIn(o); return; } if (o.badLink) { send({ type: 'agc_partner_bad_link' }); return; } }
    if (LINK) { try { who = await partnerLookup({ partner: LINK, code: CODE }); } catch (e) { who = {}; } if (who && who.badLink) { send({ type: 'agc_partner_bad_link' }); return; } }
    const found = !!(LINK && who.firstName !== undefined);
    send({ type: 'agc_partner_login_required', linked: found, firstName: who.firstName || '', emailHint: who.emailHint || '',
           needsSetup: found && who.hasPassword === false, needsTemp: found && who.needsTemp === true,
           message: (LINK && !found) ? (who.error || "We couldn't find your portal link. Use the latest link from AGC, or sign in with your email.") : (message || who.error || '') });
  }
  function signedIn(r) {
    if (r.token) token = r.token;
    send({ type: 'agc_partner_init', recordId: r.recordId, firstName: r.firstName || '', notice: r.notice || '', token });
  }
  try {
    switch (String(body.type || '')) {
      case 'agc_partner_ready': {
        let mb = ''; try { mb = await getSecret('MAPBOX_PUBLIC_KEY'); } catch (e) { mb = ''; }
        if (mb) send({ type: 'agc_keys', keys: { mapbox: mb } });
        if (!token) { await askToSignIn(); break; }
        const me = await partnerInit({ token });
        if (me.error || (LINK && me.recordId && me.recordId !== LINK)) {
          if (me.auth || !me.error) { token = ''; await askToSignIn(me.auth ? me.error : ''); }
          else send({ type: 'agc_partner_error', error: me.error });
          break;
        }
        signedIn(me);
        break;
      }
      case 'agc_partner_login': {
        const r = await partnerLogin({ partner: LINK, code: CODE, email: body.email || '', password: body.password || '' });
        if (r.token) signedIn(r);
        else if (r.badLink) send({ type: 'agc_partner_bad_link' });
        else if (r.needsSetup && LINK) await askToSignIn();
        else send({ type: 'agc_partner_login_failed', error: r.error || 'Sign-in failed. Please try again.' });
        break;
      }
      case 'agc_partner_check_temp': {
        const r = await partnerCheckTemp({ partner: LINK, code: CODE, temp: body.temp || '' });
        if (r.ok) send({ type: 'agc_partner_temp_ok' });
        else if (r.badLink) send({ type: 'agc_partner_bad_link' });
        else send({ type: 'agc_partner_login_failed', error: r.error || "That temporary password isn't right." });
        break;
      }
      case 'agc_partner_send_temp': {
        const r = LINK ? await partnerSendTemp({ partner: LINK, code: CODE }) : { error: 'Open the personal portal link AGC sent you.' };
        if (r.badLink) { send({ type: 'agc_partner_bad_link' }); break; }
        send({ type: 'agc_partner_temp_sent', message: r.message || '', error: r.error || '' });
        break;
      }
      case 'agc_partner_create_password': {
        const r = await partnerCreatePassword({ partner: LINK, code: CODE, password: body.password || '', temp: body.temp || '' });
        if (r.token) signedIn(r);
        else if (r.badLink) send({ type: 'agc_partner_bad_link' });
        else send({ type: 'agc_partner_login_failed', error: r.error || 'Could not save your password. Please try again.' });
        break;
      }
      case 'agc_partner_forgot_password': {
        const r = await partnerForgotPassword({ partner: LINK, code: CODE, email: body.email || '' });
        send({ type: 'agc_partner_forgot_sent', error: r.error || '' });
        break;
      }
      // Dec 6 2026: public sign-up is closed, so a new record id from the page is ignored (it used to start a brand-new profile).
      case 'agc_partner_logout': {
        if (token) { try { const vi = await sessionInstaller(token); if (vi && !vi.__staff) await endVisit(vi.id); } catch (e) {} }   // 🧭 sign out ends the visit
        if (token) { try { await partnerLogout({ token }); } catch (e) { /* the page forgets the session anyway */ } }
        break;
      }
      default: break;
    }
  } catch (e) {
    const t = String(body.type || '');
    if (t === 'agc_partner_login' || t === 'agc_partner_check_temp' || t === 'agc_partner_create_password') send({ type: 'agc_partner_login_failed', error: gateFriendly(e) });
    else if (t === 'agc_partner_send_temp') send({ type: 'agc_partner_temp_sent', error: gateFriendly(e) });
    else if (t === 'agc_partner_forgot_password') send({ type: 'agc_partner_forgot_sent', error: gateFriendly(e) });
    else send({ type: 'agc_partner_error', error: gateFriendly(e) });
  }
  return okJson({ messages: out }, request);
}

// ─── PHONE PORTAL PAGE ON AGC'S OWN ADDRESS (Dec 1 2026, portal 6.297) ──────
// Chris: "i hate that i can see christo2345.github.io". The phone portal page is served from AGC's website:
//   https://www.americangraphiccontractors.com/_functions/partnerPortal?id=recXXXXXXXXXXXXXX
// The server gets the newest portal file from GitHub (checking version.json, so a new version shows at once and the
// phone never meets GitHub's download limits or an old cached copy) and sends it as the page. Kept 10 minutes in this
// server's memory between checks. Still no Wix site engine in the phone's memory. Desktop is unchanged.
const PORTAL_RAW = 'https://raw.githubusercontent.com/christo2345/agc-website/main/partner-portal/';
let portalCache = { v: 0, html: '', at: 0 };
async function portalHtml() {
  const now = Date.now();
  let v = 0;
  try { const r = await fetch(PORTAL_RAW + 'version.json?t=' + now, { method: 'GET' }); if (r.ok) { const j = await r.json(); v = Number(j && j.v) || 0; } } catch (e) { v = 0; }
  if (portalCache.html && (v ? v === portalCache.v : now - portalCache.at < 10 * 60 * 1000)) return portalCache.html;
  const r = await fetch(PORTAL_RAW + 'index.html?v=' + (v || now), { method: 'GET' });
  if (!r.ok) { if (portalCache.html) return portalCache.html; throw new Error('portal file ' + r.status); }
  const html = await r.text();
  if (html.length < 500000 || html.indexOf('AGC_BUILD') < 0) { if (portalCache.html) return portalCache.html; throw new Error('not the portal'); }
  portalCache = { v: v, html: html, at: now };
  return html;
}
export async function get_partnerPortal(request) {
  if (devBlocked(request)) return response({ status: 404, headers: { 'Content-Type': 'text/plain' }, body: 'not found' });   // Dec 6 2026
  try {
    const html = await portalHtml();
    return response({ status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }, body: html });
  } catch (e) {
    return response({ status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
      body: '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="background:#000;color:#ddd;font:16px Arial;padding:32px;text-align:center">' +
            'The Partner Portal could not be loaded just now. Please try again in a moment.</body>' });
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// AGC-PORTAL-PART-END: in Wix, the LiveKit token endpoint (post_lkToken) and
// the virtual office page (get_office) follow here, unchanged.

// ═══════════════════════════════════════════════════════════════════════════
// 🧾 ESTIMATE · has this estimate link been replaced? (Dec 4 2026, Chris)
// GET /_functions/estimateLatest?n=<AGC #>&h=<check code from the link>
// Called by the estimate page on GitHub Pages. Answers only when the check code belongs to a logged rev of that
// project (🧾 ESTIMATE VERSIONS), and only ever returns the link of a NEWER rev that was SENT to the client (📨 SENT).
// Read only. No names, prices or other projects come back; a wrong code just gets {replaced:false}.
// ═══════════════════════════════════════════════════════════════════════════
const EST_VERSIONS = 'tblmsDdI8voTJ06kY';
const EV = { agc: 'fldq2HwJLEBalavKD', rev: 'fldsJ1tNL6bwUrssP', status: 'fldz6hsjntq5juYjF', sentAt: 'fldyhSpdhBwoXlQRw', link: 'fldNGhISSViVB9I3v', code: 'fldBjR9N31486laQ6' };
export function options_estimateLatest() { return response({ status: 204, headers: OPEN_CORS }); }
export async function get_estimateLatest(request) {
  const q = (request && request.query) || {};
  const n = String(q.n || '').replace(/\D/g, '').slice(0, 7);
  const h = String(q.h || '').toUpperCase().trim();
  const no = { replaced: false };
  if (!n || !/^[0-9A-F]{4}-[0-9A-F]{4}$/.test(h)) return ok({ headers: OPEN_CORS, body: no });
  try {
    const formula = encodeURIComponent('{AGC #}&""="' + n + '"');
    const url = '/' + BASE + '/' + EST_VERSIONS + '?pageSize=100&returnFieldsByFieldId=true&filterByFormula=' + formula +
      ['agc', 'rev', 'status', 'sentAt', 'link', 'code'].map(k => '&fields%5B%5D=' + EV[k]).join('');
    const r = await airtableGET(url);
    if (!r.ok || !Array.isArray(r.body.records)) return ok({ headers: OPEN_CORS, body: no });
    const recs = r.body.records.map(x => x.fields || {});
    const mine = recs.find(f => String(f[EV.code] || '').toUpperCase() === h);
    if (!mine) return ok({ headers: OPEN_CORS, body: no });
    const myRev = Number(mine[EV.rev]) || 0;
    const st = f => { const v = f[EV.status]; return String(v && v.name ? v.name : v || ''); };
    const newer = recs.filter(f => (Number(f[EV.rev]) || 0) > myRev && /SENT/.test(st(f)) && /^https:\/\/christo2345\.github\.io\/agc-website\/estimate\/#d=/.test(String(f[EV.link] || '')))
      .sort((a, b) => (Number(b[EV.rev]) || 0) - (Number(a[EV.rev]) || 0))[0];
    if (!newer) return ok({ headers: OPEN_CORS, body: no });
    let sent = '';
    try { sent = new Date(newer[EV.sentAt]).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/Edmonton' }); } catch (e) {}
    return ok({ headers: OPEN_CORS, body: { replaced: true, rev: Number(newer[EV.rev]) || 0, sent, link: String(newer[EV.link]) } });
  } catch (e) {
    return ok({ headers: OPEN_CORS, body: no });
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// 🎓 MY CERTIFICATIONS (portal 6.399 · Dec 11 2026 · Cornelius 4.5 · Chris yes on DESK RELAY recZpRI3nFTVHmlRE)
// The signed-in partner's own certificates from 🎓 PARTNER CERTIFICATIONS, and adding one from the portal. The file is uploaded first
// with /_functions/uploadFile (🔒 PORTAL UPLOADS), then saved here on a new certificate row (SOURCE: Portal upload); the
// 🎓 CERTIFICATION READER reads it. Internal to AGC and the partner: never shown to clients. Staff sessions are view only.
// ═══════════════════════════════════════════════════════════════════════════
const CERTS_TABLE = 'tbl9qLmocM59jQFyh';
const CERT_F = { title: 'fldIyndh8GkiQLTul', partner: 'fldMhnoufCu9tHH6B', type: 'fld4bpjJvRq8VXxdb', name: 'fldJYiJH96pGaLD2b', num: 'fldkOPqFdEPJY6xL7',
  exp: 'fldER6I9Ldq4iMS4d', file: 'fldHm80YACN9idBm8', source: 'fldUYJZhGWketHD6r', log: 'fldwnMGvXiRtAiNCm', readMe: 'fld790bzUAUzbrRS1' };
const CERT_LINK_ON_INSTALLER = 'flduviVRx0dRgUwbI';
const CERT_TYPES = ['Fall protection', 'MEWP / aerial lift', 'Electrical licence', 'OSHA 10', 'OSHA 30', 'WHMIS', 'First aid', 'Scaffold', 'Traffic control / flagger',
  'Crane / boom', 'Municipal sign contractor licence', '3M wrap cert', 'Avery Dennison wrap cert', 'ORAFOL wrap cert', 'PDAA wrap cert', 'Other'];
function certText(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, max || 120); }
async function myCertIds(instId) {
  const r = await airtableGET('/' + BASE + '/' + INSTALLERS_TABLE + '/' + instId + '?returnFieldsByFieldId=true');
  return (r.ok && r.body && r.body.fields && Array.isArray(r.body.fields[CERT_LINK_ON_INSTALLER])) ? r.body.fields[CERT_LINK_ON_INSTALLER].filter(isRecordId) : [];
}
export function options_getCertifications(request) { return preflight(request); }
export function options_addCertification(request) { return preflight(request); }
// GET /_functions/getCertifications   (the signed-in partner's own certificates)
export async function get_getCertifications(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    const ids = (await myCertIds(inst.id)).slice(0, 100);
    const out = [];
    for (let i = 0; i < ids.length; i += 50) {
      const formula = 'OR(' + ids.slice(i, i + 50).map((id) => 'RECORD_ID()="' + id + '"').join(',') + ')';
      const r = await airtableGET('/' + BASE + '/' + CERTS_TABLE + '?returnFieldsByFieldId=true&pageSize=100&filterByFormula=' + encodeURIComponent(formula));
      if (!r.ok) return serverErrorJson('airtable read failed', request);
      for (const rec of (r.body.records || [])) {
        const f = rec.fields || {};
        if (!(f[CERT_F.partner] || []).includes(inst.id)) continue;   // only this partner's own rows
        const type = typeof f[CERT_F.type] === 'string' ? f[CERT_F.type] : (f[CERT_F.type] && f[CERT_F.type].name) || '';
        // 6.401: the partner's own file as a thumbnail (photo, or the PDF's first page) + the full view. Airtable links expire after a few hours.
        const att = Array.isArray(f[CERT_F.file]) && f[CERT_F.file].length ? f[CERT_F.file][f[CERT_F.file].length - 1] : null;
        const okUrl = (u) => (typeof u === 'string' && /^https:\/\/[a-z0-9.-]*airtableusercontent\.com\//i.test(u)) ? u : '';
        const th = (att && att.thumbnails) || {};
        const isPdf = !!att && (/pdf/i.test(String(att.type || '')) || /\.pdf$/i.test(String(att.filename || '')));
        const isImg = !!att && /^image\//i.test(String(att.type || ''));
        out.push({ id: rec.id, type, name: certText(f[CERT_F.name]), number: certText(f[CERT_F.num], 80), expiry: certText(f[CERT_F.exp], 10),
          hasFile: !!att, reading: Number(f[CERT_F.readMe]) === 1,
          thumb: okUrl((th.large || th.small || {}).url), full: okUrl((th.full || {}).url) || (isImg ? okUrl(att.url) : okUrl((th.large || {}).url)),
          pdf: isPdf ? okUrl(att.url) : '' });
      }
    }
    out.sort((a, b) => String(a.type).localeCompare(String(b.type)));
    return okJson({ records: out }, request);
  } catch (e) { console.error('getCertifications', e); return serverErrorJson(null, request); }
}
// POST /_functions/addCertification   body: { type, name, number, expiry (YYYY-MM-DD), url (from uploadFile), filename }
export async function post_addCertification(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    if (inst.__staff) return staffJson(request);
    const b = await request.body.json();
    const type = CERT_TYPES.includes(b && b.type) ? b.type : 'Other';
    const url = String((b && b.url) || '');
    if (!/^https:\/\/[a-z0-9.-]*airtableusercontent\.com\//i.test(url)) return badRequestJson('please upload the file first', request);
    if ((await myCertIds(inst.id)).length >= 60) return badRequestJson('too many certificates on file, please contact AGC', request);
    const exp = /^\d{4}-\d{2}-\d{2}$/.test(String((b && b.expiry) || '')) ? b.expiry : '';
    const day = new Date().toISOString().slice(0, 10);
    const fields = { [CERT_F.partner]: [inst.id], [CERT_F.type]: type, [CERT_F.file]: [{ url, filename: certText(b && b.filename, 150) || 'certificate' }],
      [CERT_F.source]: '🔒 Portal upload', [CERT_F.log]: day + ' 🔒 uploaded by the partner in the portal (' + type + ').' };
    const name = certText(b && b.name), num = certText(b && b.number, 80);
    if (name) fields[CERT_F.name] = name;
    if (num) fields[CERT_F.num] = num;
    if (exp) fields[CERT_F.exp] = exp;
    const r = await airtablePOST('/' + BASE + '/' + CERTS_TABLE, fields);
    if (!r.ok) { console.warn('addCertification airtable error', r.status, JSON.stringify(r.body).slice(0, 300)); return serverErrorJson('airtable write failed', request); }
    await noteVisit(inst.id, ['Certificate added: ' + type]);   // 🧭
    return okJson({ ok: true, id: r.body.id }, request);
  } catch (e) { console.error('addCertification', e); return serverErrorJson(null, request); }
}

// ═══════════════════════════════════════════════════════════════════════════
// 📱 TEXT ME INSTALL REMINDERS (portal 6.400 · Dec 11 2026 · Cornelius 4.5 · DESK RELAY recpLKjHAYhmFsP1s)
// The partner's own SMS opt-in, shown next to Phone in Basic Info. Default OFF. Every change stamps 📱 SMS OPT-IN CHANGED AT
// (consent record). Install reminder texts may only go to partners who opted in. Staff sessions are view only.
// ═══════════════════════════════════════════════════════════════════════════
const SMS_OPT_F = 'fldbpvcyEtBlIt8ph', SMS_OPT_AT_F = 'fldqdWe2dWWrlUwZL';
export function options_getSmsOptIn(request) { return preflight(request); }
export function options_setSmsOptIn(request) { return preflight(request); }
// GET /_functions/getSmsOptIn  ->  { on: true | false }
export async function get_getSmsOptIn(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    const r = await airtableGET('/' + BASE + '/' + INSTALLERS_TABLE + '/' + inst.id + '?returnFieldsByFieldId=true');
    if (!r.ok) return serverErrorJson('airtable read failed', request);
    return okJson({ on: !!(r.body.fields && r.body.fields[SMS_OPT_F]) }, request);
  } catch (e) { console.error('getSmsOptIn', e); return serverErrorJson(null, request); }
}
// POST /_functions/setSmsOptIn  body: { on: true | false }
export async function post_setSmsOptIn(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    if (inst.__staff) return staffJson(request);
    const b = await request.body.json();
    if (!b || typeof b.on !== 'boolean') return badRequestJson('on must be true or false', request);
    const r = await airtablePATCH('/' + BASE + '/' + INSTALLERS_TABLE + '/' + inst.id, { [SMS_OPT_F]: b.on, [SMS_OPT_AT_F]: new Date().toISOString() });
    if (!r.ok) { console.warn('setSmsOptIn airtable error', r.status); return serverErrorJson('airtable write failed', request); }
    await noteVisit(inst.id, [b.on ? 'Install reminder texts turned on' : 'Install reminder texts turned off']);   // 🧭
    return okJson({ ok: true, on: b.on }, request);
  } catch (e) { console.error('setSmsOptIn', e); return serverErrorJson(null, request); }
}

// ═══════════════════════════════════════════════════════════════════════════
// 🧭 PORTAL VISITS (Dec 11 2026 · Cornelius 4.5 · DESK RELAY rec1Atm0Z7SbJB9VL)
// Every portal save that really changes something adds a plain label (never a value: no bank or account numbers) to the partner's
// open row in 🧭 PORTAL VISITS. A visit ends on sign out, or after 5 minutes with no change (the 📨 PORTAL VISIT SUMMARY
// automation closes it and drafts one branded summary email). No change = no row = no email. Never blocks a save.
// ═══════════════════════════════════════════════════════════════════════════
const VISITS_TABLE = 'tblKybPiV4J0rVubQ';
const VF = { visit: 'fldjcF6JrWbSQ03HX', partner: 'fldDjmIphiwWJtHKH', changes: 'fld4wOJ0hfYDgLp0b', started: 'fld1SyMxaXsG304HJ', last: 'fldnQre5KKlrxXh5x',
  ended: 'fldvAzLoKhhMsCrEc', reason: 'fldSZNLRdGkcjRyT5', status: 'fldxQTpyEiRWMVfs5' };
const VISIT_IDLE_MS = 5 * 60 * 1000;
const VISIT_LABELS = [
  [['FIRST NAME', 'LAST NAME'], 'Contact name updated'], [['COMPANY'], 'Company name updated'], [['EMAIL 1'], 'Email address updated'],
  [['PHONE'], 'Phone number updated'], [['ADDRESS'], 'Address updated'], [['WEBSITE', 'FACEBOOK', 'INSTAGRAM', 'LINKED IN'], 'Website and social links updated'],
  [['PROFILE PHOTO'], 'Profile photo updated'], [['SERVICE AREA'], 'Service area updated'],
  [['SIGNATURE', 'I AGREE', 'DATE SIGNED'], 'Partner agreement signed'], [['Contract First Name', 'Contract Last Name', 'Contract Date', 'Contract Company'], 'Agreement details updated'],
  [['FIRST NAME:', 'LAST NAME:', 'ACCOUNTING EMAIL:', 'BILLING ADDRESS:', 'NAME OF BANK:', 'BANK COUNTRY:', 'CURRENCY:', 'ACCOUNT NAME:', 'ACCOUNT TYPE:',
    'ACCOUNT NUMBER:', 'TRANSIT NUMBER:', 'INSTITUTION NUMBER:', 'ACH ROUTING NUMBER:'], 'Banking details updated'], [['VOID CHECK:'], 'Banking document uploaded'],
  [['HOURLY', 'PRORATED', 'MIN CHARGE', 'CANCELLATION FEE', 'CANCELLATION WINDOW'], 'Rates updated'], [['SKILLS'], 'Services updated'],
  [['UNIONIZED', 'Unionized'], 'Union status updated'], [['AVAILABILITY', 'Availability', 'AVAILABILITY:'], 'Availability updated'], [['PORTAL NOTES'], 'Notes updated'],
  [['Insurance Document PDF'], 'Certificate of insurance uploaded'], [['Liability Insurance Expiry Date', 'Amount Covered:'], 'Insurance details updated'],
  [['US TAX FORMS'], 'Tax form uploaded']];
function visitLabelsFor(old, fields) {
  const out = [];
  for (const [keys, label] of VISIT_LABELS) {
    if (keys.some((k) => Object.prototype.hasOwnProperty.call(fields, k) && plainVal(fields[k]) !== plainVal(old[k]))) out.push(label);
  }
  return out;
}
function visitEsc(s) { return String(s).replace(/"/g, '\\"'); }
async function openVisit(instId) {
  const f = encodeURIComponent('AND(FIND("' + visitEsc(instId) + '", {VISIT}), {STATUS} = "🟢 OPEN")');
  const r = await airtableGET('/' + BASE + '/' + VISITS_TABLE + '?returnFieldsByFieldId=true&pageSize=5&filterByFormula=' + f);
  const recs = (r.ok && r.body && r.body.records) || [];
  recs.sort((a, b) => String(b.fields[VF.last] || '').localeCompare(String(a.fields[VF.last] || '')));
  return recs[0] || null;
}
async function noteVisit(instId, labels) {
  try {
    labels = (labels || []).filter(Boolean).map((x) => String(x).slice(0, 120));
    if (!instId || !labels.length) return;
    const now = new Date().toISOString();
    const v = await openVisit(instId);
    if (v && !v.fields[VF.ended] && Date.now() - Date.parse(v.fields[VF.last] || 0) < VISIT_IDLE_MS) {
      const have = String(v.fields[VF.changes] || '').split('\n').map((x) => x.trim()).filter(Boolean);
      for (const l of labels) if (have.indexOf(l) < 0) have.push(l);
      await airtablePATCH('/' + BASE + '/' + VISITS_TABLE + '/' + v.id, { [VF.changes]: have.slice(0, 40).join('\n'), [VF.last]: now });
      return;
    }
    // an older open visit has gone quiet for 5 minutes: it is over (the summary automation picks it up); this save starts a new visit
    await airtablePOST('/' + BASE + '/' + VISITS_TABLE, { [VF.visit]: instId + ' · ' + now.slice(0, 16).replace('T', ' ') + ' UTC', [VF.partner]: [instId],
      [VF.changes]: [...new Set(labels)].join('\n'), [VF.started]: now, [VF.last]: now, [VF.status]: '🟢 OPEN' });
  } catch (e) { console.warn('noteVisit', e && e.message); }
}
async function endVisit(instId) {
  try {
    const v = instId ? await openVisit(instId) : null;
    if (v) await airtablePATCH('/' + BASE + '/' + VISITS_TABLE + '/' + v.id, { [VF.ended]: new Date().toISOString(), [VF.reason]: '🚪 Signed out' });
  } catch (e) { console.warn('endVisit', e && e.message); }
}

// ═══════════════════════════════════════════════════════════════════════════
// 🏆 MISSION RANK (Dec 31 2026 · Humphrey 6.3 · DESK RELAY rect26dYgJibW5HKp, rules recLJZbHY1YHZwkWt)
// GET missionRank -> the partner's own score, parts and alias, plus the leaderboard (Captain and up = 75 points, 100 places at most) as
// [alias, score, mine]. Only the partner himself gets his real name, for his own screen. Everybody has a place of his own: score, then projects, then whoever reached
// that score first (SCORE SINCE), then the exact score. The alias lives on AGC INSTALLERS (ALIAS), the same on every contact
// record of a company, and is read and written there. Nothing else about
// anybody else ever leaves the server: no company, no name, no city, no email, no record id. POST missionRankAlias -> check, suggest or
// save an alias. Only the partners in RANK_ON have it (Chris: Test Testerson only until he says so); everybody else gets { on: false }.
// ═══════════════════════════════════════════════════════════════════════════
const RANK_TABLE = 'tblCwUMmSkhwfS6mG';
const RF = { score: 'fldwjU88SI4BGDARV', jobs: 'fld6qtpCGB75r1l7F', parts: 'fldbQleChgIHljYMx', ids: 'fldIra0O4Yc1LBB0s', test: 'fld3lsproduQ4QpAI', since: 'fldkz3xEtuIvlk8Da', name: 'fldstIA1dGx7pOdvn', line: 'fld7t5AjM05pntoty', at: 'fldHfGzTqfjuguWdN' };
const RANK_ON = new Set(['rec2oUAo2Nv9Xqqoj']);      // Test Testerson
const RANK_TESTER = new Set(['rec2oUAo2Nv9Xqqoj']);  // gets the three test views (high, low, new) instead of a row of its own
const RANK_STATUS_F = 'fldes2LEUrVdlP7Up';           // AGC INSTALLERS status, read live: DO NOT USE is never on the board
const RANK_ALIAS_F = 'fldTutaZPV68nzXH2';            // AGC INSTALLERS · ALIAS
const RANK_TOP = 100, RANK_MIN = 75;
let rankCache = { at: 0, rows: null, people: null }, rankReading = null, rankGen = 0;
const rankDown = (v) => Math.max(0, Math.min(100, Math.floor((Number(v) || 0) * 10 + 1e-6) / 10));   // one decimal, never rounded up
export function options_missionRank(request) { return preflight(request); }
export function options_missionRankAlias(request) { return preflight(request); }

// Airtable answers 5 questions a second for the whole base: never more than two of ours at a time, so the other pages keep their room
let rankBusy = 0; const rankLine = [];
async function rankTurn(work) {
  if (rankBusy >= 2) await new Promise((ok) => rankLine.push(ok)); else rankBusy++;
  try { return await work(); } finally { const next = rankLine.shift(); if (next) next(); else rankBusy--; }
}
async function rankPages(path) {
  const all = []; let offset = '';
  do {
    const r = await rankTurn(() => airtableGET(path + (offset ? '&offset=' + encodeURIComponent(offset) : '')));
    if (!r.ok) throw new Error('mission rank read ' + r.status);
    all.push(...(r.body.records || [])); offset = r.body.offset || '';
  } while (offset);
  return all;
}
// reading everything takes a moment: two askers at the same time share one read (Jan 1 2027)
async function rankLoad(fresh, keep = 60 * 1000) {
  if (!fresh && rankCache.rows && Date.now() - rankCache.at < keep) return rankCache;
  if (rankReading) return rankReading;
  const p = rankReading = rankLoadNow();
  try { return await p; } finally { if (rankReading === p) rankReading = null; }
}
async function rankLoadNow() {
  const gen = rankGen;
  // alias and DO NOT USE come live from the installer records (both can change any day)
  const people = new Map(), line = rankPages('/' + BASE + '/' + RANK_TABLE + '?returnFieldsByFieldId=true&pageSize=100'); line.catch(() => {});   // both lists side by side
  for (const r of await rankPages('/' + BASE + '/' + INSTALLERS_TABLE + '?returnFieldsByFieldId=true&pageSize=100&fields%5B%5D=' + RANK_STATUS_F + '&fields%5B%5D=' + RANK_ALIAS_F)) {
    const f = r.fields || {};
    people.set(r.id, { alias: String(f[RANK_ALIAS_F] || '').trim(), off: /DO NOT USE/i.test(String(f[RANK_STATUS_F] || '')) });
  }
  const rows = (await line).map((r) => {
    const f = r.fields || {}, p = (() => { try { return JSON.parse(f[RF.parts] || '[]'); } catch (e) { return []; } })();
    const ids = String(f[RF.ids] || '').match(/rec[A-Za-z0-9]{14}/g) || [], who = ids.map((x) => people.get(x)).filter(Boolean);
    return { id: r.id, alias: (who.find((x) => x.alias) || {}).alias || '', off: who.some((x) => x.off), score: rankDown(f[RF.score]), since: String(f[RF.since] || '9999'),
      jobs: Number(f[RF.jobs]) || 0, parts: Array.from({ length: 14 }, (_, i) => (typeof p[i] === 'number' ? p[i] : null)), ids, test: String(f[RF.test] || ''), name: String(f[RF.name] || ''), at: String(f[RF.at] || '') };
  });
  const all = { at: Date.now(), rows, people };
  if (gen === rankGen) rankCache = all;   // an alias saved in the meantime: this read is already old
  return all;
}
function rankMine(rows, inst, testCase) {
  if (RANK_TESTER.has(inst.id)) return rows.find((r) => r.test === (/^(high|low|new)$/.test(testCase) ? testCase : 'high')) || null;
  return rows.find((r) => !r.test && r.ids.indexOf(inst.id) >= 0) || null;
}
// the signed-in record comes by FIELD ID (partnerSession): FIRST NAME, LAST NAME, COMPANY, EMAIL 1, ACCOUNTING EMAIL:, WEBSITE, ADDRESS, STATE / PROVINCE, FIRST NAME:, LAST NAME:
const RANK_ME = { first: 'fldy6FqMqAnbn3aAY', last: 'fldDCZfYpL4BhlTlD', company: 'fld1tWSQG0N6eUkAy', rest: ['fldNqCuxttmg4GsWn', 'fldB4gpgkg6jC5SiT', 'fldyZVTLI5dEuoKfU', 'fldQyrHZxQ8YYIeLa', 'fld5mR5cYus5qtmnA', 'fld7kWuTeVY6a90nM', 'fldVRru69i6JRDfZ9'] };
const rankName = (inst) => { const f = (inst && inst.fields) || {}, v = (x) => String(Array.isArray(x) ? x[0] : x || '').trim(); return [v(f[RANK_ME.first]), v(f[RANK_ME.last])].filter(Boolean).join(' ') || v(f[RANK_ME.company]).split(' - ')[0].trim(); };
// ─── RIGHT AWAY (Chris, Dec 31, relay rec0mWcRtp3Ga83Mj) ─── whenever somebody looks at Mission Rank, the server first asks Airtable what changed since the
// last look (partner records, projects, photos, partner record lines) and works out ONLY those companies again. So a score on a screen is never old, and no
// automation had to be added. Two looks within 20 seconds share one. Everything that goes wrong here is only logged: the saved scores are shown, and the
// daily run (INSTALLER SCORE, 5:45 AM) works out everybody again anyway.
// 🏆 MISSION RANK, how a score is made. The same code runs in AGC Flow's server (right away, only the companies that changed) and in the daily run (everybody, safety net) (Humphrey 6.3, Chris by voice Dec 31 2026, relay recOUe4Xs5BvMw2H4 + recowwTd4RZP5P8CP, rules rec1QczlvOaMcXcKi)
// 25 points for the profile (5 x 5) + up to 75 for the jobs of the last 12 months. Not written down or not decided never costs a point.
// Up to three jobs: each adds up to 25. From the fourth on the last three count extra (Chris, Dec 31): points of a part = (average of the last three + 12 month average) / 2;
// a part that is on record in none of the last three = its 12 month average. A part weighs as much as the number of projects that have it on record
// (Chris, Dec 31, relay rec054WvjDtoUWYEn: 'Yes, as long as it doesn't throw the balance off'), so the parts don't add up exactly to the total.
function rankScores({projects, qa, journal, inst, lines, today}) {
  const S = v => (v == null ? '' : String(v)).trim(), MS = 864e5;
  const plus = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * MS).toISOString().slice(0, 10);
  const days = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / MS);
  // days nobody has to answer. Only ever in the partner's favor. Years after 2027: the fixed dates still count, the moving ones have to be added.
  const HOL = new Set(['2026-12-28', '2027-02-15', '2027-03-26', '2027-05-24', '2027-05-31', '2027-07-05', '2027-08-02', '2027-09-06', '2027-10-11', '2027-11-25']);
  const FIX = new Set(['01-01', '07-01', '07-04', '11-11', '12-24', '12-25', '12-26', '12-31']);
  const off = d => HOL.has(d) || FIX.has(d.slice(5)) || [0, 6].includes(new Date(d + 'T12:00:00Z').getUTCDay());
  const wd = (a, b) => { let n = 0; while (a < b) { a = plus(a, 1); if (!off(a)) n++; } return n; };
  const W = {keep: 9, back: 9, area: 9, photo: 9, reply: 8, conf: 8, right: 8, flow: 8, est: 7};
  const ORDER = ['reply', 'est', 'conf', 'keep', 'photo', 'area', 'back', 'right', 'flow'];
  const START = {keep: '2026-11-02', back: '2026-11-02', area: '2026-11-16', photo: '2026-11-16', reply: '2026-11-16', conf: '2026-11-02', right: '2026-08-01', flow: '2026-12-10', est: '2026-11-02'};
  const PART = {'DATE KEPT': 'keep', 'DONE IN ONE VISIT': 'back', 'EVERY AREA IN THE PHOTOS': 'area', 'PHOTOS THE SAME DAY': 'photo', 'QUICK REPLY': 'reply', 'DATE CONFIRMED': 'conf', 'INVOICE RIGHT THE FIRST TIME': 'right', 'DONE IN AGC FLOW': 'flow', 'ESTIMATE ON TIME': 'est'};
  const SAME = {}; // IN THE LIVE FILE ONLY: the few companies that are on file under two names (never in this public copy; kept in the daily run's script)
  const nameOf = s => S(s).replace(/\s+/g, ' ').split(' - ')[0].trim(), norm = s => { const n = nameOf(s).toLowerCase(); return SAME[n] || n; };
  const SKIP = new Set(['17329', '17334', '19043', '19072', '18341']);
  // installer status changes per project, from the journal (its 3 AM look shows yesterday evening)
  const ch = {};
  for (const r of journal) for (const m of S(r.changes).matchAll(/\[(\d+):(\d+) (AM|PM)\] INSTALLER STATUS: (.+?) -> (.+?) \[by/g)) {
    const a = S(r.agc), day = S(r.day); if (!a || !day) continue;
    const h = Number(m[1]) % 12 + (m[3] === 'PM' ? 12 : 0); (ch[a] = ch[a] || []).push([h < 5 ? plus(day, -1) : day, h, m[4], m[5]]);
  }
  // a status set after the journal's last look (it looks every 4 hours) counts from today on
  for (const p of projects) if (p.fresh) { const l = ch[S(p.agc)] = ch[S(p.agc)] || [], z = l.length ? l.slice().sort((x, y) => x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : x[1] - y[1]).pop() : null; if (z && z[3] !== p.inst) l.push([today, 23, z[3], p.inst]); }
  for (const l of Object.values(ch)) l.sort((x, y) => x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : x[1] - y[1]);
  const up = {}; for (const q of qa) if (q.at) for (const p of q.projects) (up[p] = up[p] || []).push([new Date(q.at).toLocaleDateString('en-CA', {timeZone: 'America/Vancouver'}), q.source]);
  // partner record: looked back lines (O) and the ones written while it happened (E)
  const E = {}, O = {};
  for (const l of lines) {
    const k = PART[l.part], id = S(l.agc) + '|' + norm(l.partner) + '|' + k; if (!k) continue;
    if (!/^Looked back/.test(l.saw)) { (E[id] = E[id] || []).push(l); continue; }
    if (l.says ? !/OWN MISS/.test(l.says) && /KNOW/.test(l.says) : l.counts !== 'YES') continue;
    const m = l.saw.match(/\. (\d+) days? later/);
    O[id] = l.says && !/OWN MISS/.test(l.says) ? 1 : /MISS:/.test(l.saw) ? 0 : m ? Math.max(0, 9 - Number(m[1])) / 9 : 1;
  }
  const co = {}, C = k => co[k] || (co[k] = {k, name: '', ids: new Set(), jobs: []});
  const from = plus(today, -365), info = new Map(inst.map(i => [i.id, i]));
  const late = (k, n) => Math.max(0, W[k] - Math.max(0, n - 1)) / W[k];
  for (const p of projects) {
    const n = S(p.agc), day = S(p.day);
    if (!n || !day || day > today || day < from || SKIP.has(n) || p.test || p.testDay || /CANCEL/.test(p.status + p.inst) || /MASTER/.test(p.title + p.status)) continue;
    const x = ch[n] || [], sub = /^\s*\d{5}\s*(\/|\()\s*\(?\d{5}/.test(p.title), us = (up[p.id] || []), ud = [...new Set(us.map(u => u[0]))].sort();
    const span = (frm, to) => { let s = null; for (const [d, , a, b] of x) { if (b.includes(frm)) s = d; if (s && to.some(t => b.includes(t)) && d >= s) return wd(s, d); if (s && a.includes(frm) && !to.some(t => b.includes(t))) s = null; } return null; };
    const g = {}, est = span('NEED QUOTE', ['QUOTES RECEIVED', 'CONFIRMED']), conf = span('NEED CONFIRMATION', ['CONFIRMED']);
    if (est != null) g.est = late('est', est); if (conf != null) g.conf = late('conf', conf);
    if (day >= START.photo) {
      const af = ud.find(u => u >= day);
      if (af) g.photo = Math.max(0, 9 - days(day, af)) / 9; else if (!sub && days(day, today) >= 3 && !ud.length) g.photo = 0;
      if (day >= START.flow && ud.length) g.flow = us.some(u => /PORTAL/.test(u[1])) ? 1 : 0;
    }
    if (x.some(c => /REVISED/.test(c[3])) || /REVISED/.test(p.inst)) g.right = 0; else if (/MATCH/.test(p.inv)) g.right = 1;
    const seen = new Set();
    for (const q of p.partners) {
      if (/Testerson/.test(q.name)) continue;
      const k = norm(q.name), c = C(k); c.ids.add(q.id); if (!c.name) c.name = nameOf(q.name); if (seen.has(k)) continue; seen.add(k);
      const o = {}, ev = key => E[n + '|' + k + '|' + key] || [];
      for (const w of ORDER) {
        let z; // a number 0 to 1 | 'wait' the PM decides or it is not there yet | 'norec' nobody wrote it down | undefined does not apply
        if (day < START[w]) z = 'norec';
        else if (w === 'photo' || w === 'flow') z = w in g ? g[w] : sub ? undefined : 'wait';
        else if (w === 'est') z = w in g ? g[w] : x.some(c => /NEED QUOTE/.test(c[2] + c[3])) ? 'wait' : undefined;
        else if (w === 'conf') z = w in g ? g[w] : 'norec';
        else if (w === 'right') z = w in g ? g[w] : /NEED INVOICE|INVOICE RECEIVED|UPCOMING|CONFIRM|PHOTOS/.test(p.inst) ? 'wait' : 'norec';
        else {
          const says = l => /OWN MISS/.test(l.says) ? 'miss' : /NOT THE PARTNER|BY PHONE/.test(l.says) ? 'ok' : /KNOW/.test(l.says) ? 'no' : '';
          const r = ev(w);
          if (w === 'reply') {
            const v = r.map(l => { const s = says(l); return s === 'ok' ? 1 : s === 'no' ? 'norec' : s !== 'miss' && l.counts !== 'YES' ? 'wait' : l.request && l.answer ? Math.max(0, 8 - wd(l.request.slice(0, 10), l.answer.slice(0, 10))) / 8 : s === 'miss' ? 0 : 'wait'; });
            z = !v.length ? 'norec' : v.filter(y => typeof y === 'number').sort((a, b) => b - a)[0]; if (z === undefined) z = v.includes('wait') ? 'wait' : 'norec';
          } else {
            const open = r.filter(l => l.counts === 'PM DECIDES' || l.says), v = open.map(says);
            z = v.includes('miss') ? 0 : v.includes('') ? 'wait' : v.includes('no') ? 'norec' : w === 'area' && !ud.length ? 'wait' : w === 'back' && p.revisit && !v.length ? 'wait' : 1;
          }
        }
        if ((z === undefined || z === 'norec') && O[n + '|' + k + '|' + w] !== undefined) z = O[n + '|' + k + '|' + w];
        if (typeof z === 'number') o[w] = z;
      }
      c.jobs.push({day, n: Number(n), o});
    }
  }
  const worked = new Set(Object.keys(co));
  for (const i of inst) { if (!nameOf(i.name) || /Testerson/.test(i.name)) continue; const k = norm(i.name); if (/DORMANT|No Longer|DO NOT USE|TEMPER/i.test(i.status) && !worked.has(k)) continue; const c = C(k); c.ids.add(i.id); if (!c.name || k in co && !worked.has(k)) c.name = c.name || nameOf(i.name); }
  const byAlias = {}; for (const i of inst) if (i.alias) (byAlias[i.alias] = byAlias[i.alias] || []).push(i.id);
  // one decimal, always rounded down: only a perfect partner reads 100, and 74.9 is not a Captain
  const r1 = x => Math.floor(x * 10 + 1e-6) / 10, out = [];
  for (const c of Object.values(co)) {
    const b = [...c.ids].map(i => info.get(i)).filter(Boolean), any = f => b.some(i => i[f]);
    const on = [any('tax'), any('bank'), any('agreement'), any('basic'), b.some(i => i.insured >= today)].map(v => v ? 5 : 0);
    const jobs = c.jobs.sort((x, y) => x.day < y.day ? 1 : x.day > y.day ? -1 : y.n - x.n), many = jobs.length > 3;
    const avg = (l, w) => { const v = l.map(j => j.o[w]).filter(z => z !== undefined); return v.length ? {a: v.reduce((x, y) => x + y, 0) / v.length, n: v.length} : null; };
    const N = {}, parts = ORDER.map(w => { const all = avg(jobs, w), last = many && avg(jobs.slice(0, 3), w); if (!all) return null; N[w] = all.n; return W[w] * (last ? (last.a + all.a) / 2 : all.a); });
    let s = 0, t = 0; ORDER.forEach((w, i) => { if (N[w]) { s += parts[i] * N[w]; t += W[w] * N[w]; } });
    const score = r1(on.reduce((x, y) => x + y, 0) + (t ? s / t * 25 * Math.min(3, c.jobs.length) : 0)); if (score <= 0) continue;
    for (const i of [...c.ids]) for (const j of byAlias[(info.get(i) || {}).alias] || []) c.ids.add(j); // one alias = one company
    out.push({name: c.name, score, jobs: c.jobs.length, parts: [...on, ...parts.map(x => x === null ? null : r1(x))], k: c.k, ids: [...c.ids].sort(), off: b.some(i => /DO NOT USE/.test(i.status))});
  }
  return out.sort((a, b) => b.score - a.score);
}

const RANK_T = { projects: 'tblziZ2NmNH2m3HfJ', qa: 'tblmNG7lRVdpmfrqU', journal: 'tbl9aiouckrOpaW7r', lines: 'tblEAlheXloQteJZW' };
const RANK_PF = { agc: 'fldun3cFC3XoZgKbq', title: 'fldX3JuLARQL4lEek', status: 'fld8AMx5M1isDckxq', inst: 'fldLpwJGWII49fUGk', day: 'fldA1kSKZSDYL7mpp', testDay: 'fldzx77WJ8VawGV4d', test: 'fldtit312xKKboIHi', inv: 'fldnjKh0Wko3aLwlo', revisit: 'fldLwQPgIVRoMQDHJ', partners: 'fld2vCkGYGAFZg7vY', qa: 'fldginpq5JHtWeZJG' };
const RANK_QF = { source: 'fld5lC8CUA05RcVXw', at: 'fldINJtN89zh9x4Uw', projects: 'fldkGQyUANoCAg5qm' };
const RANK_JF = { agc: 'fldulqEPH2gyEFkKa', day: 'fld5LmxLuhxG6DxWz', changes: 'fldwJmqjQCcxXCVwY' };
const RANK_LF = { part: 'fldDFay9Qbb5tSd5h', agc: 'fldF0ppdTtF3BxiA8', partner: 'fld6ByEzUSU4O6tzs', counts: 'fldvFuXi8GeUPWLMC', says: 'fld8vIiw16SQ9HuB8', saw: 'fldYg92A9qYUyRAzs', request: 'fldRVgHzljdjjAnKD', answer: 'fldQA15KLNQIf3sG7' };
const RANK_IF = { name: 'fld1tWSQG0N6eUkAy', status: RANK_STATUS_F, alias: RANK_ALIAS_F, insured: 'fldVP9kAhoNIyq3mS', form: 'fldKPWUWwRlr5ZkPb', t1: 'fldDUybK2qOMkZfWD', t2: 'fldQzq8XPZXO0V1h5', bank: 'fldIp8XN4wpvm4wxU', agreement: 'fldaCvY7QI8x4w1zk', basic: 'fld5KZChknDiEB64r' };
async function rankRead(table, F, formula) {
  return (await rankPages('/' + BASE + '/' + table + '?returnFieldsByFieldId=true&pageSize=100' + Object.values(F).map((f) => '&fields%5B%5D=' + f).join('') + (formula ? '&filterByFormula=' + encodeURIComponent(formula) : '')))
    .map((r) => { const o = { id: r.id }; for (const k in F) o[k] = (r.fields || {})[F[k]]; return o; });
}
async function rankReadMany(table, F, list, one) {   // OR(...) in slices, side by side
  const jobs = []; for (let i = 0; i < list.length; i += 60) jobs.push(rankRead(table, F, 'OR(' + list.slice(i, i + 60).map(one).join(',') + ')'));
  return [].concat(...await Promise.all(jobs));
}
const RANK_SAME = {}; // IN THE LIVE FILE ONLY: the few companies that are on file under two names (never in this public copy; kept in the daily run's script)
const rankKey = (s) => { const n = String(s || '').replace(/\s+/g, ' ').split(' - ')[0].trim().toLowerCase(); return RANK_SAME[n] || n; };
let rankLook = { at: 0, run: null, began: 0 };
async function rankFresh() {
  const { rows } = await rankLoad(true), mark = rows.find((r) => r.test === 'high'), start = new Date();
  // the last look is kept on the first test line (UPDATED). Never further back than a day and a half: the daily run has the rest.
  const last = Math.max(Date.parse((mark && mark.at) || '') || 0, Date.now() - 36 * 3600e3), since = new Date(last - 60e3).toISOString();
  const after = (...f) => "IS_AFTER(LAST_MODIFIED_TIME(" + f.map((x) => '{' + x + '}').join(',') + "),DATETIME_PARSE('" + since + "'))";
  const [ci, cp, cq, cl] = await Promise.all([
    rankRead(INSTALLERS_TABLE, { name: RANK_IF.name }, after('COMPANY', 'STATUS', 'ALIAS', 'Liability Insurance Expiry Date', 'COMPLETED EFT APPLICATION', '👷🏽 BASIC INFORMATION COMPLETE?', '📝 CONTRACTOR AGREEMENT COMPLETE?', '📄 W9 FORM COMPLETE?', 'W8 BEN / E COMPLETE?', '🤝 TAX FORM')),
    rankRead(RANK_T.projects, { partners: RANK_PF.partners }, after('INSTALLER STATUS', 'PROJECT STATUS', 'DATE SCHEDULED:', 'INSTALLER(S)', '🧾 BILL CHECK', 'REVISIT DATE 1:', 'Date Cancelled')),
    rankRead(RANK_T.qa, { projects: RANK_QF.projects }, after('LAST PHOTO AT', 'SOURCE', 'PROJECT')),
    rankRead(RANK_T.lines, { partner: RANK_LF.partner }, after('PM SAYS', 'COUNTS', 'FIRST ANSWER (MOUNTAIN)', 'WHAT WE SAW'))]);
  const byId = (l) => 'RECORD_ID()="' + l + '"', qp = [...new Set([].concat(...cq.map((q) => q.projects || [])))];
  const more = qp.length ? await rankReadMany(RANK_T.projects, { partners: RANK_PF.partners }, qp, byId) : [];
  const touched = [...cp, ...more], stamp = async () => { if (mark) { const at = start.toISOString(), r = await airtablePATCH('/' + BASE + '/' + RANK_TABLE + '/' + mark.id, { [RF.at]: at }); if (r.ok) mark.at = at; } };
  if (!ci.length && !touched.length && !cl.length) return stamp();
  const V = (x) => (x == null ? '' : typeof x === 'object' && !Array.isArray(x) ? x.name || '' : String(x)).trim();
  const inst = (await rankRead(INSTALLERS_TABLE, RANK_IF)).map((i) => ({ id: i.id, name: V(i.name), status: V(i.status), alias: V(i.alias), insured: V(i.insured).slice(0, 10), tax: !['', 'NOT A TAX FORM', 'UNREADABLE'].includes(V(i.form)) || !!i.t1 || !!i.t2, bank: !!i.bank, agreement: !!i.agreement, basic: !!i.basic }));
  const info = new Map(inst.map((i) => [i.id, i])), keys = new Set([...ci.map((x) => rankKey(V(x.name))), ...[].concat(...touched.map((p) => (p.partners || []).map((id) => rankKey((info.get(id) || {}).name)))), ...cl.map((l) => rankKey(V(l.partner)))]);
  keys.delete(''); if (keys.size > 25) { console.warn('missionRank: ' + keys.size + ' companies changed, the daily run takes them'); return stamp(); }
  const names = [...new Set(inst.filter((i) => keys.has(rankKey(i.name))).map((i) => i.name))]; if (!names.length) return stamp();
  const projects = (await rankReadMany(RANK_T.projects, RANK_PF, names, (n) => 'FIND("' + n.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '",{INSTALLER(S)}&"")')).filter((p, i, a) => a.findIndex((x) => x.id === p.id) === i);
  const agc = projects.map((p) => V(p.agc)).filter(Boolean), isAgc = (n) => '{AGC #}="' + n + '"', qaIds = [...new Set([].concat(...projects.map((p) => p.qa || [])))], today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' });
  const [journal, lines, qa, fresh] = await Promise.all([
    agc.length ? rankReadMany(RANK_T.journal, RANK_JF, agc, isAgc) : [], agc.length ? rankReadMany(RANK_T.lines, RANK_LF, agc, isAgc) : [], qaIds.length ? rankReadMany(RANK_T.qa, RANK_QF, qaIds, byId) : [],
    rankRead(RANK_T.projects, { agc: RANK_PF.agc }, "IS_AFTER(LAST_MODIFIED_TIME({INSTALLER STATUS}),DATEADD(NOW(),-12,'hours'))")]);
  const isFresh = new Set(fresh.map((x) => x.id));
  const out = rankScores({ today, inst, qa: qa.map((q) => ({ source: V(q.source), at: q.at, projects: q.projects || [] })), journal: journal.map((j) => ({ agc: V(j.agc), day: V(j.day).slice(0, 10), changes: V(j.changes) })), lines: lines.map((l) => { const o = {}; for (const k in RANK_LF) o[k] = V(l[k]); return o; }),
    projects: projects.map((p) => ({ id: p.id, agc: V(p.agc), title: V(p.title), status: V(p.status), inst: V(p.inst), day: V(p.day).slice(0, 10), testDay: V(p.testDay), test: !!p.test, inv: V(p.inv), revisit: V(p.revisit), fresh: isFresh.has(p.id), partners: (p.partners || []).map((id) => ({ id, name: (info.get(id) || {}).name || '' })) })) }).filter((o) => keys.has(o.k) && o.ids.some((i) => (info.get(i) || {}).alias));
  const now = new Date().toISOString();
  for (const o of out) {   // the partner's line in MISSION RANK, written only when something is different
    const mine = rows.filter((r) => !r.test && r.ids.some((i) => o.ids.includes(i))), row = mine.find((r) => r.name === o.name) || mine[0];
    if (!row) continue;   // a brand new partner gets his line and his alias from the daily run
    if (row.score === o.score && row.jobs === o.jobs && JSON.stringify(row.parts) === JSON.stringify(o.parts)) continue;
    const r = await airtablePATCH('/' + BASE + '/' + RANK_TABLE + '/' + row.id, { [RF.score]: o.score, [RF.jobs]: o.jobs, [RF.parts]: JSON.stringify(o.parts), [RF.ids]: o.ids.join('\n'), [RF.at]: now, ...(row.score === o.score ? {} : { [RF.since]: today }) });
    if (r.ok) Object.assign(row, { score: o.score, jobs: o.jobs, parts: o.parts, ids: o.ids, at: now, since: row.score === o.score ? row.since : today }); else console.warn('missionRank write', r.status);
  }
  return stamp();
}
// Jan 1 2027 (Chris: the tile takes too long): an ordinary look does not wait for it any more, the page looks again every minute and has it then. Only
// right after an action (now=1) the answer waits. If a look was cut off half way (no end after 30 seconds), the next one starts again and waits for it.
async function rankSoon(wait) {
  const stuck = rankLook.run && Date.now() - rankLook.began > 30e3;
  if (stuck) console.warn('missionRank: the last look was cut off, this one waits');
  if (stuck || (!rankLook.run && Date.now() - rankLook.at > 20e3)) {
    const me = { at: 0, run: null, began: Date.now() }; rankLook = me;
    me.run = rankFresh().catch((e) => console.error('missionRank fresh', e)).then(() => { if (rankLook === me) rankLook = { at: Date.now(), run: null, began: 0 }; });
  }
  if (rankLook.run && (wait || stuck)) await Promise.race([rankLook.run, new Promise((ok) => setTimeout(ok, 6000))]);   // never keeps the page waiting: the next look has it
}
// GET /_functions/missionRank   (?case=high|low|new works for Test Testerson only)
export async function get_missionRank(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    if (!RANK_ON.has(inst.id)) return okJson({ on: false }, request);
    const now = String((request.query && request.query.now) || '') === '1';
    await rankSoon(now);
    const { rows, people } = await rankLoad(false, now ? 60 * 1000 : 10 * 60 * 1000);   // the saved list at once, never older than 10 minutes
    // a partner who was invited today has no line yet (the scores run once a day): he starts at 0
    const me = rankMine(rows, inst, String((request.query && request.query.case) || '')) || (RANK_TESTER.has(inst.id) ? null : { id: '', alias: '', off: false, score: 0, since: '9999', jobs: 0, ids: [inst.id], test: '', parts: Array.from({ length: 14 }, (_, i) => (i < 5 ? 0 : null)) });
    if (!me) return okJson({ on: false }, request);
    const alias = (people.get(inst.id) || {}).alias || me.alias;
    const board = rows.filter((r) => r.score >= RANK_MIN && (r === me ? !me.off : !r.test && !r.off && r.alias))
      .sort((a, b) => b.score - a.score || b.jobs - a.jobs || (a.since < b.since ? -1 : a.since > b.since ? 1 : 0) || (a.alias < b.alias ? -1 : 1));
    const top = board.slice(0, RANK_TOP), need = top.length < RANK_TOP ? RANK_MIN : top[RANK_TOP - 1].score + 0.1;
    return okJson({ on: true, test: RANK_TESTER.has(inst.id) ? me.test : '', me: { alias, name: rankName(inst), score: me.score, jobs: me.jobs, parts: me.parts },
      board: top.map((r) => (r === me ? [alias, r.score, 1] : [r.alias, r.score])), need: Math.round(need * 10) / 10 }, request);
  } catch (e) { console.error('missionRank', e); return serverErrorJson(null, request); }
}
// ─── ALIAS RULES (the same answer codes the page shows: m0 shape, mb not allowed, mp points to the partner, mt taken, mo free) ───
const rankNorm = (s) => String(s || '').replace(/\s/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[01345789$@]/g, (c) => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', 9: 'g', $: 's', '@': 'a' }[c]));
const RANK_NO = ['agc', 'alfred', 'groundcontrol', 'admin'];   // ours: refused anywhere in an alias
// Swear words and graphic words, the same two lists and the same rule as the page (partner-portal/index.html, NO_IN / NO_WORD / aBad). Change both together.
// RANK_NO_IN = refused anywhere in the alias, RANK_NO_WORD = refused as a word of its own, so Skill, Grape, Titan and Night Hawk stay fine.
const RANK_NO_IN = 'fuck fuk shit bitch cunt asshole arsehole dickhead pussy slut whore bastard wanker twat motherf penis vagina dildo porn blowjob handjob orgasm masturb nigg fagg retard nazi hitler holocaust swastik jihad terroris genocid pedoph paedo molest rapist raping murder slaughter killer behead dismember suicid homicid strangl merde putain salope salaud connard connasse tabarnak calisse encule enfoir batard violeur meurtr assassin egorg mierda pendejo cabron culero chinga gilipoll maricon violador asesin descuartiz'.split(' ');
const RANK_NO_WORD = 'kill kills killed killing rape raped rapes dead death die dying corpse gore bloody blood stab stabbed torture hang hanged shoot shooter bomb bomber gun sex sexy sexe sexo anal anus cock cocks dick dicks tit tits boob boobs cum ass arse piss crap damn hell satan isis hamas kkk heroin cocaine meth crack tuer tueur tueuse tue mort mourir cadavre sang viol violer nique niquer pute putes cul con cons conne bite couille couilles chier puta puto putas putos verga coger joder culo polla cono matar mata matador muerte muerto cadaver sangre violar sicario'.split(' ');
function rankBad(v) {
  const nm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[01345789$@]/g, (c) => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', 9: 'g', $: 's', '@': 'a' }[c]));
  const t = nm(v).split(/\s+/).filter(Boolean), n = t.join(''), one = (x) => x.replace(/(.)\1+/g, '$1'), dbl = (x) => /(.)\1/.test(x);
  const W = [...new Set([...t, n, ...String(v).toLowerCase().split(/\s+/).map((x) => nm(x.replace(/\d+$/, '')))])];
  return RANK_NO_IN.some((x) => n.includes(x) || (dbl(x) ? n.replace(/(.)\1{2,}/g, '$1$1') : one(n)).includes(x)) ||
    RANK_NO_WORD.some((x) => W.includes(x) || W.some((y) => y !== x && one(y) === x && !dbl(x)));
}
const RANK_GENERIC = ['signs', 'sign', 'graphics', 'graphic', 'wraps', 'wrap', 'install', 'installs', 'installation', 'installations', 'inc', 'ltd', 'llc', 'corp', 'company', 'the', 'and', 'com', 'net', 'org', 'www', 'gmail', 'hotmail', 'outlook', 'yahoo', 'icloud', 'live', 'info', 'sales', 'office', 'contact', 'services', 'street', 'avenue', 'road', 'unit', 'suite', 'north', 'south', 'east', 'west', 'canada', 'usa', 'united', 'states'];
function rankOwnWords(inst) {
  const f = (inst && inst.fields) || {}, out = new Set();
  for (const k of [RANK_ME.first, RANK_ME.last, RANK_ME.company, ...RANK_ME.rest]) {
    const p = String(Array.isArray(f[k]) ? f[k].join(' ') : (f[k] || '')).split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(rankNorm);
    [p.slice(0, 2).join(''), ...(k === RANK_ME.company ? [p.join('')] : []), ...p].forEach((x) => { if (x.length > 2 && RANK_GENERIC.indexOf(x) < 0) out.add(x); });
  }
  return [...out];
}
function rankJudge(alias, inst, people) {
  if (!/^(?=.{3,14}$)[\p{L}\p{N}]+( [\p{L}\p{N}]+)*$/u.test(alias)) return 'm0';
  const n = rankNorm(alias);
  if (RANK_NO.some((w) => n.includes(w) || n.replace(/(.)\1+/g, '$1').includes(w)) || rankBad(alias)) return 'mb';
  if (/\d{4}/.test(alias.replace(/\s/g, '')) || rankOwnWords(inst).some((x) => x === n || (x.length > 3 && n.includes(x)) || (n.length > 4 && x.includes(n)))) return 'mp';
  const own = (people.get(inst.id) || {}).alias || '';   // the same alias on a record = the same company
  for (const x of people.values()) if (x.alias && x.alias !== own && rankNorm(x.alias) === n) return 'mt';
  return 'mo';
}
const RANK_A = 'Nebula Eclipse Vega Quasar Orion Saturn Aurora Orbit Equinox Star Astro Stellar Galaxy Pulsar Phobos Europa Gravity Meteor Rocket Halley Lunar Solar Photon Zenith Mars Venus Luna Titan Comet Pluto Neptune Apollo Polaris Nova Sirius Mercury Rigel Jupiter Callisto Cosmic'.split(' ');
const RANK_B = 'Heron Rover Moose Bolt Eagle Tiger Hawk Lynx Pilot Wave Hopper Ranger Bison Falcon Drifter Storm Surfer Dancer Voyager Seeker Rider Flyer Lander Fox Beacon Raven Runner Koala Blaze Owl Echo Scout Gecko Cobra Flash Badger Spark Otter Racer Puma Bear Glider Wolf Panda'.split(' ');
function rankSuggest(inst, people) {
  for (let i = 0; i < 2000; i++) {
    const v = RANK_A[Math.floor(Math.random() * RANK_A.length)] + ' ' + RANK_B[Math.floor(Math.random() * RANK_B.length)] + (i > 300 ? Math.floor(Math.random() * 90 + 10) : '');
    if (rankJudge(v, inst, people) === 'mo') return v;
  }
  return '';
}
// POST /_functions/missionRankAlias   body: { mode: 'check' | 'suggest' | 'save', alias, case }
export async function post_missionRankAlias(request) {
  try {
    const inst = await signedIn(request);
    if (!inst) return authJson(request);
    if (!RANK_ON.has(inst.id)) return forbiddenJson(request);
    const b = (await request.body.json()) || {};
    if (b.mode === 'save' && inst.__staff) return staffJson(request);
    const { people } = await rankLoad(b.mode === 'save');
    if (b.mode === 'suggest') { const s = rankSuggest(inst, people); return okJson({ code: s ? 'mo' : 'mt', alias: s }, request); }
    const alias = String(b.alias || '').trim().slice(0, 40), code = rankJudge(alias, inst, people);
    if (b.mode !== 'save' || code !== 'mo') return okJson({ code }, request);
    // every contact record of this company carries the same alias: they all get the new one
    const own = (people.get(inst.id) || {}).alias || '', ids = [inst.id, ...[...people].filter(([id, x]) => own && x.alias === own && id !== inst.id).map(([id]) => id)];
    for (const id of ids) {
      const r = await airtablePATCH('/' + BASE + '/' + INSTALLERS_TABLE + '/' + id, { [RANK_ALIAS_F]: alias });
      if (!r.ok) { console.warn('missionRankAlias airtable error', r.status); rankCache.at = 0; return serverErrorJson('airtable write failed', request); }
      if (people.has(id)) people.get(id).alias = alias; else people.set(id, { alias, off: false });
    }
    rankCache.at = 0; rankGen++; rankReading = null;
    return okJson({ code: 'mo', alias }, request);
  } catch (e) { console.error('missionRankAlias', e); return serverErrorJson(null, request); }
}
