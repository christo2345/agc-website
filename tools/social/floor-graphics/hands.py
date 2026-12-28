import cv2,numpy as np
from agc_green import agc
a=cv2.imread('hands_src.png').astype(np.float32);b,g,r=a[...,0],a[...,1],a[...,2]
k=np.clip((np.minimum(r,b)-g)/244,0,1);al=1-k
fg=(a-k[...,None]*np.array([251,2,252],np.float32))/np.maximum(al,.08)[...,None]
fg=np.clip(fg,0,255);m=np.minimum(fg[...,0],fg[...,2]);ex=np.clip(m-fg[...,1],0,None);fg[...,0]-=ex;fg[...,2]-=ex   # no magenta left on the edges
al=np.clip((al-.10)/.86,0,1);al=cv2.erode(al,np.ones((3,3),np.uint8))*.5+al*.5
o=np.clip((fg[...,2]-fg[...,0]-10)/24,0,1)*np.clip((fg[...,2]*1.02-fg[...,1])/(.10*np.maximum(fg[...,2],1)),0,1)   # the elevator's orange light
gr=(fg[...,1]>fg[...,0]+28)&(fg[...,1]>=fg[...,2]*1.02);l=fg.mean(2);soft=cv2.GaussianBlur(o,(0,0),1.2)*(~gr)
cool=np.minimum(l*.50+16,78)[...,None]*np.array([1.03,1.0,.97],np.float32);fg=fg*(1-soft[...,None])+cool*soft[...,None]
l=fg.mean(2,keepdims=True);n=(~gr)[...,None].astype(np.float32);n=cv2.GaussianBlur(n,(0,0),1.0)[...,None];fg=fg*(1-.85*n)+(l*np.array([1.02,1.0,.98],np.float32))*.85*n
fg=agc(fg);np.save('hands.npy',np.dstack([fg,al*255]).astype(np.float32))
t=np.dstack([np.clip(fg*al[...,None]+np.array([13,11,10])*(1-al[...,None]),0,255)]).astype(np.uint8);cv2.imwrite('hands_chk.png',t[480:1100,60:680])
