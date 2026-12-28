"""Quick question header: dish rings, base and the period in the approved orange (243,176,73 as in 'Revised invoice needed')."""
import numpy as np, cv2, sys
from PIL import Image
P=np.array([(788,268),(796,212),(866,112),(976,48),(1078,28),(1112,44),(1108,112),(1066,232),(1042,300),(1084,335),(1084,378),(852,378),(852,336),(892,306),(880,296),(800,284)],float)
def run(src,dst,poly,dotbox):
    im=Image.open(src);F=[];D=[]
    for i in range(im.n_frames): im.seek(i);F.append(np.asarray(im.convert('RGB')).astype(np.float32));D.append(im.info.get('duration',100))
    h,w=F[0].shape[:2];pm=np.zeros((h,w),np.uint8);cv2.fillPoly(pm,[np.round(poly).astype(np.int32)],255);pm=cv2.GaussianBlur(pm,(0,0),1.2).astype(np.float32)/255
    x0,y0,x1,y1=dotbox;O=np.array([243,176,73],np.float32);out=[]
    for a in F:
        r,g,b=a[...,0],a[...,1],a[...,2];wt=np.clip((g-np.maximum(r,b)-3)/14,0,1)*pm
        t=np.array([242,160,40],np.float32)/242;ex=np.clip(b/np.maximum(g,1),0,1)[...,None]
        a=a*(1-wt[...,None])+(g*1.22)[...,None]*(t*(1-ex*.35)+ex*.35)*wt[...,None]
        d=a[y0:y1,x0:x1];k=np.clip((d[...,0]-d[...,2]-12)/45,0,1)[...,None];a[y0:y1,x0:x1]=d*(1-k)+O*k
        out.append(np.clip(a+.5,0,255).astype(np.uint8))
    # palette from several frames, with the exact orange kept in it
    s=np.vstack([out[i] for i in (0,len(out)//3,2*len(out)//3,len(out)-1)])
    q=Image.fromarray(s).quantize(colors=250,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE);pal=q.getpalette()[:750]+[243,176,73,214,152,60,120,90,45]+[0,0,0]*3
    ref=Image.new('P',(1,1));ref.putpalette(pal[:768])
    p=[Image.fromarray(o).quantize(palette=ref,dither=Image.Dither.NONE) for o in out]
    p[0].save(dst,save_all=True,append_images=p[1:],duration=D,loop=im.info.get('loop',0),disposal=1)
a=np.array(Image.open('qp.gif').convert('RGB')).astype(int);m=(a[...,0]-a[...,2]>40)&(a[...,0]>150);m[300:]=False;yy,xx=np.where(m);print('phone dot',xx.min(),yy.min(),xx.max(),yy.max())
b=np.array(Image.open('qw.gif').convert('RGB')).astype(int);m=(b[...,0]-b[...,2]>40)&(b[...,0]>150);m[:,600:]=False;m[:200]=False;m[275:]=False;y2,x2=np.where(m);print('wide dot',x2.min(),y2.min(),x2.max(),y2.max())
run('qw.gif','qw2.gif',P,(x2.min()-3,y2.min()-3,x2.max()+4,y2.max()+4))
Q=np.stack([(P[:,0]-797)*.807+493,(P[:,1]-35)*.807+379],1)
run('qp.gif','qp2.gif',Q,(xx.min()-3,yy.min()-3,xx.max()+4,yy.max()+4))
