
const PMS = [[/randall|randy/i, {tag: 'Randy', first: 'Randy', nm: 'Randall Moffatt', ph: '1 (917) 410-0970'}], [/robert/i, {tag: 'Robert', first: 'Robert', nm: 'Robert Newell', ph: ''}],
  [/christian|chris/i, {tag: 'Chris', first: 'Chris', nm: 'Christian Maassen', ph: ''}]];
const dash = s => S(s).replace(/(\d)\s*[–—]\s*(\d)/g, '$1 to $2').replace(/\s+[–—]\s+/g, ': ').replace(/[–—]/g, ', ');
const line = s => dash(s).replace(/\s*\n+\s*/g, ' ');
async function main() {
  const n = S(c.agc), recId = S(c.projectId), mode = S(c.mode) === 'live' ? 'live' : 'preview';
  if (!/^\d{4,6}$/.test(n) || HANDS_OFF.includes(n)) return {ok: false, msg: '⛔ AGC ' + n + ': not made (hands-off or no AGC #)'};
  let A = c.ai; if (typeof A === 'string') { try { A = JSON.parse(A); } catch (e) { A = null; } }
  if (!A || typeof A !== 'object') return {ok: false, msg: '❌ AGC ' + n + ': the AI gave no write-up'};
  let M = {}; try { M = JSON.parse(S(c.meta) || '{}'); } catch (e) {}
  const links = M.links || {}, drives = M.drives || {};
  const pmName = S(c.pm), pmk = (PMS.find(([re]) => re.test(pmName)) || [null, null])[1];
  const title = S(c.title).replace(/^\s*[\d() ]+\s*\/\s*/, '');
  const arr = v => Array.isArray(v) ? v : [];
  // the write-up -> the brief's sections (## section, ### past job, bullets with **labels**)
  const md = [];
  md.push('## SIMILAR PAST JOBS');
  const pj = arr(A.past_jobs).filter(p => /^\d{4,6}$/.test(S(p.agc).replace(/\D/g, '')));
  if (!pj.length) md.push('- No similar past AGC job found in Airtable. Price it from the rate card and the installer quotes.');
  pj.forEach(p => { const pn = S(p.agc).replace(/\D/g, '');
    md.push('### AGC ' + pn + ': ' + line(p.heading).replace(/^AGC\s*\d+\s*[:·-]?\s*/i, ''));
    if (links[pn]) md.push('- **Links:** [Airtable record](' + links[pn] + ')' + (drives[pn] ? ' · [Drive folder](' + drives[pn] + ')' : ''));
    [['Installer', p.installer], ['Crew and hours', p.crew_hours], ['Pricing', p.pricing], ['What went wrong', p.went_wrong]].forEach(([k, v]) => { if (S(v)) md.push('- **' + k + ':** ' + line(v)); }); });
  md.push('## QUESTIONS FOR THE CLIENT BEFORE QUOTING');
  arr(A.questions).forEach((qq, i) => md.push((i + 1) + '. ' + line(qq)));
  md.push('## HOW TO PRICE IT');
  arr(A.pricing).forEach(p => md.push('- **' + line(p.label).replace(/:$/, '') + ':** ' + line(p.text)));
  md.push('## RECOMMENDED INSTALLERS');
  arr(A.installers).forEach((p, i) => md.push((i + 1) + '. **' + line(p.name).replace(/:$/, '') + ':** ' + line(p.text)));
  md.push('## RISKS');
  arr(A.risks).forEach(p => md.push('- **' + line(p.label).replace(/:$/, '') + ':** ' + line(p.text)));
  const kv = [['Client', line(A.client)], ['The ask', line(A.ask)], ['When', line(A.when)], ['Stores', line(A.stores)], ['Status', line(A.status)], ['Currency', line(A.currency)]];
  if (S(A.fix_in_draft)) kv.push(['Fix in the draft', line(A.fix_in_draft)]);
  const D = {internal: true, n: n, t: title, co: line(A.client_short) || line(A.client), cn: line(A.contact), store: line(A.stores_short) || line(A.stores), addr: '',
    dateLabel: 'Requested', dateText: line(A.when_short) || line(A.when) || 'To be confirmed', pm: pmk ? {nm: pmk.nm, ph: pmk.ph} : {nm: pmName || 'AGC'},
    strip: 'For AGC project managers only. Holds AGC and installer pricing. Never send this to a client or an installer.', kv: kv.filter(r => r[1]),
    notes: {'SIMILAR PAST JOBS': 'Similar AGC jobs from Airtable: who did them, crew, hours, pricing and what went wrong. Numbers link to the record.',
      'QUESTIONS FOR THE CLIENT BEFORE QUOTING': 'Ask these first', 'HOW TO PRICE IT': 'A starting point, check it against the installer quotes',
      'RECOMMENDED INSTALLERS': 'From AGC INSTALLERS: rating, rate, insurance and history', 'RISKS': 'What went wrong before and how to head it off'},
    links: links, assist: md.join('\n')};
  const pdf = await AGC_PDF.makeBrief(D, u => fetch(u));
  if (!pdf.bytes || pdf.bytes.length < 1000) throw new Error('the PDF came out empty');
  if (mode !== 'live') return {ok: true, msg: '👀 PREVIEW AGC ' + n + ': ' + pdf.name + ' · ' + pdf.pages + ' pages · ' + pj.length + ' past jobs · nothing saved or posted'};
  // the Alfred note waits (no status) with {{PDF_LINK}}; the AGC Drive Folders script saves the PDF at the top of the project's Drive folder
  // (an older PM BRIEF there goes to the trash), puts the link in the note and sets it to ⏳ QUEUED, and the ALFRED NOTES ROUTER posts it
  // in the project's Missive thread tagging the PM. (Airtable can't read the Google script's reply: it comes back as a redirect.)
  let noteId = '', noteText = '', noted = 'no Missive thread found: no note';
  if (S(c.conv)) {
    const first = pmk ? pmk.first : (pmName.split(' ')[0] || 'Team');
    const note = first + ', your PM BRIEF for AGC ' + n + ' is ready (internal only, never send it to the client or an installer):\n{{PDF_LINK}}' +
      '\n\nIt is at the top of the AGC ' + n + ' Drive folder: similar past jobs (each number links to its record), questions for the client before quoting, how to price it, recommended installers with backups, and risks.' +
      (S(A.fix_in_draft) ? '\n\nFix in the draft: ' + line(A.fix_in_draft) : '');
    noteText = note;
    noteId = await base.getTable('tblUoB6l1p7PE1EcY').createRecordAsync({fldV71mjvvjB5eegK: note, fld44x7vSfVFUTxVQ: S(c.conv), fldqKgUcQgkdWS39U: 'PM BRIEF AGC ' + n,
      ...(pmk ? {fld6xsu1TwJSXLEAx: [{name: pmk.tag}]} : {})});
    noted = 'Alfred note ' + noteId + ' waits for the Drive link' + (pmk ? ', tagging ' + pmk.tag : '');
  }
  const gr = await fetch(GAS, {method: 'POST', redirect: 'manual', headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({secret: GSECRET, action: 'pmBrief', folderId: S(c.folder), filename: pdf.name, base64: b64(pdf.bytes), noteId: noteId, note: noteText})});
  if (gr.status >= 400) throw new Error('Drive script returned ' + gr.status);
  const url = 'https://drive.google.com/drive/folders/' + S(c.folder);
  await base.getTable('tblBY5uiFLoDMsxtq').createRecordAsync({fldDvmVpPi0NUxlS7: 'PM BRIEF|' + recId, fldjEqafcLZWzFXK6: 'PM BRIEF', fldcEAklRbl5kO9Al: ('AGC ' + n + ' · ' + pdf.pages + ' pages · sent to the Drive script · note ' + (noteId || 'none')).slice(0, 200)});
  return {ok: true, msg: '✅ AGC ' + n + ': ' + pdf.name + ' (' + pdf.pages + ' pages, ' + pj.length + ' past jobs) sent to the AGC Drive Folders script for the top of ' + url + ' (an older PM BRIEF there goes to the trash) · ' + noted + ' (it turns ⏳ QUEUED with the link once the PDF is saved, ❌ FAILED if not)'};
}
let res;
try { res = await main(); } catch (e) { console.log(e && e.stack || e); res = {ok: false, msg: '❌ AGC ' + S(c.agc) + ': ' + S(e && e.message || e).slice(0, 300)};
  // a failed live run is marked done too, so it is not tried again every 15 minutes (make it again with only = the AGC # + force = yes)
  if (S(c.mode) === 'live' && S(c.projectId)) { try { await base.getTable('tblBY5uiFLoDMsxtq').createRecordAsync({fldDvmVpPi0NUxlS7: 'PM BRIEF|' + S(c.projectId), fldjEqafcLZWzFXK6: 'PM BRIEF', fldcEAklRbl5kO9Al: res.msg.slice(0, 200)}); } catch (e2) {} } }
console.log(res.msg);
output.set('result', res.msg);
if (!res.ok && /^❌/.test(res.msg)) throw new Error(res.msg);
