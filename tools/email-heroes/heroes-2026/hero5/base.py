# recolor neon lime -> AGC green (#92C64B family), gold untouched; then set the website hero text
import cv2,numpy as np
from playwright.sync_api import sync_playwright
a=cv2.imread('/mnt/user-data/uploads/9e776143-image.png').astype(np.float32)/255
rx=np.clip((np.arange(a.shape[1])-830)/330,0,1);rx=rx*rx*(3-2*rx);a[:470]*=np.maximum(rx,0)[None,:,None]
h=cv2.cvtColor(a,cv2.COLOR_BGR2HSV);H,S,V=cv2.split(h)
w=np.clip((H-54)/10,0,1)*np.clip((160-H)/20,0,1)
m0=(w>.9)&(V>.45)&(S>.4);k=np.median(S[m0]);print('sat',k,'hue',np.median(H[m0]))
q_=max(0,1-.635/k)
H2=H+w*(87-H)*.92;S2=S*(1-w*q_);V2=V*(1-w*.06)
o=cv2.cvtColor(cv2.merge([H2,S2,V2]),cv2.COLOR_HSV2BGR)
o=cv2.resize(o,(2400,800),interpolation=cv2.INTER_CUBIC);cv2.imwrite('bg.png',np.clip(o*255,0,255).astype('uint8'))
html='''<meta charset=utf-8><style>@font-face{font-family:W;font-weight:800;src:url(file:///home/claude/wk/kit/wix-madefor-display-latin-800-normal.woff2)}@font-face{font-family:W;font-weight:600;src:url(file:///home/claude/wk/kit/wix-madefor-display-latin-600-normal.woff2)}
body{margin:0;width:1200px;height:400px;background:url(bg.png) 0 0/1200px 400px;font-family:W;color:#fff}
h1{position:absolute;left:66px;top:82px;margin:0;font-size:96px;line-height:.98;letter-spacing:-.047em;font-weight:800}h1 span{color:#8f8f97}h1 i{display:inline-block;width:.14em;height:.14em;margin-left:.055em;vertical-align:baseline;line-height:0;background:#92C64B;font-size:1em;overflow:hidden;color:transparent}
p{position:absolute;left:72px;top:288px;margin:0;font-size:25px;font-weight:600;letter-spacing:-.005em;color:#e2e4e2}</style>
<h1>Payload<br><span>in transit<i></i></span></h1><p>Your graphics are on their way.</p>'''
open('t.html','w').write(html)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);q=b.new_page(viewport=dict(width=1200,height=400),device_scale_factor=2)
    q.goto('file:///home/claude/wk/hero5/t.html');q.wait_for_timeout(700);q.screenshot(path='still2x.png');b.close()
