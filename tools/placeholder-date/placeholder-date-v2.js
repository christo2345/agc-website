// 🗓️ PLACEHOLDER DATE v2 (Archibald, Dec 29 2026, Chris, relay recFKeDozd1x2K3WI): replaces the fixed 'Please note' line of Dec 11, which was stamped on
// drafts whatever they were about. On a Place Holder Date job (the AGC # in the subject) the install date itself now says it isn't confirmed:
//  - in a box or table (the date stands alone): 'To be confirmed' in orange. In a request (title 'Mission request', 'Quote request') the partner has to say
//    if the day works, so there it is the date + ', to be confirmed' in orange
//  - in a sentence about the install: the date + ' (not confirmed yet)'. Site visit, delivery and ship dates, questions and quoted mail are never touched.
// No line is ever added. Hands-off projects are never touched. Innermost hook, so it sees the finished email.
{ const __pdF = globalThis.fetch, __pdMode = b => /<title>[^<]*request/i.test(b) || /\b(?:mission|quote) request\b/i.test(b.replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 900)) ? 'date' : 'tbc'; const __pdS = v => (v == null ? '' : String(v)).trim(); let __pdQ = null;
  const __pdRow = async (subj, txt) => { const NUM = /(?<![\d$.,])1\d{4}(?![\d,]|\.\d)/g; let ns = __pdS(subj).match(NUM) || []; if (!ns.length) ns = __pdS(txt).slice(0, 600).match(NUM) || [];
    ns = [...new Set(ns)].filter(n => !['17329', '17334', '19043', '19072'].includes(n)); if (!ns.length) return '';
    if (!__pdQ) __pdQ = await base.getTable('tblziZ2NmNH2m3HfJ').selectRecordsAsync({fields: ['fldun3cFC3XoZgKbq', 'fld8AMx5M1isDckxq', 'fldA1kSKZSDYL7mpp']});
    for (const n of ns) { const r = __pdQ.records.find(x => __pdS(x.getCellValueAsString('fldun3cFC3XoZgKbq')) === n); if (r && /PLACE\s*HOLDER/i.test(r.getCellValueAsString('fld8AMx5M1isDckxq'))) return __pdS(r.getCellValue('fldA1kSKZSDYL7mpp')).slice(0, 10); } return ''; };
  const __pdFix = (h, ymd, mode) => { const m = __pdS(ymd).match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!m) return h; const y = m[1], mo = +m[2], d = +m[3];
    const EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][mo - 1], AB = '(?:' + EN + '|' + EN.slice(0, 3) + (mo === 9 ? '|Sept' : '') + ')\\.?';
    const RNG = '(?!\\d|\\s*(?:-|to|through|until|and|or|&)\\s*(?:' + AB + '\\s*)?\\d)', WD = '(?:(?:Mon|Tues?|Wed(?:nes)?|Thu(?:rs)?|Fri|Sat(?:ur)?|Sun)(?:day)?\\.?,?\\s+)?';
    const DT = WD + '(?:' + AB + '\\s+0?' + d + '(?:st|nd|rd|th)?' + RNG + '(?:,?\\s+' + y + ')?|' + y + '-' + m[2] + '-' + m[3] + '|0?' + mo + '\\/0?' + d + '\\/(?:' + y + '|' + y.slice(2) + ')(?!\\d))';
    const qi = h.search(/<blockquote|<div[^>]*class="[^"]*(?:missive_quote|gmail_quote)/i), head = qi < 0 ? h : h.slice(0, qi), tail = qi < 0 ? '' : h.slice(qi);
    const seg = head.split(/(<!--[\s\S]*?-->|<style[\s\S]*?<\/style>|<[^>]*>)/i), INL = /^<\/?(?:a|b|strong|i|em|u|span|font)\b/i, runs = []; let cur = [];
    seg.forEach((s, i) => { if (i % 2) { if (!INL.test(s)) { if (cur.length) runs.push(cur); cur = []; } } else if (s) cur.push(i); }); if (cur.length) runs.push(cur);
    const plain = r => r.map(i => seg[i]).join('').replace(/&(?:nbsp|emsp|ensp|thinsp);/gi, ' ').replace(/&#39;|&rsquo;/g, "'").replace(/\s+/g, ' ').trim(); let prev = '', n = 0;
    const HEDGE = /not (?:yet )?(?:been )?(?:confirmed|firm|final)|n't (?:been )?(?:confirmed|firm|final)|unconfirmed|place ?holder|tentative|to be confirmed|still (?:being )?confirm/i, OTHER = /visit|survey|site check|ship|deliver|arriv|pick ?up|expir|invoice|due\b|photos?\b/i, INST = /install|launch/i;
    for (const r of runs) { const t = plain(r); if (!t) continue; const RE = new RegExp('\\b' + DT, 'gi'); if (!RE.test(t) || HEDGE.test(t)) { prev = t; continue; }
      const alone = new RegExp('^(?:(?:install(?:ation)?|launch|service) (?:date|day)\\s*:?\\s*)?' + DT + '(?:\\s*(?:,|·|at|@|\\|)?\\s*\\d{1,2}(?::\\d{2})?\\s*(?:[ap]\\.?m\\.?)[^a-z]{0,20}(?:\\d{1,2}(?::\\d{2})?\\s*[ap]\\.?m\\.?)?)?\\.?(?:\\s*Add to my calendar)?$', 'i').test(t);
      if (alone) { if (OTHER.test(prev) && !INST.test(prev)) { prev = t; continue; } let done = false; const O = x => '<span style="color:#F2B33D;">' + x + '</span>';
        for (const i of r) { const x = new RegExp(DT, 'i').exec(seg[i]); if (!x) continue; const L0 = seg[i].slice(0, x.index), R0 = seg[i].slice(x.index + x[0].length); seg[i] = mode === 'date' ? L0 + O(x[0] + ', to be confirmed') + R0 : L0 + O('To be confirmed'); done = true; n++; break; }
        if (done && mode !== 'date') { let after = false; for (const i of r) { if (after) seg[i] = ''; if (/To be confirmed<\/span>$/.test(seg[i])) after = true; } } prev = t; continue; }
      for (const i of r) seg[i] = seg[i].replace(new RegExp('\\b' + DT, 'gi'), (tok, off) => { const all = r.map(k => k === i ? seg[k].slice(0, off) + '\u0001' + seg[k].slice(off) : seg[k]).join(''), p = all.indexOf('\u0001'), A = all.slice(0, p), B = all.slice(p + 1);
        const cuts = [...A.matchAll(/[.!?]\s+(?=[A-Z])/g)].filter(k => !/\b(?:Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec|St|Mr|Ms|No)$/i.test(A.slice(0, k.index))), st = cuts.length ? cuts[cuts.length - 1].index : 0, B2 = B.slice(tok.length), en = B2.search(/[.!?](?:\s|$)/), sen = A.slice(st) + tok + (en < 0 ? B2 : B2.slice(0, en + 1));
        if (/\?\s*$/.test(sen) || (OTHER.test(sen) && !INST.test(sen))) return tok; n++; return tok + ' (not confirmed yet)'; });
      prev = t; }
    if (n) console.log('🗓️ placeholder install date: ' + n + ' place(s) now say it is not confirmed'); return seg.join('') + tail; };
  globalThis.fetch = async (u, o) => { try { if (/missiveapp\.com\/v1\/drafts\/?$/.test(__pdS(u)) && o && /POST/i.test(__pdS(o.method)) && typeof o.body === 'string') { const j = JSON.parse(o.body), d = j && j.drafts;
    if (d && !d.send && typeof d.body === 'string' && d.body && (d.to_fields || []).some(x => !/@(?:americangraphiccontractors|canadiangraphiccontractors)\.com$/i.test(__pdS(x && x.address)))) { const day = await __pdRow(d.subject, d.body.replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' '));
      if (day) { const b = __pdFix(d.body, day, __pdMode(d.body)); if (b !== d.body) { d.body = b; o = Object.assign({}, o, {body: JSON.stringify(j)}); } } } } } catch (e) { console.log('placeholder date: ' + e); }
    return __pdF(u, o); }; }
