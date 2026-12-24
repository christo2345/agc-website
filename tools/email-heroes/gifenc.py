# GIF writer that keeps the background exactly the email card colour #0b0c0e
import subprocess,glob,os,numpy as np,cv2
from concurrent.futures import ThreadPoolExecutor
CARD=np.array([0x0e,0x0c,0x0b])
def clean(f):
    a=cv2.imread(f);m=(np.abs(a.astype(int)-CARD).max(2)<=3);a[m]=CARD;cv2.imwrite(f,a,[cv2.IMWRITE_PNG_COMPRESSION,1])
# --- stars, same recipe as the website hero: 3 sizes, 6 percent AGC green, soft twinkle. Only in the empty sky: never on the object, the text or the floor.
def sky(fd):
    F=sorted(glob.glob(fd+'/[0-9]*.png'));V=np.max([cv2.imread(F[i]).max(2) for i in (0,len(F)//4,len(F)//2,3*len(F)//4,len(F)-1)],0)
    o=(V>46).astype(np.uint8);o[:,:520]=0;o[338:]=0                       # the object: close its outline, fill it
    q=np.where(o[322:338].any(0))[0]
    if len(q): o[336:338,q.min():q.max()+1]=1   # the floor closes it at the bottom
    if fd=='f1': cv2.fillPoly(o,[np.array([(905,270),(1030,262),(1075,338),(858,338)],np.int32)],1);cv2.fillPoly(o,[np.array([(800,235),(880,120),(1040,45),(1095,60),(1070,170),(960,275),(850,280)],np.int32)],1)
    if fd in ('f8','f14'): cv2.fillPoly(o,[np.array([(808,50),(1055,12),(1078,40),(1056,338),(786,338)],np.int32)],1)
    o=cv2.copyMakeBorder(o,30,30,30,30,cv2.BORDER_CONSTANT);o=cv2.morphologyEx(o,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(31,31)))[30:-30,30:-30]
    c,_=cv2.findContours(o,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE);m=np.zeros_like(o);cv2.drawContours(m,c,-1,1,-1)
    m=cv2.dilate(m,np.ones((9,9)));t=cv2.dilate((V>34).astype(np.uint8),np.ones((9,9)));k=(m|t)==0;k[336:]=False;return k
def stars(fd,seed=7):
    k=sky(fd);R=np.random.default_rng(seed);L=[]
    for _ in range(int(1200*400/1500)):
        x,y,u=R.uniform(3,1197),R.uniform(3,397),R.random();z=0 if u<.55 else 1 if u<.87 else 2
        r=[.62,.95,1.45][z]*(.7+R.random()*.6);a=[.5,.78,1.0][z]*(.6+R.random()*.4);p=R.random()*6.28;c=int(R.integers(1,3));g=R.random()<.06
        if k[int(y),int(x)]: L.append((x,y,r,a,p,c,g))
    return L
def paint(fd,L):
    F=sorted(glob.glob(fd+'/[0-9]*.png'))
    def one(i):
        A=cv2.imread(F[i]).astype(np.float32);t=i/len(F)
        for x,y,r,a,p,c,g in L:
            x0,y0=int(x)-3,int(y)-3;Y,X=np.mgrid[max(y0,0):min(y0+7,400),max(x0,0):min(x0+7,1200)]
            q=np.clip(r+.5-np.hypot(X-x,Y-y),0,1)*a*(.72+.28*np.sin(6.2832*c*t+p));q=q[...,None]
            s=A[Y[0,0]:Y[-1,0]+1,X[0,0]:X[0,-1]+1];s[:]=s*(1-q)+np.array([168,233,207] if g else [255,255,255],np.float32)*q
        cv2.imwrite(F[i],np.clip(A+.5,0,255).astype('uint8'),[cv2.IMWRITE_PNG_COMPRESSION,1])
    with ThreadPoolExecutor(2) as e: list(e.map(one,range(len(F))))
def enc(fd,out,loop='0',colors=250,scale=3):
    with ThreadPoolExecutor(2) as e: list(e.map(clean,sorted(glob.glob(fd+'/[0-9]*.png'))))
    L=stars(fd,7+int(''.join(ch for ch in fd if ch.isdigit()) or 0));paint(fd,L);print(fd,len(L),'stars')
    p=fd+'/pal.png'
    subprocess.run(['ffmpeg','-v','error','-y','-framerate','10','-i',fd+'/%03d.png','-vf',f'palettegen=max_colors={colors}:stats_mode=full:reserve_transparent=1',p],check=True)
    a=cv2.imread(p,cv2.IMREAD_UNCHANGED);rgb=a[...,:3].astype(int);d=np.abs(rgb-CARD).max(2);op=a[...,3]>0
    near=(d<=5)&op
    if not near.any(): near=(d==d[op].min())&op
    a[...,:3][near]=CARD;cv2.imwrite(p,a)
    subprocess.run(['ffmpeg','-v','error','-y','-framerate','10','-i',fd+'/%03d.png','-i',p,'-lavfi',f'paletteuse=dither=bayer:bayer_scale={scale}:diff_mode=rectangle','-loop',loop,out],check=True)
