"""Client Flow 0.2.x: the vendor portal (partner-portal/index.html) with client data and wording.
P1, Dec 21 2026 (Chris: "copy the vendor file"). Do not edit index.html by hand: run  python3 client-portal/flow/fork/build.py
Every change to the vendor file is a listed patch below; a patch that no longer matches stops the build (the vendor file moved on)."""
import os, re, sys, json
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
VER = open(os.path.join(HERE, 'VERSION')).read().strip()            # e.g. 0.2.0
BUILD = int(''.join(VER.split('.')[1:]).ljust(3, '0'))             # 0.2.0 -> 200 (version.json "v")
# Pinned vendor source (Humphrey, Dec 28 2026): the fork stays on vendor 6.401 (2df375c), the file it was made from, so later
# partner portal releases never break or change the client build by surprise. Set CF_VENDOR=file to build from today's vendor file.
import subprocess
VENDOR_REV = os.environ.get('CF_VENDOR', '2df375c')
src = open(os.path.join(ROOT, 'partner-portal', 'index.html'), encoding='utf-8').read() if VENDOR_REV == 'file' else \
      subprocess.run(['git', '-C', ROOT, 'show', VENDOR_REV + ':partner-portal/index.html'], capture_output=True, check=True).stdout.decode('utf-8')
vendor = re.search(r'var AGC_BUILD = (\d+);', src).group(1)
s = src
def sub(old, new, count=1, regex=False):
    global s
    n = len(re.findall(old, s)) if regex else s.count(old)
    if n != count: sys.exit(f'PATCH FAILED ({n} matches, want {count}): {old[:90]!r}')
    s = re.sub(old, new, s) if regex else s.replace(old, new)

# 1. The secure bridge: client data from /_functions/clientFlow only (bridge.client.js).
i = s.index('<script type="text/plain" id="agc-bridge-src">'); j = s.index('</script>', i)
s = s[:i] + '<script type="text/plain" id="agc-bridge-src">\n' + open(os.path.join(HERE, 'bridge.client.js')).read().replace('</script', '<\\/script') + '\n' + s[j:]

# 2. Sign-in always goes straight to the Client Flow gate (/_functions/clientFlowGate), inside Wix or on its own page.
#    The shell keeps its own message names (agc_partner_*); they are turned into the gate's (agc_client_*) and back.
sub("var SOLO = false, soloLink = '', soloCode = '', soloTok = '', soloBusy = false;",
    "var SOLO = false, soloLink = '', soloCode = '', soloTok = '', soloBusy = false, CF_INWIX = !!host;")
sub("    soloLink = (String(location.search).match(/rec[A-Za-z0-9]{14}/) || [''])[0];",
    "    SOLO = true;   /* Client Flow: always */\n"
    "    var CFP = {}; try { CFP = window.__CF_PARAMS || {}; } catch (e) {}\n"
    "    soloLink = (String(location.search).match(/rec[A-Za-z0-9]{14}/) || String(CFP.client || '').match(/rec[A-Za-z0-9]{14}/) || [''])[0];")
sub("    try { soloCode = String(new URLSearchParams(location.search).get('code') || '').slice(0, 100); } catch (e) {} } catch (e) {}",
    "    try { soloCode = String(new URLSearchParams(location.search).get('code') || CFP.code || '').slice(0, 100); } catch (e) {} } catch (e) {}")
sub("    var body = {}; for (var k in msg) body[k] = msg[k]; body.partner = soloLink;",
    "    var body = {}; for (var k in msg) body[k] = msg[k]; body.type = String(t).replace(/^agc_partner_/, 'agc_client_'); body.client = soloLink;")
sub("'/partnerGate', { method: 'POST'", "'/clientFlowGate', { method: 'POST'")
sub("(d && d.messages || []).forEach(function(m){ if (m && m.type === 'agc_partner_init' && m.token) soloTok = m.token; try { fromHost(m); } catch (e) {} });",
    "(d && d.messages || []).forEach(function(m){ if (m && m.type) m.type = String(m.type).replace(/^agc_client_/, 'agc_partner_'); if (m && m.type === 'agc_partner_init' && m.token) { soloTok = m.token; window.AGC_CLIENT_ID = m.recordId || ''; } try { fromHost(m); } catch (e) {} });")
sub("  try { if (SOLO && !matchMedia('(max-width:700px)').matches) document.documentElement.classList.add('agc-solo-tab'); } catch (e) {}",
    "  try { if (SOLO && !CF_INWIX && !matchMedia('(max-width:700px)').matches) document.documentElement.classList.add('agc-solo-tab'); } catch (e) {}")

