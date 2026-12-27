// ─────────────────────────────────────────────────────────────────────────
//  backend/creditApp.web.js · AGC CREDIT APPLICATION v1.1.0 (Dec 27 2026, P3: wired to Chris's CREDIT APPLICATIONS base appjOeEyWm0IQnJHp) · was v1.0.0 (Dec 9, 2026, desk Alfred 4.3)
//  The standalone /credit-application page (NOT the client portal, Chris Dec 9). Called only by its page code
//  (credit-application.page.js), which relays the form in the HTML box (christo2345.github.io/agc-website/credit-application/).
//
//  Who is applying:
//   • personal link  /credit-application?c=<AGC CLIENTS record id>  → that contact, their LINKED COMPANY's 💰 A/R record,
//     form pre-filled with what AGC already holds (name, email, phone, address, company). Earlier answers are NEVER sent back.
//   • plain link     /credit-application (and the old /creditapplication, redirected)  → empty form; on send the company is
//     matched by the email typed. Email match or no match = UNVERIFIED: saved in the private base, logged on A/R when matched,
//     but the A/R status does NOT change until Flavz confirms (Chris, Dec 9). Only a personal link sets the status to Submitted.
//  Wix reCAPTCHA on every send (token authorized here). An Approved company sees only "Approved", never its limit or terms.
//  Where it goes (Chris, Dec 9): answers + signed PDF → the private 🔒 AGC CREDIT FILES base (Chris + Flavz only), one row per
//  application, with the A/R record ID. Status (💳 CREDIT APP STATUS), submitted date / by and the log → the company's 💰 A/R record.
//  Guardrails: no bank account, SIN / SSN or card numbers (refused here as well as on the page); honeypot; 15 s minimum; per company
//  3 a day and 10 minutes apart; site-wide 20 an hour, unmatched 5 an hour and 15 a day (counted in the private base); Approved companies cannot resubmit; every submission and refusal logged.
//  Nothing is emailed: Chris and Flavz see the new row in their private base.
// ─────────────────────────────────────────────────────────────────────────
import { Permissions, webMethod } from 'wix-web-module';
import { getSecret } from 'wix-secrets-backend';
import { fetch } from 'wix-fetch';
import { captcha } from '@wix/captcha';             // Wix reCAPTCHA (install the @wix/captcha package in the Wix editor's package manager)
import AGC_PDF from 'backend/agcCreditPdf';

const AIRTABLE_SECRET_NAME = 'AGCCreditAppAirtable'; // its OWN Airtable token (Chris, Dec 9): TEAM AGC + 🔒 AGC CREDIT FILES only, records read + write only. NOT the client portal token.
const AT = 'https://api.airtable.com/v0/', AT_CONTENT = 'https://content.airtable.com/v0/';
const BASE = 'app7LeveIY3JoIqBp', CLIENTS = 'tbluPxLbv2umXMK01', AR = 'tblINZSYWi3Sbc5Gw';
// 🔒 AGC CREDIT FILES (set when Chris has created / approved it; until then every send is refused and NOTHING is stored)
const FILES_BASE = 'appjOeEyWm0IQnJHp';      // CREDIT APPLICATIONS base (Chris, Dec 27 2026; Chris + Flavz only)
const FILES_TABLE = 'tbl4EveqLpS8LwVkc';     // table CREDIT APPLICATIONS
const FILES_PDF_FIELD = 'fldDk7qlZgnZw93mL'; // PDF COPY
const CR = { status: 'fldPn9MYp19xHZmt8', submitted: 'fldIFHY32rbmzYvpe', by: 'fldQ0HIhkBSHJUorJ', log: 'fldajEnwhAWGPxmuN',
  name: 'fldPNmlpJptovkXfR', limit: 'fldgGPHgWlQhr2RDQ', terms: 'fldLC8jAwy1Bh7vK1' };
const CR_STATUSES = ['Not started', 'Submitted', 'Approved'];
const CR_MAX_PER_DAY = 3, CR_GAP_MS = 10 * 60 * 1000, CR_MIN_FILL_MS = 15000;
const SITE_MAX_PER_HOUR = 20, UNMATCHED_MAX_PER_HOUR = 5, UNMATCHED_MAX_PER_DAY = 15;   // counted from the private base, so they survive server restarts
const refusedAt = new Map();        // company (or email) → last refused-attempt log time, so spam cannot flood the log

