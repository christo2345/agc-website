# A refresh signs the client out (Chris's SECURITY rule, Dec 29 2026, relay rec6nL5c5WRXSWWy8). Mock gate, no Airtable, no Wix.
# Run: python3 test/reload-signout.test.py
import json, os, sys
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); PAGE = open(os.path.join(HERE, '..', 'fork', 'index.html'), encoding='utf-8').read()
URL = 'https://portal.test/client?client=recAAAAAAAAAAAAAA&code=TESTCODE'; TOK = 'mocktoken' + 'A1' * 20
sent = []
def route(r):
    u = r.request.url
    if u.startswith('https://portal.test/client'): return r.fulfill(status=200, content_type='text/html', body=PAGE)
    if 'clientFlowGate' in u:
        if r.request.method == 'OPTIONS': return r.fulfill(status=204, headers={'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*'})
        b = json.loads(r.request.post_data or '{}'); sent.append((b.get('type'), b.get('token')))
        signed = b.get('type') == 'agc_client_login' or b.get('token') == TOK
        m = {'type': 'agc_client_init', 'token': TOK, 'recordId': 'recAAAAAAAAAAAAAA', 'firstName': 'Test'} if signed else {'type': 'agc_client_login_required', 'linked': True, 'firstName': 'Test'}
        return r.fulfill(status=200, headers={'Access-Control-Allow-Origin': '*'}, content_type='application/json', body=json.dumps({'messages': [m]}))
    return r.abort()
bad = 0
def ok(n, c):
    global bad; print(('PASS ' if c else 'FAIL ') + n); bad += (not c)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg = b.new_page(); pg.route('**/*', route)
    locked = lambda: pg.evaluate("document.documentElement.classList.contains('agc-locked')")
    pg.goto(URL, wait_until='domcontentloaded'); pg.wait_for_timeout(5000)
    ok('first open: sign-in screen, no token sent', locked() and sent and not any(t for _, t in sent))
    pw = pg.locator('input[type=password]:visible').first; pw.fill('mock'); pw.press('Enter'); pg.wait_for_timeout(5000)
    ok('mock sign-in opens the portal', any(k == 'agc_client_login' for k, _ in sent) and not locked())
    # Same as the partner portal (6.370): one copy in this tab only (agc_portal_sess), used when the phone kills the page by itself, wiped by a refresh.
    st = pg.evaluate("JSON.stringify([Object.entries(sessionStorage).filter(e=>e[0]!=='agc_portal_sess'),Object.entries(localStorage),window.name,document.cookie])")
    ok('the sign-in is kept nowhere else in the browser', TOK not in st)
    n = len(sent); pg.reload(wait_until='domcontentloaded'); pg.wait_for_timeout(5000); after = sent[n:]
    ok('reload wipes the tab copy', TOK not in pg.evaluate("JSON.stringify(Object.entries(sessionStorage))"))
    ok('reload: signed out, sign-in screen, no token sent', locked() and after and not any(t for _, t in after))
    n = len(sent); pg.goto('about:blank'); pg.goto(URL, wait_until='domcontentloaded'); pg.wait_for_timeout(5000); after = sent[n:]
    ok('leave and come back: signed out', locked() and after and not any(t for _, t in after))
    print([x[0] for x in sent]); b.close()
sys.exit(1 if bad else 0)