# 3. Build number, version check and names.
sub(f'var AGC_BUILD = {vendor};', f'var AGC_BUILD = {BUILD}; window.AGC_CLIENT_FLOW = "{VER}";')
sub('<title>AGC Partner Portal</title>', '<title>AGC Client Flow</title>')
sub("var t = String(AGC_BUILD).replace(/^(\\d)(\\d{3})$/, '$1.$2');", "var t = 'Client Flow ' + String(window.AGC_CLIENT_FLOW || AGC_BUILD);")

# 4. ALFRED in the shell: client data only, no installer services, no AI (the AI step waits on Chris, relay recyLfE6ToGaRjFfX).
sub("      var get = function(name){ return fetch(fn + '/' + name, { headers: { Authorization: 'Bearer ' + tok }, credentials: 'omit' }).then(function(r){ if (!r.ok) throw new Error(name + ' ' + r.status); return r.json(); }); };\n"
    "      var p = Promise.all([get('getInstaller'), get('getProjects')]).then(function(a){ return { installer: a[0] || {}, projects: (a[1] && a[1].records) || [] }; });",
    "      var get = function(action){ return fetch(fn + '/clientFlow', { method: 'POST', headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ action: action }), credentials: 'omit' }).then(function(r){ if (!r.ok) throw new Error(action + ' ' + r.status); return r.json(); }); };\n"
    "      var p = Promise.all([get('me'), get('projects'), get('statement').catch(function(){ return {}; })]).then(function(a){ var m = (a[0] && a[0].me) || {}; return { installer: { id: window.AGC_CLIENT_ID || '', fields: { 'FIRST NAME': m['NAME'] || '', 'SALUTATION': (String((a[0] && a[0].greeting) || '').match(/^(Mr|Miss)\\b/) || [''])[0], 'COMPANY NAME': m['BUSINESS'] || '' } }, projects: (a[1] && a[1].projects) || [], client: { me: a[0] || {}, statement: a[2] || {} } }; });")
sub("return { installer: d.installer, projects: d.projects, steps: steps, open:", "return { client: d.client, installer: d.installer, projects: d.projects, steps: steps, open:")
OFF = """<script>
/* CLIENT FLOW (P1, Dec 21 2026): the vendor shell's installer services are switched off here. ALFRED answers from the client's own
   data only (AGC_ALFRED_DATA above, through /_functions/clientFlow); no AI service, no installer context, time off or ratings calls. */
(function(){
  window.AGC_ALFRED_CALL = function(){ return Promise.resolve({}); };
  window.AGC_PORTAL_EXTRAS = function(){ return Promise.resolve(null); };
  window.AGC_ALFRED_AI = function(){ return Promise.reject(new Error('Client Flow: no AI step')); };
  window.AGC_ALFRED_SPEAK = function(){ return Promise.resolve(''); };
  window.AGC_FIELDOPS_AI_URL = 'about:blank';
  window.AGC_PORTAL_TIMEOFF = { list: function(){ return Promise.resolve({ records: [], agcClosed: [] }); }, add: function(){ return Promise.reject(new Error('not in Client Flow')); }, remove: function(){ return Promise.reject(new Error('not in Client Flow')); } };
})();
</script>
"""
k = s.rindex('</body>'); s = s[:k] + OFF + s[k:]

# 5. Page layers: each vendor page (text/plain template) gets the client layer just before its own </body>.
def page_layer(pid, fname):
    global s
    i = s.index('<script type="text/plain" id="%s">' % pid); j = s.index('</script>', i)
    blk = s[i:j]; k = blk.rindex('</body>')
    s = s[:i] + blk[:k] + open(os.path.join(HERE, fname), encoding='utf-8').read().replace('/*GALLERY*/', open(os.path.join(HERE, 'photos.client.js'), encoding='utf-8').read()) + blk[k:] + s[j:]
page_layer('agc-page-home', 'home.client.html')
# 7. My Projects: the section list and the nav pass through the client layer (projects.client.html) before they are drawn.
def sub_in(pid, old, new, count=1):
    global s
    i = s.index('<script type="text/plain" id="%s">' % pid); j = s.index('</script>', i); blk = s[i:j]
    n = blk.count(old)
    if n != count: sys.exit(f'PATCH FAILED in {pid} ({n} matches, want {count}): {old[:90]!r}')
    s = s[:i] + blk.replace(old, new) + s[j:]
sub_in('agc-page-projects', " // Render nav: tab switchers + section buttons (all in one list, no pinned bottom)\n",
       " try{ if(window.AGC_CF_SECTIONS) window.AGC_CF_SECTIONS(sections,p); }catch(e){ console.warn('cf sections',e); }\n // Render nav: tab switchers + section buttons (all in one list, no pinned bottom)\n")
