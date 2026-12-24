import numpy as np, glob, os
from PIL import Image
for f in glob.glob('fr/*'): os.remove(f)
b=Image.open('still2x.png').convert('RGB').resize((1200,400),Image.LANCZOS)
B=np.asarray(b).astype(np.float32)
cx,cy=1072.4,108.3
R=200;x0,x1,y0,y1=int(cx)-R,min(1200,int(cx)+R),0,int(cy)+R
yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float32);dx,dy=xx-cx,yy-cy;r=np.hypot(dx,dy)
fade=np.clip(1-r/(R-4),0,1)**1.5
def ray(a,L,w):
    c,s=np.cos(a),np.sin(a);u=np.abs(dx*c+dy*s);v=np.abs(-dx*s+dy*c)
    ww=w*np.clip(1-u/L,0.02,1);return np.exp(-(v/ww)**2)*np.clip(1-u/L,0,1)**1.3
def layer(k):
    return ray(0,85+120*k,3.0)+ray(np.pi/2,85+120*k,3.0)+.6*ray(np.pi/4,55+70*k,2.2)+.6*ray(-np.pi/4,55+70*k,2.2)+1.1*np.exp(-(r/21)**2)+.55*np.exp(-(r/60)**2)
col=np.array([255,214,120],np.float32)
N=48
K=1200/2172
# x,y,radius,phase,strength,cycles
D=[(1707,53,29,.12,.40,1),(1211,136,29,.70,.75,1),(2128,95,29,.45,.6,1),(2152,266,31,.92,.75,1)]
Y,X=np.mgrid[0:400,0:1200].astype(np.float32)
M=[]
for x,y,q,p,g,c in D:
    d=np.hypot(X-x*K,Y-y*K);q*=K
    M.append((np.clip((q+2.5-d)/4,0,1),np.exp(-(np.maximum(d-q,0)/9)**2)*(d>q-2),p,g))
P=np.array([(1250,470),(1300,418),(1350,375),(1450,310),(1560,265),(1670,249),(1790,267),(1880,308),(1935,352)],np.float32)*1200/2172
_s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];_s/=_s[-1]
def glint(F,t):
    v=(t-.02)/.26
    if not 0<v<1: return F
    a=np.sin(np.pi*v)**.6; v=v*v*(3-2*v)
    for j in range(14):
        z=v-j*.012
        if z<0: break
        x,y=np.interp(z,_s,P[:,0]),np.interp(z,_s,P[:,1]);d2=(X-x)**2+(Y-y)**2
        L=np.clip(a*(1-j/14)*(.95*np.exp(-d2/16)+.34*np.exp(-d2/170)),0,1)[...,None]
        F=255-(255-F)*(1-L*np.array([255,226,150],np.float32)/255)
    return F
for i in range(N):
    t=i/N
    # soft: calm original -> bright sparkle -> gentle dim -> small sparkle -> original
    up=np.exp(-((t-.30)/.085)**2)+.7*np.exp(-((t-.72)/.075)**2)
    dn=np.exp(-((t-.55)/.09)**2)
    up=max(0,up-.004);
    if i==0: up=dn=0
    F=B.copy()
    G=np.zeros((400,1200),np.float32);H=G.copy()
    for m,h,p,g in M:
        w=np.cos(np.pi*(((t-p+.5)%1)-.5))**4   # 0..1, slow swell, peak at t=p
        e=.08 if g<.4 else .28; G+=m*(-e+(e+g)*w); H+=h*w*g*16
    F=F*(1+G[...,None])+H[...,None]*np.array([.62,.85,.12],np.float32)
    S=F[y0:y1,x0:x1]
    S=S*(1-0*dn*fade[...,None])
    L=np.clip(layer(up)*up*fade*1.25,0,1)[...,None]
    S=255-(255-S)*(1-L*col/255)
    F[y0:y1,x0:x1]=S
    F=glint(F,t)
    Image.fromarray(np.clip(F+.5,0,255).astype('uint8')).save(f'fr/{i:03d}.png',compress_level=1)
