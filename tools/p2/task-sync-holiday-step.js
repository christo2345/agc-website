// 🎄 HOLIDAY FOLLOW-UP · step 3 of 🗂️ TASK SYNC (P2, Dec 24 2026, Chris by voice, DESK RELAY recsWsi53HnHl9XZz)
// "every email that comes into accounting and projects gets this automatically ... a task list created to make sure we follow up on every single one".
// The two Missive rules '🎄 HOLIDAY AUTO-REPLY · projects@ / accounting@' send the holiday reply and add the shared label 🎄 HOLIDAY FOLLOW-UP.
// Every 15 minutes this step reads the labelled conversations and keeps ONE task per thread in TASK LIST (key '🔑 holiday:<conversation id>'):
//  - title '🎄 FOLLOW UP · <sender> · <subject>', 🎯 TO DO, DETAILS = who wrote, when, one line of what they wrote, the Missive link.
//  - linked to the project only when the subject names exactly one AGC # that exists (never a guess).
//  - projects@: the project's PM, no project = Randy + Robert. accounting@: Chris, Accounting ticked (the accounting@ rule also assigns
//    the Missive conversation to Chris + Flavz, Flavz doesn't look at TASK LIST).
//  - due: first holiday email Dec 24 to 28 = Tue Dec 29, Dec 31 to Jan 3 = Mon Jan 4 (Mexico City days).
//  - a newer email in the same thread updates the same task (never a second one).
//  - closes by itself (✅ COMPLETE) only when a REAL AGC email went out after the person's last email: the holiday auto-reply never counts,
//    a draft never counts. Then the label comes off the conversation (PATCH, no post).
//  - SAFETY CHECK 8:00 to 8:14 AM Mexico City on Dec 29, Dec 30 and Jan 4: labelled threads vs open tasks, one card in the team CHAT
//    through 🤖 ALFRED NOTES ('📣 TO CHAT'), once per day.
// Script only, no AI. Never sends or drafts an email. Never touches 17329 / 17334 / 19043 / 19072. mode = dry changes nothing.
const c = input.config();
const DRY = String(c.mode || '') !== 'live';
const S = v => (v == null ? '' : String(v)).trim();
const API = 'https://public.missiveapp.com/v1';
const H = {'Authorization': 'Bearer ' + input.secret('MISSIVE_TOKEN'), 'Content-Type': 'application/json'};
const ORG = '98eb7c66-c9e1-4036-b518-d288df03ab54', LABEL = 'ad62d331-f895-4662-bccf-de532e0dff90';
const TZ = 'America/Mexico_City';
const AGC = /@(americangraphiccontractors|canadiangraphiccontractors|agcflow)\.com$/i;
const AUTO = /●\s*Holiday hours|Happy Holidays from all of us at American Graphic Contractors|We are closed for the holidays/i; // our holiday auto-reply
const W2 = Date.parse('2026-12-31T06:00:00Z');
const HANDS_OFF = new Set(['17329', '17334', '19043', '19072']);
const NODASH = t => S(t).replace(/\s*[–—]\s*/g, ' · ');
const cut = (t, n) => { t = NODASH(t).replace(/\s+/g, ' '); return t.length > n ? t.slice(0, n - 1).replace(/[\s·,;:|/-]+$/, '') + '…' : t; };
const day = ms => new Date(ms).toLocaleDateString('en-CA', {timeZone: TZ});
const when = ms => new Date(ms).toLocaleString('en-US', {timeZone: TZ, weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'}) + ' Mexico City';
const addr = m => S(m && m.from_field && m.from_field.address).toLowerCase();
const getJ = async p => { const r = await fetch(API + p, {headers: H}); if (!r.ok) throw new Error(p.split('?')[0] + ' ' + r.status); return r.json(); };

const T = base.getTable('tblnJd0q9GTsfYDyq'), P = base.getTable('tblziZ2NmNH2m3HfJ'), N = base.getTable('tblUoB6l1p7PE1EcY');
const TF = {title: 'fldXJVLGXZjvRMkLM', status: 'fldg7azRhBZTsixKN', start: 'fld0nYElmjeRIzPoa', due: 'flddIZv2nRPZpJyTe', desc: 'fldGVwaKbbsAk4cea', proj: 'fldesWvMTlJFUeonC',
  pm: 'fld1o6wbfTzMs4pnf', who: 'fldudYmKtg4aOfCA9', prio: 'fldiQJqg0fyb2DAyM', agent: 'fldsZl3j82mV91xAi', acct: 'fldsumEq0CP3ygPGu', link: 'fldJfuRYJAzKN95tt', doneOn: 'fldI0B5Z82oaAMGUN'};
const USER = {Randy: 'usrR1XTNsxJSOOmqc', Robert: 'usr81Ptj4Vgn6WtaP', Chris: 'usrh1GW5E92qLC2BH'};
const TEAM = {Randy: 'recTRsdKUVVueF7UI', Robert: 'recGNwRLs9ED0r8oU', Chris: 'recfJZpe1wzm6pjku'};
const PM_OF = {recTRsdKUVVueF7UI: 'Randy', recGNwRLs9ED0r8oU: 'Robert'};
const ST = {todo: '🎯 TO DO', done: '✅ COMPLETE'};
const OPEN = new Set(['🎯 TO DO', '🕓 AWAITING APPROVAL', '👍 IN PROGRESS 👍']);
const out = [];

// projects by AGC #
const pq = await P.selectRecordsAsync({fields: ['fldun3cFC3XoZgKbq', 'fldrb3xNJ25Q9pe3t', 'fldtit312xKKboIHi']});
const byNum = new Map();
for (const r of pq.records) { const n = S(r.getCellValue('fldun3cFC3XoZgKbq')); if (n && !r.getCellValue('fldtit312xKKboIHi') && !byNum.has(n)) byNum.set(n, r); }
const projPM = r => { for (const x of (r && r.getCellValue('fldrb3xNJ25Q9pe3t') || [])) if (PM_OF[x.id]) return PM_OF[x.id]; return ''; };

// holiday tasks already made
const tq = await T.selectRecordsAsync({fields: [TF.agent, TF.status, TF.desc]});
const mine = new Map();
for (const r of tq.records) { const m = S(r.getCellValue(TF.agent)).match(/^🔑 holiday:(\S+)/); if (m) mine.set(m[1], r); }

// labelled conversations
const convs = new Map();
let until = '', listErr = '';
try {
  for (let pg = 0; pg < 10; pg++) {
    const j = await getJ('/conversations?shared_label=' + LABEL + '&limit=50' + (until ? '&until=' + until : ''));
    const cs = j.conversations || []; cs.forEach(x => convs.set(x.id, x));
    if (cs.length < 50) break; until = cs[cs.length - 1].last_activity_at;
  }
} catch (e) { listErr = S(e && e.message); out.push('⚠️ could not list the labelled conversations: ' + listErr); }

const creates = [], updates = [], unlabel = [];
for (const [cid, cv] of convs) {
  try {
    const subj = S(cv.subject || cv.latest_message_subject);
    const nums = [...new Set(subj.match(/\b1[5-9]\d{3}\b/g) || [])];
    if (nums.some(n => HANDS_OFF.has(n))) { out.push('⏭️ hands-off: ' + cut(subj, 60)); continue; }
    const mj = await getJ('/conversations/' + encodeURIComponent(cid) + '/messages?limit=10');
    const msgs = (mj.messages || []).filter(m => m && !m.draft).sort((a, b) => (Number(a.delivered_at) || 0) - (Number(b.delivered_at) || 0));
    const people = msgs.filter(m => addr(m) && !AGC.test(addr(m)));
    if (!people.length) { out.push('⏭️ no outside email: ' + cut(subj, 60)); continue; }
    const last = people[people.length - 1], lastT = Number(last.delivered_at) * 1000;
    const realReply = msgs.find(m => AGC.test(addr(m)) && Number(m.delivered_at) * 1000 > lastT && !AUTO.test(S(m.preview)) && !AUTO.test(S(m.subject)));
    const key = cid, ex = mine.get(key);
    if (realReply) {
      if (ex && OPEN.has(S((ex.getCellValue(TF.status) || {}).name))) {
        updates.push({id: ex.id, fields: {[TF.status]: {name: ST.done}, [TF.doneOn]: day(Date.now()),
          [TF.desc]: S(ex.getCellValue(TF.desc)) + '\n\nClosed by itself: AGC replied ' + when(Number(realReply.delivered_at) * 1000) + ' (' + S(realReply.from_field && realReply.from_field.name) + ').'}});
        out.push('✅ closed · ' + cut(subj, 80));
      }
      unlabel.push(cid);
      continue;
    }
    // who and where
    const rc = [...(last.to_fields || []), ...(last.cc_fields || [])].map(x => S(x && x.address).toLowerCase());
    const acct = rc.some(a => /^accounting@/.test(a)) && !rc.some(a => /^projects@/.test(a));
    const projs = nums.map(n => byNum.get(n)).filter(Boolean);
    const proj = projs.length === 1 && nums.length === 1 ? projs[0] : null; // exactly one AGC # that exists, never a guess
    const pms = acct ? ['Chris'] : (proj && projPM(proj) ? [projPM(proj)] : ['Randy', 'Robert']);
    const holi = people.find(m => Number(m.delivered_at) * 1000 >= Date.parse('2026-12-24T06:00:00Z')) || last;
    const due = Number(holi.delivered_at) * 1000 >= W2 ? '2027-01-04' : '2026-12-29';
    const name = S(last.from_field && (last.from_field.name || last.from_field.address));
    const link = 'https://mail.missiveapp.com/#inbox/conversations/' + cid;
    const desc = 'From: ' + name + ' <' + addr(last) + '>' + (acct ? ' (accounting@)' : ' (projects@)') + '\n' +
      'When: ' + when(lastT) + (people.length > 1 ? ' (' + people.length + ' emails from them in this thread)' : '') + '\n' +
      'What they wrote: ' + cut(S(last.preview), 220) + '\n' +
      (proj ? 'Project: AGC ' + S(proj.getCellValue('fldun3cFC3XoZgKbq')) + '\n' : '') +
      'They got the holiday auto-reply. Reply for real and this task closes by itself.\nMissive: ' + link;
    const title = cut('🎄 FOLLOW UP · ' + name + ' · ' + (subj || '(no subject)'), 140);
    const agentLine = '🔑 holiday:' + cid + '\n🎄 HOLIDAY FOLLOW-UP (TASK SYNC step 3) · last email ' + S(last.id);
    if (!ex) {
      const f = {[TF.title]: title, [TF.status]: {name: ST.todo}, [TF.start]: day(Number(holi.delivered_at) * 1000), [TF.due]: due, [TF.desc]: NODASH(desc),
        [TF.agent]: agentLine, [TF.prio]: {name: 'Normal'}, [TF.link]: link, [TF.who]: pms.map(p => ({id: USER[p]})), [TF.pm]: pms.map(p => ({id: TEAM[p]}))};
      if (acct) f[TF.acct] = true;
      if (proj) f[TF.proj] = [{id: proj.id}];
      creates.push({fields: f}); mine.set(key, {id: 'new'});
      out.push('➕ ' + title + ' · ' + pms.join(' + ') + ' · due ' + due);
    } else if (ex.id !== 'new' && OPEN.has(S((ex.getCellValue(TF.status) || {}).name)) && !S(ex.getCellValue(TF.agent)).includes(S(last.id))) {
      updates.push({id: ex.id, fields: {[TF.title]: title, [TF.desc]: NODASH(desc), [TF.agent]: agentLine}});
      out.push('✏️ newer email · ' + title);
    }
  } catch (e) { out.push('⚠️ ' + cid.slice(0, 8) + ': ' + S(e && e.message)); }
}

if (!DRY) {
  for (let i = 0; i < creates.length; i += 50) await T.createRecordsAsync(creates.slice(i, i + 50));
  for (let i = 0; i < updates.length; i += 50) await T.updateRecordsAsync(updates.slice(i, i + 50));
  for (const cid of unlabel) { try { await fetch(API + '/conversations/' + encodeURIComponent(cid), {method: 'PATCH', headers: H, body: JSON.stringify({conversations: {organization: ORG, remove_shared_labels: [LABEL]}})}); out.push('🏷️ label off · ' + cid.slice(0, 8)); } catch (e) { out.push('⚠️ label off ' + cid.slice(0, 8) + ': ' + S(e && e.message)); } }
}

// SAFETY CHECK, 8:00 to 8:14 AM Mexico City on Dec 29, Dec 30 and Jan 4: one CHAT card per day
const today = day(Date.now()), hh = Number(new Date().toLocaleString('en-US', {timeZone: TZ, hour: 'numeric', hour12: false}));
if (['2026-12-29', '2026-12-30', '2027-01-04'].includes(today) && hh === 8) {
  const mark = '🎄 HOLIDAY CHECK ' + today;
  const nq = await N.selectRecordsAsync({fields: ['fldV71mjvvjB5eegK']});
  if (!nq.records.some(r => S(r.getCellValue('fldV71mjvvjB5eegK')).includes(mark))) {
    const tq2 = await T.selectRecordsAsync({fields: [TF.agent, TF.status]});
    const hol = tq2.records.filter(r => /^🔑 holiday:/.test(S(r.getCellValue(TF.agent))));
    const open = hol.filter(r => OPEN.has(S((r.getCellValue(TF.status) || {}).name))).length + creates.length;
    const done = hol.filter(r => S((r.getCellValue(TF.status) || {}).name) === ST.done).length;
    const labelled = convs.size - unlabel.length;
    const note = mark + ': ' + open + ' holiday email' + (open === 1 ? '' : 's') + ' to follow up, ' + done + ' done.' +
      (labelled !== open ? ' (labelled threads: ' + labelled + ', missing tasks are made in this run)' : '') +
      ' TASK LIST: https://airtable.com/app7LeveIY3JoIqBp/tblnJd0q9GTsfYDyq · Missive label: https://mail.missiveapp.com/#shared_label/' + LABEL;
    if (!DRY) await N.createRecordAsync({'fldV71mjvvjB5eegK': note, 'fldA4r24hA91uksrF': {name: '📣 TO CHAT'}});
    out.push('📣 ' + note);
  }
}

const status = (DRY ? '👀 DRY RUN (nothing changed): ' : '✅ ') + convs.size + ' labelled thread(s) · ' + creates.length + ' task(s) created · ' + updates.length + ' updated · ' + unlabel.length + ' label(s) off' + (out.length ? '\n' + out.join('\n') : '');
console.log(status);
output.set('status', status.slice(0, 9000));
