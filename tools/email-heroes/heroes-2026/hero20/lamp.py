# the beacon of "Mission cancelled", in orange, on top of this tower (run after base.py)
import cv2,numpy as np
s=cv2.imread('../hero9/bg_orig.png').astype(np.float32);ox=int(1930*2400/2172);c=s[0:143,ox:ox+243];h,w=c.shape[:2]
m=np.zeros((h*4,w*4),np.uint8);cv2.ellipse(m,(479,330),(194,195),0,180,360,255,-1);cv2.rectangle(m,(286,328),(672,445),255,-1);cv2.rectangle(m,(264,445),(694,516),255,-1)
m=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255
B,G,R=cv2.split(c);d=np.clip(R-np.maximum(G,B),0,None);Yc=np.mgrid[0:h,0:w][0]
col=ss=np.clip((112-Yc)/3.,0,1)                      # dome: orange; collar: neutral metal with a breath of orange
o=cv2.merge([B*1.0,G+.5*d,R]);gray=(.3*R+.59*G+.11*B)[...,None]*np.array([.93,1.02,1.12],np.float32)*1.25
o=o*col[...,None]+gray*(1-col[...,None])
z=.84;k=2400/2172;cx,by=(479/4,515/4);tx,ty=1998*k,93*k;M=np.float32([[z,0,tx-z*cx],[0,z,ty-z*by]])
q=cv2.warpAffine(np.dstack([o*m[...,None],m]),M,(2400,800),flags=cv2.INTER_AREA)
a=cv2.imread('bg.png').astype(np.float32);sh=cv2.GaussianBlur(q[...,3],(0,0),4);a=a*(1-.35*sh[...,None])
cv2.imwrite('bg.png',np.clip(a*(1-q[...,3:])+q[...,:3],0,255).astype('uint8'));cv2.imwrite('lampmask.png',(np.clip(cv2.warpAffine(m*col,M,(2400,800)),0,1)*255).astype('uint8'))
