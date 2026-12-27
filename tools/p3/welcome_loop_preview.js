// DESK P3 one-off: Welcome aboard (live script 37b371bd1c68) with the LOOPING header from branch desk-p3-previews; PREVIEW draft only, never sent.
// 🖼️ Dec 25 2026 (P3, relays recU2Mb4lC4B8kP9l + rec8GhIEQndvYXltV, Chris: 'It should come off the header picture on all of them'): no link on the big header picture. Nothing else changed.
// 🖼️ Dec 25 2026 (P3): NEW partners get the Welcome aboard header (see 'WELCOME ABOARD HEADER' below), DRAFT until Chris's yes on its preview.
// 🏷️ PM TITLE (P1, Dec 22 2026, Chris, DESK RELAY recZUiHAwer2XBVaB): the PM's title comes from ONE place, 🎛️ PM SETTINGS rows
// title.client (client emails) and title.partner (partner / installer emails), Chris only. No template keeps its own copy.
const PM_TITLE = {client: '', partner: ''};
try { const __pmtQ = await base.getTable('tblrVn898qlCNo878').selectRecordsAsync({fields: ['fldGtaf7STRt1Rkv1', 'fldJiuhIxtnpeZl6v']}); for (const r of __pmtQ.records) { const k = r.getCellValueAsString('fldGtaf7STRt1Rkv1').trim(); if (k === 'title.client' || k === 'title.partner') PM_TITLE[k.slice(6)] = r.getCellValueAsString('fldJiuhIxtnpeZl6v').trim(); } } catch (e) { console.log('PM title read: ' + e); }
// 🔧 Dec 15 2026 (Chris, relay recL5zPz4WlLwiE4C, desk 4.2): removed the EX_OPS 'temporary password and private portal link' edit (those words left the template on Dec 11) and refreshed WANT fingerprints; every welcome email was blocked since Dec 11.
// ⬛ Dec 11 2026 (Chris, relay recFKWMprjn02a3Ua, desk 4.2): hidden preview-text block removed from the branded template (Missive's draft editor showed it as a small black box above the email).
// 📱 ANTI-SWIPE FRAME (Cornelius 4.5, Dec 11 2026, Chris, DESK RELAY reciH7uwmWd5Kkfp3): every branded AGC email leaves inside the outer full-width
// frame (black, width 100%, overflow hidden), so phones can't swipe it sideways. Added at the Missive call, so the templates (and any fingerprints) stay as they are.
{ const __afF = globalThis.fetch; globalThis.fetch = (u, o) => { try { if (/missiveapp\.com\/v1\/drafts\/?$/.test(String(u)) && o && /POST/i.test(String(o.method)) && typeof o.body === 'string') {
  const j = JSON.parse(o.body), ds = j && j.drafts; let ch = false;
  for (const d of (Array.isArray(ds) ? ds : ds ? [ds] : [])) { const b = d && d.body;
    if (typeof b !== 'string' || !/bgcolor="#000000"/i.test(b) || !/#0b0c0e|agc-email-hero|class="outer"/i.test(b) || /max-width:100%; overflow:hidden;">/.test(b)) continue;
    const OPEN = '<div style="background:#000000; width:100%; max-width:100%; overflow:hidden;">', bo = /<body\b[^>]*>/i.exec(b), bc = b.toLowerCase().lastIndexOf('</body>');
    d.body = bo && bc > bo.index ? b.slice(0, bo.index + bo[0].length) + OPEN + b.slice(bo.index + bo[0].length, bc) + '</div>' + b.slice(bc) : OPEN + b + '</div>';
    ch = true; }
  if (ch) o = Object.assign({}, o, {body: JSON.stringify(j)}); } } catch (e) { console.log('anti-swipe frame: ' + e); } return __afF(u, o); }; }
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
// 🧵 THREAD GUARD (Dec 10 2026, Chris, desk 4.1: "make sure installer emails can never thread into a client conversation"). Sits at the very TOP
// of the script, so every Missive draft the script makes passes through it. An INSTALLER draft (a recipient is on AGC INSTALLERS and nobody is
// client only) that would go INTO an existing conversation is checked first: if anyone outside AGC on that conversation is a client (AGC CLIENTS),
// or is not an installer and not on this draft (other than the installer's own company domain), or the conversation already carries a client
// email from AGC (statement, estimate, quick reply, close-out, manifest, PO), or it cannot be read, the draft becomes a NEW email to the
// installer instead (no conversation, no references, subject without Re:). Never sends, never deletes. Client drafts are not touched.
{ const __tgNF = globalThis.fetch; const __tg = {inst: null, cli: null};
  const tS = v => (v == null ? '' : String(v)).trim(), tL = v => tS(v).toLowerCase();
  const tEM = /[A-Z0-9._%+'-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
  const tAGC = /@(americangraphiccontractors|canadiangraphiccontractors)\.com$/i;
  const tJUNK = /(no-?reply|do-?not-?reply|mailer-daemon|postmaster|notifications?@|bounce|airtableemail\.com|missiveapp\.com)/i;
  const tFREE = /@(gmail|googlemail|outlook|hotmail|live|msn|yahoo|ymail|icloud|me|aol|shaw|telus|rogers|bell|sympatico|videotron|cogeco|proton|protonmail)\./i;
  const tCLIENTMAIL = /payment due|statement|estimate|quick reply|transmission received|project complete|mission complete|shipping manifest|purchase order|google review/i;
  const tLoad = async () => { if (__tg.inst) return; __tg.inst = new Set(); __tg.cli = new Set();
    try { const it = base.getTable('tblMBJZ7INhXhjDAC'); const fs = ['fldNqCuxttmg4GsWn', 'fldkLrALWIYKGHBVz', 'fldOMIuWzg3rkB4Vh', 'fldnUmzSr1l6FPFkc', 'fldd9fpU9EXX8C8HM', 'fldB4gpgkg6jC5SiT'].filter(f => { try { it.getField(f); return true; } catch (e) { return false; } });
      const q = await it.selectRecordsAsync({fields: fs}); for (const r of q.records) for (const f of fs) for (const e of (tS(r.getCellValueAsString(f)).match(tEM) || [])) __tg.inst.add(tL(e)); } catch (e) { console.log('thread guard installers: ' + e); }
    try { const ct = base.getTable('tbluPxLbv2umXMK01'); const q = await ct.selectRecordsAsync({fields: ['fldpi1M74PzpRsBWW']}); for (const r of q.records) for (const e of (tS(r.getCellValueAsString('fldpi1M74PzpRsBWW')).match(tEM) || [])) __tg.cli.add(tL(e)); } catch (e) { console.log('thread guard clients: ' + e); }
    try { const pt = base.getTable('tblziZ2NmNH2m3HfJ'); const q = await pt.selectRecordsAsync({fields: ['fldJFGiZPQGFTXGue', 'fldEYzpazBcehScV2']}); for (const r of q.records) for (const f of ['fldJFGiZPQGFTXGue', 'fldEYzpazBcehScV2']) for (const e of (tS(r.getCellValueAsString(f)).match(tEM) || [])) __tg.cli.add(tL(e)); } catch (e) { console.log('thread guard project clients: ' + e); }
  };
  globalThis.fetch = async (u, o) => {
    try { if (/missiveapp\.com\/v1\/drafts\/?$/.test(String(u)) && o && /POST/i.test(String(o.method)) && typeof o.body === 'string') {
      const j = JSON.parse(o.body), d = j && j.drafts;
      const cv = d && d.conversation ? tS(typeof d.conversation === 'object' ? d.conversation.id : d.conversation) : '';
      if (cv && !d.send) {
        const rcp = [...(d.to_fields || []), ...(d.cc_fields || []), ...(d.bcc_fields || [])].map(x => tL(x && x.address)).filter(a => a && !tAGC.test(a));
        await tLoad();
        const instDraft = rcp.some(a => __tg.inst.has(a)) && !rcp.some(a => __tg.cli.has(a) && !__tg.inst.has(a));
        if (instDraft) {
          const doms = new Set(rcp.filter(a => __tg.inst.has(a) && !tFREE.test(a)).map(a => a.split('@')[1]));
          let why = '';
          const mr = await __tgNF('https://public.missiveapp.com/v1/conversations/' + encodeURIComponent(cv) + '/messages?limit=10', {headers: o.headers || {}});
          if (!mr.ok) why = 'the conversation could not be read (' + mr.status + ')';
          else { const ms = ((await mr.json()).messages || []).filter(m => m && !m.draft);
            const who = [...new Set(ms.flatMap(m => [m.from_field, ...(m.to_fields || []), ...(m.cc_fields || [])]).map(f => tL(f && f.address)).filter(a => a && !tAGC.test(a) && !tJUNK.test(a)))];
            const cliOnly = who.find(a => __tg.cli.has(a) && !__tg.inst.has(a));
            const stranger = who.find(a => !__tg.inst.has(a) && !rcp.includes(a) && !doms.has(a.split('@')[1]));
            const agcClientMail = ms.find(m => tAGC.test(tS(m.from_field && m.from_field.address)) && tCLIENTMAIL.test(tS(m.subject) + ' ' + tS(m.preview)) && (m.to_fields || []).some(t => { const a = tL(t && t.address); return __tg.cli.has(a) || /^accounting@/i.test(tS(m.from_field && m.from_field.address)); }));
            if (cliOnly) why = 'client ' + cliOnly + ' is on it';
            else if (stranger) why = stranger + ' (not an installer on this email) is on it';
            else if (agcClientMail) why = 'it holds a client email from AGC (' + tS(agcClientMail.subject).slice(0, 60) + ')'; }
          if (why) { delete d.conversation; delete d.references; d.subject = tS(d.subject).replace(/^((re|fw|fwd|tr)\s*:\s*)+/i, '');
            o = Object.assign({}, o, {body: JSON.stringify(j)}); globalThis.__agcThreadGuard = '🧵 THREAD GUARD: installer draft kept out of conversation ' + cv + ' (' + why + '), made as a new email';
            console.log(globalThis.__agcThreadGuard); }
        } } } } catch (e) { console.log('thread guard: ' + (e && e.message || e)); }
    return __tgNF(u, o);
  }; }

// 🏷️ SENDER NAME RULE (Dec 8 2026, Chris): every Missive email from projects@ shows "Team AGC", every one from accounting@ shows "AGC Accounting".
// Any other AGC address keeps its own name unless it is blank or says "American Graphic Contractors", which becomes Team AGC. Runs closest to Missive, so it has the last word.
{ const __agcNF = globalThis.fetch; globalThis.fetch = (u, o) => { try { if (/missiveapp\.com\/v1\/(drafts|messages)\/?$/.test(String(u)) && o && /POST/i.test(String(o.method)) && typeof o.body === 'string') {
  const j = JSON.parse(o.body), d = j && (j.drafts || j.messages), a = String(d && d.from_field && d.from_field.address || '').toLowerCase(), n = String(d && d.from_field && d.from_field.name || '');
  const want = /^accounting@/.test(a) ? 'AGC Accounting' : (/^projects@/.test(a) || !n.trim() || /american graphic contractors|canadian graphic contractors/i.test(n)) ? 'Team AGC' : n;
  if (d && /@(americangraphiccontractors|canadiangraphiccontractors)\.com$/.test(a) && n !== want) { d.from_field = Object.assign({}, d.from_field, {name: want}); o = Object.assign({}, o, {body: JSON.stringify(j)}); } } } catch (e) {}
  return __agcNF(u, o); }; }
// 🚀 PARTNER PORTAL WELCOME (Chris, Dec 3 2026) · button "Send Onboarding Email To New Vendor" ticks "Onboarding Email Sent To Vendor?"
// NEW partner (0-1 real projects as installer; master / cancelled / test projects not counted):
//   reply in the thread of their latest SENT installation / quote request (DRAFT LOG), from projects@ as that PM.
//   No request on file -> new thread from projects@. Request not sent yet -> held (note in the thread + task), click again later.
// EXISTING partner (2+ real projects): new thread from projects@, "Big news" version with job count + partner since.
// Sends for real (send: true). No temp password and no own password -> no email, task instead.
// Never on hands-off projects 17329, 17334, 19043, 19072. Writing rules: no dashes, no photos, never ends with Thanks.
const TEST_ONLY = false;                         // Dec 6 2026 (Chris): new welcome email for EVERYONE, old Make email retired
const TEST_IDS = ['rec2oUAo2Nv9Xqqoj', 'recClabVoRcRrJWlS']; // Test Testerson records
const FORCE = {"rec2oUAo2Nv9Xqqoj": "new", "recClabVoRcRrJWlS": "existing"};                                  // test only: {recId: 'new' | 'existing'}
const PREVIEW_PW = 'yes'; // P3 one-off preview (Dec 27 2026, relay recd8X5Uz4FVTpZOL): looping hero test, draft to the test inbox only // desk Alfred test hook: 'yes' = one DRAFT (never sent) of the NEW partner welcome for Test Testerson to Chris's test inbox: no cc, no thread, no logs, no task. Always '' when published.
const OLD_MAKE = 'https://hook.us2.make.com/4gd91sb7o03bj2zh2acsft5iqwa2gnse'; // old SendGrid email (used for others while TEST_ONLY)
const HANDS_OFF = ['17329', '17334', '19043', '19072'];
const API = 'https://public.missiveapp.com/v1';
const FROM = {address: 'projects@americangraphiccontractors.com', name: 'Team AGC'}; // Dec 6 2026: sender name Team AGC (Chris's rule)
const DICT = [["~Z", "&#847;&zwnj;&nbsp;".repeat(40)], ["~F", "font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif;"], ["~T", "role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\""], ["~P", "role=\"presentation\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\""]];
const unpack = s => DICT.reduce((a, [k, v]) => a.split(k).join(v), s);
const PN = `<!DOCTYPE html><html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="X-UA-Compatible" content="IE=edge"><meta name="x-apple-disable-message-reformatting"><meta name="format-detection" content="telephone=no, date=no, address=no, email=no"><meta name="color-scheme" content="dark only"><meta name="supported-color-schemes" content="dark only"><!-- Suggested subject: Welcome aboard, {{FIRST NAME}}. Your AGC portal is ready --><title>Welcome aboard. Your AGC portal is ready</title><!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><style>td,th,div,p,a,h1,h2,h3,span{font-family:Arial,Helvetica,sans-serif !important;}</style><![endif]--><link href="https://fonts.googleapis.com/css2?family=Wix+Madefor+Display:wght@400;500;700;800&display=swap" rel="stylesheet"><style> :root { color-scheme: dark only; supported-color-schemes: dark only; } body { margin:0 !important; padding:0 !important; width:100% !important; background:#000000; } table { border-collapse:separate; mso-table-lspace:0pt; mso-table-rspace:0pt; } img { border:0; outline:none; text-decoration:none; -ms-interpolation-mode:bicubic; } a { text-decoration:none; } .btn:hover { background:#b4dd72 !important; } @media screen and (max-width:620px) { .container { width:100% !important; } .px { padding-left:24px !important; padding-right:24px !important; } .hero-h { font-size:38px !important; line-height:44px !important; letter-spacing:-1.2px !important; } .sec-h { font-size:30px !important; line-height:36px !important; } .hide-m { display:none !important; } .p { font-size:19px !important; line-height:29px !important; } .pl { font-size:20px !important; line-height:31px !important; } .st { font-size:21px !important; line-height:26px !important; } .ck { font-size:19px !important; line-height:26px !important; } .cks { font-size:16px !important; line-height:24px !important; } .btn-full a { font-size:17px !important; } .pw { font-size:34px !important; line-height:42px !important; letter-spacing:3px !important; } .ct { font-size:15px !important; line-height:24px !important; letter-spacing:-0.2px !important; } .ctp { padding:16px 18px !important; } .btn-full { width:100% !important; } .btn-full a { display:block !important; padding:24px 10px !important; text-align:center !important; } } </style></head><body style="margin:0; padding:0; background:#000000;" bgcolor="#000000"><table ~T bgcolor="#000000" style="background:#000000;"><tr><td align="center" style="padding:28px 12px 40px 12px;"><table role="presentation" class="container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px; max-width:600px;"><tr><td style="padding:0 0 32px 0;"><table ~T bgcolor="#0b0c0e" style="background:#0b0c0e; border:1px solid #232428; border-radius:16px;"><tr><td class="px" style="padding:16px 24px;"><table ~P><tr><td valign="middle" style="padding-right:14px;"><a href="https://www.agcflow.com" target="_blank"><img src="https://static.wixstatic.com/media/5dd3dc_40827cf919964c68927194f4c4de0976~mv2.png" width="47" height="48" alt="AGC" style="display:block; width:47px; height:48px; border:0;"></a></td><td valign="middle" class="f" style="~F font-size:14px; line-height:18px; font-weight:800; color:#ffffff; letter-spacing:2px; text-transform:uppercase;">American Graphic<br><span style="color:#8a8a92;">Contractors</span></td></tr></table></td><td align="right" class="hide-m" style="padding:16px 24px 16px 0;"><table ~P><tr><td class="f" style="padding:9px 16px; border:1px solid #2e2f34; border-radius:999px; ~F font-size:13px; font-weight:800; letter-spacing:2px; color:#ffffff; text-transform:uppercase; white-space:nowrap;"><span style="color:#92C64B;">&#9679;</span>&nbsp; Partner Portal</td></tr></table></td></tr></table></td></tr><tr><td><table ~T bgcolor="#0b0c0e" style="background:#0b0c0e; border:1px solid #232428; border-radius:24px;"><tr><td style="padding:0; font-size:0; line-height:0;"><img src="https://static.wixstatic.com/media/5dd3dc_c86d6b5a832249218ace169d3f63db36~mv2.png/v1/fill/w_1200,h_400,al_c,q_85,enc_jpg/agc-email-hero.jpg" width="598" alt="AGC partner network across the US and Canada" style="display:block; width:100%; max-width:598px; height:auto; border:0; border-radius:23px 23px 0 0;"></td></tr><tr><td class="px" style="padding:44px 48px 0 48px;"><h1 class="f hero-h" style="margin:0; ~F font-size:36px; line-height:42px; font-weight:800; letter-spacing:-1.2px; color:#ffffff;">Welcome <span style="white-space:nowrap;">aboard, {{FIRST NAME}}<span style="color:#92C64B;">.</span></span></h1><h1 class="f hero-h" style="margin:4px 0 0 0; ~F font-size:36px; line-height:44px; font-weight:800; letter-spacing:-1.2px; color:#5e5e66;">Cleared <span style="white-space:nowrap;">for launch.</span></h1></td></tr><tr><td class="px" style="padding:24px 48px 0 48px;"><p class="f pl" style="margin:0px 0 0 0; ~F font-size:18px; line-height:28px; color:#c0c0c0;"><strong style="color:#ffffff;">{{COMPANY}}</strong> just joined the AGC crew. Your jobs, files, paperwork and invoices all orbit one place: your Partner Portal.</p></td></tr><tr><td class="px" align="center" style="padding:32px 48px 0 48px;"><table role="presentation" class="btn-full" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;"><tr><td align="center" bgcolor="#92C64B" style="border-radius:999px; background:#92C64B;"><!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="{{VENDOR PORTAL LINK}}" style="height:58px;v-text-anchor:middle;width:280px;" arcsize="50%" stroke="f" fillcolor="#92C64B"><w:anchorlock/><center style="color:#ffffff;font-family:Arial,sans-serif;font-size:16px;font-weight:bold;letter-spacing:2px;">OPEN MY PORTAL</center></v:roundrect><![endif]--><!--[if !mso]><!--><a class="btn f" href="{{VENDOR PORTAL LINK}}" target="_blank" style="display:inline-block; padding:20px 44px; ~F font-size:16px; line-height:18px; font-weight:800; letter-spacing:2px; text-transform:uppercase; color:#ffffff; background:#92C64B; border-radius:999px;">Open my portal</a><!--<![endif]--></td></tr></table></td></tr><!--PWBOX--><tr><td class="px" style="padding:36px 48px 0 48px;"><table ~T bgcolor="#000000" style="background:#000000; border:1px solid #2e2f34; border-radius:18px;"><tr><td align="center" class="f" style="padding:26px 20px 28px 20px; ~F"><p style="margin:0 0 10px 0; font-size:13px; font-weight:800; letter-spacing:2.5px; text-transform:uppercase; color:#92C64B;">Temporary password</p><p class="pw" style="margin:0; font-family:'SFMono-Regular', Menlo, Consolas, 'Courier New', monospace; font-size:34px; line-height:42px; font-weight:700; letter-spacing:4px; color:#ffffff; word-break:break-all;">{{PORTAL TEMP PASSWORD}}</p></td></tr></table></td></tr><!--/PWBOX--><tr><td class="px" style="padding:16px 48px 44px 48px;"><p class="f p" style="margin:0px 0 0 0; ~F font-size:17px; line-height:26px; color:#8a8a92;">&#128274;&nbsp; Private to you. Please don&rsquo;t forward this email.</p></td></tr></table></td></tr><tr><td height="14" style="height:14px; line-height:14px; font-size:0;">&nbsp;</td></tr><tr><td><table ~T bgcolor="#0b0c0e" style="background:#0b0c0e; border:1px solid #232428; border-radius:24px;"><tr><td class="px" style="padding:40px 48px 40px 48px;"><h2 class="f sec-h" style="margin:0 0 0px 0; ~F font-size:28px; line-height:34px; font-weight:800; letter-spacing:-0.8px; color:#ffffff;">Three steps to liftoff.</h2><table ~T style="margin-top:28px;"><tr><td width="46" valign="top" align="center" style="width:46px;"><table ~P><tr><td width="38" height="38" align="center" valign="middle" class="f" style="width:38px; height:38px; border:2px solid #92C64B; border-radius:999px; ~F font-size:16px; font-weight:800; color:#92C64B;">3</td></tr></table></td><td width="20" style="width:20px;">&nbsp;</td><td valign="top" style="padding:6px 0 0 0;"><p class="f" style="margin:0 0 6px 0; ~F font-size:19px; line-height:24px; font-weight:800; color:#ffffff;" class="st">Open your link</p><p class="f p" style="margin:0px 0 0 0; ~F font-size:17px; line-height:26px; color:#c0c0c0;">Tap the Open my portal button, on your phone or computer.</p></td></tr><tr><td colspan="3" height="22" style="height:22px; font-size:0; line-height:22px;">&nbsp;</td></tr><tr><td width="46" valign="top" align="center" style="width:46px;"><table ~P><tr><td width="38" height="38" align="center" valign="middle" class="f" style="width:38px; height:38px; border:2px solid #92C64B; border-radius:999px; ~F font-size:16px; font-weight:800; color:#92C64B;">2</td></tr></table></td><td width="20" style="width:20px;">&nbsp;</td><td valign="top" style="padding:6px 0 0 0;"><p class="f" style="margin:0 0 6px 0; ~F font-size:19px; line-height:24px; font-weight:800; color:#ffffff;" class="st">Enter your temporary password</p><p class="f p" style="margin:0px 0 0 0; ~F font-size:17px; line-height:26px; color:#c0c0c0;">Type it exactly as shown above. You only need it once.</p></td></tr><tr><td colspan="3" height="22" style="height:22px; font-size:0; line-height:22px;">&nbsp;</td></tr><tr><td width="46" valign="top" align="center" style="width:46px;"><table ~P><tr><td width="38" height="38" align="center" valign="middle" class="f" style="width:38px; height:38px; border:2px solid #92C64B; border-radius:999px; ~F font-size:16px; font-weight:800; color:#92C64B;">1</td></tr></table></td><td width="20" style="width:20px;">&nbsp;</td><td valign="top" style="padding:6px 0 0 0;"><p class="f" style="margin:0 0 6px 0; ~F font-size:19px; line-height:24px; font-weight:800; color:#ffffff;" class="st">Create your own password</p><p class="f p" style="margin:0px 0 0 0; ~F font-size:17px; line-height:26px; color:#c0c0c0;">That&rsquo;s it. You&rsquo;re in.</p></td></tr></table></td></tr></table></td></tr><tr><td height="14" style="height:14px; line-height:14px; font-size:0;">&nbsp;</td></tr><tr><td><table ~T bgcolor="#0b0c0e" style="background:#0b0c0e; border:1px solid #232428; border-radius:24px;"><tr><td class="px" style="padding:40px 48px 40px 48px;"><h2 class="f sec-h" style="margin:0 0 12px 0; ~F font-size:28px; line-height:34px; font-weight:800; letter-spacing:-0.8px; color:#ffffff;">Pre-flight checklist.</h2><p class="f p" style="margin:0px 0 0 0; ~F font-size:17px; line-height:26px; color:#c0c0c0;">Finish these under <span style="color:#ffffff; font-weight:700;">My Profile</span> before your first mission. This is what gets you paid.</p><table ~T style="margin-top:20px;"><tr><td style="border-top:1px solid #232428; padding:14px 0;"><table ~T><tr><td width="40" valign="top" style="padding-top:4px;"><table ~P><tr><td width="20" height="20" style="width:20px; height:20px; border:2px solid #92C64B; border-radius:6px; font-size:0; line-height:0;">&nbsp;</td></tr></table></td><td valign="top" class="f" style="~F font-size:17px; line-height:24px; color:#ffffff; font-weight:700;" class="ck">Basic information</td></tr></table></td></tr><tr><td style="border-top:1px solid #232428; padding:14px 0;"><table ~T><tr><td width="40" valign="top" style="padding-top:4px;"><table ~P><tr><td width="20" height="20" style="width:20px; height:20px; border:2px solid #92C64B; border-radius:6px; font-size:0; line-height:0;">&nbsp;</td></tr></table></td><td valign="top" class="f" style="~F font-size:17px; line-height:24px; color:#ffffff; font-weight:700;" class="ck">Contractor agreement</td></tr></table></td></tr><tr><td style="border-top:1px solid #232428; padding:14px 0;"><table ~T><tr><td width="40" valign="top" style="padding-top:4px;"><table ~P><tr><td width="20" height="20" style="width:20px; height:20px; border:2px solid #92C64B; border-radius:6px; font-size:0; line-height:0;">&nbsp;</td></tr></table></td><td valign="top" class="f" style="~F font-size:17px; line-height:24px; color:#ffffff; font-weight:700;" class="ck">Banking details</td></tr></table></td></tr><tr><td style="border-top:1px solid #232428; padding:14px 0;"><table ~T><tr><td width="40" valign="top" style="padding-top:4px;"><table ~P><tr><td width="20" height="20" style="width:20px; height:20px; border:2px solid #92C64B; border-radius:6px; font-size:0; line-height:0;">&nbsp;</td></tr></table></td><td valign="top" class="f" style="~F font-size:17px; line-height:24px; color:#ffffff; font-weight:700;" class="ck">Certificate of insurance</td></tr></table></td></tr><tr><td style="border-top:1px solid #232428; border-bottom:1px solid #232428; padding:14px 0;"><table ~T><tr><td width="40" valign="top" style="padding-top:4px;"><table ~P><tr><td width="20" height="20" style="width:20px; height:20px; border:2px solid #92C64B; border-radius:6px; font-size:0; line-height:0;">&nbsp;</td></tr></table></td><td valign="top" class="f" style="~F font-size:17px; line-height:24px; color:#ffffff; font-weight:700;" class="ck">Tax form<br><span class="cks" style="font-size:14px; line-height:21px; font-weight:400; color:#8a8a92;"><span style="white-space:nowrap;">W-9</span> for US partners, <span style="white-space:nowrap;">W-8BEN</span> or <span style="white-space:nowrap;">W-8BEN-E</span> for Canadian partners</span></td></tr></table></td></tr></table></td></tr></table></td></tr><tr><td height="14" style="height:14px; line-height:14px; font-size:0;">&nbsp;</td></tr><tr><td><table ~T bgcolor="#0b0c0e" style="background:#0b0c0e; border:1px solid #232428; border-radius:24px;"><tr><td class="px" style="padding:40px 48px 42px 48px;"><h2 class="f sec-h" style="margin:0 0 14px 0; ~F font-size:28px; line-height:34px; font-weight:800; letter-spacing:-0.8px; color:#ffffff;">Need ground control?</h2><p class="f p" style="margin:0px 0 0 0; ~F font-size:17px; line-height:26px; color:#c0c0c0;">Call <a href="tel:+18773957435" style="color:#ffffff; font-weight:800; white-space:nowrap;">1 (877) 395-7435</a> or email</p><p class="f" style="margin:2px 0 0 0; ~F font-size:17px; line-height:26px; white-space:nowrap;"><a class="ct" href="mailto:projects@americangraphiccontractors.com" style="color:#ffffff; font-weight:800; white-space:nowrap;">projects@americangraphiccontractors.com</a></p><p class="f p" style="margin:24px 0 0 0; ~F font-size:17px; line-height:26px; color:#c0c0c0;">Welcome to the crew,<br><strong style="color:#ffffff;">{{SIGN OFF NAME}}</strong></p></td></tr></table></td></tr><tr><td height="14" style="height:14px; line-height:14px; font-size:0;">&nbsp;</td></tr><tr><td align="center" style="padding:26px 24px 0 24px;"><a href="https://www.agcflow.com" target="_blank"><img src="https://static.wixstatic.com/media/5dd3dc_40827cf919964c68927194f4c4de0976~mv2.png" width="44" height="45" alt="AGC" style="display:block; width:44px; height:45px; border:0; margin:0 auto;"></a></td></tr><tr><td align="center" class="f" style="padding:14px 24px 0 24px; ~F"><p style="margin:0 0 6px 0; font-size:22px; line-height:28px; font-weight:800; letter-spacing:-0.6px; color:#ffffff;">One Partner. <span style="color:#5e5e66;">Every Location<span style="color:#92C64B;">.</span></span></p><p style="margin:0 0 18px 0; font-size:15px; line-height:24px;"><a href="https://www.agcflow.com" target="_blank" style="color:#c0c0c0; text-decoration:underline;">agcflow.com</a><br><span style="color:#8a8a92; text-decoration:none;">American Graphic Contractors LLC, 30 N Gould St Ste R, Sheridan, WY 82801, USA</span></p></td></tr><tr><td align="center" class="px f" style="padding:22px 36px 0 36px; border-top:1px solid #1a1b1e; ~F font-size:15px; line-height:23px; color:#8a8a92;"> Button not working? Copy this into your browser:<br><a href="{{VENDOR PORTAL LINK}}" target="_blank" style="color:#c0c0c0; word-break:break-all;">{{VENDOR PORTAL LINK}}</a></td></tr></table></td></tr></table></body></html> `;
const EX_OPS = [["Welcome aboard, {{FIRST NAME}}. Your AGC portal is ready --><title>Welcome aboard. Your AGC p", "Big news, {{FIRST NAME}}. Your new AGC portal is ready --><title>Your new AGC Partner P"], ["Welcome <span style=\"white-space:nowrap;\">aboard", "Big <span style=\"white-space:nowrap;\">news"], ["Cleared <span style=\"white-space:nowrap;\">for launch", "Your new portal <span style=\"white-space:nowrap;\">has landed"], ["just joined the AGC crew. Your jobs, files, paperwork and invoices all orbit one place: your Partner Portal.</p", "is already on the AGC crew, so there is nothing to sign up for. We built you a brand new Partner Portal, and it&rsquo;s ready for you now.</p></td></tr><tr><td class=\"px\" style=\"padding:24px 48px 0 48px;\"><table ~T><tr><td class=\"stat\" width=\"48%\" valign=\"top\" style=\"border:1px solid #2e2f34; border-radius:16px; padding:18px 20px;\"><p class=\"f\" style=\"margin:0; ~F font-size:32px; line-height:36px; font-weight:800; letter-spacing:-1px; color:#ffffff;\">{{JOB COUNT}}</p><p class=\"f\" style=\"margin:4px 0 0 0; ~F font-size:12px; line-height:16px; font-weight:800; letter-spacing:2px; text-transform:uppercase; color:#92C64B;\">{{JOB WORD}} with AGC</p></td><td width=\"4%\" style=\"width:4%; min-width:10px; font-size:0; line-height:0;\">&nbsp;</td><td class=\"stat\" width=\"48%\" valign=\"top\" style=\"border:1px solid #2e2f34; border-radius:16px; padding:18px 20px;\"><p class=\"f\" style=\"margin:0; ~F font-size:32px; line-height:36px; font-weight:800; letter-spacing:-1px; color:#ffffff;\">{{PARTNER SINCE}}</p><p class=\"f\" style=\"margin:4px 0 0 0; ~F font-size:12px; line-height:16px; font-weight:800; letter-spacing:2px; text-transform:uppercase; color:#92C64B;\">Partner since</p></td></tr></table"], [":0 0 12px 0;", ":0 0 0px 0;"], ["Pre-flight checklist.</h2", "What&rsquo;s new on board.</h2><table ~T><tr><td style=\"padding-top:22px;\"><table ~T><tr><td style=\"border-left:3px solid #92C64B; padding:2px 0 2px 22px;\"><p class=\"f st\" style=\"margin:0 0 4px 0; ~F font-size:19px; line-height:24px; font-weight:800; color:#ffffff;\">Every job in one place</p"], ["Finish these under <span style=\"color:#ffffff; font-weight:700;\">My Profile</span> before your first mission. This is what gets you paid.</p><table ~T style=\"margin-top:20px;\"><tr><td style=\"border-top:1px solid #232428; padding:14px 0;\"><table ~T><tr><td width=\"40\" valign=\"top\" style=\"padding-top:4px;\"><table ~P><tr><td width=\"20\" height=\"20\" style=\"width:20px; height:20px; border:2px solid #92C64B; border-radius:6px; font-size:0; line-height:0;\">&nbsp;</td></tr></table></td><td valign=\"top\" class=\"f\" style=\"~F font-size:17px; line-height:24px; color:#ffffff; font-weight:700;\" class=\"ck\">Basic information</td></tr></table></td></tr><tr><td style=\"border-top:1px solid #232428; padding:14px 0;\"><table ~T><tr><td width=\"40\" valign=\"top\" style=\"padding-top:4px;\"><table ~P><tr><td width=\"20\" height=\"20\" style=\"width:20px; height:20px; border:2px solid #92C64B; border-radius:6px; font-size:0; line-height:0;\">&nbsp;</td></tr></table></td><td valign=\"top\" class=\"f\" style=\"~F font-size:17px; line-height:24px; color:#ffffff; font-weight:700;\" class=\"ck\">Contractor agreement</td></tr></table></td></tr><tr><td style=\"border-top:1px solid #232428; padding:14px 0;\"><table ~T><tr><td width=\"40\" valign=\"top\" style=\"padding-top:4px;\"><table ~P><tr><td width=\"20\" height=\"20\" style=\"width:20px; height:20px; border:2px solid #92C64B; border-radius:6px; font-size:0; line-height:0;\">&nbsp;</td></tr></table></td><td valign=\"top\" class=\"f\" style=\"~F font-size:17px; line-height:24px; color:#ffffff; font-weight:700;\" class=\"ck\">Banking details</td></tr></table></td></tr><tr><td style=\"border-top:1px solid #232428; padding:14px 0;\"><table ~T><tr><td width=\"40\" valign=\"top\" style=\"padding-top:4px;\"><table ~P><tr><td width=\"20\" height=\"20\" style=\"width:20px; height:20px; border:2px solid #92C64B; border-radius:6px; font-size:0; line-height:0;\">&nbsp;</td></tr></table></td><td valign=\"top\" class=\"f\" style=\"~F font-size:17px; line-height:24px; color:#ffffff; font-weight:700;\" class=\"ck\">Certificate of insurance</td></tr></table></td></tr><tr><td style=\"border-top:1px solid #232428; border-bottom:1px solid #232428; padding:14px 0;\"><table ~T><tr><td width=\"40\" valign=\"top\" style=\"padding-top:4px;\"><table ~P><tr><td width=\"20\" height=\"20\" style=\"width:20px; height:20px; border:2px solid #92C64B; border-radius:6px; font-size:0; line-height:0;\">&nbsp;</td></tr></table></td><td valign=\"top\" class=\"f\" style=\"~F font-size:17px; line-height:24px; color:#ffffff; font-weight:700;\" class=\"ck\">Tax form<br><span class=\"cks\" style=\"font-size:14px; line-height:21px; font-weight:400; color:#8a8a92;\"><span style=\"white-space:nowrap;\">W-9</span> for US partners, <span style=\"white-space:nowrap;\">W-8BEN</span> or <span style=\"white-space:nowrap;\">W-8BEN-E</span> for Canadian partners</span", "Install dates, store addresses, scope and files. No more digging through email.</p></td></tr></table></td></tr><tr><td style=\"padding-top:22px;\"><table ~T><tr><td style=\"border-left:3px solid #92C64B; padding:2px 0 2px 22px;\"><p class=\"f st\" style=\"margin:0 0 4px 0; ~F font-size:19px; line-height:24px; font-weight:800; color:#ffffff;\">Track your shipments</p><p class=\"f p\" style=\"margin:0px 0 0 0; ~F font-size:17px; line-height:26px; color:#c0c0c0;\">Tracking numbers sit right on each job, so you know when the graphics land.</p></td></tr></table></td></tr><tr><td style=\"padding-top:22px;\"><table ~T><tr><td style=\"border-left:3px solid #92C64B; padding:2px 0 2px 22px;\"><p class=\"f st\" style=\"margin:0 0 4px 0; ~F font-size:19px; line-height:24px; font-weight:800; color:#ffffff;\">Invoice from the job site</p><p class=\"f p\" style=\"margin:0px 0 0 0; ~F font-size:17px; line-height:26px; color:#c0c0c0;\">Upload your invoice for a finished job straight from your phone.</p></td></tr></table></td></tr><tr><td style=\"padding-top:22px;\"><table ~T><tr><td style=\"border-left:3px solid #92C64B; padding:2px 0 2px 22px;\"><p class=\"f st\" style=\"margin:0 0 4px 0; ~F font-size:19px; line-height:24px; font-weight:800; color:#ffffff;\">Ask ALFRED, any time</p><p class=\"f p\" style=\"margin:0px 0 0 0; ~F font-size:17px; line-height:26px; color:#c0c0c0;\">Our assistant answers questions about your own jobs and profile, day or night.</p"], [">Welcome to ", ">Good to have you on "]];
// fingerprints: if the text above is not exactly what was tested, nothing is sent
const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16); };
const PARTS = n => Array.from({length: n}, (_, i) => fnv(PN.slice(Math.floor(i * PN.length / n), Math.floor((i + 1) * PN.length / n))));
const WANT = {"len":15935,"pn":"87b7ad86","ops":"5cce0a2f","tplNew":"d3da2152","tplEx":"26eb7ede","parts":["bd3d0635","4ecd3c26","da2074c0","8c13725a","7fc4434d","3d7af221","8e9b6402","711d2b91","1bce558b","4a9e3756","a5910e62","26e21bee"]}; // Dec 27 2026 (P3, relay rec5XBVvS7oXqBmwD): refreshed after "Tap the green button" became "Tap the Open my portal button" (the button is brushed gray). // was: Dec 27 2026 (P3): refreshed after P1's agcflow.com footer + LLC address line (relay recMdfwVFDztggZF9); the template text change is only that footer. // Dec 25 2026 (P3): refreshed for the header picture without its link, the only template change
let PE = '', EDIT_PROBLEM = '';
try { PE = EX_OPS.reduce((h, [f, r]) => { if (h.split(f).length !== 2) throw new Error('template edit not found: ' + f.slice(0, 60)); return h.replace(f, () => r); }, PN); } catch (e) { EDIT_PROBLEM = String(e && e.message || e); }
const TPL_NEW = unpack(PN), TPL_EXISTING = unpack(PE);
const GOT = {len: PN.length, pn: fnv(PN), ops: fnv(JSON.stringify(EX_OPS)), tplNew: fnv(TPL_NEW), tplEx: fnv(TPL_EXISTING)};
const TEMPLATE_OK = ['len', 'pn', 'ops', 'tplNew', 'tplEx'].every(k => String(GOT[k]) === String(WANT[k]));
const TEMPLATE_PROBLEM = TEMPLATE_OK ? '' : (EDIT_PROBLEM ? EDIT_PROBLEM + ' · ' : '') + 'template text differs from the tested copy: ' + JSON.stringify(GOT) + ' · parts ' + PARTS(12).map((h, i) => h === WANT.parts[i] ? 'ok' : 'BAD#' + i).join(',');


