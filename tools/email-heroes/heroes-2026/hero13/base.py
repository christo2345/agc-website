# recolor neon lime -> AGC green (#92C64B family), gold untouched; then set the website hero text
import cv2,numpy as np
from playwright.sync_api import sync_playwright
a=cv2.imread('/mnt/user-data/uploads/014cd58a-image.png').astype(np.float32)/255
# old route: yellow dots -> red
_p=np.array([(1262,460),(1290,452),(1340,436),(1400,418),(1450,408),(1500,404),(1545,406),(1590,420),(1640,440),(1690,447),(1740,446),(1785,432),(1830,408),(1870,388),(1905,377),(1938,374)],np.int32)
_m=np.zeros(a.shape[:2],np.uint8);cv2.polylines(_m,[_p],False,255,20,cv2.LINE_AA)
_h=cv2.cvtColor(a,cv2.COLOR_BGR2HSV);_w=np.clip((62-_h[...,0])/10,0,1)*np.clip((_h[...,1]-.3)/.2,0,1)*np.clip((_h[...,2]-.12)/.1,0,1)*(_m/255.)
_w[:,:1276]=0
_v=np.clip(_h[...,2]*1.35,0,1);_r=np.dstack([_v*.13,_v*.10,_v]).astype(np.float32);a=(a*(1-_w[...,None])+_r*_w[...,None]).astype(np.float32)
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
<h1>New mission<br><span>details<i></i></span></h1><p>Something has changed on your project.</p>'''
open('t.html','w').write(html)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);q=b.new_page(viewport=dict(width=1200,height=400),device_scale_factor=2)
    q.goto('file:///home/claude/wk/hero13/t.html');q.wait_for_timeout(700);q.screenshot(path='still2x.png');b.close()
