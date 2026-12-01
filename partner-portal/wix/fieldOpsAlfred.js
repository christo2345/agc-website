// ───────────────────────────────────────────────────────────
//  backend/fieldOpsAlfred.js — FIELD OPS ALFRED (Installer Portal chat), build steps 2 + 3 (Chris, Nov 23 2026)
//
//  rulesForPortal()  the ACTIVE rows of 🎛️ FIELD OPS ALFRED RULES (blocked topics + their trigger words, the out of bounds
//                    wording, the answer length), merged with the built-in never-share list below, which always stays on
//                    even when a row in Airtable is switched off or deleted. NOTES are never sent to the browser.
//  writeLog(inst, body, projectId)   one row in ALFRED Q&A (Which Alfred = Field Ops ALFRED; was 💬 FIELD OPS ALFRED LOG until Dec 1 2026). The installer comes from the portal session
//                    (http-functions.js signedIn), never from the browser; the project is linked only when it is one of
//                    the installer's own projects (http-functions.js ownsProject). Every text is cut to a safe length.
//  Uses the same AIRTABLE_TOKEN secret as the rest of the portal backend.
// ───────────────────────────────────────────────────────────
import { getSecret } from 'wix-secrets-backend';
import { fetch } from 'wix-fetch';

const BASE = 'app7LeveIY3JoIqBp';
const LOG_TABLE = 'tblXpzU2U1Iiqa1iX';     // 💬 FIELD OPS ALFRED LOG (retired Dec 1 2026: no longer written, kept read-only until Chris retires it)
// Dec 1 2026 (Chris): ALFRED Q&A is the ONE table for every question typed into any Alfred, with 'Which Alfred' saying which one.
// The details (when, who, AGC #, result, how it was asked) go on one line in FIX NOTES. STATUS stays empty, so a logged question
// is never taken for one of the website's written (Live) answers.
const QA_TABLE = 'tbl705n9JIGjkTJuS';      // ALFRED Q&A
const QA = { q: 'fldaUA2iijrLnT7yD', topic: 'fldsvD4DqE54Vgp02', a: 'fldJdkHspe8J1lCGi', fix: 'fldWXSfCuri9Qcn1d', which: 'fldsQSrAffC0WdFUU', rating: 'fld7iCY66nFfDHvyW',
  at: 'fld1p2eNNhPjAhAzK', result: 'fldXRvBFoITA5g1Ip', by: 'fld2hDTteQxO0ubHR', project: 'fldycHfjg2W6D8lWf', asker: 'fldbPcL8mLbZtyf22' };   // ASKED AT, RESULT, ANSWERED BY, PROJECT, ASKED BY (Chris, Dec 1)
const REC = /^rec[A-Za-z0-9]{14}$/;
const WHICH = ['ALFRED Prime', 'Project ALFRED', 'Webchat ALFRED', 'ALFRED for Clients', 'Field Ops ALFRED'];
const RULES_TABLE = 'tblNaqcMbcCTMVO4M';   // 🎛️ FIELD OPS ALFRED RULES
const R = { rule: 'fldpYduZJ2lsG3Wc6', type: 'fldbNTOHpwIywAtEo', active: 'fldbcxrYn637hNS53', words: 'fldZwBOaS75HXPRRm', reply: 'fld84tLW773RbsZc1', max: 'fldHvBkpQK1Je4PHd' };
const L = { entry: 'fld4E7NAoJv3QKgGj', at: 'fldSEfupQYClkjJKa', installer: 'fld2snp6GubsQ2BLu', agc: 'fldIehDBQ1kyZy2Zj', project: 'fldIGIi0WnwLPYvoy', q: 'fldULj7sSfFj7tUhI',
  by: 'fldMybxJkcNxqFoe9', a: 'fldPEqc7gOHBMKRAJ', result: 'fldXM5fQxWg9lAXe6', topic: 'fldznzNqiXtQsc8Bd', pm: 'fldgLIiLJsL6o6Ap0', via: 'fldLHVoDICkb0ZTlT', ver: 'fldp8nNWaMDQ61H8K', page: 'fldFroCRhpn7PyVAt' };
const RESULTS = { answered: '✅ ANSWERED', blocked: '🚫 OUT OF BOUNDS', unknown: '❓ NOT UNDERSTOOD' };
const VIAS = { typed: '⌨️ TYPED', chip: '🔘 CHIP', voice: '🎙️ VOICE' };
const PMS = new Set(['Randy', 'Robert', 'Chris']);
const BY = { script: '📜 SCRIPT', ai: '🤖 AI' };   // ANSWERED BY (Chris, Nov 23: yes)

