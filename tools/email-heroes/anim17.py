# Welcome aboard: the lift doors start closed, then open slowly on the astronaut while a light climbs both sides of the frame; star flashes when they meet.
# First picture = doors open (that is all old Outlook shows).
from gifenc import enc
import numpy as np,cv2,os,glob,subprocess
N=64;K=1200/2172
B=cv2.resize(cv2.imread('../hero17/still2x.png'),(1200,400),interpolation=cv2.INTER_AREA).astype(np.float32)
Y,X=np.mgrid[0:400,0:1200].astype(np.float32)
def ss(v): v=np.clip(v,0,1); return v*v*(3-2*v)
cx,cy=1665*K,45*K
EL,ER,MID=854.2,991.2,922.7; TW=43.
def tri(d): e=np.mod(d-TW,54); return np.where(d<TW,d,np.where(e<27,TW-e,TW-54+e))   # mirrored brushed metal between 16 and 43 px, never repeats the bright edge
top=41-(X-853)*.04; bot=358.6+(X-853)*.011
vy=np.clip(Y-top+.5,0,1)*np.clip(bot-Y+.5,0,1)
# the lift opens almost all the way: the warm cabin wall is continued left and right behind the doors
OPEN=-41.
def cabin(B):
    W=B.copy();rng=np.random.default_rng(1)
    for x in range(800,860):
        d=859-x;src=B[:,855+[0,1,2,3,4,5,5,4,3,2,1,0][d%12],:].copy();src=B[:,856:861].mean(1)*.75+src*.25
        W[:,x]=np.where((vy[:,x]>0)[:,None],W[:,x]*(1-vy[:,x])[:,None]+(src*(1-.34*min(d/46,1)))*vy[:,x][:,None],W[:,x])
    for x in range(986,1050):
        d=x-986;src=B[:,981:986].mean(1)*.75+B[:,981+[0,1,2,3,4,4,3,2,1,0][d%10]]*.25
        W[:,x]=np.where((vy[:,x]>0)[:,None],W[:,x]*(1-vy[:,x])[:,None]+(src*(1-.34*min(d/46,1)))*vy[:,x][:,None],W[:,x])
    return W
def doors(F,s):           # s = how far each door has moved in from open (0..68.5)
    e=EL+s; sh=.04*s*(1-np.clip((Y-41)/317,0,1))-.011*s*np.clip((Y-41)/317,0,1)
    L=cv2.remap(B,(EL-tri(e-X)).astype(np.float32),(Y+sh).astype(np.float32),cv2.INTER_LINEAR)
    m=np.clip(e-X+.5,0,1)*np.clip((X-797)/6,0,1)*vy
    F=F*(1-m[...,None])+L*m[...,None]
    e2=ER-s
    Rr=cv2.remap(B,(ER+tri(X-e2)).astype(np.float32),(Y-sh).astype(np.float32),cv2.INTER_LINEAR)
    m=np.clip(X-e2+.5,0,1)*np.clip((1053-X)/6,0,1)*vy
    return F*(1-m[...,None])+Rr*m[...,None]
W=cabin(B)
dx,dy=X-cx,Y-cy;r=np.hypot(dx,dy);fade=np.clip(1-r/196,0,1)**1.5
def ray(a,L,wd):
    c,s=np.cos(a),np.sin(a);u=np.abs(dx*c+dy*s);v=np.abs(-dx*s+dy*c)
    return np.exp(-(v/(wd*np.clip(1-u/L,.02,1)))**2)*np.clip(1-u/L,0,1)**1.3
def layer(k): return ray(0,85+120*k,3)+ray(np.pi/2,85+120*k,3)+.6*ray(np.pi/4,55+70*k,2.2)+.6*ray(-np.pi/4,55+70*k,2.2)+1.1*np.exp(-(r/21)**2)+.55*np.exp(-(r/60)**2)
D=[(1211,130,31,.70,.75),(2128,91,31,.45,.6),(2152,261,32,.92,.75)]
paths=[[(1412,624),(1412,400),(1412,150),(1416,95),(1435,64),(1480,51),(1570,48),(1665,45)],[(1928,626),(1928,400),(1928,130),(1922,80),(1900,48),(1860,38),(1760,41),(1665,45)]]
PP=[]
for P in paths:
    P=np.array(P,float)*K;s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];PP.append((P,s/s[-1]))
O0,O1=.12,.62
def shut(t): return float(1-ss((t-O0)/(O1-O0)))
def flash(t): return float(ss((t-O1)/.07)*(1-ss((t-O1-.09)/.27)))
warm=np.array([110,205,255],np.float32)/255
fl=np.exp(-((X-MID)/80)**4)*np.clip((Y-359)/2,0,1)*np.clip((392-Y)/20,0,1)
os.makedirs('f17',exist_ok=True);[os.remove(f) for f in glob.glob('f17/*')]
cv2.imwrite('f17/000.png',np.clip(doors(W.copy(),OPEN)+.5,0,255).astype('uint8'))   # doors open, shown 0.02 s
for i in range(N):
    t=i/N;c=shut(t);s=OPEN+(68.5-OPEN)*c;F=doors(W.copy(),s)
    F*=(1-fl*c*.62)[...,None]
    if c>.3:   # inside light leaks through the closed gap
        F=255-(255-np.clip(F,0,255))*(1-np.clip(.30*c*np.exp(-((X-MID)/9)**2)*vy,0,1)[...,None]*warm)
    for x,y,q,p,g in D:
        d=np.hypot(X-x*K,Y-y*K);q*=K;m=np.clip((q+2.5-d)/4,0,1);z=np.cos(np.pi*(((t-p+.5)%1)-.5))**4;F*=(1+m*(-.28+(.28+g)*z))[...,None]
    up=flash(t);k=max(up,.0)
    L=np.clip((layer(k)*k*1.25+layer(0)*.42*c*np.clip((Y-34)/8,0,1))*fade,0,1)[...,None]
    F=255-(255-np.clip(F,0,255))*(1-L*np.array([120,214,255],np.float32)/255)
    v=(t-O0)/(O1-O0)
    if 0<=v<1.1:
        a=ss(v/.1)*(1-ss((v-1)/.1));q=ss(min(v,1))*.35+min(v,1)*.65
        for P,S in PP:
            for j in range(18):
                z=q-j*.010
                if z<0:break
                x,y=np.interp(z,S,P[:,0]),np.interp(z,S,P[:,1]);d2=((X-x)**2+(Y-y)**2)/4.4
                L=np.clip(a*(1-j/18)*(.95*np.exp(-d2/10)+.17*np.exp(-d2/150)),0,1)[...,None]
                F=F*(1-L)+L*np.array([90,245,175],np.float32)
    cv2.imwrite(f'f17/{i+1:03d}.png',np.clip(F+.5,0,255).astype('uint8'))
out='../hero17/agc-hero-17-welcome-aboard.gif'
enc('f17',out,'-1',200,4)
b=bytearray(open(out,'rb').read());p=b.index(b'\x21\xf9\x04');b[p+4:p+6]=(2).to_bytes(2,'little');open(out,'wb').write(b)   # first picture 0.02 s
print(out,os.path.getsize(out))
