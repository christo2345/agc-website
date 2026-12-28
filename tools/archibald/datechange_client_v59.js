// 🧪 DESK 4.4 (Archibald) ONE-OFF, Dec 28 2026: CLIENT date change preview round 2 (relay rec5aRrHo7x0StTbw), kit v5.9 on stage-headers.
// Test project 18341, to the AGC test inbox only, never sends. 1) deletes Humphrey's old preview draft (conversation 70d53b1a…, Chris asked for it)
// 2) makes ONE new preview draft. Keep this automation OFF, run only with Test.
const KIT_URL = 'https://raw.githubusercontent.com/christo2345/agc-website/a24c454/tools/p1brand/p1kit.js';
const TEST_TO = 'misterdecals@gmail.com', API = 'https://public.missiveapp.com/v1';
const TOK = input.secret('MISSIVE_TOKEN'); const H = {Authorization: 'Bearer ' + TOK, 'Content-Type': 'application/json'};
const S = v => (v == null ? '' : String(v)).trim();
const log = [];
// 1) the old preview: drafts in the conversation whose id starts with 70d53b1a
try { const r = await fetch(API + '/conversations?all=true&limit=50&email=' + encodeURIComponent(TEST_TO), {headers: H}); const j = await r.json();
  for (const old of (j.conversations || []).filter(c => /^(70d53b1a|774203e7)/.test(S(c.id)))) { const dj = await (await fetch(API + '/conversations/' + old.id + '/drafts', {headers: H})).json(); const ds = dj.drafts || dj.messages || [];
    for (const d of ds) { const x = await fetch(API + '/drafts/' + d.id, {method: 'DELETE', headers: H}); log.push('old preview draft ' + d.id + ' deleted: ' + x.status); }
    if (!ds.length) log.push('old preview ' + old.id.slice(0, 8) + ': no draft left in it'); } } catch (e) { log.push('old preview check failed: ' + e); }
// 2) the new preview, built by kit v5.9
let kit = await (await fetch(KIT_URL)).text();
if (!kit.includes('v5.9 (Archibald 4.4')) throw new Error('kit v5.9 not loaded');
globalThis.P1_HERO_LIVE = ['poRcpt', 'dateChange'];
kit = "const PM_TITLE = {client: '', partner: ''};\ntry { const __pmtQ = await base.getTable('tblrVn898qlCNo878').selectRecordsAsync({fields: ['fldGtaf7STRt1Rkv1', 'fldJiuhIxtnpeZl6v']}); for (const r of __pmtQ.records) { const k = r.getCellValueAsString('fldGtaf7STRt1Rkv1').trim(); if (k === 'title.client' || k === 'title.partner') PM_TITLE[k.slice(6)] = r.getCellValueAsString('fldJiuhIxtnpeZl6v').trim(); } } catch (e) { console.log('PM title read: ' + e); }\n" + kit;
kit = kit.split('__P1TYPE__').join('{}').split('const T = P1_BRAND_TYPE || {};').join('const T = globalThis.__P1T || {};');
const __orig = globalThis.fetch;
globalThis.fetch = (u, o) => { try { if (/\/v1\/drafts\/?$/.test(String(u)) && o && typeof o.body === 'string' && globalThis.__P1LABEL) { const j = JSON.parse(o.body); j.drafts.subject = globalThis.__P1LABEL + j.drafts.subject; o = Object.assign({}, o, {body: JSON.stringify(j)}); } } catch (e) {} return __orig(u, o); };
const AF = Object.getPrototypeOf(async function () {}).constructor;
await new AF('base', 'input', kit)(base, input);
let randy = null; try { const q = await base.getTable('tblJgtBhj1HMe6ynw').selectRecordsAsync({fields: ['fld7rNEsbv0Q6dj0y', 'fldYguDQLLoipFvt3']});
  for (const r of q.records) { const n = S(r.getCellValueAsString('fld7rNEsbv0Q6dj0y')); if (/^rand/i.test(n) && !randy) randy = {name: n, phone: S(r.getCellValueAsString('fldYguDQLLoipFvt3')), first: 'Randy', pm: true}; } } catch (e) { console.log('team: ' + e); }
let org = ''; try { const r = await __orig(API + '/organizations', {headers: H}); const os = ((await r.json()).organizations || []); org = S((os.find(o => /american|agc|graphic/i.test(S(o.name))) || os[0] || {}).id); } catch (e) {}
globalThis.__P1T = {aud: 'client'}; globalThis.P1_PREVIEW_AUD = 'client'; globalThis.P1_PREVIEW_WHO = randy || {name: 'Randall Moffatt', phone: '', first: 'Randy', pm: true};
globalThis.__P1LABEL = 'PREVIEW, DO NOT SEND · CLIENT · Install date change v2 · ';
const d = {subject: 'AGC 18341 / TEST PROJECT', body: '<div>Hi Test,</div><div><br></div><div>Quick update on AGC 18341: the installation has been rescheduled to Friday, January 8, 2027. Please reply to confirm this new date works for your store.</div>',
  to_fields: [{address: TEST_TO}], from_field: {address: 'projects@americangraphiccontractors.com', name: 'Team AGC'}, add_default_signature: true, add_to_inbox: false};
if (org) d.organization = org;
const r = await globalThis.fetch(API + '/drafts', {method: 'POST', headers: H, body: JSON.stringify({drafts: d})});
let cid = '', did = '', body = ''; try { const jj = await r.json(); const dd = Array.isArray(jj.drafts) ? jj.drafts[0] : jj.drafts; did = S(dd && dd.id); cid = S(dd && (dd.conversation && dd.conversation.id || dd.conversation)); } catch (e) {}
try { const mj = await (await __orig(API + '/messages/' + did, {headers: H})).json(); const m = Array.isArray(mj.messages) ? mj.messages[0] : mj.messages; body = S(m && m.body); } catch (e) {}
const txt = body.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
const chk = [['ack', /We received your date change for this mission/.test(txt)], ['date line', /installation is now set for Friday, January 8, 2027/.test(txt)], ['did', /We have updated your mission/.test(txt)],
  ['no quick update', !/Quick update/i.test(txt)], ['no reply ask', !/reply to confirm/i.test(txt)], ['hero', body.includes('agc-hero-mission-details-updated.gif') || body.includes(Array.from('agc-hero-mission-details-updated.gif').map(c => c.charCodeAt(0).toString(16)).join(''))], ['no repeat', (txt.match(/January 8, 2027/g) || []).length === 1],
  ['no orange', !/#F2B33D/i.test(body)], ['no dashes', !/[\u2013\u2014]|&mdash;|&ndash;/.test(body)], ['tracker', /Crew assigned|Launch day|Cleared for launch/i.test(txt)]].map(([k, v]) => k + (v ? ' OK' : ' MISSING')).join(', ');
const res = log.join(' · ') + ' | new draft ' + r.status + ' conv ' + cid + ' draft ' + did + ' | ' + chk;
console.log(res); console.log(txt.slice(0, 1500)); output.set('result', res);