sub_in('agc-page-projects', " const _navItems=[\n   {id:'nav-layouts'", " const _navItems=(window.AGC_CF_NAV||function(x){return x;})([\n   {id:'nav-layouts'")
sub_in('agc-page-projects', "    icon:'<span class=\"d-nav-icon\">📸</span>'}\n ];", "    icon:'<span class=\"d-nav-icon\">📸</span>'}\n ]);")
page_layer('agc-page-projects', 'projects.client.html')
# Phone tab plate: icons and colours for the client sections (Items, Pricing, Photos; Photos uses the Closeout camera).
CAM = '<path d="M3.8 6.4h3.4l1.7-2.5h6.2l1.7 2.5h3.4A2.2 2.2 0 0 1 22.4 8.6v10.2a2.2 2.2 0 0 1-2.2 2.2H3.8a2.2 2.2 0 0 1-2.2-2.2V8.6a2.2 2.2 0 0 1 2.2-2.2z"/><circle cx="12" cy="13.6" r="4.2" fill="#131519"/><circle cx="12" cy="13.6" r="2.3"/>'
sub_in('agc-page-projects', "    'nav-closeout':'" + CAM[:40],
       "    'nav-items':'<rect x=\"3\" y=\"2.4\" width=\"18\" height=\"19.6\" rx=\"2.4\"/><path fill=\"none\" stroke=\"#131519\" stroke-width=\"2\" stroke-linecap=\"round\" d=\"M7.4 8h.01M11 8h6M7.4 12.4h.01M11 12.4h6M7.4 16.8h.01M11 16.8h6\"/>',\n"
       "    'nav-pricing':'<circle cx=\"12\" cy=\"12\" r=\"10.4\"/><path fill=\"none\" stroke=\"#131519\" stroke-width=\"2.1\" stroke-linecap=\"round\" d=\"M15.2 8.6c-.6-1-1.8-1.6-3.2-1.6-1.9 0-3.2 1-3.2 2.4 0 3.2 6.6 1.7 6.6 5 0 1.5-1.4 2.6-3.4 2.6-1.5 0-2.8-.7-3.4-1.8M12 5.2v1.8M12 17v1.8\"/>',\n"
       "    'nav-cfphotos':'" + CAM + "',\n    'nav-closeout':'" + CAM[:40])
sub_in('agc-page-projects', "'nav-closeout':[R,B,G,Y]};", "'nav-closeout':[R,B,G,Y],'nav-items':[G,Y,R,B],'nav-pricing':[B,Y,G,R],'nav-cfphotos':[R,B,G,Y]};")
# 0.5.0: the phone's title over a section says the client's section, with its icon; no 'Which form?' button
sub_in('agc-page-profile', "lab=act?({1:'Basic Info',2:'Contract',3:'Banking',4:'Insurance',5:'US Tax Forms'}[act.dataset.step]||''):'';\n    var sp=",
       "lab=act?({1:'My Details',2:'My Statement',3:'Make a Payment',4:'My Locations',5:'Credit Application'}[act.dataset.step]||''):'', lab0=({1:'Basic Info',2:'Contract',3:'Banking',4:'My Portal',5:'Banking'})[act?act.dataset.step:0]; try{ if(window.AGC_CF_T) lab=AGC_CF_T(lab); }catch(e){}\n    var sp=")
sub_in('agc-page-profile', "var h=mk?mk(lab):'';", "var h=mk?mk(lab0):'';")
sub_in('agc-page-profile', "    if(act&&act.dataset.step==='5'){ if(!wb){", "    if(false){ if(!wb){")
sub_in('agc-page-profile', "t.classList.toggle('m241-tax',!!(act&&act.dataset.step==='5'));", "")
page_layer('agc-page-profile', 'locations.client.html')   # My Locations, the globe; account.client.html opens it
page_layer('agc-page-profile', 'account.client.html')
# 6. Shell: pages ask for the payment pop-up (the website's own, Stripe CAD / USD + bank details request); the portal never takes card or bank details.
k = s.rindex('</body>'); s = s[:k] + """<script>
window.addEventListener('message', function(e){ var m = e.data; if (!m || m.type !== 'agc_client_pay') return;
  var ok = false; try { ok = [].some.call(document.querySelectorAll('iframe'), function(f){ return f.contentWindow === e.source; }); } catch (x) {}
  if (!ok) return; var a = document.querySelector('[data-pay]'); if (a) a.click(); });
</script>
""" + s[k:]

