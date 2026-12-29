// 🎨 P1 HEADER PREVIEW (Dec 25 2026, relay recshuspeZYiwpUdi): ONE preview, 'Install date change', built by kit v5.5 (branch stage-headers 870e616:
// New mission details header + phone header below 760 px + no pill on phones). Test project 18341, to the AGC test inbox only, never sends. Keep this automation OFF, run only with Test.
const KIT_URL = 'https://raw.githubusercontent.com/christo2345/agc-website/870e616/tools/p1brand/p1kit.js';
const TEST_TO = 'misterdecals@gmail.com', API = 'https://public.missiveapp.com/v1';
const TOK = input.secret('MISSIVE_TOKEN'); const H = {Authorization: 'Bearer ' + TOK, 'Content-Type': 'application/json'};
const S = v => (v == null ? '' : String(v)).trim();
let kit = await (await fetch(KIT_URL)).text();
if (!kit.includes('MISSION TRACKER v2') || !kit.includes('v5.5')) throw new Error('kit v5.5 not loaded');
globalThis.P1_HERO_LIVE = ['poRcpt', 'dateChange'];   // preview only: the Install date change header is not live yet
kit = "// \ud83c\udff7\ufe0f PM TITLE (P1, Dec 22 2026, Chris, DESK RELAY recZUiHAwer2XBVaB): the PM's title comes from ONE place, \ud83c\udf9b\ufe0f PM SETTINGS rows\n// title.client (client emails) and title.partner (partner / installer emails), Chris only. No template keeps its own copy.\nconst PM_TITLE = {client: '', partner: ''};\ntry { const __pmtQ = await base.getTable('tblrVn898qlCNo878').selectRecordsAsync({fields: ['fldGtaf7STRt1Rkv1', 'fldJiuhIxtnpeZl6v']}); for (const r of __pmtQ.records) { const k = r.getCellValueAsString('fldGtaf7STRt1Rkv1').trim(); if (k === 'title.client' || k === 'title.partner') PM_TITLE[k.slice(6)] = r.getCellValueAsString('fldJiuhIxtnpeZl6v').trim(); } } catch (e) { console.log('PM title read: ' + e); }\n" + kit; // PM TITLE header, as in every live automation (relay recZUiHAwer2XBVaB)
kit = kit.split('__P1TYPE__').join('{}').split('const T = P1_BRAND_TYPE || {};').join('const T = globalThis.__P1T || {};');
const __orig = globalThis.fetch;
globalThis.fetch = (u, o) => { try { if (/\/v1\/drafts\/?$/.test(String(u)) && o && typeof o.body === 'string' && globalThis.__P1LABEL) { const j = JSON.parse(o.body); j.drafts.subject = globalThis.__P1LABEL + j.drafts.subject; o = Object.assign({}, o, {body: JSON.stringify(j)}); } } catch (e) {} return __orig(u, o); };
const AF = Object.getPrototypeOf(async function () {}).constructor;
await new AF('base', 'input', kit)(base, input);
let randy = null; try { const q = await base.getTable('tblJgtBhj1HMe6ynw').selectRecordsAsync({fields: ['fld7rNEsbv0Q6dj0y', 'fldYguDQLLoipFvt3']});
  for (const r of q.records) { const n = S(r.getCellValueAsString('fld7rNEsbv0Q6dj0y')); if (/^rand/i.test(n) && !randy) randy = {name: n, phone: S(r.getCellValueAsString('fldYguDQLLoipFvt3')), first: 'Randy', pm: true}; } } catch (e) { console.log('team: ' + e); }
let org = ''; try { const r = await __orig(API + '/organizations', {headers: H}); const os = ((await r.json()).organizations || []); org = S((os.find(o => /american|agc|graphic/i.test(S(o.name))) || os[0] || {}).id); } catch (e) {}
globalThis.__P1T = {aud: 'client'}; globalThis.P1_PREVIEW_AUD = 'client'; globalThis.P1_PREVIEW_WHO = randy || {name: 'Randall Moffatt', phone: '', first: 'Randy', pm: true};
globalThis.__P1LABEL = 'PREVIEW, DO NOT SEND · Install date change · ';
const d = {subject: 'AGC 18341 / TEST PROJECT', body: '<div>Hi Test,</div><div><br></div><div>Quick update on AGC 18341: the installation has been rescheduled to Friday, January 8, 2027. Please reply to confirm this new date works for your store.</div>',
  to_fields: [{address: TEST_TO}], from_field: {address: 'projects@americangraphiccontractors.com', name: 'Team AGC'}, add_default_signature: true, add_to_inbox: false};
if (org) d.organization = org;
const r = await globalThis.fetch(API + '/drafts', {method: 'POST', headers: H, body: JSON.stringify({drafts: d})});
let cid = '', did = '', body = ''; try { const jj = await r.json(); const dd = Array.isArray(jj.drafts) ? jj.drafts[0] : jj.drafts; did = S(dd && dd.id); cid = S(dd && (dd.conversation && dd.conversation.id || dd.conversation)); } catch (e) {}
try { const mj = await (await __orig(API + '/messages/' + did, {headers: H})).json(); const m = Array.isArray(mj.messages) ? mj.messages[0] : mj.messages; body = S(m && m.body); } catch (e) {}
const chk = ['rescheduled to', 'Reply to confirm Friday, January 8, 2027', 'agc-hero-new-mission-details.gif', 'agc-hero-new-mission-details-phone.gif', 'calc((760px - 100vw) * 9999)'].map(x => x + (body.includes(x) ? ' OK' : ' MISSING')).join(', ');
const res = 'draft ' + r.status + ' conv ' + cid + ' draft ' + did + ' | ' + chk + ' | headline gone: ' + !/class="hero-h"/.test(body);
console.log(res); output.set('result', res);
