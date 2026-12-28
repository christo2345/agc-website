// 🎄 HOLIDAY GATE (desk 4.2 Barnaby, Dec 18 2026, Chris on DESK RELAY recLJ9cS0NPM2iPTK). No AI, sends nothing.
// On a day the AGC Holiday Calendar marks AGC CLOSED (a row named '... AGC CLOSED' with no partner, client or team link; Chris's time,
// America/Mexico_City) this run stops HERE, before any AI step, and the skipped trigger goes to 🔁 REPLAYS (🎄 HELD) for the
// catch-up when AGC opens again. Open days: nothing changes. To switch the gate off, delete this block.
{ const __HG = {name: "TAX FORM CHECK", wfl: "wfl1Oh9mnvziNjYjx", hook: "", log: true, testDay: ""};
  const __hgDay = /^\d{4}-\d{2}-\d{2}$/.test(__HG.testDay) ? __HG.testDay : new Date(Date.now() - 6 * 3600000).toISOString().slice(0, 10);
  let __hgClosed = false, __hgWhy = '';
  try {
    const q = await base.getTable('tblN3LmMIb3auuWMQ').selectRecordsAsync({fields: ['fldHP4uXQ3cdceyUM', 'fldi6wgyZAoOJnCab', 'fldEfqKjVybhr3ghp', 'fldOgJHtDhxce2Fjg', 'fldAzqvEtXiwqmRrC', 'fldy50IFZlfCIUETY']});
    for (const r of q.records) {
      const n = String(r.getCellValue('fldHP4uXQ3cdceyUM') || ''), s = String(r.getCellValue('fldi6wgyZAoOJnCab') || '').slice(0, 10), e = String(r.getCellValue('fldEfqKjVybhr3ghp') || s).slice(0, 10);
      const linked = ['fldOgJHtDhxce2Fjg', 'fldAzqvEtXiwqmRrC', 'fldy50IFZlfCIUETY'].some(f => (r.getCellValue(f) || []).length > 0);
      if (/\bAGC\W*CLOSED\b/i.test(n) && !linked && s && s <= __hgDay && __hgDay <= e) { __hgClosed = true; __hgWhy = n + ' (' + s + ' to ' + e + ')'; }
    }
  } catch (err) { __hgClosed = /^(2026-12-2[4-8]|2026-12-31|2027-01-0[1-3])$/.test(__hgDay); __hgWhy = 'calendar not readable, Christmas dates used (' + err + ')'; }
  if (__hgClosed) {
    console.log('🎄 HOLIDAY GATE: AGC closed on ' + __hgDay + ' (' + __hgWhy + '). Stopped before any AI step.');
    if (__HG.log) { try {
      const R = base.getTable('tblO6vb1C3Zvx4JD7');
      let c0 = {}; try { c0 = input.config() || {}; } catch (err) {}
      let body = c0.payload; if (typeof body === 'string') { try { body = JSON.parse(body); } catch (err) {} }
      const b = body && typeof body === 'object' ? body : {};
      const conv = String((b.conversation && b.conversation.id) || b.conversationId || b.cid || '').trim();
      const subj = String((b.conversation && (b.conversation.subject || b.conversation.latest_message_subject)) || (b.latest_message && b.latest_message.subject) || (b.message && b.message.subject) || c0.subject || '').trim();
      const rec = String((JSON.stringify(c0).match(/rec[A-Za-z0-9]{14}/) || [''])[0]);
      const replay = !!(__HG.hook && conv);
      const key = '🎄 HELD · ' + __HG.name + ' · ' + (conv ? 'conv ' + conv.slice(0, 8) : rec ? 'record ' + rec : 'run ' + __hgDay);
      let res;
      if (replay) {
        let keep = b; let txt = JSON.stringify({hook: __HG.hook, wfl: __HG.wfl, day: __hgDay, body: keep});
        if (txt.length > 90000) { keep = Object.assign({}, b); for (const k of ['latest_message', 'message', 'comment']) if (keep[k] && typeof keep[k] === 'object') keep[k] = Object.assign({}, keep[k], {body: '', preview: String(keep[k].preview || '').slice(0, 500)}); txt = JSON.stringify({hook: __HG.hook, wfl: __HG.wfl, day: __hgDay, body: keep}); }
        res = txt.length > 95000 ? JSON.stringify({hook: __HG.hook, wfl: __HG.wfl, day: __hgDay, body: {conversation: {id: conv, subject: subj}}}) : txt;
      } else {
        res = '🎄 ' + __HG.name + ' skipped on ' + __hgDay + ' (AGC closed). Nothing to resend: it runs again on its own when AGC is open.' + (subj ? ' Subject: ' + subj.slice(0, 200) : '') + (c0.senderAddress ? ' From: ' + String(c0.senderAddress).slice(0, 120) : '') + (rec ? ' Record: ' + rec : '');
      }
      const q = await R.selectRecordsAsync({fields: ['fldVfh2GezE7cgVmp', 'fld4yROEEcr1cXpWq', 'fldWq66h50SRpI7aH']});
      const old = q.records.find(r => String(r.getCellValue('fldVfh2GezE7cgVmp') || '').startsWith(key) && /🎄 HELD/.test(r.getCellValueAsString('fld4yROEEcr1cXpWq')) && !r.getCellValue('fldWq66h50SRpI7aH'));
      if (old) { if (replay) await R.updateRecordAsync(old.id, {fldYQdi7fXHJoWzUa: res}); }
      else {
        const f = {fldVfh2GezE7cgVmp: (key + (subj ? ' · ' + subj : '')).slice(0, 250), fld4yROEEcr1cXpWq: {name: replay ? '🎄 HELD' : '🎄 HELD · NO REPLAY'}, fldYQdi7fXHJoWzUa: res};
        if (conv) f.fldqKdCiNSqKkgVOg = conv;
        await R.createRecordAsync(f);
      }
    } catch (err) { console.log('🎄 HOLIDAY GATE: replay log failed: ' + err); } }
    output.set("go", "no");
    return;
  }
}
const S = v => (v == null ? '' : String(v)).trim();
// UTF-8 decode with a built-in decoder (Airtable's TextDecoder can't be trusted with byte slices)
const utf8 = b => {
  let out = '', ch = [];
  for (let i = 0; i < b.length;) {
    let c = b[i++];
    if (c >= 0xf0 && c < 0xf8) c = ((c & 7) << 18) | ((b[i++] & 63) << 12) | ((b[i++] & 63) << 6) | (b[i++] & 63);
    else if (c >= 0xe0) c = ((c & 15) << 12) | ((b[i++] & 63) << 6) | (b[i++] & 63);
    else if (c >= 0xc0) c = ((c & 31) << 6) | (b[i++] & 63);
    if (c > 0xffff) { c -= 0x10000; ch.push(0xd800 + (c >> 10), 0xdc00 + (c & 0x3ff)); } else ch.push(c);
    if (ch.length >= 8192) { out += String.fromCharCode.apply(null, ch); ch = []; }
  }
  return out + String.fromCharCode.apply(null, ch);
};
const latin1 = b => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return s; };