# 7b. A notice that comes with the sign-in (staff view only) shows in the top bar (0.4.3). Nobody else gets one.
sub("        if (m.firstName) gate.name = String(m.firstName).trim().split(/\\s+/)[0];\n        recordId = m.recordId;",
    "        if (m.firstName) gate.name = String(m.firstName).trim().split(/\\s+/)[0];\n        try { window.AGC_CF_NOTICE(m.notice); } catch (e) {}\n        recordId = m.recordId;")
k = s.rindex('</body>'); s = s[:k] + """<style id="cf-notice-css">
#cf-notice{position:fixed;z-index:2147482000;top:19px;right:158px;max-width:430px;padding:7px 14px;border-radius:12px;border:1px solid rgba(242,179,61,.55);background:#0b0c0e;color:#F2B33D;font:700 12.5px/1.3 'Wix Madefor Display',Arial,sans-serif;pointer-events:none;opacity:0;transition:opacity 1.4s ease}
#cf-notice.on{opacity:1}
@media (max-width:1199px){#cf-notice{top:auto;bottom:84px;left:50%;right:auto;transform:translateX(-50%);width:max-content;max-width:calc(100vw - 32px);text-align:center}}
</style><script>
window.AGC_CF_NOTICE = function(t){ var e = document.getElementById('cf-notice'); if (!t) { if (e) e.remove(); return; }
  if (!e) { e = document.createElement('div'); e.id = 'cf-notice'; e.setAttribute('role', 'status'); document.body.appendChild(e); } e.textContent = String(t).slice(0, 200);
  setTimeout(function(){ e.classList.add('on'); }, 1800); if (innerWidth < 1200) setTimeout(function(){ e.classList.remove('on'); }, 14000); };
</script>
""" + s[k:]

# 8. Shell wording and menu for clients: My Profile is My Account; installer tiles (upload invoice, service area, Site Monkey) are off; My Calendar is the client's own since 0.5.0.
sub("profile: 'My Profile' };", "profile: 'My Account' };")
sub("vtPut(pf, ps, true, 'My Profile')", "vtPut(pf, ps, true, 'My Account')")
sub('<span class="ap-t">My Profile</span>', '<span class="ap-t">My Account</span>')
sub("'My Profile': 'This is your profile. Work through the steps, from basic info to tax forms, so AGC can send you work and pay you.'",
    "'My Account': 'This is your account. Your details, your statement, your payments and your locations, all in one place.'")
sub('"My Profile": ["Five steps. Fewer than most ladders, and a lot less wobbly.", "Think of it as a very short obstacle course."]',
    '"My Account": ["All the paperwork, none of the paper.", "Everything in one place. Even the invoices, sadly."]')
_c = "This is your calendar. Your scheduled installs show on their dates, and you can add your time off here too.'"
if s.count(_c) != 3: sys.exit('PATCH FAILED: calendar lines')
s = s.replace(_c, "This is your calendar. Your install dates are all here. Tap one to open the project.'")
sub("You have no installs scheduled right now. You can add your time off here so we plan around it.'", "You have no installs scheduled right now. They show here as soon as a date is set.'")
sub('"My Calendar": ["Your time off goes in here too, and yes, I will respect it.", "Blocking a weekend off is allowed. Encouraged, even."]', '"My Calendar": ["Dates only. The ladders stay with us.", "No reminders about dentists, I promise."]')
k = s.rindex('</body>'); s = s[:k] + """<style id="cf-shell-menu">
/* CLIENT FLOW: installer tiles are not in the client menu */
#links [data-nav="invoice"],#links [data-nav="area"],#links a.ap[href*="sitesurvey"]{display:none!important}
</style>
""" + s[k:]

# 9. Words: Partner Portal is Client Flow everywhere a client reads it; Home's greeting lines speak to clients, not installers.
def shell_replace(old, new):
    global s
    pages = [(m.start(), s.index('</script>', m.end())) for m in re.finditer(r'<script type="text/plain" id="agc-(?:page-[a-z]+|bridge-src|alf3d-src)"', s)]
    out, pos, n = [], 0, 0
    for a, b in pages + [(len(s), len(s))]:
        seg = s[pos:a]; n += seg.count(old); out.append(seg.replace(old, new)); out.append(s[a:b]); pos = b
    s = ''.join(out)
    return n
