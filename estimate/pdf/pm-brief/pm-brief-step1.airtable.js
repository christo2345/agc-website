// 🧑‍💼 PM BRIEF · step 1 (reads only). Dec 10 2026 (Chris: "build it automatically for EVERY new project right after PARSE / MULTI PARSE
// creates it, rollouts: one brief on the master"). Picks ONE project made by PARSE / MULTI PARSE in the last 3 days (EMAIL LINK
// 'via Missive (PARSE)' / '(MULTI PARSE)'), never a sub-project (its master gets the one brief), never hands-off 17329 17334 19043 19072,
// never CANCELLED / TEST, not done yet (🔁 PROCESSED MESSAGES 'PM BRIEF|<record>'), and only once its Google Drive folder exists.
// Input only = an AGC # makes that one (any age, test projects allowed); force = yes makes it again.
// Gathers for the AI: the project, the client's emails, similar past AGC jobs (installer, crew, hours, AGC price, installer cost,
// closeout and pricing notes), installers in the same province (rating, rate, insurance), the RATE CARD.
const c = input.config();
const S = v => (v == null ? '' : String(v)).trim();
const HANDS_OFF = ['17329', '17334', '19043', '19072'];
const API = 'https://public.missiveapp.com/v1', MH = {'Authorization': 'Bearer ' + input.secret('MISSIVE_TOKEN')};
const AGCRE = /@(americangraphiccontractors|canadiangraphiccontractors)\.com$/i;
const F = {agc: 'fldun3cFC3XoZgKbq', title: 'fldX3JuLARQL4lEek', status: 'fld8AMx5M1isDckxq', email: 'fldGgU9qVxgJr5dRN', created: 'fldR9kpVrDhs6bAai',
  related: 'fldI2FqnJthPPIgyP', pm: 'fldrb3xNJ25Q9pe3t', scope: 'fldWxbPDwPkTIGcS7', storeNames: 'fldX01rRv3O4xyjFR', storeAddr: 'fld5F8Fvc5aRDInkI',
  client: 'fldYIsVYN4DYeFKqD', contacts: 'flddK4Ts2WeaWQFdk', drive: 'fldh6n53Exf6HA9HU', date: 'fldA1kSKZSDYL7mpp', inst: 'fld2vCkGYGAFZg7vY',
  total: 'fld6QwDlpronKay94', pnotes: 'fld738PJD3yBbp9tN', close: 'fldRTlFLkUDJr3rvJ', cur: 'fldsxautsDX6N9pu4', instNotes: 'fld05Yc8oSmKtNRRB', clientEmail: 'fldJFGiZPQGFTXGue',
  d1: 'fldFxz9bwE8VWIFXd', d2: 'flde3Se6Ora7aIE02', d3: 'fldfhDsZW2ES8baXI', d4: 'fldhDzla1CoiYzDfl', d5: 'fldcoahmObooC1xad',
  p1: 'fldqiMVIQvbD4q4i6', p2: 'fldAUjIqAoYNjbBto', p3: 'fldxDVHBrzJcEKwSt', p4: 'fldBDNgZS49xljTSB', p5: 'fldWltwp6ZKeoQJe1',
  b1: 'fldAdNo8fxI0jPQlO', b2: 'fld1mB0vysvgm9MoP', b3: 'fld8fAYeEVw9lSvHL', b4: 'fldGRGtWxwk4WeIHR', b5: 'fldSa7qr6xQQcQVq4'};
const out = {go: 'no', reason: '', projectId: '', agc: '', title: '', pm: '', conv: '', folder: '', context: '', meta: '{}'};
const isSub = t => /^\s*\d{5}\s*(\(\d{5}\)|\/\s*\d{5}\s*\/)/.test(t);
const isMaster = r => /MASTER/.test(r.getCellValueAsString(F.status)) || /- MASTER\s*$/i.test(S(r.getCellValueAsString(F.title)));
const folderOf = r => { const m = S(r.getCellValueAsString(F.drive)).replace(/\\/g, '').match(/folders\/([A-Za-z0-9_-]{10,})/); return m ? m[1] : ''; };
const plain = h => S(h).replace(/<blockquote[\s\S]*$/i, ' ').replace(/<div[^>]*class="?[^">]*(gmail_quote|missive_quote|OutlookMessageHeader)[\s\S]*$/i, ' ')
  .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|tr|h\d)>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'")
  .replace(/&quot;/g, '"').replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