// ---------- pure-JS raw DEFLATE decoder (no DecompressionStream needed; based on tinf by J. Ibsen) ----------
const INF = (() => {
  function Tree() { this.table = new Uint16Array(16); this.trans = new Uint16Array(288); }
  const sltree = new Tree(), sdtree = new Tree();
  const lbits = new Uint8Array(30), lbase = new Uint16Array(30), dbits = new Uint8Array(30), dbase = new Uint16Array(30);
  const clcidx = new Uint8Array([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
  const code_tree = new Tree(), lengths = new Uint8Array(288 + 32), offs = new Uint16Array(16);
  function bitsBase(bits, base, delta, first) {
    for (let i = 0; i < delta; i++) bits[i] = 0;
    for (let i = 0; i < 30 - delta; i++) bits[i + delta] = (i / delta) | 0;
    for (let sum = first, i = 0; i < 30; i++) { base[i] = sum; sum += 1 << bits[i]; }
  }
  bitsBase(lbits, lbase, 4, 3); bitsBase(dbits, dbase, 2, 1);
  lbits[28] = 0; lbase[28] = 258;
  function buildTree(t, lens, off, num) {
    for (let i = 0; i < 16; i++) t.table[i] = 0;
    for (let i = 0; i < num; i++) t.table[lens[off + i]]++;
    t.table[0] = 0;
    for (let sum = 0, i = 0; i < 16; i++) { offs[i] = sum; sum += t.table[i]; }
    for (let i = 0; i < num; i++) if (lens[off + i]) t.trans[offs[lens[off + i]]++] = i;
  }
  (function fixed() {
    for (let i = 0; i < 7; i++) sltree.table[i] = 0;
    sltree.table[7] = 24; sltree.table[8] = 152; sltree.table[9] = 112;
    for (let i = 0; i < 24; i++) sltree.trans[i] = 256 + i;
    for (let i = 0; i < 144; i++) sltree.trans[24 + i] = i;
    for (let i = 0; i < 8; i++) sltree.trans[24 + 144 + i] = 280 + i;
    for (let i = 0; i < 112; i++) sltree.trans[24 + 144 + 8 + i] = 144 + i;
    for (let i = 0; i < 5; i++) sdtree.table[i] = 0;
    sdtree.table[5] = 32;
    for (let i = 0; i < 32; i++) sdtree.trans[i] = i;
  })();
  return function inflateRaw(src, sizeHint) {
    let pos = 0, tag = 0, bitcount = 0;
    let out = new Uint8Array(Math.max(sizeHint || 0, src.length * 4, 1024)), olen = 0;
    const ensure = n => { if (olen + n > out.length) { const nb = new Uint8Array(Math.max(out.length * 2, olen + n)); nb.set(out.subarray(0, olen)); out = nb; } };
    const getbit = () => { if (!bitcount--) { tag = pos < src.length ? src[pos++] : (pos++, 0); bitcount = 7; } const b = tag & 1; tag >>>= 1; return b; };
    const readbits = (num, base) => { if (!num) return base; while (bitcount < 24) { tag |= (pos < src.length ? src[pos++] : (pos++, 0)) << bitcount; bitcount += 8; } const v = tag & (0xffff >>> (16 - num)); tag >>>= num; bitcount -= num; return v + base; };
    const decodeSym = t => {
      while (bitcount < 24) { tag |= (pos < src.length ? src[pos++] : (pos++, 0)) << bitcount; bitcount += 8; }
      let sum = 0, cur = 0, len = 0;
      do { cur = 2 * cur + (tag & 1); tag >>>= 1; ++len; if (len > 15) throw new Error('bad zip data'); sum += t.table[len]; cur -= t.table[len]; } while (cur >= 0); // Nov 2: a broken / encrypted stream used to loop forever here
      bitcount -= len; return t.trans[sum + cur];
    };
    const ltree = new Tree(), dtree = new Tree();
    const dynTrees = () => {
      const hlit = readbits(5, 257), hdist = readbits(5, 1), hclen = readbits(4, 4);
      for (let i = 0; i < 19; i++) lengths[i] = 0;
      for (let i = 0; i < hclen; i++) lengths[clcidx[i]] = readbits(3, 0);
      buildTree(code_tree, lengths, 0, 19);
      for (let num = 0; num < hlit + hdist;) {
        if (pos > src.length + 8) throw new Error('zip data ended early');
        const sym = decodeSym(code_tree);
        if (sym === 16) { const prev = lengths[num - 1]; for (let l = readbits(2, 3); l; --l) lengths[num++] = prev; }
        else if (sym === 17) { for (let l = readbits(3, 3); l; --l) lengths[num++] = 0; }
        else if (sym === 18) { for (let l = readbits(7, 11); l; --l) lengths[num++] = 0; }
        else lengths[num++] = sym;
      }
      buildTree(ltree, lengths, 0, hlit); buildTree(dtree, lengths, hlit, hdist);
    };
    const block = (lt, dt) => {
      for (;;) {
        if (pos > src.length + 8) throw new Error('zip data ended early'); // never loop past the end of the data
        let sym = decodeSym(lt);
        if (sym == null || sym > 285) throw new Error('bad zip data');
        if (sym === 256) return;
        if (sym < 256) { ensure(1); out[olen++] = sym; if (olen > 30000000) throw new Error('bad zip data'); }
        else {
          sym -= 257;
          const length = readbits(lbits[sym], lbase[sym]), dist = decodeSym(dt), offs_ = olen - readbits(dbits[dist], dbase[dist]);
          if (offs_ < 0) throw new Error('bad zip data');
          ensure(length);
          for (let i = offs_; i < offs_ + length; ++i) out[olen++] = out[i];
        }
      }
    };
    let bfinal;
    do {
      bfinal = getbit();
      const btype = readbits(2, 0);
      if (btype === 0) {
        while (bitcount >= 8) { pos--; bitcount -= 8; } // give back bytes read ahead
        bitcount = 0; tag = 0; // align to byte
        const len = src[pos] | (src[pos + 1] << 8); pos += 4;
        ensure(len); out.set(src.subarray(pos, pos + len), olen); olen += len; pos += len;
      } else if (btype === 1) block(sltree, sdtree);
      else if (btype === 2) { dynTrees(); block(ltree, dtree); }
      else throw new Error('bad zip data');
      if (pos > src.length + 4) throw new Error('zip data ended early');
    } while (!bfinal);
    return out.subarray(0, olen);
  };
})();

// unzip helper: pure-JS decoder first (works in every Airtable runtime), the built-in DecompressionStream only as a fallback
async function inflate(bytes, fmt, sizeHint) {
  try { return INF(fmt === 'deflate' ? bytes.subarray(2) : bytes, sizeHint); }
  catch (e) {
    if (typeof DecompressionStream === 'undefined') throw e;
    const ds = new DecompressionStream(fmt);
    const w = ds.writable.getWriter(); w.write(bytes.slice()).catch(() => {}); w.close().catch(() => {});
    const chunks = []; const rd = ds.readable.getReader(); let total = 0;
    try { for (;;) { const {done, value} = await rd.read(); if (done) break; chunks.push(value); total += value.length; } } catch (e2) { if (!total) throw e; }
    const out = new Uint8Array(total); let o = 0; for (const ch of chunks) { out.set(ch, o); o += ch.length; } return out;
  }
}

// ---------- PDF text ----------
async function readPdf(buf) {
  const s = latin1(buf);
  const objs = new Map(); // num -> {dict, data(Uint8Array|null)}
  const re = /(\d+)\s+(\d+)\s+obj\b/g; let m;
  while ((m = re.exec(s))) {
    const start = m.index + m[0].length;
    const end = s.indexOf('endobj', start); if (end < 0) break;
    let body = s.slice(start, end), data = null;
    const si = body.indexOf('stream');
    if (si >= 0) {
      let ds = start + si + 6; if (s[ds] === '\r') ds++; if (s[ds] === '\n') ds++;
      const lenM = body.slice(0, si).match(/\/Length\s+(\d+)\b(?!\s+\d+\s+R)/);
      let de = lenM ? ds + +lenM[1] : s.indexOf('endstream', ds);
      if (de > end || de < ds) de = s.indexOf('endstream', ds);
      data = buf.subarray(ds, de); body = body.slice(0, si);
    }
    objs.set(+m[1], {dict: body, data});
    re.lastIndex = end;
  }
  const a85 = b => {
    const t = latin1(b).replace(/\s+/g, '').replace(/^<~/, '').replace(/~>.*$/, '');
    const out = []; let grp = [];
    for (const ch of t) {
      if (ch === 'z' && !grp.length) { out.push(0, 0, 0, 0); continue; }
      grp.push(ch.charCodeAt(0) - 33);
      if (grp.length === 5) { let v = 0; for (const g of grp) v = v * 85 + g; out.push((v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255); grp = []; }
    }
    if (grp.length) { const n = grp.length; while (grp.length < 5) grp.push(84); let v = 0; for (const g of grp) v = v * 85 + g; out.push(...[(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255].slice(0, n - 1)); }
    return new Uint8Array(out);
  };
  const decode = async o => {
    if (!o || !o.data) return '';
    if (o._txt != null) return o._txt;
    let d = o.data;
    if (/\/ASCII85Decode|\/A85/.test(o.dict)) d = a85(d);
    if (/\/FlateDecode|\/Fl\b/.test(o.dict)) { try { d = await inflate(d, 'deflate'); } catch (e) { try { d = await inflate(d.subarray(2), 'deflate-raw'); } catch (e2) { d = new Uint8Array(0); } } }
    else if (/\/Filter/.test(o.dict)) d = new Uint8Array(0); // other filters (images etc.) skipped
    o._txt = latin1(d); return o._txt;
  };
  // objects packed inside object streams
  for (const [num, o] of [...objs]) {
    if (!/\/Type\s*\/ObjStm/.test(o.dict)) continue;
    const t = await decode(o); const n = +((o.dict.match(/\/N\s+(\d+)/) || [])[1] || 0), first = +((o.dict.match(/\/First\s+(\d+)/) || [])[1] || 0);
    const hdr = t.slice(0, first).trim().split(/\s+/).map(Number);
    for (let i = 0; i < n; i++) {
      const on = hdr[2 * i], off = first + hdr[2 * i + 1], next = i + 1 < n ? first + hdr[2 * i + 3] : t.length;
      if (!objs.has(on)) objs.set(on, {dict: t.slice(off, next), data: null});
    }
  }
  // ToUnicode CMaps per font name
  const parseCmap = t => {
    const map = new Map(); let width = 1;
    const hex = h => { let r = ''; for (let i = 0; i + 3 < h.length + 0; i += 4) r += String.fromCharCode(parseInt(h.substr(i, 4), 16)); return r || String.fromCharCode(parseInt(h, 16)); };
    for (const b of t.matchAll(/begincodespacerange([\s\S]*?)endcodespacerange/g)) { const h = (b[1].match(/<([0-9a-fA-F]+)>/) || [])[1]; if (h) width = h.length / 2; }
    for (const b of t.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) for (const p of b[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>/g)) map.set(parseInt(p[1], 16), hex(p[2]));
    for (const b of t.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
      for (const p of b[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*(<([0-9a-fA-F]+)>|\[([^\]]*)\])/g)) {
        const lo = parseInt(p[1], 16), hi = parseInt(p[2], 16);
        if (p[4]) { const base_ = parseInt(p[4], 16); for (let k = lo; k <= hi && k - lo < 5000; k++) map.set(k, String.fromCharCode(base_ + k - lo)); }
        else { const arr = [...S(p[5]).matchAll(/<([0-9a-fA-F]+)>/g)].map(x => hex(x[1])); arr.forEach((v, k) => map.set(lo + k, v)); }
      }
    }
    return {map, width};
  };
  const fontCmap = new Map(); // font object num -> cmap
  for (const [num, o] of objs) {
    const tm = o.dict.match(/\/ToUnicode\s+(\d+)\s+0\s+R/);
    if (tm && /\/Font/.test(o.dict)) { const t = await decode(objs.get(+tm[1])); if (t) fontCmap.set(num, parseCmap(t)); }
  }
  const nameToFont = new Map(); // /F1 -> cmap (from every /Font << ... >> resource dictionary)
  const addFonts = txt => { for (const p of txt.matchAll(/\/([^\s\/<>\[\]()]+)\s+(\d+)\s+0\s+R/g)) if (fontCmap.has(+p[2])) nameToFont.set(p[1], fontCmap.get(+p[2])); };
  for (const [, o] of objs) {
    for (const fm of o.dict.matchAll(/\/Font\s*<<([\s\S]*?)>>/g)) addFonts(fm[1]);
    for (const fm of o.dict.matchAll(/\/Font\s+(\d+)\s+0\s+R/g)) { const fo = objs.get(+fm[1]); if (fo && !/\/Type\s*\/Font/.test(fo.dict)) addFonts(fo.dict); }
  }
  // content streams
  const lines = [];
  for (const [, o] of objs) {
    if (!o.data || /\/(Type\s*\/(ObjStm|XRef|Metadata)|Subtype\s*\/Image|Length1|FontFile)/.test(o.dict)) continue; // page text AND form XObjects (PO headers often live in a form)
    const t = await decode(o);
    if (!/\bBT\b/.test(t) || !/T[jJ]/.test(t)) continue;
    let cm = null, lx = 0, ly = 0, lead = 12;
    const frags = []; let cur = null;
    const put = txt => { if (!txt) return; if (cur && cur.x === lx && cur.y === ly) cur.t += txt; else { cur = {x: lx, y: ly, t: txt}; frags.push(cur); } };
    const str = raw => {
      let bytes = [];
      if (raw[0] === '<') { const h = raw.slice(1, -1).replace(/\s+/g, ''); for (let i = 0; i < h.length; i += 2) bytes.push(parseInt(h.substr(i, 2).padEnd(2, '0'), 16)); }
      else {
        const x = raw.slice(1, -1);
        for (let i = 0; i < x.length; i++) {
          let ch = x[i];
          if (ch === '\\') { const n = x[++i]; const esc = {n: 10, r: 13, t: 9, b: 8, f: 12, '(': 40, ')': 41, '\\': 92};
            if (n in esc) bytes.push(esc[n]); else if (/[0-7]/.test(n)) { let o3 = n; while (o3.length < 3 && /[0-7]/.test(x[i + 1])) o3 += x[++i]; bytes.push(parseInt(o3, 8) & 255); } else if (n === '\r' || n === '\n') {} else bytes.push(n.charCodeAt(0)); }
          else bytes.push(ch.charCodeAt(0));
        }
      }
      if (cm && cm.map.size) { let r = ''; for (let i = 0; i < bytes.length; i += cm.width) { let code = 0; for (let k = 0; k < cm.width; k++) code = code * 256 + (bytes[i + k] || 0); r += cm.map.has(code) ? cm.map.get(code) : ''; } return r; }
      return String.fromCharCode(...bytes);
    };
    const tok = /\/([^\s\/<>\[\]()]+)\s+[-\d.]+\s+Tf|(\((?:\\.|[^\\)])*\)|<[0-9a-fA-F\s]*>)\s*(Tj|'|")|\[((?:\((?:\\.|[^\\)])*\)|<[0-9a-fA-F\s]*>|[-\d.\s])*)\]\s*TJ|([-\d.]+)\s+([-\d.]+)\s+(Td|TD)|(?:[-\d.]+\s+){4}([-\d.]+)\s+([-\d.]+)\s+Tm|([-\d.]+)\s+TL|\bT\*|\bBT\b/g;
    let k;
    while ((k = tok.exec(t))) {
      if (k[1]) cm = nameToFont.get(k[1]) || null;
      else if (k[2]) { if (k[3] !== 'Tj') { ly -= lead; cur = null; } put(str(k[2])); }
      else if (k[4] != null) { let txt = ''; for (const p of k[4].matchAll(/(\((?:\\.|[^\\)])*\)|<[0-9a-fA-F\s]*>)|([-\d.]+)/g)) { if (p[1]) txt += str(p[1]); else if (+p[2] < -180) txt += ' '; } put(txt); }
      else if (k[7]) { lx += +k[5]; ly += +k[6]; if (k[7] === 'TD') lead = -(+k[6]); cur = null; }
      else if (k[8] != null) { lx = +k[8]; ly = +k[9]; cur = null; }
      else if (k[10] != null) lead = +k[10];
      else if (/^T\*/.test(k[0])) { ly -= lead; cur = null; }
      else { lx = 0; ly = 0; cur = null; } // BT
    }
    // rebuild rows: same height = same row, left to right
    frags.sort((p, q) => (q.y - p.y) || (p.x - q.x));
    let row = [], rowY = null;
    const flush = () => { const l = row.map(f => f.t.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | '); if (l) lines.push(l); row = []; };
    for (const f of frags) { if (rowY != null && Math.abs(f.y - rowY) > 2) flush(); row.push(f); rowY = f.y; }
    flush();
  }
  // fillable forms (W-9 / W-8): the typed-in values also live in the form fields (/T name, /V value)
  const pstr = x => { let r = S(x).replace(/\\([()\\])/g, '$1').replace(/\\(\d{3})/g, (m0, o) => String.fromCharCode(parseInt(o, 8)));
    if (r.charCodeAt(0) === 254 && r.charCodeAt(1) === 255) { let t = ''; for (let i = 2; i + 1 < r.length; i += 2) t += String.fromCharCode(r.charCodeAt(i) * 256 + r.charCodeAt(i + 1)); r = t; }
    return r.replace(/[\x00-\x1F\x7F]+/g, ' ').trim(); };
  const vals = [];
  for (const [, o] of objs) {
    const d = o.dict; if (!/\/V\s*[(\/<]/.test(d) || !/\/T\s*\(/.test(d)) continue;
    const t = (d.match(/\/T\s*\(((?:\\.|[^\\)])*)\)/) || [])[1];
    let v = (d.match(/\/V\s*\(((?:\\.|[^\\)])*)\)/) || [])[1];
    if (v == null) { const nm = (d.match(/\/V\s*\/([A-Za-z0-9#]+)/) || [])[1]; if (nm && !/^Off$/i.test(nm)) v = '[checked: ' + nm + ']'; }
    if (v != null && pstr(v)) vals.push(pstr(t).replace(/\[0\]/g, '') + ' = ' + pstr(v));
  }
  return lines.join('\n') + (vals.length ? '\n[FORM FIELDS]\n' + vals.join('\n') : '');
}


// ===================== 🤝 TAX FORM CHECK - step 1: read the uploaded US tax forms =====================
// Every hour: partners (AGC INSTALLERS) with a file in US TAX FORMS that hasn't been read yet (file id not in 🤝 TAX FORM CHECKED),
// partners on the most recent projects first, up to 4 partners per run. Each file is read (text straight from the PDF incl. the
// typed-in form fields; scans / photos read with Google Cloud Vision). TAX NUMBERS ARE HIDDEN before anything goes to the AI step:
// every 9+ digit run (SSN / ITIN / EIN / SIN / BN, with or without spaces or dashes) and every all-number form field is replaced
// with [TAX # HIDDEN]. Nothing is written in this step.
// TEST: input testId = a partner record id -> reads that partner's forms (even if already read); step 3 then changes NOTHING.
const c = input.config();
const MODE = S(c.mode) || 'live';
const TEST = (S(c.testId).match(/rec[A-Za-z0-9]{14}/) || [])[0] || '';
const DRY = MODE === 'preview' || !!TEST;
const PER_RUN = 4;
const T0 = Date.now(); // Nov 2: time budget - no new partner is started after 75 s (Airtable stops a step after ~3 min). Same day: the unzip decoder looped forever on a broken / encrypted stream (daVinci Lethbridge fw8bene.pdf) - fixed in INF (reads past the end now count, bad codes throw).
const I = base.getTable('tblMBJZ7INhXhjDAC'), P = base.getTable('tblziZ2NmNH2m3HfJ');
const IF = {company: 'fld1tWSQG0N6eUkAy', first: 'fldy6FqMqAnbn3aAY', last: 'fldDCZfYpL4BhlTlD', country: 'fld84xLhorQohiqdP', state: 'fld5mR5cYus5qtmnA',
  addr: 'fldQyrHZxQ8YYIeLa', files: 'fldCOUwOIKFbRoN3Y', checked: 'fldUqLitN4s8iXMZs', type: 'fldes2LEUrVdlP7Up'};
const PF = {inst: 'fld2vCkGYGAFZg7vY', inst2: 'fldQOn7eLSyWPy8u5', date: 'fldA1kSKZSDYL7mpp', created: 'fldR9kpVrDhs6bAai'};
const NOT_PARTNER = /AGC CLIENT|POTENTIAL CLIENT|Dormant Client|INTRO EMAIL SENT/i;

let VKEY = ''; try { VKEY = input.secret('GOOGLE_PLACES_KEY'); } catch (e) {}
const b64 = bytes => { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'; const out = []; let i = 0;
  for (; i + 2 < bytes.length; i += 3) { const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2]; out.push(A[n >> 18 & 63] + A[n >> 12 & 63] + A[n >> 6 & 63] + A[n & 63]); }
  if (i < bytes.length) { const n = (bytes[i] << 16) | ((bytes[i + 1] || 0) << 8); out.push(A[n >> 18 & 63] + A[n >> 12 & 63] + (i + 1 < bytes.length ? A[n >> 6 & 63] : '=') + '='); }
  return out.join(''); };
let VERR = ''; // Dec 21 (P2): last Vision error, shown in the status so a dead key / disabled API is visible
const vision = async (bytes, isPdf) => {
  if (!VKEY) { VERR = 'no GOOGLE_PLACES_KEY secret'; return ''; }
  if (bytes.length > 8000000) { VERR = 'file over 8 MB'; return ''; }
  const call = async pages => {
    const url = isPdf ? 'https://vision.googleapis.com/v1/files:annotate' : 'https://vision.googleapis.com/v1/images:annotate';
    const req = isPdf ? {inputConfig: {content: b64(bytes), mimeType: 'application/pdf'}, features: [{type: 'DOCUMENT_TEXT_DETECTION'}], pages}
      : {image: {content: b64(bytes)}, features: [{type: 'DOCUMENT_TEXT_DETECTION'}]};
    const r = await fetch(url, {method: 'POST', headers: {'Content-Type': 'application/json', 'X-goog-api-key': VKEY}, body: JSON.stringify({requests: [req]})});
    if (!r.ok) { let m = ''; try { const ej = await r.json(); m = S(ej && ej.error && ej.error.message); } catch (e) {} VERR = 'Vision ' + r.status + (m ? ': ' + m.slice(0, 120) : ''); return null; }
    const j = await r.json(); const r0 = (j.responses || [])[0] || {};
    if (r0.error) { VERR = 'Vision: ' + S(r0.error.message).slice(0, 120); return null; }
    if (!isPdf) return S(r0.fullTextAnnotation && r0.fullTextAnnotation.text);
    return ((r0.responses) || []).map(p => S(p.fullTextAnnotation && p.fullTextAnnotation.text)).join('\n[NEXT PAGE]\n');
  };
  try {
    let t = isPdf ? await call([1, 2, -1]) : await call();
    if (t == null && isPdf) t = await call([1, -1]);
    if (t == null && isPdf) t = await call([1]);
    return S(t).replace(/[ \t]+/g, ' ');
  } catch (e) { VERR = 'Vision call failed: ' + S(e && e.message || e).slice(0, 80); return ''; }
};
// tax numbers never leave this step
let hidden = 0;
// Dec 21 (P2): scans split a tax number over lines / boxes ('3 9' then a newline): line breaks now count as separators too (up to 3 chars between digits)
const maskTin = t => S(t).replace(/\d(?:[\s|.\-]{0,3}\d){8,}/g, () => { hidden++; return '[TAX # HIDDEN]'; });
const maskFields = t => S(t).replace(/^(.{0,120}? = )([\d\s\-|.]{2,})$/gm, (m0, a, v) => {
  const x = v.trim(); if (/^\d{4}-\d{1,2}-\d{1,2}$|^\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{2,4}$/.test(x)) return m0; hidden++; return a + '[TAX # HIDDEN]'; });
// keep what matters on long forms (the W-8BEN-E signature is on the last page): fields, start, signature lines, end
const trimForm = t => {
  const parts = S(t).split('\n[FORM FIELDS]\n'); const body = parts[0], fields = parts[1] ? '[FORM FIELDS]\n' + parts[1].slice(0, 2500) + '\n' : '';
  if (body.length <= 6500) return fields + body;
  const lines = body.split('\n');
  const key = lines.filter(l => /sign|date|certif|capacity|print name|part xxx|part iii\b|beneficial owner|country of|entity|chapter 3|name of (organization|individual)|nom|signature/i.test(l)).join('\n').slice(0, 2000);
  return fields + body.slice(0, 3000) + '\n[...]\n' + key + '\n[...]\n' + body.slice(-1800);
};
// Dec 21 (P2, relay rec4BipGbw8ldAPRH): a file whose LATEST 🤝 TAX FORM CHECKED line says UNREADABLE is NOT done.
// Dec 28 (Archibald 4.4, relay recDj5nUHIQQow0q8, Chris's standing rule: every failed read retries, always): up to 2 RETRIES.
// Retry 1 = Google Vision forced on + a stronger prompt. Retry 2 = also the file's picture (Airtable's large preview), file name ignored.
// Step 3 ends the line with ' [retry 1]' / ' [retry 2]' (an old ' [retried]' counts as retry 1). After retry 2 it stays UNREADABLE and is flagged.
const MAX_RETRY = 2;
const fileState = r => {
  const st = new Map(); // file id -> 'done' | 1 | 2 (= the retry to do now)
  for (const line of S(r.getCellValueAsString(IF.checked)).split('\n')) {
    const ids = line.match(/att[A-Za-z0-9]{14}/g) || [];
    const m = line.match(/\[retry (\d)\]/), done = m ? Number(m[1]) : (/\[retried\]/.test(line) ? 1 : 0);
    const again = /UNREADABLE/.test(line) && done < MAX_RETRY;
    for (const id of ids) st.set(id, again ? done + 1 : 'done');
  }
  return st;
};
// Dec 28 (Archibald): the stronger prompt, added at the top of formsText when a file in this run is a retry
const RETRY_RULES = 'RETRY RULES (Dec 28): a file marked "read as ...-retry" FAILED to read before. Look harder before you answer UNREADABLE. Ignore the file name and extension: it may be a photo or a phone scan saved as .pdf. OCR breaks words and letters (W-8BEN-E can read as "W 8 BEN E", "W8BENE", "W-BBEN-E"; "Beneficial" as "Benef icial"). Recognise the form from ANY of its own words: its title, "Request for Taxpayer Identification Number and Certification" (W-9), "Certificate of Status of Beneficial Owner" (W-8BEN / W-8BEN-E), "Identification of Beneficial Owner", "Part XXX Certification", "Sign Here", line labels like "Name of organization", "Country of incorporation". Lines under [PICTURE READ] come from a second way in (the file read as an image): use them with the other text. Answer UNREADABLE ONLY when there is truly no tax form text at all.\n\n';
// Dec 21 (P2): extra reading rules for the AI step, sent at the top of formsText (the prompt reads formsText)
const READ_RULES = 'READING RULES (added Dec 21): Scans and phone photos are messy OCR text: judge by the form\'s own words. "Request for Taxpayer Identification Number" = W-9. "Certificate of Status of Beneficial Owner for United States Tax Withholding and Reporting (Individuals)" = W-8BEN; "(Entities)" = W-8BEN-E. Answer UNREADABLE ONLY when nothing in the text lets you recognize the form. If the form is clear but some details are not (name, date, signature), give the form anyway and put the gap in issues. A file marked [PAGE 1 ONLY: signature page missing] is only the first page of the form: say in issues "Only page 1 was sent, the signed last page is missing" and do not call it unsigned for any other reason.\n\n';
const fileIdsDone = r => { const st = fileState(r); return new Set([...st].filter(([, v]) => v === 'done').map(([k]) => k)); };

// Dec 21 (P2): the REAL file type comes from the first bytes, not the name (Apex's '... (1).pdf' is a JPEG).
const sniff = b => {
  const h = n => b[n];
  if (latin1(b.subarray(0, 1024)).includes('%PDF')) return 'pdf';
  if (h(0) === 0xFF && h(1) === 0xD8 && h(2) === 0xFF) return 'jpeg';
  if (h(0) === 0x89 && h(1) === 0x50 && h(2) === 0x4E && h(3) === 0x47) return 'png';
  if (h(0) === 0x47 && h(1) === 0x49 && h(2) === 0x46 && h(3) === 0x38) return 'gif';
  if ((h(0) === 0x49 && h(1) === 0x49 && h(2) === 0x2A && h(3) === 0x00) || (h(0) === 0x4D && h(1) === 0x4D && h(2) === 0x00 && h(3) === 0x2A)) return 'tiff';
  if (latin1(b.subarray(0, 4)) === 'RIFF' && latin1(b.subarray(8, 12)) === 'WEBP') return 'webp';
  if (latin1(b.subarray(4, 8)) === 'ftyp' && /^(heic|heix|hevc|heim|heis|mif1|msf1|avif)$/.test(latin1(b.subarray(8, 12)))) return 'heic';
  if (h(0) === 0x42 && h(1) === 0x4D) return 'bmp';
  return '';
};
// a tax form's own words: PDF text with none of these is garbled (bad font map) and goes to Vision too
const FORM_WORDS = /taxpayer|identification|beneficial\s*owner|W\s*-?\s*9|W\s*-?\s*8|signature|certif/i;

// Dec 28 (Archibald): retry 2's second way in: the file's own picture (Airtable's large preview of page 1), read with Vision as an image
const readPicture = async f => {
  const th = f.thumbnails || {}; const u = S((th.full && th.full.url) || (th.large && th.large.url)); if (!u) return '';
  try { const r = await fetch(u); if (!r.ok) return ''; const b = new Uint8Array(await r.arrayBuffer()); if (!sniff(b)) return ''; return S(await vision(b, false)); } catch (e) { return ''; }
};
async function readFile(f, attempt) {
  const force = Number(attempt) > 0;
  const url = S(f.url); if (!url) return {how: 'no link', text: '', retry: Number(attempt) || 0};
  const name = S(f.filename), type = S(f.type);
  const byName = /pdf/i.test(type) || /\.pdf$/i.test(name) || /^image\//i.test(type) || /\.(jpe?g|png|heic|heif|webp|gif|bmp|tiff?)$/i.test(name);
  const tag = force ? '-retry' : '';
  const retry = Number(attempt) || 0;
  try {
    const r = await fetch(url); if (!r.ok) throw new Error('download ' + r.status);
    const bytes = new Uint8Array(await r.arrayBuffer());
    const kind = sniff(bytes);
    if (!kind && retry >= 2) { const pic = await readPicture(f); if (pic) return {how: 'scan' + tag + ' [picture]', text: '[PICTURE READ]\n' + pic, retry}; }
    if (!kind) return {how: byName ? 'unreadable' + tag + ' (not a real PDF / photo inside)' : 'not a PDF / photo (' + (type || name.split('.').pop()) + ')', text: '', retry};
    const isPdf = kind === 'pdf';
    let t = '', how = 'text';
    if (isPdf) { try { t = S(await readPdf(bytes)); } catch (e) { t = ''; } }
    const body = t.split('\n[FORM FIELDS]\n')[0];
    const letters = body.replace(/[^A-Za-z0-9]/g, '').length;
    const garbled = isPdf && letters >= 200 && !FORM_WORDS.test(body);
    if (!isPdf || letters < 200 || garbled || force) {
      const v = await vision(bytes, isPdf);
      if (v) { t = v + (t.includes('[FORM FIELDS]') ? '\n[FORM FIELDS]\n' + t.split('\n[FORM FIELDS]\n')[1] : ''); how = 'scan'; }
      else if (!isPdf || garbled) t = garbled ? t : '';
    }
    // Dec 22 (P2, relay recaIUvWtwVvFuAEq): Wrap Style, Route North, ARTCAL, Sign City Sudbury and Trimsign uploaded ONE photo of PAGE 1 only.
    // The W-8BEN-E signature is on its LAST page, so there is no date to read: say so plainly instead of 'no signature date found'.
    const w8e = /W\s*-?\s*8\s*BEN\s*-?\s*E|\(Entities\)/i.test(t), sigPage = /Sign\s*Here|signature of individual|I certify that I have the capacity|Part\s*XXX\s*Certification/i.test(t);   // Dec 22 (P2): a bare 'Part XXX' is NOT proof: page 1 lists 'Complete Part XXV / XXVI / XXVIII' and scan reading can turn those into 'Part XXX'
    // Dec 28 (Archibald): retry 2 also reads the file's picture, added under [PICTURE READ]
    if (retry >= 2) { const pic = await readPicture(f); if (pic && pic.replace(/[^A-Za-z0-9]/g, '').length > 40) { t = (t ? t + '\n' : '') + '[PICTURE READ]\n' + pic; if (how === 'text' && !body.replace(/[^A-Za-z0-9]/g, '').length) how = 'scan'; } }
    const page1 = !isPdf && w8e && !sigPage;
    const note = (isPdf ? '' : ' [' + kind + (/\.pdf$/i.test(name) ? ' named .pdf' : '') + ']') + (garbled && how !== 'scan' ? ' [garbled text]' : '') + (page1 ? ' [PAGE 1 ONLY: signature page missing]' : '');
    return {how: (t ? how + tag : 'unreadable' + tag) + note, text: t, retry};
  } catch (e) { return {how: 'unreadable' + tag + ' (' + S(e && e.message || e).slice(0, 60) + ')', text: '', retry}; }
}

async function main() {
  const iq = await I.selectRecordsAsync({fields: Object.values(IF)});
  const pq = await P.selectRecordsAsync({fields: Object.values(PF)});
  const lastUse = new Map();
  for (const p of pq.records) {
    const d = S(p.getCellValue(PF.date)).slice(0, 10) || S(p.getCellValue(PF.created)).slice(0, 10);
    for (const l of [...(p.getCellValue(PF.inst) || []), ...(p.getCellValue(PF.inst2) || [])]) if (d > (lastUse.get(l.id) || '')) lastUse.set(l.id, d);
  }
  const files = r => (r.getCellValue(IF.files) || []);
  let todo;
  if (TEST) todo = iq.records.filter(r => r.id === TEST);
  else todo = iq.records.filter(r => files(r).length && !NOT_PARTNER.test(r.getCellValueAsString(IF.type)) && files(r).some(f => !fileIdsDone(r).has(f.id)))
    .sort((a, b) => (lastUse.get(b.id) || '').localeCompare(lastUse.get(a.id) || ''));
  if (TEST && !todo.length) return {status: '❌ test partner ' + TEST + ' not found', forms: [], text: ''};
  if (TEST && !files(todo[0]).length) return {status: '⏭️ TEST: ' + S(todo[0].getCellValueAsString(IF.company)) + ' has no file in US TAX FORMS', forms: [], text: ''};
  if (!todo.length) return {status: '⏭️ nothing to read: every file in US TAX FORMS has been checked', forms: [], text: ''};
  const batch = todo.slice(0, PER_RUN), forms = [], blocks = [];
  for (const r of batch) {
    if (forms.length && Date.now() - T0 > 75000) break; // the rest waits for the next run
    const fl = files(r).slice(-3); // newest uploads are last
    const read = [];
    const st = fileState(r);
    for (const f of fl) { const sv = st.get(f.id); const x = await readFile(f, typeof sv === 'number' ? sv : 0); read.push({id: f.id, filename: S(f.filename), how: x.how, text: x.text, retry: Number(x.retry) || 0}); }
    const i = forms.length;
    const company = S(r.getCellValueAsString(IF.company)), person = (S(r.getCellValueAsString(IF.first)) + ' ' + S(r.getCellValueAsString(IF.last))).trim();
    // Dec 9 (GBL Sign Service): years printed in the form revision line, e.g. '(Rev. 10-2021)' or 'Rev. October 2021'. Step 3 does not trust a signature year equal to one of them.
    const revYears = [...new Set(read.flatMap(x => [...S(x.text).matchAll(/Rev\.?\s*\(?\s*(?:[A-Za-z]+\.?\s*|\d{1,2}\s*[-\/.]\s*)?((?:19|20)\d{2})\b/gi)].map(m2 => m2[1])))];
    forms.push({i, id: r.id, company, person, revYears, country: S(r.getCellValueAsString(IF.country)), state: S(r.getCellValueAsString(IF.state)),
      files: read.map(x => ({id: x.id, filename: x.filename, how: x.how, retry: x.retry}))});
    blocks.push('=== PARTNER ' + i + ' ===\nCOMPANY ON FILE: ' + company + (person ? ' | CONTACT: ' + person : '') + ' | COUNTRY ON FILE: ' + (forms[i].country || '?') +
      (forms[i].state ? ' (' + forms[i].state + ')' : '') + '\n' +
      read.map((x, k) => '[FILE ' + k + ': ' + x.filename + ' - read as ' + x.how + ']\n' + (x.text ? maskFields(maskTin(trimForm(x.text))) : '(nothing could be read)')).join('\n\n'));
  }
  const left = Math.max(0, todo.length - forms.length);
  return {status: (DRY ? (TEST ? '🧪 TEST' : '👀 PREVIEW') + ' (nothing will be changed): ' : '') + forms.length + ' partner(s) to read: ' + forms.map(f => f.company.slice(0, 40) + ' (' + f.files.length + ' file' + (f.files.length === 1 ? '' : 's') + ')').join(', ') +
    ' · ' + left + ' left · ' + hidden + ' tax # hidden' + (VERR ? ' · ⚠️ ' + VERR : '') + (forms.some(f => f.files.some(x => x.retry)) ? ' · 🔁 retry: ' + forms.filter(f => f.files.some(x => x.retry)).map(f => f.company.slice(0, 30) + ' (' + Math.max(...f.files.map(x => x.retry)) + ' of ' + MAX_RETRY + ')').join(', ') : ''),
    forms, text: (blocks.length ? READ_RULES : '') + (forms.some(f => f.files.some(x => x.retry)) ? RETRY_RULES : '') + blocks.join('\n\n')};
}

let res;
try { res = await main(); } catch (e) { console.log('main error: ' + (e && e.stack || e)); res = {status: '❌ ' + S(e && e.message || e), forms: [], text: ''}; }
console.log(res.status);
output.set('status', res.status);
output.set('go', res.forms.length && res.text ? 'yes' : 'no');
output.set('dryRun', DRY ? 'yes' : 'no');
output.set('forms', JSON.stringify(res.forms));
output.set('formsText', res.text.slice(0, 60000));
output.set('today', new Date().toISOString().slice(0, 10));


