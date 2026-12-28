// ===================== 🤝 TAX FORM CHECK - step 3: save what the AI read =====================
// For each partner read in step 1: 🤝 TAX FORM (W-9 / W-8BEN / W-8BEN-E / ...), 🤝 TAX FORM SIGNED, 🤝 TAX FORM VALID UNTIL
// (W-8BEN / W-8BEN-E: Dec 31 of the 3rd calendar year after signing; W-9: no end date) and one line in 🤝 TAX FORM CHECKED
// (the file ids read + the result, so each file is read once) and in 🤝 ONBOARDING LOG (append only).
// The right form: US partner -> W-9. Canadian (or other non-US) partner -> W-8BEN (individual / sole proprietor) or W-8BEN-E (company).
// Never stores the tax number, never ticks the old W9 / W8 checkboxes, never emails anyone. dryRun = yes -> changes NOTHING.
const c = input.config();
const S = v => (v == null ? '' : String(v)).trim();
const DRY = S(c.dryRun) === 'yes';
const I = base.getTable('tblMBJZ7INhXhjDAC');
const IF = {country: 'fld84xLhorQohiqdP', form: 'fldKPWUWwRlr5ZkPb', signed: 'fldsBaTiv4gErj1lV', valid: 'fldt7dHXfmeaq5U1l', checked: 'fldUqLitN4s8iXMZs', log: 'fldgcvoEY4jGCTuzY'};
const FORMS = ['W-9', 'W-8BEN', 'W-8BEN-E', 'OTHER W-8', 'NOT A TAX FORM', 'UNREADABLE'];
const tz = 'America/Edmonton';
const today = (() => { try { return new Date().toLocaleDateString('en-CA', {timeZone: tz}); } catch (e) { return new Date().toISOString().slice(0, 10); } })();
let stamp; try { stamp = new Date().toLocaleDateString('en-US', {timeZone: tz, month: 'short', day: 'numeric', year: 'numeric'}); } catch (e) { stamp = today; }
const parseJ = (v, d) => { try { return typeof v === 'string' ? JSON.parse(v) : (v == null ? d : v); } catch (e) { return d; } };
const normDate = v => {
  const s = S(v); let m;
  if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0');
  if ((m = s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/))) return m[3] + '-' + m[1].padStart(2, '0') + '-' + m[2].padStart(2, '0');
  const d = new Date(s); return isNaN(d) ? '' : d.toISOString().slice(0, 10);
};
const normForm = v => { const s = S(v).toUpperCase().replace(/\s+/g, ''); if (s === 'W-9' || s === 'W9') return 'W-9'; if (/W-?8BEN-?E/.test(s)) return 'W-8BEN-E'; if (/W-?8BEN$/.test(s)) return 'W-8BEN';
  if (/W-?8/.test(s)) return 'OTHER W-8'; if (/UNREAD/.test(s)) return 'UNREADABLE'; return 'NOT A TAX FORM'; };

