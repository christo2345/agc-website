/* ═══════════ CLIENT FLOW · the app (client-portal/flow/src/app.js) ═══════════
   Talks only to AGC's own backend: /_functions/clientFlowGate (sign-in) and /_functions/clientFlow (data, Bearer session).
   No Airtable key, no card or bank details, no payment links made here: Pay opens the homepage payment pop-up.
   Preview build for Chris (Dec 18 2026): English first; French and Spanish follow. */
(function(){
  'use strict';
  var VER = '__CF_VERSION__';
  var FN = 'https://www.americangraphiccontractors.com/_functions';
  var Q = new URLSearchParams(location.search);
  if (Q.get('agcdev') === '1') FN += '-dev';
  var CLIENT = ((Q.get('client') || '').match(/rec[A-Za-z0-9]{14}/) || [''])[0];
  var CODE = String(Q.get('code') || '').slice(0, 100);
  var PAY_URL = 'https://www.americangraphiccontractors.com/?pay';
  var TK = 'agc_cf_token_' + (CLIENT || 'x');

  /* ── words (en now; fr / es tables get filled before launch) ── */
  var T = { en: {
    welcome: 'Welcome', checking: 'Checking your account…', email: 'Email', password: 'Password', confirmPassword: 'Confirm password',
    tempPassword: 'Temporary password', signIn: 'Sign in', continue: 'Continue', createPassword: 'Create my password',
    forgot: 'Forgotten your password?', backToSignIn: 'Back to sign in', sendReset: 'Send me a reset',
    badLinkTitle: 'This link is no longer working', badLinkSub: 'Please use the latest link from AGC or contact your AGC project manager.',
    hiName: 'Hey {n}', signInSub: 'Sign in to Client Flow, your AGC project portal.',
    tempSub: 'First visit: enter the temporary password AGC gave you.', createSub: 'Now choose your own password. You will use it every time you sign in.',
    forgotSub: 'Enter the email AGC has for you and we will send a reset.', noTemp: "Don't have it? Call AGC at 1 (877) 395-7435.",
    pwMismatch: 'The two passwords do not match.', pwEmpty: 'Please type your password.', noEmailHint: 'Your email on file: {e}',
    myProjects: 'My Projects', myStatement: 'My Statement', makePayment: 'Make a Payment', myAccount: 'My Account', allProjects: 'All projects',
    payNote: 'Card, transfer or cheque, through AGC\'s secure payment options.', helloSub: 'Welcome to Client Flow. Your projects, files and statement in one place.',
    projCount: '{n} projects, {a} active', projCount1: '1 project', allPaid: 'All paid up. Nothing due right now.', due: 'Balance due: {v}',
    accountTile: 'Your details and payment terms', all: 'All', active: 'Active', complete: 'Complete', noProjects: 'No projects here yet.',
    overview: 'Overview', scope: 'Scope', items: 'Installation items', files: 'Files', shipping: 'Shipping', pricing: 'Pricing', photos: 'Finished work',
    dueDate: 'Due date', scheduled: 'Scheduled', stores: 'Store(s)', location: 'Graphic location', pm: 'Your project manager', notes: 'Notes from AGC',
    layouts: 'Layouts and plans', dataSheet: 'Data sheet', survey: 'Site survey', estimate: 'AGC estimate', shipCo: 'Carrier', shipTo: 'Shipping to', shipAddr: 'Shipping address',
    shipped: 'Date shipped', pkgs: 'Packages', total: 'Total', estimated: 'Estimated', approved: 'Approved', po: 'PO', invoice: 'Invoice', invoiced: 'Invoiced',
    payBy: 'Due', status: 'Status', payNow: 'Pay now', viewEstimate: 'View estimate', paid: 'Paid', open: 'Open', overdue: 'Overdue {d} days', noPricing: 'Pricing will show here once your estimate is ready.',
    statementEmpty: 'No invoices yet.', project: 'Project', amount: 'Amount', balance: 'Balance due', noBalance: 'Nothing due',
    business: 'Company', name: 'Name', role: 'Role', phone: 'Phone', mobile: 'Mobile / direct', address: 'Address', website: 'Website', terms: 'Payment terms', payType: 'Payment type',
    accountNote: 'To change any of these, reply to your project manager or email projects@americangraphiccontractors.com.',
    signOut: 'Sign out', loadErr: 'Something went wrong loading this. Please try again in a moment.', again: 'Try again', sessionOver: 'Please sign in again.',
    preview: 'PREVIEW · test client only'
  }};
  var LANG = 'en';
  function t(k, v){ var s = (T[LANG] && T[LANG][k]) || T.en[k] || k; if (v) for (var x in v) s = s.split('{' + x + '}').join(v[x]); return s; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(id){ return document.getElementById(id); }
  function words(){ [].forEach.call(document.querySelectorAll('[data-t]'), function(el){ el.textContent = t(el.getAttribute('data-t')); }); }

  /* ── values ── */
  function txt(v){
    if (v == null) return '';
    if (Array.isArray(v)) return v.map(txt).filter(Boolean).join(', ');
    if (typeof v === 'object') return v.name || v.label || v.email || v.filename || '';
    if (typeof v === 'boolean') return v ? '✓' : '';
    return String(v);
  }
  function first(v){ return Array.isArray(v) ? v[0] : v; }
  function day(v){
    var s = txt(first(v)); if (!s) return '';
    var m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); if (!m) return s;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12));
    try { return d.toLocaleDateString(LANG === 'en' ? 'en-US' : LANG, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); } catch (e) { return s.slice(0, 10); }
  }
  function money(n, cur){
    var v = Number(n) || 0, s;
    try { s = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v); } catch (e) { s = v.toFixed(2); }
    return '$' + s + (cur ? '<span class="cf-cur">' + esc(cur) + '</span>' : '');
  }
  function files(v){ return (Array.isArray(v) ? v : []).filter(function(a){ return a && a.url; }); }
  var FILE_IC = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M6 2h8.200L19.500 7.300V20a2 2 0 0 1-2 2H6.500a2 2 0 0 1-2-2V4a2 2 0 0 1 1.500-2zm7.500 1.700V8h4.300z"/></svg>';
  function fileTiles(list){ return list.map(function(a){ return '<a class="cf-file" href="' + esc(a.url) + '" target="_blank" rel="noopener">' + FILE_IC + '<span>' + esc(a.filename || 'File') + '</span></a>'; }).join(''); }
  function linkish(v){ var s = txt(v); return /^https:\/\//.test(s) ? [{ url: s, filename: s.replace(/^https:\/\/([^/]+).*/, '$1') }] : []; }

  /* ── backend ── */
  var token = '';
  try { token = sessionStorage.getItem(TK) || ''; } catch (e) {}
  function keep(tk){ token = tk || ''; try { if (token) sessionStorage.setItem(TK, token); else sessionStorage.removeItem(TK); } catch (e) {} }
  function gate(body){
    body.client = CLIENT; body.code = CODE; if (token && !body.token) body.token = token;
    return fetch(FN + '/clientFlowGate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function(r){ return r.json(); }).then(function(j){ return j.messages || []; });
  }
  var cache = {};
  function api(action, extra, fresh){
    var key = action + JSON.stringify(extra || {});
    if (!fresh && cache[key]) return cache[key];
    var p = fetch(FN + '/clientFlow', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify(Object.assign({ action: action }, extra || {})) })
      .then(function(r){
        if (r.status === 401) { delete cache[key]; keep(''); cache = {}; lockShow('signin', t('sessionOver')); throw new Error('auth'); }
        if (!r.ok) { delete cache[key]; throw new Error('http ' + r.status); }
        return r.json();
      });
    p.catch(function(){ delete cache[key]; });
    cache[key] = p; return p;
  }

  /* ── sign-in (the vendor portal's card, client wording) ── */
  var mode = 'checking', who = {}, tempOk = '';
  function lockShow(m, msg){
    mode = m; document.documentElement.classList.add('cf-locked');
    var L = $('agc-lock'); L.hidden = false; requestAnimationFrame(function(){ L.classList.remove('is-leaving'); });
    $('agc-lock-msg').textContent = msg || ''; $('agc-lock-hint').textContent = '';
    var body = $('agc-lock-body'), spin = $('agc-lock-spin');
    var title = $('agc-lock-title'), sub = $('agc-lock-sub');
    $('agc-lock-email-row').hidden = true; $('agc-lock-pw-row').hidden = false; $('agc-lock-pw2-row').hidden = true;
    $('agc-lock-forgot').hidden = true; $('agc-lock-back').hidden = true;
    $('agc-lock-pw').value = ''; $('agc-lock-pw2').value = '';
    var pw = $('agc-lock-pw'); pw.type = 'password'; $('agc-lock-eye').classList.remove('on');
    spin.hidden = m !== 'checking'; body.hidden = m === 'checking' || m === 'bad';
    var hi = who.firstName ? t('hiName', { n: who.firstName }) : t('welcome');
    if (m === 'checking') { title.textContent = t('welcome'); sub.textContent = t('checking'); }
    else if (m === 'bad') { title.textContent = t('badLinkTitle'); sub.textContent = t('badLinkSub'); }
    else if (m === 'temp') {
      title.textContent = hi; sub.textContent = t('tempSub'); $('agc-lock-pw-label').textContent = t('tempPassword'); pw.autocomplete = 'one-time-code';
      $('agc-lock-go').textContent = t('continue'); $('agc-lock-hint').textContent = t('noTemp');
    } else if (m === 'create') {
      title.textContent = hi; sub.textContent = t('createSub'); $('agc-lock-pw-label').textContent = t('password'); pw.autocomplete = 'new-password';
      $('agc-lock-pw2-row').hidden = false; $('agc-lock-go').textContent = t('createPassword');
    } else if (m === 'forgot') {
      title.textContent = t('forgot').replace('?', ''); sub.textContent = t('forgotSub'); $('agc-lock-email-row').hidden = false; $('agc-lock-pw-row').hidden = true;
      $('agc-lock-go').textContent = t('sendReset'); $('agc-lock-back').hidden = false;
    } else {
      title.textContent = hi; sub.textContent = t('signInSub'); $('agc-lock-pw-label').textContent = t('password'); pw.autocomplete = 'current-password';
      $('agc-lock-email-row').hidden = !!CLIENT; $('agc-lock-go').textContent = t('signIn'); $('agc-lock-forgot').hidden = false;
      if (who.emailHint) $('agc-lock-hint').textContent = t('noEmailHint', { e: who.emailHint });
    }
    if (!body.hidden) setTimeout(function(){ try { (m === 'forgot' || ($('agc-lock-email-row').hidden === false) ? $('agc-lock-email') : pw).focus({ preventScroll: true }); } catch (e) {} }, 400);
  }
  function lockHide(){
    var L = $('agc-lock'); L.classList.add('is-leaving');
    setTimeout(function(){ L.hidden = true; document.documentElement.classList.remove('cf-locked'); }, 700);
  }
  function busy(on){ var b = $('agc-lock-go'); b.disabled = !!on; b.classList.toggle('busy', !!on); }
  function handle(msgs){
    var done = false;
    msgs.forEach(function(m){
      if (m.type === 'agc_client_init') { keep(m.token); who.firstName = m.firstName || who.firstName; done = true; lockHide(); start(); }
      else if (m.type === 'agc_client_bad_link') lockShow('bad');
      else if (m.type === 'agc_client_login_required') {
        who = { firstName: m.firstName || '', emailHint: m.emailHint || '' };
        if (m.needsTemp || m.needsSetup) lockShow('temp', m.message); else lockShow('signin', m.message);
      }
      else if (m.type === 'agc_client_temp_ok') lockShow('create');
      else if (m.type === 'agc_client_login_failed') $('agc-lock-msg').textContent = m.error || '';
      else if (m.type === 'agc_client_forgot_sent') { if (m.error) $('agc-lock-msg').textContent = m.error; else { lockShow('signin'); $('agc-lock-hint').textContent = m.message || 'If that email is on file, a reset is on its way.'; } }
      else if (m.type === 'agc_client_error') $('agc-lock-msg').textContent = m.error || t('loadErr');
    });
    return done;
  }
  $('agc-lock-form').addEventListener('submit', function(e){
    e.preventDefault();
    var pw = $('agc-lock-pw').value, pw2 = $('agc-lock-pw2').value, em = $('agc-lock-email').value.trim(), body;
    $('agc-lock-msg').textContent = '';
    if (mode === 'temp') { if (!pw.trim()) { $('agc-lock-msg').textContent = t('pwEmpty'); return; } tempOk = pw.trim(); body = { type: 'agc_client_check_temp', temp: tempOk }; }
    else if (mode === 'create') { if (!pw) { $('agc-lock-msg').textContent = t('pwEmpty'); return; } if (pw !== pw2) { $('agc-lock-msg').textContent = t('pwMismatch'); return; } body = { type: 'agc_client_create_password', temp: tempOk, password: pw }; }
    else if (mode === 'forgot') body = { type: 'agc_client_forgot_password', email: em };
    else if (mode === 'signin') { if (!pw) { $('agc-lock-msg').textContent = t('pwEmpty'); return; } body = { type: 'agc_client_login', password: pw, email: em }; }
    else return;
    busy(true);
    gate(body).then(handle).catch(function(){ $('agc-lock-msg').textContent = t('loadErr'); }).then(function(){ busy(false); });
  });
  $('agc-lock-eye').addEventListener('click', function(){ var p = $('agc-lock-pw'), on = p.type === 'password'; p.type = on ? 'text' : 'password'; $('agc-lock-pw2').type = p.type; this.classList.toggle('on', on); });
  $('agc-lock-forgot').addEventListener('click', function(){ lockShow('forgot'); });
  $('agc-lock-back').addEventListener('click', function(){ lockShow('signin'); });

  /* ── the views: one on screen at a time, slow fade between them ── */
  var current = null, data = { me: null, projects: null, statement: null };
  function show(name){
    var next = $('cf-v-' + name); if (!next) return;
    var prev = current && current !== next ? current : null;
    current = next;
    function bringIn(){
      next.hidden = false; next.classList.remove('is-out'); void next.offsetWidth; next.classList.add('is-in');
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    }
    if (prev) { prev.classList.remove('is-in'); prev.classList.add('is-out'); setTimeout(function(){ prev.hidden = true; prev.classList.remove('is-out'); if (current === next) bringIn(); }, 420); }
    else bringIn();
  }
  function loading(on){ $('cf-loading').hidden = !on; }
  function fail(el, retry){ el.innerHTML = '<div class="cf-err">' + esc(t('loadErr')) + '</div><div class="cf-row"><button type="button" class="cf-btn" data-retry>' + esc(t('again')) + '</button></div>'; el.querySelector('[data-retry]').onclick = retry; }

  function route(){
    if (!token) return;
    var h = location.hash.replace(/^#\/?/, '').split('/');
    var v = h[0] || 'home';
    if (v === 'project' && /^rec[A-Za-z0-9]{14}$/.test(h[1] || '')) return viewProject(h[1]);
    if (v === 'projects') return viewProjects();
    if (v === 'statement') return viewStatement();
    if (v === 'account') return viewAccount();
    return viewHome();
  }
  function go(v){ if (v === 'pay') { pay(); return; } var h = '#/' + v; if (location.hash === h) route(); else location.hash = h; }
  function pay(){ var w = null; try { w = window.open(PAY_URL, '_blank', 'noopener'); } catch (e) {} if (!w) { try { window.top.location.href = PAY_URL; } catch (e) { location.href = PAY_URL; } } }
  document.addEventListener('click', function(e){
    var g = e.target.closest && e.target.closest('[data-go]'); if (!g) return;
    e.preventDefault(); go(g.getAttribute('data-go'));
  });
  window.addEventListener('hashchange', route);

  /* Home */
  function viewHome(){
    show('home');
    $('cf-hello-title').textContent = t('hiName', { n: (data.me && data.me.greeting) || who.firstName || '' }).replace(/\s+$/, '');
    $('cf-hello-sub').textContent = t('helloSub');
    $('cf-tile-account').textContent = t('accountTile');
    api('me').then(function(d){ data.me = d; $('cf-hello-title').textContent = t('hiName', { n: d.greeting || who.firstName || '' }); }).catch(function(){});
    api('projects').then(function(d){
      var ps = d.projects || [], act = ps.filter(isActive).length;
      $('cf-tile-projects').innerHTML = ps.length === 1 ? esc(t('projCount1')) : esc(t('projCount', { n: ps.length, a: act }));
    }).catch(function(){ $('cf-tile-projects').textContent = ''; });
    api('statement').then(function(d){
      var b = d.balanceDue || {}, ks = Object.keys(b).filter(function(k){ return b[k] > 0; });
      $('cf-tile-statement').innerHTML = ks.length ? ks.map(function(k){ return t('due', { v: '<b>' + money(b[k], k === 'UNKNOWN' ? '' : k) + '</b>' }); }).join('<br>') : esc(t('allPaid'));
    }).catch(function(){ $('cf-tile-statement').textContent = ''; });
  }

  /* My Projects */
  var filter = 'all';
  function statusClass(s){ s = String(s || '').toLowerCase(); return s === 'complete' ? 's-complete' : s === 'in progress' ? 's-progress' : s === 'scheduled' ? 's-scheduled' : s === 'delayed' ? 's-delayed' : s === 'cancelled' ? 's-cancelled' : 's-pending'; }
  function isActive(p){ var s = p.fields['PROJECT STATUS']; return s !== 'Complete' && s !== 'Cancelled'; }
  var STEPS = ['Being planned', 'Crew assigned', 'Scheduled', 'In progress', 'Wrapping up', 'Complete'];
  function steps(f){
    var i = STEPS.indexOf(f.PROGRESS); if (f['PROJECT STATUS'] === 'Cancelled') i = -1;
    return '<div class="cf-steps" aria-hidden="true">' + STEPS.map(function(_, k){ return '<i class="' + (k <= i ? 'on' : '') + '"></i>'; }).join('') + '</div><div class="cf-steps-t">' + esc(f.PROGRESS || '') + '</div>';
  }
  function actionLine(f){ var a = f['ACTION REQUIRED']; return a && a.label ? '<div class="cf-action' + (a.severity === 'high' ? ' sev-high' : '') + '">' + esc(a.label) + '</div>' : ''; }
  function card(p){
    var f = p.fields, st = f['PROJECT STATUS'] || '';
    var when = f['DATE SCHEDULED:'] ? t('scheduled') + ': ' + day(f['DATE SCHEDULED:']) : f['DUE DATE:'] ? t('dueDate') + ': ' + day(f['DUE DATE:']) : '';
    if (st === 'Delayed' && f['DATE SCHEDULED:']) when = 'Delayed · ' + t('scheduled').toLowerCase() + ' ' + day(f['DATE SCHEDULED:']);
    var stores = txt(f['STORE NAME(s)']);
    return '<button type="button" class="cf-card" data-go="project/' + esc(p.id) + '"><div class="cf-card-top"><span class="cf-num">AGC ' + esc(txt(f['AGC #'])) + '</span><span class="cf-pill ' + statusClass(st) + '">' + esc(st) + '</span></div>' +
      '<div class="cf-card-name">' + esc(txt(f['PROJECT NAME:']) || 'Project') + '</div><div class="cf-card-meta">' + esc(stores) + (stores && when ? '<br>' : '') + esc(when) + '</div>' + steps(f) + actionLine(f) + '</button>';
  }
  function viewProjects(){
    show('projects'); var list = $('cf-list');
    if (!data.projects) { list.innerHTML = ''; loading(true); }
    api('projects').then(function(d){
      loading(false); data.projects = d.projects || [];
      var ps = data.projects, groups = { all: ps, active: ps.filter(isActive), complete: ps.filter(function(p){ return p.fields['PROJECT STATUS'] === 'Complete'; }) };
      $('cf-chips').innerHTML = ['all', 'active', 'complete'].map(function(k){ return '<button type="button" class="cf-chip" role="tab" data-f="' + k + '" aria-selected="' + (filter === k) + '">' + esc(t(k)) + '<span class="n">' + groups[k].length + '</span></button>'; }).join('');
      [].forEach.call($('cf-chips').querySelectorAll('.cf-chip'), function(b){ b.onclick = function(){ filter = b.getAttribute('data-f'); viewProjects(); }; });
      var rows = groups[filter] || ps;
      list.innerHTML = rows.length ? rows.map(card).join('') : '<div class="cf-panel cf-empty">' + esc(t('noProjects')) + '</div>';
    }).catch(function(e){ loading(false); if (e.message !== 'auth') fail(list, viewProjects); });
  }

  /* One project */
  function dl(pairs){ var r = pairs.filter(function(p){ return p[1]; }); return r.length ? '<dl class="cf-dl">' + r.map(function(p){ return '<dt>' + esc(p[0]) + '</dt><dd>' + p[1] + '</dd>'; }).join('') + '</dl>' : ''; }
  function panel(title, inner){ return inner ? '<section class="cf-panel"><h2>' + esc(title) + '</h2>' + inner + '</section>' : ''; }
  function viewProject(id){
    show('project'); var el = $('cf-project'); el.innerHTML = ''; loading(true);
    api('project', { projectId: id }).then(function(d){
      loading(false);
      var f = (d.project || {}).fields || {}, st = f['PROJECT STATUS'] || '', pr = f.PRICING || {};
      var pmPhone = txt(f['PM Direct']);
      var head = '<div class="cf-proj-head"><div class="cf-card-top" style="justify-content:flex-start"><span class="cf-num">AGC ' + esc(txt(f['AGC #'])) + '</span><span class="cf-pill ' + statusClass(st) + '">' + esc(st) + '</span></div>' +
        '<h1 class="cf-h1">' + esc(txt(f['PROJECT NAME:']) || 'Project') + '</h1>' + steps(f) + actionLine(f) + '</div>';
      var stores = (d.stores || []).map(function(s){ return '<div><b>' + esc(s.name) + '</b>' + (s.address ? '<br><span class="cf-muted">' + esc(s.address) + '</span>' : '') + '</div>'; }).join('') || esc(txt(f['STORE NAME(s)']));
      var overview = dl([
        [t('dueDate'), esc(day(f['DUE DATE:']))],
        [st === 'Delayed' ? 'Delayed · ' + t('scheduled').toLowerCase() : t('scheduled'), esc(day(f['DATE SCHEDULED:'] || f['DATE & TIME SCHEDULED']))],
        [t('stores'), stores],
        [t('location'), esc(txt(f['GRAPHIC LOCATION']))],
        [t('pm'), esc(txt(f['AGC PROJECT MANAGER:'])) + (pmPhone ? '<br><a class="cf-muted" href="tel:' + esc(pmPhone.replace(/[^\d+]/g, '')) + '">' + esc(pmPhone) + '</a>' : '')]
      ]);
      var scope = (txt(f['PROJECT SCOPE:']) ? '<div class="cf-text">' + esc(txt(f['PROJECT SCOPE:'])) + '</div>' : '') +
        (txt(f['NOTES FOR THE CLIENT']) ? '<h2 style="margin-top:18px">' + esc(t('notes')) + '</h2><div class="cf-text">' + esc(txt(f['NOTES FOR THE CLIENT'])) + '</div>' : '');
      var items = '';
      if ((d.items || []).length && (d.itemColumns || []).length) {
        var cols = d.itemColumns;
        items = '<div class="cf-table-wrap"><table class="cf-table"><thead><tr>' + cols.map(function(c){ return '<th>' + esc(c.replace(/:$/, '')) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          d.items.map(function(it){ return '<tr>' + cols.map(function(c){ var v = it.fields[c]; if (c === 'IMAGE') { var a = files(v)[0]; return '<td>' + (a ? '<a href="' + esc(a.url) + '" target="_blank" rel="noopener"><img src="' + esc((a.thumbnails && a.thumbnails.small && a.thumbnails.small.url) || a.url) + '" alt="" loading="lazy"></a>' : '') + '</td>'; } return '<td>' + esc(txt(v)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
      }
      var fl = files(f['LAYOUTS & PLANS']).concat(files(f['📐 SITE SURVEY PDF']), files(f['AGC ESTIMATE']), files(f['DATA SHEET']).length ? files(f['DATA SHEET']) : linkish(f['DATA SHEET']));
      var ship = dl([[t('shipCo'), esc(txt(f['SHIPPING CO.']))], [t('shipTo'), esc(txt(f['SHIPPING TO:']))], [t('shipAddr'), esc(txt(f['SHIPPING ADDRESS:']))], [t('shipped'), esc(day(f['DATE SHIPPED']))], [t('pkgs'), esc(txt(f['Number of PKGS']))]]);
      var money1 = '';
      if ((pr.lines || []).length || pr.total) {
        money1 = '<div class="cf-money-lines">' + (pr.lines || []).map(function(l){ return '<div class="cf-money-line"><span>' + esc(l.name) + '</span><span>' + money(l.amount, pr.currency) + '</span></div>'; }).join('') + '</div>' +
          '<div class="cf-money-total"><span>' + esc(t('total')) + '</span><span>' + money(pr.total, pr.currency) + '</span></div>' +
          dl([[t('estimated'), esc(day(pr.estimated))], [t('approved'), esc(day(pr.approved))], [t('po'), esc((pr.po || []).join(', '))], [t('invoice'), esc(pr.invoiceNumber)], [t('invoiced'), esc(day(pr.invoiced))], [t('payBy'), esc(day(pr.due))],
            [t('status'), pr.paid ? '<span class="cf-st-paid">' + esc(t('paid')) + '</span>' : pr.overdueDays ? '<span class="cf-st-over">' + esc(t('overdue', { d: pr.overdueDays })) + '</span>' : esc(pr.invoiceStatus)]]).replace('<dl', '<dl style="margin-top:14px"') +
          '<div class="cf-row">' + (pr.invoiceNumber && !pr.paid ? '<button type="button" class="cf-btn" data-go="pay">' + esc(t('payNow')) + '</button>' : '') + (/^https:\/\//.test(pr.estimateLink || '') ? '<a class="cf-btn" href="' + esc(pr.estimateLink) + '" target="_blank" rel="noopener">' + esc(t('viewEstimate')) + '</a>' : '') + '</div>';
      } else money1 = '<div class="cf-muted">' + esc(t('noPricing')) + '</div>';
      var ph = (d.photos || []).filter(function(a){ return a && a.url; });
      el.innerHTML = head + '<div class="cf-grid2"><div>' + panel(t('overview'), overview) + panel(t('scope'), scope) + panel(t('files'), fl.length ? '<div class="cf-files">' + fileTiles(fl) + '</div>' : '') + '</div><div>' +
        panel(t('pricing'), money1) + panel(t('shipping'), ship) + '</div></div>' + panel(t('items'), items) +
        panel(t('photos'), ph.length ? '<div class="cf-photos">' + ph.map(function(a){ return '<a href="' + esc(a.url) + '" target="_blank" rel="noopener"><img src="' + esc((a.thumbnails && a.thumbnails.large && a.thumbnails.large.url) || a.url) + '" alt="" loading="lazy"></a>'; }).join('') + '</div>' : '');
    }).catch(function(e){ loading(false); if (e.message !== 'auth') fail(el, function(){ viewProject(id); }); });
  }

  /* My Statement */
  function viewStatement(){
    show('statement'); var el = $('cf-statement'); if (!data.statement) { el.innerHTML = ''; loading(true); }
    api('statement').then(function(d){
      loading(false); data.statement = d;
      var b = d.balanceDue || {}, ks = Object.keys(b).filter(function(k){ return b[k] > 0; });
      var bal = '<div class="cf-balances">' + (ks.length ? ks.map(function(k){ return '<div class="cf-card cf-bal" style="cursor:default"><div class="cf-bal-l">' + esc(t('balance')) + '</div><div class="cf-bal-v">' + money(b[k], k === 'UNKNOWN' ? '' : k) + '</div></div>'; }).join('')
        : '<div class="cf-card cf-bal" style="cursor:default"><div class="cf-bal-l">' + esc(t('balance')) + '</div><div class="cf-bal-v">' + esc(t('noBalance')) + '</div></div>') + '</div>';
      var rows = d.rows || [];
      var table = rows.length ? '<div class="cf-table-wrap"><table class="cf-table"><thead><tr><th>' + esc(t('project')) + '</th><th>' + esc(t('invoice')) + '</th><th>' + esc(t('invoiced')) + '</th><th>' + esc(t('payBy')) + '</th><th class="num">' + esc(t('amount')) + '</th><th>' + esc(t('status')) + '</th></tr></thead><tbody>' +
        rows.map(function(r){
          var st = r.paid || !r.open ? '<span class="cf-st-paid">' + esc(r.paid ? t('paid') : r.status || t('paid')) + '</span>' : r.overdueDays ? '<span class="cf-st-over">' + esc(t('overdue', { d: r.overdueDays })) + '</span>' : '<span class="cf-st-open">' + esc(t('open')) + '</span>';
          return '<tr><td><a href="#/project/' + esc(r.id) + '" style="color:#b4dd72;font-weight:800;text-decoration:none">AGC ' + esc(r.agc) + '</a><br><span class="cf-muted">' + esc(r.name) + '</span></td><td>' + esc(r.invoice) + '</td><td>' + esc(day(r.invoiced)) + '</td><td>' + esc(day(r.due)) + '</td><td class="num">' + money(r.amount, r.currency) + '</td><td>' + st + '</td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="cf-empty">' + esc(t('statementEmpty')) + '</div>';
      el.innerHTML = bal + '<section class="cf-panel">' + table + (ks.length ? '<div class="cf-row"><button type="button" class="cf-btn" data-go="pay">' + esc(t('makePayment')) + '</button></div>' : '') + '</section>';
    }).catch(function(e){ loading(false); if (e.message !== 'auth') fail(el, viewStatement); });
  }

  /* My Account */
  function viewAccount(){
    show('account'); var el = $('cf-account'); if (!data.me) { el.innerHTML = ''; loading(true); }
    api('me').then(function(d){
      loading(false); data.me = d; var m = d.me || {}, c = d.company || {};
      var name = [txt(m.NAME), txt(m['LAST NAME'])].filter(Boolean).join(' ');
      var phone = txt(m.Phone) + (txt(m['EXT:']) ? ' ext. ' + txt(m['EXT:']) : '');
      var web = txt(m.Website);
      el.innerHTML = '<div class="cf-grid2"><section class="cf-panel"><h2>' + esc(t('myAccount')) + '</h2>' + dl([
          [t('business'), esc(txt(m.BUSINESS))], [t('name'), esc(name)], [t('role'), esc(txt(m.ROLE))], [t('email'), esc(txt(m['EMAIL ADDRESS']))],
          [t('phone'), esc(phone)], [t('mobile'), esc(txt(m['Mobile / Direct']))], [t('address'), esc(txt(m['ADDRESS:']))],
          [t('website'), web ? '<a href="' + esc(/^https?:\/\//.test(web) ? web : 'https://' + web) + '" target="_blank" rel="noopener" style="color:#b4dd72">' + esc(web) + '</a>' : '']
        ]) + '<p class="cf-muted" style="margin:16px 0 0">' + esc(t('accountNote')) + '</p></section>' +
        '<section class="cf-panel"><h2>' + esc(t('terms')) + '</h2>' + (dl([[t('terms'), esc(txt(c['TERMS:']))], [t('payType'), esc(txt(c['PAYMENT TYPE']))]]) || '<div class="cf-muted">' + esc('Ask your project manager.') + '</div>') +
        '<div class="cf-row"><button type="button" class="cf-btn" data-go="pay">' + esc(t('makePayment')) + '</button></div></section></div>';
    }).catch(function(e){ loading(false); if (e.message !== 'auth') fail(el, viewAccount); });
  }

  /* ── menu tiles and sign out ── */
  function signOut(){
    var tk = token; keep(''); cache = {}; data = { me: null, projects: null, statement: null };
    gate({ type: 'agc_client_logout', token: tk }).catch(function(){});
    if (current) { current.classList.remove('is-in'); current.hidden = true; current = null; }
    lockShow('signin');
  }
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('#links [data-nav]'); if (!b) return;
    var v = b.getAttribute('data-nav'); if (v === 'site') return;
    e.preventDefault();
    setTimeout(function(){ try { if (window.setMenu) setMenu(false); } catch (x) {} if (v === 'signout') signOut(); else go(v); }, 0);
  });

  function start(){ $('cf-ver').textContent = 'Client Flow ' + VER; route(); if (!location.hash) location.hash = '#/home'; }

  /* ── boot ── */
  words();
  $('agc-lock-ver').textContent = 'Client Flow ' + VER;
  if (!CLIENT) { lockShow('bad'); return; }
  lockShow('checking');
  gate({ type: 'agc_client_ready' }).then(function(ms){ if (!handle(ms) && mode === 'checking') lockShow('signin'); })
    .catch(function(){ lockShow('signin', t('loadErr')); });
})();
