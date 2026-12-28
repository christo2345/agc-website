// MULTI PARSE - read the email ATTACHMENTS so store lists sent as Excel / Word / PDF / CSV are found too.
// Supported: .xlsx .xlsm .xls (old Excel, since Nov 24) .csv .txt .docx .pdf (text PDFs). Not supported: scanned/image PDFs, pictures.
// Excel: every visible sheet; if the client FILTERED a sheet (hidden rows), only the rows left visible are used.
// Files are unzipped with a built-in pure-JS decoder (Airtable's runtime can't be relied on for DecompressionStream).
const c = input.config();
const S = v => (v == null ? '' : String(v)).trim();
const LIMIT = 45000;
const SHEET_STORES = []; // Nov 13: every store found in a sheet's store column, handed to the build step (it adds any store the AI missed)
const xmlText = s => S(s).replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/&#(\d+);/g, (m, d) => String.fromCharCode(+d)).replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCharCode(parseInt(h, 16))).replace(/&amp;/g, '&');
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
    const getbit = () => { if (!bitcount--) { tag = pos < src.length ? src[pos++] : 0; bitcount = 7; } const b = tag & 1; tag >>>= 1; return b; };
    const readbits = (num, base) => { if (!num) return base; while (bitcount < 24) { tag |= (pos < src.length ? src[pos++] : 0) << bitcount; bitcount += 8; } const v = tag & (0xffff >>> (16 - num)); tag >>>= num; bitcount -= num; return v + base; };
    const decodeSym = t => {
      while (bitcount < 24) { tag |= (pos < src.length ? src[pos++] : 0) << bitcount; bitcount += 8; }
      let sum = 0, cur = 0, len = 0;
      do { cur = 2 * cur + (tag & 1); tag >>>= 1; ++len; sum += t.table[len]; cur -= t.table[len]; } while (cur >= 0);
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
        if (pos > src.length + 8) throw new Error('zip data ended early'); // a cut stream never reaches the end code: stop instead of looping forever (Dec 11 2026, desk 4.1)
        let sym = decodeSym(lt);
        if (sym === 256) return;
        if (sym < 256) { ensure(1); out[olen++] = sym; }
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

// ---------- ZIP (xlsx / docx) ----------
async function unzip(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('not a valid zip file');
  const count = dv.getUint16(eocd + 10, true); let p = dv.getUint32(eocd + 16, true);
  const files = {};
  for (let k = 0; k < count && dv.getUint32(p, true) === 0x02014b50; k++) {
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), usize = dv.getUint32(p + 24, true);
    const nlen = dv.getUint16(p + 28, true), elen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true), loff = dv.getUint32(p + 42, true);
    const name = utf8(buf.subarray(p + 46, p + 46 + nlen));
    files[name] = {method, csize, usize, loff};
    p += 46 + nlen + elen + clen;
  }
  return {
    names: Object.keys(files),
    async read(name) {
      const f = files[name]; if (!f) return null;
      const n = dv.getUint16(f.loff + 26, true), e = dv.getUint16(f.loff + 28, true);
      const data = buf.subarray(f.loff + 30 + n + e, f.loff + 30 + n + e + f.csize);
      const raw = f.method === 0 ? data : await inflate(data, 'deflate-raw', f.usize);
      if (f.usize && !raw.length) throw new Error('could not unzip ' + name);
      return utf8(raw);
    }
  };
}
const colIdx = ref => { const m = S(ref).match(/^([A-Z]+)/); if (!m) return 0; let n = 0; for (const ch of m[1]) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
// Reads every VISIBLE sheet. If the client filtered a sheet (Excel filter / hidden rows), only the rows they left
// visible are used, and the filter is described so the AI and the PM know which rows were taken.
// One sheet (grid = rows of cells, first row = header) -> text for the AI. Shared by .xlsx and old .xls (Nov 24).
function renderSheet(shName, grid, hiddenRows, filterNote, notes, fname) {
    const header = grid[0] || [];
    // drop columns that are empty in every kept row (keeps the text short)
    const width = Math.max(...grid.map(r => r.length));
    const keep = []; for (let ci = 0; ci < width; ci++) if (grid.slice(1).some(r => S(r[ci]))) keep.push(ci);
    let rows = grid.map(r => keep.map(ci => r[ci] || '').join(' | ').replace(/(\s\|\s)+$/, ''));
    let head = '--- sheet: ' + shName + ' (' + (grid.length - 1) + ' data rows';
    if (hiddenRows.length) {
      head += '; ONLY THE ROWS THE CLIENT LEFT VISIBLE - ' + hiddenRows.length + ' rows were hidden/filtered out' + (filterNote ? ' by their Excel filter: ' + filterNote : '') + ' - use only these rows';
      notes.push(fname + ' / ' + shName + ': used the ' + (grid.length - 1) + ' rows visible after the client\'s filter' + (filterNote ? ' (' + filterNote + ')' : '') + ', ' + hiddenRows.length + ' hidden rows ignored');
    }
    // 🏬 Nov 13 (AGC 19145 CHANEL x SDM: 239 print rows for 44 stores = 82,000 characters, the text was cut at 45,000 and the last 22 stores were lost):
    // a sheet with a STORE column and several rows per store is sent ONE LINE PER STORE (the store's own values once, then one short item per
    // print row); columns that are the same on every row are said once. The store list itself also goes to the build step, which adds any store
    // the AI missed, so a long sheet can never drop stores again.
    const hdrN = ci => S(header[ci]).replace(/\s+/g, ' ');
    const data = grid.slice(1);
    const storeCol = (() => { let best = -1, bs = 0;
      for (const ci of keep) { const h = hdrN(ci); if (!/shop|store|location|door|site|branch|outlet|venue/i.test(h) || /priority|channel|type|segment|position|count|qty|#\s*of/i.test(h)) continue;
        const vals = data.map(r => S(r[ci])).filter(Boolean); if (vals.length < Math.max(2, data.length * 0.6)) continue;
        const withNum = vals.filter(v => /\d{2,6}/.test(v)).length / vals.length, uniq = new Set(vals).size;
        const sc = withNum * 2 + (/name/i.test(h) ? 0.2 : 0) + (/number|#/i.test(h) ? 0.1 : 0) + (uniq > 1 ? 1 : 0);
        if (sc > bs) { bs = sc; best = ci; } }
      return best; })();
    const colOf = re => keep.find(ci => ci !== storeCol && re.test(hdrN(ci)));
    const brandCol = colOf(/retailer|brand|banner|chain/i), cityCol = colOf(/^\s*city|town|municipal/i), addrCol = colOf(/address|street/i), provCol = colOf(/prov|state/i);
    if (storeCol >= 0) {
      const order = [], by = new Map();
      for (const r of data) { const k = S(r[storeCol]); if (!k) continue; if (!by.has(k)) { by.set(k, []); order.push(k); } by.get(k).push(r); }
      for (const k of order) { const r0 = by.get(k)[0];
        SHEET_STORES.push({name: k, brand: brandCol != null ? S(r0[brandCol]) : '', city: cityCol != null ? S(r0[cityCol]) : '', address: [addrCol, cityCol, provCol].filter(x => x != null).map(x => S(r0[x])).filter(Boolean).join(', '), rows: by.get(k).length, file: fname, sheet: shName}); }
      if (data.length > order.length * 1.2 || rows.join('\n').length > 15000) {
        const same = (rs, ci) => rs.every(r => S(r[ci]) === S(rs[0][ci]));
        const globalCols = keep.filter(ci => ci !== storeCol && same(data, ci));
        const otherCols = keep.filter(ci => ci !== storeCol && !globalCols.includes(ci));
        // a very long sheet: the longest per-row columns (names, codes) are left out until it fits; sizes, quantities, materials, dates and priority stay
        const KEEP_RE = /size|qty|quant|material|date|time|axis|priority|width|height/i;
        let itemCols = otherCols.slice(); const dropped = [];
        const build = () => order.map(k => { const rs = by.get(k);
          const perStore = otherCols.filter(ci => same(rs, ci) && S(rs[0][ci])), items = itemCols.filter(ci => !perStore.includes(ci));
          let l = 'STORE: ' + k + (perStore.length ? ' | ' + perStore.map(ci => hdrN(ci) + ': ' + S(rs[0][ci])).join(' | ') : '');
          if (rs.length > 1 && items.length) l += ' | ' + rs.length + ' rows (' + items.map(hdrN).join(' · ') + '): ' + rs.map((r, i) => '[' + (i + 1) + '] ' + items.map(ci => S(r[ci]) || '-').join(' · ')).join(' ');
          else if (rs.length > 1) l += ' | ' + rs.length + ' rows';
          return l; });
        let lines = build();
        while (lines.join('\n').length > 36000 && itemCols.length) {
          const cand = itemCols.filter(ci => !KEEP_RE.test(hdrN(ci))); const pool = cand.length ? cand : itemCols;
          const big = pool.map(ci => ({ci, n: data.reduce((a, r) => a + S(r[ci]).length, 0)})).sort((a, b) => b.n - a.n)[0];
          itemCols = itemCols.filter(ci => ci !== big.ci); dropped.push(hdrN(big.ci)); lines = build();
        }
        head += '; GROUPED ONE LINE PER STORE: ' + order.length + ' stores (column \'' + hdrN(storeCol) + '\')' +
          (globalCols.length ? '; SAME ON EVERY ROW: ' + globalCols.map(ci => hdrN(ci) + ' = ' + S(data[0][ci])).join('; ') : '') +
          (dropped.length ? '; left out to keep it short (per-row): ' + dropped.join(', ') : '');
        rows = lines;
        notes.push(fname + ' / ' + shName + ': ' + data.length + ' rows grouped into ' + order.length + ' stores');
      }
    }
    return head + ') ---\n' + rows.join('\n');
}

async function readXlsx(buf, notes, fname) {
  const z = await unzip(buf);
  const ss = [];
  const sst = await z.read('xl/sharedStrings.xml');
  if (sst) for (const m of sst.matchAll(/<(?:\w+:)?si>([\s\S]*?)<\/(?:\w+:)?si>/g)) ss.push(xmlText((m[1].replace(/<(?:\w+:)?rPh\b[\s\S]*?<\/(?:\w+:)?rPh>/g, '').match(/<(?:\w+:)?t[ >][\s\S]*?<\/(?:\w+:)?t>|<(?:\w+:)?t>[\s\S]*?<\/(?:\w+:)?t>/g) || []).join('')));
  // sheet names in workbook order (hidden sheets skipped)
  const wb = (await z.read('xl/workbook.xml')) || '', rels = (await z.read('xl/_rels/workbook.xml.rels')) || '';
  const relMap = {}; for (const m of rels.matchAll(/<Relationship\b[^>]*>/g)) { const id = (m[0].match(/\sId="([^"]+)"/) || [])[1], tg = (m[0].match(/\sTarget="([^"]+)"/) || [])[1]; if (id && tg) relMap[id] = tg; }
  let sheets = [...wb.matchAll(/<(?:\w+:)?sheet\b[^>]*>/g)].map(m => {
    const t = m[0], name = xmlText((t.match(/\sname="([^"]*)"/) || [])[1]), rid = (t.match(/\sr:id="([^"]+)"/) || [])[1], hidden = /\sstate="(hidden|veryHidden)"/.test(t);
    const tg = S(relMap[rid]); return {name, hidden, path: tg.startsWith('/') ? tg.slice(1) : 'xl/' + tg.replace(/^\.\//, '')};
  });
  if (!sheets.length) sheets = z.names.filter(n => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).map(n => ({name: n.split('/').pop(), path: n}));
  const out = [];
  for (const sh of sheets.slice(0, 10)) {
    if (sh.hidden) { notes.push(fname + ': hidden sheet "' + sh.name + '" skipped'); continue; }
    const x = await z.read(sh.path); if (!x) continue;
    const grid = [], hiddenRows = [];
    let total = 0;
    for (const rm of x.matchAll(/<(?:\w+:)?row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?row>)/g)) {
      const rattrs = rm[1], body = rm[2] || '';
      const rnum = +((rattrs.match(/\sr="(\d+)"/) || [])[1] || grid.length + hiddenRows.length + 1);
      const cells = [];
      for (const cm of body.matchAll(/<(?:\w+:)?c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g)) {
        const attrs = cm[1], inner = cm[2] || '';
        const ref = (attrs.match(/\sr="([A-Z]+\d+)"/) || [])[1], t = (attrs.match(/\st="([^"]+)"/) || [])[1];
        let v = (inner.match(/<(?:\w+:)?v>([\s\S]*?)<\/(?:\w+:)?v>/) || [])[1];
        if (t === 's') v = ss[+v]; else if (t === 'inlineStr') v = xmlText((inner.match(/<(?:\w+:)?t\b[^>]*>[\s\S]*?<\/(?:\w+:)?t>/g) || []).join('')); else v = xmlText(v);
        if (/^-?\d+\.\d{6,}$/.test(S(v))) v = String(Math.round(+v * 10000) / 10000); // 0.57101214574898784 -> 0.571
        if (S(v) !== '') cells[ref ? colIdx(ref) : cells.length] = S(v).replace(/\s+/g, ' ');
      }
      if (!cells.some(c => S(c))) continue;
      total++;
      if (/\shidden="(1|true)"/.test(rattrs)) { hiddenRows.push(rnum); continue; }
      grid.push(cells);
      if (grid.length >= 1500) break;
    }
    if (!grid.length) continue;
    // the client's Excel filter (which values they kept), described with the header names
    let filterNote = '';
    const af = x.match(/<(?:\w+:)?autoFilter\b[^>]*\sref="([A-Z]+)(\d+):[A-Z]+\d+"[^>]*>([\s\S]*?)<\/(?:\w+:)?autoFilter>/);
    const header = grid[0] || [];
    if (af) {
      const base = colIdx(af[1]);
      const parts = [...af[3].matchAll(/<(?:\w+:)?filterColumn\b[^>]*colId="(\d+)"[^>]*>([\s\S]*?)<\/(?:\w+:)?filterColumn>/g)].map(f => {
        const col = base + +f[1], vals = [...f[2].matchAll(/<(?:\w+:)?filter\b[^>]*\sval="([^"]*)"/g)].map(v => xmlText(v[1]));
        const hdrName = S(header[col]) || ('column ' + (col + 1));
        return hdrName + (vals.length ? ' = ' + vals.join(' or ') : ' (custom filter)');
      });
      if (parts.length) filterNote = parts.join('; ');
    }
    out.push(renderSheet(sh.name, grid, hiddenRows, filterNote, notes, fname));

  }
  return out.join('\n');
}
async function readDocx(buf) {
  const z = await unzip(buf);
  const x = (await z.read('word/document.xml')) || '';
  return xmlText(x.replace(/<w:tc\b[\s\S]*?<\/w:tc>/g, cell => cell.replace(/<\/w:p>/g, ' ')).replace(/<w:tab\/>/g, '\t').replace(/<\/w:tc>/g, ' | ').replace(/<\/w:tr>/g, '\n').replace(/<\/w:p>/g, '\n'))
    .replace(/[ \t]+/g, ' ').replace(/(\s\|\s)+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

// ---------- PDF (text-based) ----------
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
    if (!o.data || /\/(Type\s*\/(XObject|ObjStm|XRef|Metadata)|Subtype\s*\/Image|Length1|FontFile)/.test(o.dict)) continue;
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
    // 🧾 Nov 10 (Wrap Style invoice 1075, QuickBooks): some PDFs (QuickBooks / Chrome 'Skia') place every LETTER separately, which gave
    // 'G | S | T' and '1 | 9 | 0 | 2 | 2' (the GST line and our AGC # were missed). A row made mostly of single letters is glued back by spacing:
    // letters next to each other join, a word-size gap is a space, a wide gap is a column ' | '.
    const glue = r => { const fs = r.filter(f => S(f.t)); if (fs.length < 4 || fs.filter(f => S(f.t).length <= 2).length < fs.length * 0.6) return null;
      const steps = []; for (let i = 1; i < fs.length; i++) { if (S(fs[i - 1].t).length === 1) { const d = fs[i].x - fs[i - 1].x; if (d > 0) steps.push(d); } }
      if (!steps.length) return null; steps.sort((a, b) => a - b); const m = steps[Math.floor(steps.length / 2)] || 1;
      let o = S(fs[0].t); for (let i = 1; i < fs.length; i++) { const p = fs[i - 1], gap = fs[i].x - p.x - (S(p.t).length - 1) * m; o += (gap <= m * 1.6 ? '' : gap <= m * 4 ? ' ' : ' | ') + S(fs[i].t); } return o; };
    const flush = () => { const g = glue(row); const l = g != null ? g : row.map(f => f.t.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | '); if (l) lines.push(l); row = []; };
    for (const f of frags) { if (rowY != null && Math.abs(f.y - rowY) > 2) flush(); row.push(f); rowY = f.y; }
    flush();
  }
  return lines.join('\n');
}

// ---------- OLD EXCEL .xls (BIFF8 / BIFF5 inside an OLE2 compound file), pure JS (Nov 24: "RFQ - Dyson SDM Update" store list was an .xls) ----------
// Reads every visible sheet: shared strings (incl. strings split across CONTINUE records), text, numbers, RK / MULRK numbers, formula results
// (number, text, true / false), hidden rows (a client's filter) and hidden sheets. The rows then go through the same layout as .xlsx.
function cfbStream(buf, wanted) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength), u16 = o => dv.getUint16(o, true), u32 = o => dv.getUint32(o, true);
  if (buf.length < 512 || u32(0) !== 0xe011cfd0 || u32(4) !== 0xe11ab1a1) throw new Error('not an OLE2 file');
  const ss = 1 << u16(30), mss = 1 << u16(32), nFat = u32(44), dir0 = u32(48), cutoff = u32(56), mfat0 = u32(60), nMfat = u32(64);
  let difat = u32(68), nDifat = u32(72);
  const secOff = n => 512 + n * ss, END = 0xfffffffe, FREE = 0xffffffff;
  const fatSecs = []; for (let i = 0; i < 109 && fatSecs.length < nFat; i++) { const v = u32(76 + i * 4); if (v !== FREE) fatSecs.push(v); }
  for (let g = 0; difat < END && g < 10000 && fatSecs.length < nFat; g++, nDifat--) { const o = secOff(difat), per = ss / 4 - 1;
    for (let i = 0; i < per && fatSecs.length < nFat; i++) { const v = u32(o + i * 4); if (v !== FREE) fatSecs.push(v); } difat = u32(o + per * 4); }
  const fat = new Uint32Array(fatSecs.length * ss / 4); fatSecs.forEach((s, k) => { const o = secOff(s); for (let i = 0; i < ss / 4; i++) if (o + i * 4 + 4 <= buf.length) fat[k * ss / 4 + i] = u32(o + i * 4); });
  const chain = (start, table, guard) => { const out = []; for (let s = start, g = 0; s < END && s < table.length && g < guard; s = table[s], g++) out.push(s); return out; };
  const read = (start, size) => { const secs = chain(start, fat, (buf.length / ss) + 2), b = new Uint8Array(secs.length * ss); secs.forEach((s, i) => b.set(buf.subarray(secOff(s), secOff(s) + ss), i * ss)); return size == null ? b : b.subarray(0, Math.min(size, b.length)); };
  const dir = read(dir0), ents = [];
  for (let o = 0; o + 128 <= dir.length; o += 128) { const d = new DataView(dir.buffer, dir.byteOffset + o, 128), nl = d.getUint16(64, true), type = d.getUint8(66);
    let name = ''; for (let i = 0; i + 1 < nl - 1 && i < 64; i += 2) name += String.fromCharCode(d.getUint16(i, true));
    ents.push({name, type, start: d.getUint32(116, true), size: d.getUint32(120, true)}); }
  const root = ents.find(e => e.type === 5), e = ents.find(x => x.type === 2 && wanted.includes(x.name));
  if (!e) return null;
  if (e.size >= cutoff || !root) return read(e.start, e.size);
  // small stream: lives in the mini stream (root entry), mini sectors chained through the mini FAT
  const ms = read(root.start, root.size), mf = read(mfat0, nMfat * ss), mft = new Uint32Array(mf.length / 4);
  for (let i = 0; i < mft.length; i++) mft[i] = new DataView(mf.buffer, mf.byteOffset).getUint32(i * 4, true);
  const secs = chain(e.start, mft, (ms.length / mss) + 2), b = new Uint8Array(secs.length * mss); secs.forEach((s, i) => b.set(ms.subarray(s * mss, s * mss + mss), i * mss));
  return b.subarray(0, e.size);
}
async function readXls(buf, notes, fname) {
  const wb = cfbStream(buf, ['Workbook', 'Book']);
  if (!wb) throw new Error('no Workbook stream in the .xls');
  const dv = new DataView(wb.buffer, wb.byteOffset, wb.byteLength);
  // records: [type, payload]; CONTINUE (0x003C) payloads are kept with their parent record as separate chunks (strings restart there)
  const recs = [];
  for (let o = 0; o + 4 <= wb.length;) { const t = dv.getUint16(o, true), n = dv.getUint16(o + 2, true), p = wb.subarray(o + 4, o + 4 + n); o += 4 + n;
    if (t === 0x003c && recs.length) recs[recs.length - 1].chunks.push(p); else recs.push({t, p, chunks: [p]}); }
  let biff8 = true, codepage = 1252;
  const u16 = (b, o) => b[o] | (b[o + 1] << 8), u32 = (b, o) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16)) + b[o + 3] * 16777216;
  const f64 = (b, o) => new DataView(b.buffer, b.byteOffset + o, 8).getFloat64(0, true);
  const rk = v => { let n; if (v & 2) n = (v >> 2); else { const d = new DataView(new ArrayBuffer(8)); d.setUint32(4, v & 0xfffffffc, true); d.setUint32(0, 0, true); n = d.getFloat64(0, true); } return v & 1 ? n / 100 : n; };
  const num = x => { if (!isFinite(x)) return ''; const r = Math.round(x * 10000) / 10000; return String(Number.isInteger(r) ? r : r); };
  const cp1252 = {0x80:8364,0x82:8218,0x83:402,0x84:8222,0x85:8230,0x86:8224,0x87:8225,0x88:710,0x89:8240,0x8a:352,0x8b:8249,0x8c:338,0x8e:381,0x91:8216,0x92:8217,0x93:8220,0x94:8221,0x95:8226,0x96:8211,0x97:8212,0x98:732,0x99:8482,0x9a:353,0x9b:8250,0x9c:339,0x9e:382,0x9f:376};
  const bytes8 = (b, o, n) => { let s = ''; for (let i = 0; i < n && o + i < b.length; i++) { const c = b[o + i]; s += String.fromCharCode(codepage === 1252 && cp1252[c] ? cp1252[c] : c); } return s; };
  const bytes16 = (b, o, n) => { let s = ''; for (let i = 0; i < n && o + i * 2 + 1 < b.length; i++) s += String.fromCharCode(u16(b, o + i * 2)); return s; };
  // a string that may run on into the next CONTINUE chunk(s): reader over the chunk list
  function strReader(chunks) {
    let ci = 0, o = 0; const cur = () => chunks[ci] || new Uint8Array(0);
    const need = k => { while (ci < chunks.length && o >= cur().length) { ci++; o = 0; } return ci < chunks.length && o + k <= cur().length; };
    return {
      done: () => { need(1); return ci >= chunks.length; },
      u8: () => { need(1); return cur()[o++]; }, u16: () => { need(2); const v = u16(cur(), o); o += 2; return v; }, u32: () => { need(4); const v = u32(cur(), o); o += 4; return v; },
      skip: n => { while (n > 0 && ci < chunks.length) { const left = cur().length - o; if (n < left) { o += n; n = 0; } else { n -= left; ci++; o = 0; } } },
      // XLUnicodeRichExtendedString: cch, flags, [runs], [ext], chars (high-byte flag restated at every CONTINUE), then runs + ext
      xlstr: (cchBytes) => {
        const cch = cchBytes === 1 ? (need(1), cur()[o++]) : (need(2), (o += 2, u16(cur(), o - 2)));
        if (!biff8) { need(1); const avail = Math.min(cch, cur().length - o); const s = bytes8(cur(), o, avail); o += avail; return s; }
        let flags = (need(1), cur()[o++]); const runs = flags & 8 ? (need(2), (o += 2, u16(cur(), o - 2))) : 0, ext = flags & 4 ? (need(4), (o += 4, u32(cur(), o - 4))) : 0;
        let s = '', left = cch;
        while (left > 0) {
          if (o >= cur().length) { ci++; o = 0; if (ci >= chunks.length) break; flags = (flags & ~1) | (cur()[o++] & 1); }
          const wide = flags & 1, fit = Math.min(left, Math.floor((cur().length - o) / (wide ? 2 : 1)));
          if (fit <= 0) { o = cur().length; continue; }
          s += wide ? bytes16(cur(), o, fit) : bytes8(cur(), o, fit); o += fit * (wide ? 2 : 1); left -= fit;
        }
        this_skip(runs * 4 + ext); return s;
      }
    };
    function this_skip(n) { while (n > 0 && ci < chunks.length) { const left = cur().length - o; if (n < left) { o += n; n = 0; } else { n -= left; ci++; o = 0; } } }
  }
  const sst = [], sheets = [];
  for (const r of recs) {
    if (r.t === 0x0809 && !sheets.length) { const v = u16(r.p, 0); biff8 = v === 0x0600 || v === 0; }
    else if (r.t === 0x0042) codepage = u16(r.p, 0);
    else if (r.t === 0x00fc) { const R = strReader(r.chunks); R.u32(); const n = R.u32(); for (let i = 0; i < n && !R.done(); i++) sst.push(R.xlstr(2)); }
    else if (r.t === 0x0085) { const pos = u32(r.p, 0), vis = r.p[4], kind = r.p[5]; const R = strReader([r.p.subarray(6)]);
      sheets.push({pos, hidden: vis !== 0, chart: kind !== 0, name: R.xlstr(1)}); }
  }
  // record start offsets, to find each sheet's BOF by its stream position
  const starts = []; for (let o = 0; o + 4 <= wb.length;) { const t = dv.getUint16(o, true), n = dv.getUint16(o + 2, true); if (t !== 0x003c) starts.push(o); o += 4 + n; }
  const out = [];
  for (const sh of sheets.slice(0, 10)) {
    if (sh.chart) continue;
    if (sh.hidden) { notes.push(fname + ': hidden sheet "' + sh.name + '" skipped'); continue; }
    let k = starts.indexOf(sh.pos); if (k < 0) continue;
    const cellsBy = new Map(), hiddenSet = new Set(); let pendingStr = null, filtered = false;
    const put = (row, col, v) => { v = S(v).replace(/\s+/g, ' '); if (v === '') return; if (!cellsBy.has(row)) cellsBy.set(row, []); cellsBy.get(row)[col] = v; };
    for (k = k + 1; k < recs.length + 1 && k < starts.length; k++) {
      const r = recs[k]; if (!r) break; const p = r.p;
      if (r.t === 0x000a) break;                                                            // EOF of this sheet
      if (r.t === 0x0208) { if (u16(p, 12) & 0x20) hiddenSet.add(u16(p, 0)); }                 // ROW: hidden (fDyZero)
      else if (r.t === 0x009d || r.t === 0x009b || r.t === 0x009e) filtered = true;             // AUTOFILTERINFO / FILTERMODE / AUTOFILTER
      else if (r.t === 0x00fd) put(u16(p, 0), u16(p, 2), sst[u32(p, 6)]);                     // LABELSST
      else if (r.t === 0x0203) put(u16(p, 0), u16(p, 2), num(f64(p, 6)));                     // NUMBER
      else if (r.t === 0x027e) put(u16(p, 0), u16(p, 2), num(rk(u32(p, 6))));                 // RK
      else if (r.t === 0x00bd) { const row = u16(p, 0), c0 = u16(p, 2), c1 = u16(p, p.length - 2);  // MULRK
        for (let cc = c0, o = 4; cc <= c1 && o + 6 <= p.length - 2; cc++, o += 6) put(row, cc, num(rk(u32(p, o + 2)))); }
      else if (r.t === 0x0204 || r.t === 0x00d6) { const R = strReader([p.subarray(6)]); put(u16(p, 0), u16(p, 2), R.xlstr(2)); }  // LABEL / RSTRING
      else if (r.t === 0x0205) { if (!p[7]) put(u16(p, 0), u16(p, 2), p[6] ? 'TRUE' : 'FALSE'); }  // BOOLERR (errors left empty)
      else if (r.t === 0x0006) { const row = u16(p, 0), col = u16(p, 2);                       // FORMULA: cached result
        if (u16(p, 12) === 0xffff) { const kind = p[6]; if (kind === 0) pendingStr = {row, col}; else if (kind === 1) put(row, col, p[8] ? 'TRUE' : 'FALSE'); }
        else put(row, col, num(f64(p, 6))); }
      else if (r.t === 0x0207 && pendingStr) { const R = strReader(r.chunks); put(pendingStr.row, pendingStr.col, R.xlstr(2)); pendingStr = null; }  // STRING after FORMULA
    }
    const rowNums = [...cellsBy.keys()].sort((a, b) => a - b), grid = [], hiddenRows = [];
    for (const rn of rowNums) { const cells = cellsBy.get(rn); if (!cells.some(c => S(c))) continue; if (hiddenSet.has(rn)) { hiddenRows.push(rn + 1); continue; } grid.push(Array.from(cells, c => c || '')); if (grid.length >= 1500) break; }
    if (!grid.length) continue;
    out.push(renderSheet(sh.name, grid, hiddenRows, '', notes, fname));
  }
  return out.join('\n');
}
// an ".xls" that is really something else: an .xlsx, an HTML table or plain text saved with the old extension
const htmlRows = t => S(t).replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '').split(/<\/tr>/i).map(r => r.split(/<\/t[dh]>/i).map(c => xmlText(c.replace(/<br\s*\/?>/gi, ' ')).replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | ')).filter(Boolean).join('\n');

// Dec 28 (Archibald 4.4, relay recDj5nUHIQQow0q8, Chris's standing rule: every failed read retries, always): a file whose download or
// reading FAILS is tried again, up to 2 retries, before it stays in the notes. Each retry is written in the notes,
// which go to 🩺 AUTOMATION LOG and the PM's card. A file with no text at all (a scan / image-only PDF) is not retried: no OCR here, the note says so.
async function readOne(name, ct, url, parts, notes, hdrs) {
  for (let attempt = 0; ; attempt++) {
    const n0 = notes.length, p0 = parts.length;
    const res = await readOnce(name, ct, url, parts, notes, hdrs);
    const failed = parts.length === p0 && notes.slice(n0).some(x => /: (download failed|could not be read)/.test(x));
    if (!failed) { if (attempt) notes.push(name + ': read OK on retry ' + attempt); return res; }
    if (attempt >= 2) { notes.push(name + ': ⚠️ still not readable after 2 retries, PM to ask the client for the file again'); return res; }
    notes.splice(n0); notes.push(name + ': read failed, retry ' + (attempt + 1) + ' of 2');
  }
}
// one file -> text (null = skipped type)
async function readOnce(name, ct, url, parts, notes, hdrs) {
  const ext = (name.split('.').pop() || '').toLowerCase();
  if (/^image\//.test(ct) || /^(png|jpe?g|gif|bmp|webp|heic|tiff?)$/.test(ext)) return false;
  const isX = /^(xlsx|xlsm)$/.test(ext) || /spreadsheetml/.test(ct), isD = ext === 'docx' || /wordprocessingml/.test(ct), isP = ext === 'pdf' || /pdf/.test(ct), isT = /^(csv|txt|tsv)$/.test(ext) || /^text\//.test(ct);
  const isXls = ext === 'xls' || /ms-excel|x-ole-storage/.test(ct);   // Nov 24: old Excel is read too (readXls)
  if (!isX && !isD && !isP && !isT && !isXls) return false;
  try {
    let r = await fetch(url);
    if (!r.ok && hdrs) r = await fetch(url, {headers: hdrs});
    if (!r.ok) { notes.push(name + ': download failed (' + r.status + ')'); return true; }
    const buf = new Uint8Array(await r.arrayBuffer());
    let text = '', dbg = '';
    if (isXls && !isX) {   // old .xls: OLE2 (D0 CF 11 E0), or an .xlsx / HTML / text file that only has the .xls name
      if (buf[0] === 0xd0 && buf[1] === 0xcf && buf[2] === 0x11 && buf[3] === 0xe0) text = await readXls(buf, notes, name);
      else if (buf[0] === 0x50 && buf[1] === 0x4b) text = await readXlsx(buf, notes, name);
      else { const t = utf8(buf.subarray(0, 2000000)); text = /<t[dr][\s>]/i.test(t) ? htmlRows(t) : t; }
    }
    else if (isX) { text = await readXlsx(buf, notes, name); if (!S(text)) { try { const z = await unzip(buf); const wbx = (await z.read('xl/workbook.xml')) || ''; dbg = buf.length + ' bytes, ' + z.names.length + ' zip entries (' + z.names.slice(0, 4).join(', ') + '), workbook ' + wbx.length + ' chars'; } catch (e) { dbg = 'zip check: ' + S(e && e.message || e); } } }
    else if (isD) text = await readDocx(buf);
    else if (isP) text = await readPdf(buf);
    else text = utf8(buf);
    text = S(text);
    if (!text) { notes.push(name + ': no readable text' + (dbg ? ' [' + dbg + ']' : ' (scanned or image-only file?)')); return true; }
    parts.push('=== ATTACHMENT: ' + name + ' ===\n' + text);
  } catch (e) { notes.push(name + ': could not be read (' + S(e && e.message || e) + ')'); }
  return true;
}

// The label is often added on a LATER message (e.g. after AGC replied), and Missive only forwards that message.
// Then the store list file sits on an earlier message: find the Missive conversation and read the files from the whole thread.
async function fromMissive(parts, notes) {
  const API = 'https://public.missiveapp.com/v1';
  const H = {'Authorization': 'Bearer ' + input.secret('MISSIVE_TOKEN')};
  const norm = s => S(s).toLowerCase().replace(/^((re|fw|fwd|tr)\s*:\s*)+/i, '').replace(/^agc\s*#?\s*\d+\s*\/\s*/i, '').replace(/\s+-\s+master\s*$/i, '').replace(/\s+/g, ' ').trim();
  const target = norm(c.subject);
  const agcNum = (S(c.subject).match(/\bAGC\s*#?\s*(\d{4,6})\b/i) || [])[1] || '';
  const emails = [...new Set((S(c.body) + ' ' + S(c.bodyHtml) + ' ' + S(c.senderAddress)).toLowerCase().match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/g) || [])]
    .filter(e => !/americangraphiccontractors\.com$|missiveapp\.com$|airtable(mail)?\.com$|noreply|no-reply|donotreply/.test(e)).slice(0, 5);
  let cid = null;
  for (const e of emails) {
    const r = await fetch(API + '/conversations?all=true&limit=50&email=' + encodeURIComponent(e), {headers: H});
    if (!r.ok) continue;
    const list = ((await r.json()).conversations) || [];
    const hit = list.find(cv => { const subs = [cv.subject, cv.latest_message_subject].map(norm).filter(Boolean);
      return subs.some(a => a === target || (target.length > 5 && a.length > 5 && (a.includes(target) || target.includes(a)))) || (agcNum && [cv.subject, cv.latest_message_subject].some(x => new RegExp('\\b' + agcNum + '\\b').test(S(x)))); });
    if (hit) { cid = hit.id; break; }
  }
  if (!cid) { notes.push('no file on the forwarded message and the Missive conversation was not found (' + (emails.join(', ') || 'no client email in the forward') + ')'); return; }
  const r = await fetch(API + '/conversations/' + cid + '/messages?limit=10', {headers: H});
  if (!r.ok) { notes.push('Missive conversation messages could not be read (' + r.status + ')'); return; }
  const msgs = ((await r.json()).messages) || [];
  const seen = new Set(); let found = 0;
  for (const m of msgs) { // newest first
    let atts = m.attachments;
    if (!Array.isArray(atts)) { try { const r2 = await fetch(API + '/messages/' + m.id, {headers: H}); if (r2.ok) { const j = await r2.json(); const mm = Array.isArray(j.messages) ? j.messages[0] : j.messages; atts = (mm && mm.attachments) || []; } } catch (e) { atts = []; } }
    for (const a of atts || []) {
      const name = S(a.filename) || 'attachment', url = S(a.url || a.download_url);
      if (!url || seen.has(name.toLowerCase())) continue;
      const before = parts.length;
      const used = await readOne(name, S(a.media_type ? a.media_type + '/' + S(a.sub_type) : a.content_type).toLowerCase(), url, parts, notes, /missiveapp\.com/.test(url) ? H : null);
      if (used) { seen.add(name.toLowerCase()); found++; }
      if (parts.length > before) { const who = S(m.from_field && (m.from_field.name || m.from_field.address)); const when = m.delivered_at ? new Date(m.delivered_at * 1000).toISOString().slice(0, 10) : '';
        notes.push(name + ': taken from an earlier message in the Missive conversation' + (who ? ' (from ' + who + (when ? ', ' + when : '') + ')' : '')); }
      if (found >= 8) break;
    }
    if (found >= 8) break;
  }
  if (!found) notes.push('no file on the forwarded message or in the last ' + msgs.length + ' messages of the Missive conversation');
}

// ===== MISSIVE THREAD READER (same as PARSE): team comments, earlier emails, AGC Drive notes, screenshots read as text =====
async function readThread() {
const R = {text: '', notes: '', cid: ''};
// THREAD READER - gives the AI the whole Missive conversation, not just the forwarded message:
// 1) AGC TEAM COMMENTS (internal comments in the conversation: installer, dates, store, corrections, PM notes)
// 2) EARLIER EMAILS in the conversation (only what is not already in the forwarded email; quoted history removed)
// The conversation is found from the client addresses in the forwarded email + the subject (or the AGC #).
// 2b) DRIVE NOTES: the 'AGC Drive' notes listing documents auto-saved to Google Drive from the chain
// 3) SCREENSHOTS: images pasted in comments or attached to earlier emails are read with Google Cloud Vision (text recognition)
//    using the GOOGLE_PLACES_KEY secret - the Cloud Vision API must be enabled in that Google project.
// Never fails the run: if Missive can't be reached, the AI simply parses the email alone.
// (Nov 13: uses the c read at the top of the script; calling input.config() a second time failed every run with 'input.config may only be called once', so the team comments and earlier emails were never read)
const S = v => (v == null ? '' : String(v)).trim();
const API = 'https://public.missiveapp.com/v1';
const H = {'Authorization': 'Bearer ' + input.secret('MISSIVE_TOKEN')};
const LIMIT = 20000;
const BOT = /airtable|automation|zapier|integration|\bbot\b|agc (email review|reply agent|drive|onboarding|multi parse|parse)/i;
const strip = h => S(h)
  .replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<blockquote[\s\S]*?<\/blockquote>/gi, ' ')                 // quoted history
  .replace(/<div[^>]*class="[^"]*(gmail_quote|missive_quote|yahoo_quoted|OutlookMessageHeader)[^"]*"[\s\S]*$/i, ' ')
  .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|tr|li|h\d|table)>/gi, '\n').replace(/<\/t[dh]>/gi, ' | ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&quot;/gi, '"').replace(/&#39;/gi, "'")
  .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n\n').trim();
// cut the quoted part of a plain-text reply ("On ... wrote:", "From: ... Sent:", "-----Original Message-----", "> lines")
const cutQuote = t => {
  const m = t.search(/\n\s*(-{5,}\s*Forwarded message|Begin forwarded message|This e-?mail (message )?(and any attachments )?(contains|is intended|may contain)|CONFIDENTIALITY|On\s.{5,200}?wrote:|Le\s.{5,200}?a écrit\s?:|-{2,}\s*Original Message|From:\s.+\n\s*(Sent|Date):|De\s?:\s.+\n\s*(Envoyé|Date)\s?:|_{10,})/i);
  return (m >= 0 ? t.slice(0, m) : t).split('\n').filter(l => !/^\s*>/.test(l)).join('\n').trim();
};
const flat = t => S(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const when = ts => { if (!ts) return ''; try { return new Date(ts * 1000).toLocaleString('en-US', {timeZone: 'America/Edmonton', year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'}); } catch (e) { return new Date(ts * 1000).toISOString().slice(0, 16); } };
// ---- screenshot -> text (Google Cloud Vision); max 8 images per run, logos / tiny images skipped ----
let VKEY = ''; try { VKEY = input.secret('GOOGLE_PLACES_KEY'); } catch (e) {}
let ocrOff = VKEY ? '' : 'no Google key', ocrDone = 0, ocrTried = 0;
const b64 = bytes => { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'; const out = []; let i = 0;
  for (; i + 2 < bytes.length; i += 3) { const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2]; out.push(A[n >> 18 & 63] + A[n >> 12 & 63] + A[n >> 6 & 63] + A[n & 63]); }
  if (i < bytes.length) { const n = (bytes[i] << 16) | ((bytes[i + 1] || 0) << 8); out.push(A[n >> 18 & 63] + A[n >> 12 & 63] + (i + 1 < bytes.length ? A[n >> 6 & 63] : '=') + '='); }
  return out.join(''); };
const isImg = f => /^image$/i.test(S(f.media_type)) || /^image\//i.test(S(f.content_type)) || /\.(png|jpe?g|gif|bmp|webp|tiff?)$/i.test(S(f.filename));
const ocr = async f => {
  const url = S(f && (f.url || f.download_url));
  if (!url || ocrOff || ocrTried >= 8 || !isImg(f) || /logo|signature|banner|facebook|linkedin|instagram|twitter|youtube/i.test(S(f.filename))) return '';
  if (f.size && (+f.size < 8000 || +f.size > 8000000)) return '';
  ocrTried++;
  try {
    const r0 = await fetch(url); if (!r0.ok) return '';
    const bytes = new Uint8Array(await r0.arrayBuffer());
    if (bytes.length < 8000 || bytes.length > 8000000) return '';
    const r = await fetch('https://vision.googleapis.com/v1/images:annotate', {method: 'POST',
      headers: {'Content-Type': 'application/json', 'X-goog-api-key': VKEY},
      body: JSON.stringify({requests: [{image: {content: b64(bytes)}, features: [{type: 'DOCUMENT_TEXT_DETECTION'}]}]})});
    const j = await r.json();
    if (!r.ok) { const rs = S(j && j.error && j.error.details && j.error.details[0] && j.error.details[0].reason); ocrOff = rs === 'BILLING_DISABLED' ? 'billing is not enabled on the Google Cloud project' : rs === 'SERVICE_DISABLED' ? 'Cloud Vision API is not enabled on the Google Cloud project' : (S(j && j.error && j.error.message).slice(0, 80) || 'error ' + r.status); return ''; }
    const res = (j.responses || [])[0] || {};
    const txt = S(res.fullTextAnnotation && res.fullTextAnnotation.text).replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n');
    if (txt) ocrDone++;
    return txt.slice(0, 4000);
  } catch (e) { return ''; }
};
const getJ = async url => { const r = await fetch(url, {headers: H}); if (!r.ok) throw new Error(r.status + ' ' + (await r.text()).slice(0, 150)); return r.json(); };

async function findConversation(notes) {
  const norm = s => S(s).toLowerCase().replace(/^((re|fw|fwd|tr)\s*:\s*)+/i, '').replace(/^agc\s*#?\s*\d+\s*\/\s*/i, '').replace(/\s+-\s+master\s*$/i, '').replace(/\s+/g, ' ').trim();
  const target = norm(c.subject);
  const agcNum = (S(c.subject).match(/\bAGC\s*#?\s*(\d{4,6})\b/i) || [])[1] || '';
  const emails = [...new Set((S(c.body) + ' ' + S(c.bodyHtml) + ' ' + S(c.senderAddress)).toLowerCase().match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/g) || [])]
    .filter(e => !/americangraphiccontractors\.com$|missiveapp\.com$|airtable(mail)?\.com$|noreply|no-reply|donotreply/.test(e)).slice(0, 5);
  for (const e of emails) {
    let list = [];
    try { list = (await getJ(API + '/conversations?all=true&limit=50&email=' + encodeURIComponent(e))).conversations || []; } catch (er) { notes.push('search ' + e + ' failed (' + er.message + ')'); continue; }
    const hit = list.find(cv => { const subs = [cv.subject, cv.latest_message_subject].map(norm).filter(Boolean);
      return subs.some(a => a === target || (target.length > 5 && a.length > 5 && (a.includes(target) || target.includes(a)))) || (agcNum && [cv.subject, cv.latest_message_subject].some(x => new RegExp('\\b' + agcNum + '\\b').test(S(x)))); });
    if (hit) return hit.id;
  }
  notes.push('Missive conversation not found (' + (emails.join(', ') || 'no client email in the forward') + ')');
  return null;
}

async function main() {
  const notes = [];
  try { const sp = await similarPast(true); R.similar = sp.text; if (sp.note) notes.push(sp.note); } catch (e) { notes.push('similar-project check failed (' + S(e && e.message || e) + ')'); }
  const cid = await findConversation(notes);
  if (!cid) { R.text = ('(no Missive conversation found - parse the email alone)'); R.notes = (notes.join('; ')); R.cid = (''); return; }
  R.cid = (cid);
  const sections = [];

  // ---- 1) AGC team comments (Missive returns max 10 per page, newest first; page back with ?until=) ----
  const comments = []; let until = null;
  try {
    for (let page = 0; page < 6; page++) {
      const j = await getJ(API + '/conversations/' + cid + '/comments?limit=10' + (until ? '&until=' + until : ''));
      const list = j.comments || [];
      comments.push(...list);
      if (list.length < 10) break;
      const oldest = Math.min(...list.map(x => +x.created_at || 0));
      if (!oldest || oldest === until) break;
      until = oldest;
    }
  } catch (e) { notes.push('comments could not be read (' + e.message + ')'); }
  const seen = new Set(), human = [];
  for (const x of comments) {
    if (!x || seen.has(x.id)) continue; seen.add(x.id);
    const a = x.author || {};
    const who = S(a.name || x.author_name || a.email || 'AGC team');
    if (BOT.test(who) || BOT.test(S(a.email))) continue;
    let body = S(x.body);
    if (/<[a-z][\s\S]*>/i.test(body)) body = strip(body);
    const task = x.task ? ' [TASK' + (x.task.state ? ' - ' + S(x.task.state) : '') + (x.task.description ? ': ' + S(x.task.description) : '') + ']' : '';
    const files = x.attachments || (x.attachment ? [x.attachment] : []);
    let extra = '';
    for (const f of files) {
      const txt = await ocr(f);
      extra += txt ? '\n    [SCREENSHOT ' + (S(f.filename) || 'image') + ' - text read from the image:]\n    ' + txt.replace(/\n/g, '\n    ') : ' [file: ' + (S(f.filename) || 'attachment') + ']';
    }
    const full = (body + task + extra).trim();
    if (full) human.push({ts: +x.created_at || 0, who, body: full});
  }
  human.sort((p, q) => p.ts - q.ts);
  if (human.length) sections.push('--- AGC TEAM COMMENTS (internal, oldest first) ---\n' + human.map(x => '[' + when(x.ts) + '] ' + x.who + ': ' + x.body).join('\n'));
  notes.push(human.length + ' team comment(s)');

  // ---- 1b) documents the AGC Drive automation auto-saved to Google Drive from this email chain (its internal notes) ----
  try {
    const posts = []; let pu = null;
    for (let page = 0; page < 3; page++) {
      const pj = await getJ(API + '/conversations/' + cid + '/posts?limit=10' + (pu ? '&until=' + pu : ''));
      const list = pj.posts || []; posts.push(...list);
      if (list.length < 10) break;
      const oldest = Math.min(...list.map(x => +x.created_at || 0)); if (!oldest || oldest === pu) break; pu = oldest;
    }
    const drive = posts.filter(p => /AGC Drive/i.test(S(p.username)))
      .map(p => ({ts: +p.created_at || 0, txt: S(p.markdown || p.text).replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/_\(internal\)_/g, '').replace(/_?Files already in the folder[^\n]*/g, '').replace(/\*\*/g, '').replace(/\n{2,}/g, '\n').trim()}))
      .filter(x => x.txt).sort((p, q) => p.ts - q.ts);
    if (drive.length) sections.push('--- DOCUMENTS AUTO-SAVED TO GOOGLE DRIVE FROM THIS EMAIL CHAIN (AGC Drive notes) ---\n' + drive.map(x => '[' + when(x.ts) + '] ' + x.txt).join('\n'));
    notes.push(drive.length + ' Drive note(s)');
  } catch (e) { notes.push('Drive notes could not be read (' + e.message + ')'); }

  // ---- 2) earlier emails in the conversation ----
  const fwd = flat(S(c.body) + ' ' + strip(c.bodyHtml));
  let msgs = [];
  try { msgs = (await getJ(API + '/conversations/' + cid + '/messages?limit=10')).messages || []; } catch (e) { notes.push('messages could not be read (' + e.message + ')'); }
  const emails = []; let dup = 0;
  for (const m0 of msgs) {
    let m = m0;
    if ((m.body == null || !Array.isArray(m.attachments)) && m.id) { try { const j = await getJ(API + '/messages/' + m.id); m = (Array.isArray(j.messages) ? j.messages[0] : j.messages) || m0; } catch (e) {} }
    let txt = cutQuote('\n' + (/<[a-z][\s\S]*>/i.test(S(m.body)) ? strip(m.body) : S(m.body || m.preview)));
    const probe = flat(txt).slice(0, 160);
    const inFwd = probe.length > 30 && fwd.includes(probe); // already in the forwarded email
    let shots = '';
    for (const f of (m.attachments || [])) { const o = await ocr(f); if (o) shots += '\n[SCREENSHOT ' + (S(f.filename) || 'image') + ' - text read from the image:]\n' + o; }
    if (inFwd && !shots) { dup++; continue; }
    if (inFwd) txt = '(text already in the forwarded email)';
    txt = (txt + shots).trim();
    if (!txt) continue;
    const f = m.from_field || {};
    emails.push({ts: +m.delivered_at || 0, who: S(f.name) + (f.address ? ' <' + S(f.address) + '>' : ''), subj: S(m.subject), txt: txt.slice(0, 6000)});
  }
  emails.sort((p, q) => p.ts - q.ts);
  if (emails.length) sections.push('--- EARLIER EMAILS IN THIS CONVERSATION (not already in the forwarded email, oldest first) ---\n' +
    emails.map(x => '[' + when(x.ts) + '] FROM ' + x.who + (x.subj ? ' | ' + x.subj : '') + '\n' + x.txt).join('\n\n'));
  notes.push(emails.length + ' earlier email(s) added' + (dup ? ', ' + dup + ' already in the forward' : ''));

  notes.push(ocrDone ? ocrDone + ' screenshot(s) read' : (ocrOff && ocrTried ? 'screenshots NOT read (' + ocrOff + ')' : 'no screenshots'));
  let all = sections.join('\n\n');
  if (all.length > LIMIT) { all = all.slice(0, LIMIT); notes.push('cut at ' + LIMIT + ' characters'); }
  R.text = (all || '(no team comments or other emails in this conversation)');
  R.notes = (notes.join('; '));
  console.log('conversation ' + cid + ' | ' + notes.join('; '));
}
try { await main(); } catch (e) { R.text = ('(Missive conversation could not be read - parse the email alone)'); R.notes = ('thread reader error: ' + S(e && e.message || e)); R.cid = (''); }
return R;
}
// ---- SIMILAR PAST PROJECTS (possible REPEAT request, e.g. another SDM / Chanel rollout) ----
// Finds this client's / company's past AGC projects most like this email (distinctive title words, store numbers mentioned;
// rollouts compare with past MASTERS first; newer projects weigh more) and gives the AI up to 3 of their PROJECT SCOPES
// (original scope only - UPDATE sections and any pricing line removed) as a model for writing this scope.
async function similarPast(multi) {
  const S2 = v => (v == null ? '' : String(v)).trim();
  const txt = S2(c.subject) + '\n' + S2(c.body) + ' ' + S2(c.bodyHtml).replace(/<[^>]+>/g, ' ');
  const FREE2 = new Set(['gmail.com','googlemail.com','outlook.com','hotmail.com','hotmail.ca','live.com','live.ca','msn.com','yahoo.com','yahoo.ca','icloud.com','me.com','mac.com','aol.com','shaw.ca','telus.net','rogers.com','sympatico.ca','bell.net','protonmail.com','proton.me','gmx.com','videotron.ca','cogeco.ca']);
  const emails = [...new Set(txt.toLowerCase().match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/g) || [])]
    .filter(e => !/(american|canadian)graphiccontractors\.com$|missiveapp\.com$|airtable(mail)?\.com$|noreply|no-reply|donotreply/.test(e));
  if (!emails.length) return {text: '', note: 'similar projects: no client email found'};
  const cq2 = await base.getTable('tbluPxLbv2umXMK01').selectRecordsAsync({fields: ['fld2SmWWJA3BAqZyC', 'fldpi1M74PzpRsBWW']});
  const coOf = r => S2(r.getCellValueAsString('fld2SmWWJA3BAqZyC')).split(' - ')[0].trim().toLowerCase();
  const ids = new Set(), comps = new Set();
  for (const e of emails) { const d = e.split('@')[1];
    for (const r of cq2.records) { const em = S2(r.getCellValueAsString('fldpi1M74PzpRsBWW')).toLowerCase();
      if (em && (em === e || (!FREE2.has(d) && em.endsWith('@' + d)))) { ids.add(r.id); if (coOf(r)) comps.add(coOf(r)); } } }
  for (const r of cq2.records) if (comps.has(coOf(r))) ids.add(r.id);
  if (!ids.size) return {text: '', note: 'similar projects: new client, none on file'};
  const PT = base.getTable('tblziZ2NmNH2m3HfJ');
  const q2 = await PT.selectRecordsAsync({fields: ['fldX3JuLARQL4lEek', 'fldun3cFC3XoZgKbq', 'fldYIsVYN4DYeFKqD', 'flddK4Ts2WeaWQFdk', 'fldR9kpVrDhs6bAai', 'fld8AMx5M1isDckxq', 'fldXGVM8F7OIX0UFj']});
  const STOPW = new Set(('THE AND FOR WITH FROM THIS THAT HAVE WILL YOUR YOU ARE OUR CAN PLEASE THANKS THANK HELLO JUST ALSO NEED INTO THEM THEY THERE WHAT WHEN WHERE WHICH ' +
    'NEW PROJECT PROJECTS INSTALL INSTALLS INSTALLATION GRAPHIC GRAPHICS WINDOW WINDOWS STORE STORES LOCATION LOCATIONS AGC MASTER UPDATE DATE TIME EMAIL SENT REGARDS ' +
    'FWD QUOTE REQUEST MALL CENTRE CENTER').split(' '));
  const tok = s => S2(s).toUpperCase().replace(/[^A-Z0-9 ]+/g, ' ').split(/\s+/).filter(w => w.length >= 3 && !STOPW.has(w) && !/^\d+$/.test(w)).map(w => w.slice(0, 7)); // TRANSPARENCIES ~ TRANSPARENCY
  const subjT = new Set(tok(c.subject)), bodyT = new Set(tok(txt.slice(0, 8000)));
  const mine = q2.records.filter(r => [...(r.getCellValue('fldYIsVYN4DYeFKqD') || []), ...(r.getCellValue('flddK4Ts2WeaWQFdk') || [])].some(x => ids.has(x.id)));
  const df = new Map(); for (const r of mine) for (const w of new Set(tok(r.getCellValueAsString('fldX3JuLARQL4lEek')))) df.set(w, (df.get(w) || 0) + 1);
  const nums = new Set((txt.match(/#\s*\d{2,5}\b|\b(?:store|sdm|str|loc)\s*#?\s*\d{2,5}\b/gi) || []).map(m => m.replace(/\D/g, '')));
  const isM = r => /\bmaster\b/i.test(r.getCellValueAsString('fldX3JuLARQL4lEek'));
  const scored = mine.filter(r => !/CANCEL/i.test(r.getCellValueAsString('fld8AMx5M1isDckxq'))).map(r => {
    let s = 0; const hits = [];
    for (const w of new Set(tok(r.getCellValueAsString('fldX3JuLARQL4lEek')))) {
      if ((df.get(w) || 0) / Math.max(mine.length, 1) > 0.5 && mine.length > 3) continue; // the brand name on every project is not a signal
      if (subjT.has(w)) { s += 3; hits.push(w); } else if (bodyT.has(w)) { s += 1; hits.push(w); }
    }
    const stn = (r.getCellValue('fldXGVM8F7OIX0UFj') || []).filter(x => { const m = S2(x.name).match(/#\s*(\d{2,5})/); return m && nums.has(m[1]); }).length;
    s += Math.min(stn, 5);
    if (multi) s += isM(r) ? 2 : -1;
    const age = Math.max(0, (Date.now() - new Date(S2(r.getCellValue('fldR9kpVrDhs6bAai')) || 0).getTime()) / 864e5);
    return {r, s, hits, w: s / (1 + age / 365)};
  }).filter(x => x.s >= 3).sort((a, b) => b.w - a.w);
  const pick = [], seenT = new Set();
  for (const x of scored) { const key = tok(x.r.getCellValueAsString('fldX3JuLARQL4lEek').replace(/^[\d\s\/()]+/, '')).join(' ').replace(/\s+\S+$/, ''); if (seenT.has(key)) continue; seenT.add(key); pick.push(x); if (pick.length >= 3) break; }
  if (!pick.length) return {text: '', note: 'similar projects: none close enough'};
  const full = await PT.selectRecordsAsync({recordIds: pick.map(x => x.r.id), fields: ['fldX3JuLARQL4lEek', 'fldun3cFC3XoZgKbq', 'fldWxbPDwPkTIGcS7', 'fldR9kpVrDhs6bAai', 'fldXGVM8F7OIX0UFj']});
  const PR = /\$\s*\d|\d\s*\$|\b\d[\d,.]*\s*(dollars?|cad|usd)\b|\b(budget|pric(e|es|ed|ing)|cost(s|ing)?|rates?|payment terms?|deposit)\b/i;
  const out = [], used = [];
  for (const x of pick) {
    const r = full.getRecord(x.r.id); if (!r) continue;
    let scope = S2(r.getCellValueAsString('fldWxbPDwPkTIGcS7'));
    const cut = scope.search(/\n\s*-{3,}\s*\n+\s*#+\s*UPDATE\s+\d/i); if (cut > 0) scope = scope.slice(0, cut);
    scope = scope.split('\n').filter(l => !PR.test(l)).join('\n').replace(/\n{3,}/g, '\n\n').trim();
    if (!scope) continue;
    used.push(S2(r.getCellValueAsString('fldun3cFC3XoZgKbq')));
    out.push('[AGC ' + used[used.length - 1] + '] ' + S2(r.getCellValueAsString('fldX3JuLARQL4lEek')) + ' | created ' + S2(r.getCellValue('fldR9kpVrDhs6bAai')).slice(0, 10) +
      (x.hits.length ? ' | similar because of: ' + x.hits.slice(0, 5).join(', ') : '') + '\nITS PROJECT SCOPE:\n' + (scope.length > 1800 ? scope.slice(0, 1800) + '…' : scope));
  }
  if (!out.length) return {text: '', note: 'similar projects found but they have no scope'};
  return {text: '=== SIMILAR PAST AGC PROJECTS FOR THIS CLIENT - REFERENCE ONLY (NOT part of this email or its conversation) ===\n' +
    'If this email is a REPEAT of one of these (same kind of campaign, rollout or brand program), write project_scope the same way: same structure, headings and standard install details that still apply (materials, removal of old graphics, placement, photos required, site rules). ' +
    'NEVER take stores / locations, dates, times, quantities, sizes, PO numbers, installers, contacts or pricing from this section - only from this email, its comments and earlier emails, which always win. If this email is not a repeat, ignore this section.\n\n' + out.join('\n\n'),
    note: 'similar past scope(s) given as reference: AGC ' + used.join(', ')};
}

const CONV_RULES = "RULES FOR THIS CONVERSATION SECTION: these are trusted facts too - use them to fill or correct any field (stores, store numbers, dates, times, onsite contact, installers needed, scope details such as corrected sizes or quantities, client details). When the email, an earlier email and a team comment disagree, the NEWEST dated statement wins. AGC staff who wrote comments are NEVER the client. Any price, rate, cost, quote, installer pay or budget found here goes ONLY in pricing_details (and budget only if it is the client's own budget) - NEVER in project_scope or scope_summary. scope_summary is shown to the client: never mention internal comments, installer names, internal decisions or pricing there. Store lists found in screenshots or earlier emails count as locations of this rollout.";

async function main() {
  let atts = c.attachments;
  if (typeof atts === 'string') { try { atts = JSON.parse(atts); } catch (e) { atts = []; } }
  atts = (Array.isArray(atts) ? atts : []).filter(a => a && a.expiringDownloadUrl);
  const parts = [], notes = [];
  let used = 0;
  for (const a of atts.slice(0, 8)) if (await readOne(S(a.filename) || 'attachment', S(a.contentType).toLowerCase(), a.expiringDownloadUrl, parts, notes, null)) used++;
  if (!used) { try { await fromMissive(parts, notes); } catch (e) { notes.push('Missive thread check failed (' + S(e && e.message || e) + ')'); } }
  let all = parts.join('\n\n');
  if (all.length > LIMIT) { all = all.slice(0, LIMIT); notes.push('attachment text was cut at ' + LIMIT + ' characters' + (SHEET_STORES.length ? ' (the store list itself is passed on in full: ' + SHEET_STORES.length + ' stores)' : '')); }
  let th = {text: '', notes: ''};
  try { th = await readThread(); } catch (e) { th.notes = 'thread reader error: ' + S(e && e.message || e); }
  const conv = '\n\n=== MISSIVE CONVERSATION - AGC TEAM COMMENTS + EARLIER EMAILS + DRIVE NOTES (NOT an attachment: internal comments AGC staff wrote on this email thread, other emails of the same conversation, screenshots read as text) ===\n' + CONV_RULES + '\n\n' + (S(th.text) || '(nothing)');
  output.set('docText', (all || '(no readable attachments)') + conv + (S(th.similar) ? '\n\n' + S(th.similar) : ''));
  output.set('docNotes', notes.concat(th.notes ? ['Missive thread: ' + th.notes] : []).join('; ') + (SHEET_STORES.length ? ' ⟦SHEET STORES⟧' + JSON.stringify(SHEET_STORES.slice(0, 400).map(x => ({n: x.name, b: x.brand, c: x.city, r: x.rows}))) : ''));
  console.log('read ' + parts.length + ' attachment(s), ' + all.length + ' chars' + (notes.length ? ' | ' + notes.join('; ') : ''));
}
try { await main(); } catch (e) { output.set('docText', '(attachments could not be read)'); output.set('docNotes', S(e && e.message || e)); }
