// DESK P3 one-off (Dec 27 2026, relay recY9kQDNh3AehRiA, Chris by voice): PREVIEW v2 (portal hero, orange outline frame) of the ONE onboarding follow-up email (new kit kind onbOpen), every open
// onboarding step listed once in orange. Shared kit v5.7+ (stage-headers 888346c) patched IN MEMORY only. To the AGC test inbox only, never sends. Nothing live changes.
const KIT_URL = 'https://raw.githubusercontent.com/christo2345/agc-website/888346c/tools/p1brand/p1kit.js';
const TEST_TO = 'misterdecals@gmail.com', API = 'https://public.missiveapp.com/v1';
const TOK = input.secret('MISSIVE_TOKEN'); const H = {Authorization: 'Bearer ' + TOK, 'Content-Type': 'application/json'};
const S = v => (v == null ? '' : String(v)).trim();
let kit = await (await fetch(KIT_URL)).text();
const OPS = [
 ["    {k: 'docs', re: /(form|document)/i,",
  `    {k: 'onbOpen', re: /(?!)/, title: 'Finish your AGC onboarding', pill: 'Onboarding', intro: '', action: true, partnerLevel: true, noC: true},   // P3 (Chris, Dec 27 2026, relay recY9kQDNh3AehRiA): ONE onboarding follow-up, every open step listed once, chosen only by the automation's type (kind: 'onbOpen')
    {k: 'docs', re: /(form|document)/i,`],
 ["    else if (K.action && K.doc) ask = 'Upload your ' + K.doc + ' in MY PORTAL';",
  `    else if (K.k === 'onbOpen') {   // P3 (Chris, Dec 27 2026): every open onboarding step in ONE email, each in orange once, inside the thin ORANGE outline frame; works for any mix of open steps
      const isItem = l => /^\\s*(?:<[^>]+>\\s*)*(?:\\u2022|-|\\*)\\s+/.test(l);
      const items = paras.flat().filter(isItem).map(l => l.replace(/^\\s*((?:<[^>]+>\\s*)*)(?:\\u2022|-|\\*)\\s+/, '$1').replace(/\\*\\*(.+?)\\*\\*/g, '$1')).filter(l => plain(l));
      if (!items.length) throw new Error('onbOpen: no open steps listed');
      const rest = paras.map(p => p.filter(l => !isItem(l))).filter(p => p.length).map(p => p.join(' '));
      const SQ = '<span style="color:' + ORANGE + '; font-size:12px;">&#9632;</span>&nbsp;&nbsp;&nbsp;';
      const rowsF = items.map(l => '<div style="padding-left:22px; text-indent:-22px; ' + F + ' font-size:17px; line-height:26px;">' + SQ + '<span style="color:' + ORANGE + '; font-weight:800;">' + l + '</span></div>').join('<div style="height:10px; line-height:10px; font-size:0;">&nbsp;</div>');
      const frame = '</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0; border-collapse:separate;"><tr><td style="' + P1_ACTION_FRAME + ' padding:22px 26px;">' + rowsF + '</td></tr></table>' + PL;
      composed = [rest[0] ? pE(plain(rest[0])) : 'Your AGC onboarding is almost done. Here is what is still open:', '<!--box-->' + frame, ...rest.slice(1).map(x => pE(plain(x)))];
      ask = 'Complete the open steps in MY PORTAL'; }
    else if (K.action && K.doc) ask = 'Upload your ' + K.doc + ' in MY PORTAL';`],
 ["    const __hero = partner || !__HL.includes(K.k) ? null",
  `    const __hero = K.k === 'onbOpen' ? {src: HERO + 'welcome-aboard.gif', alt: 'Welcome aboard. You are part of the crew now.', re: /(?!)/}   /* P3 (Chris, Dec 27 review): the onboarding follow-up uses the partner portal hero of Welcome aboard (wide + phone) */
      : partner || !__HL.includes(K.k) ? null`]
];
for (const [a, b] of OPS) { if (kit.split(a).length !== 2) throw new Error('kit changed: ' + a.slice(0, 50)); kit = kit.replace(a, b); }
globalThis.P1_HERO_LIVE = ['poRcpt', 'dateChange'];
kit = "// \ud83c\udff7\ufe0f PM TITLE (P1, Dec 22 2026, Chris, DESK RELAY recZUiHAwer2XBVaB): the PM's title comes from ONE place, \ud83c\udf9b\ufe0f PM SETTINGS rows\n// title.client (client emails) and title.partner (partner / installer emails), Chris only. No template keeps its own copy.\nconst PM_TITLE = {client: '', partner: ''};\ntry { const __pmtQ = await base.getTable('tblrVn898qlCNo878').selectRecordsAsync({fields: ['fldGtaf7STRt1Rkv1', 'fldJiuhIxtnpeZl6v']}); for (const r of __pmtQ.records) { const k = r.getCellValueAsString('fldGtaf7STRt1Rkv1').trim(); if (k === 'title.client' || k === 'title.partner') PM_TITLE[k.slice(6)] = r.getCellValueAsString('fldJiuhIxtnpeZl6v').trim(); } } catch (e) { console.log('PM title read: ' + e); }\n" + kit; // PM TITLE header, as in every live automation (relay recZUiHAwer2XBVaB)
kit = kit.split('__P1TYPE__').join('{}').split('const T = P1_BRAND_TYPE || {};').join('const T = globalThis.__P1T || {};');
const __orig = globalThis.fetch;
globalThis.fetch = (u, o) => { try { if (/\/v1\/drafts\/?$/.test(String(u)) && o && typeof o.body === 'string' && globalThis.__P1LABEL) { const j = JSON.parse(o.body); j.drafts.subject = globalThis.__P1LABEL + j.drafts.subject; o = Object.assign({}, o, {body: JSON.stringify(j)}); } } catch (e) {} return __orig(u, o); };
const AF = Object.getPrototypeOf(async function () {}).constructor;
await new AF('base', 'input', kit)(base, input);
let randy = null; try { const q = await base.getTable('tblJgtBhj1HMe6ynw').selectRecordsAsync({fields: ['fld7rNEsbv0Q6dj0y', 'fldYguDQLLoipFvt3']});
  for (const r of q.records) { const n = S(r.getCellValueAsString('fld7rNEsbv0Q6dj0y')); if (/^rand/i.test(n) && !randy) randy = {name: n, phone: S(r.getCellValueAsString('fldYguDQLLoipFvt3')), first: 'Randy', pm: true}; } } catch (e) { console.log('team: ' + e); }
