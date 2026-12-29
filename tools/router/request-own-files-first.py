s=open('wacgkGNxufo0lEppR.js',newline='').read()
a="  try { if (attId && __freshCache.has(attId)) return __freshCache.get(attId);\n"
assert s.count(a)==1
b=a+"""    // Dec 29 2026 (Humphrey, relay recb1GtQX9KS6AcE2, AGC 19247 SHERWAY.pdf): the project's OWN files first, one read. The lookup tables below (9 of them) used up
    //    the 8 reads, so a file saved on the project itself was never read again and the draft said FILE MISSING.
    if (!__ownRead) { __ownRead = true; __freshQ++; try { const P0 = base.getTable('tblziZ2NmNH2m3HfJ'), fs0 = P0.fields.filter(f => f.type === 'multipleAttachments');
      const agc0 = (S(c.subject).match(/(?<![\\d$.,])1\\d{4}(?![\\d,]|\\.\\d)/) || [])[0] || '', q0 = await P0.selectRecordsAsync({fields: ['fldun3cFC3XoZgKbq', ...fs0]});
      const r0 = agc0 && q0.records.find(x => S(x.getCellValueAsString('fldun3cFC3XoZgKbq')) === agc0);
      if (r0) for (const f of fs0) for (const x of (r0.getCellValue(f) || [])) if (x && x.url) { if (x.id) __freshCache.set(x.id, x.url); if (x.filename && !__freshCache.has('name:' + x.filename)) __freshCache.set('name:' + x.filename, x.url); } } catch (e) { console.log('own files: ' + e); } }
    if (attId && __freshCache.has(attId)) return __freshCache.get(attId);
    if (fname && __freshCache.has('name:' + fname)) return __freshCache.get('name:' + fname);
"""
s=s.replace(a,b)
k="let __freshQ = 0, __freshTables = null, __lookSrc = null;"; assert s.count(k)==1
s=s.replace(k,"let __freshQ = 0, __freshTables = null, __lookSrc = null, __ownRead = false;")
open('new.js','w',newline='').write(s)
