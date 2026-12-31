// CLIENT FLOW, INSTALL PHOTOS: the pure parts (no network), used by worker.js and test.mjs. Humphrey, Dec 31 2026, relay recGlKg9UUjZCAz9I.
// A photo leaves here without location, camera or author data. Only the picture, its colors and the way up stay.

const u16 = (b, i) => (b[i] << 8) | b[i + 1];
const ascii = (b, i, s) => { for (let k = 0; k < s.length; k++) if (b[i + k] !== s.charCodeAt(k)) return false; return true; };

function orientation(b, i, end) { // i = start of the TIFF block
  try {
    const le = b[i] === 0x49, r16 = (p) => (le ? b[p] | (b[p + 1] << 8) : u16(b, p)), r32 = (p) => (le ? r16(p) + r16(p + 2) * 65536 : r16(p) * 65536 + r16(p + 2));
    const d = i + r32(i + 4), n = r16(d);
    for (let k = 0; k < n; k++) { const e = d + 2 + k * 12; if (e + 12 > end) return 1; if (r16(e) === 0x0112) { const v = r16(e + 8); return v >= 1 && v <= 8 ? v : 1; } }
  } catch (e) { /* unreadable = upright */ }
  return 1;
}
const upright = (o) => new Uint8Array([0xff, 0xe1, 0, 34, 0x45, 0x78, 0x69, 0x66, 0, 0, 0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1, 1, 0x12, 0, 3, 0, 0, 0, 1, 0, o, 0, 0, 0, 0, 0, 0]);
function join(parts) { let n = 0; for (const p of parts) n += p.length; const o = new Uint8Array(n); n = 0; for (const p of parts) { o.set(p, n); n += p.length; } return o; }

export function cleanJpeg(b) {
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  const keep = []; let i = 2, o = 1, scan = false;
  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) return null;
    const m = b[i + 1]; if (m === 0xff) { i++; continue; }
    if (m === 0xd9) break;
    const len = u16(b, i + 2), end = i + 2 + len; if (len < 2 || end > b.length) return null;
    if (m === 0xe1 && ascii(b, i + 4, 'Exif')) o = orientation(b, i + 10, end);
    // kept: JFIF, the color profile, Adobe's color switch and everything the picture is made of. Gone: Exif, GPS, XMP, IPTC, comments, previews, extra pictures.
    const app = m >= 0xe0 && m <= 0xef, ok = m !== 0xfe && (!app || m === 0xe0 || m === 0xee || (m === 0xe2 && ascii(b, i + 4, 'ICC_PROFILE')));
    if (ok) keep.push(b.subarray(i, end));
    i = end;
    if (m === 0xda) { // picture data: up to the next real marker
      scan = true; const from = i;
      for (;;) { i = b.indexOf(0xff, i); if (i < 0 || i + 1 >= b.length) { i = b.length; break; } const x = b[i + 1]; if (x === 0 || (x >= 0xd0 && x <= 0xd7)) { i += 2; continue; } if (x === 0xff) { i++; continue; } break; }
      keep.push(b.subarray(from, i));
    }
  }
  if (!scan) return null;
  return join([new Uint8Array([0xff, 0xd8]), ...(o > 1 ? [upright(o)] : []), ...keep, new Uint8Array([0xff, 0xd9])]); // what a phone adds after the end (a second picture, a clip) is gone too
}
export function cleanPng(b) {
  if (!ascii(b, 1, 'PNG')) return null;
  const keep = [b.subarray(0, 8)]; let i = 8;
  while (i + 12 <= b.length) {
    const len = u16(b, i) * 65536 + u16(b, i + 2), end = i + 12 + len, t = String.fromCharCode(b[i + 4], b[i + 5], b[i + 6], b[i + 7]); if (end > b.length) return null;
    if (!['tEXt', 'iTXt', 'zTXt', 'eXIf', 'tIME'].includes(t)) keep.push(b.subarray(i, end));
    i = end; if (t === 'IEND') return join(keep);
  }
  return null;
}
export const clean = (b) => cleanJpeg(b) || cleanPng(b); // null = a kind we can't clean: the caller takes Google's own re-made copy instead

// ---- zip, written while it is being sent: nothing is kept, so size doesn't matter for memory ----
const T = (() => { const t = Array.from({ length: 8 }, () => new Uint32Array(256)); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[0][n] = c; } for (let n = 0; n < 256; n++) for (let k = 1; k < 8; k++) t[k][n] = (t[k - 1][n] >>> 8) ^ t[0][t[k - 1][n] & 255]; return t; })();
export function crc32(b) {
  let c = -1, i = 0; const n = b.length - 7, [t0, t1, t2, t3, t4, t5, t6, t7] = T;
  for (; i < n; i += 8) { c ^= b[i] | (b[i + 1] << 8) | (b[i + 2] << 16) | (b[i + 3] << 24); c = t7[c & 255] ^ t6[(c >>> 8) & 255] ^ t5[(c >>> 16) & 255] ^ t4[c >>> 24] ^ t3[b[i + 4]] ^ t2[b[i + 5]] ^ t1[b[i + 6]] ^ t0[b[i + 7]]; }
  for (; i < b.length; i++) c = t0[(c ^ b[i]) & 255] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}
