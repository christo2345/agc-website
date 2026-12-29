  // 🟧 ANYTHING WE ASK GOES IN THE ORANGE BOX (Barnaby 6.2, Dec 29 2026, Chris: "it's actionable with a bullet point and the orange box", relay recTs0kFOqHxcBUVw).
  // Runs only when the email has no Next step. Every sentence that asks something goes in ONE orange box, in the place of the first one, as a bullet; a reason right after it
  // stays with it; stores named in a question become bullets under it with their AGC #. An email that asks nothing leaves exactly as before.
  const pIsAsk = s => { const t = plain(s).replace(/&#39;|&rsquo;/g, "'").trim();
    if (/\b(any|other|more) (other |more )?(questions?|concerns?)\b|questions or concerns|^how are you\b/i.test(t)) return false;
    return /\?["')\]]*$/.test(t) || /^(?:also,?\s+|and\s+|then\s+)?(?:please|kindly)\s+(?:also\s+)?(?:send|confirm|reply|share|provide|let (?:me|us) know|check|review|sign|upload)\b/i.test(t); };
  const pIsWhy = s => /^(that way|this way|I'd like|I want|I need|we'd like|we want|we need|so (I|we|the)\b|it helps|they (only|just|all)\b|(I|we)'ll (check|confirm|pass|make sure|get it|add|update)\b)/i.test(plain(s).replace(/&#39;|&rsquo;|\u2019/g, "'"));
  const pStores = async agc => { if (!agc) return []; const rs = await pTable('sib', 'tblziZ2NmNH2m3HfJ', ['fldX3JuLARQL4lEek', 'fldX01rRv3O4xyjFR']);
    const rows = rs.map(r => ({n: pS(r.getCellValueAsString('fldX3JuLARQL4lEek')), s: pS(r.getCellValueAsString('fldX01rRv3O4xyjFR'))})).map(r => ({...r, num: (r.n.match(/^\D{0,3}(\d{5})\b/) || [])[1] || '', m: (r.n.match(/\((\d{5})\)/) || [])[1] || ''}));
    const own = rows.find(r => r.num === String(agc)), master = rows.some(r => r.m === String(agc)) ? String(agc) : own && own.m; if (!master) return [];
    const nw = x => ' ' + String(x).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
    return rows.filter(r => r.m === master && r.num).map(r => ({num: r.num, w: nw(r.n.split(' - ').slice(1).join(' ') + ' ' + r.s)})); };
  const pAsks = async (body, agc) => {
    const SQ = '<span style="color:' + ORANGE + '; font-size:12px;">&#9632;</span>&nbsp;&nbsp;&nbsp;', MARK = '\u0001', asks = []; let head = '';
    const isH = l => /^<b>(?:(?!<\/b>).)*<\/b>$/.test(l.trim()), isLead = l => /:$/.test(plain(l)) && plain(l).length <= 70 && !/&#9632;|^<span style="display:inline-block/.test(l);
    const even = s => ['b', 'a', 'strong', 'em', 'span'].every(t => (s.match(new RegExp('<' + t + '\\b', 'gi')) || []).length === (s.match(new RegExp('</' + t + '>', 'gi')) || []).length);
    let out = [];
    const takeLead = L => { const at = L.length ? L : out[out.length - 1]; if (!at || !Array.isArray(at)) return; const l = at[at.length - 1]; if (!l || l === MARK || !isLead(l)) return;
      at.pop(); if (!L.length && !at.length) out.pop(); if (!head) head = plain(l).replace(/\s*:$/, ''); };
    for (const p of body) {
      if (/<table|<!--box-->/.test(p)) { out.push(p); continue; }
      const L = []; let took = false;
      for (const l of p.split('<br>')) {
        const det = l.match(/^(<span style="display:inline-block[^>]*>)([\s\S]*)(<\/span>)$/), inner = (det ? det[2] : l).replace(/^\s*\d{1,2}[.)]\s+(?=\S)/, '');
        const ss = inner.split(/(?<=[.!?])\s+/);
        if (isH(l) || !ss.some(pIsAsk) || !ss.every(even)) { L.push(l); continue; }
        const wrap = a => a.length ? [(det ? det[1] : '') + a.join(' ') + (det ? det[3] : '')] : []; let rest = []; took = true;
        for (let i = 0; i < ss.length; i++) {
          if (!pIsAsk(ss[i])) { rest.push(ss[i]); continue; }
          const x = {q: ss[i], ctx: '', why: ''};
          if (rest.length && /\b(those|these|them|the rest)\b/i.test(plain(x.q)) && !/^(we appreciate|thank|perfect|got|great|hi|hey|no problem)/i.test(plain(rest[rest.length - 1]))) x.ctx = rest.pop();
          if (i + 1 < ss.length && !pIsAsk(ss[i + 1]) && pIsWhy(ss[i + 1])) x.why = ss[++i];
          L.push(...wrap(rest)); rest = []; takeLead(L);
          if (!asks.length) L.push(MARK); else x.q = x.q.replace(/\babove\b/g, 'below');   // it moves up to the first one, so 'above' becomes 'below'
          asks.push(x); }
        L.push(...wrap(rest)); }
      if (L.length) out.push(L); else if (took) { const h = out[out.length - 1]; if (Array.isArray(h) && h.length === 1 && isH(h[0])) out.pop(); } }   // a heading whose only line moved into the box goes too
    if (!asks.length) return null;
    // stores named in a question: bullets under it, each with its AGC #
    let sib = null; const find = async n => { sib = sib || await pStores(agc); const w = plain(n).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); if (!w) return ''; const hit = sib.filter(r => w.split(' ').every(k => r.w.includes(' ' + k + ' '))); return hit.length === 1 ? hit[0].num : ''; };
    const NM = "[A-Z][\\w.'/&-]*(?:\\s+[A-Z][\\w.'/&-]*){0,3}", RUN = new RegExp('(?<![\\w>])' + NM + '(?:,\\s+' + NM + ')*(?:,?\\s+and\\s+' + NM + ')', 'g');
    for (const x of asks) { x.stores = [];
      const cands = [...x.q.matchAll(/\s*\(([^()]{5,400})\)/g)].map(m => [m[0], m[1], '']).concat([...x.q.replace(/\([^()]*\)/g, m => ' '.repeat(m.length)).matchAll(RUN)].map(m => [m[0], m[0], 'these stores']));
      for (const [whole, list, put] of cands) { const it = list.split(/,\s+and\s+|,\s*|\s+and\s+/).map(s => s.trim()).filter(Boolean); if (it.length < 2 || it.some(s => s.length > 40)) continue;
        const nums = []; for (const s of it) nums.push(await find(s)); const got = nums.filter(Boolean).length;
        if (put ? got !== it.length : got < 2) continue;
        x.stores = it.map((s, i) => pE(plain(s)) + (nums[i] ? ' (AGC ' + nums[i] + ')' : '')); x.q = x.q.replace(whole, () => put).replace(/\s+([?.,])/g, '$1'); break; } }
    const row = (h, pad) => '<div style="padding-left:' + (pad + 22) + 'px; text-indent:-22px;">' + h + '</div>', W = h => '<span style="color:#ffffff; font-weight:700;">' + h + '</span>';
    const rows = asks.flatMap(x => [row(SQ + (x.ctx ? x.ctx + ' ' : '') + W(x.q) + (x.why && !x.stores.length ? ' ' + x.why : ''), 0), ...x.stores.map(s => row(SQ + '<span style="color:#ffffff;">' + s + '</span>', 22)), ...(x.why && x.stores.length ? ['<div style="padding-left:22px;">' + x.why + '</div>'] : [])]);
    const box = pBox([{h: pE(head) || (asks.length === 1 && /\?$/.test(plain(asks[0].q)) ? 'One question for you' : 'What we need from you'), body: '<div style="height:0; line-height:0; font-size:0;"></div><br>' + rows.join('<br>')}], ORANGE).replace(/font-weight:800; white-space:nowrap;/g, 'font-weight:800;');   // a long date may wrap inside the box, so phones never cut it off
    return out.flatMap(L => { if (!Array.isArray(L)) return [L]; const i = L.indexOf(MARK); if (i < 0) return [L.join('<br>')]; return [L.slice(0, i).join('<br>'), box, L.slice(i + 1).join('<br>')].filter(Boolean); }); };
