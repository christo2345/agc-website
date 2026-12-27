// DESK P3 one-off (Dec 27 2026): ONBOARDING FOLLOW-UP PLANNER, read only. Writes nothing, drafts nothing.
// 🧾 PARTNER ALL CLEAR CHECK (P3, Dec 25 2026, relay recDtBeqt5C9pvEQC + recHB39usifmqy4n0 part 2).
// ONE shared check: no email may tell a partner 'all set' / 'cleared' / 'nothing left to do' while something is still open.
// For every partner it works out what is still OPEN, from the partner record only (same rules as the live agents use today):
//   - tax form by country: US = W-9; Canada = W-8BEN / W-8BEN-E (today's 🤝 PARTNER ONBOARDING rule, see QUESTION); never mixed
//   - banking: US = ACH, Canada = EFT (presence only: numbers are never read out, copied or written)
//   - certificate of insurance valid through the LAST scheduled install (or today when no job is scheduled)
//   - AGC LLC named as additional insured (AI_RULE); INSURANCE EXEMPT partners need no insurance at all
//   - workers' comp / WCB: NOT part of onboarding (Chris, Dec 27 2026), never in this check; asked only as needed
//   - same company name on the papers
//   - papers that came in but are not read yet, rejected or unreadable = OPEN
//   - can't tell (no country, papers we can't judge) = never 'all clear'
// MODE 'preview': reads only, writes nothing, prints the result. MODE 'live': writes 🧾 ALL CLEAR + 🧾 STILL OPEN (fields to be made after Chris's yes).
const MODE = 'preview';   // the follow-up planner only reads: it lists who would get the onboarding follow-up, which steps, and when
const ONLY = []; // record IDs to check; empty = every partner in scope
const AI_RULE = 'all';        // Chris, Dec 27 2026 (relay recj775WhcVMZlmts): every partner's COI must name AGC LLC as additional insured, except INSURANCE EXEMPT partners.
const CA_NEEDS_W8 = true;     // Canadian partners: W-8BEN / W-8BEN-E (what PARTNER ONBOARDING asks today). Waiting on Chris.
let AGREEMENT_RULE = 'on'; // Chris, Dec 27 2026 (rechGgiFCEsMeZsP0): asked only of partners whose FIRST job is less than 3 months ago // Chris, Dec 27 2026 (relay recY9kQDNh3AehRiA): the signed agreement IS part of onboarding and counts in 'all set'.
const S = v => (v == null ? '' : String(v)).trim();
const L = v => S(v).toLowerCase();
const P = base.getTable('tblziZ2NmNH2m3HfJ'), I = base.getTable('tblMBJZ7INhXhjDAC');
const F = {agc: 'fldun3cFC3XoZgKbq', title: 'fldX3JuLARQL4lEek', status: 'fld8AMx5M1isDckxq', instStatus: 'fldLpwJGWII49fUGk', date: 'fldA1kSKZSDYL7mpp',
  inst: 'fld2vCkGYGAFZg7vY', inst2: 'fldQOn7eLSyWPy8u5', test: 'fldtit312xKKboIHi', created: 'fldR9kpVrDhs6bAai'};
const IF = {company: 'fld1tWSQG0N6eUkAy', type: 'fldes2LEUrVdlP7Up', country: 'fld84xLhorQohiqdP',
  taxFiles: 'fldCOUwOIKFbRoN3Y', form: 'fldKPWUWwRlr5ZkPb', signed: 'fldsBaTiv4gErj1lV', valid: 'fldt7dHXfmeaq5U1l', checked: 'fldUqLitN4s8iXMZs',
  eft: 'fldIp8XN4wpvm4wxU', voidChk: 'fldF9c4eEN8fcZdcT', accNo: 'fld7CcxKZHgs5fzvP', routing: 'fldYJ1PlmWbdyubu9', transit: 'fldMjcLFjjvl4sqyM',
  insStatus: 'fldGA6jUmGH6bxYrN', insExp: 'fldVP9kAhoNIyq3mS', coi: 'fldNTqtWxhTl5a4bX', added: 'fldTAF0xqoJSqNo5h', insCheck: 'fldC2J46HJGu6SoGD', coiRead: 'fldM0RJaRAUwTPa7W',
  wcbUntil: 'fldDSJOdV8t1mXm1D', wcbFiles: 'fldNN8fszqaXs96rY', exempt: 'fldfebLYNn6ydRBEQ', onb: 'fldE4zbEEO7uNwEhu', signedOn: 'fldQYlvGD11cYyYCI', contract: 'fldTndxB6ExL541w6', log: 'fldgcvoEY4jGCTuzY', e1: 'fldNqCuxttmg4GsWn', acct: 'fldB4gpgkg6jC5SiT'};
