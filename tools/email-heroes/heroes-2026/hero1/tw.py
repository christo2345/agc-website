import numpy as np, glob, os
from PIL import Image
for f in glob.glob('fr/*'): os.remove(f)
b=Image.open('still2x.png').convert('RGB').resize((1200,400),Image.LANCZOS)
B=np.asarray(b).astype(np.float32)
cx,cy=867.0,99.5
R=200;x0,x1,y0,y1=int(cx)-R,int(cx)+R,0,int(cy)+R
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
D=[(1746,54,29,.10,.40,1),(2083,130,27,.68,.40,1),(2131,100,28,.30,.50,1),(1331,165,26,.88,.9,1),(1451,508,26,.22,.8,1),(2041,356,28,.55,.55,1),(2136,276,31,.02,1.0,1)]
Y,X=np.mgrid[0:400,0:1200].astype(np.float32)
M=[]
for x,y,q,p,g,c in D:
    d=np.hypot(X-x*K,Y-y*K);q*=K
    M.append((np.clip((q+2.5-d)/4,0,1),np.exp(-(np.maximum(d-q,0)/9)**2)*(d>q-2),p,g))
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
    Image.fromarray(np.clip(F+.5,0,255).astype('uint8')).save(f'fr/{i:03d}.png',compress_level=1)