const cutQuote = t => { const m = t.search(/\n\s*(-{5,}\s*Forwarded message|Begin forwarded message|On\s.{5,200}?wrote:|-{2,}\s*Original Message|From:\s.+\n\s*(Sent|Date):|_{10,})/i); return (m >= 0 ? t.slice(0, m) : t).trim(); };
const money = v => (typeof v === 'number' && v) ? v : 0;
const PROV = {QC: 'QUEBEC', ON: 'ONTARIO', AB: 'ALBERTA', BC: 'BRITISH COLUMBIA', MB: 'MANITOBA', SK: 'SASKATCHEWAN', NS: 'NOVA SCOTIA', NB: 'NEW BRUNSWICK', NL: 'NEWFOUNDLAND', PE: 'PRINCE EDWARD ISLAND'};
const CITY = [[/montr[eé]al|laval|longueuil|qu[eé]bec|gatineau|sherbrooke|trois-rivi|boisbriand|levis|lévis/i, 'QUEBEC'], [/toronto|ottawa|mississauga|hamilton|london|kitchener|waterloo|windsor|brampton|markham|vaughan|etobicoke|barrie|kingston|sudbury|niagara/i, 'ONTARIO'],
  [/calgary|edmonton|red deer|lethbridge/i, 'ALBERTA'], [/vancouver|surrey|burnaby|victoria|kelowna|richmond, ?bc/i, 'BRITISH COLUMBIA'], [/winnipeg/i, 'MANITOBA'], [/regina|saskatoon/i, 'SASKATCHEWAN'], [/halifax/i, 'NOVA SCOTIA']];
const provOf = txt => { const t = S(txt); const m = t.match(/\b(QC|ON|AB|BC|MB|SK|NS|NB|NL|PE)\b\s*[A-Z]\d[A-Z]?/) || t.match(/,\s*(QC|ON|AB|BC|MB|SK|NS|NB|NL|PE)\b/); if (m) return PROV[m[1]];
  for (const [re, p] of CITY) if (re.test(t)) return p; for (const p of Object.values(PROV)) if (new RegExp('\\b' + p + '\\b', 'i').test(t)) return p; return ''; };
const STOP = new Set('with from that this have will your their into installation install installs installed project projects store stores location locations please thanks thank would could should about there these those them they then than what when where which while also each units unit more just only been were being other plus over under need needs needed send request quote price pricing estimate rough details below above hello hope doing ready holidays agc semi perm displays display'.split(' '));
const words = t => S(t).toLowerCase().replace(/[^a-z0-9àâçéèêëîïôûùüÿ ]+/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !STOP.has(w) && !/^\d+$/.test(w));

