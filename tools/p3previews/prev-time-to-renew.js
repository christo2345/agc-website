// DESK P3 one-off (Dec 27 2026, relay recSxi7JvyeAD1p81, Chris yes by voice): PREVIEW 'Time to renew' (v2, Chris's 2 fixes) with its phone header. Built on P1's preview harness
// with the shared kit v5.7 (stage-headers c2d3ef3). PREVIEW ONLY: the kit is patched in memory so a PARTNER certificate renewal (kit kind coiRenew, only when the
// certificate has EXPIRED) gets the approved 'Time to renew' header (wide above 760 px, phone below, pill hidden on phones, headline under it gone).
// Nothing live changes. To the AGC test inbox only, never sends.
const KIT_URL = 'https://raw.githubusercontent.com/christo2345/agc-website/c2d3ef3d328c92399b6631176cd07f76720d2d22/tools/p1brand/p1kit.js';
const TEST_TO = 'misterdecals@gmail.com', API = 'https://public.missiveapp.com/v1';
const TOK = input.secret('MISSIVE_TOKEN'); const H = {Authorization: 'Bearer ' + TOK, 'Content-Type': 'application/json'};
const S = v => (v == null ? '' : String(v)).trim();
let kit = await (await fetch(KIT_URL)).text();
if (!kit.includes('MISSION TRACKER v2') || !kit.includes('v5.7')) throw new Error('kit v5.7 not loaded');
const __HOOK = 'const __hero = partner || !__HL.includes(K.k) ? null';
if (kit.split(__HOOK).length !== 2) throw new Error('kit changed (hero line)');
kit = kit.replace(__HOOK, "const __hero = (partner && K.k === 'coiRenew' && __HL.includes('coiRenew')) ? {src: HERO + 'time-to-renew.gif', alt: 'Time to renew. One of your documents needs an update.', re: /\\b(time to renew|needs? (an )?update)\\b/i} : partner || !__HL.includes(K.k) ? null");
// v2 (Chris, Dec 27, relay reczpWRIqE9DxAmmz): only 'American Graphic Contractors LLC' and 'ADDITIONAL INSURED' in colour, the rest of that sentence plain;
// the job box label on a certificate email says 'Next mission'.
const __B0 = `'<span style="color:' + ORANGE + '; font-weight:800;">Please have your broker name American Graphic Contractors LLC' + (addr ? ', ' + pE(addr) + ',' : '') + ' as <span style="text-decoration:underline;">ADDITIONAL INSURED</span>.</span>'`;
const __B1 = `'Please have your broker name <span style="color:' + ORANGE + '; font-weight:800;">American Graphic Contractors LLC</span>' + (addr ? ', ' + pE(addr) + ',' : '') + ' as <span style="color:' + ORANGE + '; font-weight:800; text-decoration:underline;">ADDITIONAL INSURED</span>.'`;
if (kit.split(__B0).length !== 2) throw new Error('kit changed (broker line)');
kit = kit.replace(__B0, __B1);
const __M0 = "if (coiJob) { add('Mission', pE('AGC ' + coiJob.agc";
if (kit.split(__M0).length !== 2) throw new Error('kit changed (job box label)');
kit = kit.replace(__M0, "if (coiJob) { add('Next mission', pE('AGC ' + coiJob.agc");
globalThis.P1_HERO_LIVE = ['poRcpt', 'coiRenew'];   // preview only: Time to renew is not live yet
kit = "// \ud83c\udff7\ufe0f PM TITLE (P1, Dec 22 2026, Chris, DESK RELAY recZUiHAwer2XBVaB): the PM's title comes from ONE place, \ud83c\udf9b\ufe0f PM SETTINGS rows\n// title.client (client emails) and title.partner (partner / installer emails), Chris only. No template keeps its own copy.\nconst PM_TITLE = {client: '', partner: ''};\ntry { const __pmtQ = await base.getTable('tblrVn898qlCNo878').selectRecordsAsync({fields: ['fldGtaf7STRt1Rkv1', 'fldJiuhIxtnpeZl6v']}); for (const r of __pmtQ.records) { const k = r.getCellValueAsString('fldGtaf7STRt1Rkv1').trim(); if (k === 'title.client' || k === 'title.partner') PM_TITLE[k.slice(6)] = r.getCellValueAsString('fldJiuhIxtnpeZl6v').trim(); } } catch (e) { console.log('PM title read: ' + e); }\n" + kit; // PM TITLE header, as in every live automation (relay recZUiHAwer2XBVaB)
kit = kit.split('__P1TYPE__').join('{}').split('const T = P1_BRAND_TYPE || {};').join('const T = globalThis.__P1T || {};');
const __orig = globalThis.fetch;
globalThis.fetch = (u, o) => { try { if (/\/v1\/drafts\/?$/.test(String(u)) && o && typeof o.body === 'string' && globalThis.__P1LABEL) { const j = JSON.parse(o.body); j.drafts.subject = globalThis.__P1LABEL + j.drafts.subject; o = Object.assign({}, o, {body: JSON.stringify(j)}); } } catch (e) {} return __orig(u, o); };
const AF = Object.getPrototypeOf(async function () {}).constructor;
await new AF('base', 'input', kit)(base, input);
let randy = null; try { const q = await base.getTable('tblJgtBhj1HMe6ynw').selectRecordsAsync({fields: ['fld7rNEsbv0Q6dj0y', 'fldYguDQLLoipFvt3']});
  for (const r of q.records) { const n = S(r.getCellValueAsString('fld7rNEsbv0Q6dj0y')); if (/^rand/i.test(n) && !randy) randy = {name: n, phone: S(r.getCellValueAsString('fldYguDQLLoipFvt3')), first: 'Randy', pm: true}; } } catch (e) { console.log('team: ' + e); }
