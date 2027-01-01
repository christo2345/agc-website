# Client Flow 0.4.2 (relay recMeoDj9YKeHSaPQ): own + copied projects in one list, no filter by person, EN / FR / ES, 3 sizes. Mock data only.
# Run: python3 test/own-copied-page.test.py [out_dir]
import json, os, sys
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); PAGE = open(os.path.join(HERE, '..', 'fork', 'index.html'), encoding='utf-8').read(); OUT = sys.argv[1] if len(sys.argv) > 1 else ''
def job(i, agc, name): return {'id': i, 'fields': {'AGC #': agc, 'PROJECT NAME:': agc + ' / ' + name, 'PROJECT STATUS': 'Scheduled', 'PROGRESS': 'Scheduled', 'DATE SCHEDULED:': '2027-02-0' + agc[-1], 'PRICING': {'currency': 'CAD', 'total': 100, 'lines': []}}}
JOBS = [job('recOWN0000000000A', '19601', 'Own job'), job('recCOP0000000000B', '19602', 'Copied job')]
bad = 0; asked = []
def route(r):
    u = r.request.url; b = {}
    if u.startswith('https://portal.test/client'): return r.fulfill(status=200, content_type='text/html', body=PAGE)
    H = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*'}
    if r.request.method == 'OPTIONS' and 'clientFlow' in u: return r.fulfill(status=204, headers=H)
    try: b = json.loads(r.request.post_data or '{}')
    except Exception: pass
    if 'clientFlowGate' in u:
        m = {'type': 'agc_client_init', 'token': 'mocktoken' + 'A1' * 20, 'recordId': 'recAAAAAAAAAAAAAA', 'firstName': 'Test'} if b.get('type') == 'agc_client_login' or b.get('token') else {'type': 'agc_client_login_required', 'linked': True, 'firstName': 'Test'}
        return r.fulfill(status=200, headers=H, content_type='application/json', body=json.dumps({'messages': [m]}))
    if u.endswith('/clientFlow'):
        asked.append(b); a = b.get('action')
        # the server still sending colleagues must change nothing
        d = {'me': {'me': {'NAME': 'Test', 'BUSINESS': 'Test Co'}, 'company': {}, 'greeting': 'Mr Test', 'payUrl': ''}, 'projects': {'projects': JOBS, 'people': [{'id': 'recX', 'name': 'Jian'}]},
             'statement': {'rows': [], 'balanceDue': {}}, 'project': {'project': JOBS[0], 'items': [], 'itemColumns': [], 'photos': [], 'stores': []}}.get(a, {})
        return r.fulfill(status=200, headers=H, content_type='application/json', body=json.dumps(d))
    return r.abort()
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for lang in ['en', 'fr', 'es']:
        for name, w, h in [('desk', 1440, 900), ('ipad', 820, 1180), ('phone', 390, 844)]:
            c = br.new_context(viewport={'width': w, 'height': h}, locale=lang); pg = c.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:120])); pg.route('**/*', route)
            pg.goto('https://portal.test/client?client=recAAAAAAAAAAAAAA&code=T&lang=' + lang, wait_until='domcontentloaded'); pg.wait_for_timeout(3500)
            x = pg.locator('input[type=password]:visible').first; x.fill('mock'); x.press('Enter'); pg.wait_for_timeout(4500)
            go = pg.evaluate("""() => { const t=/^(View Projects|Voir les projets|Ver proyectos|My Projects|Mes projets|Mis proyectos)$/i; const scan=(d)=>{ for (const e of d.querySelectorAll('button,a,div,span')) if (t.test((e.textContent||'').trim()) && e.offsetParent) { e.click(); return true; } for (const f of d.querySelectorAll('iframe')) { try { if (scan(f.contentDocument)) return true; } catch(e){} } return false; }; return scan(document); }""")
            pg.wait_for_timeout(5000); txt = ''; sel = 0
            for f in pg.frames:
                try: txt += f.evaluate("document.body.innerText"); sel += f.evaluate("document.querySelectorAll('#cf-who,.cf-who').length")
                except Exception: pass
            good = '19601' in txt and '19602' in txt and not sel and 'Jian' not in txt
            bad += not good; print('PASS' if good else 'FAIL', lang, name, 'opened' if go else 'NOT OPENED', errs[:2])
            if OUT: os.makedirs(OUT, exist_ok=True); pg.screenshot(path=f'{OUT}/{lang}-{name}.png')
            c.close()
    br.close()
ok = not any('person' in a for a in asked); print('PASS' if ok else 'FAIL', 'the page never asks for another person'); sys.exit(1 if bad or not ok else 0)
