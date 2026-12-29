// 🪪 PM CARD (P1, Dec 23 2026, Chris, DESK RELAY recraUMdvZTZVQMz8). One card per plain PM draft, put in by the agent as finished HTML
// (kit file tools/p1brand/pmcard.js, one place to change it). The draft is made WITHOUT the Missive signature (add_default_signature off),
// so there is one signature only. Title: TO address in AGC CLIENTS = Client Success Manager, everything else = Partner Success Manager.
// No client list goes into the email. Branded emails, accounting@ drafts, drafts not made as Randy or Robert and drafts that already
// carry the card above the quote are left alone. TEST-ONLY placement (Dec 23, Chris yes recyQttRgB5Hxt1Cq): sits just OUTSIDE the brand wrap so a plain 18341 test draft gets the card instead of the test branding; when Chris approves real drafts it moves under the brand wrap. Any error = the draft goes on exactly as today.
// AGC_PMCARD_TEST_ONLY: only test project 18341 / Chris's test address until Chris approves the preview.
const AGC_PMCARD_TEST_ONLY = true;
// AGC PM card block v1.0 (Dec 23 2026, desk P1, relay recraUMdvZTZVQMz8).
// The one place for the PM card that agents put at the bottom of PLAIN drafts sent as a PM (Ping Pong, Smart Reply, ...).
// Not a Missive signature: the agent writes the finished HTML into the draft, so the draft must be made with NO Missive
// signature and no typed name/title above it. Branded emails never use this block (they sign off inside the email).
// Title: the agent decides from Airtable who the draft goes to. TO address in AGC CLIENTS = Client Success Manager,
// everything else (installers, unknown, Mister Decals, AGC test addresses) = Partner Success Manager.
// No client list and no hidden code ever goes into the email: only the finished card.
// Paste this whole file into the agent script (like p1kit.js) and call agcPmCardHtml({...}).

const AGC_PM_CARD_VERSION = 'pmcard v1.0';

// true only when the TO address is a client email in AGC CLIENTS. clientEmails: Set of lower-case emails read from
// AGC CLIENTS by the agent (never written into the email). Mister Decals addresses are never clients here.
function agcPmCardIsClient(toEmail, clientEmails) {
  const e = String(toEmail || '').trim().toLowerCase();
  if (!e || /misterdecals/.test(e)) return false;
  return !!(clientEmails && clientEmails.has(e));
}

