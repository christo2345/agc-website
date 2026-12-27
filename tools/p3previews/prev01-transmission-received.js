// DESK P3 one-off (Dec 27 2026, relay recHzcBrD1QB2VkhD, Chris: each of the 20 emails one by one with its phone header): PREVIEW 1 of 20 (v2, with the kit footer fix),
// 'Transmission received' = the PARSE QUICK REPLY (new job received), built from the LIVE PARSE step (wfltf7As9x3GOkt6y) with the header switched
// the kit v5.5 way (870e616): wide header above 760 px, phone header below, status pill hidden on phones, headline under the picture gone.
// Test project 18341, test inbox only, assigned to Chris, never sent. Nothing live changes.
function phoneHero(html) {
  const SRC = 'https://christo2345.github.io/agc-website/email/agc-hero-1-transmission-received', ALT = 'Transmission received. Your project is on our radar.';
  const D = 'overflow:hidden; max-height:none; max-height:max(0px, calc((100vw - 760px) * 9999));', PH = 'max-height:0; max-height:max(0px, calc((760px - 100vw) * 9999)); overflow:hidden; mso-hide:all;', AL = ' font-family:Arial, Helvetica, sans-serif; font-size:22px; line-height:30px; font-weight:800; color:#ffffff;';
  let t = String(html).replace(/<a [^>]*>(<img [^>]*agc-email-hero[^>]*>)<\/a>/g, '$1');
  const hi = t.indexOf('agc-email-hero.jpg'), s0 = t.lastIndexOf('<img src="', hi), s1 = t.indexOf('>', hi); if (hi < 0 || s0 < 0 || s1 < 0) throw new Error('template changed (hero)');
  const wide = '<img src="' + SRC + '.gif" width="1098" alt="' + ALT + '" style="display:block; width:100%; max-width:1098px; height:auto; border:0; border-radius:23px 23px 0 0;' + AL + '">';
  t = t.slice(0, s0) + '<div style="' + D + '">' + wide + '</div><!--[if !mso]><!--><div style="' + PH + '"><img src="' + SRC + '-phone.gif" width="780" alt="' + ALT + '" style="display:block; width:100%; height:auto; border:0; border-radius:23px 23px 0 0;' + AL + '"></div><!--<![endif]-->' + t.slice(s1 + 1);
  const n0 = t.length;
  t = t.replace(/<table role="presentation" align="right" class="hide-m" cellpadding="0" cellspacing="0" border="0" style="margin-top:6px;"><tr><td (style="padding:9px 16px;[^"]*")>([\s\S]*?)<\/td><\/tr><\/table>/, (m, st, inner) => '<table role="presentation" align="right" class="hide-m" cellpadding="0" cellspacing="0" border="0" style="margin-top:6px;"><tr><td style="padding:0;"><div style="' + D + '"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td ' + st + '>' + inner + '</td></tr></table></div></td></tr></table>');
  if (t.length === n0) throw new Error('template changed (pill)');
  const h0 = t.indexOf('<tr><td class="px" style="padding:44px 6% 0 6%;'), hs = t.indexOf('class="hero-h"', h0), h1e = t.indexOf('</td></tr>', t.indexOf('in our system.', hs));
  if (h0 < 0 || hs < 0 || h1e < 0 || hs - h0 > 200) throw new Error('template changed (h1)');
  t = t.slice(0, h0) + t.slice(h1e + 10).replace('<tr><td class="px" style="padding:24px 6% 0 6%; mso-padding-alt:24px 48px 0 48px;"><p class="pl"', '<tr><td class="px" style="padding:40px 6% 0 6%; mso-padding-alt:40px 48px 0 48px;"><p class="pl"');
  if (/class="hero-h"/.test(t)) throw new Error('headline still there');
  // v2 (Chris, Dec 27 'I want to see the fixes', relay reciBklJzP9eXFwow): the shared kit's footer: logo links and the site line go to agcflow.com,
  // Terms link as in the kit, company address line under it (same as P1_TPL in tools/p1brand/p1kit.js).
  const LOGO = '<a href="https://www.americangraphiccontractors.com" target="_blank"><img src="https://static.wixstatic.com/media/5dd3dc_40827cf919964c68927194f4c4de0976~mv2.png"';
  const nL = t.split(LOGO).length - 1; if (nL < 2) throw new Error('template changed (logos ' + nL + ')');
  t = t.split(LOGO).join('<a href="https://www.agcflow.com" target="_blank"><img src="https://static.wixstatic.com/media/5dd3dc_40827cf919964c68927194f4c4de0976~mv2.png"');
  const SITE = '<a href="https://www.americangraphiccontractors.com" target="_blank" style="color:#c0c0c0; text-decoration:underline;">americangraphiccontractors.com</a>';
  if (t.split(SITE).length !== 2) throw new Error('template changed (site line)');
  t = t.replace(SITE, '<a href="https://www.agcflow.com" target="_blank" style="color:#c0c0c0; text-decoration:underline;">agcflow.com</a>');
  const TERMS = 'Terms &amp; Conditions</a></p>';
  if (t.split(TERMS).length !== 2) throw new Error('template changed (terms)');
  t = t.replace(TERMS, 'Terms &amp; Conditions</a><br><span style="color:#8a8a92; text-decoration:none;">American Graphic Contractors LLC, 30 N Gould St Ste R, Sheridan, WY 82801, USA</span></p>');
  return t;
}
// 🚫 NO EMOJIS IN CLIENT / PARTNER EMAILS (Chris, Dec 11 2026, desk 4.2 EMOJI SWEEP): emojis were a workaround before the branded rebrand.
// Every Missive DRAFT this script makes (subject + body) leaves with no emoji: a run of 2+ lines that start with an emoji (steps, asks)
// becomes plain '• ' bullets, any other emoji is removed. AGC's own icons (<img>) and internal Missive notes (/posts) are not touched.
{ const __neF = globalThis.fetch;
  const __neS = '(?:[#*0-9]\\uFE0F?\\u20E3|(?:(?![\\u00a9\\u00ae\\u2122])\\p{Extended_Pictographic}|\\p{Regional_Indicator}{1,2})(?:\\uFE0F|\\p{Emoji_Modifier})*(?:\\u200D(?:\\p{Extended_Pictographic})(?:\\uFE0F|\\p{Emoji_Modifier})*)*)';
  const __neG = new RegExp(__neS, 'gu'), __neL = new RegExp('^((?:\\s|&nbsp;)*)(?:' + __neS + '(?:\\s|&nbsp;)*)+', 'u');
  const __neEnt = s => String(s).replace(/&#x([0-9a-f]+);|&#(\d+);/gi, (m, h, d) => { const cp = parseInt(h || d, h ? 16 : 10); const ch = cp > 0 && cp < 0x110000 ? String.fromCodePoint(cp) : ''; return new RegExp(__neS, 'u').test(ch) || /[️‍⃣]/.test(ch) ? ch : m; });
  const __neIn = s => s.replace(new RegExp('[ \\t]*' + __neS + '[ \\t]*', 'gu'), m => /^[ \t]/.test(m) && /[ \t]$/.test(m) ? ' ' : '').replace(/[️‍]/g, '');
  const __neLines = (segs, isText, gapBreaks, setLead) => { // leading-emoji lines: a run of 2+ (no blank line between) becomes bullets
    const lead = segs.map((s, i) => isText(i) && __neL.test(s));
    const near = (i, dir) => { for (let k = i + dir; k >= 0 && k < segs.length; k += dir) { if (gapBreaks(k)) return -1; if (isText(k) && segs[k].replace(/(\s|&nbsp;)+/g, '')) return k; } return -1; };
    for (let i = 0; i < segs.length; i++) {
      if (!lead[i]) continue;
      const p = near(i, -1), n = near(i, 1);
      segs[i] = setLead(i, (p >= 0 && lead[p]) || (n >= 0 && lead[n]));
    }
  };
  const __neBlk = /^(p|div|li|td|th|tr|h[1-6]|br|table|ul|ol|blockquote|section|body|center)$/i;
  const __neHtml = h => {
    const segs = __neEnt(h).split(/(<[^>]*>)/);
    const isTag = i => i % 2 === 1, has = i => !!segs[i].replace(/(\s|&nbsp;)+/g, '');
    // each line = the first text after a block tag; its block = the nearest opening block tag before it
    const lines = []; let lastText = -1;
    for (let i = 0; i < segs.length; i += 2) {
      if (!has(i)) continue;
      let blk = '', gap = false, newBlock = lastText < 0;
      for (let k = i - 1; k > lastText; k -= 2) { const m = /^<\s*(\/?)\s*([a-z0-9]+)/i.exec(segs[k]); if (!m || !__neBlk.test(m[2])) continue; newBlock = true; if (/^br$/i.test(m[2])) gap = true; if (!blk && !m[1] && !/^br$/i.test(m[2])) blk = m[2].toLowerCase(); }
      if (newBlock) lines.push({i, blk: blk || 'div', gap, lead: __neL.test(segs[i])});
      lastText = i;
    }
    lines.forEach((L, n) => { if (!L.lead) return;
      const P = lines[n - 1], N = lines[n + 1];
      const run = (P && P.lead && !L.gap && P.blk === L.blk) || (N && N.lead && !N.gap && N.blk === L.blk);
      let more = /[\p{L}\p{N}]/u.test(segs[L.i].replace(__neL, ''));
      for (let k = L.i + 1; !more && k < segs.length; k++) { if (k % 2) { const m = /^<\s*\/?\s*([a-z0-9]+)/i.exec(segs[k]); if (m && __neBlk.test(m[1])) break; } else if (has(k)) more = true; }
      const bullet = run && more && !/^(li|h[1-6])$/.test(L.blk);
      segs[L.i] = segs[L.i].replace(__neL, (m, sp) => sp + (bullet ? '• ' : '')); });
    return segs.map((s, i) => isTag(i) ? s.replace(/(alt|title)="([^"]*)"/gi, (m, a, v) => a + '="' + __neIn(v).trim() + '"') : __neIn(s)).join('');
  };
  const __neText = t => { const segs = String(t).split('\n'); __neLines(segs, () => true, k => !segs[k].trim(), (i, run) => segs[i].replace(__neL, (m, sp) => sp + (run ? '• ' : ''))); return segs.map(__neIn).join('\n'); };
  const __neClean = s => s == null ? s : /<[a-z][\s\S]*>/i.test(String(s)) ? __neHtml(String(s)) : __neText(String(s));
  const __neSubj = s => s == null ? s : __neIn(__neEnt(String(s))).replace(/\s{2,}/g, ' ').trim();
  globalThis.__noEmoji = {clean: __neClean, subject: __neSubj};
  globalThis.fetch = (u, o) => { try { if (/missiveapp\.com\/v1\/drafts/.test(String(u)) && o && typeof o.body === 'string' && /^post$/i.test(String(o.method || ''))) { const j = JSON.parse(o.body);
    const ds = j && j.drafts; for (const d of (Array.isArray(ds) ? ds : ds ? [ds] : [])) { if (d.subject != null) d.subject = __neSubj(d.subject); if (d.conversation_subject != null) d.conversation_subject = __neSubj(d.conversation_subject); if (d.body != null) d.body = __neClean(d.body); }
    o = Object.assign({}, o, {body: JSON.stringify(j)}); } } catch (e) { console.log('no-emoji filter: ' + e); } return __neF(u, o); };
}
// 🏷️ SENDER NAME RULE (Dec 8 2026, Chris): every Missive email from projects@ shows "Team AGC", every one from accounting@ shows "AGC Accounting".
// Any other AGC address keeps its own name unless it is blank or says "American Graphic Contractors", which becomes Team AGC. Runs closest to Missive, so it has the last word.
{ const __agcNF = globalThis.fetch; globalThis.fetch = (u, o) => { try { if (/missiveapp\.com\/v1\/(drafts|messages)\/?$/.test(String(u)) && o && /POST/i.test(String(o.method)) && typeof o.body === 'string') {
  const j = JSON.parse(o.body), d = j && (j.drafts || j.messages), a = String(d && d.from_field && d.from_field.address || '').toLowerCase(), n = String(d && d.from_field && d.from_field.name || '');
  const want = /^accounting@/.test(a) ? 'AGC Accounting' : (/^projects@/.test(a) || !n.trim() || /american graphic contractors|canadian graphic contractors/i.test(n)) ? 'Team AGC' : n;
  if (d && /@(americangraphiccontractors|canadiangraphiccontractors)\.com$/.test(a) && n !== want) { d.from_field = Object.assign({}, d.from_field, {name: want}); o = Object.assign({}, o, {body: JSON.stringify(j)}); } } } catch (e) {}
  return __agcNF(u, o); }; }
// 🚀 QUICK REPLY (Platform Rebrand step 1, Chris, Dec 10 2026, desk 4.2): the client acknowledgement draft ("we got your email, it is in
//    the system, here is your AGC number") as a branded HTML email in the full space voice of the Partner Welcome email: 'Transmission
//    received, first name.' / 'Your request has landed in our system.', a MISSION NUMBER box (AGC # large in AGC green, project, store(s) or
//    locations, target date), quick questions (only when there are some), a 3-2-1 countdown FLIGHT PLAN (same circles as 'Three steps to
//    liftoff'), 'Need ground control?' with the PM's first name + Google Voice number. A reply in the client's thread from projects@ as
//    'Team AGC'; the PM signature is added by Missive only (none in the body). No dashes, no pricing, no 'Thanks'. Still a DRAFT the PM
//    reviews and sends; qrKit() takes plain data so it can be sent automatically later. Same block in PARSE and MULTI PARSE: change both.
//    Dec 10 feedback (Chris): no black preheader square; the mission line is 'AGC # - title' in white on one line (the 'Mission number' label
//    is the only green); the quick questions card only when something is REALLY missing (qrNeeded drops questions the email, this project
//    or past projects for the same client / store already answer); NO PM signature on this email ('Need ground control?' is the sign-off).
//    DYNAMIC (Chris, Dec 10): reads the client's latest email (o.convId + o.auth): 'Your questions' card answers what they asked (qrAsks / qrAnswer);
//    flight plan wording fits the request (locations known or not, pricing asked or not). Never a price, never a promise we can't keep.
//    MULTI (Robert, Dec 10): location numbers small + muted grey under the big mission number, with a 'reference only' line.
//    QR_PORTAL_BTN = false: no portal button (client portal freeze until Client Flow launches); true = OPEN MY PORTAL button, no wider
//    than the PM signature, to the client contact's own CLIENT PORTAL URL.
//    QR_TEST_ONLY = false: LIVE for all clients (Chris approved, Dec 10 2026). QR_PORTAL_ON = projects that show the portal button early (TEST 18341).
//    QR_PREVIEW = 'yes' (desk Alfred only, always '' when published): a preview draft for TEST project 18341 to Chris's test inbox.
const QR_TEST_ONLY = false;
const QR_TEST = ['recwv4ziXavleulJo'];
const QR_PREVIEW = '';
const QR_PORTAL_BTN = false;
const QR_PORTAL_ON = ['recwv4ziXavleulJo'];
const QR_SIG_W = 600;
const QR_TPL = "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#000000\" style=\"background:#000000;\"><tr><td align=\"center\" class=\"outer\" style=\"padding:28px 8px 40px 8px; mso-padding-alt:28px 12px 40px 12px;\"><!--[if mso]><table role=\"presentation\" width=\"800\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" align=\"center\"><tr><td><![endif]--><table role=\"presentation\" class=\"container\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"width:100%; max-width:1100px;\"><tr><td style=\"padding:0 0 32px 0;\"><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#0b0c0e\" style=\"background:#0b0c0e; border:1px solid #232428; border-radius:16px;\"><tr><td class=\"px\" style=\"padding:16px 3% 16px 3%; mso-padding-alt:16px 24px 16px 24px;\"><table role=\"presentation\" align=\"left\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\"><tr><td valign=\"middle\" style=\"padding-right:14px;\"><a href=\"https://www.americangraphiccontractors.com\" target=\"_blank\"><img src=\"https://static.wixstatic.com/media/5dd3dc_40827cf919964c68927194f4c4de0976~mv2.png\" width=\"47\" height=\"48\" alt=\"AGC\" style=\"display:block; width:47px; height:48px; border:0;\"></a></td></tr></table><table role=\"presentation\" align=\"right\" class=\"hide-m\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"margin-top:6px;\"><tr><td style=\"padding:9px 16px; border:1px solid #2e2f34; border-radius:999px; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif; font-size:13px; font-weight:800; letter-spacing:2px; color:#ffffff; text-transform:uppercase;\"><span style=\"color:#92C64B;\">&#9679;</span>&nbsp; Transmission Received</td></tr></table></td></tr></table></td></tr><tr><td><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#0b0c0e\" style=\"background:#0b0c0e; border:1px solid #232428; border-radius:24px;\"><tr><td style=\"padding:0; font-size:0; line-height:0;\"><img src=\"https://static.wixstatic.com/media/5dd3dc_c86d6b5a832249218ace169d3f63db36~mv2.png/v1/fill/w_1200,h_400,al_c,q_85,enc_jpg/agc-email-hero.jpg\" width=\"100%\" alt=\"AGC, one partner for every location\" style=\"display:block; width:100%; max-width:1098px; height:auto; border:0; border-radius:23px 23px 0 0;\"></td></tr><tr><td class=\"px\" style=\"padding:44px 6% 0 6%; mso-padding-alt:44px 48px 0 48px;\"><h1 class=\"hero-h\" style=\"margin:0; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif; font-size:36px; line-height:42px; font-weight:800; letter-spacing:-1.2px; color:#ffffff;\">Transmission received, {{CONTACT}}<span style=\"color:#92C64B;\">.</span></h1><h1 class=\"hero-h\" style=\"margin:4px 0 0 0; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif; font-size:36px; line-height:44px; font-weight:800; letter-spacing:-1.2px; color:#5e5e66;\">Your request has landed <span style=\"white-space:nowrap;\">in our system.</span></h1></td></tr><tr><td class=\"px\" style=\"padding:24px 6% 0 6%; mso-padding-alt:24px 48px 0 48px;\"><p class=\"pl\" style=\"margin:0; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif; font-size:18px; line-height:28px; color:#c0c0c0;\">{{INTRO}}</p></td></tr><tr><td class=\"px\" style=\"padding:28px 6% 0 6%; mso-padding-alt:28px 48px 0 48px;\"><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#000000\" style=\"background:#000000; border:1px solid #2e2f34; border-radius:18px;\"><tr><td style=\"padding:22px 24px 24px 24px; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif;\"><p style=\"margin:0 0 10px 0; font-size:13px; font-weight:800; letter-spacing:2.5px; text-transform:uppercase; color:#92C64B;\">&#9679;&nbsp; Mission number</p><p class=\"pj\" style=\"margin:0; font-size:30px; line-height:38px; font-weight:800; letter-spacing:-0.8px; color:#ffffff;\">{{MISSION}}</p>{{DETAILS}}</td></tr></table></td></tr><tr><td class=\"px\" align=\"center\" style=\"padding:28px 6% 40px 6%; mso-padding-alt:28px 48px 40px 48px;\">{{CTA}}</td></tr></table></td></tr><tr><td height=\"14\" style=\"height:14px; line-height:14px; font-size:0;\">&nbsp;</td></tr>{{QUESTIONS}}<tr><td><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#0b0c0e\" style=\"background:#0b0c0e; border:1px solid #232428; border-radius:24px;\"><tr><td class=\"px\" style=\"padding:40px 6% 40px 6%; mso-padding-alt:40px 48px 40px 48px;\"><h2 class=\"sec-h\" style=\"margin:0; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif; font-size:28px; line-height:34px; font-weight:800; letter-spacing:-0.8px; color:#ffffff;\">Flight plan.</h2>{{NEXT}}</td></tr></table></td></tr><tr><td height=\"14\" style=\"height:14px; line-height:14px; font-size:0;\">&nbsp;</td></tr><tr><td><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#0b0c0e\" style=\"background:#0b0c0e; border:1px solid #232428; border-radius:24px;\"><tr><td class=\"px\" style=\"padding:40px 6% 42px 6%; mso-padding-alt:40px 48px 42px 48px;\"><h2 class=\"sec-h\" style=\"margin:0 0 14px 0; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif; font-size:28px; line-height:34px; font-weight:800; letter-spacing:-0.8px; color:#ffffff;\">Need ground control?</h2><p class=\"p\" style=\"margin:0; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif; font-size:17px; line-height:26px; color:#c0c0c0;\">{{GCLINE}}</p></td></tr></table></td></tr><tr><td height=\"14\" style=\"height:14px; line-height:14px; font-size:0;\">&nbsp;</td></tr><tr><td align=\"center\" style=\"padding:26px 24px 0 24px;\"><a href=\"https://www.americangraphiccontractors.com\" target=\"_blank\"><img src=\"https://static.wixstatic.com/media/5dd3dc_40827cf919964c68927194f4c4de0976~mv2.png\" width=\"44\" height=\"45\" alt=\"AGC\" style=\"display:block; width:44px; height:45px; border:0; margin:0 auto;\"></a></td></tr><tr><td align=\"center\" style=\"padding:14px 24px 0 24px; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif;\"><p style=\"margin:0 0 6px 0; font-size:22px; line-height:28px; font-weight:800; letter-spacing:-0.6px; color:#ffffff;\">One Partner. <span style=\"color:#5e5e66;\">Every Location<span style=\"color:#92C64B;\">.</span></span></p><p class=\"fl\" style=\"margin:0 0 18px 0; font-size:15px; line-height:24px;\"><a href=\"https://www.americangraphiccontractors.com\" target=\"_blank\" style=\"color:#c0c0c0; text-decoration:underline;\">americangraphiccontractors.com</a><br><a href=\"https://www.americangraphiccontractors.com/terms\" target=\"_blank\" style=\"color:#c0c0c0; text-decoration:underline;\">Terms &amp; Conditions</a></p></td></tr>{{PORTALFOOT}}</table><!--[if mso]></td></tr></table><![endif]--></td></tr></table>";
// ❓ QUICK QUESTIONS ONLY WHEN SOMETHING IS REALLY MISSING (Chris, Dec 10): a question is dropped when this project, the email (target date,
//    store) or a past project for the same client or store already answers it. Questions about anything else stay. Never asks just to ask.
async function qrNeeded(qs, o) {
  const S4 = v => (v == null ? '' : String(v)).trim();
  globalThis.__qrDropped = [];
  if (!qs.length) return qs;
  const dropped = [];
  try {
    const F_ = {store: 'fldXGVM8F7OIX0UFj', client: 'fldYIsVYN4DYeFKqD', layouts: 'fld1tl6r3Mt4TjaVR', date: 'fldA1kSKZSDYL7mpp', contact: 'fldMIMVwjCexAyBXv',
      liftStatus: 'fldAbH8WZpEWaUnhd', liftDetails: 'fldnuJbAomqz6QoLt', lifts: 'fldqGaBm39CgfWU2X', hours: 'fldbxU9kxQ794kcf5', survey: 'fldKxjE9lgRaa7Wik',
      surveys: 'fldKiC6T1Rtwx1Kr1', gloc: 'fldcAwXKhs8C6dsXe'};
    const q = await base.getTable('tblziZ2NmNH2m3HfJ').selectRecordsAsync({fields: Object.values(F_)});
    const me = q.records.find(r => r.id === S4(o.projectId));
    const ids = (r, f) => (r && r.getCellValue(f) || []).map(x => x.id);
    const has = (r, f) => { const v = r && r.getCellValue(f); return Array.isArray(v) ? v.length > 0 : !!S4(v && (v.name || v)); };
    const stores = ids(me, F_.store), clients = ids(me, F_.client);
    const sameStore = q.records.filter(r => r !== me && ids(r, F_.store).some(x => stores.includes(x)));
    const sameClient = q.records.filter(r => r !== me && ids(r, F_.client).some(x => clients.includes(x)));
    const any = (rs, fs) => rs.some(r => fs.some(f => has(r, f)));
    const T = [
      [/\b(art\s*work|art\s*files?|print\s*files?|files?|layouts?|proofs?|drawings?|mock\s*ups?|designs?|sizes?|dimensions?|measure\w*|how\s+(big|large|wide|tall))\b/i, () => has(me, F_.layouts), 'artwork / sizes on file'],
      [/\b(lifts?|ladders?|scissor|boom|how\s+high|height|ceiling)\b/i, () => has(me, F_.liftStatus) || has(me, F_.liftDetails) || has(me, F_.lifts) || any(sameStore, [F_.liftStatus, F_.liftDetails, F_.lifts, F_.survey, F_.surveys]), 'lift / height known for this store'],
      [/\b(hours|after\s+hours|access|sign[\s-]?in|loading|dock|security|escort|parking)\b/i, () => has(me, F_.hours) || any(sameStore, [F_.hours, F_.contact, F_.survey]), 'store access / hours known'],
      [/\b(contact|on\s*site|onsite|store\s+manager|who\s+(should|will|do)|point\s+of\s+contact)\b/i, () => has(me, F_.contact) || any(sameStore, [F_.contact]), 'site contact known'],
      [/\b(dates?|timeline|deadline|schedul\w*|by\s+when|what\s+day|go[\s-]?live)\b/i, () => has(me, F_.date) || (S4(o.when) && S4(o.when) !== 'TBD'), 'date known'],
      [/\b(address|which\s+(store|location|branch)|store\s+(number|#))\b/i, () => stores.length > 0 || (o.stores || []).length > 0 || (o.locations || []).length > 0, 'store known'],
      [/\b(where\s+in|placement|which\s+(wall|window|door)|graphic\s+location)\b/i, () => has(me, F_.gloc) || has(me, F_.layouts), 'placement on file'],
      [/\b(surface|substrate|wall\s+type|material|glass|drywall|brick)\b/i, () => any(sameStore, [F_.survey, F_.surveys]), 'surface known from a past survey'],
      [/\b(ship\w*|deliver\w*|who\s+(is\s+)?print\w*|printed\s+by|print\s+partner)\b/i, () => sameClient.length > 0, 'how this client ships graphics is known']
    ];
    const keep = qs.filter(x => { const t = T.find(([re]) => re.test(x)); if (t && t[1]()) { dropped.push(x + ' (' + t[2] + ')'); return false; } return true; });
    globalThis.__qrDropped = dropped;
    if (dropped.length) console.log('QUICK REPLY questions dropped: ' + dropped.join(' | '));
    return keep;
  } catch (e) { console.log('qrNeeded: ' + (e && e.message || e)); return qs; }
}
// 💬 THEIR QUESTIONS (Chris, Dec 10 2026): the QUICK REPLY is dynamic. The client's own latest email in the thread is read (quotes and signature
//    cut off); every direct question or request in it ("Can you please give us a price ...?") gets a short, safe answer in a 'Your questions'
//    card. Answers never promise what we can't do yet and never hold a price: pricing, availability, coverage and 'what do you need' have fixed
//    wording; anything else = the PM answers it personally in the next reply.
// 👥 ACK CCs (Chris, Dec 10 2026, AGC 19237: the draft to Marie-Hélène left Tristan off). EVERY acknowledgement draft (branded QUICK REPLY or
// plain) is a reply-all: everyone on the client's email (From, To and CC of the latest client messages in the Missive conversation) goes on the
// draft as CC, minus AGC addresses (projects@, relations@...), the person in To, robots, no duplicates. Same block in PARSE and MULTI PARSE.
async function ackCc(o) {
  const S5 = v => (v == null ? '' : String(v)).trim();
  const AGC = /@(americangraphiccontractors|canadiangraphiccontractors)\.com$/i;
  const out = [], seen = new Set([S5(o.clientEmail).toLowerCase()]);
  const add = (a, n) => { a = S5(a).toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(a) || AGC.test(a) || /airtableemail\.com$|no-?reply|donotreply|mailer-daemon|postmaster@/i.test(a) || seen.has(a)) return;
    seen.add(a); out.push(S5(n) ? {address: a, name: S5(n)} : {address: a}); };
  for (const x of (o.extra || [])) add(x && x.address, x && x.name);
  if (S5(o.convId) && S5(o.auth)) { try {
    const API = 'https://public.missiveapp.com/v1', H = {'Authorization': S5(o.auth)};
    const mr = await fetch(API + '/conversations/' + encodeURIComponent(S5(o.convId)) + '/messages?limit=10', {headers: H});
    const ms = mr.ok ? ((await mr.json()).messages || []) : [];
    const cli = ms.filter(m => !m.draft && !AGC.test(S5(m.from_field && m.from_field.address)) && !/airtableemail\.com$/i.test(S5(m.from_field && m.from_field.address)))
      .sort((a, b) => (Number(b.delivered_at) || 0) - (Number(a.delivered_at) || 0)).slice(0, 3);
    for (const m0 of cli) { let m = m0;
      try { const fr = await fetch(API + '/messages/' + encodeURIComponent(m0.id), {headers: H}); if (fr.ok) { const fj = await fr.json(); m = (Array.isArray(fj.messages) ? fj.messages[0] : fj.messages) || m0; } } catch (e) {}
      for (const f of [m.from_field, ...(m.to_fields || []), ...(m.cc_fields || [])]) add(f && f.address, f && f.name); }
  } catch (e) { console.log('ack CCs: ' + (e && e.message || e)); } }
  return out.slice(0, 10);
}
async function qrAsks(o) {
  const S5 = v => (v == null ? '' : String(v)).trim();
  if (!S5(o.convId) || !S5(o.auth)) return [];
  try {
    const API = 'https://public.missiveapp.com/v1', H = {'Authorization': S5(o.auth)};
    const AGC = /@(americangraphiccontractors|canadiangraphiccontractors)\.com$/i;
    const mr = await fetch(API + '/conversations/' + encodeURIComponent(S5(o.convId)) + '/messages?limit=10', {headers: H}); if (!mr.ok) return [];
    const ms = ((await mr.json()).messages || []).filter(m => !m.draft && !AGC.test(S5(m.from_field && m.from_field.address))).sort((a, b) => (Number(b.delivered_at) || 0) - (Number(a.delivered_at) || 0));
    if (!ms.length) return [];
    const fr = await fetch(API + '/messages/' + encodeURIComponent(ms[0].id), {headers: H}); if (!fr.ok) return [];
    const fj = await fr.json(); const m = Array.isArray(fj.messages) ? fj.messages[0] : fj.messages;
    let t = S5(m && m.body).replace(/<div class="(missive_quote|gmail_quote)[\s\S]*$/i, '').replace(/<blockquote[\s\S]*$/i, '').replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|tr|h\d)>/gi, '\n').replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/[*_]{2,}/g, '');
    t = t.split(/\n\s*(thanks|thank you|regards|best|cheers|sincerely)\b[^\n]{0,20}\n/i)[0].split(/\n\s*(this e-?mail contains|confidential|-- ?\n)/i)[0];
    // 👥 REPLY ALL (Chris, Dec 10): everyone on the client's email (its TO + CC) stays on the QUICK REPLY as CC, minus AGC addresses, the sender and robots
    { const me = S5(m.from_field && m.from_field.address).toLowerCase(), seen = new Set();
      o.__cc = [...(m.to_fields || []), ...(m.cc_fields || [])].map(x => ({address: S5(x && x.address).toLowerCase(), name: S5(x && x.name)}))
        .filter(x => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(x.address) && !AGC.test(x.address) && !/airtableemail\.com$|no-?reply|donotreply/i.test(x.address) && x.address !== me && x.address !== S5(o.clientEmail).toLowerCase() && !seen.has(x.address) && seen.add(x.address)).slice(0, 10); }
    o.__rough = /\b(rough|ballpark|ball park|approx\w*|budgetary)\b/i.test(t);
    const ss = t.replace(/[ \t]+/g, ' ').split(/\n+|(?<=[?!.])\s+(?=[A-Z])/).map(S5).filter(x => x.length > 8 && x.length < 400);
    return [...new Set(ss.filter(x => (/\?$/.test(x) || /^(can|could|would|will) (you|we)\b/i.test(x) || /^please (give|send|provide|quote|confirm|advise|share)\b/i.test(x))
      && !/(let (me|us) know|reach out|feel free).{0,30}(any )?questions/i.test(x) && !/^(how are you|hope you)/i.test(x)))].slice(0, 3);
  } catch (e) { console.log('QUICK REPLY asks: ' + (e && e.message || e)); return []; }
}
function qrAnswer(q, o, pm) {
  const who = pm ? pm + ', your project manager,' : 'Your project manager';
  const rough = (o.__rough || /\b(rough|ballpark|approx\w*|budgetary|ball park)\b/i.test(q)) ? 'rough ' : '';
  const when = (String(q).match(/\b(jan(uary)?|feb(ruary)?|march|april|may|june|july|aug(ust)?|sept(ember)?|oct(ober)?|nov(ember)?|dec(ember)?|spring|summer|fall|winter)\b/i) || [])[0] || '';
  if (/\b(price|pricing|priced|quote|quotation|estimate|cost|costs|budget|rate|rates)\b/i.test(q))
    return 'Yes, we are happy to put together ' + rough + 'pricing. ' + who + ' is reviewing the details now and will come back to you with it.' + (when ? ' Timing for ' + when.charAt(0).toUpperCase() + when.slice(1).toLowerCase() + ' is part of that review.' : '');
  if (/\b(available|availability|when can|how soon|lead time|timeline|schedule|book)\b/i.test(q) || when)
    return 'We are checking installer availability' + (when ? ' for ' + when.charAt(0).toUpperCase() + when.slice(1).toLowerCase() : '') + ' now. ' + who + ' will confirm it in the next reply.';
  if (/\b(do you (cover|service|work|go)|in the .{2,30} area|travel)\b/i.test(q))
    return 'Coverage for that area is part of ' + (pm ? pm + "'s" : 'our') + ' review. We will confirm it in the next reply.';
  if (/\b(need from (me|us)|do you need|what (else )?do you need|anything else)\b/i.test(q))
    return 'If we need anything else, ' + (pm || 'your project manager') + ' will list it in the next reply.';
  return 'Good question. ' + (pm || 'Your project manager') + ' will answer it personally in the next reply.';
}
// 🛰️ MISSION TRACKER (approved by Chris, Dec 10 2026, desk 4.1): the client progress bar, right ABOVE the mission number box of every branded
// client email. Compact: the bar + small stage labels only (the email's own headline already names the stage).
// 📱 Dec 10 2026 (Chris, phone check, ROUND 3, desk 4.1): desktop shows all seven full stage labels exactly as before. Under 760 px wide the
// seven labels give way to ONE line under the bar: the current stage name only, under its own icon, no stage count. Switched INSIDE each label
// with inline max-height + vw (desk 4.4's ESTIMATE FOLLOW-UP technique), so it works even when the mail app throws away the <style> block.
// Fixed table layout so the bar never makes the email wider than the screen. Email-safe tables + inline styles;
// icons hosted with the other email icons (agc-website /email/). Stages: 1 Transmission received · 2 Flight plan sent · 3 Cleared for launch ·
// 4 Crew assigned · 5 Payload in transit · 6 Launch day · 7 Mission complete. Client emails only, never installer emails.
const __MT = (() => {
  const IMG = 'https://christo2345.github.io/agc-website/email/agc-mission-';
  const ST = [['Transmission received', '#F2B33D', '1-transmission'], ['Flight plan sent', '#F27A3D', '2-flightplan'], ['Cleared for launch', '#E5487F', '3-cleared'],
    ['Crew assigned', '#9B5DE5', '4-crew'], ['Payload in transit', '#4C7EF3', '5-payload'], ['Launch day', '#1FB8A6', '6-launch'], ['Mission complete', '#92C64B', '7-complete']];
  const F = "font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif;";
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b) => '#' + hex(a).map((v, i) => Math.round((v + hex(b)[i]) / 2).toString(16).padStart(2, '0')).join('');
  const seg = (from, to, on) => on
    ? '<td height="5" bgcolor="' + mix(from, to) + '" style="height:5px; background-color:' + mix(from, to) + '; background-image:linear-gradient(90deg,' + from + ',' + to + '); font-size:0; line-height:0;">&nbsp;</td>'
    : '<td height="5" bgcolor="#2e2f34" style="height:5px; background-color:#2e2f34; font-size:0; line-height:0;">&nbsp;</td>';
  const empty = '<td height="5" style="height:5px; font-size:0; line-height:0;">&nbsp;</td>';
  const bar0 = cur => {
    cur = Math.max(1, Math.min(7, Number(cur) || 1)); const n = ST.length;
    const cells = ST.map(([name, col, img], i) => {
      const k = i + 1, done = k < cur, now = k === cur, tada = now && k === n;
      const prev = i > 0 ? mix(ST[i - 1][1], col) : col, nxt = i < n - 1 ? mix(col, ST[i + 1][1]) : col;
      const L = i === 0 ? empty : seg(prev, col, k <= cur), R = i === n - 1 ? empty : seg(col, nxt, k < cur);
      // 💓 the current stage pulses (Chris, Dec 24 2026: "exactly perfect ... make this a standard"). GIF, first frame = the still icon (Outlook)
      const circ = now
        ? '<td width="56" height="56" align="center" valign="middle" class="pb-tc" style="width:56px; width:min(56px, 11vw); height:56px; height:min(56px, 11vw); font-size:0; line-height:0;"><img src="' + IMG + 'pulse-client-' + k + '.gif" width="56" height="56" alt="' + name + '" class="pb-tada" style="display:block; width:56px; width:min(56px, 11vw); height:56px; height:min(56px, 11vw); border:0;"></td>'
        : done
        ? '<td width="34" height="34" align="center" valign="middle" bgcolor="' + col + '" class="pb-c" style="width:34px; height:34px; background:' + col + '; border:2px solid #000000; border-radius:999px; font-size:0; line-height:0;"><img src="' + IMG + 'check.png" width="18" height="18" alt="Done" class="pb-i" style="display:block; width:18px; height:18px; margin:0 auto; border:0;"></td>'
        : '<td width="34" height="34" align="center" valign="middle" bgcolor="#0b0c0e" class="pb-c" style="width:34px; height:34px; background:#0b0c0e; border:2px solid #2e2f34; border-radius:999px; ' + F + ' font-size:14px; font-weight:800; color:#5e5e66; line-height:34px;">' + k + '</td>';
      const w = now ? 56 : 40, pct = (100 / n).toFixed(2);
      return '<td width="' + pct + '%" valign="top" align="center" style="width:' + pct + '%; padding:0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' +
        '<td style="padding:0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' + L + '</tr></table></td>' +
        '<td width="' + w + '" height="56" align="center" valign="middle" class="pb-row" style="width:' + w + 'px; width:min(' + w + 'px, 11vw); height:56px; padding:0;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr>' + circ + '</tr></table></td>' +
        '<td style="padding:0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' + R + '</tr></table></td></tr></table>' +
        '<p class="pb-lbl" style="margin:2px 4px 0 4px; ' + F + ' font-size:12px; line-height:16px; word-break:normal; overflow-wrap:normal; hyphens:none; overflow:hidden; max-height:none; max-height:max(0px, calc((100vw - 760px) * 9999)); font-weight:' + (now ? '800' : '700') + '; color:' + (now ? '#ffffff' : done ? '#c0c0c0' : '#5e5e66') + ';">' + name + '</p></td>';
    }).join('');
return '<style>@media only screen and (max-width:759px){ .pb-lbl{display:none !important;} .pb-c{width:26px !important; height:26px !important; line-height:26px !important; font-size:12px !important;} .pb-cn{width:24px !important; height:24px !important;} .pb-i{width:14px !important; height:14px !important;} .pb-tada,.pb-tc{width:38px !important; height:38px !important;} .pb-row{height:38px !important;} }</style>' +
      '<tr><td class="px" style="padding:30px 6% 0 6%; mso-padding-alt:30px 48px 0 48px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed; width:100%;"><tr>' + cells + '</tr></table>' +
      '<div class="pb-cap" style="max-height:0; max-height:max(0px, calc((760px - 100vw) * 9999)); overflow:hidden; mso-hide:all; text-align:center;"><p style="margin:0; padding:12px 0 0 0; ' + F + ' font-size:15px; line-height:20px; font-weight:800; color:#ffffff; word-break:normal; overflow-wrap:normal;">' + ST[cur - 1][0] +
        '</p><p style="margin:0; padding:2px 0 0 0; ' + F + ' font-size:13px; line-height:18px; font-weight:700; color:#8a8a92;">Stage ' + cur + ' of ' + n + '</p></div></td></tr>';
  };
  // the mission number box every branded client template shares (QUICK REPLY, CLOSE-OUT, AGC_TPL emails)
  const ANCHOR = '<tr><td class="px" style="padding:28px 6% 0 6%; mso-padding-alt:28px 48px 0 48px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background:#000000; border:1px solid #2e2f34; border-radius:18px;">';
  // the <style> goes in the email's <head> when there is one, else just before the bar
  // 📈 MISSION TRACKER v2 (Chris, Dec 24 2026, relay recnjFiqHKZTX2SJx): the whole bar grows left to right, each icon zooms into a check, the current stage keeps pulsing.
  // ONE picture for the row of circles and the bar (first frame = finished bar, for old Outlook); labels stay real text. Desktop or phone picture switched INLINE (no style block).
  const bar = (cur, partner) => {
    if (partner) return bar0(cur, partner);   // partner steps keep today's look here
    cur = Math.max(1, Math.min(7, Number(cur) || 1));
    const G = 'https://christo2345.github.io/agc-website/email/agc-tracker-client-', FF = "font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif;";
    const NM = ['Transmission received', 'Flight plan sent', 'Cleared for launch', 'Crew assigned', 'Payload in transit', 'Launch day', 'Mission complete'];
    const alt = 'Mission Tracker: ' + NM[cur - 1], pc = (100 / 7).toFixed(2);
    const lbl = NM.map((nm, i) => { const k = i + 1, now = k === cur, done = k < cur;
      return '<td width="' + pc + '%" valign="top" align="center" style="width:' + pc + '%; padding:0 2px;"><p style="margin:2px 0 0 0; ' + FF + ' font-size:12px; line-height:16px; text-align:center; word-break:normal; overflow-wrap:normal; hyphens:none; font-weight:' + (now ? '800' : '700') + '; color:' + (now ? '#ffffff' : done ? '#c0c0c0' : '#5e5e66') + ';">' + nm + '</p></td>'; }).join('');
    const cap = NM.map((nm, i) => { const k = i + 1, al = k <= 2 ? 'left' : k >= 6 ? 'right' : 'center';
      return '<td width="' + pc + '%" valign="top" align="' + al + '" style="width:' + pc + '%; padding:0;">' + (k !== cur ? '&nbsp;' :
        '<p style="margin:0;' + (al === 'center' ? ' margin-left:-80px; margin-right:-80px;' : al === 'left' ? ' margin-right:-240px;' : ' margin-left:-240px;') + ' padding:6px 0 0 0; ' + FF + ' font-size:14px; line-height:20px; font-weight:800; color:#ffffff; white-space:nowrap; text-align:' + al + ';">' + nm + '</p>') + '</td>'; }).join('');
    const desk = '<div class="pb-row" style="overflow:hidden; max-height:none; max-height:max(0px, calc((100vw - 760px) * 9999));"><table role="presentation" width="100%" align="center" cellpadding="0" cellspacing="0" border="0" style="width:100%; max-width:880px; margin:0 auto;"><tr><td style="padding:0; font-size:0; line-height:0;">' +
      '<img src="' + G + cur + '-desktop.gif" width="704" alt="' + alt + '" style="display:block; width:100%; max-width:880px; height:auto; border:0;"></td></tr>' +
      '<tr><td style="padding:0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed; width:100%;"><tr>' + lbl + '</tr></table></td></tr></table></div>';
    const phone = '<!--[if !mso]><!--><div style="max-height:0; max-height:max(0px, calc((760px - 100vw) * 9999)); overflow:hidden; mso-hide:all;"><table role="presentation" width="100%" align="center" cellpadding="0" cellspacing="0" border="0" style="width:100%; max-width:350px; margin:0 auto;"><tr><td style="padding:0; font-size:0; line-height:0;">' +
      '<img src="' + G + cur + '-phone.gif" width="350" alt="' + alt + '" style="display:block; width:100%; max-width:350px; height:auto; border:0;"></td></tr>' +
      '<tr><td style="padding:0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed; width:100%;"><tr>' + cap + '</tr></table></td></tr></table></div><!--<![endif]-->';
    return '<style></style><tr><td class="px" style="padding:30px 6% 0 6%; mso-padding-alt:30px 48px 0 48px;">' + desk + phone + '</td></tr>';
  };
  const insert = (html, stage) => {
    const s = String(html || ''), i = s.indexOf(ANCHOR);
    if (i < 0 || s.includes('class="pb-row"')) return s;            // no mission number box, or already has a bar: unchanged
    const b = bar(stage), css = b.slice(0, b.indexOf('</style>') + 8), row = b.slice(css.length);
    let out = s.slice(0, i) + row + s.slice(i);
    out = /<\/head>/i.test(out) ? out.replace(/<\/head>/i, css + '</head>') : css + out;
    return out;
  };
  return {bar, insert, ANCHOR};
})();

async function qrKit(o) {
  try {
    const S2 = v => (v == null ? '' : String(v)).trim();
    const e2 = v => S2(v).replace(/\s*[–—]\s*/g, ', ').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const F = "font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif;";
    const PRJ = base.getTable('tblziZ2NmNH2m3HfJ');
    // the client contact's own portal link (AGC CLIENTS · CLIENT PORTAL URL), else the portal's front door (only used with QR_PORTAL_BTN)
    let portal = '';
    const btnOn = QR_PORTAL_BTN || QR_PORTAL_ON.includes(S2(o.projectId));
    if (btnOn) {
      try {
        const pr = /^rec[A-Za-z0-9]{14}$/.test(S2(o.projectId)) ? await PRJ.selectRecordAsync(S2(o.projectId), {fields: ['fldYIsVYN4DYeFKqD']}) : null;
        const cl = pr && (pr.getCellValue('fldYIsVYN4DYeFKqD') || [])[0];
        if (cl) { const cr = await base.getTable('tbluPxLbv2umXMK01').selectRecordAsync(cl.id, {fields: ['fldVNwnBnSOAoBe3y']}); portal = S2(cr && cr.getCellValueAsString('fldVNwnBnSOAoBe3y')); }
      } catch (e) { console.log('portal link: ' + e); }
      if (!/^https:\/\//.test(portal)) portal = 'https://www.americangraphiccontractors.com/client-portal';
    }
    // the PM (from the draft's author) and their Google Voice number from AGC records (PM Direct), never the toll free line, never guessed
    const PMREC = {MISSIVE_TOKEN_ROBERT: ['recGNwRLs9ED0r8oU', 'Robert'], MISSIVE_TOKEN_RANDY: ['recTRsdKUVVueF7UI', 'Randy']}[S2(o.pmKey)];
    let gcLine = 'Just reply to this email and we will get right back to you.';
    if (PMREC) {
      try {
        const q = await PRJ.selectRecordsAsync({fields: ['fldrb3xNJ25Q9pe3t', 'fldGUeHfLRgyWfbDG']});
        const hit = q.records.find(r => (r.getCellValue('fldrb3xNJ25Q9pe3t') || []).some(x => x.id === PMREC[0]) && /\d{3}\D*\d{3}\D*\d{4}/.test(r.getCellValueAsString('fldGUeHfLRgyWfbDG')));
        const dg = hit ? S2(hit.getCellValueAsString('fldGUeHfLRgyWfbDG')).replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '') : '';
        if (dg.length === 10 && !/^8(00|33|44|55|66|77|88)/.test(dg)) {
          const ph = '(' + dg.slice(0, 3) + ') ' + dg.slice(3, 6) + '-' + dg.slice(6);
          gcLine = 'Call ' + PMREC[1] + ' at <a href="tel:+1' + dg + '" style="color:#ffffff; font-weight:800; text-decoration:none; white-space:nowrap;">' + ph + '</a>, or just reply to this email.';
        }
      } catch (e) { console.log('PM phone: ' + e); }
    }
    const many = !!o.multi;
    const pmName = PMREC ? PMREC[1] : '';
    const asks = await qrAsks(o);
    const locKnown = (o.locations || []).length > 0 || Number(o.locCount) > 0 || (o.stores || []).some(x => S2(x) && !/(to come|tbd|to be (determined|confirmed)|unknown|not (yet )?known)/i.test(S2(x)));
    const pricing = asks.some(q => /\b(price|pricing|priced|quote|quotation|estimate|cost|costs|budget|rate|rates)\b/i.test(q));
    // mission box details
    const P_ = "margin:10px 0 0 0; font-size:17px; line-height:26px; color:#c0c0c0;";
    const det = [];
    // Robert, Dec 10: the master AGC # stays the big one; location numbers are small, muted grey and for reference only
    if ((o.locations || []).length) det.push('<p style="' + P_ + ' color:#8a8a92;">Tracking ' + o.locations.length + ' location' + (o.locations.length > 1 ? 's' : '') + ':</p>',
      ...o.locations.slice(0, 40).map(l => '<p style="margin:4px 0 0 0; font-size:14px; line-height:21px; color:#8a8a92;">AGC ' + e2(l.num) + '&nbsp;&nbsp;<span style="color:#c0c0c0;">' + e2(l.name) + '</span></p>'),
      '<p style="margin:14px 0 0 0; font-size:14px; line-height:21px; color:#8a8a92;">Location numbers are for reference only. Please use your mission number above when contacting AGC.</p>');
    else if (Number(o.locCount) > 0) det.push('<p style="' + P_ + '">Tracking ' + Number(o.locCount) + ' locations</p>');
    else if ((o.stores || []).length) det.push('<p style="' + P_ + '">' + o.stores.map(e2).join('<br>') + '</p>');
    else det.push('<p style="' + P_ + '">Locations: to come</p>');
    if (S2(o.when) && S2(o.when) !== 'TBD') det.push('<p style="' + P_ + '">Target date: <strong style="color:#ffffff;">' + e2(o.when) + '</strong></p>');
    // quick questions (only when there are some)
    const qs = await qrNeeded((o.questions || []).map(S2).filter(Boolean).slice(0, 3), o);
    const qCard = !qs.length ? '' :
      '<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0b0c0e" style="background:#0b0c0e; border:1px solid #232428; border-radius:24px;">' +
      '<tr><td class="px" style="padding:40px 6% 40px 6%; mso-padding-alt:40px 48px 40px 48px;">' +
      '<p style="margin:0 0 10px 0; ' + F + ' font-size:13px; font-weight:800; letter-spacing:2.5px; text-transform:uppercase; color:#F2B33D;">&#9679;&nbsp; Quick question' + (qs.length > 1 ? 's' : '') + '</p>' +
      '<h2 class="sec-h" style="margin:0 0 14px 0; ' + F + ' font-size:28px; line-height:34px; font-weight:800; letter-spacing:-0.8px; color:#ffffff;">Before we lift off.</h2>' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-left:3px solid #F2B33D; padding:2px 0 2px 22px; ' + F + ' font-size:17px; line-height:26px; color:#c0c0c0;">' +
      qs.map((q, i) => '<p style="margin:' + (i ? '12px' : '0') + ' 0 0 0;"><strong style="color:#ffffff;">' + (i + 1) + '.</strong>&nbsp; ' + e2(q) + '</p>').join('') +
      '<p style="margin:16px 0 0 0;">Just reply to this email with your answers.</p></td></tr></table></td></tr></table></td></tr><tr><td height="14" style="height:14px; line-height:14px; font-size:0;">&nbsp;</td></tr>';
    // 💬 'Your questions': what the client asked, each with a short safe answer
    const askCard = !asks.length ? '' :
      '<tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0b0c0e" style="background:#0b0c0e; border:1px solid #232428; border-radius:24px;">' +
      '<tr><td class="px" style="padding:40px 6% 40px 6%; mso-padding-alt:40px 48px 40px 48px;">' +
      '<p style="margin:0 0 10px 0; ' + F + ' font-size:13px; font-weight:800; letter-spacing:2.5px; text-transform:uppercase; color:#92C64B;">&#9679;&nbsp; Incoming transmission</p>' +
      '<h2 class="sec-h" style="margin:0 0 14px 0; ' + F + ' font-size:28px; line-height:34px; font-weight:800; letter-spacing:-0.8px; color:#ffffff;">Your questions.</h2>' +
      asks.map((q, i) => '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:' + (i ? '18px' : '0') + ';"><tr><td style="border-left:3px solid #92C64B; padding:2px 0 2px 22px; ' + F + '">' +
        '<p style="margin:0; font-size:15px; line-height:23px; font-style:italic; color:#8a8a92;">&ldquo;' + e2(q.length > 220 ? q.slice(0, 217).replace(/\s+\S*$/, '') + '...' : q) + '&rdquo;</p>' +
        '<p style="margin:8px 0 0 0; font-size:17px; line-height:26px; color:#c0c0c0;">' + e2(qrAnswer(q, o, pmName)) + '</p></td></tr></table>').join('') +
      '</td></tr></table></td></tr><tr><td height="14" style="height:14px; line-height:14px; font-size:0;">&nbsp;</td></tr>';
    // flight plan: the same 3-2-1 countdown circles as the Partner Welcome 'Three steps to liftoff'
    const step = (n, t, x) => '<tr><td width="46" valign="top" align="center" style="width:46px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="38" height="38" align="center" valign="middle" style="width:38px; height:38px; border:2px solid #92C64B; border-radius:999px; ' + F + ' font-size:16px; font-weight:800; color:#92C64B;">' + n + '</td></tr></table></td>' +
      '<td width="20" style="width:20px;">&nbsp;</td><td valign="top" style="padding:6px 0 0 0;"><p style="margin:0 0 6px 0; ' + F + ' font-size:19px; line-height:24px; font-weight:800; color:#ffffff;">' + t + '</p><p style="margin:0; ' + F + ' font-size:17px; line-height:26px; color:#c0c0c0;">' + x + '</p></td></tr>';
    const gap = '<tr><td colspan="3" height="22" style="height:22px; font-size:0; line-height:22px;">&nbsp;</td></tr>';
    const partner = many ? 'our installation partners in each area' : 'our installation partner in the area';
    const s3 = step(3, 'Transmission logged', many ? 'Your rollout is on file under your mission number.' : 'Your request is on file under your mission number.');
    // flight plan wording fits the request (Chris, Dec 10): unknown locations = no 'partner in the area' promise, pricing first, installers once the list lands
    const s2 = qs.length ? step(2, 'Your answers', 'Reply to the quick questions above so we can plot the course.')
      : !locKnown ? step(2, pricing ? 'Rough pricing' : 'Course check', (pmName || 'Your project manager') + (pricing ? ' puts together rough pricing from the details you sent.' : ' reviews the details you sent.'))
      : step(2, 'Course check', 'We review the details with ' + partner + '.');
    const s1 = !locKnown ? step(1, 'Countdown to liftoff', qs.length ? 'With your answers in, we put together ' + (pricing ? 'rough pricing' : 'next steps') + ', then match installers once your store list lands.' : 'Once your store list lands, we match installers in each area and lock in dates.')
      : qs.length ? step(1, 'Countdown to liftoff', 'We review the details with ' + partner + ' and come back to you with availability and ' + (pricing ? 'pricing' : 'a quote') + '.')
      : step(1, 'Countdown to liftoff', 'We come back to you with availability and ' + (pricing ? 'pricing' : 'a quote') + ', or with any questions we have.');
    const next = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:28px;">' + s3 + gap + s2 + gap + s1 + '</table>';
    // call to action: the portal button only with QR_PORTAL_BTN, plus the transmission note
    const note = '<p style="margin:' + (btnOn ? '18px' : '0') + ' 0 0 0; ' + F + ' font-size:17px; line-height:26px; color:#8a8a92;">&#128225;&nbsp; Reply to this email any time. It lands right on your mission.</p>';
    const btn = 'Open my portal';
    const cta = (btnOn ?
      '<table role="presentation" class="btn-full" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto; max-width:' + QR_SIG_W + 'px;"><tr><td align="center" bgcolor="#46484d" style="border-radius:999px; background-color:#46484d; background-image:linear-gradient(180deg, #5d5f65 0%, #46484d 46%, #35363a 100%);">' +
      '<!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="' + e2(portal) + '" style="height:58px;v-text-anchor:middle;width:280px;" arcsize="50%" stroke="f" fillcolor="#46484d"><w:anchorlock/><center style="color:#ffffff;font-family:Arial,sans-serif;font-size:16px;font-weight:bold;letter-spacing:2px;">' + btn.toUpperCase() + '</center></v:roundrect><![endif]-->' +
      '<!--[if !mso]><!--><a class="btn" href="' + e2(portal) + '" target="_blank" style="display:inline-block; padding:20px 44px; ' + F + ' font-size:16px; line-height:18px; font-weight:800; letter-spacing:2px; text-transform:uppercase; color:#ffffff; border-radius:999px; max-width:' + QR_SIG_W + 'px;">' + btn + '</a><!--<![endif]--></td></tr></table>' : '') + note;
    const pfoot = !btnOn ? '' : '<tr><td align="center" class="px" style="padding:22px 4.5% 0 4.5%; mso-padding-alt:22px 36px 0 36px; border-top:1px solid #1a1b1e; ' + F + ' font-size:15px; line-height:23px; color:#8a8a92;">Button not working? Copy this into your browser:<br><a href="' + e2(portal) + '" target="_blank" style="color:#c0c0c0; word-break:break-all;">' + e2(portal) + '</a></td></tr>';
    const intro = many ? 'Your rollout is logged and on our radar. Keep your mission number handy, it is your reference for every location on this rollout.'
      : 'Your request is logged and on our radar. Keep your mission number handy, it is your reference for everything on this job.';
    const V = {CONTACT: e2(S2(o.first) || 'there'), INTRO: intro, MISSION: 'AGC ' + e2(o.agc) + (S2(o.title) ? ' - ' + e2(o.title) : ''), DETAILS: det.join(''), QUESTIONS: askCard + qCard, NEXT: next,
      CTA: cta, PORTALFOOT: pfoot, HEROLINK: e2(portal || 'https://www.americangraphiccontractors.com'), GCLINE: gcLine};
    let html = QR_TPL.replace(/\{\{([A-Z]+)\}\}/g, (m, k) => (k in V ? V[k] : m));
    if (/\{\{[A-Z]+\}\}/.test(html) || /[—–]|&mdash;|&ndash;|\bthanks\b|\$\s*\d/i.test(html)) { console.log('QUICK REPLY: template check failed'); return null; }
    html = __MT.insert(html, 1);   // 🛰️ Mission Tracker, stage 1, above the mission number box (Chris approved, Dec 10 2026)
    html = '<style>@media screen and (max-width:820px){ .container{width:100% !important; max-width:100% !important;} .outer{padding:16px 0 28px 0 !important;} .px{padding-left:20px !important; padding-right:20px !important;} .hero-h{font-size:28px !important; line-height:34px !important; letter-spacing:-0.8px !important;} .sec-h{font-size:24px !important; line-height:30px !important;} .hide-m{display:none !important;} .pl{font-size:17px !important; line-height:26px !important;} .p{font-size:17px !important; line-height:26px !important;} .pj{font-size:22px !important; line-height:29px !important;} .fl{font-size:13px !important;} }</style>' + '<div style="background:#000000; width:100%; max-width:100%; overflow:hidden;">' + html + '</div>';   // phone-safe (desk 4.4 Archibald, Dec 11 2026): no sideways swipe on phones
    return {html, portal, cc: o.__cc || []};
  } catch (e) { console.log('QUICK REPLY: ' + (e && e.message || e)); return null; }
}

// 🧪 desk preview only: one QUICK REPLY draft for TEST project 18341, as Robert, in a NEW test conversation to Chris's test inbox, shared with
//    and assigned to Chris. No Airtable record is written, no conversation is renamed, no other draft is touched.
async function qrPreview(multi) {
  const S3 = v => (v == null ? '' : String(v)).trim();
  let o;
  if (multi) {
    const m = await base.getTable('tblziZ2NmNH2m3HfJ').selectRecordAsync('recrlq6XBivQyve8Q', {fields: ['fldI2FqnJthPPIgyP']});
    const locs = ((m && m.getCellValue('fldI2FqnJthPPIgyP')) || []).map(x => ({num: (S3(x.name).match(/^\s*(\d{4,6})/) || [])[1] || '', name: S3(x.name).split(' - ').pop()})).filter(x => x.num);
    o = {projectId: 'recwv4ziXavleulJo', pmKey: 'MISSIVE_TOKEN_ROBERT', multi: true, first: 'Chris', agc: '18341', title: 'TEST ROLLOUT (sample locations from the Dyson SDM Update)', locations: locs, when: 'Dec 14, 2026', questions: []};
  } else {
    o = {projectId: 'recwv4ziXavleulJo', pmKey: 'MISSIVE_TOKEN_ROBERT', first: 'Chris', agc: '18341', title: 'TEST PROJECT', stores: ['Edmonton International Airport - YEG'], when: 'Dec 18, 2026',
      questions: ['Can you send the final artwork file with the sizes?', 'Is there a lift on site, or should our installer bring one?']};
  }
  const k = await qrKit(o);
  if (!k) throw new Error('QUICK REPLY preview: template not built');
  const CHRIS = 'a47ccc76-a18b-48f2-9c01-09b978ed0ae0';
  const d = {subject: 'PREVIEW, DO NOT SEND · Transmission received · AGC 18341 / ' + o.title, body: phoneHero(k.html), to_fields: [{address: 'misterdecals@gmail.com', name: 'Test Testerson'}],
    from_field: {address: 'projects@americangraphiccontractors.com', name: 'Team AGC'}, add_default_signature: false, quote_previous_message: false, add_to_inbox: true,
    organization: '98eb7c66-c9e1-4036-b518-d288df03ab54', add_users: [CHRIS], add_assignees: [CHRIS]};
  const r = await fetch('https://public.missiveapp.com/v1/drafts', {method: 'POST', headers: {'Authorization': 'Bearer ' + input.secret('MISSIVE_TOKEN'), 'Content-Type': 'application/json'}, body: JSON.stringify({drafts: d})});
  const txt = await r.text();
  let cid = ''; try { const j = JSON.parse(txt); const dr = j.drafts || {}; cid = S3((dr.conversation && (dr.conversation.id || dr.conversation)) || ''); } catch (e) {}
  const st = r.ok ? '🧪 QUICK REPLY preview draft (as Robert, not sent, assigned to Chris, no signature) in conversation ' + cid + (globalThis.__qrDropped && globalThis.__qrDropped.length ? ' · questions dropped: ' + globalThis.__qrDropped.join(' | ') : ' · no questions dropped') : '❌ preview draft failed ' + r.status + ': ' + txt.slice(0, 200);
  console.log(st); return st;
}


const __st = await qrPreview(false);
output.set('status', __st);
