// ─────────────────────────────────────────────────────────────────────────
//  backend/clientFlowApi.js — CLIENT FLOW data (the client portal, vendor portal twin)
//  Dec 18 2026, desk 4.4 Archibald.
//
//  One endpoint, wired in backend/http-functions.js with three lines:
//      import { clientFlowPreflight, clientFlowHandle } from 'backend/clientFlowApi';
//      export function options_clientFlow(request) { return clientFlowPreflight(request); }
//      export function post_clientFlow(request) { return clientFlowHandle(request); }
//  Phones (Dec 22 2026, P1): one more line serves the whole Client Flow as a page, like the partner portal's partnerPortal:
//      export function get_clientFlowPage(request) { return clientFlowPage(request); }   (import clientFlowPage too)
//  The page sends   POST /_functions/clientFlow   { action, ... }   with   Authorization: Bearer <token>.
//
//  WHO the client is comes from the session token (backend/clientFlowSession.js), never from the request.
//  WHAT a client sees: only the fields named in the allow-lists below. Anything else on AGC PROJECTS,
//  AGC CLIENTS, INSTALLATION ITEMS or 💰 A/R stays on the server: never internal notes, installer names or
//  contacts, installer pricing / budgets, AGC margins, ratings or people profiles, credit limits, passwords.
//  Which projects (Chris, Dec 18 2026): where the contact is the CLIENT + where they are copied
//  (RELATED CLIENT CONTACT(s)), all in one list. No filter by person, no colleagues, no whole-company view (Chris, Jan 1 2027, relay
//  recMeoDj9YKeHSaPQ). Test projects and the hands-off projects (17329, 17334, 19043, 19072) never show.
// ─────────────────────────────────────────────────────────────────────────
import { response } from 'wix-http-functions';
import { getSecret } from 'wix-secrets-backend';
import { fetch } from 'wix-fetch';
import crypto from 'crypto';
import { clientFlowLookup, clientFlowLogin, clientFlowCheckTemp, clientFlowSendTemp, clientFlowCreatePassword, clientFlowForgotPassword, clientFlowInit, clientFlowOpen, clientFlowLogout } from 'backend/clientFlow.web';
import { creditInit, creditSubmit } from 'backend/creditApp.web';   // the credit application's own backend (Archibald), the same one the standalone page uses
import { sessionClient, clientProjectIds, airtable, BASE, CLIENTS, IF, isRecId, HANDS_OFF } from 'backend/clientFlowSession';

const PROJECTS = 'tblziZ2NmNH2m3HfJ', ITEMS = 'tblhu16nLPnZm4VaD', STORES = 'tblmO5352IqyYu7Pd', CLOSEOUTS = 'tblHPffa25hrjdf03', AR = 'tblINZSYWi3Sbc5Gw';
const TEST_CONTACTS = ['reckgKTMZzDhuCFKN'];   // Test Testerson's Signs & Graphics: sees all of its projects, for end-to-end tests
const HANDS_OFF_IDS = new Set(['recLQXSTZshZiSTkf', 'recQMIMQCdHZTQuQw', 'rec2Rb4zGnPjsqk0D', 'recqnnavmbIOU8K8Y']);
const PAY_URL = 'https://www.americangraphiccontractors.com/?pay';   // Chris, Dec 18 2026: Pay opens the homepage payment pop-up

// ─── CORS (same addresses as the partner portal) ─────────────────────────────
const ALLOWED_ORIGINS = ['https://christo2345.github.io', 'https://www.americangraphiccontractors.com', 'https://americangraphiccontractors.com',
  'https://www-americangraphiccontractors-com.filesusr.com', 'https://americangraphiccontractors-com.filesusr.com',
  'https://portal.americangraphiccontractors.com', 'https://agc-portal-etm.pages.dev'];