let org = ''; try { const r = await __orig(API + '/organizations', {headers: H}); const os = ((await r.json()).organizations || []); org = S((os.find(o => /american|agc|graphic/i.test(S(o.name))) || os[0] || {}).id); } catch (e) {}
globalThis.__P1T = {aud: 'partner'}; globalThis.P1_PREVIEW_AUD = 'partner'; globalThis.P1_PREVIEW_WHO = randy || {name: 'Randall Moffatt', phone: '', first: 'Randy', pm: true};
globalThis.__P1LABEL = 'PREVIEW, DO NOT SEND · Time to renew · ';
const d = {subject: 'Certificate of insurance', body: '<div>Hi Test,</div><div><br></div><div>We need an up to date certificate of insurance on file. The insurance policy we have on file expired on December 3, 2026.</div><div><br></div><div>Could you ask your broker for a COI that names AGC as additional insured:</div><div><b>American Graphic Contractors LLC</b></div><div>30 N Gould St Ste R, Sheridan, WY 82801, USA</div><div><br></div><div>Just reply to this email with the PDF and we will update our records.</div>',
  to_fields: [{address: TEST_TO}], from_field: {address: 'projects@americangraphiccontractors.com', name: 'Team AGC'}, add_default_signature: true, add_to_inbox: false};
if (org) d.organization = org;
const r = await globalThis.fetch(API + '/drafts', {method: 'POST', headers: H, body: JSON.stringify({drafts: d})});
let cid = '', did = '', body = ''; try { const jj = await r.json(); const dd = Array.isArray(jj.drafts) ? jj.drafts[0] : jj.drafts; did = S(dd && dd.id); cid = S(dd && (dd.conversation && dd.conversation.id || dd.conversation)); } catch (e) {}
try { const mj = await (await __orig(API + '/messages/' + did, {headers: H})).json(); const m = Array.isArray(mj.messages) ? mj.messages[0] : mj.messages; body = S(m && m.body); } catch (e) {}
const chk = ['expired on December 3, 2026', 'American Graphic Contractors LLC', 'agc-hero-time-to-renew.gif', 'agc-hero-time-to-renew-phone.gif', 'calc((760px - 100vw) * 9999)', 'agcflow.com', 'MY PORTAL'].map(x => x + (body.includes(x) ? ' OK' : ' MISSING')).join(', ');
const res = 'draft ' + r.status + ' conv ' + cid + ' draft ' + did + ' | ' + chk + ' | headline gone: ' + !/class="hero-h"/.test(body);
console.log(res); output.set('result', res);

