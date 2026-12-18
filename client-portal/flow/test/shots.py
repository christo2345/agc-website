"""Client Flow page check with mock backend answers (no real client data): sign-in steps and every view, 3 sizes.
Run: python3 shots.py <out_dir>"""
import json, sys, os, asyncio
from playwright.async_api import async_playwright

OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/cfshots'
os.makedirs(OUT, exist_ok=True)
LANG = os.environ.get('CF_LANG', 'en')
PAGE = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'index.html')) + '?client=reckgKTMZzDhuCFKN&code=TESTCODE00&lang=' + LANG
P1 = {'id': 'recwv4ziXavleulJo', 'fields': {'AGC #': '18341', 'PROJECT NAME:': 'Test Testerson window refresh', 'PROJECT STATUS': 'Scheduled', 'PROGRESS': 'Scheduled',
      'DUE DATE:': '2027-01-15', 'DATE SCHEDULED:': '2027-01-08', 'STORE NAME(s)': ['Test Store 101'], 'ACTION REQUIRED': {'label': 'Please send your PO', 'severity': 'med'}, 'AGC PROJECT MANAGER:': ['Randy'], 'PM Direct': '(877) 395-7435',
      'PRICING': {'currency': 'CAD', 'total': 1850, 'lines': [{'name': 'Installation', 'amount': 1500}, {'name': 'Lift / equipment', 'amount': 350}], 'estimated': '2026-12-01', 'approved': '2026-12-03', 'po': [], 'invoiceNumber': '', 'payUrl': ''}}}
P2 = {'id': 'recr0zS5O9pj1K5gV', 'fields': {'AGC #': '19239', 'PROJECT NAME:': 'Test Testerson wall vinyl', 'PROJECT STATUS': 'Complete', 'PROGRESS': 'Complete', 'STORE NAME(s)': ['Test Store 202'],
      'PRICING': {'currency': 'USD', 'total': 900, 'lines': [{'name': 'Wall vinyl', 'amount': 900}], 'invoiceNumber': '1042', 'invoiced': '2026-11-20', 'due': '2026-12-20', 'overdueDays': 0, 'invoiceStatus': 'Open'}}}
ANS = {
  'ready': {'messages': [{'type': 'agc_client_login_required', 'linked': True, 'firstName': 'Test', 'emailHint': 'mi••••@gmail.com', 'needsSetup': True, 'needsTemp': True, 'message': ''}]},
  'agc_client_check_temp': {'messages': [{'type': 'agc_client_temp_ok'}]},
  'agc_client_create_password': {'messages': [{'type': 'agc_client_init', 'recordId': 'reckgKTMZzDhuCFKN', 'firstName': 'Test', 'token': 'x' * 40}]},
  'me': {'me': {'BUSINESS': 'Mister Decals', 'NAME': 'Test', 'LAST NAME': 'Testerson', 'ROLE': 'Buyer', 'EMAIL ADDRESS': 'test@example.com', 'Phone': '(555) 010-2030', 'ADDRESS:': '1 Test Street'},
         'company': {'TERMS:': 'Net 30', 'PAYMENT TYPE': 'Credit card'}, 'greeting': 'Mr Test', 'payUrl': ''},
  'projects': {'projects': [P2, P1]},
  'project': {'project': P1, 'items': [{'id': 'recI1', 'fields': {'ITEM': 'Window decal A', 'QTY:': 4, 'SIZE': '36 x 48'}}], 'itemColumns': ['ITEM', 'QTY:', 'SIZE'], 'photos': [],
              'stores': [{'id': 'recS', 'name': 'Test Store 101', 'address': '101 Main St, Calgary AB'}]},
  'statement': {'rows': [{'id': P2['id'], 'agc': '19239', 'name': 'Test Testerson wall vinyl', 'invoice': '1042', 'invoiced': '2026-11-20', 'due': '2026-12-20', 'amount': 900, 'currency': 'USD', 'status': 'Open', 'open': True, 'overdueDays': 0}],
                'balanceDue': {'USD': 900}},
}

LOGGED = []
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for name, size in [('desk', (1440, 900)), ('ipad', (820, 1180)), ('phone', (390, 844))]:
            ctx = await b.new_context(viewport={'width': size[0], 'height': size[1]}, device_scale_factor=1)
            pg = await ctx.new_page()
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            async def route(r):
                url = r.request.url
                if 'fonts.g' in url: return await r.abort()
                try: body = json.loads(r.request.post_data or '{}')
                except Exception: body = {}
                if url.endswith('/clientFlowGate'):
                    k = 'ready' if body.get('type') == 'agc_client_ready' else body.get('type')
                    return await r.fulfill(status=200, content_type='application/json', body=json.dumps(ANS.get(k, {'messages': []})))
                if url.endswith('/alfredAsk'):
                    LOGGED.append(body); return await r.fulfill(status=201, content_type='application/json', body='{"ok":true}')
                if url.endswith('/clientFlow'):
                    return await r.fulfill(status=200, content_type='application/json', body=json.dumps(ANS[body.get('action')]))
                return await r.continue_()
            await pg.route('**/*', route)
            await pg.goto(PAGE); await pg.wait_for_timeout(1500)
            await pg.screenshot(path=f'{OUT}/{LANG}-{name}-1-temp.png')
            await pg.fill('#agc-lock-pw', 'TEMP-1234'); await pg.click('#agc-lock-go'); await pg.wait_for_timeout(900)
            await pg.screenshot(path=f'{OUT}/{LANG}-{name}-2-create.png')
            await pg.fill('#agc-lock-pw', 'abcdefgh12'); await pg.fill('#agc-lock-pw2', 'abcdefgh12'); await pg.click('#agc-lock-go'); await pg.wait_for_timeout(1800)
            await pg.screenshot(path=f'{OUT}/{LANG}-{name}-3-home.png')
            for v in ['projects', 'project/recwv4ziXavleulJo', 'statement', 'account']:
                await pg.evaluate(f"location.hash='#/{v}'"); await pg.wait_for_timeout(1400)
                await pg.screenshot(path=f'{OUT}/{LANG}-{name}-4-{v.split("/")[0]}.png', full_page=True)
            await pg.evaluate("location.hash='#/home'"); await pg.wait_for_timeout(900)
            await pg.click('#cf-alf-btn'); await pg.wait_for_timeout(900)
            await pg.click('#cf-alf-quick [data-q=owe]'); await pg.wait_for_timeout(700)
            await pg.click('#cf-alf-quick [data-q=dates]'); await pg.wait_for_timeout(700)
            await pg.fill('#cf-alf-in', 'who is my project manager'); await pg.press('#cf-alf-in', 'Enter'); await pg.wait_for_timeout(900)
            await pg.screenshot(path=f'{OUT}/{LANG}-{name}-6-alfred.png')
            await pg.click('#cf-alf-x'); await pg.wait_for_timeout(700)
            await pg.click('#agc-nav-hamb'); await pg.wait_for_timeout(900)
            await pg.screenshot(path=f'{OUT}/{LANG}-{name}-5-menu.png')
            print(name, 'errors:', errs, 'logged:', len(LOGGED), [x.get('scope') for x in LOGGED[-3:]])
            await ctx.close()
        await b.close()
asyncio.run(main())