const OPEN_INST = /UPCOMING|CONFIRMED|NEED CONFIRMATION|TBD|WORK IN PROGRESS|NEED INVOICE|INVOICE RECEIVED|REVISED/i;
const DEAD = /CANCEL|TEST PROJECT|PAID/i;
const NOT_PARTNER = /AGC CLIENT|POTENTIAL CLIENT|Dormant Client|INTRO EMAIL SENT|No Longer At This Company|IGNORE|CLOSED|AREA 51|Wallpaper|Painting Company/i;
const HANDS_OFF = new Set(['17329', '17334', '19043', '19072']);
const tz = 'America/Edmonton';
const ymd = d => { try { return d.toLocaleDateString('en-CA', {timeZone: tz}); } catch (e) { return d.toISOString().slice(0, 10); } };
const today = ymd(new Date());
const addDays = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const longDate = iso => { try { return new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', {timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric'}); } catch (e) { return iso; } };
const MONTHS = {january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12};
const parseLong = t => { const m = S(t).match(/([A-Z][a-z]+)\.?\s+(\d{1,2}),?\s+(\d{4})/); if (!m || !MONTHS[L(m[1])]) return ''; return m[3] + '-' + String(MONTHS[L(m[1])]).padStart(2, '0') + '-' + String(m[2]).padStart(2, '0'); };
const core = name => L(name).split(/\s+[-–|\/]\s+/)[0].normalize('NFD').replace(/\bo\/?a\b.*$/, '').replace(/[^a-z0-9 ]+/g, ' ')
  .replace(/\b(inc|ltd|ltee|corp|corporation|co|company|llc|the|and)\b/g, ' ').replace(/\s+/g, ' ').trim();

