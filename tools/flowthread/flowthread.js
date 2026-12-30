// ✉️ ONE AGC FLOW THREAD PER PARTNER v1 (Humphrey 6.3, Dec 30 2026, Chris by voice, relay recnAj2IEbkMgU4Ts): every onboarding and paperwork email to a partner
//    replies in that partner's ONE thread, subject 'Your AGC Flow account', projects or not. Only a draft marked flow_partner (true, or the news in a few words) is touched; project emails never are.
//    The subject stays the same because Gmail and Outlook split a thread when it changes; the news goes in the preview line of the inbox, the header and the first sentence.
//    Thread id: AGC INSTALLERS '✉️ AGC FLOW THREAD'. Empty = an older AGC Flow email to this partner is looked up first, else a new thread starts. Shared piece:
//    keep it FIRST in the script, so it runs last. Any error here = the email leaves exactly as the agent made it.
{ const __ftF = globalThis.fetch, FT = {subj: 'Your AGC Flow account', tbl: 'tblMBJZ7INhXhjDAC', thread: 'fldTWi254jS35geKN', em: ['fldNqCuxttmg4GsWn', 'fldkLrALWIYKGHBVz', 'fldOMIuWzg3rkB4Vh', 'fldB4gpgkg6jC5SiT']};
  const s = v => (v == null ? '' : String(v)).trim(), A = 'https://public.missiveapp.com/v1', one = x => Array.isArray(x) ? x[0] : x, bare = t => s(t).replace(/^((re|fw|fwd)\s*:\s*)+/i, '').trim();
  const OURS = /@(americangraphiccontractors|canadiangraphiccontractors)\.com$/i, OLD = /^(your agc flow (account|changes are saved)|welcome aboard|tax form received|new tax form needed|one more thing|documents received)\b/i;
  const plain = h => s(h).replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(head|style|script|title)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<div[^>]*(display\s*:\s*none|mso-hide\s*:\s*all)[^>]*>[\s\S]*?<\/div>/gi, ' ');
  const firstLine = h => { for (const m of plain(h).matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)) { const t = m[1].replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&zwnj;|&#8203;/g, ' ').replace(/\s+/g, ' ').trim(); if (t.length > 25) return t.slice(0, 140); } return ''; };
  globalThis.fetch = async (u, o) => {
    if (!(/missiveapp\.com\/v1\/drafts\/?$/.test(String(u)) && o && /POST/i.test(String(o.method)) && typeof o.body === 'string' && o.body.includes('"flow_partner"'))) return __ftF(u, o);
    let j; try { j = JSON.parse(o.body); } catch (e) { return __ftF(u, o); }
    const d = one(j.drafts); const mark = d && d.flow_partner, on = mark === true || (typeof mark === 'string' && !!mark.trim()); if (d) delete d.flow_partner;
    const asIs = Object.assign({}, o, {body: JSON.stringify(j)});
    if (!on || !s(d.body) || /^\s*(\[|preview\b)/i.test(s(d.subject))) return __ftF(u, asIs);
    let send = null, recs = [], old = '', T = null;
    try {
      const H = {headers: {'Authorization': 'Bearer ' + input.secret('MISSIVE_TOKEN')}}, get = async p => { const r = await __ftF(A + p, H); return r.ok ? r.json() : null; };
      const to = s(d.to_fields && d.to_fields[0] && d.to_fields[0].address).toLowerCase(); if (!to || OURS.test(to)) throw new Error('no partner address');
      T = base.getTable(FT.tbl);
      const q = await T.selectRecordsAsync({fields: [FT.thread, ...FT.em]});
      recs = q.records.filter(r => FT.em.some(f => s(r.getCellValueAsString(f)).toLowerCase().split(/[\s,;<>()]+/).includes(to))); if (!recs.length) throw new Error(to + ' is not on AGC INSTALLERS');
      old = recs.map(r => s(r.getCellValueAsString(FT.thread))).find(Boolean) || '';
      let conv = old, msgs = null; const read = async id => { const m = await get('/conversations/' + encodeURIComponent(id) + '/messages?limit=10'); return m && (m.messages || []).filter(x => !x.draft); };
      if (conv) { msgs = await read(conv); if (!msgs || (!msgs.length && !((await get('/conversations/' + encodeURIComponent(conv) + '/drafts')) || {drafts: []}).drafts.length)) conv = ''; }   // gone, or its only draft was thrown away
      if (!conv) { const l = await get('/conversations?all=true&limit=50&email=' + encodeURIComponent(to));
        const c = ((l && l.conversations) || []).filter(x => Number(x.messages_count) > 0 && OLD.test(bare(x.latest_message_subject || x.subject)) && !/\b1\d{4}\b/.test(s(x.subject)) && (x.authors || []).some(a => OURS.test(s(a && a.address))))
          .sort((a, b) => (Number(a.created_at || a.last_activity_at) || 0) - (Number(b.created_at || b.last_activity_at) || 0))[0];
        if (c) { conv = c.id; msgs = await read(conv); } }
      const n = JSON.parse(JSON.stringify(j)), x = one(n.drafts), news = typeof mark === 'string' ? s(mark) : bare(d.subject); let subj = FT.subj;
      delete x.conversation; delete x.references; delete x.conversation_subject;
      if (conv) { x.conversation = conv; const ms = (msgs || []).slice().sort((a, b) => (Number(b.delivered_at) || 0) - (Number(a.delivered_at) || 0));
        if (ms.length) { const full = one(((await get('/messages/' + encodeURIComponent(ms[0].id))) || {}).messages) || {};
          const refs = [...new Set([...(Array.isArray(full.references) ? full.references : []), s(full.email_message_id)].map(s).filter(Boolean))].slice(-20); if (refs.length) x.references = refs;
          subj = 'Re: ' + (bare(full.subject || ms[0].subject) || FT.subj); } }   // an older thread keeps its own subject, or it would split on their side
      x.subject = subj;
      const line = firstLine(d.body), e = t => t.replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const pre = '<div style="display:none; max-height:0; overflow:hidden; mso-hide:all; font-size:1px; line-height:1px; color:#000000; opacity:0;">' + e((OLD.test(news) && /^your agc flow account/i.test(news) ? '' : news + '. ') + line) + '&nbsp;&zwnj;'.repeat(40) + '</div>';
      const b = /<table\b[^>]*bgcolor="#000000"[^>]*>\s*(?:<tbody>\s*)?<tr[^>]*>\s*<td[^>]*>/i.exec(x.body) || /<body\b[^>]*>/i.exec(x.body); x.body = b ? x.body.slice(0, b.index + b[0].length) + pre + x.body.slice(b.index + b[0].length) : pre + x.body;
      send = Object.assign({}, o, {body: JSON.stringify(n)});
    } catch (e) { console.log('agc flow thread: ' + (e && e.message || e)); return __ftF(u, asIs); }
    const r = await __ftF(u, send), text = await r.text();
    if (!r.ok) { console.log('agc flow thread: draft refused (' + r.status + '), sent on as the agent made it'); return __ftF(u, asIs); }
    try { const c = one(JSON.parse(text).drafts).conversation, id = s(c && (c.id || c)); if (id) for (const rec of recs) if (s(rec.getCellValueAsString(FT.thread)) !== id) await T.updateRecordAsync(rec.id, {[FT.thread]: id}); } catch (e) { console.log('agc flow thread id not saved: ' + (e && e.message || e)); }
    const res = {ok: true, status: r.status, statusText: 'OK', headers: r.headers, flowThread: true, json: async () => JSON.parse(text), text: async () => text}; res.clone = () => res; return res;
  }; }
