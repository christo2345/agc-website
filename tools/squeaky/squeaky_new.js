// 🛞 SQUEAKY WHEEL - step 3: the AI said the partner is asking about their own payment.
// Right away: ONE internal note in the thread (through 🤖 ALFRED NOTES, posted as 🤖 Alfred with Flavz tagged, never an email,
// never under Chris's name) + ONE 🩺 AUTOMATION LOG row "🛞 SQUEAKY WHEEL · <date> · <partner> · AGC <#>" that the Wednesday
// 🛞 SQUEAKY WHEELS task gathers for Flavz's weekly financial report. Never sends anything. When the bill is already PAID it also queues ONE branded reply draft from AGC Accounting (see paidReply). Webhook body {"mode":"preview"} writes nothing.
const c = input.config();
const S = v => (v == null ? '' : String(v)).trim();
const NODASH = t => S(t).replace(/\s*[–—]\s*/g, ', ');
const DRY = S(c.mode) === 'preview';
const N = base.getTable('tblUoB6l1p7PE1EcY'), AL = base.getTable('tblIrCegmCNp8mhYx');
const NF = {note: 'fldV71mjvvjB5eegK', conv: 'fld44x7vSfVFUTxVQ', tag: 'fld6xsu1TwJSXLEAx', subject: 'fldqKgUcQgkdWS39U', status: 'fldA4r24hA91uksrF', from: 'fldGyk30CGupuQtZw'};
const HANDS_OFF = new Set(['17329', '17334', '19043', '19072']);
const TZ = 'America/Chicago';
const now = new Date();
const payDay = () => { // the Wednesday pay run: today if it is Wednesday morning, else the next Wednesday
  const ymd = d => d.toLocaleDateString('en-CA', {timeZone: TZ});
  const hour = Number(now.toLocaleString('en-US', {timeZone: TZ, hour: 'numeric', hourCycle: 'h23'}));
  const d = new Date(ymd(now) + 'T12:00:00Z');
  if (d.getUTCDay() === 3 && hour < 12) return d;
  do { d.setUTCDate(d.getUTCDate() + 1); } while (d.getUTCDay() !== 3);
  return d;
};
const nice = d => d.toLocaleDateString('en-US', {timeZone: 'UTC', month: 'short', day: 'numeric'});
const PAY_TPL = "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#000000\" style=\"background:#000000;\"><tr><td align=\"center\" class=\"outer\" style=\"padding:28px 8px 40px 8px; mso-padding-alt:28px 12px 40px 12px;\"><!--[if mso]><table role=\"presentation\" width=\"1100\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" align=\"center\"><tr><td><![endif]--><table role=\"presentation\" class=\"container\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"width:100%; max-width:1100px;\"><tr><td style=\"padding:0 0 32px 0;\"><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#0b0c0e\" style=\"background:#0b0c0e; border:1px solid #232428; border-radius:16px;\"><tr><td class=\"px\" style=\"padding:16px 3% 16px 3%; mso-padding-alt:16px 24px 16px 24px;\"><table role=\"presentation\" align=\"left\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\"><tr><td valign=\"middle\" style=\"padding-right:14px;\"><a href=\"https://www.agcflow.com\" target=\"_blank\"><img src=\"https://christo2345.github.io/agc-website/email/agc-logo-spin-3d.gif\" width=\"47\" height=\"48\" alt=\"AGC\" style=\"display:block; width:47px; height:48px; border:0;\"></a></td></tr></table><table role=\"presentation\" align=\"right\" class=\"hide-m\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"margin-top:6px;\"><tr><td style=\"padding:9px 16px; border:1px solid #2e2f34; border-radius:999px; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif; font-size:13px; font-weight:800; letter-spacing:2px; color:#ffffff; text-transform:uppercase;\"><span style=\"color:#92C64B;\">&#9679;</span>&nbsp; Payment sent</td></tr></table></td></tr></table></td></tr><tr><td><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#0b0c0e\" style=\"background:#0b0c0e; border:1px solid #232428; border-radius:24px;\"><tr><td style=\"padding:0; font-size:0; line-height:0;\"><div style=\"overflow:hidden; max-height:none; max-height:max(0px, calc((100vw - 760px) * 9999));\"><img src=\"https://christo2345.github.io/agc-website/email/agc-hero-payment-sent.gif\" width=\"1098\" alt=\"Payment sent. It has left Ground Control.\" style=\"display:block; width:100%; max-width:1098px; height:auto; border:0; border-radius:23px 23px 0 0; font-family:Arial, Helvetica, sans-serif; font-size:22px; line-height:30px; font-weight:800; color:#ffffff;\"></div><!--[if !mso]><!--><div style=\"max-height:0; max-height:max(0px, calc((760px - 100vw) * 9999)); overflow:hidden; mso-hide:all;\"><img src=\"https://christo2345.github.io/agc-website/email/agc-hero-payment-sent-phone.gif\" width=\"780\" alt=\"Payment sent. It has left Ground Control.\" style=\"display:block; width:100%; height:auto; border:0; border-radius:23px 23px 0 0; font-family:Arial, Helvetica, sans-serif; font-size:22px; line-height:30px; font-weight:800; color:#ffffff;\"></div><!--<![endif]--></td></tr><tr><td class=\"px\" style=\"padding:40px 6% 0 6%; mso-padding-alt:40px 48px 0 48px;\">{{INTRO}}</td></tr><tr><td class=\"px\" style=\"padding:28px 6% 0 6%; mso-padding-alt:28px 48px 0 48px;\"><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#000000\" style=\"background:#000000; border:1px solid #2e2f34; border-radius:18px;\"><tr><td style=\"padding:22px 24px 24px 24px; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif;\"><p style=\"margin:0 0 10px 0; font-size:13px; font-weight:800; letter-spacing:2.5px; text-transform:uppercase; color:#92C64B;\">&#9679;&nbsp; {{MLABEL}}</p>{{MISSION}}{{DETAILS}}</td></tr></table></td></tr><tr><td class=\"px\" align=\"center\" style=\"padding:28px 6% 40px 6%; mso-padding-alt:28px 48px 40px 48px;\"><p style=\"margin:0; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif; font-size:17px; line-height:26px; color:#8a8a92;\">Reply to this email any time. It comes straight to AGC Accounting.</p></td></tr></table></td></tr><tr><td height=\"14\" style=\"height:14px; line-height:14px; font-size:0;\">&nbsp;</td></tr><tr><td><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#0b0c0e\" style=\"background:#0b0c0e; border:1px solid #232428; border-radius:24px;\"><tr><td class=\"px\" style=\"padding:40px 6% 40px 6%; mso-padding-alt:40px 48px 40px 48px;\"><h2 class=\"sec-h\" style=\"margin:0; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif; font-size:28px; line-height:34px; font-weight:800; letter-spacing:-0.8px; color:#ffffff;\">What happens next</h2>{{NEXT}}</td></tr></table></td></tr><tr><td height=\"14\" style=\"height:14px; line-height:14px; font-size:0;\">&nbsp;</td></tr><tr><td><table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#0b0c0e\" style=\"background:#0b0c0e; border:1px solid #232428; border-radius:24px;\"><tr><td class=\"px\" style=\"padding:40px 6% 42px 6%; mso-padding-alt:40px 48px 42px 48px;\"><h2 class=\"sec-h\" style=\"margin:0 0 14px 0; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif; font-size:28px; line-height:34px; font-weight:800; letter-spacing:-0.8px; color:#ffffff;\">Need to change your banking information?</h2><p class=\"p\" style=\"margin:0; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif; font-size:17px; line-height:26px; color:#c0c0c0;\">{{GCLINE}}</p></td></tr></table></td></tr><tr><td height=\"14\" style=\"height:14px; line-height:14px; font-size:0;\">&nbsp;</td></tr><tr><td align=\"center\" style=\"padding:26px 24px 0 24px;\"><a href=\"https://www.agcflow.com\" target=\"_blank\"><img src=\"https://christo2345.github.io/agc-website/email/agc-logo-spin-3d.gif\" width=\"44\" height=\"45\" alt=\"AGC\" style=\"display:block; width:44px; height:45px; border:0; margin:0 auto;\"></a></td></tr><tr><td align=\"center\" style=\"padding:14px 24px 0 24px; font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif;\"><p style=\"margin:0 0 6px 0; font-size:22px; line-height:28px; font-weight:800; letter-spacing:-0.6px; color:#ffffff;\">One Partner. <span style=\"color:#5e5e66;\">Every Location<span style=\"color:#92C64B;\">.</span></span></p><p class=\"fl\" style=\"margin:0 0 10px 0; font-size:15px; line-height:24px;\"><a href=\"https://www.agcflow.com\" target=\"_blank\" style=\"color:#c0c0c0; text-decoration:underline;\">agcflow.com</a></p><p class=\"fl\" style=\"margin:0 0 18px 0; font-size:13px; line-height:20px; color:#5e5e66;\">American Graphic Contractors LLC, 30 N Gould St Ste R, Sheridan, WY 82801, USA</p></td></tr></table><!--[if mso]></td></tr></table><![endif]--></td></tr></table>";
const PAY_CSS = '<style>@media screen and (max-width:820px){ .container{width:100% !important; max-width:100% !important;} .outer{padding:16px 0 28px 0 !important;} .px{padding-left:20px !important; padding-right:20px !important;}' +
  ' .hero-h{font-size:28px !important; line-height:34px !important; letter-spacing:-0.8px !important;} .sec-h{font-size:24px !important; line-height:30px !important;} .hide-m{display:none !important;}' +
  ' .pl{font-size:17px !important; line-height:26px !important;} .p{font-size:17px !important; line-height:26px !important;} .pj{font-size:22px !important; line-height:29px !important;} .fl{font-size:13px !important;}' +
  ' .efu-step-n{width:30px !important;} .efu-step-n td{width:30px !important; height:30px !important; font-size:14px !important;} .efu-step-g{width:12px !important;} }</style>';