async function main() {
  const forms = parseJ(c.forms, []);
  const results = parseJ(c.results, []) || [];
  if (!forms.length) return '⏭️ nothing read';
  const ids = forms.map(f => f.id);
  const q = await I.selectRecordsAsync({fields: Object.values(IF), recordIds: ids});
  const byId = new Map(q.records.map(r => [r.id, r]));
  const out = [], writes = [];
  for (const f of forms) {
    const r = byId.get(f.id); if (!r) { out.push('🔸 ' + f.company + ': record not found'); continue; }
    const a = results.find(x => Number(x && x.index) === f.i) || null;
    const readable = (f.files || []).some(x => /^(text|scan)(-retry)?$/.test(S(x.how).split(' ')[0]));
    // Dec 28 (Archibald, relay recDj5nUHIQQow0q8): up to 2 retries; the line ends with [retry 1] / [retry 2]; after retry 2 still unreadable = flagged
    const attempt = Math.max(0, ...(f.files || []).map(x => Number(x.retry) || (/-retry/.test(S(x.how)) ? 1 : 0)));
    let form = !readable ? 'UNREADABLE' : (a ? normForm(a.form) : 'UNREADABLE');
    const country = S(f.country).toUpperCase() || S(a && a.country).toUpperCase();
    const isUS = /USA|UNITED STATES|^US$/.test(country);
    let signed = a ? normDate(a.sign_date) : '';
    if (signed && (signed > today || signed < '2000-01-01')) signed = '';
    // Dec 9 (GBL Sign Service): a signature year equal to a year printed in the form revision line (e.g. '(Rev. 10-2021)') is not trusted:
    // the date may have been read from the revision line. No dates are saved and accounting checks the date by eye (no 'expired' email).
    const readSigned = signed;
    const revHit = !!signed && (f.revYears || []).map(String).includes(signed.slice(0, 4));
    if (revHit) signed = '';
    const isW8 = form === 'W-8BEN' || form === 'W-8BEN-E';
    const valid = isW8 && signed ? (Number(signed.slice(0, 4)) + 3) + '-12-31' : '';
    const issues = [];
    if (form === 'UNREADABLE') issues.push('the file is unreadable' + (readable ? ' for the AI' : '') + (attempt >= 2 ? ' after 2 retries (stronger prompt, then read as a picture): accounting, ask the partner to upload the form again in the portal as a PDF' : attempt ? ' (retry ' + attempt + ' of 2, the next run tries again)' : ' (it is retried on the next run)'));
    else if (form === 'NOT A TAX FORM') issues.push('the file in US TAX FORMS is not a W-9 / W-8 form');
    else if (form === 'OTHER W-8') issues.push('this is a W-8 form other than W-8BEN / W-8BEN-E (W-8ECI / W-8IMY...): accounting to check');
    else if (isUS && isW8) issues.push('US partner sent a ' + form + ': a US partner needs a W-9');
    else if (!isUS && country && form === 'W-9') issues.push(country + ' partner sent a W-9: a non-US partner needs a W-8BEN (individual / sole proprietor) or W-8BEN-E (company)');
    if (form === 'W-8BEN' && /corporation|partnership|llc|company|entity|trust/i.test(S(a && a.entity_type))) issues.push('the form shows a company: a company uses the W-8BEN-E, not the W-8BEN');
    if (form === 'W-8BEN-E' && /^individual|sole/i.test(S(a && a.entity_type))) issues.push('individual / sole proprietor on a W-8BEN-E (usually the W-8BEN): accounting to check');
    if (FORMS.slice(0, 3).includes(form) && !signed) issues.push(revHit ? 'the signature date read as ' + readSigned + ' has the same year as the printed form revision (Rev. ' + readSigned.slice(0, 4) + '), so it may have been read from the revision line: accounting to check the date by eye' : (f.files || []).some(x => /PAGE 1 ONLY/.test(S(x.how))) ? 'only page 1 was sent, the signed last page is missing: ask the partner for the full signed form' : S(a && a.signed) === 'no' ? 'the form is NOT signed' : 'no signature date found on the form'); // Dec 22 (P2, relay recaIUvWtwVvFuAEq): step 1 marks a photo of page 1 only
    if (valid && valid < today) issues.push('the ' + form + ' signed ' + signed + ' EXPIRED on ' + valid + ' (a new one is needed)');
    if (a && S(a.name_matches) === 'no') issues.push('the name on the form (' + S(a.name_on_form).slice(0, 60) + ') does not match ' + f.company);
    if (a && S(a.tin_present) === 'no' && FORMS.slice(0, 3).includes(form)) issues.push('no tax number on the form');
    const ok = !issues.length && FORMS.slice(0, 3).includes(form);
    const res = ok ? '✅ ' + form + ' signed ' + signed + (valid ? ', valid until ' + valid : ' (W-9: no end date)') : '⚠️ ' + form + ': ' + issues.join('; ');
    const fileIds = (f.files || []).map(x => x.id).filter(Boolean).join(' ');
    const line = stamp + ' · ' + fileIds + ' · ' + res + (attempt ? ' [retry ' + attempt + ']' : '');
    const prevC = S(r.getCellValueAsString(IF.checked)), prevL = S(r.getCellValueAsString(IF.log));
    const upd = {[IF.form]: {name: form}, [IF.signed]: signed || null, [IF.valid]: valid || null,
      [IF.checked]: (prevC ? prevC + '\n' : '') + line,
      [IF.log]: (prevL ? prevL + '\n' : '') + '🧾 ' + stamp + ' TAX FORM CHECK: ' + res + ((f.files || []).length ? ' [' + (f.files || []).map(x => x.filename).join(', ').slice(0, 150) + ']' : '') + (a && S(a.issues) ? ' · AI note: ' + S(a.issues).slice(0, 200) : '')};
    writes.push({id: r.id, fields: upd});
    out.push((ok ? '✅ ' : '🔸 ') + f.company.slice(0, 40) + ': ' + res.replace(/^(✅|⚠️) /, '') + (attempt ? ' [retry ' + attempt + ']' : '') + (form === 'UNREADABLE' && attempt >= 2 ? ' ⚠️ STILL UNREADABLE AFTER 2 RETRIES, accounting to ask for a new file' : ''));
  }
  if (!DRY) for (let i = 0; i < writes.length; i += 50) await I.updateRecordsAsync(writes.slice(i, i + 50));
  return (DRY ? '🧪 TEST / PREVIEW (nothing changed): ' : '') + out.length + ' partner(s) checked\n' + out.join('\n');
}

let status;
try { status = await main(); } catch (e) { console.log('main error: ' + (e && e.stack || e)); status = '❌ ' + S(e && e.message || e); }
console.log(status);
output.set('status', status);
output.set('summary', status.split('\n').slice(0, 6).join(' | ').slice(0, 900));