const c = input.config();
const S = v => (v == null ? '' : String(v)).trim();
const H = k => ({'Authorization': 'Bearer ' + input.secret(k), 'Content-Type': 'application/json'});
const KEY = {Robert: 'MISSIVE_TOKEN_ROBERT', Randy: 'MISSIVE_TOKEN_RANDY', Chris: 'MISSIVE_TOKEN'};
const esc = t => S(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const today = new Date().toISOString().slice(0, 10);
const EMAILS = v => [...new Set(S(v).toLowerCase().split(/[\s,;]+/).map(x => x.replace(/^mailto:/, '')).filter(x => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(x)))];

const INS = base.getTable('tblMBJZ7INhXhjDAC');
const PRJ = base.getTable('tblziZ2NmNH2m3HfJ');
const LOG = base.getTable('tbl6IH5OrnyW9wghu');
const TASKS = base.getTable('tblnJd0q9GTsfYDyq');

async function task(recId, text, done) {
  try { await TASKS.createRecordAsync({fldXJVLGXZjvRMkLM: text.slice(0, 250), fldg7azRhBZTsixKN: {name: done ? '✅ COMPLETE' : '🎯 TO DO'}, flduxbeNQay04N4CL: [{id: recId}]}); }
  catch (e) { console.log('task: ' + e); }
}
async function onboardLog(rec, line) {
  try { const old = S(rec.getCellValueAsString('fldgcvoEY4jGCTuzY'));
    await INS.updateRecordAsync(rec.id, {fldgcvoEY4jGCTuzY: (today + ' · ' + line + (old ? '\n' + old : '')).slice(0, 90000)}); }
  catch (e) { console.log('onboarding log: ' + e); }
}

async function main() {
  const rec = await INS.selectRecordAsync(PREVIEW_PW ? 'rec2oUAo2Nv9Xqqoj' : c.recordId, {fields: ['fld1tWSQG0N6eUkAy', 'fldy6FqMqAnbn3aAY', 'fldNqCuxttmg4GsWn', 'fldkLrALWIYKGHBVz', 'fldOMIuWzg3rkB4Vh',
    'fldnUmzSr1l6FPFkc', 'fldd9fpU9EXX8C8HM', 'fldB4gpgkg6jC5SiT', 'fldCruLA8P1U5UVyj', 'fldSkkuV12oeX0xBe', 'fldsx2u4ucwBjXC4b', 'fldOwk1SeW6c3SNTQ', 'fldQLlvtjUIBKvRnN',
    'fldHq4PLl43USTui5', 'fldgcvoEY4jGCTuzY']});
  if (!rec) return '❌ installer record not found';
  const first = S(rec.getCellValueAsString('fldy6FqMqAnbn3aAY')) || 'there';
  const fullCo = S(rec.getCellValueAsString('fld1tWSQG0N6eUkAy'));
  const company = fullCo.includes(' - ') ? fullCo.slice(0, fullCo.lastIndexOf(' - ')).trim() : fullCo; // "Anderson Signs - Calgary" -> "Anderson Signs"

  // ---- test mode: everyone except Test Testerson keeps the old Make email
  if (TEST_ONLY && !TEST_IDS.includes(rec.id)) {
    const email = S(rec.getCellValueAsString('fldNqCuxttmg4GsWn'));
    if (!email || !S(rec.getCellValueAsString('fldy6FqMqAnbn3aAY'))) throw new Error('Missing first name or email');
    const r = await fetch(OLD_MAKE, {method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({first_name: first, email, vendor_portal_link: S(rec.getCellValueAsString('fldCruLA8P1U5UVyj'))})});
    if (!r.ok) throw new Error('Make webhook returned ' + r.status);
    await task(rec.id, '👷🏻 ONBOARDING EMAIL SENT TO ' + first, true);
    return '↩️ TEST MODE: old Make email sent to ' + email;
  }

  if (!TEMPLATE_OK) throw new Error(TEMPLATE_PROBLEM);
  const to = S(rec.getCellValueAsString('fldNqCuxttmg4GsWn')).toLowerCase();
  const allEmails = [...new Set([to, ...['fldkLrALWIYKGHBVz', 'fldOMIuWzg3rkB4Vh', 'fldnUmzSr1l6FPFkc', 'fldd9fpU9EXX8C8HM', 'fldB4gpgkg6jC5SiT'].flatMap(f => EMAILS(rec.getCellValueAsString(f)))].filter(Boolean))];
  const link = S(rec.getCellValueAsString('fldCruLA8P1U5UVyj'));
  let temp = S(rec.getCellValueAsString('fldSkkuV12oeX0xBe'));
  let hasPw = !!S(rec.getCellValueAsString('fldsx2u4ucwBjXC4b'));
  if (FORCE[rec.id]) { hasPw = false; temp = temp || 'TEST-2026'; } // test only: show the temporary password version
  if (!to) { await task(rec.id, '✋ PORTAL WELCOME NOT SENT · ' + fullCo + ' has no EMAIL 1', false); return '✋ no EMAIL 1'; }
  if (!link) { await task(rec.id, '✋ PORTAL WELCOME NOT SENT · ' + fullCo + ' has no VENDOR PORTAL LINK', false); return '✋ no portal link'; }
  if (!temp && !hasPw) { await task(rec.id, '✋ PORTAL WELCOME NOT SENT · ' + fullCo + ' has no PORTAL TEMP PASSWORD yet. Click the button again once it is there', false);
    await onboardLog(rec, '✋ PORTAL WELCOME not sent: no temporary password'); return '✋ no temp password'; }

  // ---- new or existing: real projects where this partner is the installer
  const ids = [...new Set([...(rec.getCellValue('fldOwk1SeW6c3SNTQ') || []), ...(rec.getCellValue('fldQLlvtjUIBKvRnN') || [])].map(x => x.id))];
  let count = 0, since = '';
  if (ids.length) {
    // Dec 6 2026: selectRecordsAsync takes max 100 record IDs per call (Mark's record crashed here), so read in batches of 100
    const q = {records: []};
    for (let i = 0; i < ids.length; i += 100) q.records.push(...(await PRJ.selectRecordsAsync({recordIds: ids.slice(i, i + 100), fields: ['fld8AMx5M1isDckxq', 'fldX3JuLARQL4lEek', 'fldA1kSKZSDYL7mpp', 'fldurbyGj46GrjeDN', 'fldOMuVU2ZGoCPvsJ']})).records);
    for (const p of q.records) {
      const st = S(p.getCellValueAsString('fld8AMx5M1isDckxq')), nm = S(p.getCellValueAsString('fldX3JuLARQL4lEek'));
      if (/MASTER|CANCELLED|TEST PROJECT/i.test(st) || /\bMASTER\b|\bTEST\b|Sample Project/i.test(nm)) continue;
      count++;
      const d = S(p.getCellValueAsString('fldA1kSKZSDYL7mpp')) || S(p.getCellValueAsString('fldurbyGj46GrjeDN')) || S(p.getCellValueAsString('fldOMuVU2ZGoCPvsJ'));
      const y = (d.match(/\b(20\d\d)\b/) || [])[1]; if (y && (!since || y < since)) since = y;
    }
  }
  if (!since) since = (S(rec.getCellValueAsString('fldHq4PLl43USTui5')).match(/\b(20\d\d)\b/) || [])[1] || today.slice(0, 4);
  let existing = count >= 2;
  if (FORCE[rec.id]) existing = FORCE[rec.id] === 'existing';
  if (existing && count < 2) count = Math.max(count, 2); // forced test only

  // ---- thread + sender
  let key = 'MISSIVE_TOKEN', pm = '', conversation = '', references = [], subject = '', where = 'new thread';
  if (!existing && !PREVIEW_PW) {
    const lq = await LOG.selectRecordsAsync({fields: ['fldkTAm7JwxZdl5tK', 'fldOgZKXI5cZoPK0W', 'fldXiQNJA353BjPVu', 'fldEa8CKL7pBnXvfX', 'fldlpq9CZB1Q4MHat', 'fldU5AstRLFdKuh6X', 'fldcLyyv9rUqt9pSF'],
      sorts: [{field: 'fldU5AstRLFdKuh6X', direction: 'desc'}]});
    const myNums = [...new Set([...(rec.getCellValue('fldOwk1SeW6c3SNTQ') || []), ...(rec.getCellValue('fldQLlvtjUIBKvRnN') || [])].map(x => (S(x.name).match(/^\s*(\d{5})\b/) || [])[1]).filter(Boolean))];
    const cands = lq.records.filter(r => /^Send (Installation|Quote) Request/i.test(S(r.getCellValueAsString('fldkTAm7JwxZdl5tK'))) && S(r.getCellValueAsString('fldXiQNJA353BjPVu')))
      // Dec 7 2026 (Abby, Sunburst 19170): her request was first drafted to another installer and then forwarded to her, so the logged TO was not her.
      // A request also counts when its title names one of her projects; a sent message in that thread must then involve one of her emails (checked below).
      .filter(r => EMAILS(r.getCellValueAsString('fldOgZKXI5cZoPK0W')).some(e => allEmails.includes(e)) || myNums.some(n => new RegExp('(^|\\D)' + n + '(\\D|$)').test(S(r.getCellValueAsString('fldlpq9CZB1Q4MHat')) + ' ' + S(r.getCellValueAsString('fldkTAm7JwxZdl5tK')))))
      .filter(r => !/NOT USED|REPLACED/i.test(S(r.getCellValueAsString('fldcLyyv9rUqt9pSF')))) // thrown away drafts never went out
      .filter(r => !HANDS_OFF.some(n => new RegExp('(^|\\D)' + n + '(\\D|$)').test(S(r.getCellValueAsString('fldlpq9CZB1Q4MHat')) + ' ' + S(r.getCellValueAsString('fldkTAm7JwxZdl5tK')))))
      .slice(0, 6);
    let unsent = null;
    for (const r of cands) {
      const conv = S(r.getCellValueAsString('fldXiQNJA353BjPVu'));
      const mr = await fetch(API + '/conversations/' + encodeURIComponent(conv) + '/messages?limit=10', {headers: H('MISSIVE_TOKEN')});
      const msgs = mr.ok ? ((await mr.json()).messages || []) : [];
      const byEmail = EMAILS(r.getCellValueAsString('fldOgZKXI5cZoPK0W')).some(e => allEmails.includes(e));
      const addrs = m => [m.from_field, ...(m.to_fields || []), ...(m.cc_fields || [])].map(x => S(x && x.address).toLowerCase());
      let sent = null;
      for (const m of msgs.filter(m => !m.draft && Number(m.delivered_at)).sort((a, b) => Number(b.delivered_at) - Number(a.delivered_at))) {
        if (byEmail) { sent = m; break; }
        let a = addrs(m);
        if (!m.to_fields) { const fr0 = await fetch(API + '/messages/' + encodeURIComponent(m.id), {headers: H('MISSIVE_TOKEN')}); if (fr0.ok) { const j0 = await fr0.json(); a = addrs((Array.isArray(j0.messages) ? j0.messages[0] : j0.messages) || {}); } }
        if (a.some(x => allEmails.includes(x))) { sent = m; break; }
      }
      if (!sent) { if (!unsent && byEmail && /WAITING/i.test(S(r.getCellValueAsString('fldcLyyv9rUqt9pSF')))) unsent = r; continue; }
      const fr = await fetch(API + '/messages/' + encodeURIComponent(sent.id), {headers: H('MISSIVE_TOKEN')});
      let full = null; if (fr.ok) { const fj = await fr.json(); full = Array.isArray(fj.messages) ? fj.messages[0] : fj.messages; }
      references = full ? [...new Set([...(Array.isArray(full.references) ? full.references : []), S(full.email_message_id)].map(S).filter(Boolean))].slice(-20) : [];
      const sj = S(full && full.subject) || S(r.getCellValueAsString('fldlpq9CZB1Q4MHat'));
      subject = /^re\s*:/i.test(sj) ? sj : 'Re: ' + sj;
      conversation = conv; pm = S(r.getCellValueAsString('fldEa8CKL7pBnXvfX')); key = KEY[pm] || 'MISSIVE_TOKEN';
      where = 'reply in "' + sj + '"'; break;
    }
    if (!conversation && unsent) { // the request has not gone out yet: hold
      const conv = S(unsent.getCellValueAsString('fldXiQNJA353BjPVu')), who = S(unsent.getCellValueAsString('fldEa8CKL7pBnXvfX'));
      try { await fetch(API + '/posts', {method: 'POST', headers: H('MISSIVE_TOKEN'), body: JSON.stringify({posts: {conversation: conv, username: 'AGC Agents',
        notification: {title: '🚀 Partner welcome email is waiting', body: 'Send this request first'},
        markdown: '🚀 **Partner welcome email for ' + first + ' is waiting.** This request has not been sent yet, so the welcome was not sent into this thread. Send this request first, then click **Send Onboarding Email To New Vendor** again on ' + fullCo + '.'}})}); } catch (e) { console.log('note: ' + e); }
      await task(rec.id, '⏸️ PORTAL WELCOME HELD · send the request to ' + first + ' first, then click the button again' + (who ? ' (' + who + ')' : ''), false);
      await onboardLog(rec, '⏸️ PORTAL WELCOME held: their request was not sent yet');
      return '⏸️ held: request to ' + to + ' not sent yet (conversation ' + conv + ')';
    }
  }
  if (!subject) subject = existing ? 'Big news, ' + first + '. Your new AGC portal is ready' : 'Welcome aboard, ' + first + '. Your AGC portal is ready';
  const signOff = pm && pm !== 'Chris' ? esc(pm) + '<br><span style="font-weight:400; color:#8a8a92;">' + PM_TITLE.partner + '</span>' : 'Team AGC';

  // ---- fill the template
  let html = existing ? TPL_EXISTING : TPL_NEW;
  // 🖼️ WELCOME ABOARD HEADER (P3, Dec 25 2026, Chris's yes on the new partner headers, relay reco51mXLigHo78by; phone headers approved rec3bRCEkXNFBA2oe):
  // NEW partners only: the moving 'Welcome aboard' picture replaces the generic one, the phone picture below 760 px (inline switch, no style block),
  // and the headline under the picture goes (the picture says it). EXISTING partners keep today's header: 'Welcome aboard' would not be true for them.
  if (!existing) {
    const W_ALT = 'Welcome aboard. You&#39;re part of the crew now.';
    const W_ST = ' font-family:Arial, Helvetica, sans-serif; font-size:22px; line-height:30px; font-weight:800; color:#ffffff;';
    const W_HERO = '<td style="padding:0; font-size:0; line-height:0; background:#0b0c0e; border-radius:23px 23px 0 0;" bgcolor="#0b0c0e">' +
      '<div style="overflow:hidden; max-height:none; max-height:max(0px, calc((100vw - 759px) * 9999));"><img src="https://raw.githubusercontent.com/christo2345/agc-website/ccc02b953197aaee1c8b9bd67bd2bc34a8b9a4cb/tools/p3/hero/agc-hero-welcome-aboard-loop.gif" width="1098" alt="' + W_ALT + '" style="display:block; width:100%; max-width:1098px; height:auto; border:0; border-radius:23px 23px 0 0;' + W_ST + '"></div>' +
      '<!--[if !mso]><!--><div style="max-height:0; max-height:max(0px, calc((760px - 100vw) * 9999)); overflow:hidden; mso-hide:all;"><img src="https://raw.githubusercontent.com/christo2345/agc-website/ccc02b953197aaee1c8b9bd67bd2bc34a8b9a4cb/tools/p3/hero/agc-hero-welcome-aboard-loop-phone.gif" width="780" alt="' + W_ALT + '" style="display:block; width:100%; max-width:780px; height:auto; border:0; border-radius:23px 23px 0 0;' + W_ST + '"></div><!--<![endif]--></td>';
    const hm = /<td style="padding:0; font-size:0; line-height:0;"><img src="https:\/\/static\.wixstatic\.com\/media\/5dd3dc_c86d6b5a[^>]*><\/td>/;
    const hl = /<tr><td class="px" style="padding:44px 48px 0 48px;"><h1 class="f hero-h"[\s\S]*?<\/h1><h1 class="f hero-h"[\s\S]*?<\/h1><\/td><\/tr><tr><td class="px" style="padding:24px 48px 0 48px;">/;
    if (!hm.test(html) || !hl.test(html)) throw new Error('welcome header: template spot not found, nothing sent');
    html = html.replace(hm, () => W_HERO).replace(hl, () => '<tr><td class="px" style="padding:40px 48px 0 48px;">');
    // no status pill on phones (below 760 px), same switch as the header
    const pl = /(<td align="right" class="hide-m"[^>]*>)(<table[\s\S]*?Partner Portal<\/td><\/tr><\/table>)(<\/td>)/;
    if (!pl.test(html)) throw new Error('welcome header: pill not found, nothing sent');
    html = html.replace(pl, (m, a, b, z) => a + '<div style="overflow:hidden; max-height:none; max-height:max(0px, calc((100vw - 759px) * 9999));">' + b + '</div>' + z);
  }
  // 🛠️ WELCOME FIXES (P3, Dec 27 2026, Chris by voice, relay recwTJK55YZQhEIgu), both versions unless noted:
  // 1) header = AGC logo only, like every other branded email (the 'American Graphic Contractors' text next to it goes);
  // 3) OPEN MY PORTAL = the standard brushed gray button, never green. 2) NEW partners: the pill says 'Welcome aboard'.
  {
    const hx = /(<td valign="middle" style="padding-right:14px;">)(<a href="[^"]*" target="_blank"><img [^>]*alt="AGC"[^>]*><\/a><\/td>)<td valign="middle" class="f"[^>]*>American Graphic<br><span[^>]*>Contractors<\/span><\/td>/;
    if (!hx.test(html)) throw new Error('welcome fixes: header spot not found, nothing sent');
    html = html.replace(hx, (m, a1, b1) => a1.replace('padding-right:14px;', 'padding-right:0;') + b1);
    const GRAY = 'background-color:#46484d; background:linear-gradient(180deg, #5d5f65 0%, #46484d 46%, #35363a 100%); border:1px solid #6b6d73;';
    const b0 = '<td align="center" bgcolor="#92C64B" style="border-radius:999px; background:#92C64B;">', g0 = 'fillcolor="#92C64B"', l0 = 'color:#ffffff; background:#92C64B; border-radius:999px;">Open my portal</a>';
    if (html.split(b0).length !== 2 || html.split(l0).length !== 2) throw new Error('welcome fixes: button spot not found, nothing sent');
    html = html.replace(b0, () => '<td align="center" bgcolor="#46484d" style="border-radius:999px; ' + GRAY + '">').replace(g0, () => 'fillcolor="#46484d"')
      .replace(l0, () => 'color:#ffffff; ' + GRAY + ' border-radius:999px;">Open my portal</a>');
    // 4) Chris, Dec 27 (relay recUSLEe3J2fTymOK): the partner's company name in the first sentence is bold AGC green, so they see it is their own info
    const cx = /(<p class="f pl"[^>]*><strong style=")color:#ffffff;(">)/;
    if (!cx.test(html)) throw new Error('welcome fixes: company name spot not found, nothing sent');
    html = html.replace(cx, (m, a1, b1) => a1 + 'color:#92C64B; font-weight:800;' + b1);
    if (!existing) { const p0 = '<span style="color:#92C64B;">&#9679;</span>&nbsp; Partner Portal</td>';
      if (html.split(p0).length !== 2) throw new Error('welcome fixes: pill not found, nothing sent');
      html = html.replace(p0, () => '<span style="color:#92C64B;">&#9679;</span>&nbsp; Welcome aboard</td>'); }
  }
  if (hasPw) {
    html = html.replace(/<!--PWBOX-->[\s\S]*?<!--\/PWBOX-->/, '<tr><td class="px" style="padding:36px 48px 0 48px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background:#000000; border:1px solid #2e2f34; border-radius:18px;"><tr><td align="center" class="f" style="padding:24px 20px; font-family:\'Wix Madefor Display\', Arial, Helvetica, sans-serif; font-size:17px; line-height:26px; color:#c0c0c0;">Sign in with the password <strong style="color:#ffffff;">you already set</strong>.</td></tr></table></td></tr>')
      .replace('Enter your temporary password', 'Enter your password').replace('Type it exactly as shown above. You only need it once.', 'Use the password you already set.')
      .replace('Create your own password', 'Explore your portal').replace('That&rsquo;s it. You&rsquo;re in.', 'Start with My Projects.');
  }
  const V = {'FIRST NAME': esc(first), 'COMPANY': esc(company), 'VENDOR PORTAL LINK': esc(link), 'PORTAL TEMP PASSWORD': esc(temp),
    'JOB COUNT': String(count), 'JOB WORD': count === 1 ? 'Job' : 'Jobs', 'PARTNER SINCE': since, 'SIGN OFF NAME': signOff};
  html = html.replace(/\{\{([A-Z ]+)\}\}/g, (m, k) => (k in V ? V[k] : m));
  // Dec 9 2026 (Chris approved the phone fix): a long first name pushed the hero line off a phone screen. Keep only "Welcome aboard," (or "Big news,") together and let the name wrap
  html = html.replace(/(Welcome|Big) <span style="white-space:nowrap;">(aboard|news), ([^<]*)<span style="color:#92C64B;">\.<\/span><\/span>/, (m, a, b, n) => '<span style="white-space:nowrap;">' + a + ' ' + b + ',</span> ' + n + '<span style="color:#92C64B;">.</span>');
  // Dec 6 2026 (Chris): Missive's phone app ignores the <style> phone rules, so the email was cut off on the right. Make the layout itself fluid: full width up to 600px, side padding in %, no Partner Portal pill, smaller email address that can wrap
  html = html.replace('class="container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px; max-width:600px;"', 'class="container" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%; max-width:1100px;"') // Dec 9 2026 (#20 WIDTH BATCH): fluid up to 1100px on desktop
      .replace('width="598"', 'width="1098"').replace('max-width:598px', 'max-width:1098px')
      .replace(/padding:(\d+px) 48px (\d+(?:px)?) 48px/g, 'padding:$1 7% $2 7%')
      .replace(/padding:(\d+px) 36px (\d+(?:px)?) 36px/g, 'padding:$1 6% $2 6%')
      .replace(/<td align="right" class="hide-m"[\s\S]*?Partner Portal<\/td><\/tr><\/table><\/td>/, '')
      .replace('<p class="f" style="margin:2px 0 0 0; font-family:\'Wix Madefor Display\', Arial, Helvetica, sans-serif; font-size:17px; line-height:26px; white-space:nowrap;"><a class="ct" href="mailto:projects@americangraphiccontractors.com" style="color:#ffffff; font-weight:800; white-space:nowrap;">', '<p class="f" style="margin:2px 0 0 0; font-family:\'Wix Madefor Display\', Arial, Helvetica, sans-serif; font-size:15px; line-height:24px; word-break:break-all;"><a class="ct" href="mailto:projects@americangraphiccontractors.com" style="color:#ffffff; font-weight:800;">');
  const left = html.match(/\{\{[A-Z ]+\}\}/g); if (left) throw new Error('unfilled: ' + left.join(', '));

  // ---- send
  const d = {subject, body: html, to_fields: [{address: to}], cc_fields: [], from_field: FROM, // Dec 21 2026 (Chris, relay rec4MJr8zWTpdLsS4): no CC of our own addresses; it is sent from projects@, so the projects@ CC was copying itself (replaces the Dec 6 rule)
    add_default_signature: false, send: true};
  if (conversation) { d.conversation = conversation; if (references.length) d.references = references; }
  if (PREVIEW_PW) { d.to_fields = [{address: 'misterdecals@gmail.com'}]; d.cc_fields = []; d.send = false; d.subject = 'PREVIEW, DO NOT SEND · Welcome aboard looping header v2 · would go to ' + to + ' · ' + subject; delete d.conversation; delete d.references; key = 'MISSIVE_TOKEN'; }
  let r = await fetch(API + '/drafts', {method: 'POST', headers: H(key), body: JSON.stringify({drafts: d})});
  if (!r.ok && key !== 'MISSIVE_TOKEN') { console.log(pm + ' token failed ' + r.status + ': ' + S(await r.text()).slice(0, 200)); key = 'MISSIVE_TOKEN';
    r = await fetch(API + '/drafts', {method: 'POST', headers: H(key), body: JSON.stringify({drafts: d})}); }
  if (!r.ok) throw new Error('Missive send failed ' + r.status + ': ' + S(await r.text()).slice(0, 300));
  let cid = conversation; try { const j = await r.json(); const x = Array.isArray(j.drafts) ? j.drafts[0] : j.drafts; cid = S(x && x.conversation && (x.conversation.id || x.conversation)) || cid; } catch (e) {}
  const sender = Object.keys(KEY).find(k => KEY[k] === key) || 'Chris';
  if (PREVIEW_PW) return '🧪 PREVIEW draft only (not sent, not logged) · conv ' + cid;
  const kind = existing ? 'EXISTING partner (' + count + ' jobs, since ' + since + ')' : 'NEW partner';

  // ---- logs
  try { await LOG.createRecordAsync({fldkTAm7JwxZdl5tK: ('Partner Portal Welcome · ' + sender + ' · ' + fullCo).slice(0, 200), fldUxF5VKXqIVtn59: {name: '📨 BOX-TICK EMAIL'},
    fldEa8CKL7pBnXvfX: {name: sender}, fldcLyyv9rUqt9pSF: {name: '✅ SENT AS IS'}, fldYM8v8UuvWKgtT5: ('SENT by the button · ' + kind + ' · ' + where).slice(0, 90000),
    fldlpq9CZB1Q4MHat: subject.slice(0, 250), fldXiQNJA353BjPVu: cid, fldOewe7vMQhYIKy5: cid ? 'https://mail.missiveapp.com/#inbox/conversations/' + cid : '',
    fldOgZKXI5cZoPK0W: to, fldU5AstRLFdKuh6X: new Date().toISOString()}); } catch (e) { console.log('draft log: ' + e); }
  await onboardLog(rec, '🚀 PORTAL WELCOME sent (' + kind + ', ' + where + ') from projects@ as ' + sender);
  await task(rec.id, '👷🏻 ONBOARDING EMAIL SENT TO ' + first, true);
  return '🚀 SENT · ' + kind + ' · ' + where + ' · to ' + to + ' from projects@ as ' + sender + " · '" + subject + "'";
}
let status = '';
try { status = await main(); } catch (e) { status = '❌ ' + S(e && e.message || e); console.log(e && e.stack || e); output.set('status', status); throw e; }
console.log(status);
output.set('status', status);