if shell_replace('Partner Portal', 'Client Flow') < 4: sys.exit('PATCH FAILED: shell Partner Portal wording')
sub_in('agc-page-home', 'title="AGC Partner Portal version"', 'title="Client Flow version"')
sub_in('agc-page-projects', 'Click any project from the sidebar to view details, map, files and submit your closeout.', 'Click any project from the sidebar to view details, map, files and pricing.')
sub_in('agc-page-projects', "if(hl)hl.textContent='AGC Partner Portal';", "if(hl)hl.textContent='AGC Client Flow';")
sub_in('agc-page-projects', '<p class="top-label" id="header-top-label">AGC Partner Portal</p>', '<p class="top-label" id="header-top-label">AGC Client Flow</p>')
sub_in('agc-page-home', "var tail={snow:['Keep the ladder feet dry.','Good day to double check your drive times.','Bundle up out there.'],rain:['Good day for the indoor installs.','Keep the vinyl dry.','Rain gear in the truck?'],",
       "var tail={snow:['Bundle up out there.','Stay warm today.'],rain:['Good day to stay dry.','Grab an umbrella.'],")
sub_in('agc-page-home', "storm:['Stay off the lifts until it passes.','Safety first on the high work today.'],fog:['Take it easy on the road.'],clear:['Great day for sign work.','Perfect install weather.','Nice day to be on a ladder.'],cloud:['Decent day for installs.','No glare on the vinyl today.']}[k];",
       "storm:['Our crews stay off the lifts until it passes.'],fog:['Take it easy on the road.'],clear:['Great day for an install.','Nice day out there.'],cloud:['Decent day out there.']}[k];")
sub_in('agc-page-home', "if(cold)tail=['Cold one. Warm the vinyl before you apply it.','Cold one, so watch the adhesive temps.','Layer up today.'];if(hot)tail=['Hot one. Water and shade breaks.','Hot one, so watch the vinyl stretch.'];",
       "if(cold)tail=['Cold one. Layer up today.'];if(hot)tail=['Hot one. Stay cool out there.'];")
sub_in('agc-page-home', ". Careful with the big panels and the lifts.'", ". Our crews plan around it.'")
sub_in('agc-page-home', "' Plan your outdoor work around it.':''", "' Our crews plan around it.':''")
sub_in('agc-page-home', "'Coffee first, then the jobs.'", "'Coffee first, then the projects.'")
sub_in('agc-page-home', "'Midday break? Your jobs are right here.'", "'Midday break? Your projects are right here.'")
sub_in('agc-page-home', "'Late check in. Your jobs are right here.'", "'Late check in. Your projects are right here.'")
sub_in('agc-page-home', "job.push('Your profile is '+D.steps+' of 5 done. Finish it so we can send you more work.');", "void 0;")

# 10. French and Spanish: the language layer runs in the shell and in each page (i18n.client.js) and follows the browser's language; no switch.
I18N = open(os.path.join(HERE, 'i18n.client.js'), encoding='utf-8').read()
for pid in ('agc-page-home', 'agc-page-projects', 'agc-page-profile'):
    i = s.index('<script type="text/plain" id="%s">' % pid); j = s.index('</script>', i); blk = s[i:j]; k = blk.index('</head>')
    s = s[:i] + blk[:k] + '<script id="cf-i18n">' + I18N.replace('</script', '<\\/script') + '<\\/script>\n' + blk[k:] + s[j:]
k = s.rindex('</body>'); s = s[:k] + '<script id="cf-i18n">' + I18N + '</script>\n' + s[k:]   # 0.2.1 (relay recMnWFQ2EL4ZKOQp): no EN/FR/ES switch, like the partner portal

s = s.replace('<!DOCTYPE html>', f'<!DOCTYPE html>\n<!-- AGC CLIENT FLOW {VER}: built from the vendor portal {vendor[0]}.{vendor[1:]} by client-portal/flow/fork/build.py. Do not edit by hand. -->', 1)
# 11. Layouts & Plans pictures (relay recObkYdkQOZL3mZT, client portal only since the vendor went back to 6.401 on Dec 21, 2df375c):
#     every screen shows Airtable's first-page picture of a PDF at once; on desktop the main view then fades to the sharp PDF page
#     (pdf.js), and keeps the picture if the PDF can't be read (relay recc0Ruyi8BPjOzwM: no fuzzy big view).
sub_in('agc-page-projects',
       "      if(!phone()||!canvasEl) return rp.apply(this,arguments);\n      if(canvasEl.dataset.isThumb==='1'||!canvasEl.getClientRects().length){ canvasEl.dataset.agcSkipped='1'; return Promise.resolve(); }   /* hidden strip */\n",
       "      /* Client Flow 0.2.2: Airtable's picture on every screen, then the sharp page on desktop (window.cfSharp, projects.client.html) */\n"
       "      window.__cfRp=rp;\n"
       "      if(!canvasEl) return rp.apply(this,arguments);\n"
       "      if(phone()&&(canvasEl.dataset.isThumb==='1'||!canvasEl.getClientRects().length)){ canvasEl.dataset.agcSkipped='1'; return Promise.resolve(); }   /* hidden strip (phones) */\n")