async function main() {
  const P = base.getTable('tblziZ2NmNH2m3HfJ');
  const q = await P.selectRecordsAsync({fields: Object.values(F)});
  const pk = await base.getTable('tblBY5uiFLoDMsxtq').selectRecordsAsync({fields: ['fldDvmVpPi0NUxlS7']});
  const done = new Set(pk.records.map(r => S(r.getCellValue('fldDvmVpPi0NUxlS7'))).filter(k => /^PM BRIEF\|/.test(k)).map(k => k.split('|')[1]));
  const num = r => S(r.getCellValueAsString(F.agc)), ttl = r => S(r.getCellValueAsString(F.title));
  const only = S(c.only).replace(/\D/g, ''), force = /^y/i.test(S(c.force));
  let pick = null, waiting = [];
  const masterOf = r => { if (isMaster(r) || !isSub(ttl(r))) return r; const m = ttl(r).match(/^\s*\d{5}\s*(?:\((\d{5})\)|\/\s*(\d{5})\s*\/)/); const mn = m && (m[1] || m[2]);
    return (mn && q.records.find(x => num(x) === mn)) || r; };
  if (only) {
    const r0 = q.records.find(r => num(r) === only); if (!r0) return 'AGC ' + only + ' not found';
    const r = masterOf(r0); const n = num(r);
    if (HANDS_OFF.includes(n)) return 'AGC ' + n + ' is hands-off: no PM BRIEF';
    if (done.has(r.id) && !force) return 'AGC ' + n + ' already has its PM BRIEF (force = yes to make it again)';
    pick = r;
  } else {
    const cands = q.records.filter(r => /via Missive \((MULTI )?PARSE\)/i.test(r.getCellValueAsString(F.email)) && Date.now() - new Date(S(r.getCellValue(F.created))).getTime() < 3 * 86400e3)
      .sort((a, b) => S(a.getCellValue(F.created)).localeCompare(S(b.getCellValue(F.created))));
    for (const r of cands) {
      const n = num(r), st = r.getCellValueAsString(F.status);
      if (HANDS_OFF.includes(n) || /CANCEL|TEST/i.test(st) || isSub(ttl(r)) || done.has(r.id)) continue;
      if (!folderOf(r)) { waiting.push(n); continue; }   // the Drive folder comes a minute after PARSE: next run
      pick = r; break;
    }
    if (!pick) return 'nothing to make' + (waiting.length ? ' (waiting for a Drive folder: ' + waiting.join(', ') + ')' : '');
  }
  const r = pick, n = num(r);
  const folder = S(c.folder) || folderOf(r);
  if (!folder) return 'AGC ' + n + ' has no Google Drive folder yet';
  out.projectId = r.id; out.agc = n; out.title = ttl(r); out.folder = folder;
  out.pm = (r.getCellValue(F.pm) || []).map(x => x.name).join(', ');

  // the project's own facts
  const det = ['d1', 'd2', 'd3', 'd4', 'd5'].map(k => S(r.getCellValueAsString(F[k]))).filter(Boolean).join('\n');
  const subs = isMaster(r) ? q.records.filter(x => x.id !== r.id && new RegExp('\\(' + n + '\\)|/\\s*' + n + '\\s*/').test(ttl(x)) && !/CANCEL/i.test(x.getCellValueAsString(F.status))) : [];
  const storesTxt = [r, ...subs].map(x => S(x.getCellValueAsString(F.storeNames)) + ' ' + S(x.getCellValueAsString(F.storeAddr))).join(' ; ');
  const prov = provOf(storesTxt) || provOf(ttl(r) + ' ' + S(r.getCellValueAsString(F.scope)) + ' ' + det);
  const clientIds = (r.getCellValue(F.client) || []).map(x => x.id);
  const proj = ['AGC ' + n + ' · ' + ttl(r), 'Status: ' + r.getCellValueAsString(F.status), 'Client: ' + r.getCellValueAsString(F.client) + ' · contacts: ' + r.getCellValueAsString(F.contacts),
    'Client currency: ' + r.getCellValueAsString(F.cur), 'PM: ' + out.pm, 'Install date: ' + (S(r.getCellValue(F.date)) || 'not set'), 'Province: ' + (prov || 'unknown'),
    'Stores: ' + (storesTxt.replace(/\s*;\s*$/, '').trim() || 'none linked yet') + (subs.length ? ' (' + subs.length + ' sub-projects under this master)' : ''),
    'SCOPE:\n' + S(r.getCellValueAsString(F.scope)).slice(0, 3000), 'DETAILS:\n' + det.slice(0, 2500), 'NOTES FOR INSTALLER:\n' + S(r.getCellValueAsString(F.instNotes)).slice(0, 1500)].join('\n');

  // the client's emails: the PARSE / MULTI PARSE log row has the Missive conversation
  let conv = '';
  try { const lq = await base.getTable('tblIrCegmCNp8mhYx').selectRecordsAsync({fields: ['fldFcoexjvKBJTGfa', 'fldj7sFIOe47pCiZw', 'fld6wof3yHtZ1SFyr'], sorts: [{field: 'fldHOYVSFY8l4NIUo', direction: 'desc'}]});
    const ids = new Set([r.id, ...subs.map(x => x.id)]);
    const row = lq.records.find(x => /^(PARSE|MULTI PARSE)$/.test(x.getCellValueAsString('fldFcoexjvKBJTGfa')) && (x.getCellValue('fld6wof3yHtZ1SFyr') || []).some(p => ids.has(p.id)) && /conversations\/[0-9a-f-]{20,}/i.test(x.getCellValueAsString('fldj7sFIOe47pCiZw')));
    if (row) conv = row.getCellValueAsString('fldj7sFIOe47pCiZw').match(/conversations\/([0-9a-f-]{20,})/i)[1]; } catch (e) { console.log('log: ' + e); }
  if (!conv) { // else the thread whose subject has the AGC #
    const emails = [...new Set(S(r.getCellValueAsString(F.clientEmail)).toLowerCase().split(/[\s,;]+/).filter(x => x.includes('@')))].slice(0, 3);
    for (const e of emails) { try { const rr = await fetch(API + '/conversations?all=true&limit=50&email=' + encodeURIComponent(e), {headers: MH}); if (!rr.ok) continue;
      const hit = ((await rr.json()).conversations || []).find(cv => new RegExp('(?<!\\d)' + n + '(?!\\d)').test(S(cv.subject) + ' ' + S(cv.latest_message_subject))); if (hit) { conv = hit.id; break; } } catch (e2) {} }
  }
  out.conv = conv;
  let mail = '';
  if (conv) { try {
    const mr = await fetch(API + '/conversations/' + encodeURIComponent(conv) + '/messages?limit=10', {headers: MH});
    const ms = mr.ok ? ((await mr.json()).messages || []) : [];
    const inb = ms.filter(m => m && !m.draft && !AGCRE.test(S(m.from_field && m.from_field.address))).sort((a, b) => (Number(a.delivered_at) || 0) - (Number(b.delivered_at) || 0)).slice(-4);
    if (inb.length) { const br = await fetch(API + '/messages/' + inb.map(m => encodeURIComponent(m.id)).join(','), {headers: MH});
      if (br.ok) { const bj = await br.json(); const full = (Array.isArray(bj.messages) ? bj.messages : [bj.messages]).filter(Boolean);
        mail = full.map(m => '--- from ' + S(m.from_field && (m.from_field.name || m.from_field.address)) + ':\n' + cutQuote('\n' + plain(m.body)).slice(0, 3500)).join('\n'); } }
    const fw = ms.filter(m => m && !m.draft && /^\s*(fwd?|fw)\s*:/i.test(S(m.subject))); // a forward from projects@ carries the client's email
    if (!mail && fw.length) { const br = await fetch(API + '/messages/' + encodeURIComponent(fw[0].id), {headers: MH}); if (br.ok) { const bj = await br.json(); const m = Array.isArray(bj.messages) ? bj.messages[0] : bj.messages; mail = '--- forwarded:\n' + plain(m && m.body).slice(0, 4000); } }
  } catch (e) { console.log('mail: ' + e); } }

  // similar past jobs: words of this request in their title (x3) or details (x1), same client +4, same province +2
  const kw = new Map(); words(ttl(r) + ' ' + S(r.getCellValueAsString(F.scope)) + ' ' + det + ' ' + mail.slice(0, 2000)).forEach(w => kw.set(w, (kw.get(w) || 0) + 1));
  const keys = [...kw.keys()];
  const scored = [];
  for (const x of q.records) {
    if (x.id === r.id || subs.some(s => s.id === x.id)) continue;
    const st = x.getCellValueAsString(F.status); if (/CANCEL|TEST/i.test(st) || /TEST PROJECT/i.test(ttl(x))) continue;
    const pr = ['p1', 'p2', 'p3', 'p4', 'p5'].reduce((a, k) => a + money(x.getCellValue(F[k])), 0), bu = money(x.getCellValue(F.total));
    const inst = S(x.getCellValueAsString(F.inst)); if (!pr && !bu && !inst) continue;
    const tw = new Set(words(ttl(x))), dw = new Set(words(['d1', 'd2', 'd3'].map(k => S(x.getCellValueAsString(F[k]))).join(' ') + ' ' + S(x.getCellValueAsString(F.scope)).slice(0, 800)));
    let s = 0; for (const k of keys) { if (tw.has(k)) s += 3; else if (dw.has(k)) s += 1; }
    if (s && (x.getCellValue(F.client) || []).some(cl => clientIds.includes(cl.id))) s += 4;
    if (s && prov && provOf(S(x.getCellValueAsString(F.storeAddr)) + ' ' + ttl(x)) === prov) s += 2;
    if (s >= 4) scored.push({x, s, pr, bu, inst});
  }
  scored.sort((a, b) => b.s - a.s || S(b.x.getCellValue(F.created)).localeCompare(S(a.x.getCellValue(F.created))));
  const past = scored.slice(0, 9);
  const links = {}, drives = {};
  const pastTxt = past.map(({x, pr, bu, inst}) => { const pn = num(x); links[pn] = 'https://airtable.com/app7LeveIY3JoIqBp/tblziZ2NmNH2m3HfJ/' + x.id; const fd = folderOf(x); if (fd) drives[pn] = 'https://drive.google.com/drive/folders/' + fd;
    return ['### AGC ' + pn + ' · ' + ttl(x), 'Status: ' + x.getCellValueAsString(F.status) + ' · install date: ' + (S(x.getCellValue(F.date)) || '?') + ' · stores: ' + S(x.getCellValueAsString(F.storeNames)).slice(0, 200),
      'Installer(s): ' + (inst || 'none'), 'AGC price to client (PRICE 1-5 total): ' + (pr ? '$' + pr : 'not recorded') + ' ' + x.getCellValueAsString(F.cur) + ' · installer budget (TOTAL BUDGET): ' + (bu ? '$' + bu : 'not recorded'),
      'Lines: ' + ['d1', 'd2', 'd3'].map((k, i) => { const d = S(x.getCellValueAsString(F[k])).replace(/\s+/g, ' ').slice(0, 220), p = money(x.getCellValue(F['p' + (i + 1)])), b = money(x.getCellValue(F['b' + (i + 1)])); return d || p || b ? (d || '-') + ' [price ' + (p || '-') + ', budget ' + (b || '-') + ']' : ''; }).filter(Boolean).join(' | '),
      'Installer pricing notes: ' + S(x.getCellValueAsString(F.pnotes)).replace(/\s+/g, ' ').slice(0, 900), 'Closeout notes: ' + S(x.getCellValueAsString(F.close)).replace(/\s+/g, ' ').slice(0, 1100)].join('\n'); }).join('\n\n');

  // installers in that province (+ the ones on the past jobs), and the rate card
  const IT = base.getTable('tblMBJZ7INhXhjDAC');
  const iq = await IT.selectRecordsAsync({fields: ['fld1tWSQG0N6eUkAy', 'fld5mR5cYus5qtmnA', 'fldes2LEUrVdlP7Up', 'fldIo7kpQ26wb4Bg5', 'fldsrOQpXSn67tkB5', 'fldGA6jUmGH6bxYrN', 'flde6m8ji892VwaJX']});
  const pastInst = new Set(past.flatMap(p => (p.x.getCellValue(F.inst) || []).map(i => i.id)));
  const bad = /NEVER USED|AREA 51|CLIENT|NOT AN IDEAL|IGNORE|INTRO EMAIL|DO NOT USE|CLOSED/i;
  const inst = iq.records.filter(i => !bad.test(i.getCellValueAsString('fldes2LEUrVdlP7Up')) && ((prov && i.getCellValueAsString('fld5mR5cYus5qtmnA') === prov) || pastInst.has(i.id)))
    .sort((a, b) => (Number(b.getCellValue('fldIo7kpQ26wb4Bg5')) || 0) - (Number(a.getCellValue('fldIo7kpQ26wb4Bg5')) || 0)).slice(0, 10)
    .map(i => '- ' + S(i.getCellValueAsString('fld1tWSQG0N6eUkAy')) + ' · province ' + (i.getCellValueAsString('fld5mR5cYus5qtmnA') || '?') + ' · status ' + i.getCellValueAsString('fldes2LEUrVdlP7Up').replace(/[^\w ]/g, '').trim() +
      ' · rating ' + (S(i.getCellValue('fldIo7kpQ26wb4Bg5')) || '0') + '/100 · rate $' + (S(i.getCellValue('fldsrOQpXSn67tkB5')) || '?') + '/hr · insurance ' + i.getCellValueAsString('fldGA6jUmGH6bxYrN') + (pastInst.has(i.id) ? ' · worked one of the past jobs above' : '')).join('\n');
  let rate = ''; try { const rq = await base.getTable('tblZJtwz6a1kpWGvD').selectRecordsAsync({fields: ['fldEJA1zyuYVy2yuP', 'fldEOp69Cak4Yy81S', 'fldLhMfHI9jALzary']});
    rate = rq.records.map(x => '- ' + x.getCellValueAsString('fldEJA1zyuYVy2yuP') + ': ' + x.getCellValueAsString('fldEOp69Cak4Yy81S') + ' ' + S(x.getCellValueAsString('fldLhMfHI9jALzary')).slice(0, 120)).join('\n'); } catch (e) {}

  out.context = ['=== THE NEW PROJECT ===', proj, '', '=== THE CLIENT\'S EMAIL(S) ===', mail || '(no email text found)', '', '=== SIMILAR PAST AGC JOBS (from Airtable) ===', pastTxt || '(none found)', '',
    '=== INSTALLERS (province ' + (prov || 'unknown') + ', best rated first) ===', inst || '(none found)', '', '=== AGC RATE CARD ===', rate || '(not found)'].join('\n').slice(0, 60000);
  out.meta = JSON.stringify({links, drives, prov, subs: subs.length});
  out.go = 'yes';
  return 'AGC ' + n + ': ' + past.length + ' past jobs, province ' + (prov || '?') + ', conversation ' + (conv || 'not found');
}
try { out.reason = await main(); } catch (e) { out.go = 'no'; out.reason = '❌ ' + S(e && e.message || e); console.log(e && e.stack || e); }
console.log(out.reason);
for (const k of Object.keys(out)) output.set(k, out[k]);
