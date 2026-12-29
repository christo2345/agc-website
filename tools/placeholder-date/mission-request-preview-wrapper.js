const __RW = globalThis.fetch, __MINE = new Set(), __CHR = 'a47ccc76-a18b-48f2-9c01-09b978ed0ae0'; let __PV = '';
globalThis.fetch = async (u, o) => { const m = String((o && o.method) || 'GET').toUpperCase(), s = String(u); if (m === 'GET') return __RW(u, o);
  if (m === 'POST' && /missiveapp\.com\/v1\/drafts\/?$/.test(s)) { const d = JSON.parse(o.body).drafts, b = String(d.body || '');
    const n = {subject: 'PREVIEW, DO NOT SEND · Mission request · INSTALLER · AGC 18341', body: b, to_fields: [{address: 'misterdecals@gmail.com'}], from_field: {address: 'projects@americangraphiccontractors.com', name: 'Team AGC'},
      add_default_signature: false, add_to_inbox: true, organization: '98eb7c66-c9e1-4036-b518-d288df03ab54', add_assignees: [__CHR], add_users: [__CHR]}; if (d.attachments) n.attachments = d.attachments;
    const r = await __RW(u, Object.assign({}, o, {body: JSON.stringify({drafts: n})})); if (!r.ok) return r; const j = await r.json(); __MINE.add(String(j.drafts.id)); __PV = String((j.drafts.conversation && j.drafts.conversation.id) || j.drafts.conversation);
    console.log('PREVIEW ' + __PV + ' tracker ' + (b.match(/agc-tracker-partner2-\d/g) || []).join(',') + ' orange ' + (b.match(/<span style="color:#F2B33D;[^>]*>[^<]{0,60}/g) || []).join(' ; ') + ' note ' + /Please note/.test(b) + ' ATT ' + (d.attachments || []).map(a => a.filename).join(', '));
    return {ok: true, status: r.status, json: async () => j, text: async () => JSON.stringify(j)}; }
  const k = (s.match(/\/v1\/drafts\/([0-9a-f-]{36})/) || [])[1]; if (m === 'DELETE' && k && __MINE.has(k)) return __RW(u, o);
  return {ok: true, status: 200, json: async () => ({posts: {id: 'p'}}), text: async () => '{}'}; };
const __ST = '📆 PLACE HOLDER DATE 📆', __wr = r => !r || r.id !== 'recwv4ziXavleulJo' ? r : new Proxy(r, {get: (t, p) => p === 'getCellValue' ? f => f === 'fld8AMx5M1isDckxq' ? {name: __ST} : t.getCellValue(f) : p === 'getCellValueAsString' ? f => f === 'fld8AMx5M1isDckxq' ? __ST : t.getCellValueAsString(f) : typeof t[p] === 'function' ? t[p].bind(t) : t[p]});
const __gt = x => { const t = base.getTable(x); return {id: t.id, name: t.name, fields: t.fields, getField: f => t.getField(f), selectRecordsAsync: async q => { const r = await t.selectRecordsAsync(q); return {records: r.records.map(__wr), recordIds: r.recordIds, getRecord: i => __wr(r.getRecord(i))}; }, selectRecordAsync: async (i, q) => __wr(await t.selectRecordAsync(i, q)),
  createRecordAsync: async () => 'recPREVIEW', createRecordsAsync: async a => a.map(() => 'recPREVIEW'), updateRecordAsync: async () => {}, updateRecordsAsync: async () => {}, deleteRecordAsync: async () => {}, deleteRecordsAsync: async () => {}}; };
const __PB = {id: base.id, name: base.name, tables: base.tables, getTable: __gt};
await (async base => {
