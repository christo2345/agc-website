"""Render the Pre-flight check hero words exactly like the other 22 email headers (Chrome, Wix Madefor Display 800/600,
same sizes, tracking and colours as heroes-2026/heroN/base.py and phone/build.py). Output: transparent PNG text layers."""
import base64
from playwright.sync_api import sync_playwright

F = '/home/claude/fonts/fontsource-wix-madefor-display-6.0.1/package/files/wix-madefor-display-latin-%d-normal.woff2'
f64 = lambda w: base64.b64encode(open(F % w, 'rb').read()).decode()
FACES = '@font-face{font-family:W;font-weight:800;src:url(data:font/woff2;base64,%s)}@font-face{font-family:W;font-weight:600;src:url(data:font/woff2;base64,%s)}' % (f64(800), f64(600))
WORDS = '<h1>Purchase order<br><span>needed<i></i></span></h1><p>We need it to lock in your project.</p>'

WIDE = '<meta charset=utf-8><style>' + FACES + '''
body{margin:0;width:1200px;height:400px;background:transparent;font-family:W;color:#fff}
h1{position:absolute;left:66px;top:112px;margin:0;font-size:72px;line-height:.98;letter-spacing:-.047em;font-weight:800}h1 span{color:#8f8f97}h1 i{display:inline-block;width:.14em;height:.14em;margin-left:.055em;vertical-align:baseline;line-height:0;background:#F2B33D;font-size:1em;overflow:hidden;color:transparent}
p{position:absolute;left:70px;top:270px;margin:0;font-size:19px;font-weight:600;letter-spacing:-.005em;color:#e2e4e2}</style>''' + WORDS

PHONE = '<meta charset=utf-8><style>' + FACES + '''
body{margin:0;background:transparent;font-family:W;color:#fff}h1{position:absolute;left:26px;margin:0;line-height:.98;letter-spacing:-.047em;font-weight:800;white-space:nowrap}h1 span{color:#8f8f97}h1 i{display:inline-block;width:.14em;height:.14em;margin-left:.055em;background:#F2B33D}
p{position:absolute;left:28px;margin:0;font-weight:600;color:#e2e4e2;white-space:nowrap}</style>''' + WORDS

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    q = b.new_page(viewport=dict(width=1200, height=400), device_scale_factor=1)
    q.set_content(WIDE); q.evaluate("async()=>{await document.fonts.load('800 96px W');await document.fonts.load('600 25px W')}"); q.wait_for_timeout(300)
    q.screenshot(path='/home/claude/hero/po/t2_wide.png', omit_background=True)
    q = b.new_page(viewport=dict(width=390, height=342), device_scale_factor=2)
    q.set_content(PHONE)
    q.evaluate('''async([mx,top])=>{await document.fonts.load('800 50px W');await document.fonts.load('600 17px W');const h=document.querySelector('h1'),p=document.querySelector('p');let s=mx;h.style.top=top+'px';do{h.style.fontSize=s+'px';s-=.5}while(h.offsetWidth>338);h.style.fontSize=(parseFloat(h.style.fontSize)*0.75)+'px';let t=12;do{p.style.fontSize=t+'px';t-=.25}while(p.offsetWidth>334);p.style.top=(top+h.offsetHeight+15)+'px';return 1}''', [44, 23])
    q.wait_for_timeout(300)
    q.screenshot(path='/home/claude/hero/po/t2_phone.png', omit_background=True)
    b.close()
print('ok')
