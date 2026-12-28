"""What is behind the door: stars and a dark planet with a thin AGC green rim (screen space, 1254 x 1254)."""
import numpy as np,cv2
H=W=1254;yy,xx=np.mgrid[0:H,0:W].astype(np.float32);r=np.random.default_rng(5)
I=np.zeros((H,W,3),np.float32)+np.array([13,11,10],np.float32)
def fbm(s,k):
    a=np.zeros((H,W),np.float32);w=1
    for o in range(k): n=r.random((3+int(H/s*2**o),3+int(W/s*2**o))).astype(np.float32);a+=cv2.resize(n,(W,H),interpolation=cv2.INTER_CUBIC)*w;w*=.55
    a-=a.min();return a/a.max()
neb=np.clip(fbm(520,5)-.45,0,1)*2;I+=neb[...,None]*np.array([20,18,14],np.float32)
for _ in range(900):
    x,y,b,s=r.uniform(0,W),r.uniform(0,H),r.random()**3,r.uniform(.5,1.1);
    X,Y=int(x),int(y);a,b2,c,d=max(Y-5,0),Y+6,max(X-5,0),X+6
    I[a:b2,c:d]+=(np.exp(-((xx[a:b2,c:d]-x)**2+(yy[a:b2,c:d]-y)**2)/(2*s*s))*(40+215*b))[...,None]*np.array([1,1,.97],np.float32)
# our own moon, the one from the birthday header, cut out and laid on this sky
from agc_green import agc
B=cv2.imread('../bday/src.png').astype(np.float32)
pts=[]
for x in range(560,1660,10):
    c=B[250:640,x];l=c.max(1);k=np.where((l>120)&(np.convolve(l,np.ones(9)/9,'same')>75))[0]
    if len(k):pts.append((x,250+k[0]))
p=np.array(pts,np.float64)
for _ in range(6):
    A=np.c_[2*p[:,0],2*p[:,1],np.ones(len(p))];q=np.linalg.lstsq(A,(p**2).sum(1),rcond=None)[0];Rs=np.sqrt(q[2]+q[0]**2+q[1]**2);e=np.hypot(p[:,0]-q[0],p[:,1]-q[1])-Rs;p=p[np.abs(e)<max(2.5,e.std()*1.6)]
print('moon circle',q[:2],Rs,len(p),np.abs(e).max())
Z=1.30;AX,AY=627.,602.                       # where the top of the moon sits
sx=q[0]+(xx-AX)/Z;sy=(q[1]-Rs)+(yy-AY)/Z;sy=np.minimum(sy,722)
M=cv2.remap(B,sx.astype(np.float32),sy.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
R=Rs*Z;cx,cy=AX,AY+R;d=(np.hypot(xx-cx,yy-cy)-R).astype(np.float32);ins=np.clip(.5-d,0,1)
g=M[...,:1]*.25+M[...,1:2]*.45+M[...,2:3]*.30;g=g*np.array([.97,1,.98],np.float32);keep=np.exp(np.minimum(d,0)/20)[...,None]*.45;P=g*(1-keep)+agc(M)*keep
P=(P-128)*1.10+122;P=np.clip(P,0,255)
sh=(1-(lambda k:k*k*(3-2*k))(np.clip((yy-800)/275,0,1)))*(.62+.38*np.clip(1-np.abs(xx-560)/900,0,1));P=P*sh[...,None]+np.array([10,10,10],np.float32)*(1-sh[...,None])
I=I*(1-ins[...,None])+P*ins[...,None]
G=np.array([75,198,146],np.float32);side=.35+.65*np.exp(-((xx-560)/520)**2)
rim=np.exp(-np.clip(d,0,None)/22)*(d>-1)*.34+np.exp(-np.clip(d,0,None)/4.5)*(d>-1)*.6+np.exp(d.clip(None,0)/7)*(d<=-1)*.55
I+=(rim*side)[...,None]*G+(np.exp(-(d/1.8)**2)*side*.5)[...,None]*np.array([190,235,215],np.float32)
np.save('space.npy',np.clip(I,0,255));cv2.imwrite('space.png',np.clip(I,0,255).astype(np.uint8))
