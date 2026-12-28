// 🚀 HOUSTON · lead agent, WATCH-ONLY (Archibald 4.4, Dec 28 2026; rebuilt from P3's Dec 23 plan, relay recd1QUMtf4f9A3KS, Chris: 'Yeah, let's go with Houston.')
// Last step of 🤖 Smart reply. For every INSTALLER email it decides which AGC # the email is about and which agents should look at it
// (from 🚀 HOUSTON RULES), and writes ONE row in 🚀 HOUSTON MOMENTS. It changes NOTHING else: no draft, no note, no task, no status, no date,
// never starts another agent. Off switch: 🔌 SWITCH ON on the AGENTS row 'HOUSTON · lead agent', read first. Everything sits in one try/catch
// with a 20 s budget, and this step never throws, so Smart Reply is never stopped, slowed or failed by it.
// Watch week (Jan 4 to 8 2027): no AI. When the rules can't place an email it only marks 'AI would be asked'.
// Who wins: facts (QuickBooks, a PM's own field, DISPATCH LOCKED IN) beat guesses, a newer email beats an older one, the PM's own decision always wins.
// Hands-off projects 17329, 17334, 19043, 19072: nothing done, nothing logged. Internal name only, never in an email.
const S = v => (v == null ? '' : String(v)).trim();
const L = v => S(v).toLowerCase();
const T0 = Date.now(), BUDGET = 20000, left = () => BUDGET - (Date.now() - T0);
const c = input.config();
const AGENT_ROW = 'recRbA492jNa10TGA', SWITCH = 'fldjF42Vxzqc704uB';
const HM = base.getTable('tblXWN3AyxH4XDafi');
const M = {moment: 'fldERHFVrPdR1HsiV', when: 'fldlRqDDd0ZhGUE3m', conv: 'fldYs3Dr87LVi2UPR', msg: 'fld8MCb3K7SrtWZM3', from: 'fldq51IVZqgLyMu5b', subj: 'fldh7V1XPy6zPPINj',
  inst: 'fldA3ilUOe31uOdXz', agc: 'fld0VvD0qx39hvB78', proj: 'fldgvoZJP6QixPD53', why: 'fldkveQWeQCvYzG2X', kind: 'fldih9u7S5eEc9iaS', pick: 'fldvu1xwXNl43qiB9',
  rules: 'flddqg7qYuEr994Sp', ran: 'fldxE1WsvRgsYIi4j', found: 'fldTHuqjembDZTCTq', draft: 'fldRvQhWVZy6QQ2WL', note: 'fldqJV05twZ9BNyF1', disagree: 'fldRQ2eUzyMDGchaL',
  ai: 'fld8RADr5TvsAoZvQ', credits: 'fldd7QmN9ckM671fh', result: 'fldegYFrePFhBeTcK', log: 'fldXmfuWegvDj5eHm'};
const R = {name: 'fldet4F2lIralrorQ', moment: 'fldutS7SSWNsIZJtS', test: 'fldRVJL60CJiBAysm', agents: 'fldpUq1J6HkKthdb0', why: 'fldFZVoqRMPjlfxPd', today: 'fldEQVT0GYk42tfcJ', active: 'fldSamVe4VfUDUwKD', order: 'fldf5Dwe1eTmsdvrq'};
const IF = {company: 'fld1tWSQG0N6eUkAy', e1: 'fldNqCuxttmg4GsWn', e2: 'fldkLrALWIYKGHBVz', e3: 'fldOMIuWzg3rkB4Vh'};
const PF = {agc: 'fldun3cFC3XoZgKbq', title: 'fldX3JuLARQL4lEek', status: 'fld8AMx5M1isDckxq', instSt: 'fldLpwJGWII49fUGk', inst: 'fld2vCkGYGAFZg7vY', inst2: 'fldQOn7eLSyWPy8u5',
  date: 'fldA1kSKZSDYL7mpp', pm: 'fldrb3xNJ25Q9pe3t', test: 'fldtit312xKKboIHi'};