sub_in('agc-page-projects',
       "            g.fillStyle='#1c1c1c'; g.fillRect(0,0,canvasEl.width,canvasEl.height); g.imageSmoothingQuality='high';\n",
       "            if(canvasEl.dataset.isThumb==='1'){ k=Math.max(canvasEl.width/im.naturalWidth,canvasEl.height/im.naturalHeight); w=im.naturalWidth*k; h=im.naturalHeight*k; }   /* strip tiles fill their square */\n"
       "            g.fillStyle='#1c1c1c'; g.fillRect(0,0,canvasEl.width,canvasEl.height); g.imageSmoothingQuality='high';\n")
sub_in('agc-page-projects',
       "canvasEl.dataset.rendered='1'; }catch(e){} im.src=''; done(); };",
       "canvasEl.dataset.rendered='1'; }catch(e){} im.src=''; try{ if(!phone()&&canvasEl.dataset.isThumb!=='1'&&window.cfSharp) window.cfSharp(url,canvasEl); }catch(e){} done(); };")

# 12. PM title (relay recZUiHAwer2XBVaB, Dec 22): clients see the PM as Client Success Manager (same wording as PM SETTINGS row title.client).
sub_in('agc-page-projects', '>AGC Project Manager</div>', '>Client Success Manager</div>')

# 13. Banking 'Saved.' line (6.405, Dec 23 2026, relay rec1tnxl6EK1yN08Q: nobody phones), carried into the fork as a patch.
sub_in('agc-page-profile', "      saved: 'Saved. For your security, AGC confirms bank changes with you by phone before the next payment.',\n",
       "      saved: (function(){ let l='en'; try{ const docs=[document]; try{ if(window.parent&&window.parent!==window) docs.push(window.parent.document); }catch(e){} for(const d of docs){ const el=d.querySelector('[data-lang]'); const v=el&&String(el.getAttribute('data-lang')||'').slice(0,2).toLowerCase(); if(v==='fr'||v==='es'){ l=v; break; } } }catch(e){}\n"
       "        /* 6.405 (Dec 23 2026, P2, relay rec1tnxl6EK1yN08Q, Chris: 'that's not true', nobody phones): plain fact, EN / FR / ES */\n"
       "        return ({ en: 'Saved. AGC Accounting has your new bank details.', fr: 'Enregistré. La comptabilité d’AGC a vos nouvelles coordonnées bancaires.', es: 'Guardado. Contabilidad de AGC ya tiene sus nuevos datos bancarios.' })[l]; })(),\n")

# 14. ALFRED for Clients (Humphrey, Dec 28 2026, relay recrt7TVy9YDrRI0y): the vendor ALFRED's installer quick buttons, welcome, jokes and
#     answer engine are replaced by alfred.client.js (client questions, client answers from the client's own data, EN / FR / ES,
#     every question logged in ALFRED Q&A as ALFRED for Clients). It loads right after the vendor engine, before the chat is built.
ALF = open(os.path.join(HERE, 'alfred.client.js'), encoding='utf-8').read()
# the client's sign-in token for the AI step only (alfred-clients worker), never stored
sub("  var alfData = null, alfAt = 0, alfTok = '';", "  var alfData = null, alfAt = 0, alfTok = '';\n  window.AGC_CF_TOKEN = function(){ return gate.open && gate.token ? gate.token : ''; };")
sub("  return { answer: answer, back: back };\n})();\n\n</script>\n<script>/* WEBSITE · ALFRED",
    "  return { answer: answer, back: back };\n})();\n\n</script>\n<script id=\"cf-alfred\">\n" + ALF.replace('</script', '<\\/script') + "\n</script>\n<script>/* WEBSITE · ALFRED")
sub("function chipIds(){var on=onScreen(),", "function chipIds(){if(window.AGC_CF_CHIPS)return AGC_CF_CHIPS(onScreen());var on=onScreen(),")
sub("set('hello',['Welcome in. You’ve just unlocked the full ALFRED.',", "set('hello',window.AGC_CF_HELLO?AGC_CF_HELLO():['Welcome in. You’ve just unlocked the full ALFRED.',")
sub("  return ['Hey '+(n||'there')+', welcome in. You just unlocked the FULL ALFRED.',", "  if(window.AGC_CF_UNLOCK)return AGC_CF_UNLOCK(n);\n  return ['Hey '+(n||'there')+', welcome in. You just unlocked the FULL ALFRED.',")
sub("scope:window.AGC_ALFRED_PORTAL?'installer-portal':SCOPE", "scope:window.AGC_ALFRED_PORTAL?(AGC_ALFRED_PORTAL.client?'client-portal':'installer-portal'):SCOPE")

