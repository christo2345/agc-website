import json
a=json.load(open('auto.json'))
def rep(s,o,n,c=1):
    assert s.count(o)==c,(s.count(o),o[:90]); return s.replace(o,n)
s1=a['nodes'][0]['inputs']['script']
# 1) settle helper + image OCR
s1=rep(s1,"const recId = S(c.recordId);\n","""const recId = S(c.recordId);
// 🧾 Dec 29 2026 (Chris, relay recm1PgtQZaxIowfA, desk 5.3): the WHOLE set of certificates is read, one run per email.
//   - one email with several files changes the record several times: each run waits a moment, so the first one sees every file and the
//     others find its claim and stop (one partner got two verdicts and two notes for one email).
//   - every file on the record is read (it stopped after the 2 newest, and 'AMERICAN_GRAPHI' in the name was not seen as an AGC file).
//   - a file that is really a picture (JPG / PNG, also when it is called .pdf) is read as a picture. A failed read is tried once more.
const MAX_FILES = 10;
const settle = async ms => { const until = Date.now() + ms; while (Date.now() < until) { const t = Math.min(until, Date.now() + 1000); while (Date.now() < t) { /* waiting (no setTimeout in Airtable scripts) */ } try { await I.selectRecordAsync(recId, {fields: [SEEN_F]}); } catch (e) {} } };
const claimsOf = txt => S(txt).split('\\n').map(l => S(l).match(/^CLAIM\\s+(\\S+)\\s+(.*)$/)).filter(Boolean).map(m => ({ts: m[1], age: Date.now() - Date.parse(m[1]), ids: m[2].split(/[\\s,;]+/).filter(Boolean)})).filter(x => x.age >= 0 && x.age < CLAIM_MS);
const isPic = b => (b[0] === 0xFF && b[1] === 0xD8) || (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47);
const visionPic = async bytes => {
  if (!VKEY || bytes.length > 8000000) return '';
  try {
    const r = await fetch('https://vision.googleapis.com/v1/images:annotate', {method: 'POST', headers: {'Content-Type': 'application/json', 'X-goog-api-key': VKEY},
      body: JSON.stringify({requests: [{image: {content: b64(bytes)}, features: [{type: 'DOCUMENT_TEXT_DETECTION'}]}]})});
    if (!r.ok) return '';
    const j = await r.json(), p = (j.responses || [])[0] || {};
    return S(p.fullTextAnnotation && p.fullTextAnnotation.text).replace(/[ \\t]+/g, ' ');
  } catch (e) { return ''; }
};
const AGC_NAME = /american[\\s_.\\-]*graph/i;
""")
s1=rep(s1,"try {\n  const r = await I.selectRecordAsync(recId, {fields: ['fld1tWSQG0N6eUkAy'","""try {
  { const p = await I.selectRecordAsync(recId, {fields: ['fldNTqtWxhTl5a4bX', SEEN_F, 'fldfebLYNn6ydRBEQ']});
    const seen = S(p && p.getCellValue(SEEN_F)).split('\\n').filter(l => !/^CLAIM\\s/.test(S(l))).join(' ');
    if (p && !p.getCellValue('fldfebLYNn6ydRBEQ') && (p.getCellValue('fldNTqtWxhTl5a4bX') || []).some(f => !seen.includes(S(f.id)))) await settle(12000);
    T0 = Date.now(); }
  const r = await I.selectRecordAsync(recId, {fields: ['fld1tWSQG0N6eUkAy'""")
