// 🚀 ROCKET ONLY WHEN THE JOB HAS STARTED v1 (Humphrey 6.3, Dec 30 2026, Chris by voice, relay recumA9XAPxBMTw2P): the 'Mission update' picture is only for a job that is under way:
//    work in progress or later, a confirmed install date that is today or past, or a master with a location like that. The stage comes from AGC PROJECTS, never from the words in the email.
//    Not started + we need something = 'Quick question'. Not started + nothing needed = ROCKET_ELSE. Works on every client draft this script makes, ready-made emails too. Any error = the draft leaves as it was made.
{ const __rkF = globalThis.fetch, ROCKET_ELSE = ['project-update', 'Project update', 'Project update.'];
  const s = v => (v == null ? '' : String(v)).trim(), RK = /agc-hero-mission-update(?:-v\d+)?(-phone)?\.gif/;
  const day = () => new Date(Date.now() - 6 * 36e5).toISOString().slice(0, 10);   // Mexico City date
  const on = r => { const st = s(r.getCellValueAsString('fldLpwJGWII49fUGk')).toUpperCase(), d = s(r.getCellValue('fldA1kSKZSDYL7mpp')).slice(0, 10), due = !!d && d <= day();
    if (/CANCELLED/.test(st)) return false;
    if (/WORK IN PROGRESS|COMPLETION PHOTOS|NEW PHOTOS|NEED INVOICE|REVISED INVOICE|INVOICE RECEIVED|INVOICE NEVER|PAID/.test(st)) return true;
    return due && /VERBALLY CONFIRMED|CONFIRMED BY EMAIL|CONFIRMED VIA PORTAL|ISSUES|NO CHARGE/.test(st); };
  const started = async agc => { const q = await base.getTable('tblziZ2NmNH2m3HfJ').selectRecordsAsync({fields: ['fldun3cFC3XoZgKbq', 'fldX3JuLARQL4lEek', 'fldA1kSKZSDYL7mpp', 'fldLpwJGWII49fUGk']});
    const r = q.records.find(x => s(x.getCellValueAsString('fldun3cFC3XoZgKbq')) === agc); if (!r) return false;
    return on(r) || q.records.some(x => { const m = s(x.getCellValueAsString('fldX3JuLARQL4lEek')).match(/^\D{0,6}(\d{5})\s*(?:\/|\()\s*(\d{5})\b/); return !!m && m[2] === agc && m[1] !== agc && on(x); }); };
  const swap = (html, p) => html.replace(/<img\b[^>]*agc-hero-mission-update[^>]*>/g, t => t.replace(/agc-hero-mission-update(?:-v\d+)?(-phone)?\.gif/, (x, ph) => 'agc-hero-' + p[0] + (ph || '') + '.gif').replace(/\balt="[^"]*"/, 'alt="' + p[2] + '"'))
    .replace(/<title>\s*Mission update\s*<\/title>/i, '<title>' + p[1] + '</title>')
    .replace(/(<span style="color:\s*)(#[0-9a-f]{6})(;?">&#(?:9679|9632);<\/span>(?:&nbsp;|\s)*)Mission update(?=\s*<)/gi, (x, a, c, b) => a + (p[0] === 'quick-question' ? '#F2B33D' : c) + b + p[1])
    .replace(/>(\s*)Mission update(\s*)</gi, (x, a, b) => '>' + a + p[1] + b + '<');
  globalThis.fetch = async (u, o) => {
    try { if (/missiveapp\.com\/v1\/drafts\/?$/.test(String(u)) && o && /POST/i.test(String(o.method)) && typeof o.body === 'string' && RK.test(o.body)) {
      const j = JSON.parse(o.body), d = j && j.drafts, sub = s(d && (d.subject || d.conversation_subject));
      if (d && !Array.isArray(d) && typeof d.body === 'string' && RK.test(d.body) && !/^\s*(\[|(re:\s*)?(PREVIEW|TEST)\b)/i.test(sub)) {
        const cut = d.body.search(/Need ground control\?/i), txt = (cut > 0 ? d.body.slice(0, cut) : d.body).replace(/<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
        const agc = ((sub + ' ' + s(d.conversation_subject)).match(/\b(1[89]\d{3}|2\d{4})\b/) || txt.match(/\bAGC\s*#?\s*(\d{5})\b/) || [])[1] || '';
        if (!agc || !(await started(agc))) {
          const ask = /\?/.test(txt) || /\b(pending|needed|need) from you\b|\b(could|can|would) you\b|\bplease (send|confirm|reply|share|let us know|choose|pick|approve)\b/i.test(txt);
          const p = ask ? ['quick-question', 'Quick question', 'Quick question. Just one thing we need from you.'] : ROCKET_ELSE;
          d.body = swap(d.body, p); o = Object.assign({}, o, {body: JSON.stringify(j)}); console.log('🚀 job not started (' + (agc || 'no AGC #') + '): Mission update picture -> ' + p[1]); } } } }
    catch (e) { console.log('rocket check: ' + (e && e.message || e)); }
    return __rkF(u, o); }; }
// 🚀 end ROCKET ONLY WHEN THE JOB HAS STARTED