function check(r, lastInstall, bankElsewhere) {
  const open = [], onFile = [], why = [], cant = [];
  const company = S(r.getCellValueAsString(IF.company));
  const country = S(r.getCellValueAsString(IF.country));
  const us = /USA|UNITED STATES/i.test(country), ca = /CANADA/i.test(country);
  if (!us && !ca) cant.push('country is ' + (country || 'empty') + ': no US / Canada rule to apply');
  const until = lastInstall && lastInstall > today ? lastInstall : today;
  // ---- 1) tax form (same reading as 🤝 PARTNER ONBOARDING) ----
  if (us || (ca && CA_NEEDS_W8)) {
    const files = r.getCellValue(IF.taxFiles) || [];
    const checkedTxt = S(r.getCellValueAsString(IF.checked));
    const lastLine = checkedTxt.split('\n').filter(Boolean).pop() || '';
    const allRead = files.length && files.every(f => checkedTxt.includes(f.id));
    const form = S(r.getCellValueAsString(IF.form)), valid = S(r.getCellValue(IF.valid)).slice(0, 10);
    const want = us ? 'Form W-9' : 'Form W-8BEN-E (company) or W-8BEN (individual)';
    if (!files.length) { open.push(want); why.push('no tax form PDF on file'); }
    else if (!allRead) { open.push(want + ' (the one you sent is still being checked)'); why.push('tax form on file, not read yet'); }
    else if (/⚠️/.test(lastLine) && !/EXPIRED/.test(lastLine)) { open.push('a corrected ' + want); why.push('tax form rejected: ' + lastLine.split(' · ').slice(2).join(' · ').slice(0, 120)); }
    else if ((valid && valid < today) || /EXPIRED/.test(lastLine)) { open.push('a new ' + want + ' (the one on file expired)'); why.push('tax form expired ' + valid); }
    else if (us && !/W-?9/i.test(form)) { open.push(want); why.push('US partner but the form on file reads as ' + (form || 'unknown')); }
    else if (ca && !/W-?8/i.test(form)) { open.push(want); why.push('Canadian partner but the form on file reads as ' + (form || 'unknown')); }
    else onFile.push(form || 'tax form');
  }
  // ---- 2) banking (presence only) ----
  const bank = !!r.getCellValue(IF.eft) || (r.getCellValue(IF.voidChk) || []).length > 0 || (!!S(r.getCellValue(IF.accNo)) && (!!S(r.getCellValue(IF.routing)) || !!S(r.getCellValue(IF.transit))));
  if (us || ca) {
    if (bank || bankElsewhere) onFile.push((us ? 'ACH' : 'EFT') + ' banking');
    else { open.push('banking for ' + (us ? 'ACH' : 'EFT') + ' payments'); why.push('no banking on file'); }
  }
  // ---- 3) certificate of insurance through the last install ----
  const insS = S(r.getCellValueAsString(IF.insStatus));
  const rl = S(r.getCellValue(IF.insCheck)).split('\n').filter(x => /🔎 COI read:/.test(x)).pop() || '';
  if (r.getCellValue(IF.exempt)) onFile.push('insurance (exempt)'); // Chris, Dec 27 2026 (relay recj775WhcVMZlmts): INSURANCE EXEMPT partners are set up without insurance
  else if (/N\/A/.test(insS)) onFile.push('insurance (waived by AGC)');
  else {
    const pdfs = r.getCellValue(IF.coi) || [], exp = S(r.getCellValue(IF.insExp)).slice(0, 10), added = S(r.getCellValueAsString(IF.added));
    const readIds = S(r.getCellValue(IF.coiRead));
    const unread = pdfs.filter(p => !readIds.includes(p.id));
    const readerFix = ((rl.match(/· fix: (.+)$/) || [])[1] || '').trim();
    const readerOK = (/· APPROVED\s*$/.test(rl) || /AGC LLC named as additional insured/.test(rl)) && !readerFix && /^YES$/i.test(added);
    const notCoi = /not a certificate of insurance|declarations page|could not find a valid certificate/i;
    if (!pdfs.length && !exp) { open.push('a certificate of insurance that covers your installs through ' + longDate(until)); why.push('no COI on file'); }
    else if (unread.length && !(exp && exp >= until && readerOK)) { open.push('a current certificate of insurance (we could not confirm the one on file)'); why.push(unread.length + ' COI file(s) not read yet'); }
    else if (readerFix && notCoi.test(readerFix)) { open.push('a certificate of insurance (ACORD 25)'); why.push('reader: ' + readerFix.slice(0, 120)); }
    else if (!exp) { open.push('a certificate of insurance with a clear expiry date'); why.push('no expiry date read'); }
    else if (exp < until) { open.push('a certificate of insurance that covers your installs through ' + longDate(until) + ' (the one on file ' + (exp < today ? 'expired' : 'ends') + ' on ' + longDate(exp) + ')'); why.push('COI ends ' + exp + ', last install ' + (lastInstall || 'none')); }
    else if (readerFix) { open.push('an updated certificate of insurance: ' + readerFix); why.push('reader fix'); }
    else if (AI_RULE === 'all' && !readerOK) { open.push('a certificate of insurance naming American Graphic Contractors LLC as ADDITIONAL INSURED'); why.push('AGC not named (added = ' + (added || 'empty') + ')'); }
    else if (!rl && pdfs.length) cant.push('COI on file but no reader verdict');
    else onFile.push('insurance certificate (to ' + longDate(exp) + ')');
  }
  // ---- 4) workers' comp / WCB letter we have that ends before the last install (nobody new is asked) ----
  let wcb = S(r.getCellValue(IF.wcbUntil)).slice(0, 10);
  if (!wcb) { const m = rl.match(/(?:covers? work (?:up )?to|valid (?:to|until|through)|expires?)\s+([A-Z][a-z]+\.? \d{1,2},? \d{4})/); if (m && /WCB|WorkSafe|WSIB|CNESST|clearance|workers/i.test(rl)) wcb = parseLong(m[1]); }
  if (false && wcb) { // Chris, Dec 27 2026 (relay recY9kQDNh3AehRiA): workers' comp is NOT onboarding, never in the 'all set' check (asked only as needed)
    const lbl = ca ? 'WorkSafeBC / WCB clearance letter' : "workers' comp certificate";
    if (wcb < until) { open.push('a ' + lbl + ' that covers your installs through ' + longDate(until) + ' (the one on file ends ' + longDate(wcb) + ')'); why.push('WCB / WC ends ' + wcb); }
    else onFile.push(lbl + ' (to ' + longDate(wcb) + ')');
  }
  // ---- 5) same company name on the papers ----
  const insured = ((rl.match(/, insured ([^)]+)\)/) || [])[1] || '').trim();
  // the reader says the NAMES differ (a sentence about the insured / issued to / name with 'rather than' or 'different'): OPEN.
  // 'o/a', numbered companies and spelling differences are fine (Dec 24 list): one shared word of the business name is enough.
  const nameSentence = rl.split(/\.\s+(?=[A-Z][a-z])/).find(x => /\b(?:insured (?:is|as)|issued to|named|names? (?:is|are|on))\b[^;]{0,140}?\b(?:rather than|instead of|different|does not match|doesn't match)/i.test(x));
  const GENERIC = /^(signs?|graphics?|designs?|media|installs?|installations?|services?|solutions|group|enterprises|marketing|printing|imaging|holdings|ontario|alberta|canada|inc|ltd|llc|corp)$/;
  const toks = n => L(n).split(/\s+[-\u2013|\/]\s+/)[0].normalize('NFD').replace(/[^a-z0-9 ]+/g, '').split(/\s+/).filter(w => w.length >= 4 && !GENERIC.test(w));
  const flat = n => L(n).normalize('NFD').replace(/[^a-z0-9]+/g, '');
  if (nameSentence) { open.push('the same company name on your insurance and your other papers'); why.push('reader: ' + nameSentence.trim().slice(0, 140)); }
  else if (insured && toks(company).length && !toks(company).some(w => flat(insured).includes(w))) { cant.push('insured name ' + insured + ' vs ' + company); }
  // ---- 6) signed agreement (off until Chris answers) ----
  if (AGREEMENT_RULE === 'on' && !S(r.getCellValue(IF.signedOn)) && !(r.getCellValue(IF.contract) || []).length) { open.push('the signed AGC partner agreement'); why.push('no signed agreement'); }
  const status = open.length ? '🟠 OPEN' : cant.length ? "❔ CAN'T TELL" : '✅ ALL CLEAR';
  return {status, open: [...new Set(open)], onFile, why, cant, company, country, lastInstall};
}


// ===== 📨 ONBOARDING FOLLOW-UP PLANNER (P3, Dec 27 2026, relays recY9kQDNh3AehRiA + rechGgiFCEsMeZsP0) =====
// Chris's rules: ONE follow-up email listing every open onboarding step (shared ALL CLEAR rules, no workers' comp);
// first one 2 business days after the PORTAL WELCOME email, then every 7 days while a step is open; skipped while the
// PENDING PAYMENT REMINDER covers the partner (a bill waiting and not ready to pay); signed agreement asked only of partners
// whose first job is less than 3 months ago (can't tell = listed, never guessed). Draft only, from AGC Accounting, Flavz + Chris.
const bizDays = (a, b) => { let n = 0; const d = new Date(a + 'T12:00:00Z'), e = new Date(b + 'T12:00:00Z'); while (d < e) { d.setUTCDate(d.getUTCDate() + 1); const w = d.getUTCDay(); if (w !== 0 && w !== 6) n++; } return n; };
const addMonths = (iso, m) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCMonth(d.getUTCMonth() + m); return d.toISOString().slice(0, 10); };
const PPR = /INVOICE RECEIVED|NEED REVISED INVOICE/i;
const pq = await P.selectRecordsAsync({fields: Object.values(F)});
const iq = await I.selectRecordsAsync({fields: Object.values(IF)});
const lastInstall = new Map(), used = new Set(), firstJob = new Map(), bill = new Set();
for (const p of pq.records) {
  const st = S(p.getCellValueAsString(F.status)), ist = S(p.getCellValueAsString(F.instStatus)), n = S(p.getCellValueAsString(F.agc));
  const d = S(p.getCellValue(F.date)).slice(0, 10), made = S(p.getCellValue(F.created)).slice(0, 10);
  const links = [...(p.getCellValue(F.inst) || []), ...(p.getCellValue(F.inst2) || [])];
  const isTest = p.getCellValue(F.test) || /\bTEST\b|SAMPLE PROJECT/i.test(S(p.getCellValueAsString(F.title)));
  if (isTest || HANDS_OFF.has(n)) continue;
  // first job: the earliest install date (or creation date when no install date) of any real, not cancelled project
  if (!/CANCEL/i.test(st)) { const f = d || made; if (f) for (const l of links) if (!firstJob.has(l.id) || f < firstJob.get(l.id)) firstJob.set(l.id, f); }
  if (DEAD.test(st) || !OPEN_INST.test(ist)) continue;
  for (const l of links) { used.add(l.id); if (d && d >= today && d > (lastInstall.get(l.id) || '')) lastInstall.set(l.id, d); if (PPR.test(ist)) bill.add(l.id); }
}
const partners = iq.records.filter(r => used.has(r.id) && !NOT_PARTNER.test(r.getCellValueAsString(IF.type)) && !/\btest\b|testerson/i.test(r.getCellValueAsString(IF.company)));
const hasBank = r => !!r.getCellValue(IF.eft) || (r.getCellValue(IF.voidChk) || []).length > 0 || (!!S(r.getCellValue(IF.accNo)) && (!!S(r.getCellValue(IF.routing)) || !!S(r.getCellValue(IF.transit))));
const bankCos = new Set(iq.records.filter(hasBank).map(r => L(r.getCellValueAsString(IF.company))).filter(Boolean));
const threeMonthsAgo = addMonths(today, -3);
const rows = [];
for (const r of partners) {
  const fj = firstJob.get(r.id) || '';
  AGREEMENT_RULE = fj && fj <= threeMonthsAgo ? 'off' : 'on';
  const x = check(r, lastInstall.get(r.id) || '', bankCos.has(L(r.getCellValueAsString(IF.company))));
  const logTxt = S(r.getCellValueAsString(IF.log));
  const welcome = ((logTxt.match(/(\d{4}-\d{2}-\d{2}) · 🚀 PORTAL WELCOME sent/) || [])[1]) || '';
  const lastFu = ((logTxt.match(/(\d{4}-\d{2}-\d{2}) · 📨 ONBOARDING FOLLOW-UP drafted/) || [])[1]) || '';
  const emails = [IF.acct, IF.e1].flatMap(f => (S(r.getCellValueAsString(f)).match(/[A-Z0-9._%+'-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || []).map(L));
  const payOpen = x.open.some(o => /^(Form W|a new Form W|a corrected Form W|banking)/.test(o));
  let plan;
  if (!x.open.length) plan = x.cant.length ? "CAN'T TELL (nothing asked): " + x.cant.join('; ') : 'ALL CLEAR (nothing to ask)';
  else if (bill.has(r.id) && payOpen) plan = 'SKIP: the weekly PENDING PAYMENT REMINDER covers them (bill waiting)';
  else if (!welcome) plan = 'WAITS: no PORTAL WELCOME email on record yet';
  else if (!emails.length) plan = 'NO EMAIL on file: ask by phone';
  else if (!lastFu) plan = bizDays(welcome, today) >= 2 ? 'DUE NOW (first follow-up)' : 'first follow-up on ' + (() => { let d = welcome; while (bizDays(welcome, d) < 2) { const z = new Date(d + 'T12:00:00Z'); z.setUTCDate(z.getUTCDate() + 1); d = z.toISOString().slice(0, 10); } return d; })();
  else plan = lastFu <= addDays(today, -7) ? 'DUE NOW (weekly follow-up)' : 'next follow-up on ' + addDays(lastFu, 7);
  rows.push({company: x.company, id: r.id, first: fj || "can't tell", agreement: !fj ? "can't tell when they started" : AGREEMENT_RULE === 'on' ? 'asked (new partner)' : 'not asked (3+ months)', welcome: welcome || 'none', open: x.open, plan});
}
const groups = {};
for (const x of rows) { const k = x.plan.replace(/ on \d{4}-\d{2}-\d{2}$/, ' on a date').replace(/:.*$/, ''); groups[k] = (groups[k] || 0) + 1; }
const noStart = rows.filter(x => x.first === "can't tell");
const out = 'ONBOARDING FOLLOW-UP PLAN (read only) ' + today + ' · ' + rows.length + ' partners on open jobs · ' + JSON.stringify(groups) +
  "\nSTART DATE UNKNOWN (agreement rule can't be applied): " + noStart.length + (noStart.length ? ' · ' + noStart.map(x => x.company).join(', ') : '') + '\n' +
  rows.sort((a, b) => a.plan.localeCompare(b.plan)).map(x => '• ' + x.company + ' (' + x.id + ') · first job ' + x.first + ' · welcome ' + x.welcome + ' · ' + x.plan + (x.open.length ? '\n   OPEN: ' + x.open.join(' | ') : '') + ' · agreement ' + x.agreement).join('\n');
console.log(out); output.set('status', out.slice(0, 95000));
