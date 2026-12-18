// offline test of the CONTACT SYNC block only
import fs from 'fs';
const src = fs.readFileSync('' + new URL('../airtable/thread-updates-step1.live.js', import.meta.url).pathname + '','utf8');
const i = src.indexOf('  // 👥 CONTACT SYNC'), j = src.indexOf("  } catch (e) { console.log('contact sync: ' + e); }") + "  } catch (e) { console.log('contact sync: ' + e); }".length;
const block = src.slice(i, j);
const S = v => (v == null ? '' : String(v)).trim(), L = v => S(v).toLowerCase();
const AGC = /@(americangraphiccontractors|canadiangraphiccontractors)\.com$/i, SKIP = /noreply|no-reply/i;
const F = {agc: 'agc'};
function rec(id, name, cells){ return {id, name, getCellValue: f => cells[f], getCellValueAsString: f => String(cells[f] || '')}; }
async function run(projClient, projRel, agc, mail){
  const writes = [], logs = [];
  const clients = [rec('reckgKTMZzDhuCFKN','Test','misterdecals@gmail.com'.split().reduce((a,e)=>({fldpi1M74PzpRsBWW:e}),{})), rec('recSTACEY','Stacey',{fldpi1M74PzpRsBWW:'Stacey@icon.com'}), rec('recALICIA','Alicia',{fldpi1M74PzpRsBWW:'alicia@icon.com'})];
  const proj = rec('recP', 'p', {fldYIsVYN4DYeFKqD: projClient.map(id=>({id})), flddK4Ts2WeaWQFdk: projRel.map(id=>({id})), agc});
  const primary = proj;
  const P = {selectRecordsAsync: async () => ({records: [proj]}), updateRecordAsync: async (id, f) => writes.push(f.flddK4Ts2WeaWQFdk.map(x=>x.id).join(','))};
  const base = {getTable: t => t === 'tbluPxLbv2umXMK01' ? {selectRecordsAsync: async () => ({records: clients})} : {createRecordAsync: async f => logs.push(f.fldmTfoStG7Psvw2A)}};
  const msg = mail;
  const console = {log: ()=>{}};
  await (new Function('S','L','AGC','SKIP','F','P','base','primary','msg','console', 'return (async () => {' + block + '})()'))(S,L,AGC,SKIP,F,P,base,primary,msg,console);
  return {writes, logs};
}
const m = {from_field: {address: 'stacey@icon.com'}, to_fields: [{address: 'projects@americangraphiccontractors.com'}], cc_fields: [{address: 'ALICIA@icon.com'}, {address: 'x@nobody.com'}]};
const r1 = await run(['recSTACEY'], [], '19100', m);   console.log('real project, preview:', r1.writes.length === 0 && r1.logs.length === 1 && /Alicia/.test(r1.logs[0]) && !/Stacey/.test(r1.logs[0]) ? 'PASS' : 'FAIL', r1);
const r2 = await run(['reckgKTMZzDhuCFKN'], ['recALICIA'], '18341', m); console.log('test client, written:', r2.writes[0] === 'recALICIA,recSTACEY' && !r2.logs.length ? 'PASS' : 'FAIL', r2);
const r3 = await run(['recX'], [], '19043', m); console.log('hands-off untouched:', !r3.writes.length && !r3.logs.length ? 'PASS' : 'FAIL');
const r4 = await run(['recSTACEY'], ['recALICIA'], '19100', m); console.log('nothing new:', !r4.writes.length && !r4.logs.length ? 'PASS' : 'FAIL');
