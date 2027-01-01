// node rank-panel.test.mjs [out.html]  (no Airtable: rows are made up)
import fs from 'fs'; const src = fs.readFileSync(new URL('rank-panel.js', import.meta.url), 'utf8'); const K = new Function('base', 'console', src + ';return __RK')(null, console);
let bad = 0; const ok = (n, v) => { if (!v) bad++; console.log(v ? 'PASS' : 'FAIL', n); };
const R = [{score: 47, parts: [0, 5, 5, 5, 0], ids: ['p']}, {score: 72, parts: [5, 5, 5, 5, 0], ids: ['n']}, {score: 86, parts: [5, 5, 5, 5, 0], ids: ['c']}, {score: 93, parts: [5, 5, 5, 5, 0], ids: ['m']}, {score: 88, parts: [0, 5, 5, 5, 5], ids: ['c2']}, {score: 62, parts: [5, 5, 0, 0, 5], ids: ['old']}, {score: 10, parts: [0, 5, 0, 5, 0], ids: ['k']}, {score: 98, parts: [5, 5, 5, 5, 5], ids: ['ca']}];
const v = (id, a, g) => K.view(R, id, a, g);
let x = v('nobody', ['tax', 'bank', 'ins']); ok('no line yet = Cadet, all five open in order', x.rank === 'Cadet' && x.open.join() === 'basic,agr,tax,bank,ins');
x = v('k', ['tax', 'ins']); ok('Cadet, done first', x.order.join() === 'basic,bank,agr,tax,ins' && x.line === 'Every partner starts here. Pilot is next.');
x = v('p', ['tax', 'ins']); ok('Pilot, Navigator is next', x.rank === 'Pilot' && x.line === 'Navigator is next.' && x.order.join() === 'basic,agr,bank,tax,ins');
x = v('n', ['ins']); ok('Navigator, one step to Captain', x.line === 'Finish this step and you&#39;re a Captain.');
x = v('c', ['ins']); ok('Captain to Commander', x.rank === 'Captain' && x.line === 'Finish this step and you&#39;re a Commander.');
x = v('m', ['ins']); ok('Commander line', x.line === 'One rank to go: Admiral.');
x = v('old', ['ins']); ok('older partner: basic info and agreement open from AGC Flow', x.open.join() === 'basic,agr,ins');
x = v('c2', [], ['tax']); ok('a paper we still have to read is never Next', !x.open.length && x.got[0] === 'tax' && /Received/.test(K.panel(x, 'https://a.b/?c=1&d=2')));
x = v('c', ['ins']); ok('renewal that already counts moves no rank', K.view([{score: 88, parts: [5, 5, 5, 5, 5], ids: ['z']}], 'z', ['ins']).line === 'Commander is next.');
const p = K.panel(v('p', ['tax', 'ins']), 'https://www.agcflow.com/p?id=1&code=2'), txt = p.replace(/<[^>]+>/g, ' ');
ok('no score, no points, no dashes', !/point|score|\b47\b|[–—]/i.test(txt)); ok('both bullets word for word', txt.includes('The higher your rank, the higher you are on our list for new missions.') && txt.includes('Log into AGC Flow to see all the details of your rank.'));
ok('links: own portal, rank view', p.includes('code=2"') && p.includes('code=2#mission-rank"')); ok('picture name', p.includes('road-12435-3-desktop.gif'));
const b = fs.readFileSync(new URL('base.html', import.meta.url), 'utf8'), h = K.insert(b, p); ok('goes in above Your AGC Flow, once', h.split('id="rk"').length === 2 && h.indexOf('id="rk"') < h.indexOf('>Your AGC Flow<')); ok('unknown layout stays untouched', K.insert('<html></html>', p) === '<html></html>'); ok('off by default', !K.on('rec2oUAo2Nv9Xqqoj'));
if (process.argv[2]) fs.writeFileSync(process.argv[2], h); process.exit(bad ? 1 : 0);
