import re
from playwright.sync_api import sync_playwright
R='/home/claude/christo2345/agc-website/'
with sync_playwright() as p:
    b=p.chromium.launch()
    h=open('/home/claude/work/mr_after.html').read().replace('https://christo2345.github.io/agc-website/','file://'+R)
    h=re.sub(r'\.png\?v=2','.png',h); open('/home/claude/work/mr_local.html','w').write(h)
    for w in (1200,390):
        g=b.new_page(viewport={'width':w,'height':900}); g.goto('file:///home/claude/work/mr_local.html'); g.wait_for_timeout(5000)
        print(w,g.evaluate('document.documentElement.scrollWidth')); g.screenshot(path=f'/home/claude/work/mr{w}.png',full_page=True)
