# take the stamp + star off the page
import cv2,numpy as np
a=cv2.imread('/mnt/user-data/uploads/7a4129d3-1798141772129_image.png').astype(np.float32)
h,w=a.shape[:2];Y,X=np.mgrid[0:h,0:w].astype(np.float32)
m=np.zeros((h,w),np.uint8)
cv2.ellipse(m,(1837,367),(132,122),-20,0,360,255,-1)
cv2.fillPoly(m,[np.array([(1800,225),(1880,214),(1893,180),(1925,178),(1978,200),(1968,300),(1800,300)],np.int32)],255)
keep=np.zeros_like(m);cv2.line(keep,(1640,253),(1884,205),255,11);cv2.line(keep,(1650,217),(1911,161),255,13);cv2.line(keep,(1632,290),(1788,260),255,13)
m[keep>0]=0
cv2.line(m,(1893,216),(1893,190),255,14)
page=np.array([(1600,235),(1985,140),(1950,470),(1560,520)],np.int32);pg=np.zeros_like(m);cv2.fillPoly(pg,[page],1)
hsv=cv2.cvtColor((a/255).astype(np.float32),cv2.COLOR_BGR2HSV)
d=cv2.dilate(m,np.ones((45,45)))
ok=(pg>0)&(d==0)&(hsv[...,2]<.24)&(hsv[...,1]<.35);print(ok.sum())
A=np.c_[np.ones(ok.sum()),X[ok]/1000,Y[ok]/1000]
fit=np.dstack([np.linalg.lstsq(A,a[...,c][ok],rcond=None)[0]@np.stack([np.ones(h*w),X.ravel()/1000,Y.ravel()/1000]) for c in range(3)]).reshape(h,w,3)
# brushed metal: noise smeared along the page direction, as strong as the real one
p=a[318:413,1615:1700];sd=(p-cv2.GaussianBlur(p,(0,0),9)).mean(2).std()
rng=np.random.default_rng(3);nz=rng.normal(size=(h,w)).astype(np.float32)
kk=np.zeros((61,61),np.float32);cv2.line(kk,(2,34),(58,26),1,1);kk/=kk.sum();nz=cv2.filter2D(nz,-1,kk);nz=nz-cv2.GaussianBlur(nz,(0,0),9);t=(nz/nz.std()*sd)[...,None]
# smooth fill that meets the page around it (no visible disc), pulled halfway to the page's own shade
gr=a.min(2);H=(m>0)|(keep>0)|(pg==0)|(hsv[...,2]>.36)
v=np.where(H,0,gr).astype(np.float32);ww=(~H).astype(np.float32)
lo=cv2.GaussianBlur(v,(0,0),38)/(cv2.GaussianBlur(ww,(0,0),38)+1e-4)
base=.5*lo+.5*fit.min(2);fit=np.dstack([base*1.0,base*1.045,base*1.0])
f=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),7);f=np.clip(f*1.0,0,1)[...,None]
f=np.maximum(f,(cv2.erode(m,np.ones((9,9)))/255.)[...,None])
f[keep>0]=0
o=a*(1-f)+(fit+t)*f
# leftover gold haze -> page colour
hz=cv2.GaussianBlur(cv2.dilate(m,np.ones((130,130))).astype(np.float32)/255,(0,0),22)
edge=(hsv[...,1]>.45)&(hsv[...,0]>60);r=np.clip((o[...,2]-o[...,1]+3)/7,0,1)*hz*(~edge);g=o.min(2)
o=o*(1-r[...,None])+np.dstack([g,g*1.03,g])*r[...,None]
cv2.imwrite('clean.png',np.clip(o,0,255).astype('uint8'))
gm=((hsv[...,0]>25)&(hsv[...,0]<52)&(hsv[...,1]>.4)&(hsv[...,2]>.6)&(X>1700)&(X<1950)&(Y>262)&(Y<475)).astype(np.uint8)
c=max(cv2.findContours(gm,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=len);print(cv2.fitEllipse(c))