function portalBox(url) {
  if (!/^https:\/\/www\.americangraphiccontractors\.com\/vendor-portal\?id=rec[A-Za-z0-9]{14}&code=[^&\s"'<>]+$/.test(S(url))) return '';
  const href = S(url).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  const FF = 'font-family: Arial, Helvetica, sans-serif;';
  return '<table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; max-width: 600px; margin: 0 auto;"><tr><td align="center" style="padding: 24px 0px 0px 0px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; max-width: 600px; border-collapse: separate;"><tr><td bgcolor="#000000" style="background-color: #000000; border: 1px solid #232428; border-radius: 22px; padding: 22px 18px 18px 18px; ' + FF + '">' +
    '<div style="' + FF + ' font-size: 19px; line-height: 23px; font-weight: bold; color: #ffffff;">Your AGC portal<span style="color: #92C64B;">.</span></div>' +
    '<div style="' + FF + ' font-size: 13px; line-height: 18px; color: #8a8a92; padding: 4px 0px 16px 0px;">Every detail of your AGC missions in one place.</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; table-layout: fixed;"><tr><td width="100%" valign="top" style="width: 100%; padding: 0px;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border-collapse: separate;"><tr><td align="center" bgcolor="#46484d" style="background-color: #46484d; background-image: linear-gradient(180deg, #5d5f65 0%, #46484d 46%, #35363a 100%); border: 1px solid #6b6d73; border-radius: 16px; padding: 18px 2px 16px 2px; ' + FF + '">' +
    '<a href="' + href + '" target="_blank" style="text-decoration: none;"><img src="https://christo2345.github.io/agc-website/email/agc-icon-portal.png" width="56" height="56" alt="" style="display: block; width: 56px; height: 56px; border: 0px; margin: 0px auto;"></a>' +
    '<a href="' + href + '" target="_blank" style="display: block; padding-top: 10px; ' + FF + ' font-size: 11px; line-height: 14px; font-weight: bold; letter-spacing: 0.5px; white-space: nowrap; color: #ffffff; text-decoration: none;">MY PORTAL</a>' +
    '</td></tr></table></td></tr></table>' +
    '<div style="' + FF + ' font-size: 12px; line-height: 16px; color: #5e5e66; text-align: center; padding-top: 14px;">Your private portal link. Please don\'t forward this email.</div>' +
    '</td></tr></table></td></tr></table>';
}
// Dec 29 2026 (desk 4.2, Chris on DESK RELAY reciz8F8O3YPfal2C): when the bill the partner asks about is already PAID in QuickBooks,
// also ONE branded reply DRAFT in the same thread from AGC Accounting (accounting@, sender "AGC Accounting"), through 🤖 ALFRED NOTES
// (🎨 BRANDED DRAFT AS PM, PM = Accounting): the router makes it with the accounting key, assigns Flavz and Chris, never sends.
// General wording: sent on <date> by EFT (Canada) / ACH (US) through Plooto, banks can take a few business days.
// Dec 29 2026 (desk 5.2 Barnaby, Chris's review, relay recT9TY8dRP512krp): header picture 'Payment sent' (wide + phone, no headline under it); never says payments
// are in AGC Flow (they are not); never asks the partner to write again about the same payment; the banking line sits under 'Need to change your banking information?'.
// Same approved template as 💸 PAYOUT CLEARED (black, green, MY PORTAL tile, standard footer). Same payment date that email showed.
const PF = {agc: 'fldun3cFC3XoZgKbq', title: 'fldX3JuLARQL4lEek', inst: 'fld2vCkGYGAFZg7vY', status: 'fldLpwJGWII49fUGk', bill: 'fldE6ine3jkuskmzt', vNum: 'fldR7U8IYl8UA4FNc', paidAt: 'fldvkrIUdXG1JKJXT', datePaid: 'fldfJE2QpTFGRmLpo'};
const IFX = {company: 'fld1tWSQG0N6eUkAy', first: 'fldy6FqMqAnbn3aAY', country: 'fld84xLhorQohiqdP', portal: 'fldCruLA8P1U5UVyj'};
const NFX = {pm: 'flda76W34JXuZU57T', to: 'fldPpn54g19JfTAER', reply: 'flda4r4UKuZEv0g7H'};
const esc = v => S(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const money = (n, cur) => '$' + Number(n).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + (cur ? ' ' + cur : '');
const paidBill = b => { const m = S(b).match(/^(.*?) · ref (.+?) · ([A-Z][a-z]{2} \d{1,2}, \d{4}) · \$([\d,]+\.\d{2}) (CAD|USD) · PAID\b/);
  return m && !/\b(OPEN|OVERDUE|PARTIAL|PART PAID|PAST DUE)\b/i.test(b) ? {ref: S(m[2]), amount: Number(m[4].replace(/,/g, '')), cur: m[5]} : null; };
async function paidReply(n) {
  const P = base.getTable('tblziZ2NmNH2m3HfJ');
  const q = await P.selectRecordsAsync({fields: Object.values(PF)});
  const pr = q.records.find(r => S(r.getCellValueAsString(PF.agc)) === n);
  if (!pr) return {skip: 'project AGC ' + n + ' not found'};
  const b = paidBill(S(pr.getCellValueAsString(PF.bill)).split('\n')[0]);
  if (!b) return {skip: 'bill on AGC ' + n + ' is not PAID'};
  // the payment date: the same one the Payment sent email used (when the bill turned paid), else DATE PAID
  let when = null;
  if (/INVOICE PAID/.test(pr.getCellValueAsString(PF.status)) && pr.getCellValue(PF.paidAt)) when = new Date(pr.getCellValue(PF.paidAt));
  else if (pr.getCellValue(PF.datePaid)) when = new Date(pr.getCellValue(PF.datePaid) + 'T18:00:00Z');
  if (!when || isNaN(when)) return {skip: 'no payment date on AGC ' + n};
  const day = when.toLocaleDateString('en-US', {timeZone: 'America/Edmonton', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'});
  const il = (pr.getCellValue(PF.inst) || [])[0];
  const ir = il ? await base.getTable('tblMBJZ7INhXhjDAC').selectRecordAsync(il.id, {fields: Object.values(IFX)}) : null;
  const company = ir ? S(ir.getCellValueAsString(IFX.company)).split(' - ')[0].trim() : S(c.partner);
  const first = (ir ? S(ir.getCellValueAsString(IFX.first)).split(/\s+/)[0] : '') || S(c.fromName).split(/\s+/)[0] || company;
  const us = ir ? /USA|UNITED STATES/i.test(ir.getCellValueAsString(IFX.country)) : false;
  const method = us ? 'ACH' : 'EFT';
  let portal = ir ? S(ir.getCellValueAsString(IFX.portal)).replace(/\\/g, '') : '';
  const title = S(pr.getCellValueAsString(PF.title)).replace(/^\s*\d{4,6}[A-Z]?\s*\/\s*/, '').replace(/\s*[—–]\s*/g, ', ');
  const p = t => '<p class="p" style="margin:0 0 18px 0; font-family:\'Wix Madefor Display\', Arial, Helvetica, sans-serif; font-size:17px; line-height:26px; color:#c0c0c0;">' + t + '</p>';
  const W = s => '<span style="color:#ffffff; font-weight:800;">' + s + '</span>';
  const G = s => '<span style="color:#92C64B; font-weight:800;">' + s + '</span>';
  const FF = "font-family:'Wix Madefor Display', Arial, Helvetica, sans-serif;";
  const intro = p('Hi ' + esc(first) + ', your payment of ' + W(money(b.amount, b.cur)) + ' for AGC ' + esc(n) + ' went out by ' + method + ' through Plooto on ' + G(esc(day)) + '.').replace('margin:0 0 18px 0', 'margin:0');
  const mission = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:4px 0 14px 0; border-bottom:1px solid #232428; ' + FF + '">' +
    '<p style="margin:0; font-size:15px; line-height:20px; font-weight:800; letter-spacing:1px; color:#92C64B;">AGC ' + esc(n) + '</p>' +
    '<p class="pj" style="margin:2px 0 0 0; font-size:20px; line-height:27px; font-weight:800; color:#ffffff;">' + esc(title) + '</p>' +
    '<p style="margin:4px 0 0 0; font-size:15px; line-height:22px; color:#8a8a92;">Your invoice #' + esc(b.ref) + '</p></td></tr></table>';
  const line = (k, v) => '<tr><td valign="top" style="padding:12px 12px 0 0; ' + FF + ' font-size:15px; line-height:22px; color:#8a8a92; white-space:nowrap;">' + k + '</td><td valign="top" align="right" style="padding:12px 0 0 0; ' + FF + ' font-size:16px; line-height:22px; font-weight:800; color:#ffffff;">' + v + '</td></tr>';
  const details = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:6px;">' +
    line('Amount', money(b.amount, b.cur)) + line('Payment date', G(esc(day))) + line('Paid by', method + ' through Plooto') + line('Reference', 'Invoice #' + esc(b.ref)) + '</table>';
  const next = p('Banks can take a few business days to show a deposit in your account, so it may still be on its way to you.').replace('margin:0 0 18px 0', 'margin:14px 0 0 0') +
    (portal ? '<div style="text-align:center;">' + portalBox(portal) + '</div>' : '');
  const gc = 'For your security, banking changes are only ever made in AGC Flow, never by email.</p><p class="p" style="margin:22px 0 0 0; font-family:\'Wix Madefor Display\', Arial, Helvetica, sans-serif; font-size:17px; line-height:26px; color:#c0c0c0;">' + W('AGC Accounting') + '<br>Ground Control, American Graphic Contractors';
  let html = PAY_TPL.split('{{INTRO}}').join(intro).split('{{MLABEL}}').join('Payment details')
    .split('{{MISSION}}').join(mission).split('{{DETAILS}}').join(details).split('{{NEXT}}').join(next).split('{{GCLINE}}').join(gc)
    .split('Reply to this email any time. It comes straight to AGC Accounting.').join('Paid on our side. Here is everything you need to match it.');
  html = PAY_CSS + html;
  if (/\{\{[A-Z_]+\}\}|[—–]/.test(html)) return {skip: 'writing check failed'};
  return {html, day, method, amount: money(b.amount, b.cur), portal: !!portal};
}
async function main() {
  let v = c.verdict; if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { v = {}; } }
  v = v || {};
  if (S(v.asking_about_payment).toUpperCase() !== 'YES') return '⏭️ not asking about their own payment' + (S(v.reason) ? ' (' + S(v.reason) + ')' : '');
  const mid8 = S(c.messageId).slice(0, 8);
  const lines = S(c.projects).split('\n').map(S).filter(Boolean);
  const n = (S(v.agc_number).match(/\d{5}/) || [''])[0] || ((lines[0] || '').match(/AGC (\d{5})/) || ['', ''])[1];
  if (n && HANDS_OFF.has(n)) return '⏭️ hands-off project ' + n;
  const line = lines.find(l => n && l.startsWith('AGC ' + n + ' |')) || '';
  const bill = (line.match(/🧾 QBO BILL: (.*)$/) || ['', ''])[1];
  const hasBill = bill && !/^no bill/i.test(bill);
  // Dec 22 root fix (relay recTtKdh1MSr2RWVh): which record it is, and EVERY open bill of the partner ("the last invoice" may be another job)
  const match = S((lines.find(l => l.startsWith('PARTNER MATCH: ')) || '').slice(15));
  const unclear = /^UNCLEAR/.test(match);
  const opens = lines.filter(l => l.startsWith('OPEN AGC ')).map(l => l.slice(5));
  const openShort = opens.map(l => { const p = l.split(' | '); return p[0] + ' (' + S(p[2]).replace(/^🧾 QBO BILL: /, '') + (p[3] ? ', ' + p[3] : '') + ')'; });
  const billLine = (hasBill ? 'Bill on ' + 'AGC ' + n + ': ' + bill : (n ? 'No bill on AGC ' + n + ' yet.' : 'No AGC # in the email.')) +
    (openShort.length ? '\nOpen bills of this partner: ' + openShort.join('; ') : (hasBill ? '' : '\nNo open bill on any of their projects. If they sent an invoice, enter it in QuickBooks so it can go on the pay run.'));
  const quote = NODASH(S(v.quote).replace(/"/g, "'")).slice(0, 160);
  const partner = S(c.partner) || S(c.fromName) || S(c.fromEmail);
  const job = n ? 'AGC ' + n : 'a job (AGC # not stated)';
  const link = 'https://mail.missiveapp.com/#inbox/conversations/' + S(c.conversationId);
  // never twice for the same email
  const nq = await N.selectRecordsAsync({fields: [NF.subject]});
  if (nq.records.some(r => S(r.getCellValueAsString(NF.subject)).includes('[' + mid8 + ']'))) return '⏭️ this email already has a squeaky wheel note';
  const note = NODASH('🛞 **SQUEAKY WHEEL** · ' + partner + ' asked about their payment for ' + job + '.' +
    (unclear ? '\n⚠️ ' + match.replace(/^UNCLEAR, this/, 'This') + ' and I could not tell which one this is. Please check before paying.' : '') +
    (quote ? '\nTheir words: "' + quote + '"' : '') +
    '\n' + billLine +
    '\nOn the Squeaky wheels list for the weekly financial report so it is not missed on the Wednesday pay run (' + nice(payDay()) + ').');
  const step = NODASH(partner + ' · ' + job + ' · ' + (hasBill ? bill : openShort.length ? 'open: ' + openShort.join('; ') : 'no open bill found') + (unclear ? ' · RECORD UNCLEAR' : '') + ' · asked ' + S(c.whenLabel) + (quote ? ' ("' + quote + '")' : '') + ' · ' + link + ' · ' + ((hasBill && /OPEN|OVERDUE|PARTIAL/i.test(bill)) || openShort.length ? "DO NOT MISS ON THIS WEEK'S PAY RUN" : hasBill ? 'check the bill status' : 'enter the bill first'));
  if (DRY) { let pv = ''; if (n && hasBill && /· PAID\b/.test(bill)) { try { const pr = await paidReply(n); pv = pr.html ? '\nand a branded reply draft from AGC Accounting (paid ' + pr.day + ', ' + pr.amount + ' by ' + pr.method + ', portal tile ' + (pr.portal ? 'yes' : 'no') + ')' : '\nno reply draft: ' + pr.skip; } catch (e) { pv = '\nreply draft error: ' + e; } }
    return '👀 PREVIEW: would post in ' + link + ':\n' + note + '\nand log: ' + step + pv; }
  await N.createRecordAsync({[NF.subject]: ('🛞 SQUEAKY WHEEL · ' + job + ' · ' + partner).slice(0, 200) + ' [' + mid8 + ']', [NF.conv]: S(c.conversationId), [NF.tag]: [{name: 'Flavz'}],
    [NF.from]: {name: '🤵 ALFRED PRIME'}, [NF.note]: note, [NF.status]: {name: '⏳ QUEUED'}});
  await AL.createRecordAsync({fldak2xHg0HHBVipr: '🛞 SQUEAKY WHEEL · ' + S(c.emailDate) + ' · ' + partner + ' · ' + job, fldHOYVSFY8l4NIUo: now.toISOString(),
    fldFcoexjvKBJTGfa: {name: 'SQUEAKY WHEELS'}, fld1WIgOD457kyaAS: {name: '✅ OK'}, fldUTXizaqaP62Dly: step.slice(0, 4000),
    fldmTfoStG7Psvw2A: 'Instant check on the Missive webhook (⛅ DATE WATCH automation). Note queued in the thread for Flavz. Message ' + mid8 + '.'});
  // the PAID case: one branded reply draft from AGC Accounting in the same thread (made by the ALFRED NOTES router, never sent)
  let draftMsg = '';
  if (n && hasBill && !unclear && /· PAID\b/.test(bill) && !/\b(OPEN|OVERDUE|PARTIAL|PART PAID|PAST DUE)\b/i.test(bill) && /@/.test(S(c.fromEmail))) {
    let pr = null; try { pr = await paidReply(n); } catch (e) { pr = {skip: S(e && e.message || e)}; }
    if (pr && pr.html) {
      await N.createRecordAsync({[NF.conv]: S(c.conversationId), [NF.tag]: [{name: 'Flavz'}, {name: 'Chris'}], [NF.from]: {name: '🤵 ALFRED PRIME'}, [NF.note]: pr.html,
        [NFX.pm]: {name: 'Accounting'}, [NFX.to]: S(c.fromEmail).toLowerCase(), [NFX.reply]: S(c.messageId), [NF.status]: {name: '🎨 BRANDED DRAFT AS PM'}});
      draftMsg = ' · branded reply draft queued (paid ' + pr.day + ', ' + pr.amount + ' by ' + pr.method + ')';
    } else draftMsg = ' · no reply draft (' + S(pr && pr.skip) + ')';
  }
  return '✅ squeaky wheel: ' + partner + ' · ' + job + ' · note queued, logged' + draftMsg;
}
let status;
try { status = await main(); } catch (e) { status = '❌ ' + S(e && e.message || e); }
console.log(status);
output.set('status', status.slice(0, 5000));
