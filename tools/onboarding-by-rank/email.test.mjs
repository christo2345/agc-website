// node email.test.mjs patched-script.js out_dir : the real branding code of the agent + the rank panel, made-up partner, nothing leaves this machine
import fs from 'fs'; const s = fs.readFileSync(process.argv[2], 'utf8'), out = process.argv[3], L = s.split('\n');
const a = L.findIndex(l => l.startsWith('const __PMT =')), b = L.findIndex(l => l.startsWith('async function onboardingFollowUp()')); const block = L.slice(a, b).join('\n');
const REC = 'rec0000000000TEST'; const base = {getTable: () => ({selectRecordsAsync: async () => ({records: [], getRecord: () => null}), selectRecordAsync: async () => null})};
let sent = null; const real = globalThis.fetch; globalThis.fetch = async (u, o) => { sent = JSON.parse(o.body).drafts; return {ok: true, json: async () => ({})}; };
const AF = Object.getPrototypeOf(async () => {}).constructor;
const RK = await new AF('base', 'input', 'PM_TITLE', 'console', block + '\nreturn __RK;')(base, {config: () => ({}), secret: () => ''}, {client: '', partner: ''}, {log: m => /skipped|error/i.test(m) && console.log(m)});
const rows = [{score: 0, parts: [0, 0, 0, 0, 0], ids: ['new']}, {score: 47, parts: [0, 5, 5, 5, 0], ids: ['pilot']}, {score: 86, parts: [5, 5, 5, 5, 0], ids: ['captain']}];
const T = {tax: '- US tax form: Form W-8BEN-E (company) or W-8BEN (individual) || Open Tax Forms, pick the form that fits your business and complete it there.', bank: '- Banking: your EFT enrollment || Open Banking and enter your bank details so we can pay you by EFT.', ins: '- Certificate of insurance naming American Graphic Contractors LLC as ADDITIONAL INSURED || Ask your insurance broker for it, then open Insurance, upload it and enter the expiry date.', agr: '- Signed AGC partner agreement || Open Contract, type your name and sign the agreement online.', basic: '- Basic info || Open Basic Info and fill in every part.'};
let bad = 0; const ok = (n, v) => { if (!v) bad++; console.log(v ? 'PASS' : 'FAIL', n); };
for (const [id, asked, existing] of [['new', ['tax', 'bank', 'ins', 'agr'], false], ['pilot', ['tax', 'ins'], true], ['captain', ['ins'], true], ['off', ['ins'], true]]) {
  const v = id === 'off' ? null : RK.view(rows, id, asked, []), open = v ? v.open : asked; globalThis.P1_ONB = {existing, n: open.length};
  globalThis.P1_RANK = v ? {html: p => RK.panel(v, p), ask: RK.ST[v.open[0]].ask + ' in <span style="white-space:nowrap;">MY PORTAL</span>'} : null;
  const body = '<div>Hi Test,</div><div><br></div><div>' + (v ? RK.opening(open.length) : 'Your AGC onboarding is almost done.') + ' Log into MY PORTAL and open My Profile to finish ' + (open.length > 1 ? 'these steps' : 'this step') + ':</div><div><br></div>' + open.map(k => '<div>' + T[k] + '</div>').join('');
  await globalThis.fetch('https://public.missiveapp.com/v1/drafts', {method: 'POST', body: JSON.stringify({drafts: {subject: 'Finish your AGC onboarding', body, to_fields: [{address: 'x@example.com'}], from_field: {address: 'accounting@americangraphiccontractors.com'}, send: false}})});
  const h = sent.body; fs.writeFileSync(out + '/' + id + '.html', h); ok(id + ': branded', /<html/i.test(h) && h.includes('Your AGC Flow<')); ok(id + ': panel ' + (v ? 'once' : 'absent'), (h.match(/id="rk"/g) || []).length === (v ? 1 : 0)); if (v) ok(id + ': next step', h.includes(RK.ST[v.open[0]].ask)); ok(id + ': Canada never sees W-9 or ACH', !/W-9|\bACH\b/.test(h));
}
process.exit(bad ? 1 : 0);
