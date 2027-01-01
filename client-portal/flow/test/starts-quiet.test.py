# Client Flow starts quiet (Chris, Jan 1 2027, relay recuRTv8OtHBLcvBp): only a press on the sound switch turns the sound on.
# Run: python3 test/starts-quiet.test.py
import os, sys
from playwright.sync_api import sync_playwright
PAGE = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fork', 'index.html'), encoding='utf-8').read(); bad = 0
def route(r): return r.fulfill(status=200, content_type='text/html', body=PAGE) if r.request.url.startswith('https://portal.test/partner-portal') else r.abort()
def ok(n, c):
    global bad; print('PASS' if c else 'FAIL', n); bad += not c
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--autoplay-policy=no-user-gesture-required'])
    for name, w, h in [('computer', 1440, 900), ('phone', 390, 844)]:
        c = b.new_context(viewport={'width': w, 'height': h}); pg = c.new_page(); pg.route('**/*', route)
        on = lambda: pg.evaluate('window.AGC_soundOn()')
        pg.goto('https://portal.test/partner-portal', wait_until='domcontentloaded'); pg.wait_for_timeout(3000)
        ok(name + ': quiet on load', on() is False)
        pg.mouse.click(5, h - 60); pg.keyboard.press('a'); pg.wait_for_timeout(700); ok(name + ': still quiet after a click elsewhere and a key', on() is False)
        sw = "document.getElementById('sndBtn').click()"
        for want in (True, False, True): pg.evaluate(sw); pg.wait_for_timeout(1600); ok(name + ': switch -> ' + ('on' if want else 'off'), on() is want)
        pg.reload(wait_until='domcontentloaded'); pg.wait_for_timeout(3000); pg.mouse.click(5, h - 60); pg.wait_for_timeout(700)
        ok(name + ': next visit is quiet again, the last setting does not count', on() is False); c.close()
    b.close()
sys.exit(1 if bad else 0)