const HANDS_OFF = /\b(17329|17334|19043|19072)\b/;
const AGC_ADDR = /@(americangraphiccontractors|canadiangraphiccontractors|agcflow)\.com$/i;
const CLOSED = /PROJECT COMPLETE|INVOICE PAID|NO CHARGE|CANCEL|TEST PROJECT/i;
const LOCKED = /VERBALLY CONFIRMED|CONFIRMED BY EMAIL|CONFIRMED VIA PORTAL|WORK IN PROGRESS/i;
const tz = 'America/Mexico_City';
const ymd = d => { try { return d.toLocaleDateString('en-CA', {timeZone: tz}); } catch (e) { return d.toISOString().slice(0, 10); } };
const today = ymd(new Date());
const dayDiff = d => Math.round((new Date(d + 'T12:00:00Z') - new Date(today + 'T12:00:00Z')) / 864e5);
const plain = h => S(h).replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|tr|li)>/gi, '\n').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&#39;|&rsquo;/gi, "'").replace(/[ \t]+/g, ' ');
// the installer's own words: quoted history and signatures cut
const ownWords = t => { const lines = S(t).split('\n'); const out = [];
  for (const l of lines) { if (/^(on .{4,80} wrote:|-{2,}\s*original message|from:\s|sent from my|le .{4,80} a écrit)/i.test(l.trim())) break; if (/^>/.test(l.trim())) continue; out.push(l); }
  return out.join('\n').trim(); };
// same simple-confirmation rule as email (Ping Pong) and texts (TEXT REPLY)
const isSimple = t0 => { const t = S(t0).replace(/\s+/g, ' ').trim(); if (!t || t.length > 160) return false;
  const REACT = /^(liked|loved|laughed at|emphasi[sz]ed|disliked|questioned|reacted [^ ]+ to)\b/i;
  const ACK = /^(hi|hey|hello|good (morning|afternoon|evening))?[\s,!.]*(ok(ay)?|k|kk|thanks?( you)?( so much| very much)?|thx|ty|confirmed?|sounds good|will do|perfect|great|awesome|noted|got it|received|yes|yep|yup|you bet|no problem|np|cool|merry christmas|happy (new year|holidays))\b[\s\S]{0,80}$/i;
  const EMOJI = /^[\p{Extended_Pictographic}\uFE0F\u200D\s]+$/u;
  const NOT = /\?|\b(\d{1,2}(:\d{2})?\s?(am|pm)|tomorrow|today|tonight|monday|tuesday|wednesday|thursday|friday|saturday|sunday|problem|issue|damag|missing|wrong|late|cancel|resched|delay|invoice|photo|done|finished|installed)\b|\d{3,}/i;
  return REACT.test(t) || (!NOT.test(t) && (ACK.test(t) || EMOJI.test(t))); };
