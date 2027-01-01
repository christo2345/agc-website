# My Locations, the globe (relay recF9RNGelyrWLoXn). Mock data, mock map style (no key, nothing leaves this machine). EN / FR / ES, 3 sizes.
# Run: MB=<folder with mapbox-gl 3.6.0 dist + world.json> python3 test/locations-page.test.py [out_dir]
import json, os, random, sys
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); PAGE = open(os.path.join(HERE, '..', 'fork', 'index.html'), encoding='utf-8').read(); OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/loc'; MB = os.environ.get('MB', '/tmp/mb'); os.makedirs(OUT, exist_ok=True)
random.seed(4); CITY = [('Toronto', 'ON', 43.65, -79.38, 40), ('Vancouver', 'BC', 49.26, -123.1, 22), ('Calgary', 'AB', 51.05, -114.07, 18), ('Montréal', 'QC', 45.5, -73.57, 20), ('Halifax', 'NS', 44.65, -63.57, 6), ('Winnipeg', 'MB', 49.9, -97.14, 5), ('Seattle', 'WA', 47.6, -122.3, 4)]
REG = {'ON': 'Ontario', 'BC': 'British Columbia', 'AB': 'Alberta', 'QC': 'Quebec', 'NS': 'Nova Scotia', 'MB': 'Manitoba', 'WA': 'Washington'}; BR = ['Lindt', 'RBC', 'TJX', 'Walmart', 'Shoppers Drug Mart']
places, jobs = [], []; n = 0
for c, r, la, ln, k in CITY:
    for i in range(k):
        n += 1; b = BR[n % 5]; js = []
        for j in range(1 + n % 3):
            jid = 'recJ%05d%d' % (n, j) + 'a' * 7; js.append(jid); st = ['Complete', 'Scheduled', 'Being planned', 'In progress'][(n + j) % 4]
            jobs.append({'id': jid, 'fields': {'AGC #': str(18000 + len(jobs)), 'PROJECT NAME:': f'{18000 + len(jobs)} / {b} {c} #{n}', 'PROJECT STATUS': st, 'PROGRESS': st, 'DATE SCHEDULED:': '2027-02-%02d' % (1 + n % 27) if st == 'Scheduled' else ('2026-11-10' if st == 'Complete' else '')}})
        places.append({'id': 'recS%05d' % n + 'b' * 8, 'name': f'{b} #{n} - {c}', 'address': f'{n} Main St, {c}, {r}, Canada', 'region': r, 'brand': b, 'at': None if n % 40 == 0 else [la + random.uniform(-.12, .12), ln + random.uniform(-.16, .16)], 'logo': f'https://portal.test/logo-{b[0]}.svg' if b in ('Lindt', 'RBC', 'TJX') else '', 'projects': js})
places[1]['at'] = places[0]['at']; LOC = {'places': places, 'missing': sum(not p['at'] for p in places), 'regions': REG}
STYLE = {'version': 8, 'sources': {'w': {'type': 'geojson', 'data': 'https://portal.test/world.json'}}, 'layers': [{'id': 'land', 'type': 'background', 'paint': {'background-color': '#4a5560'}}, {'id': 'c', 'type': 'fill', 'source': 'w', 'paint': {'fill-color': '#22262a', 'fill-outline-color': '#6b737b'}}]}
bad = 0; asked = []; H = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*'}
def ok(n, v, x=''):
    global bad; bad += not v; print('PASS' if v else 'FAIL', n, x)
def route(r):
    u = r.request.url; f = lambda p, t: r.fulfill(status=200, headers=H, content_type=t, body=open(os.path.join(MB, p), 'rb').read())
    if u.startswith('https://portal.test/client'): return r.fulfill(status=200, content_type='text/html', body=PAGE)
    if 'portal.test/world.json' in u: return f('world.json', 'application/json')
    if 'portal.test/logo-' in u: return r.fulfill(status=200, headers=H, content_type='image/svg+xml', body=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" fill="#eee"/><text x="24" y="31" font-size="22" text-anchor="middle">{u.split("logo-")[1][0]}</text></svg>')
    if 'mapbox-gl.js' in u and 'api.mapbox' in u: return f('node_modules/mapbox-gl/dist/mapbox-gl.js', 'application/javascript')
    if 'mapbox-gl.css' in u: return f('node_modules/mapbox-gl/dist/mapbox-gl.css', 'text/css')
    if 'api.mapbox.com/styles/v1/mapbox/dark-v11' in u: return r.fulfill(status=200, headers=H, content_type='application/json', body=json.dumps(STYLE))
    if r.request.method == 'OPTIONS': return r.fulfill(status=204, headers=H)
    try: b = json.loads(r.request.post_data or '{}')
    except Exception: b = {}
    if 'clientFlowGate' in u:
        m = [{'type': 'agc_client_init', 'token': 'mocktoken' + 'A1' * 20, 'recordId': 'recAAAAAAAAAAAAAA', 'firstName': 'Test'}] + ([] if NOKEY else [{'type': 'agc_keys', 'keys': {'mapbox': 'pk.eyJ1IjoidCIsImEiOiJ0In0.test'}}]) if b.get('type') == 'agc_client_login' or b.get('token') else [{'type': 'agc_client_login_required', 'linked': True, 'firstName': 'Test'}]
        return r.fulfill(status=200, headers=H, content_type='application/json', body=json.dumps({'messages': m}))
    if u.endswith('/clientFlow'):
        asked.append(b); d = {'me': {'me': {'NAME': 'Test', 'BUSINESS': 'Test Co'}, 'company': {}, 'greeting': 'Mr Test', 'payUrl': ''}, 'projects': {'projects': jobs}, 'locations': LOC, 'statement': {'rows': [], 'balanceDue': {}}, 'project': {'project': jobs[0], 'items': [], 'itemColumns': [], 'photos': [], 'stores': []}}.get(b.get('action'), {})
        return r.fulfill(status=200, headers=H, content_type='application/json', body=json.dumps(d))
    return r.abort()
NOKEY = False
def enter(br, lang, w, h):
    c = br.new_context(viewport={'width': w, 'height': h}, locale=lang, has_touch=w < 700, is_mobile=w < 700); pg = c.new_page(); pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e)[:160])); pg.route('**/*', route)
    pg.goto('https://portal.test/client?client=recAAAAAAAAAAAAAA&code=T&lang=' + lang, wait_until='domcontentloaded'); pg.wait_for_timeout(3000)
    x = pg.locator('input[type=password]:visible').first; x.fill('mock'); x.press('Enter'); pg.wait_for_timeout(4500)
    pg.evaluate("window.postMessage({type:'x'},'*')"); return c, pg
