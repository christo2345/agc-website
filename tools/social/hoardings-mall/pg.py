import re
s=open('t.py').read()
a=s.index("P={");b=s.index("with sync_playwright")
hd=lambda x,y,z=96:f'<div style="left:0;width:1254px;top:30px;font-size:{z}px">{x}</div><div style="left:0;width:1254px;top:140px;font-size:58px"><span>{y}<i></i></span></div>'
P={'p2':(hd('Coming soon','messages that<br>build the buzz'),1254,1254),'p3':(hd('Mall or street front','indoors or out,<br>built for the site',88),1254,1254),'p4':(hd('Straight and tight','for the whole<br>countdown'),1254,1254),
'p5':('<div style="left:0;width:1254px;top:20px;font-size:76px">One partner<i></i><br><span>Every location<i></i></span></div><div style="left:0;width:1254px;top:186px;font-size:54px">agcflow<i style="margin:0 .05em 0 .06em"></i>com</div>',1254,1254)}
exec(s[:a]+"P="+repr(P)+"\n"+s[b:])
import build,cv2,numpy as np
rd=lambda k:cv2.imread(k+'.png',-1).astype(np.float32)
def pg(k,s,url=False,zoom=0):
    L=rd(k)
    if url: build.ur=L
    else: build.hd=L
    f0=build.E3
    if not url: build.E3=lambda a,b,x:1.0 if (a,b)==(3.6,4.8) else f0(a,b,x)
    else: build.E3=lambda a,b,x:0.0 if (a,b)==(10.8,15.8) else f0(a,b,x)
    f=build.frame(int(s*30));build.E3=f0;cv2.imwrite(f'page_{k}.png',f)
pg('p2',7.9);pg('p3',2.75);pg('p4',4.35);pg('p5',15.8,True)
n=[cv2.imread(f'page_p{i}.png') for i in(2,3,4,5)];cv2.imwrite('psheet.png',cv2.resize(np.vstack([np.hstack(n[:2]),np.hstack(n[2:])]),(1500,1500),interpolation=cv2.INTER_AREA))