// reads AGC CLIENTS once and returns the Set of client emails (a field can hold several addresses).
async function agcPmCardClientEmails() {
  const T = base.getTable('tbluPxLbv2umXMK01');
  const q = await T.selectRecordsAsync({fields: ['fldpi1M74PzpRsBWW']});
  const s = new Set();
  for (const r of q.records) for (const e of (String(r.getCellValueAsString('fldpi1M74PzpRsBWW') || '').match(/[a-z0-9._%+'-]+@[a-z0-9.-]+\.[a-z]{2,}/gi) || [])) s.add(e.toLowerCase());
  return s;
}

function agcPmCardEsc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

// name: PM full name (e.g. "Randall Moffatt"); phone: PM direct phone as shown (e.g. "1 (917) 410-0970");
// isClient: from agcPmCardIsClient; now: Date (holiday line shows until Jan 3 2027, Mexico City time).
function agcPmCardHtml({name, phone, isClient, now}) {
  const title = isClient ? 'Client Success Manager' : 'Partner Success Manager';
  const tel = String(phone || '').replace(/[^0-9+]/g, '');
  const d = now || new Date();
  const holiday = d.getTime() < Date.parse('2027-01-04T06:00:00Z'); // after Jan 3, 2027 (Mexico City) the line goes away by itself
  const phoneRow = tel
    ? '<strong style="color:#ffffff;">Direct:</strong> <a href="tel:' + tel + '" style="color:#95c83e;font-weight:bold;text-decoration:none;">' + agcPmCardEsc(phone) + '</a><br>'
    : '<strong style="color:#ffffff;">Direct:</strong> <span style="color:#95c83e;font-weight:bold;">By Request</span><br>';
  return '<!--agc-pm-card ' + AGC_PM_CARD_VERSION + '-->'
    + '<div>&nbsp;</div><div>&nbsp;</div>'
    + '<table cellpadding="0" cellspacing="0" border="0" width="600" bgcolor="#000000" style="width:100%;max-width:600px;background:#000000;background-color:#000000;border-radius:12px;border-collapse:separate;font-family:Arial,sans-serif;"><tbody>'
    + '<tr><td bgcolor="#000000" style="background-color:#000000;padding:22px 20px 16px 28px;vertical-align:middle;width:88px;border-radius:12px 0 0 0;"><img src="https://christo2345.github.io/agc-website/brand/agc-logo-spin-3d-sig.gif" alt="AGC" width="88" height="88" style="width:88px;height:88px;display:block;border:0;"></td>'
    + '<td bgcolor="#000000" style="background-color:#000000;padding:20px 18px 14px 20px;word-break:break-word;vertical-align:middle;border-radius:0 12px 0 0;"><table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;"><tr><td style="border-left:1px solid #3a3a3a;padding-left:20px;">'
    + '<p style="margin:0;font-size:18px;font-weight:bold;color:#ffffff;line-height:1.4;">' + agcPmCardEsc(name) + '</p>'
    + '<p style="margin:0 0 6px 0;font-size:13px;color:#bdbdbd;line-height:1.4;">' + title + '</p>'
    + '<p style="margin:0;font-size:13px;color:#ffffff;line-height:1.6;"><strong style="color:#ffffff;">Website:</strong> <a href="https://www.agcflow.com" style="color:#95c83e;font-weight:bold;text-decoration:none;">agcflow.com</a><br>' + phoneRow
    + '<a href="https://www.americangraphiccontractors.com/emailterms" style="color:#95c83e;font-weight:bold;text-decoration:none;">Terms &amp; Conditions</a></p>'
    + '</td></tr></table></td></tr>'
    + '<tr><td colspan="2" bgcolor="#000000" style="background-color:#000000;padding:0 28px 0 28px;line-height:1px;font-size:1px;"><div style="border-top:1px solid #4a4a4a;margin:0;padding:0;line-height:1px;font-size:1px;">&nbsp;</div></td></tr>'
    + '<tr><td colspan="2" bgcolor="#000000" style="background-color:#000000;padding:0;line-height:0;font-size:0;' + (holiday ? '' : 'border-radius:0 0 12px 12px;') + '"><a href="https://www.agcflow.com" target="_blank" style="display:block;line-height:0;"><img src="https://christo2345.github.io/agc-website/brand/email-signature-banner-agcflow.png" alt="One Partner. Every Location. agcflow.com" width="600" height="210" style="width:100% !important;max-width:600px !important;height:auto !important;display:block;border:0;' + (holiday ? '' : 'border-radius:0 0 12px 12px;') + '"></a></td></tr>'
    + (holiday ? '<tr><td colspan="2" bgcolor="#000000" style="background-color:#000000;padding:12px 28px 16px 28px;border-radius:0 0 12px 12px;font-family:Arial,sans-serif;font-size:11px;line-height:16px;color:#8a8a8a;"><em>Holiday hours: AGC will be closed December 24 to 28 and December 31 to January 3. We are open December 29 and 30. We appreciate your business and wish you and yours a happy and healthy holiday season.</em></td></tr>' : '')
    + '</tbody></table>';
}
{ const __pcF = globalThis.fetch; const __pcS = v => (v == null ? '' : String(v)).trim(); let __pcTeam = null, __pcCli = null;
  const __pcTok = n => { try { return __pcS(input.secret(n)); } catch (e) { return ''; } };
  globalThis.fetch = async (u, o) => {
    try { if (/missiveapp\.com\/v1\/drafts\/?$/.test(String(u)) && o && /POST/i.test(String(o.method)) && typeof o.body === 'string') {
      const j = JSON.parse(o.body), d = j && j.drafts;
      if (d && !Array.isArray(d) && !d.send && typeof d.body === 'string' && !/^\s*<!doctype/i.test(d.body) && !/agc-email-hero|class="outer"/i.test(d.body)) {
        const head = d.body.split(/missive_quote|<blockquote/i)[0];
        const fa = __pcS(d.from_field && d.from_field.address).toLowerCase();
        const to = (d.to_fields || []).map(x => __pcS(x && x.address).toLowerCase()).filter(Boolean);
        const test = /\b18341\b/.test(__pcS(d.subject) + ' ' + __pcS(d.conversation_subject) + ' ' + d.body) || to.includes('misterdecals@gmail.com');
        const auth = __pcS(o.headers && (o.headers.Authorization || o.headers.authorization));
        const tR = __pcTok('MISSIVE_TOKEN_RANDY'), tB = __pcTok('MISSIVE_TOKEN_ROBERT');
        let k = auth && tR && auth.includes(tR) ? 'randy' : auth && tB && auth.includes(tB) ? 'robert' : '';
        if (!k && test) k = 'randy';   // test project 18341 has no PM: the preview is made as Randy
        if (k && !/agc-mark-inverse|agc-logo-spin-3d-sig/i.test(head) && !/^accounting@/.test(fa) && (!AGC_PMCARD_TEST_ONLY || test)) {
          if (!__pcTeam) { __pcTeam = {}; const q = await base.getTable('tblJgtBhj1HMe6ynw').selectRecordsAsync({fields: ['fld7rNEsbv0Q6dj0y', 'fldYguDQLLoipFvt3']});
            for (const r of q.records) { const n = __pcS(r.getCellValueAsString('fld7rNEsbv0Q6dj0y')), ph = __pcS(r.getCellValueAsString('fldYguDQLLoipFvt3'));
              if (/^rand/i.test(n) && !__pcTeam.randy) __pcTeam.randy = {name: n, phone: ph}; if (/^robert/i.test(n) && !__pcTeam.robert) __pcTeam.robert = {name: n, phone: ph}; } }
          const pm = __pcTeam[k];
          if (pm && pm.name) {
            if (!__pcCli) __pcCli = await agcPmCardClientEmails();
            const isClient = test ? __pcCli.has(__pcS(to[0])) : agcPmCardIsClient(to[0], __pcCli);   // test: the test address counts as a client when it is in AGC CLIENTS
            d.body = d.body.replace(/(\s|<br\s*\/?>|<p>\s*<\/p>|<div>\s*(<br\s*\/?>)?\s*<\/div>)+$/i, '') + agcPmCardHtml({name: pm.name, phone: pm.phone, isClient});
            d.add_default_signature = false; o = Object.assign({}, o, {body: JSON.stringify(j)});
            globalThis.__agcPmCardResult = 'PM card: ' + pm.name + ', ' + (isClient ? 'Client' : 'Partner') + ' Success Manager';
            console.log('🪪 ' + globalThis.__agcPmCardResult); } } } } } catch (e) { console.log('pm card skipped: ' + (e && e.message || e)); }
    return __pcF(u, o); }; }
// 🪪 end PM CARD
