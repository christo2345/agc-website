// AGC one-form tax system: fills the official IRS PDFs and signs them (P1, Dec 27 2026). Runs in the browser too (pdf-lib).
// Values are drawn into each field's box on the official page, then the form fields are removed, so the PDF looks the same
// in every viewer and can't be edited afterwards. Tax numbers go only into the PDF; nothing is logged or returned.
const { PDFDocument, StandardFonts, rgb, PDFName } = window.PDFLib;
const mdY = (d) => { const x = d ? new Date(d) : new Date(); return String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0') + '-' + x.getFullYear(); };
const digits = (s) => String(s || '').replace(/\D/g, '');
const INK = rgb(0, 0, 0);

async function filler(bytes) {
  const pdf = await PDFDocument.load(bytes); const form = pdf.getForm();
  const font = await pdf.embedFont(StandardFonts.Helvetica), ital = await pdf.embedFont(StandardFonts.TimesRomanItalic);
  const pages = pdf.getPages();
  const pageOf = (w) => { const ref = w.P(); const i = pages.findIndex((p) => p.ref === ref); return pages[i >= 0 ? i : 0]; };
  const widget = (name, k = 0) => { const f = form.getField(name); return f.acroField.getWidgets()[k]; };
  const api = {
    text(name, v, opt = {}) { if (v == null || v === '') return; const w = widget(name); const r = w.getRectangle(); const pg = pageOf(w);
      const lines = String(v).split('\n'); let size = opt.size || Math.min(10, (r.height - 2) / lines.length + 1);
      while (size > 5 && Math.max(...lines.map((l) => font.widthOfTextAtSize(l, size))) > r.width - 4) size -= 0.5;
      lines.forEach((l, i) => pg.drawText(l, { x: r.x + 2, y: r.y + r.height - (i + 1) * size - (lines.length === 1 ? (r.height - size) / 2 - 1 : 0), size, font, color: INK })); },
    check(name, k = 0) { const w = widget(name, k); const r = w.getRectangle(); pageOf(w).drawText('X', { x: r.x + 1, y: r.y + 1, size: r.height - 1, font, color: INK }); },
    sign(name, sig, fallbackPage, rect) { const r = name ? widget(name).getRectangle() : rect; const pg = name ? pageOf(widget(name)) : fallbackPage;
      if (sig && sig.png) return pdf.embedPng(sig.png).then((img) => { const s = Math.min((r.width - 4) / img.width, (r.height + 6) / img.height); pg.drawImage(img, { x: r.x + 2, y: r.y - 2, width: img.width * s, height: img.height * s }); });
      pg.drawText(String(sig && sig.typed || ''), { x: r.x + 3, y: r.y + 2, size: Math.min(15, r.height + 2), font: ital, color: rgb(0.05, 0.1, 0.35) }); },
    comb(name, v, cells) { if (!v) return; const w = widget(name); const r = w.getRectangle(); const pg = pageOf(w); const cw = r.width / cells; const size = Math.min(10, r.height - 3);
      String(v).split('').forEach((ch, i) => pg.drawText(ch, { x: r.x + i * cw + (cw - font.widthOfTextAtSize(ch, size)) / 2, y: r.y + (r.height - size) / 2 + 1, size, font, color: INK })); },
    async done() {   // drop the fillable layer: widgets off every page, AcroForm gone
      for (const pg of pages) { const annots = pg.node.Annots(); if (!annots) continue; const keep = annots.asArray().filter((a) => { const d = pdf.context.lookup(a); return !(d && d.get(PDFName.of('Subtype')) === PDFName.of('Widget')); });
        if (keep.length) pg.node.set(PDFName.of('Annots'), pdf.context.obj(keep)); else pg.node.delete(PDFName.of('Annots')); }
      pdf.catalog.delete(PDFName.of('AcroForm'));
      return pdf.save({ updateFieldAppearances: false }); },
    pages, pdf };
  return api;
}
const REQUESTER = 'American Graphic Contractors LLC\n30 N Gould St, Ste R, Sheridan, WY 82801';

// W-9 (Rev. March 2024). d: {name, business, cls: individual|ccorp|scorp|partnership|trust|llc, llcCode, address, city, ssn | ein, sig, date}
export async function fillW9(bytes, d) {
  const F = await filler(bytes); const P = 'topmostSubform[0].Page1[0].';
  F.text(P + 'f1_01[0]', d.name); F.text(P + 'f1_02[0]', d.business);
  const box = { individual: 0, ccorp: 1, scorp: 2, partnership: 3, trust: 4, llc: 5 }[d.cls]; if (box == null) throw new Error('W-9: tax classification missing');
  F.check(P + 'Boxes3a-b_ReadOrder[0].c1_1[' + box + ']');
  if (d.cls === 'llc') F.text(P + 'Boxes3a-b_ReadOrder[0].f1_03[0]', d.llcCode);
  F.text(P + 'Address_ReadOrder[0].f1_07[0]', d.address); F.text(P + 'Address_ReadOrder[0].f1_08[0]', d.city);
  F.text(P + 'f1_09[0]', REQUESTER, { size: 7 });
  const s = digits(d.ssn), e = digits(d.ein);
  if (s.length === 9) { F.comb(P + 'f1_11[0]', s.slice(0, 3), 3); F.comb(P + 'f1_12[0]', s.slice(3, 5), 2); F.comb(P + 'f1_13[0]', s.slice(5), 4); }
  else if (e.length === 9) { F.comb(P + 'f1_14[0]', e.slice(0, 2), 2); F.comb(P + 'f1_15[0]', e.slice(2), 7); }
  else throw new Error('W-9: a 9 digit SSN or EIN is needed');
  const pg = F.pages[0]; await F.sign(null, d.sig, pg, { x: 150, y: 194, width: 220, height: 13 });
  pg.drawText(mdY(d.date), { x: 410, y: 196, size: 10, font: await F.pdf.embedFont(StandardFonts.Helvetica) });
  return F.done();
}

// W-8BEN (Rev. October 2021), individuals and sole proprietors.
// d: {name, country, address, city, residence, mailAddress, mailCity, mailCountry, usTin, foreignTin, dob (MM-DD-YYYY), sig, printName, date}
export async function fillW8BEN(bytes, d) {
  // Dec 28 (Humphrey, relay reccAClAefSTf4t0r): nothing is filled in without the partner's own answer.
  // Line 2 = the citizenship they picked (a US citizen never gets a W-8BEN), line 9 only when they said they live in Canada for tax.
  const cit = String(d.citizenship || '').trim();
  if (!cit) throw new Error('W-8BEN: country of citizenship missing');
  if (/^(united states|usa?|u\.s\.a?\.?)$/i.test(cit)) throw new Error('W-8BEN: a US citizen uses the W-9');
  if (d.treatyResident !== true) throw new Error('W-8BEN: line 9 needs a Canadian tax resident');
  const F = await filler(bytes); const P = 'topmostSubform[0].Page1[0].';
  F.text(P + 'f_1[0]', d.name); F.text(P + 'f_2[0]', cit);
  F.text(P + 'f_3[0]', d.address); F.text(P + 'f_4[0]', d.city); F.text(P + 'f_5[0]', 'Canada');
  if (d.mailAddress) { F.text(P + 'f_6[0]', d.mailAddress); F.text(P + 'f_7[0]', d.mailCity); F.text(P + 'f_8[0]', d.mailCountry || 'Canada'); }
  F.text(P + 'f_9[0]', d.usTin); F.text(P + 'f_10[0]', d.foreignTin); F.text(P + 'f_12[0]', d.dob);
  F.text(P + 'f_13[0]', 'Canada');   // line 9: treaty residence, only after the partner said yes
  F.check(P + 'c1_02[0]');   // capacity to sign
  await F.sign(P + 'f_20[0]', d.sig); F.text(P + 'Date[0]', mdY(d.date)); F.text(P + 'f_21[0]', d.printName || d.name);
  return F.done();
}

// W-8BEN-E (Rev. October 2021), Canadian companies: Corporation (line 4) and Active NFFE (line 5, Part XXV line 39).
// d: {name, country (incorporation), address, city, residence, mailAddress, mailCity, mailCountry, usTin, foreignTin, sig, printName, date}
export async function fillW8BENE(bytes, d) {
  // Dec 28: Corporation and Active NFFE are ticked only when the partner answered yes to both questions; anything else stops here.
  if (d.corporation !== true) throw new Error('W-8BEN-E: only a corporation can finish this form here');
  if (d.activeNffe !== true) throw new Error('W-8BEN-E: only an active business (Active NFFE) can finish this form here');
  const F = await filler(bytes); const P1 = 'topmostSubform[0].Page1[0].', P2 = 'topmostSubform[0].Page2[0].';
  F.text(P1 + 'f1_1[0]', d.name); F.text(P1 + 'f1_2[0]', d.country || 'Canada');
  F.check(P1 + 'c1_1[0]');                     // 4: Corporation
  F.check(P1 + 'Col2[0].c1_3[13]');            // 5: Active NFFE (complete Part XXV)
  F.text(P1 + 'f1_4[0]', d.address); F.text(P1 + 'f1_5[0]', d.city); F.text(P1 + 'f1_6[0]', d.residence || 'Canada');
  if (d.mailAddress) { F.text(P1 + 'f1_7[0]', d.mailAddress); F.text(P1 + 'f1_8[0]', d.mailCity); F.text(P1 + 'f1_9[0]', d.mailCountry || 'Canada'); }
  F.text(P2 + 'f2_1[0]', d.usTin); F.text(P2 + 'Line9b_ReadOrder[0].f2_3[0]', d.foreignTin);
  F.check('topmostSubform[0].Page7[0].c7_5[0]');   // Part XXV, line 39: active NFFE certification
  F.check('topmostSubform[0].Page8[0].c8_3[0]');   // capacity to sign
  await F.sign('topmostSubform[0].Page8[0].f8_30[0]', d.sig);
  F.text('topmostSubform[0].Page8[0].f8_31[0]', d.printName || d.signer || ''); F.text('topmostSubform[0].Page8[0].f8_32[0]', mdY(d.date));
  return F.done();
}
