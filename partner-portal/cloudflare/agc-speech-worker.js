/* AGC · speech to text for ALFRED's chat mic (Chris, Nov 29 2026: "IT HAS TO WORK ON CHROME AND ALL OTHER BROWSERS").
   Cloudflare Worker "agc-speech", with a Workers AI binding named AI. No key: it runs on AGC's own Cloudflare account.
   The phone records a short WAV (16 kHz mono) and posts it here; Whisper turns it into text; the text goes back to the chat.
   Only AGC's own pages may call it. Nothing is stored: the audio is used for this one answer and dropped. */
// Dec 7 2026 (security audit): AGC's own origins only. The *.wixsite.com and *.filesusr.com patterns are gone (any free Wix site could
// have used this Whisper on AGC's Cloudflare bill); only AGC's own Wix frame hosts stay.
const OK = /^https:\/\/(christo2345\.github\.io|portal\.americangraphiccontractors\.com|(www\.)?americangraphiccontractors\.com|(www-)?americangraphiccontractors-com\.filesusr\.com)$/;
const LANGS = { en: 'en', fr: 'fr', es: 'es' };
const MAX_BYTES = 2500000; // about 75 seconds of 16 kHz mono WAV

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}
function json(obj, status, origin) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', ...(origin ? cors(origin) : {}) } });
}
function b64(buf) {
  const u = new Uint8Array(buf); let s = '';
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s);
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const allowed = OK.test(origin);
    if (req.method === 'OPTIONS') return new Response(null, { status: allowed ? 204 : 403, headers: allowed ? cors(origin) : {} });
    if (req.method !== 'POST') return json({ error: 'post only' }, 405, allowed ? origin : '');
    if (!allowed) return json({ error: 'not allowed' }, 403, '');
    const buf = await req.arrayBuffer();
    if (buf.byteLength < 2000) return json({ text: '' }, 200, origin);
    if (buf.byteLength > MAX_BYTES) return json({ error: 'too long' }, 413, origin);
    const lang = LANGS[new URL(req.url).searchParams.get('lang')] || 'en';
    try {
      const r = await env.AI.run('@cf/openai/whisper-large-v3-turbo', { audio: b64(buf), language: lang, vad_filter: true });
      const text = String((r && r.text) || '').replace(/\s+/g, ' ').trim();
      return json({ text }, 200, origin);
    } catch (e) {
      return json({ error: 'speech service failed' }, 502, origin);
    }
  },
};
