"""The Wix box: fetches Client Flow (mocked GitHub), takes ?client/&code from the page code message, signs in on mock answers."""
import asyncio, json, os
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
BOX = 'file://' + os.path.join(HERE, '..', 'wix', 'client-flow-box.html')
PAGE = open(os.path.join(HERE, '..', 'index.html'), encoding='utf-8').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 390, 'height': 844}); seen = []
        async def route(r):
            u = r.request.url
            if 'raw.githubusercontent.com' in u: return await r.fulfill(status=200, content_type='text/plain', body=PAGE)
            if u.endswith('/clientFlowGate'):
                body = json.loads(r.request.post_data or '{}'); seen.append(body.get('client'))
                return await r.fulfill(status=200, content_type='application/json', body=json.dumps({'messages': [{'type': 'agc_client_login_required', 'linked': True, 'firstName': 'Test', 'needsTemp': True}]}))
            if 'fonts.g' in u: return await r.abort()
            return await r.continue_()
        await pg.route('**/*', route)
        await pg.goto(BOX); await pg.wait_for_timeout(400)
        await pg.evaluate("window.postMessage({type:'agc_cf_params', client:'reckgKTMZzDhuCFKN', code:'TESTCODE00'}, '*')")
        await pg.wait_for_timeout(2500)
        title = await pg.text_content('#agc-lock-title')
        print('box loaded Client Flow:', 'PASS' if title == 'Hey Test' and seen == ['reckgKTMZzDhuCFKN'] else 'FAIL', title, seen)
        pg2 = await b.new_page(); await pg2.route('**/*', route); await pg2.goto(BOX); await pg2.wait_for_timeout(6500)
        t2 = await pg2.text_content('#agc-lock-title')
        print('no page code -> bad link:', 'PASS' if t2 == 'This link is no longer working' else 'FAIL', t2)
        await b.close()
asyncio.run(main())
