// DESK P3 one-off (Dec 27 2026, Chris's yes on relay recMzVt2MOaFygCGU): send 9 partners' certificates to the 🛡️ INSURANCE READER.
// Their COI files were never read by the reader (no '🔎 COI read' line, no read marks). The reader starts when 'Insurance Document PDF' changes,
// so each file is put back as a fresh copy of itself (same file, same name, same order). Nothing else changes. No email is sent.
const I = base.getTable('tblMBJZ7INhXhjDAC'), FLD = 'fldNTqtWxhTl5a4bX', READ = 'fldM0RJaRAUwTPa7W', CHK = 'fldC2J46HJGu6SoGD';
const IDS = ['recGQI4a60MSCVlsI', 'recIduEiQWl9wCe61', 'recJFnFHQ23PcD3V2', 'recQJ1VtYz80wnTDq', 'recZ1PL04E2R9cEEN', 'reciZdUaOEP8rSBlT', 'recksgOpWKyahd4AW', 'recw1YxnJnC4xS9Hb', 'recz7WAkaNK9lQ9V7'];
const q = await I.selectRecordsAsync({fields: [FLD, READ, CHK, 'fld1tWSQG0N6eUkAy'], recordIds: IDS});
const out = [];
for (const r of q.records) {
  const files = r.getCellValue(FLD) || [], marks = String(r.getCellValue(READ) || ''), chk = String(r.getCellValue(CHK) || '');
  const co = r.getCellValueAsString('fld1tWSQG0N6eUkAy');
  if (!files.length) { out.push('⏭️ ' + co + ': no file'); continue; }
  if (marks.trim() || /🔎 COI read/.test(chk)) { out.push('⏭️ ' + co + ': already read by the reader, left alone'); continue; }
  await I.updateRecordAsync(r.id, {[FLD]: files.map(f => ({url: f.url, filename: f.filename}))});
  out.push('📨 ' + co + ': ' + files.length + ' file(s) sent to the reader');
}
const res = out.join('\n'); console.log(res); output.set('status', res);