export const ZIP_MAX = 3.9e9; // the plain zip format ends at 4 GB
export async function zip(files, write, when = new Date()) { // files: [{ name, get: async () => Uint8Array }]
  const enc = new TextEncoder(), dir = []; let at = 0;
  const time = (when.getUTCHours() << 11) | (when.getUTCMinutes() << 5), date = ((when.getUTCFullYear() - 1980) << 9) | ((when.getUTCMonth() + 1) << 5) | when.getUTCDate();
  const rec = (sig, size) => { const v = new DataView(new ArrayBuffer(size)); v.setUint32(0, sig, true); return v; }, out = async (v) => { const b = v instanceof DataView ? new Uint8Array(v.buffer) : v; await write(b); at += b.length; };
  let missing = 0;
  for (const f of files) {
    let b; try { b = await f.get(); } catch (e) { missing++; continue; }
    if (at + b.length > ZIP_MAX) throw new Error('zip too big');
    const n = enc.encode(f.name), crc = crc32(b), h = rec(0x04034b50, 30); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(10, time, true); h.setUint16(12, date, true); h.setUint32(14, crc, true); h.setUint32(18, b.length, true); h.setUint32(22, b.length, true); h.setUint16(26, n.length, true);
    dir.push([n, crc, b.length, at]); await out(h); await out(n); await out(b);
  }
  if (missing) throw new Error('missing ' + missing); // never hand over a zip that looks complete and isn't: the browser then shows a failed download
  const start = at;
  for (const [n, crc, len, off] of dir) { const h = rec(0x02014b50, 46); h.setUint16(4, 20, true); h.setUint16(6, 20, true); h.setUint16(8, 0x800, true); h.setUint16(12, time, true); h.setUint16(14, date, true); h.setUint32(16, crc, true); h.setUint32(20, len, true); h.setUint32(24, len, true); h.setUint16(28, n.length, true); h.setUint32(42, off, true); await out(h); await out(n); }
  const e = rec(0x06054b50, 22), size = at - start; e.setUint16(8, dir.length, true); e.setUint16(10, dir.length, true); e.setUint32(12, size, true); e.setUint32(16, start, true); await out(e);
  return at;
}

// What a photo is called (Chris, Dec 31 2026: a short name under every photo). Our files are called 'SDM #2462 BEFORE - Stonebridge Centre - 1'.
// The page only gets the safe parts: the word (b, a, n = before, after, new), the number, and a count when two would look the same.
// An installer's name can sit in a file name. So the full name is only kept for the download when every word in it belongs to the store's name.
export function labels(files, store) {
  const words = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9]+/g) || [], own = new Set([...words(store), 'before', 'after', 'new']), seen = {}, used = new Set(), names = new Set();
  const cut = files.map((f) => { const s = String(f.name || '').replace(/^(copy of )+/i, '').replace(/\.[a-z0-9]{2,5}$/i, '').trim(), m = s.match(/^(.*?)\s+-\s+(\d{1,4})$/), w = ((m && m[1].match(/\b(BEFORE|AFTER|NEW)\b/)) || [])[1] || ''; if (m && !w) used.add(+m[2]); return { s, w: w.slice(0, 1).toLowerCase(), word: w, n: m ? +m[2] : 0, ours: !!m && words(m[1]).every((x) => own.has(x)) }; });
  let next = 1;
  return cut.map((c) => {
    if (!c.n) { while (used.has(next)) next++; used.add(next); c.n = next; }
    const k = c.w + c.n, d = seen[k] = (seen[k] || 0) + 1, base = c.ours ? safe(c.s) : `${safe(store)}${c.word ? ' ' + c.word : ''} - ${c.n}`; let file = base, i = 1; while (names.has(file.toLowerCase())) file = `${base} (${++i})`; names.add(file.toLowerCase());
    return { w: c.w, n: c.n, d: d > 1 ? d : 0, file };
  });
}

// Folder names are always made from the store's name.
export const safe = (s) => String(s || '').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^\.+|\.+$/g, '').slice(0, 90) || 'Photos';
export const order = (a, b) => { const k = (x) => { const m = String(x.name).replace(/\.[a-z0-9]{2,5}$/i, '').match(/^(.*?)\s*-\s*(\d+)$/); return m ? [m[1].toLowerCase(), +m[2]] : [String(x.name).toLowerCase(), 0]; }, p = k(a), q = k(b); return p[0] < q[0] ? -1 : p[0] > q[0] ? 1 : p[1] - q[1]; };

// ---- the pass: made by the portal's server for one signed-in client and one project, sealed, and good for a short time ----
const b64 = (b) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const key = async (secret) => crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret)), 'AES-GCM', false, ['encrypt', 'decrypt']);
export async function seal(data, secret) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(secret), new TextEncoder().encode(JSON.stringify(data))); return b64(join([iv, new Uint8Array(c)])); }
export async function open(pass, secret, now = Date.now()) { try { const b = un64(pass), d = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, await key(secret), b.subarray(12)))); return d.x > now && Array.isArray(d.s) ? d : null; } catch (e) { return null; } }
// a photo's name on the page: made from its Drive id and the secret, so the id itself never leaves
export async function tag(id, secret) { return b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret + '|photo|' + id))).subarray(0, 9)); }

// Short store names for the tiles (Chris, Dec 31 2026): one line, and the store number always stays.
// When every store on a project starts with the same banner name, that name is left off. The words that tell stores apart are never dropped.
export function shortStoreNames(names) {
  const list = names.map((n) => String(n == null ? '' : n).replace(/\s+/g, ' ').trim());
  if (list.length < 2) return list;
  const words = list.map((n) => n.split(' '));
  let k = 0;
  while (words.every((w) => w.length > k + 1 && w[k].toLowerCase() === words[0][k].toLowerCase() && !/\d/.test(w[k]))) k++;
  if (!k) return list;
  const cut = words.map((w) => w.slice(k).join(' ').replace(/^[\s,:;/|\-\u2013\u2014]+/, ''));
  return cut.every(Boolean) && new Set(cut.map((c) => c.toLowerCase())).size === new Set(list.map((c) => c.toLowerCase())).size ? cut : list;
}
