import fs from 'fs';
const src = fs.readFileSync('/home/claude/auto/houston.js','utf8');
const today = new Date().toLocaleDateString('en-CA',{timeZone:'America/Mexico_City'});
const rec = (id, f) => ({id, name: id, getCellValue: k => f[k] ?? null, getCellValueAsString: k => { const v = f[k]; if (v == null) return ''; if (Array.isArray(v)) return v.map(x=>x.name||x.id).join(', '); if (typeof v === 'object') return v.name||''; return String(v); }});
const rules = JSON.parse(fs.readFileSync('/home/claude/auto/htest/rules.json','utf8'));
function mkBase(sw, created) {
  const T = {
    tblG8CP8RPphkCsTm: [rec('recRbA492jNa10TGA', {fldjF42Vxzqc704uB: sw})],
    tblMBJZ7INhXhjDAC: [rec('recRICK', {fld1tWSQG0N6eUkAy: 'Rick Signs - Calgary', fldNqCuxttmg4GsWn: 'rick@ricksigns.ca'})],
    tblziZ2NmNH2m3HfJ: [
      rec('rec19150', {fldun3cFC3XoZgKbq: '19150', fldX3JuLARQL4lEek: '19150 / Rogers Window Vinyl - Chinook', fld8AMx5M1isDckxq: {name: 'NEW PROJECT'}, fld2vCkGYGAFZg7vY: [{id:'recRICK'}], fldA1kSKZSDYL7mpp: '2027-01-12', fldrb3xNJ25Q9pe3t: [{id:'x',name:'Robert'}]}),
      rec('rec19175', {fldun3cFC3XoZgKbq: '19175', fldX3JuLARQL4lEek: '19175 / Magnetic Door Graphics - Market Mall', fld8AMx5M1isDckxq: {name: 'NEW PROJECT'}, fld2vCkGYGAFZg7vY: [{id:'recRICK'}], fldA1kSKZSDYL7mpp: today, fldLpwJGWII49fUGk: {name:'CONFIRMED BY EMAIL'}, fldrb3xNJ25Q9pe3t: [{id:'y',name:'Randy'}]})],
    tblUQaP0qXgeIAFwa: rules.map((r,i)=>rec('rule'+i, r)),
    tblXWN3AyxH4XDafi: [], tblIrCegmCNp8mhYx: []};
  const choices = n => ({options:{choices: n.map(x=>({name:x}))}});
  const ag = ['THREAD UPDATES','DATE WATCH','SQUEAKY WHEELS','PING PONG','INVOICE READER','TRACKING','INSURANCE INTAKE','INSURANCE CHECK','NEXT STEP','SENIOR PM QUESTION','PARTNER ONBOARDING','SCOPE UPDATES','SMART REPLY','PO READER','TEXT REPLY'];
  return {getTable: id => ({
    selectRecordsAsync: async () => ({records: T[id] || []}),
    selectRecordAsync: async rid => (T[id]||[]).find(r=>r.id===rid) || null,
    createRecordAsync: async f => { created.push(f); return 'recNEW'; },
    updateRecordAsync: async () => {},
    getField: k => k === 'fldih9u7S5eEc9iaS' ? choices(['Date / schedule','Invoice','Insurance / tax / banking','Photos / completion','Question','Simple confirmation','Quote / estimate','Shipping / tracking','Other']) : choices(ag)})};
}
const AF = Object.getPrototypeOf(async function(){}).constructor;
async function run(name, sw, subject, body, from='rick@ricksigns.ca') {
  const created = [], outs = {};
  const input = {config: () => ({payload: JSON.stringify({conversation:{id:'conv1'}, message:{id:'msg1', preview: body, from_field:{address: from}}}), conversationId:'conv1', subject, fromEmail: from, reason:''}), secret: () => 'x'};
  const fetch = async () => ({ok: true, json: async () => ({messages: {body}})});
  await new AF('input','base','output','fetch', src)(input, mkBase(sw, created), {set:(k,v)=>outs[k]=v}, fetch);
  const c = created[0] || {};
  console.log('['+name+']', outs.status, '| AGC', c.fld0VvD0qx39hvB78, '| disagree:', (c.fldRQ2eUzyMDGchaL||'').slice(0,80));
}
await run('19150/19175', true, 'AGC 19150 / Rogers Window Vinyl - Chinook', 'Just received the magnetic, will install later today at Market Mall');
await run('off switch', false, 'AGC 19150 / x', 'ok thanks');
await run('simple', true, 'RE: AGC 19175', 'Ok thanks!');
await run('invoice', true, 'Invoice 4411 - AGC 19150', 'Please see attached invoice for the job.');
await run('question', true, 'RE: AGC 19175 / Magnetic', 'Can you send the address for the door? The vinyl looks damaged.');
await run('hands-off', true, 'AGC 19043 / something', 'will be there at 8am');
await run('not installer', true, 'hello', 'hi there', 'someone@client.com');