let org = ''; try { const r = await __orig(API + '/organizations', {headers: H}); const os = ((await r.json()).organizations || []); org = S((os.find(o => /american|agc|graphic/i.test(S(o.name))) || os[0] || {}).id); } catch (e) {}
globalThis.__P1T = {aud: 'partner', kind: 'onbOpen'}; globalThis.P1_PREVIEW_AUD = 'partner'; globalThis.P1_PREVIEW_WHO = {name: 'AGC Accounting', phone: '', first: '', pm: false};
globalThis.__P1LABEL = 'PREVIEW, DO NOT SEND · Onboarding follow-up v2 · ';
const d = {subject: 'Your AGC onboarding', body: '<div>Hi Test,</div><div><br></div><div>Your AGC onboarding is almost done. These steps are still open:</div><div><br></div>' +
  '<div>- US tax form: a signed Form W-9</div><div>- Banking: your ACH enrollment</div><div>- Certificate of insurance naming American Graphic Contractors LLC as ADDITIONAL INSURED</div><div>- Signed AGC partner agreement</div>',
  to_fields: [{address: TEST_TO}], from_field: {address: 'accounting@americangraphiccontractors.com', name: 'AGC Accounting'}, add_default_signature: false, add_to_inbox: false};
if (org) d.organization = org;
const r = await globalThis.fetch(API + '/drafts', {method: 'POST', headers: H, body: JSON.stringify({drafts: d})});
let cid = '', did = '', body = ''; try { const jj = await r.json(); const dd = Array.isArray(jj.drafts) ? jj.drafts[0] : jj.drafts; did = S(dd && dd.id); cid = S(dd && (dd.conversation && dd.conversation.id || dd.conversation)); } catch (e) {}
try { const mj = await (await __orig(API + '/messages/' + did, {headers: H})).json(); const m = Array.isArray(mj.messages) ? mj.messages[0] : mj.messages; body = S(m && m.body); } catch (e) {}
const chk = ['Finish your AGC onboarding', 'Signed AGC partner agreement', 'ACH enrollment', 'Form W-9', 'ADDITIONAL', 'Complete the open steps in MY PORTAL', 'agcflow.com', 'MY PORTAL', 'agc-hero-welcome-aboard.gif', 'agc-hero-welcome-aboard-phone.gif', 'border:2px solid #F2B33D'].map(x => x + (body.includes(x) ? ' ✓' : ' ✗')).join(', ');
const res = 'draft ' + r.status + ' conv ' + cid + ' draft ' + did + ' | ' + chk + ' | dashes: ' + /[\u2013\u2014]/.test(body.replace(/<[^>]+>/g, ''));
console.log(res); output.set('result', res);
