// 🦶 ONE FOOTER v1 (Barnaby 6.2, Dec 31 2026, relay recbyJlhoSCqGn8iW). Chris: "The footer needs to be the same on all branded emails."
// ONE shared block, the same in every script that makes branded emails, at the TOP next to the partner name guard. Change it everywhere or nowhere.
// Just before a draft is made, the footer of our black branded email becomes the approved one (missing: added). Plain emails, the quoted history and the text above the footer are never touched.
// Only an Unsubscribe line (marketing) stays under it. If it can't be done, the draft is still made and the DESK RELAY says so.
{ const __ofF = globalThis.fetch, __ofW = "font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif;";
const __ofLogo = '<tr><td align="center" style="padding:26px 24px 0 24px;"><a href="https://www.agcflow.com" target="_blank"><img src="https://christo2345.github.io/agc-website/email/agc-logo-spin-3d.gif" width="44" height="45" alt="AGC" style="display:block; width:44px; height:45px; border:0; margin:0 auto;"></a></td></tr>';
const __ofA = (u, t) => '<a href="' + u + '" target="_blank" style="color:#92C64B; text-decoration:underline;">' + t + '</a>';
const __ofIn = '<p style="margin:0 0 6px 0; font-size:22px; line-height:28px; font-weight:800; letter-spacing:-0.6px; color:#ffffff;">One Partner. <span style="color:#5e5e66;">Every Location<span style="color:#92C64B;">.</span></span></p>' +
  '<p class="fl" style="margin:0 0 18px 0; font-size:15px; line-height:24px;">' + __ofA('https://www.agcflow.com', 'agcflow.com') + '<br>' + __ofA('https://www.americangraphiccontractors.com/?terms', 'Terms &amp; Conditions') + '<br><span style="color:#8a8a92; text-decoration:none;">American Graphic Contractors LLC, 30 N Gould St Ste R, Sheridan, WY 82801, USA</span></p>';
const __ofCell = x => '<td align="center" style="padding:14px 24px 0 24px; ' + __ofW + '">' + __ofIn + x + '</td>';
const __agcOneFooter = body => {   // gives back the new body, null when there is nothing to do, or throws
  const html = String(body || ''), cut = html.search(/<blockquote\b|class="[^"]*(?:missive_quote|gmail_quote)/i), head = cut < 0 ? html : html.slice(0, cut), tail = cut < 0 ? '' : html.slice(cut);
  const f = head.match(/<table\b[^>]*>/i); if (!f || !/bgcolor="#000000"/i.test(f[0]) || !/92C64B/i.test(head)) return null;   // not one of our black branded emails
  let out; const i = head.lastIndexOf('Every Location'), a = i < 0 ? -1 : head.lastIndexOf('<td', i), z = i < 0 ? -1 : head.indexOf('</td>', i);
  if (i >= 0) {
    const cell = head.slice(a, z), rest = cell.replace(/^<td\b[^>]*>/i, '');
    if (a < 0 || z < 0 || cell.length > 5000 || /<table\b/i.test(cell) || !/One Partner\./.test(cell)) throw new Error('the footer looks different from all the known ones');
    const keep = (rest.match(/<p\b[^>]*>[\s\S]*?<\/p>/gi) || []).filter(p => /unsubscribe/i.test(p)).join('');
    const known = rest.replace(/<p\b[^>]*>[\s\S]*?<\/p>/gi, p => /One Partner\.|unsubscribe|agcflow\.com|americangraphiccontractors\.com|30 N Gould/i.test(p) ? '' : p).replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]*>|&nbsp;|\s/g, '');
    if (known) throw new Error('there is other text inside the footer: ' + known.slice(0, 60));
    const tr = head.lastIndexOf('<tr', a), logo = /spin-3d\.gif/.test(head.slice(Math.max(0, tr - 700), tr));
    let after = head.slice(z + 5); const q = after.match(/^\s*<\/tr>\s*<tr>\s*<td\b[^>]*border-top:1px solid #1a1b1e[^>]*>([\s\S]*?)<\/td>/i);   // the old extra line under the footer ('Questions? Just reply to this email.' and / or our address) goes
    if (q && !q[1].replace(/<[^>]*>|&nbsp;/g, ' ').replace(/Questions\? Just reply to this email\.?|American Graphic Contractors LLC,?|30 N Gould St Ste R,?|Sheridan,?|WY 82801,?|USA/gi, '').trim()) after = after.slice(q[0].length);
    out = head.slice(0, tr) + (logo ? '' : __ofLogo) + head.slice(tr, a) + __ofCell(keep) + after;
  } else {
    const e = [...head.matchAll(/<\/table>\s*<!--\[if mso\]><\/td><\/tr><\/table><!\[endif\]-->/gi)].pop(); if (!e) throw new Error('no footer, and no place found to add it');
    out = head.slice(0, e.index) + __ofLogo + '<tr>' + __ofCell('') + '</tr><tr><td height="8" style="height:8px; line-height:8px; font-size:0;">&nbsp;</td></tr>' + head.slice(e.index);
  }
  return out === head ? null : out + tail;
};
globalThis.__agcOneFooter = b => { try { return __agcOneFooter(b) || b; } catch (e) { console.log('one footer: ' + e.message); return b; } };   // for an email that leaves another way than the draft call
globalThis.fetch = async (u, o) => {
  try { if (/missiveapp\.com\/v1\/drafts\/?$/.test(String(u)) && o && /POST/i.test(String(o.method)) && typeof o.body === 'string') {
    const j = JSON.parse(o.body), l = j && (Array.isArray(j.drafts) ? j.drafts : [j.drafts]); let n = 0;
    for (const d of l) if (d && typeof d.body === 'string') {
      try { const b = __agcOneFooter(d.body); if (b) { d.body = b; n++; } }
      catch (e) { console.log('one footer: ' + e.message);
        try { await base.getTable('tblHmQpVuDCzyhi0T').createRecordAsync({fld5RRb61x9NIkqpo: 'ONE FOOTER could not fix the footer of a branded email: ' + e.message + '. Subject: ' + String(d.subject || '(reply in a thread)') + '. The draft was made anyway. Barnaby: look at it and teach the block.', fldrJ2jUR5YTWXIRS: {name: '6.2 BARNABY'}, fldFvaFBr1t5YN93r: {name: '🆕 NEW'}, fldRaGC4i4PgHwnqV: {name: '3 NORMAL'}}); } catch (e2) { console.log('one footer, relay: ' + e2.message); } } }
    if (n) { console.log('one footer: ' + n + ' footer(s) set to the approved one'); o = Object.assign({}, o, {body: JSON.stringify(j)}); } } } catch (e) { console.log('one footer: ' + (e && e.message || e)); }
  return __ofF(u, o);
};
}
// 🦶 end of ONE FOOTER v1
