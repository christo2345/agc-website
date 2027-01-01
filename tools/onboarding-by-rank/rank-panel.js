// 🏆 MISSION RANK IN THE ONBOARDING FOLLOW-UP (Archibald, Jan 1 2027, relay rec3BCyE4xqPm2Tlc). Design approved by Chris, Jan 1 2027. NOT LIVE.
// RANK_EMAIL: 'off' = today's email, nothing read, nothing changed. 'test' = only for Test Testerson. 'on' = every partner; only when Mission Rank is open
// to all partners in AGC Flow AND Chris says go. The rank is read from the 🏆 MISSION RANK table, the line AGC Flow's own server writes: never worked out here.
const RANK_EMAIL = 'off', RANK_TEST_ID = 'rec2oUAo2Nv9Xqqoj';
const __RK = (() => {
  const T = 'tblCwUMmSkhwfS6mG', RF = {score: 'fldwjU88SI4BGDARV', parts: 'fldbQleChgIHljYMx', ids: 'fldIra0O4Yc1LBB0s', test: 'fld3lsproduQ4QpAI'};
  const AT = [['Cadet', 0], ['Pilot', 40], ['Navigator', 60], ['Captain', 75], ['Commander', 90], ['Admiral', 100]];   // the same limits as AGC Flow
  const IMG = 'https://christo2345.github.io/agc-website/email/rank/', G = '#92C64B', O = '#F2B33D', F = "font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif;";
  // order on the roadmap; part = place of the step in AGC Flow's score parts [tax, banking, agreement, basic info, insurance]
  const ST = {basic: {n: 'Basic info', part: 3, b: 'Complete basic info', ask: 'Complete your basic info', d: 1}, agr: {n: 'Agreement', part: 2, b: 'Sign agreement', ask: 'Sign your agreement', d: 2},
    tax: {n: 'Tax form', part: 0, b: 'Complete tax form', ask: 'Complete your tax form', d: 3}, bank: {n: 'Banking', part: 1, b: 'Add banking', ask: 'Add your banking', d: 4}, ins: {n: 'Insurance', part: 4, b: 'Upload insurance', ask: 'Upload your insurance certificate', d: 5}};
  const KEYS = Object.keys(ST), NUM = ['', 'this step', 'these two steps', 'these three steps', 'these four steps', 'these five steps'];
  // rows: [{score, parts, ids, test}]; asked = the steps this agent finds open (tax, bank, agr, ins); received = a paper is in, AGC still has to read it
  function view(rows, id, asked, received) {
    const row = rows.find(r => !r.test && r.ids.includes(id)) || (id === RANK_TEST_ID ? rows.find(r => r.test === 'low') : null) || {score: 0, parts: []};
    const has = k => Number(row.parts[ST[k].part]) > 0, got = new Set((received || []).filter(k => ST[k]));
    // tax form, banking and insurance: this agent's check decides (right form for the country, not expired, AGC named). Basic info and agreement: AGC Flow's record decides.
    const open = KEYS.filter(k => !got.has(k) && (asked.includes(k) || (/^(basic|agr)$/.test(k) && !has(k)))), done = KEYS.filter(k => !open.includes(k));
    const i = AT.reduce((a, r, j) => row.score >= r[1] ? j : a, 0), rank = AT[i][0], next = (AT[i + 1] || [''])[0], left = next ? AT[i + 1][1] - row.score : 0;
    const gain = 5 * open.filter(k => !has(k)).length;   // only steps that do not count yet can move the rank
    const line = i === 0 ? 'Every partner starts here. Pilot is next.' : rank === 'Commander' ? 'One rank to go: Admiral.' : !next ? 'The highest rank there is.' : open.length && left <= gain ? 'Finish ' + NUM[open.length] + ' and you&#39;re ' + (/^A/.test(next) ? 'an ' : 'a ') + next + '.' : next + ' is next.';
    return {rank, next, line, open, done, got: [...got], order: [...done, ...open], score: row.score};
  }
  const href = (portal, hash) => (/^https:\/\/[^\s"'<>]+$/.test(portal) ? portal : 'https://www.agcflow.com').replace(/#.*$/, '').replace(/&(?!amp;)/g, '&amp;') + (hash || '');
  const btn = (t, u) => '<!--[if mso]>&nbsp;<![endif]--><div class="rkb" style="display:inline-block; margin:8px 7px; vertical-align:top;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td class="rkc" align="center" bgcolor="#46484d" style="background-color:#46484d; background-image:linear-gradient(180deg, #5d5f65 0%, #46484d 46%, #35363a 100%); border:1px solid #6b6d73; border-radius:14px;"><a class="rka" href="' + u + '" target="_blank" style="display:block; padding:15px 26px; ' + F + ' font-size:16px; line-height:22px; font-weight:800; color:#ffffff; text-decoration:none; white-space:nowrap;">' + t + '</a></td></tr></table></div>';
  const bul = t => '<div style="padding-left:22px; text-indent:-22px; margin:0 0 8px 0; ' + F + ' font-size:16px; line-height:25px; color:#c0c0c0;"><span style="color:' + G + '; font-size:12px;">&#9632;</span>&nbsp;&nbsp;&nbsp;' + t + '</div>';
  const WIDE = 'max-height:3000px; max-height:max(0px, calc((100vw - 760px) * 9999)); overflow:hidden;', PHONE = 'max-height:0; max-height:max(0px, calc((760px - 100vw) * 9999)); overflow:hidden; mso-hide:all;';
  function panel(v, portal) {
    const nd = v.done.length, pic = IMG + 'road-' + v.order.map(k => ST[k].d).join('') + '-' + nd, alt = nd + ' of 5 onboarding steps done.' + (v.open.length ? ' Next: ' + ST[v.open[0]].n.toLowerCase() + '.' : '');
    const cells = v.order.map((k, j) => { const d = j < nd, n = j === nd; return '<td width="20%" align="center" valign="top" style="width:20%; padding:8px 1px 0 1px; ' + F + ' font-size:12px; line-height:17px; font-weight:700; color:' + (d || n ? '#ffffff' : '#8a8a92') + ';">' + ST[k].n + '<br><span style="color:' + (d ? G : n ? O : '#8a8a92') + '; font-weight:800;">' + (d ? (v.got.includes(k) ? 'Received' : 'Done') : n ? 'Next' : 'Open') + '</span></td>'; }).join('');
    const img = (w, s) => '<img src="' + pic + '-' + s + '.gif" width="' + w + '" alt="' + alt + '" style="display:block; width:100%; height:auto; border:0; color:#ffffff; ' + F + '">';
    const road = '<div style="' + WIDE + '">' + img(880, 'desktop') + '</div><!--[if !mso]><!--><div style="' + PHONE + '">' + img(330, 'phone') + '</div><!--<![endif]-->';
    return '<tr><td height="14" style="height:14px; line-height:14px; font-size:0;">&nbsp;</td></tr><tr id="rk"><td><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0b0c0e" style="background:#0b0c0e; border:1px solid #232428; border-radius:24px;"><tr><td class="px" style="padding:36px 6% 36px 6%; mso-padding-alt:36px 48px 36px 48px;">' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td width="84" valign="middle" style="width:84px; padding:0 18px 0 0;"><img src="' + IMG + 'rank-' + v.rank.toLowerCase() + '.png" width="84" height="84" alt="' + v.rank + '" style="display:block; width:84px; height:84px; border:0;"></td><td valign="middle"><p style="margin:0; ' + F + ' font-size:15px; line-height:21px; color:#8a8a92;">Your Mission Rank</p><h2 style="margin:0; ' + F + ' font-size:30px; line-height:36px; font-weight:800; letter-spacing:-0.8px; color:#ffffff;">' + v.rank + '<span style="color:' + G + ';">.</span></h2><p style="margin:4px 0 0 0; ' + F + ' font-size:17px; line-height:24px; color:#c0c0c0;">' + v.line + '</p></td></tr></table>' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="margin:24px 0 0 0; background:#000000; border:1px solid #2e2f34; border-radius:18px; border-collapse:separate;"><tr><td style="padding:16px 8px 18px 8px;">' + road + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="table-layout:fixed;"><tr>' + cells + '</tr></table></td></tr></table>' +
      '<div style="height:24px; line-height:24px; font-size:0;">&nbsp;</div>' + bul('The higher your rank, the higher you are on our list for new missions.') + bul('Log into AGC Flow to see all the details of your rank.') +
      '<div style="height:12px; line-height:12px; font-size:0;">&nbsp;</div><div style="text-align:center; font-size:0;">' + (v.open.length ? btn(ST[v.open[0]].b, href(portal)) : '') + btn('How Mission Rank works', href(portal, '#mission-rank')) + '</div></td></tr></table></td></tr>';
  }
  const opening = n => n === 5 ? 'Your AGC onboarding is ready for you.' : n > 2 ? 'Your AGC onboarding is under way.' : 'Your AGC onboarding is almost done.';
  // puts the panel above the 'Your AGC Flow' card of the finished email; anything unexpected = the email stays as it is today
  function insert(html, p) { const i = html.indexOf('>Your AGC Flow<'), k = i < 0 ? -1 : html.lastIndexOf('<tr><td height="14"', i); if (k < 0 || !/<\/head>/.test(html)) { console.log('rank panel: place not found, left out'); return html; }
    return (html.slice(0, k) + p + html.slice(k)).replace('</head>', '<style>@media (max-width:600px){.rkb{margin:8px 4px!important}.rka{padding:14px 9px!important;font-size:12.5px!important}}</style></head>'); }
  const on = id => RANK_EMAIL === 'on' || (RANK_EMAIL === 'test' && id === RANK_TEST_ID);
  let rows = null;
  async function load() { if (rows) return rows; const q = await base.getTable(T).selectRecordsAsync({fields: Object.values(RF)});
    return rows = q.records.map(r => { let parts = []; try { parts = JSON.parse(r.getCellValue(RF.parts) || '[]'); } catch (e) {} return {score: Number(r.getCellValue(RF.score)) || 0, parts, ids: String(r.getCellValue(RF.ids) || '').split(/\s+/).filter(Boolean), test: (r.getCellValue(RF.test) || {}).name || ''}; }); }
  return {on, load, view, panel, insert, opening, ST};
})();
