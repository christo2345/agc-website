import base64
from playwright.sync_api import sync_playwright
F='/home/claude/hero/node_modules/@fontsource/wix-madefor-display/files/wix-madefor-display-latin-%d-normal.woff2'
f=lambda w:base64.b64encode(open(F%w,'rb').read()).decode()
FACES='@font-face{font-family:W;font-weight:800;src:url(data:font/woff2;base64,%s)}@font-face{font-family:W;font-weight:600;src:url(data:font/woff2;base64,%s)}'%(f(800),f(600))
WORDS='<h1>Credit application<br><span>completed<i></i></span></h1><p>Awaiting your go.</p>'
C='<meta charset=utf-8><style>'+FACES+'body{margin:0;background:transparent;font-family:W;color:#fff}h1{position:absolute;margin:0;line-height:.98;letter-spacing:-.047em;font-weight:800;white-space:nowrap}h1 span{color:#8f8f97}h1 i{display:inline-block;width:.14em;height:.14em;margin-left:.055em;background:#92C64B}p{position:absolute;margin:0;font-weight:600;color:#e2e4e2;white-space:nowrap}'
WIDE=C+'h1{left:66px;font-size:96px}p{left:71px;font-size:25px;letter-spacing:-.005em}</style>'+WORDS
PH=C+'h1{left:26px}p{left:28px}</style>'+WORDS
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    q=b.new_page(viewport=dict(width=1200,height=400)); q.set_content(WIDE)
    print(q.evaluate('''async()=>{await document.fonts.load('800 96px W');await document.fonts.load('600 25px W');const h=document.querySelector('h1'),p=document.querySelector('p');let s=96;while(h.offsetWidth>660){s-=.5;h.style.fontSize=s+'px'}const H=h.offsetHeight,t=Math.round((82+288+25-(H+18+31))/2)-6;h.style.top=t+'px';p.style.top=(t+H+18)+'px';return [s,h.offsetWidth,t,H,p.offsetWidth]}'''))
    q.wait_for_timeout(300); q.screenshot(path='lw.png',omit_background=True)
    q=b.new_page(viewport=dict(width=390,height=342),device_scale_factor=2); q.set_content(PH)
    print(q.evaluate('''async()=>{await document.fonts.load('800 50px W');await document.fonts.load('600 17px W');const h=document.querySelector('h1'),p=document.querySelector('p');let s=44;h.style.top='23px';h.style.fontSize=s+'px';while(h.offsetWidth>338){s-=.5;h.style.fontSize=s+'px'}p.style.fontSize='16px';p.style.top=(23+h.offsetHeight+15)+'px';return [s,h.offsetWidth,p.getBoundingClientRect().bottom]}'''))
    q.wait_for_timeout(300); q.screenshot(path='lp.png',omit_background=True); b.close()
