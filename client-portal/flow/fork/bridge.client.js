/* AGC CLIENT FLOW BRIDGE (P1, Dec 21 2026): the vendor portal's pages, fed with client data.
   No Airtable, ImgBB or other key is in this page. The vendor pages ask for Airtable records (api.airtable.com); this bridge
   answers every such call from AGC's own backend, /_functions/clientFlow (Wix backend/clientFlowApi.js), with the client's
   sign-in session ("Authorization: Bearer <token>"). That backend only answers with this client's own record and their own
   and copied projects, through its server allow-list (never installer names, installer pricing, internal notes or passwords).
   Clients cannot change anything through the pages: every write, upload and installer-only call is refused here, before
   anything leaves the browser. */
(function(){
  if (window.__agcBridge) return; window.__agcBridge = true;
  var FN = 'https://www.americangraphiccontractors.com/_functions';
  var DEV = false; try { DEV = /[?&]agcdev=1(&|$)/.test(window.parent.location.search) || /[?&]agcdev=1(&|$)/.test(location.search); } catch (e) {}
  if (DEV) FN += '-dev';
  var PROJ = 'tblziZ2NmNH2m3HfJ', INST = 'tblMBJZ7INhXhjDAC', CLOSE = 'tblHPffa25hrjdf03', STORES = 'tblmO5352IqyYu7Pd';
  var _fetch = window.fetch.bind(window);
  var token = '', waiters = [], told = false;
  window.addEventListener('message', function(e){
    if (e.source !== window.parent) return;
    var m = e.data;
    if (m && typeof m === 'object' && m.type === 'agc_session' && typeof m.token === 'string') {
      token = m.token; told = false; projCache = null; meCache = null;
      waiters.splice(0).forEach(function(f){ f(); });
    }
  });
  function needToken(){ return token ? Promise.resolve() : new Promise(function(res){ waiters.push(res); setTimeout(res, 20000); }); }
  function jres(obj, status){ return new Response(JSON.stringify(obj), { status: status || 200, headers: { 'Content-Type': 'application/json' } }); }
  function refuse(){ return jres({ error: { type: 'NOT_ALLOWED', message: 'This action is not available in Client Flow.' } }, 403); }
  function call(action, extra){
    return needToken().then(function(){
      var body = { action: action }; for (var k in (extra || {})) body[k] = extra[k];
      return _fetch(FN + '/clientFlow', { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token }, body: JSON.stringify(body) });
    }).then(function(r){
      if (r.status === 401 && !told) { told = true; try { window.parent.postMessage({ type: 'agc_session_expired' }, '*'); } catch (e) {} }
      return r.ok ? r.json() : Promise.reject(new Error('clientFlow ' + action + ' ' + r.status));
    });
  }
  /* Client Flow pages read client-only figures (statement, account) through this, never through Airtable shapes. */
  window.AGC_CLIENT_CALL = function(action, extra){ return call(action, extra); };
  function recIds(s){ return String(s || '').match(/rec[A-Za-z0-9]{14,17}/g) || []; }
  /* The client's own record, under the field names the vendor pages read (only what the client may see). */
  var meCache = null;
  function me(){
    if (meCache) return meCache;
    meCache = Promise.all([call('me'), projects()]).then(function(a){ var d = a[0] || {}, ids = (a[1] || []).map(function(p){ return p.id; });
      var m = d.me || {}, c = d.company || {};
      window.AGC_CLIENT_ME = { greeting: d.greeting || '', company: c, payUrl: d.payUrl || '' };
      return { id: (window.AGC_CLIENT_ID || ''), fields: {
        'FIRST NAME': m['NAME'] || String(d.greeting || '').replace(/^(Mr|Miss)\s+/, '') || '', 'SALUTATION': (String(d.greeting || '').match(/^(Mr|Miss)\b/) || [''])[0], 'NAME': m['NAME'] || '', 'LAST NAME': m['LAST NAME'] || '',
        'COMPANY': m['BUSINESS'] || '', 'COMPANY NAME': m['BUSINESS'] || '', 'ADDRESS': m['ADDRESS:'] || '',
        'EMAIL': m['EMAIL ADDRESS'] || '', 'PHONE': m['Phone'] || '', 'ROLE': m['ROLE'] || '', 'WEBSITE': m['Website'] || '',
        'INSTALLER STATUS': 'Active', 'I AGREE': true, 'PROJECTS': ids } };
    }).catch(function(e){ meCache = null; throw e; });
    return meCache;
  }
  /* The client's projects: already cleaned and allow-listed by the server, in AGC PROJECTS field names. */
  var projCache = null;
  function projects(){
    if (projCache) return projCache;
    projCache = (scope ? scoped(scope, 0, []) : call('projects').then(function(d){ window.AGC_CF_PEOPLE = d.people || []; try { if (window.AGC_CF_PEOPLE_READY) window.AGC_CF_PEOPLE_READY(); } catch (e) {} return d.projects || []; }))
      .then(function(l){ return l.map(vendorShape); }).catch(function(){ projCache = null; return []; });
    return projCache;
  }
  /* 0.3.5 (decision 1): the filter by person in My Projects. '' = my own projects, 'all' = the whole company, or a colleague's id.
     The server decides who is a colleague; this only asks. Home and ALFRED always stay on the signed-in person's own projects. */
  var scope = '';
  function scoped(who, page, got){
    return call('projects', { person: who, page: page }).then(function(d){ got = got.concat(d.projects || []); return d.more && page < 20 ? scoped(who, page + 1, got) : got; });
  }
  window.AGC_CF_SCOPE = function(who){ if (who === undefined) return scope; scope = String(who || ''); projCache = null; meCache = null; return scope; };
  /* The vendor pages group and colour a job by INSTALLER STATUS; for a client that is the client's own status
     (Pending, Scheduled, In Progress, Complete, Delayed, Cancelled), worked out on the server. */
  function vendorShape(p){
    var f = (p && p.fields) || {};
    f['INSTALLER STATUS'] = f['PROJECT STATUS'] || 'Pending';
    if (/delayed/i.test(f['PROJECT STATUS'] || '')) f['AGC DELAYED'] = true;
    /* 0.2.1 (relay recObkYdkQOZL3mZT): attachments come back as {url, filename, type, size, thumb}; the vendor page reads
       Airtable's thumbnails.large.url for the first-page picture of a PDF, so it is given that shape too. */
    Object.keys(f).forEach(function(k){
      var v = f[k]; if (!Array.isArray(v)) return;
      v.forEach(function(a){ if (a && typeof a === 'object' && a.url && a.thumb && !a.thumbnails) { a.thumbnails = { large: { url: a.thumb }, small: { url: a.thumb } }; if (/^image\//i.test(a.type || '')) a.thumbnails.full = { url: a.url }; } });   /* 0.2.2 (relay recc0Ruyi8BPjOzwM): full screen = the original picture, never the stretched 512 px copy */
    });
    return p;
  }
  var storeNames = {};
  function oneProject(id){
    return call('project', { projectId: id }).then(function(d){
      (d.stores || []).forEach(function(s){ storeNames[s.id] = s.name; });
      var p = vendorShape(d.project || { id: id, fields: {} });
      window.AGC_CLIENT_PROJECT = window.AGC_CLIENT_PROJECT || {}; window.AGC_CLIENT_PROJECT[id] = { items: d.items || [], itemColumns: d.itemColumns || [], photos: d.photos || [], stores: d.stores || [] };
      return p;
    });
  }
  async function airtable(url, init){
    var method = ((init && init.method) || 'GET').toUpperCase();
    if (method !== 'GET') return refuse();
    var u = new URL(url), parts = u.pathname.replace(/^\/v0\//, '').split('/'), formula = u.searchParams.get('filterByFormula') || '';
    if (parts[0] === 'meta') return jres({ tables: [{ id: PROJ, name: 'AGC PROJECTS', fields: [] }, { id: STORES, name: 'STORES', fields: [{ id: '', name: 'Name', type: 'singleLineText' }] }] });
    var table = parts[1], rec = parts[2];
    if (table === INST) { var one = await me(); return rec ? jres(one) : jres({ records: [one] }); }
    if (table === PROJ) {
      if (rec) { try { return jres(await oneProject(rec)); } catch (e) { return jres({ error: { type: 'NOT_FOUND' } }, 404); } }
      var all = await projects();
      var agc = formula.match(/\{AGC #\}\s*=\s*'((?:\\'|[^'])*)'/);
      if (agc) { var n = agc[1].replace(/\\'/g, "'"); return jres({ records: all.filter(function(p){ return String(p.fields['AGC #']) === n; }) }); }
      var want = /RECORD_ID\(\)/.test(formula) ? recIds(formula) : [];
      return jres({ records: want.length ? all.filter(function(p){ return want.indexOf(p.id) >= 0; }) : all });
    }
    if (table === CLOSE) return jres({ records: [] });   /* installer close-outs are never shown; approved photos come with the project */
    if (table === STORES && /RECORD_ID\(\)/.test(formula)) {
      return jres({ records: recIds(formula).filter(function(id){ return storeNames[id]; }).map(function(id){ return { id: id, fields: { Name: storeNames[id] } }; }) });
    }
    return jres({ records: [] });
  }
  /* Installer-only backend calls the vendor pages make (certifications, schema, SMS opt-in, uploads...): answered here, empty, never sent. */
  function backend(url, init){
    var name = (String(url).match(/\/_functions(?:-dev)?\/([A-Za-z]+)/) || [])[1] || '';
    if (name === 'alfredAsk') return _fetch(DEV ? url.replace(/\/_functions\//, '/_functions-dev/') : url, init);   /* ALFRED questions are logged, as in 0.1.2 */
    if (name === 'getProjects') return projects().then(function(r){ return jres({ records: r }); });
    if (name === 'getInstaller') return me().then(jres);
    if (name === 'getProject') { var id = (String(url).match(/rec[A-Za-z0-9]{14}/) || [''])[0]; return oneProject(id).then(jres); }
    var m = ((init && init.method) || 'GET').toUpperCase();
    return Promise.resolve(m === 'GET' ? jres({ records: [] }) : refuse());
  }
  window.fetch = function(input, init){
    var url = typeof input === 'string' ? input : ((input && input.url) || '');
    try {
      if (url.indexOf('https://api.airtable.com/v0/') === 0) return airtable(url, init);
      if (url.indexOf('https://content.airtable.com/v0/') === 0) return Promise.resolve(refuse());
      if (url.indexOf('https://api.imgbb.com/1/upload') === 0) return Promise.resolve(refuse());
      if (/^https:\/\/(www\.)?americangraphiccontractors\.com\/_functions(-dev)?\//.test(url)) return backend(url, init);
    } catch (e) { return Promise.reject(e); }
    return _fetch(input, init);
  };
})();