def go(pg):
    # the same way the portal's own links do it: My Account, step 5
    for f in pg.frames:
        try:
            if f.parent_frame and f.frame_element().get_attribute('id') == 'agc-view-home': f.evaluate("window.parent.postMessage({type:'agc_go_to_onboarding',step:5},'*')")
        except Exception: pass
    pg.wait_for_timeout(5000)
    for f in pg.frames:
        try:
            if f.evaluate("!!document.getElementById('cf-loc-js')"): return f
        except Exception: pass
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    sizes = [('desk', 1440, 900), ('ipad', 820, 1180), ('phone', 390, 844)]; langs = os.environ.get('LANGS', 'en,fr,es').split(','); only = os.environ.get('SIZE')
    for lang in langs:
        for name, w, h in sizes:
            if only and only != name: continue
            c, pg = enter(br, lang, w, h); f = go(pg); tag = f'{lang} {name}'
            if not f: ok(tag + ' page found', False, pg.errs[:2]); pg.screenshot(path=f'{OUT}/{lang}-{name}-none.png'); continue
            if not f.evaluate("!!document.querySelector('.lg')"): f.evaluate("document.querySelector('.step-btn[data-step=\"5\"]').click()"); pg.wait_for_timeout(1500)
            pg.wait_for_timeout(11000); shot = lambda s: pg.screenshot(path=f'{OUT}/{lang}-{name}-{s}.png'); shot('1')
            st = lambda: f.evaluate("({pins:document.querySelectorAll('.lg-pin').length,on:!!document.querySelector('.lg.on'),foot:(document.querySelector('.lg-foot')||{}).innerText,sx:document.documentElement.scrollWidth-innerWidth,sy:Math.max(document.documentElement.scrollHeight-innerHeight,...['#main-inner','#cf-acc'].map(q=>{const e=document.querySelector(q);return /auto|scroll/.test(getComputedStyle(e).overflowY)?e.scrollHeight-e.clientHeight:0}))})")
            a = st(); ok(tag + ' globe with pins, nothing to scroll', a['on'] and a['pins'] >= 2 and a['sx'] <= 0 and a['sy'] <= 0, a)
            f.click('.lg-dd[data-k=brand] > .lg-b'); pg.wait_for_timeout(900); shot('2'); f.click('.lg-dd[data-k=brand] .lg-o[data-v=Lindt]'); f.click('.lg-dd[data-k=region] > .lg-b'); pg.wait_for_timeout(700); f.click('.lg-dd[data-k=region] .lg-o[data-v=BC]'); pg.wait_for_timeout(6500); shot('3')
            want = sum(x['brand'] == 'Lindt' and x['region'] == 'BC' for x in places); b = st(); ok(tag + ' both filters together', b['foot'].startswith(str(want)), b)
            f.evaluate("document.querySelector('[data-a=list]').click()"); pg.wait_for_timeout(1400); shot('4'); ok(tag + ' list', f.evaluate("document.querySelectorAll('.lg-r').length") == want)
            f.evaluate("document.querySelector('.lg-r').click()"); pg.wait_for_timeout(4500); shot('5'); ok(tag + ' card with its projects', f.evaluate("document.querySelectorAll('.lg-side.card .lg-j').length") >= 1, f.evaluate("document.querySelector('.lg-side').innerText")[:120].replace('\n', ' | '))
            f.evaluate("document.querySelector('.lg-clear').click()"); pg.wait_for_timeout(5500); d = st(); ok(tag + ' clear brings all back', d['foot'].startswith(str(len(places))), d['foot'])
            f.fill('.lg-s input', 'halifax'); pg.wait_for_timeout(6000); shot('6'); ok(tag + ' search', st()['foot'].startswith('6'), st()['foot'])
            if name == 'desk':
                f.evaluate("[...document.querySelectorAll('.lg-pin')][0].click()"); pg.wait_for_timeout(4500); shot('7'); f.evaluate("document.querySelector('.lg-clear').click();document.querySelector('[data-a=list]').click()"); pg.wait_for_timeout(1500); f.evaluate("document.querySelector('.lg-r').click()"); pg.wait_for_timeout(1500); f.evaluate("document.querySelector('[data-job]').click()"); pg.wait_for_timeout(5000); shot('8')
            ok(tag + ' no page errors', not [e for e in pg.errs if 'f0' not in e], pg.errs[:3]); c.close()
    NOKEY = True; c, pg = enter(br, 'en', 1440, 900); f = go(pg); f.evaluate("document.querySelector('.step-btn[data-step=\"5\"]').click()"); pg.wait_for_timeout(11000); pg.screenshot(path=f'{OUT}/nokey.png'); ok('no map key: the list instead, never a black box', f.evaluate("document.querySelectorAll('.lg-r').length") == len(places)); br.close()
sys.exit(1 if bad else 0)
