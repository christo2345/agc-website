// 🎄 HOLIDAY GATE (desk 4.2 Barnaby, Dec 18 2026, Chris on DESK RELAY recLJ9cS0NPM2iPTK). No AI, sends nothing.
// On a day the AGC Holiday Calendar marks AGC CLOSED (a row named '... AGC CLOSED' with no partner, client or team link; Chris's time,
// America/Mexico_City) this run stops HERE, before any AI step, and the skipped trigger goes to 🔁 REPLAYS (🎄 HELD) for the
// catch-up when AGC opens again. Open days: nothing changes. To switch the gate off, delete this block.
{ const __HG = {name: "THREAD UPDATES", wfl: "wflvapLOMYG6RFq8w", hook: "https://hooks.airtable.com/workflows/v1/genericWebhook/app7LeveIY3JoIqBp/wflvapLOMYG6RFq8w/wtrF3iZl0uLkV3CLd", log: true, testDay: ""};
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
// 📝 SCOPE UPDATES - step 1: is this new email about an AGC project, and which record(s)?
// Gets every incoming email (forwarded by the Smart reply webhook automation). Continues (go = "yes") only when:
//   - the email is not from AGC, not automatic / no-reply
//   - the subject (or the Missive conversation name) has an AGC # of an existing project
//   - the email arrived AFTER that project was created (the first request is PARSE / MULTI PARSE's job)
//   - this email was not already added as an UPDATE
// Then it gathers the email (quoted history removed, screenshots read as text), the master + every sub-project
// (stores and current scope) so the AI can put each piece of new information on the right AGC record.
const c = input.config();
// 💳 SHORT ACKNOWLEDGEMENT SKIP (Chris, Nov 3): emails that only say thanks / ok / got it skip the AI step (saves AI credits).
// Skips ONLY when ALL hold: the sender's own new text (quoted history + signature removed) is 12 words or fewer, is an
// acknowledgement (thanks, ok, got it, sounds good, perfect, great, will do, noted, 👍, 🙏, cheers...) with nothing else but a
// greeting / name, has no "?", no digits, no real attachment, and no word like cancel / change / issue / not / confirmed / a day or time.
// When in doubt it does NOT skip. Returns '' (do not skip) or the reason.
const __ackSkip = (raw, files, opt) => {
  try {
    const T = v => (v == null ? '' : String(v));
    // real attachments block the skip (tiny inline images = signature logos are ignored)
    for (const f of (Array.isArray(files) ? files : [])) {
      const fn = T(f && f.filename), sz = Number(f && f.size) || 0;
      const img = /^image/i.test(T(f && f.media_type)) || /\.(png|jpe?g|gif|bmp|webp)$/i.test(fn);
      const sigName = /^(image\d{3}|outlook-|logo|signature|inline|banner|facebook|linkedin|instagram|twitter|x-logo|youtube)/i.test(fn) || /logo|signature|icon/i.test(fn);
      if (!(img && sz > 0 && (sz <= 40000 || (sigName && sz <= 150000)))) return '';
    }
    let t = '\n' + T(raw).replace(/\r/g, '').replace(/ /g, ' ');
    const q = t.search(/\n\s*(On\s.{5,200}?wrote\s?:|Le\s.{5,200}?a écrit\s?:|-{2,}\s*Original Message|From:\s|De\s?:\s|Sent:\s|_{8,}|-{5,}\s*Forwarded|Begin forwarded)/i);
    if (q >= 0) t = t.slice(0, q);
    t = t.split('\n').filter(l => !/^\s*>/.test(l)).join('\n');
    const sg = t.search(/\n\s*(--\s*\n|—\s*\n|sent from my|get outlook|envoyé de mon|this e-?mail (message )?(and any|is intended|may contain|contains)|confidentiality)/i);
    if (sg >= 0) t = t.slice(0, sg);
    let lines = t.split('\n').map(l => l.replace(/\s+/g, ' ').replace(/^[|\s]+|[|\s]+$/g, '').trim()).filter(Boolean);
    if (!lines.length) return '';
    // an emoji reaction notification ("Jane Doe reacted to your message")
    if (lines.length <= 3 && /reacted to your message/i.test(lines.join(' ')) && lines.join(' ').split(' ').length <= 12) return 'emoji reaction, no text';
    // a greeting line on its own ("Hi Randy,")
    if (lines.length > 1 && /^(hi|hello|hey|good (morning|afternoon|evening)|bonjour)\b[^.!?\d]{0,30}[,!.]?$/i.test(lines[0]) && lines[0].split(' ').length <= 4) lines = lines.slice(1);
    const msg = lines[0];
    const rest = lines.slice(1);
    // everything after the first line must look like a sign-off / signature: names and titles in Capitals, phone, email, website
    if (rest.length > 10) return '';
    const SIG_PART = l => !l || /^[\w.+-]+@[\w-]+\.[\w.]+$/.test(l) || /^(https?:\/\/|www\.)\S+$/i.test(l) || /^[\w-]+\.(com|ca|net|org|co)(\/\S*)?$/i.test(l) ||
      (/^[A-Za-z .:]{0,14}[+(]?\d[\d\s().+-]{6,}\d(\s*(x|ext\.?)\s*\d+)?$/i.test(l)) ||
      // street address / city + postal code lines of a signature ("79 Millennium Blvd", "Moncton NB E1E 2G7", "Calgary AB T2E 1A1 403 555 1234")
      (/^\d{1,6}\s+[A-Z][\w.'-]*(\s+[A-Z][\w.'-]*){0,5}$/.test(l)) || (/\b[A-Z]\d[A-Z]\s?\d[A-Z]\d\b|\b[A-Z]{2}\s+\d{5}(-\d{4})?\b/.test(l) && l.split(' ').length <= 10) ||
      (l.split(' ').length <= 5 && !/[?\d]/.test(l) && l.split(' ').every(w => /^[A-Z&·\-–(]/.test(w) || /^(of|and|at|the|de|du|des|et|for)$/.test(w)));
    // a signature line can hold several parts: "Jian Chi, Project Coordinator | ICON Digital | 403-555-1234"
    const SIG_OK = l => l.split(/\s*[|•·,]\s*|\s+-\s+/).map(x => x.trim().replace(/^(o|e|w|t|m|c|f|p|tel|cell|mobile|phone|office|direct|fax|toll free|email|e-mail|web|website)\s?:\s*/i, '').replace(/\s+@/, '@')).every(SIG_PART);
    if (!rest.every(SIG_OK)) return '';
    const words = msg.split(' ').filter(w => /[\p{L}\p{N}]/u.test(w));
    if (words.length > 12) return '';
    if (/\?/.test(msg) || /\d/.test(msg)) return '';
    const low = (' ' + msg.toLowerCase().replace(/[’`]/g, "'").replace(/[^\p{L}' 👍🙏]/gu, ' ').replace(/\s+/g, ' ') + ' ')
      .replace(/\bhave an? (great|good|nice|wonderful|fantastic|awesome) (day|week|weekend|evening|night|one)\b/g, ' ');
    const RISK = new RegExp('\\b(' + "cancel\\w*|chang\\w*|reschedul\\w*|issues?|problems?|urgent|asap|not|no|can't|cant|cannot|won't|wont|don't|dont|didn't|isn't|aren't|delay\\w*|missing|wrong|broken|damaged?|late|confirm\\w*|booked|scheduled|done|complete\\w*|finish\\w*|installed|approv\\w*|yes|receiving|arriv\\w*|deliver\\w*|ship\\w*|tracking|attached|attach\\w*|photos?|pics?|pictures?|invoic\\w*|po|quote\\w*|pric\\w*|cost\\w*|pay\\w*|but|however|also|still|wait\\w*|hold|stop|please|need\\w*|when|where|what|how|why|which|who|if|instead|only|tomorrow|today|tonight|morning|afternoon|evening|week\\w*|weekend|next|later|soon|am|pm|monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun|january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec".replace('|yes|', (opt && opt.allowReceived) ? '|yes|' : '|yes|received|') + ')\\b', 'i');
    if (RISK.test(low)) return '';
    const ACK = /(\bthank(s| you)?\b|\bthx\b|\bty\b|\bok(ay)?\b|\bgot it\b|\bsounds good\b|\bperfect\b|\bgreat\b|\bwill do\b|\bnoted\b|\bcheers\b|\bappreciate(d)?( it)?\b|\bawesome\b|\bexcellent\b|\bwonderful\b|👍|🙏)/gi;
    if (!ACK.test(low)) return '';
    const FILL = new Set('so much very a lot again you all everyone everybody guys team sir man and for the that this hi hello hey thanks thank have good great nice day evening update info information heads up kindly many sounds perfect ok okay got it will do noted cheers appreciate appreciated awesome excellent wonderful ty thx you'.split(' '));
    const left = low.replace(ACK, ' ').split(' ').filter(Boolean).filter(w => !FILL.has(w));
    // what is left may only be a name (written with a Capital in the email), at most 2 words
    if (left.length > 2) return '';
    for (const w of left) { const orig = words.find(x => x.toLowerCase().replace(/[^\p{L}']/gu, '') === w); if (!orig || !/^[A-Z]/.test(orig)) return ''; }
    return 'short acknowledgement: "' + msg.slice(0, 60) + '"';
  } catch (e) { return ''; }
};
const S = v => (v == null ? '' : String(v)).trim();
const L = v => S(v).toLowerCase();
// 🔁 Nov 3: one row per message in 🔁 PROCESSED MESSAGES (tblBY5uiFLoDMsxtq). Returns '' = go on, or why this run is a duplicate.
const __claim = async (agent, key, note) => {
  try {
    const T = base.getTable('tblBY5uiFLoDMsxtq'), k = agent + ' | ' + String(key || '').trim();
    if (!String(key || '').trim()) return '';
    const mine = await T.createRecordAsync({fldDvmVpPi0NUxlS7: k, fldjEqafcLZWzFXK6: agent, fldcEAklRbl5kO9Al: String(note || '').slice(0, 200)});
    const q = await T.selectRecordsAsync({fields: ['fldDvmVpPi0NUxlS7', 'fld8QsVEcnyf3jLaa']});
    const n = r => Number(r.getCellValue('fld8QsVEcnyf3jLaa')) || 0;
    const same = q.records.filter(r => r.getCellValueAsString('fldDvmVpPi0NUxlS7') === k);
    if (!same.length) return '';
    const first = same.reduce((a, b) => (n(a) <= n(b) ? a : b));
    return first.id === mine ? '' : 'same email already handled by another run (#' + n(first) + ' in 🔁 PROCESSED MESSAGES)';
  } catch (e) { console.log('duplicate guard: ' + e); return ''; }
};
const API = 'https://public.missiveapp.com/v1';
const AGC = /@(americangraphiccontractors|canadiangraphiccontractors)\.com$/i;
const SKIP = /noreply|no-reply|donotreply|do-not-reply|mailer-daemon|postmaster|notifications?@|bounce|airtable|missiveapp/i;
const P = base.getTable('tblziZ2NmNH2m3HfJ');
const F = {title: 'fldX3JuLARQL4lEek', agc: 'fldun3cFC3XoZgKbq', status: 'fld8AMx5M1isDckxq', stores: 'fldXGVM8F7OIX0UFj', scope: 'fldWxbPDwPkTIGcS7',
  rel: 'fldI2FqnJthPPIgyP', created: 'fldR9kpVrDhs6bAai', date: 'fldA1kSKZSDYL7mpp', inst: 'fld2vCkGYGAFZg7vY',
  cupd: 'fldpQcNfffPYXQ8pm', iupd: 'fldUUS7gN0hPX9hiv'}; // CLIENT UPDATES / INSTALLER UPDATES (updates no longer go in PROJECT SCOPE)
const strip = h => S(h)
  .replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<blockquote[\s\S]*$/i, ' ')
  .replace(/<div[^>]*class="[^"]*(gmail_quote|missive_quote|yahoo_quoted|OutlookMessageHeader)[^"]*"[\s\S]*$/i, ' ')
  .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|tr|li|h\d|table)>/gi, '\n').replace(/<\/t[dh]>/gi, ' | ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&quot;/gi, '"').replace(/&#39;/gi, "'")
  .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n\n').trim();
const cutQuote = t => {
  const m = t.search(/\n\s*(-{5,}\s*Forwarded message|Begin forwarded message|This e-?mail (message )?(and any attachments )?(contains|is intended|may contain)|CONFIDENTIALITY|On\s.{5,200}?wrote:|Le\s.{5,200}?a écrit\s?:|-{2,}\s*Original Message|From:\s.+\n\s*(Sent|Date):|De\s?:\s.+\n\s*(Envoyé|Date)\s?:|_{10,})/i);
  return (m >= 0 ? t.slice(0, m) : t).split('\n').filter(l => !/^\s*>/.test(l)).join('\n').trim();
};
const when = ts => { try { return new Date(ts * 1000).toLocaleString('en-US', {timeZone: 'America/Edmonton', year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'}); } catch (e) { return new Date(ts * 1000).toISOString().slice(0, 16).replace('T', ' '); } };
const getJ = async path => { const r = await fetch(API + path, {headers: {'Authorization': 'Bearer ' + input.secret('MISSIVE_TOKEN')}}); if (!r.ok) throw new Error('Missive ' + path.split('?')[0] + ' ' + r.status); return r.json(); };

// ---- screenshots -> text (Google Cloud Vision, same as PARSE) ----
let VKEY = ''; try { VKEY = input.secret('GOOGLE_PLACES_KEY'); } catch (e) {}
let ocrOff = VKEY ? '' : 'no Google key', ocrDone = 0, ocrTried = 0;
const b64 = bytes => { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'; const out = []; let i = 0;
  for (; i + 2 < bytes.length; i += 3) { const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2]; out.push(A[n >> 18 & 63] + A[n >> 12 & 63] + A[n >> 6 & 63] + A[n & 63]); }
  if (i < bytes.length) { const n = (bytes[i] << 16) | ((bytes[i + 1] || 0) << 8); out.push(A[n >> 18 & 63] + A[n >> 12 & 63] + (i + 1 < bytes.length ? A[n >> 6 & 63] : '=') + '='); }
  return out.join(''); };
const isImg = f => /^image$/i.test(S(f.media_type)) || /^image\//i.test(S(f.content_type)) || /\.(png|jpe?g|gif|bmp|webp|tiff?)$/i.test(S(f.filename));
const ocr = async f => {
  const url = S(f && (f.url || f.download_url));
  if (!url || ocrOff || ocrTried >= 6 || !isImg(f) || /logo|signature|banner|facebook|linkedin|instagram|twitter|youtube/i.test(S(f.filename))) return '';
  if (f.size && (+f.size < 8000 || +f.size > 8000000)) return '';
  ocrTried++;
  try {
    const r0 = await fetch(url); if (!r0.ok) return '';
    const bytes = new Uint8Array(await r0.arrayBuffer());
    if (bytes.length < 8000 || bytes.length > 8000000) return '';
    const r = await fetch('https://vision.googleapis.com/v1/images:annotate', {method: 'POST', headers: {'Content-Type': 'application/json', 'X-goog-api-key': VKEY},
      body: JSON.stringify({requests: [{image: {content: b64(bytes)}, features: [{type: 'DOCUMENT_TEXT_DETECTION'}]}]})});
    const j = await r.json();
    if (!r.ok) { const rs = S(j && j.error && j.error.details && j.error.details[0] && j.error.details[0].reason); ocrOff = rs === 'BILLING_DISABLED' ? 'billing is not enabled on the Google Cloud project' : rs === 'SERVICE_DISABLED' ? 'Cloud Vision API is not enabled' : (S(j && j.error && j.error.message).slice(0, 80) || 'error ' + r.status); return ''; }
    const res = (j.responses || [])[0] || {};
    const txt = S(res.fullTextAnnotation && res.fullTextAnnotation.text).replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n');
    if (txt) ocrDone++;
    return txt.slice(0, 4000);
  } catch (e) { return ''; }
};

// 📋 NO STORE LIST YET (Dec 10 2026, Chris: Andrew / Godin "Corona Semi Perm Displays for QC", 30 pergolas across Montreal, AGC 19238):
// many units / locations asked for but NO store list or addresses yet = ONE PARSE estimate project, never MULTI PARSE.
// The router card says why. A 🔁 PROCESSED 'NOLIST|<conversation>' key (note 'pm=<PM>') lets 📝 THREAD UPDATES flag the PM
// to convert it to a master + rollout with MULTI PARSE once the client sends the store list in that thread.
const NL_MANY = /\b(\d{2,4}|several|multiple|many|all(?: of)? (?:our|the|their)|every)\s+(?:[\w-]+\s+){0,3}(stores?|locations?|sites?|units?|pergolas?|displays?|branches|restaurants|pharmacies|banners?|magasins|succursales)\b|\bacross\s+(?:the\s+)?(?:[A-Z][\w-]*|province|country|canada|region|city)|\b(province|nation|country|region|chain)[- ]wide\b|\broll-?\s?out\b/i;
const NL_CHECK = m => {
  const own = S((m && (m.body || m.preview)) || '').replace(/<blockquote[\s\S]*$/i, ' ').replace(/<div[^>]*class="[^"]*(gmail_quote|missive_quote|yahoo_quoted|OutlookMessageHeader)[^"]*"[\s\S]*$/i, ' ')
    .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|tr|li|h\d|table)>/gi, '\n').replace(/<\/t[dh]>/gi, ' | ').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&#39;/gi, "'").replace(/[ \t]+/g, ' ');
  const ADDR = /\b\d{1,6}[a-z]?,?\s+(?:[A-Za-zÀ-ÿ'.-]+\s+){0,4}(?:st|street|ave|avenue|rd|road|blvd|boul|boulevard|dr|drive|way|cres|crescent|hwy|highway|pkwy|parkway|lane|ln|ct|court|pl|place|trail|sq|square|rue|chemin|route|rte|circle|cir|terrace|gate)\b\.?|\b(?:rue|chemin|boul(?:evard)?|route)\s+[A-ZÀ-Ý][\wÀ-ÿ'.-]+/gi;
  const POST = /\b[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z]\s?\d[ABCEGHJ-NPRSTV-Z]\d\b|\b[A-Z]{2}\s+\d{5}(?:-\d{4})?\b/g;
  const STORE = /\b(?:store|str|shop|location|loc|site|branch|restaurant|pharmacy|magasin|succursale)\s*(?:no\.?|number|#)?\s*#?\s*(\d{2,5})\b|#\s?(\d{3,5})\b/gi;
  const files = ((m && m.attachments) || []).map(a => S(a && a.filename)).filter(Boolean);
  const addr = new Set((own.match(ADDR) || []).map(x => x.toLowerCase().replace(/\s+/g, ' ')));
  const post = new Set((own.match(POST) || []).map(x => x.toUpperCase().replace(/\s+/g, '')));
  const stores = new Set([...own.matchAll(STORE)].map(x => x[1] || x[2]).filter(n => !/^(1[5-9]\d{3}|2\d{4})$/.test(n)));
  const listFiles = files.filter(f => /\.(xlsx?|xlsm|csv|numbers|ods)$/i.test(f) || (/store|location|address|site|list|rollout|roll-out|magasin|succursale/i.test(f) && /\.pdf$/i.test(f)));
  const count = Math.max(addr.size, post.size, stores.size);
  return {many: NL_MANY.test(S(m && m.subject) + '\n' + own), count, listFiles, hasList: count >= 2 || listFiles.length > 0,
    why: [count >= 2 ? count + ' addresses / store numbers in the email' : '', listFiles.length ? 'list file ' + listFiles.join(', ') : ''].filter(Boolean).join(' + ')};
};
const out = {go: 'no', reason: '', conversationId: '', messageId: '', subject: '', fromName: '', fromEmail: '', whenLabel: '', emailText: '', context: '',
  records: '', family: '[]', notes: ''};

async function main() {
  let p = c.payload;
  if (typeof p === 'string') { try { p = JSON.parse(p); } catch (e) { p = {}; } }
  p = p || {};
  const pm = p.message || p.latest_message || {};
  const cid = S(p.conversation && p.conversation.id), mid = S(pm.id);
  if (!cid || !mid) { out.reason = 'webhook had no conversation/message id'; return; }
  if (AGC.test(L(pm.from_field && pm.from_field.address))) { out.reason = 'sent by AGC'; return; }
  const cj = await getJ('/conversations/' + encodeURIComponent(cid));
  const conv = (Array.isArray(cj.conversations) ? cj.conversations[0] : cj.conversations) || {};
  const mj = await getJ('/messages/' + encodeURIComponent(mid));
  const msg = Array.isArray(mj.messages) ? mj.messages[0] : mj.messages;
  if (!msg) { out.reason = 'message not found'; return; }
  if (msg.type && msg.type !== 'email') { out.reason = 'not an email'; return; }
  const from = msg.from_field || {}, email = L(from.address);
  if (!email || AGC.test(email) || SKIP.test(email)) { out.reason = 'sender skipped: ' + (email || 'none'); return; }
  if (/^(automatic reply|auto(matic)?[- ]?reply|out of (the )?office|ooo\b|away from|undeliverable|delivery status|read:)/i.test(S(msg.subject))) { out.reason = 'automatic reply'; return; }
  // 📋 STORE LIST ARRIVED (Dec 10 2026, Chris, Godin AGC 19238): 🔀 PARSE ROUTER made this ONE estimate project because the request had many
  // units but NO store list yet ('NOLIST|<conversation>' in 🔁 PROCESSED MESSAGES, note 'pm=<PM>'). When the client sends the store list in
  // this thread, the PM is flagged ONCE (🤖 ALFRED NOTES internal note, PM tagged) to convert it to a master + rollout with MULTI PARSE.
  // Nothing is changed automatically, and it never stops the update check below.
  try {
    const PT = base.getTable('tblBY5uiFLoDMsxtq');
    const pq = await PT.selectRecordsAsync({fields: ['fldDvmVpPi0NUxlS7', 'fldcEAklRbl5kO9Al']});
    const nlk = pq.records.find(r => S(r.getCellValue('fldDvmVpPi0NUxlS7')) === 'NOLIST|' + cid);
    if (nlk && !pq.records.some(r => S(r.getCellValue('fldDvmVpPi0NUxlS7')) === 'NOLIST DONE|' + cid)) {
      const nl = NL_CHECK(msg);
      const listy = /\b(stores?|locations?|addresses|list|sites|magasins|succursales)\b/i.test(S(msg.subject) + ' ' + strip(msg.body));
      if (nl.listFiles.length || nl.count >= 3 || (nl.count >= 2 && listy)) {
        const pmN = (S(nlk.getCellValue('fldcEAklRbl5kO9Al')).match(/pm=(Randy|Robert|Chris)/) || [])[1] || 'Chris';
        const agcN = ((S(conv.subject) + ' ' + S(msg.subject)).match(/\b(1[5-9]\d{3}|2\d{4})\b/) || [])[1] || '';
        if (!['17329', '17334', '19043', '19072'].includes(agcN)) {
          await PT.createRecordAsync({fldDvmVpPi0NUxlS7: 'NOLIST DONE|' + cid, fldjEqafcLZWzFXK6: 'PARSE ROUTER', fldcEAklRbl5kO9Al: ('flagged ' + pmN + ' · ' + nl.why).slice(0, 200)});
          await base.getTable('tblUoB6l1p7PE1EcY').createRecordAsync({fldV71mjvvjB5eegK: '📋 **Store list arrived' + (agcN ? ' for AGC ' + agcN : '') + '** (' + nl.why + ').\n' +
            'This was set up as ONE estimate project because the first request had no store list yet. If it is now a rollout, convert ' + (agcN ? 'AGC ' + agcN : 'it') + ' to a master + rollout with **MULTI PARSE**.\nNothing was changed automatically.',
            fld44x7vSfVFUTxVQ: cid, fld6xsu1TwJSXLEAx: [{name: pmN}], fldqKgUcQgkdWS39U: ('📋 Store list arrived · ' + S(msg.subject)).slice(0, 200), fldA4r24hA91uksrF: {name: '⏳ QUEUED'}});
          console.log('store list arrived: ' + pmN + ' flagged to convert with MULTI PARSE (' + nl.why + ')');
        }
      }
    }
  } catch (e) { console.log('store list check: ' + e); }

  // ---- the AGC project(s) this conversation is about (AGC # in the subject / conversation name) ----
  const subj = [S(conv.subject), S(conv.latest_message_subject), S(msg.subject)].join(' | ');
  const numsIn = t => [...new Set((S(t).match(/\b(1[5-9]\d{3}|2\d{4})\b/g) || []))];
  const nums = numsIn(subj);
  if (!nums.length) { out.reason = 'no AGC # in the subject'; return; }
  // v11: photo / file LINKS (Google Drive, Dropbox, OneDrive, WeTransfer...) in an email WITHOUT attachments -> the 📎 Email attachments automation
  // (its own guardrails decide: trusted sender, existing chain AGC wrote in). Emails WITH attachments already get there through the Missive rule.
  try {
    const ATT_HOOK = 'https://hooks.airtable.com/workflows/v1/genericWebhook/app7LeveIY3JoIqBp/wflbA3jKOTXKg027G/wtrdqO2Z8oYibSSe2';
    const own = S(msg.body).replace(/<blockquote[\s\S]*$/i, ' ').replace(/<div[^>]*class="[^"]*(gmail_quote|missive_quote|yahoo_quoted|OutlookMessageHeader)[^"]*"[\s\S]*$/i, ' ');
    if (!(msg.attachments || []).length && /(drive\.google\.com|docs\.google\.com\/(file|uc)|dropbox\.com|db\.tt\/|1drv\.ms|onedrive\.live\.com|sharepoint\.com|wetransfer\.com|we\.tl\/|photos\.app\.goo\.gl|photos\.google\.com|icloud\.com\/(photos|sharedalbum)|box\.com\/s\/)/i.test(own))
      await fetch(ATT_HOOK, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({conversation: {id: cid, subject: S(conv.subject)}, message: {id: mid, subject: S(msg.subject), from_field: msg.from_field, delivered_at: msg.delivered_at}})});
  } catch (e) { console.log('photo-link forward: ' + e); }
  const all = await P.selectRecordsAsync({fields: [F.title, F.agc, F.status, F.stores, F.rel, F.created, F.date, F.inst]});
  const byNum = new Map(all.records.map(r => [S(r.getCellValueAsString(F.agc)), r]));
  // v12 (Oct 30): the project = the AGC # in THIS email's own subject first (a Missive conversation name can be stale or merged).
  let found = numsIn(msg.subject).map(n => byNum.get(n)).filter(Boolean);
  if (!found.length) found = nums.map(n => byNum.get(n)).filter(Boolean);
  if (!found.length) { out.reason = 'AGC # ' + nums.join(', ') + ' not found in AGC PROJECTS'; return; }
  const isMaster = r => /\bmaster\b/i.test(r.getCellValueAsString(F.title)) || /MASTER/i.test(r.getCellValueAsString(F.status));
  // v12: master <-> sub-project comes ONLY from the TITLE: "19049 (19046) ..." or "18815 / 18590 / ..." = sub-project of master 19046 / 18590.
  //      The related-projects link is NOT used any more: it also links old / other projects of the same client
  //      (Corona 19075 was linked to the paid TBS Takedown master 18590, so its updates landed on 18590).
  const parentNum = r => { const m = S(r.getCellValueAsString(F.title)).match(/^\s*(\d{5})\s*(?:\(\s*(\d{5})\s*\)|\/\s*(\d{5})(?=\s|\/|$))/); const p = m ? (m[2] || m[3]) : ''; return p && p !== m[1] ? p : ''; };
  const subsOf = m => { const n = S(m.getCellValueAsString(F.agc)); return all.records.filter(r => r.id !== m.id && !isMaster(r) && parentNum(r) === n); };
  const primary = found.find(r => !isMaster(r)) || found[0]; // a sub-project in the subject beats its master
  const parent = byNum.get(parentNum(primary)) || null;
  // Nov 3: a PARENT that is not marked MASTER also counts (Corona 19075 has sub-project "19076 / 19075 ... Meadow Lake"):
  //   email in the 19075 thread about the Meadow Lake location -> the AI now sees 19076 too and puts it there, not on 19075.
  //   The family still comes ONLY from the titles ("<sub #> / <parent #>" or "<sub #> (<parent #>)").
  const openP = r => !!r && !/COMPLETE|INVOICE|PAID|NO CHARGE|CANCEL/i.test(r.getCellValueAsString(F.status));
  const master = isMaster(primary) ? primary : (parent && isMaster(parent) ? parent : (openP(parent) ? parent : (subsOf(primary).some(openP) ? primary : null)));
  // family = the master / parent + all its sub-projects (a sub-project in the subject also brings its master / parent).
  // A project that is not part of a rollout stays on its own: a 2nd AGC # in the subject never pulls in another project.
  const fam = master ? [master, ...subsOf(master)] : [primary];
  if (!fam.some(x => x.id === primary.id)) fam.push(primary);

  // 👥 CONTACT SYNC (Client Flow step 3, Dec 18 2026, desk 4.4 Archibald). Chris, Dec 18: a client sees the projects where they are the CLIENT
  // plus the ones they are copied on. Everyone on this email (From / To / CC) who is a contact in AGC CLIENTS (exact email match) is added to
  // the project's RELATED CLIENT CONTACT(s). Only adds, never removes. AGC addresses, no-reply senders and unknown addresses are ignored.
  // Hands-off projects (17329, 17334, 19043, 19072) are never touched. Never stops the update check below.
  // CONTACT_SYNC: 'preview' = real projects are NOT written, an AUTOMATION LOG row says who would be added; projects of the test client
  // (Test Testerson) are written so the step can be tested. 'live' = written on every project (only after Chris approves the preview).
  const CONTACT_SYNC = 'preview';
  try {
    const ADDR = x => L(x && x.address);
    const addrs = [...new Set([msg.from_field, ...(msg.to_fields || []), ...(msg.cc_fields || [])].map(ADDR).filter(e => e && !AGC.test(e) && !SKIP.test(e)))];
    const agcP = S(primary.getCellValueAsString(F.agc));
    if (addrs.length && !['17329', '17334', '19043', '19072'].includes(agcP)) {
      const cq = await base.getTable('tbluPxLbv2umXMK01').selectRecordsAsync({fields: ['fldpi1M74PzpRsBWW']});
      const hits = cq.records.filter(r => addrs.includes(L(r.getCellValueAsString('fldpi1M74PzpRsBWW'))));
      if (hits.length) {
        const pre = (await P.selectRecordsAsync({recordIds: [primary.id], fields: ['fldYIsVYN4DYeFKqD', 'flddK4Ts2WeaWQFdk']})).records[0];
        const rel = (pre.getCellValue('flddK4Ts2WeaWQFdk') || []).map(x => x.id);
        const have = new Set([...(pre.getCellValue('fldYIsVYN4DYeFKqD') || []).map(x => x.id), ...rel]);
        const add = hits.filter(r => !have.has(r.id));
        if (add.length) {
          const names = add.map(r => S(r.name) + ' <' + L(r.getCellValueAsString('fldpi1M74PzpRsBWW')) + '>').join(', ');
          const test = (pre.getCellValue('fldYIsVYN4DYeFKqD') || []).some(x => x.id === 'reckgKTMZzDhuCFKN');
          if (CONTACT_SYNC === 'live' || test) {
            await P.updateRecordAsync(primary.id, {flddK4Ts2WeaWQFdk: [...rel, ...add.map(r => r.id)].map(id => ({id}))});
            console.log('👥 contact sync: added ' + names + ' to AGC ' + agcP);
          } else {
            await base.getTable('tblIrCegmCNp8mhYx').createRecordAsync({fldak2xHg0HHBVipr: ('👥 CONTACT SYNC PREVIEW · AGC ' + agcP).slice(0, 200), fldHOYVSFY8l4NIUo: new Date().toISOString(),
              fld6wof3yHtZ1SFyr: [{id: primary.id}], fldOj2BW4bnSwkYTP: S(msg.subject).slice(0, 200),
              fldmTfoStG7Psvw2A: 'Would add to RELATED CLIENT CONTACT(s): ' + names + '. Preview only, nothing written (Client Flow step 3, desk 4.4).'});
            console.log('👥 contact sync preview: would add ' + names + ' to AGC ' + agcP);
          }
        }
      }
    }
  } catch (e) { console.log('contact sync: ' + e); }

  // the first request created the project: only emails AFTER the project was created are updates
  const delivered = Number(msg.delivered_at) || Number(pm.delivered_at) || Math.floor(Date.now() / 1000);
  const createdAt = Math.floor(new Date(S(primary.getCellValue(F.created)) || 0).getTime() / 1000);
  if (createdAt && delivered < createdAt + 60) { out.reason = 'email is older than the project (initial request)'; return; }

  out.whenLabel = when(delivered);
  const full = await P.selectRecordsAsync({recordIds: fam.map(r => r.id).slice(0, 100), fields: [F.title, F.agc, F.status, F.stores, F.scope, F.date, F.inst, F.cupd, F.iupd]});
  if (full.records.some(r => [F.scope, F.cupd, F.iupd].some(f => S(r.getCellValueAsString(f)).includes(' - ' + out.whenLabel)))) { out.reason = 'this email was already added as an UPDATE'; return; }
  // 🔁 Nov 3: DUPLICATE GUARD. The same email reached this automation twice within seconds (Nov 2, 10:22 PM: 19046 INSTALLER UPDATE 15 + 16).
  //    Every run claims the Missive message id in 🔁 PROCESSED MESSAGES; only the run with the lowest # carries on.
  { const __dup = await __claim('THREAD UPDATES', mid, S(msg.subject)); if (__dup) { out.reason = '🔁 ' + __dup; return; } }

  // ---- the email (quoted history removed) + screenshots as text + file names ----
  let text = cutQuote('\n' + (/<[a-z][\s\S]*>/i.test(S(msg.body)) ? strip(msg.body) : S(msg.body || msg.preview)));
  const files = msg.attachments || [];
  { const __why = __ackSkip(text, files, {}); if (__why) { out.reason = '💳 ' + __why + ', AI step skipped to save credits'; return; } }
  const shots = [], names = [];
  for (const f of files) { const t = await ocr(f); if (t) shots.push('[SCREENSHOT ' + (S(f.filename) || 'image') + ' - text read from the image:]\n' + t); else if (S(f.filename)) names.push(S(f.filename)); }
  if (shots.length) text += '\n\n' + shots.join('\n\n');
  if (names.length) text += '\n\n[FILES ATTACHED: ' + names.join(', ') + ']';
  if (!S(text)) { out.reason = 'empty email'; return; }
  out.emailText = text.slice(0, 15000);

  // ---- a little context: the 3 previous messages (short) ----
  try {
    const tj = await getJ('/conversations/' + encodeURIComponent(cid) + '/messages?limit=4');
    out.context = (tj.messages || []).filter(m => m.id !== mid).slice(0, 3).reverse()
      .map(m => '[' + when(Number(m.delivered_at) || 0) + '] ' + S(m.from_field && (m.from_field.name || m.from_field.address)) + ': ' + S(m.preview).slice(0, 300)).join('\n');
  } catch (e) { out.context = '(earlier messages not available)'; }

  // ---- the records the AI chooses from ----
  const rows = [];
  for (const r of full.records) {
    const role = master && r.id === master.id ? 'MASTER' : (master ? 'SUB-PROJECT of AGC ' + S(master.getCellValueAsString(F.agc)) : 'PROJECT');
    const sc = S(r.getCellValueAsString(F.scope));
    rows.push('AGC ' + S(r.getCellValueAsString(F.agc)) + ' | ' + role + ' | ' + S(r.getCellValueAsString(F.title)) +
      ' | stores: ' + ((r.getCellValue(F.stores) || []).map(s => s.name).join('; ') || '-') + ' | date: ' + (S(r.getCellValue(F.date)) || '-') +
      '\n  CURRENT SCOPE (end): ' + (sc.length > 1800 ? '…' + sc.slice(-1800) : sc || '(empty)').replace(/\n/g, '\n  ') +
      [[F.cupd, 'CLIENT UPDATES'], [F.iupd, 'INSTALLER UPDATES']].map(([f, n]) => { const u = S(r.getCellValueAsString(f));
        return u ? '\n  ' + n + ' SO FAR (end): ' + (u.length > 1200 ? '…' + u.slice(-1200) : u).replace(/\n/g, '\n  ') : ''; }).join(''));
  }
  // master first, then subs in AGC # order
  out.records = rows.join('\n\n').slice(0, 30000);
  out.family = JSON.stringify(full.records.map(r => ({id: r.id, agc: S(r.getCellValueAsString(F.agc)), master: !!(master && r.id === master.id), primary: r.id === primary.id,
    store: (r.getCellValue(F.stores) || []).map(s => s.name).join('; ')})));
  out.conversationId = cid; out.messageId = mid;
  out.subject = S(msg.subject || conv.subject);
  out.fromName = S(from.name); out.fromEmail = email;
  out.notes = 'AGC ' + fam.map(r => S(r.getCellValueAsString(F.agc))).join(', ') + (master ? ' (master + ' + (fam.length - 1) + ' sub-projects)' : '') +
    (ocrDone ? '; ' + ocrDone + ' screenshot(s) read' : (ocrOff && ocrTried ? '; screenshots NOT read (' + ocrOff + ')' : ''));
  out.go = 'yes';
}
try { await main(); } catch (e) { out.reason = 'error: ' + S(e && e.message || e); }
console.log(out.go === 'yes' ? 'GO: ' + out.subject + ' | ' + out.notes : 'SKIPPED: ' + out.reason);
for (const k of Object.keys(out)) output.set(k, out[k]);