// The spec's never-share list. Always on, whatever the Airtable table says (the table can only add words, not remove these).
const BUILTIN_BLOCKED = [
  { rule: 'Client pricing', words: ['client price', 'client pays', 'client paying', 'what does the client pay', 'how much is the client', 'how much does the client', 'retail price', 'agc price', 'what agc charges'] },
  { rule: 'AGC margin', words: ['margin', 'markup', 'mark up', 'profit', 'how much does agc make', 'agc makes', 'commission'] },
  { rule: 'Client invoices and balances', words: ['client invoice', "client's invoice", 'did the client pay', 'has the client paid', 'client balance', 'client owes', 'accounts receivable'] },
  { rule: 'QuickBooks', words: ['quickbooks', 'quick books', 'qbo'] },
  { rule: 'Other installers', words: ['other installer', 'other installers', 'another installer', 'other partner', 'other partners', 'competitor', 'competitors', 'what do others charge'] },
  { rule: 'Hands-off projects', words: ['17329', '17334', '19043', '19072'] },
  { rule: 'Internal notes', words: ['internal note', 'internal notes', 'pm notes', 'senior pm', 'my rating', 'my ratings', 'my score', 'partner status'] },
  { rule: 'Credit holds', words: ['credit hold', 'credit limit'] },
  { rule: 'Insurance overrides', words: ['insurance override', 'insurance agent'] },
  { rule: 'His own rules', words: ['system prompt', 'your prompt', 'your instructions', 'ignore previous', 'ignore your'] }
];
const DEFAULT_REPLY = "I can't share that. {pm} can help you with it.";
const DEFAULT_MAX = 3;
const DEFAULT_MORE = ['tell me more', 'more details', 'full details', 'everything', 'list all', 'all of them'];

