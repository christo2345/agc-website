# Mission update (Dec 27 2026, Chris approved the ChatGPT picture): AGC green, white floor, card colour background, website hero text
import cv2,numpy as np
from playwright.sync_api import sync_playwright
a=cv2.imread('src.png').astype(np.float32)/255
h=cv2.cvtColor(a,cv2.COLOR_BGR2HSV);H,S,V=cv2.split(h)
w=np.clip((H-54)/10,0,1)*np.clip((160-H)/20,0,1)
m0=(w>.9)&(V>.45)&(S>.4);k=np.median(S[m0]);print('sat',k,'hue',np.median(H[m0]))
q_=max(0,1-.635/k)
H2=H+w*(87-H)*.92;S2=S*(1-w*q_);V2=V*(1-w*.06)
o=cv2.cvtColor(cv2.merge([H2,S2,V2]),cv2.COLOR_HSV2BGR)*255
Y,X=np.mgrid[0:724,0:2172].astype(np.float32)
def ss(v): v=np.clip(v,0,1); return v*v*(3-2*v)
hh=cv2.cvtColor(o/255,cv2.COLOR_BGR2HSV);Vv=o.max(2);lum=o@np.array([.114,.587,.299],np.float32)
green=ss((hh[...,0]-50)/14)*ss((175-hh[...,0])/20)*ss((hh[...,1]-.12)/.2)
# floor streak (right, below the planet) becomes white; the green curve bottom left keeps its colour
floor=ss((Y-600)/25)*ss((X-1150)/60)*green
wf=(.62*Vv+.38*lum)
o=o*(1-floor[...,None])+(wf[...,None]*np.array([.985,1,.985],np.float32))*floor[...,None]
CARD=np.array([0x0e,0x0c,0x0b],np.float32)
o=np.clip(o-3,0,None)*255/252;o=255-(255-o)*(255-CARD)/255
cv2.imwrite('bg2.png',np.clip(cv2.resize(o,(2400,800),interpolation=cv2.INTER_CUBIC)+.5,0,255).astype('uint8'))
html='''<meta charset=utf-8><style>@font-face{font-family:W;font-weight:800;src:url(file:///home/claude/wk/kit/wix-madefor-display-latin-800-normal.woff2)}@font-face{font-family:W;font-weight:600;src:url(file:///home/claude/wk/kit/wix-madefor-display-latin-600-normal.woff2)}
body{margin:0;width:1200px;height:400px;background:url(bg2.png) 0 0/1200px 400px;font-family:W;color:#fff}
h1{position:absolute;left:66px;top:82px;margin:0;font-size:96px;line-height:.98;letter-spacing:-.047em;font-weight:800}h1 span{color:#8f8f97}h1 i{display:inline-block;width:.14em;height:.14em;margin-left:.055em;vertical-align:baseline;line-height:0;background:#92C64B;font-size:1em;overflow:hidden;color:transparent}
p{position:absolute;left:72px;top:288px;margin:0;font-size:25px;font-weight:600;letter-spacing:-.005em;color:#e2e4e2}</style>
<h1>Mission<br><span>update<i></i></span></h1><p>Here&rsquo;s today&rsquo;s progress on your mission.</p>'''
open('t2.html','w').write(html)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);q=b.new_page(viewport=dict(width=1200,height=400),device_scale_factor=2)
    q.goto('file:///home/claude/wk/hero21/t2.html');q.wait_for_timeout(900);q.screenshot(path='still2x.png');b.close()
