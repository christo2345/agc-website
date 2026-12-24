import cv2,numpy as np
im=cv2.imread('../hero7/still2x.png').astype(np.float32);h,w=im.shape[:2];s=2400/2172
cx,cy=1573*s,540*s;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);r=np.hypot(xx-cx,yy-cy)
B,G,R=im[...,0],im[...,1],im[...,2]
def ss(v): v=np.clip(v,0,1);return v*v*(3-2*v)
noz=np.zeros((h,w),np.uint8);cv2.fillPoly(noz,[np.array([(1700,543),(1775,543),(1781,584),(1694,584)],np.int32)],255)
body=np.zeros((h,w),np.uint8);cv2.fillPoly(body,[np.array([(1640,380),(1830,380),(1806,520),(1798,546),(1680,546),(1672,520)],np.int32)],255)
nozf=cv2.GaussianBlur(noz,(0,0),1.2).astype(np.float32)/255;bodyf=cv2.GaussianBlur(body,(0,0),1.2).astype(np.float32)/255
fin=((G>B*2.2)&(G>70)&(G>R*1.02)&(r>62*s)&(np.abs(xx-cx)>66*s-(yy-cy)*0)).astype(np.uint8)
fin=cv2.morphologyEx(fin,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));fin=cv2.dilate(fin,np.ones((3,3),np.uint8));finf=cv2.GaussianBlur(fin.astype(np.float32),(0,0),1)
ref=np.repeat(np.median(im[:,1430:1530],axis=1)[:,None],w,1)
air=(1-np.clip(nozf+bodyf+finf,0,1))
ring=(r>128*s)&(r<150*s)&(air>.99)&(yy>560)&(yy<690)
plate=ref+np.median((im-ref)[ring],0)
rng=np.random.default_rng(1);plate=plate+rng.normal(0,.7,im.shape)
fade_y=1-ss((yy-672)/20)
finf=finf*fade_y
m=fade_y*(1-ss((r-100*s)/(30*s)))*air
off=im*(1-m[...,None])+np.clip(plate,0,255)*m[...,None]
# metal: neutral and darker. fins: the yellow rim back to green
grey=(off.mean(2,keepdims=True)*np.array([1.02,1.0,.98])).astype(np.float32)
k=(1-ss((r-20*s)/(95*s)))
grey=np.minimum(grey,85+.2*grey)*(1-.35*k[...,None])
mm=np.clip(nozf+bodyf*k,0,1)[...,None];off=off*(1-mm)+grey*mm
rim=(finf*(1-ss((r-120*s)/(60*s))))[...,None];g=off.copy();g[...,2]=np.minimum(g[...,2],g[...,1]*.72);off=off*(1-rim)+g*rim
off=np.clip(off,0,255).astype(np.uint8);cv2.imwrite('off.png',off)
cv2.imwrite('offc.png',np.hstack([im[420:760,1500:1980],off[420:760,1500:1980]]))
