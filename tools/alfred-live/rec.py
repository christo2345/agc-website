import sys,base64,time
from playwright.sync_api import sync_playwright
N=int(sys.argv[1]); ST=int(sys.argv[2])
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':1000,'height':1040}); g.on('console',lambda m:print('C',m.text[:200])); g.on('pageerror',lambda e:print('E',str(e)[:300]))
    g.goto('file:///home/claude/w/alf/p.html'); g.wait_for_timeout(3000)
    g.evaluate('STEP(3000)'); g.evaluate('STEP(Math.ceil(NOW/14000)*14000-NOW)')
    t=time.time()
    for k in range(N):
        d=g.evaluate('(STEP(%d),SHOT())'%(ST if k else 0) if k else '(STEP(20),SHOT())'); open('fr/%03d.png'%k,'wb').write(base64.b64decode(d.split(',')[1]))
    print(N,'frames',round(time.time()-t,1),'s'); b.close()