s1=rep(s1,"""  } else {
    if (r && ids.length) {
      const ts = new Date(nowMs).toISOString();
      await I.updateRecordAsync(r.id, {[SEEN_F]: (finalsText ? finalsText + '\\n' : '') + 'CLAIM ' + ts + ' ' + ids.join(',')});
      claimed = true; out.claimTs = ts; out.claimIds = ids.join(',');
    }
""","""  } else {
    let taken = '';
    if (r && ids.length) {
      // another run may have claimed the files while this one was in the phishing gate: look again right before claiming, and once after
      const c1 = await I.selectRecordAsync(r.id, {fields: [SEEN_F]});
      const other = claimsOf(c1 && c1.getCellValue(SEEN_F)).find(x => ids.every(id => finals.has(id) || x.ids.includes(id)));
      if (other) taken = other.ts;
      else {
        const ts = new Date().toISOString(), mark = 'CLAIM ' + ts + ' ' + ids.join(',');
        await I.updateRecordAsync(r.id, {[SEEN_F]: (finalsText ? finalsText + '\\n' : '') + mark});
        await settle(3000);
        const c2 = await I.selectRecordAsync(r.id, {fields: [SEEN_F]});
        const mine = S(c2 && c2.getCellValue(SEEN_F)).includes(mark), won = claimsOf(c2 && c2.getCellValue(SEEN_F)).find(x => x.ts !== ts && ids.every(id => finals.has(id) || x.ids.includes(id)));
        if (!mine && won) taken = won.ts;
        else { claimed = true; out.claimTs = ts; out.claimIds = ids.join(','); }
      }
    }
    if (taken) { out.go = 'skip'; out.files = 'being read by another run (claim ' + taken + '): ' + files.map(f => S(f.filename)).join(', '); }
    else {
""")
s1=rep(s1,"    const agcFile = f => /american graphic|\\bagc\\b/i.test(S(f.filename)) ? 1 : 0;\n    for (const f of [...files].reverse().sort((a, b) => agcFile(b) - agcFile(a)).slice(0, 5)) {",
"    const agcFile = f => AGC_NAME.test(S(f.filename)) || /(^|[^a-z])agc([^a-z]|$)/i.test(S(f.filename)) ? 1 : 0;\n    for (const f of [...files].reverse().sort((a, b) => agcFile(b) - agcFile(a))) {")
s1=rep(s1,"      if (readable >= 2) { names.push(S(f.filename) + ' (not read: 2 newer files already read)'); continue; }\n",
"      if (parts.length >= MAX_FILES) { names.push(S(f.filename) + ' (not read: more than ' + MAX_FILES + ' files)'); continue; }\n")
i=s1.index("      let t = '', how = 'text';\n      try {"); j=s1.index("      t = t.replace(/[\\u0000",i)
s1=s1[:i]+"""      let t = '', how = 'text';
      const enough = () => t.replace(/[^A-Za-z0-9]/g, '').length >= 40;
      for (let go2 = 0; go2 < 2 && !enough() && !late(); go2++) { // a failed read is tried once more, the second time straight with Google Vision
        try {
          const res = await fetch(S(f.url)); if (!res.ok) throw new Error('download ' + res.status);
          const bytes = new Uint8Array(await res.arrayBuffer());
          if (isPic(bytes)) { how = 'scan'; if (spent() < 55000) t = await visionPic(bytes); else { how = 'scan not read: out of time'; break; } }
          else if (/\\.pdf$/i.test(S(f.filename)) || /pdf/i.test(S(f.type))) {
            how = 'text';
            if (!go2 && bytes.length <= 4000000) { try { t = S(await readPdf(bytes)); } catch (e) { t = ''; } }
            if (!enough()) { if (spent() < 55000) { const v = await visionPdf(bytes); if (v) { t = v; how = 'scan'; } } else { how = 'scan not read: out of time'; break; } } }
          else { how = 'not a PDF'; break; }
        } catch (e) { how = 'unreadable (' + S(e && e.message || e).slice(0, 40) + ')'; }
      }
"""+s1[j:]
s1=rep(s1,"names.push(S(f.filename) + ' (' + (t ? how : 'unreadable') + ')');","names.push(S(f.filename) + ' (' + (enough() ? how + (AGC_NAME.test(t) ? ', AGC in the text' : '') : 'unreadable') + ')');")
s1=rep(s1,"+ t.slice(0, 7000));","+ t.slice(0, files.length > 5 ? 5000 : 7000));")
s1=rep(s1,".slice(0, 30000);",".slice(0, 50000);")
s1=rep(s1,"    if (out.go !== 'yes') await restore('no readable text');\n  }\n","    if (out.go !== 'yes') await restore('no readable text');\n    }\n  }\n")
a['nodes'][0]['inputs']['script']=s1
a['nodes'][0]['description']="Reads the text of ALL the installer's insurance files, AGC's own certificate first, then newest (scans and pictures with Google Cloud Vision, a failed read is tried once more). Waits a moment so one email with several files is one run. go = skip when COI FILES READ already marks every file as read, or another run's live claim covers them. Dec 29: whole set, max 10 files, time budget; a file that could not be read is named in 'files'."
g=a['nodes'][1]; ai=g['branches'][0]['nodes'][0]; s3n=g['branches'][0]['nodes'][1]
t=ai['inputs']['prompt']['template']
k=[i for i,x in enumerate(t) if isinstance(x,str) and 'newest first. If there are several' in x][0]
t[k]=rep(t[k],"Below is the text of the installer's insurance file(s), newest first. If there are several, use the most recent valid commercial general liability (CGL) certificate (the latest expiry date).",
"Below is the text of the installer's insurance file(s), a certificate made out to AGC first, then newest first.\n\nJUDGE THE WHOLE SET, NOT EACH FILE ALONE. An installer often has several certificates for the SAME policy, each made out to a different party (AGC, a mall, a landlord, a client). A certificate for a mall or landlord never cancels the certificate for AGC. Steps: 1) Look through EVERY file for American Graphic Contractors. The name can be cut off or split over lines, and the certificate can be in French. 2) If any certificate names AGC as additional insured and its policy is still valid (not expired today), or it has the same policy number as a valid certificate, then agc_named is \"additional_insured\", also when the newest files name other parties. Take the policy, dates and limit from that policy. 3) Only when no file does, use the most recent valid commercial general liability (CGL) certificate (the latest expiry date).")
k=[i for i,x in enumerate(t) if isinstance(x,str) and '- notes: one short sentence' in x][0]
t[k]=rep(t[k],"or the policy is cancelled). No dashes.","or the policy is cancelled, or the certificate for AGC shows another legal name than the newest ones). Certificates for a mall or landlord next to a valid AGC certificate are normal, don't call them a problem. No dashes.")
ai['description']="Reads the whole set of certificates together (Claude 5.5 Opus) and writes the one sentence for the installer (APPROVED, or what to fix). A mall or landlord certificate never cancels AGC's own one."
s3=s3n['inputs']['script']
s3=rep(s3,"    const f = {}, said = [];\n","""    const f = {}, said = [];
    // 🧾 Dec 29 2026 (Chris, relay recm1PgtQZaxIowfA, desk 5.3): never 'AGC not named' (or no valid COI, or expired) while a file on the
    // record is unread, or while AGC's name is in a file the AI called 'not named'. That is CAN'T TELL: status stays, the PM looks, no draft.
    const unread = S(c.files).split(/\\)\\s*,\\s*/).filter(x => /\\((not read|unreadable|scan not read|not a PDF|🛡️ not opened)/i.test(x)).map(x => x.replace(/\\s*\\((not read|unreadable|scan not read|not a PDF|🛡️ not opened)[\\s\\S]*$/i, '').trim());
    const clean = found && isDate(exp) && named === 'additional_insured' && exp >= today;
    const cant = S(c.go) === 'yes' && !clean && (unread.length > 0 || (named === 'not_named' && /, AGC in the text/.test(S(c.files))));
    const cantWhy = unread.length ? unread.length + ' file(s) on the record could not be read: ' + unread.join(', ').slice(0, 160) : 'AGC is mentioned in a file, but the reader did not find it as additional insured';
""")
s3=rep(s3,"    if (found && isDate(exp)) {\n      const old","    if (cant) {\n      said.push(\"👁️ can't tell yet if AGC is named (\" + cantWhy + ')');\n    } else if (found && isDate(exp)) {\n      const old")
s3=rep(s3,"const eye = !found && S(c.go) !== 'yes';","const eye = cant || (!found && S(c.go) !== 'yes');")
s3=rep(s3,"const tail = eye ? ' · check: PM","const tail = cant ? ' · check: PM to check the certificates by eye, no COI request until the PM confirms AGC is missing' : eye ? ' · check: PM")
s3=rep(s3,"eye ? '👁️ The agent could not read this file.","cant ? '👁️ PM: please open the certificates and check by eye whether AGC LLC is named as additional insured. Nothing was drafted to the installer.' : eye ? '👁️ The agent could not read this file.")
s3=rep(s3,"eye ? 'COI file could not be read, PM to check by eye · '","cant ? 'COI needs a look, PM to check by eye · ' : eye ? 'COI file could not be read, PM to check by eye · '")
s3=rep(s3,"body: ok ? 'COI approved' : 'COI needs a fix'","body: ok ? 'COI approved' : eye ? 'COI needs a look' : 'COI needs a fix'")
s3=rep(s3,"    status = (found && named === 'additional_insured' ?","    status = (!cant && found && named === 'additional_insured' ?")
s3=rep(s3,"const ok = found && named === 'additional_insured', co","const ok = !cant && found && named === 'additional_insured', co")
s3=rep(s3,"        status += pr.ok ? ' · 💬 result posted in Missive' : ' · ⚠️ Missive card not posted (' + pr.status + ')';\n","""        status += pr.ok ? ' · 💬 result posted in Missive' : ' · ⚠️ Missive card not posted (' + pr.status + ')';
        // 🧾 Dec 29 2026 (Chris): ONE insurance note per thread. Once the new note is in, the older 'AGC Insurance' notes of this thread go (history stays in 🛡️ INSURANCE CHECK).
        if (pr.ok) { try {
          const HP = {'Authorization': 'Bearer ' + input.secret('MISSIVE_TOKEN')}, PJ = await pr.json(), np = Array.isArray(PJ.posts) ? PJ.posts[0] : PJ.posts, newId = S(np && np.id);
          if (newId) {
            const lr = await fetch('https://public.missiveapp.com/v1/conversations/' + encodeURIComponent(conv) + '/posts?limit=10', {headers: HP});
            const oldP = ((lr.ok ? await lr.json() : {}).posts || []).filter(x => x && S(x.id) && S(x.id) !== newId && S(x.username) === 'AGC Insurance');
            let gone = 0; for (const x of oldP) { const dl = await fetch('https://public.missiveapp.com/v1/posts/' + encodeURIComponent(S(x.id)), {method: 'DELETE', headers: HP}); if (dl.ok) gone++; else console.log('old note not removed: ' + dl.status); }
            if (oldP.length) status += ' · 🧹 ' + gone + ' of ' + oldP.length + ' older insurance note(s) removed';
          }
        } catch (e) { console.log('one note: ' + e); } }
""")
# 🎄 our own holiday auto-reply is not an answer (Archibald, relay recrTc3Qrpen0YZ5M, same test as SMART REPLY)
s3=rep(s3,".messages || []).filter(m => m && !m.draft).sort((p, q) => (Number(q.delivered_at) || 0) - (Number(p.delivered_at) || 0));\n          // 🛰️",".messages || []).filter(m => m && !m.draft && !(AGCR.test(S(m.from_field && m.from_field.address)) && /●\\s*Holiday hours|Happy Holidays from all of us at American Graphic Contractors|We are closed for the holidays/i.test(S(m.subject) + ' ' + S(m.preview)))).sort((p, q) => (Number(q.delivered_at) || 0) - (Number(p.delivered_at) || 0)); // 🎄 our holiday auto-reply is not an answer (Dec 29, relay recrTc3Qrpen0YZ5M)\n          // 🛰️")
s3n['inputs']['script']=s3
s3n['description']=s3n['description'].rstrip()+" Dec 29: never 'AGC not named' while a file is unread (👁️ can't tell, PM looks, no draft); one insurance note per thread."
a['description']=a['description'].replace(' SAVED AS AN UNPUBLISHED DRAFT.','')+" Dec 29 2026 (Chris, relay recm1PgtQZaxIowfA): the whole set of certificates is judged together, a mall or landlord COI never cancels AGC's own one; every file is read (max 10, pictures too, one retry); an unread file means CAN'T TELL and a PM check, never a fix request; one email = one run and one note per thread."
json.dump(a,open('new.json','w'),ensure_ascii=False)
open('n1.js','w').write(s1); open('n3.js','w').write(s3)