# 15. Live test fixes (Humphrey, Dec 28 2026, relay recDBOBivDrEF9UsW, Test Testerson on 0.2.5):
#     a) Shipping 'Date shipped' showed the day before (a date-only value read as UTC midnight): read it as noon, local time.
sub_in('agc-page-projects',
       "const safeDate=d=>{if(!d)return '';try{return new Date(d).toLocaleDateString('en-CA',",
       "const safeDate=d=>{if(!d)return '';try{return new Date(/^\\d{4}-\\d{2}-\\d{2}$/.test(String(d).trim())?String(d).trim()+'T12:00:00':d).toLocaleDateString('en-CA',")
#     b) The installer's 'Received / Issues with shipment' buttons are not for clients: the right column stays empty and hidden.
sub_in('agc-page-projects',
       "function _shippingSetAction(action){\n const el=document.getElementById('shipping-right');\n if(!el)return;\n",
       "function _shippingSetAction(action){\n const el=document.getElementById('shipping-right');\n if(!el)return;\n el.innerHTML=''; el.style.display='none'; return;   /* Client Flow: installers confirm receipt, clients don't */\n")
sub_in('agc-page-projects', "'. When it lands, tap Received, or Issues if anything is wrong.'", "'. Your installer confirms it when it lands.'")

# 16. REMOVED (Humphrey, Dec 29 2026, Chris's SECURITY rule, relay rec6nL5c5WRXSWWy8): a refresh or leaving the page signs the client out,
#     exactly like the partner portal. The sign-in token lives in this page's memory only: never hand it to the Wix page, never store it.

# 17. 'This link is no longer working' after the page reloads itself (Humphrey, Dec 28 2026, live test): when Client Flow reloads inside the
#     Wix box, the Wix page can no longer hand the link over (its channel to the box is gone), so the box opens with no client and no code.
#     The link (client + code only, never the sign-in) is remembered in the box's window name, which survives the box reloading itself.
sub("    var CFP = {}; try { CFP = window.__CF_PARAMS || {}; } catch (e) {}\n",
    "    var CFP = {}; try { CFP = window.__CF_PARAMS || {}; } catch (e) {}\n"
    "    try { var WN = /^agccf:/.test(window.name || '') ? JSON.parse(window.name.slice(6)) : {};\n"
    "      if (/rec[A-Za-z0-9]{14}/.test(String(CFP.client || ''))) window.name = 'agccf:' + JSON.stringify({ client: String(CFP.client).slice(0, 40), code: String(CFP.code || '').slice(0, 100), lang: String(CFP.lang || '').slice(0, 5) });\n"
    "      else if (WN && /^rec[A-Za-z0-9]{14}$/.test(String(WN.client || ''))) { CFP = { client: WN.client, code: String(WN.code || ''), lang: String(WN.lang || '') }; } } catch (e) {}\n")

# 18. Sign out in the phone menu (Chris, Dec 28 2026, relay recivmAfoyHGfSpWW): the partner portal hides Sign out on phones (6.256);
#     clients get it back, last in the grid, only while signed in. Desktop is unchanged. The tile is the portal's own Sign out
#     (gateSignOut: the server ends the session on every device, the page reloads to sign in).
k = s.rindex('</body>'); s = s[:k] + """<style id="cf-phone-signout">
@media (max-width:700px){ html:not(.agc-locked) .links.apps .agc-ap-out{display:flex!important;order:10} }
</style>
""" + s[k:]

# 19. AGC LOGO (Archibald, Dec 30 2026, relay recIcH6SX5oMdIqle): the one dimensional spinning mark, same snippet as the partner portal of today.
cur = open(os.path.join(ROOT, 'partner-portal', 'index.html'), encoding='utf-8').read()
i = cur.index('<style id="agc-logo3d">'); j = cur.index('</script>', i) + len('</script>\n'); LOGO = cur[i:j]
k = s.rindex('</body>'); s = s[:k] + LOGO + s[k:]
IMG = 'https://raw.githubusercontent.com/christo2345/agc-website/main/brand/agc-logo-spin-3d-web.webp'
sub('<img src="https://i.imgur.com/ymL7ry3.png" alt="AGC"/>', '<img src="' + IMG + '" alt="AGC"/>')
sub(r'<img class="top-bar-logo" src="data:image/webp;base64,[^"]+" alt="AGC" />', '<img class="top-bar-logo" src="' + IMG + '" alt="AGC" />', regex=True)

