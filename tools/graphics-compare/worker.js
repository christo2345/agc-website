// agc-graphics-compare (Humphrey 4.3, Dec 28 2026; relays recpIHLBQlSgFTzV4 / recctRgujuaBkK76p / recfixcvxuREk48py).
// OLD vs NEW graphics check for replacement jobs. POST JSON {old: [{url, name}], new: [{url, name}], scope: "...", agc: "19166"}
// with header Authorization: Bearer <COMPARE_TOKEN>. Pulls every picture out of PowerPoint files (slide order) plus the slide text,
// takes PDFs and pictures whole, shows OLD and NEW to Claude and returns ONE verdict:
// {verdict: "DIFFERENT" | "SAME" | "OLD NOT ON FILE", changes: [..], note: "...", files: {...}, usage: {...}}
// Retries once with a stronger prompt when the first answer is not usable. Secrets: ANTHROPIC_API_KEY, COMPARE_TOKEN (never logged).
const MODEL = 'claude-sonnet-5-5';
const MAX_IMG = 12, MAX_BYTES = 4.5e6;
const json = (o, s = 200) => new Response(JSON.stringify(o), {status: s, headers: {'content-type': 'application/json'}});
const b64 = buf => { let s = ''; const b = new Uint8Array(buf); for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
const MIME = n => /\.png$/i.test(n) ? 'image/png' : /\.jpe?g$/i.test(n) ? 'image/jpeg' : /\.gif$/i.test(n) ? 'image/gif' : /\.webp$/i.test(n) ? 'image/webp' : '';

// ---- minimal ZIP reader (central directory) for .pptx
async function inflate(data) { const ds = new DecompressionStream('deflate-raw'); const w = ds.writable.getWriter(); w.write(data); w.close(); return new Uint8Array(await new Response(ds.readable).arrayBuffer()); }
async function unzip(buf) {
  const u = new Uint8Array(buf), dv = new DataView(buf); let e = u.length - 22;
  while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('not a zip');
  const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true); const out = {};
  for (let i = 0; i < n; i++) {
    const meth = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nlen = dv.getUint16(p + 28, true), xlen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true), lho = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nlen));
    out[name] = async () => { const ln = dv.getUint16(lho + 26, true), lx = dv.getUint16(lho + 28, true); const d = u.subarray(lho + 30 + ln + lx, lho + 30 + ln + lx + csize); return meth === 0 ? d : inflate(d); };
    p += 46 + nlen + xlen + clen;
  }
  return out;
}
const txt = d => new TextDecoder().decode(d);
async function pptxParts(buf, label) {
  const z = await unzip(buf); const parts = [];
  const slides = Object.keys(z).filter(k => /^ppt\/slides\/slide\d+\.xml$/.test(k)).sort((a, b) => +a.match(/\d+/)[0] - +b.match(/\d+/)[0]);
  for (const s of slides) {
    const no = s.match(/\d+/)[0]; const x = txt(await z[s]());
    const words = (x.match(/<a:t>([^<]*)<\/a:t>/g) || []).map(t => t.replace(/<[^>]+>/g, '')).join(' ').trim();
    parts.push({type: 'text', text: label + ' slide ' + no + ' text: ' + (words || '(no text)')});
    const rels = z['ppt/slides/_rels/slide' + no + '.xml.rels'] ? txt(await z['ppt/slides/_rels/slide' + no + '.xml.rels']()) : '';
    for (const m of rels.matchAll(/Target="\.\.\/media\/([^"]+)"/g)) {
      const f = 'ppt/media/' + m[1], mt = MIME(f); if (!mt || !z[f]) continue;
      const d = await z[f](); if (d.length > MAX_BYTES) { parts.push({type: 'text', text: label + ' slide ' + no + ': picture ' + m[1] + ' too large to show'}); continue; }
      parts.push({type: 'text', text: label + ' slide ' + no + ' picture ' + m[1] + ':'}, {type: 'image', source: {type: 'base64', media_type: mt, data: b64(d)}});
    }
  }
  return parts;
}
async function fileParts(f, label) {
  const r = await fetch(f.url); if (!r.ok) return [{type: 'text', text: label + ' file ' + (f.name || '') + ': could not be downloaded (' + r.status + ')'}];
  const buf = await r.arrayBuffer(), name = String(f.name || f.url).split('?')[0];
  if (/\.pptx$/i.test(name)) return pptxParts(buf, label + ' (' + name + ')');
  if (/\.pdf$/i.test(name)) return [{type: 'text', text: label + ' PDF ' + name + ':'}, {type: 'document', source: {type: 'base64', media_type: 'application/pdf', data: b64(buf)}}];
  const mt = MIME(name); if (mt) return buf.byteLength > MAX_BYTES ? [{type: 'text', text: label + ' picture ' + name + ' too large'}] : [{type: 'text', text: label + ' picture ' + name + ':'}, {type: 'image', source: {type: 'base64', media_type: mt, data: b64(buf)}}];
  return [{type: 'text', text: label + ' file ' + name + ': this file type cannot be shown'}];
}
const ASK = (scope, strong) => 'You compare the OLD graphic (what is on the store wall today) with the NEW graphic (what the installer will put up) for a sign installation job.' +
  (scope ? ' Job scope: ' + scope.slice(0, 1500) : '') +
  ' Compare product names, every word of text, sizes, language and artwork. Report exactly what differs, word for word (e.g. "smoothing brush" became "styling brush").' +
  (strong ? ' Read every word in every picture carefully, letter by letter, including small print. Do not answer SAME unless you checked every line of text on both.' : '') +
  ' If there is no OLD graphic shown, the verdict is OLD NOT ON FILE. Answer ONLY with JSON: {"verdict":"DIFFERENT"|"SAME"|"OLD NOT ON FILE","changes":["..."],"note":"one short sentence for the project manager"}';
