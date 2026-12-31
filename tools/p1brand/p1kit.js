// 🎨 P1 BRAND WRAP (P1, Dec 21 2026, Chris, DESK RELAY recez8Y8Fru3jB0CO + recB47dFQ7mlUdot0 + recFtp6lyyCMNB3WI). v4.4 (Dec 22: only the dot orange, ADDITIONAL INSURED underlined, three tiles when a job is named, approved kinds live; built on v4.3). v4.8 (Dec 23, relay reckey0GhwAdSvdtW: pending lines in mission updates orange). v4.5 (Dec 22, relays rec7CjqajaZIqBfQs + recZBOMTv6QsRJEti): W-9 email names no pay run; long numbers wrap; LLC address line in the footer; an amount shows once; a job always gets all three partner tiles.
// TEST_ONLY: only drafts for test project 18341 (or Chris's test inbox misterdecals@gmail.com) are branded until Chris approves;
// every other draft leaves exactly as before. If anything fails, the plain draft goes out unchanged. A draft with send:true is never touched.
// v4 rules (Chris, Dec 21 feedback): plain title that says what the email IS (receipt, request, update), greeting then one plain line, then the news,
// details after the news (each item once, short values on one line), key dates in AGC green, partner emails: portal line + MY PORTAL / UPLOAD PHOTOS /
// PROJECT FILES tiles (partner level emails: MY PORTAL only, no project reference), client emails: client tiles, sign off Client Success Manager /
// Partner Success Manager (never AGC Project Manager), no 'payment terms' line to partners, approved template width (1100 px desktop, fluid on phones).
// v4.2 rules (Chris, Dec 21 v4.1 review, relay reclerM6q7ViptJkO..recKvPEnh72hl04hF): no AGC # in the title or under it; no 'This is a...' intro line,
// one opening sentence with the news; the AGC # once, in the mission box ('the mission below' in the text); a 'Next step' box with the one thing to do
// (replaces 'Action needed'); COI and W-9 are partner level (one shared COI template, additional insured line green and bold, upload in MY PORTAL);
// a client's own update or files get a reply title (e.g. 'Mock-ups received'), never 'Project update'.
// PM title (relay recZUiHAwer2XBVaB, Dec 22): read from PM SETTINGS by the PM TITLE header at the top of the script (PM_TITLE); no copy here.
const __PMT = (typeof PM_TITLE !== 'undefined' && PM_TITLE) || {client: '', partner: ''};
const P1_BRAND_TEST_ONLY = true;
// v4.4 (Chris, Dec 22, relay recl6wr0yYOcjTbJf): these approved kinds go to EVERYONE (still drafts for the PM); every other kind stays on test project 18341 only.
const P1_BRAND_LIVE_KINDS = ['dateChange', 'shipInfo', 'track', 'poNeed', 'coiRenew', 'coiFix', 'coiReq', 'invFix', 'update', 'onbOpen'];   // onbOpen: Chris approved Dec 27 2026 (recj5KcBr142MtvDU), onboarding follow-up of PARTNER ONBOARDING   // v4.9: poRcpt (install date + Mission Tracker for clients) and poCheck added, both on 18341 until Chris approves · v4.7: + taxInc (incomplete tax form, not live) · v4.6: + invFix (Chris approved preview 2, Dec 22, from AGC Accounting)
const P1_BRAND_TYPE = __P1TYPE__;
const P1_TPL = "<!DOCTYPE html><html lang=\"en\" xmlns=\"http://www.w3.org/1999/xhtml\" xmlns:v=\"urn:schemas-microsoft-com:vml\" xmlns:o=\"urn:schemas-microsoft-com:office:office\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><meta http-equiv=\"X-UA-Compatible\" content=\"IE=edge\"><meta name=\"x-apple-disable-message-reformatting\"><meta name=\"format-detection\" content=\"telephone=no, date=no, address=no, email=no\"><meta name=\"color-scheme\" content=\"dark only\"><meta name=\"supported-color-schemes\" content=\"dark only\"><title>{{TITLE}}</title><!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><style>td,th,div,p,a,h1,h2,h3,span{font-family:Arial,Helvetica,sans-serif !important;}</style><![endif]--><link href=\"https://fonts.googleapis.com/css2?family=Wix+Madefor+Display:wght@400;500;700;800&display=swap\" rel=\"stylesheet\"><style> :root { color-scheme: dark only; supported-color-schemes: dark only; } body { margin:0 !important; padding:0 !important; width:100% !important; background:#000000; } table { border-collapse:separate; mso-table-lspace:0pt; mso-table-rspace:0pt; } img { border:0; outline:none; text-decoration:none; -ms-interpolation-mode:bicubic; } a { text-decoration:none; } .btn:hover { background:#5d5f65 !important; } @media screen and (max-width:820px) { .container { width:100% !important; } .px { padding-left:24px !important; padding-right:24px !important; } .hero-h { font-size:31px !important; line-height:37px !important; letter-spacing:-1px !important; } .sec-h { font-size:26px !important; line-height:32px !important; } .hide-m { display:none !important; } .show-m { display:block !important; max-height:none !important; overflow:visible !important; } .blk-m { display:block !important; margin-top:4px !important; } .p { font-size:19px !important; line-height:29px !important; } .pl { font-size:20px !important; line-height:31px !important; } .pj { font-size:19px !important; line-height:27px !important; white-space:normal !important; } .ct { font-size:14px !important; line-height:24px !important; letter-spacing:-0.3px !important; } .fl { font-size:13px !important; } .outer { padding:20px 6px 32px 6px !important; } .px { padding-left:20px !important; padding-right:20px !important; } .btn-full { width:100% !important; } .btn-full a { display:block !important; padding:24px 10px !important; text-align:center !important; font-size:17px !important; } } </style></head><body style=\"margin:0; padding:0; background:#000000;\" bgcolor=\"#000000\"><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#000000\" style=\"background:#000000;\"><tr><td align=\"center\" class=\"outer\" style=\"padding:28px 8px 40px 8px; mso-padding-alt:28px 12px 40px 12px;\"><!--[if mso]><table role=\"presentation\" width=\"1100\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" align=\"center\"><tr><td><![endif]--><table role=\"presentation\" class=\"container\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"width:100%; max-width:1100px;\"><tr><td style=\"padding:0 0 32px 0;\"><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#0b0c0e\" style=\"background:#0b0c0e; border:1px solid #232428; border-radius:16px;\"><tr><td class=\"px\" style=\"padding:16px 3% 16px 3%; mso-padding-alt:16px 24px 16px 24px;\"><table role=\"presentation\" align=\"left\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\"><tr><td valign=\"middle\" style=\"padding-right:14px;\"><a href=\"https://www.agcflow.com\" target=\"_blank\"><img src=\"https://christo2345.github.io/agc-website/email/agc-logo-spin-3d.gif\" width=\"47\" height=\"48\" alt=\"AGC\" style=\"display:block; width:47px; height:48px; border:0;\"></a></td></tr></table><table role=\"presentation\" align=\"right\" class=\"hide-m\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"margin-top:6px;\"><tr><td style=\"padding:9px 16px; border:1px solid #2e2f34; border-radius:999px; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif; font-size:13px; font-weight:800; letter-spacing:2px; color:#ffffff; text-transform:uppercase;\"><span style=\"color:#92C64B;\">&#9679;</span>&nbsp; {{PILL}}</td></tr></table></td></tr></table></td></tr><tr><td><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#0b0c0e\" style=\"background:#0b0c0e; border:1px solid #232428; border-radius:24px;\"><tr><td style=\"padding:0; font-size:0; line-height:0;\"><img src=\"https://static.wixstatic.com/media/5dd3dc_c86d6b5a832249218ace169d3f63db36~mv2.png/v1/fill/w_1200,h_400,al_c,q_85,enc_jpg/agc-email-hero.jpg\" width=\"100%\" alt=\"AGC, one partner for every location\" style=\"display:block; width:100%; max-width:1098px; height:auto; border:0; border-radius:23px 23px 0 0;\"></td></tr><tr><td class=\"px\" style=\"padding:44px 6% 0 6%; mso-padding-alt:44px 48px 0 48px;\"><h1 class=\"hero-h\" style=\"margin:0; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif; font-size:36px; line-height:42px; font-weight:800; letter-spacing:-1.2px; color:#ffffff;\">{{H1}}<span style=\"color:#92C64B;\">.</span></h1><h1 class=\"hero-h\" style=\"margin:4px 0 0 0; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif; font-size:36px; line-height:44px; font-weight:800; letter-spacing:-1.2px; color:#5e5e66;\">{{H2}}</h1></td></tr><tr><td class=\"px\" style=\"padding:24px 6% 0 6%; mso-padding-alt:24px 48px 0 48px;\"><p class=\"pl\" style=\"margin:0; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif; font-size:18px; line-height:28px; color:#c0c0c0;\">{{JOBLINE}}</p></td></tr><tr><td class=\"px\" style=\"padding:28px 6% 0 6%; mso-padding-alt:28px 48px 0 48px;\"><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#000000\" style=\"background:#000000; border:1px solid #2e2f34; border-radius:18px;\"><tr><td style=\"padding:22px 24px 24px 24px; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif;\"><p style=\"margin:0 0 10px 0; font-size:13px; font-weight:800; letter-spacing:2.5px; text-transform:uppercase; color:#92C64B;\">&#9679;&nbsp; {{CARDLABEL}}</p><p class=\"pj\" style=\"margin:0; font-size:20px; line-height:28px; font-weight:800; letter-spacing:-0.3px; color:#ffffff;\">{{PROJECT}}</p></td></tr></table></td></tr>{{BTNROW}}</table></td></tr><tr><td height=\"14\" style=\"height:14px; line-height:14px; font-size:0;\">&nbsp;</td></tr><tr><td><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#0b0c0e\" style=\"background:#0b0c0e; border:1px solid #232428; border-radius:24px;\"><tr><td class=\"px\" style=\"padding:40px 6% 40px 6%; mso-padding-alt:40px 48px 40px 48px;\"><h2 class=\"sec-h\" style=\"margin:0 0 16px 0; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif; font-size:28px; line-height:34px; font-weight:800; letter-spacing:-0.8px; color:#ffffff;\">{{SECTION}}</h2><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\"><tr><td style=\"border-left:3px solid #92C64B; padding:2px 0 2px 22px;\"><p class=\"p\" style=\"margin:0; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif; font-size:17px; line-height:26px; color:#c0c0c0;\">{{NOTES}}</p></td></tr></table></td></tr></table></td></tr><tr><td height=\"14\" style=\"height:14px; line-height:14px; font-size:0;\">&nbsp;</td></tr><tr><td><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#0b0c0e\" style=\"background:#0b0c0e; border:1px solid #232428; border-radius:24px;\"><tr><td class=\"px\" style=\"padding:40px 6% 42px 6%; mso-padding-alt:40px 48px 42px 48px;\"><h2 class=\"sec-h\" style=\"margin:0 0 14px 0; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif; font-size:28px; line-height:34px; font-weight:800; letter-spacing:-0.8px; color:#ffffff;\">Need ground control?</h2><p class=\"p\" style=\"margin:0; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif; font-size:17px; line-height:26px; color:#c0c0c0;\">{{GCLINE}}</p><p class=\"p\" style=\"margin:24px 0 0 0; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif; font-size:17px; line-height:26px; color:#c0c0c0;\">Proud to be your partner,<br><strong style=\"color:#ffffff;\">{{PM}}</strong><br>{{PMTITLE}}</p></td></tr></table></td></tr><tr><td height=\"14\" style=\"height:14px; line-height:14px; font-size:0;\">&nbsp;</td></tr><tr><td align=\"center\" style=\"padding:26px 24px 0 24px;\"><a href=\"https://www.agcflow.com\" target=\"_blank\"><img src=\"https://christo2345.github.io/agc-website/email/agc-logo-spin-3d.gif\" width=\"44\" height=\"45\" alt=\"AGC\" style=\"display:block; width:44px; height:45px; border:0; margin:0 auto;\"></a></td></tr><tr><td align=\"center\" style=\"padding:14px 24px 0 24px; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif;\"><p style=\"margin:0 0 6px 0; font-size:22px; line-height:28px; font-weight:800; letter-spacing:-0.6px; color:#ffffff;\">One Partner. <span style=\"color:#5e5e66;\">Every Location<span style=\"color:#92C64B;\">.</span></span></p><p class=\"fl\" style=\"margin:0 0 18px 0; font-size:15px; line-height:24px;\"><a href=\"https://www.agcflow.com\" target=\"_blank\" style=\"color:#92C64B; text-decoration:underline;\">agcflow.com</a><br><a href=\"https://www.americangraphiccontractors.com/?terms\" target=\"_blank\" style=\"color:#92C64B; text-decoration:underline;\">Terms &amp; Conditions</a><br><span style=\"color:#8a8a92; text-decoration:none;\">American Graphic Contractors LLC, 30 N Gould St Ste R, Sheridan, WY 82801, USA</span></p></td></tr><tr><td align=\"center\" class=\"px\" style=\"padding:22px 4.5% 0 4.5%; mso-padding-alt:22px 36px 0 36px; border-top:1px solid #1a1b1e; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif; font-size:15px; line-height:23px; color:#8a8a92;\">{{FOOT}}</td></tr></table><!--[if mso]></td></tr></table><![endif]--></td></tr></table></body></html>";
const P1_CLIENT_TILES = "<!--agc-acct-tiles--><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"width: 100%; border-collapse: separate;\"><tr><td bgcolor=\"#000000\" style=\"background-color: #000000; border: 1px solid #232428; border-radius: 22px; padding: 22px 18px 18px 18px; font-family: Arial, Helvetica, sans-serif;\"><div style=\"font-family: Arial, Helvetica, sans-serif; font-size: 19px; line-height: 23px; font-weight: bold; color: #ffffff;\">Everything for your account<span style=\"color: #92C64B;\">.</span></div><div style=\"font-family: Arial, Helvetica, sans-serif; font-size: 13px; line-height: 18px; color: #8a8a92; padding: 4px 0px 16px 0px;\">One tap. No digging through email.</div><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"width: 100%; table-layout: fixed;\"><tr><td width=\"33%\" valign=\"top\" style=\"width: 33%; padding: 0px 5px 0px 0px;\"><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"width: 100%; border-collapse: separate;\"><tr><td class=\"agc-tt\" align=\"center\" valign=\"top\" bgcolor=\"#46484d\" style=\"background-color: #46484d; background-image: linear-gradient(180deg, #5d5f65 0%, #46484d 46%, #35363a 100%); border: 1px solid #6b6d73; border-radius: 16px; padding: 25px 2px 23px 2px; font-family: Arial, Helvetica, sans-serif;\"><a href=\"https://www.americangraphiccontractors.com/creditapplication\" target=\"_blank\" style=\"text-decoration: none;\"><img src=\"https://christo2345.github.io/agc-website/email/agc-icon-credit.png\" width=\"56\" height=\"56\" alt=\"\" style=\"display: block; width: 56px; height: 56px; border: 0px; margin: 0px auto;\"></a><a class=\"agc-tl\" href=\"https://www.americangraphiccontractors.com/creditapplication\" target=\"_blank\" style=\"display: block; padding-top: 10px; font-family: Arial, Helvetica, sans-serif; font-size: 11px; line-height: 14px; font-weight: bold; letter-spacing: 0.5px; white-space: nowrap; color: #ffffff; text-decoration: none;\">CREDIT APP</a></td></tr></table></td><td width=\"33%\" valign=\"top\" style=\"width: 33%; padding: 0px 5px 0px 5px;\"><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"width: 100%; border-collapse: separate;\"><tr><td class=\"agc-tt\" align=\"center\" valign=\"top\" bgcolor=\"#46484d\" style=\"background-color: #46484d; background-image: linear-gradient(180deg, #5d5f65 0%, #46484d 46%, #35363a 100%); border: 1px solid #6b6d73; border-radius: 16px; padding: 25px 2px 23px 2px; font-family: Arial, Helvetica, sans-serif;\"><a href=\"https://www.americangraphiccontractors.com/?pay\" target=\"_blank\" style=\"text-decoration: none;\"><img src=\"https://christo2345.github.io/agc-website/email/agc-icon-payment.png\" width=\"56\" height=\"56\" alt=\"\" style=\"display: block; width: 56px; height: 56px; border: 0px; margin: 0px auto;\"></a><a class=\"agc-tl\" href=\"https://www.americangraphiccontractors.com/?pay\" target=\"_blank\" style=\"display: block; padding-top: 10px; font-family: Arial, Helvetica, sans-serif; font-size: 11px; line-height: 14px; font-weight: bold; letter-spacing: 0.5px; white-space: nowrap; color: #ffffff; text-decoration: none;\">PAYMENTS</a></td></tr></table></td><td width=\"33%\" valign=\"top\" style=\"width: 33%; padding: 0px 0px 0px 5px;\"><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"width: 100%; border-collapse: separate;\"><tr><td align=\"center\" valign=\"middle\" bgcolor=\"#46484d\" style=\"background-color: #46484d; background-image: linear-gradient(180deg, #5d5f65 0%, #46484d 46%, #35363a 100%); border: 1px solid #6b6d73; border-radius: 16px; padding: 0px; font-family: Arial, Helvetica, sans-serif;\"><!--[if mso]><img src=\"https://christo2345.github.io/agc-website/email/agc-tile-portal-soon.png\" width=\"186\" alt=\"MY PORTAL (coming soon)\" style=\"display: block; width: 186px; height: auto; border: 0px; margin: 0px auto;\"><![endif]--><!--[if !mso]><!--><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"width: 100%; border-collapse: separate;\"><tr><td class=\"agc-pt\" align=\"center\" valign=\"middle\" height=\"128\" style=\"height: 128px; padding: 0px; background-image: url(https://static.wixstatic.com/media/5dd3dc_aeedd44c5ed1496093c1aa5e12e9b5c5~mv2.png); background-repeat: no-repeat; background-position: center 25px; background-size: 70px 80px;\"><img src=\"https://static.wixstatic.com/media/5dd3dc_76844345f8d04a2ab1a42723998f7cdf~mv2.png\" width=\"158\" alt=\"MY PORTAL (coming soon)\" style=\"display: block; width: 85%; max-width: 158px; height: auto; border: 0px; margin: 0px auto;\"></td></tr></table><!--<![endif]--></td></tr></table></td></tr></table></td></tr></table>";
const P1_CLIENT_TILECSS = "@media screen and (min-width:621px) { .agc-tl { font-size:15px !important; line-height:18px !important; } .agc-tt { padding-bottom:19px !important; } .agc-pt { background-image:url(https://static.wixstatic.com/media/5dd3dc_8ca04c72ef0a4ed5a90e000477ac5b56~mv2.png) !important; background-size:100px 84px !important; background-position:center 25px !important; } } ";
// 🚀 ROCKET ONLY WHEN THE JOB HAS STARTED v2 (Humphrey 6.3, Dec 30 2026, Chris by voice, relay recumA9XAPxBMTw2P): the 'Mission update' picture is only for a job that is under way:
//    work in progress or later, a confirmed install date that is today or past, or a master with a location like that. The stage comes from AGC PROJECTS, never from the words in the email.
//    Not started = the 'Quick update' picture and label (orange dot), also when we wait on something from the client (Chris, Dec 30). Emails that only ask keep 'Quick question'. Works on every client draft this script makes, ready-made emails too. Any error = the draft leaves as it was made.
{ const __rkF = globalThis.fetch, QUICK = ['quick-update', 'Quick update', 'Quick update. Here\u2019s where your mission stands.'];
  const s = v => (v == null ? '' : String(v)).trim(), RK = /agc-hero-mission-update(?:-v\d+)?(-phone)?\.gif/;
  const day = () => new Date(Date.now() - 6 * 36e5).toISOString().slice(0, 10);   // Mexico City date
  const on = r => { const st = s(r.getCellValueAsString('fldLpwJGWII49fUGk')).toUpperCase(), d = s(r.getCellValue('fldA1kSKZSDYL7mpp')).slice(0, 10), due = !!d && d <= day();
    if (/CANCELLED/.test(st)) return false;
    if (/WORK IN PROGRESS|COMPLETION PHOTOS|NEW PHOTOS|NEED INVOICE|REVISED INVOICE|INVOICE RECEIVED|INVOICE NEVER|PAID/.test(st)) return true;
    return due && /VERBALLY CONFIRMED|CONFIRMED BY EMAIL|CONFIRMED VIA PORTAL|ISSUES|NO CHARGE/.test(st); };
  const started = async agc => { const q = await base.getTable('tblziZ2NmNH2m3HfJ').selectRecordsAsync({fields: ['fldun3cFC3XoZgKbq', 'fldX3JuLARQL4lEek', 'fldA1kSKZSDYL7mpp', 'fldLpwJGWII49fUGk']});
    const r = q.records.find(x => s(x.getCellValueAsString('fldun3cFC3XoZgKbq')) === agc); if (!r) return false;
    return on(r) || q.records.some(x => { const m = s(x.getCellValueAsString('fldX3JuLARQL4lEek')).match(/^\D{0,6}(\d{5})\s*(?:\/|\()\s*(\d{5})\b/); return !!m && m[2] === agc && m[1] !== agc && on(x); }); };
  const swap = (html, p) => html.replace(/<img\b[^>]*agc-hero-mission-update[^>]*>/g, t => t.replace(/agc-hero-mission-update(?:-v\d+)?(-phone)?\.gif/, (x, ph) => 'agc-hero-' + p[0] + (ph || '') + '.gif').replace(/\balt="[^"]*"/, 'alt="' + p[2] + '"'))
    .replace(/<title>\s*Mission update\s*<\/title>/i, '<title>' + p[1] + '</title>')
    .replace(/(<span style="color:\s*)(#[0-9a-f]{6})(;?">&#(?:9679|9632);<\/span>(?:&nbsp;|\s)*)Mission update(?=\s*<)/gi, (x, a, c, b) => a + '#F2B33D' + b + p[1])
    .replace(/>(\s*)Mission update(\s*)</gi, (x, a, b) => '>' + a + p[1] + b + '<');
  globalThis.fetch = async (u, o) => {
    try { if (/missiveapp\.com\/v1\/drafts\/?$/.test(String(u)) && o && /POST/i.test(String(o.method)) && typeof o.body === 'string' && RK.test(o.body)) {
      const j = JSON.parse(o.body), d = j && j.drafts, sub = s(d && (d.subject || d.conversation_subject));
      if (d && !Array.isArray(d) && typeof d.body === 'string' && RK.test(d.body) && !/^\s*(\[|(re:\s*)?(PREVIEW|TEST)\b)/i.test(sub)) {
        const cut = d.body.search(/Need ground control\?/i), txt = (cut > 0 ? d.body.slice(0, cut) : d.body).replace(/<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
        const agc = ((sub + ' ' + s(d.conversation_subject)).match(/\b(1[89]\d{3}|2\d{4})\b/) || txt.match(/\bAGC\s*#?\s*(\d{5})\b/) || [])[1] || '';
        if (!agc || !(await started(agc))) {
          d.body = swap(d.body, QUICK); o = Object.assign({}, o, {body: JSON.stringify(j)}); console.log('🚀 job not started (' + (agc || 'no AGC #') + '): Mission update picture -> Quick update'); } } } }
    catch (e) { console.log('rocket check: ' + (e && e.message || e)); }
    return __rkF(u, o); }; }
// 🚀 end ROCKET ONLY WHEN THE JOB HAS STARTED
{ const __p1F = globalThis.fetch;
  const pS = v => (v == null ? '' : String(v)).trim();
  const pL = v => pS(v).toLowerCase();
  const pE = x => pS(x).replace(/[&<>"]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[ch]));
  const pDash = t => String(t).replace(/\s*[\u2014\u2013]\s*/g, ', ').replace(/&mdash;|&ndash;/g, ', ').replace(/,\s*,/g, ',');
  const GREEN = '#92C64B', ORANGE = '#F2B33D', F = "font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif;";
  const MON = '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';
  const DAY = '(?:Mon|Tue|Tues|Wed|Thu|Thur|Thurs|Fri|Sat|Sun)[a-z]*';
  const DATE_RE = new RegExp('\\b(?:' + DAY + ',?\\s+)?' + MON + '\\.?\\s+\\d{1,2}(?:st|nd|rd|th)?(?:\\s*(?:or|and|to|-)\\s*\\d{1,2}(?:st|nd|rd|th)?)?(?:,?\\s+\\d{4})?(?:,?\\s+(?:at\\s+)?\\d{1,2}(?::\\d{2})?\\s?(?:AM|PM|am|pm))?', 'g');
  const green = (h, col) => { const ps = String(h).split(/(<[^>]+>)/); let skip = 0; return ps.map(p => { if (p.startsWith('<')) { if (/data-hl=/.test(p)) skip++; else if (skip && /^<\/span>/i.test(p)) skip--; return p; } return skip ? p : p.replace(DATE_RE, m => '<span data-hl="1" style="color:' + (col || GREEN) + '; font-weight:800; white-space:nowrap;">' + m + '</span>'); }).join(''); };   // v4.7: a date already coloured (inside a box) keeps its colour
  // v4.7 (Chris, Dec 22, relays recJEHfRXcwq7P3ex + recPqU98vxDxhFGSR): ONE COLOUR RULE. Green box = done / confirmed / on track; orange box = must act, warning, delay, reschedule.
  // A box = coloured line down the left, coloured heading, coloured square bullets, key dates in the box colour. Normal text stays white / light gray. No empty boxes.
  // v4.7b (Chris, Dec 22, relay recMNodfzrZrD4OUk): the box is a real table with one <div> per line, so Missive and every mail app keep
  // each point on its own line (display:block spans were flattened into one line). The lead <p> is closed before the table and reopened after it.
  const PL = '<p class="pl" style="margin:0; ' + F + ' font-size:18px; line-height:28px; color:#c0c0c0;">';
  // ACTION FRAME (Chris, Dec 24 2026, relay rec1mXgFcPHPhD0Zh): a whole block the client must act on (e.g. 'Purchase order needed') sits in a thin orange outline,
  // same corners as the cards, room inside; only the frame, the dot and key words are orange, the text stays white / light gray. Never an empty frame.
  const P1_ACTION_FRAME = 'border:2px solid #F2B33D; border-radius:24px;';
  const pBox = (secs, col, act) => {   // act = they must do something: the thin orange outline frame (Chris, Dec 31, relay recrHiqvA7hYIhACH); pure information keeps the side line
    if (!secs.length) return '';
    const gap = '<div style="height:8px; line-height:8px; font-size:0;">&nbsp;</div>';
    const rows = secs.map((x, i) => {
      let b = String(x.body).replace(/^(<br>)+/, '').replace(/(<br>)+$/, '')
        .split('color:' + GREEN + '; font-size:12px;">&#9632;').join('color:' + col + '; font-size:12px;">&#9632;').split('color:' + ORANGE + '; font-size:12px;">&#9632;').join('color:' + col + '; font-size:12px;">&#9632;');
      b = b.replace(/<span style="display:block; height:8px; line-height:8px; font-size:0;">&nbsp;<\/span>/g, '<br>');
      b = b.replace(/<span style="display:block; padding-left:22px; text-indent:-22px;">((?:(?!<span style="display:block)[\s\S])*?<\/span>(?:(?!<span style="display:block)[\s\S])*?<\/span>)<\/span>/g, '<div style="padding-left:22px; text-indent:-22px;">$1</div>');
      const parts = b.split(/<br>(?=<div)|(?<=<\/div>)<br>/).map(p => p.trim()).filter(Boolean).map(p => /^<div/.test(p) ? p : '<div>' + p + '</div>');
      return (x.h ? (i ? '<div style="height:16px; line-height:16px; font-size:0;">&nbsp;</div>' : '') + '<div style="' + F + ' font-size:19px; line-height:26px; font-weight:800; color:' + col + ';">' + x.h + '</div>' : '') + parts.join(gap); }).join('');
    return '</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0;' + (act ? ' border-collapse:separate;' : '') + '"><tr><td style="' + (act ? 'border:2px solid #F2B33D; border-radius:24px; padding:22px 26px; ' : 'border-left:3px solid ' + col + '; padding:4px 0 4px 20px; ') + F + ' font-size:18px; line-height:28px; color:#c0c0c0;">' + green(rows, col) + '</td></tr></table>' + PL + '<!--box-->'; };
  // 🧭 v6.2 MISSION UPDATE (Archibald 6.4, Dec 30 2026, Chris approved preview 2 by voice, relays reck6yNMRZR8jiRew + recxY0iVxX2iigVBP): the client status update has its own header, what is
  // done in a green outline, what is still open in an orange outline below it, and each store with its logo. Only a real status update: status headings with a list under them.
  const isStatH = h => /touch(ed)? ?down|landed|complete|installed|photos (in|incoming|received)|holding pattern|delay|weather|reschedul|on hold|on track|final approach|in progress|launch day|next launch|scheduled|still open|pending/i.test(plain(h)) && !/\?|please|\bneed(ed)?\b|missing/i.test(plain(h));
  const statCount = ps => ps.filter(p => { const l = Array.isArray(p) ? p : String(p).split('<br>'); return l.length > 1 && /^\s*(<b>[^<]{2,80}<\/b>|\*\*[^*]{2,80}\*\*)\s*$/.test(l[0]) && isStatH(l[0].replace(/\*\*/g, '')) && l.slice(1).some(x => /^(\u2022|-|\*|\u25a0|&#9632;)/.test(plain(x))); }).length;
  const __LOGOS = [[/\bSDM\b|SHOPPERS DRUG/i,'Shoppers Drug Mart','851506cd80894a2190eca88b6505950c'],[/(?:^|[\/·:,]\s*)GARAGE\b/i,'Garage','90a906e61d8641d2b40757d53eaa9211'],[/\bCIBC\b/i,'CIBC','5d06d471211d44ecb6976867c86ab8a2'],[/\bWINNERS\b/i,'Winners','64cd0893cf044b389047943f66d8840e'],[/\bADIDAS\b/i,'Adidas','3cb5fc249ca24b2f9535ae40c5a0add1'],[/\bLINDT\b/i,'Lindt','28d04f14a2934e12a34098822d8f6aed'],[/\bMARSHALLS\b/i,'Marshalls','740e6d0ea05747f3b5d0aab06a1cd843'],[/\bLULULEMON\b|\bLLL\b/i,'Lululemon','0405b539a5f342a089e41db23459abbb'],[/TOMMY HILFIGER/i,'Tommy Hilfiger','0af13595a2ee426e95ffb57c4ec395e5'],[/\bHOLT\b/i,'Holt Renfrew','06e9887885bc44389c5a41d81ac4e9db'],[/(?:^|[\/·:,]\s*)THE INTERNATIONAL\b(?! airport)/i,'The International','49d7d7aed99f423eb52a70ff17bfd58e']];
  // outline box: same code as the Burke certificate email ('Policy details'), green = done, orange = still open; each store line carries its store picture (same white 4:3 tile as the PM briefing)
  const oBox = (secs, col) => { if (!secs.length) return '';
    const items = b => String(b).split(/<br>/).filter(l => plain(l).trim()).map(l => l.replace(/^[\s\S]*?&#9632;<\/span>(?:&nbsp;|\s)*/, '').replace(/^(?:<\/?span[^>]*>)+/, '').replace(/(?:<\/span>)+$/, '').replace(/^<b>|<\/b>$/g, ''));
    const row = (t, first) => { const m = plain(t).match(/^([^:]{3,80}):\s*(.+)$/), hit = __LOGOS.find(l => l[0].test(m ? m[1] : plain(t))), txt = m ? '<strong style="color:#ffffff;">' + pE(m[1]) + '</strong><br>' + green(pE(m[2].charAt(0).toUpperCase() + m[2].slice(1)), col) : green(pE(plain(t)), col);
      return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%; margin:' + (first ? '0' : '14px') + ' 0 0 0;"><tr>' + (hit ? '<td width="64" valign="top" style="width:64px; padding:3px 16px 0 0;"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="64" height="48" bgcolor="#ffffff" style="width:64px; height:48px; background:#ffffff; border-radius:10px; font-size:0; line-height:0;"><img src="https://static.wixstatic.com/media/5dd3dc_' + hit[2] + '~mv2.png" width="64" height="48" alt="' + hit[1] + '" style="display:block; width:64px; height:48px; object-fit:contain; border:0; border-radius:10px; color:#17181b; font-size:11px; line-height:14px;"></td></tr></table></td>' : '<td width="22" valign="top" style="width:22px; color:' + col + '; font-size:12px; line-height:26px;">&#9632;</td>') + '<td class="p" valign="top" style="' + F + ' font-size:17px; line-height:26px; color:#c0c0c0;">' + txt + '</td></tr></table>'; };
    const inner = secs.map((x, i) => '<p style="margin:' + (i ? '26px' : '0') + ' 0 12px 0; ' + F + ' font-size:13px; line-height:18px; font-weight:800; letter-spacing:2.5px; text-transform:uppercase; color:' + col + ';">' + x.h + '</p>' + items(x.body).map((t, k) => row(t, !k)).join('')).join('');
    return '</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="width:100%; background:#000000; border:1px solid ' + col + '; border-radius:18px; border-collapse:separate;"><tr><td style="padding:22px 24px 22px 24px; ' + F + '">' + inner + '</td></tr></table>' + PL + '<!--box-->'; };
  const isWarnH = h => /(reschedul|delay|weather|holding|postpon|need|missing|action|waiting|issue|hold)/i.test(plain(h));   // v4.3: orange when the email asks for something
  // v4.8 (Chris, Dec 18 team meeting, relay reckey0GhwAdSvdtW): anything still pending in a mission update is ORANGE so the client sees it is not finished (e.g. 'completion photos are being processed and will be in your folder shortly'); done lines keep the normal style
  const isPend = t => /(incoming|being processed|processing|pending|shortly|in progress|not yet|awaiting|waiting|on (?:its|their|the) way|to follow|to be confirmed|\btb[cd]\b|coming soon|will be (?:in|sent|uploaded|ready|shared|added)|still (?:need|to|waiting|missing))/i.test(plain(t));
  // ---------- lookups (cached) ----------
  const C = {};
  const pTable = async (key, tid, fields) => { if (C[key]) return C[key]; C[key] = []; try { C[key] = (await base.getTable(tid).selectRecordsAsync({fields})).records; } catch (e) { console.log('p1 lookup ' + key + ': ' + e); } return C[key]; };
  const pInstaller = async email => { const e = pL(email); if (!e) return null; const rs = await pTable('inst', 'tblMBJZ7INhXhjDAC', ['fldNqCuxttmg4GsWn', 'fldCruLA8P1U5UVyj', 'fld1tWSQG0N6eUkAy', 'fldy6FqMqAnbn3aAY']);
    const r = rs.find(x => pL(x.getCellValueAsString('fldNqCuxttmg4GsWn')) === e); return r ? {id: r.id, portal: pS(r.getCellValueAsString('fldCruLA8P1U5UVyj')).replace(/\\/g, ''), company: pS(r.getCellValueAsString('fld1tWSQG0N6eUkAy')), first: pS(r.getCellValueAsString('fldy6FqMqAnbn3aAY'))} : null; };
  const pClient = async email => { const e = pL(email); if (!e) return null; const rs = await pTable('cli', 'tbluPxLbv2umXMK01', ['fldpi1M74PzpRsBWW', 'fld2SmWWJA3BAqZyC', 'fldrUn9yebdxfX4B7']);
    const r = rs.find(x => pL(x.getCellValueAsString('fldpi1M74PzpRsBWW')) === e); return r ? {id: r.id, company: pS(r.getCellValueAsString('fld2SmWWJA3BAqZyC')).split(' - ')[0], first: pS(r.getCellValueAsString('fldrUn9yebdxfX4B7'))} : null; };
  const pProject = async agc => { if (!agc) return null; try { const q = await base.getTable('tblziZ2NmNH2m3HfJ').selectRecordsAsync({fields: ['fldun3cFC3XoZgKbq', 'fldX3JuLARQL4lEek', 'fldA1kSKZSDYL7mpp', 'fld2jPpuCG3ooais9', 'fld44KuWIqRkEqaN5', 'fldQNt116RYLhv393', 'fldrb3xNJ25Q9pe3t', 'fld2vCkGYGAFZg7vY', 'fldLpwJGWII49fUGk', 'fldKcFGWk92vCg2cu', 'fld2EdrcwjVcO0qN6']});
      const r = q.records.find(x => pS(x.getCellValueAsString('fldun3cFC3XoZgKbq')) === String(agc)); if (!r) return null;
      const urlOf = v => { const m = pS(v).replace(/\\/g, '').match(/https:\/\/[^\s)"'<>\]]+/); return m ? m[0] : ''; };
      const o = {rec: r, agc: String(agc), title: pS(r.getCellValueAsString('fldX3JuLARQL4lEek')).replace(/^[\d\s()\/]+/, ''), date: pS(r.getCellValueAsString('fldA1kSKZSDYL7mpp')), time: pS(r.getCellValueAsString('fld2jPpuCG3ooais9')),
        photos: urlOf(JSON.stringify(r.getCellValue('fld44KuWIqRkEqaN5') || '') + ' ' + r.getCellValueAsString('fld44KuWIqRkEqaN5')), files: urlOf(JSON.stringify(r.getCellValue('fldQNt116RYLhv393') || '') + ' ' + r.getCellValueAsString('fldQNt116RYLhv393')), pm: pS(r.getCellValueAsString('fldrb3xNJ25Q9pe3t')), inst: (r.getCellValue('fld2vCkGYGAFZg7vY') || []).map(x => x.id), ist: pS(r.getCellValueAsString('fldLpwJGWII49fUGk')), wx: !!pS(r.getCellValueAsString('fldKcFGWk92vCg2cu')), po: pS(r.getCellValueAsString('fld2EdrcwjVcO0qN6')),   /* v5.2: client PO number(s) on file */   /* v4.9: an outdoor job with weather checks = install 'weather dependent' */
        // v4.7b (Chris, Dec 22, relay recMNodfzrZrD4OUk): a location whose PROJECT FILES cell has no link (19147 had only 'CLICK HERE') takes its
        // MASTER project's folder ('19147 / 19145 / ...' -> 19145), so PROJECT FILES opens Drive for every partner, never the portal by mistake.
      };
      if (!o.files) { const mm = pS(r.getCellValueAsString('fldX3JuLARQL4lEek')).match(/^\s*\d+\s*\/\s*(\d{5})\s*\//);
        const m = mm && mm[1] !== String(agc) ? q.records.find(x => pS(x.getCellValueAsString('fldun3cFC3XoZgKbq')) === mm[1]) : null;
        if (m) o.files = urlOf(JSON.stringify(m.getCellValue('fldQNt116RYLhv393') || '') + ' ' + m.getCellValueAsString('fldQNt116RYLhv393')); }
      return o; } catch (e) { console.log('p1 project: ' + e); return null; } };
  const pTeam = async () => { if (C.team) return C.team; C.team = {}; const rs = await pTable('teamrs', 'tblJgtBhj1HMe6ynw', ['fld7rNEsbv0Q6dj0y', 'fldYguDQLLoipFvt3']);
    for (const r of rs) { const n = pS(r.getCellValueAsString('fld7rNEsbv0Q6dj0y')), ph = pS(r.getCellValueAsString('fldYguDQLLoipFvt3'));
      if (/^rand/i.test(n) && !C.team.randy) C.team.randy = {name: n, phone: ph, first: 'Randy'}; if (/^robert/i.test(n) && !C.team.robert) C.team.robert = {name: n, phone: ph, first: 'Robert'}; } return C.team; };
  const pWho = async (o, d, aud, proj) => { if (globalThis.P1_PREVIEW_WHO) return Object.assign({}, globalThis.P1_PREVIEW_WHO);
    const auth = pS(o && o.headers && (o.headers.Authorization || o.headers.authorization)); const tok = n => { try { return pS(input.secret(n)); } catch (e) { return ''; } };
    const T = await pTeam(), fa = pL(d.from_field && d.from_field.address);
    if (/^accounting@/.test(fa)) return {name: 'AGC Accounting', phone: '', first: '', pm: false};
    let k = auth && tok('MISSIVE_TOKEN_RANDY') && auth.includes(tok('MISSIVE_TOKEN_RANDY')) ? 'randy' : auth && tok('MISSIVE_TOKEN_ROBERT') && auth.includes(tok('MISSIVE_TOKEN_ROBERT')) ? 'robert' : '';
    if (!k && proj && /rand/i.test(proj.pm)) k = 'randy'; if (!k && proj && /robert/i.test(proj.pm)) k = 'robert';
    return k && T[k] ? Object.assign({pm: true}, T[k]) : {name: 'Team AGC', phone: '', first: '', pm: false}; };
  const pNext = async instId => { if (!instId) return null; const rs = await pTable('proj', 'tblziZ2NmNH2m3HfJ', ['fldun3cFC3XoZgKbq', 'fldX3JuLARQL4lEek', 'fldA1kSKZSDYL7mpp', 'fld2vCkGYGAFZg7vY']);
    const now = Date.now() - 864e5; let best = null;
    for (const r of rs) { const ids = (r.getCellValue('fld2vCkGYGAFZg7vY') || []).map(x => x.id); if (!ids.includes(instId)) continue;
      const d = pS(r.getCellValueAsString('fldA1kSKZSDYL7mpp')); const t = Date.parse(d.length <= 10 ? d + 'T23:59:00Z' : d); if (!t || t < now) continue;
      if (!best || t < best.t) best = {t, agc: pS(r.getCellValueAsString('fldun3cFC3XoZgKbq')), title: pS(r.getCellValueAsString('fldX3JuLARQL4lEek')).replace(/^[\d\s()\/]+/, ''), date: d}; }
    return best; };
  // ---------- what the email IS ----------
  // 📦 SHIPPING EMAILS PICK THEIR OWN PICTURE (Humphrey 6.3, Dec 29 2026, Chris, relay recgug9CaX8cVJODO): 'to' = where graphics ship, not shipped yet
  // (Delivery coordinates); 'transit' = already on their way or tracking (Payload in transit); '' = not a shipping email. Never 'New mission details' for shipping.
  const __agcShip = (t, sure) => { t = String(t || '').replace(/\s+/g, ' ').slice(0, 700);
    if (!sure && /\breschedul|new install date|pushed back|\binvoices?\b|purchase order|\bPO\b|certificate|closeout|close-out/i.test(t)) return '';
    const later = /\b(once|when|as soon as|until|before|after)\b[^.!?]{0,70}\b(ships?|shipped|tracking|on (its|their) way)\b/i.test(t);
    if (!later && /\b(on (its|their) way|in transit|out for delivery|(has|have|was|were) (been )?shipped\b(?! to be)|shipped (out )?(on|today|yesterday)|tracking (number|link|#|info))/i.test(t)) return 'transit';
    if (/\b(shipping|delivery) (address|update|info|information|details)\b|\b(ships?|shipping|shipped|delivered) (?:(?:it|them|this|directly|straight|the [\w'-]+(?: [\w'-]+)?|your [\w'-]+(?: [\w'-]+)?) ){0,2}to\b|\bwhere\b[^.!?]{0,50}\b(ships?|shipping)\b/i.test(t)) return 'to';
    return sure ? 'to' : ''; };
  const KINDS = [
    {k: 'taxInc', re: /\b(W-?8\s?BEN(-E)?|W-?9)\b/i, and: /(here is what is missing|signed last page is missing|last page is missing|only (received )?page 1)/i, title: 'Almost there: your tax form needs one more thing', pill: 'Tax Form', intro: 'This is a request to complete your tax form.', action: true, partnerLevel: true, noCard: true},   // v4.7 (P1, Dec 22, relay recyYSljIxnEFyauj): incomplete tax form, the solution (online form link) right after the problem
    {k: 'w9', re: /\bW-?9\b/i, and: /(cannot be accepted|can't be accepted|not accepted|wrong form|need a new|needs a W-?9|W-?8)/i, title: 'W-9 needed', pill: 'W-9 Needed', intro: 'This is a request for a W-9. The form we received can\'t be accepted.', action: true, partnerLevel: true, doc: 'W-9'},
    {k: 'insOk', re: /(certificate of insurance|\bCOI\b|insurance certificate|your certificate)/i, and: /\b(is|was|has been|been) approved\b/i, title: 'Insurance approved', pill: 'Insurance Approved', intro: 'This is to confirm your insurance certificate is approved.'},   // v4.7 (Chris, Dec 22, relay recCbfj2Nele9GhbR): approved certificate, green only, from AGC Accounting
    {k: 'coiRenew', re: /(certificate of insurance|\bCOI\b|insurance policy|your certificate)/i, and: /\bexpired\b/i, title: 'Insurance certificate renewal', pill: 'Insurance Renewal', intro: 'This is a request for your renewed certificate of insurance.', action: true, partnerLevel: true, doc: 'renewed certificate'},
    {k: 'coiFix', re: /(certificate of insurance|\bCOI\b)/i, and: /(one change|need(s)? (a|one) (change|fix|correction)|correct(ed|ion)|fix)/i, title: 'Insurance certificate fix', pill: 'Insurance Fix', intro: 'This is a request to fix one detail on your certificate of insurance.', action: true, partnerLevel: true, doc: 'corrected certificate'},
    {k: 'coiReq', re: /(certificate of insurance|\bCOI\b)/i, and: /(send|upload|need|could you|please)/i, title: 'Insurance certificate request', pill: 'Insurance Request', intro: 'This is a request for an up to date certificate of insurance.', action: true, partnerLevel: true, doc: 'certificate'},
    {k: 'shipInfo', re: {test: t => __agcShip(t) === 'to'}, title: 'Shipping update', pill: 'Shipping Update', intro: ''},   // Dec 29 2026: where graphics ship, client or partner
    {k: 'track', re: {test: t => __agcShip(t) === 'transit'}, title: 'Shipment tracking', pill: 'Shipping Update', intro: ''},   // Dec 29 2026: on their way, with or without a tracking number
    {k: 'dateChange', re: /(reschedul|pushed back|moved to|new install date|install moves)/i, title: 'Install date change', pill: 'Date Change', intro: 'This is an install date change.', action: true},
    {k: 'invFix', re: /invoice/i, and: /(revised invoice|revise|correct(ed)? invoice|need a new invoice)/i, title: 'Revised invoice needed', pill: 'Invoice Fix', intro: 'This is a request for a revised invoice.', action: true},
    {k: 'invRcpt', re: /invoice/i, and: /(well received|received your invoice|invoice received|got your invoice)/i, title: 'Invoice receipt', pill: 'Invoice Receipt', intro: 'This is a receipt for your invoice.'},
    {k: 'poRcpt', re: /(\bPO\b|purchase order)/i, and: /(well received|received your (PO|purchase order)|PO received|got your (PO|purchase order))/i, title: 'Purchase order received', pill: 'PO Received', intro: 'This is to confirm we received your purchase order.'},
    {k: 'poCheck', re: /(\bPO\b|purchase order)/i, and: /please check/i, title: 'Please check your purchase order', pill: 'PO Check', intro: 'This is a request to check your purchase order.', action: true},   // v4.9 (relay rec7FrbVXrtfvL2Hv): PO READER's 'please check' replies (amount, currency, PO we can't place) keep their facts, orange
    {k: 'poNeed', re: /(\bPO\b|purchase order)/i, and: /(following up|send it|forward|don't have a PO|no PO|need(ed)? (a|the|your) (PO|purchase order)|could you please send)/i, title: 'Purchase order needed', pill: 'PO Needed', intro: 'This is a request for your purchase order.', action: true},
    {k: 'closeout', re: /closeout|close-out|close out/i, and: /(photos|uploaded|received)/i, title: 'Closeout photos received', pill: 'Closeout Received', intro: 'This is to confirm we received your closeout photos.', partnerOnly: true},
    {k: 'track', re: /tracking/i, and: /(shipped|shipment|tracking number)/i, title: 'Shipment tracking', pill: 'Tracking', intro: 'This is the tracking information for your shipment.'},
    {k: 'onbOpen', re: /(?!)/, title: 'Finish your AGC onboarding', pill: 'Onboarding', intro: '', action: true, partnerLevel: true, noC: true},   // P3 (Chris, Dec 27 2026, relay recY9kQDNh3AehRiA): ONE onboarding follow-up, every open step listed once, chosen only by the automation's type (kind: 'onbOpen')
    {k: 'docs', re: /(form|document)/i, and: /(received your|we received|got your)/i, title: 'Documents received', pill: 'Documents Received', intro: 'This is to confirm we received your documents.', partnerLevel: true},
    {k: 'ack', re: /\b(I've|I have|we've|we have) (got|received|now got)\b|\bgot (the|your) (remaining |updated |new |final )?(mock-?ups?|files?|artwork|proofs?|drawings?|layouts?|photos?)\b/i, title: 'Files received', pill: 'Received', clientOnly: true},
    {k: 'bday', re: /happy birthday/i, title: 'Happy birthday', pill: 'Celebration', intro: '', person: true},
    {k: 'anniv', re: /happy anniversary/i, title: 'Happy anniversary', pill: 'Celebration', intro: '', person: true}];
  const pKind = (text, subj, aud) => { const t = text + ' ' + subj; if (/\b\d+ of \d+ locations\b/i.test(t)) return {k: 'update', title: 'Project update', pill: 'Project Update', intro: 'This is a project update.'};   // v4.7: a multi-location status update stays a project update even when one location is rescheduled
    for (const K of KINDS) if (K.re.test(t) && (!K.and || K.and.test(t)) && (!K.clientOnly || aud === 'client') && (!K.partnerOnly || aud !== 'client')) return K;   // v4.7: a client mission update that mentions closeout photos is not a partner 'closeout received' email (writing rules preview, relay recExFnZ8pGKin72S)
    return {k: 'update', title: 'Project update', pill: 'Project Update', intro: 'This is a project update.'}; };
  // ---------- message text ----------
  const pParas = h => { let b = String(h || ''); const cut = b.search(/missive_signature|missive_quote|<blockquote|<table/i); if (cut >= 0) b = b.slice(0, cut).replace(/<[^<>]*$/, '');
    b = b.replace(/(?:<(?:div|p|span)[^>]*>|\s|&nbsp;|<br\s*\/?>)*\bOn (?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*, (?:(?!<\/?(?:div|p|br)\b)[\s\S]){0,300}?\bwrote:\s*(?:<\/(?:div|p|span)>|\s|&nbsp;|<br\s*\/?>)*$/i, '');
    b = b.replace(/<(style|script)[\s\S]*?<\/\1>/gi, '').replace(/\r/g, '').replace(/<\/p>/gi, '</p>\n\n');
    const lines = b.split(/<br\s*\/?>|<\/p>|<\/div>|<\/li>|\n/i).map(l => l.replace(/<li[^>]*>/gi, '\u2022 ').replace(/<(?!\/?(a|b|strong|em)\b)[^>]+>/gi, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim());
    const paras = []; let cur = []; for (const l of lines) { if (!l) { if (cur.length) paras.push(cur); cur = []; } else cur.push(l); } if (cur.length) paras.push(cur); return paras; }; // array of arrays of lines
  const plain = h => String(h).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
  const pThx = t => String(t).replace(/(^|[.!?]\s+)(thanks|thank you)( so much| again| a lot)?[,!.]+\s*/gi, '$1')
    .replace(/(^|[.!?]\s+|\s)(thanks|thank you)( so much| again| a lot)? for (?=(?!(?:every|any|some|no)thing\b)[a-z]+ing\b)/gi, (m, pre) => pre + (pre === ' ' ? 'we appreciate you ' : 'We appreciate you '))
    .replace(/(^|[.!?]\s+|\s)(thanks|thank you)( so much| again| a lot)? for /gi, (m, pre) => pre + (pre === ' ' ? 'we appreciate ' : 'We appreciate '));
  const isDetail = l => /^(\u2022|-|\*)\s/.test(plain(l)) || (/^<b>[^<]{2,80}<\/b>$/.test(l.trim()) && /\d/.test(l)) || (/^\*\*[^*]{2,80}\*\*$/.test(l.trim()) && /\d/.test(l));
  const rowsHtml = rows => rows.length ? '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:12px 0 0 0;">' + rows.map(([k, v]) => {
      const short = plain(v).length <= 22;
      return k ? '<tr><td valign="top" style="padding:8px 14px 0 0; width:34%; ' + F + ' font-size:12px; line-height:20px; font-weight:800; letter-spacing:1.4px; text-transform:uppercase; color:#8a8a92;">' + k + '</td><td valign="top" style="padding:8px 0 0 0; ' + F + ' font-size:16px; line-height:22px; font-weight:700; color:#ffffff;' + (short ? ' white-space:nowrap;' : '') + '">' + v + '</td></tr>'
        : '<tr><td colspan="2" style="padding:8px 0 0 0; ' + F + ' font-size:16px; line-height:22px; font-weight:700; color:#ffffff;' + (short ? ' white-space:nowrap;' : '') + '">' + v + '</td></tr>'; }).join('') + '</table>' : '';
  const card = (title, inner, action) => '<tr><td height="14" style="height:14px; line-height:14px; font-size:0;">&nbsp;</td></tr><tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0b0c0e" style="background:#0b0c0e; border:1px solid #232428; border-radius:24px;"><tr><td class="px" style="padding:36px 6% 36px 6%; mso-padding-alt:36px 48px 36px 48px;">' +
    '<h2 class="sec-h" style="margin:0 0 14px 0; ' + F + ' font-size:26px; line-height:32px; font-weight:800; letter-spacing:-0.8px; color:#ffffff;">' + pE(title) + '<span style="color:' + (action ? ORANGE : GREEN) + ';">.</span></h2>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-left:3px solid ' + (action ? ORANGE : GREEN) + '; padding:2px 0 2px 22px;"><p class="p" style="margin:0; ' + F + ' font-size:17px; line-height:26px; color:#c0c0c0;">' + inner + '</p></td></tr></table></td></tr></table></td></tr>';
  const partnerTiles = (portal, photos, files) => { const tiles = [];
    if (/^https:\/\/[^\s"'<>]+$/.test(portal)) tiles.push({u: portal, i: 'portal', t: 'MY<br>PORTAL'});
    if (photos) tiles.push({u: photos, i: 'photos', t: 'UPLOAD<br>PHOTOS'}); if (files) tiles.push({u: files, i: 'files', t: 'PROJECT<br>FILES'});
    if (!tiles.length) return ''; const ICON = 'https://christo2345.github.io/agc-website/email/agc-icon-', AF = 'font-family: Arial, Helvetica, sans-serif;';
    const one = tiles.length === 1 && tiles[0].i === 'portal', w = Math.floor(100 / tiles.length);
    const cells = tiles.map((x, k) => { const href = x.u.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
      return '<td width="' + w + '%" valign="top" style="width: ' + w + '%; padding: 0px ' + (k === tiles.length - 1 ? 0 : 5) + 'px 0px ' + (k === 0 ? 0 : 5) + 'px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: separate;"><tr><td align="center" bgcolor="#46484d" style="background-color: #46484d; background-image: linear-gradient(180deg, #5d5f65 0%, #46484d 46%, #35363a 100%); border: 1px solid #6b6d73; border-radius: 16px; padding: 18px 2px 16px 2px; ' + AF + '">' +
        '<a href="' + href + '" target="_blank" style="text-decoration: none;"><img src="' + ICON + x.i + '.png" width="56" height="56" alt="" style="display: block; width: 56px; height: 56px; border: 0px; margin: 0px auto;"></a>' +
        '<a href="' + href + '" target="_blank" style="display: block; padding-top: 10px; ' + AF + ' font-size: 11px; line-height: 14px; font-weight: bold; letter-spacing: 0.5px; white-space: nowrap; color: #ffffff; text-decoration: none;">' + x.t + '</a></td></tr></table></td>'; }).join('');
    return '<tr><td height="14" style="height:14px; line-height:14px; font-size:0;">&nbsp;</td></tr><tr><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: separate;"><tr><td bgcolor="#000000" style="background-color: #000000; border: 1px solid #232428; border-radius: 22px; padding: 22px 18px 18px 18px; ' + AF + '">' +
      '<div style="' + AF + ' font-size: 19px; line-height: 23px; font-weight: bold; color: #ffffff;">' + (one ? 'Your AGC portal' : 'Everything for this job') + '<span style="color: #92C64B;">.</span></div>' +
      '<div style="' + AF + ' font-size: 13px; line-height: 18px; color: #8a8a92; padding: 4px 0px 16px 0px;">' + (one ? 'Every detail of your jobs, and all your AGC paperwork.' : 'One tap. No digging through email.') + '</div>' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; table-layout: fixed;"><tr>' + cells + '</tr></table>' +
      (tiles[0].i === 'portal' ? '<div style="' + AF + ' font-size: 12px; line-height: 16px; color: #5e5e66; text-align: center; padding-top: 14px;">Your private portal link. Please don\'t forward this email.</div>' : '') + '</td></tr></table></td></tr>'; };
  // 🛰️ Mission Tracker (same block as the approved close-out email, Chris Dec 10 2026)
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
      // phones: one line under the bar, the current stage name only, under its own icon (left under stages 1 and 2, right under 6 and 7)
      const pc = (100 / n).toFixed(2);
      const capCells = ST.map(([name], i) => {
        const k = i + 1, al = k <= 2 ? 'left' : k >= 6 ? 'right' : 'center';
        return '<td width="' + pc + '%" valign="top" align="' + al + '" style="width:' + pc + '%; padding:0;">' + (k !== cur ? '&nbsp;' :
          '<p style="margin:0;' + (al === 'center' ? ' margin-left:-80px; margin-right:-80px;' : al === 'left' ? ' margin-right:-240px;' : ' margin-left:-240px;') + ' padding:10px 0 0 0; ' + F + ' font-size:14px; line-height:20px; font-weight:800; color:#ffffff; white-space:nowrap; text-align:' + al + ';">' + name + '</p>') + '</td>';
      }).join('');
      return '<style>@media only screen and (max-width:759px){ .pb-lbl{display:none !important;} .pb-c{width:26px !important; height:26px !important; line-height:26px !important; font-size:12px !important;} .pb-cn{width:24px !important; height:24px !important;} .pb-i{width:14px !important; height:14px !important;} .pb-tada,.pb-tc{width:38px !important; height:38px !important;} .pb-row{height:38px !important;} }</style>' +
        '<tr><td class="px" style="padding:30px 6% 0 6%; mso-padding-alt:30px 48px 0 48px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed; width:100%;"><tr>' + cells + '</tr></table>' +
        '<div class="pb-cap" style="max-height:0; max-height:max(0px, calc((760px - 100vw) * 9999)); overflow:hidden; mso-hide:all;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed; width:100%;"><tr>' + capCells + '</tr></table></div></td></tr>';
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
  // v4.7b (Chris, Dec 22, relay recMNodfzrZrD4OUk): the INSTALLER Mission Tracker, copied as is from 💸 PAYOUT CLEARED (desk 4.1 stages, the same
  // tracker as Robert's 'Insurance certificate needed' email): 1 Installation request · 2 Mission accepted · 3 Payload in transit · 4 T-minus 1 ·
  // 5 Touchdown · 6 Flight log filed · 7 Payout cleared. Nothing new built.
  const __IT = (() => {
    const IMG = 'https://christo2345.github.io/agc-website/email/agc-mission-';
    // 🏆 the APPROVED installer trophy with sparkles (desk 4.1 sandbox inst-7-tada.png, final per Chris Dec 10 ~2:45 PM MT), hosted in AGC's Wix media
    // (Round 2, Dec 10: re-uploaded, the first upload was corrupted and showed blank, which is why stage 7 looked missing; 44px so 7 stages fit a phone)
    const TADA = 'https://static.wixstatic.com/media/5dd3dc_453313469715485aba4dc141b2935ad5~mv2.png';
    const ST = [['Installation request', '#F2B33D', '1-transmission'], ['Mission accepted', '#F27A3D', '2-flightplan'], ['Payload in transit', '#E5487F', '5-payload'],
      ['T-minus 1', '#9B5DE5', '6-launch'], ['Touchdown', '#4C7EF3', '4-crew'], ['Flight log filed', '#1FB8A6', '3-cleared'], ['Payout cleared', '#92C64B', '7-complete']];
    const F = "font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif;";
    const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
    const mix = (a, b) => '#' + hex(a).map((v, i) => Math.round((v + hex(b)[i]) / 2).toString(16).padStart(2, '0')).join('');
    const seg = (from, to, on) => on
      ? '<td height="5" bgcolor="' + mix(from, to) + '" style="height:5px; background-color:' + mix(from, to) + '; background-image:linear-gradient(90deg,' + from + ',' + to + '); font-size:0; line-height:0;">&nbsp;</td>'
      : '<td height="5" bgcolor="#2e2f34" style="height:5px; background-color:#2e2f34; font-size:0; line-height:0;">&nbsp;</td>';
    const empty = '<td height="5" style="height:5px; font-size:0; line-height:0;">&nbsp;</td>';
    // 📈 MISSION TRACKER v2, PARTNER (Humphrey, Dec 28 2026; Chris Dec 24 "make this a standard ... client facing and vendor facing", relay recnjFiqHKZTX2SJx):
    // the same growing bar as the client emails: ONE picture for the circles and the bar (first frame = finished bar, for old Outlook), labels stay real text,
    // desktop or phone picture switched INLINE (no style block). Stage 7 Payout cleared = the landed-rocket badge (agc-tracker-partner-7-*.gif). Old look kept as bar0.
    const bar = cur => {
      cur = Math.max(1, Math.min(7, Number(cur) || 1));
      const G = 'https://christo2345.github.io/agc-website/email/agc-tracker-partner2-', FF = F;
      const NM = ['Installation request', 'Mission accepted', 'Payload in transit', 'T-minus 1', 'Touchdown', 'Flight log filed', 'Payout cleared'];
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
    const bar0 = cur => {
      cur = Math.max(1, Math.min(7, Number(cur) || 1)); const n = ST.length;
      const cells = ST.map(([name, col, img], i) => {
        const k = i + 1, done = k < cur, now = k === cur, tada = now && k === n;
        const prev = i > 0 ? mix(ST[i - 1][1], col) : col, nxt = i < n - 1 ? mix(col, ST[i + 1][1]) : col;
        const L = i === 0 ? empty : seg(prev, col, k <= cur), R = i === n - 1 ? empty : seg(col, nxt, k < cur);
        const circ = tada
          ? '<td width="44" height="44" align="center" valign="middle" class="pb-tc" style="width:44px; height:44px; font-size:0; line-height:0;"><img src="' + TADA + '" width="44" height="44" alt="Payout cleared" class="pb-tada" style="display:block; width:44px; height:44px; border:0;"></td>'
          : done
          ? '<td width="34" height="34" align="center" valign="middle" bgcolor="' + col + '" class="pb-c" style="width:34px; height:34px; background:' + col + '; border:2px solid #000000; border-radius:999px; font-size:0; line-height:0;"><img src="' + IMG + 'check.png" width="18" height="18" alt="Done" class="pb-i" style="display:block; width:18px; height:18px; margin:0 auto; border:0;"></td>'
          : now
          ? '<td width="56" height="56" align="center" valign="middle" class="pb-tc" style="width:56px; width:min(56px, 11vw); height:56px; height:min(56px, 11vw); font-size:0; line-height:0;"><img src="' + IMG + 'pulse-partner-' + k + '.gif" width="56" height="56" alt="' + name + '" class="pb-tada" style="display:block; width:56px; width:min(56px, 11vw); height:56px; height:min(56px, 11vw); border:0;"></td>'   // 💓 P3 (Chris, Dec 27 2026, relay recpnGmK8aM0wa9s2): the installer's current stage pulses exactly like the client tracker (GIF, first frame = still icon)
          : '<td width="34" height="34" align="center" valign="middle" bgcolor="#0b0c0e" class="pb-c" style="width:34px; height:34px; background:#0b0c0e; border:2px solid #2e2f34; border-radius:999px; ' + F + ' font-size:14px; font-weight:800; color:#5e5e66; line-height:34px;">' + k + '</td>';
        const w = tada ? 44 : now ? 56 : 40, pct = (100 / n).toFixed(2);
        return '<td width="' + pct + '%" valign="top" align="center" style="width:' + pct + '%; padding:0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' +
          '<td style="padding:0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' + L + '</tr></table></td>' +
          '<td width="' + w + '" height="56" align="center" valign="middle" class="pb-row" style="width:' + w + 'px; height:56px; padding:0;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr>' + circ + '</tr></table></td>' +
          '<td style="padding:0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' + R + '</tr></table></td></tr></table>' +
          '<p class="pb-lbl" style="margin:2px 2px 0 2px; ' + F + ' font-size:12px; line-height:16px; word-break:normal; overflow-wrap:normal; hyphens:none; overflow:hidden; max-height:none; max-height:max(0px, calc((100vw - 760px) * 9999)); font-weight:' + (now ? '800' : '700') + '; color:' + (now ? '#ffffff' : done ? '#c0c0c0' : '#5e5e66') + ';">' + name + '</p></td>';
      }).join('');
      return '<style>@media only screen and (max-width:759px){ .pb-lbl{display:none !important;} .pb-c{width:26px !important; height:26px !important; line-height:26px !important; font-size:12px !important;} .pb-cn{width:24px !important; height:24px !important;} .pb-i{width:14px !important; height:14px !important;} .pb-tada,.pb-tc{width:38px !important; height:38px !important;} .pb-row{height:38px !important;} .pb-cap{max-height:none !important; overflow:visible !important;} } @media only screen and (min-width:760px){ .pb-cap{max-height:0 !important; overflow:hidden !important;} }</style>' +
        '<tr><td class="px" style="padding:30px 6% 0 6%; mso-padding-alt:30px 48px 0 48px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed; width:100%;"><tr>' + cells + '</tr></table>' +
        '<div class="pb-cap" style="max-height:0; max-height:max(0px, calc((760px - 100vw) * 9999)); overflow:hidden; mso-hide:all; text-align:center;"><p style="margin:0; padding:12px 0 0 0; ' + F + ' font-size:15px; line-height:20px; font-weight:800; color:#ffffff; white-space:nowrap; word-break:normal; overflow-wrap:normal;">' + ST[cur - 1][0] +
          '</p></div></td></tr>'; // Round 2 (Chris): on phones ONLY the current stage name, one line
    };
    const ANCHOR = '<tr><td class="px" style="padding:28px 6% 0 6%; mso-padding-alt:28px 48px 0 48px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background:#000000; border:1px solid #2e2f34; border-radius:18px;">';
    const insert = (html, stage) => {
      const s = String(html || ''), i = s.indexOf(ANCHOR);
      if (i < 0 || s.includes('class="pb-row"')) return s;
      const b = bar(stage), css = b.slice(0, b.indexOf('</style>') + 8), row = b.slice(css.length);
      let out = s.slice(0, i) + row + s.slice(i);
      out = /<\/head>/i.test(out) ? out.replace(/<\/head>/i, css + '</head>') : css + out;
      return out;
    };
    return {bar, insert, ANCHOR};
  })();

  const pBrand = b => {
    let tpl = P1_TPL; const sp = '<tr><td height="14" style="height:14px; line-height:14px; font-size:0;">&nbsp;</td></tr>';
    const i1 = tpl.indexOf(sp), i2 = tpl.indexOf(sp, i1 + 1); if (i1 < 0 || i2 < 0 || tpl.indexOf('{{PROJECT}}</p>') < 0) throw new Error('template changed');
    tpl = tpl.slice(0, i1) + '[[MID]]' + tpl.slice(i2); tpl = tpl.replace('{{PROJECT}}</p>', '{{PROJECT}}</p>[[DETAILS]]');
    if (b.noCard) tpl = tpl.replace(/<tr><td class="px" style="padding:28px 6% 0 6%;[^>]*><table [^>]*border-radius:18px;"><tr><td [^>]*><p [^>]*>&#9679;&nbsp; \{\{CARDLABEL\}\}<\/p><p class="pj"[^>]*>\{\{PROJECT\}\}<\/p>\[\[DETAILS\]\]<\/td><\/tr><\/table><\/td><\/tr>/, '');   // v4.7: no card box (taxInc)
    if (b.client) tpl = tpl.replace('</style></head>', P1_CLIENT_TILECSS + '</style></head>');
    const dig = pS(b.phone).replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
    const phone = dig.length === 10 ? '(' + dig.slice(0, 3) + ') ' + dig.slice(3, 6) + '-' + dig.slice(6) : '1 (877) 395-7435', tel = dig.length === 10 ? '+1' + dig : '+18773957435';
    const gc = dig.length === 10 && !/^8(00|33|44|55|66|77|88)/.test(dig) && pS(b.gcFirst);
    const GCLINE = gc ? 'Call ' + pE(b.gcFirst) + ' at <a href="tel:' + tel + '" style="color:#ffffff; font-weight:800; text-decoration:none; white-space:nowrap;">' + pE(phone) + '</a>, or just reply to this email.' : 'Just reply to this email and we will get right back to you.';
    const V = {TITLE: pE(b.title), PRE: pE(b.pre), PILL: pE(b.pill), H1: pE(b.h1), H2: pE(b.h2), JOBLINE: b.lead, CARDLABEL: pE(b.card), PROJECT: b.projectHtml != null ? b.projectHtml : pE(b.project), BTNROW: '<tr><td style="height:36px; line-height:36px; font-size:0;">&nbsp;</td></tr>',
      SECTION: '', NOTES: '', GCLINE, PMPHONE: pE(phone), PMTEL: tel, PM: pE(b.signName || 'Team AGC'), PMTITLE: '<span style="color:#8a8a92;">' + pE(b.signTitle || 'American Graphic Contractors') + '</span>',
      FOOT: 'Questions? Just reply to this email.', LINK: 'https://www.agcflow.com'};
    if (!b.h2) tpl = tpl.replace(/<h1 class="hero-h" style="margin:4px 0 0 0;[^>]*>\{\{H2\}\}<\/h1>/, '');
    // v5.3 (Chris, Dec 24, relay recRJmPbvxfYQnybe): the big header picture is never a link (people tap it by accident on phones). The logos keep theirs. Kit rule: never wrap the header picture in <a>.
    tpl = tpl.replace(/<a [^>]*>(<img [^>]*agc-email-hero[^>]*>)<\/a>/g, '$1');
    // v5.0 (Chris, Dec 24, relay rec8DSYVaNxzMjL5Q): a stage header picture carries the words (title + one line, alt text = the same words), so the headline under it goes
    if (b.hero && b.hero.src) { const hi = tpl.indexOf('agc-email-hero.jpg'), s0 = tpl.lastIndexOf('<img src="', hi), s1 = tpl.indexOf('>', hi); if (hi < 0 || s0 < 0 || s1 < 0) throw new Error('template changed (hero)');
      // v5.5 (Chris, Dec 25, relays rec0SA782JwrNCfFh + recshuspeZYiwpUdi): below 760 px the tall phone header (same name + '-phone', 780 x 684) replaces the wide one, and the status pill top right goes (only the logo stays).
      // Inline switch like the Mission Tracker (no style block, Gmail-safe); Outlook desktop and mail apps that can't switch keep the wide header. No phone file on the list = wide header only, never an empty spot.
      const __D = 'overflow:hidden; max-height:none; max-height:max(0px, calc((100vw - 760px) * 9999));', __PH = 'max-height:0; max-height:max(0px, calc((760px - 100vw) * 9999)); overflow:hidden; mso-hide:all;', __ALT = ' font-family:Arial, Helvetica, sans-serif; font-size:22px; line-height:30px; font-weight:800; color:#ffffff;';
      const __pm = String(b.hero.src).match(/agc-hero-([a-z0-9-]+)\.gif$/), __phone = __pm && ['1-transmission-received', '2-flight-plan-sent', '3-cleared-for-launch', '4-crew-assigned', '5-payload-in-transit', 'delivery-coordinates', '6-launch-day', '7-mission-complete', 'account-statement', 'documents-approved', 'invoice', 'mission-cancelled', 'mission-details-updated', 'mission-update-v4', 'mission-request', 'new-mission-details', 'payment-received', 'photos-needed', 'purchase-order-received', 'quote-request', 't-minus-one', 'time-to-renew', 'welcome-aboard', 'pre-flight-check', 'onboarding-one', 'onboarding-few', 'tax-form-one-more-thing', 'insurance-update', 'revised-invoice-needed', 'invoice-received', 'purchase-order-needed-v2', 'photos-received', 'files-received', 'birthday', 'quick-question', 'payment-sent'].includes(__pm[1]) ? String(b.hero.src).replace(/\.gif$/, '-phone.gif') : '';
      const __wide = '<img src="' + b.hero.src + '" width="1098" alt="' + pE(b.hero.alt) + '" style="display:block; width:100%; max-width:1098px; height:auto; border:0; border-radius:23px 23px 0 0;' + __ALT + '">';
      tpl = tpl.slice(0, s0) + (__phone ? '<div style="' + __D + '">' + __wide + '</div><!--[if !mso]><!--><div style="' + __PH + '"><img src="' + __phone + '" width="780" alt="' + pE(b.hero.alt) + '" style="display:block; width:100%; height:auto; border:0; border-radius:23px 23px 0 0;' + __ALT + '"></div><!--<![endif]-->' : __wide) + tpl.slice(s1 + 1);
      tpl = tpl.replace(/<table role="presentation" align="right" class="hide-m" cellpadding="0" cellspacing="0" border="0" style="margin-top:6px;"><tr><td (style="padding:9px 16px;[^"]*")>([\s\S]*?)<\/td><\/tr><\/table>/, (m, st, inner) => '<table role="presentation" align="right" class="hide-m" cellpadding="0" cellspacing="0" border="0" style="margin-top:6px;"><tr><td style="padding:0;"><div style="' + __D + '"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td ' + st + '>' + inner + '</td></tr></table></div></td></tr></table>');
      const h0 = tpl.indexOf('<tr><td class="px" style="padding:44px 6% 0 6%;'), h1e = tpl.indexOf('</td></tr>', tpl.indexOf('{{H1}}')); if (h0 < 0 || h1e < 0) throw new Error('template changed (h1)');
      tpl = tpl.slice(0, h0) + tpl.slice(h1e + 10).replace('<tr><td class="px" style="padding:24px 6% 0 6%; mso-padding-alt:24px 48px 0 48px;"><p class="pl"', '<tr><td class="px" style="padding:40px 6% 0 6%; mso-padding-alt:40px 48px 0 48px;"><p class="pl"'); }
    let html = tpl.replace(/\{\{([A-Z0-9]+)\}\}/g, (m, k) => (k in V ? V[k] : m));
    if (b.action) { html = html.replace('color:#92C64B;">&#9679;&nbsp; ' + pE(b.card) + '</p>', 'color:' + ORANGE + ';">&#9679;&nbsp; ' + pE(b.card) + '</p>');
      // v4.3 (Chris, Dec 21, relay recuXRdV30VH5UaXj): anything they must act on is ORANGE (status dot, status, title dot); green only when all is good
      html = html.replace('<span style="color:#92C64B;">&#9679;</span>&nbsp; ' + pE(b.pill) + '</td>', '<span style="color:' + ORANGE + ';">&#9679;</span>&nbsp; ' + pE(b.pill) + '</td>')   // v4.4 (Chris, Dec 22): only the DOT is orange, the label keeps its color
        .replace(pE(b.h1) + '<span style="color:#92C64B;">.</span></h1>', pE(b.h1) + '<span style="color:' + ORANGE + ';">.</span></h1>'); }
    const left = html.match(/\{\{[A-Z0-9]+\}\}/g); if (left) throw new Error('unfilled ' + left.join(', '));
    if (/[\u2014\u2013]|&mdash;|&ndash;|thank you|thanks/i.test(html.replace(/Thank you for your purchase order/g, ''))) throw new Error('writing rules check failed');   // v5.2: Chris's own opening line for a PO receipt is allowed
    html = html.replace('[[DETAILS]]', b.details || '').replace('[[MID]]', b.mid || '');
    return '<div style="background:#000000; width:100%; max-width:100%; overflow:hidden;">' + html + '</div>'; };
  // 🟧 ANYTHING WE ASK GOES IN THE ORANGE BOX (Barnaby 6.2, Dec 29 2026, Chris: "it's actionable with a bullet point and the orange box", relay recTs0kFOqHxcBUVw).
  // Runs only when the email has no Next step. Every sentence that asks something goes in ONE orange box, in the place of the first one, as a bullet; a reason right after it
  // stays with it; stores named in a question become bullets under it with their AGC #. An email that asks nothing leaves exactly as before.
  const pIsAsk = s => { const t = plain(s).replace(/&#39;|&rsquo;/g, "'").trim();
    if (/\b(any|other|more) (other |more )?(questions?|concerns?)\b|questions or concerns|^how are you\b/i.test(t)) return false;
    return /\?["')\]]*$/.test(t) || /^(?:also,?\s+|and\s+|then\s+)?(?:please|kindly)\s+(?:also\s+)?(?:send|confirm|reply|share|provide|let (?:me|us) know|check|review|sign|upload)\b/i.test(t)
      || /(?:,|\band|\bso)\s+(?:please|kindly)\s+(?:also\s+)?(?:send|confirm|reply|share|provide|let (?:me|us) know|check|review|sign|upload)\b/i.test(t); };   // Dec 31 (Chris, relay recrHiqvA7hYIhACH): also a request in the middle of a sentence
  const pAsksIn = h => String(h).split(/<br>|(?<=[.!?])\s+/).some(pIsAsk);
  const pIsWhy = s => /^(that way|this way|I'd like|I want|I need|we'd like|we want|we need|so (I|we|the)\b|it helps|they (only|just|all)\b|(I|we)'ll (check|confirm|pass|make sure|get it|add|update)\b)/i.test(plain(s).replace(/&#39;|&rsquo;|\u2019/g, "'"));
  const pStores = async agc => { if (!agc) return []; const rs = await pTable('sib', 'tblziZ2NmNH2m3HfJ', ['fldX3JuLARQL4lEek', 'fldX01rRv3O4xyjFR']);
    const rows = rs.map(r => ({n: pS(r.getCellValueAsString('fldX3JuLARQL4lEek')), s: pS(r.getCellValueAsString('fldX01rRv3O4xyjFR'))})).map(r => ({...r, num: (r.n.match(/^\D{0,3}(\d{5})\b/) || [])[1] || '', m: (r.n.match(/\((\d{5})\)/) || [])[1] || ''}));
    const own = rows.find(r => r.num === String(agc)), master = rows.some(r => r.m === String(agc)) ? String(agc) : own && own.m; if (!master) return [];
    const nw = x => ' ' + String(x).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
    return rows.filter(r => r.m === master && r.num).map(r => ({num: r.num, w: nw(r.n.split(' - ').slice(1).join(' ') + ' ' + r.s)})); };
  const pAsks = async (body, agc) => {
    const SQ = '<span style="color:' + ORANGE + '; font-size:12px;">&#9632;</span>&nbsp;&nbsp;&nbsp;', MARK = '\u0001', asks = []; let head = '';
    const isH = l => /^<b>(?:(?!<\/b>).)*<\/b>$/.test(l.trim()), isLead = l => /:$/.test(plain(l)) && plain(l).length <= 70 && !/&#9632;|^<span style="display:inline-block/.test(l);
    const even = s => ['b', 'a', 'strong', 'em', 'span'].every(t => (s.match(new RegExp('<' + t + '\\b', 'gi')) || []).length === (s.match(new RegExp('</' + t + '>', 'gi')) || []).length);
    let out = [];
    const takeLead = L => { const at = L.length ? L : out[out.length - 1]; if (!at || !Array.isArray(at)) return; const l = at[at.length - 1]; if (!l || l === MARK || !isLead(l)) return;
      at.pop(); if (!L.length && !at.length) out.pop(); if (!head) head = plain(l).replace(/\s*:$/, ''); };
    for (const p of body) {
      if (/<table|<!--box-->/.test(p)) { out.push(p); continue; }
      const L = []; let took = false;
      for (const l of p.split('<br>')) {
        const det = l.match(/^(<span style="display:inline-block[^>]*>)([\s\S]*)(<\/span>)$/), inner = (det ? det[2] : l).replace(/^\s*\d{1,2}[.)]\s+(?=\S)/, '');
        const ss = inner.split(/(?<=[.!?])\s+/);
        if (isH(l) || !ss.some(pIsAsk) || !ss.every(even)) { L.push(l); continue; }
        const wrap = a => a.length ? [(det ? det[1] : '') + a.join(' ') + (det ? det[3] : '')] : []; let rest = []; took = true;
        for (let i = 0; i < ss.length; i++) {
          if (!pIsAsk(ss[i])) { rest.push(ss[i]); continue; }
          const x = {q: ss[i], ctx: '', why: ''};
          if (rest.length && /\b(those|these|them|the rest)\b/i.test(plain(x.q)) && !/^(we appreciate|thank|perfect|got|great|hi|hey|no problem)/i.test(plain(rest[rest.length - 1]))) x.ctx = rest.pop();
          if (i + 1 < ss.length && !pIsAsk(ss[i + 1]) && pIsWhy(ss[i + 1])) x.why = ss[++i];
          L.push(...wrap(rest)); rest = []; takeLead(L);
          if (!asks.length) L.push(MARK); else x.q = x.q.replace(/\babove\b/g, 'below');   // it moves up to the first one, so 'above' becomes 'below'
          asks.push(x); }
        L.push(...wrap(rest)); }
      if (L.length) out.push(L); else if (took) { const h = out[out.length - 1]; if (Array.isArray(h) && h.length === 1 && isH(h[0])) out.pop(); } }   // a heading whose only line moved into the box goes too
    if (!asks.length) return null;
    // stores named in a question: bullets under it, each with its AGC #
    let sib = null; const find = async n => { sib = sib || await pStores(agc); const w = plain(n).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); if (!w) return ''; const hit = sib.filter(r => w.split(' ').every(k => r.w.includes(' ' + k + ' '))); return hit.length === 1 ? hit[0].num : ''; };
    const NM = "[A-Z][\\w.'/&-]*(?:\\s+[A-Z][\\w.'/&-]*){0,3}", RUN = new RegExp('(?<![\\w>])' + NM + '(?:,\\s+' + NM + ')*(?:,?\\s+and\\s+' + NM + ')', 'g');
    for (const x of asks) { x.stores = [];
      const cands = [...x.q.matchAll(/\s*\(([^()]{5,400})\)/g)].map(m => [m[0], m[1], '']).concat([...x.q.replace(/\([^()]*\)/g, m => ' '.repeat(m.length)).matchAll(RUN)].map(m => [m[0], m[0], 'these stores']));
      for (const [whole, list, put] of cands) { const it = list.split(/,\s+and\s+|,\s*|\s+and\s+/).map(s => s.trim()).filter(Boolean); if (it.length < 2 || it.some(s => s.length > 40)) continue;
        const nums = []; for (const s of it) nums.push(await find(s)); const got = nums.filter(Boolean).length;
        if (put ? got !== it.length : got < 2) continue;
        x.stores = it.map((s, i) => pE(plain(s)) + (nums[i] ? ' (AGC ' + nums[i] + ')' : '')); x.q = x.q.replace(whole, () => put).replace(/\s+([?.,])/g, '$1'); break; } }
    const row = (h, pad) => '<div style="padding-left:' + (pad + 22) + 'px; text-indent:-22px;">' + h + '</div>', W = h => '<span style="color:#ffffff; font-weight:700;">' + h + '</span>';
    const rows = asks.flatMap(x => [row(SQ + (x.ctx ? x.ctx + ' ' : '') + W(x.q) + (x.why && !x.stores.length ? ' ' + x.why : ''), 0), ...x.stores.map(s => row(SQ + '<span style="color:#ffffff;">' + s + '</span>', 22)), ...(x.why && x.stores.length ? ['<div style="padding-left:22px;">' + x.why + '</div>'] : [])]);
    const box = pBox([{h: pE(head) || (asks.length === 1 && /\?$/.test(plain(asks[0].q)) ? 'One question for you' : 'What we need from you'), body: '<div style="height:0; line-height:0; font-size:0;"></div><br>' + rows.join('<br>')}], ORANGE, true).replace(/font-weight:800; white-space:nowrap;/g, 'font-weight:800;');   // a long date may wrap inside the box, so phones never cut it off
    return out.flatMap(L => { if (!Array.isArray(L)) return [L]; const i = L.indexOf(MARK); if (i < 0) return [L.join('<br>')]; return [L.slice(0, i).join('<br>'), box, L.slice(i + 1).join('<br>')].filter(Boolean); }); };
  const pWrap = async (d, o, liveOnly) => {
    const T = P1_BRAND_TYPE || {}; const subj = pS(d.subject) || pS(d.conversation_subject);
    const to = pL(((d.to_fields || [])[0] || {}).address);
    let paras = pParas(d.body).map(p => p.map(l => pDash(l)));
    if (paras.length) { const lp = paras[paras.length - 1]; const k = lp.findIndex(l => /^proud to (be your partner|partner with you|work with you)\b/i.test(plain(l))); if (k >= 0 && lp.length - k <= 3) { lp.splice(k); if (!lp.length) paras.pop(); } }   // v4.7c (Chris via P2, Dec 23): the template signs 'Proud to be your partner,' once
    // sign-off out (the manager signs once inside the template)
    for (let i = 0; i < 4 && paras.length; i++) { const t = plain(paras[paras.length - 1].join(' '));
      if (t.split(/\s+/).length <= 6 && /^(best|cheers|regards|kind regards|warm regards|talk soon|sincerely|thanks|thank you|many thanks|have a great|proud to be your partner|proud to partner with you|randy|randall|robert|chris|christian|team agc|agc accounting|agc support|the agc team|the team at agc|american graphic contractors)\b/i.test(t)) paras.pop(); else break; }
    // greeting out (we write our own)
    let first = '';
    if (paras.length) { const g = plain(paras[0][0]); const m = g.match(/^(hi|hey|hello|dear|good (morning|afternoon|evening))\s+([^,!.]{1,40})[,!.]?\s*(.*)$/i);
      if (m && g.length <= 80) { first = pS(m[3]); if (pS(m[4])) paras[0][0] = m[4]; else paras[0].shift(); if (!paras[0].length) paras.shift(); } }
    const text = paras.map(p => plain(p.join(' '))).join(' ');
    const agcM = (subj + ' ' + text).match(/\bAGC\s*#?\s*(\d{5})\b/); const agc = agcM ? agcM[1] : '';
    const inst = await pInstaller(to), cli = inst ? null : await pClient(to);
    let aud = globalThis.P1_PREVIEW_AUD || T.aud || (inst ? 'partner' : cli ? 'client' : 'partner');
    if (aud === 'auto') aud = inst ? 'partner' : cli ? 'client' : 'partner';
    const partner = aud === 'partner';
    let K = T.kind ? (KINDS.find(x => x.k === T.kind) || pKind(text, '', aud)) : pKind(text, '', aud);
    const __st = partner ? 0 : statCount(paras); if (__st >= 2 && K.k !== 'update') K = pKind('1 of 1 locations', '', aud);   // v6.2: two status lists or more = a mission update, whatever else the text mentions
    const __mu = K.k === 'update' && !partner && (__st >= 2 || (__st === 1 && /\b\d+ of \d+ locations\b/i.test(text)));
    if (T.only === 'update' && !__mu) throw new Error('not a mission update');   // an automation that keeps its own older kit for the other emails
    if (__mu) K = Object.assign({}, K, {title: 'Mission update', pill: 'Mission Update', intro: ''}); else if (liveOnly && K.k === 'update') throw new Error('a general reply stays as it is (no status list)');
    if (liveOnly && !P1_BRAND_LIVE_KINDS.includes(K.k) && globalThis.P1_ONE_REAL_PREVIEW !== K.k) throw new Error('kind ' + K.k + ' stays on 18341 until Chris approves it');
    // v4.6 (Chris, Dec 22, preview 2, relay recCUjhPRtFsH4EOL): a revised invoice request always comes from AGC Accounting (accounting@), never a PM, so the reply goes to accounting@; made with the accounting login
    if ((K.k === 'invFix' || K.k === 'insOk') && !/^accounting@/i.test(pS(d.from_field && d.from_field.address))) { d.from_field = {address: 'accounting@americangraphiccontractors.com', name: 'AGC Accounting'};
      try { const __t = pS(input.secret('MISSIVE_TOKEN')), __h = o && o.headers; if (__t && __h) { if (typeof __h.set === 'function') __h.set('Authorization', 'Bearer ' + __t); else { delete __h.authorization; __h.Authorization = 'Bearer ' + __t; } } } catch (e) { console.log('invFix sender: ' + e); } }
    if (K.k === 'ack') { const nm = (text.match(/\b(mock-?ups?|files?|artwork|proofs?|drawings?|layouts?|photos?)\b/i) || [])[1]; if (nm) K = Object.assign({}, K, {title: nm.charAt(0).toUpperCase() + nm.slice(1).toLowerCase() + (/s$/i.test(nm) || /artwork/i.test(nm) ? '' : 's') + ' received'}); }
    // v4.2 (Chris, Dec 21): COI and W-9 are PARTNER-level, never tied to a job; the AGC # shows once, in the mission box only.
    const coi = /^coi/.test(K.k);
    const projTied = !!agc && !K.partnerLevel;
    const proj = agc ? await pProject(agc) : null;
    const fmtD = v => { try { return new Date(v.length <= 10 ? v + 'T12:00:00Z' : v).toLocaleDateString('en-US', {weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'}); } catch (e) { return v; } };
    // the message: thanks lines out, partner pay-date line out, sentence case, each detail once
    const seenMoney = new Set();
    paras = paras.map(p => p.map(l => pThx(l)).map(l => partner ? l.replace(/\s*Payment terms are[^.]*\.\s*/gi, ' ').trim() : l).filter(l => plain(l)));
    paras = paras.filter(p => p.length).map(p => { p[0] = p[0].replace(/^([a-z])/, c => c.toUpperCase()); return p; });
    const msg = [];
    const normT = x => plain(x).toLowerCase().replace(/\bagc\b|#|[\u00b7:|\/()'-]/g, ' ').replace(/\s+/g, ' ').trim();
    const projN = normT('AGC ' + agc + ' ' + (proj ? proj.title : '') + ' ' + subj);
    const noAgc = l => !projTied ? l : l.replace(new RegExp('\\s*\\(\\s*AGC\\s*#?\\s*' + agc + '\\s*\\)', 'g'), '')
      .replace(new RegExp('(?:the\\s+)?(?:AGC\\s+)?(?:mission|project|job)?\\s*AGC\\s*#?\\s*' + agc + '(?:\\s*\\([^)]*\\))?', 'g'), ' the mission below').replace(/\s{2,}/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
    for (const p of paras) { const keep = [];
      for (const l0 of p) { let l = l0.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
        if (isDetail(l)) { let v = l.replace(/^(\u2022|-|\*)\s*/, '');
          if (projTied) v = v.replace(new RegExp('^\\s*AGC\\s*#?\\s*' + agc + '\\s*[\u00b7:\\/-]?\\s*[^:]*:\\s*'), '');
          const money = (plain(v).match(/\$[\d,]+(\.\d{2})?/g) || []);
          for (const mny of money) { if (seenMoney.has(mny)) v = v.replace(new RegExp('\\s*[:\u00b7-]?\\s*' + mny.replace(/[$.]/g, '\\$&') + '(\\s*[A-Z]{3})?\\s*$'), ''); seenMoney.add(mny); }
          v = v.replace(/^(\s*(?:<[^>]+>)?\s*)([a-z])/, (m, a, c) => a + c.toUpperCase());
          const nv = normT(v); if (!nv || (nv.length > 6 && projN.includes(nv)) || /^scheduled\b/i.test(plain(v))) continue;
          { const sp = '<span style="display:inline-block; max-width:100%; overflow-wrap:anywhere; color:#ffffff; font-weight:700;' + (plain(v).length <= 44 && !/\S{15,}/.test(plain(v)) ? ' white-space:nowrap;' : '') + '">' + v + '</span>';
          keep.push((K.k === 'update' || K.k === 'taxInc' || K.k === 'insOk') ? '<span style="display:block; padding-left:22px; text-indent:-22px;"><span style="color:' + (K.k === 'taxInc' ? ORANGE : GREEN) + '; font-size:12px;">&#9632;</span>&nbsp;&nbsp;&nbsp;<span style="color:#ffffff; font-weight:700; overflow-wrap:anywhere;">' + v + '</span></span>' : sp); } }   /* v4.7: mission update lists = green squares lined up with the text */   /* v4.5: a long number (tracking) wraps on phones */
        else { for (const mny of (plain(l).match(/\$[\d,]+(\.\d{2})?/g) || [])) seenMoney.add(mny); keep.push(noAgc(l)); } }   // v4.5: an amount already in the text is not repeated in a detail line (Chris, recB47dFQ7mlUdot0 item 9)
      if (keep.length) msg.push(keep.join('<br>')); }
    // ---------- one sentence that states the news (kinds Chris reworked) ----------
    const DSRC = DATE_RE.source;
    const dAfter = re => { const m = text.match(new RegExp(re, 'i')); if (!m) return ''; const rest = text.slice(m.index + m[0].length); const d = rest.match(new RegExp('^\\s*(' + DSRC + ')')); return d ? d[1].trim() : ''; };
    const future = v => { const t = Date.parse(v.length <= 10 ? v + 'T23:59:00Z' : v); return !t || t >= Date.now() - 864e5; };
    const nextInstall = proj && proj.date && future(proj.date) ? fmtD(proj.date) : (dAfter('install[^.]*?\\bon') || dAfter('scheduled'));
    let ask = '', composed = null, title = K.title, pill = K.pill, coiJob = null;
    if (coi) {
      // v4.3 (Chris, Dec 21, relays recuXRdV30VH5UaXj + recBMOlhEYLIkeEXq): ONE insurance email for every case (expired, expiring before an install,
      // AGC named only as certificate holder); the install is said once, and the mission it affects is named in the box.
      const exp = dAfter('expired(?:\\s+on)?') || dAfter('expires(?:\\s+on)?'), expired = /\bexpired\b/i.test(text) && !!exp;
      const holder = /only as certificate holder/i.test(text);
      const addr = (text.match(/American Graphic Contractors LLC,?\s*(30 N Gould[^.]*?USA)/i) || [])[1] || '';
      const job = proj ? {agc: proj.agc, title: proj.title, date: proj.date && future(proj.date) ? proj.date : ''} : await pNext(inst && inst.id);   /* v4.5: an insurance email about a project names THAT project, never another job */
      const before = job ? ' before your next install' : '';
      let s1 = exp ? 'The certificate of insurance we have on file for you ' + (expired ? 'expired on ' + exp : 'expires ' + exp)
          + (holder ? ' and names AGC only as certificate holder' : '') + (job ? (holder ? '. We need a current one' : ', and we need a current one') + before : '') + '.'
        : 'We need an up to date certificate of insurance on file for you' + before + '.';
      composed = [pE(s1), '<span style="color:' + ORANGE + '; font-weight:800;">Please have your broker name American Graphic Contractors LLC' + (addr ? ', ' + pE(addr) + ',' : '') + ' as <span style="text-decoration:underline;">ADDITIONAL INSURED</span>.</span>'   /* v4.4 (Chris, Dec 22): the one people get wrong */];
      title = 'Insurance certificate needed'; pill = 'Insurance Needed';
      if (job) { coiJob = job; }
      ask = 'Upload your updated certificate in MY PORTAL'; }
    else if (K.k === 'w9') {
      const form = (text.match(/\bW-?8\s?BEN(?:-E)?\b|\bW-?8\b/i) || ['another tax form'])[0].toUpperCase().replace(/^W8/, 'W-8');
      const pay = /pay run/i.test(text) ? (text.match(/\(every [A-Za-z]+\)/) || [''])[0] : null;
      composed = [pE('We received your ' + form + ', but US partners need a signed W-9 instead.')];   /* v4.5 (Dec 22): no pay run line, partners are never promised a payment time */
      ask = 'Upload a signed W-9 in MY PORTAL'; }
    else if (K.k === 'taxInc') {   // v4.7 (Chris, Dec 22, relay recV9ASmxaMnssH3h): every problem as a bullet (orange squares only), no orange text, no blue link:
      // a brushed gray 'Redo my form' button to the right online form, the line under it, and no Next step box (it only repeated the ask)
      const nProb = msg.join('<br>').split(/<br>/).filter(l => /&#9632;/.test(l)).length;
      title = nProb > 1 ? 'Almost there: your tax form needs a few more things' : 'Almost there: your tax form needs one more thing';
      const BTN = (href, label) => '<span style="display:inline-block; margin:8px 0 6px 0; border-radius:12px; box-shadow:0 14px 26px -8px rgba(0,0,0,.75);"><a class="btn" href="' + href + '" target="_blank" style="display:inline-block; padding:20px 28px; ' + F + ' font-size:15px; line-height:18px; font-weight:800; letter-spacing:1.5px; text-decoration:none; white-space:nowrap; text-transform:uppercase; color:#ffffff; background:#46484d; background-image:linear-gradient(180deg,#5d5f65 0%,#46484d 46%,#35363a 100%); border-radius:12px; text-shadow:0 1px 1px rgba(0,0,0,.5);">' + label + '</a></span>';   // inline (no table) so the text after it keeps its colour
      composed = msg.map(p => { if (/&#9632;/.test(p)) { const i = p.indexOf('<span style="display:block; padding-left:22px'); return pBox([{h: '', body: i > 0 ? p.slice(0, i).replace(/(<br>)+$/, '') + '<span style="display:block; height:8px; line-height:8px; font-size:0;">&nbsp;</span>' + p.slice(i) : p}], ORANGE, true); }   // v4.7 round 3 (Chris): the intro line and its bullets sit together in ONE orange box
        const m = p.match(/<a\b[^>]*href="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
        if (!m || !/redo my form/i.test(plain(m[2]))) return p;
        const rest = plain(p.replace(m[0], '')).replace(/^[\s.:]+/, '').trim();
        return BTN(m[1], 'Redo my form') + (rest ? '<br>' + pE(rest) : ''); });
      ask = ''; }
    else if (K.k === 'closeout') {
      const what = (text.match(/\bfor ((?:SDM|store|location|site)\s*#?\s*\d+)/i) || [])[1];
      composed = [pE('Your closeout photos' + (what ? ' for ' + what : '') + ' landed safely and the mission is logged as touchdown; we\'ll reach out only if anything else is needed.')]; }
    else if (K.k === 'poNeed' && projTied && (text.match(/\bAGC\s*#?\s*\d{5}/g) || []).length <= 1) {
      composed = ['We still need your purchase order for the mission below, before the install date.']; ask = 'Reply with your purchase order'; }
    else if (K.k === 'dateChange') {   // v5.4 (relay rechoMw9R9U1IuGZ7): a full date stays whole ('Friday, January 8, 2027'); a new date from AGC is confirmed, no date yet = they pick one
      const ds = (text.match(/reschedul\w*\s+(?:for|to)\s+((?:(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day,?\s+)?(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?|[^.,?]+)/i) || [])[1];
      ask = !partner ? '' : ds ? 'Reply to confirm ' + ds.trim() : 'Reply with the date that works';   /* v5.8 (Chris, Dec 27, relay recmjwOZjiPRKeMWb): a CLIENT date change is information only: no Next step, no orange, all green. Partners still confirm the new date. */
      // the Next step box already asks: a body sentence that only asks them to reply / confirm (no date or number in it) goes, so nothing is said twice
      composed = msg.map(p => /<table|<!--box-->/.test(p) ? p : p.split(/(?<=[.!?])\s+/).filter(s => !(/^(please\s+)?(reply|let us know|confirm|can you confirm|could you confirm)\b/i.test(plain(s).trim()) && !/\d/.test(plain(s)))).join(' ')).filter(p => plain(p).trim());
      // v5.9 (Archibald 4.4, Chris Dec 28, relay rec5aRrHo7x0StTbw): the CLIENT version is not the installer version. It first ACKNOWLEDGES the change
      // the client sent in (date, scope or any other change), then gives the new date in AGC green, then says what we did. Nothing said twice.
      if (!partner) {
        const all = plain(composed.join(' ')), acked = /\b(thank you for|thanks for|we (have )?(received|got)|got your|noted your)\b/i.test(all);
        const isDate = !!ds || /\b(date|reschedul|postpon|push(ed)? back|moved? to)\b/i.test(all), isScope = !isDate && /\b(scope|quantit|sizes?|artwork|graphics|store list|locations?|add(ed|ing)? |remov)/i.test(all);
        const lines = [];
        if (!acked) lines.push(isDate ? 'We received your date change for this mission.' : isScope ? 'We received your scope change for this mission.' : 'We received your change for this mission.');
        if (ds) lines.push('The installation is now set for <span style="color:' + GREEN + '; font-weight:800;">' + pE(ds.trim()) + '</span>.');
        for (const p of composed) { if (/<table|<!--box-->/.test(p)) { lines.push(p); continue; }
          const keep = p.split(/(?<=[.!?])\s+/).filter(x => { const t = plain(x).trim(); if (!t) return false;
            if (ds && /\b(reschedul\w*|moved? to|pushed back|now set|new (install )?date)/i.test(t)) return false;   // the date line above already says it
            if (/^(quick update|just a quick update|a quick update)\b[^.]*:?\s*$/i.test(t)) return false;
            return true; }).map(x => x.replace(/^(quick update|just a quick update|a quick update) on [^:]+:\s*/i, '')).join(' ');
          if (plain(keep).trim()) lines.push(keep); }
        if (!/\b(updated|passed|let (the )?(crew|installer|team) know)\b/i.test(plain(lines.join(' ')))) lines.push('We have updated your mission and passed the new details to the installation crew.');
        composed = lines; }
      if (!composed.length) composed = null; }
    else if (K.k === 'invFix') ask = 'Reply with a revised invoice';
    else if (K.k === 'poRcpt' && !partner && projTied) {   // v5.2 (Chris, Dec 24, relay rechoMw9R9U1IuGZ7): the body is always about the purchase order
      const poNo = (proj && proj.po) || ((text.match(/\b(?:PO|purchase order)\s*(?:#|no\.?|number)?\s*:?\s*([A-Z0-9][A-Z0-9-]{2,})/i) || [])[1] || '');
      const done = proj && /PAID|NO CHARGE|PHOTOS|INVOICE|WORK IN PROGRESS/i.test(proj.ist);   // done = the job's status says so (a past date alone is not done)
      const lines = [];
      lines.push('Thank you for your purchase order' + (poNo && !/,/.test(poNo) ? ', ' + pE(poNo) : '') + '.');
      // the PM's / AI's own sentences that belong to the purchase order stay (dates, amounts, questions); nothing about installers or crews
      for (const p of msg) { if (/<table|<!--box-->/.test(p)) continue; for (const s of plain(p).split(/(?<=[.!?])\s+/)) { const x = s.trim(); if (!x) continue;
        if (/install(er|ation crew)|crew|partner/i.test(x) && !/\?$/.test(x)) continue;
        if (/\b(received|got|thank)/i.test(x) && /\b(PO|purchase order)\b/i.test(x)) continue;
        if (/\?$|\$\s?\d|\d{1,2}[\/.-]\d{1,2}|\b(PO|purchase order|invoice|amount|total|date)\b/i.test(x) && !lines.includes(x)) lines.push(pE(x)); } }
      if (!done && !lines.some(l => /install(ation)? (is )?(booked|set|scheduled)|confirm the date/i.test(plain(l))))
        lines.push(proj && proj.date && future(proj.date) ? 'Your installation is booked for <span style="color:' + GREEN + '; font-weight:800;">' + pE(fmtD(proj.date)) + '</span>.' : 'We are lining up your installation and will confirm the date with you.');
      composed = lines; }
    else if (K.k === 'poCheck') { composed = msg.map(p => /&#9632;|please check/i.test(p) ? pBox([{h: '', body: p}], ORANGE, true) : p); ask = 'Reply with a corrected PO'; }   // v4.9
    else if (K.k === 'onbOpen') {   // P3 (Chris, Dec 27 2026): every open onboarding step in ONE email, each in orange once, inside the thin ORANGE outline frame; works for any mix of open steps
      const isItem = l => /^\s*(?:<[^>]+>\s*)*(?:\u2022|-|\*)\s+/.test(l);
      const items = paras.flat().filter(isItem).map(l => l.replace(/^\s*((?:<[^>]+>\s*)*)(?:\u2022|-|\*)\s+/, '$1').replace(/\*\*(.+?)\*\*/g, '$1')).filter(l => plain(l));
      if (!items.length) throw new Error('onbOpen: no open steps listed');
      const rest = paras.map(p => p.filter(l => !isItem(l))).filter(p => p.length).map(p => p.join(' '));
      const SQ = '<span style="color:' + ORANGE + '; font-size:12px;">&#9632;</span>&nbsp;&nbsp;&nbsp;';
      const rowsF = items.map(l => '<div style="padding-left:22px; text-indent:-22px; ' + F + ' font-size:17px; line-height:26px;">' + SQ + '<span style="color:' + ORANGE + '; font-weight:800;">' + l.split(' || ')[0] + '</span>' + (l.split(' || ')[1] ? '<div style="text-indent:0; margin-top:4px; ' + F + ' font-size:15px; line-height:22px; font-weight:400; color:#c0c0c0;">' + l.split(' || ')[1] + '</div>' : '') + '</div>').join('<div style="height:10px; line-height:10px; font-size:0;">&nbsp;</div>');
      const frame = '</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0; border-collapse:separate;"><tr><td style="' + P1_ACTION_FRAME + ' padding:22px 26px;">' + rowsF + '</td></tr></table>' + PL;
      composed = [rest[0] ? pE(plain(rest[0])) : 'Your AGC onboarding is almost done. Here is what is still open:', '<!--box-->' + frame, ...rest.slice(1).map(x => pE(plain(x)))];
      ask = items.length > 1 ? 'Complete the open steps in MY PORTAL' : 'Complete the open step in MY PORTAL'; }   // Chris, Dec 28 (relay recl8q4lEuSj0pVOS): one item = singular
    else if (K.action && K.doc) ask = 'Upload your ' + K.doc + ' in MY PORTAL';
    if (K.k === 'insOk' && !composed) composed = msg.map(p => /&#9632;/.test(p) ? pBox([{h: '', body: p}], GREEN) : p);   // v4.7: the approval facts sit in a green box
    if (K.k === 'update' && !composed) {   // v4.7: a project update's status blocks go in a green box (done / on track) and an orange box (delayed, rescheduled, action), green first
      const secs = [], idx = [];
      msg.forEach((p, i) => { const m = p.match(/^<b>([^<]{2,80})<\/b>((?:<br>)?[\s\S]*)$/); if (m && /&#9632;/.test(m[2])) { secs.push({h: m[1], body: m[2]}); idx.push(i); } });
      if (secs.length) { const g = [], o = [];   // v4.8: a section with pending lines splits: done lines stay in the green box, pending lines go to the orange box under the same heading
        secs.forEach(x => { if (isWarnH(x.h) || isPend(x.h)) { o.push(x); return; } const it = String(x.body).split('<br>'); const pend = it.filter(l => /&#9632;/.test(l) && isPend(l));
          if (!pend.length) { g.push(x); return; } const done = it.filter(l => !pend.includes(l)); if (done.some(l => /&#9632;/.test(l))) g.push({h: x.h, body: done.join('<br>')}); o.push({h: x.h, body: pend.join('<br>')}); });
        const boxes = (__mu ? [oBox(g, GREEN), oBox(o, ORANGE)] : [pBox(g, GREEN), pBox(o, ORANGE, o.some(x => pAsksIn(x.body)))]).filter(Boolean).join('&nbsp;');
        composed = [...msg.slice(0, idx[0]), boxes, ...msg.filter((p, i) => i > idx[0] && !idx.includes(i))]; } }
    if (K.k === 'update') { const base0 = composed || msg; composed = base0.map(p => (!/<!--box-->|<table/.test(p) && isPend(p)) ? pBox([{h: '', body: p}], ORANGE, pAsksIn(p)) : p); }   // v4.8: a plain pending sentence in an update gets the orange box too
    let body = composed || msg; if (!body.length) throw new Error('empty body');
    let asked = false; if (!ask && !K.person) { try { const nb = await pAsks(body, agc); if (nb) { body = nb; asked = true; } } catch (e) { console.log('asks: ' + e); } }   // 🟧 relay recTs0kFOqHxcBUVw
    // v5.0 (Chris, Dec 24, relay rec8DSYVaNxzMjL5Q): client emails get the header picture of what they are about. Only emails with an approved picture; the rest keep the AGC header for now.
    // v6.0 (Humphrey 5.3, Dec 29, Chris, relay rec2pup1flgyBtW5F: never the old placeholder header again): every email type gets the approved picture that says what it is.
    // An ask without a picture of its own gets 'Quick question'. Still on the old picture, because no approved one fits: a general reply / project update, client tracking, anniversary (logged below).
    const __HK = {taxInc: ['tax-form-one-more-thing', 'One more thing. Your tax form is almost complete.'], insOk: ['documents-approved', 'Documents approved. You\'re cleared to fly.'],
      ...(__mu ? {update: ['mission-update-v4', 'Mission update. Here is where every location stands.']} : {}), coiRenew: ['time-to-renew', 'Time to renew. One of your documents needs an update.'], coiFix: ['insurance-update', 'Insurance update. Your certificate needs a change.'],
      invFix: ['revised-invoice-needed', 'Revised invoice needed. We need a small correction.'], poNeed: ['purchase-order-needed-v2', 'Purchase order needed. We need it to lock in your project.'],
      docs: ['files-received', 'Files received. We\'ve got them.'], ack: ['files-received', 'Files received. We\'ve got them.'],
      closeout: ['photos-received', 'Photos received. We\'ve got them.'], invRcpt: ['invoice-received', 'Invoice received. We\'ve got it.'],
      bday: ['birthday', 'Happy birthday. From all of us at Ground Control.'], shipInfo: ['delivery-coordinates', 'Delivery coordinates. Where each store\u2019s graphics ship.'], track: ['5-payload-in-transit', 'Payload in transit. Your graphics are on their way.'], ...(partner ? {dateChange: ['new-mission-details', 'New mission details. Something has changed on your project.']} : {})};
    const __hk = __HK[K.k] || (K.action && K.k !== 'dateChange' ? ['quick-question', 'Quick question. Just one thing we need from you.'] : null);
    const HERO = 'https://christo2345.github.io/agc-website/email/agc-hero-', __HL = globalThis.P1_HERO_LIVE || ['poRcpt', 'dateChange'];   /* v5.9 (Chris chose B, relay recmjwOZjiPRKeMWb): the client date change gets the New mission details picture with the client subline */   /* v5.8 (Chris, Dec 27, relay recmjwOZjiPRKeMWb): New mission details is for INSTALLER emails only, so the client date change no longer uses it */   // v5.3: live only for the headers Chris approved (PO received, Dec 24); previews set P1_HERO_LIVE
    const __onb = globalThis.P1_ONB || {}, __hero = K.k === 'onbOpen' ? (__onb.existing ? {src: HERO + (__onb.n > 1 ? 'onboarding-few.gif' : 'onboarding-one.gif'), alt: 'Pre-flight check. ' + (__onb.n > 1 ? 'A few items' : 'One item') + ' left to finish your onboarding.', re: /(?!)/} : {src: HERO + 'pre-flight-check.gif', alt: 'Pre-flight check. A few steps left before your first mission.', re: /(?!)/})   /* Archibald 4.4 (Chris, Dec 28, relay recSoxpYB78P7Yc5O): existing partners (1 job or more) get 'One item / A few items left to finish your onboarding'; only brand-new partners keep 'before your first mission' */   /* P3 (Chris, Dec 27, relay recj5KcBr142MtvDU): the onboarding follow-up uses the portal hero titled Pre-flight check. (wide + phone) */
      : !partner && __HL.includes(K.k) && K.k === 'poRcpt' && projTied ? {src: HERO + 'purchase-order-received.gif', alt: 'Purchase order received. It\'s locked in with your project.', re: /\b(received|got|have|has)\b[^.!?]{0,40}\b(PO|purchase order)\b|\b(PO|purchase order)\b[^.!?]{0,40}\b(received|locked in|on file)\b/i}
      : !partner && __HL.includes(K.k) && K.k === 'dateChange' ? {src: HERO + 'mission-details-updated.gif', alt: 'New mission details. Your mission details have been updated.', re: /\b(has|have) (been )?changed\b|\bthere('s| is| has been) (a |one )?change\b|\bmission details\b/i}   /* v5.9 (Chris, Dec 28, relay rec5aRrHo7x0StTbw): client subline 'Your mission details have been updated.' */
      // v5.1 (Chris, Dec 24): Payload in transit is a PARTNER header; the client tracking email keeps today's header
      : __hk ? {src: HERO + __hk[0] + '.gif', alt: __hk[1], re: /(?!)/}
      : null;
    if (!__hero) console.log('header: no approved picture for this email type yet (' + K.k + ', ' + aud + ')');
    if (__hero) { body = body.map(p => { if (/<table|<!--box-->|&#9632;/.test(p)) return p;   // a sentence that only says what the picture says goes; one with a date, amount, number or link stays
        return p.split(/(?<=[.!?])\s+/).filter(s => !(__hero.re.test(plain(s)) && !/\d|<a\b/i.test(s))).join(' '); }).filter(p => plain(p).trim()); if (!body.length) body = composed || msg; }
    // details block (inside the box): mission line when the box is a next step, install date (green), each once
    const rows = [], seen = new Set(); const add = (k, v) => { const key = plain(v).toLowerCase(); if (!key || seen.has(key)) return; seen.add(key); rows.push([k, v]); };
    const projLine = projTied ? (proj ? 'AGC ' + proj.agc + (proj.title ? ' / ' + proj.title : '') : 'AGC ' + agc) : '';
    const ACT = !!ask, HL = ACT ? ORANGE : GREEN;
    if (ask && projLine) add('Mission', pE(projLine));
    if (coiJob) { add('Mission', pE('AGC ' + coiJob.agc + (coiJob.title ? ' / ' + coiJob.title : ''))); if (coiJob.date) add('Install date', '<span style="color:' + ORANGE + '; font-weight:800;">' + pE(fmtD(coiJob.date)) + '</span>'); }
    if (projTied && proj && proj.date && future(proj.date) && !/^(closeout|invRcpt|dateChange)$/.test(K.k) && !(K.k === 'poRcpt' && partner))   /* v4.9 (Chris, Dec 23, relay rec7FrbVXrtfvL2Hv): a client PO receipt shows the install date */   /* v4.7: a past install date is never shown as the install date */ add('Install date', '<span style="color:' + HL + '; font-weight:800;">' + pE(fmtD(proj.date) + (proj.time ? ', ' + proj.time : '')) + '</span>' + (K.k === 'poRcpt' && proj.wx ? ' <span style="color:#c0c0c0;">(weather dependent)</span>' : ''));
    // header texts
    const who = await pWho(o, d, aud, proj);
    const company = inst ? inst.company : cli ? cli.company : '';
    const name = first || (inst && inst.first) || (cli && cli.first) || '';
    // 👋 GREETING RULE (Barnaby 6.2, Dec 30 2026, Chris, relay recl3BVL5vCuamgk9): the picture replaced the 'Hi <first>' headline, so an email without a headline MUST greet
    //    on its first line: 'Hi <first>,' then an empty line, then the text. No name on file = 'Hi there,'. Never remove a headline without checking this.
    const lead = 'Hi ' + (name ? pE(name) : 'there') + ',<br><br>' + (asked ? body.map(p => /<!--box-->/.test(p) ? p : green(p, HL)).join('<br><br>') : green(body.join('<br><br>'), HL)).replace(/<!--box--><br>/g, '').replace(/<!--box-->/g, '');
    // v4.4 (Chris, Dec 22): a partner email that talks about a job (insurance included) ends with all three tiles; MY PORTAL alone only when no job is named.
    const tileProj = projTied && proj ? proj : (coiJob && coiJob.agc ? await pProject(coiJob.agc) : null);
    const mid = partner
      ? card('Your AGC Flow', 'Log into AGC Flow for the most up to date information' + (tileProj ? ' on this job.' : '.'), false) +
        partnerTiles(inst ? inst.portal : '', tileProj ? (tileProj.photos || (inst ? inst.portal : '')) : '', tileProj ? (tileProj.files || (inst ? inst.portal : '')) : '')   /* v4.5: a job with no folder link still gets all three tiles (the missing ones open MY PORTAL) */
      : '<tr><td height="14" style="height:14px; line-height:14px; font-size:0;">&nbsp;</td></tr><tr><td>' + P1_CLIENT_TILES + '</td></tr>';
    const pre = plain(body.find(p => !/<!--box-->/.test(p)) || body[0]).split(/(?<=[.!?])\s/)[0];
    const label = ask ? 'Next step' : projLine ? 'Mission' : K.person ? 'Today' : 'Your AGC account';
    const projectHtml = ask ? green(pE(ask), ORANGE) : pE(projLine || (K.person ? (name ? 'For ' + name : 'A note from the team') : company));
    const __html = pBrand({title, pre, pill, h1: title, hero: __hero, h2: K.person ? 'From all of us at AGC.' : '',
      lead, card: label, action: !!ask || K.k === 'taxInc', noCard: !!K.noCard, projectHtml, details: rowsHtml(rows), mid, client: !partner,
      phone: who.phone, gcFirst: who.first, signName: who.name, signTitle: who.pm ? (partner ? __PMT.partner : __PMT.client) : 'American Graphic Contractors'});
    // v4.7 (Chris, relay recExFnZ8pGKin72S): a client project update carries the Mission Tracker like every client email (stage: P1_MT_STAGE, else Launch day when an install date is set, else Crew assigned)
    const __ist = proj ? proj.ist : '', __soon = proj && proj.date ? (Date.parse(proj.date.length <= 10 ? proj.date + 'T12:00:00Z' : proj.date) - Date.now()) / 864e5 : 99;
    const __pStage = /PAID|NO CHARGE/i.test(__ist) ? 7 : /PHOTOS|INVOICE/i.test(__ist) ? 6 : /WORK IN PROGRESS/i.test(__ist) ? 5 : /VERBALLY CONFIRMED|CONFIRMED BY EMAIL|CONFIRMED VIA PORTAL/i.test(__ist) ? (__soon <= 1.5 && __soon > -1 ? 4 : 2) : 1;
    if (partner && projTied && K.k === 'insOk') return __IT.insert(__html, __pStage);   // v4.7b: installer tracker with this job's real stage
    const __stage = !partner && (K.k === 'update' || K.k === 'dateChange' || K.k === 'shipInfo') && projTied ?   /* v5.9 (Chris, Dec 28, relay rec5aRrHo7x0StTbw): the client date change carries the Mission Tracker too */ (globalThis.P1_MT_STAGE || (proj && proj.date && String(proj.date).slice(0, 10) === new Date(Date.now() - 6 * 36e5).toISOString().slice(0, 10) ? 6 : 4))   /* v5.0 (relay rec8DSYVaNxzMjL5Q): stage 6 Launch day only on the install day itself (Mexico City date), else 4 */ : !partner && K.k === 'poRcpt' && projTied ? (/VERBALLY CONFIRMED|CONFIRMED BY EMAIL|CONFIRMED VIA PORTAL/i.test(__ist) ? 4 : 3) : !partner && K.k === 'track' && projTied ? 5 : 0;   /* client tracking = Payload in transit (relay recTs0kFOqHxcBUVw) */   // v4.9: client PO receipt = Cleared for launch (3), Crew assigned (4) once the installer confirmed
    return __stage ? __MT.insert(__html, __stage) : __html; };
  globalThis.fetch = async (u, o) => {
    try { if (/missiveapp\.com\/v1\/drafts\/?$/.test(String(u)) && o && /POST/i.test(String(o.method)) && typeof o.body === 'string') {
      const j = JSON.parse(o.body), d = j && j.drafts;
      if (d && !Array.isArray(d) && !d.send && typeof d.body === 'string' && !/^\s*<!doctype/i.test(d.body) && !/bgcolor="#000000"/i.test(d.body)) {
        const to = [...(d.to_fields || [])].map(x => pL(x && x.address));
        const test = /\b18341\b/.test(pS(d.subject) + ' ' + pS(d.conversation_subject) + ' ' + d.body) || to.includes('misterdecals@gmail.com');
        { const liveOnly = P1_BRAND_TEST_ONLY && !test;
          try { d.body = await pWrap(d, o, liveOnly); d.add_default_signature = false; d.quote_previous_message = false; o = Object.assign({}, o, {body: JSON.stringify(j)}); console.log('🎨 P1 brand v4.6: branded'); }
          catch (e) { console.log('🎨 P1 brand skipped, plain draft kept: ' + e.message); } } } } } catch (e) { console.log('p1 brand: ' + e); }
    // 🔗 v5.7 AGC FOOTER (Chris, Dec 27, relay recMdfwVFDztggZF9): every draft this script makes (branded or not) shows agcflow.com, never
    // americangraphiccontractors.com: the site link and logo links go to agcflow.com; real pages (Terms, credit app, payments, portals) keep their addresses.
    try { if (/missiveapp\.com\/v1\/drafts/.test(String(u)) && o && typeof o.body === 'string' && /americangraphiccontractors\.com/i.test(o.body)) {
      const j = JSON.parse(o.body), d = j && j.drafts;
      if (d && !Array.isArray(d) && typeof d.body === 'string') { const b = d.body
          .replace(/href="https?:\/\/(?:www\.)?americangraphiccontractors\.com\/?"/g, 'href="https://www.agcflow.com"')
          .replace(/>(?:https?:\/\/)?(?:www\.)?americangraphiccontractors\.com\/?<\/a>/g, '>agcflow.com</a>');
        if (b !== d.body) { d.body = b; o = Object.assign({}, o, {body: JSON.stringify(j)}); } } } } catch (e) { console.log('agc footer: ' + e); }
    return __p1F(u, o); }; }
// 🎨 end P1 BRAND WRAP
