// 📝 PERSONAL CREDIT APPLICATION LINK v1.3 (Archibald 6.4, Dec 31 2026, Chris by voice, relay recnzvixQVh3MKsRB): "They will always have a link to this credit application that's dynamic."
// ONE shared block, the same in every script that makes client emails, at the TOP. Change it everywhere or nowhere (tools/credit-link/block.js in GitHub).
// Just before a draft is made, the CREDIT APP tile (and any text link to the credit application) opens the client's OWN form: contact id + portal code.
// Whose form: 1) the first To address in AGC CLIENTS, 2) the company whose accounting email it is (its first contact), 3) the project's CLIENT. Nobody found = the tile stays out and the PM gets ONE note.
// 🔒 v1.3 (Chris by voice, Dec 31, relay recQW5vnUWKzw8itT): a client who already has terms with AGC (💰 A/R, TERMS: = any number of days) or has applied (💳 CREDIT APP STATUS Submitted or Approved) never sees the tile or an invitation to apply, and that needs no note. C.O.D. or empty = tile.
// Never a general link, never another client's. If this block fails, the draft is still made, without the tile.
{ const __clF = globalThis.fetch, OLD = /https?:\/\/(?:www\.)?americangraphiccontractors\.com\/creditapplication\b[^"'<\s]*/gi, C = {};
  const s = v => (v == null ? '' : String(v)).trim(), l = v => s(v).toLowerCase(), PAGE = 'https://www.americangraphiccontractors.com/credit-application-new';
  const rows = async (t, fields) => C[t] || (C[t] = (await base.getTable(t).selectRecordsAsync({fields})).records);
  const clients = () => rows('tbluPxLbv2umXMK01', ['fldpi1M74PzpRsBWW', 'fldMX0cbjQPdab5oq', 'fldzQMhCPPyEudeas', 'fldPs4JJoesuPXGWO']), arows = () => rows('tblINZSYWi3Sbc5Gw', ['fld3ILNizPRUeA3ei', 'fldUNwPa5ZBm8Vg2r', 'fldLC8jAwy1Bh7vK1', 'fldPn9MYp19xHZmt8']);
  const ok = r => !!r && /^[A-Za-z0-9_-]{6,40}$/.test(s(r.getCellValueAsString('fldMX0cbjQPdab5oq')));
  const who = async (to, agc) => { const cl = await clients(), ids = x => (x || []).map(y => y.id);
    const on = x => !!agc && (x.getCellValue('fldzQMhCPPyEudeas') || []).some(p => new RegExp('^\\s*' + agc + '\\b').test(p.name || '')), jobs = x => (x.getCellValue('fldzQMhCPPyEudeas') || []).length;
    // the same email on more than one client record: the one on this project, else the one with the most projects
    for (const e of to) { const hit = cl.filter(x => l(x.getCellValueAsString('fldpi1M74PzpRsBWW')) === e && ok(x)); if (hit.length) return hit.find(on) || hit.sort((x, y) => jobs(y) - jobs(x))[0]; }
    if (to.length) { const ar = await arows();
      for (const e of to) { const hit = ar.filter(x => l(x.getCellValueAsString('fld3ILNizPRUeA3ei')).split(/[,;\s]+/).includes(e)); if (hit.length !== 1) continue;
        for (const id of ids(hit[0].getCellValue('fldUNwPa5ZBm8Vg2r'))) { const r = cl.find(x => x.id === id && ok(x)); if (r) return r; } } }
    if (agc) { const hit = cl.find(x => ok(x) && on(x)); if (hit) return hit; }
    return null; };
  // does this client have terms, or an application with us? Its own company decides; a contact without a company (or an unknown sender) goes by the accounting email, then by colleagues with the same company email domain
  const terms = async (r, to) => { const ar = await arows(), days = a => !!a && (/\d/.test(a.getCellValueAsString('fldLC8jAwy1Bh7vK1')) || /submitted|approved/i.test(a.getCellValueAsString('fldPn9MYp19xHZmt8'))), co = x => (x.getCellValue('fldPs4JJoesuPXGWO') || []).map(y => ar.find(a => a.id === y.id));
    if (r && co(r).length) return co(r).some(days);
    const mails = [...to, ...(r ? [l(r.getCellValueAsString('fldpi1M74PzpRsBWW'))] : [])].filter(e => e.includes('@')), doms = mails.map(e => e.split('@')[1]).filter(d => !/^(gmail|googlemail|outlook|hotmail|live|msn|yahoo|ymail|icloud|me|mac|aol|proton|protonmail|shaw|telus|rogers|bell|sympatico|videotron|comcast|verizon|att)\./.test(d));
    if (ar.some(a => days(a) && l(a.getCellValueAsString('fld3ILNizPRUeA3ei')).split(/[,;\s]+/).some(e => mails.includes(e)))) return true;
    return (await clients()).some(x => doms.includes(l(x.getCellValueAsString('fldpi1M74PzpRsBWW')).split('@')[1]) && co(x).some(days)); };
  const lang = t => { const n = re => (t.match(re) || []).length, fr = n(/\b(bonjour|merci|votre|vous|nous|avec|pour|une)\b/gi), es = n(/\b(hola|gracias|usted|nosotros|para|con|una|proyecto)\b/gi); return fr > 5 && fr > es ? 'fr' : es > 5 && es > fr ? 'es' : ''; };
  const link = (r, fl) => PAGE + '?c=' + r.id + '&code=' + encodeURIComponent(s(r.getCellValueAsString('fldMX0cbjQPdab5oq'))) + (fl ? '&fl=' + fl : '');
  // without the credit tile: the other two share the row; a sentence with a text link loses the link's sentence
  const strip = h => h.replace(/<td width="33%"[^>]*>(?:(?!<td width="33%")[\s\S])*?creditapplication(?:(?!<td width="33%")[\s\S])*?(?=<td width="33%")/gi, '<!--no-credit-tile-->')
    .replace(/<!--no-credit-tile-->[\s\S]*$/, t => { let k = 0; return t.replace(/<td width="33%"([^>]*?)width:\s*33%/gi, (m, a) => k++ < 2 ? '<td width="50%"' + a + 'width: 50%' : m).replace(/padding: 0px 5px 0px 5px/, 'padding: 0px 5px 0px 0px'); })
    .replace(/<p\b[^>]*>(?:(?!<\/p>)[\s\S])*?creditapplication(?:(?!<\/p>)[\s\S])*?<\/p>/gi, p => { const q = p.replace(/(?:^|(?<=[.?!>]\s?))[^.?!<>]*(?:[?!.]\s[^.?!<>]*)?<a\b[^>]*creditapplication[^>]*>[\s\S]*?<\/a>\.?/i, ''); return /creditapplication/i.test(q) ? '' : q; })
    .replace(/<a\b[^>]*creditapplication[^>]*>([\s\S]*?)<\/a>/gi, '$1');
  const pmNote = async (d, conv, to, agc) => { if (!conv) return; const N = base.getTable('tblUoB6l1p7PE1EcY'), MARK = 'CREDIT APP TILE LEFT OUT';
    const q = await N.selectRecordsAsync({fields: ['fld44x7vSfVFUTxVQ', 'fldqKgUcQgkdWS39U']});
    if (q.records.some(x => s(x.getCellValue('fld44x7vSfVFUTxVQ')) === conv && s(x.getCellValue('fldqKgUcQgkdWS39U')).startsWith(MARK))) return;
    const as = [].concat(d.add_assignees || []), tag = as.includes('21be7d6f-404e-4f04-9c57-05011ee75162') ? 'Randy' : as.includes('a0ef84c9-2999-47ec-8775-fd0431296b5c') ? 'Robert' : '';
    await N.createRecordAsync({fldV71mjvvjB5eegK: '📝 The draft in this thread has no CREDIT APP tile: ' + (to[0] || 'the recipient') + ' is not in AGC CLIENTS, so there is no personal credit application link.\nFix: add the contact to AGC CLIENTS (email + linked company). The next draft carries the tile again.',
      fld44x7vSfVFUTxVQ: conv, fldqKgUcQgkdWS39U: MARK + (agc ? ' · AGC ' + agc : ''), ...(tag ? {fld6xsu1TwJSXLEAx: [{name: tag}]} : {}), fldA4r24hA91uksrF: {name: '⏳ QUEUED'}}); };
  globalThis.fetch = async (u, o) => { let miss = null;
    try { if (/missiveapp\.com\/v1\/drafts\/?$/.test(String(u)) && o && /POST/i.test(String(o.method)) && typeof o.body === 'string' && /\/creditapplication/i.test(o.body)) {
      const j = JSON.parse(o.body), d = j && j.drafts;
      if (d && !Array.isArray(d) && typeof d.body === 'string' && /\/creditapplication/i.test(d.body)) {
        const to = [].concat(d.to_fields || []).map(x => l(x && x.address)).filter(x => x.includes('@') && !/@americangraphiccontractors\.com$/.test(x));
        const sub = s(d.subject) + ' ' + s(d.conversation_subject), txt = d.body.replace(/<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ');
        const agc = (sub.match(/\b(1[89]\d{3}|2\d{4})\b/) || txt.match(/\bAGC\s*#?\s*(\d{5})\b/) || [])[1] || '';
        let r = null, has = false; try { r = await who(to, agc); has = await terms(r, to); } catch (e) { r = null; console.log('credit link lookup: ' + (e && e.message || e)); }
        if (has) { d.body = strip(d.body); console.log('📝 credit application: client has terms or has applied, tile left out'); }
        else if (r) { const h = link(r, lang(txt)).replace(/&/g, '&amp;'); d.body = d.body.replace(OLD, h); console.log('📝 credit application link: personal'); }
        else { d.body = strip(d.body); miss = {d, to, agc}; console.log('📝 credit application: no client found, tile left out'); }
        o = Object.assign({}, o, {body: JSON.stringify(j)}); } } }
    catch (e) { console.log('credit link: ' + (e && e.message || e)); }
    const res = await __clF(u, o);
    if (miss && res && res.ok) { try { const jr = await res.clone().json(), x = jr.drafts || {}; await pmNote(miss.d, s(miss.d.conversation || x.conversation || (x.conversations || [])[0]), miss.to, miss.agc); } catch (e) { console.log('credit link note: ' + (e && e.message || e)); } }
    return res; };
  globalThis.AGC_CREDIT_LINK = link; }
// 📝 end PERSONAL CREDIT APPLICATION LINK
