// ✍️ MAKE A MISSIVE DRAFT (replaces the old Airtable 'Send email' step - NOTHING IS SENT).
// Same recipients / subject / wording as the old email, created as a DRAFT in Missive for the person who ticked the box
// (Nov 2: the project's PM first, with their signature + assigned to them; else who ticked the box, else Chris), as a REPLY in the recipient's own thread for the AGC # when there is one. Image files are never attached (photos never go in drafts); other files are.
// Nov 13 (🧾 ESTIMATE BUILDER): when the project has a 🧾 ESTIMATE LINK the draft is the estimate email in Chris's wording (Nov 13 edit) with the estimate PDF ATTACHED
// ('AGC <#> - ESTIMATE - <rev>.pdf', drawn from the link's data; no link in the email), DATE ESTIMATED is filled if empty, and ⚠️ CHECK FIRST points go in an internal note.
// An older estimate file on the project is not attached again (the new PDF replaces it). If the PDF cannot be made, the draft is still made and an internal note says to attach it by hand.
// Logged in ✍️ DRAFT LOG. Inputs: label, to, cc, bcc, fromName, subject, message, attachments, actingUser, pm, fromAddress, recordId, first, project (testTo / dryRun = testing only).
const c = input.config();
const TDBG = []; // thread choice notes (shown in a dry run)
// 🧵 Nov 13 (Chris): the draft goes in the project conversation with the client, never the accounting / invoice thread
const ACCT = cv => { const T = v => (v == null ? '' : String(v)); const sj = T(cv.subject) + ' ' + T(cv.latest_message_subject), tl = T(cv.team && cv.team.name) + ' ' + (cv.shared_labels || []).map(l => T(l && l.name)).join(' ');
const au = (cv.authors || []).map(a => T(a && (a.address || a.email))).join(' ').toLowerCase();
return /invoice|statement|payment|receipt|remit|past due|overdue|credit card|\bach\b|accounting|\binv[-# ]?\d/i.test(sj) || /account|invoice|billing/i.test(tl) || /accounting@|billing@|invoice|payable|receivable/.test(au); };
// 🧾 AGC ESTIMATE PDF (Nov 13 2026): draws the same estimate as the digital page (estimate/index.html), as a real PDF file.
// Plain JavaScript with no libraries (it runs inside an Airtable script). Letter pages, the header on every page, the footer at the bottom.
// The fonts (Wix Madefor Display, SIL Open Font License) and the AGC icon are read from the AGC GitHub page.
const AGC_PDF = (() => {
const M = {"400":{"w":[195,222,352,660,660,756,677,222,316,316,412,660,222,334,222,484,646,456,598,599,646,592,622,594,624,622,222,222,660,660,660,561,1057,727,666,739,741,603,578,797,742,247,645,687,564,900,738,852,644,852,687,679,625,722,711,1052,668,647,609,313,484,313,660,500,584,550,633,545,633,601,380,633,584,214,214,547,214,921,584,614,633,633,364,514,392,582,537,772,508,537,488,389,214,389,660,0,660,0,222,0,362,1000,0,0,584,0,0,318,1235,0,0,0,0,222,222,362,362,354,500,1000,584,883,0,318,1033,0,0,0,195,222,660,660,632,660,214,596,584,852,458,502,660,334,526,584,448,660,428,405,584,660,624,222,584,366,506,502,939,980,977,561,727,727,727,727,727,727,1043,739,603,603,603,603,247,247,247,247,741,738,852,852,852,852,852,660,852,722,722,722,722,647,644,622,550,550,550,550,550,550,963,545,601,601,601,601,214,214,214,214,614,584,614,614,614,614,614,660,614,582,582,582,582,537,633,537],"asc":1008,"dsc":-252,"bbox":[-176,-255,1190,967],"cap":715},"700":{"w":[195,261,429,704,660,802,706,262,343,343,441,660,262,336,262,505,655,487,598,622,667,613,636,603,644,636,262,262,660,660,660,576,1024,771,675,752,755,619,592,810,753,277,676,738,576,917,758,864,657,864,708,699,648,740,759,1072,723,711,644,327,505,327,660,500,600,574,651,567,651,610,411,651,600,249,249,605,249,918,600,636,651,651,398,541,420,598,591,826,573,591,519,393,237,393,660,0,660,0,262,0,451,1000,0,0,600,0,0,365,1220,0,0,0,0,262,262,451,451,354,500,1000,600,917,0,365,1029,0,0,0,195,261,660,660,587,660,237,577,600,852,476,592,660,336,528,600,477,660,397,400,600,660,650,262,600,365,526,592,944,976,979,576,771,771,771,771,771,771,1079,752,619,619,619,619,277,277,277,277,755,758,864,864,864,864,864,660,864,740,740,740,740,711,657,648,574,574,574,574,574,574,968,567,610,610,610,610,249,249,249,249,636,600,636,636,636,636,636,660,641,598,598,598,598,591,651,591],"asc":1008,"dsc":-252,"bbox":[-219,-261,1175,988],"cap":715},"800":{"w":[195,286,478,732,660,831,725,288,360,360,459,660,288,338,288,519,660,506,598,637,681,627,645,608,656,645,288,288,660,660,660,586,1003,799,680,761,764,629,601,819,760,296,696,771,584,928,770,872,666,872,722,711,662,752,789,1084,758,752,666,336,519,336,660,500,611,590,663,581,663,616,430,663,611,271,271,642,271,916,611,650,663,663,419,558,438,609,625,860,614,625,539,396,252,396,660,0,660,0,288,0,507,1000,0,0,611,0,0,395,1211,0,0,0,0,288,288,507,507,354,500,1000,611,939,0,395,1027,0,0,0,195,286,660,660,558,660,252,565,611,852,487,649,660,338,530,611,495,660,377,397,611,660,667,288,611,365,538,649,948,973,980,586,799,799,799,799,799,799,1102,761,629,629,629,629,296,296,296,296,764,770,872,872,872,872,872,660,872,752,752,752,752,752,666,664,590,590,590,590,590,590,972,581,616,616,616,616,271,271,271,271,650,611,650,650,650,650,650,660,658,609,609,609,609,625,663,625],"asc":1008,"dsc":-252,"bbox":[-246,-265,1166,1002],"cap":715}};
const ASSET = 'https://christo2345.github.io/agc-website/estimate/pdf/';
const PW = 816, PH = 1056; // the page in CSS px (8.5 x 11 in at 96 px per inch); drawn at 0.75 pt per px
const LHN = 1.26; // 'normal' line height of the font
const C = {green: '92C64B', gdark: '4f7f1d', soft: 'f4f4f4', ink: '141414', ink2: '262626', ink3: '474747', line: 'e2e2e2', d1: '0d0d0d', d2: '161616', white: 'ffffff'};
// text in the PDF uses the Windows-1252 letters; anything else is swapped for the closest plain letter
const CP = {0x20AC: 128, 0x201A: 130, 0x201E: 132, 0x2026: 133, 0x02C6: 136, 0x2039: 139, 0x0152: 140, 0x2018: 145, 0x2019: 146, 0x201C: 147, 0x201D: 148, 0x2022: 149, 0x2013: 150, 0x2014: 151, 0x02DC: 152, 0x2122: 153, 0x203A: 155, 0x0153: 156};
const SWAP = {'Š': 'S', 'š': 's', 'Ž': 'Z', 'ž': 'z', 'Ÿ': 'Y', 'ƒ': 'f', '†': '+', '‡': '+', '‰': '%', '−': '-', '‐': '-', '‑': '-', '′': "'", '″': '"', ' ': ' ', '\t': ' '};
const enc = s => { const out = []; for (const ch of String(s == null ? '' : s)) { let c = SWAP[ch] !== undefined ? SWAP[ch] : ch; let u = c.codePointAt(0);
  if (u >= 32 && u < 127 || u >= 160 && u <= 255) { out.push(u); continue; } if (CP[u]) { out.push(CP[u]); continue; }
  const base = c.normalize ? c.normalize('NFD').replace(/[̀-ͯ]/g, '') : ''; const b = base && base.codePointAt(0);
  if (b && (b >= 32 && b < 127 || b >= 160 && b <= 255)) { out.push(b); continue; }
  if (u < 32) continue; if (u > 0xffff || /\p{Extended_Pictographic}/u.test(c)) continue; out.push(63); } return out; };
const width = (s, f, size, ls) => { const b = enc(s), W = M[f].w; let w = 0; for (const x of b) w += W[x - 32] || 0; return w * size / 1000 + (ls || 0) * b.length; };
const hex = h => [0, 2, 4].map(i => (parseInt(h.substr(i, 2), 16) / 255).toFixed(3)).join(' ');
const n2 = v => (Math.round(v * 100) / 100).toString();
// ---- one page of drawing commands ----
function Page() { this.ops = ['0.75 0 0 0.75 0 0 cm']; this.links = []; }
Page.prototype.Y = function (y) { return PH - y; };
Page.prototype.rr = function (x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); const k = 0.5523 * r, Y = v => n2(PH - v), X = n2;
  if (!r) return X(x) + ' ' + Y(y + h) + ' ' + X(w) + ' ' + n2(h) + ' re';
  return [X(x + r) + ' ' + Y(y) + ' m', X(x + w - r) + ' ' + Y(y) + ' l', X(x + w - r + k) + ' ' + Y(y) + ' ' + X(x + w) + ' ' + Y(y + r - k) + ' ' + X(x + w) + ' ' + Y(y + r) + ' c',
    X(x + w) + ' ' + Y(y + h - r) + ' l', X(x + w) + ' ' + Y(y + h - r + k) + ' ' + X(x + w - r + k) + ' ' + Y(y + h) + ' ' + X(x + w - r) + ' ' + Y(y + h) + ' c',
    X(x + r) + ' ' + Y(y + h) + ' l', X(x + r - k) + ' ' + Y(y + h) + ' ' + X(x) + ' ' + Y(y + h - r + k) + ' ' + X(x) + ' ' + Y(y + h - r) + ' c',
    X(x) + ' ' + Y(y + r) + ' l', X(x) + ' ' + Y(y + r - k) + ' ' + X(x + r - k) + ' ' + Y(y) + ' ' + X(x + r) + ' ' + Y(y) + ' c', 'h'].join(' '); };
Page.prototype.fill = function (x, y, w, h, r, col) { this.ops.push(hex(col) + ' rg ' + this.rr(x, y, w, h, r) + ' f'); };
Page.prototype.stroke = function (x, y, w, h, r, col, lw) { this.ops.push(hex(col) + ' RG ' + n2(lw) + ' w ' + this.rr(x + lw / 2, y + lw / 2, w - lw, h - lw, Math.max(0, r - lw / 2)) + ' S'); };
Page.prototype.circle = function (cx, cy, r, col) { this.fill(cx - r, cy - r, 2 * r, 2 * r, r, col); };
Page.prototype.clip = function (x, y, w, h, r) { this.ops.push('q ' + this.rr(x, y, w, h, r) + ' W n'); };
Page.prototype.unclip = function () { this.ops.push('Q'); };
Page.prototype.image = function (x, y, w, h) { this.ops.push('q ' + n2(w) + ' 0 0 ' + n2(h) + ' ' + n2(x) + ' ' + n2(PH - y - h) + ' cm /Im1 Do Q'); };
// text: x = left edge, top = top of the line box, lh = line height (px)
Page.prototype.text = function (s, x, top, f, size, col, ls, lh) { const b = enc(s); if (!b.length) return;
  const base = top + ((lh || size * LHN) - size * LHN) / 2 + size * M[f].asc / 1000;
  this.ops.push('BT /F' + f + ' ' + n2(size) + ' Tf ' + n2(ls || 0) + ' Tc ' + hex(col) + ' rg 1 0 0 1 ' + n2(x) + ' ' + n2(PH - base) + ' Tm <' + b.map(v => (v < 16 ? '0' : '') + v.toString(16)).join('') + '> Tj ET'); };
Page.prototype.link = function (x, y, w, h, uri) { this.links.push([x * .75, (PH - y - h) * .75, (x + w) * .75, (PH - y) * .75, uri]); };
// ---- wrapping ----
// runs: [{t, f, c, s, ls}] ; returns lines: [{segs: [{t, f, c, s, ls, x, w}], w}]
function wrap(runs, maxW) {
  const toks = []; runs.forEach(r => String(r.t).split(/( +)/).forEach(p => { if (p !== '') toks.push(Object.assign({}, r, {t: p, sp: /^ +$/.test(p)})); }));
  const lines = []; let cur = [], w = 0;
  const push = () => { while (cur.length && cur[cur.length - 1].sp) { w -= cur[cur.length - 1].w; cur.pop(); } lines.push({segs: cur, w: w}); cur = []; w = 0; };
  toks.forEach(t => { t.w = width(t.t, t.f, t.s, t.ls);
    if (t.sp) { if (cur.length) { cur.push(t); w += t.w; } return; }
    if (w + t.w > maxW + 0.01 && cur.length) push();
    if (t.w > maxW + 0.01) { let part = ''; for (const ch of t.t) { const pw = width(part + ch, t.f, t.s, t.ls); if (pw > maxW && part) { cur.push(Object.assign({}, t, {t: part, w: width(part, t.f, t.s, t.ls)})); w += cur[cur.length - 1].w; push(); part = ch; } else part += ch; }
      t = Object.assign({}, t, {t: part, w: width(part, t.f, t.s, t.ls)}); }
    cur.push(t); w += t.w; });
  if (cur.length || !lines.length) push();
  lines.forEach(L => { let x = 0; L.segs.forEach(s => { s.x = x; x += s.w; }); });
  return lines;
}
// a paragraph: {runs or text, f, s, c, ls, lh, w, align} -> {h, draw(pg, x, y)}
function para(o) {
  const runs = o.runs || [{t: o.text, f: o.f, c: o.c, s: o.s, ls: o.ls || 0}];
  runs.forEach(r => { r.f = r.f || o.f; r.c = r.c || o.c; r.s = r.s || o.s; r.ls = r.ls == null ? (o.ls || 0) : r.ls; });
  const lines = o.nowrap ? wrap(runs, 1e9) : wrap(runs, o.w); const lh = o.lh || o.s * LHN;
  return {h: lines.length * lh, lines: lines, w: Math.max(0, ...lines.map(l => l.w)), draw(pg, x, y, boxW) { lines.forEach((L, i) => { const dx = o.align === 'right' ? (boxW == null ? o.w : boxW) - L.w : o.align === 'center' ? ((boxW == null ? o.w : boxW) - L.w) / 2 : 0;
    L.segs.forEach(sg => { if (!sg.sp) pg.text(sg.t, x + dx + sg.x, y + i * lh, sg.f, sg.s, sg.c, sg.ls, lh); }); }); }};
}
const lbl = (t, w) => para({text: String(t).toUpperCase(), f: 800, s: 11.5, c: C.gdark, ls: 1.15, w: w});
const monthN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const fdate = s => { const p = String(s || '').split('-'); if (p.length < 3 || !+p[1]) return String(s || ''); return monthN[+p[1] - 1] + ' ' + (+p[2]) + ', ' + (+p[0]); };
const money = v => { const n = Number(v) || 0, neg = n < 0, a = Math.abs(n), cents = Math.round(a * 100) % 100, whole = Math.floor(Math.round(a * 100) / 100);
  return (neg ? '-' : '') + '$' + String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (cents ? '.' + (cents < 10 ? '0' : '') + cents : ''); };

function build(D, A) {
  const cur = D.cur === 'CAD' ? 'CAD' : 'USD', curName = cur === 'CAD' ? 'Canadian dollars (CAD)' : 'US dollars (USD)';
  const lines = Array.isArray(D.l) ? D.l : []; let k = 0, sub = 0; const rows = [];
  lines.forEach(L => { const info = !(Number(L.a) > 0) && L.i; if (!info) { k++; sub += Number(L.a) || 0; } rows.push({L: L, info: !!info, k: k}); });
  const total = Number(D.tot) > 0 ? Number(D.tot) : sub;
  const locs = (Array.isArray(D.loc) ? D.loc : []).filter(Boolean);
  const terms = Array.isArray(D.terms) && D.terms.length ? D.terms : ['This estimate is based on the information we have today. Prices may change if the scope, sizes, quantities, site conditions or other details change.', 'A purchase order name or number is required to lock in the work.', 'Invoices are due on receipt, except for clients with accounts already set up with AGC.', 'Payment is accepted by ACH / EFT or by credit or debit card only.'];
  const pm = D.pm || {}; const who = [D.co, D.cn].filter(Boolean);
  const X0 = 52.8, CW = 710.4, GAP = 14; // the body: .55in side padding, .2in gap between blocks

  // ---- header (every page) ----
  const addr = String(D.ad || '#30 N Gould St Ste R, Sheridan, WY 82801, USA');
  const addrW = width(addr, 400, 12.5, 0.2), coW17 = width('AMERICAN GRAPHIC CONTRACTORS LLC', 800, 17, 0.68);
  const coS = 17 * addrW / coW17; // the company name is exactly as wide as the address
  const wordH = coS * 1.2 + 5 + 12.5 * 1.2, brandH = Math.max(58, wordH);
  const dl = [['Estimate', 'AGC ' + D.n + (D.r > 1 ? ' · rev ' + D.r : '')], ['Date', fdate(D.d)]]; if (D.x) dl.push(['Valid until', fdate(D.x)]);
  const dtW = Math.max(...dl.map(r => width(r[0].toUpperCase(), 700, 11, 0.55))), ddW = Math.max(...dl.map(r => width(r[1], 700, 14, 0)));
  const rowH = 14 * LHN, docH = 30 * LHN + 8 + dl.length * rowH + (dl.length - 1) * 3;
  const innerH = Math.max(brandH, docH), HX = 11.52, HW = PW - 23.04, HH = 20 * 2 + innerH;
  const drawHeader = pg => {
    pg.clip(HX, HX, HW, HH, 10); pg.fill(HX, HX, HW, HH, 0, C.d1); pg.fill(HX, HX + HH - 4, HW, 4, 0, C.green); pg.unclip();
    const top = HX + 20, L = HX + 41.28, R = HX + HW - 41.28;
    const by = top + (innerH - brandH) / 2; pg.image(L, by + (brandH - 58) / 2, 58, 58);
    const wy = by + (brandH - wordH) / 2;
    pg.text('AMERICAN GRAPHIC CONTRACTORS LLC', L + 72, wy, 800, coS, C.white, coS * 0.04, coS * 1.2);
    pg.text(addr, L + 72, wy + coS * 1.2 + 5, 400, 12.5, 'dcdcdc', 0.2, 15);
    const dy = top + (innerH - docH) / 2;
    pg.text('ESTIMATE', R - width('ESTIMATE', 800, 30, 3.6), dy, 800, 30, C.white, 3.6, 30 * LHN);
    dl.forEach((r, i) => { const y = dy + 30 * LHN + 8 + i * (rowH + 3), t = r[0].toUpperCase();
      pg.text(t, R - ddW - 14 - width(t, 700, 11, 0.55), y + 3, 700, 11, 'c8c8c8', 0.55, 11 * LHN);
      pg.text(r[1], R - width(r[1], 700, 14, 0), y, 700, 14, C.white, 0, rowH); });
  };
  // ---- footer (every page) ----
  const FH = 12 * 2 + 12 * LHN;
  const foot = para({runs: [{t: 'americangraphiccontractors.com', f: 700, c: C.green}, {t: '  ·  accounting@americangraphiccontractors.com  ·  1 (877) 395-7435', f: 400, c: 'e6e6e6'}], s: 12, ls: 0.15, nowrap: true});
  const drawFooter = pg => { pg.fill(0, PH - FH, PW, FH, 0, C.d1); const x = (PW - foot.w) / 2, y = PH - FH + 12; foot.draw(pg, x, y, foot.w);
    const s = foot.lines[0].segs; const w1 = s[0].w; pg.link(x, y, w1, 15.1, 'https://americangraphiccontractors.com');
    const pre = width('  ·  ', 400, 12, 0.15), em = width('accounting@americangraphiccontractors.com', 400, 12, 0.15);
    pg.link(x + w1 + pre, y, em, 15.1, 'mailto:accounting@americangraphiccontractors.com'); };
  const BODY_TOP = HX + HH + 18, BODY_BOT = PH - FH - 16;

  // ---- the blocks ----
  const blocks = [];
  { // cards: the two cards share the row by their content (like CSS flex: 1 1 auto), each at least a quarter of the row
    const mk = (w, parts) => { let h = 0; parts.forEach(p => { h += (p.mt || 0) + p.h; }); return {h: h, parts: parts}; };
    const card1 = w => { const lb = lbl('Prepared for', w); const big = para({text: who[0] || 'Our client', f: 800, s: 17, c: C.ink, lh: 21.5, w: w}); big.mt = 6;
      const p = [lb, big]; if (who[1]) { const s1 = para({text: who[1], f: 400, s: 14, c: C.ink2, lh: 19.5, w: w}); s1.mt = 3; p.push(s1); } return p; };
    // Nov 13 (Chris): the store addresses are not shown on the estimate (the project card is the project number and title only)
    const card2 = w => { const lb = lbl('Project', w); const big = para({text: String(D.n) + (D.t ? ' / ' + D.t : ''), f: 800, s: 17, c: C.ink, lh: 21.5, w: w}); big.mt = 6;
      const p = [lb, big]; if (D.dt) { const td = para({runs: [{t: 'Target date: ', f: 700}, {t: String(D.dt), f: 400}], s: 14, c: C.ink2, lh: 19.5, w: w}); td.mt = 6; p.push(td); } return p; };
    const natural = parts => 30 + Math.max(...parts.map(p => p.lines ? Math.max(...p.lines.map(l => l.w)) : 0)) + 2;
    const avail = CW - 14, minW = avail * 0.25;
    const n1 = natural(card1(1e6)), n2 = natural(card2(1e6));
    let w1, w2;
    if (n1 + n2 <= avail) { const extra = (avail - n1 - n2) / 2; w1 = n1 + extra; w2 = n2 + extra; } // room to spare: both grow by the same amount
    else if (n1 <= n2) { w1 = Math.min(n1, avail / 2); w2 = avail - w1; } // too long: the shorter card keeps its natural width (up to half), the longer one wraps
    else { w2 = Math.min(n2, avail / 2); w1 = avail - w2; }
    w1 = Math.min(Math.max(w1, minW), avail - minW); w2 = avail - w1;
    const c1 = mk(w1, card1(w1 - 30)), c2 = mk(w2, card2(w2 - 30)), h = Math.max(c1.h, c2.h) + 24;
    blocks.push({h: h, draw(pg, y) { [[c1, X0, w1], [c2, X0 + w1 + 14, w2]].forEach(([c, x, w]) => { pg.stroke(x, y, w, h, 12, C.line, 1); let yy = y + 12; c.parts.forEach(p => { yy += p.mt || 0; p.draw(pg, x + 15, yy); yy += p.h; }); }); }});
  }
  { // the currency note
    const bw = width(cur, 800, 12, 0.72) + 22, t = 'All prices on this estimate are in ' + curName + '.', h = 2 + 9 + 19.12 + 9 + 2;
    blocks.push({h: h, draw(pg, y) { pg.stroke(X0, y, CW, h, 12, C.green, 2); const by = y + (h - 19.12) / 2; pg.fill(X0 + 16, by, bw, 19.12, 9.56, C.green);
      pg.text(cur, X0 + 16 + 11, by + 2, 800, 12, C.d1, 0.72, 15.12); pg.text(t, X0 + 16 + bw + 10, y + (h - 16.4) / 2, 700, 13, C.ink, 0, 16.4); }});
  }
  // the price table: each line is its own block, the column titles repeat on every page
  const SW = CW * 0.32, AW = CW * 0.16, DW = CW - SW - AW;
  const THEAD = {h: 9 + 11 * LHN + 9, draw(pg, y) { pg.fill(X0, y, CW, this.h, 0, C.d2);
    pg.text('SERVICE', X0 + 12, y + 9, 800, 11, C.white, 1.1); pg.text('DESCRIPTION', X0 + SW + 12, y + 9, 800, 11, C.white, 1.1);
    pg.text('AMOUNT', X0 + CW - 12 - width('AMOUNT', 800, 11, 1.1), y + 9, 800, 11, C.white, 1.1); }};
  rows.forEach(R => { const L = R.L, info = R.info;
    const name = para({text: L.s || (info ? 'Additional information' : 'Service'), f: info ? 700 : 800, s: 14, c: info ? C.ink2 : C.ink, lh: 19.5, w: SW - 24 - (info ? 0 : 28)});
    const bl = (Array.isArray(L.d) ? L.d : [L.d]).filter(Boolean).map(t => para({text: t, f: 400, s: 14, c: C.ink, lh: 19.5, w: DW - 24 - 15}));
    const dh = bl.length ? 2 + bl.reduce((a, b) => a + b.h, 0) + (bl.length - 1) : 0;
    const amt = info ? null : Number(L.a) > 0 ? [{t: money(L.a), f: 800, s: 15, c: C.ink, ls: 0}, {t: cur, f: 800, s: 11, c: C.ink3, ls: 0.55}] : [{t: 'Included', f: 800, s: 15, c: C.ink, ls: 0}];
    const h = 11 + Math.max(info ? name.h : Math.max(20, name.h), dh, amt ? 21.5 : 0) + 11 + 1;
    blocks.push({row: true, h: h, draw(pg, y) {
      if (info) pg.fill(X0, y, CW, h, 0, C.soft);
      pg.fill(X0, y + h - 1, CW, 1, 0, C.line);
      if (!info) { pg.circle(X0 + 12 + 10, y + 11 + 10, 10, C.green); const nt = String(R.k); pg.text(nt, X0 + 22 - width(nt, 800, 10, 0) / 2, y + 11, 800, 10, C.d1, 0, 20); name.draw(pg, X0 + 12 + 28, y + 11 + 0.75); }
      else name.draw(pg, X0 + 12, y + 11);
      let yy = y + 11 + 1; bl.forEach(b => { pg.circle(X0 + SW + 12 + 15 - 9, yy + 9.75, 2.5, C.ink); b.draw(pg, X0 + SW + 12 + 15, yy); yy += b.h + 1; });
      if (amt) { const ccW = amt[1] ? width(amt[1].t, 800, 11, 0.55) + 4 : 0, mw = width(amt[0].t, 800, 15, 0), x = X0 + CW - 12 - ccW - mw;
        pg.text(amt[0].t, x, y + 11, 800, 15, C.ink, 0, 21.5);
        if (amt[1]) { const base15 = (21.5 - 15 * LHN) / 2 + 15 * M[800].asc / 1000, top11 = base15 - 11 * M[800].asc / 1000; pg.text(cur, x + mw + 4, y + 11 + top11, 800, 11, C.ink3, 0.55, 11 * LHN); } }
    }});
  });
  { // terms + totals
    const TW = 312, tw = CW - 20 - TW;
    const tl = lbl('Terms', tw), items = terms.map(t => para({text: t, f: 400, s: 13, c: C.ink2, lh: 17.6, w: tw - 15}));
    const termsH = tl.h + 6 + 2 + items.reduce((a, b) => a + b.h, 0);
    const rH = 13.5 * LHN + 6, totH = 14 + rH * 2 + 7 + 1 + 9 + 24 * LHN + 3 + 2 + 11.5 * LHN + 14, h = Math.max(termsH, totH);
    blocks.push({h: h, draw(pg, y) {
      tl.draw(pg, X0, y); let yy = y + tl.h + 6 + 2; items.forEach(it => { pg.circle(X0 + 6, yy + 8.85, 2.4, C.ink2); it.draw(pg, X0 + 15, yy); yy += it.h; });
      const x = X0 + CW - TW, ix = x + 16, iw = TW - 32; pg.fill(x, y, TW, h, 14, C.d1);
      let ty = y + 14;
      const val = (v, ry) => { const cw = width(cur, 800, 11, 0.55), vw = width(v, 700, 13.5, 0), vx = ix + iw - cw - 4 - vw; pg.text(v, vx, ry + 3, 700, 13.5, C.white, 0, 13.5 * LHN);
        const b = 3 + (13.5 * M[700].asc / 1000); pg.text(cur, vx + vw + 4, ry + b - 11 * M[800].asc / 1000, 800, 11, C.green, 0.55, 11 * LHN); };
      pg.text('Subtotal', ix, ty + 3, 400, 13.5, 'e6e6e6', 0, 13.5 * LHN); val(money(sub), ty); ty += rH;
      pg.text('Tax', ix, ty + 3, 400, 13.5, 'e6e6e6', 0, 13.5 * LHN); val(money(0), ty); ty += rH;
      ty += 7; pg.fill(ix, ty, iw, 1, 0, '3a3a3a'); ty += 1 + 9;
      const base = ty + 24 * M[700].asc / 1000, tv = money(total), smW = width(cur, 700, 13, 0.78), tvW = width(tv, 700, 24, 0);
      pg.text('TOTAL', ix, base - 12.5 * M[800].asc / 1000, 800, 12.5, C.white, 1.25, 12.5 * LHN);
      pg.text(tv, ix + iw - smW - 6 - tvW, ty, 700, 24, C.white, 0, 24 * LHN);
      pg.text(cur, ix + iw - smW, base - 13 * M[700].asc / 1000, 700, 13, C.green, 0.78, 13 * LHN);
      ty += 24 * LHN + 3 + 2; const ct = 'All amounts in ' + curName + '. No tax charged.';
      pg.text(ct, ix + iw - width(ct, 400, 11.5, 0), ty, 400, 11.5, 'cfcfcf', 0, 11.5 * LHN);
    }});
  }
  if (pm.nm) { // the project manager
    const okW = 330, ok = para({text: 'Ready to go ahead? Reply to our email with your PO name or number and we will lock in your install.', f: 700, s: 13.5, c: C.ink, lh: 18.5, w: okW, align: 'right'});
    const lw = CW - 30 - 16 - ok.w, pl = lbl('Your project manager', lw), nm = para({text: pm.nm, f: 800, s: 15, c: C.ink, lh: 15 * LHN, w: lw});
    const cl = [pm.em, pm.ph].filter(Boolean).map(t => para({text: t, f: 400, s: 13.5, c: C.ink2, lh: 13.5 * LHN, w: lw})), ct = {h: cl.reduce((a, b) => a + b.h, 0), draw(pg, x, y) { let yy = y; cl.forEach(c => { c.draw(pg, x, yy); yy += c.h; }); }};
    const leftH = pl.h + 3 + nm.h + 2 + ct.h, h = 2 + 22 + Math.max(leftH, ok.h);
    blocks.push({h: h, draw(pg, y) { pg.fill(X0, y, CW, h, 12, C.soft); pg.stroke(X0, y, CW, h, 12, C.line, 1);
      let ly = y + 12 + (h - 24 - leftH) / 2; pl.draw(pg, X0 + 15, ly); ly += pl.h + 3; nm.draw(pg, X0 + 15, ly); ly += nm.h + 2; ct.draw(pg, X0 + 15, ly);
      if (pm.em) pg.link(X0 + 15, ly, width(pm.em, 400, 13.5, 0), 17, 'mailto:' + pm.em);
      ok.draw(pg, X0 + CW - 15 - ok.w, y + 12 + (h - 24 - ok.h) / 2, ok.w); }});
  }
  { // the 3 next steps (at the bottom of the last page)
    const sw = (CW - 24) / 3, iw = sw - 28;
    const st = [['1', 'Approve + PO', 'Reply with your PO name or number and we book your date.'], ['2', 'Install', 'A vetted local installation partner completes the work on site.'], ['3', 'Photo closeout', 'You get completion photos for every location.']]
      .map(s => ({n: s[0], b: para({text: s[1], f: 700, s: 14.5, c: C.white, lh: 19.5, w: iw}), t: para({text: s[2], f: 400, s: 13, c: 'ededed', lh: 18, w: iw})}));
    const ih = Math.max(...st.map(s => Math.max(20, s.b.h) + 5 + s.t.h)), h = 24 + ih;
    blocks.push({h: h, bottom: true, draw(pg, y) { st.forEach((s, i) => { const x = X0 + i * (sw + 12); pg.fill(x, y, sw, h, 12, C.d2);
      pg.circle(x + 14 + 10, y + 12 + 10, 10, C.green); pg.text(s.n, x + 24 - width(s.n, 800, 10.5, 0) / 2, y + 12, 800, 10.5, C.d1, 0, 20);
      s.b.draw(pg, x + 14 + 28, y + 12 + 0.25); s.t.draw(pg, x + 14, y + 12 + Math.max(20, s.b.h) + 5); }); }});
  }

  // ---- pagination: full Letter pages, header on top, footer at the bottom ----
  const pages = []; let pg, y, inTable, hasBlock;
  const newPage = () => { pg = new Page(); pages.push(pg); drawHeader(pg); drawFooter(pg); y = BODY_TOP; inTable = false; hasBlock = false; };
  newPage();
  blocks.forEach(b => {
    if (b.row) {
      const need = (inTable ? 0 : (hasBlock ? GAP : 0) + THEAD.h) + b.h;
      if (y + need > BODY_BOT && hasBlock) { newPage(); }
      if (!inTable) { if (hasBlock) y += GAP; THEAD.draw(pg, y); y += THEAD.h; inTable = true; hasBlock = true; }
      b.draw(pg, y); y += b.h; return;
    }
    inTable = false;
    const need = (hasBlock ? GAP : 0) + b.h;
    if (b.bottom && y + need > BODY_BOT) return; // the 3 steps never start a page of their own
    if (y + need > BODY_BOT && hasBlock) newPage();
    if (hasBlock) y += GAP;
    if (b.bottom) y = Math.max(y, BODY_BOT - b.h);
    b.draw(pg, y); y += b.h; hasBlock = true;
  });
  return pages;
}

// ---- the PDF file ----
function file(pages, A, title) {
  const parts = [], offs = []; let len = 0;
  const add = x => { const b = typeof x === 'string' ? Uint8Array.from(x, c => c.charCodeAt(0) & 255) : x; parts.push(b); len += b.length; };
  const pstr = s => '(' + String(s).replace(/[^\x20-\x7e]/g, '?').replace(/([\\()])/g, '\\$1') + ')';
  const obj = (n, body, stream) => { offs[n] = len; add(n + ' 0 obj\n'); if (stream) { add(body.replace('>>', '/Length ' + stream.length + ' >>') + '\nstream\n'); add(stream); add('\nendstream\nendobj\n'); } else add(body + '\nendobj\n'); };
  add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const F = [400, 700, 800], NAME = {400: 'ABCDEF+WixMadeforDisplay-Regular', 700: 'ABCDEG+WixMadeforDisplay-Bold', 800: 'ABCDEH+WixMadeforDisplay-ExtraBold'};
  const nPages = pages.length; let n = 3; const fontObj = {};
  F.forEach(f => { const fo = n++, fd = n++, ff = n++; fontObj[f] = fo; const m = M[f];
    obj(fo, '<< /Type /Font /Subtype /TrueType /BaseFont /' + NAME[f] + ' /FirstChar 32 /LastChar 255 /Widths [' + m.w.join(' ') + '] /Encoding /WinAnsiEncoding /FontDescriptor ' + fd + ' 0 R >>');
    obj(fd, '<< /Type /FontDescriptor /FontName /' + NAME[f] + ' /Flags 32 /FontBBox [' + m.bbox.join(' ') + '] /ItalicAngle 0 /Ascent ' + m.asc + ' /Descent ' + m.dsc + ' /CapHeight ' + m.cap + ' /StemV ' + (f === 400 ? 80 : 140) + ' /FontFile2 ' + ff + ' 0 R >>');
    obj(ff, '<< /Length1 ' + A.fonts[f].length + ' >>', A.fonts[f]); });
  const im = n++; obj(im, '<< /Type /XObject /Subtype /Image /Width ' + A.markW + ' /Height ' + A.markH + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode >>', A.mark);
  const kids = [];
  pages.forEach(p => { const po = n++, co = n++; kids.push(po); const content = p.ops.join('\n');
    const an = p.links.map(l => { const a = n++; obj(a, '<< /Type /Annot /Subtype /Link /Rect [' + l.slice(0, 4).map(v => v.toFixed(2)).join(' ') + '] /Border [0 0 0] /A << /S /URI /URI ' + pstr(l[4]) + ' >> >>'); return a; });
    obj(po, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F400 ' + fontObj[400] + ' 0 R /F700 ' + fontObj[700] + ' 0 R /F800 ' + fontObj[800] + ' 0 R >> /XObject << /Im1 ' + im + ' 0 R >> >> /Contents ' + co + ' 0 R' + (an.length ? ' /Annots [' + an.map(a => a + ' 0 R').join(' ') + ']' : '') + ' >>');
    obj(co, '<< >>', Uint8Array.from(content, c => c.charCodeAt(0) & 255)); });
  const info = n++; obj(info, '<< /Title ' + pstr(title) + ' /Author (American Graphic Contractors LLC) /Creator (AGC Estimate Builder) /Producer (AGC Estimate Builder) >>');
  obj(1, '<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /DisplayDocTitle true >> >>');
  obj(2, '<< /Type /Pages /Kids [' + kids.map(k => k + ' 0 R').join(' ') + '] /Count ' + nPages + ' >>');
  const xref = len; let x = 'xref\n0 ' + n + '\n0000000000 65535 f \n'; for (let i = 1; i < n; i++) x += String(offs[i] || 0).padStart(10, '0') + ' 00000 n \n';
  add(x + 'trailer\n<< /Size ' + n + ' /Root 1 0 R /Info ' + info + ' 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
  const out = new Uint8Array(len); let o = 0; parts.forEach(p => { out.set(p, o); o += p.length; }); return out;
}
// the estimate's data from its link (#d=<base64url of UTF-8 JSON>)
function fromLink(url) {
  const m = String(url || '').match(/[#&?]d=([A-Za-z0-9_-]+)/); if (!m) return null;
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', s = m[1], bytes = []; let buf = 0, bits = 0;
  for (const ch of s) { const v = A.indexOf(ch); if (v < 0) continue; buf = (buf << 6) | v; bits += 6; if (bits >= 8) { bits -= 8; bytes.push((buf >> bits) & 255); } }
  let str = '', i = 0; while (i < bytes.length) { const b = bytes[i++]; let cp;
    if (b < 128) cp = b; else if (b >> 5 === 6) cp = ((b & 31) << 6) | (bytes[i++] & 63); else if (b >> 4 === 14) { cp = ((b & 15) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63); }
    else { cp = ((b & 7) << 18) | ((bytes[i++] & 63) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63); } str += String.fromCodePoint(cp); }
  return JSON.parse(str);
}
const fileName = D => 'AGC ' + D.n + ' - ESTIMATE - ' + (Number(D.r) || 1) + '.pdf';
// make(D, fetchFn) -> {bytes, name, pages}; the fonts and the icon come from the AGC GitHub page
async function make(D, fetchFn) {
  const get = async f => { const r = await fetchFn(ASSET + f); if (!r.ok) throw new Error('could not load ' + f + ' (' + r.status + ')'); return new Uint8Array(await r.arrayBuffer()); };
  const [a, b, c, mark] = await Promise.all([get('wmd-400.ttf'), get('wmd-700.ttf'), get('wmd-800.ttf'), get('agc-mark-dark.jpg')]);
  const A = {fonts: {400: a, 700: b, 800: c}, mark: mark, markW: 232, markH: 232};
  const pages = build(D, A), name = fileName(D);
  return {bytes: file(pages, A, name.replace(/\.pdf$/, '')), name: name, pages: pages.length};
}
return {make, fromLink, fileName, build, file};
})();
// 🚫 NO DASHES (Chris, Nov 2 2026): an em dash or en dash NEVER goes in a draft. Every Missive draft body is cleaned here: number ranges get a hyphen (3-5), a dash starting a line is dropped, any other dash becomes a comma.
const NODASH = t => String(t).replace(/(\d)\s*[–—]\s*(\d)/g, '$1-$2').replace(/(^|>|\n)\s*[–—]\s*/g, '$1').replace(/\s*[–—]\s*/g, ', ');
const fetch = (u, o) => { try { if (o && typeof o.body === 'string' && /\/v1\/drafts/.test(String(u))) { const j = JSON.parse(o.body); if (j && j.drafts && typeof j.drafts.body === 'string') { j.drafts.body = NODASH(j.drafts.body); o = Object.assign({}, o, {body: JSON.stringify(j)}); } } } catch (e) {} return globalThis.fetch(u, o); };
const S = v => (v == null ? '' : String(v)).trim();
const API = 'https://public.missiveapp.com/v1';
const WHO = {MISSIVE_TOKEN_ROBERT: 'Robert', MISSIVE_TOKEN_RANDY: 'Randy', MISSIVE_TOKEN: 'Chris'};
const keyFor = n => /robert/i.test(n) ? 'MISSIVE_TOKEN_ROBERT' : /rand(y|all)/i.test(n) ? 'MISSIVE_TOKEN_RANDY' : '';
const H = k => ({'Authorization': 'Bearer ' + input.secret(k), 'Content-Type': 'application/json'});
const flat = v => (Array.isArray(v) ? v.flat(3) : [v]).map(x => x && typeof x === 'object' ? S(x.email || x.value || x.name) : S(x));
const emails = v => [...new Set(flat(v).join(',').split(/[,;\s]+/).map(s => s.replace(/^mailto:/i, '').toLowerCase()).filter(s => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(s)))];
const inline = t => t.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>');
const md2html = t => S(t).replace(/\r/g, '').replace(/​|﻿/g, '').split('\n').map(l => {
  const h = l.match(/^\s*(#{1,6})\s+(.*)$/);
  if (h) return {t: '<h' + Math.min(h[1].length + 1, 4) + ' style="margin:6px 0">' + inline(h[2]) + '</h' + Math.min(h[1].length + 1, 4) + '>', block: true};
  if (/^\s*<br\s*\/?>\s*$/i.test(l)) return {t: '', block: false};
  return {t: inline(l), block: /^\s*<\/?(div|p|ul|ol|li|table|h\d)/i.test(l)};
}).reduce((o, x, i, a) => o + x.t + (i < a.length - 1 && !x.block ? '<br>' : ''), '');
const escH = s => S(s).replace(/[&<>"]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[ch]));
const b64 = buf => { const b = new Uint8Array(buf), A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'; let o = '';
  for (let i = 0; i < b.length; i += 3) { const n = (b[i] << 16) | ((b[i + 1] || 0) << 8) | (b[i + 2] || 0);
    o += A[n >> 18 & 63] + A[n >> 12 & 63] + (i + 1 < b.length ? A[n >> 6 & 63] : '=') + (i + 2 < b.length ? A[n & 63] : '='); } return o; };
// 📎 Nov 9 (AGC 19142): a file link can hand back a web page instead of the file (Jian got Airtable's home page saved as '19142 Estimate ... .pdf').
// Every file is checked before it goes in a draft (a web page, not a real PDF, empty, or a different size than the file on the record = bad).
// A bad file is fetched again from a fresh link on its record; if it is still bad it is NOT attached, and an internal note in the thread says so.
const __bad = (r, buf, a, name) => {
  if (!r || !r.ok || !buf) return 'download ' + (r ? r.status : 'failed');
  const n = buf.byteLength; if (!n) return 'empty file';
  const head = String.fromCharCode(...new Uint8Array(buf.slice(0, 16)));
  let ct = ''; try { ct = S(r.headers.get('content-type')); } catch (e) {}
  if (!/\.html?$/i.test(name) && (/text\/html/i.test(ct) || /^\s*<(!doctype|html)/i.test(head))) return 'the link returned a web page, not the file';
  if (/\.pdf$/i.test(name) && !/^%PDF/.test(head.replace(/^﻿/, ''))) return 'not a real PDF';
  const want = Number(a && typeof a === 'object' && a.size) || 0;
  if (want && Math.abs(n - want) > Math.max(2048, want * 0.02)) return 'size ' + Math.round(n / 1024) + ' KB, the file is ' + Math.round(want / 1024) + ' KB';
  return '';
};
const __freshUrl = async attId => { // the same file read again from its record (fresh download link)
  try { const ts = [base.getTable('tblziZ2NmNH2m3HfJ'), ...base.tables.filter(t => t.id !== 'tblziZ2NmNH2m3HfJ')];
    for (const t of ts) { const fs = t.fields.filter(f => f.type === 'multipleAttachments'); if (!fs.length) continue;
      const q = await t.selectRecordsAsync({fields: fs});
      for (const r of q.records) for (const f of fs) for (const x of (r.getCellValue(f) || [])) if (x && x.id === attId && x.url) return x.url; }
  } catch (e) { console.log('fresh link: ' + e); }
  return '';
};
async function main() {
  const label = S(c.label) || 'OLD EMAIL';
  let to = emails(c.to), cc = emails(c.cc), bcc = emails(c.bcc).filter(a => !to.includes(a) && !cc.includes(a));
  cc = cc.filter(a => a !== 'projects@americangraphiccontractors.com'); // no cc to projects@ (Chris, Nov 2)
  let subject = S(c.subject) || label;
  const realTo = to.slice(); // Dec 4: the greeting names everyone the draft really goes to
  const TEST = emails(c.testTo); // testing only: every recipient replaced by this address
  if (TEST.length) { subject = '[TEST - would go to ' + (to.join(', ') || 'nobody') + '] ' + subject; to = TEST; cc = []; bcc = []; }
  if (!to.length) return '⏭️ no recipient email on the record - no draft made (' + label + ')';
  let key = keyFor(S(flat(c.pm).join(' '))) || keyFor(S(flat(c.actingUser).join(' '))) || 'MISSIVE_TOKEN'; // the project's PM first (Chris, Nov 2), else who ticked the box
  try { input.secret(key); } catch (e) { key = 'MISSIVE_TOKEN'; }
  // 🧾 Nov 13: the digital estimate (🧾 ESTIMATE LINK) read fresh from the project
  let est = '', estCheck = '', dateEst = '';
  const PT = base.getTable('tblziZ2NmNH2m3HfJ');
  try { if (S(c.recordId)) { const pr = await PT.selectRecordAsync(S(c.recordId), {fields: ['fld10LclUCuuSwCxJ', 'fldZw2ol2GsJ9798L', 'fldOMuVU2ZGoCPvsJ']});
    if (pr) { est = S(pr.getCellValueAsString('fld10LclUCuuSwCxJ')); estCheck = S(pr.getCellValueAsString('fldZw2ol2GsJ9798L')); dateEst = S(pr.getCellValue('fldOMuVU2ZGoCPvsJ')); } } } catch (e) { console.log('estimate link: ' + e); }
  if (!/^https:\/\/christo2345\.github\.io\/agc-website\/estimate\/#d=/.test(est)) est = '';
  // attachments (non-image files only, max ~9 MB)
  const att = [], skipped = [], badFiles = [], replaced = [], inIds = []; let size = 0;
  const files = []; const walk = v => { if (!v) return; if (typeof v === 'string') { try { if (/^[\[{]/.test(v.trim())) return walk(JSON.parse(v)); } catch (e) {} if (/^https?:/i.test(v)) files.push(v); return; }
    if (Array.isArray(v)) return v.forEach(walk); if (typeof v === 'object') { if (v.url) files.push(v); else Object.values(v).forEach(walk); } };
  Object.keys(c).filter(k => /^attachments/i.test(k)).sort().forEach(k => walk(c[k]));
  for (const a of files) {
    const url = S(a && typeof a === 'object' ? a.url : a), name = S(a && typeof a === 'object' ? a.filename : '') || S(url.split('?')[0].split('/').pop()) || 'file';
    const type = S(a && typeof a === 'object' ? a.type : '');
    if (!/^https?:/i.test(url)) continue;
if (a && typeof a === 'object' && a.id) inIds.push(a.id);
if (est && (/estimate/i.test(name) || /\.pdf$/i.test(name) || /pdf/i.test(type))) { replaced.push(name); continue; } // 🧾 the new estimate PDF replaces an older estimate file
    if (/^image\//i.test(type) || /\.(jpe?g|png|gif|heic|heif|webp|bmp|tiff?)$/i.test(name)) { skipped.push(name); continue; }
    try { let r = await fetch(url), buf = r.ok ? await r.arrayBuffer() : null, why = __bad(r, buf, a, name);
      if (why && a && typeof a === 'object' && a.id) { const fu = await __freshUrl(a.id); if (fu) { r = await fetch(fu); buf = r.ok ? await r.arrayBuffer() : null; why = __bad(r, buf, a, name); } }
      if (why) { skipped.push(name + ' (' + why + ')'); badFiles.push(name + ' (' + why + ')'); continue; }
      if (size + buf.byteLength > 9e6) { skipped.push(name + ' (too big)'); continue; }
      size += buf.byteLength; att.push({base64_data: b64(buf), filename: name}); } catch (e) { skipped.push(name + ' (' + S(e && e.message || e).slice(0, 40) + ')'); }
  }
  let html = md2html(c.message);
  let pdfName = '', pdfErr = '', pdfPages = 0, pdfFromLog = false, verRec = null, verRecs = [];
if (est) { // 🧾 the estimate email, word for word as Chris edited it (Nov 13 2026), with the estimate PDF attached (no link in the email)
// 👋 Dec 4 (Chris): greet every client contact the draft goes to, by first name ("Hi Neil," / "Hi Neil and Ryder," / "Hi Neil, Ryder and Jian,")
const fn = n => { const w = S(n).replace(/["',;()]/g, ' ').trim().split(/\s+/)[0] || ''; return /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ.'-]{0,}$/.test(w) && !/@/.test(w) ? w.charAt(0).toUpperCase() + w.slice(1) : ''; };
const byEmail = {}; try { const CT = base.getTable('tbluPxLbv2umXMK01'); const cq = await CT.selectRecordsAsync({fields: ['fldpi1M74PzpRsBWW', 'fldrUn9yebdxfX4B7']});
  for (const r of cq.records) { const e = S(r.getCellValueAsString('fldpi1M74PzpRsBWW')).toLowerCase(), f = fn(r.getCellValueAsString('fldrUn9yebdxfX4B7')); if (e && f && !byEmail[e]) byEmail[e] = f; } } catch (e) { console.log('client names: ' + e); }
const firstList = flat(c.first).join(',').split(/\s*,\s*/).map(fn), toList = emails(c.to);
const people = [...realTo, ...cc].filter((a, i, all) => all.indexOf(a) === i && !/@(americangraphiccontractors|canadiangraphiccontractors)\.com$/i.test(a) && !/no-?reply/i.test(a));
const named = people.map(a => byEmail[a] || firstList[toList.indexOf(a)] || '');
const uniq = named.filter((n, i) => n && named.indexOf(n) === i);
const first = !people.length ? 'there' : named.some(n => !n) ? (people.length === 1 ? 'there' : 'team') : uniq.length === 1 ? uniq[0] : uniq.slice(0, -1).join(', ') + ' and ' + uniq[uniq.length - 1];
const proj = S(c.project);
const P = t => '<p style="margin-top:0px;margin-bottom:0px">' + t + '</p>', BL = P('<br>');
html = [P('Hi ' + escH(first) + ','), BL,
P('Your estimate is ready for:'), BL,
P('<strong><span style="color:#93c83e"><span style="font-size:17px">AGC ' + escH(proj) + '</span></span></strong>'), BL,
P('To lock in the work, please reply with your PO name or number and we will book your install date.'), BL,
P('If anything needs to change, just reply here and we will update it right away.')].join(''); // the PM's Missive signature closes the email (Chris's starts with 'Thanks!!')
try { const ED = AGC_PDF.fromLink(est); if (!ED || !ED.n) throw new Error('the estimate link has no data');
// 🧾 Dec 4 (Chris): the PDF the builder already made for this exact link (🧾 ESTIMATE VERSIONS + AGC ESTIMATE) is attached as is;
// only when there is none (older links) is a fresh one drawn here.
let pdf = null;
try { const VT = base.getTable('tblmsDdI8voTJ06kY'); const vq = await VT.selectRecordsAsync({fields: ['fldIKbQWs11TyCPnQ', 'fldNGhISSViVB9I3v', 'fldJT64XSe5rfCUXb', 'fldsJ1tNL6bwUrssP', 'fldz6hsjntq5juYjF']});
  verRecs = vq.records.filter(r => (r.getCellValue('fldIKbQWs11TyCPnQ') || []).some(x => x.id === S(c.recordId)));
  verRec = verRecs.find(r => S(r.getCellValueAsString('fldNGhISSViVB9I3v')) === est) || null;
  const f = verRec && (verRec.getCellValue('fldJT64XSe5rfCUXb') || [])[0];
  if (f && f.url) { const pr = await globalThis.fetch(f.url); const buf = pr.ok ? await pr.arrayBuffer() : null;
    if (buf && buf.byteLength > 1000 && String.fromCharCode(...new Uint8Array(buf.slice(0, 4))) === '%PDF') { pdf = {bytes: new Uint8Array(buf), name: S(f.filename), pages: 0}; pdfFromLog = true; } } }
catch (e) { console.log('version pdf: ' + e); }
if (!pdf) pdf = await AGC_PDF.make(ED, u => globalThis.fetch(u));
if (!pdf.bytes || pdf.bytes.length < 1000) throw new Error('the PDF came out empty');
att.unshift({base64_data: b64(pdf.bytes), filename: pdf.name}); size += pdf.bytes.length; pdfName = pdf.name; pdfPages = pdf.pages;
} catch (e) { pdfErr = S(e && e.message || e).slice(0, 160); console.log('estimate pdf: ' + (e && e.stack || e)); }
}
const from = emails(c.fromAddress).find(a => /@(americangraphiccontractors|canadiangraphiccontractors)\.com$/.test(a)) || 'projects@americangraphiccontractors.com'; // the old reply-to (AGC address)
  const d = {subject, body: html, to_fields: to.map(a => ({address: a})), from_field: {address: from, name: 'Team AGC'}, add_default_signature: true}; // the PM's own Missive signature
  if (cc.length) d.cc_fields = cc.map(a => ({address: a}));
  if (bcc.length) d.bcc_fields = bcc.map(a => ({address: a}));
  if (att.length) d.attachments = att;
  // assign the conversation to the PM (the draft's owner)
  const RE = {MISSIVE_TOKEN_ROBERT: /robert/i, MISSIVE_TOKEN_RANDY: /rand(y|all)/i, MISSIVE_TOKEN: /chris/i}; let assigned = '';
  try { const or = await globalThis.fetch(API + '/organizations', {headers: H(key)}); const orgs = or.ok ? ((await or.json()).organizations || []) : [];
    const org = orgs.find(o => /american|agc|graphic/i.test(S(o.name))) || orgs[0];
    if (org) { const ur = await globalThis.fetch(API + '/users?organization=' + encodeURIComponent(org.id), {headers: H(key)}); const users = ur.ok ? ((await ur.json()).users || []) : [];
      const u = users.find(x => RE[key].test(S(x.name)) || RE[key].test(S(x.email).split('@')[0])); if (u) { d.organization = org.id; d.add_assignees = [u.id]; assigned = S(u.name); } } } catch (e) { console.log('assign lookup: ' + e); }
  // reply INSIDE the client's / installer's own email thread for this AGC # (Chris, Nov 2): their latest Missive conversation whose subject has the AGC #, else a new email
  let thread = ''; const agcNo = (subject.match(/(?<![\d$.,])1\d{4}(?![\d,]|\.\d)/) || [])[0];
  if (agcNo && !TEST.length) { try {
    for (const e of to.slice(0, 2)) {
      const jr = await globalThis.fetch(API + '/conversations?all=true&limit=50&email=' + encodeURIComponent(e), {headers: H('MISSIVE_TOKEN')}); if (!jr.ok) continue;
      const convs = ((await jr.json()).conversations || []); let hit = convs.filter(cv => cv.messages_count !== 0 && !ACCT(cv) && new RegExp('(^|\\D)' + agcNo + '(\\D|$)').test(S(cv.subject) + ' ' + S(cv.latest_message_subject)))
        .sort((a, b) => (Number(b.last_activity_at) || 0) - (Number(a.last_activity_at) || 0))[0];
      { // 🧵 the project conversation with the client (Chris, Nov 13): never the accounting / invoice thread
const cands = convs.filter(cv => cv.messages_count !== 0 && !ACCT(cv) && ((S(cv.subject) + ' ' + S(cv.latest_message_subject)).match(/\d+/g) || []).includes(agcNo))
.sort((a, b) => (Number(b.last_activity_at) || 0) - (Number(a.last_activity_at) || 0)).slice(0, 6);
let best = null, bestScore = -99;
for (const cv of cands) { let ms = []; try { const r2 = await globalThis.fetch(API + '/conversations/' + encodeURIComponent(cv.id) + '/messages?limit=10', {headers: H('MISSIVE_TOKEN')}); ms = r2.ok ? ((await r2.json()).messages || []) : []; } catch (e2) {}
const froms = ms.map(m => S(m.from_field && m.from_field.address).toLowerCase()), subs = ms.map(m => S(m.subject)).join(' '), prev = ms.map(m => S(m.preview)).join(' ');
if (froms.some(f => /^(accounting|billing|invoices?|ar|ap)@/.test(f)) || /invoice|payment|statement|receipt|remit|past due/i.test(subs)) { TDBG.push('skip ' + S(cv.subject).slice(0, 40) + ' (' + ms.length + ' msgs)'); continue; }
const score = (froms.includes(e) ? 2 : 0) + (/quote|estimate/i.test(S(cv.subject) + ' ' + subs + ' ' + prev) ? 1 : 0) - (/\binvoice|payment/i.test(prev) ? 2 : 0);
TDBG.push(S(cv.subject).slice(0, 40) + ' = ' + score + ' (' + ms.length + ' msgs)'); if (score > bestScore) { best = cv; bestScore = score; } }
hit = best; TDBG.push('candidates ' + cands.length + ' of ' + convs.length + ' for ' + e.split('@')[1]); }
if (!hit && est) { const words = S(c.project).toLowerCase().replace(/^\s*\d+\s*\/\s*/, '').split(/[^a-z0-9]+/).filter(w => w.length >= 4 && !/^(install|installs|installation|project|test|delete|with|from|the)$/.test(w));
const since = Date.now() / 1000 - 45 * 86400; if (words.length) hit = convs.filter(cv => cv.messages_count !== 0 && !ACCT(cv) && (Number(cv.last_activity_at) || 0) > since && words.some(w => (S(cv.subject) + ' ' + S(cv.latest_message_subject)).toLowerCase().includes(w)))
.sort((a, b) => (Number(b.last_activity_at) || 0) - (Number(a.last_activity_at) || 0))[0]; }
if (!hit) continue;
      const mr = await globalThis.fetch(API + '/conversations/' + encodeURIComponent(hit.id) + '/messages?limit=5', {headers: H('MISSIVE_TOKEN')}); const mj = mr.ok ? await mr.json() : {};
      const last = (mj.messages || []).filter(m => !m.draft).sort((a, b) => (Number(b.delivered_at) || 0) - (Number(a.delivered_at) || 0))[0];
      let full = null; if (last) { const fr = await globalThis.fetch(API + '/messages/' + encodeURIComponent(last.id), {headers: H('MISSIVE_TOKEN')}); if (fr.ok) { const fj = await fr.json(); full = Array.isArray(fj.messages) ? fj.messages[0] : fj.messages; } }
      const refs = full ? [...new Set([...(Array.isArray(full.references) ? full.references : []), S(full.email_message_id)].map(S).filter(Boolean))].slice(-20) : [];
      const sj = S(hit.subject) || S(full && full.subject) || subject; // the conversation's own subject (Chris, Nov 13), not its last message's
      d.conversation = hit.id; d.subject = /^re\s*:/i.test(sj) ? sj : 'Re: ' + sj; if (refs.length) d.references = refs; thread = sj; break; }
  } catch (e) { console.log('thread lookup: ' + e); } }
  if (S(c.dryRun)) return '🧪 DRY RUN (no draft made): to ' + to.join(', ') + (cc.length ? ' · cc ' + cc.join(', ') : '') + (bcc.length ? ' · bcc ' + bcc.join(', ') : '') + ' · from ' + from + ' as ' + WHO[key] + ' · assigned ' + (assigned || 'nobody') + ' · ' + (thread ? 'REPLY in thread "' + thread + '"' : 'NEW email') + " · subject '" + d.subject + "' · body " + html.length + ' chars: ' + html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 400) + ' · files ' + att.length + ' · estimate link ' + (est ? 'yes (' + est.length + ' chars)' : 'no') + (est ? ' · PDF ' + (pdfName ? pdfName + ' (' + pdfPages + ' page' + (pdfPages > 1 ? 's' : '') + ')' : 'NOT MADE: ' + pdfErr) : '') + (replaced.length ? ' · older estimate file not attached: ' + replaced.join(', ') : '') + (TDBG.length ? ' · threads: ' + TDBG.join(' | ') : '') + ' · check notes ' + estCheck.split('\n').filter(l => /^⚠️/.test(l) && !/CHECK FIRST/.test(l)).length + ' · date estimated ' + (dateEst || 'empty, would be set') + (skipped.length ? ' · skipped ' + skipped.join(', ') : '');
  let r = await fetch(API + '/drafts', {method: 'POST', headers: H(key), body: JSON.stringify({drafts: d})});
  if (!r.ok && d.conversation) { delete d.conversation; delete d.references; d.subject = subject; thread = ''; r = await fetch(API + '/drafts', {method: 'POST', headers: H(key), body: JSON.stringify({drafts: d})}); }
  if (!r.ok && d.add_assignees) { delete d.add_assignees; delete d.organization; assigned = ''; r = await fetch(API + '/drafts', {method: 'POST', headers: H(key), body: JSON.stringify({drafts: d})}); }
  if (!r.ok && key !== 'MISSIVE_TOKEN') { key = 'MISSIVE_TOKEN'; r = await fetch(API + '/drafts', {method: 'POST', headers: H(key), body: JSON.stringify({drafts: d})}); }
  if (!r.ok && from !== 'projects@americangraphiccontractors.com') { d.from_field.address = 'projects@americangraphiccontractors.com'; r = await fetch(API + '/drafts', {method: 'POST', headers: H(key), body: JSON.stringify({drafts: d})}); }
  if (!r.ok) throw new Error('Missive draft failed ' + r.status + ': ' + S(await r.text()).slice(0, 200));
  let cid = '', draftObj = null; try { const j = await r.json(); const x = Array.isArray(j.drafts) ? j.drafts[0] : j.drafts; cid = S(x && x.conversation && (x.conversation.id || x.conversation)); draftObj = x; } catch (e) {}
  try { await base.getTable('tbl6IH5OrnyW9wghu').createRecordAsync({fldkTAm7JwxZdl5tK: (label + ' · ' + WHO[key] + ' · ' + subject).slice(0, 200), fldUxF5VKXqIVtn59: {name: '📨 BOX-TICK EMAIL'},
    fldEa8CKL7pBnXvfX: {name: WHO[key]}, fldcLyyv9rUqt9pSF: {name: '⏳ WAITING'}, fldYM8v8UuvWKgtT5: (est ? html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') : S(c.message)).slice(0, 90000), fldlpq9CZB1Q4MHat: subject.slice(0, 250),
    fldXiQNJA353BjPVu: cid, fldOewe7vMQhYIKy5: cid ? 'https://mail.missiveapp.com/#inbox/conversations/' + cid : '', fldOgZKXI5cZoPK0W: to.join(', ').slice(0, 250), fldU5AstRLFdKuh6X: new Date().toISOString()}); }
  catch (e) { console.log('draft log: ' + e); }
  if (badFiles.length && cid) { try { await globalThis.fetch(API + '/posts', {method: 'POST', headers: H('MISSIVE_TOKEN'), body: JSON.stringify({posts: {conversation: cid, username: 'AGC Agents',
    notification: {title: '⚠️ File NOT attached to the draft', body: badFiles.join(', ').slice(0, 120)},
    markdown: '⚠️ **Not attached to the draft:** ' + badFiles.join(', ') + '\nThe file link did not give the real file, so it was left out. Attach it from Airtable before you send.'}})}); } catch (e) { console.log('note: ' + e); } }
  if (est && pdfErr && cid) { try { await globalThis.fetch(API + '/posts', {method: 'POST', headers: H('MISSIVE_TOKEN'), body: JSON.stringify({posts: {conversation: cid, username: 'AGC Estimate Builder',
notification: {title: '⚠️ Estimate PDF NOT attached', body: pdfErr.slice(0, 120)},
markdown: '⚠️ **The estimate PDF could not be made, so it is NOT attached:** ' + pdfErr + '\nOpen the 🧾 ESTIMATE LINK on the project, save it as a PDF (it is named for you) and attach it before you send.'}})}); } catch (e) { console.log('pdf note: ' + e); } }
// 🧾 Nov 13 (Chris): the new estimate PDF is also saved on the project, in the same file field the older estimate PDFs are in (they stay; they are just not emailed)
let saved = '';
if (est && pdfName && S(c.recordId) && !pdfFromLog) { try {
const pick = list => { const a = (list || []).find(x => x && S(x.filename) === pdfName && x.url); return a ? S(a.url) : ''; };
let url = pick(draftObj && draftObj.attachments);
if (!url && draftObj && draftObj.id) { const mr = await globalThis.fetch(API + '/messages/' + encodeURIComponent(draftObj.id), {headers: H(key)}); if (mr.ok) { const mj = await mr.json(); const m = Array.isArray(mj.messages) ? mj.messages[0] : mj.messages; url = pick(m && m.attachments); } }
if (!url && cid) { const cr = await globalThis.fetch(API + '/conversations/' + encodeURIComponent(cid) + '/messages?limit=10', {headers: H(key)}); if (cr.ok) { const cj = await cr.json(); for (const m of (cj.messages || [])) { url = pick(m.attachments); if (url) break; } } }
if (!url) throw new Error('Missive gave no file link for the PDF');
const af = PT.fields.filter(f => f.type === 'multipleAttachments');
const pr = await PT.selectRecordAsync(S(c.recordId), {fields: af});
const fld = af.find(f => (pr.getCellValue(f) || []).some(x => inIds.includes(x.id))) || af.find(f => /^\W*AGC\s*ESTIMATES?\W*$/i.test(f.name)) || af.find(f => /ESTIMATE/i.test(f.name) && !/INVOICE/i.test(f.name));
if (!fld) throw new Error('no estimate file field on the project');
const keep = (pr.getCellValue(fld) || []).filter(x => S(x.filename) !== pdfName).map(x => ({id: x.id, url: x.url, filename: x.filename}));
await PT.updateRecordAsync(S(c.recordId), {[fld.id]: [...keep, {url: url, filename: pdfName}]}); saved = fld.name;
} catch (e) { saved = '⚠️ ' + S(e && e.message || e).slice(0, 100); console.log('save pdf: ' + (e && e.stack || e)); } }
// 🧾 Dec 4: this rev is now the one with the client: 📨 SENT; an older rev that was sent before becomes ⚪ REPLACED (old links show the banner)
let logged = '';
if (est && verRec && !S(c.dryRun) && !emails(c.testTo).length) { try { const VT = base.getTable('tblmsDdI8voTJ06kY'), nowIso = new Date().toISOString(), myRev = Number(verRec.getCellValue('fldsJ1tNL6bwUrssP')) || 0;
  await VT.updateRecordAsync(verRec.id, {fldz6hsjntq5juYjF: {name: '📨 SENT'}, fldyhSpdhBwoXlQRw: nowIso});
  for (const r of verRecs) { if (r.id === verRec.id) continue; const n = Number(r.getCellValue('fldsJ1tNL6bwUrssP')) || 0, st = S(r.getCellValueAsString('fldz6hsjntq5juYjF'));
    if (n < myRev && /SENT|CURRENT/.test(st)) await VT.updateRecordAsync(r.id, {fldz6hsjntq5juYjF: {name: '⚪ REPLACED'}, fldnDP7v2tBNaoC0O: nowIso}); }
  logged = 'rev ' + myRev + ' marked 📨 SENT in 🧾 ESTIMATE VERSIONS'; } catch (e) { logged = '⚠️ version log: ' + S(e && e.message || e).slice(0, 80); console.log('version log: ' + e); } }
// 🧾 the estimate's own check: open points go in an internal note for the PM (clients never see notes)
  const estWarn = est ? estCheck.split('\n').filter(l => /^⚠️/.test(l) && !/CHECK FIRST/.test(l)) : [];
  if (estWarn.length && cid) { try { await globalThis.fetch(API + '/posts', {method: 'POST', headers: H('MISSIVE_TOKEN'), body: JSON.stringify({posts: {conversation: cid, username: 'AGC Estimate Builder',
    notification: {title: '🧾 Check the estimate before you send', body: estWarn.join(' ').slice(0, 120)},
    markdown: '🧾 **Check before you send the estimate:**\n' + estWarn.join('\n')}})}); } catch (e) { console.log('estimate note: ' + e); } }
  // 🧾 DATE ESTIMATED = today when it is empty (the follow-up agent needs it)
  if (est && !dateEst && S(c.recordId)) { try { const p = new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Edmonton', year: 'numeric', month: '2-digit', day: '2-digit'}).formatToParts(new Date()); const g = t => p.find(x => x.type === t).value;
    await PT.updateRecordAsync(S(c.recordId), {fldOMuVU2ZGoCPvsJ: g('year') + '-' + g('month') + '-' + g('day')}); } catch (e) { console.log('date estimated: ' + e); } }
  return (est && pdfErr ? '⚠️ ESTIMATE PDF NOT ATTACHED (' + pdfErr + ') · ' : '') + (badFiles.length ? '⚠️ FILE NOT ATTACHED: ' + badFiles.join(', ') + ' · ' : '') + (estWarn.length ? '⚠️ ESTIMATE HAS ' + estWarn.length + ' POINT(S) TO CHECK (note in the thread) · ' : '') + '✍️ DRAFT (not sent) in ' + WHO[key] + "'s Missive" + (assigned ? ' (assigned to ' + assigned + ')' : '') + (thread ? ' as a REPLY in their thread' : ' as a new email') + ": '" + d.subject + "' to " + to.join(', ') + (pdfName ? ' · 📎 ' + pdfName + (saved ? (/^⚠️/.test(saved) ? ' (NOT saved on the project: ' + saved + ')' : ' (saved to ' + saved + ')') : '') : '') + (pdfFromLog ? ' (the PDF already in AGC ESTIMATE)' : '') + (logged ? ' · ' + logged : '') + (replaced.length ? ' · older estimate file left out: ' + replaced.join(', ') : '') + (att.length ? ' · ' + att.length + ' file(s) attached' : '') +
    (skipped.length ? ' · not attached: ' + skipped.join(', ').slice(0, 300) + ' (images never go in drafts - add from Airtable if needed)' : '');
}
let status = '';
try { status = await main(); } catch (e) { status = '❌ ' + S(e && e.message || e); console.log(e && e.stack || e); }
console.log(status);
output.set('status', status);
if (status.startsWith('❌')) throw new Error(status);