const KIND = [
  ['Simple confirmation', t => isSimple(t)],
  ['Invoice', t => /\b(invoices?|inv\s?#?\d|factures?|amount due|balance due|statement)\b/i.test(t)],
  ['Insurance / tax / banking', t => /\b(insurance|coi|certificate|liability|wsib|workers'? comp|w-?9|w-?8|tax form|eft|ach|void(ed)? che(que|ck)|banking)\b/i.test(t)],
  ['Shipping / tracking', t => /\b(tracking|shipped|shipment|courier|purolator|fedex|ups|canpar|loomis|dhl|received the (graphics|material|package|box))\b/i.test(t)],
  ['Photos / completion', t => /\b(done|complete(d)?|finished|installed|photos?|pictures?|pics|close-?out)\b/i.test(t) && !/\bwell done\b/i.test(t)],
  ['Date / schedule', t => /\b(reschedul|postpone|delay|today|tonight|tomorrow|this (morning|afternoon|evening)|next week|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d{1,2}(:\d{2})?\s?(am|pm)|can'?t make|running late)\b/i.test(t)],
  ['Question', t => /\?|\b(can you|could you|please (confirm|advise|let me know))\b/i.test(t)],
  ['Quote / estimate', t => /\b(quote|estimate|pricing|price)\b/i.test(t)]];
// AUTOMATION LOG automation names -> HOUSTON agent names (for REALLY RAN)
const RAN_MAP = [[/THREAD UPDATES/i, 'THREAD UPDATES'], [/SCOPE/i, 'SCOPE UPDATES'], [/DATE WATCH/i, 'DATE WATCH'], [/SQUEAKY/i, 'SQUEAKY WHEELS'], [/PING PONG/i, 'PING PONG'],
  [/INVOICE READER/i, 'INVOICE READER'], [/TRACKING/i, 'TRACKING'], [/INSURANCE (INTAKE|READER)/i, 'INSURANCE INTAKE'], [/INSURANCE (WATCH|CHECK|AGENT)/i, 'INSURANCE CHECK'],
  [/NEXT STEP/i, 'NEXT STEP'], [/SENIOR PM/i, 'SENIOR PM QUESTION'], [/PARTNER ONBOARDING|DOC FINDER|TAX FORM/i, 'PARTNER ONBOARDING'], [/SMART REPLY/i, 'SMART REPLY'],
  [/PO READER/i, 'PO READER'], [/TEXT REPLY/i, 'TEXT REPLY']];
const LOG = base.getTable('tblIrCegmCNp8mhYx'), LF = {title: 'fldak2xHg0HHBVipr', time: 'fldHOYVSFY8l4NIUo', auto: 'fldFcoexjvKBJTGfa', subj: 'fldOj2BW4bnSwkYTP', link: 'fldj7sFIOe47pCiZw', steps: 'fldUTXizaqaP62Dly'};

async function fillReallyRan(log) {
  // older moments (10 min to 2 days old) still waiting for REALLY RAN: read the agents' own AUTOMATION LOG rows for that conversation
  const q = await HM.selectRecordsAsync({fields: [M.when, M.conv, M.ran, M.found, M.log, M.result, M.agc]});
  const now = Date.now();
  const pend = q.records.filter(r => /✅/.test(S(r.getCellValueAsString(M.result))) && S(r.getCellValue(M.log)).includes('REALLY RAN: pending')
    && now - new Date(r.getCellValue(M.when)) > 10 * 60e3 && now - new Date(r.getCellValue(M.when)) < 2 * 864e5).slice(0, 4);
  if (!pend.length) return;
  const lq = await LOG.selectRecordsAsync({fields: Object.values(LF), sorts: [{field: LF.time, direction: 'desc'}]});
  const recent = lq.records.slice(0, 1500);
  for (const r of pend) {
    if (left() < 6000) break;
    const cid = S(r.getCellValue(M.conv)), agc = S(r.getCellValue(M.agc)), t0 = new Date(r.getCellValue(M.when)).getTime();
    const hits = recent.filter(x => { const t = new Date(x.getCellValue(LF.time)).getTime(); if (!(t >= t0 - 60e3 && t <= t0 + 30 * 60e3)) return false;
      const blob = S(x.getCellValue(LF.link)) + ' ' + S(x.getCellValue(LF.title)) + ' ' + S(x.getCellValue(LF.subj));
      return (cid && blob.includes(cid)) || (agc && new RegExp('(^|\\D)' + agc + '(\\D|$)').test(blob)); });
    const ran = new Set(), found = [];
    for (const x of hits) { const a = S(x.getCellValueAsString(LF.auto)) + ' ' + S(x.getCellValue(LF.title));
      for (const [re, name] of RAN_MAP) if (re.test(a)) { ran.add(name); found.push(name + ': ' + S(x.getCellValue(LF.title)).slice(0, 140)); break; } }
    const choices = new Set(HM.getField(M.ran).options.choices.map(x => x.name));
    await HM.updateRecordAsync(r.id, {[M.ran]: [...ran].filter(n => choices.has(n)).map(n => ({name: n})),
      [M.found]: (found.join('\n') || 'no agent log row found for this email').slice(0, 9000),
      [M.log]: S(r.getCellValue(M.log)).replace('REALLY RAN: pending', 'REALLY RAN: filled ' + new Date().toISOString().slice(0, 16) + ' UTC (' + ran.size + ' agents)')});
    log.push('really-ran filled on ' + r.id + ': ' + ([...ran].join(', ') || 'none'));
  }
}

async function main() {
  const log = [];
  // 1) off switch, read first
  const ag = await base.getTable('tblG8CP8RPphkCsTm').selectRecordAsync(AGENT_ROW, {fields: [SWITCH]});
  if (!ag || !ag.getCellValue(SWITCH)) return {status: '⏸️ HOUSTON is switched off (🔌 SWITCH ON unticked): nothing done'};
  if (/already handled|stopped at the door/i.test(S(c.reason))) return {status: '⏭️ duplicate webhook: nothing done'};
  let p = c.payload; if (typeof p === 'string') { try { p = JSON.parse(p); } catch (e) { p = {}; } } p = p || {};
  const pm = p.message || p.latest_message || {};
  const cid = S(c.conversationId) || S(p.conversation && p.conversation.id), mid = S(pm.id);
  const from = L(c.fromEmail) || L(pm.from_field && pm.from_field.address);
  const subject = S(c.subject) || S(pm.subject) || S(p.conversation && (p.conversation.subject || p.conversation.latest_message_subject));
  if (!from || AGC_ADDR.test(from)) return {status: '⏭️ not an outside sender'};
  const isText = /@txt\.voice\.google\.com$/i.test(from);
  // 2) is it an installer on file?
  const iq = await base.getTable('tblMBJZ7INhXhjDAC').selectRecordsAsync({fields: Object.values(IF)});
  const EM = t => (S(t).match(/[A-Z0-9._%+'-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || []).map(L);
  const ins = isText ? null : iq.records.find(r => [IF.e1, IF.e2, IF.e3].some(f => EM(r.getCellValueAsString(f)).includes(from)));
  if (!ins && !isText) { await fillReallyRan(log); return {status: '⏭️ not an installer email (' + from + ')' + (log.length ? ' · ' + log.join(' · ') : '')}; }
  // 3) the text of the email (one Missive call)
  let body = '';
  if (mid && left() > 8000) { try { const r = await fetch('https://public.missiveapp.com/v1/messages/' + encodeURIComponent(mid), {headers: {'Authorization': 'Bearer ' + input.secret('MISSIVE_TOKEN')}});
    if (r.ok) { const j = await r.json(); const m = Array.isArray(j.messages) ? j.messages[0] : j.messages; body = plain(m && m.body); } } catch (e) { log.push('body read failed: ' + S(e && e.message || e)); } }
  if (!body) body = S(pm.preview);
  const own = ownWords(body).slice(0, 4000);
  if (HANDS_OFF.test(subject + ' ' + own)) return {status: '⏭️ hands-off project: nothing done, nothing logged'};
  // 4) which AGC # (facts first; the installer's own words beat the subject, except for invoices, tracking, insurance, tax forms)
  const kind = (KIND.find(([, f]) => f(own)) || ['Other'])[0];
  const subjAgc = (subject.match(/\b(1[789]\d{3})\b/) || [])[1] || '', bodyAgc = (own.match(/\b(1[789]\d{3})\b/) || [])[1] || '';
  const pq = await base.getTable('tblziZ2NmNH2m3HfJ').selectRecordsAsync({fields: Object.values(PF)});
  const mine = ins ? pq.records.filter(r => [...(r.getCellValue(PF.inst) || []), ...(r.getCellValue(PF.inst2) || [])].some(x => x.id === ins.id)) : [];
  const open = mine.filter(r => !CLOSED.test(S(r.getCellValueAsString(PF.status))) && !r.getCellValue(PF.test));
  const words = t => L(t).split(/[^a-z0-9]+/).filter(w => w.length >= 4 && !/^(install|installation|graphics?|update|project|window|vinyl|store|with|from|this|that|will|have|today|tomorrow)$/.test(w));
  const ownW = new Set(words(own));
  const scored = open.map(r => { const agc = S(r.getCellValueAsString(PF.agc)), d = S(r.getCellValue(PF.date)).slice(0, 10); let s = 0; const why = [];
    if (bodyAgc && agc === bodyAgc) { s += 10; why.push('the installer wrote AGC ' + agc); }
    const tw = words(r.getCellValueAsString(PF.title)).filter(w => ownW.has(w)); if (tw.length) { s += 2 * Math.min(tw.length, 3); why.push('their words match the job (' + tw.slice(0, 3).join(', ') + ')'); }
    if (d) { const dd = dayDiff(d); if (/Photos|Date/.test(kind) && Math.abs(dd) <= 1) { s += 4; why.push('install date ' + d + (dd === 0 ? ' (today)' : dd < 0 ? ' (yesterday)' : ' (tomorrow)')); } else if (Math.abs(dd) <= 7) s += 1; }
    if (LOCKED.test(S(r.getCellValueAsString(PF.instSt)))) { s += 1; why.push('installer status ' + S(r.getCellValueAsString(PF.instSt))); }
    if (subjAgc && agc === subjAgc) { s += /Invoice|Insurance|Shipping/.test(kind) ? 8 : 3; why.push('subject says AGC ' + agc); }
    return {r, agc, s, why}; }).sort((a, b) => b.s - a.s);
  let pick = scored[0] && scored[0].s > 0 ? scored[0] : null, aiWould = false;
  if (pick && scored[1] && scored[1].s === pick.s && !(bodyAgc && pick.agc === bodyAgc)) { aiWould = true; pick = null; }
  if (!pick && subjAgc && !aiWould) { const r = pq.records.find(x => S(x.getCellValueAsString(PF.agc)) === subjAgc); if (r) pick = {r, agc: subjAgc, s: 1, why: ['only the subject names it']}; }
  if (!pick && !isSimple(own)) aiWould = true;
  const disagree = [];
  if (pick && subjAgc && pick.agc !== subjAgc) disagree.push('Subject says AGC ' + subjAgc + ', the installer\'s own words point to AGC ' + pick.agc + ' (' + pick.why.join('; ') + '). Who wins: the newer, more specific statement (the email body); a PM\'s own field or DISPATCH LOCKED IN would beat both.');
  if (pick && HANDS_OFF.test(pick.agc)) return {status: '⏭️ hands-off project: nothing done, nothing logged'};
  // 5) rules
  const rq = await base.getTable('tblUQaP0qXgeIAFwa').selectRecordsAsync({fields: Object.values(R)});
  const rules = rq.records.filter(r => r.getCellValue(R.active) && /Installer email/.test(S(r.getCellValueAsString(R.moment)))).sort((a, b) => (a.getCellValue(R.order) || 0) - (b.getCellValue(R.order) || 0));
  const simple = isSimple(own), fired = [], agents = new Set();
  for (const r of rules) {
    const t = S(r.getCellValue(R.test)); let hit = false;
    if (t === 'always') hit = true;
    else if (t === 'policy') continue;
    else if (t === 'simple') hit = simple;
    else if (t === 'agc && !simple') hit = !!pick && !simple;
    else { const m = t.match(/^\/(.+)\/([a-z]*)( on FROM)?$/i); if (m) { try { const re = new RegExp(m[1], m[2]); hit = m[3] ? re.test(from) : re.test(own) || (/subject/i.test(S(r.getCellValue(R.name))) && re.test(subject)); } catch (e) {} } }
    if (/Hands-off/.test(S(r.getCellValue(R.name)))) continue;
    if (!hit) continue;
    if (simple && !/Simple|Every installer email: read/.test(S(r.getCellValue(R.name)))) continue;
    fired.push(S(r.getCellValue(R.name)) + (r.getCellValue(R.today) ? '' : ' (MISSING today)'));
    (r.getCellValue(R.agents) || []).forEach(a => agents.add(a.name));
  }
  if (simple) { agents.clear(); agents.add('THREAD UPDATES'); }
  // 6) the one draft and the one note it would make
  const pmName = pick ? S(pick.r.getCellValueAsString(PF.pm)) : '';
  const draft = simple ? 'None: a simple confirmation makes no client draft (logged on the project only).'
    : !pick ? 'None until the AGC # is known.'
    : agents.has('PING PONG') ? 'One relay draft to the client on AGC ' + pick.agc + ' about: ' + kind.toLowerCase() + ', only what the client must know, from ' + (pmName || 'the PM') + '.'
    : 'None.';
  const note = agents.has('SENIOR PM QUESTION') ? 'One question to ' + (pmName || 'the PM') + ' in the thread: the installer asks something only the PM can answer.'
    : disagree.length ? 'One note to ' + (pmName || 'the PM') + ': which job this email is about (see disagreements).'
    : aiWould ? 'One note to the PM: HOUSTON could not place this email on a job.' : 'None.';
  // 7) write the moment
  const kinds = new Set(HM.getField(M.kind).options.choices.map(x => x.name)), pickCh = new Set(HM.getField(M.pick).options.choices.map(x => x.name));
  const company = ins ? S(ins.getCellValueAsString(IF.company)).split(' - ')[0] : 'text message';
  await HM.createRecordAsync({
    [M.moment]: ('Installer email · ' + company + (pick ? ' · AGC ' + pick.agc : '')).slice(0, 200), [M.when]: new Date().toISOString(), [M.conv]: cid, [M.msg]: mid, [M.from]: from,
    [M.subj]: subject.slice(0, 250), ...(ins ? {[M.inst]: [{id: ins.id}]} : {}), [M.agc]: pick ? pick.agc : '', ...(pick ? {[M.proj]: [{id: pick.r.id}]} : {}),
    [M.why]: pick ? pick.why.join('; ') : aiWould ? 'The rules could not place it: AI would be asked (no AI in the watch week).' : 'No job needed (simple confirmation).',
    [M.kind]: kinds.has(kind) ? {name: kind} : {name: 'Other'}, [M.pick]: [...agents].filter(a => pickCh.has(a)).map(a => ({name: a})),
    [M.rules]: fired.join('\n'), [M.draft]: draft, [M.note]: note, [M.disagree]: disagree.join('\n'), [M.ai]: false, [M.credits]: 0,
    [M.result]: {name: '✅ logged'}, [M.log]: (new Date().toISOString().slice(0, 16) + ' UTC · ' + (aiWould ? 'AI would be asked · ' : '') + 'REALLY RAN: pending · ' + Math.round((Date.now() - T0) / 100) / 10 + ' s').slice(0, 2000)});
  if (left() > 8000) await fillReallyRan(log);
  return {status: '🚀 HOUSTON logged: ' + company + (pick ? ' · AGC ' + pick.agc : ' · no AGC #') + ' · ' + kind + ' · would pick ' + ([...agents].join(', ') || 'none') + (log.length ? ' · ' + log.join(' · ') : '')};
}
let res;
try { res = await main(); }
catch (e) { res = {status: '⚠️ HOUSTON error (Smart Reply not affected): ' + S(e && e.message || e)};
  try { await HM.createRecordAsync({[M.moment]: 'HOUSTON error', [M.when]: new Date().toISOString(), [M.result]: {name: '⚠️ error (Smart Reply not affected)'}, [M.log]: S(e && e.stack || e).slice(0, 2000)}); } catch (e2) {} }
console.log(res.status);
output.set('status', res.status);
