/* ═══ CLIENT PORTAL 0.16.0 · CREDIT APPLICATION (Dec 9, 2026, desk Alfred 4.3) ═══
   The My Account "Credit Application" card: shows the company's status (Not started / Submitted / Approved,
   from 💳 CREDIT APP STATUS on the company's 💰 A/R record, read through the contact's LINKED COMPANY) and opens
   the branded application, pre-filled with what AGC already knows.
   Guardrails (Chris, Dec 9): only what is needed (never bank account, SIN / SSN or card numbers); answers and the
   signed PDF go only to a private AGC credit base shared with Chris + Flavz (status stays on the A/R record); opens only inside the signed-in portal; spam / rate limits;
   every submission logged; an honest security note. The backend (clientPortal.web.js 0.16.0) enforces the same
   rules again, so nothing here is trusted on its own.
   Page → Velo: agc_client_request getCreditApp {} | submitCreditApp {answers, hp, openedMs}
   Velo → Page: agc_open_credit (deep link from the A/R statement 'Credit App' tile, ?open=credit) */
(function () {
  const STATUS = {
    'Not started': { sub: 'Not started', color: '#8a8a92', chip: 'NOT STARTED' },
    'Submitted':   { sub: 'Submitted · in review', color: '#f59e0b', chip: 'SUBMITTED · IN REVIEW' },
    'Approved':    { sub: 'Approved', color: '#92C64B', chip: 'APPROVED' }
  };
  const step = CONFIG.accountSteps.find(s => s.key === 'credit');
  if (step) Object.assign(step, { label: 'Credit Application', url: '', todo: 'Not started', done: 'Submitted' });
  State.credit = { status: 'Not started' };

  // ---- the dashboard carries the status ----
  const _apply = applyDashboard;
  applyDashboard = function (d) {
    const c = d && d.account && d.account.credit;
    State.credit = { status: (c && STATUS[c.status]) ? c.status : 'Not started' };
    return _apply(d);
  };
  const _renderAccount = renderAccount;
  renderAccount = function () {
    _renderAccount();
    const cell = document.querySelector('#account-grid .tool-btn.step[data-section="credit"]'); if (!cell) return;
    const st = STATUS[State.credit.status] || STATUS['Not started'];
    cell.querySelector('.step-sub').textContent = st.sub;
    cell.classList.toggle('cr-review', State.credit.status === 'Submitted');
  };
  // ---- the credit tile opens the application here, never a Wix page ----
  const _go = ACTIONS.goAccount;
  ACTIONS.goAccount = function (e, el) {
    if (el && el.dataset && el.dataset.section === 'credit') { CreditApp.open(); return; }
    return _go(e, el);
  };

  // ---- the form ----
  const TYPES = ['LLC', 'Corporation', 'Partnership', 'Sole proprietorship', 'Non-profit', 'Other'];
  const F = [
    { sec: 'Company', note: 'Who AGC is extending credit to', rows: [
      ['legal', 'Legal company name', { req: 1, max: 120 }], ['dba', 'Trade name (DBA)', { max: 120, ph: 'If different' }],
      ['type', 'Business type', { req: 1, sel: TYPES }], ['years', 'Years in business', { req: 1, num: 1, max: 3, ph: 'e.g. 6' }],
      ['address', 'Business address', { req: 1, max: 240, wide: 1 }], ['phone', 'Main phone', { req: 1, tel: 1, max: 30 }],
      ['website', 'Website', { max: 120, ph: 'Optional' }]] },
    { sec: 'Accounts payable', note: 'Where invoices and statements go', rows: [
      ['apName', 'A/P contact name', { req: 1, max: 80 }], ['apEmail', 'A/P email', { req: 1, email: 1, max: 120 }],
      ['apPhone', 'A/P phone', { tel: 1, max: 30, ph: 'Optional' }], ['invEmail', 'Send invoices to', { req: 1, email: 1, max: 120 }],
      ['po', 'Do you need a PO number on invoices?', { req: 1, sel: ['Yes', 'No'] }]] },
    { sec: 'Credit requested', rows: [
      ['limit', 'Credit limit requested ($)', { req: 1, money: 1, max: 12, ph: 'e.g. 10000' }],
      ['monthly', 'Expected monthly spend with AGC ($)', { money: 1, max: 12, ph: 'Optional' }]] },
    { sec: 'Trade references', note: 'Two or three suppliers who give you credit today', rows: [
      ['r1co', 'Reference 1 · company', { req: 1, max: 100 }], ['r1ct', 'Contact name, email or phone', { req: 1, max: 160 }],
      ['r2co', 'Reference 2 · company', { req: 1, max: 100 }], ['r2ct', 'Contact name, email or phone', { req: 1, max: 160 }],
      ['r3co', 'Reference 3 · company', { max: 100, ph: 'Optional' }], ['r3ct', 'Contact name, email or phone', { max: 160, ph: 'Optional' }]] },
    { sec: 'Bank reference', note: 'Bank name and a contact only. We never ask for account numbers.', rows: [
      ['bank', 'Bank name', { req: 1, max: 100 }], ['branch', 'Branch city', { max: 80, ph: 'Optional' }],
      ['bankPhone', 'Bank contact phone', { tel: 1, max: 30, ph: 'Optional' }]] },
    { sec: 'Sign', note: 'You are signing for the company', rows: [
      ['signer', 'Your full name', { req: 1, max: 80 }], ['title', 'Your title', { req: 1, max: 80, ph: 'e.g. Owner, Controller' }]] }
  ];
  const AGREE = ['The information above is accurate and complete.',
    'AGC may contact the references above, only to set credit terms for this account.',
    'AGC confirms the approved credit limit and payment terms in writing. Until then, the current terms apply.'];
  // numbers AGC never wants (guardrail 1): a long digit run that looks like a bank account, SSN / SIN or card
  // phone numbers (+1 555 010 2000, (555) 010-2000) are fine; an SSN shape (123-45-6789) or any other 9+ digit run is not
  const PHONE_RX = /(?<![\d])(?:\+?1[ .-]?)?\(?\d{3}\)?[ .-]?\d{3}[ .-]?\d{4}(?!\d)/g;
  const looksSensitive = v => /\b\d{3}[ -]\d{2}[ -]\d{4}\b/.test(v) || /(?:\d[ -]?){9,}/.test(String(v).replace(PHONE_RX, ' '));
  const PHONEISH = /^[+()\d .-]{7,20}$/;

  const css = `
  .cr-card{max-width:860px!important;padding:34px 34px 28px!important}
  .cr-chip{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:999px;font-size:11.5px;font-weight:800;letter-spacing:1px;border:1px solid var(--c);color:var(--c);background:color-mix(in srgb,var(--c) 14%,transparent)}
  .cr-chip i{width:8px;height:8px;border-radius:50%;background:var(--c)}
  .cr-top{display:flex;justify-content:center;margin:-4px 0 14px}
  .cr-sec{margin:18px 0 6px;font-size:12px;font-weight:900;letter-spacing:1.4px;text-transform:uppercase;color:var(--green)}
  .cr-note{font-size:12.5px;color:var(--t3);margin:-2px 0 10px}
  .cr-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px}
  .cr-f{display:flex;flex-direction:column;gap:5px;min-width:0}
  .cr-f.wide{grid-column:1/-1}
  .cr-f label{font-size:12px;font-weight:700;color:var(--t2)}
  .cr-f label b{color:var(--green)}
  .cr-f input,.cr-f select{font:inherit;font-size:15px;color:#fff;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.16);border-radius:11px;padding:11px 12px;min-width:0;outline:none}
  .cr-f select option{color:#000}
  .cr-f input:focus,.cr-f select:focus{border-color:var(--green);box-shadow:0 0 0 3px rgba(146,198,75,.2)}
  .cr-f.bad input,.cr-f.bad select{border-color:var(--red)}
  .cr-err{font-size:11.5px;color:#fca5a5;min-height:0}
  .cr-agree{margin:8px 0 4px;padding:0;list-style:none;font-size:13.5px;color:var(--t2);line-height:1.5}
  .cr-agree li{position:relative;padding-left:16px;margin:4px 0}
  .cr-agree li:before{content:'';position:absolute;left:2px;top:.62em;width:6px;height:6px;border-radius:50%;background:var(--green)}
  .cr-ok{display:flex;gap:10px;align-items:flex-start;margin:10px 0 2px;font-size:13.5px;color:#fff;line-height:1.45;cursor:pointer}
  .cr-ok input{width:20px;height:20px;accent-color:#92C64B;flex:none;margin-top:1px}
  .cr-sec-note{display:flex;gap:12px;align-items:flex-start;margin:18px 0 14px;padding:13px 15px;border-radius:14px;background:rgba(146,198,75,.07);border:1px solid rgba(146,198,75,.28);font-size:12.5px;color:var(--t2);line-height:1.5}
  .cr-sec-note svg{flex:none;width:20px;height:20px;color:var(--green);margin-top:1px}
  .cr-hp{position:absolute!important;left:-9999px!important;width:1px;height:1px;opacity:0}
  .cr-msg{font-size:13px;color:#fca5a5;text-align:center;min-height:18px;margin:6px 0}
  .cr-done{text-align:center;padding:10px 0 4px}
  .cr-done h3{font-size:22px;font-weight:900;text-transform:uppercase;margin:12px 0 6px}
  .cr-done p{color:var(--t2);font-size:14.5px;line-height:1.55;max-width:520px;margin:0 auto 8px}
  .cr-limit{font-size:34px;font-weight:900;color:var(--green);margin:6px 0 2px}
  .tool-btn.step.cr-review .step-sub{color:#f59e0b}
  @media (max-width:640px){.cr-card{padding:26px 18px 22px!important}.cr-grid{grid-template-columns:1fr}.cr-f input,.cr-f select{font-size:16px}}`;
  const st = document.createElement('style'); st.id = 'agc-credit-css'; st.textContent = css; document.head.appendChild(st);

  const shield = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5 4 5.5v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10v-6z"/><path d="m8.5 12 2.4 2.4 4.6-4.8"/></svg>';
  const m = document.createElement('div'); m.className = 'modal'; m.id = 'credit-modal';
  m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'cr-head');
  m.innerHTML = '<div class="modal-card cr-card"><button class="modal-close" type="button" data-action="closeModal" aria-label="Close">&times;</button>' +
    '<h2 class="modal-title" id="cr-head">Credit Application</h2><p class="modal-sub" id="cr-sub"></p><div class="cr-top" id="cr-chip"></div><div id="cr-body"></div></div>';
  document.body.appendChild(m);
  m.addEventListener('click', e => { if (e.target === m) closeModal(m); });

  const field = (k, label, o, v) => {
    const id = 'cr-' + k, val = v == null ? '' : String(v);
    const input = o.sel ? '<select id="' + id + '" name="' + k + '"' + (o.req ? ' required' : '') + '><option value="">Choose…</option>' +
        o.sel.map(x => '<option' + (x === val ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '</select>'
      : '<input id="' + id + '" name="' + k + '" maxlength="' + (o.max || 120) + '"' + (o.req ? ' required' : '') +
        ' type="' + (o.email ? 'email' : o.tel ? 'tel' : 'text') + '"' + (o.num || o.money ? ' inputmode="numeric"' : '') +
        ' autocomplete="off" value="' + esc(val) + '" placeholder="' + esc(o.ph || '') + '">';
    return '<div class="cr-f' + (o.wide ? ' wide' : '') + '" data-k="' + k + '"><label for="' + id + '">' + esc(label) + (o.req ? ' <b>*</b>' : '') + '</label>' + input + '<div class="cr-err"></div></div>';
  };
  const form = pre => F.map(s => '<div class="cr-sec">' + esc(s.sec) + '</div>' + (s.note ? '<div class="cr-note">' + esc(s.note) + '</div>' : '') +
      '<div class="cr-grid">' + s.rows.map(r => field(r[0], r[1], r[2], pre[r[0]])).join('') + '</div>').join('') +
    '<ul class="cr-agree">' + AGREE.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
    '<label class="cr-ok"><input type="checkbox" id="cr-agree"> <span>I agree, and I am allowed to sign for this company. Typing my name above is my signature.</span></label>' +
    '<input class="cr-hp" type="text" id="cr-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
    '<div class="cr-sec-note">' + shield + '<div><b>How we handle this.</b> Your application is sent over an encrypted (HTTPS) connection. Your answers and signed copy are kept in a private AGC credit file that only AGC\'s managing partner and accounting lead can open, and we use them only to set your credit terms. We never share or sell them. We never ask for bank account, card, Social Security or Social Insurance numbers, so please don\'t type them here.</div></div>' +
    '<div class="cr-msg" id="cr-msg" role="alert"></div>' +
    '<button class="btn-primary" type="button" id="cr-send">Sign and send application</button>';

  function check() {
    let ok = true, first = null; const ans = {};
    F.forEach(s => s.rows.forEach(([k, , o]) => {
      const wrap = m.querySelector('.cr-f[data-k="' + k + '"]'), el = wrap.querySelector('input,select'); let v = String(el.value || '').trim(), err = '';
      if (o.req && !v) err = 'Needed';
      else if (v && o.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) err = 'Check this email';
      else if (v && o.tel && !PHONEISH.test(v)) err = 'Check this phone number';
      else if (v && o.num && !/^\d{1,3}$/.test(v)) err = 'Years as a number';
      else if (v && o.money) { const n = Number(v.replace(/[$,\s]/g, '')); if (!isFinite(n) || n <= 0 || n > 10000000) err = 'A dollar amount, e.g. 10000'; else v = String(Math.round(n)); }
      if (!err && v && !o.tel && !o.money && looksSensitive(v)) err = 'Please leave out long account or ID numbers';
      wrap.classList.toggle('bad', !!err); wrap.querySelector('.cr-err').textContent = err;
      if (err) { ok = false; if (!first) first = el; }
      ans[k] = v;
    }));
    const agree = $('cr-agree').checked;
    if (!agree && ok) { ok = false; $('cr-msg').textContent = 'Please tick the box to sign.'; }
    if (first) { first.focus(); first.scrollIntoView({ block: 'center', behavior: 'smooth' }); $('cr-msg').textContent = 'A few answers need a look.'; }
    return ok ? ans : null;
  }

  const CreditApp = window.AGC_CreditApp = {
    openedAt: 0, busy: false,
    chip(s) { const x = STATUS[s] || STATUS['Not started']; $('cr-chip').innerHTML = '<span class="cr-chip" style="--c:' + x.color + '"><i></i>' + x.chip + '</span>'; },
    async open() {
      openModal('credit-modal'); this.chip(State.credit.status);
      $('cr-sub').textContent = 'Loading your application…'; $('cr-body').innerHTML = '';
      let d;
      try { d = await Bridge.request('getCreditApp', {}); }
      catch (e) { $('cr-sub').textContent = e.message || 'Could not open the application. Please try again.'; return; }
      State.credit.status = d.status || 'Not started'; this.chip(State.credit.status); renderAccount();
      if (d.status === 'Approved') {
        $('cr-sub').textContent = 'Your company is approved for credit with AGC.';
        $('cr-body').innerHTML = '<div class="cr-done">' + (d.limit ? '<div class="cr-limit">' + esc(d.limit) + '</div><p>Approved credit limit' + (d.terms ? ' · ' + esc(d.terms) : '') + '</p>' : '') +
          '<p>Need a higher limit or different terms? Email <a href="mailto:accounting@americangraphiccontractors.com" style="color:var(--green)">accounting@americangraphiccontractors.com</a>.</p></div>';
        return;
      }
      $('cr-sub').textContent = d.status === 'Submitted'
        ? 'We have your application' + (d.submittedLabel ? ' from ' + d.submittedLabel : '') + ' and AGC accounting is reviewing it. You can send an update below.'
        : 'A few minutes, once per company. We filled in what we already know.';
      $('cr-body').innerHTML = form(d.prefill || {});
      this.openedAt = Date.now(); $('cr-send').onclick = () => this.send();
    },
    async send() {
      if (this.busy) return; $('cr-msg').textContent = '';
      const ans = check(); if (!ans) return;
      const typed = ans.signer.toLowerCase().replace(/\s+/g, ' ');
      if (typed.split(' ').length < 2) { $('cr-msg').textContent = 'Please type your first and last name to sign.'; return; }
      this.busy = true; const b = $('cr-send'); b.disabled = true; b.textContent = 'Sending securely…';
      try {
        const r = await Bridge.request('submitCreditApp', { answers: ans, hp: $('cr-hp').value, openedMs: Date.now() - this.openedAt });
        State.credit.status = r.status || 'Submitted'; this.chip(State.credit.status);
        State.account.steps.credit = true; renderAccount();
        $('cr-sub').textContent = '';
        $('cr-body').innerHTML = '<div class="cr-done"><h3>Application received</h3><p>Thanks, ' + esc(ans.signer.split(' ')[0]) + '. AGC accounting will review it and confirm your credit limit and terms in writing.</p>' +
          '<p>Your signed copy is saved in your private AGC credit file.</p>' + (r.previewPdf ? '<p><a href="' + r.previewPdf + '" download="' + esc(r.pdfName || 'credit-application.pdf') + '" style="color:var(--green);font-weight:800">Preview only: open the signed PDF</a></p>' : '') + '</div>';
      } catch (e) {
        $('cr-msg').textContent = e.message || 'Could not send. Please try again.';
        b.disabled = false; b.textContent = 'Sign and send application';
      } finally { this.busy = false; }
    }
  };

  // ---- deep link: the A/R statement 'Credit App' tile opens this card (?open=credit, passed on by the Wix page) ----
  window.addEventListener('message', e => { const x = Bridge.parse(e); if (x && x.type === 'agc_open_credit') { const go = () => State.loaded ? CreditApp.open() : setTimeout(go, 400); go(); } });
  try { if (/[?&#]open=credit\b/.test(location.href)) { const go = () => State.loaded ? CreditApp.open() : setTimeout(go, 400); setTimeout(go, 600); } } catch (e) {}

  // ---- demo mode (preview outside Wix): the same answers, a sample PDF built in the browser, nothing sent ----
  const _run = Demo.run.bind(Demo);
  Demo.run = function (action, p) {
    const D = this.data;
    if (action === 'getCreditApp') return Object.assign({ status: State.credit.status }, D.credit || {});
    if (action === 'submitCreditApp') {
      if (p.hp) throw new Error('Could not send. Please try again.');
      if ((p.openedMs || 0) < 15000) throw new Error('That was quick. Please check your answers, then send again.');
      return (async () => {
        let previewPdf = '', pdfName = '';
        if (typeof AGC_PDF !== 'undefined' && AGC_PDF.makeCreditApp) try {
          const a = p.answers, money = v => v ? '$' + Number(v).toLocaleString('en-US') : '';
          const r = await AGC_PDF.makeCreditApp({ co: a.legal, submitted: new Date().toISOString(), signer: a.signer, email: (D.credit && D.credit.email) || '',
            sections: creditSections(a, money), agreement: AGREE, sig: { name: a.signer, title: a.title } }, u => fetch(u.replace('https://christo2345.github.io/agc-website/', 'https://cdn.jsdelivr.net/gh/christo2345/agc-website@main/')));
          previewPdf = URL.createObjectURL(new Blob([r.bytes], { type: 'application/pdf' })); pdfName = r.name;
        } catch (e) { console.warn('preview PDF', e); }
        return { status: 'Submitted', previewPdf, pdfName };
      })();
    }
    return _run(action, p);
  };
  function creditSections(a, money) {
    return [
      { title: 'COMPANY', note: 'Who we are extending credit to', kv: [['Legal company name', a.legal], ['Trade name (DBA)', a.dba], ['Business type', a.type], ['Years in business', a.years], ['Address', a.address], ['Phone', a.phone], ['Website', a.website]] },
      { title: 'ACCOUNTS PAYABLE', note: 'Where invoices and statements go', kv: [['A/P contact', a.apName], ['A/P email', a.apEmail], ['A/P phone', a.apPhone], ['Invoices sent to', a.invEmail], ['PO required on invoices', a.po]] },
      { title: 'CREDIT REQUESTED', kv: [['Credit limit requested', money(a.limit)], ['Expected monthly spend with AGC', money(a.monthly)]] },
      { title: 'TRADE REFERENCES', note: 'Suppliers who extend credit today', kv: [1, 2, 3].map(i => ['Reference ' + i, [a['r' + i + 'co'], a['r' + i + 'ct']].filter(Boolean).join(' · ')]) },
      { title: 'BANK REFERENCE', note: 'Bank name and contact only. AGC never asks for account numbers.', kv: [['Bank', a.bank], ['Branch', a.branch], ['Bank contact phone', a.bankPhone]] }];
  }
  window.AGC_creditSections = creditSections;
})();