let _key = '', _keyAt = 0;
async function airtableKey() { if (!_key || Date.now() - _keyAt > 300000) { _key = await getSecret(AIRTABLE_SECRET_NAME); _keyAt = Date.now(); } return _key; }
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function airtable(path, { method = 'GET', body, host = AT } = {}) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(host + path, { method, headers: { Authorization: 'Bearer ' + await airtableKey(), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const json = await res.json().catch(() => ({}));
    if (res.ok) return json;
    if (res.status === 429 && attempt < 2) { await sleep(1200 * (attempt + 1)); continue; }
    const err = new Error((json.error && (json.error.message || json.error.type)) || ('Airtable error ' + res.status)); err.status = res.status; throw err;
  }
}
function userError(msg) { const e = new Error(msg); e.userFacing = true; return e; }
const explain = e => (e && e.userFacing) ? e.message : 'Something went wrong on our side. Please try again in a minute, or email accounting@americangraphiccontractors.com.';
const isRecId = v => /^rec[A-Za-z0-9]{14}$/.test(String(v || ''));
const linkIds = v => (Array.isArray(v) ? v : []).map(x => (x && typeof x === 'object') ? x.id : x).filter(Boolean);
const statusName = v => (v && typeof v === 'object' && v.name) ? v.name : String(v || '');
const quote = s => String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
const nowIso = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z');

// ---- the form's answers: the same list as the page ----
const SPEC = {   // key: [label, max length, required, kind]
  legal: ['Legal company name', 120, 1], dba: ['Trade name (DBA)', 120], type: ['Business type', 40, 1, 'type'], years: ['Years in business', 3, 1, 'years'],
  address: ['Address', 240, 1], phone: ['Phone', 30, 1, 'tel'], website: ['Website', 120],
  apName: ['A/P contact', 80, 1], apEmail: ['A/P email', 120, 1, 'email'], apPhone: ['A/P phone', 30, 0, 'tel'], invEmail: ['Invoices sent to', 120, 1, 'email'],
  po: ['PO required on invoices', 3, 1, 'yesno'], limit: ['Credit limit requested', 12, 1, 'money'], monthly: ['Expected monthly spend with AGC', 12, 0, 'money'],
  r1co: ['Reference 1 company', 100, 1], r1ct: ['Reference 1 contact', 160, 1], r2co: ['Reference 2 company', 100, 1], r2ct: ['Reference 2 contact', 160, 1],
  r3co: ['Reference 3 company', 100], r3ct: ['Reference 3 contact', 160],
  bank: ['Bank', 100, 1], branch: ['Branch', 80], bankPhone: ['Bank contact phone', 30, 0, 'tel'],
  signer: ['Signed by', 80, 1, 'name'], title: ['Title', 80, 1], email: ['Signer email', 120, 1, 'email'] };
const TYPES = ['LLC', 'Corporation', 'Partnership', 'Sole proprietorship', 'Non-profit', 'Other'];
const AGREE = ['The information above is accurate and complete.',
  'AGC may contact the references above, only to set credit terms for this account.',
  'AGC confirms the approved credit limit and payment terms in writing. Until then, the current terms apply.'];
const PHONE_RX = /(?<![\d])(?:\+?1[ .-]?)?\(?\d{3}\)?[ .-]?\d{3}[ .-]?\d{4}(?!\d)/g;
const sensitive = v => /\b\d{3}[ -]\d{2}[ -]\d{4}\b/.test(v) || /(?:\d[ -]?){9,}/.test(String(v).replace(PHONE_RX, ' '));
const money = n => '$' + Number(n).toLocaleString('en-US');
function cleanAnswers(answers) {
  const a = {}, bad = [];
  Object.keys(SPEC).forEach(k => {
    const [label, max, req, kind] = SPEC[k];
    let v = String((answers && answers[k]) || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
    if (v.length > max) v = v.slice(0, max);
    let err = '';
    if (req && !v) err = 'missing';
    else if (v && kind === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) err = 'email';
    else if (v && kind === 'tel' && !(/^[+()\d .-]{10,20}$/.test(v) && /^1?\d{10}$/.test(v.replace(/\D/g, '')))) err = 'phone';
    else if (v && kind === 'years' && !/^\d{1,3}$/.test(v)) err = 'years';
    else if (v && kind === 'type' && !TYPES.includes(v)) err = 'type';
    else if (v && kind === 'yesno' && !['Yes', 'No'].includes(v)) err = 'yes/no';
    else if (v && kind === 'money') { const n = Number(v.replace(/[$,\s]/g, '')); if (!isFinite(n) || n <= 0 || n > 10000000) err = 'amount'; else v = String(Math.round(n)); }
    else if (v && kind === 'name' && v.split(' ').length < 2) err = 'full name';
    if (!err && v && kind !== 'tel' && kind !== 'money' && sensitive(kind === 'email' ? v.split('@')[0] : v)) err = 'sensitive number';
    if (err) bad.push(label + ' (' + err + ')'); a[k] = v;
  });
  return { a, bad };
}
function sections(a) {
  const m = v => v ? money(v) : '';
  return [
    { title: 'COMPANY', note: 'Who we are extending credit to', kv: [['Legal company name', a.legal], ['Trade name (DBA)', a.dba], ['Business type', a.type], ['Years in business', a.years], ['Address', a.address], ['Phone', a.phone], ['Website', a.website]] },
    { title: 'ACCOUNTS PAYABLE', note: 'Where invoices and statements go', kv: [['A/P contact', a.apName], ['A/P email', a.apEmail], ['A/P phone', a.apPhone], ['Invoices sent to', a.invEmail], ['PO required on invoices', a.po]] },
    { title: 'CREDIT REQUESTED', kv: [['Credit limit requested', m(a.limit)], ['Expected monthly spend with AGC', m(a.monthly)]] },
    { title: 'TRADE REFERENCES', note: 'Suppliers who extend credit today', kv: [1, 2, 3].map(i => ['Reference ' + i, [a['r' + i + 'co'], a['r' + i + 'ct']].filter(Boolean).join(' · ')]) },
    { title: 'BANK REFERENCE', note: 'Bank name and contact only. AGC never asks for account numbers.', kv: [['Bank', a.bank], ['Branch', a.branch], ['Bank contact phone', a.bankPhone]] }];
}

// ---- who + which company ----
async function clientById(id) {
  if (!isRecId(id)) return null;
  try { return await airtable(`${BASE}/${CLIENTS}/${id}`); } catch (e) { if (e.status === 404 || e.status === 403) return null; throw e; }
}
async function clientsByEmails(list) {
  const em = [...new Set(list.map(s => String(s || '').trim().toLowerCase()).filter(s => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)))].slice(0, 4);
  if (!em.length) return [];
  const f = 'OR(' + em.map(x => `LOWER(TRIM({EMAIL ADDRESS}))="${quote(x)}"`).join(',') + ')';
  const r = await airtable(`${BASE}/${CLIENTS}?maxRecords=10&filterByFormula=${encodeURIComponent(f)}`);
  return r.records || [];
}
async function companyOf(client) { const id = client && linkIds(client.fields['LINKED COMPANY'])[0]; return isRecId(id) ? airtable(`${BASE}/${AR}/${id}?returnFieldsByFieldId=true`) : null; }
const statusOf = rec => { const s = statusName(rec && rec.fields[CR.status]); return CR_STATUSES.includes(s) ? s : 'Not started'; };
const logLines = rec => String((rec && rec.fields[CR.log]) || '').split('\n').filter(Boolean);
async function logTo(rec, line, extra) {
  const lines = logLines(rec); lines.push(nowIso() + ' · ' + line);
  let text = lines.join('\n'); while (text.length > 90000 && lines.length > 1) { lines.shift(); text = lines.join('\n'); }
  await airtable(`${BASE}/${AR}/${rec.id}`, { method: 'PATCH', body: { fields: Object.assign({ [CR.log]: text }, extra || {}) } });
}
async function refuse(rec, key, why, who, userMsg) {
  const last = refusedAt.get(key) || 0;
  if (rec && Date.now() - last > 60000) { refusedAt.set(key, Date.now()); try { await logTo(rec, 'REFUSED (' + why + ') · ' + who); } catch (e) {} }
  throw userError(userMsg);
}
const fullName = c => [String(c.fields.NAME || '').trim(), String(c.fields['LAST NAME'] || '').trim()].filter(Boolean).join(' ');

// ---- the page opens ----
export const creditInit = webMethod(Permissions.Anyone, async (clientId) => {
  try {
    const client = await clientById(String(clientId || '').trim());
    if (!client) return { status: 'Not started', linked: false, prefill: {} };
    const rec = await companyOf(client), f = (rec && rec.fields) || {}, status = statusOf(rec);
    const out = { status, linked: true, company: String(f[CR.name] || client.fields.BUSINESS || '').trim() };
    const sub = String(f[CR.submitted] || '').slice(0, 10);
    if (sub) out.submittedLabel = new Date(sub + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    if (status === 'Approved') return out;   // Chris, Dec 9: an approved company sees only "Approved", never its limit or terms
    const c = client.fields, name = fullName(client), mail = String(c['EMAIL ADDRESS'] || '').trim(), phone = String(c.Phone || '').trim();
    out.prefill = { legal: out.company, address: String(c['ADDRESS:'] || '').trim(), phone, apName: name, apEmail: mail, apPhone: phone, invEmail: mail, signer: name, email: mail };
    return out;
  } catch (e) { return { error: explain(e) }; }
});

// ---- the page sends ----
export const creditSubmit = webMethod(Permissions.Anyone, async (clientId, payload = {}, captchaToken = '') => {
  try { return await submit(String(clientId || '').trim(), payload || {}, String(captchaToken || '')); }
  catch (e) { return { ok: false, error: explain(e), captcha: e.captcha ? 'retry' : undefined }; }
});
async function captchaOk(token) {
  if (!token) return false;
  try { const r = await captcha.authorize(token); return !!(r && r.success); } catch (e) { return false; }
}
async function submit(clientId, { answers, hp, openedMs }, captchaToken) {
  if (!FILES_BASE || !FILES_TABLE || !FILES_PDF_FIELD) throw userError('Online credit applications open soon. For now, please email accounting@americangraphiccontractors.com.');
  // Wix reCAPTCHA first: a script calling this method directly has no valid token (each token works once)
  if (!(await captchaOk(captchaToken))) { const e = userError('Please tick "I\'m not a robot" again, then send.'); e.captcha = true; throw e; }
  const { a, bad } = cleanAnswers(answers);
  // which contact + company: the personal link first, else the emails typed on the form
  let client = await clientById(clientId), how = client ? 'personal link' : '';
  if (!client && !bad.length) { const m = await clientsByEmails([a.email, a.apEmail, a.invEmail]); client = m.find(x => linkIds(x.fields['LINKED COMPANY']).length) || m[0] || null; if (client) how = 'email match'; }
  const rec = client ? await companyOf(client) : null;
  // Chris, Dec 9: only a personal link counts as verified. An email match or no match is UNVERIFIED and leaves the A/R status alone until Flavz confirms.
  const verified = !!(rec && how === 'personal link');
  const who = (a.signer || 'unknown') + ' <' + (a.email || '?') + '>' + (client ? ' (contact ' + client.id + ', ' + how + ')' : ' (no AGC contact matched)');
  const key = rec ? rec.id : 'email:' + String(a.email || '').toLowerCase();
  if (rec && statusOf(rec) === 'Approved') throw userError('Your company is already approved. To change your limit or terms, email accounting@americangraphiccontractors.com.');
  if (hp) await refuse(rec, key, 'spam check', who, 'Could not send. Please try again.');
  if (!(Number(openedMs) >= CR_MIN_FILL_MS)) await refuse(rec, key, 'sent too fast', who, 'That was quick. Please check your answers, then send again.');
  const now = Date.now();
  const busy = 'We are getting a lot of applications right now. Please try again later, or email accounting@americangraphiccontractors.com.';
  const recent = await airtable(`${FILES_BASE}/${FILES_TABLE}?pageSize=100&fields%5B%5D=DATE%20RECEIVED&fields%5B%5D=MATCH&filterByFormula=${encodeURIComponent("IS_AFTER({DATE RECEIVED}, DATEADD(NOW(), -1, 'days'))")}`);
  const rows = (recent.records || []).map(r => ({ t: Date.parse(r.fields['DATE RECEIVED']), un: statusName(r.fields.MATCH) === 'UNVERIFIED' }));
  const lastHour = rows.filter(r => now - r.t < 3600000);
  if (lastHour.length >= SITE_MAX_PER_HOUR) await refuse(rec, key, 'site-wide hourly limit', who, busy);
  if (!verified && (lastHour.filter(r => r.un).length >= UNMATCHED_MAX_PER_HOUR || rows.filter(r => r.un).length >= UNMATCHED_MAX_PER_DAY)) await refuse(rec, key, 'unverified limit', who, busy);
  if (rec) {
    const sent = logLines(rec).filter(l => / · SUBMITTED[ (]/.test(l)).map(l => Date.parse(l.slice(0, 20))).filter(t => isFinite(t));
    if (sent.filter(t => now - t < 86400000).length >= CR_MAX_PER_DAY) await refuse(rec, key, 'daily limit', who, 'This application was already sent ' + CR_MAX_PER_DAY + ' times today. Please try again tomorrow, or email accounting@americangraphiccontractors.com.');
    if (sent.length && now - Math.max(...sent) < CR_GAP_MS) await refuse(rec, key, 'sent again within 10 minutes', who, 'We just received your application. Please wait a few minutes before sending an update.');
  }
  if (bad.length) throw userError('Please check: ' + bad.slice(0, 4).join(', ') + '.');
  const iso = nowIso();
  const pdf = await AGC_PDF.makeCreditApp({ co: a.legal, submitted: iso, signer: a.signer, email: a.email, sections: sections(a), agreement: AGREE, sig: { name: a.signer, title: a.title } },
    async u => { const r = await fetch(u); return { ok: r.ok, status: r.status, arrayBuffer: async () => (r.arrayBuffer ? r.arrayBuffer() : r.buffer()) }; });
  const text = sections(a).map(s => s.title + '\n' + s.kv.map(r => '  ' + r[0] + ': ' + (r[1] || '-')).join('\n')).join('\n\n') +
    '\n\nSIGNED\n  ' + a.signer + ', ' + a.title + ' (' + a.email + '), ' + iso + '\n  Identified by: ' + (client ? how + ', contact ' + client.id : 'no AGC contact matched') + (verified ? '' : '\n  UNVERIFIED: Flavz confirms who sent this before the A/R status changes');
  // 1) the private base: answers + signed PDF (Chris + Flavz only)
  const row = await airtable(`${FILES_BASE}/${FILES_TABLE}`, { method: 'POST', body: { typecast: true, records: [{ fields: {
    // P3, Dec 27 2026: the fields of Chris's CREDIT APPLICATIONS base (by field ID), plus MATCH / A/R RECORD ID / CONTACT RECORD ID / ANSWERS (Chris: yes)
    fldyFoNxFuRIA4Kyq: a.legal, fldwZOIhOp0fiG0zt: a.dba, fldeJMjXI3vjK0hpI: rec ? String(rec.fields[CR.name] || '').trim() : '', fldovTHABZb4YJciR: a.address,
    fldoV8TtngrteTfAK: a.apName, fldtukViMQLE2ef00: a.apEmail, fldYYHv8bDFoUe2zC: a.apPhone, fldm9ejCVIgBMqinq: a.years ? Number(a.years) : null,
    fldLegNqOJbuWeyUh: Number(a.limit), fldmG2eVYGFrvIhwb: [a.r1co, a.r1ct].filter(Boolean).join('\n'), fldjBSL895Bv67LxN: [a.r2co, a.r2ct].filter(Boolean).join('\n'),
    fldkjph4BZMXd7iPf: [a.r3co, a.r3ct].filter(Boolean).join('\n'), fld7gZJ0FhSiTZzmh: a.bank, fldHjeYTFXYS5UINr: a.signer, fldkIEeMqJfvM1Gsi: a.title, fldad9p9AthteSLjB: a.signer,
    fldLTj7knIHZ9UsYU: iso.slice(0, 10), fldjakV1sNo3YXUBN: iso, fldJb5OQSnadjRGQs: 'RECEIVED',
    fldGKvmVoQQsQFVlz: verified ? 'VERIFIED' : 'UNVERIFIED', fldK8581AxuyErzdA: rec ? rec.id : '', fldUdES0uMoRpLKlA: client ? client.id : '',
    fldBEb6WiugdF71c0: text + '\n  How identified: ' + (client ? how : 'no match') } }] } });
  const rowId = row.records && row.records[0] && row.records[0].id;
  await airtable(`${FILES_BASE}/${rowId}/${FILES_PDF_FIELD}/uploadAttachment`, { method: 'POST', host: AT_CONTENT,
    body: { contentType: 'application/pdf', file: Buffer.from(pdf.bytes).toString('base64'), filename: pdf.name } });
  // 2) the company's A/R record: status + who + when + log (no answers here)
  if (rec && verified) await logTo(rec, 'SUBMITTED by ' + who + ' · signed as ' + a.signer + ', ' + a.title + ' · requested ' + money(a.limit) + ' · private credit file ' + rowId, {
    [CR.status]: 'Submitted', [CR.submitted]: iso, [CR.by]: a.signer + ' <' + a.email + '>' });
  else if (rec) await logTo(rec, 'SUBMITTED (UNVERIFIED, ' + how + ', status unchanged until Flavz confirms) by ' + who + ' · private credit file ' + rowId);
  return { ok: true, status: 'Submitted' };
}