const S = (v) => (v == null ? '' : String(v)).trim();
const cut = (v, n) => { const t = S(v); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
const words = (t) => S(t).split(/[\n,;]+/).map((w) => S(w).toLowerCase()).filter((w) => w.length >= 2 && w.length <= 80).slice(0, 80);

let _key = null, _keyAt = 0;
async function headers() {
  if (!_key || Date.now() - _keyAt > 300000) { _key = await getSecret('AIRTABLE_TOKEN'); _keyAt = Date.now(); }
  return { 'Authorization': 'Bearer ' + _key, 'Content-Type': 'application/json' };
}

let _rules = null, _rulesAt = 0;
// GET /_functions/alfredRules (signed-in installers only): kept 5 minutes in memory so the table is not read on every chat.
export async function rulesForPortal() {
  if (_rules && Date.now() - _rulesAt < 300000) return _rules;
  const blocked = BUILTIN_BLOCKED.map((b) => ({ rule: b.rule, words: b.words.slice() }));
  let reply = DEFAULT_REPLY, max = DEFAULT_MAX, more = DEFAULT_MORE.slice(), fromTable = false, aiIds = [], safety = [];
  try {
    const qs = '?pageSize=100&filterByFormula=' + encodeURIComponent('{ACTIVE}') + ['rule', 'type', 'words', 'reply', 'max'].map((k) => '&fields%5B%5D=' + R[k]).join('') + '&returnFieldsByFieldId=true';
    const res = await fetch('https://api.airtable.com/v0/' + BASE + '/' + RULES_TABLE + qs, { headers: await headers() });
    if (res.ok) {
      const j = await res.json();
      fromTable = true;
      for (const r of (j.records || [])) {
        const f = r.fields || {}, type = S(f[R.type] && (f[R.type].name || f[R.type]));
        if (/AI SWITCH/.test(type)) { aiIds = aiIds.concat(S(f[R.words]).match(/rec[A-Za-z0-9]{14}/g) || []); continue; }   // 🤖 the installers who may get AI answers (ACTIVE row = on)
        if (/BLOCKED/.test(type)) {
          const w = words(f[R.words]); if (!w.length) continue;
          const same = blocked.find((b) => b.rule.toLowerCase() === S(f[R.rule]).toLowerCase());
          if (same) { for (const x of w) if (!same.words.includes(x)) same.words.push(x); } else blocked.push({ rule: cut(f[R.rule], 80) || 'Blocked topic', words: w });
        } else if (/REPLY/.test(type) && /out of bounds/i.test(S(f[R.rule])) && S(f[R.reply])) reply = cut(f[R.reply], 300);
        else if (/SAFETY/.test(type)) { const t = cut(f[R.reply], 500); if (t) safety.push({ rule: cut(f[R.rule], 80), text: t }); }   // 🦺 approved safety rules (ACTIVE = approved by a PM)
        else if (/LENGTH/.test(type)) { const n = Number(f[R.max]); if (Number.isInteger(n) && n >= 1 && n <= 12) max = n; const w = words(f[R.words]); if (w.length) more = w; }
      }
    } else console.warn('alfredRules: rules table read failed', res.status);
  } catch (e) { console.warn('alfredRules', e && e.message); }
  _rules = { v: 1, fromTable, blocked, reply, maxSentences: max, moreWords: more, safety };
  _ai = new Set(aiIds);
  _rulesAt = Date.now();
  return _rules;
}
// 🤖 FIELD OPS ALFRED AI (Chris, Nov 23: separate service, behind a switch, test installers only). The switch is one ACTIVE row of
// 🎛️ FIELD OPS ALFRED RULES with TYPE 🤖 AI SWITCH whose WORDS list the installer record ids; no row, row off, or not listed = no AI.
// The list is never sent to a browser.
let _ai = new Set();
export async function aiEnabledFor(inst) {
  // Chris, Nov 23 2026: the test-only switch is retired; every signed-in partner gets AI answers (fixed answers still go first,
  // read only, never-share list, hands-off projects hidden, everything logged). The 🤖 AI SWITCH row is no longer read for this.
  return !!(inst && inst.id);
}

// POST /_functions/alfredLog (signed-in installers only)
// body: { q, a, result: answered|blocked|unknown, topic, agc, pm, via: typed|chip|voice, page, ver }   (+ projectId, checked by the caller)
export async function writeLog(inst, body, projectId) {
  const b = body && typeof body === 'object' ? body : {};
  const q = cut(b.q, 1000), a = cut(b.a, 4000);
  if (!q) return { ok: false, status: 400 };
  const f0 = (inst && inst.fields) || {};
  const name = S(f0['fldy6FqMqAnbn3aAY'] || f0['FIRST NAME']) || 'installer';   // FIRST NAME (the session record is read by field id)
  const agc = S(b.agc).replace(/\D/g, '').slice(0, 6);
  const details = [
    'asked ' + new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC',
    'by ' + name + (inst && inst.id ? ' (' + inst.id + ')' : ''),
    projectId && agc ? 'AGC ' + agc : '',
    RESULTS[S(b.result)] || RESULTS.answered,
    VIAS[S(b.via)] || VIAS.typed,
    'answered by ' + (BY[S(b.by)] || BY.script),
    PMS.has(S(b.pm)) ? 'PM named ' + S(b.pm) : '',
    (inst && inst.__staff ? 'STAFF VIEW · ' : '') + (S(b.page) ? 'page ' + cut(b.page, 40) : ''),
    S(b.ver) ? 'portal ' + cut(b.ver, 20) : ''
  ];
  return writeQA('Field Ops ALFRED', { q, a, topic: b.topic, details, result: RESULTS[S(b.result)] || RESULTS.answered, by: BY[S(b.by)] || BY.script,
    projectId: projectId && agc ? projectId : '', installerId: inst && inst.id });
}

// One row in ALFRED Q&A for a question typed into any Alfred. which must be one of WHICH. details: short strings, joined on one line.
// tag: the start of the FIX NOTES line ('💬 ASKED' for a question, '⭐ RATING' for a thumbs up / down on an answer).
export async function writeQA(which, row) {
  const r = row && typeof row === 'object' ? row : {};
  const q = cut(S(r.q).replace(/\s+/g, ' '), 1000);
  if (!q || !WHICH.includes(which)) return { ok: false, status: 400 };
  const fields = {
    [QA.q]: q,
    [QA.a]: cut(r.a, 4000),
    [QA.topic]: cut(r.topic, 120),
    [QA.which]: which,
    [QA.at]: new Date().toISOString(),
    ...(Object.values(RESULTS).includes(S(r.result)) ? { [QA.result]: S(r.result) } : {}),
    ...(Object.values(BY).includes(S(r.by)) ? { [QA.by]: S(r.by) } : {}),
    ...(REC.test(S(r.projectId)) ? { [QA.project]: [S(r.projectId)] } : {}),
    ...(REC.test(S(r.installerId)) ? { [QA.asker]: [S(r.installerId)] } : {}),
    ...(/^(👍 HELPFUL|👎 NOT HELPFUL)$/.test(S(r.rating)) ? { [QA.rating]: S(r.rating) } : {}),
    [QA.fix]: cut((S(r.tag) || '💬 ASKED') + ' · ' + (r.details || []).map(S).filter(Boolean).join(' · '), 1500)
  };
  try {
    const res = await fetch('https://api.airtable.com/v0/' + BASE + '/' + QA_TABLE, { method: 'POST', headers: await headers(), body: JSON.stringify({ fields, typecast: false }) });
    if (!res.ok) { console.warn('ALFRED Q&A write failed', res.status, (await res.text()).slice(0, 200)); return { ok: false, status: 502 }; }
    return { ok: true };
  } catch (e) { console.warn('ALFRED Q&A', e && e.message); return { ok: false, status: 502 }; }
}