function cors(request) {
  const h = (request && request.headers) || {}, origin = String(h.origin || h.Origin || '');
  return { 'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[1], 'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Max-Age': '600', 'Vary': 'Origin', 'Content-Type': 'application/json' };
}
const out = (request, status, body) => response({ status, headers: cors(request), body });
export function clientFlowPreflight(request) { return response({ status: 204, headers: cors(request) }); }

// Saved-but-unpublished code (/_functions-dev) answers only while DEV_OPEN_UNTIL is in the future (set in the SAVED copy while testing).
const DEV_OPEN_UNTIL = '';
function devBlocked(request) {
  const u = String((request && request.baseUrl) || '') + ' ' + String((request && request.url) || '');
  return /\/_functions-dev(\/|\b)/.test(u) && !(DEV_OPEN_UNTIL && Date.now() < Date.parse(DEV_OPEN_UNTIL));
}

// ─── ALLOW-LISTS ─────────────────────────────────────────────────────────────
// AGC PROJECTS fields a client may read (names). Money fields go only through pricingOf() / statement.
const PROJECT_READ = ['PROJECT NAME:', 'AGC #', 'PROJECT STATUS', 'INSTALLER STATUS', 'DATE SCHEDULED:', 'DATE & TIME SCHEDULED', 'DUE DATE:', '📅 DATE STATUS',
  'STORE NAME(s)', 'STORE NAME(s) & ADDRESS(es)', 'ADDRESS: (from STORE NAME(s) & ADDRESS(es))', 'PROJECT SCOPE:', 'GRAPHIC LOCATION', 'ONSITE CONTACT', 'NOTES FOR THE CLIENT', 'CLIENT UPDATES',
  'LAYOUTS & PLANS', 'DATA SHEET', '📐 SITE SURVEY PDF', 'AGC ESTIMATE', 'AGC INVOICE', '📒 QBO INVOICE PDF (A/R)', 'INSTALLATION PHOTOS',
  'SHIPPING CO.', 'SHIPPING TO:', 'SHIPPING ADDRESS:', 'TRACKING NUMBER', 'DATE SHIPPED', 'Number of PKGS', '📦 TRACKING BY STORE', '📦 SHIPMENT STATUS',
  'SHIPMENT CONDITION', 'SHIPMENT NOTES', 'SHIPMENT PHOTOS', 'INSTALLATION ITEMS', 'Related Project(s)', 'AGC PROJECT MANAGER:', 'PM Direct'];
const PRICING_SRC = ['TOTAL COST', 'TOTAL LIFT RETAIL', 'PROJECT CURRENCY', 'DATE ESTIMATED:', '🧾 ESTIMATE LINK', 'DATE APPROVED', 'PO Received', 'CLIENT PO',
  'DATE INVOICED:', '📒 QBO INVOICE #', '📒 QBO DUE DATE', '📒 QBO TOTAL', '📒 QBO STATUS', 'DAYS OVERDUE', 'DATE PAID',
  'PRODUCT / SERVICE 1', 'PRODUCT / SERVICE 2', 'PRODUCT / SERVICE 3', 'PRODUCT / SERVICE 4', 'PRODUCT / SERVICE 5', 'PRICE 1', 'PRICE 2', 'PRICE 3', 'PRICE 4', 'PRICE 5'];
const GATE_SRC = ['TEST - DO NOT USE !!!!!!!!!!', 'CLIENT', 'RELATED CLIENT CONTACT(s)'];
// INSTALLATION ITEMS (Chris, Dec 17 2026: "it's got to be dynamic"): of these client-safe fields, each project shows the ones that have a value
// on at least one of its items. Never a price, cost, budget, hour, installer, internal note or AGC comment field.
const ITEM_SAFE = ['ITEM', 'ID#', 'ID', 'QTY:', 'SETS', 'WIDTH (INCHES)', 'HEIGHT (INCHES)', 'FT2', 'LOCATION', 'SPACE', 'ZONE', 'PAGE', 'PRIORITY DOOR',
  'Install location inside store?', 'ROOM ID', 'FLOOR', 'TYPE', 'OPTION', 'PART', 'WET / DRY APPLICATION', 'TV size', 'Mount', 'TV orientation', 'Install Height',
  'STATUS', 'INSTALL DATE', 'REVISIT DATE 1', 'REVISIT DATE 2', 'REVISIT DATE 3', 'TRACKING INFO', '🏪 STORES & LOCATIONS 2', 'IMAGE'];
const ITEM_GATE = ['DOUBLE CHECKED?', 'LINKED PROJECT'];   // shown only once the PM confirmed the item (DOUBLE CHECKED?)
// AGC CLIENTS fields the client reads (My Account) and may change.
const ME_READ = ['BUSINESS', 'NAME', 'LAST NAME', 'ROLE', 'EMAIL ADDRESS', 'Phone', 'EXT:', 'Mobile / Direct', 'ADDRESS:', 'Website', 'LOGO', 'SALUTATION',
  'Completed Client Form', 'Payment type', 'ADDITIONALLY INSURED DOCUMENT', 'Company Listed as ADDITIONALLY INSURED', 'LINKED COMPANY', '✉️ EMAIL CHANGE PENDING'];
const AR_READ = ['TERMS:', 'PAYMENT TYPE', 'CLIENT PAYMENT OPTIONS', '💳 CREDIT APP STATUS'];   // never CREDIT LIMIT or the credit app answers

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const S = (v) => (v == null ? '' : String(v)).trim();
const sel = (v) => S(v && typeof v === 'object' && !Array.isArray(v) ? v.name : Array.isArray(v) ? (v[0] && (v[0].name || v[0])) : v);
const ids = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string' && isRecId(x)) : []);
const qs = (names) => names.map((n) => 'fields%5B%5D=' + encodeURIComponent(n)).join('&');
async function byIds(table, recIds, names) {
  const chunks = [], got = [];
  for (let i = 0; i < recIds.length; i += 50) chunks.push(recIds.slice(i, i + 50));
  const one = async (n) => {
    const f = 'OR(' + chunks[n].map((id) => `RECORD_ID()="${id}"`).join(',') + ')'; let offset = ''; got[n] = [];
    do {
      const r = await airtable(`${BASE}/${table}?${qs(names)}&filterByFormula=${encodeURIComponent(f)}${offset ? '&offset=' + offset : ''}`);
      got[n].push(...(r.records || [])); offset = r.offset || '';
    } while (offset);
  };
  // two at a time (Jan 1 2027): a client with 600 projects took 13 calls one after the other. Never more: Airtable allows 5 a second for the whole base.
  let next = 0; const lane = async () => { while (next < chunks.length) await one(next++); };
  await Promise.all([lane(), lane()]);
  return got.flat();
}
const pick = (fields, names) => { const o = {}; for (const n of names) if (fields && Object.prototype.hasOwnProperty.call(fields, n)) o[n] = fields[n]; return o; };
const att = (v) => (Array.isArray(v) ? v.filter((a) => a && a.url).map((a) => ({ url: a.url, filename: S(a.filename), type: S(a.type), size: a.size || 0, thumb: a.thumbnails && a.thumbnails.large ? a.thumbnails.large.url : '' })) : []);

// Visibility (kept from the 0.14.31 client portal): test projects, NEW PROJECT and unpriced MASTER PROJECTs never show; hands-off never.
function visible(client, rec) {
  const f = rec.fields || {}, st = sel(f['PROJECT STATUS']);
  const agc = S(Array.isArray(f['AGC #']) ? f['AGC #'][0] : f['AGC #']).replace(/\D/g, '') || ((S(f['PROJECT NAME:']).match(/^\s*(\d{5})\b/) || [])[1] || '');
  if (HANDS_OFF_IDS.has(rec.id) || HANDS_OFF.includes(agc)) return false;
  const mine = ids(f['CLIENT']).includes(client.id) || ids(f['RELATED CLIENT CONTACT(s)']).includes(client.id);
  if (!mine) return false;
  if (TEST_CONTACTS.includes(client.id)) return true;
  if (f['TEST - DO NOT USE !!!!!!!!!!'] === true || /TEST PROJECT/i.test(st) || /NEW PROJECT/i.test(st)) return false;
  if (/MASTER PROJECT/i.test(st)) return Number(f['TOTAL COST']) > 0;
  return true;
}

// Client wording: never the raw internal status. Delayed = 'Delayed' + the new date, never the reason (Chris, decision 7).
const UNSCHEDULED = /AWAITING APPROVAL|NEW PROJECT|READY FOR ESTIMATE|NEED TO SCHEDULE|PLACE ?HOLDER|DEPOSIT REQUIRED/i;
const ACTIONS = [
  { test: /DEPOSIT REQUIRED/i, label: 'Deposit required', severity: 'high' },
  { test: /AWAITING APPROVAL/i, label: 'Approval needed', severity: 'high' },
  { test: /NEED (REVISED )?PO|AWAITING PO/i, label: 'Purchase order needed', severity: 'normal' },
  { test: /AWAITING RESPONSE/i, label: 'Response needed', severity: 'normal' }
];
const RANK = { TBD: 0, CONFIRMED: 1, SCHEDULED: 2, 'IN PROGRESS': 3, 'AWAITING PHOTOS': 4, COMPLETE: 5 };
const todayToronto = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
function progressOf(f) {
  const inst = sel(f['INSTALLER STATUS']).toUpperCase(), proj = sel(f['PROJECT STATUS']).toUpperCase(), date = S(f['DATE SCHEDULED:']).slice(0, 10);
  let s;
  if (/ISSUE/.test(inst)) s = 'ISSUES';
  else if (/PHOTOS/.test(inst)) s = 'AWAITING PHOTOS';
  else if (/INVOICE|PAID|NO CHARGE/.test(inst)) s = 'COMPLETE';
  else if (/WORK IN PROGRESS/.test(inst)) s = 'IN PROGRESS';
  else if (/CONFIRMED/.test(inst)) s = !date ? 'CONFIRMED' : (date > todayToronto() ? 'SCHEDULED' : 'IN PROGRESS');
  else s = 'TBD';
  if (s === 'ISSUES' || /CHALLANGE|CHALLENGE/.test(proj)) return 'ISSUES';
  const below = (t) => RANK[s] < RANK[t];
  if (/PROJECT COMPLETE|INVOICE SENT|INVOICE PAID|COMPLETE AWAITING PO|PENDING CHARGES|AWAI?TI?NG FINAL COSTS/.test(proj) && below('AWAITING PHOTOS')) return 'COMPLETE';
  if (/MISSING PHOTOS/.test(proj) && below('AWAITING PHOTOS')) return 'AWAITING PHOTOS';
  if (/IN PROGRESS/.test(proj) && below('IN PROGRESS')) return 'IN PROGRESS';
  return s;
}
function clientStatus(f) {
  const st = sel(f['PROJECT STATUS']);
  if (/CANCELLED/i.test(st)) return 'Cancelled';
  if (/DELAYED/i.test(st)) return 'Delayed';
  const p = progressOf(f);
  return p === 'COMPLETE' ? 'Complete' : p === 'IN PROGRESS' || p === 'AWAITING PHOTOS' ? 'In Progress' : p === 'SCHEDULED' || p === 'CONFIRMED' ? 'Scheduled' : p === 'ISSUES' ? 'In Progress' : 'Pending';
}
function actionOf(f) { const st = sel(f['PROJECT STATUS']); const a = ACTIONS.find((r) => r.test.test(st)); return a ? { label: a.label, severity: a.severity } : null; }
const PROGRESS_WORD = { TBD: 'Being planned', CONFIRMED: 'Crew assigned', SCHEDULED: 'Scheduled', 'IN PROGRESS': 'In progress', 'AWAITING PHOTOS': 'Wrapping up', ISSUES: 'In progress', COMPLETE: 'Complete' };

// Money: the client's own price only (PRICE 1 to 5 + lift = TOTAL COST), with its currency code (decision 6). No tax line (AGC charges none).
function currencyOf(f) { const c = S(Array.isArray(f['PROJECT CURRENCY']) ? f['PROJECT CURRENCY'][0] : f['PROJECT CURRENCY']).toUpperCase(); return /^(CAD|USD)$/.test(c) ? c : ''; }
function pricingOf(f, serviceNames) {
  const lines = [];
  for (let i = 1; i <= 5; i++) {
    const amt = Number(f['PRICE ' + i]) || 0, svc = ids(f['PRODUCT / SERVICE ' + i]).map((id) => serviceNames[id] || '').filter(Boolean).join(' + ');
    if (amt || svc) lines.push({ name: svc || 'Service ' + i, amount: amt });
  }
  const lift = Number(f['TOTAL LIFT RETAIL']) || 0;
  if (lift) lines.push({ name: 'Lift / equipment', amount: lift });
  const qStatus = sel(f['📒 QBO STATUS']);
  return {
    currency: currencyOf(f), total: Number(f['TOTAL COST']) || 0, lines,
    estimated: S(f['DATE ESTIMATED:']), estimateLink: S(f['🧾 ESTIMATE LINK']), approved: S(f['DATE APPROVED']), poReceived: f['PO Received'] === true,
    po: Array.isArray(f['CLIENT PO']) ? f['CLIENT PO'].map(S).filter(Boolean) : [],
    invoiced: S(f['DATE INVOICED:']), invoiceNumber: S(f['📒 QBO INVOICE #']), due: S(f['📒 QBO DUE DATE']), invoiceTotal: Number(f['📒 QBO TOTAL']) || 0,
    paid: S(f['DATE PAID']) || (/^\W*PAID$/.test(qStatus) ? 'paid' : ''),
    overdueDays: Math.max(0, Number(f['DAYS OVERDUE']) || 0), invoiceStatus: qStatus.replace(/^[^A-Za-z]+/, ''), payUrl: PAY_URL
  };
}
async function serviceNamesFor(recs) {
  const want = [...new Set(recs.flatMap((r) => [1, 2, 3, 4, 5].flatMap((i) => ids((r.fields || {})['PRODUCT / SERVICE ' + i]))))];
  if (!want.length) return {};
  const rs = await byIds('tblIA61JoHA5owTg2', want, ['SERVICE TYPE']);
  const m = {}; for (const r of rs) m[r.id] = S(r.fields && r.fields['SERVICE TYPE']); return m;
}

// The project as a client sees it (allow-listed fields + client wording + pricing).
function cleanProject(rec, serviceNames) {
  const f = rec.fields || {}, o = pick(f, PROJECT_READ);
  o['PROJECT STATUS'] = clientStatus(f); delete o['INSTALLER STATUS'];
  o['PROGRESS'] = PROGRESS_WORD[progressOf(f)] || 'Being planned';
  o['ACTION REQUIRED'] = actionOf(f);
  if (UNSCHEDULED.test(sel(f['PROJECT STATUS']))) { delete o['DATE SCHEDULED:']; delete o['DATE & TIME SCHEDULED']; delete o['📅 DATE STATUS']; }
  for (const k of ['LAYOUTS & PLANS', '📐 SITE SURVEY PDF', 'AGC ESTIMATE', 'AGC INVOICE', '📒 QBO INVOICE PDF (A/R)', 'INSTALLATION PHOTOS', 'SHIPMENT PHOTOS']) if (o[k]) o[k] = att(o[k]);
  o['Related Project(s)'] = ids(f['Related Project(s)']);
  o['INSTALLATION ITEMS'] = ids(f['INSTALLATION ITEMS']).length > 0;   // has items (the confirmed list comes with the project)
  o['PRICING'] = pricingOf(f, serviceNames);
  return { id: rec.id, createdTime: rec.createdTime, fields: o };
}

// My Projects and My Statement ask at the same moment: the projects are read once and shared for 45 seconds, per client and per list of projects.
const RECS = new Map();
async function myProjectRecs(client) {
  const want = clientProjectIds(client);
  if (!want.length) return [];
  const key = client.id + '|' + crypto.createHash('sha256').update(want.join()).digest('hex'), hit = RECS.get(key);
  let job = hit && Date.now() - hit.at < 45000 ? hit.job : null;
  if (!job) {
    if (RECS.size > 100) RECS.clear();
    job = byIds(PROJECTS, want, [...new Set([...PROJECT_READ, ...PRICING_SRC, ...GATE_SRC])]);
    RECS.set(key, { at: Date.now(), job }); job.catch(() => RECS.delete(key));
  }
  return (await job).filter((r) => visible(client, r));
}

const INSTALLER_ADDR = 'ADDRESS (from INSTALLER(S)) 2';
function areaOf(v) {
  const a = S(Array.isArray(v) ? v[0] : v); if (!a) return '';
  const parts = a.split(',').map((x) => x.trim()).filter(Boolean);
  if (parts.length < 3) return '';
  return parts.slice(1).map((x) => x.replace(/\b[A-Z]\d[A-Z]\s?\d[A-Z]\d\b/i, '').replace(/\b\d{5}(-\d{4})?\b/, '').trim()).filter(Boolean).join(', ');
}
// Shipping the client adds or corrects (review #1 item 6): carrier, tracking, date shipped, packages, and a note added under AGC's own notes.
const CARRIERS = ['FEDEX', 'PUROLATOR', 'UPS', 'LOOMIS', 'FREIGHT', 'LOCAL COURIER', 'N/A'];
async function aShipping(client, projectId, b) {
  if (!isRecId(projectId) || HANDS_OFF_IDS.has(projectId) || !clientProjectIds(client).includes(projectId)) return null;
  const recs = await byIds(PROJECTS, [projectId], [...new Set([...GATE_SRC, 'PROJECT STATUS', 'AGC #', 'PROJECT NAME:', 'TOTAL COST', 'SHIPMENT NOTES'])]);
  const rec = recs[0];
  if (!rec || !visible(client, rec)) return null;
  const f = {};
  const carrier = S(b.carrier).toUpperCase().trim(), tracking = S(b.tracking).trim().slice(0, 300), shipped = S(b.shipped).trim(), pkgs = S(b.pkgs).trim(), note = S(b.note).trim().slice(0, 1000);
  if (carrier) { if (!CARRIERS.includes(carrier)) return { error: 'Please pick a carrier from the list.' }; f['SHIPPING CO.'] = carrier; }
  if (tracking) f['TRACKING NUMBER'] = tracking.replace(/[\\*_`<>]/g, '');
  if (shipped) { if (!/^\d{4}-\d{2}-\d{2}$/.test(shipped)) return { error: 'Please pick the date it shipped.' }; f['DATE SHIPPED'] = shipped; }
  if (pkgs) { const n = parseInt(pkgs, 10); if (!(n >= 0 && n <= 999)) return { error: 'Packages must be a number.' }; f['Number of PKGS'] = n; }
  if (note) { const old = S((rec.fields || {})['SHIPMENT NOTES']).trim(); f['SHIPMENT NOTES'] = (old ? old + '\n' : '') + 'From the client (' + new Date().toISOString().slice(0, 10) + '): ' + note; }
  if (!Object.keys(f).length) return { error: 'Nothing to save.' };
  await airtable(`${BASE}/${PROJECTS}/${projectId}`, { method: 'PATCH', body: { fields: f } });
  RECS.clear();
  return { ok: true, saved: Object.keys(f) };
}

// ─── ACTIONS ─────────────────────────────────────────────────────────────────
async function aMe(client) {
  const recs = await byIds(CLIENTS, [client.id], ME_READ);
  const f = (recs[0] && recs[0].fields) || {}, me = pick(f, ME_READ);
  if (me.LOGO) me.LOGO = att(me.LOGO);
  if (me['ADDITIONALLY INSURED DOCUMENT']) me['ADDITIONALLY INSURED DOCUMENT'] = att(me['ADDITIONALLY INSURED DOCUMENT']);
  const company = ids(f['LINKED COMPANY'])[0]; delete me['LINKED COMPANY'];
  let ar = {};
  if (company) { const a = await byIds(AR, [company], AR_READ); ar = pick((a[0] && a[0].fields) || {}, AR_READ); }
  if (ar['💳 CREDIT APP STATUS']) ar['💳 CREDIT APP STATUS'] = sel(ar['💳 CREDIT APP STATUS']);
  const greet = S(f['SALUTATION']) || S(f['NAME']);
  return { me, company: ar, greeting: greet, payUrl: PAY_URL };
}

// MY DETAILS (0.5.0): a client changes their own name, phones, website and address. Nothing else, and only on their own record.
const ME_EDIT = { 'NAME': 60, 'LAST NAME': 60, 'Phone': 40, 'EXT:': 6, 'Mobile / Direct': 40, 'Website': 200, 'ADDRESS:': 300 }, ME_MUST = ['NAME', 'LAST NAME', 'Phone', 'ADDRESS:'];
async function aSaveMe(client, b) {
  const inn = (b && b.fields && typeof b.fields === 'object' && !Array.isArray(b.fields)) ? b.fields : {}, f = {};
  for (const k of Object.keys(inn)) {
    if (!Object.prototype.hasOwnProperty.call(ME_EDIT, k)) return { error: 'That could not be saved. Please try again.' };
    const v = S(inn[k]).replace(/[\u0000-\u001f<>]/g, ' ').trim();
    if (v.length > ME_EDIT[k]) return { error: 'That could not be saved. Please try again.' };
    if (!v && ME_MUST.includes(k)) return { error: 'This one can’t be empty.' };
    if ((k === 'Phone' || k === 'Mobile / Direct') && v && v.replace(/\D/g, '').length < 10) return { error: 'Please enter the full phone number.' };
    if (k === 'EXT:') { if (v && !/^\d{1,6}$/.test(v)) return { error: 'The extension is a number.' }; f[k] = v ? Number(v) : null; } else f[k] = v;
  }
  if (!Object.keys(f).length) return { error: 'That could not be saved. Please try again.' };
  await airtable(`${BASE}/${CLIENTS}/${client.id}`, { method: 'PATCH', body: { fields: f } });
  return { ok: true };
}

async function aProjects(client) {
  const recs = await myProjectRecs(client);
  const names = await serviceNamesFor(recs);
  return { projects: recs.map((r) => cleanProject(r, names)).sort((a, b) => S(b.fields['AGC #']).localeCompare(S(a.fields['AGC #']))) };
}

async function aProject(client, projectId) {
  if (!isRecId(projectId) || HANDS_OFF_IDS.has(projectId)) return null;
  if (!clientProjectIds(client).includes(projectId)) return null;
  const recs = await byIds(PROJECTS, [projectId], [...new Set([...PROJECT_READ, ...PRICING_SRC, ...GATE_SRC, 'TEST - DO NOT USE !!!!!!!!!!', INSTALLER_ADDR])]);
  const rec = recs[0];
  if (!rec || !visible(client, rec)) return null;
  const names = await serviceNamesFor([rec]);
  const p = cleanProject(rec, names);
  // Installation items: confirmed ones only, dynamic columns (fields with a value on at least one item), never prices.
  const itemIds = ids((rec.fields || {})['INSTALLATION ITEMS']);
  let items = [], columns = [];
  if (itemIds.length) {
    const its = (await byIds(ITEMS, itemIds, [...ITEM_SAFE, ...ITEM_GATE])).filter((r) => (r.fields || {})['DOUBLE CHECKED?'] === true && ids((r.fields || {})['LINKED PROJECT']).includes(projectId));
    columns = ITEM_SAFE.filter((n) => its.some((r) => { const v = (r.fields || {})[n]; return v != null && v !== '' && !(Array.isArray(v) && !v.length); }));
    items = its.map((r) => { const o = {}; for (const n of columns) { const v = (r.fields || {})[n]; o[n] = n === 'IMAGE' ? att(v) : (v && typeof v === 'object' && !Array.isArray(v) && v.name ? v.name : v); } return { id: r.id, fields: o }; });
  }
  // Finished-work photos: approved closeouts only.
  let photos = [];
  try {
    const f = `AND(FIND("${projectId}", ARRAYJOIN({RELATED PROJECT})), REGEX_MATCH({STATUS} & "", "(?i)approved"))`;
    const r = await airtable(`${BASE}/${CLOSEOUTS}?${qs(['RELATED PROJECT', 'STATUS', 'CLOSEOUT PHOTOS'])}&filterByFormula=${encodeURIComponent(f)}`);
    photos = (r.records || []).filter((c) => ids((c.fields || {})['RELATED PROJECT']).includes(projectId)).flatMap((c) => att((c.fields || {})['CLOSEOUT PHOTOS']));
  } catch (e) { console.warn('client flow photos', e && e.message); }
  // Stores: name, address, logo for the map and the cards (the installer pin is worked out elsewhere, city only, never a name).
  const storeIds = ids((rec.fields || {})['STORE NAME(s) & ADDRESS(es)']);
  const stores = storeIds.length ? (await byIds(STORES, storeIds, ['Store Name', 'ADDRESS:', 'LOGO'])).map((s) => ({ id: s.id, name: S((s.fields || {})['Store Name']), address: S((s.fields || {})['ADDRESS:']), logo: att((s.fields || {}).LOGO)[0] || null })) : [];
  // 0.2.1 (review #1 item 5): the installer's map pin is the town only (street and postcode dropped), never a name.
  const installerArea = areaOf((rec.fields || {})[INSTALLER_ADDR]);
  return { project: p, items, itemColumns: columns, photos, stores, installerArea };
}

// ─── INSTALL PHOTOS (Humphrey, Dec 31 2026, relay recGlKg9UUjZCAz9I) ─────────────────────────────────
// Chris: everything in the project's CLIENT PHOTOS folder shows, at once. Never the installer folder. The client never gets a Drive link: the page gets a sealed
// pass for ONE project of the signed-in client, and only the photo worker (client-portal/photos) can open it. Secret in Wix: CLIENT_PHOTOS_PASS (same as PASS_SECRET there).
// PHOTOS_LIVE = false: Test Testerson only. A master shows its own folders and those of its sub-projects this client may see.
const PHOTOS_LIVE = false, PHOTOS_URL = 'https://client-photos.agcflow.workers.dev';
const PH = { client: 'fldLVrk7fC847dXOc', installer: 'fld44KuWIqRkEqaN5' };
export function photoFolders(text) {   // '[Store](https://drive...)' or just the link, one per line. Airtable's rich text writes _ as \\_
  const o = [], re = /(?:\[([^\]]+)\]\()?<?https:\/\/drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\/([A-Za-z0-9_-]{15,})/g, t = S(text).replace(/\\([_\-*[\]()#.&])/g, '$1'); let m;
  while ((m = re.exec(t))) if (!o.some((x) => x.id === m[2])) o.push({ name: /^https?:/i.test(S(m[1])) ? '' : S(m[1]), id: m[2] });
  return o;
}
export const placeName = (title) => S(title).replace(/^\D{0,6}\d{5}\s*(?:\/\s*\(?\d{5}\)?|\(\d{5}\))?\s*\/?\s*/, '').replace(/^[-\s]+/, '') || S(title);
export function sealPass(data, secret) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', crypto.createHash('sha256').update(secret).digest(), iv);
  return Buffer.concat([iv, c.update(JSON.stringify(data), 'utf8'), c.final(), c.getAuthTag()]).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
async function aPhotos(client, projectId) {
  if (!isRecId(projectId) || HANDS_OFF_IDS.has(projectId)) return null;
  if (!clientProjectIds(client).includes(projectId)) return null;
  const names = [...new Set([...GATE_SRC, 'PROJECT STATUS', 'AGC #', 'PROJECT NAME:', 'TOTAL COST', 'STORE NAME(s)'])], rec = (await byIds(PROJECTS, [projectId], names))[0];
  if (!rec || !visible(client, rec)) return null;
  if (!PHOTOS_LIVE && !TEST_CONTACTS.includes(client.id)) return { off: true };
  const title = S(rec.fields['PROJECT NAME:']), agc = (title.match(/^\s*(\d{5})\b/) || [])[1] || '';
  let all = [rec];
  if (agc && /MASTER/i.test(title + ' ' + sel(rec.fields['PROJECT STATUS']))) {
    const f = `REGEX_MATCH({PROJECT NAME:} & "", "^\\\\s*\\\\d{5}\\\\s*(/|\\\\()\\\\s*\\\\(?${agc}\\\\b")`;
    let offset = '';
    do { const r = await airtable(`${BASE}/${PROJECTS}?${qs(names)}&filterByFormula=${encodeURIComponent(f)}${offset ? '&offset=' + offset : ''}`);
      all.push(...(r.records || []).filter((x) => x.id !== projectId && visible(client, x))); offset = r.offset || ''; } while (offset);
  }
  const links = {};
  for (let i = 0; i < all.length; i += 50) {
    const r = await airtable(`${BASE}/${PROJECTS}?returnFieldsByFieldId=true&fields%5B%5D=${PH.client}&fields%5B%5D=${PH.installer}&filterByFormula=${encodeURIComponent('OR(' + all.slice(i, i + 50).map((x) => `RECORD_ID()="${x.id}"`).join(',') + ')')}`);
    for (const x of r.records || []) links[x.id] = x.fields || {};
  }
  const never = new Set(Object.values(links).flatMap((f) => photoFolders(f[PH.installer]).map((x) => x.id))), stores = [], seen = new Set();
  for (const x of all) {
    const list = photoFolders((links[x.id] || {})[PH.client]).filter((d) => !never.has(d.id) && !seen.has(d.id)), place = [].concat(x.fields['STORE NAME(s)'] || []).map(S).filter(Boolean);
    list.forEach((d, i) => { seen.add(d.id); stores.push([d.name || (list.length === 1 && place.length === 1 ? place[0] : placeName(x.fields['PROJECT NAME:'])) + (list.length > 1 && !d.name ? ' ' + (i + 1) : ''), d.id]); });
  }
  if (!stores.length) return { none: true };
  return { url: PHOTOS_URL, pass: sealPass({ n: 'AGC ' + (agc ? agc + ' ' : '') + placeName(title), s: stores.slice(0, 400), x: Date.now() + 12 * 36e5 }, await getSecret('CLIENT_PHOTOS_PASS')) };
}

// ─── MY LOCATIONS, the globe (Archibald, Jan 1 2027, Chris by voice, relay recF9RNGelyrWLoXn) ───────────
// One place per store on the projects this client may see (own + copied, visible() decides, so never a hands-off or test project). Nothing but the store's name, address,
// logo, spot and the ids of those projects leaves the server; status and dates are already in the client's own project list.
// The spot is never guessed and never looked up again: STORES & LOCATIONS already has it, in the map link of the address (the pin, !3d !4d) or in the saved
// look-up of the map extension (🔵 = base64). A link that only says what part of the map was on screen counts from street level on (15z), else the store is 'without a spot'.
const PLACE_F = ['Store Name', 'ADDRESS:', 'LOGO'], PLACE_ID = { link: 'fldtZ6JaEUKZpzFrA', cache: 'fld4NcagVe9v0Fxbz' };
const okSpot = (la, ln) => Number.isFinite(la) && Number.isFinite(ln) && Math.abs(la) <= 85 && Math.abs(ln) <= 180 && !(la === 0 && ln === 0);
export function spotOf(link, cache) {
  const a = S(link), pins = [...a.matchAll(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/g)].pop(), is = (la, ln) => (okSpot(la, ln) ? [Math.round(la * 1e5) / 1e5, Math.round(ln * 1e5) / 1e5] : null);
  if (pins) return is(Number(pins[1]), Number(pins[2]));
  const c = S(cache).match(/🔵\s*([A-Za-z0-9+/=]{20,})/u);
  if (c) try { const o = (JSON.parse(Buffer.from(c[1], 'base64').toString('utf8')) || {}).o || {}; if (o.status === 'OK' && typeof o.lat === 'number' && typeof o.lng === 'number') return is(o.lat, o.lng); } catch (e) { /* not readable: no spot */ }
  const v = a.match(/\/@(-?\d+\.\d+),(-?\d+\.\d+),(\d+(?:\.\d+)?)z/);
  return v && Number(v[3]) >= 15 ? is(Number(v[1]), Number(v[2])) : null;
}
const REGIONS = { AB: 'Alberta', BC: 'British Columbia', MB: 'Manitoba', NB: 'New Brunswick', NL: 'Newfoundland and Labrador', NS: 'Nova Scotia', NT: 'Northwest Territories', NU: 'Nunavut', ON: 'Ontario', PE: 'Prince Edward Island', QC: 'Quebec', SK: 'Saskatchewan', YT: 'Yukon',
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming' };
const flat = (v) => S(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');
const plainAddr = (v) => S(v).replace(/\[([^\]]*)\]\([^)]*\)?/g, '$1').replace(/[*_\\]+/g, '').replace(/\s*\n\s*/g, ', ').replace(/\s+/g, ' ').replace(/(,\s*)+$/, '').trim();
export function regionOf(address) {
  const a = flat(plainAddr(address)).replace(/Newfoundland (and|&) Labrador/i, 'Newfoundland and Labrador'), code = a.match(/[,\s(](AB|BC|MB|NB|NL|NS|NT|NU|ON|PE|QC|SK|YT)[\s,.)]*(?:[A-Z]\d[A-Z]\s*\d[A-Z]\d)?[\s,.]*(?:Canada)?[\s.]*$/i) || a.match(/[,\s]([A-Z]{2})[\s,]+\d{5}(?:-\d{4})?\b/);
  if (code && REGIONS[code[1].toUpperCase()]) return code[1].toUpperCase();
  // the name that ends last wins, the longer one first (West Virginia, not Virginia; '10 Ontario St, ... British Columbia' is BC)
  let best = '', end = -1; for (const [k, n] of Object.entries(REGIONS)) { const i = a.toLowerCase().lastIndexOf(n.toLowerCase()); if (i >= 0 && (i + n.length > end || (i + n.length === end && n.length > REGIONS[best].length))) { best = k; end = i + n.length; } }
  const pc = a.match(/\b([ABCEGHJ-NPRSTVY])\d[A-Z]\s*\d[A-Z]\d\b(?!.*\b[A-Z]\d[A-Z]\s*\d[A-Z]\d\b)/i);   // the first letter of a Canadian postal code is its province
  if (pc && (!best || end < a.length - 40)) return { A: 'NL', B: 'NS', C: 'PE', E: 'NB', G: 'QC', H: 'QC', J: 'QC', K: 'ON', L: 'ON', M: 'ON', N: 'ON', P: 'ON', R: 'MB', S: 'SK', T: 'AB', V: 'BC', Y: 'YT' }[pc[1].toUpperCase()] || best;
  return best;
}
const BRANDS = [[/^(tjx|winners|marshalls|home ?sense)\b/i, 'TJX'], [/^(sdm|sd\b|shoppers drug mart|pharmaprix)/i, 'Shoppers Drug Mart'], [/^(td\b|td canada)/i, 'TD'], [/^(rbc|royal bank)\b/i, 'RBC'], [/^(hbc|hudson'?s bay|the bay\b)/i, "Hudson's Bay"], [/^bmo\b/i, 'BMO'], [/^melanie.?lyne/i, 'Melanie Lyne'],
  [/^(adidas|lululemon|lindt|walmart|cibc|scotiabank|harry rosen|sephora|chanel|dyson|nslc|garage|laura|reitmans|penningtons|aldo|knix|costco|starbucks|golf town|angry otter|running room|blacktoe|freshco|sobeys|safeway|uniqlo|decathlon|tommy hilfiger|iga|lol[eë])\b/i, '']];
export function brandOf(name) {
  const n = S(name).replace(/\s+/g, ' ');
  for (const [re, b] of BRANDS) { const m = n.match(re); if (m) return b || (/^(cibc|nslc|iga)$/i.test(m[1]) ? m[1].toUpperCase() : /^(adidas|lululemon)$/i.test(m[1]) ? m[1].toLowerCase() : m[1].toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase())); }
  return n.split(/\s*[#(,/|:@]|\s+[-\u2013\u2014]+\s*|\s*[-\u2013\u2014]\s+|\s+\d{2,}|\s+(?:transit|unit|branch)\b/i)[0].trim() || n;
}
const PLACES = new Map();   // ten minutes per client: one opening after the other does not read the same stores again (logo links live longer than that)
async function aLocations(client) {
  const key = client.id + '|' + clientProjectIds(client).length, hit = PLACES.get(key); if (hit && Date.now() - hit.at < 600000) return hit.data;
  const recs = await myProjectRecs(client, ['STORE NAME(s) & ADDRESS(es)']), on = new Map();
  for (const r of recs) for (const id of ids((r.fields || {})['STORE NAME(s) & ADDRESS(es)'])) { if (!on.has(id)) on.set(id, []); on.get(id).push(r.id); }
  const want = [...on.keys()], got = new Map(), parts = [];
  for (let i = 0; i < want.length; i += 80) parts.push(want.slice(i, i + 80));
  // names for what the page shows, field ids for the two columns the spot comes from (renaming those changes nothing here); two reads side by side (Airtable allows five calls a second)
  const read = async (part) => { const f = encodeURIComponent('OR(' + part.map((id) => `RECORD_ID()="${id}"`).join(',') + ')');
    const [a, b] = [await airtable(`${BASE}/${STORES}?${qs(PLACE_F)}&filterByFormula=${f}`), await airtable(`${BASE}/${STORES}?returnFieldsByFieldId=true&fields%5B%5D=${PLACE_ID.link}&fields%5B%5D=${PLACE_ID.cache}&filterByFormula=${f}`)];
    const by = new Map((b.records || []).map((x) => [x.id, x.fields || {}])); for (const x of a.records || []) got.set(x.id, { f: x.fields || {}, s: by.get(x.id) || {} }); };
  for (let i = 0; i < parts.length; i += 2) await Promise.all(parts.slice(i, i + 2).map(read));
  const places = [], logos = {}; let missing = 0;
  for (const [id, x] of got) {
    const name = S(x.f['Store Name']).replace(/\s+/g, ' ').slice(0, 120); if (!name || !on.has(id)) continue;
    const addr = plainAddr(x.f['ADDRESS:'] || x.s[PLACE_ID.link]).slice(0, 200), brand = brandOf(name), img = att(x.f.LOGO).find((l) => /^image\//i.test(l.type || 'image/')), at = spotOf(x.s[PLACE_ID.link], x.s[PLACE_ID.cache]), logo = img ? img.thumb || img.url : '';
    if (logo && !logos[brand]) logos[brand] = logo;
    if (!at) missing++;
    places.push({ id, name, address: addr, region: regionOf(addr), brand, at, logo, projects: on.get(id) });
  }
  for (const p of places) if (!p.logo) p.logo = logos[p.brand] || '';   // a store without its own picture gets the one of its chain, never anything else
  const regions = {}; for (const p of places) if (p.region) regions[p.region] = REGIONS[p.region];
  const data = { places: places.sort((a, b) => a.name.localeCompare(b.name)), missing, regions };
  if (PLACES.size > 200) PLACES.clear(); PLACES.set(key, { at: Date.now(), data }); return data;
}

// My Statement (decision 2 + 6): from the QuickBooks fields, one total per currency, never mixed.
async function aStatement(client) {
  const recs = await myProjectRecs(client);
  const rows = recs.filter((r) => S((r.fields || {})['📒 QBO INVOICE #']) || S((r.fields || {})['DATE INVOICED:'])).map((r) => {
    const f = r.fields || {}, st = sel(f['📒 QBO STATUS']);
    const open = /OPEN|OVERDUE|PART/.test(st) && !/PAID$/.test(st);
    return { id: r.id, agc: S(Array.isArray(f['AGC #']) ? f['AGC #'][0] : f['AGC #']), name: S(f['PROJECT NAME:']), invoice: S(f['📒 QBO INVOICE #']),
      invoiced: S(f['DATE INVOICED:']), due: S(f['📒 QBO DUE DATE']), amount: Number(f['📒 QBO TOTAL']) || Number(f['TOTAL COST']) || 0,
      currency: currencyOf(f), status: st.replace(/^[^A-Za-z]+/, ''), open, overdueDays: open ? Math.max(0, Number(f['DAYS OVERDUE']) || 0) : 0, paid: S(f['DATE PAID']) };
  }).sort((a, b) => S(b.invoiced).localeCompare(S(a.invoiced)));
  const totals = {};
  for (const r of rows) if (r.open) { const c = r.currency || 'UNKNOWN'; totals[c] = (totals[c] || 0) + r.amount; }
  return { rows, balanceDue: totals, payUrl: PAY_URL };
}

// ─── THE ENDPOINT ────────────────────────────────────────────────────────────
// CREDIT APPLICATION inside the portal (Humphrey, Dec 31 2026, relay rec0uk77fCfp2p91H). The signed-in session says who this is; the browser never names a
// client and never sends or gets a code. The code creditApp asks for is read here. Checks, robot check, saving and emails are creditApp's, as on the standalone page.
// Arguments as confirmed by Archibald (Dec 31 2026, relay recJukmUX7i9KgRsh): the code is argument 2 on opening and sits inside payload on sending.
const CREDIT_FILL = ['legal', 'address', 'phone', 'apName', 'apEmail', 'apPhone', 'invEmail', 'signer', 'email'];
async function creditCode(client) { const r = await byIds(CLIENTS, [client.id], ['PORTAL CODE']); return S(r[0] && r[0].fields && r[0].fields['PORTAL CODE']); }
// already on terms with AGC (A/R, TERMS: = any number of days): the form never opens and nothing can be sent (Chris, Dec 31 2026, relay recQW5vnUWKzw8itT)
async function onTerms(client) {
  const r = await byIds(CLIENTS, [client.id], ['LINKED COMPANY']), co = ids(r[0] && r[0].fields && r[0].fields['LINKED COMPANY'])[0];
  if (!co) return false; const a = await byIds(AR, [co], ['TERMS:']); return /\d/.test(S(sel(a[0] && a[0].fields && a[0].fields['TERMS:'])));
}
async function aCreditInit(client) {
  if (await onTerms(client)) return { status: 'Approved', linked: true, company: '', prefill: {}, error: '' };
  const d = (await creditInit(client.id, await creditCode(client))) || {}, status = ['Submitted', 'Approved'].includes(d.status) ? d.status : 'Not started';
  return { status, linked: !!d.linked, company: S(d.company), prefill: status === 'Not started' ? pick(d.prefill || {}, CREDIT_FILL) : {}, error: S(d.error) };
}
async function aCreditSubmit(client, b) {
  if (await onTerms(client)) return { ok: false, error: 'Your company already has payment terms with AGC.', captcha: '' };
  const payload = { answers: b.answers && typeof b.answers === 'object' ? b.answers : {}, hp: S(b.hp).slice(0, 200), openedMs: Number(b.openedMs) || 0, code: await creditCode(client) };
  const d = (await creditSubmit(client.id, payload, S(b.captcha).slice(0, 6000))) || {};
  return d.ok === true ? { ok: true, status: 'Submitted' } : { ok: false, error: S(d.error) || 'Could not send. Please try again in a minute.', captcha: d.captcha === 'retry' ? 'retry' : '' };
}

export async function clientFlowHandle(request) {
  try {
    if (devBlocked(request)) return out(request, 404, { error: 'not found' });
    const h = (request && request.headers) || {}, m = String(h.authorization || h.Authorization || '').match(/^Bearer\s+([A-Za-z0-9_\-.]{20,2000})$/);
    const client = m ? await sessionClient(m[1]).catch(() => null) : null;
    if (!client) return out(request, 401, { error: 'Please sign in again.', auth: true });
    let body = {};
    try { body = await request.body.json(); } catch (e) { body = {}; }
    const action = S(body && body.action);
    // Staff view is view only: nothing that writes runs (0.5.0).
    if (client.__staff && ['saveMe', 'shipping', 'creditSubmit'].includes(action)) return out(request, 403, { error: 'This is a view only session. Nothing was saved.' });
    if (action === 'saveMe') { const r = await aSaveMe(client, body || {}); return out(request, 200, r); }
    if (action === 'me') return out(request, 200, await aMe(client));
    if (action === 'projects') return out(request, 200, await aProjects(client));
    if (action === 'project') { const r = await aProject(client, S(body.projectId)); return r ? out(request, 200, r) : out(request, 403, { error: 'This is not one of your projects.' }); }
    if (action === 'photos') { const r = await aPhotos(client, S(body.projectId)); return r ? out(request, 200, r) : out(request, 403, { error: 'This is not one of your projects.' }); }
    if (action === 'locations') return out(request, 200, await aLocations(client));
    if (action === 'statement') return out(request, 200, await aStatement(client));
    if (action === 'shipping') { const r = await aShipping(client, S(body.projectId), body || {}); return !r ? out(request, 403, { error: 'This is not one of your projects.' }) : out(request, r.error ? 400 : 200, r); }
    if (action === 'creditInit') return out(request, 200, await aCreditInit(client));
    if (action === 'creditSubmit') return out(request, 200, await aCreditSubmit(client, body || {}));
    return out(request, 400, { error: 'Unknown request.' });
  } catch (e) {
    console.error('client flow', e && e.status, e && e.message);
    return out(request, 500, { error: e && e.status === 429 ? 'Airtable is busy right now. Please try again in a moment.' : 'Something went wrong loading your portal. Please try again.' });
  }
}

// ─── SIGN-IN FOR THE PAGE (twin of the partner portal's partnerGate, Dec 1 / Dec 6 2026) ──────────────
// The client page (desktop box and phones alike) signs in through POST /_functions/clientFlowGate { type, client, code, token, email,
// password, temp }, which runs exactly the backend/clientFlow.web.js checks (password checked there, on the server) and answers
// { messages: [ ... ] }. Wired in http-functions.js as options_clientFlowGate / post_clientFlowGate.
function gateFriendly(e) {
  const msg = String((e && e.message) || e || '');
  if (/unable to handle the request/i.test(msg)) return 'The portal backend failed to start. Please try again in a minute.';
  return msg || 'Something went wrong. Please try again.';
}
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
export async function clientFlowGate(request) {
  if (devBlocked(request)) return out(request, 404, { error: 'not found' });
  const outMsgs = [];
  const send = (m) => outMsgs.push(m);
  let body = {};
  try { body = (await request.body.json()) || {}; } catch (e) { body = {}; }
  if (/^agc_client_(login|check_temp|create_password|send_temp|forgot_password)$/.test(String(body.type || '')) && gateLimited(request)) {
    return out(request, 200, { messages: [{ type: String(body.type) === 'agc_client_send_temp' ? 'agc_client_temp_sent' : String(body.type) === 'agc_client_forgot_password' ? 'agc_client_forgot_sent' : 'agc_client_login_failed', error: 'Too many attempts. Please wait 15 minutes and try again.' }] });
  }
  let LINK = (String(body.client || '').match(/rec[A-Za-z0-9]{14}/) || [''])[0];
  let CODE = String(body.code || '').slice(0, 100);   // Dec 3 2026: the personal link's &code=
  let token = String(body.token || '').slice(0, 400);
  async function askToSignIn(message) {
    let who = {};
    // Dec 3 2026 (Chris): a link with no code or a wrong code gets 'this link is no longer working' (no sign-in, no name).
    if (LINK) { let o = {}; try { o = (await clientFlowOpen({ client: LINK, code: CODE })) || {}; } catch (e) { o = {}; }
      if (o.token) { signedIn(o); return; } if (o.badLink) { send({ type: 'agc_client_bad_link' }); return; } }
    if (LINK) { try { who = await clientFlowLookup({ client: LINK, code: CODE }); } catch (e) { who = {}; } if (who && who.badLink) { send({ type: 'agc_client_bad_link' }); return; } }
    const found = !!(LINK && who.firstName !== undefined);
    send({ type: 'agc_client_login_required', linked: found, firstName: who.firstName || '', emailHint: who.emailHint || '',
           needsSetup: found && who.hasPassword === false, needsTemp: found && who.needsTemp === true,
           message: (LINK && !found) ? (who.error || "We couldn't find your portal link. Use the latest link from AGC, or sign in with your email.") : (message || who.error || '') });
  }
  function signedIn(r) {
    if (r.token) token = r.token;
    send({ type: 'agc_client_init', recordId: r.recordId, firstName: r.firstName || '', notice: r.notice || '', token });
  }
  try {
    switch (String(body.type || '')) {
      case 'agc_client_ready': {
        let mb = ''; try { mb = await getSecret('MAPBOX_PUBLIC_KEY'); } catch (e) { mb = ''; }
        if (mb) send({ type: 'agc_keys', keys: { mapbox: mb } });
        if (!token) { await askToSignIn(); break; }
        const me = await clientFlowInit({ token });
        if (me.error || (LINK && me.recordId && me.recordId !== LINK)) {
          if (me.auth || !me.error) { token = ''; await askToSignIn(me.auth ? me.error : ''); }
          else send({ type: 'agc_client_error', error: me.error });
          break;
        }
        signedIn(me);
        break;
      }
      case 'agc_client_login': {
        const r = await clientFlowLogin({ client: LINK, code: CODE, email: body.email || '', password: body.password || '' });
        if (r.token) signedIn(r);
        else if (r.badLink) send({ type: 'agc_client_bad_link' });
        else if (r.needsSetup && LINK) await askToSignIn();
        else send({ type: 'agc_client_login_failed', error: r.error || 'Sign-in failed. Please try again.' });
        break;
      }
      case 'agc_client_check_temp': {
        const r = await clientFlowCheckTemp({ client: LINK, code: CODE, temp: body.temp || '' });
        if (r.ok) send({ type: 'agc_client_temp_ok' });
        else if (r.badLink) send({ type: 'agc_client_bad_link' });
        else send({ type: 'agc_client_login_failed', error: r.error || "That temporary password isn't right." });
        break;
      }
      case 'agc_client_send_temp': {
        const r = LINK ? await clientFlowSendTemp({ client: LINK, code: CODE }) : { error: 'Open the personal portal link AGC sent you.' };
        if (r.badLink) { send({ type: 'agc_client_bad_link' }); break; }
        send({ type: 'agc_client_temp_sent', message: r.message || '', error: r.error || '' });
        break;
      }
      case 'agc_client_create_password': {
        const r = await clientFlowCreatePassword({ client: LINK, code: CODE, password: body.password || '', temp: body.temp || '' });
        if (r.token) signedIn(r);
        else if (r.badLink) send({ type: 'agc_client_bad_link' });
        else send({ type: 'agc_client_login_failed', error: r.error || 'Could not save your password. Please try again.' });
        break;
      }
      case 'agc_client_forgot_password': {
        const r = await clientFlowForgotPassword({ client: LINK, code: CODE, email: body.email || '' });
        send({ type: 'agc_client_forgot_sent', error: r.error || '' });
        break;
      }
      // Dec 6 2026: public sign-up is closed, so a new record id from the page is ignored (it used to start a brand-new profile).
      case 'agc_client_logout': {
        if (token) { try { await clientFlowLogout({ token }); } catch (e) { /* the page forgets the session anyway */ } }
        break;
      }
      default: break;
    }
  } catch (e) {
    const t = String(body.type || '');
    if (t === 'agc_client_login' || t === 'agc_client_check_temp' || t === 'agc_client_create_password') send({ type: 'agc_client_login_failed', error: gateFriendly(e) });
    else if (t === 'agc_client_send_temp') send({ type: 'agc_client_temp_sent', error: gateFriendly(e) });
    else if (t === 'agc_client_forgot_password') send({ type: 'agc_client_forgot_sent', error: gateFriendly(e) });
    else send({ type: 'agc_client_error', error: gateFriendly(e) });
  }
  return out(request, 200, { messages: outMsgs });
}


// ─── PHONE PAGE (Dec 22 2026, desk P1, relay recDBOBivDrEF9UsW): the whole Client Flow as one page, served from this site ─────
//   https://www.americangraphiccontractors.com/_functions/clientFlowPage?client=recXXXXXXXXXXXXXX&code=XXXXXXXXXX
//   (and the same path on portal.americangraphiccontractors.com). Same as the partner portal's get_partnerPortal: the server reads the
//   newest Client Flow file from GitHub (version.json first, so a new version shows at once), keeps it 10 minutes in memory and sends it
//   as the page. No Wix site engine in the phone's memory. The page itself reads ?client= and &code= and signs in through clientFlowGate.
const CF_RAW = 'https://raw.githubusercontent.com/christo2345/agc-website/main/client-portal/flow/fork/';
let cfCache = { v: 0, html: '', at: 0 };
async function clientFlowHtml() {
  const now = Date.now();
  let v = 0;
  try { const r = await fetch(CF_RAW + 'version.json?t=' + now, { method: 'GET' }); if (r.ok) { const j = await r.json(); v = Number(j && j.v) || 0; } } catch (e) { v = 0; }
  if (cfCache.html && (v ? v === cfCache.v : now - cfCache.at < 10 * 60 * 1000)) return cfCache.html;
  const r = await fetch(CF_RAW + 'index.html?v=' + (v || now), { method: 'GET' });
  if (!r.ok) { if (cfCache.html) return cfCache.html; throw new Error('client flow file ' + r.status); }
  const html = await r.text();
  if (html.length < 500000 || html.indexOf('AGC_CLIENT_FLOW') < 0) { if (cfCache.html) return cfCache.html; throw new Error('not client flow'); }
  cfCache = { v: v, html: html, at: now };
  return html;
}
export async function clientFlowPage(request) {
  if (devBlocked(request)) return response({ status: 404, headers: { 'Content-Type': 'text/plain' }, body: 'not found' });
  try {
    const html = await clientFlowHtml();
    return response({ status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }, body: html });
  } catch (e) {
    return response({ status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
      body: '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="background:#000;color:#ddd;font:16px Arial;padding:32px;text-align:center">' +
            'Client Flow could not be loaded just now. Please try again in a moment.</body>' });
  }
}
