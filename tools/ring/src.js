// agc-ring: draws the Mission update completion ring as a PNG from counts in the link. Nothing stored.
// GET /ring.png?done=4&progress=3&waiting=6   (2x image, 240 x 240, shown at 120 x 120)
const G = __GLYPHS__;
const C = { done: [0x92, 0xc6, 0x4b], progress: [0x4c, 0x7e, 0xf3], waiting: [0xf2, 0xb3, 0x3d], track: [0x2a, 0x2d, 0x33] };
const W = 240, R1 = 112, R0 = 88, GAP = 0.035; // radians of gap between segments
function b64(s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
const DEC = {}; function glyph(set, ch) { const k = set + ch; if (!DEC[k]) { const g = G[set].g[ch]; DEC[k] = { w: g[0], adv: g[1], a: b64(g[2]) }; } return DEC[k]; }
function textWidth(set, s) { let w = 0; for (const ch of s) w += glyph(set, ch).adv; return w; }
function drawText(px, set, s, cx, top, rgb) {
  const H = G[set].h; let x = Math.round(cx - textWidth(set, s) / 2) - 2;
  for (const ch of s) { const g = glyph(set, ch);
    for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < g.w; xx++) { const a = g.a[yy * g.w + xx] / 255; if (!a) continue;
      const X = x + xx, Y = top + yy; if (X < 0 || Y < 0 || X >= W || Y >= W) continue; blend(px, X, Y, rgb, a); }
    x += g.adv; }
}
function blend(px, x, y, rgb, a) { const i = (y * W + x) * 4, A = px[i + 3] / 255, oa = a + A * (1 - a);
  for (let k = 0; k < 3; k++) px[i + k] = Math.round((rgb[k] * a + px[i + k] * A * (1 - a)) / (oa || 1)); px[i + 3] = Math.round(oa * 255); }
export function render(done, prog, wait) {
  const px = new Uint8ClampedArray(W * W * 4), tot = done + prog + wait;
  const segs = []; let a0 = 0;
  for (const [n, c] of [[done, C.done], [prog, C.progress], [wait, C.waiting]]) if (n > 0) { const a1 = a0 + (n / tot) * 2 * Math.PI; segs.push([a0, a1, c]); a0 = a1; }
  const many = segs.length > 1, cx = W / 2 - 0.5;
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const dx = x - cx, dy = y - cx, r = Math.hypot(dx, dy);
    const cov = Math.max(0, Math.min(1, R1 + 0.5 - r)) * Math.max(0, Math.min(1, r - R0 + 0.5)); if (!cov) continue;
    let ang = Math.atan2(dx, -dy); if (ang < 0) ang += 2 * Math.PI; // 0 at the top, clockwise
    let rgb = C.track, a = cov;
    for (const [s0, s1, c] of segs) { const g = many ? GAP / 2 : 0;
      if (ang >= s0 + g && ang <= s1 - g) { rgb = c; const edge = Math.min(ang - s0 - g, s1 - g - ang) * r; a = cov * Math.max(0, Math.min(1, edge + 0.5)); break; } }
    if (a > 0) blend(px, x, y, rgb, a);
  }
  const big = String(done), small = 'of ' + tot;
  drawText(px, 'big', big, W / 2, 62, [255, 255, 255]);
  drawText(px, 'small', small, W / 2, 140, [0xb4, 0xb8, 0xbf]);
  return px;
}
function crc32(u) { let c, t = crc32.t || (crc32.t = Array.from({ length: 256 }, (_, n) => { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }));
  let x = 0xffffffff; for (let i = 0; i < u.length; i++) x = t[(x ^ u[i]) & 255] ^ (x >>> 8); return (x ^ 0xffffffff) >>> 0; }
function chunk(type, data) { const o = new Uint8Array(12 + data.length), dv = new DataView(o.buffer); dv.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) o[4 + i] = type.charCodeAt(i); o.set(data, 8); dv.setUint32(8 + data.length, crc32(o.subarray(4, 8 + data.length))); return o; }
async function deflate(u) { const cs = new CompressionStream('deflate'); const w = cs.writable.getWriter(); w.write(u); w.close();
  return new Uint8Array(await new Response(cs.readable).arrayBuffer()); }
export async function png(px) {
  const raw = new Uint8Array(W * (W * 4 + 1)); for (let y = 0; y < W; y++) { raw[y * (W * 4 + 1)] = 0; raw.set(px.subarray(y * W * 4, (y + 1) * W * 4), y * (W * 4 + 1) + 1); }
  const ih = new Uint8Array(13), dv = new DataView(ih.buffer); dv.setUint32(0, W); dv.setUint32(4, W); ih[8] = 8; ih[9] = 6;
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', await deflate(raw)), chunk('IEND', new Uint8Array())];
  const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out;
}
const n = (v) => Math.max(0, Math.min(9999, parseInt(v, 10) || 0));
export default { async fetch(req) {
  const u = new URL(req.url);
  if (!/^\/ring(\.png)?$/.test(u.pathname)) return new Response('AGC ring', { status: 404 });
  const d = n(u.searchParams.get('done')), p = n(u.searchParams.get('progress')), w = n(u.searchParams.get('waiting'));
  return new Response(await png(render(d, p, w)), { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=31536000, immutable' } });
} };
