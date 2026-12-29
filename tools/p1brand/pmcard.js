// AGC PM card block v1.2 (Dec 23 2026, desk P1, relays recraUMdvZTZVQMz8 + reckYT02B58oXO0su). Agents: the decision (client / partner / can't tell) is made once per draft in the agent hook.
// The one place for the PM card that agents put at the bottom of PLAIN drafts sent as a PM (Ping Pong, Smart Reply, ...).
// Not a Missive signature: the agent writes the finished HTML into the draft, so the draft must be made with NO Missive
// signature and no typed name/title above it. Branded emails never use this block (they sign off inside the email).
// Title: the agent decides from Airtable who the draft goes to. TO address in AGC CLIENTS = Client Success Manager,
// everything else (installers, unknown, Mister Decals, AGC test addresses) = Partner Success Manager.
// No client list and no hidden code ever goes into the email: only the finished card.
// Paste this whole file into the agent script (like p1kit.js) and call agcPmCardHtml({...}).
// v1.3 (Dec 23, relay reckYT02B58oXO0su): the agent hook looks for our branding ONLY above the first quote (agcPmCardHead):
//   a branded email quoted below, at any depth, never blocks the card. Safety net in the hook: a plain PM draft is never
//   saved with no card and no signature; the PM's normal Missive signature goes in above the quote instead.
// v1.4 (Dec 23, Chris): a client card from a PM ends with the 'One Partner. Every Location.' agcflow banner (tilesHtml empty).
//   The 'Everything for your account' tiles belong to accounting. Installer cards keep MY PORTAL / UPLOAD PHOTOS / PROJECT FILES.

const AGC_PM_CARD_VERSION = 'pmcard v1.6'; // v1.6 (Dec 29, Chris yes): 'Email: projects@agcflow.com' line, Terms in gray. v1.5: 3D spinning logo agc-logo-spin-3d-sig.gif + 'Website: agcflow.com'

// v1.3: only what WE wrote, above the first quote ('On ... wrote:' header, missive_quote, gmail_quote or blockquote).
function agcPmCardHead(b) { b = String(b || ''); const i = b.search(/missive_quote|gmail_quote|<blockquote|\bOn [^<>]{0,90}\d{4}[^<>]{0,80}wrote:/i); return i >= 0 ? b.slice(0, i) : b; }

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
function agcPmCardHtml({name, phone, isClient, now, tilesHtml}) {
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
    + '<p style="margin:0;font-size:13px;color:#ffffff;line-height:1.6;"><strong style="color:#ffffff;">Email:</strong> <a href="mailto:projects@agcflow.com" style="color:#95c83e;font-weight:bold;text-decoration:none;">projects@agcflow.com</a><br><strong style="color:#ffffff;">Website:</strong> <a href="https://www.agcflow.com" style="color:#95c83e;font-weight:bold;text-decoration:none;">agcflow.com</a><br>' + phoneRow
    + '<a href="https://www.americangraphiccontractors.com/emailterms" style="color:#8a8a8a;text-decoration:none;">Terms &amp; Conditions</a></p>'
    + '</td></tr></table></td></tr>'
    + '<tr><td colspan="2" bgcolor="#000000" style="background-color:#000000;padding:0 28px 0 28px;line-height:1px;font-size:1px;"><div style="border-top:1px solid #4a4a4a;margin:0;padding:0;line-height:1px;font-size:1px;">&nbsp;</div></td></tr>'
    + (tilesHtml
      ? '<tr><td colspan="2" bgcolor="#000000" style="background-color:#000000;padding:14px 20px ' + (holiday ? '2px' : '18px') + ' 20px;' + (holiday ? '' : 'border-radius:0 0 12px 12px;') + '">' + tilesHtml + '</td></tr>'
      : '<tr><td colspan="2" bgcolor="#000000" style="background-color:#000000;padding:0;line-height:0;font-size:0;' + (holiday ? '' : 'border-radius:0 0 12px 12px;') + '"><a href="https://www.agcflow.com" target="_blank" style="display:block;line-height:0;"><img src="https://christo2345.github.io/agc-website/brand/email-signature-banner-agcflow.png" alt="One Partner. Every Location. agcflow.com" width="600" height="210" style="width:100% !important;max-width:600px !important;height:auto !important;display:block;border:0;' + (holiday ? '' : 'border-radius:0 0 12px 12px;') + '"></a></td></tr>')
    + (holiday ? '<tr><td colspan="2" bgcolor="#000000" style="background-color:#000000;padding:12px 28px 16px 28px;border-radius:0 0 12px 12px;font-family:Arial,sans-serif;font-size:11px;line-height:16px;color:#8a8a8a;"><em>Holiday hours: AGC will be closed December 24 to 28 and December 31 to January 3. We are open December 29 and 30. We appreciate your business and wish you and yours a happy and healthy holiday season.</em></td></tr>' : '')
    + '</tbody></table>';
}
// v1.1: puts the card right under the response: before the quoted email ('On ... wrote:' header + missive_quote / blockquote / gmail_quote), never after it.
function agcPmCardInsert(body, cardHtml) {
  const b = String(body || ''), trim = x => x.replace(/(\s|&nbsp;|<br\s*\/?>|<p>\s*<\/p>|<div>\s*(<br\s*\/?>)?\s*<\/div>)+$/i, '');
  const q = b.search(/<div[^>]*class="?[^">]*(missive_quote|gmail_quote)|<blockquote/i);
  if (q < 0) return trim(b) + cardHtml;
  const top = b.slice(0, q);
  const m = top.match(/(?:<div>\s*<br\s*\/?>\s*<\/div>\s*)*<div>\s*On [^<]{0,400}wrote:\s*<\/div>\s*$/i);
  const cut = m ? m.index : q;
  return trim(top.slice(0, cut)) + cardHtml + top.slice(cut) + b.slice(q);
}
