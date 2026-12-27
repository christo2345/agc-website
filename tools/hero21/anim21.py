# Mission update (Chris, Dec 27): the light circles the orbit ring for ever (2 laps per loop), like the Installation request header.
# It goes BEHIND the rocket and behind the planet (back half of the ring), never over them; the nose flashes as the light passes.
from gifenc import enc
import numpy as np,os,glob,json
from PIL import Image
from anim import C,K,X,Y,N,ss
name,(cx,cy),D,_,_=C[21]
B=np.asarray(Image.open('../hero21/still2x.png').convert('RGB').resize((1200,400),Image.LANCZOS)).astype(np.float32)
ex,ey,w,h,ang=json.load(open('../hero21/ell.json'));th=np.deg2rad(ang);a,b=w/2,h/2
T=np.linspace(0,2*np.pi,2000,endpoint=False)
U=np.c_[ex+a*np.cos(T)*np.cos(th)-b*np.sin(T)*np.sin(th), ey+a*np.cos(T)*np.sin(th)+b*np.sin(T)*np.cos(th)]
U=np.r_[U,U[:1]];S=np.r_[0,np.cumsum(np.hypot(*np.diff(U,axis=0).T))];S/=S[-1]
PC,PR=(1606,344),268                                   # the planet
axis=lambda x:ey+(x-ex)*np.tan(th+np.pi/2)   # the long axis of the ring
def hidden(x,y):                                        # full-size coordinates
    behind_planet=(y<axis(x)) and np.hypot(x-PC[0],y-PC[1])<PR+4
    behind_rocket=(1695<x<1935) and (y>axis(x)-60)
    return behind_planet or behind_rocket
VIS=np.array([0. if hidden(x,y) else 1. for x,y in U])
VIS=np.convolve(np.r_[VIS[-15:],VIS,VIS[:15]],np.ones(31)/31,'valid')   # soft in and out
def pos(q): q%=1; return np.interp(q,S,U[:,0])*K,np.interp(q,S,U[:,1])*K,np.interp(q,S,VIS)
# direction: along the front of the ring from left to right (the way the rocket points)
i0=np.argmin(np.hypot(*(U[:-1]-np.array([1300,479])).T));i1=np.argmin(np.hypot(*(U[:-1]-np.array([1500,463])).T))
DIR=1 if S[i1]>S[i0] else -1
qn=S[np.argmin(np.hypot(*(U[:-1]-np.array([1924,322])).T))]   # the nose
dx,dy=X-cx,Y-cy;r=np.hypot(dx,dy);fade=np.clip(1-r/196,0,1)**1.5
def ray(a_,L,wd):
    c,s=np.cos(a_),np.sin(a_);u=np.abs(dx*c+dy*s);v=np.abs(-dx*s+dy*c)
    return np.exp(-(v/(wd*np.clip(1-u/L,.02,1)))**2)*np.clip(1-u/L,0,1)**1.3
def layer(k): return ray(0,85+120*k,3)+ray(np.pi/2,85+120*k,3)+.6*ray(np.pi/4,55+70*k,2.2)+.6*ray(-np.pi/4,55+70*k,2.2)+1.1*np.exp(-(r/21)**2)+.55*np.exp(-(r/60)**2)
PX,PY,PRr=PC[0]*K,PC[1]*K,PR*K
pd=np.hypot(X-PX,Y-PY);disc=np.clip((PRr-1-pd)/3,0,1)
def glint(x,y,v):   # Chris, Dec 27 (3rd round): the light casts a soft reflection on the planet as it goes round
    near=np.exp(-max(np.hypot(x-PX,y-PY)-PRr,0)/38.)
    # Chris, Dec 27 (4th round): glow ONLY while the light is on the FRONT (visible) half of the ring, never behind the planet
    xf,yf=x/K,y/K; front=float(np.clip((yf-axis(xf))/40.+.5,0,1))*v
    near*=front
    if near<.02: return 0
    d2=(X-x)**2+(Y-y)**2
    return disc*near*(.22*np.exp(-d2/(2*50.**2))+.22*np.exp(-d2/(2*16.**2))*1.0)
def flash(q): return float(ss(q/.10)*(1-ss((q-.14)/.50)))
fd='f21';os.makedirs(fd,exist_ok=True);[os.remove(f) for f in glob.glob(fd+'/*')]
LAPS=2
for i in range(N):
    t=i/N;G=np.zeros((400,1200),np.float32);H=G.copy()
    for x,y,q,p,g in D:
        d=np.hypot(X-x*K,Y-y*K);q*=K;m=np.clip((q+2.5-d)/4,0,1);hh=np.exp(-(np.maximum(d-q,0)/9)**2)*(d>q-2)
        z=np.cos(np.pi*(((t-p+.5)%1)-.5))**4;G+=m*(-.28+(.28+g)*z);H+=hh*z*g*16
    F=B*(1+G[...,None])+H[...,None]*np.array([.62,.85,.12],np.float32)
    head=qn+DIR*((t*LAPS+.55)%1)                       # the head passes the nose at .45 of each lap
    up=flash((t*LAPS+.55)%1)   # Chris, Dec 27 (2nd round): the nose flashes again as the light reaches it, like the other headers
    if up>0:
        L=np.clip(layer(up)*up*fade*1.25,0,1)[...,None];F=255-(255-F)*(1-L*np.array([255,214,120],np.float32)/255)
    gx,gy,gv=pos(head);Gl=glint(gx,gy,gv)
    if np.any(Gl): L=np.clip(Gl,0,1)[...,None];F=255-(255-F)*(1-L*np.array([236,255,214],np.float32)/255)
    for j in range(22):
        x,y,v=pos(head-DIR*j*.008)
        d2=((X-x)**2+(Y-y)**2)/2.6
        L=np.clip(v*(1-j/22)**1.3*(.8*np.exp(-d2/10)+.12*np.exp(-d2/150)),0,1)[...,None]
        F=F*(1-L)+L*np.array([255,250,236],np.float32)
    Image.fromarray(np.clip(F+.5,0,255).astype('uint8')).save(f'{fd}/{i:03d}.png',compress_level=1)
out='../hero21/agc-hero-mission-update.gif'
enc(fd,out,colors=144,scale=5);print(out,os.path.getsize(out),'DIR',DIR)