# 20. CREDIT APPLICATION (Humphrey, Dec 31 2026, relay rec0uk77fCfp2p91H): the last step of My Account opens the credit form inside the portal (account.client.html).
#     The shell only says whether the step is on, and writes the form into its frame from here: Google's robot check needs the box's own address,
#     and a document written by the shell takes the shell's address. CREDIT_LIVE = False: Test Testerson only. At launch: True, nothing else.
CREDIT_LIVE = False
sub("  var alfData = null, alfAt = 0, alfTok = '';\n", "  var alfData = null, alfAt = 0, alfTok = '';\n"
    "  window.AGC_CF_CREDIT = function(){ var id = String(window.AGC_CLIENT_ID || ''); return !!(gate.open && gate.token && /^rec[A-Za-z0-9]{14}$/.test(id)" + ("" if CREDIT_LIVE else  " && id === 'reckgKTMZzDhuCFKN'") + "); };\n"
    "  window.AGC_CF_TESTER = function(){ return !!(gate.open && gate.token && window.AGC_CLIENT_ID === 'reckgKTMZzDhuCFKN'); };\n"
    "  window.AGC_CF_WRITE = function(frame, html){ setTimeout(function(){ var d = frame.contentDocument; d.open(); d.write(html); d.close(); }, 0); };\n")
# 0.5.0: five steps (My Team is gone), so Credit Application is step 5, with a card icon, and My Locations (4) wears a map pin.
def step_icon(n, paths):
    global s
    i = s.index('<div class="step-btn locked" data-step="%d"' % n); j = s.index('</svg>', s.index('<svg viewBox="0 0 24 24"', i)); g = s.index('>', s.index('<svg viewBox="0 0 24 24"', i)) + 1
    s = s[:g] + paths + s[j:]
step_icon(4, '<path d="M12 21.5s7.2-6.6 7.2-12A7.2 7.2 0 0 0 4.8 9.5c0 5.4 7.2 12 7.2 12z"/><circle cx="12" cy="9.5" r="2.6"/>')
step_icon(5, '<rect x="2.5" y="5" width="19" height="14" rx="2.4"/><line x1="2.5" y1="10" x2="21.5" y2="10"/><line x1="6.5" y1="15" x2="10.5" y2="15"/>')

# 22. STARTS QUIET (Chris, Jan 1 2027, relay recuRTv8OtHBLcvBp): no sound on any visit until the sound switch itself is pressed.
sub("""var userOff=false,isPortal=!!document.getElementById('agc-view-home')||/partner-portal/.test(location.pathname)||!!document.querySelector('script[id^="agc-page-"]');
if(pref()&&!isPortal){waiting=true;btn.classList.add('wait')}""",
    "var userOff=false,isPortal=false;   /* Client Flow: always quiet on load, only a press on the sound switch turns it on (Chris, Jan 1 2027) */")

# 23. MY LOCATIONS, THE GLOBE (Archibald, Jan 1 2027, relay recF9RNGelyrWLoXn): My Account gets the public Mapbox key too, and only that one.
sub("    if (keys && name !== 'profile') post(name, { type: 'agc_keys', keys: keys });", "    if (keys && name !== 'profile') post(name, { type: 'agc_keys', keys: keys });\n    if (keys && keys.mapbox && name === 'profile') post(name, { type: 'agc_keys', keys: { mapbox: keys.mapbox } });")
sub("    ['home', 'projects'].forEach(function(n){\n      if (!started[n]) return;\n      if (ridSent[n]) restart(n);", "    if (started.profile && keys.mapbox) post('profile', { type: 'agc_keys', keys: { mapbox: keys.mapbox } });\n    ['home', 'projects'].forEach(function(n){\n      if (!started[n]) return;\n      if (ridSent[n]) restart(n);")

out = os.path.join(HERE, 'index.html'); open(out, 'w', encoding='utf-8').write(s)
json.dump({'v': BUILD}, open(os.path.join(HERE, 'version.json'), 'w'))
# 21. Sign-in logo without the flickering square, and the mini-cards and the next view grow as one (Chris, Dec 31 2026, relay recgcowEpq4ZdUfoE).
#     Same change as AGC Flow 6.420, kept as a patch because the fork stays on vendor 6.401.
subprocess.run(['patch', '-s', '--no-backup-if-mismatch', out, os.path.join(HERE, 'smooth.diff')], check=True)
print('built', out, len(s), 'bytes, Client Flow', VER, '(build', BUILD, ') from vendor', vendor)
