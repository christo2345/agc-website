// Phone page check (P3, Dec 25 2026): clientFlowPage serves the Client Flow file from GitHub, refuses saved-but-unpublished code,
// falls back to a plain message when GitHub fails, and never serves a file that is not the Client Flow.
// Run: python3 make_api_copy.py && node page.test.mjs
import { clientFlowPage } from './api.mjs';
const ok = (name, cond) => { console.log((cond ? 'PASS ' : 'FAIL ') + name); if (!cond) process.exitCode = 1; };
const BIG = '<!doctype html>' + 'x'.repeat(600000) + ' AGC_CLIENT_FLOW ';
let calls = [];
const serve = (files) => { globalThis.fetch = async (u) => { calls.push(String(u)); const k = Object.keys(files).find(f => String(u).includes(f));
  if (!k || files[k] === null) return { ok: false, status: 500, json: async () => ({}), text: async () => '' };
  return { ok: true, status: 200, json: async () => JSON.parse(files[k]), text: async () => files[k] }; }; };
const req = (path) => ({ baseUrl: 'https://www.americangraphiccontractors.com/' + path, url: '' });

serve({ 'version.json': '{"v": 230}', 'index.html': BIG });
let r = await clientFlowPage(req('_functions'));
ok('serves the file', r.status === 200 && r.body === BIG && /text\/html/.test(r.headers['Content-Type']));
ok('no cache, not indexed', r.headers['Cache-Control'] === 'no-store' && r.headers['X-Robots-Tag'] === 'noindex');
ok('reads from the fork folder on main', calls.some(u => u.includes('/main/client-portal/flow/fork/index.html')));

calls = []; r = await clientFlowPage(req('_functions'));
ok('same version: served from memory, no second download', r.status === 200 && !calls.some(u => u.includes('index.html')));

r = await clientFlowPage(req('_functions-dev'));
ok('saved-but-unpublished code refused', r.status === 404);

serve({ 'version.json': '{"v": 231}', 'index.html': '<html>not it</html>' });
r = await clientFlowPage(req('_functions'));
ok('wrong file: keeps the last good copy', r.status === 200 && r.body === BIG);

serve({ 'version.json': '{"v": 232}', 'index.html': null });
r = await clientFlowPage(req('_functions'));
ok('GitHub down: keeps the last good copy', r.status === 200 && r.body === BIG);
