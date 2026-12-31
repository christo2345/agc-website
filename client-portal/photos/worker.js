// CLIENT FLOW, INSTALL PHOTOS: a small Cloudflare worker between the client portal and Google Drive. NOT DEPLOYED. Humphrey, Dec 31 2026.
// The photos stay in Drive, in the same CLIENT PHOTOS folders the close-out email opens. The browser only ever gets a pass (see core.js), a store number and a
// photo number: never a Drive link or id. Secrets, set in Cloudflare: PASS_SECRET (same as in Wix), DRIVE_KEY (Google API key, Drive read only).
//   /list?k=pass            stores, number of photos, sizes
//   /view?k=pass&s=0&n=3&w=480 | 2000   small or screen size picture (Google's own re-made copy, carries no location or camera data)
//   /photo?k=pass&s=0&n=3   one photo, full size, cleaned, as a download
//   /zip?k=pass[&s=0]       all photos of the project, or of one store, folders per store
import { clean, zip, safe, order, open, ZIP_MAX } from './core.js';
const API = 'https://www.googleapis.com/drive/v3/files', PORTAL = /^https:\/\/(www\.)?americangraphiccontractors\.com$|^https:\/\/[a-z0-9-]+\.filesusr\.com$/;
const nope = (s, m) => new Response(m, { status: s, headers: { 'Cache-Control': 'no-store' } });

async function drive(url, tries = 4) { // Google says "slow down" now and then: wait and try again
  for (let i = 0; ; i++) { const r = await fetch(url); if (r.ok) return r; if (i + 1 >= tries || ![403, 429, 500, 502, 503].includes(r.status)) throw new Error('drive ' + r.status); await new Promise((f) => setTimeout(f, 400 * 2 ** i)); }
}
async function folder(id, env, ctx) {
  const c = caches.default, ck = new Request('https://list.internal/' + id), hit = await c.match(ck); if (hit) return hit.json();
  const all = []; let page = '';
  do {
    const q = new URLSearchParams({ q: `'${id}' in parents and trashed = false and mimeType contains 'image/'`, fields: 'nextPageToken,files(id,name,mimeType,size,thumbnailLink,imageMediaMetadata(width,height,rotation))', pageSize: '1000', key: env.DRIVE_KEY, supportsAllDrives: 'true', includeItemsFromAllDrives: 'true' }); if (page) q.set('pageToken', page);
    const d = await (await drive(`${API}?${q}`)).json(); all.push(...(d.files || [])); page = d.nextPageToken || '';
  } while (page);
  all.sort(order); ctx.waitUntil(c.put(ck, new Response(JSON.stringify(all), { headers: { 'Cache-Control': 'max-age=300' } }))); return all;
}
const big = (f, w) => String(f.thumbnailLink || '').replace(/=s\d+[^=]*$/, '=s' + w);
async function full(f, env) { const b = new Uint8Array(await (await drive(`${API}/${f.id}?alt=media&key=${env.DRIVE_KEY}&supportsAllDrives=true`)).arrayBuffer()), c = clean(b); if (c) return c; if (!f.thumbnailLink) throw new Error('kind'); return new Uint8Array(await (await drive(big(f, 4096))).arrayBuffer()); }
const ext = (f) => (f.mimeType === 'image/png' ? '.png' : '.jpg');

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url), pass = await open(u.searchParams.get('k') || '', env.PASS_SECRET); if (req.method !== 'GET') return nope(405, '');
    if (!pass) return nope(403, 'Please open the photos from your portal again.');
    const o = req.headers.get('Origin'), cors = o && PORTAL.test(o) ? { 'Access-Control-Allow-Origin': o, Vary: 'Origin' } : {}, s = Number(u.searchParams.get('s') || 0), n = Number(u.searchParams.get('n') || 0);
    try {
      if (u.pathname === '/list') {
        const stores = await Promise.all(pass.s.map(async ([name, id]) => { const f = await folder(id, env, ctx); return { name, count: f.length, bytes: f.reduce((a, x) => a + Number(x.size || 0), 0), shape: f.map((x) => { const m = x.imageMediaMetadata || {}, t = m.rotation % 2; return Math.round(100 * ((t ? m.height : m.width) || 4) / ((t ? m.width : m.height) || 3)) / 100; }) }; }));
        return new Response(JSON.stringify({ stores }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors } });
      }
      if (u.pathname === '/zip') {
        const one = u.searchParams.has('s'), pick = one ? [pass.s[s]].filter(Boolean) : pass.s, files = []; let bytes = 0; const used = new Set(); if (!pick.length) return nope(404, '');
        for (const [name, id] of pick) { let dir = safe(name); while (used.has(dir)) dir += ' 2'; used.add(dir); (await folder(id, env, ctx)).forEach((f, i) => { bytes += Number(f.size || 0); files.push({ name: `${dir}/${dir} - ${i + 1}${ext(f)}`, f }); }); }
        if (!files.length) return nope(404, ''); if (bytes > ZIP_MAX) return nope(413, 'Too big for one download. Please download it per store.');
        // four at a time, in order: Drive is the slow part, never the packing
        const next = files.map(() => null), start = (i) => { if (i < files.length && !next[i]) { next[i] = full(files[i].f, env); next[i].catch(() => {}); } };
        const { readable, writable } = new TransformStream(), w = writable.getWriter();
        ctx.waitUntil(zip(files.map((x, i) => ({ name: x.name, get: async () => { for (let k = i; k < i + 4; k++) start(k); const b = await next[i]; next[i] = true; return b; } })), (b) => w.write(b)).then(() => w.close(), (e) => w.abort(e)));
        return new Response(readable, { headers: { 'Content-Type': 'application/zip', 'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(safe(pass.n + (one ? ' - ' + pick[0][0] : '')) + '.zip')}`, 'Cache-Control': 'no-store' } });
      }
      const st = pass.s[s], f = st && (await folder(st[1], env, ctx))[n]; if (!f) return nope(404, '');
      if (u.pathname === '/view') { const r = await drive(big(f, u.searchParams.get('w') === '480' ? 480 : 2000)); return new Response(r.body, { headers: { 'Content-Type': r.headers.get('Content-Type') || 'image/jpeg', 'Cache-Control': 'private, max-age=86400', ...cors } }); }
      if (u.pathname === '/photo') return new Response(await full(f, env), { headers: { 'Content-Type': f.mimeType === 'image/png' ? 'image/png' : 'image/jpeg', 'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(`${safe(st[0])} - ${n + 1}${ext(f)}`)}`, 'Cache-Control': 'no-store' } });
      return nope(404, '');
    } catch (e) { console.error('photos', u.pathname, e && e.message); return nope(502, 'The photos could not be loaded. Please try again in a minute.'); }
  },
};
