# take both tower arms off the picture and save them as loose parts (arm_out = outer half of the top arm, arm_low = whole lower arm)
import cv2,numpy as np
a=cv2.imread('bg_orig.png').astype(np.float32);k=2400/2172;H,W=a.shape[:2];Y,X=np.mgrid[0:H,0:W].astype(np.float32);X/=k;Y/=k
def poly(P): m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.int32(np.array(P)*k*16)],255,cv2.LINE_AA,4);return m.astype(np.float32)/255
V=a.max(2);sol=np.clip((V-9)/20,0,1)
ZIG=[(1937,199),(1926,210),(1938,219),(1923,229),(1937,238),(1928,252)]
out=poly([(1815,202)]+ZIG+[(1815,246)]);low=poly([(1815,299),(1990,306),(1990,347),(1815,342)])
for n,m in (('arm_out',out),('arm_low',low)): cv2.imwrite(n+'.png',np.dstack([a,cv2.GaussianBlur(m*sol,(0,0),.5)*255]).clip(0,255).astype('uint8'))
b=a.copy();y=lambda v:int(v*k)
for y0,y1,x0,mask in ((196,254,1808,poly([(1808,196)]+[(p[0]+1,p[1]) for p in ZIG]+[(1808,254)])),(293,351,1808,poly([(1808,293),(1989,300),(1989,351),(1808,351)]))):
    r=slice(y(y0),y(y1));n=y(y1)-y(y0)
    f=np.repeat(a[r,y(1806):y(1806)+1],W,1);src=a[y(262):y(262)+min(n,y(290)-y(262))];c=y(1977);f[:,c:]=np.concatenate([src]*3,0)[:n,c:]   # tower post behind the arm
    mm=mask[r][...,None];b[r]=b[r]*(1-mm)+f*mm
cv2.imwrite('bg.png',b.clip(0,255).astype('uint8'))