async function claude(env, content) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {method: 'POST', headers: {'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json'},
    body: JSON.stringify({model: MODEL, max_tokens: 900, messages: [{role: 'user', content}]})});
  const j = await r.json(); if (!r.ok) throw new Error('Claude ' + r.status + ' ' + JSON.stringify(j).slice(0, 200));
  const t = (j.content || []).map(c => c.text || '').join(''); const m = t.match(/\{[\s\S]*\}/);
  let v = null; try { v = m ? JSON.parse(m[0]) : null; } catch (e) {}
  return {v, usage: j.usage || {}};
}
export default {
  async fetch(req, env) {
    if (req.method !== 'POST') return json({ok: true, service: 'agc-graphics-compare'});
    if (!env.COMPARE_TOKEN || req.headers.get('authorization') !== 'Bearer ' + env.COMPARE_TOKEN) return json({error: 'unauthorized'}, 401);
    let b; try { b = await req.json(); } catch (e) { return json({error: 'bad json'}, 400); }
    // old / new: files known to be the old or the new graphic. files: job files where old and new may sit together
    // (e.g. one PowerPoint with 'current' and 'replacement' slides): Claude works out which is which from titles and text.
    const olds = (b.old || []).slice(0, 6), news = (b.new || []).slice(0, 6), mixed = (b.files || []).slice(0, 6);
    if (!news.length && !mixed.length) return json({error: 'no file'}, 400);
    const content = [];
    if (olds.length || news.length) {
      content.push({type: 'text', text: 'OLD graphics:'});
      if (!olds.length && !mixed.length) content.push({type: 'text', text: '(no OLD graphic on file)'});
      for (const f of olds) content.push(...await fileParts(f, 'OLD'));
      content.push({type: 'text', text: 'NEW graphics:'});
      for (const f of news) content.push(...await fileParts(f, 'NEW'));
    }
    if (mixed.length) { content.push({type: 'text', text: 'JOB FILES (old and new may both be in here; tell them apart from slide titles, file names and text such as current / existing / remove versus new / replacement / install):'});
      for (const f of mixed) content.push(...await fileParts(f, 'FILE')); }
    let imgs = 0; const trimmed = content.filter(c => !(c.type === 'image' || c.type === 'document') || ++imgs <= MAX_IMG);
    const usage = {input_tokens: 0, output_tokens: 0};
    let res = null;
    for (const strong of [false, true]) {
      const r = await claude(env, [...trimmed, {type: 'text', text: ASK(String(b.scope || ''), strong)}]);
      usage.input_tokens += r.usage.input_tokens || 0; usage.output_tokens += r.usage.output_tokens || 0;
      if (r.v && /^(DIFFERENT|SAME|OLD NOT ON FILE)$/.test(r.v.verdict)) { res = r.v; if (!strong && r.v.verdict === 'SAME' && (olds.length || mixed.length)) continue; break; }
    }
    if (!res) return json({verdict: 'ERROR', note: 'the files could not be compared', usage});
    return json({...res, agc: b.agc || '', shown: imgs, usage});
  }
};
