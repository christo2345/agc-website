
export const BASE='app', CLIENTS='tbluPxLbv2umXMK01', IF={}, HANDS_OFF=['17329','17334','19043','19072'];
export const isRecId=v=>/^rec[A-Za-z0-9]{14}$/.test(String(v||''));
export function clientProjectIds(rec){ const f=rec.fields; return [...new Set([...(f.p||[]),...(f.c||[])])]; }
export const DB={}, WRITES=[], STAFF={on:false};
export async function sessionClient(t){ return t==='tok_validtokenvalidtoken123' ? {id:'recCLIENTaaaaaaaa', __staff:STAFF.on, fields:DB.client||{p:['recPROJ1aaaaaaaaa','recPROJ2aaaaaaaaa'], c:['recPROJ3aaaaaaaaa']}} : null; }
export async function airtable(path,o){
  if(o&&o.method==='PATCH'){ WRITES.push({url:path,body:o.body}); return {}; }
  const [tp,q]=path.split('?'); const t=tp.split('/')[1]; const p=new URLSearchParams(q);
  const want=p.getAll('fields[]'); const f=p.get('filterByFormula')||'';
  const recs=(DB[t]||[]).filter(r=>f.includes(r.id) || !f.includes('RECORD_ID'));
  return {records: recs.map(r=>({id:r.id,createdTime:'x',fields:Object.fromEntries(Object.entries(r.fields).filter(([k])=>!want.length||want.includes(k)))}))};
}
